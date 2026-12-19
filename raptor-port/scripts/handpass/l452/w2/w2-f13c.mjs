// w2-f13c v1 - F13: find the Ranger input on Edit Schedule and any door to Unavailable
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow } from './w2-lib.mjs'
say('w2-f13c v1')
const s = await mk({ phone: false })
await signIn(s, 'us'); await go(s, 'inputs'); await sleep(900); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700)
for (const [type, rmk, d1] of [['Appointment', 'RG-APPT', '14'], ['Personal', 'RG-PERS', '15'], ['Meeting', 'RG-MEET', '16']]) {
  await hit(s, '#inNew', 900)
  await s.page.selectOption('#inpEditType', { label: type }); await s.page.fill('#inpEditRmk', rmk)
  await s.page.mouse.move(300, 600); await sleep(300)
  await vis(s, '#inpEdCal button').filter({ hasText: new RegExp('^' + d1 + '$') }).first().click({ force: true }); await sleep(400)
  say('  window controls for', type, await s.page.evaluate(() => [...document.querySelectorAll('.inpedwin button, .inpedwin select')].filter(e => e.getBoundingClientRect().width > 1 && !/inpEdCal/.test(e.id)).map(e => (e.id || '') + '|' + (e.textContent || '').trim().slice(0, 20)).join(' ; ')))
  await hit(s, '#inpEditSave', 900)
  if (await vis(s, '[data-testid=docconf-nodoc]').count()) await hit(s, '[data-testid=docconf-nodoc]', 900)
}
await signOut(s)
await signIn(s, 'ad2'); await go(s, 'editsched'); await sleep(1500)
const hits = await s.page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /RG-(APPT|PERS|MEET)/.test(e.textContent)).map(e => { const r = e.getBoundingClientRect(); return e.tagName + '.' + (e.className + '').slice(0, 30) + '|' + e.textContent.slice(0, 40) + '|' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + (r.width > 1) + '|path:' + (() => { let p = [], n = e; for (let i = 0; i < 5 && n; i++, n = n.parentElement) p.push(n.tagName + '.' + (n.className + '').split(' ')[0]); return p.join('<') })() }))
say('RG elements', J(hits))
say('Title unavail', J(await s.page.evaluate(() => [...document.querySelectorAll('[title*=navail],[aria-label*=navail],[data-acc]')].slice(0, 20).map(e => e.tagName + '|' + e.dataset.acc + '|' + (e.title || '') + '|' + e.textContent.slice(0, 30)))))
await done(s); await closeAll()
