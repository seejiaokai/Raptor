/* Real promisor reads, including the case where the gate mistakes a lost connection for an absent file. */
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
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
const home = 'raptor-port/docs/café.png'
const folder = walks + 'gallery/'
const accent = folder + 'café.png'
const extra = folder + 'été.png'
const drawing = walks + 'test/drawcheck-records/'
const ruling = path => '| D1 | 20 Sep 26 | **SPENT 21 Sep 26.** old | meaning | `' + path + '` |\n'
const src = 'raptor-port/src/example.ts'
const strict = { DOCSGUARD_STRICT: '1' }
const beforeCut = '### [ALPHA] First\nOne\n### [BRAVO] Second\nTwo\n'
const noLazy = { GIT_NO_LAZY_FETCH: '1' }
let base

function run(cwd, cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', env: {
    ...process.env, DOCSGUARD_ALLOW: '', DOCSGUARD_BASE: base || '', DOCSGUARD_STRICT: '', GITHUB_EVENT_NAME: 'pull_request',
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
  if (!full) git(cwd, 'sparse-checkout', 'set', '--no-cone', '/*', '!/raptor-port/docs/**/*.png')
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
  mkdirSync(join(seed, 'raptor-port/src'))
  write(src, 'export const n = 1\n')
  write('raptor-port/docs/file-map.md', '## File map\n### `raptor-port/src/` — the app\n| `example.ts` | example |\n')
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
  git(seed, 'switch', '-qc', 'source', 'main')
  write(src, 'export const n = 2\n')
  commit('change source')
  git(seed, 'switch', '-qc', 'home', 'main')
  write(home, 'a drawing')
  write('DECISIONS-ARCHIVE.md', ruling(home))
  commit('a ruling with a picture for its home')
  git(seed, 'switch', '-qc', 'gallery', 'main')
  mkdirSync(join(seed, folder), { recursive: true })
  write(accent, 'another drawing')
  write(walks + 'gallery-other.png', 'a similar name')
  commit('a folder with only an accented picture')
  git(seed, 'switch', '-qc', 'more')
  write(extra, 'one more drawing')
  commit('add to an existing folder')
  for (const [branch, name] of [['folder', folder], ['bare', folder.slice(0, -1)]]) {
    git(seed, 'switch', '-qc', branch, 'gallery')
    write('DECISIONS-ARCHIVE.md', ruling(name))
    commit('name the folder')
  }
  git(seed, 'switch', '-qc', 'drawings', 'pictures^')
  mkdirSync(join(seed, drawing), { recursive: true })
  for (let i = 0; i <= 5; i++) {
    const path = drawing + i + '.png'
    write(path, 'drawing ' + i)
    if (i) git(seed, 'rm', '-q', drawing + (i - 1) + '.png')
    git(seed, 'add', '-f', path)
    commit('drawing ' + i)
  }
  git(root, 'clone', '-q', '--bare', seed, origin)
  git(origin, 'config', 'uploadpack.allowFilter', 'true')
  git(origin, 'config', 'uploadpack.allowAnySHA1InWant', 'true')
})
after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }))

// This job runs before any install. Read its indented YAML steps and keep the commands exact.
const workflow = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8')
const lines = workflow.split(/\r?\n/).filter(line => line.trim() && !line.trimStart().startsWith('#'))
function block(lines, key) {
  const start = lines.indexOf(key)
  assert.notEqual(start, -1, key)
  const indent = ' '.repeat(key.search(/\S/) + 2)
  const body = []
  for (const line of lines.slice(start + 1)) {
    if (!line.startsWith(indent)) break
    body.push(line)
  }
  return body
}
const job = block(block(lines, 'jobs:'), '  docs-guard:')
const steps = []
for (const line of block(job, '    steps:')) {
  if (line.startsWith('      - ')) steps.push([line.slice(8)])
  else steps.at(-1).push(line.slice(8))
}
function step(name) {
  const hits = steps.filter(s => s[0] === 'name: ' + name)
  assert.equal(hits.length, 1, name)
  return hits[0]
}

test('workflow allows eight minutes and runs all four self-test parts before the gate', () => {
  assert.ok(job.includes('    timeout-minutes: 8'), 'eight-minute limit')
  const self = step('Self-test — the gate still catches a destroyed record')
  assert.deepEqual(self.slice(1), ['run: node raptor-port/scripts/docsize-selftest.mjs --parts 4'])
  assert.ok(steps.indexOf(self) < steps.indexOf(step('Inventory and ceilings against the base')))
})

test('workflow traces the strict gate and proves the same trace after success or failure', () => {
  const gateStep = step('Inventory and ceilings against the base')
  const proof = step('Check every history read')
  assert.ok(steps.indexOf(gateStep) < steps.indexOf(proof))
  assert.deepEqual(gateStep.slice(1), [
    'id: gate', 'env:', "  DOCSGUARD_STRICT: '1'",
    '  DOCSGUARD_BASE: ${{ github.event.pull_request.base.sha || github.event.before }}',
    '  GIT_TRACE2_EVENT: ${{ runner.temp }}/docs-guard-trace',
    'run: |', '  mkdir "$GIT_TRACE2_EVENT"', '  node raptor-port/scripts/docsize.mjs',
  ])
  assert.deepEqual(proof.slice(1), [
    "if: ${{ !cancelled() && (steps.gate.outcome == 'success' || steps.gate.outcome == 'failure') }}",
    'run: node raptor-port/scripts/docsize-history.mjs prove "$RUNNER_TEMP/docs-guard-trace"',
  ])
})

// Keep the real launcher, reads cases and closing code. Never run the full self-test here.
function mini(args, fault = '') {
  const source = readFileSync(new URL('./docsize-selftest.mjs', import.meta.url), 'utf8')
  const start = source.indexOf("scenario('unchanged backlog'")
  const reads = source.indexOf('function reads('), end = source.indexOf('const RFILES =')
  const last = source.lastIndexOf('\nif (worker) {')
  assert.ok(start > 0 && reads > start && end > reads && last > end)
  const script = join(root, 'mini.mjs')
  for (const name of ['docsize-reads.mjs', 'docsize-rulings.mjs', 'docsize.mjs', 'docsize-stale.mjs',
    'readings.mjs', 'held-by-tests.mjs', 'backlog-archive.mjs'])
    copyFileSync(new URL('./' + name, import.meta.url), join(root, name))
  writeFileSync(script, source.slice(0, start) + source.slice(reads, end) + `
    console.log('outside the helpers')
    if (process.env.FAULT === 'launch')
      scenario('expected refusal', true, c => { process.execPath = join(c.dir, 'missing-node') })
    for (let i = 1; i <= 4; i++) reads('case ' + i, () => '')
    if (take()) {
      const answer = () => {
        if (process.env.FAULT === 'miss') {
          failed++
          result('MISS  fifth')
          console.log('      first line\\n      last line')
        } else result(process.env.FAULT === 'skip' ? 'SKIP  fifth' : 'PASS  fifth')
      }
      if (process.env.FAULT !== 'dropped') answer()
      if (process.env.FAULT === 'doubled') answer()
    }
    if (process.send && process.argv[3] === '1') {
      const send = process.send.bind(process)
      process.send = report => {
        switch (process.env.FAULT) {
          case 'disagree': report.total++; break
          case 'two reports': send(report); break
          case 'bad total': report.total = 0; break
          case 'bad failed count': report.failed = -1; break
          case 'bad case number': report.ran[0] = 0; break
          case 'failure with exit zero': report.failed = 1; break
          case 'no report': process.exit(0)
          case 'killed': process.kill(process.pid, 'SIGKILL'); return
          case 'crash': throw new Error('planted crash')
          case 'exit': process.exitCode = 7; break
        }
        send(report)
      }
    }
  ` + source.slice(last))
  return run(root, process.execPath, [script, ...args], { FAULT: fault })
}

const parts = ['--parts', '4']
test('self-test parts keep every line once, run unshared code and close like the single process', () => {
  const single = ok(mini([])).trim().split('\n')
  assert.deepEqual(single, ['outside the helpers', 'PASS  reads: case 1', 'PASS  reads: case 2',
    'PASS  reads: case 3', 'PASS  reads: case 4', 'PASS  fifth', '', 'selftest OK — every scenario behaved as designed.'])
  const words = ok(mini(parts)).trim().split('\n')
  assert.equal(words.filter(l => l === 'outside the helpers').length, 4)
  assert.equal(words.at(-1), single.at(-1))
  assert.deepEqual(words.filter(l => l !== 'outside the helpers').sort(), single.slice(1).sort())
  const miss = mini(parts, 'miss')
  red(miss, /MISS  fifth\n      first line\n      last line\n/)
  assert.match(miss.out, /SELFTEST FAILED — 1 scenario\(s\) not caught as designed\.\s*$/)
})

test('a skip is announced in one process and fails by name in parts', () => {
  assert.match(ok(mini([], 'skip')), /SKIP  fifth\n\nselftest OK/)
  red(mini(parts, 'skip'), /SKIP  fifth[\s\S]*Missing scenario 5/)
})

test('a program that never started cannot count as an expected refusal', () => {
  const r = mini([], 'launch')
  red(r, /ENOENT/)
  assert.doesNotMatch(r.out, /PASS  expected refusal/)
})

test('an unknown option cannot start the ordinary self-test', () => {
  const r = mini(['--prats', '4'])
  red(r, /Unknown option.*--prats/)
  assert.doesNotMatch(r.out, /outside the helpers/)
})

for (const [fault, reason] of [
  ['two reports', /more than one closing report/], ['bad total', /invalid closing report/],
  ['bad failed count', /invalid closing report/], ['bad case number', /invalid scenario number 0/],
  ['failure with exit zero', /SELFTEST FAILED — 1 scenario/],
  ['dropped', /missing scenario/i], ['doubled', /twice/i], ['disagree', /disagree/i],
  ['no report', /no closing report/i], ['crash', /exited.*1/i], ['exit', /exited.*7/i],
  ['killed', process.platform === 'win32' ? /exited with code/ : /killed by SIGKILL/],
]) test('self-test parts refuse ' + fault, () => red(mini(parts, fault), reason))

test('self-test parts refuse an empty share', () => red(mini(['--parts', '6']), /Part 6: empty share/))

for (const full of [true, false]) for (const slash of [true, false]) {
  const name = slash ? folder : folder.slice(0, -1)
  const missing = new RegExp('D1 names `' + name + '` as a home, and no such file exists')
  const label = 'folder home (' + (full ? 'full' : 'sparse') + ', ' + (slash ? 'slash' : 'no slash') + ') '
  for (const [what, branch, from, file] of [
    ['new with its picture', 'gallery', 'origin/main', accent],
    ['receives a picture', 'more', 'origin/gallery', extra],
    ['untouched', 'gallery', 'HEAD', accent],
  ]) test(label + what, () => {
    const cwd = clone(full, branch)
    git(cwd, 'config', 'core.quotePath', 'true')
    assert.equal(git(cwd, 'ls-files', '-t', '-z', '--', file), (full ? 'H ' : 'S ') + file + '\0')
    writeFileSync(join(cwd, 'DECISIONS-ARCHIVE.md'), ruling(name))
    const r = run(cwd, process.execPath, [gate], { ...strict, DOCSGUARD_BASE: from })
    if (what === 'untouched') red(r, /D1 is new and names .*gallery.*does not touch/)
    else assert.match(ok(r), /docsize OK/)
  })
  test(label + 'needs its last picture', () => {
    const cwd = clone(full, slash ? 'folder' : 'bare')
    const check = () => run(cwd, process.execPath, [gate], { ...strict, DOCSGUARD_BASE: 'HEAD' })
    assert.equal(existsSync(join(cwd, accent)), full)
    assert.equal(git(cwd, 'ls-files', '-t', '-z', '--', folder), (full ? 'H ' : 'S ') + accent + '\0')
    assert.match(ok(check()), /docsize OK/)
    git(cwd, 'rm', '--sparse', '-q', '--', accent)
    assert.equal(git(cwd, 'ls-files', '--', folder), '')
    assert.equal(existsSync(join(cwd, folder)), false)
    red(check(), missing)
    mkdirSync(join(cwd, folder), { recursive: true })
    red(check(), missing)
    writeFileSync(join(cwd, '.git/info/exclude'), '*.tmp\n')
    writeFileSync(join(cwd, folder, 'ignored.tmp'), 'ignored')
    red(check(), missing)
    writeFileSync(join(cwd, folder, 'été.txt'), 'untracked')
    assert.match(ok(check()), /docsize OK/)
  })
}

test('an empty directory replacing the last tracked file cannot keep a folder home alive', () => {
  const cwd = clone(true, 'folder')
  rmSync(join(cwd, accent))
  mkdirSync(join(cwd, accent))
  red(run(cwd, process.execPath, [gate], { ...strict, DOCSGUARD_BASE: 'HEAD' }), /D1 names .*gallery.*no such file/)
})

test('a same-suffix file elsewhere cannot stand in for an explicitly named folder', () => {
  const cwd = clone(true, 'gallery')
  mkdirSync(join(cwd, 'other', walks), { recursive: true })
  writeFileSync(join(cwd, 'other', walks, 'gallery'), 'unrelated')
  writeFileSync(join(cwd, 'DECISIONS-ARCHIVE.md'), ruling(folder.slice(0, -1)))
  red(run(cwd, process.execPath, [gate], { ...strict, DOCSGUARD_BASE: 'HEAD' }), /D1 is new and names .*gallery.*does not touch/)
})

function startsIn(dir) {
  return readdirSync(dir).flatMap(file => readFileSync(join(dir, file), 'utf8').trim().split('\n')
    .map(line => JSON.parse(line)).filter(e => e.event === 'start'))
}

test('five replaced drawings keep the same parents without fetching pictures for each parent lookup', t => {
  const cwd = clone(false, 'drawings'), dir = trace()
  const env = { ...strict, DOCSGUARD_BASE: git(cwd, 'rev-parse', 'HEAD~5') }
  git(cwd, 'config', 'diff.renames', 'true')
  ok(fetch(cwd, env))
  assert.match(ok(run(cwd, process.execPath, [gate], { ...env, GIT_TRACE2_EVENT: dir })), /docsize OK/)
  const starts = startsIn(dir)
  const parents = starts.filter(e => e.argv.includes('show') && e.argv.includes('--format=%P'))
  assert.equal(parents.length, 5)
  for (const { argv: args } of parents)
    assert.equal(git(seed, ...args.slice(1)), git(seed, 'show', '-s', '--format=%P', args.at(-1)))
  // Only the overall diff can still fetch for rename detection.
  const proof = ok(prove(dir))
  const downloads = starts.filter(e => e.argv.includes('fetch'))
  const callers = starts.filter(e => downloads.some(d => d.sid.startsWith(e.sid + '/')))
  t.diagnostic(proof.trim() + ' ' + callers.map(e => e.argv.slice(1, 3).join(' ')).join(', '))
  assert.deepEqual(callers.filter(e => parents.includes(e)), [])
  assert.match(proof, /On-demand fetches: [01]\b/)
})

test('picture history lists even deleted pictures by id without probing their contents', () => {
  const cwd = clone(false, 'pictures')
  const env = { ...strict, DOCSGUARD_BASE: git(seed, 'rev-parse', 'pictures^') }
  ok(fetch(cwd, env))
  const dir = trace()
  assert.match(ok(run(cwd, process.execPath, [gate], { ...env, GIT_TRACE2_EVENT: dir })), /docsize OK/)
  assert.match(ok(prove(dir)), /On-demand fetches: 0\b/)
  const commands = startsIn(dir).map(e => e.argv)
  const lists = commands.filter(args => args.includes('--objects') && args.includes(walks))
  assert.equal(lists.length, 1)
  const args = lists[0].slice(1)
  assert.ok(args.includes('--filter=blob:none'), 'Git still checks the availability of every picture')
  const ids = rows => rows.split('\n').map(line => line.replace(/^[~?]/, '')).sort()
  assert.deepEqual(ids(git(cwd, ...args)), ids(git(seed, 'rev-list', '--objects', '--no-object-names', env.DOCSGUARD_BASE, '--', walks)))
})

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

test('strict gate refuses a cut item when the old backlog cannot be fetched, even without a trace', () => {
  const cwd = clone()
  offline(cwd)
  red(run(cwd, process.execPath, [gate], strict), /Git read failed.*show/i)
})

// Change PATH for just one child. Node can then report a real launch failure on Windows and Linux.
function standIn(cwd, script, body, env = {}) {
  const file = join(cwd, '.git', 'stand-in.cjs')
  writeFileSync(file, "const cp = require('node:child_process')\n" + body + "\nrequire('node:module').syncBuiltinESMExports()\n")
  return run(cwd, process.execPath, ['--require', file, ...script], env)
}

for (const command of ['show', 'diff', 'log']) {
  test('strict gate refuses a git ' + command + ' that never started', () => {
    const cwd = clone(true, 'source')
    if (command === 'log') {
      // Only a newly closed job mentioned on a rules page asks about incoming archives.
      mkdirSync(join(cwd, '.claude/rules'), { recursive: true })
      writeFileSync(join(cwd, '.claude/rules/bug-check.md'), '- [DONE-JOB] not built yet\n')
      writeFileSync(join(cwd, 'OUTSTANDING-ARCHIVE.md'), '### [OLD] Finished\n### [DONE-JOB] Finished\n')
    }
    const result = standIn(cwd, [gate], `
      const real = cp.execFileSync
      cp.execFileSync = (cmd, args, options) => {
        const match = {
          show: args.join(' ') === 'show ' + process.env.DOCSGUARD_BASE + ':OUTSTANDING.md',
          diff: args.includes('diff') && args.includes('-U0'),
          log: args.join(' ').startsWith('log --first-parent --merges '),
        }
        if (cmd === 'git' && match[process.env.FAIL])
          options = { ...options, env: { PATH: __dirname } }
        return real(cmd, args, options)
      }`, { ...strict, FAIL: command })
    red(result, new RegExp('Git read failed.*' + command, 'i'))
    assert.match(result.out, /ENOENT/)
  })
}

test('source change is fetched before the strict gate, whose words match an ordinary run', () => {
  const cwd = clone(false, 'source'), dir = trace()
  ok(fetch(cwd))
  const out = ok(run(cwd, process.execPath, [gate], { ...strict, GIT_TRACE2_EVENT: dir }))
  assert.match(ok(prove(dir)), /On-demand fetches: 0\b/)
  assert.equal(out, ok(run(cwd, process.execPath, [gate])))
})

test('a non-ASCII picture named as a ruling home counts in a full and a sparse copy', () => {
  for (const full of [true, false]) {
    const cwd = clone(full, 'home')
    assert.equal(existsSync(join(cwd, home)), full)
    assert.match(ok(run(cwd, process.execPath, [gate], { ...strict, DOCSGUARD_BASE: 'HEAD' })), /docsize OK/)
  }
})

test('a successful fetch that supplied nothing still fails after retry', () => {
  const result = standIn(clone(), [history, 'fetch'], `
    const real = cp.spawnSync
    cp.spawnSync = (cmd, args, options) =>
      real(cmd, args.includes('fetch') ? ['--version'] : args, options)`)
  red(result, /left some document versions missing/)
  assert.match(result.out, /Trying the download once more/)
})

test('a non-zero exit without a recorded error fails the proof', () => {
  const cwd = clone(true), dir = trace(), env = { GIT_TRACE2_EVENT: dir }
  ok(run(cwd, 'git', ['show', 'HEAD:' + live], env))
  assert.equal(run(cwd, 'git', ['diff', '--exit-code', base, 'HEAD'], env).code, 1)
  red(prove(dir), /diff stopped with code 1/)
})

test('rename limit warnings on a successful diff are harmless, a read error beside them still fails', () => {
  const cwd = clone(true), dir = trace(), env = { GIT_TRACE2_EVENT: dir, LC_ALL: 'C' }
  ok(run(cwd, 'git', ['show', 'HEAD:' + live], env))
  for (const name of ['a', 'b', 'c']) writeFileSync(join(cwd, name), 'new ' + name)
  git(cwd, 'add', '.')
  const diff = ['-c', 'diff.renameLimit=1', 'diff', '-M', '--cached', '--name-only']
  assert.match(ok(run(cwd, 'git', [...diff, '-C', '--find-copies-harder'], env)), /only found copies from modified paths/)
  git(cwd, 'rm', '-q', live, 'HANDOFF.md', 'pic.png')
  assert.match(ok(run(cwd, 'git', diff, env)), /exhaustive rename detection was skipped/)
  ok(prove(dir))
  assert.notEqual(run(cwd, 'git', ['show', 'unknown-ref:' + live], env).code, 0)
  red(prove(dir), /cannot be trusted/)
})
