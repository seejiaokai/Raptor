/* chat 287's re-walk of his D3336 as built (5 Dec 26, card K): two identical TANKER lines under the HELO; the HELO
   removed, then the first TANKER re-timed — the dot stays above the re-timed TANKER, on Edit Schedule while waiting, and
   once AL1 is out on Edit Schedule and View-only Sched; the second TANKER re-timed instead — the dot above both; one of
   two identical lines removed with nothing else changed — the dot after the line left, as built. Every state is made
   through the app's own controls. run from raptor-port:
   TM_URL=http://localhost:4297/ TM_OUT=docs/img/handpass/2026-12-05-traffic-dot/r4 SZ=P|D node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const K2 = '1 X TANKER / AR NORTH / FL220 / 1000H - 1130H'
const w = await L.world(SZ); const p = w.p
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, X.DI)
const check = (name, ok, what, got) => console.log(`[${ok ? 'PASS' : 'FAIL'}] K-${SZ}-${name} — ${what} :: ${got}`)
/* the window's rows top to bottom: '—' a dot's gap, else the words' start, with its mark */
const key = async () => (await L.rowsKey(p))
const shape = async () => { const r = await L.airRows(p); return r ? r.rows.map(x => (x.gone ? 'DOT' : x.words.includes('HELO') ? 'H' : x.words.includes('TANKER') ? (x.words.includes('1130H') ? 'NEW' : 'TK') : x.words.includes('FIGHTER') ? 'F' : '?')).join(',') : 'NO WINDOW' }

/* 1: the first TANKER re-timed */
L.log('lines', await L.setLines(p, '#eWeek', X.DI, X.GI, [X.F, X.H, X.K, X.K]))
L.log('publish', JSON.stringify(await L.publishDay(p, X.DI)))
await L.openAir(p, '#eWeek', X.DI, X.GI)
await L.pressX(p, 1)
await L.typeLine(p, 1, K2)
let s = await shape()
await L.airPic(p, `K-${SZ}-1-first-retimed-waiting`)
check('first-waiting', s === 'F,DOT,NEW,TK', 'the HELO removed, the first TANKER re-timed: the dot above the re-timed TANKER (D3336)', `${s} | ${await key()}`)
await L.closeAir(p)
L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
await L.openAir(p, '#eWeek', X.DI, X.GI)
s = await shape()
await L.airPic(p, `K-${SZ}-2-first-retimed-out-editsched`)
check('first-out-edit', s === 'F,DOT,NEW,TK', 'AL1 out, Edit Schedule: the dot still above it', `${s} | ${await key()}`)
await L.closeAir(p)
await L.weekDay(p, X.DI, 'viewsched')
await L.openAir(p, '#vWeek', X.DI, X.GI)
s = await shape()
await L.airPic(p, `K-${SZ}-3-first-retimed-out-view`)
check('first-out-view', s === 'F,DOT,NEW,TK', 'AL1 out, View-only Sched: the dot still above it', `${s} | ${await key()}`)
await L.closeAir(p)
await L.weekDay(p, X.DI, 'editsched')

/* 2: the second TANKER re-timed (the next day, its own fresh list) */
const D2 = X.DI + 1
await L.weekDay(p, D2)
L.log('lines2', await L.setLines(p, '#eWeek', D2, X.GI, [X.F, X.H, X.K, X.K]))
L.log('publish2', JSON.stringify(await L.publishDay(p, D2)))
await L.openAir(p, '#eWeek', D2, X.GI)
await L.pressX(p, 1)
await L.typeLine(p, 2, K2)
s = await shape()
await L.airPic(p, `K-${SZ}-4-second-retimed`)
check('second', s === 'F,DOT,TK,NEW', 'the HELO removed, the second TANKER re-timed: the dot above both TANKERs', `${s} | ${await key()}`)
await L.closeAir(p)

/* 3: one of two identical lines removed, nothing else changed — as built */
const D3 = X.DI + 2
await L.weekDay(p, D3)
L.log('lines3', await L.setLines(p, '#eWeek', D3, X.GI, [X.F, X.K, X.K]))
L.log('publish3', JSON.stringify(await L.publishDay(p, D3)))
await L.openAir(p, '#eWeek', D3, X.GI)
await L.pressX(p, 1)
s = await shape()
await L.airPic(p, `K-${SZ}-5-one-twin-removed`)
check('one-twin', s === 'F,TK,DOT', 'one of two identical lines removed, nothing else: the dot after the line left, as built (D3336)', `${s} | ${await key()}`)
await L.closeAir(p)
console.log(`K-${SZ} errs ${JSON.stringify(p.errs || [])}`)
await w.b.close()
