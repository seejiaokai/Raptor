// What the Leave War's month lines cost ([LW-MONTH-EDGES], 23 Dec 26): a year-long swipe and a held pinch, two builds paired
// (the ports alternate run by run), the CPU slowed 4x. The swipe is lw-m2-scroll.mjs's own fling, played a frame at a time;
// the pinch is two real fingers on a phone and a run of Ctrl+scroll notches on a desktop, one step a frame, never laid out
// until the end. Read off the browser's own trace: paint, raster, layout and style time, and the frames themselves.
// usage, on served builds (it times things, so through gatelock.mjs exec):
//   node scripts/handpass/lw-monthline-perf.mjs <runs> <before port>,<after port>
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'package.json'))
const { chromium } = require('@playwright/test')

const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const RUNS = Number(process.argv[2] || 5)
const PORTS = process.argv[3].split(',')
const NAME = { [PORTS[0]]: 'before', [PORTS[1]]: 'after' }
const SIZES = {
  phone: { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
}
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
const med = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 }

async function open(port, size) {
  const ctx = await browser.newContext(SIZES[size]), page = await ctx.newPage()
  await page.goto(`http://localhost:${port}/?fresh=1`)
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.evaluate(() => window.go('leavewar'))
  await page.waitForSelector('.mx-wrap tbody.mxhead th.day', { timeout: 60000 })
  if (size === 'desktop') await page.waitForFunction(() => !document.querySelector('.mx-wrap > table.mx .mxhead th.lwph'), undefined, { timeout: 60000 })
  await page.waitForTimeout(2000)
  return { ctx, page, cdp: await ctx.newCDPSession(page) }
}
/* the browser's own account of what ran while `fn` did */
async function traced(page, cdp, fn) {
  const events = []
  const on = e => events.push(...e.value)
  cdp.on('Tracing.dataCollected', on)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] } })
  await page.evaluate(() => { window.__f = []; const go = t => { window.__f.push(t); if (window.__f) window.__r = requestAnimationFrame(go) }; window.__r = requestAnimationFrame(go) })
  await fn()
  const frames = await page.evaluate(() => { cancelAnimationFrame(window.__r); return window.__f })
  const done = new Promise(r => cdp.once('Tracing.tracingComplete', r))
  await cdp.send('Tracing.end'); await done
  cdp.off('Tracing.dataCollected', on)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  const sum = (...names) => events.filter(e => e.ph === 'X' && names.includes(e.name)).reduce((a, e) => a + (e.dur || 0), 0) / 1000
  const gaps = frames.slice(1).map((t, i) => t - frames[i])
  return { paint: sum('Paint', 'PrePaint'), raster: sum('RasterTask'), layout: sum('Layout'), style: sum('UpdateLayoutTree', 'RecalculateStyles'), script: sum('FunctionCall', 'FireAnimationFrame'), frame: med(gaps), worst: Math.max(...gaps) }
}
const swipe = page => page.evaluate(() => new Promise(res => {
  const w = document.querySelector('.mx-wrap'), from = w.scrollLeft, to = w.scrollWidth - w.clientWidth, t0 = performance.now(), ms = 2000
  const step = () => { const x = Math.min(1, (performance.now() - t0) / ms); w.scrollLeft = from + (to - from) * x; if (x < 1) requestAnimationFrame(step); else res(null) }
  requestAnimationFrame(step)
}))
const frame = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => r(null))))
async function pinch(page, cdp, size) {
  if (size === 'desktop') return page.evaluate(() => new Promise(res => {
    const el = document.querySelector('.mx-wrap'); let n = 0
    const step = () => {
      if (n >= 90) return res(null)
      const dy = Math.floor(n++ / 15) % 2 ? 12 : -12
      el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, ctrlKey: true, bubbles: true, cancelable: true, clientX: 800, clientY: 500 }))
      requestAnimationFrame(step)
    }
    step()
  }))
  const at = d => [{ x: 230 - d / 2, y: 520, id: 0 }, { x: 230 + d / 2, y: 520, id: 1 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(80) })
  for (let n = 0; n < 90; n++) {
    const p = n % 30, d = 80 + 3 * (p < 15 ? p : 30 - p)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) })
    await frame(page)
  }
}
const res = {}
for (let r = 0; r < RUNS; r++) for (const size of ['phone', 'desktop']) for (const port of r % 2 ? [...PORTS].reverse() : PORTS) {
  const { ctx, page, cdp } = await open(port, size)
  const jump = async m => { await page.locator(`[data-testid="month-${m}"]`).click(); await page.waitForTimeout(2500) }
  await jump('JAN')
  const got = { swipe: await traced(page, cdp, () => swipe(page)) }
  await page.waitForTimeout(1500); await jump('JUN')
  await page.evaluate(() => { document.querySelector('.mx-wrap').scrollLeft -= 120 }); await page.waitForTimeout(1500)
  got.pinch = await traced(page, cdp, () => pinch(page, cdp, size))
  if (size === 'phone') await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  for (const [what, m] of Object.entries(got)) for (const [k, v] of Object.entries(m)) (((res[`${size} ${what}`] ??= {})[k] ??= {})[NAME[port]] ??= []).push(v)
  console.log(`run ${r} ${size} ${NAME[port]} ${JSON.stringify(got, (k, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v))}`)
  await ctx.close()
}
console.log('\nmilliseconds, median [least–most], before → after')
const say = a => `${med(a).toFixed(1)} [${Math.min(...a).toFixed(1)}–${Math.max(...a).toFixed(1)}]`
for (const [what, m] of Object.entries(res)) for (const [k, v] of Object.entries(m)) console.log(`${what} · ${k}: ${say(v.before)} → ${say(v.after)}`)
await browser.close()
