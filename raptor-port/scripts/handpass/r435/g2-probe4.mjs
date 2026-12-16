// g2-probe4 v1 (walker G2) — the admin's bid window on the grid: which controls exist
import * as G from './g2-lib.mjs'
const { sleep, say, shot, press } = G
console.log('g2-probe4 v1')
G.lot('probe4', 'g2-probe4 v1')
const s = await G.start(G.DESK14, { tabApprovals: false })
const pid = await G.gridPid(s, 'Piston')
await press(s, G.sel('month-MAR'), null, 900)
await G.tapCell(s, pid, '2026-03-04', 'p4-tap')
const dump = () => s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => e.dataset.testid).filter(t => /^(bid|decide|portion|clash|remarks|doc|medical|del|post)/.test(t) || /bid|decide|medic|post/.test(t)))
say('picker', await dump())
say('buttons', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"] button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 25))))
say('text', await s.page.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.slice(0, 500)))
await shot(s, 'picker')
await G.finish()
