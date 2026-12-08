# G1 — "Discard what you typed?": the blind code read of the finished steps (chat 325, 8 Dec 26)

You are a fresh, blind code reader. You did not write this code and have seen no other reader's report. This folder is
an **exported copy** of branch `claude/msq-s1-guard-6ae5e1` at commit `cba894330`: the branch's handoff block and this
round's builder briefs, reports, Fable checks and scenario lists are blanked in it on purpose ("Removed from this copy
for a blind read") — do not look for them elsewhere. If a handoff block is pasted into your context after a compaction,
do not read it, and say so in your report. **Read only:** change no file in this copy; put any proof test you write in
your own scratch folder (named in your task line), never under `raptor-port/src`; commit nothing; push nothing.

## What to read
The change: `G1-DIFF.patch` at this folder's top (`git diff 73c926a9a..cba894330 -- raptor-port/src` of the real branch:
82 files, about 2,500 lines of app code and 5,000 of tests). It is G1 so far: G1-1 (every form counts its boxes filled
or changed), G1-2a/2b (the question at the top bar's squadron menu, the ☰ menu's squadron row and view switch, the
name badge, "Edit on 142 →", the bell), G1-3/3b (Logout, the page tabs, the ☰ page links, Help's bug report), G1-4
(Undo and Redo), G1-6b (a floating window's ✕ and Escape; the Tracker's three windows). Read the whole files the patch
touches, not only the hunks.

## The promise — his rulings (open each full row: `grep -h '^| D3413 |' .claude/decisions-full/*.md`, the shell)
Read `.claude/rules/decisions/people-accounts.md` (the lines citing D2825, D3349, D3364, D3368, D3413, D3436, D3442,
D3446) and the full rows of **D3349, D3364, D3413, D3436, D3442, D3446, D2825, D2594, D2592, D3368, D2821, D1622,
D1626**. In short, and only as a guide — the rows win:
- A form with two or more boxes filled or changed is never lost silently: at a squadron pick, the view switch, a page
  change within one squadron, a bell line, Undo or Redo, Logout, ✕ and Escape (never Cancel), another row opened on
  Users or Squadrons, one question comes first — "Discard what you typed?", Discard or Keep editing — right under what
  was pressed, phone too, the form named on its second line; fewer boxes close quietly; nothing is refused for open
  work (only "Not saved" refuses, D2594). The Input window asks at one change and keeps its own question (D1622,
  D3413 141 A). A box that saves itself never counts; a search or filter box never counts; Help's bug report and the
  OIL credit bar's picked person do (D3442). Keep editing: nothing happens, the step is not taken, the caret goes back,
  the menu it came from closes and the form is brought back into view (D3442 1–3). Discard at an Undo closes only what
  that Undo would close, with no second "nothing was saved" note (D3442 9, 10; D3446 for Redo). Logout asks one card
  naming every changed form, the Input window included (D3436 148 A). A window with no ✕ asks at its top right corner
  (D3436 152 A).
- **Not built yet — do NOT report these as missing:** the schedule's own Input pop-up at its ✕/Escape/grey surround
  (G1-6c); the Calendar's holiday form replaced by another Calendar form (D3446, card 157 A — G1-6c); the Inputs page's
  "Default window" and Admin → Data's two clear forms counting (D3446 — G1-6c); round four's rows 5, 6, 8, 9 (bell lines
  of his own squadron that change the page, a bell line about another man over his open row, "Check my quals", "Add a
  leave period for …" — each still marked `asks: 'undrawn'`, quiet as today, until G1-5 / G1-6c); the Leave War's sheet
  ✕, scrim, shield, Escape and the OIL tracker/credit bar (G1-6a); another row opened in place on Users / Squadrons
  (G1-5). A fault in what IS built that those steps would not touch is a finding.
- **Open readings — each a target: rule it supported / contradicted / his to decide, never part of the promise.** From
  the rows: D3101 (two, `UsersPanel.tsx` l.512, `useraccess-model.ts` l.98), D2730 (`UsersPanel.tsx` l.1872), D3293
  (only Users' own filter and search clear at a pick). The builders' own readings (not his rules): the range counts by
  what the window acts on; opening a panel is not a box; remarks compared untrimmed; a counter counts the shape Save
  would write; the presets view counts the event's draft plus the add row as one; a day list whose award has gone counts
  0; Keep editing's caret goes to the first box of the first named form when the last box typed is outside it; the late
  card hangs from the nearest control of that press still on screen; this question first, then the Tracker's own
  "Save them before switching?"; an unchanged Input window closes with no question before the Tracker's question; which
  forms a page change loses is the form table's `page` column (a form that survives is neither asked about nor closed);
  the app's own page moves (`APP_MOVE`) are not his press; after "Send report" the Category left as picked counts as how
  the form stands; Help's form is not asked about at a pick or switch (it stays shown); the ☰ row's menu closes in the
  same turn right after the door; at an Undo, who is looking lapses where the step takes his sign-in, switches it off,
  changes its role or its man, archives or deletes him, and a judge that throws counts as "closes"; Escape's card hangs
  from the ✕; the Tracker's seam answers "nothing" for one box; a counter, not a flag, for "a card stands". Also ask
  what the code makes each ruled word cover ("a form", "two boxes", "what was pressed", "a page change", "closes") —
  a reading nobody listed is a finding to name.

## Your task — use this wording
> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
> qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
> actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
> where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
> scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
> least-shared or most specialised surface.

Most important first:
1. **Can typed work be lost silently, or saved into the wrong squadron or the wrong man's record,** by any door G1
   built — a door that skips the count, a form the table misses, two cards for one press, a card left standing after
   its form went another road, an answer applied to a different press than the one asked about, a press while a card
   stands (keys, a second pointer, the browser's back), a save still running, the phone layout?
2. **Does Discard or Keep editing ever write, clear or close something it should not** — above all the OIL record,
   an Undo/Redo taken twice or not at all, "Not saved" (D2594) bypassed, Logout leaving a half-signed-out state?
3. **Does any door now ask where his rule says it must not** (one box, Cancel, Save, a self-saving box, a search box),
   or refuse where nothing may be refused?
4. **The tests:** does each new one fail before and pass after for the right reason (its premise asserted before the
   press)? Was any older test loosened or re-pointed without its ruling named?
5. Any comment stating a reading as his rule without `READING D<n>`?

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
  exported copy of `cba894330`, blind.
