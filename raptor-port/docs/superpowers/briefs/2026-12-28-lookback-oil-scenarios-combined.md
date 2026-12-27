# The look-back's three OIL faults: the two lists as one walk (chat 623, 28 Dec 26)

52 source scenarios (S1 to S26 the Opus list, 01 to 26 Astra's), 29 combined scenarios (C1 to C29) and one plain-user round (P). Every source is
accounted for below. Read from the code and the rulings; nothing here was pressed by the one who combined it.

## 1. Where each source scenario went

| Source | Combined | | Source | Combined |
|---|---|---|---|---|
| S1 | C14 | | 01 | C25 |
| S2 | C1 | | 02 | C1 |
| S3 | C6 | | 03 | C11 |
| S4 | C7 | | 04 | C14 |
| S5 | C22 world 1 (its EXPECTED corrected, §2) | | 05 | C20 |
| S6 | C22 world 2 | | 06 | C22 |
| S7 | C15 | | 07 | C10 (e), (f) |
| S8 | C16; (g) corrected, §2; (h) his PC, PC5 | | 08 | C4 (g) |
| S9 | C17 | | 09 | C15 |
| S10 | C28 | | 10 | C15 step 6, C18, C21 |
| S11 | C18 | | 11 | C16 |
| S12 | C20 | | 12 | C17 |
| S13 | C21 | | 13 | C21 |
| S14 | C2 | | 14 | C19, C20 |
| S15 | C3 | | 15 | C24 |
| S16 | C25, C26 | | 16 | C19 step 1 |
| S17 | C10 | | 17 | C6, C7 |
| S18 | C9 | | 18 | C7; its Settings → Events door set aside, §3 |
| S19 | C27 | | 19 | C9 |
| S20 | C11 | | 20 | C12; parts set aside, §3 |
| S21 | C12, C13 | | 21 | C13 |
| S22 | C4 | | 22 | C8, C27 |
| S23 | C5 | | 23 | C2 |
| S24 | C23 | | 24 | C2, C4 (c), (f) |
| S25 | C19 | | 25 | C1 step 5, C4 (e), (h), C5; parts set aside, §3 |
| S26 | C29 | | 26 | C3, C6, C25, C29 |

No whole scenario is set aside. Fresh here, in neither list: C5 step 4 (two roll-call rows nobody had walked), C21 worlds B and C and the open drag window (a Redo and a Give
that cross midnight), and C26 steps 2 to 5 (the last button pressed after a switch).

## 2. What the lists said that the code shows otherwise

- **S5: "the grant's Redo is passed over whole, saying once 'Drifter has been deleted…'."** Not on that road. A Delete by the same admin is a new change, and a new change ends every Redo on
  that squadron (D4590; `undo/timeline.ts newChange`), so the arrow is grey: "Nothing to redo." The Redo that crosses a delete can be met only where the app itself runs the delete, at midnight: C21 world B.
- **S8 (g) and the table's "Ctrl+Z" among the ways of Undo.** The app has no such key for its Undo (no listener in `src`; `ui/AskCard.tsx` only stops the browser's own while a question stands). C16 (h) records what happens.
- **S6: "passed over whole"** is right for the award's return. After it the older grant itself may be refused, "A later change touches the same thing and can’t be undone." (`undo/timeline.ts undoConflictOf`): a RECORD, not a fault.
- **S17 and 07, "crowd-only day" made by clearing Wed 15 Jul:** right, but some thirty presses. The week of 27 Jul is blank in both squadrons (`engine/weeks-data.ts emptyWeek`), so the days are made there. The deletes stay on 14 to 16 Jul.
- **04, 05, 06, 09, 10, 13 delete Ranger:** Ranger is the member who signs in, so Cinder, Static or Drifter go instead.
- **S20 and 03, "22 to 23 Jul":** the week of 20 Jul is a full demo week (`engine/week2.ts`), so 29 and 30 Jul.
- **S18, 19, "the names fall on a day only signed":** ruled (D4496), not built ([SIGNED-DAY-NAMES]): RECORD, no fault either way.
- **S5 §5, "a named test should hold" the one-day window's part-given grant:** none does. `leavewar/ui/BidPicker.tsx grantOil` calls the note, and no test drives it (searched `sayOilLeft`, `oil-left-note`). C21 world C tries the one road left; a test is the host's to write.

## 3. Parts carried by a test, or set aside

| Part | Why not walked | Test, opened and read |
|---|---|---|
| 25: an overnight line; AVALON and BB lines, desks and minted desks | the hours and the off-by-default rule are untouched; the one changed line (`spanDefault`) answers for them as before, and their pucks are drawn by the code C1 to C5 press | `src/engine/oilexempt.test.ts` "AN OVERNIGHT LINE EARNS THE DAY IT SITS ON (D42)" and the desks' three. They call the calculation, not the screen |
| 25: B and R sums on a shift | as above; the screen half is C4 (e) | `src/engine/oilscintime.test.ts` "a B typed flies the whole shift…", "nothing typed: the SPARE stands by…" |
| S8, S1: a store refusing in the middle of a part-given grant | needs a refusal no press can make in one browser (`others-change`) | `src/leavewar/deletedaward.test.ts` "the last check takes a part-given grant back…" |
| A forged award past the doors | no press makes one | the same file, "the save check refuses a forged award in either store…" |
| 20: ALL AVAIL that stands for nobody | everyone would have to be busy at that hour; C12 step 5 tries it once and RECORDS | `src/engine/oilholidaycrowd.test.ts` "a placeholder that stands for nobody…" (through the writers) |
| 20: a Personal input for ALL AVAIL | never earns and never asked (D778, D804); the plan's own case and the same key as the row above | the same test's sibling, "sits on a row that is information only" |
| 18: a preset's kind changed under Settings → Events | the war's Event form writes the same record; C7 step 4 changes the kind of the event itself | none; a gap only if presets re-tag old events, which the walker of C7 may try as a path of their own |
| "every scenario at both sizes" (01 to 26) | the logic is one; each scenario names the sizes where the drawing or the gesture differs | not needed |
| Fit, wrapping, turned screens, real 125% windows | the cloud's letters differ | his PC, `order-pc.md` |

## 4. The roll-call's cells (the sheet's §3)

**A.** 1 the week's head: C6, C7, C10, C12, P. 2 the board's head: C6, C8. 3 View-only, issued and working: C3, C8. 4 the four boxes, falling and returning: C6, C10. 5 the Publish AL button and the Amendments
panel: C8. 6 "To go out": C6, C8, C12, C13. 7 the saved plans' list: C8, C27. 8 the amber line, both ways: C6, C7. 9 the war and the tracker after the amendment, both ways: C6, C7, C11. 10 the three doors: C6, C7, C11.
**B.** 1 Edit Schedule's week, an SC and a flying line: C1, C4 (g). 2 the board: C1, C2, C4. 3 View-only, issued and working: C3. 4 OIL Earn, puck, row switch, figure: C1, C2, C4, C5. 5 the ALL AVAIL window's earning half: C5 step 4.
6 his other pucks that day: C4 (h), C5 step 4.
**C.** 1 several people: C14, C18, C25. 2 his row alone: C15, C20. 3 the one-day window, "All n days": C19 step 1; part-barred: C21 world C, else no press reaches it (the delete ends his entries the day before). 4 the one-day window on a
barred day, the day's list: C23 step 3 and C20 step 1 (by the code nothing opens on a bare day after he left: `Matrix.tsx`), the list on an allowed day C19 step 3. 5 the tracker's form and editor: C19 step 4, C24. 6 Undo and Redo: C14, C16, C22, C21.
7 reload, sign-out, another admin: C16 (i), C25, every scenario's last line. 8 the note: C16, C17; a phone's keys: C15 step 7, and his iPhone.

Every cell has a scenario. "What else is painted there" is filled from C14, C15, C16 (k) and his PC's PC1 to PC5.

## 5. The scenarios

Common words (CROWD DAY, PAIR, SIGN, GRANT, DELETE, HOLIDAY-IN, HOLIDAY-WAR, MIDNIGHT, NEXT DAY) are defined in each order. The clock is Wed 15 Jul 2026, 10:00, UTC+08:00, unless a scenario says otherwise. EXPECTED names its ruling; what has none is RECORD.

**C1. A cancelled SPARE takes nothing away** · Hunter · D and P
*Sources: S2, 02 (S15's and 25's edge reading in part) · Fault: 2 · Place: cloud w1a · Fills in §3: B1, B2, B4 · Lessons: 1, 3, 22, 25, 28, 30, 55*
- **Setup:** PAIR on Sat 18 Jul.
- **Presses:**
  1. OIL Earn off. Read the green edge on Blade's two pucks, on the board and then on Edit Schedule's week.
  2. Board: CX on the SPARE row, pick a reason, **Cancel line**. Read both pucks again, board and week.
  3. OIL Earn on. Tap Blade on the cancelled row once. Read the note, the day's figure for him, and "N pending" or the clock.
  4. Tap that same puck twice, fast. Read again.
  5. ✓ OIL done. Change START to 0659, press outside. Read MAIN's edge. Put START back to 0900.
  6. SIGN, PUBLISH. Read the day on View-only Sched and Blade's 18 Jul on the Leave War.
- **EXPECTED:** 1: both pucks wear the edge (D4497). 2: MAIN keeps it, the cancelled puck wears none, on both pages (D1, D4497). 3 and 4: the plain passing note "Nothing changed for Blade. This row gives him no working hours to count OIL from." (D1783); MAIN still reads HO; no puck lit as picked; no new history line and no pending change from a tap. 5: MAIN's edge is full height for a whole day (FO), half height again at 0900. 6: MAIN alone wears the edge; the war shows HO on 18 Jul (D2).
- **DISPROVED BY:** MAIN losing HO; an edge on the cancelled puck anywhere; a silent tap; a tap that made an Undo step.
- **DECIDES:** the board after step 3, both pucks and the note in sight; the week after step 2.
- **After a reload:** HO on 18 Jul, the same edges.

**C2. MAIN and a standing-by SPARE are one event; SPARE alone is not** · Hunter · D and P
*Sources: S14, 23, 24 (first half) · Fault: 2 · Place: cloud w1a · Fills in §3: B1, B2, B4 · Lessons: 1, 3, 22, 23, 30, 32, 53*
- **Setup:** PAIR on Sat 18 Jul.
- **Presses:**
  1. OIL Earn on. Read both pucks before any tap. Tap SPARE; read both. Tap SPARE; read both. Tap MAIN; read both. Tap MAIN; read both.
  2. ✓ OIL done, SIGN, PUBLISH. Read the war's 18 Jul. SIGN all four again, nothing waiting (if the boxes offer it).
  3. OIL Earn: tap MAIN once: read the heading, the count and the four names. Tap SPARE once: read them again.
  4. Take Blade off MAIN (press his puck there, remove him). Read the SPARE puck: lit or not, and on D its hover words. Tap it once. SIGN, Publish AL1. Read the war.
  5. OIL Earn: tap him off. SIGN, Publish AL2. Read the war.
- **EXPECTED:** 1: both read HO before any tap; each tap moves both together, off then on; no first tap that changes nothing (D4497). 2: one HO, not two. 3: the first tap makes 1 pending and the names fall; the second puts all back, 0 pending, the names standing (D103). 4: alone on SPARE he starts off, and the hover offers "tap to credit him"; one tap credits him; AL1 gives HO (D24). 5: AL2 takes it away (D142).
- **DISPROVED BY:** the two pucks disagreeing; a pending count left after two taps; HO twice; SPARE alone earning by itself.
- **DECIDES:** both pucks before the first tap and after it.
- **After a reload:** the war as AL2 left it.

**C3. The issued day keeps its edges until the amendment** · Hunter, then Ranger · D; P for the member's part
*Sources: S15, 26 (the schedule half) · Fault: 2 · Place: cloud w1a · Fills in §3: B3, A3 · Lessons: 1, 18, 25, 33*
- **Setup:** PAIR on Sat 18 Jul, SIGN, PUBLISH.
- **Presses:**
  1. Board: CX the SPARE row. Read Blade's pucks on: the board, Edit Schedule's week, View-only Sched as it opens, View-only's **Working draft**, and the look at the issued version (the version list, ORIG).
  2. Press **i** in the day's heading on View-only; read what it says.
  3. Sign out; Ranger signs in. View-only Sched, 18 Jul: read the pucks and the heading. Leave War, Blade's 18 Jul.
  4. Hunter back: SIGN, Publish AL1. Read the same five places; look at ORIG once more.
  5. In the browser only, switch the page to print media and picture 18 Jul on View-only.
- **EXPECTED:** 1: the board, the week and Working draft drop the edge on the cancelled row; the issued face and ORIG keep both edges (D44, D45, D4497). 3: Ranger sees the issued face, both edges, and HO on the war. 4: only MAIN has the edge on every face but ORIG, which never changes. Blade's HO never moves.
- **DISPROVED BY:** the issued face changing before AL1; HO dropping; ORIG changing.
- **RECORD:** what a member sees of a waiting change; whether the print picture shows any green edge.
- **DECIDES:** the issued face beside the working draft after step 1.
- **After a reload:** the same.

**C4. Every change to a row, against the figure** · Hunter · D; P for (a), (c) and (g)
*Sources: S22, 08, 24 (FLIES, no hours), 25 (hours, separate line) · Fault: 2 · Place: cloud w1a · Fills in §3: B1, B2, B4 · Lessons: 1, 25, 27, 53*
- **Setup:** PAIR on Sat 18 Jul. After each letter read both pucks with OIL Earn off and on, and Blade's figure; then put it back.
- **Presses:**
  - (a) CX the **MAIN** row instead. Tap both pucks once in OIL Earn, then tap back what you changed.
  - (b) Un-cancel MAIN (CX again).
  - (c) Tick **FLIES** on the SPARE row; with it ticked, CX MAIN. Un-cancel, untick.
  - (d) Press the MAIN / SPARE badge so his two rows change places; then back.
  - (e) CX MAIN and type 0800 in the shift's **B** box. Clear it, un-cancel.
  - (f) Type END the same as START. Put it back.
  - (g) + Wave → Flying wave, take-off 1000, landing 1100, a second aircraft in the same formation. Cinder in the back seat of both. CX the first jet; tap both of Cinder's pucks in OIL Earn; un-cancel it; CX the second; tap both; then CX the first as well.
  - (h) A second formation on that wave with Blade in its front seat, 1500 to 1600: read his pucks, then switch his SC shift off in OIL Earn.
  - Last: leave MAIN cancelled with SPARE standing by, SIGN, PUBLISH, read the war. Then tick FLIES, SIGN, Publish AL1, read it again.
- **EXPECTED:** (a) no OIL; MAIN says it cannot earn, SPARE starts off and one tap credits him (D24, D1046). (c) a row that flies earns by itself (D1042 to D1044). (d) as C2, whichever row is MAIN. (e) a typed B makes the whole shift fly, so SPARE earns (D1044). (f) no hours, so neither puck is lit or offers a switch (D28, D31). (g) the live jet has the edge and the switch, the cancelled one neither, whichever is cancelled; both cancelled: no OIL from the line (D1, D1783, D4497). (h) switching the shift off leaves his other line's own switch as it was. Last: nothing on the war at ORIG; HO at AL1. The puck and the war agree every time.
- **DISPROVED BY:** a lit puck where the war shows none after publishing, or the reverse; the first jet of a line deciding for the second.
- **RECORD:** the figure each time; warnings for one person on two rows are expected.
- **DECIDES:** (a) and (g), pucks and figure in sight; the war at ORIG and AL1.
- **After a reload:** HO as AL1 gave it.

**C5. The order of the taps, and the switches above them** · Hunter · P; D for step 4
*Sources: S23 (and the roll-call's two rows no list walked: the ALL AVAIL window, his other pucks) · Fault: 2 · Place: cloud w1a · Fills in §3: B4, B5, B6 · Lessons: 1, 16, 25, 42, 53*
- **Setup:** an SC shift as in PAIR, Blade on **SPARE alone**.
- **Presses:**
  1. OIL Earn: tap SPARE to credit him. ✓ OIL done. Put him on MAIN as well. OIL Earn: tap him off, tap him on. ✓ OIL done. Take him off MAIN. Read SPARE in OIL Earn.
  2. Put him back on MAIN. In OIL Earn press the line's own name (its switch) off; read both pucks and tap one; press it on.
  3. CX the SPARE row. OIL Earn, the day's **No OIL earned** switch on: tap MAIN; tap the cancelled puck; switch it off; read both pucks.
  4. Add a Ground item 1400 to 1500 with Blade and **ALL AVAIL** on it. In OIL Earn switch his SC shift off: read his ground puck. Open the ALL AVAIL count: read who is behind it, switch one person off, then on; close it.
  5. In OIL Earn make one tap and press the board's own Undo, then Redo.
- **EXPECTED:** 2: both pucks follow the line's switch, and come back as they were; a tap under it changes nothing. 3: "Nothing on this day earns. Turn off the switch first." for MAIN (D845); off again, everything is as it was before (D1782). 4: his ground puck keeps its own switch; the window switches only the person pressed (D38). 5: Undo takes back that one tap, Redo gives it again, both pucks together.
- **RECORD:** 1: whether he ends credited or not on SPARE alone, and publish it: the puck and the war must agree. 3: the exact words on the cancelled puck.
- **DISPROVED BY:** the puck saying one thing and the published OIL another; a choice lost under a switch.
- **DECIDES:** step 1's last puck and the war beside it; step 4's window.
- **After a reload:** the war as published.

**C6. A holiday added on Inputs to a published day of ALL AVAIL alone** · Saber, then Ranger · D whole; P steps 1 to 5
*Sources: S3, 17 (first half), 26 (the pending day) · Fault: 1 · Place: cloud w1b · Fills in §3: A1, A2, A4, A6, A8, A9, A10 · Lessons: 1, 3, 25, 33, 69*
- **Setup:** CROWD DAY Wed 29 Jul. Open the ALL AVAIL count and write down who is behind it.
- **Presses:**
  1. SIGN, PUBLISH. Then SIGN all four again with nothing waiting (if the boxes offer it).
  2. HOLIDAY-IN Wed 29 Jul.
  3. Edit Schedule, that day: read the heading, the count, the four sign-off boxes, the issues list. Open the count: "To go out".
  4. The same on the board.
  5. Leave War, 29 Jul: read the cells of five people from your list.
  6. Without signing, press Publish AL1. Then SIGN, Publish AL1. Read the heading and the war again: everyone on your list, and five who are not on it.
  7. Reload; sign out; Ranger signs in: his own 29 Jul, MY LEAVE, the OIL tracker, View-only Sched.
- **EXPECTED:** 3 and 4: "1 pending"; the four names gone; one line, "What this day earns · changed"; the amber line "Publish this day again so OIL is earned. The PH was set after the day was published." (D2, D43, D45, D103, D2003). 5: no HO yet (D2). 6: refused until four have signed; then 0 pending and HO for exactly those behind the puck (D43, D44).
- **DISPROVED BY:** 0 pending after the holiday; HO before AL1; anyone on the list missing or anyone else credited.
- **RECORD:** the holiday form's green line (its words are another job's); what Ranger sees while a change waits.
- **DECIDES:** the day's heading and boxes after step 2; the war after step 6.
- **After a reload:** 0 pending, the same HOs.

**C7. The same from the Leave War, both ways, and a PH turned into an Off day** · Hunter · P whole; D steps 1 to 3
*Sources: S4, 18, 17 (second half) · Fault: 1 · Place: cloud w1b · Fills in §3: A1, A4, A8, A9, A10 · Lessons: 1, 3, 12, 30, 65*
- **Setup:** CROWD DAY Wed 29 Jul, SIGN, PUBLISH.
- **Presses:**
  1. HOLIDAY-WAR Wed 29 Jul. Read the day's heading, count, boxes and amber line. SIGN, Publish AL1. Read the war.
  2. Leave War: press the event on 29 Jul, open it, **Delete**. Read the war and the day.
  3. SIGN, Publish AL2. Read the war.
  4. HOLIDAY-WAR 29 Jul again, SIGN, Publish AL3. Open the event, change it from PH to **Off day**, Save. Read the war and the day. SIGN, Publish AL4. Read the war.
- **EXPECTED:** 1: as a holiday added anywhere: 1 pending, HO only with AL1 (D2, D45). 2: 1 pending; the HOs **stay**; amber "Publish this day again to withdraw the OIL. The PH was removed after the day was published." (D2, D142, D2004). 3: all the HOs go. 4: an Off day earns nothing (D21): 1 pending, the HOs stay until AL4 and then go.
- **DISPROVED BY:** an HO gone before the amendment, or still there after it.
- **RECORD:** whether the event form says anything before Save (known, another job's); the amber words in step 4.
- **DECIDES:** the war between steps 2 and 3, and after 3.
- **After a reload:** no HO on 29 Jul.

**C8. Every place that says something is waiting** · Saber, then Ranger · D; P for the headings, the i window and the count
*Sources: 22 (first half), S21 and 20 (the readers) · Fault: 1 · Place: cloud w1b · Fills in §3: A1, A2, A3, A5, A6, A7 · Lessons: 1, 12, 25, 33, 69*
- **Setup:** CROWD DAY Wed 29 Jul. **Live working copy ▾ → + Alt Plan**, then switch back to the first plan. SIGN, PUBLISH. HOLIDAY-IN 29 Jul.
- **Presses:**
  1. Write down what each of these says is waiting: Edit Schedule's heading; the board's heading (on P its day bar too); the **i** window; the plans menu's list; the Publish button's words and the Amendments panel (D); the clock → **To go out** and **All changes**; the bell; View-only Sched as it opens, its Working draft, and its look at ORIG.
  2. Press the count and the "What this day earns" line: does anything open or jump?
  3. File a course (CSE) on 29 Jul for one person behind the puck. Read the heading and "To go out" again; open the ALL AVAIL count on the working copy and on the issued day.
  4. SIGN, Publish AL1. Open the count on AL1 and on ORIG. Read the war for that person.
  5. Ranger signs in: View-only Sched, the same day.
- **EXPECTED:** 1: every place that gives a number gives the same one, and no place says nothing is waiting. 3: the issued day's count still holds the person (D44); the working copy's does not. 4: AL1 without that person, ORIG still with them; no HO for them, HO for the rest.
- **DISPROVED BY:** two places with different numbers; ORIG changed; the person credited.
- **RECORD:** which places say nothing at all; the words of the line in step 3.
- **DECIDES:** one picture a place in step 1; the two counts in step 4.
- **After a reload:** the same.

**C9. The holiday first, two holidays on one day, and a Saturday** · Saber · D; P steps 1 and 2
*Sources: S18, 19 · Fault: 1 · Place: cloud w1b · Fills in §3: A4, A9, A10 · Lessons: 1, 12, 25, 42*
- **Setup:** CROWD DAY Thu 30 Jul, not published.
- **Presses:**
  1. SIGN all four, do not publish. Declare the PH on 30 Jul by a different way in: Leave War, ⚙ Settings, the Calendar, Holidays (or SANS's own settings). Read the four boxes.
  2. SIGN if they are empty, PUBLISH. Read the heading, the issues list and the war.
  3. Leave War: put a second PH on 30 Jul on the other Event line, if the app takes it. Delete one of the two. Read the day. Delete the last one. Read the day.
  4. CROWD DAY Sat 1 Aug, SIGN, PUBLISH; read the war. Add a PH on 1 Aug; read the day and the war. Delete it; read both.
- **EXPECTED:** 2: HO at once, 0 pending, no amber line (D2, D43). 3: with one PH left nothing changes; with the last gone, 1 pending and the HOs stay until the next amendment (D2, D142). 4: a Saturday earns with or without the PH: the HOs never change, never doubled.
- **DISPROVED BY:** a first issue already pending; HO missing or doubled; Saturday's HO taken.
- **RECORD:** 1: whether the four names fall (ruled for a day not yet published, D4496, not built: no fault either way). 3: what the app says to a second PH. 4: the count each time.
- **DECIDES:** the war after step 2; the day after each half of step 3.
- **After a reload:** the same.

**C10. Put back four ways, and moved to another published day** · Saber · D; P for (a) and (e)
*Sources: S17, 07 · Fault: 1 · Place: cloud w1b · Fills in §3: A1, A4, A9, A10 · Lessons: 1, 42, 53, 65*
- **Setup:** CROWD DAY Wed 29 and Thu 30 Jul; SIGN and PUBLISH both; then SIGN Wed's four again with nothing waiting (if offered) and write the names down.
- **Presses:** HOLIDAY-IN 29 Jul. Then, reading Wed's count and four names each time:
  - (a) the top bar's Undo;
  - (b) Redo, then open the holiday's line on Inputs → Holidays and Delete it;
  - (c) HOLIDAY-IN 29 again, open its line, change it to Off day, Save; then delete it;
  - (d) HOLIDAY-IN 29 again, open its line, change the date to 30 Jul, Save: read both days;
  - (e) Leave War: press the event on 30 Jul, **Move**, 29 Jul, confirm: read both days;
  - (f) SIGN and Publish AL1 on Wed; Move the event to 30 Jul: read both days and the war. SIGN and publish Thu's AL1, read the war; then Wed's AL2, read the war.
- **EXPECTED:** (a) to (d): Wed reads 0 pending each time the PH has left it, and the same four names stand again (D103, D21). (d): Thu reads 1 pending. (e): Thu 0, Wed 1. (f): both days 1 pending; Wed's HOs stay until its AL2; Thu's come only with its AL1 (D2, D45, D142).
- **DISPROVED BY:** names lost though nothing waits; a count that sticks; one of the two days forgotten; OIL carried across by the move itself.
- **DECIDES:** Wed's boxes after (a), (b), (c), (d); both headings in (f).
- **After a reload:** Wed no HO, Thu HO.

**C11. The holidays file, brought in while another week is on screen** · Saber · D whole; P steps 3 to 5 (the phone engine's file box, if it opens; if not, NOT DONE for P)
*Sources: S20, 03 · Fault: 1 · Place: cloud w1c · Fills in §3: A9, A10 · Lessons: 10, 18, 25, 53, 63*
- **Setup:** HOLIDAY-IN Wed 29 to Thu 30 Jul as one holiday. Inputs → Holidays → **Export sheet**, keep the file. Open the holiday's line, Delete. CROWD DAY 29 and 30 Jul, SIGN and PUBLISH both.
- **Presses:**
  1. Open the exported file and read its rows.
  2. Edit Schedule: go back to the week of 13 Jul.
  3. Inputs → Holidays → **Import sheet**, that file. Read the list it shows. **Cancel**. Open the week of 27 Jul: read both days.
  4. Back to the week of 13 Jul. Import again, **Add 1 holiday**. Open the week of 27 Jul: read both days. Go to another week and back; reload; sign out and in; read them each time.
  5. HOLIDAY from the file again if the reload emptied Undo: delete the holiday, import and add it once more, then one Undo: read both days. Redo: read both.
  6. SIGN and Publish AL1 on 29 only: the war, both days. Delete the holiday: both days. SIGN and Publish AL2 on 29: the war.
- **EXPECTED:** 3: Cancel saves nothing: 0 pending on both (D1501). 4: each day "1 pending" every time it is opened (D2, D45). 5: one Undo clears both, Redo brings both back. 6: HO on 29 only, then 30 back to 0 pending, 29 pending with its HO kept, gone with AL2 (D142).
- **DISPROVED BY:** a day pending only while its week was on screen; one day of the two missed; OIL without an amendment; the holiday added twice.
- **DECIDES:** both headings in step 4 after the reload.
- **After a reload:** as step 6 left it.

**C12. Every kind of row that can hold ALL or ALL AVAIL, and one five-day holiday** · Saber · D; P: read the five headings and publish one
*Sources: S21 (first half), 20 · Fault: 1 · Place: cloud w1c · Fills in §3: A1, A6, A9 · Lessons: 1, 25, 63*
- **Setup:** the week of 27 Jul, one row a day, all 0900 to 1300, each made on the board, then SIGN and PUBLISH each day:
  - Mon 27: Common Programme, **ALL**;
  - Tue 28: Ground Programme, **ALL AVAIL** and Piston on the same row;
  - Wed 29: Duties, + Block (the standard one), **ALL AVAIL** on its first desk, the other desks given times or removed;
  - Thu 30: Simulators, a box or line that takes passengers, **ALL AVAIL** on it;
  - Fri 31: Ground Programme, a row with **ALL AVAIL** cancelled (CX) and a second row with **ALL** marked information-only (ⓘ).
  Where a seat will not take the puck, RECORD its words and use a Ground row that day.
- **Presses:**
  1. Read the five headings: 0 pending each.
  2. HOLIDAY-IN Mon 27 to Fri 31 Jul, one holiday. Read the five headings and "To go out" for each.
  3. One Undo; read the five. Redo.
  4. SIGN and Publish AL1 on Tue, Thu and Fri. Read the war for those three days, and the two not yet published.
  5. On a free day of that week's weekend, put ALL on one row and ALL AVAIL on another at the same hours: read the ALL AVAIL count.
- **EXPECTED:** 2: Mon to Thu 1 pending each, with **one** "What this day earns" line, Tue's too (D43, D45). 3: one Undo clears every day. 4: HO for each person behind the puck and for Piston, once each; nobody on Fri, and Fri's change clears by publishing; Mon and Wed nothing yet (D2, D31).
- **DISPROVED BY:** a kind of row whose day stays at 0 pending; two lines on Tue; anyone credited from a cancelled or information-only row.
- **RECORD:** Fri's count in step 2; the count in step 5 (it may stand for nobody).
- **DECIDES:** the five headings after step 2, the war after step 4.
- **After a reload:** the same.

**C13. The holiday beside an unanswered OIL question** · Saber · D; P steps 2 to 4
*Sources: S21 (second half), 21 · Fault: 1 · Place: cloud w1c · Fills in §3: A4, A6 · Lessons: 1, 4, 19, 25, 53, 55, 65*
- **Setup:** CROWD DAY Thu 30 Jul with Cinder's **Duty** input on it too: Inputs, List, + Input, Cinder, Duty, 30 Jul, 1400 to 1600, Add, and accept it onto the day if it asks. SIGN, PUBLISH.
- **Presses:**
  1. HOLIDAY-IN 30 Jul. A list of OIL questions should open: press **Later** (twice, fast, the second time you meet it).
  2. Read the day: the count, "To go out", the four boxes, the bell.
  3. Press the first sign-off box and choose a name: the list opens again. **Later**. Finish signing, Publish AL1. Read the war: the crowd and Cinder.
  4. Open the question (the bell, or the input's "+OIL?"): answer Yes, a half day, Save. Read the count and the names. SIGN if needed, Publish AL2. Read the war.
  5. SIGN all four on the clean day if offered, then change the answer to No. Read the names and the count.
- **EXPECTED:** 2: the holiday has its own line, not folded into the input's (as designed); the bell says an answer is wanted (D783). 3: the question comes before the name is recorded (D2294); Later leaves it open (D2800). AL1 gives the crowd their HO and Cinder's duty none by itself. 4: Cinder's comes only with AL2 (D2). 5: a changed answer clears the names (D2869).
- **DISPROVED BY:** the holiday lost inside the input's line; two lines for the holiday; an answer lost; OIL before its amendment.
- **RECORD:** the count at each step, the exact words of both lines; 4: whether names given while it was open still stand (D2868).
- **DECIDES:** "To go out" in step 2; the war after steps 3 and 4.
- **After a reload:** the same.

**C14. OIL to eight people at once, one of them deleted** · Saber · D (mouse); phone engine at 402 (mouse drag); a finger's drag in Chrome at 402
*Sources: S1, 04 · Fault: 3 · Place: cloud w1d · Fills in §3: C1, C6, C7, C8 · Lessons: 2, 3, 20, 22, 26, 30, 33, 50, 55, 63*
- **Setup:** a fresh world, and this its first act: DELETE Cinder (today, Wed 15 Jul).
- **Presses:**
  1. GRANT: eight neighbouring rows with Cinder among them, 14 to 16 Jul, reason "Weekend exercise", FO. Write down first what the 24 cells hold.
  2. Press **Give FO**, and again at once at the same place.
  3. Read the note within a second. Read all 24 cells.
  4. The note's **Undo**. Read all 24. The top bar's **Redo**. Read all 24. Undo and Redo once more from the top bar.
  5. The clock → All changes → **Everything**: read the lines.
  6. By finger: the same drag held a moment first (it needs about 0.2 s before it picks), once slowly, once as a quick flick, and once over one cell only.
- **EXPECTED:** 2 and 3: the window is gone; "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." with Undo; seven people hold one more FO on each day, Cinder on 14 Jul alone: 22 awards, never 24 or 44 (D4491, D82). The second press gives nothing and opens nothing. 4: Undo takes all 22 back and nothing else; Redo gives the same 22. 6: the rectangle follows the finger; a flick scrolls and picks nothing.
- **DISPROVED BY:** any OIL of Cinder's on 15 or 16; two on one day; the window still up; no note, or one covered by something.
- **DECIDES:** the note over the grid (D and phone); the 24 cells after step 2.
- **After a reload:** the same 22, and none on Cinder's 15 or 16 Jul, on the grid and for the seven in the OIL tracker.

**C15. Only days Cinder may not have** · Saber · phone engine at 402; D
*Sources: S7, 09, 10 (first half) · Fault: 3 · Place: cloud w1d · Fills in §3: C2, C8 · Lessons: 1, 3, 4, 14, 16, 17, 19, 23b, 27, 55, 57, 63*
- **Setup:** DELETE Cinder.
- **Presses:**
  1. GRANT Cinder's own row, 15 to 16 Jul; reason and "given by" typed; **Give FO**. Read the window. Note where Give FO stood before and after.
  2. Press Give FO again. Pick HO, press Give HO. Type abc in the other amount, press Give. Clear it. Read what stands each time, and the two typed boxes.
  3. Press **Grant OIL** again with the boxes typed: do they keep their words?
  4. With the window still up, press a day of another person on the grid behind it.
  5. Close it by its ✕; open it again the same way and close it by Escape (D); again and close it by a press outside. Answer any question both ways.
  6. GRANT Cinder's row 14 to 16 Jul, FO.
  7. On a phone tap the reason box, type, press Enter.
- **EXPECTED:** 1: the window stays; above Days the grey note "Blocked: Cinder was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul." (D4491, D1668); the typed words kept; Give FO has not moved; no history line. 6: "OIL granted for 14 Jul only. Cinder was deleted from 15 Jul."; one FO, on 14 Jul.
- **DISPROVED BY:** two messages that disagree together; "Blocked:" in red; words lost; an award or an Undo step after a refusal; what lights on the page behind not matching the window.
- **RECORD:** 2: which message stands after abc, and its words. 4: what opens.
- **DECIDES:** the refused window, whole, on both sizes.
- **After a reload:** one FO on 14 Jul, nothing on 15 or 16.

**C16. The note's six seconds** · Saber, then Hunter · D; phone at 402 for (a), (b), (c) and (e), the scroll by finger in Chrome
*Sources: S8 (a to g), 11 · Fault: 3 · Place: cloud w1d (turning the phone on its side: his PC) · Fills in §3: C6, C8 · Lessons: 5, 10, 15, 24, 45, 46, 49, 52, 60*
- **Setup:** DELETE Cinder. For each letter GRANT Cinder's row and the next one, 14 to 16 Jul, HO, and act while the note stands. Awards add up, so count before and after.
- **Presses:** (a) nothing: look at 5 seconds and at 7. (b) scroll the grid sideways and down, starting the finger on a cell, on the note itself, and on a button. (c) press an ordinary day. (d) Approvals, and straight back. (e) VIEW → another period, and back. (f) Edit Schedule, and back; Balances, and back. (g) the top bar's Undo; then Redo. (h) on D, Ctrl+Z. (i) sign out at once; Hunter signs in and opens the Leave War. (j) the note's Undo twice, fast. (k) scroll to the grid's very foot first, then grant.
- **EXPECTED (as designed: it behaves as the Approvals page's own passing note does):** (a) there at 5 s, gone by 7. (b) scrolling leaves it. (c), (d), (e), (f): gone, and it never comes back. (g) the note goes and that one grant goes with it; Redo gives it back with no note. (i) no note for Hunter; the awards stand. (j) one step only. In every case Undo takes that grant and no other.
- **DISPROVED BY:** a note over another page or window; a note that comes back; an Undo that takes a different step.
- **RECORD:** (h) what happens (the app has no such key for its Undo, so nothing should). (k) whether the note stands over anything a person needs there.
- **DECIDES:** (a) both moments; (d) and (f) on the first frame back.
- **After a reload:** the counts as left.

**C17. A second grant and a second note** · Saber · phone at 402 (finger, Chrome); D
*Sources: S9, 12 · Fault: 3 · Place: cloud w1d · Fills in §3: C1, C6, C8 · Lessons: 2, 45, 51, 63*
- **Setup:** DELETE Cinder.
- **Presses:**
  1. GRANT Cinder's row and the next, 14 to 16 Jul, FO. Inside six seconds GRANT the same rectangle, HO.
  2. Wait until 7 seconds after the **first** note came: does the second still stand? Press its Undo.
  3. GRANT Cinder's row and the next, FO; inside six seconds GRANT two people who are not deleted, FO: is there any note?
  4. After step 3 press the top bar's Undo twice.
- **EXPECTED:** both grants stand and add up (D82). 2: the first note's clock does not end the second; its Undo takes the HOs alone. 3: no note for the second grant, and the first note gone. 4: the last grant goes first, then the one before.
- **DISPROVED BY:** both grants gone by one Undo; the first note coming back; a wrong count.
- **DECIDES:** the second note at 7 seconds from the first; the cells after its Undo.
- **After a reload:** the counts as left.

**C18. Two and three deleted, on one day and on two** · Saber · D; phone at 402 for step 2
*Sources: S11, 10 (second half) · Fault: 3 · Place: cloud w1d (how the longest words fit: his PC) · Fills in §3: C1, C2 · Lessons: 1, 29, 33, 48*
- **Setup:** three people not Saber, Hunter or Ranger whose rows are near each other: Cinder (**A**) and two more (**B**, **C**), and one between or beside them who stays. DELETE A on Wed 15 Jul. Move the clock to Thu 16 Jul 10:00 (NEXT DAY), sign in; DELETE B and C.
- **Presses:** each GRANT is HO, the words read whole:
  1. A and B with everyone between, 14 to 17 Jul.
  2. A, B and C with everyone between, 14 to 17 Jul.
  3. B and C (a rectangle without A if the rows allow), 14 to 17 Jul.
  4. A and B's barred days alone, 16 to 17 Jul, in a rectangle holding nobody else; the same for B and C.
- **EXPECTED (D4491; the words as designed):** 1: "OIL granted, except to 2 deleted people: A from 15 Jul, B from 16 Jul" with their callsigns, in the order of the rows. A gets one HO (14), B two (14, 15), each other person four. 2: all three named, "3 deleted people". 3: "…2 deleted people: B and C from 16 Jul". 4: the window stays; "Blocked: A was deleted from 15 Jul and B from 16 Jul. Nothing was saved. Pick only earlier days."; for B and C "Blocked: B and C were deleted from 16 Jul. Nothing was saved. Pick only earlier days."
- **DISPROVED BY:** a name left out; one person's date said of another; a wrong count.
- **RECORD:** NOT DONE for any rectangle the rows do not allow: say which.
- **DECIDES:** each note; the cells after 1.
- **After a reload:** the same counts.

**C19. The doors beside it, which must work as before** · Hunter, then Ranger · D; phone at 402 for steps 1, 2 and 4
*Sources: S25, 14 (first half), 16 · Fault: 3 · Place: cloud w1d · Fills in §3: C3, C4, C5 · Lessons: 12, 14, 16, 23, 25, 36, 57*
- **Setup:** Inputs: a course (CSE) for Cinder, 8 to 20 Jul. DELETE Cinder.
- **Presses:**
  1. Leave War, Cinder's CSE on 13 Jul: press it. **All n days** picked, Grant OIL, HO, reason, Give. Read every day from 8 to 20 Jul.
  2. Piston, one day: Grant OIL, type abc in the other amount, Give; read the words. Clear it, Give HO. Press that award, open it, change the reason, save.
  3. Give Piston a second award the same day, FO. Press the day: the list. **Edit…** on one, type in two boxes, press Edit… on the same one again, then on the other.
  4. OIL (the tracker): look for Cinder. Tick Piston and one more, amount 1, a date, a reason, Save. For Piston a minus: 0.5, a reason, Save.
  5. Ranger signs in: drag his own row over three days; press one of his own awards if he has one; look at Cinder's row.
- **EXPECTED:** 1: an HO on each day the course still covers, 8 to 14 Jul, none after (D299, D1565); no note. 2: the small red words as they always were, never a grey "Blocked:"; the edit saves. 3: the typing is kept or asked about, never dropped in silence; each award separate (D82). 4: Cinder is not in the list, so cannot be ticked; the grant and the minus both save. 5: a member is offered no Grant OIL.
- **DISPROVED BY:** a deleted person tickable; an award of Cinder's from 15 Jul on; a grant offered to a member.
- **RECORD:** the words after abc; how many days "All n days" said; what Ranger can see of Cinder's row.
- **DECIDES:** Cinder's row 8 to 20 Jul after step 1; the tracker's list.
- **After a reload:** the same.

**C20. Posted out first, deleted days later** · Saber · D; phone at 402 for steps 3 and 4
*Sources: S12, 05, 14 (second half) · Fault: 3 · Place: cloud w2a · Fills in §3: C1, C4, C7 · Lessons: 5, 23, 28, 48, 67*
- **Setup:** GRANT Static one FO on Thu 9 Jul, reason "Duty". Then Leave War, Static's Fri 10 Jul: press the day, ⋯, **Post out**, **Overseas Sqn**, PO from 10 Jul, confirm. Admin → Users: he is under **Archived**: DELETE him there (today, 15 Jul).
- **Presses:**
  1. Press his bare 11 Jul: does anything open?
  2. GRANT his row 8 to 16 Jul, FO, reason "Late claim".
  3. Read every cell from 8 to 16 Jul and the note.
  4. Press his 11 Jul award: open it, change the reason, save. Press 9 Jul: two awards: delete one of them.
  5. GRANT his row 15 to 16 Jul.
- **EXPECTED:** 2 and 3: FO on 8 to 14 Jul, the days between the posting out and the delete included; "OIL granted for 8–14 Jul only. Static was deleted from 15 Jul." (D321, D4491). 4: both save (D321). 5: refused, "Blocked: Static was deleted from 15 Jul. …"
- **DISPROVED BY:** barred from 10 Jul; the award on 11 Jul that cannot be opened; anything on 15 or 16.
- **RECORD:** 1: what opens, if anything.
- **DECIDES:** his row 8 to 16 Jul after step 2.
- **After a reload:** seven FO days; 11 Jul's new reason; one award on 9 Jul.

**C21. A Delete set for tomorrow, with the page left open past midnight** · Saber · D
*Sources: S13, 13, 10 (across midnight) · Fault: 3 · Place: cloud w2a · Fills in §3: C1, C6, C7 · Lessons: 10, 29, 42, 48, 50, 60, 62*
- **Setup, for each world:** clock Wed 15 Jul 23:40. Leave War, Static's Thu 16 Jul: ⋯, Post out, **Delete**, from 16 Jul, confirm the question.
- **World A:**
  1. GRANT his row 14 to 17 Jul, FO: read all four cells and whether a note comes.
  2. Drag his row and the next, 15 to 17 Jul; Grant OIL, type the reason, **do not press Give**. MIDNIGHT with the window open.
  3. Wait a real minute more. Read the window, and his cells on 16 and 17. If the window still stands, press Give. Read the note and all six cells.
  4. Reload, sign in. Read his row. GRANT his row 15 to 17 Jul again.
- **World B:**
  1. GRANT his row and the next, 16 to 17 Jul, HO. The top bar's Undo.
  2. MIDNIGHT. Read the Redo arrow, press it if it is lit. Read the cells.
  3. Reload, sign in, read them again.
- **World C (short):** Inputs: a course for Static, 13 to 20 Jul. Press it on the war, **All n days**, Grant OIL, reason typed, MIDNIGHT with it open, then Give.
- **EXPECTED:** A1: all four given, no note: a Delete still to come stops nothing. A3 and A4: once the delete has run, by the reload at the latest, his awards on 16 and 17 are gone, 14 and 15 stay (D299), and no press gives him either day again; the neighbour gets all three. B: no award of his on 16 or 17 comes back, on screen or after the reload (D4491). C: none on or after 16 Jul.
- **DISPROVED BY:** any OIL of his on 16 or 17 Jul after the reload; the neighbour given twice; typed words lost without a word.
- **RECORD:** when the delete ran (at midnight or at the reload); every sentence the window, the note and the arrows say.
- **DECIDES:** A3 before and after Give; B2; his row after each reload.

**C22. An award never comes back by Undo or Redo** · Hunter · D; world 2 on the phone engine too
*Sources: S5, S6, 06 · Fault: 3 · Place: cloud w2a · Fills in §3: C6, C7 · Lessons: 42, 50, 53, 67*
- **World 1:** GRANT Cinder's row and the next, 14 to 16 Jul, FO. The top bar's Undo. DELETE Cinder. Back on the Leave War read the Redo arrow (rest on it; on a phone tap it) and press it if lit.
- **World 2:** the same grant. Drag the same six cells, **Delete** (it names the awards first), confirm. DELETE Cinder. Add one small change after: an award for Piston. Then press Undo again and again until it is grey, writing down each sentence and reading the six cells after each press. Then Redo until it is grey.
- **World 3:** GRANT Cinder's row and the next on **14 Jul only**; delete those two awards by a drag; DELETE Cinder; press Undo until grey.
- **EXPECTED:** 1: a new change ends Redo there: "Nothing to redo." (D4590); no award. 2: Piston's goes first; no award of Cinder's on 15 or 16 ever returns; the removed grant is passed over whole, the neighbour's with it (as designed, D4491); the arrow does not repeat one sentence for ever.
- **DISPROVED BY:** any award of Cinder's on 15 or 16 Jul, on screen or only after the reload; a step undone without a word that is not the one named.
- **RECORD:** every sentence. World 3: whether 14 Jul comes back (it is a day Cinder may have: either is no fault; say which).
- **DECIDES:** the six cells after the last Undo and after the reload.
- **After a reload:** none on 15 or 16 Jul.

**C23. The day of the delete was itself worked** · Saber · D
*Sources: S24 · Fault: 3 · Place: cloud w2a · Fills in §3: C1, C4 · Lessons: 1, 29, 48*
- **Setup:** clock Sat 18 Jul 2026, 10:00. HOLIDAY-IN Fri 17 Jul. Fri 17 board: Cinder on the empty AIRCREW ADMIN row (1100 to 1200). Sat 18 board: a Ground item 0900 to 1300 with Cinder and Piston. SIGN and PUBLISH both. Read the war: HO on both days.
- **Presses:**
  1. DELETE Cinder.
  2. Read Cinder's 17 and 18 Jul on the war; Sat's heading and count; the issued face and the working copy of Sat; Fri's heading.
  3. Press Cinder's 18 Jul.
  4. GRANT Cinder's row 17 to 18 Jul, FO.
  5. If Sat waits, SIGN and Publish AL1. Read the war, Piston too.
- **EXPECTED:** Friday's HO stays, Friday never reads pending for the delete, Cinder's puck stays on it (D297, D299). 4: the FO lands on 17 Jul alone, the note names 18 Jul (D4491). Piston's HO never moves.
- **DISPROVED BY:** Friday's OIL lost; a hand award on 18 Jul.
- **RECORD:** 2: Cinder's own credit on 18 Jul before and after AL1, and Sat's count; 3: what opens.
- **DECIDES:** Cinder's row after steps 2 and 4.
- **After a reload:** the same.

**C24. A correction, the figures left behind, and the name given to someone new** · Saber · D
*Sources: 15 (and the first list's "alike names") · Fault: 3 · Place: cloud w2a · Fills in §3: C5, C7 · Lessons: 33, 43, 68, 69*
- **Setup:** GRANT Cinder FO on 14 Jul. OIL tracker, Cinder: a minus of 0.5 on 15 Jul, reason "Counted twice". Write down Cinder's OIL on the grid's row, the tracker, Balances.
- **Presses:**
  1. DELETE Cinder. Read Cinder's 14 and 15 Jul on the war; Balances, Cinder's line if there is one: press its OIL figure.
  2. All changes → Everything: read the lines for the two entries and the delete.
  3. Admin → Users → + Add a person: a new **Cinder**, WSO, CAT B. Leave War: find both rows. Read the new one's OIL.
  4. GRANT both Cinders 14 to 16 Jul in one rectangle, or in two if they are far apart, HO. Read the note.
- **EXPECTED:** 1: 14 Jul's FO stays (D299); the correction is not erased (as designed: a delete leaves corrections alone). 3: the new person starts with nothing of the old one's (D299: the balance goes, the name is free). 4: the new Cinder gets every day, the old one 14 Jul alone.
- **DISPROVED BY:** the correction gone; the new person holding the old one's OIL; the grant landing on the wrong Cinder.
- **RECORD:** 1: where Balances' OIL figure takes you for a deleted person, and whether that page then shows them. 4: the note's words: can you tell which Cinder it means?
- **DECIDES:** Balances and where its press lands; both rows after step 4, with the note.
- **After a reload:** the same.

**C25. The same on 149, and the master admin with 149 picked** · Kestrel, Osprey, Saber · D; phone at 402 for step 3
*Sources: S16 (first half), 01, 26 (149's half) · Fault: 3 and 1 · Place: cloud w2b · Fills in §3: C1, C6, C7, A9 · Lessons: 25, 69*
- **Setup:** Kestrel, 149's Leave War (if 149 has no leave period for July, make one and RECORD it).
- **Presses:**
  1. Osprey signs in first: 149's Leave War, MY LEAVE, his own row: read them. Sign out.
  2. Kestrel: GRANT Osprey's row, 14 to 15 Jul, FO. DELETE Osprey. Read 14 and 15 Jul.
  3. GRANT Osprey's row and the next, 14 to 16 Jul, HO. Read the note and the six cells. Its Undo; then Redo.
  4. Saber signs in, PICK 142: read 142's Leave War on those days. PICK 149: GRANT Osprey's row alone, 15 to 16 Jul; then Osprey's row and the next, 14 to 16 Jul, FO.
  5. Osprey tries to sign in.
- **EXPECTED:** 2: the FO on 14 stays, 15 goes (D299). 3: HO on 14 for Osprey, three for the other; "OIL granted, except to Osprey on 15–16 Jul. Osprey was deleted from 15 Jul." (D4491). 4: 142 unchanged; Saber is refused and left out exactly as Kestrel was. 5: he cannot sign in.
- **DISPROVED BY:** a change on 142; Saber able to give what Kestrel could not; Osprey's 14 Jul lost.
- **DECIDES:** the six cells and the note in step 3; the refused window in step 4.
- **After a reload:** the same on both squadrons.

**C26. A holiday stays with its squadron, and the last button pressed after a switch** · Kestrel, then Saber · D
*Sources: S16 (second half); the last-press half added by the sizing step (lessons 58, 61, 62, 66) · Fault: 1, with 2 and 3 · Place: cloud w2b · Fills in §3: A1, A10, C1, C8 · Lessons: 56, 58, 61, 62, 66, 69*
- **Setup:** Kestrel: CROWD DAY Wed 29 Jul on 149, SIGN, PUBLISH. Saber: the same on 142.
- **Presses:**
  1. Saber, PICK 142: HOLIDAY-IN 29 Jul. Read 142's day. PICK 149: its day, its Holidays list, its Leave War's Event row.
  2. PICK 142. Holidays, + Add, PH, 30 Jul picked, a name typed, **no Save**. PICK 149. Answer any question so the form stays if it can; if it still stands, press Save. Then read the lists of both squadrons.
  3. PICK 142, Leave War: press the PH of 29 Jul, **Move**, and stop there. PICK 149, press a date on its grid. PICK 142: where is the PH?
  4. PICK 142: drag two people over 14 to 16 Jul, Grant OIL, reason and "given by" typed, no Give. Change VIEW to another period; if the window still stands press Give. Open it again, PICK 149 by the mouse and, another time, by the keys (Tab and Enter); press Give if it stands.
  5. PICK 142, board of Sat 18 Jul with PAIR on it, OIL Earn on. Move the board to Sunday, then PICK 149; tap a puck there. Go back to 142's Saturday.
  6. Kestrel signs in: HOLIDAY-IN 29 Jul on 149. Read 149's day; Saber then reads 142's.
- **EXPECTED:** 1: 142's day 1 pending, 149's 0, no holiday there (D2195). 2 to 5: nothing is saved on a squadron, day or period other than the one it was started on; typed words are asked about, never dropped in silence. 6: 149's day 1 pending; 142's own unmoved by it.
- **DISPROVED BY:** a holiday, an award or an OIL switch landing on the other squadron, period or day.
- **RECORD:** every question and what its answers did.
- **DECIDES:** both headings in step 1; both Event rows after step 3; both wars after step 4.
- **After a reload:** both squadrons read again.

**C27. Withdrawn, loaded back, and another plan** · Saber · D; phone at 402 for step 1
*Sources: S19, 22 (second half) · Fault: 1 · Place: cloud w2b · Fills in §3: A1, A4, A7, A9 · Lessons: 1, 42, 53*
- **Setup:** CROWD DAY Wed 29 Jul, SIGN, PUBLISH (ORIG). HOLIDAY-IN 29 Jul, SIGN, Publish AL1. Read the war: HO.
- **Presses:**
  1. **Unpublish** AL1, reading what it warns first. Read the heading, the count, the button's words, the war.
  2. Open the version list, look at ORIG, **Load onto working copy**. Read the count and what the note says.
  3. SIGN, publish what is offered. Read the war.
  4. Live working copy ▾ → + Alt Plan; on the new plan take ALL AVAIL off and put Piston on; read the plans' list and the count; switch back to the first plan.
  5. Delete the holiday. Unpublish again. Read the heading and the war.
- **EXPECTED:** 1: the war follows ORIG again, so the HOs go (D142); 1 pending, because the holiday still stands and ORIG went out without it (D2, D45). 2: loading ORIG does not clear what the holiday still causes. 3: HO again. 5: the war shows no HO, and nothing waits if the day is back as ORIG went out (D103).
- **DISPROVED BY:** HO kept with 0 pending; HO gone with 0 pending while the holiday stands.
- **RECORD:** the warning and the note, whole; the version names offered; 4: each count.
- **DECIDES:** the heading and the war after steps 1 and 5.
- **After a reload:** the same.

**C28. Words typed in the same window, and what is saved** · Saber · D; phone at 402 for steps 1 to 3
*Sources: S10 · Fault: 3 · Place: cloud w2b · Fills in §3: C1, C6 · Lessons: 43, 57, 63, 67*
- **Setup:** Leave War: LL for the person beside Cinder on 14 and 15 Jul, with Auto-approve off if you can so it waits. DELETE Cinder.
- **Presses:**
  1. Drag that person's row and Cinder's, 14 to 16 Jul. If the window offers a Remarks box, type "Back Friday" there. Grant OIL, reason, given by, **Give FO**.
  2. The note's Undo. Read the OIL and the remark. The top bar's Undo. Read both.
  3. The same drag over that person's two days alone: type a remark, then Give FO.
  4. The same grant again exactly as before: a second press of the same thing on a fresh drag.
  5. Press an award of the grant: read its amount, giver, reason, day.
- **EXPECTED:** 1: the OIL as D4491 says, the remark saved. 2: the note's Undo takes the OIL only, the remark stays; the next Undo takes the remark. 4: a second FO beside the first (D82). 5: amount, giver, reason and day as typed (D400).
- **DISPROVED BY:** the remark lost, or the OIL left standing after its Undo; a giver or reason missing.
- **RECORD:** where the window offers no Remarks box with several people picked, say so and use step 3.
- **DECIDES:** the day opened after step 1 and after each Undo.
- **After a reload:** the same words, amounts and giver.

**C29. One world, every figure, before and after, admin and member** · Saber, Ranger · D; phone at 402 for Ranger's part
*Sources: S26, 26 · Fault: 1, 2 and 3 · Place: cloud w2b · Fills in §3: A3, A9, C7 · Lessons: 1, 43, 46, 69*
- **Setup:** one world. Write down Ranger's OIL in four places: the grid's own row, MY LEAVE, the OIL tracker, Balances.
- **Presses:**
  1. Saber: PAIR on Sat 18 Jul with **Ranger** in the front seats in place of Blade; CX the SPARE; SIGN, PUBLISH.
  2. CROWD DAY Wed 29 Jul (check Ranger is behind it), SIGN, PUBLISH; HOLIDAY-IN 29 Jul; leave it waiting.
  3. DELETE the person in the row next to Ranger's (**N**; not Saber or Hunter). GRANT Ranger's row and N's, 14 to 16 Jul, HO.
  4. Read the four places as Saber. Sign out; Ranger signs in: read the four places, his window's lines, 18 Jul's puck, the bell, All changes if he has it.
  5. Saber: SIGN, Publish AL1 on 29 Jul. Read the four places again; reload; again as Ranger.
- **EXPECTED:** each step adds what it should and no more: 0.5 for the shift, 1.5 for the grant, 0.5 for the holiday only after AL1 (D2, D82). What the app credited and what was given by hand stand apart (D400). The four places agree, as Saber, as Ranger, and after a reload. Ranger can read his awards and change none.
- **DISPROVED BY:** two places with different figures; the waiting holiday already counted; an award of N's on 15 or 16 Jul.
- **RECORD:** the four figures at each step, in one small table.
- **DECIDES:** the four places after step 5.

**P. The plain-user round** · Hunter, then Ranger · D, about fifteen minutes; then the same three jobs, shorter, on the phone · **done first, without the click guide, as a new person would**
*Sources: S §3, 01–26 §3 (both lists' plain-user rounds, joined) · Fault: all · Place: cloud w1c, first · Fills in §3: A1, A2, B1, C1 (seen again, not relied on) · Lessons: 12, 19, 23b, 27, 59*
- **For P alone, use nothing from "Controls, by name" but the sign-in and the page names, and no short form below it.** Look at the screen and find each thing. Your script may then name what you found.
- **The three jobs:**
  1. *The weekend's schedule.* Sat 18 Jul: an SC shift with one person on MAIN and SPARE, a duty desk, a ground item with ALL AVAIL. Look at who earns OIL and change one. Publish Saturday and Sunday.
  2. *OIL by hand.* Give one person a day off in lieu for a day last week, with a reason. Give three people a half day at once. Put one of them right afterwards.
  3. *A holiday.* Make a published working day next fortnight a public holiday, and follow what the app asks until nothing waits.
- **On the way press every control that opens or closes something,** and close it each way it offers (its Close, ✕, Escape, a press outside, Back): the crew list, the ALL AVAIL count, Templates, the ⋯ menus, the plans menu, OIL Earn, the clock, the i window, the issues list, the bell; on the war the month strip, a day, ⚙, Legend, Manning, Balances, Approvals, the OIL tracker, MY LEAVE. Is the window gone, and the page under it as you left it?
- **Then look at every place that should show the result:** the war's grid, the OIL tracker, Balances, MY LEAVE, the bell, All changes on both of its views, View-only Sched. Ranger signs in and looks at the same; reload; look again.
- **EXPECTED:** nothing lost, nothing that does nothing, no two places that disagree; each published day has its OIL (D2) and each hand-given award its reason and giver.
- **RECORD:** every place that was hard to find and where it was; every control that did nothing; every sentence you did not understand at first reading.
- **DECIDES:** one picture of Saturday whole with OIL Earn on; the war's July after all three.
