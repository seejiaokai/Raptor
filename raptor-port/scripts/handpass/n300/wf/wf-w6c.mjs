import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const T = id => `[data-testid="${id}"]`
async function toWar(month = 'JAN') { await K.go(s, 'leavewar'); await sleep(2200); if (await K.boxOf(s, T('month-' + month))) await pressAt(s, T('month-' + month), 1200) }
const obs = async (n) => say(n, JSON.stringify({ ...(await W.state(s)), rem: await page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-remarks"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.value)), pw: await page.evaluate(() => !!document.querySelector('[data-testid="pw-close"]')), btns: (await 0) }))
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1500); const u = await W.unit(s); await obs(tag + ' press' + (i + 1)); if (u.startsWith(String(num))) return } }
await toWar('JAN')
// person window kind: open Ranger's window, door 149
await pressAt(s, T('person-bane'), 900); await obs('pw open'); await K.shot(s, 'w6-d-pw-1-open')
await door(149, 'pw')
await K.shot(s, 'w6-d-pw-2-after')
await K.pick(s, 142); await sleep(1500)
// typed, then 150 door (View only)
await toWar('JAN'); await pressAt(s, T('cell-bane-2026-01-19'), 900); await pressAt(s, T('bid-remarks'), 200); await page.keyboard.type('W6 reload', { delay: 15 })
await obs('reload-run typed')
await door(150, 'to150'); await K.shot(s, 'w6-d-150-1')
say('150 btns', (await W.btns(s)).filter(t => !/^\[(person|month|cell|req|fly|groupfold)/.test(t)).slice(0, 25).join(' | '))
await K.pick(s, 142); await sleep(1500); await obs('back to 142 from 150')
await page.reload(); await sleep(2500)
const signed = await page.evaluate(() => !!document.querySelector('#luser'))
say('after reload login visible', signed)
if (signed) await K.signIn(s, 'ad2')
await toWar('JAN'); await pressAt(s, T('cell-bane-2026-01-19'), 900); await obs('after reload approved cell'); await K.shot(s, 'w6-d-reload-142')
await page.keyboard.press('Escape'); await sleep(400)
await K.pick(s, 149); await sleep(1500); await toWar('JAN')
const pid = await page.evaluate(() => { const e = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.getBoundingClientRect().height > 1); return e ? e.dataset.testid.replace('person-', '') : null })
await pressAt(s, T(`cell-${pid}-2026-01-19`), 900); await obs('149 after reload window'); await K.shot(s, 'w6-d-reload-149')
await page.keyboard.press('Escape'); await sleep(400)
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
