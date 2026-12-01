<!-- saved by chat 226 (1 Dec 26) as returned: the security reader (D1411), its own scope, a blind code read of PR 875 at 58a80fb (brief: 2026-12-01-lw-small-226-read-brief.md) -->

SECURITY READ — the day-window change (base 37a6ea3 → head 58a80fb), scope D1411. Read-only; no file changed.

## Summary
No role gains a door it did not have on base. The two permission gates named in the brief behave exactly as they did on base, for every row. I have one low-severity finding. It is about how a member's own leave is charged against his balance, not about one person reaching another's data. I also note one older gap that this change does not touch.

## Main result: takenWindow(row) gives the same answer as base's inputWindow(row).win for every row
I checked this by reasoning through the code. I did not run it, because the copy has no installed packages.
- **The only new branch in inputWindow** is `isLeave(type) && w[0] <= 720 && w[1] >= 721 && rowPortion(row) !== 'full'`. It returns `real: [w[0], w[1]]`. For a leave, takenWindow returns `real` first.
  - Base returned `win: [w[0], w[1]]` for the same row, because six hours from before noon ends by 18:00. That is the same window.
  - Every other leave never gets a `real`, so takenWindow returns the same `win` as base.
- **Medical rows:** isDownchit is grp 'med' and isLeave is grp 'leave', so the two never overlap. takenWindow returns `.win`, the same half base used.
- **Courses, overseas duty and other kinds:** they return `.win`, unchanged.
- **Start at exactly 12:00:** realWin turns 720 into 721, so the new branch does not fire and the row falls through as on base.
- **Overnight leave across noon:** it is always longer than six hours, so it counts as a whole day and falls through to the base path.

What this means for each gate:
- **sync.ts warLeaveAdds**, and the two callers that use it (perms.ts warUnitViolation's A7 probe, and sync.ts warDayRefusal): same output on head as on base for any change. A member cannot change an approved leave's hours so that the gate reads a different window. The gate still reads the typed hours, never the counted half.
- **person-delete.ts replaysApproval** (Redo of a deleted or posted-out man's approved leave): winsOn is built from takenWindow, so it gives the same result as base.

## Finding S1 (low; a member's own balance; any member)
**Splitting one long leave across noon now charges half a day where base charged a whole day.**
- **Door:** the Inputs page, filing leave for himself. His own leave is in reach through canEditRow, and through the commit gate's own-input rule. No admin step is needed.
- **Steps:** a member files two leaves on the same day, for example 00:00–08:59 and 09:00–15:00. Their typed hours do not overlap.
  - The clash check passes on both base and head: forbiddenPair and the inputgate check both read the typed hours, and two leaves in one morning at different times are allowed (owner, 20 Sep 26).
- **Base:** 09:00–15:00 counted as both halves (round-out), so the day was charged one whole day.
- **Head:**
  - 09:00–15:00 counts as the morning: it is six hours, and its middle is 12:00.
  - 00:00–08:59 is wholly in the morning.
  - payerFor finds no leave counted in the afternoon, so the day is charged 0.5. `away` also shows him available all afternoon.
  - He is absent 00:00–15:00, 15 hours. Filed as one leave, that would be a whole day (more than six hours).
- **The afternoon mirror:** 09:01–15:01 (middle 12:01, the afternoon) plus 15:02–23:59 gives 15 hours charged as one afternoon.
- **The new reach:** up to three hours past noon (the end of a counted-morning leave is at most 15:00), or before noon for the afternoon case. Base already charged any leave wholly inside one half as that half, whatever its length.
- **Rules involved:** this touches the open question the code itself names (payerFor's comment: how two short leaves in one half are charged together is "open and put to him"), and the reading READING D3031. So it may be a policy question rather than a bug.
- **Exact fix, if he rules that the six-hour rule applies to a man's day as a whole:**
  - In dayview.ts dayView, before the charges loop, work out the union of `winsOf(c)` over `payers`.
  - If that union touches both halves and covers more than 360 minutes, let payerFor take for the uncharged half any payer with `realIn(c, half) > 0`, not only `minutesIn(c.win, half) > 0`.
  - Apply the same widening to `amAway` and `pmAway`, using `winsOf`.
  - Add a test for this split pair, plus the 09:01–15:01 + 15:02–23:59 mirror.
- **Otherwise:** add this case to the open question to put to him.

## Negatives: each gate and door checked, nothing found
- **inputgate.ts sickCutsLeave:** now reads `winsOf(c)[0]`, the typed hours, which is what base's `c.win` was for a leave. A medical cuts the same hours as before.
- **inputgate.ts vet:**
  - The clash pairs use forbiddenPair, which was already on `winsOf`.
  - The leave-over-recorded-work note moved from `c.win` to `winsOf(c)`, which is the typed hours, as on base.
  - Nothing is refused or allowed differently.
- **inputgate.ts replaceBids:** already claims `winsOf(c)`, the typed hours. An across-noon leave replaces exactly the bids it replaced on base.
- **barsWrite and heldWhy (the bid-approve refusal):** both use forbiddenPair and winsOf. No change.
- **Changing or removing approved leave:**
  - decideApprovedWhy, doorMoveApproved's 'occupied' check and warLeaveFor all read `c.win`, so for an across-noon leave they now read the counted half.
  - All of them sit behind `canDecide(state.role)` ("Only an admin can change approved leave"). A member cannot reach them.
  - The commit gate's rule that never lets a member set the war-approved mark (`lw`, `lwMoved`, `lwBy`, `lwAt`, `lwU`; perms.ts inputBreach and warPlacerForged) is untouched.
- **leaveInputAt** (the remarks editor's lookup, which now matches on the counted half): what it writes still goes through canEditRow and the gate. Nobody gains reach.
- **counters.ts and leaveyear.ts** (a man's own pending requests left out of his balance): these are calculations, not permission checks.
- **Chrome.tsx "+ New period":**
  - Still drawn only for `role === 'admin'`. It only moved from the last line to the first.
  - The sheet's ask is still taken only for an admin.
  - store.ts createWar still refuses any role but admin ('forbidden').
  - A member's list has no such option, and cannot select it.
- **What one person sees of another:**
  - DayList now prints the typed hours from `wins`. On base it printed the same typed hours from `c.win`, so no new detail is shown.
  - The `wins` field on a leave's entry carries the hours the same viewers already saw.
  - Who sees which day list, and the remarks gating, are unchanged.
  - matrixrowparts and personleave show only the part of the day (morning, afternoon, whole day).
- **The Approvals page (approvals.ts):** draws a man's own requests in halves only. Not affected.

## Older gap, not caused by this change and not a finding of it
- **What happens:** the commit gate lets a member's own change keep the war-approved mark (`lw`) on his approved leave even when he changes its hours. perms.ts inputBreach only checks that the mark equals the one before.
- **Where it is stopped today:** only by the Inputs page window (ui/inputedit.tsx about line 1457: `delete r.lw` when the leave changed and the person is not an admin).
- **This change:** behaves the same here as base. It only changes how such a retimed leave is charged.
- **Suggested fix if the host wants it filed:** in inputBreach's war-approved block, refuse a member's put where `b.lw` and `f.lw` are both set and the leave itself changed (`leaveKey(b) !== leaveKey(f)`: type, dates, all day, half, start or end).