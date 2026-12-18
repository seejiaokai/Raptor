// lws226-c-probe.mjs — walker C: a probe of the bid window on a set-hours day (what it draws, its testids), before C1's script
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'probe'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note } = X
console.log('version: lws226-c-probe 1, port', L.PORT)
const S = await L.world('desktop', 'Cp')
const P = S.P
await X.prove(S)
await L.signIn(S)
await B.file(S, { type: 'LL', person: R, iso: '2026-12-09', span: 'custom', start: '09:00', end: '13:00' })
await B.file(S, { type: 'LL', person: R, iso: '2026-12-11', span: 'all' })
await L.toWar(S)
note(S, 'bidding: ' + await X.openBidding(S))
const dump = () => P.evaluate(() => {
  const w = document.querySelector('[data-testid="bid-picker"]') || document.querySelector('[data-testid="daylist"]')
  if (!w) return 'none: ' + [...document.querySelectorAll('[role=dialog]')].map(e => e.innerText.slice(0, 200)).join(' || ')
  return { tid: w.dataset.testid, text: w.innerText.replace(/\s+/g, ' ').slice(0, 900), ids: [...new Set([...w.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.testid))].join(' ') }
})
for (const d of ['2026-12-09', '2026-12-11']) {
  await B.toCell(S, R, d)
  await P.locator(T(`cell-${R}-${d}`)).click(); await sleep(800)
  note(S, d + ' ' + JSON.stringify(await dump()))
  await L.shot(S, 'win-' + d)
  await P.keyboard.press('Escape'); await sleep(400)
}
await L.done(S)
L.summary()
