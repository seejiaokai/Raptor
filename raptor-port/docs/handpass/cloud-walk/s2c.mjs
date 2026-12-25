// Step 2c: from how far across does the phone's Desktop layout go wrong, and why? v1    node s2c.mjs <new|main>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, say, sleep, go, board } from './press.mjs'
const build = process.argv[2], b = await browser(), page = await ready(b, build, { w: 402, h: 874, phone: true })
await go(page, 'editsched'); await board(page, 2); await page.locator('#sbMore').tap(); await sleep(250); await page.locator('button:visible', { hasText: 'Desktop layout' }).first().tap(); await sleep(3300)
await hist(page, { day: 'Wed', view: 'Everything' })
for (const [n, k] of [['remark', 'fr:2.0.0.1'], ['In-time', 'it:2.1'], ['ground remark', 'gr:2.1.rmks']]) for (const x of [560, 600, 640, 680, 720, 778]) {
  const col = await page.evaluate(x => { const B = document.getElementById('schedBoard'); B.scrollTo({ left: x, behavior: 'instant' }); const r = document.querySelector('.sb-boardwrap').getBoundingClientRect(); return [Math.round(B.scrollLeft), Math.round(r.left), Math.round(r.right)] }, x); await sleep(80)
  const r = await pressLine(page, k); say(`${build} ${n}: board ${col[0]} across, the schedule's column then showed ${Math.max(0, col[1])}–${col[2]} of the screen's 402 → box rests at ${r.box ? Math.round(r.box.l) : '-'} (${r.verdict})`)
}
flush('s2c ' + build); await b.close()
