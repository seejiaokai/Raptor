import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s16-' + w)
await L.base()
const phone = w === 'phone'
await L.one('a line just made, ' + w, async p => {
  await L.toDate(p, '2026-07-20'); if (!phone) { await L.at(p, '#eWeek [data-sbday="0"]').click(); await p.waitForTimeout(600) }
  const add = L.at(p, phone ? '#eWeek .day[data-day="0"] [data-itadd]' : '#schedBoard [data-itadd="0|0"]'); await add.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); if (phone) await add.tap(); else await add.click(); await p.waitForTimeout(500)
  const c = await L.caret(p); L.log('   caret', c); L.check(/^0\|0\|2=/.test(c), 'the caret is in the new, third line', c); await L.pic(p, 'made')
  if (phone) await L.swipe(p, 'back'); else { await L.at(p, '#schedBoard [data-sbweek="-1"]').click(); await p.waitForTimeout(700); L.log('   board', await p.evaluate(() => document.querySelector('#schedBoard .sbday.on').innerText + ' ' + [...document.querySelectorAll('#schedBoard [data-itline^="0|0"]')].map(e => e.innerText).join(' / '))) ; await L.pic(p, 'arrow'); await L.at(p, '#sbDone').click(); await p.waitForTimeout(500) }
  const d = await L.land(p, '13'); await L.pic(p, 'landed'); L.check(!d.length, '13 Jul on landing has its two lines', d)
  const r = await L.both(p, 'x'); L.check(!r['13'].length && L.itOnly(r['20']).length === 1 && r['20'].some(x => x.startsWith('it 0|0|2: (none)')) && r.kept, 'the new line on 20 Jul once', L.itOnly(r['20']))
}, { phone })
await L.closeAll()
