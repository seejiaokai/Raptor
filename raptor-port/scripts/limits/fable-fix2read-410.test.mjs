// Proofs for the fresh Fable read of the second fix, commit 16e014cd4 (chat 410, Order 6a.5). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { id, trial } from './fixtures.mjs'
import { sample, prepare, gateRecord } from './limits-live-standin.mjs'
import { byRoute, liveReads } from './limits-live.mjs'
import { beforeKey } from './limits-guard-live.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
import { Refusal, connectionId } from './limits-lib.mjs'
import { generatedFiles } from './limits-send.mjs'
import { structure } from './limits-guard.mjs'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 18. byRoute() writes "pending" before anything is sent. A documented "make role" that stops before
// its request leaves (the database sign-in ended: DATA_SIGNIN_NEEDED at the WhoAmI read inside documentedRequest;
// or Microsoft refused it: ROUTE_NO_SWITCH) leaves that mark with no role at Microsoft. recoverRole() then answers
// EXISTS on every later round — nothing exists, nothing can be adopted, and no command clears the mark.
test('FIX2F-1 a documented make-role that never left does not stop every later round with EXISTS', async () => {
  const w = sample(), role = permissionTable().roles.own
  w.store.put('route', gateRecord('A', 'the documented interface'))
  const target = { kind: 'role', name: role.name, data: role.rights }
  await assert.rejects(byRoute(w, 'make role', target, 'documented', {
    documented: async () => { const e = new Refusal('DATA_SIGNIN_NEEDED'); e.status = 'STOPPED'; throw e } }),
  { code: 'DATA_SIGNIN_NEEDED' })
  w.inventoryNow = () => ({ role: [] })
  let code = 'none', existing
  try { existing = await recoverRole(w, [], role) } catch (e) { code = e.code }
  assert.equal(code, 'none', 'no role of that name exists at Microsoft, yet the round stops EXISTS — now and on every rerun')
  assert.equal(existing, undefined)
})

// F1, second half — the same mark is all that lets a role be adopted by name. It is written before the request
// leaves, so it does not show that this test made anything. A role of the declared name that appears after a
// make that never left is taken onto the ledger, and later has its rights replaced and is deleted.
test('FIX2F-2 a role is adopted by name only when the pending make is known to have left', async () => {
  const w = sample(), role = permissionTable().roles.own
  w.store.put('route', gateRecord('A', 'the documented interface'))
  const target = { kind: 'role', name: role.name, data: role.rights }
  await assert.rejects(byRoute(w, 'make role', target, 'documented', {
    documented: async () => { throw new Refusal('ACCOUNT') } }), { code: 'ACCOUNT' })
  const other = { name: role.name, id: id(64) }
  w.inventoryNow = () => ({ role: [other] })
  let adopted
  try { adopted = await recoverRole(w, [other], role) } catch { adopted = undefined }
  assert.equal(adopted, undefined, 'the make-role request never left, and a role this test did not make is now on its ledger')
  assert.ok(!(w.store.get('ledger') ?? []).some(x => x.id === other.id))
})

// F2 — fix 17. session() now has each letter read the database's whole user list in its own profile. The plan
// (§2.2) reads that list in the admin's profile; what B and C may read of it is try E1's open question, and their
// test roles hold rights on the three Talon tables only. If Microsoft refuses B the list, B can never finish
// signin-data, bind, observe or the round's recheck. The stand-in below refuses the list to B alone.
test('FIX2F-3 the database account of B is checked without B itself having to read the whole user list', async () => {
  const w = prepare(sample())
  w.store.put('cBefore', { settings: beforeKey(trial), added: false })
  const ask = w.ask.bind(w), asked = []
  w.ask = async (letter, name, request, slots) => {
    asked.push(letter + ' ' + name)
    if (letter !== 'A' && name === 'systemusers') throw new Refusal('FORM')
    return ask(letter, name, request, slots)
  }
  const io = liveReads(w)
  await io.session('A')
  let code = 'none'
  try { await io.session('B') } catch (e) { code = e.code }
  assert.ok(asked.includes('A systemusers'), 'control: the admin read the list')
  assert.equal(code, 'none', 'B is the right account (WhoAmI matched) and the session still stops because B may not list users')
})

// F3 — fix 10. The data file keeps one accepted text per addition for the file every addition rewrites
// (.power/appschemas/dataSourcesInfo.ts), and the latest addition's text wins. C3's text leaves out C1's source, so
// once both flows are added the accepted file cannot name both — while each accepted service reads its own name
// from that file. The stand-ins write the same data file back, so no committed test can see it.
test('FIX2F-4 after every addition the accepted shared file names every accepted service\'s data source', () => {
  const accepted = {}
  const names = []
  for (const a of ['talon_day', 'talon_item', 'talon_event', 'WhoAmI', 'C1', 'C3']) {
    const files = generatedFiles(a, ['C1', 'C3'].includes(a) ? id(80) : undefined)
    const service = Object.keys(files).find(k => k.startsWith('generated/services/'))
    names.push(files[service].match(/dataSourceName = '([^']+)'/)[1])
    Object.assign(accepted, files)
  }
  const shared = accepted['.power/appschemas/dataSourcesInfo.ts']
  for (const name of names) assert.ok(shared.includes(name + ':'),
    name + ' is read by its accepted service and is missing from the accepted shared file')
})

// F4 — fix 9. The structure test now names a page by its spelling and by an alias. A page handed to a function is
// still not known as a page: the browser's own sender (not seen by the guard's route), typing, and a second kind
// of click pass. So does a page reached by a computed name.
for (const line of ['const f=tab=>tab.request.post("https://example.invalid/",{data:{}});f(profiles.A.maker)',
  'const f=tab=>tab.keyboard.type("made-up");f(profiles.A.maker)',
  'const f=tab=>tab.dblclick("button");f(profiles.A.maker)',
  'const f=tab=>tab.addScriptTag({content:"fetch(1)"});f(profiles.A.maker)',
  'const f=tab=>tab.unrouteAll();f(profiles.A.maker)',
  'const k="maker";const tab=profiles.A[k];tab.reload()']) {
  test('FIX2F-5 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a send outside the guard, typing or a page touch, reached through a function argument or a computed name, passed')
  })
}

// F5 — fix 11. When both saves succeed (the lost update K1 exists to find) the fresh read is compared with the
// reply that came back last. Two saves fired together can answer in the other order than they were saved. Then
// K1 stops with ROW instead of reporting the double.
for (const lateFirst of [false, true]) test('FIX2F-6 K1 reports a double when the save that landed last answers ' +
  (lateFirst ? 'first' : 'last (control, passes)'), async () => {
  const rows = new Map()
  let next = 0, clock = 0
  const copy = x => JSON.parse(JSON.stringify(x))
  const x = { day: 'talon_day', capabilities: { conditional: false }, now: () => ++clock,
    create: (table, title) => ({ table, action: 'create', data: { title } }),
    async write(a, cmd) {
      if (cmd.action === 'create') {
        const row = { table: cmd.table, id: 'row' + next++, version: 1, data: { ...cmd.data } }
        rows.set(row.id, row)
        return { status: 'success', id: row.id, row: copy(row) }
      }
      const row = rows.get(cmd.id)
      row.version++
      row.data = { ...cmd.data }
      const reply = { status: 'success', id: row.id, row: copy(row) }
      // The first save to land answers late; the last to land answers at once.
      if (row.version === (lateFirst ? 2 : 3)) await new Promise(r => setTimeout(r, 5))
      return reply
    },
    fresh: async (a, t, i) => copy(rows.get(i)),
    read: async (a, t, i) => ({ status: 'success', row: copy(rows.get(i)) }),
    async race(order, read, write) {
      const held = []
      for (const a of order) held.push(await read(a))
      return Promise.all(order.map((a, i) => write(a, held[i])))
    } }
  let result, code = 'none'
  try { result = await scripts.K1(x) } catch (e) { code = e.code ?? e.message }
  assert.equal(code, 'none', 'both saves succeeded and the later one stands — a double — and K1 stopped instead of saying so')
  assert.equal(result.observations.doubles, 30)
  assert.equal(result.before, 'not possible')
})

// F7 — fix 1. The writer line passes when it begins "the Opus chat (chat <number>)," — whatever follows the comma.
test('FIX2F-8 a writer line that says a script wrote the record does not open the documented route', async () => {
  const { routeGate } = await import('./limits-live.mjs')
  const w = sample(), target = { kind: 'role', name: 'Talon own' }
  const record = written_by => ({ ...gateRecord('A', 'the documented interface'), written_by })
  w.store.put('route', record('the Opus chat (chat 402), by hand from his reply in chat — never by a script of the build'))
  assert.equal(routeGate(w, 'make role', target), 'documented', 'control: the real sentence opens it')
  w.store.put('route', record('the Opus chat (chat 402), written by a script of the build'))
  assert.throws(() => routeGate(w, 'make role', target), { code: 'ROUTE_CLOSED' })
})

// F6 — fix 18. The connection-name form holds one prefix, which may not be empty. The test makes two connections,
// a database one and a Teams one, and a name with no prefix (32 letters and digits) is a form Microsoft uses.
test('FIX2F-7 the reviewed connection-name form can hold both connectors and a name with no prefix', () => {
  const hex = 'ab'.repeat(16)
  assert.ok(connectionId(hex, { prefix: '', format: 'compact' }), 'a bare 32-character name cannot be described')
  const both = [{ prefix: 'shared-teams-', format: 'compact' }, { prefix: 'shared-commondataser-', format: 'compact' }]
  assert.ok(connectionId('shared-teams-' + hex, both) && connectionId('shared-commondataser-' + hex, both),
    'one form with one prefix cannot pass the two connections this test makes')
})
