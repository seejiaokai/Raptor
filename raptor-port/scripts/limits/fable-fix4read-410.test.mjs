// Proofs for the fresh Fable read of the fourth fix, commit 7175847efb (chat 410, Order 6a.7). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
// Nothing here reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { EventEmitter } from 'node:events'
import { world, approve, id, pair, url, app } from './fixtures.mjs'
import { sample, prepare, localServer, home, maker, gateRecord } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, structure, profileOptions } from './limits-guard.mjs'
import { fingerprint } from './limits-lib.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 4. Adoption now needs the make's answer to be absent or 500 and above. A make the database answered
// 2xx whose reply the guard then could not read (documentedReply needs exactly 204, no body and one
// OData-EntityId header of one form) leaves the receipt {pending, sent, answered: 2xx} and no ledger row: the
// guard's own record step throws SENT_UNCONFIRMED for a make role with no parsed id. The role exists, this test
// made it, the database said so — and every rerun stops EXISTS, with the role on no removal record.
// Before 6a.7 the origin check (A's user, made after the receipt) adopted it.
for (const answered of [204, 201, 200]) {
  test('FIX4F-1 a role the database answered ' + answered + ' for, made by A after the receipt, is adopted', async () => {
    const w = sample(), role = permissionTable().roles.own, t = { kind: 'role', name: role.name, data: role.rights }
    await approve(w)
    const found = { name: t.name, id: id(62) }
    const key = 'routes:' + fingerprint(['make role', t])
    w.inventoryNow = () => ({ role: [found] })
    w.read = () => ({ roleid: found.id, name: t.name, createdon: '2026-12-15T09:00:02Z', _createdby_value: pair('A').user })
    const written = Date.parse('2026-12-15T09:00:01.700Z')
    // Control: the same receipt with the reply lost (no answer recorded) is adopted.
    w.store.put(key, { route: 'documented', pending: true, sent: true, written })
    assert.equal(await recoverRole(w, [found], role), found.id, 'control: the lost-reply receipt is adopted')
    // The same role, the same origin, but the database is on record as having answered success.
    w.store.put('ledger', [])
    w.store.put(key, { route: 'documented', pending: true, sent: true, written, answered })
    let adopted, code = 'none'
    try { adopted = await recoverRole(w, [found], role) } catch (e) { code = e.code }
    assert.equal(code, 'none', 'the role the database confirmed it made is refused for good, and is on no removal record')
    assert.equal(adopted, found.id)
  })
}

// F1, at the guard: the state above is what the guard itself leaves. The database answers the make 201 with the
// new role in the body (a reply form documentedReply does not take); the role now exists at the stand-in.
const groups = ['table', 'publisher', 'solution', 'app', 'role', 'flow', 'connection', 'plugin', 'sharing']
test('FIX4F-1b a make role answered 201 that the guard could not read is adopted on the rerun, not left on no record', async () => {
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter()
  w.store.put('state', { pin: app.id })
  w.store.put('ledger', [])
  const view = { ...pair('A'), control: pair('A').directory, surface: 'work', settled: true }
  const inventory = Object.fromEntries(groups.map(k => [k, []]))
  inventory.app = w.inventory
  Object.assign(w, { view, context, page, letter: 'A', live: inventory, seen: [],
    observe: () => structuredClone(view), list: () => structuredClone(inventory), evidence: r => w.seen.push(r),
    hosts: { maker, data: url, signin: 'https://signin.invalid', app: url, flow: maker },
    names: { role: ['Talon own', 'Talon none'], flow: ['Talon trial'] } })
  page.url = () => maker + '/environments/' + id(1) + '/home'
  context.pages = () => [page]
  context.route = async (_, fn) => { w.intercept = fn }
  context.routeWebSocket = async () => {}
  context.close = async () => { w.closed = true }
  prepare(w)
  w.store.put('route', gateRecord('A', 'the documented interface'))
  w.policy = readPolicy(w, 'A', { first: false, mode: 'act' })
  const made = { name: 'Talon own', id: id(62) }
  w.read = name => name === 'roleOrigin' ?
    { roleid: made.id, name: made.name, createdon: new Date(w.now() + 5000).toISOString(), _createdby_value: pair('A').user } :
    { UserId: pair('A').user, OrganizationId: id(7), BusinessUnitId: id(9) }
  const g = guard(w, 'A')
  await g.attach(context)
  await g.check(page)
  const own = permissionTable().roles.own
  const target = { kind: 'role', name: own.name, data: own.rights }
  const key = 'routes:' + fingerprint(['make role', target])
  const perform = async wire => {
    const req = { method: () => wire.method, url: () => wire.url, headers: () => wire.headers, postData: () => wire.body,
      frame: () => ({ page: () => page }), isNavigationRequest: () => false }
    context.emit('request', req)
    await w.intercept({ request: () => req, abort: () => {}, fulfill: () => {}, fetch: () => {
      inventory.role.push(made)
      return { status: () => 201, headers: () => ({}), json: () => ({ roleid: made.id, name: made.name }) }
    } })
    context.emit('requestfinished', req)
  }
  await assert.rejects(g.act(page, 'make role', target, { data: page, perform }), { code: 'SENT_UNCONFIRMED', status: 'FAILED' })
  const receipt = w.store.get(key)
  assert.equal(receipt.pending && receipt.sent && receipt.answered, 201, 'control: the receipt says sent and answered 201')
  assert.deepEqual(w.store.get('ledger').filter(x => x.kind === 'role'), [], 'control: the role this test made is on no removal record')
  // The rerun: the round asks recoverRole before making the role again.
  w.clock = { skewMs: 0 }
  w.inventoryNow = w.list
  const { answered, ...lost } = receipt
  w.store.put(key, lost)
  assert.equal(await recoverRole(w, inventory.role, own), made.id, 'control: with no answer on the receipt the same role is adopted')
  w.store.put('ledger', [])
  w.store.put(key, { ...lost, answered })
  let adopted, code = 'none'
  try { adopted = await recoverRole(w, inventory.role, own) } catch (e) { code = e.code }
  assert.equal(code, 'none', 'every rerun stops EXISTS; nothing removes the role by script')
  assert.equal(adopted, made.id)
})

// F2 — fix 5b. The widened list still knows a page by how it is spelt, and still lets the guard's route itself be
// taken away. A page put in an array, taken out by a computed pattern, or by Object.values, is an ordinary
// variable; on it, none of these members is refused. The first three remove the route or the listeners that
// notice an unrouted request, so "the route still sees every request" no longer holds.
const q = 'profileAt(profiles,"A")'
const tab = 'const [tab]=[' + q + '.maker];'
for (const line of [
  tab + 'const c=tab.context();c.unroute("**/*")',
  tab + 'const c=tab.context();c.removeAllListeners()',
  tab + 'const c=tab.context();c.newCDPSession(tab)',
  tab + 'const c=tab.context();c.setExtraHTTPHeaders({a:"b"})',
  tab + 'const c=tab.context();c.routeFromHAR("made-up.har")',
  tab + 'tab.once("response",r=>r.text())',
  tab + 'tab.addListener("response",r=>r.text())',
  tab + 'tab.waitForResponse("**/*").then(r=>r.text())',
  tab + 'tab.goBack()',
  tab + 'tab.inputValue("input")',
  'const k="mak"+"er";const {[k]:tab}=' + q + ';tab.goBack()',
  'const {["mak"+"er"]:tab}=' + q + ';tab.goBack()',
  'const tab=Object.values(' + q + ').at(0);tab.goBack()',
  'const tab=(0,' + q + '.maker);tab.goBack()',
  'const o={t:' + q + '.maker};o.t.goBack()',
]) {
  test('FIX4F-2 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source), [], 'control: the real file passes')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a page held outside the guard, or the removal of the guard\'s own route, passed')
  })
}

// F3 — fix 5a. The block is on the property named "request", not on the sender itself. The same sender is still
// held by the context under another name; a send through it meets no route and no failing getter.
// F4 — the consequence of F2's first line at run time: with the route removed, a change leaves the browser.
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
test('FIX4F-3 control, Chromium: the property named request is blocked on the context', async t => {
  const { context, g } = await guarded(t)
  assert.throws(() => context.request, { code: 'UNROUTED' }, 'control: the property itself is blocked')
  t.diagnostic('guard reason after the control: ' + g.reason())
})
test('FIX4F-3b Chromium: the sender reached by its other name sends nothing', async t => {
  const { origin, received, context } = await guarded(t)
  const hidden = context._initializer?.requestContext?._object
  assert.equal(typeof hidden?.post, 'function', 'control: the same sender is still held under another name')
  await hidden.post(origin + '/post', { data: 'made-up' }).catch(() => {})
  assert.deepEqual(received, ['GET ' + home], 'a POST no route saw arrived at the server')
})
test('FIX4F-4 Chromium: the guard\'s route cannot be taken off the context', async t => {
  const { received, context, page } = await guarded(t)
  await Promise.resolve().then(() => context.unroute('**/*')).catch(() => {})
  await page.evaluate(() => fetch('/post', { method: 'POST', body: 'made-up' }).catch(() => {})).catch(() => {})
  assert.deepEqual(received, ['GET ' + home], 'with the route removed a POST left the browser unchecked')
})
