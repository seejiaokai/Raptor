// The BUILT Students card beside the drawing's figures (chat 713, 31 Dec 26), in the drawing's own engine and size.
// Run as draw.mjs (lib.mjs says how). TRK_W: the phone's width (402).
import { world, vis, hit, go, sleep, OUT, finishWalk } from './lib.mjs'
const W = +(process.env.TRK_W || 402)
const s = await world('p'), { page } = s
const read = () => page.evaluate(() => {
  const r = q => { const e = [...document.querySelectorAll(q)].find(x => x.getBoundingClientRect().width); return e ? e.getBoundingClientRect() : { width: 0, height: 0 } }
  const c = [...document.querySelectorAll('.c-students')].find(x => x.getBoundingClientRect().width)
  return { card: r('.c-students').height, chip: r('.c-students .chip').height, puck: [r('.c-students .puck').width, r('.c-students .puck').height], cross: r('.c-students .x svg').width, one: !!c.querySelector('.one'),
    cut: [...c.querySelectorAll('.nm')].filter(n => n.scrollWidth > n.clientWidth).map(n => n.textContent), crew: r('#activeSel').width, words: r('.crewnow').width, bar: r('#page-tracker header').height }
})
try {
  if (W !== 402) await page.setViewportSize({ width: W, height: 874 })
  await go(s, 'tracker'); await sleep(2000)
  await hit(s, '#courseMenuBtn'); await hit(s, '#addCourse'); await page.fill('#dlgInput', '27ABSG'); await hit(s, '#dlgOk', 1200)
  await hit(s, '#page-tracker [data-view="info"]', 600)
  for (let i = 0; i < 12; i++) {
    await hit(s, '#addStu', 300); await hit(s, vis(s, '#dlgList .dlg-item').nth(i), 400)
    if (i === 5 || i === 11) { console.log(W, i + 1, JSON.stringify(await read())); await vis(s, '.c-students').first().screenshot({ path: `${OUT}/built-${W}-${i + 1}.png` }) }
  }
  await page.evaluate(() => { const w = window, o = document.querySelector('#activeSel').selectedOptions[0].text, id = Object.keys(w.PEOPLE).find(k => String(w.PEOPLE[k].cs).toUpperCase() === o); w.PEOPLE[id].cs = 'Recon X'; w.PEOPLE[id].archived = true; w.disarmSlot() })
  await sleep(500); console.log(W, 'gone', JSON.stringify(await read()))
  await vis(s, '.c-students').first().screenshot({ path: `${OUT}/built-${W}-gone.png` }); await vis(s, '#page-tracker header').first().screenshot({ path: `${OUT}/built-${W}-bar.png` })
} catch (e) { console.log('FAILED', e.message.slice(0, 300)); process.exitCode = 1 }
console.log('errors', s.errs.join(' ; ') || 'none'); await s.browser.close(); await finishWalk(process.exitCode || 0)
