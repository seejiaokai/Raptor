## Blind read of the Undo row fix round (X1–X7), `git diff 727d6d6ce 1299c61f2` — Fable

Two findings are proven by failing unit tests, one is unproven and needs a browser, and the rest of the round reads sound. I did not run any browser test, so X1, X2, X3 and X7 are judged by reading only.

What I ran:
- `src/leavewar/undoland.test.ts`: 14 of 14 green on the fix.
- `src/state/undo-wire.test.ts`: 55 of 55 green on the fix.
- My own failing tests, kept outside the repo in `C:/Users/User/AppData/Local/Temp/claude/s/391592383352/scratchpad/t376/` (`rule.test.ts`, `bal.test.ts`, `vitest.config.mts`). No repo file was changed.

---

### Finding 1 (medium, new in this round — X6's fix reaches too far): a weekday rule undone on the Leave War jumps the grid to the rule's first day, and can switch the period

**Steps (desktop 1536 at 125%, or phone 402):**
1. Leave War, ⚙ → Calendar → tap a weekday heading ("Every Wednesday").
2. Save a rule "from 7 Jan 26", or Remove one that started months ago.
3. Look at November, where the rule's Wednesdays are on screen.
4. Press Undo or Redo.

**What the screen does:** the grid jumps to 7 Jan 2026. If a later period (say 2031) is in front, the period itself flips back to 2026, though every Wednesday on screen was the change.

**What it should do:** nothing should move. The change is already in view (D672), and before this round nothing moved. D670 (2) and X6 name "a day's class", not a weekday's rule. The Inputs calendar already treats a rule as shown on every month from its start (`landingOf`, `at >= want`).

**Cause:** `raptor-port/src/state/undo-wire.ts`, `snapView`. The new condition `from === 'leavewar' && land.also.includes('leavewar')` takes every flying-plan step that is not a figure, and `flyDateOf` gives a rule its `from` date. The new `warHolding` / `selectWar` lines then switch the period on that date.

**Fix:** in the also-on-the-war branch, ask a day only for a `flyday:` step. A `flyrule:` step asks nothing, as before the round, unless the grid is taught "any of its weekdays from `from` in view".

**Failing test** (same setup as `undoland.test.ts`; both cases fail on `1299c61f2`):
```ts
it('a weekday rule undone on the war: nothing asked, the period kept', () => {
  setPage('leavewar')
  setFlyRule({ wd: 3, cls: 'night', from: '2026-01-07' })
  focusDay('2026-11-04'); const n = ask().seq
  expect(globalUndo().ok).toBe(true)
  expect(ask().date).toBe('2026-11-04')      // got '2026-01-07', soft
  expect(ask().seq).toBe(n)
})
it('…with another period in front, the period is not switched', () => {
  setPage('leavewar')
  createWar('Next', '2031-01-01', '2031-12-31')
  const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
  setFlyRule({ wd: 3, cls: 'night', from: '2026-01-07' })
  selectWar(next)
  expect(globalUndo().ok).toBe(true)
  expect(getState().currentId).toBe(next)    // got 'y2026'
})
```

---

### Finding 2 (low, new in this round — X5's fix; may be his call): the period switches under Balances or Approvals

**Steps:**
1. Give an OIL award, or place approved leave, dated in 2026.
2. Pick the 2031 period and open Balances (or Approvals).
3. Press Undo on the Leave War.

**What the screen does:** Balances stays up, but the period under it flips to 2026. "DAYS TAKEN IN …" and the people listed change. On Approvals the filter, the date picker and an armed "Approve all" go with the period.

**What it should do:** the round's own comment says that pressed on the war while he reads Balances, nothing moves. Before the round, nothing did for these steps. A bid's step already switches the period this way (`loadContext`), so this may be acceptable; it should be a decision, not an accident.

**Cause:** `snapView` calls `selectWar(war.period.id)` before knowing whether the grid is, or will be, in front.

**Fix:** switch the period only when `from !== 'leavewar'` or the grid is the page showing (`lwPage() === 'grid'`). Otherwise leave the period alone, as the soft ask is already dropped there.

**Failing test** (fails on `1299c61f2`):
```ts
it('an award dated in another period, Undo pressed on Balances: the period stays', () => {
  setPage('leavewar'); const pid = getState().people[0].id
  createWar('Next', '2031-01-01', '2031-12-31')
  const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
  selectWar(next); setBalancesUp(true)
  expect(grantOil([pid], 1, '2026-02-10', 'walk')).toBeNull()
  expect(globalUndo().ok).toBe(true)
  expect(lwPage()).toBe('balances')
  expect(getState().currentId).toBe(next)    // got 'y2026'
})
```

---

### Finding 3 (low, not proven — a browser case for the re-walk): desktop, day panel dragged to the foot

**Steps (desktop):**
1. Open the day panel and drag it down so its foot is within 40 px of the window's foot.
2. Undo a bid of a man whose row is wholly on screen, at the height of the panel but beside it.

**What I expect the screen does:** the page scrolls his row up above the panel, though his row and changed cell were visible.

**What it should do:** stay still, as D672 says for a row in view.

**Cause:** `raptor-port/src/leavewar/ui/cellring.ts`, `bringRowIntoView`. The sideways-overlap test `panel.left < r.right && panel.right > r.left` is always true for a grid row, which is as wide as the whole table. The board's test this was copied from measures one box.

**Fix:** count the panel only on a phone (`phoneLayout()`), where it is a foot sheet, or test overlap against the changed cell.

**How to show it:** in the browser, with the panel resting at the foot-right, read `scrollY` before and after an Undo of a row at mid-panel height; it should be equal.

---

### The three questions

**1. Does each of X1–X7 close?**
- **X1 (note):** closes as read. A visible row returns before the note is measured; a row from below rests above it. `noteTop` was moved word for word.
- **X2 (phone day panel):** closes as read, including the extra room for the last row, cleared when the panel shuts. That room is added whenever a `.lwday` element exists, even where the panel was not counted; harmless.
- **X3 (no nudge near the edges):** closes as read. The decision uses the true edges; the 8 and 16 px margins apply only to where a moved row rests.
- **X4 (two men, one pass):** closes; the unit tests are green.
- **X5 (another period picked):** closes at the store level only, apart from Finding 2. That the grid then lands on the day and the row after the switch is not pinned by any browser test; worth one case in the re-walk.
- **X6 (class, and an absence filed on Inputs):** closes; both asked softly, the absence with its man. It over-reaches to weekday rules (Finding 1).
- **X7 (old search and a folded group):** closes as read. A folded or off-roster man starts no search; a fold, a new ask (quiet included) and leaving the page end one.

Do the added tests fail without their fix? By reading, yes for X3 (2 px gaps against the old 8 and 16) and for the X6 absence test. The X7 browser test only fails without the fix if the unfold lands inside the old 4-second search; a slow run could pass it falsely.

**2. Did the round break anything that worked?**
- Scheduler Board landing: unchanged.
- A step with no man: moves nothing up or down, and now also stops an older search.
- The Undo and Redo keys: untouched.
- The period shown after an Undo, and a row in view moving: only the three findings above.

**3. Anything half-done?**
- No timer or search outlives its page.
- No landing runs twice.
- A period switched by the landing is not switched back if the step is then refused by the late conflict check in `timeline.ts`. This is rare, and the older period switch for bid steps does the same.

**Tidiness (one line):** the round deleted the dated "why" comments on the approved-leave landing in `undo-wire.ts` and wrote its new comments in a terser style than the files around them; `ringCell` still keeps its own older measure of top and foot.
