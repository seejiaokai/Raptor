// Chat 251 (4 Dec 26): pictures for the leave-kinds round 4 — L8 redrawn and the new card L9 — drawn over the running
// app by changing the page in the browser; nothing in the app is changed.
//   L8  the "?" card's Leave group (draw-round4.mjs's l4w stage), its rule lines now naming every standby duty the
//       app's one rule covers — SC SPARE, AVALON and BB (his D3208 and his follow-up the same night). W1 two blocks,
//       W2 one list with a short line. Desktop and iPhone.
//   L9  "Other leave" (fable-l8-words.md §"A leave kind nobody planned for"): the bid window's More ▾ menu (D3203, drawn
//       as draw-round4.mjs's l5 stage drew it) with an "Other leave" row last (1); then the same window after picking
//       it: More ▾ lit with the row's code and a box for the leave's name, "Study leave" typed (2). iPhone.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round5.mjs      (ONLY=l8|l9 for one stage)
// Pictures: img/r5-<d|p>-<name>.png, 2x.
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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r5-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* a numbered dashed yellow box drawn over the element(s), as the drawings of record mark a place */
async function mark(w, sels, n, each, pad = 4) {
  await w.page.evaluate(({ sels, n, each, pad }) => {
    const all = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!all.length) return
    for (const els of (each ? all.map(e => [e]) : [all])) {
      const r = els.map(e => e.getBoundingClientRect())
      const x = Math.min(...r.map(b => b.left)) - pad, y = Math.min(...r.map(b => b.top)) - pad
      const x2 = Math.max(...r.map(b => b.right)) + pad, y2 = Math.max(...r.map(b => b.bottom)) + pad
      const d = document.createElement('div')
      d.className = 'm251'
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
      const b = document.createElement('div')
      b.className = 'm251'
      b.textContent = n
      // the number sits on the box's right edge, half-way down, so it never covers a code at the left
      b.style.cssText = `position:fixed;left:${x2 - 12}px;top:${y + (y2 - y) / 2 - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
      document.body.append(d, b)
    }
  }, { sels, n, each, pad })
}
const NEWK = [['MRL', 'marriage leave'], ['MAT', 'maternity leave'], ['NPM', 'no-pay maternity leave'], ['SPL', 'shared parental leave'], ['ADL', 'adoption leave']]

/* ---------------- L8: the "?" card's Leave group, every standby duty named -----------------------------------------
   Words: Opus drafts; a fresh Fable adjusts (D2441) — `fable-l9-words.md`. */
const WORDS = {
  // "stand by on", a fresh Fable's change (fable-l9-words.md): what a person says, and D3208's own words
  stay: 'cannot be planned, but may still stand by on SC SPARE, AVALON or BB',
  away: 'cannot be planned, and cannot stand by on SC SPARE, AVALON or BB',
  tag: 'cannot stand by on SC SPARE, AVALON or BB',
}
if (!ONLY || ONLY === 'l8') {
  for (const phone of [false, true]) {
    for (const frame of ['W1', 'W2']) {
      const w = await world(phone)
      await w.page.evaluate(() => window.go('inputs'))
      await w.page.waitForTimeout(900)
      // "+ Input" opens the input's own window on a desktop and a phone alike
      const plus = w.page.getByRole('button', { name: /\+ ?Input/ }).filter({ visible: true }).first()
      if (await plus.count()) await plus.click()
      else { await w.page.mouse.click(phone ? 200 : 560, phone ? 420 : 680); await w.page.waitForTimeout(500); await w.page.getByRole('button', { name: /\+ ?Input/ }).filter({ visible: true }).first().click() }
      await w.page.waitForSelector('#inTypeHelp')
      await w.page.locator('#inTypeHelp').scrollIntoViewIfNeeded()
      if (phone) await w.page.locator('#inTypeHelp').tap(); else await w.page.click('#inTypeHelp')
      await w.page.waitForSelector('#inTypePop')
      const r = await w.page.evaluate(({ frame, NEWK, WORDS }) => {
        const pop = document.querySelector('#inTypePop')
        const g = [...pop.querySelectorAll('.tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === 'LEAVE')
        if (!g) return 'no leave group'
        const gr = g.querySelector('.tylegend-gr')
        const rows = [...g.querySelectorAll('.tylegend-r')]
        const cl = rows.find(x => x.querySelector('b')?.textContent === 'CL')
        const mk = (code, name, line) => {
          const n = cl.cloneNode(true)
          n.querySelector('b').textContent = code
          n.querySelector('span').textContent = name
          if (line) { const i = document.createElement('i'); i.textContent = line; n.querySelector('span').append(i) }
          return n
        }
        const AWAY = ['OL', 'MAT', 'NPM', 'ADL']
        const all = [...rows.map(x => [x.querySelector('b').textContent, x.querySelector('span').firstChild.textContent.trim()]), ...NEWK]
        rows.forEach(x => x.remove())
        if (frame === 'W1') {
          gr.textContent = WORDS.stay; gr.classList.add('w-stay')
          let at = gr
          for (const [c, nm] of all.filter(([c]) => !AWAY.includes(c))) { const n = mk(c, nm); n.classList.add('w-stay'); at.after(n); at = n }
          const gr2 = gr.cloneNode(true); gr2.textContent = WORDS.away; gr2.classList.remove('w-stay'); gr2.classList.add('w-away')
          gr2.style.marginTop = '10px'
          at.after(gr2); at = gr2
          for (const [c, nm] of all.filter(([c]) => AWAY.includes(c))) { const n = mk(c, nm); n.classList.add('w-away'); at.after(n); at = n }
        } else {
          gr.textContent = WORDS.stay
          let at = gr
          for (const [c, nm] of all) { const n = mk(c, nm, AWAY.includes(c) ? WORDS.tag : ''); if (AWAY.includes(c)) n.classList.add('w-away'); at.after(n); at = n }
        }
        return 'ok'
      }, { frame, NEWK, WORDS })
      if (r !== 'ok') { console.log('L8', frame, r); await w.ctx.close(); continue }
      await w.page.waitForTimeout(300)
      await w.page.evaluate(() => [...document.querySelectorAll('#inTypePop .tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === 'LEAVE').scrollIntoView({ block: 'start' }))
      await w.page.waitForTimeout(200)
      const clip = await w.page.evaluate(phone => {
        const pop = document.querySelector('#inTypePop').getBoundingClientRect()
        const g = [...document.querySelectorAll('#inTypePop .tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === 'LEAVE').getBoundingClientRect()
        const vw = phone ? 402 : 1536
        const x = Math.max(0, pop.left - 12)
        return { x, y: Math.max(0, g.top - 12), width: Math.min(pop.width + 24, vw - x), height: g.bottom - g.top + 24 }
      }, phone)
      if (frame === 'W1') { await mark(w, ['.w-stay'], '1'); await mark(w, ['.w-away'], '2') }
      else await mark(w, ['.w-away'], '1', true, 1) // a gap between neighbouring rows' boxes (fable-l9-words.md)
      await shot(w, 'L8-' + frame, clip)
      if (w.errs.length) console.log('L8', frame, w.pre, 'errors:', w.errs.join(' | '))
      await w.ctx.close()
    }
  }
}

/* ---------------- L9: "Other leave" in More ▾, then its name box ---------------- */
const OTHER = { code: 'OTL', name: 'Other leave', typed: 'Study leave', hint: 'Which leave? (needed)' }
if (!ONLY || ONLY === 'l9') {
  for (const frame of ['menu', 'named']) {
    const w = await world(true)
    const page = w.page
    await page.evaluate(() => window.go('leavewar'))
    await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
    await page.waitForTimeout(800)
    const l = page.locator('[data-testid="cell-stiff-2026-12-09"]').first()
    await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
    await page.waitForTimeout(300)
    const bx = await l.boundingBox()
    await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2)
    await page.waitForSelector('[data-testid="bid-picker"]')
    await page.waitForTimeout(700)
    await page.locator('[data-testid="bid-picker"] .who').first().click({ force: true }).catch(() => {})
    const r = await page.evaluate(({ frame, OTHER }) => {
      const q = s => document.querySelector(s)
      const grid = q('[data-testid="bid-leave-grid"]')
      const el = q('[data-testid="bid-EL"]'), cl = q('[data-testid="bid-CL"]'), dots = q('[data-testid="bid-more"]')
      if (!grid || !el || !cl || !dots) return 'missing'
      grid.insertBefore(cl, el); el.style.display = 'none'   // option B of D3203: CL in EL's place, More ▾ eighth
      const cs = getComputedStyle(el)
      const wrap = document.createElement('div'); wrap.setAttribute('data-mock', 'new'); wrap.style.cssText = 'position:relative;display:flex'
      const b = dots.cloneNode(true); b.removeAttribute('data-testid'); b.textContent = frame === 'named' ? OTHER.code + ' ▾' : 'More ▾'; b.style.width = '100%'
      const lc = getComputedStyle(cl.querySelector('.lv-code') || cl)
      b.style.fontSize = lc.fontSize; b.style.fontWeight = lc.fontWeight; b.style.whiteSpace = 'nowrap'; b.style.lineHeight = 'normal'
      // its words in the middle, on the leave buttons' one centre line (his question, 4 Dec 26: the first drawing sat
      // them high — the ⋯ glyph's own alignment carried over; lesson 43)
      b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; b.style.paddingTop = '0'; b.style.paddingBottom = '0'
      if (frame === 'named') {
        // lit with the code (D3203): the lit leave button's own ring and the other-leave kinds' colours, as draw-more.mjs b-lit
        b.classList.add('lv', 'k-care', 'lit', 'k251-lit')
        b.style.background = cs.backgroundColor; b.style.borderColor = cs.borderColor; b.style.color = cs.color
      }
      wrap.append(b); grid.append(wrap)
      if (frame === 'named') {
        // the name box: a row of its own straight under the leave buttons, in the remarks box's own look
        const rmk = q('[data-testid="bid-remarks"]').closest('.inped-rmk')
        const row = document.createElement('div'); row.className = 'bidsheet-row'; row.setAttribute('data-mock', 'new')
        const box = rmk.cloneNode(true); box.classList.add('k251-name'); box.style.width = '100%'; box.style.flex = '1 1 auto'
        box.querySelector('label')?.remove()
        const ta = box.querySelector('textarea'); ta.removeAttribute('id'); ta.removeAttribute('data-testid')
        ta.placeholder = OTHER.hint; ta.value = OTHER.typed; ta.style.width = '100%'
        row.append(box)
        grid.closest('.bidsheet-row').after(row)
        return 'ok'
      }
      const menu = document.createElement('div'); menu.className = 'bp-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('data-mock', 'new')
      for (const [code, name] of [['EL', 'Embarkation leave'], ['MRL', 'Marriage leave'], ['MAT', 'Maternity leave'], ['NPM', 'No-pay maternity leave'], ['SPL', 'Shared parental leave'], ['ADL', 'Adoption leave'], [OTHER.code, OTHER.name]]) {
        const row = document.createElement('button'); row.type = 'button'; row.className = 'dchip bp-menu-item'; row.setAttribute('role', 'menuitem')
        const box = document.createElement('span'); box.textContent = code
        box.style.cssText = `display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:22px;padding:0 5px;border-radius:5px;font-size:11.5px;font-weight:700;border:1.5px solid ${cs.borderColor};background:${cs.backgroundColor};color:${cs.color}`
        const t = document.createElement('span'); t.textContent = name
        row.append(box, t)
        if (code === OTHER.code) row.classList.add('k251-other')
        menu.append(row)
      }
      menu.style.minWidth = '230px'
      const sheet = q('[data-testid="bid-picker"]')
      const holder = document.createElement('div'); holder.className = 'bidsheet'; holder.setAttribute('data-mock', 'holder')
      holder.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;box-shadow:none;overflow:visible;transform:none;z-index:100000;animation:none'
      sheet.parentElement.append(holder); holder.append(menu)
      menu.style.position = 'fixed'; menu.style.right = 'auto'; menu.style.bottom = 'auto'; menu.style.left = '0px'; menu.style.top = '0px'
      const want = b.getBoundingClientRect(), got = menu.getBoundingClientRect()
      menu.style.left = (want.right - got.width - got.left) + 'px'
      menu.style.top = (want.top - 6 - got.height - got.top) + 'px'
      return 'ok'
    }, { frame, OTHER })
    if (r !== 'ok') { console.log('L9', frame, r); await w.ctx.close(); continue }
    await page.waitForTimeout(300)
    const box = await page.evaluate(() => {
      const els = [document.querySelector('[data-testid="bid-picker"]'), ...document.querySelectorAll('[data-mock]:not([data-mock="holder"])')]
      const rs = els.map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
      const x = Math.min(...rs.map(b => b.left)), y = Math.min(...rs.map(b => b.top))
      return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), w: Math.max(...rs.map(b => b.right)) - x + 16, h: Math.max(...rs.map(b => b.bottom)) - y + 16 }
    })
    if (frame === 'menu') await mark(w, ['.k251-other'], '1')
    else await mark(w, ['.k251-name'], '2')
    await shot(w, 'L9-' + frame, { x: box.x, y: box.y, width: Math.min(box.w, 402 - box.x), height: Math.min(box.h, 874 - box.y) })
    if (w.errs.length) console.log('L9', frame, 'errors:', w.errs.join(' | '))
    await w.ctx.close()
  }
}
await browser.close()
