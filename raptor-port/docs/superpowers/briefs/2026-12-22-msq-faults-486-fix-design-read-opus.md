# Challenge of the first read's fix design (chat 507). Fresh Opus reader, blind

I read only. No test, browser or write was run, and nothing in `D:/raptor-work/507/reads/` was opened. "Read" means I followed the code. "Reasoned" means I worked it out from code and rulings. No sequence below has been executed.

## Verdict per part

| Part | Verdict |
|---|---|
| A. Who may answer | **Change this.** The cause and the place (`inputWhoProblem`) are right. The definition of "the squadron a day belongs to" is wrong, and it needs his answer first. |
| B. Whom the save leaves | **Change this.** Step 6 breaks a member's own take-out and misses two doors. A simpler rule removes it. |
| C. First day of a filing | Sound. |
| D. The bell, every open day | Sound alone. With A it lights a question whose save is refused (finding 3). |
| E. One line a holiday | **Wrong in three sequences** (finding 5). A simpler rule cures all three. |
| F. Small ones | Row 22 is sound: `place` runs again on every paint, so it re-places itself on return. I found nothing against the others but did not trace each one. |
| G. Not fixed | Rows 2 and 17 should not be left out. Rows 13/14: the reason covers only half. Row 10: agreed. Row 11: not judged. |

## Findings, ranked

### 1. HIGH, part A: the first squadron to enter a shared holiday answers for both (read + reasoned)
The design decides the day's squadrons by whose list asks *at that moment*. The answer is one stored value for everybody, and each squadron enters its own holidays (D2195).

**Sequence**
1. A duty on Fri 17 Jul names Rocky (142) and Ranger (149's from Thu 16).
2. Kestrel (149's admin) enters the public holiday first. Only 149's list asks, so there is "one such squadron", and she answers No.
3. Hunter (142's admin) enters the same holiday. `leavewar/sync.ts oilOpenOn` finds the date already answered, so there is no list, no bell line and no hold at sign-off.
4. Rocky's OIL follows 149's No (`engine/oilev.ts claimDefault`).
5. Kestrel's Undo is now refused, because two squadrons ask.

So "until he answers, an admin of EVERY one" does not hold.

- **Rulings:** D2195, D2206, D2262, D780, D2294.
- **Smallest change:** count every squadron the input **stands in** that day. The exception applies only when that is exactly one. "Does this day ask at all" can come from the existing `state/inputgate-hook.ts oilPlanOf`, so `setLwAsksProbe` is not needed.
- **Cost, to be said openly:** the case in `r09b` (149's holiday over a duty naming both) then becomes part of his question. Rows 9 and 23 stay open for it until he answers.
- **Also:** `sync.ts nonWorkingFor` returns false for a date no leave period covers. A missing fact there reads "not asked", which widens the right. The design says it narrows.

### 2. HIGH, part B step 6: a member can no longer take himself out (read)
**Sequence**
1. An answered weekend duty holds Rocky (142, first, stored 0.5) and Ranger (149, whose threshold makes it 1). Rocky did not file it.
2. As a member he presses "Take me out" (`InputWindow.tsx takeMeOut` → `commitInput`; also `InputsCal.tsx`).
3. The same save now rewrites `oil` from 0.5 to 1.
4. `perms.ts ownPart` allows only his own entry to differ. `NOT_SAID` does not contain `oil`, so the save is refused.

- **Rulings:** D755 (3), D4239.
- **Smallest change:** no repricing on `ownTakeOut`. `commitInput` already guards the squadron stamp this way. Finding 9 is better.

### 3. HIGH/MED, parts A + D: people are still shown a question whose save is refused (read)
The window's "Answer…" and "Change…", the List's "OIL?" (`InputsPage.tsx reviseOil`) and the bell's tap ask **all** the input's non-working days. `OilConfirm` writes every one, and the save replaces `r.oil` whole (`InputWindow.tsx`, `commitInput`, `commitInputEdit`).

**Sequence**
1. Ranger's Training runs 15–17 Jul. Wed 15 is 142's holiday, Fri 17 is 149's, and he moves on Thu 16.
2. Kestrel opens it and presses "Answer…". It covers two days.
3. Save writes Wednesday too, and is refused.

Before D, a filer's bell was dark in this case. After D it lights and leads to the same refusal.

- **Ruling:** D2262: "for that day only". Its full row already warns that the sheet replaces the whole answer record. Host decision 2 (row 17) no longer fits.
- **Smallest change:** one helper gives the days this reader may answer. The sheet shows only those, and the save **merges** them over the stored answers.
- **Trap:** `mayAnswerOil` tests by writing 0. On a day already answered No nothing changes, so it says yes to anybody. Test with a value that differs.

### 4. MED, part A: the exception's test is too loose (read)
Hand-made commands do not hold a step (D2955), but this body is what the database rules will copy.
- **Working day inside the span:** no squadron asks, and "an admin of every one" of none is true. 150's admin could write there. Say: no squadron means the exception does not apply.
- **Amount unchecked for an admin:** allow only absent, 0, or the amount `oilPlanOf` gives.
- **`modBy` ignored:** it must be the actor, or the recorded value in a vouched replay.
- **Date keys:** require a real `YYYY-MM-DD` inside the record's span **before** the command.
- **The filed-on squadron is ignored.** An ALL AVAIL meeting filed on 142 that also names Ranger, now 149's, reads as 149's alone. Kestrel alone could then answer for 142's meeting. `touched()` in the same function does judge the stamp. Count the stamp as one of the day's squadrons (D2243 Q1, D2265), and use the gate's homes before the command.

### 5. MED, part E: three real sequences it gets wrong (read + reasoned)
`newHolidayRuns` makes a line only for days newly off, so a rename makes none.
1. **A day told to nobody.** "Long" Thu 16–Fri 17 is shortened to Fri. Thu becomes "Eve" (new line). Fri is renamed "NDP". Nothing carries "Long", so the old line falls back to the first off day's name, Eve. It shows Thursday only, and the newer Eve line hides it. Friday's open input is on no line (D780, D783).
2. **Row 19+ not cured.** With no name typed, `holidayPlan` stores the squadron's standard word, so nameless holidays share a name. Tue 14–Thu 16 "PH" is shortened to Tue, then Thu is made "PH" again. The same name stands on both sides, so the old line still spans the working Wednesday, and both lines count Thursday.
3. **Same name re-made.** "Long" Thu–Fri. Thu is removed and re-made as "Long". Fri is renamed. The old line matches Thursday only, the new line hides it, and Friday is told to nobody.

**Simpler rule, no names:** a day belongs to the **newest** line of that squadron, to the same reader, that holds it. A line's days are its stored days still off, minus those a newer line holds. None left: hidden. Its name is read from its first remaining day. Count and list by those days, not by a from–to span.

### 6. MED, part B: two doors are not on the list (read)
- `reassignInput`'s swap in an input of several calls `swapPerson` directly, never `commitInput`. Step 6 never runs there, while the changed `oilGate` stops asking. Today it asks and writes the new amount.
- `state/person-delete.ts` (`takePerson`, `ownInputOf`) removes the first man the same way.

After either, or after the first man simply moves, the old first man's price is unknown at the next save. `engine/oil.ts voidedOil` then drops the Yes on a mere remarks edit. "No OIL is lost either way" is therefore not wholly true: the day becomes unanswered. Finding 9 cures it.

### 7. LOW/MED, part G row 2: this survives the move to the database (read + reasoned)
`Shell.tsx` hands the picked name to `signPick`, which checks only missing times. After the move, someone else's posting can arrive while a sign-off box is open. An ordinary press then writes a name D4281 no longer offers. That is not "hand-made code".

**Smallest change:** `signPick` asks `signPeople(...)` includes him, as `holdStands` does. A name already standing is excepted.

### 8. LOW, part G rows 13/14: the reason covers only half (read)
A week also locks as "older" when its book is an old format or its records belong to another week (`publish.ts amFormatOf`, `quarantine.ts weekLockReason`). Old formats are stored data only (D56). A wrong-week record could exist as rows after the move. Accept the damaged copy, and file one check of the other for the database limits test (D4182).

### 9. A simpler design for B: cures 2 and 6, and row 4's and 18's amounts (reasoned)
**Treat a stored answer as Yes or No**, which is how the credit already reads it. An answer goes stale only if the **hours** changed the price. Compare the saved hours' price with the draft hours' price, both under the squadron of whoever is first after the save. Never compare with the stored number. Use this one test in `oilGate` and `voidedOil`, with no repricing write on a people change.

- **Keep from B:** `people` required, the one window helper, `rowMove`'s people, the heading, `noneRemain`.
- **Check first:** `changelines.ts oilWords` ("earns OIL" / "earns part OIL") and the sheet's earlier pick read the stored number, and would need the worked-out one.

## The question for him
**Is it already answered? Partly, and the design does not say so.** D2265, ruled the same night as D2262, says a meeting naming a moved man stays on the squadron it was filed on. Read with D2262, that squadron's admin answers. D762 points the same way. D2206 (a man's holiday OIL follows his own squadron) and D2114 pull towards "either". It is a reading, so put it to him, but name D2265 and add the missing choice:
- **C: an admin of the squadron it was filed on.** That squadron's list and bell also carry it.

**Change the card:**
- Cover a public holiday as well as a weekend, including one only one squadron has.
- Under A, say the second squadron is not told, and that the first answer stands for both.
- "His answer changes one word" is not true. Each choice also decides whose list, bell and sign-off ask.

**Is holding safe?** For saved data, yes, with finding 1's rule. For telling people, no: rows 9 and 23 stay for that day, against D780 and D2294. It is harmless only because no screen moves a man yet. Make his answer a written condition of the Transfer step. Best is to have it before A is built.

## Checked and sound
- **The exception's place:** it is safe for every caller of `inputWhoProblem`. Doors that change people never look like "answer only". The member view is a member, View is not admin, Plan is. A right given in the same command is judged by the rows before it.
- **`noneRemain` with a placeholder:** ALL AVAIL counts as remaining.
- **`saveOilDay`:** writes only the days it is given.
- **Two admins answering different days of one input:** the first one's Undo is refused, naming the second (`undo/timeline.ts`). Nothing is lost. Pin it with a test.
- **Undo of an answer after the holiday is removed:** refused, since the day asks no more. Acceptable; name it in the plan.

## Tests missing
1. The same holiday entered by 149 then 142 over a shared duty: both orders, Yes and No, then Undo.
2. A working day inside the span, by 150's admin; a wrong amount; an odd date key; a false `modBy`.
3. ALL AVAIL filed on 142 plus a moved man.
4. The first man's own take-out as a member, thresholds unequal, and its Undo.
5. The window, "OIL?" and the bell for an admin of only one of the days: his day saved, the others kept.
6. The swap in an input of several, and deleting a person, thresholds unequal, then a remarks-only save.
7. The three holiday sequences in finding 5.
8. Two admins' answers on one input, and each one's Undo.
9. A sign-off box left open across a posting.
10. A signed and a published day after the first man leaves: what falls, and the OIL paid.

## Not read
- `peek.ts`, and `caldrag.ts` / `interactions.ts` beyond their calls to the gate.
- `FlyEdit.tsx` and `undo/timeline.ts` beyond the parts that decide row 22 and the Undo refusal.
- The scratch tests other than r01, r05, r07, r08, r09a, r09b, r15, r16, r18, r18pay, r19 and r24.
- The area rulings pages were searched for the subjects here, not read whole.

