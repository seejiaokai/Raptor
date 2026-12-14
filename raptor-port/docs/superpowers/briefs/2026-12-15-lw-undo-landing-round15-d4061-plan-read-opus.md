## Blind read of round 15's re-plan for D4061 and D4062 (Opus, fresh reader)

**What I did.** I worked read-only in D:/raptor-work/403/copyO and changed nothing. I ran no tests, so every finding comes from reading the code.

- **Read whole:** the brief; the new plan with the host's notes; the earlier revised plan; both earlier blind reads (Astra's and Opus's); `engine/warrecs.ts`; `inputgate.ts`.
- **Read by function:**
  - `store.ts`: `decisionTells`, `gesture`, `putList`, `lwEditLists`, `setCell`, `writeMany`, `placeApproved`, `setBidStates`, `decideRequestById`, `decideRequest`, `clearRecordById`, `changeAbsenceById`, `requestMovable`, `moveRecordsProblem`, `moveRecords`, `applyLwRecord`.
  - `sync.ts` 525–1160: `approveWhy`, `heldWhy`, `decideApprovedWhy`, `doorApprove`, `doorDecideApproved`, `doorMoveApproved`, `cutDates`.
  - `perms.ts`: 1105–1345 (`onlyChangesWords`, `stampForged`, `onlyTakesPending`, `narrowed`), its member `lw.cell` case at 5397–5418, and 7b.
  - `changelines.ts` 200–420 (`warLines`, `crossLines`, `warInputLines`).
  - `undo-wire.ts` `requestLanding`.
  - `ApprovalsPage.tsx` 155–345 and 446–498.
  - `SelectSheet.tsx` 300–420.
- **Rules and rows:** the full rows the brief names; the Leave War rulings page's refused lines.
- **Tests:** searched for every test that refuses a bid and then lands something on its day. I read m4bell, m4sec §2, opendates-store, offertakeable, review-fixes AS4-002, round3 R2, movestandard S32, and multi-sqn-fixread11 / 16 / 17.

**Overall.** Step 1's design is sound. One pure cut, run at the two places every write funnels through (`putList` and the Inputs gate), with Undo and Redo replaying exact images through `withList`, reaches every door that exists today. I found no door it misses and no path that leaves the cut and the new request in two steps. The plan's three central claims are true in the code:
- A member's filing would be refused at the gate.
- `biddel` is sent today, and "approved" replaces "added and approved".
- Lifting the old-refusal block alone could break `listProblem`.

The problems are below, highest first.

---

### Findings, by severity

**1. Medium. The bell fix as written would also silence an admin's deliberate Delete of a refused bid.**
- **Steps:** Ranger's LL on Tue 10 Feb is refused. Saber opens the day's list and presses Delete on it (D1544 keeps Delete).
- **Today:** Ranger's bell reads "Your leave · Tue 10 Feb · LL bid deleted · Saber". In `decisionTells` (store.ts ~3271–3274) the record is gone, nothing is gained and the command is `lw.edit`, so it reaches `biddel`.
- **After step 1e:** the plan's rule is "a refused request that goes outside `lw.decide` is no news". That also covers this Delete, so Ranger is told nothing. No ruling asks for that.
- **Fix:** a refused record is no news, and never consumes `gained`, only when the same command leaves a newly live request of his on its half (`newOnHalf`) or newly gained leave on its half. Otherwise it keeps `biddel`. Add a test in `m4bell.test.ts`: an admin's Delete of a refused bid still says "bid deleted". The rule must cover more than the plan's two cases. Saber dragging Ranger's approved LL from Mon onto Tue over his refused bid today gives "LL approved" for Tue plus "LL deleted" for Mon, because the refused record uses up the gained leave. After the fix it should say "moved". Add that test to 1e too.

**2. Medium. The permissions widening (1d) is worded more loosely than it needs to be.**
- **The plan's words:** a member may take or halve his own refused request on a closed day "only where the same command leaves leave of his on that date".
- **Read as "leave of his stands on that date afterwards":** Ranger already has an Inputs-page PM leave on closed Tue and a refused AM bid. A hand-made command that only empties his `lw.cell` for Tue passes. The refusal is removed with no filing at all.
- **Read as "the command touches some leave on that date":** a trivial re-save of the PM leave lets the command take the AM refusal it does not clash with.
- **Narrowest rule:** every half taken away, or cut away, must overlap the hours of a leave input of his that this same command adds or changes on that date. Use the same claim rule as Seat B (`warLines` → `contribsOfInput` → `winsOf`), ideally one shared helper, so the gate and the cut never disagree. If they did, a lawful filing would be refused whole, which D1166 forbids. A cut refused record must equal the old one but for its code, like `narrowed`, with state, `decidedBy` and `decidedAt` kept.
- **Already safe:** another man's row (the pid check at 5399), another squadron's day (`putList` A7 and section 7b), and a member filing leave for others (`memberFilesForOthers` excludes leave).
- **Tests to add to 1d:**
  - a refused AM taken beside his pending-free PM leave with no filing → refused;
  - an unrelated half taken → refused;
  - set-hours leave 13:00–15:00 over a refused whole day on a closed day → passes;
  - a multi-day filing → passes;
  - his Undo and his Redo of such a filing on a closed day (D1263) → both pass. His Redo takes the refused bid again, so it must pass the widened rule.
- **For his question 1:** D4061 also means a member can make an admin's refusal leave the war on any day, closed days included. He files leave over it on the Inputs page (D1166), then removes that leave. That cost should be told to him.

**3. Medium-low. The change-history fix misses three outcomes the plan does not list.**
- **(a)** When an admin's bid cuts a refused whole day to its other half in place, `warLines`' `both` loop writes "kind changed LL → LL*" with the `fld:'kind'` mark. His person window would show a kind change he never made.
- **(b)** Under Auto-approve, and when approved leave is moved or approved onto a refused bid, the refused record's line is skipped by `approvedFor.has(...) continue`. Nothing records the clearing, though D4061 says "the change history keeps it".
- **(c)** On the Inputs page, `crossLines` writes a line only for records that left. A half cut there records nothing; a whole removal says "bid taken away — an input covers it" with the struck-line mark.
- **Fix:** one new line, written wherever a refused record of his leaves or is cut in a command that newly puts live leave or a live request of his on its half. Test each door in `changelines-lw.test.ts`, cuts included. Keep "deleted" for a deliberate Delete of a refused bid.

**4. Medium-low. A test that step 1f breaks is missing from the plan's list.**
- **The test:** `src/leavewar/review-fixes.test.ts`, "Codex AS4-002 — a refused request on that time blocks 'back to bid' and 'refuse', naming it".
- **Why it breaks:** it seeds a refused OIL under approved LL and expects both a put-back to pending and a put-back to refused to be refused, with the old refusal kept. With refused dropped from `blocking`, both go through: Seat A cuts it, or replaces it as the newer refusal.
- **Fix:** rewrite it red first. Keep the pending or acknowledged blocker case, which §24.1 still requires. Add the refused case's new outcome with `listProblem` null. Under D201, the design text of §24.1 ("never sits beside … a refused one kept as history") also needs correcting. It is not in the plan's list of documents to fix.

**5. Low. Seat B claims every day of a changed leave, not only the hours it newly covers.**
- `apply` hands the cut whole changed rows. A leave shortened or edited (its dates changed) re-claims its untouched days too. Where a refused bid sits under such a day — reachable after the plan's own case 4, an Undo across records — it is cleared by a change that brought no new leave there. That goes beyond reading (2), "coming to rest on those hours".
- **Fix:** claim only the dates and hours not covered by that input's before-image, or accept it and name it with case 4.

**6. Low. Another squadron's day (the plan's item 9).** The cut there removes a whole refused bid but cannot cut a half, because `putList` allows only removals there. The result depends on the shape of the bid, and it touches the old squadron's history. **Fix:** Seat B skips any day `notThisWarsDay` reports, as `approveWhy` does with `warDayWhy`.

**7. Low. The `approveWhy` backstop is for stored data only.** I found no going-forward path that leaves a refused bid beside a live one:
- every door lands through Seat A or B;
- restores are guarded by the same-record check (D148, `undoConflictOf`).

D56 says a problem living only in stored data gets no fix and no test. **Fix:** drop the backstop and its hand-seeded test, or say plainly that it goes against D56 on purpose.

**8. Low. D4062 Q8: §4 and §6 disagree.** §4 lists what clears the dimmed-chip set and omits Back from the grid. §6 item 8 says it clears on Back. The builder needs one rule. Also say whether the automatic switch to All on Back (Q9) counts as "other dates".

**9. Low. D4062 Q9: two cases are not stated.**
- "Any waiting request not identical to the note" includes brand-new requests placed during the trip. Example: Saber places a bid for Blade on the grid; on Back, February switches to All with Blade's bid outlined. That goes beyond "after moving a still-waiting request". Name it as a reading in §6, or limit it to ids in the note.
- A waiting request moved across the year's end leaves this period's list. On Back nothing is outlined and the old filter stays, so he sees exactly the "B" outcome he turned down. Say what happens; the period link is the likely answer.

**10. Low. §6 Q5 (Auto-approve refused but the bid stays pending) names only the Delete posting.** A locked week does the same: `placeApproved` writes the bid, the approval is refused ("on a locked week — not approved"), and the refused bid has already been cleared. Show both.

---

### Answers to the brief's eight questions

1. **Every door.** Covered: bid window, drag, Pick a range, half widened, re-type, Auto-approve, move of a bid (a moved refused bid lands pending), move of approved leave (Seat B), Inputs filing (any writer through the Inputs door), put-back, reconsider, and approval of a refused bid. In that last case Seat B removes the record before `doorApprove`'s own drop, which is harmless.
   - Another man's bid is never touched: lists are per person, and Seat B works per named man.
   - Medical, course, overseas duty, Other and Attach clear nothing.
   - Several days are cut day by day; set hours by `winsOf`, as rule 3 does.
   - Readings that change what he sees without being put to him: finding 1 (Delete silenced), finding 5 (untouched days re-claimed), and case 4 (a refused bid back under leave). Case 4 is acceptable as the builder's call if told.
2. **Saved data.** No door can break `listProblem` if the helper keeps "a newer refusal replaces the older". No record is lost, since Undo restores images with remarks and documents, and nothing deletes documents. Seat A sits inside the gesture and Seat B inside the Inputs command, so each is one step. I found no path where the cut and the new request land in two steps.
3. **Permissions.** Finding 2.
4. **Bell and change history, after the fix:**

   | Door | His bell | Change history |
   |---|---|---|
   | His own bid | nothing | nothing today; the new line needed |
   | Admin's bid for him | nothing (today a wrong "bid deleted") | today "deleted" or "kind changed"; the new line needed |
   | Auto-approve | "added and approved" (today "approved" for the same kind) | the clearing is swallowed today |
   | Admin moves a bid onto it | "bid moved" (and today a wrong "bid deleted") | "moved", plus today "deleted" or "kind changed" |
   | Approved leave moved onto it | "moved" (today "approved" plus "deleted") | the clearing is swallowed today |
   | Inputs page | the Inputs door's "You were added", with no "replaces" (D2957 kept) | "bid taken away", or nothing for a cut |

   Finding 1 is the one thing that would wrongly stop being sent.
5. **D4062.** Q5 and Q7 come out as he chose. Q10's rule and words come out as he chose. Q8 and Q9: findings 8 and 9.
6. **Other breaks:**
   - Medical (D1544): its greyed Approve stands, and the plan's case 6 is right.
   - Delete posting and locked week: finding 10.
   - Pick a range: a refused bid never skips a day.
   - Approvals' counts and outline: unaffected; the outline must skip restored refused ids, as planned.
   - Undo across periods: fine.
   - Two admins: the same-record Undo refusal holds.
   - The day window's amber lines are not built anywhere (the host's note is right).
7. **Order and tests.** The order is sound.
   - **Missing:** review-fixes AS4-002 (finding 4); the m4bell Delete-of-refused and approved-leave-move cases (finding 1); his Undo and Redo on a closed day (finding 2); the per-door history lines (finding 3).
   - **Checked and fine:** offertakeable uses only a medical; round3 R2 still passes; opendates-store stays valid; m4sec's M10 stays valid, because `firstFor` already ignores refused records.
8. **§6 questions.** They are real and fairly put.
   - **Add to Q1:** the file-then-remove cost (finding 2).
   - **Add to Q5:** the locked week.
   - **Q6:** must also cover the cut half's line and keep the deliberate Delete's line.
   - **Missing:** the Q9 reading on new requests and across periods (finding 9).
   - **The builder's own calls:** the A7 skip and the backstop (findings 6 and 7) need no question.

Walk: not run — a read-only plan check.
Rulings: none made here.
Files changed: none.
