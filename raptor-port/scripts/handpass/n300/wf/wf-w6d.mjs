import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const T = id => `[data-testid="${id}"]`
async function toWar(month = 'JAN') { await K.go(s, 'leavewar'); await sleep(2200); await pressAt(s, T('month-' + month), 1200) }
const obs = async (n) => say(n, JSON.stringify({ ...(await W.state(s)), rem: await page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-remarks"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.value)) }))
async function door(num, tag) {
  const presses = []
  for (let i = 0; i < 3; i++) {
    await K.pick(s, num); await sleep(1500)
    const u = await W.unit(s); presses.push(u)
    await obs(tag + ' press' + (i + 1))
    if (u.startsWith(String(num))) break
  }
  return presses
}
async function runKind(tag, cell, bar, preMonth) {
  say('=== ' + tag)
  await pressAt(s, T(cell), 900)
  await pressAt(s, T('bid-remarks'), 200); await page.keyboard.type('W6 ' + tag, { delay: 15 })
  await obs(tag + ' typed'); await K.shot(s, `w6-d-${tag}-1-typed`)
  await door(149, tag)
  await K.shot(s, `w6-d-${tag}-2-on149`)
  await sleep(500)
  // on 149: the same kind of window: find a person's cell on 149
  await toWar('JAN')
  const pid = await page.evaluate(() => { const e = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.getBoundingClientRect().height > 1); return e ? e.dataset.testid.replace('person-', '') : null })
  say('149 first person', pid)
  if (pid) { await pressAt(s, T(`cell-${pid}-2026-01-19`), 900); await obs(tag + ' 149 window'); await K.shot(s, `w6-d-${tag}-3-149window`) ; await page.keyboard.press('Escape'); await sleep(400) }
  await K.pick(s, 142); await sleep(1500); await toWar('JAN')
  await pressAt(s, T(cell), 900); await obs(tag + ' reopened 142'); await K.shot(s, `w6-d-${tag}-4-reopened142`)
  await page.keyboard.press('Escape'); await sleep(400)
}
await toWar('JAN')
await runKind('approved', 'cell-bane-2026-01-19')
await toWar('JAN')
await runKind('pendAM', 'cell-bane-2026-01-29')
await toWar('NOV')
await runKind('newbid', 'cell-bane-2026-11-10')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
