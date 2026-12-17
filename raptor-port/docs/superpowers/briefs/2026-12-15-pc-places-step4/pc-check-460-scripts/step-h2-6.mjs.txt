// H2–H6: real heavy runs, normal and with the launcher killed (never the tree).
import { node, light, heavy, status, note, census, listeners, wait, lines, caseRoot, kill, until } from './trial.mjs'
import { existsSync } from 'node:fs'
const only = process.argv[2] ? process.argv[2].split(',') : null
const ownerOf = c => lines(`${caseRoot(c)}/checks-lock/owner.txt`)
const childPid = c => { const l = ownerOf(c).filter(x => /^child-pid: \d+/.test(x)).pop(); return l ? Number(l.split(': ')[1]) : null }
const holderPid = c => { const l = ownerOf(c).find(x => /^holder-pid: \d+/.test(x)); return l ? Number(l.split(': ')[1]) : null }
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } }
const lockGone = c => !existsSync(`${caseRoot(c)}/checks-lock`)
const browsers = (c, label) => census(c, label).filter(p => /chrome|headless|vitest|vite|playwright|WebKitWeb/i.test(p.Name + ' ' + (p.CommandLine || '')))

async function one(c, label, cmd, { killAt = null, endCommand = false, waitPicture = null } = {}) {
  census(c, 'before')
  const t0 = Date.now()
  const r = node('A', c, c + '-run', ['scripts/gatelock.mjs', 'exec', `trial-A — ${label}`, '--', cmd], { quiet: true })
  if (killAt === null) {
    await wait(20000); await status('B', c, 'st-20s')
    const res = await r
    note(c, `${label}: exit ${res.code} after ${((Date.now() - t0) / 1000).toFixed(0)} s; ${res.out.filter(l => /gatelock|Test Files|passed|failed|E2E_PORT/.test(l)).map(l => l.slice(0, 150)).slice(0, 5).join(' / ')}`)
  } else {
    if (waitPicture) await until(() => browsers(c, 'waiting for browsers').length > 0, 120000, 3000)
    else await wait(killAt * 1000)
    const launcher = holderPid(c) || r.pid, command = childPid(c)
    note(c, `owner: ${ownerOf(c).join(' / ')}`)
    note(c, `killing launcher ${launcher} only (command ${command} left): ${kill(launcher)}`)
    const res = await r
    note(c, `launcher exit ${res.code}; last: ${res.out.slice(-2).join(' / ').slice(0, 200)}`)
    await status('B', c, 'st-after-kill')
    const lj = light('B', c, c + '-light-after-kill', 3, { quiet: true })
    const lt = Date.now()
    if (endCommand) {
      for (let i = 0; i < 4; i++) { await wait(30000); await status('B', c, `st-+${(i + 1) * 30}s`) }
      note(c, `stopping the registered command ${command} only: ${kill(command)}`)
    }
    const end = await until(() => !alive(command), 15 * 60000, 2000)
    note(c, `registered command ${command} ended at ${new Date().toISOString()} (${end ? 'ended' : 'STILL ALIVE after 15 min'})`)
    const l = await lj
    const start = l.out.find(x => /LIGHT START/.test(x)) || ''
    note(c, `light job: exit ${l.code}, waited ${((Date.now() - lt) / 1000).toFixed(0)} s total; START line ${start.slice(0, 40)}; wait lines: ${l.out.filter(x => /WAIT|wait/.test(x)).slice(0, 1).join('').slice(0, 200)}`)
    await status('B', c, 'st-after-command')
    note(c, `lock folder ${lockGone(c) ? 'gone' : 'still there'}`)
    const rec = await heavy('B', c, c + '-recovery', 'pcB — recovery', 3, 0, [], { quiet: true })
    note(c, `recovery heavy exit ${rec.code}: ${rec.out.filter(x => /broke|START|released|waiting/.test(x)).map(x => x.slice(0, 160)).join(' / ')}`)
    note(c, 'heavy history: ' + lines(`${caseRoot(c)}/heavy-history.jsonl`).map(x => x.slice(0, 120)).join(' / '))
  }
  browsers(c, 'after +0'); await wait(10000); browsers(c, 'after +10'); await wait(20000)
  const left = browsers(c, 'after +30'); listeners(c, 'after')
  if (left.length) note(c, `A6 QUESTION: ${left.length} test or browser processes alive 30 s after the run ended: ${left.map(p => p.ProcessId + ' ' + p.Name).join(', ')}`)
}
const steps = {
  H2: () => one('H2', 'full unit', 'npm.cmd test', { killAt: 60, endCommand: true }),
  H3: () => one('H3', 'browser pair', 'npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4'),
  H4: () => one('H4', 'browser pair', 'npm.cmd run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts --workers=4', { killAt: 0, waitPicture: true }),
  H5: () => one('H5', 'Tracker smoke', 'npm.cmd run smoke:tracker'),
  H6: () => one('H6', 'Tracker smoke', 'npm.cmd run smoke:tracker', { killAt: 0, waitPicture: true })
}
for (const [k, f] of Object.entries(steps)) if (!only || only.includes(k)) { note(k, `=== ${k}`); await f() }
