/* The tests of unsteady.mjs (28 Dec 26, [CHECKS-EACH-MERGE] step 1): what failed and then passed with no app file changed is
 * written down by name, once, and a pass of something else is never taken for it.
 *
 * Run alone: node --test raptor-port/scripts/ci/unsteady.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { appId, calm, jobOfLeg, limitsOf, note, onPage, partsOf, testsOf, tally, FILE_ITSELF, RECORD } from './unsteady.mjs'

const WORKFLOW = readFileSync(fileURLToPath(new URL('../../../.github/workflows/deploy.yml', import.meta.url)), 'utf8')
const at = m => new Date(Date.parse('2026-12-28T06:00:00Z') + m * 60_000).toISOString().replace('.000', '')
const ID = 'a'.repeat(40)
let ids = 100
const job = (name, start, over = {}) => ({ id: ++ids, name, status: 'completed', conclusion: 'success', started_at: at(start), completed_at: at(start + 5), steps: [{ name: 'Install', conclusion: 'success' }, { name: 'Test', conclusion: 'success' }], ...over })
const HELD = 'held by the runners', HELD_STEP = 'Every test the register names ran and passed'
const failed = (name, start, step = name.startsWith('geometry') ? 'Geometry' : name === HELD ? HELD_STEP : 'Test') => job(name, start, { conclusion: 'failure', steps: [{ name: 'Install', conclusion: 'success' }, { name: step, conclusion: 'failure' }, { name: 'After', conclusion: 'skipped' }] })
/** a unit report: { 'group > title': 'passed' | 'failed' }, all of one file */
const unit = (start, tests, file = 'src/a.test.ts', over = {}) => ({ testResults: [{ endTime: Date.parse(at(start)) + 60_000, name: '/home/runner/work/Raptor/Raptor/raptor-port/' + file, status: Object.values(tests).includes('failed') ? 'failed' : 'passed',
  assertionResults: Object.entries(tests).map(([n, status]) => ({ ancestorTitles: n.split(' > ').slice(0, -1), title: n.split(' > ').at(-1), status })), ...over }] })
/** a browser report: { title: 'expected' | 'unexpected' | 'flaky' | 'skipped' }, inside one group; its tries as Playwright gives them */
const TRIES = { expected: ['passed'], unexpected: ['failed', 'failed'], flaky: ['failed', 'passed'], skipped: ['skipped'], 'flaky, then off': ['failed', 'skipped'] }
const cased = (start, status, projectName) => ({ projectName, status: status.split(',')[0], expectedStatus: TRIES[status].at(-1) === 'skipped' ? 'skipped' : 'passed',
  results: TRIES[status].map((s, i) => ({ status: s, startTime: at(start + i), duration: 30_000 })) })
const browser = (start, tests, project = 'lw-phone') => ({ config: { rootDir: '/__w/Raptor/Raptor/raptor-port/e2e' }, suites: [{ title: 'x.spec.ts', file: 'x.spec.ts', specs: [],
  suites: [{ title: 'a group', file: 'x.spec.ts', specs: Object.entries(tests).map(([title, status]) => ({ title, file: 'x.spec.ts', tests: [cased(start, status, project)] })) }] }] })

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
const said = r => (r.fresh ?? []).map(e => e.say), untimed = l => l.map(({ at: ended, ...t }) => (assert.ok(Date.parse(ended) > 0), t))

test('a leg\'s report belongs to the job of that name, as deploy.yml names them', () => {
  assert.equal(jobOfLeg('unit-raptor-3of10'), 'unit (raptor 3/10)')
  assert.equal(jobOfLeg('geometry-raptor-part1of5'), 'geometry (raptor 1/5)')
  assert.equal(jobOfLeg('geometry-lw-phone-2of2'), 'geometry (lw-phone 2/2)')
  assert.equal(jobOfLeg('unit-leavewar-all'), 'unit (leavewar)')
  assert.equal(jobOfLeg('unit-quick'), 'build')
  assert.equal(jobOfLeg('tested-tree-abc'), null)
})

test('each test is read by project, file and whole name with its groups', () => {
  const u = testsOf('unit-raptor-3of10', unit(0, { 'outer > inner > adds': 'failed', 'outer > other > adds': 'passed', 'outer > off': 'skipped' }))
  assert.deepEqual(untimed(u.filter(t => t.name !== FILE_ITSELF)), [
    { project: 'raptor', file: 'src/a.test.ts', name: 'outer › inner › adds', state: 'failed' }, { project: 'raptor', file: 'src/a.test.ts', name: 'outer › other › adds', state: 'passed' }])
  assert.deepEqual(untimed(testsOf('geometry-lw-phone-1of2', browser(0, { one: 'unexpected', two: 'flaky', three: 'expected', four: 'skipped' }))), [
    { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › one', state: 'failed' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › two', state: 'retried' }, { project: 'lw-phone', file: 'e2e/x.spec.ts', name: 'a group › three', state: 'passed' }])
})

test('a test file that could not be loaded names itself, and one name used twice passes only when both pass', () => {
  const lost = testsOf('unit-raptor-1of10', unit(0, {}, 'src/b.test.ts', { status: 'failed' }))
  assert.deepEqual(untimed(lost), [{ project: 'raptor', file: 'src/b.test.ts', name: FILE_ITSELF, state: 'failed' }])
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

test('a report left by an earlier try, its part having run again and left none, brings its retry and its failures no second time', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', left = { 'geometry-lw-phone-1of2': browser(0, { t: 'flaky', u: 'unexpected' }) }
  await w.go(1, 1, [failed(leg, 0)], left)
  assert.deepEqual(said(await w.go(1, 2, [failed(leg, 20)], left)), [])
})

test('a retry that ended switched off is no pass; one that passed also answers an earlier try\'s failure', async () => {
  const w = world(), leg = 'geometry (lw-phone 1/2)', go = (n, start, how) => w.go(1, n, [failed(leg, start)], { 'geometry-lw-phone-1of2': browser(start, { t: how }) })
  assert.deepEqual(said(await go(1, 0, 'flaky, then off')), [])
  assert.equal(said(await go(2, 20, 'flaky')).length, 2, 'its own retry, and the first try\'s failure')
})

test('two runs at once: "then" is told by when each result ended, not by which run began first', async () => {
  const w = world(), leg = 'unit (raptor 3/10)', late = unit(8, { t: 'failed' })
  await w.go(1, 1, [failed(leg, 0)], { 'unit-raptor-3of10': late })
  assert.deepEqual(said(await w.go(2, 1, [job(leg, 1)], { 'unit-raptor-3of10': unit(2, { t: 'passed' }) })), [], 'began later, passed before the failure')
  assert.equal(said(await w.go(3, 1, [job(leg, 0)], { 'unit-raptor-3of10': unit(12, { t: 'passed' }) })).length, 1, 'began with it, passed after it')
})

test('a draft\'s file-reading test that fails there and passes in the full check is known by its name', async () => {
  const w = world()
  await w.go(1, 1, [failed('build', 0, 'The tests that only read files')], { 'unit-quick': unit(0, { t: 'failed' }, 'src/leavewar/a.test.ts') })
  assert.deepEqual(said(await w.go(2, 1, [job('unit (leavewar 1/4)', 20)], { 'unit-leavewar-1of4': unit(20, { t: 'passed' }, 'src/leavewar/a.test.ts') })), ['leavewar, src/leavewar/a.test.ts: "t"'])
})

test('a failure of the sixth try is found by a new run, and one beside a failed test is not hidden by it', async () => {
  const w = world(), leg = 'unit (raptor 3/10)'
  await w.go(1, 6, [failed('build', 0)])
  assert.equal(said(await w.go(2, 1, [job('build', 20)])).length, 1)
  await w.go(3, 1, [failed(leg, 30), failed(HELD, 31, 'Gather the browser reports')], { 'unit-raptor-3of10': unit(30, { t: 'failed' }) })
  const all = job(HELD, 50, { steps: [{ name: 'Gather the browser reports', conclusion: 'success' }, { name: HELD_STEP, conclusion: 'success' }] })
  assert.deepEqual(said(await w.go(3, 2, [job(leg, 45), all], { 'unit-raptor-3of10': unit(45, { t: 'passed' }) })), ['raptor, src/a.test.ts: "t"', 'the part "held by the runners", step "Gather the browser reports"'])
})

test('the guard that only repeats a failed leg is not named besides it; failing by itself it is', async () => {
  const w = world(), leg = 'unit (raptor 3/10)', held = HELD, whole = start => job(held, start, { steps: [{ name: HELD_STEP, conclusion: 'success' }] })
  await w.go(1, 1, [failed(leg, 0), failed(held, 10)], { 'unit-raptor-3of10': unit(0, { t: 'failed' }) })
  assert.deepEqual(said(await w.go(1, 2, [job(leg, 20), whole(30)], { 'unit-raptor-3of10': unit(20, { t: 'passed' }) })), ['raptor, src/a.test.ts: "t"'])
  await w.go(2, 1, [failed(held, 50)])
  assert.deepEqual(said(await w.go(2, 2, [whole(60)])), [`the part "held by the runners", step "${HELD_STEP}"`])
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
  const list = await note({ ...now, store: { named: async n => (n === RECORD ? [{ run: 1, name: n }] : []), open: async () => ({ entries: {} }) } })
  assert.equal(list.log, null, 'its own record in another shape is not written over'); assert.ok(list.unread.length)
  const asked = []; await note({ ...now, store: { named: async (n, since) => { asked.push([n, since]); return [] }, open: async () => null } })
  assert.ok(asked.find(([n]) => n === RECORD)[1] > Date.now() - 16 * 24 * 3600_000, 'only records young enough to hold it are asked for')
  const odd = await note({ ...now, store: { named: async n => [{ run: 7, name: n }], open: async () => ({ failures: 'x', entries: [{ key: 4 }, null] }) } })
  assert.equal(said(odd).length, 1, 'a record that is not one of ours is left aside')
})

test('a name can neither give GitHub a command nor break the page', () => {
  assert.equal(calm('leave > sick\n::error::b\r`c`'), 'leave > sick ::error::b `c`', 'the name whole, on one line')
  assert.equal(onPage('a\n`c`|<img> [x](y)'), 'a &#96;c&#96;&#124;&#60;img&#62; &#91;x&#93;(y)')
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

/** the script itself, GitHub's answers given: [[a part of the question, the answer], …] */
function script(answers, reports = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'unsteady-')), f = n => join(dir, n)
  try {
    mkdirSync(f('reports')); for (const n of ['asked', 'output', 'page']) writeFileSync(f(n), '')
    writeFileSync(f('says'), JSON.stringify(answers))
    for (const [leg, r] of Object.entries(reports)) writeFileSync(join(f('reports'), leg + '.json'), JSON.stringify(r))
    const r = spawnSync(process.execPath, ['--import', new URL('./gh-stand-in.mjs', import.meta.url).href, fileURLToPath(new URL('./unsteady.mjs', import.meta.url)), 'note', f('reports'), f('out')],
      { cwd: dir, encoding: 'utf8', env: { ...process.env, GH_STAND_IN: f('asked'), GH_STAND_IN_SAYS: f('says'), REPO: 'o/r', RUN: '5', ATTEMPT: '1', GITHUB_OUTPUT: f('output'), GITHUB_STEP_SUMMARY: f('page') } })
    const read = n => (existsSync(f(n)) ? readFileSync(f(n), 'utf8') : null)
    return { status: r.status, out: r.stdout, asked: read('asked'), output: read('output'), page: read('page'), failed: read('out/failed/failed.json'), log: read('out/log/unsteady-tests.json') }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}
const none = { artifacts: [] }

test('the script: what it found goes to its files, its output, the page and the log, and a test\'s name can begin no command there', () => {
  const leg = 'geometry (lw-phone 1/2)', r = script([['/attempts/1/jobs', { jobs: [job(leg, 0), failed('build', 0)] }], ['/artifacts?', none]],
    { 'geometry-lw-phone-1of2': browser(0, { 'odd\n::error::<b>name': 'flaky' }) })
  assert.equal(r.status, 0)
  assert.match(r.output, /^name=failed-[0-9a-f]{40}-1\nfailed=true\nlog=true\n$/)
  assert.equal(JSON.parse(r.failed).failures.length, 1); assert.equal(JSON.parse(r.log).entries.length, 1)
  assert.ok(!/^::error::/m.test(r.out), r.out); assert.match(r.out, /^::warning title=Failed then passed::.*odd ::error::<b>name/m)
  assert.match(r.page, /odd ::error::&#60;b&#62;name/)
  const quiet = script([['/attempts/1/jobs', { jobs: [job(leg, 0)] }], ['/artifacts?', none]])
  assert.match(quiet.output, /\nfailed=false\nlog=false\n$/); assert.equal(quiet.failed, null); assert.equal(quiet.log, null); assert.equal(quiet.page, '')
})

test('the script: a file kept by a run of a stranger\'s copy is never opened', () => {
  const kept = (name, head) => ({ artifacts: [{ name, expired: false, created_at: new Date().toISOString(), workflow_run: { id: 77, repository_id: 1, head_repository_id: head } }] })
  const tree = appId(spawnSync('git', ['ls-tree', '-r', '-z', 'HEAD'], { cwd: fileURLToPath(new URL('../../..', import.meta.url)), encoding: 'utf8', maxBuffer: 1 << 28 }).stdout)
  const go = head => script([['/attempts/1/jobs', { jobs: [job('build', 0)] }], ['-1&per_page', kept(`failed-${tree}-1`, head)], ['/artifacts?', none]]).asked
  assert.match(go(1), /run download 77/, 'our own is'); assert.doesNotMatch(go(2), /run download/)
})

test('deploy.yml: the job is no part of any verdict and can never turn a run red', () => {
  const lines = WORKFLOW.split(/\r?\n/), from = lines.indexOf('  failed-then-passed:')
  assert.ok(from > 0, 'the job is there')
  const to = lines.findIndex((l, i) => i > from && /^ {2}[\w-]+:$/.test(l)), its = lines.slice(from + 1, to < 0 ? undefined : to).filter(l => !/^\s*#/.test(l))
  assert.ok(its.includes('    name: failed then passed'), 'its name is written out')
  assert.ok(its.includes('    continue-on-error: true'), 'on the job itself, not on a step')
  const rights = its.indexOf('    permissions:')
  assert.deepEqual(its.slice(rights + 1, rights + 4), ['      contents: read', '      actions: read', '    runs-on: ubuntu-latest'], 'it may read, and no more')
  /* GitHub may list a job that failed as failed though its run is green, and the early link reads that list */
  const steps = its.join('\n').split(/\n {6}- /).slice(1)
  assert.equal(steps.length, 5)
  for (const s of steps) assert.match(s, /\n {8}continue-on-error: true(?:\n|$)/, s)
  assert.match(steps[2], /\n {8}timeout-minutes: 5\n/)
  assert.match(steps[2], /\n {8}run: node raptor-port\/scripts\/ci\/unsteady\.mjs note reports kept$/)
  assert.match(steps[3], /\n {8}if: steps\.note\.outputs\.failed == 'true'\n[\s\S]*name: \$\{\{ steps\.note\.outputs\.name \}\}\n {10}path: kept\/failed\/failed\.json\n[\s\S]*retention-days: 14/)
  assert.match(steps[4], /\n {8}if: steps\.note\.outputs\.log == 'true'\n[\s\S]*name: unsteady-tests\n {10}path: kept\/log\/unsteady-tests\.json\n[\s\S]*retention-days: 90/)
  assert.ok(its.some(l => l.startsWith('    if: always()')), 'whatever the parts did')
  const needs = its.find(l => l.startsWith('    needs:'))
  for (const n of ['changes', 'build', 'unit', 'geometry', 'held-by-runners', 'tracker', 'code-check']) assert.ok(needs.includes(n), n)
  assert.ok(!needs.includes('checks-passed'))
  assert.deepEqual(lines.filter(l => /^ {4}needs:/.test(l) && l.includes('failed-then-passed')), [], 'nothing waits for it')
})
