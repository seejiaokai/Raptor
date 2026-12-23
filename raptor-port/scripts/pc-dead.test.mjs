// Dead and stuck places ([PC-DOOR] step 4, his D4430): a stopped walk's or test's place comes back in a minute or two, a
// browser never opens after its test has given up, a close that never returns ends the walk, nothing holds a place past 45
// minutes. Every test uses a disposable lock and record; none opens a browser (the launches are a stand-in Playwright's).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { connect } from 'node:net'
import { once, EventEmitter } from 'node:events'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { releaseIfMine, take } from './gatelock.mjs'
import { bookWalk, createPC, startJob } from './pc-places.mjs'
import { givePort, livePorts } from './pc-record.mjs'

const PORT = resolve(fileURLToPath(new URL('../', import.meta.url)))
const here = name => pathToFileURL(join(PORT, 'scripts', name)).href
const SECOND = 1000, MINUTE = 60_000
const sleep = ms => new Promise(r => setTimeout(r, ms))
const until = async (what, ms = 15_000) => { for (const end = Date.now() + ms; !what();) { assert.ok(Date.now() < end, 'did not happen: ' + what); await sleep(20) } }
const dead = () => { const r = cp.spawnSync(process.execPath, ['-e', '']); assert.equal(r.status, 0); return r.pid }

function world(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-dead-')), old = process.env
  const lock = join(dir, 'lock'), root = join(dir, 'record'), file = join(root, 'places.json')
  process.env = { ...old, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root, RAPTOR_GATE_HISTORY: join(dir, 'lock-history') }
  for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'RAPTOR_WALK_PREVIEW', 'WALK_BROWSERS', 'WALK_PORT', 'PC_WAIT_MS', 'CLAUDE_CODE_REMOTE', 'NODE_OPTIONS', 'NODE_TEST_CONTEXT']) delete process.env[k]
  const listeners = new Set(process.listeners('exit')), pcs = []
  t.after(async () => {
    for (const pc of pcs) await pc.endWalk?.()
    for (const fn of process.listeners('exit')) if (!listeners.has(fn) && fn.name === 'recordPassedWalk') process.off('exit', fn)
    process.env = old
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  })
  fs.mkdirSync(root)
  let ahead = 0
  const said = []
  const pc = (more = {}) => { const made = createPC({ lock, root, now: () => Date.now() + ahead, sample: async () => 0, busy: async () => false, log: m => said.push(m), branch: 'claude/small', session: 'small', ...more }); pcs.push(made); return made }
  // bookings as the record holds them
  const book = (...tickets) => fs.writeFileSync(file, JSON.stringify({ tickets: tickets.map((b, i) => ({ id: 'b' + i, branch: 'claude/walker', session: 's', kind: 'walk a.mjs', v: 2,
    type: 'walk', places: b.type === 'light' ? 0 : 1, numbers: b.type === 'light' ? [] : [i + 1], started: Date.now(), last: Date.now(), pid: process.pid, ...b })) }))
  const held = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).tickets : []
  const history = () => fs.existsSync(join(root, 'history.jsonl')) ? fs.readFileSync(join(root, 'history.jsonl'), 'utf8').trim().split('\n').length : 0
  return { dir, lock, root, file, said, pc, book, held, history, advance: ms => { ahead += ms } }
}

// ---- D1: a place whose program has ended --------------------------------------------------------------------------------
for (const [name, ticket, figure] of [
  ['a walk', {}, 60],
  ['one browser test file', { type: 'browser', kind: 'browser board.spec.ts' }, 120],
  ['one unit test file', { type: 'light', kind: 'unit file' }, 120],
]) test(`D1 ${name} whose program has ended gives its place back ${figure} seconds after it is first seen gone`, t => {
  const w = world(t), pc = w.pc()
  w.book({ ...ticket, pid: dead() })
  pc.snapshot()
  assert.ok(Number.isFinite(w.held()[0].deadAt), 'the end is not written on the booking')
  w.advance((figure - 1) * SECOND)
  pc.snapshot()
  assert.equal(w.held().length, 1, 'given back too early')
  w.advance(2 * SECOND)
  const now = pc.snapshot()
  assert.equal(w.held().length, 0, 'still booked')
  assert.equal(now.free, 12)
  assert.equal(now.light.length, 0)
})

for (const [name, ticket] of [
  ['one written by older code', { v: undefined }],
  ['a build', { type: 'light', kind: 'build' }],
  ['an install', { type: 'light', kind: 'install' }],
  ['a walk with a helper program', { children: true }],
]) test(`D1 kept its 15 minutes: ${name} whose owner has ended`, t => {
  const w = world(t), pc = w.pc()
  w.book({ ...ticket, pid: dead() })
  pc.snapshot()
  w.advance(14 * MINUTE)
  pc.snapshot()
  assert.equal(w.held().length, 1)
  assert.equal(w.held()[0].deadAt, undefined)
  w.advance(2 * MINUTE)
  pc.snapshot()
  assert.equal(w.held().length, 0)
})

test('D1 a program that still runs keeps its place, and a number used again after the end was seen does not bring it back', t => {
  const w = world(t), pc = w.pc()
  w.book({}, { pid: dead() })
  pc.snapshot()
  // the dead one's number, taken by a program that runs
  fs.writeFileSync(w.file, JSON.stringify({ tickets: w.held().map(b => ({ ...b, pid: process.pid })) }))
  w.advance(61 * SECOND)
  pc.snapshot()
  assert.deepEqual(w.held().map(b => b.id), ['b0'])
})

test('D1 a real booking: the walk and its preview port both come back', async t => {
  const w = world(t), pc = w.pc()
  const b = await pc.request({ type: 'walk' })
  assert.equal(b.answer, 'GRANTED')
  assert.equal(livePorts(w.root).length, 1)
  fs.writeFileSync(w.file, JSON.stringify({ tickets: [{ ...w.held()[0], pid: dead() }] }))
  pc.snapshot()
  w.advance(61 * SECOND)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(livePorts(w.root).length, 0)
})

test('D1 a waiting check sees a dead walk as ended, with the moment it frees, and marks it itself', async t => {
  const w = world(t), pc = w.pc()
  w.book({ pid: dead(), started: Date.now() - 10 * MINUTE })       // no known length, over 5 minutes old: "stuck" while it lives
  const seen = await pc.peek()
  assert.equal(seen.walk, undefined)
  assert.equal(seen.ended?.ended, true)
  assert.ok(seen.ended.freeIn > 55 * SECOND && seen.ended.freeIn <= 60 * SECOND, 'frees in ' + seen.ended.freeIn)
  assert.ok(w.held()[0].deadAt, 'only the waiting check looks: it must write the end down')
  w.advance(61 * SECOND)
  const after = await pc.peek()
  assert.deepEqual([after.walk, after.ended], [undefined, undefined])
  assert.equal(w.held().length, 0)
})

test('D1 a check waiting behind a dead walk gets the PC as its minute ends', async t => {
  const w = world(t)
  w.book({ pid: dead(), started: Date.now() - 10 * MINUTE, deadAt: Date.now() - 58 * SECOND })
  const began = Date.now()
  await take('claude/heavy — checks', { lock: w.lock, holderPid: process.pid, log: m => w.said.push(m), everyMs: 50, kind: 'x', what: 'npm run x', session: 'heavy', pc: w.pc(), waitMs: 8000 })
  releaseIfMine(w.lock)
  assert.ok(Date.now() - began >= 1500, 'it did not wait for the minute')
})

// ---- D2: a walk that has a helper program says so while it is healthy ---------------------------------------------------
const helper = async () => {
  const socket = connect(process.env.RAPTOR_WALK_GROUP)
  socket.on('error', () => {})
  const reply = String((await once(socket, 'data'))[0]).trim()
  return { socket, reply }
}
test('D2 the booking is marked before the first helper is answered', async t => {
  const w = world(t), pc = w.pc()
  process.env.WALK_BROWSERS = '2'
  const main = await bookWalk(pc)
  assert.equal(w.held()[0].children, undefined)
  const { socket, reply } = await helper()
  assert.equal(w.held()[0].children, true, 'answered before the mark was written')
  assert.equal(reply, '4600')
  socket.end('closed\n')
  await once(socket, 'close')
  main.finish(true)
})
test('D2 a helper is refused when the mark cannot be written, and the walk is not a pass', async t => {
  const w = world(t), pc = w.pc()
  process.env.WALK_BROWSERS = '2'
  const main = await bookWalk(pc)
  let tries = 0
  pc.mark = () => { tries++; throw Error('PC record busy') }
  const began = Date.now()
  const { socket, reply } = await helper()
  assert.equal(reply, '-1')
  assert.ok(tries > 5, 'it was not tried again')
  assert.ok(Date.now() - began < 2800, "past the helper's own three seconds")
  socket.destroy()
  main.finish(true)
  await pc.endWalk()
  assert.equal(w.history(), 0)
})

// ---- D3: no browser opens after its test has given up ------------------------------------------------------------------
const HIDDEN = "chromium['lau'+'nch']()", PLAIN = 'chromium.launch()'
function testFile(w, body, name = 'jam.test.mjs') {
  const pw = join(w.dir, 'node_modules', 'playwright-core')
  // once in each world: written again beside a program already started, that one can find it empty
  if (!fs.existsSync(pw)) {
    fs.mkdirSync(pw, { recursive: true })
    fs.writeFileSync(join(pw, 'package.json'), '{"name":"playwright-core","main":"index.js"}')
    fs.writeFileSync(join(pw, 'index.js'), `const {EventEmitter}=require('node:events')
exports.chromium={launch:async()=>{console.log('OPENED');const b=new EventEmitter();b.close=async()=>{b.emit('disconnected')};return b}}`)
  }
  const path = join(w.dir, name)
  fs.writeFileSync(path, `import test from 'node:test'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright-core')
${body}
`)
  return path
}
function run(w, path, { env = {}, flags = [], ms = 25_000 } = {}) {
  const child = cp.spawn(process.execPath, ['--import', here('pc-test-cpu.mjs'), '--import', here('pc-browser.mjs'), ...flags, path],
    { cwd: w.dir, env: { ...process.env, ...env }, windowsHide: true, timeout: ms })
  const r = { out: '', done: false }
  for (const s of [child.stdout, child.stderr]) s.on('data', d => { r.out += d })
  r.end = once(child, 'close').then(([code]) => { r.done = true; r.code = code; return r })
  return r
}
const full = w => w.book({ places: 12, numbers: Array.from({ length: 12 }, (_, i) => i + 1) })
const jam = launch => `test('jam',{timeout:1500},async()=>{const b=await ${launch};await b.close()})`

for (const [how, launch, env] of [['its launch in plain sight', PLAIN, {}], ['its launch hidden, WALK_BROWSERS set', HIDDEN, { WALK_BROWSERS: '1' }]])
  test("D3 chat 528's jam: a test file books before it starts, so the wait never eats its own limit: " + how, async t => {
    const w = world(t)
    full(w)
    const r = run(w, testFile(w, jam(launch)), { env })
    await until(() => /WAIT/.test(r.out) || r.done)
    await sleep(2500)                        // longer than the test's own limit
    assert.equal(r.done, false, r.out)
    w.book()
    await r.end
    assert.equal(r.code, 0, r.out)
    assert.equal(r.out.match(/OPENED/g)?.length, 1, r.out)
    assert.equal(w.held().length, 0, 'a place is still booked')
  })
test('D3 the same by node --test', async t => {
  const w = world(t)
  full(w)
  const r = run(w, testFile(w, jam(PLAIN)), { flags: ['--test'] })
  await sleep(3500)
  assert.equal(r.done, false, r.out)
  w.book()
  await r.end
  assert.equal(r.code, 0, r.out)
  assert.equal(w.held().length, 0, 'a place is still booked')
})
test('D3 a test file that cannot be booked in time never starts: 75, and the words', async t => {
  const w = world(t)
  full(w)
  const r = await run(w, testFile(w, `console.log('LOADED');${jam(PLAIN)}`), { env: { PC_WAIT_MS: '400' } }).end
  assert.equal(r.code, 75, r.out)
  assert.match(r.out, /PC BUSY — NOT RUN/)
  assert.doesNotMatch(r.out, /LOADED|OPENED/)
})
test('D3 a hidden launch makes one try and fails at once, naming WALK_BROWSERS; nothing opens later', async t => {
  const w = world(t)
  full(w)
  const r = run(w, testFile(w, `test('jam',{timeout:12000},async()=>{const began=Date.now();try{await ${HIDDEN}}finally{console.log('TOOK '+(Date.now()-began))}})`))
  await r.end
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /WALK_BROWSERS=1/)
  assert.ok(Number(/TOOK (\d+)/.exec(r.out)?.[1]) < 5000, r.out)
  assert.doesNotMatch(r.out, /OPENED/)
  assert.equal(w.held().length, 1, 'only the other walk')
})
test('D3 with the PC free the hidden launch opens as before', async t => {
  const w = world(t)
  const r = await run(w, testFile(w, jam(HIDDEN))).end
  assert.equal(r.code, 0, r.out)
  assert.equal(w.held().length, 0)
})
test('D3 more browsers at once than were booked: refused with the exact number to set', async t => {
  const w = world(t)
  const r = await run(w, testFile(w, `test('three',async()=>{await Promise.all([${PLAIN},${PLAIN},${PLAIN}])})`)).end
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /WALK_BROWSERS=3/)
  const again = await run(w, testFile(w, `test('three',async()=>{for(const b of await Promise.all([${PLAIN},${PLAIN},${PLAIN}]))await b.close()})`), { env: { WALK_BROWSERS: '3' } }).end
  assert.equal(again.code, 0, again.out)
})
test('D3 a reserved preview port is the one booked', async t => {
  const w = world(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'port'
  const given = await givePort('a look', async () => false)
  const r = await run(w, testFile(w, `import {readFileSync} from 'node:fs';console.log('PORT '+JSON.parse(readFileSync(process.env.RAPTOR_PC_RECORD+'/places.json','utf8')).tickets[0].port);${jam(PLAIN)}`),
    { env: { WALK_PORT: String(given.port) } }).end
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, new RegExp('PORT ' + given.port))
})
test('D3 nothing is booked early for a file that opens no browser, on GitHub, or for a script that is no test', async t => {
  const w = world(t)
  full(w)
  const none = `test('none',()=>{})`
  const [plain, ci, script] = await Promise.all([
    run(w, testFile(w, none, 'none.test.mjs')).end,
    run(w, testFile(w, jam(PLAIN), 'ci.test.mjs'), { env: { CI: '1' } }).end,
    run(w, testFile(w, `console.log('LOADED');test('w',async()=>{await ${PLAIN}})`, 'walk.mjs'), { env: { PC_WAIT_MS: '400' } }).end,
  ])
  assert.equal(plain.code, 0, plain.out)
  assert.equal(ci.code, 0, ci.out)
  assert.match(script.out, /LOADED/)
  assert.match(script.out, /PC BUSY — NOT RUN/)
})

// ---- D4: a close that never returns ------------------------------------------------------------------------------------
const never = () => Object.assign(new EventEmitter(), { close: () => new Promise(() => {}) })
test('D4 a close that has not returned at its limit fails, ends the walk, and stops refreshing its booking', async t => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const w = world(t), pc = w.pc({ closeMs: 150 })
  const slot = await bookWalk(pc)
  const browser = never()
  await slot.track(browser, 'disconnected')
  await assert.rejects(Promise.race([browser.close(), sleep(5000).then(() => 'still closing')]), /did not close/)
  await pc.endWalk()
  assert.equal(w.history(), 0, 'a pass was recorded')
  assert.equal(w.held().length, 1, 'the browser may still run: its place waits')
  const last = w.held()[0].last
  w.advance(2 * MINUTE)
  t.mock.timers.tick(2 * MINUTE)
  assert.equal(w.held()[0].last, last, 'still refreshed')
  await assert.rejects(bookWalk(pc), /stopped|expired/)
})
test('D4 a close nobody waits for is no crash, and a close in time is untouched', async t => {
  const w = world(t), pc = w.pc({ closeMs: 100 }), crashes = []
  const crash = e => crashes.push(e)
  process.on('unhandledRejection', crash)
  t.after(() => process.off('unhandledRejection', crash))
  const slot = await bookWalk(pc), browser = never()
  await slot.track(browser, 'disconnected')
  void browser.close()
  await sleep(400)
  assert.deepEqual(crashes, [])
  const other = w.pc({ closeMs: 100 }), good = Object.assign(new EventEmitter(), { close: async () => { good.emit('disconnected'); return 'closed' } })
  await (await bookWalk(other)).track(good, 'disconnected')
  assert.equal(await good.close(), 'closed')
  await sleep(150)
  await (await bookWalk(other)).finish(true)
})

// ---- D5: the backstop ---------------------------------------------------------------------------------------------------
test('D5 a walk ends itself at 45 minutes, its place returned, the limit named', async t => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const w = world(t), pc = w.pc()
  const slot = await bookWalk(pc)
  const browser = Object.assign(new EventEmitter(), { close: async () => { browser.emit('disconnected') } })
  await slot.track(browser, 'disconnected')
  const minutes = n => { for (let i = 0; i < n; i++) { w.advance(MINUTE); t.mock.timers.tick(MINUTE) } }
  minutes(44)
  assert.equal(w.held().length, 1, 'ended early')
  await sleep(50)
  minutes(2)
  await until(() => !w.held().length, 5000)
  assert.match(w.said.join('\n'), /45 minutes/)
  assert.equal(w.history(), 0, 'a pass was recorded')
})
test('D5 not a small job, nor on a cloud machine', async t => {
  t.mock.timers.enable({ apis: ['setInterval'] })
  const w = world(t), pc = w.pc(), lost = []
  const minutes = n => { for (let i = 0; i < n; i++) { w.advance(MINUTE); t.mock.timers.tick(MINUTE) } }
  const small = await startJob({ type: 'light', kind: 'install' }, pc)
  minutes(50)
  assert.equal(w.held().length, 1)
  await small.finish()
  process.env.CLAUDE_CODE_REMOTE = 'true'
  const walk = await startJob({ type: 'walk', kind: 'walk a.mjs' }, pc, () => lost.push(1))
  minutes(50)
  assert.deepEqual(lost, [])
  await walk.finish()
})

// ---- the last reads (chat 549) -----------------------------------------------------------------------------------------------
test('final 2.8: a test file that gave up says node will call it failed, and is not sent where only a walk can go', async t => {
  const w = world(t)
  full(w)
  const r = await run(w, testFile(w, `console.log('LOADED');${jam(PLAIN)}`), { env: { PC_WAIT_MS: '400' }, flags: ['--test'] }).end
  assert.notEqual(r.code, 0, r.out)
  assert.match(r.out, /PC BUSY — NOT RUN[^]*This test file did not run[^]*node calls it failed; it is not[^]*Ask again in about \d+ min/)
  assert.doesNotMatch(r.out, /LOADED|live walk|walk-send/)
})
