// f360-lib v1 (copy of d360-lib) — chat 360's drawing of [DRAFT-COUNT-HANDOVER]: the build served inside the test browser (walk-scripts §8),
// helpers taken from chat 345's walkers (c345-serve, w2-lib, w4-lib). Run from a raptor-port folder (playwright found there).
import { createRequire } from 'node:module'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, extname } from 'node:path'
const require = createRequire(process.cwd() + '/package.json')
export const { chromium, webkit } = require('playwright')
export const BUILD = process.env.D360_BUILD || 'D:/raptor-work/360/build-main-cd1c3ed'
export const ORIGIN = 'http://localhost:' + (process.env.D360_PORT || '4360')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }
console.log('f360-lib v1 (copy of d360-lib) build', BUILD)

export async function newWorld(browser, { phone = false, storageState, scale } = {}) {
  const context = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: scale || 3, isMobile: true, hasTouch: true, storageState }
    : { viewport: { width: 1229, height: 584 }, deviceScaleFactor: scale || 2.5, storageState })   // his PC 1536 x 730 at 125%, pictured sharp (2x of 1.25)
  await context.route(ORIGIN + '/**', async route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname)
    let f = join(BUILD, p)
    if (p === '/' || !existsSync(f) || !extname(p)) f = join(BUILD, 'index.html')
    await route.fulfill({ status: 200, body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' })
  })
  const page = await context.newPage()
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
  page.on('pageerror', e => errors.push('pageerror: ' + e.message))
  page.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss().catch(() => {}) })
  return { context, page, errors }
}
export async function login(page, u, p) {
  await page.waitForSelector('#luser')
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(600)
}
export async function logout(page) {
  let b = page.getByRole('button', { name: /Logout/ }).first()
  if (!(await b.isVisible().catch(() => false))) {
    await page.click('#burger'); await page.waitForTimeout(600)
    b = page.locator('button:visible').filter({ hasText: /^\s*Logout\s*$/ }).first()
  }
  await b.click()
  await page.waitForSelector('#luser')
}
export async function goPage(page, p) {
  await page.evaluate(p => window.go(p), p)
  await page.waitForFunction(p => window.CURPAGE === p, p)
  await page.waitForTimeout(700)
}
export async function asHex(page) { await login(page, 'hex', 'x'); await page.evaluate(() => window.raptorRole('admin')); await page.waitForTimeout(400) }
export async function asAd(page) { await login(page, 'ad', 'a') }
export async function asMember(page) { await login(page, 'us', 'us') }

const phoneOf = page => page.viewportSize().width < 500
async function ensureCrew(page) {
  const b = await page.locator('.rpuck .puck[data-person]').first().boundingBox().catch(() => null)
  const vw = page.viewportSize().width
  if (phoneOf(page) && (!b || b.x > vw - 20 || b.x < 0)) { await page.tap('#rosTab'); await page.waitForTimeout(900) }
}
async function mouseDrag(page, sx, sy, tx, ty) {
  await page.mouse.move(sx, sy); await page.mouse.down()
  await page.mouse.move(sx + 6, sy + 6, { steps: 3 })
  await page.mouse.move(tx, ty, { steps: 14 }); await page.waitForTimeout(150)
  await page.mouse.move(tx + 1, ty + 1); await page.mouse.up(); await page.waitForTimeout(800)
}
/** a man from the crew panel onto a place of a day, with the real mouse (fill e.g. a:0.0.+) */
export async function put(page, person, di, fill) {
  await ensureCrew(page)
  const t = page.locator(`#eWeek .day[data-day="${di}"] .ppl[data-fill="${fill}"]`).first()
  await page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"]`).scrollIntoView({ block: 'nearest', inline: 'start' }), di)
  await t.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await page.waitForTimeout(500)
  await ensureCrew(page)
  if (!person) person = await page.evaluate(di => { const on = new Set([...document.querySelectorAll(`#eWeek .day[data-day="${di}"] .ppl[data-fill] .puck[data-person]`)].filter(e => 0).map(e => e.dataset.person))
    return [...document.querySelectorAll('.rpuck .puck[data-person]')].map(e => [e.dataset.person, e.getBoundingClientRect()]).find(([p, r]) => !['all', 'allavail'].includes(p) && !on.has(p) && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top > 100 && r.bottom < innerHeight - 10 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest(".rpuck"))?.[0] }, di)
  console.log('put', person, 'day', di)
  if (!person) console.log('pick debug', await page.evaluate(di => { const on = new Set([...document.querySelectorAll(`#eWeek .day[data-day="${di}"] .ppl[data-fill] .puck[data-person]`)].filter(e => 0).map(e => e.dataset.person))
    return [...document.querySelectorAll('.rpuck .puck[data-person]')].slice(0, 6).map(e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [e.dataset.person, on.has(e.dataset.person), Math.round(r.left), Math.round(r.top), Math.round(r.right), h?.className].join(',') }).join(' ; ') + ' vw=' + innerWidth }, di))
  const f = page.locator(`.rpuck .puck[data-person="${person}"]`).first()
  const fb = await f.boundingBox(), tb = await t.boundingBox()
  if (!fb || !tb) throw new Error('put: no box ' + person + ' ' + JSON.stringify([fb, tb]))
  const before = await page.evaluate(di => document.querySelectorAll(`#eWeek .day[data-day="${di}"] .ppl .puck[data-person]`).length, di)
  await mouseDrag(page, fb.x + fb.width / 2, fb.y + fb.height / 2, tb.x + tb.width / 2, tb.y + tb.height / 2)
  const after = await page.evaluate(di => document.querySelectorAll(`#eWeek .day[data-day="${di}"] .ppl .puck[data-person]`).length, di)
  if (after <= before) throw new Error(`put: ${person} did not land on day ${di} (${before} -> ${after})`)
  return person
}
export async function takeOff(page, person, di) {
  const f = page.locator(`#eWeek .day[data-day="${di}"] .ppl .puck[data-person="${person}"]`).first()
  await f.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400)
  const fb = await f.boundingBox()
  if (!fb) throw new Error('takeOff: puck not found')
  await mouseDrag(page, fb.x + fb.width / 2, fb.y + fb.height / 2, phoneOf(page) ? 120 : 700, phoneOf(page) ? 25 : 55)
}
export async function signOff(page, di) {
  const sels = await page.evaluate(di => [...document.querySelectorAll(`#eWeek .day[data-day="${di}"] select[data-sign]`)].map(s => ({ k: s.dataset.sign, opts: [...s.options].map(o => o.value).filter(Boolean) })), di)
  let i = 3
  for (const s of sels) { await page.locator(`#eWeek .day[data-day="${di}"] select[data-sign="${s.k}"]`).selectOption(s.opts[i++]); await page.waitForTimeout(250) }
}
export async function publish(page, di) {
  await signOff(page, di)
  const b = page.locator(`#eWeek .day[data-day="${di}"] .dbeak`)
  await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(1500)
  return page.evaluate(di => window.dayApproved(di), di)
}
export async function undo(page) { await page.locator('#undoBtn:visible').click(); await page.waitForTimeout(700) }
export async function markAllSeen(page) {
  await page.click('#histBtn'); await page.waitForTimeout(700)
  if (phoneOf(page)) { const bar = page.locator('.chgwin .cw-barbtn'); if (await bar.isVisible().catch(() => false)) { await bar.click(); await page.waitForTimeout(400) } }
  const seen = page.locator('.chgwin .cw-seen')
  if (await seen.isEnabled()) { await seen.click(); await page.waitForTimeout(500) } else console.log('markAllSeen: nothing new (button greyed)')
  const x = page.locator('.chgwin .win-x'); if (await x.isVisible().catch(() => false)) { await x.click(); await page.waitForTimeout(400) }
}
/** each day's heading chips on a surface (#eWeek or #vWeek), read on screen */
export async function heads(page, root = '#eWeek') {
  return page.evaluate(root => [...document.querySelectorAll(`${root} .day[data-day]`)].map(d => d.dataset.day + ':' +
    [...d.querySelectorAll('.dpend, .dbeak, .dinfobtn')].map(e => (getComputedStyle(e).visibility === 'hidden' ? '(hidden)' : '') + e.textContent.trim()).join(' | ')), root)
}
export function mk(dir) { mkdirSync(dir, { recursive: true }); return dir }
