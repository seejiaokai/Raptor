Cleared: V-fdec7e0c by helper a881ac02a3d43b092, 584 lines of its files written before
Build: claude/suspicious-allen-32c8ab
# [SMALL-TESTS-TO-GITHUB] — Sender redesign, D4871 step 3

Files it changes: `raptor-port/scripts/ci/tests-send.mjs`, `raptor-port/scripts/ci/tests-send.test.mjs`, `raptor-port/scripts/pc-door.mjs`, `raptor-port/scripts/pc-door.test.mjs`, `raptor-port/docs/shipping-steps.md`, `raptor-port/docs/codex-guide.md`, `raptor-port/docs/file-map.md`

(A fresh Astra's design of 31 Dec 26, as Astra itself amended it the same day on the evidence of its trial, word for word but for this line and the one above it. It replaces what `2026-12-31-tests-to-github-sender.md` says of the same functions; the rest of that page stands. How a fresh Opus judged it: `../briefs/2026-12-31-tests-to-github-checkers-list-2.md`.)

**Design only. No build, file changes or push.** Independent Astra assignment for chat 682.

**PROVED** means established by the source, a check I ran, or the host's recorded reproduction, distinguished below. **SUSPECTED** covers the proposed implementation and its expected results until built and tested.

## 1. The cause

**PROVED.** The previous design centralised the *decision*, but the evidence behind that decision could expire. A real pathname identifies where a folder stands. Another folder can subsequently stand there. The sender also retained the typed pathname separately for its instructions.

The final file check established that a file belonged to the folder when examined. It did not always establish that the sender had chosen **that particular file**. Git can interpret a chosen filename as a directory and take its contents.

Two independent omissions remained. The test-booking program still asked Git in the inherited environment, and several snapshot questions treated a failure to obtain an answer as evidence of a wrong command.

The existing round-7 tests demonstrate these distinctions. The previous clean-up test demonstrates a successful removal of a directory, so it provides no evidence about a failed removal.

## 2. The design

**SUSPECTED — recommended for independent checking.**

Keep the sender, both kinds of send, the existing file policy, and the existing command guard. Removing helper sends would abandon D4851. A written instruction to stand in the right folder already exists and cannot prevent these mistakes.

Replace the shared cache with **one explicit decision belonging to one invocation**. Remember the physical identity of the folders used to make that decision. Check that identity after the network wait and before accepting the snapshot. Use the resulting real paths for every instruction.

For files, keep the existing final checks and add one condition shared by both kinds of send. **Every new or changed file in the finished tree must have been admitted by name.**

No new dependency, background service, lock or second copy of the project.

### 2.1 The door — one Git environment and one interpretation of its answers

In `pc-door.mjs`, retain `gitEnv`, `plainGit`, `realPlace`, `within` and `safe`. Add the following helpers. Replace `folderOf` and `sendFrom` with these bodies.

```js
// A negative answer is meaningful only when Git actually answered.
export function gitAnswer(r) {
  if (r?.error || r?.signal || !Number.isInteger(r?.status) ||
      r.status < 0 || typeof r.stdout !== 'string') {
    throw Error('git did not answer' +
      (r?.error?.code ? ` (${r.error.code})` : ''))
  }
  return r
}

const badGit = (r, what) => {
  throw Error(`git cannot say ${what}: ` +
    (String(r.stderr ?? '').trim().split('\n')[0] || 'incomplete answer'))
}

export const safePlace = p =>
  typeof p === 'string' && !!p &&
  (process.platform === 'win32' || !p.includes('\\')) &&
  safe(slash(p))

export function folderOf(folder, run = plainGit, env = gitEnv(), watch) {
  const at = folder == null ? undefined : realPlace(folder)
  if (at === null) return { at, why: 'it is not there' }

  const git = (...args) => gitAnswer(
    run('git', args, { env, ...at && { cwd: at } })
  )

  const where = git('rev-parse', '--show-toplevel',
    '--path-format=absolute', '--git-common-dir', '--show-prefix',
    '--absolute-git-dir')

  if (where.status !== 0) {
    return { at, why: String(where.stderr ?? '').trim().split('\n')[0] ||
      'git names no folder for it' }
  }

  const [said, common, inside, privateDir] =
    where.stdout.replaceAll('\r\n', '\n').split('\n')
  const top = said && realPlace(said)
  const home = common && realPlace(common)
  const gitDir = privateDir && realPlace(privateDir)

  if (!top || !home || !gitDir || inside == null)
    badGit(where, 'which checkout this is')

  // Capture the identity before reading the settings that describe it.
  const check = watch?.(top, home, gitDir)

  const set = git('config', '--local', '-z', '--get-regexp',
    '^raptor\\.(host|commit)$')
  if (![0, 1].includes(set.status))
    badGit(set, 'whose settings these are')

  const its = Object.fromEntries(
    (set.status === 0 ? set.stdout : '').split('\0').filter(Boolean)
      .map(w => {
        const n = w.indexOf('\n')
        return n < 0 ? [w, ''] : [w.slice(0, n), w.slice(n + 1)]
      })
  )

  // A recipe copy normally has no origin/main. Git's merge-base gives
  // 128 for an absent ref as well as for operational failures.
  let shared
  function base() {
    if (shared !== undefined) return shared
    const ref = git('rev-parse', '--verify', '--quiet',
      'refs/remotes/origin/main^{commit}')
    if (ref.status === 1) return shared = null
    if (ref.status !== 0 || !/^[0-9a-f]{40}$/.test(ref.stdout.trim()))
      badGit(ref, 'which commit origin/main names')

    const r = git('merge-base', 'HEAD', ref.stdout.trim())
    if (r.status === 1) return shared = null
    if (r.status !== 0 || !/^[0-9a-f]{40}$/.test(r.stdout.trim()))
      badGit(r, 'whether the histories meet')
    return shared = r.stdout.trim()
  }

  check?.()
  return {
    at, top, said, home, gitDir, inside, check, base,
    host: its['raptor.host'] ?? '',
    commit: /^[0-9a-f]{40}$/.test(its['raptor.commit'] ?? '')
      ? its['raptor.commit'] : '',
    sends: () => !!base()
  }
}

function sendFrom(cwd) {
  if (!cwd) return null
  try {
    const env = gitEnv()
    const f = folderOf(cwd, plainGit, env)
    const sender = 'scripts/ci/tests-send.mjs'
    if (!f.top) return null

    const own = join(f.top, 'raptor-port')
    if (f.sends())
      return existsSync(join(own, sender)) ? { port: own } : null

    if (!f.host || !f.commit) return null
    const h = folderOf(f.host, plainGit, env)
    if (!h.top || within(h.top, h.at) !== '' ||
        within(h.home, f.home) === '' || !h.sends()) return null

    const port = join(h.top, 'raptor-port')
    return readFileSync(join(port, sender), 'utf8').includes(COPY_RULES)
      ? { port, copy: f.top, commit: f.commit } : null
  } catch { return null }
}
```

In `unitTarget`, replace the direct `spawnSync` and the following top-folder condition. Keep its existing checks of the selected files, projects, search folder and typed paths.

```js
  let f
  try { f = folderOf(own) } catch { return null }
  if (!f.top || within(join(f.top, 'raptor-port'), own) !== '')
    return null
```

Use `safePlace` in the existing `say.send` and `say.oneHere` conditions respectively. Their two existing message bodies stay.

```js
[port, copy].every(p => !p || safePlace(p))
```

```js
safePlace(dir)
```

### 2.2 The sender — bind the decision to the physical folder

In `tests-send.mjs` add `statSync` to the filesystem import and `gitAnswer, safePlace` to the door import. Delete `SETTLED` and both its uses. Keep the existing `same`, `slashed`, `NUMBER` and `SENDER` constants.

The identity check uses the volume and file number reported by the filesystem, with full integer precision. A directory's modification time is deliberately excluded because creating ordinary files changes it.

```js
function watchFolder(top, home, gitDir, copy = false) {
  const repository = [...new Set([top, join(top, '.git'), home, gitDir])]
  const source = [join(top, 'raptor-port'), join(top, 'raptor-port', 'src')]
  // Other worktrees and Git's own filters write the host's shared config.
  // Only the separate copy's config establishes whose copy it is.
  if (copy) source.push(join(home, 'config'))

  function read(paths) {
    return paths.map(p => {
      const s = statSync(p, { bigint: true, throwIfNoEntry: false })
      if (!s) return null
      if (!s.ino) throw Error(`cannot identify this folder on disk: ${p}`)
      const real = realpathSync.native(p)
      // The worktree pointer and local config are files. A rewrite
      // in place can change their meaning without changing their number.
      return [real, String(s.dev), String(s.ino),
        ...s.isFile() ? [String(s.size), String(s.mtimeNs)] : []]
    })
  }

  const repoBefore = JSON.stringify(read(repository))
  const sourceBefore = JSON.stringify(read(source))
  return (scope = 'all') => {
    try {
      if (JSON.stringify(read(repository)) === repoBefore &&
          (scope === 'repository' ||
           JSON.stringify(read(source)) === sourceBefore)) return
    } catch { /* no longer possible to establish the same identity */ }
    throw Error(`the folder or its git changed while it was read: ${top}. Send again`)
  }
}

function projectAbove(at) {
  for (;;) {
    const src = statSync(join(at, 'raptor-port', 'src'),
      { throwIfNoEntry: false })
    if (src?.isDirectory()) return at
    const up = dirname(at)
    if (up === at) return null
    at = up
  }
}

function correction(at, commit) {
  return safePlace(at)
    ? `--copy "${slashed(at)}" --commit ${commit || NUMBER}`
    : `the copy at ${at}, with commit ${commit || NUMBER}. ` +
      'Its name needs quoting for your shell. Ask your chat for the line'
}

export function typedIn(run, cwd, from, accept) {
  const p = whose(run, cwd, from)
  if (p.no) return p.no
  accept?.(p)
  return null
}

export function whose(run, cwd, from) {
  const env = gitEnv()
  const own = folderOf(null, run, env, watchFolder)
  const of = folder => folderOf(folder, run, env,
    (top, home, gitDir) =>
      watchFolder(top, home, gitDir, !same(home, own.home)))
  if (!own.top) throw Error('git cannot say whose checkout this is' +
    (own.why ? `: ${own.why}` : ''))

  const itsOwn = f => !!f?.top && !!f.at && same(f.top, f.at)
  const ours = f => itsOwn(f) && same(f.home, own.home)

  if (!same(own.inside, 'raptor-port/'))
    return { no: `this sender stands in a folder that has no git of its own ` +
      `(git names ${slashed(own.top)} for it), so it sends for nobody: ` +
      `a helper's copy is sent by its chat's checkout, with --copy` }

  if (own.host && !own.sends()) {
    const host = folderOf(own.host, run, env, watchFolder)
    if (!ours(host)) {
      const can = itsOwn(host) && host.sends()
      const printable = can && safePlace(host.top) && safePlace(own.top)
      own.check()
      host.check?.()
      const help = printable
        ? `node "${slashed(host.top)}/${SENDER}" with your --chat and ` +
          `--files, and ${correction(own.top, own.commit)}` +
          (from ? ', in place of the --copy and --commit typed' : '')
        : `The copy is ${own.top}. Its settings name ` +
          `${host.top ?? own.host} as its chat's checkout. ` +
          'Ask your chat for the line. The checkout must be available ' +
          'and the folder names quoted for your shell'
      return { no: `this sender stands in a helper's copy, which sends ` +
        `for no folder, its own or another: its chat's checkout sends for it. ` +
        help }
    }
  }

  let typed
  if (cwd != null) {
    const real = realPlace(cwd)
    if (!real) throw Error('cannot find the real folder the command was typed in')

    // A shortcut may lead into a copy or out of one. For the spelling,
    // climb from the parent of its first shortcut, before following it.
    const written = resolve(cwd)
    let outside = written
    for (let p = written; dirname(p) !== p; p = dirname(p)) {
      if (lstatSync(p).isSymbolicLink()) outside = dirname(p)
    }

    const roots = new Set([projectAbove(real), projectAbove(outside)])
    for (const root of roots) {
      if (!root) continue
      const f = of(root)
      if (!f.at) throw Error('the folder the command was typed in has moved')
      if (ours(f)) continue
      if (typed && !same(typed.at, f.at))
        return { no: `the shortcut crosses two different copies, ` +
          `${typed.at} and ${f.at}. Start in the intended copy directly` }
      typed = f
    }
  }
  const named = from && realPlace(from.copy)
  const copy = from
    ? named && typed?.at && same(named, typed.at)
      ? typed : of(from.copy)
    : null

  if (typed && !ours(typed) &&
      !(copy?.at && same(copy.at, typed.at))) {
    typed.check?.()
    const add = correction(typed.at, itsOwn(typed) && typed.commit)
    return { no: from
      ? `--copy names another folder than the copy it is typed in, ` +
        `so another folder's code would be tested. Put in their place ${add}`
      : `it is typed in a helper's copy that it does not name, ` +
        `so your chat's code would be tested, not the copy's. Add ${add}` }
  }

  if (from) {
    const recipe = 'make the copy by the recipe in raptor-port/docs/codex-guide.md'
    if (!copy.at || !existsSync(join(copy.at, 'raptor-port', 'src')))
      return { no: `${from.copy} is no copy of the project: ` +
        'it has no raptor-port folder with the app in it' }
    if (!itsOwn(copy))
      return { no: `${from.copy} has no git of its own` +
        (copy.why ? ` that git will read here (${copy.why})` : '') +
        `, so it cannot say what it leaves out: ${recipe}` }
    if (ours(copy))
      return { no: `${from.copy} is a checkout of this sender's own git, ` +
        `not a helper's copy: its own sender sends it, with no --copy` }
    if (!copy.host || !same(realPlace(copy.host) ?? '', own.top) ||
        copy.commit !== from.commit)
      return { no: `${from.copy} does not say that it is this checkout's ` +
        `copy of ${from.commit.slice(0, 10)} ` +
        `(its git settings raptor.host and raptor.commit): ${recipe}` }
  }

  function check() {
    own.check()
    copy?.check()
  }
  check()

  return {
    env, own, copy, check,
    port: join(copy?.top ?? own.top, 'raptor-port')
  }
}
```

**Why keep both sender tests?** A genuine checkout can have the two settings and share history with main. A worktree can have the same settings and temporarily lack the remote-tracking reference. Neither becomes a helper's independent repository through those settings.

### 2.3 The snapshot — consume that decision, with no cache

Keep `snapshot` as the independent entry point used by the existing tests. Extract the present own-checkout body into `checkoutSnapshot`. The production call goes to `take` with its own explicit decision.

```js
export function snapshot(run, own, files, id, ms, from) {
  const place = whose(run, null, from)
  if (place.no) refuse(place.no)
  return take(run, own, files, id, ms, place)
}

function take(run, own, files, id, ms, place) {
  place.check()
  const local = (cmd, args, opts = {}) => gitAnswer(run(cmd, args, {
    cwd: place.own.top, env: place.env, ...opts
  }))

  try {
    const build = place.copy ? copySnapshot : checkoutSnapshot
    return build(local, own, files, id, ms, place)
  } finally {
    // A replacement also invalidates a refusal about the replacement's files.
    place.check()
  }
}
```

Replace the start of `copySnapshot`, through the creation of `OURS_ENV`. Keep its existing private-index Git wrapper and subsequent file classification.

```js
function copySnapshot(run, own, files, id, ms, place) {
  const { env: ITS, copy: { top, commit } } = place
  const ask = (args, opts = {}) => run('git', args, { env: ITS, ...opts })
  const its = (...args) => {
    const r = ask(['-c', 'core.fsmonitor=false',
      '-c', 'core.longpaths=true', ...args], { cwd: top })
    return r.status === 0 ? r.stdout : null
  }

  const heads = ask(['ls-remote', 'origin', 'refs/heads/*'])
  place.check()
  if (heads.status !== 0) throw Error('GitHub cannot be reached')

  const tips = []
  for (const line of heads.stdout.split(/\r?\n/).filter(Boolean)) {
    const m = /^([0-9a-f]{40})\s+(refs\/heads\/\S+)$/.exec(line)
    if (!m) throw Error('GitHub did not give a complete list of branches')
    if (!m[2].startsWith('refs/heads/tests/')) tips.push(m[1])
  }

  const absent = () => refuse(`${commit.slice(0, 10)} is not on GitHub, ` +
    'as far as this checkout can see: push that commit first, or run it on the PC')

  // A successful batch answer distinguishes a missing object from a
  // failure of cat-file itself.
  const obj = ask(['cat-file', '--batch-check=%(objectname) %(objecttype)'],
    { input: commit + '\n' })
  if (obj.status !== 0) throw Error('git could not check the copy’s commit')
  const what = obj.stdout.trim()
  if (what === `${commit} missing` ||
      ['tree', 'tag', 'blob'].some(t => what === `${commit} ${t}`)) absent()
  if (what !== `${commit} commit`)
    throw Error('git gave no clear answer about the copy’s commit')

  const rest = ask(['rev-list', '--ignore-missing', '--max-count=1', '--stdin'],
    { input: [commit, ...tips.map(t => '^' + t)].join('\n') + '\n' })
  if (rest.status !== 0) throw Error('git could not check the public history')
  if (rest.stdout.trim() === commit) absent()
  if (rest.stdout.trim()) throw Error('git gave an incomplete history answer')

  const index = join(own, 'index'), at = {}
  const OURS_ENV = { ...ITS, GIT_DIR: place.own.gitDir,
    GIT_WORK_TREE: top, GIT_INDEX_FILE: index }

  // Continue with the existing const git = ... through write-tree.
```

The existing copy check against its changed names becomes a shared helper. Call it after `ownNow`, before `seal`. Include deletions because a copy explicitly classifies them too.

```js
function judged(paths, allowed) {
  const extra = paths.filter(p => !allowed.has(p))
  if (extra.length) throw Error(
    `came in while the folder was read, and nobody has judged it: ` +
    `${some(extra)}. Send again`)
}

// In copySnapshot, replace the unjudged declaration and its if.
judged(went.map(([, p]) => p), new Set(code))
```

For the checkout, replace its snapshot body with the following. The important ordering is that **both inventories precede the first add**, including `add -u`.

```js
function checkoutSnapshot(run, own, files, id, ms, place) {
  const index = join(own, 'index')
  const { env: ITS, own: host } = place
  const top = host.top, at = { cwd: top }
  const git = (args, opts = {}) => {
    const r = run('git', ['-c', 'core.splitIndex=false', ...args], {
      ...opts, env: { ...ITS, GIT_INDEX_FILE: index, ...opts.env }
    })
    if (r.status !== 0) throw Error(
      `git ${args.find(a => !/^-c$|=/.test(a))} failed: ${(r.stderr || '').trim().split('\n').at(-1)}`)
    return r.stdout
  }
  const real = args => {
    const r = run('git', args, { env: ITS })
    if (r.status !== 0) throw Error(`git ${args[0]} failed`)
    return r.stdout.trim()
  }

  copyFileSync(real(['rev-parse', '--path-format=absolute',
    '--git-path', 'index']), index)

  if (git(['ls-files', '-u', '-z'], at))
    refuse('a merge here still has conflicts: settle them first')

  const allowed = new Set(list(git(['ls-files', '--cached', '-z'], at)))
  const fresh = list(git(['ls-files', '-z', '--others',
    '--exclude-standard', '--', ':/'], at))
  const code = fresh.filter(p => CODE.test(p))
  const left = fresh.filter(p => !CODE.test(p) && !pictured(p))
  for (const p of code) allowed.add(p)

  git(['add', '-u', '--sparse', '--', ':/'], at)

  for (const entry of list(git(['ls-files', '-v', '-z'], at))) {
    const tag = entry[0], path = entry.slice(2)
    if (/[a-z]/.test(tag))
      refuse(`${path} is marked assume-unchanged, so git hides its edits: clear the mark first`)
    if (tag === 'S' && lstatSync(join(top, path), { throwIfNoEntry: false }))
      refuse(`${path} is marked to be skipped but is there: clear the mark first`)
  }

  if (code.length) git(['add', '--sparse', '--pathspec-from-file=-',
    '--pathspec-file-nul'], {
    ...at, input: code.map(p => ':(top,literal)' + p).join('\0')
  })

  const base = host.base()
  if (!base) refuse('no commit shared with origin/main: git fetch origin first ' +
    '(a helper\'s copy has none: its chat\'s checkout sends for it, with --copy)')

  git(['reset', '-q', '--no-refresh', base, '--',
    ...PICTURES.map(p => ':(top,literal)' + p)], at)

  const tree = git(['write-tree'], at).trim()
  const notIn = of => list(git(['diff-tree', '-r', '-z', '--name-only',
    '--no-renames', '--diff-filter=d', of, tree], at))

  const read = notIn('HEAD').filter(p => !pictured(p))
  const goes = [...new Set([...notIn(base), ...read])]

  ownNow(top, [...new Set([...code, ...goes])], read,
    paths => list(git(['-c', 'core.fsmonitor=false',
      'ls-files', '-m', '-z', '--', ...paths], at)))

  judged(goes, allowed)

  const commit = seal(git, at, tree, base, files, id, ms)
  const unsaved = pairs(git(['diff-tree', '-r', '-z',
    '--name-status', '--no-renames', 'HEAD', tree], at))

  return {
    commit, left, top,
    unsaved: unsaved.filter(([, p]) => !pictured(p)).map(p => p.join(' ')),
    branch: real(['branch', '--show-current']) || 'no branch'
  }
}
```

Keep `ownNow`, `checkLinks`, `checkNames`, `filesIn`, `hiddenPaths`, `copyPlace` and `seal`. Keep the special treatment of pictures, sparse checkouts, deliberately staged non-code, and already committed hard links.

In `hiddenPaths`, tighten the existing first status condition too.

```js
if (own.status !== 0 || ![0, 1].includes(set.status))
  dumb('its lists cannot be found')
```

### 2.4 The result and clean-up

Keep `trueRun` unchanged. Its default `gitEnv()` protects the calls after the snapshot. The new `gitAnswer` wrapper belongs to local preparation only. Applying it to the push would lose the existing distinction between a lost reply and a rejected push.

In `defaults`, change `snapshot` to `snapshot: take` and add `remove: rmSync`.

In `main`, replace the opening through the call to `send`.

```js
  let own, v, command, tested, place
  const began = d.now()
  try {
    command = readCommand(argv)
    const elsewhere = d.typedIn(d.run, process.cwd(), command.from,
      p => { place = p })
    if (elsewhere) refuse(elsewhere)

    if (place) {
      tested = place.port
    } else if (deps.typedIn && deps.snapshot) {
      // The existing simulated world supplies both halves of the send.
      // Neither real half may consume a missing decision.
      tested = command.from ? join(command.from.copy, 'raptor-port') : HERE
    } else {
      throw Error('the sender could not establish whose folder this is')
    }

    own = mkdtempSync(join(tmpdir(), 'raptor-tests-send-'))
    v = await send(command, d, own, after, place)
```

Keep the existing catch. Add `place` as the final parameter of `send`. Replace its snapshot call and bind all subsequent operations to the sender's checkout. Do not require the copy to remain present after `SNAPSHOT TAKEN`.

```js
  const { commit, left, unsaved, top, branch, changed, patch } =
    snapshot(run, own, files, id, now(), place)

  if (place) {
    const original = run
    run = (cmd, args, opts = {}) => {
      // After capture the source may be edited or moved. Only the
      // repository executing this operation still has to be the same.
      place.own.check('repository')
      return original(cmd, args, { ...opts, cwd: place.own.top })
    }
  }
```

For the long-difference message, replace its inline `git -C` expression with `show`. This also closes the remaining command containing a possibly unsafe host name.

```js
  const host = place?.own.top ?? dirname(HERE)
  const show = safePlace(host)
    ? `git -C "${slashed(host)}" show ${commit}`
    : `ask your chat to show commit ${commit} in its checkout`
```

```js
  patch.length > PRINTED
    ? `(${patch.split('\n').length} lines: ${show})`
    : patch.trimEnd()
```

In `main`, keep the existing `tidy` wrapper and use the injected removal function in both places.

```js
  if (own) tidy(() => d.remove(join(own, 'index'),
    { recursive: true, force: true }))
  if (own && v.word === 'FAILED') d.log('The report is kept in ' + own)
  else if (own) tidy(() => d.remove(own, { recursive: true, force: true }))

  // The snapshot may be valid even though the folder has since gone.
  // In that case retain its verdict but offer no local command.
  if (tested && place) {
    try { place.check() } catch { tested = undefined }
  }
```

Retain the existing two ways back, record and final verdict immediately afterwards.

## 3. Nearby cases and tests

**PROVED** identifies existing evidence or coverage. **SUSPECTED** identifies the proposed result pending execution. R4–R7 refer to the existing test titles. N1–N15 are additions below. The amended N2 retry test is N12.

| Case | Expected result — SUSPECTED | Test or evidence — PROVED where existing |
|---|---|---|
| Chat checkout, another worktree, unrelated starting folder | Ordinary send | D4854 «goes through» |
| Shortcut into a copy, including below its root | Require that exact copy | R7.1, N1 |
| Correct copy reached through a shortcut | Accept its real location | R6+ «copy named through a link» |
| Alias redirected after snapshot | Way back still names original location | R7.3 |
| Copy physically replaced, even with identical settings | NO RESULT, no local command for replacement | R7.2, N2 |
| Copy settings rewritten during wait | NO RESULT | N2 |
| Unsafe copy or host spelling | Explain without a pasteable command | R7.3, door trial IV and 22, N3 |
| Copy without its own Git, including nested folders | Refuse | D4854, R6+ «no git of its own» |
| Recipe copy's own sender offered another copy | Refuse, name correct host | R5, R6.2 |
| Shared settings, genuine independent clone, missing main reference | Preserve distinct cases | R6.1, R6+, N4 |
| Inherited Git directory during booking, including bisect and rebase | Same project and send decision | Door R7.5/7, N5 |
| Inherited settings needed for access | Preserve settings | R5, R6.3, R6+ |
| Git silent during discovery or snapshot | NO RESULT | R6+, R7.8, N6 |
| Confirmed absent commit or unrelated history | WRONG COMMAND | Existing public-commit and missing-main tests |
| File becomes directory before either add | Refuse | R6+, R7.4 |
| Ordinary extra file admitted through a directory | Reject even if ownership checks pass | N7 |
| Hard link, junction, edited file restored after add | Existing refusals and changed-during-read outcome | R4, R6.5, R6+, redesign E |
| Committed hard link, sparse file, staged non-code, pictures | Existing accepted behaviour | R4, sparse and pictures tests |
| Reused runner, earlier decision obsolete | Fresh decision | N8 |
| Failure removing index or temporary folder | Preserve verdict, record and attribution | N8 |
| Network calls inherit unrelated Git location | No inherited location | R7 «it holds today», N8 |
| Shared settings change during capture or testing | Keep result, cancellation and deletion | N9, standing tracked non-code test |
| Later calls lose checkout binding | Detect wrong or absent working directory | N9 |
| Git unavailable during booking | Group runs exclusively here | N10 |
| Check after the branch list removed | Detect any subsequent Git call | N2 |
| Last identity check removed | Detect replacement after writing the tree | N11 |
| Repository remade inside existing copy | Refuse | N11 |
| Only the copy's Git replaced | Refuse | N11 |
| Linked worktree's Git pointer replaced | Refuse | N11 |
| Ordinary note or commit during capture | Accept | N11 |
| Check before retry removed | Detect the misleading local command | N12 |
| Either Git-answer check removed | Require an explicit unanswered-Git error | N13 |
| Shortcut out of a copy or between copies | Refuse ambiguous or unnamed send | N14 |
| Unsafe host or copy | Name both without a command | N3, N14 |
| Checkout's explicit code names removed from final look | Require the directory-specific refusal | N15 |
| Missing decision in main | Stop before capture with its own explanation | N15 |
| Git failure with preceding options | Name the actual Git command | N15 |
| Host source changes after capture | Preserve result and cleanup | N9 |

No existing expectation needs reversing. Keep the ineffective R6 clean-up test and supplement it with a failure that actually throws.

### Missing tests — SUSPECTED until executed

Append these to `tests-send.test.mjs`, using its existing fixtures. The simulated-world tests use its existing fake Git and GitHub replies.

```js
test('N1: a shortcut deep inside a copy still requires that copy', t => {
  const r = copied(t), b = second(r, 'b')
  const link = join(r.base, 'deep')
  symlinkSync(join(r.copy, RP, 'src/ui'), link, 'junction')
  try {
    assert.match(typedIn(r.run, link), /does not name/)
    assert.match(typedIn(r.run, link, { copy: b, commit: r.commit }),
      /names another folder/)
    assert.equal(typedIn(r.run, link,
      { copy: r.copy, commit: r.commit }), null)
  } finally { rmSync(link) }
})

test('N2: replacing a copy with identical settings, or rewriting them', t => {
  for (const replace of [true, false]) {
    const r = copied(t), { copy, commit } = r
    const b = second(r, 'same-settings')
    writeFileSync(join(b, RP + A), 'other work')
    let changed = false
    const later = []
    const run = (cmd, args, opts) => {
      if (changed) later.push(args.join(' '))
      const x = r.run(cmd, args, opts)
      if (!changed && args.includes('ls-remote')) {
        changed = true
        if (replace) {
          renameSync(copy, join(r.base, 'old'))
          renameSync(b, copy)
        } else {
          assert.equal(spawnSync('git',
            ['config', 'raptor.commit', 'b'.repeat(40)],
            { cwd: copy }).status, 0)
        }
      }
      return x
    }
    assert.throws(() => snapshot(run, r.own_, [A],
      sendId('9', NOW), NOW, { copy, commit }),
      e => !(e instanceof Wrong) &&
        /folder or its git changed/.test(e.message))
    assert.ok(changed)
    assert.deepEqual(later, [], 'stop immediately after the branch list')
  }
})

test('N12: replacement suppresses the ordinary way back', async t => {
  const r = copied(t), b = second(r, 'same'), said = []
  const was = process.cwd()
  let moved = false, network = 0
  const run = (cmd, args, opts) => {
    if (cmd === 'gh' || args.includes('push') ||
        args.includes('refs/heads/tests/*')) {
      network++
      return { status: 1, stdout: '', stderr: 'simulated' }
    }
    const x = r.run(cmd, args, opts)
    if (!moved && args.includes('ls-remote')) {
      moved = true
      renameSync(r.copy, join(r.base, 'old'))
      renameSync(b, r.copy)
    }
    return x
  }
  try {
    process.chdir(r.dir)
    assert.equal(await main(['--chat', '9', '--files', A,
      '--copy', r.copy, '--commit', r.commit],
      { run, log: s => said.push(s), times: () => ({}), note() {} }), 4)
  } finally { process.chdir(was) }
  assert.ok(moved)
  assert.equal(network, 0)
  assert.match(said.at(-1), /^NO RESULT: .*folder or its git changed/)
  assert.match(said.join('\n'), /Neither a pass nor a failed test/)
  assert.doesNotMatch(said.join('\n'), /SNAPSHOT TAKEN|npx vitest/)
})

test('N3: both corrections use actual folders and safe words', t => {
  const r = copied(t)
  const alias = join(r.base, 'host-link')
  symlinkSync(r.dir, alias, 'junction')
  try {
    const through = second(r, 'through', alias)
    const answer = typedIn(inFolder(through), through)
    assert.ok(answer.includes(r.dir.replaceAll('\\', '/')))
    assert.ok(!answer.includes(alias.replaceAll('\\', '/')))
  } finally { rmSync(alias) }

  for (const name of ['copy$old', 'copy`old', 'copy[1]']) {
    const odd = second(r, name)
    for (const s of [typedIn(r.run, odd), typedIn(inFolder(odd), odd)]) {
      assert.ok(s)
      assert.doesNotMatch(s, /node "|--copy "/)
      assert.ok(s.replaceAll('\\', '/').includes(odd.replaceAll('\\', '/')))
    }
    {
      const s = typedIn(inFolder(odd), odd)
      assert.ok(s.replaceAll('\\', '/').includes(r.dir.replaceAll('\\', '/')))
    }
  }
})

test('N4: shared history and shared Git are distinct reasons', t => {
  const r = repo(t), other = repo(t)
  r.git('config', 'raptor.host', other.dir)
  r.git('config', 'raptor.commit', r.git('rev-parse', 'HEAD'))

  // A real checkout with settings pointing at a different Git.
  assert.equal(typedIn(r.run, r.dir), null)
  assert.equal(r.snap().top.toLowerCase(), r.dir.toLowerCase())

  const sibling = join(r.base, 'sibling')
  r.git('worktree', 'add', '-q', '--detach', sibling)
  r.git('config', 'raptor.host', sibling)
  r.git('update-ref', '-d', 'refs/remotes/origin/main')

  // Missing main does not turn this worktree into a recipe copy.
  assert.equal(typedIn(r.run, r.dir), null)
  assert.throws(() => r.snap(),
    e => e instanceof Wrong && /git fetch origin/.test(e.message))
})

test('N6: operational Git failures are not negative history answers', t => {
  const r = copied(t)
  for (const [word, from] of [
    ['merge-base', undefined],
    ['cat-file', { copy: r.copy, commit: r.commit }],
    ['rev-list', { copy: r.copy, commit: r.commit }]
  ]) {
    for (const failure of [
      { status: 128, stdout: '', stderr: 'read failed' },
      { status: 0, stdout: 'cut answer', stderr: '' }
    ]) {
      let reached = false
      const run = (cmd, args, opts) => {
        if (args.includes(word)) {
          reached = true
          return failure
        }
        return r.run(cmd, args, opts)
      }
      assert.throws(() => snapshot(run, r.own_, [A],
        sendId('9', NOW), NOW, from),
        e => !(e instanceof Wrong) && /git/i.test(e.message))
      assert.ok(reached, word)
    }
  }
})

test('N7: a plain file that was never admitted cannot ride the add', t => {
  const r = copied(t)
  for (const [from, put] of [
    [{ copy: r.copy, commit: r.commit }, r.own],
    [undefined, r.put]
  ]) {
    put(RP + 'src/selected.ts', 'chosen')
    put('report.md', 'not chosen')
    let inserted = false
    const run = (cmd, args, opts) => {
      if (args.includes('add') && args.includes('--pathspec-from-file=-')) {
        inserted = true
        return r.run(cmd, args, {
          ...opts, input: opts.input + '\0:(top,literal)report.md'
        })
      }
      return r.run(cmd, args, opts)
    }
    assert.throws(() => snapshot(run, r.own_, [A],
      sendId('9', NOW), NOW, from),
      e => /nobody has judged it.*report\.md/.test(e.message))
    assert.ok(inserted)
  }
})

test('N8: the runner carries no decision between sends', t => {
  const r = copied(t), from = { copy: r.copy, commit: r.commit }
  assert.equal(typedIn(r.run, r.dir, from), null)
  assert.equal(spawnSync('git',
    ['config', 'raptor.host', join(r.base, 'elsewhere')],
    { cwd: r.copy }).status, 0)

  assert.throws(() => snapshot(r.run, r.own_, [A],
    sendId('9', NOW), NOW, from),
    e => e instanceof Wrong && /does not say/.test(e.message))
})

test('N8: real exceptions from either removal preserve the answer', async t => {
  for (const index of [true, false]) {
    const w = world()
    let hit = 0
    w.deps.remove = (p, opts) => {
      if ((p === join(w.deps.own, 'index')) === index) {
        hit++
        throw Error('deliberate removal failure')
      }
      rmSync(p, opts)
    }
    t.after(() => {
      if (w.deps.own)
        rmSync(w.deps.own, { recursive: true, force: true })
    })
    assert.equal(await w.go(), 0)
    assert.equal(hit, 1)
    assert.match(w.said.join('\n'), /Tidying up: deliberate removal failure/)
    assert.match(w.said.at(-1), /^PASSED: .*Whose code: D:\/here \(mine\)\.$/)
    assert.equal(w.noted.length, 1)
    assert.equal(w.noted[0].verdict, 'PASSED')
  }
})

test('N8: listing, push, API and deletion lose inherited Git locations',
  async () => {
    const w = world(), seen = [], play = w.deps.run
    w.deps.run = (cmd, args, opts) => {
      seen.push({ cmd, args, env: opts.env })
      return play(cmd, args, opts)
    }
    const old = process.env.GIT_DIR
    try {
      process.env.GIT_DIR = 'D:/another/.git'
      assert.equal(await w.go(), 0)
    } finally {
      if (old === undefined) delete process.env.GIT_DIR
      else process.env.GIT_DIR = old
    }
    for (const word of ['ls-remote', 'push', 'api', '--delete'])
      assert.ok(seen.some(x => x.args.includes(word)), word)
    for (const x of seen) {
      assert.equal(x.env.GIT_DIR, undefined)
      assert.equal(x.env.GIT_NO_REPLACE_OBJECTS, '1')
    }
  })
```

Append these further tests to `tests-send.test.mjs`. All network replies are simulated or use the existing fixture's local bare repository.

```js
test('N9: another worktree changing settings cannot interrupt a send',
  async t => {
    for (const timeout of [false, true]) {
      const r = repo(t), tree = join(r.base, 'tree')
      r.git('worktree', 'add', '-q', '--detach', tree)
      const branch = n => r.git('-C', tree, 'checkout', '-q',
        '--track', '-b', n, 'origin/main')
      let sent, made = false, tested = false
      const later = []
      const w = world({
        finish: timeout ? Infinity : 3,
        runs: m => [{ ...m, head_sha: sent }]
      })
      const { typedIn: _t, snapshot: _s, ...deps } = w.deps
      deps.run = (cmd, args, o = {}) => {
        if (cmd === 'gh' || args.includes('push') ||
            args.includes('ls-remote')) {
          later.push([cmd, args.join(' '), o.cwd])
          if (cmd === 'gh' && /runs\/9\/jobs/.test(args.join(' ')) &&
              !tested) {
            tested = true
            branch('during')
            if (timeout)
              renameSync(join(r.dir, RP, 'src'), join(r.base, 'held'))
          }
          return w.deps.run(cmd, args, o)
        }
        if (args.includes('write-tree') && !made) {
          made = true
          branch('making')
        }
        const x = r.run(cmd, args, o)
        if (args.includes('commit-tree')) sent = x.stdout.trim()
        return x
      }
      const was = process.cwd()
      try {
        process.chdir(r.dir)
        assert.equal(await main(['--chat', '9', '--files', `${A} ${B}`],
          deps), timeout ? 4 : 0, w.said.join('\n'))
      } finally { process.chdir(was) }
      assert.ok(made && tested)
      assert.equal(w.did(DELETE).length, 1)
      assert.equal(w.did(/^gh run cancel/).length, timeout ? 1 : 0)
      assert.equal(w.noted[0].left, 'yes')
      assert.ok(later.length >= 4)
      for (const [cmd, args, cwd] of later) {
        assert.ok(cwd, `${cmd} ${args}`)
        assert.equal(resolve(cwd).toLowerCase(),
          resolve(r.dir).toLowerCase(), args)
      }
    }
  })

test('N11: identity survives ordinary work and detects replacements', t => {
  for (const mode of ['late', 'contents', 'git', 'note', 'commit']) {
    const r = copied(t), b = second(r, 'second')
    const word = mode === 'late' ? 'write-tree' : 'ls-remote'
    let did = false
    const run = (cmd, args, o) => {
      const x = r.run(cmd, args, o)
      if (!did && args.includes(word)) {
        did = true
        const old = join(r.base, 'old')
        if (mode === 'late') {
          renameSync(r.copy, old)
          renameSync(b, r.copy)
        } else if (mode === 'contents' || mode === 'git') {
          mkdirSync(old)
          for (const p of mode === 'git' ? ['.git'] : readdirSync(b)) {
            renameSync(join(r.copy, p), join(old, p))
            renameSync(join(b, p), join(r.copy, p))
          }
        } else {
          r.own('memo.md', 'ordinary note')
          if (mode === 'commit') {
            r.git('-C', r.copy, 'add', 'memo.md')
            r.git('-C', r.copy, '-c', 'user.name=t',
              '-c', 'user.email=t@t', 'commit', '-qm', 'note')
          }
        }
      }
      return x
    }
    const take = () => snapshot(run, r.own_, [A], sendId('9', NOW),
      NOW, { copy: r.copy, commit: r.commit })
    if (mode === 'note' || mode === 'commit') {
      const s = take()
      assert.deepEqual(s.changed, [])
      assert.ok(s.left.includes('memo.md'))
    } else {
      assert.throws(take, e => !(e instanceof Wrong) &&
        /folder or its git changed/.test(e.message), mode)
    }
    assert.ok(did, mode)
  }
})

test('N11: a worktree pointer is distinct from its Git directory', t => {
  const r = repo(t), tree = join(r.base, 'tree')
  r.git('worktree', 'add', '-q', '--detach', tree)
  const pointer = join(tree, '.git'), raw = inFolder(tree)
  let changed = false
  const run = (cmd, args, opts) => {
    const x = raw(cmd, args, opts)
    if (!changed && args.includes('write-tree')) {
      const bytes = readFileSync(pointer)
      renameSync(pointer, join(r.base, 'old-pointer'))
      writeFileSync(pointer, bytes)
      changed = true
    }
    return x
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    e => !(e instanceof Wrong) && /folder or its git changed/.test(e.message))
  assert.ok(changed)
})

test('N13: both Git answer checks recognise silence independently', t => {
  const r = copied(t)
  r.own(RP + 'src/new.ts', 'new')
  for (const word of ['--get-regexp', 'core.excludesFile']) {
    for (const failure of [
      { status: null, stdout: '', stderr: '' },
      { status: 0, stdout: '', stderr: '', error: Error('interrupted') }
    ]) {
      let asked = false
      const run = (cmd, args, opts) => {
        if (args.includes(word)) {
          asked = true
          return failure
        }
        return r.run(cmd, args, opts)
      }
      assert.throws(() => snapshot(run, r.own_, [A], sendId('9', NOW),
        NOW, { copy: r.copy, commit: r.commit }),
        e => !(e instanceof Wrong) && /git did not answer/.test(e.message))
      assert.ok(asked, word)
    }
  }
})

test('N14: a shortcut out of a copy retains its original ancestry', t => {
  const r = copied(t), b = second(r, 'b')
  const link = join(r.copy, 'probe')
  for (const target of [r.base, r.dir, b]) {
    symlinkSync(target, link, 'junction')
    try {
      assert.ok(typedIn(r.run, link), target)
      assert.ok(typedIn(r.run, link, { copy: b, commit: r.commit }), target)
      if (target === b)
        assert.match(typedIn(r.run, link,
          { copy: r.copy, commit: r.commit }), /two different copies/)
    } finally { rmSync(link) }
  }
})

test('N14: an unsafe host is named without a command', t => {
  const r = copied(t), host = join(r.base, 'host$old')
  renameSync(r.dir, host)
  assert.equal(spawnSync('git', ['config', 'raptor.host', host],
    { cwd: r.copy }).status, 0)
  const s = typedIn(inFolder(r.copy), r.copy)
  assert.doesNotMatch(s, /node "|--copy "/)
  for (const p of [host, r.copy])
    assert.ok(s.replaceAll('\\', '/').includes(p.replaceAll('\\', '/')))
})

test('N15: the checkout checks the chosen name before its children', t => {
  const r = repo(t), name = RP + 'src/new.ts', file = join(r.dir, name)
  r.put(name, 'chosen')
  let changed = false
  const run = (cmd, args, opts) => {
    if (args.includes('--pathspec-from-file=-') && !changed) {
      changed = true
      rmSync(file)
      mkdirSync(file)
      writeFileSync(join(file, 'child.ts'), 'new')
    }
    return r.run(cmd, args, opts)
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    e => e instanceof Wrong && /src\/new\.ts is a folder here/.test(e.message))
  assert.ok(changed)
})

test('N15: missing decision stops before a real snapshot', async () => {
  const w = world()
  delete w.deps.snapshot
  assert.equal(await w.go('--dry-run'), 4)
  assert.match(w.said.at(-1), /could not establish whose folder this is/)
  assert.doesNotMatch(w.said.join('\n'), /SNAPSHOT TAKEN|npx vitest/)
})

test('N15: Git failure names the command after its settings', t => {
  const r = repo(t)
  r.put(RP + A, 'changed')
  let reached = false
  const run = (cmd, args, opts) => {
    if (args[0] === '-c' && args.includes('-m') &&
        args.includes('ls-files')) {
      reached = true
      return { status: 1, stderr: 'failed look', stdout: '' }
    }
    return r.run(cmd, args, opts)
  }
  assert.throws(() => snapshot(run, r.own, [A], sendId('9', NOW), NOW),
    /git ls-files failed: failed look/)
  assert.ok(reached)
})
```

Append to `pc-door.test.mjs`.

```js
test('N10: Git unavailable means an exclusive local group', async t => {
  const root = checkout(t), { lock } = pcWorld(t)
  const project = units(three, { config: { root } })
  const files = three.map(f => join(root, f))
  assert.ok(doorway.unitTarget({ root, files }))
  const keys = Object.keys(process.env).filter(k => /^path$/i.test(k))
  const saved = keys.map(k => process.env[k])
  let done
  try {
    const empty = folder(t)
    for (const k of keys) process.env[k] = empty
    assert.equal(doorway.unitTarget({ root, files }), null)
    assert.deepEqual(door('unit files', { tested: root, files: three }),
      { run: true, why: 'copy' })
    done = await setupUnits(project, createPC({ ...quiet }))
    assert.match(fs.readFileSync(join(lock, 'owner.txt'), 'utf8'),
      /^why: no-route$/m)
  } finally {
    keys.forEach((k, i) => { process.env[k] = saved[i] })
    await done?.()
  }
  assert.equal(fs.existsSync(lock), false)
})

test('N5: the booking itself still refuses a group with inherited Git location',
  async t => {
    const cwd = checkout(t)
    const gitDir = join(resolve(cwd, '..'), '.git')
    const result = await ask(t, three, {
      cwd, env: { GIT_DIR: gitDir }
    })
    assert.match(result.text, /tests-send\.mjs" --chat/)
    assert.equal(result.refused.way, 'send')
    assert.equal(result.light, 0)
  })

test('N5: a host shortcut is printed as the real checkout', t => {
  const host = hostOf(t), short = join(folder(t), 'host-shortcut')
  fs.symlinkSync(host, short, 'junction')
  try {
    const cwd = copyOf(t, { host: short })
    const result = door('unit files', { tested: cwd, files: three })
    assert.equal(result.run, false)
    const text = result.text.replaceAll('\\', '/')
    assert.ok(text.includes(fs.realpathSync.native(host).replaceAll('\\', '/')))
    assert.ok(!text.includes(short.replaceAll('\\', '/')))
  } finally { fs.rmSync(short) }
})
```

**SUSPECTED.** N7 deliberately adds an ordinary, unselected note to the temporary index. It should fail specifically at the admission check. A test that only changes a file into a directory could pass on the earlier directory check while leaving admission entirely untested.

## 4. Limits and what the owner must be told

**PROVED — existing limits.**

- A helper starting in its chat's folder can still send the chat's work by omitting the copy. Claude helpers normally start there. The last line identifying the code remains essential.
- A helper's worktree of the same Git cannot reliably be distinguished from another chat's starting folder. Use that worktree's own sender.
- The agreed exceptions for rare ways of typing test commands remain unchanged. The guard still offers words alone. The test program can offer the exact command.
- A send includes the folder's other eligible work. Anything sent remains public. A shared folder must be left to its host to send once everyone has stopped.

**SUSPECTED — limits of this design.**

- This is a check against mistakes. It does not provide a filesystem lock, defend against deliberate coordinated replacements, or establish that an ordinary file's contents are suitable for publication.
- The filesystem must provide usable file numbers. Otherwise preparation stops with NO RESULT. The cost of checking them on this PC has not been measured.
- Replacing the selected folder, its Git repository or the copy's own settings during preparation can require a retry. Another chat changing shared Git settings does not invalidate the send. A note saved or commit made in the copy does not by itself invalidate it.
- After capture the source may change. A missing or replaced source suppresses the local retry instruction. Later GitHub operations remain bound to the original checkout and its physical repository. If that repository itself disappears or is replaced, the result or removal of the public branch may still be lost. Leave the checkout and its Git repository in place until the send ends.
- A shortcut leading into or out of a copy is checked from both directions where the operating system supplies the original spelling. Two different copies require starting again directly in the intended one. A shell that has already discarded the shortcut's spelling leaves only the real destination to examine.
- If Git cannot answer while tests are being booked, the test program cannot establish whose files they are. A group runs here with the PC to itself, which can delay another chat. A single slow file can also remain here. No send command is offered. During preparation of an actual send, unanswered Git questions instead give NO RESULT.
- An already committed file may still have a second name. The existing R4 test expressly requires that distinction.
- The supplied Git settings, local configuration and recorded copy origin remain trusted. The existing instruction to leave the folder unchanged until the snapshot is taken remains necessary.

The build should update the shipping instructions and file map alongside the two programs and their tests.

## 5. Evidence and remaining checks

| Evidence | Result |
|---|---|
| Required sources, prior design, rounds 4–7, live rulings and uncommitted tests | **PROVED — read** |
| Git reporting the checkout root with and without an inherited worktree Git directory | **PROVED — reproduced on Windows.** The inherited setting changed the reported root to the app subfolder |
| Missing main reference and missing Git object | **PROVED — reproduced.** Direct history commands returned 128, whereas the proposed explicit reference query returned 1 and the batch object query identified the missing object |
| Existing file-policy, recipe, test-name and simulated network-environment checks | **PROVED — 4 passed** |
| Existing sender and door syntax | **PROVED — both passed** |
| Other round-7 reproductions | **PROVED by the host's recorded real-folder results.** I inspected the tests but did not rerun their repository setup |
| Proposed code, added tests, Windows and Linux compatibility, all previous suites | **SUSPECTED — not executed** |

The checkout advanced during the read. I verified that the intervening change affected the separate command guard and handoff only. Both proposed source targets stayed unchanged and the round-7 tests remained present.

**Status — design submitted for the independent Opus check.** No implementation or approval is claimed. Before accepting a build, run both test files whole, demonstrate that removing each safeguard fails its intended test, and obtain fresh independent reads. The existing seven failing tests must remain unchanged.

**Rulings:** none this session. D4851, D4854 and D4871 followed.  
**Walk:** NONE. No app change.  
**Not checked:** the proposed implementation, destructive fixture operations, full suites, live sends and measured cost. This session is read-only and prohibited from pushing. The host retains the closing report.

FIND 1-4 | NOT THE APP | Sender folder selection, retry instructions and file admission  
FIND 5 | NOT THE APP | Test booking and inherited Git location  
FIND 6 | NOT THE APP | Sender clean-up test  
FIND 7 | NOT THE APP | Test booking during Git-driven commands  
FIND 8 | NOT THE APP | Sender history queries and unanswered Git calls  
FIND 9 | NOT THE APP | Sender safeguards and their independent regression tests
