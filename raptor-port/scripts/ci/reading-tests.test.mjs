/* The tests of reading-tests.mjs (28 Dec 26, [CHECKS-EACH-MERGE] step 1). Run alone: node --test raptor-port/scripts/ci/reading-tests.test.mjs
 * (deploy.yml's job `build` runs it) */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { LIST, endOf, readingTests } from './reading-tests.mjs'

test('every file on the list is there, is a unit test, and stands once; the two that hold a document against the app are on it', () => {
  assert.equal(new Set(LIST).size, LIST.length)
  for (const f of LIST) { assert.match(f, /^src\/.+\.test\.tsx?$/); assert.ok(existsSync(new URL('../../' + f, import.meta.url)), f) }
  for (const f of ['src/state/perms.test.ts', 'src/engine/rally-workspan.test.ts', 'src/state/perms-scan.test.ts', 'src/ui/escape-rollcall.test.ts', 'src/ui/noglow-css.test.ts', 'src/scaffold.test.ts']) assert.ok(LIST.includes(f), f)
  assert.ok(LIST.length > 15, `only ${LIST.length}`)
  assert.deepEqual(readingTests(), LIST)
})

test('a red run ends red, one that never ran too, and a file on the list that is gone is refused', () => {
  assert.deepEqual([{ status: 0 }, { status: 1 }, { status: null }].map(endOf), [0, 1, 1])
  assert.match(readFileSync(new URL('./reading-tests.mjs', import.meta.url), 'utf8'), /process\.exitCode = endOf\(r\)\n/)
  assert.throws(() => readingTests(['src/state/gone.test.ts']), /is not there/)
})

test('deploy.yml runs them on a draft, by this script', () => {
  const yml = readFileSync(new URL('../../../.github/workflows/deploy.yml', import.meta.url), 'utf8')
  const step = yml.slice(yml.indexOf('- name: The tests that only read files')).split(/\n {6}(?:- |#)/)[0]
  assert.match(step, /\n {8}if: needs\.changes\.outputs\.quick == 'true'\n/); assert.match(step, /\n {8}run: node scripts\/ci\/reading-tests\.mjs run$/)
})
