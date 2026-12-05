// p-probe v1 - walker P (n244): read the cards world on the phone as Hunter - the Leave War's rows (group heads, ground
// crew, persons' ids), whether a mouse drag stand-in opens the drag window in WebKit; a read only, nothing pressed to save.
import { open, signIn, go, say, J, closeAll, shot, sleep, vis, boxOf, tapAt } from './p-lib.mjs'
say('p-probe v1')
const TT = id => `[data-testid="${id}"]`
const s = await open('cards'); const P = s.page
await signIn(s, 'ad2')
await go(s, 'leavewar'); await sleep(1800)
say('tabs', J(await P.evaluate(() => [...document.querySelectorAll('[data-testid^="lw-tab-"]')].map(e => e.dataset.testid + ':' + (e.getBoundingClientRect().width > 1)))))
if (await vis(s, TT('lw-tab-grid')).count()) await tapAt(s, TT('lw-tab-grid'), null, 900)
const rows = await P.evaluate(() => {
  const out = []
  const els = [...document.querySelectorAll('[data-testid^="person-"], [class*="grp"], [class*="group-head"], .mx-ghead, .grp-head')]
  for (const e of els) { const r = e.getBoundingClientRect(); out.push((e.dataset.testid || e.className).toString().slice(0, 40) + ' | ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + ' | ' + Math.round(r.top)) }
  return out
})
say('rows', rows.length); for (const r of rows) say('  ', r)
await shot(s, '_probe-lw', null, 'css')
say('cells sample', J(await P.evaluate(() => [...document.querySelectorAll('[data-testid^="cell-"]')].slice(0, 5).map(e => e.dataset.testid))))
say('months', J(await P.evaluate(() => [...document.querySelectorAll('[data-testid^="month-"]')].map(e => e.dataset.testid + ':' + Math.round(e.getBoundingClientRect().left)))))
say('errs', J(s.errs))
await closeAll()
