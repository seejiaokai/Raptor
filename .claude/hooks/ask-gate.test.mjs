// [ASK-GATE], his D4568 and D4573. The guard on the real calls of 25 Dec 26 (raptor-port/scripts/ask-gate-fixtures/), in a throwaway
// store: nothing here reads or writes the real one. A test that names a find holds a fault the three code readers of that evening
// found. The rules and the commands: raptor-port/scripts/ask-gate.test.mjs. The list of his D4594: ask-gate-list.test.mjs.
// Run: node --test .claude/hooks/ask-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './ask-gate.mjs'
import './ask-gate-clear.test.mjs'   // the second helper's clearance (D4596), run with these for the same reason as the next
import './ask-gate-list.test.mjs'   // the list's own tests, run with these: GitHub's step names this file alone, and its workflow is a held one (D4270)
import { world, fixture, MIN, SESSION } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'

const hook = fileURLToPath(new URL('./ask-gate.mjs', import.meta.url)), boxes = JSON.parse(fixture('boxes.json'))
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w, gate(w)) } finally { w.end() } })
/** The guard on one call: { deny } or { context } or null for a call that goes through untouched. */
const gate = (w) => {
  const g = async (tool, input, more) => {
    const o = (await w.cleared(answer, () => answer(w.input(tool, input, more), w.where)))?.hookSpecificOutput   // a page is cleared by a second helper on the way (D4596)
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
/** The rulings a refusal asks a mark for, and the version it names. */
const wants = (why) => /No mark for: ([^\n]*)/.exec(why)?.[1].match(/\bD\d+\b/g) ?? [], version = (why) => /Gone through for ([0-9a-f]{8})/.exec(why)?.[1]
const TOUCH = (ids) => ids.length ? `${ids.join(', ')}: does not touch this` : '', comment = (...lines) => `\n<!-- His rulings, held against this page\n${lines.join('\n')}\n-->\n`
const FOR = (why, said = 'first version') => `Gone through for ${version(why)}: ${said}`
const onPage = (html, ...lines) => html + comment(...lines)   // the comment that ends the file
/** A page as it goes through: sent once for its look, then with every ruling asked for marked. */
const listed = async (send, html, ...extra) => { const why = refused(await send(html)), full = onPage(html, TOUCH(wants(why)), FOR(why), ...extra); passes(await send(full)); return full }
/** An order to draw as it goes through: refused, then with every ruling asked for marked. `send(words more)`. */
const drawnBy = async (send, about) => { const why = refused(await send(''), about), list = `\n${TOUCH(wants(why))}`; passes(await send(list)); return { why, list } }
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
  const p = w.put(`${w.dir}/job/amber/order.md`, fixture('amber-order.md')), { why, list } = await drawnBy((more) => g.agent(start(p) + more), /ASK GATE \(his D4568, D4573, D4594\): not started yet\. This orders a drawing/)
  assert.match(why.split('His order of work')[0], /D4271 /)
  assert.match(why.split('His order of work')[1], /Once the multi-squadron batch is live, build the day window first/)
  assert.match(why, /still drawn before it is built \(D1625\)/)
  assert.ok(why.split('Nobody can do today')[0].split('\n').every((l) => l.length <= 202), 'a ruling is 200 characters at most')
  passes(await g.agent(start(p) + list + '\nHigh thinking.'))
  assert.equal(lane(w), 'looked'); refused(await g.agent(start(p) + ' High thinking.'), /not sent yet/)
})
inWorld('find 1.9 and 2.12: words added to a looked order let it through; another drawing does not, whatever file it names', async (w, g) => {
  const guide = w.put(`${w.dir}/how-to-draw.md`, 'How a drawing is made. Keep it short.'), one = `Draw a mock-up of the amber line above the buttons of the drag window. The how-to: ${guide}`
  const titled = (description, prompt) => g('Agent', { description, prompt })
  const { list } = await drawnBy((more) => titled('Draw the amber line', one + more)); passes(await titled('Draw the amber line', `Something new is seen, so it is drawn first. ${one}${list}\n${TOUCH(wants((await titled('Draw the amber line', `Something new is seen, so it is drawn first. ${one}${list}`))?.deny ?? ''))}`))
  refused(await titled('Draw the meeting', `Draw a mock-up of the meeting on both schedules, a new thing. The how-to: ${guide}${list}`))
  const p = w.put(`${w.dir}/order.md`, fixture('amber-order.md')); const four = (await drawnBy((more) => titled('The page of question 4', start(p) + more))).list
  w.put(p, fixture('amber-order.md') + '\n\nIt shows something new on screen, so it is drawn before it is built, with nothing to choose.\n'); passes(await titled('The page of question 4', start(p) + four))
  w.put(p, fixture('meetings-order.md')); refused(await titled('The page of questions 1 to 3', start(p)))
})
inWorld('so is the meetings page\'s, with the rulings on a man who moves', async (w, g) => {
  const p = w.put(`${w.dir}/job/draw/order.md`, fixture('meetings-order.md'))
  assert.match((await drawnBy((more) => g.agent(start(p) + more))).why, /^ {2}D(?:2243|2098|2149) /m)
})
inWorld('a reviewer, a fixer and a walker are never caught; a builder told of a mock-up is, once', async (w, g) => {
  const at = (n, t) => start(w.put(`${w.dir}/job/${n}.md`, t))
  passes(await g.agent(at('r1', fixture('amber-review.md')))); passes(await g.agent(at('r2', fixture('meetings-review.md'))))
  passes(await g.agent(at('f', '# Work order 15: the wide cure of Undo\nBuild the cure, a failing test first.')))
  passes(await g.agent(at('wk', '# Walk 2: the drag window\nPress each button and take a picture of every step.')))
  const built = 'You build the approved mock-up into the app, a failing test first.'
  await drawnBy((more) => g.agent(built + more))
})
inWorld('an order that is both a drawing and the carrying on of a sorted find gets one refusal that says both', async (w, g) => {
  await sorted(w, g)
  const p = w.put(`${w.dir}/job/amber/order.md`, `${fixture('amber-order.md')}\nThe report: \`${w.dir}/job/read9/A.md\`.`)
  const why = refused(await g.agent(start(p))); assert.match(why, /not started\. This order carries on/); assert.match(why, /This orders a drawing/)
  assert.doesNotMatch(refused(await g.agent(start(p))), /This orders a drawing/); assert.doesNotMatch(refused(await g.agent(`${start(p)}\n${TOUCH(wants(why))}`)), /No mark for/)
  passes(await g.agent(`${start(p)}\nLEAVE others-change\nLEAVE D2593\n${TOUCH(wants(why))}`))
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
  const held = (html, y) => onPage(html, TOUCH(wants(y)), FOR(y)), full = held(page, why); refused(await g.put(page), /not sent yet/); passes(await g.put(full)); assert.equal(lane(w), 'looked')
  passes(await g.box(boxes['07:39'])); assert.equal(lane(w), 'pointer')
  passes(await g.box(boxes['06:54'])); w.now += 25 * 60 * MIN   // its look is a day old
  refused(await g.box(boxes['07:28'])); refused(await g.box(boxes['07:49'])); passes(await g.put(full))   // its list has no day
  refused(await g.put(full.replace('by mistake', 'by accident')), /another version/)
  const more = refused(await g.put(full.replace('<p>Reply with', '<h2>Question 4 · May a guest see the bell and its list of news?</h2><p>Decide: may he?</p><p>Reply with')))
  assert.match(more, /question 4/i); assert.match(more, /stopped\. It asks him/)
})
inWorld('the amber page is refused once with the ruling that had settled it and his order of work', async (w, g) => {
  const why = refused(await g.put(fixture('amber-page.html')))
  for (const d of ['D4271', 'D4185']) assert.match(why.split('His order of work')[0], new RegExp(`^ {2}${d} `, 'm'))
  assert.match(why, /Once the multi-squadron batch is live, build the day window first/)
})
inWorld('the other doors: a page as words, a file sent, a second page of a set, a card, an edit; one that asks nothing passes', async (w, g) => {
  const asks = '<h2>Q4 Which colour for the bell?</h2><p>Suggested: A</p>'
  const twice = async (fn) => { refused(await fn()); passes(await fn()) }
  await listed((content) => g('mcp__claude-artifacts__publish_version', { content }), fixture('amber-page.html'))
  await listed((t) => g('SendUserFile', { files: [w.put(`${w.dir}/q.md`, t)], status: 'normal' }), 'Shall the roof be tiled?\n\nRecommended: yes.\n</body>')
  await listed((t) => g.put(t, 'questions.html'), asks + '</body>')
  await twice(() => g('AskUserQuestion', { questions: [{ question: 'Blue or green for the squadron list?', options: [{ label: 'Blue', description: '' }] }] }))
  refused(await g('mcp__claude-artifacts__edit_version', { slug: 's', edits: [{ old_text: 'a', new_text: '<li>Keep the kettle on the left?</li>' }] }), /send the whole page/)
  await listed((content) => g('mcp__claude-artifacts__publish_version', { content }), '<h1>What was built</h1><p>All of it.</p>')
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
  w.put(p, 'Work order: draw one questions page about the amber line.\nAbove the buttons.'); const why = refused(await order("Draw the amber line's place"), /This orders a drawing/)
  w.put(p, `${RULED}\nWork order: draw one questions page about the amber line.\nBelow the buttons, as ruled.\n${TOUCH(wants(why))}`); const told = await order("Draw the amber line's place"); assert.doesNotMatch(told?.deny ?? '', /This orders a drawing/); refused(await order('Draw the bell on a phone'), /This orders a drawing/)
})
inWorld('the redesign, A: a page numbered by badges, the box that points at it, and a question added to it', async (w, g) => {
  const item = (n, t) => `<h2><span>${n}</span>${t}</h2><p>Recommended: yes</p>`, page = `<h1>Day count</h1><h2>Questions</h2>${item(1, 'Should the count skip a holiday?')}${item(2, 'Should it skip a sick day?')}${item(3, 'Who may see the count?')}`
  const why = refused(await g.put(page)); for (const t of [/skip a holiday/, /skip a sick day/, /who may see the count/]) assert.match(why, t)
  passes(await g.put(`${page}${comment(TOUCH(wants(why)), FOR(why))}`)); passes(await g.box({ ask: 'Take 1A, 2A and 3A?', actions: [{ label: '1A 2A 3A' }] })); assert.equal(lane(w), 'pointer')
  const more = refused(await g.put(page + item(4, 'Shall guests lose their bell?'))); assert.match(more, /shall guests lose their bell\?"/)
})

inWorld('the read of the redesign, 3.2: his words, quoted in a question, are not in the store', async (w, g) => {
  refused(await g.box({ ask: 'You typed "the kettle goes on before every brief": shall I build it?', actions: [] })); refused(await g.put('<p>You typed the kettle goes on before every brief. Shall I build the kettle for every brief?</p><p>Recommended: yes</p>'))
  assert.doesNotMatch(readFileSync(`${w.home}/looked/${SESSION}.jsonl`, 'utf8'), /kettle/)
})
inWorld('the read of the redesign, 3.7: a drawing\'s short title counts for an hour, its very words for a day', async (w, g) => {
  const order = (prompt) => g('Agent', { description: 'Draw the page', prompt }), first = 'Draw a mock-up of the bell on a phone.'
  refused(await order(first), /This orders a drawing/); refused(await order(`${first} It shows something new.`), /not sent yet/); w.now += 2 * 60 * MIN
  refused(await order('Draw a mock-up of the shared meeting.'), /This orders a drawing/); refused(await order(first), /not sent yet/)
})
inWorld('the read of the redesign, 3.8: a drawing that carries on a find gets one refusal, both halves whole, under 9,500 letters', async (w, g) => {
  passes(await g.back(A, Array.from({ length: 30 }, (_, i) => `FIND ${i + 1} | NO PRESSES KNOWN | tried | D${2500 + i}: ruled, not built`).join('\n')))
  const why = refused(await g('Agent', { description: 'Draw the bell on a phone for his page', prompt: `Draw a mock-up of the bell, from what helper ${A} found.` })); assert.ok(why.length < 9500, String(why.length)); assert.match(why, /LEAVE <it>/); assert.match(why, /No mark for: D\d+/)
})

/* ---------- the second redesign of 25 Dec 26 (a fresh Opus's, D4551) ---------- */
const Q = 'Should the amber line under a late input stay on the printed schedule?'
const BESIDE = ['He ruled "keep it on the board." ', 'He ruled "keep it on the board". ', 'You asked: “Why is it amber?” ', '“Why is it amber?” (you, 3 December) ', 'D4185 keeps it on the board; ', 'You ruled that it stays on the board: ']
inWorld('the second redesign: his words quoted beside a question, whatever marks they end in, never have it stopped again', async (w, g) => {
  // a page needs its list since D4594: its tests are below
  const doors = { box: (t) => g.box({ ask: t, recap: '', actions: [{ label: 'Stay' }, { label: 'Go' }] }), card: (t) => g('AskUserQuestion', { questions: [{ question: t, options: [{ label: 'Stay', description: '' }] }] }) }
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
    refused(await g.put(T.map((t, i) => head(i + 1, t)).join('') + foot + '<p>Reply with 1A 2A 3A, or say what to change.</p>'), /It asks him/); refused(await g.put(T.slice(1).map((t, i) => head(i + 1, t)).join('') + foot + '<p>Reply with 1A 2A, or say what to change.</p>'), /not sent yet/)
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
  await drawnBy((more) => g.agent('Draw a mock-up of the amber line.' + more))   // its list decides, not the store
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
  assert.ok((await all()).every((o) => /"deny"/.test(o)), 'each is refused the first time'); assert.ok((await all()).every((o) => /not sent yet/.test(o)), 'and said short the second, its look noted')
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

/* ---------- his D4594 (26 Dec 26): a drawing's order and a page go through only with a list of the rulings shown ---------- */
const nNew = (name, fn) => test(name, async () => { const w = world({ more: 'list-n-new.json' }); try { await fn(w, gate(w)) } finally { w.end() } })

nNew('chat 600\'s miss, the order: sent again with a sentence added it is refused, naming the colour ruling; with its list it goes', async (w, g) => {
  const p = w.put(`${w.dir}/600/work/draw-order.md`, fixture('n-new-order.md').replaceAll('{DIR}', w.dir)), first = `You are a fresh Opus on high thinking. Your whole order: read ${p} and follow it. Your own copy is ${w.dir}/600/fable1 (packages installed).`
  const send = (prompt = first) => g('Agent', { description: 'Draw three ways without the number', prompt })
  const why = refused(await send(), /ASK GATE \(his D4568, D4573, D4594\): not started yet\. This orders a drawing/), ids = wants(why); assert.ok(why.length < 9500, String(why.length))
  for (const d of ['D3964', 'D4290', 'D3462']) assert.ok(ids.includes(d) && why.includes(`\n  ${d} `), `${d} is shown and asked for`)   // D3462: the order names it, no search finds it
  const again = refused(await send(`${first} Nothing settled there is asked again; the page asks only what becomes of the gold dot.`), /not sent yet/); assert.ok(wants(again).includes('D3964')); assert.ok(again.length < 5500, 'said short the second time')
  const rest = TOUCH(ids.filter((d) => d !== 'D3964')), lacks = async (more) => wants(refused(await send(`${first}\n${rest}\n${more}`)))
  for (const [more, about] of [['', 'missing'], ['D3964:', 'an empty mark'], ['D3964: follows / differs', 'the choice left standing'], ['D3964: follows or differs', 'the same in words'], ['D3964: see the page', 'another word']]) assert.deepEqual(await lacks(more), ['D3964'], about)
  passes(await send(`${first}\n${rest}\n- **D3964**: follows`)); assert.equal(lane(w), 'looked')
  w.put(p, `${fixture('n-new-order.md').replaceAll('{DIR}', w.dir)}\r\n\r\n## His rulings\r\n${rest}\r\nD3964: Follows.\r\n`); assert.match(refused(await send()), /draw-order\.md: they count in the prompt alone/)
})
nNew('chat 600\'s miss, the page and its update: a list, and for the update the list gone through again', async (w, g) => {
  const page = fixture('n-new-page.html'), why = refused(await g.put(page), /stopped\. It asks him: "question 1: which one, a, b or c\?"/), ids = wants(why); assert.ok(why.length < 9500, String(why.length))
  for (const d of ['D3964', 'D4290', 'D3462']) assert.ok(ids.includes(d), `${d} is asked for`)   // D3462 by the page's words, not by its question
  assert.match(why, /hold index\.html=\S+index\.html`/); assert.match(refused(await g.put(page)), /not sent yet/); assert.ok(wants(refused(await g.put(page.replace('at 9 am', 'at ten')))).includes('D3964'))
  const rest = TOUCH(ids.filter((d) => d !== 'D3964' && d !== 'D3462')), with_ = (says) => onPage(page, rest, 'D3964: follows', `D3462: differs${says}`, FOR(why))
  assert.match(refused(await g.put(with_(': nine purple kettles stand here'))), /D3462 \("nine purple kettles stand here"\)/); assert.match(refused(await g.put(with_(''))), /D3462/)
  const good = with_(': “Our new version of that number can hide an everyday change”'); passes(await g.put(good)); passes(await g.put(good)); assert.equal(lane(w), 'looked'); passes(await g.put(with_(': picture: no dot here')))
  // 28 minutes later the same page went up changed, its question the same
  w.now += 28 * MIN
  const next = good.replace('<h2>The example</h2>', '<h2>The example</h2><p>The exact edits, and what Fable thinks.</p>'), stale = refused(await g.put(next), /another version/)
  refused(await g.put(next), /another version/); passes(await g.put(good)); assert.notEqual(version(stale), version(why)); assert.doesNotMatch(stale, /It asks him/)
  const again = next.replace(FOR(why), () => `${TOUCH(wants(stale))}\n${FOR(stale, 'the exact edits, and what Fable thinks')}`); passes(await g.put(again)); refused(await g.put(again.replace(': the exact edits, and', ':').replace(/(Gone through for \w+):[^\n]*/, '$1')), /what changed/)
})
const some = (n = 1) => `<!DOCTYPE html><html><head><title>The bell, round ${n}</title></head><body><h1>The bell</h1><p>Shall the bell of a guest ring on a phone at night?</p><p>Recommended: yes</p></body></html>`
const version_ = (g, more = {}) => (html) => g('mcp__claude-artifacts__publish_version', { title: 't', content: html, ...more })
inWorld('D4594: publish_version, publish_files and a file sent each need the list; so does any page with a picture or that says it is a drawing', async (w, g) => {
  await listed(version_(g), some(1)); await listed(g.put, some(2)); await listed((html) => g('SendUserFile', { files: [w.put(`${w.dir}/s.html`, html)] }), some(3)); await listed((html) => g('SendUserFile', { files: [w.put(`${w.dir}/s.md`, html)] }), 'Shall the roof be tiled?\n\nRecommended: yes.</body>')
  const silent = '<html><title>Before and after</title><body><h1>New heading</h1><p>Left: before. Right: after.</p><img src="a.png"></body></html>'
  assert.match(refused(await g.put(silent)), /stopped\. No question stands in its words;/); refused(await g.put(silent), /not sent yet/); await listed(g.put, silent); await listed(g.put, '<html><body><h1>A mock-up of the bell</h1><div class="bell">3</div></body></html>')
  await listed(g.put, '<html><title>The night</title><body><h1>What was built</h1><p>The bell rings.</p></body></html>')   // every page: nothing guesses what it shows
})
inWorld('D4594: a page already up: an edit of a piece is refused, a picture or a style alone too; the whole page goes with its list', async (w, g) => {
  const files = (names, more = { slug: 's' }) => g('mcp__claude-artifacts__publish_files', { ...more, files: Object.entries(names).map(([as, text]) => ({ as, path: w.put(`${w.dir}/page/${as}`, text) })) })
  for (const input of [{ edits: [{ old_text: 'amber', new_text: 'grey' }] }, { path: 'css/site.css', edits: [{ old_text: 'a', new_text: 'b' }] }]) assert.match(refused(await g('mcp__claude-artifacts__edit_version', { slug: 's', ...input })), /send the whole page/)
  for (const n of ['a.png', 'site.css', 'app.js']) assert.match(refused(await files({ [n]: 'x' })), /send the page itself along/)
  passes(await files({ 'data.json': '{}' })); await listed((h) => files({ 'site.css': 'x', 'index.html': h }), '<h1>All answered</h1><p>Nothing to look at now.</p>')
  const both = (pic) => (html) => files({ 'index.html': html, 'a.png': pic }, { title: 't' }), full = await listed(both('grey'), some()); passes(await both('grey')(full)); refused(await both('amber')(full), /another version/)
})
inWorld('D4594: two pages in one call: one list, the rulings of both; a page is never let by on another\'s marks', async (w, g) => {
  const page = (t, words) => `<html><title>${t}</title><body><h1>${t}</h1><p>${words}</p><p>Build it as drawn?</p><p>Recommended: yes</p></body></html>`
  const a = page('The amber line', 'The amber line of the drag window stands above the buttons.'), b = page('Meetings', 'A meeting shared by both squadrons is shown whole on each schedule, and a man who moves.'), two = (x, y) => g('mcp__claude-artifacts__publish_files', { title: 't', files: [x, y].map((h, i) => ({ as: `${i}.html`, path: w.put(`${w.dir}/two/${i}.html`, h) })) })
  const whyA = refused(await g.put(a)), full = onPage(a, TOUCH(wants(whyA)), FOR(whyA)); passes(await g.put(full)); const whyB = refused(await g.put(b)); assert.ok(wants(whyB).some((d) => !wants(whyA).includes(d)))
  const why = refused(await two(full, b), /another version/); assert.ok(wants(why).length); passes(await two(onPage(a, TOUCH([...wants(whyA), ...wants(why)]), FOR(why)), b))
})
inWorld('D4594: the next day, another chat and a store that cannot be written: the list alone decides', async (w, g) => {
  const full = await listed(g.put, some()), other = async (html) => (await answer({ ...w.input('mcp__claude-artifacts__publish_version', { slug: 's', content: html }), session_id: 'taken-over' }, w.where))?.hookSpecificOutput.permissionDecisionReason
  w.now += 26 * 60 * MIN; passes(await g.put(full)); assert.equal(await other(full), undefined); assert.match(await other(full.replace('ring', 'ring twice')), /another version/)
  rmSync(`${w.home}/looked`, { recursive: true }); mkdirSync(`${w.home}/looked/${SESSION}.jsonl`, { recursive: true })
  refused(await g.put(some(7))); await listed(g.put, some(7)); passes(await g('mcp__claude-artifacts__publish_files', { title: 't', files: [{ as: 'index.html', path: `${w.dir}/gone.html` }] })); assert.equal(lane(w), 'open')
})
inWorld('D4594: a box and a card stay as they were, before the page and after it', async (w, g) => {
  const q = 'Shall the bell of a guest ring on a phone at night?', box = (ask) => g.box({ ask, recap: '', actions: [{ label: 'Ring' }, { label: 'Not' }] })
  refused(await box(q), /stopped once\. Send it again within the hour and it goes through/); passes(await box(q)); refused(await g.put(some())); await listed(g.put, some(2)); passes(await box(q))
  const other = 'May a member mute the kettle of another squadron at night?'; await listed(g.put, some(3).replace('Shall the bell of a guest ring on a phone at night?', other)); passes(await box(other))
})
inWorld('D4594: a list above an order hides nothing; "differs" on an order says how, in three words', async (w, g) => {
  const message = (m) => g('SendMessage', { to: B, message: m }), order = 'Draw the amber line of the drag window, twice.', why = refused(await message(order)), ids = wants(why)
  assert.deepEqual(wants(refused(await message(`${ids[0]}: follows\n${order}`))), ids.slice(1)); passes(await message(`${TOUCH(ids)}\n${order}`))
  const one = (words) => message(`${order}\n${TOUCH(ids.slice(1))}\n${ids[0]}: differs: ${words}`); refused(await one('twice'), /none of the three shapes/); passes(await one('drawn below the buttons, as he asked'))
})
inWorld('D4594: an order that is both a drawing and the carrying on of a find: the list and the LEAVE line in one go', async (w, g) => {
  passes(await g.back(A, 'FIND 1 | NOT TODAY others-change')); const send = (more) => g('Agent', { description: 'Draw the bell for his page', prompt: `Draw a mock-up of the bell, from what helper ${A} found.${more}` }), why = refused(await send(''), /carries on/)
  assert.match(refused(await send(`\n${TOUCH(wants(why))}`)), /carries on/); assert.ok(wants(refused(await send('\nLEAVE others-change'))).length); passes(await send(`\nLEAVE others-change\n${TOUCH(wants(why))}`))
})
inWorld('D4594: as the app runs it, with Windows line ends and 24 MB of pictures in the page, within a few seconds', async (w) => {
  const big = some().replace('<p>Rec', () => `<img src="data:image/png;base64,${'QUJD'.repeat(6e6)}"><p>Rec`).replace(/<p>/g, '\r\n<p>'), path = `${w.dir}/big.html`, given = process.platform === 'win32' ? path.replace(/\//g, '\\') : path
  const send = (html) => { w.put(path, html); const at = Date.now(), r = asApp(w, JSON.stringify(w.input('mcp__claude-artifacts__publish_files', { title: 't', files: [{ as: 'index.html', path: given }] }))); assert.ok(Date.now() - at < 9000, `${Date.now() - at} ms`); assert.equal(r.status, 0, r.stderr); return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason : null }
  const why = send(big); assert.match(why, /stopped\. It asks him/); const full = big + comment(TOUCH(wants(why)), FOR(why)).replace(/\n/g, '\r\n'), no = send(full); assert.match(no, /no second helper has cleared this version/)   // D4596
  // a fresh helper's report comes in by the app's own way too, and the page goes
  const mark = /`CLEARS (P-[0-9a-f]{8})`/.exec(no)[1], id = 'a607607607607607a'; w.now = Date.now() + 1; w.helper(id, { order: mark })
  const back = asApp(w, JSON.stringify(w.input('SubagentHandback', { message: `${wants(why).join(', ')}: held against the page, true\nCLEARS ${mark}\nFINDS: none` }, { agent_id: id }))); assert.deepEqual([back.status, back.stdout], [0, ''])
  assert.equal(send(full), null)
})

/* ---------- the read of the list (D4594): Astra's two seats, seat and number ---------- */
const sendAll = (w, g, more = {}) => (files) => g('mcp__claude-artifacts__publish_files', { ...more, files: Object.entries(files).map(([as, t]) => ({ as, path: w.put(`${w.dir}/sent/${as}`, t) })) })
const DRAWS = 'Draw a mock-up of the amber line.'
for (const [n, html] of Object.entries({ figure: '<figure><img src="a.png"></figure>', title: '<title>Mock-up</title><table><tr><td>3 pending</td></tr></table>', background: '<body><div style="background:url(a.png);height:40px"></div></body>', 'a comment closed at once': '<body><!--><img src="a.png"><!-- credit --></body>', markdown: '# After\n![After](a.png)' })) inWorld(`the list's read, 1.1, 1.4 and 2.6: a picture or a drawing is seen whatever stands round it: ${n}`, async (w, g) => { refused(await g.put(html, n === 'markdown' ? 'p.md' : 'p.html')) })
inWorld('the list\'s read, 1.2: a page is known by the name it is sent under too; a picture beside mere notes does not go alone', async (w, g) => {
  const as = (name) => g('mcp__claude-artifacts__publish_files', { slug: 's', files: [{ as: name, path: w.put(`${w.dir}/draft.tmp`, '<body><img src="a.png"></body>') }] })
  refused(await as('index.html')); refused(await as('a.png')); refused(await sendAll(w, g, { slug: 's' })({ 'notes.md': 'Changed colours', 'a.png': 'new' }), /send the page itself along/)
})
inWorld('the list\'s read, 1.3 and 2.8: two pictures that change places, and a space that changes a colour, make another version', async (w, g) => {
  const send = (a, b) => (html) => sendAll(w, g, { title: 't' })({ 'index.html': html, 'a.png': a, 'b.png': b }), full = await listed(send('grey', 'amber'), '<body><p>The bell</p><img src="a.png"><img src="b.png"></body>'); refused(await send('amber', 'grey')(full), /another version/)
  const css = await listed(g.put, '<body><style>.row .dot{color:orange}</style><div class="row"><span class="dot">Mock-up</span></div></body>'); refused(await g.put(css.replace('.row .dot', '.row.dot')), /another version/)
})
inWorld('the list\'s read, 1.4: a list that stands in a text box is seen by him, and is none', async (w, g) => {
  const html = some().replace('</body>', '<textarea></textarea></body>'), why = refused(await g.put(html)); refused(await g.put(html.replace('</textarea>', comment(TOUCH(wants(why)), FOR(why)) + '</textarea>')))
})
inWorld('the list\'s read, 1.5, 2.5 and 2.7: "LEAVE WAR" is no answer about a find; an empty line under a half list hides no order', async (w, g) => {
  refused(await g.agent(`LEAVE WAR: ${DRAWS}`)); const send = (message) => g('SendMessage', { to: B, message }), ids = wants(refused(await send(DRAWS))); assert.ok(ids.length > 1); refused(await send(`${ids[0]}: follows\r\n\r\n${DRAWS}`))
  await drawnBy((more) => g.agent('Draw the amber line above the buttons.\r\nLEAVE WAR: The dot stays gold.' + more))
})
inWorld('the list\'s read, 1.6, 1.7 and 2.3: marks come from the prompt alone, never from a file', async (w, g) => {
  const put = (name, words, marks = '') => w.put(`${w.dir}/${name}.md`, `${DRAWS} Place it ${words}.\n${marks}`), p = put('old', 'at 8 am'), ids = wants(refused(await g.agent(start(p)))); put('old', 'at 8 am', TOUCH(ids)); refused(await g.agent(start(p)), /they count in the prompt alone/); passes(await g.agent(start(p) + '\n' + TOUCH(ids)))
  refused(await g.agent(`${start(put('now', 'at 9 am'))} Compare yesterday at ${p}`))
})
nNew('the list\'s read, 1.7 and 2.11: a brief of the project\'s own is read for the rulings it names, however many', async (w, g) => {
  const path = w.put(`${w.dir}/app/raptor-port/docs/superpowers/briefs/order.md`, 'Follow D3462.'); assert.ok(wants(refused(await g('Agent', { description: 'Draw the kettle', prompt: start(path) }))).includes('D3462'))
  const ids = JSON.parse(fixture('list-n-new.json')).slice(0, 25).map((x) => x.id), why = refused(await g.agent(`${DRAWS}\n${'Above the heading. '.repeat(80)}\nRead ${ids.join(', ')}, D9001.`)); assert.deepEqual([...ids, 'D9001'].filter((d) => !wants(why).includes(d)), []); assert.ok(why.length < 9500, String(why.length))
})
inWorld('the list\'s read, 1.8 and 2.10: a choice left standing and an empty "picture:" are no marks', async (w, g) => {
  const [id, ...rest] = wants(refused(await g.agent(DRAWS))); for (const m of ['does not touch this / follows', 'does not touch this or follows', 'differs: picture:', 'differs: "picture"']) refused(await g.agent([DRAWS, TOUCH(rest), `${id}: ${m}`].join('\n')))
})
inWorld('the list\'s read, 1.9 and 2.12: a page only held is not one he has: a box that points at its answers is still stopped', async (w, g) => {
  const { run } = await import('../../raptor-port/scripts/ask-gate.mjs'), hold = async (html) => (await run(['hold', `index.html=${w.put(`${w.app}/q.html`, html)}`], w.where)).out, why = await hold(some()); assert.match(await hold(onPage(some(), TOUCH(wants(why)), FOR(why))), /^Its list is whole/); refused(await g.box({ ask: 'Take 1A and 2B?', actions: [] }))
})
inWorld('the list\'s read, 1.10: a large picture is known by all of it, and a page too large to read is never called whole', async (w, g) => {
  const { run } = await import('../../raptor-port/scripts/ask-gate.mjs'), send = (c) => (html) => sendAll(w, g, { title: 't' })({ 'index.html': html, 'a.png': 'x'.repeat(64e6) + c }), full = await listed(send('a'), '<body><img src="a.png"></body>'); refused(await send('b')(full), /another version/)
  assert.doesNotMatch((await run(['hold', w.put(`${w.app}/q.html`, `<body><img src="data:image/png;base64,${'AAAA'.repeat(16e6)}"></body>`)], w.where)).out, /Its list is whole/)
})
inWorld('the list\'s read, 2.1: a question in a caption beside a page with its list is stopped once, as a caption is', async (w, g) => {
  const full = await listed((h) => g.put(h, 'q.html'), some()), send = () => g('SendUserFile', { files: [w.put(`${w.dir}/q.html`, full)], caption: Q }); refused(await send(), /stopped once/); passes(await send())
})
inWorld('the list\'s read, 2.4: words parted by a thin space, or said of a picture in single marks, are found', async (w, g) => { for (const tag of ['<p>The dot&thinsp;stays gold</p>', "<img src='x' alt='The dot stays gold'>"]) await listed(g.put, some().replace('<body>', '<body>' + tag), 'D3964: differs: The dot stays gold') })
inWorld('the list\'s read, 2.9: a log that cannot be written cancels no refusal', async (w, g) => { mkdirSync(`${w.home}/log-2026-12.jsonl`); refused(await g.put(some())) })
inWorld('the list\'s read, 2.13: a page PowerShell wrote, two bytes a letter, is read', async (w, g) => { refused(await g('SendUserFile', { files: [w.put(`${w.dir}/ps.html`, Buffer.from('\uFEFF<html><body><img src="a.png"></body></html>', 'utf16le'))] })) })
inWorld('the list\'s read, 3.1: a reader\'s report named beside an order neither fills a mark nor takes one away', async (w, g) => {
  const p = w.put(`${w.dir}/read.md`, ''), order = (list) => g.agent(`${DRAWS} It stands above the buttons of the drag window, on a desktop and on a phone.\n${list}\nThe reader's report: ${p}`), ids = wants(refused(await order(''))); w.put(p, `${ids[0]}: follows the colours`); assert.deepEqual(wants(refused(await order(TOUCH(ids.slice(1))))), [ids[0]])
  w.put(p, `${ids[0]}: differs: the heading on both pictures is grey`); passes(await order(TOUCH(ids)))
})
inWorld('the list\'s read, 3.2: hold, run by the page\'s reviewer, lets no box of the chat by', async (w, g) => {
  const { run } = await import('../../raptor-port/scripts/ask-gate.mjs'); await run(['hold', w.put(`${w.app}/q.html`, some())], w.where); refused(await g.box({ ask: 'Shall the bell of a guest ring on a phone at night?', actions: [] }), /stopped once/)
})
inWorld('the list\'s read, 3.4 and 3.6: a picture taken away needs its page along; words copied with their tags are found', async (w, g) => {
  assert.match(refused(await g('mcp__claude-artifacts__publish_files', { slug: 's', files: [], remove: ['new.png'] })), /send the page itself along/); await listed(g.put, some().replace('<body>', '<body><p>The <b>dot</b> doesn&rsquo;t stay gold</p>'), 'D3964: differs: The <b>dot</b> doesn&rsquo;t stay gold')
})

/* ---------- a fresh Fable's redesign (D4340): nothing guessed where a list stands, what a version is or how a mark reads ---------- */
inWorld('the redesign of the list, A: every file an order names is read for the rulings it names, and none for marks', async (w, g) => {
  const brief = w.put(`${w.app}/raptor-port/docs/superpowers/briefs/now.md`, `${DRAWS} Follow D4185.`), note = w.put(`${w.dir}/note.md`, 'Beside it: D9001.'), send = (more) => g('Agent', { description: 'Draw the amber line', prompt: `You draw a mock-up of the amber line. Your whole order: read ${brief}. A note: ${note}${more}` })
  const { why } = await drawnBy(send); for (const d of ['D4185', 'D9001']) assert.ok(wants(why).includes(d), d); passes(await send(`\nD2030 says the count stays\n${TOUCH(wants(why))}`)); assert.ok(wants(refused(await g('Agent', { description: 'Draw it on a phone', prompt: `${DRAWS}\nD2030 says the count stays` }))).includes('D2030'))
})
inWorld('the redesign of the list, B: a version is every file by the name it is sent under, and every name taken away', async (w, g) => {
  const page = '<body><p><b>3</b> pending</p><img src="before/1.png"><img src="after/1.png"></body>', send = (a, b, remove = []) => (html) => sendAll(w, g, { slug: 's', remove })({ 'index.html': html, 'before/1.png': a, 'after/1.png': b }), full = await listed(send('grey', 'gold'), page)
  refused(await send('gold', 'grey')(full), /another version/); refused(await send('grey', 'gold', ['old.png'])(full), /old\.png taken away/); refused(await send('grey', 'gold')(full.replace('</b> pending', '</b>pending')), /another version/); passes(await send('grey', 'gold')(full.replace(/\n/g, '\r\n')))
  const two = (a, b) => (h) => sendAll(w, g, { title: 't' })({ [a]: h, [b]: '<body><p>The other</p></body>' }), one = await listed(two('index.html', 'detail.html'), some()); refused(await two('detail.html', 'index.html')(one), /another version/)
})
inWorld('the redesign of the list, B: hold takes the names files are sent under, and comes to the same version', async (w, g) => {
  const { run } = await import('../../raptor-port/scripts/ask-gate.mjs'), html = '<body><p>The bell</p><img src="a.png"></body>', x = w.put(`${w.app}/shot.png`, 'gold'), p = `${w.app}/q.html`, hold = async (h) => (await run(['hold', `index.html=${w.put(p, h)}`, `a.png=${x}`], w.where)).out, y = await hold(html)
  assert.match(await hold(onPage(html, TOUCH(wants(y)), FOR(y))), /^Its list is whole/); passes(await g('mcp__claude-artifacts__publish_files', { title: 't', files: [{ path: p, as: 'index.html' }, { path: x, as: './a.png' }] }))
})
inWorld('the redesign of the list, C: only the comment that ends the file is its list; a list elsewhere is said to stand elsewhere', async (w, g) => {
  const html = some(), why = refused(await g.put(html)), list = comment(TOUCH(wants(why)), FOR(why)); for (const good of [html.replace('</body>', () => list + '</body>'), html + list.replace(/^/gm, '    ')]) passes(await g.put(good)); for (const bad of [html.replace('</body>', () => `<textarea>${list}</textarea></body>`), html.replace('<p>Rec', () => `${list}<p>Rec`)]) assert.match(refused(await g.put(bad)), /move the list to the very end of the file/)
  await listed(g.put, '<!-- see the <style> below --><style>p{}</style><script>const open = "<!--"</script><body><p>The dot stays gold</p></body>', 'D3964: differs: the dot stays gold'); await listed((t) => g.put(t, 'p.md'), 'The [gold dot](today.png) stays here.\n', 'D3964: differs: The gold dot stays here')
})
inWorld('the redesign of the list, D: three shapes and no fourth', async (w, g) => {
  const [id, ...rest] = wants(refused(await g.agent(DRAWS))), send = (m) => g.agent([DRAWS, TOUCH(rest), `${id}${m}`].join('\n'))
  for (const m of [' - follows', ': does not touch its colours', ': does not touch', ': does not touch  this / follows', ': differs: two words']) assert.match(refused(await send(m)), /none of the three shapes/, m); for (const m of [': follows: the count is amber', ':  Does not touch   this.', ': differs: “the dot still shows”']) passes(await send(m))
})
inWorld('the redesign of the list: a caption refused is no page gone up', async (w, g) => {
  const y = refused(await g.put(some(), 'q.html')), full = onPage(some(), TOUCH(wants(y)), FOR(y)); refused(await g('SendUserFile', { files: [w.put(`${w.dir}/q.html`, full)], caption: Q }), /stopped once/); refused(await g.box({ ask: 'Take 1A and 2B?', actions: [] }))
})
