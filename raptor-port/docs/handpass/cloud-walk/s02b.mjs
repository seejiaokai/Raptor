import * as L from './lib.mjs'
L.begin('s02b')
await L.base()
const br = p => p.evaluate(() => { const e = document.querySelector('#eWeek [data-txt="ff:0.0.0.br"]'); return { shown: e.innerText, text: e.textContent, cls: e.className, ph: e.getAttribute('data-ph'), html: e.outerHTML.slice(0, 200) } })
/* the brief box: tapped, nothing typed, then left in the ordinary way — no change of week */
for (const how of ['tab', 'tap', 'swipe']) await L.one('brief ' + how, async p => {
  await L.toDate(p, '2026-07-20'); L.log('   before', await br(p)); await L.tapInto(p, '#eWeek [data-txt="ff:0.0.0.br"]'); L.log('   held', await br(p)); await L.pic(p, how + '-held')
  if (how === 'tab') await p.keyboard.press('Tab'); if (how === 'tap') await L.at(p, '#eWeek .day[data-day="0"] .day-head').tap({ position: { x: 90, y: 5 } }); if (how === 'swipe') { await L.swipe(p, 'back'); await L.toDate(p, '2026-07-20') }
  await p.waitForTimeout(500); L.log('   after', await br(p), 'caret', await L.caret(p)); const und = !(await L.at(p, '#undoBtn').isDisabled()); await L.pic(p, how + '-after')
  L.check(!und, 'nothing saved', { undoLit: und, hist: L.histOf(await L.changes(p, how + '-changes')) })
})
await L.closeAll()
