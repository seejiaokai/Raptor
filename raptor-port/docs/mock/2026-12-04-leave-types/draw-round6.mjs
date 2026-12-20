// Chat 254 (4 Dec 26): pictures for the leave-kinds round 6 — Other leave's short code (L11) and how it counts its
// days (L12) — drawn over the running app by changing the page in the browser; nothing in the app is changed.
//   L11  the Leave War grid on an iPhone, as an admin: one week, four people, Other leave's boxes drawn beside the codes
//        it could be mistaken for — OIL (green), OL (orange) and an Other commitment, OTH (the outlined look, D1370).
//        A: the code OTL. B: the code OTHL. Other leave wears the one other-leave colour (his L6 A, D3212).
//   L12  the Leave War's Legend, its "How days are counted" section as he approved it (L10 A, D3214, draw-l10.mjs),
//        with OTL added: A in the working-days group, B in the every-day group.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round6.mjs      (ONLY=l11|l12 for one stage)
// Pictures: img/r6-p-<name>.png, 2x.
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
const ONLY = process.env.ONLY || ''

async function world(user, pass) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)) })
  await page.goto(BASE + '/?fresh=1')
  await page.waitForSelector('#luser')
  await page.fill('#luser', user); await page.fill('#lpass', pass)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
  await page.waitForTimeout(900)
  return { ctx, page, errs }
}
/* a numbered dashed yellow box round each element, the number on its right edge (as the earlier rounds mark a place) */
async function mark(page, sel, n, pad = 3) {
  await page.evaluate(({ sel, n, pad }) => {
    for (const e of document.querySelectorAll(sel)) {
      const b = e.getBoundingClientRect(); if (!b.width) continue
      const x = b.left - pad, y = b.top - pad, x2 = b.right + pad, y2 = b.bottom + pad
      const d = document.createElement('div')
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:2.5px dashed #FFD23F;border-radius:6px;z-index:2147483646;pointer-events:none`
      document.body.append(d)
    }
    const all = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(b => b.width)
    if (!all.length || !n) return
    const r = all.reduce((m, b) => (b.right > m.right ? b : m))
    const c = document.createElement('div'); c.textContent = n
    c.style.cssText = `position:fixed;left:${r.right + pad - 10}px;top:${r.top - pad - 12}px;width:22px;height:22px;border-radius:11px;background:#FFD23F;color:#111;font:700 13px/22px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(c)
  }, { sel, n, pad })
}

/* ---------------- L11: the code on the grid, beside OIL, OL and OTH ---------------- */
if (!ONLY || ONLY === 'l11') {
  for (const [frame, code] of [['A', 'OTL'], ['B', 'OTHL']]) {
    const { ctx, page, errs } = await world('ad', 'a')
    const r = await page.evaluate(({ code }) => {
      // four people's rows, in the grid's own order, starting at the second (so the grid's head row sits above)
      const rows = [...document.querySelectorAll('[data-testid^="row-"]')].filter(tr => tr.querySelector('[data-testid^="cell-"]'))
      if (rows.length < 6) return 'rows ' + rows.length
      const who = rows.slice(1, 5).map(tr => tr.getAttribute('data-testid').slice(4))
      const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']
      // [row, [kinds for Mon..Fri]] — '' leaves the day as it is
      const plan = [
        ['k-oilt', 'OIL', [1, 0, 0, 0, 0]],
        ['k-care', code, [0, 1, 1, 0, 0]],
        ['k-ol', 'OL', [0, 0, 1, 1, 1]],
        ['k-unav', 'OTH', [0, 0, 0, 1, 0]],
      ]
      const put = (td, cls, txt, mine) => {
        td.querySelectorAll('.c').forEach(c => c.remove())
        const c = document.createElement('span'); c.className = `c ${cls} s-a whole${txt.length > 3 ? ' wide w4' : txt.length > 2 ? ' wide' : ''}${mine ? ' r6-new' : ''}`; c.textContent = txt
        // (four letters a step smaller, as the grid draws ATCH: MatrixRows.tsx, D1375)
        td.classList.add('hasc'); td.append(c)
      }
      // a second row also takes OIL on Fri, and the OL man's Mon OTL, so each code stands beside each other one
      plan.forEach(([cls, txt, on], i) => days.forEach((d, j) => {
        if (!on[j]) return
        const td = document.querySelector(`[data-testid="cell-${who[i]}-${d}"]`); if (td) put(td, cls, txt, cls === 'k-care')
      }))
      const x = document.querySelector(`[data-testid="cell-${who[0]}-2026-12-11"]`); if (x) put(x, 'k-oilt', 'OIL', false)
      const y = document.querySelector(`[data-testid="cell-${who[3]}-2026-12-07"]`); if (y) put(y, 'k-care', code, true)
      const z = document.querySelector(`[data-testid="cell-${who[2]}-2026-12-07"]`); if (z) put(z, 'k-unav', 'OTH', false)
      const first = document.querySelector(`[data-testid="cell-${who[0]}-2026-12-07"]`)
      if (!first) return 'no Dec 7 cell'
      first.scrollIntoView({ block: 'center', inline: 'center' })
      return 'ok:' + who.join(',')
    }, { code })
    if (!String(r).startsWith('ok')) { console.log('L11', frame, r); await ctx.close(); continue }
    await page.waitForTimeout(400)
    // the grid's sticky name column and head stay; picture from the head row down past the four rows
    const clip = await page.evaluate(() => {
      const cells = [...document.querySelectorAll('.r6-new, .c.k-oilt, .c.k-ol, .c.k-unav')].map(c => c.closest('td').getBoundingClientRect())
      const top = Math.min(...cells.map(b => b.top)), bot = Math.max(...cells.map(b => b.bottom)), right = Math.max(...cells.map(b => b.right))
      const head = document.querySelector('.mx thead')?.getBoundingClientRect()
      const y = Math.max(0, Math.min(top - 46, head ? head.top : top - 46))
      return { x: 0, y, width: Math.min(402, right + 40), height: Math.min(874, bot + 26) - y }
    })
    await mark(page, '.r6-new', '1')
    await page.screenshot({ path: path.join(OUT, `r6-p-L11-${frame}.png`), clip })
    if (errs.length) console.log('L11', frame, 'errors:', errs.join(' | '))
    await ctx.close()
  }
}

/* ---------------- L12: the Legend's "How days are counted", with OTL in one group or the other ---------------- */
if (!ONLY || ONLY === 'l12') {
  // the approved section's words (D3214, fable-l10-words.md), unchanged
  const WORDS = {
    head: 'How days are counted',
    work: 'Weekends and public holidays are not counted. An Off day is.',
    every: 'Every day is counted, weekends and public holidays too',
    pilot: 'Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day. A half day or another kind of leave breaks the run.',
  }
  const K = { LL: 'k-ll', OL: 'k-ol', OIL: 'k-oilt', CCL: 'k-care', FCL: 'k-care', PL: 'k-care', CL: 'k-care', EL: 'k-care', MRL: 'k-care', MAT: 'k-care', NPM: 'k-care', SPL: 'k-care', ADL: 'k-care', OTL: 'k-care' }
  for (const frame of ['A', 'B']) {
    const { ctx, page, errs } = await world('us', 'us')
    const leg = page.getByRole('button', { name: 'Legend', exact: true }).first()
    await leg.tap()
    await page.waitForSelector('[data-testid="legend"]')
    await page.waitForTimeout(400)
    const r = await page.evaluate(({ frame, WORDS, K }) => {
      const WORK = ['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'CL', 'MRL', 'SPL']
      const EVERY = ['EL', 'MAT', 'NPM', 'ADL']
      ;(frame === 'A' ? WORK : EVERY).push('OTL')
      const l = document.querySelector('[data-testid="legend"]')
      const box = (code) => {
        const b = document.createElement('span'); b.className = 'leg-box'
        const c = document.createElement('span'); c.className = `c ${K[code]} s-a whole${code.length > 2 ? ' wide' : ''}`; c.textContent = code
        if (code === 'OTL') b.classList.add('r6-new')
        b.append(c); return b
      }
      const figs = l.querySelector('[data-testid="legend-figures"]')
      if (!figs) return 'no figures section'
      const sec = document.createElement('div'); sec.className = 'r6-sec'
      const h = document.createElement('div'); h.className = 'leg-sec'; h.textContent = WORDS.head
      sec.append(h)
      for (const [codes, words] of [[WORK, WORDS.work], [EVERY, WORDS.every], [['LL', 'OL'], WORDS.pilot]]) {
        const row = document.createElement('div'); row.className = 'leg-row'
        row.style.cssText = 'flex-direction:column;align-items:flex-start;gap:5px'
        const chips = document.createElement('div'); chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'
        codes.forEach(c => chips.append(box(c)))
        const t = document.createElement('span'); t.className = 'leg-t'; t.textContent = words
        row.append(chips, t); sec.append(row)
      }
      figs.after(sec)
      return 'ok'
    }, { frame, WORDS, K })
    if (r !== 'ok') { console.log('L12', frame, r); await ctx.close(); continue }
    await page.evaluate(() => document.querySelector('.r6-sec').scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(300)
    const clip = await page.evaluate(() => {
      const l = document.querySelector('[data-testid="legend"]').getBoundingClientRect()
      const s = document.querySelector('.r6-sec').getBoundingClientRect()
      const y = Math.max(0, Math.max(l.top, s.top - 50) - 6)
      return { x: Math.max(0, l.left - 6), y, width: l.width + 12, height: Math.min(874, Math.min(l.bottom, s.bottom + 20) + 6) - y }
    })
    await mark(page, '.r6-new', '1')
    await page.screenshot({ path: path.join(OUT, `r6-p-L12-${frame}.png`), clip })
    if (errs.length) console.log('L12', frame, 'errors:', errs.join(' | '))
    await ctx.close()
  }
}
/* ---------------- L12 C: the person filing ticks how it counts ----------------
   A fresh Fable's read (fable-r6-words.md) named the hidden third choice: the filer says whether this leave counts
   weekends and public holidays. Drawn on last round's step 2 (draw-round5.mjs, L9 "named"): Other leave picked, its
   name typed, and under the name box one tick, built from the window's own "till" tick, left unticked (working days). */
if (!ONLY || ONLY === 'l12c') {
  const OTHER = { code: 'OTL', typed: 'Study leave', hint: 'Which leave? (needed)', tick: 'Count weekends and public holidays' }
  const { ctx, page, errs } = await world('ad', 'a')
  const l = page.locator('[data-testid="cell-stiff-2026-12-09"]').first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await page.waitForTimeout(300)
  const bx = await l.boundingBox()
  await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
  await page.waitForSelector('[data-testid="bid-picker"]')
  await page.waitForTimeout(700)
  const r = await page.evaluate(({ OTHER }) => {
    const q = s => document.querySelector(s)
    const grid = q('[data-testid="bid-leave-grid"]')
    const el = q('[data-testid="bid-EL"]'), cl = q('[data-testid="bid-CL"]'), dots = q('[data-testid="bid-more"]')
    if (!grid || !el || !cl || !dots) return 'missing'
    grid.insertBefore(cl, el); el.style.display = 'none'   // D3203 B: CL in EL's place, More ▾ eighth
    const cs = getComputedStyle(el)
    const wrap = document.createElement('div'); wrap.setAttribute('data-mock', 'new'); wrap.style.cssText = 'position:relative;display:flex'
    const b = dots.cloneNode(true); b.removeAttribute('data-testid'); b.textContent = OTHER.code + ' ▾'; b.style.width = '100%'
    const lc = getComputedStyle(cl.querySelector('.lv-code') || cl)
    b.style.fontSize = lc.fontSize; b.style.fontWeight = lc.fontWeight; b.style.whiteSpace = 'nowrap'; b.style.lineHeight = 'normal'
    b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; b.style.paddingTop = '0'; b.style.paddingBottom = '0'
    b.classList.add('lv', 'k-care', 'lit')
    b.style.background = cs.backgroundColor; b.style.borderColor = cs.borderColor; b.style.color = cs.color
    wrap.append(b); grid.append(wrap)
    const rmk = q('[data-testid="bid-remarks"]').closest('.inped-rmk')
    const row = document.createElement('div'); row.className = 'bidsheet-row'; row.setAttribute('data-mock', 'new')
    const box = rmk.cloneNode(true); box.style.width = '100%'; box.style.flex = '1 1 auto'
    box.querySelector('label')?.remove()
    const ta = box.querySelector('textarea'); ta.removeAttribute('id'); ta.removeAttribute('data-testid')
    ta.placeholder = OTHER.hint; ta.value = OTHER.typed; ta.style.width = '100%'
    row.append(box)
    grid.closest('.bidsheet-row').after(row)
    // the tick: the window's own "till <date>" tick, cloned, its words changed, unticked
    const till = [...document.querySelectorAll('[data-testid="bid-picker"] label')].find(x => /till/.test(x.textContent) && x.querySelector('input[type=checkbox]'))
    if (!till) return 'no till tick'
    const t = till.cloneNode(true); t.classList.add('r6-tick')
    const cb = t.querySelector('input'); cb.removeAttribute('id'); cb.removeAttribute('data-testid'); cb.checked = false
    for (const n of [...t.childNodes]) if (n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'INPUT')) n.remove()
    const words = document.createElement('span'); words.textContent = ' ' + OTHER.tick; t.append(words)
    t.style.cssText += ';display:inline-flex;align-items:center;gap:8px;white-space:nowrap'
    const trow = document.createElement('div'); trow.className = 'bidsheet-row'; trow.setAttribute('data-mock', 'new')
    trow.append(t); row.after(trow)
    return 'ok'
  }, { OTHER })
  if (r !== 'ok') console.log('L12C', r)
  else {
    await page.waitForTimeout(300)
    const box = await page.evaluate(() => {
      const els = [document.querySelector('[data-testid="bid-picker"]'), ...document.querySelectorAll('[data-mock]')]
      const rs = els.map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
      const x = Math.min(...rs.map(b => b.left)), y = Math.min(...rs.map(b => b.top))
      return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), w: Math.max(...rs.map(b => b.right)) - x + 16, h: Math.max(...rs.map(b => b.bottom)) - y + 16 }
    })
    await mark(page, '.r6-tick', '1')
    await page.screenshot({ path: path.join(OUT, 'r6-p-L12-C.png'), clip: { x: box.x, y: box.y, width: Math.min(box.w, 402 - box.x), height: Math.min(box.h, 874 - box.y) } })
  }
  if (errs.length) console.log('L12C errors:', errs.join(' | '))
  await ctx.close()
}
await browser.close()
