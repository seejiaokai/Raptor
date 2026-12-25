/* Walker A's helper: opens the build, signs in, reads the strip. Presses only the app's own controls. */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { appendFileSync, mkdirSync } from 'node:fs'
const here = dirname(fileURLToPath(import.meta.url)), RUN = process.argv[1].split('/').pop().replace('.mjs', '') + (process.argv[2] ? '-' + process.argv[2] : '')
const require = createRequire(join(here, '../../../package.json'))
const { chromium, webkit } = require('@playwright/test')
export const PICS = join(here, 'pics'); mkdirSync(PICS, { recursive: true })
export const URL_ = process.env.CW_URL || 'http://localhost:4610/'
export const log = (...a) => { const s = a.join(' '); console.log(s); appendFileSync(join(here, 'steps-' + RUN + '.txt'), s + '\n') }
export async function open({ phone = false, who = 'a', touch = false } = {}) {
  const eng = phone && !touch ? webkit : chromium
  const browser = await eng.launch(eng === chromium ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] } : {})
  const ctx = await browser.newContext({ viewport: phone ? { width: 402, height: 874 } : { width: 1536, height: 864 }, timezoneId: 'Etc/GMT-8', locale: 'en-GB',
    ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) })
  const page = await ctx.newPage()
  await page.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') })
  page.setDefaultTimeout(6000)
  const errs = []
  page.on('pageerror', e => errs.push(e.message))
  await page.goto(URL_)
  await sign(page, who)
  return { browser, ctx, page, errs, phone }
}
export async function sign(page, who = 'a') {
  await page.waitForSelector('#luser')
  await page.fill('#luser', who === 'a' ? 'ad' : 'us'); await page.fill('#lpass', who === 'a' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await page.waitForTimeout(400)
}
export const vis = (page, sel) => page.locator(sel).filter({ visible: true }).first()
export async function nav(page, to, phone) {
  if (phone) { await page.click('#burger'); await page.waitForTimeout(250); await page.click(`#drawer [data-page="${to}"]`) }
  else await page.click(`#topnav [data-page="${to}"]`)
  await page.waitForTimeout(450)
}
export async function board(page, di, phone) {
  await nav(page, 'editsched', phone)
  await page.locator(`#eWeek [data-sbday="${di}"]`).first().click()
  await page.waitForSelector('#sbBoard'); await page.waitForTimeout(350)
}
/* the strip as drawn: headings, the count in each, and the callsigns in each group */
export const strip = (page, root, di) => page.evaluate(([root, di]) => {
  const hs = [...document.querySelectorAll(`${root} [data-avtog="${di}"]`)].filter(h => h.getBoundingClientRect().width > 0)
  if (!hs.length) return { missing: true }
  const flat = t => t.replace(/\s+/g, ' ')
  const box = hs[0].closest('.availpuck'), out = { n: hs.length, folded: !box.querySelector('.ap-grp'), head: flat(hs[0].innerText), groups: [] }
  let cur = null
  for (const el of box.children) {
    if (el.classList.contains('ap-grp')) out.groups.push(cur = { t: flat(el.innerText), names: [] })
    else if (cur && el.classList.contains('ap-grid')) cur.names = [...el.children].map(c => flat(c.textContent).trim())
    else if (cur) cur.note = el.innerText
  }
  return out
}, [root, di])
export const where = (s, name) => {
  if (s.missing || s.folded) return '?'
  const g = s.groups.map((x, i) => x.names.some(n => n.includes(name)) ? i : -1).filter(i => i >= 0).map(i => /all day/i.test(s.groups[i].t) ? 'ALL' : i + 1)
  return g.length ? g.join('+') : 'none'
}
export const heads = s => s.missing ? 'NO STRIP' : s.folded ? 'folded: ' + s.head : s.groups.map(g => g.t + ` [${g.names.length} drawn]`).join(' | ')
export async function pic(page, name, sel) {
  if (sel) { const l = vis(page, sel); await l.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(150) }
  await page.screenshot({ path: join(PICS, name + '.png') }); return name + '.png'
}
