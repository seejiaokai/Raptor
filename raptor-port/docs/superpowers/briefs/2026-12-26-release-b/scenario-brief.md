# Scenario design brief: the FULL check of the release he chose, "new" out and the better "pending" in (chat 601, 26 Dec 26)

You are a **scenario designer**, a fresh Opus on high thinking, blind: another designer gets this same brief and neither sees the other's list. (Astra's seat is filled by an Opus: no Astra run without his yes, D4595.) You design the walk: what a walker drives in the real, built app through its own controls, on a phone (402 wide, WebKit) and a desktop (1440, Chromium).
Read only. Do not build, test or run the app, write no file, start no helper. Your whole report is your final message.
**Do not open:** `HANDOFF.md`, `raptor-port/docs/handpass/`, `docs/walk-ledger.md`, `docs/archive/`, or in `docs/superpowers/briefs/` anything named `draft-count` with `scenario`, `walk` or `read`, or any file beside this one. The branch still changes while you read: go by the rules below, not by half a change. The app you design for is this branch joined with chat 604's, its new count of "pending" switched on.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785). People: Saber (admin), Hunter (made a second admin in the walk's world), Ranger (member), a guest. They take turns in one tab, signing out and in.

## What is released (D4585)

**A. "New" is out of the app whole.** Nowhere, for no one: "N new" (days, ⓘ Day details, top clock, week tab), "New to you", "Mark all as seen", a gold dot on "N pending" or on the window's days, a NEW or OG tag.
- A published day with changes waiting shows "N pending", which opens the changes window on "To go out". Any other day with a line in its history shows the plain History clock, which opens "All changes"; so do Edit Schedule's top clock (the week) and the Scheduler Board's History (the day). View-only Sched's issued face has the clock alone (D3959).
- Stays: "All changes" with who and when, by item or person; "Affects schedule · Everything"; "To go out"; a press on a line landing on its change; the History bubble's gold dots, which show who changed each detail; a cancelled row under its own name (D4572); an input's lines on the day where it now stands; the amendment tags.

**B. The better "N pending" is on.** It compares the day with its last issued version and counts whole changes:
- An item added or removed 1; on one kept: each person in, out or moved 1, a replacement in one place 1 (both names shown), one man out of one place and another into a different place 2, a swap of two seats 2, changed times 1 together, words and marks 1 together, each list put in a new order 1 (D4165 to D4167, D4197, D4308).
- A meeting's time and remark 2; Pike for Ranger and a later start 2, whether Ranger was alone or Blade stays; both times of one row 1; a slipped flight (its start, its in-time and what follows from them) by the page's own lines.
- A new wave 1 for all its lines. On a kept wave: 1 for each in-time or traffic line changed, added or removed, 1 for each such list reordered (D4309, D4531).
- An input and its row are one. A shared input filed, taken off or re-timed 1, its people named. One person's own hours on a shared input 1, on his own line, never 2 (D4540).
- What the day prints about a person (CAT, seat, SXO, posted out): 1 a person a day, however many marks; two people 2; on each published day that prints him. The suggested-brief setting 1 a day, naming the flights and who changed it. Each kept warning that appears, clears or is reworded 1 (D4205, D4208).
- A plan switched in, a template or a saved version loaded: each difference counts (D4167). No sign-off counts (D4192). Publishing, its Undo and its withdrawal add nothing. Put back by hand or by Undo: nothing waits, both lines stay in "All changes". Input documents and LATE marks add nothing; schedule notes count.
- **One number:** the heading, ⓘ Day details, "To go out" (tab, heading, lines), the Board's heading, the sign-off line, the Amendments panel, the publish message, "Discard N edits", the plan-switch message, and the number an amendment stores. An amendment issued BEFORE the count changed keeps its number.

The full rules: `.claude/rules/decisions/scheduler.md`, lines 487 to 554; a line there marked "not built" is no requirement. Full rows, from the project's top folder: `grep -h '^| D4165 |' .claude/decisions-full/*.md` (also D4166, D4167, D4197, D4205, D4208, D4210, D4293, D4294, D4308, D4309, D4531, D4532, D4540, D4585). Look-only choices: `grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`. Contracts, under `raptor-port/docs/`: `ui-contracts.md` (the one changes window), `engine-rules.md`, `feature-impact.md`. Where to click: `find-your-way.md`.

**Not findings:** a dragged row, flying line or wave, the red box and "information only" write no history line; a moved, heavily rewritten in-time line counted as one out and one in; anything only a scheduler who is not an admin could do; what nobody can do today (`cannot-happen-today.md`).

## His test of a wrong number (D4567)

Mark every counting scenario **ORDINARY** (a scheduler does it in a normal week) or **RARE**. A wrong number on an ordinary edit goes to him with its cost; a rare one a count or two out is filed. **A change hidden from the list is always a fault.** Put most of your scenarios on ordinary work.

## What to hand back

1. Every surface, door, writer and reader of the heading's count, the clock and the window, with where its sign and gesture should be; mark any the lists above lack.
2. 25 to 35 ranked scenarios: **ID · ORDINARY or RARE · setup (person, page, size, the day's state) · action, each press by the app's own controls · EXPECTED with its source (a ruling above, a contract line) · what would disprove it.** No source: write "RECORD exactly what it says". Cover every ordinary writer (a seat, a time, a note, a row added or removed, a cancel, an input filed, changed, moved, deleted, one person's own hours, a CAT, a template, a plan switch, a sort, a sign-off, a publish, an amendment, a withdrawal), each put back too; two admins, a member and a guest; a draft, a published day, a day taken back; reload, sign-out, another week; Edit Schedule, the Board, View-only's two faces, a look at an older version; phone and desktop. At least five that hunt for a left-over of "new", with someone else's changes unseen.
3. One **plain-user round**: an ordinary hour of planning by two admins and a member, start to finish, every control that opens or closes something pressed, then every other place that should show the result looked at.
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", the scenario that carries it, or one line why it cannot apply.
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,000 words.
