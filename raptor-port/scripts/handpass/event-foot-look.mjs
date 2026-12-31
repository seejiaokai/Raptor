/* The event window's foot, looked at ([EVENT-WINDOW-SAVE-FOOT], chat 673, 30 Dec 26): the states of the approved drawings (639/mock, D4747), pictured and measured on a
   running preview. Run: PORT=4673 OUT=D:/raptor-work/673/look node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-look.mjs [phone700|phone874|desk ...] */
import { mkdirSync } from 'node:fs'
import { chromium, devices } from '@playwright/test'

const OUT = process.env.OUT || 'D:/raptor-work/673/look', BASE = `http://localhost:${process.env.PORT || 4673}/`
mkdirSync(OUT, { recursive: true })
const phone = devices['iPhone 13'].userAgent
const SIZES = { phone700: [402, 700, true], phone874: [402, 874, true], desk: [1536, 864, false], side: [874, 340, true] }
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SIZES)
const browser = await chromium.launch()
await Promise.all(want.map(async size => {
  const [width, height, touch] = SIZES[size]
  const ctx = await browser.newContext({ baseURL: BASE, viewport: { width, height }, deviceScaleFactor: 2, hasTouch: touch, ...(touch ? { userAgent: phone, isMobile: true } : {}) })
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(size, 'PAGE ERROR', String(e)))
  const T = id => p.locator(`[data-testid="${id}"]`), press = async id => { await (touch ? T(id).tap() : T(id).click()); await p.waitForTimeout(150) }
  await p.goto('/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day'); await p.evaluate(() => { const w = window; w.setPage ? w.setPage('leavewar') : null })
  if (!(await T('event-0-2026-07-16').count())) await p.evaluate(() => document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click())
  await T('month-strip').waitFor({ timeout: 20000 })
  await p.evaluate(() => { const w = window; for (const di of [1, 2, 3]) { Object.assign(w.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(di, true) } })
  await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(900)
  const say = async tag => {
    const m = await p.evaluate(() => {
      const w = document.querySelector('[data-testid="event-sheet"]'), r = q => { const e = w.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top * 10) / 10, Math.round(b.height * 10) / 10] }
      const v = k => w.style.getPropertyValue(k)
      return { win: [w.getBoundingClientRect().top, w.offsetHeight], scroll: [w.scrollTop, w.scrollHeight - w.clientHeight], day14: r('[data-testid="event-day-2026-07-14"]'), gap: r('.evgap'), said: r('.evsaid'), green: r('.evoutofdate'), why: r('.note.warn'), save: r('[data-testid="event-apply"]'), foot: r('.evfoot'), vars: ['--bar', '--left', '--room', '--foot'].map(k => k + ' ' + v(k)).join(', '), loose: w.hasAttribute('data-loose') }
    })
    console.log(size, tag, JSON.stringify(m)); await p.screenshot({ path: `${OUT}/${size}-${tag}.png` })
  }
  await press('event-0-2026-07-20'); await say('1-open')
  await press('event-quick-0'); await press('event-scope-range'); await say('2-quiet')
  await press('event-day-2026-07-16'); await say('3-green')
  await T('event-short').fill('#'); await say('4-hash')
  await press('event-apply'); await say('5-refused')
  await p.evaluate(() => { document.querySelector('[data-testid="event-sheet"]').scrollTop = 9999 }); await say('6-end')
  await ctx.close()
}))
await browser.close()
