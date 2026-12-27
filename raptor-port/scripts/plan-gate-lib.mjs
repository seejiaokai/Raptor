// THE PLAN GATE'S RULES — [PLAN-GATE], his D4643 (27 Dec 26). That day a walk plan said "every EXPECTED line was held against its ruling",
// three were not, and three correct behaviours came back as faults. So a program lays his rulings beside each part of what a walker will read,
// a helper that did not write it holds every part against them, and no walker starts on a version without that helper's CLEARS. This file holds
// the rules alone: it reads no file and writes none. The commands and the hand-back: plan-gate.mjs. What it shares with
// the page check (the search, the store, by what rule a version stands) is in ask-gate-lib.mjs and ask-gate-store.mjs.
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md. Tests: plan-gate.test.mjs.
import { createHash } from 'node:crypto'
import { clearance, cut } from './ask-gate-lib.mjs'

const mark = (t) => createHash('sha256').update(t).digest('hex')
const squeeze = (t) => String(t).replace(/\s+/g, ' ').trim()
/** A text with the ends of its lines evened, and nothing else: a line joined to the next is another text. */
export const even = (t) => String(t).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd()
/** A version's mark: one exact text for one branch. Another branch has another app and other rulings, so a text cleared there is not cleared here. */
export const versionOf = (text, branch) => `V-${mark(`${branch}\n${even(text)}`).slice(0, 8)}`
/** A text as it is saved, its branch on the first line. */
export const copyOf = (text, branch) => `Build: ${branch}\n${text}`
/** Such a copy read back: { branch, text, v }, `v` worked out anew from what stands there now; null where it is none. */
export const readCopy = (copy) => { const m = /^\uFEFF?Build: (\S+)[ \t]*(?:\r?\n([^]*))?$/.exec(String(copy ?? '')); return m && { branch: m[1], text: m[2] ?? '', v: versionOf(m[2] ?? '', m[1]) } }
/** What a text is on this branch: { text, v }; or { wrong }, where its first line says that it is for another. */
export function onBranch(raw, branch) {
  const copy = readCopy(raw)
  return copy && copy.branch !== branch ? { wrong: `Its text is for ${copy.branch}, and this folder is on ${branch}: another branch has another app and other rulings` } : { text: copy?.text ?? raw, v: copy?.v ?? versionOf(raw, branch) }
}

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
    parts.push({ name: `U${parts.length + 1}`, title: cut(title.replace(/[*`]/g, '') || text.split('\n')[0], 90) + (n ? ` (${n + 1})` : ''), text, mark: mark(squeeze(`${title}\n${text}`)).slice(0, 12), ids: [...new Set(idsIn(text))] })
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
    // the line that names the build belongs to the first part: it is no part of its own
    if (!parts.length && !over.length && !now.lines.length && readCopy(l)) { over.push(l); continue }
    const h = fenced ? null : HEAD.exec(l), c = fenced || h ? null : CASE.exec(l)
    if (h || c) { end(); now = { title: h ? h[2] : `${c[1]}. ${c[2]}`, lines: [] } }
    now.lines.push(l)
  }
  end()
  if (over.some((l) => !readCopy(l))) add(HEAD.exec(over.at(-1))?.[2] ?? '', over)
  return parts
}
/** Why a part whose words are the same is looked at again. */
export const RULED = 'its ruling changed'
/** What of a later version is to be looked at, against an earlier one: `look`, the parts that are new, changed or were held then, or whose rulings (`rules`, their mark) changed ({ i, why });
 *  `gone` and `moved`, by title. `held`, the marks of the parts held then. The parts moved are the fewest that explain the new order. */
export function changedSince(was, now, held = new Set()) {
  const places = new Map()
  was.forEach((p, i) => places.set(p.mark, [...(places.get(p.mark) ?? []), i]))
  const from = now.map((p) => places.get(p.mark)?.shift() ?? null), left = was.filter((_, i) => !from.includes(i)), look = []
  now.forEach((p, i) => {
    if (from[i] !== null) { if (held.has(p.mark)) look.push({ i, why: 'held then' }); else if (was[from[i]].rules !== p.rules) look.push({ i, why: RULED }); return }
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
/** Which rulings hang together: id → those that changed it or that it changed, each with whether a row says so itself. An archived one (`has` knows it not) stands for what took its place, however often that
 *  was replaced in its turn: so in every pair, and those are what it hangs together with. On 27 Dec the plan named D4590, and D4248's row alone said that D4590 had narrowed it: the ruling the plan missed. */
export function tiesOf(rows, has = () => true) {
  const by = changersOf(rows), ties = new Map(), tie = (a, b, own) => { if (a !== b) ties.set(a, (ties.get(a) ?? new Map()).set(b, own || ties.get(a)?.get(b) === true)) }
  const now = (d, been) => has(d) ? [d] : been.has(d) ? [] : (been.add(d), [...(by.get(d) ?? [])].flatMap((x) => now(x, been)))
  for (const [id, its] of by) for (const x of its) for (const y of now(x, new Set())) { tie(id, y, x === y); if (has(id)) tie(y, id, x === y) }
  return ties
}
/** So many rulings nearest by words are shown beside a part. One named with more than `MANY` ties owes a line for those a row itself names, for none if these alone are more (9 of 2,727); the others are listed. */
export const FOUND = 6, MANY = 10
/** What stands beside a part: { named, tied, many, found, lost }. `has(id)`, is there such a live row; `search(text)`, ids, the nearest first.
 *  A line is owed for each of `named` and `tied`, for none of the others. `lost`: named, and no live ruling; what took its place is among the `tied`. */
export function beside(part, { ties, has, search }) {
  const named = part.ids.filter(has), lost = part.ids.filter((d) => !has(d)), of = (d, all = true) => [...(ties.get(d) ?? [])].filter(([x, said]) => has(x) && (all || said)).map(([x]) => x)
  const its = named.map((id) => { const ties = of(id), own = ties.length > MANY ? of(id, false) : ties, owes = own.length > MANY ? [] : own; return { id, owes, ties: ties.filter((d) => !owes.includes(d)) } })
  const tied = [...new Set([...lost.flatMap((d) => of(d)), ...its.flatMap((x) => x.owes)])].filter((d) => !named.includes(d)), many = its.flatMap(({ id, ties }) => ties.length ? [{ id, ties }] : [])
  return { named, tied, many, found: search(readCopy(part.text)?.text ?? part.text).filter((d) => !named.includes(d) && !tied.includes(d)).slice(0, FOUND), lost }
}
/** Of a ruling's row, what it means and what changed it: his words and where it lives are left to the command that prints the row. */
export const meaning = (row) => { const c = String(row).split(' | '); return (c.length > 4 ? c.slice(3, -1).join(' | ') : c.slice(3).join(' | ') || String(row)).trim() }

/** What the rulings beside a part rule, in one mark: of each it names or is tied to, `bodies(d)`, what every row of that number means and whether it is on this build, letter for letter; of one that is archived or
 *  not known, that; of one with too many ties to show, their numbers. Nothing is taken out for being only dress: of 253 rulings that changed on main in 16 days, none changed by a bold mark alone. */
export const ruledBy = ({ named, tied, many, lost }, { bodies, dead }) => mark([
  ...[...named, ...tied].sort().map((d) => `${d} ${bodies(d).sort().join('\n')}`), ...many.map((x) => `${x.id} ${[...x.ties].sort()}`), ...lost.map((d) => `${d} ${dead(d) ? 'archived' : 'not known'}`),
].join('\n')).slice(0, 12)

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
/** Those, and the orders it is told to do, by the program's own sentence wherever it stands. */
export const givenIn = (text) => [...edgesIn(text), ...(text.includes(DO) ? [...text.matchAll(/(C-[0-9a-f]{8})\.md: read it whole and do it/g)].map((m) => `${m[1]} told`) : [])]
/** The orders of which both ends were seen, in the order the reading was finished. */
export const wholeOf = (edges) => {
  const done = []
  edges.forEach((e, n) => { const o = e.split(' ')[0]; if (!done.includes(o) && ['first', 'last'].every((x) => edges.slice(0, n + 1).includes(`${o} ${x}`))) done.push(o) })
  return done
}
const list = (xs) => xs.length ? xs.join(', ') : 'none', MARK = '\u0000', markOf = (text) => `C-${mark(text).slice(0, 8)}`
/** Is this still the order of that mark, letter for letter? */
export const orderIs = (its, text) => text !== null && markOf(text.replaceAll(its, MARK)) === its
/** The checker's whole order: { mark, text, owed }, `owed` the rulings each part owes a line for. `files`: { v, name, copy, first, of, parts:
 *  [{ i, title, text, why, beside }], base, gone, moved, before }: a part's number is its place in the file, behind the files before it (`first`).
 *  Of a ruling: `rule(id)`, its rule in a line; `mean(id)`, all it means; `by(id)`, what changed it; `dead(id)`, its row where it is archived; `where(id)`,
 *  on which branch its row stands, in words, where that is none of this build's. */
export function checkOrder({ files, script, rule, mean, by, dead, where = () => '' }) {
  const cmd = `node "${script}"`, shown = new Set(), owed = {}
  const ruling = (d, how) => shown.has(d) ? [] : (shown.add(d), [`#### ${d} (${how})`, ...(where(d) ? [`${where(d)}.`] : []), ...(by(d).length ? [`Changed by ${by(d).map((x) => where(x) ? `${x} (${where(x)})` : x).join(', ')}.`] : []), mean(d), ''])
  const partOf = (f, p) => {
    const u = `U${f.first + p.i + 1}`, b = p.beside, owes = [...b.named, ...b.tied], to = (d) => [...b.named, ...b.lost].filter((n) => by(n).includes(d) || by(d).includes(n)), old = b.lost.filter(dead), none = b.lost.filter((d) => !dead(d))
    if (owes.length) owed[u] = owes
    return [
      `### ${u}${p.why ? ` (${p.why})` : ''}: ${p.title}`, `<<< ${u} begins`, p.text, `>>> ${u} ends`, '',
      owes.length ? `**${u} owes a line for each of: ${owes.join(', ')}.** Named: ${list(b.named)}. Tied to those: ${list(b.tied)}.` : `${u} names no ruling: it owes no line.`,
      ...(old.length ? [`Named, but archived, so not in force: ${old.join(', ')}.`] : []), ...(none.length ? [`Named, but no ruling of that number is known here: ${none.join(', ')}.`] : []),
      ...b.many.map((x) => `${x.id} hangs together with ${x.ties.length} others, no line owed: ${x.ties.join(', ')}.`),
      ...(b.found.length ? [`Nearest by words, no line owed: ${b.found.join(', ')}.`, ...b.found.filter((d) => !shown.has(d) && !shown.has(`${d}?`)).map((d) => (shown.add(`${d}?`), `- ${d}: ${rule(d)}${where(d) ? ` ${where(d)}` : ''}`))] : []), '',
      ...b.named.flatMap((d) => ruling(d, 'named')), ...b.tied.flatMap((d) => ruling(d, to(d).length ? `tied to ${list(to(d))}` : 'tied by way of an archived one')),
    ]
  }
  const fileOf = (f) => [
    `## ${f.name}, version ${f.v}`, `The whole file, as whoever starts on it will read it: ${f.copy}`,
    ...(f.base ? [`An earlier version, ${f.base.v}, was gone through whole${f.base.copy ? ` (${f.base.copy})` : ''}. Here stand only the parts that are new, changed or were held since. Read the whole file first: a changed setup or short form may alter what an unchanged part should expect, and such a part is yours to speak of too, by its place in the file (U${f.first + 1} is its first part, U${f.first + f.of} its last).`]
      : f.parts.length < f.of ? ['Its other parts are with another helper. Read them in the file for the state they set; no line is owed for them.'] : []),
    ...(f.parts.some((p) => p.why === RULED) ? [`A part marked "${RULED}" was cleared under a ruling that has changed since: hold it against the rulings as they stand here.`] : []),
    ...(f.gone.length ? [`Taken away since, so ask what rested on it: ${f.gone.map((t) => `"${t}"`).join(', ')}.`] : []), ...(f.moved.length ? [`Moved since, so ask what now stands before it: ${f.moved.map((t) => `"${t}"`).join(', ')}.`] : []),
    ...(f.before.length ? ['What was held before, for you to look for; it binds you to nothing:', ...f.before.map((t) => `- ${t}`)] : []), '',
    ...f.parts.flatMap((p) => partOf(f, p)),
  ]
  const body = files.flatMap(fileOf), marks = files.map((f) => f.v)
  const text = [
    `# ${FIRST} (${MARK})`, '',
    'By his rule (D4643) no walker starts on an order, and no risky build on a plan, until a helper that did not write it has cleared that very version against his rulings. **You are that helper.** What it expects are claims, not findings: such orders have sent correct behaviour back to him as faults. Change nothing, start nobody. Thinking level high.', '',
    'For each part, in this order:',
    '1. **The presses, before what is expected.** Write down what stands just before each read or press: who is signed in, which squadron is picked, what he changed or undid on another squadron and has not put back, which window is open with what typed in it, and what this press itself takes back or closes. Earlier steps, the world and the short forms count.',
    '2. **Each ruling beside the part, named and tied alike.** Read its rule to the full stop: what does it make the screen show in that state? A ruling that narrows another leaves the rest of the other standing.',
    '3. **Its conditions.** Where a rule says only, when, unless, once or "that would", name the step, or the ruling\'s words, that make it true here. A condition neither shows is not met by a likely guess: that is PRESS.',
    '4. **Only then the expected answer:** compare, word for word where the screen\'s words are given.',
    `5. Search once yourself (\`${cmd} near "<words>"\`) for a ruling nobody named. A ruling's whole row, his own words with it: \`${cmd} row D<n>\`.`, '',
    'Where a source the order names and a ruling differ, the ruling wins. An order that sends its walker to another file for a scenario or an expected answer: HOLDS.', '',
    '**Marked NOT ON THIS BUILD:** he ruled it, but the app this file is for is not built to it. What a walk expects of the app is never wrong for going against it: `APART`, saying where it stands. Where the part itself names it for an expected answer: `PRESS`, to be seen in this build. A plan that builds against it: `BREAKS`, as with any ruling.', '',
    'This order is long: read it page by page to its last line, for your word counts only if your own log shows both ends of it. Each ruling stands once, under the first part it is beside.', '',
    '**Your report:** a line for each expected answer, by part and step, and at least one for every named and tied ruling of the part:',
    '`U3 AGREES D100 "<six or more of the ruling\'s words>": step 7`', '`U3 BREAKS D100 "<its words>": step 4 should read …`', '`U3 PRESS D100 "<the condition\'s words>": step 5, press … and see whether …`', '`U3 APART D100: <what it rules, and why no answer here rests on it>`',
    'Then for each file, alone on its line, `CLEARS V-…` or `HOLDS V-…: <what must change or be pressed>`. One BREAKS or PRESS makes it HOLDS. CLEARS has no conditions. Taste holds nothing.', '',
    ...body,
    '## Now your report', `The lines, as said at the top: ${Object.keys(owed).length ? Object.entries(owed).map(([u, ds]) => `${u}: ${ds.join(', ')}`).join('; ') : 'none is owed'}. A program reads them: an exact copy of a ruling's words behind AGREES and BREAKS, an ellipsis where you leave some out.`,
    'Then one of the two for each file, alone on its line, exactly so:', ...marks.flatMap((v) => [`    CLEARS ${v}`, `    HOLDS ${v}: <what must change or be pressed>`]),
    'And as the very last line `FINDS: none`: that form is for faults of the app itself, and what you hold an order for is none. If you did come upon one, a FIND line for it instead.', '',
    `${LAST} (${MARK})`, '',
  ].join('\n')
  const its = markOf(text)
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
/** A text as it reads: the marks for bold and code, and one before a quotation mark, gone; one space where its table has a line, or several. Every other sign stands. */
const reads = (t) => String(t).replace(/[*`\\]/g, '').replace(/…|\.{3,}/g, ' … ').replace(/[\s|]+/g, ' ').trim()
export const SIX = 6
/** Do these words stand in one of these rows, sign for sign, capitals aside? An ellipsis parts them; every piece must stand in the same row, cut between two words and never just behind the sign of a figure. */
export function quoteStands(rows, quote) {
  const low = (t) => reads(t).toLowerCase(), pieces = low(quote).split('…').map((p) => p.trim()).filter(count)
  const cutWell = (p) => (rest, i, all) => i > 0 && !count(/\S*$/.exec(all[i - 1])[0] + /^\S*/.exec(rest)[0]) && !(/^\p{N}/u.test(p) && /[^\p{L}\p{N}\s]\s*$/u.test(all[i - 1]))
  return count(quote) >= SIX && pieces.length > 0 && rows.some((r) => pieces.every((p) => low(r).split(p).some(cutWell(p))))
}
const CITED = /^\s*(?:(?:[-*•]|\d+[.)])\s+)*>/, bare = (l) => reads(l).replace(/^(?:(?:[-•+]|\d+[.)])\s+)*/, '')
const LINE = /^U(\d+)\b(.{0,40}?)\b(AGREES|BREAKS|PRESS|APART)\b\s*(.*)$/, IDS = /^(D\d+(?:(?:,\s*and\s+|,\s*|\s+and\s+)D\d+)*)\s*(.*)$/, WORD = /^(CLEARS|HOLDS) (V-[0-9A-Fa-f]{8})\b(.*)$/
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
/** A report held against the order it does: `words`, what it comes to for each file ({ v, says, why, held, lacks }), and `problems`, all that is to
 *  be put right. One BREAKS or PRESS makes a CLEARS a HOLDS. `held`, the parts it holds; `lacks`, what is wrong for that file alone.
 *  `stands(id, quote)`, do these words stand in that ruling? An objection to a part, or under a mark, that is none of its order's holds every file of it. */
export function judged({ said, order, stands }) {
  const fileOf = (l) => order.files.find((f) => l.n > f.first && l.n <= f.first + f.of), holds = (l) => l.says === 'BREAKS' || l.says === 'PRESS'
  const odd = said.words.filter(({ v }) => !order.files.some((f) => f.v === v)), stray = [...said.lines.filter((l) => !fileOf(l)), ...odd.flatMap((x) => x.says === 'HOLDS' ? [{ says: 'BREAKS', raw: `HOLDS ${x.v}: ${x.why}` }] : [])], problems = [...new Set(stray.flatMap((l) => l.u ?? []))].map((u) => `${u}: no part of your order has that number`)
  for (const { v } of odd) problems.push(`"${v}": no file of your order has that mark; copy it from the order`)
  const wrong = ({ u, says, id, tail }) => {
    if (id === null) return null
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
    return [{ v: f.v, says, why: says === 'HOLDS' ? cut([word?.says === 'HOLDS' ? word.why : '', ...hold.map((l) => l.raw)].filter(Boolean).join(' | '), 900) : '', held: [...new Set(hold.filter((l) => !stray.includes(l)).map((l) => l.n - f.first - 1))], lacks }]
  })
  return { words, problems }
}
/** The words a report is sent back with, once. The app may hand over only the head of a very long refusal. */
export const sendBack = (problems) => `PLAN GATE (his D4643): your report is not delivered yet. What it lacks:\n${problems.slice(0, 40).map((p) => `  ${cut(p, 220)}`).join('\n')}${problems.length > 40 ? `\n  and ${problems.length - 40} more` : ''}\n` +
  'Look again at what is named here, do not only add the words. Then send the whole report again, every line of it: what is not in it is not read. It goes through the next time whatever it holds, but a file whose lines still lack something stays unchecked.'

/** The words a report is sent back with when nothing of it could be written down: once it says so itself, it goes. */
export const NOT_KEPT = 'PLAN GATE (his D4643): your word could not be written down, so it counts for nothing. Send the whole report again with this as its first line, and it goes through: "NOT KEPT: the plan check could not write this down, so what it speaks of is NOT CHECKED."'
export const saysNotKept = (message) => /\bNOT KEPT\b/.test(message)

/* ---------- where a version stands ---------- */
// The store keeps what was seen ({ seen, file, copy, parts }), ordered ({ order, files, owed }) and said ({ says, v, agent, order, run, held, lacks }),
// never what that amounts to: it is worked out anew each time, by which line came first.
const partsIn = (order, v) => order?.files.find((f) => f.v === v)
/** What was said of a version, in order, each with why it does not count (`no`), and what it spoke of: `given`, the parts its order held; `cover`,
 *  those and the ones that order had left standing since an earlier version. Missing proof is no proof: with no log a word does not count. */
function saidOf(lines, v) {
  const orders = new Map(lines.filter((l) => l.order && l.files).map((l) => [l.order, l])), at = new Set(lines.filter((l) => l.seen === v).map((l) => l.file))
  const its = new Set(lines.filter((l) => l.seen && at.has(l.file)).flatMap((l) => [l.file, l.copy?.toLowerCase()])), said = lines.filter((l) => l.says && l.v === v), torn = lines.findLastIndex((l) => l.torn)
  const never = (l) => !l.run ? null : l.run.fork ? 'it is a copy of the chat itself'
    : !orders.has(l.run.order) ? 'its first instruction did not begin with the checker\'s sentence, so it may have made the file'
      : said.some((x) => x.agent === l.agent && x.run?.wrote.some((p) => its.has(p) || its.has(p.toLowerCase()))) ? 'it wrote the file itself' : null
  const why = (l) => l.says === 'CLEARS' && lines.indexOf(l) < torn ? 'a line written down after it is torn, and may have been an objection: have it checked again'
    : !l.run ? 'its own log could not be read, and missing proof is no proof'
      : never(l) ?? (!partsIn(orders.get(l.order), v) ? 'its log does not show the first and the last line of a checker\'s order for this version'
        : l.lacks?.length ? `its report lacked something still: ${cut(l.lacks.join('; '), 300)}` : null)
  return said.map((l) => { const f = partsIn(orders.get(l.order), v); return { ...l, no: why(l), never: never(l), rules: f?.rules, given: f?.given ?? [], cover: [...(f?.given ?? []), ...(f?.skip ?? [])] } })
}
const KNOWN = new WeakMap()
/** What was said of every version, and that as the page check's lines: worked out once for one reading of the store, or `score` would take minutes. */
function allOf(lines) {
  if (KNOWN.has(lines)) return KNOWN.get(lines)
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
  const page = [...lines.filter((l) => l.seen).map((l) => ({ want: l.seen, of: [l.file], paths: [], ids: [] })), ...all.map((l) => ({ says: l.says, mark: l.v, agent: l.agent, why: l.why, order: l.order, never: l.never, ...(l.stays ? { no: l.stays } : {}) }))]
  KNOWN.set(lines, { all, page })
  return { all, page }
}
/** Where a version stands: `cleared`, by a helper for every part and held by none; `by`, those who cleared it or some of it; `standing`, those who
 *  hold it, each by its last word (`never`, why no CLEARS of that helper could take it back); `earlier`, what was held of the file's other versions; `uncounted`, the CLEARS that do not count; `left`, the
 *  parts nobody has cleared; `unread`, those of which no helper that counts has spoken; `holds`, every objection not taken back; `ruled`, the
 *  parts cleared under rulings that have changed since. `rules`, the mark of the rulings beside each part as they are now, or else as `check` last saw them: a word
 *  on a part is for the rulings its order showed. The rule is the page check's own (`clearance`): an objection holds, whoever makes it, and only its own helper takes it back, by clearing the parts it held. */
export function standsOf(lines, v, rules = null) {
  const { all, page } = allOf(lines), its = all.filter((l) => l.v === v), clears = its.filter((l) => l.says === 'CLEARS' && !l.no), seen = lines.findLast((l) => l.seen === v)
  // a version nobody was asked about is known to no line yet
  const places = seen?.parts.map((_, i) => i) ?? [], c = seen ? clearance(page, { want: v }) : { standing: [], earlier: [], uncounted: [] }
  const same = (l, i) => l.rules?.[i] === (rules ? rules[i] : seen.parts[i][2]), fresh = (l, i) => l.cover.includes(i) && same(l, i)
  const left = places.filter((i) => !clears.some((l) => fresh(l, i))), unread = places.filter((i) => !its.some((l) => !l.no && l.given.includes(i) && same(l, i)))
  const ruled = left.filter((i) => clears.some((l) => l.cover.includes(i))).map((i) => ({ i, title: seen.parts[i][1] }))
  return { cleared: places.length > 0 && !left.length && !c.standing.length, by: [...new Set(clears.filter((l) => places.some((i) => fresh(l, i))).map((l) => l.agent))], ruled, standing: c.standing, earlier: c.earlier, uncounted: c.uncounted, left, unread, holds: [...(its[0]?.open.values() ?? [])].flat() }
}
/** What a new version of a file is compared with: { v, copy, parts, held }, the newest other version of the same file, for the same build, of which helpers that count
 *  spoke part by part, all of it; `held`, the marks of the parts held then or in any version since. Null: the whole file is read, as it is where an
 *  objection stands that no line ties to a part: which one it means, its words alone say. */
export function baseOf(lines, v, file, build = null) {
  const seen = lines.filter((l) => l.seen && l.file === file && (l.build ?? null) === build), versions = [...new Set(seen.map((l) => l.seen).reverse())].filter((x) => x !== v), held = new Set()
  for (const x of versions) {
    const { unread, holds } = standsOf(lines, x), { parts, copy } = seen.findLast((l) => l.seen === x)
    if (holds.some((h) => !h.held?.length)) return null
    for (const h of holds) for (const i of h.held) if (parts[i]) held.add(parts[i][0])
    if (parts.length && !unread.length) return { v: x, copy, parts: parts.map(([m, title, rules]) => ({ mark: m, title, rules })), held }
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
/** What a start says on its first line that it is, where it is no walk; or null. */
export const notAWalk = (text) => { const m = /^\s*Not a walk:[ \t]*(\S[^\n]*)/.exec(String(text ?? '')); return m && cut(m[1], 160) }
/** All the words a cloud task gives its helper, wherever its order keeps them. */
export function cloudWords(body) {
  const out = [], walk = (x, key = '') => { if (typeof x === 'string') { if (/^(?:content|text)$|prompt/i.test(key) && x.trim()) out.push(x) } else if (Array.isArray(x)) x.forEach((y) => walk(y, key)); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, k) }
  walk(body)
  return out.join('\n')
}

/* ---------- a large change of code ---------- */
// No list says which code matters (D4643, his "yes, every app change over 40 lines"): one stood here for a day, and seven of the 22 harmful merges
// it was tried on passed by files nobody had put on it.
const TESTS = /\.(?:test|suite|spec)\.|(?:^|\/)(?:_fake|test-setup)\.|testkit\.|\/(?:testing|test-support|[\w-]*fixtures)\//
const NOT = /\.held\.yml$|\.(?:css|md|html|txt|jsonl?|ndjson|png)$|^raptor-port\/scripts\/handpass\//, CODE = /^raptor-port\/src\/.*\.[jt]sx?$|^raptor-port\/scripts\/|^\.claude\/hooks\/|^\.github\//
/** Code that stands beside those folders: the page the app starts from, and what builds it. */
export const ALONE = ['raptor-port/index.html', 'raptor-port/vite.config.ts']
/** Is this file, by its path from the project's root, code whose lines count: the app's, the scripts' and guards', the workflows', the settings? Not
 *  tests and what only tests use, nor style sheets, documents, data, a workflow's held copy (one change, twice), or the scripts of one walk. */
export const isCode = (rel) => ALONE.includes(rel) || /^\.claude\/settings[^/]*\.json$/.test(rel) || (CODE.test(rel) && !NOT.test(rel) && !TESTS.test(rel))
/** So many uncovered lines go live unasked: what counts as a small fix (the agent's number, told to him). */
export const SMALL = 40
const PATH = /^(?:raptor-port|\.claude|\.github)\/(?:(?!\.\.?\/)[\w@.-]+\/)*[\w@.-]*\w\.\w+$/
const LISTS = /^[\s>#*_`-]*Files it changes[*_`]*:/, POINT = /^[\s>]*(?:[-*+•]|\d+[.)])\s+/, COMMA = /[,;][\s`*_]*$/
const cells = (l) => l.replace(POINT, '').replace(/^[\s>]+/, '').split(/[\s,;]+/).map((x) => x.replace(/^[`*_]+|[`*_.]+$/g, '')).filter(Boolean)
/** The list that begins on that line, wrapped or in points over the next ones, up to a point that stands beside that line, itself a point: where one of these seems to belong to it, it is read, and its words are
 *  said to be odd, rather than left out without a word. */
function listAt(lines, at) {
  const its = cells(lines[at].replace(LISTS, '')), dent = (l) => /^[\s>]*/.exec(l)[0].length, top = POINT.test(lines[at]) ? dent(lines[at]) : -1
  let comma = COMMA.test(lines[at]), gap = false, points = false, deep = 0
  for (const l of lines.slice(at + 1)) {
    if (FENCE.test(l.replace(/^[\s>]+/, ''))) continue
    const own = cells(l), point = POINT.test(l), path = /\//.test(own[0] ?? '')
    if (!own.length) { gap = true; continue }
    if ((point && points && dent(l) <= top && top < deep) || !(!its.length ? point || path : gap ? path && (comma || (point && points)) : comma || path || (point && points) || /^[\s>]*[,;]/.test(l))) break
    its.push(...own); comma = COMMA.test(l); if (point && !points) { points = true; deep = dent(l) } gap = false
  }
  return its
}
/** What a build plan names on its line "Files it changes:": { files, odd }, or null where it names nothing there. `files`, those of code, each by its whole path from
 *  the project's root; `odd`, what on that line is no such path, a folder among it: nobody can have read what will come into one. */
export function filesNamed(text) {
  const lines = even(text).split('\n'), its = lines.flatMap((l, i) => LISTS.test(l) ? [listAt(lines, i)] : []).find((x) => x.length)
  if (!its) return null
  const all = [...new Set(its)]
  return { files: all.filter((x) => PATH.test(x) && isCode(x)), odd: all.filter((x) => !PATH.test(x)) }
}
/** Does this text call itself a build's plan, by its first heading or by such a line, and name no file of code? */
export const namesNone = (text) => !filesNamed(text)?.files.length && (/\bbuild plan\b/i.test(/^#{1,6}\s.*$/m.exec(even(text))?.[0] ?? '') || even(text).split('\n').some((l) => LISTS.test(l)))
/** The slip of a cleared plan is the plan itself, as it was cleared, under who cleared it and how many lines of its files were written by then (`wrote`; null where nobody could count them). */
export const slipOf = ({ copy, v, by, wrote }) => `Cleared: ${v} by helper ${by}, ${wrote === null ? '' : `${wrote} `}lines of its files written before${wrote === null ? ': not counted' : ''}\n${copy}`
/** His word's: the commit he was asked about, each file no plan covered there with git's own mark of what stood in it, or "deleted", and the line he answered. */
export const wordSlip = ({ commit, lines, files, ask }) => `On his word "${HIS_WORDS}": ${commit}, ${lines} lines in these files, exactly as they stood there:\n${files.join('\n')}\nHe was asked: ${ask}\n`
/** A slip read: { v, by, wrote, files, text } of a plan, { commit, files } of his word, each file behind its mark, or { files: [], no }, why it covers nothing. */
export function readSlip(slip) {
  const text = even(slip), his = /^On his word "start it unchecked": ([0-9a-f]{40}), \d+ lines[^\n]*\n([^]*)\nHe was asked: /.exec(text), plan = /^Cleared: (V-[0-9a-f]{8}) by helper (\S+), (?:(\d+) )?lines [^\n]*\n([^]*)$/.exec(text), copy = plan && readCopy(plan[4])
  if (his) return { commit: his[1], files: his[2].split('\n') }
  return copy?.v !== undefined && copy.v === plan[1] ? { v: copy.v, by: plan[2], wrote: plan[3] ? +plan[3] : null, files: filesNamed(copy.text)?.files ?? [], text: plan[4] } : { files: [], no: 'its text is not the one that was cleared' }
}
/** Whether a plan was cleared before the code, or after how much of it. */
export const when = (wrote) => wrote === null ? 'cleared, whether before the code or after it nobody could count' : wrote ? `cleared after ${wrote.toLocaleString('en')} lines of its files were written` : 'cleared before the code'
/** What is said of a cleared plan with what it covers. */
export const planLine = (s) => `${s.path} (by helper ${s.by.slice(0, 7)}), for ${s.files.join(', ') || 'no file'}: ${s.lines ? `${s.lines.toLocaleString('en')} lines, ${when(s.wrote)}` : 'no line yet'}.`
/** For the brief of whoever reads the finished work. */
export const holdLine = (plan) => `For the reader's brief: Hold the finished work against ${plan}: what it does that the plan does not say, and what the plan says that it does not do.`
/** What a chat is told of a branch past that, and what GitHub says of it: `r`, what `count` gives; `calm`, what became of the work. */
export const toldOf = (r, calm = 'Nothing was refused or lost.') => {
  const open = r.files.filter((f) => f.left).map((f) => f.file.replace(/^raptor-port\/(?:src\/)?/, '') + (f.why ? ': git counts no lines in it' : ''))
  return `PLAN GATE (D4643): NOT CHECKED. This branch brings ${r.open.toLocaleString('en')} lines of code (${open.slice(0, 8).join(', ')}${open.length > 8 ? ` and ${open.length - 8} files more` : ''}) under no cleared plan. ${calm} Before building further: the plan in one file, with the line "Files it changes:" and each file's whole path behind it, then plan-gate.mjs check <plan>, its second reader, build <plan>, and commit the slip it writes. Until then your report says NOT CHECKED, and GitHub's docs-guard keeps it out of main.`
}
/* ---------- his own words, and what a refusal says ---------- */
export const HIS_WORDS = 'start it unchecked'
const onlyWords = (t) => /^[\s"'“”‘’«»*_.,!]*start\s+it\s+unchecked[\s"'“”‘’«»*_.,!]*$/i.test(String(t).normalize('NFKC'))
const clock = (at) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(',', '')
/** The one line for him: what is unchecked, as of when, and what he types to let it by. A refusal keeps it with what it stands for ({ ask, for }). */
export const askWalk = (name, held, now) => `${held ? 'Held by a checker' : 'Unchecked'}: the walk order ${name}, as of ${clock(now)}. To start it all the same, type: ${HIS_WORDS}`
export const askBuild = (lines, branch, now) => `Unchecked: ${lines.toLocaleString('en')} lines of code on ${branch}, counted ${clock(now)}. To let them go live, type: ${HIS_WORDS}`
const bareWords = (t) => squeeze(String(t).replace(/[*_`>]/g, ''))
/** What he let by: [{ at, line }]. His whole message says so, within the day, and the last place where the chat's message before it (`before`) holds these words is what he was asked: it lets by
 *  what a line stands for that a refusal of this chat had kept and that ends just there. Any other line there, another chat's or one worded anew, lets nothing by, nor does one that stood for two things. */
export function letBy(typed, lines, session, now) {
  const asks = lines.filter((l) => l.ask && l.session === session), one = (l) => asks.every((x) => bareWords(x.ask) !== bareWords(l.ask) || x.for === l.for)
  return (typed ?? []).filter((h) => now - h.at < 24 * 3600e3 && onlyWords(h.text)).flatMap((h) => {
    const said = bareWords(h.before), last = [...said.matchAll(/start it unchecked/gi)].at(-1), asked = last ? said.slice(0, last.index) + last[0] : ''
    return asks.filter((l) => l.at <= h.at && asked.endsWith(bareWords(l.ask)) && one(l)).map((line) => ({ at: h.at, line }))
  })
}
const CMD = 'node raptor-port/scripts/plan-gate.mjs'
/** How he is asked, the lines for him last. */
export const askHim = (asks) => [`If no helper can be had, ask him: your message to him holds what follows, word for word. Only his own message "${HIS_WORDS}", and nothing else, right behind yours lets by what it names, for a day; it is kept as NOT CHECKED. One such line a message: of several, his word answers the last alone, and none if these words stand once more behind it. In an unattended run it waits, and the run goes on with the rest.`, ...asks.map((a) => `  ${a}`)]
/** To a start that does not say what it is. */
export const UNSAID = `PLAN GATE (his D4643): not started. Its first line must say what it is. A read, a build, a drawing: \`Not a walk: <what it is>\`, and send it again. If somebody presses the app and reports what it does, it is a walk: \`${CMD} check <file>\`, then \`state <file>\` prints its start.`
/** A walker's start that does not go: `why`, what stands of its order's version (`state`, lines), and the lines for him, where his word could let it by. */
export const notStarted = (why, state = [], asks = []) => [
  `PLAN GATE (his D4643): not started. ${why}.`, ...state,
  'No walker starts on an order until a fresh helper that did not write it has cleared that very version against his rulings. So:',
  '  1. One file holds the whole order: the world, the short forms, every scenario and what it expects. It sends its walker to no other file for those.',
  `  2. ${CMD} check <file...> writes the checker's order and prints the words that start the checker.`,
  `  3. Cleared: ${CMD} state <file> prints the walker's start, for a helper here, for a cloud task and for Astra. Start it with exactly those words: the commit, a port or a folder ride along as "Run facts: name=value".`,
  ...(asks.length ? askHim(asks) : []),
].join('\n')
