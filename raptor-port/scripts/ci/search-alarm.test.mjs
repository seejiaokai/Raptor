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

test('the run as a whole is red, and holds every case', () => { assert.notEqual(ran.code, 0); assert.equal(ran.files.length, 6) })
test('with nothing planted the file is green', () => { assert.equal(file('nothing').status, 'passed', file('nothing').message) })
for (const [name, how] of [
  ['expected', 'in a test that is expected to fail'], ['caught', 'by a catch in the test'], ['again', 'by a test run again until it passes'],
  ['before', 'in a hook before the tests'], ['after', 'in the file\'s own last hook'],
]) test(`a difference swallowed ${how} leaves the file red, for that difference`, () => {
  const f = file(name)
  assert.equal(f.status, 'failed')
  assert.match(f.message, new RegExp(`the searches of this file differed from jsdom's:\\s+\\[fast-select\\] querySelectorAll differs from jsdom for \\[data-planted-${name}\\]`))
  // and it is the alarm alone that is red: every test of the file ended as it says it should, but the one it happened in
  for (const t of f.assertionResults) if (t.status === 'failed') assert.match(t.failureMessages.join(' '), new RegExp(`^[^]*differs from jsdom for \\[data-planted-${name}\\]`), t.title)
})
