// By the keys: the control focused, the pointer resting on the grid, Ctrl+scroll, Enter at once (L2.1, L2.3, L2.7, L2.9). And the known month-button fault, on both builds.
import { open, done, toGrid, place, grid, sameGrid, notch, record, trace, pic, say, sleep, vis, nav, whole, check, tally, NEW, OLD } from './lib.mjs'
const recKeys = page => page.evaluate(() => { if (window.__kk) return; window.__kk = 1; addEventListener('keydown', e => { if (e.key === 'Enter') (window.__keys ||= []).push(!!document.querySelector('.lw-pinching')) }, true) })
const keys = page => page.evaluate(() => { const k = window.__keys || []; window.__keys = []; return k })
for (const [w, h, y, mon] of [[1536, 864, 1000, 'JUN'], [1100, 800, 1000, 'NOV'], [1440, 900, 700, 'NOV'], [2560, 1300, 600, 'NOV']]) {
  const id = `S7-${w}`, o = await open({ w, h }), { page } = o; await recKeys(page); await toGrid(o, y, mon); const was = await grid(page)
  for (const [to, dy] of [['quals', 120], ['inputs', -120], ['help', 120], ['admin', -120]]) {
    await page.locator(`#topnav [data-page="${to}"]`).focus({ preventScroll: true }); const y0 = await page.evaluate(() => scrollY); await record(page); await notch(page, w / 2 + 60, h * 0.65, dy); await page.keyboard.press('Enter')
    const t = await trace(page, to), k = await keys(page); await nav(o, 'leavewar'); await whole(page); const g = await grid(page)
    check(`${id} keys, ${dy > 0 ? 'out' : 'in'} to ${to}: opens at its top; back as before`, k[0] === true && y0 === y && t.frames > 8 && t.ys.length === 1 && t.ys[0] === 0 && sameGrid(g, was), { pending: k, y0, ys: t.ys, frames: t.frames, g })
  }
  for (const dy of [120, -120]) {
    await page.locator('#topnav [data-page="quals"]').focus({ preventScroll: true }); await record(page); await notch(page, w / 2 + 60, h * 0.65, dy); await page.keyboard.press('Enter'); const mid = await page.evaluate(() => { document.querySelector('#topnav [data-page="leavewar"]').focus({ preventScroll: true }); return window.CURPAGE }); await page.keyboard.press('Enter')
    await sleep(1700); const k = await keys(page), f = await page.evaluate(() => ({ torn: window.__tr.filter(r => r[4] && !r[3]).length, n: window.__tr.length })); await whole(page); const g = await grid(page)
    check(`${id} keys, away and back at once, ${dy > 0 ? 'out' : 'in'}: one whole state`, k[0] === true && mid === 'quals' && sameGrid(g, was) && !f.torn, { pending: k, mid, f, g })
  }
  check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
/* the known, older fault: AUG pressed, slid to MAR, Ctrl+scroll, AUG (still focused) at once; and by the mouse */
for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const w of [1440, 1100]) for (const by of ['keys', 'mouse', 'mouse after a second']) {
  const o = await open({ base, w, h: 900 }), { page } = o; await recKeys(page); await toGrid(o, 0)
  await vis(page, '[data-testid="month-AUG"]').click(); await sleep(1500); const aug = await grid(page)
  await page.mouse.move(w / 2, 600); await page.evaluate(() => { const s = document.querySelector('.mx-wrap'), d = s.querySelector('.mxhead th.day[data-d="2026-03-01"]'); s.scrollLeft += d.getBoundingClientRect().left - 230 }); await sleep(900); const mar = await grid(page)
  await record(page); await notch(page, w / 2 + 60, 640, 60); let pend
  if (by === 'keys') { await page.keyboard.press('Enter'); pend = (await keys(page))[0] } else { if (by !== 'mouse') await sleep(1000); const b = await vis(page, '[data-testid="month-AUG"]').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); pend = (await page.evaluate(() => window.__press))[0]?.pending }
  await sleep(2500); const g = await grid(page)
  say(`S7 KNOWN ${name} ${w} ${by}: zoom unfinished ${pend}; from ${mar.day} pressed AUG -> ${g.day}, lit ${g.lit}, zoom ${g.zoom} (AUG itself: ${aug.day})`); await pic(o, `S7-known-${name}-${w}-${by.replaceAll(' ', '-')}`); await o.ctx.close()
}
tally(); await done()
