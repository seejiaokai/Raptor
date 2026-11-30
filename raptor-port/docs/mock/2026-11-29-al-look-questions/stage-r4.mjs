/* [AL-LOOK] round 4 (chat 223, 30 Nov 26): stages, through the app's own writes, its own buttons (the stores chips, the
   board's row delete) and its own sign-off and publish buttons, on a desktop, a fresh demo week (week of Mon 13 Jul) for the
   plan's §1.8 cards. Saves a store at each state the pictures need (shoot-r4.mjs reads them):
     Mon (0)  card 5: wave 1's Traffic lines changed, out as AL1 (r4-mon-al1); then a time, out as AL2 (r4-mon-al2)
     Tue (1)  card 1: Cinch off the SXO desk and Basher off Warden's back seat, out as AL1 (r4-tue-al1); a time as AL2 (r4-tue-al2)
     Wed (2)  cards 2, 3, 6: Ryder off EP-4 (Havoc and Scribe stay), Quill off IAT-3's back seat, the NAV-SYS TRIAL PREP row
              deleted (the board's own delete), Trident's jet's TPOD and 2 TKS taken off (its own chips; the remark stays)
              — r4-wed-orig before, r4-wed-wait waiting, r4-wed-al1 out, r4-wed-al2 after a time goes out as AL2
     Thu (3)  card 4: Kraken files overseas leave, plus the APPOINTMENT row's start, out as AL1 (r4-thu-wait, r4-thu-al1)
     Fri (4)  cards 7, 8: six amendments of one time each (AL2 the SDO desk's start, AL6 the SXO desk's), then one change
              waiting to go out as AL7 (r4-fri)
   Nothing here builds. Run from raptor-port/:
     GW_URL=http://localhost:4817/ GW_STATE=<scratch> node docs/mock/2026-11-29-al-look-questions/stage-r4.mjs */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const d = await K.world('d')
const p = d.p
await K.signIn(p)
await K.go(p, 'editsched')
const sec = di => p.locator(`#eWeek section.day[data-day="${di}"]`)
const note = () => p.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.trim() : '' })
const state = di => p.evaluate(di => ({ als: (window.SCHED.als || []).filter(a => +a.di === di).length, orig: !!(window.SCHED.orig || {})[di], pend: window.pendCount(), ver: window.verLabel(window.dayCurVer(di)) }), di)
async function sign(di, pick) {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const sel = sec(di).locator(`select[data-sign="${k}"]`)
    const v = await sel.evaluate((s, pick) => (s.options[pick] || s.options[1]).value, pick)
    await sel.selectOption(v); await K.wait(p, 250)
  }
}
async function publishOrig(di) {
  await sec(di).evaluate(e => e.scrollIntoView({ inline: 'start' }))
  await sign(di, 1)
  await sec(di).locator(`[data-beak="${di}"]`).click(); await K.wait(p, 900)
  const s = await state(di); K.log(`day ${di} published`, JSON.stringify(s), '|', await note())
  if (!s.orig) throw new Error(`day ${di} did not publish`)
}
async function publishAL(di, n) {
  await sec(di).evaluate(e => e.scrollIntoView({ inline: 'start' }))
  await sign(di, 1 + (n % 2))
  await sec(di).locator(`[data-alpub="${di}"]`).click(); await K.wait(p, 900)
  const s = await state(di); K.log(`day ${di} published AL${n}`, JSON.stringify(s), '|', await note())
  if (s.als !== n) throw new Error(`AL${n} did not go out on day ${di}: ` + JSON.stringify(s))
}
async function change(di, label, texts, seats = [], inputs = []) {
  const bad = await p.evaluate(([texts, seats, inputs]) => {
    const bad = []
    for (const [k, v] of texts) { try { if (window.txtSet(k, v) === false) bad.push(k + ': refused') } catch (e) { bad.push(k + ': ' + e.message) } }
    for (const [k, v] of seats) { try { window.fillSlot(k, v) } catch (e) { bad.push(k + ': ' + e.message) } }
    for (const row of inputs) { try { window.fileInput(row) } catch (e) { bad.push('input: ' + e.message) } }
    window.afterSchedMutate()
    return bad
  }, [texts, seats, inputs])
  await K.wait(p, 700)
  K.log(label, JSON.stringify(await state(di)), bad.length ? 'REFUSED ' + bad.join(' | ') : '')
  if (bad.length) throw new Error(label + ' refused: ' + bad.join(' | '))
}
const save = async name => { await K.wait(p, 3000); K.log('saved', await K.saveState(d.ctx, name)) }   // the working copy saves a moment after a change
const txtKeyOf = (di, text, pre) => p.evaluate(([di, text, pre]) => {
  const e = [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-txt^="${pre}"]`)].find(e => e.textContent.trim() === text)
  return e ? e.getAttribute('data-txt') : null
}, [di, text, pre])

/* MONDAY — card 5 */
await publishOrig(0)
const tr = await p.evaluate(() => {
  const w = window.DAYS[0].waves[0], old = (w.traffic || []).slice()
  const now = old.length ? [old[0].replace('1300H - 1715H', '1330H - 1745H'), ...old.slice(1)] : ['AR-12 BLK 150-200 0930-1030']
  w.traffic = now
  window.markEdit('tr:0.0', old.join(' · '), now.join(' · '))
  window.afterSchedMutate()
  return { old, now, pend: window.pendCount() }
})
K.fact('stage', 'desktop', 'Mon traffic', tr)
await publishAL(0, 1)
await save('r4-mon-al1')
await change(0, 'Mon AL2 staged', [['ap:0.0.str', '0750']])
await publishAL(0, 2)
await save('r4-mon-al2')

/* TUESDAY — card 1 */
await publishOrig(1)
K.fact('stage', 'desktop', 'Tue desk and seat before', await p.evaluate(() => ({ desk: window.slotVal('d:1.0.1'), seat: window.slotVal('1.0.0.0.w'), pilot: window.slotVal('1.0.0.0.p') })))
await change(1, 'Tue AL1 staged', [], [['d:1.0.1', ''], ['1.0.0.0.w', '']])
await publishAL(1, 1)
await save('r4-tue-al1')
await change(1, 'Tue AL2 staged', [['ap:1.0.str', '0750']])
await publishAL(1, 2)
await save('r4-tue-al2')

/* WEDNESDAY — cards 2, 3, 6 */
await publishOrig(2)
await save('r4-wed-orig')
K.fact('stage', 'desktop', 'Wed before', await p.evaluate(() => ({ ep4: [0, 1, 2].map(i => window.slotVal(`s:2.oft.0.pax.${i}`)), iat3: [window.slotVal('s:2.oft.1.p'), window.slotVal('s:2.oft.1.w')], jet: window.DAYS[2].waves[0].formations[0].aircraft[0] })))
await change(2, 'Wed seats off', [], [['s:2.oft.0.pax.1', ''], ['s:2.oft.1.w', '']])
/* the "say if wrong" lines 4.9 and 4.11: the BRIEF row's start emptied (nobody is on that row), and the wingman jet's remark
   "2A: ACM ADD" deleted */
await change(2, 'Wed BRIEF start emptied, a remark deleted', [['sr:2.amt.0.str', ''], ['fr:2.0.0.1', '']])
/* the stores, by the jet's own chips (each says "Remove …") */
for (const st of ['tpod', 'tk2']) {
  const chip = sec(2).locator(`[data-store="2.0.0.0.${st}"]`).first()
  await chip.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await chip.click(); await K.wait(p, 500)
  K.log('store chip pressed', st, '|', await note())
}
K.fact('stage', 'desktop', 'Wed jet after chips', await p.evaluate(() => ({ opts: window.DAYS[2].waves[0].formations[0].aircraft[0].opts, rmks: window.DAYS[2].waves[0].formations[0].aircraft[0].rmks })))
/* the ground row, by the board's own delete */
const navKey = await txtKeyOf(2, 'NAV-SYS TRIAL PREP', 'gr:2.')
K.log('NAV-SYS row key', navKey)
if (!navKey) throw new Error('no NAV-SYS TRIAL PREP row on Wednesday')
const ri = navKey.split('.')[1]
await K.board(p, d.sz, 2)
const del = p.locator(`#schedBoard [data-grdel="2.${ri}"]`).first()
K.log('board delete buttons', await p.locator('#schedBoard [data-grdel]').count())
await del.evaluate(e => e.scrollIntoView({ block: 'center' })); await del.click(); await K.wait(p, 800)
K.log('row deleted |', await note())
await p.evaluate(() => window.closeScheduler()); await K.wait(p, 600)
await K.go(p, 'editsched')
K.fact('stage', 'desktop', 'Wed ground rows now', await p.evaluate(() => window.DAYS[2].ground.map(r => r.prog)))
await save('r4-wed-wait')
await publishAL(2, 1)
await save('r4-wed-al1')
await change(2, 'Wed AL2 staged', [['ap:2.0.str', '0750']])
await publishAL(2, 2)
await save('r4-wed-al2')

/* THURSDAY — card 4 */
await publishOrig(3)
const appt = await txtKeyOf(3, 'APPOINTMENT', 'gr:3.')
K.log('Thu APPOINTMENT key', appt)
/* Cutter files it: he has nothing else on Thursday, so his row shows no clash (Kraken, the first pick, had a dental
   appointment that day and his puck wore the red clash box) */
const filer = await p.evaluate(() => { const P = window.PEOPLE || {}; const e = Object.entries(P).find(([, x]) => x && x.cs === 'Cutter'); return e ? e[0] : null })
K.log('Thu filer Cutter =', filer)
await change(3, 'Thu request filed and a time', [[appt.replace('.prog', '.str'), '1715']], [], [{ person: filer, date: 'Jul 16', allday: true, type: 'OL', remarks: 'Overseas leave', mod: '2026-07-16' }])
await save('r4-thu-wait')
await publishAL(3, 1)
await save('r4-thu-al1')

/* FRIDAY — cards 7, 8 */
await publishOrig(4)
const fri = [
  [['gr:4.0.end', '1045']],
  [['dr:4.0.0.str', '0745']],      // AL2: the SDO desk's start
  [['sr:4.oft.0.end', '1045']],
  [['sr:4.oft.1.str', '1415']],
  [['gr:4.1.end', '1215']],
  [['dr:4.0.1.str', '0740']],      // AL6: the SXO desk's start
]
for (let n = 1; n <= 6; n++) { await change(4, `Fri AL${n} staged`, fri[n - 1]); await publishAL(4, n) }
await change(4, 'Fri AL7 waiting', [['sr:4.oft.1.end', '1545']])
await save('r4-fri')

/* SATURDAY — the "say if wrong" line 4.10: the board's OIL view on a day with an amendment out (the SDO desk's start) */
if (process.env.SAT !== '0') {
  await publishOrig(5)
  await change(5, 'Sat AL1 staged', [['dr:5.0.0.str', '0815']])
  await publishAL(5, 1)
  await save('r4-sat-al1')
}

if (p.errs.length) K.log('ERRORS', p.errs.join(' | '))
await d.b.close()
