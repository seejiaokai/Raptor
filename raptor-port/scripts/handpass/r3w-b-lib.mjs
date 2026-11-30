/* Round 3's sentences — walker B's driver (chat 214, 29 Nov 26). A copy of r3w-lib.mjs extended: sign in as anyone,
   sign out and in within the same tab (walk-scripts §3), read the toast, a phone tap pictured within ~100ms. */
import { mkdirSync, rmSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, webkit } from '@playwright/test'
import { serveFrozen, WALK_DIR } from './isr-serve.mjs'

export const BASE = 'http://localhost:4419'
export const OUT = process.env.R3W_OUT || ''
if (!WALK_DIR) throw new Error('WALK_DIR must name the frozen build folder')
if (!OUT) throw new Error('R3W_OUT must name this run\'s picture folder')

export const PHONE = { width: 390, height: 844 }
export const DESK = { width: 1440, height: 900 }
export const sleep = ms => new Promise(r => setTimeout(r, ms))

let n = 0
export function freshOut() { if (existsSync(OUT)) rmSync(OUT, { recursive: true }); mkdirSync(OUT, { recursive: true }) }

export async function open({ vp = DESK, engine = 'chromium', phone = false } = {}) {
  const B = engine === 'webkit' ? webkit : chromium
  const browser = await B.launch({ headless: true })
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: engine !== 'webkit' } : {}) })
  await serveFrozen(ctx, BASE)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  page.on('dialog', d => { errors.push('DIALOG ' + d.message()); d.dismiss().catch(() => {}) })
  await page.goto(BASE + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await page.waitForSelector('#luser')
  return { browser, ctx, page, errors }
}

export async function signIn(page, user, pass) {
  await page.waitForSelector('#luser')
  await page.evaluate(d => { const w = window; if (typeof w.lwSetMemberToday === 'function') w.lwSetMemberToday(d) }, '2000-01-01')
  await page.fill('#luser', user)
  await page.fill('#lpass', pass ?? (user === 'ad' ? 'a' : user === 'us' ? 'us' : 'x'))
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 15000 })
  await page.waitForTimeout(600)
  return page.evaluate(() => { const w = window; return { me: w.ME && (w.ME.cs || w.ME.id), page: w.CURPAGE } })
}

export async function signOut(page) {
  await closeAll(page)
  if (await page.locator('#logout').isVisible().catch(() => false)) await page.locator('#logout').click()
  else { await page.locator('#burger').click(); await page.waitForTimeout(400); await page.locator('#drawerLogout').click() }
  await page.waitForTimeout(500)
  if (!(await page.locator('#luser').isVisible().catch(() => false))) {
    const conf = page.getByRole('button', { name: /^(Logout|Sign out|Yes|Confirm|OK)/ })
    if (await conf.count()) { await conf.first().click(); await page.waitForTimeout(500) }
  }
  await page.waitForSelector('#luser', { timeout: 8000 })
}
export async function as(page, user, pass) { await signOut(page); return signIn(page, user, pass) }

export async function go(page, to) {
  await page.evaluate(p => window.go(p), to)
  await page.waitForFunction(p => window.CURPAGE === p, to)
  await page.waitForTimeout(450)
}

/* close every input window and day window by their ✕ */
export async function closeAll(page) {
  for (let i = 0; i < 8; i++) {
    const xs = page.locator('[data-testid="win-inputedit-x"], [data-testid="win-inputsday-x"], [data-testid="win-inputsset-x"]')
    let clicked = false
    for (const x of await xs.all()) { if (await x.isVisible().catch(() => false)) { await x.click({ force: true }).catch(() => {}); await page.waitForTimeout(300); clicked = true; break } }
    if (!clicked) break
  }
}

/* the toast's words while it shows (ui/toast.ts — #toastEl, made once, faded by its inline opacity) */
export async function toast(page) {
  return page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const o = parseFloat(getComputedStyle(t).opacity || '0'); return o > 0.05 ? (t.textContent || '').replace(/\s+/g, ' ').trim() : '' })
}
export async function waitToast(page, ms = 2500) {
  const t0 = Date.now(); let s = ''
  while (Date.now() - t0 < ms) { s = await toast(page); if (s) return s; await sleep(60) }
  return s
}
/* let a toast fade before the next refusal, so each read is that press's own */
export async function clearToast(page) {
  await page.evaluate(() => { const t = document.getElementById('toastEl'); if (t) { t.style.opacity = '0'; t.textContent = '' } })
}

/* a picture: the whole screen, or cut to a locator's box with a margin (D1273) */
export async function pic(page, name, loc = null, pad = 24) {
  n += 1
  const file = join(OUT, String(n).padStart(2, '0') + '-' + name + '.png')
  if (loc) {
    await loc.scrollIntoViewIfNeeded().catch(() => {})
    const b = await loc.boundingBox().catch(() => null)
    if (b) {
      const vp = page.viewportSize()
      const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
      await page.screenshot({ path: file, clip: { x, y, width: Math.max(10, Math.min(vp.width - x, b.width + 2 * pad)), height: Math.max(10, Math.min(vp.height - y, b.height + 2 * pad)) } })
      return file.split(/[\\/]/).pop()
    }
  }
  await page.screenshot({ path: file })
  return file.split(/[\\/]/).pop()
}
/* a phone tap: a picture within ~100ms of the lift, pointer left where it pressed, then the settled one (D1281) */
export async function tapPics(page, loc, name) {
  await loc.scrollIntoViewIfNeeded().catch(() => {})
  const b = await loc.boundingBox()
  if (!b) throw new Error('tap target has no box: ' + name)
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  await page.touchscreen.tap(x, y)
  const t0 = Date.now()
  const quick = await pic(page, name + '-tap')
  const dt = Date.now() - t0
  await page.waitForTimeout(700)
  const settled = await pic(page, name + '-settled')
  return { quick, settled, ms: dt }
}

const results = []
export function check(id, ok, note, pics = []) { results.push({ id, ok: !!ok, note, pics }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${note}${pics.length ? ' [' + pics.join(', ') + ']' : ''}`) }
export function record(id, note, pics = []) { results.push({ id, ok: null, note, pics }); console.log(`RECORD ${id} — ${note}${pics.length ? ' [' + pics.join(', ') + ']' : ''}`) }
export function nw(id, note, pics = []) { results.push({ id, ok: 'NW', note, pics }); console.log(`NOT WALKED ${id} — ${note}${pics.length ? ' [' + pics.join(', ') + ']' : ''}`) }
export function summary(errors = []) {
  const f = results.filter(r => r.ok === false).length, p = results.filter(r => r.ok === true).length
  console.log(`\n${p} PASS · ${f} FAIL · ${results.filter(r => r.ok === null).length} RECORD · ${results.filter(r => r.ok === 'NW').length} NOT WALKED`)
  console.log('errors', errors.length, JSON.stringify(errors.slice(0, 20)))
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ results, errors }, null, 1))
  return results
}
