// Proofs for the fresh Fable read of commit 546e7ddf9 (chat 408). Each fails on that commit for its stated reason.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { trial } from './fixtures.mjs'
import { fingerprint, bind, bindAccounts, establish } from './limits-lib.mjs'
import { sample, prepare, mark, home } from './limits-live-standin.mjs'
import { readPolicy, wireOf, limitedLeave } from './limits-guard-live.mjs'
import { shape } from './limits-shapes.mjs'
import { liveReads } from './limits-live.mjs'
import { guard, structure } from './limits-guard.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
const launch = () => chromium.launch({ args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })

// R2-1 — the first read of the database is made by sending a blank page to the address (limits-guard-live.mjs,
// database(): page.goto). The guard then demands that the page's request equal the approved form exactly, header
// for header. Chromium adds one header to every page navigation that the approved form does not have.
test('FABLE2-1 the page navigation that makes the first database read equals its own approved form', async t => {
  const server = createServer((q, s) => { s.setHeader('content-type', 'application/json'); s.end('{}') })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const b = await launch()
  t.after(() => { server.close(); return b.close() })
  const c = await b.newContext({ serviceWorkers: 'block' })
  let seen
  await c.route('**/*', async r => { seen = wireOf(r.request()); await r.fulfill({ response: await r.fetch() }) })
  const page = await c.newPage()
  await page.goto('http://127.0.0.1:' + server.address().port + '/api/data/v9.2/WhoAmI')
  const approved = shape('WhoAmI', { url: 'https://org.example.invalid' })
  assert.deepEqual(seen.headers, approved.headers,
    'the guard refuses its own first read of the database (REQUEST): the first look, bind and every later run stop here')
})

// R2-8 — the same exact comparison, once the page is signed in: the browser adds the sign-in cookie to every
// request to the database's address (that cookie is the whole point of asking from his signed-in page), and the
// guard compares it against a form that has none. Reads (policy.check) and changes (matchRequest) alike.
test('FABLE2-8 a database request from a signed-in page equals its approved form', async t => {
  const server = createServer((q, s) => { s.setHeader('content-type', 'application/json'); s.end('{}') })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const b = await launch()
  t.after(() => { server.close(); return b.close() })
  const c = await b.newContext({ serviceWorkers: 'block' })
  await c.addCookies([{ name: 'session', value: 'made-up', url: origin }])
  const seen = []
  await c.route('**/*', async r => { seen.push(wireOf(r.request())); await r.fulfill({ response: await r.fetch() }) })
  const page = await c.newPage()
  await page.goto(origin + '/')
  await page.evaluate(url => fetch(url, { redirect: 'error', cache: 'no-store', credentials: 'same-origin' }).then(r => r.json()),
    origin + '/api/data/v9.2/WhoAmI')                         // exactly the read database() makes
  assert.deepEqual(Object.keys(seen.at(-1).headers), Object.keys(shape('WhoAmI', { url: 'https://org.example.invalid' }).headers),
    'with his sign-in in place every read and every documented change is refused (REQUEST), and the cookie sits in the compared value')
})

// R2-2 — the "what left the browser" check is asked straight after a page load. A page request still on its way
// (here: one picture the page asks for after it has loaded) is called "uncertain", and the guard closes the browser.
test('FABLE2-2 an ordinary page request still on its way does not end the session as REQUEST_UNCERTAIN', async t => {
  const server = createServer((req, res) => {
    if (req.url === '/slow.png') return void setTimeout(() => { res.setHeader('content-type', 'image/png'); res.end() }, 1500)
    res.setHeader('content-type', 'text/html')
    res.end('<html><link rel="icon" href="data:,"><script>addEventListener("load",()=>setTimeout(()=>{new Image().src="/slow.png"},0))</script></html>')
  })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const b = await launch()
  t.after(() => { server.closeAllConnections(); server.close(); return b.close() })
  const c = await b.newContext({ serviceWorkers: 'block' }), page = await c.newPage()
  const w = prepare(sample(), origin)
  w.policy = readPolicy(w, 'A')
  const g = guard(w, 'A')
  await g.attach(c)
  w.policy.resume()
  await page.goto(origin + home, { waitUntil: 'load' })      // what openWork() does
  await new Promise(r => setTimeout(r, 300))
  let code = 'none'
  try { g.readStates() } catch (e) { code = e.code }          // what openWork() does next
  assert.equal(code, 'none', 'a page-load picture still in flight ended the run FAILED and closed the browser')
})

// R2-3 — nothing the live entry can reach ever enters sign-in mode for him or leaves it by the limited check.
test('FABLE2-3 the live entry has a step that lets him sign in to a profile', () => {
  const live = ['limits-live.mjs', 'limits-guard-live.mjs', 'limits-acting.mjs', 'limits-tries.mjs'].map(text).join('\n')
  assert.match(live, /\.leave\(/, 'guard.leave (the limited leave check) has no caller: after his first sign-in nothing can go on')
})

// R2-4 — an approval is marked used before what it approves is on record. If the re-check that follows fails once
// (a lost reply), the same proposal can never be approved again: its digest is spent, and the true values cannot differ.
test('FABLE2-4 a hiccup straight after the approval of the accounts does not lock the approval out for good', async () => {
  const w = prepare(sample()), io = liveReads(w)
  await io.firstLook()
  w.store.put('cBefore', { settings: fingerprint(trial), added: false })
  const binding = await bind(io, await establish(io))
  const apply = () => bindAccounts(io, binding, { approve: io.approveBindings })
  const put = w.store.put.bind(w.store)
  let key, fail = false
  w.store.put = (k, v) => { if (k.startsWith('pending:')) key = k; if (k.startsWith('used:')) fail = true; put(k, v) }
  await assert.rejects(apply(), { code: 'NOT_APPROVED' })
  const proposal = w.store.get(key)
  put('given:' + fingerprint(proposal), mark(proposal))
  const details = w.details
  w.details = l => { if (fail) { fail = false; throw new Error('lost reply') } return details(l) }
  await assert.rejects(apply(), /lost reply/)                  // approved, then one read fails
  assert.equal(w.store.get('pins'), undefined)
  await assert.doesNotReject(apply(), 'the approval is spent and the same true set can never be approved again')
})

// R2-5 — the structure test of the real files (D17) is still a short deny-list; the allow-list is used on snippets only.
for (const line of ['profiles.A.maker.locator("button").dblclick()', 'profiles.A.maker.keyboard.type("x")',
  'profiles.A.maker.locator("input").check()', 'profiles.A.maker.reload()', 'profiles.A.maker.setContent("<form>")',
  'profiles.A.maker.addScriptTag({content:"go()"})', 'profiles.A.maker.screenshot({path:"signin.png"})',
  'profiles.A.maker.context().tracing.start({snapshots:true})', 'profiles.A.maker.context().newPage()']) {
  test('FABLE2-5 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a page touch or a recording outside the guard passed the structure test of the real file')
  })
}

// R2-6 — the before-record is tied to every private value. A typing mistake put right afterwards (here B's sign-in
// name) shuts B's and C's profiles out for good: the record is write-once and no command renews it.
test('FABLE2-6 a corrected typing mistake after the before-record does not shut B and C out for good', () => {
  const w = prepare(sample())
  w.store.put('cBefore', { settings: fingerprint(trial), added: false })
  const view = { tenant: trial.PA_TENANT_ID, environment: trial.PA_ENVIRONMENT_ID, directory: trial.LT_C_OBJECT_ID,
    profile: 'C', settled: true, surface: 'work' }
  limitedLeave(w, 'C', 'https://maker.invalid' + home, view)   // control: passes before the correction
  w.privateValues.LT_B_SIGNIN = 'corrected.' + w.privateValues.LT_B_SIGNIN
  assert.doesNotThrow(() => limitedLeave(w, 'C', 'https://maker.invalid' + home, view),
    'C_BEFORE_RECORD: nothing can renew the record, so B and C can never be opened again')
})

// R2-7 — the page's adapter reads the generated files from one place and form; the send's approval of the
// generated files accepts only another. One of the two is certain to stop the first real add-table.
test('FABLE2-7 the generated files the send approves are the files the page reads', () => {
  const send = text('limits-send.mjs')
  const data = readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/data.mjs'), 'utf8')
  assert.ok(data.includes("import.meta.glob('./generated/services/*.ts'"), 'control: the adapter reads generated/services/*.ts')
  assert.ok(!send.includes("['generated/'+t+'.ts']"),
    'limits-send approves generated/<table>.ts holding one fixed line; data.mjs reads generated/services/<Name>Service.ts')
})
