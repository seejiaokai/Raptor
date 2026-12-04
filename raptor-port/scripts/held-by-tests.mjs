/* THE REGISTER OF RULES HELD BY TESTS, AND THE CHECK THAT KEEPS IT (his D3306, D3307, 5 Dec 26 — the plan,
 * raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md §2.6 and §3, "Keeping a held rule held
 * afterwards"). A built rule may leave its rulings page once tests are proved to hold every claim it makes; the line is
 * moved whole to docs/held-by-tests.md, each claim beside its test file and title. Nothing then stops a later change
 * from renaming that test or skipping it — the rule would leave the page AND the tests, unseen. So the document gate
 * reads the register and fails when a test title it names is gone or skipped.
 *
 * What it cannot see: an assertion weakened inside a test that still runs under the same title. That stays a rule for
 * whoever changes the test (the bug-check checklist), not a check — reading what a test proves is a reader's job.
 *
 * No parser for JavaScript is used: the repo's scripts carry no dependencies, and the question is narrow — "is there a
 * live `it(` / `test(` whose first argument is this exact string?". A small lexer that knows strings, template literals,
 * comments and (by a heuristic) regex literals is enough to keep a `{` or `(` inside any of them from throwing the
 * bracket depth off, which is all the "inside a skipped describe" question needs.
 *
 * Imported by docsize.mjs (its structure checks, so the Stop hook and GitHub's Docs guard both run it); its tests are
 * held-by-tests.test.mjs. */
import { readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const TEST_PATH = /\.(test\.ts|test\.tsx|test\.mjs|spec\.ts)$/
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
   tables and lines inside a fenced block are passed over. A row that names a test file but whose third cell is no code
   span is returned as an error — the register means to cite a test there, and a check that skipped it would hold nothing. */
export function parseRegister(text) {
  const out = []
  let fence = null
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim()
    const f = /^(```+|~~~+)/.exec(line)
    if (f) { if (!fence) fence = f[1][0]; else if (line.startsWith(fence)) fence = null; return }
    if (fence || !line.startsWith('|')) return
    const cells = cellsOf(line)
    const file = codeSpan(cells[1] || '')
    if (file === null || !TEST_PATH.test(file)) return
    const title = codeSpan(cells[2] || '')
    if (title === null) out.push({ line: i + 1, file, error: 'its third cell is not the test\'s title in a code span' })
    else out.push({ line: i + 1, file, title })
  })
  return out
}

/* ---------- the test source ---------- */

/* After these a `/` opens a regex literal, not a division — the usual heuristic; wrong only for code no test file holds. */
const REGEX_AFTER_PUNCT = new Set('(,=:[!&|?{};+-*%<>~^'.split(''))
const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await'])

/* The source as tokens: words, single punctuation, and whole literals ({ t: 'str', raw } — the text between the quotes,
   escapes and `${…}` kept as written). Comments are dropped. A quoted string stops at the end of its line, so a stray
   apostrophe (JSX text, say) costs one line, not the rest of the file. */
function lex(src) {
  const toks = []
  let i = 0
  const n = src.length
  const prevSignificant = () => toks[toks.length - 1]
  /* past a template literal's closing backtick, from just after its opening one; a `${…}` is skipped as code */
  const skipTemplate = j => {
    while (j < n) {
      const c = src[j]
      if (c === '\\') { j += 2; continue }
      if (c === '`') return j + 1
      if (c === '$' && src[j + 1] === '{') { j = skipCode(j + 2, '}'); continue }
      j++
    }
    return n
  }
  /* past the `close` that ends a nested stretch of code (a `${…}`), strings, comments and brackets inside it skipped */
  const skipCode = (j, close) => {
    let depth = 0
    while (j < n) {
      const c = src[j]
      if (c === '/' && src[j + 1] === '/') { while (j < n && src[j] !== '\n') j++; continue }
      if (c === '/' && src[j + 1] === '*') { const e = src.indexOf('*/', j + 2); j = e < 0 ? n : e + 2; continue }
      if (c === "'" || c === '"') { j = skipQuoted(j + 1, c); continue }
      if (c === '`') { j = skipTemplate(j + 1); continue }
      if (c === '{') depth++
      else if (c === '}') { if (depth === 0 && close === '}') return j + 1; depth-- }
      j++
    }
    return n
  }
  const skipQuoted = (j, q) => {
    while (j < n) {
      const c = src[j]
      if (c === '\\') { j += 2; continue }
      if (c === q) return j + 1
      if (c === '\n') return j
      j++
    }
    return n
  }
  while (i < n) {
    const c = src[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue }
    if (c === "'" || c === '"') {
      const end = skipQuoted(i + 1, c)
      const closed = src[end - 1] === c && end - 1 > i
      toks.push({ t: 'str', raw: src.slice(i + 1, closed ? end - 1 : end) })
      i = end; continue
    }
    if (c === '`') {
      const end = skipTemplate(i + 1)
      toks.push({ t: 'str', raw: src.slice(i + 1, end - 1) })
      i = end; continue
    }
    if (c === '/') {
      const p = prevSignificant()
      const regex = !p || (p.t === 'p' && REGEX_AFTER_PUNCT.has(p.v)) || (p.t === 'w' && REGEX_AFTER_WORD.has(p.v))
      if (regex) {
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
    }
    const w = /^[A-Za-z_$][\w$]*/.exec(src.slice(i, i + 200))
    if (w) { toks.push({ t: 'w', v: w[0] }); i += w[0].length; continue }
    toks.push({ t: 'p', v: c }); i++
  }
  return toks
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

const ROOTS = new Set(['it', 'test', 'xit', 'xtest', 'describe', 'xdescribe'])
const SKIPS = new Set(['skip', 'todo', 'fixme'])

/* Every declaration whose first argument is one string literal: { describe, skipped, title, from, to } — from and to the
   token span of its argument list, so a test can be placed inside a describe's body. */
function declarations(toks) {
  const match = matchBrackets(toks)
  const out = []
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k]
    if (t.t !== 'w' || !ROOTS.has(t.v)) continue
    const before = toks[k - 1]
    /* `re.test('x')` is a method, `function test(` a definition — neither declares a test */
    if (before && ((before.t === 'p' && before.v === '.') || (before.t === 'w' && before.v === 'function'))) continue
    const mods = []
    let j = k + 1
    for (;;) {
      if (toks[j]?.t === 'p' && toks[j].v === '.' && toks[j + 1]?.t === 'w') { mods.push(toks[j + 1].v); j += 2; continue }
      /* `it.each\`table\`(…)` — a tagged table before the call */
      if (toks[j]?.t === 'str' && mods.includes('each')) { j++; continue }
      if (toks[j]?.t === 'p' && toks[j].v === '(') {
        const close = match.get(j)
        /* `it.each(table)('title', …)` — the first call only builds the test; the next one declares it */
        if (toks[close + 1]?.t === 'p' && toks[close + 1].v === '(') { j = close + 1; continue }
        const first = toks[j + 1], after = toks[j + 2]
        if (first?.t === 'str' && after?.t === 'p' && (after.v === ',' || after.v === ')')) {
          const describe = t.v === 'describe' || t.v === 'xdescribe' || mods.includes('describe')
          const skipped = t.v.startsWith('x') || mods.some(m => SKIPS.has(m))
          out.push({ describe, skipped, title: first.raw, from: j, to: close })
        }
      }
      break
    }
  }
  return out
}

/* 'held' — at least one test of exactly this title that is not skipped, by itself or by a skipped describe around it;
   'skipped' — every test of this title is; 'missing' — no test has it as its first argument (a comment, a describe's
   title or text inside another string never counts). */
export function findTitle(source, title) {
  const decls = declarations(lex(source))
  const skippedBodies = decls.filter(d => d.describe && d.skipped)
  const tests = decls.filter(d => !d.describe && d.title === title)
  if (!tests.length) return 'missing'
  const live = tests.some(d => !d.skipped && !skippedBodies.some(b => b.from < d.from && d.to <= b.to))
  return live ? 'held' : 'skipped'
}

/* ---------- the check ---------- */

/* The failures, empty when every title the register names is a live test. `root` is the raptor-port/ folder: the
   register names each test file from there. */
export function checkRegister({ registerPath, root }) {
  const name = relative(root, registerPath).replace(/\\/g, '/')
  if (!existsSync(registerPath)) return [`${name} is missing — the register of rules held by tests; restore it from the base, never delete it (its rules left their pages on its word)`]
  const fails = []
  for (const row of parseRegister(readFileSync(registerPath, 'utf8'))) {
    const at = `${name} line ${row.line}: \`${row.file}\``
    if (row.error) { fails.push(`${at} — ${row.error}; ${FIX}`); continue }
    const path = join(root, row.file)
    if (!existsSync(path)) { fails.push(`${at} — no such test file, so "${row.title}" holds nothing; ${FIX}`); continue }
    const state = findTitle(readFileSync(path, 'utf8'), row.title)
    if (state === 'missing') fails.push(`${at} — no test titled "${row.title}" (renamed or deleted?); ${FIX}`)
    else if (state === 'skipped') fails.push(`${at} — the test "${row.title}" is skipped, so it holds nothing; ${FIX}`)
  }
  return fails
}
