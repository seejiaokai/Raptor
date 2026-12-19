# Read of three new guide lines — [PC-PLACES] step 4 (chat 454, 17 Dec 26)

A read of documents, not code. Read only: change no file, commit nothing. You are one of two readers (GPT-6.3 Astra and
a fresh Opus), blind to each other; neither of you wrote these lines. Working folder:
`D:/raptor-work/chats/Raptor/happy-hertz-e6b5ee` (branch `claude/pc-places-book-391`; the lines are uncommitted:
`git diff -- raptor-port/docs` shows them).

1. `raptor-port/docs/walk-scripts.md`, the "Saved world or address needed before opening" bullet: "Idle reservations
   expire after 12 hours; one a running walk uses is kept until the walk ends. While the walk runs the port cannot be
   released, and a direct script whose `WALK_PORT` (4600–4649) this chat did not reserve is refused."
2. `raptor-port/docs/shipping-steps.md`, the line after "serve with `npx vite preview --port <number> --strictPort`…":
   "…when done; while a walk uses the port it cannot be released or expire, and a direct script naming a number this
   chat did not reserve is refused."
3. `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md` part E2, the sentence added to the
   "A counted walk records an adopted port on its booking" bullet ("After D4225's read of piece B…").

Judge each against the code as built — commit `65a0b39468`: `raptor-port/scripts/pc-record.mjs` (`names`, `booked`,
`livePorts`, `releasePort`) and `raptor-port/scripts/pc-browser.mjs` (the preload's `bookWalk` call) — and the design,
`raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/read-B-454-fable.md` findings 1–3. Rulings: D4225,
D4224, D4184 (`grep -h '^| D4225 |' .claude/decisions-full/*.md`, the shell).

For each line, one or two lines: does it say what the code means (note: "a running walk" — the code counts a booking
renewed in the last 15 minutes; a walk with no booking, or inside a heavy check, is not covered); does it contradict
another guide (search the guides for "12 hours", "--release", "WALK_PORT"); does it drop a safeguard or add bulk. A
claim is a finding only with the exact wrong words and the exact replacement. Give your whole answer as your final
message, starting with your model and the time you took.
