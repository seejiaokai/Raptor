import { createRequire } from 'node:module'
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('playwright')
export const PICS = process.env.PICS || 'D:/raptor-work/632/draw2/pics/'
export const PORT = process.env.WALK_PORT
/* the demo's own seeded sign-ins (raptor-port/CLAUDE.md, src/state/accounts.ts) */
export const WHO = { saber: ['ad', 'a'], hunter: ['ad2', 'a2'], ranger: ['ranger', 'us'], kestrel: ['ad9', 'a9'] }
export async function open(kind) {
  const phone = kind === 'phone'
  const browser = await (phone ? webkit : chromium).launch()
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, timezoneId: 'Asia/Singapore', baseURL: 'http://localhost:' + PORT }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2, timezoneId: 'Asia/Singapore', baseURL: 'http://localhost:' + PORT })
  const page = await ctx.newPage()
  page.setDefaultTimeout(12000)
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
  page.phone = phone
  return { browser, ctx, page }
}
export const wait = (p, ms) => p.waitForTimeout(ms)
export async function login(page, who) {
  await page.goto('/')
  await wait(page, 1200)
  if (!(await page.locator('#luser').isVisible().catch(() => false))) await signout(page)
  await page.waitForSelector('#luser')
  await page.fill('#luser', WHO[who][0]); await page.fill('#lpass', WHO[who][1])
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await wait(page, 700)
  console.log('SIGNED IN', who)
}
export async function signout(page) {
  const r = await page.evaluate(() => {
    const is = s => /^(sign|log) ?out$/i.test((s || '').trim())
    const b = [...document.querySelectorAll('button,a')].find(e => is(e.textContent) || is(e.title) || is(e.getAttribute('aria-label')))
    if (!b) return null
    b.click(); return b.outerHTML.slice(0, 120)
  })
  console.log('SIGN OUT', r); await wait(page, 1500)
}
export async function go(page, p) {
  const nav = page.locator(`.nav a[data-page="${p}"]`)
  if (await nav.isVisible().catch(() => false)) await nav.click()
  else await page.evaluate(p => window.go(p), p)
  await wait(page, 700)
}
export async function admin(page, cat) {
  if (!(await page.locator('#page-admin').isVisible().catch(() => false))) await go(page, 'admin')
  const back = page.locator('.adm-back')
  if (await back.isVisible().catch(() => false)) { await back.click(); await wait(page, 400) }
  await page.locator(`.adm-cat:has-text("${cat}")`).first().click(); await wait(page, 500)
}
export const rowOf = (page, who) => page.locator('#page-admin .acc-row').filter({ has: page.locator('.acc-tap', { hasText: who }) }).first()
export async function closeRow(page) {
  if (await page.locator('#accEdCancel').isVisible().catch(() => false)) { await page.click('#accEdCancel'); await wait(page, 300) }
}
export async function openRow(page, who) {
  await closeRow(page)
  await rowOf(page, who).locator('.acc-tap').click()
  await page.waitForSelector('#accEdSave'); await wait(page, 400)
}
export async function save(page, note) { await page.click('#accEdSave'); await wait(page, 700); return said(page, note) }
export async function said(page, note) {
  const t = await page.evaluate(() => { const t = document.getElementById('toastEl'); return { note: t && t.style.opacity !== '0' ? t.textContent : null, color: t && t.style.color, open: !!document.querySelector('#accEdSave') } })
  console.log(note, JSON.stringify(t)); return t
}
export const plan = (page, u, line) => page.locator(`[aria-label="Access to ${u}"] [data-line="${line}"]`).click()
export async function newSquadron(page) {
  await admin(page, 'Squadrons'); await page.click('#sqNew'); await page.fill('#sqNewNum', '150')
  await page.selectOption('#sqNewAdmin', { label: 'Ranger · 142' }); await page.click('#sqNewSave'); await wait(page, 900); await said(page, '+ New squadron 150')
}
/* Ranger made an admin of 142, 150 made with him as first admin (Plan of 150) */
export async function setup(page) {
  await login(page, 'saber'); await admin(page, 'Users')
  await openRow(page, 'Ranger'); await page.selectOption('#accEdRole', 'admin'); await save(page, 'Ranger -> Admin')
  await newSquadron(page); await admin(page, 'Users')
}
/* Leave War, a day of Ranger's row tapped */
export async function warDay(page, iso, pid = 'bane') {
  await go(page, 'leavewar'); await wait(page, 1800)
  const grid = page.locator('[data-testid="lw-tab-grid"]')
  if (await grid.isVisible().catch(() => false)) { await grid.click(); await wait(page, 900) }
  const mon = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+iso.slice(5, 7) - 1]
  const cell = page.locator(`[data-testid="cell-${pid}-${iso}"]`).first()
  if (!(await cell.count())) { await page.locator(`[data-testid="month-${mon}"]`).first().click(); await wait(page, 1500) }
  await cell.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await wait(page, 700)
  await cell.click(); await wait(page, 900)
}
export const bell = async page => {
  await page.evaluate(() => { [...document.querySelectorAll('.bellbtn')].find(b => b.offsetParent).click() })
  await wait(page, 600)
  return bellText(page)
}
export const bellText = page => page.evaluate(() => ({
  lines: [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.innerText.replaceAll('\n', ' | ')),
  show: [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' ON' : ' off')),
}))
