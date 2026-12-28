Brief read whole: "Scenario design brief: the FULL check of the look-back's three OIL faults (chat 619, 28 Dec 26)" … "At most 3,000 words."

All below is from reading code, contracts, rulings, plan §1–§7 and two of the drawings. Nothing was run. The search for the lessons past 33 showed me only §7.11's lesson texts.

## 0. For every walker
- **Clock:** a delete counts from the later of its date and the real today (`person-delete.ts deleteCutoff`). Hold the clock at **Wed 15 Jul 2026, 10:00**, so the schedule week 13–19 Jul, JAN–DEC 26 and the delete line up. Log the app's own date first.
- **People:** Ranger is the member who signs in, so delete **Cinder**, **Drifter** or **Static**. Osprey only in S16, last.
- **Crowd-only day:** clear the day to one Ground row, 0900–1300, ALL AVAIL (HO each). Take off every named person: one named person hides fault 1.
- **D** = 1536 Chrome, **P** = 402 WebKit touch.

## 1. Surfaces, doors, writers, readers (★ = the brief's text lacks it)

**Fault 1**
| Place | Sign or gesture |
|---|---|
| Doors: Inputs → Holidays + Add, a line's change and delete; war date → New event → PH, and its Delete; file import | each makes the day pending |
| ★ Also: Undo/Redo of each; PH changed to Off day; a PH re-dated or stretched; a drag along the war's Event line; "Save and add another" | same |
| Day heading (Edit Schedule, board) | "1 pending"; four names fall; "Publish AL1" once signed |
| "To go out" | "What this day earns · changed" |
| ★ Issues list | amber line, a different one each way (D2003, D2004) |
| View-only Sched, member | issued face; no pending count for a member |
| ★ Version menu, Unpublish, Load onto working copy, saved plans | each compares again with the holiday as it stands |
| Readers | war grid FO/HO, OIL tracker "earned", Balances, My leave, ALL AVAIL chip and window, green edge |

**Fault 2**
| Place | Sign or gesture |
|---|---|
| Board seats, Edit week, View-only, next-week peek, 👁 look at a version | edge on MAIN and a standing-by SPARE; none on a cancelled row |
| OIL Earn (board only) | same figure on both; either tap switches the shift; a cancelled puck gives a passing note |
| ★ The line's own switch, the day's "nothing earns" switch | rule both pucks; the cancelled puck's words under them |
| ★ Writers that change which row counts | CX on/off, MAIN/SPARE badge flip, Flies tick, B or R typed, removing him from one row |
| ★ Issued face against working copy | the issued SPARE keeps its edge until the amendment |

**Fault 3**
| Place | Sign or gesture |
|---|---|
| Drag window → Grant OIL → Give | note with Undo, or grey "Blocked:" above Days |
| One-day window on a day before the delete | gives as usual |
| ★ One-day tap on a bare day after he left | by code opens nothing (§5) |
| OIL tracker | he should not be listed, so cannot be ticked |
| ★ Award editors (tracker box, day's list "Edit…") | his earlier award still editable |
| ★ Both delete doors: Admin → Users, and a posting's Delete that has run | same barring |
| Undo/Redo: top arrows, note's Undo, Ctrl+Z | passed over, said once |
| Readers | his row, tracker, Balances, "All changes" → Everything, reload |

## 2. Ranked scenarios

**S1 · 3 · P then D.** Saber. Delete Cinder (Admin → Users). Leave War, JUL. Hold and drag 14–16 Jul over Cinder and the row beside him. Grant OIL, reason "Exercise", Give FO; at once tap again where Give was.
EXPECTED (D4491, drawing `q1-a`): neighbour FO ×3, Cinder FO on 14 only; window gone; "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." with Undo, readable above the phone's home bar. The second tap gives nothing.
DISPROVED BY: any FO on Cinder's 15 or 16; neighbour holding two awards on a day; window still up; note covered or absent. Read again after reload.

**S2 · 2 · D and P.** Hunter. Sat 18 Jul: + Wave → SC, START 0900, END 1300, Blade on MAIN and on a SPARE row. Cancel the SPARE (CX). OIL Earn on. Tap Blade on the cancelled row, then tap it quickly twice.
EXPECTED (D4497, D1783): MAIN reads HO; nothing changes; note "Nothing changed for Blade. This row gives him no working hours to count OIL from."; no puck selected. OIL Earn off: edge on MAIN only.
DISPROVED BY: MAIN losing HO; a new history line; a silent tap; an edge on the cancelled puck, on board or week.

**S3 · 1 · D.** Saber. Crowd-only Wed 15 Jul signed and published; note who is behind ALL AVAIL. Inputs → Holidays → + Add, PH, 15 Jul, Save.
EXPECTED (D2, D43, D103, D2003): "1 pending"; names fallen; "What this day earns · changed"; amber "Publish this day again so OIL is earned. The PH was set after the day was published."; **no** HO on the war yet. Sign ×4, Publish AL1: 0 pending, HO for exactly those behind the puck.
DISPROVED BY: 0 pending; OIL before AL1; anyone in the crowd missing, or someone outside it credited. RECORD the form's green line (its new words are ruled, not built).

**S4 · 1 · P.** From S3's AL1, remove the holiday from the **war**: date → the event → Delete.
EXPECTED (D2, D142, D2004): 1 pending; HO stays; "Publish this day again to withdraw the OIL. The PH was removed after the day was published." AL2 takes HO from all.
DISPROVED BY: HO vanishing before AL2, or staying after it.

**S5 · 3 · D.** Order reversed. Hunter gives FO on 14–16 Jul to Drifter and Static. Undo by the top arrow. Delete Drifter. Then press Redo as far as it will go, then Undo likewise.
EXPECTED (plan §3.3): the grant's Redo is passed over whole, saying once "Drifter has been deleted — that change can't be undone"; neither man has it (named not a finding).
DISPROVED BY: any award of Drifter's from 15 Jul on; a dead arrow repeating the words for ever; an unrelated later step undone unseen.

**S6 · 3 · D.** Give FO 14–16 to Drifter and Static, then drag over all six days and Delete them. Delete Drifter. Undo repeatedly; reload.
EXPECTED: that Delete is passed over whole; no award returns; other steps still undo; the same after reload.
DISPROVED BY: FO back on Drifter's 15 or 16, on screen or only after the reload.

**S7 · 3 · P and D.** Drag Cinder's 15–16 Jul alone → Grant OIL → type reason and given by → Give FO.
EXPECTED (`q1-none`, D1668): window stays; grey "Blocked: Cinder was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul." above Days; typed words kept. Then pick HO; press Give again; type "abc" in other and Give; RECORD which message stands. Close; drag 14–16; Give: note "OIL granted for 14 Jul only. Cinder was deleted from 15 Jul."
DISPROVED BY: two contradicting messages together; a red "Blocked:"; the reason lost; the note off screen on the phone.

**S8 · 3 · D and P.** The note's life. After S1's grant, separately: (a) wait 6 s; (b) scroll the grid by finger; (c) press an ordinary day cell; (d) press Approvals and come back; (e) VIEW → another period; (f) open Edit Schedule and return; (g) Ctrl+Z; (h) turn the phone sideways.
EXPECTED (`apprnote.ts`): gone after about 6 s; scrolling leaves it; opening a window, a page or period change, or another Undo ends it, and it never returns.
DISPROVED BY: a stale note whose Undo then takes a different step; a note over another page or window.

**S9 · 3 · P.** Second grant, second note. Grant with Cinder in the drag; within 6 s drag Drifter (not deleted) and grant; no note expected. Repeat with Cinder in both grants; press Undo on the second note.
EXPECTED: only the second grant goes; the first stays; awards add up (D82).
DISPROVED BY: both gone; the first note back; a wrong count after reload.

**S10 · 3 · D.** Words typed first: in S1's drag window type a leave remark over a neighbour's existing bid, then Grant OIL, Give, note's Undo.
EXPECTED (D4491): only the OIL goes; the remark stays; the arrow then takes the remark.
DISPROVED BY: the remark lost, or the OIL left standing.

**S11 · 3 · D.** Two deleted on different days. Delete Cinder on 15 Jul; move the clock to 16 Jul, reload, sign in, delete Drifter. Drag 14–17 over both and Static; Give HO.
EXPECTED: "OIL granted, except to 2 deleted people: Cinder from 15 Jul, Drifter from 16 Jul" (order as picked); 1, 2 and 4 HOs. Both barred alone: "…Nothing was saved. Pick only earlier days."
DISPROVED BY: a name missing; one man's date applied to both; the note overflowing at 402.

**S12 · 3 · D.** The gap. Clock 10 Jul: post Static out to Overseas Sqn from 10 Jul. Clock 15 Jul: delete him. Drag 9–16 Jul on his row; Give FO.
EXPECTED (D321): FO on 9–14, the gap included; the note names 15–16. Tap his bare 11 Jul before the grant: RECORD what opens (§5). After it, tap his 11 Jul award and edit the reason: it saves.
DISPROVED BY: barring from 10 Jul; the filed award unopenable.

**S13 · 3 · D.** A posting's Delete. Set Static's posting to Delete from 17 Jul; clock still 15. Drag 16–18 and grant: all three given (named not a finding). Clock to 17 Jul, reload, sign in.
EXPECTED: awards from 17 on gone; the same drag now gives only 16 Jul.
DISPROVED BY: OIL left on 17 or 18; barred before the 17th.

**S14 · 2 · D and P.** SPARE standing by. As S2 without CX. OIL Earn: tap SPARE, tap SPARE, tap MAIN, tap MAIN. Publish, then repeat once.
EXPECTED (D4497, D24): both read HO from the start; each tap moves both; two taps return the published day to 0 pending with its names restored. SPARE alone (take him off MAIN): off, "tap to credit him"; one tap credits.
DISPROVED BY: a first tap changing nothing; the pucks disagreeing; pending left after two taps.

**S15 · 2 · D.** Published day, both rows edged. On the working copy cancel the SPARE. Compare Edit week and board with View-only and the 👁 look; Ranger signs in and looks.
EXPECTED: the working copy drops the edge and reads pending; the issued face keeps both until AL1, then only MAIN. His HO on the war never moves.
DISPROVED BY: the issued face changing before AL1; HO dropping.

**S16 · 3 and 1 · D and P.** 149. Kestrel deletes Osprey, then runs S1 on 149's war (create the period first if needed; RECORD). Kestrel also publishes a crowd-only day on 149. Saber then adds a PH on **142's** list for that date.
EXPECTED (D2195): 149's day stays 0 pending; 142's own goes pending. Kestrel's own PH moves 149's only. Then Saber picks 149 and repeats the barred drag: refused alike.
DISPROVED BY: a holiday crossing; Saber able to give what Kestrel could not.

**S17 · 1 · D.** Put back, four ways, from one published crowd-only day: declare, then (a) Undo; (b) Redo then delete the line; (c) change PH to Off day; (d) re-date it to the next day.
EXPECTED (D103, D21): 0 pending and the same four names back for 15 Jul each time; in (d) 16 Jul goes pending if published.
DISPROVED BY: names lost though pending reads 0; pending stuck; Off day earning.

**S18 · 1 · P.** Order: holiday first. Draft crowd-only day: sign all four, declare the PH.
EXPECTED (plan §1; D4496): RECORD the names; publishing then earns at once, 0 pending, no amber line. Remove the PH: pending.
DISPROVED BY: published OIL missing; a first issue already pending.

**S19 · 1 · D.** Unpublish crossing. Published as a working day → PH → AL1 (HO given) → Unpublish AL1 with the holiday standing. Then Load ORIG onto the working copy.
EXPECTED (D142, D101): the war follows the now-current ORIG, HO gone; 1 pending, "Publish AL1" offered; loading ORIG does not clear a pending the holiday still causes.
DISPROVED BY: HO kept with 0 pending, or gone with 0 pending.

**S20 · 1 · D and P.** Another week, and the file. Publish crowd-only Wed 22 and Thu 23 Jul. Go back to 13 Jul. Inputs → Holidays → Export; add PH 22–23 Jul to the sheet; Import; read the preview; Add 1 holiday. Open 20 Jul's week; reload; sign out and in; open it again.
EXPECTED (D1501, D2): each day "1 pending" every time; one Undo clears both.
DISPROVED BY: pending only while the week was loaded; one of the two days missed; OIL arriving unpublished.

**S21 · 1 · D.** Not only the crowd: a published day with ALL AVAIL and a Duty input for ALL AVAIL; another with ALL on a row and ALL AVAIL on another; a third whose ALL AVAIL stands for nobody. Declare the PH.
EXPECTED: one "What this day earns" line a day. Any OIL question list opens for the input and tells apart what it asks from the pending. Answer Yes, then Later in a rerun; RECORD the counts.
DISPROVED BY: the holiday swallowed into the input's line; two lines for the holiday; 0 on the empty crowd.

**S22 · 2 · D.** Writers against each other on one SC shift: Blade on MAIN and SPARE; cancel **MAIN** instead; tick FLIES on SPARE; un-cancel MAIN; flip the MAIN/SPARE badges; type B 0800. Then an ordinary two-jet line, front seat and back seat, one jet cancelled. Then the whole line cancelled.
EXPECTED (D24, D1044, D1046): MAIN cancelled, SPARE standing by = no OIL, the SPARE puck offering "tap to credit him", MAIN inert; FLIES = earns. The figure and the war agree after publish.
DISPROVED BY: any puck lit while the war shows none, or the reverse.

**S23 · 2 · P.** Order trap: on SPARE alone credit Blade by a tap; add him to MAIN; tap off, tap on; take him off MAIN.
RECORD whether the credit survives (by reading, the last tap-on drops the stored credit, so he ends with none). Also with the day's "nothing earns" switch on, tap the cancelled puck: RECORD the exact words.
DISPROVED BY: the puck saying one thing and the published OIL another.

**S24 · 3 · D.** The delete day itself worked. Clock Sat 18 Jul; Cinder named on a published ground row that day and on Fri 17's PH; delete him.
EXPECTED (D299, D297): 17's OIL kept. RECORD 18's credit, pending state and what a tap on the cell opens. Then drag 17–18 and grant: 17 only.
DISPROVED BY: 17 lost; a manual grant on 18.

**S25 · 3 · P.** Neighbour doors. The OIL tracker lists no Cinder; edit another man's award there; a one-day HO on a live man with "abc" typed first: the old small red words, unchanged by the shared note. A minus correction for a live man still saves. Ranger drags his own row: no Grant OIL offered; he may open his own award, and RECORD what he sees of Cinder's row and note.
DISPROVED BY: a deleted man tickable; a member offered the grant; the refusal invisible.

**S26 · all · D.** Combined: Ranger's My leave, tracker figure, Balances and grid totalled before and after S1, S3 and S2 on one world, then reload and sign out/in.
EXPECTED (D82, D400): earned and awarded separate; sums equal everywhere.
DISPROVED BY: any page differing from another, or from itself after reload.

**Order:** S2, S14, S22, S23, S15 first; S3, S4, S17–S21; then the deletes. Fresh world for S5, S6, S13, S16, S24. **P must carry** S1, S2, S4, S7, S8, S9, S20.

## 3. Plain-user round (Hunter, half an hour, without the route guide)
1. Sign in. Edit Schedule → Sat 18 Jul's board. Add an SC shift with one man on MAIN and SPARE, a duty desk, ALL AVAIL on a ground row. Open and close the ALL AVAIL count, crew list, Templates, ⋯, OIL Earn, the plans menu, History. Sign, publish.
2. View-only Sched: day "i", version selector, issues list, bell.
3. Leave War: month, a man's day, +OIL with a reason, a drag over three men → Grant OIL → Give; open the award; ⚙, Legend, Manning, Balances, Approvals and back.
4. Inputs → Holidays: add a PH on a published working day; follow the warning by hand until the day reads clear.
5. Look at the war's grid, OIL tracker (tap a box), Balances, MY LEAVE, the bell, "All changes" on both "Affects schedule" and "Everything" (awards by hand show only on Everything). Sign in as Ranger and look again; reload; look again.

Note every place hard to find, every control that did nothing, and any two places disagreeing.

## 4. Lessons of §7.11
| Lesson | Carried by |
|---|---|
| 1 states × readings | S3, S4, S14, S15, S22 |
| 2, 20 gesture speeds | S1 and S9: slow hold-drag, quick flick, one-cell drag |
| 3, 22 seen and said | S1, S2, S7: picture within 1 s |
| 4 page behind a window | S7: press a cell behind the refused window |
| 5, 15, 24 note at rest | S1, S8 at foot of grid, scrolled |
| 6, 7, 21 the real phone | note above the home bar: his look card; no steered motion changed |
| 8 drawings | S1, S7 beside `q1-a`, `q1-none`; S2, S14 beside `edge-*`, `earn-stand-*`, `tap-cx-*` |
| 9 tables; 11 fit; 13, 26 pinch; 31 page fit; 39 pinned list; 41 rings | cannot apply: no table, zoom, list or fitted page changed |
| 10, 46 page left and returned | S8 d–f |
| 12, 19 windows | S7: refused window closed by ✕, Escape, outside |
| 14, 34–38, 47 keyboard and pinned parts | S7: the reason box tapped with the phone's keys up; Enter on Give |
| 16 after a refusal | S7 |
| 17, 27 neighbours move | S7: Days row before and after the grey note |
| 18 print | print S15's day: cancelled puck, no edge |
| 23, 32 ruled words, tap | S2, S12, S24 |
| 23b, 33 layout, words as reader | S1, S7, S11 |
| 25 every kind of place | S21, S22 |
| 28, 30 phone taps | S2, S7 |
| 29 today | S13; also leave the drag window open past midnight |
| 40 width alone | S8 h |
| 42, 53 put back, Undo twins | S5, S6, S17 |
| 43 stored fields | S26: amount, half, reason, given by |
| 44, 54 tests | host's: no older test loosened; bounded waits |
| 45, 49, 51, 52 timers | S8 a, b; S9 |
| 48 dates | S12, S13 |
| 50 never-saved store | S1 as the first act in a fresh world |
| 55 double tap, Ctrl+Z | S1, S2, S8 g |
| 56 keys behind a pop-up; 57 form pressed twice | S7: Grant OIL pressed again with boxes typed |
| 58, 61, 62 question waits | the squadron pick with S7's window open and two boxes typed |
| 59 roll-call by search | §1 |
| 60 kept after its window | S8 |
| 63 a "yes" as proof | S1, S9: awards counted after reload |
| 64–69 (order only) | 64, 65: S21 with the PH shortened under lit picks; 66: no second-press control changed; 67: S5; 68: §5; 69: S26 |

## 5. Negatives and suspected missing call sites
- **Tracker and figures bar:** nothing to design for a deleted man; `OilTracker.tsx` drops him from the list its ticks are read from. S25 proves it.
- **"All days" grant in the one-day window** (`BidPicker.tsx grantOil`): changed, but probably unreachable part-barred, because the delete ends his inputs the day before. Not walked; a named test should hold it. If reached, its refusal appears below Give, not above Days.
- **One-day tap on a deleted man's bare later day:** `Matrix.tsx` bars both the posting sheet (`!openPerson?.gone`) and the bid window (`openPostedOut`), so by reading nothing opens. That includes S12's gap days, where OIL is allowed: the drag is the only door. RECORD; not a proven fault.
- **Issued face reading the working copy's CX:** `oilItemOfKey` reads the day in memory, and the preview installs the snapshot first, so I expect it right. S15 tests every surface.
- **Phone note after rotation:** `OilLeftNote.tsx` asks the width only when it draws. S8 h.
- **Alike names:** a deleted man's callsign may be reused. Add a new "Cinder" after the delete, drag both: does the note tell them apart? RECORD.
- **Medical, leave charge, manning counts, Tracker, Quals:** no line touched; no scenario.
- **Corrections for a deleted man:** allowed in the store, but I found no screen that offers one. RECORD in S25.
- **Holiday form words:** `outOfDateSaid` still prints the old sentence, and the war's PH form does not call it. Both already filed ([HOLIDAY-WARNING-WORDS], [LW-PH-EVENT-WARNS]).

**Not covered:** performance; a store refusing to save during a part-given grant (held by a named test); real iPhone letters and home bar.

FIND 1 | TODAY | Hunter (or Saber) ; Inputs → Holidays ; publish a working day, + Add, PH, pick that day: the green line reads "Already published as a working day…", not his newer words (read in code, already filed) | D4215: ruled, not built
FIND 2 | TODAY | Hunter (or Saber) ; Leave War → Grid ; press a published working day's date, New event, PH: no warning before Save (read in code, already filed) | D4219: ruled, not built