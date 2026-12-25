import * as L from './lib.mjs'
L.begin('s02')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
/* held, nothing typed, and the control: the line put in twice from another week */
for (const [name, sel] of [['intime', V], ['atime', '#eWeek [data-atime="0.0.0"]'], ['area', '#eWeek [data-area="0.0.0"]'], ['takeoff', '#eWeek [data-txt="ff:0.0.0.to"]'], ['brief', '#eWeek [data-txt="ff:0.0.0.br"]']]) await L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await L.tapInto(p, sel)
  const c = await L.caret(p); L.log('   caret', c); await L.pic(p, name + '-held')
  L.check(c !== 'none', 'the caret is in the box', c)
  await L.swipe(p, 'back'); L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, name + '-landed')
  const undoOff = await L.at(p, '#undoBtn').isDisabled()
  const r = await L.both(p, name, { reloadToo: name === 'intime' || name === 'atime' })
  L.check(!r['20'].length && !r['13'].length && undoOff && /No changes/.test(r.h['20']) && /No changes/.test(r.h['13']) && r.kept !== false, 'nothing changed in either week', { 20: r['20'], 13: r['13'], undoOff })
})
await L.closeAll()
