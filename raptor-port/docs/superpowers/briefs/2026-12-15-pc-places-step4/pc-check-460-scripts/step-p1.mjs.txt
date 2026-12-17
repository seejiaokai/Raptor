import { node, npm, walk, status, note, census, listeners, run, COPY, save } from './trial.mjs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
const c = 'P1'
// (1) real paths: status with no disposable settings, and a listing of the real lock and record.
const real = { ...process.env }
for (const n of ['RAPTOR_GATE_LOCK', 'RAPTOR_PC_RECORD', 'RAPTOR_GATE_HISTORY']) delete real[n]
const rs = execFileSync(process.execPath, ['scripts/gatelock.mjs', 'status'], { cwd: COPY.A, env: real, encoding: 'utf8' })
note(c, 'REAL status: ' + rs.trim().replace(/\r?\n/g, ' | '))
// Only the home folder's own entries named .raptor-gates-lock*, then inside each one (no wider search).
const listing = execFileSync('powershell.exe', ['-NoProfile', '-Command', `Get-ChildItem -Force -LiteralPath $HOME -Filter '.raptor-gates-lock*' | ForEach-Object { $_.FullName + ' ' + $_.Length + ' ' + $_.LastWriteTime.ToString('o'); if ($_.PSIsContainer) { Get-ChildItem -Force -Recurse -LiteralPath $_.FullName | ForEach-Object { '  ' + $_.FullName + ' ' + $_.Length + ' ' + $_.LastWriteTime.ToString('o') } } }`], { encoding: 'utf8' }).trim()
save(c, 'real-before.txt', listing + '\n\n' + rs)
note(c, 'REAL listing saved: ' + listing.split(/\r?\n/).length + ' entries')
census(c, 'start'); listeners(c, 'start')
// (2) unbuilt walk refused
const w0 = await walk('A', c, 'unbuilt-walk', ['D', 'finish', '2'], { WALK_BROWSERS: 1 })
note(c, `(2) unbuilt walk exit ${w0.code}; says: ${w0.out.filter(l => /Build|build/.test(l)).slice(0, 2).join(' | ')}`)
// (3) marker port and status from three copies, and without exports
const p = await node('A', c, 'port-marker', ['scripts/gatelock.mjs', 'port', '--who', 'pcc marker'])
const port = p.out.join('').trim()
note(c, `(3) marker port ${port}`)
for (const k of ['A', 'B', 'C']) await status(k, c, 'status-' + k)
const noexp = execFileSync(process.execPath, ['scripts/gatelock.mjs', 'status'], { cwd: COPY.A, env: real, encoding: 'utf8' })
note(c, '(3) no-export status: ' + noexp.trim().replace(/\r?\n/g, ' | '))
// (4) two builds together
const t = Date.now()
const ba = npm('A', c, 'build-A', 'run build', { quiet: true })
const bb = npm('B', c, 'build-B', 'run build', { quiet: true })
await new Promise(r => setTimeout(r, 4000))
await status('A', c, 'status-during-builds')
const [ra, rb] = await Promise.all([ba, bb])
note(c, `(4) builds exit A ${ra.code} B ${rb.code} in ${((Date.now() - t) / 1000).toFixed(0)} s`)
for (const k of ['A', 'B']) note(c, `(4) hash ${k} ` + createHash('sha256').update(readFileSync(COPY[k] + '/dist/index.html')).digest('hex').slice(0, 16))
note(c, '(4) light history: ' + (readFileSync(`D:/raptor-work/460/pc/run/${c}/record/light-history.jsonl`, 'utf8').trim().split('\n').map(l => { const j = JSON.parse(l); return j.kind + ' ' + j.ms + 'ms alsoLight=' + j.alsoLight }).join('; ')))
await status('A', c, 'status-after-builds')
// (5) a built walk
const w1 = await walk('A', c, 'walk-built', ['D', 'finish', '5'], { WALK_BROWSERS: 1 })
note(c, `(5) walk exit ${w1.code}; ${w1.out.filter(l => /GRANTED|OPEN|PICTURE|CLOSED/.test(l)).join(' | ').slice(0, 600)}`)
await status('A', c, 'status-after-walk')
// (6) release the marker
const rel = await node('A', c, 'port-release', ['scripts/gatelock.mjs', 'port', '--release', port])
note(c, `(6) ${rel.out.join(' ')} exit ${rel.code}`)
census(c, 'end'); listeners(c, 'end')
