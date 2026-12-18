/* X4 (F-D4 = A-D7): runs — 2, 3, 4 in one gap; two amendments in one gap, both orders; two gaps merging; runs restarting
   at each gap; 10px apart; the read list's one shared row.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x4.mjs */
import { L, fresh, make, pubAL, COMMON, dots, dotZoom, seqKey, runs, runsOk, runsTxt, readGaps, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X4-${SZ}`
const { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
/* read one wave in the typing list, View-only working draft and (if asked) View-only issued */
async function readAll(di, gi, tag, { issued = false } = {}) {
  const r = {}
  await L.go(p, 'editsched'); await L.weekDay(p, di)
  await L.openAir(p, '#eWeek', di, gi); r.tk = await seqKey(p); r.t = runs(await dots(p)); await L.airPic(p, `${N}-${tag}-edit`); await dotZoom(p, `${N}-${tag}-edit-zoom`); await L.closeAir(p)
  await L.weekDay(p, di, 'viewsched')
  await L.viewWork(p, di, true); await L.openAir(p, '#vWeek', di, gi); r.wk = await seqKey(p); r.w = runs(await dots(p)); r.wg = await readGaps(p); await L.airPic(p, `${N}-${tag}-view-working`); await dotZoom(p, `${N}-${tag}-view-working-zoom`); await L.closeAir(p)
  await L.viewWork(p, di, false)
  if (issued) { await L.openAir(p, '#vWeek', di, gi); r.ik = await seqKey(p); r.i = runs(await dots(p)); r.ig = await readGaps(p); await L.airPic(p, `${N}-${tag}-view-issued`); await L.closeAir(p) }
  await L.go(p, 'editsched')
  L.log(`${N} ${tag}\n  edit ${r.tk} :: ${runsTxt(r.t)}\n  work ${r.wk} :: ${runsTxt(r.w)} :: gaps ${JSON.stringify(r.wg)}` + (issued ? `\n  issued ${r.ik} :: ${runsTxt(r.i)} :: gaps ${JSON.stringify(r.ig)}` : ''))
  return r
}
const gapsOk = g => g && g.runs.every(x => Math.abs(x.gap - 10) <= 0.6) && g.lineGaps.every(x => Math.abs(x) <= 0.6)
const judge = (id, r, wantKey, what, issuedKey) => {
  const ok = r.tk === wantKey && r.wk.replace(/\[.*?\]/g, '') === wantKey.replace(/\[.*?\]/g, '') && runsOk(r.t, 22) && runsOk(r.w, 15) && gapsOk(r.wg) && (!issuedKey || (r.ik === issuedKey && runsOk(r.i, 15) && gapsOk(r.ig)))
  L.check(`X4 ${SZ} ${id}`, ok, what, `edit ${r.tk} :: ${runsTxt(r.t)} || work ${r.wk} :: ${runsTxt(r.w)} gaps ${JSON.stringify(r.wg)}` + (issuedKey ? ` || issued ${r.ik} :: ${runsTxt(r.i)} gaps ${JSON.stringify(r.ig)}` : ''))
}
/* A and its mirror, Monday: WAVE 2 AL1 ✕ L3 then waiting ✕ L2; WAVE 1 AL1 ✕ L2 then waiting ✕ L3 */
const ONLY = process.env.ONLY || ''
if (!ONLY || ONLY === 'A') {
  const di = 0
  await make(p, di, 1, COMMON, false); await make(p, di, 0, COMMON)
  await xs(di, 1, [2]); await xs(di, 0, [1]); await pubAL(p, di)
  await xs(di, 1, [1]); await xs(di, 0, [1])
  const a = await readAll(di, 1, 'A')
  judge('A two amendments', a, '2 X FIGHTE · ○2 · ●1 · 2 X TRAINE', 'one gap: AL2\'s ring first (L2 stood first), then AL1 filled; 22/32 typing, 15/25 read, one 10px row')
  const m = await readAll(di, 0, 'A-mirror')
  judge('A mirror', m, '2 X FIGHTE · ●1 · ○2 · 2 X TRAINE', 'mirror: AL1 filled first, AL2\'s ring second')
}
/* B, Tuesday: five lines; AL1 ✕ 2 and 4; waiting ✕ 3 — two gaps merge into one run of three */
if (!ONLY || ONLY === 'B') {
  const di = 1, gi = 1
  await make(p, di, gi, ['LINE ONE', 'LINE TWO', 'LINE THREE', 'LINE FOUR', 'LINE FIVE'])
  await xs(di, gi, [3, 1]); await pubAL(p, di)
  const b0 = await readAll(di, gi, 'B0-AL1-two-gaps')
  judge('B AL1 two gaps', b0, 'LINE ONE · ●1 · LINE THREE · ●1 · LINE FIVE', 'two runs of one, each at the gap\'s start')
  await xs(di, gi, [1])
  const b1 = await readAll(di, gi, 'B1-merged')
  judge('B merged', b1, 'LINE ONE · ●1 · ○2 · ●1 · LINE FIVE', 'one run of three: lemon, ring, lemon at 22/32/42 typing, 15/25/35 read, one shared 10px row')
}
/* C, Wednesday: six lines; first three and last two removed in one amendment; waiting, then out */
if (!ONLY || ONLY === 'C') {
  const di = 2, gi = 1
  await make(p, di, gi, ['SIX A', 'SIX B', 'SIX C', 'SIX D', 'SIX E', 'SIX F'])
  await xs(di, gi, [5, 4, 0, 0, 0])
  const c0 = await readAll(di, gi, 'C0-waiting')
  judge('C waiting', c0, '○1 · ○1 · ○1 · SIX D · ○1 · ○1', 'three above the first line, two below the last; one 10px row each run in the read list')
  await pubAL(p, di)
  const c1 = await readAll(di, gi, 'C1-out', { issued: true })
  judge('C out', c1, '●1 · ●1 · ●1 · SIX D · ●1 · ●1', 'the same, filled; View-only issued agrees', '●1 · ●1 · ●1 · SIX D · ●1 · ●1')
}
/* Astra's D7, Thursday: ten lines A..J; AL1 ✕ C, H; AL2 ✕ B, D, I; waiting ✕ E */
if (!ONLY || ONLY === 'D7') {
  const di = 3, gi = 1
  const T = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].map(x => x + ' LINE')
  await make(p, di, gi, T)
  await xs(di, gi, [7, 2]); await pubAL(p, di)
  const d1 = await readAll(di, gi, 'D1-AL1', { issued: true })
  judge('D7 AL1', d1, 'A LINE · B LINE · ●1 · D LINE · E LINE · F LINE · G LINE · ●1 · I LINE · J LINE', 'AL1: C\'s and H\'s dots, each its own run', 'A LINE · B LINE · ●1 · D LINE · E LINE · F LINE · G LINE · ●1 · I LINE · J LINE')
  /* now A B D E F G I J: ✕ I (index 6), D (2), B (1) — the first run's [5, 1, 0] was the script's own miscount */
  await xs(di, gi, [6, 2, 1]); await pubAL(p, di)
  const d2 = await readAll(di, gi, 'D2-AL2', { issued: true })
  judge('D7 AL2', d2, 'A LINE · ●2 · ●1 · ●2 · E LINE · F LINE · G LINE · ●1 · ●2 · J LINE', 'AL2: B C D in line order (AL2, AL1, AL2); H I (AL1, AL2)', 'A LINE · ●2 · ●1 · ●2 · E LINE · F LINE · G LINE · ●1 · ●2 · J LINE')
  /* now A E F G J: ✕ E (index 1) waiting */
  await xs(di, gi, [1])
  const d3 = await readAll(di, gi, 'D3-waiting')
  judge('D7 waiting', d3, 'A LINE · ●2 · ●1 · ●2 · ○3 · F LINE · G LINE · ●1 · ●2 · J LINE', 'between A and F: B C D E = AL2, AL1, AL2, ring AL3 at 22/32/42/52; between G and J the run restarts at 22')
  /* reopen: the same */
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi); const rk = await seqKey(p); await L.closeAir(p)
  L.check(`X4 ${SZ} D7 reopen`, rk === d3.tk, 'closed and reopened: the same', rk)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
