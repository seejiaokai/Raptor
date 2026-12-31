/* [LW-WINDOWS-ABOVE-KEYS] His question of 31 Dec 26 (chat 699), drawn: on a computer the event window opens in the middle, as today, unless the
   days picked stand behind it: then beside them. The grid does not move. The app as built at his PC's size (1536 x 864); "new" lays over it the window's new place and the cyan mark. Nothing in the app is changed.
   Run: WALK_PORT=<port> node --import ./scripts/pc-browser.mjs <this> */
import { createRequire } from 'node:module'
const { chromium } = createRequire('D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/package.json')('@playwright/test')
const OUT = 'D:/raptor-work/699/draw', URL = (process.env.HP_URL || `http://localhost:${process.env.WALK_PORT}`).replace(/\/$/, ""), WIN = '[data-testid="event-sheet"]', GAP = 16, EDGE = 14
const CSS = '#page-leavewar .mx .events td.ev.selcell:not(.who):not(.bal):not(.lwph) { background: rgba(59,198,232,.22); box-shadow: inset 0 0 0 1px rgba(59,198,232,.6); }'
const b = await chromium.launch()
/* days: how many are picked, from the one tapped */
const one = async (name, x, days, fresh) => {
  const c = await b.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 }), p = await c.newPage(), T = id => p.locator(`[data-testid="${id}"]`)
  p.setDefaultTimeout(12000); p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(5).click(); await p.waitForTimeout(2000)
  const ids = await p.evaluate(([x, n]) => {
    const all = [...document.querySelectorAll('[data-testid^="event-0-2026"]')].filter(e => e.querySelector('.evadd')), mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2 }
    const next = (id, k) => new Date(Date.parse(id.slice(8) + 'T00:00Z') + k * 864e5).toISOString().slice(0, 10), has = new Set(all.map(e => e.dataset.testid))
    return all.sort((a, b) => Math.abs(mid(a) - x) - Math.abs(mid(b) - x)).map(e => Array.from({ length: n }, (_, k) => 'event-0-' + next(e.dataset.testid, k))).find(l => l.every(i => has.has(i)))
  }, [x, days])
  const at = () => p.evaluate(([ids, w]) => {
    const r = ids.map(i => document.querySelector(`[data-testid="${i}"]`).getBoundingClientRect()), q = document.querySelector(w)?.getBoundingClientRect()
    const day = [r[0].left, r[0].top, r.at(-1).right, r[0].bottom].map(Math.round), win = q && [q.left, q.top, q.right, q.bottom].map(Math.round)
    return { day, win, covered: !!win && day[0] < win[2] && day[2] > win[0] && day[1] < win[3] && day[3] > win[1], page: Math.round(scrollY), across: Math.round(document.querySelector('.mx-wrap').scrollLeft) }
  }, [ids, WIN])
  const before = await at(); await T(ids[0]).click(); await p.waitForTimeout(450)
  if (days > 1) { await T('event-scope-range').click(); await T('event-day-' + ids.at(-1).slice(8)).click(); await p.waitForTimeout(250); await p.focus('#ev-name') }
  await p.mouse.move(5, 860); await p.waitForTimeout(250)
  const today = await at(); await p.screenshot({ path: `${OUT}/${name}-today.png` })
  /* beside the days, on the side with more room, its foot where it is today */
  await p.addStyleTag({ content: CSS })
  await p.evaluate(([ids, w, gap, edge]) => {
    for (const i of ids) document.querySelector(`[data-testid="${i}"]`).classList.add('selcell')
    const r = ids.map(i => document.querySelector(`[data-testid="${i}"]`).getBoundingClientRect()), s = document.querySelector(w), b = s.getBoundingClientRect()
    const d0 = r[0].left, d1 = r.at(-1).right
    /* two places: the right of the grid; the days picked there, the left, beside the names */
    const atRight = innerWidth - edge - b.width, names = document.querySelector('[data-testid="event-row-0"] .bal').getBoundingClientRect().right
    const to = d1 + gap <= atRight ? atRight : names + gap
    s.style.setProperty('--lw-dx', `${Math.max(edge, Math.min(to, innerWidth - edge - b.width)) - b.left}px`)
  }, [ids, WIN, GAP, EDGE]); await p.waitForTimeout(300)
  const now = await at(); await p.screenshot({ path: `${OUT}/${name}-new.png` })
  console.log(JSON.stringify({ name, ids: [ids[0], ids.at(-1)], before, today, now })); await c.close()
}
const jobs = [['left', 330, 4], ['middle', 700, 4], ['right', 1150, 4]]
const r = await Promise.allSettled(jobs.map(j => one(...j)))
r.forEach((x, i) => { if (x.status === 'rejected') { process.exitCode = 1; console.log('FAILED', jobs[i][0], String(x.reason).slice(0, 400)) } })
await b.close()
