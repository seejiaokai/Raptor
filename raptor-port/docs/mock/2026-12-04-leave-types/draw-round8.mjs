// Chat 262 (4 Dec 26): pictures for his Q10 idea (relayed by chat 267, the coordinator): a member types the balances he
// knows and presses one button that saves them and fixes them; after that only an admin can change them. Drawn over the
// running app by changing the page in the browser; nothing in the app is changed. Signed in as Ranger (member, id bane),
// "Lock for members" off, his LVE and CCL empty, LVE 24 and CCL 5 typed.
//   s1   his row with the two figures typed, the button on the page's bar (1)
//   s2   the question hanging from the button (2)
//   s3   after: the two boxes fixed with a padlock and the line saying so (3); FCL still open
//   b    the button in his other wording (B), the bar only
//   undo (desktop) the top bar's Undo greyed with its words
// The words come from words-r8.json beside this file (a fresh Fable's, D2441); missing, the drafts below.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round8.mjs      (ONLY=p|d for one device)
// Pictures: img/r8-<d|p>-<name>.png, 2x.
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
  btn: 'Save and lock', btnPhone: 'Save and lock',
  btnB: 'Lock typed balances', btnBPhone: 'Lock balances',
  q: 'Save and lock LVE 24 and CCL 5?', sub: 'After this, only an admin can change them.',
  yes: 'Save and lock', no: 'Not yet',
  fixed: 'Saved. Only an admin can change it.',
  undo: "Saved balances can't be undone. Ask an admin to change them.",
  count: false,
}
const wf = path.join(here, 'words-r8.json')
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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r8-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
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

/* his row as the build would show it: every untyped box but LVE's plain (on trust, D3205); LVE and CCL empty first, then
   24 and 5 typed into them and not yet kept */
async function typed(w) {
  await w.page.evaluate(() => {
    const pg = document.querySelector('[data-testid="balances-page"]')
    pg.querySelectorAll('.nt').forEach(e => {
      const id = e.dataset.testid || e.closest('[data-testid]')?.dataset.testid || ''
      if (!/^bal-(LVE|cf|war)-/.test(id)) e.classList.remove('nt')
    })
    const set = (id, v) => { const i = document.querySelector(`[data-testid="${id}"]`); if (i) { i.value = v; i.classList.remove('nt') } }
    set('bal-LVE-bane', '24'); set('bal-cf-bane', '0'); set('bal-CCL-bane', '5')
    for (const k of ['FCL', 'PL', 'EL', 'CL']) set(`bal-${k}-bane`, '')
  })
}
/* a quiet line under each box typed and not yet kept (the coordinator's Fable: the boxes themselves say it, never a count) */
async function waiting(w, on) {
  await w.page.evaluate(({ on, words }) => {
    document.querySelectorAll('.r8wait').forEach(e => e.remove())
    if (!on) return
    for (const id of ['bal-LVE-bane', 'bal-CCL-bane']) {
      const i = document.querySelector(`[data-testid="${id}"]`)
      const host = i?.closest('.bp-fb')
      if (!host) continue
      const t = document.createElement('span')
      t.className = 'r8wait'
      t.textContent = words
      t.style.cssText = 'position:absolute;top:calc(100% + 2px);right:0;white-space:nowrap;font:600 10.5px/1.2 system-ui;color:#9aa5b1;z-index:6;pointer-events:none'
      host.append(t)
    }
  }, { on, words: W.wait })
  await w.page.waitForTimeout(120)
}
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
/* the question hanging from the button (the app's own question card, D1626): below it, its pointer at the button's middle */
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
    const left = Math.max(8, Math.min(window.innerWidth - cw - 8, b.left + b.width / 2 - cw / 2))
    c.style.left = left + 'px'; c.style.top = (b.bottom + 9) + 'px'
    c.style.setProperty('--ac-px', (b.left + b.width / 2 - left) + 'px')
  }, W)
  await w.page.waitForTimeout(150)
}
/* after: LVE (and its carried forward) and CCL read only, as the app draws a figure he cannot type in — no padlock and
   no "Locked" (those mean the admin's switch); a tap on one shows its line in the box's grey tag */
async function fixed(w) {
  await w.page.evaluate(() => {
    document.querySelectorAll('.r8btn, .r8ask, .r8wait').forEach(e => e.remove())
    for (const [id, v] of [['bal-LVE-bane', '24'], ['bal-cf-bane', '0'], ['bal-CCL-bane', '5']]) {
      const i = document.querySelector(`[data-testid="${id}"]`)
      if (!i) continue
      const host = i.closest('.bp-fb') || i
      const r = document.createElement('span')
      r.className = 'bp-ro' + (id === 'bal-cf-bane' ? ' sm' : '') + (v === '0' ? ' z' : '')
      r.style.position = 'relative'
      r.textContent = v
      r.dataset.r8 = id
      host.replaceWith(r)
    }
  })
  await w.page.waitForTimeout(200)
}
async function tapLine(w) {
  await w.page.evaluate(words => {
    const r = document.querySelector('[data-r8="bal-CCL-bane"]')
    const t = document.createElement('span')
    t.className = 'bp-err bp-blocked r8tap'
    t.style.cssText = 'left:auto;right:0'
    t.textContent = words
    r.append(t)
  }, W.fixed)
  await w.page.waitForTimeout(150)
}
const rowClipPhone = w => w.page.evaluate(() => {
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const top = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect().top
  const card = document.querySelector('.r8ask')?.getBoundingClientRect()
  const bottom = Math.max(r.bottom + 40, card ? card.bottom + 16 : 0)
  return { x: 0, y: Math.max(0, top), width: 402, height: Math.min(874, bottom) - Math.max(0, top) }
})
const clipDesk = w => w.page.evaluate(() => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const card = document.querySelector('.r8ask')?.getBoundingClientRect()
  const bottom = Math.max(r.bottom + 30, card ? card.bottom + 16 : 0)
  return { x: Math.max(0, pg.left), y: Math.max(0, pg.top), width: Math.min(1536, pg.right) - Math.max(0, pg.left), height: Math.min(864, bottom) - Math.max(0, pg.top) }
})
/* War bal follows the saved LVE only: empty-dashed until LVE is kept, then 24 less his 2.5 pending; LVE's own box amber
   dashed while empty (never typed, D2746) */
const lveLook = (w, saved) => w.page.evaluate(saved => {
  const war = document.querySelector('[data-testid="bal-war-bane"]')
  if (war) war.innerHTML = saved ? '21.5' : '<span class="bp-ro nt"></span>'
  const lve = document.querySelector('[data-testid="bal-LVE-bane"]')
  if (lve && lve.tagName === 'INPUT') lve.classList.toggle('nt', lve.value === '')
}, saved)
/* on a phone the page scrolls sideways: bring one of his boxes into view (null: back to LVE) */
const side = (w, sel) => w.page.evaluate(sel => {
  const hs = document.querySelector('[data-testid="bal-scroll"]')
  if (!hs) return
  if (!sel) { hs.scrollLeft = 0; return }
  const b = document.querySelector(sel)?.getBoundingClientRect()
  if (b) hs.scrollLeft += b.left - 230
}, sel)
const rowSels = ['[data-testid="bal-LVE-bane"]', '[data-testid="bal-cf-bane"]', '[data-testid="bal-CCL-bane"]']
const fixedSels = ['[data-r8="bal-LVE-bane"]', '[data-r8="bal-cf-bane"]', '[data-r8="bal-CCL-bane"]']

for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  const w = await world(phone)
  const row = w.page.locator(T('bal-row-bane'))
  if (!(await row.count())) { console.log('no row for bane'); await w.ctx.close(); continue }
  /* his own row in view: on a phone the page scrolls sideways, LVE's boxes first */
  await row.scrollIntoViewIfNeeded()
  await typed(w)
  const clip = phone ? rowClipPhone : clipDesk
  // s0: nothing typed yet: the button greyed
  await w.page.evaluate(() => { for (const id of ['bal-LVE-bane', 'bal-cf-bane', 'bal-CCL-bane']) { const i = document.querySelector(`[data-testid="${id}"]`); if (i) i.value = '' } })
  await button(w, phone ? W.btnPhone : W.btn)
  await w.page.evaluate(() => { const b = document.querySelector('.r8btn'); b.disabled = true; b.style.opacity = '.45'; b.style.cursor = 'default' })
  await lveLook(w, false)
  await mark(w, ['.r8btn'], '1')
  await shot(w, 's0', await clip(w))
  await unmark(w)
  // s1: typed, each typed box saying it is not kept yet, the button lit
  await typed(w)
  await waiting(w, true)
  await lveLook(w, false)
  await button(w, phone ? W.btnPhone : W.btn)
  await mark(w, ['.r8btn'], '1')
  await mark(w, [...rowSels, '.r8wait'], '2')
  await shot(w, 's1', await clip(w))
  await unmark(w)
  if (phone) {
    await side(w, '[data-testid="bal-CCL-bane"]')
    await mark(w, ['.r8btn'], '1')
    await mark(w, ['[data-testid="bal-CCL-bane"]', '.r8wait'], '2')
    await shot(w, 's1c', await clip(w))
    await unmark(w)
    await side(w, null)
  }
  // s2: the question at the button
  await ask(w)
  await mark(w, ['.r8ask'], '3')
  await shot(w, 's2', await clip(w))
  await unmark(w)
  // b: his other wording, the bar only
  await w.page.evaluate(() => document.querySelectorAll('.r8ask').forEach(e => e.remove()))
  await button(w, phone ? W.btnBPhone : W.btnB)
  await mark(w, ['.r8btn'], 'B')
  await shot(w, 'b', await clip(w))
  await unmark(w)
  // s3: after: read only; then a tap on CCL
  await fixed(w)
  await lveLook(w, true)
  await mark(w, fixedSels, '4')
  await shot(w, 's3', await clip(w))
  await unmark(w)
  if (phone) await side(w, '[data-r8="bal-CCL-bane"]')
  await tapLine(w)
  await mark(w, ['[data-r8="bal-CCL-bane"]', '.r8tap'], '5')
  await shot(w, 's4', await clip(w))
  await unmark(w)
  // undo: the top bar's Undo greyed, its words shown as its hover shows them (desktop)
  if (!phone) {
    await w.page.evaluate(W => {
      const u = document.querySelector('#undoBtn')
      if (!u) return
      u.disabled = true
      const r = u.getBoundingClientRect()
      const tip = document.createElement('div')
      tip.className = 'r8tip'
      tip.textContent = W.undo
      tip.style.cssText = `position:fixed;left:${r.left}px;top:${r.bottom + 8}px;max-width:320px;padding:7px 10px;background:#1d242c;border:1px solid #3a4652;border-radius:7px;color:#e6edf3;font:500 12.5px/1.35 system-ui;z-index:99998`
      document.body.append(tip)
    }, W)
    await mark(w, ['#undoBtn', '.r8tip'], '6')
    const c = await w.page.evaluate(() => {
      const u = document.querySelector('#undoBtn').getBoundingClientRect()
      const t = document.querySelector('.r8tip').getBoundingClientRect()
      const x = Math.max(0, Math.min(u.left, t.left) - 200)
      return { x, y: 0, width: Math.min(1536 - x, Math.max(u.right, t.right) + 200 - x), height: t.bottom + 24 }
    })
    await shot(w, 'undo', c)
    await unmark(w)
  }
  if (w.errs.length) console.log(w.pre, w.errs)
  await w.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
