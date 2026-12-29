# The published record's look-back fixes — the evidence sheet (chat 626, 28 Dec 26)

[ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`. The plan: `../superpowers/plans/2026-12-28-lookback-published-rest-plan.md`.
Written as the check goes; a blank cell is a place nobody has looked at yet.

## 1. The tier: FULL
| Question | Answer |
|---|---|
| Money, earned leave | No: nothing here reads or writes OIL. The names' hold gains a value (`bl`) beside the OIL ones and leaves them alone |
| The published record | **Yes:** what reads pending on an issued day, and when the four names fall |
| Saved data | **Yes:** history lines carry new places (`mark:`, `order:`), a signature carries `bl` |
| A shared drawer | **Yes:** the bubble, the gold dots, both tabs of the changes window |
| A new gesture or mode | No: every button and drag was there; each now leaves a line |
| A new surface | No |
| Roles | No: who may press what is unchanged; no line of `perms.ts` is touched |
| The warning list | No: `faceRuleValsCompared` is read by the checks (`validate.ts`, `weekctx.ts`) only to know if a setting shows |

## 2. The rulings, each checked on the running build
| Ruling | What must be seen | Seen |
|---|---|---|
| D98 | Stores ticked and unticked back to what went out: nothing pending | |
| D103 | Anything waiting takes the four names down; put back, they return | |
| D186, D4205 | A changed brief setting waits only where the day printed a suggested brief, once a day, naming the flights | |
| D99, D119, D4585 | "To go out" names whoever made the change that stands | |
| D4135 | "red box off → on", "information only no → yes", "‹list› · order changed" | |
| D4078 | A section's sort "‹list› · Auto sorted"; Sort all one line for the day | |
| D4572 | A mark stands under its row's own name and a press goes to the row, as a cancel does | |
| D4203 | An Inputs calendar note's order alone writes nothing | |
| D4204 | The new lines stand under "Affects schedule" | |

## 3. The roll-call
Shows it = the line, name or count is right there. Usable = the press works there. Painted = what else stands on the same spot.

| Place | Shows it | Usable | Painted there |
|---|---|---|---|
| "N pending" on the day heading, Edit Schedule | | | |
| "N pending", the Scheduler Board | | | |
| "N pending", View-only Sched's working copy | | | |
| The four sign-off names, Edit Schedule and the Board | | | |
| "To go out": who and when, a mark | | | |
| "To go out": who and when, a new order | | | |
| "To go out": who, a person's own part gone | | | |
| "To go out": a store by its name | | | |
| "All changes", by Item | | | |
| "All changes", by Who | | | |
| "All changes" on View-only Sched, a member | | | |
| The bubble, the Board | | | |
| The bubble, Edit Schedule's week | | | |
| The gold dot, each marked box and day note | | | |
| The phone's "Tap a gold dot" hint | | | |
| Red box: flying line, duty, sim, Common Programme, Ground row | | | |
| Information only: Common Programme, Ground row | | | |
| Red box and information only on an input's own row (one line, not two) | | | |
| Order by drag: jet, flying line, wave, duty row, sim, Common Programme, Ground, day note | | | |
| Order by a section's Auto sort, and by Sort all | | | |
| A day note: deleted, dragged, Undo, a day template, another plan | | | |

## 4. The size of the walk
Planned by Astra on his word, "astra can plan the walk" (D4690, 28 Dec 26): its brief `D:/raptor-work/628/walk-plan-brief.md`, thinking level high.
The order on this job, on his word as read in D4691: the code reads, their fixes, then the walk.
No new route is owed to `find-your-way.md`: every button, drag and window here was there before; only what they leave behind changes.

## 5. Orders walked

## 6. Cases carried by a test

## 7. Pictures

## 8. Break tests

## 9. Errors seen

## 10. What was not walked, and why

## 11. Gates
On his PC, one file a run, 28 Dec 26: `lint:changed` no new finding; `rulecheck` OK; `intimesplit`, `intimehide`, `putback-marks`, `rowdrag`,
`storesback` (6), `briefleadblank` (8), `pendpart` (11) green.
GitHub's run of pull request 1088 on `7c58964500`: every job green but two unit parts, one test each (§12, 2 and 3); `histjump` 171 of 171 green there.
After the mends, on his PC: `vconf-readers` (2), `marklines` (12), `interact` (50), `rowdrag` (35), `changes-kept` (60) green; the type check and `lint:changed` clean.
After the redesign (finds 4 to 10), 21 files, one a run, all green: `orderplaces` (23), `orderwho` (6), `marktold` (3), `marklines`, `notelines`, `pendpart`, `pendwho`, `pendprint`,
`changes-kept`, `interact`, `histbubble`, `changesmodel`, `unitswitch-words`, `-lines`, `-doors`, `units`, `editlog`, `audit-a-editlog`, `restore`, `storesback`, `stores-edit`, `vconf-readers`.
Not run here since: `histjump`, `changes-doors`, `putback-marks`, `intimesplit`, `intimehide`, `rowdrag` and the whole suite: GitHub's run.

## 12. What the check found, and what became of it
| # | Found by | What | What became of it |
|---|---|---|---|
| 1 | `histjump.test.tsx`, before the walk | A history line with no place at all crashed the new lookup, and with it the gold dots and Edit Schedule's week. No line the app writes or loads lacks one (it is blank, never absent); the test's own hand-made lines do | Mended in `editlog.ts noteOf`; every older reader allowed for it |
| 2 | GitHub's run of pull request 1088 (`interact.test.tsx`, "changes nothing and marks nothing on a day already in order") | Sort all on a day already in order gave rows their hidden ids, outside any command, only by looking at the order (`rowlines.ts ordersOf`). In the running app every row already has one, so nothing showed | Mended in the code, the test untouched: `ordersOf` only looks; ids are asked for in `logOrders`, once something moved |
| 3 | The same run (`vconf-readers.test.ts`) | The new read of the brief setting (`publish.ts briefBind`) was not on the list of who reads the settings held in memory | Listed, as the test asks: the schedule in view's, the same kind as the read beside it |
| 4 | Both scenario designers, blind to each other (`../superpowers/briefs/2026-12-28-lookback-published-scenarios-opus.md`, `…-astra.md`), before the walk | A new order of the day's notes: the line is written, "To go out" says "earlier" | Red first (`orderwho.test.tsx`). The fix of R2-3 had failed once, so a fresh Fable found the cause and redesigned it (D4340; `…-redesign-fable.md`): three places each kept their own list of lists. One list now, `engine/orderplaces.ts`, and a test that fails on a list with no reader |
| 5 | Both | In-time lines put in order by Auto sort or Sort all: "earlier" | Red first; the same redesign (`pendlist.ts lineOrderEdit`) |
| 6 | Both | Sort all with nothing anyone sees moved wrote "Every section on Monday sorted" | Red first; no line, and the note says "Already in order" (the host's choice, to be told him) |
| 7 | Astra | The bubble on an input's own row: a bare "off → on" | Red first (`marktold.test.tsx`); it says "red box off → on" |
| 8 | Astra | A marked jet dragged above its neighbour: the bubble still headed "#2" | Red first; headed by the row's name today, a cancelled row's too |
| 9 | Astra | Stores ticked by Hunter, then the squadron's store list put in another order: "earlier" | Red first; kept and matched by the stores' own keys |
| 10 | Fable, reading | An In-time line dragged, then another line of the wave retimed: "earlier" | Same redesign; `orderplaces.test.tsx`, "dragged by Saber, then another line retimed by Hunter" |
| 11 | Astra | With OIL Earn on, a row's name is a switch, so a mark's dot and bubble are not there | Not this job's: every name box in that mode, cancels too. The walk RECORDS it; filed, [DRAFT-COUNT-PREEXISTING] (36) |
| 12 | The Opus code reader, 28 Dec 26; each pressed again by the host | Five, on whose name shows once a plan is switched: a hidden warning; an input deleted, moved or taken off; a person deleted; a version loaded after a meeting was re-timed; an amendment taken back | He was told (D4721) and chose D4780: built 29 Dec 26, each right now (`whodid-shelves.test.tsx`) |
| 13 | The two views he asked for, a Fable's and an Astra's, blind; each pressed | Seven more: a meeting put back; its red box; a person deleted after the plan came in; one line with a part from a meeting and a part from a plan; and with no switch at all, a SANS tick for later dates, and two notes or lines with the same words | The same build |
| 14 | The second Astra code reader, 29 Dec 26; pressed | With no plan: two people give two different notes, In-time or Traffic lines the same words, and the later one is named for both; a Traffic line cleared and taken off is given to whoever clears and refills another | The same build |
| 15 | The same reader; pressed | BOMBS and STORE BOMBS shared one hidden key, so each wore the other's tick, and with one on the list the other was refused. Made by this job's own cure for BOMBS | Red first (`boxwords.test.tsx`, "BOMBS and STORE BOMBS are two stores"); BOMBS has a key no name can be turned into |
| 16 | The same reader; pressed | The standing test rule let an untold change by one person off when somebody else changed another box of that day | Red first (`record-rule.test.ts`, "it is still owed after somebody else…"). No press in the app is known to do it |
| 17 | The same reader | "To go out" says "2 TKS" where it said "tk2" for a store since taken off the list: the words of a line changed | Kept: it is the backlog's own "tk2" line, cured here, and he is told it at the close |
| 18 | The first Astra code reader, 29 Dec 26, blind; pressed | An empty note added and taken off by Hunter takes the name of Saber's earlier deletion of another note. Its other six finds are rows 12 to 17 again | The same build as row 12 |
| 19 | The builder of D4780, 29 Dec 26, by its own random check | Twelve more wrong or missing names; the last 80 of its rounds (20,930 names) met none | Cured, in the same build |
| 20 | The same builder; the app before this job does it too | An amendment can go out without a meeting that was moved away and back, and the app puts it on at once: a change waits that nobody made | Filed: [APP-PUTS-MEETING-ON] |
| 21 | The plan's checker, 29 Dec 26, blind; pressed again by the host | Two wrong names round a meeting and plans: put back by Saber, then another plan picked and the first again: Hunter; a row a plan still holds of a meeting under Unavailable, the meeting moved away and back: Hunter | He was told and chose, 29 Dec 26 (D4781, D4782, then D4783): picking a plan never changes whether a meeting is on (question 1 of 29 Dec, https://claude.ai/artifact/JjDG2pw7ajpctGsxpipGD8). Built the same day (`plan-inputs.test.tsx`) |
| 22 | The Opus code reader of that build, 29 Dec 26, blind; pressed (11 of its 16 tests fail) | Wrong: a person who moved between a meeting and another place, when the meeting is then rejected; a posting out moved to another day by a second hand. Lost: a rejected meeting's row on a plan; people changed on a meeting deleted on another plan; a posting out with "Delete" once it runs. Blank where his words ask for "earlier" | Built with row 21 (the names plan §12) |
| 23 | The second Astra reader of that build, 29 Dec 26, blind; its 12 failing cases pressed | Wrong: the first of two ALL AVAIL dragged off the row and another put on (older); an older version loaded over two In-time or Traffic lines alike with another line gone too; more than 64 ways, then two versions loaded. Lost: a line nobody else touched, beside seven pairs alike; Auto sort and Sort all with two lines alike; a placeholder put on and taken off by one person hides the next one's maker. 8,196 of the app's own tests pass; none weakened | Built with row 21 |
| 24 | The first Astra reader of that build, by its tests, pressed (7 of 10 fail); its report not in at 10:40 | Row 22's posting out moved by a second hand, and more of its kind: a posting that archives or deletes leaves the meeting's lines without a name, or with the name of whoever moved the meeting before; blank for "earlier" | Built with row 21 |
| 25 | The read of that last round, 29 Dec 26, afternoon: two Astras and an Opus, blind; the three met the same faults apart | At a pick, "1 pending" nobody made: a meeting's row at a new place among rows of one start, or a warning kept with its old place; the look at a plan with a meeting's old words; words typed on a deleted meeting's row on no line of "To go out" | Red first; mended (`drafts.ts`, `validate.ts officialDiverges`, `penditems.ts inputOfRow`) |
| 26 | The same read; on the live app too | A two-day meeting shown in conflict with itself on a published day | Mended, then taken out with row 28: [MIDNIGHT-CLASHES] |
| 27 | The same read | A meeting cut short by a posting had no name | Red first; it names who set the posting (`pendlist.ts`) |
| 28 | The read of those mends, two Astras and an Opus | **Made by the cure of row 26:** an accepted meeting of the day beside was told by nobody against work past midnight, so a published Thursday lost its clash, then a count and its four names | Its cure made false warnings (row 36), so both are out: the warnings are the live app's, [MIDNIGHT-CLASHES] |
| 29 | The first Astra of that read | **Made by the cure of row 25:** a line typed by hand between two meetings of one start, on one plan alone, moved as another plan was picked and this one again: "1 pending", the picker named, a signed plan unsigned | The cure had failed once, so a fresh Fable redesigned it (D4340); built by the host (`drafts.ts landAsLive`), 120 random rounds green |
| 30 | The same read | Two names: a meeting ended by postings; one moved and re-timed by two people | Red first; mended |
| 31 | The same read; each pressed on the live app too | Older faults of the published day's list | Filed: [BROUGHT-BACK-ROWS], [COMMON-ORDER-SILENT], [REFILED-READS-PENDING], [PICKER-WEEK-EDGE] |
| 32 | The Fable of row 29 | Three plans, one without the typed line: one "order changed" too many. The plan's checker showed it is this build's own, pressed on both by the host: the live app gives the plan back as it went out | First filed, wrongly; OPEN: a fresh Opus and a fresh Astra redesign it (D4597), [PLAN-ORDER-THIRD] |
| 33 | The last read, its Opus, 29 Dec 26, blind; pressed by the host | A Friday meeting made Thursday to Friday: "earlier", or whoever had changed its time. An ordinary press; older | Red first; it names who moved its first day (`whodid-inputs-people.test.tsx`) |
| 34 | The same | A meeting rejected and put back where it stood took the name of the later move: made by the cure of row 30 | Red first; the row's own mover is asked |
| 35 | The same | A man dragged from tomorrow's meeting onto tonight's item: the drag said he was still at it. Made by the cure of row 28 | Gone with row 28's cure |
| 36 | The last read, its second Astra; its proofs run by the host on the live code and here | Eight round midnight: a meeting in conflict with itself on an issued day, a sim's debrief judged on the wrong morning, one clash told on two days, two told as one, ALL AVAIL, SC MAIN's evening before | The parts made by rows 26 and 28 are gone with them; the rest is on the live app, the same tests failing there: filed as one job, a design first, [MIDNIGHT-CLASHES] |
| 37 | The last read, its first Astra | Nothing new on the pick; the random test checks less than it says (no road by a third plan, not the four names one by one, nothing on a dragged list) | Told to the designers of row 32 |
| 38 | Himself, 29 Dec 26, evening | Row 32, how it should work: each plan a sheet of paper, pasted as saved | D4785; to be built |

**How often, counted 29 Dec 26:** the Opus reader's random rounds 601 to 700, 27,726 names, one published Friday changed by three people without pause. The app live today: the wrong person 563 times, nobody 3,528 times where one was known.
This build: 19 and 20. The rounds hold no posting, no placeholder and no version loaded over lines alike.
