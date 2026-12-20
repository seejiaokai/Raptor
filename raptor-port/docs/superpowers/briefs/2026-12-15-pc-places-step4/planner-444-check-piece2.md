# [PC-PLACES] step 4 — the planner's check of piece 2 (a fresh Fable, chat 444, 16 Dec 26). Saved verbatim from its hand-back by script. Brief: D:/raptor-work/444/planner-check-p2.md. The host reproduced finding A (X1: exit 0 and one pass on b440904b52; exit 1, no pass, on the code before piece 2).

Fable 5.2 (claude-fable-5-2) — about 5 minutes.

# Verdict: GO WITH FIXES

Piece 2 is built as §4 wrote it, and nothing outside the order's file list changed. But §4's "one narrow exception" is wider than the planner meant, and the build copied it faithfully. I proved one real fault on a scratch copy; it needs a three-line fix plus one test. A second, test-only gap is worth closing in the same pass. Both are small and inside the piece. Piece 3 may start once fix 1 is in.

## 1. Steps of piece 2

| §4 step | Built? | Note |
|---|---|---|
| 1. Own-listener test stays first, unchanged | Yes | The `listenerCount('uncaughtException') > 1` line is untouched and first. |
| 2. Narrow exception: a live group already ending, and Playwright's closed error → print with "(ignored: the walk was closing its browsers)" and return | Yes, as written | It tests `name === 'TargetClosedError'` or a message containing "Target page, context or browser has been closed". See finding A: "already ending" also covers endings the script did not ask for. |
| 3. Otherwise set `failed = true` on every live group, before `if (crashing) return` | Yes | The error is printed first, then the groups are marked, then the existing lines run. |
| 4. `shutdown` judges `passed` after the closes with `!group.failed` | Yes, no change needed | Still judged after the closes in `pc-places.mjs`. |
| 5. Export `walkCrashed`; `finishWalk` exits `walkCrashed() ? (final || 1) : final` | Yes | Exactly that in `walk-late.mjs`; the import was added. |
| PC-check step (real Chromium and WebKit) | Not built — the host's, later | Correct for this piece. |

## 2. The Playwright point the rewrite left unchecked

I read the installed Playwright 1.62.1 (`node_modules/playwright-core/lib/coreBundle.js`).
- The error a walk script sees is the client-side class. It does not set a name, so its `name` is plain "Error", not "TargetClosedError". Only the server-side class carries that name.
- Its default message is exactly "Target page, context or browser has been closed", and a waiting step's error carries that text (for example "page.click: Target page, …").
- So in real use the name test never matches and the message test does all the work. My scratch test X2 (plain `Error` with that message, during `finishWalk(0)`) gave exit 0 and one pass on the new code.
- A close with a custom reason, or other wording ("Page crashed", "Target crashed"), is not excused. That fails the walk, which is the safe side §4 asks for.

## 3. The failing tests to add

| Test (in `raptor-port/scripts/pc-fixes.test.mjs`) | Present, tests what §4 says? | Fails on the code before the change? |
|---|---|---|
| `Blind 4 crash during finishWalk zero prevents a pass` | Yes; word for word as in `repro-440-pc-fixes-append.mjs.txt` | Yes: exit 0 where 1 is expected |
| `Blind 4 unhandled rejection during finishWalk zero prevents a pass` | Yes: `Promise.reject(Error('late'))`, exit 1, no pass | Yes: exit 0 where 1 is expected |
| `Blind 4 TargetClosedError during finishWalk zero is printed and leaves the pass alone` | Yes: exit 0, one pass, error printed | Yes, but weakly: on the old code the exit and the pass already match, and only the "(ignored: …)" words are missing |

How I ran them: I exported the commit before the piece (`b440904b52~1`) to `D:/raptor-work/444/p2/old/`, copied the new test file in beside it under a scratch name, and ran `node --test --test-name-pattern="^Blind 4 "` there. All three failed as above. No stash, no branch switch.

The third test uses the name with a made-up message ("pending step"). That is the branch real Playwright never takes; the message branch has no test in the suite (see fix 2).

## 4. Must stay green, and the counts

- The piece's diff to `pc-fixes.test.mjs` adds 49 lines and removes none. No existing test was touched.
- `node --test scripts/pc-fixes.test.mjs` from `raptor-port/`: **277 of 279**. The two failures are the port ones you named: `P3 C10a a child asking for a preview with no build…` and `R5 3 shared child requests a usable preview…`. `F H1` passed in my run. Nothing else failed.
- P3 C4, P3 C7, all seven P3 C11 and the three Blind 4 tests all pass in that run.
- `node --test .claude/hooks/push-guard.test.mjs` from the repo root: **72 of 72**.

## 5. Built beyond §4, or outside the file list

Nothing. The commit changes only `pc-places.mjs`, `handpass/walk-late.mjs` and `pc-fixes.test.mjs`.

## 6. Findings

### A (real fault, fix 1) — a walk cut short by a forced ending now exits 0

- **Concrete failure.** A walk's group is ended by something other than the script: its booking is lost at the minute check, or a child's connection drops. Both call the group's `end()` with no code and set no exit code. The browsers close under the running script, and its waiting step rejects with Playwright's closed error. If that reaches the crash route (a rejected top-level await or a floating step), it is now excused and the process exits **0**. Before the piece it exited **1**.
- **Proof.** Scratch test X1 in `D:/raptor-work/444/p2/x.test.mjs`: `await open('slow'); void endWalks(); await Promise.reject(Error('page.click: Target page, context or browser has been closed'))`. Old code: exit 1. New code: exit 0.
- **Limit of the proof.** `endWalks()` with no code stands in for the lost booking; I did not drive the real lost-booking timer or a real child drop. In the stand-in a pass is also recorded. On the real routes I expect no pass (the booking is invalid or the group is marked uncertain), so the harm is the false exit 0 for a script that stopped half-way.
- **Cause.** §4 step 2 says "a live group is already ending", and the build tests `group.ending`. That is true for forced endings too, not only for `finishWalk` or a natural end. §4's reasoning ("leaves the script's result alone") only holds when the script had already reached its end.
- **Exact fix**, in `pc-places.mjs`, checked on a scratch copy (`D:/raptor-work/444/p2/fix/`):
  - The owner's `end`: `function end(code) { if (!group.ending && typeof code !== 'number') group.forced = true; return group.ending ??= shutdown(code) }`. `finishWalk`, the natural end and the crash route all pass a number; the lost booking and the child-connection routes pass none.
  - In `crashRoute`: `[...live].some(group => group.ending && !group.forced)`.
  - With it: X1 exits 1 with no pass; the three Blind 4, P3 C4, P3 C7 and the seven P3 C11 pass (14 of 14); my other scratch cases are unchanged.
- **Test to add (fails today):** X1 as above, with the preload, asserting exit 1 and no pass. Suggested title: `Blind 4 a closed error after a forced ending still fails the walk`.

### B (test gap, fix 2) — the branch real Playwright takes has no test

Add a fourth twin: `setTimeout(() => Promise.reject(Error('page.click: Target page, context or browser has been closed')), 10)` during `finishWalk(0)`, expecting exit 0, one pass and the "(ignored: …)" words. It passes on the current code (my X2); it pins the message text against a later edit. The name branch can stay as §4 asked; it is harmless.

### Seen, not findings for this piece

- A real error arriving after an excused closed error during `finishWalk(0)` gives exit 1 and no pass (X6). Good.
- `finishWalk(3)` with a late crash keeps exit 3 and records no pass (X4). Matches `final || 1`.
- A closed error before any ending gives exit 1 and no pass (X3). Good.
- A natural end with no `finishWalk`, where the step rejects just as the last browser closes: exit 1 on both old and new code, because the group has ended and the listener is gone by then (X5). The piece did not change it and it fails safe. The PC-check step "a waiting step pending at `finishWalk(0)` exits 0" will show whether real Playwright timing behaves the same way under `finishWalk`; watch that step.

Scratch files are all under `D:/raptor-work/444/p2/`: `old/`, `new/`, `fix/`, `x.test.mjs`, `pc-fixes-full.txt`, `old-blind4.txt`. I changed nothing in the working folder and committed nothing.
