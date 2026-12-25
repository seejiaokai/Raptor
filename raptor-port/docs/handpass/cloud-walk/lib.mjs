// Shared by the steps of this walk: sign in, fingers, readers, a results log. Clock Mon 13 July 2026 09:00 +08:00.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const pw = createRequire(process.cwd() + '/package.json')('playwright')
export const PORT = process.env.PORT_ || '4610'
// the demo admin, read from the browser tests' own sign-in, never written here
const APP = fs.readFileSync(path.join(process.cwd(), 'e2e/app.ts'), 'utf8')
const ACC = ['luser', 'lpass'].map(b => APP.split(`'#${b}', who === 'a' ? '`)[1].split("'")[0])
export const TAG = process.env.TAG || ''
export const WK = { now: '13/07/2026', next: '20/07/2026' }
fs.mkdirSync(path.join(here, 'pics'), { recursive: true })
export async function open({ w = 402, h = 874, phone = w < 600, engine = "chrome", state = null } = {}) {
  const b = engine === 'webkit'
    ? await pw.webkit.launch({ executablePath: process.env.WK_EXE })
    : await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--overscroll-history-navigation=0'] })
  const ctx = await b.newContext({ baseURL: `http://localhost:${PORT}`, viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, timezoneId: "Etc/GMT-8", ...(state ? { storageState: state } : {}) })
  const p = await ctx.newPage()
  p.errs = []; p.on('pageerror', e => p.errs.push(String(e)))
  await p.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') })
  await signin(p)
  const cdp = engine === 'webkit' ? null : await ctx.newCDPSession(p)
  return { b, ctx, p, cdp, phone, engine }
}
export async function signin(p) {
  // replace, not goto: with no page behind it in the history the browser's own swipe-back has nowhere to go
  if (p.url() === 'about:blank') await p.evaluate(u => location.replace(u), `http://localhost:${PORT}/`).catch(() => {}); else await p.reload()
  await p.waitForSelector('#luser')
  await p.fill('#luser', ACC[0]); await p.fill('#lpass', ACC[1])
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached' }); await p.waitForTimeout(400)
  await goEdit(p)
}
export async function goEdit(p) {
  await p.evaluate(() => window.go('editsched')); await p.waitForSelector('#eWeek .day[data-day="6"]', { state: 'attached' }); await p.waitForTimeout(400)
}
export const week = p => p.evaluate(() => window.CURWEEK)
export async function park(p, day) {
  await p.evaluate(d => {
    const w = document.getElementById('eWeek'), ds = w.querySelectorAll('.day:not(.peek)')
    w.style.scrollBehavior = 'auto'
    w.scrollLeft = d >= ds.length - 1 && !w.querySelector('.day.peek') ? w.scrollWidth : ds[d].offsetLeft - ds[0].offsetLeft
    w.style.scrollBehavior = ''
  }, day)
  await p.waitForTimeout(350)
}
export async function finger(p, cdp, pts, stepMs = 16, rest = 90) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1], id: 1 }] })
  for (const [x, y] of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] }); await p.waitForTimeout(stepMs) }
  if (rest) await p.waitForTimeout(rest)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
export const line = (x0, dx, n = 10, y = 700) => Array.from({ length: n + 1 }, (_, i) => [x0 + dx * i / n, y])
export async function settled(p, from) {
  await p.waitForFunction(w => window.CURWEEK !== w, from, { timeout: 3000 }).catch(() => {})
  await p.waitForFunction(() => ![...document.body.children].some(c => c.style.position === 'fixed' && c.classList.contains('week')), undefined, { timeout: 3000 }).catch(() => {})
  await p.waitForTimeout(250)
}
// one real swipe across the week's edge: 'next' from Sunday, 'prev' from Monday
export async function swipe(c, dir, y = 700) {
  const from = await week(c.p)
  await finger(c.p, c.cdp, dir === 'next' ? line(322, -220, 10, y) : line(80, 220, 10, y))
  await settled(c.p, from)
  return week(c.p)
}
export const box = (p, sel, day) => p.locator(`#eWeek .day[data-day="${day}"]:not(.peek) ${sel}`).first()
const plain = s => s == null ? null : s.replace(/\u00a0/g, ' ').trim()
export const seen = async (p, sel, day) => plain(await box(p, sel, day).evaluate(e => e.value ?? e.innerText, undefined, { timeout: 1500 }).catch(() => null))
export const saved = (p, key) => p.evaluate(k => { const v = window.txtGet(k); return v == null ? null : String(v) }, key)
export const held = p => p.evaluate(() => { const a = document.activeElement; return a && a !== document.body ? (a.dataset.txt || a.dataset.itline || a.dataset.bfld || a.id || a.tagName) : '' })
export async function type(c, loc, words) {
  if (c.phone) { await loc.scrollIntoViewIfNeeded(); await c.p.waitForTimeout(100); await loc.tap() } else await loc.click()
  await c.p.waitForTimeout(120)
  await c.p.keyboard.press('ControlOrMeta+A')
  if (words === '') await c.p.keyboard.press('Delete'); else await c.p.keyboard.type(words)
}
export const pic = async (p, name) => { const f = `${TAG}${name}.png`; await p.screenshot({ path: path.join(here, 'pics', f) }); return f }
export function say(id, ok, note, pictures = '') {
  const l = `${TAG}${id} ${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${note} ${pictures}`.trim()
  console.log(l); fs.appendFileSync(path.join(here, 'steps.txt'), l + '\n')
}
