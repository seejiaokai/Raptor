/* Real promisor reads, including the case where the gate mistakes a lost connection for an absent file. */
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = mkdtempSync(join(tmpdir(), 'docs-history-'))
const seed = join(root, 'seed'), origin = join(root, 'origin.git')
const history = fileURLToPath(new URL('./docsize-history.mjs', import.meta.url))
const gate = 'raptor-port/scripts/docsize.mjs'
const live = 'OUTSTANDING.md'
const walks = 'raptor-port/docs/img/handpass/'
const picture = walks + 'test/restored.png'
const beforeCut = '### [ALPHA] First\nOne\n### [BRAVO] Second\nTwo\n'
const noLazy = { GIT_NO_LAZY_FETCH: '1' }
let base

function run(cwd, cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', env: {
    ...process.env, DOCSGUARD_ALLOW: '', DOCSGUARD_BASE: base || '', GITHUB_EVENT_NAME: 'pull_request',
    GIT_TRACE2_EVENT: '', GIT_NO_LAZY_FETCH: '0', ...env,
  } })
  if (r.error) throw r.error
  return { code: r.status, out: r.stdout + r.stderr }
}
function ok(r) {
  assert.equal(r.code, 0, r.out)
  return r.out
}
function red(r, reason) {
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, reason)
}
const git = (cwd, ...args) => ok(run(cwd, 'git', args)).trim()
const trace = () => mkdtempSync(join(root, 'events-')).replaceAll('\\', '/')
const prove = dir => run(root, process.execPath, [history, 'prove', dir])
const fetch = (cwd, env) => run(cwd, process.execPath, [history, 'fetch'], env)
const offline = cwd => git(cwd, 'remote', 'set-url', 'origin', pathToFileURL(join(root, 'gone')).href)
function clone(full = false, branch = 'topic') {
  const cwd = mkdtempSync(join(root, 'clone-'))
  git(root, 'clone', '-q', ...(full ? [] : ['--filter=blob:none']), '--no-checkout', '-b', branch, pathToFileURL(origin).href, cwd)
  git(cwd, 'config', 'maintenance.auto', 'false')
  if (!full) git(cwd, 'sparse-checkout', 'set', '--no-cone', '/*', '!/' + walks + '**/*.png')
  git(cwd, 'checkout', '-q', branch)
  return cwd
}

before(() => {
  git(root, 'init', '-qb', 'main', seed)
  git(seed, 'config', 'user.name', 'Test')
  git(seed, 'config', 'user.email', 'test@example.invalid')
  git(seed, 'config', 'core.autocrlf', 'false')
  const commit = msg => { git(seed, 'add', '-A'); git(seed, 'commit', '-qm', msg) }
  const write = (f, text) => writeFileSync(join(seed, f), text)
  mkdirSync(join(seed, 'raptor-port/scripts'), { recursive: true })
  mkdirSync(join(seed, 'raptor-port/docs'))
  for (const name of ['docsize', 'docsize-stale', 'docsize-rulings', 'readings', 'held-by-tests'])
    copyFileSync(new URL('./' + name + '.mjs', import.meta.url), join(seed, 'raptor-port/scripts', name + '.mjs'))
  write('raptor-port/docs/held-by-tests.md', '# Built rules held by tests\n')
  write('HANDOFF.md', '## Now\n## Next, in order\n## Gate baseline\n')
  write('OUTSTANDING-ARCHIVE.md', '### [OLD] Finished\n')
  write('.gitignore', 'earlier\n')
  write(live, 'before base\n')
  write('pic.png', 'old picture')
  mkdirSync(join(seed, walks, 'test'), { recursive: true })
  write(picture, 'original walk')
  commit('earlier')
  git(seed, 'rm', '-q', picture)
  write('.gitignore', 'later\n')
  write(live, beforeCut)
  commit('base')
  base = git(seed, 'rev-parse', 'HEAD')
  git(seed, 'switch', '-qc', 'topic')
  write(live, beforeCut + 'extra\n')
  commit('edit')
  write(live, '### [ALPHA] First\nOne\n')
  write('pic.png', 'new picture')
  commit('cut BRAVO')
  git(seed, 'switch', '-qc', 'pictures', 'main')
  write('.gitignore', walks + '**/*.png\n')
  commit('picture rule')
  git(seed, 'restore', '--source=main~1', '--staged', '--worktree', '--', picture)
  commit('put back a picture deleted before the rule')
  git(seed, 'switch', '-qc', 'redraw')
  write(picture, 'new bytes')
  commit('change the restored picture')
  git(root, 'clone', '-q', '--bare', seed, origin)
  git(origin, 'config', 'uploadpack.allowFilter', 'true')
  git(origin, 'config', 'uploadpack.allowAnySHA1InWant', 'true')
})
after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }))

test('only the base, intervening backlog and earlier ignore file are missing and fetched, once', () => {
  const cwd = clone()
  const show = path => run(cwd, 'git', ['show', path], noLazy)
  assert.notEqual(show(base + ':' + live).code, 0)
  assert.match(ok(fetch(cwd, { DOCSGUARD_BASE: '' })), /fetched 3\b/)
  assert.equal(ok(show(base + ':' + live)), beforeCut)
  assert.equal(ok(show('HEAD^:' + live)), beforeCut + 'extra\n')
  assert.equal(ok(show('origin/main~1:.gitignore')), 'earlier\n')
  assert.notEqual(show(base + ':pic.png').code, 0)
  assert.notEqual(show(base + '~1:' + live).code, 0)
  offline(cwd)
  assert.match(ok(fetch(cwd)), /fetched 0\b/)
  const dir = trace()
  red(run(cwd, process.execPath, [gate], { ...noLazy, GIT_TRACE2_EVENT: dir }), /\[BRAVO\] is GONE/)
  assert.match(ok(prove(dir)), /On-demand fetches: 0\b/)
})

test('a deleted picture put back passes, new bytes fail, neither downloads the old picture', () => {
  const env = { DOCSGUARD_BASE: git(seed, 'rev-parse', 'pictures^') }
  const id = git(seed, 'rev-parse', 'main~1:' + picture)
  // Commit before cloning. Staging a redraw locally can itself fetch the old picture.
  for (const fresh of [false, true]) {
    const cwd = clone(false, fresh ? 'redraw' : 'pictures')
    ok(fetch(cwd, env))
    assert.notEqual(run(cwd, 'git', ['cat-file', '-e', id], noLazy).code, 0)
    const dir = trace()
    const r = run(cwd, process.execPath, [gate], { ...env, GIT_TRACE2_EVENT: dir })
    if (fresh) red(r, /1 walk picture\(s\) saved/)
    else assert.match(ok(r), /docsize OK/)
    assert.match(ok(prove(dir)), /On-demand fetches: 0\b/)
  }
})

test('a full copy needs no remote', () => {
  const cwd = clone(true)
  offline(cwd)
  assert.match(ok(fetch(cwd)), /full copy/i)
})

test('the remote cannot supply the requested objects', () => {
  const cwd = clone()
  offline(cwd)
  red(fetch(cwd), /fatal:/)
})

test('both forms of absent path are allowed, a lazy fetch is counted', () => {
  const cwd = clone(), dir = trace()
  const show = path => run(cwd, 'git', ['show', base + ':' + path], { GIT_TRACE2_EVENT: dir })
  assert.equal(show('missing').code, 128)
  writeFileSync(join(cwd, 'new'), 'new')
  assert.equal(show('new').code, 128)
  assert.equal(ok(show(live)), beforeCut)
  assert.match(ok(prove(dir)), /On-demand fetches: 1\b/)
})

test('missing, torn, interrupted and unexpected evidence all fail', () => {
  const cwd = clone(), dir = trace()
  const env = { GIT_TRACE2_EVENT: dir }
  const fail = () => red(prove(dir), /cannot be trusted/)
  fail()
  ok(run(cwd, 'git', ['rev-parse', 'HEAD'], env))
  fail()
  ok(run(cwd, 'git', ['show', 'HEAD:' + live], env))
  ok(prove(dir))
  const file = join(dir, readdirSync(dir)[0])
  const lines = readFileSync(file, 'utf8').trimEnd().split('\n')
  writeFileSync(file, lines.slice(0, -2).join('\n') + '\n')
  fail()
  writeFileSync(file, lines.join('\n') + '\n{')
  fail()
  lines.splice(2, 0, JSON.stringify({ ...JSON.parse(lines[0]), event: 'error', fmt: 'unexpected', msg: 'unexpected' }))
  writeFileSync(file, lines.join('\n') + '\n')
  fail()
})

test('failed show, diff and log reads are each caught beside a successful show', () => {
  const cwd = clone()
  offline(cwd)
  for (const args of [['show', base + ':' + live], ['diff', base, '--', live], ['log', '-SBRAVO', '--', live]]) {
    const dir = trace(), env = { GIT_TRACE2_EVENT: dir }
    ok(run(cwd, 'git', ['show', 'HEAD:' + live], env))
    assert.notEqual(run(cwd, 'git', args, env).code, 0)
    red(prove(dir), /cannot be trusted/)
  }
})

test('cut item with origin gone passes the gate alone but fails the proof', () => {
  const cwd = clone(), dir = trace()
  offline(cwd)
  assert.match(ok(run(cwd, process.execPath, [gate], { GIT_TRACE2_EVENT: dir })), /docsize OK/)
  red(prove(dir), /cannot be trusted/)
})
