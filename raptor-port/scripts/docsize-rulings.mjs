/* THE RULINGS' SHAPE, READ ONE WAY — by the document gate (docsize.mjs) and the converter (backlog-archive.mjs
 * --rulings), so the two can never disagree about what a row is (owner, D390, 28 Sep 26 — the rulings slim-down;
 * plan: raptor-port/docs/superpowers/plans/2026-09-28-rulings-slim-down-plan.md).
 *
 * Every ruling is ONE FULL ROW — `| D<n> | <date> | his words | what it means | where it lives |`, six `|` — kept
 * whole in `.claude/decisions-full/<area>.md` (searched, never loaded by itself), and ONE SHORT LINE —
 * `| D<n> | <date> | the rule[ — changed by D<a>, D<b>] |`, four `|` — in the area file under
 * `.claude/rules/decisions/`, which is what every chat loads. A row is told by its count of unescaped `|`; any other
 * count is refused (Astra's red team: four rows once had five, one had seven). A ruling's IDENTITY is its full row.
 *
 * Named after the gate (docsize-*.mjs) so the deploy workflow's docs-only skip list covers it. */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const DECISIONS = 'DECISIONS.md'
export const RULINGS_DIR = '.claude/rules/decisions'
export const FULL_DIR = '.claude/decisions-full'
export const RULINGS_ARCHIVE = 'DECISIONS-ARCHIVE.md'
/* the short line's rule text, change tail not counted — "one to two lines" (D390) */
export const SHORT_MAX = 350
export const ROW_ID = /^\|\s*(D\d+)\s*\|/
export const SHORT_HEADER = '| # | Date | The rule |'
export const SHORT_SEP = '|---|---|---|'
export const FULL_HEADER = '| # | Date | His ruling, in his words where short enough | What it means | Where it lives now |'
export const FULL_SEP = '|---|---|---|---|---|'

/* The code-block rule every document tool here shares (docsize.mjs and backlog-archive.mjs carry the same body):
   opens on 3+ backticks or tildes, closes only on the SAME character, at least as long, with nothing after. */
export function fenceStep(fence, line) {
  const f = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
  if (!f) return fence
  if (fence) return f[1][0] === fence.ch && f[1].length >= fence.len && !f[2].trim() ? null : fence
  return { ch: f[1][0], len: f[1].length }
}
/* for each line, whether it sits inside (or opens / closes) a code block */
export const fencedFlags = lines => { let fence = null; return lines.map(l => { const was = fence; fence = fenceStep(fence, l.replace(/\r?\n$/, '')); return !!(was || fence) }) }

/* A SKILL NOTE'S HEADING, read one way ([MERGE-ONCE-RECORDS], Astra 5 of the code read, 8 Nov 26): `### Observation N:`
   at the start of a line OUTSIDE a code block — a heading inside a fence is an example, not a note. The document gate
   counts with it, the merge step (records-merge.mjs) cuts the log and finds the highest number with it, and its replay
   counts identities with it, so the three can never disagree about what a note is. */
export const OBS_HEAD = /^### Observation (\d+):(.*)$/
/* ROUND 3 of [MERGE-ONCE-RECORDS] (Opus re-read 3, 8 Nov 26): a code block still open at the END of the text is not a
   code block — its opener is text, and the lines are scanned again — so one stray "```" in a note can never hide every
   later note heading from the cut, the next number, the gate and the replay. `unclosedFences` lists those openers (their
   indices), for the gate to name. */
function fenceScan(lines) {
  const bare = lines.map(l => l.replace(/\r?\n$/, '')), skip = new Set()
  for (;;) {
    let fence = null, at = -1
    const flags = bare.map((l, i) => { if (skip.has(i)) return !!fence; const was = fence; fence = fenceStep(fence, l); if (!was && fence) at = i; return !!(was || fence) })
    if (!fence) return { flags, skip }
    skip.add(at)
  }
}
export const closedFencedFlags = lines => fenceScan(lines).flags
export const unclosedFences = lines => [...fenceScan(lines).skip].sort((a, b) => a - b)
/* every note heading in a text: { n, title, line } (line: its index among the text's lines) */
export function observationHeads(text) {
  const ls = (text || '').split('\n').map(l => l.replace(/\r$/, '')), fenced = closedFencedFlags(ls), out = []
  ls.forEach((l, i) => { const m = !fenced[i] && OBS_HEAD.exec(l); if (m) out.push({ n: m[1], title: m[2].trim(), line: i }) })
  return out
}

export const pipes = line => { let n = 0; for (let i = 0; i < line.length; i++) if (line[i] === '|' && line[i - 1] !== '\\') n++; return n }
export const kindOf = line => { const n = pipes(line.replace(/\r?\n$/, '').trimEnd()); return n === 4 ? 'short' : n === 6 ? 'full' : 'bad' }
export const cellsOf = line => line.replace(/\r?\n$/, '').trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(s => s.trim())
export const isRow = line => ROW_ID.test(line)
export const idOf = line => (ROW_ID.exec(line) || [])[1]
export const stem = f => f.split('/').pop()

/* Bold spans, and the CHANGE MARKS among them: a bold span holding a change word — optionally "IN PART" and a date —
   then BY and a ruling number. It names every D-number from BY to the first colon or the span's end (D305: "BY D310
   (…) and D322 (…)"). Read from the ruling cell AND the meaning cell (D85's mark sits in the ruling cell). */
export const boldSpans = s => [...(s || '').matchAll(/\*\*(.+?)\*\*/g)].map(m => m[1])
const CHANGE = '\\b(?:NARROWED|AMENDED(?:\\s+AGAIN)?|REPLACED|SUPERSEDED|EXTENDED|WIDENED|REFINED|SET\\s+ASIDE|ANSWERED|CORRECTED|REVERSED|SETTLED)\\b(?:\\s+IN\\s+PART)?(?:\\s+(?:the\\s+same\\s+(?:day|hour|evening)|again|\\d{1,2}\\s+[A-Z][a-z]{2}\\s+\\d{2}))?\\s+BY\\s+(?=D\\d)'
export const isMarkSpan = span => new RegExp(CHANGE, 'i').test(span)
export function marksOf(cells) {
  const out = new Set()
  for (const cell of [cells[2], cells[3]]) for (const span of boldSpans(cell)) for (const m of span.matchAll(new RegExp(CHANGE, 'gi'))) {
    const upto = span.slice(m.index + m[0].length).split(':')[0]
    for (const d of upto.match(/D\d+/g) || []) out.add(d)
  }
  out.delete(cells[0])
  return out
}
/* The heading: the meaning cell's first bold span that is not a change mark. A new row's heading becomes its short
   line, so it must state the rule alone (DECISIONS.md step 1). */
export function headingOf(cells) { for (const s of boldSpans(cells[3])) if (!isMarkSpan(s)) return s.trim(); return null }
/* why a heading cannot serve as a short line — null when it can */
export function headingProblem(d, h) {
  if (!h) return `${d}'s meaning cell has no bold heading — open it with one bold sentence that states the rule on its own`
  if (h.includes('|')) return `${d}'s heading holds a "|" — write it without one`
  if ([...h].length > SHORT_MAX) return `${d}'s heading is ${[...h].length} characters — shorten its first bold sentence to at most ${SHORT_MAX}, stating the rule on its own`
  if (/:\s*$/.test(h)) return `${d}'s heading ends in ":" and so does not state the rule on its own — rewrite its first bold sentence`
  return shortTextProblem(d, h)
}

/* THE RETIRE MARK (DECISIONS.md step 2) at the head of a full row's RULING cell: the row leaves for the archive. One
   definition for both scripts (Fable's code read); the dated and dashed forms the change marks teach are accepted too
   ("**— REPLACED 27 Sep 26 BY D300: …**"). */
/* "replaced by D<n>" at the head of the ruling cell, the number it names in group 1 — the gate's "no such ruling" check
   reads this same pattern, so the grammar is written once (Fable's verification) */
export const REPLACED_BY = /^\*\*(?:—\s*)?(?:REPLACED|REVERSED|SUPERSEDED|ENDED)(?:\s+\d{1,2}\s+[A-Z][a-z]{2}\s+\d{2})?\s+BY\s+(D\d+)/
export const MARKED = new RegExp(`(?:${REPLACED_BY.source})|^\\*\\*(?:—\\s*)?SPENT\\b`)
export const isRetired = cells => MARKED.test(cells[2] || '')
/* Is this live row the same ruling as that archived one — equal but for the retire mark at the head of the ruling cell?
   A live row under an archived number with OTHER text is a reused number, never a copy to drop (Fable's code read). Only
   a leading span that IS a retire mark is set aside — never his own bold words (both verifications). */
const unmark = c => (MARKED.test(c || '') ? c.replace(/^\*\*[^*]*\*\*\s*/, '') : (c || ''))
export const sameRuling = (a, b) => { const x = cellsOf(a), y = cellsOf(b); return x.length === y.length && x.every((c, i) => (i === 2 ? unmark(c) === unmark(y[i]) : c === y[i])) }

/* why a short line's rule text cannot stand — null when it can: empty, over the cap, any "|" at all (an escaped one
   too), or the reserved tail syntax inside the text (Astra's code read: "— changed by D999 — changed by D20" passed) */
export function shortTextProblem(d, text) {
  const t = (text || '').trim()
  if (!t) return `${d}'s short line is empty — state the rule`
  if (t.includes('|')) return `${d}'s short line holds a "|" — write it without one (not even "\\|")`
  if (/—\s*changed by\s+D\d/i.test(t)) return `${d}'s short line holds "— changed by D…" inside its text — that is the tail's syntax, written by the converter from the full row's marks`
  if ([...t].length > SHORT_MAX) return `${d}'s short line is ${[...t].length} characters (its change tail not counted) — at most ${SHORT_MAX}: state the rule, the detail stays in its full row`
  return null
}

/* the short line: its rule text, then its change tail — which names exactly the rulings its full row's marks name */
const TAIL = /\s—\schanged by (D\d+(?:, D\d+)*)$/
export const tailOf = ids => ids.size ? ` — changed by ${[...ids].sort((a, b) => +b.slice(1) - +a.slice(1)).join(', ')}` : ''
export function parseShort(line) {
  const [d, date, ...rest] = cellsOf(line)
  const whole = rest.join('|')
  const m = TAIL.exec(whole)
  return { d, date, text: m ? whole.slice(0, m.index) : whole, tail: new Set(m ? m[1].split(', ') : []) }
}
export const shortLine = (d, date, text, marks) => `| ${d} | ${date} | ${text}${tailOf(marks)} |`

/* the dates rows carry ("22 Sep 26"), for keeping a table newest first */
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 }
export const dateKey = s => { const m = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{2})$/.exec((s || '').trim()); return m ? (2000 + +m[3]) * 10000 + (MON[m[2]] ?? 0) * 100 + +m[1] : 0 }

/* Every row of a rulings file, outside code blocks: { d, kind, line (no line end), index } */
export function rowsOf(text) {
  const ls = (text || '').split('\n').map(l => l.replace(/\r$/, ''))
  const inF = fencedFlags(ls)
  return ls.flatMap((line, index) => !inF[index] && isRow(line) ? [{ d: idOf(line), kind: kindOf(line), line, index }] : [])
}

/* Text written in capitals (D970: ordinary letters, capitals only where a name or a short form has them) — two letters
   in five capitals, at least 20 letters to judge by, or three capital words to open it. The short lines' check and the
   pages' read it the same way. */
export const capsText = t => { const s = t || '', l = (s.match(/[A-Za-z]/g) || []).length, u = (s.match(/[A-Z]/g) || []).length; return (l >= 20 && u / l >= 0.4) || /^(?:[A-Z][A-Z'’-]*\s+){3}/.test(s) }

/* THE PAGE SHAPE (owner, D1735, 7 Nov 26 — the rules diet: raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md
   §2, §5). An area converts from one short line per ruling to a page of how it works now: each rule stated once, the
   rulings behind it cited after it as [D12, D40]; the full rows stay whole in .claude/decisions-full/. The MARKER in a
   file's body says which shape it is in — an HTML comment, not a frontmatter key, so the general file (no frontmatter)
   keeps loading in every chat — and the gate and the recorder treat a marked file the new way and every other the old
   way, so the areas convert one at a time and main stays green between them (Astra's read of the plan, finding 1). */
export const PAGE_MARK = '<!-- shape: page -->'
/* THE TRIAL OF BUILT RULINGS HELD BY TESTS (owner, D1941, 9 Nov 26 — first on the Tracker's page, shown to him before any
   other area). A page carrying this marker, on a line of its own under PAGE_MARK, may name a live ruling of its own area on
   ONE bullet that opens "Built, held by tests" instead of stating it: the detail of what is built lives in the app and its
   tests, and the full row keeps his words. The gate takes a number there only when a test names it, found by the one test
   finder below, which rulecheck.mjs uses too; any other number there fails, by name. Every other check stands. */
export const TRIAL_MARK = '<!-- trial: built rulings by test -->'
export const BUILT_LINE = /^Built, held by tests\b/
/* THE TEST FINDER (moved here whole from rulecheck.mjs, 9 Nov 26 — D1941: one finder, so the gate and the rule check can
   never disagree about whether a test names a ruling). A test is a *.test.ts(x) or *.spec.ts(x) file under raptor-port's
   src/ or e2e/; it names a ruling when the id stands as a word — `(?!\.\d)`: a drawing's path ("Q11.5 35.8") is not a
   test naming Q11 (Astra's read, 8 Nov 26). */
export const TEST_DIRS = ['src', 'e2e']
export const isTestFile = f => /\.(test|spec)\.(ts|tsx)$/.test(f)
export function testFilesUnder(dir, out = []) {
  let entries
  try { entries = readdirSync(dir) } catch { return out }
  for (const e of entries) {
    if (e === 'node_modules' || e.startsWith('.')) continue
    const p = join(dir, e)
    if (statSync(p).isDirectory()) testFilesUnder(p, out)
    else if (isTestFile(e)) out.push(p)
  }
  return out
}
export const testFiles = root => TEST_DIRS.flatMap(d => testFilesUnder(join(root, d)))
export const namesId = (id, text) => new RegExp(`\\b${id}\\b(?!\\.\\d)`).test(text)
/* a function id -> whether some test under `root` (the raptor-port folder) names it; the tests read once, on first use */
export function testNamer(root) {
  let hay = null
  return id => { if (hay === null) hay = testFiles(root).map(f => readFileSync(f, 'utf8')).join('\n'); return namesId(id, hay) }
}
/* A LOOK-ONLY DESIGN CHOICE, KEPT OFF THE PAGES (owner, D3241 as D3243 tightens it — 4 Dec 26; plan
   raptor-port/docs/superpowers/plans/2026-12-04-rules-homes-plan.md). How ONE screen looks — a size, a place, a word, a
   count — for one piece of work is not a standing rule, so no page need state it: its full row's last cell OPENS
   "Look only: [ITEM-ID]", naming that work's backlog item. The check moves, it does not go (D3243): while the item is in
   the backlog it must name the ruling's number — a plan the row names is held by the homes check, a new row's Markdown
   home having to mention its number — and once the item has left, a test must name the ruling, found by the one test
   finder above: "a build is finished only when each such choice is held by a test that names its ruling". Whether a
   choice is ONLY a look is the recorder's and the reader's to judge, never this check's: who may do what, what is saved
   or recorded and how every screen behaves are rules and go on the page, and one in doubt goes there too. */
export const LOOK_ONLY = /^Look only:\s*\[([A-Z][A-Z0-9-]+)\]/
export const lookItemOf = cells => (LOOK_ONLY.exec(cells[cells.length - 1] || '') || [])[1] || null
/* the backlog's items, id -> the item's own text: from its "### [ID]" heading to the next heading of its level or above
   — so a number in another item, in the priority list or after the items names nothing here. Read as a page's body is
   (bodyOf): a code block of either fence and an HTML comment are blanked, so a number in an example, or in a comment
   nobody sees, names nothing (Astra's read, finding 1) */
export function itemTexts(text) {
  const out = new Map()
  let cur = null
  for (const { t } of bodyOf(text)) {
    if (/^#{1,3}\s/.test(t)) { const m = /^### \[([A-Z][A-Z0-9-]+)\]/.exec(t); cur = m ? m[1] : null; if (cur && !out.has(cur)) out.set(cur, []) }
    if (cur) out.get(cur).push(t)
  }
  return new Map([...out].map(([id, lines]) => [id, lines.join('\n')]))
}
/* a statement's length, in characters — "one statement a bullet"; the detail stays in the full rows (plan §5) */
export const STATEMENT_MAX = 600
/* a range "D36–D41" cites each ruling in it; a wider span is read as its two ends (a typo must not cite a thousand) */
const RANGE_MAX = 60
const fmEnd = ls => { if (ls[0] !== '---') return 0; const e = ls.indexOf('---', 1); return e < 0 ? 0 : e + 1 }
/* The body's lines, numbered from 1: frontmatter, code blocks and HTML comments blanked (each keeps its place, so a
   line number names the file's own line); `comment` says a blanked line held a comment, for the marker's read. */
function bodyOf(text) {
  const ls = (text || '').split('\n').map(l => l.replace(/\r$/, ''))
  const inF = fencedFlags(ls), fm = fmEnd(ls)
  let inC = false
  return ls.map((l, i) => {
    if (i < fm || inF[i]) return { n: i + 1, t: '' }
    let t = '', s = l, was = false
    while (s) {
      if (inC) { const e = s.indexOf('-->'); was = true; if (e < 0) { s = ''; break } inC = false; s = s.slice(e + 3); continue }
      const o = s.indexOf('<!--'); if (o < 0) { t += s; break }
      t += s.slice(0, o); s = s.slice(o + 4); inC = true; was = true
    }
    return { n: i + 1, t: was && !t.trim() ? '' : t, raw: l }
  })
}
/* is this file a page? — the marker on a line of its own, outside code blocks and frontmatter */
export const isPage = text => { const ls = (text || '').split('\n').map(l => l.replace(/\r$/, '')), inF = fencedFlags(ls), fm = fmEnd(ls); return ls.some((l, i) => i >= fm && !inF[i] && l.trim() === PAGE_MARK) }
/* is this page in the trial (D1941)? — a page, and the trial's marker on a line of its own, read as the page's is */
export const isTrialPage = text => { if (!isPage(text)) return false; const ls = (text || '').split('\n').map(l => l.replace(/\r$/, '')), inF = fencedFlags(ls), fm = fmEnd(ls); return ls.some((l, i) => i >= fm && !inF[i] && l.trim() === TRIAL_MARK) }
/* does the file load only with its area (a `paths:` key in its frontmatter)? */
export const isScoped = text => { const ls = (text || '').split('\n').map(l => l.replace(/\r$/, '')), fm = fmEnd(ls); return fm > 0 && ls.slice(1, fm - 1).some(l => /^paths:/.test(l)) }
/* A rules file's `paths:` globs, comments and blank lines left out — the files whose opening loads it. */
export const pathsOf = text => { const ls = (text || '').split('\n').map(l => l.replace(/\r$/, '')), fm = fmEnd(ls); if (!fm) return []; const at = ls.findIndex((l, i) => i < fm && /^paths:/.test(l)); if (at < 0) return []; const out = []; for (let i = at + 1; i < fm - 1; i++) { const m = /^\s+-\s+(.+?)\s*$/.exec(ls[i]); if (m) out.push(m[1].replace(/^['"]|['"]$/g, '')); else if (/^\S/.test(ls[i])) break } return out }
/* What is wrong with a rules file's frontmatter — [] when nothing ([DOCSIZE-PATHS-OPEN], found 8 Nov 26: the People &
   accounts page's first draft lost the `---` that closes it, and the gate passed it). A file whose first line is `---`
   opens a frontmatter block. Never closed, it loads with none of the files its `paths:` name, and every reader here
   (fmEnd) takes it for a file with no frontmatter — unscoped, so a page's area checks never run on it. The readers
   (fmEnd, isScoped, pathsOf, docsize.mjs's own) take only the plain shape, so this refuses whatever they would misread
   rather than teach each of them more (the two blind reads of 3c0b3ac65, the coordinator's settling): a first or a
   closing line that is `---` only once a byte-order mark or spaces are taken off; `paths:` written on one line (a string
   or a bracketed list, which pathsOf does not read); an item whose quotes do not match; a `paths:` key with no items; and
   any other line inside the frontmatter that is neither a key, an indented line under a key other than `paths:`, an
   indented comment nor a blank — a glob not written as an item, or the body itself, swallowed when the close was lost and
   a `---` further down was taken for it (a column-0 `#` line is such body: every live comment is indented). CRLF is
   read as LF here, as by every reader. Each problem reads after the file's name. */
export function frontmatterProblems(text) {
  const ls = (text || '').split('\n').map(l => l.replace(/\r$/, ''))
  if (ls[0] !== '---' && ls[0].replace(/^\uFEFF/, '').trim() === '---') return ['has "---" on its first line with a byte-order mark or spaces around it, so every reader here takes it for a file with no frontmatter: save it as UTF-8 without a byte-order mark, line 1 exactly ---']
  if (ls[0] !== '---') return []
  const near = i => `— line ${i + 1} closes the frontmatter but has spaces around its \`---\`, so no reader here takes it for the close: make it exactly ---`
  const fm = fmEnd(ls)
  if (!fm) {
    const spaced = ls.findIndex((l, i) => i > 0 && l.trim() === '---')
    return [spaced > 0 ? near(spaced) : 'opens a frontmatter block (`---` on its first line) and never closes it — so it loads with none of the files its paths: name, and is checked as a file with no paths: at all: add the closing `---` line after its paths: list']
  }
  const at = ls.findIndex((l, i) => i > 0 && i < fm - 1 && /^paths:/.test(l))
  const shown = l => l.length > 60 ? l.slice(0, 57) + '...' : l
  const out = []
  let items = 0, inPaths = false, oneLine = false, haveKey = false
  for (let i = 1; i < fm - 1; i++) {
    const l = ls[i]
    if (!l.trim() || /^\s+#/.test(l)) continue
    if (l.trim() === '---') { out.push(near(i)); continue }
    if (/^[A-Za-z_][\w-]*:/.test(l)) {
      haveKey = true
      inPaths = i === at
      /* a second paths: key: the readers here take only the first (Astra's re-read, 1) */
      if (/^paths:/.test(l) && i !== at) out.push(`has a second paths: key (line ${i + 1}) — the project's checks read only the first: keep one paths: list`)
      if (inPaths && /^paths:\s*[^\s#]/.test(l)) { oneLine = true; out.push(`writes its paths: on one line (line ${i + 1}) — write paths: as indented \`- <glob>\` lines, one per line — the project's checks read only that shape`) }
      continue
    }
    const m = inPaths && /^\s+-\s+(\S.*?)\s*$/.exec(l)
    if (m) {
      items++
      const v = m[1], q0 = /^["']/.test(v) ? v[0] : '', q1 = /["']$/.test(v) ? v[v.length - 1] : ''
      if ((q0 || q1) && !(v.length > 1 && q0 && q0 === q1)) out.push(`has line ${i + 1} ("${shown(l)}"), a paths: item whose quotes do not match — write it as "  - <glob>", with the same quote at both ends or none`)
      /* quoted, its inside holds no backslash and no quote of its kind: the readers strip the two quotes and decode no
         escape, so "a/**\" is an unclosed quote to YAML and a different glob to them (Astra's re-read, 3) */
      else if (q0 && !(q0 === '"' ? /^"[^"\\]*"$/ : /^'[^']*'$/).test(v)) out.push(`has line ${i + 1} ("${shown(l)}"), a quoted paths: item with a backslash or another ${q0 === '"' ? 'double' : 'single'} quote inside it — the project's checks do not decode escapes: write the glob inside its quotes without them`)
      continue
    }
    /* an indented line is kept only under a key other than paths: — never before the first key (Astra's re-read, 2) */
    if (haveKey && !inPaths && /^\s/.test(l)) continue
    out.push(`has line ${i + 1} ("${shown(l)}") inside its frontmatter, which is not a "- <glob>" item of its paths: list nor a key — no reader takes it for a path: write a glob as "  - <glob>", indent a comment, or, if it is the file's text, put the closing \`---\` line above it`)
  }
  if (at >= 0 && !items && !oneLine) out.push(`has a paths: key (line ${at + 1}) but its paths: list has no items — so it loads with no file at all: list each glob under it as "  - <glob>"`)
  return out
}
/* One glob of a `paths:` list as a pattern: `**` any number of folders, `*` and `?` within one name. */
export const globRe = g => new RegExp('^' + g.split(/(\*\*\/|\/\*\*$|\*\*|\*|\?)/).map(p => p === '**/' ? '(?:.*/)?' : p === '/**' ? '(?:/.*)?' : p === '**' ? '.*' : p === '*' ? '[^/]*' : p === '?' ? '[^/]' : p.replace(/[.+^${}()|[\]\\]/g, '\\$&')).join('') + '$')
export const matchesPaths = (globs, file) => globs.some(g => globRe(g).test(file))
/* Every script under e2e, including helpers and nested .spec.tsx files, must load at least one of the three
   app areas (D1973, D4232). Design covers every test so cannot count. A missing page covers nothing and
   an unscoped one covers everything. Files use forward slashes. read returns '' for a missing file. */
export const TEST_PAGES = ['.claude/rules/decisions/scheduler.md', '.claude/rules/decisions/leave-war.md', '.claude/rules/decisions/tracker.md']
export function testPageProblems(files, read) {
  const texts = TEST_PAGES.map(f => read(f))
  if (texts.some(t => t && !isScoped(t))) return []
  const globs = texts.map(t => pathsOf(t))
  return files.filter(f => /^raptor-port\/e2e\/.+\.[cm]?[jt]sx?$/.test(f) && !globs.some(g => matchesPaths(g, f)))
    .map(f => `${f} loads none of the Scheduler, Leave War or Tracker rules. Add it to the paths: of each area it tests. In raptor-port/e2e/ the Leave War matches *leavewar* and the Tracker matches trk-*. Design alone does not count.`)
}
/* THE SEAM FILES (D1735; the rules-diet plan §2): the Leave War's and the Tracker's architecture, moved whole out of
   their area files into files of their own that load on the area's own paths AND on the files where the area meets
   the rest of the app — so the area's rulings load only on its own files, and a seam file alone where they meet. Each
   is registered here with one file inside its area and EVERY seam path its area file carries today (copied 7 Nov 26 from
   the area files' "the seams where … meets the rest of the app" lists — the step-1 reader's question 1: one probe file
   per seam let a path be dropped or kept unnoticed). The gate checks that the seam file's `paths:` load it inside the
   area, on each of its area file's own paths and on each seam path; that its area file loads on none of the seam paths;
   that a seam file is there once its area file no longer loads on every seam path (question 2 — else nothing carries the
   architecture there); and that it has a byte tripwire (docsize.mjs RULING_BYTES). A glob is probed by a file name made
   from it ("**" and "*" read as "probe"). */
export const SEAM_DIR = '.claude/rules/seams'
export const SEAMS = [
  { f: '.claude/rules/seams/leave-war.md', area: '.claude/rules/decisions/leave-war.md', inside: 'raptor-port/src/leavewar/ui/Matrix.tsx',
    seams: ['src/main.tsx', 'src/probe-bridge.ts', 'src/state/store.ts', 'src/state/inputgate-hook.ts', 'src/state/people-settings-commit.ts', 'src/storage/**', 'src/command/**', 'src/undo/**', 'src/engine/qualcols.ts', 'src/engine/people.ts', 'src/engine/inputs.ts', 'src/ui/QualsPage.tsx', 'src/ui/InputsPage.tsx', 'src/ui/inputedit.tsx', 'src/ui/Shell.tsx', 'docs/data-schema.md', 'docs/undo-contract.md', 'docs/performance.md'].map(p => 'raptor-port/' + p) },
  { f: '.claude/rules/seams/tracker.md', area: '.claude/rules/decisions/tracker.md', inside: 'raptor-port/src/tracker/app/core.js',
    seams: ['src/main.tsx', 'src/state/store.ts', 'src/storage/**', 'src/command/**', 'src/undo/**', 'src/ui/Shell.tsx', 'docs/data-schema.md', 'docs/data-model.md', 'docs/undo-contract.md'].map(p => 'raptor-port/' + p) },
]
export const probeOf = g => g.replace(/\*\*/g, 'probe').replace(/\*/g, 'probe').replace(/\?/g, 'p')
/* what is wrong with the seam files on disk — [] when nothing; `read` gives a file's text, or '' when it is absent */
export function seamProblems(files, read) {
  const out = [], known = new Map(SEAMS.map(s => [s.f, s]))
  for (const s of SEAMS) {
    const area = read(s.area), lost = area ? s.seams.filter(g => !matchesPaths(pathsOf(area), probeOf(g))) : []
    if (!read(s.f) && lost.length) out.push(`${s.f} is missing, and ${s.area} no longer loads on ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? ` and ${lost.length - 3} more` : ''} — nothing carries the area's architecture there: restore the seam file (the plan §2), or give the area file those paths back`)
  }
  for (const f of files.filter(f => f.startsWith(SEAM_DIR + '/') && f.endsWith('.md'))) {
    const s = known.get(f)
    if (!s) { out.push(`${f} is a seam file nobody registered — add it to SEAMS in raptor-port/scripts/docsize-rulings.mjs (a file inside its area and one on its seam) and give it a byte tripwire in docsize.mjs's RULING_BYTES`); continue }
    const globs = pathsOf(read(f))
    if (!globs.length) { out.push(`${f} has no paths: — a seam file loads on its area's own files and on its seam, never in every chat`); continue }
    if (!matchesPaths(globs, s.inside)) out.push(`${f} does not load on ${s.inside}, a file inside its area — its paths: must keep the area's own paths (the plan §2: the architecture binds the whole area)`)
    for (const g of s.seams) if (!matchesPaths(globs, probeOf(g))) out.push(`${f} does not load on ${g}, a path of its seam — its paths: must carry every seam path`)
    const area = read(s.area), own = area ? pathsOf(area) : []
    for (const g of own) if (!matchesPaths(globs, probeOf(g))) out.push(`${f} does not load on ${g}, a path of its area file — its paths: must keep the area's own paths (the plan §2)`)
    for (const g of s.seams) if (area && matchesPaths(own, probeOf(g))) out.push(`${s.area} still loads on ${g}, a seam path — once ${f} carries the architecture, the area's rulings load only on its own files (the plan §2); give each ruling that governs the seam a pointer under the page's "From other areas"`)
  }
  return out
}
/* The rulings a text cites, outside code spans (a number in a code span is an example): every D-number, and every
   ruling inside a range. `named` is only the numbers written out — a range's ends, never what lies between, since
   numbers may skip (D78). A range is written with a D on both ends ("D654-D656"); a number after a dash without its own D
   is no ruling — "D1734 – 7 Nov 26" cites D1734 only, and its 7 is a word (the step-1 reader's F6, 7 Nov 26). */
export function citesIn(text) {
  const s = (text || '').replace(/(`+)[\s\S]*?\1/g, ' ')
  const all = new Set(), named = new Set()
  for (const m of s.matchAll(/\bD(\d+)(?:\s*[–-]\s*D(\d+))?\b/g)) {
    const lo = +m[1], hi = m[2] ? +m[2] : lo
    named.add('D' + lo); named.add('D' + hi)
    if (hi > lo && hi - lo <= RANGE_MAX) for (let k = lo; k <= hi; k++) all.add('D' + k)
    else { all.add('D' + lo); all.add('D' + hi) }
  }
  return { all, named, words: (s.replace(/\bD\d+(?:\s*[–-]\s*D\d+)?\b/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length }
}
/* THE STATEMENTS of a page or an always-loaded rules file: a heading or a table row is a unit of one line; a bullet
   runs on through its continuation lines; any other run of lines is a paragraph. A unit STATES the rulings it cites
   only when it has at least four words, and two for each ruling it cites — a list of numbers states nothing (the
   fresh Opus reader of the plan, H1a: the first draft carried a 46-number "stated elsewhere" list). Returns
   [{ line, kind: 'heading'|'table'|'bullet'|'para', text, cites, named, words, states }]. */
export function statementsOf(text) {
  const out = []
  let cur = null
  const close = () => { if (!cur) return; const c = citesIn(cur.text); out.push({ ...cur, cites: c.all, named: c.named, words: c.words, states: cur.kind !== 'heading' && c.words >= 4 && c.words >= 2 * c.all.size }); cur = null }
  for (const { n, t } of bodyOf(text)) {
    if (!t.trim()) { close(); continue }
    if (/^#{1,6}\s/.test(t)) { close(); cur = { line: n, kind: 'heading', text: t.trim() }; close(); continue }
    if (/^\s*\|/.test(t)) { close(); cur = { line: n, kind: 'table', text: t.trim() }; close(); continue }
    if (/^\s*(?:[-*+]|\d+[.)])\s/.test(t)) { close(); cur = { line: n, kind: 'bullet', text: t.trim().replace(/^(?:[-*+]|\d+[.)])\s+/, '') }; continue }
    if (cur) { cur.text += ' ' + t.trim(); continue }
    cur = { line: n, kind: 'para', text: t.trim() }
  }
  close()
  return out
}
/* What is wrong with a page's SHAPE — [] when nothing (plan §2, §5): one title; an area page (one with `paths:`) is
   titled "<Area> — how it works now" and carries a "## Settled" section and a "## From other areas" section, the
   latter last; the general page, which loads in every chat, has no other areas and no screens, so needs neither; no
   table rows (a ruling is a statement now, not a row); each statement in ordinary letters and at most STATEMENT_MAX
   characters. */
export function pageShapeProblems(text) {
  const out = [], sts = statementsOf(text)
  const titles = sts.filter(s => s.kind === 'heading' && /^#\s/.test(s.text))
  if (titles.length !== 1) out.push(`it has ${titles.length} title headings ("# …") — a page has one`)
  if (isScoped(text)) {
    if (titles[0] && !/—\s*how it works now\b/.test(titles[0].text)) out.push(`its title (line ${titles[0].line}) is not "# <Area> — how it works now"`)
    const h2 = sts.filter(s => s.kind === 'heading' && /^##\s/.test(s.text))
    if (!h2.some(s => /^##\s+Settled\b/.test(s.text))) out.push('it has no "## Settled …" section — the settled designs, one bullet a surface, each with its numbers')
    const from = h2.findIndex(s => /^##\s+From other areas\b/.test(s.text))
    if (from < 0) out.push('it has no "## From other areas" section — each ruling of another area that bears on this one, a few words and its number')
    else if (from !== h2.length - 1) out.push(`its "## From other areas" section (line ${h2[from].line}) is not its last section`)
  }
  for (const s of sts) {
    if (s.kind === 'table') { out.push(`line ${s.line} is a table row — a page holds no table rows: state the rule as a bullet, its rulings cited after it`); continue }
    if (s.kind === 'heading') continue
    if ([...s.text].length > STATEMENT_MAX) out.push(`the statement at line ${s.line} is ${[...s.text].length} characters — at most ${STATEMENT_MAX}: one statement a bullet, the detail in its full rows`)
    if (capsText(s.text)) out.push(`the statement at line ${s.line} is written mostly in capitals — ordinary letters, capitals only where a name or a short form has them (D970)`)
  }
  return out
}
/* the "## " section a line of a page sits under, and a page's sections — where the recorder tells an edit to go */
export const sectionsOf = text => statementsOf(text).filter(s => s.kind === 'heading' && /^##\s/.test(s.text))
export const sectionAt = (text, line) => (sectionsOf(text).filter(s => s.line < line).pop() || {}).text || 'its head'

/* WHAT THE PAGES STILL OWE (D1735; plan §3, §5) — read ONE way, so the gate (docsize.mjs, which fails on each) and the
   recorder (backlog-archive.mjs --rulings, which prints each as the edit to make and writes nothing until it is made)
   never disagree. `sources`: each page { f, text, homes: Set of its own area's stem, area } and each always-loaded
   rules file { f, text, homes: the general area's stem once it is a page, else empty — such a file joins only the
   stating, until then }; `live`: Map d -> { line, area } for every live full row; `archived`: Map d -> its cells. A debt:
     { kind: 'mark', f, line, d, missing } — a statement of a ruling of a converted area, wherever it stands, without
       the rulings whose marks in that ruling's full row change it (another area's included);
     { kind: 'stale', f, line, d, by } — a citation of a ruling archived as replaced by `by` (D201);
     { kind: 'none', f, line, d } — a number that is no ruling (a renumbered clash, a typo);
     { kind: 'unstated', d, area, at, why } — a live ruling of a page's area no statement states (`at`: where it is only
       cited; `why`: 'short' — a list, or too short to state anything; 'elsewhere' — a page or file that may only point to it).
   WHERE A RULING IS STATED (plan §2; the step-1 reader's F1, 7 Nov 26): on its home page, or — a general ruling — in an
   always-loaded rules file; a citation anywhere else only points to it, however many words it has, so a ruling can
   neither leave its page nor never reach it while a pointer elsewhere keeps the gate green. THE CHANGE MARKS (F2): a line
   with words enough to state a ruling of a converted area also cites the rulings that changed it, wherever it stands —
   its page, another page's pointer, an always-loaded rules file even while the general area is still in short lines —
   since a restatement out of date misleads wherever it loads, and in an always-loaded file in every chat (D201). */
/* THE TRIAL (D1941): `namedByTest` (id -> whether a test names it, testNamer above) lets a page carrying TRIAL_MARK name a
   live ruling of its own area on its "Built, held by tests" bullet instead of stating it. A number there that no test
   names, or that is another area's, is a debt: { kind: 'built', f, line, d, why: 'untested' | 'area' }. */
/* A LOOK-ONLY CHOICE (D3241, D3243 — LOOK_ONLY above): `itemOf` (item id -> the item's text while it is in the backlog,
   else nothing) lets a live ruling whose row opens its last cell "Look only: [ITEM]" stand without a page line. It owes
   { kind: 'look', d, area, item, why: 'item' } while the item is in the backlog and does not name it — a test is not
   enough then, the work being unbuilt — and { …, why: 'gone' } once the item has left and no test names it. A caller that
   passes no `itemOf` reads no backlog, and the mark counts for nothing. Every other check stands: a line that states a
   ruling such a choice changes still cites it (the change marks), so a page never goes stale behind one. */
/* A RULING HELD UNDER D3380 (his D3380, D3393 — the plan raptor-port/docs/superpowers/plans/2026-12-07-held-by-runners-plan.md
   §2, Part B, 8 Dec 26): `heldOf` (d -> { at, problems } for a ruling whose entry in the register of rules held by tests
   carries "Held under D3380: D<n>", else nothing — held-by-tests.mjs heldUnder) lets a live ruling stand with no page line
   and no number on a "Built, held by tests" line, while every test its entry cites carries its number and "ask him before
   changing" (namedByTest, the any-test-anywhere finder, does not count here). Entries whose tests do not owe
   { kind: 'held', d, area, at, problems } — whether or not a page still states it: the mark claims a hold that is not
   there. A caller that passes no `heldOf` reads no register, and a mark counts for nothing. */
/* THE GUIDE STATES TOO (his D4500, 23 Dec 26): a live general ruling may be stated in a section of WHEN_NEEDED instead of
   on the general page, by the same word test, while the list at the top of the page says when to open that section
   (openedBy). In the guide's head, or in a section the list does not open, it is only cited: why: 'unopened'.
   What the guide's own lines owe ('mark', 'stale', 'none') is read as a page's is, but the guide was never checked before
   and had 26 such debts on the day it was (23 mark, 3 stale): one it already had at the base is let be (newDebts), only
   a new one is caught. Both callers build `sources` with debtSources, so they cannot disagree about any of it. */
/* what one statement owes: the change marks it leaves off, and — on a page, a general rules file or the guide — a
   citation of a replaced ruling or of a number that is none */
function lineDebts(f, s, live, archived, pages, whole) {
  const out = []
  if (s.states) for (const d of s.cites) {
    if (!live.has(d) || !pages.has(live.get(d).area)) continue
    const missing = [...marksOf(cellsOf(live.get(d).line))].filter(m => live.has(m) && !s.cites.has(m))
    if (missing.length) out.push({ kind: 'mark', f, line: s.line, d, missing })
  }
  if (!whole) return out
  for (const d of s.cites) { const by = archived.has(d) && REPLACED_BY.exec(archived.get(d)[2] || ''); if (by) out.push({ kind: 'stale', f, line: s.line, d, by: by[1] }) }
  for (const d of s.named) if (!live.has(d) && !archived.has(d)) out.push({ kind: 'none', f, line: s.line, d })
  return out
}
/* The guide's debts that no base already had. Each debt is counted by what it is (its kind, its ruling, the ruling left
   off), never by its line: a line moved or reworded still owes what it owed, and one more of the same is new. Where the
   count has grown, a line standing word for word as it owed at the base is let be first, so the new one is named.
   Of several bases — the fork point and, while `main` is being brought in, `main` — the one owing more of a debt is what
   it is measured by, never their sum: both hold the same old line, and letting it be twice hid a new one until the merge
   was committed (the fresh Opus read, 24 Dec 26). No base at all (null): nothing is judged, since every old debt would
   read as new. */
function newDebts(statements, live, archived, pages, bases) {
  if (!bases) return []
  const each = (sts, l, a) => sts.flatMap(s => lineDebts(WHEN_NEEDED, s, l, a, pages, true)
    .flatMap(x => (x.missing || [null]).map(m => ({ x: m ? { ...x, missing: [m] } : x, key: [x.kind, x.d, m || ''].join(), text: s.text }))))
  const left = new Map(), was = new Map(), verbatim = o => o.key + '\0' + o.text
  for (const b of bases) {
    const old = each(statementsOf(b.guide), b.live, b.archived)
    for (const [most, of] of [[left, o => o.key], [was, verbatim]]) {
      const n = new Map(); for (const o of old) n.set(of(o), (n.get(of(o)) || 0) + 1)
      for (const [k, v] of n) most.set(k, Math.max(v, most.get(k) || 0))
    }
  }
  const has = (m, k) => (m.get(k) || 0) > 0, use = (m, k) => { m.set(k, m.get(k) - 1); return true }
  const now = each(statements, live, archived).filter(o => !(has(was, verbatim(o)) && has(left, o.key) && use(was, verbatim(o)) && use(left, o.key)))
    .filter(o => !(has(left, o.key) && use(left, o.key)))
  /* a line leaving off several rulings is one edit to make */
  const out = []
  for (const { x } of now) {
    const same = x.missing && out.find(y => y.kind === 'mark' && y.line === x.line && y.d === x.d)
    if (same) same.missing.push(...x.missing); else out.push(x)
  }
  return out
}
/* What pageDebts reads, built one way for both callers. `pages`: every converted page, and `rules`: every always-loaded
   rules file, each { f, text }; `guide`: WHEN_NEEDED's text; `bases`: guideBases below. The guide is read only once the
   general page is a page. */
export function debtSources({ pages, rules, guide, bases }) {
  const general = pages.find(p => p.f === GENERAL_PAGE), unscoped = pages.filter(p => !isScoped(p.text)).map(p => stem(p.f))
  return [...pages.map(({ f, text }) => ({ f, text, homes: new Set([stem(f)]), area: stem(f) })), ...rules.map(({ f, text }) => ({ f, text, homes: new Set(unscoped) })),
    ...(general && guide ? [{ f: WHEN_NEEDED, text: guide, homes: new Set([stem(GENERAL_PAGE)]), unopened: unopenedLines(general.text, guide), bases }] : [])]
}
/* the general page, the guide and every ruling's row as they stood at each of `refs` — null where there is none to measure from. `git`
   gives a command's output, or null when it fails. */
export function guideBases(git, refs) {
  const at = refs.filter(Boolean)
  if (!at.length) return null
  const rowsAt = (ref, f) => { const ls = (git('show', `${ref}:${f}`) || '').split('\n').map(l => l.replace(/\r$/, '')), inF = fencedFlags(ls); return ls.filter((l, i) => !inF[i] && isRow(l) && kindOf(l) !== 'short') }
  return at.map(ref => ({
    page: git('show', `${ref}:${GENERAL_PAGE}`) || '', guide: git('show', `${ref}:${WHEN_NEEDED}`) || '',
    live: new Map((git('ls-tree', '-r', '--name-only', ref, '--', FULL_DIR) || '').split('\n').filter(f => f.endsWith('.md')).flatMap(f => rowsAt(ref, f).map(l => [idOf(l), { line: l, area: stem(f) }]))),
    archived: new Map(rowsAt(ref, RULINGS_ARCHIVE).map(l => [idOf(l), cellsOf(l)])),
  }))
}
/* a line's words without its citations */
const bare = t => t.replace(/\[[^\]]*\bD\d+[^\]]*\]/g, ' ').replace(/\bD\d+(?:\s*[–-]\s*D\d+)?\b/g, ' ').replace(/\s+/g, ' ').trim()
/* A RULE LEFT TO A PASSING MENTION (the fresh Opus read, 24 Dec 26): a rule's only line was taken off the page and the check
   stayed green, because a line of the guide about something else cited the same number (D3373, on the IT side's kit). So:
   every live general ruling the page stated at the base and neither it nor an always-loaded rules file states now, held
   only by guide lines whose words, their citations apart, the guide already had — nothing was carried over. Whether those
   words hold the whole rule is a judgement: a note for a reader, never a failure. What `main` took off is not this
   branch's: it must read so beside every base. [{ d, lines }] — the guide's lines now holding it. */
export function leftToGuide(sources, live) {
  const guide = sources.find(s => s.unopened), page = sources.find(s => s.f === GENERAL_PAGE), out = []
  if (!guide || !page || !guide.bases) return out
  const stating = text => { const by = new Map(); for (const s of statementsOf(text)) if (s.states) for (const d of s.cites) by.set(d, [...(by.get(d) || []), s]); return by }
  const loaded = sources.filter(s => s === page || !s.area && s !== guide).map(s => stating(s.text)), now = stating(guide.text)
  const bases = guide.bases.map(b => ({ page: stating(b.page), words: new Set(statementsOf(b.guide).map(s => bare(s.text))) }))
  for (const [d, r] of live) {
    if (r.area !== page.area || !now.has(d) || loaded.some(l => l.has(d))) continue
    if (bases.every(b => b.page.has(d) && now.get(d).every(s => b.words.has(bare(s.text))))) out.push({ d, lines: now.get(d).map(s => s.line) })
  }
  return out
}
/* one line for the lot: how many, then the rulings under the guide line that holds them */
export function leftNote(left) {
  const at = new Map(), key = x => x.lines.join(', ')
  for (const x of [...left].sort((a, b) => a.lines[0] - b.lines[0] || numSort(a.d, b.d))) at.set(key(x), [...(at.get(key(x)) || []), x.d])
  return `${left.length} ruling${left.length > 1 ? 's' : ''} left ${stem(GENERAL_PAGE)} and now stand${left.length > 1 ? '' : 's'} only in words ${WHEN_NEEDED} already had, nothing carried over — a reader compares each with the line that went (D4500): ${[...at].map(([l, ds]) => `line ${l}: ${ds.join(', ')}`).join(' · ')}`
}
/* THE BASE a change is measured against — asked one way by the gate and the recorder. CI passes the PR's base commit
   (`given`, DOCSGUARD_BASE). Locally it is the fork point from main, so a destructive edit already COMMITTED on the branch
   is still seen — comparing against HEAD alone would miss it the moment it was committed. */
export function findBase(git, given) {
  const isCommit = ref => git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`) !== null
  if (given && !/^0+$/.test(given) && isCommit(given)) return given.trim()
  /* An unusable DOCSGUARD_BASE (all zeroes on a first push, or not a commit) falls through to the fork point from main,
     as a local run does — HEAD~1 alone missed a ruling dropped two commits back (Astra's code read, 28 Sep 26). Only
     when that fork point IS HEAD (a push to main itself) does it fall back to the commit before. */
  const head = git('rev-parse', 'HEAD')?.trim()
  for (const ref of ['origin/main', 'main']) {
    if (!isCommit(ref)) continue // a copy without it: under DOCSGUARD_STRICT, asking further stopped the run with git's own words
    const mb = git('merge-base', 'HEAD', ref)?.trim()
    if (mb && !(given && mb === head)) return mb
  }
  if (given) { const prev = git('rev-parse', 'HEAD~1'); if (prev) return prev.trim() }
  return head || null
}
/* `main` as it stands here, the remote's first */
export const mainTips = git => ['origin/main', 'main'].map(r => git('rev-parse', '--verify', '--quiet', `${r}^{commit}`)?.trim()).filter(Boolean)
/* is there a real base to measure from: a usable commit given, or `main` here? A copy with neither (a shallow one) falls back
   to its own last commit, and what that commit did is then never seen */
export const baseKnown = (git, given) => (!!given && !/^0+$/.test(given) && git('rev-parse', '--verify', '--quiet', `${given}^{commit}`) !== null) || mainTips(git).length > 0
/* the commit of `main` being brought in right now, or null: only a merge of `main` — a commit `main` holds, not only its
   tip, which moves when another chat fetches (the round-two read); another branch's new rulings are this change's to sort
   (the fix read's (b)) */
export function mergeOfMain(git, tips = mainTips(git)) {
  const h = git('rev-parse', '--verify', '--quiet', 'MERGE_HEAD')?.trim()
  return h && tips.some(m => git('merge-base', '--is-ancestor', h, m) !== null) ? h : null
}
export function pageDebts(sources, live, archived, namedByTest, itemOf, heldOf) {
  const out = [], stated = new Set(), pointed = new Map(), pages = new Set(sources.filter(s => s.area).map(s => s.area))
  const RANK = { short: 0, elsewhere: 1, unopened: 2 } // which "only cited" is said, where a ruling is cited in several places
  for (const { f, text, homes, unopened } of sources) for (const s of statementsOf(text)) {
    if (s.kind === 'bullet' && BUILT_LINE.test(s.text) && homes.size && isTrialPage(text)) {
      for (const d of s.cites) {
        if (!live.has(d)) continue // the 'none' and 'stale' checks below read it
        if (!homes.has(live.get(d).area)) out.push({ kind: 'built', f, line: s.line, d, why: 'area' })
        else if (!namedByTest || !namedByTest(d)) out.push({ kind: 'built', f, line: s.line, d, why: 'untested' })
        else stated.add(d)
      }
    } else for (const d of s.cites) {
      /* a "Built, held by tests" line outside the trial states nothing — only the trial's marker lets it stand for a rule */
      const states = s.states && !(s.kind === 'bullet' && BUILT_LINE.test(s.text))
      const home = homes.has(live.get(d)?.area)
      if (states && home && !unopened?.has(s.line)) { stated.add(d); continue }
      const why = !states ? 'short' : home ? 'unopened' : 'elsewhere'
      if (!pointed.has(d) || RANK[why] > RANK[pointed.get(d).why]) pointed.set(d, { at: `${f} line ${s.line}`, why })
    }
    if (!unopened) out.push(...lineDebts(f, s, live, archived, pages, homes.size > 0))
  }
  for (const s of sources) if (s.unopened) out.push(...newDebts(statementsOf(s.text), live, archived, pages, s.bases))
  for (const [d, r] of live) {
    const cells = cellsOf(r.line)
    if (!pages.has(r.area) || isRetired(cells)) continue
    const held = heldOf ? heldOf(d) : null
    if (held) {
      if (held.problems.length) out.push({ kind: 'held', d, area: r.area, at: held.at, problems: held.problems })
      continue
    }
    const item = itemOf ? lookItemOf(cells) : null
    if (item) {
      const text = itemOf(item)
      /* the item NAMES the number: written out on one of its lines, outside a code span — a range that only spans it
         names nothing, and a line is read by itself, so a stray backtick lines away hides nothing (the fresh Opus
         reader, findings 4 and 5) */
      if (text != null) { if (!text.split('\n').some(l => citesIn(l).named.has(d))) out.push({ kind: 'look', d, area: r.area, item, why: 'item' }) }
      else if (!namedByTest || !namedByTest(d)) out.push({ kind: 'look', d, area: r.area, item, why: 'gone' })
      continue
    }
    if (!stated.has(d)) out.push({ kind: 'unstated', d, area: r.area, at: pointed.get(d)?.at, why: pointed.get(d)?.why })
  }
  return out
}

/* The back-mark check:a later row that names an older one beside a change verb, where the older row's marks do not
   name the later. Returns [{ later, older }]. */
const VERB = /\b(narrows|narrowed|amends|amended|sets aside|set aside|replaces|supersedes|widens|widened|extends|extended|refines|refined|settles|answers|corrects|reverses|overrides)\s+(?:(?:in part|the agent's reading of|his|the)\s+)?(D\d+)\b/gi
export function backMarks(fullRows /* Map d -> cells */) {
  const out = []
  for (const [later, cells] of fullRows) {
    const named = new Set()
    for (const cell of [cells[2], cells[3]]) for (const m of (cell || '').matchAll(VERB)) named.add(m[2])
    for (const older of named) {
      if (older === later || !fullRows.has(older)) continue
      if (!marksOf(fullRows.get(older)).has(later)) out.push({ later, older })
    }
  }
  return out
}

/* THE WHEN-NEEDED SORT — [RULES-SECTION-SORT] (chat 347, 11 Dec 26, on his word that morning). A new general ruling of
   one of the guide's sections (the rules diet, the database step, overnight runs, compaction, the order of work, secrets
   and the repo, the multi-squadron reads and one-offs, the design jobs — and, since 24 Dec 26, the readers and checks, the
   walks, the mock-ups) is stated in full in WHEN_NEEDED and not on the page, unless most jobs need it, a chat that sees
   only the page would do harm without it, or it is in doubt (D4500; DECISIONS.md, the steps for a converted area). Before
   D4500 it was cited on the page's line for that section too (D2460, D3475). Nothing checked it:
   a line put on the general page instead passed until the page hit its hard limit (D1932), and every bring-in of `main`
   left rulings to sort by hand (chat 342, 11 Dec 26). This names the section at the moment the ruling is recorded.
   A ruling is the check's only when it is NEW on the page (cited nowhere on it at the base) and stated nowhere in the
   guide; then each clue below that points at a section names it — the check cannot read meaning, so it fails only on a
   clue, and a ruling that truly binds every chat is declared in the commit (`Docs-guard-allow: every-chat:D<n>`). */
export const GENERAL_PAGE = '.claude/rules/decisions/how-we-work.md'
export const WHEN_NEEDED = 'raptor-port/docs/how-we-work-when-needed.md'
/* each section's own words — a line speaking of its subject. Kept to words that name the section's moment, never a
   general one; the tests fail when the guide gains, loses or renames a section without this list following it. */
export const SECTION_WORDS = {
  'The rules diet': /\brules diet\b/i,
  /* its own section since 24 Dec 26, once a part of the diet's: the words its own lines open with */
  'Recording or changing a ruling': /\b(?:rulings? (?:that )?(?:clash|conflict)|new ruling that changes|a ruling's rule)\b/i,
  'The platform and the database': /\b(?:database step|Dataverse|Power Apps|M365|IT side|React Doctor)\b/i,
  'Overnight runs': /\b(?:overnight|unattended)\b/i,
  'Compaction': /\bcompact(?:s|ed|ing|ion)?\b/i,
  'Design jobs': /\b(?:wording pass|consistency look|writing guide)\b/i,
  'Secrets and the repo': /\b(?:secrets?|push protection|SWiFT|Vercel|the repo (?:stays|is) public|runner)\b/i,
  'Multi-squadron reads and one-offs': /\b(?:multi-squadron|detachment build|section chats?)\b/i,
  'Order of work': /\b(?:queued jobs|outside skill|order of work)\b/i,
  /* the three of 23 Dec 26 (D4500). "reader", "walk", "walkers", "picture", "question" and "his PC" alone are left out:
     each opens lines that bind every chat ("When he asks a question…"). Replayed over the page's 107 changes on `main`
     from 24 Nov to 23 Dec 26, these would have failed 6 new lines, one of them wrongly (the diet's line, on "code read");
     "walkers" had also failed the line on how hard every helper thinks (D4227) */
  'Readers and checks': /\b(?:code read(?:s|ers?)?|security read|blind read(?:s|ers?)?|reads-owed list|fix rounds?)\b/i,
  'Walks and his PC': /\b(?:live walks?|walk scripts?|booked places?|checks lock|plain-user round)\b/i,
  'Mock-ups and question pages': /\b(?:mock-ups?|questions? pages?|question cards?)\b/i,
}
const guideName = heading => heading.replace(/^##\s+/, '').split(' — ')[0].trim()
const isTitle = st => st.kind === 'heading' && /^#\s/.test(st.text), isSection = st => st.kind === 'heading' && /^##\s/.test(st.text)
/* the guide's sections: each `## ` heading's name (before any " — "), and every ruling its body cites — up to the next
   section or a "# " title, whichever comes first */
export function guideSections(text) {
  const out = []
  let cur = null
  for (const st of statementsOf(text)) {
    if (isTitle(st)) { cur = null; continue }
    if (isSection(st)) { out.push(cur = { name: guideName(st.text), cites: new Set() }); continue }
    if (cur) for (const d of st.cites) cur.cites.add(d)
  }
  return out
}
/* the section named where `text` starts, just after a "§": its heading's name, whole — "§Compactions" is not §Compaction (the
   Opus read's tidiness note) — and the longest that fits, so a name may hold a comma or a full stop, which cut it short
   while the page's words alone said where a name ended (the second fresh read, 24 Dec 26) */
const sectionNamed = (secs, text) => {
  const s = text.toLowerCase(), fits = secs.filter(x => { const n = x.name.toLowerCase(); return s.startsWith(n) && !/[\p{L}\p{N}]/u.test(s.charAt(n.length)) })
  return fits.sort((a, b) => b.name.length - a.name.length)[0] || null
}
/* a name that is no section's, as far as it can be read: up to the next mark or § */
const unknownName = text => (/^[^`|;:,.\[(§]*/.exec(text)[0]).replace(/\s+(?:and|or)\s*$/, '').trim()
/* every § a pattern ends on, read against the guide's sections: [{ sec: the section or null, said, after: what follows }] */
const namesAt = (text, re, secs) => [...text.matchAll(re)].map(m => { const rest = text.slice(m.index + m[0].length), sec = sectionNamed(secs, rest), said = sec ? sec.name : unknownName(rest); return { sec, said, after: rest.slice(said.length) } })
/* "…when-needed.md` §X", "…when-needed.md`, §X"; a follow-on opens "Of that section:", "Also of it, …:" (Fable's
   review 7, 11 Dec 26: a comma before §, or words before the colon, had made a pointer line read as general) */
const POINTS = /how-we-work-when-needed\.md`?[,\s]*§\s*/g
const FOLLOW_ON = /^(?:Of that section|Also of it|Also stated there|Of the diet)\b[^:]{0,40}:/i
/* "<when> → §X": the shape of the list at the top of the page (D4500) */
const ARROW = /→\s*§\s*/g
/* what a line of the page says it points to, in the three shapes a pointer line is written */
const saidOn = (st, secs) => [...namesAt(st.text, POINTS, secs), ...(/^Of §[^:]+:/.test(st.text) ? namesAt(st.text, /^Of §\s*/g, secs) : []), ...namesAt(st.text, ARROW, secs)]
/* A line that only says which sections a heading's further rules are in: "When-needed guide: §X and §Y." Every § on it is
   the guide's, whatever joins the names; only one straight after another file's name in backticks ("`doc-structure.md`
   §What a chat reads") is that file's. The words between the names are never read: a list of joiners (a comma, "and") had
   let a wrong name through after "or", "&", a full stop or a bracket (the third fresh read, 24 Dec 26). */
const GUIDE_LINE = /^[*_]*When-needed guide[*_]*:/i
const namesOnGuideLine = (st, secs) => GUIDE_LINE.test(st.text) ? namesAt(st.text, /(?<!`[,\s]*)§\s*/g, secs) : []
/* WHAT OPENS A SECTION (D4500): a rule may stand in the guide alone only while the list at the top of the page names its
   section AND when to open it. So only a bullet under OPEN_FIRST counts, with words before its "→ §X". Any "§X" on the page
   once did: with a bare "More: §X" under a heading, the whole list could be deleted unseen (the fresh Opus read, 24 Dec
   26).
   THE CHECK READS MARKS AND NAMES, NEVER THE WORDS AROUND THEM (the fresh Fable's redesign, 24 Dec 26): the mark "→ §", then
   the longest heading of the guide that fits. What follows the name is the page's own to word — "its first part", "under
   the heading that fits", "only when he is away" — and always opens the whole section. A line could once open one part
   of a section (`, only its part "Y"`): told from an ordinary sentence by its words, it first opened the whole section
   when written loosely, then failed every sentence with "only" in it and still missed others. So there are no parts:
   rules that need a line of their own in the list are a "## " section of their own in the guide. The "### " headings
   there are for its readers; this check does not read them.
   [{ name, line, text }] — exported so the tests on the real page read its list as the check does, never by a second
   reading of their own (the same read: theirs had failed four edits the check accepts) */
export const OPEN_FIRST = '## Open its section first'
export function openings(page, secs) {
  const out = []
  let on = false
  for (const st of statementsOf(page)) {
    if (isTitle(st) || isSection(st)) { on = st.text === OPEN_FIRST; continue }
    if (!on || st.kind !== 'bullet' || (st.text.split('→')[0].match(/[\p{L}\p{N}]+/gu) || []).length < 2) continue
    for (const { sec } of namesAt(st.text, ARROW, secs)) if (sec) out.push({ name: sec.name, line: st.line, text: st.text })
  }
  return out
}
/* the first line of every statement of the guide a chat is never told when to open: its head, and any section with no
   line in the list */
function unopenedLines(page, guide) {
  const open = new Set(openings(page, guideSections(guide)).map(o => o.name))
  let sec = null
  return new Set(statementsOf(guide).filter(st => { if (isTitle(st)) sec = null; else if (isSection(st)) sec = guideName(st.text); return !open.has(sec) }).map(st => st.line))
}
/* the page's pointers and the guide's sections must meet: a § the page names that the guide lacks (a section renamed)
   would switch the layout clues off without a sound (Fable's review 4); and each section needs its line in the list (above). */
export function pointerProblems(pageNow, guideNow) {
  const secs = guideSections(guideNow), sts = statementsOf(pageNow).filter(s => s.kind !== 'heading'), out = []
  if (!sts.length) return out
  /* a guide gone or emptied would switch the whole sort off (Astra 3, 11 Dec 26) */
  if (!secs.length) return [`${WHEN_NEEDED} is missing or has no "## " sections — the general rulings page points to its sections (D2460, D3475): restore it from the base`]
  for (const st of sts) {
    for (const { sec, said } of [...saidOn(st, secs), ...namesOnGuideLine(st, secs)]) { if (!sec) out.push(`${stem(GENERAL_PAGE)} line ${st.line} points to §${said}, which is no section of ${WHEN_NEEDED} — a section renamed or gone: point the line at the section's name as the guide's heading has it`) }
  }
  const open = new Set(openings(pageNow, secs).map(o => o.name))
  for (const s of secs) if (!open.has(s.name)) out.push(`§${s.name} of ${WHEN_NEEDED} has no line on ${stem(GENERAL_PAGE)} pointing to it under "${OPEN_FIRST}" — a chat is told there when to open it, or never reads its rules (D4500): add a bullet, the moment first, then "→ §" and the section's name as the guide's heading has it`)
  return out
}
/* which section each statement of the page points to: a line naming the guide's §X, "Of §X:", "→ §X", or a follow-on line
   ("Of that section:", "Also of it:" …) right after one — null for a general line */
function pointersOf(statements, secs) {
  let prev = null
  return statements.map(st => {
    let own = null
    /* a pointer line names the guide's file before the §, opens "Of §X:", or is the list's "<when> → §X" (without which a
       ruling put on a list line was no longer tied to its section — the fresh Opus read, 24 Dec 26). A bare "§X" at the end
       of a general line ("account rota: §Compaction") does not make the whole line the section's (the fix read's 2) */
    own = saidOn(st, secs).find(s => s.sec)?.sec || null
    if (!own && prev && FOLLOW_ON.test(st.text)) own = prev
    prev = own
    return own ? own.name : null
  })
}
const numSort = (a, b) => +a.slice(1) - +b.slice(1)
/* [{ d, line, strong, sections: [{ name, why, strong, likely }] }] — every ruling new on the page, stated nowhere in the
   guide, that a clue ties to a section. `rows`: Map d -> full-row cells (live rulings); `allowed`: rulings declared to
   bind every chat; `oldRulings`: every ruling that had a row at the base, the archive's included — one of those is never
   new, however the page cites it (Fable's review 3: `main` archived D569 on 9 Dec, a branch forked before still cited
   it, and against `main`'s tip — GitHub's base — it read as new and failed). */
export function sortProblems({ pageNow, pageBase, guideNow, guideBase = guideNow, rows, allowed, oldRulings = new Set() }) {
  const secs = guideSections(guideNow)
  /* stated: cited in a statement of the guide, its head included (the move's own D2460 is cited there) — never in a
     hidden comment, which states nothing (Astra 3, 11 Dec 26) */
  const stated = new Set(statementsOf(guideNow).flatMap(s => [...s.cites]))
  const base = statementsOf(pageBase).filter(s => s.kind !== 'heading'), now = statementsOf(pageNow).filter(s => s.kind !== 'heading')
  const baseCites = new Set(base.flatMap(s => [...s.cites]))
  /* read by `bare`, above: a line whose words stand and only its rulings change is not a new line (Astra 2) */
  /* a line is OLD when it shares more than half of the longer one's words with one line of the base page — a line
     reworded to carry a new ruling (D3244's usual way) is not new (the fix read's 1: exact words alone made 8 reworded
     general lines fail); measured against the longer of the two, so a short new line is not "old" for sharing its
     small words with a long one */
  const wordsOf = t => new Set(bare(t).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
  const baseWordSets = base.map(s => wordsOf(s.text))
  /* ... or an old line that GREW: it keeps more than half of one base line's own words AND shares a ruling with it (the
     replay: D3076's sentence added to the Tracker-graph line; the round-two read: a bare "most rulings are old" test had
     let new lines citing two older general rulings through) */
  const isOld = (t, cites) => {
    const w = wordsOf(t)
    return w.size > 0 && base.some((s, i) => { const b = baseWordSets[i], shared = [...w].filter(x => b.has(x)).length
      return 2 * shared > Math.max(w.size, b.size) || (2 * shared > b.size && [...cites].some(d => s.cites.has(d))) })
  }
  /* a section's OWN rulings: stated in its part of the guide — today's or the base's, so a ruling replaced and archived
     in this change still ties its replacement to the section (Astra 1) — and on the base page cited only on its pointer
     lines */
  const basePtr = pointersOf(base, secs), owner = new Map(), mark = (d, name) => owner.set(d, owner.has(d) && owner.get(d) !== name ? null : name)
  for (const s of secs) for (const d of s.cites) mark(d, s.name)
  for (const s of guideSections(guideBase)) if (secs.some(x => x.name === s.name)) for (const d of s.cites) if (!stated.has(d)) mark(d, s.name)
  base.forEach((st, i) => { for (const d of st.cites) if (owner.get(d) && basePtr[i] !== owner.get(d)) owner.set(d, null) })
  const ownOf = d => owner.get(d) || null
  const nowPtr = pointersOf(now, secs)
  const out = [], seen = new Set()
  now.forEach((st, i) => {
    for (const d of [...st.cites].sort(numSort)) {
      if (seen.has(d) || baseCites.has(d) || oldRulings.has(d) || stated.has(d) || allowed.has(d)) continue
      seen.add(d)
      /* a clue from the page's layout or the rulings' own records is STRONG and fails; a section's words fail only as the
         opening of a new line (below), elsewhere they are weak and only noted — replayed over the page's 49 changes on
         `main` from 24 Nov to 11 Dec 26, words anywhere named a section 8 times, 6 of them wrongly ("M365" in a
         chat-numbering line, "unattended" in a line on answering him) */
      const hints = new Map(), hint = (name, why, strong = true, likely = false) => {
        if (!name) return
        const was = hints.get(name), rank = h => (h.strong ? 2 : 0) + (h.likely ? 0 : 1)
        if (!was || rank({ strong, likely }) > rank(was)) hints.set(name, { why, strong, likely })
      }
      /* every statement now citing it */
      now.forEach((s2, j) => {
        if (!s2.cites.has(d)) return
        if (nowPtr[j]) hint(nowPtr[j], `its line on the page points to §${nowPtr[j]}`)
        const others = [...s2.cites].filter(x => x !== d), count = new Map()
        for (const x of others) { const o = ownOf(x); if (o) count.set(o, (count.get(o) || 0) + 1) }
        for (const [name, n] of count) if (n >= 2 && 2 * n > others.length) hint(name, `${n} of the ${others.length} other rulings it cites are §${name}'s own`)
        /* words: a NEW line (fewer than half its rulings on the base page) that OPENS with a section's words fails, as
           "a section, likely §X" — the word can pick the wrong one (Fable's review 1: on 11 Dec 26 the three new
           multi-squadron bullets went to §Order of work by hand); words anywhere else are only a note */
        /* a new line is one whose words, its numbers taken out, are mostly on no line of the base page — whatever it
           cites (the Opus read's F2: citing one older ruling beside the new one had made it "old") */
        const fresh = s2.cites.size > 0 && !isOld(s2.text, s2.cites)
        for (const [name, re] of Object.entries(SECTION_WORDS)) {
          const m = re.exec(s2.text)
          if (!m || !secs.some(x => x.name === name)) continue
          if (fresh && m.index < 80) hint(name, `a new line opening with "${m[0]}"`, true, true)
          else hint(name, `its line speaks of "${m[0]}"`, false)
        }
      })
      /* its full row: where it says it lives, and the rulings it changes */
      const cells = rows.get(d)
      if (cells) {
        for (const { sec } of namesAt(cells[cells.length - 1] || '', POINTS, secs)) if (sec) hint(sec.name, `its full row names §${sec.name}`)
        const changed = new Set()
        for (const cell of [cells[2], cells[3]]) for (const m of (cell || '').matchAll(VERB)) changed.add(m[2])
        for (const [older, oc] of rows) if (older !== d && marksOf(oc).has(d)) changed.add(older)
        for (const older of [...changed].sort(numSort)) hint(ownOf(older), `it changes ${older}, §${ownOf(older)}'s own`)
      }
      if (hints.size) { const sections = [...hints].map(([name, h]) => ({ name, ...h })); out.push({ d, line: st.line, strong: sections.some(x => x.strong), sections }) }
    }
  })
  return out
}
export const everyChatAllowed = tokens => new Set([...tokens].map(t => /^every-chat:(D\d+)$/i.exec(t)).filter(Boolean).map(m => m[1].toUpperCase()))
/* a strong problem's words fail the gate; a weak one's are printed as a note — the same sections, said as a question */
export function sortMessage(p) {
  const named = p.strong ? p.sections.filter(s => s.strong) : p.sections
  const firm = named.filter(s => !s.likely), shown = firm.length ? firm : named
  const where = firm.length || !p.strong ? `${shown.map(s => '§' + s.name).join(' or ')} of ${WHEN_NEEDED}` : `a section of ${WHEN_NEEDED}, likely ${shown.map(s => '§' + s.name).join(' or ')} — pick it by the rule's subject`
  const why = shown.map(s => s.why).join('; ')
  const fix = `state it in full there, its number beside it, not on the page. It goes on the page if most jobs need it, if a chat that sees only the page would do harm without it, or if in doubt (D4500 — DECISIONS.md, the steps for a converted area)`
  if (!p.strong) return `${p.d} is new on the general rulings page (line ${p.line}) and may belong to ${where} — ${why}; if it does, ${fix}`
  return `${p.d} is new on the general rulings page (line ${p.line}) and stated nowhere in ${WHEN_NEEDED}, but it belongs to ${where} (${why}): ${fix}; then say so in the commit: Docs-guard-allow: every-chat:${p.d} (a ruling renumbered later needs its new number declared)`
}
/* what `main` added to a page since the branch left it — none projected while `main` is being brought in, when the page
   on disk may already hold it (Astra 5, 11 Dec 26) */
export const mainGrowth = ({ mainBytes, baseBytes, merging, hasMain = false }) => merging || hasMain ? 0 : mainBytes - baseBytes /* hasMain: this commit already holds main's tip — main itself, or after the bring-in (the Opus read's F6) */
/* THE GENERAL PAGE AND ITS GUIDE KEEP THEMSELVES SHORT (his D4502, 24 Dec 26, in place of D4501): the page loads in every
   chat and grew by almost half in 13 days, one small raise at a time. So the chat whose change takes the page, or a section
   of the guide, over its figure makes room first, and only then raises the figure, without asking him. The figures stand in
   a notes file of their own, one plain table, read the same way at any commit: they were once picked out of this
   check's own source. What a program can hold is held: the size, and that a raised figure comes with a new "Last
   tidied" line. Whether the tidy was a good one is for the fresh Opus that compares before and after. */
export const ROOM_FILE = 'raptor-port/docs/how-we-work-room.md'
const figure = n => n.toLocaleString('en-US'), bytesOf = t => Buffer.byteLength(t.replace(/\r\n/g, '\n'), 'utf8'), plural = n => `${figure(n)} byte${n === 1 ? '' : 's'}`
const ROOM_WAYS = `make room first, before this change goes live, in a commit of its own that touches no app code: archive finished one-offs, move a rule only some jobs need from the page to its section of ${WHEN_NEEDED}, join repeats, shorten wording last. How a tidy is done stands in ${ROOM_FILE}: read it first. No rule is dropped or changed: a fresh Opus that did not do the tidying compares before and after. Only if it still does not fit, raise its figure in ${ROOM_FILE} by what the line needs and no more, without asking him, rewrite its "Last tidied" line, and name both in the closing report (D4502)`
/* { page, held: Map name -> bytes, other, sections: Map name -> bytes, tidied }, or null when any of it cannot be read:
   a row this does not know must never pass as "no limit" */
export function roomOf(text) {
  const rows = (text || '').split(/\r?\n/).filter(l => /^\s*\|/.test(l)).slice(2), room = { held: new Map(), sections: new Map(), tidied: /^\*\*Last tidied:\*\*[ \t]*(\S.*)$/m.exec(text || '')?.[1].trim() }
  for (const row of rows) {
    const [, what, n] = /^\s*\|\s*(\S.*?)\s*\|\s*(\d[\d,]*)\s*\|\s*$/.exec(row) || [], bytes = n && +n.replace(/,/g, '')
    const into = !what ? null : what === 'The page' ? 'page' : what === 'Any other section' ? 'other' : what.startsWith('Held: ') ? room.held : what.startsWith('§') ? room.sections : null
    if (!into) return null
    const name = what.replace(/^(?:Held: |§)/, '')
    if (typeof into === 'string' ? into in room : into.has(name)) return null
    if (typeof into === 'string') room[into] = bytes; else into.set(name, bytes)
  }
  return room.page && room.other && room.tidied ? room : null
}
export const pageRoom = room => room.page - [...room.held.values()].reduce((a, b) => a + b, 0)
/* the figures as a plain Map, for the guard that keeps them out of a commit with app code */
export const roomFigures = text => { const r = roomOf(text); return new Map(r ? [['the page', pageRoom(r)], ['any other section', r.other], ...[...r.sections].map(([n, b]) => [`§${n}`, b])] : []) }
/* the whole guide, by section, in bytes, a heading counted: what stands above the first section is measured too, a second
   "# " title starts nothing new, and a section written twice is one (three places it once grew unseen: the fresh Opus
   read, 24 Dec 26) */
const HEAD = 'The text above the first section', secName = n => n === HEAD ? n : `§${n}`
export function sectionSizes(guide) {
  const ls = guide.replace(/\r\n/g, '\n').split('\n'), at = [{ name: HEAD, line: 1 }, ...statementsOf(guide).filter(isSection).map(s => ({ name: guideName(s.text), line: s.line }))], sizes = new Map()
  at.forEach((s, i) => { const next = at[i + 1]; sizes.set(s.name, (sizes.get(s.name) ?? 0) + bytesOf(ls.slice(s.line - 1, next && next.line - 1).join('\n') + (next ? '\n' : ''))) })
  return [...sizes]
}
/* { fails, notes }; `was` is the figures at the base (or `main`'s while it is being brought in), null when it had none */
export function roomProblems({ room, was, page, guide }) {
  if (!room) return { fails: [`${ROOM_FILE} could not be read, so how full the general rulings page and its guide are is not known (D4502): it needs one table, "| What | Bytes |", its rows "The page", "Held: <job>", "Any other section" and "§<section>" each once with a plain figure, and a line "**Last tidied:** <date> — <what was done>"`], notes: [] }
  const fails = [], notes = [], sizes = sectionSizes(guide), names = new Set(sizes.map(([n]) => n))
  for (const n of room.sections.keys()) if (!names.has(n)) fails.push(`${ROOM_FILE} names §${n}, which is no section of ${WHEN_NEEDED}: name it as the guide's heading has it, or take its row out`)
  const may = pageRoom(room), size = bytesOf(page)
  if (size > may) fails.push(`${stem(GENERAL_PAGE)} is ${plural(size - may)} over the ${figure(may)} it may fill now${room.held.size ? ` (${figure(room.page)}, less ${figure(room.page - may)} held for ${[...room.held.keys()].join(', ')}; if this change brings in the lines of one of these jobs, take its row out first)` : ''}: ${ROOM_WAYS}`)
  const own = (r, n) => r.sections.get(n) ?? r.other
  for (const [n, bytes] of sizes) if (bytes > own(room, n)) fails.push(`${secName(n)} of ${WHEN_NEEDED} is ${plural(bytes - own(room, n))} over its ${figure(own(room, n))}: ${ROOM_WAYS}`)
  if (!was) return { fails, notes }
  const up = [['what the page may fill', pageRoom(was), pageRoom(room)], ['any other section', was.other, room.other], ...[...room.sections.keys()].map(n => [`§${n}`, own(was, n), own(room, n)])].filter(([, a, b]) => b > a).map(([what, a, b]) => `${what} from ${figure(a)} to ${figure(b)}`)
  if (up.length && room.tidied === was.tidied) fails.push(`${ROOM_FILE} raises ${up.join(' and ')}, but its "Last tidied" line is the one it had: a job that takes the room held for it says so on that line; any other figure goes up only after room was made first and was not enough (D4502). So ${ROOM_WAYS}`)
  else if (up.length) notes.push(`RAISED — ${ROOM_FILE}: ${up.join(' and ')}, after "${room.tidied}". The closing report names the tidy and the raise (D4502)`)
  return { fails, notes }
}
/* said on every run, so a full page is seen coming: the page's room, and each section with less than one line's */
export function roomTable(room, page, guide) {
  const may = pageRoom(room), size = bytesOf(page), near = sectionSizes(guide).map(([n, b]) => [n, (room.sections.get(n) ?? room.other) - b]).filter(([, left]) => left < STATEMENT_MAX)
  return `  room (${ROOM_FILE}, D4502): ${stem(GENERAL_PAGE)} ${figure(size)} of ${figure(may)} bytes — ${size > may ? `${figure(size - may)} OVER` : `${figure(may - size)} left`}${near.length ? `; sections of the guide with less than one line's room: ${near.map(([n, left]) => `${secName(n)} ${figure(left)}`).join(', ')}` : ''}`
}
/* the room left on a rulings page under its hard limit (D1932), said on every run so a raise is seen coming; with
   `mainGrowth` (bytes `main` added to the page since the fork), the room once `main` comes in too (Fable's review 6) */
export function roomLine(f, bytes, limit, mainGrowth = 0) {
  const left = limit - bytes, head = `  ${stem(f)}: ${bytes} of ${limit} bytes — `
  const after = mainGrowth ? `; once main comes in (it ${mainGrowth > 0 ? `added ${mainGrowth}` : `took out ${-mainGrowth}`} since this branch left it), ${limit - bytes - mainGrowth < 0 ? `${bytes + mainGrowth - limit} OVER` : `${limit - bytes - mainGrowth} left`}` : ''
  if (left < 0) return `${head}${-left} OVER${after}`
  if (left >= STATEMENT_MAX) return `${head}${left} left${after}`
  return `${head}${left} left${after}; a new line of up to ${STATEMENT_MAX} characters may not fit: tighten the page's wording, no rule dropped, or raise the limit as the page's limit rule allows (D1932)`
}
