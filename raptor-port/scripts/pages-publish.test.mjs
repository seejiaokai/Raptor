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
import { publish, applySlot, slotDir, BRANCH, mainLinkGo, recordFor } from './pages-publish.mjs'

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
  /* the main link's decision is made by the one tested function (mainLinkGo, below) */
  assert.match(yml, /pages-publish\.mjs --main-go/)
  assert.match(yml, /repos\/\$REPO\/commits\/main/)
})

test('the main link: the checked commit, or main\'s newest when only notes came after it — never an older build, never an unchecked app change (Opus F1, Fable F1, Astra 3 and 4)', () => {
  const A = 'a'.repeat(40), B = 'b'.repeat(40)
  const cmp = (status, files) => ({ status, files: files.map(filename => ({ filename })) })
  /* main's newest commit is the one whose checks passed: published */
  assert.deepEqual(mainLinkGo({ runSha: A, tipSha: A }), { go: true, sha: A })
  /* a notes-only merge landed while the checks ran (it starts no run of its own): main's newest is published — the
     same app as the checked commit; before this fix the main link stayed on the build before A */
  assert.deepEqual(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', ['HANDOFF.md', '.claude/rules/decisions/how-we-work.md']) }), { go: true, sha: B })
  /* an app change after it: that change's own run publishes */
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', ['raptor-port/src/main.tsx']) }).go, false)
  /* a late re-run of an older check never puts an older build back (Fable's scenario 16) */
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('behind', []) }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('diverged', ['HANDOFF.md']) }).go, false)
  /* GitHub lists at most 300 files: a list that long is never taken as notes only; nothing read is never notes only */
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', Array(300).fill('HANDOFF.md')) }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', []) }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B }).go, false)
  /* a rebuild by hand with no commit whose checks passed publishes nothing (Astra 3) */
  assert.equal(mainLinkGo({ runSha: '', tipSha: B }).go, false)
  /* a code file moved into a notes path is still an app change: GitHub lists a rename by its new name, its old one in
     previous_filename — read both, as deploy.yml's --no-renames does (chat 294's re-read, Opus F2) */
  const renamed = { status: 'ahead', files: [{ filename: '.claude/x.ts', previous_filename: 'raptor-port/src/x.ts', status: 'renamed' }] }
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: renamed }).go, false)
  /* notes changed and then changed back: GitHub's comparison lists nothing, which alone is never read as notes only —
     but the same contents (one tree, as git names it) is the same build: published (Astra's re-read, chat 294) */
  const T = 'c'.repeat(40)
  assert.deepEqual(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', []), runTree: T, tipTree: T }), { go: true, sha: B })
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', []), runTree: T, tipTree: 'd'.repeat(40) }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('behind', []), runTree: T, tipTree: T }).go, false)
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', []), runTree: '', tipTree: '' }).go, false)
  /* two failed lookups leave the same error text on both sides — never "the same contents" (chat 294's second
     re-read, Opus F1: gh prints the error body to stdout and skips its -q filter) */
  assert.equal(mainLinkGo({ runSha: A, tipSha: B, compare: cmp('ahead', ['raptor-port/src/main.tsx']), runTree: GH_ERR, tipTree: GH_ERR }).go, false)
})

const GH_ERR = '{"message":"Not Found","documentation_url":"https://docs.github.com/rest/git/commits#get-a-commit-object","status":"404"}'

/* The main-link step's own lines, run in bash with a stand-in `gh` that answers the comparison with an app change and
   fails both tree lookups as gh does: the step must not write go=true (chat 294's second re-read, Opus F1 — the
   reader's test, kept). */
test('pages.yml: the main-link step does not publish an app change when the tree lookups fail', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const repo = join(here, '..', '..')
  const yml = readFileSync(join(repo, '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const start = yml.indexOf('        run: |\n', yml.indexOf('id: newest')) + '        run: |\n'.length
  const end = yml.indexOf("      - if: steps.newest.outputs.go == 'true'")
  const body = yml.slice(start, end).split('\n').map(l => l.replace(/^ {10}/, '')).join('\n')
  const A = 'a'.repeat(40), B = 'b'.repeat(40)
  const dir = mkdtempSync(join(tmpdir(), 'pages-main-step-'))
  try {
    writeFileSync(join(dir, 'gh'), [
      '#!/usr/bin/env bash',
      'case "$2" in',
      `  */commits/main) echo ${B};;`,
      `  */compare/*) echo '{"status":"ahead","files":[{"filename":"raptor-port/src/main.tsx"}]}';;`,
      `  */git/commits/*) echo '${GH_ERR}'; echo 'gh: Not Found (HTTP 404)' >&2; exit 1;;`,
      `  */actions/workflows/*) echo ${A};;`,
      'esac', ''].join('\n'), { mode: 0o755 })
    const out = join(dir, 'out.txt'); writeFileSync(out, '')
    const script = join(dir, 'step.sh'); writeFileSync(script, body)
    const binDir = dir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => '/' + d.toLowerCase())
    execFileSync('bash', [script], {
      cwd: repo,
      env: { ...process.env, PATH: binDir + ':' + process.env.PATH, TOKEN: 'x', REPO: 'o/r', EVENT: 'workflow_run', SHA: A, GITHUB_OUTPUT: out },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    assert.doesNotMatch(readFileSync(out, 'utf8'), /go=true/)
    assert.match(readFileSync(out, 'utf8'), /go=false/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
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
/* The fallback, run: an older check's run that survived the queue (its own commit says "no": an app change came after
   it) publishes main's newest checked commit — tested by running the step, not by its words (Astra's second re-read) */
test('pages.yml: a main-link run whose own commit says no publishes the newest checked commit', () => {
  const A = 'a'.repeat(40), B = 'b'.repeat(40)
  const r = runStep('The commit whose checks passed, or main\'s newest when only notes came after it',
    { SHA: A }, { fakeNode: false, gh: { main: B, compare: '{"status":"ahead","files":[{"filename":"raptor-port/src/main.tsx"}]}', runs: B, tree: '' } })
  assert.match(r.out, /go=true/)
  assert.match(r.out, new RegExp('sha=' + B))
  /* and with no newer checked commit, nothing */
  const none = runStep('The commit whose checks passed, or main\'s newest when only notes came after it',
    { SHA: A }, { fakeNode: false, gh: { main: B, compare: '{"status":"ahead","files":[{"filename":"raptor-port/src/main.tsx"}]}', runs: A, tree: '' } })
  assert.doesNotMatch(none.out, /go=true/)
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
    for (const m of text.matchAll(/from '\.\/([^']+)'/g)) {
      const next = join(dirname(file), m[1]).replace(/\\/g, '/')
      if (!imports.has(next)) { imports.add(next); walk(next) }
    }
  }
  walk('pages-publish.mjs')
  assert.ok(imports.has('ci/checks-passed.mjs'))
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
      if (/node raptor-port\/scripts\/pages-publish\.mjs/.test(step)) {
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
  assert.ok(checked >= 4, 'every job that publishes was found')
})

/* Only one main-link run may wait; a re-run of an older check (or a rebuild by hand) queued behind it replaces it, and
   that older commit says "no" while an app merge after it waits for its own run — which was just cancelled. So every
   main-link run that hears "no" for its own commit asks again with the newest main commit whose checks passed: the
   run that survives the queue publishes the best checked state (chat 294's re-read, Opus F3). */
test('pages.yml: a main-link run that hears "no" asks again with the newest commit whose checks passed', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const yml = readFileSync(join(here, '..', '..', '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  const step = yml.slice(yml.indexOf('id: newest'), yml.indexOf("- if: steps.newest.outputs.go == 'true'"))
  assert.doesNotMatch(step, /if \[ -z "\$SHA" \]; then\s+SHA=/)
  assert.match(step, /grep -qx 'go=true'/)
  assert.match(step, /actions\/workflows\/deploy\.yml\/runs\?branch=main&event=push&status=success/)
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
    assert.equal(go('--slot', 'main').status, 0); assert.equal(w.read('index.html'), 'EARLY')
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
    assert.equal(cli(w, w.build('n', { 'index.html': 'NEXT' }), { SHA: B }, '--slot', 'main').status, 0)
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
  try { assert.equal(cli(w, w.build('m', { 'index.html': 'MAIN' }), { SHA: A }, '--slot', 'main').stdout, '[pages-publish] published the root (main): pushed\n'); assert.equal(bytes(w), words(A, 'checked')) } finally { w.done() }
})
