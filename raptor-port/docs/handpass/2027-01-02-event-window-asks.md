# The event window asks at one change, closes at a holiday changed, and "Move…" asks: the evidence sheet (chats 734 and 735, from 2 Jan 27)

[EVENT-WINDOW-ASKS] (D4991, D4992, D4993, D4994), branch `claude/event-window-asks-730`. The plan: `../superpowers/plans/2027-01-02-event-window-asks-plan.md`, cleared as V-15258770.
**OVERTAKEN IN PART, 2 Jan 27, 22:33 (his D5012, which replaces D4993 and D4994): "⇄ Move" stands beside "Edit" in the event's small box and the event window has no "Move…", so the "Move…" card, "Save and move" and roll-call 3 below are gone. What holds of the job now: parts 1 and 2, and "The simpler design", near the end.**
**FULL, HIGH risk, walk first, then the code reads (D4692).** An empty cell below is not yet done, never "fine".

## The eight questions
| Question | Answer |
|---|---|
| 1 Money (OIL) | YES: a public holiday or an off day kept, lost or overwritten decides OIL and leave |
| 2 The published record | NO: nothing is published, signed or amended here. The OIL list after a new public holiday on a published day opens as before: walked all the same |
| 3 Saved data | YES by what is written and when: a holiday waits for an answer, and a save refused at the last step is now told. No new thing saved, no change of shape |
| 4 A shared drawer | YES: "Discard what you typed?" (`DiscardCard.tsx`) is asked all over the app |
| 5 A new gesture or control | YES: "Save and move", "Discard and move"; and a question at presses that had none (the plan's "5 no" is older than part 3) |
| 6 A new surface | YES: the "Move…" card |
| 7 Roles | NO: who may change a holiday or an event is as before |
| 8 The warning list | NO |

Something new he will see: the two cards, both shown to him before they were built (D1625): `../mock/2027-01-02-event-window-move/`, `../mock/2027-01-02-event-window-move-card-2/`.

## Roll-call 1: everything that changes a holiday (does the event window close, is the question asked first)
| Door | Closes the window | Asks first | Keys and page after Keep editing | Proved by |
|---|---|---|---|---|
| Holidays form, Save, a new one | yes | yes, before anything is written | the form as it was; keys on Save | walk a1, a3; `eventwindow-holiday.test.tsx` |
| Save, one changed | yes; saved unchanged or refused: no | yes; unchanged or refused: no | the same | walk a1, a6; `eventwindow-holiday.test.tsx` |
| "Save and add another" | yes | yes, once only for two in a row | the form stays in front | walk a2; `eventwindow-holiday.test.tsx` |
| Delete | yes | yes | the form as it was; keys on Delete | walk a1, c2; `eventwindow-holiday.test.tsx` |
| "Import sheet", Add | yes where a row falls in the period on screen; read only, or 2027 rows alone: no | yes, at Add; Cancel never | the sheet stays, nothing added | walk a5; `eventwindow-holiday.test.tsx` |
| The save that waited for a new leave period | yes | yes, once, at Create | the holiday never saves itself after Keep editing (waited, and Redo); keys in the event's Name box, out of sight (to him, question 1) | walk a4; `eventwindow-holiday.test.tsx` |
| The same form, the Calendar opened from the Leave War's ⚙ | yes; the form or the Calendar stays in front | yes | keys on the form's button (to him, question 1) | walk a3, c (i); `eventwindow-holiday.test.tsx` |
| The event window itself, its "Edit presets", a move | its own Save and Delete close it as before; presets: must not, they change no event; a move starts from it | must not, it is the window's own act; "Move…": roll-call 3 | n/a | walk a9, b8; `eventwindow-move.test.tsx` |
| Undo, Redo (D4990, as before) | yes | yes with one change; untouched: no | nothing undone; keys in the Name box where the Calendar lies over it (to him, question 1) | walk a7, a8, c3; `eventwindow-undo.test.tsx` |
| Any other writer of a holiday found | none found by the walks; a squadron picked or a sign-out ends the window by its own road (below) | as below | n/a | walk c4, c5; the code readers are asked for this list again |

## Roll-call 2: every way out of the event window
| Way out | Untouched or put back | One change | Two forms named apart | Proved by |
|---|---|---|---|---|
| ✕ | quiet | asks, each of 14 changes | must not: no other form can stand with it at its own ✕ | walk a7, a8; `eventwindow-asks.test.tsx` |
| Escape | quiet | asks | the front form first | walk a7, a8; `eventwindow-asks.test.tsx` |
| A tap outside | quiet | asks | the same | walk a7; `eventwindow-asks.test.tsx` |
| Undo, Redo | quiet, one step, closed | asks, then one step | not met | walk a7, a8, c3; `eventwindow-undo.test.tsx` |
| Logout | quiet | asks | yes, one card names both | walk a7, c4 |
| A squadron picked | quiet | asks; Keep editing: keys on "142 ▾" | yes | walk a7, c4; `eventwindow-holiday.test.tsx` |
| A period picked | quiet | asks; the press that asked must be made again after Discard | not met | walk a7 |
| A holiday changed elsewhere | closed, quiet | asks | yes | walk a1 to a6; roll-call 1 |
| "Move…" | no card, the move starts | the card | must not: it is the window's own button | roll-call 3 |
| Save, Delete (no question, by design) | no question | no question; Delete: one Undo brings the event back as it was saved (to him, question 2) | must not | walk b (ii), c (ii) |
| "‹" and "Done" of "Edit presets" | quiet | from two boxes, as before (D4992); "Done" drops a half-typed preset (D4622, another branch) | must not | walk a9 |

## Roll-call 3: the "Move…" card
| Case | Buttons and words | After each button | Proved by |
|---|---|---|---|
| Three buttons | "Save and move", "Discard and move", "Keep editing"; the grey line by what is not saved, 21 cases | saved and the bar; not saved and the bar; the window as it was, keys back on "Move…" | walk pc b1, b2, b4, b5; `eventwindow-move.test.tsx` |
| Two buttons (a word repeated on several days) | "Discard and move", "Keep editing" | the same | walk pc b1, b6; `eventwindow-move.test.tsx` |
| Nothing changed: no card | none | the bar at once | walk b2; `eventwindow-move.test.tsx` |
| A save refused | the window's red words, its buttons unmoved; **MISSING until mended: the days picked already holding the same event** | nothing saved, nothing moves; put right, it works | walk b3, b6 (c); `eventwindow-move-walk.test.tsx` |
| A press beside it, Escape | the card stays; Escape as Keep editing | nothing under it pressed | walk b2; `eventwindow-move-quick.test.tsx` |
| A phone: a grey line of three lines or more | whole, the buttons under it in reach, 320 wide and the phone turned too | each pressed | walk pc |

## The sizing lines
1. **Type:** C (new buttons, and a question at presses that had none), B (the "Move…" card), G (when a holiday is written; Undo steps; reloads).
2. **What only a walk could find:** what stands in front of what (the event window, the Calendar over it, the Events list, the OIL list over a waiting move), none of which a test draws; where the keys and the page are after each answer, from another page too; the card beside its drawing, its row that wraps, the phone's keyboard;
   whether a person sees that something was saved. Tests hold the rest: 193 new ones, every road and answer by the app's own controls, in a page that draws nothing.
3. **The ledger:** the last two walks of this window, 22 and 21 scenarios by three, found five and two faults in the change, and the walks of their mends more; earlier ones of the holiday form, 14 to 16 by two, 30 to 55 minutes side by side.
4. **The walk chosen:** 23 scenarios and two rounds of their own, three fresh Opus (D4365), phone 402 and desktop 1536: a signs off; b, part 3; c, the second Opus of a high-risk walk. In Claude's cloud, side by side, each over 15 minutes (D4424); what judges fit, wrapping and exact looks (b1, b7's 320 wide and the phone
   turned) on his PC, by a fourth, short. Expected: about an hour, side by side. Beyond the two sizes: 320 wide and the phone turned, for the cards alone.
5. **After the walk:** 24 minutes more on his PC for the mends (r, 8 scenarios). The plain user's rounds and the money walk each found one of the two real faults; no scenario asked what Escape does with a list up over a waiting move but c's own (d).

## The two scenario lists joined
The lists: `../superpowers/briefs/2027-01-02-event-window-asks-scenarios-opus.md` (E1 to E31) and `-astra.md` (A01 to A30), each blind to the other. Three walkers: **a**, parts 1 and 2; **b**, part 3;
**c**, the second Opus of a high-risk walk: money, Undo, reloads and bad orders. Phone and desktop each, unless said. Draft until part 3 is built; each EXPECTED is checked against its ruling before an order leaves.

| Here | What | From |
|---|---|---|
| a1 | From Inputs: a holiday changed, deleted, added, one change waiting in the event window; Keep editing, again, Discard; what the Leave War shows first on coming back | E17, A05, A07 |
| a2 | The same, the event window untouched: no question, closed; "Save and add another" twice | E18, A06 |
| a3 | The Calendar in front on the Leave War, and from the SANS calendar; the event opened from the Events list: nothing comes up over the form | E1, Opus's gap 1, A's "other entrances" |
| a4 | The save that waited for the 2028 period, and the one made through "Add a leave period for…": asked once, never again by itself | E2, E3, A01 |
| a5 | A sheet: Cancel, Add kept, Add discarded, 2027 rows alone, the list changed meanwhile | E20, A08, A09 |
| a6 | Another period, moved across, refused (rows full, period's edge, gone), unchanged, a repeated word made a bar | E21, E22, A10, A11, A12 |
| a7 | Every way out after one change: ✕, Escape, outside, Undo, Redo, Logout, squadron, period, member view, a bell line, Clashes, Approvals' other period, New period | E14, A23, A28 |
| a8 | Put back: quiet. Each change alone: asks. Dates hidden by "This day": quiet | E15, E16, A24 |
| a9 | "Edit presets" over an event and by itself, one box and two; a new event's window, with and without a day | E23, E24, A26 |
| a10 | A plain user's half hour, without the guide | both |
| b1 | The card's words and look, each change, pairs, five together; two buttons, three; a long name, a name with "·" | E7, E8, A16, A22 |
| b2 | Each answer, then "Move…" again; a press beside it, Escape, the keys alone, Undo's keys with the card up | E12, A22 |
| b3 | Save and move refused, each reason; put right, then it works | E9, A19 |
| b4 | Save and move, then Cancel, Escape, an empty part, another page: saved, and does anything say so; Undo twice, Redo twice; Undo before a day is tapped | E10, E11, A20, A21 |
| b5 | One day made a bar on another Event row, a bar made one day, days that leave the first behind | E6, E31, A14, A15, A18 |
| b6 | One day given its neighbours' name; one day of a word repeated | E5, A17 |
| b7 | A quick second press on each button; the keyboard up; the phone turned, 320 wide; a mouse button held | E13, E26, E27, A30 |
| b8 | Opened from the Events list, over Balances and Approvals: the grid comes up with the move bar | E30 |
| b9 | A plain user's half hour, without the guide | both |
| c1 | A public holiday saved by Save and move on a published working day with a duty: its OIL list answered now, and later; the bell, the man's OIL, Undo step by step | E4, A02, A03 |
| c2 | Two holidays of one name side by side, one deleted: the other stays, leave left right everywhere, after a reload too | E19, A04 |
| c3 | Undo and Redo of a holiday with an event opened afresh each time; a leave bid undone leaves the window | E25, A27 |
| c4 | Both forms half filled, Logout, then another squadron | E28 |
| c5 | A move waiting while its event is replaced through the Calendar; a move waiting, then another squadron, period, page, member view | E29, A13 |
| c6 | Letters put back on a day that follows its preset, the preset's letters then changed | E15, A25 |

**Set aside:** A29's other people (who may change an event or a holiday is as before: question 7; c looks once as a member); A28's every page one by one (a page change closes nothing, one test for all: `eventwindow-ways-out.test.tsx`; a7 walks two);
A's print and zoomed-out checks (nothing printed or fitted is changed). The demo's own public holidays are not used: they carry a mark of the seed alone (D56).
**His to decide, from the lists, to put to him with pictures of the built screens:** (1) the Calendar over the event window, Keep editing: the keys on the holiday form's button, or in his box (D3413, D3442)? (2) Delete with something not saved: ask nothing (D4992)? (3) one day
given its neighbours' name: "Save and move" shows (D4993, D4920)? (4, from the walk) "Save and move" where the day picked already holds the same event: refused, as built since the walk, or that other event moved, as the plan had it (D4993, D4950)?

## The orders walked
- **pc** (V-ff46067d, this PC, a fresh Opus 5.6 on high, 17:44 to 17:55): b1 and b7's part for 320 wide and the phone turned, on 477beffa45, bundle `index-rArUpsVu.js`. 2 of 2 done, 201 pictures, all in `D:/raptor-work/735/walks/2027-01-02-event-window-asks-pc`. It signs off nothing.
- **a** (V-0452ca24, Claude's cloud, a fresh Opus 5.6 on high, 18:10 to 19:00): a10 and a1 to a9 on 477beffa45, the phone in WebKit. 10 of 10, 774 pictures, `D:/raptor-work/735/walks/cloud-walk-735-event-a` (branch of the same name). **SIGNED OFF: parts 1 and 2, a1 to a10.**
- **b** (V-34dbd215, Claude's cloud, a fresh Opus 5.6 on high, 17:58 to 18:31): b9 and b2 to b8 on 477beffa45, the phone in WebKit. 8 of 8, 1,082 pictures, `D:/raptor-work/735/walks/cloud-walk-735-event-b` (branch of the same name). Signs off nothing.
- **c** (V-d87a985b, Claude's cloud, a fresh Opus 5.6 on high, 17:52 to 18:40): c1 to c6 on 477beffa45, the phone in Chrome with touch (its machine refuses WebKit). 6 of 6, 1,055 pictures, `D:/raptor-work/735/walks/cloud-walk-735-event-c`. Signs off nothing. No wrong leave or OIL figure.
- **r** (V-a8396b3e, this PC, a fresh Opus 5.6 on high, 19:10 to 19:32): the mends pressed again and the OIL, leave and Undo steps of c in WebKit, on d971a00856, bundle `index-D-5cDOpU.js`; phone 402 and 320 (WebKit), desktop. 8 of 8, 321 pictures, `D:/raptor-work/735/walks/2027-01-02-event-window-asks-r` (its report there). **SIGNED OFF: r1 to r8.**

## Carried by a test
Part 2 (commit 6a33e02cb6): 96 new tests, run again by the host: `src/ui/eventwindow-holiday.test.tsx` (67), `src/leavewar/holidays-eventwindow.test.ts` (27), `src/ui/eventwindow-otherpage.test.tsx` (2). Its neighbours on GitHub, by the builder: 179 files, 5,075 passed, 9 skipped.
Part 3 (commit 74711e3495): 97 new tests: `src/leavewar/ui/eventwindow-move.test.tsx` (60, run again by the host), `src/ui/eventwindow-move.test.tsx` (14) and `src/ui/eventwindow-move-quick.test.tsx` (23), run again on GitHub by the host with the roll-call and part 2's 67, split into three files.
Its neighbours on GitHub, by the builder: 106 files, all passed but the roll-call's list of windows, put right (one card more) and passed since.

## Break tests
Part 2, each put back: the signal taken out (8 tests), not put off to the end (4), the question skipped at Save, "Save and add another", Delete, Add and the wait (1 or more each), the short name (1), a hidden page not left out (3), the Events list's place not kept (4).
Part 3, each put back: the card skipped, the move from the day or the row opened, the days from the landing, a refusal ignored or moved on from, a programmer's words let through, "Save and move" offered for a repeated word, the kind or the letters left out of the grey line, letters counted that none would save,
the keys not given back, "Discard and move" saving, the row not wrapping, a second press on "Move…" or on an answer let through: each caught by one test or more. The last was missed at first (only a day of the grid lay under the finger); "Cancel" and Undo under it were added.

The walk's mends, each put back: the refused "Save and move" taken out (4 tests), or kept only where nothing at all would be written (2), the move always the newest for Escape (1), the member view not ending the move (`eventwindow-move-away.test.tsx`): each caught.

## Older tests that now expect something else (D4503)
Part 1: the plan's table, and `msq-guard-discard-oil` "…the add row two boxes: it asks on its own" (one number for the window, now the two forms apart; D4992). Part 2: none.
The walk's mend: `leavewar/ui/eventwindow-move.test.tsx`, this job's own and never live, "the 15th alone picked beside its own bar… the whole bar": it expected the bar to move, as the cleared plan said (its parts 2 and 5); it now expects the refusal. No ruling names the case (D4993 and D4950 are the nearest), so it is put to him before it goes live: question 4. Part 3: none changed its answer; `msq-guard-rollcall` lists one card more in `EventSheet.tsx` (D4993).

## Errors seen
None: no page error in a, b or c. Each walker's stopped runs were its own scripts' slips, walked again.

## What was not walked, and why
- A real iPhone: its keys rising, its own taps, a finger's slide, the list at VIEW opening. Nothing here has one. His look is the first.
- The cloud's phone for c (OIL, leave, Undo) ran in Chrome with touch; the chief of them are pressed again in WebKit on this PC (order r, below).
- The event window brought in front of the Calendar over it (a3 (e)): no press does it. The Calendar's Month half with the event window open; "Import sheet" by c; the move bar's Cancel under a double press (the button moves from under the finger).
- Redo after "Save and move" (c5 (h)): the save empties Redo, so there is none.

## What the walk found, and what became of each
**pc, 1. A name of 40 wide letters with no space ran out of the "Move…" card** (every size): MENDED, `overflow-wrap: anywhere` on a question card's question (`27-ask-card.css`); its browser test, in `e2e/eventfoot-leavewar.spec.ts`, failed first on phone and computer; the whole file passed after the mend (33 passed, 13 meant for the other screen).
**pc, 2. At 320 wide the card's two side edges are cut off by the window:** FILED, not mended, [EVENT-WINDOW-LEADS] 70. The card's least width, 304, is every question card's (D4346) and held by tests; whole from 344 up, his phone is 402. Nothing readable is lost.
**a: nothing wrong in what the job promised.** Four finds outside its three changes, whether on `main` too not checked, FILED: [EVENT-WINDOW-LEADS] 74 to 76, and its fourth is 73's grey button. **For him, with question (1):** after Keep editing at the top bar's Undo, or at Create of a leave period, with the Calendar over the event window, the keys stand in the event's Name box, which is out of sight: "zz" typed then went unseen into the name (phone and touch computer).
**b, 1. "Save and move" moved a bar nobody had opened** (3 worlds of 3; Camp on the 14th given the day 15, where a bar "Camp" stands on 15 to 17): MENDED. The save leaves the same event already there as it is (D4950), so nothing was saved and the move took the other. Now refused before anything is saved, the window saying "Those days already carry an event on this line." (his D4993 on a refused save; the move's own words). Nearby cases tested: a single day beside it, the middle of a bar, the very days of a bar as one merged bar, a free day (still goes). `ui/eventwindow-move-walk.test.tsx`, its four failing first.
**c, 1. Escape with the OIL list up ended the waiting move and left the list** (3 of 3): MENDED, the move takes its place in the order Escape closes things as it is picked up; the list goes first. The same file, failing first.
**c, lead. "Nothing to move." stood on after the member view, and the next day tapped moved the event** (5 of 5; older than this job): MENDED, the move ends as the member view is taken, as at another squadron, period or page. `ui/eventwindow-move-away.test.tsx` asks it; its own earlier test, of this same job, said the bar stays.
**b, 2. The question stands under the phone's keys at the Holidays form's Save:** NO PRESS REACHES IT. Save itself is under the keys there; slid into sight the card stands just above it, in sight too. On the list for his iPhone, filed ([EVENT-WINDOW-LEADS] 71).
**b, 3. A press on the blank stretch between "Bidding closed" and "Legend" leaves the move waiting** (D262 says an empty area ends it; older than this job, Cancel in sight): FILED, 72. **Filed with it, 73:** the note "OIL answered for 1 input" covers the move bar's Cancel for a moment; "Reset to standard" drawn as a plain grey browser button; an OIL answer pressed and not saved goes unasked at "Later" and as the move gets its day.
**To tell him, records:** after "Save and move" and then Cancel, nothing on screen says the changes were saved (both walkers, and Astra on the drawing); "Delete" with something not saved asks nothing, one Undo bringing back the event as saved; the keys after Keep editing, the Calendar over the event window, stand on the holiday form's button; one day given its neighbours' name shows "Save and move" and moves alone.
**The public project:** walker b's first push held, in one script, a word from his account's email name; it replaced that commit within minutes, and the branch as it stands holds none (searched). The old commit may stay reachable by its number. To tell him.
**r: every mend holds; nothing moved, was lost or was written over that was not chosen.** Its three finds were known: Undo of a move says "the war's dates or name" ([EVENT-WINDOW-LEADS] 43); a waiting move, a merged bar tapped: nothing, and nothing said (50); a holiday moved off a published day leaves the OIL it earned with no word on the bell (D4830, [PH-PUBLISH-AGAIN-BELL], not built). Opened by the host: the refusal, the member view and back, the long name at 320, the list closed with the move on.
**pc, looked at and passed:** the card beside its drawing (P, D, D at 125%), every line of its words in 21 cases at P and D, each button pressed at 320 and with the phone turned, the card up as the phone is turned and back.
**Before the walk, from the scenario designers, shown in tests:** a waiting move takes another event put in its place (older than this job; it can move the wrong public holiday). Being mended: `../superpowers/plans/2027-01-02-event-window-asks-plan-2.md`, part A.
Its plan was cleared by one fresh Opus (V-d1e1ede4). It did not get the two blind reads of an important plan: it is the mend of one fault, by D4856 (nearby cases, tests, the simplest complete cure), and the job's three code readers read it (the host's judgement).
**Mended, tests first:** the move remembers the event's name beside its row and days, and ends where that is gone. 52 new tests in five files over every road that can change the event while the bar stands; 20 failed before the mend as they should (one planned proof, a bar saved unchanged, was only ever run with the mend in). Taken out again, at the bar or at the
landing, the name or the two ends not asked: each caught. Left as it was: in the member view the bar stays up and a day tapped moves nothing.

**Walk s, the redesign pressed,** 2 Jan 27, 20:48 to 21:06, one fresh Opus on his PC, at 52d2300dce: six scenarios, WebKit as his phone and a desktop, 292 pictures (`D:/raptor-work/735/walks/2027-01-02-event-window-asks-s`). Signed off, 6 of 6: eight refused shapes, each with eight checks; his own saved and moved, two Undos back; nothing to save, no card; the card's words; a PH and an LL, the figure unmoved; some 30 roads of its own, none carrying away an event nobody opened. It did not meet the fix round's road (a word repeated, an Off day after it, the other Event row): its order had no such case. **Recorded:** one day given its neighbours' name shows all three buttons and moves that day alone (his question 2). **One find, by plain Save too:** two Camps made singly on next-door days; the 14th renamed and given the 15th replaces the 15th's with no word: filed, [EVENT-WINDOW-LEADS] 85.

## What the code reads found, and what became of each
**Round 1,** on b50a43937d, 2 Jan 27, 19:37: two Astras and an Opus, blind, each on its own copy. Reports: `D:/raptor-work/735/reads/report-<seat>.md`.
**Opus 1. "Save and move" still moves an event nobody opened:** an Off day on the 14th, a PH on the 16th; the 14th opened, PH pressed, the 16th picked, Save and move: the PH leaves the 16th. The same with a name or letters typed into those of the event there, and over a word repeated on the days picked. REAL: its four tests fail here (`D:/raptor-work/735/opus-f1.txt`), its two others pass. The first mend fell short, so a fresh Fable redesigns (D4856; [FAILED-FIX-TRIAL] 23).
**Astra 2** (19:56; its tests run here, `D:/raptor-work/735/astra2-a.txt`: all six fail as it says). **1, the same fault as Opus 1,** by a name and a bar: to the same redesign. **5. "Save and move" offered where the save writes nothing** (the kind it has, pressed by its preset; one day repeated over itself): one Undo step, not two, so a second Undo takes back the making of the event: REAL, with the redesign. **4. Letters typed that are the very ones it opened with, beside a new name, are not named on the card:** REAL, small, the job's own. **2. A name of some 500 letters pushes the card's buttons off a short screen:** filed, [EVENT-WINDOW-LEADS] 80 (an event's name has no longest length; nobody types one so). **3 and 6, live too:** a day tapped on a phone, then a merged bar: nothing is said and Confirm still moves to the first day ([EVENT-WINDOW-LEADS] 50's road); and the same Confirm after a jump to another month, its day out of sight: filed, 78 and 79.
**Astra 1** (19:58; its tests run here, `D:/raptor-work/735/astra1.txt`: all six fail as it says). **1, the same fault as Opus 1,** and worse for a bar opened: it is taken into the other event, which then moves: the redesign's case 14. **5 and 3:** Astra 2's 5 and 4. **6:** Astra 2's 2, filed 80. **2. The mouse held on "Delete", the card brought up by the keys, the mouse let go: the event is deleted under the question.** REAL, a hand on each of them at once; the agent's reading of D4980 leaves every other question card as before: filed, 81. **4. A move the saving itself refuses is told as moved:** no press known that reaches it, `main` too: filed, 82.
**Opus 2. A test is missing:** the Events list coming back behind "Edit presets" over an event (`EventsSheet`'s `after`): its `list-behind.test.tsx` to be taken in.
**Opus 3. Two rulings pages still say "Not built"** of D4990 to D4993 (`leave-war.md`, `people-accounts.md`): with the closing records.
**Opus, suspected, his to decide:** a bar picked wider than the same event already there takes it in, as Save does, and "Save and move" then moves the whole. Walker r saw the same (r8, "swallow"). To the redesign first.

**The redesign, built 2 Jan 27, about 20:45** (`../superpowers/briefs/2027-01-02-save-and-move-redesign-fable.md`): Save's own dry run says which days picked would hold after it the very event they held before (`taken`), and whether it would change anything (`idle`); "Save and move" is refused at the first, "Move…" asks nothing at the second. The first mend is out. `ui/eventwindow-move-taken.test.tsx`: 20 cases, failing first; `leavewar/ui/eventwindow-move-rule.test.tsx`: Fable's own, 50, each pressed twice, the rule worked out from what a plain Save really wrote and then held against "Save and move". Each new piece taken out in turn, eight, was caught (`D:/raptor-work/735/break30.py`); a ninth, the window's own refusals kept out of "nothing to save", no press reaches: a belt, left in. With it: letters typed beside a new name are named on the card even where they are the ones it opened with. **For D4503:** two rows of this job's own test ("a preset of the kind it had", "one day, Repeat each day over that day") asked for the card and now ask for none, by his D4993, "Nothing changed, no question". The neighbours on GitHub at 2b384d35cd, 20:25 to 20:34, four sends: 489, 534, 537 (one skipped) and 564 passed, none failed; build, types and lint clean.

**The fix round, 2 Jan 27, 20:48 to 20:59** (two fresh Astras, a fresh Opus; only the redesign; reports `D:/raptor-work/735/reads/report-FIX1.md`, `report-FIX2.md`; every test run here). **The same fault came back, by other roads, found by both Astras apart:** (a) PH repeated on 14 to 16, an Off day on 17; the 14th opened, 16 to 17 as one bar: it lands on the Event 2 row, and the 16th's PH leaves with it (`taken` looks at the landing row alone); (b) the presets changed in the window, so that a day of the run is another event by now, and that day picked. By D4856 no third design without his word: he is offered the simpler way, "Save and move" not shown where the days were changed (question 1 of his page). Every road found, in both rounds, needs the days changed; with the days as they were, the days written hold the opened event alone.
**Mended at once:** letters Save would refuse were answered with "Those days already carry an event" (all three readers): now Save's own words; three cases, failing first. **To do with his answer:** letters typed by hand where the new name's own are the same (Astra 1's C, Astra 2's 03); a preset deleted above the one picked moves the pick to its neighbour (Astra 2's 06, 07); several days repeated over themselves, nothing to save, still asks (Astra 1's D). **Filed:** the grey line naming a pick that changes nothing (05), [EVENT-WINDOW-LEADS] 83; plain Save, road (b) as one bar, 84.
The Opus found the rest right, the safety read included.
**The cause under it, found by the checker of his page, 21:25, pressed by the host:** plain Save does it too, live. In (a), Save alone puts PH on the Event 2 row for 16 and 17 and takes the 16th's PH off the Event 1 row. `eventPlan` counts every day of a word repeated as the event's own (`ownDays`, from `wasFrom` to `wasTo`), where he was told that a repeated event tapped on the grid is that one day (D4920's reading) and that the same event on a day of that row stays there, the new one going to a free row (D4950's reading). The same cause, most likely, under [EVENT-WINDOW-LEADS] 84 and 85. To mend whatever he answers: from the grid, the own days are the day tapped alone; from the Events list, the whole run. Nearby cases first (D4856).

## The simpler design (D5012), from 22:33
**What it is:** 81df53526f, 405 lines in, 1,141 out. Move in the small box; the question, `taken`, `idle` and `eventmovewords.ts` gone. Risk of the change alone: medium. Every place a move can start: the small box of a day, of a bar, of one day of a repeated word (an admin's: has it; a member's, the member view: must not); the event window from the box and from the Events list (must not, D5012); the phone's and the computer's landing (unchanged).
**Its neighbours,** GitHub: 67 files, 2,031 passed, 1 skipped.
**Walk u,** 23:03 to 23:19, this PC, a fresh Opus 5.6 on high (V-b1b595ba), on 81df53526f, `index-DjPG_Mi2.js`, phone 402 (WebKit) and desktop 1536: u1 to u10 passed, u12 nothing that blocks, **u11 failed:** after a click on an event Tab went through the whole grid, whose scroll closed the box before Move was reached ("Edit" stood in the same place before). MENDED: the first Tab goes to the box. Filed: [EVENT-WINDOW-LEADS] 87. Left, as for a leave's move: on a computer a second click on Move some 0.4 s or more after the first lands the event on the day beneath it (a true double click does not); past the move's own wait at that spot (`MOVE_SETTLE`), one Undo.
**Walk v, the mends,** 23:24 to 23:27, the same walker (V-b09edc9f), on e9e493a55a, `index-C7v4nmLY.js`: v1 to v8 passed, no finds. **SIGNED OFF: v1 to v8, and walk u's u11 now met,** so u and v together sign off D5012. On a phone of full height two Event rows cannot be scrolled near the foot, so v4 used a screen 600 high with Manning open. Opened by the host: v1, v3 and v4. Not looked at, in u and v: a real iPhone, a tablet, 320 wide, six Event rows, a squadron switched while a move waits (a test holds it), a man's window open beside a move on a phone.
**The code reads,** blind, 23:02 to 23:13, a fresh Opus and a fresh Astra (V-0cd08b05): both, no press of Move takes another event, and a member cannot reach it. Every claim run here as a test first. **Opus 1, a man's own window open and a waiting move takes no tap** (live, a leave's move too): MENDED. **Opus 2 and Astra 3, on a phone its own first day offers a Confirm that can only say "Nothing to move."** (live): MENDED, refused at the tap. **Opus 3, the box runs off a phone's foot low on the screen** (worse by the taller buttons): MENDED, it hangs by its foot above the event. **Astra 1, a dot pasted into a blank "On grid" box saved a public holiday as a working day, and ✕ asked nothing** (this job's part 1): MENDED. **Astra 2, in a narrow computer window the light leaves the day picked** (live): FILED, 86. **Astra 4, the grid's events take no keys:** by design, as before; the way through the Events list went with D5012, told to him. **Opus 4, Delete closes the window whatever the store answers:** no press known.
**Older tests that now expect something else (D4503, D5012):** `eventsheet` (2), `eventover` (3), `eventslist` R1, R2 and ＋ Event, `nonmodal` D1339 (the drag window closes at the event's tap, its words kept), `event-move-pick`, `doubletap-more` (unit and browser), `eventfoot` (browser): each pressed "Move…" in the event window, or listed it there.
**Walk w, the last three mends,** 23:41 to 23:44, the same walker (V-85a49462), on e92a806630, `index-Cty52KvO.js`: w1 to w7 passed. **SIGNED OFF: w1 to w7.** One find, looks only: the mouse's tag over an opened document, filed with 87. Not looked at: w1 to w5 and w7 on a phone.
**The mends' own read,** blind, 23:26 to 23:35, a fresh Opus and a fresh Astra (V-fc8522b1), on e9e493a55a; each claim run here. **Opus 1, with a man's own window open, closing a document over the page ended the waiting move** (its tests passed, pressing without a place on the screen; written again with one, real): MENDED. The first cure, no press ends it beside a window, was against his D262, as both checkers of the last orders said apart; now an empty spot ends it, a document's surround or a press begun in a window does not (e92a806630). **Opus 2, Tab was taken every time, not once,** and **Astra 2, from a page left behind too:** MENDED, once, and only where the button takes the keys. **Opus 3, a box that does show the dot, emptied, asked though Save writes nothing:** MENDED. **Astra 1,** on a phone a merged bar tapped after a day is picked leaves that day's Confirm: [EVENT-WINDOW-LEADS] 78, older. **Opus 4, Astra 3,** a very long name in the small box: with 80. **Astra 4,** a dot typed, then the preset renamed in the same window, which writes that dot on the event itself: Save writes what is there; no fault.
**The last read,** blind, 23:42 to 23:49, a fresh Opus and a fresh Astra (V-ab4dad4a), of the last three mends, on e92a806630: both, the mends hold. Filed: the dark round the ☰ menu and the squadron list ends a waiting move, older, [EVENT-WINDOW-LEADS] 88. Taken in: a test for the box on a hidden page (the Opus's 2), and Save pressed in the test of the emptied dot. Astra's 1, that erasing a dot the event holds should ask: no, Save writes nothing there (D4992). Both noted that the test of the document's surround presses it closed; walk w (w1) pressed it open.
**Checks on GitHub:** the quick check failed at 8d42cf5e91 on the list of key listeners (`escape-rollcall.test.ts`), which did not name the small box's Tab: named; passed at a1afc51823.
**The guide:** `move-event`, new, pressed on a phone and a desktop (3 passed).

## The checks
**The walk's mends and their 71 neighbouring test files** (GitHub, c99bb81307, in four parts, 2 Jan 27): all passed but the one test named under D4503 above, put right after; build, types and the code check passed here.
**The first full check** (f6781a3094, 2 Jan 27, before the waiting move's mend): every part of it that runs tests passed, the browser tests among them. Two small ones did not: the code check, one `!` in a test helper (mended), and the docs guard, the plan's second part not yet cleared then (V-d1e1ede4 since).

## Pictures
Of the simpler design, the same folder: `move-beside-edit-phone.png` (walk u, u1), `box-above-a-low-event.png` (v4), `lands-beside-his-window.png` (v1).
Kept, `kept/2027-01-02-event-window-asks/`: the card beside its drawing and its words (a phone), the long name before its mend, the edges at 320.
