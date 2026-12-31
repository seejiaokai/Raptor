# The redesign of what came back: grouped and slow tests to GitHub ([SMALL-TESTS-TO-GITHUB], his D4851; a fresh Fable by D4340)

31 Dec 26, chat 682. Its order: `D:/raptor-work/682/read2/fable.brief.md`. The second round's readers (two Astras, a fresh Opus) had found five faults of
the first round still alive beside their fixes. Opus builds from this; where the build differs, §"As built" at the foot says so. The answer, whole:

Design read, thinking level high. Nothing in the project changed; my probes are deleted.

## The cause: one, with five faces
Each fact (which folder is tested, is this a break run, what a copy may hold, whose chat, did it leave the PC) is worked out again at every place that speaks or acts. A place that is not told falls back to a permissive default: `process.cwd()`, "send it", "not on my list of names", "the text as typed", "not pushed". Round 1 corrected the places the readers named; the defaults stayed.

Probed here:
- `say.gaveUp` and the guard both print a `--copy` line for the folder stood in. The guard does so for `--root X`, `--root=X`, `npm --prefix X test` and `env -C X` alike.
- In a copy with the break mark set, `door('unit files')` is refused with a send; `break tests` runs.
- PowerShell `cd "gone"; next` runs `next` where it stands. `Set-Location -LiteralPath … -ErrorAction Stop; next` stops.

## The design
**1. The folder tested** is one value, `tested`, made only by the runner that knows it (vitest's root, `pc-record.mjs` `setup`).
- `pc-door.mjs`: `sendFrom` loses its default. For a `send` route `door()` reads `facts.tested` only; absent, it offers no send and answers as for a folder GitHub cannot take. `say.gaveUp` takes `tested`; its `sendFrom(process.cwd())` goes.
- `pc-places.mjs`: `startLightJob` hands `tested` to the job, and `turn` gives it to `say.gaveUp`. The never-read `dir: process.cwd()` in `askHere`, `enterHold`, `startHeavy` and `askSlow` goes.
- `push-guard.mjs`: the guard names a folder only for a step that plainly runs where it stands. One exported `MOVES` list in `pc-door.mjs` (plus `--chdir`) is tried on every word of the step, launcher words too; the guard's `OWN_SETTINGS` goes. On a hit `unitNeed` answers as for part of a name (`byVitest`), which ends in `say.uncounted`: run it plainly from the raptor-port it tests. No send line, no folder.
- The way back: one `say.go(dir, ps)` in `pc-door.mjs`, giving `cd "<dir>" && ` or `Set-Location -LiteralPath "<dir>" -ErrorAction Stop; `. `say.oneHere` and the guard's `ownLine` use it; `ownLine`'s own `go` goes. A name that fails `safe()` gets the folder's name and no pasteable line.

**2. Break run** is read once, by `breakRun(env)` in `pc-door.mjs`.
- In `door()`: `if (!from || from.copy && (route !== 'send' || breakRun())) return { run: true, why: 'copy' }`.
- `pc-record.mjs` uses the same function for its single file. A chat's own checkout gets the same answers as today.
- `find-polluter.sh` joins the `notRun` contract: keep `npm test`'s code and output; on 2 or 75 print the NOT RUN lines and stop with that code. Note it in `SUPERPOWERS-VENDORED.md`.

**3. The copy** (`copySnapshot`)
- a. One `place(path)` for every path in the copy that is not the commit's own. It replaces the four names and `mayDiffer`'s `.github/` clause.
  - SENT: CODE that nobody hides.
  - MAY STAY: `mayBeOld`; a `MADE` list (node_modules, dist*, .vite, test-results, results, playwright-report, probes/out); a visible new file at the top or in a new top-level folder, named as left out.
  - Anything else: REFUSED by name. So anything new or hidden under `raptor-port/` or `.github/`, and any hidden top-level file, stops the send.
  - This widens the plan's part 3, point 3, from tracked files to all. A patch file at the top still stops nothing.
- b. The copy's own git says what it hides: `git -C <copy> ls-files -o -i --exclude-standard --directory -z`, without the host's `GIT_DIR`. That covers `core.excludesFile` and a worktree. `--exclude-from` goes. A `--copy` that is not its own top level is refused.
- c. One git runner, made in `main` around `d.run`, puts `TRUE_HISTORY` on every call. Today only `copySnapshot` has it; the plain send's merge-base and all three pushes do not (by reading). One `toGitHub(args)` (`push --no-follow-tags --porcelain origin …`) makes all three pushes. `walk-send.mjs` (391, 506) and `pages-publish.mjs` (123) have the same bare pushes and should import it.

**4. A chat's number** is read by one `chatNumber(text)` in `tests-form.mjs`. Callers: `readCommand`, `full()` (`chatNumber(m[1]) === chat`), and `pc-report.mjs` `readNotes`, where "09" and "9" are two chats today.

**5. Did it leave** is one field, `left`: `no`, `yes` or `unknown`; `pushed` goes.
- In `send`: `unknown` on the line before the push; `yes` on status 0 or when the look shows the commit; `no` only when the look answered and the commit is not there.
- `unknown` ends NO RESULT, saying it may be public and how to look.
- `pc-report.mjs` reads it by one `leftOf(x)`: `x.left`, else by verdict (PASSED or FAILED is yes, WRONG COMMAND is no, the rest unknown). "Never left the PC" counts `no` alone; a new line counts `unknown`.

## What could go wrong
- **Ordinary checkout, worktree:** unchanged unless the line holds a `MOVES` word, which costs one plain rerun. `say.uncounted` still ends with the launcher line. `-r`, `-c` and `-w` mean other things to other tools: a false hit costs a rerun, never a wrong folder.
- **A caller that forgets `tested`:** no send is offered and the test runs here. That is quiet, so a source test must hold it.
- **Copy:** 3a refuses sends that went before (`.env.production`, a log under `raptor-port/`). The message names the file, and the WRONG COMMAND lines already give the way back from the copy. `MADE` must be tried on a copy made by the real recipe after an install, a build and a test run; a miss refuses aloud.
- **A copy exported from an older commit** runs its own older door. Only a new export cures it.
- **Older tools on the same record:** they ignore `left`, and their lines are read by verdict. Older senders' `c09` branches are now counted.
- **Shells:** PowerShell 5.1 and 7 take the `Set-Location` form, Git Bash the `&&`.
- **Private matter:** every change in 3 takes away from what is sent; none adds.

## The failing tests
- 1a `pc-door.test`: one file, vitest's root is not the program's folder, the wait is given up: the send line names the root's checkout. With no `tested`: no send line.
- 1b `push-guard.test`: `--root X`, `--root=X`, `npm --prefix X test` and `env -C X`, two files each: the refusal holds no `tests-send` and no folder. The plain line keeps its own.
- 1c `pc-door.test`, Windows: the printed PowerShell line for a folder that is gone ends non-zero and starts nothing. For `D:/a[1]` there is no pasteable line.
- 1d Source: no `process.cwd()` in `say` or `sendFrom`; `OWN_SETTINGS` and `ownLine`'s `go` are gone.
- 2a Copy naming its host, mark set: `door('unit files', two files)` runs, why `copy`. Unmarked: refused with the send. Own checkout, marked: today's answers.
- 2b `breaks.mjs` in that copy with a two-file break reaches DONE.
- 2c `find-polluter.sh` with an `npm` that ends 2 and prints NOT RUN: ends 2, prints it, never "all tests clean".
- 3a Copy with `raptor-port/.env.production`, a top `.env`, a new `.github/workflows/x.yml`, a new `raptor-port/src/x.json`: each refused by name. A recipe copy after install, build and a test run, with a patch file at the top: the dry run goes through.
- 3b A file hidden only by the copy's `core.excludesFile`, and the same in a worktree copy: not in the tree sent.
- 3c Recorded `run`: every push has `--no-follow-tags`; every git call of a plain and a copy send has `GIT_NO_REPLACE_OBJECTS`. Source: `'push'` once in each sender.
- 4 Four live `tests/c09-…` branches: `--chat 9` waits as full. Summary: `chat: "09"` and `"9"` are one chat.
- 5a Push fails and the look fails: `left: 'unknown'`, and NO RESULT says it may be public. Push fails and the look is empty: `no`.
- 5b Summary: a fieldless WRONG COMMAND never left; a fieldless PASSED is a send; `unknown` is under neither.

## Left out
- The guard working out the real folder from `--root` and its kin: reading typed text is what failed twice.
- In a chat's own checkout, a break runner's two-file step still gets a send line that would test the unbroken file. No verdict is falsified (`mustRun` calls it not run), and the brief says leave it.
- Checking `--commit` against the copy's `raptor.commit`, and the look-then-add race: not asked.

FIND 1 | NOT THE APP | raptor-port/scripts/pc-places.mjs startLightJob and pc-door.mjs say.gaveUp: the send is for the program's folder (probed)
FIND 2 | NOT THE APP | .claude/hooks/push-guard.mjs unitNeed: --root, --root=, npm --prefix, env -C get the stood-in folder's send (probed)
FIND 3 | NOT THE APP | raptor-port/scripts/pc-door.mjs say.oneHere: PowerShell `cd; …` runs on after a failed cd (probed)
FIND 4 | NOT THE APP | raptor-port/scripts/pc-door.mjs door: a marked two-file break step in a copy is sent away (probed)
FIND 5 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs copySnapshot: four .env names, new workflows unseen, one exclude file
FIND 6 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs: push --delete without --no-follow-tags; plain send and pushes without TRUE_HISTORY (new, by reading)
FIND 7 | NOT THE APP | raptor-port/scripts/ci/walk-send.mjs 391 and 506, raptor-port/scripts/pages-publish.mjs 123: pushes without --no-follow-tags (new, by reading)
FIND 8 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs full(): c09 not counted; raptor-port/scripts/pc-report.mjs: "09" and "9" two chats (the second new, by reading)
FIND 9 | NOT THE APP | raptor-port/scripts/ci/tests-send.mjs and pc-report.mjs: `pushed: false` on a lost reply; fieldless lines counted as sends
FIND 10 | NOT THE APP | .claude/skills/systematic-debugging/find-polluter.sh: a refused file is called clean

## As built (31 Dec 26, chat 682): where the build differs, and why
- **1, the guard.** `MOVES` (with `--chdir`) decides whose code several test files are; `OWN_SETTINGS` stays beside it, for it answers another question,
  whether a run hides itself from the count: `npm --prefix <a checkout> run build` counts itself today, and folding the two into one refused it. A hit is
  `seen.moved`, with its own words in `say.uncounted`.
- **1, the folder.** `door()` reads `tested` for a send and `cwd` for the other kinds, whose way (the pull request's own run) is the same from any folder.
- **1, the way back.** One `say.go`: `cd "…" || exit 1; ` and `Set-Location -ErrorAction:Stop -LiteralPath "…"; `. Not `&&`: the guard puts it before a
  chat's own text, where `cd x && a; b` would run b somewhere else. `safe()` takes `~` too, which means the same inside quotes in both shells.
- **3b.** Both gits are asked, the checkout's and the copy's: what either leaves out is left out. Empty folders are not listed.
- **3c.** `pages-publish.mjs` keeps its own push: it pushes from a folder it has just made, with no tag and no history of this PC. `walk-send.mjs` takes `toGitHub`;
  what it believes of git's history is as it was.
- **5.** Older code's NO RESULT, with no word of its own, reads as not known.
- Left out as designed: a break runner's two-file step in a chat's own checkout, and checking `--commit` against `raptor.commit`.
