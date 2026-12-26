## Blind read of fix round X1–X7 (`git diff 727d6d6ce 1299c61f2`), Opus seat

I changed nothing in the repo. My proof tests ran as scratch files outside the repo, in `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/rt/` (config `cfg.mjs`, the leavewar project's settings with the repo as root). The texts are below. I ran no browser test and not the full suite. Unit files I ran: `undoland.test.ts` 14/14, `undo-wire.test.ts` 55/55, `boardland.test.ts` 59/59, all green.

### Findings, most serious first

**F1 — Regression from X6: undoing a weekday's class rule on the Leave War moves the grid even when the rule's days are on screen (D672, D670 (2))**
- **Steps** (desktop or phone):
  1. Set "every Thursday is night from 5 Nov" (a weekday rule).
  2. On the Leave War, scroll to December, where the rule's Thursdays show their class.
  3. Press Undo, or Redo.
- **What the screen does:** the grid jumps sideways to 5 Nov, the rule's first day. Before this round nothing moved.
- **What it should do:** stay put. The change is in view, because every December Thursday drops its class. The Inputs calendar already handles this case (`landingOf`, the `flyrule` branch: `at >= want`).
- **Cause:** `state/undo-wire.ts` `snapView`. The new condition `from === 'leavewar' && land.also.includes('leavewar')` sends rule steps down the war's landing. For a `flyrule:` row, `flyDateOf` returns `rule.from`, and the soft ask only checks that one column. A step setting several days' classes has the same weakness: it lands on the earliest day even when later changed days are in view.
- **Fix:** for a `flyrule:` step pressed on the war, ask no day when any day the rule covers (weekday `wd`, `from`..`until`) is in the drawn view. Otherwise ask its first covered day. A simpler fallback is to skip the ask for rule steps pressed on the war, as before this round.
- **Failing test** (`rule.test.ts`; same set-up as `undoland.test.ts`; it fails on 1299c61f2 and would pass on 727d6d6ce):
  ```ts
  it("a weekday's rule undone on the war while a later Thursday of it is on screen: the grid is not asked to move (D672)", () => {
    setPage('leavewar')
    setFlyRule({ wd: 4, cls: 'night' as any, from: '2026-11-05' })
    focusDay('2026-12-10')
    const n = ask().seq
    expect(globalUndo().ok).toBe(true)
    expect(ask()).toEqual({ date: '2026-12-10', soft: false, seq: n })
  })
  // received { date: '2026-11-05', soft: true, seq: 2 }
  ```

**F2 — X5's period switch also runs while Balances or Approvals stands over the grid (lower; host to judge against the Balances builder's rule)**
- **Steps:**
  1. On the Leave War, give an OIL award in the 2026 period.
  2. Pick the 2031 period and open Balances.
  3. Press Undo.
- **What the screen does:** the period switches to 2026 under Balances, which now shows another period's people and figures. The grid stays hidden and the soft ask is dropped (`Matrix` returns when `lwPage() !== 'grid'`), so the change undone is still not shown. Before this round nothing moved.
- **What the code's own rule says:** the comment kept in `snapView` reads "Pressed on the Leave War while he reads Balances, nothing moves (the Balances builder's 4)". Approvals has the same shape.
- **Cause:** `snapView` calls `selectWar(war.period.id)` whatever `lwPage()` is when `from === 'leavewar'`.
- **Fix:** skip the period switch when `from === 'leavewar' && lwPage() !== 'grid'`, the same condition under which `Matrix` drops the ask.
- **Failing test** (`bal.test.ts`):
  ```ts
  createWar('Next','2031-01-01','2031-12-31'); grantOil([pid],1,'2026-02-10','walk')
  selectWar(next); setBalancesUp(true)
  expect(globalUndo().ok).toBe(true)
  expect(lwPage()).toBe('balances')
  expect(getState().currentId).toBe(next)   // received 'y2026'
  ```

### X1–X7, checked
- **X1** (note) closes. The in-view decision ignores the note and only a moved row rests above it, matching the board. `noteTop` moved word for word and the board's 59 tests are green.
- **X2** (phone day panel) closes in the code: the panel counts as the foot only when the row fits above it, and the last row gets padding while the panel is up.
- **X3** (margins) closes: in view is decided on the true edges (pinned dates, scroll strip, slim Approvals bar), and the 8 / 16 px margins apply only to where a moved row rests.
- **X4** (one pass) closes for inputs over two men. A war record's cell still keeps its own man and day.
- **X5** closes, including the data: my `x5.test.ts` checks that undoing and redoing the award and the approved leave after a period switch inside the Undo writes the right records and keeps the steps. Passes.
- **X6** closes for a single day's class and for an absence filed on Inputs. A weekday's rule is broken, see F1.
- **X7** closes: the search ends on a fold, a new or quiet ask, or leaving the grid, and is never started for a folded or absent man. Turning SANS on later cannot start an old search, because that man is not in `people`.
- **Do the new tests fail without the fix?** The new unit test (absence filed on Inputs) fails without the fix: neither branch is reached. Each of the 4 browser tests targets behaviour the old code had (margins of 8 / 16, no note, no panel, a 4 s search), so all should fail on the old code. I did not run them.

### Nothing broken
The board's landing, a row already in view, the column jump, and a step with no man (holiday, event) are all unchanged.

Tidiness (filed, not fixed): the end-of-grid padding is added whenever any day panel is open, even one that did not count as the foot, and is removed only when the panel closes. The period switch happens before the restore, so a restore refused at its second check leaves the period switched.
