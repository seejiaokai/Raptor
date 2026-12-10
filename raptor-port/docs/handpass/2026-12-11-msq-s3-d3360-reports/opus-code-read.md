## Fresh, blind Opus code read: D3360 and D3363 (the slide on Admin → Display at the doors), commit 11834c722

**What I read.** The brief only, under `D:/raptor-work/344/`. I did not read the HANDOFF block or the builder's evidence sheet, and no handoff block was pasted into my context.

I read the commit whole and the code around it:
- `ui/guard.ts`: `closeOpen`, `useGuardOpen`, `closeNamedForm`, the table and `setDiscardAsk`
- `state/guard.ts`
- `state/pick.ts` and `state/doorwait.ts`
- `state/store.ts`: the page door, the landing, `switchRoleView`, `stepPage`
- `state/belltap.ts`
- `state/undo-wire.ts`: `squadronRefusal`, `undoPress`, `rerun`
- `undo/timeline.ts`: `globalUndo` and `globalRedo`
- `ui/topstate.ts`, the whole of `openNotice`
- `ui/AdminPage.tsx` (the keyed Display), `ui/DisplayPanel.tsx`, and every production caller of the Undo engine, the pick and the view switch

I also read the full rows of D3360, D3363, D3400, D3359, D3349, D2594, D2825, D3368, D2627, D2731, D3364 and D3413.

**Proof tests.** Three tests, kept at `D:/raptor-work/344/bell/opus-read/zz-opus-proof.test.tsx`. I copied them into `src/ui/`, ran them with `npx vitest run` (3 of 3 passed; each passing test proves a claim below), then deleted the copy. `git status --short` is back to exactly `?? raptor-port/.tmp/` and the builder's uncommitted sheet.

---

### Finding 1 (important): under "Not saved", a bell line that goes through keeps the slide, while an Undo drops it

**Concrete failure (proved, P1 and P2).**
- Setup: a save has failed elsewhere, so "Not saved" stands. Saber is on Admin → Display, opens 149 and slides its Colour.
- He taps his own account's bell line.
  - D2594 refuses only a bell line *to another squadron*, so this line is not refused. It goes through: it is marked read and no refusal note is said.
  - But 149 stays open with its slide. That breaks D3363: a bell line drops the slide.
- Same setup, but he presses the top bar's Undo of a step that keeps the squadron ("+ New squadron" 151). The Undo goes through and the slide is dropped (P2).
- So two doors that both go through under "Not saved" disagree. The same applies to a holiday line opening the OIL list over Display: the list opens and the slide stays.

**Cause.** `ui/topstate.ts`, `lineDropsSlide(o)`: `if (!refusalAt('line', '', o)) dropSlide()`.
- `refusalAt` is answered by `ui/guard.ts guardAsk`. That returns the "Not saved" refusal whenever "Not saved" stands, whatever the door or squadron.
- So the check asks "would *a* line be refused?", not "was *this* line refused?".
- It is never needed anyway: every `read()` caller runs only after its door let it through. A refused line returns earlier, in `enterForLine` (refused) or `ownPageRefused`.

**Also untrue as a result:**
- The new test "under 'Not saved' a bell line is refused and closes nothing" (`ui/msq-s3-display-doors.test.tsx`). The account line it taps is not refused: it is marked read. The test never checks that the line stays unread or that a note was said, so it pins the wrong behaviour.
- The same false claim appears in the comment above `dropSlide` and in the `ui-contracts.md` Admin → Display paragraph: "never while 'Not saved' stands (D2594: a refusal closes nothing)".

**Fix, step by step.**
1. `ui/topstate.ts`, `openNotice`: change `const read = (): void => { lineDropsSlide(o); markNoticeRead(n.id) }` to `const read = (): void => { dropSlide(); markNoticeRead(n.id) }`. The branches named in Finding 2 are separate.
2. Delete `function lineDropsSlide`, and remove `refusalAt` from the `../state/guard` import line.
3. Rewrite the comment above `dropSlide`. Strike "and nothing stands refused for 'Not saved' (D2594 — a refusal closes nothing)". Say instead that a line or Undo that "Not saved" refuses returns before it reaches here, so it closes nothing.
4. In `ui/msq-s3-display-doors.test.tsx`, replace the last test with two:
   - **(a)** Under "Not saved", a 149 line tapped while 142 is in view. It is refused: one note is said, the line stays unread, and 149 stays open.
   - **(b)** Under "Not saved", his own account's line. It is read, no note is said, and the slide is dropped. Test (b) fails on today's code, as P1 shows.
5. In `docs/ui-contracts.md` (Admin → Display), replace "— never while 'Not saved' stands (D2594: a refusal closes nothing)" with "— a line or an Undo refused under 'Not saved' (D2594) closes nothing".

---

### Finding 2 (important, a clash between rulings nobody named): a line that opens nothing now drops the slide, but D3368 says his open work is kept

**Concrete failure (proved, P3).**
- Saber, on Admin → Display, slides 149's Colour.
- He taps a bell line of the squadron in view whose input has since been deleted.
- The line is read, "That input is gone" is said, and he stays on Display — but 149's slide is dropped.
- D3368 (6 Dec 26, "as recommended"): "a bell line that opens nothing (its input since deleted) takes him nowhere — he stays where he was with his open work kept, the line read, 'That input is gone' said."
- D3363 (also 6 Dec, a lower number): "a bell line" drops the slide.
- The build follows D3363 here without naming the clash. D90 and D201 require a clash to be named, and the later ruling followed or the case put to him where it is unclear.

**Cause.** In `ui/topstate.ts`, `openNotice`, three places now call `read()`, and so `dropSlide()`, for a line that opens nothing:
- the first branch, `if (lineOpensNothing(n)) { read(); … 'That input is gone' … }`;
- the belt `if (!row) { read(); HOOKS.toast('That input is gone') … }`;
- the `gone` re-run after a wait, which reaches the first branch again.

**Fix, step by step.**
1. Put the clash to him as one card. Saber slides 149 on Display, then taps a line whose input was deleted:
   - **A (recommended):** the slide is kept, as D3368 has it for open work. D3368 is the later of the two and speaks of exactly this line.
   - **B:** the slide is dropped, as D3363's "a bell line".

   Also ask, or record as a reading, whether his own account's line (D2309: "a tap on it opens nothing") falls under D3368's "opens nothing". The builder's test uses that very line as the example that drops the slide.
2. Until he answers, follow the later ruling. In the `lineOpensNothing(n)` branch and the `if (!row)` branch, call `markNoticeRead(n.id)` instead of `read()`.
3. Add a test: an input line whose input is gone, tapped on Display, leaves 149 open. That is P3 inverted.
4. Write the clash and his answer into the full rows of D3363 and D3368.

---

### Pre-existing, not counted as a finding of this change

- **Closing first, refusing later (Undo).** In `undo/timeline.ts`, `globalUndo` and `globalRedo` run `squadronRefusal`, which runs `closeOpen` for a step that takes the squadron in view. After that come `snap`, the second conflict check and `applyRestore`, any of which can still refuse. A refused Undo can therefore have closed open work, the slide now included. This dates from KR-4 and affects every row; the new row only joins it.
- **A squadron leaving the Display list.** In `ui/DisplayPanel.tsx`, `openUnit` filters out a squadron gone from his list, but the `open` state is not cleared. Once `openUnit` is null, the handed closer is removed too. If the squadron leaves the list by a road that is not a door (another session's change), then comes back, the old slide reappears with Save lit. On every door road in this change, `dropSlide` or `closeOpen` runs before the re-render, so it does not show there. I did not prove a press that reaches it, so it may be a route only typed code reaches (D2955).

---

### Explicit negatives: checked, nothing found

- **The pick: the top bar's list (`SquadronMenu`) and the ☰ menu (`Drawer`).**
  - It goes through `pickSquadron`, then `closeThenEnter`, then `closeOpen`, which closes the row through its handed close (`handed && CLOSERS.has`).
  - A refusal under "Not saved", a save it waits for, Keep editing on a "Discard what you typed?" card, and the Tracker's Stay all return before `closeOpen`. Nothing is closed.
  - Picking the squadron already in view is a no-op and leaves the slide, which is correct: the pick did not happen.
- **The view switch: the name badge, the ☰ menu's line and the Input window's chip.** All go through `switchRoleView`, then `closeThenSwitch`, then `closeOpen`. Refusals close nothing.
- **Bell lines that change the squadron.** `enterForLine` runs `closeOpen` only after the refusal, the save wait, the card and the Tracker's question. A refused line returns `'refused'` with the line unread, nothing closed.
- **Same-squadron lines that open a page or an Admin section.**
  - Posting lines, Plan lines and the bell's access request open Admin → Users through `openAdminUsers`. Admin then re-keys DisplayPanel (`key={onScreen('display')…}`), so it unmounts and the slide goes.
  - Input lines and SANS lines leave Admin through the page door, which also unmounts it.
  - `ringAsks` with Keep editing leaves the line unread and the slide in place.
- **The holiday line on the same squadron.** `ownSquadronFirst` then runs `read()`, which drops the slide, and the OIL list opens over Display. Correct, apart from Finding 1.
- **The bell's own taps.** The OIL tap goes to Inputs and the bug-report tap goes to Help, both unmounting Display. Opening the list and "Notifications cleared" are not doors and leave the slide, which I judge correct: D3363 names "a bell line".
- **Undo and Redo: the top bar, the board (`SchedBoard`) and the Events window (`EventsSheet`).**
  - All go through `globalUndoEngine`, then `undoPress`, then `runUndo` or `runRedo`.
  - `r.ok` means the step was taken. Every refusal returns `ok: false`, and so does a card that stands (`UNSAID`).
  - A Discard re-run runs the same body, `runUndo`, so the slide is dropped exactly once the step goes through. Keep editing leaves it.
  - The OIL Earn boundary undoes nothing and drops nothing.
  - There is no keyboard shortcut for Undo outside the Tracker.
  - `probe-bridge` calls the engine raw, a route only typed code reaches (D2955).
- **Timing.** `dropSlide` runs inside the click handler, or inside `offCaret`'s timeout, before React re-renders. So the counted state, `workOn`, still reads the slide and `closeNamedForm` reaches `setOpen(null)`. The Undo of "+ New squadron" 151 with 151 itself open was also safe.
- **"No note" and "no question."**
  - The row has no `form`, so `formsAtRisk`, `countAsks`, Logout's ask and the Undo's `stepAtRisk` never name it.
  - Its close is `setOpen(null)` alone: no toast, no write.
  - Save and Reset are untouched and are not Undo steps (D2731 Q3d).
- **What the new closes could disturb.**
  - `closeNamedForm('dispslide')` touches only that row.
  - The named closer installed in `DisplayPanel` is the same function `UsersPanel` installs.
  - The Tracker, the bell list, other Admin pages' open rows and the Leave War's sheets are untouched.
  - The focus rule: on a desktop the pressed control keeps the keys; on a phone there are no keys to lose.
- **Load order.** `setNamedFormCloser` runs when DisplayPanel loads. The whole-app tests load the app the same way, and it is a function declaration, so no load-order fault.
- **Excluded by the brief.** No finding rests only on data already stored (D56). No scheduler who is not an admin (D785). No screen-reader finding.

---

### Tidiness note (filed, not fixed — D489)

1. **Duplicated:** `setNamedFormCloser(closeNamedForm)` is now installed in two modules, `UsersPanel.tsx` and `DisplayPanel.tsx`. One installer, loaded with the shell, would do. Also, `lineDropsSlide` repeats a check the callers of `read()` already guarantee (Finding 1).
2. **Untrue names and comments:**
   - the `dropSlide` comment's "and nothing stands refused for 'Not saved'";
   - the `ui-contracts.md` clause "never while 'Not saved' stands (D2594: a refusal closes nothing)";
   - the test title "under 'Not saved' a bell line is refused and closes nothing" (the account line is read, not refused).
3. **Left that nothing calls:** nothing new. The `refusalAt` import in `topstate.ts` serves only `lineDropsSlide`, so it goes with Finding 1's fix.
