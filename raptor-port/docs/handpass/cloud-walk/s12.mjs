// step 12 again, from places that hold no box; and step 15: back and forth at once, a flick, a thumb's arc, the frames compared
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth, undoState } from './known.mjs'
const J = JSON.stringify
/* the height of a section heading of the shown day: nothing there takes a tap */
const headY = p => p.evaluate(() => { const W = innerWidth, d = [...document.querySelectorAll('#eWeek .day:not(.peek)')].find(d => { const r = d.getBoundingClientRect(); return r.left < W / 2 && r.right > W / 2 }); const h = [...d.querySelectorAll('.sub-h, .ah-h')].map(e => e.getBoundingClientRect()).find(r => r.top > 180 && r.bottom < innerHeight - 80); return h ? Math.round(h.top + h.height / 2) : null })
const hold = async (words = 'VL IN TIME 0530') => { const w = await L.start(), p = w.page; await L.toDate(w, '2026-07-20'); if (words) await L.put(w, L.itl(0, 0, 0), words); else await L.press(w, L.vis(p, L.itl(0, 0, 0))); return w }
/* every painted frame of a crossing: where the days and the two sliding copies stand, the page's scroll, the words of the lines drawn */
const trace = p => p.evaluate(() => { window.__f = []; const t0 = performance.now(), left = e => e ? Math.round(e.getBoundingClientRect().left) : null; const tick = () => { const e = document.getElementById('eWeek'), c = z => [...document.body.children].find(c => c.style.position === 'fixed' && c.style.zIndex === z); const out = c('41'), inc = c('40'); window.__f.push({ t: Math.round(performance.now() - t0), wk: window.CURWEEK.slice(0, 2), mon: left(e.querySelector('.day[data-day="0"]')), sun: left(e.querySelector('.day[data-day="6"]')), top: Math.round(e.getBoundingClientRect().top), out: left(out?.firstElementChild), inc: left(inc?.firstElementChild), y: Math.round(scrollY), outLine: out?.querySelector('[data-itline],.itline')?.innerText.slice(0, 18) ?? null }); if (performance.now() - t0 < 2500) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
await Promise.all([
L.run('s12', async () => {
  const w = await hold(), p = w.page
  const still = async what => { const h = await L.held(p), t = (await L.lines(p))[0], u = await undoState(p); L.check(h === 'it:0|0|0' && t === 'VL IN TIME 0530' && u === 'undo off, redo off', what + ': caret, words stay, nothing saved', [await L.shownDay(p), h, t, u, 'y' + await p.evaluate(() => Math.round(scrollY))]) }
  for (const dx of [16, 22]) { await L.finger(w, L.ln(150, dx, await headY(p), 5), 25, 120); await L.settled(w); await still(dx + 'px nudge') } await L.pic(w, 'nudge')
  await L.finger(w, [[150, 620], [150, 600], [150, 560], [150, 520], [150, 480]]); await p.waitForTimeout(500); await still('scroll down'); await L.pic(w, 'scrolled')
  await L.fwd(w); L.check(await L.shownDay(p) === '20/07/2026 day 1', 'on Tuesday', await L.shownDay(p)); await still('Mon to Tue'); await L.pic(w, 'tuesday'); await L.back(w); await still('and back to Mon')
  L.say('blocks that scroll sideways inside the day at this width: ' + J(await p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] *')].filter(e => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).map(e => e.className))))
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); L.check((await L.lines(p))[0] === M20[0] && await undoState(p) === 'undo off, redo off', 'Escape restores 05:40H', [(await L.lines(p))[0], await undoState(p), await L.held(p)]); await L.pic(w, 'escape')
  await L.put(w, L.itl(0, 0, 0), 'RU IN TIME 10:0'); await L.back(w); await L.bothReload(w, 'half', ['x', 'x'].length && M13, ['RU IN TIME 10:0', M20[1]])
  const note = () => p.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .go').innerText.split('\n').filter(t => /can.t read/.test(t))); const n20 = await note(); await p.locator(L.itl(0, 0, 0)).scrollIntoViewIfNeeded(); await L.pic(w, 'red-note'); await L.toDate(w, '2026-07-13'); const n13 = await note(); L.check(n20.length === 1 && !n13.length, 'the red note on Mon 20 only (D4405)', { n20, n13 })
}),
L.run('s12-narrow', async () => {   // is there a phone width at which a wave scrolls sideways?
  const w = await hold(), p = w.page; for (const width of [360, 320]) { await p.setViewportSize({ width, height: 740 }); await p.waitForTimeout(500); L.say(width + ' wide, sideways scrollers: ' + J(await p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] *')].filter(e => e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)).map(e => e.className + ' ' + (e.scrollWidth - e.clientWidth))))) }
}),
L.run('s15-forward-at-once', async () => {
  const w = await hold(), p = w.page; await L.back(w, { nowait: true }); await p.waitForTimeout(60); const mid = await L.week(p); await L.finger(w, L.ln(320, -220, 430)); await L.settled(w); await p.waitForTimeout(600); L.say('week as the second swipe began ' + mid + '; now ' + await L.shownDay(p)); await L.pic(w, 'arrived')
  L.check(await L.shownDay(p) === '20/07/2026 day 0' && (await L.lines(p))[0] === 'VL IN TIME 05:30', 'back on Mon 20, 05:30 on arrival', await L.shownDay(p) + J(await L.lines(p))); await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await rows(w); await histBoth(w, 1, 0); L.say('errors ' + J(w.errs))
}),
L.run('s15-flick', async () => {
  const w = await hold(), p = w.page, y = await headY(p); await L.finger(w, L.ln(150, 60, y, 1), 0, 0); await L.settled(w); await p.waitForTimeout(500); L.check(await L.shownDay(p) === '13/07/2026 day 6', 'a quick 60px flick crossed', await L.shownDay(p)); await L.pic(w, 'landed'); await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await histBoth(w, 1, 0)
}),
L.run('s15-arc', async () => {
  const w = await hold(), p = w.page; const y = await headY(p); await L.finger(w, [[100, 0], [114, 1], [128, 4], [140, 12], [150, 24], [158, 38], [164, 54], [168, 68], [170, 80]].map(([a, b]) => [a, y + b])); await L.settled(w); await p.waitForTimeout(500); L.check(await L.shownDay(p) === '13/07/2026 day 6', 'a curling thumb crossed', await L.shownDay(p)); await L.pic(w, 'landed'); await L.bothReload(w, 'r', M13, ['VL IN TIME 05:30', M20[1]]); await histBoth(w, 1, 0)
}),
L.run('s15-frames', async () => {
  const res = {}
  for (const [k, words] of [['no box', null], ['held typed', 'VL IN TIME 0530'], ['held only', '']]) {
    const w = k === 'no box' ? await (async () => { const w = await L.start(); await L.toDate(w, '2026-07-20'); return w })() : await hold(words), p = w.page
    await p.waitForTimeout(500); const y0 = await p.evaluate(() => scrollY); await trace(p); await L.finger(w, L.ln(80, 220, 520)); await p.waitForTimeout(2600)
    const f = await p.evaluate(() => window.__f), up = f.findIndex(x => x.out != null), dn = f.findIndex((x, i) => i > up && x.out == null && x.inc == null), after = f.slice(dn), o = f.slice(up, dn)
    res[k] = { 'copy up at / day stood at': [f[up].out, f[up - 1].mon], 'slide ms': f[dn].t - f[up].t, 'backward steps': o.filter((x, i) => i && x.out != null && x.out < o[i - 1].out - 1).length, 'arriving copy ends / Sunday rests': [o.at(-1).inc, after.at(-1).sun], 'Sunday moved after': new Set(after.map(x => x.sun)).size - 1, 'page scroll before/during/after': [y0, [...new Set(f.map(x => x.y))], after.at(-1).y], 'strip top': [...new Set(f.map(x => x.top))], 'lines on the leaving copy': [...new Set(o.map(x => x.outLine))], 'longest frame ms': Math.max(...f.slice(Math.max(1, up - 3), dn + 3).map((x, i, a) => i ? x.t - a[i - 1].t : 0)) }
    L.say(k + ': ' + J(res[k])); L.check(res[k]['backward steps'] === 0 && Math.abs(f[up].out - f[up - 1].mon) <= 1 && Math.abs(o.at(-1).inc - after.at(-1).sun) <= 1 && res[k]['Sunday moved after'] === 0, k + ': no jump, Sunday at rest in place', 'as above'); await L.pic(w, k.replace(/ /g, '-') + '-at-rest'); await w.b.close()
  }
}),
])
