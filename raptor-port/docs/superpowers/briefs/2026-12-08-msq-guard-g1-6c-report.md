# G1-6c — the schedule's own Input pop-up asks its own question; the Calendar's side forms and leave-period buttons ask first: the builder's report (chat 325, 8 Dec 26)

The brief: the coordinator's G1-6c brief (chat 325), over the G1-6 brief's Revision 3 step 2 and the second Fable check
(`2026-12-08-msq-guard-g1-6b-brief-fable-check.md` — part 1c's `ui/InputWindow.tsx` row, part 3's second trap, part 4's
G1-6c row, part 5's "Missing" item 2 and browser case 9); his D3446 for parts 2–4. Built by a fresh Opus 5.5 on
`claude/msq-s1-guard-6ae5e1`, in the checkout `D:/raptor-work/chats/guard-323`. Nothing pushed.

## Status

**Parts 1, 2 and 4: READY FOR INDEPENDENT REVIEW. Part 3: BLOCKED** — it needs `ui/guard.ts`, which the brief puts off
limits (below, "Part 3 — stopped"). Every new test was seen failing on the old code first; the pins are listed apart.

## What it does now, in plain words

1. **The schedule's own Input pop-up** (opened from Edit Schedule or the Scheduler Board): after one change, its ✕, Escape
   and a tap on the grey round it ask its own question, "This input has unsaved changes. Close it and lose them?", in the
   same card the Inputs page's window uses, right under the ✕ (pictures 09a, 09b). Keep editing leaves it as typed;
   "Discard and close" closes it; nothing is saved either way. Cancel still closes at once; with nothing changed every way
   out closes quietly, as before. Escape on the card is Keep editing; a press off the card (the grey round again, the ✕
   again) is Keep editing and closes nothing.
2. **At a door with that card up** (a squadron pick, the view switch, Logout, an Undo that removes the input): one card on
   screen, the door's "Discard what you typed?". The pop-up's own card steps down the moment the door's card comes up;
   Discard closes the pop-up by its quiet close, Keep editing leaves it open as typed. Its own question is never asked
   twice, and never G1's for its own ✕, Escape or grey round.
3. **The Calendar's one side form** (his D3446, card 157 A): with "Add a holiday" holding two or more boxes changed, a
   weekday's heading, "+ Add" again or a holiday in the list asks "Discard what you typed?" first, the card right under
   what was pressed, its grey line "Add a holiday" (picture 06). Keep editing keeps the holiday form as typed, opens
   nothing, and brings the holiday form back in front of the Calendar with the caret in its box; Discard opens the new
   form. The same for "Every Friday" (any weekday) changed in two boxes, when another weekday's heading, "+ Add" or a
   holiday is pressed. One box filled: the new form opens quietly, as before. Its own weekday's heading again: nothing
   lost, nothing asked.
4. **The Calendar's "Add a period for …" and "Add a leave period for …"** (his D3446, card 156 part 1): with "Add a person"
   half typed behind the Calendar, the press asks first, the card at the button — inside the holiday window, above the
   button (picture 05), naming only "Add a person". Keep editing: still Admin, the form as typed. Discard: the Leave War
   with its new period asked for, the Calendar and the holiday form staying. The holiday form alone: no card, straight to
   the Leave War (picture 05b).
5. **Part 3 is not built**: the Inputs page's "Default window" and Admin → Data's two clear forms still lose their
   changes quietly at a page change, as today.

## Changes

Part (1), commit "part (1)":
- `src/ui/InputWindow.tsx`: the pop-up's ✕ and grey round call `askClose`; Escape calls it in both shapes (the old
  `win &&` gone); `askClose` brings the window forward only in the window shape; the card is one piece (`xCard`) drawn
  in both shapes — in the pop-up right after its head; the card steps down while G1's card stands (`discardStanding`).
- `src/ui/scheduler/25-inputs-calendar.css`: the pop-up's card 9px in, so its pointer stands under the ✕'s middle.
- New `src/ui/msq-guard-discard-popup.test.tsx` (24 tests). `docs/file-map.md`: a line.

Part (2), commit "part (2)":
- `src/ui/DaysWindow.tsx`: `swap` — a press that would put another side form in the place of one with two boxes changed
  asks through `askDiscard`, the card from the control pressed; Discard opens the new form, Keep editing brings the old
  one forward (`bringForward`); `openHoliday` for the Holidays list.
- `src/ui/HolidaysPanel.tsx`: `onOpen(line, at)` hands the control pressed ("+ Add", a holiday's line).
- `src/ui/EveryWeekday.tsx`: unchanged (its count was already there).
- New `src/ui/msq-guard-discard-calswap.test.tsx` (16 tests).
- `src/ui/msq-guard-discard-float.test.tsx`: G1-6b's card 157 pin re-pointed with his D3446 named (now asks, then
  Discard opens Every Monday) — kept, never deleted. `docs/file-map.md`: a line.

Part (4), commit "part (4)" (the coordinator's addition):
- `src/ui/HolidaysPanel.tsx`: the `asks: 'undrawn'` mark taken off both `openNewPeriod` calls; its head note rewritten.
- New `src/ui/msq-guard-discard-newperiod.test.tsx` (7 tests).
- `src/ui/msq-guard-rollcall.test.ts`: row 9's two helper lines now `nothing`, his D3446 named; and the undrawn-rows
  array loses '9' (one line, with a one-line comment above it) — **that line also carries rows 5, 6 and 8**, so the other
  builder's change to it will meet this one; the test's title still says "5, 6, 8, 9, 10 and 22" (left, so the shared
  title line is not touched twice).
- `src/ui/msq-guard-pagedoor.test.tsx`: row 9's pin re-pointed with his D3446 named (the button's call carries no mark;
  `openNewPeriod` as it now calls it asks; Discard → the Leave War).
- `docs/file-map.md`: a line.

Last commit: `e2e/msq-guard-discard.spec.ts` (six G1-6c cases: the pop-up's ✕ / grey round / Escape and its Cancel, each at
a desktop and his iPhone; the Calendar's swaps; the leave-period buttons), a comment in `src/ui/InputWindow.tsx` reworded
for the document check, this report, `docs/file-map.md`.

## Checks, with real counts

All from `raptor-port`; output in `D:/raptor-work/325/`.

| Check | Result |
|---|---|
| Part (1) `msq-guard-discard-popup` | PASS — 24 of 24 |
| Part (1) neighbours: every unit file that opens the Input window or names `inped-`/`inpEdit`, and every `msq-*` file (176 files, run beside part 2's run) | 4405 passed, 4 failed, 1 skipped, 10 to-do. The four, run alone: two passed (two 20 s time-outs under the load); two failed again and **fail on HEAD's sources too** (below) |
| Part (2) `msq-guard-discard-calswap` | PASS — 16 of 16 |
| Part (2) neighbours: `msq-guard-discard-float`, `holidayspanel`, `everyweekday`, `dayswipe`, `msq-guard-note`, `msq-guard-open` | PASS — 367 of 367 |
| Part (4) `msq-guard-discard-newperiod` | PASS — 7 of 7 |
| Part (4) with `msq-guard-rollcall`, `msq-guard-pagedoor`, `holidayspanel`, `msq-guard-discard-calswap`, `msq-guard-discard-float` | PASS — 220 of 220 |
| `tsc -b` (after parts 1, 2; again after part 4) | PASS — 0 errors each |
| `npm run lint:changed` (after parts 1, 2; again after part 4 and the browser cases) | PASS each time — "Code check: no new finding" |
| Under the checks lock: `npm run build` | PASS |
| Under the lock, port 4351: `e2e/msq-guard-discard.spec.ts -g "G1-6c"` | PASS — 6 of 6 |
| Under the lock, port 4351: the G1 browser file whole and every browser file that opens the Input window — `msq-guard-discard`, `inputs-calendar`, `inputs-sans-calendar`, `datecal`, `oilwait`, `sched-phone`, `feedback-marks`, `oil-uncancel-load`, `input-allavail`, `grouprow`, `board-undo-land`, `keys-windows`, `geometry` | 471 passed, 6 failed — all six in `geometry` (the board at 390px, the burger drawer, the crew-day picker), with "net::ERR_INSUFFICIENT_RESOURCES" and workers force-killed: the machine ran out. Run alone under the lock: PASS — 14 of 14 (the six and their siblings by the same names) |
| `npm run docsize` | one finding, not this build's: "the map in DECISIONS.md does not match the files — D3447 (in people-accounts.md)" — the coordinator's D3447 commit; its fix is `backlog-archive.mjs --rulings`, a rulings-file change this brief does not allow me. A readings finding on my own comment in `InputWindow.tsx` (it spoke of "until he answers") was fixed by rewording; nothing else |
| The full unit suite | NOT RUN, as briefed |

**Two failures that are not this build's** — each run on HEAD's own `InputWindow.tsx`, `DaysWindow.tsx` and
`HolidaysPanel.tsx` (mine backed up, put back byte for byte after): both fail the same way there.
- `src/state/edit-rights-readers.test.ts` — "each file asks each question exactly as often as listed": it reads
  `ui/UsersPanel.tsx` and finds `isAdmin` three times where its list says one (G1-4 part (e) changed that file). A
  static read of a file this build does not touch.
- `src/ui/msq-kr-fullcheck.test.tsx` — FX3 "(control) still going, then saved: the landing comes": it lands an Undo with
  the Input window holding words and expects no question; since G1-4 that Undo asks (his D3413 137 A, 141 A), so it stays
  on 149. A premise G1-4 changed and did not re-point.

## Failing-first evidence per test

- **Part (1)**, the final file on the old `InputWindow.tsx`: 19 failed, 5 passed. The five are pins: nothing changed →
  ✕, Escape and the grey round close quietly (3); Cancel with one change closes at once; Save with one change saves and
  closes. Every failure was "no card" or "the pop-up closed".
- The "one card on screen" tests (pick, view switch, Logout, Undo) then failed on the built pop-up until the own card
  stepped down — "never two cards on screen: expected the own card to be null" (4 failed), then green.
- **Part (2)**, the final file on the old `DaysWindow.tsx` / `HolidaysPanel.tsx`: 12 failed, 4 passed (the pins: one
  box at a heading and at "+ Add", Friday's heading again, nothing half typed). Then four Keep editing tests gained "the
  form brought back in front" — 4 failed ("expected 'days' to be 'holiday'" / "'everywd'"), then green with
  `bringForward`.
- **Card 157's re-pointed pin** on HEAD's sources: failed ("asked first: expected null not to be null").
- **Part (4)**, the final file on the old `HolidaysPanel.tsx`: 6 failed, 1 passed (picture 05b's pin, the holiday form
  alone). The re-pointed row-9 tests on HEAD's `HolidaysPanel.tsx`: the roll-call's (a2) and the page door's row 9 both
  failed.
- **Browser**: the pop-up cases first failed at the pointer (6.4px right of the ✕'s middle on a desktop) until the card
  was set 9px in; the phone's second press on the grey round first landed within the first press's double-tap (24px,
  400 ms — the card rightly takes it as one press), so the test now presses elsewhere on the grey round.

## Where the cards stand (measured in the browser)

| Case | Measured |
|---|---|
| The pop-up's ✕, grey round, Escape — desktop 1536 × 864 and his iPhone 402 × 874 with touch | the same place for all three; the pointer within 3px of the ✕'s middle; right under the head's line (4–8px); inside the pop-up, on screen; the middle of Keep editing and of "Discard and close" is each button (pictures `g1-6c-popup-x-*.png`, `g1-6c-popup-surround-*.png`) |
| Friday's heading, "Add a holiday" half typed (picture 06) | 9px under the heading, left edges together (−0.3), on screen |
| "+ Add" again | 9px under it, right edges together |
| A holiday in the list | 9px under the line, right edges together (−2 left) |
| Another weekday's heading (Thursday) with "Every Friday" changed | 9px under it, left edges together (+0.3) |
| "Add a period for 1 Apr – 31 Dec…" on the list | 9.5px under it, right edges together |
| "Add a leave period for …" in the waiting holiday form (picture 05) | above the button, left edges together, inside the holiday window |

The other presses the card 157 said were read from the code, not pressed — "+ Add" again, a holiday in the list, another
weekday's heading with "Every Friday" changed — were pressed here: each lost the form before, each asks now, as above.
**Found on the way:** a press on the Calendar brings the Calendar in front of the side form; at Keep editing the caret went
back into a box hidden behind it. Keep editing now brings the side form back in front (his D3413 142 A, "back into view").

## Part 3 — stopped

The count seam `useGuardCount(id, count)` only counts a form that has a row in the guard's table: `formsAtRisk` walks
`GUARD_ORDER` and reads only rows there (`ui/guard.ts`). There is no row for the "Default window" or for either clear form,
and none of the existing rows fits (each names its own form and its own close). To build part 3, `ui/guard.ts` needs —
the same shape as Help's bug report (`helpbug`, G1-3b):
- three ids in `GuardRowId` (say `defwin`, `clearold`, `clearlog`);
- three rows, each `no(…)` with `form: { at: 2, page: true }` and an `open` of `formCount(<id>) != null`;
- the three ids in `GUARD_ORDER`;
- and their names, "Default window", "Clear old clutter", "Clear edit history", in `ui/discard-names.ts`;
- the roll-call test (`msq-guard-rollcall.test.ts`) likely lists the rows too.
Then `ui/InputsPage.tsx` and `ui/AdminPage.tsx`'s Data section each call `useGuardCount` (the Period changed and a date
picked; Weeks ahead and "run to that week's Sunday"). **Needs the coordinator's word on `ui/guard.ts`** (and on
`ui/discard-names.ts`, for the words — new words, the Fable word read, his D2441). Nothing of part 3 was written.

## Readings (the builder's — none is his rule)

1. **The pop-up's own card steps down when G1's card comes up, in both shapes** (the Inputs page's window too). The brief
   said "one card, the door's, never two"; built, it was two on screen (the own card stayed under the door's when the door
   was reached by the keys). Stepping down reads as its Keep editing; nothing typed is lost. The window shape was given the
   same rule so the app behaves the same everywhere; G1-2b's "one card, ours" test still passes.
2. **Every side-form swap of the Calendar asks**, not only the presses card 157 named — "+ Add" or a holiday pressed with
   "Every Friday" changed too, and a holiday pressed while another holiday's form is changed. Read from the page's line
   "another Calendar form taking a half-typed one's place" (D3413, D3446).
3. **Keep editing brings the side form back in front** of the Calendar (above) — read from 142 A, "back into view".
4. **The pop-up's card 9px in at every width** — measured to stand its pointer under the ✕, as the drawing did.
5. **The undrawn-rows line of the roll-call test** carries rows 5, 6 and 8 too; only '9' was taken out, the title left.

Ruled, cited: his D3442 reading 14; card 154 part 1; D1622; D3413 141 A, 142 A; D3446 (card 157 A; card 156 part 1);
D1626 (the card at the control pressed); D3442 reading 8 (the holiday form stays across pages, never named).

## Open items

1. Part 3 — blocked on `ui/guard.ts` (above).
2. Reads owed: Astra and a fresh, blind Opus on the finished code (the standing code read); Fable on his standing call
   for the multi-squadron build's bug checks.
3. The two failing tests that are not this build's (above) — for the coordinator to file or re-point; and the document
   check's D3447 map line (`backlog-archive.mjs --rulings`).
4. Not pressed: the pop-up on the Scheduler Board (the same component and shape as Edit Schedule's — tested on Edit
   Schedule only); the Calendar's swaps on a phone (tabbed: the Month and Holidays tabs, the side form a foot panel).
5. The view switch with the pop-up up is reached here by the keys only: the pop-up's grey round covers the badge, and
   card 156 says the chip inside the pop-up is never reached.

```
Status: READY FOR INDEPENDENT REVIEW (parts 1, 2, 4) | BLOCKED (part 3 — ui/guard.ts off limits)
Changes: InputWindow pop-up asks its own question (part 1); the Calendar's side-form swaps ask (part 2); the leave-period buttons' mark off (part 4); browser cases; this report
Checks: the table above
Open items: five, above
Readings: five, above
```
