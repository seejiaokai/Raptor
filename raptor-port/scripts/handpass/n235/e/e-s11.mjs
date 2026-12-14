// e-s11 v1 - walker E, his PC: J01 (part) and J48 (part). world. An unknown sign-in typed at the sign-in screen and
// "Sign in" pressed: what the screen offers (a request for access?) - each screen read and pictured; if a request can be
// sent to 142, Hunter signs in on another Admin page first (J48: the request unseen, no jump lit, no white), then Users:
// "Waiting for access" above People with no jump; "Give access" opened and closed by Cancel; Refuse -> it leaves.
// Test values only (a made-up sign-in "wknova@mail", the kits' test password style).
import { open, signIn, signOut, users, adminCat, lit, jumps, jstr, map, compact, shot, say, J, closeAll, done, toTop, sleep, pressAt, boxOf, bringAndPress, noteNow, row, dump, curPage } from './e-lib.mjs'
say('e-s11 v2 (seat and CAT picked)')
const s = await open('world'); const P = s.page
const screen = () => P.evaluate(() => ({ text: [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && e.textContent.trim()).map(e => e.textContent.trim()).filter((t, i, a) => a.indexOf(t) === i).slice(0, 40), ctl: [...document.querySelectorAll('button, a, input, select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.tagName) + ':' + (b.placeholder || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)) }))
const markBtn = (re, m) => P.evaluate(({ re, m }) => { const b = [...document.querySelectorAll('button, a')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re, 'i').test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ewk', m); return true }, { re, m })
const out = {}
await P.fill('#luser', 'wknova@mail'); await P.fill('#lpass', 'x')
await pressAt(s, '#loginForm button[type=submit]', 1200)
out.s1 = await screen(); await shot(s, 'J01-1-unknown-signin')
say('S1', J(out.s1))
if (await markBtn('request', 'req')) {
  await pressAt(s, '[data-ewk="req"]', 900); out.s2 = await screen(); await shot(s, 'J01-2-request'); say('S2', J(out.s2))
  // a squadron chooser or a name box, if offered: pick 142, type a name, send
  const sel = await P.evaluate(() => { const e = [...document.querySelectorAll('select')].find(e => e.getBoundingClientRect().width > 1); if (!e) return null; e.setAttribute('data-ews', '1'); return [...e.options].map(o => o.value + ':' + o.textContent.trim()) })
  if (sel) { const v = sel.find(o => /142/.test(o)); if (v) await P.locator('#accSqn').selectOption(v.split(':')[0]) }
  // seat and CAT: the first real choice each (Pilot; then the first CAT offered)
  await P.locator('#accSeat').selectOption({ index: 1 }); await sleep(200)
  const cats = await P.evaluate(() => [...document.getElementById('accCat').options].map(o => o.value)); if (cats.length > 1) await P.locator('#accCat').selectOption({ index: 1 })
  const txt = await P.evaluate(() => { const i = [...document.querySelectorAll('input[type="text"], input:not([type])')].filter(i => i.getBoundingClientRect().width > 1 && !i.value); i.forEach((e, k) => e.setAttribute('data-ewt', String(k))); return i.map(e => e.placeholder) })
  for (let k = 0; k < txt.length; k++) { await pressAt(s, `[data-ewt="${k}"]`, 100); await P.keyboard.type(k === 0 ? 'Walknova' : 'WN', { delay: 20 }) }
  out.filled = { sel, txt }
  if (await markBtn('^(send|request|ask)', 'send')) { await pressAt(s, '[data-ewk="send"]', 1200); out.s3 = await screen(); await shot(s, 'J01-3-sent'); say('S3', J(out.s3)) }
}
// back to the sign-in screen if a waiting screen shows a way out
if (!(await boxOf(s, '#luser'))) { if (await markBtn('sign out|back|log ?out', 'out')) await pressAt(s, '[data-ewk="out"]', 900) }
if (await boxOf(s, '#luser')) {
  await signIn(s, 'ad2')
  // J48: on another Admin page first
  await adminCat(s, 'Data'); await sleep(2500)
  out.j48 = { page: await curPage(s), lit: (await lit(s)).join('+'), list: jstr(await jumps(s)), usersEntry: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent))?.textContent.replace(/\s+/g, ' ').trim()) }
  await shot(s, 'J48-1-data-request-unseen')
  await users(s)
  out.users = { map: compact(await map(s)), list: jstr(await jumps(s)), lit: (await lit(s)).join('+') }
  await shot(s, 'J01-4-hunter-users')
}
say('J01', J(out))
row('J01 / J48 (part)', out.users ? 'RECORD' : 'NOT WALKED', out, ['J01-1-unknown-signin.png', 'J01-2-request.png', 'J01-3-sent.png', 'J48-1-data-request-unseen.png', 'J01-4-hunter-users.png'])
say('errs', s.errs)
dump('s11.json'); await done(s); await closeAll()
