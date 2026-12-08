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
   after the round-3 reads the same day — Astra 2, Opus 1). The real builds are compared on his PC alone (`npm run
   check:powerapps-build`); in GitHub's run nothing else would notice the gate or the sign-in being carried into the
   normal build by the app's shared files.

   The first guard matched four path words in files outside src/powerapps, so a hop through another file inside it — one
   the shared code already imports (refusals.ts, sdk.ts), or a new bridge file — went unseen. This one follows the
   imports as the bundler does:
   - it starts from every file outside src/powerapps that is not a test, and follows every import, re-export,
     `require` and dynamic `import()` it finds, each path resolved to its real file (so `./powerapps/./signin` is the
     same file), through any number of files, into src/powerapps;
   - the files are read as the build reads them — TypeScript taken off by Vite's own transformer, then parsed — so a
     comment anywhere in an import changes nothing, and nothing inside a comment or a string counts;
   - `import type … from` is ALLOWED: under this project's `verbatimModuleSyntax` it leaves no import in the built
     file. `import { type X } from` is followed, because there the import itself stays;
   - none of paboot, signin, PaGate, identity or identity-key may be reached;
   - ONE edge is not followed: main.tsx's dynamic import of paboot, and only while it sits in the true branch of the
     `import.meta.env.MODE === 'powerapps'` test, which every other build folds away. Moved out of that test it is
     followed like any other, and the guard fails;
   - an `import.meta.glob` that could take in src/powerapps, or whose pattern is not fixed text, fails too. */
const PA = join(SRC, 'powerapps')
const KEPT_OUT = new Set(['paboot', 'signin', 'PaGate', 'identity', 'identity-key'])
const CODE = /\.(ts|tsx|js|jsx|mjs)$/
const rel = (p: string) => relative(SRC, p).replace(/\\/g, '/')

interface Found { spec: string | null; dynamic: boolean; gated: boolean }
interface Scan { imports: Found[]; globs: (string[] | null)[] }

/** Every import a file makes once built, and every `import.meta.glob`. */
async function scan(file: string, text: string): Promise<Scan> {
  const { code } = await transformWithOxc(text, file, { typescript: { onlyRemoveTypeImports: true } })
  const ast: any = parseAst(code)
  const out: Scan = { imports: [], globs: [] }
  const words = (n: any) => code.slice(n.start, n.end)
  const fixed = (n: any): string | null =>
    n?.type === 'Literal' && typeof n.value === 'string' ? n.value
      : n?.type === 'TemplateLiteral' && n.expressions.length === 0 ? n.quasis[0].value.cooked : null
  const isModeTest = (n: any) => n?.type === 'BinaryExpression' && n.operator === '===' && words(n.left) === 'import.meta.env.MODE' && fixed(n.right) === 'powerapps'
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
    if (n.type === 'CallExpression' && words(n.callee) === 'import.meta.glob') {
      const a = n.arguments[0]
      const list = a?.type === 'ArrayExpression' ? a.elements.map(fixed) : [fixed(a)]
      out.globs.push(list.every((s: string | null) => s !== null) ? list : null)
    }
    if ((n.type === 'ConditionalExpression' || n.type === 'IfStatement') && isModeTest(n.test)) {
      visit(n.test, inTrue); visit(n.consequent, true); visit(n.alternate, inTrue)
      return
    }
    for (const k of Object.keys(n)) if (k !== 'type') visit(n[k], inTrue)
  }
  visit(ast, false)
  return out
}

/** The real file an import's path names, from the file that wrote it; null for a package or a file that is not code. */
function fileOf(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null
  const base = resolve(dirname(from), spec.replace(/[?#].*$/, ''))
  const tries = [base, ...['.ts', '.tsx', '.js', '.jsx', '.mjs'].map(e => base + e),
    /* `./x.js` written for a file kept as x.ts */
    ...['.ts', '.tsx'].map(e => base.replace(/\.(js|jsx|mjs)$/, e)),
    ...['.ts', '.tsx', '.js', '.jsx'].map(e => join(base, 'index' + e))]
  return tries.find(t => CODE.test(t) && existsSync(t) && statSync(t).isFile()) ?? null
}

/* could this glob take in anything of src/powerapps? Its fixed start — up to the first wildcard, cut back to a whole
   folder — is that folder, a folder above it, or a folder inside it */
function globTouchesPa(from: string, pattern: string): boolean {
  let head = pattern.replace(/^!/, '').split(/[*?{[]/)[0]
  if (!head.endsWith('/')) head = head.slice(0, head.lastIndexOf('/') + 1)
  const dir = head.startsWith('/') ? resolve(SRC, '..', '.' + head) : resolve(dirname(from), head || '.')
  return dir === PA || dir.startsWith(PA + sep) || PA.startsWith(dir + sep)
}

/** Follow the imports from every shared file. `read` hands a file's text (the tests below hand their own). */
async function guard(read: (file: string) => string = f => readFileSync(f, 'utf8'), files?: string[]) {
  const starts: string[] = files ?? []
  if (!files) {
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) { if (p !== PA) walk(p); continue }
        if (CODE.test(n) && !n.includes('.test.')) starts.push(p)
      }
    }
    walk(SRC)
  }
  const cameFrom = new Map<string, string | null>(starts.map(s => [s, null]))
  const todo = [...starts]
  const reached: string[] = [], allowed: string[] = [], globs: string[] = [], loose: string[] = []
  const chain = (f: string): string => { const up = cameFrom.get(f); return up ? `${chain(up)} → ${rel(f)}` : rel(f) }
  while (todo.length) {
    const file = todo.pop()!
    const found = await scan(file, read(file))
    for (const g of found.globs)
      if (g === null || g.some(p => globTouchesPa(file, p))) globs.push(`${rel(file)}: import.meta.glob(${g ? g.join(', ') : 'not fixed text'})`)
    for (const im of found.imports) {
      if (im.spec === null) { loose.push(`${rel(file)}: an import whose path is not fixed text`); continue }
      const to = fileOf(file, im.spec)
      if (!to) continue
      const name = to.slice(to.lastIndexOf(sep) + 1).replace(CODE, '')
      const inPa = to.startsWith(PA + sep)
      if (inPa && name === 'paboot' && im.dynamic && im.gated && file === join(SRC, 'main.tsx')) { allowed.push(`${rel(file)} ⇢ ${rel(to)}`); continue }
      if (cameFrom.has(to)) continue
      cameFrom.set(to, file)
      if (inPa && KEPT_OUT.has(name)) { reached.push(chain(to)); continue }
      todo.push(to)
    }
  }
  return { reached: reached.sort(), allowed, globs, loose, read: cameFrom.size }
}

describe('the sign-in’s own files reach the Power Apps build only', () => {
  it('no shared file reaches paboot, signin, PaGate or identity, through any number of files; main.tsx’s one import of paboot sits inside the mode test', async () => {
    const g = await guard()
    expect(g.read, 'the walk really read the app').toBeGreaterThan(300)
    expect(g.reached).toEqual([])
    expect(g.globs).toEqual([])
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
    expect((await world({ [MAIN]: "const all = import.meta.glob('./powerapps/*.ts')\n" })).globs).toHaveLength(1)
    expect((await world({ [MAIN]: "const all = import.meta.glob('./**/*.ts')\n" })).globs).toHaveLength(1)
    expect((await world({ [MAIN]: "const all = import.meta.glob('./ui/*.ts')\n" })).globs).toHaveLength(0)
  })
  it('what it allows: the import inside the mode test, `import type`, and the names in a comment or a string', async () => {
    const g = await world({ [MAIN]: GATED + "import type { PaState } from './powerapps/signin'\n/* import './powerapps/signin' */\nconst s = \"import './powerapps/signin'\"\nexport const t: PaState | string = s\n", [SIGNIN]: '' })
    expect(g.reached).toEqual([])
    expect(g.allowed).toEqual(['main.tsx ⇢ powerapps/paboot.ts'])
    /* but a type named inside an ordinary import keeps the import in the built file, so it is followed */
    expect((await world({ [MAIN]: "import { type PaState } from './powerapps/signin'\nexport const t: PaState | null = null\n" })).reached).toEqual(['main.tsx → powerapps/signin.ts'])
  })
})
