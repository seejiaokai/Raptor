// Waiting for the PC ([PC-DOOR] step 3, his D4430): five minutes at most, a line that holds nothing, a place kept.
// Every test uses a disposable lock and record; none opens a browser. Times are shortened through each call's own figures.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { status, take, tryTake, releaseIfMine } from './gatelock.mjs'
import { createPC, startJob, tryWriter } from './pc-places.mjs'
import * as doorway from './pc-door.mjs'

const { joinLine, readLine, isWaiting } = doorway
const PORT = resolve(fileURLToPath(new URL('../', import.meta.url)))
const here = name => pathToFileURL(join(PORT, 'scripts', name)).href
const MINUTE = 60_000
const sleep = ms => new Promise(r => setTimeout(r, ms))
const until = async (what, ms = 8000) => { for (const end = Date.now() + ms; !what();) { assert.ok(Date.now() < end, 'did not happen: ' + what); await sleep(10) } }

function world(t, extra = {}) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-line-')), old = process.env
  const lock = join(dir, 'lock'), root = join(dir, 'record')
  process.env = { ...old, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root, RAPTOR_GATE_HISTORY: join(dir, 'lock-history'), ...extra }
  for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'WALK_BROWSERS']) if (!(k in extra)) delete process.env[k]
  t.after(() => { process.env = old; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }) })
  fs.mkdirSync(root)
  const said = []
  const pc = (more = {}) => createPC({ lock, root, sample: async () => 0, busy: async () => false, log: m => said.push(m), branch: 'claude/small', session: 'small', ...more })
  const ask = (name, more = {}) => take(name + ' — checks', { lock, holderPid: process.pid, log: m => said.push(m), everyMs: 20, kind: 'x', what: 'npm run x', session: name, pc: pc(), waitMs: 4000, ...more })
  // bookings as the record holds them
  const book = (...tickets) => fs.writeFileSync(join(root, 'places.json'), JSON.stringify({ tickets: tickets.map((b, i) => ({ id: 'b' + i, branch: 'claude/walker', session: 's', kind: 'walk a.mjs',
    type: 'walk', places: b.type === 'light' ? 0 : 1, numbers: b.type === 'light' ? [] : [i + 1], started: Date.now(), last: Date.now(), pid: process.pid, ...b })) }))
  const history = (file, kind, ms) => fs.writeFileSync(file, JSON.stringify({ kind, ms, passed: true }) + '\n')
  return { dir, lock, root, said, pc, ask, book, history }
}
const dead = () => { const r = cp.spawnSync(process.execPath, ['-e', '']); assert.equal(r.status, 0); return r.pid }
const free = lock => releaseIfMine(lock)
/* the promise's end, whichever it is, without an unhandled rejection meanwhile */
const settled = p => { const s = { done: false }; s.end = p.then(v => { s.done = true; s.value = v }, e => { s.done = true; s.error = e }); return s }

test('W2 W3 a heavy ask beside a booked walk holds nothing: no lock ever appears, small jobs wait only while it does', async t => {
  const w = world(t)
  w.book({ started: Date.now() - 3 * MINUTE })
  let seen = false
  const look = setInterval(() => { seen ||= fs.existsSync(w.lock) }, 5)
  const heavy = settled(w.ask('claude/heavy', { waitMs: 2500 }))
  await until(() => readLine(w.root)[0]?.walk)
  const small = settled(w.pc().book({ type: 'light', kind: 'build' }))
  await sleep(1200)
  assert.equal(small.done, false, 'D4186: a small job waits while a check waits for a walk')
  await heavy.end
  const left = Date.now()
  clearInterval(look)
  assert.equal(heavy.error?.busy, true, String(heavy.error))
  assert.match(heavy.error.message, /^PC BUSY — NOT RUN: waited .*claude\/walker.*walk a\.mjs/)
  assert.equal(seen, false, 'the lock folder appeared')
  await small.end
  assert.equal(small.value?.answer, 'GRANTED', String(small.error))
  assert.ok(Date.now() - left < 2000)
})

test('W5 a place is kept across a give-up: asked again, it stands ahead of a later ask', async t => {
  const w = world(t), order = []
  w.book({})
  await assert.rejects(w.ask('claude/a', { waitMs: 300 }), /PC BUSY/)
  const b = settled(w.ask('claude/b').then(() => { order.push('b'); free(w.lock) }))
  await until(() => readLine(w.root).filter(e => isWaiting(e)).length === 1)
  const a = settled(w.ask('claude/a').then(() => { order.push('a'); free(w.lock) }))
  await until(() => readLine(w.root).filter(e => isWaiting(e)).length === 2)
  assert.equal(readLine(w.root)[0].asks, 2)
  w.book()
  await a.end; await b.end
  assert.deepEqual(order, ['a', 'b'], String(a.error ?? b.error))
  assert.deepEqual(readLine(w.root), [], 'a place is given up once the check has the PC')
})

test('W5 another command, or another chat, does not take up a place; two helpers asking at once keep two', async t => {
  const w = world(t), who = (branch, session, what) => ({ branch, session, what })
  const first = joinLine(w.root, who('claude/a', 'one', 'npm run x'))
  const second = joinLine(w.root, who('claude/a', 'one', 'npm run x'))
  assert.notEqual(first.id, second.id)
  assert.equal(readLine(w.root).length, 2, 'the first is still waiting')
  doorway.leaveLine(w.root, first, true)
  doorway.leaveLine(w.root, second, true)
  for (const other of [who('claude/a', 'one', 'npm run y'), who('claude/a', 'two', 'npm run x'), who('claude/b', 'unknown', 'npm run x')]) assert.equal(joinLine(w.root, other).asks, 1)
  const back = joinLine(w.root, who('claude/a', 'unknown', 'npm run x'))
  assert.equal(back.asks, 2, 'its branch, where the session is not known')
  assert.equal(back.first, first.first)
})

test('W2 W5 a place left 15 minutes ago is cleared; a line that cannot be read counts as nobody', async t => {
  const w = world(t), e = joinLine(w.root, { branch: 'b', session: 's', what: 'x' })
  assert.equal(readLine(w.root, Date.now() + 15 * MINUTE).length, 0)
  assert.equal(fs.existsSync(join(w.root, 'line', e.id + '.json')), false)
  fs.rmSync(join(w.root, 'line'), { recursive: true })
  fs.writeFileSync(join(w.root, 'line'), 'not a folder')
  assert.deepEqual(readLine(w.root), [])
  assert.equal(await w.ask('claude/a'), true, 'the lock still decides')
  free(w.lock)
})

test('W2 W4 an ask that is away, or whose program is gone, blocks nobody', async t => {
  const w = world(t), job = { type: 'walk', kind: 'walk b.mjs', places: 1 }
  const e = joinLine(w.root, { branch: 'claude/heavy', session: 'h', what: 'x' })
  assert.equal((await w.pc().request(job)).answer, 'WAIT', 'one waiting now holds a new walk back')
  doorway.leaveLine(w.root, e, true)
  assert.equal((await w.pc().request(job)).answer, 'GRANTED', 'away')
  w.book()
  fs.writeFileSync(join(w.root, 'line', e.id + '.json'), JSON.stringify({ ...e, touched: Date.now(), away: false, walk: true, pid: dead() }))
  assert.equal((await w.pc().request(job)).answer, 'GRANTED', 'killed a moment ago')
  assert.equal(await w.ask('claude/late', { pc: { drain: async () => {} } }), true, 'nor another check')
  free(w.lock)
})

test('W4 while the first in line waits for a check, small jobs go and walks wait; while it waits for a walk, both wait', async t => {
  const w = world(t), e = joinLine(w.root, { branch: 'claude/heavy', session: 'h', what: 'x' })
  const answers = async () => { const out = []; for (const job of [{ type: 'light', kind: 'build' }, { type: 'walk', places: 1 }, { type: 'browser', places: 1 }]) out.push((await w.pc().request(job)).answer); return out.join(' ') }
  assert.equal(await answers(), 'GRANTED WAIT WAIT')
  doorway.touchLine(w.root, Object.assign(e, { walk: true }))
  assert.equal(await answers(), 'WAIT WAIT WAIT')
})

test('W3 two checks asked back to back let a waiting small job in between them', async t => {
  const w = world(t), order = []
  assert.ok(tryTake('claude/first — checks', w.lock, process.pid, 'k', 'f', false, 'no-route'))
  const heavy = settled(w.ask('claude/second', { waitMs: 15_000 }).then(() => { order.push('second'); free(w.lock) }))
  const small = settled(w.pc().book({ type: 'light', kind: 'build' }))
  await until(() => readLine(w.root).length === 1)
  await sleep(300)
  free(w.lock)
  await small.end
  order.push('small')
  assert.equal(small.value?.answer, 'GRANTED', String(small.error))
  assert.equal(fs.existsSync(w.lock) && !/waiting: drain/.test(status(w.lock)?.owner ?? ''), false)
  await w.pc().close(small.value.id)
  await heavy.end
  assert.deepEqual(order, ['small', 'second'], String(heavy.error))
})

test('W3 a small job whose program has ended: the lock is not taken until its place is back', async t => {
  const w = world(t)
  w.book({ type: 'light', kind: 'build', pid: dead(), last: Date.now() - 15 * MINUTE + 1200 })
  const began = Date.now(), heavy = settled(w.ask('claude/heavy'))
  await sleep(600)
  assert.equal(fs.existsSync(w.lock), false, 'the PC was closed for a place nobody can give back')
  await heavy.end
  assert.equal(heavy.value, true, String(heavy.error))
  assert.ok(Date.now() - began >= 1100)
  free(w.lock)
})

test('W3 the last seconds of a wait never close the PC for a small job, but take a PC with nothing on it', async t => {
  const w = world(t)
  w.book({}, { type: 'light', kind: 'build' })
  const heavy = settled(w.ask('claude/heavy', { waitMs: 1500 }))
  await sleep(1390)
  w.book({ type: 'light', kind: 'build' })
  await heavy.end
  assert.equal(heavy.error?.busy, true)
  assert.equal(fs.existsSync(w.lock), false)
  w.book()
  assert.equal(await w.ask('claude/heavy', { waitMs: 50 }), true)
  free(w.lock)
})

test('W1 every wait ends at its limit with the same first words, and says where to go', async t => {
  const w = world(t)
  assert.ok(tryTake('claude/other — e2e', w.lock, process.pid, 'k', 'o', false, 'no-route'))
  const pc = w.pc({ waitMs: 700 })
  const words = async (job, re) => {
    const began = Date.now(), e = await pc.book(job).then(() => assert.fail('booked'), e => e)
    assert.equal(e.busy, true, String(e))
    assert.equal(e.code, 'INVALID_BOOKING')
    assert.ok(Date.now() - began < 5000)
    assert.match(e.message, /^PC BUSY — NOT RUN: waited .* for claude\/other — e2e \(/)
    assert.match(e.message, re)
    assert.match(e.message, /Do not loop or poll: every ask waits by itself\.$/)
  }
  await words({ type: 'light', kind: 'build' }, /Ask again in about \d+ min, in the background/)
  await words({ type: 'walk', kind: 'walk a.mjs', places: 1 }, /cloud.*cloud-walks-how-to\.md[^]*walk-send\.mjs/)
  await words({ type: 'browser', kind: 'browser test', places: 1 }, /Ask again in about \d+ min/)
  const e = await w.ask('claude/heavy', { waitMs: 300 }).then(() => assert.fail('taken'), e => e)
  assert.match(e.message, /^PC BUSY — NOT RUN: waited .* for claude\/other — e2e \([^]*Your place in line is kept for 15 minutes[^]*same command[^]*Do not loop or poll/)
  for (let i = 0; i < 2; i++) await w.ask('claude/heavy', { waitMs: 60 }).catch(x => { e.last = x.message })
  assert.match(e.last, /Name it under Not checked in your closing report/, 'the third time')
  assert.match(w.said.join('\n'), /WAIT — .*claude\/other — e2e.*up to 5 minutes\. In the foreground\? Stop it and start it in the background/)
})

test('W1 a holder on older code, and a booking over half an hour old, are named', async t => {
  const w = world(t)
  assert.ok(tryTake('claude/old — e2e', w.lock, process.pid))
  await assert.rejects(w.ask('claude/heavy', { waitMs: 60 }), /It runs older code: ask its chat to bring main in/)
  free(w.lock)
  w.history(join(w.root, 'history.jsonl'), 'walk a.mjs', 31 * MINUTE)
  w.book({ started: Date.now() - 31 * MINUTE - 5000 })
  await assert.rejects(w.ask('claude/heavy', { waitMs: 60 }), /It may be stuck: tell its chat/)
})

test('W1 time on a busy record is not counted against the wait', async t => {
  const w = world(t), release = tryWriter(w.root, 'writer')
  assert.ok(release)
  setTimeout(release, 2500)
  const began = Date.now(), ticket = await w.pc({ waitMs: 400 }).book({ type: 'walk', kind: 'walk a.mjs', places: 1 })
  assert.equal(ticket.answer, 'GRANTED')
  assert.ok(Date.now() - began >= 2400)
})

test('W6 a wait that cannot succeed ends at once, and says when the PC is free', async t => {
  const w = world(t), quick = async (more, re) => {
    const began = Date.now(), e = await w.ask('claude/heavy', { waitMs: 5 * MINUTE, ...more }).then(() => assert.fail('taken'), e => e)
    assert.ok(Date.now() - began < 1500, 'it waited')
    assert.match(e.message, /^PC BUSY — NOT RUN: /)
    assert.match(e.message, re)
  }
  assert.ok(tryTake('claude/other — e2e', w.lock, process.pid, 'long', 'o', false, 'no-route'))
  w.history(process.env.RAPTOR_GATE_HISTORY, 'long', 12 * MINUTE)
  await quick({}, /will not be free within 5 minutes, held by claude\/other — e2e[^]*free in about 12 min[^]*ask again with the same command in about 12 min/)
  await assert.rejects(w.pc().book({ type: 'light', kind: 'build' }), /will not be free within 5 minutes[^]*free in about 12 min/)
  free(w.lock)
  w.book({ kind: 'walk long.mjs' })
  w.history(join(w.root, 'history.jsonl'), 'walk long.mjs', 9 * MINUTE)
  await quick({}, /free in about 9 min/)
  w.book({ kind: 'walk new.mjs', started: Date.now() - 6 * MINUTE })
  await quick({}, /finish time unknown/)
  w.book({ type: 'light', kind: 'build', pid: dead() })
  await quick({}, /its program has ended[^]*free in about 15 min/)
  assert.equal(fs.existsSync(w.lock), false)
})

test('W7 a build that gives up is an error in each of its three places, never a build run uncounted', async t => {
  const w = world(t, { PC_WAIT_MS: '600' })
  assert.ok(tryTake('claude/other — e2e', w.lock, process.pid, 'k', 'o', false, 'no-route'))
  await assert.rejects(startJob({ type: 'light', kind: 'build' }, w.pc({ waitMs: 200 })), /PC BUSY/)
  const cli = join(w.dir, 'npm/bin/npm-cli.js')
  fs.mkdirSync(join(cli, '..'), { recursive: true })
  fs.writeFileSync(cli, 'console.log("npm ran")')
  const run = args => new Promise(res => { let all = ''; const p = cp.spawn(process.execPath, args, { cwd: PORT, env: process.env, windowsHide: true })
    p.stdout.on('data', d => { all += d }); p.stderr.on('data', d => { all += d }); p.on('close', code => res({ code, all })) })
  const [npm, vite, pc] = await Promise.all([run(['--import', here('pc-browser.mjs'), cli, 'run', 'build']),
    run([join(PORT, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', join(w.dir, 'dist')]), run([join(PORT, 'scripts/pc-places.mjs'), 'build'])])
  for (const [name, r] of Object.entries({ npm, vite, pc })) {
    assert.notEqual(r.code, 0, name + ': ' + r.all)
    assert.match(r.all, /PC BUSY — NOT RUN/, name)
    assert.doesNotMatch(r.all, /uncounted|npm ran|[1-9]\d* modules transformed|\n\s+at Object\.book/, name)
  }
  assert.equal(pc.code, 75)
})

test('W1 exec and a real test runner give up with 75 and the first words', async t => {
  const w = world(t, { PC_WAIT_MS: '600' })
  assert.ok(tryTake('claude/other — e2e', w.lock, process.pid, 'k', 'o', false, 'no-route'))
  const run = args => new Promise(res => { let out = '', err = ''; const p = cp.spawn(process.execPath, args, { cwd: PORT, env: process.env, windowsHide: true })
    p.stdout.on('data', d => { out += d }); p.stderr.on('data', d => { err += d }); p.on('close', code => res({ code, out, err })) })
  const [exec, unit] = await Promise.all([run([join(PORT, 'scripts/gatelock.mjs'), 'exec', 'claude/x — y', '--', process.execPath, '-e', '0']),
    run([join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', 'src/engine/elogwho.test.ts'])])
  for (const r of [exec, unit]) {
    assert.equal(r.code, 75, r.out + r.err)
    assert.match(r.err, /^PC BUSY — NOT RUN/m)
  }
  assert.doesNotMatch(unit.out + unit.err, /No test files found|\n\s+at /)
  assert.match(unit.err, /One unit test file can also go to GitHub/)
})

test('the merge lock keeps its own wait', async t => {
  const w = world(t), merge = join(w.dir, '.raptor-merge-lock')
  assert.ok(tryTake('claude/a — merge', merge))
  const took = settled(take('claude/b — merge', { lock: merge, everyMs: 20, waitMs: 50, log() {} }))
  await sleep(400)
  assert.equal(took.done, false)
  fs.rmSync(merge, { recursive: true })
  await took.end
  assert.equal(took.value, true)
})
