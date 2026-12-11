// wc-wc5 v1 (walker C, chat 357, 11 Dec 26) — WC5 attempt 1: make a clash by presses: Reaper's LL bid placed on the Leave War (approved), then an LL filed for Reaper on the Inputs page the same day
//   node scripts/handpass/r356/wc-wc5.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c/wc5
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc5 v1')
const clash = s => s.page.evaluate(() => { const a = document.querySelector('[data-testid="sync-clashes"]'), b = document.querySelector('[data-testid="clash-line"]'); const vis = e => !!e && e.getBoundingClientRect().width > 1; return { sync: vis(a) ? a.innerText.replace(/\s+/g, ' ').slice(0, 300) : null, line: vis(b) ? b.innerText.replace(/\s+/g, ' ').slice(0, 300) : null } })
const size = { ...A.DESK }
A.lot('wc5-d', 'wc-wc5 v1')
const s = await L.newRun(size); await A.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1400)
if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
const pid = await L.gridPid(s, 'Reaper'); say('  Reaper pid', pid)
await press(s, TT('month-DEC'), null, 1200)
const cell = TT(`cell-${pid}-2026-12-21`)
await press(s, cell, 'wc5-01-open', 900); await press(s, TT('bid-LL'), 'wc5-02-placed', 900)
if (await shown(s, TT('bid-cancel'))) { await s.page.keyboard.press('Escape'); await sleep(500) }
say('  clash after bid', JSON.stringify(await clash(s)))
await L.goTo(s, 'inputs'); await sleep(900)
let did = null
for (const ty of ['LL', 'Local leave']) { did = await A.fileInput(s, '2026-12-21', pid, ty, 'wc5-03-filed-' + ty); if (did) break }
say('  filed', JSON.stringify(did))
await L.goTo(s, 'leavewar'); await sleep(1500); await shot(s, 'wc5-04-back')
const c = await clash(s); say('  clash after', JSON.stringify(c))
row('WC5 attempt 1: a clash made by presses (leave bid + leave filed on Inputs, same day)', c.sync || c.line ? 'RECORD' : 'NOT WALKED', { filed: did, clash: c }, ['wc5-04-back'])
await A.finish()
