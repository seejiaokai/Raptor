Astra — blind review of the exported, picture-free Raptor copy at commit `915e5be79`, branch `claude/walk-pics-to-d-303`.

**Changes needed before approval.** Four findings follow. No files were changed. I did not open the handoff, the excluded briefs, or another reader’s report.

1. **Blocker — the guard permits new picture content to remain in Git history.**  
   **Place:** `raptor-port/scripts/docsize.mjs`, `walkPictures()`, lines 1365–1382; the removal advice in §5 of `walk-scripts.md`; the seventh new self-test.

   Four concrete cases pass:

   - Force-add a picture after the rule, commit it, then remove it with `git rm --cached` and commit again. The guard passes because the picture is absent at the tip. Both commits still carry the picture’s bytes into GitHub. The new self-test explicitly requires this pass.
   - Add a picture while completing a merge. `--no-merges` excludes its introducing commit, so `addedBy` has no entry and the guard passes.
   - Overwrite an already tracked walk picture. Both comparisons select additions only, so the new picture content passes as a modification. Ignore rules do not protect tracked files.
   - Run locally with neither `origin/main` nor `main`. `findBase()` returns `HEAD`; the comparison and history range are empty, so a committed forbidden picture passes.

   These are future failures, not complaints about pictures already stored. The first case directly defeats the talon plan’s purpose: removing a file from the latest version does not remove its bulk from the pushed history.

   **Exact fix:** replace `walkPictures()` with the implementation below. It checks content introduced by commits, retains the exemption for pre-rule commits, and distinguishes an inherited merge picture from one created during the merge. Change the seventh self-test to expect failure.

   Replace the removal advice in §5 with:

   > If the picture is only staged, take it out with `git rm --cached -- <file>`; it stays on disk. If it has been committed, a later removal does not remove it from Git history. Keep the picture on D and prepare a clean replacement branch carrying the permitted changes without those picture-bearing commits. Do not push the rejected history.

2. **Should-fix — an unfinished merge wrongly rejects older pictures.**  
   **Place:** `raptor-port/scripts/docsize.mjs`, line 1370, `staged`.

   Start on a branch carrying the ignore rule and merge an older branch with `--no-commit`. Its legitimate pre-rule pictures appear as staged additions. The guard rejects them without checking their origin. The same pictures pass after the merge is committed.

   This affects bringing older work into a branch, including the multi-squadron case. It is separate from GitHub’s completed merge checkout: the historical origin check correctly permits ordinary pre-rule additions there.

   **Exact fix:** the replacement below checks staged content against both `HEAD` and the pending merge parents, and reads the **staged** ignore file rather than the working copy’s version. Add a self-test that checks an older branch’s pictures before and after completing its merge.

3. **Should-fix — the re-walk instructions still require committing the whole first walk.**  
   **Place:** `raptor-port/docs/walk-scripts.md`, §6, first sentence, lines 301–302.

   A walker following this instruction commits the first run’s pictures before re-walking, directly contradicting the new §5 and D3374. Merely putting the newer instruction earlier leaves two incompatible commands in the same guide.

   **Exact replacement:**

   > **The first walk’s pictures are the defect’s evidence: preserve that run in its own folder on D before the re-walk, and give the re-walk a separate folder on D. Copy and commit only the few deciding pictures beside the evidence sheet, as §5 requires.**

   Leave the following safeguards against overwriting the first run intact.

4. **Should-fix — the documented drawing-check command uses a folder the new rule hides and talon drops.**  
   **Place:** `raptor-port/docs/walk-scripts.md`, §10, “Run it after every change”, lines 467–469; `.gitignore`’s drawing-check exceptions.

   The command writes to:

   ```text
   docs/img/handpass/<date>-drawcheck-<screen>
   ```

   Neither exception matches that folder: they require a complete path component named `drawcheck` or `drawcheck-records`. I checked the actual ignore rules: a picture at the documented destination is ignored; one inside a literal `/drawcheck/` folder is retained.

   Consequently, the command can save the report while silently leaving its comparison pictures out of the commit. Force-adding them fails the new guard, and the talon filter would remove them. This contradicts the promise that the drawing check’s records remain whole.

   **Exact replacement for the command:**

   ```text
   node scripts/drawcheck/check.mjs scripts/drawcheck/specs/<screen>.mjs --dist dist --out docs/img/handpass/<date>-<screen>/drawcheck/<run>
   ```

   Keep the warning that every run needs its own folder. Add a test using this actual documented destination.

The following is the proposed replacement for `walkPictures()`, addressing findings 1 and 2. It uses the existing imports and helpers; it is supplied for the builder, not applied to this copy.

```js
function walkPictures() {
  try {
    const need = (...args) => {
      const out = tryGit(...args)
      if (out === null) throw new Error(`git ${args[0]} failed`)
      return out
    }
    const names = text => text.split('\0').filter(Boolean)
    const literal = p => `:(literal)${p}`
    const treeId = (rev, p) => {
      const entry = need('ls-tree', '-z', rev, '--', literal(p))
      return entry ? entry.slice(0, entry.indexOf('\t')).split(' ')[2] : ''
    }
    const indexId = p => {
      const entry = names(
        need('ls-files', '--stage', '-z', '--', literal(p))
      ).find(row => / 0\t/.test(row))
      return entry ? entry.slice(0, entry.indexOf('\t')).split(' ')[1] : ''
    }
    const ruled = new Map()
    const underRule = rev => {
      if (!ruled.has(rev)) {
        const exists = rev === ':'
          ? indexId('.gitignore')
          : treeId(rev, '.gitignore')
        ruled.set(rev, Boolean(exists) && ignoresWalkPics(
          need('show', rev === ':' ? ':.gitignore' : `${rev}:.gitignore`)
        ))
      }
      return ruled.get(rev)
    }

    const head = need('rev-parse', 'HEAD').trim()
    const mergeFile = need(
      'rev-parse', '--path-format=absolute', '--git-path', 'MERGE_HEAD'
    ).trim()
    const mergeHeads = existsSync(mergeFile)
      ? splitLines(readFileSync(mergeFile, 'utf8')).filter(Boolean)
      : []
    const tips = [head, ...mergeHeads]
    // Without a distinct base, check reachable history rather than HEAD..HEAD.
    const exclude = BASE && BASE !== head ? [`^${BASE}`] : []
    const commits = splitLines(
      need('rev-list', '--full-history', ...tips, ...exclude, '--', WALK_DIR)
    ).filter(Boolean)
    const bad = new Set()

    for (const c of commits) {
      if (!underRule(c)) continue
      const parents = need('show', '-s', '--format=%P', c)
        .trim().split(/\s+/).filter(Boolean)
      const comparison = parents.length ? [parents[0], c] : ['--root', c]
      const changed = names(need(
        'diff-tree', '-r', '--no-commit-id', '--name-only', '-z',
        '--no-renames', '--diff-filter=AMT',
        ...comparison, '--', WALK_DIR
      )).filter(isWalkPic)

      for (const p of changed) {
        const id = treeId(c, p)
        // An unchanged picture inherited from either merge parent is not new.
        if (id && !parents.some(parent => treeId(parent, p) === id)) bad.add(p)
      }
    }

    if (underRule(':')) {
      const staged = names(need(
        'diff', '--cached', '--name-only', '-z',
        '--no-renames', '--diff-filter=AMT', head, '--', WALK_DIR
      )).filter(isWalkPic)
      for (const p of staged) {
        const id = indexId(p)
        if (id && !tips.some(parent => treeId(parent, p) === id)) bad.add(p)
      }
    }

    if (!bad.size) return []
    return [
      `${bad.size} walk picture(s) saved into the project (his D3374): ` +
      [...bad].slice(0, 5).map(p => JSON.stringify(p)).join(', ') +
      '. Keep walk pictures on D and deciding pictures under docs/handpass/kept/. ' +
      'Unstage an uncommitted picture; a committed picture requires a clean ' +
      'replacement branch without the picture-bearing commits.'
    ]
  } catch (e) {
    return [`walk-picture check could not complete: ${e.message}`]
  }
}
```

**Checks and limits:** I ran the original extracted guard in memory against simulated Git responses for the failure cases above. Ordinary post-rule additions, renames into the walk folder, uppercase endings, spaces and Git-quoted non-ASCII names were caught. Ordinary pre-rule additions passed. I also ran real, read-only ignore checks. The proposed replacement still needs repository self-tests, including real merge fixtures. I did not run the existing self-test suite because it creates and deletes files, or claim a live check of pull request 826: this export lacks its history and pictures.

**Answers to the brief’s five questions:**

- **1 — Meaning of the changed passages:** the retention period, deciding-picture destination and deferred sweep work match the rulings. No findings.
- **2 — Contradictions:** findings 3 and 4.
- **3 — Safeguards or bulk:** findings 1 and 4. The no-picture/no-walk rule, phone-tap picture requirement and lean-copy commit guard remain stated.
- **4 — Wrong passes or failures:** findings 1 and 2.
- **5 — Permanent pictures hidden or filtered:** finding 4. The new `docs/handpass/kept/` destination and `docs/mock/` are outside the stated filter.

Rulings: none this session.