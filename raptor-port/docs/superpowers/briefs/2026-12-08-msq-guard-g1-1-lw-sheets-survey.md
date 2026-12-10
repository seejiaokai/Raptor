# G1-1 — which Leave War sheets lose what a door closes (survey, chat 316, 8 Dec 26)

A read-only survey (a fresh Explore helper, the host checking the sheets it builds from) of every `<Sheet>` in
`src/leavewar/ui/`, for the KR plan §16.3 G1-1: which boxes a door loses when it closes the sheet by its own `onClose`
(`Sheet.tsx` MARK's closer), versus saved as changed, on close or on unmount. Line numbers as of `5ccb29ae7`. A sheet
that loses boxes passes `count` to `<Sheet>` (G1-1, chat 316): its boxes that differ from how it opened.

**Two findings for G1-2's brief, not G1-1's count (the builder's reading — a fresh Fable to check):**
1. **Boxes that save only on blur are lost at a door with no blur.** The browser sends no blur when a focused box is
   removed (the app's own note, `BalancesPage.tsx` l.214). A door that closes a sheet while such a box still has the
   focus (an iPhone tap that leaves the box focused, a key, the bell's line, midnight) loses what is typed: Grades'
   rename box (`GradesSheet.tsx NameBox`) and its new-grade row (`draft`), the OIL tracker settings' number boxes
   (`OilTracker.tsx IntField`), and the event presets' name and short boxes when opened from the event sheet. Q-G
   ("a box that saves itself when left is never counted") assumes the save happens; the fix is the door's, not a count:
   blur the focused box before closing (as `EventSheet.tsx typesBack` already does), or an unmount saver.
2. **The event presets opened from the event sheet** (`EventSheet.tsx`, `presets=false`): a door calls the parent's
   `onClose` straight, so the whole event draft behind it goes too.

## Sheets that lose boxes (each gets `count`)

| # | Sheet (file, testid) | Boxes a door loses (state — opens with) | Record |
|---|---|---|---|
| 1 | `BidPicker.tsx` `bid-picker` (onClose `closeKeeping`: a held bid's words and an approved leave's words are KEPT) | new bid's words `draft` (remarks, till, documents — only with no held bid and no leave row; files picked = Q-B2 `always`); Duration `portion` (`onlyPortion ?? …`); picked range `range` (null); "All n days" / the day `pick`; Grant OIL `oilNote`, `oilGiven` (`credit?.…`), `oilPick` + `oilOther` (one box, `oilStart(credit?.days)`); Post out `poOutcome` ('overseas'), `poDate` (date); Post in `piDate` (date) | person + date; held bid `held.rec.id` |
| 2 | `SelectSheet.tsx` `select-sheet` (onClose `closeKeeping`: words onto existing bids / war leave, one person dragged, are KEPT) | `portion` ('full'); Grant OIL `oilPick`+`oilOther`, `oilNote`, `oilGiven`; `poOutcome`, `poDate` (sel.from), `piDate` (sel.from); `words` over empty days only | none (`sel.cells`) |
| 3 | `CounterForm.tsx` `counter-form` (Save commits) | `label`; `mode`; `filter` (each field: seat, catMode, cats, quals, notQuals); `slots` (each count, each filter); `showPeople`; `amber`; `red`; `amberPt`; `redPt` | `ruleId` / `existing.id`; new: none |
| 4 | `ManningSheet.tsx` `manning-sheet` (admin; Save) | `amber`, `red` (re-seeded when stored numbers change) | `ruleId` |
| 5 | `ReqNameForm.tsx` `req-name-form` (Save / Enter) | `name` (`reqRowNames()[seat]`) | seat |
| 6 | `ReqPanel.tsx` `req-panel` (Apply / Enter) | `num` (''), `mode` ('days') | none |
| 7 | `WarSheet.tsx` `war-sheet` "New leave war" (Create) | Name `typed` (null — the box shows the app's name from the dates, D2158: not counted until typed); dates `range` (`initial` or null) | none (new) |
| 8 | `EventSheet.tsx` `event-sheet` (Save) | `text`; `pressed`; `otherKind`; `grid` (counted only once `gridTyped` — the app suggests it); `scope`; `mode`; `range`. Its `event-types-sheet`'s AddType row: `name`, `short`, `kind` ('off') | line + date (a band its from–to); fresh: none |
| 9 | `DayList.tsx` `daylist-sheet` — the inline OIL award editor (Edit… → Save `editAward`); the rest of the sheet KEPT | `eWhy`, `eWho`, `eDays`, `eHalf` — opened values are those set at Edit… (l.314), not the `useState` defaults | award `editing` = `rec.id` |
| 10 | `OilTracker.tsx` `oil-sheet` "OIL tracker" — the award / correction editor (D2173, D3413: two boxes ask) | award: `eAmt`, `eHalf`, `eReason`, `eGiven` (`startEdit`); correction: `eAmt`, `eDate`, `eReason` (`startCorrEdit`) | `editId` (ledger id) |
| 11 | `OilTracker.tsx` the credit bar (`CreditForm.tsx`) | `amt` ('1'), `sign` (1), `date` (today), `reason`, `given`, `half` (null); the people picked `sel` | none (new grant) |
| 12 | `OpenDatesSheet.tsx` `open-dates` — the exact-days calendar only (month taps save at once) | `draft` (the stretch's from–to, or null for new) | `editing` (the stretch) |

## Sheets that lose nothing (no `count`)

`raptor-sheet` and `award-sheet` (show-only); `postout-sheet` (saves on change; its `askDate` waits on purpose for the
"Delete … now?" card, D1102); `postin-sheet`; `ClosedNoteSheet` (kept by `closeKeeping`); `EventsSheet`; `GradesSheet`
(box by box — but see finding 1); `OilTracker` settings (chips save at once — but see finding 1); `PersonWindow` (FigBox
saves on unmount); `RemarksSheet` (LeaveWords' unmount saver); `SettingsSheet`.

## Readings to name in G1-2's brief

- A Duration, a range or "All n days" picked before a leave button counts as a box (Q-B: "a pick") — so a bid window with
  AM picked and a range picked asks at a door (the builder's reading of D3364 Q-A 1 and Q-B).
- An auto-filled box (the new war's name, an event's On grid suggestion, the Grant OIL boxes prefilled from an award) is
  not counted until he changes it (the fold's reading told with round one).
- One control one box: the Grant OIL amount (pick + other box) is one box; a counter's filter counts each of its fields.
