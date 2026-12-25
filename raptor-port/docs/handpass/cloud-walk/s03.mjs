import * as L from './lib.mjs'
L.begin('s03-05')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
await L.one('step3 into a week never opened', async p => {
  await L.type(p, V, 'VL IN TIME 0900'); await L.swipe(p, 'back')
  L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, '3-landed')
  const B = await L.base(); const d = L.diff(B['6'], await L.snap(p)); L.check(/Jul 6/.test(await L.mon(p)) && !d.length, '6 Jul stays blank', d)
  L.log('   saved weeks:', await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('weeks/'))))
  await L.swipe(p, 'back'); L.log('   swiped on: ', await L.mon(p)); await L.pic(p, '3-within')
  for (let i = 0; i < 8 && /Jul 6/.test(await L.mon(p)); i++) await L.swipe(p, 'on')
  L.log('   swiped forward again to', await L.mon(p), await L.lines(p)); await L.pic(p, '3-return')
  const r = await L.both(p, '3', { weeks: ['6', '13', '20'] })
  L.check(!r['6'].length && !r['20'].length && L.itOnly(r['13']).length === 1 && r['13'][0].includes('VL IN TIME 09:00') && r['13'].length === 2 && r.kept, 'saved on 13 Jul alone', r['13'])
  L.check(!p.errs.length, 'no console error', p.errs)
})
await L.one('step5 caret left behind', async p => {
  await L.type(p, V, 'VL IN TIME 0900')
  for (let i = 0; i < 6; i++) { await L.swipe(p, 'on'); L.log('   swipe', i + 1, 'caret', await L.caret(p), 'undo greyed', await L.at(p, '#undoBtn').isDisabled()) }
  await L.pic(p, '5-sunday')
  await L.swipe(p, 'on'); L.log('   on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, '5-landed')
  const r = await L.both(p, '5')
  L.check(!r['20'].length && r['13'].length === 2 && r['13'][0].includes('«VL IN TIME 09:00»') && r.kept, 'saved on 13 Jul; 20 Jul as it was', { 13: r['13'], 20: r['20'] })
})
await L.closeAll()
