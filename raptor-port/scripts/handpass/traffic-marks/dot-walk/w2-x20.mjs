/* X20 (Astra D16) — a line typed back to its Original words beside an issued dot (card F, RECORD; the dot stays); and a
   line typed away and back to its currently issued words (no pending, D98). Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x20 v1', SZ)
const N = s => `X20-${SZ}-${s}`
const DI = W.DI
const A = 'ALPHA / NORTH / FL100 / 0900H', AR = 'ALPHA REVISED / NORTH / FL110 / 0900H', B = 'BRAVO / SOUTH / FL120 / 1000H', C = 'CHARLIE / EAST / FL140 / 1100H'
const { b, p } = await W.fresh(SZ)
for (const gi of [0, 1]) W.log('lines', gi, await W.setLines(p, '#eWeek', DI, gi, [A, B, C]))
W.log('orig', JSON.stringify(await W.publishDay(p, DI)))
for (const gi of [0, 1]) { await W.openAir(p, '#eWeek', DI, gi); await W.typeLine(p, 0, AR); await W.pressX(p, 1); await W.closeAir(p) }
W.log('AL1', JSON.stringify(await W.publishAL(p, DI)))
async function read(gi, name) { await W.openAir(p, '#eWeek', DI, gi); const d = await W.dots(p); const r = await W.rowsKey(p); await W.airPic(p, N(name)); await W.closeAir(p); W.log(name, d.order, '|', r); return { d, r } }
const base = await read(0, '0-AL1-out')
/* (ii) WAVE 1: typed away, then back to the issued words */
await W.openAir(p, '#eWeek', DI, 0); await W.typeLine(p, 0, 'ALPHA TEMP / NORTH / FL100 / 0900H'); await W.typeLine(p, 0, AR); await W.closeAir(p)
const st = await W.dayState(p, DI); const r2 = await read(0, '1-back-to-issued')
W.check(N('1-back-to-issued'), st.pend === 0 && r2.d.ds.length === 1 && !r2.d.ds[0].waiting && !/n2/.test(r2.r), 'back to the issued words: nothing pending, the line plain-as-AL1, BRAVO\'s dot stays', JSON.stringify(st) + ' | ' + r2.r, N('1-back-to-issued.png'))
const bt0 = await W.airBtn(p, '#eWeek', DI, 0); W.log('button wave1', JSON.stringify(bt0))
/* (i) WAVE 2: ALPHA typed back to its Original words */
await W.openAir(p, '#eWeek', DI, 1); await W.typeLine(p, 0, A); await W.closeAir(p)
const st2 = await W.dayState(p, DI); const r3 = await read(1, '2-back-to-original-words')
W.check(N('2-dot-stays'), r3.d.ds.length === 1 && r3.d.ds[0].seq === 1 && !r3.d.ds[0].waiting, 'BRAVO\'s issued AL1 dot stays', r3.d.order)
W.check(N('2-back-to-original-words'), 'RECORD', 'card F: a line typed back to its Original words', `${r3.r} | ${JSON.stringify(st2)} | button ${JSON.stringify(await W.airBtn(p, '#eWeek', DI, 1))}`, N('2-back-to-original-words.png'))
await W.weekDay(p, DI, 'viewsched'); await W.viewWork(p, DI, true); await W.openAir(p, '#vWeek', DI, 1); const vw = await W.rowsKey(p); await W.airPic(p, N('3-view-working')); await W.closeAir(p)
W.log('view working', vw)
W.log('errs', JSON.stringify(p.errs)); await b.close()
