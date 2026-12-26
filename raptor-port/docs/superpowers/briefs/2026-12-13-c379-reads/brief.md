# A blind code read — the brief (the same words for every code reader)

**This folder is an exported copy of the branch `claude/draft-count-handover-360` at commit 3260c6e86, made for a blind
read.** The branch's `HANDOFF.md` block for this job, this round's evidence sheet, its scenario lists and the backlog
item's last line (chat 378's) were taken out of the copy, each replaced by one line saying so. Do not look for them
anywhere else, and do not look at any other reader's report or any walk's report. If, after a compaction of your own, a
handoff block is pasted into your context, do not read it, and name that it happened in your report. The copy is yours:
nothing you write here reaches the project.

## What you read

`.read/scope.patch` — the `raptor-port/src` part of the branch against `main` (51c700ca5): the job
`[DRAFT-COUNT-HANDOVER]` (in `OUTSTANDING.md`). In short, what it built:

1. **The day's heading in fixed places** on Edit Schedule, View-only Sched and the Scheduler Board, phone and desktop
   (`ui/html.ts` dayStatParts / dayHTMLBody, `ui/board.ts`, `ui/scheduler/29-day-head-places.css`): one count a day —
   "N pending", else "N new", else a History button (the clock alone) — the History button on View-only's issued face
   too; "To sign" / "To publish" on the line of amendments; the Board's day section in the week's order.
2. **The count rebuilt as "what you last knew against what stands now", per place** (`ui/changesmodel.ts` newPlaces,
   unitsOf, freshOf, the memo, chgDayNew, dayFresh, weekNew, the OG tag's places), with two new saved fields on every
   history line, `pl` (a place) and `pv` (its before / after) — written by `state/changelines.ts` and
   `engine/editlog.ts`, kept across a reload by `elogLoad`.
3. The ⓘ Day details panel reading the same count; the changes window's parts; the glyph.

Read the changed files whole where you need to, in this copy (`raptor-port/src/...`), not only the patch: a defect may be
a call site that is missing — a writer of the history that gives no place, a surface that draws the count its own way,
a reader of the saved fields.

## The promise — from his rulings (full rows in `.claude/decisions-full/scheduler.md`; open each before relying on it)

Each line below is the scheduler page's rule sentence for it (`.claude/rules/decisions/scheduler.md`):

- **D3466, D3462:** on a day not yet published a change you had seen, then put back by someone else by Undo or by hand,
  shows "1 new"; a change and its put-back you never saw show nothing; a put-back you make yourself shows nothing new.
- **D3954, D3955, D3956, D3957:** your own change that someone else then puts back shows "1 new"; a place someone else
  changed that you change yourself before seeing theirs is not new, the place their change left still counting; one
  changed input counts once, as "pending" does; and a day someone else published that you have not looked at since
  shows "1 new".
- **D170, D118, D172, D3461:** someone else's change is "new to you" until you mark it seen, in your own view only; a
  day not yet published shows only that "N new" in its heading, counted as a published day's pending is: a move one,
  never by the cells touched, and a change and its Undo, or a move put back, nothing, whoever made them — no "N new",
  no gold dot — the changes window still listing both lines, unless someone else put back a change you had seen or
  made, then "1 new". On a day not yet published a changed puck wears the "OG" corner tag (D172).
- **D109, D113, D736:** a move is one, a swap two; a replacement in one seat is one; in a crowd each man taken off or
  added is one; on a published day a shared input filed, taken off or re-timed is one change, one man taken off its row
  or added to it one change each.
- **D3501, D3959, D3964, D338:** every day's heading, published or not, shows in one place only what needs you: "N
  pending" on a published day with changes waiting, else "N new" in "N pending"'s colours, not solid orange; with
  neither, a History button with no number; the plain "N changes" goes on every day; every line of the window stays; on
  View-only Sched the issued face of a published day shows that History button too, the clock alone, no count, a member
  opening the full history from it. The history outlives a sign-out and a reload; what is new is kept per person.
- **D171:** members open the changes window from a day's own count or, where no count shows, its History button; an
  admin's door is the clock icon only, on Edit Schedule only, its number what is new to him across the whole loaded week.
- **D169, D211:** members see the full change history, read only.
- **D3494, D3498:** a day's heading is one layout in fixed places on Edit Schedule, View-only Sched and the Scheduler
  Board, phone and desktop — every part keeps one spot on every day, and the heading's height never changes with the
  day's state, only the line of amendments under it taking a second line on a busy day.
- **D3495, D3497:** the working-copy marker reads "To sign" while any of the four sign-offs is missing or no longer
  valid, and "To publish" once all four are valid and the change has not gone out; never on the issued face; on the
  line of amendments, straight after the waiting amendment.
- **D3496:** on the Scheduler Board a day's section runs in the week pages' order: what is waiting, the version selector
  and its ⓘ on top, then the version tag and Unpublish left and Publish right, then Signed, the line of amendments, and
  the sign-off boxes last.
- **D148:** Undo reverses only your own changes; its list clears at sign-out.

## The open readings — targets: rule each supported / contradicted / his to decide

The build settled these readings, to be put to him (the item's "Chat 372" line in `OUTSTANDING.md`): (a) D3957's "not
looked at since" = until "Mark all as seen" (opening the day or the window marks nothing); (b) D3956 widened: all lines
of one input count 1; an input filed since you last knew it counts 1 with its people; once known, each person in or out
counts 1 (D736) and its other changes 1 more; (c) a man taken off a seat and put into an input (or one input to another)
the same day pairs as one move (D109); (d) a new row and the cells typed on it count separately; (e) on a published day
with changes waiting the ⓘ panel shows the pending count with no gold dot, the heading's chip carrying one; (f) a
sign-off is compared by callsign, so a rename in between reads 1 new; and as designed, the Leave War's lines, Quals,
postings, "sorted", templates, plans and OIL Earn switches have no place (an OIL switch off and on again by someone
else, unseen, reads 2 new). `npm run readings` also flags D3964, D3960, D3957 and D3494 as naming an "agent's reading"
not marked open — read their full rows. For each ruled word in the promise, say what the code makes it cover — a reading
nobody listed is a finding.

## Where to look

The area page `.claude/rules/decisions/scheduler.md` and its full rows in `.claude/decisions-full/scheduler.md`; the job
item `[DRAFT-COUNT-HANDOVER]` in `OUTSTANDING.md`; the count's design
`raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md`; the saved data's contract
`raptor-port/docs/data-schema.md` §Edit log; `raptor-port/docs/ui-contracts.md` §The one changes window; the look-only
rows (`grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`, with the shell — the Grep tool hides
a long row); the approved drawings `raptor-port/docs/mock/2026-12-11-draft-history-button/` (index.html; its pictures
were left out of this copy).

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
  `main` (51c700ca5) behaves the same, where you can tell from the patch.
- **Explicit negatives:** "I checked X and found nothing", for each area you covered.
- State each finding in your output **the moment you confirm it**, not only at the end — a stopped run keeps what it found.
- A proof test is welcome: write it inside this copy only, as `raptor-port/src/zz-proof-<your name>-<n>.test.ts(x)`, and
  run it with `npx vitest run <file>` from `raptor-port/`. **Never run `npm install`, `npm ci` or any package command:**
  `node_modules` here is a link to another folder, and an install through it wipes that folder.
- A tidiness note on the changed lines, filed not fixed: three questions — is anything here repeated, is anything named
  unclearly, is any comment out of step with the code? No size number; the rules engine is out of scope for this note.
- Your hand-back is your final message (do not try to write a report file into the project).
