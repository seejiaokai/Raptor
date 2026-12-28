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
 *   node pages-publish.mjs --slot main  --dist <dir> --remote <url> [--message <text>] [--early]
 *   node pages-publish.mjs --slot pr-912 --dist <dir> --remote <url> [--message <text>]
 *   node pages-publish.mjs --slot pr-912 --remove   --remote <url> [--message <text>]
 *
 * WHICH COMMIT the main link may show is not decided here: ci/early-link.mjs says it, before the build (pages.yml).
 *
 * Each publish touches only its own slot: the main build replaces everything at the root except pr/ and .nojekyll; a
 * preview replaces only its own folder. The branch is kept to ONE commit (no history — a build is ~3 MB, and a commit
 * per push would grow the repository by that each time): the new tree is committed with no parent and pushed with a
 * lease on the commit it was built from, so two publishes at once can never lose each other's folder — the later one's
 * push is refused, and it starts again from the branch as it now stands (up to five times).
 *
 * THE MAIN LINK IS ASKED ABOUT AGAIN right before EVERY push, a try after a refused one too (ci/early-link.mjs, 28 Dec 26), and a "no" ends it with
 * nothing published. --early, shown before main's own checks have passed: whether its proofs still hold; no answer is a "no", for main's own checks
 * bring it later. Else, by main's own checks: whether they still are green, and whether the version this very push replaces is not a later one; no
 * answer fails, for nothing else would bring it.
 *
 * Tests: node --test raptor-port/scripts/pages-publish.test.mjs */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

export const BRANCH = 'gh-pages'
const KEEP_AT_ROOT = new Set(['.git', 'pr', '.nojekyll'])

/* WHAT THE MAIN LINK SHOWS, WRITTEN BESIDE ITS PAGE (28 Dec 26): one line, the commit and by which right it is there, "checked" (its own
   checks on main had passed) or "early" (its pull request had tested the same files: ci/early-link.mjs). In the page's own commit, so the two
   cannot disagree, and with no time or run number, so the same publish twice changes nothing. live-check.mjs reads it. */
export const RECORD = 'main-link.json'
const RIGHTS = ['checked', 'early']
/** the record of a publish of the main link: `early`, the command was told to ask the proof before every write */
export const recordFor = (sha, early) => ({ sha, by: early ? 'early' : 'checked' })
const recordOf = r => { if (typeof r.sha !== 'string' || !/^[0-9a-f]{40}$/.test(r.sha) || !RIGHTS.includes(r.by)) throw new Error('the main link needs the whole commit id it shows, and its right (checked or early)'); return JSON.stringify({ sha: r.sha, by: r.by }) + '\n' }
/** the record those bytes are, or null: only the very bytes recordOf writes for that commit and right, the newline too (JSON.parse alone keeps
    the last of two fields of one name and says nothing) */
export const recordIn = text => { try { const { sha, by } = JSON.parse(text); return recordOf({ sha, by }) === text ? { sha, by } : null } catch { return null } }

/* 'main' → the root; 'pr-<n>' → pr/<n>. Anything else is refused: a slot names a place on the live site. */
export function slotDir(slot) {
  if (slot === 'main') return ''
  const m = /^pr-([1-9][0-9]{0,6})$/.exec(String(slot))
  if (!m) throw new Error('not a slot: ' + JSON.stringify(slot) + ' (main or pr-<number>)')
  return 'pr/' + m[1]
}

/* Lay one slot into a checked-out copy of the branch (work), from dist — or take it away (remove), leaving nothing in
   its place (his D3367: no closing note, nothing a preview reads about another). Pure file work. */
export function applySlot(work, { slot, dist, remove = false, record }) {
  const dir = slotDir(slot)
  if (record && dir !== '') throw new Error('a record is for the main link alone')
  /* before anything is taken away or copied. The record is the publisher's own to write, so no build may hold one, a preview's neither */
  for (const name of remove ? [] : readdirSync(dist)) if (name === RECORD || (dir === '' && KEEP_AT_ROOT.has(name))) throw new Error('the build holds ' + name + ', a name the branch keeps for itself')
  if (dir === '') {
    if (remove) throw new Error('the main link is never removed')
    for (const name of readdirSync(work)) if (!KEEP_AT_ROOT.has(name)) rmSync(join(work, name), { recursive: true, force: true })
    for (const name of readdirSync(dist)) cpSync(join(dist, name), join(work, name), { recursive: true })
    if (record) writeFileSync(join(work, RECORD), recordOf(record))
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
   Returns 'pushed', 'unchanged', 'refused' (the branch moved under it) or 'stopped' (`still` said no). beforePush: a test's hook.
   `still` is told the commit of the main link's record on the branch as fetched, which the lease holds to: '' for none, null for one not read. */
export function publishOnce({ remote, slot, dist, remove = false, message, beforePush, still, record }) {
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
    const was = join(work, RECORD), shown = existsSync(was) ? recordIn(readFileSync(was, 'utf8'))?.sha ?? null : ''
    applySlot(work, { slot, dist, remove, record })
    g('add', '-A')
    const tree = g('write-tree')
    if (lease && g('rev-parse', lease + '^{tree}') === tree) return 'unchanged'
    const commit = g('commit-tree', tree, '-m', message || ('Publish ' + slot))
    if (beforePush) beforePush()
    if (still && !still(shown)) return 'stopped'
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

export function publish({ remote, slot, dist, remove = false, message, attempts = 5, beforePush, still, record, sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms) }) {
  slotDir(slot)
  if (!remove) checkDist(dist)
  for (let i = 1; i <= attempts; i++) {
    const r = publishOnce({ remote, slot, dist, remove, message, beforePush: i === 1 ? beforePush : undefined, still, record })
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
  const early = process.argv.includes('--early')
  if (early && arg('slot') !== 'main') throw new Error('--early is for the main link alone')
  /* the commit the page was built from: the step's own SHA, on every way in. Refused here, before any git work, where it is not whole */
  const record = arg('slot') === 'main' && !remove ? recordFor(process.env.SHA, early) : undefined
  if (record) recordOf(record)
  /* SHA, UNTIL, REPO and GH_TOKEN are the step's own. Early, anything but a plain yes is a no; by main's own checks only a plain no is */
  const still = !record ? undefined : shown => {
    try { execFileSync(process.execPath, [fileURLToPath(new URL('./ci/early-link.mjs', import.meta.url)), early ? 'still' : 'still-checked'], { stdio: ['ignore', 2, 2], env: { ...process.env, SHOWN: shown ?? 'not read' } }); return true }
    catch (e) { if (early || e.status === 5) return false; throw new Error('whether the main link may show ' + record.sha.slice(0, 9) + ' could not be asked again: nothing published') }
  }
  const r = publish({ remote: arg('remote'), slot: arg('slot'), dist: arg('dist') && resolve(arg('dist')), remove, message: arg('message'), still, record })
  const where = slotDir(arg('slot'))
  if (r === 'stopped') console.log('[pages-publish] main link: nothing published — ' + (early ? 'the proof for showing it early no longer holds: main\'s own checks come first' : 'its own checks are no longer green, or the link already shows a later version'))
  else console.log('[pages-publish] ' + (remove ? 'removed ' : 'published ') + (where || 'the root (main)') + ': ' + r)
}
