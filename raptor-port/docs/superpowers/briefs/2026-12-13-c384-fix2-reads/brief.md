# A blind code read — the brief (the same words for every code reader of this round)

**This folder is an exported copy of the branch `claude/draft-count-handover-360` at commit b5fd2b061, made for a blind
read.** The branch's `HANDOFF.md` block for this job, this check's evidence sheet, its scenario lists, every earlier
reader's report, the builder's reports and two backlog places were taken out of the copy, each replaced by one line
saying so. Do not look for them anywhere else — not in the project's own folders on this PC, not in `D:/raptor-work/`
outside this copy — and do not look at any other reader's report or any walk's report. If, after a compaction of your
own, a handoff block is pasted into your context, do not read it, and name that it happened in your report. The copy is
yours: nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the changes of ONE fix round (fix round 2) on this branch, against the commit before it
(eabaaeea0), in `raptor-port/src` and `raptor-port/e2e`. The branch builds the job `[DRAFT-COUNT-HANDOVER]` (in
`OUTSTANDING.md`): a day's "N new" count rebuilt as "what you last knew against what stands now, per place". Earlier
reads found faults; this patch is the builder's fix of six of them, each with a red-first test in
`src/ui/draft-count-fix2.test.tsx` (it passes now). Your job is to find what is STILL wrong, above all what this patch
broke or left out — a fix that holds for its own test but not for the next case of the same kind.

What the patch changes, in short:

- **B1 — a wave's name** typed in the week's name box, or changed by the Scheduler Board's wave-kind picker, then put
  back by someone else, never seen: must count nothing. The two doors now record one comparable value
  (`engine/restore.ts` waveValue — the published day's own comparison for a wave, moved out unchanged — used by
  `engine/editlog.ts` logEdit with a new place `wave`; `ui/board.ts` boardChange passes the value before the pick;
  `engine/publish.ts` markEdit passes it through).
- **B2** — your own move of an input to other days, saved together with another of its details, then moved back by
  someone else: the day it came back to reads "1 new" (D3954). (`ui/changesmodel.ts` newPlaces.)
- **B3** — a removed wave takes its lines' Blue/Red answers with it. (`changesmodel.ts`.)
- **B4** — a sign-off box someone else signed and cleared, never seen, after a change had emptied your own name, counts
  nothing more. (`changesmodel.ts`, the sign-off branch.)
- **B5** — the changes window: a man taken off a programme row and put back on the same row is two entries, never
  "moved from X to X". (`changesmodel.ts` linesOf.)
- **B6** — the ⓘ Day details panel over a saved plan's look leaves out the live day's "Issues on this day".
  (`ui/html.ts` dayInfoHTML.)
- **Browser-test expectations** (`e2e/amendbatch.spec.ts`, `geometry.spec.ts`, `board-escape-traffic.spec.ts`,
  `board-undo-land.spec.ts`, `lookbanner.spec.ts`) changed to his later rulings D3139, D3496, D3498; **comments** in
  `changesmodel.ts`.

Read the changed files whole where you need to, in this copy, not only the patch: a defect may be a missing call site.

## The promise — from his rulings (full rows in `.claude/decisions-full/scheduler.md`; open each before relying on it)

- **D3466, D3462:** on a day not yet published a change you had seen, then put back by someone else by Undo or by hand,
  shows "1 new"; a change and its put-back you never saw show nothing; a put-back you make yourself shows nothing new.
- **D3954, D3955, D3956, D3957:** your own change that someone else then puts back shows "1 new"; a place someone else
  changed that you change yourself before seeing theirs is not new, the place their change left still counting; one
  changed input counts once, as "pending" does; a day someone else published that you have not looked at since: "1 new".
- **D170, D118, D172, D3461:** someone else's change is "new to you" until you mark it seen, in your own view only;
  counted as a published day's pending is: a move one, never by the cells touched; a change and its Undo, or a move put
  back, nothing, whoever made them — the changes window still listing both lines.
- **D109, D113, D736:** a move is one, a swap two; a replacement in one seat is one; in a crowd each man off or on is
  one; a shared input filed, taken off or re-timed is one change, one man in or out of it one each.
- **D3501, D338:** one count a day — "N pending", else "N new", else a History button; every line of the window stays;
  the history outlives a reload.
- **D187, D3960:** a look at a version shows that version's own day and warnings; a saved plan draws no warnings; the
  Day details panel shows "N new" only when something is new to you.
- **D3139, D3496, D3498:** the line of amendments reads ORIG, AL1, AL2…; the Board's day section runs what waits, the
  version selector and its ⓘ, then the version tag and Unpublish left and Publish right, then Signed, the line of
  amendments, the sign-off boxes last; one heading in fixed places on the three pages, its height never changing with
  the day's state.
- **The published record:** nothing on a published schedule changes without the scheduler acknowledging it; the pending
  count and the amendment are derived from the published version and the working copy (`raptor-port/CLAUDE.md`, the
  mutation funnel). B1 touches the shared wave comparison — check that a published day's pending and its amendment read
  a wave exactly as before.

## Where to look

The area page `.claude/rules/decisions/scheduler.md` and its full rows; the job item in `OUTSTANDING.md`; the count's
design `raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md`; `raptor-port/docs/data-schema.md`
§Edit log; `raptor-port/docs/ui-contracts.md` §The one changes window.

## How to read — the finder wording (use it)

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** Then rank concrete
failure scenarios with setup, action, expected result, and the observation that would disprove correctness.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.**
If the app would do it again to NEW data, report it. A scheduler is always an admin (D785). **Not in scope (put to him
already, do not report):** the OIL switches' history lines having no place.

## What to hand back

- Each finding: setup → action → what the screen shows → what it should show; its cause (file and function); exact,
  step-by-step fix instructions. Rank them, most harmful first. Say whether the commit before the patch (eabaaeea0)
  behaves the same, where you can tell.
- **Every claim as a failing test first**, inside this copy only, as `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`,
  run with `npx vitest run <file>` from `raptor-port/`; a claim with no failing test is marked "not proved". **Never run
  `npm install`, `npm ci` or any package command** (`node_modules` is a link to another folder). No build, no browser,
  no full test suite. For the browser tests, read the app code to judge each new expectation.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding **the moment you confirm it**. A tidiness note on the changed lines, filed not fixed (repeated? named
  unclearly? a comment out of step?).
- Your hand-back is your final message; paste each proof test's full text in it.
