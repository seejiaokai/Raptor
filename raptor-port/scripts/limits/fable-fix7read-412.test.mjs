// Proofs for the fresh Fable read of the seventh fix, commit 6d0d75a42e (chat 412, Order 6a.10). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
// Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 5, the structure test: what is still left in the files outside the guard's two.
// (a) "global" is Node's other name for globalThis and is not on the refused list. Its own listable members
//     include fetch, so the sender is found by a name the test cannot see — once Object.entries is reached
//     by another name, because the test knows Object's methods only when written "Object.<name>(".
// (b) The same renaming passes Object.assign onto a listed collection, which fix 5 set out to refuse.
// (c) "process.<anything>" is allowed, and process.binding('tcp_wrap') is Node's raw network.
const planted = [
  "const O=Object;const nm=['fe','tch'].join('');O.entries(global).find(e=>e.at(0)===nm).at(1)('https://x.invalid/')",
  "const {entries:list}=Object;const nm=['fe','tch'].join('');list(global).find(e=>e.at(0)===nm).at(1)('https://x.invalid/')",
  'const {assign:fill}=Object;fill(rows,global)',
  'const O=Object;O.assign(rows,global)',
  "process.binding('tcp_wrap')",
]
for (const line of planted) test('FIX7F-1 the structure test of the real limits-live.mjs names the planted line: ' + line, () => {
  const source = text('limits-live.mjs')
  assert.deepEqual(structure('limits-live.mjs', source), [], 'control: the real file passes')
  assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
    'Node\'s network was reached, or a listed collection filled, in a form the test does not refuse')
})
test('FIX7F-1 control: the routes the planted lines use do work in this Node', () => {
  const nm = ['fe', 'tch'].join('')
  assert.equal(Object.entries(global).find(e => e.at(0) === nm)?.at(1), fetch, 'control: global lists the sender')
  assert.equal(typeof process.binding('tcp_wrap').TCP, 'function', 'control: process.binding gives raw sockets')
})

// F3 — fix 5, fileAt's replacement. fileAt(files,name) gave "undefined" for a file that is not there;
// "Object.hasOwn(files,name)&&files[name]" gives "false". The check after every tool call, in send()
// (limits-send.mjs), compares the project's settings file with the one on disk, and the disk reader gives
// "undefined" for a missing file. So a setup whose tool call fails before any settings file exists is no longer
// reported as SEND_FAILED: "false" is not "undefined", and it is reported as the settings file having changed.
for (const how of ['fails', 'is lost']) test('FIX7F-3 a setup whose tool call ' + how + ' before any settings file exists is SEND_FAILED, as on 6a.9', async () => {
  const { staged } = await import('./fixtures.mjs')
  const w = await staged('empty')
  w.before = how === 'fails' ? () => ({ status: 1, stdout: '', stderr: '' }) : () => { throw Error('lost') }
  const r = await w.command('init')
  assert.equal(w.store.get('journal')?.status, 'started', 'control: the attempt is on file as started')
  assert.equal(r.code, 'SEND_FAILED', 'reported: ' + r.status + ' ' + r.code)
})

// F2 — fix 6. The channel's lock now refuses Playwright's wrapper as the direct caller, and lets the channel go to
// the sender's own callback when the frames above it are the wrapper and _innerFetch. The ORIGINAL _innerFetch is
// still on the sender's prototype (the guard's checked one is an own property), and inside the wrapper it runs with
// exactly those frames. So a caller holding the sender starts the original through the wrapper: a POST leaves by
// the channel, no route sees it, and the guard never learns of it.
test('FIX7F-2 Chromium: the original sender, started through Playwright\'s own wrapper, sends nothing', async t => {
  const { origin, received } = await localServer(t)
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
  assert.deepEqual(received, ['GET ' + home], 'control: the guarded page load arrived, and nothing else')
  received.length = 0
  const api = context._initializer?.requestContext?._object
  const original = Object.getPrototypeOf(api)._innerFetch
  assert.notEqual(original, api._innerFetch, 'control: the guard\'s checked sender is the object\'s own, the original is beneath it')
  try {
    await api._wrapApiCall(() => original.call(api, { url: origin + '/post', method: 'POST', data: 'made-up' }))
  } catch {}
  t.diagnostic('guard reason afterwards: ' + g.reason())
  assert.deepEqual(received, [], 'a POST no route saw arrived at the server')
})
