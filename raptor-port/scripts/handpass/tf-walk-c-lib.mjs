/* [TRAFFIC-FROZEN] walker C's own driver (3 Dec 26).
   D = Chromium 1536x864 at 1.25; P = WebKit 402x874 touch. */
import { existsSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, webkit } from '@playwright/test'
import { watchLateness } from './walk-late.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../..')
// [PC-PLACES] step 2 (D3994, D4000). Guessing the preview can give a
// clean walk of another chat's build. GitHub already names its own URL.
function preview({ HP_URL, WALK_PORT }) {
  if (HP_URL !== undefined) {
    try {
      const url = new URL(HP_URL)
      if (['http:', 'https:'].includes(url.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return HP_URL
    } catch {}
  } else if (/^\d+$/.test(WALK_PORT) && Number(WALK_PORT) >= 1024 && Number(WALK_PORT) <= 65535) {
    return 'http://localhost:' + Number(WALK_PORT)
  }
  throw new Error('Set HP_URL to a localhost address or run "node scripts/gatelock.mjs port" and set WALK_PORT to the number it gives you (1024–65535).')
}
export const BASE = preview(process.env)
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

export function picDir(run) {
  const base = process.env.HP_SHOTS
  if (!base) throw new Error("HP_SHOTS is not set: a walk's pictures go to D:/raptor-work/<chat>/walks/<date>-<job>/ (his D3374, raptor-port/docs/walk-scripts.md §5)")
  // The single-group GitHub job already includes the run in its folder.
  const d = basename(base) === run ? resolve(base) : resolve(base, run)
  mkdirSync(d, { recursive: true })
  return d
}

export async function openWorld(size, who = 'a') {
  let browser, ctx
  if (size === 'D') {
    browser = await chromium.launch({ headless: true, ...launchOptions })
    ctx = await browser.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 })
  } else {
    browser = await webkit.launch({ headless: true })
    ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
  }
  const errors = []
  const page = await newTab(ctx, errors)
  await page.goto(BASE + '/')
  await signIn(page, who)
  return { browser, ctx, page, errors, size }
}

export async function newTab(ctx, errors) {
  // Both sizes enter here, as do later tabs sharing the same clock.
  await watchLateness(ctx)
  const page = await ctx.newPage()
  page.setDefaultTimeout(10000)
  page.on('console', m => { if (m.type() === 'error') errors.push('[console] ' + m.text()) })
  page.on('pageerror', e => errors.push('[pageerror] ' + e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push('[http ' + r.status() + '] ' + r.url()) })
  return page
}

export async function signIn(page, who = 'a') {
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', who === 'a' ? 'ad' : 'us')
  await page.fill('#lpass', who === 'a' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
  await page.waitForTimeout(700)
}

export async function go(page, to) {
  await page.evaluate(p => window.go(p), to)
  await page.waitForFunction(p => window.CURPAGE === p, to)
  await page.waitForTimeout(500)
}

/* a press as a person makes it: a mouse click on D, a tap on P, at the element's middle, brought into view first */
export async function press(page, loc, size, { shotAfter = null } = {}) {
  await loc.scrollIntoViewIfNeeded().catch(() => {})
  await page.waitForTimeout(150)
  let box = await loc.boundingBox()
  /* a fixed bar stands over the top of the screen (and the foot arrows over its bottom): a target under it is brought to
     the middle first, or the press lands on the bar (g5-P v1: the Traffic button sat under the phone's top bar) */
  const vh = page.viewportSize().height
  const inBar = await loc.evaluate(e => !!e.closest('.topbar, .sb-top, #hscroll, #schedBoard [class*="bar"]') || getComputedStyle(e).position === 'fixed').catch(() => true)
  if (box && !inBar && (box.y < 120 || box.y + box.height > vh - 50)) {
    const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.closest('.topbar, #hscroll, .sb-top') != null : false }, [box.x + box.width / 2, box.y + box.height / 2])
    if (hit || box.y < 60) { await loc.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(250); box = await loc.boundingBox() }
  }
  if (!box) throw new Error('no box to press')
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  if (size === 'P') await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  if (shotAfter) { await page.waitForTimeout(40); await page.screenshot({ path: shotAfter }) }
  await page.waitForTimeout(450)
  return { x, y }
}

export async function pressAt(page, x, y, size) {
  if (size === 'P') await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await page.waitForTimeout(450)
}

/* the Traffic window as drawn: open? title, lines, typing boxes, row ✕, Add row, Done */
export async function readAir(page) {
  return page.evaluate(() => {
    const pop = document.getElementById('airpop')
    if (!pop || pop.hidden) return { open: false }
    const r = pop.getBoundingClientRect()
    const box = pop.querySelector('.airpop-box')
    const bb = box ? box.getBoundingClientRect() : null
    const body = document.getElementById('airBody')
    return {
      open: r.width > 0 && r.height > 0,
      title: (document.getElementById('airTitle') || {}).textContent || '',
      readLines: [...(body?.querySelectorAll('.airview > div') || [])].map(d => d.textContent.trim()),
      inputs: [...(body?.querySelectorAll('[data-airi]') || [])].map(i => i.value),
      rowX: body ? body.querySelectorAll('[data-airdel]').length : 0,
      addRow: !!document.getElementById('airAdd'),
      done: !!document.getElementById('airDone'),
      empty: body ? (body.textContent || '').trim().slice(0, 80) : '',
      veilTop: Math.round(r.top), boxRect: bb ? { t: Math.round(bb.top), b: Math.round(bb.bottom), l: Math.round(bb.left), r: Math.round(bb.right), h: Math.round(bb.height) } : null,
      active: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) : null,
    }
  })
}

/* the working copy's own state: what the funnels see */
export async function readWorld(page) {
  return page.evaluate(() => {
    const D = window.DAYS || []
    const traffic = D.map((d, di) => (d.waves || []).map((w, gi) => ({ di, gi, label: w.label, sa: !!w.sa, traffic: (w.traffic || []).slice() })))
    const undo = document.getElementById('undoBtn')
    const redo = document.getElementById('redoBtn')
    return {
      page: window.CURPAGE,
      traffic,
      pend: [...document.querySelectorAll('.dpend')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()),
      undo: undo ? { dis: undo.disabled, t: undo.title } : null,
      redo: redo ? { dis: redo.disabled, t: redo.title } : null,
    }
  })
}

/* every floating thing on screen now: fixed-position boxes with an area, keyed, with their first words */
export async function floaters(page) {
  return page.evaluate(() => {
    const out = []
    for (const e of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(e)
      if (cs.position !== 'fixed') continue
      if (e.hidden || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue
      const r = e.getBoundingClientRect()
      if (r.width * r.height < 4000) continue
      // only the outermost fixed box
      let p = e.parentElement, inner = false
      while (p && p !== document.body) { if (getComputedStyle(p).position === 'fixed') { inner = true; break } p = p.parentElement }
      if (inner) continue
      out.push({ key: (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').slice(0, 2).join('.'), text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240) })
    }
    return out
  })
}
export function newFloaters(before, after) {
  const k = new Set(before.map(f => f.key + '|' + f.text))
  return after.filter(f => !k.has(f.key + '|' + f.text))
}
/* what a write would change: day 0's model, the inputs, the pending chips, Undo's state */
export async function snap(page) {
  return page.evaluate(() => {
    const u = document.getElementById('undoBtn')
    return JSON.stringify({ d0: window.DAYS && window.DAYS[0], inputs: window.INPUTS, und: u ? u.disabled + '|' + u.title : null,
      pend: [...document.querySelectorAll('.dpend')].map(e => e.textContent.trim()) })
  })
}

export function log(file, line) { appendFileSync(file, line + '\n'); console.log(line) }
export function resetLog(file, head) { writeFileSync(file, head + '\n') }
