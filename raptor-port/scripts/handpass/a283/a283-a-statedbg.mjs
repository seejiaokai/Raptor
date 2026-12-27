// a283-a-statedbg v1 (Walker A) — the saved world opened in a desktop Chromium and a phone WebKit: does 149's Monday read
// as published in each? (the phone lot read it DRAFT while Friday read published)
import * as L from './a283-a-lib.mjs'
const { sleep, say } = L
const argv = process.argv.slice(2); const STATE = argv[argv.indexOf('--state') + 1]
L.lot('statedbg', 'a283-a-statedbg v1')
for (const [nm, size] of [['desk', L.DESK], ['phone', L.PHONE]]) {
  const p = await L.profileFrom(size, STATE)
  const s = await L.win(p)
  await L.signIn(s, 'us9')
  const r = await s.page.evaluate(() => ({ appr: (window.SCHED && (window.SCHED.approved || window.SCHED.appr)) ? JSON.stringify(window.SCHED.approved || window.SCHED.appr).slice(0, 300) : Object.keys(window.SCHED || {}).join(','), now: new Date().toString() }))
  say(nm, 'SCHED', r)
  await L.go(s, 'viewsched'); await sleep(800)
  for (const di of [0, 4]) {
    const v = await L.signedLine(s, `#vWeek .day[data-day="${di}"]`)
    const head = await s.page.evaluate(di => (document.querySelector(`#vWeek .day[data-day="${di}"]`)?.textContent || '').replace(/\s+/g, ' ').slice(0, 60), String(di))
    say(nm, 'day', di, head, L.lineNames(v) ?? v.none)
  }
  await L.shot(s, nm + '-osprey-view')
  await sleep(5000)
  const v2 = await L.signedLine(s, '#vWeek .day[data-day="0"]')
  say(nm, 'day 0 after 5s', L.lineNames(v2) ?? v2.none)
}
await L.finish(); await L.closeMine()
