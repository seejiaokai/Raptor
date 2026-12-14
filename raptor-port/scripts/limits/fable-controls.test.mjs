// Companion checks for the corrected retry and id comparison rules.
import test from 'node:test'
import assert from 'node:assert/strict'
import { world, staged, approve, app, id, cfg, tables } from './fixtures.mjs'
import { removeMade } from './limits-guard.mjs'

test('control for FABLE-4: the second set-up stays blocked with the original app recorded', async () => {
  const w = await staged('empty')
  w.after = () => { w.inventory.push({ ...app }); throw new Error('reply lost') }
  await w.command('init')
  delete w.files[cfg]
  w.after = () => { w.inventory.push({ ...app, id: id(21) }); w.plant({ appId: id(21) }) }
  const again = await w.command('init')
  assert.equal(again.code, 'PUBLISH_OUTSTANDING')
  assert.equal(w.inventory.filter(a => a.name === 'Talon limits').length, 1)
  assert.deepEqual((w.store.get('ledger') ?? []).map(x => x.id), [app.id])
})

for (const [label, spell] of [['small letters', x => x], ['capitals', x => x.toUpperCase()]]) {
  test('control for FABLE-7: hosting id in ' + label, async () => {
    const w = world()
    w.privateValues.LT_HOSTING_APP_ID = spell(id(6))
    await approve(w)
    for (const args of [['init'], ['bring-in'], ...tables.map(t => ['add-table', t]), ['add-identity-query']]) {
      assert.equal((await w.command(...args)).status, 'DONE')
    }
    w.inventoryNow = () => ({ app: structuredClone(w.inventory), table: [], publisher: [], solution: [], role: [],
      flow: [], connection: [], plugin: [] })
    await assert.doesNotReject(removeMade(w))
  })
}
