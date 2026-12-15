// Proofs for the fresh Fable read of the tenth fix, commit 472ca1f8c9 (chat 421's brief, Order 6a.13). Made-up values
// only. Each test states the safe behaviour; controls say so in their names. Nothing here reaches any address but
// 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'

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
test('FIX10F-1 control, Chromium: fix 7 refuses the prototype\'s function called on the profile itself', async t => {
  const { context, g, ask } = await guarded(t)
  await assert.rejects(async () => Object.getPrototypeOf(context).unrouteAll.call(context), { code: 'UNROUTED' })
  assert.deepEqual(await ask('/off-the-list'), [], 'control: nothing reached the server')
  t.diagnostic('guard reason: ' + g.reason())
})
test('FIX10F-1 Chromium: unrouteAll called on an object that inherits from the profile lets no request leave', async t => {
  const { context, g, ask } = await guarded(t)
  try { await Object.getPrototypeOf(context).unrouteAll.call(Object.create(context)) } catch (e) { t.diagnostic('threw ' + e.code) }
  const left = await ask('/off-the-list')
  t.diagnostic('guard reason straight afterwards: ' + g.reason())
  assert.deepEqual(left, [], 'a request the guard refuses left the PC after its route was removed')
})
test('FIX10F-1 Chromium: route called on an object that inherits from a page cannot step over the guard\'s', async t => {
  const { page, g, ask } = await guarded(t)
  try { await Object.getPrototypeOf(page).route.call(Object.create(page), '**/*', r => r.continue()) } catch (e) { t.diagnostic('threw ' + e.code) }
  const left = await ask('/off-the-list')
  t.diagnostic('guard reason straight afterwards: ' + g.reason())
  assert.deepEqual(left, [], 'a later handler answered in place of the guard and the request left the PC')
})
test('FIX10F-1 Chromium: newCDPSession called on an object that inherits from the profile opens no session', async t => {
  const { context, page, g } = await guarded(t)
  let cookies
  try {
    const session = await Object.getPrototypeOf(context).newCDPSession.call(Object.create(context), page)
    cookies = await session.send('Network.getAllCookies')
  } catch (e) { t.diagnostic('threw ' + (e.code ?? e.message)) }
  t.diagnostic('guard reason afterwards: ' + g.reason())
  assert.equal(cookies, undefined, 'a debugging session was opened and answered: ' + Object.keys(cookies ?? {}).join(','))
})
test('FIX10F-1 Chromium: unrouteAll called on a proxy of the profile lets no request leave', async t => {
  const { context, g, ask } = await guarded(t)
  try { await Object.getPrototypeOf(context).unrouteAll.call(new Proxy(context, {})) } catch (e) { t.diagnostic('threw ' + e.code) }
  const left = await ask('/off-the-list')
  t.diagnostic('guard reason straight afterwards: ' + g.reason())
  assert.deepEqual(left, [], 'a request the guard refuses left the PC after its route was removed')
})
