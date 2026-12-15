// Proofs for the fresh Fable read of the eighth fix, commit c5593252eb (chat 416, Order 6a.11). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
// Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'
import { practiceDriver } from './limits-acting.mjs'
import { approve } from './fixtures.mjs'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 11, the structure test. "process.<name>" is still allowed for every name but binding and dlopen, and
// process.stdin is a network socket object whenever the command's input is a console or a pipe. Once destroyed it
// takes a new connection to any host and port: Node's own network, from a file outside the guard's two, with no
// refused name written.
const planted = "process.stdin.destroy();process.stdin.connect(443,'x.invalid')"
test('FIX8F-1 the structure test of the real limits-live.mjs names the planted line: ' + planted, () => {
  const source = text('limits-live.mjs')
  assert.deepEqual(structure('limits-live.mjs', source), [], 'control: the real file passes')
  assert.deepEqual(structure('limits-live.mjs', source + '\n' + planted), [source.split('\n').length + 1],
    'Node\'s own network was reached in a form the test does not refuse')
})
test('FIX8F-1 control: the planted form does open a connection in this Node (loopback, piped input)', async () => {
  let connections = 0
  const server = createServer(peer => { connections++; peer.on('error', () => {}) })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  const line = "process.stdin.destroy();process.stdin.connect(" + server.address().port +
    ",'127.0.0.1',()=>setTimeout(()=>process.exit(0),100))"
  const child = spawn(process.execPath, ['--input-type=module', '-e', line], { stdio: ['pipe', 'ignore', 'ignore'] })
  await new Promise(done => child.on('exit', done))
  await new Promise(done => server.close(done))
  assert.equal(connections, 1, 'control: the loopback listener saw the connection')
})

// F3 — fix 12, the channel. The sender's own storageState is locked on the object, and the channel is refused to
// unnamed callers and to Playwright's wrapper. But any NAMED Playwright function is still given the channel, and the
// ORIGINAL storageState is still on the sender's prototype: called on the sender it reads the channel as a named
// caller and returns the profile's cookies. The guard never learns of it. (Present in 6a.10 too; my read missed it.)
test('FIX8F-3 Chromium: the sender\'s original storageState, called from its prototype, returns no cookies', async t => {
  const { origin } = await localServer(t)
  const b = await chromium.launch({ args: ['--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  t.after(() => b.close())
  const context = await b.newContext(profileOptions())
  const page = await context.newPage()
  const w = prepare(sample(), origin)
  w.policy = readPolicy(w, 'A')
  const g = guard(w, 'A')
  await g.attach(context)
  w.policy.resume()
  await page.goto(origin + home)
  const api = context._initializer?.requestContext?._object
  let state
  try { state = await Object.getPrototypeOf(api).storageState.call(api) } catch {}
  t.diagnostic('guard reason afterwards: ' + g.reason())
  assert.equal(state, undefined, 'the profile\'s cookies were handed over: ' + Object.keys(state ?? {}).join(','))
})

// F2 — fix 4, E1. No user-list read is made as C any more (it waits for 6b), so identity() carries no answer for it.
// E1 still passes that missing answer through its naming function, which turns "nothing was asked" into
// "not shown" — the record then says C's user list was read and did not show the address.
test('FIX8F-2 E1 records no answer for a user-list read that nobody made', async () => {
  const { liveReads } = await import('./limits-live.mjs')
  const w = prepare(sample()), io = liveReads(w)
  await io.firstLook()
  await approve(w)
  const ask = w.ask.bind(w), asked = []
  w.ask = (a, name, ...rest) => { if (name === 'systemusers') asked.push(a); return ask(a, name, ...rest) }
  io.reopen = () => {}
  const x = practiceDriver(io, { identity: () => w.privateValues.LT_C_SIGNIN }).api()
  const r = await scripts.E1(x)
  assert.deepEqual(asked, [], 'control: no user-list read was made for E1, as C or as anyone')
  assert.equal(r.verdict, 'not tested', 'control: the verdict is right')
  assert.equal(r.observations.context, 'sign-in', 'control: C\'s own answer is recorded')
  assert.notEqual(r.observations.directory, 'not shown', 'a read that was never made is recorded as having shown nothing')
})
