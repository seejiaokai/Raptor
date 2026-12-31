# The sender: whose folder is this, and is every file in it its own? A fresh Fable's redesign ([SMALL-TESTS-TO-GITHUB], his D4851, D4853; by D4871, step 2)

**What it is for.** The sender puts chosen test files on a public branch for a GitHub machine. Two of its faults came back beside the builder's mends (the page of the reads, `../briefs/2026-12-31-tests-to-github-reads.md` §"Round 6"; [FAILED-FIX-TRIAL] number 9), so by his D4871 no third mend: this design, whole, by a
fresh Fable (31 Dec 26), built by Opus as it stands. Nothing people see in the app changes.

**Files it changes:** `raptor-port/scripts/ci/tests-send.mjs`, `raptor-port/scripts/ci/tests-send.test.mjs`, `raptor-port/scripts/pc-door.mjs`, `raptor-port/scripts/pc-door.test.mjs`, `raptor-port/docs/shipping-steps.md`, `raptor-port/docs/file-map.md`.

**Tests first:** the six "round 6: …" stand and fail; the "round 6+: …" ones below are added and seen failing where the design says they fail today, before the code. After it: both test files whole, each new safeguard taken out in a copy to see a test notice, a real send from this checkout and one from a recipe copy, then
fresh blind readers (two Astras, one Opus with the security read). **Way back:** the commit undone; the sender before it stands on `main`.

**If one of the two faults is found again after it:** a fresh Astra alone (D4871, step 3).

A working prototype of this design stands in `D:/raptor-work/682/fable3/t/raptor-port/scripts/` (`ci/tests-send.mjs`, `pc-door.mjs`), today's files beside it in `D:/raptor-work/682/fable3/orig/`, the extra tests in `D:/raptor-work/682/fable3/p/more.block.mjs` and `D:/raptor-work/682/fable3/p/door.block.mjs`. The code below is that prototype, whole.

## 1. The cause

**Whose folder.** There was never one answer, only askers. `typedIn`, `copySnapshot`, `sendFrom` and `main` each read git for themselves, each with its own environment (settings kept; all `GIT_` dropped; the shell's whole; none) and its own idea of "a copy" (another git; a folder with `raptor.host`; a folder with no shared commit; whatever was typed). Every mend changed one asker, so the fault moved to the next: round 5 kept git's settings in the first question and the snapshot threw them away; it made `raptor.host` mean "a copy" in one place, where git writes that setting for every worktree at once. And "git said no" and "git did not answer" were one value (`''`), so silence became "a copy", with a line.

**Every file its own.** The look was placed before the read. A look before `git add` says nothing about what `add` then reads; each round added a look for one kind of file (new, added) at one earlier point, and the next reader moved the change to after it. The copy had its hard-link look before the add and only its link look after.

**The clean-up.** The last line and the record came after steps that could throw.

## 2. The design

Two rules.
- **One reading, one judgement, one environment.** `folderOf` (new, `pc-door.mjs`) is the only code that asks git what a folder is. `whose` (new, `tests-send.mjs`) is the only code that judges the three folders of a send: the sender's own, the one typed in, the one named. `gitEnv` (new) is the only environment. A copy is defined by structure, never by settings: *a project folder that is not a checkout of the sender's own git*. Settings only say whose copy it is.
- **One look, after the last read.** `ownNow` (new) runs once, when the tree is written, over what the tree really holds: plain file, real folder, one name, and git confirms the tree holds exactly what stands on disk at that moment.

### What goes, stays, is new

| | |
|---|---|
| **New** `gitEnv`, `folderOf` (`pc-door.mjs`) | the environment; one folder as its git has it. Throws when git does not answer |
| **New** `whose`, `SETTLED`, `ownNow` (`tests-send.mjs`) | the judgement; what the first question settled, handed to the snapshot (so a send asks once); the one look |
| `typedIn` | stays as the name `main` calls and tests inject; its body goes, it is `whose(...).no` |
| `sendFrom` | stays, same answers; its own git calls go, it reads `folderOf` |
| `copySnapshot` | its three questions (is it a project, has it a git, do its settings name us) go to `whose`; `turned`, `checkNames` before the add and `checkLinks` after it go to `ownNow` |
| `snapshot` | its own `rev-parse --show-toplevel` goes; `touched` goes (unused today); its two looks become `ownNow` |
| `trueRun` | default environment is `gitEnv()` |
| `main` | `command.from = null` goes; a variable `tested` is set once the first question lets the send through, and the ways back read only it; every clean-up step is wrapped |
| `checkLinks`, `checkNames`, `filesIn`, `hiddenPaths`, `copyPlace`, `seal`, `send` | stay. Rename `hiddenPaths`' parameter `whose` to `asked` |

### `pc-door.mjs`: replaces `sendFrom` (the `COPY_RULES` line above and the `/* One folder or file by its real place` comment below stay, a door test reads between them)

```js
/* THE ONE ENVIRONMENT every git of the door and of the sender is asked in (round 6). What a shell hands down that points git at another
   folder, index or history (GIT_DIR, GIT_WORK_TREE, GIT_INDEX_FILE, GIT_CEILING_DIRECTORIES and the rest) is left behind: the folder asked
   is the folder named. Its settings stay (GIT_CONFIG…: they may be what lets git read a folder at all), and so does how a server is
   reached and signed in to. Whatever git gains later is left behind until it is named here. */
const GIT_KEPT = /^GIT_(?:CONFIG|ASKPASS$|SSH|TERMINAL_PROMPT$|SSL_|HTTP_|PROXY_)/i
export const gitEnv = (env = process.env) => Object.fromEntries(Object.entries(env).filter(([k]) => !/^GIT_/i.test(k) || GIT_KEPT.test(k)))
const plainGit = (cmd, args, opts) => spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, timeout: 10_000, ...opts })
/** ONE FOLDER AS ITS GIT HAS IT (round 6): the only reader of these facts, for the door's line (`sendFrom`) and for the sender
 *  (tests-send.mjs `whose`). `folder`: any folder, or null for the one `run` starts in. { at: its real place (null: not there; undefined: not
 *  asked), top: its git's top folder by its real place, said: the same in git's own words, inside: where the folder lies in it ('' at the
 *  top, 'raptor-port/'), home: that git's shared folder (one for all its worktrees), host and commit: what that git's OWN settings say
 *  (raptor.host as written; raptor.commit only when it is a whole number), sends(): has it a commit shared with origin/main, which a
 *  sender needs }. Where git says no (no repository, another user's folder): { at, why: git's first line }, with no top. Where git does
 *  not answer at all (it could not start, or ran out of time) it throws: nobody may take silence for "no git". */
export function folderOf(folder, run = plainGit, env = gitEnv()) {
  const at = folder == null ? undefined : realPlace(folder)
  if (at === null) return { at, why: 'it is not there' }
  const git = (...args) => {
    const r = run('git', args, { env, ...at && { cwd: at } })
    if (typeof r?.status !== 'number') throw Error(`git did not answer for ${at ? slash(at) : 'the sender\'s own folder'}${r?.error?.code ? ` (${r.error.code})` : ''}`)
    return r
  }
  const where = git('rev-parse', '--show-toplevel', '--path-format=absolute', '--git-common-dir', '--show-prefix')
  const [said, common, inside = ''] = where.status === 0 ? String(where.stdout).split('\n').map(l => l.trim()) : []
  const top = said ? realPlace(said) : null, home = common ? realPlace(common) : null
  if (!top || !home) return { at, why: String(where.stderr ?? '').trim().split('\n')[0] || 'git names no folder for it' }
  const set = git('config', '--local', '-z', '--get-regexp', '^raptor\\.(host|commit)$')
  const its = Object.fromEntries(String(set.status === 0 ? set.stdout : '').split('\0').filter(Boolean).map(w => { const n = w.indexOf('\n'); return n < 0 ? [w, ''] : [w.slice(0, n), w.slice(n + 1)] }))
  return { at, top, said, home, inside, host: its['raptor.host'] ?? '', commit: /^[0-9a-f]{40}$/.test(its['raptor.commit'] ?? '') ? its['raptor.commit'] : '',
    sends: () => git('merge-base', 'HEAD', 'refs/remotes/origin/main').status === 0 }
}
function sendFrom(cwd) {
  if (!cwd) return null
  try {
    const f = folderOf(cwd), copy = f.said, sender = 'scripts/ci/tests-send.mjs'
    if (!f.top) return null
    const own = join(copy, 'raptor-port')
    if (existsSync(join(own, sender)) && f.sends()) return { port: own }
    if (!f.host || !f.commit) return null
    const port = join(f.host, 'raptor-port')
    return readFileSync(join(port, sender), 'utf8').includes(COPY_RULES) ? { port, copy, commit: f.commit } : null
  } catch { return null }   // git that does not answer, or a host with no sender: no line
}
```

### `tests-send.mjs`

Import: `import { folderOf, gitEnv, note, realPlace, recordRoot, say } from '../pc-door.mjs'`. The old `const same` further down is deleted (it moves up here).

**In place of `typedIn`'s body** (its header comment stays):

```js
export const typedIn = (run, cwd, from) => { const w = whose(run, cwd, from); if (!w.no) SETTLED.set(run, { from, w }); return w.no ?? null }

const same = (a, b) => process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b
const slashed = p => p.replaceAll('\\', '/')
const SENDER = 'raptor-port/scripts/ci/tests-send.mjs', NUMBER = '<the 40-character number of the commit it was made from>'
/* What the first question settled for a send, by the send's own runner (`main` makes one a send): its snapshot takes it and asks nothing again. */
const SETTLED = new WeakMap()
/** WHOSE FOLDER (D4853; round 6) — THE ONE PLACE. Three folders are in play: the sender's own checkout, the project folder the command was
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
```

**Above `checkLinks`** (whose comment loses "Asked before the add and after it…"):

```js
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
```

**`copySnapshot`**: head, up to `const git = …` (which is unchanged):

```js
/* `settled`: what `whose` gave. Whose folder this is, is not asked here: the copy is the one settled, by its real place, and every git is
   asked in the one environment. */
function copySnapshot(run, own, files, id, ms, { commit }, { env: ITS, copy: { at: top } }) {
  const ask = (args, opts = {}) => run('git', args, { env: ITS, ...opts })
  // the copy's own git, by its own settings: this checkout's must not answer for it
  const its = (...args) => { const r = ask(['-c', 'core.fsmonitor=false', '-c', 'core.longpaths=true', ...args], { cwd: top }); return r.status === 0 ? r.stdout : null }
  // GitHub's branches as they are now, not as this checkout last saw them; a send's own spare branch is gone in minutes
  const heads = ask(['ls-remote', 'origin', 'refs/heads/*'])
  if (heads.status !== 0) throw Error('GitHub cannot be reached')
  const tips = /* unchanged */
  const known = ask(['cat-file', '-e', commit + '^{commit}']).status === 0
  const rest = known && ask(['rev-list', '--ignore-missing', '--max-count=1', '--stdin'], { input: [commit, ...tips.map(t => '^' + t)].join('\n') + '\n' })
  if (!known || rest.status !== 0 || rest.stdout.trim()) refuse(/* unchanged words */)

  const index = join(own, 'index'), gitDir = ask(['rev-parse', '--absolute-git-dir']).stdout.trim(), at = {}
  const OURS_ENV = { ...ITS, GIT_DIR: gitDir, GIT_WORK_TREE: top, GIT_INDEX_FILE: index }
```

Its end, from `const code =`:

```js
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
```

**`snapshot`**: head:

```js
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
```

(the `touched` line is deleted). From the merge-base to `seal`:

```js
  const base = run('git', ['merge-base', 'HEAD', 'refs/remotes/origin/main'], { env: ITS })
  if (base.status !== 0) refuse('no commit shared with origin/main: git fetch origin first (a helper\'s copy has none: its chat\'s checkout sends for it, with --copy)')
  git(['reset', '-q', '--no-refresh', base.stdout.trim(), '--', ...PICTURES.map(p => ':(top,literal)' + p)], at)
  const tree = git(['write-tree'], at).trim(), notIn = of => list(git(['diff-tree', '-r', '-z', '--name-only', '--no-renames', '--diff-filter=d', of, tree], at))
  /* the one look. Links: every path that is not the public commit's, saved long ago or just now (git takes a folder behind a link for this
     folder's own once it is added). A second name, and the text: every path not saved in a commit yet, which is what this send read. */
  ownNow(top, notIn(base.stdout.trim()), notIn('HEAD').filter(p => !pictured(p)), paths => list(git(['-c', 'core.fsmonitor=false', 'ls-files', '-m', '-z', '--', ...paths], at)))
  const commit = seal(git, at, tree, base.stdout.trim(), files, id, ms)
```

**`trueRun`**: `opts.env ?? gitEnv()` in place of `opts.env ?? process.env`.

**`main`**, from its `let` to the ways back:

```js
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
```

Records to keep true in the same build: `file-map.md` rows of `pc-door.mjs` and `tests-send.mjs`; `shipping-steps.md` "A helper's copy" (the new refusals below).

## 3. The nearby cases

"r6" is one of the six; "D4853", "r4", "r5", "build 3" are tests that stand; "**+**" is a test written out below. Windows was run; Linux is the same code with exact letter case (believed).

| Case | What the design does | Held by |
|---|---|---|
| A chat's checkout, typed in it or in its `raptor-port` | goes; "Whose code" names it | D4853 "goes through" |
| Another worktree of its git typed in; a chat's background shell started elsewhere; no project folder at all | goes: same git, or nothing to ask | D4853 "goes through" |
| The two copy settings typed for a worktree (git shares them with every worktree) | no chat stopped: settings make no copy | r6 (1) |
| A worktree of the chats' git named with `--copy` | refused: "a checkout of this sender's own git" | **+1** |
| A helper's worktree, the chat's sender typed inside it without `--copy` | goes as the chat's own; not told apart from a chat's shell (section 4) | none possible |
| A recipe copy, typed in it without `--copy`, or with another folder's | refused, the right words to add | D4853, r5 |
| A recipe copy named rightly, from the copy or from the chat's folder | goes; top is its real place | "a copy: its code goes…" |
| A recipe copy's own sender, whatever it is given | refused at once, the chat's line for this copy, never the other folder | r6 (2), r5 |
| …whose settings name a folder that is gone | refused with no line | **+8** |
| A copy with no settings, or wrong ones | typed in it: refused, the number left to fill in; named: "does not say…", now before anything is made, with no way back | D4853, build 3, **+8** |
| No git at all: typed in it; named; laid inside a checkout | refused each time ("no git of its own") | D4853, "a copy: only a commit…" |
| A sender standing in a folder with no git, inside a checkout | refused: it sends for nobody | **+9** |
| Git that does not answer (could not start, out of time), any of the three folders | NO RESULT, no words, no line | **+2**, r6 (4) |
| Git run as another user: the copy | typed: refused as a copy; with the shell's setting, asked and sent by the same setting | r6 (3) |
| Git run as another user: the sender's own folder | NO RESULT with git's own words | **+3** |
| A folder reached through a link (checkout or copy) | the same folder, by its real place | D4853, checker's 18, **+8** |
| Settings inherited from the shell (`GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, ceiling) | reach no git of a send or of the door; `GIT_CONFIG…` and sign-in stay | r5, **+4**, **door +** |
| A file with a second name: before the send; gained between look and add | refused | r4, r5, r6 (5) |
| A file another's while read, put right before the look | NO RESULT "changed while it was read" | **+5** |
| A code file or folder that turns into a link or a folder between look and add | refused | redesign E, r4, **+6** |
| A clean-up that fails | answer, record and whose code all stay | r6 (6), "tidying up…" |
| A refusal for the folder; a refusal for its files | no way back; the copy's way back | r5, r6 (4), **+10** |
| One send asks whose folder once | the snapshot takes the first answer | **+7** |

### The missing tests, to append to `tests-send.test.mjs`

```js
// ---- round 6, the cases beside its six ([SMALL-TESTS-TO-GITHUB], D4871): whose folder, by one place; every file its own, at one moment ----
test('round 6+: a checkout of the sender\'s own git is never taken as a copy, whatever the settings all its worktrees share say', t => {
  const { base, dir, git, commit, run } = copied(t), other = join(base, 'chat-b'); git('worktree', 'add', '-q', '-b', 'b', other)
  for (const [k, v] of [['raptor.host', dir], ['raptor.commit', commit]]) git('config', k, v)
  assert.match(typedIn(run, dir, { copy: other, commit }) ?? '', /checkout of this sender's own git/)
  assert.throws(() => snapshot(run, join(base, 'own'), [A], sendId('9', NOW), NOW, { copy: other, commit }), e => e instanceof Wrong && /checkout of this sender's own git/.test(e.message))
})
test('round 6+: git that does not answer settles nothing, so no words and no line; a git that says no has answered', t => {
  const { dir, copy, run } = copied(t), silent = { status: null, error: Object.assign(Error('spawnSync git ETIMEDOUT'), { code: 'ETIMEDOUT' }), stdout: '', stderr: '' }
  const dead = which => (cmd, args, o = {}) => which(o.cwd) ? silent : run(cmd, args, o)
  assert.throws(() => typedIn(dead(cwd => !cwd), dir), /git did not answer/, 'for the sender\'s own folder')
  assert.throws(() => typedIn(dead(cwd => cwd), copy), /git did not answer/, 'for the folder typed in')
  assert.throws(() => typedIn(dead(cwd => cwd), dir, { copy, commit: HASH }), /git did not answer/, 'for the copy named')
  assert.match(typedIn((cmd, args, o = {}) => o.cwd ? { status: 128, stdout: '', stderr: 'fatal: not a git repository' } : run(cmd, args, o), copy), /--copy "/)
})
test('round 6+: where git will not read the sender\'s own folder, nobody knows whose it is, and git\'s own words say why', t => {
  const { dir, run } = copied(t), foreign = (cmd, args, o = {}) => run(cmd, args, { ...o, env: { ...o.env ?? process.env, GIT_TEST_ASSUME_DIFFERENT_OWNER: '1' } })
  assert.throws(() => typedIn(foreign, dir), /git cannot say whose checkout this is: [^]*dubious ownership/)
})
test('round 6+: what the shell hands down to point git elsewhere reaches no git of a send, a chat\'s own or a copy\'s; its settings do', t => {
  const r = copied(t), { dir, copy, commit, own_ } = r, seen = [], run = (cmd, args, o = {}) => { if (cmd === 'git') seen.push([args.join(' '), o.env]); return r.run(cmd, args, o) }
  withEnv({ GIT_DIR: join(copy, '.git'), GIT_WORK_TREE: copy, GIT_INDEX_FILE: join(copy, '.git/index'), GIT_CEILING_DIRECTORIES: dirname(dir), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'raptor.seen', GIT_CONFIG_VALUE_0: 'yes' }, () => {
    const s = snapshot(run, own_, [A], sendId('9', NOW), NOW); assert.equal(resolve(s.top).toLowerCase(), resolve(dir).toLowerCase()); assert.ok(s.unsaved.includes('M ' + RP + B), 'the chat\'s own unsaved work')
    const c = snapshot(run, own_, [A], sendId('9', NOW), NOW, { copy, commit }); assert.deepEqual(c.changed, []); assert.equal(resolve(c.top).toLowerCase(), resolve(copy).toLowerCase())
    assert.equal(typedIn(run, dir), null)
  })
  assert.ok(seen.length > 20)
  for (const [line, env] of seen) { assert.ok(env, 'every git of a send is given the one environment: ' + line); assert.equal(env.GIT_CONFIG_COUNT, '1', line); assert.equal(env.GIT_CEILING_DIRECTORIES, undefined, line); assert.notEqual(env.GIT_DIR, join(copy, '.git'), line); assert.notEqual(env.GIT_INDEX_FILE, join(copy, '.git/index'), line) }
})
test('round 6+: a file that was another\'s while it was read, and is put right before the look, is not sent', t => {
  const r = copied(t), { base, copy, dir, own, put, commit } = r; writeFileSync(join(base, 'outside.ts'), 'PRIVATE'); own(RP + 'src/new.ts', 'mine'); put(RP + 'src/new.ts', 'mine')
  for (const [from, top] of [[{ copy, commit }, copy], [undefined, dir]]) {
    const at = join(top, RP + 'src/new.ts'), swap = to => { rmSync(at, { force: true }); if (to) linkSync(to, at); else writeFileSync(at, 'mine') }
    const run = (cmd, args, opts) => { if (cmd === 'git' && args.includes('add')) swap(join(base, 'outside.ts')); if (cmd === 'git' && args.includes('write-tree')) swap(); return r.run(cmd, args, opts) }
    assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, from), e => !(e instanceof Wrong) && /changed while it was read[^]*src\/new\.ts/.test(e.message), top)
  }
})
test('round 6+: a code file that becomes a folder between the look and the add takes in nothing nobody judged', t => {
  const r = copied(t), { copy, own, commit } = r, at = join(copy, RP + 'src/new.ts'); own(RP + 'src/new.ts', 'mine')
  const run = (cmd, args, opts) => { if (cmd === 'git' && args.includes('add')) { rmSync(at, { force: true }); mkdirSync(at); writeFileSync(join(at, 'notes.json'), '{"private":1}'); writeFileSync(join(at, 'in.ts'), 'x') } return r.run(cmd, args, opts) }
  assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW), NOW, { copy, commit }), /src\/new\.ts is a folder here/); rmSync(at, { recursive: true })
})
test('round 6+: a send asks once whose folder it is; the snapshot takes that answer, and the last line names the folder', async t => {
  const r = repo(t), was = process.cwd(), asked = [], said = []
  const run = (cmd, args, opts = {}) => { if (cmd === 'git' && args[0] === 'rev-parse' && !opts.cwd && args.some(a => a === '--show-toplevel' || a === '--git-common-dir')) asked.push(args.join(' ')); return r.run(cmd, args, opts) }
  try { process.chdir(r.dir); assert.equal(await main(['--chat', '9', '--files', A, '--dry-run'], { run, log: s => said.push(s), note() {}, times: () => ({}) }), 4, said.join(' | ')) } finally { process.chdir(was) }
  assert.equal(asked.length, 1, asked.join(' | ')); assert.match(said.at(-1), /^NO RESULT: a dry run, nothing sent\. Whose code: [^]*work \(main\)\.$/)
})
test('round 6+: a copy\'s own sender whose settings name no checkout that can send gives no line; a copy named through a link is the copy', t => {
  const { base, dir, copy, commit, run } = copied(t), link = join(base, 'to-copy'); symlinkSync(copy, link, 'junction')
  assert.equal(typedIn(run, copy, { copy: link, commit }), null); assert.equal(typedIn(run, join(link, 'raptor-port'), { copy, commit }), null)
  const s = snapshot(run, join(base, 'own'), [A], sendId('9', NOW), NOW, { copy: link, commit }); assert.equal(resolve(s.top).toLowerCase(), resolve(copy).toLowerCase()); rmSync(link)
  assert.equal(spawnSync('git', ['config', 'raptor.host', join(base, 'gone')], { cwd: copy }).status, 0)
  const said = typedIn(inFolder(copy), copy); assert.match(said, /sends for no folder/); assert.doesNotMatch(said, /node "|--copy "/)
  assert.match(typedIn(run, dir, { copy, commit }), /does not say that it is this checkout's copy/, 'and the chat\'s own sender refuses it before anything is made')
})
test('round 6+: a sender that stands in a folder with no git of its own sends for nobody, though a checkout lies around it', t => {
  const { base, dir } = copied(t), inner = join(dir, 'inner'); mkdirSync(join(inner, 'raptor-port/src'), { recursive: true })
  for (const cwd of [dir, inner]) assert.match(typedIn(inFolder(inner), cwd) ?? '', /no git of its own[^]*sends for nobody/, cwd)
  assert.throws(() => snapshot(inFolder(inner), join(base, 'own'), [A], sendId('9', NOW), NOW), e => e instanceof Wrong && /sends for nobody/.test(e.message)); rmSync(inner, { recursive: true })
})
test('round 6+: a refusal for the folder gives no way back, whichever folder was named; a refusal for its files does', async () => {
  for (const words of ['D:/c is no copy of the project', 'D:/c has no git of its own', 'D:/c is a checkout of this sender\'s own git', 'D:/c does not say that it is this checkout\'s copy']) {
    const w = world(); w.deps.typedIn = () => words; assert.equal(await w.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)), 2); assert.doesNotMatch(w.said.join('\n'), /npx vitest/, words); assert.deepEqual(w.did(/snapshot/), [])
  }
  const files = world({ refuse: Object.assign(Error('x'), { wrong: 'package.json is not the commit\'s own' }) }); await files.go('--copy', 'D:/c', '--commit', 'a'.repeat(40)); assert.match(files.said.join('\n'), /npx vitest run/)
})
```

And to `pc-door.test.mjs`:

```js
test('round 6+: the door reads a folder\'s git as the sender does: what the shell hands down points it at no other folder', t => {
  const own = checkout(t), other = resolve(checkout(t, 'origin/main'), '..'), was = process.env.GIT_DIR
  try { process.env.GIT_DIR = join(other, '.git'); assert.match(door('unit files', { tested: own, files: three }).text ?? '', /tests-send\.mjs" --chat/) } finally { if (was === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = was }
  assert.deepEqual(Object.keys(doorway.gitEnv({ GIT_DIR: 'x', GIT_WORK_TREE: 'x', GIT_INDEX_FILE: 'x', GIT_CEILING_DIRECTORIES: 'x', GIT_NAMESPACE: 'x', GIT_OBJECT_DIRECTORY: 'x', GIT_CONFIG_COUNT: '1', GIT_ASKPASS: 'a', GIT_SSH_COMMAND: 's', PATH: 'p' })), ['GIT_CONFIG_COUNT', 'GIT_ASKPASS', 'GIT_SSH_COMMAND', 'PATH'])
})
```

No standing test demands something wrong. One shapes the design: r5 and r6 (2) want the chat's line from a host folder that holds no sender file, so `whose` asks "is the host a checkout that can send", not "is the sender file there".

## 4. What it does not cover, and what the owner must be told

It checks the mistakes of helpers that mean well. It stops where telling more would need knowledge nobody has, or a lock on the disk.

1. **A helper that types the send from its chat's folder with no `--copy`** (a Claude helper's shell starts there) tests the chat's code. Unchanged, and he was told; only `Whose code:` shows it.
2. **A helper whose copy is a worktree of the chats' git**, typing the chat's sender inside it: goes through as the chat's own. A chat's background shell stands in exactly such a folder, and nothing distinguishes the two. New: naming such a worktree with `--copy` is now refused.
3. **Settings are believed.** A copy's `raptor.host` and `raptor.commit`, the shell's `GIT_CONFIG…` and this PC's git settings are taken as written. Whoever writes them can make a folder say what it is not, or change what git hides.
4. **The look is not a lock.** A program that swaps a file in and out in step with the sender, keeping its size and time, is not caught; nor is a file that lost its second name and reads the same (then what goes is this folder's own text). A file already saved in a commit may still have a second name, as before.
5. **The door** still takes git's top folder as the project folder; for a folder with no git inside a checkout it can print the surrounding checkout's line, which the sender then refuses when typed there.

**To tell him, as changes he would notice:** (a) a copy with missing or wrong settings is now refused before anything is made, and no longer gets the "run it from the copy" line; (b) a send can end "changed while it was read: send again" if a file changes in the moment of reading; (c) git variables of the shell that point elsewhere no longer reach any git call of a send. Sign-in ones are kept by name; if his sign-in to GitHub rested on one not named (`GIT_KEPT`), a push would fail, never leak. A chat's shell on his PC sets only `GIT_EDITOR` and `GIT_CEILING_DIRECTORIES` (looked at in this helper's shell).

6. **A copy that is a full clone** (its own commit shared with `origin/main`) sends by its own sender, its own code, and the last line names it. The recipe makes none (added at the plan's check, 31 Dec 26).

## 5. What was run, and what is only believed

**Run, on Windows, in the probe copy** (the real test file, unchanged, against the prototype; one file a run, by name pattern):
- The six round-6 tests: all fail on today's sender, all pass on the prototype.
- The other 81: 80 pass. One, "build IX", cannot run in the probe folder (it lists the real `src` folder and never touches the sender).
- The eleven extra tests: all pass on the prototype. Against today's code, eight sender tests and the door's fail; "+6" and "+10" already hold today.
- The door: its eleven tests of copies and send lines pass on the prototype.
- A probe of git itself (`D:/raptor-work/682/fable3/p/p1.mjs`): top, shared folder and settings each in one call; `ls-files -m` after an add finds other text of the same size and time, a hard-link swap and a missing file, and is quiet for the same text written again; it takes no list of names from a file, hence the groups of 50.

**Only believed:** Linux; the rest of `pc-door.test.mjs` (only `sendFrom` changed) and "the real launcher and the real vitest", which need the real project; `ls-files -m` on a machine with a coarser clock; that no sign-in on his PC needs a dropped variable; the cost (about three git calls a folder, one more per 50 files read).

## 6. What the design found on its way

- raptor-port/scripts/ci/tests-send.mjs: a worktree of the sender's own git named with --copy, with the two settings in the shared config, is sent as a copy (test "+1" fails on today's code)
- raptor-port/scripts/ci/tests-send.mjs: git that does not answer for the folder typed in is read as "a copy", and a line is given (test "+2")
- raptor-port/scripts/ci/tests-send.mjs: a sender whose own folder git will not read says nothing of why (test "+3")
- raptor-port/scripts/ci/tests-send.mjs: with GIT_DIR handed down by the shell, a chat's own snapshot asks another repository (test "+4")
- raptor-port/scripts/ci/tests-send.mjs: a file that is a hard link while git reads it and is put right before the look is sent, from a copy and from a chat's own folder (test "+5")
- raptor-port/scripts/ci/tests-send.mjs: main and the snapshot each ask whose folder it is, in two ways (test "+7")
- raptor-port/scripts/ci/tests-send.mjs: a copy's own sender prints a line for a host folder that is gone (test "+8")
- raptor-port/scripts/ci/tests-send.mjs: a sender standing in a folder with no git, inside a checkout, sends that checkout's code (test "+9")
- raptor-port/scripts/pc-door.mjs sendFrom: with GIT_DIR handed down by the shell, the door answers for another folder (the door's "+" test)
