// wd-x4 v1 — exploration for WD3: open for bidding window, a bid placed for Ranger
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-x4 v1')
const ids = (s, root) => s.page.evaluate(root => [...document.querySelectorAll(root + ' [data-testid]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.testid + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 14)).slice(0, 80), root)
const s = await L.newRun({ ...A.DESK }); A.lot('x4', 'wd-x4 v1'); await A.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1500)
await press(s, TT('open-chip'), 'x4-chip', 900)
say('open sheet', JSON.stringify(await ids(s, '[data-testid="open-dates"]')))
await press(s, TT('open-dates-close'), null, 500)
await press(s, TT('month-DEC'), null, 900)
say('cell shown', await shown(s, '[data-testid="cell-bane-2026-12-22"]'))
await press(s, '[data-testid="cell-bane-2026-12-22"]', 'x4-cell', 900)
say('bid picker', JSON.stringify(await ids(s, '[data-testid="bid-picker"]')))
await A.finish()
