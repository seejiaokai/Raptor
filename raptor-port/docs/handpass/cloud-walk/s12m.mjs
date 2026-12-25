/* step 12: every standby seat of Tuesday pressed in turn, the crew list against the warning once he is seated. PART=1 or 2 splits the rows */
import * as L from './act.mjs'
const part = +(process.env.PART || 1)
await L.run('step 12 every seat, part ' + part, async (p, T) => {
  await L.board(p, 1)
  const lines = []
  if (part === 1) { const g = await L.addWave(p, 1, 'sc'); L.log('AM R 0600', await L.setLine(p, 1, g, 0, { rl: '0600' }), 'PM B 0900', await L.setLine(p, 1, g, 1, { br: '0900' })); lines.push([g, 0, 4], [g, 1, 4]) }
  else {
    const h = await L.addWave(p, 1, 'avalon'); L.log('AVALON 0800 to 1400, B 1030 (later than START)', await L.setLine(p, 1, h, 0, { to: '0800', ld: '1400', br: '1030' })); lines.push([h, 0, 4])
    const b = await L.addWave(p, 1, 'bb'); L.log('BB 1300 to 1900, R 0900, B 1000', await L.setLine(p, 1, b, 0, { to: '1300', ld: '1900', rl: '0900', br: '1000' })); lines.push([b, 0, 4])
  }
  const men = ['stiff', 'pump', 'casper', 'shaft']; let n = 0, ok = 0
  for (const [g, f, c] of lines) for (let a = 0; a < c; a++) for (const s of ['p', 'w']) {
    const sel = L.seat(1, g, f, a, s); if (!(await p.locator(sel).count())) { L.log(`  no seat ${g}.${f}.${a}.${s}`); continue }
    const r = await L.trySeat(p, `${T}12a-main-${g}_${f}_${a}_${s}`, sel, men[n % men.length]); n++; if (r.ok) ok++
  }
  L.log(`seats pressed ${n}, agree ${ok}`)
})
