// [PLAN-GATE], his D4642: no walker starts on an order that no fresh helper has held against his rulings.
// The rules (plan-gate-lib.mjs) by themselves, then the commands and the hand-back (plan-gate.mjs) in a pretend PC (world.mjs): a chat, its
// helpers' logs, and what they hand back. The rulings are the real ones that three wrong answers of 27 Dec 26 went against, cut short.
// Run: node --test raptor-port/scripts/plan-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, utimesSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as P from './plan-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'
import { handed, run } from './plan-gate.mjs'
import { MIN, SESSION } from './ask-gate-fixtures/world.mjs'
import { PERMS, PLAN, ROWS, back, clears, go, linesFor, many, orderFile, planWorld, projectOf, startOf, works } from './ask-gate-fixtures/plan.mjs'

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
test('a ruling with more than ten ties lists them and owes a line for none; one tied by way of another is still owed', () => {
  const hub = Array.from({ length: 11 }, (_, i) => `D${900 + i}`), all = new Set(['D50', 'D51', ...hub]), t = P.tiesOf([...hub.map((id) => ({ id, body: 'Narrows D50.' })), { id: 'D51', body: 'Narrows D900.' }])
  const b = P.beside({ ids: ['D50', 'D51'], text: '' }, { ties: t, has: (d) => all.has(d), search: () => [] })
  assert.deepEqual(b.many, [{ id: 'D50', ties: hub }]); assert.deepEqual(b.tied, ['D900'])
})

/* ---------- a version, and what changed since another ---------- */
test('a version is known by its words: spaces and line ends are nothing, one word is another version', () => {
  assert.match(P.versionOf(PLAN), /^V-[0-9a-f]{8}$/)
  assert.equal(P.versionOf(PLAN.replace(/\n/g, '\r\n') + '\n\n'), P.versionOf(PLAN)); assert.notEqual(P.versionOf(PLAN.replace('REST', 'Rest')), P.versionOf(PLAN))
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
const V = P.versionOf(PLAN), CMD = 'C:/x/ask-gate.mjs'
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
test('a quotation is compared by letters and figures alone; an ellipsis parts it, and each piece must stand; six words in all', () => {
  for (const q of ['a REAL new change, on a squadron: ends **Redo** there', 'Changes can be undone … for every kind of change', 'Changes can be ... ends Redo there']) assert.equal(stands('D4590', q), true, q)
  for (const q of ['A real new change on a squadron ends Undo there', 'Changes can be undone … for some kinds of change', 'ends Redo there', '', '… … …']) assert.equal(stands('D4590', q), false, q)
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
test('a start that forgot the sentence is known by its own first words; whoever reads, designs, sorts or sends a walk is not', () => {
  for (const t of ['You are walker **w1** of chat 452\'s second walk round.', 'You are Walker 1. You drive the real app.', 'You are a walker, a fresh Opus: you press a running app.', 'You are one walker of a live walk of a web app.', 'You are one of three walkers.', 'You are the PC walker. First record the time.',
    'You are a fresh Opus 5.6 walker, effort high, for chat 590.', '# Walk order W1\n\nYou are one walker of a live walk', 'BRIEF START - Astra\'s own walk. You walk the running app; you change no file.', 'This is a WALK, not a build.',
    '# Work order - Astra, a WALK (not a build): round 15, group G4', '# Work order — Astra, a walk — not a build', 'You drive the RAPTOR app in a real browser on this Windows PC: you prove four routes.',
    'BRIEF START - chat 475, Astra\'s own walk of the hidden readout. You walk; you change no project file.', '# A live walk of the running app: OIL answers (part w2a)', 'A short live re-walk of one fix on the Quals page. Write no project records.']) assert.equal(P.looksAWalker(t), true, t)
  for (const t of ['You are a fresh reader of the walkers\' guide.', 'You are one of two scenario designers for the walkers of tomorrow.', 'You are a fresh, blind reader. The order begins "You are one walker of a live walk".', 'A rote sending job: send four cloud walk orders. Change no file.', 'You are the combiner of the walker\'s lists.', 'You take pictures of the real built app.', 'Size this: a live walk of the app is due.', 'You size a walk of the app and write its list; you do not walk it.',
    P.startChecker('D:/x/plan-orders/C-12ab34cd.md'), 'Your order is D:/x/order.md: read it whole.', '']) assert.equal(P.looksAWalker(t), false, t)
  assert.equal(P.notAWalk('Not a walk: a reader of the cloud guide\nYou are walker 1.'), 'a reader of the cloud guide'); for (const t of ['Not a walk:', 'Not a walk: x', 'This is not a walk: a look', '']) assert.equal(P.notAWalk(t), null, t)
})
test('what a shell command hands to Codex: by a full path, by a folder kept in a name, by a loop, by a pipe, typed in it', () => {
  const at = { cwd: 'D:/app', home: 'C:/Users/x' }, files = (t) => P.handedIn(t, at)?.files
  assert.deepEqual(files('W=D:/raptor-work/614-s2; codex exec -m gpt -C "$W" -o "$W/final.md" - < $W/order.md > $W/log.txt 2>&1; echo "exit $?"'), ['D:/raptor-work/614-s2/order.md'])
  assert.deepEqual(files('cd /d/raptor-work/x && codex exec - < brief.md'), ['D:/raptor-work/x/brief.md']); assert.deepEqual(files('codex exec - < "$HOME/a b.md"'), ['C:/Users/x/a b.md'])
  assert.deepEqual(files('R=/d/w; for s in s1 s2; do codex exec -m gpt - < "$R/$s/order.md" & done'), ['D:/w/s1/order.md', 'D:/w/s2/order.md'])
  assert.deepEqual(files('cat /d/w/o.md | codex exec -'), ['D:/w/o.md']); assert.deepEqual(files('codex -m gpt exec "$(cat /d/w/o.md)"'), ['D:/w/o.md']); assert.deepEqual(files('$W = "D:\\w"; Get-Content "$W\\o.md" | codex.cmd exec -'), ['D:/w/o.md'])
  assert.deepEqual(P.handedIn('codex exec - <<\'EOF\'\nYou are walker 1.\nPress on.\nEOF', at).words, ['You are walker 1.\nPress on.'])
  for (const t of ['git status', 'codex login', 'node codex-guide.mjs exec']) assert.equal(files(t), undefined, t)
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
test('the files a plan names: by a path, by the end of one, by a bare name that fits one alone, and one yet to be made', () => {
  const all = ['raptor-port/src/state/store.ts', 'raptor-port/src/leavewar/state/store.ts', 'raptor-port/src/state/perms.ts', '.claude/hooks/push-guard.mjs'], n = (t) => P.filesNamed(t, all)
  assert.deepEqual(n('Change `perms.ts` and D:/work/copy/raptor-port/src/leavewar/state/store.ts.').files, [all[2], all[1]]); assert.deepEqual(n('perms.ts, and push-guard.mjs').files, [all[2], all[3]])
  assert.deepEqual(n('Change store.ts'), { files: [], unclear: ['store.ts'] }); assert.deepEqual(n('New: src/storage/ledger.ts, and ui/new.ts').files, ['raptor-port/src/storage/ledger.ts', 'raptor-port/src/ui/new.ts'])
  // a folder covers nothing, nor does a name without its ending, nor a note
  assert.deepEqual(n('src/, src/state, state/perms, docs/a.md, perms.ts'), { files: [all[2]], unclear: ['src/', 'src/state', 'state/perms', 'docs/a.md'] })
  assert.deepEqual(n('The perms and the store are changed.').files, [])
})
test('a build plan names the files it changes in one line, and nowhere else', () => {
  assert.equal(P.filesLine('# Plan\nDo not touch perms.ts.\n**Files it changes:** `state/perms.ts`, state/auth.ts\n'), '`state/perms.ts`, state/auth.ts'); assert.equal(P.filesLine('- Files it changes: a/b.ts\n'), 'a/b.ts')
  for (const t of ['Do not touch perms.ts.', 'Its line "Files it changes: x" is missing.', 'Files it changes:\n']) assert.equal(P.filesLine(t), null, t)
})
test('his words let by what this chat was refused since his message before, for a day, and only as his whole message', () => {
  const H = 3600e3, let1 = (typed, refused = [{ refused: 'V-1', session: 's', at: 5 * H }], key = 'V-1', now = 7 * H, session = 's') => P.letBy(typed, refused, key, session, now), said = (at, text = '"Start it unchecked".') => ({ at: at * H, text })
  assert.equal(let1([said(6)]), true); assert.equal(let1([said(1, 'go'), said(6)]), true); assert.equal(let1([said(6)], undefined, undefined, 31 * H), false)
  for (const no of [[], [said(4)], [said(5.5, 'and the port?'), said(6)], [said(6, 'start it unchecked please')], [said(6, 'do not start it unchecked')]]) assert.equal(let1(no), false, JSON.stringify(no))
  assert.equal(let1([said(6)], undefined, 'V-2'), false); assert.equal(let1([said(6)], undefined, 'V-1', 7 * H, 'other'), false)
})

/* ---------- the commands, and a checker's report handed back: in a pretend PC ---------- */
const inWorld = (name, fn) => test(name, async () => { const w = planWorld(); try { await fn(w) } finally { w.end() } })

inWorld('the road: a file is checked by a fresh helper, and only then `state` gives the words that start its walker, on the saved copy', async (w) => {
  const f = w.file('W1.md', PLAN), out = await go(w, 'check', f), [start] = startOf(out)
  assert.match(out, new RegExp(`${V}[^\n]*NOT CHECKED`)); assert.match(out, /4 lines owed/); assert.equal(readFileSync(`${w.home}/plan-orders/${V}.md`, 'utf8'), PLAN)
  assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.doesNotMatch(await go(w, 'state', f), /You are walker/)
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
inWorld('a setup taken out, or parts put in another order, with nothing else new: the whole file is gone through again, never a look at nothing', async (w) => {
  const f = w.file('W1.md', PLAN); clears(w, A, startOf(await go(w, 'check', f))[0]); assert.match(await go(w, 'state', f), /CLEARED/)
  const out = await go(w, 'check', w.file('W1.md', PLAN.replace(/## The world\n.*\n/, ''))); assert.match(out, /W1\.md \(whole\)/); assert.match(readFileSync(orderFile(startOf(out)[0]), 'utf8'), /Typed words in the way/)
})
inWorld('the words of an objection made by a helper that did no order of ours are found again too', async (w) => {
  const f = w.file('W1.md', PLAN); await go(w, 'check', f); works(w, A, 'Read the plan.'); assert.equal(back(w, A, `HOLDS ${V}: step 2 cannot be pressed`), null)
  const at = /its whole report: (\S+\.md)/.exec(await go(w, 'state', f))[1]; assert.match(readFileSync(at, 'utf8'), /step 2 cannot be pressed/)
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
inWorld('any other helper\'s report is nobody\'s business here; nor is a checker\'s later word on another matter', async (w) => {
  works(w, A, 'Your order: count the buttons.'); assert.equal(back(w, A, 'Seven buttons.', 'FINDS: none'), null); assert.deepEqual(w.plans(), [])
  const [start] = startOf(await go(w, 'check', w.file('W1.md', PLAN)))
  works(w, B, start); assert.match(back(w, B, 'All is well.'), /no word on V-/); assert.equal(clears(w, B, start), null); assert.equal(back(w, B, 'The third step is on page two.'), null)
})
inWorld('several files of one walk share an order, their parts numbered through; one report clears each by itself', async (w) => {
  const a = w.file('W1.md', PLAN), b = w.file('W2.md', '# Walk order W2\nOne walker.\n**20. The bell** · Saber\n- EXPECTED: grey (D4590).\n'), out = await go(w, 'check', a, b), [start, more] = startOf(out)
  assert.equal(more, undefined); works(w, A, start)
  const v2 = P.versionOf(readFileSync(b, 'utf8')), said = linesFor(w, P.checkerOf(start)); assert.ok(said.some((l) => /^U6 AGREES D4590/.test(l)), said.join('\n'))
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
inWorld('it breaks inside: the report goes through, the file stays unchecked, and the store says it broke', async (w) => {
  const f = w.file('W1.md', PLAN), [start] = startOf(await go(w, 'check', f)), said = [...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`]; works(w, A, start)
  assert.equal(handed({ ...w.input('SubagentHandback', { message: said.join('\n') }, { agent_id: A }), get cwd() { throw new Error('no folder') } }, w.where), null)
  assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.match(w.plans().at(-1).broke, /no folder/)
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

/* ---------- a large change of code: the slip a cleared plan leaves, and his word's ---------- */
const PLANS = 'raptor-port/docs/superpowers/plans/', BUILD = '# Build plan\n\nFiles it changes: `state/perms.ts`, store.ts\n\n## 1. The rights\nChange them so that D4590 holds. Do not touch state/auth.ts.\n'
const HOLD = /Hold the finished work against raptor-port\/docs\/superpowers\/plans\/rights\.md: what it does that the plan does not say, and what the plan says that it does not do\./
const no = async (w, ...argv) => { const r = await run(argv, w.where); assert.equal(r.code, 2, r.out); return r.out }
const cleared = async (w, f, id = A) => { for (const s of startOf(await go(w, 'check', f))) assert.equal(clears(w, id, s), null) }
const slipsIn = (w) => { try { return readdirSync(`${w.app}/.claude/plan-clearances`).sort() } catch { return [] } }
inWorld('build: only a build plan with its line, committed where plans stand and cleared, leaves a slip; with it the branch is covered', async (w) => {
  const g = projectOf(w), f = `${w.app}/${PLANS}rights.md`; g.save({ [PERMS]: many(90), [`${PLANS}rights.md`]: BUILD })
  assert.match(await no(w, 'build', f), /only a cleared plan/); await cleared(w, f); assert.match(await go(w, 'risky'), /90 lines[\s\S]*NOT CHECKED/)
  const out = await go(w, 'build', f), [name] = slipsIn(w); assert.match(name, /^V-[0-9a-f]{8}-claude-rights-1\.json$/); assert.match(out, /^ {2}raptor-port\/src\/state\/perms\.ts$/m); assert.match(out, /cover nothing[^\n]*store\.ts/); assert.ok(out.includes(name)); assert.match(out, HOLD)
  const s = JSON.parse(readFileSync(`${w.app}/.claude/plan-clearances/${name}`, 'utf8')); assert.deepEqual([s.plan, s.build, s.branch, s.files, s.by], [`${PLANS}rights.md`, 'claude/rights', 'claude/rights', [PERMS], A])
  assert.match(await go(w, 'build', f), /stands already/); assert.equal(slipsIn(w).length, 1)
  g.save({ [`.claude/plan-clearances/${name}`]: JSON.stringify(s) + '\n' })   // written by hand, word for word almost
  const said = await go(w, 'risky'); assert.match(said, /Cleared: [^\n]*rights\.md[^\n]*90 lines, cleared after 90 of its 90 lines were written/); assert.match(said, HOLD)
})
inWorld('build refuses a plan with no such line, a walk order, one not committed as it stands, one that stands elsewhere, one that names no file of code', async (w) => {
  const g = projectOf(w), plan = (n, t, save = true) => { const p = `${PLANS}${n}.md`; if (save) g.save({ [p]: t }); else w.put(`${w.app}/${p}`, t); return `${w.app}/${p}` }
  assert.match(await no(w, 'build', plan('none', '# Build plan\n\nDo not touch state/perms.ts (D4590).\n')), /no line "Files it changes:/)
  assert.match(await no(w, 'build', plan('walk', PLAN + '\nFiles it changes: state/perms.ts\n')), /walk order/)
  assert.match(await no(w, 'build', plan('open', BUILD, false)), /not committed/); const f = plan('open', BUILD); await cleared(w, f); plan('open', BUILD + 'More.\n', false); assert.match(await no(w, 'build', f), /not committed/)
  assert.match(await no(w, 'build', w.file('rights.md', BUILD)), /docs\/superpowers\/plans/)
  const ui = plan('ui', '# Build plan\n\nFiles it changes: src/ui/, docs/x.md\n\nThe bell (D4590).\n'); await cleared(w, ui); assert.match(await no(w, 'build', ui), /names no file of code/); assert.deepEqual(slipsIn(w), [])
})
inWorld('a plan built over two pull requests leaves a slip in each: the first is spent by its merge, another branch takes the same clearance', async (w) => {
  const g = projectOf(w), f = `${w.app}/${PLANS}rights.md`; g.save({ [PERMS]: many(90), [`${PLANS}rights.md`]: BUILD }); await cleared(w, f); await go(w, 'build', f); g.git('add', '-f', '.claude/plan-clearances'); g.save({})
  g.on('main'); g.git('merge', '-q', '--no-ff', '-m', 'live', 'claude/rights'); g.live(); g.on('claude/rights-2', 'main'); g.save({ [PERMS]: many(90) + many(60, 'more') })
  assert.match(await go(w, 'risky'), /60 lines[\s\S]*NOT CHECKED/); await go(w, 'build', f); assert.equal(slipsIn(w).length, 2); g.git('add', '-f', '.claude/plan-clearances'); g.save({}); assert.doesNotMatch(await go(w, 'risky'), /NOT CHECKED/)
  g.on('claude/rights'); g.git('merge', '-q', 'main'); g.save({ [PERMS]: many(200, 'again') }); await go(w, 'build', f); assert.ok(slipsIn(w).some((n) => /-claude-rights-2\.json$/.test(n)), slipsIn(w).join())   // the first name was on main: it is spent for good
})
inWorld('files met while building go into the plan: its second version, its changed lines alone checked again, covers them too', async (w) => {
  const g = projectOf(w), f = `${w.app}/${PLANS}rights.md`, line = 'Files it changes: src/state/perms.ts', text = `# Build plan\n\n## 1. Files\n${line}\n\n## 2. The rights\nSo that D4590 holds.\n`, keep = () => { g.git('add', '-f', '.claude/plan-clearances'); g.save({}) }
  g.save({ [`${PLANS}rights.md`]: text }); await cleared(w, f); await go(w, 'build', f); keep(); g.save({ [PERMS]: many(60), 'raptor-port/src/ui/met.ts': many(70) }); assert.match(await go(w, 'risky'), /70 of them under no cleared plan/)
  g.save({ [`${PLANS}rights.md`]: text.replace(line, `${line}, src/ui/met.ts`) }); assert.match(await go(w, 'check', f), /1 of its 2 parts/); await cleared(w, f); await go(w, 'build', f); keep()
  const out = await go(w, 'risky'); assert.doesNotMatch(out, /PLAN GATE/); assert.equal(slipsIn(w).length, 2); assert.match(out, /cleared before the code/); assert.match(out, /cleared after 70 of its 70 lines/)
})
inWorld('a slip this PC\'s store knows nothing of is named NOT CHECKED, by `risky` and by `score`, though GitHub takes it', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(90), [`${PLANS}rights.md`]: BUILD, '.claude/plan-clearances/by-hand.json': JSON.stringify({ plan: `${PLANS}rights.md`, version: P.versionOf(BUILD), build: null, files: [PERMS], branch: 'claude/rights', by: 'nobody', at: 1 }) })
  const out = await go(w, 'risky'); assert.match(out, /Cleared: [^\n]*90 lines/); assert.match(out, /NOT CHECKED: [^\n]*by-hand\.json/); assert.match(await go(w, 'score'), /NOT CHECKED: [^\n]*by-hand\.json/)
})
inWorld('his word: only after a refusal kept for this branch, once, for what the branch held then; later lines of code need another', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(90) }); w.he('Start it unchecked.', 0); w.now += MIN; assert.match(await no(w, 'his-word'), /risky[\s\S]*first/)
  await go(w, 'risky'); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN; const held = g.git('rev-parse', 'HEAD'); g.save({ 'raptor-port/src/state/store.ts': many(80, 'late') })
  const out = await go(w, 'his-word'), [name] = slipsIn(w); assert.match(name, /^his-word-claude-rights-1\.json$/); assert.match(out, /NOT CHECKED, ON HIS WORD/); assert.equal(JSON.parse(readFileSync(`${w.app}/.claude/plan-clearances/${name}`, 'utf8')).holds, held)
  g.git('add', '-f', '.claude/plan-clearances'); g.save({}); assert.match(await go(w, 'risky'), /80 of them[\s\S]*ON HIS WORD[^\n]*90 lines/)
  w.now += MIN; assert.match(await no(w, 'his-word'), /used/); g.on('claude/other', 'main'); assert.match(await no(w, 'his-word'), /first/)
})

/* ---------- the build a file is checked for ---------- */
inWorld('the same file checked on two branches is two versions, each saved with its build on its first line; one that names another build is refused', async (w) => {
  const g = projectOf(w), f = w.file('W1.md', PLAN); g.on('main'); await cleared(w, f); assert.match(await go(w, 'state', f), /CLEARED/); const [one] = w.plans().filter((l) => l.seen)
  assert.equal(readFileSync(one.copy, 'utf8'), `Build: main\n${PLAN}`); assert.equal(one.parts.length, 4)
  g.on('claude/rights'); assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.match(await go(w, 'check', f), /W1\.md \(whole\)/); assert.notEqual(w.plans().findLast((l) => l.seen).seen, one.seen)
  w.file('W2.md', `Build: main\n${PLAN}`); assert.match(await no(w, 'check', `${w.dir}/orders/W2.md`), /names the build main[\s\S]*claude\/rights/); g.on('main'); assert.match(await go(w, 'state', `${w.dir}/orders/W2.md`), /CLEARED/)
})
inWorld('checked for main, a ruling that stands on another branch alone is marked, one replaced there is in force and may be quoted; checked for that branch, neither is', async (w) => {
  const g = projectOf(w), FILE = '.claude/decisions-full/line.md', f = w.file('W1.md', '# Order\n**1. The arrow**\n- EXPECTED (D8001, D8002): grey.\n'), one = '| D8002 | 1 Dec 26 | *"keep it grey"* | **The arrow stays grey while the bell is open, whatever is pressed.** | a page |', two = '| D8001 | 2 Dec 26 | *"make it name one"* | **The arrow names a squadron while the bell is open.** Replaces D8002. | a page |'
  g.on('main'); g.save({ [FILE]: one + '\n', 'DECISIONS-ARCHIVE.md': '' }); g.live(); g.on('claude/line', 'main'); g.save({ [FILE]: two + '\n', 'DECISIONS-ARCHIVE.md': one.replace('| **', '| **— REPLACED BY D8001.** **') + '\n' }); g.git('update-ref', 'refs/remotes/origin/claude/line', 'claude/line'); g.on('main')
  S.refresh(S.store(w.where), w.app, w.now); const [start] = startOf(await go(w, 'check', f)), text = readFileSync(orderFile(start), 'utf8')
  assert.match(text, /#### D8001 \(named\)\nNOT ON THIS BUILD: its row stands on claude\/line\.\n/); assert.match(text, /#### D8002 \(named\)\nReplaced on claude\/line only: in force on this build\.\nChanged by D8001 \(NOT ON THIS BUILD/)
  works(w, A, start); assert.equal(back(w, A, 'U1 APART D8001: it stands on the other branch only', 'U1 AGREES D8002 "The arrow stays grey while the bell is open": step 1', `CLEARS ${w.plans().find((l) => l.seen).seen}`), null); assert.match(await go(w, 'state', f), /CLEARED/)
  g.on('claude/line'); const there = readFileSync(orderFile(startOf(await go(w, 'check', f))[0]), 'utf8'); assert.doesNotMatch(there.slice(there.indexOf('### U1')), /ON THIS BUILD|in force on this build/i); assert.match(there, /archived, so not in force: D8002/)
})
