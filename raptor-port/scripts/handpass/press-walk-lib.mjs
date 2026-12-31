// press-walk-lib (chat 648, 29 Dec 26): the driver of the double tap's walks, for his PC and for a cloud machine. Run from raptor-port:
//   PW_NEW=<a built dist> PW_OLD=<the older one> [PW_CHROME=/usr/bin/google-chrome] node --import=file://<raptor-port>/scripts/pc-browser.mjs <your script>
// The build is served INSIDE the browser (no port, no server). End every script with: await done(browser, code)
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const require = createRequire(path.join(process.cwd(), 'x.js'))
const pw = require('@playwright/test')
const late = await import('./walk-late.mjs')
export const BUILDS = { new: process.env.PW_NEW, main: process.env.PW_OLD }
const ORIGIN = 'http://localhost:5999'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }
export const wait = ms => new Promise(r => setTimeout(r, ms))

/* HIS iPHONE'S NAMES (measured 29 Dec 26): each touch a number of its own, below zero; its click the same number, calling itself a mouse's and STAMPED
   WHEN THE PAGE HEARS IT, not with its lift (left with Chromium's stamp, the older build passed what it fails on his phone: 0 of 3, then 3 of 3). Put on
   Chromium's own events, on the window, before any listener of the app; a capture asked for by that number is given the browser's own.
   'iphone-real': also no click of a press made within 0.75 s and 24 px of the lift before it, as on his phone, 6 of 6; 'iphone': that click is sent */
function iphoneNames(real) {
  const to = new Map(), back = new Map(), none = new Set()
  let next = -1280703345, last = null
  const put = (e, id, kind) => { Object.defineProperty(e, 'pointerId', { value: id }); if (kind) Object.defineProperty(e, 'pointerType', { value: kind }) }
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerover', 'pointerout', 'gotpointercapture', 'lostpointercapture', 'click']) window.addEventListener(t, e => {
    if (e.pointerType !== 'touch') return
    const id = e.pointerId
    if (t === 'pointerdown' || !to.has(id)) { to.set(id, next); back.set(next, id); next += 2 }
    if (t === 'pointerdown' && real && last && e.timeStamp - last.t < 750 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 24) none.add(id)
    if (t === 'pointerup') last = { t: e.timeStamp, x: e.clientX, y: e.clientY }
    if (t === 'click' && none.has(id)) { e.stopImmediatePropagation(); e.preventDefault(); return }
    put(e, to.get(id), t === 'click' ? 'mouse' : '')
    if (t === 'click') Object.defineProperty(e, 'timeStamp', { value: performance.now() })
  }, true)
  for (const m of ['setPointerCapture', 'releasePointerCapture', 'hasPointerCapture']) { const was = Element.prototype[m]; Element.prototype[m] = function (id) { return was.call(this, back.get(id) ?? id) } }
}

/** open({build:'new'|'main', engine:'chromium'|'webkit', size:'phone'|'side'|'desk'|{width,height}, who:'ad'|'us', slow:1, counters:false, at:'2026-12-28T10:00:00'})
 *  names:'iphone' or 'iphone-real' (Chromium, a touch screen): every touch and its click named as his iPhone names them, before the app hears them (`iphoneNames`).
 *  bars:true (Chromium): a PC's scroll bars, drawn and taking their room; the test browser hides them unless asked.
 *  → {browser, ctx, page, errs}; the Leave War is up unless war:false. `at` sets the clock and leaves it running. */
export async function open(o = {}) {
  const { build = 'new', engine = 'chromium', size = 'phone', who = 'ad', slow = 1, counters = false, war = true, at = null, scale = null, names = '', bars = false } = o
  const dist = BUILDS[build]
  if (!dist) throw Error('name the build: PW_NEW, PW_OLD')
  const box = typeof size === 'object' ? size : size === 'desk' ? { width: 1536, height: 864 } : size === 'side' ? { width: 874, height: 402 } : { width: 402, height: 874 }
  const phone = size === 'phone' || size === 'side' || size.touch
  const browser = await pw[engine].launch({ headless: true, ...(bars ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {}), ...(engine === 'chromium' && process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {}) })
  const base = phone ? { ...pw.devices[engine === 'webkit' ? 'iPhone 13' : 'Pixel 7'] } : {}
  delete base.defaultBrowserType
  const ctx = await browser.newContext({ ...base, timezoneId: 'Etc/GMT-8', viewport: { width: box.width, height: box.height }, screen: { width: box.width, height: box.height }, deviceScaleFactor: scale ?? (phone ? 2 : 1.25) })
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url())
    if (u.origin !== ORIGIN) return r.abort()
    let f = path.join(dist, decodeURIComponent(u.pathname))
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html')
    return r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' })
  })
  const page = await ctx.newPage(), errs = []
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)) })
  if (at) { await page.clock.install({ time: new Date(at) }); await page.clock.resume() }
  if (!counters) await page.addInitScript(() => { window.__lwNoDemoCounters = true })
  if (names) { if (engine !== 'chromium' || !phone) throw Error('his iPhone\'s names: Chromium with a touch screen'); await page.addInitScript(iphoneNames, names === 'iphone-real') }
  await page.goto(ORIGIN + '/')
  await login(page, who)
  if (war) await toWar(page)
  if (slow > 1) { if (engine !== 'chromium') throw Error('only Chromium can be slowed'); await slowed(page, slow) }
  return { browser, ctx, page, errs, phone, engine, box }
}
export async function login(page, who = 'ad') {
  await page.waitForSelector('#luser')
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
}
/** to a page as he goes: the name in the top bar, or ☰ then the name */
export async function toPage(page, name) {
  const top = page.locator(`#topnav [data-page="${name}"]`).filter({ visible: true }).first()
  if (await top.count()) await top.click()
  else { await page.locator('#burger').click(); await page.locator(`#drawer [data-page="${name}"]`).click() }
}
export async function toWar(page) {
  await toPage(page, 'leavewar')
  await page.waitForSelector('[data-testid="row-slipway"]', { state: 'attached', timeout: 60000 })
  await wait(1200)
}
export async function slowed(page, rate) { const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate }); return c }
/** press a month button by its label: 'FEB' */
export const month = (page, label) => page.getByTestId('month-' + label).click()
export const tab = (page, id) => page.getByTestId('lw-tab-' + id).click()

/* THE RECORDER: one look at every painted frame and one at every change of the grid's cells, from watch() to look().
   Each look: t (ms), shown, first (first day clear of the pinned names), days (drawn days in view), drawn, lit (the lit month), sl (sideways place), win (open windows) */
export const watch = page => page.evaluate(() => {
  const w = window
  w.__gwOff?.()
  const box = () => document.querySelector('#page-leavewar .mx-wrap')
  const look = why => {
    const wrap = box(), t = Math.round(performance.now())
    if (!wrap) return { t, why, shown: false, days: 0, first: '', drawn: '', lit: '', sl: 0 }
    const r0 = wrap.getBoundingClientRect(), heads = [...wrap.querySelectorAll('.mxhead th[data-testid^="head-"]')]
    const edge = r0.left + (wrap.querySelector('.who')?.getBoundingClientRect().width ?? 0) + (wrap.querySelector('.bal')?.getBoundingClientRect().width ?? 0)
    const right = Math.min(innerWidth, r0.right)
    const inView = heads.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > edge + 2 && r.left < right })
    const lit = document.querySelector('#page-leavewar [data-testid^="month-"].on, #page-leavewar [data-testid^="month-"][aria-current], #page-leavewar [data-testid^="month-"][aria-pressed="true"]')
    return { t, why, shown: r0.width > 0, days: inView.length, first: inView[0]?.dataset.testid.slice(5) ?? '', drawn: heads.length ? heads[0].dataset.testid.slice(5, 12) + '..' + heads[heads.length - 1].dataset.testid.slice(5, 12) : '', lit: lit?.dataset.testid.slice(6) ?? '', sl: Math.round(wrap.scrollLeft) }
  }
  const seen = w.__gw = []
  let on = true
  const f = () => { if (on) { seen.push(look('frame')); requestAnimationFrame(f) } }
  requestAnimationFrame(f)
  const mo = new MutationObserver(() => { if (on) seen.push(look('cells')) })
  mo.observe(document.querySelector('#page-leavewar') ?? document.body, { childList: true, subtree: true })
  w.__gwOff = () => { on = false; mo.disconnect() }
})
export const looks = page => page.evaluate(() => { window.__gwOff?.(); return window.__gw ?? [] })
/** judge(looks, '2026-10'): from the first look that shows the target month, which looks lost it (none in view, or another month first) */
export function judge(seen, want) {
  const shown = seen.filter(l => l.shown), at = shown.findIndex(l => l.first.startsWith(want))
  const before = at < 0 ? shown : shown.slice(0, at), after = at < 0 ? [] : shown.slice(at)
  const lost = after.filter(l => !l.first.startsWith(want))
  const end = shown[shown.length - 1]
  return { looks: seen.length, showed: at >= 0, blankBefore: before.filter(l => !l.days).length, lost: lost.length, lostMs: lost.length ? lost[lost.length - 1].t - lost[0].t : 0, what: lost[0] ? `${lost[0].drawn} drawn, first in view ${lost[0].first || 'none'}` : '', end: end ? `${end.first} lit ${end.lit}` : '' }
}

/* A FINGER, in the browser's own time (Chromium only): tap(page, x, y) and twice(page, x, y, {gap, dx, dy, hold}); gap = lift to lift, ms */
export async function tap(page, x, y, hold = 50) {
  const c = await page.context().newCDPSession(page)
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(hold)
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach()
}
export async function twice(page, x, y, { gap = 200, dx = 0, dy = 0, hold = 50 } = {}) {
  await page.evaluate(() => { window.__lifts = []; const f = e => window.__lifts.push({ made: Math.round(e.timeStamp), heard: Math.round(performance.now()) }); window.__liftOff?.(); window.addEventListener('pointerup', f, true); window.__liftOff = () => window.removeEventListener('pointerup', f, true)
    window.__clicks = []; const g = e => window.__clicks.push({ at: Math.round(performance.now()), on: (e.target.closest?.('[data-testid]')?.dataset.testid ?? e.target.className ?? e.target.tagName).toString().slice(0, 60) }); window.__clickOff?.(); window.addEventListener('click', g, true); window.__clickOff = () => window.removeEventListener('click', g, true) })
  const c = await page.context().newCDPSession(page), t0 = Date.now()
  const send = async (type, ms, p) => { await wait(Math.max(0, t0 + ms - Date.now())); await c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [p] : [], timestamp: (t0 + ms) / 1000 }) }
  await Promise.all([send('touchStart', 0, { x, y }), send('touchEnd', hold, null), send('touchStart', gap + hold - 50, { x: x + dx, y: y + dy }), send('touchEnd', gap + hold, null)])
  await c.detach()
  await page.waitForFunction(() => window.__lifts.length >= 2, null, { timeout: 30000 })
  return page.evaluate(() => ({ lifts: window.__lifts, clicks: window.__clicks }))
}
/** the middle of a control, on screen */
export async function mid(page, sel) {
  const l = page.locator(sel).filter({ visible: true }).first()
  await l.scrollIntoViewIfNeeded()
  const b = await l.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, ...{ w: b.width, h: b.height } }
}
/** what stands at a point: the nearest named thing */
export const under = (page, x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('[data-testid]')?.getAttribute('data-testid') ?? e.className ?? e.tagName).toString().slice(0, 80) : '' }, [x, y])
/** every Leave War window open now, by its class and its first words */
export const windows = page => page.evaluate(() => [...document.querySelectorAll('.bidsheet, .evpeek, .lwday, .flypad, .umlist, .mv-banner, .appr-slim, .dayswin, .askcard, [role="dialog"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }).map(e => `${(e.dataset.testid ?? '')} .${e.className.toString().split(' ').join('.')}: ${e.innerText.replace(/[\r\n]+/g, ' ').slice(0, 70)}`))
let n = 0
export async function shot(page, dir, name) { fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, `${String(++n).padStart(3, '0')}-${name}.png`); await page.screenshot({ path: f }); return f }
export async function done(browser, code = 0) { await browser?.close().catch(() => {}); await late.finishWalk(code) }

/** A SLOW PHONE AT THE MOMENT IT MATTERS: the page is held busy `ms` as it hears the first press (at: 'down'), or as soon as the first
 *  press's click has been answered (at: 'click'). Armed once; it touches nothing of the app. Await it before the gesture. */
export const busyOnce = (page, ms, at = 'down') => page.evaluate(([ms, at]) => {
  const spin = () => { const u = performance.now() + ms; while (performance.now() < u) { /* busy */ } }
  if (at === 'down') window.addEventListener('pointerdown', spin, { capture: true, once: true })
  else window.addEventListener('click', () => { queueMicrotask(spin) }, { capture: true, once: true })
}, [ms, at])

/** What the page heard, in order: presses, lifts, cancels and clicks, each with its time made and heard, its finger and what it met.
 *  `await trace(page)` before the gesture, `await heard(page)` after it. */
export const trace = page => page.evaluate(() => {
  window.__pt?.off(); const l = []
  const name = t => (t?.closest?.('[data-testid]')?.dataset.testid ?? t?.className ?? t?.tagName ?? '?').toString().slice(0, 60)
  const f = e => l.push({ t: e.type.replace('pointer', ''), id: e.pointerId, kind: e.pointerType, made: Math.round(e.timeStamp), heard: Math.round(performance.now()), on: name(e.target) })
  const ts = ['pointerdown', 'pointerup', 'pointercancel', 'click']
  ts.forEach(t => window.addEventListener(t, f, true))
  window.__pt = { l, off: () => ts.forEach(t => window.removeEventListener(t, f, true)) }
})
export const heard = page => page.evaluate(() => window.__pt?.l ?? [])
