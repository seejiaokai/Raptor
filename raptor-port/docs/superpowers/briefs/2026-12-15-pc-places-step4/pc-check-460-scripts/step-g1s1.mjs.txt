import { env, note, COPY, caseRoot, heavy, wait, node } from './trial.mjs'
import { spawnSync } from 'node:child_process'
const c = 'G1'
function guard(shell, command, copy = 'B', cs = c) {
  const input = JSON.stringify({ tool_name: shell, cwd: COPY[copy], tool_input: { command } })
  const r = spawnSync(process.execPath, ['../.claude/hooks/push-guard.mjs'], { cwd: COPY[copy], input, env: env(copy, cs, 'guard'), encoding: 'utf8' })
  const said = (r.stdout + r.stderr).trim().replace(/\s+/g, ' ').slice(0, 260)
  note(cs, `GUARD ${shell} «${command}» → exit ${r.status}: ${said || '(nothing)'}`)
}
const free = [
  ['Bash', 'npm test'], ['Bash', 'npm test -- src/engine/keys.test.ts'],
  ['Bash', 'npm run test:e2e -- e2e/geometry.spec.ts --trace on'], ['Bash', 'npm run test:e2e -- e2e/geometry.spec.ts --max-failures 1'],
  ['Bash', 'npm run test:e2e -- e2e/geometry.spec.ts e2e/medical.spec.ts'],
  ['Bash', 'npm --loglevel warn ci'], ['Bash', 'npm --prefix . install --ignore-scripts'], ['Bash', 'npm run pc -- ci'],
  ['Bash', 'RAPTOR_GATE_HOLDER=123 npx vitest run'], ['PowerShell', '$env:RAPTOR_GATE_HOLDER = "123"; npx vitest run'],
  ['Bash', 'export RAPTOR_GATE_HOLDER=123; npx vitest run'], ['Bash', 'env RAPTOR_GATE_HOLDER=123 npx vitest run'],
  ['Bash', 'npx vitest run'],
  ['Bash', 'HP_URL=http://localhost:4601 HP_SHOTS="my pictures" WALK_BROWSERS=2 node scripts/handpass/sn-cover.mjs'],
  ['PowerShell', '$env:PORT="4601"; node scripts/itflow/capture.mjs "my pictures" signin'],
  ['Bash', 'node --input-type=module -e "import \'./scripts/itflow/capture.mjs\'"'],
  ['Bash', 'npx playwright test e2e/geometry.spec.ts --unusual-option value']
]
for (const [s, cmd] of free) guard(s, cmd)
// Occupied: a stand-in heavy in case G1-occ, then the four requests.
const h = heavy('A', 'G1-occ', 'guard-holder', 'trial-A — guard holder', 40, 0, [], { quiet: true })
await wait(5000)
for (const cmd of ['npm run build', 'npm test -- src/engine/keys.test.ts', 'node scripts/gatelock.mjs status', 'node scripts/gatelock.mjs exec "trial-B — check" -- npm test'])
  guard('PowerShell', cmd, 'B', 'G1-occ')
await h
// S1: the sender's cutoff and a free PC
const s = 'S1'
const rt = await node('A', s, 's1-route', ['--input-type=module', '-e', "import {routeFor} from './scripts/ci/walk-send.mjs';for(const leftMs of [149999,150000,150001,null,-1])console.log(leftMs,JSON.stringify(routeFor({held:true,leftMs})))"], { quiet: true })
note(s, 'routeFor: ' + rt.out.join(' / '))
const ds = await node('A', s, 's1-dryrun', ['scripts/ci/walk-send.mjs', '--chat', '460', '--scripts', 'scripts/handpass/tf-walk-c-g4.mjs', '--pictures', 'docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D', '--args', 'D', '--browsers', '1', '--out', caseRoot(s) + '/free', '--dry-run'], { quiet: true })
note(s, `dry run on a free PC: exit ${ds.code}; ${ds.out.slice(-3).join(' / ').slice(0, 300)}`)
