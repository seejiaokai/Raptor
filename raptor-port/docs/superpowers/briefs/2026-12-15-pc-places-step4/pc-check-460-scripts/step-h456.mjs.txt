// H4', H5', H6': launcher started detached so waiters can be tested while an orphaned run lives.
import { node, light, heavy, status, note, census, listeners, wait, lines, caseRoot, kill, until, bg, read } from './trial.mjs'
import { existsSync } from 'node:fs'
const only = process.argv[2] ? process.argv[2].split(',') : null
const START = Date.parse('2026-12-17T00:55:00Z')
const fresh = (c, label) => census(c, label).filter(p => /chrome|headless_shell|vitest|playwright|vite/i.test(p.Name + ' ' + (p.CommandLine || '')) && !/WebKitNetworkProcess/.test(p.Name))
const browsersUp = c => census(c, 'poll').some(p => /chrome|headless_shell/i.test(p.Name))
const owner = c => lines(`${caseRoot(c)}/checks-lock/owner.txt`)
const pidOf = (c, k) => { const l = owner(c).filter(x => new RegExp(`^${k}: \\d+`).test(x)).pop(); return l ? Number(l.split(': ')[1]) : null }
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } }
async function normal(c, label, cmd) {
  const t = Date.now()
  const r = await node('A', c, c + '-run', ['scripts/gatelock.mjs', 'exec', `trial-A — ${label}`, '--', cmd], { quiet: true })
  note(c, `${label}: exit ${r.code} after ${((Date.now() - t) / 1000).toFixed(0)} s; ${r.out.filter(l => /gatelock|passed|failed|checks/.test(l)).map(l => l.slice(0, 130)).slice(-4).join(' / ')}`)
  await wait(10000); const left = fresh(c, 'after +10'); listeners(c, 'after')
  note(c, left.length ? `A6 QUESTION: ${left.length} left 10 s after: ${left.map(p => p.ProcessId + ' ' + p.Name).join(', ')}` : 'nothing of the run left 10 s after')
}
async function killed(c, label, cmd) {
  const launcher = bg('A', c, c + '-launcher', process.execPath, ['scripts/gatelock.mjs', 'exec', `trial-A — ${label}`, '--', cmd])
  await until(() => browsersUp(c), 300000, 3000)
  const command = pidOf(c, 'child-pid')
  note(c, `browsers up; owner: ${owner(c).join(' / ')}`)
  note(c, `killing launcher ${launcher} only: ${kill(launcher)}`)
  await wait(2000); await status('B', c, 'st-after-kill', true)
  const lt = Date.now()
  const lj = light('B', c, c + '-light', 3, { quiet: true })
  const ended = await until(() => !alive(command), 15 * 60000, 1000)
  const endAt = Date.now()
  const descendants = fresh(c, 'at command end')
  const l = await lj
  const ls = l.out.find(x => /LIGHT START/.test(x)); const lsAt = ls ? Date.parse(ls.slice(0, 24)) : 0
  note(c, `registered command ${command} ${ended ? 'ended' : 'STILL ALIVE'} ${((endAt - lt) / 1000).toFixed(0)} s after the kill; light job START ${lsAt ? ((lsAt - lt) / 1000).toFixed(0) + ' s after asking' : 'never'} — ${lsAt && lsAt < endAt - 1500 ? 'BEFORE the command ended' : 'after the command ended'}; its wait line: ${(l.out.find(x => /WAIT/.test(x)) || 'none').slice(0, 160)}`)
  if (descendants.length) note(c, `A6 QUESTION: at the command's end ${descendants.length} of its processes still ran: ${descendants.map(p => p.Name).join(', ')}`)
  await status('B', c, 'st-after-command')
  const rec = await heavy('B', c, c + '-recovery', 'pcB — recovery', 3, 0, [], { quiet: true })
  note(c, `recovery heavy exit ${rec.code}: ${rec.out.filter(x => /broke|START|released|waiting/.test(x)).map(x => x.slice(0, 140)).join(' / ')}; heavy history lines for the killed run: ${lines(`${caseRoot(c)}/heavy-history.jsonl`).filter(x => !/recovery/.test(x)).length}`)
  const tail = lines(`${caseRoot(c)}/logs/${c}-launcher.txt`).slice(-2).map(x => x.slice(0, 120)).join(' / ')
  note(c, `launcher log tail: ${tail}`)
  await wait(10000); const left = fresh(c, 'after +10')
  note(c, left.length ? `A6 QUESTION: ${left.length} left 10 s after the recovery: ${left.map(p => p.ProcessId + ' ' + p.Name).join(', ')}` : 'nothing of the run left after')
}
const steps = {
  H5: () => normal('H5r', 'Tracker smoke', 'npm.cmd run smoke:tracker'),
  H4: () => killed('H4r', 'browser pair', 'npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4'),
  H6: () => killed('H6r', 'Tracker smoke', 'npm.cmd run smoke:tracker')
}
for (const [k, f] of Object.entries(steps)) if (!only || only.includes(k)) { note(k, `=== ${k}`); await f() }
