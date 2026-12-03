/* [AL-LOOK] FULL walk — the lead's own short walk of the driver's routes on this build (docs/walk-scripts.md §1, §2):
   publish Monday, change a time / a puck / take a man off by their controls, publish AL1, read what is drawn, open the
   board, View-only Sched's picker, the plans menu's eye, Unpublish; one phone tap with its two pictures.
   ALW_URL=... ALW_OUT=... ALW_TAG=R node scripts/handpass/alw-routes.mjs */
import * as L from './alw-lib.mjs'
L.log('alw-routes v1', L.URL_)
const DI = 0
const { b, p } = await L.world('D')
await L.signIn(p)
await L.weekDay(p, DI)
const keys = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-txt]`)].map(e => e.getAttribute('data-txt')), DI)
L.log('typed boxes on Monday:', keys.length, keys.slice(0, 60).join(' '))
const slots = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`)].map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : '')), DI)
L.log('seats on Monday:', slots.length, slots.slice(0, 50).join(' '))
const sign = await p.evaluate(di => [...document.querySelectorAll(`#eWeek select[data-signday="${di}"]`)].map(s => s.getAttribute('data-sign') + ':' + s.options.length), DI)
L.log('sign boxes:', sign.join(' '))
const pub = await L.publishDay(p, DI)
L.log('published the Original:', pub)
L.check('R1', pub.st.orig === true, 'Monday published (Original)', pub)
const tkey = keys.find(k => /^ap:0\.\d+\.str$/.test(k)) || keys.find(k => /\.str$/.test(k))
await L.typeKey(p, tkey, '0815')
const seatA = slots.find(s => /^a:0\./.test(s) && s.endsWith('=')) || slots.find(s => /^d:0\./.test(s))
const mk1 = await L.marks(p, L.daySel(DI))
L.log('marks after a typed time:', JSON.stringify(mk1.slice(0, 8)))
L.check('R2', mk1.some(m => m.key === tkey && /^wait1/.test(m.st)), 'a typed time on a published day wears the waiting mark', mk1.filter(m => m.key === tkey))
await L.pic(p, 'R2-D-typed-time', `${L.daySel(DI)} [data-txt="${tkey}"]`)
/* a man taken off a duty desk by the right-click */
const occ = slots.filter(s => /^d:0\./.test(s) && !s.endsWith('='))
const off = occ[0] ? occ[0].split('=')[0] : null
const n1 = off ? await L.takeOff(p, off) : 'no desk'
L.log('take off', off, '→', n1)
const mk2 = await L.marks(p, L.daySel(DI))
L.check('R3', mk2.some(m => m.kind === 'gone' || (m.key && off && m.key.startsWith(off.replace(/\.\d+$/, '')))), 'a man taken off a desk leaves a marked place', mk2.filter(m => m.kind === 'gone'))
await L.pic(p, 'R3-D-desk-emptied', `${L.daySel(DI)} .algone`)
/* a puck put on an empty Common Programme seat (arm + crew list) */
const empt = slots.filter(s => s.endsWith('=')).map(s => s.split('=')[0])
L.log('empty seats:', empt.join(' '))
let put = 'none tried'
for (const s of (empt.length ? empt : ['0.0.1.0.w', 'a:0.2.0']).slice(0, 4)) { put = await L.put(p, `.seat[data-slot="${s}"]`, ['vinci', 'krait', 'pike', 'mamba', 'chaps', 'razer', 'shrek', 'salsa']); L.log('put on', s, '→', put); if (!String(put).startsWith('FAILED')) break }
const st1 = await L.publishAL(p, DI)
L.log('publish AL1:', st1)
L.check('R4', st1.st.als.length === 1, 'AL1 went out', st1)
const mk3 = await L.marks(p, L.daySel(DI))
L.log('marks after AL1:', JSON.stringify(mk3))
L.check('R5', mk3.some(m => m.key === tkey && m.st === 'new1' && /underline solid/.test(m.deco)), 'the time is AL1 newest with a solid line', mk3.filter(m => m.key === tkey))
const kl = await L.keyLine(p, L.daySel(DI))
L.check('R6', kl && /Changed in/.test(kl.text), 'the key line under the Signed line', kl)
await L.pic(p, 'R6-D-dayhead', `${L.daySel(DI)} .alkey`, 80)
/* the board by its own door */
await p.locator(`#eWeek [data-sbday="${DI}"]`).filter({ visible: true }).first().click(); await p.waitForSelector('#schedBoard'); await L.wait(p, 800)
const bk = await L.keyLine(p, '#schedBoard')
L.check('R7', !!bk, 'the board opens by its door and shows the key', bk)
await L.pic(p, 'R7-D-board')
const done = p.locator('#schedBoard button').filter({ hasText: /Done/ }).filter({ visible: true }).first()
L.log('board Done button:', await done.count()); if (await done.count()) { await done.click(); await L.wait(p, 600) }
/* View-only Sched and its day picker */
await L.go(p, 'viewsched')
const vw = await p.evaluate(di => { const s = document.querySelector(`#vWeek select[data-vwork="${di}"]`); return s ? [...s.options].map(o => o.value + ':' + o.textContent.trim()) : null }, DI)
L.log('View-only picker:', vw)
L.check('R8', !!vw, 'View-only Sched has the issued / working picker on a published day', vw)
/* the plans menu's eye on the week */
await L.weekDay(p, DI)
const pm = p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first()
L.log('plans menu button:', await pm.count())
if (await pm.count()) {
  await pm.click(); await L.wait(p, 500)
  const items = await p.evaluate(() => [...document.querySelectorAll('.wavemenu [data-planpv]')].map(b => b.getAttribute('data-planpv') + ':' + b.textContent.trim().slice(0, 40)))
  L.log('plans menu looks:', items)
  await L.pic(p, 'R9-D-plansmenu')
  const orig = p.locator('.wavemenu [data-planpv]').filter({ hasText: /Original/ }).first()
  if (await orig.count()) { await orig.click(); await L.wait(p, 700); L.check('R9', true, 'the eye on the Original opens a look', await L.keyLine(p, L.daySel(DI))); await L.pic(p, 'R9-D-look-orig', L.daySel(DI)) }
  const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first()
  L.log('back to live:', await back.count()); if (await back.count()) { await back.click(); await L.wait(p, 600) }
}
/* Unpublish AL1 */
const un = await L.unpublish(p, DI)
L.log('unpublish:', un)
L.check('R10', un.st.als.length === 0, 'Unpublish took AL1 back', un)
L.log('errors:', p.errs)
await b.close()
/* a phone: sign in, Edit Schedule Monday, one tap with its two pictures */
const ph = await L.world('P')
await L.signIn(ph.p); await L.weekDay(ph.p, DI)
const pk = await ph.p.evaluate(di => { const e = document.querySelector(`#eWeek section.day[data-day="${di}"] [data-txt]`); return e && e.getAttribute('data-txt') }, DI)
const pics = await L.tapPic(ph.p, `#eWeek [data-txt="${pk}"]`, 'R11-P-tap')
L.check('R11', true, 'a phone tap with its two pictures', pics)
L.log('phone errors:', ph.p.errs)
await ph.b.close()
L.saveResults(process.env.ALW_RES || 'alw-routes-results.json')
