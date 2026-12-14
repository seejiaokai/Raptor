# Brief — a blind read of one fix round: the Leave War's Undo row landing, X1–X7 (chat 376, 13 Dec 26)

You are a fresh, blind reader. You have not seen any other reader's report and you will not. Read the FIX and the
FINDINGS it set out to close — nothing wider. Your report goes in your final message.

## What to read

- The repo: `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6` (a git worktree), branch `claude/msq-s1-guard-340`.
- The fix: `git diff 727d6d6ce 1299c61f2` — `727d6d6ce` is the tests-only commit before the fix (chat 375's red tests,
  applied), `1299c61f2` the fix round's commit. Read the whole diff, and as much of each changed function's callers as
  you need to judge it.
- The findings it fixes: `raptor-port/docs/handpass/2026-12-12-lw-undo-row.md`, the X table — rows X1–X7 (fix), X12 (a
  look); X8–X11 are NOT in this round.
- The rule (his words, `grep -h '^| D672 |\|^| D670 |' .claude/decisions-full/*.md`): Undo and Redo leave the screen
  where it is when what they change is already in view, and move only when it is out of view; a row is "in view" only
  when WHOLLY on screen, clear of the top bar; on the Leave War this holds for everything Undo and Redo land on — a
  bid, an OIL award, an event or a holiday, a Required figure, a day's class.
- The project's rules for this code: `.claude/rules/decisions/how-we-work.md` (general), `.claude/rules/seams/leave-war.md`
  (the war's architecture), `.claude/rules/decisions/leave-war.md`, `.claude/rules/raptor-executor.md`.

## The questions

1. Does each of X1–X7 close — for the case the table names AND for its neighbours (the other size, the other kind of
   step, Undo and Redo both, a step made on another page)? Does each test the round added fail without its fix?
2. Did the round break anything that worked: the Scheduler Board's own landing (if the note measure moved), a row
   already in view moving at all (D672), the day's column jump, a step with no man, the period a war shows after an
   Undo, the keys' place, a phone's day panel or windows?
3. Anything left half-done: a search or timer that outlives its page, a period switched and not switched back where
   it should be, a landing that runs twice?

## What is NOT a finding

- A problem that lives only in data already stored, where the code is correct going forward (his D56: the store is
  demo data, cleared before the database step).
- A scheduler who is not an admin (his D785: a scheduler is always an admin).
- X8–X11 and the older landing gaps they name — filed apart.
- Style or tidiness — at most a one-line note at the end, filed not fixed.

## How to report

Each finding: what a person does (the page, the size — desktop 1536 at 125% or phone 402 — the steps), what the
screen does, what D672 / D670 or the finding says it should do, the cause in the code (file and function), and the
fix. **Write each claim as a failing test before you believe it** — a unit test (`npx vitest run <file>` from
`raptor-port/`) or say exactly how it would be shown in a browser; do not leave the test in the repo, and change no
file (put any test you write in your report). Rank them, most serious first; say "none" if you find none. Do not run
the full suite or any browser test — the PC's checks are shared.
