# G1-6d — the Inputs page's "Default window" and Admin → Data's clear forms ask first; "Calendar…" again keeps the Calendar's forms; a pick's own rights check; FX3 re-pointed: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's G1-6d brief (chat 325, `D:/raptor-work/325/g1-6d-builder-prompt.md`), over G1-6c's "Part 3 —
stopped" (`2026-12-08-msq-guard-g1-6c-report.md`); his D3446 (card 156 part 2) for part (a); a blind Fable read's proof for
part (b), since ruled by him (D3492, the reading under card 159); the security read's note for part (c); his D3413 137 A,
141 A for part (d). Built by a fresh Opus 5.5 on `claude/msq-s1-guard-6ae5e1`, in the checkout
`D:/raptor-work/chats/guard-323`. Nothing pushed.

## Status

**Parts (a), (b), (c), (d): READY FOR INDEPENDENT REVIEW — with one point of part (a) STOPPED: a squadron pick** (below,
"Stopped on: the pick"). Every new test was seen failing on the old code first; the pins are listed apart.

## What it does now, in plain words

1. **The Inputs page's "Default window"** (his D3446, picture 07): with Weeks ahead and "run to that week's Sunday" both
   changed, a page tab (a desktop), a ☰ menu page link (his iPhone), the bell's tap that opens another page, and Logout ask
   "Discard what you typed?" first, the card at the control pressed, its grey line "Default window". The dates pop-up stands
   behind the card as drawn (a press outside still closes it, the draft kept as today; while the card names this form it
   opens again). Keep editing: still Inputs, both changes as typed, the caret in Weeks ahead, nothing saved. Discard: the
   press goes on, nothing saved. One of the two changed: the press goes on quietly, as before.
2. **Admin → Data's "Old clutter" and "Edit history"** (his D3446, picture 08): the Period changed and a date (or a run of
   dates) picked — the same presses ask, the grey line "Clear old clutter" or "Clear edit history". Keep editing: still
   Admin, the form as picked, not armed, nothing cleared. Discard: the press goes on; back on Data the form is as it opens.
   A date alone with the Period as it opens, or the Period alone: one box, quiet. Nothing is ever cleared by either answer.
3. **"Calendar…" pressed again at another month** (either calendar's settings, a SANS day, the Leave War's settings): the
   Calendar moves to the month asked for and keeps a holiday sheet read in, a half-typed "Add a holiday" and a changed
   "Every …" exactly as they were; nothing is asked. An unchanged Calendar still jumps to the month asked for. (Before, the
   Calendar was rebuilt and all three were lost with nothing said.) He has since ruled it so: D3492, the reading under card
   159.
4. **A pick answered Discard after his right to that squadron went** (his Plan of 149 taken while the card stood): the pick
   stops itself; 149 is never entered. Before, it entered 149 and the midnight check moved him home in the same run.
5. **FX3's control test** asks first now, as G1-4 made the app do: the card, Discard, then the Undo waits on the save and
   lands as before.

## Changes

Part (d), commit 9f7dc52f9:
- `src/ui/msq-kr-fullcheck.test.tsx`: FX3 "(control) still going, then saved" — the card first (nothing undone while it
  stands), Discard, a new check that the Undo is made and its landing waits on the save still going, then the assertions as
  before; his D3413 137 A, 141 A named. Never weakened: the added check makes the wait itself part of what is proved.

Part (c), commit 314fd3d80:
- `src/state/pick.ts` `closeThenPick`: the stop test also stops where `readableUnits(todayIso())` no longer holds the
  squadron (the same body as the midnight check's `pickStandsOn`).
- New `src/state/msq-guard-pick-rights.test.tsx` (2 tests). `docs/file-map.md`: a line.

Part (b), commit 2a3fe2e6a:
- `src/ui/DaysWindow.tsx`: the body keyed by the squadron alone; a local `useOnChange` (HolidaysPanel's pattern) moves the
  month shown when the date asked for changes — the side form, the Holidays list's year and state, and the tab untouched.
- New `src/ui/msq-guard-calendar-reasked.test.tsx` (4 tests). `docs/file-map.md`: a line.
- Folded into the last commit, after the code check: the month's move is the Calendar's own small hook (`useMonthAsked`,
  state set while drawn with the new date) — the code check read the first shape, a callback run while drawing, as an
  error, and the next as too many branches in the Calendar's body. Same behaviour; its tests re-run green.

Part (a), the last commit (with this report):
- `src/ui/guard.ts`: three rows `defwin`, `clearold`, `clearlog` in Help's bug report's shape (`no(…)`, open while a count is
  reported, `form: { at: 2, page: true }`), their ids in `GuardRowId` and in `GUARD_ORDER` (after Help's) — as granted.
- `src/ui/discard-names.ts`: the three names, in a block of their own at the table's end: "Default window", "Clear old
  clutter", "Clear edit history" (his words, card 156).
- `src/ui/InputsPage.tsx`: the editor's count (Weeks ahead, the Sunday tick, against what it opened with) while it is open
  for an admin; its closer (closes the editor, saves nothing); the dates pop-up opened again while a card names this form;
  a press on the card is never a press outside the pop-up, and Escape with a card up is the card's; the pop-up's wrapper
  given the id `inRangeWrap`; the admin question asked once a render (`lookMay`, read by the pencil too — so the "may he
  edit" inventory's count for this file is unchanged).
- `src/ui/AdminPage.tsx`, the Data section's clear form only: a `guard` prop (`clearold`, `clearlog`), the form's count (the
  Period off its first choice; its dates one box) and closer (back as it opens, disarmed), in a small hook of its own
  (`useClearCounted`, so the form's own body gains no branch — the code check); its block given the ids
  `admWipeForm`, `admLogForm`. Display's panel mount line: not in this branch's file — nothing there touched.
- `src/ui/msq-guard-count.test.tsx`: the forms' list re-pointed with his D3446 named (the three added).
- New `src/ui/msq-guard-discard-defwin.test.tsx` (19 tests); `e2e/msq-guard-discard.spec.ts` four G1-6d cases;
  `docs/file-map.md`: a line.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/`.

| Check | Result |
|---|---|
| Part (d) `msq-kr-fullcheck` | PASS — 7 of 7 |
| Part (c) `msq-guard-pick-rights` | PASS — 2 of 2 |
| Part (c) neighbours: every unit file that picks a squadron (73 files) | PASS — 2384 passed, 1 skipped, 9 to-do |
| Part (b) `msq-guard-calendar-reasked` | PASS — 4 of 4 |
| Part (b) neighbours: every unit file naming the Calendar (26 files) | 875 passed, 2 to-do, 1 failed — `edit-rights-readers`, which fails on HEAD too (below) |
| Part (a) `msq-guard-discard-defwin` | PASS — 19 of 19 |
| Part (a) neighbours: every `msq-guard-*` file and every file naming the Inputs page's dates, Admin's clear forms, Logout or the card's names (108 files) | 3220 passed, 10 to-do, 2 failed: `inputs-readers` (my comment in `guard.ts` spelled the word the inputs guard looks for in capitals — reworded; now 7 of 7) and `edit-rights-readers` (my extra admin question in `InputsPage.tsx` — asked once a render instead; now only HEAD's own mismatch is left) |
| The roll-call (`msq-guard-rollcall`, G1-5's file) | PASS within the 108 — no entry needed for the three rows |
| Under the checks lock: `npm run build` (type-checks) | PASS |
| Under the lock, port 4300 (chosen free): `e2e/msq-guard-discard.spec.ts -g "G1-6d"` | PASS — 4 of 4 |
| After the code check's two reshapes, under the lock: the browser file's G1-6d and G1-6c cases (its build type-checks first) | PASS — 10 of 10; the touched unit files again (defwin, calendar-reasked, adminclear, calswap, holidayspanel, discard-float) — 146 of 146 |
| `npm run lint:changed` | first two runs: React Doctor out of time (the machine shared); then two findings, both mine — "prop callback invoked during render" (the Calendar's month move) and "high control-flow complexity" (the clear form) — reshaped as above; then complexity on the Calendar's body; reshaped again; last run under the lock: "no new finding" |
| `npm run docsize` | two findings, neither this build's: the coordinator's D3492 record — "the map in DECISIONS.md does not match the files — D3492" and "people-accounts.md line 198 states D2396 but does not cite D3492" (a rulings-file change this brief does not allow me); nothing on this build's files |
| `npm run readings` | exit 0 — nothing named on this build's files (the listed rows are older rulings rows) |
| The full unit suite | NOT RUN, as briefed |

**One failure not this build's:** `src/state/edit-rights-readers.test.ts` — "each file asks each question exactly as often
as listed": `ui/UsersPanel.tsx` asks `isAdmin` three times where its list says one (G1-4 part (e)); it fails on HEAD the
same way (G1-6c's report). G1-5's file, not touched.

## Failing-first evidence per test

- **Part (d)**: the old FX3 control failed on HEAD — "landed: expected [u149, viewsched] to equal [u142, inputs]"; the
  re-pointed test passes on the same code (a test re-pointed, no app change).
- **Part (c)**, on the old `pick.ts`: 1 failed ("no entry of 149 by his press: expected [u149] not to include u149"), 1 passed
  (the control, a pin: Plan still his, 149 entered).
- **Part (b)**, on the old `DaysWindow.tsx`: 3 failed (the sheet read in gone; the holiday form gone; Every Friday gone), 1
  passed (the pin: an unchanged Calendar jumps to the month asked for, at all three doors).
- **Part (a)**, the final file on HEAD's `guard.ts`, `discard-names.ts`, `InputsPage.tsx`, `AdminPage.tsx` (this build's
  copies backed up and put back byte for byte after): 14 failed, 5 passed. The five are pins: one box changed — Weeks ahead
  alone; for each clear form a date alone, and the Period alone. Every failure was "no card" or the table's rows missing.
- **Browser**: the four G1-6d cases passed on their first run; they were not run on the old build (their unit twins were
  seen failing above).

## Where the cards stand (measured in the browser)

| Case | Measured |
|---|---|
| "Default window", the Quals tab (desktop 1536 × 864) | 9px under the tab, wholly on screen; the middle of Keep editing and of Discard is each button; the dates pop-up open behind the card (picture `walks/g1-6d/defwin-card-desktop.png`, as round four's 07) |
| "Default window", the ☰ menu's Quals link (his iPhone 402 × 874, touch) | inside the open menu, 9px from the link, wholly on screen; the middle of each button is that button; Keep editing closes the menu, Weeks ahead holds the caret (`defwin-card-phone.png`, `defwin-kept-phone.png`) |
| "Clear old clutter", the Inputs tab (desktop) and the ☰ menu's Inputs link (his iPhone) | 9px from the control, wholly on screen; the middle of each button is that button; Keep editing keeps "A date range", 1–4 Dec, not armed (`clearold-card-desktop.png`, as round four's 08) |

## Stopped on: the pick (part (a))

The brief says the "Default window" asks at "a page change, a pick, a bell line, Logout". The granted shape — Help's bug
report's, a `no(…)` row — is left out of every squadron door by the code: a door asks only about the rows its closing closes
(`ui/guard.ts` `losesOf('all')` → `doorCloses`, which leaves out `'no'` rows). So a pick, the view switch and a bell line that
keeps the page shown never ask about these three. Pressed today (a scratch test, not kept), Hunter, 142's admin:
- "Default window" both changed, then 149 picked from the top bar: no card; Inputs stays; the editor still holds 142's
  draft (4 weeks, the tick), now over 149's own setting — Save would write 142's draft into 149.
- "Clear old clutter" with a date range, then 149 picked: no card; the form is back to "Anything older than a date" — lost
  with nothing said (the form is rebuilt for each squadron, `ClearControl`'s key).
The second is a silent loss his D3349 rules out ("at a pick … never lost silently"). Making the pick ask needs a change to
`ui/guard.ts` beyond the grant — say the three as counted rows (`counts: 'row'`, `where` their page, closed by their handed
close, the shape of "Add a person"), so the pick asks and its closing closes them. Not built: the coordinator's call.

## Readings (the builder's — none is his rule)

1. **"Default window" counts only while its editor is open for an admin** — the editor is drawn only for an admin; in the
   member view its draft is hidden and not counted.
2. **The dates pop-up behind the card**: a press outside still closes it and keeps the draft (as today); while a card names
   this form it is opened again, so it stands behind the card (picture 07) and Keep editing finds its box. Keep editing puts
   the caret in Weeks ahead (the first box) — the box typed in last is a new box after the pop-up opens again. On a desktop
   the pop-up closes at the press and opens again as the card comes: a short blink. A press on the card is never a press
   outside the pop-up; Escape with a card up is the card's (Keep editing), never the pop-up's.
3. **A clear form's dates are one box** whether one date or a run (D3613 Q-B, one control one box); its Period counts once
   off "Anything older than a date".
4. **Discard at Logout** closes the "Default window" editor (nothing saved) and puts a clear form back as it opens,
   disarmed (each its own closer, as Help's bug report).
5. **Part (b): only the month moves** — the Holidays list's year, the tab and the side form stay. On a narrow Calendar
   (tabs) showing Holidays, the month moves behind its tab. (His D3492 since: "moves to the month asked for, nothing asked".)
6. **Part (c): the form he discarded stays gone** when the pick stops — the closing runs before the pick's last check, as
   the brief placed it; he stays on 142, nothing said.
7. **Part (d): one check added** (the Undo made, the landing waiting on the save, after Discard), so the re-pointed test
   still proves the wait.

Ruled, cited: his D3446 (card 156 part 2), D3349, D3613 Q-B, Q-B2, D3413 137 A, 141 A, 142 A, 143 A, D3442 reading 6, D1626,
D3492 (the reading under card 159).

## Open items

1. **The pick** (above) — needs the coordinator's word on `ui/guard.ts`.
2. **Keep editing with Admin's Data section not shown** (the clear form typed, then Users shown, then a page pressed): the
   card asks, but Keep editing brings back only Users or Squadrons (`ui/DiscardCard.tsx`, G1-6a's file), so the clear form
   stays out of view. Read from the code, not pressed.
3. **"Default window" out of view on the Inputs page** (the SANS or Medical tab shown, or the Calendar view): its draft
   counts and asks, but Keep editing cannot show it. Read from the code, not pressed.
4. **Seen in the code, not pressed:** on a narrow Calendar (tabs, under 1510px wide), pressing "Month" takes the Holidays
   part off the page, so a holiday sheet read in may go with nothing asked. Not this brief's; for the coordinator to file.
5. **Reads owed:** Astra and a fresh, blind Opus on the finished code; Fable on his standing call for the multi-squadron
   build's bug checks; the three names were his own words (card 156), so no new words for the Fable word read.
6. The failing `edit-rights-readers` test (HEAD's, above).

```
Status: READY FOR INDEPENDENT REVIEW (a, b, c, d) | STOPPED (a's pick — the granted row shape leaves squadron doors out)
Changes: three guard rows and their names; the Default window and the clear forms count; the Calendar keyed by squadron; the pick's own rights check; FX3 re-pointed; browser cases; this report
Checks: the table above
Open items: six, above
Readings: seven, above
```
