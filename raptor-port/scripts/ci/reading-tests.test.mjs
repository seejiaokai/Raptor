// Tests of the list of unit tests a quick check runs. Run: node --test raptor-port/scripts/ci/reading-tests.test.mjs (deploy.yml's job
// `build` runs them)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { ALSO, endOf, onlyReads, readingTests } from './reading-tests.mjs'

test('a test that reads the disk and imports nothing of the app only reads files', () => {
  assert.equal(onlyReads("import { readFileSync } from 'node:fs'\nimport { it } from 'vitest'\nconst css = readFileSync('src/a.css', 'utf8')"), true)
  assert.equal(onlyReads("import { readdirSync } from 'fs'\nimport ts from 'typescript'\nreaddirSync('src')"), true)
  assert.equal(onlyReads("import css from './scheduler.css?raw'\nimport { it } from 'vitest'"), true)
  assert.equal(onlyReads("const all = import.meta.glob('./*.ts', { query: '?raw' })"), true)
})

test('a sample inside a string is no import; the app taken by a pattern is one', () => {
  assert.equal(onlyReads("import { readFileSync } from 'node:fs'\nconst a = [{ code: 'import { x } from \"../command\"\\n' }]"), true)
  assert.equal(onlyReads("import { readSchedulerCss } from '../testing/scheduler-css'"), true)
  assert.equal(onlyReads("import.meta.glob('../ui/*.tsx', { eager: true })"), false)
})

test('a red run ends red, one that never ran too, and a file ALSO names that is gone is refused', () => {
  assert.deepEqual([{ status: 0 }, { status: 1 }, { status: null }].map(endOf), [0, 1, 1])
  assert.match(readFileSync(new URL('./reading-tests.mjs', import.meta.url), 'utf8'), /process\.exitCode = endOf\(r\)\n/)
  assert.throws(() => readingTests(['src/state/gone.test.ts']), /is not there/)
})

test('one that imports the app, in any form, or reads nothing, does not', () => {
  const reads = "import { readFileSync } from 'node:fs'\n"
  for (const app of ["import { a } from './store'", "import './boot'", "export * from '../engine/data'", "const m = await import('./App')", "import {\n  a,\n  b,\n} from '../state/store'", "vi.mock('./store')", "const m = require('./store')"]) assert.equal(onlyReads(reads + app), false, app)
  assert.equal(onlyReads("import { it } from 'vitest'"), false)
})

test('the project\'s own list: every file is there and once, the two that hold a document against the app are in it, and it is no empty list', () => {
  const list = readingTests()
  assert.equal(new Set(list).size, list.length)
  for (const f of list) assert.ok(existsSync(new URL('../../' + f, import.meta.url)), f)
  for (const f of ALSO) assert.ok(list.includes(f), f)
  for (const f of ['src/state/perms-scan.test.ts', 'src/ui/escape-rollcall.test.ts', 'src/ui/noglow-css.test.ts']) assert.ok(list.includes(f), f)
  assert.ok(list.length > 15, `only ${list.length}`)
  for (const f of list.filter((x) => !ALSO.includes(x))) assert.ok(onlyReads(readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), f)
})
