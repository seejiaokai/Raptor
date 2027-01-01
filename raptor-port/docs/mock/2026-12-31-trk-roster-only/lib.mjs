// The Tracker's + Add and Students card for his D4900 (chat 691, 31 Dec 26): the shared parts.
// Run from raptor-port/ against this branch's own build:
//   WALK_PORT=auto WALK_BROWSERS=2 TRK_OUT=<folder> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-31-trk-roster-only/draw.mjs
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium, webkit } from '@playwright/test'
import { launchWalk, walkAddress, finishWalk } from '../../../scripts/handpass/walk-late.mjs'

export { finishWalk }
export const OUT = process.env.TRK_OUT
if (!OUT) throw new Error('TRK_OUT is not set')
mkdirSync(OUT, { recursive: true })
export const sleep = ms => new Promise(r => setTimeout(r, ms))
const LOCAL = (readFileSync('dist/index.html', 'utf8').match(/assets\/index-[\w-]+\.js/) || [])[0]

// 'p' = his iPhone's size in WebKit with touch; 'd' = a desktop
export async function world(sz) {
  const phone = sz === 'p'
  const browser = await launchWalk(null, phone ? webkit : chromium, { headless: true })
  const ctx = await browser.newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB',
    ...(phone
      ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }
      : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 }),
  })
  const page = await ctx.newPage()
  const s = { sz, phone, browser, ctx, page, errs: [] }
  page.on('pageerror', e => { s.errs.push('PAGEERROR ' + e); console.log(sz, 'PAGEERROR', String(e)) })
  page.on('console', m => { if (m.type() === 'error') s.errs.push('CONSOLE ' + m.text()) })
  await page.goto(walkAddress(browser) + '/')
  await page.waitForSelector('#luser')
  const src = await page.evaluate(() => [...document.scripts].map(x => x.src).join(' '))
  if (!LOCAL || !src.includes(LOCAL)) throw new Error(`not this build: ${LOCAL} / ${src}`)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await hit(s, '#loginForm button[type=submit]', 0)
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await sleep(900)
  return s
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 450) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.waitFor({ state: 'visible', timeout: 15000 })
  if (s.phone) await l.tap({ timeout: 20000 }); else await l.click({ timeout: 20000 })
  await sleep(ms)
}
export async function go(s, name) {
  if (await vis(s, `#topnav [data-page="${name}"]`).count()) await hit(s, `#topnav [data-page="${name}"]`, 900)
  else { await hit(s, '#burger', 600); await hit(s, `#drawer [data-page="${name}"]`, 1000) }
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 })
}
