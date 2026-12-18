# Fresh Opus — blind re-read of an exported copy of ce0857da6

Read inside `D:/raptor-work/303/copy3` only; changed no file there. Scratch work in `D:/raptor-work/303/r3-opus-scratch/`.

**Self-test:** I ran `node raptor-port/scripts/docsize-selftest.mjs` from the copy's root after checking that it only
builds throwaway repos in the system temp folder. It printed "selftest OK — every scenario behaved as designed" (403 PASS,
exit 0).

**How I checked the fixes:** I rebuilt round 2's check by reverse-applying the docsize hunk from `REREAD-R3-CHANGES.md`
(kept as `r3-opus-scratch/r2/`). I ran the four new self-test cases against it (`harness2.mjs`), then ran my own cases
against round 3 (`harness.mjs`) and against a patched round 3 (`r3fix/`, `harness3.mjs`). For speed I timed 300
walk commits (`time-r2.mjs`, `time-r3.mjs`, `time-r3fix.mjs`).

## Q1 — Does each fix do what its line says, and does its case prove it?

- **Committer-time rule, GitHub's merge run (Fable 1):** works. Against round 2 the case MISSES (gets OK, should fail);
  against round 3 it passes. I also tried the real shape, where the rule reaches `main` through a merge commit and not
  a direct commit (my case A). The `-S … --first-parent -m` read returns the merge's time, so that shape works too.
  The self-test covers only the direct-commit shape. Locally the fix does **not** do what its line says: see finding 2.
- **Bytes the base holds are not new (Fable 4):** works. Against round 2 the "moved" case fails, as it should not;
  against round 3 it passes.
- **Marker line tidied away (Opus 3, Fable 6):** works. Against round 2 the case gets OK; against round 3 it fails with
  "left .gitignore".
- **A .gitignore it cannot read stops the check (Astra):** the code does it (`need` on `ls-tree`/`ls-files` and on
  `show`), but no self-test case covers it. One natural case also gives the wrong advice: see finding 4.
- **The message's cure (copy to D first, `restore --source=HEAD --staged --worktree`):** it is in the message, in §5 and in
  the lean-copy note, and all three agree.
- **The D1444 test:** it now writes to Playwright's own output folder (`raptor-port/test-results/`, which is ignored).
  Correct.

## Q2 — New faults

1. **should-fix — §5 contradicts D3003 for the multi-squadron section chats.** The new line says "Every open branch brings
   `main` in, by a merge … before its next walk". D3003 says a section chat brings the batch in, never `main` directly. A
   section chat that follows §5 breaks the batch's guard rail.
   **Fix:** in `raptor-port/docs/walk-scripts.md` §5, replace "Every open branch brings `main` in, by a merge — never a
   rebase," with "Every open branch brings `main` in by a merge (a multi-squadron section chat brings the batch in once
   the batch has, never `main` directly — D3003) — never a rebase,".

2. **should-fix — the local check (turn-end and before push) still passes a walk made after the rule on a branch that
   never brought `main` in.** Reproduced: my case B gets OK. The cause is that `since` is read only from `BASE`. Locally
   `BASE` is the merge-base with `main`, which on such a branch is the old fork point, without the rule, so `since` is
   Infinity. Only GitHub's run catches the picture, and by then it has been pushed. The commit message's claim ("a commit
   made after the rule reached main is under it on a branch that never brought main in") holds only on GitHub.
   **Fix:** in `walkPictures()`, read the rule's date from the first of `BASE`, `origin/main` and `main` that carries the
   rule:
   ```js
   const ruleRef = [BASE, ...['origin/main', 'main'].map(r => tryGit('rev-parse', '--verify', '--quiet', `${r}^{commit}`)?.trim())].find(r => r && ruledAt(r))
   const since = ruleRef ? Number(splitLines(need('log', '--first-parent', '-m', '--format=%ct', `-S${WALK_RULE}`, ruleRef, '--', '.gitignore')).filter(Boolean).pop() ?? Infinity) : Infinity
   ```
   Add a self-test case: `ciShape`'s branch, checked on `older` with no base given (`base: ''`), expected FAIL. With the
   patch, B fails as it should, and all 14 existing walk-picture cases still pass (`harness3.mjs`).
   Using `need` in place of `tryGit` also closes a smaller gap: a failed `-S` read used to switch the fix off quietly,
   by leaving `since` at Infinity.

3. **should-fix — the turn-end check now takes about twice as long on branches with many walk commits.** `ruledAt` now
   asks git twice for each commit (`ls-tree`, then `show`), where round 2 asked once. Measured with 300 walk commits
   whose `.gitignore` is present: round 2 took 8.4 s, round 3 took 15.5 s. That is about 23 ms more per commit, and the
   multi-squadron batch counts every commit since it forked.
   **Fix:** cache by the `.gitignore` blob id, so `show` runs once per distinct `.gitignore`:
   ```js
   const ruledCache = new Map(), ruledBlob = new Map()
   const ruledAt = rev => {
     if (!ruledCache.has(rev)) {
       const entry = rev === ':' ? need('ls-files', '--stage', '-z', '--', '.gitignore') : need('ls-tree', '-z', rev, '--', '.gitignore')
       if (rev === ':' && / [123]\t/.test(entry)) throw new Error('.gitignore has a merge conflict — settle it, keeping the walk-pictures block whole, then run again')
       const id = entry ? entry.split(/\s+/)[rev === ':' ? 1 : 2] : null
       if (id && !ruledBlob.has(id)) ruledBlob.set(id, ignoresWalkPics(need('cat-file', 'blob', id)))
       ruledCache.set(rev, id ? ruledBlob.get(id) : false)
     }
     return ruledCache.get(rev)
   }
   ```
   Measured with this patch: 8.6 s, back to round 2's speed, and every case still behaves the same. The conflict line
   in it is finding 4.

4. **note — a `.gitignore` merge conflict gives the wrong advice.** While a `.gitignore` conflict is unresolved, the
   staged copy has no stage-0 entry, so `git show :.gitignore` fails. The check then says "could not finish … run
   npm run docsize again", and running it again cannot help. I reproduced the conflict in `r4/`. It is likely to
   happen: the new block sits right after the `dist-*` lines that branches often append to, so an older branch that
   brings `main` in can conflict there.
   **Fix:** the conflict line in finding 3's `ruledAt`. That line is also the missing self-test case for Astra's fix: a
   conflicted `.gitignore` during a merge, expected FAIL, the output naming "merge conflict".

5. **note — committer time fails a walk commit made before the rule but re-made after it** (amend, rebase, cherry-pick,
   squash). Reproduced as my case D: a reworded amend fails. This is a fair price, because author time would let new
   pictures amended into an old commit pass. Only the guide needs to say it.
   **Fix (§5):** replace "never a rebase, which re-makes its walk commits under the rule" with "never a rebase, and no
   amend of a commit carrying walk pictures — either re-makes it under the rule".

No wrong pass found beyond finding 2. Older branches merged on GitHub's run, merges of `main` into an older branch, and
merges of one section into another all pass in the cases I ran.

## Q3 — A new picture matching bytes the base already holds

Harmless. My case E puts a byte-identical copy of an old picture under a new walk's folder, and it passes. git stores
one copy per content, so the project does not grow, which is D3374's aim. The talon switch keeps or drops it with its
path, like any walk picture, and the bytes are kept anyway under the old picture's path until then. A picture from a new
walk always has new bytes, so it is still caught. The match only uses the base's own walk folder; bytes held only on
another branch still count as new, which can only fail, never pass. No findings.

## Findings

1. should-fix — `walk-scripts.md` §5 "every open branch brings main in" contradicts D3003 (a section chat brings the batch in); wording fix given.
2. should-fix — the local check misses a post-rule walk on a branch that never brought `main` in (`since` read only from the old fork point); read it from `origin/main`/`main` too, with `need`; case B.
3. should-fix — the turn-end check about doubles on branches with many walk commits (300 commits: 8.4 s → 15.5 s); cache `ruledAt` by blob id (measured 8.6 s).
4. note — a `.gitignore` merge conflict gives "run again" advice that cannot help; name the conflict (this is also the missing self-test case for Astra's fix).
5. note — committer time fails a pre-rule walk commit that is amended or rebased after the rule; accept it, and add "no amend" to §5.

Q3: No findings.
