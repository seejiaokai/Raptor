// Security second fix read (D1411), chat 410, of commit 16e014cd4 (copy of
// ce71eb70f). Each test asserts the SAFE behaviour and fails on that commit.
// Written in the exported copy only. No network: nothing leaves 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { id, approve } from './fixtures.mjs'
import { current, Refusal } from './limits-lib.mjs'
import { sample, prepare, mark, gateRecord } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { structure } from './limits-guard.mjs'
import { byRoute } from './limits-live.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// LOW (fix 7). His click's body check finds an environment only as a 32-hex or
// GUID token, or as hex right after "environments/". The test tenant's default
// environment ("Default-" + the tenant id, whose GUID is on the known list) and
// the 30.2 split form of another environment's id both pass.
test('SFF410-1 his connection click refuses a body naming the default or another environment in any form', async () => {
  const w = prepare(sample()), full = w.store.get('hosts')
  await approve(w)
  full.hisClick = [{ method: 'PUT', host: 'maker', path: '/connections/new' }]
  full.hosts.find(x => x.kind === 'maker').changes = true
  w.store.put('hosts', full)
  w.store.put('lists', { ...w.store.get('lists'), hosts: mark(full) })
  const page = {}, p = readPolicy(w, 'A', { first: false, mode: 'act' })
  const req = body => ({ method: () => 'PUT', url: () => 'https://maker.invalid/connections/new', postData: () => body,
    headers: () => ({}), frame: () => ({ page: () => page }) })
  const { destination } = current(w)
  const click = body => { p.endConnection(); p.connection(page); return p.check(req(body), 'connection') }
  const env = x => JSON.stringify({ properties: { environment: { id: '/providers/Microsoft.PowerApps/environments/' + x, name: x } } })
  // Control: the bound environment passes, so a refusal below is about the body.
  assert.ok(click(env(destination.environment)))
  const other = id(77).replaceAll('-', '')
  const split = JSON.stringify({ properties: { endpoint:
    'https://' + other.slice(0, 30) + '.' + other.slice(30) + '.environment.api.powerplatform.com/' } })
  const passed = []
  for (const [label, body] of [['default', env('Default-' + destination.tenant)], ['split', split]])
    try { click(body); passed.push(label) } catch {}
  assert.deepEqual(passed, [], 'a change naming the default or another environment passed his click')
})

// LOW (fix 18). byRoute marks a documented make pending before the step runs
// and never clears it when the step fails before sending. recoverRole then
// adopts any role of the declared name onto the ledger, though no request left.
// The ledger row is later given rights, given to B or C, and deleted.
test('SFF410-2 a make that failed before sending cannot adopt a role this test did not make', async () => {
  const w = sample(), role = permissionTable().roles.own
  w.store.put('route', gateRecord('A', 'the documented interface'))
  const t = { kind: 'role', name: role.name, data: role.rights }
  // The documented step refuses before anything is sent (an account check, a
  // database sign-in that expired at the WhoAmI read, a closed route...).
  await assert.rejects(byRoute(w, 'make role', t, 'documented', {
    documented: async () => { throw new Refusal('ACCOUNT') } }), { code: 'ACCOUNT' })
  // A role of that name appears that this test never made (made by hand, or
  // left by someone else in the test environment).
  const foreign = { name: role.name, id: id(64) }
  w.inventoryNow = () => ({ role: [foreign] })
  let adopted
  try { adopted = await recoverRole(w, [foreign], role) } catch (e) { adopted = e.code }
  assert.equal(adopted, 'EXISTS', 'a role no request of ours made was adopted onto the ledger')
  assert.ok(!(w.store.get('ledger') ?? []).some(x => x.id === foreign.id))
})

// LOW (fix 9). The structure test knows a page by its spelling. A page handed
// to a helper as an argument, or reached by a computed key, has a receiver it
// does not know, and page.request (not seen by the context route, with the
// profile's cookies) or $eval (script in the page) passes. Checked in real
// Chromium in the probe: page.request.post reached a local server with the
// context route aborting everything, and the route never saw it.
for (const line of [
  'const send=pg=>pg.request.post("https://x.invalid/");send(profiles.A.maker)',
  'const reach=pg=>pg.$eval("body",b=>b.innerHTML);reach(profiles.A.maker)',
  'const p2=profiles.A["mak"+"er"];p2.request.post("https://x.invalid/")']) {
  test('SFF410-3 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a page reached outside the guard passed the structure test')
  })
}
