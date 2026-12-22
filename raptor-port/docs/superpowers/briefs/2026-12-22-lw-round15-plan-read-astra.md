# Round 15's joined plan: Astra's blind read, word for word (chat 522, 22 Dec 26)

What was taken from it: `../plans/2026-12-22-lw-round15-redesign-plan.md`, "After its two reads".

# Second read — holes in the joined plan

**Verdict: return R2 and R3 for correction before building.** R1 needs a narrower history comparison. R5 needs an explicit rule for mixed days.

**Evidence:** READ throughout unless marked otherwise. I read the joined plan, Opus's design, the trial changes, the relevant callers, rulings and host results. I wrote five scratch tests and a test-only configuration that presents the trial changes to Vitest without editing the app.

**RAN:** No new trial result obtained. The first attempt produced no result and I stopped it. The shared lock then held `words.test.ts`, `order.test.tsx`, `files.test.ts`, `neighbour.test.ts`, `reasons.test.tsx` and `zz-host-o1/d.test.tsx`. I stopped each at the wait message.

## 1. Holes, ranked by harm

### H1 — High. Refuse can still lose the newly attached file

**Steps.** An approved LL already has 20 files. Select it and another pending bid, add a file and press Refuse.

**Cause.** `wordskeeper.keep` checks the bid's files but sends the approved leave's 21 files to `setLeaveRemarks`. `sync.doorDecideApproved` then takes only the first 20 when making the bid. The keeper has already finished checking. The press can succeed without the file.

**D3255, D3249, D4240, D4279.** Reject an oversized union of existing and added files on the approved leave before doing the action. This belongs in R2 even if the general put-back work waits.

Scratch proof prepared in `files.test.ts` and `reasons.test.tsx`.

### H2 — High. Auto-approve can put a new file on an unselected neighbour

**Steps.** Sunday has an approved leave with 20 files. Monday has a matching pending bid with those same files. Select Monday alone, add a file and Auto-approve.

**Cause.** `placeApproved` attempts to update the held bid. `setRequestWords` cuts off the new file, leaving the old matching set. `doorApprove` can therefore join Sunday. The subsequent `keep` sees the joined leave and tries adding the file to that whole leave.

**D3255, D3249, D1346.** Check the held bid's complete intended fields before approval can consume it. A missing requested file must refuse the command there.

Scratch proof prepared in `neighbour.test.ts`.

### H3 — High. Two half-day bids can lose an existing file without adding any file

**Steps.** Give the morning bid 11 files and the afternoon bid 10 different files. Replace both by a full-day bid.

**Cause.** `store.setCell` now puts old files first, but still cuts their combined set to 20. `wordsMissingOn` compares only what the user supplied in this press. It cannot see the missing old attachment. With no new words, `keep` does not even inspect the result.

**D3255.** Check the complete collection of inherited and added links before cutting or replacing anything. Preserve the separate rule that a replacement does not inherit a refused bid's files, D4097.

Scratch proof prepared in `files.test.ts`.

### H4 — High. A fresh identical drag can lose the very words being rescued

**Steps.** Type Private, press Escape, encounter a refusal, then drag the same cells again while the refusal still stands. Make saving possible and press Escape again, without retyping.

**Cause.** `Matrix.onSelect` calls `selFlushRef.current`, which reports failure by a passing note and returns no decision. R5's fresh key then destroys the old draft. The replacement window can start with the original stored words.

**D4276, D4330, D642.** Reset the armed Delete and waiting exit for the fresh selection. On an identical selection, carry the refused draft forward with a fresh exit decision, or retain the old selection until its words are resolved.

**The supplied test misses this.** `zz-host-a2/test2.test.tsx`'s `drag()` types Private again every time. Add a second drag that performs the pointer actions only.

### H5 — High. A real bid placed as one range is silently divided

**Steps.** Place LL across 15–17 July in one action. Move the man from the 16th. Edit the remark on the 15th alone.

The trial's `bidRun` saves on the 15th and leaves the other two days unchanged. This conflicts with D1339's explicit one-entry rule unless the move itself creates a new entry. See disagreement 1.

Scratch proof prepared in `words.test.ts`, using `setCellRange` once.

### H6 — Medium–high. The history may accuse an unchanged day of having changed

**Steps.** Sunday already says Private. Monday and Tuesday say Trip. Approve Monday with Private over Monday and Tuesday, joining the two approved neighbours.

**Cause.** `changelines.changeLinesFor` substitutes the survivor's entire after-image for the absorbed record. `inputLines` then takes the **whole resulting span** for its remark line. Sunday's history can say Trip became Private when Sunday never held Trip.

**D263.** Keep the surviving identity for the link. Use the absorbed record's actual continuing half-days for the comparison and reported dates. Test the history as seen from Sunday and Tuesday separately.

The same comparison must handle row 16's new later piece after a middle-day cut. The plan currently leaves the inverse of this fault outstanding.

### H7 — Medium–high. A mixed input's history can follow the obsolete stamp

**Steps.** File an input with ALL AVAIL first and a named man beside it. His squadron changes before the input's date. Edit the remark.

**Cause.** Trial `unitFor` prefers `r.u` whenever the subject happens to be the placeholder. `engine/inputs.settleStamp` expressly preserves that stamp while a named person is present, but `inputUnitOf` and the date readers use the named person first.

**D263, D2243, D2265.** Distinguish a line about the input as a whole from a line about adding or removing the placeholder. Use the input's effective owner for the former. Test a stamp and a named owner that differ, in both participant orders.

### H8 — Medium. Two damaged weeks can defeat the new explanation

**Steps.** Select the boundary of two leaves, one running back into a damaged week and the other forward into a different damaged week. Change the remark and close.

**Cause.** The early `inputedit.protectedInput` refusal still supplies no days. `SelectSheet.refusalText` reconstructs both leaves' dates. `unreadableWeekOf` returns null when it encounters a second damaged week. The note can return to “this week's”.

`lockedWeekNote()` also chooses its kind from *any* unreadable week, so an unrelated damaged week can misdescribe a touched older-format week.

**D4273.** Carry the actual refusing leave's or write's protected dates and lock reason. Keep the fallback for genuinely unavailable information. Do not let an unrelated week determine the explanation.

Scratch proof prepared in `reasons.test.tsx`. This correction may require coordination with chat 515 on `ui/inputedit.tsx`.

## 2. The five disagreements

| Disagreement | My reading of the ruling |
|---|---|
| **1. Only the home day picked** | **The plan overstates D4279.** Its example is two separate entries, an approved Monday and a pending Tuesday. “Drag that day alone” resolves that example. D1339 expressly says a leave placed together has one remark and changing it on any day changes it for all. D2243 forbids writing the away day. None expressly says the move divides an existing bid's words. Refuse the indivisible change pending his decision, or obtain his agreement that the move ends the entry. |
| **2. The grey note was replaced** | **Against D4330's words.** It says even after a tap leaving the words unchanged. It gives no exception for a tap replacing the note. Keep the waiting decision independently of the displayed explanation. Asking him about an exception is reasonable. |
| **3. Due but held posting** | **Against D4278's literal words.** It is due and has not run. D2247 still forbids losing the last administrator. Keeping the button lit does not grant permission to run the posting. Ask him explicitly whether held is an exception. |
| **4. Three source tables** | **Insufficient for the promised guarantee.** A counted table catches straightforward additions. A JSX `onKeyDown` using an imported Escape constant, a delegated keyboard helper or a replacement listener keeping the old count can pass all three. Inventory actual registrations and test attempted escapes from that inventory. |
| **5. Defer joins and put-backs** | **Only partly.** Their general work may remain filed. H1–H3 are reachable from this drag window's own press. D3255 supplies no exception for those routes. |

One further point on disagreement 1: Opus's `crossing.test.ts` seeds **three separate `setCell` calls**. It never proves the answer for D1339's single placement. Its direct Auto-approve test also deliberately accepts a partial result. Add the actual `pressWithWords` route and assert the whole result.

## 3. R3 — callers the named checks do not settle

All **READ**. These are concrete additional cases to run, under D2112 and D4258.

| Page or window | How Escape can go wrong | Smallest correction |
|---|---|---|
| **SANS Highlight** — `SansCal.Highlight` | Open Highlight, then open the squadron list using the keyboard. Its independent document-capture handler ignores `defaultPrevented`. The list and Highlight can both close. With Settings opened later, Highlight can cancel the pending floating-window close instead. | Join Highlight to the list. Test both sequences. |
| **Inputs, Medical** — `MedicalView` | Open the as-of date picker, then a newer list by keyboard. Its document listener can still close the older picker on the same Escape. | Register that picker, including its existing outside-close behaviour. |
| **Inputs day** — `InputsCal` | Open Delete this input or the people picker, then a newer squadron list by keyboard. The window-capture listener runs before the new list. `frontWin()` cannot see the squadron list. | Have these question and picker handlers consult the actual winning entry. |
| **Input editor's type legend** — `TypeLegend` | Open the question-mark legend, then the squadron list by keyboard. The editor can remain the front *floating* window. Its legend takes Escape before the newer list. | Give the legend its own opening in the order. |
| **Balances page** | Put the keys in an untouched figure box behind Calendar. `FigBox` now yields, but `typedBoxBehind` still rejects the floating-window close. Nothing answers. | Distinguish a genuine edit to revert from an untouched figure box. Preserve the established schedule editor exception. |
| **Leave War's own editors** | Begin editing a figure or open date, then open a newer menu without moving the pointer. `PersonWindow`, `GradesSheet`, `OpenDatesSheet` and `FlyEdit` can take Escape before the common list. | Require their local cancellation to belong to the winning window. Coordinate `FlyEdit` with chat 515. |

`order.test.tsx` contains the two SANS cases and the Balances case.

The underlying trap is that `stopPropagation()` does not stop another listener on the **same** document. Also, `escLate` lets unrelated handlers outside the chosen float consume the press. Neither problem is resolved by sorting the list.

## 4. What copying the trial would carry in

- **R1.** Pairing accepts the first record sharing any half-day in a person/type group. Check war, squadron and the exact continuing coverage too. `told` should suppress only a change already reported for those days.
- **R2.** `keep` reads back selected bids only. It trusts a successful approved-leave return, does not verify unselected members of an affected run and cannot inspect a bid consumed by approval. Require verification at the last point each original record exists.
- **R2.** `HEARD` is global in the trial. The joined plan already corrects that. Make the warning belong to the specific failed write. The `TypedWords` keys are `t`, `docs`, `till`, while the checked patch uses `remarks`, `docIds`, `till`. A key-name count alone proves little.
- **R2.** `bidRun` compares home versus away as a boolean. Two successive different away squadrons still count as one run. Approvals and the grid still group by `reqRunKey` across the move. If the split is authorised, all descriptions of that bid must agree.
- **R3.** `escToTop` returns without advancing the number when the entry is already last. The old test expressly covers pressing an already-front window since another opening. Keep that case when rewriting it.
- **R3/R4.** The eye still has a different order. Legend and the red list remain at 70, ordinary sheets at 80, floats at 410/411 and raised sheets at 481. The new `winOver` boolean cannot represent Calendar, Events, OIL in that order. A newer non-blocking sheet can also remain behind Calendar. Correct the actual layers, including covers, before declaring row 14 settled.
- **R4.** `escTop` still permanently removes a missing box. A retained opening whose element temporarily disappears must register again when it returns. Several menus use a global class lookup instead of their own element.

**Changed tests.** `flyrows` and `eventshort` retain their behavioural assertions and use a realistic key target. `escabove` has no replacement in the trial. Preserve its absent-window, repeated-raise, two-window, question and already-answered cases explicitly.

`multi-sqn-fixread16` retains its notification assertions, but now avoids the refused bid entirely in the moved case. Add a separate assertion that the original mixed press refuses with neither leave changed and nobody notified. Otherwise that coverage is lost.

## 5. Row 3 — the right list

**READ.** Build the list from every actual contribution at each selected person and date, using `store.ts`'s merged view, deduplicated by person, date and input identity.

- **Admin only** for approved leaves. Include each actual Leave War-approved leave contribution, morning, afternoon or whole day, validated against the current Input and that person/date. Closed bidding does not remove an administrator's rights.
- Exclude leave filed on Inputs, medicals, courses, duties and automatic credits. They must not hide an independently eligible leave or bid in the other half.
- A hand-given OIL award occupies a half **for drawing**. It does not reserve that half against leave. Delete takes the confirmed award identities as well, D260. Refuse leaves awards alone.
- Members retain their own permitted bid removals, including their pending bid on a closed day, D1225. No new power over approved leave.
- Delete preserves the removal-only exception after a squadron move. Refuse must still pass `decideApprovedWhy`, because putting a bid back writes into the war. Preserve protected-week checks.
- Use the list in `deletableIn`, `decidableIn`, `clearCommandOf`, `clearCells` and `setBidStates`. Its current live-bid branch exits early. Check a live bid beside an approved half explicitly. Do not change `warEditable` for single-record moves.

**Check afterwards:** both halves of the same and different leave types, one filed half, one medical half, an overlapping award, pending and refused bids, a member, closed bidding, a moved man, a protected half, repeated dates and a stale record. Check accurate day counts, remaining words, file links, balances, notices, history and one-step Undo/Redo after reload.

Keep `zz-host-a1/edge`, `zz-host-a1/more`, `leavewar/inputgate`, `multi-sqn-fixread16`, `m4decide`, `oilaward-half` and `changelines-lw`.

## 6. D4182

Accept row 11 as the joined plan directs. The Microsoft build returns before this Logout route. Correcting the misleading comments and supplying the existing `flushSync` justification does not add a web-only behavioural repair. Do not add another Logout check for this accepted harm.

I found no other demonstrated exclusively web-only repair in R1–R5. Keep the damaged-week explanation under D4273. The posting-at-midnight check concerns shared posting behaviour.

**Rulings:** None made. The bid split and the two button/exit exceptions above need explicit resolution.

**Not checked:** No completed trial execution, browser, phone, type-check, build or full suite. No app or existing test changed. Scratch material only in `copy/raptor-port/src/zz-plan-d1/`.
