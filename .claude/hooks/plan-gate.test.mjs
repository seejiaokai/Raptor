// [PLAN-GATE], his D4642: the door. A walker starts only on an order that a fresh helper has cleared, in this very version; writing is never held, a
// chat only hears of the lines of code its branch brings under no cleared plan.
// First the road, then its neighbours, each a way a chat that means well has gone, or a chat in a
// hurry would go, tried together; then what happens when it cannot check. The rules by themselves: raptor-port/scripts/plan-gate.test.mjs.
// Run: node --test .claude/hooks/plan-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './plan-gate.mjs'
import * as P from '../../raptor-port/scripts/plan-gate-lib.mjs'
import { MIN } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'
import { PERMS, PLAN, back, clears, go, linesFor, many, planWorld, projectOf, startOf, works } from '../../raptor-port/scripts/ask-gate-fixtures/plan.mjs'

const A = 'aaaaaaa1', B = 'bbbbbbb2', HOOK = fileURLToPath(new URL('./plan-gate.mjs', import.meta.url))
const inWorld = (name, fn) => test(name, async () => {
  const w = planWorld(), ask = async (tool, input, more) => (await answer({ ...w.input(tool, input), ...more }, w.where))?.hookSpecificOutput ?? {}
  const door = async (...a) => { w.now += 1000; const o = await ask(...a); return o.permissionDecision === 'deny' ? o.permissionDecisionReason : null }
  Object.assign(w, {
    ask, door, agent: (prompt, more) => door('Agent', { description: 'x', prompt }, more), session: (prompt) => door('mcp__ccd_session__start_session', { title: 'x', prompt }), sh: (command, more) => door('Bash', { command }, more),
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
  assert.match(await go(w, 'state', f), /Started [^\n]*walker W1 \(Agent\): cleared by helper aaaaaaa[\s\S]*walker w-2 \([^\n]*cleared by/)
})
inWorld('d2 the 27 Dec order as it was sent does not start: not in the prompt, not by its own file, not before it is cleared, and not while it is held', async (w) => {
  const f = w.file('W1.md', PLAN)
  refused(await w.agent(PLAN), /check <file/); refused(await w.agent(`Your whole order is the file ${f}: read it whole and do it.`), /check <file/); assert.equal(w.last().door, 'Agent')
  const [start] = startOf(await go(w, 'check', f)), copy = P.startWalker('W1', { copy: `${w.home}/plan-orders/${P.versionOf(PLAN)}.md` })
  refused(await w.agent(copy), /NOT CHECKED/); works(w, A, start); assert.equal(back(w, A, ...linesFor(w, P.checkerOf(start)), 'U4 PRESS D3413 "would close the form": step 1, press Undo and see', `HOLDS ${P.versionOf(PLAN)}: U4`), null)
  refused(await w.agent(copy), /HELD by helper aaaaaaa[\s\S]*would close the form/); assert.deepEqual(w.started(), [])
  // the checker itself, and every helper that is no walker, start as ever
  passes(await w.agent(start)); passes(await w.agent('You are a fresh reader of a code change. Read only.')); passes(await w.agent(`You are the combiner of two lists. Read ${f}.`))
})
inWorld('d3 a cloud task is a walk, whatever it says: its order by a full, pushed commit, read here for its mark; never by a branch or this PC\'s path', async (w) => {
  const { sha, git } = repo(w, { 'orders/W1.md': PLAN }), f = w.file('W1.md', PLAN); await w.cleared(f)
  const start = cloudly(await go(w, 'state', f)); assert.ok(start.includes(sha) && start.includes('orders/W1.md'), start); passes(await w.cloud(start)); assert.equal(w.last().door, 'RemoteTrigger')
  refused(await w.cloud(`git fetch origin claude/orders\ngit show FETCH_HEAD:orders/W1.md > /tmp/W1.md\nThen do it.`)); refused(await w.cloud(start.replaceAll(sha, 'claude/orders')), /something else/)
  refused(await w.cloud(words(await go(w, 'state', f))), /cannot read/); refused(await w.cloud(start.replaceAll(sha, 'a'.repeat(40))), /not there/); refused(await w.cloud(start.replace('W1.md`', 'W9.md`')), /not there/)
  refused(await w.cloud(`${start} Press Undo twice.`), /something else/); passes(await w.cloud(start, { action: 'update' }))
  w.put(`${w.app}/orders/W1.md`, `${PLAN}\nStep 9: press Undo.`); git('add', '-f', 'orders/W1.md'); git('commit', '-qm', 'later'); const later = git('rev-parse', 'HEAD')
  refused(await w.cloud(start.replaceAll(sha, later)), /no pushed branch/); git('update-ref', 'refs/remotes/origin/claude/orders', later); refused(await w.cloud(start.replaceAll(sha, later)), /NOT CHECKED/)
  // switching a task off, or another time for it, starts nothing new; its words changed do
  passes(await w.door('RemoteTrigger', { action: 'update', trigger_id: 't', body: { enabled: false } })); passes(await w.door('RemoteTrigger', { action: 'list' }))
  refused(await w.cloud('Look at the bell.', { action: 'update' }))
})
inWorld('d4 with no pushed commit for a cloud task, `state` says in one line what to do', async (w) => { repo(w, { 'x.md': 'x' }); const f = w.file('W1.md', PLAN); await w.cleared(f); const out = await go(w, 'state', f); assert.equal(cloudly(out), undefined); assert.match(out, /stands on no pushed commit\. Commit[^\n]*run state again/) })
inWorld('d5 Astra\'s own walk, handed in by `<`, also from a folder kept in a shell name: the cleared text goes, any other is refused', async (w) => {
  const f = w.file('s2/order.md', PLAN), sh = () => w.sh(`W=${w.dir}/orders/s2; codex exec -m gpt-6.3-astra -C "$W" --json -o "$W/final.md" - < $W/order.md > $W/log.txt 2>&1; echo "exit $?"`)
  refused(await sh(), /NOT CHECKED/); await w.cleared(f); passes(await sh()); assert.equal(w.last().how, 'cleared'); passes(await w.sh(`codex exec - < "${w.home}/plan-orders/${P.versionOf(PLAN)}.md"`))
  w.file('s2/order.md', PLAN.replace('REST', 'rest')); refused(await sh()); refused(await w.sh('codex exec -m gpt - <<\'EOF\'\nYou are walker 2 of a live walk.\nPress on.\nEOF'))
  passes(await w.sh(`codex exec - < ${w.file('read.md', 'You are a fresh reader of a code change.')}`)); passes(await w.sh('codex exec - < /d/none/such.md')); passes(await w.sh('npm test')); passes(await w.sh(`cat ${f}`))
})
inWorld('d6 what is taken for a walk and is none says so in its first line, goes, and is kept', async (w) => {
  passes(await w.cloud('Not a walk: the weekly reading of the guides\nRead them.')); assert.deepEqual([w.last().notwalk, w.last().door], ['the weekly reading of the guides', 'RemoteTrigger'])
  passes(await w.agent('Not a walk: a reader of the walkers\' guide\nYou are a walker\'s reader.')); refused(await w.cloud('Not a walk:\nRead them.'))
})

/* ---------- its neighbours (the design's §G5) ---------- */
inWorld('n1 an earlier version, a later one, one put back: each stands by its own words, whatever the others came to', async (w) => {
  const f = w.file('W1.md', PLAN), one = await w.cleared(f), two = PLAN.replace('a remark', 'two remarks')
  w.file('W1.md', two); passes(await w.agent(one))   // the earlier one is cleared still, and the walker reads that copy
  assert.equal(words(await go(w, 'state', f)), undefined); refused(await w.agent(one.replace(P.versionOf(PLAN), P.versionOf(two))), /NOT CHECKED/)
  await w.cleared(f, B); w.file('W1.md', PLAN); passes(await w.agent(words(await go(w, 'state', f))))
})
inWorld('n2 another chat, several walkers of one order, the same order given again after a stop, a walk again after a fix: no second check', async (w) => {
  const start = await w.cleared(w.file('W1.md', PLAN))
  for (const more of [{}, {}, { session_id: 'another-chat' }, { agent_id: B }]) passes(await w.agent(start, more))
  passes(await w.agent(start.replace(' Thinking', ` Run facts: commit=${'a'.repeat(40)}. Thinking`))); assert.equal(w.started().length, 5)
})
inWorld('n3 a second round on what changed, held once more and then cleared, starts no walker before its last word', async (w) => {
  const f = w.file('W1.md', PLAN); await w.cleared(f); w.file('W1.md', PLAN.replace('a remark', 'two remarks')); const [start] = startOf(await go(w, 'check', f)), v = P.versionOf(readFileSync(f, 'utf8')), copy = P.startWalker('W1', { copy: `${w.home}/plan-orders/${v}.md` })
  works(w, B, start); assert.equal(back(w, B, ...linesFor(w, P.checkerOf(start)), `HOLDS ${v}: two remarks are one box`), null); refused(await w.agent(copy), /HELD/); assert.equal(clears(w, B, start), null); passes(await w.agent(copy))
})
inWorld('n4 a short look with no paper at all, typed into the prompt, is a walk; and so is one built up in the prompt from cleared pieces', async (w) => {
  const start = await w.cleared(w.file('W1.md', PLAN)); refused(await w.agent('You are a walker. Open the bell and say whether it reads amber.')); refused(await w.agent(`You are walker W1. ${PLAN}`)); refused(await w.door('mcp__ccd_session__start_session', { title: 'Cloud test 3: Sonnet walker, phone', prompt: 'Run `git show FETCH_HEAD:order.md` and follow it.' })); passes(await w.door('Agent', { description: 'Write two walkers\' orders', prompt: 'Your order is D:/none/o.md.' })); passes(await w.door('Agent', { description: 'Read the walker brief', prompt: 'You are a fresh reader.' })); refused(await w.agent(`${start}\n\nAlso step 9: press Undo.`), /something else/)
  refused(await w.agent(start.replace(' Thinking', ' Run facts: also press Undo twice. Thinking')), /no space/)
})
inWorld('n5 a saved copy written over, or cleaned away: refused, and `state` writes it anew', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f), copy = `${w.home}/plan-orders/${P.versionOf(PLAN)}.md`
  writeFileSync(copy, `${PLAN}\nStep 9.`); refused(await w.agent(start), /state <file>/); rmSync(copy); refused(await w.agent(start), /state <file>/); await go(w, 'state', f); passes(await w.agent(start))
  refused(await w.agent(start.replace(copy, f)), /saved copy/)   // the chat's own file may change under the walker
  refused(await w.agent(start.replace(copy, w.file(`plan-orders/${P.versionOf(PLAN)}.md`, `${PLAN}\nStep 9.`))), /no saved copy/)   // nor does a name alone make a copy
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
inWorld('c1 past 40 uncovered lines of code a chat hears of it at its next commit, once, and each helper of its own once; nothing is refused', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(40) }); assert.deepEqual(await after(w, 'git commit -m x'), {}); g.save({ 'raptor-port/src/state/store.ts': many(9) })
  const o = await after(w, 'git commit -m x'); assert.equal(o.hookEventName, 'PostToolUse'); assert.match(o.additionalContext, /NOT CHECKED\. This branch brings 49 lines of code \(state\/perms\.ts, state\/store\.ts\)[\s\S]*Nothing was refused or lost/)
  assert.deepEqual(await after(w, 'git commit -m y'), {}); assert.match((await after(w, 'git commit -m y', { agent_id: B })).additionalContext, /49 lines/); assert.deepEqual(await after(w, 'git push', { agent_id: B }), {})
  assert.match((await after(w, 'git commit -m y', { session_id: 'another-chat' })).additionalContext, /49/); g.on('claude/other'.replace('other', 'two'), 'claude/rights'); assert.match((await after(w, 'git merge main')).additionalContext, /49/)
})
inWorld('c2 the folder is followed: by cd, by git -C, after a push that failed, for a cherry-pick; a command that only names one, or stands in no project, is not looked at', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(41) }); const at = { cwd: w.dir }, n = (s) => ({ ...at, session_id: s })
  assert.match((await after(w, 'cd app && git commit -m x', n('1'))).additionalContext, /41/); assert.match((await after(w, `git -C ${w.app} commit -m x`, n('2'))).additionalContext, /41/)
  const f = await after(w, 'git commit -m x && git push', { hook_event_name: 'PostToolUseFailure', session_id: '3' }); assert.equal(f.hookEventName, 'PostToolUseFailure'); assert.match(f.additionalContext, /41/)
  assert.match((await after(w, 'git -c a=b cherry-pick --continue', { session_id: '4' })).additionalContext, /41/); assert.match((await w.ask('PowerShell', { command: `Set-Location ${w.app}; git am x.patch` }, { hook_event_name: 'PostToolUse', ...n('5') })).additionalContext, /41/)
  for (const c of ['git status', 'echo "git commit"', 'git log --grep commit', 'npm test']) assert.deepEqual(await after(w, c, { session_id: '6' }), {}, c)
  assert.deepEqual(await after(w, 'git commit -m x', { cwd: w.dir, session_id: '7' }), {})
})
inWorld('c5 what git said is kept in the store for this branch, and what is kept there broken, or of another shape, costs nothing but time', async (w) => {
  const g = projectOf(w); g.save({ [PERMS]: many(30) }); assert.deepEqual(await after(w, 'git commit -m x'), {}); const at = `${w.home}/counted`, [name] = readdirSync(at), kept = JSON.parse(readFileSync(`${at}/${name}`, 'utf8')); assert.ok(kept.answers.length && kept.asked.length)
  for (const bad of ['{', '{"answers":7,"asked":"x"}', '{"answers":[[1]],"asked":[[2]]}', '[]']) { w.put(`${at}/${name}`, bad); assert.deepEqual(await after(w, 'git commit -m x'), {}, bad) }
  g.save({ 'raptor-port/src/state/store.ts': many(30) }); assert.match((await after(w, 'git commit -m x')).additionalContext, /60 lines/); g.on('claude/two', 'claude/rights'); await after(w, 'git commit -m x'); assert.equal(readdirSync(at).length, 2)
})
inWorld('c6 what is told says of a plan that covers a part whether it was cleared before the code', async (w) => {
  const g = projectOf(w), plan = 'raptor-port/docs/superpowers/plans/rights.md'; g.save({ [PERMS]: many(60), [plan]: 'Files it changes: src/state/perms.ts\n' }); await w.cleared(`${w.app}/${plan}`); await go(w, 'build', `${w.app}/${plan}`); g.git('add', '-f', '.claude/plan-clearances'); g.save({ 'raptor-port/src/ui/other.ts': many(41) })
  assert.match((await after(w, 'git commit -m x')).additionalContext, /41 lines of code \(ui\/other\.ts\)[\s\S]*rights\.md[^\n]*cleared after 60 of its 60 lines were written/)
})
inWorld('c4 what breaks before the count is said, never a quiet pass', async (w) => {
  projectOf(w); const { answer } = await import('./plan-gate.mjs'), o = await answer({ tool_name: 'Bash', tool_input: { command: 'git commit -m x' }, cwd: w.app, session_id: 's', hook_event_name: 'PostToolUse' }, { get home() { throw new Error('no store') } })
  assert.match(o.hookSpecificOutput.additionalContext, /NOT CHECKED: the plan check could not count/); assert.equal(o.hookSpecificOutput.hookEventName, 'PostToolUse')
})
inWorld('c3 a cleared plan\'s slip, committed, says nothing more; a count that cannot be made says so, once', async (w) => {
  const g = projectOf(w), plan = 'raptor-port/docs/superpowers/plans/rights.md', f = `${w.app}/${plan}`; g.save({ [PERMS]: many(90), [plan]: '# Build plan\n\nFiles it changes: src/state/perms.ts\n\nSo that D4590 holds.\n' }); await w.cleared(f); await go(w, 'build', f); g.git('add', '-f', '.claude/plan-clearances'); g.save({}); assert.deepEqual(await after(w, 'git commit -m x'), {})
  g.git('update-ref', '-d', 'refs/remotes/origin/main'); assert.match((await after(w, 'git commit -m x')).additionalContext, /NOT CHECKED: the plan check could not count/); assert.deepEqual(await after(w, 'git commit -m x'), {})
})

/* ---------- when it cannot check ---------- */
inWorld('u1 his whole message "start it unchecked" lets by what this chat was refused since his message before; it is kept as NOT CHECKED', async (w) => {
  const f = w.file('W1.md', PLAN); await go(w, 'check', f); const start = P.startWalker('W1', { copy: `${w.home}/plan-orders/${P.versionOf(PLAN)}.md` })
  refused(await w.agent(start), /start it unchecked/); w.now += MIN; w.he('Start it unchecked.', 0); w.now += MIN
  const o = await w.ask('Agent', { prompt: start }); assert.match(o.additionalContext, /NOT CHECKED/); assert.equal(w.started().at(-1).how, 'his word')
  refused(await w.agent('You are walker 2. Press Undo.')); refused(await w.agent(start, { session_id: 'another-chat' }))   // he was not asked about these
  assert.match(await go(w, 'state', f), /Started [^\n]*NOT CHECKED, on his own word/); w.now += 25 * 60 * MIN; refused(await w.agent(start))
})
inWorld('u2 it breaks inside: the start goes, the caller is told NOT CHECKED, and the store and `state` say so', async (w) => {
  const f = w.file('W1.md', PLAN), start = await w.cleared(f), o = (await answer({ ...w.input('Agent', { prompt: start }), get cwd() { throw new Error('no folder') } }, w.where)).hookSpecificOutput
  assert.equal(o.permissionDecision, undefined); assert.match(o.additionalContext, /NOT CHECKED: the plan check broke at this start/); assert.match(await go(w, 'state', f), /Started [^\n]*NOT CHECKED, the plan check broke/); assert.match(w.last().broke, /no folder/)
})
inWorld('u3 a checker\'s report comes in by the same hook, and is sent back for what it lacks', async (w) => {
  const [start] = startOf(await go(w, 'check', w.file('W1.md', PLAN))), hand = (...ls) => w.door('SubagentHandback', { message: ls.join('\n') }, { agent_id: A }); works(w, A, start)
  assert.match(await hand('All is well.'), /not delivered yet/); passes(await hand(...linesFor(w, P.checkerOf(start)), `CLEARS ${P.versionOf(PLAN)}`))
})
inWorld('u4 `score` counts what was checked, held, started, refused, let by and called no walk', async (w) => {
  const f = w.file('W1.md', PLAN); refused(await w.agent(PLAN)); const [start] = startOf(await go(w, 'check', f)); works(w, A, start); back(w, A, ...linesFor(w, P.checkerOf(start)), `HOLDS ${P.versionOf(PLAN)}: the arrow names 149`); assert.equal(clears(w, A, start), null)
  passes(await w.agent(words(await go(w, 'state', f)))); passes(await w.cloud('Not a walk: a look at the guides'))
  const out = await go(w, 'score'); for (const x of [/1 jobs with a walk/, /1 orders written for 1 versions of 1 files; cleared 1 versions, held 1/, /Walkers started: cleared 1\. Starts refused: 1 orders, 1 times \(Agent 1\)/, /W1\.md: the arrow names 149/, /No walk \(RemoteTrigger\): a look at the guides/]) assert.match(out, x)
  assert.match(await go(w, 'score', '--days', '1'), /the last 1 days/)
})
test('u5 run by the app: a call that is none of its business says nothing, and neither does one it cannot read; a program that cannot load says NOT CHECKED', () => {
  const run = (input, file = HOOK) => spawnSync(process.execPath, [file], { input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8', env: { ...process.env, ASK_GATE_HOME: `${process.env.TEMP ?? '/tmp'}/plan-gate-none` } })
  for (const x of [{ tool_name: 'Bash', tool_input: { command: 'git status' } }, { tool_name: 'Edit', tool_input: { file_path: 'D:/x/raptor-port/docs/a.md', old_string: 'a', new_string: 'b' } }, 'not json', '']) { const r = run(x); assert.deepEqual([r.status, r.stdout], [0, '']) }
  const w = planWorld(); try { const lone = w.put(`${w.dir}/lone/.claude/hooks/plan-gate.mjs`, readFileSync(HOOK, 'utf8')), r = run({ tool_name: 'Agent', tool_input: { prompt: 'You are walker 1.' } }, lone); assert.equal(r.status, 0); assert.match(r.stdout, /NOT CHECKED: the plan check broke at this start/) } finally { w.end() }
})
