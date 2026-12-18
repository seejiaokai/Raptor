// lws226-b-b5cut.mjs — walker B, B5's last piece: a whole-day LL, then an OML 09:00–14:00 over its morning; the piece the app
// keeps (14:00–23:59) read in every place — Q37, pictured, not judged. On a man with an LVE figure (Quill).
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-b5cut.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'b5cut-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, note } = B
console.log('version: lws226-b-b5cut 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', 'B5c')
const P = S.P
await L.proveBundle(S)
await L.signIn(S)
const pid = 'nasty', iso = '2026-12-15'
const b0 = await B.balRow(S, pid)
const w = await B.kase(S, { id: 'b5c-wholeLL', pid, iso, span: 'all' })
note(S, B.fmt(w))
const b1 = await B.balRow(S, pid)
const m = await B.kase(S, { id: 'b5c-OML-0900-1400', pid, iso, type: 'OML', start: '09:00', end: '14:00' })
note(S, B.fmt(m))
const b2 = await B.balRow(S, pid, 'b5c-after')
const recs = await P.evaluate(([p, d]) => window.INPUTS.filter(r => JSON.stringify(r).includes('"' + p + '"') && JSON.stringify(r).includes(d)).map(r => ({ iid: String(r.iid), type: r.type, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday })), [pid, iso])
const pw = await B.personWin(S, pid, 'b5c-person')
const ll = recs.find(r => r.type === 'LL')
const o = ll ? await B.openInput(S, ll.iid) : null
await L.shot(S, 'b5c-LL-window')
note(S, `Q37 (pictured, not judged) the medical cut on Quill ${iso}: inputs ${JSON.stringify(recs)}; LL's window ${JSON.stringify(o)}; cell ${m.shape} ${JSON.stringify(m.boxes?.map(b => b.t + '@' + b.top + '/' + b.h))}; LVE beside name ${w.pre.lve?.fb} → ${w.post.lve?.fb} → ${m.post.lve?.fb}; Official ${b0.bal['bal-LVE']} → ${b1.bal['bal-LVE']} → ${b2.bal['bal-LVE']}; Available Δ of the OML ${JSON.stringify(m.delta)}; Away ${JSON.stringify(m.post.day?.away)}; person window ${JSON.stringify(pw?.lines?.filter(l => /Dec/.test(l)))}`)
L.check(S, 'B5c-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
