/* The tests of early-link.mjs (28 Dec 26, [MAIN-REPEAT-RUN]): the link may show a merge before main has tested it again only where
 * every one of six proofs holds. Each proof is broken here by itself, and each answer left unread.
 *
 * Run alone: node --test raptor-port/scripts/ci/early-link.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { asker, prove, still, checked, holds, known, JOBS, RECORD } from './early-link.mjs'

const id = c => c.repeat(40), M = id('a'), BEFORE = id('b'), HEAD = id('c'), TREE = id('d'), LATER = id('e')
const NOW = Date.parse('2026-12-28T06:00:00Z'), REPO = 'o/r'
const hoursAgo = h => new Date(NOW - h * 3600_000).toISOString()
let ids = 1000
const job = (name, over = {}) => ({ id: ++ids, run_id: 11, name, status: 'completed', conclusion: 'success', started_at: hoursAgo(1), ...over })
const run = { path: '.github/workflows/deploy.yml', repository: { full_name: REPO }, run_attempt: 1 }
const pull = (over = {}) => ({ ...run, id: 11, event: 'pull_request', head_branch: 'job', head_sha: HEAD, status: 'completed', conclusion: 'success', head_repository: { full_name: REPO }, ...over })
const push = (over = {}) => ({ ...run, id: 21, event: 'push', head_branch: 'main', head_sha: M, status: 'in_progress', conclusion: null, ...over })
const artifact = (name, over = {}) => ({ id: ++ids, name, expired: false, workflow_run: { id: 11 }, ...over })
const jobs = () => [...JOBS.map(n => job(n)), job('unit (raptor 1/10)'), job('deploy', { conclusion: 'skipped' })]

/** GitHub as it stands for a merge whose link may be updated at once; `over` changes a part of it */
function world(over = {}) {
  const w = {
    commit: { sha: M, tree: { sha: TREE }, parents: [{ sha: BEFORE }, { sha: HEAD }] },
    pulls: [pull()], artifacts: { 11: [artifact('unit-raptor-1of10'), artifact('tested-tree-' + TREE)] }, jobs: { 11: jobs() }, pushes: [push()], tip: M, ...over,
  }
  const asked = []
  const get = async path => {
    asked.push(path)
    if (w.unread?.(path, asked)) return null
    const [where, query = ''] = path.replace('repos/' + REPO + '/', '').split('?'), q = new URLSearchParams(query)
    const paged = (key, all) => { const n = Number(q.get('per_page')), p = Number(q.get('page')); return { total_count: w.total?.(where) ?? all.length, [key]: all.slice((p - 1) * n, p * n) } }
    if (where === 'git/commits/' + M) return w.commit
    if (where === 'git/ref/heads/main') return { object: { sha: w.tip } }
    if (where === 'actions/workflows/deploy.yml/runs') return paged('workflow_runs', q.get('event') === 'push' ? (typeof w.pushes === 'function' ? w.pushes() : w.pushes) : w.pulls)
    const its = /^actions\/runs\/(\d+)\/(artifacts|jobs)$/.exec(where)
    if (its) return paged(its[2], w[its[2]][its[1]] ?? [])
    throw new Error('not expected: ' + path)
  }
  let waited = 0
  return { ask: asker({ repo: REPO, get, sleep: async ms => { waited += ms } }), asked, waited: () => waited }
}
const tried = async (over, more = {}) => { const w = world(over), told = await prove({ sha: M, before: BEFORE, repo: REPO, now: () => NOW, ask: w.ask, ...more }); return { ...w, told, ok: holds(told), last: told.at(-1) } }
const refused = async (over, name, words, more) => { const r = await tried(over, more); assert.equal(r.ok, false, JSON.stringify(r.told)); assert.equal(r.last[0], name, JSON.stringify(r.told)); assert.match(r.last[1].say, words); return r }

test('a merge its pull request tested file for file today: all six hold, in order, and nothing is waited for', async () => {
  const r = await tried()
  assert.equal(r.ok, true, JSON.stringify(r.told))
  assert.deepEqual(r.told.map(([n]) => n), ['1 the merge', '2 its run', '2 its record', '3 its jobs', '4 its age', '5 the repeat', '6 the newest'])
  assert.equal(r.waited(), 0)
})

test('1: a squash, a merge of three, and a merge main did not stand under are refused', async () => {
  const of = (...p) => ({ commit: { sha: M, tree: { sha: TREE }, parents: p.map(sha => ({ sha })) } })
  await refused(of(BEFORE), '1 the merge', /no merge of a pull request/)
  await refused(of(BEFORE, HEAD, LATER), '1 the merge', /3 parent/)
  await refused({}, '1 the merge', /not on its first parent/, { before: LATER })
  await refused({}, '1 the merge', /not on its first parent/, { before: HEAD })
  // a push GitHub names no commit before, and a run that names no merge
  await refused({}, '1 the merge', /not on its first parent/, { before: '' })
  await refused({}, '1 the merge', /no commit is named/, { sha: '' })
})

test('2: the pull request\'s newest commit needs a green run of its own here, and no red one', async () => {
  await refused({ pulls: [] }, '2 its run', /no green run/)
  await refused({ pulls: [pull({ status: 'in_progress', conclusion: null })] }, '2 its run', /no green run/)
  await refused({ pulls: [pull({ conclusion: 'cancelled' })] }, '2 its run', /no green run/)
  await refused({ pulls: [pull({ head_repository: { full_name: 'someone/r' } })] }, '2 its run', /in this repository/)
  await refused({ pulls: [pull({ head_repository: null })] }, '2 its run', /in this repository/)
  for (const conclusion of ['failure', 'timed_out', 'startup_failure', 'action_required']) {
    await refused({ pulls: [pull(), pull({ id: 12, conclusion })] }, '2 its run', new RegExp('ended in ' + conclusion))
  }
  // a cancelled run, or one still going, beside a green one says nothing against the files
  assert.equal((await tried({ pulls: [pull({ id: 12, conclusion: 'cancelled' }), pull({ id: 13, status: 'queued', conclusion: null }), pull()] })).ok, true)
})

test('2: the run\'s record names exactly the merge\'s files: none, two, an old one, another\'s, or a broken one is refused', async () => {
  const kept = (...a) => ({ artifacts: { 11: [artifact('unit-raptor-1of10'), ...a] } })
  await refused(kept(), '2 its record', /no record/)
  await refused(kept(artifact('tested-tree-' + TREE), artifact('tested-tree-' + LATER)), '2 its record', /2 records/)
  await refused(kept(artifact('tested-tree-' + TREE, { expired: true })), '2 its record', /expired/)
  await refused(kept(artifact('tested-tree-' + LATER)), '2 its record', /other files/)
  await refused(kept(artifact('tested-tree-')), '2 its record', /other files/)
  await refused(kept(artifact('tested-tree-' + TREE + '0')), '2 its record', /other files/)
  // of two green runs, the one that tested these files counts, and is the one whose jobs are read
  const old = artifact('tested-tree-' + LATER, { workflow_run: { id: 12 } }), two = { pulls: [pull({ id: 12 }), pull()], artifacts: { 11: [artifact('tested-tree-' + TREE)], 12: [old] }, jobs: { 11: jobs(), 12: [] } }
  assert.equal((await tried(two)).ok, true)
  await refused({ ...two, artifacts: { 11: [], 12: [old] } }, '2 its record', /other files/)
})

/* A draft's quick check (his D4701): green, on the very commit a merge takes, and it has tested next to nothing. */
test('a quick run proves nothing, not even with a record; a full run of the same commit beside it proves the merge', async () => {
  const quickJobs = [job('what changed'), job('build'), job('code check'), job('quick check only'), ...['unit', 'geometry', 'held by the runners', 'tracker (smoke)'].map(n => job(n, { conclusion: 'skipped' }))].map(j => ({ ...j, run_id: 12 }))
  const quick = pull({ id: 12 }), its = (...a) => a.map(name => artifact(name, { workflow_run: { id: 12 } }))
  await refused({ pulls: [quick], artifacts: { 12: its('unsteady') }, jobs: { 12: quickJobs } }, '2 its record', /no record/)
  await refused({ pulls: [quick], artifacts: { 12: its('tested-tree-' + TREE) }, jobs: { 12: quickJobs } }, '3 its jobs', /0 jobs "checks passed"|"held by the runners" is skipped/)
  for (const pulls of [[quick, pull()], [pull(), quick]]) {
    const r = await tried({ pulls, artifacts: { 11: [artifact('tested-tree-' + TREE)], 12: its('unsteady') }, jobs: { 11: jobs(), 12: quickJobs } })
    assert.equal(r.ok, true, JSON.stringify(r.told))
  }
  assert.equal((await tried({ pulls: [pull(), pull({ id: 12, conclusion: 'cancelled' })] })).ok, true)   // a quick run cancelled by the ready mark
  await refused({ pulls: [pull(), pull({ id: 12, conclusion: 'failure' })] }, '2 its run', /ended in failure/)   // a red one: the ordinary wait
})

test('3: a run whose own jobs are not all green or skipped, or that lacks one of the named, is refused', async () => {
  for (const name of JOBS) {
    await refused({ jobs: { 11: jobs().filter(j => j.name !== name) } }, '3 its jobs', new RegExp('0 jobs "' + name.replace(/[()]/g, '.')))
    // a change of notes alone skips them all: it says nothing of the app's files
    await refused({ jobs: { 11: jobs().map(j => (j.name === name ? { ...j, conclusion: 'skipped' } : j)) } }, '3 its jobs', /is skipped/)
  }
  for (const conclusion of ['failure', 'cancelled', 'timed_out']) {
    await refused({ jobs: { 11: jobs().map(j => (j.name.startsWith('unit') ? { ...j, conclusion } : j)) } }, '3 its jobs', new RegExp('"unit .* is ' + conclusion))
  }
  await refused({ jobs: { 11: [...jobs(), job('checks passed')] } }, '3 its jobs', /2 jobs "checks passed"/)
  await refused({ jobs: { 11: [...jobs(), job('geometry', { status: 'in_progress', conclusion: null })] } }, '3 its jobs', /is in_progress/)
})

test('4: a day old, or a start that cannot be, is refused — a run asked for again keeps the old starts', async () => {
  const at = started_at => ({ jobs: { 11: jobs().map((j, i) => (i === 1 ? { ...j, started_at } : j)) } })
  assert.equal((await tried(at(hoursAgo(23.9)))).ok, true)
  await refused(at(hoursAgo(24)), '4 its age', /a day or more/)
  await refused(at(hoursAgo(60)), '4 its age', /a day or more/)
  await refused(at(hoursAgo(-0.1)), '4 its age', /later than now/)
  await refused(at(null), '3 its jobs', /could not be read/); await refused(at('soon'), '4 its age', /says no start/)
})

test('5: main\'s own run of the merge must be listed, and none of it ended in anything but green', async () => {
  for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped']) await refused({ pushes: [push({ status: 'completed', conclusion })] }, '5 the repeat', new RegExp('ended in ' + conclusion))
  await refused({ pushes: [push(), push({ id: 22, status: 'completed', conclusion: 'failure' })] }, '5 the repeat', /ended in failure/)
  assert.equal((await tried({ pushes: [push({ status: 'completed', conclusion: 'success' })] })).ok, true)
  assert.equal((await tried({ pushes: [push({ status: 'queued' })] })).ok, true)
  const none = await refused({ pushes: [] }, '5 the repeat', /not listed/)
  assert.equal(none.waited(), 20_000)
  // the two workflows start with the same push: listed a moment later is listed
  let asks = 0
  assert.equal((await tried({ pushes: () => (++asks < 3 ? [] : [push()]) })).ok, true)
})

test('6: main moved on', async () => { await refused({ tip: LATER }, '6 the newest', /main has moved on/) })

test('a repeat run again hides how it ended before: only its first attempt counts for the early way', async () => {
  for (const over of [{ run_attempt: 2 }, { run_attempt: 2, status: 'completed', conclusion: 'success' }]) {
    await refused({ pushes: [push(over)] }, '5 the repeat', /run again/)
    assert.equal(holds(await still({ sha: M, until: hoursAgo(-1), now: () => NOW, ask: world({ pushes: [push(over)] }).ask })), false)
  }
})

/* every entry GitHub gives is a whole one of the thing asked for, or the answer is not read: nothing is worked out from half of one */
test('half an answer, or one that contradicts itself, is never taken for a yes, at the decision or before the write', async () => {
  const odd = [{ status: undefined, conclusion: 'failure' }, { status: 'queued', conclusion: 'cancelled' }, { status: 'paused' }, { status: 'completed', conclusion: null }, { status: 'completed', conclusion: 'fine' }, { conclusion: undefined },
    { id: undefined }, { run_attempt: undefined }, { run_attempt: 0 }, { event: undefined }, { head_branch: 'other' }, { head_sha: LATER }, { path: '.github/workflows/pages.yml' }, { repository: { full_name: 'someone/r' } }]
  for (const over of odd) {
    await refused({ pushes: [push(over)] }, '5 the repeat', /could not be read/)
    assert.equal(holds(await still({ sha: M, until: hoursAgo(-1), now: () => NOW, ask: world({ pushes: [push(over)] }).ask })), false, JSON.stringify(over))
    // beside a good one, and among the pull request's runs, as much
    await refused({ pushes: [push(), push({ id: 22, ...over })] }, '5 the repeat', /could not be read/)
    if (!('head_branch' in over)) await refused({ pulls: [pull(), pull({ id: 12, conclusion: 'failure', ...over })] }, '2 its run', /could not be read|ended in/)
  }
  for (const over of [{ expired: undefined }, { expired: null }, { name: undefined }, { workflow_run: { id: 12 } }, { workflow_run: undefined }]) await refused({ artifacts: { 11: [artifact('tested-tree-' + TREE, over)] } }, '2 its record', /could not be read/)
  for (const over of [{ status: 'queued', conclusion: 'success' }, { conclusion: 'fine' }, { conclusion: null }, { name: undefined }, { run_id: 12 }, { run_id: undefined }]) await refused({ jobs: { 11: [...jobs(), job('x', over)] } }, '3 its jobs', /could not be read/)
  assert.equal(known({ status: 'completed', conclusion: 'success' }) && known({ status: 'queued', conclusion: null }), true)
})

test('`still`, before every write: a repeat that failed or was cancelled meanwhile, a later merge, and a day gone by stop it', async () => {
  const go = async (over, more = {}) => still({ sha: M, until: hoursAgo(-0.1), now: () => NOW, ask: world(over).ask, ...more })
  // the day is counted from the oldest job's start, as the decision left it
  const told = (await tried({ jobs: { 11: jobs().map((j, i) => (i ? j : { ...j, started_at: hoursAgo(23.99) })) } })).told
  const until = told.find(([n]) => n === '4 its age')[1].until
  assert.equal(until, hoursAgo(-0.01)); assert.equal(holds(await go({}, { until })), true)
  assert.equal(holds(await go({}, { until, now: () => NOW + 60_000 })), false, 'the build took the last of the day')
  for (const none of [undefined, '', 'soon']) assert.equal(holds(await go({}, { until: none })), false)
  assert.equal(holds(await go()), true)
  assert.equal(holds(await go({ pushes: [push({ status: 'completed', conclusion: 'failure' })] })), false)
  assert.equal(holds(await go({ pushes: [push({ status: 'completed', conclusion: 'cancelled' })] })), false)
  assert.equal(holds(await go({ pushes: [] })), false)
  assert.equal(holds(await go({ tip: LATER })), false)
  assert.equal(holds(await go({ unread: p => p.includes('git/ref') })), false)
})

test('a list longer than a page is read whole; one GitHub cuts short is no list', async () => {
  const many = n => ({ jobs: { 11: [...jobs(), ...Array.from({ length: n }, (_, i) => job('unit ' + i))] } })
  const over = many(150); assert.equal((await tried(over)).ok, true)
  over.jobs[11].at(-1).conclusion = 'failure'
  await refused(over, '3 its jobs', /is failure/)
  // 31 jobs, and an answer that holds 30 of them (GitHub's own page when none is asked for)
  const cut = many(24); assert.equal(cut.jobs[11].length, 31)
  const last = cut.jobs[11].pop(); assert.equal(last.name, 'unit 23')
  await refused({ ...cut, total: w => (w.endsWith('/jobs') ? 31 : undefined) }, '3 its jobs', /could not be read/)
  await refused({ total: w => (w.endsWith('/artifacts') ? 5 : undefined) }, '2 its record', /could not be read/)
})

test('an answer that is not read is asked for three times, ten seconds apart, and then is a "no"; a clear "no" is asked once', async () => {
  const where = { '1 the merge': 'git/commits/', '2 its run': 'event=pull_request', '2 its record': '/artifacts', '3 its jobs': '/jobs', '5 the repeat': 'event=push', '6 the newest': 'git/ref' }
  for (const [name, part] of Object.entries(where)) {
    const r = await refused({ unread: p => p.includes(part) }, name, /could not be read/)
    assert.equal(r.asked.filter(p => p.includes(part)).length, 3, name); assert.equal(r.waited(), 20_000, name)
    const twice = await tried({ unread: (p, asked) => p.includes(part) && asked.filter(x => x.includes(part)).length < 3 })
    assert.equal(twice.ok, true, name + ', read the third time: ' + JSON.stringify(twice.told))
  }
  const clear = await refused({ tip: LATER }, '6 the newest', /moved on/); assert.equal(clear.waited(), 0)
  assert.equal(clear.asked.filter(p => p.includes('git/ref')).length, 1)
  // half an answer is no answer
  await refused({ commit: { sha: M, parents: [{ sha: BEFORE }, { sha: HEAD }] } }, '1 the merge', /could not be read/)
  await refused({ commit: { message: 'Not Found' } }, '1 the merge', /could not be read/)
  await refused({ tip: 'main' }, '6 the newest', /could not be read/)
})

test('runs GitHub lists that are not of the commit asked for are never counted', async () => {
  await refused({ pulls: [pull({ head_sha: LATER })] }, '2 its run', /could not be read/)
  await refused({ pushes: [push({ head_sha: LATER })] }, '5 the repeat', /could not be read/)
})

/* the same id twice: two answers about one thing, and the later one could hide the earlier. Counted as received, on one page or over two */
test('an entry GitHub lists twice is no answer, whichever of the two comes first, at the decision and before the write', async () => {
  const red = push({ status: 'completed', conclusion: 'failure' }), again = push({ run_attempt: 2 })
  for (const [a, b] of [[red, push()], [push(), red], [again, push()], [push(), again], [push(), push()]]) for (const say of [undefined, w => (w.endsWith('/runs') ? 1 : undefined)]) {
    const over = { pushes: [a, b], ...(say && { total: say, pulls: [pull()] }) }
    await refused(over, '5 the repeat', /could not be read/)
    assert.equal(holds(await still({ sha: M, until: hoursAgo(-1), now: () => NOW, ask: world(over).ask })), false)
  }
  const bad = pull({ conclusion: 'failure' }), all = jobs()
  await refused({ pulls: [bad, pull()] }, '2 its run', /could not be read/)
  const kept = artifact('tested-tree-' + TREE); await refused({ artifacts: { 11: [{ ...kept, name: 'tested-tree-' + LATER }, kept] } }, '2 its record', /could not be read/)
  // over two pages: the first entry of the first page once more at the head of the second
  const many = [...all, ...Array.from({ length: 100 - all.length }, (_, i) => job('unit ' + i)), { ...all[0] }]
  await refused({ jobs: { 11: [{ ...all[0], conclusion: 'failure' }, ...many.slice(1)] } }, '3 its jobs', /could not be read/)
  // more entries than GitHub says there are is no whole answer either
  await refused({ jobs: { 11: jobs() }, total: w => (w.endsWith('/jobs') ? jobs().length - 1 : undefined) }, '3 its jobs', /could not be read/)
})

/* THE CHECKED WAY: the commit whose checks on main passed. `on`: the record the branch holds, null for none; `order`: where that commit stands to it */
const SHOWN = id('f'), RAW = (sha, by = 'checked') => JSON.stringify({ sha, by }) + '\n', green = { status: 'completed', conclusion: 'success' }
function link({ pushes = [push(green)], on = RAW(SHOWN), order = 'ahead', newest = [{ head_sha: M }], unread = () => false } = {}) {
  const asked = []; let waited = 0
  const get = async path => {
    asked.push(path); if (unread(path, asked)) return null
    if (path.includes('status=success')) return { total_count: newest.length, workflow_runs: newest }
    if (path.includes('deploy.yml/runs?event=push&head_sha=' + M)) return { total_count: pushes.length, workflow_runs: pushes }
    if (path.endsWith('git/trees/gh-pages')) return { truncated: false, tree: [{ path: 'index.html', sha: 'x' }, ...(on === null ? [] : [{ path: 'main-link.json', sha: 'rec' }])] }
    if (path.endsWith('git/blobs/rec')) return { encoding: 'base64', content: Buffer.from(on).toString('base64') }
    if (path.includes(`compare/${SHOWN}...${M}`)) return { status: order }
    throw new Error('not expected: ' + path)
  }
  return { ask: asker({ repo: REPO, get, sleep: async ms => { waited += ms } }), asked, waited: () => waited }
}
const way = async (over, sha = M, more = {}) => { const w = link(over), r = await checked({ sha, ask: w.ask, ...more }); return { ...w, ...r, go: holds(r.told), unread: r.told.some(([, x]) => x.unread), say: r.told.at(-1)[1].say } }
test('checked: the very commit whose checks passed, where the link shows an older version, the same, or none on record', async () => {
  for (const over of [{}, { order: 'identical' }, { on: null }, { on: RAW(SHOWN, 'early') }]) { const r = await way(over); assert.deepEqual([r.go, r.sha, r.waited()], [true, M, 0], r.say) }
  // by hand: the newest whose checks passed
  assert.deepEqual([(await way({}, '')).go, (await way({}, '')).sha], [true, M])
})
test('checked: the link never goes back to an older version, and never shows a commit whose newest check is not green', async () => {
  const older = await way({ order: 'behind' }); assert.deepEqual([older.go, older.unread], [false, false]); assert.match(older.say, /already shows fffffffff, which comes after it/)
  for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped']) { const r = await way({ pushes: [push({ status: 'completed', conclusion, run_attempt: 2 })] }); assert.deepEqual([r.go, r.unread], [false, false], conclusion); assert.match(r.say, new RegExp('ended in ' + conclusion)) }
  assert.equal((await way({ pushes: [push(green), push({ id: 22, status: 'completed', conclusion: 'failure' })] })).go, false)
})
test('checked, before a write: asked of the version that write would replace, never of the branch as GitHub lists it', async () => {
  const of = async (over, order) => { const r = await way({ order, on: RAW(M) }, M, { over }); assert.ok(!r.asked.some(p => p.includes('git/')), r.asked.join('\n')); return [r.go, r.unread] }
  assert.deepEqual(await of(SHOWN, 'ahead'), [true, false]); assert.deepEqual(await of(SHOWN, 'behind'), [false, false]); assert.deepEqual(await of('', 'behind'), [true, false], 'no version is on record')
  for (const over of ['not read', 'abc']) assert.deepEqual(await of(over, 'ahead'), [false, true], over)
})
test('checked: what came after the commit is never asked, so a merge of notes of any size strands nothing', async () => {
  const r = await way(); assert.ok(r.asked.every(p => /deploy\.yml\/runs|git\/(trees|blobs)\/|compare\/f+\.\.\.a+\?per_page=1$/.test(p)), r.asked.join('\n'))
})
test('checked: an answer that is not read, or not whole, is asked three times and then is no "no": the step fails, for nothing else would publish', async () => {
  const parts = { 'status=success': '', 'event=push&head_sha': M, 'git/trees': M, 'git/blobs': M, 'compare/': M }
  for (const [part, sha] of Object.entries(parts)) {
    const r = await way({ unread: p => p.includes(part) }, sha); assert.deepEqual([r.go, r.unread, r.waited() >= 20_000], [false, true, true], part)
    assert.equal((await way({ unread: (p, asked) => p.includes(part) && asked.filter(x => x.includes(part)).length < 3 }, sha)).go, true, part + ', read the third time')
  }
  for (const over of [{ on: '{}' }, { on: RAW('abc') }, { on: RAW(M).trim() }, { order: 'diverged' }, { order: null }, { order: 'fine' }, { newest: [], sha: '' }]) { const r = await way(over, over.sha); assert.deepEqual([r.go, r.unread], [false, true], JSON.stringify(over)) }
  // a run that has just ended may still be listed as going; one started again goes on, and its own end publishes
  assert.equal((await way({ pushes: [push()] })).unread, true)
})

/* pages.yml is what acts on the answer: on a push the proof alone decides, and it is asked again after the build */
test('pages.yml: a push to main is decided by the proof alone, asked again before the write; the other ways in are as they were', () => {
  const yml = readFileSync(new URL('../../../.github/workflows/pages.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  const job = yml.slice(yml.indexOf('\n  main-link:\n'), yml.indexOf('\n  preview:\n')), steps = job.split(/\n      - /).slice(1)
  const at = words => { const i = steps.findIndex(s => s.includes(words)); assert.ok(i >= 0, 'no step says ' + words); return i }
  const decides = steps[at('early-link.mjs "$WAY"')], writes = steps[at('pages-publish.mjs --slot main')]
  assert.match(decides, /BEFORE: \$\{\{ github\.event\.before \}\}\n/); assert.match(decides, /WAY: \$\{\{ github\.event_name == 'push' && 'prove' \|\| 'checked' \}\}\n/)
  // the publish step asks again itself, before every try (scripts/pages-publish.mjs --early): told to on a push, and given what it asks with
  assert.match(writes, /\n          UNTIL: \$\{\{ steps\.newest\.outputs\.until \}\}\n/); assert.match(writes, /\n          GH_TOKEN: \$\{\{ github\.token \}\}\n/)
  assert.match(writes, /if \[ "\$EVENT" = push \]; then early=--early; fi\n/); assert.match(writes, /pages-publish\.mjs --slot main --dist raptor-port\/dist \$early /)
  // every run waits its turn: with GitHub's own rule, one waiting at most, an old push run again could take the place of the one that must publish
  assert.match(job, /\n    concurrency:\n      group: ghlink-main\n      cancel-in-progress: false\n      queue: max\n/)
})
test('deploy.yml keeps the record under the name the proof looks for, on a pull request\'s full run alone', () => {
  const yml = readFileSync(new URL('../../../.github/workflows/deploy.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.match(yml, new RegExp(`      - if: github\\.event_name == 'pull_request' && needs\\.changes\\.outputs\\.quick != 'true'\\n        uses: actions/upload-artifact@v4\\n        with:\\n          name: ${RECORD}\\$\\{\\{ steps\\.tested\\.outputs\\.tree \\}\\}\\n`))
  assert.match(yml, /tree=\$\(git rev-parse 'HEAD\^\{tree\}'\)\n/)
})

/* the command itself, where GitHub cannot be asked at all: nothing proved, said so, and the step does not fail */
const LINK = fileURLToPath(new URL('./early-link.mjs', import.meta.url))
test('the step writes go=false and why when nothing can be read, and never fails the job; `still` answers by how it ends', () => {
  const dir = mkdtempSync(join(tmpdir(), 'early-link-'))
  try {
    const out = join(dir, 'out'), summary = join(dir, 'summary')
    const go = (mode, more = {}) => spawnSync(process.execPath, [LINK, mode], { encoding: 'utf8', env: { SHA: 'x', BEFORE: '', REPO: 'o/r', PATH: '', SystemRoot: process.env.SystemRoot ?? '', GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: summary, ...more }, timeout: 60_000 })
    const none = go('checked'); assert.equal(none.status, 3, none.stderr); assert.match(none.stderr, /nothing is published: main's newest commit that passed could not be read/); assert.equal(existsSync(out), false)
    assert.equal(go('still-checked').status, 3); assert.equal(existsSync(out), false)
    for (const mode of ['prove', 'still']) {
      const r = spawnSync(process.execPath, [LINK, mode], { encoding: 'utf8', env: { SHA: mode === 'prove' ? '' : 'x', BEFORE: '', REPO: 'o/r', PATH: '', SystemRoot: process.env.SystemRoot ?? '', GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: summary }, timeout: 60_000 })
      assert.equal(r.status, mode === 'still' ? 5 : 0, r.stderr); assert.match(r.stdout, /\[early-link\] not proved/)
    }
    assert.equal(existsSync(out) && readFileSync(out, 'utf8'), 'go=false\n')
    assert.match(readFileSync(summary, 'utf8'), /waits for main's own checks/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
