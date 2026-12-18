Blind Opus re-read of f5ac617ea — [WALK-PICS-TO-D] round 2

**How I checked.** I built throwaway repos in my scratchpad with the setup from `makeRepo` in `docsize-selftest.mjs`: the real gate plus its four sibling modules. I made two copies of that setup, one with the gate at f5ac617ea and one with the round-1 gate from 915e5be79. I ran the real self-test's walk-picture block against both, then 16 cases of my own. I also timed the check's git calls read-only against the real repo. I changed no project file.

**Proven in throwaway repos:**
- All 12 walk-picture self-test cases pass on the fixed gate.
- On the round-1 gate, four of the five new cases fail, each on its pictures line, which is the right reason:
  - a picture taken out again with `rm --cached` (round 1 passed it)
  - an old picture re-drawn (round 1 passed it)
  - a merge of an older branch, staged and not yet committed (round 1 failed it wrongly)
  - a new picture forced in while making a merge (round 1 passed it)
- The fifth new case ("older branch's pictures brought in by a merge") passes on both gates. It guards against a regression; it does not prove a round-1 fault.
- The `.gitignore` block from f5ac617ea works on a case-sensitive git (`core.ignorecase false`). `S1.PNG`, `x.JpEg`, `v.WEBM` and `m.MP4` are ignored, and so is `drawcheck-e/c.PNG`. `drawcheck/A.PNG` and `drawcheck-records/b.Png` are still saved.
- `git restore -- <file>` does nothing once the file is staged (finding 1).

**Read from the code, not proven:** the stop hook runs the walk-picture check through `--inventory`. GitHub's base is `pull_request.base.sha`, or `event.before` on a push to main.

## Q1 — does each fix do what its commit-message line says?

Yes for every line I could check:
- Every commit since the base is read.
- Changed or retyped content counts (A, M and T in the diff), so a re-drawn old picture is caught.
- A merge counts only what matches none of its parents.
- A staged merge is read against HEAD and MERGE_HEAD, under the staged `.gitignore`.
- Upper-case endings are ignored.
- `lib.mjs` and `trk-lib.mjs` stop at import when `HP_SHOTS` is not set. None of the 674 scripts that import them runs in GitHub's run or the Tracker smoke.
- The guide changes in §5, §6 and §10 are present.

One gap: the `.gitignore` case fix has no self-test. The self-test's rule line is lower-case only, and its `.PNG` case is forced in, so it tests only the gate's own case-insensitive match. It is proven above by hand. No findings beyond that note.

## Q2 — new faults

**Wrong fails: none found.** Each of these passes on the fixed gate (and on round 1):
- Pull request 826's shape: an older branch merges main after the rule, then GitHub merges it into main, measured against the previous main tip.
- GitHub's run on a pull request from an older branch that never merged main.
- The turn-end check on an older branch after it merges main.
- An older branch that re-drew an old picture before the rule, then merged main.
- A newer branch that merges main after main took in 826's pictures.
- An old picture moved out to `docs/handpass/kept/`.
- Old pictures deleted.

Two cases fail, as the guide says they will: a rebase of the older branch, and a squash merge.

**Speed.** On the real repo, against `a289-batch` (93 commits touching the walk folders since main), the new calls add about 2.5 seconds: 27 ms per commit, plus about 70 ms per commit that carries the rule. The whole turn-end check on this branch takes 6.3 seconds. That is well inside the 20-second limit.

**Findings:**

1. **Should-fix — §5's restore advice does nothing in the usual case.** In a full working copy, `git add -A` has already staged the re-drawn picture. `git restore -- <file>` then copies the staged (re-drawn) version back over itself and changes nothing (proven). The check's own message gives the right command. In `walk-scripts.md` §5, replace "put it back with `git restore -- <file>` before committing" with "put it back with `git restore --staged --worktree -- <file>` (staged or not)". The lean-copy note's order (fetch the folder, then restore) is unaffected and may stay.

2. **Should-fix — a stale clause in §6 contradicts §5.** §6 still ends its sentence with "— or the pictures go to the driver's default folder in another checkout". The drivers now have no default and stop. Replace that clause with "— or the shared driver stops at import: it has no default folder since his D3374 (§5)".

3. **Note — the check can be switched off by a tidy-up.** The new bracket line `**/*.[pP][nN][gG]` makes the plain `**/*.png` line look redundant. But the plain line is the gate's only marker. A commit that drops it passes a forced-in picture silently (proven, on both gates). Fix, in `walkPictures()` before the staged block:
   `if (BASE && ignoresWalkPics(readBase('.gitignore')) && !ignoresWalkPics(tryGit('show', ':.gitignore'))) return ['the walk-pictures line `' + WALK_RULE + '` left .gitignore — put it back (his D3374)']`

4. **Note — the "Pushed" remedy has nowhere to point.** The check's message says "Pushed: a new branch from main … — walk-scripts.md §5", but §5 only says "the check's own message says how". Add one sentence to §5: "Pushed: start a new branch from `main`, bring the work across without the commits that carried the picture, and open a new pull request; the old one's copy stays on GitHub until the talon switch."

5. **Note — `file-map.md` is out of date.** It still says the self-test has "(seven cases)"; it now has twelve. Replace with "(twelve cases)".

6. **Note — optional speed-up.** The per-commit `git show <c>:.gitignore` calls could become a single `git cat-file --batch` run over `<c>:.gitignore` for every listed commit. This is not needed at today's sizes.

## Q3 — anything round 1 asked for that is still not done

I was not allowed to open the round-1 reports, so I checked only against the list in the commit message and the backlog item. Every item listed there is present in the code or guides. The one kept as built, "no base: staged only", is unchanged as stated. No findings.

**Severity summary:** no blockers; two should-fix (1, 2); four notes (3–6).