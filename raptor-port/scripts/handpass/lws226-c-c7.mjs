// lws226-c-c7.mjs — walker C, C7: the pilot's 15-day run broken by a half. Ranger, Saber desktop, a world of its own.
//   PORT=4226 ATTEMPT=c7-run1 node scripts/handpass/lws226-c-c7.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c7-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
console.log('version: lws226-c-c7 1, port', L.PORT, 'out', L.OUT)
const n = x => x == null ? NaN : parseFloat(String(x).replace('−', '-'))
const S = await L.world('desktop', 'C7')
const P = S.P
await X.prove(S)
await L.signIn(S)
note(S, `Ranger Official typed 40 → ${await B.setOfficial(S, R, 40)}`)
const read = async tag => {
  await L.toWar(S); await B.grid(S)
  const lve = await B.readLve(P, R)
  const cells = {}
  for (let d = 7; d <= 21; d++) { const iso = `2026-12-${String(d).padStart(2, '0')}`; const c = await B.readCell(P, R, iso); cells[d] = c?.shape }
  const bal = await B.balRow(S, R, null)
  const pw = await B.personWin(S, R, `${tag}-person`)
  await B.toCell(S, R, '2026-12-14')
  const pic = await L.shot(S, `${tag}-stretch`, { clip: await P.evaluate(() => { const a = document.querySelector('[data-testid="cell-bane-2026-12-07"]').getBoundingClientRect(), b = document.querySelector('[data-testid="cell-bane-2026-12-21"]').getBoundingClientRect(); return { x: 0, y: Math.max(0, a.y - 120), width: Math.min(innerWidth, b.right + 20), height: 200 } }) })
  const r = { lve: lve?.fb, official: bal.bal?.['bal-LVE'], war: bal.bal?.['bal-war'], cells, pw: pw?.lines?.filter(l => /Dec/.test(l)), pics: [pic, pw?.pic] }
  note(S, `${tag}: ${JSON.stringify(r)}`)
  return r
}
const r0 = await read('c7-0-before')
const f1 = await B.file(S, { person: R, type: 'LL', iso: '2026-12-07', endIso: '2026-12-13', span: 'all' })
const f2 = await B.file(S, { person: R, type: 'LL', iso: '2026-12-14', span: 'custom', start: '08:00', end: '15:00' })
const f3 = await B.file(S, { person: R, type: 'LL', iso: '2026-12-15', endIso: '2026-12-21', span: 'all' })
L.check(S, 'C7-fixture', f1.made.length && f2.made.length && f3.made.length, `filed ${JSON.stringify([f1.made, f2.made, f3.made].map(m => m.length))} ${f1.refusal ?? ''} ${f2.refusal ?? ''} ${f3.refusal ?? ''}`)
const r1 = await read('c7-1-run-of-15')
const c1 = +(n(r0.official) - n(r1.official)).toFixed(2)
L.check(S, 'C7-15', c1 === 15, `7–21 Dec with 14 Dec at 08:00–15:00: charged ${c1} (Official ${r0.official} → ${r1.official}); cells ${JSON.stringify(r1.cells)}; person lines ${JSON.stringify(r1.pw)}`)
const e = await B.editInput(S, f2.made[0].iid, { start: '09:00' }, 'c7-edit-0900')
const r2 = await read('c7-2-broken')
const c2 = +(n(r0.official) - n(r2.official)).toFixed(2)
L.check(S, 'C7-10.5', c2 === 10.5 && r2.cells[14] === 'TOP', `after 14 Dec → 09:00–15:00 (${JSON.stringify(e.rec)} ${e.refusal ?? ''}): charged ${c2} (Official ${r2.official}); moved ${+(c1 - c2).toFixed(2)}; cells ${JSON.stringify(r2.cells)}; person lines ${JSON.stringify(r2.pw)}`)
L.check(S, 'C7-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
