/* Walker B's own small driver. Pictures go beside it, under pics/<step>/. */
import { createRequire } from 'node:module'
import { mkdirSync, appendFileSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('playwright')
const HERE = dirname(fileURLToPath(import.meta.url))
export const URL0 = process.env.WALK_URL || 'http://localhost:4610/'
export const LIVE = !URL0.includes('localhost')
let dir = '', n = 0, out = 'x'
export const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); appendFileSync(join(HERE, 'logs', out + '.txt'), s + '\n') }
export const begin = step => { out = step + (LIVE ? '-live' : ''); mkdirSync(join(HERE, 'logs'), { recursive: true }); rmSync(join(HERE, 'logs', out + '.txt'), { force: true }); dir = join(HERE, 'pics', step + (LIVE ? '-live' : '')); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); n = 0; log(`\n=== ${step} ${LIVE ? '(live app)' : ''} run ${new Date().toISOString()}`) }
export const pic = async (page, name) => { const f = `${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: join(dir, f) }); log('   pic', f); return f }
export const check = (ok, what, saw) => { log(ok ? '  PASS' : '  FAIL', what, '| saw:', saw === undefined ? '' : saw); return ok }
const b = []
export async function open({ phone = false, who = 'a', touch = phone, engine = 'chrome', w, h, page = 'editsched', tab = phone && engine === 'chrome' } = {}) {
  const br = engine === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  b.push(br)
  const ctx = await br.newContext({ viewport: { width: w || (phone ? 402 : 1440), height: h || (phone ? 874 : 900) }, isMobile: phone, hasTouch: touch, timezoneId: 'Etc/GMT-8', deviceScaleFactor: 1 })
  await ctx.clock.install({ time: new Date('2026-07-13T01:00:00Z') })
  let p = await ctx.newPage(); if (tab) { const [q] = await Promise.all([ctx.waitForEvent('page'), p.evaluate(u => { window.open(u) }, URL0)]); p = q }
  p.errs = []
  p.on('pageerror', e => p.errs.push('PAGEERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()) })
  if (tab) await p.waitForSelector('#luser'); else await p.goto(URL0); await login(p, who)
  p.cdp = engine === 'webkit' ? null : await ctx.newCDPSession(p)
  if (page) await go(p, page)
  return p
}
export async function closeAll() { for (const x of b.splice(0)) await x.close() }
export async function login(p, who = 'a') {
  await p.fill('#luser', who === 'a' ? 'ad' : 'us'); await p.fill('#lpass', who === 'a' ? 'a' : 'us')
  await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { state: 'attached' }); await p.waitForTimeout(500)
}
export const phoneOf = p => p.viewportSize().width <= 820
export async function go(p, name) {
  if (phoneOf(p)) { await p.click('#burger'); await p.waitForTimeout(350); await p.click(`#drawer [data-page="${name}"]`) }
  else await p.click(`#topnav [data-page="${name}"]`)
  await p.waitForTimeout(600)
}
export async function reload(p, page = 'editsched') {
  await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(900)
  if (await p.locator('#luser').isVisible().catch(() => false)) await login(p)
  if (page) await go(p, page)
}
/* the week shown, read off the screen: Monday's heading */
export const mon = p => p.evaluate(() => { const r = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length); return (r?.querySelector('.day[data-day="0"] .day-head')?.innerText || '').replace(/\s+/g, ' ').slice(0, 40) })
export const root = p => p.evaluate(() => [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length)?.id)
/* In-time lines of a day, as painted; bold parts between asterisks */
export const lines = (p, di = 0) => p.evaluate(d => { const r = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length); return [...r.querySelectorAll(`.day[data-day="${d}"] [data-itline]`)].map(e => { const c = e.cloneNode(true); c.querySelectorAll('b').forEach(x => x.replaceWith(`*${x.textContent}*`)); return e.dataset.itline + ' ' + (e.value ?? c.textContent) + (e === document.activeElement ? ' <caret>' : '') }) }, di)
export const caret = p => p.evaluate(() => { const a = document.activeElement; return a && a !== document.body ? (a.dataset?.itline || a.dataset?.txt || a.dataset?.bfld || a.id || a.tagName) + '=' + (a.value ?? a.textContent).slice(0, 60) : 'none' })
export const still = async p => { await p.waitForFunction(() => { const w = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length); if (!w) return true; const s = w.scrollLeft; const same = window.__sl === s; window.__sl = s; window.__sn = same ? (window.__sn || 0) + 1 : 0; return window.__sn > 10 && ![...document.body.children].some(c => c.style.position === 'fixed' && c.classList.contains('week')) }, undefined, { timeout: 6000, polling: 'raf' }).catch(() => log('   (never still)')); await p.waitForTimeout(150) }
/* a real finger */
export async function finger(p, pts, { step = 16, rest = 90, id = 1 } = {}) {
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1], id }] })
  for (const [x, y] of pts.slice(1)) { await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id }] }); await p.waitForTimeout(step) }
  if (rest) await p.waitForTimeout(rest)
  await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
export const across = (x0, dx, y, n = 10) => Array.from({ length: n + 1 }, (_, i) => [x0 + dx * i / n, y])
/* a height on bare day card: nothing there scrolls sideways itself, no control */
export const bareY = p => p.evaluate(() => {
  const wk = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length)
  const ok = y => [80, 200, 320].every(x => {
    let e = document.elementFromPoint(x, y)
    if (!e || !wk.contains(e) || e.closest('button,input,textarea,[contenteditable],[data-slot],[data-move],[data-txt],a,select')) return false
    for (; e && e !== wk; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return false
    return true })
  for (let y = 780; y > 150; y -= 4) if (ok(y) && ok(y - 4) && ok(y + 4)) return y
  return null })
export async function swipe(p, dir, o = {}) {
  const y = o.y ?? await bareY(p); if (y == null) { log('   (no bare place to swipe)'); return }
  const dx = o.dx ?? 230
  await finger(p, across(dir === 'back' ? 80 : 322, dir === 'back' ? dx : -dx, y, o.n ?? 10), o)
  if (!o.nowait) await still(p)
  return y
}
/* a week by the app's own calendar */
export async function toDate(p, iso) {
  const pg = (await root(p)) === 'eWeek' ? 'editsched' : 'viewsched'
  await p.locator(`#page-${pg} .wk-cal, #page-${pg} .filt-cal`).filter({ visible: true }).first().click(); await p.waitForTimeout(400)
  const day = p.locator(`[data-testid="wcal-day-${iso}"]`).filter({ visible: true }).first()
  for (let i = 0; i < 3 && !(await day.count()); i++) { const m = await p.locator('[data-testid="wcal"]').first().getAttribute('data-month'); await p.locator(`[data-testid="wcal-${m < iso.slice(0, 7) ? 'next' : 'prev'}"]`).first().click(); await p.waitForTimeout(400) }
  await day.click({ timeout: 8000 }); await p.waitForTimeout(500); await still(p)
}
export const at = (p, sel) => p.locator(sel).filter({ visible: true }).first()
export async function tapInto(p, sel) { const l = at(p, sel); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); if (phoneOf(p)) await l.tap(); else await l.click(); await p.waitForTimeout(350) }
export async function type(p, sel, words) {
  await tapInto(p, sel); await p.keyboard.press('Control+A')
  if (words === '') await p.keyboard.press('Delete'); else await p.keyboard.type(words)
  await p.waitForTimeout(150)
}
/* the clock, All changes, as painted */
export async function changes(p, name) {
  await at(p, '#histBtn').click(); await p.waitForTimeout(500)
  await p.locator('.chgwin .win-tab:has-text("All changes")').first().click(); await p.waitForTimeout(400)
  const t = (await p.locator('.chgwin').first().innerText()).replace(/\n+/g, ' / ')
  if (name) await pic(p, name)
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  return t
}
/* EVERYTHING PAINTED IN THE WEEK ON SCREEN, by its place: every typed box and In-time line, and each day's own words line by line */
export const snap = p => p.evaluate(() => {
  const r = [...document.querySelectorAll('#eWeek,#vWeek')].find(e => e.getClientRects().length), o = {}, seen = {}
  r.querySelectorAll('.day[data-day] [data-txt],.day[data-day] [data-itline],.day[data-day] [contenteditable]').forEach(e => { const k = e.dataset.txt || (e.dataset.itline && 'it ' + e.dataset.itline) || (e.dataset.inp ? 'input d' + e.closest('.day').dataset.day + '#' + (seen[e.dataset.inp.split('.')[0]] ??= Object.keys(seen).length) + '.' + e.dataset.inp.split('.')[1] : JSON.stringify({ ...e.dataset })); o[k] = (e.value ?? e.textContent).trim() })
  r.querySelectorAll('.day[data-day]').forEach(d => { const w = [...d.querySelectorAll('.satag')].map(x => x.textContent); o['day' + d.dataset.day + ' head'] = (d.querySelector('.day-head')?.innerText || '').split(' ').filter(Boolean).join(' ').split(String.fromCharCode(10)).join(' '); o['day' + d.dataset.day + ' standalone'] = w.join(); o['day' + d.dataset.day + ' signs'] = [...d.querySelectorAll('select[data-sign]')].map(s => s.selectedOptions[0]?.text).join() ; o['day' + d.dataset.day + ' red'] = [...d.querySelectorAll('.itnote,.itwarn,[class*="itn"]')].map(x => x.innerText).join(' | ') })
  return o })
export const diff = (a, b) => { const o = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) o.push(`${k}: ${a[k] === undefined ? '(none)' : '«' + a[k] + '»'} -> ${b[k] === undefined ? '(gone)' : '«' + b[k] + '»'}`); return o }
let BASE = null
export async function base() { const F = '/tmp/base' + (LIVE ? 'L' : '') + '.json'; if (!BASE && existsSync(F)) BASE = JSON.parse(readFileSync(F, 'utf8')); if (!BASE) { const p = await open({}); BASE = {}; for (const [k, d] of [['6', '2026-07-06'], ['13', '2026-07-13'], ['20', '2026-07-20'], ['27', '2026-07-27']]) { await toDate(p, d); BASE[k] = await snap(p) } writeFileSync(F, JSON.stringify(BASE)); await p.context().browser().close() } return BASE }
const ISO = { 6: '2026-07-06', 13: '2026-07-13', 20: '2026-07-20', 27: '2026-07-27' }
/* both weeks read on screen by the calendar, the changes list of each, then again after a reload */
export async function both(p, name, { weeks = ['20', '13'], reloadToo = true, hist = true } = {}) {
  const B = await base(), out = { h: {} }
  for (const w of weeks) { await toDate(p, ISO[w]); out[w] = diff(B[w], await snap(p)); log(`   week ${w}:`, out[w].length ? out[w] : 'nothing changed'); await pic(p, `${name}-wk${w}`); if (hist) { out.h[w] = histOf(await changes(p, `${name}-changes${w}`)); log(`   changes ${w}:`, out.h[w]) } }
  if (reloadToo) { await reload(p); out.r = {}; for (const w of weeks) { await toDate(p, ISO[w]); out.r[w] = diff(B[w], await snap(p)); log(`   after reload, week ${w}:`, JSON.stringify(out.r[w]) === JSON.stringify(out[w]) ? 'the same' : out.r[w]) } out.kept = weeks.every(w => JSON.stringify(out.r[w]) === JSON.stringify(out[w])) }
  return out }
export const histOf = t => { const i = t.indexOf('Who / '); return t.slice(i < 0 ? 0 : i + 6) }
export const itOnly = d => d.filter(x => x.startsWith('it '))
export const one = async (name, f, o = {}) => { log(`-- ${name}`); const p = await open({ phone: true, ...o }); try { await f(p) } catch (e) { log('  ERROR', String(e.message).slice(0, 500)); await pic(p, 'error').catch(() => {}) } const er = p.errs.filter(x => !/404|favicon/.test(x)); if (er.length) log('   console errors:', er); await p.context().browser().close() }
/* the week as it stands on screen the moment it is landed on, against how it always was */
export const land = async (p, w) => diff((await base())[w], await snap(p))
/* the four names chosen and the day published, on the board */
export async function publish(p, di = 0) {
  await p.locator(`#eWeek [data-sbday="${di}"]`).filter({ visible: true }).first().click(); await p.waitForTimeout(600)
  for (const r of ['cur', 'sked', 'plan', 'appr']) { const s = p.locator(`#schedBoard [data-sign="${r}"]`).filter({ visible: true }).first(); const v = await s.evaluate(e => [...e.options].map(o => o.value).filter(Boolean)); await s.selectOption(v[0]); await p.waitForTimeout(450); if (await p.locator('text=Answer OIL').first().isVisible().catch(() => false)) log('   (an OIL question)') }
  await p.locator(`#schedBoard [data-beak="${di}"], #schedBoard [data-alpub="${di}"]`).filter({ visible: true }).first().click(); await p.waitForTimeout(700)
  const v = await p.locator('#schedBoard .verchip').filter({ visible: true }).first().innerText().catch(() => 'none'); await p.locator('#sbDone').filter({ visible: true }).first().click(); await p.waitForTimeout(600); return v }
