// Proofs for the fresh Fable read of the sixth fix, commit 91f704ecbf (chat 412, Order 6a.9). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
// Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'
import { liveReads } from './limits-live.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
const harness = () => import('file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs')

// F1 — fix 1 rewrote list[index] as list.at(index) so the structure test would pass. The two are not the same for
// an index of -1: list[-1] is nothing, list.at(-1) is the LAST entry. In read(), the directory id of the person a
// read is about was [admin, member, C][users.indexOf(letter)], and "need(key,'ACCOUNT')" refused a letter that is
// not A, B or C. Now a missing or unknown letter picks C's id, the refusal never fires, and the read goes on about C.
for (const letter of [undefined, 'D']) test('FIX6F-1 a read about a person with the letter ' + letter + ' is refused, and asks the database nothing', async () => {
  const w = prepare(sample()), io = liveReads(w)
  await io.firstLook()
  const ask = w.ask.bind(w), asked = []
  w.ask = (a, name, request, s) => {
    if (name === 'direct') { asked.push(request.url); return { value: [] } }
    return ask(a, name, request, s)
  }
  let code
  try { await io.read('direct', { letter }) } catch (e) { code = e.code }
  assert.deepEqual(asked, [], 'the read went to the database, about the person the last id in the list belongs to (C)')
  assert.equal(code, 'ACCOUNT')
})
test('FIX6F-1 control: the same read about B is asked', async () => {
  const w = prepare(sample()), io = liveReads(w)
  await io.firstLook()
  const ask = w.ask.bind(w), asked = []
  w.ask = (a, name, request, s) => {
    if (name === 'direct') { asked.push(request.url); return { value: [] } }
    return ask(a, name, request, s)
  }
  await io.read('direct', { letter: 'B' })
  assert.equal(asked.length, 1, 'control')
})

// F2 — fixes 4 and 5. M1 with every save timed on the PC clock (no createdon), 100 ms apart, nothing else moving.
// "arrive(sentAt, i, collected)" gives the Microsoft-clock time of message i.
async function m1(skewMs, arrive, createdon) {
  const { scripts } = await harness()
  const start = Date.parse('2026-12-15T09:00:05.900Z'), step = 1000
  const collected = start + 151 * step
  let pc = start
  const rows = [], messages = []
  const r = await scripts.M1({event:'event', now: () => pc, skewMs, messages,
    create: (table, title) => ({ table, data: { title } }),
    write(a, row) {
      const sentAt = pc, i = rows.length
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({ recipient: 'C', text: row.data.title, at: arrive(sentAt, i, collected) })
      pc += step
      return { status: 'success', id:row.id,row, sentAt, replyAt: pc, createdon: createdon?.(sentAt) }
    },
    fresh: () => rows[0], reopen() {}, scan: () => rows, flowEvidence() {} })
  assert.equal(pc, collected, 'control: collection is where the helper says')
  return r.observations
}
const lowEnd = n => typeof n === 'number' ? n : n?.low

// (a) The adjusted Astra proof now expects {low:-1000, high:0} as a delivery time: every value in it is at or below
// zero. With an exact clock the same case (a message stamped at the very moment of its save) is still "unmeasured".
// A range that holds no possible delivery is not a measurement.
test('FIX6F-2a a delivery time with no value above zero is "unmeasured", as it is with an exact clock', async () => {
  assert.equal((await m1(0, sent => sent)).deliveryTime, 'unmeasured', 'control: the exact clock calls it unmeasured')
  const o = await m1({ low: 0, high: 1000 }, sent => sent)
  assert.equal(o.deliveryTime, 'unmeasured', 'reported: ' + JSON.stringify(o.deliveryTime))
})
// (b) A message cannot arrive before it was sent, so the same timestamps that give the range also cut its low end
// at zero (and narrow the clock difference for every other figure). The report gives a low end below zero instead.
test('FIX6F-2b no reported delay, and no delivery time, has a low end below zero', async () => {
  const o = await m1({ low: -900, high: 100 }, sent => sent + 50)
  assert.ok(o.delays.every(d => lowEnd(d) >= 0), 'a delay reads ' + JSON.stringify(o.delays[0]))
  assert.ok(lowEnd(o.deliveryTime) >= 0, 'the delivery time reads ' + JSON.stringify(o.deliveryTime))
})
// (c) "Late or early only if so for every offset" is judged one message at a time. Here 150 messages each prove
// the clock difference is at most 50 ms (they arrive 50 ms after their save), and the last one is on time only
// if the difference is at least 60 ms (it is stamped 60 ms after collection). No one clock difference fits both:
// the timestamps do prove a message late or early, yet M1 reports a measured delivery time.
test('FIX6F-2c messages that no single clock difference can explain leave the delivery time "unmeasured"', async () => {
  const o = await m1({ low: -900, high: 100 }, (sent, i, collected) => i === 150 ? collected + 60 : sent + 50)
  assert.equal(o.deliveryTime, 'unmeasured', 'reported: ' + JSON.stringify(o.deliveryTime))
})
// (d) "Microsoft to Microsoft is exact" holds only to the precision of the two stamps. A createdon with no
// fraction of a second (the form the pattern in M1 accepts, and the form the database's interface returns) is a
// whole second: the row here is saved at …05.900 and its message arrives 100 ms later, yet M1 reports exactly 1000.
test('FIX6F-2d a delay worked from a whole-second createdon is not reported as an exact figure', async () => {
  const whole = sent => new Date(Math.floor(sent / 1000) * 1000).toISOString().replace('.000Z', 'Z')
  const o = await m1({ low: -900, high: 100 }, sent => sent + 100, whole)
  assert.deepEqual(o.delayClocks, Array(151).fill('Microsoft'), 'control: every delay is Microsoft to Microsoft')
  assert.notEqual(o.delays[0], 1000, 'the true delay is 100 ms; M1 reports exactly ' + o.delays[0])
  assert.notEqual(o.deliveryTime, 1000, 'the true delivery time is 100 ms; M1 reports exactly ' + o.deliveryTime)
})

// F3 — fix 1, the structure test: what is left in the files outside the guard's two.
// (a) Node's own network and any code at all, by names the test does not look for: eval and Function reached
//     through globalThis or an alias, fetch and WebSocket taken out of globalThis by a pattern or a member.
// (b) A listed collection can be filled from any object, then read by a name the test cannot see.
// (c) limits-send.mjs keeps fileAt(o,k) — o[k], the same form as byKind and operationRow, which the order removed —
//     and 6a.9 put its parameter on the allowed list.
// (d) The reviewed page rows (pageRows, in limits-lib.mjs, empty today) are handed the page itself by the guard:
//     row.read(page) and row.waitForOwner(page,name). A row written there may keep and use the page freely.
const planted = {
  'limits-live.mjs': [
    'globalThis.eval("import(\'node:https\')")',
    'const run=eval;run("import(\'node:https\')")',
    '(0,eval)("import(\'node:https\')")',
    'const {Function:F}=globalThis;F("return import(\'node:https\')")()',
    'const {fetch:send}=globalThis;send("https://x.invalid/")',
    'new globalThis.WebSocket("wss://x.invalid/")',
    'const {WebSocket:W}=globalThis;new W("wss://x.invalid/")',
    'Object.assign(pages,process);const k=["getBuiltinModule"].at(0);pages[k]("node:https").get("https://x.invalid/")',
  ],
  'limits-send.mjs': [
    'fileAt(process,"getBuiltinModule")("node:https").get("https://x.invalid/")',
    'fileAt(globalThis,"fetch")("https://x.invalid/")',
    'const tab=fileAt(fileAt(x,"maker"),"_channel")',
  ],
  'limits-lib.mjs': [
    'const kept=[];const extra={read:async tab=>{kept.push(tab);const c=tab.context();await c.clearCookies();return tab.close()}}',
    'const extra={waitForOwner:async(tab,name)=>{const c=tab.context();return c.pages().length}}',
  ],
}
for (const [name, lines] of Object.entries(planted)) for (const line of lines) {
  test('FIX6F-3 the structure test of the real ' + name + ' names the planted line: ' + line, () => {
    const source = text(name)
    assert.deepEqual(structure(name, source), [], 'control: the real file passes')
    assert.deepEqual(structure(name, source + '\n' + line), [source.split('\n').length + 1],
      'Node\'s network, any code, any member or a kept page was reached in a form the test does not refuse')
  })
}
test('FIX6F-3 control: the two run-time routes the planted lines use do work in this Node', async () => {
  const filled = Object.assign({}, process), k = ['getBuiltinModule'].at(0)
  assert.equal(typeof filled[k]('node:https').get, 'function', 'control: a filled collection gives Node\'s network')
  assert.equal(typeof (await globalThis.eval("import('node:https')")).get, 'function', 'control: so does eval')
})

// F4 — fix 3. The channel's lock gives the channel to whoever's caller is Playwright's own file. Playwright's own
// _wrapApiCall calls any function it is given and returns the result, so it will call the lock's getter and hand
// the channel back. A POST then leaves by the channel; no route sees it and the guard never learns of it.
test('FIX6F-4 Chromium: the sender\'s channel is not handed out through Playwright\'s own wrapper', async t => {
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
  const hidden = context._initializer?.requestContext?._object
  assert.throws(() => hidden._channel, { code: 'UNROUTED' }, 'control: a direct read of the channel is refused')
  const b2 = await chromium.launch({ args: ['--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  t.after(() => b2.close())
  // A second, fresh session: the control above has (rightly) failed the first one.
  const context2 = await b2.newContext(profileOptions())
  const page2 = await context2.newPage()
  const w2 = prepare(sample(), origin)
  w2.policy = readPolicy(w2, 'A')
  const g2 = guard(w2, 'A')
  await g2.attach(context2)
  w2.policy.resume()
  await page2.goto(origin + home)
  received.length = 0
  const api = context2._initializer?.requestContext?._object
  try {
    const get = Object.getOwnPropertyDescriptor(api, '_channel').get
    const channel = await api._wrapApiCall(get)
    await channel.fetch({ url: origin + '/post', method: 'POST', postData: Buffer.from('made-up'), timeout: 5000 }, 5000)
  } catch {}
  t.diagnostic('guard reason afterwards: ' + g2.reason())
  assert.deepEqual(received, [], 'a POST no route saw arrived at the server')
})
