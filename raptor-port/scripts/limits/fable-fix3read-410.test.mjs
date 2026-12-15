// Proofs for the fresh Fable read of the third fix, commit 28c4136474 (chat 410, Order 6a.6). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason; controls say so in their names.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EventEmitter } from 'node:events'
import { world, approve, id, pair, url, app, tables } from './fixtures.mjs'
import { sample, prepare, home, maker } from './limits-live-standin.mjs'
import { readPolicy, addressKey } from './limits-guard-live.mjs'
import { guard, structure } from './limits-guard.mjs'
import { fingerprint } from './limits-lib.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
import { practiceDriver, practicePage } from './limits-acting.mjs'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 7. The database sign-in mode now passes, on the maker's address, only the one home document. That mode
// stays on while signPage() returns to the work page and until finishPersonal()/leave() has read the account,
// tenant and environment off that page. So the work page's own scripts and styles are refused (HOST) on exactly
// the load those fields are read from. The maker sign-in step loads the same files (the control below).
const request = (address, type, page) => ({ method: () => 'GET', url: () => address, postData: () => null,
  headers: () => ({}), resourceType: () => type, isNavigationRequest: () => type === 'document',
  frame: () => page.frame })
function signedInAgain() {
  const w = prepare(sample())
  w.store.put('lookAddress', addressKey(w))
  const p = readPolicy(w, 'A', { first: true, mode: 'observe' })
  const dataPage = {}, makerPage = { url: () => maker + home }
  dataPage.frame = { page: () => dataPage }
  dataPage.mainFrame = () => dataPage.frame
  makerPage.frame = { page: () => makerPage }
  p.silence()
  p.dataSignin(dataPage, url)
  const post = { ...request(url + '/', 'document', dataPage), method: () => 'POST', postData: () => 'test=made-up',
    headers: () => ({ 'content-type': 'application/x-www-form-urlencoded', origin: 'https://signin.invalid' }) }
  return { p, makerPage, post }
}
test('FIX3F-1 after the database sign-in the work page it returns to may load its own script and style', async () => {
  const { p, makerPage, post } = signedInAgain()
  await p.reply(p.check(post, 'signin-data'), { status: () => 200, headers: () => ({}) })
  assert.ok(p.completed(), 'control: the sign-in is complete')
  p.endData(makerPage)
  assert.ok(p.check(request(maker + home, 'document', makerPage), 'signin-data'), 'control: the home document passes')
  for (const [address, type] of [[maker + '/static/app.js', 'script'], [maker + '/static/app.css', 'stylesheet'],
    ['https://assets.invalid/app.js', 'script']]) {
    const fresh = readPolicy(prepare(sample()), 'A', { first: true, mode: 'observe' })
    assert.ok(fresh.check(request(address, type, makerPage), 'signin'), 'control: the maker sign-in step loads ' + address)
    let code = 'passed'
    try { p.check(request(address, type, makerPage), 'signin-data') } catch (e) { code = e.code }
    assert.equal(code, 'passed', address + ' is refused while the work page loads, before its account fields are read')
  }
})

// F2 — fix 8. The placeholder row is written before his click and replaced only when one new connection is
// confirmed. When he says no (or the wait ends) and the checked inventory afterwards shows no new connection,
// the placeholder stays. Nothing removes it, and removeMade() refuses while any row is unconfirmed (APP_DELTA):
// one declined click and the test can no longer remove by script what it made at Microsoft.
const role = { kind: 'role', name: 'Talon own', id: id(71), operation: 'make role' }
const groups = ['table', 'publisher', 'solution', 'app', 'role', 'flow', 'connection', 'plugin', 'sharing']
async function browser(letter = 'A') {
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter()
  w.store.put('state', { pin: app.id })
  w.store.put('ledger', [role])
  const view = { ...pair(letter), control: pair(letter).directory, selected: role.id, surface: 'work', settled: true }
  const inventory = Object.fromEntries(groups.map(k => [k, []]))
  inventory.role.push(role)
  inventory.app = w.inventory
  Object.assign(w, { view, context, page, letter, live: inventory, seen: [],
    observe: () => structuredClone(view), list: () => structuredClone(inventory), evidence: r => w.seen.push(r),
    hosts: { maker, data: url, signin: 'https://signin.invalid', app: url, flow: maker },
    names: { role: ['Talon own', 'Talon none'], flow: ['Talon trial'] } })
  page.url = () => maker + '/environments/' + id(1) + '/home'
  context.pages = () => [page]
  context.route = async () => {}
  context.routeWebSocket = async () => {}
  context.close = async () => { w.closed = true }
  w.g = guard(w, letter)
  await w.g.attach(context)
  await w.g.check(page)
  return w
}
test('FIX3F-2 a connection click he declines, with a checked inventory showing nothing new, leaves no row that bars removal', async () => {
  const w = await browser()
  let reads = 0
  const list = w.list
  w.list = () => { reads++; return list() }
  await assert.rejects(w.g.approveConnection(w.page, () => false), { status: 'FAILED' })
  assert.ok(reads >= 2, 'control: the inventory was read before and after his click')
  assert.deepEqual(w.live.connection, [], 'control: no connection exists at the stand-in')
  assert.deepEqual(w.store.get('ledger').filter(x => x.unconfirmed), [],
    'nothing was made, the inventory was read and equal, and a row stays that removeMade() refuses on for good')
})

// F3 — fix 1. The role's creation time must be later than the receipt's. The receipt holds the PC's clock in
// milliseconds; the database gives createdon to the whole second. A role this test made 200 ms after the receipt
// was written reads as made up to a second before it, and the round stops EXISTS on every rerun.
test('FIX3F-3 a role made in the same second as its receipt is adopted (createdon is given to the second)', async () => {
  const w = sample(), made = permissionTable().roles.own, t = { kind: 'role', name: made.name, data: made.rights }
  await approve(w)
  const key = 'routes:' + fingerprint(['make role', t]), found = { name: t.name, id: id(62) }
  const written = Date.parse('2026-12-15T09:00:01.700Z')
  w.store.put(key, { route: 'documented', pending: true, sent: true, written })
  w.inventoryNow = () => ({ role: [found] })
  // Made at 09:00:01.900 by A's user; the database reports the second.
  w.read = () => ({ roleid: found.id, name: t.name, createdon: '2026-12-15T09:00:01Z', _createdby_value: pair('A').user })
  let adopted, code = 'none'
  try { adopted = await recoverRole(w, [found], made) } catch (e) { code = e.code }
  assert.equal(code, 'none', 'the role this test made is refused as older than its own receipt')
  assert.equal(adopted, found.id)
})

// F4 — fix 6. M1 now times delivery only from a save time on the reply. In the live join nothing sets one: the
// practice page's reply holds the saved row and no save time (only the stand-in adds savedAt). So every live M1
// reports the delivery time "unmeasured", though each row's own creation time and each message's time are known.
test('FIX3F-4 M1 gives a delivery time from the reply the live practice page gives (a saved row, no savedAt)', async () => {
  const w = world()
  await approve(w)
  w.pages = { B: practicePage(() => {}, () => {}) }
  await w.pages.B.start()
  w.store.put('ledger', [{ kind: 'row', name: tables[0], fixture: true, owner: 'A', id: id(20) }])
  let now = Date.parse('2026-12-15T09:00:00Z')
  w.now = () => now
  const driver = practiceDriver(w, { step(a, op, t, c) {
    now += 1000
    const createdon = new Date(now).toISOString().replace('.000', '')
    driver.noteDispatch(a)
    return { success: true, data: { ...c.data, talon_eventid: id(now % 100000), createdon,
      versionnumber: 1, _createdby_value: pair(a).user, _ownerid_value: pair(a).user, _talon_dayid_value: id(20) } }
  } })
  await driver.begin('M1')
  const x = driver.api()
  const rows = [], messages = []
  const r = await scripts.M1({ ...x, skewMs: 0, messages, async write(a, c) {
    const reply = await x.write(a, c)
    rows.push(reply.row)
    messages.push({ recipient: 'C', text: c.data.title, at: now + 2000 })
    return reply
  }, fresh: () => rows[0], deliver() { now += 2000 }, scan: () => rows, reopen() {}, flowEvidence() {} })
  assert.equal(r.observations.count, 151, 'control: every message arrived with its own time')
  // 6a.10: the page supplies only the second. The actual save can be
  // anywhere inside it, so the delay is greater than 1 s and at most 2 s.
  assert.deepEqual(r.observations.deliveryTime, { low: 1000, high: 2000 })
  assert.deepEqual(r.observations.delays, Array(151).fill({ low: 1000, high: 2000 }))
})

// F5 — fix 10. My six lines are named now. The test still knows a page by how it is spelt: a profile fetched by
// the new helper, handed on by a name the test does not list, can still send, type, read the page and listen.
const pg = 'bodyOf(profileAt(profiles,"A"))'
for (const line of ['const f=tab=>tab["req"+"uest"].post("https://example.invalid/");f(Reflect.get(profileAt(profiles,"A"),"maker"))',
  'const f=tab=>tab["key"+"board"]["ty"+"pe"]("made-up");f(Reflect.get(profileAt(profiles,"A"),"maker"))',
  'const q=profileAt(profiles,"A");const k="maker";q[k].reload()',
  pg + '.content()', pg + '.on("response",r=>r.text())', pg + '.setInputFiles("input","made-up")',
  pg + '.selectOption("select","made-up")', pg + '.tap("button")', pg + '.reload()']) {
  test('FIX3F-5 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a send outside the guard, typing, a page read or a page touch passed')
  })
}
