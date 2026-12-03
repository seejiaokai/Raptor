// Chat 250 (4 Dec 26): pictures for the leave-kinds round L4–L7, drawn over the running app by changing the page in
// the browser — nothing in the app is changed.
//   L4 standby   — an input's window, the "?" card beside Type ("What each type means"), its Leave group: today, and
//                  the five new kinds added as A (MAT, NPM, ADL out of reach as OL; MRL, SPL may stand an SC SPARE as
//                  LL and PL) and B (all five may stand an SC SPARE, as every other-leave kind today).
//   L5 who       — the bid window's More ▾ menu (D3203, drawn as chat 246's draw-more.mjs drew it) at iPhone size: A as
//                  ruled, every row open; B with MAT and NPM greyed for a man. And Admin → Users with the new box B
//                  needs on every person.
//   L6 colour    — the Leave War grid in March, Piston's four weeks of MAT (Mon 2 – Sun 29 Mar 26) beside Ranger's CCL,
//                  PL and CL: A in the other-leave blue the five built kinds wear; B a deeper shade for the new kinds.
//   L7 code      — the same grid: today Ranger's CL and PL readable by all; B the new kind's box with no letters.
// Run from raptor-port/ against a built bundle on PORT (default 4180):
//   node docs/mock/2026-12-04-leave-types/draw-round4.mjs      (ONLY=l4|l5|l6 for one stage)
// Pictures: img/r4-<d|p>-<name>.png, 2x.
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
const shot = (w, name, clip) => w.page.screenshot({ path: path.join(OUT, `r4-${w.pre}-${name}.png`), ...(clip ? { clip } : {}) })
/* a numbered dashed yellow box drawn over the element(s), as the drawings of record mark a place */
async function mark(w, sels, n, each) {
  await w.page.evaluate(({ sels, n, each }) => {
    const all = sels.flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getBoundingClientRect().width > 0)
    if (!all.length) return
    for (const els of (each ? all.map(e => [e]) : [all])) {
    const r = els.map(e => e.getBoundingClientRect())
    const x = Math.min(...r.map(b => b.left)) - 4, y = Math.min(...r.map(b => b.top)) - 4
    const x2 = Math.max(...r.map(b => b.right)) + 4, y2 = Math.max(...r.map(b => b.bottom)) + 4
    const d = document.createElement('div')
    d.className = 'm250'
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;border:3px dashed #FFD23F;border-radius:7px;z-index:2147483646;pointer-events:none`
    const b = document.createElement('div')
    b.className = 'm250'
    b.textContent = n
    // the number sits on the box's right edge, half-way down, so it never covers a code at the left
    b.style.cssText = `position:fixed;left:${x2 - 12}px;top:${y + (y2 - y) / 2 - 12}px;width:24px;height:24px;border-radius:12px;background:#FFD23F;color:#111;font:700 14px/24px system-ui;text-align:center;z-index:2147483647;pointer-events:none`
    document.body.append(d, b)
    }
  }, { sels, n, each })
}
const unmark = w => w.page.evaluate(() => document.querySelectorAll('.m250').forEach(e => e.remove()))
const NEWK = [['MRL', 'marriage leave'], ['MAT', 'maternity leave'], ['NPM', 'no-pay maternity leave'], ['SPL', 'shared parental leave'], ['ADL', 'adoption leave']]

/* ---------------- L4: the "?" card's Leave group ---------------- */
if (!ONLY || ONLY === 'l4') {
  for (const frame of ['today', 'A', 'B']) {
    const w = await world(false)
    await w.page.evaluate(() => window.go('inputs'))
    await w.page.waitForTimeout(900)
    // a free day on the month's calendar, then "+ Input", then the "?" beside Type
    await w.page.locator('.ical-day, [data-testid^="ical-day-"]').filter({ hasText: /^\s*9\s*$/ }).first().click().catch(() => {})
    await w.page.waitForTimeout(500)
    let plus = w.page.getByRole('button', { name: '+ Input' }).first()
    if (!(await plus.count())) { await w.page.mouse.click(560, 680); await w.page.waitForTimeout(500); plus = w.page.getByRole('button', { name: '+ Input' }).first() }
    await plus.click()
    await w.page.waitForSelector('#inTypeHelp')
    await w.page.click('#inTypeHelp')
    await w.page.waitForSelector('#inTypePop')
    const r = await w.page.evaluate(({ frame, NEWK }) => {
      const pop = document.querySelector('#inTypePop')
      pop.style.maxHeight = 'none'; pop.style.overflow = 'visible'
      const g = [...pop.querySelectorAll('.tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === 'LEAVE')
      if (!g) return 'no leave group'
      const rows = [...g.querySelectorAll('.tylegend-r')]
      const ol = rows.find(x => x.querySelector('b')?.textContent === 'OL')
      const cl = rows.find(x => x.querySelector('b')?.textContent === 'CL')
      g.querySelector('.tylegend-gr').classList.add('k250-shared')
      ol.classList.add('k250-ol')
      rows.filter(x => ['PL', 'LL'].includes(x.querySelector('b')?.textContent)).forEach(x => x.classList.add('k250-ll'))
      if (frame === 'today') return 'ok'
      const away = ol.querySelector('i').textContent
      let at = cl
      for (const [code, name] of NEWK) {
        const n = (['MAT', 'NPM', 'ADL'].includes(code) && frame === 'A') ? ol.cloneNode(true) : cl.cloneNode(true)
        n.classList.remove('k250-ol')
        n.querySelector('b').textContent = code
        const sp = n.querySelector('span')
        sp.firstChild.textContent = name
        if (n.querySelector('i')) n.querySelector('i').textContent = away
        n.classList.add('k250-new', 'k250-' + code, ['MAT', 'NPM', 'ADL'].includes(code) && frame === 'A' ? 'k250-out' : 'k250-in')
        at.after(n); at = n
      }
      return 'ok'
    }, { frame, NEWK })
    if (r !== 'ok') { console.log('L4', frame, r); await w.ctx.close(); continue }
    await w.page.waitForTimeout(300)
    // the picture: the card's heading to the foot of the Leave group
    const clip = await w.page.evaluate(() => {
      const pop = document.querySelector('#inTypePop').getBoundingClientRect()
      const g = [...document.querySelectorAll('#inTypePop .tylegend-g')].find(x => x.querySelector('.tylegend-gt')?.textContent.trim().toUpperCase() === 'LEAVE').getBoundingClientRect()
      return { x: pop.left - 16, y: pop.top - 8, width: pop.width + 40, height: g.bottom - pop.top + 28 }
    })
    if (frame === 'today') { await mark(w, ['.k250-shared'], '1'); await mark(w, ['.k250-ol i'], '2') }
    if (frame === 'A') { await mark(w, ['.k250-out'], '1', true); await mark(w, ['.k250-in'], '2', true) }
    if (frame === 'B') { await mark(w, ['.k250-new'], '1') }
    await shot(w, 'L4-' + frame, clip)
    if (w.errs.length) console.log('L4', frame, 'errors:', w.errs.join(' | '))
    await w.ctx.close()
  }
}

/* ---------------- L4w: his D3208 "is there a better way to word it and organise this" — the Leave group redrawn -----
   W1 (two blocks): the group's rows sorted by what each allows, each block led by its one rule line in the card's own
      rule style (.tylegend-gr) — "may still stand an SC SPARE" first, then "out of reach"; every row its code and name
      only, so no rule is printed twice.
   W2 (one list, short tag): today's order and group line; each out-of-reach row's long line replaced by a short one.
   Words: the rule lines as WORDS below (Opus drafts; a fresh Fable adjusts, D2441). Both sizes: desktop and iPhone. */
const WORDS = {
  stay: 'cannot be planned, but may still stand an SC SPARE',
  // the Medical group's own line on the same card, word for word (§1b test 9: a family speaks alike)
  away: 'cannot be planned, and cannot stand an SC SPARE',
  tag: 'cannot stand an SC SPARE', // a fresh Fable's word (fable-l8-words.md): it mirrors the group line and Medical's
}
if (!ONLY || ONLY === 'l4w') {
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
        const byCode = c => rows.find(x => x.querySelector('b')?.textContent === c)
        const ol = byCode('OL'), cl = byCode('CL')
        const plain = cl // a row with no line of its own
        const mk = (code, name, line) => {
          const n = plain.cloneNode(true)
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
          let at = gr
          for (const [c, nm] of all) { const n = mk(c, nm, AWAY.includes(c) ? WORDS.tag : ''); if (AWAY.includes(c)) n.classList.add('w-away'); at.after(n); at = n }
        }
        return 'ok'
      }, { frame, NEWK, WORDS })
      if (r !== 'ok') { console.log('L4w', frame, r); await w.ctx.close(); continue }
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
      else await mark(w, ['.w-away'], '1', true)
      await shot(w, 'L4w-' + frame, clip)
      if (w.errs.length) console.log('L4w', frame, w.pre, 'errors:', w.errs.join(' | '))
      await w.ctx.close()
    }
  }
}

/* ---------------- L5: the More ▾ menu, and Admin → Users ---------------- */
if (!ONLY || ONLY === 'l5') {
  for (const frame of ['A', 'B']) {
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
    // option B of D3203 as chat 246 drew it: CL in EL's place, the 8th place More ▾, its menu open above it
    const r = await page.evaluate(frame => {
      const q = s => document.querySelector(s)
      const grid = q('[data-testid="bid-leave-grid"]')
      const el = q('[data-testid="bid-EL"]'), cl = q('[data-testid="bid-CL"]'), dots = q('[data-testid="bid-more"]')
      if (!grid || !el || !cl || !dots) return 'missing'
      grid.insertBefore(cl, el); el.style.display = 'none'
      const wrap = document.createElement('div'); wrap.setAttribute('data-mock', 'new'); wrap.style.cssText = 'position:relative;display:flex'
      const b = dots.cloneNode(true); b.removeAttribute('data-testid'); b.textContent = 'More ▾'; b.style.width = '100%'
      const lc = getComputedStyle(cl.querySelector('.lv-code') || cl)
      b.style.fontSize = lc.fontSize; b.style.fontWeight = lc.fontWeight; b.style.whiteSpace = 'nowrap'; b.style.lineHeight = 'normal'
      wrap.append(b); grid.append(wrap)
      const menu = document.createElement('div'); menu.className = 'bp-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('data-mock', 'new')
      const cs = getComputedStyle(el)
      for (const [code, name] of [['EL', 'Embarkation leave'], ['MRL', 'Marriage leave'], ['MAT', 'Maternity leave'], ['NPM', 'No-pay maternity leave'], ['SPL', 'Shared parental leave'], ['ADL', 'Adoption leave']]) {
        const row = document.createElement('button'); row.type = 'button'; row.className = 'dchip bp-menu-item'; row.setAttribute('role', 'menuitem')
        const box = document.createElement('span'); box.textContent = code
        box.style.cssText = `display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:22px;padding:0 5px;border-radius:5px;font-size:11.5px;font-weight:700;border:1.5px solid ${cs.borderColor};background:${cs.backgroundColor};color:${cs.color}`
        const t = document.createElement('span'); t.textContent = name
        row.append(box, t)
        if (frame === 'B' && (code === 'MAT' || code === 'NPM')) { row.disabled = true; row.classList.add('k250-off'); row.style.opacity = '.38' }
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
    }, frame)
    if (r !== 'ok') { console.log('L5', frame, r); await w.ctx.close(); continue }
    await page.waitForTimeout(300)
    const box = await page.evaluate(() => {
      const els = [document.querySelector('[data-testid="bid-picker"]'), ...document.querySelectorAll('[data-mock]:not([data-mock="holder"])')]
      const rs = els.map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
      const x = Math.min(...rs.map(b => b.left)), y = Math.min(...rs.map(b => b.top))
      return { x: Math.max(0, x - 8), y: Math.max(0, y - 8), w: Math.max(...rs.map(b => b.right)) - x + 16, h: Math.max(...rs.map(b => b.bottom)) - y + 16 }
    })
    if (frame === 'B') await mark(w, ['.k250-off'], '1')
    else await mark(w, ['[data-mock="new"].bp-menu .bp-menu-item'], '1')
    await shot(w, 'L5-' + frame, { x: box.x, y: box.y, width: Math.min(box.w, 402 - box.x), height: box.h })
    if (w.errs.length) console.log('L5', frame, 'errors:', w.errs.join(' | '))
    await w.ctx.close()
  }
  // B's cost: a new box on every person in Admin → Users (desktop)
  const w = await world(false)
  await w.page.evaluate(() => window.go('admin'))
  await w.page.waitForTimeout(900)
  // the first visible "Anvil" — the people list's row (a hidden puck elsewhere carries the name too)
  const ab = await w.page.evaluate(() => {
    const e = [...document.querySelectorAll('#accList .acc-name')].find(e => e.textContent.trim() === 'Anvil')
    e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + 5, y: b.top + b.height / 2 }
  })
  await w.page.mouse.click(ab.x, ab.y)
  await w.page.waitForSelector('#accGiveRole, #accEdRole').catch(() => {})
  await w.page.waitForTimeout(400)
  const ok = await w.page.evaluate(() => {
    const rs = document.querySelector('#accGiveRole, #accEdRole')
    if (!rs) return 'no role box'
    const field = rs.closest('.mfield')
    const sel = field.querySelector('select')
    if (!sel) return 'no select'
    const n = field.cloneNode(true)
    n.querySelector('label').textContent = 'Sex'
    const s = n.querySelector('select'); s.innerHTML = '<option>Not set</option><option>Male</option><option>Female</option>'
    n.classList.add('k250-sex'); field.after(n)
    // the row of two boxes becomes three: let the grid take the new one in its stride
    const p = field.parentElement; const cs = getComputedStyle(p)
    if (cs.display === 'grid') p.style.gridTemplateColumns = '1fr 1fr 0.6fr'
    window.__rowTop = field.closest('[class]').getBoundingClientRect().top
    return 'ok'
  })
  if (ok !== 'ok') console.log('L5 users', ok)
  else {
    const clip = await w.page.evaluate(() => {
      const a = [...document.querySelectorAll('#accList .acc-name')].find(e => e.textContent.trim() === 'Anvil').getBoundingClientRect()
      const cancel = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Cancel' && b.getBoundingClientRect().width > 0).getBoundingClientRect()
      const sex = document.querySelector('.k250-sex').getBoundingClientRect()
      const left = a.left - 14
      return { x: left, y: a.top - 14, width: Math.max(sex.right, cancel.right) - left + 16, height: cancel.bottom - a.top + 28 }
    })
    await mark(w, ['.k250-sex'], '2')
    await shot(w, 'L5-B-users', clip)
  }
  if (w.errs.length) console.log('L5 users errors:', w.errs.join(' | '))
  await w.ctx.close()
}

/* ---------------- L6 and L7: the grid in March ---------------- */
if (!ONLY || ONLY === 'l6') {
  for (const frame of ['L7-today', 'L6-A', 'L6-B', 'L7-B']) {
    const w = await world(false)
    const page = w.page
    await page.evaluate(() => window.go('leavewar'))
    await page.waitForSelector('[data-testid="row-stiff"]', { state: 'attached' })
    await page.waitForTimeout(800)
    await page.getByRole('button', { name: 'MAR', exact: true }).click()
    await page.waitForTimeout(900)
    const r = await page.evaluate(frame => {
      const row = name => [...document.querySelectorAll('tr[data-testid^="row-"]')].find(r => r.querySelector('th, td')?.innerText.trim().startsWith(name))
      const piston = row('Piston'), ranger = row('Ranger')
      if (!piston || !ranger) return 'rows missing'
      const pid = piston.dataset.testid.slice(4)
      // Ranger's CCL, PL and CL in March are waiting bids (dashed); drawn approved here so their fill can be compared
      ranger.querySelectorAll('td[data-testid$="-2026-03-02"], td[data-testid$="-2026-03-16"], td[data-testid$="-2026-03-17"]').forEach(td => {
        td.classList.add('k250-rg'); const s = td.querySelector('.c'); if (s) { s.classList.remove('s-w'); s.classList.add('s-a') }
      })
      if (frame === 'L7-today') return 'ok'
      if (frame === 'L6-B') {
        const st = document.createElement('style')
        st.textContent = '.c.k-care.k-new.s-a { --h: 74,104,255 !important; --ink: #F2F4FF !important; --fill: .66 !important; }'
        document.head.append(st)
      }
      for (let d = 2; d <= 29; d++) {
        const iso = '2026-03-' + String(d).padStart(2, '0')
        const td = piston.querySelector(`td[data-testid="cell-${pid}-${iso}"]`)
        if (!td) return 'cell missing ' + iso
        const s = document.createElement('span')
        s.className = 'c k-care s-a whole wide' + (d > 2 ? ' jl' : '') + (d < 29 ? ' jr' : '') + (frame === 'L6-B' ? ' k-new' : '')
        s.textContent = frame === 'L7-B' ? '' : 'MAT'
        td.replaceChildren(s); td.classList.add('hasc', 'k250-mat')
      }
      return 'ok'
    }, frame)
    if (r !== 'ok') { console.log(frame, r); await w.ctx.close(); continue }
    // the SXO group sits below the screen's foot at a desktop's height: bring Piston's row to the middle
    await page.evaluate(() => document.querySelector('td[data-testid$="-2026-03-15"]') && [...document.querySelectorAll('tr[data-testid^="row-"]')].find(r => r.querySelector('td')?.innerText.trim().startsWith('Piston')).querySelector('td[data-testid$="-2026-03-15"]').scrollIntoView({ block: 'center', inline: 'nearest' }))
    await page.waitForTimeout(400)
    // the picture: the name column to Tue 31 Mar, the date heads, the SXO group from Reaper to Saber
    const clip = await page.evaluate(() => {
      const row = name => [...document.querySelectorAll('tr[data-testid^="row-"]')].find(r => r.querySelector('th, td')?.innerText.trim().startsWith(name))
      const top = row('Cinch').getBoundingClientRect(), bot = row('Saber').getBoundingClientRect()
      const end = document.querySelector('td[data-testid$="-2026-03-31"]').getBoundingClientRect()
      const head = document.querySelector('thead')?.getBoundingClientRect()
      // the row itself starts far to the left (the grid is scrolled to March); its name cell stays pinned at the left
      const left = row('Reaper').querySelector('td, th').getBoundingClientRect().left
      return { left, top: top.top, bot: bot.bottom, end: end.right, head }
    })
    // the grid's head is far above the group: shoot the group only, the dates read from the head in a second strip
    const body = { x: clip.left - 4, y: clip.top - 4, width: clip.end - clip.left + 8, height: clip.bot - clip.top + 8 }
    if (process.env.DEBUG) console.log(frame, JSON.stringify(clip), JSON.stringify(body))
    // Ranger's boxes sit right under the bar: a mark round them would cover the bar's own, so L6 marks the bar only
    if (frame === 'L7-today') await mark(w, ['.k250-rg'], '1')
    if (frame === 'L6-A' || frame === 'L6-B') await mark(w, ['.k250-mat'], '1')
    if (frame === 'L7-B') await mark(w, ['.k250-mat'], '1')
    await shot(w, frame, body)
    if (w.errs.length) console.log(frame, 'errors:', w.errs.join(' | '))
    await w.ctx.close()
  }
}
await browser.close()
console.log('done ->', OUT)
