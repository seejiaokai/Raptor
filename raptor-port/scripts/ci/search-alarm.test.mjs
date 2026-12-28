/* THE ALARM OF THE TESTS' FASTER SEARCH CANNOT BE SWALLOWED (28 Dec 26; src/testing/fast-select.ts). Where one of its answers differs
 * from jsdom's it throws, and tests catch, expect and repeat failures for reasons of their own. So a run of vitest of its own is given
 * small files (./search-alarm/), each with one planted difference that something swallows, under the set-up every test file has: each
 * must come out red, at the file's end, for that difference and nothing else. The one with nothing planted must be green.
 *
 * Run alone: node --test raptor-port/scripts/ci/search-alarm.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = fileURLToPath(new URL('../../', import.meta.url))
const ran = await (async () => {
  const dir = mkdtempSync(join(tmpdir(), 'search-alarm-')), out = join(dir, 'report.json')
  try {
    const { FAST_SELECT, ...env } = process.env
    const code = await new Promise(done => execFile(process.execPath, [join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', '--config', 'scripts/ci/search-alarm/vitest.config.ts', '--reporter=json', '--outputFile.json=' + out],
      { cwd: PORT, env, timeout: 240_000, windowsHide: true }, (e, stdout, stderr) => done({ code: e ? e.code : 0, said: String(stdout) + stderr })))
    return { ...code, files: JSON.parse(readFileSync(out, 'utf8')).testResults }
  } finally { rmSync(dir, { recursive: true, force: true }) }
})()
const file = name => { const f = ran.files.find(x => x.name.replaceAll('\\', '/').endsWith(`/search-alarm/${name}.case.ts`)); assert.ok(f, `${name} ran: ${ran.said.slice(-600)}`); return f }

const ONCE = 'it was thrown at the search itself'
/* every test of every file, in order, with how it must end: one missing, skipped, more or other is no proof */
const CASES = {
  nothing: { how: 'nothing planted', tests: { 'searches as any test does': 'passed' } },
  expected: { how: 'in a test that is expected to fail', tests: { 'a fault known already, and nothing to do with a search': 'passed', [ONCE]: 'passed' } },
  caught: { how: 'by a catch in the test', tests: { swallowed: 'failed', [ONCE]: 'passed' } },
  again: { how: 'by a test run again until it passes', tests: { 'swallowed the first time, nothing the second': 'passed', [ONCE]: 'passed' } },
  before: { how: 'in a hook before the tests', tests: { 'the first test after it': 'passed', [ONCE]: 'passed' } },
  after: { how: 'in the file\'s own last hook', tests: { 'a test': 'passed' } },
  returned: { how: 'in what a beforeAll gives back, run after every other hook', tests: { 'a test': 'passed' } },
}
const words = name => `[fast-select] querySelectorAll differs from jsdom for [data-planted-${name}]: 0 elements against 0 elements`

test('the run as a whole is red, and holds every case and no other', () => { assert.notEqual(ran.code, 0); assert.equal(ran.files.length, Object.keys(CASES).length) })
for (const [name, { how, tests }] of Object.entries(CASES)) test(name === 'nothing' ? 'with nothing planted the file is green' : `a difference swallowed ${how} leaves the file red, for that difference`, () => {
  const f = file(name)
  assert.deepEqual(f.assertionResults.map(t => [t.title, t.status]), Object.entries(tests))
  // the file's own end is red for that difference, in full, and for nothing before it
  assert.equal(f.status, name === 'nothing' ? 'passed' : 'failed')
  assert.equal(f.message, name === 'nothing' ? '' : '[fast-select] the searches of this file differed from jsdom\'s:\n' + words(name))
  for (const t of f.assertionResults) {
    // told once where the difference was: a test run again keeps what its first try failed for
    const its = t.status === 'failed' || t.title.startsWith('swallowed')
    assert.equal(t.failureMessages.length, its ? 1 : 0, t.title)
    if (its) assert.ok(t.failureMessages[0].startsWith('Error: ' + words(name) + '\n'), t.failureMessages[0])
  }
})
