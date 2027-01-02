/* The event window's drawings of 31 Dec 26 (chat 706): the app driven through its own controls, on an iPhone's engine at his visible size and a computer.
   Run a script that uses it: WALK_PORT=<port> WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs <script> */
import { createRequire } from 'node:module'
const { chromium, webkit, devices } = createRequire('D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port/package.json')('@playwright/test')
export const OUT = 'D:/raptor-work/706/draw/', WIN = '[data-testid="event-sheet"]'
const URL = `http://localhost:${process.env.WALK_PORT}`
export const [wk, cr] = await Promise.all([webkit.launch(), chromium.launch()])
export const d = n => `2026-12-${n}`
export const start = async phone => {
  const { defaultBrowserType, ...iphone } = devices['iPhone 13']
  const c = await (phone ? wk : cr).newContext(phone ? { ...iphone, viewport: { width: 402, height: 690 }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const p = await c.newPage(), T = id => p.locator(`[data-testid="${id}"]`); p.setDefaultTimeout(12000); p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(11).click(); await p.waitForTimeout(2200)
  const press = l => phone ? l.tap() : l.click(), wait = n => p.waitForTimeout(n)
  /* what stands on the Event rows, 14 to 18 Dec */
  const row = () => p.evaluate(() => {
    const o = []
    for (const l of [0, 1, 2]) for (let n = 14; n <= 18; n++) {
      const e = document.querySelector(`[data-testid="event-band-${l}-2026-12-${n}"]`) ?? document.querySelector(`[data-testid="event-${l}-2026-12-${n}"]`)
      const t = e && e.textContent.replace(/[+＋]/g, '').trim()
      if (t) o.push(`Event ${l + 1}, ${n}: ${e.colSpan > 1 ? 'BAR of ' + e.colSpan + ' ' : ''}${t}`)
    }
    return o.join(' | ') || 'nothing'
  })
  const open = async (line, a) => { await press(T(`event-${line}-${d(a)}`)); await wait(450) }
  const quiet = async () => { await p.evaluate(() => document.activeElement?.blur()); if (!phone) await p.mouse.move(5, 860); await wait(250) }
  const fill = async ({ preset, name, to, repeat }) => {
    if (preset) await press(p.locator('[data-testid="event-quickpicks"] button').getByText(preset, { exact: true })); else await p.fill('#ev-name', name)
    if (to) { await press(T('event-scope-range')); await wait(200); if (repeat) await press(T('event-mode-repeat')); await press(T(`event-day-${d(to)}`)); await wait(250) }
    await quiet()
  }
  const save = async () => { await press(T('event-apply')); await wait(900) }
  const shot = async n => { await wait(300); await p.screenshot({ path: `${OUT}${phone ? 'p' : 'd'}-${n}.png` }) }
  const said = () => p.evaluate(w => document.querySelector(w + ' .evsaid')?.textContent ?? '(window gone)', WIN)
  const undo = async () => { await p.keyboard.press('Control+z'); await wait(900) }
  return { c, p, T, phone, press, wait, row, open, quiet, fill, save, shot, said, undo }
}
/* every scene at both sizes, side by side */
export const play = async scenes => {
  const jobs = Object.entries(scenes).flatMap(([n, f]) => [true, false].map(ph => [n, ph, f])), t = Date.now()
  await Promise.all(jobs.map(async ([n, ph, f]) => {
    const say = (...x) => console.log(ph ? 'PHONE' : 'DESK ', n, '-', ...x)
    try { const s = await start(ph); await f(s, say); await s.c.close() } catch (e) { process.exitCode = 1; say('FAILED', String(e).slice(0, 500)) }
  }))
  await Promise.all([wk.close(), cr.close()]); console.log('took', Math.round((Date.now() - t) / 1000), 's')
}
