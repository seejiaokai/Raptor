// Security fifth fix read (D1411), chat 412, of commit ece1f25dc7 (exported
// as "copy of ece1f25dc7"). Each test asserts the SAFE behaviour and fails on
// that commit. Written in the exported copy only. Made-up values only. Nothing
// leaves 127.0.0.1: the browser maps every other host to NOTFOUND, and the
// only address used is a local server.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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

// LOW (fix 6). The structure test, which fix 6 names as the stop for private
// members and spellings, still lets the live file hold a browser page and use
// it. Each line below passes structure() when appended to the real
// limits-live.mjs:
// 1. openProfile's profile also carries the maker page as `page`, a field the
//    maker/player/data rule does not confine; from it, plain public members
//    reach the Browser and a browser-wide CDP session (see SF5-2).
// 2. A computed key whose string is made at run time ([['x'][0]], a join, a
//    function's return) is judged by neither the `_` rule nor the
//    blocked-member list; it reaches the page and, below the locked
//    _innerFetch, the API request context's own channel (`_channel.fetch`),
//    which sends with the profile's cookies and no route asked (scratch run
//    in real Chromium: the local server received GET /private; the guard did
//    not stop).
// 3. The same key reaches process.getBuiltinModule, so Node's https leaves
//    with no browser at all.
// 4. The Object.values record list is matched by local name: any value bound
//    to a local named `pages` is accepted, a profile included.
for (const line of [
  "const m=profileAt(profiles,'A').page;const c=m.context();void c.browser().newBrowserCDPSession()",
  "const q=profileAt(profiles,'A'),m=q[['maker'][0]];void m[['_browserContext'][0]][['_initializer'][0]].requestContext[['_object'][0]][['_channel'][0]][['fetch'][0]]({url:'https://x.invalid/'})",
  "process[['getBuiltinModule'][0]]('node:https').get('https://x.invalid/')",
  "{const pages=profileAt(profiles,'A');for(const v of Object.values(pages)){const c=v.context();void c.browser()}}"])
  test('SF5-1 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a page, a private member or a Node network module was reached past the structure test')
  })

// LOW (fix 4). The run-time block covers the context, every page and the API
// request context, but not the Browser that owns the context. After attach,
// from any page, page.context().browser() gives (a) a browser-wide CDP
// session that reads the profile's HttpOnly sign-in cookie, and (b) a new
// context the guard never attached to, whose page reaches a server with no
// route asked. The guard records nothing. At the sitting the profile is a
// persistent context, and its browser() is also a Browser with both methods.
test('SF5-2 after attach the owning browser gives out no CDP session and no unguarded context', async t => {
  const { origin, received } = await localServer(t)
  const b = await launch()
  t.after(() => b.close())
  const context = await b.newContext(profileOptions())
  await context.addCookies([{ name: 'signin', value: 'made-up-signin-cookie', url: origin, httpOnly: true }])
  await context.newPage()
  const g = await install(prepare(sample(), origin), context)
  const later = await context.newPage()
  await later.goto(origin + home)
  const outcome = {}
  let browser
  try { browser = later.context().browser() } catch { browser = undefined }
  try {
    const s = await browser.newBrowserCDPSession()
    const { targetInfos } = await s.send('Target.getTargets')
    const target = targetInfos.find(x => x.type === 'page' && x.url.startsWith(origin))
    const { cookies } = await s.send('Storage.getCookies', { browserContextId: target.browserContextId })
    outcome.cookies = cookies.map(c => c.value)
  } catch { outcome.cookies = 'refused' }
  try {
    const other = await browser.newContext()
    t.after(() => other.close().catch(() => {}))
    const p = await other.newPage()
    await p.goto(origin + '/unguarded', { timeout: 3000 })
    outcome.unguarded = 'reached'
  } catch { outcome.unguarded = 'refused' }
  assert.deepEqual({ ...outcome, received }, { cookies: 'refused', unguarded: 'refused', received: ['GET ' + home] },
    'the browser that owns the guarded context read the sign-in cookie or opened an unguarded page')
  assert.equal(g.reason(), 'UNROUTED', 'the guard did not stop')
})
