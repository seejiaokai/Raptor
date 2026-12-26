// Walk helpers, crew strip re-walk (cloud, 26 Dec 26). Run from raptor-port/.
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('playwright')
export const OUT = 'docs/handpass/cloud-walk'
const only = process.env.TRY ? '/try-' + process.env.TRY : ''
export const SH = OUT + '/shots' + only
fs.mkdirSync(SH, { recursive: true })
export const BR = 'http://localhost:4610/', MAIN = 'http://localhost:4611/'
export function log(...a) { const s = a.join(' '); console.log(s); fs.appendFileSync(process.env.STEPS || OUT + '/steps.txt', s + '\n') }
export async function open(url = BR, { phone = false, size } = {}) {
  const b = phone ? await webkit.launch() : await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const c = await b.newContext({
    timezoneId: 'Etc/GMT-8', viewport: size || (phone ? { width: 402, height: 874 } : { width: 1536, height: 864 }),
    ...(phone ? { isMobile: true, hasTouch: true } : {}),
  })
  const p = await c.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', e => log('  PAGE ERROR ' + e.message.slice(0, 200)))
  await p.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') })
  const s = { b, c, p, url, phone, ver: b.version() }
  await signIn(s); log(`  ${phone ? 'webkit' : 'chrome'} ${s.ver}, the app's date ${await p.evaluate(() => new Date().toString())}`)
  return s
}
export async function signIn(s) {
  // the demo admin's sign-in is read from e2e/app.ts, never printed
  const app = fs.readFileSync('e2e/app.ts', 'utf8')
  const u = /#luser', who === 'a' \? '([^']+)'/.exec(app)[1], k = /#lpass', who === 'a' \? '([^']+)'/.exec(app)[1]
  await s.p.goto(s.url); await s.p.waitForSelector('#luser')
  await s.p.fill('#luser', u); await s.p.fill('#lpass', k)
  await s.p.click('#loginForm button[type=submit]')
  await s.p.waitForSelector('#vWeek .day', { state: 'attached' }); await s.p.waitForTimeout(400)
}
export const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first()
export async function editsched(s) {
  if (s.phone) { await vis(s.p, '#burger').click(); await vis(s.p, '#drawer [data-page="editsched"]').click() }
  else await vis(s.p, '#topnav [data-page="editsched"]').click()
  await s.p.waitForSelector('#eWeek .day'); await s.p.waitForTimeout(400)
}
export async function board(s, di) {
  await editsched(s); await vis(s.p, `#eWeek [data-sbday="${di}"]`).click()
  await s.p.waitForSelector('#sbBoard'); await s.p.waitForTimeout(400)
}
// the strip as the page draws it: each heading line and the men under it
export const strip = (p, root) => p.evaluate(r => {
  const all = [...document.querySelectorAll(r + ' .availpuck')]
  const el = all.find(e => e.getBoundingClientRect().width > 0) || all[0]
  if (!el) return null
  const out = []
  for (const k of el.children) {
    const t = k.innerText.replace(/\s+/g, ' ').trim()
    if (k.classList.contains('ap-h') || k.classList.contains('ap-grp')) out.push({ h: t, names: [] })
    else if (k.classList.contains('ap-grid')) out.at(-1).names = [...k.querySelectorAll('[data-person]')].map(x => x.dataset.person)
    else out.at(-1).note = t
  }
  return out
}, root)
// type into a box and press outside it
export async function type(s, sel, v) {
  const b = vis(s.p, sel); await b.scrollIntoViewIfNeeded(); await b.click(); await b.fill(v)
  await b.evaluate(e => e.blur()); await s.p.waitForTimeout(350)
}
export async function pic(s, name, sel) {
  const f = `${SH}/${name}.png`
  if (sel) { await vis(s.p, sel).scrollIntoViewIfNeeded(); await s.p.waitForTimeout(150) }
  await s.p.screenshot({ path: f }); log('  pic ' + f.split('/shots/')[1])
}
