// The phone, two fingers held: the Leave War left mid-pinch (L1.8, L2.1-L2.4, L2.6, L2.8, L2.10). 402 and 375 wide.
import { open, done, toGrid, place, grid, sameGrid, touch, pinchHold, lift, record, pic, say, sleep, vis, nav, signIn, check, tally } from './lib.mjs'
const only = process.env.ONLY?.split(','), on = k => !only || only.includes(k)
const mid = page => page.evaluate(() => !!document.querySelector('.lw-pinching'))
const vv = page => page.evaluate(() => +visualViewport.scale.toFixed(3))
/* a press while two fingers are down: a third finger first; where it presses nothing, a mouse click */
async function pressHeld(o, sel, pts) {
  const { page, cdp } = o, el = vis(page, sel); await el.waitFor({ timeout: 4000 }); const b = await el.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2
  await page.evaluate(s => { window.__hit = 0; [...document.querySelectorAll(s)].forEach(e => e.addEventListener('click', () => { window.__hit++ }, { once: true, capture: true })) }, sel)
  if (!o.noThird) { await touch(cdp, 'touchStart', [...pts, [x, y]]); await sleep(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: Math.round(x), y: Math.round(y), id: 3 }] }); await sleep(120); if (await page.evaluate(() => window.__hit)) return 'third finger' ; o.noThird = true }
  await page.mouse.click(x, y); await sleep(60); return 'mouse'
}
const wiggle = async (o, pts, n = 8, dy = -14) => { let p = pts; for (let i = 1; i <= n; i++) { p = pts.map(([x, y], k) => [x + (k ? 5 : -5) * i, y + dy * i]); await touch(o.cdp, 'touchMove', p); await sleep(16) } return p }
async function swipe(o, x, y0, y1) { await touch(o.cdp, 'touchStart', [[x, y0]]); for (let i = 1; i <= 12; i++) { await touch(o.cdp, 'touchMove', [[x, y0 + (y1 - y0) * i / 12]]); await sleep(16) } await sleep(120); await lift(o.cdp); await sleep(500) }
for (const [w, h] of [[402, 874], [375, 667]]) {
  const id = `P1-${w}`
  if (on('leave')) for (const [mon, y] of [[null, 700], ['NOV', 1000]]) {
    const o = await open({ w, h, phone: true }), { page, cdp } = o; await toGrid(o, y, mon); const was = await grid(page); await pic(o, `${id}-${mon}-a-before`); let how
    for (const [d0, d1, to] of [[230, 110, 'quals'], [90, 170, 'quals'], [230, 110, 'inputs'], [90, 170, 'viewsched'], [230, 110, 'help']]) {
      await page.evaluate(() => { window.__press = [] })
      let pts = await pinchHold(cdp, w / 2, h * 0.6, d0, d1, { drift: 24 }); const m0 = await mid(page); if (to === 'quals') await pic(o, `${id}-${mon}-b-held-${d1 < d0 ? 'out' : 'in'}`)
      how = await pressHeld(o, '#burger', pts); await sleep(350); const m1 = await mid(page); await record(page); how = await pressHeld(o, `#drawer [data-page="${to}"]`, pts); await page.waitForFunction(p => window.CURPAGE === p, to, { timeout: 3000 }); const m2 = await mid(page)
      pts = await wiggle(o, pts); await sleep(150); const yHeld = await page.evaluate(() => Math.round(scrollY)); await lift(cdp); await sleep(1300)
      const f = await page.evaluate(to => ({ y: Math.round(scrollY), ys: [...new Set(window.__tr.filter(r => r[1] === to).map(r => r[2]))] }), to); await pic(o, `${id}-${mon}-c-${to}-${d1 < d0 ? 'out' : 'in'}`)
      check(`${id} ${mon ?? 'opening'} pinch ${d1 < d0 ? 'out' : 'in'}, ☰ ${to} while holding, fingers go on, lift: ${to} at its top, never moves`, m0 && !m2 && f.ys.length === 1 && f.y === 0 && yHeld === 0 && (await vv(page)) === 1, { pressedBy: how, pinching: [m0, m1, m2], yHeld, ...f })
      await nav(o, 'leavewar'); const first = await grid(page); await sleep(1500); const g = await grid(page); check(`${id} ${mon ?? 'opening'} back from ${to}: size, name, day as before`, sameGrid(g, was), { g, was, first }); await pic(o, `${id}-${mon}-d-back-from-${to}-${d1 < d0 ? 'out' : 'in'}`)
    }
    /* one finger scrolls after all that */
    const y0 = (await grid(page)).y; await swipe(o, w / 2, h * 0.7, h * 0.45); check(`${id} one finger still scrolls the grid`, (await grid(page)).y > y0 + 50, [y0, (await grid(page)).y]); check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (on('two')) {
    const o = await open({ w, h, phone: true }), { page, cdp } = o; await toGrid(o, 800, 'SEP')
    await pinchHold(cdp, w / 2, h * 0.6, 200, 150); await lift(cdp); await sleep(1200); const one = await grid(page); check(`${id} an ordinary pinch finishes at the lift and stays`, !one.stretched && one.zoom < 0.85, one)
    let pts = await pinchHold(cdp, w / 2, h * 0.6, 200, 140); await pressHeld(o, '#burger', pts); await sleep(300); await pressHeld(o, '#drawer [data-page="inputs"]', pts); await sleep(200); await lift(cdp); await sleep(900); await nav(o, 'leavewar'); await sleep(1500); const g = await grid(page); check(`${id} two pinches, left during the second: the first kept, the second dropped`, sameGrid(g, one), { one, g }); await pic(o, `${id}-e-second-dropped`)
    await pinchHold(cdp, w / 2, h * 0.6, 120, 200); await lift(cdp); await sleep(1000); const g2 = await grid(page); check(`${id} pinched again at once: clean`, g2.zoom > one.zoom + 0.05 && !g2.stretched, g2)
    /* the Leave War's own tabs, at the page's top; then a window over the grid */
    await place(o, 0, 'SEP'); let top = await grid(page)
    for (const [tab, s] of [['approvals', 'approvals-page'], ['balances', 'balances-page']]) {
      pts = await pinchHold(cdp, w / 2, h * 0.75, 200, 140); const by = await pressHeld(o, `[data-testid="lw-tab-${tab}"]`, pts); await sleep(200); const m = await mid(page); await wiggle(o, pts, 5); await lift(cdp); await sleep(700); const st = await page.evaluate(s => { const r = document.querySelector(`[data-testid="${s}"]`)?.getBoundingClientRect(); return { y: Math.round(scrollY), h: r && Math.round(r.height), top: r && Math.round(r.top) } }, s); await pic(o, `${id}-f-${tab}`)
      await vis(page, '[data-testid="lw-tab-grid"]').tap(); await sleep(1500); const b = await grid(page); check(`${id} pinch, ${tab} while holding: in its place; the grid back as it was`, !m && st.y === 0 && st.h > 0 && sameGrid(b, top), { by, m, st, b, top }); if (!sameGrid(b, top)) { await place(o, 0, 'SEP'); top = await grid(page) }
    }
    for (const [name, sel, win] of [['bell', '#notifyBell', '[data-testid="bell-list"]'], ['MY LEAVE', '[data-testid="my-leave"]', '[data-testid="person-window"]'], ['OIL', '[data-testid="oil-tracker"]', '[data-testid="oil-sheet"]'], ['settings', '[data-testid="settings-open"]', '[data-testid="settings-sheet"]']]) {
      await place(o, 0, 'SEP'); const c0 = await grid(page); pts = await pinchHold(cdp, w / 2, h * 0.75, 150, 130); const by = await pressHeld(o, sel, pts).catch(e => 'not reached: ' + e.message.slice(0, 50)); await sleep(500); const up = await page.locator(win).count(); await lift(cdp); await sleep(900); const g = await grid(page); await pic(o, `${id}-g-${name.replace(' ', '-')}`); await page.keyboard.press('Escape'); await sleep(600); const gone = !(await page.locator(win).count()), g3 = await grid(page)
      check(`${id} pinch, ${name} while holding, lift, closed: the grid whole`, up && gone && !g3.stretched && g3.day, { by, up, gone, c0: c0.zoom, g, g3 })
    }
    check(`${id} (two) no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (on('back')) {
    /* Approvals, a request's dates, a pinch, Back while holding */
    const o = await open({ w, h, phone: true }), { page, cdp } = o; await toGrid(o, 0); await vis(page, '[data-testid="lw-tab-approvals"]').tap(); await sleep(900); await swipe(o, w / 2, h * 0.75, h * 0.45); await sleep(400)
    const list = () => page.evaluate(() => { const f = [...document.querySelectorAll('[data-testid^="appr-line-"]')].find(e => e.getBoundingClientRect().top > 260); return { y: Math.round(scrollY), line: f?.dataset.testid, at: f && Math.round(f.getBoundingClientRect().top) } }); const was = await list(); await pic(o, `${id}-h-approvals`)
    for (const [d0, d1] of [[200, 140], [110, 170]]) {
      const dates = page.locator('[data-testid="appr-dates"]'), n = await dates.count(); let i = 0; for (; i < n; i++) if (await dates.nth(i).evaluate(e => { const r = e.getBoundingClientRect(); return r.top > 260 && r.bottom < innerHeight - 40 })) break
      await dates.nth(i).tap(); await sleep(1800); const pts = await pinchHold(cdp, w / 2, h * 0.5, d0, d1); const m = await mid(page), by = await pressHeld(o, '[data-testid="appr-back"]', pts); await sleep(150); await wiggle(o, pts, 5); await lift(cdp); await sleep(1200); const now = await list(); await pic(o, `${id}-i-back-on-approvals`)
      check(`${id} from Approvals, pinch ${d1 < d0 ? 'out' : 'in'}, Back while holding: Approvals at the same line`, m && JSON.stringify(now) === JSON.stringify(was), { by, now, was })
    }
    check(`${id} (back) no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (on('out')) {
    /* sign out while holding; the member; then turned on its side mid-pinch */
    const o = await open({ w, h, phone: true }), { page, cdp } = o; await toGrid(o, 700); let pts = await pinchHold(cdp, w / 2, h * 0.6, 200, 140); await pressHeld(o, '#burger', pts); await sleep(300); const by = await pressHeld(o, '#drawerLogout', pts).catch(e => 'gone: ' + e.message.slice(0, 40)); await page.waitForSelector('#loginForm'); await lift(cdp).catch(() => {}); await sleep(700); await pic(o, `${id}-j-signed-out`); const c = await page.evaluate(() => [Math.round(scrollY), +visualViewport.scale.toFixed(2)])
    await signIn(page, 'us'); await nav(o, 'leavewar'); await sleep(1800); const m = await grid(page); await pic(o, `${id}-k-member`); check(`${id} sign out while holding; the member opens it at its opening size`, c[0] === 0 && c[1] === 1 && !m.stretched && Math.abs(m.zoom - 0.85) < 0.12, { by, c, m })
    await place(o, 700, null); pts = await pinchHold(cdp, w / 2, h * 0.6, 200, 140); await page.setViewportSize({ width: h, height: w }); await sleep(500); await lift(cdp); await sleep(1200); const t = await grid(page); await pic(o, `${id}-l-turned`); await page.setViewportSize({ width: w, height: h }); await sleep(1200); const u = await grid(page); await pic(o, `${id}-m-turned-back`)
    const left = await page.evaluate(() => [...document.querySelectorAll('#page-leavewar *')].filter(e => /scale\(/.test(e.style.transform)).length); check(`${id} turned mid-pinch and back: nothing stretched`, !t.stretched && !u.stretched && !left, { t, u, left }); check(`${id} (out) no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
}
tally(); await done()
