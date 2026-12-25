// Step 2 again from a fresh browser: the Desktop layout on a phone, pressed from several places sideways; then the same line twice. v1
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, stand, say, sleep, go, board, pic } from './press.mjs'
const [build, eng] = process.argv.slice(2)
const b = await browser(eng)
const page = await ready(b, build, { w: 402, h: 874, phone: true })
await go(page, 'editsched'); await board(page, 2)
await page.locator('#sbMore').tap(); await sleep(250)
await page.locator('button:visible', { hasText: 'Desktop layout' }).first().tap(); await sleep(3500)   // the passing note gone
await hist(page, { day: 'Wed' })
for (const [n, k] of [['remark', 'fr:2.0.0.1'], ['In-time', 'it:2.1'], ['ground remark', 'gr:2.1.rmks'], ['front seat', '2.0.1.0.p']]) for (const x of [0, 300, 600, 1e6]) {
  const at = await page.evaluate(x => { const s = document.getElementById('schedBoard'); s.scrollTo({ left: x, behavior: 'instant' }); return s.scrollLeft }, x); await sleep(80)
  const r = await pressLine(page, k, { name: `s2b-${build}-${eng}-${n.replace(' ', '')}-${Math.round(at)}` })
  say(line(`${build} ${eng} ${n}, board ${Math.round(at)} px across`, r))
  if (x === 1e6) { await sleep(500); const r2 = await pressLine(page, k, { name: `s2b-${build}-${eng}-${n.replace(' ', '')}-twice` }); say(line(`   …pressed a second time`, r2)) }
}
flush(`s2b ${build} ${eng}`); await b.close()
