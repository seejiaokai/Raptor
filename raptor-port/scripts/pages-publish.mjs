/* PUTS A BUILD ON THE GITHUB LINK — his D3353, D3356 (5 Dec 26), [PAGES-FOLLOWS-MAIN].
 *
 * GitHub Pages serves the `gh-pages` branch at https://seejiaokai.github.io/Raptor/ (Settings → Pages: "Deploy from a
 * branch", gh-pages, the root). The branch holds:
 *   - at its root, the build of `main` — the main GitHub link, rebuilt by every merge;
 *   - under pr/<number>/, one folder per open pull request — that job's preview link,
 *     https://seejiaokai.github.io/Raptor/pr/<number>/, each built with its own saved data (src/storage/dataspace.ts);
 *   - .nojekyll, so Pages serves the files as they are.
 * Called by `.github/workflows/pages.yml` only: a chat never pushes gh-pages by hand any more (the old one-preview-at-a-
 * time force-push would wipe the main link and every other preview).
 *
 *   node pages-publish.mjs --slot main  --dist <dir> --remote <url> [--message <text>]
 *   node pages-publish.mjs --slot pr-912 --dist <dir> --remote <url> [--message <text>]
 *   node pages-publish.mjs --slot pr-912 --remove   --remote <url> [--message <text>]
 *
 * Each publish touches only its own slot: the main build replaces everything at the root except pr/ and .nojekyll; a
 * preview replaces only its own folder. The branch is kept to ONE commit (no history — a build is ~3 MB, and a commit
 * per push would grow the repository by that each time): the new tree is committed with no parent and pushed with a
 * lease on the commit it was built from, so two publishes at once can never lose each other's folder — the later one's
 * push is refused, and it starts again from the branch as it now stands (up to five times).
 *
 * Tests: node --test raptor-port/scripts/pages-publish.test.mjs */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

export const BRANCH = 'gh-pages'
const KEEP_AT_ROOT = new Set(['.git', 'pr', '.nojekyll'])

/* 'main' → the root; 'pr-<n>' → pr/<n>. Anything else is refused: a slot names a place on the live site. */
export function slotDir(slot) {
  if (slot === 'main') return ''
  const m = /^pr-([1-9][0-9]{0,6})$/.exec(String(slot))
  if (!m) throw new Error('not a slot: ' + JSON.stringify(slot) + ' (main or pr-<number>)')
  return 'pr/' + m[1]
}

/* Lay one slot into a checked-out copy of the branch (work), from dist — or take it away (remove). Pure file work. */
export function applySlot(work, { slot, dist, remove = false }) {
  const dir = slotDir(slot)
  if (dir === '') {
    if (remove) throw new Error('the main link is never removed')
    for (const name of readdirSync(work)) if (!KEEP_AT_ROOT.has(name)) rmSync(join(work, name), { recursive: true, force: true })
    for (const name of readdirSync(dist)) {
      if (KEEP_AT_ROOT.has(name)) throw new Error('the build holds ' + name + ', a name the branch keeps for itself')
      cpSync(join(dist, name), join(work, name), { recursive: true })
    }
  } else {
    const target = join(work, dir)
    rmSync(target, { recursive: true, force: true })
    if (!remove) cpSync(dist, target, { recursive: true })
    const prDir = join(work, 'pr')
    if (existsSync(prDir) && readdirSync(prDir).length === 0) rmSync(prDir, { recursive: true, force: true })
  }
  writeFileSync(join(work, '.nojekyll'), '')
}

function checkDist(dist) {
  if (!dist || !existsSync(dist) || !statSync(dist).isDirectory()) throw new Error('no build folder at ' + dist)
  if (!existsSync(join(dist, 'index.html'))) throw new Error('the build at ' + dist + ' has no index.html')
}

function gitIn(cwd) {
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'github-actions[bot]', GIT_AUTHOR_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
    GIT_COMMITTER_NAME: 'github-actions[bot]', GIT_COMMITTER_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
  }
  return (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

/* One attempt: fetch the branch as it stands, lay the slot in, push a parentless commit leased on what was fetched.
   Returns 'pushed', 'unchanged' or 'refused' (the branch moved under it). beforePush: a test's hook. */
export function publishOnce({ remote, slot, dist, remove = false, message, beforePush }) {
  const work = mkdtempSync(join(tmpdir(), 'pages-publish-'))
  try {
    const g = gitIn(work)
    g('init', '-q')
    g('config', 'core.autocrlf', 'false')
    let lease = ''
    try {
      g('fetch', '-q', '--depth=1', remote, 'refs/heads/' + BRANCH)
      lease = g('rev-parse', 'FETCH_HEAD')
      g('read-tree', lease)
      g('checkout-index', '-a', '-f')
    } catch (e) {
      if (/couldn't find remote ref|could not find remote ref/i.test(String(e.stderr || e.message))) lease = ''
      else throw e
    }
    applySlot(work, { slot, dist, remove })
    g('add', '-A')
    const tree = g('write-tree')
    if (lease && g('rev-parse', lease + '^{tree}') === tree) return 'unchanged'
    const commit = g('commit-tree', tree, '-m', message || ('Publish ' + slot))
    if (beforePush) beforePush()
    try {
      g('push', '-q', '--force-with-lease=refs/heads/' + BRANCH + ':' + lease, remote, commit + ':refs/heads/' + BRANCH)
    } catch (e) {
      if (/stale info|rejected|fetch first|non-fast-forward/i.test(String(e.stderr || e.message))) return 'refused'
      throw e
    }
    return 'pushed'
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

export function publish({ remote, slot, dist, remove = false, message, attempts = 5, beforePush, sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms) }) {
  slotDir(slot)
  if (!remove) checkDist(dist)
  for (let i = 1; i <= attempts; i++) {
    const r = publishOnce({ remote, slot, dist, remove, message, beforePush: i === 1 ? beforePush : undefined })
    if (r !== 'refused') return r
    sleep(500 * i + Math.floor(Math.random() * 500))
  }
  throw new Error('the gh-pages branch kept moving; ' + attempts + ' attempts refused')
}

function arg(name) {
  const i = process.argv.indexOf('--' + name)
  return i < 0 ? undefined : process.argv[i + 1]
}

if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
  const remove = process.argv.includes('--remove')
  const r = publish({ remote: arg('remote'), slot: arg('slot'), dist: arg('dist') && resolve(arg('dist')), remove, message: arg('message') })
  const where = slotDir(arg('slot'))
  console.log('[pages-publish] ' + (remove ? 'removed ' : 'published ') + (where || 'the root (main)') + ': ' + r)
}
