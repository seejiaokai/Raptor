// Shared helpers of this walk. Run from raptor-port/ with node --import=file://$PWD/scripts/pc-browser.mjs
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const req = createRequire(process.cwd() + '/package.json')
export const { chromium, webkit, devices } = req('playwright')
export const HERE = path.dirname(fileURLToPath(import.meta.url))
export const PICS = path.join(HERE, '..', 'pics')
fs.mkdirSync(PICS, { recursive: true })
export const URLS = { new: 'http://localhost:4610/', main: 'http://localhost:4611/' }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
const START = Date.parse('2026-07-13T09:00:00+08:00')

export async function launch(engine = 'chrome', args = []) {
  return engine === 'webkit' ? webkit.launch() : chromium.launch({ executablePath: '/usr/bin/google-chrome', args })
}
export async function open(browser, { build = 'new', w = 1229, h = 800, phone = false, who = 'ad', state, dsf = 1, calm = false, scaled = false } = {}) {
  const ctx = await browser.newContext({
    timezoneId: 'Etc/GMT-8', ...(scaled ? { viewport: null } : { viewport: { width: w, height: h }, deviceScaleFactor: dsf }),
    ...(phone ? { hasTouch: true, isMobile: true } : {}), ...(calm ? { reducedMotion: 'reduce' } : {}),
    ...(state ? { storageState: state } : {}),
  })
  // the clock: starts at Mon 13 Jul 2026 09:00 +08:00 and ticks on
  await ctx.addInitScript(start => {
    const D = Date, off = start - D.now()
    const F = function (...a) { return new.target ? (a.length ? new D(...a) : new D(D.now() + off)) : new D(D.now() + off).toString() }
    F.prototype = D.prototype; F.now = () => D.now() + off; F.parse = D.parse; F.UTC = D.UTC
    window.Date = F
  }, START)
  const page = await ctx.newPage()
  page.errs = []
  page.on('pageerror', e => page.errs.push(String(e)))
  await page.goto(URLS[build])
  await signIn(page, who)
  return page
}
export async function signIn(page, who) {
  await page.waitForSelector('#luser')
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await sleep(500)
}
export async function go(page, to) {
  await page.evaluate(p => window.go(p), to)
  await page.waitForFunction(p => window.CURPAGE === p, to); await sleep(400)
}
export const pic = async (page, name) => { const f = `${name}.jpg`; await page.screenshot({ path: path.join(PICS, f), type: 'jpeg', quality: 60 }); return f }

// Installed in the page: follows the ringed box from the press, and judges what of it is in sight.
export async function watch(page) {
  await page.evaluate(() => {
    if (window.__w) return
    const W = window.__w = { el: null, log: [], t0: 0, marks: 0 }
    const take = el => { if (W.el !== el) { W.log = []; W.t0 = performance.now() } W.el = el; W.marks++ }
    new MutationObserver(ms => { for (const m of ms) if (m.target.classList?.contains('chgflash') && !(m.oldValue || '').includes('chgflash')) take(m.target) })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true })
    const tick = () => {
      if (W.el) {
        const b = W.el.getBoundingClientRect(), l = W.log.at(-1), t = Math.round(performance.now() - W.t0)
        if (!l || Math.abs(l[1] - b.left) > .5 || Math.abs(l[2] - b.top) > .5) W.log.push([t, Math.round(b.left), Math.round(b.top)])
      }
      requestAnimationFrame(tick)
    }
    tick()
    W.judge = el => {
      const b = el.getBoundingClientRect(), iw = document.documentElement.clientWidth, ih = innerHeight
      const seen = (x0, y0, x1, y1) => {
        let ok = 0, all = 0; const by = {}
        const nx = Math.max(2, Math.min(60, Math.ceil((x1 - x0) / 8))), ny = Math.max(3, Math.ceil((y1 - y0) / 6))
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
          const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny; all++
          if (x < 0 || y < 0 || x >= iw || y >= ih) { by.off = (by.off || 0) + 1; continue }
          const e = document.elementFromPoint(x, y)
          let held = null
          for (let p = e; p && !p.contains(el); p = p.parentElement) if (/^(fixed|sticky)$/.test(getComputedStyle(p).position)) held = p
          if (e && !held) ok++
          else { const k = held ? (held.id || held.className.toString().split(' ').slice(0, 2).join('.')) : 'nil'; by[k] = (by[k] || 0) + 1 }
        }
        return { share: +(ok / all).toFixed(3), by }
      }
      const s = Math.min(b.right, b.left + 240), e = 1
      return {
        box: [b.left, b.top, b.width, b.height].map(Math.round), whole: seen(b.left + e, b.top + e, b.right - e, b.bottom - e),
        start: seen(b.left + e, b.top + e, s - e, b.bottom - e), ring: seen(b.left - 2.5, b.top - 2.5, b.right + 2.5, b.bottom + 2.5),
      }
    }
    W.reset = () => { W.el = null; W.log = []; W.marks = 0 }
    W.read = () => {
      const el = W.el; if (!el || !el.isConnected) return { none: true, gone: !!el }
      let later = 0; for (let i = 1; i < W.log.length; i++) if (W.log[i][0] - W.log[i - 1][0] > 90) later++
      return { ...W.judge(el), key: el.dataset.bfld || el.dataset.slot || el.dataset.hk || el.className.toString().slice(0, 40), marks: W.marks, later, last: W.log.at(-1)?.[0], log: W.log }
    }
  })
}
export const winBox = page => page.evaluate(() => { const w = document.querySelector('.chgwin:not([hidden])'); if (!w) return null; const b = w.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round) })
export const verdict = r => r.none ? 'NONE' : r.ring.share === 1 ? 'whole+ring' : r.whole.share >= 0.99 ? 'whole' : r.start.share >= 0.99 ? 'start' : 'CUT ' + Math.round(r.start.share * 100) + '%'
export const rank = r => { const v = verdict(r); return v === 'whole+ring' ? 4 : v === 'whole' ? 3 : v === 'start' ? 2 : r.none ? -1 : r.start.share }
export const lines = page => page.$$eval('.chgwin button.cw-l', bs => bs.map((b, i) => ({ i, k: b.dataset.cwkey || '', t: b.innerText.replace(/[ \n\t]+/g, ' ').slice(0, 70) })))
export async function press(page, i, wait = 1500) {
  await page.evaluate(() => window.__w.reset())
  await page.locator('.chgwin button.cw-l').nth(i).click()
  await sleep(wait)
  return page.evaluate(() => window.__w.read())
}
export const brief = r => r.none ? 'NONE ' + JSON.stringify(r) : `${verdict(r)} ${r.key} box=${r.box} start=${JSON.stringify(r.start.by)} ring=${JSON.stringify(r.ring.by)} marks=${r.marks} later=${r.later} last=${r.last}`
