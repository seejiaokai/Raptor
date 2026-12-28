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

/* helpers under src/testing that only read files for a test */
const HELPERS = /(?:^|\/)testing\/scheduler-css$/
const READS = /\b(?:readFileSync|readdirSync|execFileSync|execSync|spawnSync)\b|import\.meta\.glob|\?raw['"]|testing\/scheduler-css['"]/
/* every place a module is named: an import or export statement, which begins its line (one inside a string, a sample a test writes out,
   does not), import('…'), require('…'), vi.mock('…') */
const NAMED = /(?:^[ \t]*(?:import|export)\b(?!\s*\()[^'"`;]*?|\bimport\s*\(\s*|\brequire\s*\(\s*|\bvi\.(?:mock|doMock|importActual)\s*\(\s*)['"]([^'"\n]+)['"]/gm
/* the app's modules taken by a pattern: run, unless taken as text */
const APP_BY_GLOB = /import\.meta\.glob\((?![^)]*\?raw)/
/** Does this test file read the disk and import nothing of the app? A file taken as text (`?raw`) is read, not imported. */
export const onlyReads = (text) => READS.test(text) && !APP_BY_GLOB.test(text) && ![...text.matchAll(NAMED)].some(([, name]) => name.startsWith('.') && !name.endsWith('?raw') && !HELPERS.test(name))

export function readingTests(also = ALSO) {
  const files = readdirSync(join(PORT, 'src'), { recursive: true, encoding: 'utf8' }).map((f) => 'src/' + f.replace(/\\/g, '/')).filter((f) => /\.test\.tsx?$/.test(f))
  const gone = also.filter((f) => !existsSync(join(PORT, f)))
  if (gone.length) throw new Error(`reading-tests: ${gone.join(', ')} is not there: put its new name in ALSO`)
  return files.filter((f) => also.includes(f) || onlyReads(readFileSync(join(PORT, f), 'utf8'))).sort()
}

/** how the run ends: as vitest did, and red where it did not run at all */
export const endOf = (r) => r.status ?? 1

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = readingTests()
  if (process.argv[2] !== 'run') console.log(list.join('\n'))
  else {
    const r = spawnSync(process.execPath, [join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', ...list, '--reporter=default', '--reporter=json', '--outputFile.json=results/unit-quick.json'], { cwd: PORT, stdio: 'inherit' })
    process.exitCode = endOf(r)
  }
}
