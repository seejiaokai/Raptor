// The PC's record and its summary ([PC-DOOR] step 5, his D4430): who had the PC, who waited, what should have gone
// elsewhere. Every test uses a disposable lock and record; none opens a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { createPC, startHeavy, startJob } from './pc-places.mjs'
import { branchName } from './gatelock.mjs'
import setupUnits from './pc-record.mjs'
import * as doorway from './pc-door.mjs'
import { verdict } from '../../.claude/hooks/push-guard.mjs'

const PORT = resolve(fileURLToPath(new URL('../', import.meta.url)))
const GATELOCK = join(PORT, 'scripts', 'gatelock.mjs')
const SECOND = 1000, MINUTE = 60_000
const sleep = ms => new Promise(r => setTimeout(r, ms))
const dead = () => { const r = cp.spawnSync(process.execPath, ['-e', '']); assert.equal(r.status, 0); return r.pid }

function world(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-report-')), old = process.env
  const lock = join(dir, 'lock'), root = join(dir, 'record'), file = join(root, 'places.json')
  process.env = { ...old, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root, RAPTOR_GATE_HISTORY: join(dir, 'lock-history'), CLAUDE_CODE_HOST_SESSION_ID: 'me' }
  for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'WALK_BROWSERS', 'PC_WAIT_MS', 'NODE_OPTIONS', 'NODE_TEST_CONTEXT']) delete process.env[k]
  t.after(() => { process.env = old; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }) })
  fs.mkdirSync(root)
  let ahead = 0
  const pc = (more = {}) => createPC({ lock, root, now: () => Date.now() + ahead, sample: async () => 0, busy: async () => false, log: () => {}, branch: 'claude/small', session: 'small', door: () => ({ run: true, why: 'windows' }), ...more })
  const book = (...tickets) => fs.writeFileSync(file, JSON.stringify({ tickets: tickets.map((b, i) => ({ id: 'b' + i, branch: 'claude/walker', session: 's', kind: 'walk a.mjs', v: 2,
    type: 'walk', places: b.type === 'light' ? 0 : 1, numbers: b.type === 'light' ? [] : [i + 1], started: Date.now(), last: Date.now(), pid: process.pid, ...b })) }))
  const lines = event => { try { return fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').flatMap(x => { try { return [JSON.parse(x)] } catch { return [] } }).filter(x => !event || x.event === event) } catch { return [] } }
  const cli = (args, env = {}, cwd = dir) => cp.spawnSync(process.execPath, [GATELOCK, ...args], { cwd, encoding: 'utf8', timeout: 30_000, windowsHide: true, env: { ...process.env, ...env } })
  return { dir, lock, root, file, pc, book, lines, cli, advance: ms => { ahead += ms } }
}

// ---- each event's line -------------------------------------------------------------------------------------------------
test('note: one line, a long command cut, the values of settings left out, never an error', t => {
  const w = world(t)
  doorway.note(w.root, { event: 'ask', what: `SECRET_KEY=abc123 $env:OTHER = 'hidden' node --token xyz789 run.mjs --files=src/a.test.ts ` + 'x'.repeat(500) })
  const [line] = w.lines()
  assert.ok(line.what.length <= 301, line.what.length)
  assert.doesNotMatch(line.what, /abc123|hidden|xyz789/)
  assert.match(line.what, /SECRET_KEY=.*OTHER.*run\.mjs/)
  assert.ok(Math.abs(line.at - Date.now()) < 5000)
  doorway.note(join(w.dir, 'places.json', 'nowhere', '\0'), { event: 'ask' })
})
test('exec: an ask, its reason and chat, and its end with the code', t => {
  const w = world(t)
  const r = w.cli(['exec', 'claude/one — a job', '--chat', '545', '--', 'node -e "process.exit(3)"'])
  assert.equal(r.status, 3, r.stderr)
  const [ask] = w.lines('ask'), [end] = w.lines('end')
  assert.deepEqual([ask.kind, ask.why, ask.branch, ask.session, ask.chat], ['other', 'no-route', 'claude/one', 'me', '545'])
  assert.match(ask.what, /process\.exit\(3\)/)
  assert.equal(end.id, ask.id)
  assert.deepEqual([end.outcome, end.code], ['ran', 3])
  assert.ok(end.ran > 0 && end.ran < 20_000 && end.waited < 20_000)
})
test('exec: a give-up and a refusal are written', t => {
  const w = world(t)
  w.book({})
  const r = w.cli(['exec', 'claude/one — a job', '--', 'node -e "0"'], { PC_WAIT_MS: '300' })
  assert.equal(r.status, 75, r.stderr)
  assert.equal(w.lines('end')[0].outcome, 'gave-up')
  // From a folder GitHub can take: this checkout.
  assert.equal(w.cli(['exec', 'claude/one — all', '--', 'npm run smoke:tracker'], { PC_WAIT_MS: '300' }, PORT).status, 2)
  const [no] = w.lines('refused')
  assert.deepEqual([no.by, no.kind, no.way, no.branch], ['door', 'Tracker smoke', 'run', branchName(PORT, 'claude/one')])
})
test('a runner that takes the PC by itself: asked, ended; refused by the door', async t => {
  const w = world(t)
  const done = await startHeavy('chosen browser files', w.pc(), { command: 'npx playwright test a b' })
  done(true)
  assert.equal(w.lines('ask')[0].kind, 'chosen browser files')
  assert.deepEqual([w.lines('end')[0].outcome, w.lines('end')[0].code], ['ran', 0])
  await assert.rejects(startHeavy('unit files', w.pc({ door: () => ({ run: false, text: 'no', code: 1, way: 'send' }) }), { command: 'npx vitest run a b' }))
  assert.deepEqual([w.lines('refused')[0].kind, w.lines('refused')[0].way], ['unit files', 'send'])
})
test("the guard's refusal is written, with GitHub's way where there is one", () => {
  const told = []
  const deps = { hasPC: () => true, branch: () => 'claude/one', top: () => resolve(PORT, '..'), config: () => null, remoteSha: () => null, runs: () => [], lock: () => null, note: line => told.push(line) }
  const ask = command => verdict({ tool_name: 'Bash', cwd: PORT, tool_input: { command } }, deps)
  assert.ok(ask('npm run smoke:tracker')?.refuse)
  assert.ok(ask('node --test scripts/a.test.mjs scripts/b.test.mjs')?.refuse)
  assert.equal(ask('git status'), null)
  assert.deepEqual(told.map(x => [x.event, x.by, x.way, x.branch]), [['refused', 'guard', 'run', 'claude/one'], ['refused', 'guard', null, 'claude/one']])
})
test('waited: only a wait past ten seconds, or one given up', async t => {
  const w = world(t)
  await (await startJob({ type: 'light', kind: 'build' }, w.pc())).finish()
  assert.deepEqual(w.lines('waited'), [])
  w.book({ places: 12, numbers: Array.from({ length: 12 }, (_, i) => i + 1) })
  await assert.rejects(w.pc({ waitMs: 200 }).book({ type: 'walk', kind: 'walk b.mjs' }), /PC BUSY/)
  const [gave] = w.lines('waited')
  assert.deepEqual([gave.type, gave.kind, gave.outcome, gave.branch], ['walk', 'walk b.mjs', 'gave-up', 'claude/small'])
  const pc = w.pc(), later = pc.book({ type: 'walk', kind: 'walk c.mjs' })
  await sleep(300)
  w.advance(12 * SECOND)
  w.book()
  assert.equal((await later).answer, 'GRANTED')
  assert.equal(w.lines('waited')[1].outcome, 'granted')
  assert.ok(w.lines('waited')[1].ms >= 12 * SECOND)
})
test('inside: a job that runs within a hold says which', async t => {
  const w = world(t), pc = w.pc()
  const done = await startHeavy('other', pc, { command: 'bash x.sh' })
  await startJob({ type: 'light', kind: 'build' }, pc)
  done(true)
  const [inside] = w.lines('inside')
  assert.equal(inside.kind, 'build')
  assert.match(inside.holder, /claude\/small/)
})
test('dropped: a dead place given back is written once', t => {
  const w = world(t), pc = w.pc()
  w.book({ pid: dead() })
  pc.snapshot()
  w.advance(61 * SECOND)
  pc.snapshot(); pc.snapshot()
  assert.deepEqual(w.lines('dropped').map(x => [x.type, x.kind, x.branch, x.why]), [['walk', 'walk a.mjs', 'claude/walker', 'its program had ended']])
})

// ---- the summary ---------------------------------------------------------------------------------------------------------
/* a night in small: chat 541's node tests hold the PC twice, a build is held as heavy, one check is refused, one gives up
   three times, one is stopped part-way, one hold is older code's */
function night(w) {
  const now = Date.now(), at = min => now - min * MINUTE
  const script = join(w.dir, 'tests.sh')
  fs.writeFileSync(script, 'node --test scripts/a.test.mjs scripts/b.test.mjs\n')
  const hold = (id, start, ran, more, waited = 0) => [
    { at: at(start) - waited, event: 'ask', id, kind: 'other', why: 'no-route', session: id, ...more },
    { at: at(start) + ran * MINUTE, event: 'end', id, outcome: 'ran', waited, ran: ran * MINUTE, code: 0 }]
  const gaveUp = (id, start) => [{ at: at(start), event: 'ask', id, kind: 'other', why: 'no-route', branch: 'claude/two', what: 'node x.mjs' }, { at: at(start) + 5 * MINUTE, event: 'end', id, outcome: 'gave-up', waited: 5 * MINUTE, ran: 0 }]
  const lines = [
    ...hold('old', 60 * 20, 30, { branch: 'claude/yesterday', what: 'node old.mjs' }),
    ...hold('a', 300, 40, { branch: 'claude/limits', chat: '541', what: 'node --test scripts/a.test.mjs scripts/b.test.mjs' }, 2 * MINUTE),
    ...hold('b', 240, 20, { branch: 'claude/limits', chat: '541', what: `bash ${script}` }),
    { at: at(239), event: 'inside', kind: 'build', holder: 'claude/limits — tests' },
    ...hold('c', 200, 17, { branch: 'claude/two', what: 'npm run build && echo done' }),
    { at: at(199), event: 'inside', kind: 'build', holder: 'claude/two — a build' },
    ...hold('d', 150, 5, { branch: 'claude/two', why: 'timing', kind: 'speed check', what: 'npm run perf' }),
    { at: at(140), event: 'refused', by: 'guard', kind: 'unit files', way: 'send', branch: 'claude/two' },
    { at: at(139), event: 'refused', by: 'door', kind: 'unit files', way: 'send', branch: 'claude/two' },
    { at: at(138), event: 'refused', by: 'guard', kind: 'node tests', way: null, branch: 'claude/two' },
    ...gaveUp('e', 130), ...gaveUp('f', 120), ...gaveUp('g', 110),
    { at: at(100), event: 'ask', id: 'h', kind: 'other', why: 'no-route', branch: 'claude/three', what: 'node y.mjs' },
    { at: at(90), event: 'waited', type: 'walk', kind: 'walk z.mjs', ms: 3 * MINUTE, outcome: 'granted', branch: 'claude/three' },
    { at: at(80), event: 'dropped', type: 'walk', kind: 'walk q.mjs', branch: 'claude/three', why: 'its program had ended' },
    { at: at(70), event: 'dropped', type: 'walk', kind: 'walk r.mjs', branch: 'claude/three', why: '45 minutes' },
  ]
  fs.writeFileSync(join(w.root, 'door.jsonl'), lines.map(x => JSON.stringify(x)).join('\n') + '\n{"half a li\n')
  const ended = (start, ran) => new Date(at(start) + ran * MINUTE).toISOString()
  fs.writeFileSync(join(w.dir, 'lock-history'), [{ kind: 'node --test a b', ms: 40 * MINUTE, ended: ended(300, 40) }, { kind: 'an old check', ms: 9 * MINUTE, ended: ended(50, 9) }].map(x => JSON.stringify(x)).join('\n') + '\n')
  w.book({ started: now - 50 * MINUTE, kind: 'walk stuck.mjs' })
}
test('report --json answers the three questions of a night', t => {
  const w = world(t)
  night(w)
  const r = w.cli(['report', '--json'])
  assert.equal(r.status, 0, r.stderr)
  const got = JSON.parse(r.stdout)
  // who had the PC
  assert.deepEqual(got.had.by.map(x => [x.who, x.min]), [['chat 541 (claude/limits)', 60], ['claude/two', 22], ['older code', 9]])
  assert.deepEqual(got.had.reasons, { 'no-route': 77, timing: 5 })
  assert.equal(got.had.longest[0].min, 40)
  assert.equal(got.had.longest.length, 5)
  assert.deepEqual(got.had.typed.map(x => [x.why, x.what]), [['timing', 'npm run perf']])
  // who waited
  const two = got.waited.find(x => x.who === 'claude/two'), three = got.waited.find(x => x.who === 'claude/three')
  assert.deepEqual([two.asks, two.min, two.gaveUp], [5, 15, 3])
  assert.deepEqual([three.stopped, three.small], [1, 3])
  // what went, and what should have gone, elsewhere
  assert.deepEqual(got.sent, { 'unit files': 2 })
  assert.deepEqual(got.noRoute.map(x => [x.kind, x.min]), [['node tests', 60], ['other', 17]])
  assert.deepEqual(got.onlySmall.map(x => [x.who, x.min]), [['claude/two', 17]])
  assert.deepEqual(got.olderCode, { holds: 1, min: 9 })
  // dead or stuck
  assert.deepEqual(got.dropped, { 'its program had ended': 1, '45 minutes': 1 })
  assert.deepEqual(got.oldNow.map(x => x.kind), ['walk stuck.mjs'])
})
test('report in plain words; --since shows any window', t => {
  const w = world(t)
  night(w)
  const all = w.cli(['report']).stdout
  assert.match(all, /Had the whole PC: 1 h 31 min/)
  assert.match(all, /chat 541 \(claude\/limits\).*60 min/)
  assert.match(all, /claude\/two.*gave up 3 times/)
  assert.match(all, /walk stuck\.mjs/)
  assert.match(all, /17 min — a chat's own scripts and commands: a way to run these on GitHub/)
  assert.doesNotMatch(all, /undefined|NaN|\[object|— other:/)
  const last = JSON.parse(w.cli(['report', '--json', '--since', new Date(Date.now() - 155 * MINUTE).toISOString()]).stdout)
  assert.deepEqual(last.had.reasons, { timing: 5 })
  assert.equal(w.cli(['report', '--since', 'banana']).status, 2)
})
test('report on a quiet PC says so', t => {
  const w = world(t)
  const r = w.cli(['report'])
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /Nobody had the whole PC/)
  assert.doesNotMatch(r.stdout, /undefined|NaN/)
})
test('report --morning is given once; a later caller sees when, and only what is new', t => {
  const w = world(t)
  night(w)
  assert.match(w.cli(['report', '--morning', '--chat', '600']).stdout, /1 h 31 min/)
  assert.equal(w.lines('morning').length, 1)
  const again = w.cli(['report', '--morning', '--chat', '601']).stdout
  assert.match(again, /given at \d\d:\d\d by chat 600/)
  assert.match(again, /Nobody had the whole PC/)
})
test('report --morning moves a record past 10 MB aside, and still reads it', t => {
  const w = world(t)
  night(w)
  fs.appendFileSync(join(w.root, 'door.jsonl'), ('x'.repeat(1023) + '\n').repeat(10 * 1024 + 1))
  w.cli(['report', '--morning'])
  assert.ok(fs.statSync(join(w.root, 'door.jsonl')).size < 10_000)
  assert.match(w.cli(['report']).stdout, /1 h 31 min/)
})

// ---- status --------------------------------------------------------------------------------------------------------------
test('status: ages, a dead booking, the line, and not to poll', t => {
  const w = world(t)
  w.book({ started: Date.now() - 12 * MINUTE }, { kind: 'walk dead.mjs', pid: dead(), deadAt: Date.now() - 20 * SECOND })
  const e = doorway.joinLine(w.root, { branch: 'claude/heavy', session: 'h', what: 'node --test a b' })
  const gone = doorway.joinLine(w.root, { branch: 'claude/away', session: 'x', what: 'npm run x' })
  doorway.leaveLine(w.root, gone, true)
  const out = w.cli(['status']).stdout
  assert.match(out, /walk a\.mjs.*12 min/)
  assert.match(out, /walk dead\.mjs.*program ended, frees at \d\d:\d\d/)
  assert.match(out, /in line.*claude\/heavy.*node --test a b.*waiting now/)
  assert.match(out, /in line.*claude\/away.*away/)
  assert.match(out.trim().split('\n').at(-1), /Do not poll this/)
  doorway.leaveLine(w.root, e)
})
test("status: a hold's true age, and the small jobs it is finishing", t => {
  const w = world(t)
  fs.mkdirSync(w.lock)
  fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/heavy — checks\nstarted: ${new Date(Date.now() - 25 * MINUTE).toISOString()}\nsession: h\nholder-pid: ${process.pid}\nkind: x\nwaiting: drain\n`)
  w.book({ type: 'light', kind: 'install' })
  const out = w.cli(['status']).stdout
  assert.match(out, /held by claude\/heavy.*\(25 min\)/)
  assert.match(out, /finishing small jobs first: install \(claude\/walker\)/)
})

// ---- the last blind reads (chat 547, 23 Dec 26) ---------------------------------------------------------------------------
test('note: a key written any common way is left out', t => {
  const w = world(t)
  const shapes = ['curl -H "Authorization: Bearer HIDEME.abc" x', 'git clone https://user:HIDEME@host/x', 'curl "https://h/x?access_token=HIDEME&a=1"', 'curl -u user:HIDEME x',
    'node x.mjs ghp_HIDEME0123456789', `node -e '{"token":"HIDEME"}'`, 'KEY=ab"HIDEME" node x', 'KEY=$(echo HIDEME) node x', 'node x --pass HIDEME', 'set "KEY=HIDEME" && node x',
    'node x --api-key HIDEME', "$env:KEY = 'HIDEME'; node x", 'curl -H "X-Api-Key: HIDEME" x']
  for (const what of shapes) doorway.note(w.root, { event: 'ask', what })
  const kept = w.lines('ask').map(x => x.what)
  assert.equal(kept.length, shapes.length)
  assert.deepEqual(kept.filter(x => /HIDEME/.test(x)), [])
  // what the command is stays readable
  assert.match(kept[0], /curl -H/)
  assert.match(kept[6], /KEY=….*node x/)
  doorway.note(w.root, { event: 'plain', what: 'node --test --test-name-pattern="W1 a" scripts/a.test.mjs' })
  assert.equal(w.lines('plain')[0].what, 'node --test --test-name-pattern="W1 a" scripts/a.test.mjs')
})
test('note: a very long command costs no time', t => {
  const w = world(t), began = Date.now()
  doorway.note(w.root, { event: 'ask', what: 'node x ' + '-'.repeat(120_000) })
  assert.ok(Date.now() - began < 1000, Date.now() - began + ' ms')
  assert.equal(w.lines('ask').length, 1)
})
test('report: an older checkout\'s hold is shown without the values of its settings', t => {
  const w = world(t)
  fs.writeFileSync(join(w.dir, 'lock-history'), JSON.stringify({ kind: 'API_KEY=HIDEME node old.mjs', ms: 20 * MINUTE, ended: new Date(Date.now() - MINUTE).toISOString(), passed: true }) + '\n')
  const all = w.cli(['report']).stdout
  assert.match(all, /older code: API_KEY=… node old\.mjs/)
  assert.doesNotMatch(all, /HIDEME/)
})

// ---- the last reads (chat 549), each first shown failing -------------------------------------------------------------------
const write = (w, ...lines) => fs.writeFileSync(join(w.root, 'door.jsonl'), lines.map(x => JSON.stringify(x)).join('\n') + '\n')
test('final 1.2: the branch of a chat that waited is known however busy the PC is', async t => {
  const w = world(t)
  // git too slow to answer, as under a heavy check: here not to be found at all
  const keep = process.env.PATH
  process.env.PATH = process.env.Path = ''
  try {
    // a checkout of its own: the one these tests stand in may be on no branch, as GitHub's is for a pull request
    const real = process.cwd(), repo = join(w.dir, 'repo')
    fs.mkdirSync(join(repo, '.git'), { recursive: true })
    fs.writeFileSync(join(repo, '.git/HEAD'), 'ref: refs/heads/claude/mine\n')
    process.chdir(repo)
    try {
      const pc = createPC({ sample: async () => 0, log() {} })
      assert.equal(pc.branch, 'claude/mine')
    } finally { process.chdir(real) }
  } finally { process.env.PATH = process.env.Path = keep }
  assert.equal(createPC({ sample: async () => 0 }).branch, branchName(process.cwd(), 'unknown'))
  assert.equal(branchName(w.dir, 'none here'), 'none here')
  const now = Date.now()
  write(w, { at: now - 3 * MINUTE, event: 'waited', type: 'light', kind: 'build', branch: 'unknown', session: 's1', ms: MINUTE, outcome: 'gave-up' },
    { at: now - 2 * MINUTE, event: 'waited', type: 'light', kind: 'build', branch: 'claude/known', session: 's1', ms: MINUTE, outcome: 'gave-up' })
  assert.deepEqual(JSON.parse(w.cli(['report', '--json']).stdout).waited.map(x => [x.who, x.smallGaveUp]), [['claude/known', 2]])
})
test('final 1.3: the summary lists as booked only what is still booked, and says what was given back', t => {
  const w = world(t), now = Date.now()
  w.book({ type: 'light', kind: 'build', started: now - 190 * MINUTE, last: now - 180 * MINUTE }, { kind: 'walk killed.mjs', pid: dead(), started: now - 130 * MINUTE, last: now - 121 * MINUTE, deadAt: now - 120 * MINUTE },
    { kind: 'walk live.mjs', started: now - 50 * MINUTE })
  const got = JSON.parse(w.cli(['report', '--json']).stdout)
  assert.deepEqual(got.oldNow.map(x => x.kind), ['walk live.mjs'])
  assert.equal(Object.values(got.dropped).reduce((a, b) => a + b, 0), 2)
})
test('final 1.4: a check stopped by force while it had the PC is counted, whoever has its number now', async t => {
  const w = world(t), long = join(w.dir, 'long.mjs')
  fs.writeFileSync(long, `import fs from 'node:fs'\nfs.writeFileSync(${JSON.stringify(join(w.dir, 'pid'))}, String(process.pid))\nfs.writeFileSync(${JSON.stringify(join(w.dir, 'up'))}, '')\nsetTimeout(() => {}, 60000)\n`)
  const p = cp.spawn(process.execPath, [GATELOCK, 'exec', 'claude/one — a long check', '--', `"${process.execPath}" "${long}"`], { cwd: w.dir, env: process.env, stdio: 'ignore', windowsHide: true, detached: process.platform !== 'win32' })
  for (const end = Date.now() + 20_000; !fs.existsSync(join(w.dir, 'up'));) { assert.ok(Date.now() < end); await sleep(50) }
  const running = JSON.parse(w.cli(['report', '--json']).stdout)
  assert.deepEqual([running.waited, running.had.by.map(x => x.who)], [[], ['claude/one']], 'still running: not stopped')
  if (process.platform === 'win32') cp.spawnSync('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true })
  else {
    // there the check has a group of its own: with only its launcher gone it goes on, and is rightly not counted as stopped
    const check = Number(fs.readFileSync(join(w.dir, 'pid'), 'utf8'))
    process.kill(-p.pid, 'SIGKILL')
    process.kill(check, 'SIGKILL')
    for (const end = Date.now() + 10_000; !doorway.programGone(check);) { assert.ok(Date.now() < end); await sleep(50) }
  }
  await new Promise(r => p.exitCode != null || p.signalCode ? r() : p.once('exit', r))
  await sleep(200)
  const seen = () => { const got = JSON.parse(w.cli(['report', '--json']).stdout); return [got.had.by.map(x => x.who), got.had.longest.map(x => x.stopped), got.waited.map(x => x.stopped)] }
  assert.deepEqual(seen(), [['claude/one'], [true], [1]])
  assert.match(w.cli(['report']).stdout, /stopped by force/)
  // its number given to another program since: the same answer
  const file = join(w.root, 'door.jsonl'), text = fs.readFileSync(file, 'utf8')
  fs.writeFileSync(file, text.replaceAll(`"pid":${p.pid}`, `"pid":${process.pid}`))
  assert.deepEqual(seen(), [['claude/one'], [true], [1]])
  fs.writeFileSync(file, text)
  // the next check clears the lock, and writes when the stopped one last showed a sign of life
  assert.equal(w.cli(['exec', 'claude/two — next', '--', 'node --version']).status, 0)
  assert.equal(w.lines('broke').length, 1)
  assert.equal(w.lines('broke')[0].pid, p.pid)
  assert.deepEqual(JSON.parse(w.cli(['report', '--json']).stdout).had.by.map(x => x.who).sort(), ['claude/one', 'claude/two'])
})
test('final 1.4: a stopped check is counted to its last sign of life, not to the next one', t => {
  const w = world(t), now = Date.now(), at = min => now - min * MINUTE
  write(w, { at: at(300), event: 'ask', id: 'a', pid: 1, kind: 'other', why: 'no-route', branch: 'claude/one', what: 'x' }, { at: at(290), event: 'got', id: 'a' },
    { at: at(60), event: 'broke', pid: 1, last: at(270) }, { at: at(60), event: 'ask', id: 'b', pid: 2, kind: 'other', why: 'no-route', branch: 'claude/two', what: 'y' }, { at: at(60), event: 'got', id: 'b' },
    { at: at(55), event: 'end', id: 'b', outcome: 'ran', waited: 0, ran: 5 * MINUTE, code: 0 })
  const got = JSON.parse(w.cli(['report', '--json']).stdout)
  assert.deepEqual(got.had.by.map(x => [x.who, x.min]), [['claude/one', 20], ['claude/two', 5]])
  assert.deepEqual(got.waited.map(x => [x.who, x.min, x.stopped]), [['claude/one', 10, 1]])
})
test('final 1.7: status says a hold whose run was killed is left over, not held', t => {
  const w = world(t)
  fs.mkdirSync(w.lock)
  fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/heavy — checks\nstarted: ${new Date(Date.now() - 25 * MINUTE).toISOString()}\nsession: h\nholder-pid: ${dead()}\nkind: x\n`)
  const out = w.cli(['status']).stdout
  assert.match(out, /claude\/heavy — checks.*ended without releasing it.*next check/s)
  assert.doesNotMatch(out, /held by/)
})
test('final 1.8: only what the door sent to GitHub counts as sent there', async t => {
  const w = world(t)
  // the way out it prints is the lock, not GitHub: a folder GitHub cannot take, no such file, a wrong reason
  const ask = join(w.dir, 'ask.mjs')
  fs.writeFileSync(ask, `import { requireExclusive } from ${JSON.stringify(new URL('./pc-places.mjs', import.meta.url).href)}\nrequireExclusive('node x.cjs', 'adapted probes')\n`)
  assert.equal(cp.spawnSync(process.execPath, [ask], { cwd: w.dir, env: process.env, windowsHide: true }).status, 1)
  await assert.rejects(startHeavy('unit files', createPC({ sample: async () => 0, log() {} }), { files: [] }), /no unit test file/)
  assert.equal(w.cli(['run', '--why', 'banana'], {}, PORT).status, 2)
  assert.deepEqual(w.lines('refused').map(x => x.way), [null, null, null])
  // a checkout GitHub can take, made here: where this one is not (a copy with no main) the gate set would really start
  const repo = join(w.dir, 'repo'), git = (...args) => assert.equal(cp.spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: repo, windowsHide: true }).status, 0, args.join(' '))
  fs.mkdirSync(join(repo, 'raptor-port/scripts/ci'), { recursive: true })
  fs.writeFileSync(join(repo, 'raptor-port/scripts/ci/tests-send.mjs'), '')
  git('init', '-q'); git('add', '-A'); git('commit', '-q', '-m', 'first'); git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  assert.equal(w.cli(['run'], {}, repo).status, 2)
  assert.equal(w.lines('refused').at(-1).way, 'run')
})

// ---- the read of the fixes (chat 551), each first shown failing ---------------------------------------------------------
const killed = (at, id, pid, branch, ask, got) => [{ at: at(ask), event: 'ask', id, pid, kind: 'other', why: 'no-route', branch, what: 'x' }, { at: at(got), event: 'got', id }]
test('last 1.2: a record nobody can read, or one that is busy, is said in the summary, with whom it turned away', t => {
  const w = world(t), now = Date.now()
  write(w, ...[1, 2, 3].flatMap(i => [{ at: now - i * MINUTE, event: 'ask', id: 'a' + i, pid: 1, kind: 'other', why: 'no-route', branch: 'claude/one', what: 'x' },
    { at: now - i * MINUTE, event: 'end', id: 'a' + i, outcome: i === 3 ? 'record-busy' : 'record-broken', waited: 0, ran: 0 }]))
  assert.match(w.cli(['report']).stdout, /claude\/one — could not start 3 times: the PC's record could not be read \(2\), was busy \(1\)/)
  // busy: the bookings are read as they stand
  w.book({ kind: 'walk live.mjs', started: now - 50 * MINUTE })
  fs.mkdirSync(join(w.root, 'writer'))
  fs.writeFileSync(join(w.root, 'writer', process.pid + '-x'), '')
  assert.match(w.cli(['report']).stdout, /still booked after 50 min: walk live\.mjs/)
  fs.rmSync(join(w.root, 'writer'), { recursive: true })
  for (const [name, text] of [['places.json', ''], ['ports/4600.json', '']]) {
    fs.mkdirSync(join(w.root, 'ports'), { recursive: true })
    const file = join(w.root, name), old = fs.existsSync(file) && fs.readFileSync(file)
    fs.writeFileSync(file, text)
    const r = w.cli(['report'])
    assert.match(r.stdout, RegExp('cannot be read[^\\n]*' + name.replace('.', '\\.')), name)
    assert.equal(JSON.parse(w.cli(['report', '--json']).stdout).unread.replaceAll('\\', '/').endsWith(name), true)
    old ? fs.writeFileSync(file, old) : fs.rmSync(file)
  }
})
test('last 1.3: a stopped check ends where the next hold began, whoever cleared its lock', t => {
  const w = world(t), now = Date.now(), at = min => now - min * MINUTE
  write(w, ...killed(at, 'a', 1, 'claude/one', 600, 600))
  // older code cleared it, and writes only the lock's own history
  fs.writeFileSync(join(w.dir, 'lock-history'), [[500, 99.9], [400, 100], [200, 30]].map(([ended, ms]) => JSON.stringify({ kind: 'e2e', ms: ms * MINUTE, ended: new Date(at(ended)).toISOString() })).join('\n') + '\n')
  const got = JSON.parse(w.cli(['report', '--json']).stdout)
  assert.ok(got.had.min <= 720, String(got.had.min))
  assert.deepEqual(got.had.by.find(x => x.who === 'claude/one')?.min, 0)
})
test('last 1.4: a stopped check is told from a program that has its number since', t => {
  const w = world(t), now = Date.now(), at = min => now - min * MINUTE, had = () => JSON.parse(w.cli(['report', '--json']).stdout).had.longest.map(x => [x.who, x.min, !!x.stopped])
  const hold = (started, beat) => {
    fs.mkdirSync(w.lock, { recursive: true })
    fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/x — y\nstarted: ${new Date(started).toISOString()}\nsession: h\nholder-pid: ${process.pid}\nkind: x\n`)
    fs.utimesSync(w.lock, new Date(beat), new Date(beat))
  }
  // its lock still there, its number a live program's: no sign of life for 100 minutes
  write(w, ...killed(at, 'a', process.pid, 'claude/one', 110, 110))
  hold(at(110), at(100))
  assert.deepEqual(had(), [['claude/one', 10, true]])
  assert.match(w.cli(['report']).stdout, /stopped by force; about this long/)
  // its lock cleared, and the next check has the same number and the PC
  write(w, ...killed(at, 'a', process.pid, 'claude/one', 110, 110), { at: at(60), event: 'broke', pid: process.pid, last: at(100) }, ...killed(at, 'b', process.pid, 'claude/two', 60, 60))
  hold(at(60), now)
  assert.deepEqual(had(), [['claude/two', 60, false], ['claude/one', 10, true]])
})
test('last 1.6: the hold\'s command keeps its values to itself in every form, and more shapes of a key', t => {
  const w = world(t)
  fs.mkdirSync(w.lock)
  fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/heavy — API_KEY=abc123 run\nstarted: ${new Date().toISOString()}\nsession: h\nholder-pid: ${process.ppid}\nkind: API_KEY=abc123 node x.mjs\n`)
  assert.doesNotMatch(w.cli(['status', '--json']).stdout, /abc123/)
  for (const text of ['curl -uuser:hunter2 x', 'run sk-ant-api03-hunter2', 'run glpat-hunter2', 'API_KEY=`cat hunter2` run', "${env:API_KEY} = 'hunter2'; run", 'x --auth hunter2'])
    assert.doesNotMatch(doorway.shown(text), /hunter2/, text)
  assert.match(doorway.shown('git log --author someone -u src/a.ts'), /someone -u src\/a\.ts/)
})

// ---- the read of the redesigned line (chat 558): "read <seat>.<finding>", each first shown failing --------------------------
const KEYS = [['curl', '--password', 'correct HIDEME'], ['npm', 'run', 'perf', '--', '--api-key', 'a HIDEME'], ['x', '--token=a HIDEME'], ['curl', '-u', 'me:a HIDEME'], ['curl', '-H', 'Authorization: token HIDEME'], ['env', 'API_TOKEN=a HIDEME', 'node', 'x'],
  ['env', 'PLAIN=a HIDEME', 'node', 'x'], ['x', '{"password":"a HIDEME"}'], ['x', '--pwd', 'HIDEME'], ['x', '--pat', 'HIDEME'], ['x', '--credential', 'HIDEME'], ['gh', 'secret', 'set', 'X', '--body', 'a HIDEME'],
  ['npm', 'config', 'set', '//r.example/:_authToken=HIDEME'], ['run', 'xoxb-1-HIDEME'], ['bash', '-c', 'A=1 curl --password "a HIDEME" x']]
test('read 1.1 and 1.4: a key is hidden to its word\'s end, in words and in a line, whoever writes it down', t => {
  const w = world(t), line = words => words.map(x => /[\s"]/.test(x) ? `"${x.replace(/"/g, '\\"')}"` : x).join(' ')
  for (const words of KEYS) for (const what of [words, line(words)]) if (!(typeof what === 'string' && /PLAIN/.test(what))) assert.doesNotMatch(doorway.shown(what), /HIDEME/, JSON.stringify(what))
  for (const text of ['A+=HIDEME run', 'Set-Item env:KEY HIDEME; run', '"--password=a HIDEME" x']) assert.doesNotMatch(doorway.shown(text), /HIDEME/, text)
  // what is no key stays readable
  for (const words of [['node', '--test', '--test-name-pattern', 'W1 a', 'scripts/a.test.mjs'], ['npx', 'vitest', 'run', 'src/path/pattern.test.ts', '--path', 'x'], ['bash', '-c', 'node --test a b']])
    assert.equal(doorway.shown(words), line(words))
  assert.match(doorway.shown(['bash', '-c', 'A=1 node --test a b']), /A=… node --test a b/)
  // the guard's own line, and the door's
  verdict({ tool_name: 'Bash', cwd: w.dir, tool_input: { command: 'node --test a.test.mjs b.test.mjs --password "correct HIDEME"' } }, { branch: () => 'claude/x', lock: () => null, note: x => doorway.note(w.root, x) })
  assert.equal(w.lines('refused').length, 1)
  assert.doesNotMatch(fs.readFileSync(join(w.root, 'door.jsonl'), 'utf8'), /HIDEME/)
})
test('read 1.6 and 1.7: no key reaches any file, by the command or by the words that describe it', t => {
  const w = world(t)
  const r = w.cli(['exec', 'claude/a — run API_KEY=HIDEME now', '--', 'node', '-e', `console.log(require('fs').readFileSync(process.env.RAPTOR_GATE_LOCK + '/owner.txt', 'utf8'))`, '--', '--token', 'a HIDEME'])
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /^claude\/a — run API_KEY=… now\r?\nstarted: [^]*kind: node -e/m)
  assert.doesNotMatch(r.stdout, /HIDEME/)
  const all = [join(w.dir, 'lock-history'), ...fs.readdirSync(w.root, { recursive: true }).map(f => join(w.root, f))].filter(f => fs.statSync(f).isFile())
  assert.ok(all.length >= 2)
  const named = w.cli(['exec', 'claude/a — b', '--kind', 'walk KEY=HIDEME', '--', 'node', '-e', '0'])
  assert.equal(named.status, 0, named.stderr)
  assert.match(fs.readFileSync(join(w.dir, 'lock-history'), 'utf8'), /walk KEY=…/)
  for (const f of all) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /HIDEME/, f)
})
test('again 1.1: words hide all that the same words hide as a line', () => {
  const line = words => words.map(x => /[\s"&|;<>]/.test(x) ? `"${x.replace(/"/g, '\\"')}"` : x).join(' ')
  for (const words of [...KEYS, ['curl', '--user=me:HIDEME', 'x'], ['curl', '-ume:HIDEME', 'x'], ['x', 'Authorization:', 'Bearer', 'HIDEME'], ['x', 'token:', 'HIDEME'], ['x', 'Bearer', 'HIDEME'],
    ['gh', 'secret', 'set', 'X', '--body=HIDEME'], ['x', '--user=me:a HIDEME'], ['x', '--env=API_KEY=a HIDEME'], ['--token', 'HIDEME'], ['x', '--db=A;Pwd=HIDEME'], ['env', 'NOTE=a b HIDEME', 'node', 'x']]) {
    assert.doesNotMatch(doorway.shown(words), /HIDEME/, JSON.stringify(words))
    if (!/HIDEME/.test(doorway.shown(line(words)))) assert.doesNotMatch(doorway.shown(words), /HIDEME/, 'as a line: ' + JSON.stringify(words))
  }
})
test('third 1.1: a key with a quote mark in it is hidden whole, as words, as a line, and read a second time', () => {
  const line = words => words.map(x => /[\s"'&|;<>]/.test(x) ? '"' + x.replace(/"/g, '\\"') + '"' : x).join(' ')
  for (const words of [['node', 'x.mjs', '--password', "it's-HIDEME"], ['node', 'x', "--token=it's-HIDEME"], ['env', "API_KEY=it's-HIDEME", 'node', 'x'], ['curl', '-u', 'me:a"HIDEME'], ['x', '--password', 'a HIDEME\\'], ['x', '--token=a" HIDEME'], ['env', 'NOTE=a" b HIDEME', 'node', 'x'],
    ['aws', 'x', '--secret-string', 'HIDEME'], ['x', '--token-value', 'HIDEME'], ['curl', '-H', 'X-Api-Key: two HIDEME'], ['env', 'A=' + 'a'.repeat(1955), 'node', 'x', '--password', 'aa HIDEME and more ' + 'b'.repeat(200)]]) {
    const once = doorway.masked(words)
    for (const got of [once, doorway.masked(line(words)), doorway.masked(once)]) assert.doesNotMatch(got, /HIDEME/, JSON.stringify(words))
    assert.equal(doorway.masked(once), once, 'read again, nothing changes')
  }
})
test('third 1.2: a quoted setting hides itself and not the command after it, in the record and in the history', t => {
  const w = world(t), T = 'node --test a.test.mjs b.test.mjs'
  for (const words of [['bash', '-c', 'echo "n=3"; ' + T], ['bash', '-c', 'export "K=v" && ' + T], ['cmd', '/c', 'set "K=v" && ' + T], ['bash', '-c', 'curl -H "Authorization: Bearer HIDEME" u && ' + T]])
    for (const got of [doorway.masked(words), doorway.masked(doorway.masked(words))]) { assert.ok(got.includes(T), got); assert.doesNotMatch(got, /HIDEME|K=v/, got) }
  const r = w.cli(['exec', 'claude/a — b', '--', 'bash', '-c', 'echo "n=3"; true ' + T])
  assert.equal(r.status, 0, r.stderr)
  for (const f of [join(w.dir, 'lock-history'), join(w.root, 'door.jsonl')]) assert.match(fs.readFileSync(f, 'utf8'), /node --test a\.test\.mjs b\.test\.mjs/, f)
})
test('third 1.4: a key in the body of a here-document is hidden too, and what stands around it stays', () => {
  const T = 'node --test a.test.mjs b.test.mjs'
  for (const text of ["python - <<'EOF'\nimport os\nAPI_KEY='it is HIDEME'\nprint(1)\nEOF\n" + T, 'cat > .env <<EOF\nTOKEN=HIDEME\nEOF\n' + T, "node - <<-'JS'\nconst password = \"a HIDEME\"\n// it's\n\tJS\n" + T])
    for (const what of [text, ['bash', '-c', text]]) {
      const got = doorway.masked(what)
      assert.doesNotMatch(got, /HIDEME/, got)
      assert.ok(got.includes(T), got)
      assert.doesNotMatch(doorway.masked(got), /HIDEME/, got)
    }
  // a quote left open in one line ends with that line; what $( … ) holds and the launcher's one quoted line are read too
  assert.match(doorway.masked("cat <<EOF\nsay it's\nKEY=HIDEME\nprint(1)\nEOF"), /print\(1\)/)
  for (const what of ['echo $(curl --token HIDEME) && ' + T, ['node', 'gatelock.mjs', 'exec', 'x', '--', 'node x --token HIDEME && ' + T]]) { assert.doesNotMatch(doorway.masked(what), /HIDEME/); assert.ok(doorway.masked(what).includes(T)) }
  // no key: a file after vitest's own -u. And what cannot be read at all is hidden whole, never thrown at the record
  assert.equal(doorway.masked(['vitest', '-u', 'D:/x/a.test.ts']), 'vitest -u D:/x/a.test.ts')
  assert.equal(doorway.masked([{ toString() { throw Error('no word') } }]), '…')
  // cut off inside the body, with no end to it
  assert.doesNotMatch(doorway.masked('cat <<EOF\nTOKEN=HIDEME and more'), /HIDEME/)
})
test('third 1.5: one very long word does not hold up the lock it is written into', () => {
  const long = Array.from({ length: 60_000 }, (_, i) => 'etaoinshrdlucmfw'[(i * 7 + (i >> 3)) % 16]).join(''), began = Date.now()
  assert.match(doorway.masked(['node', long, '--token', 'HIDEME']), /--token …$/)
  assert.ok(Date.now() - began < 1500, `${Date.now() - began} ms`)
})
test('third 1.3: words written as a line are read back as the same words', () => {
  const odd = ['a b', "it's", 'a"b', 'a\\', 'a\\"b', 'D:\\x y\\z', '$HOME x', 'a`b', '', '#x', 'a;b', '(x)', 'C:\\Users\\x']
  assert.deepEqual(doorway.parse(doorway.masked(odd), 'Bash').flatMap(s => s.w), odd)
})
test('again 1.3: a word after an ordinary flag stays readable, whatever letters the flag holds', () => {
  for (const words of [['npx', 'vitest', 'run', '--passWithNoTests', 'src/a.test.ts', 'src/b.test.ts'], ['x', '--keys', 'a.json'], ['x', '--bypass-lock', 'x'], ['x', '--keyboard', 'x']])
    assert.equal(doorway.shown(words), words.join(' '))
})
test('again 1.2: no key reaches a file as the branch of a check', async t => {
  const w = world(t)
  for (const who of ['run with API_KEY=HIDEME', 'API_KEY=HIDEME run — b']) assert.equal(w.cli(['exec', who, '--', 'node', '-e', `console.log(require('fs').readFileSync(process.env.RAPTOR_GATE_LOCK + '/owner.txt', 'utf8'))`]).stdout.includes('HIDEME'), false, who)
  // and while it waits in line
  doorway.leaveLine(w.root, doorway.joinLine(w.root, { branch: 'API_KEY=HIDEME run', session: 's', what: 'x' }), true)
  assert.match(w.cli(['status']).stdout, /in line — API_KEY=… run/)
  assert.equal(doorway.joinLine(w.root, { branch: 'claude/a', session: 's2', what: 'x' }).branch, 'claude/a')
  for (const f of [join(w.dir, 'lock-history'), ...fs.readdirSync(w.root, { recursive: true }).map(f => join(w.root, f))].filter(f => fs.statSync(f).isFile())) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /HIDEME/, f)
})
test('read 1.2: status never says free over a file nobody can read, and names it', t => {
  const w = world(t)
  for (const name of ['places.json', 'ports/4601.json', 'light/a.json']) for (const left of [false, true]) {
    const file = join(w.root, name)
    fs.mkdirSync(join(file, '..'), { recursive: true })
    fs.writeFileSync(file, '')
    if (left) { fs.mkdirSync(w.lock); fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/h — c\nstarted: ${new Date().toISOString()}\nsession: h\nholder-pid: ${dead()}\n`) }
    const r = w.cli(['status']), json = w.cli(['status', '--json'])
    assert.equal(r.status, 0, name + r.stderr)
    assert.doesNotMatch(r.stdout, /^free/m, name)
    assert.ok(r.stdout.includes(name) && /cannot tell what is running/.test(r.stdout), name + ': ' + r.stdout)
    assert.ok(JSON.parse(json.stdout).unread.replaceAll('\\', '/').endsWith(name), name)
    assert.match(w.cli(['report']).stdout, /The PC's record cannot be read/, name)
    fs.rmSync(file)
    fs.rmSync(w.lock, { recursive: true, force: true })
  }
  assert.match(w.cli(['status']).stdout, /^free/)
})
test('read 1.3: a check that hangs is not called stopped while it has the PC', async t => {
  const w = world(t), now = Date.now(), at = min => now - min * MINUTE
  const p = cp.spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { stdio: 'ignore', windowsHide: true })
  t.after(() => p.kill())
  write(w, ...killed(at, 'a', process.pid, 'claude/one', 300, 300))
  fs.mkdirSync(w.lock)
  fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/one — y\nstarted: ${new Date(at(300)).toISOString()}\nsession: h\nholder-pid: ${process.pid}\nkind: x\nchild-pid: starting\nchild-pid: ${p.pid}\n`)
  fs.utimesSync(w.lock, new Date(at(60)), new Date(at(60)))
  const text = w.cli(['report']).stdout
  assert.match(text, /5 h 0 min — claude\/one[^\n]*no sign of life since \d\d:\d\d, and it still has the PC/)
  assert.doesNotMatch(text, /stopped/)
})
test('read 1.5: a stopped check never counts past the next one, whoever has its number', t => {
  const w = world(t), now = Date.now(), at = min => now - min * MINUTE
  // a (cleared by older code, no line of it) and later b have one number; c, still waiting when it was stopped, has d's
  write(w, ...killed(at, 'a', 7, 'claude/one', 170, 170), ...killed(at, 'x', 8, 'claude/two', 169, 169), { at: at(120), event: 'end', id: 'x', outcome: 'ran', waited: 0, ran: 49 * MINUTE, code: 0 },
    ...killed(at, 'b', 7, 'claude/three', 60, 60), { at: at(50), event: 'broke', pid: 7, last: at(52) },
    { at: at(45), event: 'ask', id: 'c', pid: process.pid, kind: 'other', why: 'no-route', branch: 'claude/four', what: 'x' }, ...killed(at, 'd', process.pid, 'claude/five', 20, 20))
  fs.mkdirSync(w.lock)
  fs.writeFileSync(join(w.lock, 'owner.txt'), `claude/five — y\nstarted: ${new Date(at(20)).toISOString()}\nsession: h\nholder-pid: ${process.pid}\nkind: x\n`)
  const got = JSON.parse(w.cli(['report', '--json']).stdout), had = Object.fromEntries(got.had.by.map(x => [x.who, x.min]))
  assert.deepEqual(had, { 'claude/one': 1, 'claude/two': 49, 'claude/three': 8, 'claude/five': 20 })
  assert.equal(got.waited.find(x => x.who === 'claude/four')?.stopped, 1)
})

// ---- which tests ran, and whose ([SMALL-TESTS-TO-GITHUB] part 1, his D4851) --------------------------------------------------
const light = w => fs.readFileSync(join(w.root, 'light-history.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x))
const vitestOf = (path, config = {}) => ({ isRootProject: () => true, vitest: { filenamePattern: ['x'], config, globTestSpecifications: async () => [{ moduleId: path }] } })
test('names: a finished run says its file, its chat\'s session and whether it was a part of the file', async t => {
  const w = world(t)
  await (await setupUnits(vitestOf('D:/raptor-work/9/copy/raptor-port/src/ui/a.test.tsx'), w.pc()))()
  await (await setupUnits(vitestOf(join(PORT, 'src/b.test.ts'), { testNamePattern: /one/ }), w.pc()))()
  // a path that is not under src/ may hold anything: its name alone
  await (await setupUnits(vitestOf('C:/Users/Someone/private/c.test.ts'), w.pc()))()
  await (await startJob({ type: 'light', kind: 'build' }, w.pc())).finish()
  assert.deepEqual(light(w).map(x => [x.kind, x.file, x.session, x.branch, x.filtered]), [['unit file', 'src/ui/a.test.tsx', 'small', 'claude/small', undefined],
    ['unit file', 'src/b.test.ts', 'small', 'claude/small', true], ['unit file', 'c.test.ts', 'small', 'claude/small', undefined], ['build', undefined, 'small', 'claude/small', undefined]])
})
test('names: a wait, a dropped place, a run inside a hold and a refusal say the same', async t => {
  const w = world(t), file = 'src/ui/a.test.tsx', path = join(PORT, file)
  w.book(...Array.from({ length: 4 }, () => ({ type: 'light', kind: 'unit file' })))
  await assert.rejects(startJob({ type: 'light', kind: 'unit file', files: [path] }, w.pc({ waitMs: 200 })), /PC BUSY/)
  w.book({ type: 'light', kind: 'unit file', pid: dead(), file, session: 'other' })
  w.pc().snapshot(); w.advance(3 * MINUTE); w.pc().snapshot()
  w.book()
  const done = await startHeavy('other', w.pc(), { command: 'bash x.sh' })
  await setupUnits(vitestOf(path), w.pc())
  done(true)
  await assert.rejects(startHeavy('unit files', w.pc({ door: () => ({ run: false, text: 'no', code: 2, way: 'send' }) }), { files: [path], filtered: true }))
  assert.deepEqual(['waited', 'dropped', 'inside', 'refused'].map(e => { const [x] = w.lines(e); return [e, x?.file, x?.session, x?.filtered] }),
    [['waited', file, 'small', undefined], ['dropped', file, 'other', undefined], ['inside', file, 'me', undefined], ['refused', file, 'me', true]])
})
/* a day of small jobs: old lines with no names, a chat's own, and its helper's copy, whose branch is "master" */
function smallDay(w) {
  const now = Date.now(), at = min => now - min * MINUTE
  const ran = (min, ms, more = {}) => ({ kind: 'unit file', started: at(min), ended: at(min) + ms, ms, passed: true, ...more })
  fs.writeFileSync(join(w.root, 'light-history.jsonl'), [ran(100, 4 * MINUTE), ran(2000, 9 * MINUTE, { file: 'src/yesterday.test.ts', session: 's1', branch: 'claude/one' }),
    ran(90, 5 * MINUTE, { file: 'src/slow.test.ts', session: 's1', branch: 'claude/one' }), ran(80, 5 * MINUTE, { file: 'src/slow.test.ts', session: 's1', branch: 'master', why: 'no-result' }),
    ran(70, MINUTE, { file: 'src/quick.test.ts', session: 's2', branch: 'claude/two' }), { ...ran(60, 2 * MINUTE, { session: 's2', branch: 'master' }), kind: 'build' },
    ran(50, MINUTE, { file: 'src/quick.test.ts', session: 's3', branch: 'master' })].map(x => JSON.stringify(x)).join('\n') + '\n{"half\n')
  fs.writeFileSync(join(w.root, 'door.jsonl'), [
    { at: at(120), event: 'ask', id: 'a', kind: 'other', why: 'no-route', branch: 'claude/one', session: 's1', chat: '701' }, { at: at(119), event: 'end', id: 'a', outcome: 'ran', waited: 0, ran: MINUTE },
    { at: at(75), event: 'waited', type: 'light', kind: 'unit file', ms: 3 * MINUTE, outcome: 'granted', branch: 'master', session: 's1' },
    { at: at(40), event: 'refused', by: 'door', kind: 'slow unit file', way: 'send', branch: 'master', session: 's1', file: 'src/slow.test.ts' },
    { at: at(30), event: 'sent', files: 3, chat: '701', verdict: 'PASSED', seconds: 80, session: 's1' }, { at: at(20), event: 'sent', files: 1, chat: '702', verdict: 'NO RESULT', seconds: 300, session: 's2', left: 'yes' },
    { at: at(10), event: 'sent', files: 1, chat: '702', verdict: 'FAILED', seconds: 100, session: 's2' }].map(x => JSON.stringify(x)).join('\n') + '\n')
}
test('names: the summary counts single runs by chat, a helper\'s copy under its chat, old lines read beside new', t => {
  const w = world(t)
  smallDay(w)
  const r = w.cli(['report', '--json']), got = JSON.parse(r.stdout)
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(got.single.by, [{ who: 'chat 701 (claude/one)', runs: 2, min: 10 }, { who: 'not written', runs: 1, min: 4 }, { who: 'chat 702 (claude/two)', runs: 1, min: 1 }, { who: 'a copy nobody can name', runs: 1, min: 1 }])
  assert.deepEqual(got.single.files, [{ file: 'src/slow.test.ts', runs: 2, min: 10 }, { file: 'src/quick.test.ts', runs: 2, min: 2 }])
  assert.deepEqual(got.single.here, { 'no-result': 1 })
  assert.deepEqual(got.slow, { 'src/slow.test.ts': 1 })
  assert.deepEqual(got.sends, { n: 3, files: 5, seconds: 100, by: { PASSED: 1, 'NO RESULT': 1, FAILED: 1 }, unsent: {}, unknown: {} })
  assert.deepEqual(got.waited.map(x => [x.who, x.small]), [['chat 701 (claude/one)', 3]], 'a helper\'s wait is its chat\'s too')
})
test('trial VII: an older line that says it was pushed is a send, one that says it was not proves nothing', t => {
  const w = world(t), line = more => JSON.stringify({ at: Date.now() - MINUTE, event: 'sent', files: 1, chat: '9', seconds: 10, verdict: 'NO RESULT', ...more })
  fs.writeFileSync(join(w.root, 'door.jsonl'), [line({ pushed: true }), line({ pushed: false }), line({ pushed: true, left: 'no' })].join('\n') + '\n')
  const got = JSON.parse(w.cli(['report', '--json']).stdout); assert.deepEqual([got.sends.by, got.sends.unsent, got.sends.unknown], [{ 'NO RESULT': 1 }, { 'NO RESULT': 1 }, { 'NO RESULT': 1 }])
})
test('reads 6 and 9: a number given on "master" is not every copy\'s; what was never pushed is no send', t => {
  const w = world(t), at = Date.now() - MINUTE
  fs.writeFileSync(join(w.root, 'light-history.jsonl'), JSON.stringify({ kind: 'unit file', started: at - 1000, ended: at, ms: MINUTE, passed: true, session: 's9', branch: 'master' }) + '\n')
  fs.writeFileSync(join(w.root, 'door.jsonl'), [{ event: 'ask', id: 'a', kind: 'other', branch: 'master', session: 's1', chat: '701' }, { event: 'sent', files: 2, chat: '701', verdict: 'PASSED', seconds: 80, left: 'yes' },
    { event: 'sent', files: 1, chat: '701', verdict: 'WRONG COMMAND', seconds: 1, left: 'no' }, { event: 'sent', files: 1, chat: '701', verdict: 'NO RESULT', seconds: 300, left: 'no' }].map(x => JSON.stringify({ at, ...x })).join('\n') + '\n')
  const got = JSON.parse(w.cli(['report', '--json']).stdout)
  assert.deepEqual(got.single.by.map(x => x.who), ['a copy nobody can name'])
  assert.deepEqual(got.sends, { n: 1, files: 2, seconds: 80, by: { PASSED: 1 }, unsent: { 'WRONG COMMAND': 1, 'NO RESULT': 1 }, unknown: {} })
  assert.match(w.cli(['report']).stdout, /Never left the PC: WRONG COMMAND \(1\), NO RESULT \(1\)/)
})
test('redesign 5b and 4: a line of older code is read by its verdict, "not known" is said as that, and "09" is chat 9', t => {
  const w = world(t), at = Date.now() - MINUTE, line = more => JSON.stringify({ at, event: 'sent', files: 1, chat: '9', seconds: 10, ...more })
  fs.writeFileSync(join(w.root, 'door.jsonl'), [line({ verdict: 'PASSED' }), line({ verdict: 'WRONG COMMAND' }), line({ verdict: 'NO RESULT' }), line({ verdict: 'NO RESULT', left: 'unknown' }),
    JSON.stringify({ at, event: 'waited', type: 'light', kind: 'unit file', ms: MINUTE, outcome: 'granted', branch: 'claude/a', session: 'a', chat: '09' }), JSON.stringify({ at, event: 'waited', type: 'light', kind: 'unit file', ms: MINUTE, outcome: 'granted', branch: 'claude/a', session: 'a', chat: '9' })].join('\n') + '\n')
  const got = JSON.parse(w.cli(['report', '--json']).stdout), said = w.cli(['report']).stdout
  assert.deepEqual([got.sends.by, got.sends.unsent, got.sends.unknown], [{ PASSED: 1 }, { 'WRONG COMMAND': 1 }, { 'NO RESULT': 2 }])
  assert.match(said, /Never left the PC: WRONG COMMAND \(1\)$/m); assert.match(said, /Not known whether it left the PC, so it may be public: NO RESULT \(2\)/)
  assert.deepEqual(got.waited.map(x => x.who), ['chat 9 (claude/a)'])
})
test('names: the same in plain words, and nothing said of a record without them', t => {
  const w = world(t)
  assert.doesNotMatch(w.cli(['report']).stdout, /One test file|Sent to GitHub/)
  smallDay(w)
  const said = w.cli(['report']).stdout
  assert.match(said, /One test file at a time: 5 runs, 16 min added up/)
  assert.match(said, /10 min — chat 701 \(claude\/one\), 2 runs/)
  assert.match(said, /10 min — src\/slow\.test\.ts, 2 runs/)
  assert.match(said, /Run here all the same, with a word for it: no-result \(1\)/)
  assert.match(said, /Slow test files refused here: src\/slow\.test\.ts \(1\)/)
  assert.match(said, /Sent to GitHub: 3 sends, 5 files, half of them back within 100 s — PASSED 1, NO RESULT 1, FAILED 1/)
  assert.doesNotMatch(said, /undefined|NaN|\[object/)
})
