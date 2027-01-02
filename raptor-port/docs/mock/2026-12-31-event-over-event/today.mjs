/* [EVENT-WINDOW-LEADS] 27, 28 and "Move…": pressed on the app as built, nothing drawn. Run: WALK_PORT=auto WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs <this> */
import { createRequire } from 'node:module'
const { chromium, webkit, devices } = createRequire('D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port/package.json')('@playwright/test')
const OUT = 'D:/raptor-work/706/draw/', URL = { toString: () => `http://localhost:${process.env.WALK_PORT}` }, H = 690
const [wk, cr] = await Promise.all([webkit.launch(), chromium.launch()])
const d = n => `2026-12-${n}`
export const start = async phone => {
  const { defaultBrowserType, ...iphone } = devices['iPhone 13']
  const c = await (phone ? wk : cr).newContext(phone ? { ...iphone, viewport: { width: 402, height: H }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const p = await c.newPage(), T = id => p.locator(`[data-testid="${id}"]`); p.setDefaultTimeout(12000); p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(11).click(); await p.waitForTimeout(2200)
  const press = l => phone ? l.tap() : l.click(), wait = n => p.waitForTimeout(n)
  const row = () => p.evaluate(() => { const o = {}; for (const l of [0, 1, 2]) for (let n = 14; n <= 18; n++) { const e = document.querySelector(`[data-testid="event-${l}-2026-12-${n}"], [data-testid="event-band-${l}-2026-12-${n}"]`); if (e && e.textContent.trim()) o[`${l}/${n}`] = `${e.dataset.testid.includes('band') ? 'BAR ' + e.colSpan + ' ' : ''}${e.textContent.trim()}|${e.title}` } return JSON.stringify(o) })
  /* make an event through the window: its first day tapped; to: a range, as a bar or repeated */
  const open = async (line, a) => { await press(T(`event-${line}-${d(a)}`)); await wait(450) }
  const fill = async ({ preset, name, to, repeat }) => {
    if (preset) await press(p.locator('[data-testid="event-quickpicks"] button', { hasText: new RegExp(`^${preset}$`) })); else await p.fill('#ev-name', name)
    if (to) { await press(T('event-scope-range')); await wait(200); if (repeat) await press(T('event-mode-repeat')); await press(T(`event-day-${d(to)}`)); await wait(250) }
    await p.evaluate(() => document.activeElement?.blur()); if (!phone) await p.mouse.move(5, 860); await wait(250)
  }
  const save = async () => { await press(T('event-apply')); await wait(900) }
  const shot = async n => { await wait(300); await p.screenshot({ path: `${OUT}${phone ? 'p' : 'd'}-${n}.png` }) }
  const said = () => p.evaluate(() => document.querySelector('[data-testid="event-sheet"] .evsaid')?.textContent ?? '(window gone)')
  return { c, p, T, press, wait, row, open, fill, save, shot, said }
}
const run = async phone => {
  const L = phone ? 'PHONE' : 'DESK'
  { const s = await start(phone); await s.open(0, 16); await s.fill({ preset: 'Off day' }); await s.save(); console.log(L, '27 before', await s.row()); await s.shot('27-before')
    await s.open(0, 14); await s.fill({ name: 'Exercise', to: 18 }); console.log(L, '27 window says:', JSON.stringify(await s.said())); await s.shot('27-window'); await s.save()
    console.log(L, '27 after', await s.row()); await s.shot('27-after')
    await s.p.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(e => /undo/i.test(e.id + e.title + (e.getAttribute('aria-label') || '')) && e.getBoundingClientRect().width); console.log(b.length); b[0].click() }); await s.wait(900); console.log(L, '27 undone', await s.row()); await s.c.close() }
  { const s = await start(phone); await s.open(0, 16); await s.fill({ name: 'Camp', to: 17 }); await s.save(); await s.open(0, 14); await s.fill({ preset: 'PH', to: 18, repeat: true })
    console.log(L, '28 window says:', JSON.stringify(await s.said())); await s.shot('28-window'); await s.save(); console.log(L, '28 after', await s.row()); await s.shot('28-after'); await s.c.close() }
  { const s = await start(phone); await s.open(0, 16); await s.fill({ preset: 'Off day' }); await s.save(); await s.open(0, 14); await s.fill({ name: 'SC run', to: 18, repeat: true }); console.log(L, 'repeat over one day says:', JSON.stringify(await s.said())); await s.save(); console.log(L, 'repeat over one day after', await s.row()); await s.c.close() }
  { const s = await start(phone); await s.open(0, 17); await s.fill({ preset: 'PH' }); await s.save(); await s.open(0, 14); await s.fill({ name: 'Exercise', to: 15 }); await s.save(); console.log(L, 'move before', await s.row())
    await s.press(s.T(`event-band-0-${d(14)}`)); await s.wait(500); await s.press(s.T('event-peek-edit')); await s.wait(500); await s.press(s.T('event-move')); await s.wait(500)
    await s.press(s.T(`event-0-${d(17)}`)); await s.wait(700); await s.shot('move-landing')
    const go = s.p.locator('button', { hasText: /^Confirm/ }); if (await go.count()) { await s.press(go.first()); await s.wait(700) } console.log(L, 'move after', await s.row()); await s.shot('move-after'); await s.c.close() }
}
const r = await Promise.allSettled([run(true), run(false)])
r.forEach((x, i) => { if (x.status === 'rejected') { process.exitCode = 1; console.log('FAILED', i ? 'desk' : 'phone', String(x.reason).slice(0, 600)) } })
await Promise.all([wk.close(), cr.close()])
