/* The event window's foot: what the three cloud walkers found, pressed again ([EVENT-WINDOW-SAVE-FOOT], chat 678, 31 Dec 26), on this build and on the live one before it.
   Run: PORT=4642 TAG=new OUT=D:/raptor-work/678/finds node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-finds.mjs [first lists keysb keysd keyside drag grow retry bid edge] */
import { mkdirSync } from 'node:fs'
import { chromium, webkit, devices } from '@playwright/test'

const OUT = process.env.OUT || 'D:/raptor-work/678/finds', BASE = `http://localhost:${process.env.PORT || 4642}`, TAG = process.env.TAG || 'new'
mkdirSync(OUT, { recursive: true })
const cr = await chromium.launch(), wk = await webkit.launch()
const WIN = 'event-sheet', PH = 'event-quick-0'

const before = () => {
  class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 }
  if (window.__keys) { const v = new V(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v }); window.__vv = v }
  window.__full = false
  const real = Storage.prototype.setItem
  Storage.prototype.setItem = function (...a) { if (window.__full) throw new DOMException('full', 'QuotaExceededError'); return real.apply(this, a) }
}
async function open(name, width, height, touch, { keys = false, engine = cr, q = '?fresh=1' } = {}) {
  const ctx = await engine.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: touch, ...(touch ? { userAgent: devices['iPhone 13'].userAgent, isMobile: true } : {}) })
  const p = await ctx.newPage(); p.setDefaultTimeout(8000)
  p.on('pageerror', e => console.log(TAG, name, 'PAGE ERROR', String(e).slice(0, 160)))
  if (keys) await p.addInitScript(() => { window.__keys = true })
  await p.addInitScript(before)
  await p.goto(`${BASE}/${q}`); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 })
  const T = id => p.locator(`[data-testid="${id}"]`)
  await p.evaluate(() => window.setPage?.('leavewar')); await p.waitForTimeout(300)
  if (!(await T('month-strip').count())) await p.evaluate(() => document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click())
  await T('month-strip').waitFor({ timeout: 20000 })
  await p.evaluate(() => { const w = window; for (const di of [1, 2, 3]) { Object.assign(w.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(di, true) } })
  await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(900)
  const hit = l => (touch ? l.tap() : l.click())
  const press = async id => { await hit(T(id)); await p.waitForTimeout(350) }
  const day = async d => { await hit(T(`event-0-2026-07-${d}`)); await p.waitForTimeout(800) }
  const box = sel => p.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [Math.round(r.top), Math.round(r.bottom)] : null }, sel)
  const tb = id => box(`[data-testid="${id}"]`)
  const say = (tag, o) => console.log(TAG, name, tag, JSON.stringify(o))
  const pic = tag => p.screenshot({ path: `${OUT}/${TAG}-${name}-${tag}.png` })
  const keysTo = h => p.evaluate(h => { const v = window.__vv; v.height = h; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, h).then(() => p.waitForTimeout(500))
  const scrollWin = y => p.evaluate(([w, y]) => { document.querySelector(`[data-testid="${w}"]`).scrollTop = y }, [WIN, y])
  const drag = async (sel, dy) => {
    const b = await p.locator(sel).first().boundingBox(), x = b.x + b.width * .3, y = b.y + 14
    if (!touch) { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y + dy, { steps: 12 }); await p.mouse.up() } else {
      const c = await ctx.newCDPSession(p)
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (let k = 1; k <= 12; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy * k / 12 }] }); await p.waitForTimeout(16) }
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await p.waitForTimeout(700)
  }
  /* what is over the box: the title strip's foot, and the top of the foot or of the words over it */
  const lines = async () => ({ win: await tb(WIN), head: await box(`[data-testid="${WIN}"] .bidsheet-hd`), foot: await box('.evactions, [data-testid="event-apply"]'), said: await box('.evsaid'), scroll: await p.evaluate(w => Math.round(document.querySelector(`[data-testid="${w}"]`)?.scrollTop ?? -1), WIN), loose: await p.evaluate(w => !!document.querySelector(`[data-testid="${w}"]`)?.hasAttribute('data-loose'), WIN) })
  return { p, T, press, day, box, tb, say, pic, keysTo, scrollWin, drag, lines, ctx }
}
const all = (list, f) => Promise.all(list.map(a => f(...a).catch(e => console.log(TAG, a[0], 'STOPPED', String(e).replace(/\s+/g, ' ').slice(0, 330)))))

const JOBS = {
  /* g FIND 1: ＋ Event from the Events list, the first date picked */
  first: () => all([['first-p', 402, 700, true, cr], ['first-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { engine }); await w.press('settings-open'); await w.press('settings-events'); await w.press('events-add'); await w.press(PH)
    const a = [await w.tb('event-day-2026-12-16'), await w.box('.bidsheet-hd'), await w.tb(WIN)]; await w.press('event-day-2026-12-14')
    w.say('16 Dec, title, window: before | after', [a, [await w.tb('event-day-2026-12-16'), await w.box('.bidsheet-hd'), await w.tb(WIN)]]); await w.pic('picked'); await w.ctx.close()
  }),
  /* g FIND 2: the month and year lists open behind the foot */
  lists: () => all([['lists-l', 1536, 600, false], ['lists-s', 874, 340, true], ['lists-p', 402, 700, true]], async (n, x, y, t) => {
    const w = await open(n, x, y, t); await w.day(15); await w.press(PH); await w.press('event-scope-range')
    const l = w.p.locator('.dcal-title').first(); await (t ? l.tap() : l.click()); await w.p.waitForTimeout(600)
    w.say('lists, lit row', { lists: await w.box('.dcal-lists'), lit: await w.box('.dcal-opt.is-at'), ...(await w.lines()) }); await w.pic('open'); await w.ctx.close()
  }),
  /* f F4 (b): Name tapped while half under the title strip, then the keys */
  keysb: () => all([['keysb-c', 402, 700, true, cr], ['keysb-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { keys: true, engine }); await w.day(16); await w.press('event-other'); await w.press(PH); await w.press('event-scope-range')
    const nm = await w.tb('event-text'), hd = await w.box('.bidsheet-hd'); await w.scrollWin((nm[0] + nm[1]) / 2 - hd[1]); await w.p.waitForTimeout(200)
    const b = await w.p.locator('[data-testid="event-text"]').boundingBox(); await w.p.touchscreen.tap(b.x + 40, b.y + b.height - 6); await w.p.waitForTimeout(400)
    w.say('tapped', { name: await w.tb('event-text'), focus: await w.p.evaluate(() => document.activeElement?.dataset?.testid), ...(await w.lines()) })
    await w.keysTo(380); w.say('keys 380', { name: await w.tb('event-text'), ...(await w.lines()) })
    await w.p.keyboard.type('Po'); await w.p.waitForTimeout(300); w.say('typed', { name: await w.tb('event-text'), ...(await w.lines()) }); await w.pic('typed'); await w.ctx.close()
  }),
  /* f F4 (d): 300 px left above the keys, a letter at a time */
  keysd: () => all([['keysd-c', 402, 700, true, cr], ['keysd-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { keys: true, engine }); await w.day(16); await w.press('event-other'); await w.press('event-text'); await w.keysTo(300)
    w.say('keys 300', { name: await w.tb('event-text'), ...(await w.lines()) })
    for (const c of ['P', 'H', ' x']) { await w.p.keyboard.type(c); await w.p.waitForTimeout(350); w.say(`typed ${c}`, { name: await w.tb('event-text'), ...(await w.lines()) }); await w.pic(`typed${c.trim()}`) }
    await w.ctx.close()
  }),
  /* f F4 (e): on its side, 190 px left above the keys */
  keyside: () => all([['keyside-c', 874, 402, true, cr], ['keyside-w', 874, 402, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { keys: true, engine }); await w.day(16); await w.press('event-other'); await w.press('event-text'); await w.keysTo(190)
    w.say('keys 190', { name: await w.tb('event-text'), ...(await w.lines()) })
    for (const c of ['P', 'o']) { await w.p.keyboard.type(c); await w.p.waitForTimeout(350); w.say(`typed ${c}`, { name: await w.tb('event-text'), ...(await w.lines()) }) }
    await w.pic('typed'); await w.ctx.close()
  }),
  /* f F6 (a): the window dragged up, then the calendar opened */
  drag: () => all([['drag-d', 1536, 864, false], ['drag-p', 402, 700, true]], async (n, x, y, t) => {
    const w = await open(n, x, y, t); await w.day(20); const a = await w.tb(WIN); await w.drag('.bidsheet-hd', -200); const b = await w.tb(WIN); await w.press('event-scope-range')
    w.say('window: open | dragged up 200 | A range', [a, b, await w.tb(WIN)]); await w.pic('range'); await w.ctx.close()
  }),
  /* f F1 (e): moved up beside "Not saved", which then goes; and Retry pressed over the open window */
  grow: () => all([['grow-l', 1536, 600, false], ['grow-p', 402, 700, true]], async (n, x, y, t) => {
    const w = await open(n, x, y, t, { q: '' }); await w.p.evaluate(() => { window.__full = true }); await w.day(27); await w.press('event-quick-3'); await w.press('event-apply'); await w.p.waitForTimeout(1500)
    w.say('warning', await w.p.evaluate(() => /Not saved/.test(document.body.innerText)))
    await w.day(20); await w.press('event-quick-1'); await w.press('event-scope-range'); await w.drag('.bidsheet-hd', -60); const b = await w.tb(WIN), s = await w.tb('event-apply')
    await w.p.evaluate(() => { window.__full = false }); await w.p.waitForFunction(() => !/Not saved/.test(document.body.innerText), null, { timeout: 9000 }).catch(() => console.log(n, 'the warning stays')); await w.p.waitForTimeout(600)
    w.say('window, Save: beside the warning | gone', [b, s, await w.tb(WIN), await w.tb('event-apply')]); await w.pic('gone'); await w.ctx.close()
  }),
  retry: () => all([['retry-p', 402, 700, true]], async (n, x, y, t) => {
    const w = await open(n, x, y, t, { q: '' }); await w.p.evaluate(() => { window.__full = true }); await w.day(27); await w.press('event-quick-3'); await w.press('event-apply'); await w.p.waitForTimeout(1500)
    await w.day(20); await w.press('event-quick-1'); await w.press('event-scope-range'); const r = await w.p.getByText('Retry', { exact: true }).first().boundingBox()
    await w.p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await w.p.waitForTimeout(700)
    w.say('Retry pressed: window, question', [await w.tb(WIN), await w.p.evaluate(() => /Discard what you typed/.test(document.body.innerText))]); await w.ctx.close()
  }),
  /* f F5: a one-day bid window over a refused half, "Pick a range", then PM: the note goes */
  bid: () => all([['bid-c', 402, 700, true, cr], ['bid-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { engine }); const c = w.p.locator('[data-testid^="cell-"][data-testid$="2026-07-21"]').first(); await c.tap(); await w.p.waitForTimeout(800)
    await w.press('bid-approve-tick'); await w.press('portion-am'); await w.press('bid-LL'); await w.p.waitForTimeout(500); await c.tap(); await w.p.waitForTimeout(900)
    await w.p.getByRole('button', { name: 'Refuse' }).first().tap(); await w.p.waitForTimeout(900)
    if (!(await w.T('span-range').count())) { await c.tap(); await w.p.waitForTimeout(900) }
    await w.press('span-range'); const a = await w.tb('portion-pm'); await w.pic('1'); await w.press('portion-pm')
    w.say('PM: before | after', [a, await w.tb('portion-pm')]); await w.pic('2'); await w.ctx.close()
  }),
  /* g FIND 4 and 5, f's lead: a merged holiday over an Off day, then deleted; Repeat each day over a bar; Delete with "This day" lit on a bar */
  saves: () => all([['saves-d', 1536, 864, false]], async (n, x, y, t) => {
    const w = await open(n, x, y, t)
    const row = () => w.p.evaluate(() => [14, 15, 16, 17, 18, 20, 21, 22, 23].map(d => { const e = document.querySelector(`[data-testid="event-0-2026-07-${d}"]`); const r = e?.getBoundingClientRect(); const u = r && document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2).map(k => k.closest('[data-testid^="event-band-0"],[data-testid^="event-0"]')).find(Boolean); return `${d}:${(u?.textContent || '-').slice(0, 9)}` }).join(' '))
    const later = async () => { const l = w.p.getByRole('button', { name: 'Later' }); if (await l.count()) await l.first().click(); await w.p.waitForTimeout(400) }
    const range = async (a, b) => { await w.press('event-scope-range'); await w.press(`event-day-2026-07-${a}`); await w.press(`event-day-2026-07-${b}`) }
    const text = () => w.p.evaluate(() => document.querySelector('.evsaid')?.textContent || document.querySelector('[data-testid="event-outofdate"]')?.textContent || '')
    await w.day(21); await w.press('event-quick-1'); await w.press('event-apply'); await later(); w.say('Off day on 21', await row())
    await w.day(20); await w.press(PH); await range(20, 23); await w.press('event-mode-merge'); const said = await text(); await w.press('event-apply'); await later(); w.say('PH merged 20 to 23 over it; said', [await row(), said])
    await w.p.locator('[data-testid^="event-band-0-"]').first().click(); await w.p.waitForTimeout(600); await w.press('event-peek-edit'); await w.press('event-scope-day')
    w.say('the bar opened, This day lit: title', await w.p.evaluate(() => document.querySelector('[data-testid="event-sheet"] .bidsheet-hd .dt')?.textContent)); await w.press('event-delete'); w.say('Delete', await row())
    await w.day(16); await w.press('event-other'); await w.p.fill('[data-testid="event-text"]', 'Camp'); await range(16, 17); await w.press('event-mode-merge'); await w.press('event-apply'); await later()
    await w.day(14); await w.press(PH); await range(14, 18); await w.press('event-mode-repeat'); const s2 = await text(); await w.press('event-apply'); await later(); w.say('PH repeated 14 to 18 over Camp 16 to 17; said', [await row(), s2]); await w.pic('end'); await w.ctx.close()
  }),
  /* e lead 1: the iPhone's engine, a tap on the blank top edge of the words */
  edge: () => all([['edge-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, { engine }); await w.day(20); await w.press(PH); await w.press('event-scope-range'); await w.press('event-day-2026-07-15'); await w.press('event-day-2026-07-16')
    const on = () => w.p.evaluate(() => [...document.querySelectorAll('[data-testid^="event-day-"][aria-pressed="true"],[data-testid^="event-day-"].on')].map(e => e.dataset.testid.slice(-2)))
    const a = await on(), s = await w.box('.evsaid'), d = await w.p.locator('[data-testid="event-day-2026-07-23"]').boundingBox()
    if (s) await w.p.touchscreen.tap(d.x + d.width / 2, s[0] + 4)
    await w.p.waitForTimeout(500); w.say('picked: before | after; words', [a, await on(), s]); await w.pic('tapped'); await w.ctx.close()
  }),
}
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JOBS)
/* three at a time: his PC is shared */
await Promise.all([0, 1, 2].map(async () => { for (let k; (k = want.shift());) await JOBS[k]() }))
await cr.close(); await wk.close()
