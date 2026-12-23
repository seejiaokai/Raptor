// p-wlib - walker P's helpers for the D3004-D3007 walk (1 Dec 26), on top of p-lib.mjs and p-more.mjs. Reads only;
// every change is a press or a typed key. The six things read after every landing (Fable's "For the walker"):
// (a) the search's words, (b) the Filter button's words, (c) the panel's ticks (opened once), (d) People's Showing line and
// heading, (e) the ringed row(s) and whether the whole ring is in sight, (f) the folds' state.
import { world, signIn, users, pick, tap, sleep, say, shot, barSq, curPage, openRow, loc } from './p-lib.mjs'
import { W, tree, filterWords, filterOpen, filterClose, chips, typeFind } from './p-more.mjs'

export async function openAs(state, who, sq = null, size = null) {
  const w = await world({ state: W(state) })
  if (size) await w.page.setViewportSize(size)
  await signIn(w, who)
  if (sq) await pick(w, sq)
  await users(w)
  return w
}
export const short = t => t.replace(/([PFA])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows${a.filter(s => /\(ring\)/.test(s)).map(s => ';' + s).join('')}]` : m })
/* every ringed row, where it stands, and whether the WHOLE ring is in sight: inside the screen, below the top bar, and
   both its top and its foot are the row itself at elementFromPoint (nothing stands over it) */
export const rings = w => w.page.evaluate(() => {
  const bar = [...document.querySelectorAll('.topbar, header.topbar, #topbar')].map(e => e.getBoundingClientRect()).filter(r => r.height > 1 && r.top < 5)
  const barBot = bar.length ? Math.max(...bar.map(r => r.bottom)) : 0
  const vh = window.visualViewport ? visualViewport.height : innerHeight
  return [...document.querySelectorAll('.acc-ring')].filter(e => e.getBoundingClientRect().height > 1).map(e => {
    const r = e.getBoundingClientRect()
    const hit = y => { const a = document.elementFromPoint(r.left + 24, y); return !!(a && (e.contains(a) || a === e)) }
    const nm = (e.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()
    return { pid: e.dataset.person, name: nm, at: e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold:' + (e.closest('[data-unit]')?.dataset.unit || '?') : 'people',
      top: Math.round(r.top), bottom: Math.round(r.bottom), barBot: Math.round(barBot), vh: Math.round(vh),
      whole: r.top >= barBot - 0.5 && r.bottom <= vh + 0.5 && hit(r.top + 2) && hit(r.bottom - 2) }
  })
})
export const ticksNow = async w => { await filterOpen(w); const c = (await chips(w)).filter(x => x.endsWith('*')); await filterClose(w); return c }
export const toastNow = w => w.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
/* the six things; the ring read FIRST (it lasts six seconds), the panel last (opening it is a press) */
export async function six(w, { panel = true } = {}) {
  const ring = await rings(w)
  const o = { ring, toast: await toastNow(w), bar: await barSq(w), page: await curPage(w), find: await w.page.inputValue('#accFind').catch(() => null), filter: await filterWords(w),
    tree: short(await tree(w)), row: (await openRow(w))?.pid ?? null, wide: await w.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0), sy: await w.page.evaluate(() => Math.round(scrollY)) }
  if (panel) o.ticks = await ticksNow(w)
  return o
}
export const headOf = t => (t.match(/HEAD:People[^|]*/) || [''])[0].trim()
export const showOf = t => (t.match(/SHOW:[^|]*/) || [''])[0].trim()
export const foldsOf = t => (t.match(/FOLD:[^|]*/g) || []).map(s => s.trim())
export const archOf = t => (t.match(/ARCH:[^|]*/) || [''])[0].trim()

/* the bell */
export const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ id: e.dataset.testid, t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) })))
export const bellOpen = w => w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count()
export async function openBell(w, name = null) {
  if (await bellOpen(w)) return []
  const p = name ? await pressV(w, '.bellbtn', name, 600) : (await tap(w, '.bellbtn', 700), [])
  await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).first().waitFor({ timeout: 2500 }).catch(() => say('  openBell: the list did not open'))
  return p
}
export async function closeBell(w) { if (await bellOpen(w)) await tap(w, '.bellbtn', 500) }
/* the line matched by its words (the first = the newest) */
export async function lineId(w, re) {
  const open = await bellOpen(w)
  for (let i = 0; i < 3 && !(await bellOpen(w)); i++) { await tap(w, '.bellbtn', 700); await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).first().waitFor({ timeout: 2500 }).catch(() => {}) }
  const all = await bellLines(w); const l = all.find(x => re.test(x.t))
  if (!l) say('  lineId: no line', String(re), 'among', JSON.stringify(all.map(x => x.t)))
  if (!open) await closeBell(w)
  return l || null
}
/* a phone press with its two pictures (D1281): within ~100ms of the lift, then settled; the whole screen */
export async function pressV(w, t, name, settle = 700) {
  const l = loc(w, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.tap({ timeout: 8000 })
  await sleep(40)
  const a = await shot(w, name + '-tap')
  await sleep(settle)
  const b = await shot(w, name)
  return [a, b]
}
/* open the bell and tap the line (both pictured) */
export async function tapLine(w, id, name, settle = 1200) {
  const p0 = await openBell(w, name + '-a-bell')
  const p1 = await pressV(w, `[data-testid="${id}"]`, name, settle)
  return [...p0, ...p1]
}
/* the ticks set by presses in the panel, then the panel shut */
export async function tickSet(w, keys) { await filterOpen(w); for (const k of keys) { const b = w.page.locator(`#accFilterPanel [data-ftick="${k}"]`); if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300) } await filterClose(w) }
/* exactly these ticks: each other ticked box pressed off, each named one pressed on */
export async function tickOnly(w, keys) {
  await filterOpen(w)
  /* (re-read after each press: a pressed box leaves the "ticked" list, so a list taken once goes stale) */
  for (let i = 0; i < 20; i++) {
    const on = await w.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick][aria-pressed="true"]')].map(b => b.dataset.ftick))
    const off = on.find(k => !keys.includes(k)); if (!off) break
    await tap(w, `#accFilterPanel [data-ftick="${off}"]`, 300)
  }
  for (const k of keys) { const b = w.page.locator(`#accFilterPanel [data-ftick="${k}"]`); if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300) }
  await filterClose(w)
}
export async function tickClear(w) { await filterOpen(w); if (await w.page.locator('#accFilterClear:visible').count()) await tap(w, '#accFilterClear', 300); await filterClose(w) }

/* the gap: from the top row's foot (and its last control's foot) to the first thing under it, its box and its words */
export const gap = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const top = document.querySelector('#accTop'); if (!top) return null
  const tb = top.getBoundingClientRect()
  const ctrl = ['#accFind', '#accFilter', '#accAddOpen'].map(s => document.querySelector(s)).filter(shown).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1) } })
  const lastFoot = Math.max(...ctrl.map(c => c.b))
  let first = top.nextElementSibling; while (first && !shown(first)) first = first.nextElementSibling
  const words = e => { const n = [...e.childNodes].find(c => c.nodeType === 3 && c.textContent.trim()) || e.firstChild; if (!n) return null; const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(x => x.height > 0); return rs.length ? rs[0].top : null }
  /* the words' INK: the top of the drawn letters (walk-scripts §5 - measured on their ink, at the size drawn): the text's
     baseline from its line box and the font's ascent, less the letters' own ascent, both read off a canvas in the same font */
  const ink = e => { const wt = words(e); if (wt == null) return null; const cs = getComputedStyle(e); const c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = c.measureText(e.textContent.trim()); if (m.fontBoundingBoxAscent == null) return null; return wt + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent }
  const one = sel => { const e = [...document.querySelectorAll(sel)].find(shown); if (!e) return null; const r = e.getBoundingClientRect(); const wt = words(e); const ik = ink(e); return { box: +(r.top - lastFoot).toFixed(1), words: wt == null ? null : +(wt - lastFoot).toFixed(1), ink: ik == null ? null : +(ik - lastFoot).toFixed(1), font: getComputedStyle(e).fontSize + '/' + getComputedStyle(e).lineHeight, fromTop: +(r.top - tb.bottom).toFixed(1), left: +r.left.toFixed(1), y: +(r.top + scrollY).toFixed(1), mt: getComputedStyle(e).marginTop, inPeople: !!e.closest('[data-testid="acc-groups"], #accList') } }
  return { topBottom: +tb.bottom.toFixed(1), lastFoot: +lastFoot.toFixed(1), ctrl, first: first ? (first.id || first.className || first.tagName) : null,
    nomatch: one('#accNoMatch'), wait: one('#accWaitHead'), add: one('#accAddBlock'), sy: Math.round(scrollY) }
})
/* the page to its foot (or back to the top): mobile WebKit takes no wheel and a scripted touch drives no scroll
   (walk-scripts §4), so the keyboard's End / Home with the page focused first; if that does not move it, the page's own
   scroll is set - said in the result, as a stand-in for a flick */
export async function toEnd(w, top = false) {
  const y0 = await w.page.evaluate(() => Math.round(scrollY))
  await w.page.evaluate(() => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur() })
  await w.page.keyboard.press(top ? 'Home' : 'End').catch(() => {}); await sleep(900)
  let y1 = await w.page.evaluate(() => Math.round(scrollY)), how = 'key ' + (top ? 'Home' : 'End')
  if (y1 === y0 || (!top && y1 < 200)) { await w.page.evaluate(t => window.scrollTo(0, t ? 0 : document.documentElement.scrollHeight), top); await sleep(600); y1 = await w.page.evaluate(() => Math.round(scrollY)); how = 'the page\'s scroll set (stand-in for a flick)' }
  return { from: y0, to: y1, how, max: await w.page.evaluate(() => document.documentElement.scrollHeight - innerHeight) }
}
/* a picture cropped to the top of the users page (the top row and what stands under it) */
export async function shotTop(w, name, h = 260) {
  const b = await w.page.evaluate(() => { const t = document.querySelector('#accTop'); if (!t) return null; const r = t.getBoundingClientRect(); return { y: r.top } })
  const vp = w.page.viewportSize()
  return shot(w, name, b ? { x: 0, y: Math.max(0, b.y - 30), w: vp.width - 16, h } : null)
}
export { typeFind }
