# G1 (after cba894330) — blind code read, fresh Opus

I read an exported copy of `93d221c4b` (D:/raptor-work/325/rc2), blind: no other reader's report, no handoff block, no
builder report was opened. No handoff block was pasted into my context. Nothing in rc2 was changed (each proof test was
copied into `src/__proof__/`, run alone, and deleted; `git status` clean after each).

(Findings are written here as they are confirmed; the full report follows at the end.)

## F1 — CONFIRMED (proof test fails): Discard in the OIL tracker swallows a click that landed on an icon, and throws

- Place: `raptor-port/src/leavewar/ui/OilTracker.tsx`, the one click-away listener, the Discard branch:
  `try { (t as HTMLElement).click() } finally { passing = false }` (t = `e.target`).
- Failure: award editor with two boxes changed, a click on the gear's drawn icon (the `<svg>` inside the Settings
  button — the usual target of a mouse click on it). The card asks (right). Discard: the editor closes, then
  `t.click()` throws `TypeError: t.click is not a function` (an SVG element has no `click()`), so the settings view never
  opens. Card 154 part 1 / the code's own comment: "After Discard the tap does what it would have done". The same for any
  icon-only control in the tracker (the calendar icon, etc.). Nothing of the OIL record is written; the error surfaces as
  an unhandled promise rejection.
- Proof: `D:/raptor-work/325/reads2/opus-scratch/proof-oil-svg.test.tsx` — test 1 fails with exactly that TypeError;
  the control (click on the button itself) passes.
- Fix: in the Discard branch, re-press the control, not the raw target: `const again = ctl ?? (t instanceof HTMLElement
  ? t : t?.closest('button, [role="button"], a, label') as HTMLElement | null)`; `if (!again || !again.isConnected)
  return; passing = true; try { again.click() } finally { passing = false }`. (`ctl` is already `tappedControl(t)`.)
  Where nothing pressable is found, dispatch `new MouseEvent('click', { bubbles: true, cancelable: true })` on `t`
  instead of calling `.click()`. Add the proof as a test.

## F2 — CODE-READ, NOT RUN (repro given): a bell line of the Leave War, the Period picker and the clash list drop a half-typed "Selected days" or Required panel with no question

- Places: `raptor-port/src/leavewar/sync.ts` `openWarAt` → its `go` → `selectWar(war.period.id)`;
  `raptor-port/src/leavewar/ui/Chrome.tsx` the Period `<select>` `onChange` → `selectWar(...)` and `goClash` →
  `selectWar(c.war)`; the drop itself: `raptor-port/src/leavewar/ui/Matrix.tsx` the effect keyed on
  `[openSig, period.id, histEpoch]` → `setSel(null)` (and `setOpen(null); setEventEdit(null)` on `period.id`).
- Failure: Leave War page, an admin drags a block → "Selected days" (non-blocking, the top bar and the page chrome stay
  live, D641), two boxes changed (e.g. the half-day portion and an OIL note). Then (a) he taps a bell line about leave in
  the OTHER war of his own squadron, or (b) he picks the other war in the Period picker, or (c) a clash line of the other
  war. The war changes, `sel` is set to null, and the panel unmounts — its counted boxes are gone, no "Discard what you
  typed?". The same from another page: the panel is a Leave War window kept across a page change (D3442 reading 8), so a
  bell line from Inputs asks nothing at the page door (`store.setPage` asks only for `form.page` rows) and then
  `openWarAt`'s `go` selects the other war. Tonight's work built the ask for the one press that closes these panels on the
  grid (a day clicked, `Sheet.tsx` grid listener) and switched the Leave War bell line on (its `asks: 'undrawn'` taken off),
  but the war switch the line makes is still silent. His rule: D3349 (a bell line), D3364 121 A (a tap outside a sheet that
  closes it asks too, at two boxes).
- Not the known-open items: not the Export window, not the event window's two forms, not Admin → Data's view, not the
  Month tab, not the OIL list's card.
- What disproves correctness (for the host's walk): Leave War, drag a block, set a half day and type an OIL note (two
  boxes), open the bell, tap a Leave War line whose day is in another war → the panel is gone and no card stood. Also:
  the same panel, then change the Period picker.
- Fix, step by step:
  1. Add one helper in `leavewar/ui/` (beside `sheetask.ts`), `askBeforeWarSwitch(to: string, at: HTMLElement | null,
     go: () => void, pass: GuardOpts = {})`: if `to === getState().currentId` → `go()`; else `const a = askDiscardAt(pass,
     ['lwsheet'], at ?? undefined)`; no `a` → `go()`; else `a.go.then(ok => { if (ok) { closeAsADoor(() =>
     closeNamedForm('lwsheet')); go() } })`.
  2. `Chrome.tsx`: the Period select's `onChange` → `askBeforeWarSwitch(value, e.currentTarget, () => selectWar(value))`
     (keep the select's shown value on the current war while the card stands — it is a controlled select, so a
     Keep editing leaves it as it was); `goClash` → the same around its `selectWar`.
  3. `sync.ts openWarAt`: compute `const war = warHolding(rawState().wars, iso)` before `setPage`; when `war &&
     war.period.id !== rawState().currentId`, ask first with the line's own `pass` (so the bell's carried answer is
     honoured) and run the existing `setPage('leavewar', pass, …)` only on Discard — `pass.discard` extended with the
     named rows; Keep editing: nothing, the line left unread (as D3442 reading 2 does for the bell).
  4. Tests, red first: the three presses above with "Selected days" at two boxes — the card stands, the panel open, the
     war unchanged; Keep editing leaves both; Discard switches the war. One box: switches quietly as today.

## F3 — CONFIRMED (proof test fails): the OIL tracker's own ✕ (and Escape, the scrim, the phone's shield) names the credit bar "OIL tracker"

- Place: `raptor-port/src/leavewar/ui/Sheet.tsx` `leave` → `leavewar/ui/sheetask.ts askSheet`, which names any window by
  its head only (`DISCARD_NAMES.lwsheet({ head })`), ignoring the window count's `parts`.
- Failure: OIL tracker, a man picked and a reason typed in the credit bar (two boxes — his D3442 reading 7), nothing in the
  award editor. Press the tracker's ✕: the card's grey line reads "OIL tracker" — the award editor's name (reading 16) —
  while the form at risk is the credit bar, "OIL credits · Drifter" (reading 13), which a door's card for the same state
  does print (the `parts` path). With both forms at risk the ✕'s card names one form, not two (D3364 Q-D B, D3413 144 A).
- Proof: `D:/raptor-work/325/reads2/opus-scratch/proof-oil-name.test.tsx` — expected 'OIL credits · Drifter', got
  'OIL tracker'.
- Fix: in `askSheet` (or in `Sheet.leave`), when `countRef.current?.parts` is present, build one form a part whose count
  asks (`sheetCountAsks(part)`): name = `part.name ? asGiven(part.name) : DISCARD_NAMES.lwsheet({ head: sheetHead(panel) })`,
  in the window's order (editor first); pass `forms` with all of them to `askDiscard`. Add the proof as a test, and its
  twin with both forms at risk ("OIL tracker · OIL credits · Drifter").

## F4 — CONFIRMED BY READING (comment cites the wrong ruling and states the builder's extension as his)

- Places: `raptor-port/src/leavewar/ui/OilTracker.tsx` (the removed bar listener's replacement comment: "a slide of the list
  folds nothing (his D2175's rule, now the bar's too)") and `raptor-port/src/leavewar/ui/oiltracker.test.tsx` (the
  re-pointed test: "his D2175's rule now the bar's too").
- Failure: D2175 is "the enlarged OIL list stays as built" (zoom); the slide rule is D2176's ("a slide of the list is not a
  click and closes nothing" — of the award editor). Moving the credit bar's fold from the press to the let-go is the
  builder's change (the OIL test file's own header says so), but these two comments word it as his rule.
- Fix: in both places write "his D2176 (a slide of the list closes nothing — the award editor's); carried to the credit
  bar by the builder, G1-6a, named in its report — a reading, not his words". Ask him whether the bar should fold on the
  press as before (the old behaviour) — his to decide.

## F5 — CONFIRMED (proof test fails): the app's own squadron move leaves the "Default window" open, and its Save writes the old squadron's draft into the new one

- Places: `raptor-port/src/ui/InputsPage.tsx` — `lookEdit` / `lookWeeks` / `lookSun` are page state, never tied to a
  squadron; Save calls `setInputsLookahead` → `setLookaheadFor(inputsPageUnit())`, the squadron shown AT SAVE. The page is
  not keyed by squadron (`ui/Shell.tsx`: `{page === 'inputs' && <InputsPage />}`). `state/store.ts maybeReenter` →
  `enterSquadron(to, held)` makes the app's own move (his midnight posting, a right lowered) with no closing.
- Failure: an admin has "Default window" open on 142 with Weeks ahead changed; the app moves him to 149 (no door, no
  press of his). The editor stays drawn with 142's draft; Save writes it as 149's default window (test: 149 went from 2 to
  5 weeks). The fix round's item 9 comment says the editor "never stands over another squadron's setting with this one's
  draft (its Save wrote it there)" — true for every door, not for this road. His rule for a change he did not press
  (D3413, told and not contradicted): nothing is asked, and the forms that would act on the wrong squadron close with
  their notes (D2730, D2826, D2263) — this one neither asks nor closes. (The clear forms are safe: `ClearControl` keys its
  form by `UNIT`.)
- Proof: `D:/raptor-work/325/reads2/opus-scratch/proof-defwin-move.test.tsx` (the move made as `maybeReenter` makes it,
  `enterSquadron(to, false)`): 149's setting changed to 142's draft.
- Fix: remember the squadron the editor was opened for — `const [lookUnit, setLookUnit] = useState<string | null>(null)`,
  set to `inputsPageUnit()` in the pencil's onClick beside `setLookAt`; during render, as `useMonthAsked` does,
  `if (lookEdit && lookUnit !== inputsPageUnit()) { setLookEdit(false); setLookUnit(null) }` (a quiet close — whether it
  says a note is his to decide, D2826's shape); and in Save, refuse when `lookUnit !== inputsPageUnit()` as a belt. Add the
  proof as a test.

## F6 — CONFIRMED BY READING, LOW: the pick's new rights check runs after the closing, so a pick refused for rights still closes everything open

- Place: `raptor-port/src/state/pick.ts closeThenPick` — the `!readableUnits(todayIso()).includes(u)` check sits in
  `closeThenEnter`'s `stop`, which runs AFTER `closeOpen` (`state/doorwait.ts closeThenEnter`).
- Failure: his right to 149 goes while the card stands; he answers Discard: every open window and one-box form is closed
  (the KR closing), then the pick stops, 142 stays, nothing is said. The forms he answered Discard for were his to lose;
  the windows and one-box forms (closed only "at a door that goes through", ui/guard.ts closeOpen's own rule "never at a
  refusal") were not. No wrong-squadron write: the security goal holds (the new test passes).
- Fix: check before the closing as well — at the top of `closeThenPick`: `if (!readableUnits(todayIso()).includes(u))
  return` (keep the check in `stop` too, for a right lost during a save the closing waits for). A note saying why the pick
  did nothing is his call; today it is silent.

## F7 — CONFIRMED BY READING, his to decide: the event presets' "‹" closes the presets window (or leaves its view) and drops the add row's typing without asking

- Place: `raptor-port/src/leavewar/ui/EventSheet.tsx`, the presets view's head button `types-back` (`onClick={typesBack}`),
  exempted by name from tonight's roll-call (`ui/msq-guard-discard-lw.test.tsx`).
- Failure: Events → Edit presets (the standalone presets window, `presets` true): the add row's name and short form typed
  (two of its three boxes — its count, `AddType onCount`, reaches the window's count), then "‹": `typesBack` → `onClose()`
  — the window closes, the add row gone, no card. Escape and the tap outside on the same window DO ask (Sheet.tsx), so
  the window's one head control is the only way out that is silent. In the event's own presets view "‹" goes back to the
  event and the add row unmounts the same way.
- Reading to put to him: in the standalone presets window "‹" is that window's ✕ (it is the only head control and it
  closes the window) — D3413 140 A would then make it ask; in the event's presets view it is a view change inside one
  window. Fix if he agrees: give `types-back` the window's guarded close when `presets` is true (route it through
  `SheetX_CTX`'s press, or call `leaveRef.current('x', el)` by exporting a `useSheetLeave()` hook from Sheet.tsx); in the
  event's view, ask `askSheet` only for the add row's count (`addBoxes >= 2`) before `setView('event')`.

## Not findings — the open readings, ruled as I read them

- Discard then the Tracker's "Stay" at a pick or the view switch (forms left as typed) vs Logout (gone): Logout's is ruled
  (D3442 reading 11); at a pick nothing is closed until the press goes through, so "left as typed" follows D3413 137 A's
  "the step is not taken" — supported, but his to confirm for the pick, since he answered Discard.
- Remarks compared untrimmed; a counter counting only the shape Save writes; Help's Category kept after Send (now marked
  the builder's choice in HelpPage.tsx — good); "Every Monday" a date then picked = two boxes; the kind carried in at
  "Other…" not a box (EventSheet `kindAt`, named the builder's choice — good): each a reading, none contradicts a ruling;
  his to decide.
- A throwing Undo judge counts as "closes" (ui/guard.ts `judgedClosedBy`): asks rather than loses — supported by D3349
  ("never lost silently").
- Escape's card from the ✕ (D1626's row reading): FloatWindow.tsx and trackerdiscard.ts now say it is the row's reading,
  not his words — good. Sheet.tsx's Escape comment still says "the card from the ✕ (his D3413 140 A; card 154 part 1)" —
  D3413 140 A says Escape asks, not where the card hangs; tidy to the same wording.
- The question order at doors other than Logout: doorwait.ts now says it is told-not-contradicted, not his words — good.
- What "a tap outside" covers in code: the scrim's click (desktop), the shield's click (touch), the OIL tracker's
  click-away, a grid day under a non-blocking panel. NOT covered: the Period picker, the clash list and a bell line
  switching the war under a non-blocking panel (F2). What "closes" covers for an Undo: CLOSES_ON_REMOVAL, the Users
  judges, `goesAt: 'restore'` — consistent with D3413 137 A.

## Explicit negatives — checked, found nothing

- The OIL record (D25): the card, Keep editing and Discard in the OIL tracker only set the editor's and the bar's own
  state (`setEditId`, `setArmDel`, `setSel`); no ledger write on any answer. A door's Discard closes the tracker through
  its Sheet close, which writes nothing.
- One card per press in the OIL tracker: the ✕ (`[data-sheet-x]`) and a press outside the window stand aside in the
  click-away, so the window asks once; a press on the card itself is ignored. Two listeners are now one.
- The Default window and both clear forms: every door's closing closes them (handed closers); neither answer ever
  clears or saves anything (the clear forms' closer only resets mode, dates and the armed state); the clear forms remount
  per squadron (`key={UNIT}`). One box closes quietly.
- The pick's rights re-check works (its new test is real: it watches the entry, not the end state).
- Users and Squadrons rows: Discard opens the row pressed only when the open form is still the one asked about and the
  pressed row can still be opened (`canOpen`, `same`, `latest`); Keep editing opens and closes nothing. Give access's own
  button is hidden while its form is open, so "pressed again" cannot replace it. Escape's corner mark is inside the row;
  "+ New squadron" has no Escape (as ruled).
- Undo's single note: the quiet closer is handed on both Undo and Redo (topstate.ts), installed as UsersPanel loads
  with the shell.
- The Tracker: Ctrl+Z and Delete stand aside under any card (`trackerCardStanding`); Export now counts its three boxes,
  its window named "Export"; its count is taken back on unmount (formcount.js), and `onTrackerFormCount` reads only open
  windows.
- Sheet.tsx: the touch shield, the read-only lock, the Tab hold and Escape all leave the card alone; every Leave War
  head ✕ is the guarded close but "‹" (F7); each SheetX calls the same close the old ✕ called (BidPicker and
  ClosedNoteSheet's `closeKeeping` is their Sheet's `onClose` too). The grid listener runs only for the non-blocking
  windows; Grades and the person window carry no count, so they never hold a click.
- The Input window, both shapes: one question on screen at a time (its own steps down under G1's card); its own question
  at its ✕, Escape and the pop-up's grey surround, after one change; Cancel never asks.
- The Calendar: "Calendar…" again keeps the side form and the Holidays list; a weekday's heading, "+ Add" and a holiday
  line ask at two boxes; its own weekday again asks nothing.
- Bell: the access request, the own-squadron lines and the ring over another man's row thread the carried answer (`o`),
  so a form already named is never asked twice; the ring asks only with Admin shown and the line's squadron in view.
- Logout: Discard closes what it named inside the closing mode; no half-signed-out state found (the session is reset only
  after the Tracker's question passes).
- Re-pointed older tests: each names its ruling (D3446, D3492, D3413, D3442) and asserts the card before answering; the
  ☰-menu doors test was strengthened, not loosened (it now asserts the card at that list too). One re-point cites the
  wrong ruling (F4).
- No handoff block was pasted into my context.

## Tidiness note (filed, not fixed)

1. Is each piece needed where it sits? The corner mark (`ASK_CORNER`, `AT_CORNER`, `Corner`) is copied word for word in
   UsersPanel.tsx and SquadronsPanel.tsx, and sheetask.ts `standIn` is a third way to place a card at a form's corner —
   one shared helper would do. `TRK_FORM_EL` (ui/guard.ts) and `WIN_EL` (ui/trackerdiscard.ts) are the same table, and
   now differ (Export added to one only).
2. Is it where a reader would look? `setRingLoses` and `setNamedFormCloser` are installed from UsersPanel.tsx for the
   top bar's sake — a reader of topstate.ts will not find who installs them; a line in ui/guard.ts (which owns
   `closeNamedForm`) would be the expected home. SquadronsPanel.tsx imports `askDiscardAt` above its constants and then
   imports again below them.
3. Is any of it repeated? The "re-press the held click after Discard" pattern is written twice (OilTracker.tsx and
   Sheet.tsx's grid listener), each with its own `passing` flag — the F1 fault lives in one copy only; one helper
   (`pressAgain(el)`) would keep them the same. The long provenance comments repeat the same ruling citations at each of
   twenty-two head ✕ sites' parents and in several files.

## Summary, most important first

| # | What | Proved | Harm |
|---|---|---|---|
| F5 | App's own squadron move leaves "Default window" open; Save writes 142's draft into 149 | test fails | wrong squadron's setting written |
| F2 | Bell Leave War line / Period picker / clash list switch the war and drop a half-typed "Selected days" or Required panel, no question | code read, repro given | typed boxes lost silently |
| F1 | OIL tracker Discard re-press throws on an icon target (gear) — the press is lost | test fails | press swallowed, error |
| F3 | OIL tracker's own ✕/Escape/outside names the credit bar "OIL tracker", one name for two forms | test fails | wrong words on the card |
| F7 | Presets "‹" closes the presets window / leaves its view without asking (his to decide) | code read | add row lost silently |
| F6 | Pick's rights check runs after the closing | code read | windows closed for a pick that does not happen |
| F4 | Comments cite D2175 for D2176's rule and word the builder's extension as his | read | record accuracy |

Proof tests: D:/raptor-work/325/reads2/opus-scratch/proof-oil-svg.test.tsx, proof-oil-name.test.tsx,
proof-defwin-move.test.tsx (each run alone in the copy, then removed; the copy is unchanged).
