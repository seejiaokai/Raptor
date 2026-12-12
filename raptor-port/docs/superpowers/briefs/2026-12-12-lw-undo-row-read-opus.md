## Blind code read: D672's row on the Leave War (commit 5edc2a912), fresh Opus reader

**How I read.** I read READ-BRIEF.md whole, then CHANGE.diff, then the touched files around each change with their callers: undo-wire.ts snapView / landingOf / lwDateOf, store.ts focusDay / selectWar, Matrix.tsx (the focus effect, jumpTo, the on-screen listener, the pinned date row, the manning bubble), cellring.ts, LeaveWarPage.tsx, lwnav.ts, toast.ts, boardland.ts, 02-shell.css (doze), chrome.css and matrix.css. No handoff block was pasted into my context. Note for the host: the copy's top folder still holds `HANDOFF.md` and `HANDOFF-NEXT.md`, although the brief says they were taken out. I did not open either. I opened nothing outside D:/raptor-work/375/rc.

**Nothing was run.** The copy has no packages installed. I wrote two proof tests at D:/raptor-work/375/rc-opus-scratch/row-reveal-proofs.spec.ts. To run them, paste them at the foot of raptor-port/e2e/leavewar.spec.ts, which supplies their imports and helpers, then run `npx playwright test e2e/leavewar.spec.ts -g "BLIND READ"`. Both should fail on 5edc2a912.

---

### F1 (medium): a row that Undo brings up from below lands under the "Undid: …" note
- **Setup:** the existing e2e setup. As admin, put an LL on 9 Feb for the grid's last man, then scroll the page to its top.
- **Action:** press Undo on the war. A phone shows the worst of it; a desktop shows it too.
- **What he sees:** the page comes down and his row stops with its bottom 16 px above the screen's foot. Every Undo raises its "Undid: …" note at the same moment (undo/timeline.ts line 1234 calls `showBubble`, and undo-wire.ts line 965 turns that into `toast`). The note is fixed at `bottom:26px`, about 38 px tall, z-index 540, and holds about 3 s.
  - The row is about 20–28 px tall, so its upper half sits behind the note.
  - On a phone the note runs the full width less 12 px a side, so it covers the callsign and the changed day together.
  - On a desktop it covers the middle columns.
  - So the change he pressed Undo to see is half-hidden for as long as the note shows.
- **Cause:** `bringRowIntoView`/`rowBand` (cellring.ts) count only the window's foot and the slim bar. The board fixed this same fault on 11 Nov 26 (re-walk W1, ui/boardland.ts lines 255–263, `noteTop`). The e2e's `rowPlace` checks only the window's foot, so it cannot see the overlap.
- **Fix:**
  1. Move `noteTop(screenFoot)` out of ui/boardland.ts into ui/toast.ts as an exported `noteTopOnFoot(screenFoot)`, the same body. Have boardland.ts import it.
  2. In cellring.ts `bringRowIntoView`, change only the downward branch, `else if (r.bottom > bottom)`, to:
     - `const note = noteTopOnFoot(window.innerHeight)`
     - `const foot = note != null && note < bottom && note - 8 - top > r.height ? note - 8 : bottom`
     - `window.scrollBy(0, r.bottom - foot)`
  3. Leave the in-view test itself alone. As on the board, a row already in view stays where it is, under the note or not (D672).
  4. Add proof F1 to the e2e beside the new test.

### F2 (low): a row wholly on screen is still nudged by up to 16 px (bottom) or 8 px (top)
- **Setup:** phone size. Scroll so a man's row has its bottom 6 px above the screen's foot (wholly on screen), with an LL of his on a day in view.
- **Action:** press Undo.
- **What he sees:** the page jumps up about 10 px, although his row was in view. D672 reading (6) defines in view as wholly on screen and clear of the top bar.
  - The same happens at the top: a row within 8 px under the pinned date row is moved down.
- **Cause:** `rowBand` adds the resting margins (`+8` at the top, `-16` at the foot) to the band, and that same band is used to decide whether the row is in view.
- **Desktop is different:** there the 15 px scroll strip fixed at the foot (`.mx-hbar`, z 81) really does cover that place, so moving the row is right. That is why proof F2 is phone-only.
- **Fix:**
  1. Have `rowBand` return two bands: `seen = { top: pinnedBottom, bottom: innerHeight - bar - hbarH }` and `rest = { top: seen.top + 8, bottom: innerHeight - bar - 16 }`.
     - `pinnedBottom` is `Math.max(h.bottom, barFoot + h.height)` (or `barFoot` when there is no head).
     - `hbarH` is `document.querySelector('.mx-hbar')?.getBoundingClientRect().height ?? 0`.
  2. In `bringRowIntoView`, return early when `r.top >= seen.top && r.bottom <= seen.bottom`. Otherwise scroll against `rest`, as now.

### F3 (low to medium, missing call sites): war changes that never get the vertical move, and some that get no move at all
- **(a) Steps that only pass through the war.** An absence filed on Inputs counts on the war; landingOf gives it `primary:'inputs'` with `also:['leavewar']`. A day's class (flyday class, or a weekday's rule) gets `primary:'inputs'` with `also:['leavewar']` too.
  - **Setup:** file an LL on Inputs for the grid's last man on 9 Feb. Open the Leave War, at January and its top.
  - **Action:** press Undo on the war.
  - **What he sees:** the leave is taken back on 9 Feb, out of view sideways and below. Nothing moves: no column, no row.
  - **Cause:** snapView stays on the war because of `also`, but only `land.primary === 'leavewar'` ever calls `focusDay`.
  - The column half is older than this change. D670 (2) explicitly names "a day's class" among what Undo lands on the war for. D672's row now makes the gap wider.
  - **Fix:** in snapView, after `land.then()`, add a branch: when `CURPAGE === 'leavewar'` and `land.also.includes('leavewar')`:
    - for an input step, take the date from `lwDateOf(entry, false)`'s input half (the earliest changed day of a war-counting input) and the person from that same input's first named man;
    - for a day's class, take the date from `flyDateOf(entry)`.
    - Then call `focusDay(date, row ? { ifHidden: true, row } : { ifHidden: true })`.
- **(b) The war's own rows that are not men.** Required figures and Available rows (the Manning block) and the Event rows lie above the roster. Undo of a Required figure, with the page scrolled down among the men, moves the column only, and the figure row stays above the screen.
  - This is a missing site under D672's "everywhere". Whether this job should cover it is the owner's or the host's call.
  - **Fix:** generalise `row` into a selector target. Pass `fly-row-<id>` for flyrun/flyday figure steps and `event-row-<line>` for event and holiday steps where the line is known. Leave a folded Manning block as nothing moves, as in (b) of the targets.

### F4 (low): a step that changes several inputs can pair one man's row with another man's day
- **Setup:** an admin's move covering two men's approved leave in one step (`moveRecords` with absences of two people). A's leave is 10–12 Feb, B's is 3–4 Feb, and A's input is written first.
- **What happens:** `lwDateOf` returns the earliest changed day over all inputs (3 Feb, which is B's). `lwPersonOf` returns the first counting input in the step's order (A). The grid lands A's row on B's day, where A's cell did not change, and B's row may stay out of view.
- **Fix:** compute both from one pass. Have the input half of `lwDateOf` also record whose input (`namedOf(r)[0].p`) produced the chosen `changed` (or `first`) day, return `{date, person}`, and use that pair in snapView instead of calling `lwPersonOf` separately for the input case.

### Smaller notes (not findings)
- **The 4-second look.** A row that is not drawn (folded group, SANS off) is searched for over 4 s. If he unfolds the group or turns SANS on inside that time, the page jumps to the row then.
- **A dozing page measures wrongly.** It keeps stale boxes; 02-shell.css says its insides do not read 0×0. So `wrap.width === 0` in `revealRow` cannot detect it, the same as the existing [LW-DOZE-GUARDS] item. I found no ordinary order of actions that reaches it, because the page switch and the focus effect commit together.
- **Date-less steps.** Balances typed in the person window or on Balances, grades and openings have no date, so `row` is never sent and nothing moves even when his row is out of view. Whether D672 covers these is the owner's to decide; the existing comment calls it deliberate.

---

### Targets
- **(a) Supported.**
  - `rowBand` takes the larger of the grid's date-row bottom and the top bar's foot plus the date row's height. The pinned copy is the same single `headerRow` at the same zoom, so the heights match.
  - `.topbar` resolves to the Shell's bar, which comes before `#page-leavewar` in the page, so the Leave War's own static `.topbar.lw-top` is never picked.
  - Caveat: the resting margins also decide in view (F2).
- **(b) Supported.**
  - `rosterSequence` skips folded groups, and a SANS man with SANS off is not in the roster, so no `row-<id>` exists. The look gives up after 4 s, and nothing moves up or down; the column still moves sideways.
  - Caveat: unfolding inside those 4 s jumps the page.
  - Unfolding instead, as one scenario designer wanted, is the owner's to decide.
- **(c) Supported.**
  - `takeFocusRow` empties the ask at the very top of the effect, before the `focusQuiet` and `lwPage() !== 'grid'` returns. `hiddenRowRef` is set only on the hidden-wrap path beside a kept jump, and every later `jumpTo` clears it.
  - Leaving and closing Approvals or Balances goes through LwBody's own `scrollTo(gridYNow)` and never replays the row.
  - The dropped ask does not stop a look already running from an earlier Undo. That look cannot measure a hidden grid, because `hidden` means display:none and a zero box.
- **(d) Supported** for one cell, one award and one input: `namedOf` leaves out placeholders, and a lone ALL AVAIL gives no row. Caveat: F4 for steps across several inputs.
- **(e)** What the code does with each:
  - The slim Approvals bar is counted (76 px, read at effect time and again when the grid shows).
  - The passing note is not counted (F1).
  - The manning bubble is not counted. In practice it is already gone, because the Undo tap or any key, Control included, clears it (Matrix lines 1742–1760), and an Undo raises none.
  - An open window is not counted. On a phone the day panel `win-lwday` rests at the foot, so a row brought up from below lands behind it; `panelLift` already measures this panel for the bubble, and it can join F1's fix. Modal sheets hold the keyboard and their scrim covers the top bar.
  - Move mode's banner ends with the Undo (the `histEpoch` effect).
  - The desktop's 15 px scroll strip is covered by the 16 px margin.

### Explicit negatives
I checked the following and found nothing wrong:
- **Whose row each kind of step names:**
  - war records (`lw.edit`, `lw.decide`, `lw.move`, `lw.clear`, `lw.file`, `lw.ack`, `lw.approve`): the man in the cell id's second-last part, the same record `lwDateOf` reads, so the man and the day always match;
  - OIL awards (`lw.award`, the ledger): `personId`, including on a deleted award;
  - leave approved on the war (`lw.placeApproved`, `moveApproved`, `removeApproved`, `deleteApproved`, `reqmeta`): the input's first named man;
  - holidays and events: none;
  - steps that name no man (`lw.open`, `war`, `config`, `label`, `oilpolicy`, `postouts`, `current`, `grades`, `balLock`, `availrow`, `reqname`): none. Several of these also have no date, so nothing is asked;
  - Required figures: none.
- **Order of actions:**
  - Undo then Redo; several fast presses: each newer ask ends the older look (generation counter; `jumpTo` and the in-view path both stop it).
  - Pressed on Inputs: the e2e path; snapView's showWarGrid, and the next-frame look running after LeaveWarPage puts back where he was (`savedY`).
  - The war switched: selectWar runs before snapView's own focus ask, which wins.
  - The grid hidden then shown: the kept jump and row are replayed after `jumpTo`.
  - A reload: the Undo history lives in memory only.
  - The day clock's ask clears a pending row ask, which is harmless.
  - A first visit's landing overriding an Undo's landing needs a war step made with the war never visited, and I found no such path.
- **Other:**
  - `takeFocusRow` matches by date.
  - `focusRowAsk` is declared like `focusOpenAsk`, and focusDay is never called while the store file is first loaded, so the declaration order is safe.
  - No vertical scroll elsewhere undoes the move: jumpTo scrolls sideways only, and the Shell's scroll to the top skips the Leave War.
  - The unit tests match the code's behaviour.

### Tidiness note (filed, not fixed)
1. **Duplicated:**
   - `apprMode() === 'bar' ? 76 : 0` now appears three times in Matrix plus once in ringCell. The 76 deserves one named constant.
   - `rowBand` repeats the pinned-row and top-bar sums that Matrix's `barFoot`/`pin` already make, and the e2e's `rowPlace` copies them a third time.
   - `stopRowLook(); revealRow()` in the in-view branch: `bringRowIntoView` already bumps the counter, so the stop only matters when there is no row.
2. **Misleading:**
   - `lwPersonOf` was inserted between lwDateOf's own heading comment ("the date an LW closure touched (lw.cell id = …)") and `lwDateOf`. That comment now sits above `lwPersonOf`'s heading and describes the wrong function.
   - cellring.ts's header still describes only the day ring.
3. **Doing nothing:**
   - `rowBand` is exported but only used inside cellring.ts.
   - The outer `Math.max(barFoot, …)` in `rowBand` is redundant whenever the date row exists.
   - jumpTo's hidden branch sets `hiddenRowRef.current = null` just before `revealRow` sets it again. This is harmless; the line only matters for asks that carry no row.
