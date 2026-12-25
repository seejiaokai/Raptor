// Step 7: less motion on; the display at 125%, both ways of making it. v1
// node s7.mjs <new|main> <still|dsf|started> <board|edit|phone>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, line, stand, say, go, board, pic } from './press.mjs'
const [build, how, where] = process.argv.slice(2), tag = [build, how, where].join('-'), ph = where === 'phone'
const b = await browser('chrome', how === 'started' ? ['--force-device-scale-factor=1.25', '--window-size=1229,800'] : [])
const page = await ready(b, build, { ...(ph ? { w: 402, h: 874, phone: true } : { w: 1229, h: 691 }), reduced: how === 'still', ...(how === 'dsf' ? { dsf: 1.25 } : {}), ...(how === 'started' ? { native: true } : {}) })
await go(page, 'editsched'); if (where !== 'edit') await board(page, 2); await hist(page, { day: where === 'edit' ? 'Week' : 'Wed', view: 'Everything' })
say(`step 7 ${tag}: screen ${await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio, matchMedia('(prefers-reduced-motion: reduce)').matches].join(' '))}`)
for (const k of ['it:2.0', 'gr:2.1.rmks', 'dn:2.0', 'fr:2.1.0.1', '2.0.1.0.p', 'it:2.1', 'it:2.2', 'ap:2.0.str', 'fr:2.0.0.1', 'sr:2.oft.1.end']) for (const f of ['top', 'foot']) {
  await stand(page, f); const r = await pressLine(page, k, { name: `s7-${tag}-${k.replace(/[:.]/g, '')}-${f}` }); say(line(`${k} from ${f}`, r) + ' ring ' + r.anim)
}
await pic(page, `s7-${tag}-end`); say('page errors', page.errs); flush('s7 ' + tag); await b.close()
