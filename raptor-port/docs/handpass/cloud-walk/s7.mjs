/* step 7: Sunday 19 July into Monday 20 July. Also what a typed TBC does, on the board and on the week */
import * as L from './act.mjs'
await L.run('step 7', async (p, T) => {
  await L.board(p, 6)
  const g = await L.addWave(p, 6, 'avalon'), S = L.seat(6, g, 0, 0, 'p'); let r = await L.arm(p, S); const V = r.find(x => /^Vandal/.test(x.title)).id
  await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  L.log('Sunday AVALON', await L.setLine(p, 6, g, 0, { br: '1500' }), 'seat', await L.seated(p, S)); await L.pic(p, T + '7-sun')
  await L.press(p, p.phone ? '#sbNextDay' : '#sbDays [data-sbweek="1"]'); await L.sleep(1200)
  if (await L.curDay(p) !== 0) await L.toDay(p, 0)
  L.log('now on ' + await p.evaluate(() => document.querySelector('#sbDay').textContent + ' ' + document.querySelector('#sbDate').textContent))
  const h = await L.addWave(p, 0, 'avalon'), F = L.seat(0, h, 0, 0, 'p')
  L.log('Monday B', await L.setLine(p, 0, h, 0, { br: '1500' })); await L.trySeat(p, T + '7a-mon-B1500', F, V)
  L.log('Monday B', await L.setLine(p, 0, h, 0, { br: '1859' })); await L.trySeat(p, T + '7b-mon-B1859', F, V)
  L.log('Monday B', await L.setLine(p, 0, h, 0, { br: '' })); await L.trySeat(p, T + '7c-mon-nothing-typed', F, V)
  L.log('Monday R', await L.setLine(p, 0, h, 0, { rl: '1500' })); await L.trySeat(p, T + '7d-mon-R1500', F, V)
  /* TBC */
  L.log('R cleared, then TBC typed in the empty B', await L.setLine(p, 0, h, 0, { rl: '', br: 'TBC' }), 'note: ' + await L.toast(p)); await L.pic(p, T + '7e-tbc-in-empty-B')
  L.log('B 1500, then TBC over it', await L.setLine(p, 0, h, 0, { br: '1500' }), await L.setLine(p, 0, h, 0, { br: 'TBC' }), 'note: ' + await L.toast(p)); await L.pic(p, T + '7f-tbc-over-1500')
})
