// Walker B's shared helpers. Run from raptor-port/ with --import=file://<raptor-port>/scripts/pc-browser.mjs
import { createRequire } from 'node:module'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
export const HERE = dirname(fileURLToPath(import.meta.url))
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('playwright')
export const BASE = process.env.WB_BASE || 'http://localhost:4610/'
export const SCR = process.env.WB_SCR || '/tmp/wb'
mkdirSync(SCR, { recursive: true }); mkdirSync(join(HERE, 'img'), { recursive: true })
export const pic = n => join(HERE, 'img', n + '.png')
export const say = (...a) => console.log(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '))
export async function open({ w = 1229, h = 800, phone = false, engine = 'chrome', state, calm = false, scale = 1 } = {}) {
  const browser = engine === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const context = await browser.newContext({
    viewport: phone ? { width: 402, height: 874 } : { width: w, height: h }, hasTouch: phone, isMobile: phone,
    deviceScaleFactor: phone ? 2 : scale, timezoneId: 'Etc/GMT-8', locale: 'en-GB', reducedMotion: calm ? 'reduce' : 'no-preference',
    storageState: state && existsSync(state) ? state : undefined,
  })
  const page = await context.newPage()
  page.errs = []
  page.on('pageerror', e => page.errs.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') page.errs.push('console: ' + m.text()) })
  await page.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') })
  await page.goto(BASE)
  return { browser, context, page }
}
export async function signIn(page, u, p) {
  await page.waitForSelector('#luser')
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(500)
}
// the three demo accounts of the brief: the admin, the second admin, the member
export const saber = p => signIn(p, 'ad', 'a'), hunter = p => signIn(p, 'ad2', 'a2'), ranger = p => signIn(p, 'us', 'us')
export async function nav(page, to) {
  const a = page.locator(`#topnav [data-page="${to}"]:visible`)
  if (await a.count()) await a.first().click()
  else { await page.click('#burger'); await page.locator(`#drawer [data-page="${to}"]`).click() }
  await page.waitForTimeout(500)
}
