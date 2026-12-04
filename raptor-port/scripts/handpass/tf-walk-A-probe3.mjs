/* walker A — probe: two P worlds loaded from a saved world came up wrong ("published schedule was created by an older
   version", "Your access is suspended"); a re-run of each was right. Is the saved world restored whole by the test browser
   BEFORE the app runs? Counts the stored keys at document start (an init script, before the app's own code) against the
   saved file, ten times per browser. */
import { readFileSync } from 'node:fs'
import { world, log, st, URL_, wait } from './tf-walk-A-lib.mjs'
log('tf-walk-A-probe3 v1')
const name = process.argv[2] || 's2', size = process.argv[3] || 'P', n = +(process.argv[4] || 10)
const file = JSON.parse(readFileSync(st(name), 'utf8'))
const want = file.origins[0].localStorage.length
for (let i = 0; i < n; i++) {
  const { b, ctx, p } = await world(size, st(name))
  await p.addInitScript(() => { window.__lsAtStart = Object.keys(localStorage).length })
  await p.goto(URL_)
  await p.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 }).catch(() => {})
  await wait(p, 500)
  const r = await p.evaluate(() => ({ start: window.__lsAtStart, now: Object.keys(localStorage).length }))
  log(`#${i + 1} ${size} saved ${want} keys; at document start ${r.start}; after boot ${r.now}`)
  await b.close()
}
