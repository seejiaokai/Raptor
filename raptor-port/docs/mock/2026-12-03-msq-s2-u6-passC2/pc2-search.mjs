// pc2-search - the coordinator's question 4 (3 Dec 26): at 150%–200% on a phone the search box stands squeezed to its
// magnifier beside "Filter" — did U6 cause it? The same state, Admin → Users on 142 at rest (the questions kit's world
// jump142, Hunter), on two builds: `before` = S2 at the merge-base before U6 (fa930d86c, built in a scratch copy under
// D:/cx/u6-before), `after` = this branch. The search box's and Filter's widths, and a picture of the top row each.
// No fixed waits. node docs/mock/2026-12-03-msq-s2-u6-passC2/pc2-search.mjs <dist> <tag> [size,...]   (under the lock)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { serveDist, layWorld } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..')
const { webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const [DIST, TAG, ONLY = 'phone,phone150,phone200,se,se150,se200'] = process.argv.slice(2)
const ORIGIN = 'http://localhost:4194'
const SZ = { phone: [402, 874, 3, 1], phone150: [402, 874, 3, 1.5], phone200: [402, 874, 3, 2], se: [375, 667, 2, 1], se150: [375, 667, 2, 1.5], se200: [375, 667, 2, 2] }
const world = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const out = {}
const br = await webkit.launch()
for (const name of ONLY.split(',')) {
  const [w, h, d, z] = SZ[name]
  const ctx = await br.newContext({ viewport: { width: Math.round(w / z), height: Math.round(h / z) }, deviceScaleFactor: d * z, isMobile: true, hasTouch: true, timezoneId: 'Asia/Singapore', locale: 'en-GB' })
  await layWorld(ctx, world, ORIGIN)
  await serveDist(ctx, ORIGIN, DIST)
  const page = await ctx.newPage()
  await page.goto(ORIGIN + '/'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
  const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
  await page.click('#loginForm button[type=submit]')
  if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); await signedIn() }
  await page.evaluate(() => window.go('admin'))
  await page.waitForFunction(() => window.CURPAGE === 'admin')
  await page.locator('#page-admin button.adm-cat:has-text("Users")').tap()
  await page.waitForSelector('#accFind', { state: 'visible' })
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  const m = await page.evaluate(() => {
    const r = e => { const q = e.getBoundingClientRect(); return { left: Math.round(q.left * 10) / 10, w: Math.round(q.width * 10) / 10, top: Math.round(q.top * 10) / 10, bottom: Math.round(q.bottom * 10) / 10 } }
    const row = document.querySelector('#page-admin .od-findrow'), box = document.querySelector('#page-admin .od-find'), input = document.getElementById('accFind'), f = document.getElementById('accFilter')
    return { vw: innerWidth, row: r(row), box: r(box), input: r(input), filter: r(f), filterWords: f.textContent.trim() }
  })
  out[name] = m
  console.log(TAG, name, JSON.stringify(m))
  const q = m.row
  await page.screenshot({ path: resolve(HERE, `search-${TAG}-${name}.png`), scale: 'device', clip: { x: 0, y: Math.max(0, q.top - 20), width: m.vw, height: q.bottom - q.top + 40 } })
  await ctx.close()
}
await br.close()
writeFileSync(resolve(HERE, `search-${TAG}.json`), JSON.stringify(out, null, 1))
