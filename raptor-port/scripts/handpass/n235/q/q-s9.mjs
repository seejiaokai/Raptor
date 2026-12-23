// q-s9 v1 - walker Q, his iPhone (iP), world: J48 (a request made at the sign-in screen, then Hunter on the first Admin
// screen: no jump, no run, no white; the request not marked seen) and J01 (part: Users -> "Waiting for access" above
// People with no jump; "Give access" opened and closed; Refuse -> it leaves). Ported from walker E's e-s11 (his PC).
// Test values only: a made-up sign-in "wknova@mail", the kits' test password style.
import { open, signIn, go, adminCat, adminEntries, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, toTop, boxOf, mark, row, dump, curPage, noteNow } from './q-lib.mjs'
say('q-s9 v1')
const s = await open('world', { P: 'iP' }); const P = s.page
const screen = () => P.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && e.textContent.trim()).map(e => e.textContent.trim()).filter((t, i, a) => a.indexOf(t) === i).slice(0, 30))
const out = {}
await P.fill('#luser', 'wknova@mail'); await P.fill('#lpass', 'x')
await tapAt(s, '#loginForm button[type=submit]', null, 1200)
out.s1 = await screen(); await shot(s, 'J01-iP-1-unknown-signin', null, 'css')
const rq = await mark(s, 'button, a', '[Rr]equest', 'rq')
if (rq) {
  await tapAt(s, rq, 'J01-iP-2-request', 900); out.s2 = await screen()
  const sel = await P.evaluate(() => { const e = [...document.querySelectorAll('select')].find(e => e.getBoundingClientRect().width > 1); if (!e) return null; return [e.id, ...[...e.options].map(o => o.value + ':' + o.textContent.trim())] })
  if (sel) { const v = sel.slice(1).find(o => /142/.test(o)); if (v) await P.locator('#' + sel[0]).selectOption(v.split(':')[0]) }
  if (await boxOf(s, '#accSeat')) { await P.locator('#accSeat').selectOption({ index: 1 }); await sleep(200) }
  if (await boxOf(s, '#accCat')) { const cats = await P.evaluate(() => [...document.getElementById('accCat').options].map(o => o.value)); if (cats.length > 1) await P.locator('#accCat').selectOption({ index: 1 }) }
  const txt = await P.evaluate(() => { const i = [...document.querySelectorAll('input[type="text"], input:not([type])')].filter(i => i.getBoundingClientRect().width > 1 && !i.value); i.forEach((e, k) => e.setAttribute('data-qwt', String(k))); return i.map(e => e.placeholder) })
  for (let k = 0; k < txt.length; k++) { await tapAt(s, `[data-qwt="${k}"]`, null, 100); await P.keyboard.type(k === 0 ? 'Walknova' : 'WN', { delay: 20 }) }
  await P.evaluate(() => document.activeElement?.blur())
  out.filled = { sel, txt }
  const send = await mark(s, 'button', '^(Send|Request|Ask)', 'send')
  if (send) { await tapAt(s, send, 'J01-iP-3-sent', 1200); out.s3 = await screen() }
}
// back to the sign-in screen
if (!(await boxOf(s, '#luser'))) { const o = await mark(s, 'button, a', '[Ss]ign out|[Bb]ack|[Ll]og ?out', 'out'); if (o) await tapAt(s, o, null, 900) }
out.backAtSignIn = !!(await boxOf(s, '#luser'))
if (out.backAtSignIn) {
  await signIn(s, 'ad2'); await go(s, 'admin'); await sleep(400)
  // J48: the first Admin screen stands; wait past the white's and the ring's lifetimes (3 s)
  const e0 = await adminEntries(s); await sleep(3200)
  out.j48 = { entries: e0, jumps: (await jumps(s)).length, page: await curPage(s), whites: await P.evaluate(() => document.querySelectorAll('[data-jumpwhite]').length) }
  await shot(s, 'J48-iP-1-first-screen-unseen', null, 'css')
  // J01: Users -> Waiting above People, no jump for it
  await adminCat(s, 'Users', 'J01-iP-4-users'); await settle(s)
  out.users = { map: compact(await map(s)).slice(0, 260), jumps: jstr(await jumps(s)) }
  const ga = await mark(s, '#page-admin button', '^Give access', 'ga')
  if (ga) {
    await tapAt(s, ga, 'J01-iP-5-give-access', 700); out.give = await P.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /roster|new person|Cancel|Refuse|Add/i.test(t)).slice(0, 10))
    const cx = await mark(s, '#page-admin button', '^Cancel$', 'gcx'); if (cx) await tapAt(s, cx, 'J01-iP-6-give-cancel', 600)
  }
  const rf = await mark(s, '#page-admin button', '^Refuse', 'rf')
  if (rf) { await tapAt(s, rf, 'J01-iP-7-refuse', 700); const rf2 = await mark(s, '#page-admin button', '[Rr]efuse', 'rf2'); if (rf2 && await boxOf(s, rf2)) { out.refuseAsksAgain = await P.evaluate(() => document.querySelector('[data-pw="rf2"]').textContent.trim()); await tapAt(s, rf2, 'J01-iP-8-refuse-again', 800) } }
  out.afterRefuse = { map: compact(await map(s)).slice(0, 200), note: await noteNow(s), jumps: jstr(await jumps(s)) }
}
out.errs = s.errs
row('J48 iP', out.j48 && out.j48.jumps === 0 && out.j48.whites === 0 ? 'PASS' : 'RECORD', out.j48 || out, ['J48-iP-1-first-screen-unseen.png'])
row('J01 iP (part)', 'RECORD', out, ['J01-iP-1-unknown-signin.png', 'J01-iP-2-request-tap.png', 'J01-iP-2-request.png', 'J01-iP-3-sent.png', 'J01-iP-4-users.png', 'J01-iP-5-give-access.png', 'J01-iP-6-give-cancel.png', 'J01-iP-7-refuse.png'])
dump('q-s9.json'); await done(s); await closeAll()
