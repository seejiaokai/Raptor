// Chat 262 (5 Dec 26): card E1 redrawn on his ideas of 5 Dec, typed in this chat. He asked for a "Save and lock" button
// that a member presses after typing, a figure kept even when that button is never pressed, and the carried-forward box
// left empty and amber after Official bal is typed, asking to be filled, never filled with 0 by itself.
// The new recommended way, A:
//   A1  Official bal 24 and CCL 5 typed and kept (War bal counts them at once); carried forward still empty, amber;
//       the page's Save and lock button lit
//   A2  the button pressed with carried forward empty: nothing locks; the app's refusal tag at that box
//   A3  carried forward typed 0; the button pressed: the question at the button names every figure
//   A4  locked: the figures read plain, the button gone; a tap on CCL says why it does not open
// B (the question at each box) and C (today's way) reuse round 8's pictures (draw-round8.mjs).
// Drawn over the running app by changing the page in the browser; nothing in the app is changed. Signed in as Ranger
// (member, id bane), "Lock for members" off. The words come from words-r8b.json beside this file (a fresh Fable's,
// D2441); missing, the drafts below.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round8b.mjs      (ONLY=p|d for one device)
// Pictures: img/r8b-<d|p>-<name>.png, 2x.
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
const DRAFT = {
  btn: 'Save and lock',
  cfFirst: 'Type carried forward first, 0 if none.',
  q: 'Save and lock LVE 24 (incl. 0 carried) and CCL 5?',
  sub: 'After this, only an admin can change them.',
  yes: 'Save and lock', no: 'Not yet',
  fixed: 'Saved. Only an admin can change it.',
}
const wf = path.join(here, 'words-r8b.json')
const W = { ...DRAFT, ...(existsSync(wf) ? JSON.parse(readFileSync(wf, 'utf8')) : {}) }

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
  await page.fill('#luser', 'us'); await page.fill('#lpass', 'us')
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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r8b-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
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

/* his row as the build would show it: every untyped box but LVE's plain (on trust, D3205); Official bal 24 and CCL 5
   typed and kept, so War bal counts them (24 less his 2.5 pending); carried forward still empty with the amber dashed
   edge a never-typed box wears (D2746), no words (D2823) */
async function typed(w) {
  await w.page.evaluate(() => {
    const pg = document.querySelector('[data-testid="balances-page"]')
    pg.querySelectorAll('.nt').forEach(e => {
      const id = e.dataset.testid || e.closest('[data-testid]')?.dataset.testid || ''
      if (!/^bal-(LVE|cf|war)-/.test(id)) e.classList.remove('nt')
    })
    const set = (id, v, nt) => { const i = document.querySelector(`[data-testid="${id}"]`); if (i) { i.value = v; i.classList.toggle('nt', !!nt) } }
    set('bal-LVE-bane', '24'); set('bal-cf-bane', '', true); set('bal-CCL-bane', '5')
    for (const k of ['FCL', 'PL', 'EL', 'CL']) set(`bal-${k}-bane`, '')
    const war = document.querySelector('[data-testid="bal-war-bane"]')
    if (war) war.textContent = '21.5'
    /* the phone's heading as his D3259 has it (5 Dec 26): "INCL. CARRIED", on two lines as "OFFICIAL BAL" is */
    pg.querySelectorAll('span').forEach(s => { if (s.children.length === 0 && s.textContent === 'CARRIED') s.innerHTML = 'INCL.<br>CARRIED' })
  })
}
const cfTyped = w => w.page.evaluate(() => {
  const i = document.querySelector('[data-testid="bal-cf-bane"]')
  if (i) { i.value = '0'; i.classList.remove('nt'); i.classList.add('z') }
})
/* the button on the page's bar, in the app's main-button colours, at the bar's right (the page's one row of controls) */
async function button(w, label) {
  await w.page.evaluate(({ label }) => {
    document.querySelectorAll('.r8btn').forEach(e => e.remove())
    const bar = document.querySelector('[data-testid="balances-page"] .bp-bar')
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'bp-btn r8btn'
    b.style.cssText = 'background:var(--accent,#3bc6e8);color:var(--accent-ink,#06222b);border-color:var(--accent,#3bc6e8);flex:none'
    b.textContent = label
    bar.append(b)
  }, { label })
  await w.page.waitForTimeout(150)
}
/* the question hanging from the button (the app's own question card, D1626) */
async function ask(w) {
  await w.page.evaluate(W => {
    const b = document.querySelector('.r8btn').getBoundingClientRect()
    const c = document.createElement('div')
    c.className = 'askcard ac-below r8ask'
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
    const edge = Math.min(window.innerWidth, document.querySelector('[data-testid="balances-page"]').getBoundingClientRect().right)
    const left = Math.max(8, Math.min(edge - cw - 40, b.left + b.width / 2 - cw / 2))
    c.style.left = left + 'px'; c.style.top = (b.bottom + 9) + 'px'
    c.style.setProperty('--ac-px', (b.left + b.width / 2 - left) + 'px')
  }, W)
  await w.page.waitForTimeout(150)
}
/* the app's refusal tag at the empty carried-forward box (where today's "Type the Official bal first" hangs) */
const cfTag = (w, on) => w.page.evaluate(({ on, words }) => {
  document.querySelectorAll('.r8cf').forEach(e => e.remove())
  if (!on) return
  const host = document.querySelector('[data-testid="bal-cf-bane"]')?.closest('.bp-fb')
  if (!host) return
  const t = document.createElement('span')
  t.className = 'bp-err r8cf'
  t.style.cssText = 'left:0;right:auto'
  t.textContent = words
  host.append(t)
  { const rr = t.getBoundingClientRect(), over = rr.right - (window.innerWidth - 6); if (over > 0) t.style.transform = `translateX(${-over}px)` }
}, { on, words: W.cfFirst })
/* locked: the figures read plain, as the app draws a figure he cannot type in (no padlock: that means the admin's switch) */
const fixAll = w => w.page.evaluate(() => {
  document.querySelectorAll('.r8btn, .r8ask, .r8cf').forEach(e => e.remove())
  for (const [id, v] of [['bal-LVE-bane', '24'], ['bal-cf-bane', '0'], ['bal-CCL-bane', '5']]) {
    const i = document.querySelector(`[data-testid="${id}"]`)
    if (!i || i.tagName !== 'INPUT') continue
    const host = i.closest('.bp-fb') || i
    const r = document.createElement('span')
    r.className = 'bp-ro' + (id === 'bal-cf-bane' ? ' sm' : '') + (v === '0' ? ' z' : '')
    r.style.position = 'relative'
    r.textContent = v
    r.dataset.r8 = id
    host.replaceWith(r)
  }
})
async function tapKept(w) {
  await w.page.evaluate(words => {
    const r = document.querySelector('[data-r8="bal-CCL-bane"]')
    const t = document.createElement('span')
    t.className = 'bp-err bp-blocked r8tap'
    t.textContent = words
    r.append(t)
    { const rr = t.getBoundingClientRect(), over = rr.right - (window.innerWidth - 6); if (over > 0) t.style.transform = `translateX(${-over}px)` }
  }, W.fixed)
  await w.page.waitForTimeout(150)
}
const rowClipPhone = w => w.page.evaluate(() => {
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const top = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect().top
  const card = document.querySelector('.r8ask')?.getBoundingClientRect()
  const tag = document.querySelector('.r8cf, .r8tap')?.getBoundingClientRect()
  const bottom = Math.max(r.bottom + 40, card ? card.bottom + 16 : 0, tag ? tag.bottom + 16 : 0)
  return { x: 0, y: Math.max(0, top), width: 402, height: Math.min(874, bottom) - Math.max(0, top) }
})
const clipDesk = w => w.page.evaluate(() => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const card = document.querySelector('.r8ask')?.getBoundingClientRect()
  const tag = document.querySelector('.r8cf, .r8tap')?.getBoundingClientRect()
  const bottom = Math.max(r.bottom + 30, card ? card.bottom + 16 : 0, tag ? tag.bottom + 16 : 0)
  return { x: Math.max(0, pg.left), y: Math.max(0, pg.top), width: Math.min(1536, pg.right) - Math.max(0, pg.left), height: Math.min(864, bottom) - Math.max(0, pg.top) }
})
const side = (w, sel, at = 230) => w.page.evaluate(({ sel, at }) => {
  const hs = document.querySelector('[data-testid="bal-scroll"]')
  if (!hs) return
  if (!sel) { hs.scrollLeft = 0; return }
  const b = document.querySelector(sel)?.getBoundingClientRect()
  if (b) hs.scrollLeft += b.left - at
}, { sel, at })

const lveBox = '[data-testid="bal-LVE-bane"]', cfBox = '[data-testid="bal-cf-bane"]', cclBox = '[data-testid="bal-CCL-bane"]'
for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const w = await world(phone)
  const row = w.page.locator(T('bal-row-bane'))
  if (!(await row.count())) { console.log('no row for bane'); await w.ctx.close(); continue }
  await row.scrollIntoViewIfNeeded()
  const clip = phone ? rowClipPhone : clipDesk
  // A1: typed and kept, carried forward still amber, the button lit
  await typed(w); await button(w, W.btn)
  await mark(w, [cfBox], 'A1'); await mark(w, ['.r8btn'], 'A1')
  await shot(w, 'A1', await clip(w)); await unmark(w)
  // A2: pressed with carried forward empty: nothing locks, the tag at that box
  await cfTag(w, true)
  await mark(w, [cfBox, '.r8cf'], 'A2')
  await shot(w, 'A2', await clip(w)); await unmark(w); await cfTag(w, false)
  // A3: carried forward typed 0, pressed: the question at the button
  await cfTyped(w); await ask(w)
  await mark(w, ['.r8ask'], 'A3')
  await shot(w, 'A3', await clip(w)); await unmark(w)
  // A4: locked, the button gone; a tap on CCL
  await fixAll(w)
  if (phone) await side(w, '[data-r8="bal-CCL-bane"]', 150)
  await tapKept(w)
  await mark(w, ['[data-r8="bal-CCL-bane"]', '.r8tap'], 'A4')
  await shot(w, 'A4', await clip(w)); await unmark(w)
  if (w.errs.length) console.log(w.pre, w.errs)
  await w.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
