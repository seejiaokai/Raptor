// q-sight - walker Q's check of a lead seen in U31's pictures: does a row tapped at the foot of the phone's screen open
// its editor in sight? Kestrel on 149 (world.json). Each row is scrolled so its tap point sits near the screen's foot
// (as a person reaching the end of the screen would tap it), tapped, and measured at the lift and 1.2 s later.
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, shot, rowSel, foldSel, foldUnit, PID, pidOf } from './q-lib.mjs'
say('q-sight v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const meas = () => p.evaluate(() => {
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 0)
  const c = document.querySelector('#accEdCancel, #accArCancel')
  const r = ed?.getBoundingClientRect(), cb = c?.getBoundingClientRect()
  return { sy: Math.round(scrollY), vh: innerHeight, edTop: r ? Math.round(r.top) : null, edBottom: r ? Math.round(r.bottom) : null, cancelTop: cb ? Math.round(cb.top) : null, cancelInSight: cb ? cb.bottom <= innerHeight && cb.top >= 0 : null }
})
async function tapAtFoot(sel, name, footGap = 60) {
  const l = p.locator(sel).first()
  await l.scrollIntoViewIfNeeded(); await sleep(300)
  const b0 = await l.boundingBox()
  /* scroll the page so the row's middle sits footGap px above the screen's foot */
  await p.evaluate(dy => window.scrollBy(0, dy), b0.y + b0.height / 2 - (874 - footGap)); await sleep(400)
  const b = await l.boundingBox()
  await p.touchscreen.tap(b.x + 40, b.y + b.height / 2)
  await sleep(30); const a = await meas(); await shot(w, name + '-tap'); await sleep(1200); const z = await meas(); await shot(w, name)
  return { tapY: Math.round(b.y + b.height / 2), atLift: a, settled: z }
}
try {
  await signIn(w, 'ad9'); await users(w)
  const u142 = await foldUnit(w, 142)
  FACT('sight.whole.shrike', await tapAtFoot(rowSel(await pidOf(w, 'Shrike')), 'SIGHT-1-whole-shrike'))
  await tap(w, '#accEdCancel', 500)
  await tap(w, foldSel(u142), 700)
  FACT('sight.short.ranger', await tapAtFoot(rowSel(PID.us, u142), 'SIGHT-2-short-ranger'))
  await tap(w, '#accEdCancel', 500)
  FACT('sight.short.saber', await tapAtFoot(rowSel(PID.ad, u142), 'SIGHT-3-short-saber'))
  await tap(w, '#accEdCancel', 500)
  FACT('sight.short.ace', await tapAtFoot(rowSel('dj', u142), 'SIGHT-4-short-ace'))
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
