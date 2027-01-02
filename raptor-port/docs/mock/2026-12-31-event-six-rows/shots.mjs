/* The red words when all six Event rows are used (D4950, [EVENT-WINDOW-LEADS] 42), chat 711, 31 Dec 26.
   The app as built, driven by its own controls. The ONE thing changed is the sentence itself, swapped in the files as the browser fetches them,
   so the app draws, wraps and makes room for the new words by itself. `today` takes the same pictures with nothing changed.
   Run from raptor-port, the build served on a booked port:
   WALK_PORT=<port> WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs docs/mock/2026-12-31-event-six-rows/shots.mjs */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { chromium, webkit, devices } from '@playwright/test'
const OUT = 'D:/raptor-work/711/draw/', URL = `http://localhost:${process.env.WALK_PORT}`
mkdirSync(OUT, { recursive: true })
const OLD = 'Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again.'
const NEW = 'All six Event rows on the Leave War are already used on those dates. Delete an event there, or pick other dates.'
const [wk, cr] = await Promise.all([webkit.launch(), chromium.launch()])
const BOX = {}
const NAMES = ['Off day', 'Camp', 'Visit', 'Audit', 'Range', 'Brief']
const start = async (phone, drawn) => {
  const { defaultBrowserType, ...iphone } = devices['iPhone 13']
  const c = await (phone ? wk : cr).newContext(phone ? { ...iphone, viewport: { width: 402, height: 690 }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const p = await c.newPage(), T = id => p.locator(`[data-testid="${id}"]`)
  p.setDefaultTimeout(12000); p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  let swapped = 0
  if (drawn) await p.route(/\/assets\/.*\.js/, async r => {
    const a = await r.fetch(), t = await a.text()
    if (!t.includes(OLD)) return r.fulfill({ response: a, body: t })
    swapped++; return r.fulfill({ response: a, body: t.replaceAll(OLD, () => NEW) })
  })
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(11).click(); await p.waitForTimeout(2200)
  const press = l => phone ? l.tap() : l.click(), wait = n => p.waitForTimeout(n)
  const quiet = async () => { await p.evaluate(() => document.activeElement?.blur()); if (!phone) await p.mouse.move(5, 860); await wait(300) }
  const shot = async (n, sel) => {
    await wait(300); const k = `${phone ? 'p' : 'd'}-${n}`
    BOX[k] = await p.evaluate(sel => sel.map(q => { const e = document.querySelector(q); if (!e) throw new Error('not there: ' + q); const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }), sel)
    await p.screenshot({ path: `${OUT}${k}.png` })
  }
  /* four Event rows added in Settings, then an event on each of the six on 16 Dec */
  await press(T('settings-open')); await T('event-add').waitFor()
  for (let i = 0; i < 4; i++) { await press(T('event-add')); await wait(250) }
  const off = await T('event-add').isDisabled(); await press(T('settings-close')); await wait(500)
  for (let l = 0; l < 6; l++) {
    await press(T(`event-${l}-2026-12-16`)); await wait(400)
    if (l === 0) await press(p.locator('[data-testid="event-quickpicks"] button').getByText(NAMES[0], { exact: true })); else await p.fill('#ev-name', NAMES[l])
    await quiet(); await press(T('event-apply')); await wait(600)
  }
  const full = await p.evaluate(() => [0, 1, 2, 3, 4, 5].map(l => document.querySelector(`[data-testid="event-${l}-2026-12-16"]`)?.textContent ?? '?').join(' '))
  return { c, p, T, phone, press, wait, quiet, shot, say: () => `six rows, "+ Event row" off: ${off}; 16 Dec holds: ${full}; files swapped: ${swapped}` }
}
const scenes = {
  /* a new event from the Events list, 14 to 18 Dec, Save */
  window: async (s, tag) => {
    if (tag === 'new') await s.shot('grid', [0, 5].map(l => `[data-testid="event-${l}-2026-12-16"]`))
    await s.press(s.T('settings-open')); await s.wait(400); await s.press(s.T('settings-events')); await s.wait(500); await s.press(s.T('events-add')); await s.wait(500)
    await s.p.fill('#ev-name', 'Exercise')
    /* the calendar opens on a month: turn it to December 2026 */
    for (let i = 0; i < 14 && !(await s.T('event-day-2026-12-14').count()); i++) { await s.press(s.p.locator('[data-testid="event-sheet"] button[aria-label*="revious"], [data-testid="event-prev"]').first()); await s.wait(200) }
    await s.press(s.T('event-day-2026-12-14')); await s.wait(250); await s.press(s.T('event-day-2026-12-18')); await s.wait(300)
    /* DRAWN: the refusal in the Holidays form's own red, size and weight (.every-err); amber as built, where D4950 says red */
    if (tag === 'new') await s.p.addStyleTag({ content: '#page-leavewar .bidsheet .evsaid > .note.warn { font-size: 12.5px; font-weight: 700; color: #FF7A84; }' })
    await s.quiet(); await s.press(s.T('event-apply')); await s.wait(700)
    await s.quiet(); await s.shot(`window-${tag}`, ['[data-testid="event-problem"]', '[data-testid="event-sheet"]'])
    /* the drawn red once lost to the app's own rule and the picture stayed amber: the colour on screen is asked, never assumed */
    const is = await s.T('event-problem').evaluate(e => getComputedStyle(e).color), want = tag === 'new' ? 'rgb(255, 122, 132)' : 'rgb(242, 200, 121)'
    if (is !== want) throw new Error(`the words are ${is}, not ${want}`)
    return await s.T('event-problem').textContent()
  },
  /* the Holidays form: Settings, Calendar…, Holidays, + Add; PH on 16 Dec, Save */
  form: async (s, tag) => {
    await s.press(s.T('settings-open')); await s.wait(400); await s.press(s.T('settings-days')); await s.wait(600)
    if (await s.T('days-tab-holidays').count()) await s.press(s.T('days-tab-holidays')); await s.wait(400)
    await s.press(s.T('hol-add')); await s.wait(600)
    for (let i = 0; i < 14 && !(await s.T('holcal-day-2026-12-16').count()); i++) { await s.press(s.p.locator('[data-testid="win-holiday"] button[aria-label*="revious"], [data-testid="holcal-prev"]').first()); await s.wait(200) }
    await s.press(s.T('holcal-day-2026-12-16')); await s.wait(300)
    await s.quiet(); await s.press(s.T('hol-save')); await s.wait(700)
    await s.quiet(); await s.shot(`form-${tag}`, ['[data-testid="hol-err"]', '[data-testid="win-holiday"]'])
    return await s.T('hol-err').textContent()
  },
}
const t = Date.now()
/* ONLY="window new" takes that scene alone, at both sizes; the other pictures and their places stay */
const only = process.env.ONLY
if (only) Object.assign(BOX, JSON.parse(readFileSync(OUT + 'boxes.json', 'utf8')))
await Promise.all(Object.entries(scenes).flatMap(([n, f]) => [true, false].flatMap(phone => ['new', 'today'].filter(tag => !only || `${n} ${tag}`.includes(only)).map(async tag => {
  const who = `${phone ? 'PHONE' : 'DESK '} ${n} ${tag}`
  let s
  try { s = await start(phone, tag === 'new'); console.log(who, '-', JSON.stringify(await f(s, tag)), '-', s.say()) }
  catch (e) { process.exitCode = 1; console.log(who, 'FAILED', String(e).slice(0, 500)); if (s) await s.p.screenshot({ path: `${OUT}failed-${phone ? 'p' : 'd'}-${n}-${tag}.png` }) }
  await s?.c.close()
}))))
await Promise.all([wk.close(), cr.close()])
writeFileSync(OUT + 'boxes.json', JSON.stringify(BOX)); console.log('took', Math.round((Date.now() - t) / 1000), 's')
