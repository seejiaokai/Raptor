# The old way with the extra check ([SMALL-TESTS-TO-GITHUB], his D4853, after D4870's step 4)

**Since then, his D4854 (31 Dec 26), which replaces D4853:** three more ways of typing are closed (`npx -c`, `yarn`, and for the launcher a test command inside another command); the rest are listed in `../../shipping-steps.md` as known gaps and left open.

31 Dec 26, chat 682. His words and what he was told: `../briefs/2026-12-31-tests-to-github-his-words.md`, 9. The faults: `../briefs/2026-12-31-tests-to-github-reads.md` §"Round 4". It replaces section 1.A of
`2026-12-31-tests-to-github-redesign-3.md` (what the shell guard lets through) and conditions of its checker that rest on it; the rest of that design stands as built.

Files it changes: `.claude/hooks/push-guard.mjs`, `raptor-port/scripts/pc-door.mjs`, `raptor-port/scripts/pc-record.mjs`, `raptor-port/scripts/pc-report.mjs`, `raptor-port/scripts/gatelock.mjs`,
`raptor-port/scripts/ci/tests-send.mjs`.

Why it holds where the redesigns did not: the guard no longer asks in which folder the tests start. Two or more whole names are refused whatever the answer is, so no way of typing a folder can defeat it.

## 1. The guard (`push-guard.mjs`)

1. The file goes back to how it is on `main` (`8457363f6d`): `doubt`, `ties`, `tied`, `firm`, `unit`, `startsElsewhere`, `uncountedFor`, `slashed` and `realDeps.books` go. Kept from this job, none of them a guess about whose
   code is tested: `say.go`; the options of `npx` that take a value; `/d` after cmd's `cd`.
2. Two or more whole unit test file names need the whole PC again (`held('unit files')`), wherever they are typed. The door answers in words (`say.grouped`, asked with `facts.typed`): how a send is written from a chat's own checkout
   and for a helper's copy, that its last line says whose code was tested, one file at a time, and the launcher with a true reason. No send line, no folder and no file name in it is worked out from what was typed.
3. The exact line, for whoever wants it: the same command with the launcher in front and no reason. The launcher is a program that has started, so it knows the folder it stands in. With no
   reason it lets two or more whole test file names through only when both hold: after any `cd … &&` it opens with, the command is one the launcher reads whole and plainly (`npx vitest run …`, `vitest run …`, `npm test …`,
   `npm run test …`), with no word that moves it or names other settings (the door's `MOVES`); and the folder it then stands in is a `raptor-port` whose settings load the booking. There the test program asks the door itself: it
   refuses with its own line, made from its real files, or, where GitHub cannot take them, has the PC to itself. Every other form with two or more whole names is refused without a true reason (`gatelock.mjs` `exec`), in the same
   words as the guard: a short list of what is known to ask, so an odd form is refused instead of slipping through. Known and left, told to him in the closing report: names inside a script file, or made while the command runs,
   which neither the guard nor the launcher reads. The guard says so in words.
4. One whole name, and names in part, a folder or `--changed`, pass as on `main`. A wrong folder leaves them uncounted: of names in part, a folder and `--changed` he was told so; of one whole name he was not, and the closing
   report tells him before his "merge live".
5. `CI`: seen however cmd's `set` spells it, and where the chat's own environment has it (not on GitHub's machines or in Claude's cloud). With it several files named in part are refused, as they are today with `CI=1` typed.
6. A lock whose owner cannot be read lets no several-file run through that would not be counted.

## 2. The door and the record (`pc-door.mjs`, `pc-record.mjs`, `pc-report.mjs`)

1. `booksItself` says no where a `vitest.config.*` or a `vitest.workspace.*` beside the project's settings would be read before them.
2. Where vitest gives no list of its own, the typed words are never taken as the files a send names.
3. The morning summary's line on slow files says "Refused here", for it counts refusals.

## 3. The sender (`tests-send.mjs`)

1. It asks where it was typed: the nearest folder at or above the shell's that holds a `raptor-port/src`. Where that is a project folder of another git than the sender's own (a helper's copy, made by the recipe or not, with settings,
   with none, or with no git at all), a send with no `--copy` is refused, with the words to add; so is one whose `--copy` is another folder. `raptor.commit` only fills in the words. Another checkout of the same git (a chat's worktree) goes
   through, for a chat's background shell starts in the folder the chat was opened in, not in its worktree. Missed: a helper that first moves to its chat's folder (told to him), and a helper whose copy is such a worktree (the closing
   report tells him). For both there are the exact line in the helper's order and point 2.
2. The last line of every send that got as far as a snapshot names the folder whose code was tested.
3. A chat's own send looks at EVERY path that differs between the public parent and the finished tree, committed or not, and refuses one that is a link or stands behind one.
4. A file with a second name elsewhere on the disk (a hard link) stops a copy's send, and a chat's own for a file not committed.
5. An empty folder in a copy named as a protected file (`.env…`) stops its send.
6. Words: what will be public is said as such before the push, and "public from now on" only after it; a send that found no place says that nothing left; a push with a lost answer whose branch is then on another commit is unknown, never
   "did not leave"; a tracked file replaced by a folder is called that.

## 4. Tests, each seen failing first

- Every form of round 4 (`r4-probe.mjs`), every form in "redesign 1b", "build 2", "trial I" and the checker's 1, 2 and 4: two whole names are refused in both shells, with the PC free or not, with no `tests-send.mjs" --chat` line that
  names a folder. This turns round "build 2", "last 3.7" and "several unit test files…" back to what `main` expects (D4853).
- One whole name and names in part pass, from any folder.
- The launcher with no reason, given two whole names: at the project's top, in `raptor-port/src`, in a folder of older code and after a `cd` there; and in its own `raptor-port` with `--config`, `--no-config`, `--root`,
  `npm --prefix`, `env -C`, `bash -c "cd … && …"` and `cd …;`: refused with nothing started and no lock taken. With a true reason it runs; in a copy's own `raptor-port` that GitHub cannot take, it still runs.
- The exact line comes from the real launcher and the real vitest, in a checkout; and in a copy, with `--copy`.
- The sender in a copy without `--copy`, with another copy, and in the chat's own folder; the last line's folder.
- The seven safeguards of the security read that no test holds, each by taking it out.
- The way back's own printed line for a refused file, run by the guard and the door as printed (round 4's (h)).
- One test for each other line of 1 to 3.

## 5. The guides

The exact send line, `--copy` and `--commit` filled in, goes into each helper's order: `docs/codex-guide.md` (the recipe), `docs/shipping-steps.md` §The checks, the dispatching guide and the builder's order. Read by Astra and a fresh Opus.

## 6. The code's readers

High risk (what may go public): two fresh Astras and one fresh Opus (security, whether it follows his rulings, whether a test was weakened), blind to each other, of this build alone (D4341). Each finding is reproduced before it counts. If a fault of round 3's three is still there, the chat stops
and tells him.
