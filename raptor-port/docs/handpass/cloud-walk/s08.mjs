import * as L from './lib.mjs'
L.begin('s08')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
const B = await L.base()
const now = async p => ({ on: (await L.mon(p)).slice(0, 14), l: (await L.lines(p)).slice(0, 2), undo: !(await L.at(p, '#undoBtn').isDisabled()), redo: !(await L.at(p, '#redoBtn').isDisabled()) })
const inView = p => p.evaluate(() => { const e = document.elementFromPoint(200, 150)?.closest('.day'); return e && e.dataset.day + ' ' + e.querySelector('.day-head').innerText.slice(0, 20).split(String.fromCharCode(10)).join(' ') })
for (const [name, first] of [['plain', null], ['held13', '#eWeek [data-txt="dr:6.0.0.str"]'], ['held13intime', V]]) await L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, V, 'VL IN TIME 0500'); await L.swipe(p, 'back')
  if (first === V) { for (let i = 0; i < 6; i++) await L.swipe(p, 'back', { dx: 180 }); L.log('   walked to', await inView(p)) }
  if (first) { await L.tapInto(p, first); L.log('   caret in a box of 13 Jul:', await L.caret(p)) }
  L.log('   before undo', await now(p))
  await L.at(p, '#undoBtn').tap(); await p.waitForTimeout(700); await L.still(p); const u = await now(p); L.log('   after one Undo', u, 'in view', await inView(p)); await L.pic(p, name + '-undo')
  L.check(/Jul 20/.test(u.on) && u.l[0].includes('05:40H') && !u.undo && u.redo && /^0/.test(await inView(p)), 'Undo: 20 Jul, 05:40, Monday in view', u)
  await L.at(p, '#redoBtn').tap(); await p.waitForTimeout(700); await L.still(p); const r = await now(p); L.log('   after one Redo', r, 'in view', await inView(p)); await L.pic(p, name + '-redo')
  L.check(/Jul 20/.test(r.on) && r.l[0].includes('VL* IN TIME *05:00') && r.undo && !r.redo, 'Redo: 05:00', r)
  const x = await L.both(p, name, { reloadToo: name === 'plain' })
  L.check(!x['13'].length && L.itOnly(x['20']).length === 1, '13 Jul untouched', x['13'])
})
await L.closeAll()
