/* THE GITHUB LINK'S PUBLISH STEP — his D3353, D3356, [PAGES-FOLLOWS-MAIN]. Against a throwaway bare repository standing
 * in for GitHub: the main build and each preview land in their own place and never wipe each other, a closed pull
 * request's folder goes, the branch stays one commit, and two publishes racing each other both survive.
 *
 * Run alone: node --test raptor-port/scripts/pages-publish.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { publish, slotDir, BRANCH, mainLinkGo } from './pages-publish.mjs'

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

test('the preview workflow: notes-only told by the main checks\' own helper, every close runs, no preview without its own data', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const yml = readFileSync(join(here, '..', '..', '.github', 'workflows', 'pages.yml'), 'utf8').replace(/\r\n/g, '\n')
  /* no path filter: it would skip the closing event of a notes-only pull request and leave its preview up */
  assert.doesNotMatch(yml, /paths-ignore|paths:/)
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
