// Chat 311 (7 Dec 26): the grade change his D3412 owes (D1625) — a person's grade changed during the year moves his
// Official bal at once by the difference. Drawn as Saber (admin) on Mon 13 Jul 2026, the demo week, on Drifter
// (Junior pilot +33, Official bal 24):
//   G1  Drifter's Balances row today, before (desktop and iPhone)
//   G2  after picking Senior pilot: +36, Official bal 27 wearing the Leave War's just-changed tint, War bal 27
//   H-A the Changes window: the grade line, and under it Fable's line "Official bal 24 → 27 (+3 with grade)"
//   H-B the same with the ruled words "Official bal +3"
//   T0  a typed figure's line today ("LVE balance 32.5 → 33", Ridge) under the grade change; T1 the same renamed
//       "Official bal" (Fable's point 4)
// The grade is picked for real (the app's own menu); the 27, the tint and the new history line are drawn over the
// running app by changing the page in the browser — nothing in the app changed. Ridge's figure is typed for real.
// Words from words-r10.json beside this file (a fresh Fable's, D2441); missing, words-r10-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round10.mjs      (ONLY=p|d; OUT_DIR / WORDS_DIR to read and write elsewhere)
// Pictures: img/r10-<d|p>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const WDIR = process.env.WORDS_DIR || here
const OUT = process.env.OUT_DIR || path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4311}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const ONLY = process.env.ONLY || ''
const pick = f => existsSync(path.join(WDIR, f)) ? JSON.parse(readFileSync(path.join(WDIR, f), 'utf8')) : null
const W = pick('words-r10.json') || pick('words-r10-draft.json')
const PID = 'slipway'          // Drifter, Junior pilot +33, Official bal 24 in the demo
const RIDGE = 'razer'          // Ridge, Junior pilot +33, Official bal 32.5
const KEEP = [PID, 'nact', RIDGE]  // Warden above, Ridge below, for context

async function world(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') })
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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r10-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n, left = false) {
  await w.page.evaluate(({ sels, n, left }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 5, y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.max(...r.map(b => b.right)) + 5, y2 = Math.max(...r.map(b => b.bottom)) + 5
    const d = document.createElement('div')
    d.className = 'm311'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm311'
    b.textContent = n
    /* the badge on the mark's top-right corner, clear of the words it marks; a history line's on its right edge,
       half-way down, in the line's empty end, clear of the who-and-when above (Fable's page review, 7 Dec 26) */
    const bl = Math.min(window.innerWidth - 26, x2 - 12), bt = left ? y + (y2 - y) / 2 - 12 : Math.max(2, y - 12)
    b.style.cssText = `position:fixed;left:${bl}px;top:${bt}px;min-width:24px;padding:0 5px;box-sizing:border-box;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n, left })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m311').forEach(e => e.remove()))
/* the picture is about Drifter's row: the SXO rows above Warden are left out, Warden and Ridge dimmed beside it */
const focus = w => w.page.evaluate(({ PID, KEEP }) => {
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')]
  let seen = false
  for (const r of rows) {
    const id = r.dataset.testid.slice(8)
    if (id === 'nact') seen = true
    if (!seen) { r.style.display = 'none'; continue }
    if (!KEEP.includes(id)) continue
    if (id !== PID) r.style.opacity = '.35'
  }
}, { PID, KEEP })
const clip = w => w.page.evaluate(({ phone, RIDGE }) => {
  const head = document.querySelector(phone ? '.bp-cols' : '.bp-table thead').getBoundingClientRect()
  const ridge = document.querySelector(`[data-testid="bal-row-${RIDGE}"]`).getBoundingClientRect()
  const page = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const right = phone ? window.innerWidth : document.querySelector('.bp-table th.w-oil').getBoundingClientRect().right + 16
  const x = Math.max(0, page.left)
  return { x, y: head.top - 8, width: right - x, height: ridge.bottom + 8 - (head.top - 8) }
}, { phone: w.phone, RIDGE })
/* after the grade is picked: today's app leaves the figure at 24 (D1490); D3412 moves it at once by +3 */
const after = w => w.page.evaluate(PID => {
  const box = document.querySelector(`[data-testid="bal-LVE-${PID}"]`)
  box.value = '27'
  /* the Leave War's just-changed tint (matrix.css lw-figflash, its first frame): fades to nothing in 700ms */
  box.style.backgroundColor = 'rgba(59, 198, 232, .38)'
  document.querySelector(`[data-testid="bal-war-${PID}"]`).textContent = '27'
  /* the phone's heading as he ruled it, built in this job (D3259): "INCL. CARRIED", not "CARRIED" */
  const h = [...document.querySelectorAll('.bp-cols > span')].find(s => s.textContent.trim() === 'CARRIED')
  if (h) h.innerHTML = 'INCL.<br>CARRIED'
}, PID)
async function grade(w) {
  const g = w.page.locator(`[data-testid="bal-grade-${PID}"]`)
  if (w.phone) await g.tap(); else await g.click()
  await w.page.waitForSelector('[data-testid="bal-grade-opt-sp"]')
  const o = w.page.locator('[data-testid="bal-grade-opt-sp"]')
  if (w.phone) await o.tap(); else await o.click()
  await w.page.waitForTimeout(400)
}
/* the Changes window, All changes, on Edit Schedule (an admin's door) */
async function history(w) {
  await w.page.evaluate(() => window.go('editsched'))
  await w.page.waitForTimeout(1200)
  await w.page.click('#histBtn')
  await w.page.waitForTimeout(700)
  await w.page.getByText('All changes', { exact: false }).first().click()
  await w.page.waitForTimeout(600)
}
/* under the grade line, the new line in the window's own shape: label, the old figure struck, →, the new one bold */
const addLine = (w, L) => w.page.evaluate(L => {
  document.querySelectorAll('.r10line').forEach(e => e.remove())
  const g = [...document.querySelectorAll('.cw-txt')].find(e => /^Grade/.test(e.textContent))
  const t = document.createElement('span')
  t.className = 'cw-txt r10line'
  t.append(L.lbl + ' ')
  if (L.from) { const s = document.createElement('s'); s.textContent = L.from; t.append(s, ' → ') }
  const b = document.createElement('b'); b.textContent = L.to; t.append(b)
  if (L.tail) t.append(L.tail)
  g.after(t)
}, L)
const histClip = w => w.page.evaluate(() => {
  /* the whole window from its title down: up from an entry to the first box that also holds the window's ✕ */
  let win = document.querySelector('.cw-g')
  while (win.parentElement && !win.querySelector('.win-x')) win = win.parentElement
  const r = win.getBoundingClientRect()
  const last = [...document.querySelectorAll('.cw-g')].pop().getBoundingClientRect()
  return { x: r.left - 6, y: r.top - 6, width: r.width + 12, height: last.bottom + 22 - (r.top - 6) }
})

for (const phone of [false, true]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const w = await world(phone)
  await focus(w)
  await w.page.waitForTimeout(200)
  await mark(w, [`[data-testid="bal-grade-${PID}"]`], '1')
  await mark(w, [`[data-testid="bal-LVE-${PID}"]`], '2')
  await mark(w, [`[data-testid="bal-war-${PID}"]`], '3')
  await shot(w, 'G1', await clip(w)); await unmark(w)
  await grade(w)
  await focus(w)
  await after(w)
  await w.page.waitForTimeout(100)
  await mark(w, [`[data-testid="bal-grade-${PID}"]`], '1')
  await mark(w, [`[data-testid="bal-LVE-${PID}"]`], '2')
  await mark(w, [`[data-testid="bal-war-${PID}"]`], '3')
  await shot(w, 'G2', await clip(w)); await unmark(w)
  if (!phone) {
    /* Ridge's figure typed for real, so the window holds a typed line of today beside the grade change */
    const box = w.page.locator(`[data-testid="bal-LVE-${RIDGE}"]`)
    await box.click(); await box.fill('33'); await box.press('Enter')
    await w.page.waitForTimeout(400)
    await history(w)
    for (const [name, L] of [['H-A', W.line], ['H-B', W.ruled]]) {
      await addLine(w, L)
      await w.page.evaluate(() => { document.querySelectorAll('.cw-g').forEach(g => { if (!g.querySelector('.r10line')) g.style.display = 'none' }) })
      await mark(w, ['.r10line'], name.slice(2), true)
      await shot(w, name, await histClip(w)); await unmark(w)
      await w.page.evaluate(() => document.querySelectorAll('.cw-g').forEach(g => { g.style.display = '' }))
    }
    /* T0: both entries, Fable's grade line, the typed line as today; T1: the typed line renamed */
    await addLine(w, W.line)
    const typed = () => [...document.querySelectorAll('.cw-txt')].find(e => e.textContent.startsWith('LVE balance'))
    await mark(w, ['.r10line'], 'A', true); await w.page.evaluate(`(${typed})().classList.add('r10typed')`)
    await mark(w, ['.r10typed'], 'T', true)
    await shot(w, 'T0', await histClip(w)); await unmark(w)
    await w.page.evaluate(({ from, to }) => {
      const t = document.querySelector('.r10typed'); t.firstChild.textContent = t.firstChild.textContent.replace(from, to)
    }, { from: W.typed.today, to: W.typed.new })
    await mark(w, ['.r10line'], 'A', true); await mark(w, ['.r10typed'], 'T', true)
    await shot(w, 'T1', await histClip(w)); await unmark(w)
    console.log(await w.page.evaluate(() => [...document.querySelectorAll('.cw-txt')].map(e => e.textContent)))
  }
  if (w.errs.length) console.log(w.pre, w.errs)
  await w.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
