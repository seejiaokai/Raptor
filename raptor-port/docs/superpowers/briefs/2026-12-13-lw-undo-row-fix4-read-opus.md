## Blind read of fix round 4 (`git diff ae65de20f 1a477df46`), Opus seat

I changed no repo file and wrote nothing into the repo. I ran no browser test and not the full suite. I ran two single unit files on the branch tip:
- `src/ui/msq-guard-discard-warswitch.test.tsx`: 70 of 70 passed. This includes the 4 new tests: a bid or holiday in another period under the Required panel, and a bid under Balances or Approvals.
- `src/leavewar/undoland.test.ts`: 19 of 19 passed.

### Findings, ranked
**None.**

### The questions

**1. Does each of L1 and F4 close?**

**L1 closes.** The 2 switches now share one check, `canLandOnWar` in `state/undo-wire.ts`. One is `loadContext`'s war branch, which runs first, from `undo/timeline.ts snap`. The other is `snapView`'s.
- **Balances / Approvals:** pressed on the Leave War with either page up, the period never changes.
- **Typed work:** the period never changes while any counted Leave War form holds work that the restore does not close. Selected days is still the one form asked about, through `stepAtRisk`, and the restore closes it.

Checked by reading the code, case by case:
- **Change saved while its year is off screen.** I checked that the changes are written back by the period's own id: `applyLwRecord` writes `lw.cell` and `lw.war` by war id, never by the current period. So Undo or Redo still goes through with the year off screen.
  - The other checks behind it also read every period, not just the one in front:
    - the "day open for bidding" check (`setLwDayOpenProbe`, through `warHolding(getState().wars, …)`);
    - `restoreBlocker`;
    - `warDayRefusal`.
  - The new tests prove this for a bid and a holiday.
- **Events:** an event is stored on the period's own record (`lw.war`), so the same step context covers it. Same path as holidays; no test of its own.
- **Required figures:** they are stored in the settings-wide record (`lw.config`), so they carry no war context. They only reach `snapView`'s check, which rounds 2–3 had already guarded.
- **Undo and Redo:** both are covered by the new tests.
- **Desktop and phone:** both run the same code. No branch depends on size.
- **Every kind of war form:** the check is the one rounds 2–3 proved across the 12 forms plus Required. The new test proves it again here with the Required panel.
- **A step pressed from another page:**
  - `loadContext` skips the Balances/Approvals condition, because the page pressed from is not the Leave War. No Leave War form is open off its page: the guard asks at a page change. So the step's period is still brought forward and shown, as before.
  - `snapView`'s rewrite behaves exactly as before. Same returns, same order, and `showWarGrid` is still called only from another page.
- **Do the tests fail without the fix?** Yes, by reading. Before round 4, `loadContext` called `selectWar(ctx.warId)` unconditionally for any bid or holiday step. That flips the period to the next year (y2027), and every new assertion expects this year's (y2026) to stay. The earlier readers ran this exact scenario red on `ae65de20f`. I did not re-run it red myself: that would need a second checkout, which the brief rules out.
- **The roll's reason.** The rewritten "must not" row for `undo-wire.ts` (still 2 calls to `selectWar`) is now true.

**F4 closes.** `probes/perf-port.cjs` `boot` now waits for `#vWeek .day` to be attached after the sign-in submit, instead of a fixed 0.9 s.
- On the port, that selector exists only once the session is set, because `App.tsx` renders the shell only when someone is signed in.
- `boot` is shared with the read-only reference app. I checked that the reference also draws `#vWeek .day`: its sign-in ends with `go('viewsched')`. So the reference side cannot hang on it.
- I did not run the probe.

**2. Did these rounds break anything rounds 1 or earlier got right?**
- **X1–X7:** nothing found.
  - Round 4 touched only `loadContext`'s war branch and an exact refactor of `snapView`'s two returns. X1–X4, X6 (`lwLandingOf`, `flyDateOf`) and X7 are untouched.
  - X5 (the step's own period brought forward when nothing stands in the way) holds in both places: with no form and the grid up, `canLandOnWar` returns true and the period switches.
- **R4's "leave the period alone".** Yes, it now does this in more cases.
  - **With a form holding work.** A bid, holiday, event or period-dates step in another period is now undone or redone off screen, with only the "Undid: …" bubble. Before round 4 it was shown, at the cost of the form. This is the case already parked for his call, widened from awards and approved leave to every war step. It is not silent, so I do not rank it.
  - **Same on Balances and Approvals, with no form.** The period no longer moves under the page. Balances matches the rule kept in the code ("nothing moves while he reads Balances"). On Approvals, the change still shows indirectly: the "+N pending in JAN – DEC 27 ›" count changes. Not ranked; noted for the host.

**3. The probes.** Only when the check starts changed. No expectation, ceiling, metric or timing was touched. The later fixed waits (600 ms, 300 ms) are unchanged. A sign-in that never finishes now times out red, where before the probe ran on regardless. That is stricter, not looser.

### Style (one line)
`canLandOnWar`'s comment names only "a bid or holiday". Events and period-dates steps take the same path, and it could say so.

### Files
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/state/undo-wire.ts` (`canLandOnWar`, `loadContext`, `snapView`)
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/undo/timeline.ts` (`snap`, which runs before the restore)
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/leavewar/state/store.ts` (`applyLwRecord`, `lwStore.write`)
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/src/ui/msq-guard-discard-warswitch.test.tsx` (the new tests; the roll row)
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/probes/perf-port.cjs`
- `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6/raptor-port/reference/scheduler.html` (its sign-in draws `#vWeek .day`)
