// pc2-rail - the one finding of U6 Pass C2's sweep (3 Dec 26): his PC (Chromium started at 1.25, and at 1.875), Admin → Users
// on 142, the left column (Pass B's, sticky under the bar) answered "see-through" at points with no fill of its own — the
// column's 4px of room for the focus rings and the 8px between its entries. The sweep's see-through check asks only whether
// a fill stands under the point, not whether anything scrolls behind it. This reads, at those points, every element under
// the column, down to the page, at the page's top, mid-list and at its end: anything of the list or the card there would
// be a leak; the page's own background (html, body, the page's section, the Admin page's own boxes) is not.
// No fixed waits. node docs/mock/2026-12-03-msq-s2-u6-passC2/pc2-rail.mjs [pc|pc150]   (from raptor-port/, under the lock)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { serveDist, layWorld, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..')
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4197'
const out = {}
for (const [name, z] of [['pc', 1], ['pc150', 1.5]].filter(([n]) => !process.argv[2] || process.argv[2].split(',').includes(n))) {
  const W = Math.round(1536 / z), H = Math.round(730 / z)
  const br = await chromium.launch({ ...LAUNCH, args: [`--force-device-scale-factor=${1.25 * z}`, `--window-size=${W},${H}`] })
  const ctx = await br.newContext({ viewport: null, timezoneId: 'Asia/Singapore' })
  /* (laid in before the app's first script — never `storageState`: lib.mjs layWorld) */
  await layWorld(ctx, JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8')), ORIGIN)
  await serveDist(ctx, ORIGIN, resolve(ROOT, 'dist'))
  const page = await ctx.newPage()
  await page.goto(ORIGIN + '/')
  await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
  const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
  await page.click('#loginForm button[type=submit]')
  if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); await signedIn() }
  await page.evaluate(() => window.go('admin'))
  await page.waitForFunction(() => window.CURPAGE === 'admin')
  await page.locator('#page-admin button.adm-cat:has-text("Users")').click()
  await page.waitForFunction(() => (document.getElementById('accOtherHead')?.getBoundingClientRect().height || 0) > 0)
  const settle = () => page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }))
  out[name] = {}
  for (const f of [0, 0.5, 1]) {
    await page.evaluate(f => window.scrollTo(0, Math.round((document.scrollingElement.scrollHeight - innerHeight) * f)), f)
    await settle()
    out[name][`at ${f}`] = await page.evaluate(() => {
      const rail = document.querySelector('#page-admin .adm-rail'), q = rail.getBoundingClientRect()
      const ok = new Set([document.documentElement, document.body, document.getElementById('shell'), document.getElementById('root'), document.getElementById('page-admin'), document.querySelector('#page-admin .adm-inner'), document.querySelector('#page-admin .adm-shell')])
      const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')
      const under = new Map(), bad = []
      let n = 0
      for (let y = Math.max(q.top, 0) + 0.6; y < Math.min(q.bottom, innerHeight); y += 2) for (const fx of [0.04, 0.25, 0.5, 0.75, 0.96]) {
        const x = q.left + q.width * fx
        const stack = document.elementsFromPoint(x, y)
        const i = stack.findIndex(e => e === rail || rail.contains(e))
        if (i < 0) continue
        n++
        for (const e of stack.slice(i + 1)) {
          if (rail.contains(e) || e === rail) continue
          under.set(name(e), (under.get(name(e)) || 0) + 1)
          if (!ok.has(e)) bad.push({ x: Math.round(x), y: Math.round(y), at: name(e) })
        }
      }
      return { scrollY: Math.round(scrollY), rail: [q.left, q.top, q.right, q.bottom].map(Math.round), points: n, under: Object.fromEntries(under), bad: bad.slice(0, 6), nBad: bad.length }
    })
    console.log(name, f, JSON.stringify(out[name][`at ${f}`]))
  }
  await br.close()
}
writeFileSync(resolve(HERE, 'pc2-rail.json'), JSON.stringify(out, null, 1))
