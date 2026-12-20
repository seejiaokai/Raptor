// Chat 311 (7 Dec 26): the plan's §8 Q3 — the Balances page with the five new kinds (MRL, MAT, NPM, SPL, ADL; no Other
// leave box, his D3257), drawn on his iPhone and a desktop as Saber (admin). Every box but LVE drawn plain when nobody
// has typed it (on trust, his D3205), as the build will show it.
//   p-today   iPhone, today as built (untyped boxes amber), the list scrolled to its right end (CL last)
//   p-B       iPhone, B: a new kind's column only once someone has a figure — one MAT figure typed, for Drifter
//   (the phone's "Will build" pictures carry the heading "INCL. CARRIED", his D3259, built in this job)
//   p-A1      iPhone, A: five more columns after CL, the list scrolled to its right end, the names still pinned
//   p-A2      iPhone, A: the same pinched out (the page's own pinch, D1567) until the whole row fits the screen
//   d-A       desktop at his PC's width (1536): the five new columns after CL, all in view
// Drawn over the running app by changing the page in the browser; nothing in the app changed.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round11.mjs      (ONLY=p|d; OUT_DIR to write elsewhere)
// Pictures: img/r11-<d|p>-<name>.png, 2x.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = process.env.OUT_DIR || path.resolve(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4311}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const ONLY = process.env.ONLY || ''
const NEW5 = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']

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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r11-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight })
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    /* never under the phone's pinned name column: a box scrolled beneath it is out of sight */
    const pin = document.querySelector('.bp-cols > span:first-child')
    const floor = pin ? pin.getBoundingClientRect().right + 2 : 3
    const x = Math.max(floor, Math.min(...r.map(b => b.left)) - 5), y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.min(window.innerWidth - 3, Math.max(...r.map(b => b.right)) + 5), y2 = Math.min(window.innerHeight - 3, Math.max(...r.map(b => b.bottom)) + 5)
    const d = document.createElement('div')
    d.className = 'm311'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm311'
    b.textContent = n
    /* the badge on the mark's left edge, in the group heading's empty band, clear of every column heading
       (Fable's page review, 7 Dec 26) */
    const grp = document.querySelector('.bp-grp')?.getBoundingClientRect()
    const bt = grp && grp.top > y ? grp.top + grp.height / 2 - 12 : Math.max(2, y - 12)
    b.style.cssText = `position:fixed;left:${x - 12}px;top:${bt}px;min-width:24px;padding:0 5px;box-sizing:border-box;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m311').forEach(e => e.remove()))
/* on trust (D3205): an untyped box of every kind but LVE plain, not amber */
const trust = w => w.page.evaluate(phone => {
  const pg = document.querySelector('[data-testid="balances-page"]')
  if (phone) pg.querySelectorAll('.bp-oc .nt').forEach(e => e.classList.remove('nt'))
  else {
    const tb = pg.querySelector('table')
    const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
    const lve = ['OFFICIAL BAL', 'INCL. CARRIED FWD', 'PENDING APPROVAL', 'WAR BAL']
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]'))
      [...r.children].forEach((td, i) => { if (!lve.includes(heads[i])) td.querySelectorAll('.nt').forEach(e => e.classList.remove('nt')) })
  }
}, w.phone)
/* the five new kinds as more columns after CL, each box empty (nobody has typed) */
/* the phone's heading as he ruled it, built in this job (D3259): "INCL. CARRIED", not "CARRIED" */
const heading = w => w.page.evaluate(() => {
  const h = [...document.querySelectorAll('.bp-cols > span')].find(s => s.textContent.trim() === 'CARRIED')
  if (h) h.innerHTML = 'INCL.<br>CARRIED'
})
const addCols = (w, kinds = NEW5, fill = {}) => w.page.evaluate(({ kinds, phone, fill }) => {
  const pg = document.querySelector('[data-testid="balances-page"]')
  const blank = c => {
    c.classList.add('nk')
    c.querySelectorAll('.bp-opd').forEach(e => e.remove())
    c.querySelectorAll('input').forEach(e => { e.value = ''; e.classList.remove('nt'); e.removeAttribute('data-testid') })
    c.querySelectorAll('.bp-ro').forEach(e => { e.textContent = ''; e.classList.remove('nt') })
  }
  if (phone) {
    const z = pg.querySelector('.bp-zoom.bal')
    const cols = getComputedStyle(pg.querySelector('.bp-cols')).gridTemplateColumns
    z.querySelectorAll('.bp-cols, .bp-row').forEach(e => { e.style.gridTemplateColumns = cols + ' 54px'.repeat(kinds.length) })
    const head = pg.querySelector('.bp-cols')
    let at = head.lastElementChild
    for (const k of kinds) { const c = at.cloneNode(true); c.className = 'nkh'; c.textContent = k; at.after(c); at = c }
    for (const r of pg.querySelectorAll('.bp-row')) {
      const last = [...r.querySelectorAll(':scope > .bp-oc')].pop()
      if (!last) continue
      let a = last
      const pid = r.dataset.testid.slice(8)
      for (const k of kinds) {
        const c = last.cloneNode(true); c.classList.remove('sep'); blank(c)
        if (fill[pid]) c.querySelectorAll('input').forEach(e => { e.value = fill[pid] })
        a.after(c); a = c
      }
    }
  } else {
    const tb = pg.querySelector('table')
    const h1 = [...tb.querySelectorAll('tr.h1 th')].find(th => th.textContent.trim() === 'OTHER LEAVE')
    if (h1) h1.colSpan = 5 + kinds.length
    tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += kinds.length })
    const cl = [...tb.querySelectorAll('tr.h2 th.w-k')].pop()
    let at = cl
    for (const k of kinds) { const c = cl.cloneNode(true); c.textContent = k; c.classList.add('nkh'); at.after(c); at = c }
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      const td = r.children[11]
      if (!td) continue
      let a = td
      for (const k of kinds) { const c = td.cloneNode(true); blank(c); a.after(c); a = c }
    }
  }
}, { kinds, phone: w.phone, fill })
const toRight = w => w.page.evaluate(() => { const s = document.querySelector('[data-testid="bal-scroll"]'); s.scrollLeft = s.scrollWidth })
/* the page's own pinch is a CSS zoom on the list (BalancesPage zoom); pinched out until the whole row fits */
const pinchOut = w => w.page.evaluate(() => {
  const s = document.querySelector('[data-testid="bal-scroll"]'), z = s.querySelector('.bp-zoom')
  const f = s.clientWidth / z.scrollWidth
  z.style.zoom = String(f); s.scrollLeft = 0
  return f
})
const clip = w => w.page.evaluate(phone => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const top = (document.querySelector(phone ? '.bp-cols' : '.bp-table thead')).getBoundingClientRect().top - 8
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].slice(0, 9)
  const bottom = Math.min(window.innerHeight, rows.pop().getBoundingClientRect().bottom + 8)
  const x = Math.max(0, pg.left), right = phone ? window.innerWidth : Math.min(window.innerWidth, pg.right)
  return { x, y: top, width: right - x, height: bottom - top }
}, w.phone)

for (const phone of [false, true]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const w = await world(phone)
  await trust(w)
  if (phone) {
    await heading(w)
    await addCols(w); await w.page.waitForTimeout(100)
    await toRight(w); await w.page.waitForTimeout(150)
    await mark(w, ['.bp-cols .nkh', '.bp-row .nk'], '1')
    await shot(w, 'A1', await clip(w)); await unmark(w)
    console.log('pinch A', await pinchOut(w)); await w.page.waitForTimeout(150)
    await mark(w, ['.bp-cols .nkh', '.bp-row .nk'], '1')
    await shot(w, 'A2', await clip(w)); await unmark(w)
    await w.ctx.close()
    /* today, untouched (the amber edges as built), and its own pinch-out for the size compared */
    const t = await world(true)
    await toRight(t); await t.page.waitForTimeout(150)
    await shot(t, 'today', await clip(t))
    console.log('pinch today', await pinchOut(t))
    await t.ctx.close()
    /* B: a new kind's column only once someone has a figure — an admin has typed one MAT figure, for Drifter */
    const b = await world(true)
    await trust(b); await heading(b)
    await addCols(b, ['MAT'], { slipway: '10' }); await b.page.waitForTimeout(100)
    await toRight(b); await b.page.waitForTimeout(150)
    await mark(b, ['.bp-cols .nkh', '.bp-row .nk'], '1')
    await shot(b, 'B', await clip(b))
    await b.ctx.close()
    continue
  } else {
    await addCols(w); await w.page.waitForTimeout(100)
    await mark(w, ['th.nkh', 'td.nk'], '1')
    await shot(w, 'A', await clip(w)); await unmark(w)
  }
  if (w.errs.length) console.log(w.pre, w.errs)
  await w.ctx.close()
}
await browser.close()
console.log('done')
