/* [AL-LOOK] question 20 (2 Dec 26, chat 233) — on the Scheduler Board a cancelled item's words and times carry no strike
   (round 4's re-walk, F1): the board has never drawn one (main too), so with the amendment look a cancelled item whose
   cancel waits or is the newest reads only as "changed". Drawn on the real app: Monday's first Common Programme item
   cancelled through the board's CX, in its three states (waiting, out as AL1 the newest, older once an unrelated AL2
   goes out), each as built and as proposed — the board striking its words and times as Edit Schedule does: in the
   amendment's colour beside its line while waiting or newest, red once older. The proposal is laid on by a style tag
   (the rules a build would add), nothing else changed. Three times the size.
   Settings: ALW_URL (the served build), ALW_OUT (the picture folder), run from raptor-port/. */
import * as R from '../../../scripts/handpass/alw-r4-lib.mjs'
const { L, A } = R
console.log('draw-q20 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
L.log('cancel', await R.cancelPcx(p))
const PROPOSED = `
#schedBoard .cx :is(textarea,input):not(:placeholder-shown):not([data-aln]):not([data-alc]:not([data-alo])){
  text-decoration-line:line-through;text-decoration-color:rgba(240,85,95,.85);text-decoration-thickness:1px;text-decoration-skip-ink:none}
#schedBoard .cx :is(textarea,input):is([data-aln],[data-alc]:not([data-alo])):not(:placeholder-shown){
  text-decoration-line:underline line-through !important}`
const ROW = '#schedBoard .sb-arow.cx'
async function shot(name) {
  const row = p.locator(ROW).filter({ visible: true }).first()
  await row.scrollIntoViewIfNeeded(); await R.wait(p, 200)
  const r = await row.boundingBox()
  await p.screenshot({ path: `${L.OUT}/q20-${name}.png`, clip: { x: r.x - 8, y: r.y - 8, width: Math.min(820, r.width + 16), height: r.height + 16 } })
  return row.locator('textarea').first().evaluate(e => { const s = getComputedStyle(e); return [e.value, s.textDecorationLine, s.textDecorationStyle, s.textDecorationColor] })
}
async function both(state) {
  await A.away(p)
  L.log(state, 'built', await shot(`${state}-built`))
  const tag = await p.addStyleTag({ content: PROPOSED })
  await R.wait(p, 200)
  L.log(state, 'proposed', await shot(`${state}-proposed`))
  await tag.evaluate(e => e.remove()); await R.wait(p, 200)
}
await both('waiting')
await L.closeBoard(p); await A.away(p)
L.log('AL1', await L.publishAL(p, 0))
await L.openBoard(p, 0); await both('newest')
await L.closeBoard(p); await A.away(p)
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
L.log('AL2', await L.publishAL(p, 0))
await L.openBoard(p, 0); await both('older')
L.log('errors', p.errs)
await b.close()
