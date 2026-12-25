import * as L from './lib.mjs'
const which = process.argv[2], tag = process.argv[3] || 'now'
L.begin(`s04d-${which}-${tag}`)
await L.base()
const B = await L.base()
const SDO = '#eWeek .day:not(.peek) [data-txt="dr:6.0.0.str"]'
const val = p => p.locator('#eWeek .day[data-day="6"] [data-txt="dr:6.0.0.str"]').innerText()
const to6 = async p => { for (let i = 0; i < 9 && !(await p.evaluate(() => document.elementFromPoint(200, 150)?.closest('.day')?.dataset.day === '6')); i++) await L.swipe(p, 'on', { dx: 180 }) }
if (which === 'phone') await L.one('phone: how long does it stand', async p => {
  await to6(p); await L.type(p, SDO, '0900'); await L.pic(p, 'held-19'); await L.swipe(p, 'on'); L.log('   on', await L.mon(p))
  await to6(p); await L.at(p, SDO).scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await L.pic(p, 'sun26'); L.check(await val(p) === '08:00', 'Sun 26 Jul says 08:00', await val(p))
  await p.waitForTimeout(5000); L.log('   5 s later', await val(p))
  /* a change elsewhere in that week, then the same box */
  await L.type(p, '#eWeek .day:not(.peek) [data-txt="dn:6.1"]', 'OTHER NOTE'); await p.keyboard.press('Tab'); await p.waitForTimeout(500); L.log('   after changing another box of that Sunday', await val(p))
  await L.at(p, '#eWeek [data-sbday="6"]').tap(); await p.waitForTimeout(800); L.log('   the board says', await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-bfld="dr:6.0.0.str"]')].map(e => e.value))); await L.pic(p, 'board')
  await L.at(p, '#sbDone').tap(); await p.waitForTimeout(600); L.log('   after the board', await val(p))
  await L.go(p, 'viewsched'); L.log('   View-only says', await p.evaluate(() => document.querySelector('#vWeek .day[data-day="6"]').innerText.match(/SDO[^A-Z]*/)?.[0]))
})
/* desktop: the week by each control, straight from the box */
const routes = { chip: p => L.at(p, '#page-editsched [data-wk="20/07/2026"]').click(), keys: async p => { await L.at(p, '#page-editsched .wk-cal').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400); for (let i = 0; i < 7; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter') }, arrow: async p => { for (let i = 0; i < 9 && /Jul 13/.test(await L.mon(p)); i++) { await L.at(p, '#weekNext').click(); await p.waitForTimeout(550) } }, peek: p => L.at(p, '#eWeek .day.peek .day-head').tap(), peekmouse: p => L.at(p, '#eWeek .day.peek .day-head').click() }
if (routes[which]) await L.one('desktop: ' + which, async p => {
  await L.at(p, '#eWeek .day[data-day="6"] .day-head').scrollIntoViewIfNeeded(); await L.type(p, SDO, '0900'); L.log('   caret', await L.caret(p)); await L.pic(p, 'held')
  await routes[which](p); await p.waitForTimeout(700); L.log('   on', await L.mon(p)); await L.at(p, SDO).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await L.pic(p, 'landed')
  L.check(/Jul 20/.test(await L.mon(p)) && await val(p) === '08:00', 'Sun 26 Jul says 08:00', [await L.mon(p), await val(p)])
  await L.toDate(p, '2026-07-13'); L.log('   19 Jul', await val(p)); await L.toDate(p, '2026-07-20'); L.log('   26 Jul again', await val(p))
}, { phone: false, touch: which === 'peek', w: 1440 })
/* the job's own box: two weeks holding one same wave with the same In-time line, made by the app's own buttons */
if (which === 'wave') await L.one('phone: the same wave made in two blank weeks', async p => {
  const make = async iso => { await L.toDate(p, iso); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); await L.at(p, '#sbBoard [data-wvadd="0"]').tap(); await p.waitForTimeout(400); await p.locator('.wavemenu .wm-row button').first().tap(); await p.waitForTimeout(500); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500); if (!(await L.lines(p)).length) { await L.at(p, '#eWeek .day[data-day="0"] [data-itadd]').tap(); await p.waitForTimeout(400) } await L.type(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]', 'IN TIME 0900'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); L.log('   made', await L.mon(p), await L.lines(p)) }
  await make('2026-08-03'); await make('2026-07-27'); await L.toDate(p, '2026-08-03')
  await L.type(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]', 'IN TIME 0700'); await L.pic(p, 'held'); await L.swipe(p, 'back')
  const l = await L.lines(p); L.log('   landed', await L.mon(p), l); for (let i = 0; i < 7; i++) await L.swipe(p, 'back', { dx: 170 }); await L.at(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await L.pic(p, 'landed')
  L.check(l[0]?.includes('09:00'), 'Mon 27 Jul says 09:00', l)
  await L.toDate(p, '2026-07-20'); await L.toDate(p, '2026-07-27'); L.log('   27 Jul again', await L.lines(p)); await L.toDate(p, '2026-08-03'); L.log('   3 Aug', await L.lines(p))
})
await L.closeAll()
