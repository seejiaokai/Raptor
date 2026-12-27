// c344-a-h v1 (walker A, chat 344, 11 Dec 26) — helpers over ../c299/c299-a-lib.mjs for the doors walk. Edits no library.
import * as A from '../c299/c299-a-lib.mjs'
export * from '../c299/c299-a-lib.mjs'
const { sleep, say, press, shown, shot } = A
export const discardCard = s => s.page.evaluate(() => { const e = document.querySelector('[data-testid="discard-card"]'); return !!e && e.getBoundingClientRect().width > 1 })
export const drawerOpenNow = s => s.page.evaluate(() => !!document.querySelector('#drawer')?.classList.contains('open'))
export async function menuOpen(s, name = null) { if (await drawerOpenNow(s)) return true; if (!(await shown(s, '#burger'))) return false; await press(s, '#burger', name, 500); return drawerOpenNow(s) }
export async function menuClose(s) { if (await drawerOpenNow(s)) { await s.page.keyboard.press('Escape'); await sleep(350) } if (await drawerOpenNow(s)) { const w = await s.page.evaluate(() => innerWidth); if (s.phone) await s.page.touchscreen.tap(w - 6, 300); else await s.page.mouse.click(w - 6, 300); await sleep(350) } }
/* a squadron picked on either size: the bar's picker, else the menu's squadron button, then its row */
export async function pickAny(s, num, name = null) {
  if (await shown(s, '#sqnMenuBtn')) return A.pick(s, num)
  if (!(await menuOpen(s))) { say('  pickAny: no menu'); return false }
  if (!(await shown(s, '#drawerSqnList .sqm-row'))) { if (!(await shown(s, '#drawerSqnBtn'))) { say('  pickAny: no squadron button'); await menuClose(s); return false } await press(s, '#drawerSqnBtn', null, 400) }
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('#drawerSqnList .sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-c344pick]').forEach(e => e.removeAttribute('data-c344pick')); r.setAttribute('data-c344pick', '1'); r.scrollIntoView({ block: 'center' }); return true }, num)
  if (!ok) { say('  pickAny: no row', num); await menuClose(s); return false }
  await press(s, '[data-c344pick="1"]', name, 900)
  await menuClose(s)
  return true
}
export const inView = s => s.page.evaluate(() => { const m = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, #drawerSqnBtn')].find(e => e.getBoundingClientRect().width > 1); return m ? ((m.textContent || '').match(/\d+/) || [null])[0] : null })
/* role view switch: the bar's badge (desktop) or the menu's line (phone) */
export async function switchView(s, name = null) {
  if (await shown(s, 'button#roleBadge')) { await press(s, 'button#roleBadge', name, 1000); return 'bar' }
  await press(s, '#burger', null, 700)
  const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /Switch to the member view|Back to the admin view/.test(b.textContent)); if (!b) return false; b.setAttribute('data-c344sw', '1'); return true })
  if (!ok) { await s.page.keyboard.press('Escape'); return null }
  await press(s, '[data-c344sw="1"]', name, 1000); return 'drawer'
}
/* what Display holds for one number: its row, number box, swatch, the preview's box */
export async function read149(s, num = '149') {
  const rows = await A.dspRows(s); const r = rows.find(x => x.num === num)
  const pv = (await A.snap(s)).pv; const pb = pv && ([...pv.boxes.map(b => ({ t: b.t, bg: b.c })), ...pv.show.map(b => ({ t: b.t, bg: b.color }))]).find(b => b.t === num)
  const st = await A.dspState(s)
  return { open: r ? r.open : null, box: r && r.box, sw: r && r.swatch, pv: pb && pb.bg, saveLit: st.save && st.save.lit, openNum: st.open, hasRow: !!r, pvWords: pv && pv.words }
}
export const same = (a, b) => a.box === b.box && a.sw === b.sw && a.pv === b.pv
export async function onDisplay(s) { await A.display(s); await sleep(300) }
