// [PLAN-GATE], his D4643: the door. A walker starts only on an order that a fresh helper has cleared, in this very version; writing is never held, a
// chat only hears of the lines of code its branch brings under no cleared plan.
// First the road, then its neighbours, each a way a chat that means well has gone, or a chat in a
// hurry would go, tried together; then what happens when it cannot check. The rules by themselves: raptor-port/scripts/plan-gate.test.mjs.
// Run: node --test .claude/hooks/plan-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './plan-gate.mjs'
import * as P from '../../raptor-port/scripts/plan-gate-lib.mjs'
import { askHelper } from '../../raptor-port/scripts/ask-gate-lib.mjs'
import { MIN } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'
import { PERMS, PLAN, back, clears, ends, go, linesFor, many, planWorld, projectOf, startOf, works } from '../../raptor-port/scripts/ask-gate-fixtures/plan.mjs'

const V = P.versionOf(PLAN, 'none'), A = 'aaaaaaa1', B = 'bbbbbbb2', HOOK = fileURLToPath(new URL('./plan-gate.mjs', import.meta.url))
const inWorld = (name, fn) => test(name, async () => {
  const w = planWorld(), ask = async (tool, input, more) => (await answer({ ...w.input(tool, input), ...more }, w.where))?.hookSpecificOutput ?? {}
  const door = async (...a) => { w.now += 1000; const o = await ask(...a); return o.permissionDecision === 'deny' ? o.permissionDecisionReason : null }
  Object.assign(w, {
    ask, door, agent: (prompt, more) => door('Agent', { description: 'x', prompt }, more), session: (prompt) => door('mcp__ccd_session__start_session', { title: 'x', prompt, use_worktree: false }),
    cloud: (content, more = {}) => door('RemoteTrigger', { action: 'create', body: { name: 'Cloud walk 1', job_config: { ccr: { events: [{ data: { message: { role: 'user', content } } }] } } }, ...more }),
    /** An order cleared by a fresh helper, and the words that start its walker. */
    cleared: async (f, id = A) => { for (const start of startOf(await go(w, 'check', f))) assert.equal(clears(w, id, start), null); return words(await go(w, 'state', f)) },
    last: () => w.plans().at(-1), started: () => w.plans().filter((l) => l.started),
  })
  try { await fn(w) } finally { w.end() }
})
const words = (out) => /You are walker [^\n]*plan-orders[^\n]*high\./.exec(out)?.[0], cloudly = (out) => /You are walker [^\n]*git show[^\n]*high\./.exec(out)?.[0]
const refused = (r, why) => { assert.ok(r, 'let through'); assert.match(r, /PLAN GATE/); if (why) assert.match(r, why); return r }, passes = (r) => assert.equal(r, null)
/** The pretend project as a real one: a branch on origin that holds the order, and one commit nobody pushed. */
const repo = (w, files) => {
  const git = (...a) => execFileSync('git', ['-C', w.app, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  git('init', '-q'); for (const [p, t] of Object.entries(files)) w.put(`${w.app}/${p}`, t)
  git('add', '-f', ...Object.keys(files)); git('commit', '-qm', 'orders'); const sha = git('rev-parse', 'HEAD'); git('update-ref', 'refs/remotes/origin/claude/orders', sha)
  return { sha, git }
}

/* ---------- the road ---------- */
inWorld('d1 a walker starts with the sentence `state` prints, once its order is cleared, and leaves a line that says by whom', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f)
  passes(await w.agent(start)); assert.deepEqual([w.last().how, w.last().by, w.last().walker, w.last().door], ['cleared', [A], 'W1', 'Agent'])
  passes(await w.session(start.replace('W1.', 'w-2.').replace(' Thinking', ' Run facts: port=4610, folder=D:/x/w2. Thinking')))
  passes(await w.door('mcp__scheduled-tasks__create_scheduled_task', { taskId: 'w3', prompt: start }))   // the app's own tasks run on this PC, where the saved copy stands
  assert.match(await go(w, 'state', f), /Started [^\n]*walker W1 \(Agent\): cleared by helper aaaaaaa[\s\S]*walker w-2 \([^\n]*cleared by/)
})
inWorld('d1a the ordinary road by the app\'s own calls, each a program of its own: checked, its checker started and heard once, and its walker starts; nothing else is asked, and a second start goes too', async (w) => {
  const home = `${w.dir}/.claude`; mkdirSync(home); renameSync(w.projects, `${home}/projects`); w.projects = w.where.projects = `${home}/projects`; const f = w.file('W1.md', PLAN), at = { cwd: w.app, encoding: 'utf8', env: { ...process.env, USERPROFILE: w.dir, HOME: w.dir, CLAUDE_CODE_SESSION_ID: 'sess-594', ASK_GATE_HOME: w.home, ASK_GATE_NO_REFRESH: '1' } }
  const command = (...a) => { const r = spawnSync(process.execPath, [fileURLToPath(new URL('../../raptor-port/scripts/plan-gate.mjs', import.meta.url)), ...a], at); assert.equal(r.status, 0, r.stdout); return r.stdout }
  /** What the app hands the guard before a call, and what it hears: nothing, where the call simply goes. */
  const call = (tool_name, tool_input, more) => { const r = spawnSync(process.execPath, [HOOK], { ...at, input: JSON.stringify({ session_id: 'sess-594', transcript_path: `${w.projects}/p/sess-594.jsonl`, cwd: w.app, permission_mode: 'auto', hook_event_name: 'PreToolUse', tool_name, tool_input, tool_use_id: 'toolu_01Start', ...more }) }); assert.deepEqual([r.status, r.stderr], [0, '']); return r.stdout }
  const [start] = startOf(command('check', f)), message = [...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`, '', 'FINDS: none'].join('\n'); assert.equal(call('Agent', { description: 'Check W1', subagent_type: 'general-purpose', prompt: start }), ''); works(w, A, start); ends(w, A, message.split('\n'), { tool: 'toolu_01Hand' })
  assert.equal(call('SubagentHandback', { message }, { agent_id: A, agent_type: 'general-purpose', tool_use_id: 'toolu_01Hand' }), ''); const out = command('state', f); assert.match(out, /^W1\.md: V-[0-9a-f]{8}, CLEARED by helper aaaaaaa\.\n/)
  for (const tool_use_id of ['toolu_02', 'toolu_03']) assert.equal(call('Agent', { description: 'Walk W1', prompt: words(out) }, { tool_use_id }), ''); assert.deepEqual(w.started().map((l) => [l.how, l.by, l.walker]), [['cleared', [A], 'W1'], ['cleared', [A], 'W1']]); assert.deepEqual(w.plans().filter((l) => l.back || l.broke || l.refused), [])
})
inWorld('d2 the 27 Dec order as it was sent does not start: not in the prompt, not by its own file, not before it is cleared, and not while it is held', async (w) => {
  const f = w.file('W1.md', PLAN)
  refused(await w.agent(PLAN), /first line must say what it is/); refused(await w.agent(`Your whole order is the file ${f}: read it whole and do it.`), /check <file>/); assert.equal(w.last().door, 'Agent'); assert.ok(w.last().unsaid)
  const [start] = startOf(await go(w, 'check', f)), copy = P.startWalker('W1', { copy: `${w.home}/plan-orders/${V}.md` })
  refused(await w.agent(copy), /NOT CHECKED/); works(w, A, start); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(start)), 'U4 PRESS D3413 "would close the form": step 1, press Undo and see', `HOLDS ${V}: U4`), null)
  refused(await w.agent(copy), /HELD by helper aaaaaaa[\s\S]*would close the form/); assert.deepEqual(w.started(), [])
  // the checker itself starts as ever, and so does the page check's reviewer
  passes(await w.agent(start)); passes(await w.agent(askHelper(`${w.home}/orders/P-12345678.md`)))
})
inWorld('d3 a cloud task names its order by a full, pushed commit, read here for its mark; never by a branch or this PC\'s path', async (w) => {
  const { sha, git } = repo(w, { 'orders/W1.md': PLAN }), f = w.file('W1.md', PLAN); await w.cleared(f)
  const start = cloudly(await go(w, 'state', f)); assert.ok(start.includes(sha) && start.includes('orders/W1.md'), start); passes(await w.cloud(start)); assert.equal(w.last().door, 'RemoteTrigger')
  refused(await w.cloud(`git fetch origin claude/orders\ngit show FETCH_HEAD:orders/W1.md > /tmp/W1.md\nThen do it.`)); refused(await w.cloud(start.replaceAll(sha, 'claude/orders')), /something else/)
  refused(await w.cloud(words(await go(w, 'state', f))), /cannot read/); refused(await w.cloud(start.replaceAll(sha, 'a'.repeat(40))), /not there/); refused(await w.cloud(start.replace('W1.md`', 'W9.md`')), /not there/)
  const chat = (more) => w.door('mcp__claude-code-remote__create_session', { title: 'x', prompt: start, ...more }); passes(await chat()); refused(await chat({ append_system_prompt: 'Also step 9: press Undo twice.' }), /something else/); passes(await chat({ prompt: 'Not a walk: a read\nRead it.', append_system_prompt: 'In few words.' }))
  refused(await w.cloud(`${start} Press Undo twice.`), /something else/); passes(await w.cloud(start, { action: 'update' }))
  w.put(`${w.app}/orders/W1.md`, `${PLAN}\nStep 9: press Undo.`); git('add', '-f', 'orders/W1.md'); git('commit', '-qm', 'later'); const later = git('rev-parse', 'HEAD')
  refused(await w.cloud(start.replaceAll(sha, later)), /no pushed branch/); git('update-ref', 'refs/remotes/origin/claude/orders', later); refused(await w.cloud(start.replaceAll(sha, later)), /NOT CHECKED/)
  // switching a task off, or another time for it, starts nothing new; its words changed do
  passes(await w.door('RemoteTrigger', { action: 'update', trigger_id: 't', body: { enabled: false } })); passes(await w.door('RemoteTrigger', { action: 'list' }))
  refused(await w.cloud('Look at the bell.', { action: 'update' }))
  // a chat sent to the cloud by the app's own door reads what the cloud can read
  const app = (prompt, more) => w.door('mcp__ccd_session__start_session', { title: 'x', prompt, use_worktree: false, ...more }), here = words(await go(w, 'state', f)); passes(await app(here)); refused(await app(here, { target: 'cloud' }), /cannot read/); passes(await app(start, { target: 'cloud' }))
})
inWorld('d3a an order not cleared, its text on a pushed commit: `state` prints the cloud\'s sentence too, and its refusal holds the line for him', async (w) => {
  repo(w, { 'orders/W1.md': PLAN }); const f = w.file('W1.md', PLAN); await go(w, 'check', f); const start = cloudly(await go(w, 'state', f)); assert.ok(start); const ask = askOf(refused(await w.cloud(start), /NOT CHECKED/)); w.now += MIN; w.chat(ask, 0); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN
  assert.match((await w.ask('RemoteTrigger', { action: 'create', body: { events: [{ content: start }] } })).additionalContext, /NOT CHECKED/)
})
inWorld('d4 with no pushed commit for a cloud task, `state` says in one line what to do', async (w) => { repo(w, { 'x.md': 'x' }); const f = w.file('W1.md', PLAN); await w.cleared(f); const out = await go(w, 'state', f); assert.equal(cloudly(out), undefined); assert.match(out, /stands on no pushed commit\. Commit[^\n]*run state again/) })
inWorld('d5 nothing is said before a shell command, whatever starts in it: Astra, by itself, by a script or beside a save; nor is anything kept', async (w) => {
  const f = w.file('w1.md', PLAN), sh = w.put(`${w.dir}/astra.sh`, 'codex exec - < "$1"\n')
  for (const [command, tool = 'Bash'] of [[`codex exec - < ${f} &`], [`bash ${sh} ${f}`], [`git commit -qm "x" && codex exec - < ${f}`], [`Get-Content -Raw "${f}" | codex exec -`, 'PowerShell'], ['npm test']]) assert.deepEqual(await w.ask(tool, { command }), {}, command)
  assert.deepEqual(w.plans(), []); assert.doesNotMatch(P.UNSAID, /Astra/)
  await w.cleared(f); assert.match(await go(w, 'state', f), new RegExp(`Astra\\. Nothing watches this start[^\\n]*cleared first[^\\n]*\\n *codex exec [^\\n]*${V}\\.md`))
})
inWorld('d6 every door asks the same: what is no walk says so on its first line, goes, and is kept with its chat; steps with no such line do not', async (w) => {
  const steps = 'Open the running app in Playwright, sign in as Saber, press Undo. EXPECTED: nothing to redo. Return PASS or FAIL with pictures.', DOORS = ['Agent', 'mcp__ccd_session__start_session', 'mcp__claude-code-remote__create_session', 'mcp__claude-code-remote__create_trigger', 'mcp__scheduled-tasks__create_scheduled_task', 'mcp__ccd_session__hand_off_to_session'], wordsIn = (t, x) => t.endsWith('hand_off_to_session') ? { title: 'Walk 1', remaining_plan: x } : { title: 'Walk 1', description: 'Walk 1', prompt: x }
  for (const t of DOORS) { for (const prompt of [steps, PLAN, 'You are a fresh reader of a code change. Read only.', 'You are a walker brief reviewer. Do not walk.', 'Read this.\nNot a walk: a read', 'Not a walk:\nRead them.']) refused(await w.door(t, wordsIn(t, prompt))); passes(await w.door(t, wordsIn(t, 'Not a walk: a reader of the walkers\' guide\nYou are a walker\'s reader.')), t); assert.deepEqual([w.last().notwalk, w.last().door, w.last().session], ['a reader of the walkers\' guide', t, 'sess-594']) }
  passes(await w.cloud('Not a walk: the weekly reading of the guides\nRead them.')); refused(await w.cloud('Not a walk:\nRead them.')); passes(await w.door('mcp__claude-code-remote__create_session', { title: 'an empty one' }))   // nobody is set to work
})

/* ---------- its neighbours (the design's §G5) ---------- */
inWorld('n1 an earlier version, a later one, one put back: each stands by its own words, whatever the others came to', async (w) => {
  const f = w.file('W1.md', PLAN), one = await w.cleared(f), two = PLAN.replace('a remark', 'two remarks')
  w.file('W1.md', two); passes(await w.agent(one))   // the earlier one is cleared still, and the walker reads that copy
  const sent = words(await go(w, 'state', f)); assert.equal(sent, one.replace(V, P.versionOf(two, 'none'))); refused(await w.agent(sent), /NOT CHECKED/); askOf(await w.agent(sent))   // what `state` prints before is refused, with the line for him
  await w.cleared(f, B); w.file('W1.md', PLAN); passes(await w.agent(words(await go(w, 'state', f))))
})
inWorld('n1a a ruling changed since the order was cleared: its walker does not start, by a saved copy or a pushed commit, until that part is looked at again', async (w) => {
  const { sha } = repo(w, { 'orders/W1.md': PLAN }), f = w.file('W1.md', PLAN), start = await w.cleared(f), far = cloudly(await go(w, 'state', f)); assert.ok(far.includes(sha)); passes(await w.agent(start)); passes(await w.cloud(far))
  const at = `${w.app}/.claude/decisions-full/undo.md`; w.put(at, readFileSync(at, 'utf8').replace('D3442 | 26 Dec 26 | *"yes to all"* | **', 'D3442 | 26 Dec 26 | *"yes to all"* | **— NARROWED 28 Dec 26: search boxes count now.** **'))
  for (const r of [await w.agent(start), await w.cloud(far)]) { refused(r, /changed since it was cleared[^\n]*15\. Typed words/); askOf(r) } await w.cleared(f, B); passes(await w.agent(start)); passes(await w.cloud(far))
})
inWorld('n1d a ruling changed since, and now no list of the rulings to be had: refused as it last stood, not let through as a check that broke', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f), at = `${w.app}/.claude/decisions-full/undo.md`; w.put(at, readFileSync(at, 'utf8').replace('search boxes never', 'search boxes always')); await go(w, 'check', f)
  rmSync(`${w.home}/list-app.json`); w.where.refresh = true; refused(await w.agent(start), /changed since it was cleared/); assert.deepEqual(w.plans().filter((l) => l.broke), [])
})
inWorld('n1b a report no guard heard starts no walker, whatever it says; nor does a cleared order whose other checker has one, till that one is heard', async (w) => {
  const f = w.file('W1.md', PLAN), [s] = startOf(await go(w, 'check', f)), start = P.startWalker('W1', { copy: `${w.home}/plan-orders/${V}.md` }), yes = [...linesFor(w, P.checkerOf(s)), `CLEARS ${V}`]
  works(w, A, s); for (const how of [{}, { tool: 't1' }]) { ends(w, A, yes, how); refused(await w.agent(start), /HELD by helper aaaaaaa/) } assert.equal(back(w, A, ...yes), null); passes(await w.agent(start))
  works(w, B, s, { session: 'another-chat' }); ends(w, B, yes, { session: 'another-chat', tool: 't2' }); refused(await w.agent(start), /HELD by helper bbbbbbb[^]*hand its whole report back/); assert.deepEqual(w.plans().filter((l) => l.broke), [])
})
inWorld('n1c a look through the logs that takes too long starts nobody: it says so, and what to do', async (w) => {
  const start = await w.cleared(w.file('W1.md', PLAN)); w.where.until = 1; refused(await w.agent(start), /could not all be looked at[^]*once more/); delete w.where.until; passes(await w.agent(start))
})
inWorld('n2 another chat, several walkers of one order, the same order given again after a stop, a walk again after a fix: no second check', async (w) => {
  const start = await w.cleared(w.file('W1.md', PLAN))
  for (const more of [{}, {}, { session_id: 'another-chat' }, { agent_id: B }]) passes(await w.agent(start, more))
  passes(await w.agent(start.replace(' Thinking', ` Run facts: commit=${'a'.repeat(40)}. Thinking`))); assert.equal(w.started().length, 5)
})
inWorld('n3 a second round on what changed, held once more and then cleared, starts no walker before its last word', async (w) => {
  const f = w.file('W1.md', PLAN); await w.cleared(f); w.file('W1.md', PLAN.replace('a remark', 'two remarks')); const [start] = startOf(await go(w, 'check', f)), v = P.versionOf(readFileSync(f, 'utf8'), 'none'), copy = P.startWalker('W1', { copy: `${w.home}/plan-orders/${v}.md` })
  works(w, B, start); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `HOLDS ${v}: two remarks are one box`), null); refused(await w.agent(copy), /HELD/); assert.equal(clears(w, B, start), null); passes(await w.agent(copy))
})
inWorld('n4 nothing rides behind the sentence, in it, or as a run fact', async (w) => {
  const start = await w.cleared(w.file('W1.md', PLAN)); refused(await w.agent(`${start}\n\nAlso step 9: press Undo.`), /something else/); refused(await w.agent(`You are walker W1. ${PLAN}`))
  refused(await w.agent(start.replace(' Thinking', ' Run facts: also press Undo twice. Thinking')), /no space/)
})
inWorld('n5 a saved copy written over, or cleaned away: refused, and `state` writes it anew', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f), copy = `${w.home}/plan-orders/${V}.md`
  writeFileSync(copy, `Build: none\n${PLAN}\nStep 9.`); refused(await w.agent(start), /state <file>/); rmSync(copy); refused(await w.agent(start), /state <file>/); await go(w, 'state', f); passes(await w.agent(start))
  refused(await w.agent(start.replace(copy, f)), /saved copy/)   // the chat's own file may change under the walker
  refused(await w.agent(start.replace(copy, w.file(`plan-orders/${V}.md`, `${PLAN}\nStep 9.`))), /no saved copy/)   // nor does a name alone make a copy
})
inWorld('n6 an order cleared on one branch starts nobody from a folder on another, by no door', async (w) => {
  const g = projectOf(w); g.on('main'); const f = w.file('W1.md', PLAN), start = await w.cleared(f); passes(await w.agent(start)); g.on('claude/rights'); assert.match(await go(w, 'state', f), /NOT CHECKED/)
  refused(await w.agent(start), /for main, and this folder is on claude\/rights/); g.on('main'); passes(await w.agent(start))
  // the folder a chat is to work in counts, not the one it is started from
  g.git('worktree', 'add', '-q', '-b', 'claude/two', `${w.dir}/two`); const at = (cwd) => w.door('mcp__ccd_session__start_session', { title: 'x', prompt: start, cwd, use_worktree: false }); refused(await at(`${w.dir}/two`), /for main, and this folder is on claude\/two/); passes(await at(w.app)); refused(await at(w.home), /no folder of this project/)
  // in a new folder of its own nobody knows what branch and rulings it would stand under, whatever branch the call names
  const own = (more, tool = 'mcp__ccd_session__start_session') => w.door(tool, { title: 'x', prompt: start, ...more }), why = /works in the folder its order is cleared for[^\n]*use_worktree false/; for (const more of [{}, { use_worktree: true }, { use_worktree: true, source_branch: 'claude/two' }, { use_worktree: true, source_branch: 'main' }, { context: 'fork' }, { use_worktree: false, preset: 'the other folder' }, { use_worktree: false, target: 'ssh', host: 'pc' }]) refused(await own(more), why)
  for (const isolation of ['worktree', 'remote']) refused(await own({ isolation }, 'Agent'), why); refused(await w.door('mcp__ccd_session__hand_off_to_session', { title: 'x', remaining_plan: start }), why); passes(await own({ use_worktree: true, prompt: 'Not a walk: a build\nBuild it.' })); assert.match(await go(w, 'state', f), /start_session[^\n]*use_worktree false/)
})

/* ---------- a build ---------- */
inWorld('b1 writing is never held: no edit of code is looked at, however large, and none is counted', async (w) => {
  const content = Array.from({ length: 300 }, (_, i) => `x${i}`).join('\n')
  mkdirSync(`${w.app}/.git`, { recursive: true }); w.put(`${w.app}/raptor-port/src/state/perms.ts`, 'old')   // a working folder of the project
  for (const tool of ['Write', 'Edit', 'MultiEdit']) passes(await w.door(tool, { file_path: `${w.app}/raptor-port/src/state/perms.ts`, content, old_string: 'old', new_string: content, edits: [] }))
  assert.deepEqual(w.plans(), [])
})

/* ---------- what a chat is told of its branch ---------- */
const after = (w, command, more = {}) => w.ask('Bash', { command }, { hook_event_name: 'PostToolUse', ...more })
inWorld('c1 past 40 uncovered lines of code a chat hears of it at its next save, once, and its helpers once; nothing is refused', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(40) }); assert.deepEqual(await after(w, 'git commit -m x'), {}); g.save({ 'raptor-port/src/state/store.ts': many(9) })
  const o = await after(w, 'git commit -m x'); assert.equal(o.hookEventName, 'PostToolUse'); assert.match(o.additionalContext, /NOT CHECKED\. This branch brings 49 lines of code \(state\/perms\.ts, state\/store\.ts\)[\s\S]*Nothing was refused or lost/)
  assert.deepEqual(await after(w, 'git commit -m y'), {}); assert.match((await after(w, 'git commit -m y', { agent_id: B })).additionalContext, /49 lines/); assert.deepEqual(await after(w, 'git push', { agent_id: A }), {})
  assert.match((await after(w, 'git commit -m y', { session_id: 'another-chat' })).additionalContext, /49/); g.on('claude/other'.replace('other', 'two'), 'claude/rights'); assert.match((await after(w, 'git merge main')).additionalContext, /49/)
})
inWorld('c2 the folder is followed: by cd, by git -C, after a push that failed, for a cherry-pick; a command that only names one, or stands in no project, is not looked at', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(41) }); const at = { cwd: w.dir }, n = (s) => ({ ...at, session_id: s })
  assert.match((await after(w, 'cd app && git commit -m x', n('1'))).additionalContext, /41/); assert.match((await after(w, `git -C ${w.app} commit -m x`, n('2'))).additionalContext, /41/)
  const f = await after(w, 'git commit -m x && git push', { hook_event_name: 'PostToolUseFailure', session_id: '3' }); assert.equal(f.hookEventName, 'PostToolUseFailure'); assert.match(f.additionalContext, /41/)
  assert.match((await after(w, 'git -c a=b cherry-pick --continue', { session_id: '4' })).additionalContext, /41/); assert.match((await w.ask('PowerShell', { command: `Set-Location ${w.app}; git am x.patch` }, { hook_event_name: 'PostToolUse', ...n('5') })).additionalContext, /41/); assert.match((await after(w, 'git revert --no-edit HEAD', { session_id: '8' })).additionalContext, /41/)
  for (const c of ['git status', 'echo "git commit"', 'git log --grep commit', 'npm test']) assert.deepEqual(await after(w, c, { session_id: '6' }), {}, c)
  assert.deepEqual(await after(w, 'git commit -m x', { cwd: w.dir, session_id: '7' }), {})
})
inWorld('c6 what is told says of a plan that covers a part whether it was cleared before the code', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', `Files it changes: ${PERMS}\n`); g.save({ [PERMS]: many(60) }); await w.cleared(f); await go(w, 'build', f); g.git('add', '-f', '.claude/plan-clearances'); g.save({ 'raptor-port/src/ui/other.ts': many(41) })
  assert.match((await after(w, 'git commit -m x')).additionalContext, /41 lines of code \(ui\/other\.ts\)[\s\S]*perms\.ts[^\n]*cleared after 60 lines of its files were written/)
})
inWorld('c4 what breaks before the count is said, never a quiet pass', async (w) => {
  projectOf(w); const { answer } = await import('./plan-gate.mjs'), o = await answer({ tool_name: 'Bash', tool_input: { command: 'git commit -m x' }, cwd: w.app, session_id: 's', hook_event_name: 'PostToolUse' }, { get home() { throw new Error('no store') } })
  assert.match(o.hookSpecificOutput.additionalContext, /NOT CHECKED: the plan check could not count/); assert.equal(o.hookSpecificOutput.hookEventName, 'PostToolUse')
})
inWorld('c3 a cleared plan\'s slip, committed, says nothing more; a count that cannot be made says so, once', async (w) => {
  const g = projectOf(w), f = w.file('rights.md', `# Build plan\n\nFiles it changes: ${PERMS}\n\nSo that D4590 holds.\n`); g.save({ [PERMS]: many(90) }); await w.cleared(f); await go(w, 'build', f); g.git('add', '-f', '.claude/plan-clearances'); g.save({}); assert.deepEqual(await after(w, 'git commit -m x'), {})
  g.git('update-ref', '-d', 'refs/remotes/origin/main'); assert.match((await after(w, 'git commit -m x')).additionalContext, /NOT CHECKED: the plan check could not count/); assert.deepEqual(await after(w, 'git commit -m x'), {})
})

/* ---------- when it cannot check ---------- */
const askOf = (r) => /^ *((?:Unchecked|Held by a checker): .*start it unchecked)$/m.exec(r)[1]
inWorld('u1 his whole message "start it unchecked" lets by the walk that the chat\'s last message showed him, and no other; it is kept as NOT CHECKED', async (w) => {
  const f = w.file('W1.md', PLAN); await go(w, 'check', f); const start = P.startWalker('W1', { copy: `${w.home}/plan-orders/${V}.md` }), g = w.file('W2.md', PLAN.replace('REST', 'rest')); await go(w, 'check', g); const other = start.replace(V, P.versionOf(readFileSync(g, 'utf8'), 'none')).replace('W1', 'W2')
  const ask = askOf(refused(await w.agent(start), /word for word/)); assert.match(ask, /^Unchecked: the walk order W1\.md, as of \d+ Dec \d\d:\d\d:\d\d\. To start it all the same, type: start it unchecked$/); refused(await w.agent(other))
  w.now += MIN; w.chat('The check on the walk has not come back. Shall I wait?', 0); w.now += MIN; w.he('Start it unchecked.', 0); w.now += MIN; refused(await w.agent(start))   // he was shown no order
  w.chat(`No helper can be had.\n\n**${ask}**`, 0); w.now += MIN; w.he('Start it unchecked.', 0); w.now += MIN; const o = await w.ask('Agent', { prompt: start }); assert.match(o.additionalContext, /NOT CHECKED/); assert.equal(w.started().at(-1).how, 'his word')
  refused(await w.agent(other)); refused(await w.agent(PLAN)); refused(await w.agent(start, { session_id: 'another-chat' }))   // he was not asked about these
  assert.match(await go(w, 'state', f), /Started [^\n]*NOT CHECKED, on his own word/); w.now += 25 * 60 * MIN; refused(await w.agent(start))
})
inWorld('u1a an order that is held says so in the line for him; and his word never lets a changed copy by', async (w) => {
  const f = w.file('W1.md', PLAN), [s] = startOf(await go(w, 'check', f)), copy = `${w.home}/plan-orders/${V}.md`, start = P.startWalker('W1', { copy }), open = askOf(refused(await w.agent(start), /NOT CHECKED/)); works(w, A, s); back(w, A, ...linesFor(w, P.checkerOf(s)), `HOLDS ${V}: the arrow names 149`)
  const ask = askOf(refused(await w.agent(start), /HELD/)); assert.match(ask, /^Held by a checker: the walk order W1\.md/); w.now += MIN; w.chat(open, 0); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN; refused(await w.agent(start), /HELD/)   // he was told only that nobody had checked it
  w.chat(ask, 0); w.now += MIN; w.he('start it unchecked', 0); w.now += MIN
  const text = readFileSync(copy, 'utf8'); writeFileSync(copy, text.replace('REST', 'TEST')); assert.doesNotMatch(refused(await w.agent(start), /changed/), /type: start it unchecked/); writeFileSync(copy, text); passes(await w.agent(start))
})
inWorld('u2 it breaks inside: the start goes, the caller is told NOT CHECKED, and the store and `state` say so', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f), o = (await answer({ ...w.input('Agent', { prompt: start }), get cwd() { throw new Error('no folder') } }, w.where)).hookSpecificOutput
  assert.equal(o.permissionDecision, undefined); assert.match(o.additionalContext, /NOT CHECKED: the plan check broke at this start/); assert.match(await go(w, 'state', f), /Started [^\n]*NOT CHECKED, the plan check broke/); assert.match(w.last().broke, /no folder/)
})
inWorld('u3 a checker\'s report comes in by the same hook, and is sent back for what it lacks', async (w) => {
  const [start] = startOf(await go(w, 'check', w.file('W1.md', PLAN))), hand = (...ls) => w.door('SubagentHandback', { message: ls.join('\n') }, { agent_id: A }); works(w, A, start)
  assert.match(await hand('All is well.'), /not delivered yet/); passes(await hand(...linesFor(w, P.checkerOf(start)), `CLEARS ${V}`))
})
inWorld('u4 `score` counts what was checked, held, started, refused and let by, and shows each "Not a walk" with its chat', async (w) => {
  const f = w.file('W1.md', PLAN); refused(await w.agent(PLAN)); const [start] = startOf(await go(w, 'check', f)); refused(await w.agent(P.startWalker('W1', { copy: `${w.home}/plan-orders/${V}.md` }))); works(w, A, start); back(w, A, ...linesFor(w, P.checkerOf(start)), `HOLDS ${V}: the arrow names 149`); assert.equal(clears(w, A, start), null)
  passes(await w.agent(words(await go(w, 'state', f)))); passes(await w.cloud('Not a walk: a look at the guides'))
  const out = await go(w, 'score'); for (const x of [/1 jobs with a walk/, /1 orders written for 1 versions of 1 files; cleared 1 versions, held 1/, /Walkers started: cleared 1\. Starts refused: 1 orders, 1 times \(Agent 1\); 1 that did not say what they were/, /W1\.md: the arrow names 149/, /No walk \(RemoteTrigger, chat sess-594\): a look at the guides/]) assert.match(out, x)
  assert.match(await go(w, 'score', '--days', '1'), /the last 1 days/)
})
test('u5 run by the app: a call that is none of its business says nothing, and neither does one it cannot read; a program that cannot load says NOT CHECKED', () => {
  const run = (input, file = HOOK) => spawnSync(process.execPath, [file], { input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: `${process.env.TEMP ?? '/tmp'}/plan-gate-none` } })
  for (const x of [{ tool_name: 'Bash', tool_input: { command: 'git status' } }, { tool_name: 'Bash', tool_input: { command: 'codex exec - < a.md' } }, { tool_name: 'Edit', tool_input: { file_path: 'D:/x/raptor-port/docs/a.md', old_string: 'a', new_string: 'b' } }, 'not json', '']) { const r = run(x); assert.deepEqual([r.status, r.stdout], [0, '']) }
  const w = planWorld(); try { const lone = w.put(`${w.dir}/lone/.claude/hooks/plan-gate.mjs`, readFileSync(HOOK, 'utf8')), r = run({ tool_name: 'Agent', tool_input: { prompt: 'You are walker 1.' } }, lone); assert.equal(r.status, 0); assert.match(r.stdout, /NOT CHECKED: the plan check broke at this start/) } finally { w.end() }
})

/* ---------- the settings ---------- */
test('the settings hold every door and every save, each by a command that says NOT CHECKED where the guard cannot start', () => {
  const its = JSON.parse(readFileSync(new URL('../settings.json', import.meta.url), 'utf8')).hooks, of = (event) => (its[event] ?? []).flatMap((e) => e.hooks.filter((h) => h.command.includes('hooks/plan-gate.mjs')).map((h) => ({ is: new RegExp(`^(?:${e.matcher})$`), command: h.command })))
  /** What the app would hear from this event for this call, the guard itself put out of reach by its folder. */
  const hears = (event, tool, input) => of(event).filter((h) => h.is.test(tool)).map((h) => spawnSync('bash', ['--noprofile', '--norc', '-c', h.command], { input: JSON.stringify({ hook_event_name: event, tool_name: tool, tool_input: input }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '/none/such' } }).stdout).join('')
  for (const t of ['Agent', 'SubagentHandback', 'RemoteTrigger', 'mcp__ccd_session__start_session', 'mcp__ccd_session__hand_off_to_session', 'mcp__claude-code-remote__create_session', 'mcp__claude-code-remote__create_trigger', 'mcp__scheduled-tasks__create_scheduled_task']) assert.match(hears('PreToolUse', t, { prompt: 'x' }), /NOT CHECKED/, t)
  for (const t of ['Bash', 'PowerShell']) {
    assert.equal(hears('PreToolUse', t, { command: 'codex exec - < a.md' }), '')   // nothing is asked before a shell command
    for (const event of ['PostToolUse', 'PostToolUseFailure']) { for (const c of ['commit', 'cherry-pick', 'am', 'merge', 'push', 'revert']) assert.match(hears(event, t, { command: `git ${c} x` }), /NOT CHECKED/, c); assert.equal(hears(event, t, { command: 'npm test' }), '') }
  }
})
