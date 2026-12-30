// Tests for the chosen-tests send ([TESTS-SEND]). Run: node --test scripts/ci/tests-send.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { filesOf, judge, messageOf, minutesFor, readTimes, runHere } from './tests-form.mjs'
import { PICTURES, main, readCommand, sendId, snapshot } from './tests-send.mjs'
import { splitSends } from '../pc-door.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const A = 'src/ui/a.test.tsx', B = 'src/engine/b.test.ts', NOW = Date.UTC(2026, 11, 22, 14, 44, 52)
const HASH = 'c'.repeat(40), JOB = '.github/workflows/tests-send.yml'

// ---- the verdict ----
const one = (file, ...tests) => ({ name: '/home/runner/work/Raptor/Raptor/raptor-port/' + file, status: tests.some(t => t[1] === 'failed') ? 'failed' : 'passed',
  assertionResults: tests.map(([fullName, status]) => ({ fullName, status, failureMessages: status === 'failed' ? ['Error: expected 1 to be 2\n  at x'] : [] })) })
const whole = (...results) => ({ success: !results.some(r => r.status === 'failed'), numTotalTests: results.flatMap(r => r.assertionResults ?? []).length,
  numFailedTests: results.flatMap(r => r.assertionResults ?? []).filter(a => a.status === 'failed').length, testResults: results })
const good = whole(one(A, ['x', 'passed']), one(B, ['y', 'passed'], ['z', 'skipped']))
const word = (report, conclusion = 'success', files = [A, B]) => judge(report, files, conclusion).word

test('PASSED only for every asked file, whole and passed; skipped tests are counted aloud', () => {
  const v = judge(good, [A, B], 'success')
  assert.equal(v.word, 'PASSED'); assert.match(v.tally, /2 tests in 2 files, 1 skipped/); assert.deepEqual(v.lines, [`skipped: ${B} — z`])
})
test('FAILED names the test and its first line, whatever else is missing or broken', () => {
  const v = judge(whole(one(A, ['x', 'failed'], ['ok', 'passed'])), [A, B], 'failure')
  assert.equal(v.word, 'FAILED'); assert.match(v.lines.join('\n'), /src\/ui\/a\.test\.tsx — x\n\s+Error: expected 1 to be 2$/)
  for (const broken of [null, {}, { name: 7, assertionResults: 'no' }]) assert.equal(word({ testResults: [one(A, ['x', 'failed']), broken] }, 'failure'), 'FAILED')
})
test('a file that did not load is FAILED, even with an empty message', () => {
  const v = judge(whole({ ...one(A), status: 'failed', message: '' }, one(B, ['y', 'passed'])), [A, B], 'failure')
  assert.equal(v.word, 'FAILED'); assert.match(v.lines.join('\n'), /the file itself\n\s+no message: read the log/)
})
test('anything short of proof is NO RESULT, never a pass or a failure', () => {
  const p = one(A, ['x', 'passed']), q = one(B, ['y', 'passed'])
  for (const [why, report, conclusion] of [
    ['no report', undefined], ['an empty one', {}], ['a file missing', whole(p)], ['a file twice', whole(p, p, q)],
    ['a bare record', whole(p, { name: q.name })], ['every test skipped', whole(p, one(B, ['y', 'skipped']))],
    ['a test still waiting', whole(p, one(B, ['y', 'passed'], ['z', 'queued']))], ['a file nobody asked for', whole(p, q, one('src/ui/c.test.ts', ['c', 'passed']))],
    ['success not true', { ...whole(p, q), success: false }], ['a failure only in the count', { ...whole(p, q), numFailedTests: 1 }],
    ['tests lost from the list', { ...whole(p, q), numTotalTests: 3 }], ['an error outside a test', whole(p, q), 'failure'], ['stopped', whole(p, q), 'cancelled'],
    ['another folder with the same ending', whole(p, { ...q, name: '/home/runner/raptor-port/other/' + B })],
  ]) assert.equal(word(report, conclusion), 'NO RESULT', why)
  assert.equal(word(whole(one(A, ['x', 'passed'])), 'success', ['src/ui/a.test.ts']), 'NO RESULT', 'the .tsx twin')
  assert.equal(word(whole(p, q, one('src/ui/c.test.ts', ['c', 'failed'])), 'failure'), 'NO RESULT', 'a failure in a file nobody asked for')
})

// ---- GitHub's side ----
test('the commit message gives back exactly the files; with none, vitest is never started', () => {
  assert.deepEqual(filesOf(messageOf('9-x', [A, B])), [A, B])
  const calls = [], fake = message => (cmd, args) => { calls.push([cmd, ...args]); return cmd === 'git' ? { status: 0, stdout: message } : { status: 7 } }
  assert.equal(runHere(fake('Chosen tests\n\nnothing\n'), '/tmp/x'), 1); assert.equal(calls.length, 1)
  assert.equal(runHere(fake(messageOf('9-x', [A, B])), '/tmp/x'), 7)
  assert.deepEqual(calls.at(-1), ['npx', 'vitest', 'run', A, B, '--shard=1/1', '--reporter=default', '--reporter=json', '--outputFile.json=/tmp/x/tests-report/tests.json'])
})
test('the report is written outside the checkout, so none that came with the commit can be it; with nowhere to write, nothing starts', () => {
  const calls = [], run = cmd => { calls.push(cmd); return { status: 0, stdout: messageOf('9-x', [A]) } }
  assert.equal(runHere(run, ''), 1); assert.ok(!calls.includes('npx'))
  assert.equal(runHere(() => ({ status: 1, stdout: '' }), '/tmp/x'), 1)
  assert.ok(!/rmSync|unlink|results\//.test(readFileSync(join(here, 'tests-form.mjs'), 'utf8')), 'it deletes nothing and names no report in the checkout')
})
test('the GitHub job: its own branches, read-only, one test command, the report kept on a red run', () => {
  const yml = readFileSync(join(here, '../../..', JOB), 'utf8').replace(/^\s*#.*$/gm, '')
  assert.match(yml, /on:\s+push:\s+branches: \['tests\/\*\*'\]/)
  assert.ok(!/pull_request|workflow_dispatch|secrets\.|write|continue-on-error|\|\||run: \|/.test(yml))
  assert.deepEqual(yml.match(/\$\{\{.*?\}\}/g), ['${{ runner.temp }}'])
  assert.match(yml, /permissions:\s+contents: read\s/)
  assert.match(yml, /persist-credentials: false/)
  assert.deepEqual([...yml.matchAll(/run: (.*)/g)].map(m => m[1].trim()), ['npm ci', 'node scripts/ci/tests-form.mjs run'])
  assert.match(yml, /if: always\(\)\s+uses: actions\/upload-artifact@v4\s+with:\s+name: tests-report\s+path: \$\{\{ runner\.temp \}\}\/tests-report\/tests\.json/)
  assert.match(yml, /^ {2}tests:$/m)
  // a folder never sent must be one the machine leaves out too, or a test could read an old copy of it
  const lines = yml.split(/\r?\n/).map(l => l.trim()), at = lines.indexOf('sparse-checkout: |')
  const patterns = lines.slice(at + 1, lines.findIndex((l, i) => i > at && l.startsWith('- ')))
  for (const p of PICTURES) assert.ok(patterns.includes(`!/${p}/`), p)
  // after the first, a pattern may only leave out, or put back in the one folder that is not among them
  assert.ok(patterns[0] === '/*' && patterns.slice(1).every(l => /^!\/|^\/raptor-port\/scripts\/handpass\//.test(l)), 'part of one may be put back for the machine')
})
test('the times come from GitHub\'s own list; a set too wide for one machine is measured by it', () => {
  assert.ok(Object.keys(readTimes()).length > 1000)
  assert.ok(Math.abs(minutesFor([A, B], { [A]: 299_000, [B]: 9000 }) - 5) < 0.01)
  assert.ok(Math.abs(minutesFor(Array.from({ length: 30 }, (_, i) => 'f' + i), {}) - 1) < 0.01)
})

// ---- the snapshot, on real throwaway repositories ----
function repo(t) {
  const base = mkdtempSync(join(tmpdir(), 'tests-send-test-')), dir = join(base, 'work'), own = join(base, 'own')
  t.after(() => rmSync(base, { recursive: true, force: true }))
  mkdirSync(own); mkdirSync(dir)
  const raw = (...args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' })
  const git = (...args) => { const r = raw(...args); assert.equal(r.status, 0, args.join(' ') + ': ' + r.stderr); return r.stdout.trimEnd() }
  const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text) }
  spawnSync('git', ['init', '-q', '--bare', join(base, 'remote')])
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'A Person'); git('config', 'user.email', 'person@example.invalid'); git('config', 'core.autocrlf', 'false')
  put('.gitignore', '*.local\n'); put(JOB, 'x'); put('raptor-port/' + A, 'old'); put('raptor-port/' + B, 'b'); put('raptor-port/src/gone.ts', 'x'); put('root.txt', 'r')
  git('add', '-A'); git('commit', '-qm', 'base'); git('remote', 'add', 'origin', join(base, 'remote')); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(dir, 'raptor-port'), encoding: 'utf8', ...opts })
  const state = () => [raw('status', '--porcelain').stdout, git('rev-parse', 'HEAD'), git('ls-files', '-s', '-v'), git('branch', '--list'), git('stash', 'list')]
  const snap = (files = [A, B], id = sendId('9', NOW)) => { const before = state(); try { return snapshot(run, own, files, id, NOW) } finally { assert.deepEqual(state(), before) } }
  const show = (s, p) => git('show', `${s.commit}:${p}`), names = s => git('ls-tree', '-r', '-z', '--name-only', s.commit).split('\0').filter(Boolean)
  return { base, dir, git, raw, put, snap, show, names, state }
}

test('saved and unsaved work go; the checkout stays exactly as it was; new files are sent or named', t => {
  const { git, put, dir, snap, show, names } = repo(t)
  put('raptor-port/' + A, 'new'); put('root.txt', 'edited'); rmSync(join(dir, 'raptor-port/src/gone.ts'))
  put('raptor-port/' + B, 'staged'); git('add', 'raptor-port/' + B); put('raptor-port/' + B, 'later')
  put('raptor-port/src/a [b].ts', 'h'); put('raptor-port/src/a b.txt', 't'); put('raptor-port/scripts/dump.json', '{}'); put('private.txt', 'p')
  put('raptor-port/public/p.svg', 's'); put('raptor-port/src/x.local', 'secret'); put('chosen.json', '{}'); git('add', 'chosen.json')
  const s = snap(), there = names(s)
  assert.equal(show(s, 'raptor-port/' + A), 'new'); assert.equal(show(s, 'raptor-port/' + B), 'later'); assert.equal(show(s, 'root.txt'), 'edited')
  assert.ok(there.includes('raptor-port/src/a [b].ts') && there.includes('chosen.json') && !there.includes('raptor-port/src/gone.ts'))
  assert.deepEqual(s.left.sort(), ['private.txt', 'raptor-port/public/p.svg', 'raptor-port/scripts/dump.json', 'raptor-port/src/a b.txt'])
  for (const no of [...s.left, 'raptor-port/src/x.local']) assert.ok(!there.includes(no), no)
  assert.deepEqual(s.unsaved.sort(), ['A chosen.json', 'A raptor-port/src/a [b].ts', 'D raptor-port/src/gone.ts', 'M raptor-port/' + B, 'M raptor-port/' + A, 'M root.txt'].sort())
})
test('unpushed history and the PC\'s own name are never published', t => {
  const { git, raw, put, snap } = repo(t)
  put('draft.txt', 'PRIVATE'); git('add', '-A'); git('commit', '-qm', 'draft'); const blob = git('rev-parse', 'HEAD:draft.txt')
  git('rm', '-q', 'draft.txt'); git('commit', '-qm', 'gone')
  const s = snap()
  assert.equal(git('rev-parse', s.commit + '^'), git('rev-parse', 'origin/main'))
  git('push', '-q', 'origin', s.commit + ':refs/heads/tests/x')
  assert.notEqual(spawnSync('git', ['cat-file', '-e', blob], { cwd: git('remote', 'get-url', 'origin') }).status, 0)
  assert.match(git('log', '-1', '--format=%an %ae %cn %ce %ai %ci', s.commit), /^Claude noreply@anthropic\.com Claude noreply@anthropic\.com 2026-12-22 14:44:52 \+0000 2026-12-22 14:44:52 \+0000$/)
  assert.deepEqual(filesOf(raw('log', '-1', '--format=%B', s.commit).stdout), [A, B])
  assert.notEqual(snap().commit, snap().commit)
})
test('a file kept out of the checkout stays as saved; written again, it goes as written', t => {
  const { git, dir, put, snap, show } = repo(t)
  git('sparse-checkout', 'set', '--no-cone', '/*', '!/root.txt', '!/raptor-port/src/gone.ts')
  assert.ok(!existsSync(join(dir, 'root.txt'))); put('raptor-port/src/gone.ts', 'again')
  const s = snap(); assert.equal(show(s, 'root.txt'), 'r'); assert.equal(show(s, 'raptor-port/src/gone.ts'), 'again')
})
// ---- the screenshots: tests-send.yml leaves these folders out, so a send carries the shared commit's copy ([TESTS-SEND-PICTURES]) ----
const DOCS = 'raptor-port/docs/', PICS = ['img', 'handpass', 'mock'].map(f => DOCS + f)
const tree = (raw, at, p) => raw('rev-parse', '--verify', '-q', `${at}:${p}`).stdout.trim()
const asShared = (raw, s) => { for (const p of PICS) assert.equal(tree(raw, s.commit, p), tree(raw, s.commit + '^', p), p) }
function pictured(t) {
  const r = repo(t), { git, put } = r
  for (const p of PICS) { put(p + '/kept.png', p); put(p + '/changed.png', 'old ' + p); put(p + '/sub/gone.png', 'g ' + p) }
  git('add', '-A'); git('commit', '-qm', 'pictures'); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  git('checkout', '-q', '-b', 'mine')
  return r
}
test('screenshots only this branch has are never sent, saved or not; everything else goes as it is', t => {
  const { git, raw, put, dir, snap, show, names } = pictured(t)
  for (const p of PICS) { put(p + '/extra.png', 'EXTRA ' + p); put(p + '/changed.png', 'new ' + p); git('rm', '-q', p + '/sub/gone.png') }
  put(DOCS + 'imgs/near.png', 'near'); put(DOCS + 'img.md', 'words'); put('raptor-port/src/docs/img/c.ts', 'code'); git('add', '-A'); git('commit', '-qm', 'mine')
  const blob = git('rev-parse', 'HEAD:' + PICS[0] + '/extra.png')
  let s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, []); assert.deepEqual(s.left, [])
  // outside the three folders, the very same files
  const rest = at => git('ls-tree', '-r', at).split('\n').filter(l => !PICS.some(p => l.includes('\t' + p + '/')))
  assert.deepEqual(rest(s.commit), rest('HEAD')); assert.ok(names(s).includes(DOCS + 'imgs/near.png'))
  git('push', '-q', 'origin', s.commit + ':refs/heads/tests/x')
  assert.notEqual(spawnSync('git', ['cat-file', '-e', blob], { cwd: git('remote', 'get-url', 'origin') }).status, 0, 'the screenshot was uploaded')
  // unsaved ones, and new ones git does not know, are neither sent nor listed: "git add one to send it" would be untrue
  put(PICS[0] + '/kept.png', 'unsaved'); rmSync(join(dir, PICS[1] + '/kept.png')); put(PICS[2] + '/staged.png', 's'); git('add', PICS[2]); put(PICS[0] + '/new.png', 'n')
  put(DOCS + 'img.md', 'later'); put(DOCS + 'new.md', 'n')
  s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, ['M ' + DOCS + 'img.md']); assert.deepEqual(s.left, [DOCS + 'new.md']); assert.equal(show(s, DOCS + 'img.md'), 'later')
})
test('the screenshots are the shared commit\'s, not those main has gained since', t => {
  const { git, raw, put, snap } = pictured(t)
  git('checkout', '-q', 'main'); put(PICS[0] + '/since.png', 'x'); git('add', '-A'); git('commit', '-qm', 'since'); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  git('checkout', '-q', 'mine'); put(PICS[0] + '/extra.png', 'x'); git('add', '-A'); git('commit', '-qm', 'mine')
  const s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, []); assert.equal(tree(raw, s.commit, PICS[0] + '/since.png'), '')
})
test('a screenshot folder missing on either side, or on both', t => {
  const { git, raw, put, snap } = repo(t)
  let s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, [])                          // on both
  put(PICS[0] + '/a.png', 'a'); git('add', '-A'); git('commit', '-qm', 'main has img'); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  git('checkout', '-q', '-b', 'mine'); git('rm', '-rq', PICS[0]); put(PICS[1] + '/b.png', 'b'); git('add', '-A'); git('commit', '-qm', 'mine has handpass')
  s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, [])
  assert.notEqual(tree(raw, s.commit, PICS[0]), ''); assert.equal(tree(raw, s.commit, PICS[1]), '')
  put(PICS[0], 'a file where main has the folder'); put(PICS[2], 'a new one'); git('add', PICS[0]); git('commit', '-qm', 'files')
  s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, []); assert.deepEqual(s.left, [])
})
test('screenshots kept out of this checkout: the shared commit\'s all the same, and none is written here', t => {
  const { git, raw, put, dir, snap } = pictured(t)
  put(PICS[0] + '/extra.png', 'x'); git('rm', '-q', PICS[0] + '/sub/gone.png'); git('add', '-A'); git('commit', '-qm', 'mine')
  git('sparse-checkout', 'set', '--no-cone', '/*', '!/' + PICS[0] + '/', '!/' + PICS[1] + '/*.png')
  const s = snap(); asShared(raw, s); assert.deepEqual(s.unsaved, []); assert.ok(!existsSync(join(dir, PICS[0]))); assert.ok(!existsSync(join(dir, PICS[1] + '/kept.png')))
})
test('with git\'s split index on, no file is left in the real .git', t => {
  const { git, raw, put, dir, snap } = pictured(t)
  git('checkout', '-q', 'main'); for (let i = 0; i < 40; i++) put(PICS[0] + `/many/${i}.png`, 'x' + i)
  git('add', '-A'); git('commit', '-qm', 'many'); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  git('checkout', '-q', '-B', 'mine'); git('rm', '-rq', PICS[0] + '/many'); git('commit', '-qm', 'mine')
  git('config', 'core.splitIndex', 'true'); git('update-index', '--split-index')
  const parts = () => readdirSync(join(dir, '.git')).filter(f => f.startsWith('sharedindex.')).sort(), before = parts()
  assert.equal(before.length, 1); asShared(raw, snap()); assert.deepEqual(parts(), before)
})
test('refused, with the checkout untouched: hidden edits, conflicts, a wrong or doubled name, no shared commit', t => {
  const { git, raw, put, snap } = repo(t)
  assert.throws(() => snap(['src/ui/none.test.ts']), /no such test file/); assert.throws(() => snap(['src/UI/a.test.tsx']), /no such test file/)
  put('raptor-port/src/ui/a.test.ts', 'twin'); assert.throws(() => snap(['src/ui/a.test.ts']), /ask for both/); assert.ok(snap(['src/ui/a.test.ts', A]))
  git('update-index', '--assume-unchanged', 'root.txt'); assert.throws(() => snap(), /assume-unchanged/); git('update-index', '--no-assume-unchanged', 'root.txt')
  git('update-index', '--skip-worktree', 'root.txt'); put('root.txt', 'hidden'); assert.throws(() => snap(), /skipped but is there|clear the mark/); git('update-index', '--no-skip-worktree', 'root.txt')
  git('commit', '-qam', 'mine'); git('checkout', '-q', '-b', 'other', 'HEAD^'); put('root.txt', 'theirs'); git('commit', '-qam', 'theirs'); raw('merge', 'main')
  assert.throws(() => snap(), /conflicts/); git('merge', '--abort')
  git('update-ref', '-d', 'refs/remotes/origin/main'); assert.throws(() => snap(), /git fetch origin/)
})

// ---- the command line ----
test('every wrong command is refused before anything is sent, with exit 2', async () => {
  const files = ['--files', A], chat = ['--chat', '9']
  assert.deepEqual(readCommand([...chat, '--files', `${A} ${B}`, '--files', A, '--dry-run']), { chat: '9', files: [A, B], dry: true })
  for (const bad of [[], chat, files, [...chat, ...files, '--dryrun'], [...chat, ...files, B], [...chat, ...chat, ...files], ['--chat', 'a b', ...files], ['--chat', ...files],
    [...chat, '--files', ''], [...chat, '--files', 'src/x.ts'], [...chat, '--files', '../src/a.test.ts'], [...chat, '--files', 'src/../a.test.ts'], [...chat, '--files', '--config=src/a.test.ts'],
    [...chat, ...files, '--name', 'x'], [...chat, ...files, '--anyway']]) {
    const w = world(); assert.equal(await main(bad, w.deps), 2, bad.join(' ')); assert.deepEqual(w.did(/^(?:g|snap)/), []); assert.match(w.said.at(-1), /^WRONG COMMAND/)
  }
  const w = world({ times: { [A]: 700_000 } }); assert.equal(await w.go(), 2); assert.match(w.said.at(-1), /split it in two/)
})

// ---- the send, with git's and GitHub's replies played ----
/* `branches`: what is out, or a function of the time passed; `checks`: full checks going, null when GitHub does not say;
   `takes`: how long the machine needs, in place of a number of looks */
function world({ branches = [], checks = 0, takes, push = 0, there = false, runs, job = {}, finish = 3, report = good, download = 0, fail = () => false, times = {}, refuse, left = [] } = {}) {
  const calls = [], said = [], noted = []; let clock = NOW, ref, looks = 0, pushed
  const reply = (stdout, status = 0) => ({ status, stdout, stderr: status ? 'no' : '' })
  const run = (cmd, args) => {
    const line = [cmd, ...args].join(' '); calls.push(line)
    if (fail(line, calls)) return reply('', 1)
    if (/^git ls-remote origin refs\/heads\/tests\/\*$/.test(line)) return reply((typeof branches === 'function' ? branches(clock - NOW) : branches).map(b => b.join('\t')).join('\n') + '\n')
    if (/^git ls-remote/.test(line)) return reply(there ? `${there === true ? HASH : there}\t${ref}\n` : '')
    if (/^git push.*--delete/.test(line)) return reply('')
    if (/^git push/.test(line)) { ref = args.at(-1).split(':')[1]; pushed = clock; return reply('', push) }
    if (/^gh api.*workflows\/deploy\.yml\/runs/.test(line)) return checks == null ? reply('', 1) : reply(JSON.stringify({ workflow_runs: [{ status: 'completed' }, ...Array.from({ length: checks }, (_, i) => ({ status: i ? 'queued' : 'in_progress' }))] }))
    if (/^gh api.*runs\?head_sha=/.test(line)) return reply(JSON.stringify({ workflow_runs: (runs ?? (m => [m]))({ id: 9, head_sha: HASH, head_branch: ref.slice(11), path: JOB, html_url: 'https://g/9' }) }))
    if (/^gh api.*runs\/9\/jobs$/.test(line)) {
      const done = ++looks >= finish && !(clock - pushed < takes)
      return reply(JSON.stringify({ jobs: [{ name: 'other', status: 'completed', runner_name: 'r' }, { name: 'tests', status: done ? 'completed' : looks > 1 ? 'in_progress' : 'queued', started_at: 'always', runner_name: looks > 1 ? 'r' : '', conclusion: done ? 'success' : null, ...job }] }))
    }
    if (/^gh run cancel 9$/.test(line)) return reply('')
    if (/^gh run download 9 -n tests-report/.test(line)) { const to = args.at(-1); mkdirSync(to, { recursive: true }); writeFileSync(join(to, 'tests.json'), typeof report === 'string' ? report : JSON.stringify(report)); return reply('', download) }
    throw Error('unexpected: ' + line)
  }
  const deps = { run, note: line => noted.push(line), log: s => { said.push(s); calls.push('said ' + s) }, now: () => clock, sleep: async ms => { clock += ms }, times: () => times,
    snapshot: (_, own) => { calls.push('snapshot'); deps.own = own; writeFileSync(join(own, 'index'), ''); if (refuse) throw refuse; return { commit: HASH, left, unsaved: ['M x'], top: 'D:/here', branch: 'mine' } } }
  const go = (...more) => main(['--chat', '9', '--files', `${A} ${B}`, ...more], deps)
  const did = re => calls.filter(c => re.test(c))
  return { calls, said, noted, deps, go, did, ref: () => ref, minutes: () => (clock - NOW) / 60_000 }
}
const PUSH = /^git push (?!.*--delete)/, DELETE = /^git push.*--delete/

test('a send: snapshot first, its own commit to its own branch, the result, then only its own branch gone', async () => {
  const w = world(); assert.equal(await w.go(), 0)
  // c9, not 9: older senders count the old name and stop at three of them
  assert.equal(w.ref(), 'refs/heads/tests/c9-20261222-144452-' + HASH)
  assert.deepEqual(w.did(PUSH), [`git push --porcelain --force-with-lease=${w.ref()}: origin ${HASH}:${w.ref()}`])
  assert.deepEqual(w.did(DELETE), [`git push --force-with-lease=${w.ref()}:${HASH} origin --delete ${w.ref()}`])
  assert.deepEqual(w.did(/cancel/), [])
  assert.equal(w.calls[0], 'snapshot'); assert.match(w.calls[1], /^said SNAPSHOT TAKEN: you may edit now/)
  assert.ok(w.said.some(l => /^Never sent.*docs\/img, .*docs\/handpass, .*docs\/mock/.test(l)))
  assert.match(w.said.at(-1), /^PASSED: 2 tests in 2 files, 1 skipped/); assert.ok(!existsSync(w.deps.own))
})
test('a failing test is FAILED, exit 3, and what was left out is said again beside it', async () => {
  const w = world({ report: whole(one(A, ['x', 'failed']), one(B, ['y', 'passed'])), job: { conclusion: 'failure' }, left: ['n.json'] })
  assert.equal(await w.go(), 3); assert.match(w.said.at(-1), /^FAILED: 1 failed/); assert.equal(w.said.filter(s => /LEFT OUT[\s\S]*n\.json/.test(s)).length, 2)
  assert.equal(w.did(DELETE).length, 1); assert.deepEqual(readdirSync(w.deps.own), ['report-1']); rmSync(w.deps.own, { recursive: true, force: true })
})
test('the job\'s real ending reaches the verdict; a dry run and a crash are NO RESULT, never 1', async () => {
  assert.equal(await world({ job: { conclusion: 'failure' }, finish: 1 }).go(), 4)
  const dry = world(); assert.equal(await dry.go('--dry-run'), 4); assert.deepEqual(dry.did(/^g/), []); assert.match(dry.said.at(-1), /^NO RESULT: a dry run/)
  const crash = world({ refuse: Error('boom') }); assert.equal(await crash.go(), 4); assert.deepEqual(crash.did(/^g/), [])
})
test('a lost push reply carries on if the commit is there; otherwise no result, and the delete stays leased', async () => {
  assert.equal(await world({ push: 1, there: true }).go(), 0)
  for (const there of [false, 'd'.repeat(40)]) { const w = world({ push: 1, there }); assert.equal(await w.go(), 4); assert.deepEqual(w.did(/^gh/), []); assert.ok(w.did(DELETE).every(c => c.includes(':' + HASH + ' '))) }
})
test('a refused push says why: GitHub may have found a secret', async () => {
  const w = world({ push: 1 }); assert.equal(await w.go(), 4); assert.ok(w.said.some(s => /^GitHub's answer[\s\S]*\bno$/.test(s)))
})
test('a run that is not this send\'s own is never read or stopped', async () => {
  for (const other of [{ head_sha: 'd'.repeat(40) }, { head_branch: 'tests/9-other' }, { path: '.github/workflows/deploy.yml' }]) {
    const w = world({ runs: m => [{ ...m, ...other }] }); assert.equal(await w.go(), 4); assert.deepEqual(w.did(/jobs|cancel|download/), [])
    assert.equal(await world({ runs: m => [{ ...m, id: 8, ...other }, m] }).go(), 0)
  }
})
test('a job still queued has not started, whatever started_at says: stopped after 15 minutes', async () => {
  const w = world({ job: { status: 'queued', runner_name: '' } }); assert.equal(await w.go(), 4)
  assert.ok(w.minutes() > 15 && w.minutes() < 16); assert.equal(w.did(/cancel 9/).length, 1); assert.equal(w.did(DELETE).length, 1)
  assert.ok(w.calls.findIndex(c => /cancel/.test(c)) < w.calls.findIndex(c => DELETE.test(c)))
})
test('a machine that never finishes is stopped 22 minutes after it started', async () => {
  const w = world({ job: { status: 'in_progress', runner_name: 'r' } }); assert.equal(await w.go(), 4)
  assert.ok(w.minutes() > 22 && w.minutes() < 24); assert.equal(w.did(/cancel 9/).length, 1)
})
test('a failed read is tried again; a failed or cut download is no result, even with a file written', async () => {
  let n = 0; assert.equal(await world({ fail: l => /^gh api/.test(l) && n++ < 4 }).go(), 0)
  const w = world({ download: 1 }); assert.equal(await w.go(), 4); assert.equal(w.did(/download/).length, 3)
  assert.equal(await world({ report: '{"success":true' }).go(), 4)
})
// ---- how many at once ([SMALL-TESTS-TO-GITHUB] part 4, his D4851) ----
/* `n` sends out, of chats 20, 21, … or all of one; under the new name, or an older sender's */
const outNow = (n, { chat, old, minutes = 5 } = {}) => Array.from({ length: n }, (_, i) => {
  const sha = String(i % 10).repeat(39) + 'abcdef'[i % 6], when = new Date(NOW - minutes * 60_000).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')
  return [sha, `refs/heads/tests/${old ? '' : 'c'}${chat ?? 20 + i}-${when}-${sha}`]
})
const waited = async w => { const code = await w.go(); return { code, pushes: w.did(PUSH).length, looks: w.did(/^git ls-remote origin refs\/heads\/tests\/\*/).length, last: w.said.at(-1) } }
test('ten sends at once: the tenth goes, the eleventh waits five minutes, and then nothing is pushed', async () => {
  assert.deepEqual([(await waited(world({ branches: outNow(9) }))).code, (await waited(world({ branches: [...outNow(5), ...outNow(4, { old: true, chat: 40 })] }))).code], [0, 0])
  for (const branches of [outNow(10), [...outNow(7), ...outNow(3, { old: true, chat: 40 })]]) {
    const w = world({ branches }), got = await waited(w)
    assert.deepEqual([got.code, got.pushes, got.looks], [4, 0, 11]); assert.match(got.last, /^NO RESULT: 10 sends are out already/)
    assert.equal(w.minutes(), 5); assert.deepEqual(w.did(DELETE), [])
    assert.equal(w.said.filter(s => /^WAIT/.test(s)).length, 1, 'said once, not at every look')
  }
})
test('three while two full checks go, or when GitHub does not say; one check alone holds nobody', async () => {
  assert.equal((await waited(world({ branches: outNow(9), checks: 1 }))).code, 0)
  for (const checks of [2, 5, null]) {
    assert.equal((await waited(world({ branches: outNow(2), checks }))).code, 0, 'the third goes')
    const got = await waited(world({ branches: outNow(3), checks })); assert.deepEqual([got.code, got.pushes], [4, 0], 'the fourth waits')
    assert.match(got.last, checks == null ? /does not say/ : /full checks/)
  }
  assert.deepEqual(world({ branches: outNow(2) }).did(/deploy/), []); const w = world({ branches: outNow(2), checks: 9 }); await w.go(); assert.deepEqual(w.did(/deploy/), [], 'not asked for nothing')
})
test('four for one chat: its fifth waits while another chat\'s goes', async () => {
  const branches = [...outNow(3, { chat: 9 }), ...outNow(1, { chat: 9, old: true, minutes: 6 })]
  const got = await waited(world({ branches })); assert.deepEqual([got.code, got.pushes], [4, 0]); assert.match(got.last, /this chat has 4 sends out/)
  assert.equal((await waited(world({ branches: outNow(4, { chat: 19 }) }))).code, 0)
  assert.equal((await waited(world({ branches: outNow(3, { chat: 9 }) }))).code, 0)
})
test('a place freed in the wait is taken at the next look', async () => {
  const got = await waited(world({ branches: ms => outNow(ms >= 100_000 ? 9 : 10) })); assert.deepEqual([got.code, got.pushes, got.looks], [0, 1, 5])
  // GitHub silent for one look of the wait is not an answer
  let n = 0; assert.equal(await world({ branches: ms => outNow(ms >= 100_000 ? 9 : 10), fail: l => /ls-remote/.test(l) && ++n === 3 }).go(), 0)
})
test('GitHub is asked seldom: a ten-minute send in under 40 requests, and near its end where the times say when', async () => {
  const minutes = m => ({ [A]: m * 60_000, [B]: 1000 })
  const blind = world({ takes: 10 * 60_000 }); assert.equal(await blind.go(), 0); assert.ok(blind.did(/^gh /).length < 40, String(blind.did(/^gh /).length))
  const told = world({ takes: 9.5 * 60_000, times: minutes(9.5) }); assert.equal(await told.go(), 0); assert.ok(told.did(/^gh /).length < 12, String(told.did(/^gh /).length))
  assert.ok(told.minutes() < 11, 'and it is not found late: ' + told.minutes())
  const quick = world({ takes: 35_000 }); assert.equal(await quick.go(), 0); assert.ok(quick.minutes() < 1.5)
})
test('one ask still splits into three sends at most', () => {
  const files = Array.from({ length: 12 }, (_, i) => `src/m${i}.test.ts`), times = m => Object.fromEntries(files.map(f => [f, m * 60_000]))
  assert.equal(splitSends(files, times(7)).length, 3); assert.equal(splitSends(files, times(8)), null)
})
test('each send leaves one line on the PC\'s record; a dry run and a command nobody could read leave none', async () => {
  const w = world(); await w.go(); assert.equal(w.noted.length, 1)
  assert.deepEqual([w.noted[0].event, w.noted[0].files, w.noted[0].chat, w.noted[0].verdict], ['sent', 2, '9', 'PASSED']); assert.ok(w.noted[0].seconds > 0)
  const wrong = world({ times: { [A]: 700_000 } }); await wrong.go(); assert.equal(wrong.noted[0].verdict, 'WRONG COMMAND')
  const dry = world(); await dry.go('--dry-run'); assert.deepEqual(dry.noted, []); const bad = world(); await main(['--chat', 'x'], bad.deps); assert.deepEqual(bad.noted, [])
  const lost = world(); lost.deps.note = () => { throw Error('no record') }; assert.equal(await lost.go(), 0, 'a line that cannot be written stops nothing')
})
test('other names do not count; a dead one is cleared at its own commit', async () => {
  const id = i => String(i).repeat(40), name = (m, i, end = id(i)) => `refs/heads/tests/${i}-${new Date(NOW - m * 60_000).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${end}`
  const x = world({ branches: [[id(1), name(5, 1)], [id(2), name(5, 2)], ['b', 'refs/heads/tests/other'], ['b', 'refs/heads/tests/other-20200101-000000-' + id(1)], [id(4), name(61, 4)]] })
  assert.equal(await x.go(), 0)
  assert.deepEqual(x.did(DELETE).slice(0, -1), [`git push --force-with-lease=${name(61, 4)}:${id(4)} origin --delete ${name(61, 4)}`]); assert.deepEqual(x.did(/commits\//), [])
  // work put on a spare branch since, amended or added, has another commit's number: named, never deleted, never counted
  const z = world({ branches: [[id(5), name(61, 4)], [id(5), name(5, 1)], [id(5), name(5, 2)], [id(5), name(5, 3)], [id(6), name(61, 6, '00000006')]] })
  assert.equal(await z.go(), 0); assert.equal(z.did(DELETE).length, 1); assert.ok(z.did(DELETE)[0].includes(HASH)); assert.equal(z.said.filter(s => /left alone/.test(s)).length, 5)
  const y = world({ fail: l => /ls-remote/.test(l) }); assert.equal(await y.go(), 4); assert.deepEqual(y.did(PUSH), [])
})
test('tidying up never changes the verdict, and the temporary folder goes', async () => {
  const before = readdirSync(tmpdir()).filter(f => f.startsWith('raptor-tests-send-')).length
  assert.equal(await world({ fail: l => DELETE.test(l) }).go(), 0)
  assert.equal(readdirSync(tmpdir()).filter(f => f.startsWith('raptor-tests-send-')).length, before)
})
