# Read of four working-guide lines — [PC-PLACES] step 4 (chat 454, 17 Dec 26)

A read of documents, not code. Read only: change no file, commit nothing. You are one of two readers (GPT-6.3 Astra and
a fresh Opus), blind to each other; neither of you wrote these lines. Working folder:
`D:/raptor-work/chats/Raptor/happy-hertz-e6b5ee` (branch `claude/pc-places-book-391`).

The lines (compare with `git diff 38066a9558 a3cd358270 -- <file>` for 2–4; for 1 see also commit `6f640340e0`):
1. `.claude/rules/shipping.md` §The checks, the "His PC is shared by booked places" bullet — its light-jobs sentence now
   ends "…in which case new light jobs wait or are refused until that check finishes (D4186)." Judge against D4186's
   full row: `grep -h '^| D4186 |' .claude/decisions-full/*.md` (the shell).
2. `raptor-port/docs/shipping-steps.md`: the line commit `6f640340e0` changed (search the file for "merge" in §The
   checks lock / the booked places part) and the new line after "End every walk with `await finishWalk(code)`…":
   "A step still waiting, or any error, up to the exit fails the walk; nothing is excused."
3. `raptor-port/docs/gates-and-deploy.md`, "Three holds that outlast their command", hold (1): the two sentences added
   after "and the script says so."
4. `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` part E2, the three bullets starting "A
   crash during a walk's ending fails the walk.", "An adopted port is written on the booking", "The lock's release is
   one atomic step".

Judge each against what it is meant to say — the planner's work order
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/planner-444-fixread-judgement.md` §4 and "Docs for the
host", and the code as built (`raptor-port/scripts/pc-places.mjs` `crashRoute`, `bookWalk`, `adoptPort`;
`handpass/walk-late.mjs` `finishWalk`; `pc-record.mjs` `releasePort`; `gatelock.mjs` `release`).

For each line, answer in one or two lines: does it say what its ruling and the code mean; does it contradict another
guide or a ruling (search the other guides for the same subject — "excused", "closed", "adopt", "release"); does it
drop a safeguard or add bulk. A claim is a finding only with the exact words that are wrong and the exact
replacement. Give your whole answer as your final message, starting with your model and the time you took.
