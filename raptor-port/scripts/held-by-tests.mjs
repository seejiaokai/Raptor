/* THE REGISTER OF RULES HELD BY TESTS, AND THE CHECK THAT KEEPS IT (his D3306, D3307, 5 Dec 26 — the plan,
 * raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md §2.6 and §3, "Keeping a held rule held
 * afterwards"). A built rule may leave its rulings page once tests are proved to hold every claim it makes; the line is
 * moved whole to docs/held-by-tests.md, each claim beside its test file and title. Nothing then stops a later change
 * from renaming that test, skipping it or making it conditional — the rule would leave the page AND the tests, unseen.
 * So the document gate reads the register and fails unless every test title it names is a test that runs, always,
 * the right way up.
 *
 * What it cannot see: an assertion weakened inside a test that still runs under the same title. That stays a rule for
 * whoever changes the test (the bug-check checklist), not a check — reading what a test proves is a reader's job. Nor a
 * `.only` elsewhere in the file: GitHub's run refuses one (Playwright's `forbidOnly` and Vitest's `allowOnly`, both
 * on when CI is set), so a held test can stop running only on someone's own PC.
 *
 * No parser for JavaScript is used: the repo's scripts carry no dependencies, and the question is narrow — "is there a
 * live `it(` / `test(` whose first argument is this exact string, and nothing that skips it?". A small lexer that knows
 * strings, template literals, comments, JSX elements and (by a heuristic) regex literals keeps a `{` or `(` inside any
 * of them from throwing the bracket depth off, which is all the "inside a skipped describe" question needs. Where it
 * cannot know — a skip whose condition is decided when the tests run — it says so ('conditional'), and the register row
 * fails: a test the register names must run unconditionally (the two blind reads of 5 Dec 26, Astra 1, Opus F2, F3).
 *
 * Imported by docsize.mjs (its structure checks, so the Stop hook and GitHub's Docs guard both run it); its tests are
 * held-by-tests.test.mjs, and docsize-selftest.mjs holds the wiring. */
import { readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const TEST_PATH = /\.(test\.ts|test\.tsx|test\.mjs|spec\.ts)$/
/* a test file's path anywhere in a cell — for the rows that name one in a shape the check cannot read */
const TEST_PATH_IN = /[\w./-]+\.(?:test\.tsx?|test\.mjs|spec\.ts)\b/
const FIX = "supply proved cover in the same change, or put the rule's line back on its page (docs/held-by-tests.md)"

/* ---------- the register ---------- */

/* A table row's cells. A `\|` is an escaped pipe and stays in its cell (as Markdown reads it); every other `|` divides. */
function cellsOf(line) {
  const cells = []
  let cur = ''
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '\\' && line[i + 1] === '|') { cur += '|'; i++; continue }
    if (line[i] === '|') { cells.push(cur); cur = ''; continue }
    cur += line[i]
  }
  cells.push(cur)
  /* the empty text before the opening pipe and after the closing one is no cell */
  return cells.slice(1, line.trimEnd().endsWith('|') ? -1 : undefined).map(c => c.trim())
}

/* A cell that is one code span, in one or two backticks — two let a title that holds a backtick be quoted. Markdown
   strips one space from each end of a span padded on both sides; so does this. Anything else is not a span: null. */
function codeSpan(cell) {
  const m = /^(``?)(?!`)([\s\S]+?)\1$/.exec(cell)
  if (!m || m[2].includes(m[1]) && m[1] === '`') return null
  let s = m[2]
  if (s.length > 2 && s.startsWith(' ') && s.endsWith(' ') && s.trim()) s = s.slice(1, -1)
  return s
}

/* Every row the check reads: one whose second cell is a code span naming a test file. Header and separator rows, prose
   tables and lines inside a fenced block are passed over; a row in a blockquote is read as any other. A row that names
   a test file but not in that shape — words or a link beside the path, the path in another cell — is returned as an
   error, and so is one whose third cell is no code span: the register means to cite a test there, and a check that
   skipped it would hold nothing (the blind Opus read's F9). */
export function parseRegister(text) {
  const out = []
  /* the open fence: its character and its length — a fence of four backticks is closed only by four or more, so a
     three-backtick line inside it is its text (Astra's finding 3) */
  let fence = null
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim().replace(/^(?:>\s?)+/, '').trim()
    if (fence) { if (new RegExp(`^${fence.ch === '`' ? '`' : '~'}{${fence.len},}\\s*$`).test(line)) fence = null; return }
    const f = /^(`{3,}|~{3,})(.*)$/.exec(line)
    /* a backtick fence's info string may hold no backtick (CommonMark) — otherwise the line is a code span, not a fence */
    if (f && !(f[1][0] === '`' && f[2].includes('`'))) { fence = { ch: f[1][0], len: f[1].length }; return }
    if (!line.startsWith('|')) return
    const cells = cellsOf(line)
    const file = codeSpan(cells[1] || '')
    if (file === null || !TEST_PATH.test(file)) {
      const named = cells.map(c => TEST_PATH_IN.exec(c)).find(Boolean)
      if (named) out.push({ line: i + 1, file: named[0], error: 'it names a test file, but not as one code span alone in its second cell' })
      return
    }
    const title = codeSpan(cells[2] || '')
    if (title === null) out.push({ line: i + 1, file, error: 'its third cell is not the test\'s title in a code span' })
    else out.push({ line: i + 1, file, title })
  })
  return out
}

/* ---------- the test source ---------- */

/* After these a `/` opens a regex literal, not a division, and (in a .tsx file) a `<` opens a JSX element — the usual
   heuristic. `<` itself is not among them: a `/` after it is a JSX closing tag's (the blind Opus read's F8). A `)` that
   closes an `if (…)`, `while (…)`, `for (…)` or `with (…)` counts too (Astra's finding 2: `if (x) /'/.test(y)`). */
const EXPR_PUNCT = new Set('(,=:[!&|?{};+-*%>~^'.split(''))
const EXPR_WORDS = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await'])
const CTRL_WORDS = new Set(['if', 'while', 'for', 'with'])
const NAME = /^[A-Za-z_$][\w$.:-]*/

/* The source as tokens: words, single punctuation, whole literals ({ t: 'str', raw } — the text between the quotes,
   escapes and `${…}` kept as written), regex literals and whole JSX elements ({ t: 're' }, { t: 'jsx' }). Comments are
   dropped. A quoted string stops at the end of its line, so a stray apostrophe costs one line, not the rest of the
   file. `jsx` — whether `<` may open an element (a .tsx file); in a .ts file it would be a type assertion. */
function lex(src, { jsx = true } = {}) {
  const n = src.length
  const ws = c => /\s/.test(c)   // a byte-order mark included
  /* past a template literal's closing backtick, from just after its opening one; a `${…}` is lexed as code */
  const template = j => {
    while (j < n) {
      const c = src[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && src[j + 1] === '{') { j = code(j + 2, true).end; continue }
      j++
    }
    return n
  }
  const quoted = (j, q) => {
    while (j < n) {
      const c = src[j]
      if (c === '\\') { j += 2; continue }
      if (c === q) return j + 1
      if (c === '\n') return j
      j++
    }
    return n
  }
  /* past a JSX element from its `<`, or -1 when it is none (a comparison, a generic, a malformed element): then the `<`
     is read as punctuation. Its text is text — an apostrophe in it opens no string (Astra's finding 2) — and its
     `{…}` are code. */
  const element = i => {
    let j = i + 1, name = ''
    if (src[j] === '>') j++
    else {
      const m = NAME.exec(src.slice(j, j + 200))
      if (!m) return -1
      name = m[0]; j += name.length
      for (;;) {
        while (j < n && ws(src[j])) j++
        if (j >= n) return -1
        if (src[j] === '/' && src[j + 1] === '>') return j + 2
        if (src[j] === '>') { j++; break }
        if (src[j] === '{') { j = code(j + 1, true).end; continue }
        const a = NAME.exec(src.slice(j, j + 200))
        if (!a) return -1
        j += a[0].length
        while (j < n && ws(src[j])) j++
        if (src[j] !== '=') continue
        j++
        while (j < n && ws(src[j])) j++
        if (src[j] === '"' || src[j] === "'") { const e = src.indexOf(src[j], j + 1); if (e < 0) return -1; j = e + 1 }
        else if (src[j] === '{') j = code(j + 1, true).end
        else if (src[j] === '<') { const e = element(j); if (e < 0) return -1; j = e }
        else return -1
      }
    }
    while (j < n) {
      const c = src[j]
      if (c === '{') { j = code(j + 1, true).end; continue }
      if (c === '<') {
        if (src[j + 1] === '/') { const e = src.indexOf('>', j + 2); return e >= 0 && src.slice(j + 2, e).trim() === name ? e + 1 : -1 }
        const e = element(j)
        if (e < 0) return -1
        j = e; continue
      }
      j++
    }
    return -1
  }
  /* code from i: the file (untilBrace false), or a `${…}` / JSX `{…}` (true: it ends at its own closing `}`) */
  function code(i, untilBrace) {
    const toks = [], parens = []
    let depth = 0
    const exprStart = () => {
      const p = toks[toks.length - 1]
      return !p || (p.t === 'p' && (EXPR_PUNCT.has(p.v) || p.ctrl === true)) || (p.t === 'w' && EXPR_WORDS.has(p.v))
    }
    while (i < n) {
      const c = src[i]
      if (ws(c)) { i++; continue }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue }
      if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue }
      if (c === "'" || c === '"') {
        const end = quoted(i + 1, c)
        const closed = src[end - 1] === c && end - 1 > i
        toks.push({ t: 'str', raw: src.slice(i + 1, closed ? end - 1 : end) })
        i = end; continue
      }
      if (c === '`') {
        const end = template(i + 1)
        toks.push({ t: 'str', raw: src.slice(i + 1, end - 1) })
        i = end; continue
      }
      if (c === '/' && exprStart()) {
        let j = i + 1, cls = false
        while (j < n && src[j] !== '\n') {
          if (src[j] === '\\') { j += 2; continue }
          if (src[j] === '[') cls = true
          else if (src[j] === ']') cls = false
          else if (src[j] === '/' && !cls) break
          j++
        }
        j++
        while (j < n && /[a-z]/i.test(src[j])) j++
        toks.push({ t: 're' })
        i = j; continue
      }
      if (c === '<' && jsx && exprStart() && (/[A-Za-z_$]/.test(src[i + 1] || '') || src[i + 1] === '>')) {
        const e = element(i)
        if (e > 0) { toks.push({ t: 'jsx' }); i = e; continue }
      }
      const w = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200))
      if (w) { toks.push({ t: 'w', v: w[0] }); i += w[0].length; continue }
      if (c === '(') { const p = toks[toks.length - 1]; parens.push(p?.t === 'w' && CTRL_WORDS.has(p.v)); toks.push({ t: 'p', v: c }) }
      else if (c === ')') toks.push({ t: 'p', v: c, ctrl: parens.pop() === true })
      else if (c === '{') { depth++; toks.push({ t: 'p', v: c }) }
      else if (c === '}') {
        if (untilBrace && depth === 0) return { toks, end: i + 1 }
        depth--; toks.push({ t: 'p', v: c })
      } else toks.push({ t: 'p', v: c })
      i++
    }
    return { toks, end: n }
  }
  return code(0, false).toks
}

/* For each opening bracket's index, its closing bracket's index (unclosed ones run to the end). */
function matchBrackets(toks) {
  const match = new Map(), stack = []
  toks.forEach((t, k) => {
    if (t.t !== 'p') return
    if ('([{'.includes(t.v)) stack.push(k)
    else if (')]}'.includes(t.v) && stack.length) match.set(stack.pop(), k)
  })
  for (const k of stack) match.set(k, toks.length)
  return match
}

const ROOTS = new Set(['it', 'test', 'xit', 'xtest', 'describe', 'xdescribe', 'suite'])
const SUITES = new Set(['describe', 'xdescribe', 'suite'])
/* the modifiers a declaration may carry; any other (`test.step`, `test.beforeEach`, `test.use`, `test.extend`…) makes
   the call no declaration — a step's title is no test's */
const MODS = new Set(['skip', 'todo', 'fixme', 'only', 'fails', 'concurrent', 'sequential', 'shuffle', 'each', 'for',
  'skipIf', 'runIf', 'describe', 'serial', 'parallel', 'configure'])
const HOOKS = new Set(['beforeEach', 'afterEach', 'beforeAll', 'afterAll'])
const RANK = { held: 0, conditional: 1, inverted: 2, skipped: 3 }
const worst = list => list.reduce((a, f) => (RANK[f.state] > RANK[a] ? f.state : a), 'held')

/* the top-level arguments of the call whose brackets are toks[open] … toks[close], each as [from, to) */
function argsOf(toks, match, open, close) {
  const out = []
  let from = open + 1
  for (let k = open + 1; k < close; k++) {
    const t = toks[k]
    if (t.t === 'p' && '([{'.includes(t.v)) { k = match.get(k); continue }
    if (t.t === 'p' && t.v === ',') { out.push([from, k]); from = k + 1 }
  }
  if (from < close) out.push([from, close])
  return out
}
/* `true` / `false` when the argument is that literal alone; null when it is decided as the tests run */
const literal = (toks, [a, b]) => (b - a === 1 && toks[a].t === 'w' && (toks[a].v === 'true' || toks[a].v === 'false') ? toks[a].v === 'true' : null)
/* an argument that is a function: `() => …`, `async (…) => …`, `x => …`, `function …` */
const isFn = (toks, match, [a]) => {
  const t = toks[a]
  if (!t) return false
  if (t.t === 'w' && (t.v === 'async' || t.v === 'function')) return true
  const arrowAt = k => toks[k]?.t === 'p' && toks[k].v === '=' && toks[k + 1]?.t === 'p' && toks[k + 1].v === '>'
  if (t.t === 'w') return arrowAt(a + 1)
  return t.t === 'p' && t.v === '(' && arrowAt(match.get(a) + 1)
}
/* the run-time switches in an options object — `{ skip: true }`, `{ todo }`, `{ fails: x }` (Vitest; the blind Opus
   read's F2) — and Playwright's `configure({ mode: 'skip' })` */
function optionFlags(toks, match, [a, b]) {
  const out = []
  if (toks[a]?.t !== 'p' || toks[a].v !== '{' || match.get(a) !== b - 1) return out
  for (const [x, y] of argsOf(toks, match, a, b - 1)) {
    const key = toks[x]
    if (key?.t !== 'w' && key?.t !== 'str') continue
    const name = key.t === 'w' ? key.v : key.raw
    const value = toks[x + 1]?.t === 'p' && toks[x + 1].v === ':' ? [x + 2, y] : null
    if (name === 'mode') { if (value && y - x === 3 && toks[x + 2].t === 'str' && toks[x + 2].raw === 'skip') out.push({ state: 'skipped', form: "configure({ mode: 'skip' })" }); continue }
    if (name !== 'skip' && name !== 'todo' && name !== 'fails') continue
    const v = value ? literal(toks, value) : null
    if (v === false) continue
    out.push({ state: v === null ? 'conditional' : name === 'fails' ? 'inverted' : 'skipped', form: `{ ${name}: ${v === null ? '…' : 'true'} }` })
  }
  return out
}

/* Every declaration and every run-time skip in the source.
   decls: { suite, title (null when the title is no literal), from, to — the token span of its argument list, so a test
            can be placed inside a describe's body — flags: what skips it, inverts it or makes it conditional }
   skips: { at, state, form } — a `test.skip(…)` / `test.fixme(…)` called as code (Playwright), a `ctx.skip(…)` (Vitest),
          a `test.describe.configure({ mode: 'skip' })`: each reaches the test it stands in, or every test of the describe
          it stands in, or of the file. */
function scan(toks) {
  const match = matchBrackets(toks)
  const decls = [], skips = [], hooks = []
  const callSkip = (at, args, form) => {
    if (!args.length) return skips.push({ at, state: 'skipped', form: `${form}()` })
    const v = literal(toks, args[0])
    if (v === true) skips.push({ at, state: 'skipped', form: `${form}(true, …)` })
    else if (v === null) skips.push({ at, state: 'conditional', form: `${form}(<a condition>, …)` })
  }
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k]
    if (t.t !== 'w') continue
    const before = toks[k - 1]
    const dotted = before?.t === 'p' && before.v === '.'
    /* Vitest's in-body skip, through the test's context: `ctx.skip()`, `context.skip(cond)` */
    if (t.v === 'skip' && dotted && toks[k - 2]?.t === 'w' && !ROOTS.has(toks[k - 2].v) && toks[k - 3]?.v !== '.' && toks[k + 1]?.t === 'p' && toks[k + 1].v === '(') {
      callSkip(k, argsOf(toks, match, k + 1, match.get(k + 1)), `${toks[k - 2].v}.skip`)
      continue
    }
    /* Vitest's bare hooks — `beforeEach(() => …)`: a skip in one reaches its describe or file */
    if (HOOKS.has(t.v) && !dotted && toks[k + 1]?.t === 'p' && toks[k + 1].v === '(') { hooks.push({ from: k + 1, to: match.get(k + 1) }); continue }
    if (!ROOTS.has(t.v)) continue
    /* `re.test('x')` is a method, `function test(` a definition — neither declares a test */
    if (dotted || (before?.t === 'w' && before.v === 'function')) continue
    const mods = []   // { name, args } — args of a builder call such as skipIf(cond) or each(table)
    let j = k + 1, open = -1
    for (;;) {
      if (toks[j]?.t === 'p' && toks[j].v === '.' && toks[j + 1]?.t === 'w') { mods.push({ name: toks[j + 1].v, args: null }); j += 2; continue }
      /* `it.each\`table\`(…)` — a tagged table before the call */
      if (toks[j]?.t === 'str' && mods.some(m => m.name === 'each' || m.name === 'for')) { j++; continue }
      if (toks[j]?.t === 'p' && toks[j].v === '(') {
        const close = match.get(j)
        /* `it.each(table)('title', …)`, `it.skipIf(cond)('title', …)` — the first call only builds the test */
        if (toks[close + 1]?.t === 'p' && toks[close + 1].v === '(' && mods.length) { mods[mods.length - 1].args = argsOf(toks, match, j, close); j = close + 1; continue }
        open = j
      }
      break
    }
    if (open >= 0 && mods.length && HOOKS.has(mods[mods.length - 1].name)) { hooks.push({ from: open, to: match.get(open) }); continue }
    if (open < 0 || mods.some(m => !MODS.has(m.name))) continue
    const close = match.get(open)
    const args = argsOf(toks, match, open, close)
    const names = mods.map(m => m.name)
    const label = [t.v, ...names].join('.')
    const suite = SUITES.has(t.v) || names.includes('describe')
    if (names.includes('configure')) { for (const f of args.flatMap(a => optionFlags(toks, match, a))) skips.push({ at: k, state: f.state, form: `${label}({ mode: 'skip' })` }); continue }
    const first = args[0]
    const titled = first && first[1] - first[0] === 1 && toks[first[0]].t === 'str'
    /* Playwright's `test.skip(cond, 'reason')`, `test.skip()`, `test.fixme()` — a call, not a declaration: its first
       argument is no title, and no function follows it (a declaration with a title held in a variable has one) */
    if (!suite && !titled && (names.includes('skip') || names.includes('fixme')) && !(args[1] && isFn(toks, match, args[1]))) {
      callSkip(k, args, label)
      continue
    }
    const flags = []
    if (t.v.startsWith('x')) flags.push({ state: 'skipped', form: label })
    for (const m of mods) {
      if (m.name === 'skip' || m.name === 'todo' || m.name === 'fixme') flags.push({ state: 'skipped', form: label })
      /* a test that passes only when its body FAILS — its assertions hold the opposite of the claim */
      if (m.name === 'fails') flags.push({ state: 'inverted', form: label })
      if (m.name === 'skipIf' || m.name === 'runIf') {
        const v = m.args?.length === 1 ? literal(toks, m.args[0]) : null
        if (v === null) flags.push({ state: 'conditional', form: `${label}(<a condition>)` })
        else if (v === (m.name === 'skipIf')) flags.push({ state: 'skipped', form: `${t.v}.${m.name}(${v})` })
      }
    }
    for (const a of args.slice(1)) flags.push(...optionFlags(toks, match, a))
    decls.push({ suite, title: titled ? toks[first[0]].raw : null, from: open, to: close, flags })
  }
  return { decls, skips, hooks, match }
}

/* WHAT A RUN-TIME SKIP REACHES. Inside a test's span: that test. Otherwise it depends on the function it is written in —
   a describe's own body or a hook's (`beforeEach`…) reaches every test of that describe (or of the file, for a hook at
   the top); a statement at the file's top level reaches every test of the file; a helper (`const desktopOnly = () =>
   test.skip(…)`) reaches nothing by itself, but each call of it by name is a skip where the call stands. A helper with
   no name is passed over: no test can be shown to call it. Found by the census of the repo's own browser files
   (5 Dec 26), whose first reading of a top-level helper skipped the whole file.
   Returns { test } | { scope: a describe or hook, or null for the file } | { helper: its name, or null }. */
function resolver(toks, { decls, hooks, match }) {
  const rev = new Map([...match].map(([o, c]) => [c, o]))
  const parent = []
  const stack = []
  toks.forEach((t, k) => {
    if (t.t === 'p' && ')]}'.includes(t.v) && stack.length && match.get(stack[stack.length - 1]) === k) stack.pop()
    parent[k] = stack[stack.length - 1]
    if (t.t === 'p' && '([{'.includes(t.v)) stack.push(k)
  })
  const isP = (k, v) => toks[k]?.t === 'p' && toks[k].v === v
  const isW = (k, v) => toks[k]?.t === 'w' && toks[k].v === v
  const arrowAt = k => isP(k, '=') && isP(k + 1, '>')
  const containers = [...decls, ...hooks]
  /* the function whose `=>` is at `a`: where it starts, and what it is to its surroundings */
  const owner = fnStart => {
    let s = fnStart
    if (isW(s - 1, 'async')) s--
    if (isP(s - 1, '(') || isP(s - 1, ',')) {
      const call = parent[s]
      const c = containers.find(x => x.from === call)
      return c ? { scope: c } : at(call)   // an argument of some other call (`list.forEach(w => …)`): where that call stands
    }
    if (isP(s - 1, '=') && toks[s - 2]?.t === 'w') return { helper: toks[s - 2].v }
    return { helper: null }
  }
  const arrowOwner = a => owner(isP(a - 1, ')') ? rev.get(a - 1) : a - 1)
  /* the function or file a statement at token k sits in, climbing out of `if`/`for`/`try` blocks */
  const blockOf = k => {
    let b = parent[k]
    for (;;) {
      if (b === undefined) return { scope: null }
      if (!isP(b, '{')) return { helper: null }
      if (arrowAt(b - 2)) return arrowOwner(b - 2)
      const p = toks[b - 1]
      if ((p?.t === 'p' && p.v === ')' && p.ctrl) || (p?.t === 'w' && ['else', 'try', 'finally', 'do'].includes(p.v)) || (isP(b - 1, ')') && isW(rev.get(b - 1) - 1, 'catch'))) { b = parent[b]; continue }
      if (isP(b - 1, ')')) {
        const o = rev.get(b - 1)
        if (isW(o - 2, 'function')) return { helper: toks[o - 1].v }
        if (isW(o - 1, 'function')) return owner(o - 1)
      }
      return { helper: null }
    }
  }
  function at(k) {
    const host = decls.filter(d => !d.suite && d.from < k && k <= d.to).sort((a, b) => b.from - a.from)[0]
    if (host) return { test: host }
    if (arrowAt(k - 2)) return arrowOwner(k - 2)
    const p = toks[k - 1]
    if (!p || isP(k - 1, ';') || isP(k - 1, '{') || isP(k - 1, '}') || (p.t === 'p' && p.v === ')' && p.ctrl) || isW(k - 1, 'else') || isW(k - 1, 'await')) return blockOf(k)
    return { helper: null }
  }
  return at
}

/* Every test with a literal title, and what stops it running whole: [{ title, state, forms }] — state 'held' (it runs,
   always, the right way up), 'skipped', 'inverted' or 'conditional' (RANK, worst first); forms names each cause. */
export function testsIn(source, { jsx = true } = {}) {
  const toks = lex(source, { jsx })
  const found = scan(toks)
  const { decls, hooks } = found
  const at = resolver(toks, found)
  const within = (outer, d) => outer.from < d.from && d.to <= outer.to
  /* a hook reaches what its describe reaches; at the top, the file */
  const scopeOf = c => (hooks.includes(c) ? decls.filter(s => s.suite && s.from < c.from && c.to <= s.to).sort((a, b) => b.from - a.from)[0] ?? null : c)
  /* each skip, resolved; a named helper's skips are moved to every call of it (three levels at most) */
  const placed = []
  let pending = found.skips.map(s => ({ ...s, where: at(s.at) }))
  for (let round = 0; round < 3 && pending.length; round++) {
    const next = []
    for (const s of pending) {
      if (!s.where.helper) { if (s.where.helper !== null) placed.push(s); continue }
      const name = s.where.helper
      toks.forEach((t, i) => {
        if (t.t === 'w' && t.v === name && toks[i + 1]?.t === 'p' && toks[i + 1].v === '(' && !(toks[i - 1]?.t === 'p' && toks[i - 1].v === '.') && !(toks[i - 1]?.t === 'w' && ['function', 'const', 'let', 'var'].includes(toks[i - 1].v)))
          next.push({ ...s, at: i, form: `${name}() → ${s.form}`, where: at(i) })
      })
    }
    pending = next
  }
  return decls.filter(d => !d.suite && d.title !== null).map(d => {
    const flags = [...d.flags]
    for (const s of decls) if (s.suite && s !== d && within(s, d)) flags.push(...s.flags.map(f => ({ ...f, form: `its describe: ${f.form}` })))
    for (const s of placed) {
      if (s.where.test) { if (s.where.test === d) flags.push({ ...s, form: `${s.form} in its body` }); continue }
      const scope = scopeOf(s.where.scope)
      if (scope === null) flags.push({ ...s, form: `${s.form} at the file's top level` })
      else if (scope.suite && within(scope, d)) flags.push({ ...s, form: `${s.form} in its describe` })
    }
    return { title: d.title, state: worst(flags), forms: [...new Set(flags.map(f => f.form))] }
  })
}

/* What the register can say of one title: { state, forms }. 'held' — at least one test of exactly this title runs,
   always, the right way up; 'missing' — no test has it as its first argument (a comment, a describe's title or text
   inside another string never counts); 'skipped' — every test of this title is skipped (by itself, by a describe around
   it, by a skip in its body, its describe or the file); 'inverted' — it runs as `fails`, passing only when its assertions
   fail; 'conditional' — whether it runs is decided as the tests run (`skipIf(x)`, `runIf(x)`, `test.skip(x, …)`), which
   no reading of the text can settle. Of several declarations of one title the likeliest to run speaks. */
export function explainTitle(source, title, opts) {
  const tests = testsIn(source, opts).filter(x => x.title === title)
  if (!tests.length) return { state: 'missing', forms: [] }
  return tests.reduce((a, x) => (RANK[x.state] < RANK[a.state] ? x : a))
}
export const findTitle = (source, title, opts) => explainTitle(source, title, opts).state

/* ---------- the check ---------- */

/* The failures, empty when every title the register names is a test that runs. `root` is the raptor-port/ folder:
   the register names each test file from there. */
export function checkRegister({ registerPath, root }) {
  const name = relative(root, registerPath).replace(/\\/g, '/')
  if (!existsSync(registerPath)) return [`${name} is missing — the register of rules held by tests; restore it from the base, never delete it (its rules left their pages on its word)`]
  const fails = []
  for (const row of parseRegister(readFileSync(registerPath, 'utf8'))) {
    const at = `${name} line ${row.line}: \`${row.file}\``
    if (row.error) { fails.push(`${at} — ${row.error}; ${FIX}`); continue }
    const path = join(root, row.file)
    if (!existsSync(path)) { fails.push(`${at} — no such test file, so "${row.title}" holds nothing; ${FIX}`); continue }
    const { state, forms } = explainTitle(readFileSync(path, 'utf8'), row.title, { jsx: row.file.endsWith('.tsx') })
    const how = forms.join('; ')
    if (state === 'missing') fails.push(`${at} — no test titled "${row.title}" (renamed or deleted?); ${FIX}`)
    else if (state === 'skipped') fails.push(`${at} — the test "${row.title}" is skipped (${how}), so it holds nothing; ${FIX}`)
    else if (state === 'inverted') fails.push(`${at} — the test "${row.title}" runs as one that must fail (${how}), so it holds the opposite of its claim; ${FIX}`)
    else if (state === 'conditional') fails.push(`${at} — the test "${row.title}" runs only on a condition (${how}); a test the register names must run unconditionally; ${FIX}`)
  }
  return fails
}
