// rw4-pcsb v1 - his PC WITH ITS SCROLLBAR: walker D's open() (d-lib) copied, the one change that Playwright's default
// --hide-scrollbars is not passed, so the page draws the classic scrollbar his Chrome on Windows draws and the mouse can
// drag its thumb (a scroll with no wheel or key). Chromium started at 1.25, window 1536x730, no viewport emulated. The
// returned session works with every d-lib helper. Also: the thumb's place, and a drag of it by the mouse.
import { serveDist, layWorld, LAUNCH, chromium } from '../../../drawcheck/lib.mjs'
import { DIST, BUNDLE, ORIGIN, WORLD, say, sleep } from '../d/d-lib.mjs'
let browser = null
export async function closeSB() { if (browser) await browser.close().catch(() => {}); browser = null }
export async function openSB(worldName) {
  if (!browser) browser = await chromium.launch({ ...LAUNCH, ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--force-device-scale-factor=1.25', '--window-size=1536,730'] })
  const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: null })
  await serveDist(ctx, ORIGIN, DIST)
  if (worldName) say('  laid', worldName, await layWorld(ctx, WORLD(worldName), ORIGIN), 'keys')
  const page = await ctx.newPage()
  const s = { ctx, page, errs: [], who: null, key: 'sb' }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say('  !' + m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say('  !' + t); s.errs.push(t) } })
  page.on('requestfailed', r => { const t = `REQFAIL ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say('  !' + t); s.errs.push(t) } })
  page.on('dialog', d => { say(`  DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(ORIGIN + '/')
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  say('  opened (scrollbar shown)', worldName, 'bundle ok, window', await page.evaluate(() => [innerWidth, document.documentElement.clientWidth, innerHeight, devicePixelRatio]))
  return s
}
/* the thumb: the track is the window's right strip (innerWidth - clientWidth wide), its arrows ~ the strip's width tall */
export const thumb = page => page.evaluate(() => {
  const w = innerWidth - document.documentElement.clientWidth, H = innerHeight, sh = document.scrollingElement.scrollHeight
  const arrow = w, track = H - 2 * arrow, th = Math.max(w * 2, track * H / sh)
  const max = sh - H, top = arrow + (max > 0 ? scrollY / max : 0) * (track - th)
  return { x: document.documentElement.clientWidth + w / 2, y: top + th / 2, th, w }
})
/* drag the thumb by dy screen px, in steps, the mouse's own press on the scrollbar */
export async function dragThumb(page, dy, steps = 8) {
  const t = await thumb(page)
  await page.mouse.move(t.x, t.y); await page.mouse.down()
  for (let i = 1; i <= steps; i++) { await page.mouse.move(t.x, t.y + dy * i / steps); await sleep(12) }
  await page.mouse.up()
  return t
}
