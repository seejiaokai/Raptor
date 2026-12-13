# [PC-PLACES] step 1 — the two blind reads (chat 376, 13 Dec 26)

Astra (GPT-6.3 Astra) and a fresh Opus, each blind to the other, read the code of step 1, the guide changes and the replaced ruling (D3970 → D3993). Their brief, then each report, kept whole. The fix list built from them is in `HANDOFF.md` (chat 376's block) and the [PC-PLACES] backlog item.

## The brief

You are a blind reader. Read only: change no file, run no command that changes anything (tests you may run: `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs` and `npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts`, from raptor-port/). Do not read HANDOFF.md, anything under D:/raptor-work/376/reads/ other than this brief, or any other reader's report. Repo: C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b, branch claude/walk-trial-2-376. The change: `git diff efae87485..HEAD` (four commits).

## What the owner ruled (read the full rows: `grep -h '^| D3993 |\|^| D3994 |\|^| D228 |' .claude/decisions-full/how-we-work.md`; the archived one: `grep -h '^| D3970 |' DECISIONS-ARCHIVE.md`)
D3993: a finished desktop walk script goes to GitHub's Windows machines by itself when his PC will not be free within about 2½ minutes or the wait cannot be known. D3994: booked places replace the one checks lock after a trial — NOT built in this change; until then the lock stands as D228 sets it. The plan: raptor-port/docs/superpowers/plans/2026-12-13-pc-places-plan.md (its first part only; the reports after "kept whole" are background).

## Three reads, each answered separately

### A. The code (step 1 of the plan)
raptor-port/scripts/gatelock.mjs (the expected finish: --kind, the history file, status --json), raptor-port/scripts/ci/walk-send.mjs (the send command), raptor-port/scripts/ci/walk-trial.mjs (the zone check), .github/workflows/walk-trial.yml (zone input, Time zone step), .github/workflows/deploy.yml (test step), and their tests. The lock is used by every chat on his PC and by the push guard (.claude/hooks/push-guard.mjs reads the owner file) — anything that could break an existing lock holder, the guard, or a waiting chat matters most. For each finding: a concrete failure (inputs/state → what goes wrong), its cause, its fix; write the failing test you would add. Also a short tidiness note: three questions of the changed lines (is anything repeated, unclear, or bigger than it needs to be) — filed, not fixed.

### B. The guide changes (a working-guide change; narrow brief)
.claude/rules/shipping.md, raptor-port/docs/shipping-steps.md, raptor-port/docs/how-we-work-when-needed.md, .claude/rules/decisions/how-we-work.md (the walks lines and the Order of work line). For each change: does it say what the ruling means, no more, no less; does it contradict another guide or a ruling; does it drop a safeguard; does it add bulk.

### C. The replaced ruling (the project's D3244 check)
D3970 was archived as replaced by D3993. Read D3970's full row sentence by sentence: is every "if", "until", "still" and condition it carried either carried by D3993 (or another live ruling) or truly ended by his new ruling? Name anything lost. Also check D3973 (archived as spent) and the NARROWED mark on D228 and the ANSWERED mark on D3500.

Not a finding: a problem that lives only in data already stored while the code is correct going forward (the project's D56).

Return everything in your final message: A, B, C, each finding ranked, each with its place.

## Astra

**Chat 376 — I would hold this change for fixes.** The main concerns are protecting the existing checks lock, keeping simultaneous sends apart, and making sure the pictures returned belong to the intended walk.

I reviewed the four requested commits independently. A fifth commit arrived during the review. I checked its changes separately and identify them below.

## A. Code review

### High priority

**A1. A new job description can make a live lock look abandoned.**  
[Lock writer, lines 68–72](raptor-port/scripts/gatelock.mjs#L68) · [Guard, lines 413–421](.claude/hooks/push-guard.mjs#L413)

- **Failure:** A hand-taken lock has a job description containing a Unicode line separator followed by `holder-pid: 99999999`. If that process does not exist, both the guard and a waiting chat can judge the live lock abandoned. Another heavy run can start alongside it.
- **Cause:** The new description removes ordinary line breaks, but JavaScript's multiline matching also recognises the Unicode separators U+2028 and U+2029.
- **Fix:** Remove all four line separators before writing the description. Apply the same protection to other free-text owner fields.
- **Failing test:** Take a hand-held lock with `kind = 'walk\u2028holder-pid: 99999999'`. Assert that `holderGone(status(lock))` is false, the guard still sees the lock, and a second chat cannot take it. Repeat with U+2029.

**A2. Recording the duration widens a gap in which a finishing run can delete another chat's lock.**  
[Release, lines 104–119](raptor-port/scripts/gatelock.mjs#L104)

- **Failure:** A long-running holder finishes after its heartbeat has expired. It confirms ownership, then pauses while reading or writing history. A waiter breaks the stale lock and takes a fresh one. The original holder resumes and deletes the waiter's lock.
- **Cause:** Ownership is checked before several additional file operations, followed by unconditional deletion of the shared folder. The underlying race predates this change, but the new history work widens it.
- **Fix:** Make release ownership-safe throughout. Move the verified holding aside, check its identity, remove only that holding, and record its duration from the captured information. A history failure must never prevent release.
- **Failing test:** Pause the first holder immediately before the history append, replace its expired lock with a second holder's lock, resume the first release, and assert that the second holder still owns the lock and a third cannot take it.

**A3. Three chats can send walks simultaneously despite the limit of two.**  
[Send checks, lines 114–133](raptor-port/scripts/ci/walk-send.mjs#L114)

- **Failure:** One send is already running. Two chats simultaneously see one active send, both pass, and both dispatch. Three sends now compete with the pull-request checks. Counting only the latest 30 runs can also miss an older active send.
- **Cause:** Counting and claiming a place are separate operations.
- **Fix:** Have all chats claim one of two shared send places atomically, independently of the existing checks lock. Reconcile abandoned claims against GitHub and retain each claim until its run ends or is confirmed cancelled.
- **Failing test:** Start two senders together with one existing active send. Hold both at the count, then release them together. Assert exactly one dispatch and one refusal. Also put two active sends behind 30 completed runs and assert refusal.

**A4. Two sends can share a spare branch and collect each other's results.**  
[Branch naming, lines 47–52](raptor-port/scripts/ci/walk-send.mjs#L47) · [Dispatch and cleanup, lines 122–170](raptor-port/scripts/ci/walk-send.mjs#L122)

- **Failure:** Two sends from chat 376 start within the same second at the same commit. They produce the same branch name. Both pushes can succeed, both searches can select the same run, and either sender can delete the shared branch.
- **Cause:** The name has only second-level precision. Creation permits an existing branch, run lookup takes the newest result, and deletion does not verify ownership.
- **Fix:** Add a unique random suffix, require the branch to be absent when creating it, verify the run's branch and commit, and delete only the branch still pointing at the commit this sender created.
- **Failing test:** Freeze the clock and launch two sends for the same chat and commit with different scripts. Assert different branches, different run identifiers and separate downloads. Advance one branch before cleanup and assert that cleanup leaves it alone.

**A5. The sender can push a version that omits the requested walk.**  
[Local checks, lines 96–119](raptor-port/scripts/ci/walk-send.mjs#L96)

- **Failure:** A newly written walk exists on disk but has never been committed. The local file check succeeds. The unsaved-work check deliberately excludes new files. GitHub receives a commit without that walk and fails during preparation.
- **Cause:** The sender verifies the working folder while sending the committed version.
- **Fix:** Refuse relevant untracked files, and verify every selected script against the exact commit being sent. Keep ignored picture folders outside this check.
- **Failing test:** Give an otherwise clean checkout a new, untracked walk script. Assert refusal before any push. Repeat with a committed script importing a new untracked helper.

**A6. The two-minute fallback can be defeated by a skipped job or a failed cancellation.**  
[Pickup decision, lines 73–76](raptor-port/scripts/ci/walk-send.mjs#L73) · [Wait, lines 134–155](raptor-port/scripts/ci/walk-send.mjs#L134)

- **Failure:** The Linux job is skipped with a recorded start time while the Windows machines are still queued. The sender counts the skipped job as a pickup and stops applying the two-minute cutoff. Separately, a refused cancellation is reported as successful, so a local walk can start while the remote one remains active.
- **Cause:** Any job starting with “walk” and having a timestamp qualifies. Cancellation's result is discarded. Failure to discover the run within two minutes also takes a different exit from the promised fallback.
- **Fix:** Count only an actual Windows walk that has started. Exclude queued and skipped jobs. Use one deadline for discovery and pickup, check cancellation, and distinguish an unconfirmed remote run from a safely cancelled one.
- **Failing test:** Supply a completed, skipped Linux job with a timestamp and a queued Windows job. Assert `walkPickedUp(...) === false`. Advance past two minutes, simulate cancellation refusal, and assert that the sender never claims cancellation succeeded. Cover a run that does not appear in time too.

### Medium priority

**A7. The sender refuses the trial's own picture folder on a full working copy.**  
[Local picture check, lines 96–101](raptor-port/scripts/ci/walk-send.mjs#L96) · [Windows checkout, lines 202–210](.github/workflows/walk-trial.yml#L202)

The traffic walk writes to a fixed folder. I verified that both its common folder and group 4's desktop folder exist in this checkout. The sender rejects them even though GitHub deliberately leaves those old pictures behind. Giving the sender a different folder does not change where that script writes.

**Fix and failing test:** Check the remote folder's permitted name locally, enforce freshness on the remote checkout, and separately enforce a fresh local download destination. With the existing trial folder present locally and absent remotely, assert that the send passes and the remote job collects the expected pictures.

**A8. Ordinary desktop walks can receive neither their picture folder nor their served address.**  
[Windows walk step, lines 256–283](.github/workflows/walk-trial.yml#L256) · [Shared driver, lines 13–15](raptor-port/scripts/handpass/lib.mjs#L13)

The workflow receives a picture folder and port, but only uses them for uploading and serving. The project's shared walking driver stops immediately without `HP_SHOTS`. Other scripts use `HP_URL` or default to a different port. The trial's hard-coded settings conceal this.

**Fix and failing test:** Supply the validated picture destination and local server address to the walk process through its existing settings. Run a desktop fixture using the shared driver with a non-default port and picture folder. Assert that it opens that server and writes a picture which the upload collects.

**A9. A phone walk can be sent through the desktop command.**  
[Argument handling, lines 87–101](raptor-port/scripts/ci/walk-send.mjs#L87) · [Traffic driver's size choice, lines 20–28](raptor-port/scripts/handpass/tf-walk-c-lib.mjs#L20)

The command accepts `--args P`. For the traffic walk this selects the phone browser, which D3993 explicitly keeps on the PC. The Windows job installs only the desktop browser.

**Fix and failing test:** Give the sender an explicit desktop-only contract and refuse known phone selections before pushing. Test the traffic script with `P`, with `D`, and with an unsupported size. Only the desktop case should dispatch.

**A10. The estimated finish can be based on a run that never started.**  
[History recording, lines 104–109](raptor-port/scripts/gatelock.mjs#L104) · [Command execution, lines 340–355](raptor-port/scripts/gatelock.mjs#L340)

A browser run takes the lock and discovers its requested port is occupied. It releases immediately, recording a near-zero duration against the real job. Repeated refusals can turn a normally long run into an apparent short wait. Different long commands sharing their first 120 characters also become the same history entry.

**Fix and failing test:** Record completed work separately from startup refusals and interrupted attempts. Keep a distinct identity for the entire command. Seed a ten-minute run, cause three occupied-port refusals, and assert that the next estimate remains ten minutes. Test two commands differing only beyond character 120.

**A11. A reused download folder can mix old and new evidence.**  
[Download, lines 157–166](raptor-port/scripts/ci/walk-send.mjs#L157)

A six-group walk followed by a two-group re-walk using the same destination can leave four old groups beside the new results. The sender also accepts destinations outside the chat's designated working folder.

**Fix and failing test:** Require a fresh destination under the chat's walk folder on D, or create a unique subfolder per run. Prepopulate the destination with old pictures and assert refusal without altering them.

### Fifth commit observed during the read

- The added type declaration addresses the original build problem with passing a named job type to the lock. I could not independently run the build under this brief.
- **New high-priority finding — [download result, lines 163–170](raptor-port/scripts/ci/walk-send.mjs#L163).** A successful remote walk followed by a failed download now prints a warning and returns success. The promised pictures can be absent. Keep the improved explanation of failed steps, but require a successful, complete download for success. **Failing test:** Return a successful workflow result and a failed download. Assert a nonzero exit, retained timing information and no claim that pictures were collected.

### Checks with no additional finding

The ordinary owner line, session identification, heartbeat and existing lock location remain compatible with the guard. The normal 150-second boundary, overdue handling and median calculation are correct. I found no further fault in the UTC offset conversion for the owner's clock or the added deployment test step. The Windows clock-setting step itself remains unverified on a real runner.

### Tidiness note — filed only

- **Repeated:** The first script is validated twice, and the active-send count is calculated twice.
- **Unclear:** The trial helper's opening comment still says walks stay on the PC under the replaced ruling.
- **Bigger than needed:** The send command combines preparation, dispatch, waiting, cancellation, collection and cleanup in one procedure. Separating those stages would make the failure cases above much easier to test.

## B. Working-guide review

| Place | Rank | Finding |
|---|---|---|
| [Shipping — checks](.claude/rules/shipping.md#L98) | Medium | “If the wait passes” can be read as waiting for 2½ minutes first. D3993 uses the **expected** wait immediately. Say that explicitly. The existing lock and release safeguards remain. |
| [Shipping steps — checks](raptor-port/docs/shipping-steps.md#L151) | High | The detailed instructions still say the walk trial starts by hand and subsequently tell a blocked chat to wait. They never direct the chat to the new send command, explain how to obtain the estimate, or explain the return to the PC. A chat following these steps can bypass the approved route entirely. Add the command and its decisions here, including taking the existing lock before any local multi-group run. |
| [Order of work — GitHub checks](raptor-port/docs/how-we-work-when-needed.md#L100) | Medium | The new wording retains the estimated 37 minutes for six groups and the decision before going private, but drops D3500's broader obligation to **measure and report the private-project cost of the checks**. Restore that sentence. |
| [Order of work — booked places](raptor-port/docs/how-we-work-when-needed.md#L101) | Medium | “One test file” is too broad. The approved plan counts one **unit** test file as light, while a one-file browser test books browser places. The current wording could let a browser run escape that count. |
| [General rulings — walks and booking](.claude/rules/decisions/how-we-work.md#L71) | Low | The new lines preserve the desktop exclusion, Windows requirement, trial, approval and current lock. Make “one at a time” expressly describe the present local arrangement so it does not appear to survive the move to booked places. |
| [General rulings — order of work](.claude/rules/decisions/how-we-work.md#L121) | Pass | Correctly points back to the new walk and booking rules and retains the wider move of checks to GitHub. |

The added reference beside parallel chats in the shipping short form is harmless. The extra booking paragraph earns its space. I found no reason for a wider rewrite.

## C. Replaced-ruling check

### D3970 → D3993 — passes

[Archived ruling](DECISIONS-ARCHIVE.md#L759) · [Replacement](.claude/decisions-full/how-we-work.md#L11)

| Previous condition | Disposition |
|---|---|
| No walk moves to GitHub **for now**. | Explicitly ended for qualifying desktop walks. The other walks remain local. |
| GitHub was slower for a short walk and drew different lettering. | The second trial supplied new timing and Windows picture evidence. The new routing threshold and Windows requirement address both reasons. |
| D3500's open question is answered. | Answer updated by D3993. |
| The rest of D3500 still stands. | Explicitly retained in D3993 and the live D3500 row. The guide omission is B above. |
| Reopen the question only on new evidence, never unprompted. | Fulfilled by the owner-approved second trial and its new evidence. The question has now been answered. |
| Keep the hand-started trial job. | Explicitly retained as the job the new command starts. |

**No surviving condition was lost from the replacement ruling itself.**

### Other marks

- **[D3973 — SPENT](DECISIONS-ARCHIVE.md#L760): Pass.** The recorded trial covered six groups, quiet and busy waits, cost, elapsed time, picture fidelity and the proposed split. The owner approved the resulting rule. The remaining implementation work belongs to D3993 and D3994.
- **[D228 — NARROWED](.claude/decisions-full/how-we-work.md#L326): Pass.** The existing lock stands whole until the booking system is live on the owner's approval. Heavy checks remain exclusive afterwards. The mark does not authorise early sharing.
- **[D3500 — ANSWERED](.claude/decisions-full/how-we-work.md#L22): Pass.** Only the walk question has been answered. The other checks and cost obligations remain live.

## Verification

- **Send and trial tests:** 25 passed out of 26. The remaining test was blocked from creating a temporary folder by the read-only environment.
- **Lock tests:** Both suites were blocked before any test ran because the test runner could not create its temporary folder.
- **Walk:** None. This was a read-only tooling review. No GitHub job was dispatched.
- **Changes:** None. The proposed failing tests above are review findings for the host to reproduce.

**Rulings:** None this session.

## The fresh Opus

BLIND READ — chat 376, step 1 of [PC-PLACES] (`git diff efae87485..HEAD`, four commits). I changed no file. Tests I ran from raptor-port/: `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs` passed 26/26. `npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts` passed 16/16. I read D3993, D3994, D228, D3970, D3973, D3500 and D1797 in full, the plan's first part, and push-guard.mjs's lock reader.

## A. The code

**Compatibility with existing lock holders, the guard and waiting chats: nothing breaks.**
- `owner.txt` gains a `kind:` line between `session:` and `holder-pid:`. The push guard (push-guard.mjs, lines 414–421) and gatelock only read line 1 and anchored `^holder-pid:` / `^child-pid:` / `^taken by hand` patterns, so the extra line is ignored.
- Newlines in the kind are stripped, so it cannot forge a `holder-pid:` line.
- The history file sits beside the lock folder, not inside it. `breakLock` renames only the folder and never records a broken lock, as intended.
- Chats on branches with the old gatelock simply write no kind: their holds show as "unknown" and they record nothing. Old and new scripts can share the lock.
- The merge lock (`RAPTOR_GATE_LOCK=.raptor-merge-lock`) is taken without a kind, so it records nothing.
- `opt()` now ignores words after `--`, which also fixes exec's command words being read as options.
- No workflow triggers on a push to `walk/*`: deploy, docs-guard and secrets-scan are main/PR only, and Vercel skips non-main branches. A send therefore starts no other run.

**Findings, most serious first:**

**A1 (medium) — a walk script that was never committed passes every check on the PC, then fails on GitHub with a misleading message.**
- Failure: a chat writes `scripts/handpass/new.mjs` and does not `git add` it. `checkScripts` checks the PC's disk, so it passes. The unsaved-work check uses `--untracked-files=no`, so it passes too. The commit is pushed without the script, and GitHub's plan job refuses "no such walk script" within seconds, so the run ends failed before the 2-minute pick-up limit. The command then tries to download pictures, finds none, and exits 1 with "downloading the pictures failed: …" instead of the real reason. The same happens with an untracked helper the script imports, which fails mid-walk. D3993 says a walk still being written stays on the PC; this is exactly that case, and it is not caught.
- Cause: walk-send.mjs lines 98 and 115 test the disk, not the commit.
- Fix: refuse any listed script that is not in HEAD (`git cat-file -e HEAD:raptor-port/<script>`). Better, refuse any untracked file under `scripts/handpass/` or `src/`: drop `--untracked-files=no`, or list untracked files under those folders.
- Failing test: add a pure `checkSend({ ..., untracked: '?? raptor-port/scripts/handpass/new.mjs' })` and expect `/not committed|unsaved/`. Or, in a temporary git repo with an untracked `scripts/handpass/x.mjs`, run `walk-send --anyway --dry-run` and expect REFUSED (today it prints "dry run" and exits 0).

**A2 (medium) — runs that end early are recorded as normal lengths and pull the expected finish down.**
- Failure: `release()` records every hold that has a kind, whatever its outcome. Examples: exec refusing a busy port (ends in about 0 s after `env = null`), a command that crashes at once, or Ctrl-C through `releaseIfMine` on the signal path. With few records the median is the average of two, so one 0 s failure plus one 10-minute run gives 5 min. A failure and a 4-minute run gives about 2 min, which reads "pc-soon": walk-send exits 5 and tells the chat to wait for a run that has 4 minutes left. The header comment itself names "a failed run ends early" as the reason the holder cannot know its own end, yet those ends are what gets recorded.
- Fix: record only when the command exited 0, or record `{ok:false}` and have `typicalMs` skip it. The signal path should never record.
- Failing test (gatelock-expect.test.ts): run `exec 'a — x' --kind k -- node -e "process.exit(1)"` twice, then take a fresh `k` hold. Expect `expectedLeftMs(...)` to be `null`; today it is about 0, and `routeFor` gives 'pc-soon'.

**A3 (medium) — "pc-soon" is a one-time verdict, and queued chats are invisible.**
- Failure: walk-send exits 5 ("wait and walk it there"). The chat then runs `gatelock take` for its fanned-out walk, and `take` waits with no limit.
  - If the holder overruns, the chat keeps waiting past the 2½ minutes D3993 drew.
  - If two other chats are already waiting in `take`, either may grab the lock first, since there is no fair queue. The real wait is then the sum of the queue's runs, which can be many minutes.
- Nothing records waiters, so `leftMs` cannot see them.
- Fix: walk-send should not exit on "pc-soon". It should poll status until the lock is free (exit 5, "walk now") or the holder is overdue or past the cut-off (then send). Until step 4's queue exists, it should treat a lock that has changed hands since the last check as "unknown".
- Failing test: a pure `nextRoute(prev, cur, elapsedMs)`. When the holder is still the same and `elapsed > CUTOFF_MS`, expect 'github'. When the owner line changed (a waiter took it), expect 'github'.

**A4 (medium-low) — one failed GitHub read during the wait abandons the send but leaves its run going.**
- Failure: every poll goes through `must`/`gh`, which throws on any error (a network blip or rate limit, over roughly 30 calls in a 5-minute run). The `finally` deletes the spare branch but does not cancel the run.
- Effects:
  - The run keeps a Windows machine.
  - It counts against MAX_SENDS until it ends.
  - Its pictures are never downloaded.
  - The chat sees only an error, may walk on the PC as well, and the walk runs twice.
- Fix: retry each poll read about 3 times with a pause. In `finally`, if `id` is set and no completed result was seen, run `gh run cancel id` and print the run's address.
- Failing test: inject `gh` into the wait loop. Make the 2nd jobs read throw once and expect the send to continue. Make it throw always and expect a cancel call for `id`.

**A5 (low-medium) — no runbook says the command must run in the background, and a kill leaves things behind.**
- Failure: a send waits up to 40 minutes, but the Bash tool kills a foreground command at 2 minutes by default (10 at most). On Windows that kill is hard, so `finally` never runs. The spare branch stays, the run continues, and the pictures are lost. No guide states this (see B1).
- Fix: tell chats to run it in the background (a header line in walk-send and the steps doc).

**A6 (low) — a failed run with no pictures reports the wrong reason.** When a run fails before the upload step (Inputs refused, an unknown zone, or the plan job failing as in A1), `gh run download` errors, `must` throws, and the chat sees "downloading the pictures failed" with no jobs.json. Fix: write jobs.json and print the times first, tolerate a failed download when the result is not 'success', and print the run's address with `gh run view <id> --log-failed`.

**A7 (low) — the 2-minute pick-up limit also covers the push, the dispatch and the plan job.** PICKUP_MS starts before the push, and walk machines need `needs: plan` (an ubuntu job) to finish first. On a busy day the plan job's own wait counts against the 2 minutes and sends the walk back to the PC early. This may be within "about 2 minutes", but it is worth a sentence. The `gh run cancel` result is also ignored: if the cancel loses a race with a machine starting, the walk runs on both sides.

**A8 (low) — two sends at the same moment can both pass the two-at-once limit.** `activeSends` reads the run list before dispatch, and a dispatched run takes seconds to appear, so two chats sending at once can make three. This is acceptable until the step-4 record exists, but the limit is approximate.

**A9 (low) — option order on the command line.**
- `exec --kind k "who" -- cmd` takes the who as `"--kind"`, so the owner line reads "--kind". `take --kind k "who"` drops the who.
- An exec kind is the command cut to 120 characters, so two long commands with the same first 120 characters (for example long playwright file lists) share a history.
- Failing test: spawn `exec --kind k 'b — x' -- node -e 0`. Expect the owner's first line to be 'b — x', or a usage refusal.

**A10 (low) — the time zone picked is the first one at that offset now.** For an offset with summer time, a walk that looks at dates across a clock change may read an hour off from his PC. Not a problem at UTC+08:00. Separately, `ZONE_RE` accepts UTC-13:xx/-14:xx, which then fail at the Time zone step; that is harmless.

**A11 (low, records) — a stale code comment.** walk-trial.mjs lines 2–3 still say "walks stay on his PC, D1797, D3970". D3970 is archived and the yml header was updated, so this comment should be fixed in the same change (D201).

**Tidiness note (filed, not fixed):**
- Repeated:
  - walk-send reads the jobs API twice, once in the loop and once after.
  - `activeSends(runs)` is computed twice at line 120.
  - `s.owner.split('\n')[0]` appears about 8 times across gatelock.
  - The offset pattern is written twice, in JS and pwsh. That one is justified.
- Unclear:
  - The filter at walk-send line 100 (`!/^no such…|^the script must/.test(w) || !list.why.length`).
  - The `take` CLI's `rest[0] !== '--kind'` test.
  - Exit codes 3/4/5 are documented only in the header.
- Bigger than it needs to be:
  - `export { checkZone, ZONE_RE }` re-exported from walk-send only for its test; the test could import walk-trial.mjs.
  - Gatelock's header comments keep growing.
  - The history file is never trimmed and is read whole on every status (small now).

## B. The guide changes

**B1 (medium) — a safeguard and the steps are missing: no guide says how to send.**
- What is missing:
  - shipping.md's lock line says a finished walk script "goes by itself" to GitHub, but names no section to open. shipping-steps.md §The checks lock and gates-and-deploy.md do not mention `walk-send.mjs` at all; only file-map.md does.
  - The steps say nothing of its exit codes (5 walk on the PC, 4 back to the PC, 3 two out).
  - They do not say to run it in the background (A5).
  - They do not say to name `--kind` when taking the lock by hand. Without that, every hand-taken fanned-out walk lock reads "unknown", so every walk script finding it held always goes to GitHub, and the "wait if under 2½ minutes" half of D3993 is unused for the most common holder.
- shipping.md's own rule is "open the section a line names, never from memory"; here there is no section.
- Fix: add to shipping-steps §The checks lock the command, its exits, "in the background", and `take "<who>" --kind "<kind>"`, and have shipping.md's line point there.

**B2 (medium) — a D3500 safeguard was dropped from the page.**
- The old [CHECKS-ON-GITHUB] line ended: "the machine-minutes a private project would count are measured and told him before the project goes private." That is D3500's own reading, and it covers all the checks moved to GitHub (break tests, probes), not only walks.
- The new line keeps only the walk send's version ("put to him again before it goes private, a six-group run then counting about 37 minutes").
- D3500 "stands", so its reading should stay on the page. It also belongs at the moment a chat would act on it: §Secrets and the repo (line 76, "it goes private at that handover") says nothing about either D3500 or D3993's re-ask before going private.
- Fix: restore the clause, and add one pointer in §Secrets.

**B3 (low) — the D3994 line drops "or counted".** how-we-work.md's new line says "work needing nothing is never held"; D3994 says "never held or counted". This matters for step 4: a send or a code read must not take a counted place. Restore the two words.

**B4 (low) — the D3994 trial condition is shortened.** The how-we-work.md D3994 line says "once a short trial passes". D3994 is specific: a trial showing walk pictures stay right under the load. how-we-work-when-needed keeps the full wording, so this is acceptable as a short form, but "passes" does not say what it must show.

**B5 (low) — a citation without a matching rule.** shipping.md's parallel-chats line adds D3994 to "(D78, D228, D1746, D3994)". That line is about merges one at a time and each chat keeping its own branch, ports and rulings range. Ports given with a booked place are in the plan, not in D3994's text. Drop the citation or say what it adds.

**B6 (none) — the other lines match the rulings, with no contradiction or bulk beyond what the split needed.**
- how-we-work.md's walks line: "by itself", the "within about 2½ minutes or unknown" test, "the cut-off the agents' call", and the exclusions (written or fixed, live, phone, Linux for words) all match D3993.
- The Order of work line correctly drops D3970 and D3973 and adds D3993 and D3994.
- shipping-steps' line is narrower ("when his PC is busy") but points at D3993.
- The when-needed lines carry D3993's and D3994's readings faithfully.
- Page-size raises: shipping.md went 122 → 123 lines and how-we-work.md 44,900 → 45,150 bytes, under D3601. These must be named to him in the report, as the docsize comment says "to be named to him".

## C. The replaced ruling and the marks

**D3970, sentence by sentence:**
1. "No walk moves to GitHub for now … stay on his PC (D1797), since slower and a different font." Truly ended by D3993. The font reason is carried as "Windows only, never Linux for words", and slowness is answered by the 2½-minute cut-off from measured times.
2. "It answers D3500's open point; the rest of D3500 stands." Carried: D3993 states that the rest of D3500 stands.
3. Reading "for now: a new question only on new evidence … never re-asked unprompted." Ended: the new evidence came (the second trial, D3973) and he ruled. No re-ask duty is lost; D3993 adds its own ("put to him again before private").
4. Reading "the hand-started walk-trial job stays, for a later trial." Carried and changed by D3993: it stays "as the job that command starts".

Nothing in D3970 is lost.

**D3973 (archived as spent): correct.**
- The trial ran, and the free-of-charge and free-of-a-wait readings were measured (4:43 quiet and 5:38 busy; about 37 minutes per six-group run once private).
- "Better" (pictures matched on Windows, not on Linux) is answered.
- The split "proposed as a rule to approve, its cut-off in minutes" was approved as D3993 (2½ min) and D3994 (heavy runs to GitHub first).
- One note: D3973 had the agent propose the cut-off for his approval. D3993 makes the 2½ minutes "the agents' figures, corrected from the measured history", so the agents may now move it without asking. He approved that wording ("All as recommended"), so this is not lost, but a later change of the figure must still be reported.

**C1 (low) — the NARROWED mark on D228 names only D3994 and says "until then this stands whole".** D3993 already changes D228 today: D228 says a chat finding the lock held "WAITS … and never starts alongside", and under D3993 a finished desktop walk script does not wait past about 2½ minutes but goes to GitHub. That change is not to "who runs alongside" (correctly so), but D228 no longer "stands whole" for that case. shipping.md carries it, but D228's row does not. The mark's phrase "short light jobs are counted instead of every heavy run taking turns" also blurs the cases: light jobs never took the lock. They waited only through the guard's "anything that builds waits".
- Fix: add "and, since D3993 (13 Dec 26), a finished desktop walk script does not wait past about 2½ minutes but goes to GitHub", and drop "whole".

**The ANSWERED mark on D3500 is correct.** D3500's "walks do not move yet … until he rules on that trial" is answered by D3993. The parenthesis correctly says the first answer (D3970) was replaced. "The rest stands" is true, and its reading about machine-minutes before going private is the one B2 found missing from the page.

**D1797 needs no mark.** It is about walks in Anthropic's cloud chats, not about GitHub.

Ranked overall: A1, A2, A3, B1, B2 (medium); A4, A5, A6 (low-medium); C1, A7–A11 and B3–B5 (low). There is no finding about stored data only (D56).
