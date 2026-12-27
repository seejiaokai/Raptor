# Scenario design brief: the FULL check of [DRAFT-COUNT-HANDOVER], what is released (chat 595, 25 Dec 26)

You are a **scenario designer**, blind: another designer gets this same brief and neither sees the other's list. You design the walk: what a walker drives in the real, built app through its own controls, at a phone's width (402, WebKit) and a desktop's (1229 and 1536, Chrome).
Read only. Do not build, test or run the app, write no file, start no helper. Your whole report is your final message.
**Do not open:** `HANDOFF.md`, anything in `docs/handpass/`, `docs/walk-ledger.md`, `docs/archive/`, or any other file in `docs/superpowers/briefs/` whose name holds `draft-count` with `scenario`, `walk` or `read`. A builder is changing `src/ui/changesmodel.ts` and its tests while you read: go by the rules below, not by half a change.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785). People: Saber (admin), Hunter (made a second admin in the walk's world), Ranger (member). They take turns in one tab, signing out and in.

## What is released, and what is parked

Every day on Edit Schedule, View-only Sched and the Scheduler Board has a heading in fixed places with ONE place for a count: "N pending", else "N new", else the History button (a clock alone). The count opens the changes window: tabs "To go out", "New to you", "All changes" (with "Affects schedule · Everything"). His D4567 releases this with the simple "N new" and parks the exact count behind a switch that is off.

**"N pending" must count exactly as the live app does:** any difference is a finding.

**The simple "N new":** what you last knew of each place against what stands now, place by place, for each person, members too.
- Another's change is new until you press "✓ Mark all as seen"; opening, reading and scrolling mark nothing. Your own change is never new to you.
- A change you saw, put back by another (by hand or Undo): 1. A change and its put-back you never saw: nothing, both lines stay in "All changes". Your own change put back by another: 1 (D3466, D3462, D3954).
- You change the same place yourself: theirs is settled. The place it left elsewhere still counts (D4569).
- A move is one, across any number of places on one day; a swap two; a replacement in one seat one (D109, D113). One changed input is one, its row included; on a known shared input each person in or out is one (D3956, D736).
- No sign-off counts (D4192). Publishing adds nothing, nor its Undo or Redo (D4296).
- Another's withdrawal, by Withdraw or Undo, of the newest issue you last marked seen or issued yourself: 1 while it stands; nothing once it is out again; two withdrawn, 1; one you never marked seen, nothing (D4292, D4202).
- **New today:** an Inputs calendar note, an input's documents, its LATE mark and a day title add nothing, alone or by Undo and Redo, and are never NEW (D4296). A schedule note counts, scheduler-only too. An input whose time AND document changed is 1. Your own document on another's unseen input still shows you knew that input.
- **One number:** the heading, the gold dot beside "N pending", the ⓘ Day details panel, the window's day dots, Edit Schedule's top clock (the week, a place once), the History bubble, the OG tag on a puck, the NEW marks and "New to you" agree on WHETHER anything is new. "New to you" may list more lines than the number.

**Doors** (D4290): "N new" opens "New to you". "N pending": "New to you" while its gold dot shows, else "To go out". The top clock and the Board's History: "New to you" if anything there is new, else "All changes". A day's own clock: "All changes". View-only Sched's issued face has the clock alone (D3959). No door opens on an empty "New to you".

**Heading** (D3493 to D3498, D3502, D3964): one layout in fixed places on the three pages, its height the same whatever the day's state; only the line of amendments may wrap. "To sign" while a sign-off is missing, "To publish" once all four stand, on that line, never on the issued face. "N new" looks like "N pending".

**Saved:** the history and each person's "seen" survive a reload, a sign-out and a change of week.

Full rows, from the project's top folder, in the shell: `grep -h '^| D4296 |' .claude/decisions-full/*.md`. The page: `.claude/rules/decisions/scheduler.md` §History and undo, its lines ending [D4567,D4569]; other lines there on how a number counts, marked "not built" or not, wait and are NOT requirements. Look-only choices: `grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`. Contracts, under `raptor-port/`: `docs/ui-contracts.md` (the one changes window), `docs/feature-impact.md`, `docs/data-schema.md` (edit log). Where to click: `docs/find-your-way.md`.

**Not findings:** "new" not stopping two weeks after the week; no number on "✓ Mark all as seen"; a changed CAT counted as it is; no history of OIL settings or of reordered notes; the member's "Read only" foot gone; a man moved between two items listed under both and counted once; anything only the switched-off count would do.

## His test of a wrong number (D4567)

Mark every counting scenario **ORDINARY** (a scheduler does it in a normal week) or **RARE**. A wrong number on an ordinary day goes to him with its cost; a rare one a count out is filed. **A change hidden from the list is always a fault.** Put most of your scenarios on ordinary work.

## What to hand back

1. Every surface, door, writer and reader of the count, the heading and the window, with where its sign and gesture should be; mark any the lists above lack.
2. 25 to 35 ranked scenarios: **ID · ORDINARY or RARE · setup (person, page, size, the day's state) · action, each press by the app's own controls · EXPECTED with its source (a ruling above, a contract line, "as the live app") · what would disprove it.** No source: write "RECORD exactly what it says". Cover: every ordinary writer (a seat, a time, a note, a row added or removed, a cancel, an input filed, changed, moved, deleted, a template, a plan switch, a sort, a sign-off, a publish, a withdrawal), two admins and a member, both orders of seen and change, a published day and a draft, reload, sign-out, another week, the Board, View-only's two faces, a look at an older version, phone and desktop, and today's new rule with its mixed cases.
3. One **plain-user round**: an ordinary hour of planning by two admins and a member, start to finish, every control that opens or closes something pressed, then every other place that should show the result looked at.
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", the scenario that carries it, or one line why it cannot apply.
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,000 words.
