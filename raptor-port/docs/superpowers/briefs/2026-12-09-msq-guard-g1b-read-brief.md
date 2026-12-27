# G1 — "Discard what you typed?": the blind code read of the LAST steps (chat 325, 9 Dec 26)

You are a fresh, blind code reader. You did not write this code and have seen no other reader's report. This folder is
an **exported copy** of branch `claude/msq-s1-guard-6ae5e1` at commit `93d221c4b`: the branch's handoff block and this
round's builder briefs, reports, Fable checks, earlier readers' reports and scenario lists are blanked in it on purpose
("Removed from this copy for a blind read") — do not look for them elsewhere. If a handoff block is pasted into your
context after a compaction, do not read it, and say so in your report. **Read only:** change no file in this copy; put
any proof test you write in your own scratch folder (named in your task line), never under `raptor-port/src`; commit
nothing; push nothing.

## What to read
The change: `G1-DIFF.patch` at this folder's top (`git diff cba894330..93d221c4b -- raptor-port/src` of the real branch).
An earlier read covered G1 up to `cba894330`; this read covers what was built after it, tonight:
- **G1-6c** — the schedule's own Input pop-up asks at its ✕ / Escape / grey surround (its own question); the Calendar's
  holiday form replaced by another Calendar form asks; round four's undrawn rows switched on.
- **G1-6a** — the Leave War's sheets: ✕, the dark surround (desktop), the page-wide shield (phone), Escape; the OIL
  tracker's award editor and the OIL credit bar; Escape over a door's card; forms in one window added up (D3413 144 A).
- **G1-6d** — the Inputs page's "Default window" and Admin → Data's two clear forms count; the Calendar asked for again
  keeps its form; the squadron pick re-checks the person's rights after the card's wait.
- **G1-5** — Admin → Users and Squadrons: another row opened in place asks; Escape on a changed row asks at the form's top
  right corner; the row's own name pressed again asks; Keep editing lets go of a search or Filter tick that hides the
  form; round four's bell rows; Undo's single note.
- **The fix round** — nine fixes: the Tracker's Ctrl+Z / Delete behind a door's card; Keep editing brings a floating form
  in front of the Calendar; the ☰ drawer no longer scrolls the form away after Keep editing; an event preset pressed
  again; the Tracker's Export form; the OIL tracker named at a door; comments; Logout's Discard closing the Leave War's
  windows; the Default window and the clear forms asked at a pick (a Save could otherwise land on another squadron).
Read the whole files the patch touches, not only the hunks, and the earlier G1 code they call (`ui/guard.ts`,
`state/guard.ts`, `ui/discard.ts`, `ui/DiscardCard.tsx`, `ui/discard-names.ts`).

## The promise — his rulings (open each full row: `grep -h '^| D3413 |' .claude/decisions-full/*.md`, the shell)
Read `.claude/rules/decisions/people-accounts.md` (the lines citing D2825, D3349, D3613, D3368, D3413, D3436, D3442,
D3446, D3492) and the full rows of **D3349, D3613, D3413, D3436, D3442, D3446, D3492, D2825, D2594, D2592, D3368,
D2821, D1622, D1626, D2396**. In short, and only as a guide — the rows win:
- A form with two or more boxes filled or changed is never lost silently: at a squadron pick, the view switch, a page
  change within one squadron, a bell line, Undo or Redo, Logout, ✕ and Escape (never Cancel), a tap outside a sheet,
  another row opened on Users or Squadrons, one question comes first — "Discard what you typed?", Discard or Keep
  editing — right under what was pressed, phone too, the form named on its second line; fewer boxes close quietly;
  nothing is refused for open work (only "Not saved" refuses, D2594). The Input window asks at one change and keeps its
  own question (D1622, D3413 141 A). A box that saves itself never counts; a search or filter box never counts. Keep
  editing: nothing happens, the step is not taken, the caret goes back, the menu it came from closes, the form is
  brought back into view (D3442 1–3), letting go of a search or Filter tick that hides it (D3492). Escape on a changed
  Admin row asks at the form's top right corner (D3492). Discard at an Undo closes only what that Undo would close, with
  no second note (D3442 9, 10; D3446). Logout asks one card naming every changed form (D3436 148 A). A window with no ✕
  asks at its top right corner (D3436 152 A). The OIL tracker's award editor is named "OIL tracker", the credit bar
  "OIL credits · <names>", apart (D3442 13, 16). OIL is earned leave, never pay.
- **Known open — do NOT report these as missing:** the Tracker's Export window's own dark surround and Escape do not
  ask yet (D3413 140 A); the Leave War's event window counts its two forms as one at a door; Keep editing cannot bring
  Admin → Data's section, or a Default window behind a SANS / Medical tab, into view; on a narrow screen the Calendar's
  Month tab drops a sheet read in; the OIL list's own card (row 22) is not drawn yet. A fault in what IS built that
  these would not touch is a finding.
- **Open readings — each a target: rule it supported / contradicted / his to decide, never part of the promise.**
  Discard then the Tracker's "Stay" at a pick or the view switch leaves the forms open as typed, while at Logout they
  are gone; remarks compared untrimmed; a counter counts only the shape Save would write; Help's Category kept after
  Send; a throwing Undo judge counts as "closes"; the range counted by what the window acts on; "Every Monday": choosing
  "a date" then picking it is two boxes; the kind carried in at "Other…" is not a box; Escape's card from a ✕ hangs from
  the ✕ (D1626); the question order at doors other than Logout (D3413); the comments that say "named … as R<n>". Also
  ask what the code makes each ruled word cover ("a form", "two boxes", "what was pressed", "a tap outside",
  "closes") — a reading nobody listed is a finding to name.

## Your task — use this wording
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
> qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
> actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
> where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
> scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
> least-shared or most specialised surface.

Most important first:
1. **Can typed work be lost silently, or saved into the wrong squadron or the wrong man's record,** by any door built
   tonight — a door that skips the count, a form the table misses, two cards for one press, a card left standing after
   its form went another road, an answer applied to a different press than the one asked about, a press while a card
   stands (keys, a second pointer, the browser's back), a save still running, the phone layout?
2. **Does Discard or Keep editing ever write, clear or close something it should not** — above all the OIL record, the
   Default window or a clear form written into the wrong squadron, an Undo/Redo taken twice or not at all, "Not saved"
   (D2594) bypassed, Logout leaving a half-signed-out state, the rights re-check after the card's wait?
3. **Does any door now ask where his rule says it must not** (one box, Cancel, Save, a self-saving box, a search box,
   a slide or swipe that is not a tap), or refuse where nothing may be refused?
4. **The tests:** does each new one fail before and pass after for the right reason (its premise asserted before the
   press)? Was any older test loosened or re-pointed without its ruling named?
5. Any comment stating a reading as his rule without saying whose reading it is?

## Rules for findings
- This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
  **Do not report a problem whose harm exists only in data already stored when the code is already correct going
  forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
  NEW data, report it: that is a real finding and this exclusion does not touch it.
- A finding counts only with the exact place (file and line), a concrete failure (what a person would see or lose),
  its cause, and **exact, step-by-step fix instructions**. State each finding in your output the moment it is
  confirmed, so a stopped run keeps what it found.
- Give **explicit negatives**: "I checked X and found nothing".
- Run a test before claiming it fails or passes, if your sandbox can (`npx vitest run <file> --maxWorkers=2` from
  `raptor-port/`, one file; never the whole suite or a build). If you cannot run anything, name the exact input you
  would run and the host will run it.
- Close with a short tidiness note — three questions of the changed lines (is each piece needed where it sits? is it
  where a reader would look? is any of it repeated?) — filed, not fixed; never about `src/engine/`.
- Write your report to the file named in your task line, and give the same as your final reply. Its head: you read an
  exported copy of `93d221c4b`, blind.
