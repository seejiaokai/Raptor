// L1.2 the page gone to; L1.4 / L2.2 the Leave War's own tabs; on the desktop.
import { open, done, toGrid, place, grid, sameGrid, notchThen, record, trace, pic, say, nav, sleep, whole, check, tally, vis } from './lib.mjs'
const vpY = page => page.evaluate(() => Math.round(scrollY))
/* L1.2: pointer low on the grid, the zoom, the page, then the wheel at once without Ctrl */
for (const [w, h] of [[1536, 864], [1100, 800]]) for (const dy of [120, -120]) {
  const o = await open({ w, h }); await toGrid(o, 900, 'NOV'); const was = await grid(o.page)
  for (const to of ['inputs', 'viewsched', 'quals', 'admin']) {
    const p = await notchThen(o, dy, `#topnav [data-page="${to}"]`, { y: h - 60 })
    await o.page.mouse.move(w / 2, h * 0.7); await o.page.mouse.wheel(0, 200); await sleep(60); await o.page.mouse.wheel(0, 200)
    await sleep(1600)
    const f = await o.page.evaluate(to => { const f = window.__tr.filter(r => r[1] === to); let back = 0; for (let i = 1; i < f.length; i++) if (f[i][2] < f[i - 1][2]) back++; return { frames: f.length, back, ys: [...new Set(f.map(r => r[2]))], max: document.documentElement.scrollHeight - innerHeight } }, to)
    const end = f.ys.at(-1)
    check(`S2-${w} ${dy > 0 ? 'out' : 'in'} then ${to}, scrolled at once: never jumps back up`, p?.pending && f.back === 0 && (end > 0 || f.max <= 0 || to === 'viewsched'), { pending: p?.pending, ...f, ys: f.ys.slice(0, 14) })
    if (dy > 0 && w === 1536) await pic(o, `S2-${to}-scrolled`)
    await o.page.evaluate(() => scrollTo(0, 0)); await nav(o, 'leavewar'); await whole(o.page)
    const now = await grid(o.page); check(`S2-${w} back from ${to}`, sameGrid(now, was), now)
  }
  check(`S2-${w} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
/* L1.4: Approvals and Balances in the grid's place (their tabs stand at the page's top: the page a little way down) */
for (const [w, h, mon] of [[1536, 864, null], [1440, 900, 'NOV'], [1100, 800, 'NOV']]) {
  const o = await open({ w, h }); await toGrid(o, 40, mon); const was = await grid(o.page); await pic(o, `S4-${w}-a-grid`)
  for (const [tab, shown] of [['approvals', '[data-testid="approvals-page"]'], ['balances', '[data-testid="balances-page"]']]) for (const dy of [120, -120]) {
    const p = await notchThen(o, dy, `[data-testid="lw-tab-${tab}"]`, { y: h * 0.75 })
    await sleep(700)
    const s = await o.page.evaluate(s => { const e = document.querySelector(s); const r = e?.getBoundingClientRect(); return { y: Math.round(scrollY), shown: !!e && r.height > 0, top: r && Math.round(r.top), pinching: !!document.querySelector('.lw-pinching') } }, shown)
    check(`S4-${w} ${dy > 0 ? 'out' : 'in'} then ${tab}: in its proper place`, p?.pending && s.shown && s.y === 0 && !s.pinching, { pending: p?.pending, ...s }); if (dy > 0) await pic(o, `S4-${w}-b-${tab}`)
    await sleep(800); await vis(o.page, '[data-testid="lw-tab-grid"]').click(); await whole(o.page)
    const now = await grid(o.page); check(`S4-${w} back on the grid from ${tab}`, sameGrid(now, was), { now, was }); if (dy > 0) await pic(o, `S4-${w}-c-back-from-${tab}`)
    if (!sameGrid(now, was)) await place(o, 40, mon)
  }
  /* part-way down: the tab stands out of sight, so its own click as the browser test does */
  await place(o, 700, mon); const was2 = await grid(o.page)
  for (const tab of ['approvals', 'balances']) for (const dy of [120, -120]) {
    const pend = await o.page.evaluate(({ tab, dy }) => { const x = innerWidth / 2 + 60, y = innerHeight * 0.65; document.elementFromPoint(x, y).dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: dy, clientX: x, clientY: y, bubbles: true, cancelable: true })); const z = !!document.querySelector('.lw-pinching'); document.querySelector(`[data-testid="lw-tab-${tab}"]`).click(); return z }, { tab, dy })
    await sleep(900); const y = await vpY(o.page)
    await o.page.evaluate(() => document.querySelector('[data-testid="lw-tab-grid"]').click()); await whole(o.page); await sleep(300)
    const now = await grid(o.page); check(`S4-${w} from 700 down, ${dy > 0 ? 'out' : 'in'}, ${tab} and back (page there at ${y})`, pend && y === 0 && sameGrid(now, was2), { pend, now, was: was2 })
  }
  check(`S4-${w} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
/* L1.4 / L2.2: from Approvals, a request's dates, the grid with its Back bar, a zoom, Back at once */
for (const [w, h] of [[1536, 864], [1100, 700]]) {
  const o = await open({ w, h }); await toGrid(o, 0); await vis(o.page, '[data-testid="lw-tab-approvals"]').click(); await sleep(800)
  const list = () => o.page.evaluate(() => { const l = [...document.querySelectorAll('[data-testid^="appr-line-"]')], sc = l[0] && (function up(e) { for (e = e.parentElement; e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null })(l[0]); const f = l.find(e => e.getBoundingClientRect().top > innerHeight / 2); return { n: l.length, y: Math.round(scrollY), st: sc && Math.round(sc.scrollTop), line: f?.dataset.testid, at: f && Math.round(f.getBoundingClientRect().top) } })
  await o.page.mouse.move(w / 2, h * 0.7); await o.page.mouse.wheel(0, 90); await sleep(700)
  const was = await list(); say('S4b list', was); await pic(o, `S4b-${w}-a-approvals`)
  for (const dy of [120, -120]) {
    const dates = o.page.locator('[data-testid="appr-dates"]'); const n = await dates.count(); let i = Math.min(4, n - 1)
    for (; i < n; i++) if (await dates.nth(i).evaluate(e => { const r = e.getBoundingClientRect(); return r.top > 330 && r.bottom < innerHeight - 40 })) break
    await dates.nth(i).click(); await sleep(1800); const g0 = await grid(o.page); if (dy > 0) await pic(o, `S4b-${w}-b-grid-with-back`)
    const p = await notchThen(o, dy, '[data-testid="appr-back"]', { y: h * 0.6 }).catch(e => 'ERR ' + e.message.slice(0, 80)); await sleep(1500)
    const now = await list(); check(`S4b-${w} ${dy > 0 ? 'out' : 'in'} then Back: Approvals at the same line`, p?.pending && now.line === was.line && Math.abs(now.at - was.at) <= 2, { p, now, was }); if (dy > 0) await pic(o, `S4b-${w}-c-back-on-approvals`)
    void g0
  }
  check(`S4b-${w} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
