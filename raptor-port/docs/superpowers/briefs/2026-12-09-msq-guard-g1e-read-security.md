# G1 fix round 4 — the blind SECURITY read (his D1411)

I read an exported copy of `5254ed037` (D:/raptor-work/325/rc5), blind: no handoff block, no other reader's report, nothing
outside rc5 and my scratch folder. No handoff block was pasted into my context.

**My one question:** can this change let anyone do, see or keep something their rights do not allow — or stop someone
doing what their rights DO allow?

## Verdict

**No security finding in this change.** Every new "still" check is the same test as the check that already sat after
the closing. Each one is now judged before anything closes, so a press that will no longer go through closes nothing.
None of them refuses a step the person is still allowed to make, and none lets through a step they may not make. The
reasons given for the callers that take no "still" hold, with one small limit noted under 4 (not a finding). One
proof test was run (three runs, each adding a check) and then deleted. A side observation from before this change is under 5. It is not filed as a finding.

## 1. Each new "still", checked against the check it stands in front of

| Door | `still` | The check after the closing (the belt) | Same test? | Can it refuse an allowed step? |
|---|---|---|---|---|
| Clash line (Chrome.tsx 335) | the Leave War's role is admin | `goClashWar`: the same role test | yes | No. The clash strip is drawn only for that same role (Chrome.tsx 670, 689), so anyone who could press it passes. |
| New-period window's Create (WarSheet.tsx 75–76) | `!createWarProblem(name,start,end)` | `createWar` → `createWarProblem` | yes, the same function (store.ts 6642, 6667) | No. `createWarProblem` keeps createWar's tests in the old order: role, name, backwards, overlap. `overlapping` reads only start and end (engine/wars.ts 70), so `{start,end}` gives the same answer `makeWar(...).period` did. The role is tested first, so a member is never told which period his dates hit. |
| Schedule's "Create the period" (interactions.ts 1936–1938) | `canEditSched() && !createOilPeriodProblem(yr)` | `if (!canEditSched()) return` + `createOilPeriodFor` | yes. `createOilPeriodFor` is now `createOilPeriodProblem ?? createWar` (sync.ts 453–463) | No. Its refusals up front are the same toasts `go` gave before. |
| Pick (pick.ts 87, 127) | default `mayRead(u)` | `afterAsk`: `u===UNIT \|\| !mayRead(u) \|\| refuse(...)` | yes on rights. "Not saved" is left out, as his D2594 rules. | No |
| Bell road (belltap.ts 95–96) | `ownPageMayBe(u)` | the tap is run again from its first check, `!ownPageMayBe(u)` → 'no' | yes | No |
| Member-view switch (store.ts 990–992) | `maySwitchViewHere() && isAdmin() === toMember` | `afterSwitchAsk`: `!maySwitchViewHere() \|\| isAdmin() !== toMember` | yes, the exact opposite | No. Both ways checked: in the member view `isAdmin()` is false, which matches `toMember` false. |

- **Where the Tracker judges it** (core.js 159–160): after his answer, before `cancelGestures`, Save or Discard. A false
  still is a Stay: nothing saved, nothing discarded. "Save them" acting as a Stay takes away no right. The chart edits
  stay unsaved and he can still save them with the Tracker's own Save button. That save would anyway go through the
  Tracker's own gate (`saveForQuestion` → `persistSyl`, "In the member view the gate always refuses").
- **The road waiting on another question** (role.js 124–128): `still` is judged before its own question is drawn, and is
  handed on to it (`trackerSwitchAsk(to, back, still)`). I checked it and found nothing.
- **The war's role is the right role.** Every source of the Leave War's role is the role in force (store.ts 840, 896,
  910, 1385: `lwSetRole(isAdmin() ? …)`). A demotion reaches the war before the card is answered (the change's own tests
  show `roleOf()==='member'` and `lwState().role==='member'` after `notify`).

## 2. The slim "Back to Approvals" bar

LeaveWarPage.tsx 129: `mode === 'bar' && admin && <SlimBar />`. `admin` comes from the Leave War store itself
(`useSyncExternalStore(subscribe, () => getState().role === 'admin')`, with `subscribe` imported from `./state/store`).
That is the same test as the Approvals page beside it (line 125). SlimBar is drawn nowhere else (the only use is line
129). `setApprMode('bar')` is set only from ApprovalsPage.tsx 406 and Matrix.tsx 4645, both admin-only roads. I checked
it and found nothing. The guard bit armed by `mode === 'bar'` (line 89) shows nothing.

## 3. The callers the roll-call says need no "still": is each reason true?

- **The Period picker** (Chrome.tsx 232): true. `selectWar` (store.ts 6557) has no rights test. The picker lists
  `getState().wars` unfiltered to every role (Chrome.tsx 108, 236–240). A change of squadron or person drops the card as
  Keep editing (ui/discard.ts 44–47: `s.who !== me() || s.unit !== UNIT`).
- **Approvals' "+N pending"** (ApprovalsPage.tsx 471): true. An admin made a member while the card stands: on Discard the
  war switches (a view anyone may have), and the Approvals page is not drawn for him (LeaveWarPage.tsx 125; Chrome's
  effect sets the mode off). Nothing beyond his rights is shown.
- **The bell line about the other war** (sync.ts 1847): true. `ownPageRefused('leavewar')` is judged first. `go`
  re-derives the war and puts the rest through the page door. What can still stop it after the closing is "Not saved",
  his ruled case.
- **The landing on his own squadron** (store.ts 166): true while `home` stays the same. `home` is read once, before the
  question (`myUnit(todayIso())`), so the reason holds unless his home changes while the question stands (midnight, or a
  posting landing that day). That is a theoretical edge outside this change, unproven, and not filed.
- **askBeforeEntering's `trackerSwitchAsk`** (pick.ts 50): true. A search finds no caller.

## 4. Every caller of the closing helpers, not only the roll-call's

`closeAsADoor` / `closeNamedForm` / `closeWarAll` are called only from sheetask.ts 83 and 107, ui/guard.ts (the doors'
own closing, after their checks) and ui/logout.ts 69–77. Signing out is never a matter of rights. I also read the other
callers of `askDiscardAt` / `askDiscard` / `askSheet`:

- **No rights step after the closing:** UsersPanel 2772, 2851, 2874, 2881 (each re-checks through `latest` / `canOpen`
  / `openWork` before acting), SquadronsPanel, DaysWindow, FloatWindow, EventSheet, Sheet.tsx 564 and 738, OilTracker
  540. In each, the closing is itself the press (a tap outside, ✕) or the step is re-validated.
- **Re-run their whole check order first:** doorwait `discardFirst`, `setPage`, `enterForLine`, topstate, undo-wire.
- **The day list's helper (DayList.tsx 181–195, 204):**
  - Move's Discard runs `flushOf(id)`. That saves through `setRequestWords`, whose first line is
    `canEditRow(state.role, state.viewer, personId)` (store.ts 3674).
  - The move's drop writes through the store's own tests.
  - Opening another award's editor writes nothing.
  - I checked these and found no write beyond rights.

The roll-call's limit (tidiness, not a finding): it proves a `still` is written on the call, not that the `still` is
the right test. `still: () => true` would pass it.

## 5. Proofs

**sec5-held-war.test.tsx** (in D:/raptor-work/325/reads5/security-scratch; copied in, run, deleted).

**What I tried to break:** the new-period window's `still` reads only the role in force. The commit gate also requires
the actor's level in the loaded war's squadron (perms.ts 2140–2143). So I tested a right that is lowered rather than
taken.

**Setup:** Hunter picks 149 (his Plan), so his pages and the war are 149's. He opens "Selected days" on a 149 man (Kes,
10–11 Feb) and types two boxes, opens the new-period window for 2031, and presses Create. The card stands. Saber then
lowers his Plan of 149 to View (`setGrant(..., 'view')`, ok).

**What happened:**
- The app took him home at once: the schedule in view, his pages and the war all became 142.
- The card was dropped as Keep editing, by the stale rule (the squadron in view moved).
- No period was made. The `still` was never reached. **This change: no hole.**

**Side observation (from before this change, not this change):** the "Selected days" panel for Kes stayed open over
142's war, after the war had changed to 142's. Kes is not on that war. It still showed his figures and every action.
Pressing LL twice gave "Nothing could be written. Those cells are already holding leave or a medical." The grid had no
entry for Kes before or after. So nothing was written into the wrong squadron. The panel did show, for one more moment,
a 149 man's figures that he had seen just before (the same shape as the slim bar's "one more draw"). I do not file it:
it is outside this change, nothing could be written, and whether that panel should close when the war changes squadron
is a question for the war-swap design. The host may want to put it on the backlog.

**The change's own tests, run one file at a time (`--maxWorkers=2`):**

| Test file | Result |
|---|---|
| msq-guard-pick-rights.test.tsx | 10 passed |
| msq-bell-recheck-after-ask.test.tsx | 6 passed |
| msq-guard-discard-warswitch.test.tsx | 46 passed |
| msq-guard-rollcall.test.ts | 72 passed |

## 6. Explicit negatives

I checked each of the following and found nothing:
- a `still` that refuses a step the person is allowed (all six above);
- a `still` that passes a step the person may not make;
- `createWarProblem` against `createWar`, line by line;
- `createOilPeriodProblem` against `createOilPeriodFor` (and the HolidaysPanel callers 190 and 383, whose results are
  unchanged);
- the slim bar drawn for a member;
- a member learning about another period from an overlap message (the role is tested first);
- the Ctrl+Z / Ctrl+Y hold under the Input window's sheets, which is released on cleanup (AskCard.tsx 218–221), with the
  hook called unconditionally (InputWindow.tsx 198, no early return before it). It blocks only keys and text undo while a
  sheet stands; no right is lost;
- the `MoveChip` type change (passes the event only);
- a door in sync.ts or ApprovalsPage that shows or writes beyond rights;
- a `still` that could throw. None of them reads anything that throws. Tidiness only: if a `still` did throw inside
  core.js, the rejection is read as "go on" (role.js 116 `() => true`) with the edits neither saved nor discarded.

## Tidiness note (filed, not fixed)

1. **Is every changed line needed?**
   - Mostly. `goClashWar`'s role belt (Chrome.tsx 349) now repeats a `still` judged in the same synchronous turn. It is
     harmless and kept on purpose.
2. **Is anything said twice?**
   - The "THE PRESS JUDGED…" explanation is written out at length in sheetask.ts, core.js, role.js, pick.ts and
     belltap.ts.
   - `asSaber` is copied three times across the new tests.
3. **Could it be simpler?**
   - The roll-call could also assert, per caller, the name of the function its `still` calls. That would catch a
     `still: () => true`.
   - core.js could catch a throwing `still` as a Stay rather than leave it to the rejection road.

Rulings: none this session (a read only).
