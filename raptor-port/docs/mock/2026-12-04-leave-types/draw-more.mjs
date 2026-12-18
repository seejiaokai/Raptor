// Chat 246 (4 Dec 26) — the leave buttons with the new kinds, drawn on the real app for his question
// "swap EL and CL … EL joins the 5 … a drop down or …". The app's bid window on a free day, then ONE transform each:
//   today      — as built (no change).
//   b-closed   — option B: CL moves into EL's place, EL is hidden, the 8th place is a "More ▾" button (a clone of the
//                window's own ⋯ button, its words changed). One tap for the 7 common leaves.
//   b-open     — option B with "More ▾" pressed: the window's own ⋯ menu panel (its look, cloned), its rows the 6 kinds,
//                each led by its code drawn in the leave buttons' own "other leave" colours (k-care — the agent's
//                lean for the new kinds, his to change).
//   b-lit      — option B on a day that already holds MAT: the More button reads "MAT ▾" and wears the lit leave button's
//                ring (.tchip.lv.lit), so what the day holds is never hidden in the menu.
//   b2         — option B2: all 8 stay; a slim "More leave ▾" line (the ⋯ button's look) under the block.
// Nothing new is styled beyond: the clone's words, the box before each menu row, the slim line's height (32px).
// Run from raptor-port/ against a built bundle on PORT (default 4180): node docs/mock/2026-12-04-leave-types/draw-more.mjs
// Pictures: img/more-<frame>-<p|d>.png, cropped to the window (phone 402x874, desktop 1536x864, both at 2x).
import { chromium, devices } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(here, 'img')
const BASE = `http://localhost:${process.env.PORT || 4180}`
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
mkdirSync(OUT, { recursive: true })
const PICK = '[data-testid="bid-picker"]'

async function open(phone) {
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['iPhone 13'].userAgent }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  await ctx.clock.install({ time: new Date('2026-12-04T09:00:00+08:00') })
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errs = []
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)))
  await page.goto(BASE + '/?fresh=1')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.addStyleTag({ content: '#toastEl, .toast { visibility: hidden !important; }' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
  await page.waitForTimeout(800)
  const l = page.locator('[data-testid="cell-stiff-2026-12-09"]').first()
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  await page.waitForTimeout(300)
  const bx = await l.boundingBox()
  if (phone) await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
  else await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2)
  await page.waitForSelector(PICK)
  await page.waitForTimeout(700)
  // a neutral tap, so no control the drawn flow never touches keeps a focus ring
  await page.locator(PICK + ' .who').first().click({ force: true }).catch(() => {})
  return { ctx, page, phone, errs }
}

/* every transform in one function sent into the page; it declares its own helpers (the page has no modules) */
async function transform(page, frame) {
  return page.evaluate(frame => {
    const q = s => document.querySelector(s)
    const grid = q('[data-testid="bid-leave-grid"]')
    const el = q('[data-testid="bid-EL"]'), cl = q('[data-testid="bid-CL"]'), dots = q('[data-testid="bid-more"]')
    if (!grid || !el || !cl || !dots) return 'MISSING: ' + [!grid && 'grid', !el && 'EL', !cl && 'CL', !dots && '⋯'].filter(Boolean).join(',')
    const moreBtn = (words) => {
      const b = dots.cloneNode(true)
      b.removeAttribute('data-testid'); b.setAttribute('data-mock', 'new'); b.textContent = words
      b.style.width = '100%'
      // the ⋯ glyph's own size would make the words huge: the words take the leave buttons' letters (their code's)
      const lc = getComputedStyle(cl.querySelector('.lv-code') || cl)
      b.style.fontSize = lc.fontSize; b.style.fontWeight = lc.fontWeight; b.style.letterSpacing = lc.letterSpacing
      b.style.whiteSpace = 'nowrap'; b.style.lineHeight = 'normal'
      return b
    }
    if (frame === 'b-closed' || frame === 'b-open' || frame === 'b-lit') {
      grid.insertBefore(cl, el)            // CL takes EL's place (a move of the app's own node)
      el.style.display = 'none'            // EL hidden, never removed
      const wrap = document.createElement('div')
      wrap.setAttribute('data-mock', 'new')
      wrap.style.cssText = 'position:relative;display:flex'
      const b = moreBtn(frame === 'b-lit' ? 'MAT ▾' : 'More ▾')
      if (frame === 'b-lit') {
        // the lit leave button's own ring (.bidsheet .tchip.lv.lit), and the kind's own colours from the EL button
        const cs = getComputedStyle(el)
        b.classList.add('lv', 'k-care', 'lit')
        b.style.background = cs.backgroundColor; b.style.borderColor = cs.borderColor; b.style.color = cs.color
      }
      wrap.append(b)
      grid.append(wrap)
      if (frame === 'b-open') {
        const real = document.createElement('div')
        real.className = 'bp-menu'; real.setAttribute('role', 'menu'); real.setAttribute('data-mock', 'new')
        const cs = getComputedStyle(el)
        const rows = [['EL', 'Embarkation leave', getComputedStyle(el).color && (el.querySelector('.lv-fig')?.textContent || '')],
          ['MRL', 'Marriage leave', ''], ['MAT', 'Maternity leave', ''], ['NPM', 'No-pay maternity leave', ''],
          ['SPL', 'Shared parental leave', ''], ['ADL', 'Adoption leave', '']]
        for (const [code, name, fig] of rows) {
          const r = document.createElement('button')
          r.type = 'button'; r.className = 'dchip bp-menu-item'; r.setAttribute('role', 'menuitem')
          const box = document.createElement('span')
          box.textContent = code
          box.style.cssText = `display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:22px;padding:0 5px;border-radius:5px;font-size:11.5px;font-weight:700;border:1.5px solid ${cs.borderColor};background:${cs.backgroundColor};color:${cs.color}`
          const t = document.createElement('span'); t.textContent = name
          r.append(box, t)
          if (fig && fig !== '–') { const f = document.createElement('span'); f.textContent = fig; f.style.cssText = 'margin-left:auto;opacity:.8'; r.append(f) }
          real.append(r)
        }
        real.style.minWidth = '230px'
        wrap.append(real)
        b.setAttribute('aria-expanded', 'true')
        // a part of the window clips a menu taller than the space above the button (the real ⋯ menu is shorter): for the
        // drawing it is lifted out of the clip, fixed to the screen, right edge on the button's, foot 6px above it.
        // A BUILD NOTE: the real menu must escape the same clip.
        // the window itself clips, and places "fixed" parts by its own box: the menu goes into a bare holder beside the
        // window (classed like it, so the window's menu styles still apply), nothing of the holder drawn
        const sheet = q('[data-testid="bid-picker"]')
        const holder = document.createElement('div')
        holder.className = 'bidsheet'; holder.setAttribute('data-mock', 'holder')
        holder.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;overflow:visible;transform:none;z-index:100000;animation:none'
        sheet.parentElement.append(holder)
        holder.append(real)
        real.style.position = 'fixed'; real.style.right = 'auto'; real.style.bottom = 'auto'; real.style.left = '0px'; real.style.top = '0px'
        const want = b.getBoundingClientRect(), got = real.getBoundingClientRect()
        real.style.left = (want.right - got.width - got.left) + 'px'
        real.style.top = (want.top - 6 - got.height - got.top) + 'px'
      }
      return 'ok'
    }
    if (frame === 'b2') {
      const b = moreBtn('More leave ▾')
      b.style.gridColumn = '1 / -1'; b.style.height = '32px'; b.style.minHeight = '32px'
      grid.append(b)
      return 'ok'
    }
    return 'ok'
  }, frame)
}

for (const phone of [true, false]) {
  for (const frame of ['today', 'b-closed', 'b-open', 'b-lit', 'b2']) {
    const w = await open(phone)
    const r = await transform(w.page, frame)
    if (r !== 'ok') { console.log(frame, phone ? 'p' : 'd', r); await w.ctx.close(); continue }
    await w.page.waitForTimeout(300)
    // crop: the window, and the menu where it rises above the window's top
    const box = await w.page.evaluate(sel => {
      const els = [document.querySelector(sel), ...document.querySelectorAll('[data-mock]:not([data-mock="holder"])')].filter(Boolean)
      const rs = els.map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
      const x = Math.min(...rs.map(b => b.left)), y = Math.min(...rs.map(b => b.top))
      return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), w: Math.max(...rs.map(b => b.right)) - x + 16, h: Math.max(...rs.map(b => b.bottom)) - y + 16 }
    }, PICK)
    const name = `more-${frame}-${phone ? 'p' : 'd'}.png`
    await w.page.screenshot({ path: path.join(OUT, name), clip: { x: box.x, y: box.y, width: Math.min(box.w, phone ? 402 - box.x : 1536 - box.x), height: box.h } })
    console.log('wrote', name, w.errs.length ? 'ERRORS: ' + w.errs.join(' | ') : '')
    await w.ctx.close()
  }
}
await browser.close()
