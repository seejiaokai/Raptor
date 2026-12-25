// Step 2: the phone's Board, its Desktop layout, then the ordinary one again. node s2.mjs <new|main> <chrome|webkit> v1
import { browser, flush } from './lib.mjs'
import { ready, hist, list, pressLine, line, stand, say, sleep, go, board, pic } from './press.mjs'
const [build, eng] = process.argv.slice(2)
const b = await browser(eng); const page = await ready(b, build, { w: 402, h: 874, phone: true })
await go(page, 'editsched'); await board(page, 2)
say(`step 2 ${build} ${eng} ${b.version()}`)
const layout = async words => {
  const more = page.locator('#schedBoard button:visible', { hasText: '⋯' }).first(); await more.tap(); await sleep(250); await pic(page, `s2-${build}-${eng}-menu-${words.split(' ')[0]}`)
  await page.locator('button:visible, [role=menuitem]:visible', { hasText: words }).first().tap(); await sleep(600)
}
await layout('Desktop layout'); await hist(page, { day: 'Wed' }); await pic(page, `s2-${build}-${eng}-desk-open`)
say('lines', (await list(page)).length, 'board wide:', await page.evaluate(() => { const s = document.getElementById('schedBoard'); return s.scrollWidth + ' of ' + s.clientWidth }))
const keys = [['remark', 'fr:2.0.0.1'], ['front seat', '2.0.1.0.p'], ['take-off', 'ff:2.0.1.to'], ['In-time', 'it:2.1'], ['ground remark', 'gr:2.1.rmks']]
for (const [n, k] of keys) for (const from of ['left', 'right']) {
  const at = await stand(page, from); await sleep(80)
  const r = await pressLine(page, k, { name: `s2-${build}-${eng}-desk-${n.replace(' ', '')}-${from}` }); say(line(`Desktop layout, ${n} from ${from} (${at})`, r))
}
if (await page.locator('.chgwin.bar').count() === 0) say('no bar up')
await layout('Phone layout'); await pic(page, `s2-${build}-${eng}-back`); await hist(page, { day: 'Wed' })
for (const [n, k] of keys) for (const from of ['top', 'foot']) {
  const at = await stand(page, from); await sleep(80)
  const r = await pressLine(page, k, { name: `s2-${build}-${eng}-phone-${n.replace(' ', '')}-${from}` }); say(line(`phone layout, ${n} from ${from} (${at})`, r))
}
say('page errors', page.errs); flush(`s2 ${build} ${eng}`); await b.close()
