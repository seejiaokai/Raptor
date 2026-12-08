/* MICROSOFT'S LIBRARY REACHES THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T1). The build proof is
   `npm run check:powerapps-build` (it builds); these two guards are the cheap half that runs with every unit run:
   outside the Power Apps build the loader hands back nothing, and no file but powerapps/sdk.ts names the library — one
   plain import anywhere else would pull it into the normal build, the one Vercel serves. */
import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { parseAst, transformWithOxc } from 'vite'
import { loadPowerAppsApp } from './sdk'

const SRC = resolve(__dirname, '..')

describe('Microsoft’s client library', () => {
  it('is not loaded outside the Power Apps build', async () => {
    expect(import.meta.env.MODE).not.toBe('powerapps')
    expect(await loadPowerAppsApp()).toBeNull()
  })

  it('is named by powerapps/sdk.ts alone', () => {
    const named: string[] = []
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(ts|tsx|js|jsx|mjs)$/.test(n) && !n.includes('.test.')
          && readFileSync(p, 'utf8').includes('@microsoft/power-apps')) named.push(relative(SRC, p).replace(/\\/g, '/'))
      }
    }
    walk(SRC)
    expect(named).toEqual(['powerapps/sdk.ts'])
  })
})

/* THE SIGN-IN'S OWN FILES REACH THE POWER APPS BUILD ONLY (the round-2 security read, 10 Dec 26, finding 1; rebuilt
   after the round-3 reads the same day — Astra 2, Opus 1 — and widened after round 4's — Astra 2 and 4, Opus 1 and 2).
   The real builds are compared on his PC alone (`npm run check:powerapps-build`); in GitHub's run nothing else would
   notice the gate or the sign-in being carried into the normal build by the app's shared files.

   The first guard matched four path words in files outside src/powerapps, so a hop through another file inside it — one
   the shared code already imports (refusals.ts, sdk.ts), or a new bridge file — went unseen. This one follows the
   imports as the bundler does:
   - it starts from every file outside src/powerapps that is not a test (nor one of src/testing's helpers, which the
     app is not built from — one the app does import is still followed), and follows every import, re-export,
     `require` and dynamic `import()` it finds, each path resolved to its real file (so `./powerapps/./signin` is the
     same file, and so is `/src/powerapps/signin`, which Vite reads from the project's root), through any number of
     files, into src/powerapps;
   - the files are read as the build reads them — TypeScript taken off by Vite's own transformer, then parsed — so a
     comment anywhere in an import changes nothing, and nothing inside a comment or a string counts;
   - `import type … from` is ALLOWED: under this project's `verbatimModuleSyntax` it leaves no import in the built
     file. `import { type X } from` is followed, because there the import itself stays;
   - none of paboot, signin, PaGate, identity or identity-key may be reached;
   - ONE edge is not followed: main.tsx's dynamic import of paboot, and only while it sits in the true branch of the
     `import.meta.env.MODE === 'powerapps'` test, which every other build folds away. Moved out of that test it is
     followed like any other, and the guard fails;
   - an `import.meta.glob` is followed into every file it takes in: its patterns start at its `base` if it gives one,
     and the patterns that take files out (`!…`) are weighed with the ones that take files in;
   - a file named as an address beside the code — `new URL('…', import.meta.url)`, a worker's among them — is followed
     when it is code;
   - WHAT IT CANNOT READ FAILS, never passes unread: a path that is not fixed text, a path to one of the project's own
     files that finds no file (unless it names a stylesheet, a picture, a font or a data file), a glob whose pattern or
     base is not fixed text or is written in a form this guard does not read. */
const ROOT = resolve(SRC, '..')
const PA = join(SRC, 'powerapps')
const KEPT_OUT = new Set(['paboot', 'signin', 'PaGate', 'identity', 'identity-key'])
const CODE = /\.(ts|tsx|js|jsx|mjs|mts|cts|cjs)$/
const NOT_CODE = /\.(css|scss|sass|less|json|svg|png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|eot|html|txt|md|mp3|mp4|webm|wasm|pdf)$/i
const rel = (p: string) => relative(SRC, p).replace(/\\/g, '/')
const slashed = (p: string) => p.replace(/\\/g, '/')

interface Found { spec: string | null; dynamic: boolean; gated: boolean }
interface Glob { patterns: string[]; base: string | null }
interface Scan { imports: Found[]; globs: (Glob | null)[] }

/** Every import a file makes once built, every `import.meta.glob`, and every file named beside it as an address. */
async function scan(file: string, text: string): Promise<Scan> {
  const { code } = await transformWithOxc(text, file, { typescript: { onlyRemoveTypeImports: true } })
  const ast: any = parseAst(code)
  const out: Scan = { imports: [], globs: [] }
  const words = (n: any) => code.slice(n.start, n.end)
  const fixed = (n: any): string | null =>
    n?.type === 'Literal' && typeof n.value === 'string' ? n.value
      : n?.type === 'TemplateLiteral' && n.expressions.length === 0 ? n.quasis[0].value.cooked : null
  const isModeTest = (n: any) => n?.type === 'BinaryExpression' && n.operator === '===' && words(n.left) === 'import.meta.env.MODE' && fixed(n.right) === 'powerapps'
  /* a glob's patterns and its `base`; null where either is not fixed text, or its options are not written out */
  const globOf = (n: any): Glob | null => {
    const a = n.arguments[0], o = n.arguments[1]
    const patterns: (string | null)[] = a?.type === 'ArrayExpression' ? a.elements.map(fixed) : [fixed(a)]
    if (patterns.some(s => s === null)) return null
    let base: string | null = null
    if (o) {
      if (o.type !== 'ObjectExpression') return null
      for (const pr of o.properties) {
        if (pr.type !== 'Property' || pr.computed) return null
        if ((pr.key.name ?? pr.key.value) !== 'base') continue
        base = fixed(pr.value)
        if (base === null) return null
      }
    }
    return { patterns: patterns as string[], base }
  }
  /* `inTrue`: this node sits in the true branch of the mode test, whatever else is around it */
  const visit = (n: any, inTrue: boolean): void => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) { for (const c of n) visit(c, inTrue); return }
    if (typeof n.type !== 'string') return
    if ((n.type === 'ImportDeclaration' || n.type === 'ExportNamedDeclaration' || n.type === 'ExportAllDeclaration') && n.source)
      out.imports.push({ spec: fixed(n.source), dynamic: false, gated: false })
    if (n.type === 'ImportExpression') out.imports.push({ spec: fixed(n.source), dynamic: true, gated: inTrue })
    if (n.type === 'CallExpression' && n.callee?.type === 'Identifier' && n.callee.name === 'require')
      out.imports.push({ spec: fixed(n.arguments[0]), dynamic: false, gated: false })
    if (n.type === 'CallExpression' && words(n.callee) === 'import.meta.glob') out.globs.push(globOf(n))
    /* `new URL('./x', import.meta.url)`: a file beside this one, which the build takes in — a worker's script, or any
       other. An address made from anything but this file's own (the page's, say) names no file of the build. */
    if (n.type === 'NewExpression' && n.callee?.type === 'Identifier' && n.callee.name === 'URL' && n.arguments[1] && words(n.arguments[1]) === 'import.meta.url')
      out.imports.push({ spec: fixed(n.arguments[0]), dynamic: true, gated: false })
    if ((n.type === 'ConditionalExpression' || n.type === 'IfStatement') && isModeTest(n.test)) {
      visit(n.test, inTrue); visit(n.consequent, true); visit(n.alternate, inTrue)
      return
    }
    for (const k of Object.keys(n)) if (k !== 'type') visit(n[k], inTrue)
  }
  visit(ast, false)
  return out
}

/** Where a path starts from: the project's root for `/…` (as Vite reads it), the folder given for `./…` and `../…`;
 *  null for anything else — a package's name. */
function placeOf(dir: string, spec: string): string | null {
  if (spec.startsWith('/')) return resolve(ROOT, '.' + spec)
  if (spec === '.' || spec === '..' || spec.startsWith('./') || spec.startsWith('../')) return resolve(dir, spec)
  return null
}

/** The real file an import's path names, from the file that wrote it. 'package': not one of the project's own files;
 *  'other': a stylesheet, a picture, a font or a data file; 'lost': one of the project's own paths that finds no file. */
function fileOf(from: string, spec: string): string | 'package' | 'other' | 'lost' {
  const clean = spec.replace(/[?#].*$/, '')
  const base = placeOf(dirname(from), clean)
  if (base === null) return 'package'
  if (NOT_CODE.test(clean)) return 'other'
  const tries = [base, ...['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx'].map(e => base + e),
    /* `./x.js` written for a file kept as x.ts */
    ...['.ts', '.tsx'].map(e => base.replace(/\.(js|jsx|mjs)$/, e)),
    ...['.ts', '.tsx', '.js', '.jsx'].map(e => join(base, 'index' + e))]
  return tries.find(t => CODE.test(t) && existsSync(t) && statSync(t).isFile()) ?? 'lost'
}

/* one glob pattern, already a whole path, as a test of a whole path; null for a form not read here (a character
   class, an extended group), so that it fails and is never passed unread */
function globTest(pattern: string): RegExp | null {
  let re = '', depth = 0
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    if (c === '*' && pattern[i + 1] === '*') {
      i++
      if (pattern[i + 1] === '/') { i++; re += '(?:.*/)?' } else re += '.*'
    } else if (c === '*') re += '[^/]*'
    else if (c === '?') re += '[^/]'
    else if (c === '{') { depth++; re += '(?:' }
    else if (c === '}' && depth) { depth--; re += ')' }
    else if (c === ',' && depth) re += '|'
    else if ('[]()!+@'.includes(c)) return null
    else re += /[.\\^$|]/.test(c) ? '\\' + c : c
  }
  return depth ? null : new RegExp('^' + re + '$')
}

/* every code file of the project's source, tests too: what a glob may take in */
let everyFile: string[] | null = null
function allFiles(): string[] {
  if (everyFile) return everyFile
  const out: string[] = []
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) walk(p)
      else if (CODE.test(n)) out.push(p)
    }
  }
  walk(SRC)
  return (everyFile = out)
}

/** The files a glob takes in — the ones its patterns name, less the ones its `!` patterns take out; null where it
 *  cannot be read. */
function globFiles(from: string, g: Glob): string[] | null {
  const dir = g.base === null ? dirname(from) : placeOf(dirname(from), g.base)
  if (dir === null) return null
  const ins: RegExp[] = [], outs: RegExp[] = []
  for (const pat of g.patterns) {
    const out = pat.startsWith('!')
    const place = placeOf(dir, out ? pat.slice(1) : pat)
    const test = place === null ? null : globTest(slashed(place))
    if (test === null) return null
    ;(out ? outs : ins).push(test)
  }
  return allFiles().filter(f => { const s = slashed(f); return ins.some(t => t.test(s)) && !outs.some(t => t.test(s)) })
}

/** Follow the imports from every shared file. `read` hands a file's text (the tests below hand their own). */
async function guard(read: (file: string) => string = f => readFileSync(f, 'utf8'), files?: string[]) {
  const starts: string[] = files ?? []
  if (!files) {
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) { if (p !== PA && p !== join(SRC, 'testing')) walk(p); continue }
        if (CODE.test(n) && !n.includes('.test.')) starts.push(p)
      }
    }
    walk(SRC)
  }
  const cameFrom = new Map<string, string | null>(starts.map(s => [s, null]))
  const todo = [...starts]
  const reached: string[] = [], allowed: string[] = [], loose: string[] = []
  const chain = (f: string): string => { const up = cameFrom.get(f); return up ? `${chain(up)} → ${rel(f)}` : rel(f) }
  const follow = (file: string, to: string) => {
    if (cameFrom.has(to)) return
    cameFrom.set(to, file)
    const name = to.slice(to.lastIndexOf(sep) + 1).replace(CODE, '')
    if (to.startsWith(PA + sep) && KEPT_OUT.has(name)) { reached.push(chain(to)); return }
    todo.push(to)
  }
  while (todo.length) {
    const file = todo.pop()!
    const found = await scan(file, read(file))
    for (const g of found.globs) {
      const taken = g && globFiles(file, g)
      if (!taken) { loose.push(`${rel(file)}: an import.meta.glob this guard cannot read (${g ? g.patterns.join(', ') : 'not fixed text'})`); continue }
      for (const to of taken) follow(file, to)
    }
    for (const im of found.imports) {
      if (im.spec === null) { loose.push(`${rel(file)}: an import whose path is not fixed text`); continue }
      const to = fileOf(file, im.spec)
      if (to === 'package' || to === 'other') continue
      if (to === 'lost') { loose.push(`${rel(file)}: ${im.spec} names no file this guard can find`); continue }
      const name = to.slice(to.lastIndexOf(sep) + 1).replace(CODE, '')
      if (to.startsWith(PA + sep) && name === 'paboot' && im.dynamic && im.gated && file === join(SRC, 'main.tsx')) { allowed.push(`${rel(file)} ⇢ ${rel(to)}`); continue }
      follow(file, to)
    }
  }
  return { reached: reached.sort(), allowed, loose, read: cameFrom.size }
}

describe('the sign-in’s own files reach the Power Apps build only', () => {
  it('no shared file reaches paboot, signin, PaGate or identity, through any number of files; main.tsx’s one import of paboot sits inside the mode test', async () => {
    const g = await guard()
    expect(g.read, 'the walk really read the app').toBeGreaterThan(300)
    expect(g.reached).toEqual([])
    expect(g.loose).toEqual([])
    expect(g.allowed).toEqual(['main.tsx ⇢ powerapps/paboot.ts'])
  }, 120_000)

  /* the reader's own cases, on made-up text handed in place of the real files' */
  const MAIN = join(SRC, 'main.tsx'), REFUSALS = join(PA, 'refusals.ts'), SIGNIN = join(PA, 'signin.ts'), PABOOT = join(PA, 'paboot.ts')
  const world = (texts: Record<string, string>) => guard(f => texts[f] ?? '', [MAIN])
  const GATED = "const p = import.meta.env.MODE === 'powerapps' ? import('./powerapps/paboot').then(m => m) : null\n"

  it('what it must not be fooled by: a path written the long way, a comment inside the import, a re-export, a hop, the import outside the mode test, a glob', async () => {
    expect((await world({ [MAIN]: "import { paState } from './powerapps/./signin'\npaState()\n" })).reached).toEqual(['main.tsx → powerapps/signin.ts'])
    expect((await world({ [MAIN]: "import { paState } from /* why */ './powerapps/signin'\npaState()\n" })).reached).toEqual(['main.tsx → powerapps/signin.ts'])
    expect((await world({ [MAIN]: "export * from './powerapps/signin'\n" })).reached).toEqual(['main.tsx → powerapps/signin.ts'])
    expect((await world({ [MAIN]: "import './powerapps/refusals'\n", [REFUSALS]: "import './signin'\n" })).reached).toEqual(['main.tsx → powerapps/refusals.ts → powerapps/signin.ts'])
    expect((await world({ [MAIN]: "const p = import('./powerapps/paboot')\n", [PABOOT]: '' })).reached).toEqual(['main.tsx → powerapps/paboot.ts'])
    /* in the FALSE branch of the mode test is outside it too */
    expect((await world({ [MAIN]: "const p = import.meta.env.MODE === 'powerapps' ? null : import('./powerapps/paboot')\n" })).reached).toEqual(['main.tsx → powerapps/paboot.ts'])
    /* a glob takes in the files it names: each is followed as an import is */
    expect((await world({ [MAIN]: "const all = import.meta.glob('./powerapps/*.ts')\n" })).reached).toContain('main.tsx → powerapps/signin.ts')
    expect((await world({ [MAIN]: "const all = import.meta.glob('./**/*.ts')\n" })).reached).toContain('main.tsx → powerapps/signin.ts')
    expect((await world({ [MAIN]: "const all = import.meta.glob('./ui/*.ts')\n" })).reached).toEqual([])
  })
  it('what it allows: the import inside the mode test, `import type`, and the names in a comment or a string', async () => {
    const g = await world({ [MAIN]: GATED + "import type { PaState } from './powerapps/signin'\n/* import './powerapps/signin' */\nconst s = \"import './powerapps/signin'\"\nexport const t: PaState | string = s\n", [SIGNIN]: '' })
    expect(g.reached).toEqual([])
    expect(g.allowed).toEqual(['main.tsx ⇢ powerapps/paboot.ts'])
    /* but a type named inside an ordinary import keeps the import in the built file, so it is followed */
    expect((await world({ [MAIN]: "import { type PaState } from './powerapps/signin'\nexport const t: PaState | null = null\n" })).reached).toEqual(['main.tsx → powerapps/signin.ts'])
  })

  /* the round-4 reads, 10 Dec 26 (Astra 2 and 4; Opus 1 and 2) — five more ways in or ways to misjudge */
  const hits = async (texts: Record<string, string>, start = MAIN) => (await guard(f => texts[f] ?? '', [start])).reached
  const loose = async (texts: Record<string, string>, start = MAIN) => (await guard(f => texts[f] ?? '', [start])).loose
  it('(a) a path from the project’s root, as Vite resolves it', async () => {
    expect(await hits({ [MAIN]: "import '/src/powerapps/signin'\n" })).toEqual(['main.tsx → powerapps/signin.ts'])
    expect(await hits({ [MAIN]: "import { identityKey } from '/src/powerapps/identity-key.ts'\nidentityKey('', '')\n" })).toEqual(['main.tsx → powerapps/identity-key.ts'])
  })
  it('(b) a path to one of the project’s own files that finds no file fails; a stylesheet, a picture or a data file does not', async () => {
    expect(await loose({ [MAIN]: "import './powerapps/nothing-here.mts'\n" })).toHaveLength(1)
    expect(await loose({ [MAIN]: "import './nothing-here'\n" })).toHaveLength(1)
    expect(await loose({ [MAIN]: "import '/src/nothing-here.cts'\n" })).toHaveLength(1)
    expect(await loose({ [MAIN]: "import './ui/scheduler.css'\nimport data from './nothing.json'\nimport pic from './nothing.png?url'\nimport 'react'\nexport default [data, pic]\n" })).toEqual([])
  })
  it('(c) a glob’s `base` is where its patterns start; a base that is not fixed text fails', async () => {
    const X = join(SRC, 'ui', 'x.ts')
    expect(await hits({ [X]: "const g = import.meta.glob('./sign*.ts', { base: '../powerapps' })\n" }, X)).toEqual(['ui/x.ts → powerapps/signin.ts'])
    expect(await hits({ [X]: "const g = import.meta.glob('./sign*.ts', { base: '/src/powerapps', eager: true })\n" }, X)).toEqual(['ui/x.ts → powerapps/signin.ts'])
    expect(await hits({ [X]: "const g = import.meta.glob('./sign*.ts')\n" }, X)).toEqual([])
    expect(await loose({ [X]: "const b = '../powerapps'\nconst g = import.meta.glob('./*.ts', { base: b })\n" }, X)).toHaveLength(1)
  })
  it('(d) a pattern that takes files OUT is weighed with the ones that take files in', async () => {
    /* only files of ui/: the exclusion names powerapps and takes nothing in */
    expect(await hits({ [MAIN]: "const g = import.meta.glob(['./ui/*.ts', '!./powerapps/**'])\n" })).toEqual([])
    expect(await loose({ [MAIN]: "const g = import.meta.glob(['./ui/*.ts', '!./powerapps/**'])\n" })).toEqual([])
    /* everything, less powerapps: nothing of it is taken in */
    expect(await hits({ [MAIN]: "const g = import.meta.glob(['./**/*.ts', '!./powerapps/**'])\n" })).toEqual([])
    /* powerapps, less one file: the rest is taken in */
    expect(await hits({ [MAIN]: "const g = import.meta.glob(['./powerapps/sign*.ts', '!./powerapps/signin.test.ts'])\n" })).toEqual(['main.tsx → powerapps/signin.ts'])
    expect(await hits({ [MAIN]: "const g = import.meta.glob('./powerapps/{PaGate,nothing}.tsx')\n" })).toEqual(['main.tsx → powerapps/PaGate.tsx'])
    /* a pattern in a form this guard does not read fails, never passes unread */
    expect(await loose({ [MAIN]: "const g = import.meta.glob('./ui/+(a|b).ts')\n" })).toHaveLength(1)
  })
  it('(e) a file named as an address beside this one — a worker’s, or any `new URL(…, import.meta.url)` — is followed when it is code', async () => {
    expect(await hits({ [MAIN]: "const w = new Worker(new URL('./powerapps/signin.ts', import.meta.url), { type: 'module' })\n" })).toEqual(['main.tsx → powerapps/signin.ts'])
    expect(await hits({ [MAIN]: "const u = new URL('./powerapps/PaGate.tsx', import.meta.url)\n" })).toEqual(['main.tsx → powerapps/PaGate.tsx'])
    expect(await loose({ [MAIN]: "const f = './x.ts'\nconst u = new URL(f, import.meta.url)\n" })).toHaveLength(1)
    /* a picture beside the file, and an address made from the page's own, are not imports */
    expect(await loose({ [MAIN]: "const a = new URL('./nothing.png', import.meta.url)\nconst f = 'x'\nconst b = new URL(f, window.location.href)\n" })).toEqual([])
    expect(await hits({ [MAIN]: "const f = './powerapps/signin.ts'\nconst b = new URL(f, window.location.href)\n" })).toEqual([])
  })
})
