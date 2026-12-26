// g1-probe4 v1 — Pick a range: its calendar's controls (walker G1)
import * as G from './g1-lib.mjs'
const { sleep, say, T, press } = G
console.log('g1-probe4 v1'); const J = JSON.stringify
G.lot('probe4-d', 'g1-probe4 v1')
const s = await G.mk('d')
await G.signInWar(s, 'us')
await G.openDay(s, 17, 'p4-open')
await press(s, T('span-range'), 'p4-range', 900)
say('after range', J(await s.page.evaluate(() => {
  const root = document.querySelector('[data-testid="bid-picker"]'); if (!root) return 'NO PICKER'
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  return { ids: [...root.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid), btns: [...root.querySelectorAll('button')].filter(vis).map(e => e.textContent.trim().slice(0, 20)).filter(Boolean), win: JSON.stringify(root.getBoundingClientRect()) }
})))
await G.shot(s, 'p4-after-range')
await G.finish()
