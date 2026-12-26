// k-lib v2 - the kit for the cards of 5 Dec 26 (cards 85 on, an Opus 5.5 helper of chat 248). COPIED from
// docs/mock/2026-12-03-msq-s2-u6-cards2/k-lib.mjs (untouched there). Changed here: the frozen build of e5d20732a
// (D:/wt/u6c-dist-e5d20732a, bundle index-CaNw4K0Q.js - the code as it now stands), served inside the browser at
// http://localhost:4797; the worlds the walk used (.tmp/n244-f/worlds: world, jump142, cards); raw captures and logs to
// the scratchpad (K_TMP), only the pictures the page uses written beside this file. Its own notes follow.
// k-lib v1 - the kit for U6's cards 75 on (3 Dec 26, an Opus 5.5 helper of chat 235). Built from walker E's
// scripts/handpass/n235/e/e-lib.mjs (the frozen build served inside the browser, the world laid by layWorld, Playwright's
// clock as the day's stand-in) and round 1's c-lib.mjs (the squadron pick, the Admin sections, the rows) - both untouched.
// The frozen build D:/wt/u6-dist-04d3d97a1 (U6's tip, fix round 3 in), bundle index-BiAznLCM.js, served at
// http://localhost:4797 (checked free; nothing binds it - serveDist answers inside the browser). The worlds:
// D:/wt/u6-worlds-c0e4c9cf6/{world,jump142,cards}.json (the walk's, staged by presses on the walked build).
// Sizes: `desk` his PC - Chromium STARTED at 2.5 (his 125% at twice the size: the same layout, sharper pictures), window
// 1536x730, nothing emulated; `phone` his iPhone - WebKit 402x874 x3, touch; `se200` the smallest iPhone zoomed to 200%.
// Every set-up is a press in the app; a look not built is drawn over the running page by script, never written into src.
import { mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { serveDist, layWorld, LAUNCH, chromium, webkit } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../..')
export const DIST = process.env.K_DIST || 'D:/wt/u6c-dist-e5d20732a'
export const BUNDLE = process.env.K_BUNDLE || 'index-CaNw4K0Q.js'
export const ORIGIN = 'http://localhost:4797'
export const OUT = HERE
export const TMP = process.env.K_TMP || 'C:/Users/User/AppData/Local/Temp/claude/s/099075792924/scratchpad/show/raw/k'; mkdirSync(TMP, { recursive: true })
export const WORLDS = resolve(ROOT, '.tmp/n244-f/worlds')
const LOG = resolve(TMP, process.env.K_LOG || 'log.txt')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export function say(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const fact = (name, o) => writeFileSync(resolve(TMP, name + '.txt'), JSON.stringify(o, null, 1))
say('k-lib v2', new Date().toISOString(), DIST, BUNDLE)
const WORLD = n => JSON.parse(readFileSync(resolve(WORLDS, n + '.json'), 'utf8'))

const browsers = {}
export async function closeAll() { for (const k of Object.keys(browsers)) { await browsers[k].close().catch(() => {}); delete browsers[k] } }
const SIZES = { phone: [402, 874, 3], se200: [188, 334, 4] }
export async function open(worldName, { size = 'desk', clock = null } = {}) {
  const desk = size === 'desk'
  if (!browsers[desk ? 'c' : 'w']) browsers[desk ? 'c' : 'w'] = desk
    ? await chromium.launch({ ...LAUNCH, args: ['--force-device-scale-factor=2.5', '--window-size=1536,730'] })
    : await webkit.launch()
  const b = browsers[desk ? 'c' : 'w'], sz = SIZES[size]
  const ctx = await b.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB',
    ...(desk ? { viewport: null } : { viewport: { width: sz[0], height: sz[1] }, deviceScaleFactor: sz[2], isMobile: true, hasTouch: true }) })
  if (clock) { await ctx.clock.install({ time: clock }); say('  clock installed at', String(clock)) }
  await serveDist(ctx, ORIGIN, DIST)
  if (worldName) say('  laid', typeof worldName === 'string' ? worldName : 'a saved world', await layWorld(ctx, typeof worldName === 'string' ? WORLD(worldName) : worldName, ORIGIN), 'keys')
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null, phone: !desk, size }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + '/')
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  say('  opened', typeof worldName === 'string' ? worldName : 'a saved world', size, await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]))
  return s
}
export async function done(s) { await s.ctx.close().catch(() => {}) }
/* the day's stand-in: the clock moved with the page open, then the app told the page is seen again (walker E's way) */
export async function moveDay(s, iso) {
  await s.ctx.clock.setSystemTime(new Date(iso)); await s.ctx.clock.runFor(70000)
  await s.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) })
  await s.ctx.clock.runFor(5000); await sleep(900)
  say('  day moved to', iso, await s.page.evaluate(() => new Date().toString()))
}

export const PASS = { ad: 'a', ad2: 'a2', us: 'us', ad9: 'a9', us9: 'us9', mako: 'x' }
export const CS = { ad: 'Saber', us: 'Ranger', ad2: 'Hunter', ad9: 'Kestrel', us9: 'Osprey', mako: 'Mako' }
const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export { vis }
/* a press like a person's: the part measured, pressed at its middle (a finger on the phone) */
export async function press(s, t, ms = 600) {
  const l = typeof t === 'string' ? vis(s, t).first() : t
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox()
  if (!b) throw new Error('press: nothing to press ' + t)
  if (s.phone) await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  else await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(ms)
}
/* a press where it stands, never scrolled to first (pinned parts, jumps) */
export async function pressHere(s, sel, ms = 600) {
  const b = await vis(s, sel).first().boundingBox()
  if (!b) throw new Error('pressHere: nothing at ' + sel)
  if (s.phone) await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  else await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(ms)
}
export async function signIn(s, u) {
  const p = s.page
  await p.waitForSelector('#luser:visible', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', PASS[u] ?? 'x')
  await press(s, '#loginForm button[type=submit]', 0)
  await p.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin, #accessWaiting'), null, { timeout: 20000 }).catch(() => say('  sign-in: app not ready?'))
  await sleep(1000); s.who = u; say('  signed in', u, CS[u] || '')
}
export async function signOut(s) {
  const p = s.page
  if (s.phone && !(await vis(s, '#drawerLogout').count()) && await vis(s, '#burger').count()) await press(s, '#burger', 600)
  for (const sel of ['#logout', '#drawerLogout', '#logoutBtn']) if (await vis(s, sel).count()) { await press(s, sel, 0); await p.waitForSelector('#luser:visible', { timeout: 20000 }); await sleep(600); s.who = null; return }
  throw new Error('no sign-out control')
}
export async function as(s, u) { if (s.who) await signOut(s); await signIn(s, u) }
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export async function go(s, name) {
  if (s.phone) { if (!(await vis(s, '#drawerNav').count())) await press(s, '#burger', 700); await press(s, `#drawerNav a[data-page="${name}"]`, 1200) }
  else await press(s, `#topnav a[data-page="${name}"]`, 1200)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  go: never reached', name))
}
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') await go(s, 'admin')
  if (await vis(s, '.adm-back').count()) await press(s, '.adm-back', 600)
  await press(s, s.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 1000)
}
export const users = s => adminCat(s, 'Users')
/* the squadron pick: the top bar's button on a desktop; the menu's squadron rows on a phone */
export async function pick(s, num) {
  const p = s.page
  if (await vis(s, '#sqnMenuBtn').count()) await press(s, '#sqnMenuBtn', 500)
  else { if (!(await vis(s, '#drawerNav').count())) await press(s, '#burger', 700); if (await vis(s, '#drawerSqnBtn').count() && !(await vis(s, '#drawerSqnList').count())) await press(s, '#drawerSqnBtn', 500) }
  const row = vis(s, '.sqm-row').filter({ has: p.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  if (!(await row.count())) { say('  pick: no row for', num); return false }
  await press(s, row, 1400)
  say('  picked', num); return true
}
export const foldUnit = (s, num) => s.page.evaluate(num => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + num + '\\b').test(b.textContent.trim())); return b ? b.dataset.fold : null }, String(num))
export const lit = s => s.page.evaluate(() => [...document.querySelectorAll('.adm-jump, .od-jump')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + (b.classList.contains('on') ? '*' : '') + (b.classList.contains('off') ? '(grey)' : '')))
export const noteNow = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); return c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' ? '' : t.textContent.replace(/\s+/g, ' ').trim() }).catch(() => '')
/* at rest: the scroll unchanged over ten frames */
export const rest = s => s.page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 15000 }).catch(() => {})
export const boxOf = (s, sel) => s.page.evaluate(sel => {
  const e = typeof sel === 'string' ? [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 }) : null
  if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
}, sel)

/* THE PICTURE'S MARK - a teal dashed ring (and an optional short label) drawn over the page at a box, never the app's own */
export async function ring(s, box, label = null, where = 'below') {
  await s.page.evaluate(([b, label, where]) => {
    const r = document.createElement('div'); r.className = 'k-mark'
    Object.assign(r.style, { position: 'fixed', left: (b.x - 4) + 'px', top: (b.y - 4) + 'px', width: (b.w + 8) + 'px', height: (b.h + 8) + 'px', border: '2px dashed #14B8A6', borderRadius: '8px', zIndex: 2147483646, pointerEvents: 'none' })
    document.body.appendChild(r)
    if (label) {
      const t = document.createElement('div'); t.className = 'k-mark'; t.textContent = label
      Object.assign(t.style, { position: 'fixed', left: (b.x - 4) + 'px', zIndex: 2147483647, pointerEvents: 'none', background: '#14B8A6', color: '#04211d', font: '600 12px/1.25 Arial, sans-serif', padding: '3px 7px', borderRadius: '5px', whiteSpace: 'nowrap' })
      if (where === 'above') t.style.top = (b.y - 28) + 'px'; else if (where === 'right') { t.style.left = (b.x + b.w + 10) + 'px'; t.style.top = (b.y + b.h / 2 - 10) + 'px' } else t.style.top = (b.y + b.h + 8) + 'px'
      document.body.appendChild(t)
    }
  }, [box, label, where])
}
export const unmark = s => s.page.evaluate(() => document.querySelectorAll('.k-mark').forEach(e => e.remove()))
/* a picture cut to a box (viewport coordinates), with room round it */
export async function shot(s, name, clip = null, pad = 10) {
  const opt = { path: resolve(OUT, name + '.png'), scale: 'device' }
  if (clip) {
    const vw = await s.page.evaluate(() => [innerWidth, innerHeight])
    const x = Math.max(0, clip.x - pad), y = Math.max(0, clip.y - pad)
    opt.clip = { x, y, width: Math.min(vw[0], clip.x + clip.w + pad) - x, height: Math.min(vw[1], clip.y + clip.h + pad) - y }
  }
  /* the mouse off the page's parts first (a hover look would show in the picture) */
  if (!s.phone) { await s.page.mouse.move(2, 400); await sleep(250) }
  await s.page.screenshot(opt)
  say('  picture', name + '.png')
  return name + '.png'
}
/* the Leave War's posting sheet, as c-stage2 presses it: the man's cell of today, More, Post out, the outcome, the date */
const TT = id => `[data-testid="${id}"]`
export async function pickDate(s, boxSel, iso) {
  await press(s, boxSel, 600)
  for (let i = 0; i < 14; i++) {
    const d = vis(s, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await press(s, d.first(), 600); return true }
    const nx = vis(s, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await press(s, nx.first(), 350)
  }
  say('  pickDate: no day', iso); return false
}
export async function postOut(s, cs, outcome, iso, todayIso) {
  const P = s.page
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await press(s, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${todayIso}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await press(s, TT('month-DEC'), 1200)
  if (!(await vis(s, cell).count())) return { ok: false, why: 'no cell' }
  await press(s, cell, 800)
  await press(s, TT('bid-more'), 500)
  await press(s, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(s, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await press(s, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(s, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await s.page.screenshot({ path: resolve(TMP, `post-${cs}-sheet.png`) })
  await press(s, TT('po-confirm'), 900)
  const note = await noteNow(s)
  if (await vis(s, TT('bid-cancel')).count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, d0, d1, ok: d1 === iso, line, note }
  say('  posted', JSON.stringify(r))
  return r
}
export const sgToday = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
export const heads = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin h4.adm-sub, #page-admin [data-fold]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
