/* TEMPORARY. Only the disposable pull-request runners may change revisions or plant damage. */
import { spawnSync } from 'node:child_process'
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const [, , mode, phase] = process.argv
const { RUNNER_TEMP: temp, GITHUB_SHA: pr, GITHUB_STEP_SUMMARY: summary } = process.env
const root = process.cwd()
const file = side => join(temp, 'docs-' + side + '.json')
const read = path => readFileSync(path, 'utf8')
const load = side => JSON.parse(read(file(side)))
const light = mode === 'new'
const gate = 'raptor-port/scripts/docsize.mjs'
const live = 'OUTSTANDING.md'
const pictures = 'raptor-port/docs/img/handpass/'
const history = join(temp, 'docsize-history.mjs')

function run(cmd, args, cwd = root, env = {}, input, bounded = false) {
  const start = Date.now()
  // On Ubuntu stop the whole group, including Git's children. Old gates may fetch every picture.
  const group = bounded && process.platform === 'linux'
  const r = spawnSync(group ? 'timeout' : cmd, group ? ['--kill-after=5s', '8m', cmd, ...args] : args, {
    cwd, encoding: 'utf8', input, maxBuffer: 64 << 20, env: { ...process.env, TMPDIR: temp, ...env },
    timeout: bounded && !group ? 8 * 60000 : undefined,
  })
  if (r.error?.code === 'ETIMEDOUT' || (group && (r.status === 124 || r.status === 137 || r.signal === 'SIGKILL')))
    return { code: 'stopped', stdout: r.stdout || '', stderr: r.stderr || '', seconds: (Date.now() - start) / 1000 }
  if (r.error || r.signal) throw r.error || new Error(cmd + ' stopped by ' + r.signal)
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, seconds: (Date.now() - start) / 1000 }
}
function git(...args) {
  const r = run('git', args)
  if (r.code) throw new Error(r.stderr)
  return r.stdout.trim()
}
const timed = (args, env, cwd) => run(process.execPath, args, cwd, env, undefined, true)
const rev = name => git('rev-parse', name)

// Preserve every diagnostic and count, including the commit named by the picture guard.
function normal(text) {
  return text.replace(/^(?:# )?[ \t]*duration_ms:?[ \t]+[\d.]+[ \t]*$/gm, '')
    .replace(/^ℹ duration_ms [\d.]+$/gm, '')
    .replace(/ \([\d.]+ms\)(?=$| #)/gm, '')
    .replaceAll(temp, '<temp>').replace(/<temp>\/[\w.-]+/g, '<temp>')
}
const answer = r => ({ code: r.code, stdout: normal(r.stdout), stderr: normal(r.stderr) })
const results = {}
function save(name, r, extra = {}) {
  console.log(name + ' — exit ' + r.code + ' in ' + r.seconds + ' s')
  results[name] = { answer: answer(r), seconds: r.seconds, ...extra }
  writeFileSync(file(mode), JSON.stringify(results, null, 2))
}

function check(name, base, expected, env = {}, cwd = root, offline = false) {
  const more = { DOCSGUARD_BASE: base, ...(light ? { DOCSGUARD_STRICT: '1' } : {}), ...env }
  const extra = { base, head: git('-C', cwd, 'rev-parse', 'HEAD'), expected }
  if (light) git('-C', cwd, 'config', 'maintenance.auto', 'false')
  if (light && !offline) extra.fetch = timed([history, 'fetch'], more, cwd)
  if (extra.fetch?.code === 'stopped') return save(name, { code: 'skipped', stdout: '', stderr: '', seconds: 0 }, extra)
  const trace = light && mkdtempSync(join(temp, 'history-'))
  if (trace) more.GIT_TRACE2_EVENT = trace
  const result = timed([gate], more, cwd)
  if (trace) extra.proof = timed([history, 'prove', trace], {}, cwd)
  save(name, result, extra)
}

// A local, filtered clone of the planted tip holds the cut file, never its parent.
// Serve it through a bare repo so only this temporary remote needs to allow filtering.
function disconnected() {
  const dir = mkdtempSync(join(temp, 'cut-'))
  const bare = join(dir, 'origin.git'), copy = join(dir, 'copy')
  git('init', '-q', '--bare', '-b', 'main', bare)
  writeFileSync(join(bare, 'objects/info/alternates'), git('rev-parse', '--absolute-git-dir') + '/objects\n')
  git('-C', bare, 'config', 'uploadpack.allowFilter', 'true')
  git('-C', bare, 'config', 'uploadpack.allowAnySHA1InWant', 'true')
  git('-C', bare, 'update-ref', 'refs/heads/main', rev('HEAD'))
  git('clone', '-q', '--no-checkout', '--filter=blob:none', pathToFileURL(bare).href, copy)
  const local = (...args) => git('-C', copy, ...args)
  local('sparse-checkout', 'set', '--no-cone', '/*', ...['png', 'jpg', 'zip'].map(ext => '!/raptor-port/docs/**/*.' + ext))
  local('checkout', '-q', '--detach', 'HEAD')
  // Warm only the ignore history so the separate picture check can finish.
  local('log', '--first-parent', '-m', '-p', '--', '.gitignore')
  local('remote', 'set-url', 'origin', pathToFileURL(join(dir, 'unreachable')).href)
  const id = rev(pr + ':' + live)
  const held = run('git', ['cat-file', '--batch-check'], copy, { GIT_NO_LAZY_FETCH: '1' }, id + '\n')
  if (held.code || held.stdout.trim() !== id + ' missing') throw new Error('Could not prove the old backlog was missing')
  check('Disconnected', pr, undefined, {}, copy, true)
}

function clean() {
  git('reset', '--hard', '-q', pr)
  git('clean', '-fdx', '-q')
  if (light) git('sparse-checkout', 'reapply')
  if (git('status', '--porcelain')) throw new Error('Dirty replay checkout')
}
function plant() {
  const redraw = git('ls-files', '--', pictures).split('\n').find(p => p.endsWith('.png') && !/\/drawcheck(-records)?\//.test(p))
  const fresh = pictures + 'docs-guard-' + pr + '/new.png'
  if (!redraw || existsSync(redraw) === light || existsSync(fresh)) throw new Error('Unexpected picture checkout')
  function edit(path, pattern) {
    const text = read(path), changed = text.replace(pattern, '')
    if (text === changed) throw new Error('Could not plant a deletion in ' + path)
    writeFileSync(path, changed)
    git('add', '--', path)
  }
  function picture(path) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, 'unique picture ' + pr + path)
    git('add', '--sparse', '-f', '--', path)
  }
  function trial(name, change, expected, env) {
    clean()
    change()
    // Both runners must produce the same commit id, which appears in the gate's answer.
    const date = '2026-12-19T12:00:00Z'
    const committed = run('git', ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
      'commit', '-qm', name, '--allow-empty'], root, { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date })
    if (committed.code) throw new Error(committed.stderr)
    check(name, pr, expected, env)
  }
  trial('Backlog cut', () => edit(live, /^### \[TEST-WEAKEN-GUARD\][\s\S]*?(?=^#)/m), '[TEST-WEAKEN-GUARD] is GONE')
  if (light) disconnected()
  trial('Ruling lost', () => {
    edit('.claude/decisions-full/how-we-work.md', /^\| D3090 \|.*\n/m)
    edit('.claude/rules/decisions/how-we-work.md', /^- .*\[D3090\]\.\n/m)
  }, 'D3090 is GONE')
  trial('Archive line lost', () => edit('OUTSTANDING-ARCHIVE.md', /^Delivered by ARCH-STACK step 1A:.*\n/m), 'is append-only')
  trial('New picture', () => picture(fresh), 'walk picture(s) saved')
  trial('Old picture changed', () => picture(redraw), 'walk picture(s) saved')
  trial('Handoff deleted', () => git('rm', '-q', 'HANDOFF.md'), 'HANDOFF.md is GONE')
  trial('Unmarked reading', () => {
    appendFileSync('raptor-port/src/main.tsx', "\n// the agent's reading: any row\n")
    git('add', 'raptor-port/src/main.tsx')
  }, 'speaks of a reading')
  trial('Failed Git read', () => {}, 'walk-picture check could not finish', { DOCSGUARD_FAIL_GIT: 'ls-files --stage' })
  trial('Harmless note', () => {
    appendFileSync('README.md', '\nA harmless note.\n')
    git('add', 'README.md')
  }, 'pass')
}

function replay() {
  const latest = git('rev-list', '--first-parent', '--merges', '-12', 'origin/main').split('\n')
  if (latest.length !== 12) throw new Error('Expected twelve merges')
  function at(name, sha) {
    git('checkout', '--detach', '-q', sha)
    check(name, rev('HEAD^1'))
  }
  for (const [i, sha] of latest.entries()) at('Main merge ' + (i + 1), sha)
  for (const n of [965, 840, 826]) {
    const name = 'Pull request ' + n, ref = 'refs/pull/' + n + '/merge'
    if (!git('ls-remote', '--refs', 'origin', ref)) {
      console.log(name + ' skipped — no merge ref')
      results[name] = { skip: 'No merge ref' }
      continue
    }
    git('fetch', '--no-tags', ...(light ? ['--filter=blob:none'] : []), 'origin', ref)
    at(name, rev('FETCH_HEAD'))
  }
}

function collect() {
  if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_EVENT_NAME !== 'pull_request' ||
      process.env.GITHUB_WORKSPACE !== root || git('branch', '--show-current') || rev('HEAD') !== pr ||
      git('status', '--porcelain')) throw new Error('Expected a clean, detached pull request runner')
  const steps = [...git('show', 'origin/main:.github/workflows/docs-guard.yml').matchAll(/^ +run: node (.+)$/gm)].map(m => m[1].split(' '))
  const power = steps.pop()
  if (!power.at(-1).endsWith('/powerapps-build-check.test.mjs') || steps.pop().join(' ') !== gate || steps.length !== 13)
    throw new Error('The live check changed. Check the step list.')
  const test = args => save(args.at(-1).split('/').pop(), run(process.execPath, args), { expected: 'pass' })
  if (phase === 'powerapps') {
    Object.assign(results, load(mode))
    return test(power)
  }
  if (light) copyFileSync('raptor-port/scripts/docsize-history.mjs', history)
  const sources = ['82ea2e81a9201738990b3e038be6126bdfc4771d', '18287d1adf51241d9775b87f5731cf7b755a2593'].map(sha => rev(sha + '^1'))
  if (light) check('Cold source change', sources[0], undefined, {}, root, true)
  for (const [i, base] of sources.entries()) check('Source change ' + (i + 1), base)
  for (const args of steps) test(args)
  check('Pull request gate', rev('HEAD^1'), 'pass')
  try {
    replay()
    clean()
    plant()
  } finally { clean() }
}

function compare() {
  const old = load('old'), current = load('new')
  const lines = ['| Check | Old exit | New exit | Fetch (s) | Extra downloads | Result |', '|---|---:|---:|---:|---|---|']
  // Fifteen current steps, twelve merges, three merge refs (or skips), nine plants.
  let failed = Object.keys(old).length !== 41 || Object.keys(current).length !== 43
  if (failed) lines.push('| Incomplete replay | | | | | FAIL |')
  for (const name of new Set([...Object.keys(old), ...Object.keys(current), 'Disconnected', 'powerapps-build-check.test.mjs'])) {
    const a = old[name], b = current[name]
    if (name === 'Cold source change') {
      const n = Number(b?.proof?.stdout.match(/On-demand fetches: (\d+)/)?.[1])
      const good = n > 0 && b.proof.code === 0 && JSON.stringify(b.answer) === JSON.stringify(old['Source change 1']?.answer)
      lines.push('| ' + [name, old['Source change 1']?.answer.code, b?.answer?.code, 'none', n, good ? 'Match' : 'FAIL'].join(' | ') + ' |')
      if (!good) failed = true
      continue
    }
    const offline = name === 'Disconnected'
    const same = a && b && a.head === b.head && a.base === b.base && a.skip === b.skip &&
      JSON.stringify(a.answer) === JSON.stringify(b.answer)
    const match = b?.expected === 'pass' ? b.answer.code === 0 : !b?.expected ||
      (b.answer.code === 1 && b.answer.stderr.includes(b.expected))
    const stopped = ['fetch', 'answer', 'proof'].find(k => a?.[k]?.code === 'stopped' || b?.[k]?.code === 'stopped')
    const valid = !stopped && (offline ? b?.answer && b.proof?.code === 1 && b.proof.stderr.includes('cannot be trusted') :
      same && match && (!b.head || (b.fetch?.code === 0 && b.proof?.code === 0)))
    const result = stopped ? 'FAIL — ' + (stopped === 'answer' ? 'gate' : stopped) + ' stopped after 8 min' :
      !valid ? 'FAIL' : offline ? 'Proof rejected' : b.skip || 'Match'
    const count = b?.proof?.stdout.match(/On-demand fetches: (.+)/)?.[1] || '—'
    lines.push('| ' + [name, a?.answer?.code ?? '—', b?.answer?.code ?? '—', b?.fetch?.seconds ?? '—', count, result].join(' | ') + ' |')
    if (!valid) { failed = true; console.error(name + ' failed. See both answers in the artifacts.') }
  }
  appendFileSync(summary, lines.join('\n') + '\n')
  if (failed) process.exitCode = 1
}

if (mode === 'compare') compare()
else if (mode === 'old' || mode === 'new') collect()
else throw new Error('Use old, new or compare')
