/* the fixture: the drawing's state A and B on Tuesday (di 1), WAVE 2 (gi 1), built through the app's own controls */
import * as L from './tm-lib.mjs'
export const DI = 1, GI = 1
export const T = '1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H', T2 = '1 X TRANSPORT / WEST HIGH / FL260 / 1300H - 1715H'
export const F = '2 X FIGHTER / EAST LOW / 5000-FL150 / 0930H - 1100H', F2 = '2 X FIGHTER / EAST LOW / 5000-FL150 / 0945H - 1100H'
export const K = '1 X TANKER / AR NORTH / FL220 / 0930H - 1100H', H = '1 X HELO / SOUTH / 500-2000 / 1000H - 1130H'
export const R = '2 X TRAINER / WEST LOW / 3000-8000 / 1400H - 1530H'
/* first wave's never-changed traffic */
export const W1 = ['1 X AWACS / NORTH / FL300 / 0800H - 1200H']

/* to: 'orig' | 'A' (AL1 out) | 'AL2' (AL1+AL2 out) | 'B' (AL2 out + waiting) ; returns a log of each step */
export async function build(p, to = 'B', { di = DI, gi = GI } = {}) {
  const st = []
  st.push('w1 ' + await L.setLines(p, '#eWeek', di, 0, W1))
  st.push('orig lines ' + await L.setLines(p, '#eWeek', di, gi, [T, F, K, H]))
  const o = await L.publishDay(p, di); st.push('publish orig ' + JSON.stringify(o))
  if (to === 'orig') return st
  /* AL1: F → F2, H removed by ✕ */
  let r = await L.openAir(p, '#eWeek', di, gi); st.push('open ' + r)
  await L.typeLine(p, 1, F2); await L.pressX(p, 3); await L.closeAir(p)
  st.push('AL1 traffic ' + JSON.stringify(await L.traffic(p, di, gi)))
  const a1 = await L.publishAL(p, di); st.push('publish AL1 ' + JSON.stringify(a1))
  if (to === 'A') return st
  r = await L.openAir(p, '#eWeek', di, gi); await L.addRow(p)
  await L.typeLine(p, 3, R); await L.closeAir(p)
  st.push('AL2 traffic ' + JSON.stringify(await L.traffic(p, di, gi)))
  const a2 = await L.publishAL(p, di); st.push('publish AL2 ' + JSON.stringify(a2))
  if (to === 'AL2') return st
  r = await L.openAir(p, '#eWeek', di, gi); await L.typeLine(p, 0, T2); await L.closeAir(p)
  st.push('waiting traffic ' + JSON.stringify(await L.traffic(p, di, gi)) + ' state ' + JSON.stringify(await L.dayState(p, di)))
  return st
}
