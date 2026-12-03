// The same as over.mjs, each stage's state saved and shot at phone size: before (AL1's dots), AL3 waiting, AL3 out.
// Run from raptor-port/ after busy.mjs, with the same ALW_URL and ALW_OUT (it starts from busy.mjs's saved state).
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import { writeFileSync } from 'node:fs'
const OUTD = process.env.ALW_OUT
const WED = 2, day = L.daySel(WED)
const SEAT = '2.0.0.1.p', RMK = 'fr:2.0.0.0'
const { b, ctx, p } = await L.world('D', `${OUTD}/state.json`)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, WED)
const save = async n => writeFileSync(`${OUTD}/st-${n}.json`, JSON.stringify(await ctx.storageState()))
await save('before')
await L.putAny(p, `${day} .seat[data-slot="${SEAT}"]`); await L.typeKey(p, RMK, 'ACM-4 REFLY')
await save('waiting')
await L.publishAL(p, WED); await save('out')
await b.close()
for (const n of ['before', 'waiting', 'out']) {
  const w = await L.world('PC', `${OUTD}/st-${n}.json`)
  await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, WED); await L.wait(w.p, 4500)
  await w.p.evaluate(d => { const D = document.querySelector(d); for (const e of document.querySelectorAll('body *')) { if (D.contains(e) || e.contains(D)) continue; const ps = getComputedStyle(e).position; if (ps === 'fixed' || ps === 'sticky') e.style.visibility = 'hidden' } }, day)
  const row = w.p.locator(`${day} .form`).first(); await row.scrollIntoViewIfNeeded()
  await row.screenshot({ path: `${OUTD}/over-${n}.png` })
  await w.b.close()
}
console.log('done')
