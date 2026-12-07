// Chat 300 (7 Dec 26): round 9, the questions his D3264 (card E1 A, "Lock typed balances") left open, drawn on the
// running app as Ranger (member, id bane) and Saber (admin). Nothing in the app is changed: each picture changes the
// page in the browser.
//   E2  1 January (his D1489: each member types his new CCL, FCL, PL, EL and CL every 1 January)
//       A1  1 Jan 2027: the CCL and FCL he had locked open again, a slim line under the bar, the button lit
//       B1  1 Jan 2027: still locked; a tap on CCL says only an admin can change it
//   E3  a wrong locked figure
//       A1  desktop, the admin types the right CCL in Ranger's box (an admin's boxes are always open)
//       B1  iPhone, the locked tag with a button that asks the admins
//   E4  a figure an admin typed
//       A1  locked for him at once: a tap says who typed it
//       B1  his to change until he presses his own button: the box open, the button lit
//   E5  Undo of his own lock
//       A1  just locked: the top bar's Undo lit, his figures plain
//       B1  Undo greyed, its reason under it
// Words from words-r9.json beside this file (a fresh Fable's, D2441); missing, words-r9-draft.json.
// Run from a raptor-port/ that has its tools, against a built bundle on PORT (default 4180):
//   node draw-round9.mjs      (ONLY=p|d for one device; OUT_DIR / WORDS_DIR to read and write elsewhere)
// Pictures: img/r9-<d|p>-<name>.png, 2x.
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
const T = id => `[data-testid="${id}"]`
const ONLY = process.env.ONLY || ''
const pick = f => existsSync(path.join(WDIR, f)) ? JSON.parse(readFileSync(path.join(WDIR, f), 'utf8')) : null
const W = { btn: 'Lock typed balances', btnPhone: 'Lock balances', ...(pick('words-r9.json') || pick('words-r9-draft.json')) }

async function world(phone, user, pass, when) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date(when || '2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)) })
  await page.goto(BASE + '/?fresh=1', { timeout: 45000, waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#luser')
  await page.fill('#luser', user); await page.fill('#lpass', pass)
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
  await page.locator(T('bal-row-bane')).first().scrollIntoViewIfNeeded()
  return w
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r9-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => {
      const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth
    })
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

/* his row as the build would show it (D3205 on trust: an untyped box plain, no amber); figures as given; the pending
   badges of the demo's own requests taken off his other-leave columns so only what the card is about shows */
const row = (w, vals) => w.page.evaluate(vals => {
  const pg = document.querySelector('[data-testid="balances-page"]')
  pg.querySelectorAll('.nt').forEach(e => {
    const id = e.dataset.testid || e.closest('[data-testid]')?.dataset.testid || ''
    if (!/^bal-(LVE|cf|war)-/.test(id)) e.classList.remove('nt')
  })
  document.querySelectorAll('[data-testid^="bal-opd-"][data-testid$="-bane"]').forEach(e => e.remove())
  for (const [k, v] of Object.entries(vals)) {
    const el = document.querySelector(`[data-testid="bal-${k}-bane"]`)
    if (!el) continue
    if (el.tagName === 'INPUT') el.value = v; else el.textContent = v
  }
  pg.querySelectorAll('span').forEach(s => { if (s.children.length === 0 && s.textContent === 'CARRIED') s.innerHTML = 'INCL.<br>CARRIED' })
}, vals)
/* locked: the figure read plain, as round 8's A4 drew it */
const plain = (w, kinds) => w.page.evaluate(kinds => {
  for (const k of kinds) {
    const i = document.querySelector(`[data-testid="bal-${k}-bane"]`)
    if (!i || i.tagName !== 'INPUT') continue
    const host = i.closest('.bp-fb') || i
    const r = document.createElement('span')
    r.className = 'bp-ro' + (k === 'LVE' ? '' : ' sm') + (i.value === '0' ? ' z' : '')
    r.style.position = 'relative'
    r.textContent = i.value
    r.dataset.r9 = k
    host.replaceWith(r)
  }
}, kinds)
/* the member's button on the page's bar, as E1's A1 */
const button = (w, label) => w.page.evaluate(label => {
  document.querySelectorAll('.r9btn').forEach(e => e.remove())
  const bar = document.querySelector('[data-testid="balances-page"] .bp-bar')
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'bp-btn r9btn'
  b.style.cssText = 'background:var(--accent,#3bc6e8);color:var(--accent-ink,#06222b);border-color:var(--accent,#3bc6e8);flex:none'
  b.textContent = label
  bar.append(b)
}, label)
/* the slim grey line under the bar, the look of "Only leave after post-in is deducted." */
const line = (w, words) => w.page.evaluate(words => {
  const bar = document.querySelector('[data-testid="balances-page"] .bp-bar')
  const d = document.createElement('div')
  d.className = 'bp-pi r9line'
  d.style.color = '#e6edf3'
  d.textContent = words
  bar.after(d)
}, words)
/* the app's grey tag on a plain figure (round 8's A4); with a button inside when asked */
const tag = (w, kind, words, btn) => w.page.evaluate(({ kind, words, btn }) => {
  document.querySelectorAll('.r9tap').forEach(e => e.remove())
  const r = document.querySelector(`[data-r9="${kind}"]`) || document.querySelector(`[data-testid="bal-${kind}-bane"]`)?.closest('.bp-fb')
  if (!r) return
  const t = document.createElement('span')
  t.className = 'bp-err bp-blocked r9tap'
  t.textContent = words
  if (btn) {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'r9ask'
    b.textContent = btn
    b.style.cssText = 'margin-left:8px;padding:2px 8px;border-radius:7px;border:1px solid rgba(59,198,232,.55);background:rgba(59,198,232,.14);color:#5fd0e6;font:600 12px/18px system-ui;pointer-events:auto'
    t.append(b)
  }
  r.append(t)
  { const rr = t.getBoundingClientRect(), over = rr.right - (window.innerWidth - 6); if (over > 0) t.style.transform = `translateX(${-over}px)` }
}, { kind, words, btn })
const side = (w, kind, at = 150) => w.page.evaluate(({ kind, at }) => {
  const hs = document.querySelector('[data-testid="bal-scroll"]')
  if (!hs) return
  const b = (document.querySelector(`[data-r9="${kind}"]`) || document.querySelector(`[data-testid="bal-${kind}-bane"]`))?.getBoundingClientRect()
  if (b) hs.scrollLeft += b.left - at
}, { kind, at })
const pageClip = (w, fromTop) => w.page.evaluate(fromTop => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const tagB = document.querySelector('.r9tap')?.getBoundingClientRect()
  const top = fromTop ? 0 : Math.max(0, pg.top)
  const bottom = Math.max(r.bottom + 40, tagB ? tagB.bottom + 16 : 0)
  return { x: Math.max(0, pg.left), y: top, width: Math.min(window.innerWidth, pg.right) - Math.max(0, pg.left), height: Math.min(window.innerHeight, bottom) - top }
}, fromTop)
const done = async w => { if (w.errs.length) console.log(w.pre, w.errs); await w.ctx.close() }

if (ONLY !== 'd') {
  // E2: 1 January 2027
  {
    const w = await world(true, 'us', 'us', '2027-01-01T09:00:00+08:00')
    await row(w, { LVE: '49', cf: '13', war: '49', CCL: '5', FCL: '3', PL: '', EL: '', CL: '' })
    await plain(w, ['LVE', 'cf'])
    await side(w, 'CCL', 150)
    await line(w, W.newYear); await button(w, W.btnPhone)
    await mark(w, ['.r9line'], 'A1'); await mark(w, ['[data-testid="bal-CCL-bane"]', '[data-testid="bal-FCL-bane"]'], 'A1'); await mark(w, ['.r9btn'], 'A1')
    await shot(w, 'E2-A1', await pageClip(w, true)); await unmark(w)
    await w.page.evaluate(() => document.querySelectorAll('.r9line, .r9btn').forEach(e => e.remove()))
    await plain(w, ['CCL', 'FCL'])
    await tag(w, 'CCL', W.fixed)
    await mark(w, ['[data-r9="CCL"]', '[data-r9="FCL"]', '.r9tap'], 'B1')
    await shot(w, 'E2-B1', await pageClip(w, true)); await unmark(w)
    await done(w)
  }
  // E3 B, E4, E5 on the member's phone, 4 Dec 26
  {
    const w = await world(true, 'us', 'us')
    await row(w, { LVE: '24', cf: '0', war: '21.5', CCL: '5', FCL: '', PL: '', EL: '', CL: '' })
    // E5: just locked — the top bar's Undo lit; then greyed with its reason
    await plain(w, ['LVE', 'cf', 'CCL'])
    await w.page.evaluate(() => { const u = document.getElementById('undoBtn'); if (u) { u.disabled = false; u.style.opacity = '1' } })
    await mark(w, ['#undoBtn'], 'A1'); await mark(w, ['[data-r9="LVE"]', '[data-r9="cf"]'], 'A1')
    await shot(w, 'E5-A1', await pageClip(w, true)); await unmark(w)
    await w.page.evaluate(words => {
      const u = document.getElementById('undoBtn'); if (!u) return
      u.disabled = true; u.style.opacity = ''
      const b = u.getBoundingClientRect()
      const t = document.createElement('span')
      t.className = 'bp-err bp-blocked r9undo'
      t.textContent = words
      /* the grey tag's look, written out: outside the Balances page its own style does not reach */
      t.style.cssText = `position:fixed;top:${b.bottom + 8}px;right:8px;left:auto;z-index:9000;max-width:260px;white-space:normal;background:#1c2128;border:1px solid #3a434e;border-radius:9px;padding:7px 11px;color:#c9d3de;font:400 13.5px/1.4 system-ui;box-shadow:0 6px 18px rgba(0,0,0,.5)`
      document.body.append(t)
    }, W.undoNo)
    await mark(w, ['#undoBtn', '.r9undo'], 'B1')
    await shot(w, 'E5-B1', await pageClip(w, true)); await unmark(w)
    await w.page.evaluate(() => document.querySelectorAll('.r9undo').forEach(e => e.remove()))
    // E3 B: the locked tag asks the admins
    await side(w, 'CCL', 150)
    await tag(w, 'CCL', W.fixed, W.askAdmin)
    await mark(w, ['[data-r9="CCL"]', '.r9tap'], 'B1')
    await shot(w, 'E3-B1', await pageClip(w)); await unmark(w)
    // E4 A: a figure an admin typed, locked for him at once
    await tag(w, 'CCL', W.byAdmin)
    await mark(w, ['[data-r9="CCL"]', '.r9tap'], 'A1')
    await shot(w, 'E4-A1', await pageClip(w)); await unmark(w)
    await done(w)
  }
  // E4 B: his to change until he presses his own button
  {
    const w = await world(true, 'us', 'us')
    await row(w, { LVE: '24', cf: '0', war: '21.5', CCL: '5', FCL: '', PL: '', EL: '', CL: '' })
    await plain(w, ['LVE', 'cf'])
    await side(w, 'CCL', 150)
    await button(w, W.btnPhone)
    await mark(w, ['[data-testid="bal-CCL-bane"]'], 'B1'); await mark(w, ['.r9btn'], 'B1')
    await shot(w, 'E4-B1', await pageClip(w)); await unmark(w)
    await done(w)
  }
}
if (ONLY !== 'p') {
  // E3 A: desktop, the admin types the right CCL in Ranger's box
  const w = await world(false, 'ad', 'a')
  await row(w, { LVE: '24', cf: '0', war: '21.5', CCL: '5', FCL: '', PL: '', EL: '', CL: '' })
  const ccl = w.page.locator(T('bal-CCL-bane')).first()
  await ccl.click(); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type('6')
  await w.page.waitForTimeout(150)
  await mark(w, [T('bal-CCL-bane')], 'A1')
  await shot(w, 'E3-A1', await pageClip(w)); await unmark(w)
  await done(w)
}
await browser.close()
console.log('done', JSON.stringify(W))
