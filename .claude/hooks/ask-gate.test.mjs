// [ASK-GATE], his D4568 and D4573. The guard on the real calls of 25 Dec 26 (raptor-port/scripts/ask-gate-fixtures/), in a throwaway
// store: nothing here reads or writes the real one. A test that names a find holds a fault the three code readers of that evening
// found. The rules and the commands: raptor-port/scripts/ask-gate.test.mjs.
// Run: node --test .claude/hooks/ask-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './ask-gate.mjs'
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
  g.back = (id, message) => g('SubagentHandback', { message }, { agent_id: id, agent_type: 'general-purpose' })
  g.put = (html, as = 'index.html') => g('mcp__claude-artifacts__publish_files', { title: 't', files: [{ as, path: w.put(`${w.dir}/page/${as}`, html) }] })
  return g
}
const refused = (r, why) => { assert.ok(r?.deny, 'let through'); if (why) assert.match(r.deny, why); return r.deny }
const passes = (r) => assert.equal(r?.deny ?? null, null)
const lane = (w) => w.lanes().at(-1).lane
const A = 'aaaaaaa1111111111', B = 'abbbbbb2222222222'
const stored = (w) => readFileSync(`${w.home}/finds/${SESSION}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l))

/* ---------- 1. a helper's report ---------- */
for (const s of ['A', 'B', 'C', 'D']) inWorld(`reader ${s}'s real report of 25 Dec is refused once with the form, then goes through unsorted`, async (w, g) => {
  const why = refused(await g.back(A, fixture(`report-${s}.md`)), /ASK GATE \(his D4573\): your report is not delivered yet/)
  for (const x of [/FIND <n> \| TODAY/, /others-change: nobody can/, /undo-inputs: Undo and Redo/, /If any one road to it can be met today/]) assert.match(why, x)
  passes(await g.back(A, fixture(`report-${s}.md`)))
  assert.ok(stored(w).every((f) => f.state === 'UNSORTED'))
})
inWorld('a report in the form goes through at once and is stored', async (w, g) => {
  passes(await g.back(A, 'Read it.\nFIND 1 | NOT TODAY others-change\nFIND 2 | TODAY | Saber ; Leave War ; presses Undo | D2593: ruled, not built\nHIS TO DECIDE: may 142\'s admin manage it?\nEND-MARK'))
  assert.deepEqual(stored(w).map((f) => [f.n ?? '', f.state, f.name ?? '']), [['1', 'NOT TODAY', 'others-change'], ['2', 'TODAY', ''], ['', 'HIS TO DECIDE', '']])
  passes(await g.back(B, 'All good.\nFINDS: none'))
  assert.deepEqual([stored(w).at(-1).agent, stored(w).at(-1).state], [B, 'NONE'])
})
inWorld('the second send stores its right line as sorted and its wrong one as unsorted; the count then starts again', async (w, g) => {
  refused(await g.back(A, 'FIND 1 | NOT TODAY two-moons'), /"two-moons" is not on the list/)
  passes(await g.back(A, 'FIND 1 | NOT TODAY man-moved\nFIND 2 | PERHAPS'))
  assert.deepEqual(stored(w).map((f) => f.state), ['NOT TODAY', 'UNSORTED'])
  refused(await g.back(A, 'A second job, done.'))
})
inWorld('a report with no helper\'s id passes and is logged open', async (w, g) => {
  passes(await g('SubagentHandback', { message: 'no form' }))
  assert.equal(lane(w), 'open')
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
  const why = refused(await g.agent(prompt), /ASK GATE \(his D4568, D4573\): not started/)
  assert.match(why, /read9\/A\.md, FIND 1: NOT TODAY others-change/); assert.match(why, /FIND 3: D2593, ruled, not built/); assert.doesNotMatch(why, /FIND 2/)
  passes(await g.agent(`${prompt}\nLEAVE others-change.\n- **BUILDS D2593**`))
  passes(await g.agent(`${prompt}\nBUILDS others-change\nLEAVE undo-inputs`))
  refused(await g.agent(`${prompt}\nLEAVE others-change`), /D2593/)
  w.he('All as recommended', 60 * 30)
  passes(await g.agent(`${prompt}\nHIS WORD others-change: "All as recommended"\nLEAVE D2593`))
  passes(await g.agent(`${prompt}\nHIS WORD others-change (D9001): “put the kettle on before”\nLEAVE D2593`))
  refused(await g.agent(`${prompt}\nHIS WORD others-change: “put the kettle on before”\nLEAVE D2593`), /others-change/)   // of a ruling it does not name
  refused(await g.agent(`${prompt}\nHIS WORD others-change: "build the wide cure"\nLEAVE D2593`), /others-change \(the words after its HIS WORD were not found/)
  refused(await g.agent(`${prompt}\nHIS WORD others-change: "as recommended"\nLEAVE D2593`), /others-change/)
})
inWorld('find 1.5: an answer that names nothing is quoted back, so that a chat is never left guessing', async (w, g) => {
  await sorted(w, g)
  assert.match(refused(await g.agent(`Fix F1 of \`${w.dir}/job/read9/A.md\`.\nLEAVE that one alone`)), /Read, but it names none of them: "LEAVE that one alone"/)
})
inWorld('a find is also named by its helper\'s id, and by its number beside the id or the file', async (w, g) => {
  await sorted(w, g)
  refused(await g.agent(`Mend what helper ${A.slice(0, 9)} found.`), /FIND 1[\s\S]*FIND 3/)
  assert.doesNotMatch(refused(await g.agent(`Mend finding 1 of helper ${A}.`)), /FIND 3/)
  passes(await g.agent(`Fix F2 of \`${w.dir}/job/read9/A.md\`, nothing else.`))
  refused(await g.agent(`Fix F1 of \`${w.dir}/job/read9/A.md\`.`), /FIND 1/)
  refused(await g.agent(`The report: \`${w.dir}/job/read9/A.md\`.\nFix F2 first.`), /FIND 1/)
})
inWorld('find 2.6 and 1.7: a helper\'s second report leaves its first one\'s file bound; by its id the last one speaks, a clean one too', async (w, g) => {
  await sorted(w, g); w.now += 5 * MIN
  passes(await g.back(A, 'The second round.\nFINDS: none'))
  refused(await g.agent(`Mend what \`${w.dir}/job/read9/A.md\` found.`), /FIND 1/)
  passes(await g.agent(`Go on from helper ${A}.`))
  assert.doesNotMatch((await g.box(boxes['06:45'])).context, /Sorted by your helpers/)
})
inWorld('a message to the helper itself is stopped only when it names a marked find; an order that names nothing passes and is logged', async (w, g) => {
  await sorted(w, g)
  passes(await g('SendMessage', { to: A, message: 'Thank you. Also look at the bell.' }))
  passes(await g('SendMessage', { to: A, message: 'Mend FIND 2 yourself.' }))
  refused(await g('SendMessage', { to: A, message: 'Mend finding 1 yourself.' }), /others-change/)
  passes(await g.agent('Fix the fault where somebody else changed it first.'))
  assert.deepEqual([w.lanes().at(-1).door, lane(w)], ['Agent', 'free'])
})
inWorld('find 3.8: where the chat\'s log cannot be read, his words are taken as said, and that is logged', async (w, g) => {
  await sorted(w, g)
  const o = await answer({ ...w.input('Agent', { prompt: `Fix \`${w.dir}/job/read9/A.md\`.\nHIS WORD others-change: "never typed by him here"\nLEAVE D2593` }), transcript_path: undefined, session_id: 'gone' }, w.where)
  assert.equal(o, null); assert.equal(w.lanes().at(-1).unread, true)
})

/* ---------- 3. the look before a drawing is ordered ---------- */
const start = (p) => `Your work order is the file ${p}. Read it whole and do it.`
inWorld('the amber line\'s order to draw is refused once, with the ruling that had settled it and his order of work; then it goes', async (w, g) => {
  const p = w.put(`${w.dir}/job/amber/order.md`, fixture('amber-order.md')), why = refused(await g.agent(start(p)), /ASK GATE \(his D4568, D4573\): not started yet\. This orders a drawing/)
  assert.match(why.split('His order of work')[0], /D4271 /)
  assert.match(why.split('His order of work')[1], /Once the multi-squadron batch is live, build the day window first/)
  assert.match(why, /still drawn before it is built \(D1625\)/)
  assert.ok(why.split('Nobody can do today')[0].split('\n').every((l) => l.length <= 202), 'a ruling is 200 characters at most')
  passes(await g.agent(start(p) + ' High thinking.'))
  assert.equal(lane(w), 'looked')
})
inWorld('find 1.9 and 2.12: words added to a looked order let it through; another drawing does not, whatever file it names', async (w, g) => {
  const guide = w.put(`${w.dir}/how-to-draw.md`, 'How a drawing is made. Keep it short.'), one = `Draw a mock-up of the amber line above the buttons of the drag window. The how-to: ${guide}`
  const titled = (description, prompt) => g('Agent', { description, prompt })
  refused(await titled('Draw the amber line', one)); passes(await titled('Draw the amber line', `Something new is seen, so it is drawn first. ${one}`))
  refused(await titled('Draw the meeting', `Draw a mock-up of the meeting on both schedules, a new thing. The how-to: ${guide}`))
  const p = w.put(`${w.dir}/order.md`, fixture('amber-order.md')); refused(await titled('The page of question 4', start(p)))
  w.put(p, fixture('amber-order.md') + '\n\nIt shows something new on screen, so it is drawn before it is built, with nothing to choose.\n'); passes(await titled('The page of question 4', start(p)))
  w.put(p, fixture('meetings-order.md')); refused(await titled('The page of questions 1 to 3', start(p)))
})
inWorld('so is the meetings page\'s, with the rulings on a man who moves', async (w, g) => {
  const p = w.put(`${w.dir}/job/draw/order.md`, fixture('meetings-order.md'))
  assert.match(refused(await g.agent(start(p))), /^ {2}D(?:2243|2098|2149) /m); passes(await g.agent(start(p)))
})
inWorld('a reviewer, a fixer and a walker are never caught; a builder told of a mock-up is, once', async (w, g) => {
  const at = (n, t) => start(w.put(`${w.dir}/job/${n}.md`, t))
  passes(await g.agent(at('r1', fixture('amber-review.md')))); passes(await g.agent(at('r2', fixture('meetings-review.md'))))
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

/* ---------- 4. the look before a question ---------- */
inWorld('the box of 05:06 is refused once, with where to look and what nobody can do; sent again it goes through', async (w, g) => {
  w.he('which of these is quicker')
  const why = refused(await g.box(boxes['05:06']), /stopped once\. Send it again within the hour and it goes through, .*may change\. It asks him: "Which way for the stopped Undo piece\?"/)
  for (const x of [/His nearest rulings:\n {2}D\d+ /, /Nobody can do today:\n {2}others-change: nobody can have another person's change arrive/, /Ruled, not built yet:\n {2}undo-inputs: Undo and Redo reach only the squadron in view.*D2593/, /stop work on it, do not ask/, /no new case/, /which of these is quicker/, /row D<n>/, /near "<words>"/, /both ways/, /\(D1625\)/]) assert.match(why, x)
  assert.ok(why.indexOf('his order of work makes it wait') < why.indexOf('A ruling answers it'), 'what waits is not built because a ruling settles it')
  assert.match((await g.box(boxes['05:06'])).context, /^ASK GATE\./); assert.equal(lane(w), 'looked')
  assert.deepEqual(w.lanes().map((l) => [l.lane, l.rule]), [['refused', 'R1'], ['looked', undefined]])
})
inWorld('mended after the look it goes through; another question, another chat and the next day meet the look again', async (w, g) => {
  refused(await g.box(boxes['05:06']))
  passes(await g.box({ ...boxes['05:06'], ask: 'Which way for the stopped Undo piece? D2593 is silent on it.' }))
  refused(await g.box(boxes['07:49'])); assert.doesNotMatch(refused(await g.box({ ask: 'May a guest see the bell?' })), /HIS TO DECIDE/)
  assert.equal((await answer({ ...w.input('mcp__ccd_turn__wrap_up', boxes['05:06']), session_id: 'another' }, w.where)).hookSpecificOutput.permissionDecision, 'deny')
  w.now += 25 * 60 * MIN; refused(await g.box(boxes['05:06']))
})
inWorld('a helper\'s line that waits for him stands in the look, with what to do about it', async (w, g) => {
  passes(await g.back(A, 'FINDS: none\nHIS TO DECIDE: may 142\'s own admin manage a meeting with a 149 man in it?'))
  assert.match(refused(await g.box(boxes['05:06'])), /Sorted by your helpers:\n {2}HIS TO DECIDE: may 142's own admin[\s\S]*bigger than your question: ask that one instead/)
})
inWorld('a question of a few small words is told apart by the box\'s summary, and always goes through the second time', async (w, g) => {
  const one = { ask: 'Build it as drawn?', recap: 'The amber line of the drag window is drawn above the buttons.' }
  refused(await g.box(one)); passes(await g.box(one))
  w.now += 90 * MIN   // for an hour its own words are enough, so that a summary may be rewritten
  refused(await g.box({ ask: 'Build it as drawn?', recap: 'The meeting shared by both squadrons is drawn on each schedule.' }))
  for (const ask of ['So?', 'Is it ok?']) { refused(await g.box({ ask })); passes(await g.box({ ask })) }
})
inWorld('a box with no question passes, and its context names the marked finds and the flagged ones', async (w, g) => {
  assert.equal((await g.box(boxes['06:45'])).context, 'ASK GATE. A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568).')
  passes(await g.back(A, "FIND 1 | NOT TODAY others-change\nFIND 2 | TODAY | Hunter ; Inputs ; Ranger becomes 149's, then Undo\nFIND 3 | TODAY | Saber ; Leave War ; presses Undo"))
  passes(await g.box({ ask: 'Merge live?', actions: [{ label: 'Merge live' }], recap: 'x' })); assert.equal(lane(w), 'quick')
  const { context } = await g.box(boxes['08:35'])
  assert.match(context, /not to be told as new faults nor asked about: FIND 1 of helper aaaaaaa11, others-change\./)
  assert.match(context, /Look again at: "FIND 2 [^"]*" \(man-moved\)/); assert.doesNotMatch(context, /FIND 3/)
  w.now += 13 * 60 * MIN
  assert.doesNotMatch((await g.box(boxes['08:35'])).context, /FIND 1/)
})
inWorld('the meetings page is refused once with the rulings on a man who moves; it goes up, and the boxes that point at it pass', async (w, g) => {
  const page = fixture('meetings-page.html')
  refused(await g.box(boxes['06:54']))
  const why = refused(await g.put(page), /"question 1 · may the button put the meeting back\?"/); assert.match(why, /^ {2}D(?:2243|2098|2149|2265) /m)
  passes(await g.put(page)); assert.equal(lane(w), 'looked')
  passes(await g.box(boxes['07:39'])); assert.equal(lane(w), 'pointer')
  passes(await g.box(boxes['06:54'])); w.now += 25 * 60 * MIN   // its look is a day old
  refused(await g.box(boxes['07:28'])); refused(await g.box(boxes['07:49'])); refused(await g.put(page))
  passes(await g.put(page.replace('by mistake', 'by accident')))
  const more = refused(await g.put(page.replace('<p>Reply with', '<h2>Question 4 · May a guest see the bell and its list of news?</h2><p>Decide: may he?</p><p>Reply with')))
  assert.match(more, /question 4/i); assert.doesNotMatch(more, /question 1/i)
})
inWorld('the amber page is refused once with the ruling that had settled it and his order of work', async (w, g) => {
  const why = refused(await g.put(fixture('amber-page.html')))
  for (const d of ['D4271', 'D4185']) assert.match(why.split('His order of work')[0], new RegExp(`^ {2}${d} `, 'm'))
  assert.match(why, /Once the multi-squadron batch is live, build the day window first/)
})
inWorld('the other doors: a page as words, a file sent, a second page of a set, a card, an edit; one that asks nothing passes', async (w, g) => {
  const asks = '<h2>Q4 Which colour for the bell?</h2><p>Suggested: A</p>'
  const twice = async (fn) => { refused(await fn()); passes(await fn()) }
  await twice(() => g('mcp__claude-artifacts__publish_version', { content: fixture('amber-page.html') }))
  await twice(() => g('SendUserFile', { files: [w.put(`${w.dir}/q.md`, 'Shall the roof be tiled?\n\nRecommended: yes.')], status: 'normal' }))
  await twice(() => g.put(asks, 'questions.html'))
  await twice(() => g('AskUserQuestion', { questions: [{ question: 'Blue or green for the squadron list?', options: [{ label: 'Blue', description: '' }] }] }))
  await twice(() => g('mcp__claude-artifacts__edit_version', { slug: 's', edits: [{ old_text: 'a', new_text: '<li>Keep the kettle on the left?</li>' }] }))
  passes(await g('mcp__claude-artifacts__edit_version', { slug: 's', edits: [{ old_text: 'a', new_text: 'It is built.' }] }))
  passes(await g('mcp__claude-artifacts__edit_version', { slug: 's', path: 'app.js', edits: [{ old_text: 'a', new_text: 'is it so?' }] }))
  passes(await g('mcp__claude-artifacts__publish_version', { content: '<h1>What was built</h1><p>All of it.</p>' }))
  passes(await g('SendUserFile', { files: [w.put(`${w.dir}/p.png`, 'x'), `${w.dir}/gone.md`] }))
  assert.equal(await g('Bash', { command: 'ls' }), null)
})
inWorld('a file named from the chat\'s own folder is read there', async (w, g) => { w.put(`${w.dir}/q.md`, 'Shall it be blue?\n\nRecommended: yes.'); refused(await g('SendUserFile', { files: ['../q.md'] })) })

/* ---------- the second read of the code (25 Dec 26, chat 597): seat and number ---------- */
inWorld('seat 1.3 and 3.2: an old list says its age in the look, and any call, a helper\'s start too, has it read anew behind it', async (w, g) => {
  let started = 0
  w.where.refresh = () => { started++ }
  assert.doesNotMatch(refused(await g.box(boxes['05:06'])), /read \d+ minutes ago/)
  w.now += 40 * MIN
  await answer({ hook_event_name: 'SubagentStart', session_id: SESSION, cwd: w.app }, w.where); assert.equal(started, 1)
  await g.box(boxes['06:45']); assert.equal(started, 2)
  assert.match(refused(await g.box(boxes['07:49'])), /194 branches, read 41 minutes ago/)
})
inWorld('seat 2.3: several questions in one call never go through on one look', async (w, g) => {
  const ask = (...qs) => g('AskUserQuestion', { questions: qs.map((question) => ({ question, options: [] })) }), q = (v) => `May 142's admin ${v} 149's leave on the Leave War?`
  refused(await ask(q('see'))); const why = refused(await ask(q('change'), q('delete'))); assert.match(why, /delete/)
})
inWorld('seat 2.4: a drawing order is known by its title too', async (w, g) => {
  const order = (description, about) => g('Agent', { description, prompt: `Your order is below. ${about}` })
  for (const [d, about] of [["Draw the morning's questions page", 'The bell on a phone, its count and where it sits.'], ['Make the owner\'s morning page', 'Leave War rows, a guest and their colours.'], ['Pictures and draft question card', 'Duty desks at night, the amber line, who signs.']]) refused(await order(d, about), /This orders a drawing/)
  for (const d of ['Review the questions page', 'Walk the drawing screen', 'Fix the bell']) { w.now += MIN; passes(await order(d, 'Sims on a weekend and the brief printed there.')) }
})
inWorld('seat 2.10 and 3.3: a file\'s caption that asks is stopped once; a page that cannot be read is logged open', async (w, g) => {
  const send = (caption) => g('SendUserFile', { files: [w.put(`${w.dir}/p.png`, 'x')], caption })
  refused(await send('Which of these two bells do you want on the phone?')); passes(await send('Which of these two bells do you want on the phone?')); passes(await send('The bell on a phone.'))
  passes(await g('SendUserFile', { files: [`${w.dir}/gone.html`] })); assert.equal(lane(w), 'open')
})

/* ---------- the redesign of 25 Dec 26 (a fresh Fable's): the same question is the same sentence ---------- */
const RULED = 'You ruled that the grey note stands above the row he pressed, in this window and for one note only, and later that a line which moves must move for a reason he can see, which says nothing of the amber line; you also ruled that no button moves under his thumb, whatever stands above it, and that the days beside it stay where they are when a note opens.'
inWorld('the redesign, B: sent again with rulings named beside it, a question goes through whatever their length, for a day', async (w, g) => {
  const q = 'Shall the amber line of the drag window stand above the buttons?', box = (ask, recap = 'It is drawn.') => g.box({ ask, recap, actions: [{ label: 'Above' }, { label: 'Below' }] })
  refused(await box(q)); passes(await box(q, RULED)); passes(await box(`${RULED} ${q}`)); passes(await box(`${q} ${RULED}`))
  w.now += 25 * 60 * MIN; refused(await box(q, RULED))
})
inWorld('the redesign, B: a question like it is another question: a word that turns it round, in one call or the next', async (w, g) => {
  const box = (ask) => g.box({ ask, recap: '', actions: [] })
  refused(await box("May a guest see 149's leave on the Leave War?")); refused(await box("May a guest not see 149's leave on the Leave War?")); passes(await box("May a guest see 149's leave on the Leave War?"))
  refused(await box('Shall only admins of 142 see the leave of 149?')); refused(await box('Shall all admins of 142 see the leave of 149?'))
  refused(await box('Is it red?')); refused(await box('May a guest of 149 see the red names of men on leave of 142 in the Leave War, and change them?'))
})
inWorld('the redesign, B: a short question is its own for an hour from the look, and word for word for a day', async (w, g) => {
  const box = (recap) => g.box({ ask: 'Build it as drawn?', recap, actions: [{ label: 'Build it' }] }), first = 'The amber line is drawn above the buttons.'
  refused(await box(first)); passes(await box('The amber line, drawn; you ruled nothing on it.')); w.now += 50 * MIN; passes(await box('The amber line once more.'))
  w.now += 45 * MIN; refused(await box('The shared meetings page is drawn.')); w.now += 3 * 60 * MIN; passes(await box(first))
})
inWorld('the redesign, B: an order to draw is known by its title: its file may take the rulings in; another title is another drawing', async (w, g) => {
  const p = `${w.dir}/order-7.md`, order = (description) => g('Agent', { description, prompt: `Your order is ${p}. Read it whole.` })
  w.put(p, 'Work order: draw one questions page about the amber line.\nAbove the buttons.'); refused(await order("Draw the amber line's place"), /This orders a drawing/)
  w.put(p, `${RULED}\nWork order: draw one questions page about the amber line.\nBelow the buttons, as ruled.`); passes(await order("Draw the amber line's place")); refused(await order('Draw the bell on a phone'), /This orders a drawing/)
})
inWorld('the redesign, A: a page numbered by badges, the box that points at it, and a question added to it', async (w, g) => {
  const item = (n, t) => `<h2><span>${n}</span>${t}</h2><p>Recommended: yes</p>`, page = `<h1>Day count</h1><h2>Questions</h2>${item(1, 'Should the count skip a holiday?')}${item(2, 'Should it skip a sick day?')}${item(3, 'Who may see the count?')}`
  const why = refused(await g.put(page)); for (const t of [/skip a holiday/, /skip a sick day/, /who may see the count/]) assert.match(why, t)
  passes(await g.put(page)); passes(await g.box({ ask: 'Take 1A, 2A and 3A?', actions: [{ label: '1A 2A 3A' }] })); assert.equal(lane(w), 'pointer')
  const more = refused(await g.put(page + item(4, 'Shall guests lose their bell?'))); assert.match(more, /It asks him: "(?:4\.? )?shall guests lose their bell\?"\./)
})

inWorld('the read of the redesign, 3.2: his words, quoted in a question, are not in the store', async (w, g) => {
  refused(await g.box({ ask: 'You typed "the kettle goes on before every brief": shall I build it?', actions: [] })); refused(await g.put('<p>You typed the kettle goes on before every brief. Shall I build the kettle for every brief?</p><p>Recommended: yes</p>'))
  assert.doesNotMatch(readFileSync(`${w.home}/looked/${SESSION}.jsonl`, 'utf8'), /kettle/)
})
inWorld('the read of the redesign, 3.7: a drawing\'s short title counts for an hour, its very words for a day', async (w, g) => {
  const order = (prompt) => g('Agent', { description: 'Draw the page', prompt }), first = 'Draw a mock-up of the bell on a phone.'
  refused(await order(first)); passes(await order(`${first} It shows something new.`)); w.now += 2 * 60 * MIN
  refused(await order('Draw a mock-up of the shared meeting.')); passes(await order(first))
})
inWorld('the read of the redesign, 3.8: a drawing that carries on a find gets one refusal, both halves whole, under 9,500 letters', async (w, g) => {
  passes(await g.back(A, Array.from({ length: 30 }, (_, i) => `FIND ${i + 1} | NO PRESSES KNOWN | tried | D${2500 + i}: ruled, not built`).join('\n')))
  const why = refused(await g('Agent', { description: 'Draw the bell on a phone for his page', prompt: `Draw a mock-up of the bell, from what helper ${A} found.` })); assert.ok(why.length < 9500, String(why.length)); assert.match(why, /LEAVE <it>/); assert.match(why, /Then send it again within the hour under the same title .* and it goes through/)
})

/* ---------- the second redesign of 25 Dec 26 (a fresh Opus's, D4551) ---------- */
const Q = 'Should the amber line under a late input stay on the printed schedule?'
const BESIDE = ['He ruled "keep it on the board." ', 'He ruled "keep it on the board". ', 'You asked: “Why is it amber?” ', '“Why is it amber?” (you, 3 December) ', 'D4185 keeps it on the board; ', 'You ruled that it stays on the board: ']
inWorld('the second redesign: his words quoted beside a question, whatever marks they end in, never have it stopped again', async (w, g) => {
  const doors = { box: (t) => g.box({ ask: t, recap: '', actions: [{ label: 'Stay' }, { label: 'Go' }] }), card: (t) => g('AskUserQuestion', { questions: [{ question: t, options: [{ label: 'Stay', description: '' }] }] }), page: (t) => g.put(`<h2>The line</h2><p>${t}</p><p>Recommended: yes</p>`) }
  for (const [door, send] of Object.entries(doors)) {
    w.now += 25 * 60 * MIN; refused(await send(Q))
    for (const b of BESIDE) { assert.equal((await send(b + Q))?.deny ?? null, null, `${door}: ${b}`); assert.equal((await send(`${Q} ${b}`))?.deny ?? null, null, `${door}, after: ${b}`) }
    refused(await send(Q.replace('stay on', 'not stay on'))); refused(await send(`${Q} Should a guest of 149 delete the leave of any man of 142?`))
  }
})
inWorld('the second redesign: a settled question taken out and the rest renumbered, the rest go up', async (w, g) => {
  const T = ['May a guest see the bell of another squadron?', 'Should the count skip a holiday on the board?', 'Who may change the count once it is published?'], foot = '<p>Recommended: yes to all.</p>'
  for (const head of [(n, t) => `<h2>Question ${n}: ${t}</h2>`, (n, t) => `<h2><span>${n}</span> ${t}</h2>`, (n, t) => `<h2>${n}. ${t}</h2>`]) {
    w.now += 25 * 60 * MIN
    refused(await g.put(T.map((t, i) => head(i + 1, t)).join('') + foot + '<p>Reply with 1A 2A 3A, or say what to change.</p>')); passes(await g.put(T.slice(1).map((t, i) => head(i + 1, t)).join('') + foot + '<p>Reply with 1A 2A, or say what to change.</p>'))
  }
  refused(await g.box({ ask: 'Shall the walk of the amber line start on 6 Feb?', actions: [] })); refused(await g.box({ ask: 'Shall the walk of the amber line start on 9 Feb?', actions: [] }))
})
inWorld('the second redesign: a box that asks with no "?" goes through with a ruling beside it', async (w, g) => {
  const box = (ask) => g.box({ ask, recap: '', actions: [{ label: '20:00' }, { label: '22:00' }] }), pick = 'Pick the hour of the walk tonight.'
  refused(await box(pick)); passes(await box(`${pick} D4424 sends long ones to the cloud.`)); refused(await box('Pick the colour of the bell tonight.'))
})

/* ---------- when it fails it lets the call through ---------- */
inWorld('an error inside lets the call through and is logged open; no list of rulings, and it searches this folder', async (w, g) => {
  writeFileSync(`${w.home}/list-app.json`, '{ broken')
  assert.match(refused(await g.box(boxes['05:06'])), /only this folder was searched/)
  const bad = w.input('mcp__ccd_turn__wrap_up', { get ask() { throw new Error('no') } })
  assert.equal(await answer(bad, w.where), null); assert.equal(lane(w), 'open')
})
inWorld('a look that cannot be noted lets the call through, or it would be refused for ever', async (w, g) => {
  mkdirSync(`${w.home}/looked/${SESSION}.jsonl`, { recursive: true })
  passes(await g.box(boxes['05:06'])); assert.equal(lane(w), 'open')
  passes(await g.agent('Draw a mock-up of the amber line.')); assert.equal(lane(w), 'open')
})
const asApp = (w, input) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' } })
inWorld('as the app runs it: its words on the output for a refusal, nothing for a call it does not know, never a failure', async (w) => {
  const r = asApp(w, JSON.stringify(w.input('mcp__ccd_turn__wrap_up', boxes['05:06'])))
  assert.equal(r.status, 0, r.stderr)
  const o = JSON.parse(r.stdout); assert.equal(o.hookSpecificOutput.permissionDecision, 'deny'); assert.equal('systemMessage' in o, false)
  for (const input of [JSON.stringify(w.input('Bash', {})), 'not json', '']) { const q = asApp(w, input); assert.deepEqual([q.status, q.stdout], [0, '']) }
})
test('started by its path in another letter case, as Windows may give it, it still runs', { skip: process.platform !== 'win32' }, () => {
  const w = world()
  try { assert.match(spawnSync(process.execPath, [hook.toUpperCase().replace(/MJS$/, 'mjs')], { input: JSON.stringify(w.input('mcp__ccd_turn__wrap_up', boxes['05:06'])), encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' } }).stdout, /"deny"/) } finally { w.end() }
})
inWorld('find 1.8 and 3.5: orders sent side by side are each shown the look once, and lose nothing', async (w) => {
  const orders = ['the amber line of the drag window', 'the meeting on both schedules', 'the bell and its red mark', 'the traffic list on a phone'].map((t) => JSON.stringify({ ...w.input('Agent', { prompt: `Draw a mock-up of ${t}, a new thing for him.` }) }))
  const all = () => Promise.all(orders.map((input) => new Promise((done) => {
    const p = spawn(process.execPath, [hook], { env: { ...process.env, ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' }, stdio: ['pipe', 'pipe', 'ignore'] })
    let out = ''; p.stdout.on('data', (d) => { out += d }); p.on('close', () => done(out)); p.stdin.end(input)
  })))
  assert.ok((await all()).every((o) => /"deny"/.test(o)), 'each is refused the first time'); assert.deepEqual(await all(), ['', '', '', ''])
})
inWorld('a list over ten minutes old starts a reading of it and is not waited for', async (w, g) => {
  let started = 0
  w.where.refresh = () => { started++ }
  await g.box(boxes['05:06']); assert.equal(started, 0, 'a minute old')
  w.now += 20 * MIN
  const at = Date.now(); refused(await g.box(boxes['07:49'])); assert.equal(started, 1); assert.ok(Date.now() - at < 3000)
})
inWorld('find 1.1 and 3.2: a fortnight\'s store does not hold up an order, a report or a box', async (w, g) => {
  const lines = []
  for (let r = 0; r < 3500; r++) for (let n = 1; n <= 3; n++) lines.push(JSON.stringify({ at: w.now - r * 5 * MIN, agent: `a${String(r).padStart(16, '0')}`, n: String(n), state: 'TODAY', name: '', rulings: [{ d: 'D2593', says: 'ruled, not built' }], line: `FIND ${n} | TODAY | Saber ; Leave War ; presses button ${r} of the day ${n} | D2593: ruled, not built` }))
  mkdirSync(`${w.home}/finds`, { recursive: true }); appendFileSync(`${w.home}/finds/old.jsonl`, lines.join('\n') + '\n')
  const names = Array.from({ length: 12 }, (_, i) => w.put(`${w.dir}/job/r${i}.md`, 'words of a report, quite long, '.repeat(1300)))
  const at = Date.now()
  passes(await g.agent(`Read ${names.join(' and ')}.`)); passes(await g.back(A, 'FINDS: none')); await g.box(boxes['05:06'])
  assert.ok(Date.now() - at < 5000, `${Date.now() - at} ms`)
})
inWorld('nothing half written is left in the store, and his typed words are not in it', async (w, g) => {
  w.he('a secret he typed here'); await g.box(boxes['05:06']); await g.back(A, 'no form')
  const files = readdirSync(w.home, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  assert.deepEqual(files.filter((f) => /tmp/.test(f.name)), [])
  assert.ok(files.every((f) => !readFileSync(`${f.parentPath}/${f.name}`, 'utf8').includes('a secret he typed')))
  rmSync(w.home, { recursive: true }); refused(await g.box(boxes['07:49']))
})
