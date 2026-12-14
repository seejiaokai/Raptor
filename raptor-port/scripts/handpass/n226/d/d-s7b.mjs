// d-s7b v1 (chat 226, walker D) - U34 again on a line that exists. d-s7's set-up (Saber gives Osprey View of 142; Saber
// archives Merlin on 149) put NO line on Kestrel's bell; his bell holds "Hunter · Given Plan of 149 · Saber" (made by the
// base world's presses) - a line about a man standing on 149's People - which this walk taps. An archived man's line
// could not be made (recorded). node scripts/handpass/n226/d/d-s7b.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  tick, clearTicks, rowTap, archTap, openRow, lineBtn, shot, row, TMP } from './d-lib.mjs'
import { archWhole } from './d-ops.mjs'
say('d-s7b v1')
const C = m => compact(m)
const FB = s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.trim() + (b.classList.contains('on') ? '*' : '') : null })
const ringed = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(e => e.getBoundingClientRect().height > 1).map(e => { const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + 30, b.top + Math.min(b.height / 2, 16)); return { name: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), where: e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people', top: Math.round(b.top), bottom: Math.round(b.bottom), onScreen: b.top >= 0 && b.bottom <= innerHeight, hitSelf: !!(at && e.contains(at)), open: !!e.querySelector('.acc-edit') } }))
async function bellOpen(s) { if (!(await vis(s, '[data-testid="bell-list"]').count())) await hit(s, '#notifyBell', 500) }
async function bellLines(s) { await bellOpen(s); const r = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 140))); await s.page.keyboard.press('Escape'); await sleep(300); return r }
async function bellTap(s, re) { await bellOpen(s); const l = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first(); if (!(await l.count())) { await s.page.keyboard.press('Escape'); return null } const t = (await l.textContent()).replace(/\s+/g, ' ').trim(); await l.click(); await sleep(1200); return t }
const LINE = /Given Plan of 149/
const s = await mk({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
try {
  /* the list's route once more, then what each bell holds */
  await signIn(s, 'saber'); await pick(s, 149); await users(s); const na = await archWhole(s, 'Merlin')
  const sab = await bellLines(s)
  await as(s, 'kestrel'); await users(s); const kes = await bellLines(s)
  row('U34 set-up RECORD: lines on the bells after Saber archives Merlin on 149', 'RECORD', `"${na}"; Saber's bell ${J(sab)}; Kestrel's bell ${J(kes)}; no line names Merlin or Osprey - the archived man's landing (steps 2-3) cannot be set up through the app; the line about a live man used is Hunter's ("Given Plan of 149"), Hunter standing on 149's People`)
  /* 1 */
  await archTap(s); await find(s, 'zzqq'); const t1 = await bellTap(s, LINE); const m1 = await map(s); const rg1 = await ringed(s); const p1 = await shot(s, 'U34b-1-landed-hunter')
  row('U34.1 "zzqq", tap the line about Hunter: search cleared, whole page, Hunter ringed on People and on screen; Archived opened before: RECORD', m1.find === '' && has(m1, /^WAITING$/) && has(m1, /^HEAD:People · 9$/) && rg1.length === 1 && rg1[0].name === 'Hunter' && rg1[0].where === 'people' && rg1[0].onScreen && rg1[0].hitSelf ? 'PASS' : 'FAIL',
    `line "${t1}"; ${C(m1)}; ring ${J(rg1)}; Archived after the landing: ${m1.toks.find(k => k.startsWith('ARCH'))} (opened by hand before)`, p1)
  /* 3 */
  await find(s, 'nobodyhere'); await s.page.evaluate(() => window.scrollTo(0, 0)); await bellTap(s, LINE); const m3 = await map(s); const rg3 = await ringed(s)
  row('U34.3 the same line after another no-match search: a fresh landing', m3.find === '' && rg3[0]?.name === 'Hunter' && rg3[0].onScreen ? 'PASS' : 'FAIL', `${C(m3).slice(0, 90)}; ring ${J(rg3)}`)
  /* 4 */
  await tick(s, 'seat', 'Pilots'); await find(s, 'zzqq'); await bellTap(s, LINE); const m4 = await map(s); const rg4 = await ringed(s); const fb4 = await FB(s)
  await clearTicks(s); await tick(s, 'seat', 'Personnel'); await find(s, 'zzqq'); await bellTap(s, LINE); const m4b = await map(s); const rg4b = await ringed(s); const fb4b = await FB(s); const p4 = await shot(s, 'U34b-4-personnel-landing')
  row('U34.4 Pilots (keeps him): the tick stays; Personnel (hides him): RECORD', fb4 === 'Filter · 1*' && m4.find === '' && rg4[0]?.name === 'Hunter' && rg4[0].onScreen ? 'RECORD' : 'FAIL', `Pilots: ${fb4}, search "${m4.find}", ring ${J(rg4)} | Personnel: ${fb4b}, search "${m4b.find}", Hunter on screen ${rowsIn(m4b, 'p').includes('Hunter')}, ring ${J(rg4b)}, ${C(m4b)}`, p4)
  await clearTicks(s)
  /* 5: his own row open and changed, his name typed */
  await clearFind(s); await rowTap(s, 'Hunter', 'p'); await hit(s, lineBtn(149, 'view'), 300); await find(s, 'Hunter'); await bellTap(s, LINE)
  const m5 = await map(s); const rg5 = await ringed(s); const o5 = await openRow(s)
  row('U34.5 RECORD Hunter\'s row open with View picked, "Hunter" typed, tap his line', rg5[0]?.onScreen ? 'RECORD' : 'FAIL', `search "${m5.find}"; open row ${o5?.name} ${J(o5?.lines)}; ring ${J(rg5)}; ${C(m5)}`, await shot(s, 'U34b-5-own-row-changed'))
  if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
  /* 6 */
  await clearFind(s); await rowTap(s, 'Falcon'); await bellTap(s, LINE); const o6 = await openRow(s); const rg6 = await ringed(s)
  row('U34.6 RECORD Falcon\'s editor open at the tap', 'RECORD', `after the tap open row: ${o6?.name ?? 'none'}; ring ${J(rg6)}`, await shot(s, 'U34b-6-other-editor'))
  row('U34.2 the line about an archived man', 'NOT WALKED', 'no line about an archived 149 man could be made through the app (Saber\'s archive of Merlin put none on Kestrel\'s or Saber\'s bell; the posting route was not attempted in the time)')
  row('U34b errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
} finally { await done(s); await closeAll() }
