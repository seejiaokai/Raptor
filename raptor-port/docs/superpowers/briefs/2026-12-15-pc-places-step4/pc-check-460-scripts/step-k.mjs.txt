// K1–K14: interrupts by scripted Ctrl-C, Ctrl-Break and window close (proven in P0).
import { node, light, heavy, walk, npm, status, note, census, wait, lines, caseRoot, kill, until, inConsole, ps1, exitOf, lastTick, read, S, bg } from './trial.mjs'
import { existsSync, readFileSync } from 'node:fs'
const only = process.argv[2] ? process.argv[2].split(',') : null
const owner = c => `${caseRoot(c)}/checks-lock/owner.txt`
const hist = c => lines(`${caseRoot(c)}/heavy-history.jsonl`).length
// Watch owner.txt every 50 ms; remember when it first disappears after being seen.
function watchOwner(c) {
  const w = { seen: false, gone: 0 }
  w.timer = setInterval(() => { const e = existsSync(owner(c)); if (e) w.seen = true; else if (w.seen && !w.gone) w.gone = Date.now() }, 50)
  return w
}
const ownerHas = (c, re) => (read(owner(c)) || '').match(re)
async function interrupted(c, w, log, prefix) {
  await until(() => exitOf(log) !== null, 120000, 250)
  await wait(2000); clearInterval(w.timer)
  const last = lastTick(c, prefix)
  const order = !w.gone ? 'lock NOT gone' : last && last > w.gone ? `TICK ${last - w.gone} ms AFTER the lock went — FAULT` : `last tick ${w.gone - last} ms before the lock went`
  note(c, `${c}: exit ${exitOf(log)}; ${order}; heavy history lines ${hist(c)}; log: ${lines(log).filter(l => /gatelock|WRAPPER|did not stop|stopp/i.test(l)).map(l => l.slice(25, 170)).join(' / ')}`)
}
async function k5like(c, more = [], press = 'c', twice = false, closeWin = false, shell = null) {
  const args = ['scripts/gatelock.mjs', 'exec', `trial-A — ${c} active`, '--', process.execPath, `${S}/tick.mjs`, 'active', '45', '0', '--tree', '2', ...more]
  const k = shell === 'bash'
    ? await inConsole('A', c, c + '-active', 'C:/Program Files/Git/bin/bash.exe', ['-c', `"${process.execPath.replaceAll('\\', '/')}" ${args.map(a => `'${a.replaceAll('\\', '/')}'`).join(' ')}`])
    : await inConsole('A', c, c + '-active', process.execPath, args)
  await until(() => ownerHas(c, /child-pid: \d+/), 20000, 100)
  const w = watchOwner(c)
  const lj = light('B', c, c + '-queued', 3, { quiet: true })
  await wait(3000)
  if (closeWin) note(c, 'close: ' + ps1('closewin.ps1', k.wrapper))
  else {
    note(c, 'press: ' + ps1('ctrlc.ps1', k.child, press))
    if (twice) { await wait(400); note(c, 'press again: ' + ps1('ctrlc.ps1', k.child, press)) }
  }
  if (closeWin) { await until(() => w.gone || !existsSync(owner(c)), 60000, 200); await wait(3000); clearInterval(w.timer)
    const last = lastTick(c, 'active'); note(c, `${c}: window closed; ${w.gone ? (last > w.gone ? `TICK ${last - w.gone} ms AFTER the lock went — FAULT` : `last tick ${w.gone - last} ms before the lock went`) : 'lock not gone'}; history ${hist(c)}; log tail: ${lines(k.log).slice(-3).map(l => l.slice(25, 150)).join(' / ')}`) }
  else await interrupted(c, w, k.log, 'active')
  const l = await lj
  const ls = l.out.find(x => /LIGHT START/.test(x))
  const lsAt = ls ? Date.parse(ls.slice(0, 24)) : 0
  note(c, `queued light: START ${ls ? ls.slice(11, 23) : 'never'}; ${lsAt && lsAt > lastTick(c, 'active') ? 'after the last tick' : 'BEFORE the last tick — FAULT'}`)
  census(c, 'after ' + c)
}
const steps = {
  K1: async () => {
    const k = await inConsole('A', 'K1', 'k1-hang', process.execPath, ['--import', './scripts/pc-browser.mjs', `${S}/walk.mjs`, 'P', 'hang', '1'], { extra: { WALK_PORT: 'auto', WALK_BROWSERS: 1 } })
    await until(() => /OPEN first-P/.test(read(k.log) || ''), 60000, 500)
    note('K1', 'close: ' + ps1('closewin.ps1', k.wrapper)); await wait(4000)
    census('K1', 'after close'); await status('A', 'K1', 'st-after-close')
    note('K1', `K1 closed at ${new Date().toISOString()} — expiry checked at +14 and +15.5 min`)
  },
  K2: async () => {
    const first = heavy('A', 'K2', 'k2-first', 'trial-A — first', 45, 0, [], { quiet: true })
    await wait(4000)
    const k = await inConsole('B', 'K2', 'k2-waiting', process.execPath, ['scripts/gatelock.mjs', 'exec', 'pcB — waiting', '--', process.execPath, `${S}/tick.mjs`, 'waiting', '10', '0'])
    await wait(5000); note('K2', 'owner before press: ' + (read(owner('K2')) || '').replace(/\r?\n/g, ' / '))
    note('K2', 'press: ' + ps1('ctrlc.ps1', k.child)); await until(() => exitOf(k.log) !== null, 20000, 200)
    note('K2', `waiter exit ${exitOf(k.log)}; START? ${/waiting START/.test(read(k.log))}; log: ${lines(k.log).slice(2).map(l => l.slice(25, 150)).join(' / ')}`)
    note('K2', 'owner after press: ' + (read(owner('K2')) || '').replace(/\r?\n/g, ' / '))
    const f = await first; note('K2', `first: exit ${f.code}; ${f.out.filter(l => /END|released/.test(l)).join(' / ').slice(0, 200)}`)
  },
  K3: () => drainCase('K3', false),
  K4: () => drainCase('K4', true),
  K5: () => k5like('K5'),
  K5bash: () => k5like('K5bash', [], 'c', false, false, 'bash'),
  K6: () => k5like('K6', ['--stubborn']),
  K7: () => k5like('K7', [], 'c', true),
  K7break: () => k5like('K7break', [], 'break'),
  K8: () => k5like('K8', [], 'c', false, true),
  K9: async () => {
    const c = 'K9'
    const k = await inConsole('A', c, 'k9-starting', process.execPath, ['--require', `${S}/pause-registration.cjs`, 'scripts/gatelock.mjs', 'exec', 'trial-A — starting', '--', process.execPath, `${S}/tick.mjs`, 'starting', '25', '0'])
    await until(() => /registration paused/.test(read(k.log) || ''), 20000, 100)
    note(c, 'owner at pause: ' + (read(owner(c)) || '').replace(/\r?\n/g, ' / '))
    const w = watchOwner(c)
    note(c, 'press: ' + ps1('ctrlc.ps1', k.child))
    const b = npm('B', c, 'k9-build', 'run build', { quiet: true })
    await interrupted(c, w, k.log, 'starting')
    const br = await b
    note(c, `build during: exit ${br.code}; ${br.out.filter(l => /WAIT|wait|Cannot/.test(l)).slice(0, 2).join(' / ').slice(0, 200)}`)
  },
  K10: () => realInterrupt('K10', 'npm.cmd test', 60),
  K11: () => realInterrupt('K11', 'npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4', 45),
  K12: async () => {
    const c = 'K12'
    const hold = heavy('B', c, 'k12-hold', 'pcB — hold', 40, 0, [], { quiet: true })
    await wait(4000)
    const k = await inConsole('A', c, 'k12-bare', 'cmd.exe', ['/d', '/c', 'npx.cmd vitest run'])
    const h = await hold
    const relAt = Date.now()
    note(c, `hold ended ${h.code} at ${new Date(relAt).toISOString()}`)
    const st = await until(() => /RUN|vitest|Test Files|✓|❯/.test((read(k.log) || '').split('\n').slice(3).join('\n')), 60000, 500)
    note(c, `bare run log before the hold ended: ${lines(k.log).slice(2, 6).map(l => l.slice(0, 140)).join(' / ')}`)
    await wait(60000)
    census(c, 'before press')
    note(c, 'press: ' + ps1('ctrlc.ps1', k.child))
    await until(() => exitOf(k.log) !== null, 60000, 500)
    await status('A', c, 'st-after-press', true)
    census(c, 'after press'); await wait(10000); census(c, 'after press +10')
    note(c, `bare run exit ${exitOf(k.log)}`)
  },
  K13: async () => {
    const c = 'K13'
    const k = await inConsole('A', c, 'k13-e2e', 'cmd.exe', ['/d', '/c', 'npm.cmd run test:e2e -- e2e/geometry.spec.ts --workers=4'])
    await until(() => /Running \d+ test/.test(read(k.log) || ''), 240000, 500)
    await wait(3000); await status('A', c, 'st-running')
    note(c, 'press: ' + ps1('ctrlc.ps1', k.child)); const pressed = Date.now()
    await until(() => exitOf(k.log) !== null, 60000, 500)
    const back = await until(async () => /browser tests: 0\/8/.test(await status('A', c, 'st-poll')), 60000, 2000)
    note(c, `K13: exit ${exitOf(k.log)}; test places back ${back ? ((Date.now() - pressed) / 1000).toFixed(0) + ' s after the press' : 'NOT within 60 s'}`)
    census(c, 'after K13')
  },
  K14: async () => {
    const c = 'K14'
    const pid = bg('A', c, 'k14-bg', process.execPath, ['scripts/gatelock.mjs', 'exec', 'trial-A — background', '--', process.execPath, `${S}/tick.mjs`, 'bgtick', '60', '0'])
    await until(() => ownerHas(c, /child-pid: \d+/), 20000, 100); await wait(2000)
    const w = watchOwner(c)
    // As a stopped background task: the whole process tree ends at once.
    note(c, 'stop tree: ' + execTree(pid)); await wait(3000); clearInterval(w.timer)
    const last = lastTick(c, 'bgtick')
    note(c, `after the stop: ticks ${Date.now() - last} ms ago; lock folder ${existsSync(`${caseRoot(c)}/checks-lock`) ? 'still there' : 'gone'}`)
    await status('A', c, 'st-after-stop', true)
    const n = await heavy('A', c, 'k14-next', 'trial-A — next', 2, 0, [], { quiet: true })
    note(c, `next exec: exit ${n.code}; ${n.out.filter(l => /broke|waiting|released/.test(l)).map(l => l.slice(0, 160)).join(' / ')}`)
  }
}
import { execFileSync } from 'node:child_process'
function execTree(pid) { try { return execFileSync('taskkill.exe', ['/PID', String(pid), '/T', '/F'], { encoding: 'utf8' }).trim().split('\n').length + ' processes' } catch (e) { return 'failed ' + e.message } }
async function drainCase(c, closeWin) {
  const wk = walk('A', c, c + '-walk', ['D', 'finish', '35'], { WALK_BROWSERS: 1 }, { quiet: true })
  await until(() => /OPEN first-D/.test(wk.out.join('\n')), 60000, 300)
  const k = await inConsole('B', c, c + '-draining', process.execPath, ['scripts/gatelock.mjs', 'exec', 'pcB — draining', '--', process.execPath, `${S}/tick.mjs`, 'draining', '15', '0'])
  await until(() => ownerHas(c, /waiting: drain/), 20000, 200)
  note(c, 'owner at drain: ' + (read(owner(c)) || '').replace(/\r?\n/g, ' / '))
  note(c, closeWin ? 'close: ' + ps1('closewin.ps1', k.wrapper) : 'press: ' + ps1('ctrlc.ps1', k.child))
  await wait(3000)
  note(c, `waiter: exit ${exitOf(k.log)}; started? ${/draining START/.test(read(k.log) || '')}; owner now: ${(read(owner(c)) || 'none').replace(/\r?\n/g, ' / ')}`)
  await status('A', c, 'st-json', true); await status('A', c, 'st-plain')
  const w = await wk; note(c, `walk undisturbed: exit ${w.code}`)
  const w2 = await walk('A', c, c + '-walk2', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
  note(c, `next walk: exit ${w2.code}; ${w2.out.filter(l => /Heavy hold|WAIT|GRANTED/.test(l)).join(' / ').slice(0, 200)}`)
  const b = await npm('A', c, c + '-build', 'run build', { quiet: true })
  note(c, `next build: exit ${b.code}; ${b.out.filter(l => /Heavy hold|WAIT|Cannot/.test(l)).join(' / ').slice(0, 200)}`)
  const n = await heavy('A', c, c + '-next', 'trial-A — next', 3, 0, [], { quiet: true })
  note(c, `next exec: exit ${n.code}; ${n.out.filter(l => /broke|waiting|released/.test(l)).map(l => l.slice(0, 170)).join(' / ')}`)
}
async function realInterrupt(c, cmd, at) {
  census(c, 'before')
  const k = await inConsole('A', c, c + '-run', process.execPath, ['scripts/gatelock.mjs', 'exec', `trial-A — ${c}`, '--', cmd])
  await wait(at * 1000)
  const w = watchOwner(c); w.seen = existsSync(owner(c))
  note(c, 'press: ' + ps1('ctrlc.ps1', k.child))
  await until(() => exitOf(k.log) !== null, 180000, 500)
  await wait(1500); clearInterval(w.timer)
  note(c, `${c}: exit ${exitOf(k.log)}; lock gone at ${w.gone ? new Date(w.gone).toISOString() : 'NOT GONE'}; history ${hist(c)}; log: ${lines(k.log).filter(l => /gatelock|did not stop/.test(l)).map(l => l.slice(25, 170)).join(' / ')}`)
  const left = census(c, 'after +0').filter(p => /vitest|playwright|chrome|vite/i.test(p.CommandLine || p.Name))
  await wait(10000)
  const left10 = census(c, 'after +10').filter(p => /vitest|playwright|chrome|vite/i.test(p.CommandLine || p.Name))
  if (left10.length) note(c, `A6 QUESTION: ${left10.length} test processes alive 10 s after the lock went: ${left10.map(p => p.ProcessId + ' ' + (p.CommandLine || '').slice(0, 80)).join(' ; ')}`)
}
for (const [k, f] of Object.entries(steps)) if (!only || only.includes(k)) { note(k, `=== ${k}`); await f() }
