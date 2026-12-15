// Security fourth fix read (D1411), chat 412's copies, of commit 7175847efb
// (exported as "copy of 33fada32d5", a handoff-only commit after it). Each
// test asserts the SAFE behaviour and fails on that commit. Written in the
// exported copy only. Nothing leaves 127.0.0.1: the browser maps every other
// host to NOTFOUND, and the only address used is a local server.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { guard, structure, profileOptions } from './limits-guard.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
const launch = () => chromium.launch({ args: ['--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
async function install(w, c) {
  w.policy = readPolicy(w, 'A')
  const g = guard(w, 'A')
  await g.attach(c)
  w.policy.resume()
  return g
}

// LOW (fix 5a). The run-time block guards one property name, `request`.
// The same API request context, which no route sees and which carries the
// profile's cookies, is still one private member away on the context and
// on every page. Both reach the local server below with the route never
// asked; the guard records nothing.
for (const [label, reach] of [
  ['context._initializer.requestContext._object', ({ context }) => context._initializer.requestContext._object],
  ['page._browserContext._initializer.requestContext._object', ({ later }) => later._browserContext._initializer.requestContext._object],
  ['context._connection._objects (by type)', ({ context }) =>
    [...context._connection._objects.values()].find(o => o._type === 'APIRequestContext')]])
  test('SF4-1 after attach the API request context cannot be reached as ' + label, async t => {
    const { origin, received } = await localServer(t)
    const b = await launch()
    t.after(() => b.close())
    const context = await b.newContext(profileOptions())
    const first = await context.newPage()
    const g = await install(prepare(sample(), origin), context)
    const later = await context.newPage()
    await later.goto(origin + home)
    let reached = false
    try {
      const api = reach({ context, first, later })
      await api.get(origin + '/private', { maxRedirects: 0, maxRetries: 0 })
      reached = true
    } catch { /* the safe outcome: refused or unreachable */ }
    assert.deepEqual({ reached, received }, { reached: false, received: ['GET ' + home] },
      'a request no route saw reached the server with the profile\'s cookies')
    assert.equal(g.reason(), 'UNROUTED', 'the guard did not stop on the unrouted request')
  })

// LOW (fix 5a). The getter hands the gated helper to any caller whose frame
// is in playwright-core's bundle file. Code compiled under that file name
// passes (vm.runInThisContext with filename; any module reaches node:vm by
// process.getBuiltinModule, which the structure test does not refuse), and
// so does any bundle function run on an object we choose (for example
// Route.prototype.fetch.call). The gate then checks only that the request
// is in flight and approved, not that the url, method, headers or body are
// the approved ones: while one approved change is in flight, a different
// address goes out on the profile's helper. Proof with a stand-in context.
import vm from 'node:vm'
import { EventEmitter } from 'node:events'
import { fileURLToPath } from 'node:url'
import { world, approve, id, pair, app } from './fixtures.mjs'
import { permissionTable } from './limits-perms.mjs'
test('SF4-2 an approved request cannot carry a different address through the gated helper', async () => {
  const maker = 'https://maker.invalid', base = '/environments/' + id(1)
  const role = { kind: 'role', name: 'Talon own', id: id(71), operation: 'make role' }
  const edit = { kind: 'role', name: role.name, id: role.id, data: permissionTable().roles.own.rights }
  const groups = ['table', 'publisher', 'solution', 'app', 'role', 'flow', 'connection', 'plugin', 'sharing']
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter(), helper = []
  context.request = { dispose() {}, _innerFetch: async o => { helper.push(o.url ?? o.request.url()); return {} } }
  w.store.put('state', { pin: app.id })
  w.store.put('ledger', [role])
  const view = { ...pair('A'), control: pair('A').directory, selected: role.id, surface: 'work', settled: true }
  const inventory = Object.fromEntries(groups.map(k => [k, []]))
  inventory.role.push(role)
  inventory.app = w.inventory
  Object.assign(w, { view, observe: () => structuredClone(view), list: () => structuredClone(inventory),
    active: () => undefined, evidence() {}, hosts: { maker, data: maker, signin: 'https://signin.invalid', app: maker, flow: maker },
    names: { role: ['Talon own', 'Talon none'], flow: ['Talon trial'] } })
  page.url = () => maker + base + '/home'
  context.pages = () => [page]
  let intercept
  context.route = async (_, fn) => { intercept = fn }
  context.routeWebSocket = async () => {}
  context.close = async () => {}
  const g = guard(w, 'A')
  await g.attach(context)
  await g.check(page)
  // Compiled under the bundle's own file name: the getter's caller test passes.
  const bundle = fileURLToPath(import.meta.resolve('playwright-core/lib/coreBundle'))
  const asPlaywright = vm.runInThisContext('(c)=>c.request', { filename: bundle })
  const r = { method: 'PATCH', url: maker + base + '/role/' + edit.id,
    body: { environment: id(1), organisation: id(7), id: edit.id, name: edit.name, data: edit.data } }
  let smuggled = 'refused'
  await g.operate(page, 'edit role', edit, async () => {
    const req = { url: () => r.url, method: () => r.method, postData: () => JSON.stringify(r.body),
      headers: () => ({ 'content-type': 'application/json' }), frame: () => ({ page: () => page }), isNavigationRequest: () => false }
    context.emit('request', req)
    await intercept({ request: () => req, fetch: async () => {
      // The approved change is in flight. Anything else holding the gated
      // helper tries another address with the same request.
      try {
        await asPlaywright(context)._innerFetch({ request: req, url: 'https://other.invalid/elsewhere',
          method: 'POST', maxRedirects: 0, maxRetries: 0 })
        smuggled = 'sent'
      } catch { /* refused: the safe outcome */ }
      return { status: () => 200, headers: () => ({}), json: async () => ({ id: edit.id }) }
    }, abort: async () => {}, fulfill: async () => {} }, req)
    context.emit('requestfinished', req)
  }).catch(() => {})
  assert.deepEqual({ smuggled, helper }, { smuggled: 'refused', helper: [] },
    'a different address went out on the profile\'s request helper during an approved change')
})

// LOW (fix 4). The clock difference is kept without its sign. When the PC
// runs behind Microsoft by S, the receipt's PC time is already S early on
// Microsoft's clock, and the allowance subtracts S again: a role A made by
// hand up to 2S + 2 s before the make is adopted (S = 100 s: 202 s), then
// given rights, given to B or C and deleted at removal. The skew below is
// measured by the real policy from the database's own WhoAmI reply.
import { addressKey } from './limits-guard-live.mjs'
import { shape } from './limits-shapes.mjs'
import { fingerprint } from './limits-lib.mjs'
import { recoverRole } from './limits-tries.mjs'
import { url as orgUrl } from './fixtures.mjs'
test('SF4-3 a role made by hand 150 s before the make is not adopted when the PC runs 100 s behind', async () => {
  const pcNow = 1_000_000_000_000, serverNow = pcNow + 100_000
  const w = prepare(sample())
  w.now = () => pcNow
  w.store.put('lookAddress', addressKey(w))
  const p = readPolicy(w, 'A', { first: true, mode: 'observe' })
  p.silence()
  const dataPage = { url: () => orgUrl + '/' }
  dataPage.frame = { page: () => dataPage }
  dataPage.mainFrame = () => dataPage.frame
  p.dataSignin(dataPage, orgUrl)
  p.resume()
  const request = shape('WhoAmI', { url: orgUrl })
  dataPage.evaluate = async () => {
    const req = { method: () => 'GET', url: () => request.url, postData: () => null, headers: () => ({}),
      resourceType: () => 'fetch', isNavigationRequest: () => false, frame: () => dataPage.frame }
    const info = p.check(req, false)
    await p.reply(info, { status: () => 200, headers: () => ({ date: new Date(serverNow).toUTCString() }) })
    return { UserId: id(30), OrganizationId: id(7), BusinessUnitId: id(9) }
  }
  await p.database(dataPage, request, 'WhoAmI', {})
  assert.deepEqual(p.skew(), {low:100_000,high:101_000}, 'control: the policy measured the difference from the database reply')
  // The make: written on the PC clock, sent, reply lost (no answered).
  const role = permissionTable().roles.own, t = { kind: 'role', name: role.name, data: role.rights }
  await approve(w)
  w.clock = { skewMs: p.skew() }
  const written = pcNow, hand = { name: t.name, id: id(66) }
  w.store.put('routes:' + fingerprint(['make role', t]), { route: 'documented', pending: true, sent: true, written })
  // A made it by hand 150 s before the make left: Microsoft stamps its own clock.
  const createdon = new Date(serverNow - 150_000).toISOString()
  w.inventoryNow = () => ({ role: [hand] })
  w.read = () => ({ roleid: hand.id, name: t.name, createdon, _createdby_value: pair('A').user })
  let adopted
  try { adopted = await recoverRole(w, [hand], role) } catch (e) { adopted = e.code }
  assert.equal(adopted, 'EXISTS', 'a role made by hand before the make was adopted onto the ledger')
})

// The spelling backstop for the same reach: a page taken through `||` (no
// refused alias shape) and any private Playwright member. Outside the two
// guard files, only Dataverse lookup names such as _createdby_value start
// with an underscore today.
for (const line of [
  "const m=profileAt(profiles,'A').maker||0;m._browserContext._initializer.requestContext._object.post('https://x.invalid/')",
  "const m=[profileAt(profiles,'A').maker][0];[...m._connection._objects.values()].at(-1).get('https://x.invalid/')",
  "process.getBuiltinModule('node:https').get('https://x.invalid/')"])
  test('SF4-1 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a private reach past the run-time block passed the structure test')
  })
