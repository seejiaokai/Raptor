// Chat 251 (4 Dec 26): his question "Is there a place where the member can know what the app counts? Like which one
// excludes holiday and weekends which one doesnt" — pictures of where a member looks today, at iPhone size, as a member
// (Ranger, us/us): the Leave War's Legend (it names each kind's colour, nothing on how it counts) and the bid window's
// leave buttons (the figure left, never the rule). Nothing in the app is changed.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-counting-today.mjs      Pictures: img/cnt-p-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4180}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })

async function world(admin) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1')
  await page.waitForSelector('#luser')
  await page.fill('#luser', admin ? 'ad' : 'us'); await page.fill('#lpass', admin ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
  await page.waitForTimeout(900)
  return { ctx, page, errs }
}
async function mark(page, els, n) {
  await page.evaluate(({ els, n }) => {
    const r = els.map(s => document.querySelector(s)?.getBoundingClientRect()).filter(Boolean)
    if (!r.length) return
    const x = Math.min(...r.map(b => b.left)) - 4, y = Math.min(...r.map(b => b.top)) - 4
    const x2 = Math.max(...r.map(b => b.right)) + 4, y2 = Math.max(...r.map(b => b.bottom)) + 4
    const d = document.createElement('div')
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div'); b.textContent = n
    b.style.cssText = `position:fixed;left:${x2 - 12}px;top:${y + (y2 - y) / 2 - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
  }, { els, n })
}

/* 1. the Legend, its colour section marked: the kinds and their colours, nothing on how a day is counted */
if (process.env.ONLY !== 'bid') {
  const { ctx, page, errs } = await world()
  await page.getByRole('button', { name: 'Legend', exact: true }).first().tap()
  await page.waitForSelector('[data-testid="legend"]')
  await page.waitForTimeout(400)
  const box = await page.evaluate(() => {
    const l = document.querySelector('[data-testid="legend"]')
    const secs = [...l.querySelectorAll('.leg-sec')]
    const rows = [...l.querySelectorAll('.leg-row')]
    // mark the colour section: from its heading to the row before the next heading
    secs[0].classList.add('cnt-a')
    const fillAt = rows.indexOf(rows.find(r => r.previousElementSibling === secs[1]))
    rows.slice(0, fillAt).forEach(r => r.classList.add('cnt-a'))
    const lb = l.getBoundingClientRect(), fb = secs[1].getBoundingClientRect()
    return { x: Math.max(0, lb.left - 8), y: Math.max(0, lb.top - 8), w: Math.min(402, lb.right + 8) - Math.max(0, lb.left - 8), h: fb.top - lb.top + 12 }
  })
  await page.evaluate(() => document.querySelectorAll('.cnt-a').forEach((e, i, all) => { if (i === 0) e.id = 'cntA0'; if (i === all.length - 1) e.id = 'cntA1' }))
  await mark(page, ['#cntA0', '#cntA1'], '1')
  await page.screenshot({ path: path.join(OUT, 'cnt-p-legend.png'), clip: { x: box.x, y: box.y, width: box.w, height: box.h } })
  if (errs.length) console.log('legend errors:', errs.join(' | '))
  await ctx.close()
}

/* 2. the bid window on Saber's (admin) own free day — a member's tap on a date closed for bidding opens another window, so
      the admin's own row draws the same leave buttons: each carries the figure left (1), never how it is counted */
{
  const { ctx, page, errs } = await world(true)
  const cell = page.locator('[data-testid="cell-stiff-2026-12-09"]').first()
  await cell.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await page.waitForTimeout(300)
  const bx = await cell.boundingBox()
  await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
  await page.waitForSelector('[data-testid="bid-picker"]')
  await page.waitForTimeout(700)
  await mark(page, ['[data-testid="bid-LL"]', '[data-testid="bid-CL"]'], '1')
  const b = await page.evaluate(() => { const r = document.querySelector('[data-testid="bid-picker"]').getBoundingClientRect(); return { x: Math.max(0, r.left - 8), y: Math.max(0, r.top - 8), w: Math.min(402, r.right + 8) - Math.max(0, r.left - 8), h: r.height + 16 } })
  await page.screenshot({ path: path.join(OUT, 'cnt-p-bid.png'), clip: { x: b.x, y: b.y, width: b.w, height: Math.min(b.h, 874 - b.y) } })
  if (errs.length) console.log('bid errors:', errs.join(' | '))
  await ctx.close()
}
await browser.close()
