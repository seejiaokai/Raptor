import * as L from './lib.mjs'
L.begin('s01')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
const go = (name, sw) => L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, V, 'VL IN TIME 0500'); L.log('   held:', await L.caret(p))
  await L.pic(p, name + '-held'); const u = p.url(); await sw(p); await L.still(p)
  L.log('   url same:', p.url() === u, 'on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, name + '-landed')
  const r = await L.both(p, name)
  L.check(r['20'].some(x => x.startsWith('it 0|0|0') && x.includes('VL IN TIME 05:00')) && L.itOnly(r['20']).length === 1 && !L.itOnly(r['13']).length && r.kept, 'saved on Mon 20 only, kept', { 20: L.itOnly(r['20']), 13: L.itOnly(r['13']) })
})
await go('plain', p => L.swipe(p, 'back'))
await go('slow', p => L.swipe(p, 'back', { step: 60, n: 20, rest: 300 }))
await go('flick', async p => { const y = await L.bareY(p); await L.finger(p, [[150, y], [200, y]], { step: 0, rest: 0 }) })
await go('online', async p => { const b = await L.at(p, V).boundingBox(); await L.finger(p, L.across(80, 230, b.y + b.height / 2)) })
await L.closeAll()
