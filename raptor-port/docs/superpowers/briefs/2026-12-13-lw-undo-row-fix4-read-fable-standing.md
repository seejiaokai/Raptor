# Narrow blind read of fix round 4 (Fable, standing seat) — `ae65de20f..1a477df46`

**Verdict: L1 and F4 both close. No fault found. One behaviour change on Approvals needs his call (A1) — it is the answer to your question 2.**

What I ran: `npx vitest run src/ui/msq-guard-discard-warswitch.test.tsx` — 70 passed, the 4 new cases among them. Everything else is by reading. I did not run the new tests against the old code (that needs a repo edit); "fail without the fix" below is by reading, and matches the host's earlier red run.

## Question 1 — do L1 and F4 close?

**L1 closes**, for Undo and Redo, both sizes (the code has no size branch), and a step pressed from another page.

- **One shared test, both switches.** `canLandOnWar` in `state/undo-wire.ts` is now asked by `loadContext` and by `snapView`. Both read the same page (`CURPAGE` before the landing moves it), so they cannot disagree within one press.
- **`snapView` is unchanged in behaviour.** I checked the rewrite branch by branch against round 3: no date, Balances or Approvals up, the same period, another period with a form, another period without one, a date in no period. All the same.
- **Each kind of war form.** The test counts every open Leave War window that reports boxes, at one box or more, or one marked "always". That covers Required, the bid window, the day list's award edit, the counter form, event and presets, manning, rename, open dates, new period and the OIL tracker's parts. Selected days is left out on purpose: the Undo's own question already covers it.
- **Off-screen restore holds.** A bid goes back by its own period id, and a holiday and an event live in the period's own record. The refusal check before a restore also reads by period id, not the period in front.
- **The new tests fail without the fix.** A January bid and a January holiday both name their period, so the old `loadContext` switched to 2027 and each `war() === 'y2026'` line fails. The holiday case is a true test of `loadContext`, not of round 2's `snapView` guard.
- **From another page.** The page test does not apply and no counted form is open (the page door closed them), so the step's period still comes forward and the grid is put in front — X5 intact, including when the Leave War was left on Balances.

**F4 closes.** `probes/perf-port.cjs` `boot` now waits for the signed-in week. The same `boot` signs in to the original app too; there the week is drawn in the same turn as sign-in, so the wait returns at once and cannot hang.

## Question 2 — anything broken, anything now left out of view?

**X1–X7: nothing broken.** Round 4 touches none of the note, the phone's day panel, the edges, the single pass, the day-asking or the search fold.

**A1 — for his call, not a code fault. On Approvals, a change in the other period used to be shown and is now left out of view.**

- **What a person does** (admin, Leave War → Approvals, either size): on JAN – DEC 26 he approves or refuses Ranger's bid, taps "+1 pending in JAN – DEC 27" so Approvals lists 2027, then presses Undo.
- **Before round 4:** the period came back to 2026 with Approvals still up, and Ranger's bid reappeared in the list in front of him.
- **Now:** Approvals stays on 2027. The bid goes back to pending in 2026, unseen. He is told "Undid: …" and the "pending in JAN – DEC 26" button changes, nothing else. Redo is the same.
- **The rule:** D672 says the screen moves to a change that is out of view. The kept line "pressed on the Leave War while he reads Balances, nothing moves" was written for Balances. Extending it to Approvals' period is the order's reading — and Approvals lists one period at a time, so the period is what that page shows.
- **Cause:** `canLandOnWar`'s first line (`from === 'leavewar' && lwPage() !== 'grid'` → no switch), now applied in `loadContext`.
- **Not covered by the parked item:** that one is about a form holding work; here no form is open.
- **If he wants it shown:** let `loadContext` switch when Approvals is up and no counted form holds work, keeping Balances as it is. The cost is that Approvals' lit lines and dots for the period left would reset.
- **A test that would fail today under that reading** (written, not run): in the round's own `it.each(['balances','approvals'])` case, the approvals row expecting `war()` to be `'y2027'` after Undo with `lw-tab-approvals` still selected. Today's test pins the opposite.

Balances has the same shape (its figures follow the period), but his kept line covers it — not raised.

## Question 3 — the probes

Only when it starts; nothing a check proves is loosened. The wait fails loudly if the week never comes, where the fixed 0.9 s went on regardless. Total settle before timing is shorter (the 0.9 s is gone, the 0.6 s and 0.3 s remain), which can only make the speed ceilings harder to pass. Warm-up rounds are still thrown away.

## Side notes (not findings)

- An open Required panel with nothing typed stays up over the other year after any quiet period switch, the Period picker's included. It is older than these rounds and the same at every door.
- The roll-call's new reason for `state/undo-wire.ts` is true for both calls; the count of two period switches there still holds.
- Nothing else imported `lwPage` through `leavewar/sync`, so dropping the re-export is clean.
- Style, one line: the comment above `canLandOnWar` says "a bid or holiday", but it guards every step that names a period (events, opening dates).

## Files read

- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/state/undo-wire.ts`
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/ui/msq-guard-discard-warswitch.test.tsx`
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/probes/perf-port.cjs`
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/leavewar/sync.ts`
- Beside them: `src/undo/timeline.ts`, `src/undo/derive.ts`, `src/state/guard.ts`, `src/ui/guard.ts`, `src/leavewar/state/store.ts`, `src/leavewar/ui/lwnav.ts`, `sheetask.ts`, `ApprovalsPage.tsx`, `FlyRows.tsx`, `Matrix.tsx`, and `reference/scheduler.html`.

No repo file changed or written.
