// lws226-c-c4.mjs — walker C, C4: one approved LL (Ranger, Tue 1 Dec) taken through Custom ⇄ the presets on the Inputs page,
// every figure read after each save; Undo all the way back, Redo all the way forward; an unchanged open/close/save; reload; the
// Inputs page and back; sign out and in as Ranger. Then the phone: Ranger (member) on his own leave, the first two steps.
//   PORT=4226 ATTEMPT=c4-run1 node scripts/handpass/lws226-c-c4.mjs [desktop] [phone]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c4-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
const ONLY = process.argv.slice(2)
console.log('version: lws226-c-c4 1, port', L.PORT, 'out', L.OUT)
const D = '2026-12-01'

async function read(S, tag, pic = true) {
  const P = S.P
  await L.toWar(S); await B.grid(S)
  const c = await B.readCell(P, R, D), lve = await B.readLve(P, R)
  const m = await B.manning(S, D)
  const p = pic ? await B.shotCell(S, R, D, tag) : null
  const bal = await B.balRow(S, R, null)
  const pw = await B.personWin(S, R, null)
  const inp = await X.inputsOf(P, R)
  const r = { cell: c?.shape, lve: lve?.fb, official: bal.bal?.['bal-LVE'], war: bal.bal?.['bal-war'], takenLL: bal.taken?.['bal-taken-LL'], ip: m.ip, pw: pw?.lines?.filter(l => /1 Dec/.test(l)), n: inp.filter(i => i.date === 'Dec 1').length, rec: inp.filter(i => i.date === 'Dec 1').map(i => i.raw.match(/"(sTime|eTime|half|allday|rmk|remarks)":[^,}]*/g)?.join(' ')), pic: p }
  note(S, `${tag}: ${JSON.stringify(r)}`)
  return r
}

if (!ONLY.length || ONLY.includes('desktop')) {
  const S = await L.world('desktop', 'C4d')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  note(S, `Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
  const r0 = await read(S, 'c4-0-nothing', false)
  const f = await B.file(S, { type: 'LL', person: R, iso: D, span: 'custom', start: '10:00', end: '14:00' })
  const iid = f.made[0]?.iid
  L.check(S, 'C4-fixture', !!iid, `filed ${JSON.stringify(f.made)}`)
  /* a remark first (kept through every later save) */
  await B.openInput(S, iid); await P.locator('#inpEditRmk').fill('walk C4 remark'); await P.locator('#inpEditSave').click(); { const nd = P.locator('[data-testid="docconf-nodoc"]'); await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {}) } ; await sleep(700)
  const steps = [['custom 10:00–14:00', null, 0.5, 'TOP'], ['Whole day', { span: 'all' }, 1, 'WHOLE'], ['custom 10:00–14:00', { span: 'custom', start: '10:00', end: '14:00' }, 0.5, 'TOP'], ['PM', { span: 'pm' }, 0.5, 'BOTTOM'], ['custom 08:00–15:00', { span: 'custom', start: '08:00', end: '15:00' }, 1, 'WHOLE'], ['AM', { span: 'am' }, 0.5, 'TOP'], ['custom 13:00–15:00', { span: 'custom', start: '13:00', end: '15:00' }, 0.5, 'BOTTOM']]
  const seen = []
  for (const [i, [name, ch, want, shape]] of steps.entries()) {
    let e = null
    if (ch) e = await B.editInput(S, iid, ch, `c4-${i}-form`)
    const r = await read(S, `c4-${i}-${name.replace(/\W+/g, '')}`)
    const charged = +(20 - parseFloat(r.official)).toFixed(2)
    seen.push({ name, charged, shape: r.cell, r })
    L.check(S, `C4-step${i}`, charged === want && r.cell === shape && r.n === 1 && (!e || e.ok), `${name}: charged ${charged} (want ${want}) Official ${r.official} War ${r.war} LVE ${r.lve} taken ${r.takenLL} IP ${r.ip} cell ${r.cell} (want ${shape}${i === 0 || i === 2 ? ', Q36' : ''}) entries ${r.n} rec ${JSON.stringify(r.rec)} person ${JSON.stringify(r.pw)}${e?.refusal ? ' REFUSED ' + e.refusal : ''}`)
  }
  /* Undo all the way back, then Redo all the way forward */
  const back = []
  for (let i = 0; i < 9; i++) { const u = await X.undo(S); if (!u.on) { back.push({ stop: u.title }); break } const r = await read(S, `c4-undo${i + 1}`, i < 7); back.push({ title: u.title, off: +(20 - parseFloat(r.official)).toFixed(2), cell: r.cell, n: r.n, taken: r.takenLL }) }
  note(S, `Undo back: ${JSON.stringify(back)}`)
  const fwd = []
  for (let i = 0; i < 9; i++) { const u = await X.redo(S); if (!u.on) { fwd.push({ stop: u.title }); break } const r = await read(S, `c4-redo${i + 1}`, i < 7); fwd.push({ title: u.title, off: +(20 - parseFloat(r.official)).toFixed(2), cell: r.cell, n: r.n, taken: r.takenLL }) }
  note(S, `Redo forward: ${JSON.stringify(fwd)}`)
  const want = [0.5, 0.5, 1, 0.5, 0.5, 1, 0.5]  /* after undo 1: AM; 2: custom 08–15; 3: PM; 4: custom 10–14; 5: whole; 6: custom 10–14; 7: (the remark) */
  L.check(S, 'C4-undo-retrace', back.filter(b => b.off != null).length >= 6, `Undo steps: ${back.map(b => (b.title || b.stop) + '→' + b.off + ' ' + b.cell + ' n' + b.n).join(' | ')}`)
  L.check(S, 'C4-redo-retrace', fwd.at(-2)?.off === 0.5 && fwd.at(-2)?.cell === 'BOTTOM', `Redo steps: ${fwd.map(b => (b.title || b.stop) + '→' + b.off + ' ' + b.cell + ' n' + b.n).join(' | ')}`)
  /* open, close unchanged; reopen, save unchanged; reload */
  const o1 = await B.openInput(S, iid); await shot(S, 'c4-open-unchanged'); await P.locator('#inpEditCancel').click(); await sleep(400)
  const o2 = await B.openInput(S, iid); await P.locator('#inpEditSave').click(); { const nd = P.locator('[data-testid="docconf-nodoc"]'); await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {}) } ; await sleep(700)
  const rS = await read(S, 'c4-saved-unchanged')
  note(S, `opened unchanged: ${JSON.stringify(o1?.win)}; reopened ${JSON.stringify(o2?.win)}; after an unchanged save ${JSON.stringify(rS)}`)
  await P.reload({ waitUntil: 'domcontentloaded' }); await P.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 60000 })
  if (await P.locator('#luser').isVisible().catch(() => false)) { note(S, 'reload asked for the sign-in'); await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]'); await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 60000 }) }
  const rR = await read(S, 'c4-after-reload')
  const o3 = await B.openInput(S, iid); const rmk = await P.locator('#inpEditRmk').inputValue().catch(() => null); await shot(S, 'c4-window-after-reload'); await P.locator('#inpEditCancel').click(); await sleep(300)
  L.check(S, 'C4-reload', rR.n === 1 && rR.official === rS.official && rR.cell === rS.cell && o3?.win?.span === 'custom' && rmk === 'walk C4 remark', `after reload: ${JSON.stringify(rR)}; its window ${JSON.stringify(o3?.win)} remark "${rmk}"`)
  await P.evaluate(() => window.go('inputs')); await sleep(800)
  const rI = await read(S, 'c4-inputs-and-back', false)
  await L.switchUser(S, 'us', 'us')
  await B.grid(S)
  const lvM = await B.readLve(P, R); const my = await X.words(P, T('my-leave')); await shot(S, 'c4-as-ranger')
  const pwM = await B.personWin(S, R, 'c4-as-ranger-person', { from: 'my' })
  L.check(S, 'C4-as-ranger', rI.official === rR.official && lvM?.fb === rR.lve, `admin after Inputs and back: ${JSON.stringify(rI)}; as Ranger: LVE ${lvM?.fb}; My leave "${my}"; his line ${JSON.stringify(pwM?.lines?.filter(l => /1 Dec/.test(l)))}`)
  L.check(S, 'C4d-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('phone')) {
  const S = await L.world('phone', 'C4p')
  const P = S.P
  await X.prove(S)
  await L.signIn(S, 'us', 'us')
  await B.grid(S)
  const lv0 = await B.readLve(P, R)
  let f
  try { f = await B.file(S, { type: 'LL', iso: '2026-12-03', span: 'custom', start: '10:00', end: '14:00', pic: 'c4p-form' }) } catch (e) { note(S, 'member filing failed: ' + String(e).slice(0, 200)); await shot(S, 'c4p-filing-failed') }
  note(S, `Ranger filed: ${JSON.stringify(f?.made)} ${f?.refusal ?? ''}`)
  await L.toWar(S); await B.grid(S)
  const c1 = await B.readCell(P, R, '2026-12-03'), lv1 = await B.readLve(P, R); await B.shotCell(S, R, '2026-12-03', 'c4p-custom')
  const iid = f?.made?.[0]?.iid
  const e = iid ? await B.editInput(S, iid, { span: 'all' }, 'c4p-whole-form') : null
  await L.toWar(S); await B.grid(S)
  const c2 = await B.readCell(P, R, '2026-12-03'), lv2 = await B.readLve(P, R); await B.shotCell(S, R, '2026-12-03', 'c4p-whole')
  L.check(S, 'C4p', c1?.shape === 'TOP' && c2?.shape === 'WHOLE' && +(parseFloat(lv0.fb) - parseFloat(lv1.fb)).toFixed(2) === 0.5 && +(parseFloat(lv1.fb) - parseFloat(lv2.fb)).toFixed(2) === 0.5, `Ranger's own: LVE ${lv0?.fb} → (10:00–14:00) ${lv1?.fb} ${c1?.shape} → (Whole day) ${lv2?.fb} ${c2?.shape}; edit ${JSON.stringify(e?.rec)} ${e?.refusal ?? ''}`)
  L.check(S, 'C4p-err', S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)).length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
L.summary()
