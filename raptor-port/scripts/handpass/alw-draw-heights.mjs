/* [AL-LOOK] drawing check — are the try-out's time boxes taller than the build's whether or not they are marked? (the
   "height" differences of alw-draw.mjs: a frame difference of the drawing, or the marks?) */
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { join, extname, normalize, resolve } from 'node:path'
import { readFileSync, existsSync } from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
console.log('alw-draw-heights v1')
const MOCK = resolve('docs/mock/2026-11-26-al-colours')
const srv = createServer((q, r) => { const f = join(MOCK, normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[\\/]+/, '') || 'index.html'); if (!existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': extname(f) === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(readFileSync(f)) })
await new Promise(ok => srv.listen(0, '127.0.0.1', ok))
const H = sel => (`(() => { const R = document.querySelector(${JSON.stringify(sel)}); const t = [...R.querySelectorAll('span.t')].filter(e => e.getBoundingClientRect().width > 0)
  const m = t.filter(e => e.hasAttribute('data-alc') || e.hasAttribute('data-aln')).map(e => Math.round(e.getBoundingClientRect().height)), u = t.filter(e => !e.hasAttribute('data-alc') && !e.hasAttribute('data-aln')).map(e => Math.round(e.getBoundingClientRect().height))
  const rows = [...R.querySelectorAll('.pl-row, .ah-row, tr')].filter(e => e.getBoundingClientRect().width > 0).slice(0, 6).map(e => Math.round(e.getBoundingClientRect().height))
  return { marked: [...new Set(m)], unmarked: [...new Set(u)], nMarked: m.length, nUnmarked: u.length, firstRows: rows, font: t[0] && getComputedStyle(t[0]).font } })()`)
const b = await chromium.launch(); const opts = { viewport: { width: 1536, height: 864 } }
const tp = await (await b.newContext(opts)).newPage(); await tp.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await tp.waitForTimeout(600)
console.log('try-out edit waiting', JSON.stringify(await tp.evaluate(H('.tt-surf.on'))))
const ctx = await b.newContext({ ...opts, storageState: join(process.env.ALW_STATE, 'cx-waiting.json') }); await ctx.clock.install({ time: new Date('2026-07-15T09:00:00') })
const bp = await ctx.newPage(); await bp.goto(process.env.ALW_URL); await bp.waitForSelector('#luser, #eWeek .day', { state: 'attached' })
if (await bp.locator('#luser').count()) { await bp.fill('#luser', 'ad'); await bp.fill('#lpass', 'a'); await bp.click('#loginForm button[type=submit]') }
await bp.waitForSelector('#eWeek .day, #vWeek .day', { state: 'attached' }); await bp.evaluate(() => window.go('editsched')); await bp.waitForTimeout(800)
console.log('build edit waiting', JSON.stringify(await bp.evaluate(H('#eWeek section.day[data-day="0"]'))))
await b.close(); srv.close()
