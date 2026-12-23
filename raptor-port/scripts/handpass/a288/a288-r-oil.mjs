// a288-r-oil v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — R3: the OIL question's held box wears the number
// (fixed 1331cc2ef, Astra's finding 1). World: a288-r-world.mjs (149's Fri 17 Jul a public holiday, Osprey's Training on it,
// its OIL question left by Later; Hunter Plan of 149 + his Scheduler tick), laid into each fresh profile, clock 13 Jul 07:30.
//   R3d  desktop, Hunter on 149's Edit Schedule: PLANNED BY → "Hunter · 142" — the list, the held box, the foot; Later; the
//        closed box; then CUR CK → "Kestrel" — the held box and foot plain "Kestrel"; Later.
//   R3p  the phone, Kestrel, the same two picks.
//   R3b  desktop, Kestrel on the Scheduler Board (opened from Friday's date): PLANNED BY → "Hunter · 142"; Later.
//   R3o  with --dist D:/wt/a283-dist-2002a7f94 (the build before the fix): R3d's first pick only, pictured for the sheet.
//   cd raptor-port && node scripts/handpass/a288/a288-r-oil.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r [--dist D:/wt/a283-dist-2002a7f94]
import { readFileSync } from 'node:fs'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
const OLD = /a283-dist/.test(L.DIST)
L.lot(OLD ? 'r3-before' : 'r3', 'a288-r-oil v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json', 'utf8'))
const FRI = 4
const LIST = '[data-testid="win-oilday"]'
const signSel = (where, role) => `${where === 'board' ? '#schedBoard' : '#eWeek'} select[data-sign="${role}"][data-signday="${FRI}"]`
/* the held box and the list's words as PAINTED (frf-w3-lib heldFacts, the list read by its own testids) */
const listRead = s => s.page.evaluate(() => {
  const w = document.querySelector('[data-testid="win-oilday"]'); if (!w || w.getBoundingClientRect().width < 1) return null
  const h = w.querySelector('[data-testid="odl-held"]'), sg = h && h.querySelector('.sgn')
  return { held: !!h, label: sg ? sg.querySelector('.k')?.textContent : null, name: sg ? sg.querySelector('.v')?.textContent : null,
    border: sg ? getComputedStyle(sg).borderTopStyle : null, beside: h ? (h.querySelector('.upconf-need') || {}).textContent : null,
    foot: (w.querySelector('[data-testid="odl-left"]') || {}).textContent, count: (w.querySelector('[data-testid="odl-count"]') || {}).textContent,
    title: (w.querySelector('.win-ttl') || {}).textContent }
})
/* the box's own words on the page behind (the visible label's .v), and what its select offers */
const boxRead = (s, where, role) => s.page.evaluate(sel => {
  const x = [...document.querySelectorAll(sel)].find(e => e.closest('label') && e.closest('label').getBoundingClientRect().width > 0) || document.querySelector(sel)
  if (!x) return null; const l = x.closest('label')
  return { v: l?.querySelector('.v')?.textContent.trim() ?? null, on: !!l?.classList.contains('on'), offered: [...x.options].map(o => o.textContent.trim()), value: x.options[x.selectedIndex]?.textContent.trim() }
}, signSel(where, role))
async function into(s, where, role) {
  await s.page.evaluate(sel => { const x = [...document.querySelectorAll(sel)].find(e => e.closest('label') && e.closest('label').getBoundingClientRect().width > 0) || document.querySelector(sel); document.querySelectorAll('[data-a288box]').forEach(e => e.removeAttribute('data-a288box')); const l = x?.closest('label'); if (l) { l.setAttribute('data-a288box', '1'); l.scrollIntoView({ block: 'center', inline: 'center' }) } }, signSel(where, role))
  await sleep(500)
}
/* a pick in one box: the box brought into view, the name chosen in its own list (pictured right after and settled) */
async function pickIn(s, where, role, label, tag) {
  await into(s, where, role)
  const b0 = await boxRead(s, where, role)
  if (!b0 || !b0.offered.includes(label)) return { b0, picked: false }
  const ok = await s.page.locator(signSel(where, role)).filter({ visible: true }).first().selectOption({ label }).then(() => true, e => { say('  selectOption failed', String(e).slice(0, 160)); return false })
  await L.shot(s, tag + '-0'); await sleep(800); await L.shot(s, tag)
  return { b0, picked: ok }
}
async function later(s, tag) {
  const at = await L.press(s, `${LIST} [data-testid="odl-later"]`, tag, 800)
  return !!at
}
async function scenario(tg, size, who, where, opts = { second: true }) {
  const p = await L.profile({ size, state: WORLD }); const s = await L.win(p)
  await L.signIn(s, who)
  if (await L.inView(s) !== '149') await L.pickAny(s, '149')
  await L.go(s, 'editsched'); await sleep(1200)
  if (where === 'board') {
    let on = false
    for (let i = 0; i < 3 && !on; i++) {
      await s.page.evaluate(d => document.querySelector(`#eWeek .sb-open[data-sbday="${d}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), FRI); await sleep(400)
      await L.press(s, `#eWeek .sb-open[data-sbday="${FRI}"]`, i ? null : `${tg}-board-open`, 300)
      on = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false)
    }
    if (!on) { row(`R3 (${tg}) the Scheduler Board`, 'NOT WALKED', { why: 'the board did not open from Friday\'s date' }); await p.ctx.close(); return }
    await sleep(900)
  }
  const inV = await L.inView(s)
  /* the first pick: PLANNED BY → "Hunter · 142" */
  const HL = 'Hunter · 142'
  const a = await pickIn(s, where, 'plan', HL, `${tg}-plan-pick`)
  if (!a.picked) { row(`R3 (${tg}) PLANNED BY offers "${HL}" on 149's Fri 17 Jul`, 'NOT WALKED', { why: 'not offered / not chosen', inView: inV, box: a.b0 }, [await L.shot(s, `${tg}-plan-not-offered`)]); await p.ctx.close(); return }
  const r1 = await listRead(s); const behind1 = await boxRead(s, where, 'plan')
  const pl = await L.shot(s, `${tg}-plan-list`, LIST); const ph = await L.shot(s, `${tg}-plan-held`, '[data-testid="odl-held"]')
  if (OLD) {
    row(`R3 (${tg}) AS IT WAS (build a283): the held box and the foot after choosing "${HL}"`, 'RECORD', { inView: inV, list: r1, boxBehind: behind1 }, [`${tg}-plan-pick.png`, pl, ph])
    await later(s, `${tg}-plan-later`); const c0 = await boxRead(s, where, 'plan')
    row(`R3 (${tg}) AS IT WAS: the closed PLANNED BY box after Later`, 'RECORD', { box: c0 }, [`${tg}-plan-later.png`])
    await p.ctx.close(); return
  }
  check(`R3 (${tg}) PLANNED BY → "${HL}": the OIL list opens; its held box reads "PLANNED BY / ${HL}" (dotted), the foot "Later: ${HL} signs, and the next sign-off asks again"`,
    !!r1 && r1.held && r1.name === HL && /PLANNED/i.test(r1.label || '') && r1.foot === `Later: ${HL} signs, and the next sign-off asks again`,
    { inView: inV, offered: a.b0.offered, list: r1, boxBehind: behind1 }, [`${tg}-plan-pick-0.png`, `${tg}-plan-pick.png`, pl, ph])
  await later(s, `${tg}-plan-later`)
  const c1 = await boxRead(s, where, 'plan'), up1 = await listRead(s)
  await into(s, where, 'plan'); const pc = await L.shot(s, `${tg}-plan-closed`, '[data-a288box="1"]')
  check(`R3 (${tg}) Later: the list closes, the closed PLANNED BY box reads "${HL}"`, !up1 && c1?.v === HL, { box: c1, listStillUp: !!up1 }, [`${tg}-plan-later-0.png`, `${tg}-plan-later.png`, pc])
  if (!opts.second) { await p.ctx.close(); return }
  /* the second pick: CUR CK → "Kestrel" (a 149 man: plain) */
  const b = await pickIn(s, where, 'cur', 'Kestrel', `${tg}-cur-pick`)
  if (!b.picked) { row(`R3 (${tg}) CUR CK offers "Kestrel"`, 'NOT WALKED', { box: b.b0 }); await p.ctx.close(); return }
  const r2 = await listRead(s)
  const cl = await L.shot(s, `${tg}-cur-list`, LIST); const chd = await L.shot(s, `${tg}-cur-held`, '[data-testid="odl-held"]')
  check(`R3 (${tg}) CUR CK → "Kestrel": the list asks again; the held box reads plain "Kestrel", the foot "Later: Kestrel signs, …"`,
    !!r2 && r2.held && r2.name === 'Kestrel' && /^Later: Kestrel signs/.test(r2.foot || ''), { list: r2, offered: b.b0.offered }, [`${tg}-cur-pick-0.png`, `${tg}-cur-pick.png`, cl, chd])
  await later(s, `${tg}-cur-later`); const c2 = await boxRead(s, where, 'cur')
  check(`R3 (${tg}) Later: the closed CUR CK box reads "Kestrel"; PLANNED BY still "${HL}"`, c2?.v === 'Kestrel' && (await boxRead(s, where, 'plan'))?.v === HL, { cur: c2, plan: await boxRead(s, where, 'plan') }, [`${tg}-cur-later.png`])
  if (where === 'board') {
    const done = await s.page.locator('#schedBoard').getByRole('button', { name: /Done/ }).first().click().then(() => true, () => false); await sleep(800)
    row(`R3 (${tg}) the board closed by ✓ Done`, done && !(await L.shown(s, '#schedBoard')) ? 'PASS' : 'FAIL', { done }, [await L.shot(s, `${tg}-board-done`)])
  }
  await p.ctx.close()
}
if (OLD) await scenario('R3o', L.DESK, 'ad2', 'edit')
else {
  if (L.want('R3d')) await scenario('R3d', L.DESK, 'ad2', 'edit')
  if (L.want('R3p')) await scenario('R3p', L.PHONE, 'ad9', 'edit')
  if (L.want('R3b')) await scenario('R3b', L.DESK, 'ad9', 'board')
}
await L.finish()
