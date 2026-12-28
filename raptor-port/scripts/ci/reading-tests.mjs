#!/usr/bin/env node
/* THE UNIT TESTS A QUICK CHECK RUNS (his D4701, 28 Dec 26; the plan docs/superpowers/plans/2026-12-28-checks-step1-plan.md §3).
   A draft's quick check leaves the unit parts out. These few it keeps, for they take about two seconds together: the tests that
   only read the project's files (style sheets, lists of doors, words that must not come back) and never start the app, and the two
   that hold a written document against it (state/perms, engine/rally-workspan). A plain list: finding them by the look of their text
   misread some each time. A new one joins by a line here; until then only the full check runs it, which runs them all.

     node scripts/ci/reading-tests.mjs        the list, a line each
     node scripts/ci/reading-tests.mjs run    runs them (from raptor-port/), and ends as vitest does

   Tests: node --test scripts/ci/reading-tests.test.mjs */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PORT = fileURLToPath(new URL('../../', import.meta.url))
export const LIST = [
  'src/engine/inputs-readers.test.ts',
  'src/engine/rally-workspan.test.ts',
  'src/leavewar/strictcheck.test.ts',
  'src/leavewar/ui/arrangepaint.test.ts',
  'src/leavewar/ui/boxcorners-css.test.ts',
  'src/leavewar/ui/dragwords-guard.test.ts',
  'src/leavewar/ui/oilleftnote-css.test.ts',
  'src/leavewar/ui/personwindow-css.test.ts',
  'src/leavewar/ui/rowglow.test.ts',
  'src/powerapps/private-files.test.ts',
  'src/scaffold.test.ts',
  'src/state/perms-scan.test.ts',
  'src/state/perms.test.ts',
  'src/state/rulewho-scan.test.ts',
  'src/test-support/no-app-import.test.ts',
  'src/ui/boardlayout-css.test.ts',
  'src/ui/css-invalidation.test.ts',
  'src/ui/css-wrapper-css.test.ts',
  'src/ui/datecal-look.test.ts',
  'src/ui/daywidth-css.test.ts',
  'src/ui/drawerlock.test.ts',
  'src/ui/escape-rollcall.test.ts',
  'src/ui/flagglow-css.test.ts',
  'src/ui/font-inherit-css.test.ts',
  'src/ui/glowoff-css.test.ts',
  'src/ui/layers.test.ts',
  'src/ui/lift-css.test.ts',
  'src/ui/markring-css.test.ts',
  'src/ui/modal-phone-height.test.ts',
  'src/ui/nodatebox.test.ts',
  'src/ui/noglow-css.test.ts',
  'src/ui/noteswords.test.ts',
  'src/ui/oilswitch-ring-css.test.ts',
  'src/ui/scheduler-css-order.test.ts',
  'src/ui/topbar-css.test.ts',
  'src/ui/traffic-gone-row-css.test.ts',
]

/** The list, refused where a file on it is gone: renamed, it would leave the quick check in silence */
export function readingTests(list = LIST) {
  const gone = list.filter((f) => !existsSync(join(PORT, f)))
  if (gone.length) throw new Error(`reading-tests: ${gone.join(', ')} is not there: put its new name in LIST, or take it out`)
  return list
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
