// L1, L2, O1, F1: hand hold, sequences, the older checkout, broken records.
import { node, light, heavy, walk, npm, status, note, census, wait, lines, caseRoot, kill, until, read, S, bg, run, env, COPY } from './trial.mjs'
import { mkdirSync, writeFileSync, existsSync, readdirSync, openSync, closeSync, copyFileSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
const only = process.argv[2] ? process.argv[2].split(',') : null
const say = r => r.out.map(l => l.slice(0, 170)).slice(0, 3).join(' / ')
const gl = (copy, c, tag, args, extra = {}) => node(copy, c, tag, ['scripts/gatelock.mjs', ...args], { quiet: true, extra })
const ev = c => lines(`${caseRoot(c)}/events.log`)
const tsOf = l => Date.parse(l.slice(0, 24))
const steps = {
  L1: async () => {
    const c = 'L1'
    let r = await gl('A', c, 'l1-take', ['take', 'trial-A — hand'])
    note(c, `(a) take: exit ${r.code}; ${say(r)}; lock folder ${existsSync(caseRoot(c) + '/checks-lock') ? 'EXISTS' : 'none'}; taking files ${(existsSync(caseRoot(c)) ? readdirSync(caseRoot(c)) : []).filter(n => /taking/.test(n)).length}`)
    await status('A', c, 'st-a')
    r = await gl('A', c, 'l1-release', ['release']); note(c, `(b) release: exit ${r.code}; ${say(r)}`)
    r = await gl('A', c, 'l1-beat', ['beat']); note(c, `(b) beat: exit ${r.code}; ${say(r)}`)
    const merge = { RAPTOR_GATE_LOCK: caseRoot(c) + '/.raptor-merge-lock' }
    for (const v of ['take', 'beat', 'status', 'release', 'status']) {
      r = await gl('A', c, 'l1-merge-' + v, v === 'take' ? ['take', 'trial-A — merge'] : [v], merge); note(c, `(c) merge lock ${v}: exit ${r.code}; ${say(r)}`)
      if (v === 'beat') {
        const w = await walk('B', c, 'l1-walk-during-merge', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
        const b = await npm('B', c, 'l1-build-during-merge', 'run build', { quiet: true })
        note(c, `(c) walk exit ${w.code} and build exit ${b.code} untouched while the merge lock is held`)
      }
    }
    const h = heavy('B', c, 'l1-standin', 'pcB — stand-in', 30, 0, [], { quiet: true })
    await until(() => /holder-pid: \d+/.test(read(caseRoot(c) + '/checks-lock/owner.txt') || ''), 20000, 200)
    const holder = (read(caseRoot(c) + '/checks-lock/owner.txt').match(/holder-pid: (\d+)/) || [])[1]
    let t = Date.now(); r = await npm('A', c, 'l1-build-real-holder', 'run build', { quiet: true, extra: { RAPTOR_GATE_HOLDER: holder } })
    note(c, `(d) build with RAPTOR_GATE_HOLDER=${holder} (the real number): exit ${r.code} in ${((Date.now() - t) / 1000).toFixed(0)} s; ${r.out.filter(l => /WAIT|wait/.test(l)).slice(0, 1).join('')}`)
    t = Date.now(); r = await npm('A', c, 'l1-build-holder-1', 'run build', { quiet: true, extra: { RAPTOR_GATE_HOLDER: '1' } })
    note(c, `(d) build with RAPTOR_GATE_HOLDER=1: exit ${r.code} in ${((Date.now() - t) / 1000).toFixed(0)} s; ${r.out.filter(l => /WAIT|wait/.test(l)).slice(0, 1).join('').slice(0, 160)}`)
    await h
  },
  L2: async () => {
    const c = 'L2'
    const tick = `"${process.execPath}" "${S}/tick.mjs"`
    const two = gl('B', c, 'l2-two', ['exec', 'pcB — two checks', '--', `${tick} a 30 0 && ${tick} b 30 0`])
    await until(() => ev(c).some(l => / a START/.test(l)), 20000, 200)
    await wait(5000); const w = walk('A', c, 'l2-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    await wait(5000); const u = npm('A', c, 'l2-unit', 'test -- src/engine/keys.test.ts', { quiet: true })
    await wait(2000); const h2 = heavy('A', c, 'l2-second', 'trial-A — second', 3, 0, [], { quiet: true })
    // the gap between a and b: a build every half second from +27 to +33 s
    await until(() => ev(c).some(l => / a END/.test(l)), 40000, 50)
    const gapBuilds = []; for (let i = 0; i < 6; i++) { gapBuilds.push(npm('A', c, 'l2-gap-build' + i, 'run build', { quiet: true })); await wait(500) }
    const r = await two; note(c, `(1) two checks: exit ${r.code}; ${r.out.filter(l => /gatelock/.test(l)).join(' / ')}`)
    const e = ev(c); const bEnd = tsOf(e.find(l => / b END/.test(l)))
    const ws = await w, us = await u, hs = await h2, gb = await Promise.all(gapBuilds)
    const wOpen = tsOf(e.find(l => /l2-walk OPEN/.test(l)) || '0'), h2S = tsOf(e.find(l => /l2-second START/.test(l)) || '0')
    note(c, `(2) walk OPEN ${wOpen > bEnd ? 'after b' : 'BEFORE b ENDED — FAULT'}; second heavy START ${h2S > bEnd ? 'after b' : 'BEFORE b ENDED — FAULT'}; its wait line: ${hs.out.find(l => /waiting/.test(l))?.slice(0, 150)}; walk wait: ${ws.out.find(l => /WAIT/.test(l))?.slice(0, 150)}; unit wait: ${!!us.out.find(l => /WAIT/.test(l))}`)
    const gbEnds = gb.map((g, i) => lines(`${caseRoot(c)}/logs/l2-gap-build${i}.txt`).find(l => /built in|✓ built/.test(l))).filter(Boolean)
    note(c, `(2) gap builds: exits ${gb.map(g => g.code).join(',')}; any built before b ended? ${gbEnds.some(l => Date.parse(l.slice(0, 24)) < bEnd) ? 'YES — FAULT' : 'no'}`)
    const f = await gl('B', c, 'l2-fail', ['exec', 'pcB — fail chain', '--', `${tick} failed 8 7 && ${tick} mustnotrun 12 0`])
    note(c, `(3) failed chain: exit ${f.code}; ${f.out.filter(l => /gatelock|mustnotrun/.test(l)).join(' / ')}; history lines ${lines(caseRoot(c) + '/heavy-history.jsonl').length}`)
    const real = await gl('B', c, 'l2-real', ['exec', 'pcB — real pair', '--', 'npm.cmd test -- src/engine/keys.test.ts src/engine/schema.test.ts && npm.cmd run build'])
    note(c, `(4) real pair: exit ${real.code}; ${real.out.filter(l => /gatelock|WAIT|Test Files|built in/.test(l)).map(l => l.slice(0, 120)).join(' / ')}`)
  },
  O1: async () => {
    const c = 'O1'
    let r = await gl('C', c, 'o1-old-take', ['take', 'main — old hand hold'])
    note(c, `(1) old take: exit ${r.code}; ${say(r)}`)
    copyFileSync(caseRoot(c) + '/checks-lock/owner.txt', caseRoot(c) + '/old-owner.txt')
    note(c, 'old owner: ' + read(caseRoot(c) + '/old-owner.txt').replace(/\r?\n/g, ' / '))
    const w = walk('A', c, 'o1-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    const u = npm('A', c, 'o1-unit', 'test -- src/engine/keys.test.ts', { quiet: true })
    const ins = npm('A', c, 'o1-install', 'run pc -- install --dry-run --ignore-scripts --no-audit --no-fund', { quiet: true })
    const bd = npm('A', c, 'o1-build', 'run build', { quiet: true })
    const hx = heavy('B', c, 'o1-new-exec', 'pcB — new exec', 3, 0, [], { quiet: true })
    for (const s of [1, 3, 6]) { await wait(s === 1 ? 1000 : s === 3 ? 2000 : 3000); await status('A', c, 'st-' + s) }
    const b = await bd; note(c, `(1) build: exit ${b.code}; ${b.out.filter(l => /Cannot confirm|WAIT/.test(l)).join(' / ').slice(0, 200)}`)
    await wait(110000)
    note(c, `(1) at 2 min: walk ${w.out.filter(l => /WAIT/.test(l)).length} wait lines (${w.out.find(l => /WAIT/.test(l))?.slice(0, 120)}), unit ${u.out.filter(l => /WAIT/.test(l)).length}, install ${ins.out.filter(l => /WAIT/.test(l)).length}; any unreadable-owner abort? ${[w, u, ins].some(p => p.out.some(l => /unreadable/.test(l)))}`)
    r = await gl('A', c, 'o1-new-release', ['release']); note(c, `(2) new release of old hold: exit ${r.code}; ${say(r)}`)
    r = await gl('C', c, 'o1-old-beat', ['beat']); note(c, `(3) old beat: exit ${r.code}; ${say(r)}`)
    r = await gl('C', c, 'o1-old-release', ['release']); note(c, `(3) old release: exit ${r.code}; ${say(r)}`)
    const all = await Promise.all([w, u, ins, hx]); note(c, `(3) waiters went: ${all.map(x => x.code).join(',')}`)
    const oe = gl('C', c, 'o1-old-exec', ['exec', 'main — old exec', '--', process.execPath, `${S}/tick.mjs`, 'oldexec', '25', '0'])
    await until(() => ev(c).some(l => / oldexec START/.test(l)), 20000, 200)
    const w4 = walk('A', c, 'o1-walk4', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    const b4 = npm('A', c, 'o1-build4', 'run build', { quiet: true })
    const u4 = npm('A', c, 'o1-unit4', 'test -- src/engine/keys.test.ts', { quiet: true })
    await oe; const e = ev(c); const oEnd = tsOf(e.find(l => / oldexec END/.test(l)))
    const [a4, bb4, c4] = await Promise.all([w4, b4, u4])
    const wOpen = tsOf(e.find(l => /o1-walk4 OPEN/.test(l)) || '0')
    note(c, `(4) under the old exec: walk OPEN ${wOpen > oEnd ? 'after it' : 'DURING — FAULT'}; build waited? ${bb4.out.some(l => /WAIT/.test(l))}; unit waited? ${c4.out.some(l => /WAIT/.test(l))}`)
    const w5 = walk('A', c, 'o1-walk5', ['D', 'finish', '35'], { WALK_BROWSERS: 1 }, { quiet: true })
    await until(() => /OPEN/.test(w5.out.join('\n')), 60000, 200)
    const oh = await gl('C', c, 'o1-old-heavy', ['exec', 'main — old heavy', '--', process.execPath, `${S}/tick.mjs`, 'oldheavy', '10', '0'])
    const r5 = await w5; const e5 = ev(c)
    note(c, `(5) old heavy beside the walk: heavy START ${e5.find(l => / oldheavy START/.test(l))?.slice(11, 19)}; walk exit ${r5.code} (accepted overlap, D4020)`)
    await status('A', c, 'st-5')
    const ob = npm('C', c, 'o1-old-build', 'run build', { quiet: true }); await wait(1500)
    await status('A', c, 'st-6')
    const nh = await heavy('B', c, 'o1-new-heavy', 'pcB — new heavy', 2, 0, [], { quiet: true }); const obr = await ob
    note(c, `(6) old build exit ${obr.code}; new heavy: ${nh.out.find(l => /Waiting|waiting/.test(l))?.slice(0, 120) || 'no wait'}`)
  },
  F1: async () => {
    // (a) the record path is a file
    let c = 'F1a'; mkdirSync(caseRoot(c), { recursive: true }); writeFileSync(caseRoot(c) + '/record', 'not a folder')
    await fcase(c)
    // (b) a malformed places.json
    c = 'F1b'; mkdirSync(caseRoot(c) + '/record', { recursive: true }); writeFileSync(caseRoot(c) + '/record/places.json', '{"tickets": [ broken')
    await fcase(c)
    // (c) a lock folder with no owner.txt, older than 10 s
    c = 'F1c'; mkdirSync(caseRoot(c) + '/checks-lock', { recursive: true }); await wait(11000)
    for (const [tag, p] of [['build', () => npm('A', c, 'f1c-build', 'run build', { quiet: true })], ['walk', () => walk('A', c, 'f1c-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })], ['unit', () => npm('A', c, 'f1c-unit', 'test -- src/engine/keys.test.ts', { quiet: true })], ['install', () => npm('A', c, 'f1c-install', 'run pc -- install --dry-run --ignore-scripts --no-audit --no-fund', { quiet: true })]]) {
      const t = Date.now(); const r = await p(); note(c, `(c) ${tag}: exit ${r.code} in ${((Date.now() - t) / 1000).toFixed(1)} s; ${r.out.filter(l => /Cannot|owner|WAIT|warn/i.test(l)).slice(0, 2).map(l => l.slice(0, 150)).join(' / ')}`) }
    let r = await gl('A', c, 'f1c-release', ['release']); note(c, `(c) release: exit ${r.code}; ${say(r)}; folder ${existsSync(caseRoot(c) + '/checks-lock') ? 'still there' : 'gone'}`)
    // (d) a live "starting" — launcher killed during the paused registration
    c = 'F1d'
    const pl = node('A', c, 'f1d-starting', ['--require', `${S}/pause-registration.cjs`, 'scripts/gatelock.mjs', 'exec', 'trial-A — starting', '--', process.execPath, `${S}/tick.mjs`, 'starting', '25', '0'], { quiet: true })
    await until(() => pl.out.some(l => /registration paused/.test(l)), 20000, 100)
    note(c, `killing launcher ${pl.pid} at the pause: ${kill(pl.pid)}`); await pl
    note(c, 'owner: ' + (read(caseRoot(c) + '/checks-lock/owner.txt') || '').replace(/\r?\n/g, ' / '))
    await status('B', c, 'st-d')
    const db = npm('B', c, 'f1d-build', 'run build', { quiet: true })
    r = await gl('A', c, 'f1d-release', ['release']); note(c, `(d) release: exit ${r.code}; ${say(r)}`)
    r = await gl('A', c, 'f1d-force-early', ['release', '--force']); note(c, `(d) release --force within 3 min: exit ${r.code}; ${say(r)}`)
    await wait(35000); note(c, `(d) build after the timer would have ended: ${db.out.filter(l => /WAIT/.test(l)).length} wait lines so far, still running? ${db.proc.exitCode === null}`)
    note(c, '(d) waiting 3 min for the forced release')
    await wait(150000)
    r = await gl('A', c, 'f1d-force-late', ['release', '--force']); note(c, `(d) release --force after 3 min: exit ${r.code}; ${say(r)}`)
    const dbr = await db; note(c, `(d) build: exit ${dbr.code} after the forced release`)
    // (e) dead holder-pid and dead numeric child-pid
    c = 'F1e'; mkdirSync(caseRoot(c) + '/checks-lock', { recursive: true })
    writeFileSync(caseRoot(c) + '/checks-lock/owner.txt', `pcB — dead\nstarted: ${new Date().toISOString()}\nsession: trial-B\nkind: x\nholder-pid: 999991\nchild-pid: starting\nchild-pid: 999992\n`)
    let w = await walk('A', c, 'f1e-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    note(c, `(e) walk: exit ${w.code}; ${w.out.filter(l => /Heavy hold|WAIT/.test(l)).join(' / ').slice(0, 160)}`)
    r = await heavy('A', c, 'f1e-exec', 'trial-A — next', 2, 0, [], { quiet: true }); note(c, `(e) exec: exit ${r.code}; ${r.out.filter(l => /broke|waiting/.test(l)).join(' / ').slice(0, 200)}`)
    // (f) owner.txt held open without sharing for 10 s; a folder inside the lock as a terminal's current folder
    c = 'F1f'
    const hold = heavy('B', c, 'f1f-holder', 'pcB — holder', 40, 0, [], { quiet: true })
    await until(() => existsSync(caseRoot(c) + '/checks-lock/owner.txt') && /child-pid: \d+/.test(read(caseRoot(c) + '/checks-lock/owner.txt')), 20000, 200)
    const locker = spawn('powershell.exe', ['-NoProfile', '-Command', `$f=[IO.File]::Open('${caseRoot(c)}/checks-lock/owner.txt','Open','Read','None'); Start-Sleep 10; $f.Close()`], { stdio: 'ignore' })
    await wait(500)
    const fb = npm('A', c, 'f1f-build', 'run build', { quiet: true }), fu = npm('A', c, 'f1f-unit', 'test -- src/engine/keys.test.ts', { quiet: true }), fw = walk('A', c, 'f1f-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    await new Promise(res => locker.on('close', res))
    // a terminal sitting inside the lock folder while the holder ends
    mkdirSync(caseRoot(c) + '/checks-lock/sub', { recursive: true })
    const sitter = spawn('cmd.exe', ['/d', '/k'], { cwd: caseRoot(c) + '/checks-lock/sub', stdio: ['pipe', 'ignore', 'ignore'] })
    const hr = await hold
    note(c, `(f) holder ended: exit ${hr.code}; ${hr.out.filter(l => /gatelock/.test(l)).join(' / ')}`)
    note(c, `(f) lock folder ${existsSync(caseRoot(c) + '/checks-lock') ? 'still there' : 'gone'}; owner ${existsSync(caseRoot(c) + '/checks-lock/owner.txt') ? 'present' : 'absent'}; leftovers: ${readdirSync(caseRoot(c)).filter(n => /checks-lock/.test(n)).join(', ')}`)
    r = await gl('A', c, 'f1f-plain-release', ['release']); note(c, `(f) plain release with the terminal inside: exit ${r.code}; ${say(r)}`)
    sitter.kill(); await wait(1000)
    for (const [n, p] of [['build', fb], ['unit', fu], ['walk', fw]]) { const x = await p; note(c, `(f) ${n} during the locked owner file: exit ${x.code}; ${x.out.filter(l => /WAIT|Cannot|wait/.test(l)).slice(0, 1).join('').slice(0, 150)}`) }
    r = await heavy('A', c, 'f1f-next', 'trial-A — next', 2, 0, [], { quiet: true }); note(c, `(f) next exec: exit ${r.code}; ${r.out.filter(l => /broke|waiting/.test(l)).join(' / ').slice(0, 200)}`)
  }
}
async function fcase(c) {
  await status('A', c, 'st-' + c)
  const b = await npm('A', c, c + '-build', 'run build', { quiet: true }); note(c, `build: exit ${b.code}; ${b.out.filter(l => /Cannot|uncounted|warn/i.test(l)).slice(0, 1).join('').slice(0, 160)}`)
  const h = await heavy('A', c, c + '-heavy', 'trial-A — heavy', 3, 0, [], { quiet: true }); note(c, `heavy: exit ${h.code}; ${h.out.slice(0, 2).join(' / ').slice(0, 200)}; lock left? ${existsSync(caseRoot(c) + '/checks-lock')}`)
  const t = Date.now(); const w = await walk('A', c, c + '-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true }); note(c, `walk: exit ${w.code} in ${((Date.now() - t) / 1000).toFixed(0)} s; ${w.out.filter(l => /uncounted|Cannot|GRANTED/.test(l)).slice(0, 2).join(' / ').slice(0, 200)}`)
}
for (const [k, f] of Object.entries(steps)) if (!only || only.includes(k)) { note(k, `=== ${k}`); await f() }
