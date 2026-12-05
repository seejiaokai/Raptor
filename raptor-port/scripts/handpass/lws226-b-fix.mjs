// lws226-b-fix.mjs — walker B, second tries where the first run's own world was wrong (not the app): B9's Other and Training
// put under Unavailable (the form's own "Unavailable" button — the first run left them on Ground Programme); B7's kind
// change on dates the Inputs list shows (1–15 Dec) and on men with an LVE figure; B5's medical cut on a man with an LVE figure.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-fix.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'fix-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, note } = B
console.log('version: lws226-b-fix 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', 'Bf')
const P = S.P
const n = v => parseFloat(String(v ?? '').replace('−', '-'))
await L.proveBundle(S)
await L.signIn(S)

/* B9 under Unavailable */
for (const c of [
  { id: 'b9u-Other-1000-1400', pid: 'taipan', iso: '2026-12-02', type: 'Other', goes: 'u', start: '10:00', end: '14:00', form: true },
  { id: 'b9u-Other-1300-1930', pid: 'beams', iso: '2026-12-03', type: 'Other', goes: 'u', start: '13:00', end: '19:30', form: true },
]) {
  try {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one after another
    const r = await B.kase(S, { ...c, span: 'custom' })
    note(S, B.fmt(r))
    const av = r.delta.availp ?? r.delta.availw
    if (c.id === 'b9u-Other-1300-1930') note(S, `observed (no EXPECTED beyond "as today"): ${c.type} under Unavailable ${c.start}–${c.end}: cell ${r.shape}, Available Δ ${av}, Away "${(r.away || '').split('⟨')[0]}"`)
    else L.check(S, c.id, r.filed.length === 1 && r.shape === 'WHOLE' && av === -1, `${c.type} under Unavailable ${c.start}–${c.end}: cell ${r.shape} "${r.cellText}", Available Δ ${av}, Away "${(r.away || '').split('⟨')[0]}" — EXPECTED a whole box, out the whole day`)
  } catch (e) { L.check(S, `${c.id}-crash`, false, String(e).slice(0, 300)); await L.toWar(S).catch(() => {}) }
}

/* B7 the kind changed, hours kept */
async function kinds(c, seq) {
  const r = await B.kase(S, c)
  note(S, B.fmt(r))
  for (const k of seq) {
    const l0 = await B.readLve(P, c.pid)
    const e = await B.editInput(S, r.iid, { type: k }, `${c.id}-to-${k}-form`)
    await L.toWar(S)
    const cl = await B.readCell(P, c.pid, c.iso)
    await B.shotCell(S, c.pid, c.iso, `${c.id}-as-${k}`)
    const l1 = await B.readLve(P, c.pid)
    const dp = await B.dayPanel(S, c.iso, `${c.id}-as-${k}-day`, [c.pid])
    const line = `${c.id}: changed to ${k}: saved ${e.ok} ${e.refusal || ''} (stored ${JSON.stringify(e.rec)}); cell ${cl?.shape} "${cl?.text}"; LVE ${l0?.fb} → ${l1?.fb}; Available P ${dp.figs?.availp}; Away ${JSON.stringify(dp.away)}`
    note(S, line)
    const want = { 'b7k-LL-1300-1930:OML': ['WHOLE', 0.5], 'b7k-LL-1300-1930:LL': ['BOTTOM', -0.5], 'b7k-OML-1000-1400:LL': ['TOP', -0.5] }[`${c.id}:${k}`]
    const dl = +(n(l1?.fb) - n(l0?.fb)).toFixed(2)
    if (`${c.id}:${k}` === 'b7k-LL-1300-1930:LL') note(S, `Q37 (pictured, not judged) ${line}`)
    else L.check(S, `${c.id}-to-${k}`, e.ok && cl?.shape === want[0] && dl === want[1], `${line} — EXPECTED cell ${want[0]}, LVE Δ ${want[1]} (got ${dl})`)
  }
}
try { await kinds({ id: 'b7k-LL-1300-1930', pid: 'split', iso: '2026-12-11', start: '13:00', end: '19:30' }, ['OML', 'LL']) } catch (e) { L.check(S, 'b7k-1-crash', false, String(e).slice(0, 300)) }
try { await kinds({ id: 'b7k-OML-1000-1400', pid: 'dj', iso: '2026-12-14', type: 'OML', start: '10:00', end: '14:00' }, ['LL']) } catch (e) { L.check(S, 'b7k-2-crash', false, String(e).slice(0, 300)) }

/* B5 the piece kept after a medical cut */
try {
  const pid = 'nasty', iso = '2026-12-15'
  const b0 = await B.balRow(S, pid)
  const w = await B.kase(S, { id: 'b5c-wholeLL', pid, iso, span: 'all' })
  note(S, B.fmt(w))
  const b1 = await B.balRow(S, pid)
  const m = await B.kase(S, { id: 'b5c-OML-0900-1400', pid, iso, type: 'OML', start: '09:00', end: '14:00' })
  note(S, B.fmt(m))
  const b2 = await B.balRow(S, pid, 'b5c-after')
  const recs = await P.evaluate(([p, d]) => window.INPUTS.filter(r => JSON.stringify(r).includes(p) && JSON.stringify(r).includes(d)).map(r => ({ iid: String(r.iid), type: r.type, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday })), [pid, iso])
  const pw = await B.personWin(S, pid, 'b5c-person')
  const list = await B.openInput(S, recs.find(r => r.type === 'LL')?.iid ?? 'none').catch(() => null)
  note(S, `Q37 (pictured, not judged) the medical cut on ${pid} ${iso}: inputs ${JSON.stringify(recs)}; cell ${m.shape} ${JSON.stringify(m.boxes?.map(b => b.t + '@' + b.top + '/' + b.h))}; LVE beside name ${w.pre.lve?.fb} → ${w.post.lve?.fb} → ${m.post.lve?.fb}; Official ${b0.bal['bal-LVE']} → ${b1.bal['bal-LVE']} → ${b2.bal['bal-LVE']}; Available Δ of the OML ${JSON.stringify(m.delta)}; Away ${JSON.stringify(m.post.day?.away)}; person window ${JSON.stringify(pw?.lines?.filter(l => /Dec/.test(l)))}`)

  const inRow = await P.evaluate(d => [...document.querySelectorAll('[data-iid]')].filter(e => e.getBoundingClientRect().width > 1 && /Quill/.test(e.innerText)).map(e => e.innerText.replace(/\s+/g, ' ')), iso)
  note(S, `Inputs list lines for Quill: ${JSON.stringify(inRow)} ${JSON.stringify(list)}`)
} catch (e) { L.check(S, 'b5c-crash', false, String(e).slice(0, 300)) }
L.check(S, 'Bf-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
