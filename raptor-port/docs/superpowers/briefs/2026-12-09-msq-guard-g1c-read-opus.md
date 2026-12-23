# G1 second fix round — blind code read (fresh Opus)

I read an exported copy of `73697db78` (branch `claude/msq-s1-guard-6ae5e1`), blind. I opened nothing outside `rc3` and my
scratch folder, and no handoff block was pasted into my context. I changed no file in `rc3`. Each proof test was copied into
`rc3/raptor-port/src/__proof__/`, run on its own, then deleted. `git status` in `rc3` is clean. The proofs are kept in
`D:/raptor-work/325/reads3/opus-scratch/`.

Rulings read in full: D3349, D3613, D3413, D3436, D3442, D3446, D3492, D2825, D2594, D2627, D1626, D2176, D642, D641, and
the "Discard what you typed?" lines on the People & accounts page. The open readings on D2176, D3413 and D642 are treated
as readings waiting for him, not as findings.

## Findings, most important first

### F1 (medium; proven) — "+ New period" Create throws away "Selected days" with two boxes typed and asks nothing. Item 7 misses this road at the Period picker itself.

- **Where:** `raptor-port/src/leavewar/ui/WarSheet.tsx:72` (`if (made) { selectWar(made.period.id); focusDay(start) }`).
  The same unguarded call is at `raptor-port/src/ui/interactions.ts:1923` (the schedule's "Create the period" →
  `leavewar/sync.ts:460 showPeriodOf` → `selectWar`). I found that second road by reading the code; I did not press it.
- **Why it loses work:** any change of the war on screen drops the panel's selection. The effect at
  `leavewar/ui/Matrix.tsx:655` (`setSel(null)` keyed on `period.id`) does it, so the half-day pick and the remarks go.
  Item 7 put `askWarSwitch` in front of three roads: the picker's other lines, the bell line and the clash line. It missed
  the picker's own "+ New period" line (`Chrome.tsx:231` → `setMaking(true)` → WarSheet → Create → `selectWar`). The new
  period sheet opens raised over the panel, which is non-modal and stays up under it.
- **Concrete failure (proof `proof-warswitch-roads.test.tsx`):**
  - Setup: Hunter on 142's Leave War with JAN – DEC 26 on screen, "Selected days" open over a man's 20–21 Jul, AM picked
    and "Family trip" typed (two boxes; the premise is asserted).
  - Action: the new-period sheet is opened with dates (by the Days ask; "+ New period" opens the same sheet), then Create
    is pressed.
  - Observed: `{"card":false,"panel":false,"war":"war-2028-01-01-2028-12-31","remarks":null}`. No question was asked; the
    panel and its two boxes are gone. The premise that the panel was still open under the sheet just before Create was
    asserted and held.
- **The rule broken:** his D3349 says a form of two boxes is never lost silently at any way of leaving it. The coordinator's
  own reading for the picker in item 7 says a press on the page that closes the panel asks.
- **Fix, step by step:**
  1. In `WarSheet.tsx create()`, before `createWar`, find the other Leave War windows' counts that ask. Use
     `warSheetCounts()` filtered by `warSheetKeyOf(c) !== <this sheet's own panel>` and by `sheetCountAsks(c)`. The war
     sheet's own count must be left out: Create is its Save, so asking about the war sheet itself would be wrong.
  2. If any asks, raise `askDiscard({ forms: <one per asking count, named by sheetFormName(<its panel>)>, at: <the Create
     button> })`.
     - On Keep editing: create nothing and return.
     - On Discard: close every Leave War window except the war sheet, inside `closeAsADoor`, then run today's create
       path.
     - Asking before `createWar` means Keep editing leaves no new period behind.
  3. In `interactions.ts` (the `[data-mkperiod]` branch), wrap `createOilPeriodFor` + `showPeriodOf` + `setPage` in
     `askWarSwitch(<the year's war differs from the one on screen>, mkp, () => { …today's body… })`. Carry the answer
     into `setPage('leavewar', { discard: [...] })` so the page door does not ask again.
  4. Check `leavewar/ui/ApprovalsPage.tsx:468` ("+2 pending in JAN – DEC 27 ›" → `selectWar`) the same way. I did not
     check whether "Selected days" is still mounted while Approvals is shown. If it is, wrap it as the picker is:
     `askWarSwitch(e.warId !== period.id, e.currentTarget, () => selectWar(e.warId))`.
  5. Add a roll-call test that lists every `selectWar(` call outside tests and gives each a has-it / must-not cell. Today
     there are eight: `sync.ts:462` and `:1814`, `ApprovalsPage.tsx:468`, `Chrome.tsx:232`, `:339` and `:347`,
     `WarSheet.tsx:72`, `undo-wire.ts:137`. A new war switch then cannot be missed again.

### F2 (low–medium; proven) — one bell line can raise two questions, and the first Discard is carried out even when the second answer stops the press

- **Where:** `raptor-port/src/leavewar/sync.ts:1832–1834` (`askWarSwitch(...)`, then `enter` → `setPage('leavewar', …)`).
- **Concrete failure (proof `proof-warswitch-twocards.test.tsx`):**
  - Setup: "Selected days" has two boxes typed on the Leave War. That window is kept across a page change (D3442
    reading 8). He then moves to the Inputs page and changes both boxes of "Default window".
  - Action: he taps a bell line about his leave in JAN – DEC 27, the other war.
  - Observed:
    `{"first":"Selected days","second":"Default window","afterFirst":{"panel":false,"war":"y2026","page":"inputs"},"end":{"card":false,"panel":false,"war":"y2026","page":"inputs","unread":true,"defwin":true}}`.
  - So the first card names only "Selected days". Discard closes it at once. Then the page door raises a second card for
    "Default window". Keep editing there stops the press: he stays on Inputs, the war is not switched and the line stays
    unread, yet "Selected days" is already gone.
- **The rules broken:**
  - D3349: "one question comes first".
  - D3436: "One press, one question", the shape his Logout ruling names.
  - D3413 137 A / 140 A: Keep editing means the press is not made. Here the half of the press he did not keep editing
    has already happened. The pattern is the one item 11 fixed for the pick ("closed for a pick that never happened").
- **Fix, step by step:**
  1. In `openWarAt`, when the war differs and the page will change (`!there`), ask once for everything the press loses.
     Call `askDiscardAt(pass, ids, at)` with `ids` = the ids of every row with `form` and `form.page` (the rows the page
     door's `'page'` would ask about), plus `'lwsheet'`. Build the list from `GUARD_ROWS`, or export `losesOf` from
     `ui/guard.ts` and add `'lwsheet'`.
  2. On Discard, close only `lwsheet` before the page door, as now. Carry `a.named` in `pass.discard` so the page door
     closes the rest without asking again.
  3. On Keep editing, do nothing.
  4. When `there` is true (already on the Leave War), keep today's single ask.
  5. Add a test with the setup above: one card naming both forms; Keep editing leaves both forms as typed and the line
     unread; Discard leaves JAN – DEC 27 on screen with both forms closed.

### F3 (test gap) — items 13 and 14 have no test in the patch. My proofs pass, so the code does what it claims in the cases I tried.

- The patch adds no test for item 13 (`ui/AskCard.tsx eatAnswerTwin`) or item 14 (`ui/DiscardCard.tsx`, the key and
  `beforeinput` block). The brief says each item claims a test seen failing first. For these two, no such test is in
  the diff.
- The shared test kit's `press()` (`test-support/msq-guard-testkit.ts:134`) sends a pointer down with no pointer up. A
  press with no let-go never arms item 13 (`p.end === null` → return), so the kit's presses can never exercise it.
- My proof `proof-items-13-14.test.tsx` passed 8 of 8:
  - **Item 13:** a twin tap 2 px away within 500 ms is eaten. A press 40 px away goes through. A key pressed between ends
    it. After 600 ms the next press goes through. Enter on Discard leaves no twin.
  - **Item 14:** while the card stands, Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z and Cmd+Z are refused, and a plain "z" and Ctrl+A
    pass. After Keep editing, Ctrl+Z is the box's own again. When a second ask replaces the card and is then answered,
    no block is left over.
- **Fix:** take these eight cases, or their equivalent, into the suite as item 13's and item 14's tests, so the claimed
  failing-first test exists.
- **Leak between tests:** the item-13 listener is module state (`answerOff`, a 500 ms window). No teardown resets it.
  `msq-guard-discard-oil.test.tsx`'s `click()` sends a let-go at (0,0) by mouse. So a test that ends on Discard or Keep
  editing arms an eater that can swallow the next test's first press if that press comes within 500 ms. That can make a
  test fail at random, or pass without testing anything when its first press is expected to do nothing.
  **Fix:** export a `resetAnswerTwin()` that calls `answerOff?.()`, and call it from `guardTeardown` and from that file's
  `afterEach`.

## Leads I did not prove (named, not counted as findings)

- **L1 — the Input window's own ✕ question ("…lose them?", whose safe answer reads "Keep editing" since D3413 143 A) has no
  text-undo block.** Item 14 blocks Ctrl+Z only while the "Discard what you typed?" card stands (`DiscardCard.tsx:173`).
  A grep finds no other `historyUndo` or Ctrl+Z block in `ui/`. C-G07(i) shows the browser undoes the boxes behind a card
  that holds the keys, so the same press most likely empties the Input window's boxes behind its own card. If a walk
  confirms it, move the block into `AskCard` (every question card) or the Input window's card.
- **L2 — D642's open reading is pinned for a drag across days only.** Two other drags drop "Selected days" the same
  silent way:
  - a drag along an event line (`Matrix.tsx:3850` `onEventSelect` → `setSel(null)`);
  - a drag over the Required rows (`Matrix.tsx:3854` `onReqSelect` → `setSel(null)`).

  So his question should cover all three drags. Also, `Matrix.tsx:655` drops the panel when the war's open dates change
  (`openSig`). "Open for bidding" saved over the panel would therefore drop it unasked. Not pressed.
- **L3 — the Required panel is named in items 6 and 7 but is not in any new test.** Only "Selected days" is tested at a
  war switch.

## Explicit negatives — checked and found nothing wrong

- **Item 2 (a):** the unkeyed credit bar cannot credit a man who was taken off. `CreditForm.save` and Enter read `ids`
  from the current render (`CreditForm.tsx:98–105`). The HO default is worked out from the current men on every draw.
  Folding (no man left) unmounts the bar, so the next one opens fresh.
- **Item 2 (b):**
  - The last picked man's own name asks only with the bar at two boxes or more, by mouse and by Enter or Space.
  - On Discard, the held click on the name takes him off by the name's own toggle; the bar is never cleared by `shut`.
  - One box folds quietly.
  - Two men picked: taking one off asks nothing and keeps the draft.
- **Item 3:** Enter on an award or correction now runs through the same click-away as the mouse. The click from the key
  carries no count, so it is judged only by where it lands. Enter typed inside the open editor never reaches an award's
  handler: the editing award is drawn without `onKeyDown` (`OilTracker.tsx:709–750`).
- **Item 4:** `pressAgain` presses a drawn icon through its nearest button, `[role=button]`, link or label. It presses
  nothing once the target has left the page. A `<td>` day is pressed by itself, as before.
- **Item 5:**
  - The drag's swallow sits on the document, in capture (`select.ts:519–526`), so it is heard before the tracker's own
    listener and the drag's trailing click is never asked about.
  - Clicks in the date calendar (outside the window) changed nothing before and change nothing now.
  - The settings and grid views draw the same `Sheet` at the root of the return, so the listener's element survives a
    view change, and the listener is re-armed on `view` anyway.
- **Item 6:**
  - A window with two forms names each form that asks, in the editor-first order, with the bar printed as given.
  - A part with no own count falls back to the window's head.
  - Keep editing finds each part by its `sel`.
- **Item 7:**
  - The Period picker's Keep editing leaves the select showing the war on screen (it is a controlled value).
  - One box switches quietly.
  - The same war asks nothing.
  - A bell line carrying `asks:'undrawn'` would skip the ask, but the line's opts carry none.
- **Item 8:**
  - The standalone "‹" is now the window's guarded close.
  - From an event, "‹" asks only for the add row's own count.
  - "Done" stays quiet.
  - The preset names that save when left are still saved: `typesBack` leaves the box first on every way it is reached.
- **Item 9:** nothing in the sheet preview depends on the year (`HolidaysPanel.tsx:142–252`). Add still re-checks and
  writes the whole sheet.
- **Item 10:**
  - Only after Discard. It closes every row that has `form` and is open, each by its quiet closer, inside the closing
    mode.
  - The Tracker's chart edits are not touched: `trackerCloseOpen` closes windows, never the unsaved-edits question.
  - Keep editing and a Logout that asked nothing close nothing.
  - One side effect: every Leave War window is closed through `closeWarAll` (show-only and untouched ones too), and the
    Tracker windows too. That falls within D3413 144 A "Discard closes every open form", but a window that is not a form
    goes as well. No data is lost.
- **Item 11:** the earlier rights check is the same test the last step already made, so no pick that went through before
  is now refused. Only the order of closing changed.
- **Item 13:**
  - It arms only for an answer pressed by a pointer while that press is still being heard.
  - A press off the card arms nothing (`p.end === null`).
  - It eats only one press: same kind of pointer and button, within 24 px and 500 ms.
  - A key ends it.
  - A card that the answer raises is protected by `stopImmediatePropagation`, because that card's listener is
    registered later.
- **Item 14:**
  - Its cleanup runs when the card stands no longer: `answer` always calls `notify`.
  - Alt is left alone, so AltGr letters still type.
  - Enter, Escape and Tab pass.
- **Item 15:**
  - Escape is armed only for a master admin with "+ New squadron" open while Squadrons is shown.
  - It asks at two boxes from the form's corner and closes quietly at one.
  - Cancel never asks.
  - The keys go back to "+ New squadron".
- **Item 16:**
  - Every `setDaysWin(iso)` call outside tests is a person's ask: InputsSettings, SansSettings, SansDay "Calendar…", and
    the war's `openDays`.
  - A reset (`setDaysWin(null)`) does not count as an ask.
  - So the month moves only when he asks, and the side form and the Holidays list are kept (`key={u}` only).
- **Item 1:**
  - The editor closes during the draw, before the old draft is drawn over the new squadron.
  - Save refuses too, as a backstop.
  - A door's closing closes it, as before.
  - An ordinary midnight does not change `inputsPageUnit()`, so it closes nothing.
- **OIL record (D25):** no item writes to it. Every OIL test asserts that the ledger is unchanged.
- **Wrong squadron:** no fix writes into the wrong squadron. Item 1 removes the one road I knew of.
- **Older tests:**
  - The re-pointed roll-call (22 → 23 head ✕; `types-back` as a `SheetX`) and the `OPENER_ROLL` row each name the
    coordinator's reading.
  - The renamed OIL test title is the D2176 reading mark, with no assertion changed.
  - Nothing was loosened without its reason.

## Tidiness note (filed, not fixed)

1. **Is anything now said twice?**
   - `OilTracker.tsx pressAsClick` (line 183) and the fallback branch of `sheetask.ts pressAgain` each build the same
     no-count `MouseEvent('click')`. One helper in `sheetask.ts` would serve both.
   - The "named by the one rule" comment sits in three files.
2. **Is any comment no longer true?**
   - `CreditForm.tsx:58–59` still says "Its own component so its draft state resets with the people it is for (the
     caller keys it)". Since item 2 (a) the caller does not key it.
   - `state/guard.ts:202–207` still describes `parts` as read by doors only in its first clause.
3. **Is anything held in module state that no teardown resets?**
   - `AskCard.tsx answerOff` (item 13) is not reset between tests (F3).
   - `pops.ts DAYSWIN_ASK` only grows. That is harmless, since it is compared only for change, but no test resets it.

## Proofs (scratch folder `D:/raptor-work/325/reads3/opus-scratch/`)

- `proof-warswitch-roads.test.tsx` — F1, failing as expected.
- `proof-warswitch-twocards.test.tsx` — F2, failing as expected.
- `proof-items-13-14.test.tsx` — items 13 and 14, 8 of 8 pass.
