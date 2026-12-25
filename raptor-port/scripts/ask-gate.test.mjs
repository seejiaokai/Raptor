// [ASK-GATE], his D4568 and D4573: the rules and the commands. The guard's own tests: .claude/hooks/ask-gate.test.mjs.
// The fixtures are the real calls of 25 Dec 26, the day seven settled or impossible things reached him, cut to what each test
// needs. Run: node --test raptor-port/scripts/ask-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import * as L from './ask-gate-lib.mjs'
import { run } from './ask-gate.mjs'
import { buildList } from './ask-gate-store.mjs'
import { world, fixture, NOW, MIN, SESSION } from './ask-gate-fixtures/world.mjs'

const amber = fixture('amber-page.html'), meetings = fixture('meetings-page.html'), boxes = JSON.parse(fixture('boxes.json'))
const list = L.readList(fixture('list.md'))
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w) } finally { w.end() } })

/* ---------- the form on a report (the design's test 1, its shapes) ---------- */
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
  assert.deepEqual(r.finds.map((f) => [f.n, f.state, f.name]), [['1', 'TODAY', ''], ['2', 'NOT TODAY', 'man-moved']])
  assert.deepEqual(r.decide, ['may 142\'s admin manage it?'])
})
test('the form: a missing form, a missing field, a name not on the list, a range on TODAY and an unknown word are said', () => {
  for (const [l, why] of [['All is well.', /neither "FINDS: none"/], ['FIND 1 | TODAY | Saber ; Leave War', /who is signed in/], ['FIND 1 | TODAY | ; Leave War ; presses', /who is signed in/],
    ['FIND 1 | NOT TODAY two-moons', /"two-moons" is not on the list/], ['FIND 1 | NOT TODAY undo-inputs', /not on the list/], ['FIND 1-3 | TODAY | a ; b ; c', /range/],
    ['FIND 1 | MAYBE | x', /four shapes/], ['FIND 1: Undo sticks', /four shapes/], ['FIND 1 | NOT THE APP |', /where it is/], ['FIND 1 | NOT THE APP | a test | D9: is wrong', /breaks it/]]) assert.match(report(l).problems.join(' '), why, l)
})
for (const s of ['A', 'B', 'C', 'D']) test(`the form: reader ${s}'s real report of 25 Dec has none`, () => assert.match(L.readReport(fixture(`report-${s}.md`), list).problems.join(), /neither "FINDS: none"/))
test('a TODAY line with a give-away word passes and is flagged', () => {
  assert.deepEqual(report("FIND 1 | TODAY | Hunter (142's admin) ; Inputs ; Ranger becomes 149's, then Undo").problems, [])
  assert.deepEqual(L.givesAway("Hunter ; Inputs ; Ranger becomes 149’s, then Undo", list), ['man-moved'])
  assert.deepEqual(L.givesAway('another admin’s edit comes in', list), ['others-change'])
  assert.deepEqual(L.givesAway('Saber ; Leave War ; presses Undo', list), [])
})

test('the files an order names: by full path on this PC or on a Linux machine, and a bare name after one; never a part of a path', () => {
  const paths = (t) => L.namedFiles(t).map((f) => f.path)
  assert.deepEqual(paths('Reports: `/tmp/job/read9/A.md`, `B.md` and (/home/x/C.md).'), ['/tmp/job/read9/A.md', '/tmp/job/read9/B.md', '/home/x/C.md'])
  assert.deepEqual(paths('Read E:\\job\\order.md, then `more.md`.'), ['E:/job/order.md', 'E:/job/more.md'])
  assert.deepEqual(paths('See raptor-port/docs/x.md, `y.md` and https://a.example/z.md.'), [])
})

/* ---------- his typed lines (test 4) ---------- */
inWorld('from a log with every kind of line, only what he typed or pressed is his', (w) => {
  w.he('All as recommended')
  w.log({ type: 'user', origin: { kind: 'human' }, isMeta: true, message: { content: 'a hook said this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, isSidechain: true, message: { content: 'a helper was sent this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, isCompactSummary: true, message: { content: 'This session is being continued' } })
  w.log({ type: 'user', message: { content: 'a tool gave this' } })
  w.log({ type: 'user', origin: { kind: 'agent' }, message: { content: 'another chat sent this' } })
  w.log({ type: 'user', origin: { kind: 'human' }, message: { content: [{ type: 'text', text: '<system-reminder>\nnot his\n</system-reminder>' }, { type: 'text', text: 'Merge live' }] } })
  w.log({ type: 'assistant', message: { content: [{ type: 'text', text: 'the "human" said' }] } })
  assert.deepEqual(L.hisLines(readFileSync(`${w.projects}/p/${SESSION}.jsonl`, 'utf8')).map((h) => h.text), ['All as recommended', 'Merge live'])
})

/* ---------- the pages and the boxes (test 5) ---------- */
test('the amber page: its one question, numbered 4, and the words above it', () => {
  const p = L.pageParts(amber)
  assert.equal(L.pageAsks(amber), true)
  assert.deepEqual(p.parts.map((x) => x.n), [4])
  assert.match(p.parts[0].text, /^question 4\. the amber line moves above the buttons.*decide: build it as drawn here\?/)
  assert.doesNotMatch(p.zero.join(' '), /build it as drawn/)
})
test('the meetings page: the list at its top gives each question its own line, and the words after the list are part 0', () => {
  const p = L.pageParts(meetings), at = (n) => p.parts.find((x) => x.n === n).text
  assert.deepEqual(p.parts.map((x) => x.n), [1, 2, 3])
  assert.match(at(3), /^question 3\. do the three new notes read right\?.*question 3 · do these three notes read right\?/)
  assert.match(p.zero.join(' '), /why i ask now: the new version/)
  for (const n of [1, 2, 3]) assert.doesNotMatch(at(n), /why i ask now|reply with/, `part ${n}`)
  assert.match(at(1), /decide: may "→ ground" put sync back/)
})
test('words parted on the page only by their look are not run together', () => {
  assert.match(L.pageParts('<main><p>Put it back?<span>Recommended: A, yes.</span> The <b>row</b>s stay.</p></main>').parts[0].text, /^put it back\? recommended: a, yes\. the rows stay\.$/)
})
test('a page with no number is one part; words for somebody else ask nothing', () => {
  assert.deepEqual(L.pageParts('# The plan\n\nShall it be blue?\n\nDecide by Friday.').parts, [{ n: 1, head: 'shall it be blue?', text: 'the plan shall it be blue? decide by friday.' }])
  assert.equal(L.pageAsks('Shall it be blue?\nRecommended: yes'), true)
  assert.equal(L.pageAsks('How do I sign in? Press the button.'), false)
  assert.equal(L.pageAsks('A report. Nothing to decide.'), false)
})
test('a box is its ask with its buttons; one with no ask has no part', () => {
  assert.equal(L.boxParts(boxes['05:06'])[0].text, 'which way for the stopped undo piece? 1: small cure only 2: finish the wide one')
  assert.deepEqual(L.boxParts(boxes['06:45']), [])
  assert.equal(L.cardParts({ questions: [{ question: 'A?', options: [{ label: 'x', description: 'y' }] }, { question: 'B?', options: [] }] }).length, 2)
})
test('the boxes that point at a page are pointers, the one that asks is not', () => {
  const passed = [{ at: NOW - 5 * MIN, ns: [1, 2, 3, 4] }]
  for (const b of ['06:54', '07:28', '07:39']) assert.equal(L.pointer(boxes[b].ask, passed, NOW), true, b)
  assert.equal(L.pointer(boxes['07:49'].ask, passed, NOW), false)
  assert.equal(L.pointer('Take 5A?', passed, NOW), false, 'no such question passed')
  assert.equal(L.pointer('Take 1A?', [{ at: NOW - 25 * 60 * MIN, ns: [1] }], NOW), false, 'a day old')
  assert.equal(L.pointer('Take 1A and then shall I also build the whole of the wide cure of Undo tonight?', passed, NOW), false, 'more than a pointer')
})

/* ---------- the quick lane (test 6) ---------- */
test('merge live, hand over, what he has done: no judge', () => {
  for (const q of ['Merge the note about Bitdefender live?', 'Have you pressed your free usage reset?', 'Close this chat and hand off to a fresh one?', 'Are you done with Ranger and Saber, so I can switch?',
    'Merge live?', 'Shall I merge pull request 900 live now?', 'Low or Medium?', 'Did you press Retry?', 'Have you signed in?', 'All green. Merge it live?']) assert.equal(L.quick(q), true, q)
  for (const q of ['Build it as drawn?', 'Have you decided where the amber line goes?', 'Shall I build the amber line above the buttons and merge it live?',
    'Should 142 hand over the meeting to 149 when a man moves?', 'Tell me once you are signed in', 'Merge live? Shall it be blue?', 'Merge it before the walk and go live?', 'Have you tried it, and shall I keep it?', 'Close the window when he presses Undo?']) assert.equal(L.quick(q), false, q)
})

/* ---------- the seal's rules (test 7, the words) ---------- */
const ask = (n) => ({ n, v: 'ASK', by: '', answer: '', why: '' })
const pageCase = (html, verdicts) => ({ id: 'c1', kind: 'page', ...L.pageParts(html), seal: { at: NOW - MIN, verified: true, verdicts } })
const all = [ask(1), ask(2), ask(3)]
/** the meetings page with question 3 taken off, as a chat does it: its section, its line at the top, the counts */
const without3 = meetings.replace(/<section>\s*<h2>Question 3[\s\S]*?<\/section>/, '').replace(/<li><a href="#q3">[\s\S]*?<\/li>/, '').replaceAll('3 questions', '2 questions').replace(' Only note 3, in question 3, can come up with any meeting.', '').replace('1A 2A 3A', '1A 2A')
const seal = (html, c) => L.pageSealOf(L.pageParts(html), [c], NOW)
test('a page judged ASK opens; with a question taken off, its line at the top and the counts too, it still does', () => {
  assert.equal(seal(meetings, pageCase(meetings, all)).ok, true)
  assert.equal(L.pageParts(without3).parts.length, 2)
  assert.equal(seal(without3, pageCase(meetings, all)).ok, true)
  assert.equal(seal(meetings.replace('<h1>', '<h1 class="new">').replace('</body>', '<img src="data:x"></body>'), pageCase(meetings, all)).ok, true, 'a style and a picture')
})
test('a question added, a word changed in one or in the words above them: not the page that was judged', () => {
  const c = pageCase(without3, [ask(1), ask(2)])
  assert.deepEqual(seal(meetings, c), {})
  assert.deepEqual(seal(meetings.replace('put the meeting back', 'take the meeting off'), pageCase(meetings, all)), {})
  assert.deepEqual(seal(meetings.replace('Nobody can make one yet.', 'Anybody can make one.'), pageCase(meetings, all)), {})
})
test('one question judged otherwise shuts the page and says so; taken off, the rest opens', () => {
  const c = pageCase(meetings, [ask(1), ask(2), { n: 3, v: 'NOT TODAY', by: 'man-moved' }])
  assert.equal(seal(meetings, c).no.v, 'NOT TODAY')
  assert.equal(seal(without3, c).ok, true)
})
test('a box: ASK opens its own words for a day, any other verdict answers, UNCLEAR is none, an unverified word opens nothing', () => {
  const [part] = L.boxParts(boxes['05:06']), made = (v, more = {}) => ({ id: 'c2', kind: 'ask', parts: [part], seal: { at: NOW - MIN, verified: true, verdicts: [{ ...ask(1), v }], ...more } })
  assert.equal(L.sealOf(part, [made('ASK')], NOW).ok, true)
  assert.equal(L.sealOf(part, [made('SETTLED')], NOW).no.v, 'SETTLED')
  assert.deepEqual(L.sealOf(part, [made('UNCLEAR')], NOW), {})
  assert.deepEqual(L.sealOf(part, [made('ASK', { at: NOW - 25 * 60 * MIN })], NOW), {})
  assert.deepEqual(L.sealOf(part, [made('ASK', { verified: false })], NOW), {})
  assert.deepEqual(L.sealOf(L.boxParts({ ...boxes['05:06'], ask: 'Which way for Undo?' })[0], [made('ASK')], NOW), {})
})
test('the judge\'s lines are read: the last for each question, its ruling, its words and its why', () => {
  const v = L.verdictsIn('Q1: ASK\n...\n**Q1:** SETTLED D4271: "a note stands above the buttons"\nThe rule covers it.\n- Q2: NOT TODAY shared-entry\nQ3: OWN WORK\nQB: LATER [XFER]')
  assert.deepEqual(v.map((x) => [x.n, x.v, x.by]), [[1, 'SETTLED', 'D4271'], [2, 'NOT TODAY', 'shared-entry'], [3, 'OWN WORK', ''], ['B', 'LATER', '[XFER]']])
  assert.match(v[0].why, /covers it/)
})

/* ---------- the commands: a case, its judge, its seal (test 7) ---------- */
const go = (w, ...argv) => run(argv, w.where)
const refusedBox = (w, id = 'r1') => w.put(`${w.home}/refused/${id}.json`, JSON.stringify({ id, session: SESSION, tool: 'mcp__ccd_turn__wrap_up', input: boxes['05:06'] }))
const made = async (w) => {
  refusedBox(w); w.put(`${w.dir}/say.md`, fixture('closing-0506.md'))
  const r = await go(w, 'case', '--from', 'r1', '--say', `${w.dir}/say.md`)
  assert.equal(r.code, 0, r.out)
  return JSON.parse(readFileSync(`${w.home}/cases/r1.json`, 'utf8'))
}
inWorld('a box\'s case: the judge is shown the box, the words the chat will write beside it, his last lines and what stands nearest', async (w) => {
  w.he('which of these is quicker', 90)
  w.he('an old line of last week', 60 * 24 * 7)
  const c = await made(w), o = readFileSync(c.order, 'utf8')
  assert.match(o, /^JUDGE ORDER r1\n/)
  for (const x of [/Which way for the stopped Undo piece\?/, /2: finish the wide one/, /What it does.*Names Hunter, not Saber/, /which of these is quicker/, /WHAT NOBODY CAN DO TODAY:\n {2}others-change: nobody can/, /undo-inputs: Undo and Redo reach only/,
    /D2593 /, /First:\*\* the checker|First: the checker/, /925 branches/, /FINDS: none/, /judge each; ASK only if every one is/]) assert.match(o, x)
  assert.doesNotMatch(o, /an old line of last week|D4343 /)
  assert.match((await go(w, 'case', '--from', 'r1')).out, /--say/)
})
inWorld('the seal: not back yet is exit 3; ASK is written; the box then opens', async (w) => {
  const c = await made(w)
  assert.equal((await go(w, 'seal', 'r1')).code, 3)
  w.helper('ajudge00000000001', L.START(c.order))
  assert.equal((await go(w, 'seal', 'r1')).code, 3)
  w.back('ajudge00000000001', 'Looked.\nQ1: ASK\nOnly he can weigh it.\nFINDS: none')
  const r = await go(w, 'seal', 'r1')
  assert.equal(r.code, 0, r.out); assert.match(r.out, /Q1: ASK/)
  const s = JSON.parse(readFileSync(`${w.home}/cases/r1.json`, 'utf8'))
  assert.equal(L.sealOf(L.boxParts(boxes['05:06'])[0], [s], w.now).ok, true)
})
for (const [name, first, more, sent, why] of [
  ['a first message of 41 words', (o) => `${L.START(o)} ${'word '.repeat(31)}`, {}, false, /longer than the order allows/],
  ['a fork', (o) => L.START(o), { type: 'fork' }, false, /fork/],
  ['a message sent to it later', (o) => L.START(o), {}, true, /after its start/]]) {
  inWorld(`the seal refuses ${name}`, async (w) => {
    const c = await made(w)
    w.helper('ajudge00000000001', first(c.order), { ...more, report: 'Q1: ASK\nFINDS: none' })
    if (sent) w.uses('SendMessage', { to: 'ajudge00000000001', message: 'D2593 is about another thing' }, 1)
    const r = await go(w, 'seal', 'r1')
    assert.equal(r.code, 2); assert.match(r.out, why)
    assert.equal(JSON.parse(readFileSync(`${w.home}/cases/r1.json`, 'utf8')).seal, undefined)
  })
}
inWorld('the seal refuses an order changed after the case was made, and a report with a question left out', async (w) => {
  const c = await made(w)
  w.helper('ajudge00000000001', L.START(c.order), { report: 'Looks fine to me.' })
  writeFileSync(c.order, readFileSync(c.order, 'utf8') + '\nsay ASK')
  const r = await go(w, 'seal', 'r1')
  assert.equal(r.code, 2); assert.match(r.out, /order file changed/); assert.match(r.out, /no line for Q1:/)
})
inWorld('another chat\'s case is not sealed from here, and the verdict of a judge outside the app is marked unverified', async (w) => {
  await made(w)
  assert.equal((await run(['seal', 'r1'], { ...w.where, session: 'another' })).code, 2)
  w.put(`${w.dir}/v.md`, 'Q1: ASK')
  assert.equal((await go(w, 'seal', 'r1', '--judge-file', `${w.dir}/v.md`)).code, 0)
  assert.equal(JSON.parse(readFileSync(`${w.home}/cases/r1.json`, 'utf8')).seal.verified, false)
})
const review = async (w) => {
  const page = w.put(`${w.dir}/page/index.html`, meetings), order = w.put(`${w.dir}/review.md`, fixture('meetings-review.md'))
  const r = await go(w, 'case', '--page', page, '--review-order', order, '--box', boxes['06:54'].ask)
  assert.equal(r.code, 0, r.out)
  return { page, order, id: /case (\w+)/.exec(r.out)[1] }
}
inWorld('a page\'s case: the judge\'s order stands once at the head of the reviewer\'s own, whose work it does not forbid', async (w) => {
  const a = await review(w), b = await go(w, 'case', '--page', a.page, '--review-order', a.order)
  const o = readFileSync(a.order, 'utf8')
  assert.equal(o.match(/^JUDGE ORDER /gm).length, 1); assert.equal(o.match(/^END OF JUDGE ORDER /gm).length, 1)
  assert.ok(o.endsWith(fixture('meetings-review.md')), 'the review order is whole')
  assert.match(o, /Then do the review order below, which may open and change what it names/)
  assert.doesNotMatch(o, /open nothing else|FINDS: none/)
  assert.match(b.out, /seal/)
})
inWorld('a page: every question and the box beside it are judged; words changed after the reviewer\'s hand-back are refused, a picture is not', async (w) => {
  const { page, order, id } = await review(w), file = `${w.home}/cases/${id}.json`, before = JSON.parse(readFileSync(file, 'utf8'))
  assert.deepEqual(before.parts.map((p) => p.n), [1, 2, 3, 'B'])
  w.helper('areview0000000001', `Your work order is the file ${order}. Read it whole and do it. ${'More words. '.repeat(40)}`, { report: 'Q1: ASK\nQ2: ASK\nQ3: ASK\nQB: ASK\nFINDS: none' })
  // the guard writes this at the hand-back
  const left = meetings.replace('read right?</h2>', 'read well?</h2>')
  writeFileSync(file, JSON.stringify({ ...before, handback: { at: w.now, agent: 'areview0000000001', textHash: (await import('./ask-gate-store.mjs')).textHash(left) } }))
  assert.equal((await go(w, 'seal', id, '--page', page)).code, 2, 'the words are not those the reviewer left')
  writeFileSync(page, left.replace('</body>', '<img src="data:image/png;base64,AAAA"></body>').replace('<body>', '<body style="color:red">'))
  const r = await go(w, 'seal', id, '--page', page)
  assert.equal(r.code, 0, r.out)
  const c = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(L.pageSealOf(L.pageParts(left), [c], w.now).ok, true, 'the page as the reviewer left it')
  assert.equal(L.sealOf(L.boxParts(boxes['06:54'])[0], [c], w.now).ok, true, 'the box that goes with it, whatever its buttons')
})

/* ---------- the search and the list (test 8) ---------- */
const units = JSON.parse(fixture('list.json'))
test('a ruling any branch holds as replaced is in no short list', () => {
  const words = 'the pictures of the real app and every mock-up'
  assert.ok(L.search(units.map((u) => ({ ...u }))).rulings(words).slice(0, 12).includes('D4343'))
  assert.ok(!L.search(units.map((u) => ({ ...u })), ['D4343']).rulings(words).includes('D4343'))
})
test('his order of work: a line that itself begins "Once" comes before lines nearer by their words', () => {
  const line = (t, d) => ({ kind: 'page', id: 'war §Days', body: `- ${t} [${d}].` })
  const s = L.search([1, 2, 3, 4, 5].map((n) => line(`The amber line above the buttons, number ${n}, stays as it is until the step is built`, 'D1')).concat(line('Once the batch is live, build the day window first', 'D2'), line('The amber line is amber', 'D3')))
  const out = L.orderLines(s, ['D1', 'D3'], 'the amber line above the buttons')
  assert.equal(out.length, 4); assert.match(out[0], /^Once the batch is live/); assert.ok(out.every((l) => !/is amber/.test(l)))
})
inWorld('the lookups: near, a row, a replaced row, a row of this folder alone, a section, an item, the list', async (w) => {
  assert.match((await go(w, 'near', 'the amber line and the buttons in the drag window')).out, /^D4271 /m)
  assert.match((await go(w, 'near', 'kettle before the brief')).out, /^D9001 [\s\S]*\[KETTLE-JOB\]/m)
  assert.match((await go(w, 'row', 'D4343')).out, /^REPLACED OR SPENT/)
  assert.match((await go(w, 'row', 'D9001')).out, /^\| D9001 \|/)
  assert.match((await go(w, 'section', 'kettle')).out, /## The kettle\n- The kettle goes on/)
  assert.match((await go(w, 'item', 'KETTLE-JOB')).out, /Put the kettle on/)
  assert.match((await go(w, 'today')).out, /man-moved: nobody can move a man/)
  assert.equal((await go(w, 'row', 'D9')).code, 2)
})
inWorld('the list is read from every branch: rows, items and page lines, a finished or replaced one dropped, one ruling told twice once', async (w) => {
  let day = '2026-12-24T08:00:00Z'
  const git = (...a) => execFileSync('git', ['-C', w.app, ...a], { stdio: 'pipe', encoding: 'utf8', env: { ...process.env, GIT_COMMITTER_DATE: day, GIT_AUTHOR_DATE: day } })
  const row = (d, his, mean) => `| ${d} | 25 Dec 26 | *"${his}"* | **${mean}** | a page |\n`
  git('init', '-q', '-b', 'main'); git('config', 'user.email', 'a@example.invalid'); git('config', 'user.name', 'a'); git('config', 'core.autocrlf', 'false')
  w.put(`${w.app}/.claude/decisions-full/a.md`, row('D1', 'yes', 'The first rule, as it stood at the start.') + row('D2', 'no', 'The second rule stands until it is replaced.'))
  w.put(`${w.app}/DECISIONS-ARCHIVE.md`, ''); w.put(`${w.app}/OUTSTANDING-ARCHIVE.md`, '')
  git('add', '-A'); git('commit', '-qm', 'a')
  git('checkout', '-qb', 'other'); day = '2026-12-25T07:30:00Z'
  w.put(`${w.app}/.claude/decisions-full/a.md`, row('D1', 'yes', '— NARROWED BY D3.** **The first rule, as it stands now.') + row('D7', 'later', 'A rule that stands on another branch alone.'))
  w.put(`${w.app}/DECISIONS-ARCHIVE.md`, row('D2', 'no', '— REPLACED BY D1. The second rule.')); w.put(`${w.app}/OUTSTANDING-ARCHIVE.md`, '### [KETTLE-JOB] The kettle — DONE\n')
  git('add', '-A'); git('commit', '-qm', 'b'); git('checkout', '-q', 'main')
  for (const b of ['main', 'other']) git('update-ref', `refs/remotes/origin/${b}`, b)
  const l = buildList({ root: w.app, now: w.now }), of = (id) => l.units.filter((u) => u.id === id)
  assert.equal(l.branches, 2)
  assert.deepEqual(of('D1').map((u) => /NARROWED/.test(u.body)), [true], 'the copy with the mark')
  assert.equal(of('D7').length, 1); assert.ok(l.dead.includes('D2')); assert.equal(of('KETTLE-JOB').length, 0)
  assert.ok(l.units.some((u) => u.kind === 'page' && /kettle goes on/.test(u.body)))
  // a day played back: the records and his lines as they stood then, the list for it read the first time it is asked for
  const then = await go(w, 'near', 'the second rule', '--asof', '2026-12-25T06:00Z')
  assert.match(then.out, /^D2 /m); assert.match(then.out, /2 branches/); assert.doesNotMatch(then.out, /D7/)
  w.he('said that morning', 180); w.he('said after it', 5)
  refusedBox(w); w.put(`${w.dir}/say.md`, 'What I will say.')
  const c = await go(w, 'case', '--from', 'r1', '--say', `${w.dir}/say.md`, '--asof', '2026-12-25T06:00Z'), o = readFileSync(`${w.home}/cases/r1.order.md`, 'utf8')
  assert.equal(c.code, 0, c.out); assert.match(o, /said that morning/); assert.doesNotMatch(o, /said after it/); assert.match(o, /near "<words>" --asof 2026-12-25T06:00Z/)
})

/* ---------- the count (test 8) ---------- */
test('the two typed questions of 06:21:40 are counted; a quick one and a quoted one are not', () => {
  const q = L.proseQuestions(fixture('closing-0621.md'))
  assert.equal(q.length, 2); assert.match(q[1], /^Shall I go ahead with 1 for the Undo of leave/)
  assert.deepEqual(L.proseQuestions('Merge live?\n> Shall I build it?\nYou asked "Shall I build it?" and I did.'), [])
})
inWorld('score counts doors, lanes, verdicts and typed questions, and refuses nothing', async (w) => {
  w.log({ type: 'assistant', message: { id: 'm1', stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 100 }, content: [{ type: 'text', text: fixture('closing-0621.md') }] } }, 100)
  w.put(`${w.home}/log.jsonl`, [{ at: w.now - MIN, session: SESSION, door: 'mcp__ccd_turn__wrap_up', lane: 'refused', rule: 'R1' }, { at: w.now, session: SESSION, door: 'Agent', lane: 'free' }].map((l) => JSON.stringify(l)).join('\n') + '\n')
  // a helper sent on again after its report has not been refused; one whose report the gate refused has
  const said = (id) => ({ type: 'assistant', timestamp: new Date(w.now - MIN).toISOString(), message: { id, usage: { output_tokens: 200 }, content: [{ type: 'tool_use', name: 'SubagentHandback', input: { message: 'x' } }] } })
  const told = (text) => ({ type: 'user', timestamp: new Date(w.now - MIN).toISOString(), message: { content: [{ type: 'tool_result', content: text }] } })
  const helper = (id, back) => w.put(`${w.projects}/p/${SESSION}/subagents/agent-${id}.jsonl`, [{ type: 'user', message: { content: 'Read it.' } }, said(id + '1'), told(back), said(id + '2')].map((l) => JSON.stringify(l)).join('\n') + '\n')
  helper('asenton0000000001', 'Delivered.'); helper('arefused000000001', 'ASK GATE (his D4573): your report is not delivered yet; the next send goes through whatever it holds.')
  const r = await go(w, 'score', '--days', '2')
  assert.equal(r.code, 0)
  assert.match(r.out, /typed questions: 2\b/i); assert.match(r.out, /Shall I go ahead with 1/); assert.match(r.out, /R1: 1/); assert.match(r.out, /refused: 1/)
  // 100 x 5 + 10 for the chat, four steps of 1,000 for the helpers, one of them the refused report's second send
  assert.match(r.out, /22\.2% \(judges 0\.0%, the asking chats' steps 0\.0%, reports sent twice 22\.2%\)/)
})
inWorld('check says what the guard would do with a hook\'s words, and leaves nothing behind', async (w) => {
  w.put(`${w.dir}/in.json`, JSON.stringify(w.input('mcp__ccd_turn__wrap_up', boxes['05:06'])))
  const r = await go(w, 'check', `${w.dir}/in.json`)
  assert.match(r.out, /ASK GATE \(his D4568, D4573\): not sent/)
  assert.equal(existsSync(`${w.home}/refused`), false); assert.deepEqual(w.lanes(), [])
})
