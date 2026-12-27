**Blind Fable read — the Leave War's Undo row landing, fix round X1–X7 (`git diff 727d6d6ce 1299c61f2`)**

Two findings, both reproduced with failing tests, both in the neighbours of X6 and X5. I found nothing wrong in X1–X4 or X7 by reading, but no browser test was run, so the on-screen half rests on the code alone.

What I ran:
- `src/leavewar/undoland.test.ts`: 14 pass.
- `src/state/undo-wire.test.ts`: 55 pass.
- A scratch test outside the repo, `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/t/read.test.ts` (with its own `vitest.config.ts` beside it): 3 fail, 1 control passes.

No repo file was changed.

---

## Finding 1 (medium) — an Undo of an "every weekday" rule, pressed on the Leave War, now throws the grid to the rule's start date and can switch the period

**Steps (desktop 1536 or phone 402):**
1. Set "every Friday, no flying, from 6 Mar 2026".
2. On the Leave War, look at June, where the Fridays the rule coloured are in view.
3. Press Undo, then Redo.

**What the screen does:** the grid jumps sideways so 6 Mar sits at the left, on Undo and on Redo. The period variant is worse: with a rule from 4 Dec 2026 and the 2031 period in front (which the rule also colours), Undo switches the war back to 2026.

**What it should do:** D672 / D670 say the screen stays when the change is in view. Before this round nothing moved here at all; X6 was meant to add "a day's class", which is one day.

**Cause:** `raptor-port/src/state/undo-wire.ts`, `snapView`. The new branch `from === 'leavewar' && land.also.includes('leavewar')` takes `flyDateOf(entry)`. For a `flyrule:` step that returns the rule's `from`, the first day of an open-ended run. X5's new `warHolding` / `selectWar` then acts on that date too.

**Lesser neighbour, same cause, not tested:** several days' classes set in one step land on the earliest day only. If that day is out of view while the others are in view, the grid still jumps.

**Fix:** in that `also` branch, ask only for a single-day class (`flyday:`). For a `flyrule:` step make no ask and no period switch, as before the round. A rule-aware "is any affected day in view" check is a separate job to file.

**Failing tests (both red on `1299c61f2`):**
```ts
it('every Friday from 6 Mar, he looks at June on the war: Undo and Redo do not ask for March', () => {
  setPage('leavewar')
  expect(setFlyRule({ wd: 4, cls: 'nf', from: '2026-03-06' }).ok).toBe(true)
  for (const step of [globalUndo, globalRedo]) {
    focusDay('2026-06-05')
    expect(step().ok).toBe(true)
    expect(ask().date, step.name).not.toBe('2026-03-06')   // received '2026-03-06'
  }
})
it('a rule from Dec 2026 also colours 2031; the 2031 period in front stays in front', () => {
  setPage('leavewar')
  createWar('Next', '2031-01-01', '2031-12-31')
  const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
  expect(setFlyRule({ wd: 4, cls: 'nf', from: '2026-12-04' }).ok).toBe(true)
  selectWar(next)
  expect(globalUndo().ok).toBe(true)
  expect(getState().currentId).toBe(next)                  // received 'y2026'
})
```
(Same set-up as `undoland.test.ts`; `setFlyRule` comes from `../state/flyplan`.)

---

## Finding 2 (low-medium, needs the host's call) — X5's period switch also fires while Balances or Approvals stands in the grid's place

**Steps:**
1. Give an OIL award dated 10 Feb 2026.
2. Pick the 2031 period.
3. Open Balances (the same holds for the Approvals page) and press Undo on the Leave War.

**What the screen does:** Balances stays up, but the period under it changes from 2031 to 2026, so the page he is reading is swapped.

**What it should do:** the code's own comment in `snapView` says "Pressed on the Leave War while he reads Balances, nothing moves", and the grid's effect deliberately ignores a soft ask while `lwPage() !== 'grid'`. The period switch ignores that guard. If the host reads D672 as "the change is out of view, so bring its period forward", this is intended; then the comment and a test should say so.

**Cause:** `undo-wire.ts`, `snapView` — `selectWar(war.period.id)` runs unconditionally before the `from !== 'leavewar'` test.

**Fix:** skip the switch when `from === 'leavewar' && lwPage() !== 'grid'`.

**Failing test (red on `1299c61f2`):**
```ts
it('Balances up on the war, another period picked: Undo of an award moves nothing', () => {
  setPage('leavewar')
  const pid = getState().people[0].id
  createWar('Next', '2031-01-01', '2031-12-31')
  const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
  expect(grantOil([pid], 1, '2026-02-10', 'walk')).toBeNull()
  selectWar(next); setBalancesUp(true)
  expect(globalUndo().ok).toBe(true)
  expect(lwPage()).toBe('balances')
  expect(getState().currentId).toBe(next)                  // received 'y2026'
})
```

---

## Not findings, but not shown closed — for the re-walk

- **X12, the folded 17 px move on a phone:** the round's fold test starts with the page at the very top, where an upward move cannot show. With the group folded the row was never drawn, so the old row search could not have caused that move, and X7's fix does not obviously explain it. Measure it from a scrolled-down page (about 590) on phone 402: fold his group, press Undo, compare the scroll position before and after.
- **X7's browser test is time-dependent:** without the fix it fails only if the unfold comes within 4 seconds of the Undo. I could not run it.
- **Desktop day window dragged onto the foot:** in `cellring.ts` `bringRowIntoView`, the sideways-overlap test uses the whole row, which is as wide as the grid, so it is always true. A narrow day window resting within 40 px of the foot then counts as the foot for every row, even when the changed cell is clear of it. To show it at desktop 1536: drag the day window to the bottom-right, put a man's row level with it with his changed cell at the left, press Undo — the page moves.

## Questions 1–3, by reading

- **X1–X3 (`cellring.ts`):**
  - "In view" is now decided on the true edges before any margin and before the note, so a row already in view never moves for the note.
  - The pinned-dates measure is the same in both pinning modes.
  - The Scheduler Board's note measure moved to `ui/toast.ts` word for word.
- **X4:** date and man now come from one pass, and the red test is green. Cell, award, holiday and event steps read the same as before.
- **X5 / X6:** closed for the named cases (tests green), apart from the two findings above.
- **X7 and Q3 (anything left half-done):**
  - The search is ended on a fold, on leaving the page, on any new ask and on unmount.
  - The kept row for a hidden grid is not wiped early.
  - No landing runs twice; a period switch and its ask land in one draw.
  - The extra room at the grid's foot is cleared when the day panel closes.

**Tidiness (file, not fix):** `bringRowIntoView` adds the foot room whenever a `.lwday` element exists, not only when the panel was counted as the foot; and `_lwPersonOf` is now just a wrapper over `_lwLandingOf`.
