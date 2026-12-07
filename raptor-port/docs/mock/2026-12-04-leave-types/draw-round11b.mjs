// Chat 311 (7 Dec 26): the plan's §8 Q5 and Q7, drawn on the bid window as Saber (admin) tapping Ranger's Wed 9 Dec,
// over round 5's approved drawing of More ▾ (CL in EL's place, More ▾ eighth — D3203; Other leave last — D3227):
//   Q5-A1  Other leave picked: More lit "OTL ▾", the name box empty with its keys in it, a "Place" button at its right,
//          greyed while the box is empty (1)
//   Q5-A2  "Study leave" typed: the button lit (1); Enter or the iPhone's Done does the same
//   Q5-B   the same, no button: only Enter or Done places it
//   Q7-A1  More ▾ open: a tracked kind shows its figure at the row's right, as a leave button does — Ranger's EL 4 (1);
//          the kinds on trust show their code and name only
//   Q7-A2  a day that holds Ranger's EL: More lit "EL 4 ▾" (1)
//   Q7-B   More ▾ open with no figures (round 5's approved menu)
// Drawn over the running app by changing the page in the browser; nothing in the app changed.
// Words from words-r11.json beside this file (a fresh Fable's, D2441); missing, words-r11-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4311):
//   node draw-round11b.mjs      (ONLY=p|d; OUT_DIR / WORDS_DIR to read and write elsewhere)
// Pictures: img/r11-<d|p>-<name>.png, 2x.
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
const W = pick('words-r11.json') || pick('words-r11-draft.json')
const WHO = 'bane', DAY = '2026-12-09'   // Ranger: his EL 4 is typed (tracked), the new kinds on trust

async function open(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1', { timeout: 45000 })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector(`[data-testid="row-${WHO}"]`, { state: 'attached' })
  await page.waitForTimeout(800)
  const l = page.locator(`[data-testid="cell-${WHO}-${DAY}"]`).first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await page.waitForTimeout(300)
  const bx = await l.boundingBox()
  if (phone) await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
  else await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2)
  await page.waitForSelector('[data-testid="bid-picker"]')
  await page.waitForTimeout(700)
  await page.locator('[data-testid="bid-picker"] .who').first().click({ force: true }).catch(() => {})
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r11-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* a numbered dashed yellow box, its number on the left edge half-way down, clear of a figure or button at the right */
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const all = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!all.length) return
    const r = all.map(e => e.getBoundingClientRect())
    /* a lit button's own cyan ring stays in sight: its mark stands well outside it (Fable's page review, 7 Dec 26) */
    const pad = all.some(e => e.classList.contains('k311-lit')) ? 9 : 4
    const x = Math.min(...r.map(b => b.left)) - pad, y = Math.min(...r.map(b => b.top)) - pad
    const x2 = Math.max(...r.map(b => b.right)) + pad, y2 = Math.max(...r.map(b => b.bottom)) + pad
    const d = document.createElement('div')
    d.className = 'm311'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm311'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${x - 12}px;top:${y + (y2 - y) / 2 - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
/* every frame in one function sent into the page; it declares its own helpers (the page has no modules) */
const frame = (w, f) => w.page.evaluate(({ f, W }) => {
  const q = s => document.querySelector(s)
  const grid = q('[data-testid="bid-leave-grid"]')
  const el = q('[data-testid="bid-EL"]'), cl = q('[data-testid="bid-CL"]'), dots = q('[data-testid="bid-more"]')
  if (!grid || !el || !cl || !dots) return 'missing'
  const elFig = (el.querySelector('.lv-fig')?.textContent || '').trim()
  grid.insertBefore(cl, el); el.style.display = 'none'      // option B of D3203: CL in EL's place, More ▾ eighth
  const cs = getComputedStyle(el)
  const wrap = document.createElement('div'); wrap.setAttribute('data-mock', 'new'); wrap.style.cssText = 'position:relative;display:flex'
  const b = dots.cloneNode(true); b.removeAttribute('data-testid'); b.style.width = '100%'
  b.textContent = f.startsWith('Q5') ? 'OTL ▾' : f === 'Q7-A2' ? `EL ${elFig || '4'} ▾` : 'More ▾'
  const lc = getComputedStyle(cl.querySelector('.lv-code') || cl)
  b.style.fontSize = lc.fontSize; b.style.fontWeight = lc.fontWeight; b.style.whiteSpace = 'nowrap'; b.style.lineHeight = 'normal'
  b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; b.style.paddingTop = '0'; b.style.paddingBottom = '0'
  if (f.startsWith('Q5') || f === 'Q7-A2') {
    /* lit with the code (D3203): the lit leave button's own ring and the other-leave kinds' colours */
    b.classList.add('lv', 'k-care', 'lit', 'k311-lit')
    b.style.background = cs.backgroundColor; b.style.borderColor = cs.borderColor; b.style.color = cs.color
  }
  wrap.append(b); grid.append(wrap)
  if (f.startsWith('Q5')) {
    /* the name box: a row of its own under the leave buttons, in the remarks box's look (round 5, approved) */
    const rmk = q('[data-testid="bid-remarks"]').closest('.inped-rmk')
    const row = document.createElement('div'); row.className = 'bidsheet-row'; row.setAttribute('data-mock', 'new')
    row.style.display = 'flex'; row.style.gap = '8px'; row.style.alignItems = 'stretch'
    const box = rmk.cloneNode(true); box.classList.add('k311-name'); box.style.flex = '1 1 auto'; box.style.width = 'auto'
    box.querySelector('label')?.remove()
    const ta = box.querySelector('textarea'); ta.removeAttribute('id'); ta.removeAttribute('data-testid')
    ta.placeholder = W.hint; ta.value = f === 'Q5-A1' ? '' : W.typed; ta.style.width = '100%'
    /* the keys in the box: the app's cyan focus edge */
    ta.style.borderColor = '#3BC6E8'; ta.style.boxShadow = 'inset 0 0 0 1px #3BC6E8'
    row.append(box)
    if (f !== 'Q5-B') {
      /* the button at the box's right: the window's own "Pick a range" button, its word changed */
      const src = [...document.querySelectorAll('[data-testid="bid-picker"] button')].find(x => /Pick a range/.test(x.textContent))
      const p = src.cloneNode(true); p.removeAttribute('data-testid'); p.textContent = W.place; p.classList.add('k311-place')
      p.style.flex = 'none'; p.style.width = 'auto'; p.style.padding = '0 18px'
      if (f === 'Q5-A1') p.style.opacity = '.4'
      else { p.style.borderColor = '#3BC6E8'; p.style.color = '#3BC6E8' }
      row.append(p)
    }
    grid.closest('.bidsheet-row').after(row)
    return 'ok'
  }
  if (f === 'Q7-A2') return 'ok'
  /* the More ▾ menu, round 5's, lifted out of the window's clip beside it */
  const menu = document.createElement('div'); menu.className = 'bp-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('data-mock', 'new')
  for (const [code, name] of [['EL', 'Embarkation leave'], ['MRL', 'Marriage leave'], ['MAT', 'Maternity leave'], ['NPM', 'No-pay maternity leave'], ['SPL', 'Shared parental leave'], ['ADL', 'Adoption leave'], ['OTL', 'Other leave']]) {
    const row = document.createElement('button'); row.type = 'button'; row.className = 'dchip bp-menu-item'; row.setAttribute('role', 'menuitem')
    row.style.display = 'flex'; row.style.alignItems = 'center'
    const box = document.createElement('span'); box.textContent = code
    box.style.cssText = `display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:22px;padding:0 5px;border-radius:5px;font-size:11.5px;font-weight:700;border:1.5px solid ${cs.borderColor};background:${cs.backgroundColor};color:${cs.color}`
    const t = document.createElement('span'); t.textContent = name
    row.append(box, t)
    if (f === 'Q7-A1' && code === 'EL') {
      /* a tracked kind's figure at the row's right, in the leave button's own figure look */
      const fg = document.createElement('span'); fg.textContent = elFig || '4'; fg.className = 'k311-fig'
      /* a figure above zero: FCL's (CL's own is below zero today, its red) */
      const fl = q('[data-testid="bid-FCL"]')
      const fcs = getComputedStyle(fl.querySelector('.lv-fig') || fl)
      fg.style.cssText = `margin-left:auto;padding-left:14px;font-weight:700;color:${fcs.color}`
      row.append(fg)
      row.classList.add('k311-el')
    }
    menu.append(row)
  }
  menu.style.minWidth = '250px'
  const sheet = q('[data-testid="bid-picker"]')
  const holder = document.createElement('div'); holder.className = 'bidsheet'; holder.setAttribute('data-mock', 'holder')
  holder.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;overflow:visible;transform:none;z-index:100000;animation:none'
  sheet.parentElement.append(holder); holder.append(menu)
  menu.style.position = 'fixed'; menu.style.right = 'auto'; menu.style.bottom = 'auto'; menu.style.left = '0px'; menu.style.top = '0px'
  const want = b.getBoundingClientRect(), got = menu.getBoundingClientRect()
  menu.style.left = (want.right - got.width - got.left) + 'px'
  menu.style.top = (want.top - 6 - got.height - got.top) + 'px'
  return 'ok:' + elFig
}, { f, W })
const box = w => w.page.evaluate(() => {
  const els = [document.querySelector('[data-testid="bid-picker"]'), ...document.querySelectorAll('[data-mock]:not([data-mock="holder"])')]
  const rs = els.map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
  const x = Math.min(...rs.map(b => b.left)), y = Math.min(...rs.map(b => b.top))
  const x2 = Math.min(window.innerWidth, Math.max(...rs.map(b => b.right)) + 8), y2 = Math.min(window.innerHeight, Math.max(...rs.map(b => b.bottom)) + 8)
  return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), width: x2 - Math.max(0, x - 8), height: y2 - Math.max(0, y - 8) }
})

const MARK = { 'Q5-A1': ['.k311-name', '.k311-place'], 'Q5-A2': ['.k311-name', '.k311-place'], 'Q5-B': ['.k311-name'], 'Q7-A1': ['.k311-el'], 'Q7-A2': ['.k311-lit'], 'Q7-B': ['.bp-menu[data-mock] .bp-menu-item'] }
for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  for (const f of Object.keys(MARK)) {
    const w = await open(phone)
    const r = await frame(w, f)
    if (!String(r).startsWith('ok')) { console.log(f, r); await w.ctx.close(); continue }
    await w.page.waitForTimeout(250)
    const clip = await box(w)
    if (f !== 'Q7-B') await mark(w, MARK[f], '1')
    await shot(w, f, clip)
    console.log(w.pre, f, r, w.errs.length ? w.errs : '')
    await w.ctx.close()
  }
}
await browser.close()
console.log('done', JSON.stringify(W))
