/* The tests of unsteady.mjs (28 Dec 26, [CHECKS-EACH-MERGE] step 1): what failed and then passed with no app file changed is
 * written down by name, once, and a pass of something else is never taken for it.
 *
 * Run alone: node --test raptor-port/scripts/ci/unsteady.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { appId, calm, jobOfLeg, limitsOf, note, partsOf, testsOf, tally, FILE_ITSELF, RECORD } from './unsteady.mjs'

const WORKFLOW = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8')
const at = m => new Date(Date.parse('2026-12-28T06:00:00Z') + m * 60_000).toISOString().replace('.000', '')
const ID = 'a'.repeat(40)
let ids = 100
const job = (name, start, over = {}) => ({ id: ++ids, name, status: 'completed', conclusion: 'success', started_at: at(start), completed_at: at(start + 5), steps: [{ name: 'Install', conclusion: 'success' }, { name: 'Test', conclusion: 'success' }], ...over })
const failed = (name, start, step = 'Test') => job(name, start, { conclusion: 'failure', steps: [{ name: 'Install', conclusion: 'success' }, { name: step, conclusion: 'failure' }, { name: 'After', conclusion: 'skipped' }] })
/** a unit report: { 'group > title': 'passed' | 'failed' }, all of one file */
const unit = (start, tests, file = 'src/a.test.ts', over = {}) => ({ startTime: Date.parse(at(start)) + 30_000, testResults: [{ name: '/home/runner/work/Raptor/Raptor/raptor-port/' + file, status: Object.values(tests).includes('failed') ? 'failed' : 'passed',
  assertionResults: Object.entries(tests).map(([n, status]) => ({ ancestorTitles: n.split(' > ').slice(0, -1), title: n.split(' > ').at(-1), status })), ...over }] })
/** a browser report: { title: 'expected' | 'unexpected' | 'flaky' | 'skipped' }, inside one group */
const browser = (start, tests, project = 'lw-phone') => ({ config: { rootDir: '/__w/Raptor/Raptor/raptor-port/e2e' }, stats: { startTime: new Date(Date.parse(at(start)) + 30_000).toISOString() }, suites: [{ title: 'x.spec.ts', file: 'x.spec.ts', specs: [],
  suites: [{ title: 'a group', file: 'x.spec.ts', specs: Object.entries(tests).map(([title, status]) => ({ title, file: 'x.spec.ts', tests: [{ projectName: project, status }] })) }] }] })

/** GitHub's kept files, as the runs of a test leave them: `runs` one after another */
function world() {
  const kept = []
  const store = {
    named: async name => kept.filter(a => a.name === name).map(({ run, name }) => ({ run, name })),
    open: async a => structuredClone(kept.find(k => k.run === a.run && k.name === a.name).what),
  }
  const go = async (run, attempt, jobs, reports = {}, over = {}) => {
    const r = await note({ id: ID, run, attempt, jobs, reports, workflow: WORKFLOW, store, ...over })
    for (const [name, what] of [[r.failedName, r.failed], [RECORD, r.log]]) if (what) { const i = kept.findIndex(k => k.run === run && k.name === name); if (i >= 0) kept.splice(i, 1); kept.push({ run, name, what }) }
    return r
  }
  return { kept, store, go }
}
const said = r => (r.fresh ?? []).map(e => e.say)

test('a leg\'s report belongs to the job of that name, as deploy.yml names them', () => {
  assert.equal(jobOfLeg('unit-raptor-3of10'), 'unit (raptor 3/10)')
  assert.equal(jobOfLeg('geometry-raptor-part1of5'), 'geometry (raptor 1/5)')
  assert.equal(jobOfLeg('geometry-lw-phone-2of2'), 'geometry (lw-phone 2/2)')
  assert.equal(jobOfLeg('unit-leavewar-all'), 'unit (leavewar)')
  assert.equal(jobOfLeg('tested-tree-abc'), null)
})

test('each test is read by project, file and whole name with its groups', () => {
  const u = testsOf('unit-raptor-3of10', unit(0, { 'outer > inner > adds': 'failed', 'outer > other > adds': 'passed', 'outer > off': 'skipped' }))
  assert.deepEqual(u.filter(t => t.name !== FILE_ITSELF), [
    { project: 'raptor', file: 'src/a.test.ts', name: 'outer › inner › adds', state: 'failed' }, { project: 'raptor', file: 'src/a.test.ts', name: 'outer › other › adds', state: 'passed' }])
  assert.deepEqual(testsOf('geometry-lw-phone-1of2', browser(0, { one: 'unexpected', two: 'flaky', three: 'expected', four: 'skipped' })), [
    { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › one', state: 'failed' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › two', state: 'retried' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › three', state: 'passed' }])
})

test('a test file that could not be loaded names itself, and one name used twice passes only when both pass', () => {
  const lost = testsOf('unit-raptor-1of10', unit(0, {}, 'src/b.test.ts', { status: 'failed' }))
  assert.deepEqual(lost, [{ project: 'raptor', file: 'src/b.test.ts', name: FILE_ITSELF, state: 'failed' }])
  const twice = unit(0, { same: 'passed' }); twice.testResults[0].assertionResults.push({ ancestorTitles: [], title: 'same', status: 'failed' })
  assert.equal(testsOf('unit-raptor-1of10', twice).find(t => t.name === 'same').state, 'failed')
})

test('a part is taken down with the step that failed; one cut off at its own limit too; one cancelled with its whole run is not', () => {
  const limits = limitsOf(WORKFLOW)
  assert.equal(limits('unit (raptor 3/10)'), 30); assert.equal(limits('tracker (smoke)'), 30); assert.equal(limits('build'), 15); assert.equal(limits('code check'), 15)
  const cut = (name, start, minutes) => job(name, start, { conclusion: 'cancelled', completed_at: at(start + minutes), steps: [{ name: 'Smoke', conclusion: 'cancelled' }] })
  const got = partsOf([failed('build', 0, 'Early link'), cut('tracker (smoke)', 0, 30.3), cut('unit (raptor 1/10)', 0, 12), job('code check', 0), failed('checks passed', 3), failed('failed then passed', 3), job('unit (raptor 2/10)', 0, { status: 'in_progress', conclusion: null }), job('lost', 0, { conclusion: 'failure', steps: [] })], WORKFLOW)
  assert.deepEqual(got.failed.map(f => [f.part, f.step]), [['build', 'Early link'], ['tracker (smoke)', 'Smoke'], ['lost', '']])
  assert.ok(got.passed.some(p => p.part === 'code check' && p.step === 'Test'))
  assert.ok(got.passed.some(p => p.part === 'code check' && p.step === ''), 'a part that passed whole')
  assert.ok(!got.passed.some(p => p.part === 'build' && p.step === ''), 'a part that failed did not pass whole')
})

test('a test that failed and passed in the run\'s second try is written down once, by name', async () => {
  const w = world(), leg = 'unit (raptor 3/10)'
  const one = await w.go(1, 1, [failed(leg, 0), job('build', 0)], { 'unit-raptor-3of10': unit(0, { 'g > t': 'failed', 'g > u': 'passed' }) })
  assert.deepEqual(said(one), []); assert.equal(one.failed.failures.length, 2, 'the test, and the part it stood in')
  const two = await w.go(1, 2, [job(leg, 20), job('build', 0)], { 'unit-raptor-3of10': unit(20, { 'g > t': 'passed', 'g > u': 'passed' }) })
  assert.deepEqual(said(two), ['raptor, src/a.test.ts: "g › t"'], 'the test, not its part besides')
  const three = await w.go(2, 1, [job(leg, 60)], { 'unit-raptor-3of10': unit(60, { 'g > t': 'passed' }) })
  assert.deepEqual(said(three), [], 'main\'s run of the same files does not write it down again')
})

test('a part that passed says nothing of a test: the test needs its own pass', async () => {
  const w = world(), leg = 'unit (raptor 3/10)'
  await w.go(1, 1, [failed(leg, 0)], { 'unit-raptor-3of10': unit(0, { t: 'failed' }) })
  assert.deepEqual(said(await w.go(1, 2, [job(leg, 20)], {})), [], 'no report')
  assert.deepEqual(said(await w.go(1, 3, [job(leg, 40)], { 'unit-raptor-3of10': unit(40, { t: 'skipped' }) })), [], 'switched off')
  assert.deepEqual(said(await w.go(1, 4, [job(leg, 60)], { 'unit-raptor-3of10': unit(60, { 'other > t': 'passed' }) })), [], 'the same title in another group')
  assert.deepEqual(said(await w.go(1, 5, [job(leg, 80)], { 'unit-raptor-3of10': unit(80, { t: 'passed' }, 'src/z.test.ts') })), [], 'the same name in another file')
  assert.deepEqual(said(await w.go(1, 6, [job(leg, 99)], { 'unit-raptor-3of10': unit(99, { t: 'passed' }) })).length, 1)
})

test('the other project\'s pass is not this one\'s', async () => {
  const w = world()
  await w.go(1, 1, [failed('geometry (lw-phone 1/2)', 0)], { 'geometry-lw-phone-1of2': browser(0, { t: 'unexpected' }) })
  assert.deepEqual(said(await w.go(2, 1, [job('geometry (lw-desktop 1/2)', 20)], { 'geometry-lw-desktop-1of2': browser(20, { t: 'expected' }, 'lw-desktop') })), [])
  assert.deepEqual(said(await w.go(3, 1, [job('geometry (lw-phone 1/2)', 40)], { 'geometry-lw-phone-1of2': browser(40, { t: 'expected' }) })), ['lw-phone, e2e/x.spec.ts: "a group › t"'], 'and a later run of the same app files counts as a later try does')
})

test('a browser test that passed on its one retry is written down at once, and once', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', reports = { 'geometry-lw-phone-1of2': browser(0, { t: 'flaky' }) }
  assert.deepEqual(said(await w.go(1, 1, [job(leg, 0), failed('build', 0)], reports)), ['lw-phone, e2e/x.spec.ts: "a group › t"'])
  const two = await w.go(1, 2, [job(leg, 0), job('build', 20)], reports)
  assert.deepEqual(said(two), ['the part "build", step "Test"'], 'the second try carries the leg over: the same retry is not a second one')
  assert.equal(two.log.entries.length, 2, 'the run\'s one record keeps what its first try wrote')
})

test('a part with no report is written down by its step, and only that step\'s own pass counts', async () => {
  const w = world()
  await w.go(1, 1, [failed('tracker (smoke)', 0, 'Smoke')])
  assert.deepEqual(said(await w.go(1, 2, [failed('tracker (smoke)', 20, 'Probes')])), [], 'the step Smoke never ran')
  const other = job('tracker (smoke)', 40, { steps: [{ name: 'Smoke', conclusion: 'success' }, { name: 'Probes', conclusion: 'skipped' }] })
  assert.deepEqual(said(await w.go(1, 3, [other])), ['the part "tracker (smoke)", step "Smoke"'])
})

test('a pass that came before the failure is no "then passed"', async () => {
  const w = world(), leg = 'unit (raptor 3/10)'
  await w.go(2, 1, [failed(leg, 30)], { 'unit-raptor-3of10': unit(30, { t: 'failed' }) })
  assert.deepEqual(said(await w.go(1, 1, [job(leg, 10)], { 'unit-raptor-3of10': unit(10, { t: 'passed' }) })), [])
})

test('a report left by an earlier try, its part having run again and left none, is not read as this try\'s', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', left = { 'geometry-lw-phone-1of2': browser(0, { t: 'flaky' }) }
  await w.go(1, 1, [failed(leg, 0)], left)
  assert.deepEqual(said(await w.go(1, 2, [failed(leg, 20)], left)), [])
})

test('the guard that only repeats a failed leg is not named besides it; failing by itself it is', async () => {
  const w = world(), leg = 'unit (raptor 3/10)', held = 'held by the runners'
  await w.go(1, 1, [failed(leg, 0), failed(held, 10)], { 'unit-raptor-3of10': unit(0, { t: 'failed' }) })
  assert.deepEqual(said(await w.go(1, 2, [job(leg, 20), job(held, 30)], { 'unit-raptor-3of10': unit(20, { t: 'passed' }) })), ['raptor, src/a.test.ts: "t"'])
  await w.go(2, 1, [failed(held, 50)])
  assert.deepEqual(said(await w.go(2, 2, [job(held, 60)])), ['the part "held by the runners", step "Test"'])
})

test('the app files\' id moves with an app file and stands still for a note', () => {
  const line = (sha, path) => `100644 blob ${sha.repeat(40)}\t${path}`, z = (...l) => l.join('\0') + '\0'
  const was = appId(z(line('1', 'raptor-port/src/a.ts'), line('2', 'HANDOFF.md'), line('3', '.claude/rules/x.md')))
  assert.match(was, /^[0-9a-f]{40}$/)
  assert.equal(appId(z(line('1', 'raptor-port/src/a.ts'), line('9', 'HANDOFF.md'), line('8', 'raptor-port/docs/new.md'))), was)
  assert.notEqual(appId(z(line('4', 'raptor-port/src/a.ts'), line('2', 'HANDOFF.md'))), was)
  assert.notEqual(appId(z(line('1', 'raptor-port/src/a.ts'), line('5', 'raptor-port/docs/data-model.md'))), was, 'a document a test reads is no note')
})

test('what GitHub does not answer: what was read is still written down, and a record not read is never written over', async () => {
  const leg = 'geometry (lw-phone 1/2)', reports = { 'geometry-lw-phone-1of2': browser(0, { t: 'flaky' }) }, now = { id: ID, run: 1, attempt: 2, jobs: [job(leg, 0)], reports, workflow: WORKFLOW }
  const dead = await note({ ...now, store: { named: async () => null, open: async () => null } })
  assert.equal(said(dead).length, 1); assert.equal(dead.log, null); assert.ok(dead.unread.length)
  const shut = await note({ ...now, store: { named: async n => (n === RECORD ? [{ run: 1, name: n }] : []), open: async () => null } })
  assert.equal(shut.log, null); assert.equal(said(shut).length, 1)
  const odd = await note({ ...now, store: { named: async n => [{ run: 7, name: n }], open: async () => ({ failures: 'x', entries: [{ key: 4 }, null] }) } })
  assert.equal(said(odd).length, 1, 'a record that is not one of ours is left aside')
})

test('a name can neither give GitHub a command nor break the page', () => {
  assert.equal(calm('a\n::error::b\r`c`|<img>'), 'a ::error::b \'c\'/(img)')
  assert.ok(calm('x'.repeat(900)).length <= 400)
})

test('the list counts each once, however many records hold it, and says when it was last', () => {
  const e = (name, run, when) => ({ key: name, say: name, failed: { run, at: at(when) }, passed: { run, at: at(when + 9) } })
  const got = tally([[e('a', 1, 0), e('b', 1, 0)], [e('a', 1, 0)], [e('a', 2, 60)]])
  assert.deepEqual(got.map(g => [g.say, g.times, g.last]), [['a', 2, at(60)], ['b', 1, at(0)]])
})

test('the script ends well whatever happens, and says that it could not look', () => {
  const dir = mkdtempSync(join(tmpdir(), 'unsteady-')), asked = join(dir, 'asked.txt')
  try {
    writeFileSync(asked, '')
    const stand = new URL('./gh-stand-in.mjs', import.meta.url).href, script = fileURLToPath(new URL('./unsteady.mjs', import.meta.url))
    const r = spawnSync(process.execPath, ['--import', stand, script, 'note', join(dir, 'none'), join(dir, 'out')], { cwd: dir, encoding: 'utf8', env: { ...process.env, GH_STAND_IN: asked, REPO: 'o/r', RUN: '5', ATTEMPT: '1', GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' } })
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /::warning::.*could not/)
    assert.ok(!existsSync(join(dir, 'out', 'log')))
    assert.match(readFileSync(asked, 'utf8'), /runs\/5\/attempts\/1\/jobs/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('deploy.yml: the job is no part of any verdict and can never turn a run red', () => {
  const lines = WORKFLOW.split(/\r?\n/), from = lines.indexOf('  failed-then-passed:')
  assert.ok(from > 0, 'the job is there')
  const to = lines.findIndex((l, i) => i > from && /^ {2}[\w-]+:$/.test(l)), its = lines.slice(from + 1, to < 0 ? undefined : to).filter(l => !/^\s*#/.test(l))
  assert.ok(its.includes('    name: failed then passed'), 'its name is written out')
  assert.ok(its.includes('    continue-on-error: true'), 'on the job itself, not on a step')
  assert.ok(its.some(l => /^ {6}actions: read$/.test(l)))
  assert.ok(its.some(l => l.startsWith('    if: always()')), 'whatever the parts did')
  const needs = its.find(l => l.startsWith('    needs:'))
  for (const n of ['changes', 'build', 'unit', 'geometry', 'held-by-runners', 'tracker', 'code-check']) assert.ok(needs.includes(n), n)
  assert.ok(!needs.includes('checks-passed'))
  assert.deepEqual(lines.filter(l => /^ {4}needs:/.test(l) && l.includes('failed-then-passed')), [], 'nothing waits for it')
  assert.ok(its.some(l => /retention-days: 90/.test(l)))
})
