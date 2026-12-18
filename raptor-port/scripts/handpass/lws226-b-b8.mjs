// lws226-b-b8.mjs — walker B, B8 on the desktop: Custom typed 00:00–12:00 and 12:01–23:59 (become the AM / PM presets, read
// "AM" / "PM", never hours); Whole day, AM, PM placed by the admin's bid window on the war; each counted 1 / 0.5 / 0.5
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-b8.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'b8-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, note } = B
console.log('version: lws226-b-b8 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', 'B8')
const P = S.P
await L.proveBundle(S)
await L.signIn(S)
for (const [id, pid, iso, s, e, shape, word] of [['b8-custom-0000-1200', 'dice', '2026-12-02', '00:00', '12:00', 'TOP', 'AM'], ['b8-custom-1201-2359', 'shaft', '2026-12-03', '12:01', '23:59', 'BOTTOM', 'PM']]) {
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
  const r = await B.kase(S, { id, pid, iso, start: s, end: e })
  note(S, B.fmt(r))
  const o = await B.openInput(S, r.iid)
  await L.shot(S, `${id}-window`)
  await P.locator('#inpEditCancel').click().catch(() => {})
  L.check(S, id, r.shape === shape && r.delta.lve === -0.5 && o?.win?.span === word.toLowerCase() && new RegExp('\\b' + word + '\\b').test(o?.row || '') && !/\d\d:\d\d/.test(o?.row || ''), `typed ${s}–${e}: stored ${r.filed.join(';')}; list line "${o?.row}"; window Duration ${o?.win?.span} ${o?.win?.s ?? ''}–${o?.win?.e ?? ''}; cell ${r.shape}; LVE Δ ${r.delta.lve}`)
}
for (const [pid, iso, dur, cnt, shape] of [['snap', '2026-12-07', 'Whole day', 1, 'WHOLE'], ['mamba', '2026-12-08', 'AM', 0.5, 'TOP'], ['nact', '2026-12-09', 'PM', 0.5, 'BOTTOM']]) {
  const l0 = await B.readLve(P, pid)
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
  const bd = await B.bid(S, pid, iso, dur, 'LL', `b8-war-${dur.replace(/\W/g, '')}`)
  const l1 = await B.readLve(P, pid)
  const dl = +(parseFloat(l1?.fb) - parseFloat(l0?.fb)).toFixed(2)
  L.check(S, `b8-war-${dur}`, bd.afterCell?.shape === shape && dl === -cnt, `admin's ${dur} LL on ${pid} ${iso}: cell ${bd.after}; LVE ${l0?.fb} → ${l1?.fb}`)
}
L.check(S, 'B8-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
