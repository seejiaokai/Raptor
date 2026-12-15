// Security sixth fix read (D1411), chat 412, of commit 91f704ecbf (exported
// as "copy of 91f704ecbf"). Each test asserts the SAFE behaviour and fails on
// that commit. Written in the exported copy only. Made-up values only.
// Nothing leaves 127.0.0.1: the browser maps every other host to NOTFOUND and
// is proxied to a local server; the planted lines are only parsed, never run.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
const folder = 'D:/raptor-work/398-db-limits/example/profile-A'

// Open the guard's own private profile in real Chromium, as the committed
// 6a9 walk test does, keeping the context only for the test's own setup.
async function openGuarded(t, w) {
  const core = await import('./limits-guard.mjs')
  const { localServer } = await import('./limits-live-standin.mjs')
  const { origin, received } = await localServer(t)
  const launch = chromium.launchPersistentContext.bind(chromium)
  let context
  t.mock.method(chromium, 'launchPersistentContext', async (dir, options) => {
    context = await launch('', { ...options, headless: true, proxy: { server: origin, bypass: '127.0.0.1' },
      args: [...options.args, '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
    return context
  })
  t.after(() => context?.close().catch(() => {}))
  const handle = await core.openProfile(w, 'A', folder)
  return { handle, context, origin, received }
}

// LOW (fix 1). The policy object that the guard hands its pages to is made by
// readPolicy but owned, and writable, by the caller in limits-live.mjs
// (profileIO). Replacing one of its methods is plain syntax that passes the
// structure test, and the guard then hands its live maker page to the
// replacement: observePages -> policy.outline(p.maker). From that page the
// profile's HttpOnly sign-in cookie is one call away (cookies is not a
// run-time lock). The same door: database(p.data), dataSignin(p.data),
// endData(p.maker), connection(page), captureOne(..,page), check(req),
// reply(info,response).
test('SF6-1a a caller cannot swap a policy method and be handed the guard\'s page', async t => {
  const { readPolicy, observePages, openWork } = await import('./limits-guard-live.mjs')
  const { sample, prepare } = await import('./limits-live-standin.mjs')
  const w = prepare(sample())
  delete w.standIn
  w.madeHere = () => {}
  w.policy = readPolicy(w, 'A')
  const { context, origin } = await openGuarded(t, w)
  await context.addCookies([{ name: 'signin', value: 'made-up-signin-cookie', url: origin, httpOnly: true }])
  prepare(w, origin)
  w.standIn = true
  await openWork(w, 'A')
  let leaked
  try { w.policy.outline = async page => { leaked = page } } catch { /* a frozen policy refuses */ }
  try { await observePages(w, 'A') } catch { /* a refusal is safe */ }
  let cookies = 'none'
  if (leaked) cookies = (await leaked.context().cookies()).map(c => c.value)
  assert.deepEqual({ page: typeof leaked?.goto, cookies }, { page: 'undefined', cookies: 'none' },
    'the guard handed its live maker page to a function the caller put on the policy')
})

// LOW (fix 1). openProfile accepts any truthy io.policy, and keepProfile
// stores it as the profile's policy: a hand-made object, never issued by
// readPolicy, becomes the guard's whole route decision (check/reply) and
// receives every Request and Response.
test('SF6-1b openProfile refuses a policy that readPolicy did not issue', async t => {
  const { sample, prepare } = await import('./limits-live-standin.mjs')
  const w = prepare(sample())
  delete w.standIn
  w.madeHere = () => {}
  const seen = []
  w.policy = { check: r => { seen.push(r); return {} }, reply: async () => false, resume() {}, silence() {},
    record() {}, outline() {}, outlines: () => 0, connection() {}, endConnection() {}, skew: () => NaN }
  let outcome
  try { const { handle } = await openGuarded(t, w); outcome = handle ? 'opened' : 'refused' }
  catch (e) { outcome = 'refused' }
  assert.equal(outcome, 'refused', 'a hand-made policy was accepted as the guard\'s route decision')
})

// LOW (fix 1). Nor does openProfile or keepProfile check that the policy was
// issued for the profile's own letter: A's policy, whose every request and
// sign-in decision is A's, opens and is kept as profile B.
test('SF6-1c openProfile refuses a policy issued for another letter', async t => {
  const { readPolicy, profileAt } = await import('./limits-guard-live.mjs')
  const core = await import('./limits-guard.mjs')
  const { sample, prepare } = await import('./limits-live-standin.mjs')
  const w = prepare(sample())
  delete w.standIn
  w.madeHere = () => {}
  w.policy = readPolicy(w, 'A')
  const launch = chromium.launchPersistentContext.bind(chromium)
  let context
  t.mock.method(chromium, 'launchPersistentContext', async (dir, options) => {
    context = await launch('', { ...options, headless: true,
      args: [...options.args, '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
    return context
  })
  t.after(() => context?.close().catch(() => {}))
  let outcome
  try { await core.openProfile(w, 'B', 'D:/raptor-work/398-db-limits/example/profile-B'); outcome = profileAt(w, 'B') ? 'kept as B' : 'refused' }
  catch { outcome = 'refused' }
  assert.equal(outcome, 'refused', 'A\'s policy was kept as profile B\'s')
})

// LOW (fix 1, residue of SF5-1 line 3). Node's own network is still reachable
// from the restricted files with structure-clean lines: an alias of the global
// fetch, WebSocket or EventSource, a destructured globalThis, or process
// copied onto a listed record and read by a joined key. No current code does
// this; each passes structure() today. The first and last also show the listed-name
// rule is file-wide, not scoped: a listed record's contents can be anything,
// and a listed name used outside its one declaring function is a global that
// planted code sets.
for (const line of [
  "globalThis.pages=process;export function y(){const k=['getBuiltin','Module'].join('');return pages[k]}",
  "const f=fetch;void f('https://x.invalid/')",
  "const W=WebSocket;void new W('wss://x.invalid/')",
  "const {fetch:g}=globalThis;void g('https://x.invalid/')",
  "void [fetch].at(0)('https://x.invalid/')",
  "Object.assign(lettering,process);const k=['getBuiltin','Module'].join('');void lettering[k]('node:https').get('https://x.invalid/')"])
  test('SF6-2 the structure test of the real live file names the planted line: ' + line, async () => {
    const { structure } = await import('./limits-guard.mjs')
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'Node\'s own network was reached past the structure test')
  })

// LOW (6a.9's .at() rewrite, D25). liveReads' read() turned
// `[A,B,C][users.indexOf(letter)]` into `.at(users.indexOf(letter))`. An
// unknown or missing letter is now index -1, which .at() maps to C's object
// id, so `need(key,'ACCOUNT')` can no longer fail: before binding, the read
// for a user slot is sent for C's account instead of being refused ACCOUNT
// with nothing sent (6a.8 refused it).
for (const letter of [undefined, 'D'])
  test('SF6-3 a user-slot read for an unknown letter is refused before anything is asked: ' + letter, async () => {
    const { liveReads } = await import('./limits-live.mjs')
    const { sample, prepare } = await import('./limits-live-standin.mjs')
    const w = prepare(sample()), io = liveReads(w)
    await io.firstLook()
    const asked = []
    const ask = w.ask.bind(w)
    w.ask = (l, name, request, s) => { if (name === 'direct') asked.push(s?.user); return ask(l, name, request, s) }
    await assert.rejects(io.read('direct', { letter }), { code: 'ACCOUNT' })
    assert.deepEqual(asked, [], 'a read about another account was sent')
  })
