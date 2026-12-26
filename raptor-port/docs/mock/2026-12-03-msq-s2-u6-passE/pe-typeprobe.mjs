// pe-typeprobe - found while measuring D3098 (U6 Pass E): on WebKit with the rows pinned, does a key typed in the search
// box (or the box emptied) move the page by itself? Mid-list on 142 (Hunter), no row open: the search box tapped, one
// letter typed, then a second, then emptied — the page's scroll read each frame after each, and any scroll the page's own
// code asked. node docs/mock/2026-12-03-msq-s2-u6-passE/pe-typeprobe.mjs [phone|pc]   (under the checks lock)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { serveDist, layWorld, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4196'
const SIZES = { phone: { eng: 'webkit', w: 402, h: 874, d: 3 }, pc: { eng: 'chromium', w: 1536, h: 730, d: 1.25 } }
const name = process.argv[2] || 'phone'
setTimeout(() => { console.error('HUNG'); process.exit(3) }, 120000).unref()
const world = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const S = SIZES[name], touch = S.eng === 'webkit'
const br = touch ? await webkit.launch() : await chromium.launch({ ...LAUNCH, args: [`--force-device-scale-factor=${S.d}`, `--window-size=${S.w},${S.h}`] })
const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', ...(touch ? { viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.d, isMobile: true, hasTouch: true } : { viewport: null }) })
await layWorld(ctx, world, ORIGIN)
await serveDist(ctx, ORIGIN, resolve(ROOT, 'dist'))
const page = await ctx.newPage()
await page.goto(ORIGIN + '/'); await page.waitForSelector('#luser')
await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
await page.click('#loginForm button[type=submit]')
if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); await signedIn() }
await page.evaluate(() => window.go('admin'))
await page.waitForFunction(() => window.CURPAGE === 'admin')
const users = page.locator('#page-admin button.adm-cat:has-text("Users")')
if (touch) await users.tap(); else await users.click()
await page.waitForFunction(() => (document.getElementById('accOtherHead')?.getBoundingClientRect().height || 0) > 0)
const settle = () => page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 20000 })
await page.evaluate(() => window.scrollTo(0, 1500)); await settle()
const watch = () => page.evaluate(() => {
  window.__ys = []; window.__calls = []
  for (const [obj, k] of [[window, 'scrollTo'], [window, 'scrollBy'], [window, 'scroll'], [Element.prototype, 'scrollTo'], [Element.prototype, 'scrollBy'], [Element.prototype, 'scrollIntoView']]) {
    if (obj[k].__w) continue
    const o0 = obj[k]; obj[k] = function (...a) { window.__calls.push(k); return o0.apply(this, a) }; obj[k].__w = 1
  }
  let n = 0; const f = () => { window.__ys.push(Math.round(scrollY)); if (++n < 30) requestAnimationFrame(f) }; requestAnimationFrame(f)
})
const read = () => page.evaluate(() => ({ ys: [...new Set(window.__ys)], calls: window.__calls, pad: getComputedStyle(document.documentElement).scrollPaddingTop, boxTop: Math.round(document.getElementById('accFind').getBoundingClientRect().top) }))
const out = { start: await page.evaluate(() => Math.round(scrollY)) }
const box = page.locator('#accFind')
await watch(); if (touch) await box.tap(); else await box.click(); await settle(); out.tap = await read()
await watch(); await page.keyboard.type('a'); await settle(); out.key1 = await read()
await watch(); await page.keyboard.type('b'); await settle(); out.key2 = await read()
await watch(); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await settle(); out.emptied = await read()
console.log(name, JSON.stringify(out))
writeFileSync(resolve(HERE, `pe-typeprobe-${name}.json`), JSON.stringify(out, null, 1))
await br.close()
