# A blind code read — the brief (the same words for every code reader of this round)

**This folder is an exported copy of the branch `claude/draft-count-handover-360` at commit ef0114b80, made for a blind
read.** The branch's `HANDOFF.md` block for this job, this check's evidence sheet, its scenario lists, every earlier
reader's report, the builder's reports and two backlog places were taken out of the copy, each replaced by one line
saying so. Do not look for them anywhere else — not in the project's own folders on this PC, not in `D:/raptor-work/`
outside this copy — and do not look at any other reader's report or any walk's report. If, after a compaction of your
own, a handoff block is pasted into your context, do not read it, and name that it happened in your report. The copy is
yours: nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the changes of ONE fix round (fix round 4) on this branch, against the commit before it
(37af95786), in `raptor-port/src` and `raptor-port/docs/data-schema.md` (and `data-model.md` if changed). The branch
builds the job `[DRAFT-COUNT-HANDOVER]` (in `OUTSTANDING.md`): a day's "N new" count rebuilt as "what you last knew
against what stands now, per place". Three earlier rounds of reads found faults; this patch is the builder's fix of the
last round's, each with a test that failed first, in `src/ui/draft-count-fix4.test.tsx` (it passes now). Several of the
last round's faults were caused by the round before's own fixes. Your job is to find what is STILL wrong, above all what
this patch broke or left out — a fix that holds for its own test but not for the next case of the same kind.

What the patch changes, in short (mostly `ui/changesmodel.ts` newPlaces):

- **D1 — the lines behind a count are the lines the window lists.** An input's detail line (its remark, times…) written
  while the input stood on another day or in another week is now listed on the days the input stands on now, in that
  day's and the week's changes window, and "Mark all as seen" there marks it, with its Undo and Redo lines
  (`engine/editlog.ts` `elogRowsForDates`, `elogInputDays`; `linesFor`, `elogWeekRows`, `chgDayHasLines`).
- **D2 — a sign-off box: what you last knew is what it showed.** Every new history line now stores what the day's four
  sign-off boxes show after it (a new saved field, `boxes`, read back by `elogLoad`, written in `push`); the count
  replays it, and the old guess (`knownEdit`, the `silent` mark) is gone.
- **D3 — every known save of an input keeps what you knew of where it stood**, not only the latest edit of each detail.
- **D4 — the dates detail counts only on days inside both the span you knew and the span now**; a day entered or left
  is the input's presence alone.
- **D5 — where an input is filed (programme / Unavailable) is a detail of its own**, played on the reject and accept
  lines too, apart from whether it stands on the day.
- **D6 — identical warnings merged into one keep every row that gave them** (`engine/validate.ts`, `keys`, `shared`);
  a hide names one owning row only when all come from one row (`engine/warnhide.ts` `warningOwner`, `hidePlace`,
  `readHidePlace`, shared by the writer `state/changelines.ts` and the reader).
- **D7 — a hide counts only while a warning with its key still stands on the day.**
- **D8 — tested only:** a leave moved on the Leave War.
- `docs/data-schema.md` and `docs/data-model.md`: the new field, and sentences put back.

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
  the history outlives a reload. A day reads new only while a line on it is new to you, until you mark it seen.
- **D2800, D2801:** an input's OIL answer and a hidden warning leave the four sign-offs standing.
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
failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Walk the
orders that matter: a change before, during and after a move; by you and by someone else; seen and unseen; undone and
redone; in another week; a shared input; deleted and restored; rejected and accepted again; a reload between steps. For
every count a day shows, check that the changes window lists something new there and that "Mark all as seen" clears it.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.**
If the app would do it again to NEW data, report it. A scheduler is always an admin (D785). **Not in scope (put to him
already, do not report):** the OIL switches' history lines having no place; the changes window's words for a man moved
to the end of his own crowd; whether a hide should still count once its warning no longer stands (the builder made it
not count; he is asked).

## What to hand back

- Each finding: setup → action → what the screen shows → what it should show; its cause (file and function); exact,
  step-by-step fix instructions, described as what the app must do. Rank them, most harmful first. Say whether the
  commit before the patch (37af95786) behaves the same, where you can tell.
- **Every claim as a failing test first**, inside this copy only, as `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`,
  run with `npx vitest run <file>` from `raptor-port/`; a claim with no failing test is marked "not proved". **Never run
  `npm install`, `npm ci` or any package command** (`node_modules` is a link to another folder). No build, no browser,
  no full test suite.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding **the moment you confirm it**. A tidiness note on the changed lines, filed not fixed (repeated? named
  unclearly? a comment out of step?).
- Your hand-back is your final message; paste each proof test's full text in it.
