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
 * It FAILS CLOSED (the second fix round, 5 Dec 26 — the host's decision after two rounds of readers each found new
 * ways to switch a test off that a reading of the source misses): a skip-like call it cannot place makes every test
 * of its file 'conditional'; a test declared anywhere but as a statement of its own in a describe, a loop or the file
 * is 'conditional'; a cited file no runner runs on GitHub, or a register row it cannot read, is an error. A source
 * reading can never be sound; the sound guard is to ask the runners which named titles ran and passed in GitHub's
 * run — filed as a follow-up of [RULES-PAGES-TIGHTEN].
 *
 * Imported by docsize.mjs (its structure checks, so the Stop hook and GitHub's Docs guard both run it); its tests are
 * held-by-tests.test.mjs, and docsize-selftest.mjs holds the wiring. */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

const TEST_PATH = /\.(test\.ts|test\.tsx|test\.mjs|spec\.ts)$/
/* any test file's path anywhere in a line — `.spec.tsx`, `.test.js` and the like included — for the rows that name
   one in a shape or with an ending the check cannot read: each is an error, never passed over (the second fix round,
   Astra 5, Opus F6) */
const TEST_PATH_IN = /[\w./-]+\.(?:test|spec)\.[cm]?[jt]sx?\b/
const ENDINGS = 'the check reads only test files ending .test.ts, .test.tsx, .test.mjs or .spec.ts'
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
  /* the open fence: its character, its length and its line — a fence of four backticks is closed only by four or
     more, so a three-backtick line inside it is its text (Astra's finding 3); `hidden`, the row-like lines inside it,
     which are errors if it is never closed (the second fix round, Opus F6: one stray fence silenced every row after it) */
  let fence = null, hidden = []
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim().replace(/^(?:>\s?)+/, '').trim()
    if (fence) {
      if (new RegExp(`^${fence.ch === '`' ? '`' : '~'}{${fence.len},}\\s*$`).test(line)) { fence = null; hidden = [] }
      else if (line.includes('|') && TEST_PATH_IN.test(line)) hidden.push({ line: i + 1, file: TEST_PATH_IN.exec(line)[0] })
      return
    }
    const f = /^(`{3,}|~{3,})(.*)$/.exec(line)
    /* a backtick fence's info string may hold no backtick (CommonMark) — otherwise the line is a code span, not a fence */
    if (f && !(f[1][0] === '`' && f[2].includes('`'))) { fence = { ch: f[1][0], len: f[1].length, line: i + 1 }; return }
    if (!line.startsWith('|')) {
      /* a table may be written without its outer pipes (GFM); a row so written is not read, so it must not pass in
         silence (the second fix round, Astra 5, Opus F6) */
      const named = line.includes('|') && TEST_PATH_IN.exec(line)
      if (named) out.push({ line: i + 1, file: named[0], error: 'a table row with no opening pipe — the check reads only rows that open with "|"' })
      return
    }
    const cells = cellsOf(line)
    const file = codeSpan(cells[1] || '')
    if (file !== null && !TEST_PATH.test(file) && TEST_PATH_IN.test(file)) { out.push({ line: i + 1, file, error: ENDINGS }); return }
    if (file === null || !TEST_PATH.test(file)) {
      const named = cells.map(c => TEST_PATH_IN.exec(c)).find(Boolean)
      if (named) out.push({ line: i + 1, file: named[0], error: 'it names a test file, but not as one code span alone in its second cell' })
      return
    }
    const title = codeSpan(cells[2] || '')
    if (title === null) out.push({ line: i + 1, file, error: 'its third cell is not the test\'s title in a code span' })
    else out.push({ line: i + 1, file, title })
  })
  if (fence) {
    out.push({ line: fence.line, file: '', error: `a code fence opened on line ${fence.line} is never closed, so every row after it is hidden` })
    for (const h of hidden) out.push({ ...h, error: 'a row inside a code fence never closed' })
  }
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
  /* the tokens of every `${…}` and JSX `{…}`: not part of the file's statements, so never read for declarations, but
     searched for skips all the same — a skip there is one the check cannot place, so it fails closed (the second fix
     round, Astra 1: `<div x={(ctx.skip(), 1)} />` and `${ctx.skip()}` read held) */
  const embedded = []
  /* every comment, { start, end, text } in source order — read only by `carries` below (the mark "Held under D3380",
     his D3380, D3393: a held test carries its ruling's number and "ask him before changing" in a comment inside it or
     just above it); the scan of declarations never sees them */
  const comments = []
  const inner = j => { const r = code(j, true); embedded.push(...r.toks); return r.end }
  /* past a template literal's closing backtick, from just after its opening one; a `${…}` is lexed as code */
  const template = j => {
    while (j < n) {
      const c = src[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && src[j + 1] === '{') { j = inner(j + 2); continue }
      j++
    }
    return n
  }
  const quoted = (j, q) => {
    while (j < n) {
      const c = src[j]
      /* a line continuation written CR LF is one escape: stepping two left the LF to end the string (Astra, fix read 2) */
      if (c === '\\') { j += src[j + 1] === '\r' && src[j + 2] === '\n' ? 3 : 2; continue }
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
        if (src[j] === '{') { j = inner(j + 1); continue }
        const a = NAME.exec(src.slice(j, j + 200))
        if (!a) return -1
        j += a[0].length
        while (j < n && ws(src[j])) j++
        if (src[j] !== '=') continue
        j++
        while (j < n && ws(src[j])) j++
        if (src[j] === '"' || src[j] === "'") { const e = src.indexOf(src[j], j + 1); if (e < 0) return -1; j = e + 1 }
        else if (src[j] === '{') j = inner(j + 1)
        else if (src[j] === '<') { const e = element(j); if (e < 0) return -1; j = e }
        else return -1
      }
    }
    while (j < n) {
      const c = src[j]
      if (c === '{') { j = inner(j + 1); continue }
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
    /* each token keeps where it starts, for a line number in a message and to tell `a++ /` from `a + +/re/` */
    const push = o => { o.pos = i; toks.push(o) }
    let depth = 0
    const exprStart = () => {
      const p = toks[toks.length - 1]
      /* a postfix `++` / `--` ends an expression: `a++ / 2` divides (the second fix round, Opus F7, where the `/` was
         read as a regex and swallowed the rest of the line) */
      const q = toks[toks.length - 2], r = toks[toks.length - 3]
      if (p?.t === 'p' && (p.v === '+' || p.v === '-') && q?.t === 'p' && q.v === p.v && q.pos + 1 === p.pos && r && (r.t === 'w' || r.t === 'str' || (r.t === 'p' && (r.v === ')' || r.v === ']')))) return false
      return !p || (p.t === 'p' && (EXPR_PUNCT.has(p.v) || p.ctrl === true)) || (p.t === 'w' && EXPR_WORDS.has(p.v))
    }
    while (i < n) {
      const c = src[i]
      if (ws(c)) { i++; continue }
      if (c === '/' && src[i + 1] === '/') { const s = i; while (i < n && src[i] !== '\n') i++; comments.push({ start: s, end: i, text: src.slice(s + 2, i) }); continue }
      if (c === '/' && src[i + 1] === '*') { const s = i, e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; comments.push({ start: s, end: i, text: src.slice(s + 2, e < 0 ? n : e) }); continue }
      if (c === "'" || c === '"') {
        const end = quoted(i + 1, c)
        const closed = src[end - 1] === c && end - 1 > i
        push({ t: 'str', q: c, raw: src.slice(i + 1, closed ? end - 1 : end) })
        i = end; continue
      }
      if (c === '`') {
        const end = template(i + 1)
        push({ t: 'str', q: '`', raw: src.slice(i + 1, end - 1) })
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
        push({ t: 're' })
        i = j; continue
      }
      if (c === '<' && jsx && exprStart() && (/[A-Za-z_$]/.test(src[i + 1] || '') || src[i + 1] === '>')) {
        const e = element(i)
        if (e > 0) { push({ t: 'jsx' }); i = e; continue }
      }
      const w = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200))
      if (w) { push({ t: 'w', v: w[0] }); i += w[0].length; continue }
      if (c === '(') { const p = toks[toks.length - 1]; parens.push(p?.t === 'w' && CTRL_WORDS.has(p.v)); push({ t: 'p', v: c }) }
      else if (c === ')') push({ t: 'p', v: c, ctrl: parens.pop() === true })
      else if (c === '{') { depth++; push({ t: 'p', v: c }) }
      else if (c === '}') {
        if (untilBrace && depth === 0) return { toks, end: i + 1 }
        depth--; push({ t: 'p', v: c })
      } else push({ t: 'p', v: c })
      i++
    }
    return { toks, end: n }
  }
  const toks = code(0, false).toks
  return { toks, embedded, comments: comments.sort((a, b) => a.start - b.start) }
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
   the call no declaration — a step's title is no test's. `fail` is Playwright's: a test that must fail (the second fix
   round, Astra 4, Opus F3). */
const MODS = new Set(['skip', 'todo', 'fixme', 'only', 'fails', 'fail', 'concurrent', 'sequential', 'shuffle', 'each', 'for',
  'skipIf', 'runIf', 'describe', 'serial', 'parallel', 'configure'])
const HOOKS = new Set(['beforeEach', 'afterEach', 'beforeAll', 'afterAll'])
/* the words of a skip-like call, and the assertion libraries whose `.fail(…)` is an assertion, not an annotation */
const SKIP_WORDS = new Set(['skip', 'fixme', 'todo', 'fails', 'fail', 'skipIf', 'runIf'])
const ASSERTS = new Set(['assert', 'expect', 'chai'])
/* the array methods whose callback runs once per item, so a test declared in it is declared, as in a `for` loop */
const LOOP_CALLS = new Set(['forEach', 'map', 'flatMap'])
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
   read's F2) — and Playwright's `configure({ mode: 'skip' })`; each with `k`, the index of its key */
function optionFlags(toks, match, [a, b]) {
  const out = []
  if (toks[a]?.t !== 'p' || toks[a].v !== '{' || match.get(a) !== b - 1) return out
  for (const [x, y] of argsOf(toks, match, a, b - 1)) {
    const key = toks[x]
    if (key?.t !== 'w' && key?.t !== 'str') continue
    const name = key.t === 'w' ? key.v : key.raw
    const value = toks[x + 1]?.t === 'p' && toks[x + 1].v === ':' ? [x + 2, y] : null
    if (name === 'mode') { if (value && y - x === 3 && toks[x + 2].t === 'str' && toks[x + 2].raw === 'skip') out.push({ k: x, state: 'skipped', form: "configure({ mode: 'skip' })" }); continue }
    if (name !== 'skip' && name !== 'todo' && name !== 'fails') continue
    const v = value ? literal(toks, value) : null
    if (v === false) continue
    out.push({ k: x, state: v === null ? 'conditional' : name === 'fails' ? 'inverted' : 'skipped', form: `{ ${name}: ${v === null ? '…' : 'true'} }` })
  }
  return out
}

/* EVERY SKIP-LIKE CALL IN A RUN OF TOKENS, read or not: `.skip(`, `.fixme(`, `.todo(`, `.fails(`, `.fail(`,
   `.skipIf(`, `.runIf(` (or the same before `.each` / a tagged table), `mode: 'skip'`, and an `x`-prefixed runner.
   The check compares these with what it understood; any it did not is a skip it cannot place (fail closed). */
function skipLike(toks) {
  const isP = (k, v) => toks[k]?.t === 'p' && toks[k].v === v
  const out = []
  toks.forEach((t, k) => {
    if (t.t !== 'w') return
    if (SKIP_WORDS.has(t.v) && isP(k - 1, '.') && (isP(k + 1, '(') || toks[k + 1]?.t === 'str' || (isP(k + 1, '.') && ['each', 'for'].includes(toks[k + 2]?.v)))) {
      const recv = toks[k - 2]
      if (t.v === 'fail' && recv?.t === 'w' && ASSERTS.has(recv.v)) return
      out.push({ k, form: `${recv?.t === 'w' ? recv.v : '…'}.${t.v}(…)` })
    } else if (t.v === 'mode' && isP(k + 1, ':') && toks[k + 2]?.t === 'str' && toks[k + 2].raw === 'skip') out.push({ k, form: "mode: 'skip'" })
    else if (['xit', 'xtest', 'xdescribe'].includes(t.v) && !isP(k - 1, '.') && (isP(k + 1, '(') || isP(k + 1, '.'))) out.push({ k, form: `${t.v}(…)` })
  })
  return out
}

/* Every declaration and every run-time skip in the source.
   decls: { k — its first word, suite, title (null when the title is no literal), from, to — the token span of its
            argument list, so a test can be placed inside a describe's body — flags: what skips it, inverts it or makes
            it conditional }
   skips: { at, state, form } — a `test.skip(…)` / `test.fixme(…)` / `test.fail(…)` called as code (Playwright), a
          `ctx.skip(…)` / `testInfo.skip(…)` / `test.info().skip(…)`, a `test.describe.configure({ mode: 'skip' })`:
          each reaches the test it stands in, or every test of the describe it stands in, or of the file.
   consumed: the token index of every skip-like word the scan understood — the rest are skips it cannot place. */
function scan(toks) {
  const match = matchBrackets(toks)
  const rev = new Map([...match].map(([o, c]) => [c, o]))
  const isP = (k, v) => toks[k]?.t === 'p' && toks[k].v === v
  const decls = [], skips = [], hooks = [], consumed = new Set()
  /* kind: 'skipped' for a skip or fixme, 'inverted' for Playwright's fail (it runs, and passes only if it fails) */
  const callSkip = (at, args, form, kind = 'skipped') => {
    if (!args.length) return skips.push({ at, state: kind, form: `${form}()` })
    const v = literal(toks, args[0])
    if (v === true) skips.push({ at, state: kind, form: `${form}(true, …)` })
    else if (v === null) skips.push({ at, state: 'conditional', form: `${form}(<a condition>, …)` })
  }
  /* where the member chain ending at token j starts: `test.info()` from its `)`, `ctx` from itself */
  const chainStart = j => {
    for (let guard = 0; guard < 1000; guard++) {
      if (isP(j, ')') || isP(j, ']')) {
        const o = rev.get(j)
        if (o === undefined) return j
        if (toks[o - 1]?.t === 'w' || isP(o - 1, ')') || isP(o - 1, ']')) { j = o - 1; continue }
        return o
      }
      if (isP(j - 1, '.')) { j -= 2; continue }
      return j
    }
    return j
  }
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k]
    if (t.t !== 'w') continue
    const before = toks[k - 1]
    const dotted = before?.t === 'p' && before.v === '.'
    /* a skip through the test's context or info — Vitest's `ctx.skip()`, Playwright's `testInfo.skip(cond)`,
       `testInfo.fixme()`, `testInfo.fail()`, `test.info().skip()` (the second fix round, Opus F2, F3). A receiver
       that is itself a member (`a.b.skip()`) is left unread: a skip the check cannot place. */
    if ((t.v === 'skip' || t.v === 'fixme' || t.v === 'fail') && dotted && isP(k + 1, '(') && !consumed.has(k)) {
      const recv = toks[k - 2]
      if (t.v === 'fail' && recv?.t === 'w' && ASSERTS.has(recv.v)) { consumed.add(k); continue }   // assert.fail(…): an assertion
      if (isP(k - 2, ')') || (recv?.t === 'w' && !ROOTS.has(recv.v) && !isP(k - 3, '.'))) {
        consumed.add(k)
        callSkip(chainStart(k - 2), argsOf(toks, match, k + 1, match.get(k + 1)), `${recv.t === 'w' ? recv.v : '….info()'}.${t.v}`, t.v === 'fail' ? 'inverted' : 'skipped')
        continue
      }
    }
    /* Vitest's bare hooks — `beforeEach(() => …)`: a skip in one reaches its describe or file */
    if (HOOKS.has(t.v) && !dotted && isP(k + 1, '(')) { hooks.push({ from: k + 1, to: match.get(k + 1) }); continue }
    if (!ROOTS.has(t.v)) continue
    /* `re.test('x')` is a method, `function test(` a definition — neither declares a test */
    if (dotted || (before?.t === 'w' && before.v === 'function')) continue
    const mods = []   // { name, args, k } — args of a builder call such as skipIf(cond) or each(table); k its word
    let j = k + 1, open = -1
    for (;;) {
      if (isP(j, '.') && toks[j + 1]?.t === 'w') { mods.push({ name: toks[j + 1].v, args: null, k: j + 1 }); j += 2; continue }
      /* `it.each\`table\`(…)` — a tagged table before the call */
      if (toks[j]?.t === 'str' && mods.some(m => m.name === 'each' || m.name === 'for')) { j++; continue }
      if (isP(j, '(')) {
        const close = match.get(j)
        /* `it.each(table)('title', …)`, `it.skipIf(cond)('title', …)` — the first call only builds the test */
        if (isP(close + 1, '(') && mods.length) { mods[mods.length - 1].args = argsOf(toks, match, j, close); j = close + 1; continue }
        open = j
      }
      break
    }
    if (open >= 0 && mods.length && HOOKS.has(mods[mods.length - 1].name)) { hooks.push({ from: open, to: match.get(open) }); continue }
    if (open < 0 || mods.some(m => !MODS.has(m.name))) continue
    /* from here the scan has read every word of the chain: each skip-like one is understood */
    for (const m of mods) consumed.add(m.k)
    consumed.add(k)
    const close = match.get(open)
    const args = argsOf(toks, match, open, close)
    const names = mods.map(m => m.name)
    const label = [t.v, ...names].join('.')
    const suite = SUITES.has(t.v) || names.includes('describe')
    if (names.includes('configure')) {
      for (const f of args.flatMap(a => optionFlags(toks, match, a))) { consumed.add(f.k); skips.push({ at: k, state: f.state, form: `${label}({ mode: 'skip' })` }) }
      continue
    }
    const first = args[0]
    const titled = first && first[1] - first[0] === 1 && toks[first[0]].t === 'str'
    /* Playwright's `test.skip(cond, 'reason')`, `test.skip()`, `test.fixme()`, `test.fail()` — a call, not a
       declaration: its first argument is no title, and no function follows it (a declaration with a title held in a
       variable has one) */
    const callMod = ['skip', 'fixme', 'fail'].find(x => names.includes(x))
    if (!suite && !titled && callMod && !(args[1] && isFn(toks, match, args[1]))) {
      callSkip(k, args, label, callMod === 'fail' ? 'inverted' : 'skipped')
      continue
    }
    const flags = []
    if (t.v.startsWith('x')) flags.push({ state: 'skipped', form: label })
    for (const m of mods) {
      if (m.name === 'skip' || m.name === 'todo' || m.name === 'fixme') flags.push({ state: 'skipped', form: label })
      /* a test that passes only when its body FAILS — its assertions hold the opposite of the claim */
      if (m.name === 'fails' || m.name === 'fail') flags.push({ state: 'inverted', form: label })
      if (m.name === 'skipIf' || m.name === 'runIf') {
        const v = m.args?.length === 1 ? literal(toks, m.args[0]) : null
        if (v === null) flags.push({ state: 'conditional', form: `${label}(<a condition>)` })
        else if (v === (m.name === 'skipIf')) flags.push({ state: 'skipped', form: `${t.v}.${m.name}(${v})` })
      }
    }
    for (const a of args.slice(1)) for (const f of optionFlags(toks, match, a)) { consumed.add(f.k); flags.push(f) }
    /* `it('title')` with no function: Vitest's todo — it runs nothing (the second fix round, Astra 3) */
    if (!suite && titled && args.length === 1 && !names.includes('todo')) flags.push({ state: 'skipped', form: `${label}('…') with no body (a todo)` })
    decls.push({ k, suite, title: titled ? toks[first[0]].raw : null, from: open, to: close, flags })
  }
  return { decls, skips, hooks, match, rev, consumed }
}

/* WHAT A RUN-TIME SKIP REACHES. Inside a test's span: that test. Otherwise it depends on the function it is written in —
   a describe's own body or a hook's (`beforeEach`…) reaches every test of that describe (or of the file, for a hook at
   the top); a statement at the file's top level reaches every test of the file; a helper (`const desktopOnly = () =>
   test.skip(…)`) reaches nothing by itself, but each call of it by name is a skip where the call stands. A helper with
   no name, or a place the check does not know, is { helper: null }: the check cannot place it, and fails closed.
   Found by the census of the repo's own browser files (5 Dec 26), whose first reading of a top-level helper skipped
   the whole file.
   Returns at(k) → { test } | { scope: a describe or hook, or null for the file } | { helper: its name, or null }, and
   declContext(k) → null for a declaration that is a statement of its own, or why it is conditional. */
function resolver(toks, { decls, hooks, match, rev }) {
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

  /* WHETHER A DECLARATION RUNS (the second fix round, Opus F1, Astra 3). A test registers only if the statement that
     declares it runs: a statement of its own in a describe's body, in a `for` loop or a loop callback
     (`forEach`/`map`/`flatMap`), in a plain block or at the file's top level is declared; one after `if (…)`, `else`,
     `&&`, `||`, `?`, `:`, inside a `switch` or a `catch`, or inside any other function — one the check cannot see
     called — is conditional. Walks outward from the declaration's first word to the file. */
  const COND = 'declared under a condition'
  const FN = 'declared inside a function the check cannot follow'
  const EXPR = 'declared inside an expression the check cannot follow'
  /* the function starting at s is an argument: a describe's body or a loop callback continues the walk from the call's
     own statement (its first word); any other function is FN */
  const asArgument = s => {
    if (isW(s - 1, 'async')) s--
    if (!(isP(s - 1, '(') || isP(s - 1, ','))) return FN
    const call = parent[s]
    const d = decls.find(x => x.from === call)
    if (d) return d.suite ? d.k : FN
    if (toks[call - 1]?.t === 'w' && LOOP_CALLS.has(toks[call - 1].v) && isP(call - 2, '.')) {
      /* back to the start of the chain: `[1, 2].forEach`, `Object.entries(x).forEach` */
      let j = call - 3
      for (let guard = 0; guard < 1000; guard++) {
        if (isP(j, ')') || isP(j, ']')) {
          const o = rev.get(j)
          if (o === undefined) return EXPR
          if ((toks[o - 1]?.t === 'w' && !EXPR_WORDS.has(toks[o - 1].v)) || isP(o - 1, ')') || isP(o - 1, ']')) { j = o - 1; continue }
          return o
        }
        if (isP(j - 1, '.')) { j -= 2; continue }
        return j
      }
      return EXPR
    }
    return FN
  }
  const arrowStart = a => (isP(a - 1, ')') ? rev.get(a - 1) : a - 1)
  function declContext(k) {
    let pos = k
    for (let guard = 0; guard < 100000; guard++) {
      const p = toks[pos - 1]
      if (p?.t === 'p' && '&|?:'.includes(p.v)) return COND
      if (isW(pos - 1, 'else')) return COND
      if (p?.t === 'p' && p.v === ')' && p.ctrl) {
        const o = rev.get(pos - 1)
        if (isW(o - 1, 'for')) { pos = o - 1; continue }
        return COND   // if (…), while (…), with (…)
      }
      if (isP(pos - 1, '>') && isP(pos - 2, '=')) {   // an arrow's expression body: `n => test(…)`
        const r = asArgument(arrowStart(pos - 2))
        if (typeof r === 'string') return r
        pos = r; continue
      }
      const b = parent[pos]
      if (b === undefined) return null
      if (!isP(b, '{')) return EXPR
      if (arrowAt(b - 2)) {
        const r = asArgument(arrowStart(b - 2))
        if (typeof r === 'string') return r
        pos = r; continue
      }
      if (isP(b - 1, ')')) {
        const o = rev.get(b - 1)
        if (toks[b - 1].ctrl) { if (isW(o - 1, 'for')) { pos = o - 1; continue } return COND }
        if (isW(o - 1, 'switch') || isW(o - 1, 'catch')) return COND
        /* `function (…) {` as an argument may be a describe's body; a named function or a method is FN */
        if (isW(o - 1, 'function')) {
          const r = asArgument(o - 1)
          if (typeof r === 'string') return r
          pos = r; continue
        }
        return FN
      }
      if (isW(b - 1, 'else')) return COND
      if (isW(b - 1, 'try') || isW(b - 1, 'finally') || isW(b - 1, 'do')) { pos = b - 1; continue }
      if (b === 0 || isP(b - 1, ';') || isP(b - 1, '{') || isP(b - 1, '}')) { pos = b; continue }   // a plain block
      /* `function f(…): void {` — a return type between the parameters and the body: a function all the same */
      for (let j = b - 1; j > b - 12 && j > 0; j--) {
        if (isP(j, ';') || isP(j, '{') || isP(j, '}')) break
        if (isP(j, ':') && isP(j - 1, ')')) return FN
      }
      return EXPR
    }
    return EXPR
  }
  return { at, declContext }
}

/* Every test with a literal title, and what stops it running whole: [{ title, state, forms }] — state 'held' (it runs,
   always, the right way up), 'skipped', 'inverted' or 'conditional' (RANK, worst first); forms names each cause. */
export function testsIn(source, { jsx = true } = {}) {
  const { toks, embedded } = lex(source, { jsx })
  const found = scan(toks)
  const { decls, hooks } = found
  const { at, declContext } = resolver(toks, found)
  const lineAt = pos => source.slice(0, pos).split('\n').length
  const within = (outer, d) => outer.from < d.from && d.to <= outer.to
  /* a hook reaches what its describe reaches; at the top, the file */
  const scopeOf = c => (hooks.includes(c) ? decls.filter(s => s.suite && s.from < c.from && c.to <= s.to).sort((a, b) => b.from - a.from)[0] ?? null : c)
  /* FAIL CLOSED (the second fix round — the host's decision after two rounds of readers each found new forms): a skip
     the check cannot place reaches, for all it can tell, any test of the file. So every skip-like call it did not
     read, every one inside a `${…}` or a JSX `{…}`, and every skip whose place it could not resolve make every test of
     the file conditional, each naming its form and line. */
  const unplaced = [
    ...skipLike(toks).filter(s => !found.consumed.has(s.k)).map(s => ({ form: s.form, pos: toks[s.k].pos })),
    ...skipLike(embedded).map(s => ({ form: `${s.form} inside \${…} or a JSX {…}`, pos: embedded[s.k].pos })),
  ]
  /* each skip, resolved; a named helper's skips are moved to every call of it, as deep as the calls go — a helper
     called from no place the check can see, or calling itself, is unplaced */
  const placed = []
  let pending = found.skips.map(s => ({ ...s, where: at(s.at), seen: new Set() }))
  while (pending.length) {
    const next = []
    for (const s of pending) {
      if (s.where.test || 'scope' in s.where) { placed.push(s); continue }
      const name = s.where.helper
      if (!name || s.seen.has(name)) { unplaced.push({ form: s.form, pos: toks[s.at].pos }); continue }
      const calls = []
      toks.forEach((t, i) => {
        if (t.t === 'w' && t.v === name && toks[i + 1]?.t === 'p' && toks[i + 1].v === '(' && !(toks[i - 1]?.t === 'p' && toks[i - 1].v === '.') && !(toks[i - 1]?.t === 'w' && ['function', 'const', 'let', 'var'].includes(toks[i - 1].v)))
          calls.push(i)
      })
      if (!calls.length) { unplaced.push({ form: s.form, pos: toks[s.at].pos }); continue }
      for (const i of calls) next.push({ ...s, at: i, form: `${name}() → ${s.form}`, where: at(i), seen: new Set([...s.seen, name]) })
    }
    pending = next
  }
  const blind = unplaced.map(u => ({ state: 'conditional', form: `${u.form} at line ${lineAt(u.pos)}: the check cannot tell which tests this reaches` }))
  return decls.filter(d => !d.suite && d.title !== null).map(d => {
    const flags = [...d.flags, ...blind]
    const ctx = declContext(d.k)
    if (ctx) flags.push({ state: 'conditional', form: ctx })
    for (const s of decls) if (s.suite && s !== d && within(s, d)) flags.push(...s.flags.map(f => ({ ...f, form: `its describe: ${f.form}` })))
    for (const s of placed) {
      if (s.where.test) { if (s.where.test === d) flags.push({ ...s, form: `${s.form} in its body` }); continue }
      const scope = scopeOf(s.where.scope)
      if (scope === null) flags.push({ ...s, form: `${s.form} at the file's top level` })
      else if (scope.suite && within(scope, d)) flags.push({ ...s, form: `${s.form} in its describe` })
    }
    return { title: d.title, template: isTemplateTitle(toks, d), state: worst(flags), forms: [...new Set(flags.map(f => f.form))] }
  })
}

/* What the register can say of one title: { state, forms }. 'held' — at least one test of exactly this title runs,
   always, the right way up; 'missing' — no test has it as its first argument (a comment, a describe's title or text
   inside another string never counts); 'skipped' — every test of this title is skipped (by itself, by a describe around
   it, by a skip in its body, its describe or the file); 'inverted' — it runs as `fails`, passing only when its assertions
   fail; 'conditional' — whether it runs is decided as the tests run (`skipIf(x)`, `runIf(x)`, `test.skip(x, …)`), which
   no reading of the text can settle. Of several declarations of one title the likeliest to run speaks. */
export function explainTitle(source, title, opts) {
  const all = testsIn(source, opts)
  const tests = all.filter(sameTitleAs(all, title))
  if (!tests.length) return { state: 'missing', forms: [] }
  /* FAIL CLOSED (fresh Opus, fix read 4): which of them the register means cannot be told, so none speaks for it */
  if (spellingNamesTwo(all, title)) return { state: 'conditional', forms: ['this spelling names tests that run under different titles (a loop and a quoted copy of its text) — cite one test with a written-out title'] }
  return tests.reduce((a, x) => (RANK[x.state] < RANK[a.state] ? x : a))
}
export const findTitle = (source, title, opts) => explainTitle(source, title, opts).state

/* ---------- the mark "Held under D3380: D…" (his D3380, D3393 — Part B of the plan
   docs/superpowers/plans/2026-12-07-held-by-runners-plan.md §2, built by chat 318, 8 Dec 26) ----------
   A new ruling that only settles how one built thing behaves leaves its rulings page once a test holds it whole; its
   line moves to the register, and the entry carries, on a line of its own, `Held under D3380: D<n>` (or `D<n>, D<m>`).
   The document check (docsize-rulings.mjs pageDebts) then takes D<n> as homed with no page line — but only while EVERY
   test the entry cites carries every ruling the mark names AND the words "ask him before changing", in its title or a
   comment inside it or just above it. Any test anywhere naming the number (testNamer, D1941's finder) does not count.
   What this cannot judge — whether the mark names a live ruling, whether that ruling is of a kind that always stays on
   the pages, whether the tests hold every claim, the proof by breaking the app — is the readers' (the plan F-§2); the
   runner guard (held-by-runners.mjs, Part A) already fails a row whose test did not run and pass in GitHub's run. */
export const HELD_RULE = 'D3380'
const MARK_LINE = /^Held under D3380: (D\d+(?:, D\d+)*)$/
/* any line that LOOKS like a try at the mark — a quote, a list or numbered-list marker, a heading, emphasis or code ticks
   before "held under", any case — is read as one, so a mark in a near-miss shape fails loud instead of being passed over
   (fixes round 2, Astra 3: "1. Held under …" and "### Held under …" were neither). Only the bare line is the mark. A try
   needs a ruling number after the words, so prose wrapped onto a line that opens "held under line 533…" is no try (fixes
   round 3, F1); and a heading is a try only with a colon after that number ("### Held under D3380: D512"), so a heading
   naming D3380 and then words ("## Held under D3380 — how it works") stays a heading — the agent's decision. */
const MARK_TRY = /^(?:[\s>*_`+#-]|\d+[.)])*held\s+under\s*:?\s*d\s*\d/i
const HEADING_TRY = /held\s+under\s*:?\s*d\s*\d+\s*:/i

/* Undo the escapes a JavaScript string or template literal may hold: `\xHH`, `\uHHHH`, `\u{…}`, the one-character
   escapes, and a line continuation (a backslash before a line break is nothing). A `${…}` is left as it is written —
   never evaluated. The runner guard (held-by-runners.mjs) shares this one decoder (Part B fixes round 2, Astra 2). */
export function unescapeSource(s) {
  return s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r\n|[\s\S])/g, (_, e) => {
    /* past U+10FFFF no code point exists: left as written, never a crash of the check (fresh Opus, fix read 2, F4) */
    if (e[0] === 'u' && e[1] === '{') { const cp = parseInt(e.slice(2, -1), 16); return cp <= 0x10ffff ? String.fromCodePoint(cp) : '\\' + e }
    if (e[0] === 'u' && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16))
    if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16))
    if (e === '\n' || e === '\r\n' || e === '\r' || e.charCodeAt(0) === 0x2028 || e.charCodeAt(0) === 0x2029) return ''
    return { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' }[e] ?? e
  })
}
/* a `\u{…}` past U+10FFFF: no string can hold it, so a title spelled with one has no value — it matches only its own
   spelling, and the runner guard refuses it (Astra, fix read 3: decoded as written, it matched a test spelled '\\u{…}') */
export function impossibleEscape(s) {
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '\\') continue
    const m = /^u\{([0-9a-fA-F]+)\}/.exec(s.slice(i + 1))
    if (m && parseInt(m[1], 16) > 0x10ffff) return true
    i++
  }
  return false
}
/* past the `}` that closes a `${…}`, from just after its `${`: a brace inside a quoted string or a nested template (with
   its own holes) is text, not code, and never ends the hole (fixes round 3, F2: `${f('}', '…')}` ended at the quoted
   brace and let the words after it count) */
const holeEnd = (s, j) => {
  let depth = 1
  while (j < s.length) {
    const c = s[j]
    if (c === '\\') { j += 2; continue }
    if (c === "'" || c === '"') { j++; while (j < s.length && s[j] !== c) j += s[j] === '\\' ? 2 : 1; j++; continue }
    if (c === '`') {
      j++
      while (j < s.length && s[j] !== '`') {
        if (s[j] === '\\') { j += 2; continue }
        if (s[j] === '$' && s[j + 1] === '{') { j = holeEnd(s, j + 2); continue }
        j++
      }
      j++; continue
    }
    if (c === '{') depth++
    else if (c === '}' && !--depth) return j + 1
    j++
  }
  return j
}
/* a template literal's text with each `${…}` taken out (never evaluated) — its expressions are code, not words */
const withoutHoles = s => {
  let out = '', i = 0
  while (i < s.length) {
    if (s[i] === '\\') { out += s.slice(i, i + 2); i += 2; continue }
    if (s[i] === '$' && s[i + 1] === '{') { out += ' '; i = holeEnd(s, i + 2); continue }
    out += s[i++]
  }
  return out
}
/* ONE identity for a test's title, wherever the check compares titles (Astra's and a fresh Opus's reads of the fixes,
   8 Dec 26, chat 322): the runner sees a title's value, not its spelling — `it('\x63ounts')` runs as "counts". A quoted
   title is its decoded value; a template with no real `${…}` (an escaped `\${` is text) its decoded value after its own
   line breaks, CR or CR LF, become LF, as JavaScript reads them; a template with a real `${…}` has no value the check can
   know without running it (null), and is matched by its spelling only. Same spelling always matches; otherwise the
   values must be equal. The cited title's value is read as written in a quote, and as every declaration spelled exactly
   like it reads, so neither spelling hides the other. Known limit: a title made by code (`String.raw`, a constant inside
   `${…}`) is no literal and is not seen. */
const isTemplateTitle = (toks, d) => { const tok = toks[d.from + 1]; return tok?.t === 'str' && tok.q === '`' }
export function titleKey(spelling, template) {
  if (impossibleEscape(spelling)) return null
  if (!template) return unescapeSource(spelling)
  if (withoutHoles(spelling) !== spelling) return null
  return unescapeSource(spelling.replace(/\r\n?/g, '\n'))
}
/* do the tests spelled exactly like `title` run under more than one title? A real `${…}` template is its own identity
   (its spelling and kind); every other test is its value */
function spellingNamesTwo(decls, title) {
  const ids = new Set(decls.filter(d => d.title === title).map(d => titleKey(d.title, d.template) ?? `\u0000template:${d.title}`))
  return ids.size > 1
}
/* a test of `decls` ({ title, template }) that is the cited title */
function sameTitleAs(decls, title) {
  /* the cited title is what the tests spelled exactly like it are — their own kinds and values; only when none is, its
     value read as a quote, and never for a spelling with a real `${…}`: else another test whose text happened to read
     the same would lend the cited one its running state and its mark (fresh Opus and Astra, fix read 3) */
  const exact = decls.filter(d => d.title === title)
  /* one spelling naming tests that run under different titles (a loop and a quoted copy of its text) is refused by
     explainTitle (spellingNamesTwo); here it matches by spelling only (fresh Opus, fix read 4) */
  const keys = new Set((spellingNamesTwo(decls, title) ? [] : exact.length ? exact.map(d => titleKey(d.title, d.template)) : withoutHoles(title) === title ? [titleKey(title, false)] : []).filter(k => k !== null))
  return d => {
    if (d.title === title) return true
    const k = titleKey(d.title, d.template)
    return k !== null && keys.has(k)
  }
}
const MARK_SHAPE = 'write it on a line of its own, exactly "Held under D3380: D<n>" (several rulings: "Held under D3380: D<n>, D<m>")'
export const ASK_WORDS = 'ask him before changing'

/* The register's marked entries: { entries: [{ line — the mark's, ids, rows — parseRegister's rows between the entry's
   heading and the next heading }], errors: [{ line, error }] }. An entry is a heading's section. A line inside a code
   fence is an example, never a mark (the fence rule parseRegister reads). */
export function heldMarks(text) {
  const lines = text.split(/\r?\n/), heads = [], errors = []
  let fence = null
  lines.forEach((raw, i) => {
    const line = raw.trim().replace(/^(?:>\s?)+/, '').trim()
    if (fence) { if (new RegExp(`^${fence.ch === '`' ? '`' : '~'}{${fence.len},}\\s*$`).test(line)) fence = null; return }
    const f = /^(`{3,}|~{3,})(.*)$/.exec(line)
    if (f && !(f[1][0] === '`' && f[2].includes('`'))) { fence = { ch: f[1][0], len: f[1].length }; return }
    /* the try is read before the heading: "### Held under …" is a mark in the wrong shape, not an entry's heading; and the
       mark is the bare line itself — one in a quote is in the wrong shape too (fixes round 2, Astra 3) */
    const tried = MARK_TRY.test(raw.trim()) && (!/^#{1,6}\s/.test(line) || HEADING_TRY.test(line))
    if (!tried && /^#{1,6}\s/.test(line)) { heads.push({ line: i + 1, marks: [] }); return }
    if (!tried) return
    const m = MARK_LINE.exec(raw.trim())
    if (!m) errors.push({ line: i + 1, error: `a mark not in its one shape — ${MARK_SHAPE}` })
    else if (!heads.length) errors.push({ line: i + 1, error: `a mark before any entry's heading — put it under the entry it marks; ${MARK_SHAPE}` })
    else heads[heads.length - 1].marks.push({ line: i + 1, ids: [...new Set(m[1].split(', '))] })
  })
  const rows = parseRegister(text), entries = []
  heads.forEach((h, k) => {
    if (!h.marks.length) return
    if (h.marks.length > 1) { errors.push({ line: h.marks[1].line, error: `two marks in one entry (the first on line ${h.marks[0].line}) — ${MARK_SHAPE}, once` }); return }
    const end = heads[k + 1]?.line ?? Infinity
    const mine = rows.filter(r => r.line > h.line && r.line < end)
    if (!mine.length) { errors.push({ line: h.marks[0].line, error: 'a marked entry that cites no test — a ruling leaves its page only once a test holds it whole (D3380, D3393)' }); return }
    entries.push({ line: h.marks[0].line, ids: h.marks[0].ids, rows: mine })
  })
  return { entries, errors: errors.sort((a, b) => a.line - b.line) }
}

/* What a test of this title does NOT carry, of each ruling in `ids` and the words "ask him before changing" — read in its
   title, in a comment inside the test, and in the comments just above it (each separated from the next, and the last
   from the test, only by spaces and at most one line break). [] when EVERY running test of the title carries all (a
   skipped copy is not counted); otherwise what any of them lacks; null when no test has the title. A string in the
   test's body is no comment. */
export function carries(source, title, ids, { jsx = true } = {}) {
  const { toks, comments } = lex(source, { jsx })
  /* each declaration beside its state: testsIn reads the same source through the same lexer and scan, and keeps the same
     declarations (not a describe, a literal title) in the same order, so the two lists pair by index */
  const states = testsIn(source, { jsx })
  const all = scan(toks).decls.filter(d => !d.suite && d.title !== null)
  /* one title, however it is spelled (titleKey, above): a copy spelled with an escape is the same running test, so it is
     cited too and must carry the mark (Astra's read of the fixes, 8 Dec 26) */
  const same = sameTitleAs(all.map(d => ({ title: d.title, template: isTemplateTitle(toks, d) })), title)
  const sameDecl = d => same({ title: d.title, template: isTemplateTitle(toks, d) })
  const named = all.filter(sameDecl)
  if (!named.length) return null
  /* only a copy that RUNS can carry the mark (fixes round 1, C1): the register check and the runner guard hold a title by
     its running copy, so a skipped, inverted or conditional copy carrying the words would vouch for a test that does not.
     No running copy: the mark is carried by nothing, and the rows' own checks say why */
  const tests = all.filter((d, i) => sameDecl(d) && states[i]?.state === 'held')
  const clean = t => t.replace(/^\s*\*+/gm, ' ').replace(/\s+/g, ' ')
  const words = `the words "${ASK_WORDS}"`
  /* EVERY running copy must carry it (fixes round 2, Astra 1): the register cites a title, so each running test of that
     title is cited; what any one of them lacks is missing */
  const lacking = new Set(tests.length ? [] : [...ids, words])
  for (const d of tests) {
    /* the title as its value, not its spelling (fixes round 2, Astra 2): its escapes decoded, a template's `${…}` taken
       out unevaluated — an x-escape of a space is a space, a u-escape of D is a D, and words inside an expression are
       code */
    const tok = toks[d.from + 1]
    const value = unescapeSource(tok?.t === 'str' && tok.q === '`' ? withoutHoles(d.title) : d.title)
    const start = toks[d.k].pos, end = d.to < toks.length ? toks[d.to].pos + 1 : source.length
    const near = comments.filter(c => c.start >= start && c.end <= end)
    let at = start
    for (let j = comments.length - 1; j >= 0; j--) {
      const c = comments[j]
      if (c.end > at) continue
      const gap = source.slice(c.end, at)
      if (/\S/.test(gap) || (gap.match(/\n/g) || []).length > 1) break
      /* a comment across a line break counts only if it starts its own line — one ending the line of the code before it
         (`}) // D512 …` closing the previous test) belongs to that code (fixes round 1, C2); on the test's own line, with
         no break between, it counts */
      if (gap.includes('\n') && /\S/.test(source.slice(source.lastIndexOf('\n', c.start - 1) + 1, c.start))) break
      near.push(c); at = c.start
    }
    const text = [value, ...near.map(c => c.text)].map(clean).join(' ')
    for (const id of ids) if (!new RegExp(`\\b${id}\\b(?!\\.\\d)`).test(text)) lacking.add(id)
    if (!text.toLowerCase().includes(ASK_WORDS)) lacking.add(words)
  }
  /* in a steady order: the rulings as the mark names them, then the words */
  return [...ids, words].filter(x => lacking.has(x))
}

/* The register's marks, checked: { marks: Map d -> { at, problems: [] }, fails: [] }. `fails` — a mark the check cannot
   read (checkRegister fails on each); `problems` — each cited test of the entry that cannot be read or does not carry
   what it must (pageDebts makes each a debt of its ruling). A ruling marked in two entries is held only if both hold. */
export function heldUnder({ registerPath, root }) {
  const marks = new Map(), fails = []
  if (!existsSync(registerPath)) return { marks, fails }   // checkRegister fails a missing register by itself
  const name = relative(root, registerPath).replace(/\\/g, '/')
  const { entries, errors } = heldMarks(readFileSync(registerPath, 'utf8'))
  for (const e of errors) fails.push(`${name} line ${e.line} — ${e.error}`)
  for (const e of entries) {
    const problems = []
    for (const row of e.rows) {
      if (row.error) { problems.push(`line ${row.line} cannot be read (${row.error})`); continue }
      const path = join(root, row.file)
      if (!existsSync(path)) { problems.push(`line ${row.line}: no such test file \`${row.file}\``); continue }
      const miss = carries(readFileSync(path, 'utf8'), row.title, e.ids, { jsx: row.file.endsWith('.tsx') })
      if (miss === null) problems.push(`line ${row.line}: no test titled "${row.title}" in \`${row.file}\``)
      else if (miss.length) problems.push(`line ${row.line}: the test "${row.title}" (\`${row.file}\`) does not carry ${miss.join(' or ')} in its title or a comment inside it or just above it`)
    }
    const at = `${name} line ${e.line}`
    for (const d of e.ids) {
      const prev = marks.get(d)
      marks.set(d, prev ? { at: `${prev.at} and ${at}`, problems: [...prev.problems, ...problems] } : { at, problems })
    }
  }
  return { marks, fails }
}

/* ---------- the check ---------- */

/* WHY A CITED FILE WOULD NEVER RUN on GitHub, or null when a runner runs it (the second fix round, Opus F5): a browser
   file only where a project's `testMatch` in playwright.config.ts matches it (read from the file's text — none read,
   it fails closed); a unit file where vite.config.ts's two Vitest projects include it, `src/**` ending `.test.ts` or
   `.test.tsx` (checked 5 Dec 26: `src/**\/*.test.{ts,tsx}` and the Leave War's `src/leavewar/**\/*.test.{ts,tsx}`); a
   script's tests where a workflow under .github/workflows names the file. */
function notRun(root, file) {
  if (file.startsWith('e2e/')) {
    const cfg = join(root, 'playwright.config.ts')
    const pats = existsSync(cfg) ? [...readFileSync(cfg, 'utf8').matchAll(/testMatch:\s*\/((?:\\.|[^/\\\n])+)\/([a-z]*)/g)] : []
    if (!pats.length) return 'the check cannot read which browser files run (no testMatch pattern found in playwright.config.ts), so it cannot tell this one does'
    return pats.some(m => new RegExp(m[1], m[2]).test(file)) ? null : 'no project of playwright.config.ts runs it (no testMatch pattern matches the file)'
  }
  if (file.startsWith('src/')) return /\.test\.tsx?$/.test(file) ? null : 'Vitest does not run it — vite.config.ts runs only src/**/*.test.{ts,tsx}'
  if (file.startsWith('scripts/') && file.endsWith('.test.mjs')) {
    const wf = join(root, '..', '.github', 'workflows')
    const texts = existsSync(wf) ? readdirSync(wf).filter(f => /\.ya?ml$/.test(f)).map(f => readFileSync(join(wf, f), 'utf8')) : []
    return texts.some(t => t.includes(`raptor-port/${file}`)) ? null : 'no workflow under .github/workflows runs it'
  }
  return 'no test runner runs it (the check knows e2e/ under Playwright, src/ under Vitest, scripts/*.test.mjs named in a workflow)'
}

/* The failures, empty when every title the register names is a test that runs. `root` is the raptor-port/ folder:
   the register names each test file from there. */
export function checkRegister({ registerPath, root }) {
  const name = relative(root, registerPath).replace(/\\/g, '/')
  if (!existsSync(registerPath)) return [`${name} is missing — the register of rules held by tests; restore it from the base, never delete it (its rules left their pages on its word)`]
  const fails = []
  for (const row of parseRegister(readFileSync(registerPath, 'utf8'))) {
    const at = row.file ? `${name} line ${row.line}: \`${row.file}\`` : `${name} line ${row.line}`
    if (row.error) { fails.push(`${at} — ${row.error}; ${FIX}`); continue }
    const path = join(root, row.file)
    if (!existsSync(path)) { fails.push(`${at} — no such test file, so "${row.title}" holds nothing; ${FIX}`); continue }
    const why = notRun(root, row.file)
    if (why) { fails.push(`${at} — ${why}, so "${row.title}" holds nothing; ${FIX}`); continue }
    const { state, forms } = explainTitle(readFileSync(path, 'utf8'), row.title, { jsx: row.file.endsWith('.tsx') })
    const how = forms.join('; ')
    if (state === 'missing') fails.push(`${at} — no test titled "${row.title}" (renamed or deleted?); ${FIX}`)
    else if (state === 'skipped') fails.push(`${at} — the test "${row.title}" is skipped (${how}), so it holds nothing; ${FIX}`)
    else if (state === 'inverted') fails.push(`${at} — the test "${row.title}" runs as one that must fail (${how}), so it holds the opposite of its claim; ${FIX}`)
    else if (state === 'conditional') fails.push(`${at} — the test "${row.title}" runs only on a condition (${how}); a test the register names must run unconditionally; ${FIX}`)
  }
  /* a mark "Held under D3380" the check cannot read fails here, loud (his D3380, D3393); what its tests carry is
     pageDebts's, per ruling */
  fails.push(...heldUnder({ registerPath, root }).fails)
  return fails
}
