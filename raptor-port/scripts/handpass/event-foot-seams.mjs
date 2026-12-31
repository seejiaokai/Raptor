/* The event window's foot on his PC's own display ([EVENT-WINDOW-SAVE-FOOT], chat 677, 31 Dec 26): browsers STARTED at 125% (and at 110% and 80% of that), their scroll bars shown, at
   neighbouring heights. Two questions: does anything of the form show through, under or beside the foot and the words (D1518: the form is painted magenta for the count, then pictured as it
   is), and does Save, a box or a date move by a pixel as the calendar, the words and a refusal come (D4747, D2030)? A control run lifts the foot 3px, which must be counted as a leak.
   Run: PORT=4677 OUT=D:/raptor-work/677/seams node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-seams.mjs */
import { mkdirSync } from 'node:fs'
import { chromium, devices } from '@playwright/test'

const OUT = process.env.OUT || 'D:/raptor-work/677/seams', BASE = `http://localhost:${process.env.PORT || 4677}`
mkdirSync(OUT, { recursive: true })
const phone = devices['iPhone 13'].userAgent
/* [name, scale the browser starts at, sizes, touch] */
const RUNS = [['pc125', 1.25, [[1536, 864], [1536, 808], [1536, 796], [1536, 785], [1536, 780], [1536, 600], [1536, 420], [540, 700]], false], ['pc110', 1.375, [[1396, 785], [1396, 545]], false],
  ['pc80', 1, [[1920, 1080], [1920, 750]], false], ['phone', 3, [[402, 700], [402, 874], [874, 402], [874, 340]], true]]

async function one(name, scale, sizes, touch) {
  const b = await chromium.launch({ args: [`--force-device-scale-factor=${scale}`], ...(touch ? {} : { ignoreDefaultArgs: ['--hide-scrollbars'] }) })
  const lines = [], eye = await (await b.newContext()).newPage()
  for (const [w, h] of sizes) {
    /* a computer's own density is left to the browser as it started; a phone's is set, as every phone picture here */
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ...(touch ? { deviceScaleFactor: scale, hasTouch: true, isMobile: true, userAgent: phone } : { deviceScaleFactor: scale }) })
    const p = await ctx.newPage(); p.on('pageerror', e => lines.push(`${name} PAGE ERROR ${e}`)); p.setDefaultTimeout(8000)
    const T = id => p.locator(`[data-testid="${id}"]`), go = async id => { await T(id).evaluate(e => e.click()); await p.waitForTimeout(160) }
    await p.goto(`${BASE}/?fresh=1`); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day')
    await p.evaluate(() => window.setPage?.('leavewar')); await p.waitForTimeout(250)
    if (!(await T('month-strip').count())) await p.evaluate(() => document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click())
    await T('month-strip').waitFor({ timeout: 20000 })
    await p.evaluate(() => { for (const di of [1, 2, 3]) { Object.assign(window.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); window.setDayApproved(di, true) } })
    await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(700)
    await T('event-0-2026-07-20').click(); await T('event-sheet').waitFor(); await p.waitForTimeout(600)
    const ids = ['event-text', 'event-short', 'event-apply', 'event-cancel', 'event-edit-types', 'event-day-2026-07-22']
    const sides = () => p.evaluate(ids => ids.map(id => { const r = document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect(); return r ? [r.left, r.right, r.top] : null }), ids)
    const moved = (a, c, up) => ids.filter((_, i) => a[i] && c[i] && (Math.abs(a[i][0] - c[i][0]) >= 1 || Math.abs(a[i][1] - c[i][1]) >= 1 || (up.includes(ids[i]) && Math.abs(a[i][2] - c[i][2]) >= 1)))
    const say = (what, m) => lines.push(`${m.length ? 'MOVED' : 'still'} ${name} ${w}x${h} ${what} ${m.join(' ')}`)
    let was = await sides()
    const step = async (what, id, up) => { await go(id); const now = await sides(); say(what, moved(was, now, up)); was = now }
    await step('PH', 'event-quick-0', ['event-apply']); await step('A range', 'event-scope-range', ['event-apply'])
    const dates = ['event-apply', 'event-text', 'event-day-2026-07-22']
    await step('Tue 14, one day named', 'event-day-2026-07-14', dates); await step('Thu 16, three named', 'event-day-2026-07-16', dates)
    await T('event-short').fill('#'); await p.waitForTimeout(150); was = await sides(); await step('Save refused', 'event-apply', dates)
    await p.waitForTimeout(3200)   // the passing note of the publishing gone
    const box = await p.evaluate(() => { const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom] }, s = document.querySelector('[data-testid="event-sheet"]'); return { win: r(s), said: r(s.querySelector('.evsaid')), save: r(s.querySelector('[data-testid="event-apply"]')), room: s.scrollHeight - s.clientHeight } })
    const [l, , r, bottom] = box.win, top = box.said[1], clip = { x: Math.floor(l) - 4, y: Math.floor(top) - 30, width: Math.ceil(r - l) + 8, height: Math.ceil(bottom - top) + 34 }
    clip.x = Math.max(0, clip.x); clip.width = Math.min(clip.width, w - clip.x); clip.height = Math.min(clip.height, h - clip.y)
    lines.push(`${box.save[3] <= h && box.save[3] <= bottom ? 'still' : 'MOVED'} ${name} ${w}x${h} Save whole on the screen, ${Math.round(bottom - box.save[3])}px over the window's foot`)
    await p.evaluate(() => { document.querySelector('[data-testid="event-sheet"]').scrollTop = 41 }); await p.screenshot({ path: `${OUT}/${name}-${w}x${h}-as-it-is.png` })
    const paint = await p.addStyleTag({ content: '.evform > :not(.evfoot), .evform > :not(.evfoot) * { background: #f0f !important; color: #f0f !important; border-color: #f0f !important; } .evform > :not(.evfoot) { box-shadow: 0 0 0 60px #f0f !important }' })
    const count = async at => {
      await p.evaluate(y => { document.querySelector('[data-testid="event-sheet"]').scrollTop = y }, at); await p.waitForTimeout(40)
      const shot = (await p.screenshot({ clip })).toString('base64')
      /* the picture's own pixels, counted on an empty page beside the app */
      return eye.evaluate(async ([shot, wide, from]) => {
        const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d')
        c.drawImage(im, 0, 0)
        const d = c.getImageData(0, 0, im.width, im.height).data, first = Math.ceil(from * im.width / wide)
        let n = 0, above = 0
        for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 1] < 70 && d[i + 2] > 120) { if (Math.floor(i / 4 / im.width) >= first) n++; else above++ }
        return { n, above }
      }, [shot, clip.width, top - clip.y + 0.6])
    }
    const spots = [0, 7.3, 19.6, 41, 66.5, 90, 133.2, box.room].filter(v => v <= box.room); let leak = 0, seen = 0
    for (const at of spots) { const c = await count(at); leak = Math.max(leak, c.n); seen = Math.max(seen, c.above) }
    /* calibrated: the paint is really there above the words, and a foot lifted 3px is counted */
    const lift = await p.addStyleTag({ content: '.evfoot { bottom: 3px !important }' }), off = await count(Math.min(41, box.room)); await lift.evaluate(e => e.remove())
    lines.push(`${leak ? 'LEAKS' : 'clean'} ${name} ${w}x${h} ${leak} px of the form at the foot over ${spots.length} places (paint seen above it ${seen}, control ${off.n})`)
    await paint.evaluate(e => e.remove()); await ctx.close()
  }
  await b.close(); return lines
}
const all = await Promise.all(RUNS.map(r => one(...r).catch(e => [`${r[0]} STOPPED ${String(e).slice(0, 300)}`])))
console.log(all.flat().join('\n'))
