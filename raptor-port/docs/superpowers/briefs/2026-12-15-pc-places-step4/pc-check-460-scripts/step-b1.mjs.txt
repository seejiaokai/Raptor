import { node, walk, status, note, census, listeners, kill, wait, bg, S, COPY, until, run } from './trial.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const c = 'B1'
const portOf = async (copy, who) => (await node(copy, c, 'port-' + who.replace(/\W+/g, '-'), ['scripts/gatelock.mjs', 'port', '--who', who], { quiet: true })).out.join('').trim()
const release = async (copy, p, tag, force = false) => {
  const r = await node(copy, c, tag, ['scripts/gatelock.mjs', 'port', '--release', p, ...(force ? ['--force'] : [])], { quiet: true })
  note(c, `${tag}: exit ${r.code} — ${r.out.join(' ')}`); return r
}
const serve = (copy, p, tag) => bg(copy, c, tag, 'cmd.exe', ['/d', '/s', '/c', `npx.cmd vite preview --port ${p} --strictPort`])
const listening = p => { try { return execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-NetTCPConnection -State Listen -LocalPort ${p} -ErrorAction SilentlyContinue | Measure-Object).Count`], { encoding: 'utf8' }).trim() !== '0' } catch { return false } }
const stopServe = p => { try { execFileSync('powershell.exe', ['-NoProfile', '-Command', `Get-NetTCPConnection -State Listen -LocalPort ${p} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`]) } catch {} }
const show = (r, re = /GRANTED|WAIT|reservation|Refused|Error|refused|uncounted|OPEN|SETPORT/) => r.out.filter(l => re.test(l)).map(l => l.slice(0, 170)).slice(0, 6).join(' / ')

const p = await portOf('A', 'trial-A — saved preview')
note(c, 'reserved ' + p); serve('A', p, 'preview-p')
await until(() => listening(p), 30000, 500); listeners(c, 'served p')

// (1a) direct first, WALK_PORT set from the start, then the starter; release mid-walk
let w = walk('A', c, 'b1-1a', ['D', 'finish', '30', 'mode=direct', 'starter=1'], { WALK_PORT: p, HP_URL: 'http://localhost:' + p, WALK_BROWSERS: 2 }, { quiet: true })
await wait(12000); await status('A', c, 'st-1a-mid')
await release('A', p, '(1a) mid-walk release')
let r = await w; note(c, `(1a) walk exit ${r.code}; ${show(r)}`)

// (1b) direct first with WALK_PORT unset, set just before the starter (the adoption route)
w = walk('A', c, 'b1-1b', ['D', 'finish', '30', 'mode=direct', 'starter=1', 'setport=' + p], { WALK_PORT: null, HP_URL: null, WALK_BROWSERS: 2 }, { quiet: true })
await wait(14000); await status('A', c, 'st-1b-mid')
await release('A', p, '(1b) mid-walk release')
r = await w; note(c, `(1b) walk exit ${r.code}; ${show(r)}`)

// (3) another session: the starter, then a direct launch, on A's reservation
r = await walk('B', c, 'b1-3-starter', ['D', 'finish', '2'], { WALK_PORT: p, HP_URL: 'http://localhost:' + p, WALK_BROWSERS: 1 }, { quiet: true })
note(c, `(3) B starter on A's ${p}: exit ${r.code}; ${show(r)}`)
r = await walk('B', c, 'b1-3-direct', ['D', 'finish', '2', 'mode=direct'], { WALK_PORT: p, HP_URL: 'http://localhost:' + p, WALK_BROWSERS: 1 }, { quiet: true })
note(c, `(3) B direct on A's ${p}: exit ${r.code}; ${show(r)}`)
// (4) mismatch
r = await walk('A', c, 'b1-4-mismatch', ['D', 'finish', '2'], { WALK_PORT: p, HP_URL: 'http://localhost:4649', WALK_BROWSERS: 1 }, { quiet: true })
note(c, `(4) mismatch: exit ${r.code}; ${show(r, /HP_URL|Error/)}`)
// (5) a direct launch on an unreserved number in the range, then outside the range
r = await walk('A', c, 'b1-5-unreserved', ['D', 'finish', '2', 'mode=direct'], { WALK_PORT: 4648, WALK_BROWSERS: 1 }, { quiet: true })
note(c, `(5) direct on unreserved 4648: exit ${r.code}; ${show(r)}`)
r = await walk('A', c, 'b1-5-outside', ['D', 'finish', '2', 'mode=direct'], { WALK_PORT: 5173, WALK_BROWSERS: 1 }, { quiet: true })
note(c, `(5) direct on 5173: exit ${r.code}; ${show(r)}`)
await status('A', c, 'st-after-5')
// (2) release after the walks with the preview still serving, then stop it
await release('A', p, '(2) release after the walks, preview serving')
stopServe(p); await status('A', c, 'st-after-2')

// (6) the old direct script on a fresh reservation, alone and from an asynchronous parent
const q6 = await portOf('A', 'trial-A — sn-cover'); serve('A', q6, 'preview-6'); await until(() => listening(q6), 30000, 500)
const e6 = { WALK_PORT: q6, HP_URL: 'http://localhost:' + q6, WALK_BROWSERS: 1, SN_ONLY: 'desk-1440' }
r = await node('A', c, 'b1-6-sncover', ['--import', './scripts/pc-browser.mjs', 'scripts/handpass/sn-cover.mjs'], { extra: e6, quiet: true })
note(c, `(6) sn-cover exit ${r.code}; ${show(r, /GRANTED|WAIT|uncounted|Error|refused|reservation/)}`)
r = await node('A', c, 'b1-6-parent', ['--import', './scripts/pc-browser.mjs', '-e',
  "const {spawn}=require('node:child_process');const c=spawn(process.execPath,['scripts/handpass/sn-cover.mjs'],{stdio:'inherit'});c.on('exit',x=>process.exit(x))"], { extra: e6, quiet: true })
note(c, `(6) sn-cover from an async parent exit ${r.code}; ${show(r, /GRANTED|WAIT|uncounted|Error|refused|reservation/)}`)
const served = await (await fetch('http://localhost:' + q6 + '/')).text()
const mine = readFileSync(COPY.A + '/dist/index.html', 'utf8')
const js = s => (s.match(/assets\/[^"']+\.js/g) || []).join(',')
note(c, `(6) served bundle ${js(served) === js(mine) ? 'MATCHES' : 'DIFFERS FROM'} A's build (${js(served).slice(0, 60)})`)
note(c, '(6) history: ' + readFileSync(`D:/raptor-work/460/pc/run/${c}/record/history.jsonl`, 'utf8').trim().split('\n').slice(-2).map(l => l.slice(0, 160)).join(' / '))
stopServe(q6); await release('A', q6, '(6) release')

// (7) FB2: a walk on a fresh reservation, driver killed; the release refused while the booking lives
const q = await portOf('A', 'trial-A — fb2'); serve('A', q, 'preview-7'); await until(() => listening(q), 30000, 500)
w = walk('A', c, 'b1-7-killed', ['D', 'finish', '120', 'mode=direct', 'starter=1'], { WALK_PORT: q, HP_URL: 'http://localhost:' + q, WALK_BROWSERS: 2 }, { quiet: true })
await wait(14000)
note(c, `(7) killing driver ${w.pid}: ${kill(w.pid)}`); r = await w
stopServe(q)
await release('A', q, '(7) release at once, plain')
await release('A', q, '(7) release at once, forced', true)
note(c, `(7) FB2 port ${q}: check plain release after 15 min in Z1 (killed at ${new Date().toISOString()})`)
census(c, 'end B1'); listeners(c, 'end B1'); await status('A', c, 'st-end')
