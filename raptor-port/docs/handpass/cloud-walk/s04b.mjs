import * as L from './lib.mjs'
L.begin('s04b')
await L.base()
const B = await L.base()
const sun = p => p.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="6"]'); const g = k => { const e = d.querySelector(`[data-txt="${k}"]`); return e && (e.value ?? e.textContent) }; return { head: d.querySelector('.day-head').innerText.slice(0, 16).split(String.fromCharCode(10)).join(' '), sdo: g('dr:6.0.0.str'), note: g('dn:6.0'), model: window.DAYS ? window.DAYS[6].dutyWaves?.[0]?.rows?.[0]?.str + ' | ' + JSON.stringify(window.DAYS[6].notes?.[0]) : 'n/a' } })
const last = async p => { for (let i = 0; i < 9 && !(await p.evaluate(() => document.elementFromPoint(200, 150)?.closest('.day')?.dataset.day === '6')); i++) await L.swipe(p, 'on', { dx: 180 }) }
/* the same words, the box left first in the ordinary way (a tap on the day's name... a bare place), then the week changed by the calendar */
await L.one('left first, then the calendar', async p => {
  await last(p); await L.type(p, '#eWeek [data-txt="dr:6.0.0.str"]', '0900'); await p.keyboard.press('Tab'); await p.waitForTimeout(400)
  L.log('   19 Jul', await sun(p)); await L.pic(p, 'left-19')
  await L.toDate(p, '2026-07-20'); L.log('   26 Jul', await sun(p)); await last(p); await L.pic(p, 'left-26')
  const s = await sun(p); L.check(s.sdo === '08:00', 'Sun 26 still 08:00', s)
})
/* the swipe, 20 Jul never opened before */
await L.one('swiped', async p => {
  await last(p); await L.type(p, '#eWeek [data-txt="dr:6.0.0.str"]', '0900'); await L.pic(p, 'swipe-held'); await L.swipe(p, 'on'); L.log('   on', await L.mon(p))
  await last(p); const s = await sun(p); await L.pic(p, 'swipe-26'); L.check(s.sdo === '08:00', 'Sun 26 still 08:00', s)
  await L.toDate(p, '2026-07-27'); await L.toDate(p, '2026-07-20'); L.log('   26 Jul after going away and back', await sun(p))
})
/* the swipe, 20 Jul already opened once */
await L.one('swiped, 20 Jul opened first', async p => {
  await L.toDate(p, '2026-07-20'); await L.toDate(p, '2026-07-13'); await last(p); await L.type(p, '#eWeek [data-txt="dr:6.0.0.str"]', '0900'); await L.swipe(p, 'on'); await last(p); const s = await sun(p); await L.pic(p, 'opened-26'); L.check(s.sdo === '08:00', 'Sun 26 still 08:00', s)
})
await L.closeAll()
