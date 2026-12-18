/* X9 follow-up: with the keys left in a box, Undo pressed without a blur (his iPhone's order) — is Redo still offered?
   Published day beside a never-published day (no dots there). Read the Redo button and the Undo step's note.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x9b.mjs */
import { L, fresh, make, COMMON, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X9b-${SZ}`
const { b, p } = await fresh(SZ)
await make(p, 0, 1, COMMON)              // Monday published
await make(p, 1, 1, COMMON, false)       // Tuesday never published
const btns = () => p.evaluate(() => ['undoBtn', 'redoBtn'].map(id => { const e = document.getElementById(id); return `${id} ${e ? (e.disabled ? 'greyed' : 'on') + ' "' + (e.title || '').slice(0, 50) + '"' : 'none'}` }).join(' | '))
for (const [di, tag] of [[0, 'published'], [1, 'draft']]) {
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, 1)
  await L.pressX(p, 1)
  L.log(`${N} ${tag} after ✕: ${await seqKey(p)} :: ${await btns()}`)
  const last = p.locator('#airBody [data-airi]').last(); const bb = await last.boundingBox()
  if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await L.wait(p, 200)
  L.log(`${N} ${tag} keys in: ${await p.evaluate(() => document.activeElement.dataset.airi)} :: ${await btns()}`)
  await p.evaluate(() => document.getElementById('undoBtn').click()); await L.wait(p, 500)
  L.log(`${N} ${tag} after Undo (no blur): ${await seqKey(p)} :: note "${await L.note(p)}" :: keys on ${await p.evaluate(() => document.activeElement.tagName + (document.activeElement.dataset.airi || ''))} :: ${await btns()}`)
  await L.airPic(p, `${N}-${tag}-after-undo-caret`)
  await p.evaluate(() => document.getElementById('redoBtn').click()); await L.wait(p, 500)
  L.log(`${N} ${tag} after Redo: ${await seqKey(p)} :: note "${await L.note(p)}" :: ${await btns()}`)
  await L.airPic(p, `${N}-${tag}-after-redo`)
  /* and the same with an ordinary press of Undo (the box blurred first, as a desktop click does) — for comparison */
  await L.closeAir(p)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
