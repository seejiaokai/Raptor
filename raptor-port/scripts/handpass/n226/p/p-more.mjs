// p-more - walker P's own helpers for U4 (1 Dec 26), on top of p-lib.mjs. Reads only; every change is a press or a
// typed key. tree() lists what Admin -> Users DRAWS, top to bottom (boxes wider than 1px), as compact tokens.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, shot, TMP, loc, pick, foldUnit, foldSel, PID, noteNow } from './p-lib.mjs'

export const W = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
export async function open(state, who = 'ad9', sq = null) {
  const w = await world({ state: W(state) })
  await signIn(w, who)
  if (sq) await pick(w, sq)
  await users(w)
  return w
}

const SEL = ['#accTop', '#accAddBlock', '#accWaitHead', '#admNoWaiting', '#admWaiting .acc-row.req', 'hr.adm-sep', '#accNoMatch',
  '.od-head h4.adm-sub', '#accShowing', '.od-cols', '[data-testid="acc-groups"] .acc-row[data-person]', '#accArchToggle',
  '#accArchList .acc-row[data-person]', '[data-fold]', '[data-testid="acc-folds"] .acc-row[data-person]', '.acc-edit'].join(', ')
/* the page top to bottom: TOP ADD WAIT nowait req:<name> RULE NOMATCH PEOPLE:<words> SHOW:<words> COLS P[..] ARCH:<words> A[..]
   FOLD:<words> F[..] EDIT:<pid> */
export const tree = w => w.page.evaluate(sel => {
  const root = document.querySelector('#admUsers') || document.querySelector('#page-admin')
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.height > 1 || (e.tagName === 'HR' && e.offsetParent !== null)) }
  const t = e => (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const nm = r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()
  const out = []
  let rows = null, kind = null
  const flush = () => { if (rows) { out.push(kind + '[' + rows.join(',') + ']'); rows = null; kind = null } }
  for (const e of root.querySelectorAll(sel)) {
    if (!shown(e)) continue
    if (e.matches('.acc-edit')) { flush(); out.push('EDIT:' + (e.dataset.editing || e.dataset.restoring || e.dataset.approving || '?')); continue }
    if (e.matches('.acc-row[data-person]')) {
      const k = e.closest('#accArchList') ? 'A' : e.closest('[data-testid="acc-folds"]') ? 'F' : 'P'
      if (kind !== k) { flush(); kind = k; rows = [] }
      rows.push(nm(e) + (e.classList.contains('acc-ring') ? '(ring)' : ''))
      continue
    }
    if (e.matches('#admWaiting .acc-row.req')) { if (kind !== 'R') { flush(); kind = 'R'; rows = [] } rows.push((e.querySelector('.acc-name')?.textContent || '').trim()); continue }
    flush()
    if (e.id === 'accTop') out.push('TOP')
    else if (e.id === 'accAddBlock') out.push('ADD')
    else if (e.id === 'accWaitHead') out.push('WAIT')
    else if (e.id === 'admNoWaiting') out.push('nowait')
    else if (e.matches('hr')) out.push('RULE')
    else if (e.id === 'accNoMatch') out.push(e.closest('[data-testid="acc-groups"]') ? 'NOMATCH(in People)' : 'NOMATCH')
    else if (e.matches('h4')) out.push('HEAD:' + t(e))
    else if (e.id === 'accShowing') out.push('SHOW:' + t(e))
    else if (e.matches('.od-cols')) out.push('COLS')
    else if (e.id === 'accArchToggle') out.push('ARCH:' + t(e))
    else if (e.matches('[data-fold]')) out.push('FOLD:' + t(e))
  }
  flush()
  return out.join(' | ')
}, SEL)

export const fval = w => w.page.inputValue('#accFind').catch(() => null)
export const zoom = w => w.page.evaluate(() => ({ scale: visualViewport ? +visualViewport.scale.toFixed(3) : null, sw: document.documentElement.scrollWidth, iw: innerWidth, sy: Math.round(scrollY) }))
export const filterWords = w => w.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.replace(/\s+/g, ' ').trim() + (b.classList.contains('on') ? ' (lit)' : ' (unlit)') : null })

/* the search typed as a person types it: tap the box, select what is there and type over it */
export async function typeFind(w, s) {
  const l = loc(w, '#accFind')
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.tap(); await sleep(150)
  const cur = await fval(w)
  if (cur) { await w.page.keyboard.press('Meta+A').catch(() => {}); await w.page.keyboard.press('Control+A').catch(() => {}); await w.page.keyboard.press('Backspace'); await sleep(150) }
  if ((await fval(w))) { for (let i = 0; i < 40 && (await fval(w)); i++) await w.page.keyboard.press('Backspace') }
  if (s) await w.page.keyboard.type(s, { delay: 35 })
  await sleep(500)
}
/* a letter added at the end (cursor to the end first) */
export async function addLetters(w, s) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('End').catch(() => {}); await w.page.keyboard.type(s, { delay: 35 }); await sleep(450) }
export async function delLetters(w, n) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('End').catch(() => {}); for (let i = 0; i < n; i++) await w.page.keyboard.press('Backspace'); await sleep(450) }
/* clear by deleting the letters */
export async function clearDel(w) { await typeFind(w, '') }
/* clear by the box's own ✕ (WebKit's search cancel mark, at the box's right end) — a finger at that point */
export async function clearX(w, name = null) {
  const l = loc(w, '#accFind'); await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox()
  const x = b.x + b.width - 12, y = b.y + b.height / 2
  await w.page.touchscreen.tap(x, y); await sleep(40)
  let pics = []
  if (name) pics.push(await shot(w, name + '-tap', clipTop(w, b)))
  await sleep(500)
  const v = await fval(w)
  return { cleared: !v, left: v, pics, at: [Math.round(x), Math.round(y)] }
}
const clipTop = (w, b) => ({ x: 0, y: Math.max(0, b.y - 8), w: 402, h: 300 })

/* picture of the Users page from the top row down to the last thing drawn (cropped; css scale) */
export async function shotU(w, name, { hi = false, top = true, extra = 0 } = {}) {
  if (top) { await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(250) }
  const r = await w.page.evaluate(() => {
    const shown = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
    const t = document.querySelector('#accTop')
    const all = [...document.querySelectorAll('#accTop, #accAddBlock, #accWaitHead, #admWaiting, hr.adm-sep, #accNoMatch, .od-head, #accShowing, [data-testid="acc-groups"], #accArchived, [data-testid="acc-folds"]')].filter(shown)
    if (!t || !all.length) return null
    const top = t.getBoundingClientRect().top
    const bot = Math.max(...all.map(e => e.getBoundingClientRect().bottom))
    return { top: Math.round(top), bot: Math.round(bot) }
  })
  w.hi = hi
  const vp = w.page.viewportSize()
  const clip = r ? { x: 0, y: Math.max(0, r.top - 50), w: vp.width - 16, h: Math.min(vp.height, r.bot + 12 + extra) - Math.max(0, r.top - 50) } : null
  const f = await shot(w, name, clip)
  w.hi = false
  return f
}
/* a phone press with its two pictures (D1281): within ~100ms of the lift, and settled; both cropped to the users page */
export async function pressU(w, t, name, settle = 700) {
  const l = loc(w, t)
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.tap({ timeout: 8000 })
  await sleep(40)
  const vp = w.page.viewportSize()
  const a = await shot(w, name + '-tap', { x: 0, y: 0, w: vp.width - 16, h: vp.height - 16 })
  await sleep(settle)
  const b = await shot(w, name, { x: 0, y: 0, w: vp.width - 16, h: vp.height - 16 })
  return [a, b]
}
export const boxes = (w, sels) => w.page.evaluate(sels => Object.fromEntries(sels.map(s => {
  const e = [...document.querySelectorAll(s)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  if (!e) return [s, null]; const r = e.getBoundingClientRect(); return [s, { x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) }]
})), sels)
export const TOPROW = ['#accFind', '#accFilter', '#accAddOpen']
export async function filterOpen(w) { if (!(await w.page.locator('#accFilterPanel:visible').count())) await tap(w, '#accFilter', 500) }
export async function filterClose(w) { if (await w.page.locator('#accFilterPanel:visible').count()) await tap(w, '#accFilter', 500) }
export async function tick(w, key) { await filterOpen(w); await tap(w, `#accFilterPanel [data-ftick="${key}"]`, 400) }
export async function setTicks(w, keys) { await filterOpen(w); for (const k of keys) await tap(w, `#accFilterPanel [data-ftick="${k}"]`, 350); await filterClose(w) }
export async function clearAllTicks(w) { await filterOpen(w); await tap(w, '#accFilterClear', 400); await filterClose(w) }
export const chips = w => w.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick]')].map(c => c.dataset.ftick + (c.getAttribute('aria-pressed') === 'true' ? '*' : '')))
export const pidByName = (w, cs) => w.page.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r ? r.dataset.person : null }, cs)
export const archRowSel = pid => `#accArchList .acc-row[data-person="${pid}"] .acc-tap`
export const reqSel = cs => `#admWaiting .acc-row.req`
export const shownCount = (w, s) => w.page.evaluate(s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).length, s)
export { noteNow }

/* a check: PASS when ok, else FAIL; prints what it saw (every assertion prints its observed value) */
import { row } from './p-lib.mjs'
export const ck = (id, ok, saw, pics = []) => row(id, ok ? 'PASS' : 'FAIL', saw, pics)
export const rec = (id, saw, pics = []) => row(id, 'RECORD', saw, pics)
/* a date picked in the app's own calendar (DateBox): opens the box, taps a day `back` days before the one shown
   (or the nearest enabled one), returns { before, after } of the box's value */
export async function pickDate(w, boxSel, back = 3, name = null) {
  const before = await w.page.evaluate(s => document.querySelector(s)?.dataset.value ?? null, boxSel)
  await tap(w, boxSel, 600)
  const pics = []
  if (name) pics.push(await shot(w, name))
  const iso = await w.page.evaluate(([before, back]) => {
    const days = [...document.querySelectorAll('.dcal-card [data-iso]')].filter(b => !b.disabled && b.getBoundingClientRect().width > 1)
    const want = new Date((before || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z'); want.setUTCDate(want.getUTCDate() - back)
    const w0 = want.toISOString().slice(0, 10)
    const hit = days.find(b => b.dataset.iso === w0) || days.find(b => b.dataset.iso !== before)
    return hit ? hit.dataset.iso : null
  }, [before, back])
  if (iso) await tap(w, `.dcal-card [data-iso="${iso}"]`, 600)
  if (await w.page.locator('.dcal-card:visible').count()) { await w.page.keyboard.press('Escape'); await sleep(400) }
  const after = await w.page.evaluate(s => document.querySelector(s)?.dataset.value ?? null, boxSel)
  return { before, picked: iso, after, pics }
}
export const active = w => w.page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName + '.' + (a.className || '')).toString().slice(0, 60) : null })
