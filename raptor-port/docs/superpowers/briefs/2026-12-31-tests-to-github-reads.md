# Grouped and slow tests to GitHub: the code reads, round 1, and what is done with each finding (31 Dec 26, chat 682)

Commit read: `5c155b4c24`. Orders and reports: `D:/raptor-work/682/read1/<reader>.brief.md`, `.report.md`. Readers: Astra 1 (the booking
path), Astra 2 (the sender), a fresh Opus (security, then the whole), Astra and a fresh Opus (the guides). Each finding is shown in
a failing test before its fix. High risk: the next round's readers get only the fixes: two Astras, and the Opus, since a
refusal and what goes public are touched.

## Taken: 1 to 11 fixed on 31 Dec, each with its failing test first
1. **(Astra 1 C, Astra 2 C)** A copy that names its host is sent away for break lists and full checks too, by its own `master`. In `door`: a copy's settings count for chosen unit test files alone (route `send`); any other kind keeps `{ run: true, why: 'copy' }`.
2. **(Astra 1 B)** After NO RESULT for a copy, the way back does not say which folder: run in the chat's own, it tests other code. `say.oneHere` takes the folder and both forms open with it; the sender gives the copy's `raptor-port`, the door its own folder's.
3. **(Astra 1 E)** A wait given up offers a public send even with `PC_ONE_FILE=private`. The word goes to `say.gaveUp`; with any word, and for a part of a file, no send is offered.
4. **(Astra 1 A)** `vitest run --root <another checkout>`: the send line is made for the folder typed in, not the one tested. `setup` gives the door vitest's own root. The two tests that start the real vitest with `--root` then need a small checkout of their own with a settings file.
5. **(Astra 1 D)** Other break runners (`breaks-standby-week-b.mjs` B3, `stk-breaks.py` C2) run a slow test file with no mark: refused, and the send would test the unbroken file. Count them first; mark each that starts vitest itself.
6. **(Astra 1 F)** The summary gives a chat's number to every line on `master`: `chatOf` leaves out `master`, `main` and `unknown`.
7. **(Astra 2 A)** `docs-guard.yml` may differ in a copy, yet `unitswitch.test.ts` reads every workflow: any difference under `.github/` is refused (stricter than the plan's gap (c)). An ignored `.env*` in the copy's `raptor-port` that vitest would load is refused by name.
8. **(Astra 2 B)** On Windows a file renamed only in its capitals goes under its old name: the copy's real names under `src` and `scripts` are compared, a difference refused.
9. **(Astra 2 F)** The summary counts a refused command and a given-up wait as sends, and their time too: the line says whether it was pushed; only those are sends, the rest are counted apart.
10. **(Astra 2 G)** `--chat 09` escapes the four of chat 9: the number is made plain.
11. **(Astra 2 E)** Only the 30 newest runs are looked at for full checks going: 100.

## The guides (Astra), all taken, to write
A. Before a send, check every changed and new code file for private matter; the real send publishes without waiting; a long difference is shown by the command it names. B. A file listed as left out or ignored that a test needs: run it from the copy on the PC. C. The three skills say "unit test files"; browser and Node tests keep their own routes. D. "One short file at a time" (AGENTS, codex-guide, shipping-steps): run one here only when it is the only one needed for this version; the whole group goes to the host. E. "One send" unless the sender says to split. F. The send example without `cd … &&`: the sender's whole path. G. Old words left: `shipping.md` §The loop and `shipping-steps.md` ("green locally", "one alone on the PC"), `bug-check-order.md` ("the touched tests on his PC"), `SUPERPOWERS-VENDORED.md`. H. "Two full checks" is any two unfinished runs of `deploy.yml`, quick and queued ones too.

## The guides (a fresh Opus), all taken, to write with Astra's
A. `shipping-steps.md`: "If anything in it must stay private, send nothing: run the files one at a time on the PC, a slow one with `PC_ONE_FILE=private`." B. **The tidy of 31 Dec weakened D4402** (`how-we-work-when-needed.md` §Walks and his PC, the one door's line): put back "When another chat holds his PC, the guard's refusal and the PC status point at once to Claude's cloud or GitHub, by the rules here for walks, scripts and tests, wherever one can take the job. No chat waits over 5 minutes (a finished desktop walk script, about 2½); it then goes there, or does other work and asks again;". Every other rule and number there stands. C. AGENTS, codex-guide, shipping-steps: "runs a single short test file here; several on one version, a slow one or a heavy check it names in its report". D. `SUPERPOWERS-VENDORED.md`, change 12, would bring the old rule back at a refresh: the D4851 wording, all four skill files named. E. A copy: every changed file is named, the difference printed or, if long, a `git show` line; a new file that is not code is never sent, `git add` or not, and is named as left out. F. "Reads every answer before it signs" has no method: a report naming unsent tests is unsigned until that same session has read the answers; give the tested `codex exec resume` command or say so. G. The skills: the order gives the chat's number and checkout; a helper that cannot push lists the files for its host. H. `gatelock.mjs`, `NO_ACCESS` and `ELSEWHERE`: "one at a time (each is a small job)" and "a unit test file" become a SHORT one.

The first full check's one red test, the Holidays form's scroll bar at five widths (`e2e/leavewar.spec.ts`), is not this change's: chat 675 split it on `main` the same night.

## Not taken
- **(Astra 2 D)** A place found free by the look that ends the five minutes is used, a second or so late. No harm: the place is free, and the wait is bounded.

## The security read (a fresh Opus, its probes in `D:/raptor-work/682/read1/opus-code/probe/`), all taken
S1. A `git replace` ref or a grafts file in the chat's checkout can make an unpushed commit look public, and the push sends its true history: every git call of a send ignores both. S2. A file only the copy's own `.git/info/exclude` leaves out was sent: that list counts too. S3. A new `.gitattributes` in a copy changes what is sent: refused, as a new ignore list is. S4. A folder swapped for a link between the check and the add: looked at again after the add. S5 (older than this job). With `push.followTags` on, a send pushes unpublished tags: `--no-follow-tags`. Its two other points, a rename in capitals and the other break scripts, were fixed before it came in (8 and 5).

# Round 2, the fixes alone (commit read: `0341c585b0`; orders and reports: `D:/raptor-work/682/read2/`)

## The rule lines (a fresh Opus): D4402's line whole again; four findings, all taken and written
A. The command that wakes Astra again named no model, level, sandbox or folder: the whole command stands in `codex-guide.md`, step 3, tried on 31 Dec (read-only, the copy's folder, the model and the level all held), and `shipping-steps.md` points to it. B. "No chat waits over 5 minutes" had lost "for a free PC". C. The helper's template spoke of the chat's number and checkout "from your order" with no blank for them: two blanks. D. When the project goes private, the `'send'` rows of the door's table must go too, not only the `'run'` rows: said in the steps and beside the table.

## The code (Astra 1, Astra 2, a fresh Opus on security): 11 findings; five were first-round faults alive beside their fixes
So the patching stopped (D4340): a fresh Fable found the cause and redesigned them, `docs/superpowers/plans/2026-12-31-tests-to-github-redesign.md`, its §"As built" at the foot. Each is
shown in a failing test first ("redesign 1a" to "5b", "redesign E").
1. **(all three)** The folder tested: a wait given up, and the shell guard for several files typed with `--root` and its kin, offered a send of the folder stood in. 2. **(Astra 1 C, Astra 2 D)** The
PowerShell way back ran on where its folder was gone. 3. **(Astra 1 A, Astra 2 E)** A break step of two test files in a helper's copy was sent away. 4. **(Astra 2 B)** Settings and new
workflows of a copy that the machine would not have. 5. **(Opus C)** A copy's private list kept elsewhere. 6. **(Opus A, Astra 2 A)** A clean-up push could publish tags. 7. **(Astra 1 F, Astra 2 H)** `c09`
branches not counted for chat 9. 8. **(Opus D, Astra 1 D, Astra 2 G)** "Never left the PC" said of what may have left; older lines counted as sends. Fixed by themselves: 9. **(Astra 1 E)** `find-polluter.sh` called
an unrun test clean. 10. **(Astra 2 F)** A test of round 1 lowered a path's capitals, and would have failed at random on GitHub. 11. **(Opus E)** The second look for links had no test.

# Round 3, the redesign alone (copies at `c2042d7ca4`; orders and reports: `D:/raptor-work/682/read3/`)

## The rule lines (a fresh Opus): no rule lost; five findings on wording, all taken
A. The refusal of several files said "public for a few minutes", and the wait given up said nothing: both say it stays public. B. A dry run lists unsaved work only; unpushed commits go too: the steps give the line that shows them. C. The command that wakes Astra left out a build's two other settings. D. "Step 3" of `codex-guide.md` named two places. E. With the door's rows switched off, a wait given up still offered a send: it reads the same table now.

## The code (Astra 1, Astra 2, a fresh Opus on security): three faults are still there after Fable's redesign
So nothing is patched: his D4870's step 3 (`docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md`, live since pull request 1115). **Each case below gets a failing test before any fix, and the tests stay.**
- **I. Which folder is tested, in the shell guard (reading typed text).** (a) A launcher's folder is lost once the inner command is read: `env -C <B> bash -c 'npx vitest run a b'`, `env -C <B> node node_modules/vitest/vitest.mjs run a b`, and a redirect standing before a trailing `--root` (`push-guard.mjs` 174-177, 308-312, 336, 392). (b) A guessed variable: `d=A; [ -d "$d" ] || d=B; cd "$d" && npx vitest run a b`, and PowerShell's `if (!(Test-Path $d))`: the guard knows the folder is uncertain and still gives its guess as the folder tested (125-157, 544). A plain absolute `cd` keeps its right send.
- **II. What a copy holds that must stop a send, or must not go out.** (a) **A private file can go public:** in a new folder that is only partly left out, `git ls-files -o -i --directory --no-empty-directory` names neither the folder nor the file (seen again by the host in a throwaway folder), so `src/new/mine.ts`, left out by the copy's own list alone, is sent; the same gap hides one both lists leave out. (b) A changed file the commit tracks, taken out of the copy's own index and left out there, is sent: changed files are placed before the lists are read. (c) A root `package.json`, and `raptor-port/.env.notes.md` (a note by its ending), are read by `unitswitch.test.ts` and not refused.
- **III. A break mark.** `PC_BREAK_RUN=1 npx vitest run a b` typed in a copy, or PowerShell's `$env:PC_BREAK_RUN='1'`: the guard sees the setting, the door reads the guard's own environment, and offers the send.

New, in the same places: **IV.** The printed send does not check the copy's folder name (`D:/x/copy$old` becomes `D:/x/copy` in both shells: another copy's code goes public); the way back does. **V.** `--copy .` gives a way back that says `cd "raptor-port"`. **VI.** A push unanswered, the look unanswered, then the clean-up's delete confirmed: it left, and is still written "unknown". **VII.** A line of this branch's own older code (`NO RESULT`, `pushed: true`, no `left`) reads as unknown: only this branch ever wrote such lines. **VIII.** The test "reads 3" gives no folder tested, so it passes with its protections taken out.
**The security Opus, the same day:** II (a) proven to a stand-in GitHub, the file's text read back from it, and **worse than before Fable's redesign**: `--no-empty-directory` was the builder's addition, and `--exclude-from`, which it replaced, kept the copy's own list out. The same with `core.excludesFile`, a hidden folder and deeper down; a file the commit's own rules hide there (`src/new/.env`, `x.log`) is neither sent nor refused nor named; a new `.gitignore` that hides itself passes too. Nearby cases of I: **(c)** `npx vitest run --dir <B>/src <one slow file>`: `setup` takes vitest's root for the folder tested, though the file lies under B; **(d)** `npx vitest run <B>/raptor-port/src/ui/a.test.ts <B>/raptor-port/src/ui/b.test.ts`, and the same by `../../`: `sendName` strips the folder in front, and this folder's send is offered. New: **IX.** `find-polluter.sh` can never pass `src/ui/msq-bell-oil-own-sqn.test.ts`, whose name is also part of its `.test.tsx` twin's: two files, refused. Older, not this change's: a plain send publishes code reached through a link under `src`.
Checked and right by all: the slow line, the four words, holds, break marks passed down, chat numbers, tags, the splitting of sends.

# Round 4, Astra's design as built (copies at `6e9ee9a751`; orders and reports: `D:/raptor-work/682/read4/`)

**Fault I is still there: D4870's step 4, so nothing is built until he has chosen.** The host put every claim to the real guard (`D:/raptor-work/682/r4-probe.mjs`) and looked where the shells really stand.
- **What is cured:** no wrong send. The guard offers none any more, and the readers found no line that sends another folder's code.
- **What is not:** the guard still works out from typed text in which folder the tests start, and gets it wrong. It now lets several files through where it believes they are counted, so what it misreads
  starts with nobody counting it. **The guard before this job refused every one of these** (the same file, the guard at `8457363f6d`). Proved, each allowed today though the tests start outside `raptor-port`:
  (a) `npm exec -- vitest run a b` in `raptor-port/src`, and `npm --prefix raptor-port exec -- vitest run a b` at the top: npm's `exec` stays where it was typed, only a script moves;
  (b) `cd . || cd raptor-port && npx vitest run a b`, `true || cd …`, `[ -d raptor-port ] || cd raptor-port && …`: the step is skipped;
  (c) PowerShell: `Pop-Location` inside an `if`, `Set-Location -Path:..`, `$where = Set-Location .. -PassThru`.
- **New, in the same guard, proved:** (d) an owner of the PC's lock that cannot be read lets several files through, at the top and with `CI=true` too (the early return was there before; what it lets by was refused before);
  (e) `CI` set in the chat's own environment, or as `ci` in `cmd /c "set ci=true&& …"`, is not seen; (f) `npx --offline vitest run a b`, typed in the right place, is refused.
- **From the source, not run:** (g) with a `vitest.config.*` beside the project's own settings the launcher (`booksItself` in `pc-door.mjs`) still says that the run books itself, and runs it without the lock (both Astras);
  (h) `pc-record.mjs` still falls back on the typed words where vitest names no files; the way back's test never runs the printed line for the refused file.
- **Astra 2, the sender.** Refuted on a real copy (`D:/raptor-work/682/r4-privacy.sh`): a marked private file whose capitals change is refused, both marks. Proved: a hard link to a file outside is sent (named, its text shown); an empty
  folder named `.env…` is not refused (nothing in it to send). Taken, not yet mended: a dry run says "Public from now on"; the summary's "Slow test files sent away" counts refusals; a push whose answer is lost, with the branch then found on
  another commit, is written as "did not leave" where nobody can know.
- **The guides' lines (a fresh Opus): five findings, all taken** (`guides6.py`; test "round 4"): the order every reader gets now says that a new test goes under `raptor-port/src/` and stays public; the way out of the guard's refusal is one command;
  a copy without its packages; a `.log` in `probe/`; three small untruths.
- **The security Opus: no way found for a copy made by the recipe to publish a file that a git hides.** None of its findings is one of the three faults. Not yet mended:
  (i) a chat's own send refuses code behind a link only while git does not have it: once added or committed it is sent, and called "no unsaved work" (`probe/own-link.mjs` in its copy, run again by the host; the code before
  this job had no such look); mend: look at every path that differs between the public parent and the finished tree; (j) seven safeguards that no test holds, by taking each out: a chat's own send's look at edited files, and its second look;
  `hiddenPaths` on a warning, on a cut answer, on an unreadable list of this PC; the chat's own `.git/info/exclude` asked of a copy; `filesIn`'s refusal of a link, whose test also accepts "sent";
  (k) a tracked file replaced by a folder of its name is refused in untrue words; (l) "Public from now on" before anything is public, as Astra 2, and a send that found no place never says that nothing left; (m) suspected: git slower than
  4 seconds is read by the guard as "in no checkout of this project".

# Round 5, the D4853 build (copies at `737501eb35`; orders and reports: `D:/raptor-work/682/read5/`; the two Opus readers reported by message)

Three Astras (guard and launcher, sender, guides) and two Opus (security with his rulings and weakened tests; guides). **The folder fault (fault I) is gone in every report, and no test was weakened without a ruling or a line of the plan.**
Taken, each with a test seen failing first ("round 5", and forms added to the D4853 tests):
- **Two whole names beside any other word passed the guard** (a part name, a folder, `--mode test`), from any folder; so on `main` too, but not what D4853 says. One count now, `wholeNames`, for the guard and the launcher; `vitest@latest`, `pnpm vitest` and names without `src/` with it.
- **The launcher** first asked whether a command books for itself, so `npm --prefi=<elsewhere>` started from its own folder: now last. It took a search for such words as a run; it said nothing of a `-t` filter.
- **The sender:** a hard link added to git and not saved went (looked at now against `HEAD` in the finished tree); a refused wrong copy printed a way back into that copy; `git show` pointed at the copy's git; "The code tested" where nothing ran
  (now "Whose code: …"); a git setting that lets a program read the folder was thrown away; a copy's own sender now gives the whole line to use.
- **`SET CI=1`** in capitals; an unreadable lock in a folder that books nothing.
- **Two tests that did not reach what they claim** (the copy half of "the real launcher and the real vitest"; the missing list of files).
**The guides, all done the same day (of (5) the when-needed line stays as it is: the two orders it works through carry the words):** (1) a helper in a worktree of this git uses that worktree's own sender with no `--copy` (`shipping-steps.md` "A helper's copy", the dispatching guide, the subagent guide and its implementer's order); (2) **a Claude
helper's shell starts every command in its chat's folder**, so the check sees it only after a `cd "<copy>"` in the same command (`shipping-steps.md`; the when-needed line; D4853's row; to be told to him: he was told only of one that "moved" there);
(3) `shipping-steps.md` "The PC's one door": several whole names in a folder GitHub cannot take are refused first too; "in a copy vitest prints this line whole" needs the launcher in front; "ends with the folder whose code was tested": the words are now
"Whose code: …"; (4) the when-needed line: "unless it goes through the launcher, which asks for a true reason"; (5) `re-review-prompt.md` lines 75–78, `how-we-work-when-needed.md` line 193 and the dispatching guide's example at line 201: a reader that
cannot push hands grouped or slow files to its host and signs after reading the answers; (6) `file-map.md`, the `pc-door.mjs` row: `exec` reads `asksItself` and `severalNamed` too.
**Found by the whole runs after it:** the one count took in test files that are nobody's project (a reader's own, elsewhere, with its own settings), which GitHub cannot take, and refused them with words that led nowhere. It counts the project's own only,
named from `src/` or from a folder in it; the others are held to what stood before (`push-guard` "read 2.1" and `pc-door` "exec with CI set…" stood red and are green, unchanged).

# Round 6, the mends of round 5 (copies at `72f533e4fc`; orders and reports: `D:/raptor-work/682/read6/`; the two Opus readers reported by message)

Three Astras and two Opus, as before. No test weakened without a ruling; no rule of the guides dropped.
- **THE GUARD, several whole names typed in forms it does not read** (Astra 1's A, the Opus's C and D; proved by the host on this build and on `main`'s guard: the same ones pass both): names in a variable or an array, joined by commas (PowerShell), in braces, fed by
  `xargs`, bare or `./`, `../` names typed inside `src/`, `npx -c "…"`, `yarn`, inside `$( … )` for the launcher. Not the folder misread again, but the same outcome; not mended: put to him. Counted (`forms4.mjs`, 3 days, 1,808 commands that ran vitest, this job's own trials
  left out): several whole names typed in one of these forms, none.
- **THE SENDER, two faults back beside their mends** (D4871, step 2: [FAILED-FIX-TRIAL] number 9; a fresh Fable, order `D:/raptor-work/682/fable3.brief.md`): *whose folder* (a copy's own sender with another `--copy`; git's given settings thrown away by the snapshot; a way back printed where git
  did not answer; and `raptor.host` typed for a worktree stops every chat's own send) and *a file with a second name* got between the look and the add. With them: a failing clean-up takes the answer. Tests "round 6: …", six, seen failing first; built after its design.
- **Mended by the host, each with a test seen failing first:** `vitest list` refused as a run; one file in two spellings counted as two; CI taken out in the command itself still refused; the refusal says a line number is not sent, and that GitHub may need more than one send.
- **The guides, mended:** the worktree sentence stood where it took the next one's meaning; a folder GitHub cannot take; one whole name uncounted elsewhere too; what the sender's check does not see; a result without `Whose code:`; every reader's order has the line, marked for the host where it
  cannot push; **a send takes the whole folder, so helpers that share one list their files and the host sends.** §Walks and his PC to 6,700 from 6,900.
- **Not taken:** a copy whose folder name holds a `$` (nobody makes one; the test program prints no line for it); two paths in other capitals of `raptor-port` (as on `main`; the forms above).

**The sender's redesign is built** as cleared (`../plans/2026-12-31-tests-to-github-sender.md`), 31 Dec 26: sixteen tests seen failing first or standing ("round 6", "round 6+"), whole files green after it (`ci/tests-send` 97, `pc-door` 105, `pc-line` 40; `push-guard` 142 before it, its files unchanged since). The checker's one addition to its section 4: a copy that is a full
clone (its own commit shared with `origin/main`) sends by its own sender, its own code, and the last line names it; the recipe makes none. **His question on the typed forms:** Astra, asked by him, 31 Dec: close the simple three (`npx -c`, `yarn`, and for the launcher a test command inside another), list the rest, then stop (`D:/raptor-work/682/ask-astra2.report.md`).

# Round 7, Fable's redesign of the sender (copies at `4a4cae7876`; orders and reports: `D:/raptor-work/682/read7/`)

Two Astras and one Opus. **THE SAME FAULT, whose folder, is back in narrow forms** (proved by the host on real throwaway folders, `D:/raptor-work/682/t-tests.mjs`), so by D4871, step 3: a fresh Astra alone, on extra thinking, a fresh Opus only checking; no mend by the builder. The cases its design must meet:
1. Standing in a shortcut (a junction) that leads INSIDE copy A (its `raptor-port`): the send goes through with no `--copy`, or with copy B named: the climb looks at the shortcut's parents before asking where it leads.
2. The copy's folder swapped for another chat's while GitHub is asked for its branches: the other's edit goes (the code before the redesign asked the copy's settings after that wait).
3. A way back or a correction that names the folder by the typed shortcut, turned to another folder since; and a correction whose folder name holds a `$`, which PowerShell and Bash fill in, so another copy is named (the door already prints no line for such a name).
4. A new code file of the chat's OWN checkout turned into a folder between the look and the add: code nobody judged goes (the copy has that check, the chat's own send not).
5. `unitTarget` (`pc-door.mjs`) still asks git in the shell's own environment: with `GIT_DIR` set to the checkout's own, the booking loses whose folder it is and lets a group run here as `no-route`.
6. The clean-up test makes no clean-up fail (removing an empty folder succeeds).
7. (The Opus, who did not meet cases 1 to 3 and says "not found again"; it proved 4 and 5.) Case 5 happens by itself in `git bisect run` and `git rebase --exec` from any worktree: git sets `GIT_DIR`.
8. Git's silence is still taken for "no" in the snapshot's own questions (`merge-base`; `cat-file` and `rev-list`): WRONG COMMAND, with words that send the chat to mend the wrong thing, where NO RESULT is due.
9. Safeguards no test notices when taken out: `trueRun`'s own `gitEnv()` (the only thing that keeps the shell's git variables from the push, the delete, the listing and `gh`); the wrap round the index's removal; in `whose` step 1, `!own.sends()` or the "same git" check alone; "nobody has judged it" in `copySnapshot`; the
   snapshot taking another send's settled answer.
**The guard's own (first found here, the builder's to mend, a test first):** `CI_OUT` is read of the whole command, not of the step it stands before (`env -u CI node --version && T`, `T && unset CI` pass; `(unset CI); T` and a commit message that holds the words pass; PowerShell's `env:CI` in small letters, `env -u FOO -u CI T` and `unset FOO CI` are refused); `vitest list --filesOnly` with no name and CI inherited is refused; one file in two spellings of its capitals counts as two.

# Round 8, Astra's redesign of the sender (copies at `1ed7492fc7`; orders and reports: `D:/raptor-work/682/read8/`; the host's runs: `D:/raptor-work/682/t8.mjs`, `t8d.mjs`)

1. **THE SAME FAULT, whose folder (both code Astras, apart; reproduced by the host).** Two shortcuts, one inside the other: `outside/current` leads to copy A, `A/exit` leads out of it. Typed in `outside/current/exit`, the send with no `--copy` goes through and tests the chat's code; so does one from `current/toB` that names copy B. One shortcut alone is caught. PowerShell keeps such an address; Git Bash gives
   the real one, so nothing is hidden there. The climb keeps only the first shortcut's parent and the last place. None of 314 real folders on his PC is reached through a link (the Opus's run). **By D4871, step 4: no fix is built; it goes to him.**
2. Not a fault (Astra 1's A): the same chat's other copy put in the named one's place before the first look is sent; that is the folder standing there when the send began. Another chat's copy is refused.
3. Small, reproduced: a copy whose `raptor-port` is itself a link is refused, but the way back named leads through that link.
4. Small, reproduced: a file deleted, then put back just before the tree is written, goes as deleted (the send names it, `D …`); `changed while it was read` is due.
5. The guard (the builder's): `false && unset CI; T` passes though CI stays; `unset CI; out=$(T)` and PowerShell's like are refused; `yarn test a b` passes, as the first screening does not know `yarn`.
6. The guides (the Opus): "a `.log` is left out" reads as harmless, and it stops the send; "every changed file is named" holds only for those that go. No rule dropped.
7. Astra on the guides (1 too, a third time): (a) after "the folder or its git changed … Send again", a blind second send takes whatever stands there now: the words should say to look which folder it is first; (b) the builder's order (`implementer-prompt.md`) tells every builder to send, though two that share a checkout may not (`dispatching-parallel-agents`);
   (c) `re-review-prompt.md` and `task-reviewer-prompt.md` do not hold the send line the recipe says every reader's order carries; (d) suspected: five slow files that need more than three groups get no smaller send, only "the pull request", which cannot test a copy's unsaved work (`pc-door.mjs`, the split; `shipping-steps.md` promises the exact line).
8. The Opus on the code (1 too, a fourth time, proved by it): (a) **this build's own, reproduced (`t8b.mjs`):** where a folder's capitals on the disk are not git's (an ordinary merge can leave it so), one new code file there and every send from the chat's own checkout is refused, "nobody has judged it", again and again; (b) older, reproduced: the sender started by the address of a shortcut to its checkout says nothing and ends with 0, the code of PASSED;
   (c) three safeguards held by no test that matter: the watch on `raptor-port` and `src`, the size and time of a copy's settings file, the refusal of a branch list cut short; twelve more overlap (`read8/opus-code/probe/mutate.mjs`). Its C and D are 5 above. No test weakened; built as the page says.
