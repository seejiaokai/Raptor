// d-help v1 - Admin -> Users helpers for U3's walk (walker D). Selectors read off the running page by d-probe.mjs.
import * as L from './rd-lib.mjs'
import { resolve } from 'node:path'
export const WORLD = resolve(L.TMP, process.env.WORLDFILE || 'state-world.json')
const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* a fresh browser world from the saved world, signed in as `who` */
export async function fresh(who, opt = {}) {
  const s = await L.mk({ state: WORLD, ...opt })
  if (who) await L.signIn(s, who)
  return s
}
export async function users(s, num) {
  if (num && (await L.barSq(s)) !== String(num)) await L.pick(s, num)
  await L.adminCat(s, 'Users')
}
export const foldBtn = (s, num) => s.page.locator('[data-testid="acc-folds"] [data-fold]').filter({ hasText: new RegExp(`^[▸▾] ${num} ·`) }).first()
export async function pressFold(s, num, ms = 450) { const b = foldBtn(s, num); await b.scrollIntoViewIfNeeded(); await b.click(); await s.page.waitForTimeout(ms) }
export const foldWrap = (s, num) => s.page.locator('[data-testid="acc-folds"] .od-arch').filter({ has: s.page.locator('[data-fold]', { hasText: new RegExp(`^[▸▾] ${num} ·`) }) }).first()
export const rowIn = (s, num, cs) => foldWrap(s, num).locator('.acc-row').filter({ has: s.page.locator('.acc-name', { hasText: new RegExp(`^${esc(cs)}`) }) }).first()
export const ownRow = (s, cs) => s.page.locator('[data-testid="acc-groups"] .acc-row').filter({ has: s.page.locator('.acc-name', { hasText: new RegExp(`^${esc(cs)}`) }) }).first()
export async function tap(s, rowL, ms = 500) { const t = rowL.locator('.acc-tap').first(); await t.scrollIntoViewIfNeeded(); await t.click(); await s.page.waitForTimeout(ms) }
export async function pickLine(s, num, v, ms = 300) {
  const b = s.page.locator(`[data-testid="acc-sq"] [aria-label="Access to ${num}"] button[data-line="${v}"]`).first()
  await b.scrollIntoViewIfNeeded(); await b.click(); await s.page.waitForTimeout(ms)
}
export async function find(s, q, ms = 500) { const f = L.vis(s, '#accFind').first(); await f.fill(q); await s.page.waitForTimeout(ms) }
/* clear the search with its own ✕ (the search box's cancel button, drawn at the box's right end) */
export async function clearX(s, ms = 500) {
  const f = L.vis(s, '#accFind').first(); await f.scrollIntoViewIfNeeded()
  const b = await f.boundingBox()
  const btn = await s.page.evaluate(() => { const i = document.querySelector('#accFind'); return getComputedStyle(i, '::-webkit-search-cancel-button').width })
  await s.page.mouse.click(b.x + b.width - 14, b.y + b.height / 2)
  await s.page.waitForTimeout(ms)
  return { cancelW: btn, val: await f.inputValue() }
}
export async function clearKeys(s, ms = 500) {
  const f = L.vis(s, '#accFind').first(); await f.click()
  await s.page.keyboard.press('End')
  const n = (await f.inputValue()).length
  for (let i = 0; i < n; i++) await s.page.keyboard.press('Backspace')
  await s.page.waitForTimeout(ms)
}
/* the open editor(s): who, short or whole, the lines and the picked, the buttons, the words */
export const ed = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  return [...document.querySelectorAll('#page-admin .acc-edit')].filter(shown).map(e => {
    const lines = [...e.querySelectorAll('[aria-label^="Access to"]')].map(g => ({ u: g.getAttribute('aria-label').replace('Access to ', ''), picked: [...g.querySelectorAll('button')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null, btns: [...g.querySelectorAll('button')].map(b => b.dataset.line + (b.disabled || b.getAttribute('aria-disabled') === 'true' ? '(off)' : '')) }))
    const ids = [...e.querySelectorAll('button[id], input[id], select[id]')].filter(shown).map(b => b.id + (b.disabled ? '(off)' : ''))
    const where = e.closest('[data-testid="acc-folds"]') ? 'fold ' + (e.closest('.acc-list')?.dataset.unit || '') : e.closest('#accArchList') ? 'archived' : 'people'
    const notes = [...e.querySelectorAll('p, .adm-note, .od-why, [role="note"], .acc-why')].filter(shown).map(t).filter(Boolean)
    const r = e.getBoundingClientRect()
    return { pid: e.dataset.editing, short: e.dataset.short === '1', unsaved: e.dataset.unsaved === 'true', where, lines, ids, editOn: t(e.querySelector('#accEdEditOn')) || null, notes: [...new Set(notes)], box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }
  })
})
/* the passing note as drawn now */
export const note = s => s.page.evaluate(() => {
  const out = []
  for (const t of document.querySelectorAll('#toastEl, .toast, [role="status"], [role="alert"], .blocked-note, #pickNote, .sqm-note')) {
    const c = getComputedStyle(t), r = t.getBoundingClientRect()
    if (c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05 && r.height > 1) { const x = t.textContent.replace(/\s+/g, ' ').trim(); if (x) out.push(x) }
  }
  return [...new Set(out)]
})
export const ring = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const els = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(shown)
  return els.map(e => { const nm = e.querySelector('.acc-name')?.getBoundingClientRect(); const r = e.getBoundingClientRect(); const anim = e.getAnimations().map(a => `${a.animationName} ${Math.round(a.currentTime)}ms ${a.playState}`); return { pid: e.dataset.person, where: e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people', box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], nameLeft: nm ? Math.round(nm.left) : null, ringToName: nm ? Math.round(nm.left - r.left) : null, shadow: getComputedStyle(e).boxShadow.slice(0, 80), anim, inView: r.top >= 60 && r.bottom <= innerHeight } })
})
export const filterNow = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const b = document.querySelector('#accFilter'), p = document.querySelector('#accFilterPanel')
  const groups = p && shown(p) ? [...p.querySelectorAll('[data-fgroup]')].map(g => ({ g: g.getAttribute('aria-label'), ticks: [...g.querySelectorAll('[data-ftick]')].map(x => x.textContent.trim() + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')) })) : null
  const panelText = p && shown(p) ? p.textContent.replace(/\s+/g, ' ').trim() : null
  const sh = document.querySelector('#accShowing')
  return { btn: b ? b.textContent.replace(/\s+/g, ' ').trim() : null, on: b ? b.classList.contains('on') : null, btnBg: b ? getComputedStyle(b).backgroundColor : null, open: !!(p && shown(p)), groups, panelText, showing: sh && shown(sh) ? sh.textContent.replace(/\s+/g, ' ').trim() : null, btnBox: b ? (r => [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)])(b.getBoundingClientRect()) : null, findBox: (r => r && [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)])(document.querySelector('#accFind')?.getBoundingClientRect()) }
})
export async function tick(s, label, ms = 350) { await openFilter(s); const b = s.page.locator('#accFilterPanel [data-ftick]').filter({ hasText: new RegExp(`^(✓ )?${esc(label)}$`) }).first(); await b.click(); await s.page.waitForTimeout(ms) }
export async function openFilter(s) { if (!(await filterNow(s)).open) { await s.page.locator('#accFilter').click(); await s.page.waitForTimeout(350) } }
export async function closeFilterBtn(s) { if ((await filterNow(s)).open) { await s.page.locator('#accFilter').click(); await s.page.waitForTimeout(350) } }
export async function outside(s, ms = 350) { await s.page.mouse.click(300, 700); await s.page.waitForTimeout(ms) }
export const peopleN = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin h4.adm-sub')].map(h => h.textContent.trim()).find(x => /^People/.test(x)) || null)
/* scroll the page so an element sits in view and picture the area from y0 to y1 around it */
export async function picFolds(s, name) {
  const l = s.page.locator('[data-testid="acc-folds"]').first()
  await l.scrollIntoViewIfNeeded().catch(() => {}); await s.page.waitForTimeout(200)
  const r = await l.boundingBox(); if (!r) return L.shot(s, name)
  const top = Math.max(60, r.y - 200)
  return L.shot(s, name, { x: r.x - 10, y: top, w: Math.min(900, r.width + 20), h: Math.min(864 - top, r.y + r.height - top + 10) })
}
export async function picEd(s, name, extra = 40) {
  const l = s.page.locator('#page-admin .acc-edit').filter({ visible: true }).first()
  if (!(await l.count())) return L.shot(s, name)
  await l.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(200)
  const r = await l.boundingBox()
  return L.shot(s, name, { x: r.x - 20, y: r.y - extra - 30, w: r.width + 40, h: r.height + extra + 60 })
}
/* the panel area at the top of the Users card */
export async function picTop(s, name, h = 320) {
  await s.page.evaluate(() => window.scrollTo(0, 0)); await s.page.waitForTimeout(200)
  const b = await s.page.locator('#accTop').boundingBox()
  return L.shot(s, name, { x: b.x - 20, y: Math.max(0, b.y - 50), w: b.width + 40, h })
}
/* the squadron number's flash at the top left: an observer installed before the press records every animation that
   starts on the bar's number (its name and its iteration count), then the moment it is read */
export async function flashArm(s) {
  await s.page.evaluate(() => {
    window.__fl = []
    const seen = new Set()
    const tick = () => {
      for (const a of document.getAnimations()) {
        const t = a.effect?.target; if (!t || seen.has(a)) continue
        if (!t.closest?.('.topbar, header, #sqnMenuBtn')) continue
        seen.add(a); const tm = a.effect.getComputedTiming()
        window.__fl.push({ on: (t.id || '') + '.' + String(t.className).slice(0, 40), name: a.animationName || a.id || '?', iters: tm.iterations, dur: Math.round(tm.duration), text: t.textContent.trim().slice(0, 12) })
      }
      if (window.__flOn) requestAnimationFrame(tick)
    }
    window.__flOn = true; requestAnimationFrame(tick)
  })
}
export async function flashRead(s) { return s.page.evaluate(() => { window.__flOn = false; return window.__fl || [] }) }
export function verdict(ok) { return ok === null ? 'RECORD' : ok ? 'PASS' : 'FAIL' }
export async function run(id, who, fn, opt = {}) {
  if (!L.want(id)) return
  let s
  try {
    s = await fresh(who, opt)
    const r = await fn(s)
    L.row(id, r.v || verdict(r.ok), r.saw + (s.errs.length ? ' | ERRS ' + JSON.stringify(s.errs) : ''), r.pics || [])
  } catch (e) {
    L.row(id, 'NOT WALKED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300) + (s ? ' | SO FAR ' + (s.saw || []).join(' || ') + ' | ERRS ' + JSON.stringify(s.errs) : ''), s?.pics || [])
    if (s) await s.page.screenshot({ path: `${L.TMP}/${id}-error.png` }).catch(() => {})
  } finally { if (s) await s.ctx.close().catch(() => {}) }
}
