// Cloud walk 598 (a page left in the middle of a zoom): shared helpers. Run from raptor-port/.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'; import { secretFor } from './demo.mjs'
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright')
const HERE = path.dirname(fileURLToPath(import.meta.url))
export const PICS = path.join(HERE, 'pics')
export const NEW = 'http://localhost:4610/', OLD = 'http://localhost:4611/'
export const BASE = process.env.WALK_BASE === 'old' ? OLD : NEW
export const TAG = process.env.WALK_BASE === 'old' ? 'before-' : ''
export const sleep = ms => new Promise(r => setTimeout(r, ms))
const LOG = process.env.WALK_LOG
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); if (LOG) fs.appendFileSync(LOG, s + '\n') }
let browser
export async function open({ base = BASE, w = 1536, h = 864, phone = false, who = 'ad' } = {}) {
  browser ||= await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const ctx = await browser.newContext({ baseURL: base, viewport: { width: w, height: h }, timezoneId: 'Etc/GMT-8', ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) })
  /* the clock: Monday 13 July 2026 09:00 at UTC+08:00, running on from there; timers untouched */
  await ctx.addInitScript(() => {
    const R = Date, off = R.UTC(2026, 6, 13, 1, 0, 0) - R.now()
    class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off) } static now() { return R.now() + off } }
    window.Date = D
  })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', e => errs.push('pageerror ' + e)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await ctx.addInitScript(() => {
    window.__press = []
    addEventListener('click', e => window.__press.push({ on: (e.target.closest('[data-page],[data-testid],button')?.textContent || '').trim().slice(0, 20), pending: !!document.querySelector('.lw-pinching'), oilStretch: [...document.querySelectorAll('[data-testid="oil-sheet"] *')].some(t => /scale/.test(t.style.transform || '')) }), true)
  })
  await page.goto('/'); await signIn(page, who)
  const cdp = await ctx.newCDPSession(page)
  return { ctx, page, errs, cdp, phone, base }
}
export async function signIn(page, who = 'ad') {
  await page.waitForSelector('#luser')
  await page.fill('#luser', who); await page.fill('#lpass', secretFor(who))
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(600)
}
export async function done() { await browser?.close() }
export const vis = (page, sel) => page.locator(sel).filter({ visible: true }).first()
/** a person's way to a page: the top bar, or the menu on a phone */
export async function nav(o, p) {
  if (o.phone) { await vis(o.page, '#burger').tap(); await sleep(300); await vis(o.page, `#drawer [data-page="${p}"]`).tap() }
  else await vis(o.page, `#topnav [data-page="${p}"]`).click()
  await o.page.waitForFunction(p => window.CURPAGE === p, p)
}
export async function whole(page) {  // every month drawn
  await page.waitForFunction(() => { const t = document.querySelector('.mx-wrap > table.mx'); return t && t.querySelector('.mxhead th.day[data-d]') }, null, { timeout: 20000 })
  await page.waitForFunction(() => !document.querySelector('.mx-wrap > table.mx .mxhead th.lwph'), null, { timeout: 15000 }).catch(() => {})
  await sleep(500)
}
export async function toGrid(o, y, mon) {
  await nav(o, 'leavewar'); if (!o.phone) await whole(o.page); else await sleep(1800)
  await place(o, y, mon)
}
export async function place(o, y, mon) {
  if (mon) { await o.page.evaluate(m => document.querySelector(`[data-testid="month-${m}"]`).click(), mon); await sleep(1500) }
  if (y != null) { await o.page.evaluate(y => window.scrollTo(0, y), y); await sleep(500) }
}
/** where one day and one name stand on screen */
export const grid = page => page.evaluate(() => {
  const t = document.querySelector('.mx-wrap > table.mx'); if (!t) return null
  const mid = innerWidth / 2
  const d = [...t.querySelectorAll('.mxhead th.day[data-d]')].find(h => h.getBoundingClientRect().right > mid)
  const rows = [...t.querySelectorAll('tbody tr')].filter(r => r.querySelector('[data-testid^="cell-"]'))
  const r = rows.find(r => r.getBoundingClientRect().top > innerHeight / 2)
  const name = r && r.querySelector('[data-testid^="cell-"]').dataset.testid.split('-')[1]
  const lit = [...document.querySelectorAll('[data-testid^="month-"]')].filter(b => /\b(on|cur|active|sel|here)\b/.test(b.className) || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-current')).map(b => b.dataset.testid.slice(6))
  return { zoom: +(+getComputedStyle(t).zoom).toFixed(3), y: Math.round(scrollY), day: d?.dataset.d.slice(5), dayX: d && Math.round(d.getBoundingClientRect().left), row: name, rowY: r && Math.round(r.getBoundingClientRect().top), lit: [...new Set(lit)].join(), stretched: !!t.style.transform || !!document.querySelector('.lw-pinching') }
})
export const sameGrid = (a, b, tol = 2) => !!a && !!b && Math.abs(a.zoom - b.zoom) < 0.002 && a.day === b.day && Math.abs(a.dayX - b.dayX) <= tol && a.row === b.row && Math.abs(a.rowY - b.rowY) <= tol && !a.stretched
/** a real Ctrl+scroll at x,y (the mouse resting there), n notches */
export async function notch(page, x, y, dy, n = 1) {
  await page.mouse.move(x, y); await page.keyboard.down('Control')
  for (let i = 0; i < n; i++) await page.mouse.wheel(0, dy)
  await page.keyboard.up('Control')
}
/** record, every frame for 1.6 s: [ms, page up, page scroll, zoom unfinished, grid stretched] */
export const record = page => page.evaluate(() => {
  window.__press = []; window.__tr = []; const t0 = performance.now()
  const f = () => { const t = document.querySelector('.mx-wrap > table.mx'); window.__tr.push([Math.round(performance.now() - t0), window.CURPAGE, Math.round(scrollY), document.querySelector('.lw-pinching') ? 1 : 0, t && t.style.transform ? 1 : 0]); if (performance.now() - t0 < 1600) requestAnimationFrame(f) }
  requestAnimationFrame(f)
})
/** the notch, then a real mouse click on `sel` inside the 0.18 s; returns what the page itself saw at the press */
export async function notchThen(o, dy, sel, { x, y, n = 1 } = {}) {
  const { page } = o, vp = page.viewportSize(); x ??= vp.width / 2 + 60; y ??= vp.height * 0.65
  const b = await vis(page, sel).boundingBox()
  await record(page)
  await notch(page, x, y, dy, n)
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  return (await page.evaluate(() => window.__press))[0] || null
}
/** the frames after the press: every scroll place the page gone to showed */
export const trace = async (page, to) => { await sleep(1600); return page.evaluate(to => { const f = window.__tr.filter(r => r[1] === to); return { frames: f.length, ys: [...new Set(f.map(r => r[2]))].slice(0, 12), stretchedFrames: f.filter(r => r[3] || r[4]).length } }, to) }
export async function pic(o, name, clip) { await o.page.screenshot({ path: path.join(PICS, TAG + name + '.jpg'), type: 'jpeg', quality: 72, scale: 'css', ...(clip ? { clip } : {}) }); return TAG + name }
let pass = 0, fail = 0
export function check(id, ok, note) { ok ? pass++ : fail++; say(`${ok ? 'PASS' : 'FAIL'} ${TAG}${id} | ${typeof note === 'string' ? note : JSON.stringify(note)}`); return ok }
export const tally = () => say(`-- ${pass} pass, ${fail} fail --`)
/* fingers */
export const touch = (cdp, type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x: Math.round(x), y: Math.round(y), id: i + 1 })) })
export async function pinchHold(cdp, cx, cy, d0, d1, { steps = 10, drift = 0 } = {}) {
  const at = i => { const d = d0 + (d1 - d0) * i / steps, y = cy + drift * i / steps; return [[cx - d / 2, y], [cx + d / 2, y]] }
  await touch(cdp, 'touchStart', [at(0)[0]]); await sleep(30); await touch(cdp, 'touchStart', at(0)); await sleep(30)
  for (let i = 1; i <= steps; i++) { await touch(cdp, 'touchMove', at(i)); await sleep(16) }
  return at(steps)
}
export const lift = cdp => touch(cdp, 'touchEnd', [])
