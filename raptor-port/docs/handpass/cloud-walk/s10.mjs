import * as L from './lib.mjs'
L.begin('s10')
await L.base()
const B = await L.base()
await L.one('two weeks in one breath', async p => {
  await L.toDate(p, '2026-07-27'); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); await L.at(p, '#sbBoard [data-wvadd="0"]').tap(); await p.waitForTimeout(400); await L.pic(p, 'menu'); await p.locator('.wavemenu .wm-row button').first().tap(); await p.waitForTimeout(500); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500)
  await L.at(p, '#eWeek .day[data-day="0"] [data-itadd]').tap(); await p.waitForTimeout(500); L.log('   after + In-time:', await L.lines(p), 'caret', await L.caret(p))
  await p.keyboard.press('Control+A'); await p.keyboard.type('IN TIME 0930'); await p.waitForTimeout(150); await L.pic(p, 'held')
  /* straight back across 27 Jul's Monday, then every swipe begun while the last still slides */
  const y = await L.bareY(p); L.log('   y', y); for (let i = 0; i < 9; i++) { await L.finger(p, L.across(80, 230, y, 6), { step: 12, rest: 20 }); await p.waitForTimeout(70); if (/Jul 13/.test(await L.mon(p))) break }
  await L.still(p); L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, 'landed')
  L.check(/Jul 13/.test(await L.mon(p)) && await L.caret(p) === 'none', 'two weeks crossed, no box holds the caret', [await L.mon(p), await L.caret(p)])
  const d13 = await L.land(p, '13'); L.check(!d13.length, '13 Jul as it was on landing', d13)
  const r = await L.both(p, 'x', { weeks: ['27', '20', '13'] })
  L.check(!r['13'].length && !r['20'].length && L.itOnly(r['27']).length === 1 && r['27'].some(x => x.includes('IN TIME 09:30')) && r.kept, 'saved on 27 Jul once', L.itOnly(r['27']))
})
/* the job's own box in two weeks alike: does the arriving week show its own line? */
await L.one('one same wave in two weeks', async p => {
  const make = async iso => { await L.toDate(p, iso); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); await L.at(p, '#sbBoard [data-wvadd="0"]').tap(); await p.waitForTimeout(400); await p.locator('.wavemenu .wm-row button').first().tap(); await p.waitForTimeout(500); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500); if (!(await L.lines(p)).length) { await L.at(p, '#eWeek .day[data-day="0"] [data-itadd]').tap(); await p.waitForTimeout(400) } await L.type(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]', 'IN TIME 0900'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); L.log('   made', await L.mon(p), await L.lines(p)) }
  await make('2026-08-03'); await make('2026-07-27'); await L.toDate(p, '2026-08-03'); await L.type(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]', 'IN TIME 0700'); await L.pic(p, 'same-held'); await L.swipe(p, 'back')
  const l = await L.lines(p); L.log('   landed', await L.mon(p), l); for (let i = 0; i < 6; i++) await L.swipe(p, 'back', { dx: 170 }); await L.at(p, '#eWeek .day[data-day="0"] [data-itline="0|0|0"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await L.pic(p, 'same-landed')
  L.check(l[0]?.includes('09:00'), 'Mon 27 Jul says 09:00 on landing', l)
  await L.toDate(p, '2026-07-20'); await L.toDate(p, '2026-07-27'); L.log('   27 Jul again', await L.lines(p)); await L.pic(p, 'same-again'); await L.toDate(p, '2026-08-03'); L.log('   3 Aug', await L.lines(p))
})
await L.closeAll()
