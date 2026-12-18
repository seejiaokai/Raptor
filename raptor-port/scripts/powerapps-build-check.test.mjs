/* THE BUILD CHECK'S OWN TEST ([M365-HOSTING-TRIAL], the plan's T2; Astra's read of T2, 9 Dec 26, finding 1).
 *
 * The check (powerapps-build-check.mjs) says a Power Apps build made with no private file lets nobody in. Astra's read
 * showed an older copy proving less: it looked only for the two planted digests, so a build carrying some OTHER
 * account's digest passed. This runs the real check script, every check of it, against small made-up builds (the
 * stand-in for Vite beside this file) and holds that such a build fails it.
 *
 * Run alone: node --test raptor-port/scripts/powerapps-build-check.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const FAKE = pathToFileURL(join(HERE, 'powerapps-build-check.fake-vite.mjs')).href

function runCheck(empty) {
  const r = spawnSync(process.execPath, ['--import', FAKE, join(HERE, 'powerapps-build-check.mjs')], {
    encoding: 'utf8',
    env: { ...process.env, PA_CHECK_FAKE_EMPTY: empty },
  })
  return { code: r.status, out: `${r.stdout}\n${r.stderr}` }
}

test('made-up builds that are as they should be pass every check (so a failure below is for its own reason)', () => {
  const r = runCheck('clean')
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /POWER APPS BUILD CHECK OK/)
})

test('a Power Apps build with no private file that carries another account’s digest fails the check', () => {
  const r = runCheck('stray')
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /POWER APPS BUILD CHECK FAILED/)
  assert.match(r.out, /a Power Apps build with no private file carries a digest-shaped value/)
  /* and that is the only failure: nothing else in the made-up builds trips the check */
  assert.equal(r.out.split('\n').filter(l => l.startsWith('- ')).length, 1, r.out)
})
