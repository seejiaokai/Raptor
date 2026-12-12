import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'leavewar'); await sleep(2500)
let base = new Set(await W.btns(s))
const L = async (n) => say(n, (await W.btns(s)).filter(t => !base.has(t)).join(' | ').slice(0, 900), '| vals', JSON.stringify((await W.vals(s)).filter(v => !/^searchE/.test(v))))
await pressAt(s, '[data-testid="month-JAN"]', 1200); await K.shot(s, 'x7-jan')
await pressAt(s, '[data-testid="cell-bane-2026-01-19"]', 900); await K.shot(s, 'x7-cell-approved'); await L('approved Jan19')
await page.keyboard.press('Escape'); await sleep(500)
await pressAt(s, '[data-testid="cell-bane-2026-01-29"]', 900); await K.shot(s, 'x7-cell-am'); await L('pending AM Jan29')
await K.done(s); await K.closeAll()
