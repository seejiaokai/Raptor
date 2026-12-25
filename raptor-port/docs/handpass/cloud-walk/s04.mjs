import * as L from './lib.mjs'
L.begin('s04')
await L.base()
const B = await L.base()
const toSunday = async p => { for (let i = 0; i < 6; i++) await L.swipe(p, 'on') }
for (const [name, key, words, want] of [['sdo', 'dr:6.0.0.str', '0900', '09:00'], ['note', 'dn:6.0', 'SUNDAY NOTE TYPED', 'SUNDAY NOTE TYPED']]) await L.one(name, async p => {
  await toSunday(p); await L.type(p, `#eWeek [data-txt="${key}"]`, words); L.log('   caret', await L.caret(p)); await L.pic(p, name + '-held')
  await L.swipe(p, 'on'); L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, name + '-landed')
  L.check(/Jul 20/.test(await L.mon(p)), 'swiped into 20 Jul', await L.mon(p))
  const r = await L.both(p, name)
  L.check(!r['20'].length && r['13'].some(x => x.startsWith(key) && x.endsWith(`«${want}»`)) && r['13'].every(x => x.startsWith(key) || x.startsWith('day6 head')) && r.kept, 'Sun 19 Jul alone, Sun 26 as it was', { 13: r['13'], sun26: B['20'][key], 20: r['20'] })
})
await L.closeAll()
