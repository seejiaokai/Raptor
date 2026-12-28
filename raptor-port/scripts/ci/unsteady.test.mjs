/* The tests of unsteady.mjs (28 Dec 26, [CHECKS-EACH-MERGE] step 1): what failed and then passed with no app file changed is
 * written down by name, once, and a pass of something else, or from before, is never taken for it.
 *
 * Run alone: node --test raptor-port/scripts/ci/unsteady.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { appId, appName, calm, note, onPage, own, partsOf, testsOf, tally, tryName, FILE_ITSELF, FOUND } from './unsteady.mjs'

const WORKFLOW = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8')
const at = m => new Date(Date.parse('2026-12-28T06:00:00Z') + m * 60_000).toISOString().replace('.000', '')
const ID = 'a'.repeat(40)
/** a part that began in minute `start` and took five */
const job = (name, start, over = {}) => ({ name, status: 'completed', conclusion: 'success', started_at: at(start), completed_at: at(start + 5), steps: [{ name: 'Install', conclusion: 'success' }, { name: 'Test', conclusion: 'success' }], ...over })
const HELD = 'held by the runners', HELD_STEP = 'Every test the register names ran and passed'
const failed = (name, start, step = name.startsWith('geometry') ? 'Geometry' : name === HELD ? HELD_STEP : 'Test') => job(name, start, { conclusion: 'failure', steps: [{ name: 'Install', conclusion: 'success' }, { name: step, conclusion: 'failure' }, { name: 'After', conclusion: 'skipped' }] })
const unitReport = (tests, file = 'src/a.test.ts', over = {}) => ({ testResults: [{ name: '/home/runner/work/Raptor/Raptor/raptor-port/' + file, status: Object.values(tests).includes('failed') ? 'failed' : 'passed',
  assertionResults: Object.entries(tests).map(([n, status]) => ({ ancestorTitles: n.split(' > ').slice(0, -1), title: n.split(' > ').at(-1), status })), ...over }] })
/** a browser report: { title: 'expected' | 'unexpected' | 'flaky' | 'skipped' }, inside one group; its tries as Playwright gives them */
const TRIES = { expected: ['passed'], unexpected: ['failed', 'failed'], flaky: ['failed', 'passed'], skipped: ['skipped'], 'flaky, then off': ['failed', 'skipped'], 'meant to fail': ['failed'], 'meant to fail, flaky': ['passed', 'failed'] }
const cased = (status, projectName) => ({ projectName, status: status === 'meant to fail' ? 'expected' : status.startsWith('meant') ? 'flaky' : status.split(',')[0], expectedStatus: status.startsWith('meant') ? 'failed' : TRIES[status].at(-1) === 'skipped' ? 'skipped' : 'passed', results: TRIES[status].map(s => ({ status: s })) })
const browserReport = (tests, project = 'lw-phone') => ({ config: { rootDir: '/__w/Raptor/Raptor/raptor-port/e2e' }, suites: [{ title: 'x.spec.ts', file: 'x.spec.ts', specs: [],
  suites: [{ title: 'a group', file: 'x.spec.ts', specs: Object.entries(tests).map(([title, status]) => ({ title, file: 'x.spec.ts', tests: [cased(status, project)] })) }] }] })
/* a report with the minute it was kept: four after its part began */
const unit = (start, ...more) => ({ kept: start + 4, report: unitReport(...more) })
const browser = (start, ...more) => ({ kept: start + 4, report: browserReport(...more) })

/** GitHub's kept files, as the runs of a test leave them. `go` is one try: which run, which try, the minute it began, its parts, its reports */
function world() {
  const files = [], asked = []
  const store = {
    runs: async name => { asked.push(name); return [...new Set(files.filter(f => f.name === name).map(f => f.run))] },
    kept: async run => { asked.push(run); return files.filter(f => f.run === run).map(({ name, created_at }) => ({ name, created_at })) },
    open: async (run, name) => { asked.push([run, name]); return structuredClone(files.find(f => f.run === run && f.name === name).what) },
  }
  const save = (run, name, minute, what) => { const i = files.findIndex(f => f.run === run && f.name === name); if (i >= 0) { assert.ok(!name.startsWith('unsteady-try-'), 'a try\'s file is never written over'); files.splice(i, 1) } files.push({ run, name, created_at: at(minute), what }) }
  const go = async (run, attempt, start, jobs, reports = {}, over = {}) => {
    for (const [leg, r] of Object.entries(reports)) save(run, leg, r.kept, null)
    save(run, appName(over.id ?? ID), start, null)
    const disk = []
    const r = await note({ id: ID, run, attempt, began: at(start), jobs, mine: files.filter(f => f.run === run), reports: Object.fromEntries(Object.entries(reports).map(([leg, x]) => [leg, x.report])), store, keep: what => disk.push(structuredClone(what)), ...over })
    assert.deepEqual(disk.at(-1) ?? null, r.kept, 'what is on disk at the end is what was found')
    if (r.kept) save(run, tryName(attempt), start + 9, r.kept)
    if (r.fresh.length) save(run, FOUND, start + 9, null)
    return { ...r, disk }
  }
  return { files, asked, store, go }
}
const said = r => r.fresh.map(f => f.say)

test('each test is read by project, file and whole name with its groups', () => {
  const u = testsOf('unit-raptor-3of10', unitReport({ 'outer > inner > adds': 'failed', 'outer > other > adds': 'passed', 'outer > off': 'skipped' }))
  assert.deepEqual(u.filter(t => t.name !== FILE_ITSELF), [
    { project: 'raptor', file: 'src/a.test.ts', name: 'outer › inner › adds', state: 'failed' }, { project: 'raptor', file: 'src/a.test.ts', name: 'outer › other › adds', state: 'passed' }])
  assert.deepEqual(testsOf('geometry-lw-phone-1of2', browserReport({ one: 'unexpected', two: 'flaky', three: 'expected', four: 'skipped' })), [
    { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › one', state: 'failed' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › two', state: 'retried' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › three', state: 'passed' }])
  assert.deepEqual(testsOf('geometry-lw-phone-1of2', browserReport({ a: 'meant to fail', b: 'meant to fail, flaky' })).map(t => [t.name, t.state]), [['a group › b', 'failed']], 'one meant to fail never counts as a pass')
})

test('a test file that could not be loaded names itself, and one name used twice passes only when both pass', () => {
  assert.deepEqual(testsOf('unit-raptor-1of10', unitReport({}, 'src/b.test.ts', { status: 'failed' })), [{ project: 'raptor', file: 'src/b.test.ts', name: FILE_ITSELF, state: 'failed' }])
  const twice = unitReport({ same: 'passed' }); twice.testResults[0].assertionResults.push({ ancestorTitles: [], title: 'same', status: 'failed' })
  assert.equal(testsOf('unit-raptor-1of10', twice).find(t => t.name === 'same').state, 'failed')
})

test('a part is taken down with the step that failed; one cut off at its own limit too', () => {
  const cut = (name, start) => job(name, start, { conclusion: 'cancelled', steps: [{ name: 'Smoke', conclusion: 'cancelled' }] })
  const jobs = [failed('build', 0, 'Early link'), cut('tracker (smoke)', 0), job('code check', 0), failed('checks passed', 3), failed('quick check only', 3), failed('failed then passed', 3), job('unit (raptor 2/10)', 0, { status: 'in_progress', conclusion: null }), job('lost', 0, { conclusion: 'failure', steps: [] })]
  const names = l => l.map(f => [f.part, f.step]), got = partsOf(jobs, at(0))
  assert.deepEqual(names(got.failed), [['build', 'Early link'], ['tracker (smoke)', 'Smoke'], ['lost', '']])
  assert.ok(got.passed.some(p => p.part === 'code check' && p.step === 'Test'))
  assert.ok(got.passed.some(p => p.part === 'code check' && p.step === ''), 'a part that passed whole')
  assert.ok(!got.passed.some(p => p.part === 'build' && p.step === ''), 'a part that failed did not pass whole')
  assert.equal(got.failed[0].over, at(5), 'over when GitHub says the part was')
})

test('deploy.yml: a cancelled part means its own limit cut it off: the job does not run in a run cancelled whole, and no failed part stops its sisters', () => {
  assert.match(WORKFLOW.slice(WORKFLOW.indexOf('\n  failed-then-passed:\n')).split(/\n {4}steps:/)[0], /\n {4}if: \$\{\{ !cancelled\(\) && \(needs\.changes\.outputs\.code == 'true' \|\| needs\.changes\.result != 'success' \|\| github\.run_attempt > 1\) \}\}\n/)
  assert.equal(WORKFLOW.match(/^ {4}strategy:/gm).length, WORKFLOW.match(/^ {6}fail-fast: false/gm).length)
})

test('a test that failed and passed in the run\'s second try is written down once, by name', async () => {
  const w = world(), leg = 'unit (raptor 3/10)', name = 'unit-raptor-3of10'
  const one = await w.go(1, 1, 0, [failed(leg, 0), job('build', 0)], { [name]: unit(0, { 'g > t': 'failed', 'g > u': 'passed' }) })
  assert.deepEqual(said(one), []); assert.deepEqual(one.kept.failed.map(f => f.say), ['raptor, src/a.test.ts: "g › t"', `the part "${leg}", step "Test"`], 'the test, and the part it stood in')
  const two = await w.go(1, 2, 20, [job(leg, 20), job('build', 0)], { [name]: unit(20, { 'g > t': 'passed', 'g > u': 'passed' }) })
  assert.deepEqual(said(two), ['raptor, src/a.test.ts: "g › t"', `the part "${leg}", step "Test"`])
  const three = await w.go(2, 1, 60, [job(leg, 60)], { [name]: unit(60, { 'g > t': 'passed' }) })
  assert.deepEqual(said(three), [], 'main\'s run of the same files does not write it down again')
})

test('a part that passed says nothing of a test: the test needs its own pass', async () => {
  const leg = 'unit (raptor 3/10)', name = 'unit-raptor-3of10', tests = r => said(r).filter(s => !s.startsWith('the part'))
  const after = async reports => { const w = world(); await w.go(1, 1, 0, [failed(leg, 0)], { [name]: unit(0, { t: 'failed' }) }); return tests(await w.go(1, 2, 20, [job(leg, 20)], reports)) }
  assert.deepEqual(await after({}), [], 'no report')
  assert.deepEqual(await after({ [name]: unit(20, { t: 'skipped' }) }), [], 'switched off')
  assert.deepEqual(await after({ [name]: unit(20, { 'other > t': 'passed' }) }), [], 'the same title in another group')
  assert.deepEqual(await after({ [name]: unit(20, { t: 'passed' }, 'src/z.test.ts') }), [], 'the same name in another file')
  assert.equal((await after({ [name]: unit(20, { t: 'passed' }) })).length, 1)
})

test('the other project\'s pass is not this one\'s', async () => {
  const w = world()
  await w.go(1, 1, 0, [failed('geometry (lw-phone 1/2)', 0)], { 'geometry-lw-phone-1of2': browser(0, { t: 'unexpected' }) })
  assert.deepEqual(said(await w.go(2, 1, 20, [job('geometry (lw-desktop 1/2)', 20)], { 'geometry-lw-desktop-1of2': browser(20, { t: 'expected' }, 'lw-desktop') })), [])
  assert.deepEqual(said(await w.go(3, 1, 40, [job('code check', 40)], { 'geometry-lw-phone-1of2': browser(40, { t: 'expected' }) })), ['lw-phone, e2e/x.spec.ts: "a group › t"'], 'and a later run of the same app files counts as a later try does')
})

test('a browser test that passed on its one retry is written down at once, and once', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', reports = { 'geometry-lw-phone-1of2': browser(0, { t: 'flaky' }) }
  assert.deepEqual(said(await w.go(1, 1, 0, [job(leg, 0), failed('build', 0)], reports)), ['lw-phone, e2e/x.spec.ts: "a group › t"'])
  const two = await w.go(1, 2, 20, [job(leg, 0), job('build', 20)], reports)
  assert.deepEqual(said(two), ['the part "build", step "Test"'], 'the second try carries the leg over: the same retry is not a second one')
  assert.deepEqual(w.files.filter(f => f.name.startsWith('unsteady-try-')).map(f => [f.name, f.what.found.length]), [['unsteady-try-1', 1], ['unsteady-try-2', 1]], 'each try keeps its own')
})

test('a part with no report is written down by its step, and only that step\'s own pass counts', async () => {
  const w = world()
  await w.go(1, 1, 0, [failed('tracker (smoke)', 0, 'Smoke')])
  assert.deepEqual(said(await w.go(1, 2, 20, [failed('tracker (smoke)', 20, 'Probes')])), [], 'the step Smoke never ran')
  const other = job('tracker (smoke)', 40, { steps: [{ name: 'Smoke', conclusion: 'success' }, { name: 'Probes', conclusion: 'skipped' }] })
  assert.deepEqual(said(await w.go(1, 3, 40, [other])), ['the part "tracker (smoke)", step "Smoke"'])
})

test('"then" means in a try begun after the failure was over: before it, or beside it, is none', async () => {
  const leg = 'unit (raptor 3/10)', name = 'unit-raptor-3of10'
  const before = world(); await before.go(2, 1, 30, [failed(leg, 30)], { [name]: unit(30, { t: 'failed' }) })
  assert.deepEqual(said(await before.go(1, 1, 10, [job(leg, 10)], { [name]: unit(10, { t: 'passed' }) })), [], 'a pass from before')
  /* the readers' cases: one run installs well in minute 3 of a part that ends in minute 20, another fails its install in minute 10; and two runs at once */
  const w = world(), install = [{ name: 'Install', conclusion: 'success' }]
  await w.go(1, 1, 9, [failed('build', 9, 'Install')])
  assert.deepEqual(said(await w.go(2, 1, 2, [job('build', 2, { completed_at: at(20), steps: install })])), [])
  await w.go(3, 1, 0, [failed(leg, 0)], { [name]: unit(8, { t: 'failed' }) })
  assert.deepEqual(said(await w.go(4, 1, 1, [job(leg, 1)], { [name]: unit(2, { t: 'passed' }) })), [], 'began before the failure was over, passed before it')
  assert.deepEqual(said(await w.go(5, 1, 0, [job(leg, 0)], { [name]: unit(12, { t: 'passed' }) })), [], 'began beside it, passed after it: no clock orders two machines')
  assert.ok(said(await w.go(6, 1, 13, [job(leg, 13)], { [name]: unit(13, { t: 'passed' }) })).includes('raptor, src/a.test.ts: "t"'))
})

test('a report kept before this try began is an earlier try\'s: the part\'s own step is named, and its old pass answers nothing', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', name = 'geometry-lw-phone-1of2', left = { [name]: browser(0, { t: 'flaky', u: 'unexpected', v: 'expected' }) }
  await w.go(1, 1, 0, [failed(leg, 0)], left)
  const two = await w.go(1, 2, 20, [failed(leg, 20)], left)
  assert.deepEqual(said(two), []); assert.deepEqual(two.kept.failed.map(f => f.say), [`the part "${leg}", step "Geometry"`], 'the crash, not the old report\'s test')
  const three = await w.go(1, 3, 40, [job(leg, 40, { steps: [{ name: 'Geometry', conclusion: 'success' }] })], { [name]: browser(40, { t: 'expected', u: 'expected', v: 'expected' }) })
  assert.deepEqual(said(three).sort(), ['lw-phone, e2e/x.spec.ts: "a group › u"', `the part "${leg}", step "Geometry"`, `the part "${leg}", step "Geometry"`], 'both tries\' failures of that step')
  const old = own({ began: at(60), jobs: [job('build', 0)], mine: [{ name, created_at: at(44) }], reports: { [name]: browserReport({ v: 'expected' }) } })
  assert.deepEqual([...old.passes], []); assert.deepEqual(old.failed, [])
})

test('a retry that ended switched off is no pass; one that passed also answers an earlier try\'s failure', async () => {
  const w = world(), go = (n, start, how) => w.go(1, n, start, [], { 'geometry-lw-phone-1of2': browser(start, { t: how }) })
  assert.deepEqual(said(await go(1, 0, 'flaky, then off')), [])
  assert.equal(said(await go(2, 20, 'flaky')).length, 2, 'its own retry, and the first try\'s failure')
})

test('a draft\'s file-reading test that fails there and passes in the full check is known by its name', async () => {
  const w = world()
  await w.go(1, 1, 0, [failed('build', 0, 'The tests that only read files')], { 'unit-quick': unit(0, { t: 'failed' }, 'src/leavewar/a.test.ts') })
  assert.deepEqual(said(await w.go(2, 1, 20, [job('unit (leavewar 1/4)', 20)], { 'unit-leavewar-1of4': unit(20, { t: 'passed' }, 'src/leavewar/a.test.ts') })), ['leavewar, src/leavewar/a.test.ts: "t"'])
})

test('whichever try it was, the 11th or the 50th, a new run finds its failure', async () => {
  for (const n of [6, 11, 50]) { const w = world(); await w.go(1, n, 0, [failed('build', 0)]); assert.equal(said(await w.go(2, 1, 20, [job('build', 20)])).length, 1, `try ${n}`) }
})

test('a find twenty days on leaves what the run kept before as it was', async () => {
  const w = world(), days = 20 * 24 * 60
  await w.go(1, 1, 0, [failed('build', 0)]); await w.go(1, 2, 20, [job('build', 20)])
  const was = structuredClone(w.files.filter(f => f.name.startsWith('unsteady-try-')))
  await w.go(1, 3, days, [failed('code check', days)]); await w.go(1, 4, days + 20, [job('code check', days + 20)])
  const now = w.files.filter(f => f.name.startsWith('unsteady-try-'))
  assert.deepEqual(now.slice(0, was.length), was); assert.equal(now.length, 4)
})

test('a failed test, its step, the guard\'s step and another step of the guard: each is named, none left out as a repeat', async () => {
  const w = world(), leg = 'unit (raptor 3/10)', name = 'unit-raptor-3of10', gather = 'Gather the browser reports'
  await w.go(1, 1, 0, [failed(leg, 0), job(HELD, 6, { conclusion: 'failure', steps: [{ name: gather, conclusion: 'failure' }, { name: HELD_STEP, conclusion: 'failure' }] })], { [name]: unit(0, { t: 'failed' }) })
  const whole = job(HELD, 30, { steps: [{ name: gather, conclusion: 'success' }, { name: HELD_STEP, conclusion: 'success' }] })
  assert.deepEqual(said(await w.go(1, 2, 20, [job(leg, 20), whole], { [name]: unit(20, { t: 'passed' }) })), ['raptor, src/a.test.ts: "t"', `the part "${leg}", step "Test"`, `the part "${HELD}", step "${gather}"`, `the part "${HELD}", step "${HELD_STEP}"`])
})

test('the app files\' id moves with an app file and stands still for a note', () => {
  const line = (sha, path) => `100644 blob ${sha.repeat(40)}\t${path}`, z = (...l) => l.join('\0') + '\0'
  const was = appId(z(line('1', 'raptor-port/src/a.ts'), line('2', 'HANDOFF.md'), line('3', '.claude/rules/x.md')))
  assert.match(was, /^[0-9a-f]{40}$/)
  assert.equal(appId(z(line('1', 'raptor-port/src/a.ts'), line('9', 'HANDOFF.md'), line('8', 'raptor-port/docs/new.md'))), was)
  assert.notEqual(appId(z(line('4', 'raptor-port/src/a.ts'), line('2', 'HANDOFF.md'))), was)
  assert.notEqual(appId(z(line('1', 'raptor-port/src/a.ts'), line('5', 'raptor-port/docs/data-model.md'))), was, 'a document a test reads is no note')
})

test('this try\'s failures are on disk before the first question about earlier tries', async () => {
  const order = [], w = world()
  await note({ id: ID, run: 1, attempt: 1, began: at(0), jobs: [failed('build', 0)], mine: [], reports: {}, store: { ...w.store, runs: async () => { order.push('asked'); return [] }, kept: async () => { order.push('asked'); return [] } }, keep: what => order.push(what.failed.length) })
  assert.deepEqual(order.slice(0, 2), [1, 'asked'])
})

test('what GitHub does not answer: what was read is still written down, with a word on what was not', async () => {
  const name = 'geometry-lw-phone-1of2', now = { id: ID, run: 1, attempt: 2, began: at(0), jobs: [failed('build', 0)], mine: [{ name, created_at: at(4) }], reports: { [name]: browserReport({ t: 'flaky' }) }, keep: () => {} }
  const dead = await note({ ...now, store: { runs: async () => null, kept: async () => null, open: async () => null } })
  assert.equal(said(dead).length, 1); assert.equal(dead.kept.failed.length, 1); assert.deepEqual(dead.unread, ['the earlier runs of these files'])
  const half = await note({ ...now, store: { runs: async () => [7], kept: async () => null, open: async () => null } })
  assert.equal(said(half).length, 1); assert.deepEqual(half.unread, ['the files an earlier run kept'])
  const shut = await note({ ...now, store: { runs: async () => [7], kept: async () => [{ name: tryName(1) }], open: async () => null } })
  assert.equal(said(shut).length, 1); assert.deepEqual(shut.unread, ['the failures of an earlier try'])
  const odd = await note({ ...now, store: { runs: async () => [7], kept: async () => [{ name: tryName(1) }], open: async () => ({ failed: 'x', found: [{ key: 4 }, null] }) } })
  assert.equal(said(odd).length, 1, 'a file that is not one of ours is left aside'); assert.deepEqual(odd.unread, ['the failures of an earlier try'])
  const blind = await note({ ...now, mine: null, store: { runs: async () => [], kept: async () => [], open: async () => null } })
  assert.deepEqual(blind.kept.failed.map(f => f.say), ['the part "build", step "Test"'], 'with no list of its kept files the parts alone speak'); assert.deepEqual(blind.unread, ["this run's kept files"])
  const other = await note({ ...now, jobs: [job('build', 0)], store: { runs: async () => [7], kept: async run => (run === 7 ? [{ name: tryName(1) }] : []), open: async () => ({ id: 'b'.repeat(40), run: 7, attempt: 1, began: at(-60), failed: [{ key: '["part","build","Test"]', say: 'x', over: at(-50) }], found: [] }) } })
  assert.equal(said(other).length, 1, 'a try of other app files answers nothing')
})

test('a run\'s own earlier tries are read from the list already had: a second question unanswered loses nothing', async () => {
  const one = { id: ID, run: 1, attempt: 1, began: at(0), failed: [{ key: '["part","build","Test"]', say: 'x', over: at(5) }], found: [] }
  const r = await note({ id: ID, run: 1, attempt: 2, began: at(20), jobs: [job('build', 20)], mine: [{ name: tryName(1), created_at: at(9) }], reports: {}, keep: () => {}, store: { runs: async () => [], kept: async () => null, open: async () => one } })
  assert.deepEqual(said(r), ['x']); assert.deepEqual(r.unread, [])
})

test('a report GitHub lists and the download did not bring, or the other way round, is told', async () => {
  const name = 'unit-quick', go = (mine, reports) => note({ id: ID, run: 1, attempt: 2, began: at(20), jobs: [], mine, reports, keep: () => {}, store: { runs: async () => [], kept: async () => [], open: async () => null } }).then(r => r.unread)
  assert.deepEqual(await go([{ name, created_at: at(24) }], {}), ['a test report of this try']); assert.deepEqual(await go([], { [name]: unitReport({ t: 'failed' }) }), ['a test report of this try'])
  assert.deepEqual(await go([{ name, created_at: at(24) }, { name: 'app-x', created_at: at(24) }], { [name]: unitReport({ t: 'failed' }) }), [], 'another kept file is no report'); assert.deepEqual(await go([{ name, created_at: at(4) }], {}), [], 'one an earlier try left is not missed')
})

test('at most six questions stand at once', async () => {
  let open = 0, most = 0
  const slow = async v => { most = Math.max(most, ++open); await new Promise(z => setTimeout(z, 1)); open--; return v }
  await note({ id: ID, run: 99, attempt: 1, began: at(0), jobs: [], mine: null, reports: {}, keep: () => {}, store: { runs: () => slow(Array.from({ length: 40 }, (_, i) => i)), kept: () => slow([{ name: tryName(1) }, { name: tryName(2) }]), open: () => slow(null) } })
  assert.equal(most, 6)
})

test('a name can neither give GitHub a command nor break the page', () => {
  assert.equal(calm('leave > sick\n::error::b\r`c`'), 'leave > sick ::error::b `c`', 'the name whole, on one line')
  for (const c of ['\n', '\r', '\u0085', '\u2028', '\u2029']) assert.equal(calm(`a${c}b`), 'a b')
  assert.equal(onPage('a\n`c`|<img> [x](y)'), 'a &#96;c&#96;&#124;&#60;img&#62; &#91;x&#93;(y)')
  for (const c of '&*_\\#~@!') assert.equal(onPage(c), `&#${c.charCodeAt(0)};`)
  assert.ok(calm('x'.repeat(900)).length <= 400)
})

test('the list counts each once, however many tries hold it, says when it was last, and leaves out what is too old', () => {
  const e = (name, run, when) => ({ key: name, say: name, run, attempt: 1, over: at(when) }), t = (began, ...found) => ({ began: at(began), found })
  const tries = [t(5, e('a', 1, 0), e('b', 1, 0)), t(5, e('a', 1, 0)), t(70, e('a', 2, 60))]
  assert.deepEqual(tally(tries).map(g => [g.say, g.times, g.last]), [['a', 2, at(60)], ['b', 1, at(0)]])
  assert.deepEqual(tally(tries, Date.parse(at(60))).map(g => [g.say, g.times]), [['a', 1]])
})

/** the script itself, GitHub's answers given: [[a part of the question, the answer], …] */
function script(args, answers = [], reports = {}, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'unsteady-')), f = n => join(dir, n)
  try {
    mkdirSync(f('reports')); for (const n of ['asked', 'output', 'page']) writeFileSync(f(n), '')
    writeFileSync(f('says'), JSON.stringify(answers))
    for (const [leg, r] of Object.entries(reports)) writeFileSync(join(f('reports'), leg + '.json'), JSON.stringify(r))
    const r = spawnSync(process.execPath, ['--import', new URL('./gh-stand-in.mjs', import.meta.url).href, fileURLToPath(new URL('./unsteady.mjs', import.meta.url)), ...args],
      { cwd: dir, encoding: 'utf8', env: { ...process.env, GH_STAND_IN: f('asked'), GH_STAND_IN_SAYS: f('says'), REPO: 'o/r', RUN: '5', ATTEMPT: '1', GITHUB_OUTPUT: f('output'), GITHUB_STEP_SUMMARY: f('page'), ...env } })
    const read = n => (existsSync(f(n)) ? readFileSync(f(n), 'utf8') : null)
    return { status: r.status, out: r.stdout, asked: read('asked'), output: read('output'), page: read('page'), app: read('kept/app.txt'), kept: JSON.parse(read('kept/try.json')), found: read('kept/found.txt') }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}
const NOTE = ['note', 'reports', 'kept'], BEGAN = ['/attempts/1', { run_started_at: at(0) }], none = { artifacts: [] }
const jobsAre = (...jobs) => ['/attempts/1/jobs', { jobs }]
const file = (name, minute, head = 1, over = {}) => ({ name, expired: false, created_at: at(minute), workflow_run: { id: 77, repository_id: 1, head_repository_id: head }, ...over })

test('the script ends well whatever happens, and says that it could not look', () => {
  const r = script(NOTE)
  assert.equal(r.status, 0); assert.match(r.out, /::warning::.*could not/); assert.equal(r.kept, null)
  assert.match(r.asked, /runs\/5\/attempts\/1\/jobs/)
})

test('the script: the id of the app files goes to its output and to a file', () => {
  const r = script(['id', 'kept'])
  assert.equal(r.status, 0); assert.match(r.output, /^id=[0-9a-f]{40}\n$/); assert.equal(`id=${r.app}`, r.output)
})

test('the script: what it found goes to its files, the page and the log, and a test\'s name can begin no command there', () => {
  const name = 'geometry-lw-phone-1of2', r = script(NOTE, [jobsAre(failed('build', 0)), BEGAN, ['runs/5/artifacts', { artifacts: [file(name, 4)] }], ['/artifacts?', none]], { [name]: browserReport({ 'odd\n::error::<b>name': 'flaky' }) })
  assert.equal(r.status, 0); assert.equal(r.found, '1\n')
  assert.equal(r.kept.failed.length, 1); assert.equal(r.kept.found.length, 1); assert.equal(r.kept.run, 5)
  assert.ok(!/^::error::/m.test(r.out), r.out); assert.match(r.out, /^::warning title=Failed then passed::.*odd ::error::<b>name/m)
  assert.match(r.page, /\*\*Tests\*\*\n\n- .*odd ::error::&#60;b&#62;name/)
  const quiet = script(NOTE, [jobsAre(job('build', 0)), BEGAN, ['/artifacts?', none]])
  assert.equal(quiet.kept, null); assert.equal(quiet.found, null); assert.equal(quiet.page, '')
})

test('the script: a part cut off at its own limit is in the file it keeps', () => {
  const cut = job('tracker (smoke)', 0, { conclusion: 'cancelled', steps: [{ name: 'Smoke', conclusion: 'cancelled' }] })
  assert.deepEqual(script(NOTE, [jobsAre(cut), BEGAN, ['/artifacts?', none]]).kept.failed.map(f => f.say), ['the part "tracker (smoke)", step "Smoke"'])
})

test('the script: a file kept by a run of a stranger\'s copy, or gone, is never opened', () => {
  const go = (marker, its) => script(NOTE, [jobsAre(job('build', 0)), BEGAN, ['runs/77/artifacts', { artifacts: [its] }], ['name=app-', { artifacts: [marker] }], ['/artifacts?', none]]).asked
  const id = `app-${script(['id', 'kept']).app.trim()}`, ours = file(id, 0), its = file(tryName(1), 0)
  assert.match(go(ours, its), /run download 77/, 'our own is')
  assert.doesNotMatch(go(file(id, 0, 2), its), /run download/); assert.doesNotMatch(go(ours, file(tryName(1), 0, 2)), /run download/)
  assert.doesNotMatch(go({ ...ours, expired: true }, its), /run download/); assert.doesNotMatch(go(ours, { ...its, expired: true }), /run download/)
})

test('deploy.yml: the job is no part of any verdict, can never turn a run red, and writes over nothing with content', () => {
  const lines = WORKFLOW.split(/\r?\n/), from = lines.indexOf('  failed-then-passed:')
  assert.ok(from > 0, 'the job is there')
  const to = lines.findIndex((l, i) => i > from && /^ {2}[\w-]+:$/.test(l)), its = lines.slice(from + 1, to < 0 ? undefined : to).filter(l => !/^\s*#/.test(l))
  assert.ok(its.includes('    name: failed then passed'), 'its name is written out')
  assert.ok(its.includes('    continue-on-error: true'), 'on the job itself')
  const rights = its.indexOf('    permissions:')
  assert.deepEqual(its.slice(rights + 1, rights + 4), ['      contents: read', '      actions: read', '    runs-on: ubuntu-latest'], 'it may read, and no more')
  /* and on each step: the early link reads GitHub's list of the parts, where a job that failed could stand as failed though its run is green */
  const steps = its.join('\n').trimEnd().split(/\n {6}- /).slice(1)
  assert.equal(steps.length, 7)
  for (const s of steps) assert.match(s, /\n {8}continue-on-error: true(?:\n|$)/, s)
  /* a job cut off at its limit stands as cancelled in that list: each step that asks somebody has a limit of its own, all together under the job's */
  const limits = steps.map(s => Number(/\n {8}timeout-minutes: (\d+)\n/.exec(s)?.[1] ?? 0)), whole = Number(/^ {4}timeout-minutes: (\d+)$/m.exec(its.join('\n'))[1])
  assert.deepEqual(limits, [1, 1, 1, 1, 5, 1, 1]); assert.ok(limits.reduce((a, b) => a + b) + 3 < whole)
  const [, app, marker, gather, noted, tried, found] = steps
  assert.match(app, /\n {8}id: app\n[\s\S]*\n {8}run: node raptor-port\/scripts\/ci\/unsteady\.mjs id kept$/)
  assert.match(marker, /\n {8}if: always\(\) && steps\.app\.outputs\.id\n[\s\S]*\n {10}name: app-\$\{\{ steps\.app\.outputs\.id \}\}\n {10}path: kept\/app\.txt\n {10}overwrite: true\n {10}retention-days: 14$/)
  assert.match(gather, /\n {10}pattern: '\{unit,geometry\}-\*'\n/)
  assert.match(noted, /\n {8}timeout-minutes: 5\n[\s\S]*\n {8}run: node raptor-port\/scripts\/ci\/unsteady\.mjs note reports kept$/)
  assert.match(tried, /\n {10}name: unsteady-try-\$\{\{ github\.run_attempt \}\}\n {10}path: kept\/try\.json\n {10}if-no-files-found: ignore\n {10}retention-days: 90$/)
  assert.ok(!tried.includes('overwrite'), 'a try\'s file is never written over')
  assert.match(found, /\n {10}name: failed-then-passed\n {10}path: kept\/found\.txt\n {10}if-no-files-found: ignore\n {10}overwrite: true\n {10}retention-days: 90$/)
  for (const s of [steps[0], app, marker, gather, noted, tried, found]) assert.match(s, /\n {8}if: always\(\)(?:\n| && )/, 'a cancelled run\'s real failures are kept too: ' + s)
  const needs = its.find(l => l.startsWith('    needs:'))
  for (const n of ['changes', 'build', 'unit', 'geometry', 'held-by-runners', 'tracker', 'code-check']) assert.ok(needs.includes(n), n)
  assert.ok(!needs.includes('checks-passed'))
  assert.deepEqual(lines.filter(l => /^ {4}needs:/.test(l) && l.includes('failed-then-passed')), [], 'nothing waits for it')
})

test('deploy.yml: a report\'s file is kept under its own name, and keeping a draft\'s can cost no run', () => {
  const quick = WORKFLOW.slice(WORKFLOW.indexOf('- name: Keep their report')).split(/\n {6}- /)[0]
  assert.match(quick, /\n {8}continue-on-error: true\n/)
  assert.match(quick, /\n {8}if: \$\{\{ !cancelled\(\) && needs\.changes\.outputs\.quick == 'true' \}\}\n/)
  assert.match(quick, /\n {10}name: unit-quick\n {10}path: raptor-port\/results\/unit-quick\.json\n/)
  assert.equal(WORKFLOW.match(/name: \$\{\{ steps\.test\.outputs\.leg \}\}\n {10}path: raptor-port\/results\/\$\{\{ steps\.test\.outputs\.leg \}\}\.json\n/g).length, 2)
  assert.match(readFileSync(fileURLToPath(new URL('./reading-tests.mjs', import.meta.url)), 'utf8'), /--outputFile\.json=results\/unit-quick\.json/)
})
