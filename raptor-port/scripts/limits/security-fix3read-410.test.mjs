// Security third fix read (D1411), chat 410, of commit 28c4136474 (copy of
// 28c4136474). Each test asserts the SAFE behaviour and fails on that commit.
// Written in the exported copy only. No network: nothing leaves 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EventEmitter } from 'node:events'
import { world, approve, id, pair } from './fixtures.mjs'
import { fingerprint } from './limits-lib.mjs'
import { sample } from './limits-live-standin.mjs'
import { guard, structure } from './limits-guard.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// LOW (fix 10). The structure test still knows a member only by how it is
// spelt. Reflect.get, or a helper plus a computed key, reaches page.request or
// context.request, which the context route never sees (probe in real
// Chromium: 2 requests reached a local server, the route saw 0), carrying the
// profile's cookies. tap() presses a control and is not on the refused list.
for (const line of [
  "Reflect.get(Reflect.get(profileAt(profiles,'A'),'maker'),'request').post('https://x.invalid/')",
  "const pg=p=>p.maker;pg(profileAt(profiles,'A'))['req'+'uest'].post('https://x.invalid/')",
  "const pg=p=>p.maker;pg(profileAt(profiles,'A')).tap('#create')"]) {
  test('SF3-1 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a page reached outside the guard passed the structure test')
  })
}
// The spelling-proof fix: once the guard attaches, the context's and every
// page's request helper cannot be used at all.
test('SF3-1 after attach the request helper of the context and its pages is unusable', async () => {
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter()
  // As in Playwright 1.62.1, a retained sender goes through _innerFetch too.
  const helper = {
    async post() { return this._innerFetch({method: 'POST'}) },
    async _innerFetch() { return 'sent past the route' }
  }
  context.request = helper
  page.request = helper
  page.url = () => 'https://maker.invalid/'
  context.pages = () => [page]
  context.route = async () => {}
  context.routeWebSocket = async () => {}
  context.close = async () => {}
  const g = guard(w, 'A')
  await g.attach(context)
  const usable = []
  for (const [label, holder] of [['context', context], ['page', page]])
    try { if (Reflect.get(holder, 'request')) usable.push(label) } catch {}
  assert.deepEqual(usable, [], 'the request helper, which no route sees, is still usable after attach')
  await assert.rejects(helper.post(), {code: 'UNROUTED'})
})

// LOW (fix 1). A documented make that was sent and answered with an error
// made no role, but its receipt stays pending, sent and not refused. A role of
// the declared name that A then makes by hand (or made shortly before, when
// the PC's clock is behind Microsoft's) is adopted onto the ledger, then given
// rights, assigned to B or C and deleted at removal.
test('SF3-2 a role A made by hand after a refused, answered make is not adopted', async () => {
  const w = sample(), role = permissionTable().roles.own
  const t = { kind: 'role', name: role.name, data: role.rights }
  await approve(w)
  const key = 'routes:' + fingerprint(['make role', t]), hand = { name: t.name, id: id(65) }
  // Our request left (sent) and Microsoft answered it with an error: no role.
  w.store.put(key, { route: 'documented', pending: true, sent: true, written: 1000, answered: 403 })
  // The owner then makes the role by hand as A.
  w.inventoryNow = () => ({ role: [hand] })
  w.read = () => ({ roleid: hand.id, name: t.name, createdon: new Date(5000).toISOString(),
    _createdby_value: pair('A').user })
  let adopted
  try { adopted = await recoverRole(w, [hand], role) } catch (e) { adopted = e.code }
  assert.equal(adopted, 'EXISTS', 'a role no request of ours made was adopted onto the ledger')
})
