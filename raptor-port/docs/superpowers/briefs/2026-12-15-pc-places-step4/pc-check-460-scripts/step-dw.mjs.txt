// D1, D2, W1, W3, W4: heavy behind walks, capacity, children.
import { node, light, heavy, walk, npm, status, note, census, wait, lines, caseRoot, kill, until, read, S, bg, run } from './trial.mjs'
import { appendFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
const only = process.argv[2] ? process.argv[2].split(',') : null
const owner = c => `${caseRoot(c)}/checks-lock/owner.txt`
const firstLine = (r, re) => (r.out.find(l => re.test(l)) || '').slice(0, 200)
const ev = c => lines(`${caseRoot(c)}/events.log`)
const tsOf = l => Date.parse(l.slice(0, 24))
const firstTick = (c, prefix) => { const d = `${caseRoot(c)}/ticks`; if (!existsSync(d)) return 0; let m = Infinity
  for (const f of require_dir(d).filter(n => n.startsWith(prefix))) for (const l of lines(`${d}/${f}`)) m = Math.min(m, Number(l)); return m === Infinity ? 0 : m }
import { readdirSync } from 'node:fs'
const require_dir = d => readdirSync(d)

const steps = {
  D1: async () => {
    const c = 'D1'
    mkdirSync(caseRoot(c), { recursive: true })
    appendFileSync(`${caseRoot(c)}/heavy-history.jsonl`, JSON.stringify({ kind: 'pcc-heavy', ms: 60000 }) + '\n' + JSON.stringify({ kind: 'pcc-heavy', ms: 60000 }) + '\n')
    const wk = walk('A', c, 'd1-walk', ['D', 'finish', '60', 'count=2', 'gap=30'], { WALK_BROWSERS: 2 }, { quiet: true })
    await until(() => /OPEN first-D/.test(wk.out.join('\n')), 60000, 200)
    await wait(2000); const lj = light('B', c, 'd1-old-light', 18, { quiet: true })
    await wait(3000); const bd = npm('B', c, 'd1-old-build', 'run build', { quiet: true })
    await wait(5000)
    const hv = node('B', c, 'd1-heavy', ['scripts/gatelock.mjs', 'exec', 'pcB — stand-in heavy', '--kind', 'pcc-heavy', '--', process.execPath, `${S}/tick.mjs`, 'heavy', '60', '0'], { quiet: true })
    await until(() => /waiting: drain/.test(read(owner(c)) || ''), 20000, 200)
    copyFileSync(owner(c), `${caseRoot(c)}/owner-at-drain.txt`)
    note(c, 'owner at drain: ' + read(owner(c)).replace(/\r?\n/g, ' / '))
    const nw = walk('A', c, 'd1-new-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 }, { quiet: true })
    const nb = npm('A', c, 'd1-new-build', 'run build', { quiet: true })
    const nu = npm('A', c, 'd1-new-unit', 'test -- src/engine/keys.test.ts', { quiet: true })
    const t = Date.now()
    for (const [tag, cmd, args] of [['d1-git', 'git', ['rev-parse', 'HEAD']], ['d1-node', process.execPath, ['--version']], ['d1-tsc', 'cmd.exe', ['/d', '/c', 'npx.cmd tsc --noEmit -p tsconfig.app.json']]]) {
      const r = await run('A', c, tag, cmd, args, { quiet: true }); note(c, `${tag}: exit ${r.code} in ${((Date.now() - t) / 1000).toFixed(0)} s (no place needed)`) }
    await status('A', c, 'st-drain')
    const fw = await node('A', c, 'd1-forwalk', ['scripts/gatelock.mjs', 'status', '--for-walk', '1'], { quiet: true }); note(c, 'for-walk: ' + fw.out.join(''))
    await until(() => ev(c).some(l => / heavy START/.test(l)), 180000, 500)
    copyFileSync(owner(c), `${caseRoot(c)}/owner-at-run.txt`)
    await status('A', c, 'st-run')
    const [w, l, b, h] = await Promise.all([wk, lj, bd, hv])
    note(c, `old walk exit ${w.code}; old light ${l.code}; old build ${b.code}; heavy ${h.code}`)
    const e = ev(c)
    const hStart = tsOf(e.find(x => / heavy START/.test(x)))
    const closed = e.filter(x => /d1-walk CLOSED/.test(x)).map(tsOf)
    const opened = e.filter(x => /d1-walk OPEN/.test(x)).map(x => x.slice(11, 23) + ' ' + x.split(' ')[3])
    const lEnd = tsOf(e.find(x => /d1-old-light LIGHT END/.test(x)) || '0')
    note(c, `walk opens: ${opened.join(', ')}; last CLOSED ${new Date(Math.max(...closed)).toISOString().slice(11, 23)}; light END ${new Date(lEnd).toISOString().slice(11, 23)}; heavy START ${new Date(hStart).toISOString().slice(11, 23)} — ${hStart > Math.max(...closed, lEnd) ? 'after both' : 'OVERLAP — FAULT'}`)
    for (const [n, p] of [['new walk', nw], ['new build', nb], ['new unit file', nu]]) { const r = await p; note(c, `${n}: exit ${r.code}; wait line: ${firstLine(r, /WAIT|waiting/)}`) }
    note(c, 'build log end of old build: ' + lines(`${caseRoot(c)}/logs/d1-old-build.txt`).slice(-1).join('').slice(0, 120))
  },
  D1b: async () => {
    const c = 'D1b'
    const wk = walk('A', c, 'd1b-walk', ['D', 'finish', '15'], { WALK_BROWSERS: 1 }, { quiet: true })
    await until(() => /OPEN first-D/.test(wk.out.join('\n')), 60000, 200)
    const lj = light('B', c, 'd1b-light', 40, { quiet: true }); await wait(2000)
    const hv = heavy('B', c, 'd1b-heavy', 'pcB — heavy', 5, 0, [], { quiet: true })
    const [w, l, h] = await Promise.all([wk, lj, hv]); const e = ev(c)
    const hS = tsOf(e.find(x => /d1b-heavy START/.test(x))), lE = tsOf(e.find(x => /LIGHT END/.test(x))), wC = tsOf(e.find(x => /CLOSED/.test(x)))
    note(c, `walk ended first (${new Date(wC).toISOString().slice(11, 19)}), light END ${new Date(lE).toISOString().slice(11, 19)}, heavy START ${new Date(hS).toISOString().slice(11, 19)} — ${hS > lE && hS > wC ? 'after both' : 'OVERLAP — FAULT'}`)
  },
  D2: async () => {
    const c = 'D2'
    const wk = walk('A', c, 'd2-second', ['D', 'second', '12'], { WALK_BROWSERS: null }, { quiet: true })
    await until(() => /OPEN first-D/.test(wk.out.join('\n')), 60000, 200); await wait(4000)
    const hv = heavy('B', c, 'd2-heavy', 'pcB — heavy', 5, 0, [], { quiet: true })
    const w = await wk; const h = await hv
    note(c, `second open: exit ${w.code}; ${firstLine(w, /Retry|WALK_BROWSERS|Error/)}; heavy exit ${h.code}`)
    note(c, 'history: ' + lines(`${caseRoot(c)}/record/history.jsonl`).map(l => l.slice(0, 100)).join(' / '))
    const wr = walk('A', c, 'd2-reuse', ['D', 'reuse', '12'], { WALK_BROWSERS: 1 }, { quiet: true })
    await until(() => /OPEN first-D/.test(wr.out.join('\n')), 60000, 200); await wait(4000)
    const h2 = heavy('B', c, 'd2-heavy2', 'pcB — heavy 2', 5, 0, [], { quiet: true })
    const w2 = await wr; await h2; const e = ev(c)
    const hS = tsOf(e.find(x => /d2-heavy2 START/.test(x))), wEnd = Math.max(...e.filter(x => /d2-reuse CLOSED/.test(x)).map(tsOf))
    note(c, `reuse: exit ${w2.code}; ${firstLine(w2, /Retry|Error/) || 'no refusal'}; heavy2 START ${hS > wEnd ? 'after the walk ended' : 'DURING the walk — FAULT'}`)
  },
  W1: async () => {
    const c = 'W1'
    const a = walk('A', c, 'w1-A5', ['D', 'finish', '90', 'count=5'], { WALK_BROWSERS: 5 }, { quiet: true })
    const b = walk('B', c, 'w1-B5', ['P', 'finish', '90', 'count=5'], { WALK_BROWSERS: 5 }, { quiet: true })
    await wait(10000); await status('A', c, 'st-10')
    await wait(5000)
    const third = walk('A', c, 'w1-A3', ['D', 'finish', '20', 'count=3'], { WALK_BROWSERS: 3 }, { quiet: true })
    await wait(5000); const t = Date.now(); const bd = await npm('B', c, 'w1-build', 'run build', { quiet: true })
    note(c, `build beside: exit ${bd.code} in ${((Date.now() - t) / 1000).toFixed(0)} s; ${firstLine(bd, /WAIT|wait/) || 'no wait'}`)
    await wait(5000); await status('A', c, 'st-30')
    const [ra, rb, r3] = await Promise.all([a, b, third])
    note(c, `A: ${firstLine(ra, /GRANTED/)} exit ${ra.code}; B: ${firstLine(rb, /GRANTED/)} exit ${rb.code}`)
    note(c, `third: exit ${r3.code}; waits: ${r3.out.filter(l => /WAIT/.test(l)).length}; first wait ${firstLine(r3, /WAIT/)}; ${firstLine(r3, /GRANTED/)}`)
    const e = ev(c); const thirdOpen = tsOf(e.find(x => /w1-A3 OPEN/.test(x)) || '0'), firstEnd = Math.min(...e.filter(x => /w1-A5 CLOSED|w1-B5 CLOSED/.test(x)).map(tsOf))
    note(c, `third opened ${thirdOpen >= firstEnd ? 'after a 5-group ended' : 'EARLY — FAULT'}; pictures: ${e.filter(x => /PICTURE/.test(x) && /errors=\[\]/.test(x)).length} clean`)
    await status('A', c, 'st-after')
  },
  W3: async () => {
    const c = 'W3'
    const big = walk('A', c, 'w3-12', ['D', 'finish', '45'], { WALK_BROWSERS: 12 }, { quiet: true })
    await until(() => /GRANTED/.test(big.out.join('\n')), 60000, 200); await wait(3000); await status('A', c, 'st-12')
    const small = walk('B', c, 'w3-small', ['P', 'finish', '5'], { WALK_BROWSERS: 1 }, { quiet: true })
    const direct = walk('B', c, 'w3-direct', ['D', 'finish', '3', 'mode=direct'], { WALK_BROWSERS: 1 }, { quiet: true })
    let t = Date.now(); const bd = await npm('B', c, 'w3-build', 'run build', { quiet: true }); note(c, `build beside 12: exit ${bd.code} in ${((Date.now() - t) / 1000).toFixed(0)} s`)
    t = Date.now(); const uf = await npm('B', c, 'w3-unit', 'test -- src/engine/keys.test.ts', { quiet: true }); note(c, `unit file beside 12: exit ${uf.code} in ${((Date.now() - t) / 1000).toFixed(0)} s`)
    const [rb, rs, rd] = await Promise.all([big, small, direct])
    note(c, `small walk: ${firstLine(rs, /WAIT/)} then exit ${rs.code}; direct: ${firstLine(rd, /WAIT/)} then exit ${rd.code}`)
    for (const n of ['13', '0']) { const r = await walk('A', c, 'w3-peak' + n, ['D', 'finish', '2'], { WALK_BROWSERS: n }, { quiet: true }); note(c, `peak ${n}: exit ${r.code}; ${firstLine(r, /WALK_BROWSERS|Error/)}; launched? ${/OPEN/.test(r.out.join(''))}`) }
    const lw = walk('A', 'W3c', 'w3c-walk', ['D', 'finish', '100'], { WALK_BROWSERS: 1 }, { quiet: true })
    await until(() => /OPEN/.test(lw.out.join('\n')), 60000, 200)
    const ls = [75, 80, 85, 90].map((s, i) => light('B', 'W3c', 'w3c-light' + i, s, { quiet: true }))
    await wait(70000)
    const fifth = npm('B', 'W3c', 'w3c-fifth', 'test -- src/engine/keys.test.ts', { quiet: true })
    const f = await fifth; await Promise.all([lw, ...ls])
    note('W3c', `fifth (real unit file): exit ${f.code}; waits ${f.out.filter(l => /WAIT/.test(l)).length}; ${firstLine(f, /WAIT/)}`)
  },
  W4: async () => {
    for (const [v, child, extra] of [['a', 'finish', ''], ['b', 'throw', ''], ['c', 'hang', ''], ['d', 'finish', 'childnopeak=1']]) {
      const c = 'W4' + v
      const args = ['D', 'child', '12', 'child=' + child, 'childsecs=' + (child === 'hang' ? '1' : '6'), ...(extra ? [extra] : [])]
      const p = walk('A', c, 'w4' + v, args, { WALK_BROWSERS: 2 }, { quiet: true })
      await until(() => /OPEN first-D/.test(p.out.join('\n')), 60000, 200); await wait(4000)
      const hpid = bg('B', c, 'w4' + v + '-heavy', process.execPath, ['scripts/gatelock.mjs', 'exec', 'pcB — heavy', '--', process.execPath, `${S}/tick.mjs`, 'heavy', '3', '0'])
      if (child === 'hang') {
        await until(() => /w4c-child OPEN/.test(p.out.join('\n')), 60000, 200)
        const cp = Number((p.out.join('\n').match(/CHILD (\d+)/) || [])[1])
        await status('A', c, 'st-child-open'); note(c, `killing child driver ${cp}: ${kill(cp)}`)
      }
      const r = await p
      note(c, `W4${v} child=${child}${extra ? ' ' + extra : ''}: parent exit ${r.code}; ${r.out.filter(l => /GRANTED|Retry|Cannot confirm|CHILD EXIT|Refused|Error:/.test(l)).map(l => l.slice(0, 140)).join(' / ')}`)
      note(c, `history: ${lines(`${caseRoot(c)}/record/history.jsonl`).map(l => /"passed":true/.test(l) ? 'PASS' : 'fail').join(',') || 'none'}`)
      await status('A', c, 'st-after')
    }
  }
}
for (const [k, f] of Object.entries(steps)) if (!only || only.includes(k)) { note(k, `=== ${k}`); await f() }
