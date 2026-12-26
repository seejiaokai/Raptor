Blind read of `raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`. I checked it against the full rows for D4069, D4090–D4094, D4096–D4098 and D4110, with D4061, D4062, D4067, D1263, D1544, D2994, D1545 and D148 for context. I also read the Leave War page lines 79–81 and the backlog item, and checked the code: `inputgate.ts` in full; in `store.ts`, `putList`, `lwEditLists`, `setCell`, `placeApproved`, `decideRequest` and `clearRecordById`; in `perms.ts`, the `lw.cell` case, `onlyTakesPending`, `narrowed` and `stampForged`; in `sync.ts`, `decideApprovedWhy` and the start of `doorMoveApproved`; in `timeline.ts`, the conflict checks; `changelines.ts` `warLines` and `crossLines`; `forbiddenPair` and `barsWrite`; and the Duration rows of `BidPicker` and `SelectSheet`. I changed no file.

Overall the plan carries the rulings faithfully, clause by clause:
- the whole day goes, and each day is judged alone;
- the rule holds by every door and whoever places the leave;
- a bid that lands pending still clears the refusal (D4090), and a request refused at the door clears nothing;
- a medical clears nothing and keeps Approve greyed;
- the new request starts clean (D4097 Q3), and one Undo restores the refused bid whole;
- "Changes" gets one line per day, and his list shows only the new leave (D4098);
- the Undo of a deleted refusal is refused (D4093);
- the chips (D4091), Back (D4092, D4094) and the empty-period card (D4096) match;
- the note waits for his approved picture, reviewed by Astra without Fable (D4110).

Two findings are real defects. Revise first.

**1. (High) The permission gate in step 1b, as worded, refuses a member's lawful Inputs filing on a closed day (breaks D1166).**
- **Who and what:** Ranger has a pending LL for the morning and a refused LL for the afternoon on Tue 10 Feb. Both are lawful together, because their hours do not overlap (rule 3). After bidding closes he files a whole-day OL on the Inputs page, which D1166 says the closed dates never stop. In that one command, two things change the same day's list:
  - the existing Inputs rule (`replaceClashingBids`) takes his pending morning;
  - Seat B takes his refused afternoon.
- **What goes wrong:** 1b says the gate works out "the lawful result" from `wouldClear`, that "the proposed list must equal that result", and that every other record is unchanged. Today's closed-day rule (`onlyTakesPending`) already refuses the list because a refused record was taken. The new rule then refuses it too, because the pending morning is also gone, so the proposed list differs from "before minus the refused afternoon". The whole filing rolls back with "a war day not open for bidding". Ranger cannot file his leave.
- **Cause in the plan:** the lawful result is defined only from `wouldClear`. It never says it is combined with the takes that are already allowed: his own pending bid, and a whole-day pending bid narrowed to one half.
- **Fix to the plan:** in 1b, the lawful list is the list before, minus the refused requests `wouldClear` names for the leave this command adds. The proposed list is then judged from that list by today's closed-day rules: his own pending bids taken, a narrowed half, and a change of words only. Add to `m4sec.test.ts`: closed day, pending AM plus refused PM, a whole-day OL filed on Inputs → passes, both gone. Then his Undo → both back, which D1263's existing exception already vouches for.

**2. (Medium-high) The mirror of D4093 is missing: an Undo that puts leave back onto a refused bid that now stands.**
- **Who and what:**
  1. Saber deletes Ranger's approved OL for Tue 10 Feb on the Inputs page. The same happens if he moves that approved leave off Tuesday on the grid (Seat B's door).
  2. Ranger bids LL for Tuesday. Hex refuses it.
  3. Saber presses Undo.
- **What goes wrong:**
  - Saber's step touched only the Inputs record. `outOfBandConflict` checks only the step's own records, so it sees no conflict.
  - The plan says Undo and Redo pass neither seat, and the Inputs restore runs only the overlap check (`vetRestore`), for which a refused request clashes with nothing (`forbiddenPair`).
  - So the OL comes back, and Tuesday shows approved OL beside Ranger's grey, struck-out refused LL, with Approve greyed.
  - That is exactly the state D4093 and D4097 rule out ("the same hours never hold two answers").
- **Reachable without two admins:** Ranger files OL on Inputs, then deletes it, then bids LL, which Hex refuses. Ranger's first Undo is refused ("Hex changed this…") and passed over. His next Undo restores the OL over the refusal.
- **Cause in the plan:** §5's rule covers only a refused bid being put back under leave that now stands, not leave being put back over a refusal that now stands.
- **Fix to the plan:**
  - In §5, add: an Undo or Redo is refused, said once and then passed over, when it would put leave (an Inputs leave or a live war request) back on hours where a refused bid of that man now stands, and the same step does not remove that bid. The line names who refused it, as D148 names "who changed it since". Fresh Fable reviews the words.
  - List it in §6 "To tell him" as a reading of D4093.
  - Add both journeys to step 1h's tests.

**3. (Medium) A narrowing of D1263 is built but no longer on the list to tell him.**
- 1b and §5 "Also standing" build his own Undo putting a refused bid back on a day closed since the step ("D1263 stands for a live bid").
- D1263's rule says "never puts a bid of his back"; it does not limit this to live bids. No ruling narrows it.
- The D4061 plan listed it under "Decided by the builder, told to him". This plan's §6 dropped it.
- **Fix:** restore it as a §6 item: "His own Undo restores a refused bid his step removed even if the day has closed since; never a live bid (D1263)."

**4. (Low–medium) How bell and history lines get "the helper's own list" (1e).**
- `decisionTells` and `changelines.ts` (`warLines`, `crossLines`) work from the command's before and after records, not from a value `settleRefused` returns inside `putList`.
- Today `crossLines` writes "bid taken away — an input covers it" with the struck-out mark `fld: 'deleted'`, which his person window draws as a crossed-out line. `warLines` writes "kind changed" when an admin's new OL replaces a refused LL.
- **Fix:**
  - Say the readers recognise a replacement from the record of changes itself, using `wouldClear` on each day (a refused request gone where a new live request, or new Inputs leave in the same command, covers its hours). Never a side value held in a module, which a rolled-back command could leave behind.
  - Say such a line never carries the `fld: 'deleted'` mark.

The 1e tests would catch a wrong result, but the plan points the builder at a channel that does not exist.

**5. (Low) "Live" leaves out acknowledged.**
- The helper's "newly live (pending or approved)" and §5's "a pending or approved request on the war" omit the acknowledged state, which still exists: Ack in the drag window, and `changeAbsenceById`.
- A war record is never approved; approved leave lives on the Inputs page.
- **Fix:** say "live = any request not refused (pending or acknowledged), or Inputs leave", as the existing `liveRequestsOn` already reads.

**6. (Low) "Written first and seen to fail" vs guard tests.**
Several named tests pass on today's code by design:
- 1c: a medical removes nothing; a press the door refuses; a picked range's skipped day; a pending AM beside a refused PM;
- 1h's "no other Undo's words change".

A builder told every named test must be "seen to fail" may twist them. **Fix:** mark them in §9 as guards, green before and after.

**7. (Low) Two wording slips that could mislead.**
- (a) The header says "The app's new words go to a fresh Fable at the build". The note's words are Astra's, approved by him, with no Fable (D4110). Except the note there.
- (b) §4 lists Duration "Whole day, AM, PM or set hours", but neither bid window has set hours; set hours exist only on the Inputs page. Drop "or set hours" so the builder does not look for a control that is not there.

Checked and found right:
- **Doors:** the table matches the code. All Seat A doors write through `putList`. A refused bid never blocks a Move of approved leave, because a refused request clashes with nothing in `forbiddenPair`. `decideApprovedWhy`'s block on a refused request is handled in 1d.
- **Build order:** nothing is used before it is built. 1a comes before 1b, 1b before 1c, and the security read after 1c. Step 3 comes before step 4, and step 5 waits for his picture.
- **Reviews during the build:** sit on the right tasks (1a+1b, 1c, 1h+3); the rest are rightly "no".
- **Saved data and permissions:** step 1's touches are stated. A Seat B removal on another squadron's day is skipped rather than half-written.
- **Words:** the Changes line and the Undo refusal line are drafts for a fresh Fable review; the note's words wait for his approved picture.

Verdict: **revise first.** Fix 1 and 2 before the build. 3 to 7 are one-line edits to the plan.