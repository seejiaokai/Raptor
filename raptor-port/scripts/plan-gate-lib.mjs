// THE PLAN GATE'S RULES — [PLAN-GATE], his D4641 (27 Dec 26). That day a walk plan said "every EXPECTED line was held against its ruling",
// three were not, and three correct behaviours came back as faults. So a program lays his rulings beside each part of what a walker will read,
// a helper that did not write it holds every part against them, and no walker starts on a version without that helper's CLEARS. This file holds the rules alone: it reads no file and writes none. The commands and the hand-back: plan-gate.mjs. What it shares
// with the page check (the search, the store, by what rule a version stands) is in ask-gate-lib.mjs and ask-gate-store.mjs.
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md. Tests: plan-gate.test.mjs.
import { createHash } from 'node:crypto'
import { clearance, cut, wordsOf } from './ask-gate-lib.mjs'

const mark = (t) => createHash('sha256').update(t).digest('hex')
const squeeze = (t) => String(t).replace(/\s+/g, ' ').trim()
/** A version's mark: the file's whole text, white space squeezed. The same text is the same version wherever it stands. */
export const versionOf = (text) => `V-${mark(squeeze(text)).slice(0, 8)}`

/** The build a checked file is for: the branch its first line names, or null. The program puts that line there (`check`). */
export const buildOf = (text) => /^\uFEFF?Build: (\S+)[ \t]*(?:\r?\n|$)/.exec(String(text))?.[1] ?? null

/* ---------- a file cut into parts ---------- */
/** One part holds this many letters at most: a longer stretch is cut between its lines, so that a line is never parted. */
export const LONG = 4000
const HEAD = /^(#{1,6})\s+(.*\S)/, CASE = /^\*\*([A-Z]{0,3}-?\d+[a-z]?)[.:)]\s*(.*)$/, FENCE = /^\s*(?:```|~~~)/
/** The parts of a file: { name, title, text, mark, ids }. A part runs from a heading, or from a numbered scenario ("**11. …**"), to the next.
 *  A heading with nothing under it belongs to the part that follows, so that every word stands in one: "Not built" over a scenario changes it.
 *  `mark` is made of its words alone, its heading's among them. It passes nothing: it only finds what changed since another version. */
export function partsOf(md) {
  const parts = []
  let now = { title: '', lines: [] }, fenced = false, over = []
  const add = (title, lines, n = 0) => {
    const text = lines.join('\n').trim()
    parts.push({ name: `U${parts.length + 1}`, title: cut(title.replace(/[*`]/g, '') || text.split('\n')[0], 90) + (n ? ` (${n + 1})` : ''), text, mark: mark(squeeze(`${title}\n${text}`)).slice(0, 12), ids: [...new Set(text.match(/\bD\d{2,}\b/g) ?? [])] })
  }
  const says = (ls) => /[\p{L}\p{N}]/u.test(ls.join(' '))
  const end = () => {
    if (!says(now.lines.filter((l) => !HEAD.test(l)))) { over.push(...now.lines.filter((l) => says([l]))); return }
    const share = []
    let size = 0, open = false
    for (const l of now.lines) {
      if (size + l.length > LONG && size && !open) { share.push([]); size = 0 }
      if (!share.length) share.push([])
      share.at(-1).push(l); size += l.length + 1
      if (FENCE.test(l)) open = !open
    }
    share.filter(says).forEach((ls, i) => add(now.title, i ? ls : [...over, ...ls], i))
    over = []
  }
  for (const l of String(md).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')) {
    if (FENCE.test(l)) fenced = !fenced
    const h = fenced ? null : HEAD.exec(l), c = fenced || h ? null : CASE.exec(l)
    if (h || c) { end(); now = { title: h ? h[2] : `${c[1]}. ${c[2]}`, lines: [] } }
    now.lines.push(l)
  }
  end()
  if (over.length) add(HEAD.exec(over.at(-1))?.[2] ?? '', over)
  return parts
}
/** What of a later version is to be looked at, against an earlier one: `look`, the parts that are new, changed or were held then ({ i, why });
 *  `gone` and `moved`, by title. `held`, the marks of the parts held then. The parts moved are the fewest that explain the new order. */
export function changedSince(was, now, held = new Set()) {
  const places = new Map()
  was.forEach((p, i) => places.set(p.mark, [...(places.get(p.mark) ?? []), i]))
  const from = now.map((p) => places.get(p.mark)?.shift() ?? null), left = was.filter((_, i) => !from.includes(i)), look = []
  now.forEach((p, i) => {
    if (from[i] !== null) { if (held.has(p.mark)) look.push({ i, why: 'held then' }); return }
    const at = left.findIndex((x) => x.title === p.title)
    if (at >= 0) left.splice(at, 1)
    look.push({ i, why: at >= 0 ? 'changed' : 'new' })
  })
  // the longest run of parts that still follow one another as they did; what is not in it has moved
  const kept = now.flatMap((_, i) => from[i] === null ? [] : [i]), run = kept.map(() => [])
  kept.forEach((i, k) => { for (let j = 0; j < k; j++) if (from[kept[j]] < from[i] && run[j].length > run[k].length) run[k] = run[j]; run[k] = [...run[k], i] })
  const still = run.reduce((a, x) => x.length >= a.length ? x : a, [])
  return { look, gone: left.map((p) => p.title), moved: kept.filter((i) => !still.includes(i)).map((i) => now[i].title) }
}

/* ---------- the rulings beside a part ---------- */
const BY = /\b(?:NARROWED|REPLACED|ANSWERED|SUPERSEDED|CHANGED|WIDENED|ENDED)\b[^.*|]{0,60}?\bBY\s+(D\d+(?:(?:,\s*|\s+and\s+|,\s+and\s+)D\d+)*)/g
const TO = /\b(?:narrows|replaces|restates|changes|widens|amends|sets aside|answers)\s+(D\d+(?:(?:,\s*|\s+and\s+|,\s+and\s+)D\d+)*)/gi
const idsIn = (t) => t.match(/\bD\d+\b/g) ?? []
/** The rulings a row says changed it (`by`), and those it says it changes (`to`). */
export const changedIn = (row) => ({ by: [...new Set([...String(row).matchAll(BY)].flatMap((m) => idsIn(m[1])))], to: [...new Set([...String(row).matchAll(TO)].flatMap((m) => idsIn(m[1])))] })
/** id → the rulings that changed it, whichever of the two rows says so. */
export function changersOf(rows) {
  const all = new Map(), put = (id, by) => { if (id === by) return; if (!all.has(id)) all.set(id, new Set()); all.get(id).add(by) }
  for (const { id, body } of rows) { const { by, to } = changedIn(body); for (const x of by) put(id, x); for (const x of to) put(x, id) }
  return all
}
/** Which rulings hang together: id → the others that changed it or that it changed. On 27 Dec the plan named D4590, and D4248's row alone
 *  said that D4590 had narrowed it: the ruling the plan missed. */
export function tiesOf(rows) {
  const ties = new Map(), tie = (a, b) => { if (!ties.has(a)) ties.set(a, new Set()); ties.get(a).add(b) }
  for (const [id, by] of changersOf(rows)) for (const x of by) { tie(id, x); tie(x, id) }
  return ties
}
/** Of a ruling's row, what it means and what changed it: his words and where it lives are left to the command that prints the row. */
export const meaning = (row) => { const c = String(row).split(' | '); return (c.length > 4 ? c.slice(3, -1).join(' | ') : c.slice(3).join(' | ') || String(row)).trim() }

/* ---------- the search beside a part ---------- */
const letterIn = (t) => /[\p{L}\p{N}]/u.test(t), OPENS = /^\s*(?:[-*•+]\s|\d+[.)]\s|\||(?:\*\*)?[A-Z]{0,3}-?\d+[a-z]?[.:)]\s)/
/** A part cut into its steps: a line of a list, a numbered line, a row of a table or a paragraph, each with the lines that carry it on. */
export function stepsOf(text) {
  const out = []
  let open = false
  for (const l of String(text).split('\n')) { if (open && l.trim() && !OPENS.test(l)) out[out.length - 1] += `\n${l}`; else out.push(l); open = l.trim() !== '' }
  return out.filter((t) => /\p{L}/u.test(t))
}
/** The pieces of what a row means: its bold rule, each numbered reading, each sentence. */
export const piecesOf = (row) => meaning(row).split(/(?<=[.!?:;]["”'’*)\]]*)\s+(?=\**["“(]?[\p{Lu}\d(])|\s+(?=\(\w{1,3}\)\s)|(?<=\*\*)\s+(?=\*\*)/u).filter(letterIn)
/** Words weighed as the page check's search weighs them (BM25), over `docs` ({ text, ids }): text → Map of id → { score, text }, its best one. */
function weigh(docs) {
  const at = new Map(), len = docs.map(({ text }, i) => { const ws = wordsOf(text), n = new Map(); for (const w of ws) n.set(w, (n.get(w) ?? 0) + 1); for (const [w, f] of n) { if (!at.has(w)) at.set(w, []); at.get(w).push([i, f]) } return ws.length })
  const mid = len.reduce((a, n) => a + n, 0) / (docs.length || 1)
  return (text) => {
    const asked = new Map(), sum = new Map(), best = new Map()
    for (const w of wordsOf(text)) asked.set(w, (asked.get(w) ?? 0) + 1)
    for (const [w, n] of asked) { const its = at.get(w) ?? [], rare = Math.log(1 + (docs.length - its.length + 0.5) / (its.length + 0.5)); for (const [i, f] of its) sum.set(i, (sum.get(i) ?? 0) + rare * (f * 2.4) / (f + 1.4 * (0.25 + 0.75 * len[i] / mid)) * Math.min(n, 3)) }
    for (const [i, score] of sum) for (const id of docs[i].ids) if (score > (best.get(id)?.score ?? 0)) best.set(id, { score, text: docs[i].text })
    return best
  }
}
/** The rulings nearest to some words: text → [{ id, words }], the nearest first, `words` the piece that lies nearest. A ruling weighs what its best
 *  piece and its whole row weigh together, a page's line that names it counting for both: by the row alone a small point in a long ruling drowns
 *  (D3442's second reading, on 20 Dec), and by the piece alone a ruling that says one thing in several sentences does. */
export function nearest(units) {
  const rows = units.filter((u) => u.kind === 'ruling'), live = new Set(rows.map((u) => u.id)), pages = units.filter((u) => u.kind === 'page').map((u) => ({ text: u.body, ids: [...new Set(idsIn(u.body))].filter((d) => live.has(d)) }))
  const whole = weigh([...rows.map((u) => ({ text: u.body, ids: [u.id] })), ...pages]), piece = weigh([...rows.flatMap((u) => piecesOf(u.body).map((text) => ({ text, ids: [u.id] }))), ...pages])
  return (text) => { const small = piece(text); return [...whole(text)].map(([id, w]) => ({ id, words: (small.get(id) ?? w).text, score: w.score + (small.get(id)?.score ?? 0) })).sort((a, z) => z.score - a.score).map(({ id, words }) => ({ id, words })) }
}
/** Beside a part stand the nearest `FOUND` by all its words, and the nearest `EACH` by those of each step, or one step would go without for the
 *  words of the others; with three a step the longest walk orders tried would need a second checker. One named that hangs together with more
 *  than `MANY` (8 of 2,738 do) lists them. */
export const FOUND = 6, EACH = 2, MANY = 10
/** What stands beside a part: { named, tied, many, found, lost }. `has(id)`, is there such a live row; `search(text)`, [{ id, words }], the nearest
 *  first. A line is owed for each of `named` and `tied`, for none of the others. `lost`: named, and no live ruling. */
export function beside(part, { ties, has, search }) {
  const named = part.ids.filter(has), its = named.map((id) => ({ id, ties: [...(ties.get(id) ?? [])].filter(has) })), many = its.filter((x) => x.ties.length > MANY)
  const tied = [...new Set(its.filter((x) => !many.includes(x)).flatMap((x) => x.ties))].filter((d) => !named.includes(d))
  const found = new Map(), take = (text, n) => { for (const x of search(text).filter(({ id }) => !named.includes(id) && !tied.includes(id)).slice(0, n)) found.set(x.id, x) }
  take(part.text, FOUND)
  // what a step found is shown by the words that step lies nearest to; under four words of its own it finds only chance
  for (const t of stepsOf(part.text)) if (wordsOf(t).length > 3) take(t, EACH)
  return { named, tied, many, found: [...found.values()], lost: part.ids.filter((d) => !has(d)) }
}

/* ---------- the checker's order ---------- */
/** One order holds this many letters at most, parts and rulings together. */
export const ROOM = 170e3
/** Which files, or parts of a file, share an order: as few orders as hold them. `fits(files)`, do these go into one? A file too large for one
 *  by itself is split by its parts, in orders of its own to begin with; a part too large for one stands alone. */
export function shareOut(files, fits) {
  const orders = [], add = (f) => { const at = orders.find((o) => fits([...o, f])); if (at) at.push(f); else orders.push([f]) }
  for (const f of files) {
    if (fits([f])) { add(f); continue }
    let part = null
    for (const p of f.parts) {
      if (part && fits([{ ...f, parts: [...part.parts, p] }])) part.parts.push(p)
      else orders.push([part = { ...f, parts: [p] }])
    }
  }
  return orders
}
const FIRST = 'Check these orders before anyone starts on them', LAST = 'This is the last line of the order'
const EDGE = new RegExp(`(${FIRST}|${LAST}) \\((C-[0-9a-f]{8})\\)`, 'g')
/** The ends of checker's orders this text holds: what a helper was given to read, however it opened it. */
export const edgesIn = (text) => text.includes(FIRST) || text.includes(LAST) ? [...text.matchAll(EDGE)].map((m) => `${m[2]} ${m[1] === FIRST ? 'first' : 'last'}`) : []
/** The orders of which both ends were seen, in the order the reading was finished. */
export const wholeOf = (edges) => {
  const done = []
  edges.forEach((e, n) => { const o = e.split(' ')[0]; if (!done.includes(o) && ['first', 'last'].every((x) => edges.slice(0, n + 1).includes(`${o} ${x}`))) done.push(o) })
  return done
}
const list = (xs) => xs.length ? xs.join(', ') : 'none'
/** The checker's whole order: { mark, text, owed }, `owed` the rulings each part owes a line for. `files`: { v, name, copy, first, of, parts:
 *  [{ i, title, text, why, beside }], base, gone, moved, before }: a part's number is its place in the file, behind the files before it (`first`).
 *  Of a ruling: `rule(id)`, its rule in a line; `mean(id)`, all it means; `by(id)`, what changed it; `dead(id)`, its row where it is archived. */
export function checkOrder({ files, script, rule, mean, by, dead }) {
  const cmd = `node "${script}"`, shown = new Set(), owed = {}, MARK = '\u0000'
  const ruling = (d, how) => shown.has(d) ? [] : (shown.add(d), [`#### ${d} (${how})`, ...(by(d).length ? [`Changed by ${by(d).join(', ')}.`] : []), mean(d), ''])
  /** One found by words alone: its rule once, cut short where the words it was found by are no part of it and stand behind it. */
  const nearby = ({ id, words }) => {
    const its = rule(id), said = cut(words.replace(/\*\*/g, ''), 240), have = `${id}?`, own = letters(its).includes(letters(said).slice(0, 80)), told = [...(shown.has(have) ? [] : [own ? its : cut(its, 160)]), ...(own || shown.has(have + said) ? [] : [`Found by: "${said}"`])]
    shown.add(have); shown.add(have + said)
    return told.length ? [`- ${id}: ${told.join(' ')}`] : []
  }
  const partOf = (f, p) => {
    const u = `U${f.first + p.i + 1}`, b = p.beside, owes = [...b.named, ...b.tied], to = (d) => b.named.filter((n) => by(n).includes(d) || by(d).includes(n)), old = b.lost.filter(dead), none = b.lost.filter((d) => !dead(d))
    if (owes.length) owed[u] = owes
    return [
      `### ${u}${p.why ? ` (${p.why})` : ''}: ${p.title}`, `<<< ${u} begins`, p.text, `>>> ${u} ends`, '',
      owes.length ? `**${u} owes a line for each of: ${owes.join(', ')}.** Named: ${list(b.named)}. Tied to those: ${list(b.tied)}.` : `${u} names no ruling: it owes no line.`,
      ...(old.length ? [`Named, but archived, so not in force: ${old.join(', ')}.`] : []), ...(none.length ? [`Named, but no ruling of that number is known here: ${none.join(', ')}.`] : []),
      ...b.many.map((x) => `${x.id} hangs together with ${x.ties.length} others, no line owed: ${x.ties.join(', ')}.`),
      ...(b.found.length ? [`Nearest by words, no line owed: ${b.found.map((x) => x.id).join(', ')}.`, ...b.found.filter((x) => !shown.has(x.id)).flatMap(nearby)] : []), '',
      ...b.named.flatMap((d) => ruling(d, 'named')), ...b.tied.flatMap((d) => ruling(d, `tied to ${list(to(d))}`)),
    ]
  }
  const fileOf = (f) => [
    `## ${f.name}, version ${f.v}`, `The whole file, as whoever starts on it will read it: ${f.copy}`,
    ...(f.base ? [`An earlier version, ${f.base.v}, was gone through whole${f.base.copy ? ` (${f.base.copy})` : ''}. Here stand only the parts that are new, changed or were held since. Read the whole file first: a changed setup or short form may alter what an unchanged part should expect, and such a part is yours to speak of too, by its place in the file (U${f.first + 1} is its first part, U${f.first + f.of} its last).`]
      : f.parts.length < f.of ? ['Its other parts are with another helper. Read them in the file for the state they set; no line is owed for them.'] : []),
    ...(f.gone.length ? [`Taken away since, so ask what rested on it: ${f.gone.map((t) => `"${t}"`).join(', ')}.`] : []), ...(f.moved.length ? [`Moved since, so ask what now stands before it: ${f.moved.map((t) => `"${t}"`).join(', ')}.`] : []),
    ...(f.before.length ? ['What was held before, for you to look for; it binds you to nothing:', ...f.before.map((t) => `- ${t}`)] : []), '',
    ...f.parts.flatMap((p) => partOf(f, p)),
  ]
  const body = files.flatMap(fileOf), marks = files.map((f) => f.v)
  const text = [
    `# ${FIRST} (${MARK})`, '',
    'By his rule (D4641) no walker starts on an order, and no large risky change goes live on a plan, until a helper that did not write it has cleared that very version against his rulings. **You are that helper.** What it expects are claims, not findings: such orders have sent correct behaviour back to him as faults. Change nothing, start nobody. Thinking level high.', '',
    'For each part, in this order:',
    '1. **The presses, before what is expected.** Write down what stands just before each read or press: who is signed in, which squadron is picked, what he changed or undid on another squadron and has not put back, which window is open with what typed in it, and what this press itself takes back or closes. Earlier steps, the world and the short forms count.',
    `2. **What each press does in all, still before what is expected.** From every ruling beside the part, whichever step brought it there, and from one search by the thing itself (\`${cmd} near "<words>"\` with the control, the window open and the press): what closes, opens, asks, saves, moves or is refused on screen at this press? Write it down press by press. Only then read what the order expects. Where the order leaves out an effect that its walker would see and could take for a fault, that is ADDS. What no walker could take for a fault is not written: a plan need not tell all the app does.`,
    '3. **Each ruling beside the part, named and tied alike.** Read its rule to the full stop: what does it make the screen show in that state? A ruling that narrows another leaves the rest of the other standing.',
    '4. **Its conditions.** Where a rule says only, when, unless, once or "that would", name the step, or the ruling\'s words, that make it true here. A condition neither shows is not met by a likely guess: that is PRESS.',
    '5. **Only then the expected answer:** compare, word for word where the screen\'s words are given.',
    `6. Search once yourself (\`${cmd} near "<words>"\`) for a ruling nobody named. A ruling's whole row, his own words with it: \`${cmd} row D<n>\`.`, '',
    'Where a source the order names and a ruling differ, the ruling wins. An order that sends its walker to another file for a scenario or an expected answer: HOLDS.', '',
    'This order is long: read it page by page to its last line, for your word counts only if your own log shows both ends of it. Each ruling stands once, under the first part it is beside.', '',
    '**Your report:** a line for each expected answer, by part and step, and at least one for every named and tied ruling of the part:',
    '`U3 AGREES D100 "<six or more of the ruling\'s words>": step 7`', '`U3 BREAKS D100 "<its words>": step 4 should read …`', '`U3 PRESS D100 "<the condition\'s words>": step 5, press … and see whether …`', '`U3 ADDS D100 "<six or more of the ruling\'s words>": step 5, say also that …`', '`U3 APART D100: <what it rules, and why no answer here rests on it>`',
    'Then for each file, alone on its line, `CLEARS V-…` or `HOLDS V-…: <what must change or be pressed>`. One BREAKS, PRESS or ADDS makes it HOLDS. CLEARS has no conditions. Taste holds nothing.', '',
    ...body,
    '## Now your report', `The lines, as said at the top: ${Object.keys(owed).length ? Object.entries(owed).map(([u, ds]) => `${u}: ${ds.join(', ')}`).join('; ') : 'none is owed'}. A program reads them: an exact copy of a ruling's words behind AGREES, BREAKS and ADDS, an ellipsis where you leave some out.`,
    'Then one of the two for each file, alone on its line, exactly so:', ...marks.flatMap((v) => [`    CLEARS ${v}`, `    HOLDS ${v}: <what must change or be pressed>`]),
    'And as the very last line `FINDS: none`: that form is for faults of the app itself, and what you hold an order for is none. If you did come upon one, a FIND line for it instead.', '',
    `${LAST} (${MARK})`, '',
  ].join('\n')
  const its = `C-${mark(text).slice(0, 8)}`
  return { mark: its, text: text.replaceAll(MARK, its), owed }
}

/* ---------- the two sentences a start begins with ---------- */
const LEAD = 'You check an order before anyone starts on it. Your whole order is the file ', DO = ': read it whole and do it.'
/** The words that start a checker, or send it on; a plan's second reader has the chat's own brief behind them. */
export const startChecker = (path) => `${LEAD}${path}${DO} Thinking level high.`
/** The mark of the checker's order a prompt is to do, or null: the prompt BEGINS with the program's own sentence. A helper told to mend a plan
 *  may be shown that sentence further down. */
export const checkerOf = (prompt) => { const t = String(prompt ?? '').trimStart(), end = t.indexOf(DO); return t.startsWith(LEAD) && end > 0 ? /^(?:(?!\.md\b).)*[\\/]plan-orders[\\/](C-[0-9a-f]{8})\.md$/.exec(t.slice(LEAD.length, end))?.[1] ?? null : null }
/** A walker's whole instruction: its order is a saved copy here ({ copy }), or a file of a pushed commit for a cloud task ({ commit, path }). */
export const startWalker = (name, { copy, commit, path }, facts = []) => `You are walker ${name}. Your whole order is the file ${copy ?? `that \`git fetch origin ${commit}\` and then \`git show ${commit}:${path}\` give`}${DO}${facts.length ? ` Run facts: ${facts.join(', ')}.` : ''} Thinking level high.`

/* ---------- a checker's report ---------- */
const count = (t) => String(t).split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length
const letters = (t) => String(t).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
export const SIX = 6
/** Do these words stand in one of these rows? By letters and figures alone; an ellipsis parts them, and every piece must stand in the same row. */
export function quoteStands(rows, quote) {
  const pieces = String(quote).split(/…|\.{3,}/).map(letters).filter(Boolean)
  return count(quote) >= SIX && pieces.length > 0 && rows.some((r) => { const all = letters(r); return pieces.every((p) => all.includes(p)) })
}
const CITED = /^\s*(?:(?:[-*•]|\d+[.)])\s+)*>/, bare = (l) => l.replace(/[*`|]/g, ' ').replace(/^\s*(?:(?:[-•+]|\d+[.)])\s+)*/, '').replace(/\s+/g, ' ').trim()
const LINE = /^U(\d+)\b(.{0,40}?)\b(AGREES|BREAKS|PRESS|ADDS|APART)\b\s*(.*)$/, IDS = /^(D\d+(?:(?:,\s*and\s+|,\s*|\s+and\s+)D\d+)*)\s*(.*)$/, WORD = /^(CLEARS|HOLDS) (V-[0-9A-Fa-f]{8})\b(.*)$/
/** What stands between quotation marks at the head of a line's tail: every reading of where it ends, for a ruling's words may hold quotation
 *  marks of their own; first the likeliest, which ends before a colon or the line's end. */
function quotesIn(tail) {
  const m = /^[\s:(–—-]*["“”]/.exec(tail)
  if (!m) return []
  const from = m[0].length, ends = [...tail.matchAll(/["”]/g)].map((x) => x.index).filter((i) => i > from), likely = ends.find((i) => /^\s*(?:[:.,;)]|$)/.test(tail.slice(i + 1))) ?? ends[0]
  return [likely, ...ends.filter((i) => i !== likely)].filter((i) => i !== undefined).map((i) => tail.slice(from, i))
}
/** A report read: `lines`, one for each ruling a line names ({ u, says, id, tail, raw }; `id` null where it names none), and `words`, what it says
 *  of each version ({ v, says, why, no }), HOLDS before CLEARS. A line quoted from elsewhere (">") is nobody's word. */
export function linesIn(message) {
  const all = String(message ?? '').split(/\r?\n/).filter((l) => !CITED.test(l)).map(bare), by = new Map()
  const lines = all.flatMap((raw) => {
    const m = LINE.exec(raw)
    if (!m) return []
    const ids = IDS.exec(m[4]), base = { u: `U${m[1]}`, n: +m[1], says: m[3], raw }
    return ids ? idsIn(ids[1]).map((id) => ({ ...base, id, tail: ids[2] })) : [{ ...base, id: null, tail: m[4] }]
  })
  all.forEach((l, i) => {
    const m = WORD.exec(l)
    if (!m) return
    const v = m[2].replace(/^V-(.*)$/, (_, x) => `V-${x.toLowerCase()}`), was = by.get(v), held = was?.says === 'HOLDS', more = m[3].replace(/^[ .,:–—-]+/, '')
    if (m[1] === 'HOLDS') {
      const next = all.slice(i + 1), stop = next.findIndex((x) => WORD.test(x) || LINE.test(x) || /^FINDS?\b/.test(x))
      by.set(v, { v, says: 'HOLDS', why: [held ? was.why : '', more || next.slice(0, stop < 0 ? 4 : Math.min(4, stop)).filter(Boolean).join(' ')].filter(Boolean).join(' | '), no: null })
    } else if (!held) by.set(v, { v, says: 'CLEARS', why: '', no: more ? `CLEARS stands alone on its line; if anything must change first, write HOLDS ${v}: <what>` : null })
  })
  return { lines, words: [...by.values()] }
}
/** A report held against the order it does: `words`, what it comes to for each file ({ v, says, why, held, adds, lacks }), and `problems`, all that
 *  is to be put right. One BREAKS, PRESS or ADDS makes a CLEARS a HOLDS. `held`, the parts it holds; `adds`, do its lines hold it for nothing but
 *  what it leaves out; `lacks`, what is wrong for that file alone.
 *  `stands(id, quote)`, do these words stand in that ruling? */
export function judged({ said, order, stands }) {
  const fileOf = (l) => order.files.find((f) => l.n > f.first && l.n <= f.first + f.of), holds = (l) => ['BREAKS', 'PRESS', 'ADDS'].includes(l.says)
  const stray = said.lines.filter((l) => !fileOf(l)), problems = [...new Set(stray.map((l) => l.u))].map((u) => `${u}: no part of your order has that number`)
  for (const { v } of said.words) if (!order.files.some((f) => f.v === v)) problems.push(`"${v}": no file of your order has that mark; copy it from the order`)
  const wrong = ({ u, says, id, tail }) => {
    // what no ruling adds is a guess at the app
    if (id === null) return says === 'ADDS' ? `${u} ADDS: say which ruling adds it, with six words or more of it` : null
    if (says === 'APART') return count(tail) < 3 ? `${u} APART ${id}: say what it rules and why no answer here rests on it` : null
    const quotes = quotesIn(tail), long = count(quotes[0] ?? '') >= SIX
    if (quotes.some((q) => stands(id, q)) || (says === 'PRESS' && !long)) return null
    return long ? `${u} ${says} ${id}: its quotation does not stand in that ruling: "${cut(quotes[0], 120)}"` : `${u} ${says} ${id}: it needs six words or more of the ruling itself, in quotation marks straight behind ${id}`
  }
  const words = order.files.flatMap((f) => {
    const lines = said.lines.filter((l) => fileOf(l) === f), word = said.words.find((x) => x.v === f.v), hold = [...lines, ...stray].filter(holds), lacks = []
    if (!word) lacks.push(`There is no word on ${f.v}: \`CLEARS ${f.v}\` or \`HOLDS ${f.v}: <what>\`, alone on its line`)
    if (word?.no) lacks.push(`"CLEARS ${f.v}": ${word.no}`)
    for (const i of f.given) { const u = `U${f.first + i + 1}`, none = (order.owed[u] ?? []).filter((d) => !lines.some((l) => l.u === u && l.id === d)); if (none.length) lacks.push(`${u}: no line for ${none.join(', ')}`) }
    lacks.push(...lines.map(wrong).filter(Boolean))
    problems.push(...lacks)
    const says = hold.length ? 'HOLDS' : word?.says
    if (!says) return []
    return [{ v: f.v, says, why: says === 'HOLDS' ? cut([word?.says === 'HOLDS' ? word.why : '', ...hold.map((l) => l.raw)].filter(Boolean).join(' | '), 900) : '', held: [...new Set(hold.filter((l) => !stray.includes(l)).map((l) => l.n - f.first - 1))], adds: hold.length > 0 && hold.every((l) => l.says === 'ADDS'), lacks }]
  })
  return { words, problems }
}
/** The words a report is sent back with, once. The app may hand over only the head of a very long refusal. */
export const sendBack = (problems) => `PLAN GATE (his D4641): your report is not delivered yet. What it lacks:\n${problems.slice(0, 40).map((p) => `  ${cut(p, 220)}`).join('\n')}${problems.length > 40 ? `\n  and ${problems.length - 40} more` : ''}\n` +
  'Look again at what is named here, do not only add the words. Then send the whole report again, every line of it: what is not in it is not read. It goes through the next time whatever it holds, but a file whose lines still lack something stays unchecked.'

/* ---------- where a version stands ---------- */
// The store keeps what was seen ({ seen, file, copy, parts }), ordered ({ order, files, owed }) and said ({ says, v, agent, order, run, held, lacks }),
// never what that amounts to: it is worked out anew each time, by which line came first.
const partsIn = (order, v) => order?.files.find((f) => f.v === v)
/** What was said of a version, in order, each with why it does not count (`no`), and what it spoke of: `given`, the parts its order held; `cover`,
 *  those and the ones that order had left standing since an earlier version. Missing proof is no proof: with no log a word does not count. */
function saidOf(lines, v) {
  const orders = new Map(lines.filter((l) => l.order && l.files).map((l) => [l.order, l])), at = new Set(lines.filter((l) => l.seen === v).map((l) => l.file))
  const its = new Set(lines.filter((l) => l.seen && at.has(l.file)).flatMap((l) => [l.file, l.copy?.toLowerCase()])), said = lines.filter((l) => l.says && l.v === v)
  const why = (l) => !l.run ? 'its own log could not be read, and missing proof is no proof'
    : l.run.fork ? 'it is a copy of the chat itself'
      : !orders.has(l.run.order) ? 'its first instruction did not begin with the checker\'s sentence, so it may have made the file'
        : said.some((x) => x.agent === l.agent && x.run?.wrote.some((p) => its.has(p) || its.has(p.toLowerCase()))) ? 'it wrote the file itself'
          : !partsIn(orders.get(l.order), v) ? 'its log does not show the first and the last line of a checker\'s order for this version'
            : l.lacks?.length ? `its report lacked something still: ${cut(l.lacks.join('; '), 300)}` : null
  return said.map((l) => { const f = partsIn(orders.get(l.order), v); return { ...l, no: why(l), given: f?.given ?? [], cover: [...(f?.given ?? []), ...(f?.skip ?? [])] } })
}
/** Where a version stands: `cleared`, by a helper for every part and held by none; `by`, those who cleared it or some of it; `standing`, those who
 *  hold it, each by its last word; `earlier`, what was held of the file's other versions; `uncounted`, the CLEARS that do not count; `left`, the
 *  parts nobody has cleared; `unread`, those of which no helper that counts has spoken; `holds`, every objection not taken back. The rule is the
 *  page check's own (`clearance`): an objection holds, whoever makes it, and only its own helper takes it back, by clearing the parts it held. */
export function standsOf(lines, v) {
  const all = [...new Set(lines.filter((l) => l.seen).map((l) => l.seen))].flatMap((x) => {
    const open = new Map()
    return saidOf(lines, x).map((l) => {
      const mine = open.get(l.agent) ?? []
      if (l.says === 'HOLDS') { open.set(l.agent, [...mine, l]); return { ...l, open } }
      const rest = l.no ? mine : mine.filter((h) => !h.given.every((i) => l.cover.includes(i)))
      open.set(l.agent, rest)
      return { ...l, open, stays: l.no ?? (rest.length ? 'it held this version over other parts, and has not cleared those' : null) }
    })
  })
  const page = [...lines.filter((l) => l.seen).map((l) => ({ want: l.seen, of: [l.file], paths: [], ids: [] })), ...all.map((l) => ({ says: l.says, mark: l.v, agent: l.agent, why: l.why, order: l.order, ...(l.stays ? { no: l.stays } : {}) }))]
  const its = all.filter((l) => l.v === v), clears = its.filter((l) => l.says === 'CLEARS' && !l.no), seen = lines.findLast((l) => l.seen === v)
  // a version nobody was asked about is known to no line yet
  const places = seen?.parts.map((_, i) => i) ?? [], c = seen ? clearance(page, { want: v }) : { standing: [], earlier: [], uncounted: [] }
  const left = places.filter((i) => !clears.some((l) => l.cover.includes(i))), unread = places.filter((i) => !its.some((l) => !l.no && l.given.includes(i)))
  return { cleared: places.length > 0 && !left.length && !c.standing.length, by: [...new Set(clears.map((l) => l.agent))], standing: c.standing, earlier: c.earlier, uncounted: c.uncounted, left, unread, holds: [...(its[0]?.open.values() ?? [])].flat() }
}
/** What a new version of a file is compared with: { v, copy, parts, held }, the newest other version of the same file of which helpers that count
 *  spoke part by part, all of it; `held`, the marks of the parts held then or in any version since. Null: the whole file is read. */
export function baseOf(lines, v, file) {
  const seen = lines.filter((l) => l.seen && l.file === file), versions = [...new Set(seen.map((l) => l.seen).reverse())].filter((x) => x !== v), held = new Set()
  for (const x of versions) {
    const { unread, holds } = standsOf(lines, x), { parts, copy } = seen.findLast((l) => l.seen === x)
    for (const h of holds) for (const i of h.held ?? []) if (parts[i]) held.add(parts[i][0])
    if (parts.length && !unread.length) return { v: x, copy, parts: parts.map(([m, title]) => ({ mark: m, title })), held }
  }
  return null
}

/* ---------- a walk's start ---------- */
const SENTENCE = /^You are walker (\S{1,40})\. Your whole order is the file (?:that `git fetch origin ([0-9a-f]{40})` and then `git show ([0-9a-f]{40}):([^\s`]+)` give|(\S+)): read it whole and do it\.(?: Run facts: (.{1,900}?)\.)? Thinking level (?:extra )?high\.$/
const FACT = /^[\w.-]+=[^\s,]{1,160}$/
/** What a start says by the program's sentence: { name, copy } or { name, commit, path }, with `wrong`, why it may not go, where something stands
 *  in it or behind it that the checked file does not hold; null where it does not begin so. A run fact holds no space, so that no step fits there. */
export function walkerOf(prompt) {
  const t = squeeze(prompt ?? '')
  if (!/^You are walker \S+?\. Your whole order is the file /.test(t)) return null
  const m = SENTENCE.exec(t), wrong = (why) => ({ wrong: why })
  if (!m) return wrong('Its start holds the sentence and something else besides: whatever a walker is to know or do stands in its order, where it is checked')
  const [, name, commit, again, path, copy, facts] = m
  if (/[<>]/.test(name)) return wrong('Its name is not put in')
  const odd = facts?.split(/,? /).filter((x) => !FACT.test(x)) ?? []
  if (odd.length) return wrong(`A run fact is one name=value with no space in it, and this is none: "${cut(odd.join(' '), 80)}"`)
  if (commit !== again) return wrong('It fetches one commit and reads another')
  return commit ? { name, commit, path } : { name, copy }
}
const NO_WALK = /^\s*Not a walk:[ \t]*(\S[^\n]{2,})/
/** What a start says it is, in its first line, where it is taken for a walk and is none. */
export const notAWalk = (text) => { const m = NO_WALK.exec(String(text ?? '')); return m ? cut(m[1], 160) : null }
const role = (t) => /\byou are\b((?:(?![;:\n]|\.\s)[\s\S]){0,140})/i.exec(String(t).slice(0, 1500).replace(/[*_`#]/g, ''))?.[1] ?? null
const WALKER = /^\s+(?:now\s+)?(?:one of (?:the )?\w+\s+)?(?:(?!(?:of|for|to|who|that|by|with|and|in|on)\b)[\w.'’-]+,?\s+){0,6}walkers?\b(?!['’]s)/i
/** Does an order make its helper a walker? Only for a start that forgot the sentence: its first "You are …" says so, or one of four sentences in its
 *  first 600 letters. A reader of a walk and one who designs or sorts it are something else by their own first words. */
export const looksAWalker = (text) => /^[\s#]*a (?:short )?live (?:re-?)?walk (?:of|for)\b|\byou walk(?: the running app\b|[;.])|\byou drive the (?:[\w-]+,? ){0,3}app\b|\ba walk\W{1,3}not a\b/i.test(String(text ?? '').slice(0, 600)) || WALKER.test(role(text) ?? '')
/** Has it a role of its own? If not, the file it names says what it is. */
export const hasRole = (text) => role(text) !== null
/** The name a start goes by ("Cloud test 3: Sonnet walker"), heard only where its words give it no role. */
export const namedWalker = (title) => /\bwalker\b(?!['’]s)/i.test(String(title ?? ''))
const PATHS = /(?:[A-Za-z]:[\\/]|(?<![^\s"'`(:])\/)[^\s"'`<>|*?()]+?\.(?:md|txt)\b/
/** The first file an order names near its head: often it is the whole order. */
export const firstFile = (text) => PATHS.exec(String(text ?? '').slice(0, 900))?.[0].replace(/^\/([a-z])\//, (_, x) => `${x.toUpperCase()}:/`) ?? null

const CODEX = /\bcodex(?:\.(?:exe|cmd|ps1))?["']?\s+(?:-[^\n;|]*?\s)?exec\b/, WORD_ = `("[^"\\n]+"|'[^'\\n]+'|[^\\s;|&<>()]+)`
/** What a shell command hands to `codex exec`: `files`, by full path, and `words`, what is typed in the command itself; null where it starts none.
 *  A folder kept in a shell name is followed, and so is each turn of a `for`: Astra's four walks of 27 Dec came in by `< $W/order.md`. */
export function handedIn(command, { cwd = '', home = '' } = {}) {
  const t = String(command ?? '')
  if (!CODEX.test(t)) return null
  const names = new Map([['HOME', [home]], ['PWD', [cwd]]]), bare = (x) => x.replace(/^(["'])(.*)\1$/, '$2')
  const open = (x) => { let all = [x]; for (let n = 0; n < 5 && all.some((y) => /\$\{?\w/.test(y)); n++) all = all.flatMap((y) => { const m = /\$\{?(\w+)\}?/.exec(y); return m && names.has(m[1]) ? names.get(m[1]).map((v) => y.replace(m[0], () => v)) : [y] }).slice(0, 40); return all }
  for (const m of t.matchAll(new RegExp(`(?:^|[\\s;&(])(?:for\\s+(\\w+)\\s+in\\s+([^;\\n]+)|\\$?([A-Za-z_]\\w*)\\s?=\\s?${WORD_})`, 'g'))) names.set(m[1] ?? m[3], m[1] ? m[2].trim().split(/\s+/).flatMap((x) => open(bare(x))) : open(bare(m[4])))
  const full = (p, at) => /^(?:[A-Za-z]:|\/)/.test(p) ? p.replace(/^\/([a-z])(?=\/)/, (_, x) => `${x.toUpperCase()}:`) : `${at}/${p.replace(/^\.\//, '')}`
  const cds = [...t.matchAll(new RegExp(`(?:^|[\\s;&(])cd\\s+${WORD_}`, 'g'))].map((m) => ({ i: m.index, to: open(bare(m[1]))[0] })), folder = (i) => cds.filter((c) => c.i < i).reduce((at, c) => full(c.to.replace(/^~/, home), at), cwd)
  const files = [...t.matchAll(new RegExp(`(?<![<\\d])<(?![<(&])\\s*${WORD_}|\\b(?:cat|type|Get-Content|gc)\\s+(?:-Raw\\s+)?${WORD_}\\s*(?=[|)])`, 'g'))].flatMap((m) => open(bare(m[1] ?? m[2])).map((p) => full(p.replace(/^~/, home), folder(m.index)).replace(/\\/g, '/')))
  const words = [...[...t.matchAll(/<<-?\s*['"]?(\w+)['"]?[^\n]*\n([\s\S]*?)\n\s*\1\b/g)].map((m) => m[2]), ...[...t.matchAll(/"((?:[^"\\]|\\.){40,})"|'([^']{40,})'/g)].map((m) => m[1] ?? m[2])].filter((x) => count(x) >= SIX)   // a path in quotation marks is no order
  return { files: [...new Set(files)], words }
}
/** All the words a cloud task gives its helper, wherever its order keeps them. */
export function cloudWords(body) {
  const out = [], walk = (x, key = '') => { if (typeof x === 'string') { if (/^(?:content|text)$|prompt/i.test(key) && x.trim()) out.push(x) } else if (Array.isArray(x)) x.forEach((y) => walk(y, key)); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, k) }
  walk(body)
  return out.join('\n')
}

/* ---------- risky places ---------- */
// THE ONE LIST (D4341: sign-in, permissions, what one person sees of another, saved data, the published record, OIL, the rules engine, safety
// guards). A place is a file without its ending, a folder with "/" behind it, or a name with a "*"; under raptor-port/src, or with a "/" before it
// from the project's root. plan-gate.test.mjs fails when a place is gone, and when a file of the folders in LOOKED stands on neither list.
export const RISKY = {
  'sign-in, permissions, what one person sees of another': 'state/accounts state/auth state/perms state/lastadmin state/units* state/roster-* state/person-delete state/memberfile state/quals-write state/sign-more state/notices engine/roster engine/unitview command/ powerapps/ leavewar/engine/access leavewar/approvals tracker/role',
  'saved data': 'storage/ state/store state/persist state/sched-commit state/holderbase state/weekrows state/rowmap state/settingsrows state/people-settings-* state/changebatch state/docs state/plan-foreign engine/schema engine/rowids engine/weekstash engine/quarantine leavewar/state/ leavewar/sync leavewar/absences leavewar/schedrecs leavewar/engine/warrecs tracker/storage tracker/fold tracker/app/core tracker/app/rows tracker/app/ids tracker/app/courseIds tracker/app/sylIds tracker/app/file*',
  'the published record': 'engine/publish engine/canonical engine/verid engine/faceattrs state/disclosure',
  OIL: 'engine/oil* leavewar/engine/credit leavewar/engine/charge leavewar/engine/counters leavewar/engine/leaveyear leavewar/engine/oiltracker',
  'the rules engine': 'engine/validate engine/rules engine/avail engine/overlay engine/weekctx engine/world',
  Undo: 'undo/ state/history state/undo-wire',
  'safety guards': 'state/timeguard state/typing-hold state/inputgate-hook leavewar/inputgate /.claude/hooks/ /.claude/settings /raptor-port/scripts/ask-gate* /raptor-port/scripts/plan-gate* /raptor-port/scripts/gatelock /raptor-port/scripts/pc-door /raptor-port/scripts/pc-places /raptor-port/scripts/pc-install /raptor-port/scripts/docsize* /raptor-port/scripts/records-merge /raptor-port/scripts/live-check /raptor-port/scripts/ci/ /.github/workflows/',
}
/** Looked at and left off: words, looks, order, counts, templates, the demo's own data, and what is saved or judged only by way of the places above. */
export const HARMLESS = {
  state: 'state/apprseen state/lwseen state/noticeseen state/changelines state/changes state/cutoff state/demoseed state/seeds state/dropflag state/flyplan* state/idle state/inputstamp state/mission-roles state/plan state/reports state/view',
  engine: 'engine/count engine/cxreasons engine/data engine/*tpl engine/drafts engine/editlog engine/events engine/faceparts engine/grouprows engine/hidedetail engine/histclass engine/hooks engine/index engine/input* engine/insights* engine/intimeread engine/keys engine/lineup engine/listmatch engine/lookahead engine/markcheck engine/medical engine/mission-role engine/newid engine/note engine/order engine/ownparts engine/penditems engine/people engine/qualcols engine/reorder engine/reporting engine/restore engine/rowinput engine/slots engine/stores engine/time engine/timegaps engine/trafficmarks engine/units engine/unitswitch engine/warnhide engine/waves engine/week1* engine/week2 engine/weeks-data',
  'the Leave War': 'leavewar/LeaveWarPage leavewar/sansunfiled leavewar/engine/avail* leavewar/engine/bids leavewar/engine/codes leavewar/engine/dayview leavewar/engine/e* leavewar/engine/fixedrows leavewar/engine/groups leavewar/engine/holiday* leavewar/engine/index leavewar/engine/months leavewar/engine/opendates leavewar/engine/people leavewar/engine/period leavewar/engine/requirements leavewar/engine/seed leavewar/engine/wars leavewar/engine/whatif',
  'the Tracker': 'tracker/App tracker/TrackerPage tracker/people* tracker/undo-bridge tracker/app/event* tracker/app/popPlace',
}
/** The folders of which every app file stands on one of the two lists. */
export const LOOKED = ['state', 'storage', 'engine', 'command', 'undo', 'leavewar', 'leavewar/engine', 'leavewar/state', 'tracker', 'tracker/app'].map((d) => `raptor-port/src/${d}`)
// a workflow's held copy, the document check's own test and the list of how long tests take would count one change twice, or a mere measurement
const TESTS = /\.(?:test|suite|spec)\.|(?:^|\/)(?:_fake|testkit|test-setup|docsize-selftest|e2e-times)\.|\.held\.yml$|\.css$|\.md$/
export const isAppFile = (rel) => !TESTS.test(rel)
export const placesOf = (list) => Object.entries(list).flatMap(([why, ps]) => ps.split(' ').map((place) => {
  const at = (place.startsWith('/') ? place.slice(1) : `raptor-port/src/${place}`).replace(/[.+()[\]{}^$|\\]/g, '\\$&').replace(/\*/g, '[^/]*')
  return { why, place, is: new RegExp(`^${at}${place.endsWith('/') ? '' : '\\.\\w+$'}`) }
}))
const RISKS = placesOf(RISKY)
/** Why a file, by its path from the project's root, is a risky place; null where it is none. A test is none. */
export const riskOf = (rel) => isAppFile(rel) ? RISKS.find((p) => p.is.test(rel))?.why ?? null : null
/** So many uncovered risky lines go live unasked: what counts as a small fix (the agent's number, told to him). */
export const SMALL = 40
/** What a chat is told of a branch past that, and what GitHub says of it: `r`, what `count` gives; `calm`, what became of the work. */
export const toldOf = (r, calm = 'Nothing was refused or lost.') => {
  const open = r.files.filter((f) => f.left).map((f) => f.file.replace(/^raptor-port\/(?:src\/)?/, ''))
  return `PLAN GATE (D4641): NOT CHECKED. This branch brings ${r.open.toLocaleString('en')} lines in risky places (${open.slice(0, 8).join(', ')}${open.length > 8 ? ` and ${open.length - 8} files more` : ''}) under no cleared plan. ${calm} Before building further: the plan in one file with its line "Risky files:", then plan-gate.mjs check <plan>, its second reader, build <plan>, and commit the slip it writes. Until then your report says NOT CHECKED, and GitHub's docs-guard keeps it out of main.`
}
/** The risky files a plan names: { files, unclear }. `all`, the risky files there are. One may be named by the end of its path, without its ending
 *  where a folder stands before it; a file yet to be made, by a path that is risky; a bare name that fits two is `unclear`, and names neither. */
export function filesNamed(text, all) {
  const files = new Set(), unclear = new Set()
  for (const [, x] of String(text).replace(/\\/g, '/').matchAll(/(?<![\w./-])([\w@.:/-]*\w)/g)) {
    const ending = /\.(?:tsx?|jsx?|mjs|cjs|sh|json)$/.test(x), t = x.replace(/^\.\//, '')
    if (!ending && !t.includes('/')) continue
    const fits = all.filter((f) => { const g = ending ? f : f.replace(/\.\w+$/, ''); return g === t || g.endsWith(`/${t}`) || t.endsWith(`/${g}`) })
    if (fits.length > 1 && !t.includes('/')) { unclear.add(t); continue }
    for (const f of fits) files.add(f)
    if (!fits.length && ending && t.includes('/')) for (const f of [t.replace(/^.*?(?=raptor-port\/|\.claude\/)/, ''), `raptor-port/${t}`, `raptor-port/src/${t}`]) if (/^(?:raptor-port|\.claude)\//.test(f) && riskOf(f)) { files.add(f); break }
  }
  return { files: [...files], unclear: [...unclear] }
}

/* ---------- his own words, and what a refusal says ---------- */
export const HIS_WORDS = 'start it unchecked'
const onlyWords = (t) => /^[\s"'“”‘’«»*_.,!]*start\s+it\s+unchecked[\s"'“”‘’«»*_.,!]*$/i.test(String(t).normalize('NFKC'))
/** Did he let this by? His whole message says so, within the day, and this chat was refused this very thing (`key`) between his message before
 *  and that one: what is refused after it, he was not asked about. `typed`, what he typed here, oldest first. */
export const letBy = (typed, lines, key, session, now) => (typed ?? []).some((h, i) => now - h.at < 24 * 3600e3 && onlyWords(h.text) && lines.some((l) => l.refused === key && l.session === session && l.at < h.at && l.at > (typed[i - 1]?.at ?? 0)))
const CMD = 'node raptor-port/scripts/plan-gate.mjs'
const ASK_HIM = `If no helper can be had, tell him so: only a message of his own that says "${HIS_WORDS}", and nothing else, lets by what this chat was refused since his message before it, for a day; it is kept as NOT CHECKED. In an unattended run the walk waits, and the run goes on with the rest.`
/** A walker's start that does not go: `why`, and what stands of its order's version (`state`, lines). */
export const notStarted = (why, state = []) => [
  `PLAN GATE (his D4641): not started. ${why}.`, ...state,
  'No walker starts on an order until a fresh helper that did not write it has cleared that very version against his rulings. So:',
  '  1. One file holds the whole order: the world, the short forms, every scenario and what it expects. It sends its walker to no other file for those.',
  `  2. ${CMD} check <file...> writes the checker's order and prints the words that start the checker.`,
  `  3. Cleared: ${CMD} state <file> prints the walker's start, for a helper here, for a cloud task and for Astra. Start it with exactly those words: the commit, a port or a folder ride along as "Run facts: name=value".`,
  'If this is no walk, say so in its first line, "Not a walk: <what it is>", and it goes.', ASK_HIM,
].join('\n')
