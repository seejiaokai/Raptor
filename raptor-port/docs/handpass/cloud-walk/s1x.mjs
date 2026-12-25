// A closer look: an ORDINARY zoom late in the year (nobody leaves). Does the day under the pointer stay under it? On both builds.
import { open, done, toGrid, notch, pic, say, sleep, nav, whole, notchThen, NEW, OLD } from './lib.mjs'
const at = (page, x) => page.evaluate(x => { const h = [...document.querySelectorAll('.mx-wrap > table.mx .mxhead th.day[data-d]')].find(h => h.getBoundingClientRect().right > x); const w = document.querySelector('.mx-wrap'); return { day: h?.dataset.d.slice(5), off: h && Math.round(x - h.getBoundingClientRect().left), sl: Math.round(w.scrollLeft), max: w.scrollWidth - w.clientWidth, z: +(+getComputedStyle(document.querySelector('.mx-wrap > table.mx')).zoom).toFixed(3), ph: document.querySelectorAll('.mxhead th.lwph').length } }, x)
for (const [w, h, y] of [[1100, 800, 1000], [1440, 900, 420], [1536, 864, 700]]) for (const mon of ['NOV', 'SEP'])
  for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const how of ['fresh', 'after a zoom left unfinished and back', 'after leaving and back']) {
    const o = await open({ base, w, h }); await toGrid(o, y, mon)
    if (how !== 'fresh') { if (how.startsWith('after a zoom')) { if (base === OLD) { await o.ctx.close(); continue } await notchThen(o, 120, '#topnav [data-page="inputs"]') } else await nav(o, 'inputs'); await sleep(1500); await nav(o, 'leavewar'); await whole(o.page) }
    const x = w / 2 + 60, a = await at(o.page, x)
    await notch(o.page, x, h * 0.65, 120); await sleep(100); const mid = await at(o.page, x); await sleep(1200)
    const b = await at(o.page, x)
    say(`S1X ${w} ${mon} ${name}, ${how}: under the pointer ${a.day} -> ${b.day}`, { a, mid, b })
    if (name === 'new' && how === 'fresh' && mon === 'NOV') await pic(o, `S1X-${w}-NOV-after-ordinary-zoom`)
    await o.ctx.close()
  }
await done()
