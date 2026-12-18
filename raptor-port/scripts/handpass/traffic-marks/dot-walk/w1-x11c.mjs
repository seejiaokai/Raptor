/* X11 follow-up: on a never-published day (no dots), a tap in the 6px gap between two boxes at the words' column — what
   takes the keys? (compares with X11's tap on a dot). run from raptor-port: SZ=P node …/w1-x11c.mjs */
import { L, fresh, make, COMMON, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'P', N = `X11c-${SZ}`
const { b, p } = await fresh(SZ)
await make(p, 1, 1, COMMON, false)
await L.weekDay(p, 1); await L.openAir(p, '#eWeek', 1, 1)
const a = await p.locator('#airBody [data-airi="0"]').boundingBox(), c = await p.locator('#airBody [data-airi="1"]').boundingBox()
const x = a.x + 25, y = (a.y + a.height + c.y) / 2
const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e.id || e.className || e.tagName }, [x, y])
if (SZ === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
await L.wait(p, 400)
L.log(`${N} draft day: tap in the gap at (${Math.round(x)},${Math.round(y)}), under it ${under} → keys on ${await p.evaluate(() => { const e = document.activeElement; return e.dataset.airi != null ? 'box ' + e.dataset.airi : e.tagName })}`)
await L.airPic(p, `${N}-draft-gap-tap`)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
