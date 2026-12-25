// Step 1: the Scheduler Board, Wednesday, In-time lines and the very top and foot. node s1.mjs <new|main> <width> v1
import { browser, flush } from './lib.mjs'
import { ready, hist, list, pressLine, line, stand, say, sleep, go, board, pic } from './press.mjs'
const [build, w] = [process.argv[2], +process.argv[3]]
const b = await browser(); const page = await ready(b, build, { w, h: w === 1229 ? 800 : 864 })
await go(page, 'editsched'); await board(page, 2); await hist(page)
say(`step 1 ${build} ${w}; the app's date:`, await page.evaluate(() => new Date().toString().slice(0, 21)), '; lines:', (await list(page)).length)
await pic(page, `s1-${build}-${w}-open`)
const keys = ['it:2.0', 'it:2.1', 'it:2.2', 'dn:2.0', 'gr:2.2.prog', 'gr:2.1.rmks', 'fr:2.0.0.1', '2.0.1.0.p']
for (const k of keys) for (const from of ['asis', 'foot', 'top', 'again']) {
  if (k !== 'it:2.0' && from === 'asis') continue
  const at = from === 'asis' || from === 'again' ? '' : await stand(page, from); await sleep(60)
  const r = await pressLine(page, k, { name: `s1-${build}-${w}-${k.replace(/[:.]/g, '')}-${from}` })
  say(line(`${k} from ${from} (${at})`, r))
}
say('page errors', page.errs); flush(`s1 ${build} ${w}`); await b.close()
