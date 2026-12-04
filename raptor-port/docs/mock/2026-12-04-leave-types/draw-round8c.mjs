// Chat 262 (5 Dec 26): his D3260 drawn for card E1. While "Lock for members" is on, the admin can unlock one person, as
// when a new member joins; the one switch stays.
//   U1  the admin (Saber), the switch on, opens Ranger's window: beside "Locked for members", a button to unlock him alone
//   U2  pressed: the line says he is open, the button locks him again
//   U3  Ranger (member) on his Balances page: the lock line says it is open for him; his boxes open, others' read only;
//       Official bal typed, carried forward amber, his Save and lock button lit (E1 A)
// The switch is turned on with the app's own control; the rest is drawn over the running app by changing the page in
// the browser — nothing in the app is changed. Words from words-r8c.json beside this file (a fresh Fable's, D2441);
// missing, the drafts below.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round8c.mjs      (ONLY=p|d for one device)
// Pictures: img/r8c-<d|p>-<name>.png, 2x.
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
  unlock: 'Unlock Ranger',
  open: 'Open for Ranger',
  lockOne: 'Lock Ranger',
  member: 'Locked by admin, open for you',
  btn: 'Save and lock',
}
const wf = path.join(here, 'words-r8c.json')
const W = { ...DRAFT, ...(existsSync(wf) ? JSON.parse(readFileSync(wf, 'utf8')) : {}) }
const LOCK_SVG = '<svg viewBox="0 0 11 13" width="11" height="13" aria-hidden="true"><rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5.5V4a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
const OPEN_SVG = '<svg viewBox="0 0 11 13" width="11" height="13" aria-hidden="true"><rect x="1" y="5.5" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 5.5V4a2.5 2.5 0 0 1 4.9-.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'

async function world(phone, user, pass) {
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
  return w
}
const tap = async (w, sel) => { const l = w.page.locator(sel).first(); if (w.phone) await l.tap(); else await l.click() }
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r8c-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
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
/* the window's top, down to the end of its balances */
const winClip = w => w.page.evaluate(() => {
  const win = document.querySelector('[data-testid="person-window"]').getBoundingClientRect()
  const end = (document.querySelector('[data-testid="pw-year"]') || document.querySelector('[data-testid="pw-list"]'))?.getBoundingClientRect()
  const top = Math.max(0, win.top - 8), bottom = Math.min(window.innerHeight, end ? end.top - 4 : win.bottom + 8)
  return { x: Math.max(0, win.left - 8), y: top, width: Math.min(window.innerWidth, win.right + 8) - Math.max(0, win.left - 8), height: bottom - top }
})
/* the admin's button beside the lock line, in the app's small-button look */
const adminLine = (w, state) => w.page.evaluate(({ state, W, LOCK_SVG, OPEN_SVG }) => {
  const lk = document.querySelector('[data-testid="pw-lock"]')
  document.querySelectorAll('.r8u').forEach(e => e.remove())
  if (state === 'open') lk.innerHTML = OPEN_SVG + W.open
  else lk.innerHTML = LOCK_SVG + 'Locked for members'
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'bp-btn r8u'
  b.style.cssText = 'margin-left:10px;padding:3px 10px;min-height:0;height:26px;font:600 12.5px/1 system-ui;text-transform:none;letter-spacing:0;white-space:nowrap;flex:none'
  b.textContent = state === 'open' ? W.lockOne : W.unlock
  lk.style.whiteSpace = 'nowrap'
  lk.after(b)
  /* the new member: nothing typed yet — his LVE boxes empty with the amber edge, War bal the amber "–", the other kinds
     plain empty boxes (on trust, D3205) */
  for (const i of document.querySelectorAll('[data-testid="person-window"] input')) {
    i.value = ''
    i.classList.toggle('nt', /pw-LVE/.test(i.dataset.testid || ''))
  }
  const war = document.querySelector('[data-testid="pw-LVE-war"]'); if (war) { war.textContent = '–'; war.classList.add('nt') }
  for (const s of document.querySelectorAll('[data-testid="person-window"] [data-testid$="-pend"]')) s.textContent = '–'
  const tk = document.querySelector('[data-testid="pw-taken"]'); if (tk) tk.textContent = '0 taken'
  for (const s of document.querySelectorAll('[data-testid="person-window"] [data-testid$="-war"]:not([data-testid="pw-LVE-war"])')) s.textContent = '–'
  document.querySelectorAll('[data-testid="pw-LVE-till"], [data-testid="person-window"] .r17-tw').forEach(e => e.remove())
}, { state, W, LOCK_SVG, OPEN_SVG })

/* the member's page: the lock line saying it is open for him, his row as A1 of E1 (typed, carried forward amber) */
const memberPage = w => w.page.evaluate(({ W, OPEN_SVG }) => {
  const pg = document.querySelector('[data-testid="balances-page"]')
  pg.querySelectorAll('.nt').forEach(e => {
    const id = e.dataset.testid || e.closest('[data-testid]')?.dataset.testid || ''
    if (!/^bal-(LVE|cf|war)-/.test(id)) e.classList.remove('nt')
  })
  const set = (id, v, nt) => { const i = document.querySelector(`[data-testid="${id}"]`); if (i) { i.value = v; i.classList.toggle('nt', !!nt) } }
  set('bal-LVE-bane', '24'); set('bal-cf-bane', '', true); set('bal-CCL-bane', '')
  for (const k of ['FCL', 'PL', 'EL', 'CL']) set(`bal-${k}-bane`, '')
  const war = document.querySelector('[data-testid="bal-war-bane"]'); if (war) war.textContent = '21.5'
  pg.querySelectorAll('span').forEach(s => { if (s.children.length === 0 && s.textContent === 'CARRIED') s.innerHTML = 'INCL.<br>CARRIED' })
  const bar = pg.querySelector('.bp-bar')
  const b = document.createElement('button')
  b.type = 'button'; b.className = 'bp-btn r8btn'
  b.style.cssText = 'background:var(--accent,#3bc6e8);color:var(--accent-ink,#06222b);border-color:var(--accent,#3bc6e8);flex:none'
  b.textContent = W.btn
  bar.append(b)
  const phone = window.innerWidth < 700
  const line = document.createElement('span')
  line.className = (phone ? 'bp-lk2' : 'bp-lkw') + ' r8line'
  line.innerHTML = OPEN_SVG + '<span>' + W.member + '</span>'
  if (phone) bar.after(line); else bar.insertBefore(line, b)
}, { W, OPEN_SVG })
const pageClip = w => w.page.evaluate(() => {
  const pg = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect()
  const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
  const top = Math.max(0, pg.top)
  return { x: Math.max(0, pg.left), y: top, width: Math.min(window.innerWidth, pg.right) - Math.max(0, pg.left), height: Math.min(window.innerHeight, r.bottom + 40) - top }
})

for (const phone of [true, false]) {
  if (ONLY && ONLY !== (phone ? 'p' : 'd')) continue
  // the admin: the switch on by its own control, then Ranger's window
  const a = await world(phone, 'ad', 'a')
  await tap(a, T('bal-lock'))
  await a.page.waitForTimeout(400)
  await a.page.locator(T('bal-name-bane')).first().scrollIntoViewIfNeeded()
  await tap(a, T('bal-name-bane'))
  await a.page.waitForSelector(T('pw-lock'))
  await a.page.waitForTimeout(500)
  await adminLine(a, 'locked')
  await mark(a, [T('pw-lock'), '.r8u'], 'U1')
  await shot(a, 'U1', await winClip(a)); await unmark(a)
  await adminLine(a, 'open')
  await mark(a, [T('pw-lock'), '.r8u'], 'U2')
  await shot(a, 'U2', await winClip(a)); await unmark(a)
  if (a.errs.length) console.log(a.pre, 'admin', a.errs)
  await a.ctx.close()
  // the member
  const m = await world(phone, 'us', 'us')
  await m.page.locator(T('bal-row-bane')).first().scrollIntoViewIfNeeded()
  await memberPage(m)
  await m.page.waitForTimeout(200)
  await mark(m, ['.r8line'], 'U3'); await mark(m, ['[data-testid="bal-LVE-bane"]', '[data-testid="bal-cf-bane"]'], 'U3')
  await shot(m, 'U3', await pageClip(m)); await unmark(m)
  if (m.errs.length) console.log(m.pre, 'member', m.errs)
  await m.ctx.close()
}
await browser.close()
console.log('done', JSON.stringify(W))
