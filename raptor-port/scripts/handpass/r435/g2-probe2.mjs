// g2-probe2 v1 (walker G2, chat 435) — makes waiting bids as admin (auto-approve off) and lists the Approvals screen
import * as L from '../r375/rr-lib.mjs'
import * as C from '../r375/rr-c-lib.mjs'
const { sleep, say, press, shot } = L
console.log('g2-probe2 v1')
L.lot('probe2', 'g2-probe2 v1')
const phone = process.argv.includes('--phone')
const p = await L.profile({ size: phone ? L.PHONE : { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }, clock: new Date('2026-01-05T09:00:00+08:00') })
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1800)
await press(s, C.TT('month-FEB'), null, 900)
const pid = await L.gridPid(s, 'Ranger')
await L.tapCell(s, pid, '2026-02-10', 'p2-tap')
say('picker ids', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => e.dataset.testid).filter(t => !/^(cell|row|person|head)-/.test(t) && !/^month-/.test(t))))
say('auto', await s.page.evaluate(() => document.querySelector('[data-testid="bid-approve-tick"]')?.getAttribute('aria-checked')))
await shot(s, 'picker')
await C.setAuto(s, false)
await press(s, C.TT('bid-LL'), 'p2-ll', 1000)
if (await L.shown(s, C.TT('bid-cancel'))) await press(s, C.TT('bid-cancel'), null, 600)
say('cell', await L.cellText(s, pid, '2026-02-10'))
await press(s, '[data-testid="lw-tab-approvals"]', 'p2-appr', 1200)
say('appr', await s.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const root = document.querySelector('#page-leavewar')
  return { ids: [...root.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => !/^(cell|row|person|head|month)-/.test(t)), btns: [...root.querySelectorAll('button')].filter(vis).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 30)), text: root.innerText.slice(0, 800) }
}))
await L.finish()
