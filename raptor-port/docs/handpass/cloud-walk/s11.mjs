import * as L from './lib.mjs'
const only = process.argv[2]
L.begin('s11-' + only)
await L.base()
const board = p => p.evaluate(() => ({ head: document.querySelector('#schedBoard .sbday.on')?.innerText, it: [...document.querySelectorAll('#schedBoard [data-itline]')].map(e => e.dataset.itline + ' ' + e.innerText), f: [...document.querySelectorAll('#schedBoard [data-bfld]')].map(e => e.dataset.bfld).filter(k => /^ff|^fr/.test(k)).slice(0, 2), pub: document.querySelector('#schedBoard [data-beak]')?.dataset.beak }))
const slide = async (p, from, to, touch, slow = 30) => { const a = await L.at(p, `#schedBoard [data-sbtab="${from}"]`).boundingBox(), z = await L.at(p, `#schedBoard [data-sbtab="${to}"]`).boundingBox(); const y = a.y + a.height / 2, x0 = a.x + a.width / 2, x1 = z.x + z.width / 2, pts = L.across(x0, x1 - x0, y, 12)
  if (touch) return L.finger(p, pts, { step: slow, rest: 120 })
  await p.mouse.move(x0, y); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(...q); await p.waitForTimeout(slow) } await p.waitForTimeout(100); await p.mouse.up() }
const cases = { intime: ['#schedBoard [data-itline="0|0|0"]', 'VL IN TIME 0500', 'it 0|0|0', 'VL IN TIME 05:00'], takeoff: ['#schedBoard [data-bfld="ff:0.0.0.to"]', '0900', 'ff:0.0.0.to', '09:00'], remark: ['#schedBoard [data-bfld="fr:0.0.0.0"]', '1B: BFM-9', 'fr:0.0.0.0', '1B: BFM-9'] }
for (const touch of [false, true]) { const [sel, words, key, want] = cases[only]; const n = only + (touch ? '-finger' : '-mouse'); await L.one(n, async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-sbday="0"]').click(); await p.waitForTimeout(600)
  /* what Wednesday's board says before anything */
  await L.at(p, '#schedBoard [data-sbtab="2"]').click(); await p.waitForTimeout(500); const wed = await board(p); await L.at(p, '#schedBoard [data-sbtab="0"]').click(); await p.waitForTimeout(500)
  await L.type(p, sel, words); L.log('   caret', await L.caret(p)); await L.pic(p, n + '-held'); await slide(p, 0, 2, touch); await p.waitForTimeout(700); const b = await board(p); await L.pic(p, n + '-wed'); L.log('   after the slide', b, 'caret', await L.caret(p))
  L.check(/Wed/.test(b.head) && JSON.stringify(b) === JSON.stringify(wed), "the body is Wednesday's, unchanged", { b, wed })
  await slide(p, 2, 0, touch); await p.waitForTimeout(600); const m = await board(p); await L.pic(p, n + '-mon'); L.log('   slid back', m)
  if (only === 'intime') { await L.at(p, '#schedBoard [data-sbtab="0"]').click(); await L.type(p, '#schedBoard [data-itline="0|0|1"]', 'RU IN TIME 0530') }
  await L.at(p, '#schedBoard [data-sbweek="-1"]').click(); await p.waitForTimeout(700); L.log('   week arrow back', await board(p)); await L.pic(p, n + '-week13'); await L.at(p, '#sbDone').click(); await p.waitForTimeout(600)
  const r = await L.both(p, n)
  L.check(!r['13'].length && r['20'].some(x => x.startsWith(key) && x.endsWith(`«${want}»`)) && (only !== 'intime' || r['20'].some(x => x.includes('RU IN TIME 05:30'))) && !r['20'].some(x => /^(it 2|ff:2|fr:2|day2)/.test(x)) && r.kept, 'Mon 20 alone', { 20: r['20'], 13: r['13'] })
}, { phone: false, touch }) }
await L.closeAll()
