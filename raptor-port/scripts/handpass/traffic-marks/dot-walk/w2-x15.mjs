/* X15 (Fable D15 = Astra D13 = Astra D14) — the swap and the equal lines (READING D3279, OPEN): RECORD, both sides,
   waiting and issued. Each case on its own wave, made through the window's own controls. Run: SZ=D WORLD=A|B node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D', WORLD = process.env.WORLD || 'A'
W.log('w2-x15 v1', SZ, WORLD)
const { L1, L2, L3 } = W
const A = 'ALPHA / NORTH / FL100 / 0900H', B = 'BRAVO / SOUTH / FL120 / 1000H', T = 'TANKER / AR EAST / FL220 / 1100H', DL = 'DELTA / WEST / FL140 / 1200H', O = 'OTHER / CENTRAL / FL160 / 1300H'
const idx = (p, w, nth = 0) => p.evaluate(([w, nth]) => [...document.querySelectorAll('#airBody [data-airi]')].map((b, i) => b.value === w ? i : -1).filter(i => i >= 0)[nth], [w, nth])
const CASES = {
  A: [
    { id: 'F1-swap', di: 1, gi: 0, orig: [L1, L2], act: async p => { await W.typeLine(p, 0, L2); await W.typeLine(p, 1, L1) } },
    { id: 'F1-other-side-both-new', di: 1, gi: 1, orig: [L1, L2], act: async p => { await W.typeLine(p, 0, 'NEW ONE / X / 1 / 0800H'); await W.typeLine(p, 1, 'NEW TWO / Y / 2 / 0900H') } },
    { id: 'F2-equal-x-first', di: 2, gi: 0, orig: [L1, L1, L3], act: async p => { await W.pressX(p, 0) } },
    { id: 'F2-other-side-x-L1', di: 2, gi: 1, orig: [L1, L2, L3], act: async p => { await W.pressX(p, 0) } },
    { id: 'F3-L2-to-L3-words', di: 3, gi: 0, orig: [L1, L2, L3], act: async p => { await W.typeLine(p, 1, L3) } },
    { id: 'F3-other-side-x-L2', di: 3, gi: 1, orig: [L1, L2, L3], act: async p => { await W.pressX(p, 1) } },
    { id: 'A14-x-ALPHA-then-append-ALPHA', di: 0, gi: 0, orig: [A, B], act: async p => { await W.pressX(p, 0); await W.addRow(p); const n = await p.locator('#airBody [data-airi]').count(); await W.typeLine(p, n - 1, A) } },
    { id: 'A13-equal-x-second-TANKER', di: 0, gi: 1, orig: [A, T, T, DL], act: async p => { await W.pressX(p, 2) } },
  ],
  B: [
    { id: 'A13-edit-first-TANKER', di: 1, gi: 0, orig: [A, T, T, DL], act: async p => { await W.typeLine(p, 1, 'TANKER CHECKED') } },
    { id: 'A13-edit-second-TANKER', di: 1, gi: 1, orig: [A, T, T, DL], act: async p => { await W.typeLine(p, 2, 'TANKER CHECKED') } },
    { id: 'A13-OTHER-to-TANKER', di: 2, gi: 0, orig: [A, O, T, DL], act: async p => { await W.typeLine(p, 1, T) } },
    { id: 'A13-equal-x-first-TANKER', di: 2, gi: 1, orig: [A, T, T, DL], act: async p => { await W.pressX(p, 1) } },
    { id: 'A14-swap-typed', di: 3, gi: 0, orig: [A, B], act: async p => { await W.typeLine(p, 0, B); await W.typeLine(p, 1, A) } },
  ],
}[WORLD]
const { b, p } = await W.fresh(SZ)
/* the Originals: every case's lines, then each day published once */
for (const c of CASES) W.log(c.id, 'lines', await W.setLines(p, '#eWeek', c.di, c.gi, c.orig))
for (const di of [...new Set(CASES.map(c => c.di))]) W.log('publish day', di, JSON.stringify(await W.publishDay(p, di)))
/* the edits, each in its own wave's window, then read waiting (and again after a reopen) */
for (const c of CASES) {
  await W.weekDay(p, c.di); const o = await W.openAir(p, '#eWeek', c.di, c.gi); if (o !== 'open') { W.log(c.id, 'NOT OPEN', o); continue }
  const before = await W.dots(p); await c.act(p); await W.leaveBox(p).catch(() => {})
  const d1 = await W.dots(p); await W.airPic(p, `X15-${SZ}-${c.id}-waiting`)
  await W.closeAir(p); await W.openAir(p, '#eWeek', c.di, c.gi); const d2 = await W.dots(p); const rows = await W.rowsTxt(p); await W.closeAir(p)
  c.waiting = d1.order
  W.log(`X15 ${c.id} before: ${before.order}`); W.log(`X15 ${c.id} waiting: ${d1.order} | reopen: ${d2.order}`); W.log(rows)
  W.check(`X15-${SZ}-${c.id}-reopen-same`, d1.order === d2.order, 'the screen after the edit = after a reopen', `${d1.order} || ${d2.order}`)
  c.saved = JSON.stringify(await W.traffic(p, c.di, c.gi))
}
for (const di of [...new Set(CASES.map(c => c.di))]) W.log('publish AL1 day', di, JSON.stringify(await W.publishAL(p, di)))
for (const c of CASES) {
  await W.weekDay(p, c.di, 'viewsched'); const o = await W.openAir(p, '#vWeek', c.di, c.gi)
  const d = await W.dots(p); await W.airPic(p, `X15-${SZ}-${c.id}-issued-view`); await W.closeAir(p)
  W.log(`X15 ${c.id} issued (View-only): ${d && d.order}`)
  W.check(`X15-${SZ}-${c.id}`, 'RECORD', 'the reading\'s case — shown to him', `saved ${c.saved} | waiting ${c.waiting} | issued ${d && d.order}`, `X15-${SZ}-${c.id}-waiting.png / -issued-view.png`)
}
W.log('errs', JSON.stringify(p.errs)); await b.close()
