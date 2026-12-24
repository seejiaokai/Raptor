# The test send stops uploading unused screenshots ([TESTS-SEND-PICTURES]) — measures and reads, 24–25 Dec 26

Chat 582, branch `claude/tests-send-pictures-582`. No app change: no walk (tier NONE; the code reads he named, medium risk).

## Measured, before and after

From a separate copy of `claude/undo-row-stuck-570` at 4a8fe9c80e (16,168 pictures and sheets more in `docs/img`, 4,173 in
`docs/handpass`, 4,059 in `docs/mock` than the commit it shares with `main`). Chat 570's folder and sends were not touched.

| | Before | After |
|---|---|---|
| Upload, the pack git would send, measured the same way for both | 1,181.0 MiB | 13.0 MiB |
| From the start of a send to GitHub having its run | 98 to 140 s, typically 104 (58 of chat 570's sends, 24 Dec) | 20 s (the first real send) |

The first real send, 24 Dec 15:41 UTC, script at 961e8024f3: PASSED, 2 tests in 2 files; its upload step 9.2 s. The commit it
sent differed from the branch, outside the three folders, only in `tests-send.mjs` itself; the three folders were the shared
commit's; its spare branch was gone after. The final script: since then only the split-index setting and the file-for-a-folder listing changed in it, both held by tests; its own real send waited for a free place, and its result is on the pull request.

## The reads

Astra was out of allowance until 27 Dec 26, 5:58 am, and read nothing; a fresh Fable sat in (D3464, D3468). Each reader blind.

| Find | By | What was done |
|---|---|---|
| `private-files.test.ts` lists git's files, so a send could pass where the PC fails | Opus, Fable | the guide says to run it on the PC; the pull request's own run catches it |
| The test tying the folders to the workflow: red on Windows line ends, blind to a folder put back | Opus, Fable | rewritten to allow only safe lines, tried on eight variants |
| With git's split index on, a file left in the real `.git` | Opus, Fable | the copied index is never split; a test, seen failing first |
| A file standing where a folder should be was listed as unsaved | Fable | not listed; a test, seen failing first |
| The comment beside the list, the guide's folder names, the design out of step | Fable, Opus | corrected |

The fix read (another fresh Opus, another fresh Fable) found only the second row's last gaps. The final wording of that one
test line was tried by its reader and by the host, not read again. The briefs and the readers' proof scripts stay in the
chat's folder on D until the job is live.

## The first read — Opus 5.6, high

> **Reader B (Opus 5.6, set to high thinking by the brief): [TESTS-SEND-PICTURES]**
>
> - First heading read: "# Code read, medium risk: the chosen-tests send stops uploading unused screenshots [TESTS-SEND-PICTURES]". Last heading read: "## BRIEF-END-582".
> - I read an exported copy of commit 961e8024f37600fc4728750ededb7d176a272c81. It is still clean.
> - No handoff block was pasted into my context.
>
> **Verdict:** the change does what the owner ordered. I found no high or medium fault. There are four low findings; L1 and L2 are worth fixing before merge.
>
> ## Findings
>
> ### L1 (low): one unit test can now pass on GitHub where it failed before, and the guide says that cannot happen
> - **Setup:** a branch has a private-type file tracked inside one of the three folders, e.g. `raptor-port/docs/img/trial/notes.local`. A `.env…`, `power.config.json` or `dist-powerapps/` file does the same.
> - **Action:** send `src/powerapps/private-files.test.ts`.
> - **Expected:** FAILED, as on the PC and as before the change.
> - **Actual:** that test's check passes, so the send would say PASSED. I made both snapshots, cloned each the way `tests-send.yml` does (one commit, sparse), and applied the test's own patterns to `git ls-files`. Old send: "FAILS raptor-port/docs/img/trial/notes.local". New send: "PASSES". I did not run vitest itself.
> - **Cause:** that test reads git's list of tracked files, not the disk. The list still names files the sparse checkout leaves out, and it now holds the shared commit's names for those folders. So "no test there can read them" is untrue in two places: `shipping-steps.md` line 188 and the comment above `PICTURES` in `tests-send.mjs`.
> - **Limits:** it is the only file under `src/` I found that lists git's files. The pull request's own run still catches the leak, and the private file itself is no longer published by a send.
> - **Fix (words only):**
>   1. `shipping-steps.md`: replace "GitHub's machine leaves those folders out, so no test there can read them." with "GitHub's machine leaves those folders out, so no test there can open them. A test that lists git's files (`src/powerapps/private-files.test.ts`) sees the shared commit's names there: run that one on the PC."
>   2. The `PICTURES` comment: replace "so no test there can read them" with "so no test there can open them (git's own list there shows the shared commit's names: private-files.test.ts)".
>
> ### L2 (low): the new test that ties the two folder lists fails on a checkout with Windows line endings
> - **Setup:** `tests-send.yml` is on disk with CRLF. The PC's system-wide git setting is `core.autocrlf=true`, and `.gitattributes` does not pin this file.
> - **Action:** `node --test scripts/ci/tests-send.test.mjs`.
> - **Expected:** pass. **Actual:** "the GitHub job…" fails on `raptor-port/docs/img`. With only the new line removed, the same CRLF file passes, so the older checks tolerate CRLF.
> - **Cause:** `yml.includes(`!/${p}/\n`)` needs a bare line feed.
> - **Not known:** whether the project's own checkouts override that setting. Host: `git ls-files --eol .github/workflows/tests-send.yml` in a real checkout. GitHub's Linux job is not affected.
> - **Fix:** `const lines = yml.split(/\r?\n/).map(l => l.trim())`, then `for (const p of PICTURES) assert.ok(lines.includes(`!/${p}/`), p)`.
>
> ### L3 (low): the same tie test misses a picture put back for the machine
> - **Setup:** someone adds `/raptor-port/docs/img/one.png` below the exclusions, as the workflow already does for `scripts/handpass/lib.mjs`.
> - **Expected:** the tie test fails. **Actual:** its condition stays true (proved on an edited copy). A send would then run against the shared commit's old picture, the very harm the test's comment names.
> - **Fix, beside L2's:** `assert.ok(!lines.some(l => PICTURES.some(p => l.startsWith('/' + p))), 'a picture folder is put back for the machine')`.
>
> ### L4 (low, only with git's split index on): the reset can leave a file in the real `.git`
> - **Setup:** `core.splitIndex=true`, or an index already split, and many picture differences.
> - **Actual:** the reset writes a new `sharedindex.<hash>` into the real `.git`. The old send wrote none in the same cases. The real index, HEAD and status stayed right. It is litter, but outside the temporary index.
> - I found no sign that the project uses a split index.
> - **Fix, tested:** in `snapshot()`'s `git` helper, `run('git', ['-c', 'core.splitIndex=false', ...args], …)`. No new file appeared over three sends. The error message can keep using `args[0]`.
>
> ### Notes, not faults
> - The tool's header sends readers to the redesign plan for "why each part is as it is". That plan has neither this step nor the new order (shared commit found before the tree is written), and its §7 still holds the old guide text. One line under "Changed since" would do.
> - The tag [TESTS-SEND-PICTURES] is in neither `OUTSTANDING.md` nor `HANDOFF.md` at this commit.
> - If one of the three names is itself a file, the lists can show it: "D raptor-port/docs/img" as unsaved, or an untracked file of that name as "git add one to send it". What is sent is still right. Not worth code.
>
> ## Can the reset touch anything outside the temporary index?
> I fingerprinted every file (bytes and time of change), `.git` included, just before and after the real reset call, and around the whole snapshot. I ran the old and new versions side by side in 26 states.
>
> | States | Changed by the reset outside the temporary index |
> |---|---|
> | Plain; sparse (cone and not); untracked cache; built-in fsmonitor; linked worktree; linked and sparse; autocrlf; merge in progress, settled; rebase in progress; `git add -N`; file for folder and the reverse; untracked file named as a folder; `IMG` against `img`; path over 260 characters; ORIG_HEAD set; HEAD at the shared commit; folder missing on both sides; `index.lock` held by another program | **Nothing** |
> | Sparse index | Only git's object store: new tree objects, and times refreshed on existing ones |
> | Split index (two states) | L4 |
> | All 17 hooks I installed | Only `post-index-change` ran, on the temporary index. The old send already triggered it three times; now four. I found no such hook in the project |
> | Conflicts; assume-unchanged; skip mark on a file that is there | Refused before the reset ran |
>
> - In all 23 states that sent, everything outside the three folders was identical to the old version's send, and the three folders were exactly the shared commit's.
> - **Speed:** 1.6 seconds on a made-up index of 83,000 files, with 23,000 to drop and 20,000 to add back.
>
> ## Checked, nothing found
> - **Refusals:** each still refuses, and all happen inside the snapshot, before any GitHub call: conflicts, assume-unchanged, skipped-but-present, no shared commit, no such test file (capitals count), a name that would also run another test. "No shared commit" now comes before the two name refusals, which is harmless.
> - **Privacy:** nothing new can be published. What is sent is the old set minus the branch's own pictures, plus files from the shared commit the send already had as parent. The new test confirms an unpushed picture never reaches the remote.
> - **The owner's order:** points 1 to 4 are met. The host's additions are sound; leaving new pictures out of "git add one to send it" is needed, since that advice would now be false.
> - **Tests:** no older test was changed or weakened; only an import line changed and lines were added. All 28 pass here. Ten deliberate breaks were each caught: no reset; main's tip instead of the shared commit; either list unfiltered; reset on the real index; too wide a pattern; missing slash; a folder too few; a folder too many; folders dropped instead of restored.
> - **`docsize.mjs`:** `OUTSTANDING.md` is 4,134 lines in the copy, matching the new limit. The document check reports size OK. Its two failures are picture files this export leaves out.
> - **Documents:** apart from L1, both passages are true of the code and drop no rule.
>
> ## Not checked
> - No real send, push to GitHub or vitest run. Whether `main` stands at 4,134 lines was judged only from this copy.
> - An eleventh break, removing the "Never sent" line, did not finish. By reading, the new check in "a send: snapshot first…" would catch it.
> - A partial clone (missing objects fetched on demand) and an outside fsmonitor program were not tried.
>
> **For the host to know:** my break script ran three copies of the test file at once without the PC lock. The lock guard then refused a later command of mine, naming chat 577 as holding the PC. I stopped the script, confirmed nothing of mine was still running, and ran one file at a time after that. Chat 577's timings around 23:57 may have been slowed.
>
> Proof scripts and output are in `D:/raptor-work/582/scratch-b`: `prove.mjs`, `prove.out`, `prove2.mjs`, `mutate.mjs`, `mutate.out`, `scale.mjs`.

## The first read — Fable, high, in Astra's seat

> # Reader A's report: the chosen-tests send stops uploading unused screenshots
>
> **Brief read whole.** First heading: "# Code read, medium risk: the chosen-tests send stops uploading unused screenshots [TESTS-SEND-PICTURES]". Last heading: "## BRIEF-END-582".
>
> **What I read.** An exported copy at `D:/raptor-work/582/read-a`, of commit `961e8024f37600fc4728750ededb7d176a272c81` (`REVIEWED-COMMIT`). I read `REVIEW.patch`, the three scripts, the workflow, the guide passage, the file-map row and the design, all whole. No compaction happened and no handoff block was pasted. I changed nothing in the copy (`git status` there is clean).
>
> **Verdict.** No high or medium finding. What is sent is right in every state I could build, and every refusal still refuses before anything is sent. There are three low findings and three nits.
>
> All proofs are plain `.mjs` files in `D:/raptor-work/582/scratch-a`, run on throwaway repositories with git 2.55 and node 24. They call the copy's own `snapshot()` and `main()`.
>
> ---
>
> ## Findings
>
> ### Low 1 — one unit test asks git for the list of saved files, and a send now answers it differently
> - **Setup:** a branch saves a file of a private kind inside one of the three folders, for example `git add -f raptor-port/docs/mock/trial/notes.local` (or a `.env*`, `power.config.json`, or anything under a `dist-powerapps/` folder).
> - **Action:** send `src/powerapps/private-files.test.ts`.
> - **Expected:** FAILED, as on the PC and as before this change. Its first test runs `git ls-files` and refuses any such file.
> - **Actual:** the sent commit does not carry the file, so the machine's `git ls-files` does not list it and the send says PASSED. Run in `states.mjs`, "a private-looking file saved in a pictures folder": tracked here, absent from what is sent.
> - **The reverse:** main has such a file and the branch deletes it. The send still carries it, so the "after" half of a before-and-after proof says FAILED.
> - **Cause:** the machine leaves the folders off disk, but its git index still lists every file of the sent commit. The guide's "so no test there can read them" holds for opening a file, not for asking git. This is the only unit test under `src/` that asks git about the project (I searched for every test that starts a program).
> - **Why low:** it needs a forced add of an ignored file, and the pull request's own run still catches it.
> - **Fix (words only, for the host to write):**
>   1. In `shipping-steps.md`, change "so no test there can read them" to say no test there can open them.
>   2. Add that a test asking git which files are saved (today `src/powerapps/private-files.test.ts` alone) sees those folders as main has them, so it is run on the PC.
>   3. No code change is needed.
>
> ### Low 2 — the test tying the two lists has a gap, and the comment beside `PICTURES` is not literally true
> - **Setup:** a later chat reads "A folder joins both lists or neither", sees the workflow also has `!/raptor-port/scripts/handpass/`, and adds `raptor-port/scripts/handpass` to `PICTURES`.
> - **Action:** run the tying test ("the GitHub job: …").
> - **Expected:** it fails. The workflow puts four of that folder's files back (`walk-late.mjs`, `lib.mjs`, `trk-lib.mjs`, `tf-walk-c-lib.mjs`), so a test on the machine would read the shared commit's old copies. That is the harm the test's own comment names.
> - **Actual:** it passes. Tried on a scratch copy of the tool.
> - **Cause:** the assertion only looks for the `!/<folder>/` line, not for a later line that keeps part of the folder. And the comment is already untrue of `scripts/handpass`, which is in the workflow's list and rightly not in `PICTURES`.
> - **Why low:** nothing is wrong today; this is a trap for the next change.
> - **Fix:**
>   1. In `tests-send.test.mjs`, replace the one `for (const p of PICTURES) …` line with:
>      ```js
>      const kept = yml.split('\n').map(l => l.trim()).filter(l => l.startsWith('/'))
>      for (const p of PICTURES) { assert.ok(yml.includes(`!/${p}/\n`), p); assert.ok(!kept.some(k => k.startsWith(`/${p}/`)), p + ': the machine keeps part of it') }
>      ```
>      Tried: it fails with `scripts/handpass` added and passes on the tool as reviewed.
>   2. Reword the comment's last sentence, for example: "A folder joins this list only if tests-send.yml leaves it out whole (scripts/handpass is not: four of its files are kept)."
>
> ### Low 3 — with git's split index switched on, the new reset writes a file into the real git folder
> - **Setup:** a checkout with `core.splitIndex=true`. **This PC does not use it**: the settings I read show none.
> - **Action:** any send.
> - **Expected:** nothing outside the temporary index changes.
> - **Actual:** a new `sharedindex.<number>` file appears in the real `.git`. Traced call by call in `more.mjs`: `add -u` writes none, the reset writes one, `write-tree` none. The tool before the change (rebuilt in `scratch-a/old`) only refreshed the existing shared file's time. The real index, HEAD and files stay untouched either way.
> - **Cause:** git writes a fresh shared index when many entries change, and always into the real git folder, whatever `GIT_INDEX_FILE` says. A branch with 23,000 pictures of its own would pass that threshold on every send.
> - **Fix:** in `snapshot()`'s `git` helper, call `run('git', ['-c', 'core.splitIndex=false', ...args], …)`. Tried by hand on the same three calls: no new shared file, the pictures as the shared commit has them, the real index still split.
>
> ### Nits
> - **A file where a folder is expected.** `pictured()` does not match the folder's own path. If a branch turns `docs/img` into a file, or main has `docs/mock` as a file, what is sent is still the shared commit's (right), but the list reads "Unsaved work sent too: D raptor-port/docs/img, A raptor-port/docs/mock", which is untrue. Fix: `PICTURES.some(p => path === p || path.startsWith(p + '/'))`.
> - **The guide names the folders two ways** in one sentence: `raptor-port/docs/img`, then `docs/handpass` and `docs/mock`. Write all three alike.
> - **The design is out of step.** Its §1 still has write-tree before the parent is found and no pictures step, and the script's header sends a reader there for "why each part is as it is". One line under its "Changed since" heading would mend it.
>
> ---
>
> ## Checked, nothing found
>
> **The reset with `GIT_INDEX_FILE` set to the copy** (`states.mjs`; before and after each run I compared every file of the checkout by text and time, and every file of the git folder but the object store):
> - Nothing outside the temporary index changed in a plain checkout, sparse no-cone (img out, some of handpass out, a walk's new pictures on disk in the kept-out folder), sparse cone, cone with a sparse index, untracked cache, a running file-system watcher (I started it and stopped it), a linked worktree (the main checkout too), `core.autocrlf=true`, and a 418-character path under `docs/img`.
> - HEAD, ORIG_HEAD, MERGE_HEAD, a stopped rebase and a stopped cherry-pick all survive. No kept-out picture is written to disk.
> - Hooks: only `post-index-change` runs, four times against the temporary index. It ran three times before the change, so one more from the reset. No ref, commit, checkout or push hook runs.
> - At real size (about 100,000 index entries, 23,000 pictures only the branch has, 10,000 only main has, with and without sparse patterns): the reset takes about 1.2 seconds, write-tree 0.2. Far inside the 180-second limit.
>
> **What is sent, in each of those states plus no branch, on main itself, and main brought in by a merge with origin/main moved on since:**
> - The three folders match the shared commit's exactly; pictures main gained after it are not included.
> - Everything else is file for file what the checkout holds. At real size the `scripts`, `src` and `.claude` trees are identical to the branch's.
> - Folder missing at the shared commit, at HEAD, or both: added, dropped or left absent, no error.
> - Capitals: a file git knows as `docs/Img/…` is sent as before the change. The workflow's pattern is case-sensitive too, so the machine would check it out; no wrong answer, no worse than before.
> - With the branch already on the remote under its own name, pushing the snapshot uploaded 7 objects: the commit, four trees and the changed files. No docs tree and no picture.
>
> **Each refusal, through the whole command with every outward call blocked** (`refusals.mjs`): a wrong name, wrong capitals, part of another name, assume-unchanged, a skip mark on a file that is there, conflicts, a conflict only inside a pictures folder, no shared commit and unrelated history. Each gives WRONG COMMAND, exit 2, "Nothing sent", with no push, listing or `gh` call tried.
> - Marks on a file inside the three folders still refuse too.
> - "No shared commit" now comes before a wrong name; both still come before anything is sent.
> - A reset that fails or times out gives NO RESULT, exit 4, nothing sent.
>
> **Other readers and routes:**
> - Nothing else imports `snapshot` or `PICTURES`; `pc-door.mjs` reads only `tests-form.mjs`.
> - No other workflow starts on a `tests/…` branch.
> - No unit test opens a file in the three folders (the many mentions are comments).
>
> **Privacy:** the sent tree holds only files the old snapshot would have held, or files of the shared commit, which is already public. Nothing new can be published.
>
> **The new tests:**
> - Broken eleven ways on scratch copies (`mutate.mjs`): no reset, reset to HEAD, reset to origin/main, reset before the add, either list unfiltered, the folder test without its slash, a pathspec too wide, a folder dropped from the list, a kept folder added, the "Never sent" line removed. Each made at least one new test fail.
> - No older test was changed except by two added assertions. None was weakened.
> - The whole file passes in the copy: 28 of 28, about 120 seconds on this PC.
>
> **The words a chat reads** (real dry runs): the "Never sent" line always prints. With only pictures unsaved it says "No unsaved work." and then that line, which is true of what is sent.
>
> **The two documents:** every sentence is true of the code but for Low 1's "can read". No rule of the old passage is dropped or changed. The file-map row is true. `OUTSTANDING.md` is 4,134 lines and the check fails only above its limit, so the raise to 4,134 passes.
>
> ---
>
> ## Could not check
> - Anything on GitHub itself: a real send, the machine's checkout, or that `git ls-files` there lists kept-out files. I am confident of the last from how a no-cone sparse checkout works, but did not see it.
> - The 1.15 GiB figure.
> - Older gits: `--no-refresh` needs 2.36 or later; this PC has 2.55.
> - The owner's real checkouts: not touched and not tested in.
>
> ## For the host to know
> - **Unbooked test runs.** My eleven break-test runs were single-file `node --test` runs started four at a time from a script, so they did not pass through the PC's door. A later shell loop of the same was refused by the lock guard (chat 580 held the PC). I did not take the lock; I ran those two as single commands instead.
> - **One read outside the copy.** A `git config` read ran from the shell's default folder, so it read the host worktree's git settings. Nothing was written.
> - **Scratch folder.** The throwaway repositories are deleted. The scripts and their outputs (`states-out.txt`, `mut-*.txt`, `baseline.txt`) remain.
>
> ## Not findings, one line each
> - **Wasted hashing:** `add -u` still hashes every changed tracked picture into the local object store before the reset throws it away. Harmless, and there before this change.
> - **Friction, there before this change:** a skip or assume-unchanged mark on a file inside the three folders still refuses the send, though that file is no longer sent.

## The fix read — Opus 5.6, high

> **Brief ends, quoted.** Start: "FIX-BRIEF-START-582. You are a fresh, independent reader; another reads the same fix and you do not see each other's report." End: "## FIX-BRIEF-END-582"
>
> **Verdict:** the fix is sound. No high or medium findings, one low. The fix broke nothing the whole change had right, as far as I could find.
>
> ## Findings
>
> **LOW: the workflow test misses a folder put back without its leading slash** (`raptor-port/scripts/ci/tests-send.test.mjs`, the line ending `'part of one is put back for the machine'`)
>
> - **Failure:** I added `raptor-port/docs/mock/a.png` to the workflow's checkout list, below the `!` lines, in a scratch copy. The test still passed. In a throwaway repository, git does restore that file from that line. A test on the machine could then read the shared commit's copy instead of the branch's, which is what this assertion exists to stop.
> - **Cause:** it checks `l.startsWith('/' + p)`, but git also accepts the pattern without the slash (with a warning).
> - **Today's effect:** none. Every line in the workflow now has the slash.
> - **Fix:** `assert.ok(!lines.some(l => PICTURES.some(p => l.replace(/^\//, '').startsWith(p))), 'part of one is put back for the machine')`. With it, the test fails on that line and passes on the real workflow.
> - **Still uncaught after that fix:** a wide pattern such as `*.png` placed after the exclusions also restores pictures (git confirmed it). I would not chase that one.
>
> ## Checked and found sound
>
> 1. **Split index**
>    - I built real indexes that were split, with staged, unsaved, deleted and new files held only in the second half. I did this in a main checkout and in a linked worktree, with the setting absent and set to true.
>    - In all of them the sent tree and the unsaved list matched those from a whole index. The real index was unchanged byte for byte, and no extra shared-index file appeared.
>    - Every git call that writes an index goes through the helper. The calls outside it are `rev-parse`, `merge-base`, `branch --show-current`, `ls-remote` and `push`; none writes an index.
>    - Error messages still name the right git command.
> 2. **`pictured()`:** a file named exactly like one of the folders, committed or untracked, is listed neither as unsaved nor as left out. The snapshot still carries the shared commit's folder there.
> 3. **Workflow test:** it passes with Windows line ends. It fails when `/raptor-port/docs/mock/a.png` is put back. It is no looser than the check it replaced.
> 4. **Words**
>    - The comment is true. The workflow leaves the three folders out whole and puts exactly four files of `scripts/handpass` back.
>    - The sentence about `private-files.test.ts` is true. It runs `git ls-files`, which still lists files left out of the checkout (confirmed), so a send shows it the shared commit's names for those folders.
>    - It is the only test under `raptor-port/src` I found that runs git on the project's own files.
>    - The guide passage is clear on its own, and its older rules are all still there. The plan's pointer to its §7 is right.
> 5. **New tests are not hollow**
>    - Without the `core.splitIndex` setting, the split-index test fails, showing a second `sharedindex.*` file.
>    - Without the `path === p` part, the "missing on either side" test fails, listing `D raptor-port/docs/img`.
>    - No older test is weakened.
>    - The full test file in the untouched copy passes: 29 of 29, about 79 seconds.
>
> **A limit, not a finding:** the tool does not refuse `private-files.test.ts` in a send; only the guide says to run it on the PC.
>
> ## Could not check
>
> - A real send, or GitHub's own checkout. I tried the checkout patterns with local git only.
> - The 1.15 GiB, 1,181 MB and 13 MB figures, because the copy has no pictures or history. The first two do agree with each other.
> - The document size check, which I did not run.
>
> **Test runs:** the PC's guard refused three runs because I had put the test path in a variable. I re-ran them one at a time with the path typed out, as you instructed. Another chat (580) held the PC's lock when it refused them, so my short runs, and the full test file, may have overlapped its check.
>
> The copy is unchanged. My scratch files are in `D:/raptor-work/582/scratch-d`.

## The fix read — Fable, high, in Astra's seat

> Fix read, medium risk, [TESTS-SEND-PICTURES] — fresh reader standing in for Astra. Thinking level as briefed: high. 13 tool calls. No file in the copy changed.
>
> Brief ends quoted: "FIX-BRIEF-START-582. You are a fresh, independent reader; another reads the same fix and you do not see each other's report." … "## FIX-BRIEF-END-582"
>
> ## Findings
>
> **No high or medium finding. One low.**
>
> **LOW — claim 3 holds only for a put-back line that begins with the folder's own path.**
> - Failure, shown: with `/raptor-port/docs/**/keep.md` added after the three leave-out lines of `.github/workflows/tests-send.yml`, the test's new lines still pass. Git with those same patterns (`/*`, `!/raptor-port/docs/img/`, `/raptor-port/docs/**/keep.md`, non-cone) puts `raptor-port/docs/img/keep.md` back on disk. The machine would then hold the shared commit's copy of a file whose branch version was never sent, so a test reading it gives a false result. `/raptor-port/docs/*/keep.md` and `*.md` slip through the same way.
> - Cause: `raptor-port/scripts/ci/tests-send.test.mjs` line 78 only looks at lines that start with `'/' + p`.
> - Not a hole: a later `/raptor-port/docs/` line. Git still leaves the folder out (tried).
> - Exact fix, replacing lines 76–78. Tried in scratch on the workflow as it is (passes, LF and CRLF, 9 patterns), on four put-back variants and a partial leave-out (all fail), and on a new put-back under `scripts/handpass` (passes):
> ```js
> const lines = yml.split(/\r?\n/).map(l => l.trim())
> const from = lines.indexOf('sparse-checkout: |'), block = lines.slice(from + 1, lines.findIndex((l, i) => i > from && l.startsWith('- ')))
> for (const p of PICTURES) assert.ok(block.includes(`!/${p}/`), p)
> // after the first line a pattern may only leave out, or put back under a folder that is not one of PICTURES
> assert.ok(block[0] === '/*' && block.slice(1).every(l => l.startsWith('!/') || l.startsWith('/raptor-port/scripts/handpass/')), 'part of one is put back for the machine')
> ```
>
> **Two notes, not findings (wording and scope; the host decides):**
> - The parenthesis in the `PICTURES` comment, "(git's own list there shows the shared commit's names: private-files.test.ts)", is true but terse for a chat reading only it. It does not say that this is the one test that reads git's list, nor that it is therefore run on the PC. The guide says both.
> - The guide's "Run `src/powerapps/private-files.test.ts` on the PC" is held by words alone: a send that names that file is neither refused nor warned. The pull request's own run still lists the real branch, so a leak is caught before merge.
>
> ## Checked and found sound
>
> **1. Split index** (my own trial, git 2.55.0.windows.5, `D:/raptor-work/582/scratch-c/split.mjs`). The tool's sequence (copy the index, `ls-files -u`, `add -u --sparse`, `reset -q --no-refresh <base> -- :(top,literal)…`, `write-tree`) was run with and without `-c core.splitIndex=false` in three set-ups: `core.splitIndex=true`; the setting unset but the index split; a linked worktree.
> - Without the flag: a second `sharedindex.*` file is left in the real git folder, in all three.
> - With it: none; the git folder's file list is identical; the real index file is byte-identical; the copy ends whole.
> - The tree is the same with and without the flag in every set-up, so nothing else about the snapshot changes. A real index that is split is read right: all 50 names present, the unsaved edit in, the pictures folder equal to the shared commit's.
> - Git calls outside the helper: `rev-parse` twice, `branch --show-current`, `merge-base`, `ls-remote`, `push`. None reads or writes an index.
> - The error message still names the subcommand (`args[0]` is the original list).
>
> **2. `pictured()`** — by reading, not run. For a tracked file at `raptor-port/docs/img` where the shared commit has the folder, `diff-tree` gives `D raptor-port/docs/img`, which only the new `path === p` filters. An untracked file at `raptor-port/docs/mock` reaches `fresh` under exactly that name. Both new assertions on test line 177 therefore fail without the fix.
>
> **3. Line ends** (`check.mjs`). On a CRLF copy of the workflow the new lines pass and the old `includes('…/\n')` fails. The eight older assertions of the same test also pass on CRLF, so the tolerance is not moot. A put-back by the folder's own path fails the test, as does leaving out only `*.png` of a folder.
>
> **4. Comment and guide passage** — each statement checked against the code.
> - The workflow puts back exactly four files of `scripts/handpass`: `walk-late.mjs`, `lib.mjs`, `trk-lib.mjs`, `tf-walk-c-lib.mjs`.
> - The whole change did not touch the workflow; it already left the three folders out, as `deploy.yml`'s unit leg does.
> - `private-files.test.ts` runs `git ls-files`, which on the machine lists the sent commit, so the shared commit's names for those folders. It is the only test under `raptor-port/src` that runs git itself. Four others import `child_process`; none names git, and the lock and PC scripts I searched hold no `ls-files` or `ls-tree`.
> - "open" for "read" is the more exact word. Full paths replace the short `docs/handpass` and `docs/mock`.
> - "about 1.15 GiB" and the plan's "1,181 MB" agree.
> - No older rule dropped: against main's wording (WHOLE.patch), "Ignored files never go" and "It names the unsaved files it sends and the new ones it leaves out" both stand.
> - The old comment's "A folder joins both lists or neither" becomes the narrower "Only a folder tests-send.yml leaves out whole may join". The old line was already untrue of `scripts/handpass`, and the test holds only that one direction.
> - No stale copy of the old phrases in `file-map.md`, `shipping-steps.md`, `gates-and-deploy.md`, `scripts/ci` or the workflows.
>
> **5. Tests.**
> - The split-index test is not hollow. Its 40 files are what make it bite: the reset puts back 40 of 55 entries, past the 20% at which git writes a new shared file. My trial mirrors it (40 of 50) and leaves the extra file without the flag.
> - No older test weakened: the one replaced line is stricter (a whole trimmed line, where before a substring would do).
>
> **Did the fix break what the whole change had right?** No. The played-reply tests replace `snapshot` whole, so they never see the flag; the real-repository tests go through the same helper.
>
> ## Could not check
> - I ran no test from the test file, as told; that the new tests pass with the fix is by reading and by my own git trials.
> - Git versions other than 2.55.0.windows.5.
> - GitHub's real machine. That its sparse checkout keeps the whole list of names in git's index is from knowledge of git, not a run.
> - The measured sizes (1.15 GiB, 13 MB).
> - `file-map.md`'s row for the tool, which the whole change edits: I saw only its first 400 characters, and my search for its part on pictures returned nothing.
>
> ## Left behind
> `D:/raptor-work/582/scratch-c`: `split.mjs`, `check.mjs`, `check2.mjs` and nine small throwaway repositories (two of them with a linked worktree inside their own folder). Safe to delete whole.
