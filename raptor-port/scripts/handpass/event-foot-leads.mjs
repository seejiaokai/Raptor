/* The event window's foot: the scenario designers' unpressed leads, pressed ([EVENT-WINDOW-SAVE-FOOT], chat 673, 30 Dec 26). Raw touches by CDP and a raw mouse, never
   Playwright's own tap, which scrolls first. Run: PORT=4673 OUT=D:/raptor-work/673/leads node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-leads.mjs [notsaved|lists|words|low ...] */
import { mkdirSync } from 'node:fs'
import { chromium, devices } from '@playwright/test'

const OUT = process.env.OUT || 'D:/raptor-work/673/leads', BASE = `http://localhost:${process.env.PORT || 4673}`
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const phone = devices['iPhone 13'].userAgent

async function open(name, width, height, touch, q = '?fresh=1') {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: touch, ...(touch ? { userAgent: phone, isMobile: true } : {}) })
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(name, 'PAGE ERROR', String(e)))
  const cdp = await ctx.newCDPSession(p)
  await p.goto(`${BASE}/${q}`); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day')
  const T = id => p.locator(`[data-testid="${id}"]`)
  await p.evaluate(() => window.setPage?.('leavewar')); await p.waitForTimeout(300)
  if (!(await T('month-strip').count())) await p.evaluate(() => document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click())
  await T('month-strip').waitFor({ timeout: 20000 })
  await p.evaluate(() => { const w = window; for (const di of [1, 2, 3]) { Object.assign(w.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(di, true) } })
  await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(900)
  const at = async id => { const b = await T(id).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const tapAt = async (x, y) => {
    if (!touch) return p.mouse.click(x, y)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const swipe = async (x, y, dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let k = 1; k <= 12; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy * k / 12 }] }); await p.waitForTimeout(16) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(700)
  }
  /* what stands under the title strip or the foot is first brought clear by the window's own scroll, as a swipe brings it */
  const clear = id => p.evaluate(id => {
    const w = document.querySelector('[data-testid="event-sheet"]'), e = document.querySelector(`[data-testid="${id}"]`)
    if (!w || !e || !w.contains(e)) return
    const ok = () => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!t && (t === e || e.contains(t)) }
    if (ok()) return
    for (let y = 0; y <= w.scrollHeight; y += 6) { w.scrollTop = y; if (ok()) return }
    console.log('never clear', id)
  }, id)
  const press = async id => { await clear(id); await tapAt(...await at(id)); await p.waitForTimeout(350) }
  const facts = () => p.evaluate(() => {
    const w = document.querySelector('[data-testid="event-sheet"]'); if (!w) return 'NO WINDOW'
    const b = e => { const r = e?.getBoundingClientRect(); return r ? [Math.round(r.top), Math.round(r.bottom)] : null }, q = s => w.querySelector(s)
    return { win: b(w), save: b(q('[data-testid="event-apply"]')), foot: b(q('.evfoot')), said: b(q('.evsaid')), saidScroll: q('.evsaid') && [q('.evsaid').scrollTop, q('.evsaid').scrollHeight - q('.evsaid').clientHeight],
      form: b(q('.evform')), scroll: [Math.round(w.scrollTop), w.scrollHeight - w.clientHeight], h: w.style.height || '-', maxh: w.style.maxHeight || '-', page: Math.round(scrollY), picked: [...w.querySelectorAll('[data-testid^="event-day-"].on,[data-testid^="event-day-"][aria-pressed="true"]')].map(e => e.dataset.testid.slice(-5)).join(' ') }
  })
  const say = async tag => { console.log(name, tag, JSON.stringify(await facts())); await p.screenshot({ path: `${OUT}/${name}-${tag}.png` }) }
  p.setDefaultTimeout(6000)
  return { p, T, at, tapAt, swipe, press, say, facts, ctx, touch }
}
/* the grid's day alone is brought into view by the driver; everything in the window is pressed at a point */
const start = async (w, day = 20) => { const c = w.T(`event-0-2026-07-${day}`); await (w.touch ? c.tap() : c.click()); await w.p.waitForTimeout(700) }

const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : /./
const JOBS = {
  /* FIND 1: the window held shorter under "Not saved", then its calendar put away */
  async notsaved() {
    await Promise.all([['ns-phone', 402, 700, true], ['ns-desk', 1536, 864, false], ['ns-low', 1536, 600, false]].filter(([n]) => ONLY.test(n)).map(async ([n, x, y, t]) => {
      const w = await open(n, x, y, t, '?savefail')
      await start(w, 27); await w.T('event-text').fill('Sports Day').catch(async () => { await w.press('event-other'); await w.T('event-text').fill('Sports Day') })
      await w.press('event-apply'); await w.p.waitForTimeout(1500)
      console.log(n, 'warning up:', await w.p.evaluate(() => /Not saved/.test(document.body.innerText)))
      await start(w); await w.say('1-open'); await w.press('event-quick-0'); await w.press('event-scope-range'); await w.say('2-range')
      await w.press('event-scope-day'); await w.say('3-thisday'); await w.press('event-scope-range'); await w.say('4-range-again'); await w.press('event-scope-day'); await w.say('5-thisday-again')
      await w.ctx.close()
    }))
  },
  /* FIND 2: the calendar's month and year lists with the foot over them */
  async lists() {
    await Promise.all([['li-side', 874, 402, true], ['li-side340', 874, 340, true], ['li-phone', 402, 700, true], ['li-low', 1536, 600, false]].filter(([n]) => ONLY.test(n)).map(async ([n, x, y, t]) => {
      const w = await open(n, x, y, t)
      await start(w); await w.press('event-quick-0'); await w.press('event-scope-range')
      if (t) await w.swipe(x / 2, y * .6, -90)
      await w.say('1-range')
      const heads = await w.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-picker"] button')].map(e => [e.dataset.testid || '', e.textContent.trim().slice(0, 14)]).filter(([, s]) => /2026/.test(s)))
      console.log(n, 'title', JSON.stringify(heads))
      const h = heads.find(([id]) => id)?.[0]
      if (h) await w.press(h); else await w.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-picker"] button')].find(e => /2026/.test(e.textContent)).click())
      await w.p.waitForTimeout(500); await w.say('2-lists')
      const vis = tag => w.p.evaluate(() => { const c = document.querySelector('[data-testid="event-picker"]'), r = c.getBoundingClientRect(), s = document.querySelector('.evsaid').getBoundingClientRect(), hd = document.querySelector('[data-testid="event-sheet"] .bidsheet-hd').getBoundingClientRect(); return { picker: [r.top, r.bottom].map(Math.round), clearFrom: Math.round(hd.bottom), clearTo: Math.round(s.top) } }).then(v => console.log(n, tag, JSON.stringify(v)))
      await vis('lists')
      if (t) { /* a finger on the lists, then on the left edge of the form */
        const b = await w.T('event-picker').boundingBox()
        await w.swipe(b.x + b.width / 2, Math.min(b.y + 60, y - 110), -120); await w.say('3-swiped-on-lists'); await vis('swiped on the lists')
        await w.swipe(b.x + b.width / 2, Math.min(b.y + 60, y - 110), -120); await w.say('4-swiped-again'); await vis('swiped again')
      }
      await w.ctx.close()
    }))
  },
  /* wide letters (as on GitHub's machines): what moves as the words take a third line. Playwright's own tap, as the browser test has it, then a raw one */
  async wide() {
    await Promise.all([['wi-tap', true], ['wi-raw', false]].filter(([n]) => ONLY.test(n)).map(async ([n, own]) => {
      const w = await open(n, 402, 700, true)
      await w.p.addStyleTag({ content: '*, *::before, *::after { font-family: Verdana, sans-serif !important }' })
      const go = async id => { if (own) await w.T(id).tap(); else await w.press(id); await w.p.waitForTimeout(400) }
      const f = async tag => console.log(n, tag, JSON.stringify(await w.p.evaluate(() => { const s = document.querySelector('[data-testid="event-sheet"]'), r = q => { const b = s.querySelector(q)?.getBoundingClientRect(); return b && [Math.round(b.top), Math.round(b.height)] }; return { scroll: s.scrollTop, max: s.scrollHeight - s.clientHeight, day14: r('[data-testid="event-day-2026-07-14"]'), presets: r('.evquick'), name: r('.evnamerow'), gap: r('.evgap'), said: r('.evsaid'), form: r('.evform'), vars: ['--left', '--room', '--foot'].map(k => s.style.getPropertyValue(k)).join(' ') } })))
      await start(w); await go('event-quick-0'); await f('PH'); await go('event-scope-range'); await f('range'); await go('event-day-2026-07-14'); await f('one day'); await go('event-day-2026-07-16'); await f('three days'); await w.say('three')
      await w.ctx.close()
    }))
  },
  /* the calendar's title tapped after a wait of its own, swiped first or not: does it open the lists? */
  async title() {
    await Promise.all([['ti-phone', 402, 700, true], ['ti-side', 874, 402, true]].filter(([n]) => ONLY.test(n)).map(async ([n, x, y, t]) => {
      const w = await open(n, x, y, t)
      await w.p.evaluate(() => { window.__ev = []; for (const k of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'pointercancel', 'click']) document.addEventListener(k, e => window.__ev.push(k + ':' + (e.target.dataset?.testid || e.target.className || e.target.tagName)), true) })
      await start(w); await w.press('event-quick-0'); await w.press('event-scope-range')
      for (const [swiped, wait] of [[false, 100], [false, 900], [true, 0], [true, 100], [true, 900], [true, 0]]) {
        if (swiped) { await w.swipe(x / 2, y * .6, -40); await w.swipe(x / 2, y * .5, 40) }
        await w.p.waitForTimeout(wait)
        await w.p.evaluate(() => { window.__ev.length = 0 })
        await w.press('event-title')
        const up = await w.p.evaluate(() => ({ lists: !document.querySelector('[data-testid^="event-day-"]'), title: document.querySelector('[data-testid="event-title"]').getAttribute('aria-expanded'), ev: window.__ev.join(' ') }))
        console.log(n, 'swiped first', swiped, 'wait', wait, JSON.stringify(up).slice(0, 330))
        if (up.lists || up.title === 'true') { await w.press('event-title') }
      }
      await w.ctx.close()
    }))
  },
  /* a tap and a swipe that begin on the green words, on the bare foot, on Save */
  async words() {
    await Promise.all([['wo-phone', 402, 700, true], ['wo-side', 874, 340, true], ['wo-low', 1536, 600, false]].filter(([n]) => ONLY.test(n)).map(async ([n, x, y, t]) => {
      const w = await open(n, x, y, t)
      await start(w); await w.press('event-quick-0'); await w.press('event-scope-range')
      await w.press('event-day-2026-07-16').catch(e => console.log(n, String(e).slice(0, 80)))
      await w.p.evaluate(() => { document.querySelector('[data-testid="event-sheet"]').scrollTop = 0 }); await w.p.waitForTimeout(200)
      await w.say('1-green')
      const g = await w.T('event-outofdate').boundingBox(), s = await w.T('event-apply').boundingBox()
      for (const [k, px, py] of [['middle', g.x + g.width / 2, g.y + g.height / 2], ['last line', s.x + s.width / 2, g.y + g.height - 3], ['bare foot', g.x + 20, s.y + s.height / 2]]) { await w.tapAt(px, py); await w.p.waitForTimeout(250); console.log(n, 'tap', k, JSON.stringify(await w.facts())) }
      for (const [k, px, py] of [['words', g.x + g.width / 2, g.y + g.height / 2], ['bare foot', g.x + 20, s.y + s.height / 2], ['Save', s.x + s.width / 2, s.y + s.height / 2]]) {
        await w.p.evaluate(() => { document.querySelector('[data-testid="event-sheet"]').scrollTop = 0 })
        if (t) await w.swipe(px, py, -120); else { await w.p.mouse.move(px, py); await w.p.mouse.wheel(0, 120); await w.p.waitForTimeout(500) }
        console.log(n, 'swipe from', k, JSON.stringify(await w.facts()))
      }
      await w.say('9-after')
      await w.ctx.close()
    }))
  },
  /* the window dragged as low as it goes */
  async low() {
    await Promise.all([['lo-phone', 402, 700, true], ['lo-desk', 1536, 864, false]].filter(([n]) => ONLY.test(n)).map(async ([n, x, y, t]) => {
      const w = await open(n, x, y, t)
      await start(w); await w.press('event-quick-0'); await w.press('event-scope-range'); await w.press('event-day-2026-07-16'); await w.say('1-before')
      const h = await w.p.locator('[data-testid="event-sheet"] .bidsheet-hd').boundingBox(), X = h.x + h.width / 3, Y = h.y + 12
      if (t) await w.swipe(X, Y, y); else { await w.p.mouse.move(X, Y); await w.p.mouse.down(); await w.p.mouse.move(X, y - 20, { steps: 12 }); await w.p.mouse.up(); await w.p.waitForTimeout(500) }
      await w.say('2-low')
      await w.ctx.close()
    }))
  },
}
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JOBS)
for (const k of want) await JOBS[k]().catch(e => console.log(k, 'STOPPED', String(e).slice(0, 400)))
await browser.close()
