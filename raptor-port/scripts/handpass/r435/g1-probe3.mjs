// g1-probe3 v2 — Ranger's seeded records; the two-entries day's window; Pick a range (walker G1)
import * as G from './g1-lib.mjs'
const { sleep, say, T, press } = G
console.log('g1-probe3 v2'); const J = JSON.stringify
G.lot('probe3-d', 'g1-probe3 v2')
const s = await G.mk('d')
await G.signInWar(s, 'us')
say('seed recs', J((await G.recs(s, s.pid)).map(r => `${r.date} ${r.code} ${r.state}`)))
const dump = async tag => say(tag, J(await s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const ex = /^(cell|row|person|head|month|mx|count|counter|manning|lw|my|req|fly|avail|event|grid|oil-t|war-|period|open-chip|legend)/
  return { ids: [...document.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => !ex.test(t)), btns: [...document.querySelectorAll('button')].filter(vis).map(e => e.textContent.trim().slice(0, 24)).filter(Boolean).filter((t, i, a) => a.length < 90 || i > a.length - 60) }
})))
await G.place(s, 18, { por: 'am' })
await G.place(s, 18, { por: 'pm' })
await sleep(500)
await G.swapTo(s, 'ad')
await press(s, T('month-FEB'), null, 600)
await G.openDay(s, 18, 'p3-halves')
await dump('halves day as admin')
await press(s, T('span-range'), 'p3-range', 800)
await dump('after Pick a range')
await G.shot(s, 'p3-range-full')
await G.finish()
