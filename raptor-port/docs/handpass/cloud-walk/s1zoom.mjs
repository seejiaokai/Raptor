// Step 1, close up: is the ring's top, left and foot really drawn round WAVE 1's In-time box? v1
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, stand, say, sleep, go, board, pic } from './press.mjs'
const b = await browser()
for (const build of ['new', 'main']) {
  const page = await ready(b, build, { w: 1229, dsf: 3 }); await go(page, 'editsched'); await board(page, 2); await hist(page)
  await stand(page, 'foot'); await sleep(80)
  const r = await pressLine(page, 'it:2.0'); say(line(build + ' it:2.0', r), r.anim)
  const c = r.box; await pic(page, `s1z-${build}-left`, { clip: { x: c.l - 14, y: c.t - 14, width: 130, height: c.b - c.t + 28 } })
  await page.evaluate(() => { document.querySelector('.histbub')?.remove() })
  await pressLine(page, 'it:2.1'); const r2 = await page.evaluate(() => { const q = window.__lit.getBoundingClientRect(); return { x: q.right - 116, y: q.top - 14, width: 130, height: q.height + 28 } })
  await pic(page, `s1z-${build}-right`, { clip: r2 })
  say(await page.evaluate(() => { const e = document.querySelector('.sb-go'), s = getComputedStyle(e); return [s.overflow, s.borderLeftWidth, s.overflowClipMargin, [...document.querySelectorAll('body > div, #schedBoard > div')].filter(x => /In-time/i.test(x.innerText) && x.getBoundingClientRect().height < 300).map(x => x.id + '.' + x.className).join(' ')].join(' | ') }))
  await page.context().close()
}
flush('s1zoom'); await b.close()
