// Chat 247 (4 Dec 26): pictures for the next leave-kinds questions — what an untyped balance shows today (the amber dashed
// box, D2746) on the Balances page and in a person's window, the Days taken view, and the same drawn "on trust" (blank).
// Nothing in the app is changed; the "on trust" look is drawn over the running app by changing the page in the browser.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-trust.mjs
// Pictures: docs/mock/2026-12-04-leave-types/img/t-* (d desktop 1536x864, p iPhone-size 402x874), 2x for sharpness.
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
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
  await page.goto(BASE + '/?fresh=1')
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  return { ctx, page, phone, pre: phone ? 'p' : 'd', errs }
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `t-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function tap(w, sel) {
  const l = w.page.locator(sel).first()
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) await l.tap(); else await l.click()
  await w.page.waitForTimeout(600)
}
/* a numbered dashed yellow box drawn over the element(s), as the drawings of record mark a place */
async function mark(w, sels, n) {
  await w.page.evaluate(({ sels, n }) => {
    const els = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!els.length) return
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 5, y = Math.min(...r.map(b => b.top)) - 5
    const x2 = Math.max(...r.map(b => b.right)) + 5, y2 = Math.max(...r.map(b => b.bottom)) + 5
    const d = document.createElement('div')
    d.className = 'm247'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:8px;z-index:99999;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm247'
    b.textContent = n
    b.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m247').forEach(e => e.remove()))

for (const stage of ['main', 'l1b', 'l3']) {
  if (ONLY && ONLY !== stage) continue
  const phone = false
  const w = await world(phone)
  await w.page.evaluate(() => window.go('leavewar'))
  await w.page.waitForSelector(T('row-stiff'), { state: 'attached' })
  await w.page.waitForTimeout(800)
  await tap(w, T('lw-tab-balances'))
  await w.page.waitForSelector(T('balances-page'))
  await w.page.waitForTimeout(800)
  // the picture's frame: the table's top to the foot of the SXO group's last row (Echo), its width the table's own
  const clip = () => w.page.evaluate(() => {
    const t = document.querySelector('[data-testid="balances-page"] table').getBoundingClientRect()
    const echo = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(r => r.textContent.includes('Echo')).getBoundingClientRect()
    return { x: Math.max(0, t.left - 6), y: t.top - 6, width: Math.min(t.width + 12, 1530 - t.left), height: echo.bottom - t.top + 12 }
  })
  /* THE FIVE NEW KINDS, drawn as five more "Other leave" columns after CL (the build's place for them is not settled — the
     drawing's reading: they sit with the other kinds). Each new box starts empty: nobody has typed a figure for them. */
  const addKinds = () => w.page.evaluate(() => {
    const NEW = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']
    const tb = document.querySelector('[data-testid="balances-page"] table')
    const h1 = [...tb.querySelectorAll('tr.h1 th')].find(th => th.textContent.trim() === 'OTHER LEAVE')
    if (h1) h1.colSpan = 10
    tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += 5 })
    const cl = [...tb.querySelectorAll('tr.h2 th.w-k')].pop()
    let at = cl
    for (const k of NEW) { const c = cl.cloneNode(true); c.textContent = k; c.classList.add('nk'); at.after(c); at = c }
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      const td = r.children[11]
      let a = td
      for (const k of NEW) {
        const c = td.cloneNode(true)
        c.classList.add('nk', 'nk-' + k)
        c.querySelectorAll('.bp-opd').forEach(e => e.remove())
        c.querySelectorAll('input').forEach(e => { e.value = ''; e.classList.add('nt') })
        c.querySelectorAll('.bp-ro').forEach(e => { e.textContent = ''; e.classList.add('nt') })
        a.after(c); a = c
      }
    }
  })
  /* "on trust": an untyped box of the named kinds loses the amber dashed edge and stands as an ordinary empty box */
  const quiet = kinds => w.page.evaluate(kinds => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      ;[...r.children].forEach((td, i) => {
        if (!kinds.includes(heads[i])) return
        td.querySelectorAll('.nt').forEach(e => e.classList.remove('nt'))
      })
    }
  }, kinds)
  const colSel = async (kinds) => w.page.evaluate(kinds => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
    let n = 0
    for (const tr of tb.querySelectorAll('tr.h2, tbody tr[data-testid^="bal-row-"]')) {
      ;[...tr.children].forEach((c, i) => { if (kinds.includes(heads[i])) c.classList.add('col247') })
      if (tr.textContent.includes('Echo')) break
    }
    return n
  }, kinds)
  const rowSel = name => w.page.evaluate(name => {
    const r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(r => r.children.length > 10 && r.textContent.includes(name))
    r.classList.add('row247')
  }, name)
  const clean = () => w.page.evaluate(() => document.querySelectorAll('.col247, .row247').forEach(e => e.classList.remove('col247', 'row247')))
  const OLD = ['CCL', 'FCL', 'PL', 'EL', 'CL']
  const NEW = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']

  if (stage === 'l1b') {
  // L1 B: the five built kinds keep today's amber; the five new kinds on trust
  await addKinds(); await quiet(NEW)
  await colSel(OLD); await mark(w, ['.col247'], '1'); await clean()
  await colSel(NEW); await mark(w, ['.col247'], '2')
  await shot(w, 'L1-B', await clip()); await unmark(w); await clean()
  } else if (stage === 'main') {
  // L1 today: every untyped CCL, FCL, PL, EL, CL box wears the amber dashed edge
  await colSel(OLD); await mark(w, ['.col247'], '1')
  await shot(w, 'L1-today', await clip()); await unmark(w); await clean()
  // L1 A: every kind but LVE on trust — only LVE's untyped boxes (Piston) stay amber
  await addKinds()
  await quiet([...OLD, ...NEW])
  await rowSel('Piston'); await w.page.evaluate(() => document.querySelector('.row247').children[2].classList.add('col247'))
  await w.page.evaluate(() => { const r = document.querySelector('.row247'); r.classList.remove('row247'); [3, 5].forEach(i => r.children[i].classList.add('col247')) })
  await mark(w, ['.col247'], '1')
  await shot(w, 'L1-A', await clip()); await unmark(w); await clean()
  // L2 A (the same page): Ranger is tracked because an admin typed his figures; the rest blank
  await rowSel('Ranger'); await w.page.evaluate(() => { const r = document.querySelector('.row247'); [...r.children].slice(7, 12).forEach(c => c.classList.add('col247')); r.classList.remove('row247') })
  await mark(w, ['.col247'], '1')
  await shot(w, 'L2-A', await clip()); await unmark(w); await clean()
  // L2 B: a switch per kind — MAT switched on for everyone, so every untyped MAT box is amber again
  await w.page.evaluate(() => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
    const i = heads.indexOf('MAT')
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) r.children[i]?.querySelectorAll('input, .bp-ro').forEach(e => e.classList.add('nt'))
  })
  await colSel(['MAT']); await mark(w, ['.col247'], '1')
  await shot(w, 'L2-B', await clip()); await unmark(w); await clean()

  }
  if (stage === 'l3') {
  // L3: the Days taken view, a MAT column after CL; Echo's MAT of Mon 5 Jan – Sun 29 Mar 26 (12 weeks: 84 days, 60 of them weekdays)
  await tap(w, T('bal-view-taken'))
  await w.page.waitForTimeout(500)
  const takenWith = n => w.page.evaluate(n => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    document.querySelectorAll('.nk').forEach(e => e.remove())
    const NEW = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']
    const h1 = tb.querySelector('[data-testid="bal-taken-head"]'); if (h1) h1.colSpan = 16
    if (!tb.dataset.w247) { tb.dataset.w247 = '1'; tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += 5 }) }
    const cl = [...tb.querySelectorAll('tr.h2 th')].find(th => th.textContent.trim() === 'CL')
    let at = cl
    for (const k of NEW) { const c = cl.cloneNode(true); c.textContent = k; c.classList.add('nk'); at.after(c); at = c }
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      const td = r.querySelector('[data-testid^="bal-taken-CL-"]')
      let a = td
      for (const k of NEW) {
        const c = td.cloneNode(true); c.removeAttribute('data-testid'); c.classList.add('nk', 'nk-' + k)
        if (k === 'MAT' && r.textContent.includes('Echo')) { c.textContent = n.mat; c.classList.add('col247') }
        a.after(c); a = c
      }
      // Ridge's EL of Fri 6 – Tue 10 Nov 26: 3 working days today, 5 if EL counts every day
      if (r.textContent.includes('Ridge')) { const el = r.querySelector('[data-testid^="bal-taken-EL-"]'); el.textContent = n.el; el.classList.add('el247') }
    }
  }, n)
  const clipT = () => w.page.evaluate(() => {
    const t = document.querySelector('[data-testid="balances-page"] table').getBoundingClientRect()
    const echo = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(r => r.textContent.includes('Echo')).getBoundingClientRect()
    const last = [...document.querySelectorAll('tr.h2 th')].filter(th => th.textContent.trim() === 'OD')[0].getBoundingClientRect()
    return { x: Math.max(0, t.left - 6), y: t.top - 6, width: last.right - t.left + 30, height: echo.bottom - t.top + 12 }
  })
  // his widened L3 (4 Dec 26, all ten purple kinds): Echo's MAT of Mon 2 – Sun 29 Mar 26 (28 days, 20 working days) and
  // Ridge's EL of Fri 6 – Tue 10 Nov 26 (5 days, 3 working days); no holiday in the app's list falls on either
  for (const [n, nm] of [[{ mat: '28', el: '5' }, 'L3-A'], [{ mat: '20', el: '3' }, 'L3-B']]) {
    await takenWith(n)
    await mark(w, ['.col247'], '1')
    await mark(w, ['.el247'], '2')
    await shot(w, nm, await clipT()); await unmark(w); await clean()
    await w.page.evaluate(() => document.querySelectorAll('.el247').forEach(e => e.classList.remove('el247')))
  }
  }
  if (w.errs.length) console.log(w.pre, 'errors:', w.errs.join(' | '))
  await w.ctx.close()
}
await browser.close()
console.log('done ->', OUT)
