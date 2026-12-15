// Third fix read (Opus seat), chat 410, of commit 28c4136474. Made-up values only; nothing leaves 127.0.0.1.
// Each test states the safe or intended behaviour and fails on that commit for its stated reason. Not in index.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer as httpsServer } from 'node:https'
import { generateKeyPairSync, sign } from 'node:crypto'
import { EventEmitter, once } from 'node:events'
import { chromium } from 'playwright'
import { world, approve, id, pair, url, app } from './fixtures.mjs'
import { sample, prepare, fixtures, answers, home, maker } from './limits-live-standin.mjs'
import { guard, profileOptions, structure } from './limits-guard.mjs'
import { recoverRole } from './limits-tries.mjs'
import { permissionTable } from './limits-perms.mjs'
import { fingerprint } from './limits-lib.mjs'
const at = name => new URL('./' + name, import.meta.url).href

// ---------------------------------------------------------------------------
// OF3-1. Fix 7 limits signin-data to the sign-in hosts, the database root and
// the maker home document. The return to the maker home inside signPage runs
// while that rule holds, so every script, style and image the home page needs
// is refused HOST. A maker page that draws its account details from a script
// (as a single-page maker portal does) is then blank, and finishSign's details
// check ends ACCOUNT — on the signin-data step and on every silent renewal.
// The committed chain's maker home is plain HTML, so no committed test sees it.
function certificate() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const der = (tag, ...parts) => {
    const body = Buffer.concat(parts), n = body.length
    return Buffer.concat([Buffer.from([tag, ...(n < 128 ? [n] : [130, n >> 8, n & 255])]), body])
  }
  const seq = (...parts) => der(48, ...parts)
  const algorithm = seq(der(6, Buffer.from('2a864886f70d01010b', 'hex')), der(5))
  const subject = seq(der(49, seq(der(6, Buffer.from('550403', 'hex')), der(12, Buffer.from('test.invalid')))))
  const tbs = seq(der(2, Buffer.of(1)), algorithm, subject,
    seq(...['240101000000Z', '350101000000Z'].map(t => der(23, Buffer.from(t)))), subject,
    publicKey.export({ type: 'spki', format: 'der' }))
  const cert = seq(tbs, algorithm, der(3, Buffer.of(0), sign('sha256', tbs, privateKey)))
  return { key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    cert: '-----BEGIN CERTIFICATE-----\n' + cert.toString('base64') + '\n-----END CERTIFICATE-----' }
}
async function scriptedChain(t) {
  const { visit, liveIO } = await import(at('limits-live.mjs'))
  const w = prepare(sample()), profiles = {}, arrivals = []
  delete w.standIn
  const io = liveIO({ store: w.store, readPrivate: w.readPrivate }, profiles)
  const server = httpsServer(certificate(), (req, res) => {
    const { actor, originhost } = req.headers
    const address = 'https://' + originhost + req.url
    arrivals.push([actor, req.method, address])
    const html = body => { res.setHeader('content-type', 'text/html'); res.end('<link rel="icon" href="data:,">' + body) }
    if (address === maker + home) return html('<div id="home" role="heading">Private label</div><script src="/app.js"></script>')
    if (address === maker + '/app.js') {
      // The page draws the account details the way a script-built maker portal does.
      const p = pair(actor)
      res.setHeader('content-type', 'text/javascript')
      return res.end('for (const [k, v] of ' + JSON.stringify(Object.entries({ directory: p.directory,
        environment: p.environment, tenant: p.tenant, control: p.directory })) +
        ') { const d = document.createElement("div"); d.id = k; d.textContent = v; document.body.append(d) }\n' +
        'fetch("' + fixtures.environment.url + '").catch(()=>{})')
    }
    if (address === url + '/' && req.method === 'GET') return html('<a href="https://signin.invalid/reply">Continue</a>')
    if (address === 'https://signin.invalid/reply')
      return html('<form action="' + url + '/" method="post"><input name="test" value="made-up"></form><script>document.forms[0].submit()</script>')
    if (address === url + '/' && req.method === 'POST') return html('Finished')
    const name = Object.keys(fixtures).find(k => fixtures[k].url === address.replace(id(10), id(11)).replace(id(12), id(11)))
    const result = name === 'WhoAmI' ? { ...w.replies.WhoAmI, UserId: pair(actor).user } :
      address.endsWith('=more') ? w.replies.more : w.replies[name] ?? answers[name]
    res.setHeader('access-control-allow-origin', maker)
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(result ?? {}))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections(); server.close() })
  const b = await chromium.launch({ args: [...profileOptions().args, '--disable-background-networking',
    '--host-resolver-rules=MAP *.invalid 127.0.0.1:' + server.address().port + ', MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  t.after(() => b.close())
  async function open(a, options) {
    const src = io.profileIO(a, options), g = guard(src, a)
    const c = await b.newContext({ ...profileOptions(), ignoreHTTPSErrors: true })
    const page = await c.newPage()
    page.setDefaultTimeout(3500)
    const route = c.route.bind(c)
    c.route = (pattern, handle) => route(pattern, r => {
      const req = r.request(), u = new URL(req.url())
      return handle({ request: () => req, abort: () => r.abort(), fulfill: o => r.fulfill(o),
        fetch: o => r.fetch({ ...o, url: 'https://127.0.0.1:' + server.address().port + u.pathname + u.search,
          headers: { ...req.headers(), originhost: u.hostname, actor: a } }) })
    })
    await g.attach(c)
    return profiles[a] = { letter: a, maker: page, policy: src.policy, guard: g, close: () => c.close() }
  }
  const run = async (op, a = 'A') => {
    try {
      return await visit(io, profiles, op, a, open, async p => {
        if (op !== 'signin-data') return
        await p.data.getByText('Continue').click()
        const until = Date.now() + 3000
        while (!arrivals.some(x => x[0] === a && x[1] === 'POST' && x[2] === url + '/') && Date.now() < until)
          await new Promise(r => setTimeout(r, 25))
        await new Promise(r => setTimeout(r, 600))
      })
    } finally {
      for (const key of Object.keys(profiles)) { await profiles[key].close(); delete profiles[key] }
    }
  }
  return { run, arrivals }
}
test('OF3-1 signin-data ends well when the maker home draws its details from a script', { timeout: 60000 }, async t => {
  const { run, arrivals } = await scriptedChain(t)
  await run('signin')
  await run('first-look')
  assert.ok(arrivals.some(x => x[2] === maker + '/app.js'), 'control: the maker home loads its script outside signin-data')
  const before = arrivals.length
  let code = 'none'
  try { await run('signin-data') } catch (e) { code = e.code ?? e.name }
  assert.ok(arrivals.slice(before).some(x => x[1] === 'POST' && x[2] === url + '/'), 'control: the sign-in reply reached the database root')
  assert.equal(code, 'none', 'the database sign-in went through, but the maker home it returns to could not load its script, ' +
    'so the details check ended the step — and the same happens on every silent renewal')
})

// ---------------------------------------------------------------------------
// The guard test's own in-memory browser, reduced to what approveConnection needs.
async function browser() {
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter()
  w.store.put('state', { pin: app.id })
  w.store.put('ledger', [])
  const view = { ...pair('A'), control: pair('A').directory, surface: 'work', settled: true }
  const groups = ['table', 'publisher', 'solution', 'app', 'role', 'flow', 'connection', 'plugin', 'sharing']
  const live = Object.fromEntries(groups.map(k => [k, []]))
  live.app = w.inventory
  const host = 'https://maker.invalid'
  Object.assign(w, { view, context, page, live, seen: [], observe: () => structuredClone(view), list: () => structuredClone(live),
    evidence: r => w.seen.push(r), hosts: { maker: host, data: host, signin: 'https://signin.invalid', app: host, flow: host } })
  page.url = () => host + '/environments/' + id(1) + '/home'
  context.pages = () => [page]
  context.route = async () => {}
  context.routeWebSocket = async () => {}
  context.close = async () => { w.closed = true }
  w.g = guard(w, 'A')
  await w.g.attach(context)
  await w.g.check(page)
  return w
}

// OF3-2. Fix 8 writes an unconfirmed placeholder before his click and replaces
// it only when a checked inventory shows exactly one new connection. When the
// checked inventory after the click shows none (he declined, or the wait ended
// before he made it), nothing replaces or clears the placeholder. removeMade
// refuses APP_DELTA while any ledger row is unconfirmed, so one declined click
// blocks the removal of everything the test made, for good.
test('OF3-2 a connection click that made nothing, by a checked inventory, leaves no unconfirmed row', async () => {
  const w = await browser()
  await assert.rejects(w.g.approveConnection(w.page, () => false), { status: 'FAILED' })
  assert.deepEqual(w.live.connection, [], 'control: no connection exists')
  assert.deepEqual((w.store.get('ledger') ?? []).filter(x => x.unconfirmed), [],
    'a checked inventory showed no new connection, yet an unconfirmed row is left and removal refuses APP_DELTA')
})

// ---------------------------------------------------------------------------
// OF3-3. Fix 1 adopts a lost role only when its creation time is later than
// the receipt's written time. The receipt is the PC's clock in milliseconds;
// the database's createdon is the server's clock, kept to the whole second.
// A role that this very request made 250 ms after the receipt carries a
// createdon of the same whole second, earlier than the receipt, and is
// refused EXISTS — left at Microsoft with nothing on file to remove it.
test('OF3-3 a lost role made by the sent request within the same second as its receipt is adopted', async () => {
  const w = sample()
  await approve(w)
  const role = permissionTable().roles.own
  const target = { kind: 'role', name: role.name, data: role.rights }
  const key = 'routes:' + fingerprint(['make role', target])
  const written = Date.parse('2026-12-15T10:00:00.700Z')
  w.store.put(key, { route: 'documented', pending: true, written, sent: true })
  const made = { name: role.name, id: id(64) }
  w.inventoryNow = () => ({ role: [made] })
  const A = pair('A').user
  // The server made the role at 10:00:00.950, 250 ms after the receipt; it reports the whole second 10:00:00.
  w.read = async (name, args) => {
    assert.equal(name, 'roleOrigin')
    assert.equal(args.id, made.id)
    return { roleid: made.id, name: role.name, _createdby_value: A, createdon: '2026-12-15T10:00:00Z' }
  }
  let adopted, code
  try { adopted = await recoverRole(w, [made], role) } catch (e) { code = e.code }
  assert.equal(code, undefined, 'the role the sent request made was refused EXISTS because createdon has no milliseconds')
  assert.equal(adopted, made.id)
})

// ---------------------------------------------------------------------------
// OF3-4. Fix 10 refuses a page member passed as an argument, and a fixed list
// of members on any receiver. A function that returns the page is not seen,
// and the page's other actions are not on the list.
for (const line of [
  "const pick=x=>x.maker;const btn=pick(profiles.A).getByRole('button');btn.tap()",
  "const pick=x=>x.maker;const box=pick(profiles.A).locator('input');box.pressSequentially('x')",
  "const pick=x=>x.maker;const box=pick(profiles.A).locator('input');box.setChecked(true)",
  "const pick=x=>x.maker;const tab=pick(profiles.A);tab.addInitScript(\"fetch('https://other.invalid/')\");tab.reload()",
]) test('OF3-4 the structure test names a page returned from a helper: ' + line, () => {
  const source = readFileSync(new URL(at('limits-live.mjs')), 'utf8')
  assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
    'a page laundered through a helper was touched outside the guard')
})

// ---------------------------------------------------------------------------
// OF3-5. Fix 6 times M1's delivery only from a save time the page reports
// (result.savedAt). The live page's create answer is the generated service's
// {success, data} (harness-src/data.mjs), which carries no save time, so at the
// sitting every delay is 'unmeasured' and M1 reports no delivery time at all.
// The stand-in reports savedAt, so no committed test sees it.
test('OF3-5 M1 still measures delivery when the page reports no save time, as the live page does', async () => {
  const { scripts } = await import('file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs')
  const { practiceDriver, practicePage } = await import('./limits-acting.mjs')
  const { tables } = await import('./fixtures.mjs')
  const w = world()
  await approve(w)
  w.pages = { B: practicePage(() => {}, () => {}) }
  await w.pages.B.start()
  w.store.put('ledger', [{ kind: 'row', name: tables[0], fixture: true, owner: 'A', id: id(20) }])
  let now = 0
  w.now = () => now
  const driver = practiceDriver(w, { step(a, op, t, c) {
    now += 130
    driver.noteDispatch(a)
    // The live answer: the saved row only, as the generated service returns it.
    return { success: true, data: { ...c.data, talon_eventid: id(now), versionnumber: 1, _createdby_value: pair(a).user,
      _ownerid_value: pair(a).user, _talon_dayid_value: id(20) } }
  } })
  await driver.begin('M1')
  const x = driver.api()
  const rows = [], messages = []
  const r = await scripts.M1({ ...x, messages, async write(a, c) {
    const reply = await x.write(a, c)
    rows.push(reply.row)
    messages.push({ recipient: 'C', text: c.data.title, at: now + 20 })
    return reply
  }, fresh: () => rows[0], deliver() { now += 20 }, scan: () => rows, reopen() {}, flowEvidence() {} })
  assert.equal(typeof r.observations.deliveryTime, 'number',
    'with the live page shape every delay is unmeasured, so M1 reports no delivery time at the sitting')
})

// ---------------------------------------------------------------------------
// OF3-6. In a bound command the guard's account check of a page (inspect,
// run by every pageStep since 6a.6) reads WhoAmI through io.identityAtPage,
// i.e. through liveReads' request(). When the database sign-in has lapsed,
// that read is where the silent renewal runs: renew() calls hisClick, which
// moves the guard's epoch, and the check the renewal sat inside then ends
// INTERRUPTED even though the renewal and the account check both succeeded.
// Mid-round this ends the round FAILED "tell him" instead of going on (and
// instead of 6a.5's STOPPED DATA_SIGNIN_NEEDED). Modelled here: the observe
// call stands for identityAtPage's read meeting 401 and renewing silently
// (hisClick, then finishPersonal, as renew() and finishSign do).
test('OF3-6 a guard check whose identity read renewed the database sign-in still passes', async () => {
  const w = await browser()
  w.details = () => structuredClone(w.view)
  let renewed = false
  const observe = w.observe
  w.observe = async page => {
    if (!renewed) {
      renewed = true
      w.g.hisClick('signin-data')
      await w.g.finishPersonal(page)
    }
    return observe(page)
  }
  let code
  try { await w.g.check(w.page) } catch (e) { code = e.code }
  assert.ok(renewed, 'control: the renewal ran inside the check')
  assert.equal(code, undefined, 'the renewal succeeded, yet the check it sat inside ended INTERRUPTED')
})
