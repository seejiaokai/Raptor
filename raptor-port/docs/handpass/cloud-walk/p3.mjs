// The board's two FAILs from fresh browsers, on both builds, with a control that holds nothing (L1.9).
import { open, done, touch, pinchHold, lift, pic, say, sleep, vis, nav, check, tally, NEW, OLD } from './lib.mjs'
const tap = async (o, sel) => { const b = await vis(o.page, sel).boundingBox(); await o.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(80) }
const b = page => page.evaluate(() => { const b = document.getElementById('schedBoard'), m = b.querySelector('.sb-main'), r = m.getBoundingClientRect(); return { z: +(+getComputedStyle(m).zoom || 1).toFixed(3), k: m.style.transform, wide: Math.round(r.width), top: Math.round(r.top), beak: b.querySelector('[data-beak]')?.dataset.beak, sl: Math.round(b.scrollLeft), st: Math.round(b.scrollTop) } })
const wk = page => page.evaluate(() => { const d = [...document.querySelectorAll('#eWeek .day')].find(e => e.getBoundingClientRect().right > innerWidth / 2); return { y: Math.round(scrollY), day: d?.innerText.trim().split(/\s+/)[0] } })
for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const [w, h] of [[402, 874]]) {
  const id = `P3-${name}-${w}`
  const start = async () => { const o = await open({ base, w, h, phone: true }), { page } = o; await nav(o, 'editsched'); await sleep(900); await page.evaluate(() => scrollTo(0, 120)); await sleep(400); const btn = page.locator('#eWeek [data-sbday]').filter({ visible: true }).first(); const w0 = await wk(page); await btn.tap(); await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(500); await page.locator('#sbMore').tap(); await page.locator('#sbMoreWide').tap(); await sleep(700); return { o, page, w0 } }
  for (const [d0, d1, what] of [[120, 190, 'in'], [200, 120, 'out']]) for (const how of ['arrow while holding', 'arrow after the lift']) {
    const { o, page } = await start(); const z = await b(page)
    const pts = await pinchHold(o.cdp, w / 2, h * 0.55, d0, d1, { drift: 20 })
    if (how === 'arrow after the lift') { await lift(o.cdp); await sleep(600) }
    await tap(o, '#sbNextDay'); await sleep(300); if (how !== 'arrow after the lift') { await touch(o.cdp, 'touchMove', pts.map(([x, y], k) => [x + (k ? 10 : -10), y])); await sleep(60); await lift(o.cdp) }
    await sleep(1200); const r = await b(page); await sleep(2500); const r2 = await b(page); await pic(o, `${id}-${what}-${how.replaceAll(' ', '-')}`)
    check(`${id} board, pinch ${what}, ${how}: the new day laid out, nothing left stretched`, r2.beak === '1' && !r2.k, { at1s: r, at4s: r2, opened: z })
    if (r2.k) { /* what a person can do next: scroll, tap, the next day, a fresh pinch */
      await touch(o.cdp, 'touchStart', [[200, 600]]); for (let i = 1; i <= 10; i++) { await touch(o.cdp, 'touchMove', [[200, 600 - 20 * i]]); await sleep(16) } await sleep(100); await lift(o.cdp); await sleep(500); const s1 = await b(page); await pic(o, `${id}-${what}-stuck-then-scrolled`); await tap(o, '#sbNextDay'); await sleep(700); const s2 = await b(page); await pic(o, `${id}-${what}-stuck-then-next-day`); await pinchHold(o.cdp, w / 2, h * 0.55, 150, 170); await lift(o.cdp); await sleep(700); const s3 = await b(page)
      say(`${id} ${what}, stuck: after a one-finger scroll`, s1, 'after the next day', s2, 'after a fresh pinch', s3) }
    await o.ctx.close()
  }
  for (const how of ['nothing held', 'held']) { const { o, page, w0 } = await start(); let pts; if (how === 'held') pts = await pinchHold(o.cdp, w / 2, h * 0.55, 200, 120, { drift: 20 }); await tap(o, '#sbDone'); await sleep(200); if (pts) { await touch(o.cdp, 'touchMove', pts.map(([x, y]) => [x, y - 60])); await sleep(60); await lift(o.cdp) } await sleep(1000); const w1 = await wk(page); say(`${id} ✓ Done, ${how}, no day changed: week`, w0, '->', w1); await pic(o, `${id}-done-${how.replace(' ', '-')}`); await page.locator('#eWeek [data-sbday]').filter({ visible: true }).first().tap(); await sleep(700); say(`${id} opened again`, await b(page)); await o.ctx.close() }
}
tally(); await done()
