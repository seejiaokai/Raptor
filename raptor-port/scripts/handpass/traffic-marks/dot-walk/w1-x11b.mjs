/* Found during X11 (walker 1, 5 Dec 26): a line removed, then the line UNDER its dot edited — does the dot stay in the gap
   the removed line left (D3279 pt 2)? Minimal: four lines published; ✕ HELO; TANKER's time edited (1100H → 1130H); tap away.
   Beside it the same edit of the line ABOVE (FIGHTER), and the published-then-edited case (AL1 removed HELO; AL2 edits TANKER).
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x11b.mjs */
import { L, fresh, make, pubAL, COMMON, seqKey, dots, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X11b-${SZ}`
const { b, p } = await fresh(SZ)
const T2 = '1 X TANKER / AR NORTH / FL220 / 1130H', F2 = '2 X FIGHTER / EAST LOW / 5000-9000 / 0915H'
await make(p, 0, 1, COMMON, false); await make(p, 0, 0, COMMON)
await make(p, 1, 1, COMMON)
const R = {}
/* 1 — Monday WAVE 2: ✕ HELO, then TANKER (under the ring) edited */
await L.weekDay(p, 0); await L.openAir(p, '#eWeek', 0, 1)
await L.pressX(p, 1); R.a0 = await seqKey(p); await L.airPic(p, `${N}-1a-x-helo-ring`)
await L.typeLine(p, 1, T2); R.a1 = await seqKey(p); await L.airPic(p, `${N}-1b-tanker-time-edited`)
await L.closeAir(p); await L.openAir(p, '#eWeek', 0, 1); R.a2 = await seqKey(p); await L.closeAir(p)
await L.weekDay(p, 0, 'viewsched'); await L.viewWork(p, 0, true); await L.openAir(p, '#vWeek', 0, 1); R.a3 = await seqKey(p); await L.airPic(p, `${N}-1c-view-working`); await L.closeAir(p); await L.viewWork(p, 0, false); await L.go(p, 'editsched')
/* 2 — Monday WAVE 1: ✕ HELO, then FIGHTER (above the ring) edited */
await L.weekDay(p, 0); await L.openAir(p, '#eWeek', 0, 0)
await L.pressX(p, 1); R.b0 = await seqKey(p); await L.typeLine(p, 0, F2); R.b1 = await seqKey(p); await L.airPic(p, `${N}-2-fighter-time-edited`); await L.closeAir(p)
/* 3 — Tuesday WAVE 2: AL1 removed HELO (out), then TANKER edited for AL2; then AL2 out */
await L.openAir(p, '#eWeek', 1, 1); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, 1)
await L.weekDay(p, 1); await L.openAir(p, '#eWeek', 1, 1); R.c0 = await seqKey(p); await L.typeLine(p, 1, T2); R.c1 = await seqKey(p); await L.airPic(p, `${N}-3a-AL1-dot-then-tanker-edited`); await L.closeAir(p)
await pubAL(p, 1); await L.weekDay(p, 1, 'viewsched'); await L.openAir(p, '#vWeek', 1, 1); R.c2 = await seqKey(p); await L.airPic(p, `${N}-3b-AL2-out-view-issued`); await L.closeAir(p)
await L.go(p, 'editsched'); L.log('lb AL1', await L.lookBack(p, 1, 1)); await L.openAir(p, '#eWeek', 1, 1); R.c3 = await seqKey(p); await L.closeAir(p); await L.goLive(p, 1)
L.log(`${N} ${JSON.stringify(R, null, 1)}`)
L.check(`X11b ${SZ} under`, R.a1 === '2 X FIGHTE · ○1 · 1 X TANKER[w1] · 2 X TRAINE', 'HELO removed, then TANKER (the line under its ring) edited: the ring stays between FIGHTER and TANKER, TANKER marked as edited (D3279 pt 1, 2)', `${R.a0} → ${R.a1} (reopened ${R.a2}; View-only working ${R.a3})`)
L.check(`X11b ${SZ} above`, R.b1 === '2 X FIGHTE[w1] · ○1 · 1 X TANKER · 2 X TRAINE', 'HELO removed, then FIGHTER (above) edited: the ring stays', `${R.b0} → ${R.b1}`)
L.check(`X11b ${SZ} issued`, R.c1 === '2 X FIGHTE · ●1 · 1 X TANKER[w2] · 2 X TRAINE' && R.c2 === '2 X FIGHTE · ●1 · 1 X TANKER[c2] · 2 X TRAINE', 'AL1\'s issued dot, then TANKER edited for AL2: the dot stays above TANKER, waiting and once AL2 is out', `${R.c0} → ${R.c1} → AL2 out ${R.c2}; look back AL1 ${R.c3}`)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
