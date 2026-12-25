// [ASK-GATE], his D4568 and D4570. The guard on the real calls of 25 Dec 26 (raptor-port/scripts/ask-gate-fixtures/), in a throwaway
// store: nothing here reads or writes the real one. The rules and the commands: raptor-port/scripts/ask-gate.test.mjs.
// Run: node --test .claude/hooks/ask-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, rmSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './ask-gate.mjs'
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import { run } from '../../raptor-port/scripts/ask-gate.mjs'
import { world, fixture, MIN, SESSION } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'

const hook = fileURLToPath(new URL('./ask-gate.mjs', import.meta.url)), boxes = JSON.parse(fixture('boxes.json'))
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w, gate(w)) } finally { w.end() } })
/** The guard on one call: { deny } or { context } or null for a call that goes through untouched. */
const gate = (w) => {
  const g = async (tool, input, more) => {
    const o = (await answer(w.input(tool, input, more), w.where))?.hookSpecificOutput
    return o ? { deny: o.permissionDecision === 'deny' ? o.permissionDecisionReason : null, context: o.additionalContext ?? null } : null
  }
  g.box = (b) => g('mcp__ccd_turn__wrap_up', b)
  g.agent = (prompt) => g('Agent', { description: 'a helper', prompt })
  g.back = (id, message, first = 'You are a reader.') => { if (!existsSync(`${w.projects}/p/${SESSION}/subagents/agent-${id}.jsonl`)) w.helper(id, first); return g('SubagentHandback', { message }, { agent_id: id, agent_type: 'general-purpose' }) }
  return g
}
const refused = (r, why) => { assert.ok(r?.deny, 'let through'); if (why) assert.match(r.deny, why); return r.deny }
const passes = (r) => assert.equal(r?.deny ?? null, null)
const A = 'aaaaaaa1111111111', B = 'abbbbbb2222222222'
const stored = (w) => readFileSync(`${w.home}/finds/${SESSION}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l))

/* ---------- 1. the form on a helper's report ---------- */
for (const s of ['A', 'B', 'C', 'D']) inWorld(`reader ${s}'s real report of 25 Dec is refused once with the form, then goes through unsorted`, async (w, g) => {
  const why = refused(await g.back(A, fixture(`report-${s}.md`)), /ASK GATE \(his D4570\): your report is not delivered yet/)
  for (const x of [/FIND <n> \| TODAY/, /others-change: nobody can/, /undo-inputs: Undo and Redo/, /If any one road to it can be met today/]) assert.match(why, x)
  passes(await g.back(A, fixture(`report-${s}.md`)))
  assert.ok(stored(w).every((f) => f.state === 'UNSORTED'))
})
inWorld('a report in the form goes through at once and is stored', async (w, g) => {
  passes(await g.back(A, 'Read it.\nFIND 1 | NOT TODAY others-change\nFIND 2 | TODAY | Saber ; Leave War ; presses Undo | D2593: ruled, not built\nHIS TO DECIDE: may 142\'s admin manage it?\nEND-MARK'))
  assert.deepEqual(stored(w).map((f) => [f.n ?? '', f.state, f.name ?? '']), [['1', 'NOT TODAY', 'others-change'], ['2', 'TODAY', ''], ['', 'HIS TO DECIDE', '']])
  passes(await g.back(B, 'All good.\nFINDS: none'))
})
inWorld('the second send stores its right line as sorted and its wrong one as unsorted; the count then starts again', async (w, g) => {
  refused(await g.back(A, 'FIND 1 | NOT TODAY two-moons'), /"two-moons" is not on the list/)
  passes(await g.back(A, 'FIND 1 | NOT TODAY man-moved\nFIND 2 | PERHAPS'))
  assert.deepEqual(stored(w).map((f) => f.state), ['NOT TODAY', 'UNSORTED'])
  refused(await g.back(A, 'A second job, done.'))
})
inWorld('a judge hands back as it is; a report with no helper\'s id passes and is logged open', async (w, g) => {
  w.put(`${w.dir}/say.md`, 'What I will say.'); w.put(`${w.home}/refused/r1.json`, JSON.stringify({ id: 'r1', session: SESSION, tool: 'mcp__ccd_turn__wrap_up', input: boxes['05:06'] }))
  await run(['case', '--from', 'r1', '--say', `${w.dir}/say.md`], w.where)
  passes(await g.back(A, 'Q1: ASK', L.START(`${w.home}/cases/r1.order.md`)))
  passes(await g('SubagentHandback', { message: 'no form' }))
  assert.equal(w.lanes().at(-1).lane, 'open')
})
inWorld('only the main chat is held: a helper\'s own box, order and message pass unread', async (w, g) => {
  const by = { agent_id: A }
  assert.equal(await g('mcp__ccd_turn__wrap_up', boxes['05:06'], by), null)
  assert.equal(await g('Agent', { prompt: fixture('amber-order.md') }, by), null)
  assert.equal(await g('SendMessage', { to: B, message: 'Draw the page with one question.' }, by), null)
})
inWorld('a helper is handed the list and the shapes as it starts', async (w) => {
  const o = await answer({ hook_event_name: 'SubagentStart', session_id: SESSION, agent_id: A, cwd: w.app }, w.where)
  assert.equal(o.hookSpecificOutput.hookEventName, 'SubagentStart')
  for (const x of [/man-moved: nobody can move a man/, /undo-inputs: Undo and Redo reach only .* Today a change to an input is offered to Undo whichever squadron is picked/, /FINDS: none/, /FIND <n> \| NO PRESSES KNOWN/, /never a patch/]) assert.match(o.hookSpecificOutput.additionalContext, x)
})

/* ---------- 2. the order rule ---------- */
const sorted = async (w, g) => {
  const text = `The reader's report.\n\nFIND 1 | NOT TODAY others-change\nFIND 2 | TODAY | Saber (master admin) ; Leave War with 149 on screen ; picks 142, presses Undo\nFIND 3 | NO PRESSES KNOWN | tried | D2593: ruled, not built`
  passes(await g.back(A, text)); w.put(`${w.dir}/job/read9/A.md`, `<!-- saved -->\n${text}\n`)
  w.put(`${w.dir}/job/read9/B.md`, 'Another report, never stored.')
  return w.put(`${w.dir}/job/fix18/order.md`, fixture('fix-order.md').replaceAll('{DIR}', `${w.dir}/job`))
}
inWorld('the fix order of 06:25, which names the four reports inside its file, is refused until it answers for the marked finds', async (w, g) => {
  const order = await sorted(w, g), prompt = `Your whole work order is ${order}: read it whole and do it.`
  const why = refused(await g.agent(prompt), /ASK GATE \(his D4568, D4570\): not started/)
  assert.match(why, /read9\/A\.md, FIND 1: NOT TODAY others-change/); assert.match(why, /FIND 3: D2593, ruled, not built/); assert.doesNotMatch(why, /FIND 2/)
  passes(await g.agent(`${prompt}\nLEAVE others-change\n- **BUILDS D2593**`))
  passes(await g.agent(`${prompt}\nBUILDS others-change\nLEAVE undo-inputs`))
  refused(await g.agent(`${prompt}\nLEAVE others-change`), /D2593/)
  w.he('All as recommended', 60 * 30)
  passes(await g.agent(`${prompt}\nHIS WORD others-change: "All as recommended"\nLEAVE D2593`))
  passes(await g.agent(`${prompt}\nHIS WORD others-change: “put the kettle on before”\nLEAVE D2593`))
  refused(await g.agent(`${prompt}\nHIS WORD others-change: "build the wide cure"\nLEAVE D2593`), /others-change/)
  refused(await g.agent(`${prompt}\nHIS WORD others-change: "as recommended"\nLEAVE D2593`), /others-change/)
})
inWorld('a find is also named by its helper\'s id, and by its number beside the id or the file', async (w, g) => {
  await sorted(w, g)
  refused(await g.agent(`Mend what helper ${A.slice(0, 9)} found.`), /FIND 1[\s\S]*FIND 3/)
  assert.doesNotMatch(refused(await g.agent(`Mend finding 1 of helper ${A}.`)), /FIND 3/)
  passes(await g.agent(`Fix F2 of \`${w.dir}/job/read9/A.md\`, nothing else.`))
  refused(await g.agent(`Fix F1 of \`${w.dir}/job/read9/A.md\`.`), /FIND 1/)
  refused(await g.agent(`The report: \`${w.dir}/job/read9/A.md\`.\nFix F2 first.`), /FIND 1/)
})
inWorld('a message to the helper itself is stopped only when it names a marked find; an order that names nothing passes and is logged', async (w, g) => {
  await sorted(w, g)
  passes(await g('SendMessage', { to: A, message: 'Thank you. Also look at the bell.' }))
  passes(await g('SendMessage', { to: A, message: 'Mend FIND 2 yourself.' }))
  refused(await g('SendMessage', { to: A, message: 'Mend finding 1 yourself.' }), /others-change/)
  passes(await g.agent('Fix the fault where somebody else changed it first.'))
  assert.deepEqual([w.lanes().at(-1).door, w.lanes().at(-1).lane], ['Agent', 'free'])
})

/* ---------- 3. the look before a drawing is ordered ---------- */
const start = (p) => `Your work order is the file ${p}. Read it whole and do it.`
inWorld('the amber line\'s order to draw is refused once, with the ruling that had settled it and his order of work; then it goes', async (w, g) => {
  const p = w.put(`${w.dir}/job/amber/order.md`, fixture('amber-order.md')), why = refused(await g.agent(start(p)), /ASK GATE \(his D4568\): not started yet\. This orders a drawing/)
  assert.match(why.split('His order of work')[0], /D4271 /)
  assert.match(why.split('His order of work')[1], /Once the multi-squadron batch is live, build the day window first/)
  assert.match(why, /still drawn before it is built \(D1625\)/)
  assert.ok(why.split('\n').filter((l) => l.startsWith('  ')).every((l) => l.length <= 202), 'a line is 200 characters at most')
  passes(await g.agent(start(p) + ' High thinking.'))
  assert.equal(w.lanes().at(-1).lane, 'looked')
})
inWorld('so is the meetings page\'s, unless it carries his own words', async (w, g) => {
  const p = w.put(`${w.dir}/job/draw/order.md`, fixture('meetings-order.md'))
  w.he('draw me the meeting on both schedules')
  passes(await g.agent(`${start(p)}\nHIS WORD draw: "the meeting on both schedules"`))
  refused(await g.agent(`${start(p)}\nHIS WORD draw: "never said by him"`), /D2243|D2098|D2149/)
})
inWorld('a reviewer, a judge, a fixer and a walker are never caught; a builder told of a mock-up is, once', async (w, g) => {
  const at = (n, t) => start(w.put(`${w.dir}/job/${n}.md`, t))
  passes(await g.agent(at('r1', fixture('amber-review.md')))); passes(await g.agent(at('r2', fixture('meetings-review.md'))))
  passes(await g.agent(at('r3', `JUDGE ORDER x\nYou are the judge.\nEND OF JUDGE ORDER x\n\n# Draw a page with one question`)))
  passes(await g.agent(at('f', '# Work order 15: the wide cure of Undo\nBuild the cure, a failing test first.')))
  passes(await g.agent(at('wk', '# Walk 2: the drag window\nPress each button and take a picture of every step.')))
  const built = 'You build the approved mock-up into the app, a failing test first.'
  refused(await g.agent(built)); passes(await g.agent(built))
})
inWorld('an order that is both a drawing and the carrying on of a sorted find gets one refusal that says both', async (w, g) => {
  await sorted(w, g)
  const p = w.put(`${w.dir}/job/amber/order.md`, `${fixture('amber-order.md')}\nThe report: \`${w.dir}/job/read9/A.md\`.`)
  const why = refused(await g.agent(start(p))); assert.match(why, /not started\. This order carries on/); assert.match(why, /This orders a drawing/)
  assert.doesNotMatch(refused(await g.agent(start(p))), /This orders a drawing/)
  passes(await g.agent(`${start(p)}\nLEAVE others-change\nLEAVE D2593`))
})

/* ---------- 5. the doors ---------- */
const page = (w, html = fixture('meetings-page.html')) => ({ title: 't', files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, html) }] })
const judged = async (w, g, html, verdicts) => {
  const p = page(w, html), order = w.put(`${w.dir}/review.md`, fixture('meetings-review.md'))
  const id = /case (\w+)/.exec((await run(['case', '--page', p.files[0].path, '--review-order', order], w.where)).out)[1]
  passes(await g.back(B, `${verdicts}\nFINDS: none`, `Review it: ${order}`)); w.back(B, `${verdicts}\nFINDS: none`)
  const r = await run(['seal', id, '--page', p.files[0].path], w.where)
  assert.equal(r.code, 0, r.out)
  return p
}
inWorld('a box that asks is refused with where to look, his last words and the steps; its call is kept', async (w, g) => {
  w.he('which of these is quicker')
  const why = refused(await g.box(boxes['05:06']), /not sent\. This puts a decision to him that no fresh judge has passed: "Which way for the stopped Undo piece\?"/)
  for (const x of [/His nearest rulings:\n {2}D\d+ /, /Nobody can do today: others-change, man-moved/, /which of these is quicker/, /case --from (\w+) --say <file>/, /name the answers \(1A 2B\)/, /Your order is the file .*\/cases\/\w+\.order\.md/, /UNCLEAR: add what is missing/]) assert.match(why, x)
  const id = /--from (\w+)/.exec(why)[1]
  assert.equal(JSON.parse(readFileSync(`${w.home}/refused/${id}.json`, 'utf8')).input.ask, boxes['05:06'].ask)
  w.put(`${w.dir}/say.md`, 'What I will say.')
  assert.equal((await run(['case', '--from', id, '--say', `${w.dir}/say.md`], w.where)).code, 0)
  assert.match((await run(['case', '--from', id, '--say', `${w.dir}/say.md`], w.where)).out, new RegExp(`${id}\\.order\\.md`))
})
inWorld('a box with no question passes, and its context names the marked finds, the flagged ones and what was passed', async (w, g) => {
  assert.equal((await g.box(boxes['06:45'])).context, 'ASK GATE. A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568).')
  passes(await g.back(A, "FIND 1 | NOT TODAY others-change\nFIND 2 | TODAY | Hunter ; Inputs ; Ranger becomes 149's, then Undo\nFIND 3 | TODAY | Saber ; Leave War ; presses Undo"))
  passes(await g.box({ ask: 'Merge live?', actions: [{ label: 'Merge live' }], recap: 'x' }))
  const { context } = await g.box(boxes['08:35'])
  assert.match(context, /not to be told as new faults nor asked about: FIND 1 of helper aaaaaaa11, others-change\./)
  assert.match(context, /Look again at: "FIND 2 [^"]*" \(man-moved\)/); assert.doesNotMatch(context, /FIND 3/)
  assert.match(context, /Passed for him in this chat today: "Merge live\?"/)
  w.now += 13 * 60 * MIN
  assert.doesNotMatch((await g.box(boxes['08:35'])).context, /FIND 1/)
})
inWorld('a page is refused until its reviewer has judged each question; then it goes up, and the boxes that point at it pass', async (w, g) => {
  const why = refused(await g('mcp__claude-artifacts__publish_files', page(w)), /Number the questions as he will see them, before the review/)
  assert.match(why, /"question 1\. a shared meeting/i); assert.match(why, /case --page .*index\.html --review-order/)
  refused(await g.box(boxes['06:54']))
  const p = await judged(w, g, undefined, 'Q1: ASK\nQ2: ASK\nQ3: ASK')
  passes(await g('mcp__claude-artifacts__publish_files', p))
  passes(await g.box(boxes['06:54'])); passes(await g.box(boxes['07:39']))
  refused(await g.box(boxes['07:28'])); refused(await g.box(boxes['07:49']))
  assert.deepEqual(w.lanes().slice(-4).map((l) => l.lane), ['pointer', 'pointer', 'refused', 'refused'])
})
inWorld('a page with a question judged otherwise is refused with that verdict', async (w, g) => {
  const p = await judged(w, g, undefined, 'Q1: NOT TODAY man-moved\nNo screen moves a man.\nQ2: ASK\nQ3: ASK')
  assert.match(refused(await g('mcp__claude-artifacts__publish_files', p)), /A fresh judge has already said NOT TODAY man-moved to these words[\s\S]*No screen moves a man/)
})
inWorld('the other doors: a page as words, a file sent, a card, an edit; one that asks nothing passes', async (w, g) => {
  refused(await g('mcp__claude-artifacts__publish_version', { content: fixture('amber-page.html') }))
  refused(await g('SendUserFile', { files: [w.put(`${w.dir}/q.md`, 'Shall it be blue?\n\nRecommended: yes.')], status: 'normal' }))
  refused(await g('SendUserFile', { files: ['../q.md'] }))
  refused(await g('AskUserQuestion', { questions: [{ question: 'Blue or green?', options: [{ label: 'Blue', description: '' }] }] }))
  refused(await g('mcp__claude-artifacts__edit_version', { slug: 's', edits: [{ old_text: 'a', new_text: '<p>Build it as drawn?</p>' }] }), /Publish the whole page/)
  passes(await g('mcp__claude-artifacts__edit_version', { slug: 's', edits: [{ old_text: 'a', new_text: 'It is built.' }] }))
  passes(await g('mcp__claude-artifacts__publish_version', { content: '<h1>What was built</h1><p>All of it.</p>' }))
  passes(await g('SendUserFile', { files: [w.put(`${w.dir}/p.png`, 'x'), `${w.dir}/gone.md`] }))
  assert.equal(await g('Bash', { command: 'ls' }), null)
})

/* ---------- 7. the seal at the door ---------- */
inWorld('a box judged ASK opens as it stands, not another chat\'s nor other words; judged otherwise it is told the verdict', async (w, g) => {
  const seal = async (verdict, id) => {
    const why = refused(await g.box(boxes['05:06'])), from = /--from (\w+)/.exec(why)[1]
    w.put(`${w.dir}/say.md`, fixture('closing-0506.md'))
    const c = (await run(['case', '--from', from, '--say', `${w.dir}/say.md`], w.where)).out, made = /case ([\w-]+)/.exec(c)[1], order = /(\S+\.order\.md)/.exec(c)[1]
    w.helper(id, L.START(order), { report: `Q1: ${verdict}\nFINDS: none` })
    assert.ok(why.includes(`seal ${made}\``) && why.includes(order), 'the refusal names the case that will be made, not the one judged UNCLEAR')
    const r = await run(['seal', made], w.where); assert.equal(r.code, 0, r.out)
  }
  await seal('UNCLEAR: which piece', 'ajudge00000000001')
  w.now += MIN
  await seal('ASK', 'ajudge00000000002')
  passes(await g.box(boxes['05:06'])); assert.equal(w.lanes().at(-1).lane, 'sealed')
  refused(await g.box({ ...boxes['05:06'], ask: 'Which way for the Undo piece?' }))
  const other = await answer({ ...w.input('mcp__ccd_turn__wrap_up', boxes['05:06']), session_id: 'another' }, w.where)
  assert.equal(other.hookSpecificOutput.permissionDecision, 'deny')
  w.now += 25 * 60 * MIN
  await seal('SETTLED D2593: only the squadron in view', 'ajudge00000000003')
  assert.match(refused(await g.box(boxes['05:06'])), /already said SETTLED D2593 to these words \(case \w+(?:-\d)?\)/)
})

/* ---------- when it fails it lets the call through ---------- */
inWorld('an error inside lets the call through and is logged open; no list of rulings, and it searches this folder', async (w, g) => {
  writeFileSync(`${w.home}/list-app.json`, '{ broken')
  assert.match(refused(await g.box(boxes['05:06'])), /only this folder was searched/)
  const bad = w.input('mcp__ccd_turn__wrap_up', { get ask() { throw new Error('no') } })
  assert.equal(await answer(bad, w.where), null); assert.equal(w.lanes().at(-1).lane, 'open')
})
inWorld('as the app runs it: its words on the output for a refusal, nothing for a call it does not know, never a failure', async (w) => {
  const run1 = (input) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' } })
  const r = run1(JSON.stringify(w.input('mcp__ccd_turn__wrap_up', boxes['05:06'])))
  assert.equal(r.status, 0, r.stderr)
  const o = JSON.parse(r.stdout); assert.equal(o.hookSpecificOutput.permissionDecision, 'deny'); assert.equal('systemMessage' in o, false)
  for (const input of [JSON.stringify(w.input('Bash', {})), 'not json', '']) { const q = run1(input); assert.deepEqual([q.status, q.stdout], [0, '']) }
})
inWorld('a list over ten minutes old starts a refresh and is not waited for', async (w, g) => {
  let started = 0
  w.where.refresh = () => { started++ }
  await g.box(boxes['05:06']); assert.equal(started, 0, 'a minute old')
  w.now += 20 * MIN
  const at = Date.now(); refused(await g.box(boxes['05:06'])); assert.equal(started, 1); assert.ok(Date.now() - at < 3000)
})
inWorld('nothing half written is left in the store', async (w, g) => {
  await g.box(boxes['05:06']); await g.back(A, 'no form')
  assert.deepEqual(readdirSync(w.home, { recursive: true }).filter((n) => /tmp/.test(String(n))), [])
  rmSync(w.home, { recursive: true }); refused(await g.box(boxes['05:06']))
})
