// Proofs for the fresh Fable read of the ninth fix, commit 6e19f94f48 (chat 421's brief, Order 6a.12). Made-up values
// only. Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their
// names. Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

// F1 — fix 11, the same road as my F3 of the last read, one step along. Fix 11 refused the channel to the sender's
// original storageState. The guard also locks route, unroute, unrouteAll, newCDPSession and four more on the profile
// (the context) and on each page — as properties of the OBJECT. The originals are still on the prototype. Called on
// the guarded object they run unrefused: the guard's own route is removed, or stepped over by a later one, and a
// request the guard refuses a moment earlier then leaves; and a debugging session is opened that reads the cookies.
// The guard's reason is still empty when each test looks, straight afterwards.
async function guarded(t) {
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
  const ask = async path => {
    const before = received.length
    await page.evaluate(u => fetch(u).then(() => {}, () => {}), origin + path).catch(() => {})
    return received.slice(before)
  }
  return { context, page, g, ask }
}
test('FIX9F-1 control, Chromium: the guard refuses a read off its list, and unrouteAll called on the profile', async t => {
  const { context, g, ask } = await guarded(t)
  assert.deepEqual(await ask('/off-the-list'), [], 'control: nothing reached the server')
  assert.equal(g.reason(), 'NOT_ON_READ_LIST')
  await assert.rejects(async () => context.unrouteAll(), { code: 'UNROUTED' })
})
test('FIX9F-1 Chromium: the profile\'s original unrouteAll, called from its prototype, lets no request leave', async t => {
  const { context, g, ask } = await guarded(t)
  try { await Object.getPrototypeOf(context).unrouteAll.call(context) } catch {}
  const left = await ask('/off-the-list')
  t.diagnostic('guard reason straight afterwards: ' + g.reason())
  assert.deepEqual(left, [], 'a request the guard refuses left the PC after its route was removed')
})
test('FIX9F-1 Chromium: a page\'s original route, called from its prototype, cannot step over the guard\'s', async t => {
  const { page, g, ask } = await guarded(t)
  try { await Object.getPrototypeOf(page).route.call(page, '**/*', r => r.continue()) } catch {}
  const left = await ask('/off-the-list')
  t.diagnostic('guard reason straight afterwards: ' + g.reason())
  assert.deepEqual(left, [], 'a later handler answered in place of the guard and the request left the PC')
})
test('FIX9F-1 Chromium: the profile\'s original newCDPSession, called from its prototype, opens no session', async t => {
  const { context, page, g } = await guarded(t)
  let cookies
  try {
    const session = await Object.getPrototypeOf(context).newCDPSession.call(context, page)
    cookies = await session.send('Network.getAllCookies')
  } catch {}
  t.diagnostic('guard reason afterwards: ' + g.reason())
  assert.equal(cookies, undefined, 'a debugging session was opened and answered: ' + Object.keys(cookies ?? {}).join(','))
})

// F2 — fix 1, M1. Each save's creation second is now checked against its OWN dispatch-to-reply window under the clock
// difference narrowed by the messages. But creation happens between dispatch and reply too, so every save also bounds
// the SAME Microsoft-minus-PC difference: at least (creation second's start - reply) and less than (creation
// second's end - dispatch). Those bounds are never put together. Below, save 3 says the difference is at least 900 ms
// and save 7 says it is under 100 ms. No single clock difference fits both, so one of the two creation stamps (or a PC
// time) is wrong — yet each passes alone, both delays are reported as measured and so is the delivery time.
const B = Date.parse('2026-12-15T09:00:00Z')
async function m1(special) {
  const rows = [], messages = []
  let pc = B
  const { observations } = await scripts.M1({
    now: () => pc, skewMs: { low: 0, high: 1000 }, messages, event: 'event',
    create: (table, title) => ({ table, data: { title } }),
    write(a, row) {
      const i = rows.length, t = B + 10000 * (i + 1)
      row={...row,id:rows.length}
      rows.push(row)
      // [dispatch, reply, start of the creation second, message arrival] — PC, PC, Microsoft, Microsoft.
      // An ordinary save fits every difference the clock sample allows (0 to 1000 ms).
      const [sentAt, replyAt, second, arrival] = special[i]?.(t) ?? [t - 50, t + 50, t, t + 1500]
      messages.push({ recipient: 'C', text: row.data.title, at: arrival })
      pc = replyAt
      return { status: 'success', id:row.id,row, sentAt, replyAt, createdon: new Date(second).toISOString().replace('.000Z', 'Z') }
    },
    // The messages are collected five seconds after the last reply, so no arrival narrows the clock difference.
    deliver() { pc += 5000 },
    fresh: () => rows[0], reopen() {}, scan: () => rows, flowEvidence() {} })
  return observations
}
const atLeast900 = t => [t + 50, t + 100, t + 1000, t + 2500]   // creation second starts 900 ms after the reply
const under100 = t => [t + 900, t + 950, t, t + 2500]           // creation second ends 100 ms after the dispatch
const measured = d => d !== 'unmeasured'

test('FIX9F-2 control: either save alone fits a clock difference inside the sample and is measured', async () => {
  for (const special of [{ 3: atLeast900 }, { 7: under100 }]) {
    const o = await m1(special)
    assert.deepEqual(o.inconsistentSaves, [])
    assert.ok(o.delays.every(measured) && measured(o.deliveryTime))
  }
})
test('FIX9F-2 two creation stamps that no single clock difference fits are not both reported as measured', async () => {
  const o = await m1({ 3: atLeast900, 7: under100 })
  assert.ok(!(measured(o.delays[3]) && measured(o.delays[7])),
    'both delays were reported: ' + JSON.stringify([o.delays[3], o.delays[7]]) + ', inconsistentSaves ' +
    JSON.stringify(o.inconsistentSaves))
  assert.equal(o.deliveryTime, 'unmeasured', 'a delivery time was reported from stamps that contradict each other')
})
