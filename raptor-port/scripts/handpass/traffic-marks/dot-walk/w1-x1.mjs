/* X1 (F-D1 = A-D1): the waiting dot a hollow ring on every face that shows a waiting removal; filled after Publish.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x1.mjs */
import { L, fresh, make, pubAL, COMMON, dotsTxt, dotsPx, dotZoom, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', DI = 0, GI = 1, N = `X1-${SZ}`
const { b, p } = await fresh(SZ)
await make(p, DI, GI, COMMON)
const look = async (tag, root) => {
  const o = await L.openAir(p, root, DI, GI)
  const ds = await dotsPx(p)
  L.log(`${N} ${tag} [${o}] ${await seqKey(p)}\n${await dotsTxt(p)}`)
  await L.airPic(p, `${N}-${tag}`); await dotZoom(p, `${N}-${tag}-zoom`)
  await L.closeAir(p); return ds
}
/* Edit Schedule: ✕ on L2, a picture right after the tap and settled */
await L.weekDay(p, DI); await L.openAir(p, '#eWeek', DI, GI)
await L.tapPics(p, '#airBody [data-airdel="1"]', `${N}-1-x-L2`)
await L.closeAir(p)
const w = {}
w.edit = await look('2-wait-edit', '#eWeek')
await L.openBoard(p, DI); w.board = await look('3-wait-board', '#schedBoard'); await L.closeBoard(p)
await L.weekDay(p, DI, 'viewsched'); L.log('vwork on', await L.viewWork(p, DI, true)); w.vwork = await look('4-wait-view-working', '#vWeek')
L.log('vwork off', await L.viewWork(p, DI, false)); w.vissued = await look('5-wait-view-issued', '#vWeek')
await L.go(p, 'editsched'); L.log('AL1', JSON.stringify(await pubAL(p, DI)))
const a = {}
a.edit = await look('6-out-edit', '#eWeek')
await L.openBoard(p, DI); a.board = await look('7-out-board', '#schedBoard'); await L.closeBoard(p)
await L.weekDay(p, DI, 'viewsched'); a.vissued = await look('8-out-view-issued', '#vWeek')
const one = (ds, kind) => ds && ds.length === 1 && ds[0].kind === kind
for (const k of ['edit', 'board', 'vwork']) {
  const d = (w[k] || [])[0]
  L.check(`X1 ${SZ} waiting ${k}`, one(w[k], 'wait') && d.bg === 'rgba(0, 0, 0, 0)' && d.centre === 'window', 'one ring: background transparent, 1.5px border, centre pixel the window',
    d ? `${d.kind}${d.seq} bg ${d.bg} border ${d.bw} ${d.bc} centre rgb(${d.px}) = ${d.centre}, alc ${d.alc}, window ${d.boxBg}` : 'no dot')
}
L.check(`X1 ${SZ} waiting view-issued`, (w.vissued || []).length === 0, 'issued face: no dot (D3141), L2 still listed', (w.vissued || []).length + ' dots')
for (const k of ['edit', 'board', 'vissued']) {
  const d = (a[k] || [])[0]
  L.check(`X1 ${SZ} out ${k}`, one(a[k], 'newest') && d.centre === 'dot colour' && d.bg === d.alc, 'filled: background the colour, centre pixel the colour',
    d ? `${d.kind}${d.seq} bg ${d.bg} centre rgb(${d.px}) = ${d.centre}, alc ${d.alc}` : 'no dot')
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
