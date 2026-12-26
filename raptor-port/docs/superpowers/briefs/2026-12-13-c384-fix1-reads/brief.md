# A blind code read — the brief (the same words for every code reader of this round)

**This folder is an exported copy of the branch `claude/draft-count-handover-360` at commit eabaaeea0, made for a blind
read.** The branch's `HANDOFF.md` block for this job, this round's evidence sheet, its scenario lists, the earlier
readers' reports, the builder's report and two backlog places (the job item's last line, and the item of faults `main`
also has) were taken out of the copy, each replaced by one line saying so. Do not look for them anywhere else — not in
the project's own folder on this PC, not in `D:/raptor-work/` outside this copy, not in git history of another
checkout — and do not look at any other reader's report or any walk's report. If, after a compaction of your own, a
handoff block is pasted into your context, do not read it, and name that it happened in your report. The copy is yours:
nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the `raptor-port/src` changes of ONE fix round on this branch, against the commit before it
(4aabb1ed8). The branch builds the job `[DRAFT-COUNT-HANDOVER]` (in `OUTSTANDING.md`): a day's "N new" count rebuilt as
"what you last knew against what stands now, per place", and the day heading's parts. A first round of reads and a walk
found faults; this patch is the builder's fix of them. The red-first tests for those faults were written before the fix
and are already in the copy (`src/ui/draft-count-fresh.test.tsx`, `src/ui/changes-fresh.test.ts` and others) — they
pass. Your job is to find what is STILL wrong in the code as it now stands, above all what this patch broke or left out.

What the patch changes, in short:

1. **How "N new" is counted** (`ui/changesmodel.ts`: newPlaces, liveCell, owners, membership, unitsOf, freshOf): each
   place's value now is read from the live day where the place still exists (a whole-day swap — a plan switch, a
   template, a version loaded — writes no line per cell); an Undo / Redo line plays its steps back per day; a removed
   row takes its details with it and a new row covers the cells typed on it; a crowd (a programme row, a desk's extras,
   a sim's passengers, an input's people) counts each man off or on as one, a single seat a replacement as one; an
   input's membership compared as a whole; a sign-off box compared as it shows now.
2. **What the history records** (`engine/editlog.ts` logEdit / markEdit, `state/changelines.ts`, `ui/board.ts`
   cxCommit, `ui/oilsign.ts` writeSign, `ui/interactions.ts` two standby switches): a field name for the shared `fr:`
   address (a standby row's role and its Flies tick), a day note's own id, a sign-off's before / after, an input's
   dates, title, filed state and OIL answer as exact values, a cancel's reason, a hidden warning's own mute key.
3. **The published record's pieces** (`engine/canonical.ts`, `engine/publish.ts`): two helpers exported, a day note's
   key read only for its own week.
4. **A member's history line** (`engine/rowids.ts` rowIdsOfKey, `changesmodel.ts` owners / present): a line naming a
   row that is not on the day must not hide real programme changes from the count.
5. **The Day details panel** (`ui/Modals.tsx` DayPop): a saved plan's look, like an issued version's, shows its own day.

Read the changed files whole where you need to, in this copy (`raptor-port/src/...`), not only the patch: a defect may be
a call site that is missing — a writer of the history that gives no place or the wrong one, a surface that draws the
count its own way, a reader of the saved fields, a path where the live day and the history disagree.

## The promise — from his rulings (full rows in `.claude/decisions-full/scheduler.md`; open each before relying on it)

The scheduler page's rules (`.claude/rules/decisions/scheduler.md`), in the app's words:

- **D3466, D3462:** on a day not yet published a change you had seen, then put back by someone else by Undo or by hand,
  shows "1 new"; a change and its put-back you never saw show nothing; a put-back you make yourself shows nothing new;
  a seen sign-off cleared by another; a Redo of a change you saw undone; members too, each their own.
- **D3954, D3955, D3956, D3957:** your own change that someone else then puts back shows "1 new"; a place someone else
  changed that you change yourself before seeing theirs is not new, the place their change left still counting; one
  changed input counts once, as "pending" does; a day someone else published that you have not looked at since shows
  "1 new".
- **D170, D118, D172, D3461:** someone else's change is "new to you" until you mark it seen, in your own view only; a
  day not yet published shows only that "N new" in its heading, counted as a published day's pending is: a move one,
  never by the cells touched, and a change and its Undo, or a move put back, nothing, whoever made them — no "N new",
  no gold dot — the changes window still listing both lines, unless someone else put back a change you had seen or
  made, then "1 new". On a day not yet published a changed puck wears the "OG" corner tag (D172).
- **D109, D113, D736:** a move is one, a swap two; a replacement in one seat — a flying seat, a sim seat, a desk's
  holder, a ground row's name — is one; in a crowd each man taken off or added is one; on a published day a shared
  input filed, taken off or re-timed is one change, one man taken off its row or added to it one change each.
- **D3501, D3959, D3964, D338:** every day's heading, published or not, shows in one place only what needs you: "N
  pending" on a published day with changes waiting, else "N new" in "N pending"'s colours; with neither, a History
  button with no number; never "N changes"; every line of the window stays; the history outlives a sign-out and a
  reload; what is new is kept per person.
- **D3960 (look only):** the Day details panel shows "N new" when something is new to you, otherwise no count.
- **D171, D169, D211:** members see the full change history, read only, and open the window from a day's count or its
  History button; an admin's door is the clock icon on Edit Schedule, its number what is new to him across the week.
- **D2001:** a hidden clash stays hidden while the same man is on the same two items, whatever their times.
- **D148:** Undo reverses only your own changes; its list clears at sign-out.
- **The published record:** nothing on a published schedule changes without the scheduler acknowledging it (the
  scheduler page, "What it keeps"); the pending count and the amendment are derived from the published version and the
  working copy, never from the history's marks (`raptor-port/CLAUDE.md`, the mutation funnel).
- **Permissions:** a member edits only his own inputs and Quals row; a scheduler is always an admin (D785).

## Where to look

The area page and its full rows (above); the job item `[DRAFT-COUNT-HANDOVER]` in `OUTSTANDING.md`; the count's design
`raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md`; the saved data's contract
`raptor-port/docs/data-schema.md` §Edit log; `raptor-port/docs/ui-contracts.md` §The one changes window; the look-only
rows (`grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`, with the shell — the Grep tool hides
a long row).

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
report it: that is a real finding and this exclusion does not touch it. A scheduler is always an admin (D785): a case
needing a scheduler who is not one is not a finding.

## What to hand back

- Each finding: the concrete failure (setup → action → what the screen shows → what it should show), its cause (file and
  function), and **exact, step-by-step fix instructions** — not a direction. Rank them, most harmful first. Say whether
  the commit before the patch (4aabb1ed8) behaves the same, where you can tell.
- **Every claim as a failing test first:** write it inside this copy only, as
  `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`, and run it with `npx vitest run <file>` from `raptor-port/`;
  a claim with no failing test is marked "not proved" and why. **Never run `npm install`, `npm ci` or any package
  command:** `node_modules` here is a link to another folder, and an install through it wipes that folder. No build, no
  browser, no full test suite.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding in your output **the moment you confirm it**, not only at the end — a stopped run keeps what it found.
- A tidiness note on the changed lines, filed not fixed: three questions — is anything here repeated, is anything named
  unclearly, is any comment out of step with the code? No size number; the rules engine is out of scope for this note.
- Your hand-back is your final message (do not try to write a report file into the project). Paste each proof test's
  full text in it.
