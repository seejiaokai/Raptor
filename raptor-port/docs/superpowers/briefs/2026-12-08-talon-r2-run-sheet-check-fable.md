<!-- Saved by chat 308 from the helper's hand-back, its wording unchanged; every finding was checked by the host and folded into the run sheet and the plan's step 2.2 the same day. -->
# Check of the rehearsal 2 run sheet and Revision 5's three departures (fresh Fable, 8 Dec 26)

**Verdict:** no blocker. Seven should-fix items in the run sheet or plan, all small wording or command changes, best made before part 3 starts. The three departures are each right. Nothing was changed in the project; my probes are in `D:/raptor-work/308/r2-check/`. Backup 1 was only read.

## Findings

### 1. SHOULD-FIX — throwaway clones can push into what they were cloned from (parts 3, 5, 6, 12)
- **Failure:** a clone of `B1` (part 6's `CH/old-main`, part 12's stand-in for `OLD`) has `origin` = backup 1's path. Any `git -C <clone> push` writes into backup 1, which is bare and accepts pushes. A `--mirror` clone of `M` (parts 3, 5) has `origin` = `M` with `mirror = true`, so a bare `git push` there force-overwrites `M`'s references.
- **Cause:** the sheet guards by reading paths; the clone's own remote is not disarmed. The heads compare only happens at part 14.
- **Fix:** add to the ground rules: "Every throwaway clone, straight after it is made: `git -C <clone> remote set-url --push origin DISABLED-no-push`, read back with `git -C <clone> remote -v`." I tried this: the push fails with "does not appear to be a git repository" and the references are untouched. Do not use `remote remove` on a mirror clone.
- Apply the same to part 10's `CH/old-walk`, whose `origin` is the real Raptor project on GitHub.

### 2. SHOULD-FIX — backup 1's own `origin` is the real Raptor project, with `mirror = true`
- **Failure:** `git -C B1 push` with no arguments would mirror-push to GitHub Raptor, forcing and deleting branches. `git -C B1 fetch` would change the backup, which step 0.2 says is "not fetched first".
- **Cause:** `B1/config` holds `url = https://github.com/seejiaokai/Raptor.git`, `mirror = true`. The sheet's rule ("never with `-C B1` and a writing verb") is right but does not name the two commands that matter.
- **Fix:** in the ground rules, after "B1 is only ever read", add: "never `git -C B1 push` or `git -C B1 fetch` in the rehearsal: its `origin` is the Raptor project itself, as a mirror."
- Widen the before/after compare from heads to every reference (`git -C B1 for-each-ref --format="%(objectname)%09%(refname)" | sort`, 1,620 lines today). Run it after parts 6 and 12 as well as at the end.

### 3. SHOULD-FIX — clones of backup 1 by hard links (parts 6, 12)
- **Failure:** a plain local `git clone B1 …` hard-links backup 1's pack files. Contents are safe, but on Windows a hard link shares the file's read-only attribute. When git or a clean-up deletes the clone's pack, it clears that flag on backup 1's file too. That is a write to the backup, however small.
- **Fix:** every clone of `B1` other than the mirror is made with `--no-hardlinks` (a plain copy of about 11 GB, minutes; D has 2.0 TB free). In the sheet, parts 6 and 12: "cloned from `B1` with `--no-hardlinks`".
- Part 3's `git clone --mirror M CH/fixture-*.git` with hard links is safe as written. `M` is itself a throwaway, objects are never changed in place, and the filter's repack in `M` only unlinks `M`'s own names.

### 4. SHOULD-FIX — plan step 2.2's delete line names no repository
- **Failure:** `git for-each-ref --format="delete %(refname)" refs/pull refs/heads/gh-pages | git update-ref --stdin` has no `-C` on either side. Run "exactly as written" from a helper shell, it acts on whatever folder the shell is in (the main folder's `raptor-port`). Today that would be a no-op, since the main folder has no local `gh-pages` or `refs/pull`. But it is the one history-changing line in the plan with no path, and the pipe hides the first command's exit code. Step 2.2's check line has no `-C` either.
- **Fix (plan 2.2, and the sheet's part 4):** `git -C <mirror> for-each-ref --format="delete %(refname)" refs/pull refs/heads/gh-pages > R/final/delete-refs.txt`, read the file, then `git -C <mirror> update-ref --stdin < R/final/delete-refs.txt`. Check with `git -C <mirror> for-each-ref --format="%(refname)" | grep -v "^refs/heads/"`.

### 5. SHOULD-FIX — two of step 0.2's proofs are missing from the sheet
- **The filter's own guard** (0.2's bullet and the table's row): no part runs it. Add to part 4, before the filter: "the guard tried on three made-up scratch repositories — a non-bare one under `CH`, a bare one named `CH/guard-backup-x.git`, and a bare one outside `D:/raptor-work/` (the scratchpad on C, the one thing this rehearsal makes outside `CH` and `K`; a tiny made-up repository, not a copy of `M`) — each refused with 'nothing was run', its references the same before and after." Also correct the sentence "leave nothing outside `CH` and `K`".
- **The verifier's three live-list negatives** (one branch too many, one missing, no list). Part 5 says "its four negative tests"; the plan has seven. Change to "its seven negative tests (0.2's four, and the three wrong live-branch lists)".
- Smaller: part 5 should name the check that the 614 `e:extra` lines of `keep-main.tsv` are among V5's checked lines.

### 6. SHOULD-FIX — part 9: the push of `main` cannot be the agent's, and he is not asked for it
- **Failure:** the push guard refuses any push naming `main`, whatever the remote (I read `push-guard.mjs`: the target name alone decides). The mirror's `HEAD` is also `main`. So the agent's `git -C M push <remote> main` to `talon-rehearsal` is refused, and the rehearsal stops mid-part waiting for him.
- **Cause:** the plan's 4.3 makes that push his pasted line. The sheet's "His word" column and its "Before part 9" message mention only making and deleting the project.
- **Fix:** the message before part 9 also says he will paste one line in the Terminal, as step 4.3 words it, with the practice project's remote. It gives what he sees when it worked, how long it takes, and that he must be at the PC then. Part 9's row: "`main` — his pasted line, as 4.3".
- **Also add to part 9's Fable check:**
  - Before the first push, `gh api repos/seejiaokai/talon-rehearsal -q .private` reads `true` and Actions reads off.
  - `git -C M remote -v` shows only the practice project. The filter removes `origin`, so nothing else should be there.
  - Part 8 has passed.
  - The remote is named `rehearsal`, not `talon`, so no day line can be pasted by mistake.
- **Note:** a free private project has no push protection, so the `GH013` branch of 4.3 is not rehearsed. Say so in the table.

### 7. SHOULD-FIX — part 6's bar is not sufficient
One known page with two pictures proves one press. Add to the check of the script:
- **Handlers:** a handler attached by `addEventListener` is invisible in the page's markup. The script must record handlers (an init script wrapping `addEventListener`, or the browser's own listener query), not only `[onclick]`. Where a handler sits on a container, it presses each child.
- **Counts:** it prints, per page, controls found and pressed, old and new. Unequal counts, or a page with a control in the old and zero presses, is a failure.
- **Two planted failures, in the new checkout's working files only (never git):** one kept picture that shows as the page opens is renamed, and one that shows only after a press (the Desktop state of `2026-10-17-allavail-common`). The script must fail on both, then pass when they are put back.
- **Known pages:** the four pages of `pages-building-names-main.tsv` must each show more than one state.
- **Said in the table as not covered:** pictures drawn by CSS `background-image`, `<video>` and `<source>`, and states reached only by two presses in a row. V5 covers the first two by id for whatever the keep list found.
- **Time:** 231 pages × two checkouts × a fresh profile per press is thousands of page loads; "1–3 h to run" is optimistic. Time 10 pages first, use a fresh browser context per press (not a new browser), and run several at once.

### Notes
- **Part 13:** say the stand-in folders are made-up `git init` repositories, never clones of `M` or `B1`. Then no `worktree` line can reach a real store.
- **Step 3.4's loop:** take the file names from `ls R/final/keep-*.tsv` (1 + 110 files; a branch's `/` is written `_`). Fail on a missing or empty file on either side; `cut` of a missing file gives nothing, and two nothings compare equal.
- **The filter's guard:** it accepts any bare non-backup folder under `D:/raptor-work/`, including `rehearsal-talon.git`, a fixture, and the day's `restore-test.git`. All are throwaways, so harmless. It checks only the remote named `origin` for GitHub.
- **Decode fallback:** a run such as `%E2%9C%95%FF` (a good character beside a bad code) decodes nothing, because the fallback goes one code at a time. No such link exists on backup 1.
- **Time estimates:** parts 1–5 and 7 are plausible (the keep-list run is about 4 minutes for 111 branches, the verifier about 2). Part 6 needs another 15–20 minutes for the old `main` checkout of 100,000 pictures.

## Departures — each right
1. **Form 4 (`walks`).** A superset of Revision 4 by construction and by measurement.
   - Every folder Revision 4 counted as named holds a picture, so its top folder is in `tops`, and `walks.add` runs before every return.
   - From the saved lists: Revision 4 not in Revision 5 is 0 on `main` and 0 across all branches; the reader's fix not in Revision 5 is 0 and 0. Totals are 8,485 and 10,423.
   - It is stable on the new history: a kept picture's walk folder still exists there, so it is still in `tops`.
   - Accidental keeps are bounded: a walk counts only if the file names something in it, and the only top folder not named by date on `main` is `drawcheck`, kept anyway. The 37 extra are same-named copies in sister folders (20 in `traffic-dot`), which leans safe.
2. **The guard.** Right, and needed: backup 1 would have passed the reader's version. Tried with the filter not started:
   - **Accepted:** made-up `…/308/rehearsal2.git` and `…/308/talon.git` with `origin` set to backup 1's path; a backslash path with a trailing slash; a fixture mirror.
   - **Refused:** backup 1 (by name, and its `origin` is GitHub); the main folder and its `.git`; this chat's working copy; a non-bare clone and its `.git`; a folder inside a bare repository; https and ssh GitHub origins; a name containing `Backup`; `D:/raptor-work` itself; a missing folder.
   - With `GIT_DIR` set in the shell it refuses.
   - It will not refuse the day's mirror unless the chat's folder name contains "backup".
3. **The decode.** Right. A whole run is decoded together, and the fallback is never worse than Revision 4's one-at-a-time. The `#` handling keeps both readings.

## Checked and sound
- Appendix B in the plan is byte-identical to `308/talon-r5-fable/talon-filter.py`.
- The sheet's command forms match Revision 5: the filter's second argument, the verifier's fifth, 3.4 by id and path (columns 1 and 2 of the keep files are id and path), and the live list by 1.2's line with an empty stale file.
- The order works: fixtures on the unfiltered mirror before part 4; negatives on copies after it; the commit map before parts 8 and 12; the scan (8) before the push (9).
- `D:/raptor-work` is not inside any repository, so a mistyped `-C` under `CH` fails instead of landing elsewhere.
- Astra's proof page folder exists.
- I did not re-run appendix A on backup 1. The host's run and the saved lists were compared instead.
