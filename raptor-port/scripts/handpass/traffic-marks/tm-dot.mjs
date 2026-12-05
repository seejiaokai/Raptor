/* his idea of 4 Dec 26 (chat 277), DRAWN ON THE REAL APP, not built: a removed traffic line is a small dot in the gap
   between the two lines it sat between, in its amendment's colour — a hollow ring while waiting, filled once out — so it
   takes no row and nothing moves when ✕ is pressed. Drawn by a style laid over the built window (nothing in the app
   changes); several removed lines in one gap stand side by side.
   run from raptor-port: TM_URL=… TM_OUT=docs/mock/2026-12-04-traffic-look/dot SZ=P|D DPR_P=3 node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const CSS = `
#airBody .trgone{height:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;position:relative;overflow:visible;line-height:0;font-size:0}
#airBody .trgone .adot{display:none !important}
#airBody .trgone > span:not(.adot){position:absolute !important;display:block !important;left:22px;top:-6px;width:6px;height:6px;border-radius:50%;
  background:var(--alc) !important;text-decoration:none !important;border:0;padding:0;margin:0;text-indent:0;box-sizing:border-box}
#airBody .trgone > span[data-aln]{background:transparent !important;border:1.5px solid var(--alc) !important}
#airBody .trgone > span::before,#airBody .trgone > span::after{content:none !important}
#airBody .trgone + .trgone > span:not(.adot){left:32px}
#airBody .trgone + .trgone + .trgone > span:not(.adot){left:42px}
#airBody .trgone + .trgone + .trgone + .trgone > span:not(.adot){left:52px}
/* the read list has no gap between lines (a wrapped line starts under the bullet), and nothing there is pressed: the dot
   gets a thin row of its own, 10px, at the words' start; removed lines side by side share it */
#airBody .airview > .trgone{display:block;height:10px !important}
#airBody .airview > .trgone + .trgone{height:0 !important}
#airBody .airview > .trgone > span:not(.adot){left:15px;top:2px}
#airBody .airview > .trgone + .trgone > span:not(.adot){left:25px;top:-8px}
#airBody .airview > .trgone + .trgone + .trgone > span:not(.adot){left:35px}
#airBody .airview > .trgone + .trgone + .trgone + .trgone > span:not(.adot){left:45px}`
const at = () => (globalThis.__p).evaluate(() => {
  const y = e => e ? Math.round(e.getBoundingClientRect().y) : null
  return { box: y(document.querySelector('#airpop .airpop-box')), rows: [...document.querySelectorAll('#airBody > .airrow:not(.trgone)')].map(y), add: y(document.getElementById('airAdd')) }
})
const { b, p } = await L.world(SZ); globalThis.__p = p
await L.signIn(p); await p.addStyleTag({ content: CSS }); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
await X.build(p, 'AL2')
await L.openAir(p, '#eWeek', X.DI, X.GI)
L.log('dot-1', await L.rowsKey(p)); await L.airPic(p, `dot-1-two-amendments-${SZ}`)
const a = await at(); await L.pressX(p, 2); const c = await at()
L.log(`dot ${SZ} before ${JSON.stringify(a)}`); L.log(`dot ${SZ} after  ${JSON.stringify(c)}`)
await L.airPic(p, `dot-2-after-x-${SZ}`); await L.closeAir(p)
/* View-only, the issued AL2: the helo's dot between the tanker and the trainer */
await L.weekDay(p, X.DI, 'viewsched'); await L.openAir(p, '#vWeek', X.DI, X.GI)
await L.airPic(p, `dot-3-view-only-${SZ}`); await L.closeAir(p)
L.log('errs', JSON.stringify(p.errs)); await b.close()

/* every line removed, AL1 out, View-only */
{
  const { b, p } = await L.world(SZ)
  await L.signIn(p); await p.addStyleTag({ content: CSS }); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
  L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.T, X.F, X.K]))
  await L.publishDay(p, X.DI)
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  for (let k = 0; k < 5; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (!n) break; await L.pressX(p, n - 1) }
  await L.closeAir(p); await L.publishAL(p, X.DI)
  await L.weekDay(p, X.DI, 'viewsched'); await L.openAir(p, '#vWeek', X.DI, X.GI)
  await L.airPic(p, `dot-4-all-removed-view-${SZ}`); await L.closeAir(p)
  L.log('errs', JSON.stringify(p.errs)); await b.close()
}
