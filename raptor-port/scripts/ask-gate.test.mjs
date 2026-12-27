// [ASK-GATE], his D4568 and D4573: the rules and the commands. The guard's own tests: .claude/hooks/ask-gate.test.mjs.
// The fixtures are the real calls of 25 Dec 26, the day seven settled or impossible things reached him, cut to what each test
// needs. A test that names a find holds a fault the three code readers of that evening found.
// Run: node --test raptor-port/scripts/ask-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, existsSync, readdirSync, utimesSync, openSync, closeSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import * as L from './ask-gate-lib.mjs'
import * as S from './ask-gate-store.mjs'
import { run } from './ask-gate.mjs'
import { world, fixture, NOW, MIN, SESSION } from './ask-gate-fixtures/world.mjs'

const amber = fixture('amber-page.html'), meetings = fixture('meetings-page.html'), boxes = JSON.parse(fixture('boxes.json'))
const list = L.readList(fixture('list.md')), DAY = 24 * 60 * MIN
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w) } finally { w.end() } })
const go = (w, ...argv) => run(argv, w.where)

/* ---------- the form on a report ---------- */
const report = (...lines) => L.readReport(['The report.', '', ...lines].join('\n'), list)
test('the form: FINDS none and each of the four shapes pass, with and without a ruling', () => {
  for (const l of ['FINDS: none', 'FINDS: none in the app',
    'FIND 1 | TODAY | Saber (master admin) ; Leave War ; drags two days, presses Refuse', 'FIND 1 | TODAY | Saber ; Leave War ; presses Refuse | D2593: breaks it',
    'FIND 2 | NOT TODAY others-change', 'FIND 2 | NOT TODAY man-moved | D2243: means it so',
    'FIND 3 | NO PRESSES KNOWN | a save made by hand gets past', 'FIND 3 | NO PRESSES KNOWN | tried four ways | D2593: ruled, not built | D4248: ruled, not built',
    'FIND 4 | NOT THE APP | src/testing/history-rule.ts', 'FIND 1-10 | NOT THE APP | the wording page']) assert.deepEqual(report(l).problems, [], l)
  assert.deepEqual(report('FIND 3 | NO PRESSES KNOWN | tried | D2593: ruled, not built').finds[0].rulings, [{ d: 'D2593', says: 'ruled, not built' }])
})
test('the form: bold, a list mark, backticks, a letter before the number, a third ";" and an END-MARK below are read', () => {
  const r = report('- **FIND F1 | TODAY | Saber ; Leave War ; presses Refuse; then Approve; then Undo**', '2. `FIND D-2 | NOT TODAY man-moved`', '', 'HIS TO DECIDE: may 142\'s admin manage it?', 'END-MARK')
  assert.deepEqual(r.problems, [])
  assert.deepEqual(r.finds.map((f) => [f.n, f.state, f.name]), [['1', 'TODAY', ''], ['D2', 'NOT TODAY', 'man-moved']])
  assert.deepEqual(r.decide, ['may 142\'s admin manage it?'])
})
test('the form: a missing form, a missing field, a name not on the list, a range on TODAY and an unknown word are said', () => {
  for (const [l, why] of [['All is well.', /neither "FINDS: none"/], ['FIND 1 | TODAY | Saber ; Leave War', /who is signed in/], ['FIND 1 | TODAY | ; Leave War ; presses', /who is signed in/],
    ['FIND 1 | NOT TODAY two-moons', /"two-moons" is not on the list/], ['FIND 1 | NOT TODAY undo-inputs', /not on the list/], ['FIND 1-3 | TODAY | a ; b ; c', /range/],
    ['FIND 1 | MAYBE | x', /four shapes/], ['FIND 1: Undo sticks', /four shapes/], ['FIND 1 | NOT THE APP |', /where it is/], ['FIND 1 | NOT THE APP | a test | D9: is wrong', /breaks it/]]) assert.match(report(l).problems.join(' '), why, l)
})
for (const s of ['A', 'B', 'C', 'D']) test(`the form: reader ${s}'s real report of 25 Dec has none`, () => assert.match(L.readReport(fixture(`report-${s}.md`), list).problems.join(), /neither "FINDS: none"/))
test('the ruling field, find 2.5: several rulings, no colon, the halves turned round keep the mark; what cannot be read is said, never dropped', () => {
  const marks = (tail, body = 'TODAY | Saber ; Leave War ; presses Undo') => { const r = report(`FIND 1 | ${body} | ${tail}`); return r.problems.length ? 'wrong' : L.marksOf(r.finds[0]) }
  for (const t of ['D2593, D4248: ruled, not built', 'D2593 and D4248: ruled, not built', 'D2593, D4248 ruled, not built', 'ruled, not built: D2593, D4248', 'D2593, D4248 - Ruled, not built.']) assert.deepEqual(marks(t), ['D2593', 'D4248'], t)
  assert.deepEqual(marks('D2593 ruled, not built'), ['D2593'])
  assert.deepEqual(marks('D2593: ruled, not built', 'NOT THE APP | a test'), ['D2593'])
  for (const t of ['breaks D2593', 'D2593 says so', 'ruled, not built', 'D2593, ruled long ago, not built']) assert.equal(marks(t), 'wrong', t)
  // a ruling named inside the presses is no field of its own
  assert.deepEqual(report('FIND 1 | TODAY | Saber ; Leave War ; presses Undo (D2593)').problems, [])
  assert.deepEqual(report('FIND 1 | NOT THE APP | the test of D2593, the note is not built').problems, [])
})
test('a TODAY line with a give-away word passes and is flagged', () => {
  assert.deepEqual(report("FIND 1 | TODAY | Hunter (142's admin) ; Inputs ; Ranger becomes 149's, then Undo").problems, [])
  assert.deepEqual(L.givesAway("Hunter ; Inputs ; Ranger becomes 149’s, then Undo", list), ['man-moved'])
  assert.deepEqual(L.givesAway('another admin’s edit comes in', list), ['others-change'])
  assert.deepEqual(L.givesAway('Saber ; Leave War ; presses Undo', list), [])
})

/* ---------- what an order names ---------- */
test('the files an order names: by full path on this PC or on a Linux machine, and a bare name after one; never a part of a path', () => {
  const paths = (t) => L.namedFiles(t).map((f) => f.path)
  assert.deepEqual(paths('Reports: `/tmp/job/read9/A.md`, `B.md` and (/home/x/C.md).'), ['/tmp/job/read9/A.md', '/tmp/job/read9/B.md', '/home/x/C.md'])
  assert.deepEqual(paths('Read E:\\job\\order.md, then `more.md`.'), ['E:/job/order.md', 'E:/job/more.md'])
  assert.deepEqual(paths('See raptor-port/docs/x.md, `y.md` and https://a.example/z.md.'), [])
})
test('find 1.1: no more than twelve files of an order are opened, and twelve that they name', () => {
  let opened = 0
  const names = (dir, n) => Array.from({ length: n }, (_, i) => `/job/${dir}/f${i}.md`).join('\n')
  const read = (p) => { opened++; return p.includes('/one/') ? names('two', 60) : 'nothing' }
  assert.equal(L.reach(names('one', 60), read).length, 24); assert.equal(opened, 24)
})
const FIND = (n, mark = 'others-change') => ({ n: String(n), state: 'NOT TODAY', name: mark, rulings: [], line: `FIND ${n} | NOT TODAY ${mark}` })
const reports = [{ agent: 'aaaaaaa1111111111', at: NOW, finds: [FIND(1), FIND(2, 'man-moved'), { ...FIND(3), state: 'TODAY', name: '', line: 'FIND 3 | TODAY | Saber ; Leave War ; presses Undo | D2593: ruled, not built', rulings: [{ d: 'D2593', says: 'ruled, not built' }] }, { ...FIND(4), state: 'NOT THE APP', name: '', line: 'FIND 4 | NOT THE APP | a test' }] }]
const inFile = (line, text = reports[0].finds.map((f) => f.line).join('\n'), rs = reports) => L.findsNamed('x', { reports: rs, files: [{ path: '/job/read9/A.md', text, lines: [line] }] }).finds.map((x) => +x.find.n)
test('find 2.7: the find numbers of an order\'s line: ranges and lists are read whole, a count is no number, in doubt all of them', () => {
  for (const [line, want] of [['Fix F1 of A.md', [1]], ['Fix F1-F3 of A.md', [1, 2, 3]], ['Fix F1 to F3 of A.md', [1, 2, 3]], ['Fix findings 1–3 of A.md', [1, 2, 3]], ['Fix finds 4, 2, and 1 of A.md', [1, 2]], ['Fix finding 1/2 of A.md', [1, 2]],
    ['A.md finds 4 faults: mend them all', [1, 2, 3]], ['Fix the 4 faults of A.md; F4 first.', [1, 2, 3]], ['Mend what A.md found', [1, 2, 3]], ['Fix F4 of A.md, nothing else', []], ['B\'s finding 2 (A.md)', [2]]]) assert.deepEqual(inFile(line), want, line)
})
test('find 2.8: a report that quotes a tag, a "<" and an arrow is still known by its lines', () => {
  assert.deepEqual(inFile('A.md', 'The row is `<div class="row">`, `if (n < 2)` guards it.\n- **FIND 1 | NOT TODAY others-change**\nThe handler is `() => save()`.'), [1, 2, 3])
})
test('find 1.1 and 3.2: ten thousand stored finds and twenty-four files take no time', () => {
  const many = Array.from({ length: 3500 }, (_, r) => ({ agent: `a${String(r).padStart(16, '0')}`, at: NOW - r, finds: [1, 2, 3].map((n) => ({ ...FIND(n), line: `FIND ${n} | TODAY | Saber ; Leave War ; presses the button number ${r} and then ${n} | D2593: ruled, not built`, state: 'TODAY', rulings: [{ d: 'D2593', says: 'ruled, not built' }] })) }))
  const files = Array.from({ length: 24 }, (_, i) => ({ path: `/job/f${i}.md`, text: 'words of a report, quite long, '.repeat(1300) + '\n' + many[i].finds.map((f) => f.line).join('\n'), lines: ['x'] }))
  const at = Date.now(), r = L.findsNamed('x', { reports: many, files })
  assert.equal(r.finds.length, 72); assert.ok(Date.now() - at < 2000, `${Date.now() - at} ms`)
})
test('find 1.5: LEAVE, BUILDS and HIS WORD are read whatever stands round the name', () => {
  for (const l of ['LEAVE others-change.', 'LEAVE others-change;', 'LEAVE "others-change"', 'LEAVE (others-change)', 'LEAVE: others-change', '## LEAVE others-change', '- **LEAVE** `others-change`', 'LEAVE others-change: it waits for the database']) assert.deepEqual(L.saysIn(l).map((x) => [x.word, ...x.names]), [['LEAVE', 'others-change']], l)
  assert.deepEqual(L.saysIn('BUILDS D2593, undo-inputs and man-moved')[0].names, ['D2593', 'undo-inputs', 'man-moved'])
  assert.deepEqual(L.saysIn('HIS WORD others-change: “put the kettle on”')[0], { word: 'HIS WORD', names: ['others-change'], said: 'put the kettle on', line: 'HIS WORD others-change: “put the kettle on”' })
  assert.deepEqual(L.saysIn('HIS WORD others-change (D4551): "a fresh Opus"')[0].names, ['D4551', 'others-change'].reverse())
  assert.deepEqual(L.saysIn('LEAVE it alone')[0].names, [])
  assert.deepEqual(L.saysIn('Leave others-change to others'), [])
})
test('the last report of each helper speaks: an earlier one of its own does not, a clean one leaves nothing', () => {
  const f = (agent, at, more) => ({ agent, at, ...more })
  assert.deepEqual(L.lastOf([f('a', 1, FIND(1)), f('a', 2, FIND(2)), f('a', 1, { state: 'HIS TO DECIDE', line: 'x' }), f('b', 1, FIND(3)), f('b', 2, { state: 'NONE', line: '' })]).map((x) => x.n ?? x.line), ['2', 'x'])
})

/* ---------- the second read of the code (25 Dec 26, chat 597): seat and number ---------- */
test('seat 2.5: a sentence about a find that has its right line is no wrong line; one without is', () => {
  assert.deepEqual(report('FIND 1 | NOT TODAY others-change', 'FIND 1: all four roads need another person.').problems, [])
  assert.equal(report('FIND 1 | NOT TODAY others-change', 'FIND 1: all four roads need another person.').finds.length, 1)
  assert.match(report('FIND 1 | NOT TODAY others-change', 'FIND 2: Undo sticks').problems.join(), /"FIND 2: Undo sticks"/)
})
test('seat 1.4: a name of the list has a hyphen, in the list and in a report, or no order could ever answer for it', () => {
  assert.match(L.readList(md({ one: ['| `moved` | move a man | no screen | `moveman` | [NEW-JOB] |'] })).bad.join(), /a line it cannot read/)
  assert.match(L.readReport('FIND 1 | NOT TODAY moved', null).problems.join(), /"no name" is not on the list/)
})
test('seat 2.2: a find pasted into the order itself binds as its report does; the shapes alone do not', () => {
  const named = (prompt) => L.findsNamed(prompt, { reports, files: [] }).finds.map((x) => [x.from, +x.find.n])
  assert.deepEqual(named('Mend this:\n- FIND 1 | NOT TODAY others-change\nand look at the bell.'), [['the prompt', 1]])
  assert.deepEqual(named('End with lines like FIND <n> | TODAY | who ; where ; what'), [])
  assert.deepEqual(L.namedFiles('The report: /tmp/job/A.txt').map((f) => f.path), ['/tmp/job/A.txt'])
})
test('seat 2.9: a file called f2 names no find', () => {
  assert.deepEqual(inFile('Fix what /job/r/f2.md found'), [1, 2, 3]); assert.deepEqual(inFile('Fix F1 of /job/r/f2.md'), [1])
})
test('seat 2.1: a page numbers its questions by a badge, a short name or a heading; each is a part of its own', () => {
  assert.deepEqual(asks('<h1>Day count</h1><p>Pick one each.</p><h2><span>1</span>Should the count skip a holiday?</h2><p>A or B</p><h2><span>2</span>Where does it stand?</h2><p>x</p>'), ['should the count skip a holiday?', 'where does it stand?'])
  assert.deepEqual(asks('<h3>B7 The bell</h3><p>Red or blue?</p><h3>S1 The list</h3><p>Long or short?</p><p>Recommended: long</p>'), ['red or blue?', 'long or short?'])
  assert.deepEqual(asks('<h2>What is new</h2><p>All.</p><h2>Shall the bell be red?</h2><p>I suggest red.</p><h2>May a guest see it?</h2>'), ['shall the bell be red?', 'may a guest see it?'])
  assert.deepEqual(asks('Recommended below.\nShall it be blue?\nA line.\nAnother line.\nShall it be long?'), ['shall it be blue?', 'shall it be long?'])
})
test('seat 2.6: closing a chat needs no look, nor does a pointer that stands in the buttons', () => {
  for (const q of ['Is the line right as drawn?', 'Are the two looks fine, or should one go?', 'Has your view changed on which look to keep?', 'Has your usage reset?']) assert.equal(L.quick(q), false, q)
  assert.equal(L.quick('Close this chat and hand off to a fresh one?', ['Close it', 'Keep it open']), true)
  assert.equal(L.pointer('What are your answers?', true, ['1A 2A', 'Not yet']), true); assert.equal(L.pointer('What are your answers?', true, ['1A 2A', 'Drop the bell']), false); assert.equal(L.pointer('What are your answers?', true, []), false)
})
test('seat 2.8: a number and a "not" make another question of the same words', () => {
  const k = (ask) => L.boxParts({ ask })[0].keys[0].k
  assert.notEqual(k('Kept for 30 days?'), k('Kept for 5 days?')); assert.notEqual(k('Should a guest see it?'), k('Should a guest not see it?')); assert.equal(k('Should a guest see it?'), k('**Should a guest see it?**'))
})
test('seat 2.7: only a line that opens like an order is his order of work, and R1 says that the ruling may be missing', () => {
  const line = (t) => ({ kind: 'page', id: 'war §Days', body: `- ${t} [D1].` }), s = L.search([line('The amber line stays as built until the step is live'), line('Once the batch is live, build the day window first'), { kind: 'ruling', id: 'D1', body: '| D1 | x | x | x |' }])
  assert.deepEqual(L.orderLines(s, ['D1'], 'the amber line').length, 1)
  assert.match(L.R1({ parts: ['x?'], near: { rulings: [], order: [], helpers: [], his: [], list }, script: 's' }), /may not be among them/)
})

/* ---------- his typed lines ---------- */
inWorld('from a log with every kind of line, only what he typed or pressed is his', (w) => {
  w.he('All as recommended')
  w.log({ type: 'user', origin: { kind: 'human' }, isMeta: true, message: { content: 'a hook said this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, isSidechain: true, message: { content: 'a helper was sent this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, isCompactSummary: true, message: { content: 'This session is being continued' } })
  w.log({ type: 'user', message: { content: 'a tool gave this' } })
  w.log({ type: 'user', origin: { kind: 'agent' }, message: { content: 'another chat sent this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, message: { content: [{ type: 'text', text: '<system-reminder>\nnot his\n</system-reminder>' }, { type: 'text', text: 'Merge live' }] } })
  w.log({ type: 'assistant', message: { content: [{ type: 'text', text: 'the "human" said' }] } })
  assert.deepEqual(S.his(`${w.projects}/p/${SESSION}.jsonl`).map((h) => h.text), ['All as recommended', 'Merge live'])
})
inWorld('find 3.8: a log is read in pieces, a line longer than a piece whole, its last line without an end; one that is not there is null', (w) => {
  const p = w.put(`${w.dir}/big.jsonl`, ['short "human" é', 'x'.repeat(5000) + '"human"' + 'y'.repeat(5000), 'other', '', 'last "human"'].join('\n'))
  assert.deepEqual([...S.linesOf(p, '"human"', 64)].map((l) => l.length), [15, 10007, 12])
  assert.deepEqual([...S.linesOf(p, null, 64)].map((l) => l.length), [15, 10007, 5, 12])
  assert.equal(S.his(`${w.dir}/gone.jsonl`), null)
})

inWorld('seat 1.1: what he types while the chat works is his too, as the app stores it; what another chat or a task sends is not', (w) => {
  const put = (attachment) => w.log({ type: 'attachment', attachment: { type: 'queued_command', ...attachment } })
  put({ prompt: 'stop and look at this', origin: { kind: 'human' } }); put({ prompt: [{ type: 'text', text: 'as a list' }], origin: { kind: 'human' } })
  put({ prompt: 'a task ended', origin: { kind: 'task-notification' } }); put({ prompt: 'no origin "human"' })
  assert.deepEqual(S.his(`${w.projects}/p/${SESSION}.jsonl`).map((h) => h.text), ['stop and look at this', 'as a list'])
})
/* ---------- the pages and the boxes ---------- */
const asks = (raw) => L.pageParts(raw).map((p) => p.ask)
test('the amber page and the meetings page: every sentence that asks, looked up by the line it stands on', () => {
  assert.equal(L.pageAsks(amber), true); assert.deepEqual(asks(amber), ['build it as drawn?', 'decide: build it as drawn here?', 'say which part, and how you want it.'])
  assert.match(L.pageParts(amber)[0].search[0], /^question 4\. the amber line moves above the buttons/)
  const p = L.pageParts(meetings)
  for (const q of [/^may the button put it back\?$/, /^question 1 · may the button put the meeting back\?$/, /^decide: may "→ ground" put sync back/, /^who earns oil\?$/, /^question 3 · do these three notes read right\?$/]) assert.ok(p.some((x) => q.test(x.ask)), String(q))
  assert.match(p[0].search[0], /^question 1\. a shared meeting was taken off a published day/)
})
test('find 2.3: pages headed "Q4 …?", "Question A", or that suggest, recommend or say pick one are seen as asking', () => {
  for (const [html, want] of [['<h2>Q4 Where does the line stand?</h2><p>Suggested: A</p><h2>Q5: which colour?</h2>', ['q4 where does the line stand?', 'q5: which colour?']], ['<h2>Question A: where?</h2><p>Pick a place.</p>', ['question a: where?']], ['<p>Where does it stand?</p><p>I recommend the top.</p>', ['where does it stand?']], ['<p>Where does it stand?</p><p>Pick one.</p>', ['where does it stand?']], ['Shall it be blue?\nRecommended: yes', ['shall it be blue?']]]) { assert.equal(L.pageAsks(html), true, html); assert.deepEqual(asks(html), want, html) }
  for (const t of ['How do I sign in? Press the button.', 'A report. Nothing to decide.', '<h1>What was built</h1><p>All of it, as recommended.</p>', 'Question a man on duty and he will say so.']) assert.equal(L.pageAsks(t), false, t)
})
test('a question holds the words from its line to the next that asks; the same sentence twice is one question', () => {
  assert.deepEqual(L.pageParts('# The plan\n\nIt is long.\n\nShall it be blue?\n\nDecide by Friday.\n\nThe end.').map((p) => [p.ask, p.text]), [['shall it be blue?', 'shall it be blue? decide by friday. the end.']])
  assert.deepEqual(asks('Shall we also drop the Undo of leave?\nQuestion 1. Blue?\nyes or no\nBlue?'), ['shall we also drop the undo of leave?', 'blue?'])
})
test('find 2.15: pictures held inside a page weigh nothing', () => {
  const at = Date.now(), p = L.pageParts(amber.replace('</main>', `<img src="data:image/png;base64,${'QUJD'.repeat(2e6)}"></main>`))
  assert.deepEqual(p, L.pageParts(amber)); assert.ok(Date.now() - at < 2000)
})
test('words parted on the page only by their look are not run together', () => {
  assert.match(L.pageParts('<main><p>Put it back?<span>Recommended: A, yes.</span> The <b>row</b>s stay.</p></main>')[0].text, /^put it back\? recommended: a, yes\. the rows stay\.$/)
})
test('find 2.2 and 1.12: an edit that asks is seen behind any tag; one that asks nothing is not', () => {
  for (const t of ['<p>Build it as drawn?</p>', '<li>Keep it?</li>', '<span>Keep it?</span>', '<td>Keep it?</td>', 'as drawn?</h2>', '<li><b>Question 4.</b> The line moves, or say if not']) assert.equal(L.editParts(t).length, 1, t)
  for (const t of ['It is built.', '<li>Done</li>', '']) assert.equal(L.editParts(t).length, 0, t)
})
test('find 2.14: buttons that each do something are a choice, whatever stands above them', () => {
  for (const b of [['Merge live'], ['Merge live', 'Not yet'], ['Yes, merge', 'No, wait'], []]) assert.equal(L.quick('Merge live?', b), true, b.join())
  assert.equal(L.quick('Merge live?', ['Merge with A', 'Merge with B']), false); assert.equal(L.quick('Low or Medium?', ['Low', 'Medium']), true)
})
test('a box is its ask with its buttons; one with no ask has no part', () => {
  assert.match(L.boxParts(boxes['05:06'])[0].search[1], /11 of its 950 tests fail/); assert.doesNotMatch(L.boxParts(boxes['05:06'])[0].text, /950/)
  assert.equal(L.boxParts(boxes['05:06'])[0].text, 'which way for the stopped undo piece? 1: small cure only 2: finish the wide one')
  assert.deepEqual(L.boxParts(boxes['06:45']), [])
  assert.equal(L.cardParts({ questions: [{ question: 'A?', options: [{ label: 'x', description: 'y' }] }, { question: 'B?', options: [] }] }).length, 2)
})
test('the boxes that point at a page are pointers, the one that asks is not; find 2.4: nor one with a second question in it', () => {
  const up = true
  for (const b of ['06:54', '07:28', '07:39']) assert.equal(L.pointer(boxes[b].ask, up), true, b)
  for (const q of ['Take 1A?', 'All as recommended: 1A, 2B and 3A?', 'Ok to go with 1A and 2A?']) assert.equal(L.pointer(q, up), true, q)
  for (const q of [boxes['07:49'].ask, 'Take 1A, or should 142 manage 149\'s leave too?', '1A, and shall I build the wide cure of Undo too?', 'Take 1C instead and drop the note altogether?', 'All as recommended?']) assert.equal(L.pointer(q, up), false, q)
})
test('the quick lane: merge live, hand over, what he has done', () => {
  for (const q of ['Merge the note about Bitdefender live?', 'Have you pressed your free usage reset?', 'Close this chat and hand off to a fresh one?', 'Are you done with Ranger and Saber, so I can switch?',
    'Merge live?', 'Shall I merge pull request 900 live now?', 'Low or Medium?', 'Did you press Retry?', 'Have you signed in?', 'All green. Merge it live?',
    // find 1.13: the common forms of the same
    'Ready to merge live?', 'Shall we merge live?', 'Is it OK to merge live?', 'Can I merge this live?', 'Did you see the preview?', 'Have you pasted the line?', 'Have you run the line I gave you?']) assert.equal(L.quick(q), true, q)
  for (const q of ['Build it as drawn?', 'Have you decided where the amber line goes?', 'Shall I build the amber line above the buttons and merge it live?',
    'Should 142 hand over the meeting to 149 when a man moves?', 'Tell me once you are signed in', 'Merge live? Shall it be blue?', 'Merge it before the walk and go live?', 'Have you tried it, and shall I keep it?', 'Close the window when he presses Undo?',
    // find 2.4: a second decision riding along
    'Have you tried it, and do you want it kept?', 'Have you tried both looks, and which do you want?', 'Are you done with the phone layout, or is it to be wider?', 'Did you close on A or on B for the amber line?', 'Choose A or B for the amber line. Merge live?', 'Have you seen how it should look?']) assert.equal(L.quick(q), false, q)
})

/* ---------- "the same question" ---------- */
const chat = () => {   // the boxes a chat sends, one after another, as the guard notes them: true, it went through; false, it was shown the look
  const lines = []
  let now = NOW
  return (ask, { kind = 'ask', wait = MIN, recap = '' } = {}) => { now += wait; const [p] = L.boxParts({ ask, recap }), way = L.goes(p, lines, kind, now); if (!way) lines.push({ at: now, kind, h: p.h, keys: p.keys }); return way }
}
test('once: sent again it goes, and so it does again and again; a day later it is shown the look anew', () => {
  const send = chat(), q = 'Which way for the stopped Undo piece? 1: small cure only 2: finish the wide one'
  assert.deepEqual([send(q), send(q), send(q.toUpperCase()), send(q, { kind: 'draw' }), send(q), send(q, { wait: DAY + 1 })], [false, true, true, false, true, false])
})
test('mended as the look asks, with a ruling named beside it, it goes through; a question like it is another question', () => {
  for (const [q, more] of [['Which way for the stopped Undo piece?', 'He ruled that Undo reaches only the squadron in view, which says nothing of a refused one.'], ["May 142's own admin manage 142's meeting when a 149 man is named in it?", 'You ruled that a meeting stays on the squadron it was filed on; it does not say who may change it.'], ['Turn Bitdefender off for the work folder?', 'You ruled nothing on it yet, and the nearest, about the checks on this PC, is silent.']]) {
    const send = chat()
    assert.deepEqual([send(q), send(`${q} ${more}`), send(`${more} ${q}`), send(q, { recap: more })], [false, true, true, true], q)
  }
  const send = chat()
  assert.deepEqual(["May 142's own admin see 149's leave on the Leave War?", "May 142's own admin change 149's leave on the Leave War?", 'Should the bell be red?'].map((q) => send(q)), [false, false, false])
  const long = Array.from({ length: 60 }, (_, i) => `word${i}x`).join(' '); assert.equal(send(`May 142's own admin see 149's leave, and ${long}?`), false, 'never a page of others that happen to hold its words')
})
test('words that are all small ones still go through the second time', () => {
  const send = chat(); assert.deepEqual([send('Ok?'), send('Ok?'), send('So?'), send('???'), send('???')], [false, true, false, false, true])
})

/* ---------- the search and the list ---------- */
const units = JSON.parse(fixture('list.json'))
test('a ruling any branch holds as replaced is in no short list', () => {
  const words = 'the pictures of the real app and every mock-up'
  assert.ok(L.search(units.map((u) => ({ ...u }))).rulings(words).slice(0, 12).includes('D4343'))
  assert.ok(!L.search(units.map((u) => ({ ...u })), ['D4343']).rulings(words).includes('D4343'))
})
test('his order of work: only a line that itself begins "Once", whatever lines are nearer by their words', () => {
  const line = (t, d) => ({ kind: 'page', id: 'war §Days', body: `- ${t} [${d}].` })
  const s = L.search([1, 2, 3, 4, 5].map((n) => line(`The amber line above the buttons, number ${n}, stays as it is until the step is built`, 'D1')).concat(line('Once the batch is live, build the day window first', 'D2'), line('The amber line is amber', 'D3')))
  const out = L.orderLines(s, ['D1', 'D3'], 'the amber line above the buttons')
  assert.equal(out.length, 1); assert.match(out[0], /^Once the batch is live/)
})
test('the look over several questions gives each its nearest rulings in turn', () => {
  const s = { rulings: (t) => t === 'a' ? ['D1', 'D2', 'D3', 'D4'] : ['D9', 'D1', 'D8', 'D7'] }
  assert.deepEqual(L.shortList(s, ['a', 'b'], 5), ['D1', 'D9', 'D2', 'D3', 'D8'])
  assert.deepEqual(L.shortList(s, ['a'], 12), ['D1', 'D2', 'D3', 'D4'])
})
inWorld('the lookups: near, a row, a replaced row, a row of this folder alone, a section, an item, the list', async (w) => {
  assert.match((await go(w, 'near', 'the amber line and the buttons in the drag window')).out, /^D4271 /m)
  assert.match((await go(w, 'near', 'kettle before the brief')).out, /^D9001 [\s\S]*\[KETTLE-JOB\]/m)
  assert.match((await go(w, 'row', 'D4343')).out, /^REPLACED OR SPENT, not in force:\n\| D4343 /)
  assert.match((await go(w, 'row', 'D9001')).out, /^\| D9001 \|/)
  assert.match((await go(w, 'section', 'kettle')).out, /## The kettle\n- The kettle goes on/)
  assert.match((await go(w, 'item', 'KETTLE-JOB')).out, /Put the kettle on/)
  assert.match((await go(w, 'today')).out, /man-moved: nobody can move a man/)
  assert.equal((await go(w, 'row', 'D9')).code, 2)
  assert.match((await go(w, 'look', 'Where should the amber line and the buttons stand in the drag window?')).out, /D4271 /)
})
const row = (d, his, mean) => `| ${d} | 25 Dec 26 | *"${his}"* | **${mean}** | a page |\n`
/** a little project with branches on "origin" */
const project = (w) => {
  const git = (...a) => execFileSync('git', ['-C', w.app, ...a], { stdio: 'pipe', encoding: 'utf8' })
  git('init', '-q', '-b', 'main'); git('config', 'user.email', 'a@example.invalid'); git('config', 'user.name', 'a'); git('config', 'core.autocrlf', 'false')
  w.put(`${w.app}/.claude/decisions-full/a.md`, row('D1', 'yes', 'The first rule, as it stood at the start.') + row('D2', 'no', 'The second rule stands until it is replaced.') + row('D5', 'the kettle first', 'The fifth rule here is about the kettle and its place.'))
  w.put(`${w.app}/DECISIONS-ARCHIVE.md`, ''); w.put(`${w.app}/OUTSTANDING-ARCHIVE.md`, '')
  git('add', '-A'); git('commit', '-qm', 'a'); git('branch', 'old'); git('commit', '-qm', 'later', '--allow-empty')
  git('checkout', '-qb', 'other')
  w.put(`${w.app}/.claude/decisions-full/a.md`, row('D1', 'yes', '— NARROWED BY D3.** **The first rule, as it stands now.') + row('D7', 'later', 'A rule that stands on another branch alone.'))
  w.put(`${w.app}/DECISIONS-ARCHIVE.md`, row('D2', 'no', '— REPLACED BY D1. The second rule.') + row('D5', 'the time limit may go', 'The other fifth rule, about GitHub’s time limit, replaced.')); w.put(`${w.app}/OUTSTANDING-ARCHIVE.md`, '### [KETTLE-JOB] The kettle — DONE\n')
  git('add', '-A'); git('commit', '-qm', 'b'); git('checkout', '-q', 'main')
  for (const b of ['main', 'other', 'old']) git('update-ref', `refs/remotes/origin/${b}`, b)
  return git
}
inWorld('the list is read from main and every branch main does not hold: a finished or replaced one dropped, one ruling told twice once', async (w) => {
  project(w)
  const l = S.buildList({ root: w.app, now: w.now }), of = (id) => l.units.filter((u) => u.id === id)
  assert.equal(l.branches, 2, 'the branch main holds already is not read')
  assert.deepEqual(of('D1').map((u) => /NARROWED/.test(u.body)), [true], 'the copy with the mark')
  assert.equal(of('D7').length, 1); assert.equal(of('KETTLE-JOB').length, 0)
  assert.ok(l.units.some((u) => u.kind === 'page' && /kettle goes on/.test(u.body)))
  assert.equal((await go(w, 'list', '--refresh')).code, 0)
  const near = (await go(w, 'near', 'the second rule stands until it is replaced')).out
  assert.doesNotMatch(near, /^D2 /m); assert.match((await go(w, 'near', 'a rule on another branch alone')).out, /^D7 /m); assert.match(near, /2 branches/)
})
inWorld('find 2.11: a number archived on one branch does not hide another ruling of the same number, and `row` prints the live one first', async (w) => {
  project(w); await go(w, 'list', '--refresh')
  assert.match((await go(w, 'near', 'the kettle and its place')).out, /^D5 .*kettle/m)
  assert.match((await go(w, 'row', 'D5')).out, /^\| D5 .*about the kettle[\s\S]*REPLACED OR SPENT, not in force:\n\| D5 .*time limit/)
  assert.match((await go(w, 'row', 'D2')).out, /^REPLACED OR SPENT/)
})
inWorld('D4642: the list keeps where a row stands: one on another branch alone is said to be so by `near` and `row`; for the page check one replaced there stays replaced', async (w) => {
  const git = project(w); git('checkout', '-qb', 'third', 'other'); git('commit', '-qm', 'c', '--allow-empty', '--date', '2030-01-01T00:00:00Z'); git('update-ref', 'refs/remotes/origin/third', 'third'); git('checkout', '-q', 'main'); await go(w, 'list', '--refresh')
  const l = S.buildList({ root: w.app, now: w.now }), D7 = l.units.find((u) => u.id === 'D7'); assert.equal(D7.on.length, 2); assert.equal(D7.on[1], 1); assert.equal(l.units.find((u) => u.id === 'D1').on, undefined)
  const said = /NOT ON THIS BUILD: its row stands on (?:other|third) and 1 more/; assert.match((await go(w, 'near', 'a rule on another branch alone')).out, new RegExp(`^D7 [^\\n]*${said.source}`, 'm')); assert.match((await go(w, 'row', 'D7')).out, said)
  for (const c of [['near', 'the first rule as it stands'], ['row', 'D1']]) { const its = /^(?:\| )?D1 [^\n]*/m.exec((await go(w, ...c)).out)?.[0]; assert.ok(its, c[0]); assert.doesNotMatch(its, /NOT ON THIS BUILD/) }
  const two = (await go(w, 'row', 'D2')).out; assert.match(two, /^REPLACED OR SPENT/); assert.match(two, /Replaced on (?:other|third) and 1 more only: in force on this build:\n\| D2 [^\n]*stands until it is replaced/)
  // in the folder of the branch that holds it, the row is of that build; so is one written here a moment ago
  git('checkout', '-q', 'other'); assert.doesNotMatch((await go(w, 'row', 'D7')).out, /NOT ON THIS BUILD/); assert.doesNotMatch((await go(w, 'row', 'D2')).out, /in force on this build/)
})
inWorld('find 3.6: reading the list anew never asks the network, and leaves no lock', async (w) => {
  const git = project(w)
  git('remote', 'add', 'origin', `${w.dir}/nowhere`)
  const trace = `${w.dir}/trace.txt`; process.env.GIT_TRACE = trace
  try { assert.equal((await go(w, 'list', '--refresh')).code, 0) } finally { delete process.env.GIT_TRACE }
  assert.doesNotMatch(readFileSync(trace, 'utf8'), /\b(?:fetch|remote-|ls-remote)/)
  assert.deepEqual(readdirSync(w.home).filter((n) => /lock|tmp/.test(n)), [])
})

/* ---------- the store ---------- */
const store = (w, more = {}) => S.store({ home: w.home, now: w.now, ...more })
inWorld('find 1.2 and 3.5: a file another chat holds open is replaced once it lets go; if it never does, no copy is left behind', async (w) => {
  const s = store(w), p = `${w.home}/handback/x.json`
  s.write('handback/x.json', { refused: 0 })
  // another process reads it, on Windows without leave to replace it, for half a second
  const hold = (ms) => spawn(process.execPath, ['-e', `const fs=require('fs');const f=fs.openSync(${JSON.stringify(p)},'r');process.stdout.write('open');setTimeout(()=>fs.closeSync(f),${ms})`], { stdio: ['ignore', 'pipe', 'ignore'] })
  const h = hold(400); await once(h.stdout, 'data')
  s.write('handback/x.json', { refused: 1 })
  assert.equal(s.read('handback/x.json').refused, 1)
  await once(h, 'exit')
  mkdirSync(`${w.home}/handback/dir.json`)   // a name that can never be replaced by a file
  writeFileSync(`${w.home}/handback/dir.json/in`, '')
  assert.throws(() => s.write('handback/dir.json', 1))
  assert.deepEqual(readdirSync(`${w.home}/handback`).filter((n) => /tmp/.test(n)), [])
})
inWorld('find 3.7: old files go when the list is read anew, new ones and what is not the gate\'s stay', async (w) => {
  project(w)
  const old = (n, days) => { const p = w.put(`${w.home}/${n}`, '{}\n'), t = (Date.now() - days * DAY) / 1000; utimesSync(p, t, t); return n }
  const gone = [old('looked/a.jsonl', 31), old('finds/a.jsonl', 31), old('handback/a.json', 31), old('log-2026-01.jsonl', 61), old('list-app.json.9.tmp', 2)], stay = [old('looked/b.jsonl', 29), old('finds/b.jsonl', 1), old('log-2026-12.jsonl', 40), old('list-app.json.8.tmp', 0), old('mine.txt', 400)]
  await go(w, 'list', '--refresh')
  for (const n of gone) assert.equal(existsSync(`${w.home}/${n}`), false, n)
  for (const n of stay) assert.equal(existsSync(`${w.home}/${n}`), true, n)
})
inWorld('D4599: a sending laid out for its reviewer goes with its order after a fortnight, the whole folder; a newer one, and a folder that is not the gate\'s, stay', async (w) => {
  project(w); const old = (n, days) => { w.put(`${w.home}/orders/${n}/img/a.png`, 'x'); const t = (Date.now() - days * DAY) / 1000; utimesSync(`${w.home}/orders/${n}`, t, t); return `${w.home}/orders/${n}` }, gone = old('P-0123abcd-page', 15), stay = [old('P-1123abcd-page', 13), old('mine-page', 400)]
  await go(w, 'list', '--refresh'); assert.equal(existsSync(gone), false); for (const p of stay) assert.ok(existsSync(`${p}/img/a.png`), p)
})
inWorld('seat 1.6: half a line left by a full disk does not swallow the next', (w) => {
  const s = store(w); w.put(`${w.home}/looked/x.jsonl`, '{"at":1,"ki'); s.note('x', [{ kind: 'ask', h: 1, w: [] }])
  assert.deepEqual(s.looked('x').map((l) => l.h), [1])
})
inWorld('seat 3.1: a reading of the branches that fails keeps the list there is; a list of no branch counts as none', async (w) => {
  const was = readFileSync(`${w.home}/list-app.json`, 'utf8')
  assert.equal((await go(w, 'list', '--refresh')).code, 1, 'no git here'); assert.equal(readFileSync(`${w.home}/list-app.json`, 'utf8'), was)
  project(w); execFileSync('git', ['-C', w.app, 'update-ref', '-d', 'refs/remotes/origin/main']); assert.equal((await go(w, 'list', '--refresh')).code, 1, 'no main')
  w.put(`${w.home}/list-app.json`, JSON.stringify({ at: w.now, branches: 0, units: [], deadRows: {} })); assert.match((await go(w, 'near', 'kettle')).out, /only this folder was searched/)
})
inWorld('seat 3.4: lists and locks nobody has touched for a month go too', async (w) => {
  project(w); const t = (Date.now() - 31 * DAY) / 1000
  for (const n of ['list-old.json', 'list-old.json.lock']) utimesSync(w.put(`${w.home}/${n}`, '{}'), t, t)
  assert.equal((await go(w, 'list', '--refresh')).code, 0); assert.deepEqual(readdirSync(w.home).filter((n) => /old/.test(n)), [])
})
inWorld('every report of a helper is kept for its file, the newest first; one over fourteen days old is not', (w) => {
  const s = store(w), f = (at, n) => ({ at, agent: 'a1', ...FIND(n) })
  s.append(`finds/${SESSION}.jsonl`, [f(w.now - 20 * DAY, 9), f(w.now - 2 * DAY, 1), f(w.now - 2 * DAY, 2), f(w.now - DAY, 3), { at: w.now, agent: 'a1', state: 'NONE', line: '' }, { at: w.now, agent: 'a2', state: 'HIS TO DECIDE', line: 'x' }])
  assert.deepEqual(s.reports().map((r) => r.finds.map((x) => x.n ?? '')), [[''], ['3'], ['1', '2']])
})

/* ---------- the list of what nobody can do today ---------- */
const md = ({ one = ['| `man-moved` | move a man | no screen | `moveman` | [NEW-JOB] |'], after = '' } = {}) => ['# The list', '', '## Part 1. What nobody can do today', '', '| Name | Nobody can | Why | Gives it away | Ends when |', '|---|---|---|---|---|', ...one, '', '## Part 2. Ruled', '', '| Name | He has ruled | Today | Ends when |', '|---|---|---|---|', '| `undo-inputs` | a | b | [X] |', '', '## The test that holds each line', '', '| Name | Test file | Title |', '|---|---|---|', '| `man-moved` | `src/a.test.ts` | `here \\| there` |', after].join('\n')
test('find 3.9: the list says what is wrong with it: a line it cannot read, a name twice, a cell too few, a table outside its parts', () => {
  assert.deepEqual(L.readList(md()).bad, []); assert.deepEqual(list.bad, [])
  assert.equal(L.readList(md()).tests[0].title, 'here | there', 'a mark with a backslash before it parts no cells')
  const says = (o, why) => assert.match(L.readList(md(o)).bad.join('\n'), why)
  const line = '| `man-moved` | move a man | no screen | `moveman` | [NEW-JOB] |'
  assert.deepEqual(L.readList(md({ one: [line.slice(0, -2)] })).bad, [], 'a row without its last mark is a row')
  assert.deepEqual(L.readList(md({ one: [line, ' | `two-moons` | see two | none | `moon` | [X] |'] })).cannot.map((x) => x.name), ['man-moved', 'two-moons'], 'so is one set in by a space')
  says({ one: [line, line] }, /`man-moved` stands twice/); says({ one: ['| `man-moved` | move a man | no screen | [NEW-JOB] |'] }, /4 cells/)
  says({ one: ['| man-moved | move a man | no screen | `x` | [NEW-JOB] |'] }, /a line it cannot read/)
  says({ after: '## Part 3. More\n\n| Name | a |\n|---|---|\n| `two-moons` | x |\n' }, /outside its three tables/)
})

/* ---------- the count ---------- */
test('the two typed questions of 06:21:40 are counted; a quick one and a quoted one are not', () => {
  const q = L.proseQuestions(fixture('closing-0621.md'))
  assert.equal(q.length, 2); assert.match(q[1], /^Shall I go ahead with 1 for the Undo of leave/)
  assert.deepEqual(L.proseQuestions('Merge live?\n> Shall I build it?\nYou asked "Shall I build it?" and I did.'), [])
})
inWorld('score counts doors, lanes, typed questions and a question in a box\'s own summary, and what the gate cost', async (w) => {
  const at = new Date(w.now - MIN).toISOString()
  const says = (id, content, usage = { output_tokens: 200 }, more = {}) => ({ type: 'assistant', timestamp: at, message: { id, usage, content, ...more } })
  const told = (text, id = 'h') => ({ type: 'user', timestamp: at, message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: /^ASK GATE/.test(text), content: text }] } }), hand = [{ type: 'tool_use', id: 'h', name: 'SubagentHandback', input: { message: 'x' } }]
  const lines = (p, ls) => w.put(`${w.projects}/p/${p}.jsonl`, ls.map((l) => JSON.stringify(l)).join('\n') + '\n')
  lines(SESSION, [
    told('ASK GATE (his D4568, D4573): stopped once', 'a file it read'), says('m0', [{ type: 'tool_use', id: 'b', name: 'mcp__ccd_turn__wrap_up', input: { ask: 'Blue?', recap: 'It is built. Shall I also build the wide one?' } }]), told('ASK GATE (his D4568, D4573): stopped once', 'b'),
    says('m1', [{ type: 'tool_use', name: 'mcp__ccd_turn__wrap_up', input: { ask: 'Blue?' } }]), told('shown'),
    says('m2', [{ type: 'text', text: fixture('closing-0621.md') }], { output_tokens: 200 }, { stop_reason: 'end_turn' })])
  // a helper sent on again after its report has not been refused; one whose report the gate refused has
  const helper = (id, back) => lines(`${SESSION}/subagents/agent-${id}`, [{ type: 'user', message: { content: 'Read it.' } }, says(id + '1', hand), told(back), says(id + '2', hand)])
  helper('asenton0000000001', 'Delivered.'); helper('arefused000000001', 'ASK GATE (his D4573): your report is not delivered yet; the next send goes through whatever it holds.')
  store(w).log({ session: SESSION, door: 'mcp__ccd_turn__wrap_up', lane: 'refused', rule: 'R1' }); store(w).log({ session: SESSION, door: 'Agent', lane: 'free' })
  const r = await go(w, 'score', '--days', '2')
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /typed questions: 3\b/i); assert.match(r.out, /Shall I go ahead with 1/); assert.match(r.out, /in the box's summary: Shall I also build/); assert.match(r.out, /R1: 1/); assert.match(r.out, /refused: 1/)
  assert.match(r.out, /Orders that name no report: 1/)
  // seven steps of 1,000: one sent the box again, one the report
  assert.match(r.out, /28\.6% \(questions and orders sent again 14\.3%, reports sent again 14\.3%, the words handed to helpers 0\.0%\)/)
})
inWorld('find 3.4: check says what the guard would do with a hook\'s words, by a file or by its input, and leaves nothing behind', async (w) => {
  const text = JSON.stringify(w.input('mcp__ccd_turn__wrap_up', boxes['05:06']))
  const before = readdirSync(w.home), script = fileURLToPath(new URL('./ask-gate.mjs', import.meta.url))
  w.put(`${w.dir}/in.json`, text)
  assert.match((await go(w, 'check', `${w.dir}/in.json`)).out, /^Refused:\nASK GATE \(his D4568, D4573\): stopped once/)
  const r = spawnSync(process.execPath, [script, 'check', '-'], { input: text, cwd: w.app, encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' } })
  assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /^Refused:\nASK GATE/)
  assert.deepEqual(readdirSync(w.home), before)
})
test('the head of the commands says each one there is, and a wrong one is told them', async () => {
  const head = readFileSync(new URL('./ask-gate.mjs', import.meta.url), 'utf8').split('\nimport ')[0], out = (await run(['nonsense'], S.realWhere())).out
  for (const c of /commands: ([\w, ]+)/.exec(out)[1].split(', ')) assert.match(head, new RegExp(`^//     ${c.trim()} `, 'm'), c)
})
test('only a title that draws for him makes a drawing order: real titles of six days, caught and not', () => {
  const order = 'You are a fresh helper. Your whole order is the file named below: do exactly what it says.', by = (t) => L.drawing(order, null, false, t)
  for (const t of ["Draw the morning's questions page", 'Pictures and draft question card', 'Pictures for the missing box question', 'Draft the questions page and its pictures', 'Job 1: OIL pictures and question page',
    'Job 4: pictures for the other five questions', 'Correct the questions page', "Make the owner's morning page", 'Add two questions to the morning page', 'Draft two questions for his page', "Marked pictures for the owner's list", 'Mock-up: the drag window without a list']) assert.ok(by(t), t)
  for (const t of ["Rethink the bell list's closing design", 'Fable: design and build plan', "Design cure: week view's tap", 'Build design 5', 'Build the practice page and its rehearsal', "Fable's opinion on Question 4", "Fable's view on three questions",
    'What is drawn in front, in a real browser', 'Which trials need no app page', "The page drawer's lines, run 1", 'Two hook facts from the official page', 'Write pointers and organise both pages', 'Place our lines on the new rules page', 'Review the questions page']) assert.ok(!by(t), t)
})
test('a line cut at 200 never ends in half an emoji, which the app could not send', () => {
  assert.ok(L.cut('x'.repeat(198) + '😀 and on it goes').isWellFormed())
})

/* ---------- the last read, of the fixes (25 Dec 26, chat 597) ---------- */
test('the last read, 1.1: however many questions and rulings, the refusal stays under 9,500 letters, its list and its steps whole', () => {
  const near = { rulings: Array.from({ length: 36 }, (_, i) => `D${4000 + i} ${'the bell and its count '.repeat(12)}`), order: Array(4).fill('Once it is live '.repeat(20)), helpers: Array(4).fill('HIS TO DECIDE: ' + 'who may see it '.repeat(20)), his: Array(3).fill('yes to all but the bell '.repeat(12)), list, note: 'The list of rulings: 194 branches, read 40 minutes ago.' }
  for (const n of [1, 15, 40]) {
    const t = L.R1({ parts: Array(n).fill('Shall the bell keep its count on a phone? '.repeat(8)), near, script: S.SCRIPT })
    assert.ok(t.length < 9500, `${n} questions: ${t.length}`); assert.match(t, /D4000 /); assert.match(t, /5\. It is his alone to decide/); assert.match(t, /man-moved/)
  }
  // with a list to fill in (D4594) every number stands, whatever rule is left out for room
  const ids = near.rulings.map((x) => x.slice(0, 5)), lack = { ...L.lacksOf(ids, L.listOf([]), { within: '', version: 'abcd1234' }), names: 'index.html' }, order = L.R6(near, S.SCRIPT, 7000, L.listWords(lack, false, S.SCRIPT)), page = L.R1({ parts: Array(40).fill('Shall the bell keep its count on a phone? '), near, script: S.SCRIPT, list: L.listWords(lack, true, S.SCRIPT) })
  assert.ok(order.length < 7000, String(order.length)); for (const t of [order, page]) assert.match(t, /No mark for: D4000, .*D4035/); assert.ok(page.length < 9500, String(page.length))
  const few = { ...near, rulings: near.rulings.slice(0, 12) }; assert.match(L.R1({ parts: ['Shall it?'], near: few, script: S.SCRIPT }), /D4011 /, 'nothing is dropped that fits')
})
inWorld('the last read, 1.4 and 3.2: a file git cannot find stops the reading, the list there is stays', async (w) => {
  project(w)
  const was = readFileSync(`${w.home}/list-app.json`, 'utf8'), git = (...a) => execFileSync('git', ['-C', w.app, ...a], { encoding: 'utf8' }).trim()
  const id = git('rev-parse', 'refs/remotes/origin/main:.claude/decisions-full/a.md')
  rmSync(`${w.app}/.git/objects/${id.slice(0, 2)}/${id.slice(2)}`, { force: true })
  assert.equal((await go(w, 'list', '--refresh')).code, 1); assert.equal(readFileSync(`${w.home}/list-app.json`, 'utf8'), was)
})
inWorld('the last read, 1.8 and 3.3: a reading that failed is logged, and not started again for ten minutes', async (w) => {
  let started = 0
  const s = () => S.store(w.where), start = () => S.refreshBehind(s(), w.app, w.now, () => { started++ })
  w.now += 60 * MIN; start(); assert.equal(started, 1)
  assert.equal((await go(w, 'list', '--refresh')).code, 1, 'no git here'); assert.equal(w.lanes().at(-1).lane, 'open')
  w.now += 5 * MIN; start(); assert.equal(started, 1); w.now += 6 * MIN; start(); assert.equal(started, 2)
})
test('the last read, 2.8 and 3.4: the order is the first .md it names, a .txt only when it names none', () => {
  assert.equal(L.orderFile('Keep your notes in D:/x/run.txt. Your whole order is D:/x/order.md.'), 'D:/x/order.md')
  assert.equal(L.orderFile('Your whole order is D:/x/order.txt.'), 'D:/x/order.txt')
})
inWorld('the last read, 3: a copy half written goes after a day wherever it lies', async (w) => {
  project(w); const t = (Date.now() - 2 * DAY) / 1000
  for (const d of ['looked', 'finds', 'handback']) utimesSync(w.put(`${w.home}/${d}/x.json.12.tmp`, '{}'), t, t)
  assert.equal((await go(w, 'list', '--refresh')).code, 0); for (const d of ['looked', 'finds', 'handback']) assert.deepEqual(readdirSync(`${w.home}/${d}`), [])
})

/* ---------- the redesign of 25 Dec 26 (a fresh Fable's, after three mends had failed once) ---------- */
test('the redesign, A: a question is a sentence that asks, however the page numbers it; one with no "?" that asks for his word too', () => {
  const asks = (html) => L.pageParts(html).map((p) => p.ask)
  assert.deepEqual(asks('<h1>Day count</h1><h2>Questions</h2><h2><span>1</span>Should the count skip a holiday?</h2><p>Recommended: yes</p><h2><span>2</span>Should it skip a sick day?</h2><h2>B3 Who may see the count?</h2>'), ['should the count skip a holiday?', 'should it skip a sick day?', 'b3 who may see the count?'])
  assert.deepEqual(asks("<h2>1 May a guest see it?</h2><p>Suggested: no</p><h2>2 Two wordings</h2><p>New wording: say if you'd change it.</p>"), ['1 may a guest see it?', "new wording: say if you'd change it."])
  assert.deepEqual(L.editParts('SC DAY asks "REMOVE?" before it goes.'), []); assert.deepEqual(L.editParts('Question 20, in order: the bell'), [])
  assert.equal(L.editParts('Which of these two bells do you want?').length, 1)
})
test('the redesign, A: a pointer holds answers and linking words alone, in the question and on every button, once a page has asked', () => {
  const at = (ask, ...buttons) => L.pointer(ask, true, buttons)
  for (const x of [['Take 1A, 2A and 3A?'], ['What are your answers?', '1A 2A 3A', 'Not yet'], ['How do you want to answer?', '1A, 2B', 'Yes to all']]) assert.equal(at(...x), true, x.join(' / '))
  for (const x of [['Shall guests lose their bell?', '1A', '1B'], ['What are your answers?', '1A 2A 3A', 'Keep the old amber line'], ['What are your answers?', 'Yes'], ['Take 1A and drop the note?']]) assert.equal(at(...x), false, x.join(' / '))
  assert.equal(L.pointer('Take 1A?', false), false, 'no page asked')
})
test('the redesign, A: what sounds like something only he can tell, and is a question to look up', () => {
  for (const [q, ...b] of [['Has your ruling on the amber line changed?'], ['Is the bell for guests switched off?'], ['Merge the new amber line live?', 'Merge live', 'Keep the old amber line']]) assert.equal(L.quick(q, b), false, q)
  assert.equal(L.quick('Merge live?', ['Merge live', 'Keep it open']), true)
})
test('the redesign, C: a range and a letter are kept whole; a sentence is no fault beside its own line, and no find is lost in silence', () => {
  const range = report('FIND 4-5 | NOT THE APP | the draft page', 'FIND 5: the draft says Sync is not back.'); assert.deepEqual(range.problems, []); assert.deepEqual(range.finds.map((f) => f.n), ['4-5'])
  const lost = report('FIND A1 | NOT TODAY others-change', 'FIND B1: Undo sticks.'); assert.equal(lost.problems.length, 1); assert.match(lost.problems[0], /B1/)
  assert.deepEqual(lost.finds.map((f) => [f.n, f.state]), [['A1', 'NOT TODAY'], ['B1', 'UNSORTED']])
  assert.deepEqual(report('FIND 1 | NOT TODAY others-change', 'FIND 2: Undo sticks.', 'FIND 2: it sticks on a phone too.').problems.length, 1, 'said once')
  const reports = [{ agent: 'a1b2c3d4e5f6', at: NOW, finds: [{ n: '4-5', state: 'NOT THE APP', name: '', rulings: [{ d: 'D2593', says: 'ruled, not built' }], line: 'FIND 4-5 | NOT THE APP | x | D2593: ruled, not built' }, { n: 'A1', state: 'NOT TODAY', name: 'man-moved', rulings: [], line: 'FIND A1 | NOT TODAY man-moved' }] }]
  const named = (prompt) => L.findsNamed(prompt, { reports, files: [] }).finds.map((x) => x.find.n)
  assert.deepEqual(named('Mend find 5 of a1b2c3d4e5f6'), ['4-5']); assert.deepEqual(named('Mend find A1 of a1b2c3d4e5f6'), ['A1']); assert.deepEqual(named('Mend find 6 of a1b2c3d4e5f6'), ['4-5', 'A1'], 'no such find: it may mean any'); assert.deepEqual(named('Mend finds 1 to 4 of a1b2c3d4e5f6'), ['4-5'])
})
test('the look finds what a short question is about by the line it stands on; the ruling most of a page\'s searches agree on comes early', () => {
  const p = L.pageParts('<h2>Question 4. The amber line moves above the buttons. Build it as drawn?</h2><p>Recommended: yes</p><p>Say which part.</p>')
  assert.equal(p[0].ask, 'build it as drawn?'); assert.match(p[0].search[0], /^question 4\. the amber line moves above the buttons/); assert.deepEqual(p[1].search, [])
  const lists = { a: ['D1', 'D2', 'D3', 'D9'], b: ['D4', 'D5', 'D9'], c: ['D6', 'D9', 'D7'] }
  assert.deepEqual(L.shortList({ rulings: (t) => lists[t] }, ['a', 'b', 'c'], 5), ['D1', 'D4', 'D6', 'D9', 'D2'])
})

/* ---------- the read of the redesign (25 Dec 26): seat and number ---------- */
test('the read of the redesign, 2.3 and 3.3: an order that names a find by a name its report does not hold carries on them all', () => {
  const reports = [{ agent: 'a1b2c3d4e5f6', at: NOW, finds: ['A1', 'A2'].map((n) => ({ n, state: 'NOT TODAY', name: 'man-moved', rulings: [], line: `FIND ${n} | NOT TODAY man-moved` })) }]
  const named = (prompt) => L.findsNamed(prompt, { reports, files: [] }).finds.length
  assert.equal(named('Cure findings 1 and 2 of a1b2c3d4e5f6'), 2); assert.equal(named('Mend finding D2593 of a1b2c3d4e5f6'), 2); assert.equal(named('Mend find A1 of a1b2c3d4e5f6'), 1)
})
test('the read of the redesign, 2.5: a line of the form with no number is said, never lost', () => {
  const r = report('FIND 1 | NOT TODAY others-change', 'FIND A | NOT TODAY man-moved'); assert.equal(r.problems.length, 1); assert.equal(r.finds.length, 2)
  assert.deepEqual(report('FIND #2 | NOT TODAY man-moved').finds.map((f) => [f.n, f.state]), [['2', 'NOT TODAY']])
  assert.deepEqual(report('FIND 1 | NOT TODAY others-change', 'The form is FIND <n> | TODAY | who ; where ; what').problems, [])
})
test('the read of the redesign, 3.1 and 3.8: a part is all its words, those past the first 1,000 letters too; each of its questions was to be shown', () => {
  const long = 'the bell counts what waits for him and nothing else, '.repeat(25), one = (q) => L.pageParts(`${long}${q}`)[0]
  assert.notEqual(one('Shall it stay?').h, one('Shall it go?').h); assert.equal(one('Shall it stay?').text.length, 1000); assert.ok(one('Shall it stay?').search.every((t) => t.length <= 1000))
  const note = (ask) => { const [p] = L.boxParts({ ask }); return { at: NOW, kind: 'ask', h: p.h, keys: p.keys } }, first = 'May a guest see the leave of 149 on the Leave War?', second = 'May a member see the leave of 142 on the Leave War?'
  assert.equal(L.goes(L.boxParts({ ask: `${first} ${second}` })[0], [note(first)], 'ask', NOW), false, 'one of two shown'); assert.equal(L.goes(L.boxParts({ ask: `${first} ${second}` })[0], [note(first), note(second)], 'ask', NOW), true)
})
test('the read of the redesign, 3.5 and 3.6: thousands of questions neither hold it up nor push the steps out of the refusal', () => {
  const at = Date.now(), ps = L.pageParts(`${Array.from({ length: 3000 }, (_, i) => `Shall bell ${i} stay red?`).join(' ')}\n${'Recommended: it stays as it is.\n'.repeat(60000)}`)
  assert.equal(ps.length, 3000); assert.ok(Date.now() - at < 3000, String(Date.now() - at))
  const t = L.R1({ parts: ps.slice(0, 300).map((p) => p.ask), near: { rulings: ['D1 x'], order: [], helpers: [], his: [], list, note: '' }, script: S.SCRIPT }); assert.ok(t.length < 9500, String(t.length)); assert.match(t, /and 260 more/)
})
inWorld('the read of the redesign, 3.4: git has lost a folder or a file that main holds: the list there is stays', async (w) => {
  project(w); const git = (...a) => execFileSync('git', ['-C', w.app, ...a], { encoding: 'utf8' }).trim(), was = readFileSync(`${w.home}/list-app.json`, 'utf8')
  const id = git('rev-parse', 'refs/remotes/origin/main:OUTSTANDING.md'); rmSync(`${w.app}/.git/objects/${id.slice(0, 2)}/${id.slice(2)}`, { force: true })
  assert.equal((await go(w, 'list', '--refresh')).code, 1); assert.equal(readFileSync(`${w.home}/list-app.json`, 'utf8'), was)
})
test('the read of the redesign, 3.8: a range of more than a hundred is its two ends', () => {
  assert.equal(L.labelsOf('1-100').length, 100); assert.deepEqual(L.labelsOf('1-5000'), ['1', '5000'])
})
test('the read of the redesign, 1.5: a short end of a range takes the letter of its first; one that cannot be counted means all', () => {
  const reports = [{ agent: 'a1b2c3d4e5f6', at: NOW, finds: ['A1', 'A2', 'A3', 'B9'].map((n) => ({ n, state: 'NOT TODAY', name: 'man-moved', rulings: [], line: `FIND ${n} | NOT TODAY man-moved` })) }]
  const named = (prompt) => L.findsNamed(prompt, { reports, files: [] }).finds.map((x) => x.find.n)
  assert.deepEqual(named('Mend finds A1-3 of a1b2c3d4e5f6'), ['A1', 'A2', 'A3']); assert.deepEqual(named('Mend finds 1.1 to 1.4 of a1b2c3d4e5f6'), ['A1', 'A2', 'A3', 'B9'])
})

/* ---------- the second redesign of 25 Dec 26 (a fresh Opus's, D4551): a shown question is looked for in the new words, backwards from its "?" ---------- */
test('the second redesign: a real question is never hidden by quotation marks, an app\'s own word asks nothing', () => {
  for (const html of ['<p>The strip is 6" high. Should 149 see it? I recommend yes. The desk one is 5" high.</p>', '<p>Question 3: “Should 149 see it?” A (recommended).</p>', '<p>The note says “nothing was saved because the week you had open was changed by somebody else while you typed”. Shall it stay? Then “Save” goes. Pick one.</p>']) assert.equal(L.pageAsks(html), true, html)
  assert.equal(L.pageAsks('<p>It asks “Is this him?” before it goes, and says “REMOVE?” on a phone. I chose one.</p>'), false)
  assert.equal(L.quick('You said "all of it, tonight." Merge live?'), true)
})
test('the second redesign: the refusals say in a clause what must stay as it is', () => {
  const near = { rulings: [], order: [], helpers: [], his: [], list, note: '' }
  assert.match(L.R1({ parts: ['Shall it?'], near, script: S.SCRIPT }), /if each question named here stays word for word/); assert.match(L.listWords({ missing: ['D1'], odd: [], unsaid: [] }, false, S.SCRIPT), /goes through once each ruling shown is held against the order and marked/)
})
test('the end read, 3.1: a long run of marks does not hold a call up', () => {
  const at = Date.now(); L.boxParts({ ask: `Shall it stay? ${'─'.repeat(20000)} yes` }); assert.ok(Date.now() - at < 1000, String(Date.now() - at))
})
test('the end read, 2.2 and 3.2: a short ask with no "?" counts for an hour, one that says enough for a day', () => {
  const sent = (ask, more, wait) => { const [p] = L.boxParts({ ask }); return L.goes(L.boxParts({ ask: more })[0], [{ at: NOW, kind: 'ask', ...L.noted(p) }], 'ask', NOW + wait) }
  assert.equal(sent('Pick one.', 'Guests may delete it. Pick one.', 30 * MIN), true); assert.equal(sent('Pick one.', 'Guests may delete it. Pick one.', 2 * 60 * MIN), false)
  assert.equal(sent('Pick the hour of the long walk tonight.', 'D4424 sends it to the cloud. Pick the hour of the long walk tonight.', 5 * 60 * MIN), true)
})
test('the end read: a badge that ends in a number is no part of its question, whatever stands before the number', () => {
  for (const b of ['12', 'C3', 'Decision 4', '#4', '3 of 5']) assert.deepEqual(asks(`<h2><span class="n">${b}</span> Should it stay?</h2>`), ['should it stay?'], b)
})

/* ---------- the list of his D4594 (26 Dec 26) ---------- */
test('D4594: a mark is one of three shapes, whatever list mark, bold or space stands round it; all else is quoted back', () => {
  const of = (l) => L.listOf([l]).marks.map((m) => [m.ids.join(), m.says, m.words])
  for (const [l, want] of [['- **D3964, D4290 and D12**: Follows.', ['D3964,D4290,D12', 'follows', '']], ['d5 D6:  does not touch   this', ['D5,D6', 'does not touch this', '']], ['D1: follows: the count is amber', ['D1', 'follows', 'the count is amber']], ['1. D8: differs: “the dot still shows”', ['D8', 'differs', '“the dot still shows”']], ['D1: differs: picture: a gold dot', ['D1', 'differs', 'picture: a gold dot']]]) assert.deepEqual(of(l), [want], l)
  for (const l of ['D1:', 'D1 - follows', 'D1: follows / differs', 'D1: follows|differs', 'D1: follows or differs', 'D1: the number comes out', 'D1 follows nobody', 'D1: followsup', 'D1: does not touch', 'D1: does not touch it', 'D1: does not touch its colours', 'D1: does not touch  this / follows', 'D1: does not touch this or follows', 'D1: differs', 'D1: differs: two words']) { assert.deepEqual(of(l), [], l); assert.equal(L.listOf([l]).tried.length, 1, l) }
  assert.deepEqual([L.listOf(['D<n>: follows', 'follows: D1']).tried, L.listOf(['Gone through for ABCD1234: a new dot']).signed], [[], [{ v: 'abcd1234', said: 'a new dot' }]])
})
test('D4594: a page is its body and the comment that ends it; a version is every file by its name, the list and line ends aside', () => {
  const page = '<p><b>3</b> pending</p><img src="data:image/png;base64,AAAA">', list = '\n<!--\nD1: follows\n-->\n', v = (t, others = [], removed) => L.versionOf([{ name: 'index.html', mark: L.bodyMark(L.tailOf(t).body) }, ...others], removed)
  assert.match(v(page), /^[0-9a-f]{8}$/); assert.equal(v(page + list), v(page)); assert.equal(v((page.replace('><', '>\r\n<') + list)), v(page.replace('><', '>\n<'))); assert.equal(L.tailOf(page + list).lines.length, 3)
  for (const other of [v(page.replace('AAAA', 'AAAB')), v(page.replace('</b> ', '</b>')), v(page, [{ name: 'a.png', mark: '1' }]), v(page, [], ['a.png'])]) assert.notEqual(other, v(page))
  assert.equal(L.seenOf('a<!-->b<!-- <style> c -->d<script>"<!--"</script>e<svg><text>f</text></svg>g<style>h').replace(/ /g, ''), 'abdeg<style>h')
})
test('D4594: thousands of comments and styles never closed do not hold a page up', () => { const at = Date.now(); for (const x of ['<!--', '<style', '<script>', '<!-- a -->']) L.seenOf(x.repeat(50000)); L.tailOf('<!--'.repeat(50000)); assert.ok(Date.now() - at < 2000, String(Date.now() - at)) })
inWorld('D4594: hold says what a page lacks, then prints the whole list, and leaves no look to use up', async (w) => {
  const p = w.put(`${w.app}/p.html`, '<html><title>The bell</title><body><p>Shall the bell of a guest ring at night?</p><p>Recommended: yes</p></body></html>'), first = (await go(w, 'hold', 'p.html')).out
  assert.match(first, /stopped\. It asks him/); const ids = /No mark for: (.*)/.exec(first)[1], v = /Gone through for ([0-9a-f]{8})/.exec(first)[1]
  assert.match((await go(w, 'hold', p)).out, /not sent yet/)
  w.put(p, readFileSync(p, 'utf8') + `\n<!--\n${ids}: does not touch this\nGone through for ${v}: first version\n-->`); const whole = (await go(w, 'hold', p)).out
  assert.match(whole, /^Its list is whole/); assert.equal(whole.match(/^ {2}does not touch this \| D\d+ /gm).length, ids.split(', ').length)
  assert.match((await go(w, 'hold', w.put(`${w.app}/q.html`, '<p>Built.</p>'))).out, /stopped\. No question stands in its words/); assert.match((await go(w, 'hold', w.put(`${w.app}/a.png`, 'x'))).out, /none of these files is a page/); assert.equal((await go(w, 'hold')).code, 2); assert.match((await go(w, 'hold', 'gone.html')).out, /not read, unchecked/)
})
