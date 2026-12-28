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
 * Each publish touches only its own slot: the main build replaces everything at the root except pr/ and .nojekyll; a
 * preview replaces only its own folder. The branch is kept to ONE commit (no history — a build is ~3 MB, and a commit
 * per push would grow the repository by that each time): the new tree is committed with no parent and pushed with a
 * lease on the commit it was built from, so two publishes at once can never lose each other's folder — the later one's
 * push is refused, and it starts again from the branch as it now stands (up to five times).
 *
 * --early: the main link shown before main's own checks have passed (ci/early-link.mjs, 28 Dec 26). Right before EVERY push, a try after a
 * refused one too, that script is asked whether its proofs still hold, and a "no", or no answer, ends it with nothing published.
 *
 * Tests: node --test raptor-port/scripts/pages-publish.test.mjs */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { notesOnly } from './ci/checks-passed.mjs'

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
   Returns 'pushed', 'unchanged', 'refused' (the branch moved under it) or 'stopped' (`still` said no). beforePush: a test's hook. */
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
    applySlot(work, { slot, dist, remove, record })
    g('add', '-A')
    const tree = g('write-tree')
    if (lease && g('rev-parse', lease + '^{tree}') === tree) return 'unchanged'
    const commit = g('commit-tree', tree, '-m', message || ('Publish ' + slot))
    if (beforePush) beforePush()
    if (still && !still()) return 'stopped'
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

/* WHICH COMMIT THE MAIN LINK SHOWS (the code reads of chat 293 — Opus and Fable F1, Astra 3 and 4). `runSha` is the main
   commit whose own checks passed ("Deploy to GitHub Pages" on its push; for a rebuild by hand, the newest such commit);
   `tipSha` is main's newest commit; `compare` is GitHub's comparison of the two (`compare/<runSha>...<tipSha>`).
   A notes-only push to main starts no checks (deploy.yml's paths-ignore), so a notes-only merge landing while an app
   merge's checks run must not leave the main link on the build before that app merge: main's newest is published when
   everything after the checked commit is notes (the same app). A newer app commit waits for its own run; a re-run of
   an older check (main has moved past it, or the two diverged) publishes nothing; GitHub lists at most 300 files, so a
   list that long is never read as notes only. */
const TREE_ID = /^[0-9a-f]{40}$/
export function mainLinkGo({ runSha, tipSha, compare, runTree = '', tipTree = '' }) {
  if (!runSha || !tipSha) return { go: false, why: 'no main commit whose checks passed' }
  if (runSha === tipSha) return { go: true, sha: tipSha }
  /* the same contents (git's tree id) as the checked commit, main moved on past it: notes changed and changed back
     leave GitHub's comparison empty, which alone is never read as notes only (Astra's re-read, chat 294) */
  /* only a real tree id counts: a failed lookup can leave GitHub's error text, the same on both sides (chat 294) */
  if (TREE_ID.test(runTree) && runTree === tipTree && compare && compare.status === 'ahead') return { go: true, sha: tipSha }
  /* a rename is read by its old name too: a code file moved into a notes path is still an app change (chat 294) */
  const files = ((compare && compare.files) || []).flatMap(f => [f.filename, f.previous_filename].filter(Boolean))
  if (!compare || compare.status !== 'ahead') return { go: false, why: 'main is not ahead of the checked commit' }
  if (files.length >= 300) return { go: false, why: 'too many files to tell' }
  if (!notesOnly(files)) return { go: false, why: 'an app change came after it: its own run publishes' }
  return { go: true, sha: tipSha }
}

function arg(name) {
  const i = process.argv.indexOf('--' + name)
  return i < 0 ? undefined : process.argv[i + 1]
}

if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]) && process.argv.includes('--main-go')) {
  /* RUN_SHA, TIP_SHA in the environment; GitHub's comparison JSON (or nothing) on stdin; prints go= and sha= lines for
     $GITHUB_OUTPUT, and the reason on stderr */
  let compare = null
  try { const t = readFileSync(0, 'utf8').trim(); compare = t ? JSON.parse(t) : null } catch { compare = null }
  const r = mainLinkGo({ runSha: process.env.RUN_SHA || '', tipSha: process.env.TIP_SHA || '', compare, runTree: process.env.RUN_TREE || '', tipTree: process.env.TIP_TREE || '' })
  console.log('go=' + r.go + (r.go ? '\nsha=' + r.sha : ''))
  console.error('[pages-publish] main link: ' + (r.go ? 'publish ' + r.sha.slice(0, 9) : 'nothing published — ' + r.why))
} else if (process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])) {
  const remove = process.argv.includes('--remove')
  const early = process.argv.includes('--early')
  if (early && arg('slot') !== 'main') throw new Error('--early is for the main link alone')
  /* the commit the page was built from: the step's own SHA, on every way in. Refused here, before any git work, where it is not whole */
  const record = arg('slot') === 'main' && !remove ? recordFor(process.env.SHA, early) : undefined
  if (record) recordOf(record)
  /* SHA, UNTIL, REPO and GH_TOKEN are the step's own; anything but a plain yes is a no */
  const still = early ? () => { try { execFileSync(process.execPath, [fileURLToPath(new URL('./ci/early-link.mjs', import.meta.url)), 'still'], { stdio: 'inherit' }); return true } catch { return false } } : undefined
  const r = publish({ remote: arg('remote'), slot: arg('slot'), dist: arg('dist') && resolve(arg('dist')), remove, message: arg('message'), still, record })
  const where = slotDir(arg('slot'))
  if (r === 'stopped') console.log('[pages-publish] main link: nothing published — the proof for showing it early no longer holds: main\'s own checks come first')
  else console.log('[pages-publish] ' + (remove ? 'removed ' : 'published ') + (where || 'the root (main)') + ': ' + r)
}
