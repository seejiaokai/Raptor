/* X7 follow-up: after one ✕ press, what stands under the same finger point — the gap, or a neighbour's ✕? (read only)
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x7b.mjs */
import { L, fresh, make, COMMON, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X7b-${SZ}`
const { b, p } = await fresh(SZ)
await make(p, 0, 1, COMMON)
await L.weekDay(p, 0); await L.openAir(p, '#eWeek', 0, 1)
const rects = () => p.evaluate(() => [...document.querySelectorAll('#airBody .del')].map(d => { const r = d.getBoundingClientRect(); return `${d.dataset.airdel}:${Math.round(r.top)}-${Math.round(r.bottom)} x${Math.round(r.left)}-${Math.round(r.right)}` }).join(' '))
const bb = await p.locator('#airBody [data-airdel="1"]').boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2
L.log(`${N} before: finger at ${Math.round(x)},${Math.round(y)} ✕ boxes ${await rects()}`)
if (SZ === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
await L.wait(p, 500)
const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}.${e.className} ${e.dataset.airdel != null ? 'airdel ' + e.dataset.airdel : ''} ${e.id}` : 'none' }, [x, y])
L.log(`${N} after: ✕ boxes ${await rects()} :: under the same point: ${under}`)
/* a second tap at the same point, slow (1s later — no double tap), to see what a tap there does */
if (SZ === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
await L.wait(p, 500)
L.log(`${N} after a slow second tap there: ${JSON.stringify((await L.traffic(p, 0, 1)).map(s => s.slice(0, 8)))}`)
await L.pic(p, `${N}-second-tap-slow`, '#airpop .airpop-box', 8)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
