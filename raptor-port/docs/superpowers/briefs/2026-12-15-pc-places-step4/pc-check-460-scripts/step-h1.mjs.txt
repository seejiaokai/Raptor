import { node, npm, walk, status, note, census, listeners, wait, run, lines, caseRoot } from './trial.mjs'
const c = 'H1'
census(c, 'before H1')
const t0 = Date.now()
const full = node('A', c, 'h1-full-unit', ['scripts/gatelock.mjs', 'exec', 'trial-A — full unit', '--', 'npm.cmd test'], { quiet: true })
await wait(25000)
await status('B', c, 'st-25s')
const ow = () => lines(`${caseRoot(c)}/checks-lock/owner.txt`).join(' / ')
note(c, 'owner.txt: ' + ow())
const waiters = [
  walk('B', c, 'h1-w-walk', ['D', 'finish', '3'], { WALK_BROWSERS: 1 }, { quiet: true }),
  npm('B', c, 'h1-w-build', 'run build', { quiet: true }),
  npm('B', c, 'h1-w-unitfile', 'test -- src/engine/keys.test.ts', { quiet: true })
]
await wait(70000)
await status('B', c, 'st-during')
const r = await full
const ended = Date.now()
note(c, `full unit exit ${r.code} after ${((ended - t0) / 1000).toFixed(0)} s; ${r.out.filter(l => /gatelock|Test Files|Tests /.test(l)).map(l => l.slice(0, 140)).join(' / ')}`)
const ws = await Promise.all(waiters)
for (const [i, w] of ws.entries()) {
  const firstWait = w.out.find(l => /WAIT|wait/i.test(l)) || '(no wait line)'
  note(c, `waiter ${['walk', 'build', 'unit file'][i]}: exit ${w.code}; first wait line: ${firstWait.slice(0, 200)}; last: ${w.out.slice(-1)[0]?.slice(0, 120)}`)
}
// When did each waiter really start? Their log lines after the release line.
note(c, 'heavy history: ' + lines(`${caseRoot(c)}/heavy-history.jsonl`).slice(-1).join(''))
census(c, 'after H1 +0'); await wait(10000); census(c, 'after H1 +10'); await wait(20000); census(c, 'after H1 +30'); listeners(c, 'after H1')
