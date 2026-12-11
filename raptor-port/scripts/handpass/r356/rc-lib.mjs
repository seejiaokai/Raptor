// rc-lib v1 (walker B2, copied from rb-lib, chat 356, 11 Dec 26) — helpers over the c299 library for walker B's steps WB1-WB11. Never edits c299.
import * as A from '../c299/c299-a-lib.mjs'
export * from '../c299/c299-a-lib.mjs'
export { A }
const { sleep, say, press, shot, shown } = A
export const TT = id => `[data-testid="${id}"]`
export async function goTo(s, name) {
  if (!s.phone) return A.go(s, name)
  await A.press(s, '#burger', null, 700)
  await A.press(s, `#drawerNav a[data-page="${name}"]`, null, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  goTo: CURPAGE never', name))
}
export async function newRun(size) {
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); return A.win(p)
}
export const dev = s => s.phone ? 'p' : 'd'
export const val = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.value ?? e.textContent.replace(/\s+/g, ' ').trim()) : null }, sel)
export const attr = (s, sel, a) => s.page.evaluate(([sel, a]) => document.querySelector(sel)?.getAttribute(a) ?? null, [sel, a])
export const pidOf = (s, cs) => s.page.evaluate(cs => { for (const e of document.querySelectorAll('[data-testid^="bal-name-"]')) if (e.textContent.trim().startsWith(cs)) return e.dataset.testid.slice(9); return null }, cs)
export const gridPid = (s, cs) => s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
/* what is ON TOP of the page at a grid of points: does any Leave War box lie over the screen? */
export const leakOver = s => s.page.evaluate(() => { const h = new Set(); for (let y = 2; y < innerHeight; y += 40) for (let x = 2; x < innerWidth; x += 40) { const e = document.elementFromPoint(x, y); if (e?.closest('#page-leavewar')) h.add(`${x},${y}`) } return [...h].slice(0, 5) })
export const onTop = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)) }, sel)
export const gridShown = s => s.page.evaluate(() => { const g = document.querySelector('#page-leavewar .lw-gridhost'); return g ? !g.hidden && g.getBoundingClientRect().height > 1 : null })
export const tabSel = s => s.page.evaluate(() => ['lw-tab-grid', 'lw-tab-approvals', 'lw-tab-balances', 'oil-tracker'].filter(t => document.querySelector(`[data-testid="${t}"]`)?.getAttribute('aria-selected') === 'true').join('+'))
export const bal = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
  const b = [...document.querySelectorAll('[data-testid="bal-search"]')].find(vis)
  const vb = document.querySelector('[data-testid="bal-view-bal"]'), vt = document.querySelector('[data-testid="bal-view-taken"]')
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].filter(vis)
  const sc = document.querySelector('[data-testid="bal-scroll"]')
  return { box: b ? b.value : null, boxDrawn: !!b, viewBal: vb?.getAttribute('aria-pressed'), viewTaken: vt?.getAttribute('aria-pressed'), people: rows.length, first: rows.slice(0, 3).map(r => (r.querySelector('[data-testid^="bal-name-"]')?.textContent || '').replace(/\s+/g, ' ').trim()), page: window.CURPAGE ?? null, scrollY: window.scrollY, listTop: sc ? sc.scrollTop : null, listLeft: sc ? sc.scrollLeft : null, vv: window.visualViewport ? Math.round(window.visualViewport.scale * 100) / 100 : null }
})
export async function toBal(s, name = null) {
  await goTo(s, 'leavewar'); await sleep(1200)
  if (!(await shown(s, TT('bal-view-bal')))) await press(s, TT('lw-tab-balances'), name, 800)
  return bal(s)
}
export async function pickVia(s, num, name = null) {
  if (!s.phone) { const ok = await A.pick(s, num); if (name) await shot(s, name); return ok }
  if (await shown(s, '#sqnMenuBtn')) return A.pick(s, num)
  await press(s, '#burger', null, 600)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-rbpick]').forEach(e => e.removeAttribute('data-rbpick')); r.setAttribute('data-rbpick', '1'); return true }, num)
  if (!ok) { say('  pickVia: no row in the menu', num); return false }
  await press(s, '.sqm-row[data-rbpick="1"]', name, 1200)
  return true
}
export const row = A.row, check = A.check
export { sleep, say, press, shot, shown }
export const snap = async s => ({ tab: await tabSel(s), page: await s.page.evaluate(() => window.CURPAGE), gridShown: await gridShown(s), balOnTop: await onTop(s, TT('balances-page')), pw: await shown(s, TT('person-window')), ...(await (async () => { const b = await bal(s); return { box: b.box, viewTaken: b.viewTaken, people: b.people } })()) })
export const searchOpen = async s => { if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500) }
