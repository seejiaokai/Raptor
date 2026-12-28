/* THE GITHUB LINK'S PUBLISH STEP — his D3353, D3356, [PAGES-FOLLOWS-MAIN]. Against a throwaway bare repository standing
 * in for GitHub: the main build and each preview land in their own place and never wipe each other, a closed pull
 * request's folder goes, the branch stays one commit, and two publishes racing each other both survive.
 *
 * Run alone: node --test raptor-port/scripts/pages-publish.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { publish, applySlot, slotDir, BRANCH, recordFor } from './pages-publish.mjs'
import { after } from './live-check.mjs'

const noSleep = () => {}

function world() {
  const root = mkdtempSync(join(tmpdir(), 'pages-publish-test-'))
  const remote = join(root, 'remote.git')
  execFileSync('git', ['init', '-q', '--bare', remote])
  const build = (name, files) => {
    const d = join(root, name)
    for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(d, p)), { recursive: true }); writeFileSync(join(d, p), text) }
    return d
  }
  const g = (...a) => execFileSync('git', ['--git-dir', remote, ...a], { encoding: 'utf8' }).trim()
  const files = () => g('ls-tree', '-r', '--name-only', BRANCH).split('\n').filter(Boolean).sort()
  const read = p => g('show', BRANCH + ':' + p)
  return { root, remote, build, g, files, read, done: () => rmSync(root, { recursive: true, force: true }) }
}

test('a slot names a place on the site, nothing else', () => {
  assert.equal(slotDir('main'), '')
  assert.equal(slotDir('pr-912'), 'pr/912')
  for (const bad of ['', 'pr-0', 'pr-', 'pr-01', 'pr-1/..', '../x', 'PR-1', 'pr-12345678', 'gh-pages'])
    assert.throws(() => slotDir(bad), bad)
})

test('main at the root, previews in their own folders, none wiping another', () => {
  const w = world()
  try {
    const main1 = w.build('main1', { 'index.html': 'MAIN 1', 'assets/a.js': 'a1', 'page-files.json': '{}' })
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: main1, sleep: noSleep }), 'pushed')
    assert.deepEqual(w.files(), ['.nojekyll', 'assets/a.js', 'index.html', 'page-files.json'])

    const pr5 = w.build('pr5', { 'index.html': 'PR 5', 'assets/b.js': 'b' })
    publish({ remote: w.remote, slot: 'pr-5', dist: pr5, sleep: noSleep })
    const pr6 = w.build('pr6', { 'index.html': 'PR 6' })
    publish({ remote: w.remote, slot: 'pr-6', dist: pr6, sleep: noSleep })
    assert.equal(w.read('index.html'), 'MAIN 1')
    assert.equal(w.read('pr/5/index.html'), 'PR 5')
    assert.equal(w.read('pr/6/index.html'), 'PR 6')

    /* a new main build: old root files go, the previews stay */
    const main2 = w.build('main2', { 'index.html': 'MAIN 2', 'assets/c.js': 'c' })
    publish({ remote: w.remote, slot: 'main', dist: main2, sleep: noSleep })
    assert.deepEqual(w.files(), ['.nojekyll', 'assets/c.js', 'index.html', 'pr/5/assets/b.js', 'pr/5/index.html', 'pr/6/index.html'])

    /* a preview rebuilt replaces only its own folder */
    const pr5b = w.build('pr5b', { 'index.html': 'PR 5 again' })
    publish({ remote: w.remote, slot: 'pr-5', dist: pr5b, sleep: noSleep })
    assert.equal(w.read('pr/5/index.html'), 'PR 5 again')
    assert.ok(!w.files().includes('pr/5/assets/b.js'), 'its old files go')
    assert.equal(w.read('index.html'), 'MAIN 2')

    /* a closed pull request's folder goes; the last one going takes pr/ with it */
    publish({ remote: w.remote, slot: 'pr-5', remove: true, sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-6', remove: true, sleep: noSleep })
    assert.deepEqual(w.files(), ['.nojekyll', 'assets/c.js', 'index.html'])

    /* the branch is one commit, never a growing history */
    assert.equal(w.g('rev-list', '--count', BRANCH), '1')
    /* the same build again changes nothing */
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: main2, sleep: noSleep }), 'unchanged')
  } finally { w.done() }
})

test('two publishes racing: the later push is refused and retried from the branch as it now stands', () => {
  const w = world()
  try {
    publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep })
    const pr7 = w.build('pr7', { 'index.html': 'PR 7' })
    const pr8 = w.build('pr8', { 'index.html': 'PR 8' })
    /* while pr-7's publish is between its fetch and its push, pr-8's lands */
    const r = publish({
      remote: w.remote, slot: 'pr-7', dist: pr7, sleep: noSleep,
      beforePush: () => publish({ remote: w.remote, slot: 'pr-8', dist: pr8, sleep: noSleep }),
    })
    assert.equal(r, 'pushed')
    assert.equal(w.read('pr/7/index.html'), 'PR 7')
    assert.equal(w.read('pr/8/index.html'), 'PR 8', 'the other publish is not lost')
    assert.equal(w.read('index.html'), 'MAIN')

    /* the lease is what saved it: with one attempt only, the racing push is refused outright, never forced over */
    const pr9 = w.build('pr9', { 'index.html': 'PR 9' })
    const pr10 = w.build('pr10', { 'index.html': 'PR 10' })
    assert.throws(() => publish({
      remote: w.remote, slot: 'pr-9', dist: pr9, attempts: 1, sleep: noSleep,
      beforePush: () => publish({ remote: w.remote, slot: 'pr-10', dist: pr10, sleep: noSleep }),
    }), /kept moving/)
    assert.equal(w.read('pr/10/index.html'), 'PR 10')
    assert.ok(!w.files().includes('pr/9/index.html'))
  } finally { w.done() }
})

test('refuses a build with no index.html, a build holding pr/, and removing the main link', () => {
  const w = world()
  try {
    assert.throws(() => publish({ remote: w.remote, slot: 'main', dist: w.build('e', { 'a.js': 'x' }), sleep: noSleep }), /index\.html/)
    assert.throws(() => publish({ remote: w.remote, slot: 'main', dist: join(w.root, 'nowhere'), sleep: noSleep }), /no build folder/)
    assert.throws(() => publish({ remote: w.remote, slot: 'main', dist: w.build('p', { 'index.html': 'x', 'pr/1/index.html': 'y' }), sleep: noSleep }), /keeps for itself/)
    assert.throws(() => publish({ remote: w.remote, slot: 'main', remove: true, sleep: noSleep }), /never removed/)
    /* nothing was pushed by any of them */
    assert.throws(() => w.g('rev-parse', '--verify', 'refs/heads/' + BRANCH))
  } finally { w.done() }
})

/* What starts pages.yml: its block `on:` as GitHub reads it, every line of it, without the comments and the empty lines */
const triggers = yml => {
  const lines = yml.split('\n').map(l => l.replace(/(^|\s)#.*$/, '').trimEnd()).filter(Boolean), at = lines.flatMap((l, i) => (/^['"]?on['"]?\s*:/.test(l) ? [i] : []))
  assert.equal(at.length, 1, 'one block of triggers')
  const rest = lines.slice(at[0]), end = rest.findIndex((l, i) => i > 0 && /^\S/.test(l))
  return rest.slice(0, end).join('\n')
}
const TRIGGERS = `on:
  push:
    branches: [main]
    paths:
      - '**'
      - '!**.md'
      - '!.claude/**'
      - '!.impeccable/**'
      - '!raptor-port/scripts/docsize*.mjs'
      - '!raptor-port/scripts/backlog-archive.mjs'
      - '!raptor-port/scripts/records-merge*'
      - '!.github/workflows/docs-guard.yml'
      - 'raptor-port/docs/held-by-tests.md'
      - 'raptor-port/docs/data-model.md'
      - 'raptor-port/docs/engine-rules.md'
      - 'raptor-port/docs/find-your-way.md'
      - 'raptor-port/docs/remarks-vocabulary.md'
      - 'raptor-port/docs/walk-scripts.md'
      - '.claude/hooks/**'
      - '.claude/settings.json'
      - 'raptor-port/public/**'
  workflow_run:
    workflows: ['Deploy to GitHub Pages']
    types: [completed]
    branches: [main]
  pull_request:
    types: [opened, synchronize, reopened, closed]
  workflow_dispatch:`
test('a trigger of the preview workflow taken out, commented out, added or written another way is seen', () => {
  const yml = readFileSync(new URL('../../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), types = '    types: [opened, synchronize, reopened, closed]\n'
  assert.equal(triggers(yml), TRIGGERS)
  const cases = {
    'the pull request\'s events commented out': [types, '    # types: [opened, synchronize, reopened, closed]\n'], 'the closing event taken out': [types, '    types: [opened, synchronize, reopened]\n'],
    'a second push, its name in quotes': ['\n  workflow_run:\n', '\n  \'push\':\n  workflow_run:\n'], 'one more trigger, its name in quotes': ['\n  workflow_dispatch:\n', '\n  workflow_dispatch:\n  "schedule":\n    - cron: "0 0 * * *"\n'],
    'a path filter on a pull request': [types, types + '    paths-ignore: ["**.md"]\n'], 'the push to main commented out': ['\n  push:\n    branches: [main]\n', '\n  # push:\n    # branches: [main]\n'], 'the push to any branch': ['\n  push:\n    branches: [main]\n', '\n  push:\n'],
  }
  for (const [what, [a, b]] of Object.entries(cases)) { assert.equal(yml.split(a).length, 2, what + ': its place'); assert.notEqual(triggers(yml.replace(a, () => b)), TRIGGERS, what) }
  // a comment, an empty line: not one
  assert.equal(triggers(yml.replace(types, '\n    # a word\n' + types.trimEnd() + ' # another\n')), TRIGGERS)
})

test('the preview workflow: notes-only told by the main checks\' own helper, every close runs, no preview without its own data', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const yml = readFileSync(join(here, '..', '..', '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  /* what starts it, whole. No path filter on a pull request: it would skip the closing event of a notes-only one and leave its preview up
     (the push to main has one, the checks' own: early-link.mjs, held equal in checks-passed.test.mjs) */
  assert.equal(triggers(yml), TRIGGERS)
  assert.match(yml, /node raptor-port\/scripts\/ci\/checks-passed\.mjs changes/)
  /* the preview is refused unless its page's own entry file carries the separation code itself (dataspace.ts's
     installer) and its own space — never the build setting alone: Vite writes `VITE_DATA_SPACE:` into every bundle
     built with it, wherever main.tsx passes import.meta.env whole, separation code or not (the code reads of chat 293,
     Opus and Fable, each blind) */
  assert.doesNotMatch(yml, /grep -q "VITE_DATA_SPACE:/)
  assert.match(yml, /grep -q 'would not let the' "dist\/\$entry"/)
  assert.match(yml, /grep -q "pr-\$PR" "dist\/\$entry"/)
})

/* THE WORKFLOWS' OWN CONDITIONS, WORKED OUT AS GITHUB DOES (28 Dec 26): what they say for each event is held, not how they are written. The few
   words they use (github.…, format, ==, &&, ||, text in single quotes) mean the same in JavaScript; any other word stops the test */
const workflow = file => readFileSync(new URL('../../.github/workflows/' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const format = (text, ...of) => text.replace(/\{(\d+)\}/g, (_, i) => of[i])
function says(expression, github) {
  const bare = expression.replace(/^\$\{\{([\s\S]*)\}\}$/, '$1'), words = bare.replace(/'[^']*'/g, '').match(/[A-Za-z_][\w.-]*/g) ?? []
  assert.deepEqual(words.filter(w => w !== 'format' && !/^github(\.[a-z_]+)+$/.test(w)), [], 'words this test does not know')
  return new Function('github', 'format', 'return ' + bare)(github, format)
}
/* one value of the workflow: a line `key: value`, or the lines folded under `key: >-`, from `from` on */
function value(yml, from, key) {
  const at = yml.indexOf(from); assert.ok(at >= 0, from); const m = new RegExp('\\n( *)' + key + ': (.*)').exec(yml.slice(at)); assert.ok(m, key)
  if (m[2] !== '>-') return m[2]
  const lines = yml.slice(at + m.index + m[0].length + 1).split('\n'), end = lines.findIndex(l => !l.startsWith(m[1] + '  ')); return lines.slice(0, end).join(' ')
}
const HEAD = 'f'.repeat(40), followed = over => ({ event_name: 'workflow_run', event: { workflow_run: { id: 52212199709, run_attempt: 2, head_sha: HEAD, conclusion: 'success', event: 'push', head_branch: 'main', ...over } } })
test('pages.yml: the main link\'s job starts on a push to main, by hand, and after main\'s own checks passed: on nothing else', () => {
  const starts = github => !!says(value(workflow('pages.yml'), '\n  main-link:\n', 'if'), github)
  assert.equal(starts({ event_name: 'push', event: {} }), true); assert.equal(starts({ event_name: 'workflow_dispatch', event: {} }), true); assert.equal(starts(followed()), true)
  for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped', 'neutral', 'action_required', 'stale', 'startup_failure', null]) assert.equal(starts(followed({ conclusion })), false, String(conclusion))
  for (const event of ['pull_request', 'workflow_dispatch']) assert.equal(starts(followed({ event })), false, event)
  assert.equal(starts(followed({ head_branch: 'claude/x' })), false)
  for (const action of ['opened', 'synchronize', 'reopened', 'closed']) assert.equal(starts({ event_name: 'pull_request', event: { action } }), false, action)
})
test('pages.yml: the way and the commit handed to ci/early-link.mjs, for each event', () => {
  const yml = workflow('pages.yml'), step = '\n        id: newest\n', of = github => [says(value(yml, step, 'WAY'), github), says(value(yml, step, 'SHA'), github)]
  assert.deepEqual(of({ event_name: 'push', sha: A, event: {} }), ['prove', A])
  assert.deepEqual(of({ ...followed(), sha: A }), ['checked', HEAD], 'the commit whose checks passed, not main\'s newest, which GitHub files the run under')
  assert.deepEqual(of({ event_name: 'workflow_dispatch', sha: A, event: {} }), ['checked', ''])
  assert.equal(value(yml, step, 'run'), 'node raptor-port/scripts/ci/early-link.mjs "$WAY"')
})
test('pages.yml: a run that follows main\'s checks carries their run and attempt in its name, as live-check.mjs looks for it; no other does', () => {
  const name = github => says(value(workflow('pages.yml'), 'name: GitHub link and previews', 'run-name'), github)
  assert.equal(name(followed()), after({ id: 52212199709, attempt: 2 }))
  for (const event_name of ['push', 'pull_request', 'workflow_dispatch']) assert.equal(name({ event_name, event: {} }), '')
})
test('deploy.yml: main\'s runs take turns with each other alone; one started again by hand, or by hand, cancels none of them', () => {
  const group = github => says(value(workflow('deploy.yml'), '\nconcurrency:\n', 'group'), github), push = (run_id, run_attempt) => ({ event_name: 'push', run_id, run_attempt, event: {} })
  assert.equal(group(push('1', '1')), group(push('2', '1')), 'a newer merge cancels an older one\'s')
  const main = group(push('2', '1')), others = [push('1', '2'), push('1', '3'), push('9', '2'), { event_name: 'workflow_dispatch', run_id: '3', run_attempt: '1', event: {} }, { event_name: 'pull_request', run_id: '4', run_attempt: '1', event: { pull_request: { number: 7 } } }]
  for (const g of others) assert.notEqual(group(g), main, JSON.stringify(g))
  assert.notEqual(group(push('1', '2')), group(push('9', '2')))
})

/* Run one step's own lines in bash, with a stand-in `gh` (any question about a pull request fails — none may be asked
   since his D3367 — and a main-link world from the other answers) and, where `fakeNode`, a stand-in `node` that only records what the step
   asked the publish step to do. Returns the step's outputs and the recorded publish calls. */
function runStep(stepName, env, { fakeNode = true, gh = {} } = {}) {
  const here = dirname(fileURLToPath(import.meta.url))
  const repo = join(here, '..', '..')
  const yml = readFileSync(join(repo, '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const at = yml.indexOf('      - name: ' + stepName + '\n') >= 0 ? yml.indexOf('      - name: ' + stepName + '\n') : yml.indexOf('name: ' + stepName + '\n')
  assert.ok(at >= 0, 'no step named ' + stepName)
  const from = yml.indexOf('        run: |\n', at) + '        run: |\n'.length
  const rest = yml.slice(from)
  const stop = rest.search(/\n {6}- |\n {2}[a-z-]+:\n/)
  const body = (stop < 0 ? rest : rest.slice(0, stop)).split('\n').map(l => l.replace(/^ {10}/, '')).join('\n')
  const dir = mkdtempSync(join(tmpdir(), 'pages-step-'))
  try {
    const answers = { main: gh.main || '', compare: gh.compare || '', runs: gh.runs || '', tree: gh.tree || '' }
    writeFileSync(join(dir, 'gh'), [
      '#!/usr/bin/env bash',
      'case "$2" in',
      `  */pulls/*) echo '{"message":"no pull-request question may be asked (D3367)"}'; exit 1;;`,
      `  */commits/main) echo '${answers.main}';;`,
      `  */compare/*) echo '${answers.compare}';;`,
      `  */git/commits/*) echo '${answers.tree}';;`,
      `  */actions/workflows/*) echo '${answers.runs}';;`,
      'esac', ''].join('\n'), { mode: 0o755 })
    const calls = join(dir, 'calls.txt'); writeFileSync(calls, '')
    if (fakeNode) writeFileSync(join(dir, 'node'), '#!/usr/bin/env bash\necho "$*" >> "' + calls.replace(/\\/g, '/') + '"\n', { mode: 0o755 })
    const out = join(dir, 'out.txt'); writeFileSync(out, '')
    const summary = join(dir, 'summary.txt'); writeFileSync(summary, '')
    const script = join(dir, 'step.sh'); writeFileSync(script, body)
    const binDir = dir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => '/' + d.toLowerCase())
    let failed = false
    try {
      execFileSync('bash', [script], {
        cwd: repo,
        env: { ...process.env, PATH: binDir + ':' + process.env.PATH, TOKEN: 'x', REPO: 'o/r', EVENT: 'workflow_run', GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: summary, ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch { failed = true }
    return { failed, out: readFileSync(out, 'utf8'), calls: readFileSync(calls, 'utf8'), summary: readFileSync(summary, 'utf8') }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

/* Nothing in the workflow asks GitHub about a pull request any more (his D3367): every preview's folder is published,
   taken down for a notes-only change, or removed on closing, as the event says. Run as GitHub would run the steps, with
   a stand-in `gh` that fails any question about a pull request, so a lookup left behind would show. */
test('pages.yml: no step asks GitHub about a pull request (D3367); each preview change does what its event says', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const yml = readFileSync(join(here, '..', '..', '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  assert.doesNotMatch(yml, /\/pulls\/|pull-requests:|--close|closed\.txt|closing note down/)
  const S = 'e'.repeat(40)
  /* the closing job takes the folder away, leaving nothing */
  const closing = runStep('Remove pr/<number>/', { PR: '5' })
  assert.ok(!closing.failed)
  assert.match(closing.calls, /--slot pr-5 --remove/)
  /* the preview's publish, or its notes-only take-down */
  const name = 'Publish under pr/<number>/ (or take it down when the change is notes only)'
  /* (the step's summary line then reads the build, which this stand-in has none of: only the call is checked) */
  assert.match(runStep(name, { PR: '5', SHA: S, CODE: 'true' }).calls, /--slot pr-5 --dist/)
  assert.match(runStep(name, { PR: '5', SHA: S, CODE: 'false' }).calls, /--slot pr-5 --remove/)
})
/* A closed pull request's folder goes whole, as a notes-only take-down's does: no note is left in its place (his D3367 —
   nothing a preview reads about another). A later rebuild of the same number lands as any preview does. */
test('closing or taking a preview down leaves nothing in its place; a rebuild of the same number lands as before', () => {
  const w = world()
  try {
    publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-5', dist: w.build('p5', { 'index.html': 'PR 5', 'assets/b.js': 'b' }), sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-6', dist: w.build('p6', { 'index.html': 'PR 6' }), sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-5', remove: true, sleep: noSleep })
    publish({ remote: w.remote, slot: 'pr-6', remove: true, sleep: noSleep })
    assert.deepEqual(w.files(), ['.nojekyll', 'index.html'])
    publish({ remote: w.remote, slot: 'pr-5', dist: w.build('p5b', { 'index.html': 'PR 5 reopened' }), sleep: noSleep })
    assert.deepEqual(w.files(), ['.nojekyll', 'index.html', 'pr/5/index.html'])
  } finally { w.done() }
})

/* Every job that runs the publish step has fetched every file the step imports: a job fetching only
   pages-publish.mjs stopped at once on its first import, so a closed pull request's preview (and the saved data the
   clean-up removes only once that preview is gone) stayed for good (chat 294's re-read, Opus F1). The last checkout
   before each run line is the one that counts — a later one replaces the files. */
test('pages.yml: each job that runs the publish step has fetched everything that step imports', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const imports = new Set()
  const walk = file => {
    const text = readFileSync(join(here, file), 'utf8')
    for (const m of text.matchAll(/from '(\.\.?\/[^']+)'/g)) {
      const next = join(dirname(file), m[1]).replace(/\\/g, '/')
      if (!imports.has(next)) { imports.add(next); walk(next) }
    }
  }
  // the publish step starts ci/early-link.mjs, which imports the publisher in its turn
  imports.add('ci/early-link.mjs'); for (const file of ['pages-publish.mjs', 'ci/early-link.mjs']) walk(file)
  const yml = readFileSync(join(here, '..', '..', '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const jobs = yml.split(/\n {2}(?=[a-z-]+:\n)/).slice(1)
  let checked = 0
  for (const job of jobs) {
    const name = job.slice(0, job.indexOf(':'))
    let fetched = null
    for (const step of job.split(/\n {6}- /)) {
      if (/uses: actions\/checkout/.test(step)) {
        const list = (step.match(/sparse-checkout: \|\n((?: {12}.*\n?)+)/) || [, '/*'])[1]
        fetched = list.split('\n').map(s => s.trim()).filter(Boolean)
      }
      if (/node raptor-port\/scripts\/(pages-publish|ci\/early-link)\.mjs/.test(step)) {
        checked++
        assert.ok(fetched, `${name}: runs the publish step with nothing fetched`)
        for (const f of ['pages-publish.mjs', ...imports]) {
          const path = '/raptor-port/scripts/' + f
          const has = fetched.some(p => p === '/*' || p === path || (p.endsWith('/') && path.startsWith(p)))
          assert.ok(has, `${name}: runs the publish step without ${path}`)
        }
      }
    }
  }
  assert.ok(checked >= 4, 'every job that publishes was found, and the main link\'s decision')
})

test('the files keep their bytes (no line-ending change on the way)', () => {
  const w = world()
  try {
    const text = 'line1\r\nline2\n'
    publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': text }), sleep: noSleep })
    const out = mkdtempSync(join(tmpdir(), 'pages-bytes-'))
    try {
      const blob = execFileSync('git', ['--git-dir', w.remote, 'show', BRANCH + ':index.html'])
      assert.equal(blob.toString('utf8'), text)
    } finally { rmSync(out, { recursive: true, force: true }) }
  } finally { w.done() }
})

/* the main link shown before main's own checks have passed (28 Dec 26): the proof is asked for right before every write */
test('a publish that must still be proved asks before every try, one after a refused try too, and a "no" writes nothing', () => {
  const w = world()
  try {
    publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep })
    const early = w.build('early', { 'index.html': 'EARLY' }), pr7 = w.build('pr7', { 'index.html': 'PR 7' })
    let asks = 0
    const race = () => publish({ remote: w.remote, slot: 'pr-7', dist: pr7, sleep: noSleep })
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: early, sleep: noSleep, beforePush: race, still: () => ++asks < 2 }), 'stopped')
    assert.equal(asks, 2); assert.equal(w.read('index.html'), 'MAIN'); assert.equal(w.read('pr/7/index.html'), 'PR 7')
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: early, sleep: noSleep, still: () => false }), 'stopped')
    assert.equal(w.read('index.html'), 'MAIN')
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: early, sleep: noSleep, still: () => true }), 'pushed')
    assert.equal(w.read('index.html'), 'EARLY'); assert.equal(w.read('pr/7/index.html'), 'PR 7')
  } finally { w.done() }
})
/* The command's surroundings in these tests: ci/gh-stand-in.mjs takes every call of `gh` it or a script it starts makes, on Windows as on Linux,
   and writes it down (asked(w)); none of this machine's keys to GitHub is handed on; git is found where it always is */
function alone(w, over = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GH|GITHUB)_/i.test(k)))
  return { ...env, NODE_OPTIONS: [env.NODE_OPTIONS, '--import=' + new URL('./ci/gh-stand-in.mjs', import.meta.url)].filter(Boolean).join(' '), GH_STAND_IN: join(w.root, 'asked.txt'), GH_CONFIG_DIR: w.root,
    SHA: '', UNTIL: '', REPO: 'o/r', GITHUB_STEP_SUMMARY: '', GITHUB_OUTPUT: '', ...over }
}
const asked = w => { const f = join(w.root, 'asked.txt'); return existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n') : [] }
/* what the proof asks of a commit right before a write, where nothing answers: main's own run of it, three times, ten seconds apart */
const REFUSED = sha => { const q = `asked: api repos/o/r/actions/workflows/deploy.yml/runs?event=push&head_sha=${sha}&per_page=100&page=1`; return [q, 'paused: 10000', q, 'paused: 10000', q] }
/* the answers to what is asked before a write by main's own checks: how the commit's own check ended, and where the commit stands to the one shown */
const REPLIES = (w, sha, { end = 'success', order = 'ahead', without } = {}) => {
  const run = { id: 1, event: 'push', head_sha: sha, head_branch: 'main', path: '.github/workflows/deploy.yml', repository: { full_name: 'o/r' }, run_attempt: 1, status: 'completed', conclusion: end }, file = join(w.root, 'says.json')
  writeFileSync(file, JSON.stringify([['deploy.yml/runs?event=push&head_sha=' + sha, { total_count: 1, workflow_runs: [run] }], ['...' + sha + '?', { status: order }]].filter((_, i) => i !== without))); return { SHA: sha, GH_STAND_IN_SAYS: file }
}
test('the stand-in for gh takes every way a script calls it, lets git through, and is in no script\'s way unasked', () => {
  const w = world()
  try {
    const file = join(w.root, 'calls.mjs'), run = env => spawnSync(process.execPath, [file], { encoding: 'utf8', env })
    writeFileSync(file, `import { execFile, execFileSync, spawn, spawnSync } from 'node:child_process'
const said = []
for (const [n, f] of Object.entries({ execFileSync, spawn, spawnSync })) for (const gh of ['gh', 'C:/x/gh.exe', '/usr/bin/gh']) try { f(gh, ['--version', n]); said.push('LET THROUGH ' + n) } catch (e) { if (!/a stand-in/.test(e.message)) said.push(n + ' ' + e.message) }
await new Promise(z => execFile('gh', ['--version', 'execFile'], { encoding: 'utf8' }, (e, out) => { if (!e || out !== '') said.push('LET THROUGH execFile'); z() }))
if (!/^git version/.test(execFileSync('git', ['--version'], { encoding: 'utf8' }))) said.push('no git')
console.log(JSON.stringify(said))
`)
    const r = run(alone(w)); assert.equal(r.status, 0, r.stderr); assert.equal(r.stdout, '[]\n')
    assert.deepEqual(asked(w), [...['execFileSync', 'spawn', 'spawnSync'].flatMap(n => Array(3).fill('asked: --version ' + n)), 'asked: --version execFile'])
    assert.deepEqual(Object.keys(alone(w)).filter(k => /TOKEN/i.test(k) && /^(GH|GITHUB)_/i.test(k)), [])
    assert.match(run({ ...alone(w), GH_STAND_IN: '' }).stderr, /names no file/)
  } finally { w.done() }
})
test('--early: where GitHub cannot be asked nothing is published and the step does not fail; it is for the main link alone', () => {
  const w = world()
  try {
    publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep })
    const dist = w.build('early', { 'index.html': 'EARLY' }), me = fileURLToPath(new URL('./pages-publish.mjs', import.meta.url))
    const env = alone(w, { SHA: 'd'.repeat(40) }), go = (...a) => spawnSync(process.execPath, [me, '--dist', dist, '--remote', w.remote, ...a], { encoding: 'utf8', timeout: 60_000, env })
    const r = go('--slot', 'main', '--early')
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /\[pages-publish\] main link: nothing published/); assert.doesNotMatch(r.stdout, /published the root/)
    assert.equal(w.read('index.html'), 'MAIN')
    assert.deepEqual(asked(w), REFUSED('d'.repeat(40)), 'asked of the stand-in, and of nobody else')
    assert.notEqual(go('--slot', 'pr-3', '--early').status, 0); assert.ok(!w.files().some(f => f.startsWith('pr/')))
    // not early, no answer is no "no": the step fails, and still nothing is written
    assert.notEqual(go('--slot', 'main').status, 0); assert.equal(w.read('index.html'), 'MAIN')
    assert.equal(cli(w, dist, REPLIES(w, 'd'.repeat(40)), '--slot', 'main').status, 0); assert.equal(w.read('index.html'), 'EARLY')
  } finally { w.done() }
})
test('pages.yml: only a push\'s publish is told to ask again; one that wrote nothing claims nothing in the summary', () => {
  const S = 'c'.repeat(40), name = 'Publish at the root, keeping every preview'
  const push = runStep(name, { SHA: S, EVENT: 'push', UNTIL: 'x' }), other = runStep(name, { SHA: S, EVENT: 'workflow_run', UNTIL: '' })
  assert.match(push.calls, /--slot main --dist raptor-port\/dist --early --remote/); assert.match(other.calls, /--slot main --dist raptor-port\/dist --remote/); assert.doesNotMatch(other.calls, /--early/)
  assert.doesNotMatch(push.summary, /The main GitHub link: https/)
})

/* THE RECORD BESIDE THE PAGE (28 Dec 26): main-link.json says which commit the main link shows and by which right, "checked" or "early". It is
   what live-check.mjs goes by, so it is written in the page's own commit and by nothing else */
const A = 'a'.repeat(40), B = 'b'.repeat(40), RECORD = 'main-link.json', words = (sha, by) => `{"sha":"${sha}","by":"${by}"}\n`
/* the branch's own bytes (read() trims) */
const bytes = (w, f = RECORD) => execFileSync('git', ['--git-dir', w.remote, 'show', BRANCH + ':' + f], { encoding: 'utf8' })
const main = (w, dist, sha, by, more = {}) => publish({ remote: w.remote, slot: 'main', dist, sleep: noSleep, record: { sha, by }, ...more })
/* the command as the step runs it */
const cli = (w, dist, env, ...a) => spawnSync(process.execPath, [fileURLToPath(new URL('./pages-publish.mjs', import.meta.url)), '--dist', dist, '--remote', w.remote, ...a], { encoding: 'utf8', timeout: 60_000, env: alone(w, env) })
test('the main link carries its commit and its right in the same commit as the page', () => {
  const w = world()
  try {
    assert.deepEqual([recordFor(A, true), recordFor(A, false)], [{ sha: A, by: 'early' }, { sha: A, by: 'checked' }])
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep, record: recordFor(A, true) }), 'pushed')
    assert.equal(bytes(w), words(A, 'early')); assert.equal(w.read('index.html'), 'MAIN')
    assert.equal(w.g('rev-list', '--count', BRANCH), '1', 'one commit, no parent: the two cannot disagree')
    assert.equal(cli(w, w.build('n', { 'index.html': 'NEXT' }), REPLIES(w, B), '--slot', 'main').status, 0)
    assert.equal(bytes(w), words(B, 'checked')); assert.equal(w.read('index.html'), 'NEXT')
    assert.deepEqual(w.files(), ['.nojekyll', 'index.html', RECORD])
  } finally { w.done() }
})
test('the same page from a newer commit, or by the other right, is pushed; the same commit by the same right is unchanged', () => {
  const w = world()
  try {
    const dist = w.build('m', { 'index.html': 'MAIN' })
    assert.equal(main(w, dist, A, 'early'), 'pushed'); assert.equal(main(w, dist, A, 'early'), 'unchanged')
    assert.equal(main(w, dist, A, 'checked'), 'pushed'); assert.equal(bytes(w), words(A, 'checked')); assert.equal(main(w, dist, A, 'checked'), 'unchanged')
    assert.equal(main(w, dist, B, 'checked'), 'pushed'); assert.equal(bytes(w), words(B, 'checked')); assert.equal(w.read('index.html'), 'MAIN')
  } finally { w.done() }
})
test('a preview published, rebuilt, removed or racing leaves main-link.json byte for byte and gets none of its own', () => {
  const w = world()
  try {
    const dist = w.build('m', { 'index.html': 'MAIN' }), pr = n => w.build('pr' + n, { 'index.html': 'PR ' + n })
    main(w, dist, A, 'checked')
    const same = what => { assert.equal(bytes(w), words(A, 'checked'), what); assert.deepEqual(w.files().filter(f => f.endsWith(RECORD)), [RECORD], what) }
    publish({ remote: w.remote, slot: 'pr-5', dist: pr(5), sleep: noSleep }); same('published')
    publish({ remote: w.remote, slot: 'pr-5', dist: pr('5b'), sleep: noSleep }); same('rebuilt')
    assert.equal(cli(w, pr(6), {}, '--slot', 'pr-6').status, 0); same('by the command, which needs no commit id')
    publish({ remote: w.remote, slot: 'pr-5', remove: true, sleep: noSleep }); same('removed')
    // a main publish lands between a preview's read of the branch and its push
    publish({ remote: w.remote, slot: 'pr-7', dist: pr(7), sleep: noSleep, beforePush: () => main(w, dist, B, 'checked') })
    assert.equal(bytes(w), words(B, 'checked')); assert.equal(w.read('pr/7/index.html'), 'PR 7')
  } finally { w.done() }
})
test('by main\'s own checks: asked before every try, of the version that very try would replace; a later one put there meanwhile stands', () => {
  const w = world()
  try {
    const seen = [], mine = w.build('c', { 'index.html': 'C' }), later = w.build('b', { 'index.html': 'LATER' }), C = 'c'.repeat(40)
    assert.equal(publish({ remote: w.remote, slot: 'main', dist: w.build('m', { 'index.html': 'MAIN' }), sleep: noSleep, still: s => { seen.push(s); return true } }), 'pushed') // no record yet
    main(w, w.build('m2', { 'index.html': 'MAIN' }), A, 'checked')
    assert.equal(main(w, mine, C, 'checked', { beforePush: () => main(w, later, B, 'early'), still: s => { seen.push(s); return s !== B } }), 'stopped')
    assert.deepEqual(seen, ['', A, B]); assert.equal(bytes(w), words(B, 'early')); assert.equal(w.read('index.html'), 'LATER')
    // a refused try with nothing later there goes on: a preview moved the branch
    assert.equal(main(w, mine, C, 'checked', { beforePush: () => publish({ remote: w.remote, slot: 'pr-7', dist: later, sleep: noSleep }), still: s => { seen.push(s); return true } }), 'pushed')
    assert.deepEqual(seen.slice(3), [B, B]); assert.equal(bytes(w), words(C, 'checked')); assert.equal(w.read('pr/7/index.html'), 'LATER')
    // a record in other bytes than the publisher's is one not read, never "none"
    const copy = join(w.root, 'copy'), git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    git('clone', '-q', '-b', BRANCH, w.remote, copy); writeFileSync(join(copy, RECORD), words(B, 'checked') + '\n'); git('-C', copy, '-c', 'user.name=x', '-c', 'user.email=x@x', 'commit', '-qam', 'by hand'); git('-C', copy, 'push', '-q', 'origin', BRANCH)
    assert.equal(main(w, later, B, 'checked', { still: s => { seen.push(s); return false } }), 'stopped'); assert.equal(seen.at(-1), null)
  } finally { w.done() }
})
test('the command asks it of GitHub: ahead of what the link shows it publishes; behind it, or its check no longer green, nothing; not told, it fails', () => {
  const w = world()
  try {
    const dist = w.build('n', { 'index.html': 'NEXT' }), order = `asked: api repos/o/r/compare/${A}...${B}?per_page=1`, stands = what => { assert.equal(bytes(w), words(A, 'checked'), what); assert.equal(w.read('index.html'), 'MAIN', what) }
    main(w, w.build('m', { 'index.html': 'MAIN' }), A, 'checked')
    for (const [what, over] of Object.entries({ behind: { order: 'behind' }, 'its check failed when started again': { end: 'failure' } })) {
      const r = cli(w, dist, REPLIES(w, B, over), '--slot', 'main'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /main link: nothing published — its own checks are no longer green, or the link already shows a later version/); assert.doesNotMatch(r.stdout, /published the root/); stands(what)
    }
    assert.ok(asked(w).includes(order), 'asked of the version on the branch, as fetched')
    for (const [what, over] of Object.entries({ 'not one line of history': { order: 'diverged' }, 'its check not read': { without: 0 }, 'the order not read': { without: 1 } })) {
      const r = cli(w, dist, REPLIES(w, B, over), '--slot', 'main'); assert.notEqual(r.status, 0, what); assert.match(r.stderr, /could not be asked again: nothing published/); stands(what)
    }
    assert.equal(cli(w, dist, REPLIES(w, B), '--slot', 'main').status, 0); assert.equal(bytes(w), words(B, 'checked')); assert.equal(w.read('index.html'), 'NEXT')
  } finally { w.done() }
})
test('a "no" from the proof writes no record: the one before stands', () => {
  const w = world()
  try {
    main(w, w.build('m', { 'index.html': 'MAIN' }), A, 'checked'); const early = w.build('e', { 'index.html': 'EARLY' })
    assert.equal(main(w, early, B, 'early', { still: () => false }), 'stopped'); assert.equal(bytes(w), words(A, 'checked')); assert.equal(w.read('index.html'), 'MAIN')
    assert.equal(cli(w, early, { SHA: B }, '--slot', 'main', '--early').status, 0); assert.equal(bytes(w), words(A, 'checked')); assert.deepEqual(asked(w), REFUSED(B))
  } finally { w.done() }
})
test('no whole commit id, nothing pushed; a build holding main-link.json is refused', () => {
  const w = world()
  try {
    const dist = w.build('m', { 'index.html': 'MAIN' })
    for (const SHA of ['', 'abc', A + 'a', A.toUpperCase(), 'main']) { const r = cli(w, dist, { SHA }, '--slot', 'main'); assert.notEqual(r.status, 0, SHA); assert.match(r.stderr, /whole commit id/, SHA) }
    for (const record of [{ sha: 'abc', by: 'checked' }, { sha: A, by: 'sure' }, { sha: A }]) assert.throws(() => publish({ remote: w.remote, slot: 'main', dist, sleep: noSleep, record }), /whole commit id/)
    assert.throws(() => main(w, w.build('own', { 'index.html': 'x', [RECORD]: words(B, 'checked') }), A, 'checked'), /keeps for itself/)
    assert.throws(() => publish({ remote: w.remote, slot: 'pr-5', dist, sleep: noSleep, record: { sha: A, by: 'checked' } }), /main link alone/)
    assert.throws(() => w.g('rev-parse', '--verify', 'refs/heads/' + BRANCH))
  } finally { w.done() }
})
test('a preview\'s build holding main-link.json is refused too, and for either link before anything is taken away or copied', () => {
  const w = world()
  try {
    const own = w.build('own', { 'a.js': 'a', 'index.html': 'x', [RECORD]: words(B, 'checked') })
    main(w, w.build('m', { 'index.html': 'MAIN' }), A, 'checked'); publish({ remote: w.remote, slot: 'pr-5', dist: w.build('p', { 'index.html': 'PR 5' }), sleep: noSleep })
    const was = w.g('rev-parse', BRANCH)
    assert.throws(() => publish({ remote: w.remote, slot: 'pr-5', dist: own, sleep: noSleep }), /keeps for itself/); assert.equal(w.g('rev-parse', BRANCH), was)
    for (const slot of ['main', 'pr-5']) {
      const work = w.build('work-' + slot, { 'index.html': 'MAIN', 'pr/5/index.html': 'PR 5' })
      assert.throws(() => applySlot(work, { slot, dist: own, ...(slot === 'main' ? { record: { sha: A, by: 'checked' } } : {}) }), /keeps for itself/)
      assert.deepEqual(readdirSync(work, { recursive: true }).map(f => f.replace(/\\/g, '/')).sort(), ['index.html', 'pr', 'pr/5', 'pr/5/index.html'], slot)
      assert.equal(readFileSync(join(work, 'pr/5/index.html'), 'utf8'), 'PR 5')
    }
  } finally { w.done() }
})
test('pages.yml: the publish step hands the script the commit it built, on every event; the words it prints are as they were', () => {
  const yml = readFileSync(new URL('../../.github/workflows/pages.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  const at = yml.indexOf('name: Publish at the root, keeping every preview'), step = yml.slice(at, yml.indexOf('\n  preview:\n', at)), build = yml.slice(0, at)
  assert.match(step, /\n          SHA: \$\{\{ steps\.newest\.outputs\.sha \}\}\n/); assert.match(build, /\n          ref: \$\{\{ steps\.newest\.outputs\.sha \}\}\n/)
  const w = world()
  try { assert.equal(cli(w, w.build('m', { 'index.html': 'MAIN' }), REPLIES(w, A), '--slot', 'main').stdout, '[pages-publish] published the root (main): pushed\n'); assert.equal(bytes(w), words(A, 'checked')) } finally { w.done() }
})
