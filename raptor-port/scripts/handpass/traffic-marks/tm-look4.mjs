/* his look page, round 4 (chat 287, 5 Dec 26): card K, found by the fresh Opus code read of D3283 — card C's jump still
   happens where the line under the removed one has an identical twin. Made through the app's own controls; the "drawn"
   picture moves the built dot's own element to where option A would put it, for the picture only. run from raptor-port:
   TM_URL=http://localhost:4297/ TM_OUT=docs/mock/2026-12-04-traffic-look/img4 SZ=P DPR_P=3 node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const K2 = '1 X TANKER / AR NORTH / FL220 / 1000H - 1130H'
const w = await L.world(SZ); const p = w.p
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.F, X.H, X.K, X.K]))
L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
await L.openAir(p, '#eWeek', X.DI, X.GI)
await L.airPic(p, `k1-before-${SZ}`)
await L.pressX(p, 1)
await L.airPic(p, `k2-x-helo-${SZ}`)
await L.typeLine(p, 1, K2)
L.log('today', L.rowsShort(await L.airRows(p)))
await L.airPic(p, `k3-today-${SZ}`)
L.log('drawn', await p.evaluate(() => {
  const body = document.querySelector('#airBody'), gone = body.querySelector(':scope > .trgone')
  const row = body.querySelector('[data-airi="1"]').closest('.airrow')
  if (!gone || !row) return 'missing'
  body.insertBefore(gone, row); return 'dot moved above the re-timed tanker'
}))
await L.airPic(p, `k4-drawn-${SZ}`)
await L.closeAir(p)
console.log('errs', JSON.stringify(p.errs || []))
await w.b.close()
