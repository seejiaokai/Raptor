#!/usr/bin/env node
/* THE CHOSEN-TESTS SEND — several unit test files on one of GitHub's machines instead of the whole PC ([TESTS-SEND],
   22 Dec 26; heavy checks go to GitHub first, D3994). The design and why each part is as it is:
   docs/superpowers/plans/2026-12-22-tests-send-redesign.md. In the background:

     node "<this checkout>/raptor-port/scripts/ci/tests-send.mjs" --chat 515 --files "src/ui/a.test.tsx src/b.test.ts" [--dry-run]
     … --copy "<folder>" --commit <its commit's whole number>      a helper's copy, by its chat's own checkout (D4851)

   One send is one commit, one branch, one machine, one report.
   1. THE SNAPSHOT: this checkout as it is on disk, unsaved work too, built in a copy of the index, so nothing in the
      checkout changes. Its parent is the last commit shared with main, already public: never HEAD, which would publish
      every unpushed commit. The folders of pictures (PICTURES) go as that commit has them. Its name is neutral. The
      random ending of its number makes the commit this send's alone.
   2. A PLACE: ten sends at once over all chats, four for one chat, three while two full checks go; a full line is looked at
      every 30 seconds for 5 minutes (D4851).
   3. ITS OWN: the branch refs/heads/tests/c<chat>-<time>-<commit> at exactly that commit, and the one run of tests-send.yml for both.
      Nothing else is read, stopped or deleted — but for a branch of this tool's own making over an hour old, a killed
      send's (a send lives about 40 minutes at most).
   4. THE VERDICT (tests-form.mjs judge), said by the first word of the last line and by the exit code:
      PASSED 0 · WRONG COMMAND 2, nothing sent · FAILED 3 · NO RESULT 4, neither a pass nor a failure.
      Never 1: node and cd give 1 for a wrong folder, which would pass for "fails before the fix". */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { BUSY_SENDS, CHAT_SENDS, MAX_SENDS, PRIVATE_FILES, TEST_FILE, chatNumber, judge, messageOf, minutesFor, readTimes, toGitHub, tooWide } from './tests-form.mjs'
import { notesOnly } from './checks-passed.mjs'
import { folderOf, gitEnv, note, realPlace, recordRoot, say } from '../pc-door.mjs'

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const JOB = '.github/workflows/tests-send.yml'
const MINUTE = 60_000
const PICKUP_MS = 15 * MINUTE               // of 1,304 jobs measured, none waited longer
const WHOLE_MS = 22 * MINUTE                // the job's own limit is 20
const DEAD_MS = 60 * MINUTE
const LINE_MS = 5 * MINUTE, LOOK_MS = 30_000 // a wait for a place, and for a machine at work
const PRINTED = 8000                        // the most of a copy's difference that is printed: its verdict must stay in sight
const SETUP_MS = 20_000                     // a machine's checkout and install, before the first test
const CODE = /^raptor-port\/(?:src|scripts)\/.*\.(?:tsx?|mts|cts|jsx?|mjs|cjs|css)$/
/* Left out of the machine's checkout by tests-send.yml, so no test there can open them (git's own list there shows the
   shared commit's names: private-files.test.ts). A branch's own would only be uploaded: about 1.15 GiB a send, measured
   24 Dec 26, though GitHub held them on another branch. Only a folder tests-send.yml leaves out whole may join: it puts
   four files of scripts/handpass back, so that one may not. */
export const PICTURES = ['raptor-port/docs/img', 'raptor-port/docs/handpass', 'raptor-port/docs/mock']
const pictured = path => PICTURES.some(p => path === p || path.startsWith(p + '/'))
/* c<chat>, or an older sender's <chat>: those count the old name alone, and stop at three of them */
const OURS = /^refs\/heads\/tests\/c?(\d+)-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)-([0-9a-f]{8}|[0-9a-f]{40})$/

export class Wrong extends Error {}
const refuse = why => { throw new Wrong(why) }
export const sendId = (chat, ms) => `c${chat}-${new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')}-${randomBytes(4).toString('hex')}`
const list = text => text.split('\0').filter(Boolean)

export function readCommand(argv) {
  let v
  try {
    v = parseArgs({ args: argv, strict: true, allowPositionals: false,
      options: { chat: { type: 'string', multiple: true }, files: { type: 'string', multiple: true }, 'dry-run': { type: 'boolean' },
        copy: { type: 'string', multiple: true }, commit: { type: 'string', multiple: true } } }).values
  } catch (e) { refuse(e.message) }
  if (v.chat?.length !== 1 || !/^\d+$/.test(v.chat[0])) refuse('--chat takes the chat\'s number, once')
  const files = [...new Set((v.files ?? []).join(' ').split(/\s+/).filter(Boolean))]
  if (!files.length) refuse('--files "<src/a.test.ts src/b.test.tsx>": no test file named')
  const bad = files.filter(f => !TEST_FILE.test(f))
  if (bad.length) refuse('not a test file under src/, from raptor-port/: ' + bad.join(' '))
  const { copy = [], commit = [] } = v
  if (copy.length + commit.length && !(copy.length === 1 && copy[0] && commit.length === 1 && /^[0-9a-f]{40}$/.test(commit[0]))) refuse('--copy "<folder>" goes with --commit <the 40-character number of the commit it was made from>, each once')
  return { chat: chatNumber(v.chat[0]), files, dry: !!v['dry-run'], ...copy.length && { from: { copy: resolve(copy[0]), commit: commit[0] } } }
}

/** WHERE A SEND WAS TYPED (D4854). A helper stands in a copy of the project; left without --copy, a send tests its chat's code and tells the helper that
 *  its own passed. So the nearest project folder at or above the shell's is asked for its git: another one than this checkout's, or none, is a copy, and
 *  must be the one named. What to say, or null. Another worktree of this git goes through: a chat's background shell starts in the folder the chat was
 *  opened in. Not seen: a helper whose shell stands in its chat's folder, as a Claude helper's does at the start of every command; the last line of a send says whose code it was. */
export const typedIn = (run, cwd, from) => { const w = whose(run, cwd, from); if (!w.no) SETTLED.set(run, { from, w }); return w.no ?? null }

const same = (a, b) => process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b
const slashed = p => p.replaceAll('\\', '/')
const SENDER = 'raptor-port/scripts/ci/tests-send.mjs', NUMBER = '<the 40-character number of the commit it was made from>'
/* What the first question settled for a send, by the send's own runner (`main` makes one a send): its snapshot takes it and asks nothing again. */
const SETTLED = new WeakMap()
/** WHOSE FOLDER (D4854; round 6) — THE ONE PLACE. Three folders are in play: the sender's own checkout, the project folder the command was
 *  typed in (the nearest at or above `cwd` that holds raptor-port/src; none, or `cwd` null: not asked), and the copy named by --copy. Each is
 *  read once, by `folderOf` (pc-door.mjs), in one environment, and judged here in this order. Nothing else in this file asks git whose a
 *  folder is: the snapshot is handed the answer, and the ways back and the last line follow from it.
 *  { env, own, copy } to go on; { no: the words } to refuse (a wrong command); it throws where git cannot say whose the sender's own folder
 *  is or does not answer at all: then nobody knows, and no line is given.
 *  A COPY is a project folder that is not a checkout of the sender's own git: another git's, or none that git will read as that folder's own.
 *  Its settings never make a folder a copy; they only say whose copy it is. */
export function whose(run, cwd, from) {
  const env = gitEnv(), of = folder => folderOf(folder, run, env), own = of(null)
  if (!own.top) throw Error('git cannot say whose checkout this is' + (own.why ? `: ${own.why}` : ''))
  const itsOwn = f => !!f.top && same(f.top, f.at), ours = f => itsOwn(f) && same(f.home, own.home)
  const line = (f, commit) => `--copy "${slashed(f.at)}" --commit ${commit || NUMBER}`
  /* 1. The sender's own folder: the raptor-port of a checkout, by that checkout's own git (a folder with none, laid inside a checkout, would be
     answered for by the one around it). One that shares no commit with origin/main and names another git's checkout as its chat's is a
     helper's copy: it sends for nobody, whatever it is given, and where that checkout can send, its line is said. Settings alone make no
     copy: typed for a worktree, git writes them where all the chats' worktrees read them. */
  if (!same(own.inside, 'raptor-port/')) return { no: `this sender stands in a folder that has no git of its own (git names ${slashed(own.top)} for it), so it sends for nobody: a helper's copy is sent by its chat's checkout, with --copy` }
  if (own.host && !own.sends()) {
    const host = of(own.host), can = itsOwn(host) && host.sends()   // a line only for a folder that is a checkout and can send
    if (!(itsOwn(host) && same(host.home, own.home))) return { no: `this sender stands in a helper's copy, which sends for no folder, its own or another: its chat's checkout sends for it. ` + (can
      ? `node "${slashed(own.host)}/${SENDER}" with your --chat and --files, and ${line({ at: own.top }, own.commit)}${from ? ', in place of the --copy and --commit typed' : ''}`
      : `The folder its settings name, ${slashed(own.host)}, is no checkout that can send: ask your chat for the line`) }
  }
  // 2. The folder it was typed in. A copy must be the one named.
  let at = cwd == null ? null : resolve(cwd)
  while (at && !existsSync(join(at, 'raptor-port', 'src'))) { const up = dirname(at); at = up === at ? null : up }
  const typed = at && of(at), copy = from ? of(from.copy) : null
  if (typed && !ours(typed) && !(copy?.at && same(copy.at, typed.at))) {
    const add = line(typed, itsOwn(typed) && typed.commit)
    return { no: from ? `--copy names another folder than the copy it is typed in, so another folder's code would be tested. Put in their place ${add}`
      : `it is typed in a helper's copy that it does not name, so your chat's code would be tested, not the copy's. Add ${add}` }
  }
  // 3. The copy named. It says itself whose it is and what it was made from, and is no checkout of this git.
  if (from) {
    const recipe = 'make the copy by the recipe in raptor-port/docs/codex-guide.md'
    if (!copy.at || !existsSync(join(copy.at, 'raptor-port', 'src'))) return { no: `${from.copy} is no copy of the project: it has no raptor-port folder with the app in it` }
    if (!itsOwn(copy)) return { no: `${from.copy} has no git of its own${copy.why ? ` that git will read here (${copy.why})` : ''}, so it cannot say what it leaves out: ${recipe}` }
    if (same(copy.home, own.home)) return { no: `${from.copy} is a checkout of this sender's own git, not a helper's copy: its own sender sends it, with no --copy` }
    if (!same(realPlace(copy.host) ?? '', own.top) || copy.commit !== from.commit) return { no: `${from.copy} does not say that it is this checkout's copy of ${from.commit.slice(0, 10)} (its git settings raptor.host and raptor.commit): ${recipe}` }
  }
  return { env, own, copy }
}

/* What every snapshot ends with: the asked files are in it, no other would run beside them, and one neutral commit on `base`. */
function seal(git, at, tree, base, files, id, ms) {
  const tests = list(git(['ls-tree', '-r', '-z', '--name-only', tree, '--', 'raptor-port/src'], at)).map(f => f.slice(12)).filter(f => TEST_FILE.test(f))
  for (const f of files) {
    if (!tests.includes(f)) refuse(`${f}: no such test file here (capitals count)`)
    // vitest takes a file's name as part of a path, whatever its capitals
    const twin = tests.find(t => t !== f && !files.includes(t) && t.toLowerCase().includes(f.toLowerCase()))
    if (twin) refuse(`${f} would also run ${twin}: ask for both`)
  }
  const who = { NAME: 'Claude', EMAIL: 'noreply@anthropic.com', DATE: `${Math.floor(ms / 1000)} +0000` }
  const env = Object.fromEntries(['AUTHOR', 'COMMITTER'].flatMap(r => Object.entries(who).map(([k, v]) => [`GIT_${r}_${k}`, v])))
  return git(['commit-tree', tree, '-p', base], { ...at, env, input: messageOf(id, files) }).trim()
}
const pairs = text => { const w = list(text); return w.flatMap((s, i) => i % 2 ? [] : [[s, w[i + 1]]]) }

/* A HELPER'S COPY (D4851) is a folder of its own, made from a commit by the guide's recipe (docs/codex-guide.md): it cannot send, and
   its chat's checkout may hold work it does not. So this checkout lends its git alone: the commit, which GitHub must already
   hold, and on it the CODE as it stands in the copy. EVERY file there that is not the commit's is found by looking through the disk, and every
   file of the commit's by comparing it: what git lists of a folder left two holes, one after the other. Each gets its place by one rule, and what
   has none stops the send by its name (docs/superpowers/plans/2026-12-31-tests-to-github-redesign-3.md).
   COPY RULES 2: the words a copy's own door looks for in this file before it names it (pc-door.mjs `sendFrom`). */
const NEVER_READ = ['superpowers', 'archive', 'handpass', 'mock', 'img'].map(f => `raptor-port/docs/${f}/`)
const PICTURE = /\.(?:png|jpe?g|gif|mp4|webm)$/i
/* what an install, a build or a test run leaves behind: whole folders, not looked into, and the two lists tsc keeps */
const MADE = /^(?:raptor-port\/)?(?:node_modules|dist(?:-[^/]+)?|\.vite|test-results|results|playwright-report|probes\/out)$/
const MADE_FILE = /^raptor-port\/\.local\/tsconfig\.(?:app|node)\.tsbuildinfo$/
/* A test reads these by name in either folder (unitswitch.test.ts), whatever follows .env; a list or a workflow changes what is sent or run. */
const LIST = /(?:^|\/)\.git(?:ignore|attributes)$/i
const READ = /^(?:raptor-port\/)?(?:\.env[^/]*|package\.json|vercel\.json)(?:\/|$)|^\.github\/|^\.claude\/hooks\//i
/* the scripts tests-send.yml puts back of the folder it leaves out */
export const RESTORED = ['walk-late', 'lib', 'trk-lib', 'tf-walk-c-lib'].map(f => `raptor-port/scripts/handpass/${f}.mjs`)
/* a reader's own: its patch, its notes and report at the copy's top, its probes in a folder probe/ there */
const READERS = /^(?:[^/]+\.(?:diff|patch|md)|(?:[^/]+\.)?report\.txt|probe\/.+)$/
/** The place of a path that is not the commit's own in a copy, or not any more: 'sent' (code nobody hides), 'stays' (unsent: a note, as GitHub's own
 *  checks count one, or what no test reads; a reader's own file; a picture that is not there, which the recipe leaves out), 'made' (a tool's), or
 *  { no: why } it stops the send. In this order: what a test may read or git goes by, what somebody hides, then the rest. `gone`: the commit's, and
 *  missing here. `fresh`: not the commit's. `hidden`: a git leaves it out, or is told to overlook it. */
export function copyPlace(path, { gone, fresh, hidden }) {
  if (gone && PICTURE.test(path)) return 'stays'
  if (LIST.test(path)) return { no: 'list' }
  if (READ.test(path)) return { no: 'other' }
  if (fresh && MADE_FILE.test(path)) return 'made'
  if (hidden) return { no: 'hidden' }
  if (CODE.test(path)) return path.startsWith('raptor-port/scripts/handpass/') && !RESTORED.includes(path) ? { no: 'script' } : 'sent'
  if (/^raptor-port\/(?:src|public)\//.test(path)) return { no: 'other' }
  return fresh && READERS.test(path) || notesOnly([path]) || NEVER_READ.some(d => path.startsWith(d)) ? 'stays' : { no: 'other' }
}
const STOPS = {
  list: some => `a list of what git leaves out or changes that is not the commit's, which could let a private file through: ${some}. Put the commit's back, or take a new one away`,
  hidden: some => `left out by git here (by the commit's list, the copy's own or this PC's, or marked to be overlooked), so it may be private, and GitHub would test without it: ${some}. Take it out of the copy, or run it on the PC`,
  script: some => `walk scripts GitHub's machine does not have, so a test that reads one would read another there: ${some}. Put them back, or run it on the PC`,
  other: some => `not the commit's own in this copy, and neither code git would send nor a note, so GitHub would test another version: ${some}. Put back what is the commit's; a file of your own goes in a folder probe/ at the copy's top. Or run it on the PC`,
}
const some = (paths, n = 20) => paths.slice(0, n).join(', ') + (paths.length > n ? ` and ${paths.length - n} more` : '')
const thereIn = top => p => lstatSync(join(top, p), { throwIfNoEntry: false })

/** THE ONE LOOK (round 6): the moment at which every file that goes is known to be this folder's own. It comes once, when the tree is
 *  written and nothing more will be read, and it is asked of the tree itself, never of a list made before the add: a look before the add
 *  says nothing of what the add then read. `goes`: every path of the tree that is not the public parent's. `read`: those of them whose
 *  text was read from the disk in this send. `modified(paths)`: which of them git finds other on the disk than in the tree (ls-files -m).
 *  Each must now be a plain file in a real folder of this one (no link, none behind a link), each one read must have no second name, and
 *  the tree must hold exactly what stands there now: so a file that was another's while it was read and is put right before the look is
 *  caught too, unless it reads the same, and then what goes is this folder's own text. */
function ownNow(top, goes, read, modified) {
  checkLinks(top, goes)
  checkNames(top, read)
  const moved = []
  for (let i = 0; i < read.length; i += 50) moved.push(...modified(read.slice(i, i + 50).map(p => ':(top,literal)' + p)))   // a command line holds only so many names
  if (moved.length) throw Error(`changed while it was read, so what would go is not what stands there now: ${some(moved)}. Send again`)
}
/* Files of one folder alone may go: one that is a link, or stands behind one, is another folder's. */
function checkLinks(top, paths) {
  const there = thereIn(top), real = realpathSync.native(top), seen = new Map(), placeOf = dir => { if (!seen.has(dir)) seen.set(dir, realpathSync.native(dir)); return seen.get(dir) }
  for (const p of paths) {
    const file = there(p)
    if (file?.isDirectory()) refuse(`${p} is a folder here, and a file in the commit: put the file back, or name the folder otherwise`)
    if (file && !(file.isFile() && same(placeOf(dirname(join(top, p))), dirname(join(real, p))))) refuse(`${p} is a link, or stands behind one: only this folder's own files are sent`)
  }
}
/* A file that has a second name on the disk may be another folder's own: nobody can say which of the two is meant to go. */
function checkNames(top, paths) {
  const there = thereIn(top)
  for (const p of paths) if (there(p)?.nlink > 1) refuse(`${p} has a second name elsewhere on this disk (a hard link), so it may be another folder's: put a copy of it here instead`)
}
/* Every file of a copy by its name, but for the folders of pictures and what tools make; no link is followed. */
function filesIn(top) {
  const out = new Set(), links = []
  const walk = dir => {
    for (const e of readdirSync(join(top, dir), { withFileTypes: true })) {
      const p = dir ? dir + '/' + e.name : e.name
      if (p === '.git' || PICTURES.includes(p) || MADE.test(p) && (e.isDirectory() || e.isSymbolicLink())) continue
      if (e.name.toLowerCase() === '.git') refuse(`${dir} is a repository of its own: take it out of the copy`)
      if (e.isSymbolicLink()) links.push(p)
      else if (e.isDirectory()) { if (READ.test(p) && !readdirSync(join(top, p)).length) out.add(p); else walk(p) }
      else out.add(p)
    }
  }
  walk('')
  if (links.length) refuse(`a link to another place, and only the copy's own files are sent: ${some(links)}. Take it away`)
  return out
}
/* Which of these names a git leaves out, asked of each by its name: { cwd, env } says whose. An answer that is not whole is none. */
function hiddenPaths(run, whose, names) {
  const ask = (...args) => run('git', ['-c', 'core.fsmonitor=false', '-c', 'core.longpaths=true', ...args], whose)
  const dumb = why => { throw Error('git cannot say what is left out here: ' + why) }
  // a list nobody can read hides nothing, and git may not say so
  const set = ask('config', '--type=path', '--get', 'core.excludesFile'), own = ask('rev-parse', '--path-format=absolute', '--git-path', 'info/exclude')
  if (own.status !== 0 || set.status > 1) dumb('its lists cannot be found')
  for (const [f, must] of [[own.stdout.trim()], set.status ? [join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'git/ignore')] : [set.stdout.trim(), true]]) if (f) {
    const at = resolve(whose.cwd, f)
    try { readFileSync(at) } catch (e) { if (must || !['ENOENT', 'ENOTDIR'].includes(e.code)) dumb(`its list ${at} cannot be read`) }
  }
  if (!names.length) return new Set()
  const r = run('git', ['-c', 'core.fsmonitor=false', '-c', 'core.longpaths=true', 'check-ignore', '--no-index', '-v', '-n', '-z', '--stdin'], { ...whose, input: names.join('\0') + '\0' })
  // four words a name: the list, its line, its pattern, the name. No pattern, or one that begins with !, leaves nothing out; the exit 1 says that of all.
  const words = String(r.stdout).split('\0').slice(0, -1)
  if (![0, 1].includes(r.status) || String(r.stderr ?? '').trim() || words.length !== names.length * 4 || names.some((n, i) => words[i * 4 + 3] !== n)) dumb((r.stderr || 'its answer is not whole').trim().split('\n')[0])
  return new Set(names.filter((_, i) => words[i * 4 + 2] && !words[i * 4 + 2].startsWith('!')))
}

/* `settled`: what `whose` gave. Whose folder this is, is not asked here: the copy is the one settled, by its real place, and every git is
   asked in the one environment. */
function copySnapshot(run, own, files, id, ms, { commit }, { env: ITS, copy: { at: top } }) {
  const ask = (args, opts = {}) => run('git', args, { env: ITS, ...opts })
  // the copy's own git, by its own settings: this checkout's must not answer for it
  const its = (...args) => { const r = ask(['-c', 'core.fsmonitor=false', '-c', 'core.longpaths=true', ...args], { cwd: top }); return r.status === 0 ? r.stdout : null }
  // GitHub's branches as they are now, not as this checkout last saw them; a send's own spare branch is gone in minutes
  const heads = ask(['ls-remote', 'origin', 'refs/heads/*'])
  if (heads.status !== 0) throw Error('GitHub cannot be reached')
  const tips = heads.stdout.split('\n').map(l => l.trim().split(/\s+/)).filter(([sha, name]) => sha && !name.startsWith('refs/heads/tests/')).map(([sha]) => sha)
  // nothing is left of it once all they hold is taken away; one not fetched here is passed over
  const known = ask(['cat-file', '-e', commit + '^{commit}']).status === 0
  const rest = known && ask(['rev-list', '--ignore-missing', '--max-count=1', '--stdin'], { input: [commit, ...tips.map(t => '^' + t)].join('\n') + '\n' })
  if (!known || rest.status !== 0 || rest.stdout.trim()) refuse(`${commit.slice(0, 10)} is not on GitHub, as far as this checkout can see: push that commit first, or run it on the PC`)

  const index = join(own, 'index'), gitDir = ask(['rev-parse', '--absolute-git-dir']).stdout.trim(), at = {}
  const OURS_ENV = { ...ITS, GIT_DIR: gitDir, GIT_WORK_TREE: top, GIT_INDEX_FILE: index }
  const git = (args, opts = {}) => {
    // this checkout's own ways of saving time must not reach another folder's files, nor its list of what it leaves out
    const quiet = ['core.splitIndex', 'core.sparseCheckout', 'core.fsmonitor', 'core.untrackedCache'].flatMap(k => ['-c', k + '=false'])
    const r = run('git', [...quiet, '-c', 'core.longpaths=true', ...args], { cwd: top, ...opts, env: { ...OURS_ENV, ...opts.env } })
    if (r.status !== 0) throw Error(`git ${args[0]} failed: ${(r.stderr || '').trim().split('\n').at(-1)}`)
    return r.stdout
  }
  git(['read-tree', commit])
  const there = thereIn(top), disk = filesIn(top), its_ = list(git(['ls-files', '-z'])), theirs = new Set(its_)
  // Windows hides a name changed only in its capitals, from git too, and a test may list the names
  const recased = its_.filter(p => !disk.has(p) && !pictured(p) && !p.split('/').some((_, n, w) => MADE.test(w.slice(0, n).join('/'))) && there(p) && !there(p).isDirectory())
  if (recased.length) refuse(`named otherwise in this copy, in its capitals alone, which git does not see here: ${some(recased)}. Name it as the commit does, or run it on the PC`)
  const changed = list(git(['ls-files', '-m', '-z', '--', ':/', ...PICTURES.map(p => ':(exclude,top,literal)' + p)])), fresh = [...disk].filter(p => !theirs.has(p)), all = [...changed, ...fresh]
  const marks = its('ls-files', '-v', '-z')
  if (marks == null) throw Error('git cannot say what this copy leaves out')
  const marked = new Set(list(marks).filter(x => /^[a-zS] /.test(x)).map(x => x.slice(2)))
  const hides = [hiddenPaths(run, { cwd: top, env: ITS }, all), hiddenPaths(run, { cwd: top, env: OURS_ENV }, all)]
  const where = new Map(all.map(p => [p, copyPlace(p, { gone: theirs.has(p) && !disk.has(p), fresh: !theirs.has(p), hidden: marked.has(p) || hides.some(h => h.has(p)) })]))
  const stops = Object.entries(STOPS).map(([why, words]) => [words, all.filter(p => where.get(p).no === why)]).filter(([, paths]) => paths.length)
  if (stops.length) refuse(stops.map(([words, paths]) => words(some(paths))).join('.\n'))
  const code = all.filter(p => where.get(p) === 'sent')
  if (code.length) git(['add', '--pathspec-from-file=-', '--pathspec-file-nul'], { input: code.map(p => ':(top,literal)' + p).join('\0') })
  const tree = git(['write-tree']).trim(), difference = ['diff-tree', '-r', '--no-renames', commit, tree]
  const went = pairs(git([...difference, '-z', '--name-status'])), goes = went.filter(([how]) => how !== 'D').map(([, p]) => p)
  // the one look: of what the tree holds, and of every path given to the add (one that is a folder now took in files nobody judged)
  ownNow(top, [...new Set([...code, ...goes])], goes, paths => list(git(['ls-files', '-m', '-z', '--', ...paths])))
  const unjudged = goes.filter(p => where.get(p) !== 'sent')
  if (unjudged.length) throw Error(`came into the copy while it was read, and nobody has judged it: ${some(unjudged)}. Send again`)
  const sent = seal(git, at, tree, commit, files, id, ms)
  return { commit: sent, top, branch: 'a copy of ' + commit.slice(0, 10), left: fresh.filter(p => where.get(p) === 'stays'),
    changed: went.map(p => p.join(' ')), patch: git([...difference, '-p']) }
}

/* The commit to send. `own` is this send's folder, `run` a spawnSync in the checkout. Refuses by throwing Wrong. Whose folder it is, is
   settled by `whose`: by the first question, where that was asked for this send, else here and in the same way. */
export function snapshot(run, own, files, id, ms, from) {
  const first = SETTLED.get(run); SETTLED.delete(run)
  const settled = first && first.from === from ? first.w : whose(run, null, from)
  if (settled.no) refuse(settled.no)
  if (from) return copySnapshot(run, own, files, id, ms, from, settled)
  const index = join(own, 'index'), ITS = settled.env, top = settled.own.top, at = { cwd: top }
  const git = (args, opts = {}) => {
    // a split index, if one is on, would keep its other half in the real .git
    const r = run('git', ['-c', 'core.splitIndex=false', ...args], { ...opts, env: { ...ITS, GIT_INDEX_FILE: index, ...opts.env } })
    if (r.status !== 0) throw Error(`git ${args.find(a => !/^-c$|=/.test(a))} failed: ${(r.stderr || '').trim().split('\n').at(-1)}`)
    return r.stdout
  }
  const real = args => run('git', args, { env: ITS }).stdout.trim()
  copyFileSync(real(['rev-parse', '--path-format=absolute', '--git-path', 'index']), index)
  // looked for before the add, which would hide them
  if (git(['ls-files', '-u', '-z'], at)) refuse('a merge here still has conflicts: settle them first')
  // --sparse: without it a file kept out of this checkout but written again goes in with its old text
  git(['add', '-u', '--sparse', '--', ':/'], at)
  for (const entry of list(git(['ls-files', '-v', '-z'], at))) {
    const tag = entry[0], path = entry.slice(2)
    if (/[a-z]/.test(tag)) refuse(`${path} is marked assume-unchanged, so git hides its edits: clear the mark first`)
    if (tag === 'S' && lstatSync(join(top, path), { throwIfNoEntry: false })) refuse(`${path} is marked to be skipped but is there: clear the mark first`)
  }
  const fresh = list(git(['ls-files', '-z', '--others', '--exclude-standard', '--', ':/'], at))
  const code = fresh.filter(f => CODE.test(f)), left = fresh.filter(f => !CODE.test(f) && !pictured(f))
  if (code.length) git(['add', '--sparse', '--pathspec-from-file=-', '--pathspec-file-nul'], { ...at, input: code.map(f => ':(literal)' + f).join('\0') })
  const base = run('git', ['merge-base', 'HEAD', 'refs/remotes/origin/main'], { env: ITS })
  if (base.status !== 0) refuse('no commit shared with origin/main: git fetch origin first (a helper\'s copy has none: its chat\'s checkout sends for it, with --copy)')
  // in the copied index alone; a folder missing on either side is added or dropped, and one kept out of the checkout stays out
  git(['reset', '-q', '--no-refresh', base.stdout.trim(), '--', ...PICTURES.map(p => ':(top,literal)' + p)], at)
  const tree = git(['write-tree'], at).trim(), notIn = of => list(git(['diff-tree', '-r', '-z', '--name-only', '--no-renames', '--diff-filter=d', of, tree], at))
  /* the one look. Links: every path that is not the public commit's, saved long ago or just now (git takes a folder behind a link for this
     folder's own once it is added). A second name, and the text: every path not saved in a commit yet, which is what this send read. */
  ownNow(top, notIn(base.stdout.trim()), notIn('HEAD').filter(p => !pictured(p)), paths => list(git(['-c', 'core.fsmonitor=false', 'ls-files', '-m', '-z', '--', ...paths], at)))
  const commit = seal(git, at, tree, base.stdout.trim(), files, id, ms)
  const unsaved = pairs(git(['diff-tree', '-r', '-z', '--name-status', '--no-renames', 'HEAD', tree], at))
  return { commit, left, top, unsaved: unsaved.filter(([, p]) => !pictured(p)).map(p => p.join(' ')), branch: real(['branch', '--show-current']) || 'no branch' }
}

const mine = () => process.env.CLAUDE_CODE_HOST_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID || 'unknown'
const defaults = { typedIn, now: Date.now, log: console.log, note: line => note(recordRoot(), { ...line, session: mine() }), sleep: ms => new Promise(r => setTimeout(r, ms)), snapshot, times: readTimes,
  run: (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: HERE, encoding: 'utf8', windowsHide: true, timeout: 180_000, maxBuffer: 1 << 28, ...opts }) }
/** Every program of a send is started through this: git's ways of telling this PC another history (replace refs, a grafts file) are not
 *  believed, since a push sends the true one. */
export const trueRun = run => (cmd, args, opts = {}) => run(cmd, args, { ...opts, env: { ...(opts.env ?? gitEnv()), GIT_NO_REPLACE_OBJECTS: '1', GIT_GRAFT_FILE: join(tmpdir(), 'raptor-no-grafts') } })

/* Everything after the command line is read. Gives the verdict; what must be undone goes on `after`. */
async function send({ chat, files, dry, from }, { run, log, sleep, now, snapshot, times }, own, after) {
  const none = tally => ({ word: 'NO RESULT', tally })
  const minutes = minutesFor(files, times())
  if (files.includes(PRIVATE_FILES)) refuse(`${PRIVATE_FILES} reads git's own list of files, and GitHub's is not this PC's: run it on this PC, and send the others without it`)
  if (tooWide(files, minutes)) refuse(`about ${Math.round(minutes)} minutes on one machine: ${files.length > 1 ? 'split it in two' : 'more than it is given'}`)
  const id = sendId(chat, now())
  const { commit, left, unsaved, top, branch, changed, patch } = snapshot(run, own, files, id, now(), from)
  // it ends in its own commit's number: work put on it later has another, and is never taken for this tool's
  const ref = 'refs/heads/tests/' + id.slice(0, -8) + commit
  after.whose = `Whose code: ${top.replaceAll('\\', '/')} (${branch}).`
  log(`SNAPSHOT TAKEN: you may edit now. ${files.length} test files from ${top} (${branch}).`)
  if (from) log(changed.length ? `${dry ? 'A send would put public' : 'This goes public with this send'}, beside the commit it was made from:\n  ${changed.join('\n  ')}\n` + (patch.length > PRINTED ? `(${patch.split('\n').length} lines: git -C "${join(HERE, '..').replaceAll('\\', '/').replace(/\/$/, '')}" show ${commit})` : patch.trimEnd()) : 'The copy\'s code is the public commit\'s own.')
  else log(unsaved.length ? 'Unsaved work sent too:\n  ' + unsaved.join('\n  ') : 'No unsaved work.')
  const leftOut = left.length ? (from ? 'New files LEFT OUT (only code goes from a copy):' : 'New files LEFT OUT (git add one to send it):') + '\n  ' + left.join('\n  ') : ''
  if (leftOut) log(leftOut)
  log(`Never sent, and not on the machine: this ${from ? 'copy' : 'branch'}'s own files in ` + PICTURES.join(', '))
  if (dry) return none('a dry run, nothing sent')

  const ask = path => {                      // a failed read is "not known yet", never an answer
    const r = run('gh', ['api', 'repos/{owner}/{repo}/actions/' + path], { timeout: 30_000 })
    try { return r.status === 0 ? JSON.parse(r.stdout) : null } catch { return null }
  }
  const told = new Set(), tell = line => { if (!told.has(line)) { told.add(line); log(line) } }
  const AWAY = 'GitHub cannot be reached'
  /* Why there is no place for this send now; '' when there is one. */
  const full = () => {
    const listing = run('git', ['ls-remote', 'origin', 'refs/heads/tests/*'])
    if (listing.status !== 0) return AWAY
    let out = 0, mine = 0
    for (const line of listing.stdout.split('\n').filter(Boolean)) {
      const [sha, name] = line.trim().split(/\s+/), m = OURS.exec(name)
      if (!m) continue
      if (m[8] !== sha) tell(`${name.slice(11)} holds other work, or an older send's: left alone. If nobody needs it: git push origin --delete ${name}`)
      else if (now() - Date.UTC(m[2], m[3] - 1, m[4], m[5], m[6], m[7]) < DEAD_MS) { out++; if (chatNumber(m[1]) === chat) mine++ }
      else if (run('git', toGitHub(`--force-with-lease=${name}:${sha}`, '--delete', name)).status === 0) tell('Cleared a killed send: ' + name.slice(11))
    }
    if (mine >= CHAT_SENDS) return `this chat has ${mine} sends out already, the most for one chat`
    if (out >= MAX_SENDS) return `${out} sends are out already, the most at once`
    if (out < BUSY_SENDS) return ''
    const checks = ask('workflows/deploy.yml/runs?per_page=100')?.workflow_runs?.filter(r => r.status !== 'completed').length
    return checks < 2 ? '' : `${out} sends are out already, the most while ${checks == null ? 'GitHub does not say whether full checks are going' : 'two full checks are going'}`
  }
  let why = full()
  if (why === AWAY) return none(why)
  if (why) log(`WAITING up to 5 minutes for a place on GitHub: ${why}.`)
  for (const end = now() + LINE_MS; why && now() < end;) { await sleep(LOOK_MS); why = full() }
  if (why) return none(why + ', after 5 minutes\' wait: nothing left this PC')

  after.push(() => {
    // git refuses, and changes nothing, if the branch is gone or holds any other commit
    // and a delete it confirms proves the branch was there, whatever was said of the push
    if (run('git', toGitHub(`--force-with-lease=${ref}:${commit}`, '--delete', ref)).status === 0) after.left = 'yes'
    else log(`The spare branch ${ref.slice(11)} was not deleted, if it was made at all; a send an hour from now clears it.`)
  })
  after.left = 'unknown'                     // until GitHub answers, for the push or for the look after it
  const push = run('git', toGitHub(`--force-with-lease=${ref}:`, `${commit}:${ref}`))
  if (push.status !== 0) {
    const there = run('git', ['ls-remote', 'origin', ref])   // the reply may be lost, not the push
    if (there.status !== 0 || there.stdout.trim().split(/\s+/)[0] !== commit) {
      // whole: a secret GitHub refused is named in the middle of it
      log("GitHub's answer to the push:\n" + [push.stderr, push.stdout].filter(Boolean).join('\n').trim())
      if (there.status !== 0) {
        log(`Neither the push nor the look after it was answered. To look: git ls-remote origin ${ref}`)
      } else if (!there.stdout.trim()) after.left = 'no'     // on another commit: somebody's, and what became of this one nobody knows
      // said once the clean-up has had its answer too
      return none(left => ({ yes: 'GitHub did not answer the push, but the code reached it, so it was public', no: 'the push did not go through' })[left] ?? 'GitHub did not answer, so it is not known whether the code left this PC: it may be public')
    }
  }
  after.left = 'yes'
  log('Public from now on: ' + ref.slice(11))
  const pushed = now()
  let mine, job, started, next
  after.push(() => {
    if (mine && job?.status !== 'completed') { run('gh', ['run', 'cancel', String(mine.id)], { timeout: 30_000 }); log('Asked GitHub to stop it.') }
  })
  while (job?.status !== 'completed') {
    if (started ? now() - started > WHOLE_MS : now() - pushed > PICKUP_MS) return none(started ? 'the machine did not finish in 22 minutes' : 'no machine started in 15 minutes')
    /* GitHub answers 5,000 questions an hour, all chats' together: every 10 s until a machine starts, then first near the end
       the files' own times foretell, then every 30 s. */
    await sleep(next ?? 10_000)
    if (started) next = LOOK_MS
    if (!mine) {
      mine = ask(`runs?head_sha=${commit}`)?.workflow_runs?.find(r => r.head_sha === commit && r.head_branch === ref.slice(11) && r.path === JOB)
      if (!mine) continue
      log('On GitHub: ' + mine.html_url)
    }
    job = ask(`runs/${mine.id}/jobs`)?.jobs?.find(j => j.name === 'tests') ?? job
    // started_at is no sign: GitHub fills it in for a job still queued
    if (!started && (job?.status === 'in_progress' || (job?.status === 'completed' && job.runner_name))) { started = now(); next = Math.max(LOOK_MS, SETUP_MS + minutes * 0.9 * MINUTE); log(`A machine started after ${Math.round((started - pushed) / 1000)} s.`) }
  }
  let report
  for (let n = 1; n <= 3 && !report; n++) {
    if (n > 1) await sleep(5000)
    const to = join(own, 'report-' + n)
    if (run('gh', ['run', 'download', String(mine.id), '-n', 'tests-report', '-D', to], { timeout: 120_000 }).status !== 0) continue
    try { report = JSON.parse(readFileSync(join(to, 'tests.json'), 'utf8')) } catch { /* cut short: fetch it again */ }
  }
  const v = judge(report, files, job.conclusion)
  for (const l of v.lines) log(l)
  if (v.word === 'FAILED' && leftOut) log(leftOut)
  return { word: v.word, tally: `${v.tally}; ${Math.round((now() - pushed) / 1000)} s from the push. ${mine.html_url}` }
}

const CODES = { PASSED: 0, 'WRONG COMMAND': 2, FAILED: 3, 'NO RESULT': 4 }
export async function main(argv, deps = {}) {
  const d = { ...defaults, ...deps }, after = []
  d.run = trueRun(d.run)
  /* `tested`: the raptor-port whose code this send is for, known only once the first question has let it through. The ways back are
     printed from it and from nothing typed: unsettled, or refused for its folder, a send gives no line that would run one. */
  let own, v, command, tested
  const began = d.now()
  try {
    command = readCommand(argv)
    const elsewhere = d.typedIn(d.run, process.cwd(), command.from)
    if (elsewhere) refuse(elsewhere)
    tested = command.from ? join(command.from.copy, 'raptor-port') : HERE
    own = mkdtempSync(join(tmpdir(), 'raptor-tests-send-'))
    v = await send(command, d, own, after)
  } catch (e) { v = e instanceof Wrong ? { word: 'WRONG COMMAND', tally: e.message + '. Nothing sent.' } : { word: 'NO RESULT', tally: String(e?.message ?? e) } }
  // nothing from here on may take the answer, the record or whose code it was
  const tidy = undo => { try { undo() } catch (e) { d.log('Tidying up: ' + (e?.message ?? e)) } }
  for (const undo of after.reverse()) tidy(undo)
  if (typeof v.tally === 'function') v.tally = v.tally(after.left)
  if (own) tidy(() => rmSync(join(own, 'index'), { recursive: true, force: true }))   // about 19 MB
  if (own && v.word === 'FAILED') d.log('The report is kept in ' + own)
  else if (own) tidy(() => rmSync(own, { recursive: true, force: true }))
  // never "one at a time" alone: a slow file would only be sent back here
  if (v.word === 'NO RESULT' && !command?.dry) d.log('Neither a pass nor a failed test: send again.' + (tested ? ' Or run it on this PC, one file at a time, each so:\n' + say.oneHere(command.files[0], tested) : ''))
  else if (v.word === 'WRONG COMMAND' && command?.from && tested) d.log('Where GitHub cannot be given this version, run it from the copy, one file at a time, each so:\n' + say.oneHere(command.files[0], tested))
  // on the PC's record: who sends, and what came back (gatelock.mjs report)
  if (command && !command.dry) try { d.note({ event: 'sent', files: command.files.length, chat: command.chat, verdict: v.word, seconds: Math.round((d.now() - began) / 1000), left: after.left ?? 'no' }) } catch { /* it stops nothing */ }
  d.log(`${v.word}: ${v.tally}` + (after.whose ? `${/[.]$/.test(v.tally) ? '' : '.'} ${after.whose}` : ''))
  return CODES[v.word]
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.log('NO RESULT: ' + (e?.message ?? e)); process.exitCode = 4 })
}
