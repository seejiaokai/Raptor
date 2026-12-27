// wc-probe3 v1 (walker C, chat 357) — the Leave War's "+ New period" sheet: its fields
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown } = L
console.log('wc-probe3 v1')
A.lot('probe3-d', 'wc-probe3 v1')
const s = await L.newRun({ ...A.DESK }); await A.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1400)
if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
await A.selectIn(s, TT('war-picker'), '\u0000new'); await sleep(900); await shot(s, 'p3-01-sheet')
say('  sheet ids', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="war-sheet"] [data-testid], [data-testid^="war-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + (e.value ?? '') ))))
say('  inputs', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="war-sheet"] input')].map(i => i.type + '|' + i.value + '|' + (i.dataset.testid || i.id || i.className)))))
await A.finish()
