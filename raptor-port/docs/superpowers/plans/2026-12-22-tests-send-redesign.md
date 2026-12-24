# Chosen tests on GitHub ([TESTS-SEND]): the design, 22 Dec 26

By a fresh Opus in Fable's place, on his word (D4369, a one-off beside D4340).

**Checked:** git 2.55 on throwaway repositories on this PC; the pinned vitest 4.1.10 on a throwaway project; GitHub's records of both real sends and of 60 `deploy.yml` runs; the Opus reader's 37 breaks, run again (22 survive).
**Not checked:** a send that finishes; `gh run download -n` (its help text only).

## The causes
1. **A send had no identity.** Two sends could share a commit. The branch was "mine" because a push was tried, the run because it came first, the folder because it was empty.
2. **The checker looked for trouble, not proof**, and exit 1 also meant "something odd".
3. **The snapshot inherited** unpushed history, the PC's git name and the index's skip marks.
4. **Every option added states.**

**Cut:** `--name`, `--out`, `--files-from`, `--anyway`, the short-set exception and its PC lookup, the form file, the plan job, the shares, GitHub's second form check (the sent commit carries its own script, so it protected nothing).

**Left:** `tests-send.mjs --chat <digits> --files "<files>" [--dry-run]`. One send is one commit, one branch, one machine, one report.

**Order:** parse → snapshot → print `SNAPSHOT TAKEN: you may edit now` → (a dry run ends) → count and clear leftovers → push → wait → download and judge → tidy up → last line.

## 1. The snapshot
Git runs from the checkout's top, with `GIT_INDEX_FILE` a copy of the index in this send's own `mkdtemp` folder. It takes about 8 seconds here.

1. `ls-files -u -z` lists anything: refuse. Look before the add, which hides conflicts.
2. `git add -u --sparse -- :/`. Without `--sparse` a reappeared file goes in with its old text. With it the edit goes and absent files stay (0 of 101,226 touched).
3. `ls-files -v -z`: refuse a lower-case tag (assume-unchanged), or an `S` entry that is on disk.
4. New files: `ls-files -z --others --exclude-standard -- :/`.
   - Code (`ts tsx mts cts js jsx mjs cjs css`; no longer json or html) under `raptor-port/src/` or `raptor-port/scripts/` is added: `add --sparse --pathspec-from-file=- --pathspec-file-nul`, each `:(literal)<path>`.
   - Every other new file is named as left out. To send one, the chat runs `git add` on it.
5. `write-tree`, then `ls-tree -r -z --name-only <tree> -- raptor-port/src`. Refuse an asked file not there letter for letter. Refuse an asked name that is part of another test file's path, ignoring case: "ask for both". None of today's 1,153 is.
6. Parent: `git merge-base HEAD refs/remotes/origin/main`, already public. None: refuse, "git fetch origin first".
7. `git commit-tree <tree> -p <parent>`, message on stdin. Set `GIT_AUTHOR_*` and `GIT_COMMITTER_*`: name `Claude`, email `noreply@anthropic.com`, date `<seconds> +0000`.
   ```
   Chosen tests 515-20261222-144452-9d4c3856

   src/ui/a.test.tsx
   ```
   No form file, so nothing to collide with. The random ending makes the commit this send's alone.
8. Print the checkout's path, its branch, the unsaved files sent (`diff-tree -r --name-status --no-renames HEAD <tree>`) and those left out. Repeat the left-out list under a FAILED.

## 2. Its own branch and run
**Mine** means `refs/heads/tests/<id>` at exactly my commit.

- **Push:** `git push --porcelain --force-with-lease=<ref>: origin <commit>:<ref>`. If it fails or times out, ask `git ls-remote origin <ref>`: my commit is there, go on; otherwise NO RESULT.
- **Run:** `gh api "repos/{owner}/{repo}/actions/runs?head_sha=<commit>"`, only the entry whose `head_sha`, `head_branch` and `path` (`.github/workflows/tests-send.yml`) all match. Nothing else is ever read or cancelled.
- **Job:** `…/runs/<id>/jobs`, the one named `tests`. Started means `in_progress`, or `completed` with a `runner_name`. Never use `started_at`: GitHub fills it in for a job still queued (run 51086265167).
- **A failed read** means "not known yet": keep looking until the deadline. Each `gh` call has 30 seconds, the download 120.
- **Tidy up** after any push attempt. Job unfinished: `gh run cancel`, "Asked GitHub to stop it". Then `git push --force-with-lease=<ref>:<commit> origin --delete <ref>`. If the branch is gone or holds another commit, git refuses and changes nothing.
- **A kill:** the branch itself is the record; nothing is kept on the PC. The run ends within its 20 minutes. Each send first lists `refs/heads/tests/*`. A name of our exact pattern stamped over 60 minutes ago is dead (a send lives about 40 at most) and is deleted, leased to the listed commit. Other names are left alone.

## 3. A pass
**GitHub:** `tests-form.mjs run` takes the `src/` lines of `git log -1 --format=%B`. None: exit 1 without vitest, because a blank name runs everything. Otherwise `npx vitest run <files> --shard=1/1 --reporter=default --reporter=json --outputFile.json=results/tests.json`, passing on vitest's exit code. `1/1` starts the longest files first.

**The PC:** `gh run download <run> -n tests-report -D <own folder>`, three tries, a new sub-folder each, then `tests.json` only. A file's name is what follows the first `/raptor-port/`, compared whole. Keep the folder only on FAILED.

The first line that fits decides:

| Verdict | When |
|---|---|
| FAILED | An asked file has a `failed` test, or is `failed` without one (it did not load, or a hook broke; the message can be empty, so point to the log). This holds whatever else is missing. |
| NO RESULT | The job's conclusion is not `success`; the report is missing or unreadable; an asked file is absent, listed twice, not `passed`, or has no passed test; a test is not `passed`, `skipped` or `todo`; a file nobody asked for ran; `success` is not true, `numFailedTests` is not 0, or `numTotalTests` differs from the tests listed. |
| PASSED | None of these. Skipped tests are counted aloud. |

An error outside a test leaves `success: true`; only the job's conclusion shows it. Say so and give the link.

## 4. Exit codes
The last line always starts with the word.

| Code | Word | Routes |
|---|---|---|
| 0 | PASSED | §3 |
| 2 | WRONG COMMAND | Before any push: `util.parseArgs` (strict, no positionals) refuses; `--chat` missing, repeated or not digits; no files; not a `src/….test.ts(x)` name; over 10 minutes' estimate; any §1 refusal |
| 3 | FAILED | §3 |
| 4 | NO RESULT | A dry run; three sends out; git or GitHub unreachable; push refused; no machine in 15 minutes; unfinished 22 minutes after starting; §3; any unexpected error |

**The tool never gives 1.** Node and `cd` give 1 for a wrong folder, which would pass for "fails before the fix". `--files` given twice is joined. Tidying up never changes the verdict.

## 5. Machines
- **One, no plan job.** Every extra machine queues separately. The 81-file set is about 5 minutes on one.
- **Too wide:** estimate the larger of the longest file and a third of the total (`unit-times.ts`; unknown files 5 seconds; 1 second more each). Over 10 minutes, refuse: "split it in two". All of `src/leavewar` is about 20.
- **Wait 15 minutes.** Of 1,304 jobs, 16% waited over 4 minutes, 1.2% over 12, none over 15.
- **No PC lookup.** Giving up is now rare, and the message offers both: send again, or `gatelock.mjs exec`.

Workflow: one job `tests`, `timeout-minutes: 20`, no matrix; artifact `tests-report`, `if: always()`, kept 1 day. Checkout, install and permissions as now.

## 6. Three at once
Count the `tests/` branches under 60 minutes old, from the listing in §2. A simple count is enough: two chats at the same instant cost one extra machine of about 20 for some minutes. Astra's reservation, pending records and recovery cost more than that harm. No `tryWriter`.

## 7. The guide
Replace from "**Several unit test files, saved or not:**" to "…the pull request's own run." with:

> **Several unit test files, saved or not** ([TESTS-SEND]), in the background: `cd "<this checkout>/raptor-port" && node scripts/ci/tests-send.mjs --chat <n> --files "<src/a.test.ts src/b.test.tsx>"`. Change nothing until it prints `SNAPSHOT TAKEN`. It sends this checkout as it is on disk, unsaved work too, on a spare public branch, and changes nothing in it. New code under `src/` and `scripts/` goes too. Any other new file goes only after `git add`. Ignored files never go. It names the unsaved files it sends and the new ones it leaves out. What is sent stays public after the branch is deleted, so nothing private may be in a tracked file, a new code file or a test's output. `--dry-run` shows the list and sends nothing. Read the last line: `PASSED` (exit 0), `FAILED` (3, each test named), `WRONG COMMAND` (2, nothing sent) or `NO RESULT` (4). Exit 1, or no such line, is also no result. No result is neither a pass nor a failed test: send again, or use the PC. A before-and-after proof is two sends: the first must say `FAILED` and name the test you mean, the second `PASSED`. A test about Windows stays on the PC. One file is a light job there. A send never replaces the pull request's own run.

## The findings
| Finding | Answer |
|---|---|
| Astra 1 | §2, the leased delete. Its test "rejected create must not delete" goes: the delete cannot touch another's work, and a lost reply needs it. |
| Astra 2 | §1.7, §2 |
| Astra 3, Opus 10 | Own folder; `--out` cut; a failed download is no result |
| Astra 4 | §1.5, §3 |
| Astra 5, Opus 9 | §4 |
| Astra 6, Opus 1, 14 | §1.6, §1.7; digits only; no name filter |
| Astra 7 | §1.2, §1.3. **Refused:** letter-case renames. Git's own status shows none, so the pull request would carry the old name too. Asked names are checked. |
| Astra 8, Opus 8 | §1.4, whole checkout |
| Astra 9, Opus 12 | §6. **Refused:** the atomic limit |
| Astra 10, Opus 11 | §2. **Refused:** confirming the stop (one machine, 20 minutes at most, no effect on the PC), and rejecting a late pass (a whole report is true whenever it arrives). |
| Astra 11, Opus 13 | `parseArgs`; the options cut |
| Astra 12, Opus 7 | Exception cut. **Refused:** the old-workflow check. Script and job travel in one commit; a mismatch starts no run, so NO RESULT. |
| Opus 2 | §1.4, §1.8. **Refused:** holding back staged files. `git add` is the chat's own choice. |
| Opus 3 | Filter cut; §3 |
| Opus 4 | Snapshot first |
| Opus 5 | §5 |
| Opus 6 | §7; §1.8 prints the checkout |
| Astra's leftover git objects and index copy | **Refused:** git clears the first; the second is one temporary file |

## Tests first (* = a break that survived)
**Snapshot, real git**
1. Unpushed private text is not on the bare remote.
2. The commit has the neutral name and +0000.
3. A reappeared sparse file goes edited; an absent one stays.
4. Conflict, assume-unchanged, hand-set skip: each refused.
5. A new json, a new root file and a new `public/` file are named and not sent; a staged one is sent and named.
6. *A tracked edit outside `raptor-port/` goes.
7. *A new file named `a [b].ts` goes, and only it.
8. Wrong case, missing file, part-of-another-name: refused.
9. Index, HEAD, branches, stash and files unchanged, after a refusal too; *the index copy is gone.
10. Two snapshots in one second differ; the message gives back the same files.

**Send, faked replies**

11. *The pushed source is the snapshot's commit, never HEAD; *the push carries its lease.
12. *The delete names exactly this ref and commit; *no push tried, no delete.
13. *A snapshot refusal pushes nothing, exit 2.
14. *A run with another commit, branch or path is never read or cancelled.
15. Lost push reply, commit there: carries on. Not there: 4.
16. *A finished job is not cancelled.
17. *A failed read is tried again.
18. A queued job with `started_at` has not started; 15 minutes gives 4 and a cancel.
19. *A started job never finishing gives 4 at 22 minutes.
20. *The job's real conclusion reaches the judge: all passed but `failure` gives 4.
21. *A failed download gives 4, even with a file written.
22. Three young branches: 4, nothing pushed; *other names not counted; an old one deleted at its listed commit.
23. Snapshot comes before any GitHub call; "you may edit now" follows it.
24. *The left-out files are printed.
25. Each bad command line gives 2; a dry run gives 4.
26. *A crash gives 4; no route gives 1.

**Judge:** one test for each condition in §3's table, and "failure survives a broken second record".

**GitHub's side**

27. *No files: vitest is not started.
28. *Its exit is vitest's.
29. *The workflow has read permission only, `if: always()`, no `|| true`, and exactly one Test command, nothing from the event in it.

## Build order
1. `tests-form.mjs`: message, estimate, judge, `run`, with its tests.
2. The snapshot, with its tests.
3. The send, then the workflow; then repeat the 37 breaks, adapted.
4. The guide, both `file-map.md` rows, `deploy.yml`'s comment. `pc-record.mjs` stays as it is.
5. Two real sends that finish: `set1.txt`, and one failing on purpose. Then one killed after its push, to see the leftover cleared.

## Changed since, 24 Dec 26 ([TESTS-SEND-PICTURES])

The shared commit is found before the tree is written, and `docs/img`, `docs/handpass` and `docs/mock` are set to its
version in the copied index: a branch with 23,000 pictures `main` lacks sent 1,181 MB each time, now 13 MB. The guide text
in §7 is overtaken by `raptor-port/docs/shipping-steps.md`.

## Changed since, by a fresh Fable (22 Dec 26, late), where it differs from the above

Two small fixes failed their re-read, so the cause was asked for instead of a third patch (D4340).
- **The report** goes to GitHub's own temporary folder and is uploaded from there. In the checkout it shared a path with a file the commit could bring, and only the order of the steps kept them apart. Nothing is deleted before a run any more.
- **The spare branch** is `tests/<chat>-<time>-<commit>`, the commit's whole number. A leftover is cleared only when it still holds the commit it is named after; one that does not is named with the command to delete it, never deleted, never counted. The message's first line keeps the random number.
- **Left as they are (the host):** skipped tests are listed beside a PASSED only, which is where the proof needs them; a run started again by hand during a send can be stopped by that send.
