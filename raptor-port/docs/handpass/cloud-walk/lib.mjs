import { createRequire } from 'node:module'
import fs from 'node:fs'
import { AsyncLocalStorage } from 'node:async_hooks'
const pw = createRequire(process.cwd() + '/package.json')('playwright')
export const URL0 = process.env.WALK_URL || 'http://localhost:4610/'
const TAG = process.env.WALK_URL ? 'before-' : ''
const HERE = new URL('.', import.meta.url).pathname
fs.mkdirSync(HERE + 'pics', { recursive: true })
/* the app's clock: Monday 13 July 2026 09:00 at UTC+08:00, running on */
const off = Date.parse((process.env.WALK_DAY || '2026-07-13') + 'T09:00:00+08:00') - Date.now()
/* steps run side by side in one process: each keeps its own name, picture count and log */
const als = new AsyncLocalStorage()
const cx = () => als.getStore()
export function say(s) { cx().out.push(s) }
export function check(ok, what, seen) { say(`${ok ? 'PASS' : 'FAIL'} [${cx().step}] ${what} | saw: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}`); return ok }
export async function open({ size = 'phone', engine = 'chrome' } = {}) {
  const b = engine === 'webkit' ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const ctx = await b.newContext({ timezoneId: 'Etc/GMT-8', locale: 'en-GB', ...(size === 'phone' ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true } : { viewport: { width: 1500, height: 900 } }) })
  await ctx.addInitScript(o => { const D = Date; const S = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + o) } static now() { return D.now() + o } }; globalThis.Date = S }, off)
  const page = await ctx.newPage()
  const errs = []
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 200)))
  const cdp = engine === 'chrome' ? await ctx.newCDPSession(page) : null
  const w = { b, ctx, page, cdp, errs, size, engine }
  cx().wins.push(w)
  return w
}
/* the demo accounts, read from the repository's own test helper, never printed */
const src = fs.readFileSync('e2e/app.ts', 'utf8')
const U = src.match(/'#luser', who === 'a' \? '(\w+)' : '(\w+)'/), P = src.match(/'#lpass', who === 'a' \? '(\w+)' : '(\w+)'/)
export async function login(w, who = 'admin') {
  const { page } = w, i = who === 'admin' ? 1 : 2
  await page.waitForSelector('#luser')
  await page.fill('#luser', U[i]); await page.fill('#lpass', P[i])
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
}
export const vis = (page, s) => page.locator(s).filter({ visible: true }).first()
export const press = (w, l) => w.size === 'phone' ? l.tap({ timeout: 5000 }) : l.click({ timeout: 5000 })
export async function nav(w, to) {
  const { page, size } = w
  if (size === 'phone') { await vis(page, '#burger').tap(); await page.waitForTimeout(350); await page.locator(`#drawer [data-page="${to}"]`).tap() } else await page.locator(`#topnav [data-page="${to}"]`).click()
  await page.waitForTimeout(500)
}
export async function start(o = {}) {
  const w = await open(o)
  await w.page.goto(URL0); await login(w, o.who)
  if (o.page !== 'viewsched') await nav(w, 'editsched')
  return w
}
export const week = p => p.evaluate(() => window.CURWEEK)
export async function pic(w, name) { const c = cx(); c.n++; const f = `${c.step}-${String(c.n).padStart(2, '0')}-${name}.png`; await w.page.screenshot({ path: HERE + 'pics/' + f }); say('  pic ' + f); return f }
export async function finger(w, pts, stepMs = 16, rest = 90) {
  const c = w.cdp, [x0, y0] = pts[0]
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] })
  for (const [x, y] of pts.slice(1)) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id: 1 }] }); if (stepMs) await w.page.waitForTimeout(stepMs) }
  if (rest) await w.page.waitForTimeout(rest)
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
export const ln = (x0, dx, y = 700, k = 10) => Array.from({ length: k + 1 }, (_, i) => [x0 + dx * i / k, y])
export async function settled(w) {
  await w.page.waitForFunction(() => ![...document.body.children].some(c => c.style.position === 'fixed' && c.classList.contains('week')), undefined, { timeout: 4000 }).catch(() => say('  (glide copies still up)'))
  await w.page.evaluate(async () => {
    const at = () => Math.round((document.querySelector('#eWeek')?.scrollLeft || 0) + (document.querySelector('#vWeek')?.scrollLeft || 0))
    let l = NaN, s = 0
    for (let i = 0; i < 180 && s < 6; i++) { await new Promise(r => requestAnimationFrame(r)); const x = at(); s = x === l ? s + 1 : 0; l = x }
  })
  await w.page.waitForTimeout(250)
}
/* a height where a bare part of the day card lies: no box, button, puck or sideways-scrolling block */
export async function bareY(w, x) {
  return w.page.evaluate(x => {
    const ok = []
    for (let y = 230; y < innerHeight - 70; y += 6) {
      const e = document.elementFromPoint(x, y)
      if (!e || !e.closest('.day')) continue
      if (e.closest('.go,[contenteditable],input,textarea,button,select,a,[data-fill],[data-person],.puck,[draggable=true]')) continue
      let s = e, inner = false
      while (s && !s.classList.contains('week')) { if (s.scrollWidth > s.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(s).overflowX)) inner = true; s = s.parentElement }
      if (!inner) ok.push(y)
    }
    return ok.length ? ok[Math.floor(ok.length / 2)] : null
  }, x)
}
async function swipe(w, dir, o) {
  const x = o.x ?? (dir > 0 ? 80 : 320), y = o.y ?? await bareY(w, x) ?? 700
  await finger(w, o.pts ?? ln(x, dir * (o.dx ?? 220), y, o.k ?? 10), o.ms ?? 16, o.rest ?? 90)
  if (!o.nowait) await settled(w)
  return y
}
export const back = (w, o = {}) => swipe(w, 1, o)
export const fwd = (w, o = {}) => swipe(w, -1, o)
export const shownDay = p => p.evaluate(() => {
  const W = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getBoundingClientRect().width)
  const c = W.getBoundingClientRect(), mid = c.left + c.width / 2
  const d = [...W.querySelectorAll('.day:not(.peek)')].find(d => { const r = d.getBoundingClientRect(); return r.left < mid && r.right > mid })
  return window.CURWEEK + ' day ' + (d && d.dataset.day)
})
/* a week by the calendar button, as a person does */
export async function toDate(w, iso) {
  const { page } = w, root = await page.evaluate(() => window.CURPAGE)
  await press(w, vis(page, `#page-${root} .wk-cal, #page-${root} .filt-cal`))
  const d = page.locator(`[data-testid="wcal-day-${iso}"]`).filter({ visible: true }).first()
  await d.waitFor({ timeout: 4000 }); await page.waitForTimeout(300)
  await press(w, d)
  await page.waitForTimeout(400); await settled(w)
}
export const itl = (d, wv, i) => `#eWeek [data-itline="${d}|${wv}|${i}"]`
export async function put(w, sel, text) {
  const l = vis(w.page, sel); await press(w, l); await w.page.waitForTimeout(150)
  await w.page.keyboard.press('Control+A')
  if (text === '') await w.page.keyboard.press('Backspace')
  else if (text != null) await w.page.keyboard.type(text)
}
export const held = p => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return ''; return a.dataset.itline != null ? 'it:' + a.dataset.itline : a.dataset.txt || a.dataset.bfld || a.dataset.ifld || a.id || a.tagName })
export const lines = (p, d = 0, wv = 0) => p.evaluate(([d, wv]) => [...document.querySelectorAll(`#eWeek [data-itline^="${d}|${wv}|"]`)].map(e => e.innerText.trim()), [d, wv])
export const bolds = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + ' b')].map(b => b.innerText), sel)
export const store = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k) } return o })
export async function reload(w, who) {
  await w.page.waitForTimeout(700); await w.page.reload(); await w.page.waitForTimeout(600)
  if (await w.page.locator('#luser').isVisible().catch(() => false)) await login(w, who)
  if (await w.page.evaluate(() => window.CURPAGE) !== 'editsched') await nav(w, 'editsched')
}
/* both Mondays' WAVE 1 lines, read on screen */
export async function both(w, tag = '') {
  const r = {}
  await toDate(w, '2026-07-13'); r.m13 = await lines(w.page); if (tag) await pic(w, tag + '-mon13')
  await toDate(w, '2026-07-20'); r.m20 = await lines(w.page); if (tag) await pic(w, tag + '-mon20')
  return r
}
export async function bothNow(w, tag, m13, m20) {
  const a = await both(w, tag)
  check(JSON.stringify(a) === JSON.stringify({ m13, m20 }), tag + ' both Mondays on screen', a)
}
/* read, reload, read again */
export async function bothReload(w, tag, m13, m20) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const a = await both(w, tag); check(same(a.m13, m13) && same(a.m20, m20), tag + ' both Mondays on screen', a)
  await reload(w)
  const c = await both(w, tag + '-reloaded'); check(same(c.m13, m13) && same(c.m20, m20), tag + ' both Mondays after a reload', c)
}
export async function history(w, tag) {
  const { page } = w
  await press(w, vis(page, '#histBtn')); await page.waitForTimeout(400)
  await press(w, vis(page, '.chgwin .win-tab:has-text("All changes")')); await page.waitForTimeout(400)
  if (tag) await pic(w, tag)
  const t = await page.evaluate(() => document.querySelector('.chgwin')?.innerText || '')
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  return t
}
export const run = (name, fn) => als.run({ step: TAG + name, n: 0, out: [], wins: [] }, async () => {
  if (process.env.ONLY && !process.env.ONLY.split(',').some(o => name === o || (o.endsWith('*') && name.startsWith(o.slice(0, -1))))) return
  const c = cx()
  say('\n== ' + c.step)
  try { await fn() } catch (e) { say('ERROR ' + name + ' ' + String(e.stack).split('\n').filter(l => !/node_modules|node:/.test(l)).slice(0, 8).join(' / ')); for (const w of c.wins) await pic(w, 'at-error').catch(() => {}) }
  for (const w of c.wins) await w.b.close().catch(() => {})
  console.log(c.out.join('\n'))
  fs.appendFileSync(HERE + 'steps.txt', c.out.join('\n') + '\n')
})
