// [PLAN-GATE], his D4643: no walker starts on an order that no fresh helper has held against his rulings.
// The rules (plan-gate-lib.mjs) by themselves, then the commands and the hand-back (plan-gate.mjs) in a pretend PC (world.mjs): a chat, its
// helpers' logs, and what they hand back. The rulings are the real ones that three wrong answers of 27 Dec 26 went against, cut short.
// Run: node --test raptor-port/scripts/plan-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, truncateSync, utimesSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as P from './plan-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'
import { handed, run } from './plan-gate.mjs'
import { MIN, SESSION } from './ask-gate-fixtures/world.mjs'
import { PERMS, PLAN, ROWS, back, clears, ends, go, linesFor, many, orderFile, planWorld, projectOf, startOf, works } from './ask-gate-fixtures/plan.mjs'

/* ---------- a plan, and the rulings beside it ---------- */
const rowsOf = Object.entries(ROWS).map(([id, body]) => ({ id, body })), ties = P.tiesOf(rowsOf), has = (d) => Object.hasOwn(ROWS, d)
const beside = (part, more = {}) => P.beside(part, { ties, has, search: () => ['D3442', 'D4590'], ...more })

test('a plan is cut at its headings and its numbered scenarios; what stands under "Progress" is a part like any other', () => {
  assert.deepEqual(P.partsOf(PLAN).map((p) => `${p.name} ${p.title}`), ['U1 Walk order W1', 'U2 The world', 'U3 11. A new change ends Redo there · Saber', 'U4 15. Typed words in the way · Saber'])
  assert.deepEqual(P.partsOf('# A\nfirst\n## Progress\nstep 3 should read "Nothing to redo."\n## B\nlast').map((p) => p.title), ['A', 'Progress', 'B'])
})
test('every word of a plan stands in a part: a heading with nothing under it goes with what follows, or stands by itself at the end', () => {
  const one = P.partsOf('# A\nx\n## Not built\n### 1\ny'), two = P.partsOf('# A\nx\n## Your scenarios\n### 1\ny')
  assert.equal(one.length, 2); assert.match(one[1].text, /Not built/); assert.notEqual(one[1].mark, two[1].mark); assert.equal(one[0].mark, two[0].mark)
  assert.deepEqual(P.partsOf('# A\nx\n## The end').map((p) => p.title), ['A', 'The end'])
  assert.deepEqual(P.partsOf('---\n\n---'), [])
})
test('beside a part: what it names, what hangs together with that, the nearest by words; an archived one it names is said to be so', () => {
  const [, , eleven, fifteen] = P.partsOf(PLAN)
  assert.deepEqual(beside(eleven), { named: ['D4590'], tied: ['D4248'], many: [], found: ['D3442'], lost: [] })
  assert.deepEqual(beside(fifteen).tied, ['D3442'])
  assert.deepEqual(beside({ ids: ['D1', 'D4590'], text: '' }).lost, ['D1'])
  // a branch's name says nothing of what the part is about
  const asked = []; beside({ ids: [], text: 'Build: claude/the-bell\n# The arrow\nBuild: a wall' }, { search: (t) => (asked.push(t), []) }); assert.deepEqual(asked, ['# The arrow\nBuild: a wall'])
})
test('a ruling of one digit is named like any other, and owed; a part\'s own number is none', () => {
  const [p] = P.partsOf('# Earned leave\nEXPECTED (D1): the bar on every event. See D0x and U2.'); assert.deepEqual(p.ids, ['D1']); assert.deepEqual(P.beside(p, { ties: P.tiesOf([{ id: 'D4497', body: 'Narrows D1.' }]), has: (d) => ['D1', 'D4497'].includes(d), search: () => [] }).tied, ['D4497'])
})
test('a ruling with more than ten ties lists them and owes a line for none; one tied by way of another is still owed', () => {
  const hub = Array.from({ length: 11 }, (_, i) => `D${900 + i}`), all = new Set(['D50', 'D51', ...hub]), t = P.tiesOf([...hub.map((id) => ({ id, body: 'Narrows D50.' })), { id: 'D51', body: 'Narrows D900.' }])
  const b = P.beside({ ids: ['D50', 'D51'], text: '' }, { ties: t, has: (d) => all.has(d), search: () => [] })
  assert.deepEqual(b.many, [{ id: 'D50', ties: hub }]); assert.deepEqual(b.tied, ['D900'])
  // past ten only by way of archived ones: those a row names are owed still, the others listed
  const old = P.tiesOf([{ id: 'D60', body: 'NARROWED BY D61, D62.' }, ...hub.map((id) => ({ id, body: 'Restates D61.' }))], (d) => d !== 'D61'), few = P.beside({ ids: ['D60'], text: '' }, { ties: old, has: (d) => d !== 'D61', search: () => [] }); assert.deepEqual([few.tied, few.many], [['D62'], [{ id: 'D60', ties: hub }]])
})

test('the rulings beside a part in one mark, letter for letter: a sign, a space, a capital, a citation, coming to this build, another row of that number; not the order they stand in', () => {
  const of = (...bodies) => P.ruledBy({ named: ['D50'], tied: [], lost: [], many: [] }, { bodies: () => bodies, dead: () => null }), was = of('Waits 1.5 seconds at GMT + 8.')
  assert.equal(of('Waits 1.5 seconds at GMT + 8.'), was); assert.equal(of('a', 'b'), of('b', 'a'))
  for (const other of [['Waits 15 seconds at GMT + 8.'], ['Waits 1.5 seconds at GMT - 8.'], ['Waits 1.5 seconds at GMT +8.'], ['waits 1.5 seconds at GMT + 8.'], ['Waits 1.5 seconds at GMT + 8 [D3380].'], ['not here Waits 1.5 seconds at GMT + 8.'], ['Waits 1.5 seconds at GMT + 8.', 'b'], []]) assert.notEqual(of(...other), was, String(other))
  const hub = (...ties) => P.ruledBy({ named: [], tied: [], lost: [], many: [{ id: 'D50', ties }] }, { bodies: () => [], dead: () => null }); assert.notEqual(hub('D1', 'D2'), hub('D1', 'D2', 'D3')); assert.equal(hub('D2', 'D1'), hub('D1', 'D2'))
})

/* ---------- a version, and what changed since another ---------- */
test('a version is one text for one branch: only the ends of its lines are evened; a letter, a line joined to the next, another branch is another', () => {
  const v = P.versionOf(PLAN, 'b'); assert.match(v, /^V-[0-9a-f]{8}$/); assert.equal(P.versionOf('\uFEFF' + PLAN.replace(/\n/g, '\r\n') + '\n\n', 'b'), v)
  for (const t of [PLAN.replace('REST', 'Rest'), PLAN.replace('\n- EXPECTED', ' - EXPECTED'), PLAN.replace('a note', 'a  note')]) assert.notEqual(P.versionOf(t, 'b'), v); assert.notEqual(P.versionOf(PLAN, 'c'), v)
  const copy = P.copyOf(PLAN, 'b'); assert.equal(copy, `Build: b\n${PLAN}`); assert.deepEqual([P.readCopy(copy).branch, P.readCopy(copy).v], ['b', v]); assert.notEqual(P.readCopy(copy.replace('REST', 'TEST')).v, v); assert.equal(P.readCopy(PLAN), null)
})
const parts = (...ts) => ts.map((t) => ({ title: t.split(':')[0], mark: t }))
test('against an earlier version: new, changed and held parts are looked at; those taken away or moved are named', () => {
  const was = parts('a:1', 'b:1', 'c:1', 'd:1', 'e:1'), now = parts('a:1', 'd:1', 'b:2', 'c:1', 'f:1')
  assert.deepEqual(P.changedSince(was, now, new Set(['c:1'])), { look: [{ i: 2, why: 'changed' }, { i: 3, why: 'held then' }, { i: 4, why: 'new' }], gone: ['e'], moved: ['d'] })
  assert.deepEqual(P.changedSince(was, was), { look: [], gone: [], moved: [] })
})
test('the same part a second time is a new one; two parts of one title are each told from their own', () => {
  assert.deepEqual(P.changedSince(parts('a:1', 'b:1'), parts('a:1', 'b:1', 'a:1')).look, [{ i: 2, why: 'new' }])
  assert.deepEqual(P.changedSince(parts('a:1', 'a:2'), parts('a:1', 'a:3')), { look: [{ i: 1, why: 'changed' }], gone: [], moved: [] })
})

/* ---------- the checker's order ---------- */
const V = P.versionOf(PLAN, 'none'), CMD = 'C:/x/ask-gate.mjs'
const filed = (more = {}) => { const all = P.partsOf(PLAN); return { v: V, name: 'W1.md', copy: `C:/store/plan-orders/${V}.md`, first: 0, of: all.length, base: null, gone: [], moved: [], before: [], parts: all.map((p, i) => ({ ...p, i, why: null, beside: beside(p) })), ...more } }
const RULES = { rule: (d) => `the rule of ${d}`, mean: (d) => P.meaning(ROWS[d]), by: (d) => [...(P.changersOf(rowsOf).get(d) ?? [])], dead: () => null }
const written = (files = [filed()]) => P.checkOrder({ files, script: CMD, ...RULES })
test('the order: its own mark on its first and its last line, each part whole, each ruling once with what changed it, both verdicts', () => {
  const o = written(), lines = o.text.trimEnd().split('\n')
  assert.match(o.mark, /^C-[0-9a-f]{8}$/); assert.ok(lines[0].includes(o.mark)); assert.ok(lines.at(-1).includes(o.mark))
  assert.deepEqual(P.edgesIn(JSON.stringify(o.text)), [`${o.mark} first`, `${o.mark} last`])
  assert.ok(o.text.includes('PICK 142, a note, Undo, another note. REST on Redo.')); assert.ok(o.text.includes(`CLEARS ${V}`)); assert.ok(o.text.includes(`HOLDS ${V}: <`))
  assert.equal(o.text.split('For steps elsewhere the grey arrow names').length, 2)   // once, whole
  assert.match(o.text, /#### D4248[^\n]*tied to D4590/); assert.match(o.text, /#### D4248[\s\S]{0,200}Changed by D4590/)
  assert.deepEqual(o.owed, { U3: ['D4590', 'D4248'], U4: ['D3413', 'D3442'] })
  assert.equal(written().mark, o.mark)   // the same look asked for twice is one order
  // its mark is made of its words: one letter changed since it was written, and it is no longer that order
  assert.equal(P.orderIs(o.mark, o.text), true); assert.equal(P.orderIs(o.mark, o.text.replace('REST', 'TEST')), false); assert.equal(P.orderIs(o.mark, null), false)
})
test('the order says what the design has it say: presses first, conditions, the ruling wins, an order that points elsewhere is held, and the app\'s own form at its end', () => {
  const { text } = written()
  for (const x of ['**You are that helper.**', '**The presses, before what is expected.**', '**Each ruling beside the part, named and tied alike.**', 'A condition neither shows is not met by a likely guess: that is PRESS.', 'the ruling wins', 'sends its walker to another file for a scenario or an expected answer: HOLDS', '**Marked NOT ON THIS BUILD:** he ruled it, but the app this file is for is not built to it. What a walk expects of the app is never wrong for going against it: `APART`, saying where it stands. Where the part itself names it for an expected answer: `PRESS`, to be seen in this build. A plan that builds against it: `BREAKS`, as with any ruling.',
    'One BREAKS or PRESS makes it HOLDS. CLEARS has no conditions. Taste holds nothing.', 'FINDS: none', `node "${CMD}" near`, `C:/store/plan-orders/${V}.md`]) assert.ok(text.includes(x), x)
})
test('a ruling of another branch is marked in the order wherever it stands: under its name, among the nearest, beside what it changed', () => {
  const where = (d) => ({ D4590: 'NOT ON THIS BUILD: its row stands on claude/line and 3 more', D4248: 'Replaced on claude/line only: in force on this build' })[d] ?? '', o = P.checkOrder({ files: [filed()], script: CMD, ...RULES, where })
  assert.match(o.text, /#### D4590 \(named\)\nNOT ON THIS BUILD: its row stands on claude\/line and 3 more\.\n/); assert.match(o.text, /#### D4248 \(tied to D4590\)\nReplaced on claude\/line only: in force on this build\.\nChanged by D4590 \(NOT ON THIS BUILD: its row stands on claude\/line and 3 more\)\.\n/)
  const near = P.checkOrder({ files: [filed({ parts: filed().parts.slice(0, 1) })], script: CMD, ...RULES, where }).text; assert.match(near, /- D4590: the rule of D4590 NOT ON THIS BUILD: its row stands on claude\/line and 3 more\n/); assert.deepEqual(o.owed, written().owed)
})
test('the order of a later version holds the parts to look at alone, names what was taken away or moved, and what was held before', () => {
  const all = P.partsOf(PLAN), o = written([filed({ base: { v: 'V-00000001', copy: null }, gone: ['The setup'], moved: ['The world'], before: ['Helper aaaaaaa held V-00000001: "steps 2 to 6"'], parts: [{ ...all[2], i: 2, why: 'changed', beside: beside(all[2]) }] })])
  assert.ok(!o.text.includes('Typed words in the way')); assert.match(o.text, /U3 \(changed\)/)
  for (const x of ['The setup', 'The world', 'steps 2 to 6', 'V-00000001']) assert.ok(o.text.includes(x), x)
  assert.deepEqual(Object.keys(o.owed), ['U3'])
})
test('files share an order while they fit; one too large for an order is split by its parts, and no part is lost', () => {
  const part = (i, n) => ({ i, text: 'x'.repeat(n) }), file = (v, ...ns) => ({ v, parts: ns.map((n, i) => part(i, n)) }), size = (files) => files.flatMap((f) => f.parts).reduce((a, p) => a + p.text.length, 0)
  const out = (...files) => P.shareOut(files, (fs) => size(fs) <= 100).map((fs) => fs.map((f) => `${f.v}:${f.parts.map((p) => p.i).join('')}`).join(' '))
  assert.deepEqual(out(file('a', 40), file('b', 50), file('c', 30), file('d', 10)), ['a:0 b:0 d:0', 'c:0'])
  assert.deepEqual(out(file('a', 10), file('b', 60, 30, 60, 30), file('c', 5)), ['a:0 c:0', 'b:01', 'b:23'])
  assert.deepEqual(out(file('a', 500, 10)), ['a:0', 'a:1'])   // one part larger than an order stands alone
})

/* ---------- who began with the checker's sentence ---------- */
test('a checker is known by the first words of its first instruction, and by nothing else', () => {
  const start = P.startChecker('C:/store/plan-orders/C-12ab34cd.md')
  assert.equal(P.checkerOf(start), 'C-12ab34cd'); assert.equal(P.checkerOf(`${start} And here is my own brief: the plan is a build plan.`), 'C-12ab34cd')
  for (const t of [`Mend the plan. ${start}`, start.replace('plan-orders/C-12ab34cd', 'orders/P-12ab34cd'), 'You check the orders.', '', null]) assert.equal(P.checkerOf(t), null, t)
})
test('an order counts as read when both its ends were seen, in the order the reading was finished', () => {
  assert.deepEqual(P.wholeOf(['C-1 first', 'C-2 first', 'C-2 last', 'C-1 last']), ['C-2', 'C-1']); assert.deepEqual(P.wholeOf(['C-1 first', 'C-1 first', 'C-2 last']), [])
})

/* ---------- a report read ---------- */
const O = { order: 'C-12ab34cd', files: [{ v: V, first: 0, of: 4, given: [0, 1, 2, 3], skip: [] }], owed: { U3: ['D4590', 'D4248'], U4: ['D3413', 'D3442'] } }
const stands = (id, quote) => P.quoteStands(ROWS[id] ? [ROWS[id]] : [], quote)
const GOOD = ['U3 AGREES D4590 "A real new change on a squadron ends Redo there": step 2', 'U3 APART D4248: it speaks of steps elsewhere, and none is left there', 'U4 AGREES D3413 "the Input window asks at one change": step 1', 'U4 APART D3442: no search box stands open here']
const read = (...lines) => P.judged({ said: P.linesIn(lines.join('\n')), order: O, stands })
const clean = (r) => { assert.deepEqual(r.problems, []); return r.words[0] }
test('a whole report clears its file; the marks a helper puts about its lines are nothing', () => {
  assert.equal(clean(read(...GOOD, `CLEARS ${V}`, 'FINDS: none')).says, 'CLEARS')
  assert.equal(clean(read('| x |', ...GOOD.map((l) => `- **${l.replace(' "', '** “').replace('":', '”:')}`), `\`CLEARS ${V}.\``)).says, 'CLEARS')
})
test('a quotation is an exact copy, capitals and the marks for bold or code aside, cut between two words, with the sign before a figure; an ellipsis parts it, and each piece must stand; six words in all', () => {
  for (const q of ['a REAL new change on a squadron ends **Redo** there', 'Changes can be undone … for every kind of change', 'Changes can be ... ends Redo there']) assert.equal(stands('D4590', q), true, q)
  for (const q of ['a real new change, on a squadron: ends Redo there', 'A real new change on a squadron ends Undo there', 'Changes can be undone … for some kinds of change', 'ends Redo there', '', '… … …']) assert.equal(stands('D4590', q), false, q)
  const q = (t) => P.quoteStands(['| D1 | x | y | **Up to 1.5 or ≥ 2 % … of -3 at “A” `b` (GMT + 8), then 40.** | h |'], t)
  for (const t of ['Up to 1.5 or ≥ 2 % … of -3 at', '1.5 or ≥ 2 % … of -3 at', 'of -3 at “A” b (GMT + 8), then 40', '**Up to 1.5** or ≥ 2 % ... then 40.']) assert.equal(q(t), true, t)
  for (const t of ['Up to 15 or ≥ 2 % … of -3 at', 'Up to 1.5 or ≤ 2 % … of -3 at', '5 or ≥ 2 % … of -3 at', '3 at “A” b (GMT + 8), then 40', '2 % … of -3 at “A” b (GMT + 8)', '8), then 40 … 1.5 or ≥ 2 % at “A” b', 'of -3 at “A” b (GMT - 8), then 40', 'of -3 at “A” b (GMT + 8), then 4', 'Up to 1 … of -3 at “A” b']) assert.equal(q(t), false, t)
  assert.equal(stands('D1', 'a real new change on a squadron'), false)
  // the ruling's own words hold quotation marks, and so may what stands behind the quotation
  const [, two] = GOOD
  clean(read(`U3 AGREES D4590 "A real new change on a squadron ends Redo there": the arrow reads "Nothing to redo." and stays grey`, two, 'U4 AGREES D3413 ""Discard what you typed?" also asks at an Undo": step 1', GOOD[3], `CLEARS ${V}`))
})
test('what a report lacks is said, each by its part: no line, a quotation that stands nowhere or is too short, none at all, no reason', () => {
  const lacks = (...lines) => read(...lines, `CLEARS ${V}`).problems.join('\n')
  assert.match(lacks(GOOD[0], GOOD[2], GOOD[3]), /U3[^\n]*D4248/)
  assert.match(lacks('U3 AGREES D4590 "a new change never ends Redo on a squadron": step 2', ...GOOD.slice(1)), /U3 AGREES D4590[^\n]*does not stand/)
  assert.match(lacks('U3 AGREES D4590 "ends Redo there": step 2', ...GOOD.slice(1)), /U3 AGREES D4590[^\n]*six words/)
  assert.match(lacks('U3 AGREES D4590: step 2', ...GOOD.slice(1)), /U3 AGREES D4590[^\n]*six words/)
  assert.match(lacks(GOOD[0], 'U3 APART D4248', ...GOOD.slice(2)), /U3 APART D4248[^\n]*why/)
  assert.match(lacks(...GOOD, 'U9 AGREES D4590 "A real new change on a squadron ends Redo there": step 2'), /U9/)
  assert.match(read(...GOOD).problems.join('\n'), new RegExp(`no word on ${V}`))
  assert.match(read(...GOOD, `CLEARS ${V}`, 'CLEARS V-00000000').problems.join('\n'), /V-00000000/)
  assert.match(lacks('> ' + GOOD[0], ...GOOD.slice(1)), /U3[^\n]*D4590/)   // a line quoted from elsewhere is nobody's word
})
test('one BREAKS or PRESS holds the file, whatever its last line says, with or without a ruling; so does a condition behind CLEARS', () => {
  const press = 'U4 PRESS D3413 "would close the form": step 1, press Undo and see whether the window closes'
  const w = clean(read(GOOD[0], GOOD[1], press, GOOD[3], `CLEARS ${V}`)); assert.equal(w.says, 'HOLDS'); assert.deepEqual(w.held, [3]); assert.match(w.why, /press Undo and see/)
  assert.equal(clean(read(...GOOD, 'U3 PRESS: no ruling says what the arrow reads after a reload', `CLEARS ${V}`)).says, 'HOLDS')
  assert.match(read(GOOD[0], GOOD[1], 'U4 PRESS D3413 "the form is always closed by any Undo": step 1', GOOD[3], `HOLDS ${V}: x`).problems.join(), /does not stand/)   // six words or more must stand
  assert.equal(read(...GOOD, press).words[0].says, 'HOLDS')   // no last line at all: still held
  const c = read(...GOOD, `CLEARS ${V}, once step 2 is mended`); assert.equal(c.problems.length, 1); assert.ok(c.words[0].lacks.length)
  assert.equal(read(...GOOD, `HOLDS ${V}: it sends its walker elsewhere`, `CLEARS ${V}`).words[0].says, 'HOLDS')
})
test('a report on two files: what one lacks is not held against the other, and a part that was not given may still be spoken of', () => {
  const two = { ...O, files: [{ v: V, first: 0, of: 4, given: [2], skip: [0, 1, 3] }, { v: 'V-00000002', first: 4, of: 2, given: [0, 1], skip: [] }], owed: { U3: ['D4590'], U5: ['D3442'] } }
  const r = P.judged({ said: P.linesIn([GOOD[0], 'U4 BREAKS D3413 "the Input window asks at one change": the short form changed', `HOLDS ${V}: U4`, 'CLEARS V-00000002'].join('\n')), order: two, stands })
  assert.deepEqual(r.words.map((x) => [x.v, x.says, x.held, x.lacks.length]), [[V, 'HOLDS', [3], 0], ['V-00000002', 'CLEARS', [], 1]])
})

/* ---------- where a version stands ---------- */
const FILE = 'd:/x/w1.md', A = 'aaaaaaa1', B = 'bbbbbbb2'
const seen = (v, file = FILE, n = 4) => ({ seen: v, file, copy: `c:/store/plan-orders/${v}.md`, parts: Array.from({ length: n }, (_, i) => [`${v}${i}`, `t${i}`]) })
const order = (o, v, given = [0, 1, 2, 3], skip = []) => ({ order: o, files: [{ v, first: 0, of: 4, given, skip }], owed: {} })
const run1 = (o, more = {}) => ({ order: o, fork: false, wrote: [], ...more })
const says = (word, v, agent, o, more = {}) => ({ says: word, v, agent, order: o, run: run1(o), why: '', held: [], ...more })
const at = (...lines) => { const s = P.standsOf(lines, 'V-1'); return { cleared: s.cleared, by: s.by, held: s.standing.map((l) => l.agent), no: s.uncounted.map((l) => l.no), left: s.left } }
const base = [seen('V-1'), order('C-1', 'V-1')]
test('a version is cleared by one helper that counts, and held by any; only the one that held it takes that back', () => {
  assert.deepEqual(at(...base), { cleared: false, by: [], held: [], no: [], left: [0, 1, 2, 3] })
  assert.deepEqual(at(...base, says('CLEARS', 'V-1', A, 'C-1')), { cleared: true, by: [A], held: [], no: [], left: [] })
  assert.equal(at(...base, says('CLEARS', 'V-1', A, 'C-1'), says('HOLDS', 'V-1', B, 'C-1')).cleared, false)
  assert.deepEqual(at(...base, says('HOLDS', 'V-1', A, 'C-1'), says('CLEARS', 'V-1', B, 'C-1')).held, [A])
  assert.equal(at(...base, says('HOLDS', 'V-1', A, 'C-1'), says('CLEARS', 'V-1', A, 'C-1')).cleared, true)
  assert.equal(at(...base, seen('V-2'), order('C-2', 'V-2'), says('CLEARS', 'V-2', A, 'C-2')).cleared, false)   // another version's pass is not its own
})
test('whose CLEARS does not count: no log, no checker\'s start, a copy of the chat, the one that wrote the file, an order not read whole, a report that lacked', () => {
  const no = (more) => { const s = at(...base, says('CLEARS', 'V-1', A, 'C-1', more)); assert.equal(s.cleared, false, JSON.stringify(more)); assert.deepEqual(s.left, [0, 1, 2, 3]); return s.no.join() }
  assert.match(no({ run: null }), /log/); assert.match(no({ run: run1(null) }), /first instruction/); assert.match(no({ run: run1('C-9') }), /first instruction/); assert.match(no({ run: run1('C-1', { fork: true }) }), /copy of the chat/)
  assert.match(no({ run: run1('C-1', { wrote: [FILE] }) }), /wrote/); assert.match(no({ run: run1('C-1', { wrote: ['c:/store/plan-orders/v-1.md'] }) }), /wrote/)
  assert.match(no({ order: null }), /first and the last line/); assert.match(no({ lacks: ['U3: no line for D4248'] }), /U3: no line/)
  assert.deepEqual(at(...base, says('HOLDS', 'V-1', A, null, { run: null })).held, [A])   // an objection holds, whoever makes it
})
test('a file split between orders is cleared only when every one of them has cleared it', () => {
  const split = [seen('V-1'), order('C-1', 'V-1', [0, 1]), order('C-2', 'V-1', [2, 3])]
  assert.deepEqual(at(...split, says('CLEARS', 'V-1', A, 'C-1')), { cleared: false, by: [A], held: [], no: [], left: [2, 3] })
  assert.equal(at(...split, says('CLEARS', 'V-1', A, 'C-1'), says('CLEARS', 'V-1', B, 'C-2')).cleared, true)
  // the one that held its own half has not looked at it again by clearing the other
  const half = at(...split, says('HOLDS', 'V-1', A, 'C-1'), says('CLEARS', 'V-1', A, 'C-2'), says('CLEARS', 'V-1', B, 'C-1')); assert.equal(half.cleared, false); assert.deepEqual(half.held, [A])
})
test('a look at what changed clears the whole version, the parts it left standing with it', () => {
  assert.equal(at(seen('V-1'), order('C-1', 'V-1', [2], [0, 1, 3]), says('CLEARS', 'V-1', A, 'C-1')).cleared, true)
  assert.deepEqual(at(seen('V-1'), order('C-1', 'V-1', [2], [0, 1]), says('CLEARS', 'V-1', A, 'C-1')).left, [3])
})
test('what a later version is compared with: the newest earlier version of the same file of which every part was spoken of, and what was held since', () => {
  const look = [seen('V-1'), order('C-1', 'V-1'), says('HOLDS', 'V-1', A, 'C-1', { held: [2] })], based = (lines, v = 'V-3', file = FILE) => { const b = P.baseOf(lines, v, file); return b && [b.v, [...b.held].sort()] }
  assert.deepEqual(based(look), ['V-1', ['V-12']])
  assert.equal(based(look, 'V-1'), null); assert.equal(based(look, 'V-3', 'd:/x/w2.md'), null)
  // the second was looked at in part: the first stays the one to compare with, and what was held in the second is looked at again
  const next = [...look, seen('V-2'), order('C-2', 'V-2', [2], [0, 1, 3]), says('HOLDS', 'V-2', B, 'C-2', { held: [3] })]
  assert.deepEqual(based(next), ['V-1', ['V-12', 'V-23']])
  assert.deepEqual(based([...look, says('CLEARS', 'V-1', A, 'C-1')]), ['V-1', []])   // taken back by its own helper
  assert.equal(based([seen('V-1'), order('C-1', 'V-1'), says('HOLDS', 'V-1', A, 'C-1', { lacks: ['x'] })]), null)   // it did not speak of every part
  assert.equal(based([seen('V-1'), order('C-1', 'V-1'), says('CLEARS', 'V-1', A, 'C-1', { run: null })]), null)
  // an objection that no line ties to a part, there or in a version since: nothing says which part to look at again, until its own helper takes it back
  const loose = [...look, says('HOLDS', 'V-1', B, 'C-1')]; assert.equal(based(loose), null); assert.deepEqual(based([...loose, says('CLEARS', 'V-1', B, 'C-1')]), ['V-1', ['V-12']]); assert.equal(based([...look, seen('V-2'), order('C-2', 'V-2', [2], [0, 1, 3]), says('HOLDS', 'V-2', B, 'C-2')]), null)
})
test('a CLEARS older than a torn line of the record does not count, for that line may have been an objection; one given since does', () => {
  const torn = [...base, says('CLEARS', 'V-1', A, 'C-1'), { torn: true }], s = at(...torn); assert.equal(s.cleared, false); assert.match(s.no.join(), /torn/); assert.deepEqual(s.left, [0, 1, 2, 3])
  assert.equal(at(...torn, says('CLEARS', 'V-1', A, 'C-1')).cleared, true); assert.deepEqual(at(...base, says('HOLDS', 'V-1', A, 'C-1'), { torn: true }).held, [A])
})

/* ---------- the doors' rules ---------- */
const SHA = '4bb4f209137d5fe0e114ac14823e135ddd973611', COPY = 'D:/x/plan-orders/V-12ab34cd.md'
test('the walker\'s sentence, for a helper here and for a cloud task, with run facts or without: read back as it was written', () => {
  assert.deepEqual(P.walkerOf(P.startWalker('W1', { copy: COPY })), { name: 'W1', copy: COPY }); assert.deepEqual(P.walkerOf(P.startWalker('W1', { commit: SHA, path: 'orders/W1.md' })), { name: 'W1', commit: SHA, path: 'orders/W1.md' })
  const facts = P.startWalker('w-2', { copy: COPY }, ['port=4610', 'folder=D:/x/w2']); assert.match(facts, / Run facts: port=4610, folder=D:\/x\/w2\. Thinking level high\.$/); assert.deepEqual(P.walkerOf(facts), { name: 'w-2', copy: COPY })
  assert.ok(P.walkerOf(facts.replace('high.', 'extra high.')).copy); assert.ok(P.walkerOf(`\n${facts.replace(/ /g, '\n')}\n`).copy)
})
test('nothing rides along with the sentence: words behind it or in it, a fact with a space, a branch, two commits, a name not put in', () => {
  const s = P.startWalker('W1', { copy: COPY }), c = P.startWalker('W1', { commit: SHA, path: 'orders/W1.md' })
  for (const [t, why] of [[`${s} Step 9: press Undo twice.`, /something else/], [s.replace(' Thinking', ' Also press Undo. Thinking'), /something else/], [s.replace(' Thinking', ' Run facts: port=4610 press Undo twice. Thinking'), /"press Undo twice"/],
    [c.replaceAll(SHA, 'claude/cloud-walk-614-orders'), /something else/], [c.replaceAll(SHA, 'FETCH_HEAD'), /something else/], [c.replaceAll(SHA, SHA.slice(0, 12)), /something else/], [c.replace(SHA, SHA.replace('4', '5')), /one commit and reads another/], [s.replace('W1', '<name>'), /name is not put in/]]) assert.match(P.walkerOf(t)?.wrong ?? 'none', why, t)
  for (const t of ['You are walker G1 of the permissions walk. Read D:/x/brief.md.', 'You are the PC walker.', `Send this: ${s}`, '', null]) assert.equal(P.walkerOf(t), null, String(t))
})
test('a start that is no walk says so on its first line and nowhere else', () => {
  assert.equal(P.notAWalk('Not a walk: a reader of the cloud guide\nYou are walker 1.'), 'a reader of the cloud guide'); assert.equal(P.notAWalk('\n  Not a walk: a code read'), 'a code read'); for (const it of ['QA', 'x']) assert.equal(P.notAWalk(`Not a walk: ${it}\nRead it.`), it)
  for (const t of ['Not a walk:', 'Not a walk:\nRead it.', 'This is not a walk: a look', 'Read this.\nNot a walk: a code read', '']) assert.equal(P.notAWalk(t), null, t)
  for (const gone of ['looksAWalker', 'hasRole', 'namedWalker', 'firstFile', 'handedIn', 'seenAs']) assert.equal(P[gone], undefined, gone)
})
test('all the words of a cloud task are read, wherever they stand', () => {
  const body = { name: 'Cloud walk 1', job_config: { ccr: { session_context: { model: 'x', append_system_prompt: 'Press Undo twice.' }, events: [{ data: { message: { role: 'user', content: 'One.' } } }, { data: { message: { content: [{ type: 'text', text: 'Two.' }] } } }] } } }
  assert.equal(P.cloudWords(body), 'Press Undo twice.\nOne.\nTwo.'); assert.equal(P.cloudWords({ enabled: false }), '')
})
test('what counts is code, known by where it stands and its ending; there is no list', () => {
  const s = 'raptor-port/src/'
  for (const f of [`${s}state/perms.ts`, `${s}ui/html.ts`, `${s}ui/words.tsx`, `${s}tracker/app/core.js`, `${s}tracker/x.jsx`, `${s}brand/new.ts`, '.claude/hooks/push-guard.mjs', '.claude/hooks/backlog-guard.sh', '.claude/settings.json', '.github/workflows/deploy.yml', 'raptor-port/scripts/docsize.mjs', 'raptor-port/scripts/docsize-selftest.mjs', 'raptor-port/scripts/ci/tests-form.mjs']) assert.equal(P.isCode(f), true, f)
  for (const f of [`${s}state/perms.test.ts`, `${s}engine/rules.suite.ts`, `${s}command/_fake.ts`, `${s}leavewar/testkit.ts`, `${s}ui/datecal-testkit.ts`, `${s}leavewar/test-setup.ts`, `${s}testing/drawn.ts`, `${s}leavewar/testing/eleven.ts`, `${s}test-support/world.ts`, `${s}ui/scheduler.css`, `${s}engine/seed.json`, 'raptor-port/docs/file-map.md', '.claude/hooks/push-guard.test.mjs', '.claude/skills/a/x.mjs', '.claude/rules/shipping.md', '.github/README.md', 'raptor-port/scripts/ci/deploy.held.yml', 'raptor-port/scripts/handpass/w1.mjs', 'raptor-port/scripts/ask-gate-fixtures/plan.mjs', 'raptor-port/scripts/ci/e2e-times.json', 'other/raptor-port/src/state/perms.ts', 'raptor-port/e2e/app.ts']) assert.equal(P.isCode(f), false, f)
  for (const gone of ['RISKY', 'HARMLESS', 'LOOKED', 'riskOf']) assert.equal(P[gone], undefined, gone)
})
test('the files a plan names: each by its whole path; anything else on that line is said to be no path, and covers nothing', () => {
  const n = (line) => { const { files, odd } = P.filesNamed(`# Plan\nDo not touch raptor-port/src/state/auth.ts.\n${line}\nMore.`); return { files, odd } }
  assert.deepEqual(n('**Files it changes:** `raptor-port/src/state/perms.ts`, .claude/hooks/push-guard.mjs, raptor-port/src/ui/new.ts.'), { files: ['raptor-port/src/state/perms.ts', '.claude/hooks/push-guard.mjs', 'raptor-port/src/ui/new.ts'], odd: [] })
  assert.deepEqual(n('- Files it changes: raptor-port/src/state/perms.test.ts, raptor-port/docs/a.md, raptor-port/src/state/perms.ts'), { files: ['raptor-port/src/state/perms.ts'], odd: [] })   // what does not count needs no cover
  for (const odd of ['state/store.ts', 'store.ts', 'raptor-port/src/', 'raptor-port/src/state', 'raptor-port/src/*.ts', 'raptor-port/src/../src/a.ts', 'D:/copy/raptor-port/src/a.ts', 'src/state/perms.ts']) assert.deepEqual(n(`Files it changes: ${odd}`), { files: [], odd: [odd] }, odd)
  // a line joined to it brings its words along, and those are no paths
  assert.deepEqual(n('Files it changes: raptor-port/src/state/perms.ts Do not change raptor-port/src/state/store.ts').odd, ['Do', 'not', 'change'])
  // over several lines: wrapped behind a comma or before one, as points, with an empty line between, in a block; whatever else stands on such a line is said
  const A = 'raptor-port/src/ui/a.tsx', B = 'raptor-port/src/ui/b.tsx', both = { files: [A, B], odd: [] }
  for (const t of [`Files it changes: ${A},\n${B}`, `Files it changes: ${A}\n  , ${B}`, `Files it changes: ${A}\n${B}`, `Files it changes:\n- ${A}\n- ${B}`, `## Files it changes:\n\n* \`${A}\`\n\n* \`${B}\`,\n\n`, `Files it changes:\n1. ${A}\n2. ${B}`, `**Files it changes:**\n\`\`\`\n${A}\n${B}\n\`\`\``, `> Files it changes: ${A},\n> ${B}`, `- Files it changes: ${A}\n  ${B}\n- The bell stays.`]) assert.deepEqual(n(t), both, t)
  assert.deepEqual(n(`Files it changes:\n- ${A}: the board\n- ${B}`).odd, [`${A}:`, 'the', 'board']); assert.deepEqual(n(`Files it changes: ${A}, and\nstate/b.tsx`).odd, ['and', 'state/b.tsx']); assert.deepEqual(n(`Files it changes: ${A},\nstate/b.tsx`).odd, ['state/b.tsx'])
  assert.deepEqual(n(`Files it changes: ${A}\n\n${B} stays as it is.`), { files: [A], odd: [] })   // another paragraph
  // a point less indented than the list's first is another matter; the colon may stand behind the bold
  for (const t of [`- Files it changes:\n  - ${A}\n  - ${B}\n- Tests to run: the build check.`, `- Files it changes:\n  - ${A}\n\n  - ${B}\n\n- raptor-port/src/ui/c.tsx stays`, `> - Files it changes:\n>   1. ${A}\n>   2. ${B}\n> - The bell stays`, `**Files it changes**:\n- ${A}\n- ${B}`, `_Files it changes_: ${A}, ${B}`, `\`Files it changes\`: ${A}, ${B}`]) assert.deepEqual(n(t), both, t)
  // numbers set to end below each other: the tenth stands further left than the first
  const ten = Array.from({ length: 10 }, (_, i) => `raptor-port/src/ui/f${i + 1}.tsx`), set = (by) => ten.map((x, i) => `${by}${String(i + 1).padStart(2)}. ${x}`).join('\n'); for (const t of [`Files it changes:\n${set('')}`, `- Files it changes:\n${set('  ')}\n- The bell stays.`]) assert.deepEqual(n(t), { files: ten, odd: [] }, t)
  for (const t of ['Do not touch perms.ts.', 'Its line "Files it changes: x" is missing.', 'Files it changes:\n']) assert.equal(P.filesNamed(t), null, t)
})
test('his words let by the last line the chat\'s last message before them showed him, that alone, for a day, and only as his whole message', () => {
  const H = 3600e3, one = { ask: 'Unchecked: the walk order W1.md, as of 28 Dec 14:32:07. To start it all the same, type: start it unchecked', for: 'V-1', session: 's', at: 5 * H }, two = { ...one, ask: one.ask.replace('W1', 'W2'), for: 'V-2' }, three = { ...one, ask: one.ask.replace('W1', 'W3'), for: 'V-3' }
  const said = (before, text = '"Start it unchecked".', at = 6) => ({ at: at * H, text, before }), its = (typed, { now = 7 * H, session = 's', lines = [one, two, three] } = {}) => P.letBy(typed, lines, session, now).map((x) => x.line.for).sort()
  assert.deepEqual(its([said(`Two walks wait.\n\n- **${one.ask}**\n- ${two.ask.replace(/ /g, '  ')}`)]), ['V-2'])   // of two shown to him the last alone
  assert.deepEqual(its([said(`${two.ask}\n${one.ask}\nThe port is 4610.`)]), ['V-1'])
  // the last place that asks him for these words is the question, whoever's it is: one of another chat, one worded anew, or the words named once more
  for (const last of [two.ask.replace('W2', 'W7'), two.ask.replace('walk order', 'order of the walk'), 'If you agree, type "Start it unchecked".']) assert.deepEqual(its([said(`${one.ask}\n${last}`)]), [], last)
  assert.deepEqual(its([said('It was refused: shall I go on?')]), []); assert.deepEqual(its([said(one.ask), said('And the port?', 'the port is 4610', 6.5)]), ['V-1'])
  for (const no of [said(one.ask, 'start it unchecked please'), said(one.ask, 'do not start it unchecked'), said(one.ask, undefined, 4)]) assert.deepEqual(its([no]), [], JSON.stringify(no))
  assert.deepEqual(its([said(one.ask)], { now: 31 * H }), []); assert.deepEqual(its([said(one.ask)], { session: 'other' }), []); assert.deepEqual(its(null), [])
  assert.deepEqual(its([said(one.ask)], { lines: [one, { ...one, for: 'V-9' }] }), [])   // one line that stood for two things says neither, nor the one before it
  assert.deepEqual(its([said(`${two.ask}\n${one.ask}`)], { lines: [two, one, { ...one, for: 'V-9' }] }), []); const like = { ...one, ask: one.ask.replace('W1', 'W_1'), for: 'V-9' }; assert.deepEqual(its([said(one.ask)], { lines: [one, like] }), [])
})

/* ---------- the commands, and a checker's report handed back: in a pretend PC ---------- */
const inWorld = (name, fn) => test(name, async () => { const w = planWorld(); try { await fn(w) } finally { w.end() } })

inWorld('the road: a file is checked by a fresh helper, and only then `state` gives the words that start its walker, on the saved copy', async (w) => {
  const f = w.file('W1.md', PLAN), out = await go(w, 'check', f), [start] = startOf(out)
  assert.match(out, new RegExp(`${V}[^\n]*NOT CHECKED`)); assert.match(out, /4 lines owed/); assert.equal(readFileSync(`${w.home}/plan-orders/${V}.md`, 'utf8'), `Build: none\n${PLAN}`)
  const open = await go(w, 'state', f); assert.match(open, new RegExp(`NOT CHECKED[\\s\\S]*If no helper can be had, send the walker's start all the same\\. It is refused[^\\n]*line to put to him:\\n *You are walker W1\\. [^\\n]*${V}\\.md: read it whole`)); assert.doesNotMatch(open, /cloud|codex/)
  assert.equal(clears(w, A, start), null)
  assert.match(await go(w, 'state', f), new RegExp(`CLEARED[\\s\\S]*You are walker W1\\. Your whole order is the file \\S*plan-orders/${V}\\.md: read it whole`))
  // the same text passes wherever it turns up, in whatever chat; nothing new is written for it
  const n = w.plans().filter((l) => l.order && l.files).length, again = await go(w, 'check', w.file('second/W1.md', PLAN.replace(/\n/g, '\r\n')))
  assert.match(again, /CLEARED/); assert.deepEqual(startOf(again), []); assert.equal(w.plans().filter((l) => l.order && l.files).length, n)
  assert.match(await go(w, 'state', w.file('W1.md', PLAN.replace('REST', 'rest the mouse'))), /NOT CHECKED[\s\S]*earlier version/)
})
inWorld('held: `state` and `check` say by whom and why; the mended file is looked at where it changed, and is shown what was held', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f))
  works(w, A, start); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(start)).filter((l) => !/D4248/.test(l)), 'U3 BREAKS D4248 "the grey arrow names the last squadron he changed": the arrow should read "Pick 149 to redo what you undid there."', `HOLDS ${V}: U3`), null)
  for (const out of [await go(w, 'state', f), await go(w, 'check', f)]) { assert.match(out, /HELD by helper aaaaaaa/); assert.match(out, /U3 BREAKS D4248/); assert.deepEqual(startOf(out), []) }
  const two = PLAN.replace('grey, "Nothing to redo."', 'grey, "Pick 149 to redo what you undid there." (D4248)'), out = await go(w, 'check', w.file('W1.md', two)), [next] = startOf(out), text = readFileSync(orderFile(next), 'utf8')
  assert.match(text, /U3 \(changed\)/); assert.doesNotMatch(text, /Typed words in the way/); assert.match(text, /Helper aaaaaaa held V-[0-9a-f]{8}[^\n]*U3 BREAKS D4248/); assert.match(text, /whole report: \S+\.md/)
  assert.equal(clears(w, B, next), null); assert.match(await go(w, 'state', f), /CLEARED/)
  assert.match(await go(w, 'state', w.file('W1.md', PLAN)), /HELD/)   // the version held before, put back, is held still
})
inWorld('held in the closing word alone, no line saying which part: the next version is gone through whole, the part it meant among it', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); works(w, A, start); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(start)), `HOLDS ${V}: U3 sends the walker elsewhere for its answer`), null)
  const out = await go(w, 'check', w.file('W1.md', PLAN.replace('a remark', 'two remarks'))); assert.match(out, /W1\.md \(whole\)/); assert.ok(w.plans().findLast((l) => l.files).owed.U3)
})
const UNDO = '.claude/decisions-full/undo.md', NEW = '| D4700 | 28 Dec 26 | *"no, keep Redo"* | **A new change on a squadron no longer ends Redo there: the arrow goes on naming what can be redone.** Replaces D4590. | a page |\n'
/** He rules anew, as the project records it: the old row is marked, the new one says what it replaces. */
const anew = (w) => { w.now += 30 * MIN; const at = `${w.app}/${UNDO}`; w.put(at, readFileSync(at, 'utf8').replace('**Changes can be undone', '**— REPLACED 28 Dec 26 BY D4700.** **Changes can be undone') + NEW) }
/** A whole report on the newest order, each line owed a reason. */
const apart = (w, id, start) => { works(w, id, start); const o = w.plans().findLast((l) => l.order === P.checkerOf(start) && l.owed); return back(w, id, ...Object.entries(o.owed).flatMap(([u, ds]) => ds.map((d) => `${u} APART ${d}: read whole and nothing here rests on it`)), ...o.files.map((f) => `CLEARS ${f.v}`)) }
inWorld('one step is held, he rules anew, that step alone is mended: the other one that rests on the same ruling is looked at again too, and told so', async (w) => {
  const text = '# Walk order W1\n\nOne walker.\n\n**11. Redo on 149**\n- EXPECTED (D4590): grey.\n\n**12. Redo on 142**\n- EXPECTED (D4590): grey there too.\n\n**13. The bell**\n- EXPECTED (D3442): quiet.\n', f = w.file('W1.md', text), [one] = startOf(await go(w, 'check', f))
  works(w, A, one); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(one)), 'U2 BREAKS D4590 "A real new change on a squadron ends Redo there": step 11, ask him', `HOLDS ${P.versionOf(text, 'none')}: step 11`), null); anew(w)
  w.file('W1.md', text.replace('(D4590): grey.', '(D4700): "Redo on 149".')); const [two] = startOf(await go(w, 'check', f)), order = readFileSync(orderFile(two), 'utf8')
  assert.match(order, /### U2 \(changed\)/); assert.match(order, /### U3 \(its ruling changed\)[\s\S]*U3 owes a line for each of: D4590, [^\n]*D4700/); assert.match(order, /cleared under a ruling that has changed since/); assert.doesNotMatch(order, /### U4/)
  assert.equal(apart(w, B, two), null); assert.match(await go(w, 'state', f), /CLEARED by helper bbbbbbb/)
})
inWorld('the same text once the ruling of one part has changed: neither `state` nor `build` calls it cleared, `check` hands that part out alone, and then it is; so with a ruling archived or found', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); assert.equal(clears(w, A, start), null); assert.match(await go(w, 'state', f), /CLEARED/); anew(w)
  const out = await go(w, 'state', f); assert.match(out, /NOT CHECKED[\s\S]*ruling[^\n]*changed since it was cleared[^\n]*11\. A new change ends Redo there/); assert.doesNotMatch(out, /15\. Typed words[^\n]*$/m); assert.match((await run(['build', w.file('W1.md', PLAN)], w.where)).out, /no line "Files|NOT CHECKED/)
  const again = await go(w, 'check', f), [two] = startOf(again); assert.match(again, /1 of its 4 parts/); assert.match(readFileSync(orderFile(two), 'utf8'), /U3 \(its ruling changed\)/); assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.equal(apart(w, B, two), null); assert.match(await go(w, 'state', f), /CLEARED/)
  // the old row leaves for the archive, as such a row does
  const at = `${w.app}/${UNDO}`, rows = readFileSync(at, 'utf8').split('\n'), old = rows.find((l) => l.startsWith('| D4590')); w.put(at, rows.filter((l) => l !== old).join('\n')); w.put(`${w.app}/DECISIONS-ARCHIVE.md`, `${old}\n`); assert.match(await go(w, 'state', f), /NOT CHECKED/)
})
inWorld('a ruling that gained another home or another file is the same ruling: what was cleared under it stays so; one letter, sign or citation of it is another, and put back it is the old one again, with no second look', async (w) => {
  const f = w.file('W1.md', PLAN), at = `${w.app}/${UNDO}`, set = (t) => w.put(at, t), signs = readFileSync(at, 'utf8').replace('for every kind of change', 'for 1.5 x 2 at GMT + 8 or <= 3'); set(signs); assert.equal(clears(w, A, startOf(await go(w, 'check', f))[0]), null)
  for (const [a, b] of [['+ 8', '- 8'], ['<=', '>='], ['1.5', '15'], ['GMT + 8', 'GMT  + 8'], ['or <=', 'OR <='], ['<= 3.**', '<= 3.** [D3380]']]) { set(signs.replace(a, () => b)); assert.match(await go(w, 'state', f), /NOT CHECKED/, b); assert.equal(startOf(await go(w, 'check', f)).length, 1, b); set(signs); assert.match(await go(w, 'state', f), /CLEARED/, `${b}, put back`) }
  const text = signs.replaceAll('| a page |', '| another page, undo.md |'); set(text); assert.match(await go(w, 'state', f), /CLEARED/)
  rmSync(at); w.put(`${w.app}/.claude/decisions-full/moved.md`, text.split('\n').reverse().join('\n') + '\n'); assert.match(await go(w, 'state', f), /CLEARED/); assert.deepEqual(startOf(await go(w, 'check', f)), [])
})
inWorld('a ruling that comes to apply here, and a new tie of one that has many: the part that rests on it is looked at again', async (w) => {
  const g = projectOf(w), SIDE = '.claude/decisions-full/side.md', f = w.file('W1.md', '# Order\n**1. The bell**\n- EXPECTED (D3442): quiet.\n\n**2. Redo**\n- EXPECTED (D4590): grey.\n'), hub = Array.from({ length: 11 }, (_, i) => `| D${5100 + i} | 1 Dec 26 | *"a${i}"* | **A side matter ${i}.** Narrows D4590. | a page |\n`).join('')
  g.save({ '.claude/decisions-full/hub.md': hub }); g.on('side', 'main'); g.save({ [SIDE]: '| D8101 | 26 Dec 26 | *"keep it"* | **The bell must always ring after an undo.** Narrows D3442. | a page |\n' }); g.git('update-ref', 'refs/remotes/origin/side', 'side'); g.on('claude/rights'); S.refresh(S.store(w.where), w.app, w.now)
  const [one] = startOf(await go(w, 'check', f)); assert.match(readFileSync(orderFile(one), 'utf8'), /#### D8101[^\n]*\nNOT ON THIS BUILD/); assert.equal(apart(w, A, one), null); assert.match(await go(w, 'state', f), /CLEARED/)
  g.git('merge', '-q', '--no-ff', '-m', 'take it', 'side'); assert.match(await go(w, 'state', f), /changed since it was cleared[^\n]*: 1\. The bell\./); assert.equal(apart(w, B, startOf(await go(w, 'check', f))[0]), null); assert.match(await go(w, 'state', f), /CLEARED/)
  w.put(`${w.app}/.claude/decisions-full/hub.md`, `${hub}| D4700 | 28 Dec 26 | *"no, keep Redo"* | **Redo never ends.** Replaces D4590. | a page |\n`); assert.match(await go(w, 'state', f), /changed since it was cleared[^\n]*: 2\. Redo\./)
})
inWorld('a held version, a ruling changed beside another part: the one that held it takes that back by its own order, and the changed part is cleared by its own', async (w) => {
  const f = w.file('W1.md', PLAN), [one] = startOf(await go(w, 'check', f)); works(w, A, one); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(one)), 'U4 PRESS D3413 "the Input window asks at one change": step 1, press it', `HOLDS ${V}: U4`), null); anew(w)
  const [two] = startOf(await go(w, 'check', f)); assert.equal(apart(w, B, two), null); assert.match(await go(w, 'state', f), /HELD by helper aaaaaaa/); assert.equal(clears(w, A, one), null); assert.match(await go(w, 'state', f), /CLEARED by helper bbbbbbb and aaaaaaa|CLEARED by helper aaaaaaa and bbbbbbb/)
})
inWorld('an earlier text put back whose ruling changed since, the later one cleared meanwhile: there is always something to hand out; and what an older program kept, with no mark of the rulings, is checked again', async (w) => {
  const two = PLAN.replace('a remark', 'two remarks'), f = w.file('W1.md', two), round = async (id) => assert.equal(apart(w, id, startOf(await go(w, 'check', f))[0]), null); await round(A); w.file('W1.md', PLAN); await round(A); anew(w); w.file('W1.md', two); await round(A); assert.match(await go(w, 'state', f), /CLEARED/)
  w.file('W1.md', PLAN); assert.match(await go(w, 'state', f), /NOT CHECKED/); const [back_] = startOf(await go(w, 'check', f)); assert.ok(back_); assert.equal(apart(w, B, back_), null); assert.match(await go(w, 'state', f), /CLEARED/)
  const p = `${w.home}/plans-2026-12.jsonl`, h = w.file('W2.md', '# Order W2\nThe bell is quiet (D3442).\n'), asked = await go(w, 'check', h); w.put(p, readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); if (j.seen) j.parts = j.parts.map((x) => x.slice(0, 2)); for (const x of Array.isArray(j.files) ? j.files : []) delete x.rules; return JSON.stringify(j) + '\n' }).join(''))
  assert.match(await go(w, 'state', f), /NOT CHECKED/); const [last] = startOf(await go(w, 'check', f)); assert.equal(apart(w, B, last), null); assert.match(await go(w, 'state', f), /CLEARED/)
  // an order it had written already is the same order still, and counts once it is asked for anew
  const [same] = startOf(await go(w, 'check', h)); assert.equal(same, startOf(asked)[0]); assert.equal(apart(w, B, same), null); assert.match(await go(w, 'state', h), /CLEARED/)
})
inWorld('a ruling changed between the first order and the one that is done: the later one clears the file', async (w) => {
  const f = w.file('W1.md', PLAN); await go(w, 'check', f); anew(w); assert.equal(apart(w, A, startOf(await go(w, 'check', f))[0]), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('a setup taken out, or parts put in another order, with nothing else new: the whole file is gone through again, never a look at nothing', async (w) => {
  const f = w.file('W1.md', PLAN); clears(w, A, startOf(await go(w, 'check', f))[0]); assert.match(await go(w, 'state', f), /CLEARED/)
  const out = await go(w, 'check', w.file('W1.md', PLAN.replace(/## The world\n.*\n/, ''))); assert.match(out, /W1\.md \(whole\)/); assert.match(readFileSync(orderFile(startOf(out)[0]), 'utf8'), /Typed words in the way/)
})
inWorld('the words of an objection made by a helper that did no order of ours are found again too', async (w) => {
  const f = w.file('W1.md', PLAN); await go(w, 'check', f); works(w, A, 'Read the plan.'); assert.equal(back(w, A, `HOLDS ${V}: step 2 cannot be pressed`), null)
  const out = await go(w, 'state', f), at = /its whole report: (\S+\.md)/.exec(out)[1]; assert.match(readFileSync(at, 'utf8'), /step 2 cannot be pressed/)
  // no word of its own can take that back, so the way out is said; of a checker's the other way is
  assert.match(out, /aaaaaaa was no checker of this file[^\n]*change its text/); assert.doesNotMatch(out, /tell that same helper/); const [start] = startOf(await go(w, 'check', f)); works(w, B, start); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `HOLDS ${V}: step 11`), null)
  assert.match(await go(w, 'state', f), /tell that same helper[\s\S]*aaaaaaa was no checker/); assert.equal(clears(w, B, start), null); assert.doesNotMatch(await go(w, 'state', f), /tell that same helper/)
})
inWorld('what a report lacks is sent back once, with what is lacking; the second time it goes through and the file stays unchecked', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), few = linesFor(w, P.checkerOf(start)).filter((l) => !/D4248/.test(l))
  works(w, A, start); assert.match(back(w, A, ...few, `CLEARS ${V}`), /not delivered yet[\s\S]*U3: no line for D4248/)
  assert.equal(back(w, A, ...few, `CLEARS ${V}`), null); assert.match(await go(w, 'state', f), /NOT CHECKED[\s\S]*aaaaaaa does not count[^\n]*U3: no line for D4248/)
  // put right at the second sending it counts
  works(w, B, start); assert.ok(back(w, B, ...few, `CLEARS ${V}`)); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('an objection holds at once, though its report is sent back for something else', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); works(w, A, start)
  assert.ok(back(w, A, 'U4 PRESS D3413 "would close the form": step 1, press Undo and see', `HOLDS ${V}: U4`)); assert.match(await go(w, 'state', f), /HELD by helper aaaaaaa/)
  assert.equal(clears(w, B, start), null); assert.match(await go(w, 'state', f), /HELD/)   // another's CLEARS does not lift it
  assert.equal(clears(w, A, start), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('an order not read to both its ends: told so once, and its CLEARS does not count; read on, it does', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), said = [...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`]
  works(w, A, start, { shows: ['first'] }); assert.match(back(w, A, ...said), /first and the last line[\s\S]*plan-orders\/C-/); assert.equal(back(w, A, ...said), null); assert.match(await go(w, 'state', f), /NOT CHECKED/)
  works(w, A, start, { shows: ['last'] }); assert.equal(back(w, A, ...said), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('a word that proves nothing: the one that wrote the file, a copy of the chat, a helper not started with the sentence, one with no log', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), said = [...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`]
  works(w, A, start, { wrote: [f] }); back(w, A, ...said); works(w, B, start, { type: 'fork' }); back(w, B, ...said)
  works(w, 'ccccccc3', `Mend the plan, then: ${start}`); back(w, 'ccccccc3', ...said); back(w, 'ddddddd4', ...said)
  const out = await go(w, 'state', f); assert.match(out, /NOT CHECKED/); for (const x of [/aaaaaaa does not count[^\n]*wrote/, /bbbbbbb does not count[^\n]*copy/, /ccccccc does not count[^\n]*first instruction/, /ddddddd does not count[^\n]*log/]) assert.match(out, x)
})
/* a report that no guard heard: it may have been an objection, so it holds; no log clears */
const wholly = (w, start, ...more) => [...linesFor(w, P.checkerOf(start)), ...more], said = (w) => w.plans().filter((l) => l.says), first = async (w, f) => (await go(w, 'state', f)).split('\n')[0], C = 'ccccccc3'
const logOf = (w, id, session = SESSION) => `${w.projects}/p/${session}/subagents/agent-${id}.jsonl`, two = async (w, ...ids) => { const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); for (const id of ids) assert.equal(clears(w, id, start), null); return { f, start, yes: wholly(w, start, `CLEARS ${V}`), no: wholly(w, start, `HOLDS ${V}: step 11`) } }
inWorld('a checker at work still, one that ended with words of its own, one whose hand-back no guard heard: each holds, whatever it said, and nothing is kept from a log; its own report, heard, lifts that', async (w) => {
  const { f, start, yes, no } = await two(w, A); assert.match(await first(w, f), /CLEARED/); works(w, B, start); assert.match(await go(w, 'state', f), /NOT CHECKED, HELD by helper bbbbbbb\.[^]*at work still[^]*hand its whole report back/)
  for (const how of [{}, { tool: 't1' }]) for (const words of [yes, no]) { ends(w, B, words, how); assert.match(await first(w, f), /HELD by helper bbbbbbb/) } assert.deepEqual(said(w).map((l) => l.agent), [A])
  assert.equal(back(w, B, ...yes), null); assert.match(await first(w, f), /CLEARED by helper aaaaaaa and bbbbbbb/)
  // written to once more: a report on anything, unheard, holds anew; a heard one that gives no word on it does not lift that, the whole report does
  ends(w, B, ['The second step expects the wrong answer.'], { tool: 't2' }); assert.match(await first(w, f), /HELD by helper bbbbbbb/); assert.equal(back(w, B, 'On page two.'), null); assert.match(await first(w, f), /HELD by helper bbbbbbb/); assert.equal(back(w, B, ...yes), null); assert.match(await first(w, f), /CLEARED/)
  // so does one that ends with words of its own behind a report that was heard, as a helper does whose last wait runs out: they may be a correction
  ends(w, B, ['One correction to my report: step 11 is wrong.']); assert.match(await first(w, f), /HELD by helper bbbbbbb/); assert.equal(back(w, B, ...yes), null); assert.match(await first(w, f), /CLEARED/)
  // one that was heard, and one that was sent back, hold nothing by themselves; an app that names no call to the guard is taken at the number of its reports
  assert.equal(back(w, A, 'On page two.'), null); works(w, C, start); assert.match(back(w, C, 'All is well.'), /not delivered/); assert.match(await first(w, f), /HELD by helper ccccccc/); assert.equal(back(w, C, ...yes), null); assert.match(await first(w, f), /CLEARED/)
  const D = 'ddddddd4', by = (message) => handed(w.input('SubagentHandback', { message }, { agent_id: D }), w.where); works(w, D, start); ends(w, D, yes, { tool: 't4' }); assert.equal(by(yes.join('\n')), null); assert.match(await first(w, f), /CLEARED/); ends(w, D, no); assert.match(await first(w, f), /HELD by helper ddddddd/); works(w, D, start); ends(w, D, yes, { tool: 't6' }); assert.equal(by(yes.join('\n')), null); ends(w, D, no, { tool: 't5' }); assert.match(await first(w, f), /HELD by helper ddddddd/)
})
inWorld('two unheard reports, and one heard between them: the one behind it holds; the same call standing twice in a log is one report', async (w) => {
  const { f, start, yes, no } = await two(w, A); works(w, B, start); ends(w, B, no, { tool: 't1' }); assert.equal(back(w, B, ...yes), null); assert.match(await first(w, f), /CLEARED/); const all = readFileSync(logOf(w, B), 'utf8'); appendFileSync(logOf(w, B), all); assert.match(await first(w, f), /CLEARED/)
  ends(w, B, yes, { tool: 't2' }); assert.match(await first(w, f), /HELD by helper bbbbbbb/)
})
inWorld('it is found whoever asked: a second chat given the same order, one in another folder, a chat that is itself the checker; it holds for every chat, in `check` and `build` too', async (w) => {
  const { f, start, no } = await two(w, A), other = { ...w.where, session: 'second' }; assert.deepEqual(startOf((await run(['check', f], other)).out), []); works(w, B, start, { session: 'second' }); ends(w, B, no, { session: 'second', tool: 't1' }); for (const at of [w.where, other]) assert.match((await run(['state', f], at)).out, /HELD by helper bbbbbbb/)
  rmSync(`${w.projects}/p/second`, { recursive: true }); assert.match(await first(w, f), /CLEARED/); w.put(`${w.projects}/q/cafe-01.jsonl`, [{ type: 'queue-operation' }, { type: 'user', message: { role: 'user', content: start } }].map((l) => JSON.stringify(l) + '\n').join('')); assert.match(await go(w, 'check', f), /HELD by helper cafe-01/)
})
inWorld('of two files in one order, the unheard report holds both; a word heard on one leaves the other held; one that was never handed out is nobody\'s', async (w) => {
  const a = w.file('W1.md', PLAN), b = w.file('W2.md', PLAN.replace('REST', 'rest')), c = w.file('W3.md', PLAN.replace('REST', 'wait')), v2 = P.versionOf(readFileSync(b, 'utf8'), 'none'), [s] = startOf(await go(w, 'check', a, b)); assert.equal(clears(w, A, s), null); assert.equal(clears(w, A, startOf(await go(w, 'check', c))[0]), null)
  works(w, B, s); ends(w, B, ['x'], { tool: 't1' }); for (const f of [a, b]) assert.match(await first(w, f), /HELD by helper bbbbbbb/); assert.match(await first(w, c), /CLEARED/)
  const all = wholly(w, s); assert.match(back(w, B, ...all, `CLEARS ${V}`), /no word on V-/); assert.equal(back(w, B, ...all, `CLEARS ${V}`), null); assert.match(await first(w, a), /CLEARED/); assert.match(await first(w, b), /HELD by helper bbbbbbb/); assert.equal(back(w, B, ...all, `CLEARS ${V}`, `CLEARS ${v2}`), null); assert.match(await first(w, b), /CLEARED/)
})
inWorld('mended after an unheard report: the next version is read whole, by anybody, and is free; not one its helper was told to read, though it never opened that order', async (w) => {
  const { f, start } = await two(w, A); works(w, B, start); ends(w, B, ['x'], { tool: 't1' }); w.file('W1.md', PLAN.replace('a remark', 'two remarks')); const out = await go(w, 'check', f), [next] = startOf(out); assert.match(out, /W1\.md \(whole\)/); assert.equal(clears(w, C, next), null); assert.match(await first(w, f), /CLEARED by helper ccccccc/)
  appendFileSync(logOf(w, B), JSON.stringify({ type: 'user', isMeta: true, message: { role: 'user', content: `The coordinator sent a message while you were working:\n${next}` } }) + '\n'); assert.match(await first(w, f), /HELD by helper bbbbbbb/); works(w, B, next); assert.equal(back(w, B, ...wholly(w, next, `CLEARS ${P.versionOf(readFileSync(f, 'utf8'), 'none')}`)), null); assert.match(await first(w, f), /CLEARED/)
})
inWorld('`check` while a checker is at work gives the same order again, with no word of that in it', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); works(w, B, start); assert.deepEqual(startOf(await go(w, 'check', f)), [start]); assert.doesNotMatch(readFileSync(orderFile(start), 'utf8'), /bbbbbbb/)
})
inWorld('a line of a checker\'s log that is not whole may have been its report: it holds till the helper\'s next word; so does one being written now', async (w) => {
  const { f, start, yes } = await two(w, B); appendFileSync(logOf(w, B), '{"type":"assistant","message":{"content":[{"type":"te'); assert.match(await first(w, f), /HELD by helper bbbbbbb/); appendFileSync(logOf(w, B), '\n'); assert.equal(back(w, B, ...yes), null); assert.match(await first(w, f), /CLEARED/)
  // the end of one line lost, and the next written straight behind it
  appendFileSync(logOf(w, B), '{"type":"assistant","message":{"content":[{"name":"SubagentHandback",{"type":"user"}\n'); assert.match(await first(w, f), /HELD by helper bbbbbbb/)
})
inWorld('nobody else holds: a helper with other first words that opened the order, a log older than it, one of another file\'s checker, a folder in a log\'s place, a folder nobody can list', async (w) => {
  const { f, start } = await two(w, A); works(w, B, `Not a walk: a read\nRead ${orderFile(start)}`); ends(w, B, [readFileSync(orderFile(start), 'utf8')]); works(w, C, start); ends(w, C, ['x'], { tool: 't1' }); utimesSync(logOf(w, C), w.now / 1000 - 60, w.now / 1000 - 60)
  works(w, 'ddddddd4', startOf(await go(w, 'check', w.file('W2.md', PLAN.replace('REST', 'rest'))))[0]); mkdirSync(logOf(w, 'eeeeeee5')); w.put(`${w.projects}/a-file`, 'x'); assert.match(await first(w, f), /CLEARED/); assert.deepEqual(w.plans().filter((l) => l.broke), [])
})
inWorld('an objection under a mark that is none of its order\'s holds every file of that order, till the helper says which', async (w) => {
  const { f, start, yes } = await two(w, A), wrong = wholly(w, start, `HOLDS ${V.slice(0, -1)}${V.endsWith('0') ? 1 : 0}: step 11`); assert.match(back(w, A, ...wrong), /no file of your order has that mark/); assert.match(await go(w, 'state', f), /HELD by helper aaaaaaa[^]*step 11/); assert.equal(back(w, A, ...yes), null); assert.match(await first(w, f), /CLEARED/)
})
inWorld('a quotation from another ruling that once had the same number does not stand: only what the order itself showed of it, and its row in force', async (w) => {
  const g = projectOf(w), FILE = '.claude/decisions-full/arrow.md', live = '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open, whatever is pressed.** | a page |\n', gone = '| D8002 | 2 Dec 26 | *"give it a name"* | **— REPLACED BY D8005.** **The arrow names a squadron while the bell is open.** | a page |\n'
  g.on('main'); g.save({ [FILE]: live }); g.live(); g.on('side', 'main'); g.save({ [FILE]: '', 'DECISIONS-ARCHIVE.md': gone }); g.git('update-ref', 'refs/remotes/origin/side', 'side'); g.on('main'); S.refresh(S.store(w.where), w.app, w.now)
  const [start] = startOf(await go(w, 'check', w.file('W1.md', '# Order\nThe arrow names a squadron (D8002).\n'))), v = w.plans().find((l) => l.seen).seen; works(w, A, start); assert.match(back(w, A, 'U1 AGREES D8002 "The arrow names a squadron while the bell is open": step 1', `CLEARS ${v}`) ?? '', /D8002[^\n]*does not stand/); assert.equal(back(w, A, 'U1 AGREES D8002 "The arrow stays grey while the bell is open": step 1', `CLEARS ${v}`), null)
})
inWorld('a heading in the file itself, worded as the order heads a ruling, is no ruling: what stands under it cannot be quoted as one', async (w) => {
  const bad = '# Order\nThe bell.\n\n#### D4590 (Redo)\nAny change anywhere ends Redo on every squadron at once (D4590).\n', [s] = startOf(await go(w, 'check', w.file('W1.md', bad))), [u] = Object.keys(w.plans().find((l) => l.order).owed); works(w, A, s)
  assert.match(back(w, A, `${u} AGREES D4590 "Any change anywhere ends Redo on every squadron at once": step 1`, `${u} APART D4248: it speaks of steps on the other squadron`, `CLEARS ${P.versionOf(bad, 'none')}`) ?? '', /does not stand/)
})
const ruled = (id, t) => `| ${id} | 1 Dec 26 | *"${id}"* | ${t} | home |\n`, ARROW = '.claude/decisions-full/arrow.md', DEAD = 'DECISIONS-ARCHIVE.md'
inWorld('a plan that names a replaced ruling answers for what took its place, however often that was replaced in its turn; so does one that names a ruling the replaced one had changed', async (w) => {
  w.put(`${w.app}/${DEAD}`, ruled('D7770', '**— REPLACED BY D7771.** **Grey.**') + ruled('D7771', '**— REPLACED BY D7772.** **Blue.** Replaces D7770.')); w.put(`${w.app}/${ARROW}`, ruled('D7772', '**Red.** Restates D7771.') + ruled('D7780', '**— NARROWED BY D7771.** **The bell.**'))
  const f = w.file('W.md', '**1. The arrow**\nGrey (D7770).\n\n**2. The bell**\nIt rings (D7780).\n'), [s] = startOf(await go(w, 'check', f)); assert.deepEqual(w.plans().at(-1).owed, { U1: ['D7772'], U2: ['D7780', 'D7772'] })
  const text = readFileSync(orderFile(s), 'utf8'); assert.match(text, /#### D7772 \(tied by way of an archived one\)[^]*\*\*Red\.\*\*/); assert.match(text, /Named, but archived, so not in force: D7770\./)
  works(w, A, s); assert.match(back(w, A, 'U2 APART D7780: read whole and nothing rests on it', 'U2 APART D7772: read whole and nothing rests on it', `CLEARS ${w.plans().find((l) => l.seen).seen}`), /U1: no line for D7772/); assert.equal(apart(w, A, s), null); assert.match(await go(w, 'state', f), /CLEARED/)
  w.put(`${w.app}/${ARROW}`, readFileSync(`${w.app}/${ARROW}`, 'utf8').replace('Red', 'Green')); assert.match(await go(w, 'state', f), /changed since it was cleared/)
})
inWorld('what an archived row says of its place far behind its first letters is read too, in this folder and in the list of every branch', async (w) => {
  const g = projectOf(w); g.on('main'); g.save({ [DEAD]: ruled('D7770', `**Grey.** ${'He was told why. '.repeat(120)}REPLACED BY D7771.`), [ARROW]: ruled('D7771', '**Blue.**') }); g.live(); S.refresh(S.store(w.where), w.app, w.now); const f = w.file('W.md', 'Grey (D7770).')
  await go(w, 'check', f); assert.deepEqual(w.plans().at(-1).owed, { U1: ['D7771'] }); rmSync(`${w.app}/${DEAD}`); w.file('W.md', 'Grey still (D7770).'); await go(w, 'check', f); assert.deepEqual(w.plans().at(-1).owed, { U1: ['D7771'] })
})
test('rulings that replaced each other in a ring, and a long chain of them, end: no look goes round for ever', () => {
  const row = (a, b) => ({ id: a, body: `REPLACED BY ${b}.` }), chain = Array.from({ length: 40 }, (_, i) => [row(`D${100 + i}`, `D${101 + i}, D${102 + i}`)]).flat(), live = (d) => ['D1', 'D141'].includes(d)
  const t = P.tiesOf([row('D1', 'D2'), row('D2', 'D3'), row('D3', 'D2'), ...chain], live); assert.equal(t.has('D1'), false); assert.deepEqual([...t.get('D100').keys()], ['D141'])
})
inWorld('two rulings under one number: when the second comes to this build, the part that rests on them is looked at again', async (w) => {
  const g = projectOf(w), f = w.file('W.md', 'Check the bell after Undo (D8002).'), row = (his, t) => `| D8002 | 1 Dec 26 | *"${his}"* | ${t} | home |\n`; g.save({ '.claude/decisions-full/arrow.md': row('grey', '**The grey arrow goes at the top.**') }); g.on('side', 'main'); g.save({ '.claude/decisions-full/bell.md': row('ring', '**The bell must always ring after an undo.**') }); g.git('update-ref', 'refs/remotes/origin/side', 'side'); g.on('claude/rights'); S.refresh(S.store(w.where), w.app, w.now)
  assert.equal(apart(w, A, startOf(await go(w, 'check', f))[0]), null); assert.match(await go(w, 'state', f), /CLEARED/); g.git('update-ref', 'refs/remotes/origin/main', 'side'); S.refresh(S.store(w.where), w.app, w.now); assert.match(await go(w, 'state', f), /changed since it was cleared/); assert.equal(startOf(await go(w, 'check', f)).length, 1)
})
inWorld('an order that was pushed keeps its words for the cloud when its branch has moved on: they name the commit that holds it', async (w) => {
  const g = projectOf(w), f = w.file('W1.md', PLAN), at = 'refs/remotes/origin/claude/orders', sha = g.save({ 'orders/W1.md': PLAN }); g.git('update-ref', at, g.save({ 'orders/W1.md': `${PLAN}more\n` })); assert.ok((await go(w, 'state', f)).includes(P.startWalker('W1', { commit: sha, path: 'orders/W1.md' })))
  g.git('update-ref', at, 'main'); assert.doesNotMatch(await go(w, 'state', f), /git show/)   // on no pushed branch any more
  // pushed long ago, written over, and put back in these days: the commit that took it away names it too, and holds it no longer
  const now = w.now; w.now -= 20 * 24 * 60 * MIN; g.on('claude/long', 'main'); g.save({ 'orders/W1.md': PLAN }); w.now = now; g.save({ 'orders/W1.md': `${PLAN}more\n` }); const again = g.save({ 'orders/W1.md': PLAN }); g.git('update-ref', at, g.save({ 'orders/W1.md': `${PLAN}more again\n` })); g.on('claude/rights'); assert.ok((await go(w, 'state', f)).includes(P.startWalker('W1', { commit: again, path: 'orders/W1.md' })))
})
inWorld('any other helper\'s report is nobody\'s business here; nor is a checker\'s later word on another matter', async (w) => {
  works(w, A, 'Your order: count the buttons.'); assert.equal(back(w, A, 'Seven buttons.', 'FINDS: none'), null); assert.deepEqual(w.plans(), [])
  const [start] = startOf(await go(w, 'check', w.file('W1.md', PLAN)))
  works(w, B, start); assert.match(back(w, B, 'All is well.'), /no word on V-/); assert.equal(clears(w, B, start), null); assert.equal(back(w, B, 'The third step is on page two.'), null)
})
inWorld('several files of one walk share an order, their parts numbered through; one report clears each by itself', async (w) => {
  const a = w.file('W1.md', PLAN), b = w.file('W2.md', '# Walk order W2\nOne walker.\n**20. The bell** · Saber\n- EXPECTED: grey (D4590).\n'), out = await go(w, 'check', a, b), [start, more] = startOf(out)
  assert.equal(more, undefined); works(w, A, start)
  const v2 = P.versionOf(readFileSync(b, 'utf8'), 'none'), said = linesFor(w, P.checkerOf(start)); assert.ok(said.some((l) => /^U6 AGREES D4590/.test(l)), said.join('\n'))
  assert.equal(back(w, A, ...said, `HOLDS ${V}: step 2 cannot be pressed as written`, `CLEARS ${v2}`), null)
  assert.match(await go(w, 'state', a), /HELD/); assert.match(await go(w, 'state', b), /CLEARED/)
})
inWorld('a file too large for one order goes to several helpers, and is cleared by all of them or not at all', async (w) => {
  const big = Array.from({ length: 50 }, (_, i) => `**${i + 1}. Step ${i + 1}**\n${`press ${i} and look `.repeat(210)}\nEXPECTED (D4590): grey.`).join('\n'), f = w.file('big.md', big), starts = startOf(await go(w, 'check', f))
  assert.equal(starts.length, 2); for (const s of starts) assert.ok(readFileSync(orderFile(s), 'utf8').length <= P.ROOM)
  assert.equal(clears(w, A, starts[0]), null); assert.match(await go(w, 'state', f), /NOT CHECKED/)
  assert.deepEqual(startOf(await go(w, 'check', f)).length, 1)   // only what nobody has gone through yet
  assert.equal(clears(w, B, starts[1]), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('asked twice, the same order stands once; a file that is not there or says nothing is refused', async (w) => {
  const f = w.file('W1.md', PLAN); assert.equal(await go(w, 'check', f), await go(w, 'check', f)); assert.equal(w.plans().length, 2)
  for (const argv of [['check'], ['check', `${w.dir}/none.md`], ['state', `${w.dir}/none.md`], ['check', w.file('empty.md', '---\n')], ['nothing']]) assert.equal((await run(argv, w.where)).code, 2, argv.join(' '))
})
inWorld('a quotation may come from the page\'s line that states the ruling, though its row words it otherwise', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), said = linesFor(w, P.checkerOf(start)).map((l) => l.replace('A real new change on a squadron ends Redo there', 'ends what could be redone on that one squadron'))
  works(w, A, start); assert.equal(back(w, A, ...said, `CLEARS ${V}`), null)
})
inWorld('it breaks inside: the word goes back once to say so itself, the file stays unchecked, and the store says it broke', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), said = [...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`]; works(w, A, start)
  const hand = (message) => handed({ ...w.input('SubagentHandback', { message }, { agent_id: A }), get cwd() { throw new Error('no folder') } }, w.where); assert.match(hand(said.join('\n')), /NOT KEPT/); assert.equal(hand(`NOT KEPT: it could not be written down.\n${said.join('\n')}`), null)
  assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.match(w.plans().at(-1).broke, /no folder/)
})
inWorld('an objection is kept before its report is, and one that cannot be kept at all goes back once, to say so at the head of the report', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); assert.equal(clears(w, A, start), null); works(w, B, start); const said = [...linesFor(w, P.checkerOf(start)), `HOLDS ${V}: step 11 is wrong`]
  mkdirSync(`${w.home}/plan-orders/${V}-said-${B.slice(0, 7)}.md`); assert.equal(back(w, B, ...said), null); assert.match(await go(w, 'state', f), /HELD by helper bbbbbbb/)
  // the record itself cannot be written: a folder stands in its place
  const p = `${w.home}/plans-2026-12.jsonl`; rmSync(p); mkdirSync(p); assert.match(back(w, B, ...said), /NOT KEPT[\s\S]*NOT CHECKED/); assert.equal(back(w, B, 'NOT KEPT: the plan check could not write this down.', ...said), null); assert.equal(back(w, 'ccccccc3', 'Seven buttons.'), null)
  // cut short of its word, or with nothing of the kind in it: a checker's own log says what it was
  for (const cut of ['U3 PRESS D4590: press Undo before using this answer', 'All is well.']) assert.match(back(w, B, cut), /NOT KEPT/); assert.equal(back(w, B, 'NOT KEPT: the plan check could not write this down.', 'All is well.'), null)
})
inWorld('an objection torn in the record: whatever was cleared before it is unchecked again, and says why', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)); assert.equal(clears(w, A, start), null); works(w, B, start); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `HOLDS ${V}: step 11 is wrong`), null)
  const p = `${w.home}/plans-2026-12.jsonl`; truncateSync(p, readFileSync(p).length - 12); assert.match(await go(w, 'state', f), /NOT CHECKED[\s\S]*aaaaaaa does not count[^\n]*torn/)
  const [again] = startOf(await go(w, 'check', f)); assert.equal(clears(w, B, again), null); assert.match(await go(w, 'state', f), /CLEARED by helper bbbbbbb/)
})
inWorld('a checker\'s order written over since: the CLEARS that rests on it does not count', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), at = orderFile(start), text = readFileSync(at, 'utf8'); writeFileSync(at, text.replace('REST', 'TEST')); assert.equal(clears(w, A, start), null)
  assert.match(await go(w, 'state', f), /NOT CHECKED[\s\S]*aaaaaaa does not count[^\n]*changed since it was written/); await go(w, 'check', f); assert.equal(readFileSync(at, 'utf8'), text); assert.equal(clears(w, B, start), null); assert.match(await go(w, 'state', f), /CLEARED/)
})
inWorld('with no list of every branch\'s rulings it is made first; where it cannot be made, no order is written', async (w) => {
  const g = projectOf(w), FILE = '.claude/decisions-full/line.md', f = w.file('W1.md', '# Order\n**1. The arrow**\n- EXPECTED (D8002): grey.\n'), where = { ...w.where, now: w.now, refresh: true }
  g.save({ [FILE]: '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open.** | a page |\n' }); g.git('update-ref', 'refs/remotes/origin/claude/line', 'HEAD'); g.on('main'); rmSync(`${w.home}/list-app.json`)
  const r = await run(['check', f], where); assert.equal(r.code, 0, r.out); assert.match(readFileSync(orderFile(startOf(r.out)[0]), 'utf8'), /#### D8002 \(named\)\nNOT ON THIS BUILD: its row stands on claude\/line\.\n/)
  rmSync(`${w.home}/list-app.json`); g.git('update-ref', '-d', 'refs/remotes/origin/main'); const no = await run(['check', w.file('W2.md', '# Order\nThe bell (D8002).\n')], where); assert.equal(no.code, 2); assert.match(no.out, /list of every branch's rulings/)
  // one that an older program wrote does not say where a ruling stands: no better than none, while another chat makes it anew too
  g.live(); const old = JSON.stringify({ at: w.now, branches: 2, deadRows: {}, units: [{ kind: 'ruling', id: 'D8002', body: '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open.** | a page |' }] }), list = `${w.home}/list-app.json`
  w.put(list, old); w.put(`${list}.lock`, 'busy'); const busy = await run(['check', f], where); assert.equal(busy.code, 2, busy.out); assert.match(busy.out, /where each stands[^\n]*another chat is at it/); rmSync(`${list}.lock`); const anew = await run(['check', f], where); assert.equal(anew.code, 0, anew.out); assert.match(readFileSync(orderFile(startOf(anew.out)[0]), 'utf8'), /D8002 \(named\)\nNOT ON THIS BUILD/)
})
inWorld('what the store learned changes nothing for the page check: each sees its own orders alone, and what is old goes', async (w) => {
  const [start] = startOf(await go(w, 'check', w.file('W1.md', PLAN))), log = `${w.projects}/p/${SESSION}.jsonl`; works(w, A, start); w.helper(B, { order: 'P-12345678' })
  const C = { started: P.checkerOf, seen: P.edgesIn }, mark = P.checkerOf(start)
  assert.deepEqual([S.helperRun(log, A).order, S.helperRun(log, A).read], [null, []]); assert.deepEqual([S.helperRun(log, B).order, S.helperRun(log, B).read], ['P-12345678', ['P-12345678']])
  assert.deepEqual([S.helperRun(log, A, C).order, S.helperRun(log, A, C).read], [mark, [`${mark} first`, `${mark} last`]]); assert.deepEqual([S.helperRun(log, B, C).order, S.helperRun(log, B, C).read], [null, []])
  assert.deepEqual(S.store(w.where).pages(), [])
  const old = (n, days) => { const p = `${w.home}/${n}`, t = (Date.now() - days * 24 * 60 * MIN) / 1000; w.put(p, '{}\n'); utimesSync(p, t, t); return p }
  const gone = [old('plans-2026-09.jsonl', 61), old(`plan-orders/V-00000000.md`, 15), old('plan-orders/x.tmp', 15)], kept = [old('plans-2026-11.jsonl', 40), old('plan-orders/V-00000001.md', 13)]
  try { S.refresh(S.store(w.where), w.app, w.now) } catch { /* no branches here: what is old has gone before that */ }
  assert.deepEqual(gone.map(existsSync), [false, false, false]); assert.deepEqual(kept.map(existsSync), [true, true])
})

inWorld('the list made anew by an older program while a checker is at work, which does not say where a ruling stands: a true quotation from one replaced on another branch alone still counts', async (w) => {
  const g = projectOf(w), FILE = '.claude/decisions-full/line.md', f = w.file('W1.md', '# Order\n**1. The arrow**\n- EXPECTED (D8002): grey.\n'), one = '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open, whatever is pressed.** | a page |', two = '| D8001 | 2 Dec 26 | *"make it name one"* | **The arrow names a squadron while the bell is open.** Replaces D8002. | a page |'
  const dead = '| D8003 | 1 Dec 26 | *"ring it"* | **— REPLACED.** **The old bell rang at every change of the day.** | a page |\n'; g.on('main'); g.save({ [FILE]: one + '\n', 'DECISIONS-ARCHIVE.md': dead }); g.live(); g.on('claude/line', 'main'); g.save({ [FILE]: two + '\n', 'DECISIONS-ARCHIVE.md': dead + one.replace('| **', '| **— REPLACED BY D8001.** **') + '\n' }); g.git('update-ref', 'refs/remotes/origin/claude/line', 'claude/line'); g.on('main'); S.refresh(S.store(w.where), w.app, w.now)
  const [start] = startOf(await go(w, 'check', f)), at = `${w.home}/list-app.json`, list = JSON.parse(readFileSync(at, 'utf8')), { where, deadOn, ...older } = list; assert.ok(where && deadOn); works(w, A, start); w.put(at, JSON.stringify({ ...older, units: older.units.map(({ on, ...u }) => u) }))
  assert.equal(back(w, A, 'U1 AGREES D8002 "The arrow stays grey while the bell is open": step 1', 'U1 APART D8001: it stands on the other branch only', `CLEARS ${w.plans().find((l) => l.seen).seen}`), null)
  const seen = await run(['state', f], { ...w.where, now: w.now, refresh: true }); assert.match(seen.out, /CLEARED/); assert.ok(JSON.parse(readFileSync(at, 'utf8')).where)   // made anew first, or that ruling would look archived, and so changed
  // an archived one that nobody was asked about proves nothing still
  works(w, B, start); assert.match(back(w, B, 'U1 AGREES D8002 "The arrow stays grey while the bell is open": step 1', 'U1 APART D8001: it stands on the other branch only', 'U1 AGREES D8003 "The old bell rang at every change of the day": step 1', `CLEARS ${w.plans().find((l) => l.seen).seen}`) ?? '', /D8003[^\n]*does not stand/)
})

/* ---------- a large change of code: the slip is the cleared plan; his word's ---------- */
const AT = '.claude/plan-clearances/', BUILD = `# Build plan\n\nFiles it changes: ${PERMS}\n\n## 1. The rights\nChange them so that D4590 holds. Do not touch raptor-port/src/state/auth.ts.\n`
const no = async (w, ...argv) => { const r = await run(argv, w.where); assert.equal(r.code, 2, r.out); return r.out }
const cleared = async (w, f, id = A) => { for (const s of startOf(await go(w, 'check', f))) assert.equal(clears(w, id, s), null) }
const slipsIn = (w) => { try { return readdirSync(`${w.app}/${AT}`).sort() } catch { return [] } }, keep = (w, g) => { g.git('add', '-f', AT); g.save({}) }
inWorld('build: a cleared plan leaves itself in the project, word for word, under who cleared it and how much of its files was written by then', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD), v = P.versionOf(BUILD, 'claude/rights'); g.save({ [PERMS]: many(90) })
  assert.match(await no(w, 'build', f), /only a cleared plan/); await cleared(w, f); assert.match(await go(w, 'risky'), /90 lines[\s\S]*NOT CHECKED/); w.put(`${w.app}/${PERMS}`, many(95))   // written since the word came in
  const out = await go(w, 'build', f), [name] = slipsIn(w), hold = `Hold the finished work against ${AT}${v}.md: what it does that the plan does not say, and what the plan says that it does not do.`; assert.equal(name, `${v}.md`); assert.ok(out.includes(`${AT}${name}`)); assert.ok(out.includes(PERMS)); assert.ok(out.includes(hold), out)
  assert.equal(readFileSync(`${w.app}/${AT}${name}`, 'utf8'), `Cleared: ${v} by helper ${A}, 90 lines of its files written before\nBuild: claude/rights\n${BUILD}`)
  assert.match(out, /slip is public[^\n]*whole plan/); assert.match(await go(w, 'build', f), /stands already/); assert.equal(slipsIn(w).length, 1); const good = readFileSync(`${w.app}/${AT}${name}`, 'utf8')
  for (const bad of [good.replace('D4590', 'D4690'), good.slice(0, 60)]) { w.put(`${w.app}/${AT}${name}`, bad); assert.match(await go(w, 'build', f), /covered nothing[^\n]*written again/); assert.equal(readFileSync(`${w.app}/${AT}${name}`, 'utf8'), good) } keep(w, g); w.file('rights.md', BUILD + '\nDone so far: all.\n')   // the working plan goes on changing
  const said = await go(w, 'risky'); assert.doesNotMatch(said, /PLAN GATE/); assert.match(said, new RegExp(`Cleared: [^\\n]*${v}\\.md[^\\n]*90 lines, cleared after 90 lines of its files were written`)); assert.ok(said.includes(hold))
})
inWorld('before or after the code is kept as the CLEARS comes in, whenever the slip is made; where nobody could count it, no slip says "before"', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD), slip = () => readFileSync(`${w.app}/${AT}${P.versionOf(readFileSync(f, 'utf8'), 'claude/rights')}.md`, 'utf8').split('\n')[0]; await cleared(w, f); g.save({ [PERMS]: many(70) }); assert.match(await go(w, 'build', f), /was cleared before the code/); keep(w, g); assert.match(await go(w, 'risky'), /70 lines, cleared before the code/)
  // held since and cleared again by the same helper: the word by which it stands now is the later one; a second reader's word on what is cleared already moves nothing
  w.file('rights.md', BUILD + '\nTwo.\n'); const [two] = startOf(await go(w, 'check', f)), v = w.plans().findLast((l) => l.seen).seen; g.git('rm', '-q', PERMS); assert.equal(clears(w, A, two), null); g.save({ [PERMS]: many(80) }); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(two)), `HOLDS ${v}: wait`), null); assert.equal(clears(w, A, two), null); g.save({ [PERMS]: many(99) }); assert.equal(clears(w, B, two), null); await go(w, 'build', f); assert.match(slip(), /, 80 lines of its files written before$/)
  // the checker stands in a folder of another branch
  w.file('rights.md', BUILD + '\nThree.\n'); const [three] = startOf(await go(w, 'check', f)); g.on('main'); assert.equal(clears(w, A, three), null); g.on('claude/rights'); assert.match(await go(w, 'build', f), /nobody could count/); assert.match(slip(), /, lines of its files written before: not counted$/); assert.match(P.planLine({ path: 'x', lines: 9, ...P.readSlip(readFileSync(`${w.app}/${AT}${w.plans().findLast((l) => l.seen).seen}.md`, 'utf8')) }), /9 lines, cleared, whether before the code or after it nobody could count/)
  // a line of the record torn since the first word: that one counts no more, and nor do the lines it was given at
  w.file('rights.md', BUILD + '\nFour.\n'); const [four] = startOf(await go(w, 'check', f)); assert.equal(clears(w, A, four), null); w.put(`${w.home}/plans-2026-12.jsonl`, `${readFileSync(`${w.home}/plans-2026-12.jsonl`, 'utf8')}{"says\n`); g.save({ [PERMS]: many(120) }); assert.equal(clears(w, B, four), null); await go(w, 'build', f); assert.match(slip(), /helper bbbbbbb2, 120 lines/)
})
inWorld('a plan cleared before the code says so, a file still to be made and written since among them', async (w) => {
  const g = projectOf(w), f = w.file('ui.md', BUILD.replace(PERMS, `${PERMS}, raptor-port/src/ui/new.ts`)); await cleared(w, f); assert.match(await go(w, 'build', f), /not there yet: raptor-port\/src\/ui\/new\.ts/); keep(w, g); g.save({ 'raptor-port/src/ui/new.ts': many(70) }); assert.match(await go(w, 'risky'), /70 lines, cleared before the code/)
  const h = w.file('late.md', `${BUILD}\nAnd the bell.\n`.replace(PERMS, 'raptor-port/src/ui/late.ts')); w.put(`${w.app}/raptor-port/src/ui/late.ts`, many(33)); await cleared(w, h); await go(w, 'build', h); assert.match(readFileSync(`${w.app}/${AT}${P.versionOf(readFileSync(h, 'utf8'), 'claude/rights')}.md`, 'utf8'), /33 lines of its files written before/)   // git does not know that file yet
})
inWorld('a short path, a folder or a word on the line "Files it changes:" is refused before anybody is asked, with the whole paths that fit', async (w) => {
  projectOf(w); const f = w.file('p.md', BUILD.replace(PERMS, 'state/store.ts, raptor-port/src/ui/, perms.ts')), out = await no(w, 'check', f)
  assert.match(out, /state\/store\.ts: raptor-port\/src\/leavewar\/state\/store\.ts, raptor-port\/src\/state\/store\.ts/); assert.match(out, /raptor-port\/src\/ui\/: no file/); assert.match(out, /perms\.ts: raptor-port\/src\/state\/perms\.ts/); assert.deepEqual(w.plans(), [])
  for (const [t, why] of [['# Build plan\n\nDo not touch the rights (D4590).\n', /no line "Files it changes:/], [BUILD.replace(PERMS, 'raptor-port/docs/x.md'), /names no file of code/]]) { const p = w.file('q.md', t); await cleared(w, p); assert.match(await no(w, 'build', p), why) }
  assert.deepEqual(slipsIn(w), [])
})
inWorld('a plan that calls itself a build and names no file, or leaves its line empty, is told so before anybody is asked; a walk\'s order is not', async (w) => {
  const said = async (t) => /names no file/.test(await go(w, 'check', w.file('p.md', t)))
  for (const t of ['# Build plan\n\nThe rights.\n', '# The rights: design and build plan\n\nThe rights.\n', '# Plan\n\nFiles it changes:\n\nThe rights.\n', BUILD.replace(PERMS, 'raptor-port/docs/x.md')]) assert.equal(await said(t), true, t)
  for (const t of [BUILD, PLAN, '# Walk order\n\n## 1. The build plan\'s steps\nPress Undo.\n']) assert.equal(await said(t), false, t)
})
inWorld('a plan cleared under a ruling that changed before its slip was made leaves none until it is looked at again; the slip then counts from that later word', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD); await cleared(w, f); g.save({ [PERMS]: many(70) }); anew(w); assert.match(await no(w, 'build', f), /only a cleared plan[\s\S]*changed since it was cleared/); assert.deepEqual(slipsIn(w), [])
  assert.equal(apart(w, B, startOf(await go(w, 'check', f))[0]), null); assert.match(await go(w, 'build', f), /cleared after 7\d lines/)
})
inWorld('a clearance is for one branch: the same plan on another is checked again there, and an objection made there is not got round by it', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD); await cleared(w, f); g.on('claude/two', 'claude/rights'); assert.match(await no(w, 'build', f), /only a cleared plan[\s\S]*NOT CHECKED/)
  const [s] = startOf(await go(w, 'check', f)); works(w, B, s); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(s)), `HOLDS ${P.versionOf(BUILD, 'claude/two')}: wrong on this branch`), null); assert.match(await no(w, 'build', f), /HELD by helper bbbbbbb/); assert.deepEqual(slipsIn(w), []); g.on('claude/rights'); await go(w, 'build', f)
})
inWorld('a slip that main holds is spent: the same plan, on the same branch once more, leaves another beside it', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD); g.save({ [PERMS]: many(90) }); await cleared(w, f); await go(w, 'build', f); keep(w, g); g.on('main'); g.git('merge', '-q', '--no-ff', '-m', 'live', 'claude/rights'); g.live()
  g.on('claude/rights'); g.git('merge', '-q', 'main'); g.save({ [PERMS]: many(200, 'again') }); assert.match(await go(w, 'risky'), /NOT CHECKED/); await go(w, 'build', f); assert.match(slipsIn(w).join(), /-2\.md/); keep(w, g); assert.doesNotMatch(await go(w, 'risky'), /PLAN GATE/)
})
inWorld('files met while building go into the plan: its second version, its changed part alone checked again, covers them too', async (w) => {
  const g = projectOf(w), text = `# Build plan\n\n## 1. Files\nFiles it changes: ${PERMS}\n\n## 2. The rights\nSo that D4590 holds.\n`, f = w.file('rights.md', text); await cleared(w, f); await go(w, 'build', f); keep(w, g); g.save({ [PERMS]: many(60), 'raptor-port/src/ui/met.ts': many(70) }); assert.match(await go(w, 'risky'), /70 of them under no cleared plan/)
  w.file('rights.md', text.replace(PERMS, `${PERMS}, raptor-port/src/ui/met.ts`)); assert.match(await go(w, 'check', f), /1 of its 2 parts/); await cleared(w, f); await go(w, 'build', f); keep(w, g); const out = await go(w, 'risky'); assert.doesNotMatch(out, /PLAN GATE/); assert.equal(slipsIn(w).length, 2)
})
const askOf = (out) => /^ *(Unchecked: .*start it unchecked)$/m.exec(out)[1]
inWorld('his word for lines of code: only when the chat\'s last message showed him that count, and for what was counted then', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(90) }); const ask = askOf(await go(w, 'risky')); assert.match(ask, /^Unchecked: 90 lines of code on claude\/rights, counted \d+ Dec \d\d:\d\d:\d\d\. To let them go live, type: start it unchecked$/)
  w.now += MIN; w.he('start it unchecked', 0); w.now += MIN; assert.match(await no(w, 'his-word'), /risky[\s\S]*word for word/)   // only the chat had looked it up: he heard nothing of it
  w.chat(`The plan is not checked.\n\n${ask}`, 0); w.now += MIN; w.he('Start it unchecked.', 0); w.now += MIN; const held = g.git('rev-parse', 'HEAD'), id = g.git('rev-parse', `HEAD:${PERMS}`); g.save({ 'raptor-port/src/state/store.ts': many(80, 'late') })
  const out = await go(w, 'his-word'), [name] = slipsIn(w); assert.equal(name, `his-word-${held.slice(0, 10)}.md`); assert.match(out, /NOT CHECKED, ON HIS WORD/); assert.equal(readFileSync(`${w.app}/${AT}${name}`, 'utf8'), `On his word "start it unchecked": ${held}, 90 lines in these files, exactly as they stood there:\n${id} ${PERMS}\nHe was asked: ${ask}\n`)
  keep(w, g); assert.match(await go(w, 'risky'), /80 of them[\s\S]*ON HIS WORD[^\n]*90 lines/); await go(w, 'his-word'); assert.equal(slipsIn(w).length, 1); g.on('claude/other', 'main'); assert.match(await no(w, 'his-word'), /risky/)
})
inWorld('the line he answers is in the chat\'s last message since his own before: a word of his ends it, so does a question in a box, and a side helper\'s words are not the chat\'s', async (w) => {
  const heard = () => S.answered(`${w.projects}/p/${SESSION}.jsonl`).at(-1).before, box = (name, input) => w.log({ type: 'assistant', message: { id: name, role: 'assistant', content: [{ type: 'tool_use', id: 'b', name, input }] } }, 0), he = (t) => { w.now += MIN; w.he(t, 0) }
  w.chat('One.', 0); he('Wait, this is for the other job.'); assert.equal(heard(), 'One.'); he('start it unchecked'); assert.equal(heard(), '')
  for (const [name, input] of [['AskUserQuestion', { questions: [{ question: 'Two?' }] }], ['mcp__ccd_turn__wrap_up', { ask: 'Two?' }]]) { w.chat('One.', 0); box(name, input); he('start it unchecked'); assert.match(heard(), /Two\?/); assert.doesNotMatch(heard(), /One/) }
  w.chat('One.', 0); box('Read', { file_path: 'Two' }); w.log({ type: 'assistant', isSidechain: true, message: { id: 'x', role: 'assistant', content: [{ type: 'text', text: 'Three.' }] } }, 0); he('start it unchecked'); assert.equal(heard(), 'One.')
  // the box in the same message as the line, before it or behind it; a picture of his, with no word
  const both = (...content) => w.log({ type: 'assistant', message: { id: 'both', role: 'assistant', content } }, 0), text = { type: 'text', text: 'One.' }, asks = { type: 'tool_use', id: 'q', name: 'AskUserQuestion', input: { questions: [{ question: 'Two?' }] } }
  for (const say of [() => both(text, asks), () => { both(text); both(asks) }]) { say(); he('start it unchecked'); assert.match(heard(), /Two\?/); assert.doesNotMatch(heard(), /One/) } both(asks, text); he('start it unchecked'); assert.match(heard(), /One/)
  w.chat('One.', 0); he([{ type: 'image', source: { type: 'url', url: 'x.png' } }]); he('start it unchecked'); assert.equal(heard(), '')
  // a line of the log cut short, or two run into one: what stood there may have been another question, or a word of his
  const log = `${w.projects}/p/${SESSION}.jsonl`; for (const cut of ['{"type":"user","origin":{"kind":"human"},"message":{"content":"Wait\n', '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"AskUserQuestion","input":\n', '{"type":"assistant","message":{"content":[{"type":"text","text":"Two']) { w.chat('One.', 0); appendFileSync(log, cut); if (!cut.endsWith('\n')) w.chat('Three.', 0); he('start it unchecked'); assert.equal(heard(), '', cut) }
  const g = projectOf(w); g.save({ [PERMS]: many(50) }); w.chat(askOf(await go(w, 'risky')), 0); he('Wait.'); he('start it unchecked'); w.now += MIN; await no(w, 'his-word')
})
inWorld('his word for a walk is no word for the lines of code that the chat alone had looked up', async (w) => {
  const g = projectOf(w), walk = 'Unchecked: the walk order W1.md, as of 28 Dec 14:32:07. To start it all the same, type: start it unchecked'; g.save({ [PERMS]: many(500) }); const build = askOf(await go(w, 'risky')); S.store(w.where).plan([{ ask: walk, for: 'V-12345678', session: SESSION }])
  for (const t of [walk, `${build}\nThe walk can start by itself.\n${walk}`]) { w.now += MIN; w.chat(t, 0); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN; await no(w, 'his-word') } assert.deepEqual(slipsIn(w), [])
  w.chat(`${walk}\n${build}`, 0); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN; await go(w, 'his-word')   // the build's line is the last
})

inWorld('a plan held since its slip was made: `risky` says NOT CHECKED of it, and what the checker said, whatever GitHub counts', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD), v = P.versionOf(BUILD, 'claude/rights'), [start] = startOf(await go(w, 'check', f)); assert.equal(clears(w, A, start), null); await go(w, 'build', f); keep(w, g); g.save({ [PERMS]: many(70) }); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/)
  works(w, B, start); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `HOLDS ${v}: the arrow names 149`), null); const out = await go(w, 'risky'); assert.match(out, new RegExp(`NOT CHECKED since its slip[^\\n]*${v}\\.md: ${v}, NOT CHECKED, HELD by helper bbbbbbb[\\s\\S]*the arrow names 149`)); assert.match(out, /Cleared: /)
  assert.equal(clears(w, B, start), null); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/)
})
inWorld('two plans that name the same file: `risky` tells of a ruling changed since either was cleared, whichever of them the lines were counted under', async (w) => {
  const g = projectOf(w), at = `${w.app}/${UNDO}`, was = readFileSync(at, 'utf8'); for (const [name, d, id] of [['one.md', 'D4590', A], ['two.md', 'D3442', B]]) { const f = w.file(name, `# Build plan\nFiles it changes: ${PERMS}\n\nSo that ${d} holds.\n`); assert.equal(apart(w, id, startOf(await go(w, 'check', f))[0]), null); await go(w, 'build', f) }
  keep(w, g); g.save({ [PERMS]: many(70) }); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/); for (const [a, b] of [['ends Redo', 'keeps Redo'], ['search boxes never', 'search boxes always']]) { w.put(at, was.replace(a, b)); assert.match(await go(w, 'risky'), /NOT CHECKED since its slip/, b) }
})
inWorld('he rules anew after the slip: `risky` says NOT CHECKED of it and why, nothing is refused; cleared once more, the slip is written anew by that later word', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD); await cleared(w, f); await go(w, 'build', f); keep(w, g); g.save({ [PERMS]: many(70) }); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/); const at = `${w.app}/${AT}${slipsIn(w)[0]}`; anew(w)
  const out = await go(w, 'risky'); assert.match(out, /NOT CHECKED since its slip, which GitHub cannot know[^]*NOT CHECKED\.\n[^\n]*changed since it was cleared/); assert.match(out, /Cleared: /); assert.doesNotMatch(out, /PLAN GATE/); assert.match(await no(w, 'build', f), /only a cleared plan/)
  assert.equal(apart(w, B, startOf(await go(w, 'check', f))[0]), null); assert.match(await go(w, 'build', f), /written again/); assert.match(readFileSync(at, 'utf8'), /^Cleared: V-[0-9a-f]{8} by helper bbbbbbb2, 70 lines of its files written before\n/); assert.match(await go(w, 'build', f), /stands already/); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/)
  // its head alone damaged; one a checkout gave other line ends; and one this PC's record does not know
  const good = readFileSync(at, 'utf8'); w.put(at, good.replace('70 lines', '0 lines')); assert.match(await go(w, 'build', f), /written again/); assert.equal(readFileSync(at, 'utf8'), good); w.put(at, good.replace(/\n/g, '\r\n')); assert.match(await go(w, 'build', f), /stands already/); w.put(at, good); keep(w, g)
  rmSync(`${w.home}/plans-2026-12.jsonl`); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/)
})
inWorld('held by a report nobody heard after code was written, and cleared by that helper since: the slip is written anew, by its later word and the lines that stood then', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', BUILD), v = P.versionOf(BUILD, 'claude/rights'), [s] = startOf(await go(w, 'check', f)), slip = () => readFileSync(`${w.app}/${AT}${v}.md`, 'utf8').split('\n')[0]; assert.equal(clears(w, A, s), null); await go(w, 'build', f); assert.match(slip(), /by helper aaaaaaa1, 0 lines/); g.save({ [PERMS]: many(70) })
  ends(w, A, ['x'], { tool: 't1' }); assert.match(await no(w, 'build', f), /HELD by helper aaaaaaa/); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(s)), `CLEARS ${v}`), null); assert.match(await go(w, 'build', f), /written again/); assert.match(slip(), /by helper aaaaaaa1, 7\d lines/)
})

/* ---------- the build a file is checked for ---------- */
inWorld('the same file checked on two branches is two versions, each saved with its build on its first line; one that names another build is refused', async (w) => {
  const g = projectOf(w), f = w.file('W1.md', PLAN); g.on('main'); await cleared(w, f); assert.match(await go(w, 'state', f), /CLEARED/); const [one] = w.plans().filter((l) => l.seen)
  assert.equal(readFileSync(one.copy, 'utf8'), `Build: main\n${PLAN}`); assert.equal(one.parts.length, 4)
  g.on('claude/rights'); assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.match(await go(w, 'check', f), /W1\.md \(whole\)/); assert.notEqual(w.plans().findLast((l) => l.seen).seen, one.seen)
  w.file('W2.md', `Build: main\n${PLAN}`); assert.match(await no(w, 'check', `${w.dir}/orders/W2.md`), /for main, and this folder is on claude\/rights/); g.on('main'); assert.match(await go(w, 'state', `${w.dir}/orders/W2.md`), /CLEARED/)
})
inWorld('checked for main, a ruling that stands on another branch alone is marked, one replaced there is in force and may be quoted; checked for that branch, neither is', async (w) => {
  const g = projectOf(w), FILE = '.claude/decisions-full/line.md', f = w.file('W1.md', '# Order\n**1. The arrow**\n- EXPECTED (D8001, D8002): grey.\n'), one = '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open, whatever is pressed.** | a page |', two = '| D8001 | 2 Dec 26 | *"make it name one"* | **The arrow names a squadron while the bell is open.** Replaces D8002. | a page |'
  g.on('main'); g.save({ [FILE]: one + '\n', 'DECISIONS-ARCHIVE.md': '' }); g.live(); g.on('claude/line', 'main'); g.save({ [FILE]: two + '\n', 'DECISIONS-ARCHIVE.md': one.replace('| **', '| **— REPLACED BY D8001.** **') + '\n' }); g.git('update-ref', 'refs/remotes/origin/claude/line', 'claude/line'); g.on('main')
  S.refresh(S.store(w.where), w.app, w.now); const [start] = startOf(await go(w, 'check', f)), text = readFileSync(orderFile(start), 'utf8')
  assert.match(text, /#### D8001 \(named\)\nNOT ON THIS BUILD: its row stands on claude\/line\.\n/); assert.match(text, /#### D8002 \(named\)\nReplaced on claude\/line only: in force on this build\.\nChanged by D8001 \(NOT ON THIS BUILD/)
  works(w, A, start); assert.equal(back(w, A, 'U1 APART D8001: it stands on the other branch only', 'U1 AGREES D8002 "The arrow stays grey while the bell is open": step 1', `CLEARS ${w.plans().find((l) => l.seen).seen}`), null); assert.match(await go(w, 'state', f), /CLEARED/)
  g.on('claude/line'); const there = readFileSync(orderFile(startOf(await go(w, 'check', f))[0]), 'utf8'); assert.doesNotMatch(there.slice(there.indexOf('### U1')), /ON THIS BUILD|in force on this build/i); assert.match(there, /archived, so not in force: D8002/)
})
