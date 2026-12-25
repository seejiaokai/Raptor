// L1.1 (and L2.3): the Leave War part-way down, a zoom left unfinished, another page, back. With the control (a second's wait).
import { open, done, toGrid, place, grid, sameGrid, notchThen, notch, trace, pic, say, nav, sleep, whole, check, tally, TAG } from './lib.mjs'
const only = process.env.ONLY
const runs = [[1536, 864, 1000, null], [2560, 1300, 600, null], [1100, 800, 1000, 'NOV'], [1440, 900, 420, 'NOV'], [1536, 864, 700, 'NOV'], [1440, 900, 900, 'DEC'], [2560, 1300, 600, 'NOV']]
for (const [w, h, y, mon] of runs) {
  if (only && !only.split(',').includes(String(w) + (mon || ''))) continue
  const o = await open({ w, h }), id = `S1-${w}-${mon || 'opening'}`
  await toGrid(o, y, mon)
  const was = await grid(o.page); say(`${id} before`, was); await pic(o, `${id}-a-before`)
  for (const [dy, to] of [[120, 'inputs'], [-120, 'quals'], [120, 'viewsched'], [-120, 'help']]) {
    const p = await notchThen(o, dy, `#topnav [data-page="${to}"]`)
    const t = await trace(o.page, to)
    check(`${id} ${dy > 0 ? 'out' : 'in'} to ${to}: unfinished at the press`, !!p?.pending, p)
    check(`${id} ${dy > 0 ? 'out' : 'in'} to ${to}: opens at its top, still in every frame`, t.frames > 10 && t.ys.length === 1 && t.ys[0] === 0, t)
    if (dy > 0 && to === 'inputs') await pic(o, `${id}-b-${to}`)
    await sleep(1400); await nav(o, 'leavewar'); const first = await grid(o.page); await whole(o.page)
    const now = await grid(o.page)
    check(`${id} back from ${to}: same size, name, day`, sameGrid(now, was), { now, first })
    if (to === 'inputs' || to === 'quals') await pic(o, `${id}-c-back-from-${to}`)
    if (!sameGrid(now, was)) { await pic(o, `${id}-fail-${to}`); await place(o, y, mon); if (now.zoom !== was.zoom) break }
  }
  /* control: a second's wait, the zoom finishes and is kept */
  const c0 = await grid(o.page)
  await notch(o.page, w / 2 + 60, h * 0.65, 120); await sleep(1000)
  const c1 = await grid(o.page); check(`${id} control: the zoom finished`, c1.zoom < c0.zoom - 0.05 && !c1.stretched, c1)
  await nav(o, 'inputs'); await sleep(1500); await nav(o, 'leavewar'); await whole(o.page)
  const c2 = await grid(o.page); check(`${id} control: kept on return`, sameGrid(c2, c1), c2); await pic(o, `${id}-d-control`)
  check(`${id} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
