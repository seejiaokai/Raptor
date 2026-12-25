// Closer still: from which place in the year does an ordinary zoom jump, and is it the month button? 1100 wide.
import { open, done, toGrid, notch, pic, say, sleep, NEW, OLD } from './lib.mjs'
const at = (page, x) => page.evaluate(x => { const h = [...document.querySelectorAll('.mx-wrap > table.mx .mxhead th.day[data-d]')].find(h => h.getBoundingClientRect().right > x); const w = document.querySelector('.mx-wrap'); return { day: h?.dataset.d.slice(5), sl: Math.round(w.scrollLeft), max: w.scrollWidth - w.clientWidth } }, x)
const w = 1100, h = 800, x = 610
for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const [how, dy] of [['OCT button', 120], ['by hand 6900', 120], ['by hand 7200', 120], ['by hand 7400', 120], ['by hand 7550', 120], ['by hand 7701', 120], ['NOV button', 40], ['NOV button', -120], ['NOV button, page at its top', 120]]) {
  const o = await open({ base, w, h }); await toGrid(o, how.endsWith('top') ? 0 : 1000, how.includes('button') ? how.slice(0, 3) : 'JUL')
  if (how.startsWith('by hand')) { await o.page.mouse.move(x, 500); const now = (await at(o.page, x)).sl; await o.page.mouse.wheel(+how.slice(8) - now, 0); await sleep(900) }
  const a = await at(o.page, x); if (name === 'new' && how === 'NOV button' && dy === 120) await pic(o, 'S1Y-before')
  const f = 1 / (1 + 0); void f
  await notch(o.page, x, 520, dy); await sleep(60); const mid = await at(o.page, x); await sleep(1200); const b = await at(o.page, x)
  say(`S1Y ${name} ${how} notch ${dy}: under the pointer ${a.day} -> ${b.day}`, { a, mid, b })
  await o.ctx.close()
}
await done()
