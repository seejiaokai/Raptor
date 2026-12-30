# How a cure could fail: the checking Opus's list, written before it saw the design ([SMALL-TESTS-TO-GITHUB], D4870's step 3)

31 Dec 26, chat 682. **Each PROVED line is a case the build must pass, with a test of its own** beside "trial I" to "trial VI". Its order: `D:/raptor-work/682/checker.brief.md`. Whole:

**Part 1: how a cure could fail.** I read an exported copy at high thinking and saw no design. A = checkout typed in, B = another checkout, C = helper's copy naming A as host, T = `npx vitest run a b`. PROVED = I ran it on today's code or on git 2.55; SUSPECTED = from reading only. Probes to rerun in Part 2: `D:/raptor-work/682/design/checker/probe/` (`guard.mjs`, `copy.mjs`, `rest.mjs`, `twins.mjs`).

**I. Which folder is tested**
1. PROVED. A plain-letters `cd` on an arm that never runs. All of these run in A, yet the guard offers B's send:
   - `[ -d /none ] && cd B; T`
   - `if …; then cd B; fi; T`
   - `cd A || cd B; T`
   - `cd B | cat; T`
   - `cd B & T`
   - `f(){ cd B; }; T`
   - PowerShell `if (…) { cd B }; T` and `try { … }`

   `lost` is empty in every one, so a cure that only withholds the send when the folder is `lost` passes case (b) and fails here.
2. PROVED. Launcher spellings outside `MOVES`: `env -C"B" T` (joined), `env --chd=B T`, `pwsh -WorkingDirectory B -Command "T"`, `pwsh -wd B -c`. Each offers A's send. One more name on the list misses the next one.
3. PROVED. The reported cases still stand: `env -C B bash -c 'T'`, and `T > out.log --root B`.
4. PROVED. One name in A and one under B (`a.test.ts "B/…/b.test.ts"`) offers A's send for both. A cure that checks only the first name, or only "all elsewhere", misses it.
5. PROVED. In the runner, `--dir B/src` with one slow file gives A's send though the file lies under B. By reading, `say.gaveUp` and the several-files path take the same `tested`. The cure must reach all three.
6. PROVED today, so it must survive: `cd "B" && T`, plain T in C, and T with A's own absolute names each give the right send. "Any `cd`" or "any absolute name" means no send would break ordinary use.
7. SUSPECTED. If the cure compares vitest's file paths with its root as text, then `d:` against `D:`, `/d/…`, a junction or an 8.3 name makes a checkout look foreign. It then gets no send, and several files ask for the whole PC.
8. SUSPECTED. If an uncertain folder becomes "let through, the runner asks", an older checkout with no booking code runs several files uncounted and unlocked. Today it is told to take the lock.

**II. What a copy holds**
9. PROVED. `src/new/mine.ts`, hidden by the copy's own list, is sent. So is `src/new/deep/mine.ts` beside a plain file, and `src/new/.env` there is neither sent, refused nor named.
10. PROVED. Dropping `--no-empty-directory` does name these. Listing every hidden file singly also names `node_modules/p/.gitattributes`. If that list feeds today's "new list of what git leaves out" refusal, copies are refused after an install. Speed over a real `node_modules`: not measured.
11. PROVED. `check-ignore` traps: `-v` also prints files a `!` rule keeps, and `--no-index` also reports tracked files. Either refuses or drops ordinary code.
12. PROVED. **The recipe itself makes state II(b).** `git add -A` skips what `.gitignore` names, so this recipe copy has 162 commit-tracked files outside its index and left out (all under `docs/handpass`, `docs/img`, `docs/mock`). Refusing any tracked file the copy leaves out refuses every recipe copy. The rule must cover changed files only.
13. PROVED. II(b) as reported is sent. So is its deletion twin: a file removed and left out goes as a deletion.
14. PROVED. A private edit marked `--skip-worktree` or `--assume-unchanged` in the copy is sent. The ordinary send refuses both marks.
15. PROVED. `raptor-port/.env.notes.md` goes unnamed. A top `package.json` is only named as left out. The test reads any `.env*`, `package.json` and `vercel.json` in both folders, so two exact names are not enough.
16. PROVED. `MADE` matches by beginning: a new `raptor-port/dist-setup.ts` is neither sent, refused nor named.
17. PROVED. Already refused: `raptor-port/out.log`, `raptor-port/report.txt`. A stricter rule must still name the file and give the way back, and pass a copy after install, build and a test run.
18. PROVED. An ordinary send publishes code through a junction under `src`. If cured, a checkout itself reached through a link must still send.

**III. A break mark**
19. PROVED. In C the send is offered for the mark in front, `export`, `$env:…`, `$Env:pc_break_run` and `cmd /c "set …&& T"`. A cure reading one or two forms fails.
20. PROVED that these unmarked runs get their send now and must keep it: `PC_BREAK_RUN= T`, `env -u PC_BREAK_RUN T`, `$env:PC_BREAK_RUN=''`, `Remove-Item env:…`, and an unexported `PC_BREAK_RUN=1; T`. By reading, `programSetting` stores '1' whatever the value, so the emptied form will look marked.
21. SUSPECTED. With the mark honoured, the guard's words become "GitHub cannot take this folder", which is false. The break run must still have a way to run, through `exec`.

**The rest**
22. PROVED. IV: the host's folder is unchecked too (`D:/x/host$old`), not only the copy's. SUSPECTED: `safe()` refuses `(`, `,` and `é`, harmless inside quotes, so such folders lose their line. They need words instead.
23. PROVED. VI has a twin: push lost, the look answers "not there", then the delete is confirmed. It is written `no` and said "did not go through", though it was public. The spoken verdict is fixed before the clean-up, so curing only the record leaves the words wrong. A refused delete ("stale info") proves nothing. SUSPECTED, VII: old code also wrote `pushed: false` on a lost reply, so only `true` may be believed.
24. PROVED. IX is wider than `find-polluter.sh`. `msq-bell-oil-own-sqn.test.ts` is the only such name of 1,695. Asked with `PC_ONE_FILE=no-result` or `private`, the door refuses it as two files. So after NO RESULT the printed way back is refused as well: a required test with nowhere to run.
25. SUSPECTED. Mixed versions. A copy's door prints a line for its host's sender. If the cure adds a needed flag, or drops the text `--copy` that `sendFrom` looks for, older copies get WRONG COMMAND or no send. A newer copy with an older host still publishes by the old rules, so II's protection must sit in the sender.

**For Part 2, I will refuse if** any of 1, 2, 4, 5, 9, 12, 13, 19 or 24 still fails, or if 6, 17 or 20 stops working.

**Not checked:** real vitest (no packages here; the runner was driven with a stand-in), Linux, a real GitHub push.

FIND 1-4 | NOT THE APP | .claude/hooks/push-guard.mjs
FIND 5 | NOT THE APP | raptor-port/scripts/pc-record.mjs `setup`
FIND 9 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs `copySnapshot`
FIND 13-16 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs `copySnapshot`, `place`, `MADE`
FIND 18 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs `snapshot`
FIND 19 | NOT THE APP | .claude/hooks/push-guard.mjs
FIND 22 | NOT THE APP | raptor-port/scripts/pc-door.mjs `say.send`
FIND 23 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs `send`
FIND 24 | NOT THE APP | raptor-port/scripts/pc-door.mjs `say.oneHere`, .claude/skills/systematic-debugging/find-polluter.sh

# Its verdict on Astra's first answer (`../plans/2026-12-31-tests-to-github-redesign-2.md`), 31 Dec 26: refused, on one clause

**REFUSE**, on one clause, B5. The rest ends the faults, subject to the conditions below.

**The state it fails in.** A recipe copy with the reader's own files at its top: `fixes.diff`, `report.md`, a `probe/` folder.
- B5 permits only export omissions, withheld documents and recognised generated outputs. It removes the exemptions for new top-level folders and Markdown, and refuses the rest. §6 calls this a chosen loss, so letting these files through changes the design.
- PROVED: such a copy goes today, with its extra files named as left out. This folder is one: it holds `fixes.diff`, `DESIGN.md` and `probe/`.
- PROVED: two tests that pass today require it. "a copy: its code goes exactly as it is there" has `change.diff`, `report.md`, `probe/p.mjs`, `raptor-port/docs/new.md`. "redesign 3a" has `fixes.diff`, `probe/x.ts`, `dist-mine/`.
- The plan's part 3 says "a reader's patch file stops nothing".
- As written, readers' copies in this usual shape could not send, and their tests return to the PC. That undoes D4851 for helpers.

**My list, 1 to 25**

| Cases | Result |
|---|---|
| 1, 2, 3 | Ended: the guard offers no send, and the runner speaks for its own folder. |
| 4, 5 | Ended: every resolved file is checked, and the one decision reaches the timeout words. |
| 6 | Kept, from the runner. |
| 7 | Open: condition 2. |
| 8 | Open: condition 1. |
| 9, 13, 14 | Ended. PROVED for 9 and 13: `check-ignore --no-index`, asked name by name, caught both hidden files, `src/new/.env`, `.env.notes.md` and the file taken out of the index. By reading for 14: the copy's index no longer decides, so a marked file is compared and shown. |
| 10, 11 | Open: conditions 3 and 4. |
| 12 | Ended: only differing files are asked about. |
| 15, 16 | Ended. |
| 17 | Passes after an install, a build and a test run if condition 3 is met. Fails with a reader's own files, as above. |
| 18 | Ended. Its other half is open: condition 2. |
| 19, 20 | Ended: the child's real environment decides. |
| 21 | Open: condition 6. |
| 22, 23 | Ended. The spoken words are open: condition 8. |
| 24 | Open: condition 7. |
| 25 | Ended for the sender, and a compatible host is required. |

**The reads page.** I, II, III, IV, V and VII are ended by reading, with II's means proved. VI needs condition 8, IX needs condition 7. VIII is a test to write.

**Conditions, each testable**
1. **Guard.** Several whole names typed where vitest finds no settings stay refused. That means the project's top (`npx vitest run raptor-port/src/a.test.ts raptor-port/src/b.test.ts`), `raptor-port/src`, and a checkout with no booking code. PROVED: part names in those three places are let through today, so treating whole names the same way opens an uncounted run. With `CI=1` they stay refused too.
2. **Same folder** is judged by real path, not by text: `d:` and `D:`, `/d/…`, and a checkout itself reached through a junction all keep their send. A mismatch only withholds the send: one short test file outside the project still runs here.
3. **Walk.** It passes over `node_modules` (a linked one too), build outputs and the three picture folders. A package's own `.gitattributes` or `.gitignore` in there refuses nothing.
4. **`check-ignore`.** Exit 1 means "none hidden" and is no failure (PROVED). If `-v -n` is used to prove the answer whole, a `!` pattern means not hidden (PROVED). An excludes setting that points at a folder gives exit 1 and no warning (PROVED), so watching for warnings does not find every unreadable list.
5. **A chat's own checkout** still sends, as today, with an edited or new `scripts/handpass` walk script, an edited `.gitignore`, a private `.env.powerapps.local`, a log and loose notes (PROVED that it goes now; the private file and log are not sent). §5's "script omitted by the sparse checkout" must be a copy's test only. Files are compared after git's line-ending conversion: `autocrlf` is on here.
6. **Marks.** A marked group in a copy still runs by taking the PC through its own booking, for every break script, with no new "authorised parent" needed. "redesign 2a" holds this. Its line on a chat's own checkout must change, because it expects today's send.
7. **IX.** Shown on the real vitest with this project's two settings groups: `msq-bell-oil-own-sqn.test.ts` alone runs one file, here and by the printed way back. The design names no means, and I could not try one.
8. **VI.** The last line said agrees with what is recorded after the clean-up, including when the look answered "not there" and the delete was then confirmed.

**Is it the simplest complete fix?** No. These could go without letting a fault back:
- C's parent deciding first, and restoring files on interruption, across some 17 scripts. Withholding the send from a marked child ends III.
- The full disk walk for a chat's own checkout, which only needs the link check. Reading this copy's 14,761 files took 32 s cold; git's own comparison took 8 s.
- B6's rebuild from inspected bytes and repeated source checks. Today's second look for links already has a passing test.
- A general one-file selector: one name of 1,695 overlaps.

**Impossible or untrue?** Nothing impossible found. Its claim about git's grouped listing is true: I reproduced it. IX is unproved.

**Not checked:** real vitest (not installed here), Linux, a real push, the design's Linux ignore-list warning.

Probe: `D:/raptor-work/682/design/checker/probe/part2.mjs`.

FIND 1 | NOT THE APP | DESIGN.md B5: a reader's copy with a patch, report or probe folder at its top cannot send
FIND 2 | NOT THE APP | .claude/hooks/push-guard.mjs: part names of several test files typed at the project's top, in `raptor-port/src` or in a checkout with no booking code are let through uncounted today

# Its verdict on the amended design (`../plans/2026-12-31-tests-to-github-redesign-3.md`), 31 Dec 26: accepted, nine conditions

**ACCEPT**, with nine conditions. I found no state in which one of the three faults, or an ordinary way of working, must fail with the design built as written. Conditions 1 and 2 are the closest: the design's own words disagree there, and its own tests decide.

I wrote section 2's six steps as a small program and ran copies made the recipe's way through it (`D:/raptor-work/682/design/checker/probe/part3.mjs`, `part3b.mjs`). PROVED means shown there. The rest is by reading.

**My list and cases I to IX**

| Cases | Result |
|---|---|
| 1 to 5, I | Ended. The guard prints no send, and `unitTarget` judges the files vitest resolved. |
| 6, 7 | Kept, by real path. |
| 8 | Ended. Being counted now needs proof, with the PC free too. |
| 9, 11, 13, 14, II(a), II(b) | Ended, PROVED. Hidden files, removed files and skip-worktree edits stop at step 3; the plain neighbour is sent. |
| 10 | Ended, PROVED: a package's own ignore lists are never reached. |
| 12 | Ended, if condition 1 is met. |
| 15, 16, II(c) | Ended, PROVED, capitals too (`.ENV.x.md`). `dist-setup.ts` is refused, `dist-mine/` passes. |
| 17 | Ended, PROVED. A copy installed, built and tested, holding every reader's file the design names, sends its code and nothing else. |
| 18 | Ended: the link check is shared by both sends. |
| 19, 20, 21, III | Ended. The child's real environment decides, and marked runs book for themselves. |
| 22, 23, 25, IV to VIII | Ended. |
| 24, IX | Ended. PROVED: after the rename no name overlaps another, and `msq-guard-rollcall.test.ts` still counts its eleven files. |

**What is new**
- **1A.** I found no run of several files that is refused today and left uncounted by the design. It also closes today's gap for part names at the project's top.
- **Six steps.** Two files reach the wrong step if the words are read to the letter: conditions 1 and 2.
- **A mark in a chat's own checkout.** The ordinary break scripts keep working. A step of two files, refused today, now takes the PC. `breaks.mjs` still asks before it breaks anything, so its lists still go to GitHub's break job.

**Conditions**
1. **A missing picture is never step 2.** The recipe leaves out every picture, wherever it lies. PROVED: with "missing … project inputs" read to the letter, a missing `raptor-port/src/ui/logo.png` refuses an untouched copy. It belongs to step 5. A changed picture under `src` or `public` is still refused. Test: row 12 with a picture outside the three picture folders.
2. **The two `.local/*.tsbuildinfo` files are accepted before step 3.** PROVED: `.gitignore`'s `*.local` hides them, so step 3 would refuse every built copy. Test: C3 after a real build.
3. **Doubt comes from where the folder change stands, not where the run stands.** These go through today for part names (PROVED) and must still, for whole names too:
   - `cd raptor-port; T`
   - `cd raptor-port`, a new line, then `T 2>&1 | tail -20`
   - `(cd raptor-port && T)`
   - `timeout 600 T`
   - PowerShell `cd raptor-port; if ($?) { T }` and `Set-Location "…"; T | Select-Object -Last 20`

   PowerShell 5.1 has no `&&`, so its forms matter most.
4. **A launcher or npm option that can change the folder counts as unknown unless it is followed.** `env -C"<older checkout>" T` (joined) and `npm --prefix <older checkout> test a b` must be refused, not judged by the folder typed in. PROVED: the joined `env` form goes through today for part names.
5. **Only runs that may hold several files need the proof.** One whole file name stays a small job wherever it is typed, as today.
6. **Readers are told the list.** Today any new top file or folder is left behind. PROVED: `check.mjs`, `notes.txt`, `shot.png` and `probes/` at the top would now be refused. My own order allowed probes "in your folder" and named no `probe/`. The recipe must say where probes and reports go, and the refusal must say "move it into `probe/`".
7. **Hidden files a reader leaves are named with their cure.** `probe/out.log` is refused today and stays so. New: `.claude/settings.local.json`, which this PC's own git ignore list hides (PROVED), is passed over today and would be refused. The words must say it can be taken out of the copy.
8. **The record gives a marked group its own reason.** Anyone can type the mark, and it now takes the whole PC in either checkout, so the report must show "break run", not "GitHub cannot take this folder". Test: `breaks.mjs` with two test files in a chat's own checkout is still sent to GitHub's break job before any file changes.
9. **Turned-round tests are all named, not only C6's.** Every guard test that expects a send for several files now expects none. D4503 wants each named in the closing report with the decision that allows it.

**Is it the simplest complete fix?** Nearly. The parts I called too much are gone: the parent's permission for break runs, the disk walk of a chat's own checkout, the rebuild from captured bytes and the file selector. One part could still go without letting a fault back: checking every configured ignore list for readability. It is small and harmless.

**Costs he should know**
- A changed walk script in a helper's copy now stops that copy's send.
- A stray top-level file does too.
- Each is named, and the tests can still run here.

**Impossible or untrue?** Nothing found. The complete-answer form of `check-ignore` works as described: four fields a name, exits 0 and 1, `!` meaning visible (PROVED). Your vitest facts agree with the rename.

**Not checked:** the real vitest, Linux, a real push, a real installed copy, and which pictures the public commit holds outside the three folders (this export has none).

FIND 1 | NOT THE APP | .claude/hooks/push-guard.mjs: `env -C"<folder>"` with part names of several test files is let through uncounted today when that folder has no booking code
