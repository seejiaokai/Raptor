<!-- Chat 486: a fresh Astra's read of the corrected plan, 20 Dec 26, as handed back -->

# Chat 486 — independent review of Revision 2

**Verdict — change the plan before building.** Tasks 3, 7 and 9 still have gaps. Task 4's corrected move is sound. The host's decisions can stand.

## 1. Have the earlier findings been closed?

| Earlier finding | Verdict |
|---|---|
| Astra 1 / Opus M1 | Closed. Both SANS conditions survive. The known fault (m) stays recorded and tested. |
| Astra 2 / Opus W1 | Partly. Dated questions agree. Questions without a date can still disagree. |
| Opus W2 | Closed. Without a world door, the loaded war supplies both answers. |
| Astra 3 / Opus M2 | Closed. The input and day are checked together, again after a wait. |
| Astra 4 | Partly. The saved group is recognised, but changing its people and reopening its window remain unsafe. |
| Astra 5 | Partly. Forbidden shared duties are removed, but a permitted personal answer can disappear. |
| Astra 6 | Closed for a held name that becomes ineligible. The empty-list case remains. |
| Astra 7 | Closed. The three published-day outcomes are separate. |
| Astra 8 | Closed. The earlier 142 duty is now exercised after the move. |
| Opus W3 | Explicitly deferred, both halves, with the cards and count together. |
| Opus W5 | Correctly conditional on 2A, covering all three cases. |
| Opus N1 | Closed. Prove 1a before changing the fallback. |
| Opus N2 | Closed. The filer retains his rights while someone named moves. |
| Opus N3 | Closed. The newly failing crew assertions are distinguished from existing passes. |

The notice's squadron and the production-only source check are also covered. W4 was outside the accepted changes.

## Must change before building

### 2. Task 3 can hide a lawful answer

Hunter administers 142 without Plan of 149. Someone else files a duty naming only Hunter for 15–17 July. His move to 149 starts on the 16th. Make the 15th a 142 holiday while he still administers 142.

His list should let him answer Wednesday. Revision 2 removes him, even from **Yes to all**.

`state/perms.ts inputWhoProblem` returns `own: true`. `inputUnitViolation` then applies `inputBreach`, which permits this personal answer. `ui/oilday.ts saveOilDay` changes only the listed days. The proposed strict `=== null` loses that exception.

**Change Task 3** to recognise the save's personal exception for an unchanged sole-person input and answer-only amendment. Retain the list's admin check. Prove Wednesday saves without changing Friday.

For other inputs, the whole-input judgement matches today's save. It checks every named person's home across the dates and the stamp. D2262's eventual day-only permission across a transfer is still outstanding.

| Case | Result required by the existing code |
|---|---|
| No session | The system check passes. The scheduler list remains unavailable. |
| Hand-made session | `levelInForce` falls back to the loaded squadron. `adminOfUnit` falls back to the person's own page. Test these differing. |
| Member view | Keep `mayEditInput` and the members' filing switch. The new test alone is insufficient. |
| View holder or moved filer | Silence the shared question wherever the necessary rights have gone. |
| ALL AVAIL | Judge its stamp and filing rights. Nobody behind it gains a personal question. |
| Three squadrons | Require all three rights. |
| His sole duty filed by another | Keep `oilPendingFor`'s `ownOf` exception under D2621. |

### 3. A holiday can open the wrong list, and nobody may see the remaining work

Import two separate 142 holidays. The first has only a shared duty Hunter cannot answer. The second has an ordinary 142 duty he can answer.

`leavewar/sync.ts tellHoliday` still opens `todo[0]`. Hunter gets an empty list.

**Change 3b** to issue every notice as today, then open the first run with a nonempty `oilMineOn`. Open nothing if none qualifies.

There is a second failure. A 149 holiday holds only a shared 142/149 duty. No ordinary scheduler holds both rights. The master admin has 149's bell switched off. The filer lacks the necessary rights. Everyone's bell can now be silent. The publish note survives.

`state/notices.ts holidayLineAny` can nevertheless count another scheduler's unanswerable line using the squadron total. `ui/OilDayList.tsx Body` then promises that the remaining work goes to schedulers' bells.

**Change 3b** to verify that a live recipient can actually answer the remaining input and day before making that promise. Record explicitly that the publish note may be the only reminder.

### 4. Task 9 can ask about someone just removed

Rocky belongs to 142 and Ranger to 149. Friday is a holiday only in 149. A scheduler holding both rights removes Ranger from their shared duty and saves Rocky alone.

`ui/InputWindow.tsx InputEditor` at 817 supplies the saved lead. The proposed `ui/inputedit.tsx oilGate` restores both saved people. Friday is offered despite the remaining man working an ordinary day. `commitInput` can carry that answer into the amended record.

**Change Task 9** to price the proposed final membership, in its saved order, for group edits and replacements. Include `reassignInput` and `ui/reqdoor.ts`'s join at 280, omitted from the caller table. Keep the fresh-answer rule for a genuine sole-person replacement.

There is another route to Astra 4. Open an unanswered duty through the bell, dismiss its question, leave the editor open and tap again. `ui/topstate.ts openInputOnPage` supplies the same record. `InputEditor`'s effect depends only on `[r]`, so the new request can go unanswered.

Consume repeat requests separately from resetting the draft. Add a mounted test preserving typed changes.

### 5. Task 7's undated answer can be wrong

Set a 142 SANS posting for Friday 17 July. Move the man to 149 from Thursday. Friday's runner skips him. Arrange his return to 142 from Saturday.

The proposed dated hook says SANS on Saturday. Its undated check asks where he belonged on Friday and rejects the posting.

`engine/people.ts sansFiler`, `sansAheadDate`, `sansOpenFrom` and `sansSig` consequently miss it. `engine/inputs.ts sansShownAny` can hide his Saturday filing. Conversely, `sansNewDayProblem` treats an open start as covering every later day, even across a subsequent move.

**Change Task 7** to intersect waiting postings with home periods. Give filing and visibility the effective periods, reserve `sansOpenFrom` for an uninterrupted remainder, and include those periods in the change signature. Test departure and return.

## Worth changing

**Count freshness.** `holidayLeft` needs distinct keys for personal and squadron totals, plus access invalidation. `noticeLive/rightHolds` permanently retires a line when its own grant lapses. Restoring Plan can restore the direct question without restoring that notice. Split the proposed restoration test accordingly. I found no proven stale count following an ordinary notified refresh.

**Held sign-off.** `ui/oilsign.ts holdStands` should use `holdSaid(hold).sch` and omit `keep`, as proposed. A still-eligible signer passes. However, if the last answerable row disappears behind the open list, `OilDayList.Body/FootButtons` offers only Close, discarding the valid hold. Preserve Later for a valid hold in this case. Keep Close as cancellation.

## Notes and build order

- Task 4 preserves `availableFor`. The named-person skip precedes the SANS condition. I found no changed man or day.
- Task 7's dated loaded/stored answers agree. Before wiring, the optional hook retains its fallback. Issued people and cards retain their frozen answers. Test the live pending comparison separately.
- Task 9 changes holiday coverage for saved groups across the listed unchanged-record callers. `inputUnitOf` and `inputOilAmt` use one first-person or stamped threshold. Restoring an ALL AVAIL stamp can therefore change price and make a positive answer stale. Zero remains No. Test differing thresholds.
- Keep 1a before 1b, 3 before 2, and 7 before 4 before 5 before 6. Give Task 5 a review because later tasks depend on it.
- Add `ui/msq-guard-rollcall.test.ts` at 858 and 970. Both require the old retry call. Add the editor and row-door files identified above. Keep 6b conditional.

**Unchecked** — no tests, browser, server, timing measurements or live cache experiments. I reviewed the code and rulings without changing files or commits.

Rulings: none this session.