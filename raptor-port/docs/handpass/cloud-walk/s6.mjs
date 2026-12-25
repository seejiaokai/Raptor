/* step 6: AVALON on Thursday with Vandal, AVALON on Friday empty */
import * as L from './act.mjs'
async function cx(p, key, on) {
  await L.press(p, `#sbBoard [data-lcx="${key}"]`); await L.sleep(300)
  await L.press(p, on ? '#cxSave' : '#cxUn'); await L.sleep(500)
  return p.evaluate(k => { const b = document.querySelector(`#sbBoard [data-lcx="${k}"]`); return b ? b.className + ' “' + (b.title || '') + '”' : 'no button' }, key)
}
await L.run('step 6', async (p, T) => {
  await L.board(p, 3)
  const g = await L.addWave(p, 3, 'avalon')
  const S = L.seat(3, g, 0, 0, 'p'); const r = await L.arm(p, S); const V = r.find(x => /^Vandal/.test(x.title)).id
  await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  L.log('Thursday AVALON', await L.setLine(p, 3, g, 0, { br: '1500' }), 'START', await L.vis(p, L.bf(g, 'to', 0, 3)).inputValue(), 'END', await L.vis(p, L.bf(g, 'ld', 0, 3)).inputValue(), 'seat', await L.seated(p, S)); await L.pic(p, T + '6-thu')
  await L.toDay(p, 4); const h = await L.addWave(p, 4, 'avalon'), F = L.seat(4, h, 0, 0, 'p')
  L.log('Friday B', await L.setLine(p, 4, h, 0, { br: '1500' }))
  const a = await L.trySeat(p, T + '6a-fri-B1500', F, V); L.log('  said once: ' + ((a.t.match(/crew rest/g) || []).length === 1))
  L.log('Friday B', await L.setLine(p, 4, h, 0, { br: '' })); await L.trySeat(p, T + '6b-fri-nothing-typed', F, V)
  L.log('Friday B', await L.setLine(p, 4, h, 0, { br: '1500' }))
  await L.toDay(p, 3); L.log('Thursday, Vandal’s row, CX put on: ' + await cx(p, `3.${g}.0.0`, true)); await L.pic(p, T + '6c-thu-cx')
  await L.toDay(p, 4); await L.trySeat(p, T + '6c-fri-thursday-cx', F, V)
  await L.toDay(p, 3); L.log('Thursday, CX taken off: ' + await cx(p, `3.${g}.0.0`, false))
  await L.toDay(p, 4); await L.trySeat(p, T + '6d-fri-cx-off-again', F, V)
  await L.toDay(p, 3); L.log('Thursday B', await L.setLine(p, 3, g, 0, { br: '' })); await L.toDay(p, 4)
  await L.trySeat(p, T + '6e-fri-thursday-standing-by', F, V)
})
