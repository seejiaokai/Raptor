# Scenario design brief: the FULL check of the Tracker's students as the app's people, and of the window that went (chat 713, 31 Dec 26)

You are a **scenario designer**, blind: another designer gets this same brief and neither sees the other's list. You design the walk: what a
walker drives in the real, built app through its own controls, at a phone's width (402, WebKit, touch) and a desktop's (1536, Chrome). Think at
high effort. Read only: build, test and run nothing, write no file, start no helper. Your whole report is your final message.
You read an exported copy of the branch with everything built. **Do not open:** `HANDOFF.md`, `docs/walk-ledger.md`, `docs/archive/`, or any other
file whose name holds `scenario`, `walk` or `review`. In your first line quote this brief's title and its last sentence.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785); a member does all an admin does on the Tracker, the flex figures aside (D1014). People take turns in one tab, signing out and in: an admin
of 142, one of its members, a master admin, an admin of 149. The demo's own two students, STUDENT A and STUDENT B, are linked to nobody: they are not the subject, a man picked in + Add is. A thing nobody can do in the
app today (`raptor-port/docs/cannot-happen-today.md`) is no scenario. Nobody can type a student or rename one any more.

## The promise (his; each full row: `grep -h '^| D4900 |' .claude/decisions-full/*.md`, in the shell)

1. **Who a student is (D4900).** One of the app's people, known by his puck's fixed id, never by a name: picked from the roster, never typed in, never renamed in the Tracker. He shows the callsign
   he has in the app, which only an admin changes, on Quals (an archived man's, on Admin → Users). + Add has no typed box and no OK; a search that finds nobody adds nothing; with nobody on the roster it adds nobody, and says why. One man's grades never become another's: two men may share a callsign on one course, each with his own marks.
2. **The Students card (D4901).** Each student is his number, the app's own puck with his CAT, and the ✕, in one outline, two to a row on a phone as on a desktop, one to a row where two would cut a name; the big ball below; no blue dot, no pencil. A press on the puck does nothing.
3. **The grey words (D4610, D4611).** "archived" or "deleted" follows his name wherever the Tracker names him, until he is restored; in the closed crew box, "arch" or "del". An archived man keeps his place on every course; a deleted one only on courses he finished (D4591).
4. **Import (D4900, D4591, D4611).** A backup's student is matched by who he is, whatever he is called there or here. A backup made before a man's delete never adds him back; the report names each man left out, and the question says when the file was made. Import never deletes marks (D132). A file of bare names, or one where one man is two or two are one, is refused for its students.
5. **What went, and what cannot break the app (D4822).** The Edit events button and its window are gone; Import and the add buttons are safe: no odd name and no bad file can leave the app blank. A chart that cannot be read opens for looking only: every save is refused in one sentence, and picking another chart or course is the way out. The costs told to him: a new event goes last in the order; many events are changed by Export, the file, Import; a code twice in that file is taken, and the two share one grade.

Drawings: `raptor-port/docs/mock/2026-12-31-trk-roster-only/` (its `img/`; the card is way A, `card-A-*`; + Add, the empty search and the empty roster) and `raptor-port/docs/mock/2026-12-26-five-drawings/` 3a to 3c, 4a, 4b. How it is built: `raptor-port/docs/superpowers/plans/2026-12-31-trk-roster-only-plan.md`, its design `…/specs/2026-12-31-trk-roster-only-design.md`; the window and Import: `…/plans/2026-12-30-tracker-edit-events-refusals-plan.md`,
`2026-12-31-trk-three-mends-plan.md`, `2026-12-31-trk-mends-redesign-plan.md`. The page: `.claude/rules/decisions/tracker.md`. Contracts, under `raptor-port/docs/`: `ui-contracts.md`, `undo-contract.md`, `data-model.md`, `feature-impact.md`. The code: `raptor-port/src/tracker/`. `the-change.diff` at the copy's root is all of it against the live app.

**Readings to judge, each supported, contradicted or his to decide:** a callsign changed in the app shows at once on every course, a finished one too, but whoever gave a mark keeps the name he had then (D1589); the pencils that rename a course or a chart stay;
names stay in capitals except on the puck; the grey word is in the Tracker's questions as well ("RECON · archived"); on a phone an archived or deleted student takes a row to himself; a man the app does not hold keeps the callsign he came with, and a plain name in place of a puck;
a chart changed meanwhile, or a list that cannot be read whole, stops the press and says "This change could not be saved."; adding and removing a student stay outside Undo (D372); a man taken off his last chart starts clean if picked again.

**Not findings:** grading a new or changed event before ✓ Save changes (filed); which prerequisites an arrow gives or takes, and ↺ Reset layout (another job); a student stored before this change with no link to a person; the damaged-file refusal's wording, still today's; a third row of the Tracker's bar at 360 wide with a long name.

## What to hand back

1. Every surface, door, writer and reader of the five, with where its sign and gesture should be. Mark any the text above lacks. Among them: every place anywhere in the app that shows, picks, counts, saves, exports, deletes or restores a Tracker student, or that changes a callsign, a CAT, a seat, or who is on the roster, and must reach the Tracker.
2. 22 to 30 ranked scenarios: **ID · part 1 to 5 · setup (person, page, size, made through the app's own controls) · action, each press · EXPECTED with its source · what
   would disprove it.** No source: write "RECORD exactly what it says". Cover: two men of one callsign on one course (one archived or deleted), graded, one removed, exported and brought back; a callsign changed on Quals with the Tracker open, on one chart and several, before and after a backup; archive, delete, restore, each with him on a finished and an unfinished course; a man on
   two charts of a course removed from one; a backup from another squadron, from before a delete, of men in another order; another chart, course or squadron picked while + Add, Remove's question or Import's question is up; Crew order; a member as well as an admin; Undo and Redo around an add and a remove; the pace, lull periods, Show All, Overall and the ball's wedges each following the right man; six, twelve and a
   long-named student on the card; the costs of part 5 pressed as he would meet them; an add button given an odd name; reload, sign-out; and what is saved after a reload, not only the screen.
3. One **plain-user round**: an ordinary half hour for an instructor (students added, a course start set, a week's events graded, Info read, the order changed, a man taken off, a backup saved and brought back), every control that opens or closes something
   pressed, then every other place that should show the result looked at.
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", and lessons 34 to 62 in §7.11 of `raptor-port/docs/bug-check-order.md`, the scenario that carries it, or one line why it cannot apply (group those).
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,500 words.
