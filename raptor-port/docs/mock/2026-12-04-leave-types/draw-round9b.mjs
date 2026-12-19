// Chat 300 (7 Dec 26): card E2 redrawn on his D3265 ("i rather the admin controls the lock": on 1 January nothing a
// member locked opens by itself, an admin opens it). How the admin opens them, drawn as Saber (admin) on 1 Jan 2027:
//   C1  a line under the Balances page's bar, from 1 January until pressed, its button at the end (desktop and iPhone)
//   C2  the question hanging from it (the app's question card at a control, D1626)
// B (one person at a time by the padlock on his row) reuses round 8's picture r8d-d-R1. What Ranger then sees is
// round 9's r9-p-E2-A1. Drawn over the running app by changing the page in the browser; nothing in the app changed.
// Words from words-r9b.json beside this file (a fresh Fable's, D2441); missing, words-r9b-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4180):
//   node draw-round9b.mjs      (ONLY=p|d; OUT_DIR / WORDS_DIR to read and write elsewhere)
// Pictures: img/r9b-<d|p>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const WDIR = process.env.WORDS_DIR || here
const OUT = process.env.OUT_DIR || path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4180}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const ONLY = process.env.ONLY || ''
const pick = f => existsSync(path.join(WDIR, f)) ? JSON.parse(readFileSync(path.join(WDIR, f), 'utf8')) : null
const W = pick('words-r9b.json') || pick('words-r9b-draft.json')

async function world(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2027-01-01T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)) })
  await page.goto(BASE + '/?fresh=1', { timeout: 45000, waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid^="row-"]', { state: 'attached' })
  await page.waitForTimeout(800)
  const tab = page.locator('[data-testid="lw-tab-balances"]').first()
  if (phone) await tab.tap(); else await tab.click()
  await page.waitForSelector('[data-testid="balances-page"]')
  await page.waitForTimeout(900)
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r9b-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 5, y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.max(...r.map(b => b.right)) + 5, y2 = Math.max(...r.map(b => b.bottom)) + 5
    const d = document.createElement('div')
    d.className = 'm300'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm300'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${Math.max(2, x - 12)}px;top:${Math.max(2, y - 12)}px;min-width:24px;padding:0 5px;box-sizing:border-box;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m300').forEach(e => e.remove()))
/* the button, an ordinary bar button, before Grades… (or, on a phone, before the padlock) */
const button = w => w.page.evaluate(label => {
  const bar = document.querySelector('[data-testid="balances-page"] .bp-bar')
  /* a seasonal line under the bar (the look of "Only leave after post-in is deducted.", in white), shown from 1 January
     until pressed, its button at the line's end — the bar itself has no room on a phone (Grades… and the padlock) */
  const d = document.createElement('div')
  d.className = 'bp-pi r9bline'
  d.style.cssText = 'color:#e6edf3;display:flex;align-items:center;gap:12px;flex-wrap:wrap'
  const t = document.createElement('span'); t.textContent = label.line
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'bp-btn r9bbtn'; b.style.flex = 'none'
  b.textContent = label.btn
  d.append(t, b)
  bar.after(d)
}, W)
/* the question hanging from the button (the app's own question card, D1626) */
const ask = w => w.page.evaluate(W => {
  const b = document.querySelector('.r9bbtn').getBoundingClientRect()
  const c = document.createElement('div')
  c.className = 'askcard ac-below r9bask'
  c.setAttribute('role', 'alertdialog')
  const q = document.createElement('span'); q.className = 'askcard-q'; q.textContent = W.q
  const s = document.createElement('span'); s.className = 'askcard-sub'; s.textContent = W.sub
  const bs = document.createElement('span'); bs.className = 'askcard-btns'
  const y = document.createElement('button'); y.className = 'abtn'; y.textContent = W.yes
  const n = document.createElement('button'); n.className = 'abtn primary'; n.textContent = W.no
  bs.append(y, n)
  c.append(q); if (W.sub) c.append(s); c.append(bs)
  document.body.append(c)
  const cw = c.getBoundingClientRect().width
  const left = Math.max(8, Math.min(window.innerWidth - cw - 8, b.left + b.width / 2 - cw / 2))
  c.style.left = left + 'px'; c.style.top = (b.bottom + 9) + 'px'
  c.style.setProperty('--ac-px', (b.left + b.width / 2 - left) + 'px')
}, W)
const clip = w => w.page.evaluate(() => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const card = document.querySelector('.r9bask')?.getBoundingClientRect()
  const bottom = Math.max(pg.top + 330, card ? card.bottom + 24 : 0)
  const top = Math.max(0, pg.top - 70)
  return { x: Math.max(0, pg.left), y: top, width: Math.min(window.innerWidth, pg.right) - Math.max(0, pg.left), height: Math.min(window.innerHeight, bottom) - top }
})

for (const phone of [false, true]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const w = await world(phone)
  await button(w)
  await w.page.waitForTimeout(150)
  await mark(w, ['.r9bline'], 'C1')
  await shot(w, 'C1', await clip(w)); await unmark(w)
  await ask(w)
  await w.page.waitForTimeout(150)
  await mark(w, ['.r9bask'], 'C2')
  await shot(w, 'C2', await clip(w)); await unmark(w)
  if (w.errs.length) console.log(w.pre, w.errs)
  await w.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
