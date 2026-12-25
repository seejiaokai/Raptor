import * as L from './lib.mjs'
L.begin('s06')
await L.base()
for (const [name, key, words, want] of [['title', 'wl:0.0', 'SC', 'SC'], ['callsign', 'ff:0.0.0.cs', 'UR', 'UR'], ['takeoff', 'ff:0.0.0.to', '0900', '09:00'], ['remark', 'fr:0.0.0.0', '1B: BFM-9', '1B: BFM-9']]) await L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, `#eWeek [data-txt="${key}"]`, words); L.log('   caret', await L.caret(p)); await L.pic(p, name + '-held')
  await L.swipe(p, 'back'); L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, name + '-landed')
  const r = await L.both(p, name)
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek .day[data-day="0"] [data-txt="wl:0.0"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await L.pic(p, name + '-wave20')
  await L.toDate(p, '2026-07-13'); await L.at(p, '#eWeek .day[data-day="0"] [data-txt="wl:0.0"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await L.pic(p, name + '-wave13')
  L.check(!r['13'].length && r['20'].some(x => x.startsWith(key) && x.endsWith(`«${want}»`)) && r.kept && (name !== 'title' || (r['20'].some(x => x.startsWith('day0 standalone')) && L.itOnly(r['20']).length === 2)), 'Mon 20 alone', { 20: r['20'], 13: r['13'] })
})
await L.closeAll()
