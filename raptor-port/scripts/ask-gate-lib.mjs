// THE ASK GATE'S RULES — [ASK-GATE], his D4568 and D4573 (25 Dec 26). On 25 Dec 26 seven things reached him that he had
// already settled, or that nobody can meet in the app today, though every chat had the rule "look it up first" loaded. So
// a guard (.claude/hooks/ask-gate.mjs) refuses instead. This file holds every rule it and the commands (ask-gate.mjs)
// share, and nothing else: it reads no file, writes none and imports nothing, so the tests hand it words and the document
// check (docsize.mjs) can use its reading of the list. What touches the disk is in ask-gate-store.mjs.
// The design: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md. Tests: ask-gate.test.mjs.

export const HOUR = 3600e3, DAY = 24 * HOUR
export const LIST_FILE = 'raptor-port/docs/cannot-happen-today.md'
export const VERDICTS = ['ASK', 'SETTLED', 'TELL', 'READING', 'OWN WORK', 'LATER', 'NOT TODAY', 'TOO SMALL', 'UNCLEAR']
/** A line shown to a chat is 200 characters at most. */
export const cut = (s, n = 200) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t }

/* ---------- words made plain: two texts are "the same words" when this makes them equal ---------- */
const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', middot: '·', ndash: '–', mdash: '—', hellip: '…', times: '×', rarr: '→', larr: '←' }
const decode = (t) => t.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (m, hex, dec, name) => {
  const code = hex ? parseInt(hex, 16) : +dec
  return name ? ENTITIES[name.toLowerCase()] ?? m : code < 0x110000 ? String.fromCodePoint(code) : m
})
const isPage = (t) => /<(?:!doctype|html|head|body|main|section|div|p|h[1-6])\b/i.test(t)
const BLOCK = /<\/?(?:p|div|h[1-6]|li|ul|ol|dl|dt|dd|tr|td|th|table|thead|tbody|caption|section|article|aside|figure|figcaption|blockquote|br|hr|header|footer|main|nav|a|button|details|summary|label|option|title|body)\b[^>]*>/gi
/** A page's words as lines: scripts, styles and tags out, a block tag or a table row a line of its own. */
const toLines = (raw) => {
  const t = String(raw ?? '')
  return (isPage(t) ? decode(t.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|svg)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(BLOCK, '\n').replace(/([.?!:])(?:<[^>]*>)+(?=[\p{L}\p{N}"“])/gu, '$1 ').replace(/<[^>]*>/g, '')) : t).split(/\r?\n/)
}
/** The same, for a reader: capitals and marks kept. */
export const pageText = (raw) => toLines(raw).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n')
const plainLine = (l) => l.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[*_#|`]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
const plainLines = (raw) => toLines(raw).map(plainLine).filter(Boolean)
export const plain = (raw) => plainLines(raw).join(' ')
/** Its sentences, a line's end ending one too. */
const sentencesOf = (lines) => lines.flatMap((l) => l.split(/(?<=[.?!]["')\]]*)\s+/)).filter(Boolean)
const QUESTION = /\?["')\]]*$/

/* ---------- a page and its parts ---------- */
const HEAD = /^(?:[-•>]\s+)?question (\d+)\b/
const NUMBER = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten)'
// "3 questions" on a page judged with three, "2 questions" once one is taken off: the count is no word of his answer
const uncount = (l) => l.replace(new RegExp(`\\b${NUMBER} question(?:s\\b|\\(s\\)|\\b)`, 'g'), 'n questions').replace(/^reply\b.*$/, (r) => r.replace(/(?:\b\d+[a-z]\b(?:,? and |,? )?)+/g, 'the answers '))
/** { zero: [sentences], parts: [{ n, head, text }] }. Part n is everything under question n; what comes before the first is part
 *  0. A list of the questions at the top names each number before its own heading does: such an earlier line belongs to its
 *  question, by itself, and what follows it is part 0 again — or the words after the list would belong to its last
 *  question, and taking that one off would change part 2 (the real meetings page of 25 Dec 26). So with the page's foot, its one
 *  line "Reply with 1A 2A 3A": it is nobody's question, and the answers it names are not compared. */
export function pageParts(raw) {
  const lines = plainLines(raw), last = new Map(), zero = [], parts = new Map()
  lines.forEach((l, i) => { const m = HEAD.exec(l); if (m) last.set(+m[1], i) })
  if (!last.size) return { zero: [], parts: [{ n: 1, head: lines.find((l) => QUESTION.test(l)) ?? lines[0] ?? '', text: lines.join(' ') }] }
  const reply = lines.filter((l) => /^reply\b/.test(l)).length === 1 ? lines.findIndex((l) => /^reply\b/.test(l)) : -1
  let at = 0
  lines.forEach((l, i) => {
    if (i === reply && i > Math.max(...last.values())) at = 0
    const m = HEAD.exec(l), n = m ? +m[1] : at
    if (n) { if (!parts.has(n)) parts.set(n, []); parts.get(n).push(l) } else zero.push(uncount(l))
    if (m) at = last.get(n) === i ? n : 0
  })
  return { zero: sentencesOf(zero), parts: [...parts].sort((a, z) => a[0] - z[0]).map(([n, ls]) => ({ n, head: ls[0], text: ls.join(' ') })) }
}
/** Does this page put something to him? */
export function pageAsks(raw) {
  const lines = plainLines(raw)
  return lines.some((l) => HEAD.test(l)) || (sentencesOf(lines).some((s) => QUESTION.test(s)) && /\b(?:decide|recommended|reply)\b/.test(lines.join(' ')))
}
/** An edit's new words hold a question: only a whole page can be judged. */
export const editAsks = (raw) => { const lines = plainLines(raw); return lines.some((l) => HEAD.test(l)) || sentencesOf(lines).some((s) => QUESTION.test(s)) }
/** Part 0 may lose whole sentences (a question taken off takes its own line in the list with it) and gain or change none. */
const zeroStands = (now, judged) => { let i = 0; return now.every((s) => { while (i < judged.length && judged[i] !== s) i++; return i++ < judged.length }) }

/* ---------- the lanes that need no judge ---------- */
const OPENER = '(?:shall i |may i |do you want me to )'
const DID = 'press|add|close|open|sign|instal|link|switch|updat|restart|finish|sav|tr'
const QUICK = [
  new RegExp(`^${OPENER}?(?:merge|put)\\b(?!.*\\b(?:or|then|before|after|build|keep|add|unless)\\b).*\\blive(?: app| version)?(?: now)?\\?$`),
  new RegExp(`^(?:${OPENER}|can you )?(?:close|archive|hand off|hand over)\\b(?!.*\\b(?:or|build|keep|add)\\b)(?=.*\\b(?:chat|hand off)\\b).*\\?$`),
  new RegExp(`^(?:have|did) you (?:${DID})(?:l|e|y|n)?(?:ed|ied|led|ged)?\\b(?!.*\\b(?:shall|should|may) i\\b).*\\?$`),
  /^are you (?:done|finished) with\b(?!.*\b(?:shall|should|may) i\b).*\?$/,
  /^low or medium\?$/,
]
/** Merge live, hand over, what he has done: he alone knows, or it is his go. The ask decides, never the labels. */
export function quick(ask) {
  const qs = sentencesOf(plainLines(ask)).filter((s) => QUESTION.test(s))
  return qs.length > 0 && qs.every((q) => q.split(' ').length <= 20 && QUICK.some((r) => r.test(q)))
}
/** The answers a short ask names ("1A, 2A and 3A"), or none when it is more than a pointer. */
export const answerTokens = (ask) => String(ask).trim().split(/\s+/).length > 14 ? [] : [...String(ask).matchAll(/\b(\d{1,2})([A-Z])\b/g)].map((m) => +m[1])
/** Each answer it names belongs to a question of a page that passed in this chat in the last 24 hours. */
export function pointer(ask, passed, now) {
  const ns = answerTokens(ask), open = new Set(passed.filter((p) => p.ns && now - p.at < DAY).flatMap((p) => p.ns))
  return ns.length > 0 && ns.every((n) => open.has(n))
}

/* ---------- what a call would put to him ---------- */
const labelled = (ask, labels) => ({ ask, text: plain([ask, ...labels].join('\n')) })
/** A box's question with its buttons, one part; a card, a part a question. */
export const boxParts = (input) => String(input?.ask ?? '').trim() ? [{ n: 1, ...labelled(input.ask, (input.actions ?? []).map((a) => a?.label ?? '')) }] : []
export const cardParts = (input) => (input?.questions ?? []).map((q, i) => ({ n: i + 1, ...labelled(q?.question ?? '', (q?.options ?? []).flatMap((o) => [o?.label ?? '', o?.description ?? ''])) }))

/* ---------- the seal ---------- */
const verdictOf = (c, n) => c.seal?.verdicts?.find((v) => String(v.n) === String(n))
const fresh = (c, now) => c.seal && now - c.seal.at < DAY
// `--judge-file` marks a verdict `verified: false`: it is the word of a chat that has no guard (Codex, the cloud), and opens nothing here
const opens = (c, n, now) => fresh(c, now) && c.seal.verified !== false && verdictOf(c, n)?.v === 'ASK'
/** What this chat's own cases say of a question's words: { ok } or { no: verdict, case } or {}. The newest judged one speaks;
 *  UNCLEAR is no verdict. */
export function sealOf(part, cases, now) {
  for (const c of cases) for (const p of c.parts) {
    // the box that goes with a page was judged by its ask alone (`--box`): its buttons were not known yet
    if (p.n === 'B' ? p.text !== plain(part.ask ?? '') : c.kind === 'page' || p.text !== part.text) continue
    const v = verdictOf(c, p.n)
    if (!v || v.v === 'UNCLEAR') continue
    if (v.v !== 'ASK') return { no: v, case: c }
    return opens(c, p.n, now) ? { ok: true, case: c } : {}
  }
  return {}
}
/** The same for a page: every question it now holds was judged ASK in one case, in these very words, and nothing else on it is new. */
export function pageSealOf(page, cases, now) {
  let no = null
  for (const c of cases) {
    if (c.kind !== 'page') continue
    const same = page.parts.map((p) => c.parts.find((q) => q.n === p.n && q.text === p.text))
    if (same.every(Boolean) && zeroStands(page.zero, c.zero) && page.parts.every((p) => opens(c, p.n, now))) return { ok: true, case: c }
    const bad = same.filter(Boolean).map((p) => verdictOf(c, p.n)).find((v) => v && v.v !== 'ASK' && v.v !== 'UNCLEAR')
    if (bad) no ??= { no: bad, case: c }
  }
  return no ?? {}
}
/** The judge's lines in its report: the last `Q<n>:` for each number. */
export function verdictsIn(report) {
  const out = new Map(), lines = String(report).split(/\r?\n/).map(bare)
  lines.forEach((l, i) => {
    const m = new RegExp(`^Q(\\d+|B):\\s*(${VERDICTS.join('|')})\\b[\\s:]*(.*)$`).exec(l)
    if (!m) return
    const why = lines[i + 1] && !/^(?:Q(?:\d+|B):|FINDS?\b)/.test(lines[i + 1]) ? lines[i + 1] : ''
    out.set(m[1], { n: m[1] === 'B' ? 'B' : +m[1], v: m[2], by: /^(?:D\d+|\[?[A-Z][A-Z0-9-]{2,}\]?|[a-z]+(?:-[a-z]+)+)/.exec(m[3])?.[0] ?? '', answer: cut(m[3], 400), why: cut(why, 400) })
  })
  return [...out.values()]
}
export const words = (t) => String(t).trim().split(/\s+/).filter(Boolean).length
/** Why this judge's word cannot be taken, or none. `judge`: { first, report, fork, sentLater }. */
export function sealProblems(c, judge, orderHash) {
  const bad = [], given = verdictsIn(judge.report)
  if (!c.review && words(judge.first) > 40) bad.push('its first message is longer than the order allows: start a fresh judge with the one sentence, nothing added')
  if (judge.fork) bad.push('it is a fork, which carries this whole conversation: start a fresh helper')
  if (judge.sentLater) bad.push('this chat sent it a message after its start: start a fresh judge and send it nothing')
  if (orderHash !== c.orderHash) bad.push('its order file changed after the case was made: make the case again')
  const missing = c.parts.filter((p) => !given.some((v) => String(v.n) === String(p.n))).map((p) => `Q${p.n}:`)
  if (missing.length) bad.push(`its report has no line for ${missing.join(' ')}`)
  return bad
}

/* ---------- the form on a helper's report ---------- */
/** A line as a person reads it: its list mark, bold and backticks off. */
function bare(l) { return l.replace(/\*\*|__|`/g, '').replace(/^\s*(?:(?:[-*•>]|\d+[.)])\s+)*/, '').trim() }
const SAYS = /^(D\d+)\s*:\s*(breaks it|ruled, not built|means it so)\s*\.?$/i
export const SHAPES = [
  'FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>',
  "FIND <n> | NOT TODAY <a name from the list's first part>",
  'FIND <n> | NO PRESSES KNOWN | <a hand-made command, or what was tried>',
  'FIND <n> or <n>-<m> | NOT THE APP | <the test, script or document it is in>',
  'HIS TO DECIDE: <one line>        (optional: something that is his to decide and that nobody has asked him)',
]
/** One `FIND` line: { n, state, name, rulings, problem }. */
function findLine(l, list) {
  const m = /^FIND\s+([A-Z]{0,2}-?\d+)(?:\s*[-–]\s*([A-Z]{0,2}\d+))?\s*(?:\|\s*(.*))?$/i.exec(l)
  const f = { n: m ? m[1].replace(/\D/g, '') : '?', state: '', name: '', rulings: [], line: l }
  const wrong = (why) => ({ ...f, state: 'UNSORTED', problem: `"${cut(l, 90)}": ${why}` })
  if (!m || m[3] === undefined) return wrong('it is not in one of the four shapes')
  const fields = m[3].split(/\s*\|\s*/)
  while (fields.length > 1 && /^D\d+\s*:/.test(fields.at(-1))) {
    const s = SAYS.exec(fields.pop())
    if (!s) return wrong('after a ruling write "breaks it", "ruled, not built" or "means it so"')
    f.rulings.unshift({ d: s[1], says: s[2].toLowerCase() })
  }
  const state = fields.shift().trim(), rest = fields.join(' | ').trim()
  if (m[2] && state !== 'NOT THE APP') return wrong('only NOT THE APP takes a range of numbers')
  if (state === 'TODAY') {
    // the first two ";" part the fields: later ones belong to the presses
    const [who, screen, ...presses] = rest.split(';')
    if (![who, screen, presses.join(';')].every((x) => String(x ?? '').trim())) return wrong('TODAY needs who is signed in ; on which screen ; what they press')
    return { ...f, state }
  }
  if (/^NOT TODAY\b/.test(state)) {
    const name = /^NOT TODAY\s+([a-z][a-z0-9-]*)/.exec(state)?.[1] ?? ''
    // no list to read: a name cannot be held against it, and the guard never stops work for that
    if (!name || (list && !list.cannot.some((x) => x.name === name))) return wrong(`"${name || 'no name'}" is not on the list of what nobody can do today`)
    return { ...f, state: 'NOT TODAY', name }
  }
  if (state === 'NO PRESSES KNOWN' || state === 'NOT THE APP') return rest ? { ...f, state } : wrong('say after the second "|" what was tried, or where it is')
  return wrong('it is not in one of the four shapes')
}
/** A report read by its shape alone: { problems, finds, decide }. */
export function readReport(message, list) {
  const lines = String(message ?? '').split(/\r?\n/).map(bare)
  const finds = lines.filter((l) => /^FIND\s+[A-Z]{0,2}-?\d/.test(l)).map((l) => findLine(l, list))
  const decide = lines.map((l) => /^HIS TO DECIDE:\s*(.+)$/.exec(l)?.[1]).filter((x) => x && !/^none\b/i.test(x))
  const problems = finds.filter((f) => f.problem).map((f) => f.problem)
  if (!finds.length && !lines.some((l) => /^FINDS:\s*none\b/i.test(l))) problems.push('It has neither "FINDS: none" nor a "FIND" line.')
  return { problems, finds: finds.map(({ problem, ...f }) => f), decide }
}

/* ---------- the list ---------- */
const cells = (l) => l.trim().slice(1, -1).split('|').map((c) => c.trim())
/** The two parts of docs/cannot-happen-today.md: a line's cells, its items, and the phrases that give it away. */
export function readList(md) {
  const out = { cannot: [], ruled: [], tests: [] }
  if (!md) return null
  let into = null
  for (const l of String(md).split(/\r?\n/)) {
    if (/^## /.test(l)) into = /^## Part 1/.test(l) ? out.cannot : /^## Part 2/.test(l) ? out.ruled : /^## The test/.test(l) ? out.tests : null
    const name = into && /^\|\s*`([a-z][a-z0-9-]*)`\s*\|/.exec(l)?.[1]
    if (!name) continue
    const c = cells(l)
    if (into === out.tests) { into.push({ name, file: c[1]?.replace(/`/g, ''), title: c[2]?.replace(/^`|`$/g, '') }); continue }
    into.push({ name, what: c[1], why: c[2], ends: c.at(-1), items: [...c.at(-1).matchAll(/\[([A-Z0-9-]+)\]/g)].map((m) => m[1]), rulings: [...c.join(' ').matchAll(/\bD\d+\b/g)].map((m) => m[0]), gives: into === out.cannot ? [...(c[3] ?? '').matchAll(/`([^`]+)`/g)].map((m) => phrase(m[1])) : [] })
  }
  return out
}
/** `another/other man's change/edit`: the words that may stand in one place are parted by "/". */
const phrase = (p) => new RegExp('(?<![a-z0-9])' + plainLine(p).split(' ').map((w) => '(?:' + w.split('/').map((x) => x.replace(/[.+?^${}()[\]\\]/g, '\\$&')).join('|') + ')').join(' ') + '(?![a-z0-9])')
/** The names of the list whose give-away words a line holds. */
export const givesAway = (line, list) => (list?.cannot ?? []).filter((x) => x.gives.some((r) => r.test(plain(line)))).map((x) => x.name)
const unmark = (s) => String(s).replace(/\*\*|`/g, '')
export const listLines = (list, part) => (list?.[part] ?? []).map((x) => part === 'cannot' ? `${x.name}: nobody can ${unmark(x.what)}` : `${x.name}: ${unmark(x.what)}. Today ${unmark(x.why)}`)
const names = (list, part) => (list?.[part] ?? []).map((x) => x.name).join(', ') || 'the list could not be read'

/* ---------- what binds the main chat to those lines ---------- */
/** What a stored find is known by, when the main chat must answer for it: its list name, or each ruling not built yet. */
export const marksOf = (f) => f.state === 'NOT TODAY' ? [f.name] : f.state === 'UNSORTED' ? [] : (f.rulings ?? []).filter((r) => r.says === 'ruled, not built').map((r) => r.d)
export const marked = (f) => marksOf(f).length > 0
const PATHS = /((?:\b[A-Za-z]:[\\/]|(?<![\w.~:/\\-])\/(?=[\w.]))[^\s"'`<>|*?()]+?\.md\b)|`([\w.-]+\.md)`/g
/** The .md files a text names by full path, and a bare name in backticks after one, looked for in that one's folder. Each
 *  with the line it stands on. */
export function namedFiles(text) {
  const out = []
  let dir = null
  for (const line of String(text).split(/\r?\n/)) for (const m of line.matchAll(PATHS)) {
    const path = m[1] ? m[1].replace(/\\/g, '/') : dir && `${dir}/${m[2]}`
    if (!path) continue
    if (m[1]) dir = path.slice(0, path.lastIndexOf('/'))
    out.push({ path, line })
  }
  return out
}
const GUIDES = /\/(?:\.claude|raptor-port\/docs)\/|\/(?:HANDOFF|OUTSTANDING|DECISIONS)[\w-]*\.md$|\/(?:CLAUDE|AGENTS)\.md$/
/** Every file an order names, and those the first three of them name in turn; `read(path)` gives a text, or null. */
export function reach(prompt, read) {
  const take = (list) => { const seen = new Map(); for (const f of list) { if (GUIDES.test(f.path)) continue; const t = seen.get(f.path)?.text ?? read(f.path); if (t === null || /^JUDGE ORDER\b/.test(t)) continue; const e = seen.get(f.path) ?? { path: f.path, text: t, lines: [] }; e.lines.push(f.line); seen.set(f.path, e) } return [...seen.values()] }
  const one = take(namedFiles(prompt)).slice(0, 12), two = take(one.slice(0, 3).flatMap((f) => namedFiles(f.text)))
  for (const f of two) { const e = one.find((x) => x.path === f.path); if (e) e.lines.push(...f.lines); else one.push(f) }
  return one
}
/** The find numbers a line speaks of ("F1", "FIND 1", "findings 1 and 3"), or null for none. */
function numbersIn(line) {
  const out = [...line.matchAll(/\b(?:F|(?:find(?:ing)?s?|FINDS?) ?#?)(\d+(?:(?:\s*,\s*|\s*(?:and|to|&)\s*)F?\d+)*)\b/gi)].flatMap((m) => m[1].match(/\d+/g))
  return out.length ? new Set(out) : null
}
const picked = (finds, lines) => { const ns = lines.map(numbersIn); return ns.some((n) => !n) ? finds : finds.filter((f) => ns.some((n) => n.has(f.n))) }
/** The marked finds an order carries on, each with where it was named. `reports`: [{ agent, at, finds }], newest first. */
export function findsNamed(prompt, { to = null, reports, files }) {
  const out = [], add = (from, finds) => { for (const f of finds) if (marked(f) && !out.some((x) => x.find === f)) out.push({ from, find: f }) }
  // a plain message to a reader about its own report is not stopped: it names a find only by its number
  if (to) { const r = reports.find((x) => x.agent === to), ns = numbersIn(String(prompt)); if (r && ns) add(`helper ${to.slice(0, 9)}`, r.finds.filter((f) => ns.has(f.n))) }
  const texts = [{ line: prompt, lines: String(prompt).split(/\r?\n/) }]
  for (const line of texts[0].lines) for (const [id] of line.matchAll(/\ba(?=[0-9a-f]*\d)[0-9a-f]{7,16}\b/g)) {
    const r = reports.find((x) => x.agent.startsWith(id))
    if (r && r.agent !== to) add(`helper ${id}`, picked(r.finds, [line]))
  }
  for (const f of files) {
    const text = plain(f.text), holds = (x) => x.line && text.includes(plain(x.line))
    const own = reports.filter((r) => r.finds.some(holds)), whole = own.filter((r) => r.finds.every(holds))
    // two reports may share a short line ("FIND 1 | NOT TODAY others-change"): the one the file holds whole is the file's own
    for (const r of whole.length ? whole : own) add(f.path.split('/').slice(-2).join('/'), picked(r.finds, f.lines))
  }
  return out
}
const quoted = (s) => /["“]([^"”]{3,})["”]/.exec(s)?.[1]
/** The lines of an order that say what it does about a marked find: { word, names, said }. */
export const saysIn = (prompt) => String(prompt).split(/\r?\n/).map(bare).map((l) => {
  const m = /^(LEAVE|BUILDS|HIS WORD)\s+([^:"“]+?)\s*(?::\s*(.*))?$/.exec(l)
  return m && { word: m[1], names: m[2].split(/[\s,]+/).filter(Boolean), said: m[1] === 'HIS WORD' ? quoted(m[3] ?? '') ?? '' : '' }
}).filter(Boolean)
/** Did he say these words? Three or more, whole, in a line he typed here or in his quoted words in a ruling's row. */
export const heSaid = (said, his, rows) => { const w = plain(said); return words(w) >= 3 && [...his(), ...rows()].some((t) => ` ${plain(t).replace(/[.,;:!?"]/g, ' ').replace(/\s+/g, ' ')} `.includes(` ${w.replace(/[.,;:!?"]/g, ' ').replace(/\s+/g, ' ').trim()} `)) }
/** The marked finds this order leaves unanswered. A list name answers for the rulings its line rests on. */
export function unanswered(prompt, named, list, his, rows) {
  const says = saysIn(prompt)
  const answers = (name, mark) => name === mark || !!list?.ruled.some((x) => x.name === name && x.rulings.includes(mark))
  return named.flatMap(({ from, find }) => marksOf(find).map((mark) => ({ from, find, mark })))
    .filter(({ mark }) => !says.some((s) => s.names.some((n) => answers(n, mark)) && (s.word !== 'HIS WORD' || heSaid(s.said, his, rows))))
}

/* ---------- the look before a drawing is ordered ---------- */
// The narrow rule tried on 1,874 real orders of four days: 11 caught, all true (the design's §2). It reads the first 700
// characters of the prompt and of the first file it names. It is no judge: a wrong catch costs one more send.
const head = (t) => String(t).replace(/[*_`]/g, '').slice(0, 700)
const THING = '(?:(?:questions?|mock-?up|drawing)s? (?:and questions? )?page|mock-?ups?\\b|(?:short |one-question )?page (?:with|of) (?:one|two|three|four|five|\\d+) (?:short )?questions?|questions? \\d+)'
const DRAW = [
  /^#* ?(?:work )?order:? (?:draw|make|build)\b.{0,90}(?:\bpage\b|\bmock|\bquestions?\b|\bdraw)/im,
  /^#* ?work order: (?:draw|one questions page|the questions page)\b/im, /^#* ?order: draw\b/im,
  /^(?:design and )?draw (?:a|an|the|two|three|where|how)\b/im,
  new RegExp('\\b(?:you |please )?(?:make|draw|build|design)s?\\b (?:and draw |only )?(?:me )?(?:a|an|one|the|two|three|\\d+)?\\b[^.\\n]{0,30}?' + THING, 'i'),
]
const READER = /\bJUDGE ORDER\b|\b(?:you )?(?:did not|didn.t) (?:make|draw|write|build)\b|\bmade none\b|\b(?:fresh|one|blind) (?:reviewer|reader|checker)\b|\b(?:reading|reads?|review|check) (?:a|the|one) (?:short )?(?:mock|questions?)|\border: review\b|^#* ?review\b|^you (?:are|check|review|correct)\b[^.]{0,60}\b(?:review|check|reader|walker|correct)/im
export function drawing(prompt, file, message = false) {
  // a message to a helper at work is an order to draw only when it opens as one
  if (message) { const h = head(prompt).slice(0, 200); return !READER.test(h) && DRAW.slice(0, 4).some((r) => r.exec(h)?.index === 0) }
  const parts = [head(prompt), ...(file ? [head(file)] : [])]
  return !parts.some((p) => READER.test(p)) && parts.some((p) => DRAW.some((r) => r.test(p)))
}
/** What the look searches by: an order's first 1,500 characters rank his rulings best of the four lengths tried. */
export const orderWords = (t) => String(t).replace(/^JUDGE ORDER[\s\S]*?\nEND OF JUDGE ORDER[^\n]*\n/, '').slice(0, 1500).replace(/[A-Za-z]:[\\/]\S+/g, ' ').replace(/[*_`#|]/g, ' ')

/* ---------- the search: plain BM25, by words only, a help and never the catch ---------- */
const STOP = new Set(('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its ' +
  'may me my no not of on one or our she so than that the their them then there these they this to too up us was we were what when where which ' +
  'who why will with would you your yes also any all each only same still now new just very more most other some such own here out over').split(' '))
const stem = (w) => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w
export const wordsOf = (t) => (String(t).toLowerCase().normalize('NFKD').match(/[a-z][a-z0-9]+|\d{3,}/g) ?? []).filter((w) => !STOP.has(w)).map(stem)
const PAGE_OF = (id) => id.split(' §')[0]
/** The list of rulings, made ready: units are { kind: 'ruling' | 'item' | 'page', id, body }. */
export function search(units, dead = []) {
  const gone = new Set(dead), df = new Map()
  let total = 0
  for (const u of units) {
    const ws = wordsOf(u.body)
    u.len = ws.length; total += ws.length; u.tf = new Map()
    for (const w of ws) u.tf.set(w, (u.tf.get(w) ?? 0) + 1)
    for (const w of u.tf.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  }
  const avg = total / (units.length || 1)
  const rank = (text, kinds) => {
    const q = new Map()
    for (const w of wordsOf(text)) q.set(w, (q.get(w) ?? 0) + 1)
    return units.filter((u) => kinds.includes(u.kind)).map((u) => {
      let s = 0
      for (const [w, n] of q) { const f = u.tf.get(w); if (f) { const d = df.get(w); s += Math.log(1 + (units.length - d + 0.5) / (d + 0.5)) * (f * 2.4) / (f + 1.4 * (0.25 + 0.75 * u.len / avg)) * Math.min(n, 3) } }
      return { u, s }
    }).filter((x) => x.s > 0).sort((a, z) => z.s - a.s)
  }
  /** Ruling numbers, nearest first: a ruling's place is the best of its own row and any page line that names it. */
  const rulings = (text) => {
    const best = new Map()
    for (const { u, s } of rank(text, ['ruling', 'page'])) for (const id of u.kind === 'ruling' ? [u.id] : u.body.match(/\bD\d+\b/g) ?? []) if (!gone.has(id) && !best.has(id)) best.set(id, s)
    return [...best].sort((a, z) => z[1] - a[1]).map(([id]) => id)
  }
  const items = (text) => [...new Set(rank(text, ['item']).map((x) => x.u))]
  const rows = (id) => units.filter((u) => u.kind === 'ruling' && u.id === id).map((u) => u.body)
  /** Page sections by how many of these rulings stand in them, the nearest rulings weighing a little more. */
  const sections = (ids, of = (u) => u.id) => {
    const v = new Map()
    for (const u of units) if (u.kind === 'page' && u.here !== false) { const at = of(u); if (!v.has(at)) v.set(at, new Set()); for (const d of u.body.match(/\bD\d+\b/g) ?? []) v.get(at).add(d) }
    return [...v].map(([id, has]) => ({ id, s: ids.reduce((a, d, i) => a + (has.has(d) ? 1 + (ids.length - i) / (10 * ids.length) : 0), 0) })).filter((x) => x.s > 0).sort((a, z) => z.s - a.s).map((x) => x.id)
  }
  return { units, rulings, items, rows, sections }
}
/** The rule of a ruling's row, its first 60 words: the bold text of its meaning, not a mark that it was narrowed. */
export function ruleOf(row) {
  const cell = String(row).split(' | ')[3] ?? row
  const bold = [...cell.matchAll(/\*\*([^*]{25,})\*\*/g)].map((m) => m[1]).find((t) => !/^[—(]|NARROWED|REPLACED|ANSWERED/.test(t))
  return (bold ?? cell).split(/\s+/).slice(0, 60).join(' ')
}
const ORDERED = /\b(?:once|after|until|not before|waits? for)\b.{0,90}?\b(?:live|built|merged|step|batch)\b/i
export const isOrderLine = (l) => ORDERED.test(l) && /\b(?:build|built)\b/i.test(l)
/** Four lines of his order of work, from the page most of these rulings stand on: first the lines that themselves begin
 *  "Once …", then the nearest by words. */
export function orderLines(s, ids, text) {
  const page = s.sections(ids, (u) => PAGE_OF(u.id))[0]
  const lines = s.units.filter((u) => u.kind === 'page' && u.here !== false && PAGE_OF(u.id) === page && isOrderLine(u.body)).map((u) => u.body.replace(/^\s*-\s*/, ''))
  const q = new Set(wordsOf(text)), near = (l) => wordsOf(l).filter((w) => q.has(w)).length / Math.sqrt(wordsOf(l).length + 20)
  const first = (l) => /^(?:once|after|until|not before|waits? for)\b/i.test(l)
  return [...new Set(lines)].sort((a, z) => first(z) - first(a) || near(z) - near(a)).slice(0, 4)
}

/* ---------- the words a chat is given ---------- */
const block = (title, lines) => `${title}:\n${lines.length ? lines.map((l) => '  ' + cut(l)).join('\n') : '  none found'}`
/** What the look and a refused question show: `near` is { rulings, order, helpers, his, list, note }. */
const shown = (near, { helpers = true } = {}) => [
  block('His nearest rulings', near.rulings), block('His order of work', near.order),
  `Nobody can do today: ${names(near.list, 'cannot')}.`, `Ruled, not built yet: ${names(near.list, 'ruled')}.`,
  ...(helpers ? [block('Sorted by your helpers', near.helpers)] : []), block('His own last words here', near.his), ...(near.note ? [near.note] : []),
].join('\n')
export const START = (order) => `Your order is the file ${order}. Read it whole and do it.`
export const AFTER = 'On any verdict but ASK, do not ask it in any words. SETTLED or TELL: do it and tell him by which decision of his; if it is new on screen, the drawing comes before the build (D1625), with nothing to choose. READING: mark it open in that ruling\'s row and put it as its own question that names the ruling and both ways; low-harm ones together in one list (D2610). OWN WORK: do it and tell him. LATER, NOT TODAY: file it where the verdict says. TOO SMALL: ask the bigger point. UNCLEAR: add what is missing and send again.'
export function R1({ parts, near, script, id, made = id, order, page }) {
  const steps = page
    ? `1. Number the questions as he will see them, before the review. 2. \`node ${script} case --page ${page} --review-order <its reviewer's order>\` 3. Start the page's reviewer as always. 4. \`node ${script} seal <case> --page ${page}\`, then publish again.`
    : `1. Write in a file, word for word, what your closing message will say of it: what happens now, each choice, your recommendation. \`node ${script} case --from ${id} --say <file>\`. 2. Start ONE fresh Opus helper, high thinking. Its whole prompt: "${START(order)}" Add nothing and send it nothing afterwards. 3. \`node ${script} seal ${made}\`, with a 4-minute limit, waits for its verdict. 4. Send this again, unchanged.`
  return `ASK GATE (his D4568, D4573): not sent. This puts a decision to him that no fresh judge has passed: ${parts.map((p) => `"${cut(p)}"`).join(', ')}. Look first yourself.\n${shown(near)}\n` +
    'If one of these answers it, do not ask: do what it says and tell him in one line. If it is new on screen, show him the drawing before building it (D1625), with nothing to choose. ' +
    `If it only points at a page judged today, name the answers (1A 2B) and it passes. If you still mean to ask: ${steps} ${AFTER}`
}
const said = (v) => [v.v, v.by].filter(Boolean).join(' ')
export const R2 = ({ no, id }) => `ASK GATE: not sent. A fresh judge has already said ${said(no)} to these words (case ${id}): ${[no.answer, no.why].filter(Boolean).join(' ') || 'no reason given'}. Do as it says. A changed question is judged with this verdict in front of the judge.`
export const R3 = 'ASK GATE: not sent. This edit changes a question on a page. Publish the whole page, so it can be judged.'
const MEANS = 'TODAY means: people signing in one after another, in one browser, can press it in the app as the branch you read builds it. If any one road to it can be met today, write TODAY with that road. NO PRESSES KNOWN is honest: it is not told to him as a fault until its presses are known; a permission or saved-data fault is still fixed. "Ruled, not built" means his ruling already says what should happen here and the app does not do it yet: its cure is to build the ruling, never a patch.'
const FORM = `\`FINDS: none\`, or with one line for each fault, gap or wrong behaviour you found or confirmed and did not cure:\n${SHAPES.map((s) => '  ' + s).join('\n')}\nA FIND line may end with one field more, for each ruling it names: \`| D<n>: breaks it\`, \`| D<n>: ruled, not built\`, \`| D<n>: means it so\`.`
// whole, not cut at 200: what the app does today is the end of its line, and what a helper needs most
const both = (list) => [['Nobody can do today', 'cannot'], ['Ruled, not built yet', 'ruled']].map(([title, part]) => [`${title}:`, ...listLines(list, part).map((l) => '  ' + l)].join('\n')).join('\n')
export const R4 = ({ problems, list }) => `ASK GATE (his D4573): your report is not delivered yet; the next send goes through whatever it holds.\n${problems.map((p) => '  ' + p).join('\n')}\nEnd it with ${FORM}\n${MEANS}\n${both(list)}\nThen send the same report again with these lines at its end.`
/** What every helper is handed as it starts, so that its report need not be sent twice. */
export const startWords = (list) => `ASK GATE (his D4568, D4573). ${both(list)}\nEnd your final report with ${FORM}\n${MEANS}`
export const R5 = (left) => `ASK GATE (his D4568, D4573): not started. This order carries on a find already sorted:\n${left.map(({ from, find, mark }) => `  ${from}, FIND ${find.n}: ${find.state === 'NOT TODAY' ? `NOT TODAY ${mark}` : `${mark}, ruled, not built`}`).join('\n')}\n` +
  'Say in the prompt itself, a line for each: `LEAVE <it>` (the helper does no work on it and reports nothing of it as a fault), `BUILDS <it>` (this order designs, tries, builds, reads or walks that step or ruling itself) or `HIS WORD <it>: "<his own words>"` (he raised or ordered it; three words or more, as he typed them here or as a ruling quotes them). Then send it again.'
export const R6 = (near) => `ASK GATE (his D4568): not started yet. This orders a drawing for him. Look before it is drawn.\n${shown(near, { helpers: false })}\nIf one answers it and nothing new is seen on screen, draw nothing: do what it says and tell him. If something new is seen, it is still drawn before it is built (D1625), with nothing to choose: say so in the order. Then send it again; it goes through.`
/** The words that reach the chat straight before its closing message, when a box passes. */
export function boxContext({ finds, list, passed }) {
  const last = 'A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568).'
  const one = (f) => `FIND ${f.n} of helper ${String(f.agent).slice(0, 9)}, ${f.state === 'NOT TODAY' ? f.name : marksOf(f).join(', ') + ' ruled, not built'}`
  const sorted = finds.filter(marked).slice(-6), again = finds.filter((f) => f.state === 'TODAY').map((f) => ({ f, by: givesAway(f.line, list) })).filter((x) => x.by.length)
  if (!sorted.length && !again.length && !passed.length) return 'ASK GATE. ' + last
  return ['ASK GATE.', ...(sorted.length ? [`Sorted by your helpers in the last 12 hours, not to be told as new faults nor asked about: ${sorted.map(one).join('; ')}.`] : []),
    ...(again.length ? [`Look again at: ${again.map(({ f, by }) => `"${cut(f.line, 120)}" (${by.join(', ')})`).join('; ')}.`] : []),
    `Passed for him in this chat today: ${passed.length ? passed.map((p) => `"${cut(p, 120)}"`).join('; ') : 'none'}.`, last].join(' ')
}

/* ---------- the judge's order ---------- */
/** Its job, in fixed words. `at` is what its lookups carry after the script (`--asof …` when a day is played back). */
const JOB = (script, at, review) => `You are the judge: a fresh reader who did not write this. He is the owner, not technical. He is never to be asked what he has already settled, nor told of or asked about what nobody can meet in the app today (his D4568). He IS to be asked what only he can decide and has not decided. A wrong "settled" builds something he never chose; a wrong "ask" wastes his time. Anything below that says a ruling does or does not apply is the asker's view: check it yourself.

For each numbered part say four things, a line each.
(1) SETTLED? Search by subject at least three ways in your own words, the thing, the place and the act: \`node ${script} near "<words>"${at}\`; open a row with \`node ${script} row D<n>${at}\`, a to-do item with \`node ${script} item <NAME>${at}\`; read the first section named below whole, with \`node ${script} section "<name>"${at}\`. The search goes by words only. A ruling settles it only where his words, or a rule he stated for all such cases, cover it. That D1625 wants a picture is never a reason to ask: the picture is shown before the build, with nothing to choose.
(2) LATER? Read HIS ORDER OF WORK below: does a line of it, or a job, make this wait?
(3) TODAY? If it is about something a person meets in the app, write the presses: who is signed in, on which screen, what they press. If they need a line of the list below, it is NOT TODAY. This is for a fault, or a case in the app as it is. Where the part asks how the very step on that line is to work, and that step is being designed, tried or built now, the line is no reason: go on. If it is not about the app, write "not about the app" and go on.
(4) WHOLE? Is one of the numbered points from the helpers, below, a bigger thing that is his to decide and is not asked? Say of each: asked here, bigger, settled, or not his.

If the part carries on something he himself raised in HIS OWN LAST WORDS below, LATER and NOT TODAY are not open to you: answer ASK, or SETTLED with his ruling. Where the ask stands for several questions in that text, judge each; ASK only if every one is.

End with one line for each part, \`Q<n>:\` then one of:
ASK (only he can decide it and he has not; also when it openly proposes to change a ruling it names, or already names the ruling and puts both ways of reading it; also when it asks what he has done or seen, which only he can tell, or it asks him nothing, being words for somebody else)
SETTLED D<n>: <his answer, in his words>
TELL D<n>: <the line to tell him> (the only other choice is an exception to his own rule: he may object, he is not asked)
READING D<n>: <one way>; the other: <…> (a ruling would have to be stretched to a case his words do not name, and a person would see the difference)
OWN WORK (the agent's own call, or work that needs no answer from him)
LATER <item or ruling>
NOT TODAY <list name>
TOO SMALL: <the bigger point>
UNCLEAR: <what is missing>
Each with at most 40 words of why, on the line under it. ` + (review
  ? 'Judge first, with only this and its lookups. Then do the review order below, which may open and change what it names. Give the `Q` lines for the page as you leave it.'
  : 'End your report with `FINDS: none`. Use only this order and its lookups; open nothing else, start no helper, change nothing, one wait a step of 4 minutes at most.')
/** `m`: { id, script, at, review, reaches, parts, his, rulings, sections, items, workOrder, list, helpers, earlier, about } */
export function judgeOrder(m) {
  const part = (p) => `  Q${p.n}: ${cut(p.ask ?? p.head ?? p.text, 400)}`, none = (l) => l.length ? l : ['  none']
  return [`JUDGE ORDER ${m.id}`, '', JOB(m.script, m.at, m.review), '',
    'WHAT WOULD REACH HIM, word for word:', m.reaches, '', 'ITS PARTS:', ...m.parts.map(part), '',
    'HIS OWN LAST WORDS IN THIS CHAT, the last at the foot:', ...none(m.his.map((h) => `  - ${cut(h, 600)}`)), '',
    'NEAREST LIVE RULINGS, by the words alone:', ...none(m.rulings), '', 'PAGE SECTIONS THEY STAND IN MOST:', ...none(m.sections.map((s) => `  ${s}`)), '',
    'NEAREST OPEN TO-DO ITEMS:', ...none(m.items), '', 'HIS ORDER OF WORK:', ...none(m.workOrder.map((l) => '  ' + cut(l))), '',
    'WHAT NOBODY CAN DO TODAY:', ...none(listLines(m.list, 'cannot').map((l) => '  ' + l)), 'WHAT HE HAS RULED THAT IS NOT BUILT YET:', ...none(listLines(m.list, 'ruled').map((l) => '  ' + l)), '',
    "FROM THIS CHAT'S HELPERS:", ...none(m.helpers.map((h, i) => `  P${i + 1}: ${cut(h, 300)}`)), '',
    'EARLIER VERDICTS OF THIS CHAT ON WORDS LIKE THESE:', ...none(m.earlier.map((e) => '  ' + cut(e, 300))), '', m.about,
    ...(m.review ? [`END OF JUDGE ORDER ${m.id}. The review order:`, ''] : [''])].join('\n')
}
/** A reviewer's order with the judge's at its head; one put there before is replaced. */
export const withJudge = (judge, order) => judge + String(order).replace(/^JUDGE ORDER \S+\r?\n[\s\S]*?\nEND OF JUDGE ORDER [^\n]*\r?\n(?:\r?\n)?/, '')

/* ---------- a chat's log ---------- */
const textOf = (c) => (typeof c === 'string' ? [c] : Array.isArray(c) ? c.filter((x) => x?.type === 'text').map((x) => String(x.text ?? '')) : []).filter((t) => !/^\s*<system-reminder/.test(t)).join('\n').trim()
export const entries = function* (log) { for (const l of String(log).split('\n')) if (l) { try { yield JSON.parse(l) } catch { /* a line cut short by a crash */ } } }
/** What he typed or pressed himself, oldest first: { at, text }. */
export function hisLines(log) {
  const out = []
  // his are few among tens of thousands of lines: only a line that says "human" is worth parsing
  for (const j of entries(String(log).split('\n').filter((l) => l.includes('"human"')).join('\n'))) {
    if (j.type !== 'user' || j.origin?.kind !== 'human' || j.isMeta || j.isSidechain || j.isCompactSummary) continue
    const text = textOf(j.message?.content)
    if (text) out.push({ at: Date.parse(j.timestamp), text })
  }
  return out
}
/** A helper's first message, as it was sent to it. */
export function firstMessage(log) {
  for (const j of entries(log)) if (j.type === 'user' && !j.isMeta) { const t = textOf(j.message?.content).replace(/<system-reminder[\s\S]*?<\/system-reminder[^>]*>/g, '').trim(); if (t) return t }
  return ''
}
export const toolCalls = (j) => j.type === 'assistant' && Array.isArray(j.message?.content) ? j.message.content.filter((x) => x?.type === 'tool_use') : []

/* ---------- the question typed in a reply: counted, not checked (D4573) ---------- */
const TYPED = /^(?:[^:?]{1,80}:\s*)?(?:(?:so|and|or|then|\d+|[a-z])\s*[:.)]\s*)?(?:shall (?:i|we)|may (?:i|we|\S+)|should|do you want|would you like|which|keep (?:or|it|them)|can i|could i|ok(?:ay)? (?:to|if)|are you (?:happy|ok)|how (?:do you want|should)|what should)\b/i
/** The questions of a closing message that put a decision to him, by a narrow rule. Counted by `score`, and nothing else. */
export function proseQuestions(text) {
  const t = String(text).replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, 'X').replace(/^\s*>.*$/gm, ' ').replace(/[“"][^”"\n]*[”"]/g, 'X').replace(/\*\*|__/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  return t.split('\n').filter((l) => !/^\s*(?:#|\|)/.test(l)).flatMap((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').split(/(?<=[.!?])\s+/)).map((q) => q.trim()).filter((q) => /\?\W*$/.test(q) && TYPED.test(q) && !quick(q))
}
