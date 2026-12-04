// Chat 262 (4 Dec 26): pictures for the leave-kinds round 7 — the plan's §8 Q1, Q2, Q8 and Q10
// (docs/superpowers/plans/2026-12-04-leave-kinds-plan.md), drawn over the running app by changing the page in the
// browser; nothing in the app is changed.
//   taken  Q1 / Q2 A: the Days taken view, the six new kinds as columns after CL (MRL, MAT, NPM, SPL, ADL, OTL) —
//          Echo's MAT of Mon 2 – Sun 29 Mar 26 (28 days, as round 3's picture), Ranger's Other leave 4 days.
//   q2     the Balances page: A five new boxes (no OTL box); B six, an OTL box among them.
//   q8     the Balances page: Drifter's CCL 5 comes from the demo data's older figures (never typed in TALON);
//          Ranger's were typed. A: Drifter's drawn as on trust (plain empty); B: as today.
//   q10    an iPhone, signed in as Ranger (member, his id bane), the Balances unlocked: A his CCL typed 5 then emptied — today's real
//          refusal; B the same box drawn plain and empty, on trust.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round7.mjs      (ONLY=taken|q2|q8|q10 for one stage)
// Pictures: img/r7-<d|p>-<name>.png, 2x.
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
const NEW5 = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL']

async function world(phone, user = 'ad', pass = 'a') {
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
  await tap(w, T('lw-tab-balances'))
  await page.waitForSelector(T('balances-page'))
  await page.waitForTimeout(800)
  return w
}
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r7-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
async function tap(w, sel) {
  const l = w.page.locator(sel).first()
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) await l.tap(); else await l.click()
  await w.page.waitForTimeout(600)
}
/* a numbered dashed yellow box drawn round the element(s), as the drawings of record mark a place */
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
    b.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:100000;pointer-events:none`
    document.body.append(d, b)
  }, { sels, n })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m262, .c262').forEach(e => e.classList.contains('m262') ? e.remove() : e.classList.remove('c262')))

/* the desktop table's frame: the table's top to the foot of the lowest named row, its width the table's own (or to `lastHead`) */
const clipTo = (w, names, lastHead) => w.page.evaluate(({ names, lastHead }) => {
  const t = document.querySelector('[data-testid="balances-page"] table').getBoundingClientRect()
  const rows = [...document.querySelectorAll('tr[data-testid^="bal-row-"]')].filter(r => names.some(n => r.textContent.includes(n)))
  const bottom = Math.max(...rows.map(r => r.getBoundingClientRect().bottom))
  const right = lastHead
    ? [...document.querySelectorAll('tr.h2 th')].filter(th => th.textContent.trim() === lastHead)[0].getBoundingClientRect().right + 30
    : Math.min(t.right + 6, 1530)
  return { x: Math.max(0, t.left - 6), y: t.top - 6, width: right - Math.max(0, t.left - 6), height: bottom - t.top + 12 }
}, { names, lastHead })

/* the new kinds drawn as more "Other leave" columns after CL on the Balances view, each box empty (nobody has typed) */
const addBoxes = (w, kinds) => w.page.evaluate(kinds => {
  const tb = document.querySelector('[data-testid="balances-page"] table')
  const h1 = [...tb.querySelectorAll('tr.h1 th')].find(th => th.textContent.trim() === 'OTHER LEAVE')
  if (h1) h1.colSpan = 5 + kinds.length
  tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += kinds.length })
  const cl = [...tb.querySelectorAll('tr.h2 th.w-k')].pop()
  let at = cl
  for (const k of kinds) { const c = cl.cloneNode(true); c.textContent = k; c.classList.add('nk', 'nkh-' + k); at.after(c); at = c }
  for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
    const td = r.children[11]
    if (!td) continue
    let a = td
    for (const k of kinds) {
      const c = td.cloneNode(true)
      c.classList.add('nk', 'nk-' + k)
      c.querySelectorAll('.bp-opd').forEach(e => e.remove())
      c.querySelectorAll('input').forEach(e => { e.value = ''; e.classList.remove('nt') })
      c.querySelectorAll('.bp-ro').forEach(e => { e.textContent = ''; e.classList.remove('nt') })
      a.after(c); a = c
    }
  }
}, kinds)
/* every untyped box of every kind but LVE drawn plain — on trust, his D3205 */
const trust = w => w.page.evaluate(() => {
  const tb = document.querySelector('[data-testid="balances-page"] table')
  const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
  for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
    ;[...r.children].forEach((td, i) => { if (heads[i] !== 'LVE') td.querySelectorAll('.nt').forEach(e => e.classList.remove('nt')) })
  }
})
const colSel = (w, kinds) => w.page.evaluate(kinds => {
  const tb = document.querySelector('[data-testid="balances-page"] table')
  const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
  for (const tr of tb.querySelectorAll('tr.h2, tbody tr[data-testid^="bal-row-"]')) {
    ;[...tr.children].forEach((c, i) => { if (kinds.includes(heads[i])) c.classList.add('c262') })
    if (tr.textContent.includes('Echo')) break
  }
}, kinds)
/* one person's boxes for the named kinds */
const cellSel = (w, name, kinds) => w.page.evaluate(({ name, kinds }) => {
  const tb = document.querySelector('[data-testid="balances-page"] table')
  const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
  const r = [...tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')].find(r => r.textContent.includes(name))
  ;[...r.children].forEach((c, i) => { if (kinds.includes(heads[i])) c.classList.add('c262') })
}, { name, kinds })

/* ---------------- taken: the Days taken view, the six new kinds after CL ---------------- */
if (!ONLY || ONLY === 'taken') {
  const w = await world(false)
  await tap(w, T('bal-view-taken'))
  await w.page.waitForTimeout(500)
  await w.page.evaluate(() => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    const K = ['MRL', 'MAT', 'NPM', 'SPL', 'ADL', 'OTL']
    const h1 = tb.querySelector('[data-testid="bal-taken-head"]'); if (h1) h1.colSpan += K.length
    tb.querySelectorAll('tr.grp > td').forEach(td => { td.colSpan += K.length })
    const cl = [...tb.querySelectorAll('tr.h2 th')].find(th => th.textContent.trim() === 'CL')
    let at = cl
    for (const k of K) { const c = cl.cloneNode(true); c.textContent = k; c.classList.add('nk'); at.after(c); at = c }
    for (const r of tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')) {
      const td = r.querySelector('[data-testid^="bal-taken-CL-"]')
      if (!td) continue
      let a = td
      for (const k of K) {
        const c = td.cloneNode(true); c.removeAttribute('data-testid'); c.classList.add('nk', 'nk-' + k)
        if (k === 'MAT' && r.textContent.includes('Echo')) c.textContent = '28'
        if (k === 'OTL' && r.textContent.includes('Ranger')) c.textContent = '4'
        a.after(c); a = c
      }
    }
  })
  await w.page.evaluate(() => {
    const tb = document.querySelector('[data-testid="balances-page"] table')
    tb.querySelectorAll('.nk').forEach(e => { if (!e.closest('tr[data-testid^="bal-row-"]') || [...e.closest('tbody').querySelectorAll('tr')].indexOf(e.closest('tr')) < 99) e.classList.add('c262') })
    // only down to Echo's row
    let past = false
    for (const tr of tb.querySelectorAll('tbody tr')) { if (past) tr.querySelectorAll('.c262').forEach(e => e.classList.remove('c262')); if (tr.textContent.includes('Echo')) past = true }
  })
  await mark(w, ['.c262'], '1')
  await shot(w, 'taken', await clipTo(w, ['Echo', 'Ranger'], 'OD'))
  await unmark(w)
  if (w.errs.length) console.log('taken:', w.errs)
  await w.ctx.close()
}

/* ---------------- q2: the Balances page, five new boxes or six ---------------- */
if (!ONLY || ONLY === 'q2') {
  for (const [frame, kinds, hi] of [['A', NEW5, NEW5], ['B', [...NEW5, 'OTL'], ['OTL']]]) {
    const w = await world(false)
    await addBoxes(w, kinds)
    await trust(w)
    await colSel(w, hi)
    await mark(w, ['.c262'], '1')
    await shot(w, 'Q2-' + frame, await clipTo(w, ['Echo']))
    if (w.errs.length) console.log('q2:', w.errs)
    await w.ctx.close()
  }
}

/* ---------------- q8: the demo data's older figures (Drifter) beside typed ones (Ranger) ---------------- */
if (!ONLY || ONLY === 'q8') {
  for (const frame of ['today', 'A']) {
    const w = await world(false)
    const where = await w.page.evaluate(() => [...document.querySelectorAll('tr[data-testid^="bal-row-"]')].map(r => r.textContent.slice(0, 30)))
    if (!where.some(t => t.includes('Drifter'))) console.log('q8: no Drifter row —', where.slice(0, 40))
    if (frame === 'A') {
      await trust(w)
      await w.page.evaluate(() => {
        const tb = document.querySelector('[data-testid="balances-page"] table')
        const heads = [...tb.querySelectorAll('tr.h2 th')].map(th => th.textContent.trim())
        const r = [...tb.querySelectorAll('tbody tr[data-testid^="bal-row-"]')].find(r => r.textContent.includes('Drifter'))
        ;[...r.children].forEach((c, i) => {
          if (!['CCL'].includes(heads[i])) return
          c.querySelectorAll('input').forEach(e => { e.value = ''; e.classList.remove('nt') })
          c.querySelectorAll('.bp-ro').forEach(e => { e.textContent = '' })
        })
      })
    }
    await cellSel(w, 'Drifter', ['CCL']); await mark(w, ['.c262'], '1'); await w.page.evaluate(() => document.querySelectorAll('.c262').forEach(e => e.classList.remove('c262')))
    await cellSel(w, 'Ranger', ['CCL', 'FCL', 'PL', 'EL', 'CL']); await mark(w, ['.c262'], '2')
    await shot(w, 'Q8-' + frame, await clipTo(w, ['Drifter', 'Ranger', 'Echo']))
    if (w.errs.length) console.log('q8:', w.errs)
    await w.ctx.close()
  }
}

/* ---------------- q10: Ranger (member, id bane) on an iPhone empties his own CCL box ---------------- */
if (!ONLY || ONLY === 'q10') {
  const w = await world(true, 'us', 'us')
  const box = T('bal-CCL-bane')
  /* on trust (his D3205): every untyped box but LVE's drawn plain, as the build will show them */
  const plainPhone = () => w.page.evaluate(() => document.querySelectorAll('[data-testid="balances-page"] .nt').forEach(e => {
    const id = e.dataset.testid || e.closest('[data-testid]')?.dataset.testid || ''
    if (!/^bal-(LVE|cf|war)-/.test(id)) e.classList.remove('nt')
  }))
  const has = await w.page.locator(box).count()
  if (!has) {
    console.log('q10: no CCL box for Bane — the page holds', await w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-CCL-"]')].map(e => e.dataset.testid).slice(0, 10)))
  } else {
    await w.page.locator(box).scrollIntoViewIfNeeded()
    await w.page.locator(box).tap()
    await w.page.locator(box).fill('5')
    await w.page.keyboard.press('Enter')
    await w.page.waitForTimeout(700)
    const rowClip = () => w.page.evaluate(() => {
      const r = document.querySelector('[data-testid="bal-row-bane"]').getBoundingClientRect()
      const top = document.querySelector('[data-testid="balances-page"]').getBoundingClientRect().top
      return { x: 0, y: Math.max(0, top), width: 402, height: Math.min(874, r.bottom + 60) - Math.max(0, top) }
    })
    await w.page.locator(box).tap()
    await w.page.locator(box).fill('')
    await w.page.keyboard.press('Enter')
    await w.page.waitForTimeout(700)
    await plainPhone()
    await mark(w, [box, T('bal-CCL-bane-err')], '1')
    await shot(w, 'Q10-A', await rowClip())
    await unmark(w)
    // B: the same box, emptied, on trust — no words, no amber
    await w.page.evaluate(() => {
      document.querySelectorAll('[data-testid="bal-CCL-bane-err"]').forEach(e => e.remove())
      const i = document.querySelector('[data-testid="bal-CCL-bane"]'); i.blur()
      i.closest('.bp-fb')?.classList.remove('bad'); i.classList.remove('nt'); i.value = ''
    })
    await w.page.waitForTimeout(200)
    await w.page.evaluate(() => { const i = document.querySelector('[data-testid="bal-CCL-bane"]'); i.value = ''; i.removeAttribute('aria-invalid') })
    await plainPhone()
    await mark(w, [box], '1')
    await shot(w, 'Q10-B', await rowClip())
  }
  if (w.errs.length) console.log('q10:', w.errs)
  await w.ctx.close()
}

await browser.close()
console.log('done')
