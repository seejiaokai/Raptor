import * as L from './lib.mjs'
L.begin('s07')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
await L.one('both Mondays published', async p => {
  L.log('   published 13 Jul:', await L.publish(p)); await L.pic(p, 'pub13'); const s13 = await L.snap(p)
  await L.toDate(p, '2026-07-20'); L.log('   published 20 Jul:', await L.publish(p)); await L.pic(p, 'pub20'); const s20 = await L.snap(p)
  L.log('   heads', s13['day0 head'], '|', s13['day0 signs'], '||', s20['day0 head'], '|', s20['day0 signs'])
  await L.type(p, V, 'VL IN TIME 0500'); await L.pic(p, 'held'); await L.swipe(p, 'back')
  let d = L.diff(s13, await L.snap(p)); L.check(!d.length, '13 Jul on landing exactly as published, names standing', d)
  await L.toDate(p, '2026-07-13'); await L.pic(p, 'mon13'); d = L.diff(s13, await L.snap(p)); L.check(!d.length, '13 Jul on a second look', d)
  await L.toDate(p, '2026-07-20'); await L.pic(p, 'mon20'); d = L.diff(s20, await L.snap(p)); L.check(d.some(x => /1 pending|1 change/.test(x)), '20 Jul has one pending', d)
  await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); L.log('   board of 20 Jul:', (await L.at(p, '#schedBoard').innerText()).slice(0, 260).split(String.fromCharCode(10)).join(' / ')); await L.pic(p, 'board20'); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500)
  /* the exact old line back, the caret in, and swiped */
  await L.type(p, V, '05:40H: FIRST WAVE VL IN TIME + WX/NOTAMS'); await L.swipe(p, 'back')
  await L.toDate(p, '2026-07-20'); await L.pic(p, 'mon20-back'); d = L.diff(s20, await L.snap(p)); L.check(!d.some(x => /pending|change/.test(x.split('->')[1] || '')), '20 Jul has nothing pending again', d)
  await L.toDate(p, '2026-07-13'); d = L.diff(s13, await L.snap(p)); L.check(!d.length, '13 Jul still as published', d)
  /* held with nothing typed, both published */
  await L.toDate(p, '2026-07-20'); await L.tapInto(p, V); await L.swipe(p, 'back'); d = L.diff(s13, await L.snap(p)); L.check(!d.length, 'held, nothing typed: 13 Jul as published', d); await L.reload(p); d = L.diff(s13, await L.snap(p)); L.check(!d.length, '13 Jul after a reload', d)
  await L.toDate(p, '2026-07-20'); d = L.diff(s20, await L.snap(p)); L.log('   20 Jul after a reload', d)
})
await L.closeAll()
