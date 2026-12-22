// Tests for the chosen-tests send ([TESTS-SEND]). Run: node --test scripts/ci/tests-send.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkForm, judge, machinesFor, readTimes, vitestArgs } from './tests-form.mjs'
import { main, sendBranch, snapshot } from './tests-send.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const A = 'src/ui/a.test.tsx', B = 'src/engine/b.test.ts', C = 'src/leavewar/c.test.ts'

// ---- the form: what GitHub's machine will accept ----
test('the form takes test files under src/ only, no repeats, a name as plain text', () => {
  assert.deepEqual(checkForm({ files: [A, B], machines: 2 }), [])
  assert.deepEqual(checkForm({ files: [A], machines: 1, name: 'Undo; $(x) `y`' }), [])
  for (const bad of ['src/ui/a.tsx', '../src/a.test.ts', 'src/../a.test.ts', '/src/a.test.ts', 'scripts/a.test.mjs',
    '--config=x.test.ts', 'src/a b.test.ts', 'src/$(x).test.ts', '', 7])
    assert.notDeepEqual(checkForm({ files: [bad], machines: 1 }), [], String(bad))
  assert.match(checkForm({ files: [A, A], machines: 1 }).join(), /twice/)
  assert.match(checkForm({ files: [], machines: 1 }).join(), /no test file/)
  for (const machines of [0, 5, 1.5, '2', undefined, 3]) assert.match(checkForm({ files: [A, B], machines }).join(), /machines/)
  assert.match(checkForm({ files: [A], machines: 1, name: 'x\ny' }).join(), /name/)
  assert.notDeepEqual(checkForm(null), [])
})

test('the name reaches vitest as one argument that cannot become an option', () => {
  const args = vitestArgs({ files: [A, B], machines: 2, name: '--config=evil' }, '2/2', 'r.json')
  assert.ok(args.includes('--testNamePattern=--config=evil'))
  assert.ok(args.includes('--shard=2/2'))
  assert.deepEqual(args.slice(0, 2), ['vitest', 'run'])
  assert.ok(args.includes(A) && args.includes(B))
  assert.ok(!vitestArgs({ files: [A], machines: 1 }, '1/1', 'r.json').some(a => a.startsWith('--testNamePattern')))
  for (const shard of ['3/2', '0/2', '1/1', 'x', '1/2;ls']) assert.throws(() => vitestArgs({ files: [A, B], machines: 2 }, shard, 'r.json'))
})

test('machines follow the measured time, never more than four or than the files', () => {
  const minute = 60_000
  assert.equal(machinesFor([A], { [A]: 90 * minute }), 1)
  assert.equal(machinesFor([A, B], { [A]: 2 * minute, [B]: minute }), 1)
  assert.equal(machinesFor([A, B], { [A]: 20 * minute, [B]: 20 * minute }), 2)
  const many = Array.from({ length: 80 }, (_, i) => `src/x${i}.test.ts`)
  assert.equal(machinesFor(many, Object.fromEntries(many.map(f => [f, minute]))), 4)
})

test('the times are read from the list GitHub measured', () => {
  const times = readTimes()
  assert.ok(Object.keys(times).length > 1000)
  assert.ok(Object.values(times).every(Number.isFinite))
})

// ---- the verdict ----
const file = (f, asserts, extra = {}) => ({ name: '/home/runner/work/r/raptor-port/' + f, status: asserts.some(a => a[1] === 'failed') ? 'failed' : 'passed',
  assertionResults: asserts.map(([fullName, status]) => ({ fullName, status, failureMessages: status === 'failed' ? ['Error: expected 1 to be 2\n  at x'] : [] })), ...extra })
const report = (...testResults) => ({ testResults })

test('green only when every asked file came back and every test passed', () => {
  const ok = judge([report(file(A, [['one', 'passed']])), report(file(B, [['two', 'passed']]))], [A, B], 'success')
  assert.equal(ok.code, 0); assert.equal(ok.passed, 2)
})
test('a failing test is named with its first line', () => {
  const r = judge([report(file(A, [['one', 'failed'], ['two', 'passed']]))], [A], 'failure')
  assert.equal(r.code, 1); assert.match(r.lines.join('\n'), /src\/ui\/a\.test\.tsx.*one[\s\S]*expected 1 to be 2/)
})
test('a file that would not load is a failure, not a pass', () => {
  const r = judge([report(file(A, [], { status: 'failed', message: 'Failed to resolve import "./gone"' }))], [A], 'failure')
  assert.equal(r.code, 1); assert.match(r.lines.join('\n'), /Failed to resolve import/)
})
test('a missing file is no result, even on a green run', () => {
  const r = judge([report(file(A, [['one', 'passed']]))], [A, B], 'success')
  assert.equal(r.code, 4); assert.match(r.lines.join('\n'), /src\/engine\/b\.test\.ts/)
  assert.equal(judge([], [A], 'failure').code, 4)
})
test('a real failure is reported even when another file is missing', () => {
  const r = judge([report(file(A, [['one', 'failed']]))], [A, B], 'failure')
  assert.equal(r.code, 1); assert.match(r.lines.join('\n'), /src\/engine\/b\.test\.ts/)
})
test('a .test.tsx twin run by mistake does not stand in for the asked .test.ts', () => {
  assert.equal(judge([report(file('src/ui/a.test.tsx', [['one', 'passed']]))], ['src/ui/a.test.ts'], 'success').code, 4)
})
test('nothing run is never green: a name that matches no test, or all skipped', () => {
  const r = judge([report(file(A, [['one', 'skipped']]))], [A], 'success')
  assert.equal(r.code, 1); assert.match(r.lines.join('\n'), /no test ran/i)
})
test('a red machine with no failed test is not called green', () => {
  const r = judge([report(file(A, [['one', 'passed']]))], [A], 'failure')
  assert.equal(r.code, 1); assert.match(r.lines.join('\n'), /outside a test/)
})

// ---- the snapshot, on a real throwaway repository ----
function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), 'tests-send-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' })
    assert.equal(r.status, 0, r.stderr); return r.stdout.trim()
  }
  const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text) }
  git('init', '-q'); git('config', 'user.name', 'T'); git('config', 'user.email', 't@example.invalid'); git('config', 'core.autocrlf', 'false')
  put('.gitignore', '*.local\n'); put('.github/workflows/tests-send.yml', 'on: push\n')
  put('raptor-port/' + A, 'old'); put('raptor-port/' + B, 'b'); put('raptor-port/src/gone.ts', 'x')
  git('add', '-A'); git('commit', '-qm', 'base')
  const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(dir, 'raptor-port'), encoding: 'utf8', ...opts })
  return { dir, git, put, run }
}
const formOf = files => ({ files, machines: 1 })

test('the snapshot carries saved and unsaved work, and leaves the checkout exactly as it was', t => {
  const { dir, git, put, run } = repo(t)
  put('raptor-port/' + A, 'new'); put('raptor-port/src/ui/helper.ts', 'h'); put('raptor-port/src/x.local', 'secret')
  put('raptor-port/scripts/notes.txt', 'n'); put('other.txt', 'o'); rmSync(join(dir, 'raptor-port/src/gone.ts'))
  put('raptor-port/' + B, 'staged'); git('add', 'raptor-port/' + B); put('raptor-port/' + B, 'later')
  const before = [git('status', '--porcelain'), git('rev-parse', 'HEAD'), git('diff', '--cached'), git('branch', '--list'), git('stash', 'list')]
  const s = snapshot(run, formOf([A, B]))
  assert.deepEqual([git('status', '--porcelain'), git('rev-parse', 'HEAD'), git('diff', '--cached'), git('branch', '--list'), git('stash', 'list')], before)
  const names = git('ls-tree', '-r', '--name-only', s.commit).split('\n')
  assert.ok(names.includes('raptor-port/src/ui/helper.ts'))
  assert.ok(!names.includes('raptor-port/src/gone.ts'))
  for (const no of ['raptor-port/src/x.local', 'raptor-port/scripts/notes.txt', 'other.txt']) assert.ok(!names.includes(no), no)
  assert.equal(git('show', s.commit + ':raptor-port/' + A), 'new')
  assert.equal(git('show', s.commit + ':raptor-port/' + B), 'later')
  assert.deepEqual(JSON.parse(git('show', s.commit + ':raptor-port/.tests-send.json')), formOf([A, B]))
  assert.equal(git('rev-parse', s.commit + '^'), git('rev-parse', 'HEAD'))
  assert.deepEqual(s.left, ['scripts/notes.txt'])
  assert.deepEqual(s.why, [])
})
test('a test file not there, or in the wrong case, is refused before anything is sent', t => {
  const { run } = repo(t)
  assert.match(snapshot(run, formOf(['src/ui/none.test.ts'])).why.join(), /none\.test\.ts/)
  assert.match(snapshot(run, formOf(['src/UI/a.test.tsx'])).why.join(), /src\/UI/)
})
test('a branch without the GitHub job is refused', t => {
  const { git, run } = repo(t)
  git('rm', '-q', '.github/workflows/tests-send.yml'); git('commit', '-qm', 'old')
  assert.match(snapshot(run, formOf([A])).why.join(), /bring main in/)
})

// ---- the command ----
function world({ pc = { held: true }, runs = [], jobs = 'success', reports = [report(file(A, [['one', 'passed']]), file(B, [['two', 'passed']]))],
  appears = true, starts = true, push = 0, times = { [A]: 300_000, [B]: 300_000 } } = {}) {
  const calls = [], out = mkdtempSync(join(tmpdir(), 'tests-send-out-'))
  let clock = 0, branch
  const ok = stdout => ({ status: 0, stdout, stderr: '' })
  const run = (cmd, args) => {
    calls.push([cmd, ...args].join(' '))
    const line = args.join(' ')
    if (/gatelock/.test(line)) return ok(JSON.stringify(pc))
    if (cmd === 'git' && args[0] === 'push' && args.includes('--delete')) return ok('')
    if (cmd === 'git' && args[0] === 'push') { branch = args.at(-1).split(':')[1]; return push ? { status: 1, stdout: '', stderr: 'no' } : ok('*\tx') }
    if (/^run list/.test(line)) return ok(JSON.stringify(runs))
    if (/actions\/runs\?/.test(line)) return ok(JSON.stringify({ workflow_runs: appears ? [{ id: 9, html_url: 'https://g/9', status: 'queued' }] : [] }))
    if (/actions\/runs\/9\/jobs/.test(line)) return ok(JSON.stringify({ jobs: starts ? [{ name: 'tests 1/1', status: 'in_progress', started_at: 'x' }] : [] }))
    if (/actions\/runs\/9$/.test(line)) return ok(JSON.stringify(starts ? { status: 'completed', conclusion: jobs } : { status: 'queued' }))
    if (/^run cancel/.test(line)) return ok('')
    if (/^run download/.test(line)) {
      reports.forEach((r, i) => { const d = join(args.at(-1), 'tests-' + i); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'r.json'), JSON.stringify(r)) })
      return ok('')
    }
    throw Error('unexpected: ' + cmd + ' ' + line)
  }
  const said = []
  const deps = { run, log: s => said.push(s), sleep: async ms => { clock += ms }, now: () => clock, times: () => times,
    snapshot: (_, form) => ({ commit: 'c'.repeat(40), left: [], why: [], form }) }
  const go = (...extra) => main(['--chat', '9', '--files', `${A} ${B}`, '--out', join(out, 'r'), ...extra], deps)
  return { calls, said, go, deps, out, pushed: () => calls.some(c => /^git push/.test(c) && !/--delete/.test(c)), deleted: () => calls.some(c => /--delete/.test(c)), branch: () => branch }
}

test('a send pushes only its own spare branch, reads the result and tidies up', async () => {
  const w = world()
  assert.equal(await w.go(), 0)
  assert.match(w.branch(), /^refs\/heads\/tests\/9-/)
  assert.ok(w.deleted())
  assert.match(w.said.join('\n'), /2 tests passed/)
})
test('a failing test comes back as a failure, tidied up all the same', async () => {
  const w = world({ jobs: 'failure', reports: [report(file(A, [['one', 'failed']]), file(B, [['two', 'passed']]))] })
  assert.equal(await w.go(), 1); assert.ok(w.deleted())
})
test('one file, or a short set on a free PC, stays on the PC; --anyway sends it', async () => {
  const short = { pc: { held: false }, times: { [A]: 2000, [B]: 2000 } }
  const w = world(short); assert.equal(await w.go(), 5); assert.ok(!w.pushed())
  const x = world({ ...short, pc: { held: true } }); assert.equal(await x.go(), 0)
  const y = world(short); assert.equal(await y.go('--anyway'), 0)
  const z = world({ times: { [A]: 900_000 } })
  assert.equal(await main(['--chat', '9', '--files', A, '--out', join(z.out, 'q')], z.deps), 5); assert.ok(!z.pushed())
})
test('an unknown file time is never called short', async () => {
  const w = world({ pc: { held: false }, times: { [A]: 10 } })
  assert.equal(await w.go(), 0); assert.ok(w.pushed())
})
test('three sends out: refused with nothing pushed', async () => {
  const w = world({ runs: [1, 2, 3].map(i => ({ headBranch: 'tests/' + i, status: 'in_progress' })) })
  assert.equal(await w.go(), 3); assert.ok(!w.pushed())
  const x = world({ runs: [1, 2, 3].map(i => ({ headBranch: 'tests/' + i, status: 'completed' })) })
  assert.equal(await x.go(), 0)
})
test('no run, or no machine in time: stopped, tidied, back to the PC', async () => {
  const w = world({ appears: false }); assert.equal(await w.go(), 4); assert.ok(w.deleted())
  const x = world({ starts: false }); assert.equal(await x.go(), 4)
  assert.ok(x.calls.some(c => /run cancel 9/.test(c))); assert.ok(x.deleted())
})
test('a failed push is not a result', async () => {
  const w = world({ push: 1 }); assert.equal(await w.go(), 4)
})
test('no report back is no result, never a pass', async () => {
  const w = world({ reports: [] }); assert.equal(await w.go(), 4)
})
test('a wrong command or a used folder sends nothing', async () => {
  const w = world()
  assert.equal(await main(['--files', A], w.deps), 2)
  assert.equal(await main(['--chat', '9', '--files', 'src/x.ts', '--out', join(w.out, 'x')], w.deps), 2)
  mkdirSync(join(w.out, 'full')); writeFileSync(join(w.out, 'full', 'a'), '')
  assert.equal(await main(['--chat', '9', '--files', `${A} ${B}`, '--out', join(w.out, 'full')], w.deps), 2)
  assert.ok(!w.pushed())
})
test('a dry run says what it would do and pushes nothing', async () => {
  const w = world(); assert.equal(await w.go('--dry-run'), 0); assert.ok(!w.pushed()); assert.match(w.said.join('\n'), /dry run/i)
})
test('two sends in one second have separate branches', () => {
  const at = new Date(0); assert.notEqual(sendBranch('9', at), sendBranch('9', at))
  assert.match(sendBranch('a/../b', at), /^tests\/a-b-/)
})

// ---- the GitHub job says what the command relies on ----
test('the GitHub job: its own branches only, read-only, the form never written into a command', () => {
  const yml = readFileSync(join(here, '../../../.github/workflows/tests-send.yml'), 'utf8').replace(/^\s*#.*$/gm, '')
  assert.match(yml, /on:\s+push:\s+branches: \['tests\/\*\*'\]/)
  assert.ok(!/pull_request|workflow_dispatch|secrets\./.test(yml))
  assert.match(yml, /permissions:\s+contents: read/)
  assert.equal((yml.match(/actions\/checkout/g) || []).length, (yml.match(/persist-credentials: false/g) || []).length)
  for (const run of yml.matchAll(/run: (.*)/g)) assert.ok(!run[1].includes('${{'), run[1])
  assert.ok(existsSync(join(here, 'tests-form.mjs')))
})
