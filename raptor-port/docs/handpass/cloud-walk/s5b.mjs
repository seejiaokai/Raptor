// Step 5 again, fresh browser: a second line pressed while the first one's glide still runs; judged 2.2 s later, at rest. v1
// node s5b.mjs <new|main> <board|edit>
import { browser, flush } from './lib.mjs'
import { ready, hist, pressLine, measure, line, stand, say, sleep, go, board, pic } from './press.mjs'
const [build, where] = process.argv.slice(2), tag = [build, where].join('-')
const b = await browser(); const page = await ready(b, build, { w: 1229, h: 800 })
await go(page, 'editsched'); if (where === 'board') await board(page, 2); await hist(page, { day: 'Wed', view: 'Everything' })
const pos = () => page.evaluate(w => Math.round(w === 'board' ? document.querySelector('.sb-boardwrap').scrollTop : scrollY), where)
for (const [first, second, from] of [['gr:2.1.rmks', 'it:2.0', 'top'], ['gr:2.1.rmks', 'it:2.1', 'top'], ['gr:2.1.rmks', 'dr:2.0.1.rmks', 'top'], ['dn:2.0', 'it:2.1', 'foot']]) for (const gap of [150, 250, 350, 450, 600]) {
  await stand(page, from); await sleep(120); const s = Date.now()
  await pressLine(page, first, { quick: true }); const t1 = Date.now(); await sleep(Math.max(0, gap - 25)); const r = await pressLine(page, second, { quick: true }), t2 = Date.now(), at = await pos()
  await sleep(700); await pic(page, `s5b-${tag}-${second.replace(/[:.]/g, '')}-${from}-${gap}`); await sleep(1300)
  const m = await measure(page); say(line(`${first} then ${second} about ${t2 - t1} ms later, from the ${from}`, { ...r, ms: 0, ...(m || { verdict: 'NONE' }), moved: true }), `| at the second press ${at}, at rest ${await pos()}`)
}
say('page errors', page.errs); flush('s5b ' + tag); await b.close()
