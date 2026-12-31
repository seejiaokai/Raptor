/* "This day" on a merged event, after Save (chat 699's look): the app as built, an iPhone's engine at his size, nothing drawn on it.
   today: Exercise 14 to 18 Dec, its last day tapped, Edit, This day, "Recovery" typed, Save. new: what it would leave, made by hand (Exercise 14 to 17, Recovery 18). */
import { createRequire } from 'node:module'
const { webkit, devices } = createRequire('D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/package.json')('@playwright/test')
const OUT = 'D:/raptor-work/699/draw', URL = `http://localhost:${process.env.WALK_PORT}`, { defaultBrowserType, ...iphone } = devices['iPhone 13']
const b = await webkit.launch()
const run = async kind => {
  const p = await (await b.newContext({ ...iphone, viewport: { width: 402, height: 690 }, deviceScaleFactor: 3 })).newPage(), T = id => p.locator(`[data-testid="${id}"]`), d = n => `2026-12-${n}`
  p.setDefaultTimeout(12000)
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(11).click(); await p.waitForTimeout(2200)
  const last = kind === 'today' ? 18 : 17
  await T(`event-0-${d(14)}`).tap(); await p.waitForTimeout(700); await p.fill('#ev-name', 'Exercise'); await T('event-scope-range').tap(); await T(`event-day-${d(last)}`).tap(); await p.waitForTimeout(250)
  await T('event-apply').tap(); await p.waitForTimeout(900)
  if (kind === 'today') {
    const bar = T(`event-band-0-${d(14)}`), r = await bar.boundingBox()
    await bar.tap({ position: { x: r.width * .9, y: r.height / 2 } }); await p.waitForTimeout(700); await T('event-peek-edit').tap(); await p.waitForTimeout(700); await T('event-scope-day').tap()
  } else { await T(`event-0-${d(18)}`).tap(); await p.waitForTimeout(700) }
  await p.fill('#ev-name', 'Recovery'); await p.waitForTimeout(250); await T('event-apply').tap(); await p.waitForTimeout(900)
  const row = await p.evaluate(() => [...document.querySelectorAll('[data-testid="event-row-0"] td.has')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.testid, e.title, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }).filter(e => e[0].includes('2026-12-1')))
  console.log(kind, JSON.stringify(row)); await p.screenshot({ path: `${OUT}/split-${kind}.png`, clip: { x: 0, y: 125, width: 402, height: 190 } })
}
const r = await Promise.allSettled(['today', 'new'].map(run))
for (const x of r) if (x.status === 'rejected') { process.exitCode = 1; console.log('FAILED', String(x.reason).slice(0, 400)) }
await b.close()
