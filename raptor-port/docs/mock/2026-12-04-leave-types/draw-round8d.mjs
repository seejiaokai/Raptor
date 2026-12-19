// Chat 262 (5 Dec 26): his D3262 drawn for card E1 — "option 2": the admin locks or unlocks one person from the
// Balances page itself, by a lock control on every row, as well as from his window (D3260, pictures r8c U1-U2).
//   R1  the admin (Saber), "Lock for members" on: a small padlock after every name, closed and quiet on a locked row;
//       Ranger just unlocked — his padlock open, in the "on" look of the app's filter chip (D887)
//   R2  the same row with the mouse on the padlock (desktop): its name, "Lock for Ranger"
// The agent's readings (D3262's row): shown to an admin only, only while the switch is on; one tap, no question, Undo
// takes it back. The switch is turned on with the app's own control; the padlocks are drawn over the running app by
// changing the page in the browser, nothing in the app changed. Words from words-r8d.json (a fresh Fable's, D2441).
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round8d.mjs      (ONLY=p|d for one device)
// Pictures: img/r8d-<d|p>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4180}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const T = id => `[data-testid="${id}"]`
const ONLY = process.env.ONLY || ''
const DRAFT = { rowLock: 'Lock for Ranger', rowUnlock: 'Unlock for Ranger' }
const wf = path.join(here, 'words-r8d.json')
const W = { ...DRAFT, ...(existsSync(wf) ? JSON.parse(readFileSync(wf, 'utf8')) : {}) }
const LOCK_SVG = '<svg viewBox="0 0 11 13" width="11" height="13" aria-hidden="true"><rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5.5V4a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
const OPEN_SVG = '<svg viewBox="0 0 11 13" width="11" height="13" aria-hidden="true"><rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5.5V4a2.5 2.5 0 0 1 4.9-.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'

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
  await page.goto(BASE + '/?fresh=1', { timeout: 45000, waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid^="row-"]', { state: 'attached' })
  await page.waitForTimeout(800)
  const w = { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
  const tab = page.locator(T('lw-tab-balances')).first()
  if (phone) await tab.tap(); else await tab.click()
  await page.waitForSelector(T('balances-page'))
  await page.waitForTimeout(900)
  return w
}
const tap = async (w, sel) => { const l = w.page.locator(sel).first(); if (w.phone) await l.tap(); else await l.click() }
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r8d-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => {
      const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight
    })
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 5, y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.max(...r.map(b => b.right)) + 5, y2 = Math.max(...r.map(b => b.bottom)) + 5
    const d = document.createElement('div')
    d.className = 'm262'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm262'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${Math.max(2, x - 12)}px;top:${Math.max(2, y - 12)}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m262').forEach(e => e.remove()))

/* a padlock after every name: closed and quiet on a locked row; Ranger's open, in the filter chip's "on" look */
const padlocks = w => w.page.evaluate(({ W, LOCK_SVG, OPEN_SVG }) => {
  const st = document.createElement('style')
  st.textContent = `
    .r8pl { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 24px;
      margin-left: 6px; padding: 0; border-radius: 6px; border: 1px solid transparent; background: none; color: #5d6773; cursor: pointer; }
    .r8pl.open { background: var(--accent, #3bc6e8); border-color: var(--accent, #3bc6e8); color: #06222b; }
    .r8pl:hover { border-color: #3a4450; color: #c9d3dd; }
    .r8pl.open:hover { color: #06222b; }
    .r8pw { display: inline-flex; align-items: center; }`
  document.head.append(st)
  for (const nm of document.querySelectorAll('[data-testid^="bal-name-"]')) {
    const pid = nm.dataset.testid.slice('bal-name-'.length)
    const cs = nm.querySelector('.puck')?.textContent?.trim().split(/\s+/)[0] || pid
    const open = pid === 'bane'
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'r8pl' + (open ? ' open' : '')
    b.dataset.pid = pid
    b.innerHTML = open ? OPEN_SVG : LOCK_SVG
    b.title = (open ? W.rowLock : W.rowUnlock).replace('Ranger', cs)
    b.setAttribute('aria-label', b.title)
    if (nm.parentElement.classList.contains('bp-zwho')) nm.after(b)
    else { const wr = document.createElement('span'); wr.className = 'r8pw'; nm.before(wr); wr.append(nm, b) }
  }
  document.querySelectorAll('.r8pw .puck').forEach(p => { p.style.maxWidth = '92px' })
  /* the phone heading as his D3259 has it */
  document.querySelectorAll('[data-testid="balances-page"] span').forEach(s => { if (s.children.length === 0 && s.textContent === 'CARRIED') s.innerHTML = 'INCL.<br>CARRIED' })
}, { W, LOCK_SVG, OPEN_SVG })
const pageClip = w => w.page.evaluate(() => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const top = Math.max(0, pg.top)
  return { x: Math.max(0, pg.left), y: top, width: Math.min(window.innerWidth, pg.right) - Math.max(0, pg.left), height: Math.min(window.innerHeight, r.bottom + 70) - top }
})
/* a tooltip drawn where the browser's own would show (the browser's is not in a picture) */
const tip = (w, text) => w.page.evaluate(text => {
  const b = document.querySelector('.r8pl.open').getBoundingClientRect()
  const t = document.createElement('div')
  t.className = 'm262'
  t.textContent = text
  t.style.cssText = `position:fixed;left:${b.left + 8}px;top:${b.bottom + 8}px;padding:4px 8px;background:#f2f2f2;color:#111;border:1px solid #888;font:12px system-ui;z-index:100001;white-space:nowrap`
  document.body.append(t)
}, text)

for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const a = await world(phone)
  await tap(a, T('bal-lock'))
  await a.page.waitForTimeout(400)
  await padlocks(a)
  await a.page.locator(T('bal-row-bane')).first().scrollIntoViewIfNeeded()
  await a.page.waitForTimeout(200)
  await mark(a, ['.r8pl:not(.open)'], 'R1'); await mark(a, ['.r8pl.open'], 'R1')
  await shot(a, 'R1', await pageClip(a)); await unmark(a)
  if (!phone) {
    await a.page.hover('.r8pl.open')
    await tip(a, W.rowLock)
    await mark(a, ['.r8pl.open'], 'R2')
    await shot(a, 'R2', await a.page.evaluate(() => {
      const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
      return { x: Math.max(0, r.left - 10), y: Math.max(0, r.top - 70), width: 640, height: r.height + 130 }
    }))
    await unmark(a)
  }
  if (a.errs.length) console.log(a.pre, a.errs)
  await a.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
