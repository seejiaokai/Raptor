// [PLAN-GATE], his D4640: the doors. A walker starts only on an order that a fresh helper has cleared, in this very version; a build in a risky
// place past 40 lines only on such a plan. First the road, then its neighbours, each a way a chat that means well has gone, or a chat in a
// hurry would go, tried together; then what happens when it cannot check. The rules by themselves: raptor-port/scripts/plan-gate.test.mjs.
// Run: node --test .claude/hooks/plan-gate.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { answer } from './plan-gate.mjs'
import * as P from '../../raptor-port/scripts/plan-gate-lib.mjs'
import { MIN } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'
import { PLAN, back, clears, go, linesFor, planWorld, startOf, works } from '../../raptor-port/scripts/ask-gate-fixtures/plan.mjs'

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

/* ---------- a build in a risky place ---------- */
const lines = (n, x = 'x') => Array.from({ length: n }, (_, i) => `${x}${i}`).join('\n')
const project = (w) => {
  mkdirSync(`${w.app}/.git`, { recursive: true }); const p = (f) => `${w.app}/raptor-port/src/${f}`; for (const f of ['state/perms.ts', 'state/auth.ts', 'state/store.ts', 'leavewar/state/store.ts', 'ui/x.ts']) w.put(p(f), 'old\n')
  return { p, write: (f, n, x, more) => w.door('Write', { file_path: p(f).replace(/\//g, '\\'), content: `old\n${lines(n, x)}\n` }, more), edit: (f, old_string, new_string, more) => w.door('Edit', { file_path: p(f), old_string, new_string }, more) }
}
const BUILD = '# Build plan\n\n## 1. The rights\nChange `state/perms.ts` and store.ts so that D4590 holds.\n'
inWorld('b1 a small fix goes unasked: up to 40 lines a chat, its helpers\' counted with its own; a test, a note, another chat\'s are not', async (w) => {
  const { write, edit, p } = project(w); passes(await write('state/perms.ts', 25)); passes(await write('ui/x.ts', 500)); passes(await write('state/perms.test.ts', 500)); passes(await edit('state/auth.ts', 'old', lines(15), { agent_id: B }))
  const why = refused(await edit('state/auth.ts', 'old', 'one more'), /written 40 lines[\s\S]*build <plan>/); assert.match(why, /state\/auth\.ts is a risky place \(sign-in/)
  passes(await edit('state/auth.ts', 'old', 'one more', { session_id: 'another-chat' })); passes(await edit('state/auth.ts', 'not there at all', lines(90)))   // it will fail by itself
  passes(await w.door('Write', { file_path: `${w.dir}/copy-without-git/raptor-port/src/state/perms.ts`, content: lines(99) })); assert.equal(p('x').includes('\\'), false)
})
inWorld('b2 one change of over 40 lines is no small fix; MultiEdit and a replacement everywhere are counted whole', async (w) => {
  const { write, p } = project(w); refused(await write('state/perms.ts', 41)); writeFileSync(p('state/auth.ts'), lines(50, 'say old ')); refused(await w.door('Edit', { file_path: p('state/auth.ts'), old_string: 'old', new_string: 'new', replace_all: true }))
  refused(await w.door('MultiEdit', { file_path: p('state/perms.ts'), edits: [{ old_string: 'old', new_string: lines(21) }, { old_string: 'x20', new_string: lines(21, 'y') }] })); assert.equal(w.plans().filter((l) => l.wrote).length, 0)
})
inWorld('b3 a cleared plan tied to the chat opens the files it names, for its helpers too, and no other; mended half-way it locks nobody out', async (w) => {
  const { write } = project(w), f = w.file('plan.md', BUILD), no = async (...a) => { const r = await run2(w, ...a); assert.equal(r.code, 2); return r.out }
  assert.match(await no('build', f), /only a cleared plan/); await w.cleared(f)
  const out = await go(w, 'build', f); assert.match(out, /state\/perms\.ts \(sign-in/); assert.match(out, /more than one risky file[^\n]*store\.ts/)
  passes(await write('state/perms.ts', 300)); passes(await write('state/perms.ts', 300, 'y', { agent_id: B })); refused(await write('state/store.ts', 41), /does not name this file[^\n]*perms/); refused(await write('state/perms.ts', 41, 'x', { session_id: 'another-chat' }))
  w.file('plan.md', `${BUILD}\nAnd auth.ts.`); passes(await write('state/perms.ts', 300, 'z')); assert.match(await go(w, 'state', f), /NOT CHECKED/); assert.match(await no('build', f), /only a cleared plan/)
  const none = w.file('none.md', '# Build plan\n\nThe words of the bell change (D4590), in ui/x.ts.\n'); await w.cleared(none, B); assert.match(await no('build', none), /names no risky file/)
})
const run2 = async (w, ...argv) => (await import('../../raptor-port/scripts/plan-gate.mjs')).run(argv, w.where)

/* ---------- when it cannot check ---------- */
inWorld('u1 his whole message "start it unchecked" lets by what this chat was refused since his message before; it is kept as NOT CHECKED', async (w) => {
  const f = w.file('W1.md', PLAN), { write } = project(w); await go(w, 'check', f); const start = P.startWalker('W1', { copy: `${w.home}/plan-orders/${P.versionOf(PLAN)}.md` })
  refused(await w.agent(start), /start it unchecked/); refused(await write('state/perms.ts', 90)); w.now += MIN; w.he('Start it unchecked.', 0); w.now += MIN
  const o = await w.ask('Agent', { prompt: start }); assert.match(o.additionalContext, /NOT CHECKED/); assert.equal(w.started().at(-1).how, 'his word'); passes(await write('state/perms.ts', 90)); passes(await write('state/auth.ts', 90))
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
