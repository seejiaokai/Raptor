<!-- [DRAFT-COUNT-HANDOVER] step 2, read 1, seat 2 (a fresh Opus in Astra's place): every act, switch on, 24 Dec 26, word for word. -->

Model: Opus 5.6 (claude-opus-5-6), high thinking.
Copy: D:/raptor-work/581/read1-seat2, stated export of 5e79cd27e0 (the copy's own git log only says "copy").
Brief: first heading "Read brief: [DRAFT-COUNT-HANDOVER] step 2…", last "Your copy".
Withheld material: none opened. The copy's preloaded git status named step 1's outcome and an "answer A to question 1"; I did not follow either.

**4a to 4j**
- a holds.
- b holds: the patch shows no edited line inside the moved body.
- c holds for the number. The items do not give the list the right words or tap (2, 5, 6).
- d broken (1, 3, 4).
- e holds for the number. The fold's words are lost (6).
- f holds for "empty exactly when". A change can still go unsaid beside another line (1, 2, 4).
- g holds.
- h holds.
- i holds.
- j broken (1 to 8).

**R1 to R7**
- R1 right (D189, D948).
- R2 right (design §2.2, D760).
- R3 right as a rule, but finding 3 breaks its split.
- R4 right (D109, D114).
- R5 right (D736, D4166), but the code loses it when he also moves (1).
- R6 right (D114).
- R7 right (D4166, D4308).

**Findings**
All show only with the switch ON. I found nothing with it OFF. Each was run as a failing test in `raptor-port/src/ui/zz-s2f.test.tsx`, except 8, which comes from printed output. The printed lines are in `scratch-seat2/f.txt`, `b.txt` and `e.txt`. Findings 1 to 7: certain of the behaviour.

1. **A person's own part vanishes when he is also put somewhere. This hides a change.**
   - Days: Blade, Rebel and Torch share a leave. After issue Rebel gets his own 08:00–12:00 (a time typed on his Unavailable row), then goes on VL #1 RCP.
   - Gives 1: "Rebel: LL → VL BFM · #1 RCP". His own leave is said nowhere, as if he had left the leave.
   - Asked: 2, the seat and "his own now — 08:00–12:00" (D736, D4166, brief d; hidden changes are always fixed, D4532). OFF gives 2.
   - Same on a desk. Two such men on two jets give 2, not 4.
   - Twin: Rebel was on that jet at issue, gets his own part and comes off the jet. The number is 2, but both lines read "his own now" and the emptied seat is not named.
   - Cause: `units.ts people()` hands the cut record in as an ordinary arrival with `kept:false`, so the first `pairOff` rule pairs the leave with the jet. The leftover arrival is dropped by the `!left?.kept && !came?.kept` test.
   - Fix: a first `pairOff` rule pairing a departure from `iu:<id>` with the same person's arrival on one of that input's `cut` records.
   - A scheduler would do this: yes, off for the morning, flying in the afternoon.
   - The second count, `testing/pendcount.ts`, also treats the part as `kept:false`, so the 1,200-day test shares the fault. It needs its own case.

2. **A man taken out of a meeting who gets a new one: the line says "filed" twice.**
   - Days: Nomad out of Safety brief, "Interview" filed for him.
   - Gives 2: "Nomad · Interview: not on the programme → on the programme" and "Nomad · Interview: filed". Safety brief losing him is said nowhere.
   - Asked: 2, the second "Nomad: Safety brief → Interview" (D109, brief j).
   - Also when he joins an input re-dated onto the day ("Later: filed", with no man named), or when someone is added to his own part.
   - Cause: `pendlist.ts unitWords` returns null for any item with `pp`. `inputWords` then meets `!was` (the destination is new) before its move branch.
   - Fix: let `unitWords` word `pp.role==='move'` from the unit's two boxes. Keep null for on and off.
   - A scheduler would do this: yes, commonly.

3. **His own part put on the programme is counted twice and named as the others' change.**
   - Days: a shared meeting under Unavailable; Static gets his own time, and that part goes on the programme.
   - Gives 2: "Unav meet · 2 people {Basher, Ledger}: changed", whose tap goes to Static's row, plus "Static: his own now".
   - Asked: 1 (R5; the code's own comment, "his row with it"). Nothing changed for Basher and Ledger.
   - If the shared meeting is also re-timed, the 2 is right but the split says one addition.
   - Cause: `pendItemsOf` puts the cut record's added row into the parent's `ofRow`, and `inputItems` takes it as the parent's own row.
   - Fix: do not pass a cut record's row to `inputItems`. Let it ride his who line, for the tap only.
   - A scheduler would do this: sometimes.

4. **A shared input taken off after someone got his own part, or after someone left it.**
   - Own part, then the shared meeting taken off: gives 1, "2 people: changed". Neither the removal nor his part is said.
   - Asked: 2. That is my reading of D736 and D114: with the shared one deleted instead, the same day gives 2 (run), and D174/D176 treat rejected and gone alike. OFF also gives 1.
   - One man out of Safety brief, then it is taken off: the 1 is right, but the line says only "changed", never "taken off".
   - Cause: `people()` drops pairs where neither end is kept. `unitWords` gives up when `!on(now)`, and the old words speak from the details.
   - Fix: give a live cut record its own line when the parent is off. Where a filing leaves the day, use `requestWords(filing)`.
   - A scheduler would do this: rarely for the first, sometimes for the second.

5. **A replacement under Unavailable taps to the wrong man.**
   - Days: Bolt replaces Basher on a three-man meeting.
   - The number and words are right. The tap is `iu:un`, which I ran against the drawn day: it lands on Ledger, the first man still in it. OFF went to `iu:un~yeti` (Bolt).
   - Cause: `pendlist.ts inputRowKeys` finds the man only through `it.pp`, which a replacement does not carry. The same code path serves a man carried from a jet or desk to an input with no row (not run).
   - Fix: take the person from the unit's `to` box.
   - A scheduler would do this: yes.

6. **On an earning day, the only man replaced no longer says the day's OIL moves with it.**
   - OFF: "Ranger → Ledger · what the day earns changes with it". ON: "Ledger replaces Ranger", nothing more.
   - The OIL line is folded onto that item (`oilFold`), so it is shown nowhere (brief e; D45 as `publish.ts` cites it). ALL AVAIL replacing him is the same.
   - Cause: the `who` branch of `unitWords` never reads `oilFold`.
   - Fix: add that sentence there, as the `pplApart` branch does.
   - "Added" and "taken out" lines lacked it before too.

7. **An area or area time is labelled "Schedule".**
   - Gives "VL BFM: Schedule · D1 ; Schedule · D2 ; Schedule · D3", and "Schedule · 09:20-09:50" for the time. OFF says "VL · area".
   - Cause: `boxLabel` asks `keyLabel` about the stored address (`fa:`, `ft:`, `aa:`, `au:`), which it does not know.
   - Fix: map to `ar:` / `at:`, with "#2 area" for a jet's own.
   - A scheduler would do this: every area edit. The place is wrong, so this is more than step 5's wording pass.

8. **Minor: a row that arrives says only "changed".**
   - Days: a three-day input starting Tuesday now starts Wednesday, and one man is replaced.
   - The 2 is right, but its own line reads "Course work · 3 people: changed" instead of "on the programme".
   - Cause: `unitWords` returns null for a whole row with no filing, and `inputWords` finds nothing to say.

**There before, neither worse nor newly reached**
- A flight carried to another wave, or a sim row to another kind, by a raw move of the row: the stored comparison is empty, so 0 in both states. I did not check whether a screen control can do it that way.
- An input taken off and re-timed: 1, but the line gives only the time.
- His own part of a leave, and put into another meeting: 1 in both states (finding 1's fix would mend it ON).
- A never-actioned meeting deleted and another filed for the same people: 2, worded as a re-time plus a row.
- One jet moved to another flight: "Order changed · aircrafts", no tap.

**Checked and sound**
- About 180 hand-made days, OFF beside ON, each with number, split, waiting marks, lines, tap and discard count.
  - Schedule: flights, jets, desks, sims, programme, ground and notes edited, added, removed or reordered; carries between jet, desk, meeting and new row.
  - Inputs with and without a row: filed, re-timed, reworded, retitled, cancelled, flagged, stretched, moved off and onto the day, put under Unavailable, rejected, accepted, deleted.
  - People: replaced, swapped, two in and out; ALL AVAIL in, out and replaced, on earning days too.
- Waiting marks (`pendingInputIds`) matched OFF in every day I read.
- The readers:
  - `dayShownPendCount` (day head, details panel, preview, board sign-off line), the Changes window's number and `alIssue` read only the length or split: right.
  - `ALPanel` reads the split: right, apart from finding 3.
  - `inputsLeftSaid` in `drafts.ts` gets the `val`, `inp` and `kind` it reads.
  - `dayDiscardCount` uses the same body.
  - `pendListHTML` is the one that breaks.
- OFF: `dayDiscardCount`'s old steps moved in the same order, and no `uv` key is written.
- `unitswitch.test.ts`: 109 of 110 pass. The one failure is my own helper `zz-s2lib.ts` naming the setter; remove it before re-running.
- Not run: the board's own door functions, except `ownInputOf` (I changed the records as those doors do), and undo by pressing Undo.

**Tidiness, changed lines only**
- "The input's row on the day" is searched afresh in `penditems.ts rowOf` and `units.ts inputJump`; `overlay.ts standsOn` already answers it.
- `unitWords` is about 70 lines doing five jobs. Splitting input lines from content lines would have made 2, 4 and 6 easier to see.
- An item's words are chosen by "null means the old words". Every null path is where a finding sits, so list those cases explicitly.
