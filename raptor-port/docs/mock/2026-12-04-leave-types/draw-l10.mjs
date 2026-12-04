// Chat 251 (4 Dec 26): card L10 — his "could u also design a how days are counted" (after asking whether a member can see
// which leave leaves weekends and holidays out). Drawn in the Leave War's Legend at iPhone size, as Ranger (member):
//   A  a section of its own, "How days are counted", straight under "The figure beside each name" (the LVE figure): the
//      kinds grouped by how they count, each group its coloured boxes (the grid's own) and one line.
//   B  each kind's own line in the Legend's "Leave" list gains a short word for how it counts; the new kinds added there.
// Counting as the app does it (leavewar/engine/charge.ts) with his L3 answer (D3207): working days only for LL, OL,
// OIL, CCL, FCL, PL, CL, MRL, SPL; every day for EL, MAT, NPM, ADL; a pilot's LL / OL run of 15 days or more every day.
// The new kinds drawn in the other-leave blue (L6's A, not yet answered). Nothing in the app is changed.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-l10.mjs        Pictures: img/l10-<p|d>-<A|B>.png, 2x.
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

/* Words: Opus drafts; a fresh Fable adjusts (D2441) — `fable-l10-words.md`. */
const WORDS = {
  head: 'How days are counted',
  // a fresh Fable's words (fable-l10-words.md): an Off day IS counted (eventdefs.ts isNonWorkingDay), and "counted"
  // holds for a kind on trust where "costs" does not; the pilots' line says his own rule whole (charge.ts head)
  work: 'Weekends and public holidays are not counted. An Off day is.',
  every: 'Every day is counted, weekends and public holidays too',
  pilot: 'Pilots only: LL or OL on 15 or more days in a row, weekends included, is counted every day. A half day or another kind of leave breaks the run.',
  tagWork: 'working days',
  tagEvery: 'every day',
}
// [code, the grid's colour class, wide?]
const K = { LL: 'k-ll', OL: 'k-ol', OIL: 'k-oilt', CCL: 'k-care', FCL: 'k-care', PL: 'k-care', CL: 'k-care', EL: 'k-care', MRL: 'k-care', MAT: 'k-care', NPM: 'k-care', SPL: 'k-care', ADL: 'k-care' }
const WORK = ['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'CL', 'MRL', 'SPL']
const EVERY = ['EL', 'MAT', 'NPM', 'ADL']
const NEWK = [['MRL', 'Marriage leave'], ['MAT', 'Maternity leave'], ['NPM', 'No-pay maternity leave'], ['SPL', 'Shared parental leave'], ['ADL', 'Adoption leave']]

async function world(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1')
  await page.waitForSelector('#luser')
  await page.fill('#luser', 'us'); await page.fill('#lpass', 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
  await page.waitForTimeout(900)
  const leg = page.getByRole('button', { name: 'Legend', exact: true }).first()
  if (phone) await leg.tap(); else await leg.click()
  await page.waitForSelector('[data-testid="legend"]')
  await page.waitForTimeout(400)
  return { ctx, page, errs, pre: phone ? 'p' : 'd' }
}
async function mark(page, sel, n) {
  await page.evaluate(({ sel, n }) => {
    const r = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
    if (!r.length) return
    const x = Math.min(...r.map(b => b.left)) - 3, y = Math.min(...r.map(b => b.top)) - 3
    const x2 = Math.max(...r.map(b => b.right)) + 3, y2 = Math.max(...r.map(b => b.bottom)) + 3
    const d = document.createElement('div')
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div'); b.textContent = n
    b.style.cssText = `position:fixed;left:${x2 - 12}px;top:${y + (y2 - y) / 2 - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
  }, { sel, n })
}

for (const phone of [true, false]) {
  for (const frame of ['A', 'B']) {
    const { ctx, page, errs, pre } = await world(phone)
    const r = await page.evaluate(({ frame, WORDS, K, WORK, EVERY, NEWK }) => {
      const l = document.querySelector('[data-testid="legend"]')
      const box = (code) => {
        const b = document.createElement('span'); b.className = 'leg-box'
        const c = document.createElement('span'); c.className = `c ${K[code]} s-a whole${code.length > 2 ? ' wide' : ''}`; c.textContent = code
        b.append(c); return b
      }
      if (frame === 'A') {
        const figs = l.querySelector('[data-testid="legend-figures"]')
        if (!figs) return 'no figures section'
        const sec = document.createElement('div'); sec.className = 'l10-new'
        const h = document.createElement('div'); h.className = 'leg-sec'; h.textContent = WORDS.head
        sec.append(h)
        for (const [codes, words] of [[WORK, WORDS.work], [EVERY, WORDS.every], [['LL', 'OL'], WORDS.pilot]]) {
          // one group: its boxes on a line of their own, wrapping, then its one line of words under them
          const row = document.createElement('div'); row.className = 'leg-row'
          row.style.cssText = 'flex-direction:column;align-items:flex-start;gap:5px'
          const chips = document.createElement('div'); chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'
          codes.forEach(c => chips.append(box(c)))
          const t = document.createElement('span'); t.className = 'leg-t'; t.textContent = words
          row.append(chips, t); sec.append(row)
        }
        figs.after(sec)
        return 'ok'
      }
      // B: the "Leave" list — each row's words gain how it counts; the new kinds added
      const secs = [...l.querySelectorAll('.leg-sec')]
      const lv = secs.find(s => s.textContent.trim() === 'Leave')
      if (!lv) return 'no Leave list'
      const grp = lv.parentElement
      const rows = [...grp.querySelectorAll('.leg-row')]
      let last = rows[rows.length - 1]
      for (const [code, name] of NEWK) {
        const n = rows[0].cloneNode(true)
        n.querySelector('.leg-box').replaceWith(box(code))
        n.querySelector('.leg-t').textContent = name
        last.after(n); last = n
      }
      for (const row of grp.querySelectorAll('.leg-row')) {
        const code = row.querySelector('.leg-box .c')?.textContent.trim()
        const t = row.querySelector('.leg-t')
        const tag = document.createElement('span'); tag.className = 'l10-new'
        tag.style.cssText = 'color:var(--dim, #8b98a8)'
        tag.textContent = ' · ' + (EVERY.includes(code) ? WORDS.tagEvery : WORDS.tagWork)
        if (code) t.append(tag)
      }
      const p = rows[0].cloneNode(true); p.classList.add('l10-new')
      // LL and OL boxes, as A draws them (fable-l10-words.md)
      const two = document.createElement('span'); two.style.cssText = 'display:flex;gap:4px;flex:none'
      two.append(box('LL'), box('OL'))
      p.querySelector('.leg-box').replaceWith(two)
      p.querySelector('.leg-t').textContent = WORDS.pilot
      last.after(p)
      return 'ok'
    }, { frame, WORDS, K, WORK, EVERY, NEWK })
    if (r !== 'ok') { console.log(frame, r); await ctx.close(); continue }
    // bring the new part into view inside the Legend, then picture the Legend's panel from its top edge in view
    const clip = await page.evaluate(({ frame, phone }) => {
      const l = document.querySelector('[data-testid="legend"]')
      const first = document.querySelector('.l10-new')
      const target = frame === 'A' ? first : [...l.querySelectorAll('.leg-sec')].find(s => s.textContent.trim() === 'Leave')
      target.scrollIntoView({ block: 'start' })
      const lb = l.getBoundingClientRect()
      const t = target.getBoundingClientRect()
      const end = frame === 'A' ? [...document.querySelectorAll('.l10-new')].pop().getBoundingClientRect().bottom : target.parentElement.getBoundingClientRect().bottom
      const vh = phone ? 874 : 864
      const top = Math.max(lb.top, t.top - 70)
      return { x: Math.max(0, lb.left - 6), y: Math.max(0, top - 6), width: lb.width + 12, height: Math.min(vh, Math.min(lb.bottom, end + 70) + 6) - Math.max(0, top - 6) }
    }, { frame, phone })
    await page.waitForTimeout(200)
    // the clip was measured before a scroll could settle: measure again
    const clip2 = await page.evaluate(({ frame, phone }) => {
      const l = document.querySelector('[data-testid="legend"]')
      const target = frame === 'A' ? document.querySelector('.l10-new') : [...l.querySelectorAll('.leg-sec')].find(s => s.textContent.trim() === 'Leave')
      const lb = l.getBoundingClientRect(), t = target.getBoundingClientRect()
      const end = frame === 'A' ? [...document.querySelectorAll('.l10-new')].pop().getBoundingClientRect().bottom : target.parentElement.getBoundingClientRect().bottom
      const vh = phone ? 874 : 864
      const top = Math.max(lb.top, t.top - 70)
      return { x: Math.max(0, lb.left - 6), y: Math.max(0, top - 6), width: lb.width + 12, height: Math.min(vh, Math.min(lb.bottom, end + 70) + 6) - Math.max(0, top - 6) }
    }, { frame, phone })
    await mark(page, '.l10-new', '1')
    await page.screenshot({ path: path.join(OUT, `l10-${pre}-${frame}.png`), clip: clip2 || clip })
    if (errs.length) console.log(frame, pre, 'errors:', errs.join(' | '))
    await ctx.close()
  }
}
await browser.close()
