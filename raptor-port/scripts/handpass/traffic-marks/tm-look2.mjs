/* his look page retaken on the built dot (chat 281, 5 Dec 26 — his D3279, after the walk's ring fix): cards B, C, D, F,
   every state made through the app's own controls, each picture the Traffic window cropped. Card C gains the two cases
   both walkers met (a line removed, then the line under its dot edited; a removed line typed back between its two
   neighbours). run from raptor-port:
   TM_URL=http://localhost:4296/ TM_OUT=docs/mock/2026-12-04-traffic-look/img2 SZ=P DPR_P=3 node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const K2 = '1 X TANKER / AR NORTH / FL220 / 1000H - 1130H'
const fresh = async (di) => { const w = await L.world(SZ); await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, di); return w }
const shot = async (p, name) => { const r = await L.rowsKey(p); L.log(`${name}: ${r}`); await L.airPic(p, `${name}-${SZ}`); return r }
const errs = []
const setPub = async (p, di, gi, lines) => {
  await L.weekDay(p, di)
  L.log('lines', await L.setLines(p, '#eWeek', di, gi, lines))
  L.log('publish', JSON.stringify(await L.publishDay(p, di)))
}

{ /* B: removed then added — in ONE amendment (Tue) and across TWO (Wed) */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.T, X.F, X.K, X.H])
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.pressX(p, 3); await L.addRow(p)
  await L.typeLine(p, (await p.locator('#airBody [data-airi]').count()) - 1, X.R)
  await shot(p, 'b1-one-amendment'); await L.closeAir(p)
  await setPub(p, 2, 1, [X.T, X.F, X.K, X.H])
  await L.openAir(p, '#eWeek', 2, 1); await L.pressX(p, 3); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1); await L.addRow(p)
  await L.typeLine(p, (await p.locator('#airBody [data-airi]').count()) - 1, X.R)
  await shot(p, 'b2-two-amendments'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* C: the swap (Tue); two equal TANKERs, the first ✕ (Wed) */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, ['AAA LINE', 'BBB LINE'])
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.typeLine(p, 0, 'BBB LINE'); await L.typeLine(p, 1, 'AAA LINE')
  await shot(p, 'c1-swap'); await L.closeAir(p)
  await setPub(p, 2, 1, [X.T, X.F, X.K, X.K, X.H])
  await L.openAir(p, '#eWeek', 2, 1); await L.pressX(p, 2)
  await shot(p, 'c2-equal-first-tanker-x'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* C, new: the HELO ✕, then the TANKER under its dot re-timed in the same amendment (Tue) — the walk's X11b / X13;
     and a removed line typed back between its two neighbours one amendment later (Wed) — the walk's X2 */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.F, X.H, X.K, X.R])
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.pressX(p, 1)
  await shot(p, 'c3a-helo-x');
  await L.typeLine(p, 1, K2)
  await shot(p, 'c3b-tanker-retimed'); await L.closeAir(p)
  await setPub(p, 2, 1, [X.F, X.H, X.K])
  await L.openAir(p, '#eWeek', 2, 1); await L.pressX(p, 1); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1)
  await shot(p, 'c4a-helo-out-in-al1')
  await L.typeLine(p, 1, X.H); await L.addRow(p)
  await L.typeLine(p, (await p.locator('#airBody [data-airi]').count()) - 1, X.K)
  await shot(p, 'c4b-helo-typed-back'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* D: every line removed — the typing list waiting, then View-only after AL1 */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.T, X.F, X.K])
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  for (let k = 0; k < 5; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (!n) break; await L.pressX(p, n - 1) }
  await shot(p, 'd1-all-removed-typing'); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
  await L.weekDay(p, X.DI, 'viewsched')
  L.log('view open', await L.openAir(p, '#vWeek', X.DI, X.GI))
  await shot(p, 'd2-all-removed-view-only'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* F: the FIGHTER changed by AL1, then typed back to its Original words — waiting AL2; the HELO's AL1 dot beside it */
  const { b, p } = await fresh(2)
  await setPub(p, 2, 1, [X.T, X.F, X.H, X.K])
  await L.openAir(p, '#eWeek', 2, 1); await L.typeLine(p, 1, X.F2); await L.pressX(p, 2); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1); await L.typeLine(p, 1, X.F)
  await shot(p, 'f1-back-to-original'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
L.log('ERRORS', JSON.stringify(errs))
