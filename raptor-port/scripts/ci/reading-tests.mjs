#!/usr/bin/env node
/* THE UNIT TESTS A QUICK CHECK RUNS (his D4701, 28 Dec 26; the plan docs/superpowers/plans/2026-12-28-checks-step1-plan.md §3).
   A draft's quick check leaves the unit parts out. These few it keeps, for they take about two seconds together: the tests that
   only read the project's files (style sheets, lists of doors, words that must not come back) and never start the app. They are
   found by rule, so a new one is in the list by itself: a unit test file that reads the disk and imports nothing of the app.
   ALSO names the two that hold a written document against the app, and so import it.

     node scripts/ci/reading-tests.mjs        the list, a line each
     node scripts/ci/reading-tests.mjs run    runs them (from raptor-port/), and ends as vitest does

   A full check runs them in its unit parts. Tests: node --test scripts/ci/reading-tests.test.mjs */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PORT = fileURLToPath(new URL('../../', import.meta.url))
/** data-model.md §11 against state/perms.ts; engine-rules.md and remarks-vocabulary.md against the rally rule */
export const ALSO = ['src/state/perms.test.ts', 'src/engine/rally-workspan.test.ts']

const READS = /\b(?:readFileSync|readdirSync|execFileSync|execSync|spawnSync)\b|import\.meta\.glob|\?raw['"]/
/* every place a module is named: from '…', import '…', import('…'), require('…'), vi.mock('…') */
const NAMED = /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\(|\bvi\.(?:mock|doMock|importActual)\s*\()\s*['"]([^'"\n]+)['"]/g
/** Does this test file read the disk and import nothing of the app? A file taken as text (`?raw`) is read, not imported. */
export const onlyReads = (text) => READS.test(text) && ![...text.matchAll(NAMED)].some(([, name]) => name.startsWith('.') && !name.endsWith('?raw'))

export function readingTests() {
  const files = readdirSync(join(PORT, 'src'), { recursive: true, encoding: 'utf8' }).map((f) => 'src/' + f.replace(/\\/g, '/')).filter((f) => /\.test\.tsx?$/.test(f))
  const gone = ALSO.filter((f) => !existsSync(join(PORT, f)))
  if (gone.length) throw new Error(`reading-tests: ${gone.join(', ')} is not there: put its new name in ALSO`)
  return files.filter((f) => ALSO.includes(f) || onlyReads(readFileSync(join(PORT, f), 'utf8'))).sort()
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = readingTests()
  if (process.argv[2] !== 'run') console.log(list.join('\n'))
  else {
    const r = spawnSync(process.execPath, [join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', ...list], { cwd: PORT, stdio: 'inherit' })
    process.exit(r.status ?? 1)
  }
}
