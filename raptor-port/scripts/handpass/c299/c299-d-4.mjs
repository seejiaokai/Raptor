// c299-d-4 v2 (Walker D, 6 Dec 26) — C39 a failed Save, the app opened with ?savefail. The world is made, and Hunter's 149 saved green,
// in an ordinary tab of the profile; the ?savefail tab of the SAME profile reads it (a fresh profile has an empty store; ?savefail
// refuses every save of the tab opened with it only — D1666). D (--phone for P).
// v2: the band is measured from its Retry button; the doors (pick, member view, bell line) are tried while the band is UP (v1's reload
// had dropped it); Reset is pressed on a SAVED colour; Saber has a fresh tab.
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d4' + D.sfx, 'v2')
const bandGeo = s => s.page.evaluate(() => {
  const rt = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Retry/.test(b.textContent.trim()))
  if (!rt) return null
  let e = rt; for (let i = 0; i < 4 && e.parentElement && !/Not saved/.test(e.textContent); i++) e = e.parentElement
  const r = e.getBoundingClientRect()
  const sl = ['display-hue', 'display-light', 'display-save', 'display-reset'].map(id => { const x = document.querySelector(`[data-testid="${id}"]`); if (!x) return [id, null]; const b = x.getBoundingClientRect(); const mid = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return [id, { top: Math.round(b.top), covered: !(mid === x || x.contains(mid)) }] })
  const lo = document.getElementById('logout') || document.getElementById('burger')
  return { text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80), top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), vw: innerWidth, barRef: lo ? Math.round(lo.getBoundingClientRect().bottom) : null, controls: sl }
})
const retryBtn = async s => { const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Retry/.test(b.textContent.trim())); if (!b) return false; document.querySelectorAll('[data-d4rt]').forEach(e => e.removeAttribute('data-d4rt')); b.setAttribute('data-d4rt', '1'); return true }); return ok ? '[data-d4rt="1"]' : null }
const p = await L.profile({ size: D.SIZE })
const s0 = await L.win(p)
await D.mkWorld(s0, { k142: false, n150: false })
/* Hunter saves 149 green in the ordinary tab (a colour that is SAVED, for Reset and for "what survives") */
await L.signIn(s0, 'ad2'); await L.display(s0); await L.dspOpen(s0, 149); await L.dspSet(s0, 'hue', 120); await L.dspSave(s0, 'c39-00-green-saved-ordinary-tab')
const green = (await L.dspRows(s0)).find(r => r.num === '149').boxText
L.say('  hunter 149 saved green in the ordinary tab', green)
await L.signOut(s0)
async function pass(s, who, pic) {
  await L.signIn(s, who)
  await L.display(s)
  await L.dspOpen(s, 149, pic + '-01-open')
  const before = await L.dspRows(s)
  await L.dspSet(s, 'hue', 200, pic + '-02-slid')
  const m = await L.notesMark(s)
  await L.dspSave(s, pic + '-03-savepressed')
  const geo = await bandGeo(s)
  const st = await L.dspState(s); const rows = await L.dspRows(s)
  const nt = await L.notesSince(s, m)
  const ok = geo && /^Not saved/.test(geo.text) && geo.top >= (geo.barRef ?? 0) - 6 && geo.controls.every(c => c[1] && !c[1].covered) && geo.bottom <= Math.min(...geo.controls.map(c => c[1].top)) + 1
  L.row(`C39.1 ${who}: slide 149, Save under ?savefail — EXPECTED the "Not saved" band with Retry under the top bar, nothing covered`, ok ? 'PASS' : 'FAIL', { band: await L.band(s), geo, notes: nt }, [pic + '-03-savepressed.png'])
  L.row(`C39.2 ${who}: what the row shows after the failed Save`, 'RECORD', { saveState: st.save, resetState: st.reset, focus: st.focus, boxBefore: before.find(r => r.num === '149').boxText, boxNow: rows.find(r => r.num === '149').boxText, swatchNow: rows.find(r => r.num === '149').swatch, open: st.open }, [pic + '-03-savepressed.png'])
  const bell = await D.bellSnap(s, pic + '-04-bell')
  L.row(`C39.3 ${who}: the real bell after the failed Save`, 'RECORD', { show: bell && bell.show }, [pic + '-04-bell-list.png'])
}
const s = await L.win(p, '?savefail')
/* ---- Hunter */
await pass(s, 'ad2', 'c39h')
/* a second squadron saved meanwhile */
await L.dspOpen(s, 142, 'c39h-05-open142'); await L.dspSet(s, 'hue', 280); const m2 = await L.notesMark(s); await L.dspSave(s, 'c39h-06-save142')
L.row('C39.4 Hunter: a second squadron (142) saved meanwhile', 'RECORD', { band: await L.band(s), st: await L.dspState(s), rows: await D.rowsShort(s), notes: await L.notesSince(s, m2) }, ['c39h-06-save142.png'])
/* Reset on 149 (its saved colour is green, in the store) while the band is up */
await L.dspOpen(s, 149)
const m3 = await L.notesMark(s)
await L.dspReset(s, 'c39h-07-reset')
L.row('C39.6 Hunter: Reset pressed on a SAVED colour under ?savefail ("kept at once" is a write)', 'RECORD', { savedGreenWas: green, band: await L.band(s), st: await L.dspState(s), rows: await D.rowsShort(s), notes: await L.notesSince(s, m3), bell: (await D.bellSnap(s, 'c39h-07b-bell')).show }, ['c39h-07-reset.png', 'c39h-07b-bell-list.png'])
/* the squadron pick, the member-view switch, a bell line to another squadron — with the band up */
await L.dspOpen(s, 149).catch(() => {})
const m4 = await L.notesMark(s)
const bandUp4 = await L.band(s)
const pk = await L.pick(s, 149)
await L.shot(s, 'c39h-09-pick')
const n4 = await L.notesSince(s, m4)
const w4 = { picked: await L.pickedNum(s), where: await L.where(s), band: await L.band(s) }
L.row('C39.7 Hunter: the squadron pick 149 while "Not saved" is up — EXPECTED refused until Retry, with the grey "Blocked:" note', bandUp4 && w4.picked === '142' && n4.some(x => /^Blocked:/.test(x)) ? 'PASS' : 'FAIL', { bandUpBefore: bandUp4, pressedPick: pk, ...w4, notes: n4 }, ['c39h-09-pick.png'])
if (w4.where.page !== 'admin') { await L.go(s, 'admin'); await L.display(s) }
const m5 = await L.notesMark(s)
const before5 = await L.where(s); const bandUp5 = await L.band(s)
await L.press(s, '#roleBadge', 'c39h-10-member-view', 900)
const n5 = await L.notesSince(s, m5)
const w5 = { before: before5.page, now: await L.where(s), band: await L.band(s), badge: await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()) }
L.row('C39.8 Hunter: the member-view switch while "Not saved" is up — EXPECTED refused until Retry, grey note', bandUp5 && n5.some(x => /^Blocked:/.test(x)) && /ADMIN/i.test(w5.badge || '') ? 'PASS' : 'FAIL', { bandUpBefore: bandUp5, ...w5, notes: n5 }, ['c39h-10-member-view.png'])
if (!/ADMIN/i.test(w5.badge || '')) { await L.press(s, '#roleBadge', 'c39h-10b-back-to-admin-view', 900) }
if ((await L.where(s)).page !== 'admin') { await L.go(s, 'admin') }
if (!(await L.shown(s, '[data-testid^="display-row-"]'))) await L.display(s)
await L.bellOpen(s)
const m6 = await L.notesMark(s); const bandUp6 = await L.band(s)
const lt = await L.lineTap(s, /Given Plan of 149/, 'c39h-11-bell-line')
const n6 = await L.notesSince(s, m6)
const w6 = { tapped: lt, where: await L.where(s), band: await L.band(s) }
L.row('C39.9 Hunter: a bell line (opens Admin -> Users at the row) while "Not saved" is up — EXPECTED refused until Retry, grey note', bandUp6 && n6.some(x => /^Blocked:/.test(x)) && w6.where.page === 'admin' && w6.where.adminPanel && /Display/.test(w6.where.adminPanel) ? 'PASS' : 'FAIL', { bandUpBefore: bandUp6, ...w6, notes: n6 }, ['c39h-11-bell-line.png'])
await L.bellClose(s)
/* Retry itself (still refused: the switch is on) */
const rt = await retryBtn(s)
if (rt) { await L.press(s, rt, 'c39h-12-retry', 900); L.row('C39.10 Hunter: Retry under ?savefail', 'RECORD', { band: await L.band(s), note: await L.note(s) }, ['c39h-12-retry.png']) }
else L.row('C39.10 Hunter: Retry', 'NOT WALKED', { why: 'no Retry button in sight', band: await L.band(s) })
/* a reload: the slid colours are gone, the saved green stays */
await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await L.sleep(800)
if (await L.shown(s, '#luser')) await L.signIn(s, 'ad2')
await L.shot(s, 'c39h-13-reloaded')
const afterReload = { where: await L.where(s), band: await L.band(s) }
await L.display(s)
L.row('C39.5 Hunter: after a reload (the ?savefail tab reloads with the switch kept)', 'RECORD', { ...afterReload, rows: await D.rowsShort(s), greenKept: (await L.dspRows(s)).find(r => r.num === '149').boxText === green }, ['c39h-13-reloaded.png'])
await L.signOut(s)
/* ---- Saber, a fresh ?savefail tab */
const s2 = await L.win(p, '?savefail')
await pass(s2, 'ad', 'c39s')
const m7 = await L.notesMark(s2)
await L.dspReset(s2, 'c39s-05-reset')
L.row('C39.11 Saber: Reset under ?savefail', 'RECORD', { band: await L.band(s2), st: await L.dspState(s2), rows: await D.rowsShort(s2), notes: await L.notesSince(s2, m7) }, ['c39s-05-reset.png'])
await L.finish()
