/* Does a raw tap straight after a raw swipe make a click? The app's event window beside a plain page with a scroller and nothing of the app in it ([EVENT-WINDOW-SAVE-FOOT],
   chat 673, 30 Dec 26): a missing click on both is the test driver's, on the app alone the app's. PORT=4673 node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-taps.mjs */
import { chromium, devices } from '@playwright/test'
const browser = await chromium.launch(), BASE = `http://localhost:${process.env.PORT || 4673}`
const PLAIN = `<meta name=viewport content="width=device-width"><div data-testid=box style="height:400px;overflow:auto;border:1px solid"><div style=height:250px>a</div><button data-testid=b style="height:44px;width:200px">b</button><div style=height:900px>c</div></div>`
async function page(kind) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 700 }, hasTouch: true, isMobile: true, userAgent: devices['iPhone 13'].userAgent })
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); p.setDefaultTimeout(8000)
  const T = id => p.locator(`[data-testid="${id}"]`), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  let target = 'b', box = 'box'
  if (kind === 'plain') await p.setContent(PLAIN)
  else {
    await p.goto(`${BASE}/?fresh=1`); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day')
    await p.evaluate(() => { window.setPage?.('leavewar'); document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click() })
    await T('month-strip').waitFor({ timeout: 20000 }); await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(900)
    await T('event-0-2026-07-20').tap(); await p.waitForTimeout(700); await T('event-scope-range').tap(); await p.waitForTimeout(500)
    target = 'event-title'; box = 'event-sheet'
  }
  await p.evaluate(() => { window.__e = []; for (const k of ['touchstart', 'touchmove', 'touchend', 'click']) window.addEventListener(k, e => window.__e.push(k + (e.defaultPrevented ? '!' : '')), { passive: true }) })
  /* a fling's end waited for, or a finger that rests before it lifts (no fling) */
  for (const rest of [0, 0, 0, 250, 250, 250]) {
    const b = await T(box).boundingBox(), x = b.x + 60, y = b.y + 300
    await touch('touchStart', [{ x, y }]); for (let k = 1; k <= 10; k++) { await touch('touchMove', [{ x, y: y - 5 * k }]); await p.waitForTimeout(16) }
    if (rest) for (let k = 0; k < 5; k++) { await touch('touchMove', [{ x, y: y - 50 - (k % 2) }]); await p.waitForTimeout(rest / 5) }
    await touch('touchEnd', []); await p.waitForTimeout(1200)
    const marks = await p.evaluate(() => { const m = window.__e.join(' '); window.__e.length = 0; return m.replace(/(touchmove )+/g, 'touchmove.. ') })
    const c = await T(target).boundingBox(), at = [{ x: c.x + 30, y: c.y + c.height / 2 }]
    await touch('touchStart', at); await p.waitForTimeout(40); await touch('touchEnd', []); await p.waitForTimeout(350)
    const e1 = await p.evaluate(() => { const m = window.__e.join(' '); window.__e.length = 0; return m })
    await touch('touchStart', at); await p.waitForTimeout(40); await touch('touchEnd', []); await p.waitForTimeout(350)
    const e2 = await p.evaluate(() => { const m = window.__e.join(' '); window.__e.length = 0; return m })
    console.log(kind, 'finger rests', rest, '| swipe:', marks, '| first tap:', e1, '| second tap:', e2)
    await p.evaluate(b => { document.querySelector(`[data-testid="${b}"]`).scrollTop = 0 }, box)
  }
  await ctx.close()
}
await Promise.all([page('plain'), page('app')].map(j => j.catch(e => console.log('STOPPED', String(e).slice(0, 300)))))
await browser.close()
