// L1.6 / L2.6 two zooms, the second unfinished; L2.7 away and back inside 0.2 s; L1.7 / L2.8 / L2.9 staying on the page. Desktop.
import { open, done, toGrid, place, grid, sameGrid, notchThen, notch, record, pic, say, sleep, vis, nav, whole, signIn, check, tally } from './lib.mjs'
const T = s => `[data-testid="${s}"]`
const parts = process.env.ONLY?.split(',') ?? ['6', '7', '8', '9']
const press = page => page.evaluate(() => window.__press)
for (const [w, h, mon, y] of [[1440, 900, 'NOV', 700], [1100, 800, 'OCT', 1000], [1536, 864, 'NOV', 420]]) {
  const id = `S6-${w}`
  if (parts.includes('6')) {
    const o = await open({ w, h }), { page } = o, x = w / 2 + 60, yy = h * 0.65; await toGrid(o, y, mon)
    for (const dy of [120, -60]) {
      await place(o, y, mon); await notch(page, x, yy, dy); await sleep(1100); const one = await grid(page)
      const p = await notchThen(o, dy, '#topnav [data-page="quals"]'); await sleep(1500); await nav(o, 'leavewar'); await whole(page); const g = await grid(page)
      check(`${id} two zooms ${dy > 0 ? 'out' : 'in'}, left during the second: the first kept, the second dropped`, p?.pending && sameGrid(g, one), { p: p?.pending, one, g }); if (dy > 0) await pic(o, `${id}-a-second-dropped`)
      /* zoom again at once: starts cleanly; watch every frame for a stretch left over */
      await notch(page, x, yy, dy); const mid = await grid(page); await sleep(1100); const g2 = await grid(page)
      check(`${id} and zoomed again at once: finishes, nothing left stretched`, Math.abs(g2.zoom - one.zoom) > 0.03 && !g2.stretched, { mid: mid.stretched, g2 })
    }
    /* both limits, after a dropped zoom */
    for (let i = 0; i < 14; i++) { await notch(page, x, yy, 120); await sleep(40) } await sleep(900); const lo = await grid(page); await pic(o, `${id}-b-limit-out`)
    for (let i = 0; i < 24; i++) { await notch(page, x, yy, -120); await sleep(40) } await sleep(900); const hi = await grid(page); await pic(o, `${id}-c-limit-in`)
    check(`${id} both limits still reached (out about 0.4, in 1.4)`, hi.zoom === 1.4 && lo.zoom < 0.62 && !hi.stretched, { lo: lo.zoom, hi: hi.zoom }); check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (parts.includes('7')) {
    const o = await open({ w, h }), { page } = o; await toGrid(o, y, mon); const was = await grid(page)
    for (const dy of [120, -120]) for (const by of ['keys', 'mouse']) {
      /* the page name in focus, the pointer on the grid: Ctrl+scroll, Enter; Tab along to Leave War, Enter */
      await record(page); let t
      if (by === 'keys') {
        await page.locator('#topnav [data-page="quals"]').focus(); await notch(page, w / 2 + 60, h * 0.65, dy); await page.keyboard.press('Enter')
        t = await page.evaluate(() => { const c = window.CURPAGE; const l = document.querySelector('#topnav [data-page="leavewar"]'); l.focus(); return c }); await page.keyboard.press('Enter')
      } else {
        const q = await vis(page, '#topnav [data-page="quals"]').boundingBox(), l = await vis(page, '#topnav [data-page="leavewar"]').boundingBox(); await notch(page, w / 2 + 60, h * 0.65, dy)
        await page.mouse.click(q.x + 20, q.y + 15); await page.mouse.click(l.x + 20, l.y + 15); t = 'quals'
      }
      await sleep(1700); const f = await page.evaluate(() => ({ press: window.__press, left: window.__tr.some(r => r[1] === 'quals'), span: (a => a.length ? a.at(-1)[0] - a[0][0] : 0)(window.__tr.filter(r => r[1] === 'quals')), torn: window.__tr.filter(r => r[4] && !r[3]).length })); await whole(page); const g = await grid(page)
      check(`${id} away and back at once by ${by}, ${dy > 0 ? 'out' : 'in'}: one whole state`, f.press[0]?.pending && f.press.length === 2 && sameGrid(g, was) && !f.torn, { t, pending: f.press.map(p => p.pending), qualsForMs: f.span, torn: f.torn, g }); if (dy > 0) await pic(o, `${id}-d-away-and-back-${by}`)
    }
    check(`${id} (7) no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (parts.includes('8')) {
    /* windows over the grid: at the page's top, where MY LEAVE and ⚙ stand; the control's place read after the notch */
    const o = await open({ w, h }), { page } = o; await toGrid(o, 0, 'SEP')
    for (const [name, sel, win, shut] of [['bell', '#notifyBell', T('bell-list'), 'Escape'], ['MY LEAVE', T('my-leave'), T('person-window'), 'Escape'], ['settings', T('settings-open'), T('settings-sheet'), 'Escape']]) for (const dy of [60, -30]) {
      await record(page); const c0 = await grid(page); await notch(page, w / 2 + 60, h * 0.7, dy)
      const at = await page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.getClientRects().length), r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(s)] }, sel)
      if (!at[2]) await page.evaluate(s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length).click(), sel); else await page.mouse.click(at[0], at[1])
      const p = (await press(page))[0]; await page.waitForSelector(win, { timeout: 3000 }).catch(() => {})
      const box = () => page.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.left, r.top, r.width].map(Math.round) }, win); await sleep(120); const b1 = await box(); await sleep(900); const b2 = await box(); if (dy > 0) await pic(o, `${id}-e-${name.replace(' ', '-')}`)
      const g = await grid(page); await page.keyboard.press(shut); await sleep(500); const gone = !(await page.locator(win).count()); const g2 = await grid(page)
      check(`${id} ${dy > 0 ? 'out' : 'in'} then ${name}: opens in place and holds still; the zoom finishes; closed, the grid whole`, p?.pending && b1 && JSON.stringify(b1) === JSON.stringify(b2) && Math.abs(g.zoom - c0.zoom) > 0.02 && !g.stretched && gone && sameGrid(g2, g), { pending: p?.pending, mouse: at[2], b1, b2, zoom: [c0.zoom, g.zoom], gone, g2 }); if (dy < 0) { await page.evaluate(() => scrollTo(0, 0)); await sleep(300) }
    }
    check(`${id} (8) no errors`, !o.errs.length, o.errs); await o.ctx.close()
  }
  if (parts.includes('9')) {
    const o = await open({ w, h }), { page } = o; await toGrid(o, 0, 'AUG')
    /* another period in VIEW, chosen mid-zoom (a list box: its change by script, since choosing by hand takes longer than the 0.2 s) */
    const opts = await page.evaluate(() => [...document.querySelector('[data-testid="war-picker"]').options].map(o => [o.value, o.text])); say(`${id} periods`, opts)
    const other = opts.find(([v, t]) => /27/.test(t) && !/New/.test(t)), cur = opts.find(([v, t]) => /26/.test(t))
    if (other) for (const [to, dy] of [[other, 60], [cur, -60]]) {
      await notch(page, w / 2 + 60, h * 0.7, dy); const pend = await page.evaluate(v => { const p = !!document.querySelector('.lw-pinching'), s = document.querySelector('[data-testid="war-picker"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); return p }, to[0])
      await sleep(600); const a = await grid(page); await sleep(2500); const b = await grid(page), lab = await page.evaluate(() => document.querySelector('[data-testid="war-picker"]').selectedOptions[0].text)
      check(`${id} VIEW to ${to[1]} mid-zoom: that period whole, and still`, pend && b.day && !b.stretched && lab === to[1], { pend, a, b }); await pic(o, `${id}-f-period-${dy > 0 ? '27' : '26'}`)
    }
    check(`${id} (9) no errors`, !o.errs.length, o.errs)
    /* your own name (the member view and back) */
    await page.evaluate(() => scrollTo(0, 700)); await sleep(300); const g0 = await grid(page); const p = await notchThen(o, 60, '#roleBadge'); await sleep(1500); const g = await grid(page)
    check(`${id} out then your own name: the member view, the zoom finished`, p?.pending && !g.stretched && g.zoom < g0.zoom - 0.03, { p, g0, g, badge: await page.locator('#roleBadge').innerText() }); await pic(o, `${id}-g-own-name`); await o.ctx.close()
  }
}
tally(); await done()
