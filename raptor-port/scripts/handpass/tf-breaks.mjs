// [TRAFFIC-FROZEN] break tests (chat 240, 3 Dec 26): each wired place of the fix undone in turn, the test file run,
// the source put back. A break that leaves the file green is a gap in the tests. Run from raptor-port; nothing else
// may edit, build or run a browser test while it runs (docs/walk-scripts.md §9). Prints DONE at the end.
import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { stopIfNotRun } from '../pc-door.mjs'
process.env.PC_BREAK_RUN = '1'   // a slow test file of this list is not sent away while the line is broken (D4851)

const BREAKS = [
  ['B1 html.ts — the button drops its version', 'src/ui/html.ts',
    "${PV&&PVV!=null&&PVV!=='live'?` data-airver=\"${esc(String(PVV))}\"`:''}", ''],
  ['B2 interactions.ts — the press drops the version', 'src/ui/interactions.ts',
    'setAirKey(air.dataset.air!, air.dataset.airver || null)', 'setAirKey(air.dataset.air!, null)'],
  ['B3 pops.ts — airWaves always reads the live day', 'src/ui/pops.ts',
    'if (AIRVER != null) { const s', 'if (false) { const s'],
  ['B4 Modals.tsx — a versioned window is editable again', 'src/ui/Modals.tsx',
    "CURPAGE === 'editsched' && AIRVER == null", "CURPAGE === 'editsched'"],
  ['B5 Modals.tsx — airGo reads the live day', 'src/ui/Modals.tsx',
    'const wsAll = airWaves(+di!)', 'const wsAll = (DAYS[+di!] || {} as any).waves || null'],
  ['B6 pops.ts — setAirKey keeps no version', 'src/ui/pops.ts',
    'AIRVER = k && ver ? String(ver) : null', 'AIRVER = null'],
]

const results = []
for (const [name, file, from, to] of BREAKS) {
  const orig = readFileSync(file, 'utf8')
  if (!orig.includes(from)) { results.push(`${name}: ANCHOR NOT FOUND — not run`); continue }
  writeFileSync(file, orig.replace(from, () => to))
  let out = '', threw
  try {
    out = execSync('npx vitest run src/ui/frozen-traffic.test.tsx', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) { threw = e; out = (e.stdout || '') + (e.stderr || '') }
  finally { writeFileSync(file, orig) }
  stopIfNotRun(threw)
  const failed = [...out.matchAll(/(?:×|✗|FAIL)\s+.*?(T\d)\b/g)].map(m => m[1])
  const summary = (out.match(/Tests\s+[^\n]*/) || ['?'])[0].replace(/\x1b\[[0-9;]*m/g, '')
  results.push(`${name}: ${summary} — red: ${[...new Set(failed)].join(', ') || 'none'}`)
}
console.log(results.join('\n'))
console.log('DONE')
