// Proofs for the fresh Fable read of the fifth fix, commit ece1f25dc7 (chat 412, Order 6a.8). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
// Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home, fixtures, values } from './limits-live-standin.mjs'
import { readPolicy, addressKey } from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
const launch = () => chromium.launch({ args: ['--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
async function guarded(t) {
  const { origin, received } = await localServer(t)
  const b = await launch()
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
  return { origin, received, context, page, g }
}
const post = page => page.evaluate(() => fetch('/post', { method: 'POST', body: 'made-up' }).catch(() => {})).catch(() => {})

// Controls: what 6a.8 locked is locked, in real Chromium, and Playwright's own closing still works.
test('FIX5F-0 control, Chromium: the six names, the sender and the closing', async t => {
  const { origin, received, context, page, g } = await guarded(t)
  const later = await context.newPage()
  for (const holder of [context, page, later])
    for (const name of ['request', 'unroute', 'unrouteAll', 'routeFromHAR', 'removeAllListeners', 'newCDPSession', 'setExtraHTTPHeaders'])
      assert.equal(Object.getOwnPropertyDescriptor(holder, name)?.configurable, false, 'control: ' + name + ' is locked')
  const hidden = context._initializer?.requestContext?._object
  await assert.rejects(hidden.post(origin + '/post', { data: 'made-up' }), { code: 'UNROUTED' })
  assert.deepEqual(received, ['GET ' + home], 'control: the sender by its other name sent nothing')
  await context.close()
  assert.equal(g.reason(), 'UNROUTED', 'control: the stray send failed the session')
})

// F1 — fix 4(b). The guard's route can no longer be taken off, but it can be stepped over: Playwright runs the
// newest handler first, and a page's before the context's. "route" itself is not among the locked names, so a
// later route that continues the request sends it on without the guard's handler ever seeing it. The same
// effect as FIX4F-4 (unroute), by the one name the list left out.
for (const where of ['page', 'context']) test('FIX5F-1 Chromium: a later route on the ' + where + ' cannot step over the guard\'s', async t => {
  const { received, context, page } = await guarded(t)
  const holder = where === 'page' ? page : context
  await Promise.resolve().then(() => holder.route('**/*', r => r.continue())).catch(() => {})
  await post(page)
  assert.deepEqual(received, ['GET ' + home], 'a POST the guard\'s route never saw left the browser')
})

// F2 — fix 4(b). newCDPSession is locked on the context, but the context still hands out its browser, and the
// browser gives a session of its own (the persistent context the sitting uses returns a browser too). Through it
// a second browser context can be made that no guard is attached to. The guard never learns of it.
test('FIX5F-2 Chromium: no control session is reachable through the context\'s browser', async t => {
  const { origin, received, context, g } = await guarded(t)
  try {
    const session = await context.browser().newBrowserCDPSession()
    const { browserContextId } = await session.send('Target.createBrowserContext')
    await session.send('Target.createTarget', { url: origin + '/outside', browserContextId })
    await new Promise(r => setTimeout(r, 1500))
  } catch {}
  t.diagnostic('guard reason afterwards: ' + g.reason())
  assert.deepEqual(received, ['GET ' + home], 'a page load no guard watched arrived at the server')
})

// F3 — fix 4(a). The lock is on _innerFetch. The sender's own channel sits one step below it and takes the
// same request directly. "A request through any path to that object is checked or refused" does not hold.
test('FIX5F-3 Chromium: the sender\'s channel sends nothing either', async t => {
  const { origin, received, context } = await guarded(t)
  const hidden = context._initializer?.requestContext?._object
  try { await hidden._channel.fetch({ url: origin + '/post', method: 'POST', postData: Buffer.from('made-up'), timeout: 5000 }, 5000) } catch {}
  assert.deepEqual(received, ['GET ' + home], 'a POST no route saw arrived at the server')
})

// F4 — fix 6. What the structure test still does not refuse in the real live file.
// (a) Two helpers 6a.8 itself added read any member by any name: byKind(o,k) and operationRow(o,k) are o[k].
//     They were written to replace the computed patterns the order told the builder to write plainly. Through
//     them a page, a private member and the route are reached with none of the names spelt as a member.
// (b) A page comes back from a locator's page(), or is copied from a variable named page.
// (c) Names that do the same as the refused ones are not on the list: route by .call, the browser and its
//     session, waitForEvent and waitForRequest (the same replies and headers as waitForResponse), and off /
//     removeListener / listeners (the same as removeAllListeners, one listener at a time).
const q = 'profileAt(profiles,"A")'
const viaHelper = 'const tab=byKind(' + q + ',"maker");'
const viaLocator = 'const l=' + q + '.maker.locator("a");const tab=l.page();'
const planted = {
  'limits-live.mjs': [
    viaHelper,
    viaHelper + 'byKind(tab,"_channel")',
    viaHelper + 'byKind(tab,"route").call(tab,"**/*",r=>r.continue())',
    viaHelper + 'byKind(byKind(tab,"context").call(tab),"request")',
    'const pick=(o,k)=>o[k];pick(x,"_channel")',
    viaLocator,
    'const tab=page;',
    viaLocator + 'const row=tab;row.route.call(row,"**/*",r=>r.continue())',
    viaLocator + 'const c=tab.context();c.browser().newBrowserCDPSession()',
    viaLocator + 'tab.waitForEvent("response").then(r=>r.text())',
    viaLocator + 'tab.waitForRequest("**/*").then(r=>r.allHeaders())',
    viaLocator + 'const c=tab.context();for(const f of c.listeners("requestfinished"))c.off("requestfinished",f)',
    viaLocator + 'const c=tab.context();c.removeListener("requestfinished",f)',
    viaLocator + 'const c=tab.context();c.setStorageState({cookies:[],origins:[]})',
  ],
  'limits-acting.mjs': [
    'const tab=operationRow(x,"maker");operationRow(tab,"route").call(tab,"**/*",r=>r.continue())',
    'operationRow(x,"_channel")',
  ],
}
for (const [name, lines] of Object.entries(planted)) for (const line of lines) {
  test('FIX5F-4 the structure test of the real ' + name + ' names the planted line: ' + line, () => {
    const source = text(name)
    assert.deepEqual(structure(name, source), [], 'control: the real file passes')
    assert.deepEqual(structure(name, source + '\n' + line), [source.split('\n').length + 1],
      'a page, a private member or the guard\'s route was reached in a form the test does not refuse')
  })
}

// F5 — fix 1. The clock reading is the reply's Date header, which carries whole seconds, less the PC time when
// the reply arrived. So the reading is always behind the true difference, by up to a second plus the reply's
// travel time. M1 turns the collection time into Microsoft's clock with it, so the deadline falls up to a second
// early: a message that truly arrived before collection, inside that last second, is "unmeasured" — and one
// unmeasured message makes the whole delivery time and spread unmeasured. Here both clocks agree exactly.
async function timing(part) {
  const { scripts } = await import('file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs')
  const start = Date.parse('2026-12-15T09:00:00Z')
  const w = prepare(sample())
  let pc = start + part
  w.now = () => pc
  w.store.put('lookAddress', addressKey(w))
  const p = readPolicy(w, 'A')
  const page = { url: () => values.url, async evaluate() {
    const req = { method: () => 'GET', url: () => fixtures.WhoAmI.url, headers: () => ({}), postData: () => null }
    await p.reply(p.check(req, false), { status: () => 200, headers: () => ({ date: new Date(pc).toUTCString() }) })
    return w.replies.WhoAmI
  } }
  p.dataSignin(page, values.url)
  await p.database(page, fixtures.WhoAmI, 'WhoAmI')
  const rows = [], messages = []
  const r = await scripts.M1({event:'event', now: w.now, skewMs: p.skew(), messages,
    create: (table, title) => ({ table, data: { title } }),
    write(a, row) {
      row={...row,id:rows.length}
      rows.push(row)
      const saved = pc
      // The message arrives 400 ms after its save; the reply 100 ms after; collection 500 ms after the last reply.
      messages.push({ recipient: 'C', text: row.data.title, at: saved + 400 })
      pc += 100
      return { status: 'success', id:row.id,row, createdon: new Date(Math.floor(saved / 1000) * 1000).toISOString() }
    },
    fresh: () => rows[0], deliver() { pc += 500 },
    reopen() {}, scan: () => rows, flowEvidence() {} })
  assert.ok(messages.every(m => m.at <= pc), 'control: every message arrived before collection, on the one true clock')
  return { skew: p.skew(), o: r.observations }
}
test('FIX5F-5 control: a reading taken on the whole second measures the delivery', async () => {
  const { skew, o } = await timing(0)
  assert.deepEqual(skew, {low:0,high:1000})
  assert.ok(Number.isFinite(o.deliveryTime), 'control')
})
test('FIX5F-5 M1 measures a message that arrived 200 ms before collection, whatever part of a second the reading fell on', async () => {
  const { skew, o } = await timing(900)
  assert.deepEqual(skew, {low:-900,high:100})
  assert.ok(Number.isFinite(o.deliveryTime), 'the last message arrived before collection, yet the delivery time is ' + o.deliveryTime)
})
