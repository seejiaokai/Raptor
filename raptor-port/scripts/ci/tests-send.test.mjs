// Tests for the chosen-tests send ([TESTS-SEND]). Run: node --test scripts/ci/tests-send.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { filesOf, judge, messageOf, minutesFor, readTimes, runHere } from './tests-form.mjs'
import { PICTURES, RESTORED, Wrong, copyPlace, main, readCommand, sendId, snapshot, trueRun, typedIn, whose } from './tests-send.mjs'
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
  // by its real address: GitHub's Windows machines give the temp folder a short name, which a send refuses (D4855)
  const base = mkdtempSync(join(realpathSync.native(tmpdir()), 'tests-send-test-')), dir = join(base, 'work'), own = join(base, 'own')
  t.after(() => rmSync(base, { recursive: true, force: true }))
  mkdirSync(own); mkdirSync(dir)
  const raw = (...args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' })
  const git = (...args) => { const r = raw(...args); assert.equal(r.status, 0, args.join(' ') + ': ' + r.stderr); return r.stdout.trimEnd() }
  const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text) }
  spawnSync('git', ['init', '-q', '--bare', join(base, 'remote')])
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'A Person'); git('config', 'user.email', 'person@example.invalid'); git('config', 'core.autocrlf', 'false')
  put('.gitignore', '*.local\n.env*\n*.log\ndist/\nnode_modules\n'); put(JOB, 'x'); put('raptor-port/' + A, 'old'); put('raptor-port/' + B, 'b'); put('raptor-port/src/gone.ts', 'x'); put('root.txt', 'r')
  git('add', '-A'); git('commit', '-qm', 'base'); git('remote', 'add', 'origin', join(base, 'remote')); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  const run = trueRun((cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(dir, 'raptor-port'), encoding: 'utf8', ...opts }))
  const state = () => [raw('status', '--porcelain').stdout, git('rev-parse', 'HEAD'), git('ls-files', '-s', '-v'), git('branch', '--list'), git('stash', 'list')]
  const snap = (files = [A, B], id = sendId('9', NOW)) => { const before = state(); try { return snapshot(run, own, files, id, NOW) } finally { assert.deepEqual(state(), before) } }
  const show = (s, p) => git('show', `${s.commit}:${p}`), names = s => git('ls-tree', '-r', '-z', '--name-only', s.commit).split('\0').filter(Boolean)
  return { base, dir, own, run, git, raw, put, snap, show, names, state }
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
function world({ branches = [], checks = 0, takes, push = 0, there = false, runs, job = {}, finish = 3, report = good, download = 0, fail = () => false, times = {}, refuse, left = [], made } = {}) {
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
  const deps = { typedIn: () => null, run, note: line => noted.push(line), log: s => { said.push(s); calls.push('said ' + s) }, now: () => clock, sleep: async ms => { clock += ms }, times: () => times,
    snapshot: (_, own) => { calls.push('snapshot'); deps.own = own; writeFileSync(join(own, 'index'), ''); if (refuse?.wrong) throw new Wrong(refuse.wrong); if (refuse) throw refuse; return made ?? { commit: HASH, left, unsaved: ['M x'], top: 'D:/here', branch: 'mine' } } }
  const go = (...more) => main(['--chat', '9', '--files', `${A} ${B}`, ...more], deps)
  const did = re => calls.filter(c => re.test(c))
  return { calls, said, noted, deps, go, did, ref: () => ref, minutes: () => (clock - NOW) / 60_000 }
}
const PUSH = /^git push (?!.*--delete)/, DELETE = /^git push.*--delete/

test('a send: snapshot first, its own commit to its own branch, the result, then only its own branch gone', async () => {
  const w = world(); assert.equal(await w.go(), 0)
  // c9, not 9: older senders count the old name and stop at three of them
  assert.equal(w.ref(), 'refs/heads/tests/c9-20261222-144452-' + HASH)
  assert.deepEqual(w.did(PUSH), [`git push --no-follow-tags --porcelain origin --force-with-lease=${w.ref()}: ${HASH}:${w.ref()}`])
  assert.deepEqual(w.did(DELETE), [`git push --no-follow-tags --porcelain origin --force-with-lease=${w.ref()}:${HASH} --delete ${w.ref()}`])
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
test('the first reads: 09 is chat 9; two checks behind many finished runs are still seen; a line says whether it left', async () => {
  const w = world({ branches: outNow(4, { chat: 9 }) }); assert.equal(await main(['--chat', '09', '--files', `${A} ${B}`], w.deps), 4); assert.deepEqual(w.did(PUSH), []); assert.deepEqual([w.noted[0].chat, w.noted[0].left], ['9', 'no'])
  const far = world({ branches: outNow(3), checks: 0 }); await far.go(); assert.match(far.did(/deploy/)[0], /per_page=100/)
  const sent = world(); await sent.go(); assert.equal(sent.noted[0].left, 'yes')
})
test('redesign 4: four older sends of chat "09" are chat 9\'s, so its fifth waits', async () => {
  const branches = outNow(4, { chat: 9 }).map(([sha, name]) => [sha, name.replace('tests/c9-', 'tests/c09-')]); assert.ok(branches.every(b => /tests\/c09-/.test(b[1])))
  const got = await waited(world({ branches })); assert.deepEqual([got.code, got.pushes], [4, 0]); assert.match(got.last, /this chat has 4 sends out/)
})
test('redesign 5a: whether it left the PC is "no" only when GitHub says it is not there', async () => {
  const stale = l => /--delete/.test(l), both = world({ push: 1, fail: l => stale(l) || /ls-remote origin refs\/heads\/tests\/c/.test(l) }); assert.equal(await both.go(), 4)
  assert.equal(both.noted[0].left, 'unknown'); assert.match(both.said.at(-1), /may be public/); assert.match(both.said.join('\n'), /git ls-remote origin refs\/heads\/tests\/c9-/)
  const none = world({ push: 1, fail: stale }); await none.go(); assert.equal(none.noted[0].left, 'no')
  const lost = world({ push: 1, there: true }); await lost.go(); assert.equal(lost.noted[0].left, 'yes')
})
test('redesign 3c: every push keeps this PC\'s tags at home, and every call reads the true history', async () => {
  const branches = [['4'.repeat(40), `refs/heads/tests/4-${new Date(NOW - 61 * 60_000).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${'4'.repeat(40)}`]]
  const w = world({ branches }), envs = [], play = w.deps.run; w.deps.run = (cmd, args, opts) => { envs.push([args.join(' '), opts?.env]); return play(cmd, args) }
  assert.equal(await w.go(), 0); assert.equal(w.did(/^git push/).length, 3); for (const c of w.did(/^git push/)) assert.match(c, /--no-follow-tags/)
  for (const [line, env] of envs) assert.equal(env?.GIT_NO_REPLACE_OBJECTS, '1', line)
  for (const f of ['tests-send.mjs', 'walk-send.mjs']) assert.doesNotMatch(readFileSync(join(here, f), 'utf8'), /\['push'/, f)
})
test('redesign 3c: with git set to send tags along, neither a send nor its clean-up publishes one', async t => {
  const r = repo(t), { git, base } = r, tagsThere = () => spawnSync('git', ['tag', '-l'], { cwd: join(base, 'remote'), encoding: 'utf8' }).stdout.trim()
  git('config', 'push.followTags', 'true'); git('tag', '-a', 'private-note', '-m', 'PRIVATE')
  const w = world(), play = w.deps.run; w.deps.run = (cmd, args, opts) => cmd === 'git' ? (args[0] === 'push' && play(cmd, args), r.run(cmd, args, opts)) : play(cmd, args)
  w.deps.snapshot = (run, own, files, id, ms) => snapshot(run, own, files, id, ms)
  await w.go(); assert.ok(w.said.some(l => /^NO RESULT: no machine started/.test(l)), w.said.join(' | ')); assert.equal(tagsThere(), '')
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
  assert.deepEqual(x.did(DELETE).slice(0, -1), [`git push --no-follow-tags --porcelain origin --force-with-lease=${name(61, 4)}:${id(4)} --delete ${name(61, 4)}`]); assert.deepEqual(x.did(/commits\//), [])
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

// ---- a helper's copy, sent from the chat's own checkout ([SMALL-TESTS-TO-GITHUB] part 3, his D4851): what may become public ----
const RP = 'raptor-port/'
/* A chat's checkout with work of its own that nobody may see, a public commit, and a copy of that commit made by the guide's recipe
   (codex-guide.md, "Reading a commit that is not the branch head"): no pictures, a block withheld, its own git. */
function copied(t) {
  const r = repo(t), { base, git, put, dir } = r
  for (const [p, text] of Object.entries({ 'HANDOFF.md': 'all of it', 'OUTSTANDING.md': 'open', '.claude/hooks/guard.mjs': 'guard', '.claude/settings.json': '{}', '.claude/rules/a.md': 'rule',
    [RP + 'package.json']: '{}', [RP + 'docs/remarks-vocabulary.md']: 'words', [RP + 'src/ui/fixture.json']: '[1]', [RP + 'src/ui/logo.png']: 'png', [RP + 'e2e/a.spec.ts']: 'e', [RP + 'scripts/tool.mjs']: 'tool',
    [RP + 'docs/img/a.png']: 'pic', [RP + 'docs/handpass/sheet.json']: '{}', [RP + 'docs/superpowers/plans/p.json']: '{}', '.github/workflows/docs-guard.yml': 'g', '.github/workflows/deploy.yml': 'd' })) put(p, text)
  // the commit's own, though the ignore rules would hide it: a copy's git leaves it out, and it is there all the same
  put(RP + 'src/kept.log', 'kept'); git('add', '-f', RP + 'src/kept.log'); git('add', '-A'); git('commit', '-qm', 'public'); git('push', '-q', 'origin', 'main'); git('fetch', '-q', 'origin')
  const commit = git('rev-parse', 'HEAD'), copy = join(base, 'copy'), tool = (cmd, args, cwd) => { const x = spawnSync(cmd, args, { cwd, encoding: 'utf8' }); assert.equal(x.status, 0, cmd + args.join(' ') + x.stderr) }
  git('checkout', '-q', '-b', 'mine'); put(RP + 'src/secret.ts', 'UNPUSHED'); put('root.txt', 'MINE'); git('add', '-A'); git('commit', '-qm', 'mine'); put(RP + B, 'UNSAVED')
  mkdirSync(copy); git('archive', '-o', '../copy.tar', commit, '--', '.', ...['png', 'jpg', 'gif', 'mp4', 'webm'].map(x => `:(exclude,glob)**/*.${x}`)); tool('tar', ['-xf', '../copy.tar'], copy)
  const own = (p, text) => { mkdirSync(dirname(join(copy, p)), { recursive: true }); writeFileSync(join(copy, p), text) }
  own('HANDOFF.md', 'withheld'); own('OUTSTANDING.md', 'withheld'); own('change.diff', 'the patch'); own(RP + 'docs/superpowers/plans/p.json', '{"withheld":1}')
  tool('git', ['init', '-q'], copy); tool('git', ['add', '-A'], copy); tool('git', ['-c', 'user.name=c', '-c', 'user.email=c@c', 'commit', '-qm', 'copy'], copy); tool('git', ['config', 'raptor.host', dir], copy); tool('git', ['config', 'raptor.commit', commit], copy)
  const send = (files = [A, B], from = {}) => { if (existsSync(join(copy, '.git'))) tool('git', ['config', 'raptor.commit', from.commit ?? commit], copy); const before = r.state(), index = readFileSync(join(dir, '.git/index')); try { return snapshot(r.run, r.own, files, sendId('9', NOW), NOW, { copy, commit, ...from }) }
    finally { assert.deepEqual(r.state(), before); assert.ok(index.equals(readFileSync(join(dir, '.git/index'))), 'the chat\'s own index, byte for byte'); assert.equal(readFileSync(join(dir, RP + B), 'utf8'), 'UNSAVED') } }
  return { ...r, commit, copy, own, send, own_: r.own }
}
test('a copy: its code goes exactly as it is there, on the public commit, and nothing of the chat\'s own checkout does', t => {
  const { git, copy, commit, own, send, show, names } = copied(t)
  let s = send(); assert.deepEqual([s.changed, git('rev-parse', s.commit + '^{tree}')], [[], git('rev-parse', commit + '^{tree}')], 'an untouched copy is the public commit itself')
  own(RP + A, 'edited'); own(RP + 'src/ui/new.test.ts', 'new'); rmSync(join(copy, RP + 'src/gone.ts')); own(RP + 'scripts/tool.mjs', 'tool 2')
  own('report.md', 'findings'); own('probe/p.mjs', 'a probe'); own(RP + 'docs/new.md', 'a note')
  s = send([A, 'src/ui/new.test.ts'])
  assert.deepEqual(s.changed.sort(), ['A ' + RP + 'src/ui/new.test.ts', 'D ' + RP + 'src/gone.ts', 'M ' + RP + 'scripts/tool.mjs', 'M ' + RP + A].sort())
  assert.deepEqual([show(s, RP + A), show(s, RP + 'src/ui/new.test.ts'), show(s, RP + B), show(s, 'root.txt'), show(s, 'HANDOFF.md')], ['edited', 'new', 'b', 'r', 'all of it'])
  assert.equal(git('rev-parse', s.commit + '^'), commit); assert.ok(names(s).includes(RP + 'docs/img/a.png') && names(s).includes(RP + 'src/ui/logo.png'), 'a picture left out of the copy is the commit\'s')
  const there = names(s); for (const no of [RP + 'src/secret.ts', RP + 'src/gone.ts', 'change.diff', 'report.md', 'probe/p.mjs', RP + 'docs/new.md']) assert.ok(!there.includes(no), no)
  assert.deepEqual(s.left.sort(), ['change.diff', 'probe/p.mjs', 'report.md', RP + 'docs/new.md'].sort())
  assert.match(s.patch, /^\+edited$/m); assert.match(s.patch, /^\+new$/m)
})
test('a copy: a tracked file that is not code, changed or missing, is refused by name', t => {
  const { copy, own, send, git, commit } = copied(t)
  const refused = [RP + 'docs/remarks-vocabulary.md', '.github/workflows/deploy.yml', '.github/workflows/docs-guard.yml', '.claude/hooks/guard.mjs', '.claude/settings.json', RP + 'src/ui/fixture.json', RP + 'package.json', RP + 'e2e/a.spec.ts', '.gitignore']
  for (const p of refused) own(p, 'changed')
  assert.throws(() => send(), e => { for (const p of refused) assert.ok(e.message.includes(p), p); return !/HANDOFF|OUTSTANDING|change\.diff|p\.json/.test(e.message) })
  for (const p of refused) writeFileSync(join(copy, p), git('show', `${commit}:${p}`) + (p === '.gitignore' ? '\n' : ''))
  // what GitHub's own checks count as a note goes by, changed or gone
  rmSync(join(copy, '.claude/rules/a.md')); rmSync(join(copy, RP + 'docs/handpass/sheet.json')); assert.deepEqual(send().changed, [])
  for (const p of [RP + 'package.json', RP + 'src/ui/fixture.json']) { rmSync(join(copy, p)); assert.throws(() => send(), e => e.message.includes(p), 'missing: ' + p); own(p, git('show', `${commit}:${p}`)) }
  own(RP + 'src/ui/logo.png', 'another'); assert.throws(() => send(), /src\/ui\/logo\.png/, 'a picture a test may read, changed'); rmSync(join(copy, RP + 'src/ui/logo.png'))
  // the commit's ignore rules hold for new files: a new list could let a private file through
  own(RP + 'src/.gitignore', '!*.local\n'); assert.throws(() => send(), /src\/\.gitignore/); rmSync(join(copy, RP + 'src/.gitignore'))
  own(RP + '.gitignore', '*\n!src/**\n'); assert.throws(() => send(), /raptor-port\/\.gitignore/); rmSync(join(copy, RP + '.gitignore')); assert.ok(send())
  // the security read: the copy's own private list counts; new attributes would change what is sent
  writeFileSync(join(copy, '.git/info/exclude'), 'my-private.ts\n'); own(RP + 'src/my-private.ts', 'KEY'); assert.throws(() => send(), /src\/my-private\.ts/); rmSync(join(copy, RP + 'src/my-private.ts'))
  own(RP + 'src/ui/.gitattributes', '*.tsx filter=lfs\n'); assert.throws(() => send(), /src\/ui\/\.gitattributes/); rmSync(join(copy, RP + 'src/ui/.gitattributes'))
  // the first reads: settings vitest would load there and GitHub would not have; a name changed only in its capitals
  own(RP + '.env.test.local', 'UNITS_V2=1'); assert.throws(() => send(), /raptor-port\/\.env\.test\.local/); rmSync(join(copy, RP + '.env.test.local'))
  renameSync(join(copy, RP + 'src/gone.ts'), join(copy, RP + 'src/x.tmp')); renameSync(join(copy, RP + 'src/x.tmp'), join(copy, RP + 'src/Gone.ts'))
  const got = (() => { try { return send().changed } catch (e) { return e.message } })()
  if (Array.isArray(got)) assert.deepEqual(got.sort(), ['A ' + RP + 'src/Gone.ts', 'D ' + RP + 'src/gone.ts']); else assert.match(got, /capitals[^]*src\/gone\.ts/)
})
test('redesign 3a: in a copy, whatever is neither the commit\'s, code, a note nor made by a tool stops the send by its name', t => {
  const { copy, own, send } = copied(t)
  for (const p of [RP + '.env.production', '.env', RP + 'src/x.local', RP + 'run.log', RP + 'src/dist/built.js', '.github/workflows/x.yml', RP + 'src/x.json', RP + 'src/new/notes.txt', RP + 'probe.mjs', RP + 'public/x.json']) {
    own(p, 'UNITS_V2=1'); assert.throws(() => send(), e => e instanceof Wrong && e.message.includes(p.replace(/built\.js$|notes\.txt$/, '')), p); rmSync(join(copy, p))
  }
  // a copy that has been installed, built and tested in, with a reader's own files at its top
  for (const p of [RP + 'node_modules/vitest/x.js', RP + 'dist/index.html', RP + 'dist-mine/index.html', RP + '.vite/x', RP + '.local/tsconfig.app.tsbuildinfo', RP + 'test-results/a.txt', RP + 'results/a.json', RP + 'playwright-report/i.html', RP + 'probes/out/a.txt', 'node_modules/x/i.js', 'fixes.diff', 'probe/x.ts']) own(p, 'x')
  assert.deepEqual(send().changed, [])
})
test('redesign 3b: a file only the copy\'s own git leaves out is never sent, wherever that git keeps its list', t => {
  const { base, copy, own, send } = copied(t), git = (cwd, ...args) => { const x = spawnSync('git', args, { cwd, encoding: 'utf8' }); assert.equal(x.status, 0, x.stderr) }
  writeFileSync(join(base, 'my-list'), 'mine.ts\n'); git(copy, 'config', 'core.excludesFile', join(base, 'my-list'))
  own(RP + 'src/mine.ts', 'KEY'); assert.throws(() => send(), /src\/mine\.ts/); rmSync(join(copy, RP + 'src/mine.ts')); git(copy, 'config', '--unset', 'core.excludesFile')
  // a copy that is a worktree of another clone keeps its list in that clone
  const tree = join(base, 'tree'); git(copy, 'config', 'core.autocrlf', 'false'); git(copy, 'worktree', 'add', '-q', '--detach', tree); mkdirSync(join(copy, '.git/info'), { recursive: true }); writeFileSync(join(copy, '.git/info/exclude'), 'mine.ts\n')
  writeFileSync(join(tree, RP + 'src/kept.log'), 'kept'); assert.ok(send(undefined, { copy: tree })); writeFileSync(join(tree, RP + 'src/mine.ts'), 'KEY'); assert.throws(() => send(undefined, { copy: tree }), /src\/mine\.ts/)
})
test('trial II: in a new folder beside a file git shows, one that either git leaves out stops the send by its name', t => {
  const { base, copy, own, send } = copied(t), out = []
  const tried = (name, files, before = () => {}, after = () => {}) => { before(); for (const f of files) own(f, 'KEY'); own(RP + 'src/new/ok.ts', 'o')
    let got; try { got = 'sent: ' + send().changed.join(', ') } catch (e) { got = e.message } ; if (!files.every(f => got.includes(f.replace(/k\.ts$/, ''))) || /^sent/.test(got)) out.push(name + ' -> ' + got.slice(0, 160)); rmSync(join(copy, RP + 'src/new'), { recursive: true }); after() }
  const list = join(copy, '.git/info/exclude'), hide = text => () => { mkdirSync(dirname(list), { recursive: true }); writeFileSync(list, text) }, show = hide('')
  tried('the copy\'s own list', [RP + 'src/new/mine.ts'], hide('mine.ts\n'), show); tried('a hidden folder', [RP + 'src/new/private/k.ts'], hide('private/\n'), show); tried('deeper', [RP + 'src/new/a/b/mine.ts'], hide('mine.ts\n'), show)
  const cfg = (...a) => spawnSync('git', ['config', ...a], { cwd: copy }); writeFileSync(join(base, 'l'), 'mine.ts\n')
  tried('core.excludesFile', [RP + 'src/new/mine.ts'], () => cfg('core.excludesFile', join(base, 'l')), () => cfg('--unset', 'core.excludesFile'))
  for (const f of ['.env', 'x.local', 'x.log']) tried('the commit\'s own rules: ' + f, [RP + 'src/new/' + f])
  own(RP + 'src/new/ok.ts', 'o'); own(RP + 'src/new/.gitignore', '.gitignore\nmine.ts\n'); own(RP + 'src/new/mine.ts', 'KEY'); try { send(); out.push('a list that hides itself -> sent') } catch (e) { if (!/src\/new\//.test(e.message)) out.push(e.message) }
  assert.deepEqual(out, [])
})
test('trial II: a tracked file the copy has taken out of its git and leaves out is not sent when it changes', t => {
  const { copy, own, send } = copied(t); spawnSync('git', ['rm', '-q', '--cached', RP + 'src/gone.ts'], { cwd: copy }); mkdirSync(join(copy, '.git/info'), { recursive: true }); writeFileSync(join(copy, '.git/info/exclude'), 'gone.ts\n')
  own(RP + 'src/gone.ts', 'KEY'); assert.throws(() => send(), /src\/gone\.ts/)
})
test('trial II: a settings file a test reads stops the send, whatever its ending and wherever it is', t => {
  const { copy, own, send } = copied(t), missed = []
  for (const [p, text] of [['package.json', '{"units_v2":true}'], [RP + '.env.notes.md', 'UNITS_V2=1']]) { own(p, text); try { send(); missed.push(p) } catch (e) { if (!e.message.includes(p)) missed.push(p + ': ' + e.message) } rmSync(join(copy, p)) }
  assert.deepEqual(missed, [])
})
test('trial V: a copy named by a relative address is named whole in the way back', async () => {
  for (const more of [{ push: 1 }, { refuse: Object.assign(Error('x'), { wrong: 'no' }) }]) { const w = world({ made: { commit: HASH, left: [], changed: [], patch: '', top: 'D:/c', branch: 'x' }, ...more }); await w.go('--copy', '.', '--commit', 'a'.repeat(40)); assert.doesNotMatch(w.said.join('\n'), /"raptor-port"/) }
})
test('trial, the checker\'s 23: "not there", then its clean-up confirmed, was public, and the last words say so', async () => {
  const w = world({ push: 1 }); assert.equal(await w.go(), 4); assert.equal(w.noted[0].left, 'yes'); assert.doesNotMatch(w.said.join('\n'), /did not go through/)
})
test('trial, the checker\'s 13, 15 and 16: what a copy\'s own git is told to overlook is found all the same', t => {
  const { copy, own, send } = copied(t), out = [], g = (...a) => assert.equal(spawnSync('git', a, { cwd: copy }).status, 0, a.join(' ')), stops = (what, name) => { try { out.push(`${what} -> sent: ${send().changed.join(', ')}`) } catch (e) { if (!e.message.includes(name)) out.push(`${what} -> ${e.message.slice(0, 160)}`) } }
  for (const p of ['.env.local.md', 'vercel.json', RP + 'vercel.json', RP + 'dist-setup.ts']) { own(p, '{}'); stops(p, p); rmSync(join(copy, p)) }
  const list = join(copy, '.git/info/exclude'); mkdirSync(dirname(list), { recursive: true }); writeFileSync(list, 'gone.ts\n')
  g('rm', '-q', RP + 'src/gone.ts'); stops('gone and left out', 'src/gone.ts'); writeFileSync(list, ''); g('-c', 'user.name=c', '-c', 'user.email=c@c', 'reset', '-q', '--hard')
  for (const mark of ['--skip-worktree', '--assume-unchanged']) { g('update-index', mark, RP + 'src/gone.ts'); own(RP + 'src/gone.ts', 'KEY'); stops(mark, 'src/gone.ts'); g('update-index', mark.replace('--', '--no-'), RP + 'src/gone.ts') }
  assert.deepEqual(out, [])
})
test('build IX: no test file\'s name is part of another\'s, or vitest could never run the one alone, here or on GitHub', () => {
  const src = join(here, '../../src'), all = readdirSync(src, { recursive: true }).map(f => 'src/' + String(f).replace(/\\/g, '/')).filter(f => /\.test\.tsx?$/.test(f)), low = all.map(f => f.toLowerCase())
  assert.ok(all.length > 1600); const whole = low.join('\n') + '\n'
  assert.deepEqual(all.filter((_, i) => whole.split(low[i]).length !== 2), [], 'rename one of the two')
})
test('build 3: every path of a copy has its place, in one order: what a test may read, what somebody hides, code, a reader\'s own, the rest', () => {
  const fresh = { fresh: true }, gone = { gone: true }, hid = { fresh: true, hidden: true }, at = (p, x = {}) => copyPlace(p, x).no ?? copyPlace(p, x)
  for (const [want, x, paths] of [
    ['sent', fresh, [RP + 'src/a.ts', RP + 'scripts/x.mjs', RP + 'src/ui/x.css', ...RESTORED]], ['sent', gone, [RP + 'src/a.ts']], ['sent', {}, [RP + 'src/a.ts', RP + 'scripts/ci/tests-send.mjs']],
    ['stays', gone, [RP + 'src/ui/logo.png', RP + 'public/x.svg'.replace('svg', 'jpg'), RP + 'docs/superpowers/x.webm', 'docs/x.mp4']], ['stays', { gone: true, hidden: true }, [RP + 'src/ui/logo.png']],
    ['stays', fresh, ['fixes.diff', 'change.diff', 'a.patch', 'DESIGN.md', 'report.md', 'report.txt', 'astra.report.txt', 'probe/p.mjs', 'probe/x.ts', 'probe/deep/out.txt', 'probe/shot.png', RP + 'docs/new.md']],
    ['stays', {}, ['HANDOFF.md', 'OUTSTANDING.md', '.claude/rules/a.md', RP + 'docs/superpowers/plans/p.json', RP + 'docs/archive/x.md']],
    ['made', fresh, [RP + '.local/tsconfig.app.tsbuildinfo']], ['made', hid, [RP + '.local/tsconfig.node.tsbuildinfo']],
    ['list', fresh, ['.gitignore', RP + 'src/new/.gitignore', RP + 'src/.GitAttributes']], ['list', gone, ['.gitattributes']],
    ['other', fresh, ['.env', '.ENV.x.md', '.env.d/x.md', RP + '.env.notes.md', 'package.json', RP + 'vercel.json', 'Vercel.json', '.github/workflows/x.yml', '.github/x.md', '.claude/hooks/x.mjs']], ['other', hid, [RP + '.env.test.local']],
    ['other', {}, [RP + 'src/ui/logo.png', RP + 'src/ui/x.json', RP + 'docs/engine-rules.md', RP + 'vite.config.ts', RP + 'e2e/a.spec.ts']], ['other', gone, [RP + 'src/x.json', RP + 'index.html']],
    ['other', fresh, [RP + 'src/notes.md', RP + 'public/a.md', RP + 'dist-setup.ts', 'dist-setup.ts', RP + 'report.txt', RP + 'probe.mjs', RP + '.local/x', 'check.mjs', 'notes.txt', 'shot.png', 'probes/x.mjs', 'x/report.txt', 'deep/a.diff']],
    ['script', {}, [RP + 'scripts/handpass/w.mjs']], ['script', fresh, [RP + 'scripts/handpass/new.mjs']], ['hidden', hid, [RP + 'src/mine.ts', 'probe/out.log', '.claude/settings.local.json', RP + 'out.log']], ['hidden', { gone: true, hidden: true }, [RP + 'src/mine.ts']]])
    for (const p of paths) assert.equal(at(p, x), want, p + ' ' + JSON.stringify(x))
  // the four scripts are the ones GitHub's job puts back
  const yml = readFileSync(join(here, '../../..', JOB), 'utf8'); assert.deepEqual([...yml.matchAll(/^ +\/(raptor-port\/scripts\/handpass\/\S+)$/gm)].map(m => m[1]).sort(), [...RESTORED].sort())
})
test('round 4: what the recipe tells every reader of its own files is what the sender does with them', () => {
  const guide = readFileSync(join(here, '../../docs/codex-guide.md'), 'utf8').replace(/\s+/g, ' '), order = /\*\*Every reader's order says\*\* \(D4851\): "([^"]+)"/.exec(guide)?.[1] ?? assert.fail('no such line')
  for (const words of [/new test or code goes under `raptor-port\/src\/`, is sent, and stays public/, /no finding, ruling or name/, /everything else of yours goes in a new folder `probe\/`/, /`\.txt`, not `\.log`/]) assert.match(order, words)
  assert.equal(copyPlace(RP + 'src/ui/proof.test.ts', { fresh: true }), 'sent'); assert.equal(copyPlace('probe/out.txt', { fresh: true }), 'stays'); assert.ok(copyPlace('probe/out.log', { fresh: true, hidden: true }).no)
})
test('build 3: a copy that was installed, built and tested in, with a reader\'s own files and packages that carry lists of their own, sends its code and nothing else', t => {
  const { base, copy, own, send } = copied(t)
  for (const p of ['node_modules/p/.gitignore', 'node_modules/p/.gitattributes', 'dist/i.html', 'dist-mine/.gitignore', '.local/tsconfig.app.tsbuildinfo', 'results/a.json', 'test-results/x', 'playwright-report/i.html', 'probes/out/a.txt', '.vite/x']) own(RP + p, '*')
  for (const p of ['fixes.diff', 'DESIGN.md', 'report.md', 'a.report.txt', 'probe/p.mjs', 'probe/x.ts']) own(p, 'mine')
  own(RP + A, 'edited\r\n'); let s = send(); assert.deepEqual(s.changed, ['M ' + RP + A]); assert.deepEqual(s.left.sort(), ['DESIGN.md', 'a.report.txt', 'change.diff', 'fixes.diff', 'probe/p.mjs', 'probe/x.ts', 'report.md'].sort())
  // its packages may be a link to another folder's
  rmSync(join(copy, RP + 'node_modules'), { recursive: true }); mkdirSync(join(base, 'far')); symlinkSync(join(base, 'far'), join(copy, RP + 'node_modules'), 'junction'); s = send(); assert.deepEqual(s.changed, ['M ' + RP + A]); rmSync(join(copy, RP + 'node_modules'))
  for (const [p, word] of [['probe/out.log', /left out by git here[^]*Take it out of the copy/], ['check.mjs', /in a folder probe\/ at the copy's top/]]) { own(p, 'x'); assert.throws(() => send(), e => word.test(e.message) && e.message.includes(p), p); rmSync(join(copy, p)) }
  mkdirSync(join(copy, RP + 'src/nest')); spawnSync('git', ['init', '-q'], { cwd: join(copy, RP + 'src/nest') }); assert.throws(() => send(), /src\/nest is a repository of its own/)
})
test('build 3: a list of git\'s that cannot be read stops the send; one that keeps a file by a ! hides nothing', t => {
  const { base, copy, own, send } = copied(t), cfg = (...a) => assert.equal(spawnSync('git', ['config', ...a], { cwd: copy }).status, 0), list = join(base, 'l'); own(RP + 'src/keep.ts', 'k')
  writeFileSync(list, '*.ts\n!keep.ts\n'); cfg('core.excludesFile', list); assert.deepEqual(send().changed, ['A ' + RP + 'src/keep.ts'])
  for (const bad of [base, join(base, 'no-such-list')]) { cfg('core.excludesFile', bad); assert.throws(() => send(), e => !(e instanceof Wrong) && /cannot say what is left out here/.test(e.message), bad) }
  cfg('--unset', 'core.excludesFile'); assert.ok(send())
})
test('build 3: a copy goes only when it says itself whose it is and what it was made from', t => {
  const { base, copy, commit, send, run, own_ } = copied(t), go = () => snapshot(run, own_, [A], sendId('9', NOW), NOW, { copy, commit }), cfg = (...a) => spawnSync('git', ['config', ...a], { cwd: copy }); assert.ok(send())
  for (const [k, v] of [['raptor.commit', 'b'.repeat(40)], ['raptor.host', base]]) { const was = spawnSync('git', ['config', k], { cwd: copy, encoding: 'utf8' }).stdout.trim(); cfg(k, v); assert.throws(go, /does not say that it is this checkout's copy/, k); cfg('--unset', k); assert.throws(go, /does not say/, k); cfg(k, was); assert.ok(go()) }
})
test('trial, the checker\'s 18: a chat\'s own send never takes code that lies behind a link', t => {
  const { base, dir, put, snap } = repo(t), far = join(base, 'far'); mkdirSync(far); writeFileSync(join(far, 's.ts'), 'KEY'); put(RP + 'src/ok.ts', 'o'); symlinkSync(far, join(dir, RP + 'src/link'), 'junction')
  let got; try { got = 'sent ' + JSON.stringify(snap()) } catch (e) { got = e.message } finally { rmSync(join(dir, RP + 'src/link'), { force: true }) }
  // Windows sees a folder there, and the send is refused; Linux sees one file that is no code, which is left behind and named
  assert.match(got, /src\/link/); if (process.platform === 'win32') assert.doesNotMatch(got, /^sent/); else assert.doesNotMatch(got, /[AM] raptor-port\/src\/link/)
  // a checkout that is itself reached through a link is its own
  const link = join(base, 'to-work'); symlinkSync(dir, link, 'junction'); const run = trueRun((cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(link, 'raptor-port'), encoding: 'utf8', ...opts }))
  put(RP + A, 'edited'); const s = snapshot(run, join(base, 'own'), [A], sendId('9', NOW), NOW); assert.ok(s.unsaved.includes('M ' + RP + A)); rmSync(link)
})
test('trial VI: a clean-up that GitHub confirms proves the code had left', async () => {
  const w = world({ push: 1, fail: l => /ls-remote origin refs\/heads\/tests\/c/.test(l) }); await w.go(); assert.equal(w.noted[0].left, 'yes')
})
test('redesign E: a folder that becomes a link between the look and the add is refused', t => {
  const r = copied(t), { base, copy, own, commit } = r, away = join(base, 'away'); mkdirSync(away); writeFileSync(join(away, 'new.ts'), 'PRIVATE'); own(RP + 'src/deep/new.ts', 'mine')
  const run = (cmd, args, opts) => { if (args.includes('add') && args.includes('--pathspec-from-file=-')) { renameSync(join(copy, RP + 'src/deep'), join(base, 'was')); symlinkSync(away, join(copy, RP + 'src/deep'), 'junction') } return r.run(cmd, args, opts) }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }), /src\/deep\/new\.ts is a link|beyond a symbolic link|git add failed/); rmSync(join(copy, RP + 'src/deep'))
})
test('a copy: code reached through a link to another folder is refused, whatever its name', t => {
  const { base, copy, own, send } = copied(t), away = join(base, 'away'); mkdirSync(away); writeFileSync(join(away, 'private.ts'), 'PRIVATE')
  symlinkSync(away, join(copy, RP, 'src/linked'), 'junction')
  assert.throws(() => send(), e => e instanceof Wrong && /a link to another place[^]*src\/linked/.test(e.message))
  rmSync(join(copy, RP, 'src/linked')); assert.equal(readFileSync(join(away, 'private.ts'), 'utf8'), 'PRIVATE')
  own(RP + 'src/real.ts', 'r'); assert.ok(send().changed.includes('A ' + RP + 'src/real.ts'))
})
test('a copy: only a commit already on GitHub, by GitHub\'s own list of now', t => {
  const r = copied(t), { git, raw, put, commit, send, base } = r, mine = git('rev-parse', 'HEAD')
  for (const [why, no] of [['not pushed', mine], ['not known here', 'd'.repeat(40)]]) assert.throws(() => send([A], { commit: no }), /push that commit first, or run it on the PC/, why)
  // the list this checkout keeps may be old: a branch deleted on GitHub since is no longer public
  git('push', '-q', 'origin', 'mine'); git('fetch', '-q', 'origin'); assert.throws(() => send([A], { commit: mine }), e => /root\.txt/.test(e.message) && !/push that/.test(e.message), 'public now, and not what this copy was made from')
  git('push', '-q', 'origin', '--delete', 'mine'); git('update-ref', 'refs/remotes/origin/mine', mine); assert.throws(() => send([A], { commit: mine }), /push that commit first/)
  git('push', '-q', 'origin', mine + ':refs/heads/tests/c9-x'); assert.throws(() => send([A], { commit: mine }), /push that commit first/, 'a send\'s own branch goes in minutes')
  // the security read: git's own ways of rewriting history on this PC are not believed, since a push sends the true one
  const kept = git('rev-parse', commit); git('replace', '--graft', kept, mine); assert.throws(() => send([A], { commit: mine }), /push that commit first/, 'a replace ref'); git('replace', '-d', kept)
  const grafts = join(git('rev-parse', '--absolute-git-dir'), 'info/grafts'); mkdirSync(dirname(grafts), { recursive: true }); writeFileSync(grafts, `${kept} ${mine}\n`)
  assert.throws(() => send([A], { commit: mine }), /push that commit first/, 'a graft'); rmSync(grafts)
  // a branch on GitHub this checkout has not fetched is passed over, not a fault
  const other = join(base, 'other'); spawnSync('git', ['clone', '-q', join(base, 'remote'), other]); writeFileSync(join(other, 'x'), 'x')
  for (const a of [['add', 'x'], ['-c', 'user.name=o', '-c', 'user.email=o@o', 'commit', '-qm', 'x'], ['push', '-q', 'origin', 'HEAD:refs/heads/theirs']]) assert.equal(spawnSync('git', a, { cwd: other }).status, 0)
  assert.ok(send([A], { commit })); assert.throws(() => send(['src/ui/none.test.ts']), /no such test file/)
  assert.throws(() => send([A], { copy: join(base, 'nowhere') }), /no raptor-port folder/); assert.throws(() => send([A], { copy: join(base, 'copy', 'raptor-port') }), /no raptor-port folder/)
  // a folder inside another project has no list of its own to ask: that project's would answer for it
  const inside = join(base, 'work', 'inner'); mkdirSync(join(inside, 'raptor-port/src'), { recursive: true }); assert.throws(() => snapshot(r.run, r.own_, [A], sendId('9', NOW), NOW, { copy: inside, commit }), /git of its own/); rmSync(inside, { recursive: true })
  raw('remote', 'set-url', 'origin', join(base, 'gone')); assert.throws(() => send([A]), e => !/push that commit/.test(e.message) && /GitHub cannot be reached/.test(e.message))
})
test('a copy on the command line: the folder and its whole commit go together', async () => {
  const chat = ['--chat', '9', '--files', A], full = 'a'.repeat(40)
  assert.deepEqual(readCommand([...chat, '--copy', 'D:/raptor-work/9/c', '--commit', full]), { chat: '9', files: [A], dry: false, from: { copy: resolve('D:/raptor-work/9/c'), commit: full } })
  for (const bad of [['--copy', 'x'], ['--commit', full], ['--copy', 'x', '--commit', 'aaaaaaa'], ['--copy', '', '--commit', full], ['--copy', 'x', '--copy', 'y', '--commit', full]]) assert.throws(() => readCommand([...chat, ...bad]), /--copy/)
})
test('a copy: what becomes public is printed before the push, by a dry run too', async () => {
  const copy = { commit: HASH, left: ['p.diff'], changed: ['M ' + RP + A], patch: '+edited\n', top: 'D:/c', branch: 'a copy of ' + 'a'.repeat(10) }
  for (const more of [[], ['--dry-run']]) {
    const w = world({ made: copy }); await w.go('--copy', 'D:/c', '--commit', 'a'.repeat(40), ...more)
    const at = re => w.calls.findIndex(c => re.test(c)), shown = /^said (?:This|A send) (?:goes|would put) public[^]*M raptor-port\/src\/ui\/a\.test\.tsx[^]*\+edited/; assert.ok(at(shown) > 0)
    if (!more.length) { assert.ok(at(shown) < at(PUSH)); assert.ok(at(PUSH) < at(/^said Public from now on/)) } else { assert.equal(at(PUSH), -1); assert.doesNotMatch(w.said.join('\n'), /from now on/) }
    assert.ok(w.said.some(s => /LEFT OUT[^]*p\.diff/.test(s)))
  }
  const long = world({ made: { ...copy, patch: '+line\n'.repeat(2000) } }); await long.go('--copy', 'D:/c', '--commit', 'a'.repeat(40))
  assert.ok(long.said.every(s => s.length < 9000), 'a long one does not push the verdict out of sight'); assert.ok(long.said.some(s => /git -C "[^"]+" show c{40}/.test(s)), 'from any folder: the commit is in the chat\'s git')
})
test('the file that reads the PC\'s own list of files is never sent, alone or with others', async () => {
  for (const files of ['src/powerapps/private-files.test.ts', `${A} src/powerapps/private-files.test.ts`]) {
    const w = world(); assert.equal(await main(['--chat', '9', '--files', files], w.deps), 2); assert.match(w.said.at(-1), /private-files\.test\.ts[^]*run it on this PC/); assert.deepEqual(w.did(PUSH), [])
  }
})
test('no result, or a copy refused: the line that runs one file here is given, in both shells\' forms', async () => {
  const lines = (w, dir = '[^"]+raptor-port') => { const all = w.said.join('\n'); assert.match(all, RegExp(`^ {2}Bash: cd "${dir}" \\|\\| exit 1; PC_ONE_FILE=no-result npx vitest run src/ui/a\\.test\\.tsx$`, 'm')); assert.match(all, RegExp(`^ {2}PowerShell: Set-Location -ErrorAction:Stop -LiteralPath "${dir}"; cmd /c "set PC_ONE_FILE=no-result&& npx vitest run src/ui/a\\.test\\.tsx"$`, 'm')) }
  // the first reads: a copy's way back is the copy's folder, or the chat's own code would be run for it
  const its = resolve('D:/c').replaceAll('\\', '/') + '/raptor-port'
  const copyNone = world({ push: 1, made: { commit: HASH, left: [], changed: [], patch: '', top: 'D:/c', branch: 'x' } }); await copyNone.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)); lines(copyNone, its)
  const none = world({ push: 1 }); assert.equal(await none.go(), 4); lines(none); assert.match(none.said.at(-1), /^NO RESULT/)
  const no = world({ refuse: Object.assign(Error('x'), { wrong: 'package.json is not the commit\'s own' }) }); assert.equal(await no.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)), 2); lines(no, its); assert.match(no.said.at(-1), /^WRONG COMMAND.*package\.json/)
  // a plain wrong command needs no way back to the PC
  const typo = world(); await main(['--chat', '9', '--files', 'x'], typo.deps); assert.doesNotMatch(typo.said.join('\n'), /PC_ONE_FILE/)
  const fine = world(); await fine.go(); assert.doesNotMatch(fine.said.join('\n'), /PC_ONE_FILE/)
})
test('a file that did not load is still FAILED, and says that it proves nothing', async () => {
  const w = world({ report: whole({ ...one(A), status: 'failed', message: 'Cannot find module' }, one(B, ['y', 'passed'])), job: { conclusion: 'failure' } })
  assert.equal(await w.go(), 3); assert.match(w.said.join('\n'), /did not load: no test ran, so this proves nothing about a fix/); assert.match(w.said.at(-1), /^FAILED/); rmSync(w.deps.own, { recursive: true, force: true })
  const real = world({ report: whole(one(A, ['x', 'failed']), one(B, ['y', 'passed'])), job: { conclusion: 'failure' } }); await real.go(); assert.doesNotMatch(real.said.join('\n'), /did not load/); rmSync(real.deps.own, { recursive: true, force: true })
})
test('one file longer than ten minutes goes alone, inside the machine\'s twenty; two such are refused', async () => {
  const go = (files, times) => { const w = world({ times, report: whole(...files.split(' ').map(f => one(f, ['x', 'passed']))) }); return main(['--chat', '9', '--files', files], w.deps) }
  assert.equal(await go(A, { [A]: 11.7 * 60_000 }), 0); assert.equal(await go(A, { [A]: 19 * 60_000 }), 2)
  assert.equal(await go(`${A} ${B}`, { [A]: 11.7 * 60_000, [B]: 10.6 * 60_000 }), 2)
})

// ---- D4854: the extra check, and round 4's smaller faults, each seen failing first ----
test('D4854 a send typed in a helper\'s copy that does not name that copy is refused, with settings, with none, and with no git at all', t => {
  const { base, dir, copy, commit, run } = copied(t), here = (cwd, from) => typedIn(run, cwd, from), its = resolve(copy).replaceAll('\\', '/')
  for (const cwd of [copy, join(copy, 'raptor-port'), join(copy, 'raptor-port/src/ui')]) {
    assert.match(here(cwd), /copy/); assert.ok(here(cwd).includes(`--copy "${its}" --commit ${commit}`), here(cwd)); assert.equal(here(cwd, { copy, commit }), null)
    assert.equal(here(cwd, { copy: copy + '/', commit }), null)
  }
  // another folder's copy named, and the chat's own checkout named as one
  const other = join(base, 'other'); mkdirSync(join(other, 'raptor-port/src'), { recursive: true })
  for (const named of [other, dir]) assert.match(here(copy, { copy: named, commit }), /another folder/)
  // no settings: refused all the same, and the number is left to fill in
  for (const k of ['raptor.host', 'raptor.commit']) spawnSync('git', ['config', '--unset', k], { cwd: copy })
  assert.match(here(copy), /--commit <the 40-character number of the commit it was made from>/)
  for (const bare of [other, join(other, 'raptor-port/src')]) assert.match(here(bare), /--copy "/, 'no git at all')
  // laid inside the chat's own checkout, with no git of its own: that one's must not answer for it
  const inside = join(dir, 'inner'); mkdirSync(join(inside, 'raptor-port/src'), { recursive: true }); assert.match(here(join(inside, 'raptor-port')), /--copy "/); rmSync(inside, { recursive: true })
})
test('D4854 a send typed in a chat\'s own checkout, another worktree of it, or no project folder at all goes through', t => {
  const { base, dir, copy, commit, git, run } = copied(t), tree = join(base, 'tree'); git('worktree', 'add', '-q', '--detach', tree)
  for (const cwd of [dir, join(dir, 'raptor-port'), tree, join(tree, 'raptor-port/src'), base, realpathSync.native(tmpdir())]) { assert.equal(typedIn(run, cwd), null, cwd); assert.equal(typedIn(run, cwd, { copy, commit }), null, cwd) }
  // reached through a link it is the same checkout, and refused all the same: nobody works out where a link leads (D4855)
  const link = join(base, 'to-work'); symlinkSync(dir, link, 'junction'); assert.match(typedIn(run, join(link, 'raptor-port')) ?? 'let through', /shortcut/); rmSync(link)
})
test('D4854 the sender asks where it was typed before anything is made, and a refusal sends nothing', async () => {
  const w = world(); w.deps.typedIn = (run, cwd, from) => { assert.equal(cwd, process.cwd()); assert.equal(from, undefined); return 'typed in a copy' }
  assert.equal(await w.go(), 2); assert.match(w.said.at(-1), /^WRONG COMMAND: typed in a copy\. Nothing sent\.$/); assert.deepEqual(w.did(/snapshot|git push/), [])
  const c = world({ made: { commit: HASH, left: [], changed: [], patch: '', top: 'D:/c', branch: 'x' } }); let asked; c.deps.typedIn = (run, cwd, from) => { asked = from; return null }
  await c.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)); assert.deepEqual(asked, { copy: resolve('D:/c'), commit: 'a'.repeat(40) })
})
test('D4854 the last line says whose code was tested, whatever came of it', async () => {
  for (const [w, word] of [[world(), 'PASSED'], [world({ report: whole(one(A, ['x', 'failed', 'no']), one(B, ['y', 'passed'])) }), 'FAILED'], [world({ push: 1 }), 'NO RESULT']]) { await w.go(); assert.match(w.said.at(-1), RegExp(`^${word}: [^]*Whose code: D:/here \\(mine\\)\\.$`)) }
  const dry = world(); await dry.go('--dry-run'); assert.match(dry.said.at(-1), /^NO RESULT: a dry run, nothing sent\. Whose code: D:\/here \(mine\)\.$/)
  const typo = world(); await main(['--chat', '9', '--files', 'x'], typo.deps); assert.doesNotMatch(typo.said.at(-1), /Whose code/)
})
test('round 4: a chat\'s own send refuses code behind a link, edited, added or committed long ago', t => {
  const { base, dir, put, snap, git } = repo(t), far = join(base, 'far'), link = join(dir, RP + 'src/link'); mkdirSync(far); writeFileSync(join(far, 'k.ts'), 'PRIVATE')
  symlinkSync(far, link, 'junction'); t.after(() => rmSync(link, { force: true }))
  const refused = why => assert.throws(() => snap(), e => e instanceof Wrong && /src\/link[^]*link/.test(e.message), why)
  if (process.platform === 'win32') refused('not added')
  git('add', '-A'); refused('added'); git('commit', '-qm', 'mine'); refused('committed'); writeFileSync(join(far, 'k.ts'), 'PRIVATE 2'); refused('committed, then edited')
  rmSync(link, { force: true }); git('rm', '-rq', '--cached', RP + 'src/link'); git('commit', '-qm', 'gone')
  // a tracked folder swapped for a link, its file edited there
  put(RP + 'src/deep/e.ts', 'mine'); git('add', '-A'); git('commit', '-qm', 'deep'); git('push', '-q', 'origin', 'HEAD:main'); git('fetch', '-q', 'origin'); assert.ok(snap())
  writeFileSync(join(far, 'e.ts'), 'PRIVATE'); renameSync(join(dir, RP + 'src/deep'), join(base, 'was')); symlinkSync(far, join(dir, RP + 'src/deep'), 'junction')
  // Windows sees a folder there: refused. Linux sees one new file that is no code: left behind by its name, and nothing of the other folder goes
  try { if (process.platform === 'win32') assert.throws(() => snap(), /src\/deep/); else { const sent = snap(); assert.ok(sent.left.includes(RP + 'src/deep')); assert.ok(!git('ls-tree', '-r', '--name-only', sent.commit).includes('src/deep')) } } finally { rmSync(join(dir, RP + 'src/deep'), { force: true }) }
})
test('round 4: a file with a second name elsewhere on the disk is not sent, from a copy or unsaved from a chat\'s own folder', t => {
  const { base, copy, dir, own, send, own_, run, put, git } = copied(t); writeFileSync(join(base, 'outside.ts'), 'PRIVATE')
  linkSync(join(base, 'outside.ts'), join(copy, RP + 'src/hard.ts')); assert.throws(() => send(), e => e instanceof Wrong && /src\/hard\.ts has a second name/.test(e.message)); rmSync(join(copy, RP + 'src/hard.ts')); own(RP + 'src/fine.ts', 'f'); assert.ok(send())
  const snap = () => snapshot(run, own_, [A], sendId('9', NOW), NOW); assert.ok(snap())
  linkSync(join(base, 'outside.ts'), join(dir, RP + 'src/hard.ts')); assert.throws(snap, /src\/hard\.ts has a second name/)
  git('add', '-A'); assert.throws(snap, /src\/hard\.ts has a second name/, 'added, not saved'); git('rm', '-q', '--cached', RP + 'src/hard.ts')
  rmSync(join(dir, RP + 'src/hard.ts')); rmSync(join(dir, RP + 'src/gone.ts')); linkSync(join(base, 'outside.ts'), join(dir, RP + 'src/gone.ts')); assert.throws(snap, /src\/gone\.ts has a second name/, 'a tracked file put in its place')
  rmSync(join(dir, RP + 'src/gone.ts')); put(RP + 'src/gone.ts', 'x'); put(RP + 'src/x.ts', 'x'); git('add', '-A'); git('commit', '-qm', 'x'); linkSync(join(dir, RP + 'src/x.ts'), join(base, 'twin.ts')); assert.ok(snap(), 'committed: it is in the history already')
})
test('round 4: an empty folder named like a settings file stops a copy\'s send; a file that became a folder is called one', t => {
  const { copy, own, send } = copied(t)
  for (const p of ['.env.d', RP + '.env.local']) { mkdirSync(join(copy, p)); assert.throws(() => send(), e => e instanceof Wrong && e.message.includes(p), p); rmSync(join(copy, p), { recursive: true }) }
  mkdirSync(join(copy, RP + 'src/empty')); assert.ok(send(), 'any other empty folder is nothing')
  rmSync(join(copy, RP + 'src/gone.ts')); mkdirSync(join(copy, RP + 'src/gone.ts')); own(RP + 'src/gone.ts/in.ts', 'i')
  assert.throws(() => send(), e => /src\/gone\.ts is a folder here/.test(e.message) && !/link/.test(e.message))
})
test('round 4: a send that found no place says that nothing left; a push nobody answered, with the branch at another commit, is not known', async () => {
  const w = world({ branches: outNow(10) }); assert.equal(await w.go(), 4); assert.match(w.said.at(-1), /after 5 minutes' wait: nothing left this PC/); assert.equal(w.noted[0].left, 'no')
  const odd = world({ push: 1, there: 'd'.repeat(40), fail: l => /--delete/.test(l) }); assert.equal(await odd.go(), 4); assert.equal(odd.noted[0].left, 'unknown'); assert.match(odd.said.at(-1), /may be public/)
})
test('round 4: git\'s answer on what is left out counts only when it is whole and without a warning, and this PC\'s own list must be readable', t => {
  const r = copied(t), { base, copy, commit, own } = r, go = run => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }); own(RP + 'src/new.ts', 'n'); assert.ok(go(r.run))
  const changed = by => (cmd, args, opts) => { const x = r.run(cmd, args, opts); return args.includes('check-ignore') ? { ...x, ...by(x) } : x }, dumb = e => !(e instanceof Wrong) && /cannot say what is left out here/.test(e.message)
  assert.throws(() => go(changed(() => ({ stderr: 'warning: unable to access a list' }))), dumb, 'a warning')
  assert.throws(() => go(changed(x => ({ stdout: x.stdout.split('\0').slice(0, -5).join('\0') + '\0' }))), dumb, 'cut short')
  assert.throws(() => go(changed(x => ({ stdout: x.stdout.replace('src/new.ts', 'src/old.ts') }))), dumb, 'of another name')
  assert.throws(() => go((cmd, args, opts) => args.includes('info/exclude') ? { status: 1, stdout: '', stderr: '' } : r.run(cmd, args, opts)), dumb, 'its own list cannot be found')
  const was = process.env.XDG_CONFIG_HOME, home = join(base, 'cfg'); mkdirSync(join(home, 'git/ignore'), { recursive: true })
  const plain = (cmd, args, opts = {}) => args.includes('core.excludesFile') && args.includes('--get') ? { status: 1, stdout: '', stderr: '' } : r.run(cmd, args, opts)
  try { process.env.XDG_CONFIG_HOME = home; assert.throws(() => go(plain), process.platform === 'win32' ? dumb : e => !(e instanceof Wrong), 'this PC\'s default list is no file: on Linux git itself stops, before it is asked') } finally { if (was === undefined) delete process.env.XDG_CONFIG_HOME; else process.env.XDG_CONFIG_HOME = was }
})
test('round 4: what the chat\'s own checkout leaves out is left out of its helper\'s copy too', t => {
  const { dir, own, send } = copied(t), list = join(dir, '.git/info/exclude'); mkdirSync(dirname(list), { recursive: true }); own(RP + 'src/mine.ts', 'KEY'); assert.ok(send())
  writeFileSync(list, 'mine.ts\n'); assert.throws(() => send(), e => e instanceof Wrong && /src\/mine\.ts/.test(e.message))
})
test('round 5: a send refused for the folder it was typed in gives no command that would run the other one, and says to replace what was typed', async t => {
  const { base, copy, commit, run } = copied(t), other = join(base, 'other'); mkdirSync(join(other, 'raptor-port/src'), { recursive: true })
  const words = typedIn(run, copy, { copy: other, commit }); assert.match(words, /Put in their place --copy "/); assert.ok(words.includes(resolve(copy).replaceAll('\\', '/')) && !words.includes(resolve(other).replaceAll('\\', '/')))
  const w = world(); w.deps.typedIn = () => 'elsewhere'; assert.equal(await w.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)), 2); assert.doesNotMatch(w.said.join('\n'), /npx vitest|D:\/c/i)
})
test('round 5: what a program was given to read a folder that is another user\'s stays; what points git elsewhere does not', t => {
  const { copy, dir, run } = copied(t), was = {}, set = { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'safe.directory', GIT_CONFIG_VALUE_0: '*', GIT_DIR: join(copy, '.git') }, seen = []
  try { for (const [k, v] of Object.entries(set)) { was[k] = process.env[k]; process.env[k] = v } assert.match(typedIn((c, a, o) => { seen.push(o.env); return run(c, a, o) }, copy), /--copy "/) } finally { for (const k of Object.keys(set)) if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k] }
  for (const env of seen) { assert.equal(env.GIT_CONFIG_COUNT, '1'); assert.equal(env.GIT_DIR, undefined) } assert.equal(typedIn(run, dir), null)
})
test('round 5: a copy\'s own sender says that its chat\'s checkout sends for it, by the whole line', t => {
  const { copy, dir, commit } = copied(t), own = trueRun((cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(copy, 'raptor-port'), encoding: 'utf8', ...opts })), said = typedIn(own, copy)
  assert.ok(said.includes(`${dir.replaceAll('\\', '/')}/raptor-port/scripts/ci/tests-send.mjs`) && said.includes(`--commit ${commit}`), said)
})
// ---- round 6's cases ([SMALL-TESTS-TO-GITHUB], D4871), each shown failing before the build ----
const inFolder = at => trueRun((cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: join(at, 'raptor-port'), encoding: 'utf8', ...opts }))
const withEnv = (set, f) => { const was = Object.fromEntries(Object.keys(set).map(k => [k, process.env[k]])); Object.assign(process.env, set); try { return f() } finally { for (const [k, v] of Object.entries(was)) if (v === undefined) delete process.env[k]; else process.env[k] = v } }
test('round 6: a copy\'s two settings, typed for a worktree of the chats\' git, stop no chat\'s own send', t => {
  const { base, dir, git, commit, run } = copied(t), helper = join(base, 'helper'), chat = join(base, 'chat')
  git('worktree', 'add', '-q', '-b', 'helper', helper); git('worktree', 'add', '-q', '-b', 'chat', chat)
  for (const [k, v] of [['raptor.host', dir], ['raptor.commit', commit]]) assert.equal(spawnSync('git', ['config', k, v], { cwd: helper }).status, 0)
  assert.equal(typedIn(run, dir), null, 'the chat those settings name'); assert.equal(typedIn(inFolder(chat), chat), null, 'another chat, by its own sender'); assert.equal(typedIn(inFolder(helper), helper), null, 'the worktree\'s own')
})
test('round 6: a copy\'s own sender never sends for itself nor for another copy, whatever it is given, and names the chat\'s', t => {
  const { base, copy, dir, commit } = copied(t), other = join(base, 'other'); mkdirSync(join(other, 'raptor-port/src'), { recursive: true })
  for (const from of [undefined, { copy, commit }, { copy: other, commit }]) {
    const said = typedIn(inFolder(copy), copy, from); assert.ok(said, 'refused at once: ' + from?.copy)
    assert.ok(said.includes(`${dir.replaceAll('\\', '/')}/raptor-port/scripts/ci/tests-send.mjs`) && said.includes(`--copy "${copy.replaceAll('\\', '/')}" --commit ${commit}`) && !said.includes(resolve(other).replaceAll('\\', '/')), said)
  }
})
test('round 6: a copy git may read only by a setting it was given is asked first and sent after, by the same setting', t => {
  const r = copied(t), { copy, commit } = r, foreign = (cmd, args, o = {}) => r.run(cmd, args, String(o.cwd ?? '').startsWith(copy) ? { ...o, env: { ...o.env ?? process.env, GIT_TEST_ASSUME_DIFFERENT_OWNER: '1' } } : o)
  assert.match(typedIn(foreign, copy, undefined) ?? '', /--copy "/)
  withEnv({ GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'safe.directory', GIT_CONFIG_VALUE_0: '*' }, () => {
    assert.equal(typedIn(foreign, copy, { copy, commit }), null); assert.deepEqual(snapshot(foreign, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }).changed, [])
  })
})
test('round 6: where nobody could say whose folder it was typed in, no line is given that would run one', async t => {
  for (const more of [[], ['--copy', 'D:/c', '--commit', 'a'.repeat(40)]]) {
    const w = world(); w.deps.typedIn = () => { throw Error('git cannot say whose checkout this is') }
    assert.equal(await w.go(...more), 4); assert.match(w.said.at(-1), /^NO RESULT: git cannot say/); assert.doesNotMatch(w.said.join('\n'), /npx vitest|D:\/c/i, more.join(' '))
  }
})
test('round 6: a file that gets a second name between the look and the add is refused, from a copy and from a chat\'s own folder', t => {
  const r = copied(t), { base, copy, dir, own, put, commit } = r; writeFileSync(join(base, 'outside.ts'), 'PRIVATE'); own(RP + 'src/new.ts', 'mine'); put(RP + 'src/new.ts', 'mine')
  for (const [from, top] of [[{ copy, commit }, copy], [undefined, dir]]) {
    const at = join(top, RP + 'src/new.ts'), run = (cmd, args, opts) => { if (cmd === 'git' && args.includes('add')) { rmSync(at, { force: true }); linkSync(join(base, 'outside.ts'), at) } return r.run(cmd, args, opts) }
    assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, from), /src\/new\.ts has a second name/, top)
  }
})
test('round 6: a clean-up that fails takes neither the answer nor whose code it was', async () => {
  const w = world(), take = w.deps.snapshot; w.deps.snapshot = (run, own, ...more) => { const s = take(run, own, ...more); rmSync(join(own, 'index')); mkdirSync(join(own, 'index')); return s }
  assert.equal(await w.go(), 0); assert.match(w.said.at(-1), /^PASSED: [^]*Whose code: D:\/here \(mine\)\.$/); assert.equal(w.noted.length, 1)
})
// ---- round 6, the cases beside its six ([SMALL-TESTS-TO-GITHUB], D4871): whose folder, by one place; every file its own, at one moment ----
test('round 6+: a checkout of the sender\'s own git is never taken as a copy, whatever the settings all its worktrees share say', t => {
  const { base, dir, git, commit, run } = copied(t), other = join(base, 'chat-b'); git('worktree', 'add', '-q', '-b', 'b', other)
  for (const [k, v] of [['raptor.host', dir], ['raptor.commit', commit]]) git('config', k, v)
  assert.match(typedIn(run, dir, { copy: other, commit }) ?? '', /checkout of this sender's own git/)
  assert.throws(() => snapshot(run, join(base, 'own'), [A], sendId('9', NOW), NOW, { copy: other, commit }), e => e instanceof Wrong && /checkout of this sender's own git/.test(e.message))
})
test('round 6+: git that does not answer settles nothing, so no words and no line; a git that says no has answered', t => {
  const { dir, copy, run } = copied(t), silent = { status: null, error: Object.assign(Error('spawnSync git ETIMEDOUT'), { code: 'ETIMEDOUT' }), stdout: '', stderr: '' }
  const dead = which => (cmd, args, o = {}) => which(o.cwd) ? silent : run(cmd, args, o)
  assert.throws(() => typedIn(dead(cwd => !cwd), dir), /git did not answer/, 'for the sender\'s own folder')
  assert.throws(() => typedIn(dead(cwd => cwd), copy), /git did not answer/, 'for the folder typed in')
  assert.throws(() => typedIn(dead(cwd => cwd), dir, { copy, commit: HASH }), /git did not answer/, 'for the copy named')
  assert.match(typedIn((cmd, args, o = {}) => o.cwd ? { status: 128, stdout: '', stderr: 'fatal: not a git repository' } : run(cmd, args, o), copy), /--copy "/)
})
test('round 6+: where git will not read the sender\'s own folder, nobody knows whose it is, and git\'s own words say why', t => {
  // by none of the machine's own settings: GitHub's Linux machines trust every folder
  const { base, dir, run } = copied(t), foreign = (cmd, args, o = {}) => run(cmd, args, { ...o, env: { ...o.env ?? process.env, GIT_TEST_ASSUME_DIFFERENT_OWNER: '1', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(base, 'no-settings') } })
  assert.throws(() => typedIn(foreign, dir), /git cannot say whose checkout this is: [^]*dubious ownership/)
})
test('round 6+: what the shell hands down to point git elsewhere reaches no git of a send, a chat\'s own or a copy\'s; its settings do', t => {
  const r = copied(t), { dir, copy, commit, own_ } = r, seen = [], run = (cmd, args, o = {}) => { if (cmd === 'git') seen.push([args.join(' '), o.env]); return r.run(cmd, args, o) }
  withEnv({ GIT_DIR: join(copy, '.git'), GIT_WORK_TREE: copy, GIT_INDEX_FILE: join(copy, '.git/index'), GIT_CEILING_DIRECTORIES: dirname(dir), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'raptor.seen', GIT_CONFIG_VALUE_0: 'yes' }, () => {
    const s = snapshot(run, own_, [A], sendId('9', NOW), NOW); assert.equal(resolve(s.top).toLowerCase(), resolve(dir).toLowerCase()); assert.ok(s.unsaved.includes('M ' + RP + B), 'the chat\'s own unsaved work')
    const c = snapshot(run, own_, [A], sendId('9', NOW), NOW, { copy, commit }); assert.deepEqual(c.changed, []); assert.equal(resolve(c.top).toLowerCase(), resolve(copy).toLowerCase())
    assert.equal(typedIn(run, dir), null)
  })
  assert.ok(seen.length > 20)
  for (const [line, env] of seen) { assert.ok(env, 'every git of a send is given the one environment: ' + line); assert.equal(env.GIT_CONFIG_COUNT, '1', line); assert.equal(env.GIT_CEILING_DIRECTORIES, undefined, line); assert.notEqual(env.GIT_DIR, join(copy, '.git'), line); assert.notEqual(env.GIT_INDEX_FILE, join(copy, '.git/index'), line) }
})
test('round 6+: a file that was another\'s while it was read, and is put right before the look, is not sent', t => {
  const r = copied(t), { base, copy, dir, own, put, commit } = r; writeFileSync(join(base, 'outside.ts'), 'PRIVATE'); own(RP + 'src/new.ts', 'mine'); put(RP + 'src/new.ts', 'mine')
  for (const [from, top] of [[{ copy, commit }, copy], [undefined, dir]]) {
    const at = join(top, RP + 'src/new.ts'), swap = to => { rmSync(at, { force: true }); if (to) linkSync(to, at); else writeFileSync(at, 'mine') }
    const run = (cmd, args, opts) => { if (cmd === 'git' && args.includes('add')) swap(join(base, 'outside.ts')); if (cmd === 'git' && args.includes('write-tree')) swap(); return r.run(cmd, args, opts) }
    assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, from), e => !(e instanceof Wrong) && /changed while it was read[^]*src\/new\.ts/.test(e.message), top)
  }
})
test('round 6+: a code file that becomes a folder between the look and the add takes in nothing nobody judged', t => {
  const r = copied(t), { copy, own, commit } = r, at = join(copy, RP + 'src/new.ts'); own(RP + 'src/new.ts', 'mine')
  const run = (cmd, args, opts) => { if (cmd === 'git' && args.includes('add')) { rmSync(at, { force: true }); mkdirSync(at); writeFileSync(join(at, 'notes.json'), '{"private":1}'); writeFileSync(join(at, 'in.ts'), 'x') } return r.run(cmd, args, opts) }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }), /src\/new\.ts is a folder here/); rmSync(at, { recursive: true })
})
test('round 6+: a send asks once whose folder it is; the snapshot takes that answer, and the last line names the folder', async t => {
  const r = repo(t), was = process.cwd(), asked = [], said = []
  const run = (cmd, args, opts = {}) => { if (cmd === 'git' && args[0] === 'rev-parse' && !opts.cwd && args.some(a => a === '--show-toplevel' || a === '--git-common-dir')) asked.push(args.join(' ')); return r.run(cmd, args, opts) }
  try { process.chdir(r.dir); assert.equal(await main(['--chat', '9', '--files', A, '--dry-run'], { run, log: s => said.push(s), note() {}, times: () => ({}) }), 4, said.join(' | ')) } finally { process.chdir(was) }
  assert.equal(asked.length, 1, asked.join(' | ')); assert.match(said.at(-1), /^NO RESULT: a dry run, nothing sent\. Whose code: [^]*work \(main\)\.$/)
})
test('round 6+: a copy\'s own sender whose settings name no checkout that can send gives no line; a copy named through a link is the copy', t => {
  const { base, dir, copy, commit, run } = copied(t), link = join(base, 'to-copy'); symlinkSync(copy, link, 'junction')
  assert.equal(typedIn(run, copy, { copy: link, commit }), null); assert.match(typedIn(run, join(link, 'raptor-port'), { copy, commit }) ?? 'let through', /shortcut/, 'D4855')
  const s = snapshot(run, join(base, 'own'), [A], sendId('9', NOW), NOW, { copy: link, commit }); assert.equal(resolve(s.top).toLowerCase(), resolve(copy).toLowerCase()); rmSync(link)
  assert.equal(spawnSync('git', ['config', 'raptor.host', join(base, 'gone')], { cwd: copy }).status, 0)
  const said = typedIn(inFolder(copy), copy); assert.match(said, /sends for no folder/); assert.doesNotMatch(said, /node "|--copy "/)
  assert.match(typedIn(run, dir, { copy, commit }), /does not say that it is this checkout's copy/, 'and the chat\'s own sender refuses it before anything is made')
})
test('round 6+: a sender that stands in a folder with no git of its own sends for nobody, though a checkout lies around it', t => {
  const { base, dir } = copied(t), inner = join(dir, 'inner'); mkdirSync(join(inner, 'raptor-port/src'), { recursive: true })
  for (const cwd of [dir, inner]) assert.match(typedIn(inFolder(inner), cwd) ?? '', /no git of its own[^]*sends for nobody/, cwd)
  assert.throws(() => snapshot(inFolder(inner), join(base, 'own'), [A], sendId('9', NOW), NOW), e => e instanceof Wrong && /sends for nobody/.test(e.message)); rmSync(inner, { recursive: true })
})
test('round 6+: a refusal for the folder gives no way back, whichever folder was named; a refusal for its files does', async () => {
  for (const words of ['D:/c is no copy of the project', 'D:/c has no git of its own', 'D:/c is a checkout of this sender\'s own git', 'D:/c does not say that it is this checkout\'s copy']) {
    const w = world(); w.deps.typedIn = () => words; assert.equal(await w.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)), 2); assert.doesNotMatch(w.said.join('\n'), /npx vitest/, words); assert.deepEqual(w.did(/snapshot/), [])
  }
  const files = world({ refuse: Object.assign(Error('x'), { wrong: 'package.json is not the commit\'s own' }) }); await files.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)); assert.match(files.said.join('\n'), /npx vitest run/)
})
// ---- round 7's cases ([SMALL-TESTS-TO-GITHUB], D4871), each shown failing before the build, but for the one that says it holds ----
const SHELLED = /--copy "[^"]*[$`]/                                   // both shells fill these in, inside "…"
/* A second recipe copy beside copied()'s own. */
function second(r, name, host = r.dir) {
  const at = join(r.base, name), tool = (...a) => assert.equal(spawnSync('git', a, { cwd: at, encoding: 'utf8' }).status, 0, a.join(' ')); mkdirSync(at)
  for (const p of readdirSync(r.copy)) if (p !== '.git') cpSync(join(r.copy, p), join(at, p), { recursive: true })
  tool('init', '-q'); tool('add', '-A'); tool('-c', 'user.name=c', '-c', 'user.email=c@c', 'commit', '-qm', 'copy'); tool('config', 'raptor.host', host); tool('config', 'raptor.commit', r.commit); return at
}
test('D4855: a send typed in a shortcut that leads inside a copy is refused, whatever it names', t => {
  const r = copied(t), { base, copy, commit, run } = r, b = second(r, 'copy-b'), short = join(base, 'short'); symlinkSync(join(copy, 'raptor-port'), short, 'junction')
  try {
    for (const from of [undefined, { copy: b, commit }, { copy, commit }]) assert.match(typedIn(run, short, from) ?? 'let through', /shortcut/)
  } finally { rmSync(short) }
})
test('round 7: a copy put in the named one\'s place while GitHub is asked is not sent', t => {
  const r = copied(t), { base, copy, commit } = r, other = second(r, 'other', join(base, 'another-chat')); writeFileSync(join(other, RP + 'src/gone.ts'), 'ANOTHER CHAT')
  const run = (cmd, args, o) => { const x = r.run(cmd, args, o); if (args.includes('ls-remote')) { renameSync(copy, join(base, 'aside')); renameSync(other, copy) } return x }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }))
})
test('round 7: the way back names the folder that was sent, not a shortcut that leads elsewhere by then', async t => {
  const r = copied(t), { base, dir, copy, commit } = r, b = second(r, 'copy-b'), link = join(base, 'current'), said = [], was = process.cwd(); let clock = NOW; symlinkSync(copy, link, 'junction')
  const run = (cmd, args, o) => { if (args.includes('refs/heads/tests/*')) { rmSync(link); symlinkSync(b, link, 'junction'); return { status: 1, stdout: '', stderr: 'no' } } return r.run(cmd, args, o) }
  try { process.chdir(dir); assert.equal(await main(['--chat', '9', '--files', A, '--copy', link, '--commit', commit], { run, log: x => said.push(x), note() {}, times: () => ({}), now: () => clock, sleep: async ms => { clock += ms } }), 4) } finally { process.chdir(was); rmSync(link) }
  const all = said.join('\n').replaceAll('\\', '/'); assert.match(all, /npx vitest run/); assert.ok(!all.includes(link.replaceAll('\\', '/')), all); assert.ok(all.includes(copy.replaceAll('\\', '/')))
})
test('round 7: no line is given for a folder whose name a shell would read as something else', t => {
  const r = copied(t), odd = second(r, 'copy$old')
  for (const said of [typedIn(r.run, odd), typedIn(inFolder(odd), odd)]) { assert.ok(said); assert.doesNotMatch(said, SHELLED) }
})
test('round 7: from a chat\'s own folder too, a code file that becomes a folder takes in nothing nobody judged', t => {
  const r = copied(t), { dir, put } = r, at = join(dir, RP + 'src/new.ts'); put(RP + 'src/new.ts', 'mine')
  const run = (cmd, args, o) => { if (cmd === 'git' && args.includes('add')) { rmSync(at, { force: true, recursive: true }); mkdirSync(at); writeFileSync(join(at, 'notes.json'), 'PRIVATE'); writeFileSync(join(at, 'in.ts'), 'x') } return r.run(cmd, args, o) }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW), /src\/new\.ts/)
})
test('round 7: git that does not answer the snapshot is no answer, never a wrong command', t => {
  const r = copied(t), { copy, commit } = r, silent = { status: null, error: Object.assign(Error('ETIMEDOUT'), { code: 'ETIMEDOUT' }), stdout: '', stderr: '' }
  for (const [word, from] of [['merge-base', undefined], ['cat-file', { copy, commit }], ['rev-list', { copy, commit }]]) {
    let asked = 0; const run = (cmd, args, o) => args.includes(word) && !(word === 'merge-base' && args.includes('--is-ancestor')) ? (asked++, silent) : r.run(cmd, args, o)
    assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, from), e => !(e instanceof Wrong), word); assert.ok(asked, word)
  }
})
test('round 7 (it holds today): what the shell hands down to point git elsewhere reaches no push, no delete, no listing and no gh', () => {
  const seen = []; withEnv({ GIT_DIR: 'D:/elsewhere/.git', GIT_WORK_TREE: 'D:/elsewhere' }, () => { const run = trueRun((cmd, args, o) => { seen.push(o.env); return { status: 0, stdout: '', stderr: '' } }); run('git', ['push']); run('gh', ['api']) })
  assert.equal(seen.length, 2); for (const env of seen) { assert.ok(env); assert.equal(env.GIT_DIR, undefined); assert.equal(env.GIT_WORK_TREE, undefined) }
})
// ---- the redesign of round 7's cases: its own tests, N1 to N15 ----
test('N1: a shortcut that leads deep inside a copy is refused too (D4855)', t => {
  const r = copied(t), b = second(r, 'b')
  const link = join(r.base, 'deep')
  symlinkSync(join(r.copy, RP, 'src/ui'), link, 'junction')
  try {
    for (const copy of [null, b, r.copy])
      assert.match(typedIn(r.run, link, copy && { copy, commit: r.commit }) ??
        'let through', /shortcut/)
  } finally { rmSync(link) }
})

test('N2: replacing a copy with identical settings, or rewriting them', t => {
  for (const replace of [true, false]) {
    const r = copied(t), { copy, commit } = r
    const b = second(r, 'same-settings')
    writeFileSync(join(b, RP + A), 'other work')
    let changed = false
    const later = []
    const run = (cmd, args, opts) => {
      if (changed) later.push(args.join(' '))
      const x = r.run(cmd, args, opts)
      if (!changed && args.includes('ls-remote')) {
        changed = true
        if (replace) {
          renameSync(copy, join(r.base, 'old'))
          renameSync(b, copy)
        } else {
          assert.equal(spawnSync('git',
            ['config', 'raptor.commit', 'b'.repeat(40)],
            { cwd: copy }).status, 0)
        }
      }
      return x
    }
    assert.throws(() => snapshot(run, r.own_, [A],
      sendId('9', NOW), NOW, { copy, commit }),
      e => !(e instanceof Wrong) &&
        /folder or its git changed/.test(e.message))
    assert.ok(changed)
    assert.deepEqual(later, [], 'stop immediately after the branch list')
  }
})

test('N12: replacement suppresses the ordinary way back', async t => {
  const r = copied(t), b = second(r, 'same'), said = []
  const was = process.cwd()
  let moved = false, network = 0
  const run = (cmd, args, opts) => {
    if (cmd === 'gh' || args.includes('push') ||
        args.includes('refs/heads/tests/*')) {
      network++
      return { status: 1, stdout: '', stderr: 'simulated' }
    }
    const x = r.run(cmd, args, opts)
    if (!moved && args.includes('ls-remote')) {
      moved = true
      renameSync(r.copy, join(r.base, 'old'))
      renameSync(b, r.copy)
    }
    return x
  }
  try {
    process.chdir(r.dir)
    assert.equal(await main(['--chat', '9', '--files', A,
      '--copy', r.copy, '--commit', r.commit],
      { run, log: s => said.push(s), times: () => ({}), note() {} }), 4)
  } finally { process.chdir(was) }
  assert.ok(moved)
  assert.equal(network, 0)
  assert.match(said.at(-1), /^NO RESULT: .*folder or its git changed/)
  assert.match(said.join('\n'), /Neither a pass nor a failed test/)
  assert.doesNotMatch(said.join('\n'), /SNAPSHOT TAKEN|npx vitest/)
})

test('N3: both corrections use actual folders and safe words', t => {
  const r = copied(t)
  const alias = join(r.base, 'host-link')
  symlinkSync(r.dir, alias, 'junction')
  try {
    const through = second(r, 'through', alias)
    const answer = typedIn(inFolder(through), through)
    assert.ok(answer.includes(r.dir.replaceAll('\\', '/')))
    assert.ok(!answer.includes(alias.replaceAll('\\', '/')))
  } finally { rmSync(alias) }

  for (const name of ['copy$old', 'copy`old', 'copy[1]']) {
    const odd = second(r, name)
    for (const s of [typedIn(r.run, odd), typedIn(inFolder(odd), odd)]) {
      assert.ok(s)
      assert.doesNotMatch(s, /node "|--copy "/)
      assert.ok(s.replaceAll('\\', '/').includes(odd.replaceAll('\\', '/')))
    }
    {
      const s = typedIn(inFolder(odd), odd)
      assert.ok(s.replaceAll('\\', '/').includes(r.dir.replaceAll('\\', '/')))
    }
  }
})

test('N4: shared history and shared Git are distinct reasons', t => {
  const r = repo(t), other = repo(t)
  r.git('config', 'raptor.host', other.dir)
  r.git('config', 'raptor.commit', r.git('rev-parse', 'HEAD'))

  // A real checkout with settings pointing at a different Git.
  assert.equal(typedIn(r.run, r.dir), null)
  assert.equal(r.snap().top.toLowerCase(), r.dir.toLowerCase())

  const sibling = join(r.base, 'sibling')
  r.git('worktree', 'add', '-q', '--detach', sibling)
  r.git('config', 'raptor.host', sibling)
  r.git('update-ref', '-d', 'refs/remotes/origin/main')

  // Missing main does not turn this worktree into a recipe copy.
  assert.equal(typedIn(r.run, r.dir), null)
  assert.throws(() => r.snap(),
    e => e instanceof Wrong && /git fetch origin/.test(e.message))
})

test('N6: operational Git failures are not negative history answers', t => {
  const r = copied(t)
  for (const [word, from] of [
    ['merge-base', undefined],
    ['cat-file', { copy: r.copy, commit: r.commit }],
    ['rev-list', { copy: r.copy, commit: r.commit }]
  ]) {
    for (const failure of [
      { status: 128, stdout: '', stderr: 'read failed' },
      { status: 0, stdout: 'cut answer', stderr: '' }
    ]) {
      let reached = false
      const run = (cmd, args, opts) => {
        if (args.includes(word)) {
          reached = true
          return failure
        }
        return r.run(cmd, args, opts)
      }
      assert.throws(() => snapshot(run, r.own_, [A],
        sendId('9', NOW), NOW, from),
        e => !(e instanceof Wrong) && /git/i.test(e.message))
      assert.ok(reached, word)
    }
  }
})

test('N7: a plain file that was never admitted cannot ride the add', t => {
  const r = copied(t)
  for (const [from, put] of [
    [{ copy: r.copy, commit: r.commit }, r.own],
    [undefined, r.put]
  ]) {
    put(RP + 'src/selected.ts', 'chosen')
    put('report.md', 'not chosen')
    let inserted = false
    const run = (cmd, args, opts) => {
      if (args.includes('add') && args.includes('--pathspec-from-file=-')) {
        inserted = true
        return r.run(cmd, args, {
          ...opts, input: opts.input + '\0:(top,literal)report.md'
        })
      }
      return r.run(cmd, args, opts)
    }
    assert.throws(() => snapshot(run, r.own_, [A],
      sendId('9', NOW), NOW, from),
      e => /nobody has judged it.*report\.md/.test(e.message))
    assert.ok(inserted)
  }
})

test('N8: the runner carries no decision between sends', t => {
  const r = copied(t), from = { copy: r.copy, commit: r.commit }
  assert.equal(typedIn(r.run, r.dir, from), null)
  assert.equal(spawnSync('git',
    ['config', 'raptor.host', join(r.base, 'elsewhere')],
    { cwd: r.copy }).status, 0)

  assert.throws(() => snapshot(r.run, r.own_, [A],
    sendId('9', NOW), NOW, from),
    e => e instanceof Wrong && /does not say/.test(e.message))
})

test('N8: real exceptions from either removal preserve the answer', async t => {
  for (const index of [true, false]) {
    const w = world()
    let hit = 0
    w.deps.remove = (p, opts) => {
      if ((p === join(w.deps.own, 'index')) === index) {
        hit++
        throw Error('deliberate removal failure')
      }
      rmSync(p, opts)
    }
    t.after(() => {
      if (w.deps.own)
        rmSync(w.deps.own, { recursive: true, force: true })
    })
    assert.equal(await w.go(), 0)
    assert.equal(hit, 1)
    assert.match(w.said.join('\n'), /Tidying up: deliberate removal failure/)
    assert.match(w.said.at(-1), /^PASSED: .*Whose code: D:\/here \(mine\)\.$/)
    assert.equal(w.noted.length, 1)
    assert.equal(w.noted[0].verdict, 'PASSED')
  }
})

test('N8: listing, push, API and deletion lose inherited Git locations',
  async () => {
    const w = world(), seen = [], play = w.deps.run
    w.deps.run = (cmd, args, opts) => {
      seen.push({ cmd, args, env: opts.env })
      return play(cmd, args, opts)
    }
    const old = process.env.GIT_DIR
    try {
      process.env.GIT_DIR = 'D:/another/.git'
      assert.equal(await w.go(), 0)
    } finally {
      if (old === undefined) delete process.env.GIT_DIR
      else process.env.GIT_DIR = old
    }
    for (const word of ['ls-remote', 'push', 'api', '--delete'])
      assert.ok(seen.some(x => x.args.includes(word)), word)
    for (const x of seen) {
      assert.equal(x.env.GIT_DIR, undefined)
      assert.equal(x.env.GIT_NO_REPLACE_OBJECTS, '1')
    }
  })

test('N9: another worktree changing settings cannot interrupt a send',
  async t => {
    for (const timeout of [false, true]) {
      const r = repo(t), tree = join(r.base, 'tree')
      r.git('worktree', 'add', '-q', '--detach', tree)
      const branch = n => r.git('-C', tree, 'checkout', '-q',
        '--track', '-b', n, 'origin/main')
      let sent, made = false, tested = false
      const later = []
      const w = world({
        finish: timeout ? Infinity : 3,
        runs: m => [{ ...m, head_sha: sent }]
      })
      const { typedIn: _t, snapshot: _s, ...deps } = w.deps
      deps.run = (cmd, args, o = {}) => {
        if (cmd === 'gh' || args.includes('push') ||
            args.includes('ls-remote')) {
          later.push([cmd, args.join(' '), o.cwd])
          if (cmd === 'gh' && /runs\/9\/jobs/.test(args.join(' ')) &&
              !tested) {
            tested = true
            branch('during')
            if (timeout)
              renameSync(join(r.dir, RP, 'src'), join(r.base, 'held'))
          }
          return w.deps.run(cmd, args, o)
        }
        if (args.includes('write-tree') && !made) {
          made = true
          branch('making')
        }
        const x = r.run(cmd, args, o)
        if (args.includes('commit-tree')) sent = x.stdout.trim()
        return x
      }
      const was = process.cwd()
      try {
        process.chdir(r.dir)
        assert.equal(await main(['--chat', '9', '--files', `${A} ${B}`],
          deps), timeout ? 4 : 0, w.said.join('\n'))
      } finally { process.chdir(was) }
      assert.ok(made && tested)
      assert.equal(w.did(DELETE).length, 1)
      assert.equal(w.did(/^gh run cancel/).length, timeout ? 1 : 0)
      assert.equal(w.noted[0].left, 'yes')
      assert.ok(later.length >= 4)
      for (const [cmd, args, cwd] of later) {
        assert.ok(cwd, `${cmd} ${args}`)
        assert.equal(resolve(cwd).toLowerCase(),
          resolve(r.dir).toLowerCase(), args)
      }
    }
  })

test('N11: identity survives ordinary work and detects replacements', t => {
  for (const mode of ['late', 'contents', 'git', 'note', 'commit']) {
    const r = copied(t), b = second(r, 'second')
    const word = mode === 'late' ? 'write-tree' : 'ls-remote'
    let did = false
    const run = (cmd, args, o) => {
      const x = r.run(cmd, args, o)
      if (!did && args.includes(word)) {
        did = true
        const old = join(r.base, 'old')
        if (mode === 'late') {
          renameSync(r.copy, old)
          renameSync(b, r.copy)
        } else if (mode === 'contents' || mode === 'git') {
          mkdirSync(old)
          for (const p of mode === 'git' ? ['.git'] : readdirSync(b)) {
            renameSync(join(r.copy, p), join(old, p))
            renameSync(join(b, p), join(r.copy, p))
          }
        } else {
          r.own('memo.md', 'ordinary note')
          if (mode === 'commit') {
            r.git('-C', r.copy, 'add', 'memo.md')
            r.git('-C', r.copy, '-c', 'user.name=t',
              '-c', 'user.email=t@t', 'commit', '-qm', 'note')
          }
        }
      }
      return x
    }
    const take = () => snapshot(run, r.own_, [A], sendId('9', NOW),
      NOW, { copy: r.copy, commit: r.commit })
    if (mode === 'note' || mode === 'commit') {
      const s = take()
      assert.deepEqual(s.changed, [])
      assert.ok(s.left.includes('memo.md'))
    } else {
      assert.throws(take, e => !(e instanceof Wrong) &&
        /folder or its git changed/.test(e.message), mode)
    }
    assert.ok(did, mode)
  }
})

test('N11: a worktree pointer is distinct from its Git directory', t => {
  const r = repo(t), tree = join(r.base, 'tree')
  r.git('worktree', 'add', '-q', '--detach', tree)
  const pointer = join(tree, '.git'), raw = inFolder(tree)
  let changed = false
  const run = (cmd, args, opts) => {
    const x = raw(cmd, args, opts)
    if (!changed && args.includes('write-tree')) {
      const bytes = readFileSync(pointer)
      renameSync(pointer, join(r.base, 'old-pointer'))
      writeFileSync(pointer, bytes)
      changed = true
    }
    return x
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    e => !(e instanceof Wrong) && /folder or its git changed/.test(e.message))
  assert.ok(changed)
})

test('N13: both Git answer checks recognise silence independently', t => {
  const r = copied(t)
  r.own(RP + 'src/new.ts', 'new')
  for (const word of ['--get-regexp', 'core.excludesFile']) {
    for (const failure of [
      { status: null, stdout: '', stderr: '' },
      { status: 0, stdout: '', stderr: '', error: Error('interrupted') }
    ]) {
      let asked = false
      const run = (cmd, args, opts) => {
        if (args.includes(word)) {
          asked = true
          return failure
        }
        return r.run(cmd, args, opts)
      }
      assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW),
        NOW, { copy: r.copy, commit: r.commit }),
        e => !(e instanceof Wrong) && /git did not answer/.test(e.message))
      assert.ok(asked, word)
    }
  }
})

test('N14: a shortcut out of a copy is refused, wherever it leads (D4855)', t => {
  const r = copied(t), b = second(r, 'b')
  const link = join(r.copy, 'probe')
  for (const target of [r.base, r.dir, b]) {
    symlinkSync(target, link, 'junction')
    try {
      for (const copy of [null, b, r.copy])
        assert.match(typedIn(r.run, link, copy && { copy, commit: r.commit }) ??
          'let through', /shortcut/, target)
    } finally { rmSync(link) }
  }
})

test('N14: an unsafe host is named without a command', t => {
  const r = copied(t), host = join(r.base, 'host$old')
  renameSync(r.dir, host)
  assert.equal(spawnSync('git', ['config', 'raptor.host', host],
    { cwd: r.copy }).status, 0)
  const s = typedIn(inFolder(r.copy), r.copy)
  assert.doesNotMatch(s, /node "|--copy "/)
  for (const p of [host, r.copy])
    assert.ok(s.replaceAll('\\', '/').includes(p.replaceAll('\\', '/')))
})

test('N15: the checkout checks the chosen name before its children', t => {
  const r = repo(t), name = RP + 'src/new.ts', file = join(r.dir, name)
  r.put(name, 'chosen')
  let changed = false
  const run = (cmd, args, opts) => {
    if (args.includes('--pathspec-from-file=-') && !changed) {
      changed = true
      rmSync(file)
      mkdirSync(file)
      writeFileSync(join(file, 'child.ts'), 'new')
    }
    return r.run(cmd, args, opts)
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    e => e instanceof Wrong && /src\/new\.ts is a folder here/.test(e.message))
  assert.ok(changed)
})

test('N15: missing decision stops before a real snapshot', async () => {
  const w = world()
  delete w.deps.snapshot
  assert.equal(await w.go('--dry-run'), 4)
  assert.match(w.said.at(-1), /could not establish whose folder this is/)
  assert.doesNotMatch(w.said.join('\n'), /SNAPSHOT TAKEN|npx vitest/)
})

test('N15: Git failure names the command after its settings', t => {
  const r = repo(t)
  r.put(RP + A, 'changed')
  let reached = false
  const run = (cmd, args, opts) => {
    if (args[0] === '-c' && args.includes('-m') &&
        args.includes('ls-files')) {
      reached = true
      return { status: 1, stderr: 'failed look', stdout: '' }
    }
    return r.run(cmd, args, opts)
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    /git ls-files failed: failed look/)
  assert.ok(reached)
})

// ---- a folder shortcut is refused (D4855), and round 8's small ones, each seen failing first ----
const through = said => said ?? 'let through'
test('D4855: two shortcuts one inside the other, a shortcut to a shortcut, and one in the middle of the address are each refused', t => {
  const r = copied(t), { base, dir, copy, commit, run } = r, b = second(r, 'copy-b'), made = []
  const link = (to, at) => { symlinkSync(to, at, 'junction'); made.push(at); return at }
  mkdirSync(join(base, 'outside'))
  const current = link(copy, join(base, 'outside/current'))
  link(dir, join(copy, 'exit')); link(b, join(copy, 'to-b')); const again = link(current, join(base, 'again'))
  try {
    for (const at of [join(current, 'exit'), join(current, 'to-b'), join(current, 'exit/raptor-port'), again, join(again, 'exit'), join(current, 'raptor-port/src')])
      for (const from of [undefined, { copy, commit }, { copy: b, commit }]) assert.match(through(typedIn(run, at, from)), /shortcut/, at)
  } finally { for (const at of made.reverse()) rmSync(at) }
})
test('D4855: the refusal names the real folder and says to go there, and what is asked by its real address is judged as before', t => {
  const r = copied(t), { base, dir, copy, commit, run } = r, link = join(base, 'short'); symlinkSync(copy, link, 'junction')
  try {
    const said = typedIn(run, join(link, 'raptor-port'), { copy, commit })
    assert.ok(said.includes(join(copy, 'raptor-port')), said); assert.match(said, /Go to the folder itself/); assert.doesNotMatch(said, /node "|--copy "/)
  } finally { rmSync(link) }
  assert.equal(typedIn(run, join(copy, 'raptor-port'), { copy, commit }), null); assert.match(typedIn(run, copy), /does not name/); assert.equal(typedIn(run, dir), null)
  // the disk does not tell capitals apart on Windows, and a shell keeps them as they were typed
  if (process.platform === 'win32') { assert.equal(typedIn(run, dir.toUpperCase()), null); assert.equal(typedIn(run, copy.toLowerCase(), { copy, commit }), null) }
})
test('D4855: the shell\'s own address reaches the question, and nothing is sent from a shortcut', async t => {
  if (process.platform !== 'win32') return                               // there a program is always told the real one
  const r = copied(t), link = join(r.base, 'short'), said = [], asked = [], was = process.cwd(); symlinkSync(r.dir, link, 'junction')
  const run = (cmd, args, o) => { asked.push(args.join(' ')); return r.run(cmd, args, o) }
  try {
    process.chdir(join(link, 'raptor-port'))
    assert.equal(await main(['--chat', '9', '--files', A], { run, log: x => said.push(x), note() {}, times: () => ({}) }), 2, said.join('\n'))
  } finally { process.chdir(was); rmSync(link) }
  assert.match(said.at(-1), /^WRONG COMMAND: [^]*shortcut/); assert.ok(!asked.some(x => /push|write-tree|ls-remote/.test(x)), asked.join(' | '))
})
test('round 8: the sender started by a shortcut\'s address runs, and never ends as a pass with nothing said', t => {
  const r = repo(t), link = join(r.base, 'to-app'); symlinkSync(join(import.meta.dirname, '../..'), link, 'junction')
  try {
    const x = spawnSync(process.execPath, [join(link, 'scripts/ci/tests-send.mjs'), '--chat', '9'], { cwd: r.base, encoding: 'utf8' })
    assert.equal(x.status, 2, x.stdout + x.stderr); assert.match(x.stdout, /^WRONG COMMAND: /m)
  } finally { rmSync(link) }
})
test('round 8: a copy whose raptor-port or src is a link is no copy, and no way back leads through it', async t => {
  for (const part of ['raptor-port', 'raptor-port/src']) {
    const r = copied(t), { base, dir, copy, commit, run } = r, far = join(base, 'far'), at = join(copy, part), said = [], was = process.cwd()
    renameSync(at, far); symlinkSync(far, at, 'junction')
    try {
      process.chdir(dir)
      assert.equal(await main(['--chat', '9', '--files', A, '--copy', copy, '--commit', commit], { run, log: x => said.push(x), note() {}, times: () => ({}) }), 2, said.join('\n'))
      assert.match(said.at(-1), /link/, part); assert.doesNotMatch(said.join('\n'), /npx vitest/, part)
    } finally { process.chdir(was); rmSync(at) }
  }
})
test('round 8: a deleted file put back before the tree is written is no result, from a chat\'s folder and from a copy', t => {
  const gone = RP + 'src/gone.ts'
  for (const which of ['checkout', 'copy']) {
    const r = copied(t), top = which === 'copy' ? r.copy : r.dir, from = which === 'copy' ? { copy: r.copy, commit: r.commit } : undefined
    const text = readFileSync(join(top, gone)); rmSync(join(top, gone)); let back = false
    const run = (cmd, args, o) => { if (args.includes('write-tree')) { back = true; writeFileSync(join(top, gone), text) } return r.run(cmd, args, o) }
    assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, from), e => !(e instanceof Wrong) && /changed while it was read[^]*src\/gone\.ts/.test(e.message), which); assert.ok(back)
    // still gone, it goes as deleted
    rmSync(join(top, gone)); assert.ok(!r.names(snapshot(r.run, r.own_, [A], sendId('9', NOW), NOW, from)).includes(gone), which)
  }
  // taken out of git and left on the disk, or a folder where the file was: neither was put back
  const r = repo(t); r.git('rm', '-q', '--cached', 'root.txt'); assert.ok(!r.names(r.snap()).includes('root.txt'))
  rmSync(join(r.dir, gone)); mkdirSync(join(r.dir, gone)); r.put(gone + '/in.ts', 'x'); assert.ok(r.names(r.snap()).includes(gone + '/in.ts'))
})
test('round 8: a folder whose capitals on the disk are not git\'s stops no send', t => {
  if (process.platform !== 'win32') return
  const r = repo(t), at = n => join(r.dir, RP + 'src', n)
  r.put(RP + 'src/panel/one.ts', '1'); r.git('add', '-A'); r.git('commit', '-qm', 'p')
  renameSync(at('panel'), at('tmp_')); renameSync(at('tmp_'), at('Panel')); r.put(RP + 'src/Panel/two.ts', '2')
  assert.ok(r.names(r.snap()).some(p => /src\/panel\/two\.ts$/i.test(p)))
})
test('round 8: another raptor-port or src in the same place is another folder', t => {
  for (const part of ['raptor-port', 'raptor-port/src']) {
    const r = copied(t), at = join(r.dir, part), spare = join(r.base, 'spare'); cpSync(at, spare, { recursive: true })
    const place = whose(r.run, r.dir); place.check()
    renameSync(at, join(r.base, 'was')); renameSync(spare, at)
    assert.throws(() => place.check(), /changed while it was read/, part); place.own.check('repository')
  }
})
test('round 8: a copy\'s settings rewritten in place are other settings, of another length or of another time', t => {
  for (const how of ['size', 'time']) {
    const r = copied(t), file = join(r.copy, '.git/config'), text = readFileSync(file, 'utf8'), then = new Date(NOW - 60_000); utimesSync(file, then, then)
    const place = whose(r.run, r.copy, { copy: r.copy, commit: r.commit }); place.check()
    writeFileSync(file, how === 'size' ? text + '# more\n' : text.replace(r.commit, r.commit.replace(/^./, c => c === 'a' ? 'b' : 'a')))
    if (how === 'size') utimesSync(file, then, then)
    assert.throws(() => place.check(), /changed while it was read/, how)
  }
})
test('round 8: a list of GitHub\'s branches that is cut short is no answer', t => {
  const r = copied(t)
  const run = (cmd, args, o) => { const x = r.run(cmd, args, o); return args.includes('ls-remote') ? { ...x, stdout: x.stdout + 'abc123\trefs/hea' } : x }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy: r.copy, commit: r.commit }), e => !(e instanceof Wrong) && /complete list of branches/.test(e.message))
})
test('round 8: a copy\'s own sender gives no line for a host that is a checkout but cannot send', t => {
  const r = copied(t), host = join(r.base, 'host'), g = (...a) => assert.equal(spawnSync('git', a, { cwd: host, encoding: 'utf8' }).status, 0, a.join(' '))
  mkdirSync(join(host, 'raptor-port/src'), { recursive: true }); writeFileSync(join(host, 'raptor-port/src/a.ts'), 'a')
  g('init', '-q'); g('add', '-A'); g('-c', 'user.name=c', '-c', 'user.email=c@c', 'commit', '-qm', 'alone')
  assert.equal(spawnSync('git', ['config', 'raptor.host', host], { cwd: r.copy }).status, 0)
  const said = typedIn(inFolder(r.copy), r.copy); assert.match(said, /sends for no folder/); assert.doesNotMatch(said, /node "|--copy "/)
})
test('round 8: "send again" after a folder was swapped says to look first which folder stands there now', t => {
  const r = copied(t), place = whose(r.run, r.dir); renameSync(join(r.dir, 'raptor-port'), join(r.base, 'was')); mkdirSync(join(r.dir, 'raptor-port/src'), { recursive: true })
  assert.throws(() => place.check(), /[Ll]ook which folder stands there now[^]*send again/)
})
