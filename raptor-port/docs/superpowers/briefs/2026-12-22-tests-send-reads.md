# The chosen-tests send ([TESTS-SEND]) — its first two code reads, 22 Dec 26, each blind to the other, whole

Read at d10d04aa0f. Not live. The brief they had is at the end.

## Astra (GPT-6.3 Astra, high)

> BRIEF START - chosen tests send, code read, medium risk

**This review used the exported copy, without the pictures, handoff notes, backlog or other full project documents.** The Codex guide, full ruling records and bug-check checklist were also absent. I used the supplied brief and the available rules.

## Verdict — hold this change

The design needs correction in three places before I would trust it.

- A send does not establish that it owns the branch and run it later deletes or cancels.
- A passing result can come from another send or from tests nobody asked to run.
- The snapshot can publish work beyond the current files and can test an older version of a file on disk.

The separate Git index is a sound starting point. The problems are in how the sender chooses what to publish, identifies its work and accepts the result.

**Checks run:** All **27 supplied tests passed**. I ran another 43 focused checks in a temporary folder. Forty-one exposed differences from the requested safeguards or from the additional protections I tested. These overlap and are grouped into the findings below.

[Additional failing tests](C:/Users/User/AppData/Local/Temp/send-review-5dee5ec2ec5b4b3996f2710921a54770/review.mjs) · [Test fixtures](C:/Users/User/AppData/Local/Temp/send-review-5dee5ec2ec5b4b3996f2710921a54770/fixtures.mjs)

These are temporary review evidence. No project file was changed.

## Ranked findings

### 1. Critical — a refused push can delete somebody else's branch

**Ran with simulated Git replies.** `tests-send.mjs`, `main`, lines 121–123 and 153–158.

The sender marks the branch as pushed **before** Git responds. Its cleanup then deletes the branch without checking which commit it currently holds.

I reproduced three cases.

- Git refuses creation because the branch already exists. The sender attempts to delete it anyway.
- Git reports that the same commit is already there. The sender accepts that as a new branch and proceeds.
- Another writer changes the branch during the run. Cleanup has no condition preventing deletion of the replacement.

The random suffix reduces the chance of a collision. It does not establish ownership. This also undermines D151 if the branch belongs to another job with running checks.

**Smallest fix:** Require Git's explicit new-branch response. Reconcile an uncertain reply separately. Delete only with a lease requiring the exact sent commit. Refuse to delete when ownership cannot be proved. The older walk sender already demonstrates the creation and deletion checks.

**Failing tests run:** `rejected create must not delete`, `already there must not adopt`, `cleanup must require the exact commit`.

### 2. Critical — it can accept or cancel another chat's run

**Ran with real temporary Git repositories and simulated GitHub replies.** `tests-send.mjs`, `snapshot` and `main`, lines 68 and 133–154.

Two identical snapshots created in the same second can have the same commit. I confirmed that with fixed Git dates. Their branch names are different because the random suffix is outside the commit.

The sender searches every workflow by commit and takes the first result. It does not check the branch, workflow or triggering event.

When I returned another branch's matching run first, the sender accepted its passing report. When that run remained queued, the sender attempted to cancel it.

**Smallest fix:** Give every send a unique identifier inside its form. Match the exact branch, commit, chosen-tests workflow and push event before using a run. Accept one unambiguous match only. Apply that ownership check before cancellation too.

**Failing tests run:** Both `reject other branch on same commit` cases.

### 3. Critical — reports can be borrowed, and the checkout can be changed

**Ran.** `tests-send.mjs`, `main`, lines 90–91 and 143–149.

I started two simulated sends with the same initially empty output folder. One returned reports and the other returned none. **Both exited 0.**

The folder is checked before the wait and read much later. Every JSON file underneath it counts. There is no exclusive reservation.

I also supplied an output folder inside a real temporary checkout. The sender created files there, violating the requirement that the checkout remain untouched.

A separate test made the download return an error after writing reports. The sender still returned 0.

**Smallest fix:** Always download into a unique, exclusively created temporary directory outside the checkout and its Git directories. Validate the expected reports there. Refuse unsafe output destinations and reserve any requested destination before sending. A failed or incomplete download cannot establish a pass.

**Failing tests run:** `cannot borrow a report from another send`, `no checkout output`, `failed download cannot yield pass`.

### 4. Critical — the result checker accepts incomplete or unrelated evidence

**Ran.** `tests-form.mjs`, `judge`, lines 52–72. Also `vitestArgs`, lines 43–47.

I obtained a pass with each of these report contents.

- One requested file passed. The other had only a filename, with no status or assertions.
- A different file ending in the requested relative path appeared instead.
- Every requested test was skipped. An unrequested `.test.tsx` twin supplied the only pass.
- The report's overall result said failure and reported a failed test, while the surviving assertion list showed passes.
- An assertion was still queued.

An unrequested file's failure can likewise give exit 1. A malformed second record can throw away an already observed real failure and give exit 4.

I checked the locally cached source of the project's pinned Vitest 4.1.10. It uses case-insensitive partial filename matching. Consequently, the extra-file case can arise through the ordinary test command.

**Smallest fix:** Restrict the selected test specifications to the exact requested paths before distributing them. Validate report structure, exact paths, terminal statuses, uniqueness and totals. Count only requested tests. Require complete evidence for a pass and preserve any established requested failure.

**Failing tests run:** `missing fields`, `suffix alias`, both `unasked tsx` cases, `contradictory summary`, `unknown status`, `duplicate report`, `failure survives a broken second record`.

### 5. High — exits 0 and 1 have meanings the guide does not permit

**Ran.** `tests-form.mjs`, `judge`, lines 68–72. `tests-send.mjs`, `main`, line 119. `tests-send.test.mjs`, lines 83–90 and 218–220.

| Situation | Actual | Required |
|---|---:|---:|
| Every assertion passed, then the job failed outside a test | 1 | 4 |
| Every assertion passed, then the job was cancelled | 1 | 4 |
| No test ran | 1 | 4, or 2 for a proven bad filter |
| Dry run, no tests executed | 0 | A separate outcome that cannot mean passed |

The supplied tests explicitly require some of these incorrect outcomes. Their passing is therefore misleading.

**Smallest fix:** Reserve 1 for a demonstrated test or test-file failure. Return 4 when no trustworthy result exists. Separate the dry-run outcome from a test pass. Correct the conflicting tests against the brief's exit-code contract.

**Failing tests run:** `cancelled after test`, `post-test failure`, `no assertion ran`, `dry run is not pass`.

### 6. High — the public snapshot includes unpublished history and personal metadata

**Ran with a real temporary repository and fictitious identity.** `tests-send.mjs`, `snapshot`, lines 56–68, and `sendBranch`, lines 36–38.

I committed a draft containing a fictitious person's name, removed the draft from the current work and built the snapshot. The draft remained reachable through the snapshot's parent.

The snapshot also inherited the configured author's and committer's name and email. The chat argument can contain a person's or place's name, which becomes part of the public branch name. The test-name filter is stored in the public form.

The guide's warning about private material in current files does not cover these routes. Deleting the spare branch afterwards does not undo publication.

**Smallest fix:** Build the snapshot against a known already-public parent, or as a standalone commit. Use a neutral author and committer. Restrict the chat identifier to the approved numbering format. Cover the public form, metadata, history and test output in the privacy warning and preflight.

**Failing tests run:** `no local identity in public commit`, `check previous unpushed revisions too`.

### 7. High — the snapshot can silently test older work

**Ran with real Git.** `tests-send.mjs`, `snapshot`, lines 56–65.

I reproduced all three cases.

| State on the PC | Snapshot |
|---|---|
| A file excluded by sparse checkout was recreated with edited contents | Old committed contents |
| A tracked file marked `assume-unchanged` was edited | Old committed contents |
| Windows case-only rename | Old spelling retained |

The copied index inherits Git's instructions to skip checking certain files. Ordinary `git add -u` does not reliably replace those entries with the contents now on disk.

An intentionally absent sparse file should retain its committed contents. An edited file that has reappeared needs different handling.

**Smallest fix:** Inspect skipped and assumed-unchanged entries in the temporary index. Capture those actually present on disk, preserve genuinely omitted sparse entries, and refuse ambiguous case changes before sending.

**Failing tests run:** `sparse reappearance`, `assume unchanged`, `case only rename`.

### 8. High — omitted work is not fully named

**Ran with real Git.** `tests-send.mjs`, `snapshot`, lines 58–60 and 116.

I added a new support file directly under `raptor-port/`, another outside that folder, a new CSV fixture under `src/` and an ignored local file. Only the CSV appeared in the omission list.

An unstaged move from tracked source to a new location outside the two scanned folders can therefore send the deletion without the replacement and without warning.

The sender also replaces any existing `.tests-send.json` in the snapshot without warning.

**Smallest fix:** Inventory non-ignored new files across the checkout. Apply the inclusion rules afterwards and name every omission. State separately that ignored files are excluded. Refuse a collision with the sender's own form.

**Failing test run:** `name missing new support`. The additional rename and omission probe is in [the Git snapshot checks](C:/Users/User/AppData/Local/Temp/send-review-5dee5ec2ec5b4b3996f2710921a54770/gitpaths.mjs).

### 9. High — three sends is not an enforced limit

**Ran with simulated concurrent sends.** `tests-send.mjs`, `main`, lines 111–123.

With two sends already queued, two more checked the count together. Both pushed. That permits four sends and potentially sixteen test machines competing with the merge checks.

The count also examines only the latest 100 repository runs and counts by branch prefix across workflows. An older active send can disappear from that list. An unrelated run can count against it.

**Smallest fix:** Reserve each send atomically across the PC's chats. Count unresolved reservations as well as active chosen-test runs. Query the relevant workflow and cover all active pages. Keep the reservation through uncertain replies and recover it after an interruption. The older walk sender already has much of this arrangement.

**Failing test run:** `count pending sends together`.

### 10. High — a lost reply or killed sender leaves unaccounted work

**Ran with simulated GitHub replies and an abrupt local process exit.** `tests-send.mjs`, `main`, lines 121–158.

- A lost push reply returns 4 without searching for the run. The remote run may already exist.
- A process stopped immediately after the simulated push left no recovery record.
- A successful cancellation request was reported as stopped without confirming completion.
- An API reply arriving after the four-minute deadline could still produce a pass. The deadline is checked before sleeping and making requests, with individual requests allowed three minutes and several retries.

A chat can consequently start the same tests on the PC while GitHub is still running them.

**Smallest fix:** Write a durable pending record outside the checkout before pushing. Recover it by exact ownership on the next invocation. Bound each read and retry by the remaining deadline. Confirm cancellation or clearly report that the run may still be active.

**Failing tests run:** `lost push reply needs reconciliation`, `lost send after abrupt exit`, `cancel accepted is not yet stopped`, `no pickup after deadline`.

### 11. High — malformed commands can actually publish work

**Ran with simulated sends.** `tests-send.mjs`, `main`, lines 78–91 and 162–163.

A mistyped `--dryrun` sent the work. An extra unquoted filename and a second `--files` argument silently lost requested files. A trailing `--name` ran without the intended filter. A missing list file and an output path that was already a regular file returned 4 instead of 2.

The parser searches for the first occurrence of each option and ignores everything else. It can also interpret an option as another option's value.

Vitest treats the name as a regular expression. The sender accepts malformed expressions such as `[` and only discovers the problem remotely.

**Smallest fix:** Parse the complete argument list once. Reject unknown, repeated, missing and stray arguments. Validate the list, output destination and name pattern before any remote operation. Return 2 consistently.

**Failing tests run:** All seven `reject` command cases in the additional suite. I also ran the regular-file output case.

### 12. Medium — old branches and local advice bypass necessary checks

**Ran.** `tests-send.mjs`, `snapshot` and `main`, lines 65–67 and 93–99.

An old workflow containing only a manual trigger passed the snapshot check because the file existed. It could never start from this sender's push.

A nonexistent single test returned 5 before its existence was checked. A malformed PC-status reply containing `{}` was treated as free. The short-set advice also prints the direct Vitest command without the prescribed heavy-check launcher or the requested name filter.

**Smallest fix:** Validate the chosen workflow's compatible trigger and form support. Check exact requested filenames before local routing. Require an explicit free status. Print the appropriate protected local command, preserving the filter.

**Failing tests run:** `old workflow`, `proper file before local advice`, `malformed status must not read free`.

## Refusal and exit audit

| Route | Observed result |
|---|---|
| Missing chat or empty file list | 2, works |
| Outside `src/`, traversal, absolute paths, unsupported extensions, spaces or unsupported characters in requested names | 2, works |
| Duplicate filenames | Form refuses them. PC silently deduplicates first |
| Empty, multiline or overlong supplied name | Refused correctly |
| Missing name value or malformed pattern | Broken, finding 11 |
| Zero, fractional, excessive or more machines than files | Remote form refuses correctly |
| Invalid share number or denominator | Refused correctly |
| Nonempty output folder | 2, works |
| Output path is a file, inside checkout or shared concurrently | Broken, findings 3 and 11 |
| One file | 5 by default. `--anyway` overrides it |
| Short set, free PC | 5. The advice needs correction |
| Busy PC or unknown file duration | Sends as intended |
| Three visible active sends | 3, works for that single observation |
| Missing workflow or mismatched filename case | 2 on the send path |
| Existing incompatible workflow | Accepted incorrectly |
| Initial run-list failure or invalid JSON | 4, works |
| Snapshot command failure | 4. Temporary index cleaned on ordinary exception |
| Push refusal | 4, unsafe deletion attempted |
| No run appears | 4 after the wait. No known run to cancel |
| Known run never picks up work | 4, cancellation attempted |
| Picked-up job exceeds thirty minutes | 4, cancellation attempted |
| Intermittent API failure | Recovers through retries |
| Empty download or syntactically cut JSON alone | 4, works |
| Genuine failed assertion or file-load failure | 1, works on a valid report |
| Genuine failure alongside a missing file | 1, works on otherwise valid reports |
| Complete requested passing reports | 0, subject to the ownership and validation defects above |
| Cleanup failure | Original result retained, warning printed. Manual deletion advice lacks an ownership check |

## What remains on the PC and GitHub

**Verified with real temporary Git repositories**

- Ordinary staged changes followed by further edits carried the latest disk contents.
- Ordinary tracked deletions and staged renames worked.
- New supported code with spaces, brackets, a leading dash or Unicode in its filename was captured literally.
- A clean merge in progress retained its merge state and included the merged contents.
- An unresolved merge retained all three conflict entries in the real index. The snapshot nevertheless accepted the conflict-marker contents as an ordinary file. I would refuse that state explicitly, because the resulting test failure can describe unfinished conflict resolution.
- The real index, current commit, branch list and stash remained unchanged in these snapshot tests.
- A refused snapshot increased the temporary repository's loose Git objects from 13 to 19. A split-index repository acquired another shared index file. A process stopped during snapshot creation left its temporary index directory behind.

The last point matters if “never change” includes Git's internal storage. A separate index protects the current staging state, while `hash-object`, `write-tree` and `commit-tree` still write into the checkout's Git storage. An isolated temporary object store would avoid that residue.

**Read and simulated for GitHub**

Ordinary sends target a fresh `tests/…` branch. I found no ordinary route explicitly pushing to `main` or the job branch. The chosen workflow has read-only contents permission and disables persisted checkout credentials. The pull request's mandatory checks remain separate.

Cleanup, ownership and crash recovery remain unsafe for the reasons above.

## Working-guide review

The new wording in `shipping-steps.md`, lines 180–189, needs revision alongside the code.

| Guide statement | Assessment |
|---|---|
| Heavy checks go to GitHub first. Full checks still run with the pull request. | Correct. Preserves D3994 and D3500. |
| Several files can be sent in the background from the project folder. | Correct invocation. Explain that short sets may be returned to the PC. |
| It sends the checkout as it stands, including unsaved work. | Overstates coverage. Only changes already written to disk can be captured. Some new and sparse files are missed. |
| It uses a spare public branch and does not touch the checkout. | Public branch is correct. The absolute checkout guarantee is false. |
| Nothing private may sit in tracked files or new code under the two folders. | Necessary but incomplete. Include unpublished history, identity, form contents and public output. |
| `--name` runs only the tests so named. | Misleading. Vitest matches a regular expression against full test names. |
| Before-and-after proof is two sends. | Reasonable once each result is bound to its own snapshot. |
| Exit 0 means all passed. Exit 1 means a test failed, each named. | False today. Findings 2–5. |
| Exit 2 means wrong command. Exit 3 means three sends are out. | Incomplete. Findings 9 and 11. |
| Exit 4 means no result, use the PC. Exit 5 means small enough for the PC. | Intended meanings are sound. The current routing and recovery need correction. |
| Windows-specific tests stay on the PC. | Correct operating instruction. The sender does not detect these automatically. |
| A send never replaces the pull request's own run. | Correct and important. |
| Use the protected launcher for a necessary local heavy run. | Correct. Keep this safeguard and make the sender's printed instructions agree. |

The existing lock, stale-lock and browser-booking instructions remain present. I could not compare the exact previous wording because the export contains one revision.

The two file-map rows overstate report completeness, exclusive branch ownership and snapshot fidelity. The new deployment step runs the requested test file correctly. The PC reminder goes to stderr as intended. Neither small code change weakens the merge checks.

**Tidiness:** Reuse the older sender's proven ownership, reservation and recovery machinery. Keep report validation separate from the command's transport and cleanup decisions.

**Status:** Changes required. I would return this to the builder for redesign of ownership, result isolation and snapshot publication before another review.

**Rulings:** None this session. No existing test was changed or weakened during this review. The guard's live trial count was unavailable in the export.

**Walk:** None. This is command-line tooling with no application screen change.

**Not checked:** No live GitHub push, cancellation, download, branch deletion, account-capacity test or pull-request run was performed, as required. GitHub responses were simulated. I read the pinned Vitest implementation but did not execute the full application suite. I could not check the omitted handoff, backlog, full rulings, historical guide wording or guard history. The supplied checkout remained clean.

> BRIEF END
## A fresh Opus 5.6 (high)

CODE READ: chosen-tests send ([TESTS-SEND]), HEAD d10d04aa0f. Main job: security, lost work, rulings, tests, guide words.

**VERDICT**
- The basic design is sound: a commit built in a separate index, a spare branch started by its own push, and a read-only job.
- I found no path that changes the chat's checkout, index, branch or stash, and none where the code as written touches another chat's branch or run.
- It should not ship as it stands. Three groups need fixing:
  - Two ways it publishes more than it says (1, 2).
  - Several ways exit 1, exit 5 or exit 0 misleads the chat acting on it (3, 4, 6, 7, 9).
  - A pickup limit that has already failed on two real sends (5).
- One design part is wrong: the separate `plan` machine makes every send queue twice inside one 4-minute limit.

[RAN] means I reproduced it in a temp copy of the four files (P-numbers are my probes). [READ] means from the code only.

### Findings, ranked

**1. HIGH, privacy. Every unpushed local commit is published, not just "the checkout as it stands". [RAN, P1]**
- **State:** a chat commits private text, takes it out in a later commit, has pushed neither, then sends.
- **What goes wrong:** the snapshot's parent is `HEAD`, so the push carries the whole unpushed history. The private blob was readable on my test remote. The guide only warns about tracked and new files, so a chat that checks its files would think it was safe.
- **Where:** `snapshot()` in tests-send.mjs, `commit-tree tree -p HEAD`.
- **Fix:** use a parent that is already public: `git merge-base HEAD refs/remotes/origin/main`. I tried this one-line change and P1 passes. The existing test asserting parent = HEAD must change with it.
- **Test:** commit `notes.txt` = PRIVATE, `git rm` and commit, `snapshot`, push to a bare remote, then assert `git cat-file -p <blob>` there does not return it.

**2. HIGH, privacy. New files are sent without being named, and "code file" includes data files. [RAN, P3]**
- **State:** an untracked `scripts/tenant-dump.json`, or any new file staged anywhere (a root `private.txt` after `git add`).
- **What goes wrong:** both were sent, `left` was `[]`, and `snapshot()` returns nothing about what it added. The `CODE` pattern includes `.json`, `.html` and `.css`. The guide says "a new code file", and nobody reads a JSON dump as code. This repo does handle private tenant ids.
- **No scan catches it:** `secrets-scan.yml` runs only on pull requests and `main`, so only GitHub's own push protection looks at a `tests/` branch.
- **Fix:** print every new path relative to `origin/main` before the push. Send `.json` and `.html` only when named with an option, otherwise list them as left out. Say so in the guide.
- **Test:** P3.

**3. HIGH, false proof. A `--name` that matches nothing exits 1, which the guide defines as "a test failed, each named". [RAN, P7 and real vitest 4.1.10]**
- **State:** `--name "Undo (again)"`. Vitest reads the name as a pattern, not text, so brackets do not match themselves. The real run skipped everything and exited 0, and `judge` on that real report returned code 1, "No test ran".
- **What goes wrong:** the guide recommends two sends as a before-and-after proof. The "before" send exits 1 and looks like "fails before the fix" when nothing ran. By a rough grep, about 3,000 of 16,500 test titles contain such characters.
- **Related:** an unclosed bracket crashes vitest with no report, so the send says "use the PC" (exit 4) for what is a wrong command.
- **Where:** `vitestArgs()` and `judge()` in tests-form.mjs.
- **Fix:** escape the name in `vitestArgs`: `form.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`. The escaped form matched in my run. Return 2, not 1, when nothing ran.
- **Same root:** "every test passed, but the run ended in an error" also returns 1 with no test named. If a step other than Test failed, that is a machine fault read as a failed test. Return 1 only if the Test step failed, else 4.

**4. HIGH, guide and timing. Edits made just after starting the send get into it. [Delay measured on the two real sends; the consequence is READ]**
- **State:** the command runs in the background and the chat carries on. The branch name is stamped at the start and the commit when the snapshot is made. Both real sends show an 11-second gap (14:44:52 to 14:45:03, and 14:45:20 to 14:45:31 UTC).
- **What goes wrong:** in a before-and-after proof, a chat starts "before", then restores the fix within 11 seconds. The "before" send carries the fix, or half of it.
- **Cause:** `main()` asks the PC lock and GitHub's run list before it takes the snapshot.
- **Fix:** take the snapshot first and print "Snapshot taken, you may edit now". Add to the guide: "change nothing until it says so."
- **Test:** in `world()`, record the order and assert the snapshot comes before `gh run list`.

**5. HIGH, design. "No machine within 4 minutes" counts two queues, and both real sends failed on it. [Seen live, and RAN as P8]**
- **Evidence:** I read runs 51086265167 and 51086157116.
  - In the first, `plan` waited 1m30s for a machine. Its test jobs were then queued for 2m17s and cancelled.
  - In the second, `plan` waited 3m23s, and its test job had been queued 26 seconds when it was cancelled.
- **What goes wrong:** both would return 4 and send the tests back to hold the whole PC. The message "No machine started" was untrue, since the plan machine had started.
- **Where:** `main()`'s `picked` counts only jobs named `tests …`.
- **Fix:** best is to drop the `plan` machine and check the form at the start of each tests job. A fixed list of four shares, with the unused ones ending at once, would do. The smallest fix is to restart the 4 minutes when `plan` completes.
- **Not checked:** I did not see any send reach a result on GitHub. The success path is unproven by anything I saw.

**6. MEDIUM, guide. The new words drop the "move in by the full path" safeguard. [READ]**
- The walk-send steps in the same file say a background command starts in the chat's first folder, and give `cd "<this checkout>/raptor-port" && …`. The new text says only "from `raptor-port/`".
- **What goes wrong:**
  - If the first folder has no such script, node exits 1, which reads as "a test failed".
  - If the first folder is another checkout that has the script, the command sends that checkout's work. That gives a result for the wrong code and publishes another chat's unsaved text, because the script uses its own location, not the caller's.
- **Fix:** give the same `cd "<this checkout>/raptor-port" && node …` line, and have the command print which checkout and branch it is sending.

**7. MEDIUM, rulings D3994 and D4186. Exit 5 says the PC is free when it is not, and prints a command the guard refuses. [RAN, P6 and P11]**
- `gatelock status --json` sets `held` from the heavy lock only. With walks holding every browser place, `held` is false, and the send says "the PC is free: npx vitest run a b" (exit 5).
- Two files are a heavy check, so running them waits for every walk. Under D4186 that wait also blocks new short jobs, which is the jam this command exists to remove.
- The printed bare `npx vitest run a b` is refused by the project's lock guard. The guide's "5 small enough for the PC" does not say how to run it either.
- **Fix:** treat the PC as free only if `held` is false and no tickets are out. Print the `gatelock.mjs exec "<branch> — <what>" -- npx vitest run …` form. Or drop the short-set exception and keep exit 5 for one file.

**8. MEDIUM. New files outside `src/` and `scripts/` are left out without a word. [RAN, P2]**
- New files in `public/`, `e2e/` and `docs/` all gave `left: []`. The brief says to name what is left out. By grep, up to 27 test files read files in such places.
- **What goes wrong:** a test needing one fails on GitHub, and exit 1 reads as a fault in the work.
- **Fix:** list untracked files across the whole checkout (`:/`) and name everything not sent. Ignored files could be mentioned by count.

**9. MEDIUM. Unknown options are ignored, and a dry run exits 0. [RAN, P4 and P5]**
- `--dryrun` or `--dry` pushes to the public repo. `--names "x"` runs everything.
- A real `--dry-run` exits 0, which the guide defines as "all passed".
- **Fix:** refuse any option not on the list (2). Give the dry run its own code, or state it in the guide.

**10. LOW to MEDIUM. Two sends given the same `--out` read each other's reports. [RAN, P9]**
- Both see an empty folder, then both download into it. A passing send came back 1 because it read the other's failures. A before-and-after pair run together is the natural case.
- **Fix:** always make a fresh sub-folder named after the branch, or claim the folder as walk-send does.

**11. LOW. A killed send leaves its public branch and run behind. [READ]**
- Nothing clears them later, and the guide does not say so, though the walk steps do. Deleting the branch also does not withdraw what was sent: the commit can still be opened by its number, and the run's log stays.
- **Fix:** say both in the guide, and have each send name leftover `tests/<this chat>-…` branches.

**12. LOW. The limit of three can be passed. [READ]**
- Two chats checking at the same moment both see two sends out. walk-send guards this with a dispatch lock; this does not. The worst case is a few extra machines competing with the checks that gate merges.

**13. LOW. An unreadable `--files-from` exits 4 ("use the PC") instead of 2. [RAN, P10]**

**14. LOW. `--chat` and `--name` are public text. [READ]**
- `--chat` accepts any words and they become the branch name. `--name` goes into the public form file.
- **Fix:** accept only digits for `--chat`, and say in the guide that `--name` is public.

### What a pushed `tests/…` branch may do [READ]
- It starts only `tests-send.yml`. No other workflow listens to that branch, and Vercel builds `main` only.
- The job has read-only access, uses no secrets and keeps no credentials. Its install cache should stay with its own branch.
- File names are checked strictly and passed as arguments, so the form cannot add an option or a shell command.
- The sent commit's own code and workflow file do run, as with any branch push by someone with write access.
- Commits carry the "Claude / noreply" identity and an hour offset, like every existing commit. I found no PC path or owner name in what is sent, and nothing against D58.

### Lost work
- Writes go only to a temp index, git's object store, a short-lived remote-tracking ref, and the output folder, which is refused if not empty.
- The push uses a fresh random name with a lease. Cancel uses only the run found by its own commit. Delete uses only its own ref.
- D151 is respected: the job's own branch is never pushed.

### Existing checks
Nothing is weakened. `deploy.yml` only gains a step, no existing test changed, and the `pc-record.mjs` line only prints. That line sends chats with two short files to a command that sends them back (see 7).

### Would the new tests catch the faults they name?
All 27 pass unbroken. I made 37 deliberate breaks: 15 were caught and 22 survived. Survivors that matter:
- **Deleting `refs/heads/main` instead of the spare branch.** The tests check only that some `--delete` happened. This is the most dangerous gap. Assert the exact ref.
- **Pushing `HEAD` instead of the snapshot,** so unsaved work is silently not tested. Assert the pushed source is the snapshot commit.
- **The lease removed.**
- **Ignoring the snapshot's refusal** (wrong case, missing file).
- **Dropping `--name` altogether.**
- **Passing "success" to `judge` whatever GitHub said.**
- **Finding the run without its commit,** so another chat's run could be read or cancelled.
- **The 30-minute limit removed.**
- **On GitHub's side:** the form check never refusing, the Test step always green (`|| true` or a forced 0), the report not kept on a red run, `actions: write` added, and a multi-line `run: |` holding `${{ }}`. The test reads only one-line `run:` entries.
- **Smaller ones:** "left out" never printed, a crash exiting 1, the temp index left behind, `add -u` limited to `raptor-port/`, cancelling a finished run, read retries, the cap counting every branch, a silent download failure, and the literal-path prefix.

### The guide sentences, one by one
- "a copy of this checkout as it stands": untrue on two counts. It is as it stands about 11 seconds later (4), and it carries unpushed commits (1).
- "does not touch the checkout": true.
- "nothing private may sit in a tracked file or a new code file": incomplete. It misses unpushed commits, staged files, and that JSON and HTML count.
- "`--name` runs only the tests so named": untrue for names with brackets and similar (3).
- "A before-and-after proof is two sends": unsafe until 3, 4 and 10 are fixed. It should also say that "before" counts only if the expected test is named as failed.
- "1 a test failed, each named": untrue in two cases (3).
- "5 small enough for the PC": gives no usable command (7).
- "A send never replaces the pull request's own run": true, and worth keeping.
- Safeguards missing beside the older walk steps: the full-path `cd`, and the warning about a killed command.

**Tidiness:** the default output folder is the C: temp folder, while D3373 puts chats' output on D. The guide does not mention `--out`.

### Not checked
- A send that finishes on GitHub: install, shares, report download, real timings. Both real runs were cancelled first.
- Killing the command mid-send (read only), and real behaviour with three sends out.
- GitHub's limit on machines at once for this account.
- The project's own unit tests were not run.
- I did not open the reports or logs beside the brief.
- The checkout is unchanged. My probes are in `C:\Users\User\AppData\Local\Temp\claude\s\445767615320\scratchpad\ts\` (`probe.test.mjs`, `mut.mjs`).


## The brief

BRIEF START - chosen tests send, code read, medium risk

You are a fresh, blind code reader. You did not write this. Read only: change no file in the checkout you are given, push nothing,
start no run on GitHub, start no helper. No encoded or `--import=data:` Node loaders. You may write probes in a new folder under the
system's temporary folder and run them there.

THE JOB. The owner runs several AI chats on one PC. Several unit test files run together hold the whole PC, so walks and other
chats wait. This adds a command that sends chosen unit test files to GitHub's machines and brings the result back.
- `raptor-port/scripts/ci/tests-send.mjs` (the PC), `raptor-port/scripts/ci/tests-form.mjs` (both sides),
  `raptor-port/scripts/ci/tests-send.test.mjs`, `.github/workflows/tests-send.yml` - all new.
- Small changes: a step in `.github/workflows/deploy.yml` (the "Chosen tests send" step), three lines in
  `raptor-port/scripts/pc-record.mjs` (the message on stderr for 'unit files'), the bullet "Heavy checks go to GitHub first" in
  `raptor-port/docs/shipping-steps.md` (a working guide: read its new words too), two rows in `raptor-port/docs/file-map.md`.
Nearby and useful: `raptor-port/scripts/ci/walk-send.mjs` and `.github/workflows/walk-trial.yml` (the older sender),
`raptor-port/src/testing/timed-sequencer.ts`, `shard-plan.ts`, `raptor-port/vite.config.ts`, the `unit` job in `deploy.yml`.

WHAT IT MUST DO
1. Never change the chat's checkout, its index, branch, stash or files, on any path, a crash or a refusal included.
2. Send the work as it stands, unsaved included. Name what it leaves out.
3. Never report a pass it did not see: every asked file must come back, and at least one test must have run.
4. Never touch a branch or a run it did not make. Never push to `main` or the job's own branch.
5. The repository is PUBLIC and GitHub's machines also run the checks that gate merges.
6. Its exit codes are what a chat acts on: 0 passed, 1 a test failed, 2 wrong command, 3 three sends out, 4 no result (use the PC),
   5 small enough for the PC. A failure to send must never read as a failed test, or the other way round.

THE RULINGS THAT BIND IT: heavy checks go to GitHub first (D3994, D3500); never push to a branch while its pull request's checks run
(D151); no person, place or time-zone name on a public page (D58); one unit test file is a light job on the PC (D4000).

NOT FINDINGS: demo data; the tests being Linux on GitHub (the pull request's own run is too); the running time estimates being rough;
that it gates nothing. Tidiness goes in one short note at the end, not as findings.

HOW TO REPORT. Each finding: the concrete inputs or state, what then goes wrong, the file and function, its cause, the smallest fix,
and a failing test for it (a real one you ran, or its exact text). Rank them. Say which claims you ran and which you only read. Then:
does each new guide sentence say what the code does, and does it drop a safeguard? If the design itself is wrong, say so first. End
with what you did not check. Your final message is the whole report.

YOUR MAIN JOB:

## The second read, the rebuilt command, at da30965ad5 — a fresh Opus 5.6 (high)

CODE READ 2 (fresh Opus 5.6): chosen-tests send, HEAD da30965ad5. Main job: publishing, lost work, weakened checks, rulings, guide.

**VERDICT: sound. Two LOW findings, neither about the design. Fix 1 before "merge live"; 2 is optional.** I found no route to a false PASSED or FAILED, no private text published beyond what the guide warns of, no change to the checkout, and no way to touch another's branch or run.

### 1. What is wrong now

**1. LOW. A refused push hides GitHub's reason and gives misleading advice. [RAN, real git, a bare remote whose hook refuses]**
- **State:** the snapshot holds something GitHub's push protection refuses. That is the only secret check on this route, because `secrets-scan.yml` runs only on `main` and pull requests.
- **What goes wrong:** the remote said "GH013: Push cannot contain secrets: note.txt:1". The tool dropped that and printed:
  - "The spare branch … was not deleted; the next send after an hour clears it", though no branch existed.
  - "send again, or run them on the PC".
  - "NO RESULT: the push did not go through".

  The chat retries for nothing and never learns that a secret sits in its files.
- **Where:** `send()` in `tests-send.mjs`, the push at line 129 and the tidy-up at line 127.
- **Fix:** keep the push's reply and `log((r.stderr + r.stdout).trim())` before returning. Log all of it: git's last line is only "failed to push some refs". Reword the tidy-up line to "If the spare branch … was made, it is still there; …".
- **Failing test (exact text, not run in the suite; `world()` already answers a failed push with stderr `no`):**
```js
test('a refused push says why', async () => {
  const w = world({ push: 1 }); assert.equal(await w.go(), 4)
  assert.ok(w.said.some(s => s.trim() === 'no'))
})
```

**2. LOW. Every FAILED send leaves a 19 MB index copy on C:. [SEEN]**
- **State:** `main()` keeps the whole send folder on FAILED. The real failing send left `raptor-tests-send-iu0URF` at 19 MB, nearly all of it `index`. Every before-and-after proof has a FAILED half, and nothing clears these folders.
- **Fix:** in `main()`, before "The report is kept in", add `rmSync(join(own, 'index'), { force: true })`.
- **Failing test (text only):** in the FAILED test, have the fake `snapshot` write `own/index`, then `assert.ok(!existsSync(join(w.deps.own, 'index')))`.

### 2. The first reads

| Finding | Now |
|---|---|
| Astra 1–6, 8, 11 | fixed |
| Astra 7 | fixed; the letter-case refusal is right, since git shows no such rename either |
| Astra 9 | count kept, atomic limit refused: right, the harm is one extra machine |
| Astra 10 | fixed; both refusals are right |
| Astra 12 | fixed by the cut; the old-workflow refusal is right, it ends in NO RESULT |
| Opus 1, 3–10, 12–14 | fixed |
| Opus 2 | fixed; sending staged files is right, they are named. Finding 1 above is what remains of its "no scan" point |
| Opus 11 | fixed as designed; a real kill has not been seen |

Nothing was fixed at the cost of breaking something else.

### Main job
- **Published:** one commit on a parent already public, with a neutral name and +0000. A file committed locally, unpushed and still tracked is sent but not listed, because the list is against `HEAD`. The guide's "a tracked file" covers it, so it is not a finding.
- **Lost work:** none. My probes:
  - Same-size edits made straight after `git add`: caught 6 of 6.
  - `git add -N` files: sent with their contents and named.
  - `git rm --cached` files still on disk: named as deleted and as left out.
- **Existing checks:** nothing weakened. In `.github` and `raptor-port/scripts` the diff removes no line. `deploy.yml` gains one step. `pc-record.mjs` gains one message on stderr, and GitHub runs and `gatelock.mjs exec` return before it.
- **D151:** kept; only its own fresh branch is pushed, never a pull request's.
- **D58:** kept; digits, UTC time, neutral name.
- **D3994, D4000, D4186:** kept; heavy sets go to GitHub, a send holds no PC place, one unit file stays a light job.

### 3. The guide
Every sentence matches the code. The full-path `cd`, `gatelock.mjs exec` and "never replaces the pull request's own run" are all there. "Send again, or use the PC" is wrong advice only in finding 1's case; once the reason is printed, no guide change is needed. Both file-map rows are true.

**Tidiness:** the job's checkout list is a hand copy of the unit legs'. They match today, but only a comment keeps them so.

### Ran / only read
- **Ran:** the 22 tests (all pass, 88 s on this PC); my probe `C:\Users\User\AppData\Local\Temp\claude\s\445767615320\scratchpad\ts2\probe.mjs`; the document check (OK).
- **Looked up on GitHub:** both real runs (one success, one failure); no `tests/` branch is left.
- **Only read:** the waiting, cancelling and clearing routes against real GitHub, and `pc-fixes.test.mjs`.
- **Not checked:** a send killed midway, three real sends at once, GitHub's own push-protection wording (I used a stand-in), and the deliberate breaks, which I did not repeat.
- The checkout is clean.


## The second read — a fresh Astra (GPT-6.3 Astra, high), an exported copy of da30965ad5

## Second read — changes required

The redesign is sound overall. I found **two remaining code faults and one gap in the guide**. None requires another redesign.

I reviewed the exported copy independently before reading the redesign and both earlier reports.

### Findings, worst first

**1. A previous failure can be reported as today's FAILED.**

`tests-send.yml`, report upload, and `tests-form.mjs`, `judge()`.

If someone deliberately stages an old `results/tests.json`, it travels with the snapshot despite being normally ignored. If installation then fails, the unconditional upload collects that old report. The sender returns **FAILED (3)** even though tests never started.

I reproduced this with real Git and simulated GitHub replies. Expected 4, received 3.

**Smallest fix:** Write and upload the report from GitHub's fresh temporary directory, outside the checkout. Keep uploading genuine failed-test reports.

**2. Cleanup can delete a replacement branch.**

`tests-send.mjs`, `send()`, old-branch cleanup.

An interrupted send leaves its branch. Someone subsequently puts another commit on it. After an hour, the next send requests deletion using the **replacement commit** as its ownership check.

I reproduced the deletion request with simulated replies. Normal cleanup correctly protects against this situation. Later cleanup loses that protection.

**Smallest fix:** Before deleting old branches, verify the commit's generated message matches the branch identifier. Leave uncertain branches alone.

The likelihood is low on this PC, but the consequence is losing another person's branch.

**3. The guide's before-and-after proof is insufficient.**

`tests-form.mjs`, `judge()`, and the shipping guide.

I reproduced a first send where the intended test failed and another passed. On the second send, the intended test was skipped and the other passed. The verdict was PASSED, correctly counting one skipped.

The two verdicts satisfy the guide without proving the fix.

**Smallest fix:** Require confirmation that the originally failing test itself passed on the second send. Keep the ordinary verdict rules.

[All three failing checks](C:/Users/User/AppData/Local/Temp/chosen-read-f6c5235c-2810-4ac3-bf78-a605b3b8077d/review.test.mjs)

### Earlier findings

| Astra | Verdict | Opus | Verdict |
|---|---|---|---|
| 1 | Fixed but broke later cleanup — finding 2 | 1 | Fixed |
| 2 | Fixed | 2 | Fixed |
| 3 | Fixed | 3 | Fixed |
| 4 | Fixed | 4 | Fixed |
| 5 | Fixed but another false failure remains — finding 1 | 5 | Fixed |
| 6 | Fixed | 6 | Fixed |
| 7 | Fixed within accepted limits | 7 | Fixed |
| 8 | Fixed | 8 | Fixed |
| 9 | Still possible, acceptable | 9 | Fixed |
| 10 | Fixed but broke later cleanup — finding 2 | 10 | Fixed |
| 11 | Fixed | 11 | Fixed but broke later cleanup — finding 2 |
| 12 | Fixed within accepted limits | 12 | Still possible, acceptable |
| | | 13 | Fixed |
| | | 14 | Fixed |

Two simultaneous starts can exceed three sends. One extra machine is reasonable here. I also accept the refusals concerning Windows case-only renames, old workflows, staged files, cancellation confirmation, late results and temporary Git storage.

### Guide and checks

The remaining instructions match the implementation, with two wording qualifications. Ignored files stay out unless explicitly staged. FAILED can identify a whole file that could not load, without naming an individual test.

The PC reminder, deployment check and file-map descriptions otherwise agree. No weakened check identified.

**Ran:** 18 supplied checks passed. Separate temporary Git checks covered staging, sparse files, omissions, public parent selection, hidden edits, conflicts and unchanged staging. Checkout remains clean.

**Tidiness:** Keep the simpler one-machine design.

**Walk:** None required. No app screen changed.

**Rulings:** None this session.

**Not checked:** Four supplied checks involving pushes were excluded. No live GitHub activity, cancellation or deletion. The reported real sends were supplied evidence. Guard trial count unavailable in this export.

The redesign between the two reads was a fresh Opus's, on his word (D4369).

## The narrow read of the last fixes — a fresh Astra (GPT-6.3 Astra, medium), at 275e71419f

**Three fixes still have problems.** I reproduced the following with in-memory tests.

| Fix | Verdict | Evidence |
|---|---|---|
| Refused push explains why | **Fixed** | The refusal appears before NO RESULT 4. |
| Failed set removes its 19 MB copy | **Fixed** | FAILED 3 retains the report and removes the copy. |
| Old report never counts | **Still broken** | Supply an old failing report, then make reading the commit message fail. The old report survives and produces FAILED 3. Expected NO RESULT 4. |
| Protect someone else's branch | **Still broken** | Amend an hour-old send with new work while retaining its original message. The tool requests deletion of the amended branch. Expected no deletion. |
| Name skipped tests | **Still broken** | Return one failed and one skipped test together. Only the failure is named. Passing sets correctly name skips. |

**Two further findings**

- **The tool's own test can delete a real local report.** Put an existing report in the checkout and simulate a successful reading of the chosen files. The simulated test command still deletes the real report. Expected unchanged contents.
- **Someone else's rerun can be stopped.** Simulate a second attempt of the same GitHub run remaining queued for 15 minutes. The sender requests cancellation. Expected no cancellation of that second attempt.

I found no further false PASSED or private-text publication issue.

**Rulings:** None.

**Not checked:** Live GitHub behaviour or the full test suite. No files changed, network contacted or helpers started.
## The last read, Fable's change, at 0932315ccf — a fresh Astra (GPT-6.3 Astra, high)

1. **Report — Fixed.** The test run writes its report outside the checkout, and GitHub collects it from that same location. A report included in the commit cannot count. Nothing is deleted before testing.

2. **Spare branch — Fixed.** Cleanup checks the full commit number. I also verified with real Git that another chat’s change survives even when it arrives between listing the branch and attempting deletion.

**No new findings.** I found no new route to a false PASSED or FAILED, private text being published, checkout changes or another chat’s work being deleted. The remaining risks described in the design do not justify more complexity.

All 24 supplied tests passed, plus the additional branch-change check.

**Not checked:** A live GitHub run, as requested. The supplied review copy also lacked the full project review guide.

**Rulings:** None this session.
## The same — a fresh Opus 5.6 (high)

No findings: both faults fixed, nothing deleted or published that should not be, no test weakened, the guide and the file map still true; 24 of 24 tests run.
