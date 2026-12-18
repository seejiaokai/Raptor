/* his look's pictures, retaken on the current build (chat 277, 4 Dec 26) — every state made through the app's own controls;
   each picture the Traffic window cropped, one per point of his look (a)–(e) and the line typed back (S13).
   run from raptor-port: TM_URL=http://localhost:4174/ TM_OUT=docs/img/handpass/2026-12-04-traffic-marks/look SZ=P|D DPR_P=3 node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const fresh = async (di) => { const w = await L.world(SZ); await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, di); return w }
const shot = async (p, name) => { const r = await L.rowsKey(p); L.log(`${name}: ${r}`); await L.airPic(p, `${name}-${SZ}`); return r }
const errs = []

{ /* (a) + (b, two amendments) + (e): the fixture's state B on Tuesday — H removed by AL1 (a kept place), the trainer added by AL2 */
  const { b, p } = await fresh(X.DI)
  L.log((await X.build(p, 'AL2')).join('\n'))
  await L.openAir(p, '#eWeek', X.DI, X.GI); await shot(p, 'b2-two-amendments'); await L.closeAir(p)
  /* (e): the same list, the tanker pressed ✕ — before and after, the rows below and Add row / Done measured */
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  const y0 = await p.evaluate(() => { const a = document.getElementById('airAdd').getBoundingClientRect(); return Math.round(a.y) })
  await shot(p, 'e1-before-x')
  await L.pressX(p, 2)
  const y1 = await p.evaluate(() => { const a = document.getElementById('airAdd').getBoundingClientRect(); return Math.round(a.y) })
  await shot(p, 'e2-after-x')
  L.log(`(e) Add row top ${y0} -> ${y1}`)
  await L.closeAir(p); errs.push(...p.errs); await b.close()
}
{ /* (a) one amendment: the FIGHTER (a middle line) ✕, then Add row — the new line goes to the foot, the place stays */
  const { b, p } = await fresh(X.DI)
  L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.T, X.F, X.K, X.H]))
  L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.pressX(p, 1); await L.addRow(p)
  const n = await p.locator('#airBody [data-airi]').count()
  await L.typeLine(p, n - 1, X.R)
  await shot(p, 'a1-middle-x-then-add-row')
  await L.closeAir(p)
  /* (b) one amendment on Wednesday: the FOOT line ✕, then Add row — reads as one changed line */
  await L.weekDay(p, 2)
  L.log('lines', await L.setLines(p, '#eWeek', 2, 1, [X.T, X.F, X.K, X.H]))
  L.log('publish', JSON.stringify(await L.publishDay(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1)
  await L.pressX(p, 3); await L.addRow(p)
  const m = await p.locator('#airBody [data-airi]').count()
  await L.typeLine(p, m - 1, X.R)
  await shot(p, 'b1-one-amendment'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* (c) the swap on Tuesday; two equal lines on Wednesday: the FIRST tanker ✕ */
  const { b, p } = await fresh(X.DI)
  L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, ['AAA LINE', 'BBB LINE']))
  L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.typeLine(p, 0, 'BBB LINE'); await L.typeLine(p, 1, 'AAA LINE')
  await shot(p, 'c1-swap'); await L.closeAir(p)
  await L.weekDay(p, 2)
  L.log('lines', await L.setLines(p, '#eWeek', 2, 1, [X.T, X.F, X.K, X.K, X.H]))
  L.log('publish', JSON.stringify(await L.publishDay(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1)
  await L.pressX(p, 2)
  await shot(p, 'c2-equal-first-tanker-x'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* (c, fixed by F1) one of two equal lines edited — one changed line; and S13 on Wednesday */
  const { b, p } = await fresh(X.DI)
  L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.K, X.K]))
  L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  await L.typeLine(p, 0, X.H)
  await shot(p, 'c3-equal-first-edited'); await L.closeAir(p)
  /* S13: the fighter changed by AL1, then typed back to its Original words — waiting AL2 */
  await L.weekDay(p, 2)
  L.log('lines', await L.setLines(p, '#eWeek', 2, 1, [X.T, X.F, X.K]))
  L.log('publish', JSON.stringify(await L.publishDay(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1); await L.typeLine(p, 1, X.F2); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, 2)))
  await L.openAir(p, '#eWeek', 2, 1); await L.typeLine(p, 1, X.F)
  await shot(p, 's13-back-to-original'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
{ /* (d) every line removed: the typing list waiting, then after AL1 on View-only */
  const { b, p } = await fresh(X.DI)
  L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.T, X.F, X.K]))
  L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  for (let k = 0; k < 5; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (!n) break; await L.pressX(p, n - 1) }
  await shot(p, 'd1-all-removed-typing'); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
  await L.weekDay(p, X.DI, 'viewsched')
  L.log('view open', await L.openAir(p, '#vWeek', X.DI, X.GI))
  await shot(p, 'd2-all-removed-view-only'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
L.log('ERRORS', JSON.stringify(errs))
