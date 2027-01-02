First sentence: "You design the scenarios for a walk of the running app." Last sentence: "Quote the first and the last sentence of this brief in your reply, so that it is known you had all of it." Read at f17f7047; nothing was run, so every fault below comes from reading the code.

Shorthand: **Out** = the changes window's "To go out". **All** = its "All changes". **Issue** = sign four names, publish. **→Hunter** = sign out, sign in as Hunter. **P / D** = phone / desktop. "names" = who the line says did it.

## 1. The promise swept
**Marks** (Board only)
- Red box: jet, programme, duty, sim, ground. S5–S8
- Information only: programme, ground. S6, S9
- An input's own row, on Ground, or on the Common Programme when it is for ALL AVAIL. S9
- Standby line's red box. S8

**Movers**
- Board row grips: note S1; programme S10; duty, sim, jet, flying line S13; ground S12; in-time S2.
- Wave grip, on the Board and on Edit Schedule's week. S13
- Section Auto sort S2, S14; Sort all S2, S3, S14.
- "Duties" blocks move only by Sort all. S14
- Section panel drag: display only, must write no line. S13
- ▲▼ arrows are no longer drawn (`board-html.ts sbNudge` returns nothing). No scenario; the contract still names them.
- "+ Wave" sliding into the house order: only "Wave added". Test.

**Stores**: C pop-up, chip press, bombs box, on both pages. S18, S19

**Brief setting**: Logic. S20, S21

**A person's part**: Inputs delete, Reject, dates, the Leave War, a member's own delete. S15–S17

**Notes**: add, type, drag, delete, Undo, Redo, template, plan, load, reload, other week. S1, S22–S24

**Readers**
- N pending, the four names, Out: throughout
- All by Item and by Who: S7
- Dots and bubble: S7, S8, S22; phone hint: S25; tap: S6, S7
- View-only and a member: S26
- Undo's own line and "Affects schedule": S11
- Amendment colours: S18
- CSV and print: S20

**Orders of action**: AL1 and Unpublish S27; plan switch S24, S28; load S23; row deleted S6; row added since S10.

## 2. Scenarios
Unless said, use Monday on the Scheduler Board, issued by Saber.

**1. Notes reordered (P, D).** Three notes typed; issue. →Hunter; drag note 3 to the top; open Out, then All.
- EXPECTED: All, under "The day": "Day notes · order changed", Hunter. Out's "order changed" line names Hunter (RECORD: the host's reading; D4585 for orders).
- WRONG: Out says "earlier". **I expect this; F1.** Other side, RECORD: an Inputs calendar note's order alone writes no line (D4203).

**2. In-time lines sorted (D).** A wave with two in-times, later one first; issue. →Hunter; the wave's Auto sort. Reset, repeat with Sort all.
- EXPECTED: All: "‹wave› · Auto sorted" (D4078). Out's in-time "order changed" names Hunter (D4585).
- WRONG: "earlier". **I expect this; F2.** Control: the same by drag names Hunter.

**3. Sort all with nothing to see (D).** Draft day, all in order. Ground "+ Item", start 07:00: it draws at the top. Sort all, confirm.
- RECORD the note and All. Ground's own Auto sort writes nothing here. **I expect "Every section on Mon sorted"; F3.**
- Repeat issued, after publishing the added row: nothing pending, names stand (D98, D103).

**4. Sort after an in-time drag (D).** Issue. Saber drags an in-time line; →Hunter sorts that wave.
- EXPECTED: if an order still waits, Hunter; if back to issued, nothing (D98, D4585).
- WRONG: Saber, or blank.

**5. Name and red box, two hands (D).** Saber renames SODB; →Hunter presses its ■; →Saber presses ■ again. Repeat with the hands' order reversed.
- EXPECTED: one waiting line; names Hunter, then Saber for the name alone. All: "Programme · SODB…", "red box off → on", then "on → off" (D4135, D4585).
- WRONG: one press gives two lines or none.

**6. Mark, then the row goes (P, D).** Hunter red-boxes a ground row and makes it information only; →Saber deletes the row; Undo; Redo.
- EXPECTED: Out names Saber for the removal; on Undo, Hunter for the marks. The gone row's mark lines keep its old name.
- RECORD what a press on them does. WRONG: they land on another row.

**7. Two lines both called VL BFM (P, D).** Red-box jet #2 of the second. All by Item, press the line; then by Who.
- EXPECTED: "Flying · VL BFM", "#2 red box", off → on; the press reaches that jet; its remarks box wears the dot; bubble headed "VL BFM · #2", saying "red box off → on" (D4572, contract).
- WRONG: the first VL BFM, or "The day".

**8. Jets swapped and renamed after a mark (D).** From S7 drag jet #2 above #1; change the callsign. Repeat the mark on an SC line.
- EXPECTED: dot and press stay with the marked jet.
- RECORD the number and callsign in the window against the bubble's heading: the first is live, the second as written.

**9. An input's own row (P, D).** File a Meeting for Ranger and one for ALL AVAIL, both on the programme. Press ■ then ⓘ on each.
- EXPECTED: exactly one line a press, under the input, never a second "Ground · …" line (contract). One Undo takes one press.
- WRONG: two lines or none.

**10. Pair by pair (P, D).** Issue. Saber drags programme row 2 above row 1. →Hunter adds a row and drags it to the top.
- EXPECTED: "Order changed" names Saber; the added row, Hunter (D4585).
- Then Hunter swaps two other issued rows: Hunter; his Undo: Saber.

**11. Put back three ways (P, D).** Hunter red-boxes a duty and drags a duty row. (a) Undo twice, Redo twice, reload. (b) →Saber puts both back by hand.
- EXPECTED: (a) one step a press, Out follows, a reload changes nothing; (b) nothing pending, the names return (D98, D103), four lines remain in All, two each.
- WRONG: an Undo needing two presses, or a line lost on reload.

**12. Ground: hand against clock (P, D).** Issue; two rows at 08:00 and 09:00. (a) Saber retypes 08:00 to 10:00. (b) Put back; Hunter drags the 09:00 above. (c) →Saber: Auto sort.
- EXPECTED: (a) the rows swap, only the time waits, no order line (D4165); (b) "Ground · order changed", Hunter; (c) "Ground · Auto sorted", nothing waits.

**13. Every grip once (P by finger, D by mouse).** Drag a duty, sim, jet, flying line and wave on the Board; a wave on Edit Schedule's week; then a section panel.
- EXPECTED: one line each: "Duty block · …", "Sim · …", "VL BFM", the wave's name, "Flying waves", then "· order changed"; none for the panel. A row dropped where it was, or let go by Escape: none.

**14. Sort all, two hands (D).** Muddle duty rows, blocks, sims, programme and one wave; issue. Saber drags one sim row; →Hunter: Sort all.
- EXPECTED: one line, "Every section on Mon sorted"; each "Order changed" names whoever last turned those pairs. One Undo restores the whole sort and Saber's name.

**15. Hex's part: delete, Reject, move (D; delete on P).** Shared overseas duty for Ranger, Hex and two more on Wednesday; issue. On Hex's row under Unavailable type a new remark. Then →Hunter: (a) deletes it on Inputs; (b) Rejects it; (c) moves its dates to Friday.
- EXPECTED: first Saber; then Hunter each time (D99, D4585). Hunter's Undo: Saber; Redo: Hunter.

**16. Part gone, then more hands (D).** After 15(b), →Saber deletes the rejected part.
- EXPECTED: still Hunter.
- Then Saber adds Hex to the shared duty again: RECORD the count. Takes him out in the input's window: Saber.

**17. The same on the Leave War, and by its owner (D).** (a) Shared LL Monday to Friday; issue Thursday. Sick leave for Hex on Wednesday cuts him out; →Hunter deletes Hex's Thursday piece on the Leave War. EXPECTED: Hunter. (b) Cut Ranger out instead; →Ranger deletes his own part. EXPECTED: Ranger. (c) RECORD, the host's reading: a posting out set to delete removes the part: no name; its other side is 15.

**18. Stores there and back (P by finger, D).** Issue with a bare jet, sign four for the next amendment. C: tick 2 TKS; read Out; untick by the chip. Again with bombs typed and cleared.
- EXPECTED: "1 pending", "2 TKS"; then nothing waits, the names return, no amendment colour or short mark on the jet (D98, D103, D3015).

**19. Two stores, other order, two hands (D).** Issue with A then B ticked; untick both; →Hunter ticks B then A.
- EXPECTED: nothing pending. Then move a store up the squadron's Stores list: names stand.
- RECORD: Saber ticks A, Hunter ticks and unticks B: who is named.

**20. Brief setting, printed and not (P, D).** Four issued days: a blank B with take-off; blank B without; typed B; SC line only. Logic: 140 → 90; look at each; put back.
- EXPECTED: only the first waits, count 1, names down; its issued face, CSV and print keep the old brief (D186, D4205, D103). Put back: all clear, names back.

**21. Only the working copy prints one (D).** Issue with an empty line. Type take-off and landing; sign four; change the setting; put it back; reload.
- RECORD (host's reading): the count does not move, the names fall, then return. Other side: every B typed, the names stand.

**22. A note's story (P, D).** Alpha (Saber), Bravo (Hunter), Charlie (Saber); History on. Delete Alpha, Undo, Redo, Undo; drag Charlie to the top, Undo; reload after each.
- EXPECTED: each bubble keeps its own hand and words. A deleted note's lines are listed, not pressable, no dot (contract).
- Go to next week and back: same.

**23. Older version loaded (D).** Issue the three notes; →Hunter deletes Bravo, retypes Alpha, red-boxes SODB; load the Original onto the working copy.
- EXPECTED: nothing pending (D98); Bravo's dot and bubble back under Bravo.
- RECORD whether the bubble's last words still match the box.

**24. Notes by plan and template, draft day (P, D).** + Alt Plan; on Plan B delete Alpha and retype Bravo; switch to A; back to B; then apply a day template; Undo.
- EXPECTED: no note ever wears another's lines; template notes have no dot; Undo restores the dots.
- RECORD: Plan A's Bravo also tells the line written on Plan B.

**25. The phone's hint (P).** Draft day whose only change is one note typed. History on; delete the note.
- EXPECTED: "Tap a gold dot…" only while some dot stands. With History on, dragging a grip moves the row and raises no bubble; a tap raises it.

**26. A member (P, D).** After S6 and S10, →Ranger, View-only Sched, issued day. Press the clock; press a mark's line; open Out from the working draft.
- EXPECTED: same lines and names; the issued face unchanged; the press shows "Showing the working draft — the change is on it" and lands; no ■, ⓘ, grip or Auto sort.

**27. AL1, then Unpublish (D).** Saber's red box goes out as AL1. Hunter clears it.
- EXPECTED: "1 pending", Hunter.
- Hunter puts it back: 0. →Saber unpublishes AL1.
- EXPECTED: the box waits against the Original, named Hunter: the newest hand, by S5's rule. An order in the same AL is named by its own turner. Publish again: 0.

**28. Plans on an issued day (D).** Hunter red-boxes SODB; →Saber: + Alt Plan, clears it on B, drags two programme rows, switches to A.
- EXPECTED: the order no longer waits; the box waits, named Saber, who brought it back by switching. Without the clearing: Hunter.
- WRONG: "earlier" after this single switch. RECORD the name after switching away and back again.

NOT TODAY others-change: a second hand's mark landing while the first's Undo list stands. NOT TODAY second-device: the same day marked in two browsers.

## 3. Better held by a test
- All seven marks on and off (held, `marklines.test.tsx`).
- A blank name: "Duty block · label · order changed", "Wave · …".
- Sort of two waves' in-times, each named; note order through Undo, Redo and reload (F1, F2).
- Two in-time lines with the same words.
- "+ Wave" with a house order set: one line only.
- A part split twice, then one piece handed to someone else.
- A store taken off the squadron's list while a jet carries it.

## 4. Checked and nothing found
- Every ■ and ⓘ door calls the mark writer once, before the save; both input branches return earlier.
- Each mark's place in its stored box matches how Out reads it, all five row kinds.
- List addresses match between history and count for wave, line, jet, duty, block, sim, programme, ground.
- A mark or order line is stamped "Affects schedule".
- Reject by button and by removing the ground row store the same thing.
- A hand-over of someone's part is read as their leaving it.
- The brief test is one function for the count, checks and week.

## 5. Faults seen in the code
**F1. A new order of the day's notes names nobody in Out.** `ui/pendlist.ts listEdit`: the note unit is addressed `dn:<day>`, not `mov:`, so it falls to `if (!/^(it|tr):/.test(k)) return null` and the list says "earlier". The history does hold it, as `order:note`. Meet it: S1.
Fix: let `rowOrderEdit` take its address, and in `listEdit`, before that line, when `u.item === 'dn:' + h.di`, call it with `order:note` and the notes' `rid`s from `h.issued[h.di]` and `DAYS[h.di]` in place of their words.

**F2. In-time lines put in order by Auto sort or Sort all name nobody.** Same function, `u.aspect === 'order'` branch: it reads only a drag's own line; the sort's evidence, `order:intimes.<wave rid>`, is stored in `h.turns` and never read. After one plan switch it can even name the switcher. Backlog [DRAFT-COUNT-PREEXISTING] (19) notes the "earlier". Meet it: S2.
Fix: also take the last turn of that address, keeping its raw list, since a Map drops equal lines; where its result equals today's list, return the newer of it and the drag's line.

**F3. Sort all writes a line and a note when nothing moved on screen.** `ui/board.ts sortAllCommit`: `if (any) { logOrders(…)`: `any` is true when only Ground's stored order or its by-hand flag changed; the section's own Auto sort guards this. Meet it: S3.
Fix: compare `ordersOf(di)` with `was`; with none changed, still save, write no line and say "Already in order".

**F4.** `docs/ui-contracts.md` and the backlog say rows move "by the arrows"; none is drawn.

FIND 1 | TODAY | Saber, then Hunter ; Scheduler Board, a published day with three notes ; Hunter drags note 3 to the top, presses "N pending" | D4585: breaks it
FIND 2 | TODAY | Saber, then Hunter ; Scheduler Board, a published day, a wave with two in-times out of time order ; Hunter presses that wave's Auto sort, presses "N pending" | D4585: breaks it
FIND 3 | TODAY | Saber ; Scheduler Board, a day already in order ; Ground "+ Item", types start 07:00, Sort all, confirms, opens History
FIND 4 | NOT THE APP | raptor-port/docs/ui-contracts.md §The one changes window, and OUTSTANDING.md [DRAFT-COUNT-PREEXISTING]
HIS TO DECIDE: whether Sort all should leave a history line when nothing on screen moved