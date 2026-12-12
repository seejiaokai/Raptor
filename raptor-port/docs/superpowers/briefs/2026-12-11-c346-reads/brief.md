# A blind code read — the brief (the same words for every code reader)

**This folder is an exported copy of the branch `claude/m365-hosting-trial-264` at its head (commit 98a2d43b7 there),
made for a blind read.** The branch's `HANDOFF.md` block for this job, this round's walk reports, scenario lists,
evidence sheet and any other reader's report were taken out of the copy, each replaced by one line saying so. Do not
look for them anywhere else. If, after a compaction of your own, a handoff block is pasted into your context, do not
read it, and name that it happened in your report. The copy is yours: nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the code of nine commits (only the `raptor-port/src` part of each), in order:

1. 86a08af54 — sign-out's reload waits for a document warning raised after the press to be read (D3459).
2. 4ba8e6a3b — the plan's failing tests for the net count (D3461, D3462).
3. 490fe46ac — failing tests for the document warning's words and its joined note (D3457, D3458, D3463).
4. cde1bd804 — the document warning's words and one note per pick (D3457, D3458, D3463).
5. c0a7e91fa — a day's counts read the net change (D3461, D3462): each history line keeps its step, an Undo / Redo line
   the steps it reversed.
6. aaa8f3602 — two lookups made set lookups.
7. 4c39f9325 — a day's count room kept when it goes back to nothing, so Undo moves nothing on the phone.
8. 31c01ec86 — two fixes: a publish taken back by Undo is no cut of the netting; a late document warning is never shown
   to a different person who signed in before it came.
9. a69cffd0f — two fixes: an Undo / Redo line also lands on every day a line of its own step was written on (a
   sign-off lives in the day's book record, placed on no day before); after the day's netting point a sign-off box's
   lines count one change while the box shows a name, none while it is empty.

Read the changed files whole where you need to, in this copy (`raptor-port/src/...`), not only the patch: a defect may be
a call site that is missing.

## The promise — from his rulings (full rows in `.claude/decisions-full/`; open each before relying on it)

- **D3461** (scheduler): "A day not yet published: a change and then its Undo, or a move put back by hand, leave the
  day's heading with no count, as a day with no changes, while the changes window still lists both lines, the change and
  its Undo (D338); replaces D3460's "2 changes" wholly; D118's "a move 1, put back 0" and D170 stand again in full."
  Its readings, told to him (targets for you): "show changes 0" = no count shown, not the words "0 changes"; a move put
  back by hand counts nothing; a mixed day (three changes, one undone) counts the ones that stand.
- **D3462** (scheduler): the same when the change and its Undo, or the move put back, were made by someone else — no
  "2 new", no gold dot — while the changes window still lists both lines; narrows D170's and D338 (2)'s "new to you" for
  this case only. Readings told to him: it covers the heading only (lines inside the window stay NEW until marked seen,
  as D170 has it); a mixed day of someone else's changes counts the ones that stand as new.
- **D338** (scheduler): the one changes window's readings — one count per day ("N pending" on a published day with
  changes waiting, a gold dot when something on it is new to you, else "N new", else "N changes"); the window lists
  every line. **D118**, **D170** (scheduler): a move counts one, a thing put back nothing; changes are new to you until you
  mark them seen.
- **D148** (people-accounts / how we work): Undo reverses only your own changes; the list clears at sign-out; where
  someone else has since changed the very same thing, Undo refuses and says who.
- **D3457, D3458, D3463** (inputs): the document warning reads "Couldn't save that document: it may be gone after a
  reload. Keep your own copy."; with a file also refused as over 8 MB, one grey note says both, the warning first, then
  the refusal, each naming its file; two lost files said once ("…may be gone after a reload. Keep your own copies.").
- **D3459** (inputs / people-accounts): sign-out with a document's save still unconfirmed: the app waits to reload until
  the warning has had its normal time on screen, a few seconds; the warning is never carried across the reload onto the
  sign-in screen, where the next person at that computer would read of a file not theirs; nothing new on screen.
- **The host's reading (a question, not a requirement):** in commit 9, a sign-off box's lines after the day's netting
  point count as the box stands now — one change while it shows a name, none while empty — because a day's boxes start
  empty (a fresh day, and every publish spends them). Rule on it: supported, contradicted, or his to decide.

No reading on these rulings is marked open (`npm run readings`). For each ruled word in the promise, say what the code
makes it cover — a reading nobody listed is a finding.

## Where to look

The area pages `.claude/rules/decisions/scheduler.md`, `inputs.md`, `people-accounts.md`, and their full rows in
`.claude/decisions-full/`; the job items `[DRAFT-COUNT-AFTER-UNDO]` and `[DOC-WARNING-WORDS]` in `OUTSTANDING.md`; the plan
`raptor-port/docs/superpowers/plans/2026-12-11-draft-count-after-undo.md`; the saved data's contract
`raptor-port/docs/data-schema.md` §Edit log (the lines now keep `step`, `rv`, `steps`); `raptor-port/docs/ui-contracts.md`;
the look-only rows D3457, D3458, D3463 (`grep -h '^| D3463 |' .claude/decisions-full/*.md`, with the shell — the Grep tool
hides a long row).

## How to read — the finder wording (use it)

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or
most specialised surface.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going forward**
— no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data,
report it: that is a real finding and this exclusion does not touch it.

## What to hand back

- Each finding: the concrete failure (setup → action → what the screen shows → what it should show), its cause (file and
  function), and **exact, step-by-step fix instructions** — not a direction. Rank them, most harmful first.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding in your output **the moment you confirm it**, not only at the end — a stopped run keeps what it found.
- A proof test is welcome: write it inside this copy only, as `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`, and
  run it with `npx vitest run <file>` from `raptor-port/`. **Never run `npm install`, `npm ci` or any package command:**
  `node_modules` here is a link to another folder, and an install through it wipes that folder.
- A tidiness note on the changed lines, filed not fixed: three questions — is anything here repeated, is anything named
  unclearly, is any comment out of step with the code? No size number; the rules engine is out of scope for this note.
