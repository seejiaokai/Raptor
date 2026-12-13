# A blind code read — the brief (the same words for every code reader of this round)

**This folder is an exported copy of the branch `claude/draft-count-handover-360` at commit bb611afc4, made for a blind
read.** The branch's `HANDOFF.md` block for this job, this check's evidence sheet, its scenario lists, every earlier
reader's report, the builder's reports and two backlog places were taken out of the copy, each replaced by one line
saying so. Do not look for them anywhere else — not in the project's own folders on this PC, not in `D:/raptor-work/`
outside this copy — and do not look at any other reader's report or any walk's report. If, after a compaction of your
own, a handoff block is pasted into your context, do not read it, and name that it happened in your report. The copy is
yours: nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the changes of ONE fix round (fix round 3) on this branch, against the commit before it
(3fdf725cc), in `raptor-port/src` and `raptor-port/docs/data-schema.md`. The branch builds the job
`[DRAFT-COUNT-HANDOVER]` (in `OUTSTANDING.md`): a day's "N new" count rebuilt as "what you last knew against what stands
now, per place". Earlier reads found faults; this patch is the builder's fix of them, each with a test that failed first,
in `src/ui/draft-count-fix3.test.tsx` (it passes now). Your job is to find what is STILL wrong, above all what this
patch broke or left out — a fix that holds for its own test but not for the next case of the same kind.

What the patch changes, in short (all in `ui/changesmodel.ts` newPlaces unless named):

- **C1 — a sign-off box signed again with the very name you last knew**, after someone else's unseen change emptied
  it with no history line of its own, no longer counts as one more thing new: the box's value just before a signing is
  now recorded as passing through ("silent"), as known only where the viewer saw the change that emptied it.
- **C2 — an input's details** (its remark, times, title, OIL answer…) are now one place per input and detail, with no
  date: compared once (what you last knew against what stands now), then counted on each day the input stands on now,
  one input once a day and once on the week's clock. Before, a detail was kept per day its history line touched, so an
  input moved away, changed there and moved back read wrong on the day it came back to. This changes the count's
  shape; Undo and Redo replay a detail once.
- **C3 — tested only:** a man moved to the end of his own programme crowd leaves no empty place on screen (no app
  change; the changes window's words for that move are not part of this round).
- **C4 — a warning hidden on a row that is then removed counts once**: the hide line now records the row that owns the
  warning (`state/changelines.ts`, a new stored place `hide-row:<row id>:<warning key>` for a warning one row owns), and
  a removed row takes its hidden warning with it.
- **The day heading's buttons line** (`ui/scheduler/29-day-head-places.css`): fixed heights so the line is the same with
  or without the Publish button, whatever the machine's letters; button sizes on his PC must come out exactly as before.
- **`docs/data-schema.md` §Edit log** brought in step with what is stored.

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
- **D3498, D487:** one day heading in fixed places, its height never changing with the day's state; button sizes change
  only on his word.
- **The saved record:** the history lines are saved data — what a line stores must still read right after a reload, and
  an older line kept before this patch must not be misread (a line kept before 12 Dec 26 is demo data, D56 below).

## Where to look

The area page `.claude/rules/decisions/scheduler.md` and its full rows; the job item in `OUTSTANDING.md`; the count's
design `raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md`; `raptor-port/docs/data-schema.md`
§Edit log; `raptor-port/docs/ui-contracts.md` §The one changes window.

## How to read — the finder wording (use it)

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** Then rank concrete
failure scenarios with setup, action, expected result, and the observation that would disprove correctness. For C2,
walk the orders that matter: a detail changed before, during and after a move; by you and by someone else; seen and
unseen; undone and redone; an input in another week; a shared input; an input deleted and restored; an input that is
rejected and accepted again.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.**
If the app would do it again to NEW data, report it. A scheduler is always an admin (D785). **Not in scope (put to him
already, do not report):** the OIL switches' history lines having no place; the changes window's words for a man moved
to the end of his own crowd.

## What to hand back

- Each finding: setup → action → what the screen shows → what it should show; its cause (file and function); exact,
  step-by-step fix instructions, described as what the app must do. Rank them, most harmful first. Say whether the
  commit before the patch (3fdf725cc) behaves the same, where you can tell.
- **Every claim as a failing test first**, inside this copy only, as `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`,
  run with `npx vitest run <file>` from `raptor-port/`; a claim with no failing test is marked "not proved". **Never run
  `npm install`, `npm ci` or any package command** (`node_modules` is a link to another folder). No build, no browser,
  no full test suite. For the CSS, read it against the markup and say whether each button's height on a PC and a phone
  comes out as before.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding **the moment you confirm it**. A tidiness note on the changed lines, filed not fixed (repeated? named
  unclearly? a comment out of step?).
- Your hand-back is your final message; paste each proof test's full text in it.
