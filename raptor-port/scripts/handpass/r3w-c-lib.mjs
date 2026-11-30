/* Round 3's sentences — walker C's driver (chat 214, 29 Nov 26). A copy of r3w-lib.mjs extended: sign in and out
   within the same tab (walk-scripts §3), the toast read, a phone tap pictured within ~100ms, and the Inputs calendar,
   the Scheduler Board, OIL Earn and the Leave War reached through their own controls (routes from wr4-lib.mjs and
   cr-a1-lib.mjs, each proved on screen by this walk before it is relied on). */
import { mkdirSync, rmSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, webkit } from '@playwright/test'
import { serveFrozen, WALK_DIR } from './isr-serve.mjs'

export const BASE = 'http://localhost:4419'
export const OUT = process.env.R3W_OUT || ''
if (!WALK_DIR) throw new Error('WALK_DIR must name the frozen build folder')
if (!OUT) throw new Error('R3W_OUT must name this run\'s picture folder')

export const PHONE = { width: 390, height: 844 }
export const DESK = { width: 1440, height: 900 }
export const sleep = ms => new Promise(r => setTimeout(r, ms))

let n = 0
export function freshOut() { if (existsSync(OUT)) rmSync(OUT, { recursive: true }); mkdirSync(OUT, { recursive: true }) }

export async function open({ vp = DESK, engine = 'chromium', phone = false } = {}) {
  const B = engine === 'webkit' ? webkit : chromium
  const browser = await B.launch({ headless: true })
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: engine !== 'webkit' } : {}) })
  await serveFrozen(ctx, BASE)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  page.on('dialog', d => { errors.push('DIALOG ' + d.message()); d.dismiss().catch(() => {}) })
  await page.goto(BASE + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await page.waitForSelector('#luser')
  return { browser, ctx, page, errors, phone }
}

export async function signIn(page, user, pass) {
  await page.waitForSelector('#luser')
  await page.evaluate(d => { const w = window; if (typeof w.lwSetMemberToday === 'function') w.lwSetMemberToday(d) }, '2000-01-01')
  await page.fill('#luser', user)
  await page.fill('#lpass', pass ?? (user === 'ad' ? 'a' : user === 'us' ? 'us' : 'x'))
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 15000 })
  await page.waitForTimeout(600)
  return page.evaluate(() => { const w = window; return { me: w.ME && (w.ME.cs || w.ME.id), id: w.ME && w.ME.id, page: w.CURPAGE } })
}

export async function signOut(page) {
  await page.keyboard.press('Escape').catch(() => {})
  if (await page.locator('#logout').isVisible().catch(() => false)) await page.locator('#logout').click()
  else { await page.locator('#burger').click(); await page.waitForTimeout(400); await page.locator('#drawerLogout').click() }
  await page.waitForTimeout(500)
  if (!(await page.locator('#luser').isVisible().catch(() => false))) {
    const conf = page.getByRole('button', { name: /^(Logout|Sign out|Yes|Confirm|OK)/ })
    if (await conf.count()) { await conf.first().click(); await page.waitForTimeout(500) }
  }
  await page.waitForSelector('#luser', { timeout: 8000 })
}
export async function as(page, user, pass) { await signOut(page); return signIn(page, user, pass) }

export async function go(page, to) {
  await page.evaluate(p => window.go(p), to)
  await page.waitForFunction(p => window.CURPAGE === p, to)
  await page.waitForTimeout(400)
}

/* a press the way the device presses: a tap on a phone, a click on a desktop */
export async function press(w, loc) {
  const l = (typeof loc === 'string' ? w.page.locator(loc) : loc).filter({ visible: true }).first()
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) await l.tap(); else await l.click()
  await sleep(w.phone ? 650 : 250)
}
/* a phone tap pictured within ~100ms of the lift (D1281), then the settled picture */
export async function tapPic(w, loc, name, around = null) {
  const l = (typeof loc === 'string' ? w.page.locator(loc) : loc).filter({ visible: true }).first()
  await l.scrollIntoViewIfNeeded().catch(() => {})
  if (w.phone) { await l.tap(); const f = await pic(w.page, name + '-at-tap'); await sleep(650); return f }
  await l.click(); await sleep(250); return null
}

/* a picture: the whole screen, or cut to a locator's box with a margin (D1273) */
export async function pic(page, name, loc = null, pad = 24) {
  n += 1
  const file = join(OUT, String(n).padStart(2, '0') + '-' + name + '.png')
  if (loc) {
    const l = typeof loc === 'string' ? page.locator(loc).filter({ visible: true }).first() : loc
    await l.scrollIntoViewIfNeeded().catch(() => {})
    const b = await l.boundingBox().catch(() => null)
    if (b) {
      const vp = page.viewportSize()
      const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
      const width = Math.max(10, Math.min(vp.width - x, b.width + 2 * pad)), height = Math.max(10, Math.min(vp.height - y, b.height + 2 * pad))
      await page.screenshot({ path: file, clip: { x, y, width, height } })
      return file.split(/[\\/]/).pop()
    }
  }
  await page.screenshot({ path: file })
  return file.split(/[\\/]/).pop()
}
/* the union box of several elements, as a clip */
export async function picBoxes(page, name, sels, pad = 16) {
  const b = await page.evaluate(([sels, pad]) => {
    const r = []
    for (const s of sels) for (const e of document.querySelectorAll(s)) { const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1) r.push(q) }
    if (!r.length) return null
    const x = Math.max(0, Math.min(...r.map(q => q.left)) - pad), y = Math.max(0, Math.min(...r.map(q => q.top)) - pad)
    const X = Math.min(innerWidth, Math.max(...r.map(q => q.right)) + pad), Y = Math.min(innerHeight, Math.max(...r.map(q => q.bottom)) + pad)
    return { x, y, width: Math.max(10, X - x), height: Math.max(10, Y - y) }
  }, [sels, pad])
  n += 1
  const file = join(OUT, String(n).padStart(2, '0') + '-' + name + '.png')
  await page.screenshot({ path: file, ...(b ? { clip: b } : {}) })
  return file.split(/[\\/]/).pop()
}

export const shownToast = page => page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const cs = getComputedStyle(t); return +cs.opacity > 0.05 && t.getBoundingClientRect().height > 0 ? (t.textContent || '').replace(/\s+/g, ' ').trim() : '' })
export const ids = page => page.evaluate(() => window.INPUTS.map(r => String(r.iid)))

const results = []
export function check(id, ok, note) { results.push({ id, ok: !!ok, note }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${note}`) }
export function record(id, note) { results.push({ id, ok: null, note }); console.log(`RECORD ${id} — ${note}`) }
export function nw(id, note) { results.push({ id, ok: 'nw', note }); console.log(`NOT WALKED ${id} — ${note}`) }
export function log(s) { console.log('  · ' + s) }
export function summary(errors = []) {
  const f = results.filter(r => r.ok === false).length, p = results.filter(r => r.ok === true).length
  console.log(`\n${p} PASS · ${f} FAIL · ${results.filter(r => r.ok === null).length} RECORD · ${results.filter(r => r.ok === 'nw').length} NOT WALKED`)
  console.log('errors', errors.length, JSON.stringify(errors.slice(0, 12)))
  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ results, errors }, null, 1))
  return results
}

/* ---------- the Inputs calendar (wr4-lib.mjs routes) ---------- */
export const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
export async function toMonth(w, y, m) {
  await go(w.page, 'inputs')
  if (await w.page.locator('#inCalBtn').getAttribute('aria-pressed') !== 'true') await press(w, '#inCalBtn')
  for (let i = 0; i < 60; i++) {
    const [name, year] = (await w.page.locator('#inpCal .ic-mon').innerText()).trim().toLowerCase().split(/\s+/)
    const d = y * 12 + (m - 1) - (+year * 12 + MONTHS.indexOf(name.slice(0, 3)))
    if (!d) { await sleep(400); return `${name} ${year}` }
    await press(w, d > 0 ? '#icNext' : '#icPrev'); await sleep(300)
  }
  throw new Error('the Inputs calendar never reached the month')
}
export async function openDay(w, iso) {
  const at = await toMonth(w, +iso.slice(0, 4), +iso.slice(5, 7))
  await w.page.locator(`#inpCal [data-icday="${iso}"]`).focus()
  await w.page.keyboard.press('Enter')
  await w.page.locator('[data-testid="win-inputsday"]').waitFor()
  await sleep(350)
  return at
}
/* the questions a Save can raise: no document; OIL as `oil` ('yes' | 'no' | 'back') */
export async function answerAsks(w, oil = 'yes') {
  const asked = []
  for (let i = 0; i < 5; i++) {
    await sleep(350)
    const p = w.page
    if (await p.locator('[data-testid="docconf-nodoc"]:visible').count()) { asked.push('document'); await press(w, '[data-testid="docconf-nodoc"]'); continue }
    if (await p.locator('[data-testid="oilconf"]:visible').count()) {
      const ask = ((await p.locator('[data-testid="oilconf"]').innerText()) || '').replace(/\s+/g, ' ').trim()
      asked.push('oil: ' + ask.slice(0, 200))
      if (oil === 'back') { await press(w, '[data-testid="oilconf-cancel"]'); break }
      const y = p.locator(oil === 'no' ? '[data-testid="oil-no"]:visible, [data-testid="oil-none"]:visible' : '[data-testid="oil-all"]:visible, [data-testid="oil-yes"]:visible')
      if (await y.count()) await press(w, y)
      await press(w, '[data-testid="oilconf-save"]'); continue
    }
    if (await p.locator('[data-testid="inped-swap-go"]:visible').count()) { asked.push('swap'); await press(w, '[data-testid="inped-swap-go"]'); continue }
    break
  }
  return asked
}
/* file an input through a day of the calendar and its "+ Input" */
export async function fileInput(w, iso, spec) {
  await openDay(w, iso)
  const before = await ids(w.page)
  await press(w, '#icPopAdd')
  await w.page.locator('#inpEditPop #inpEditType').waitFor()
  await w.page.selectOption('#inpEditPop #inpEditType', spec.type)
  await sleep(200)
  if (spec.people) {
    if (spec.people.length > 1) {
      await press(w, '#inpEditPop [data-testid="pp-several"]')
      for (const id of spec.people) if ((await w.page.locator(`#inpEditPop [data-pp="${id}"]`).getAttribute('aria-pressed')) !== 'true') await press(w, `#inpEditPop [data-pp="${id}"]`)
      const lit = await w.page.evaluate(() => [...document.querySelectorAll('#inpEditPop [data-pp][aria-pressed="true"]')].map(b => b.getAttribute('data-pp')))
      for (const id of lit) if (!spec.people.includes(id)) await press(w, `#inpEditPop [data-pp="${id}"]`)
    } else if (await w.page.locator('#inpEditPop #inpEditPerson').count()) await w.page.selectOption('#inpEditPop #inpEditPerson', spec.people[0])
  }
  if (spec.span && await w.page.locator(`#inpEditSpan [data-span="${spec.span}"]`).count()) await press(w, `#inpEditSpan [data-span="${spec.span}"]`)
  if (spec.from) {
    const ad = w.page.locator('#inpEditPop #inpEditAllday')
    if (await w.page.locator('#inpEditSpan [data-span="custom"]').count()) await press(w, '#inpEditSpan [data-span="custom"]')
    else if (await ad.count() && await ad.isChecked()) await ad.click()
    await w.page.fill('#inpEditPop #inpEditStart', spec.from); await w.page.fill('#inpEditPop #inpEditEnd', spec.to)
  }
  if (spec.title) { const t = w.page.locator('#inpEditPop #inpEditOwnTitle'); if (await t.count()) await t.fill(spec.title) }
  if (spec.remarks) await w.page.fill('#inpEditPop #inpEditRmk', spec.remarks)
  if (spec.beforeSave) await spec.beforeSave()
  await press(w, '#inpEditSave')
  const asked = await answerAsks(w, spec.oil || 'yes')
  const said = await shownToast(w.page)
  const made = (await ids(w.page)).filter(x => !before.includes(x))
  const stillOpen = await w.page.locator('[data-testid="win-inputedit"]:visible').count()
  if (stillOpen && spec.oil === 'back') { await w.page.keyboard.press('Escape'); await sleep(300); const d = w.page.getByRole('button', { name: /Discard|Close it/ }).first(); if (await d.count()) await d.click().catch(() => {}) }
  if (await w.page.locator('[data-testid="win-inputsday-x"]:visible').count()) await press(w, '[data-testid="win-inputsday-x"]')
  log(`filed ${JSON.stringify({ ...spec, beforeSave: undefined })} on ${iso}: new ${JSON.stringify(made)}; asked ${JSON.stringify(asked)}; note ${JSON.stringify(said)}; window still open ${!!stillOpen}`)
  return { iid: made.length === 1 ? made[0] : null, asked, said }
}
export const recOf = (page, iid) => page.evaluate(i => { const r = window.INPUTS.find(x => String(x.iid) === String(i)); return r ? { type: r.type, date: r.date, s: r.s, e: r.e, allday: r.allday, person: r.person, people: (r.people || []).map(p => p.p), acc: r.acc, oil: r.oil, by: r.by } : null }, iid)

/* ---------- the Scheduler Board and OIL Earn (cr-a1-lib.mjs routes) ---------- */
export async function boardOn(w, di) {
  const { page } = w
  const open = await page.evaluate(() => (document.querySelector('#schedBoard') && document.querySelector('#schedBoard').offsetWidth ? window.SBDAY : null))
  if (open === di) return 'already'
  if (open != null) await boardOff(w)
  await go(page, 'editsched')
  const door = page.locator(`#eWeek [data-sbday="${di}"]`).filter({ visible: true }).first()
  if (await door.count()) { await door.scrollIntoViewIfNeeded(); if (w.phone) await door.tap(); else await door.click() }
  else await page.evaluate(d => window.openScheduler(d), di)
  await page.waitForSelector('#schedBoard', { timeout: 8000 })
  await sleep(700)
  return (await door.count()) ? 'the day\'s board button' : 'openScheduler (no button drawn)'
}
export async function boardOff(w) {
  if (!(await w.page.locator('#schedBoard:visible').count())) return false
  const x = w.page.locator('#sbDone:visible').first()
  if (await x.count()) { await press(w, x); await sleep(400) }
  return true
}
export async function oilButton(w) {
  const b = w.page.locator('#sbOil:visible').first()
  if (await b.count()) { await press(w, b); await sleep(500); return 'pressed #sbOil' }
  const alt = w.page.locator('#schedBoard [data-oilmode]:visible').first()
  if (!(await alt.count())) return 'NO OIL BUTTON'
  await press(w, alt); await sleep(500); return 'pressed the day bar\'s OIL Earn'
}
export async function oilOn(page) {
  return page.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!b && [...b.querySelectorAll('[data-oilitem]')].some(e => e.offsetParent !== null) })
}
export async function oilPucks(page) {
  return page.evaluate(() => [...document.querySelectorAll('#schedBoard .seat.oilpk')].filter(e => e.offsetParent !== null)
    .map(e => ({ who: e.dataset.oilp || null, item: e.dataset.oilitem || null, on: e.classList.contains('on'), inert: e.classList.contains('inert'), title: e.getAttribute('title') || '' })))
}

/* ---------- the Leave War (w4-lib.mjs routes) ---------- */
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
export async function lwOpen(w, iso) {
  const { page } = w
  await go(page, 'leavewar')
  await page.waitForSelector('[data-testid^="row-"]', { timeout: 15000 })
  await sleep(600)
  const m = page.locator(`[data-testid="month-${MON[+iso.slice(5, 7) - 1]}"]`).filter({ visible: true }).first()
  if (await m.count()) { await press(w, m); await sleep(900) }
  await page.locator(`[data-testid="head-${iso}"]`).waitFor({ state: 'attached', timeout: 8000 }).catch(() => {})
  await sleep(400)
}
export async function lwCell(page, id, iso) {
  return page.evaluate(([p, d]) => {
    const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`)
    if (!c) return { box: 'NO CELL DRAWN' }
    const chip = c.querySelector('.c')
    return { box: ((chip || c).innerText || '').replace(/\s+/g, ' ').trim(), title: (c.getAttribute('title') || (chip && chip.getAttribute('title')) || '').slice(0, 200), cls: String((chip || c).className).slice(0, 80) }
  }, [id, iso])
}
/* A HOVER PICTURED: the mouse rests on the element; a headless browser draws no native tooltip, so the walker adds a
   caption box (dashed orange, marked "walker's caption") holding the element's title AS READ, beside it, takes the
   picture cut to both, then removes the caption. The words in the caption are the app's; the box is the walker's. */
export async function hoverPic(page, loc, name, pad = 30) {
  const l = typeof loc === 'string' ? page.locator(loc).filter({ visible: true }).first() : loc
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.hover().catch(() => {})
  await sleep(300)
  const title = await l.getAttribute('title')
  const b = await l.boundingBox()
  if (!b) return { title, file: null }
  await page.evaluate(([t, b]) => {
    const d = document.createElement('div'); d.id = 'r3wcap'
    d.style.cssText = 'position:fixed;z-index:2147483647;max-width:420px;padding:6px 8px;background:#fff8e6;color:#111;font:12px/1.35 system-ui,sans-serif;border:2px dashed #e07b00;border-radius:4px;pointer-events:none'
    const h = document.createElement('div'); h.style.cssText = 'font-size:10px;color:#a05a00;margin-bottom:2px'; h.textContent = "walker's caption — the hover (title) as read:"
    const s = document.createElement('div'); s.textContent = t || '(no title)'
    d.appendChild(h); d.appendChild(s)
    document.body.appendChild(d)
    const w = Math.min(420, innerWidth - 16)
    let x = b.x + b.width + 10, y = b.y
    if (x + w > innerWidth) x = Math.max(8, b.x - w - 10)
    if (x < 8) { x = 8; y = b.y + b.height + 8 }
    d.style.left = x + 'px'; d.style.top = Math.min(y, innerHeight - 90) + 'px'
  }, [title, b])
  const cap = await page.locator('#r3wcap').boundingBox()
  const vp = page.viewportSize()
  const x0 = Math.max(0, Math.min(b.x, cap.x) - pad), y0 = Math.max(0, Math.min(b.y, cap.y) - pad)
  const x1 = Math.min(vp.width, Math.max(b.x + b.width, cap.x + cap.width) + pad), y1 = Math.min(vp.height, Math.max(b.y + b.height, cap.y + cap.height) + pad)
  n += 1
  const file = join(OUT, String(n).padStart(2, '0') + '-' + name + '.png')
  await page.screenshot({ path: file, clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } })
  await page.evaluate(() => document.getElementById('r3wcap')?.remove())
  return { title, file: file.split(/[\\/]/).pop() }
}

/* what is open now on the Leave War: which sheet, and its rows' label → words as drawn (boxes wider than 1px) */
export async function lwSheet(page) {
  return page.evaluate(() => {
    const t = e => (e ? (e.innerText || '').replace(/\s+/g, ' ').trim() : '')
    const which = ['bid-picker', 'raptor-sheet', 'award-sheet', 'daylist-sheet'].find(id => { const e = document.querySelector(`[data-testid="${id}"]`); return e && e.getBoundingClientRect().width > 1 })
    if (!which) return { which: 'nothing' }
    const s = document.querySelector(`[data-testid="${which}"]`)
    const rows = [...s.querySelectorAll('.bidsheet-row')].filter(r => r.getBoundingClientRect().width > 1).map(r => `${t(r.querySelector('.lab'))}: ${t(r.querySelector('.note, .val, span:not(.lab)'))}`)
    return { which, head: t(s.querySelector('.bidsheet-hd')).slice(0, 160), rows,
      source: t(s.querySelector('[data-testid="raptor-note"], [data-testid="award-note"]')),
      list: [...s.querySelectorAll('[data-testid="daylist"] li')].map(t) }
  })
}
