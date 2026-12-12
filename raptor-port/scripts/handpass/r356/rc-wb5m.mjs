// rc-wb5m v1 — WB5 (the part walker B could not reach): Settings -> Events -> a fresh event's Move, cancelled and confirmed
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rc-wb5m v1')
const btns = s => s.page.evaluate(() => [...document.querySelectorAll('button, [role=button]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => (e.dataset.testid || '') + '|' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 24)).filter(t => !/^\|?$/.test(t)).slice(0, 60))
const st = async s => ({ ...(await L.snap(s)), eventsSheet: await shown(s, TT('events-sheet')), eventSheet: await shown(s, TT('event-sheet')), tapDay: await s.page.evaluate(() => /Tap a day/i.test(document.body.innerText)) })
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb5m-${d}`, 'rc-wb5m v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, null); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  await press(s, TT('settings-open'), `${d}-wb5m-01-gear`, 700)
  await press(s, TT('settings-events'), `${d}-wb5m-02-events`, 900)
  say('  buttons1', JSON.stringify(await btns(s)))
  await press(s, TT('events-add'), `${d}-wb5m-03-add`, 900)
  const a0 = await st(s); say('  after add', JSON.stringify(a0)); say('  buttons2', JSON.stringify(await btns(s)))
  await shot(s, `${d}-wb5m-04-after-add`)
  row(`${d}-WB5m +Event pressed from Balances`, 'RECORD', a0)
}
await A.finish()
