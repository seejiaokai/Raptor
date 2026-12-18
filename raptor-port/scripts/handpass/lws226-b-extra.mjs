// lws226-b-extra.mjs — walker B: B3's afternoon bid on an 11:30–12:30 leave (refused by its real hours, 12:01–12:30 held),
// and the Q36 pair's Away lines pictured side by side in one day panel (LL and OML of the same hours, same day)
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-extra.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'extra-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, note } = B
console.log('version: lws226-b-extra 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', 'Bx')
const P = S.P
await L.proveBundle(S)
await L.signIn(S)
const D = '2026-12-16'
const r1 = await B.kase(S, { id: 'b3x-LL-1130-1230', pid: 'slash', iso: D, start: '11:30', end: '12:30', day: false })
note(S, B.fmt(r1))
const r2 = await B.kase(S, { id: 'b3x-OML-1130-1230', pid: 'glass', iso: D, type: 'OML', start: '11:30', end: '12:30' })
note(S, B.fmt(r2))
const dp = await B.dayPanel(S, D, 'b3x-Q36-pair-daypanel', [])
note(S, `Q36 pair day panel: ${JSON.stringify(dp.away)} figs ${JSON.stringify(dp.figs)}`)
const bd = await B.bid(S, 'slash', D, 'PM', 'LL', 'b3x-PMbid')
note(S, `PM bid on the 11:30–12:30 day: ${JSON.stringify({ w0: bd.w0?.durs, w0text: bd.w0?.text, w1: bd.w1?.durs, w1text: bd.w1?.text, w2: bd.w2?.text ?? bd.w2, before: bd.before, after: bd.after, pics: bd.pics })}`)
L.check(S, 'b3x-PMbid-refused', bd.after === bd.before, `PM bid on slash ${D} (11:30–12:30 filed): cell ${bd.before} → ${bd.after}; Duration buttons ${JSON.stringify(bd.w0?.durs)}; words "${bd.w2?.text ?? bd.w1?.text}"`)
L.check(S, 'Bx-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
