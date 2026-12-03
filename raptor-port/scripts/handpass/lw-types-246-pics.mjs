// Chat 246 (4 Dec 26): pictures of the app AS BUILT for the new-leave-types talk — every place today's eight leave kinds
// show on the Leave War (the bid window's leave buttons and its ⋯, the Balances page's columns) and the Inputs page's
// Type list, each place marked with a numbered dashed box. Nothing is changed in the app; the marks are drawn over it.
// Run from raptor-port/ against a built bundle on PORT (default 4180):  node scripts/handpass/lw-types-246-pics.mjs
// Pictures: docs/mock/2026-12-04-leave-types/img/ (d-* desktop 1536x864, p-* iPhone-size 402x874), 2x for sharpness.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, '../../docs/mock/2026-12-04-leave-types/img')
const BASE = `http://localhost:${process.env.PORT || 4180}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const T = id => `[data-testid="${id}"]`

async function world(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)) })
  await page.goto(BASE + '/?fresh=1')
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
/* a numbered dashed yellow box drawn over the element(s), as the drawings of record mark a place */
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 5, y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.max(...r.map(b => b.right)) + 5, y2 = Math.max(...r.map(b => b.bottom)) + 5
    const d = document.createElement('div')
    d.className = 'm246'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm246'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m246').forEach(e => e.remove()))
const shot = (w, name) => w.page.screenshot({ path: path.join(OUT, `${w.pre}-${name}.png`) })
async function tap(w, sel) {
  const l = w.page.locator(sel).first()
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) await l.tap(); else await l.click()
  await w.page.waitForTimeout(500)
}
async function cell(w, p, d) {
  const l = w.page.locator(T(`cell-${p}-${d}`)).first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await w.page.waitForTimeout(300)
  const b = await l.boundingBox()
  if (w.phone) await w.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  else await w.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await w.page.waitForTimeout(700)
}

for (const phone of [false, true]) {
  const w = await world(phone)
  // 1. The Leave War's bid window on a free day: the eight leave buttons (1) and the ⋯ (2)
  await w.page.evaluate(() => window.go('leavewar'))
  await w.page.waitForSelector(T('row-stiff'), { state: 'attached' })
  await w.page.waitForTimeout(800)
  await cell(w, 'stiff', '2026-12-09')
  const LEAVES = ['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'EL', 'CL'].map(k => T('bid-' + k))
  await mark(w, LEAVES, '1')
  const more = await w.page.locator('[data-testid="bid-picker"] [data-testid*="more"], [data-testid="bid-picker"] button:has-text("⋯")').count()
  await mark(w, ['[data-testid="bid-picker"] [data-testid*="more"]'], '2')
  await shot(w, '01-bid-window-leave-buttons')
  await unmark(w)
  console.log(w.pre, 'bid window: more button found', more)
  // 2. The ⋯ opened: Attach, Other, Post out, Post in
  try {
    await tap(w, '[data-testid="bid-picker"] [data-testid*="more"]')
    await shot(w, '02-bid-window-more-open')
  } catch (e) { console.log(w.pre, 'no ⋯ press:', String(e).slice(0, 120)) }
  await w.page.keyboard.press('Escape'); await w.page.waitForTimeout(300)
  await w.page.keyboard.press('Escape'); await w.page.waitForTimeout(300)
  // 3. The Balances page: a column per kind of leave (LVE, CCL, FCL, PL, EL, CL, OIL)
  try {
    await tap(w, T('lw-tab-balances'))
    await w.page.waitForSelector(T('balances-page'))
    await w.page.waitForTimeout(800)
    // mark the heading of each kind's column: LVE's group (1) and the other leave (2), found by their own words
    await w.page.evaluate(() => {
      const leaf = [...document.querySelectorAll('[data-testid="balances-page"] *')].filter(e => !e.children.length)
      leaf.forEach(e => { const t = e.textContent.trim(); if (t === 'LVE') e.classList.add('h246a'); if (['OTHER LEAVE', 'CCL', 'FCL', 'PL', 'EL', 'CL', 'OIL'].includes(t)) e.classList.add('h246b') })
    })
    await mark(w, ['.h246a'], '1')
    await mark(w, ['.h246b'], '2')
    await shot(w, '03-balances-columns')
    await unmark(w)
  } catch (e) { console.log(w.pre, 'no Balances:', String(e).slice(0, 120)) }
  if (w.errs.length) console.log(w.pre, 'errors:', w.errs.join(' | '))
  await w.ctx.close()
}
await browser.close()
console.log('done ->', OUT)
