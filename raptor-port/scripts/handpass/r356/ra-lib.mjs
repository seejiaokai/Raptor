// ra-lib v1 (chat 356 walker A, 11 Dec 26) — helpers over the c299 library, never edited. Copy of the host probe's goTo plus state readers.
export * from '../c299/c299-a-lib.mjs'
import * as A from '../c299/c299-a-lib.mjs'
const { press, sleep, say, shot, row, check } = A

export async function goTo(s, name) {
  if (!s.phone) return A.go(s, name)
  await A.press(s, '#burger', null, 700)
  await A.press(s, `#drawerNav a[data-page="${name}"]`, null, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  goTo: CURPAGE never', name))
}
/* leave: a named picture right after the press of the Leave War link */
export async function goLW(s, tag = null, settle = 1200) {
  if (!s.phone) {
    await press(s, '#topnav a[data-page="leavewar"]', tag ? tag + '-0' : null, 0)
    if (tag) { /* first frame already taken inside press when name given; keep it */ }
  } else {
    await press(s, '#burger', null, 700)
    await press(s, '#drawerNav a[data-page="leavewar"]', tag, settle)
    await s.page.waitForFunction(() => window.CURPAGE === 'leavewar', null, { timeout: 8000 }).catch(() => {})
    await sleep(300); return
  }
  await s.page.waitForFunction(() => window.CURPAGE === 'leavewar', null, { timeout: 8000 }).catch(() => say('  goLW: CURPAGE never'))
  await sleep(settle)
}
/* the first frame: press Leave War then screenshot at once */
export async function goLWFirst(s, tag, settle = 1200) {
  if (!s.phone) {
    const b = await A.boxOf(s, '#topnav a[data-page="leavewar"]'); if (!b) { say('no LW link'); return }
    await s.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2)
  } else {
    await press(s, '#burger', null, 700)
    const b = await A.boxOf(s, '#drawerNav a[data-page="leavewar"]'); if (!b) { say('no LW drawer link'); return }
    await s.page.touchscreen.tap(b.x + b.w / 2, b.y + b.h / 2)
  }
  await shot(s, tag + '-0')
  await s.page.waitForFunction(() => window.CURPAGE === 'leavewar', null, { timeout: 8000 }).catch(() => say('  CURPAGE never'))
  await sleep(settle); await shot(s, tag)
}
export const tabs = s => s.page.evaluate(() => {
  const at = t => document.querySelector(`[data-testid="${t}"]`)?.getAttribute('aria-selected')
  const vis = sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1 && getComputedStyle(n).visibility !== 'hidden'); return e || null }
  const g = document.querySelector('#page-leavewar .lw-gridhost')
  const sb = vis('[data-testid="bal-search"]')
  const mag = document.querySelector('[data-testid="bal-search-open"]')
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].filter(n => n.getBoundingClientRect().width > 1 && n.getBoundingClientRect().height > 1)
  const bp = document.querySelector('[data-testid="balances-page"]')
  const bpOn = bp ? bp.getBoundingClientRect().width > 1 && getComputedStyle(bp).visibility !== 'hidden' : false
  const bpTop = bp ? (() => { const r = bp.getBoundingClientRect(); const h = document.elementFromPoint(Math.min(innerWidth - 2, r.left + r.width / 2), Math.min(innerHeight - 2, Math.max(2, r.top + 80))); return !!h && !!h.closest('[data-testid="balances-page"]') })() : false
  return { page: window.CURPAGE, grid: at('lw-tab-grid'), appr: at('lw-tab-approvals'), bal: at('lw-tab-balances'), oil: at('oil-tracker'),
    view: document.querySelector('[data-testid="bal-view-taken"]')?.getAttribute('aria-pressed') === 'true' ? 'taken' : document.querySelector('[data-testid="bal-view-bal"]')?.getAttribute('aria-pressed') === 'true' ? 'bal' : null,
    q: sb ? sb.value : null, searchOpen: mag ? mag.getAttribute('aria-expanded') : null, rows: rows.length, bpOn, bpTop,
    gridShown: g ? (!g.hidden && g.getBoundingClientRect().height > 1) : null, y: window.scrollY,
    head: (document.querySelector('[data-testid="bal-taken-head"]')?.textContent || '').trim() || null,
    none: /No one by that name on the Leave War/.test(document.body.innerText), noperiod: /No leave period yet/.test(document.body.innerText),
    sq: (document.getElementById('sqnMenuBtn')?.textContent || '').trim().slice(0, 20) }
})
/* leak: what is on top over the screen that belongs to the Leave War page (call while on another page) */
export const leak = s => s.page.evaluate(() => { const hits = []; for (let y = 2; y < innerHeight; y += 30) for (let x = 2; x < innerWidth; x += 30) { const h = document.elementFromPoint(x, y); if (h?.closest('#page-leavewar')) hits.push(`${x},${y}`) } return hits.slice(0, 5) })
export async function toBal(s, { taken = false } = {}) {
  await press(s, '[data-testid="lw-tab-balances"]', null, 900)
  if (taken) await press(s, '[data-testid="bal-view-taken"]', null, 500)
}
export async function search(s, text, name = null) {
  if (s.phone) { const ex = await s.page.evaluate(() => document.querySelector('[data-testid="bal-search-open"]')?.getAttribute('aria-expanded')); if (ex !== 'true') await press(s, '[data-testid="bal-search-open"]', null, 400) }
  await A.typeIn(s, '[data-testid="bal-search"]', text); await sleep(500)
  if (name) await shot(s, name)
}
export const T = (r, k) => JSON.stringify(r)
export { row, check }
/* press the Balances tab until the Balances page is really up (a retry once; the first press may land while the page settles) */
export async function balTab(s, name = null) {
  for (let i = 0; i < 3; i++) {
    await s.page.evaluate(() => scrollTo(0, 0)); await sleep(500)
    await press(s, '[data-testid="lw-tab-balances"]', i === 0 ? name : null, 900)
    const ok = await s.page.waitForFunction(() => document.querySelector('[data-testid="lw-tab-balances"]')?.getAttribute('aria-selected') === 'true', null, { timeout: 2500 }).then(() => true, () => false)
    if (ok) return true
    say('  balTab retry', i + 1, JSON.stringify(await tabs(s))); await shot(s, 'baltab-retry' + i)
  }
  return false
}
