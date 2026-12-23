# G1 fourth fix round — blind code read (fresh Fable)

I read an exported copy of `5254ed037` (folder `D:/raptor-work/325/rc5`), blind: no other reader's report, no builder
brief, no handoff block (none was pasted into my context). I changed no file in the copy; my one proof test was copied
in, run once and deleted (`git status` clean of my files after).

## Verdict in one paragraph

The structural fix does what it claims on the roads it covers: the war's two door helpers, the Tracker's question, the
view switch, the slim bar, the Create refusals and the day list's three named presses all behave as the brief says, and
all six changed test files pass here. **But the day list still loses the award editor's two typed boxes silently at a
press this round did not route through its new helper (finding 1, proved), and the day list's helper has no "still"
check of its own (finding 2, proved)** — the same shape this round set out to close, in the one helper the roll-call does
not list. Nothing I found writes OIL, a record or a squadron wrongly.

## Findings

### F1 (medium) — the day list: Delete on ANOTHER line still drops the award editor's two typed boxes, nothing asked
- **Place:** `raptor-port/src/leavewar/ui/DayList.tsx:273` (`dl-remove-…`, an approved leave's Delete), and by the same
  cause `:312` (`dl-clear-…`, a bid's Delete) and `:370` (`dl-seen-…`, "OK, seen" on a replaced-bid notice). The list
  folds in `leavewar/ui/Matrix.tsx:3723` (`listOpen` needs the day's corner mark, i.e. more than one entry).
- **What a person sees:** a day holding one OIL award and one leave. Edit… on the award, type a new Reason and a new
  Given by. Press Delete on the leave's line. The whole day list is taken away (the day now holds one entry, so the grid
  swaps the list for the one-day window) and both typed boxes are gone. No "Discard what you typed?".
- **Cause:** items 5 and 6 routed three presses through `askEditorThen` (same award's Edit…, another award's Edit…,
  Move). Any press that removes the day's second-last entry closes the list just as Move does, and none of them goes
  through the helper.
- **Proof (run, fails as predicted):** `D:/raptor-work/325/reads5/fable-scratch/fable5-daylist-move-gone.test.tsx`, third
  case — after the press: `{"asked":false,"kept":false,"list":false,"awards":1}`. Its premises (list open, editor open,
  two boxes typed, Delete drawn) all passed before the press.
- **Not proved, same cause:** the bid's Delete and "OK, seen" — I ran only the leave's Delete.
- **Deliberately not a finding:** Delete on the award being edited itself (he is deleting the very record; like deleting
  an open row).
- **Fix, step by step:**
  1. In `DayList.tsx`, add `const foldsList = (id: string) => view.all.filter(c => c.id !== id).length < 2` (the host to
     check it against Matrix's `listOpen` — a day with a commitment under Unavailable or an away bid keeps its list at
     one entry, and must then not ask).
  2. Wrap the three handlers: `onClick={e => (foldsList(c.id) ? askEditorThen(e.currentTarget, run) : run())}` where
     `run` is today's body (`flushOf` + `act(...)`). `DeleteChip` must hand the press over as `MoveChip` now does
     (`SheetActions.tsx`).
  3. Keep editing: nothing deleted, list and editor as typed. Discard: the delete goes on as today. One box: at once.
  4. Tests beside item 6's in `ui/msq-guard-discard-lw.test.tsx`: two boxes asks (card under that Delete), Keep editing,
     Discard, one-box pin, and a three-entry day where Delete does NOT ask (the list stays, nothing lost).
  5. This is a reading of his D3349 by the same analogy as Move — put it to him with the others (see the records note).

### F2 (low) — the day list's helper does not judge the press again after his answer
- **Place:** `DayList.tsx:181–188` (`askEditorThen`), used at `:194` and `:204`.
- **What a person loses:** with the card standing at Move, the leave is deleted by another admin (the list stays up — two
  awards left, no Move button any more). Discard then closes the list and drops the two typed boxes for a Move that
  cannot happen. The same at another award's Edit…: that award deleted meanwhile, Discard folds the first editor and
  opens nothing.
- **Cause:** `then()` runs straight after Discard with the record and the `rec` captured at the press; no check that
  the record is still there or still his to move. This is exactly the "still" this round gave `askWarSwitch`.
- **Proof (run, both fail as predicted):** the same scratch file, cases one and two (`expected [false, null] to deeply
  equal [true, 'Recovery, typed']`; `expected null to be 'Recovery, typed'`).
- **Weight:** needs another person's change landing under the card, as the round's own item 1 scenarios do.
- **Fix:** give `askEditorThen(btn, then, still?)` a third argument; judge it before asking and again after Discard
  (`if (go && (!still || still())) then()`). Move: `() => movableRecords([{ personId, date }]).some(m => m.id === id)`.
  Another award's Edit…: `() => role-is-admin-now && oilOnDay(personId, date).some(r => r.id === id && r.award)`, and
  have `openEditor` read the award fresh from `oilOnDay` rather than the `rec` of the press. Two tests from my scratch
  file.

### F3 (low, tests) — the roll-call does not cover the helper where F1 and F2 sit
- **Place:** `ui/msq-guard-rollcall.test.ts`, `STILL_HELPERS` (five names).
- The brief says "every place in the app that uses those helpers". True for those five; but `askSheet`, `askDiscard`
  and `askDiscardAt`/`discardFirst` have 20-odd other callers that ask and then act, with no cell. A new door built on
  `askSheet` (as the day list's was) passes the roll-call untouched.
- **Fix:** add `askSheet` and `askDiscard` (and, if wanted, `askDiscardAt`) to the scan, each caller given a cell — "has
  it", or why nothing can change under the card.

### F4 (low, tests) — one older test loosened
- **Place:** `ui/msq-guard-discard-warswitch.test.tsx`, the G1-fix3 item 4 roll (`ROLL[].holds`).
- The four patterns used to pin each call's own "does this change the war" test (`to !== period.id`, `!!c.war &&
  c.war !== period.id`, …). They now accept any options object (`askWarSwitch\(\{[^\n]*\}, …`), so `differs: false`
  written by mistake would pass. No ruling is named for the loosening; it followed the signature change.
- **Fix:** keep `differs: <the expression>` inside each pattern.

## Notes that are not findings
- **Undo keys (item 7), a likely gap I could not prove:** the four sheets are also drawn outside the Input window —
  `ui/InputsPage.tsx:1069` (a row's OIL chip), `ui/OilWaitSheet.tsx:41`, `ui/MedMoveConfirm.tsx:52–59` — with no hold on
  the keys. If an Input window with typed Remarks can be open behind one of those, Ctrl+Z would move it the same way.
  Needs a real browser. A sturdier fix is to call `useNoTextUndoBehind(true)` inside the four sheet components.
- **Item 7's browser test** covers the OIL question only, not the other three sheets, nor the release afterwards. I did
  not run it (no browser tests allowed).
- **Records:** items 5 and 6 (and the Period picker, clash line and Approvals asks) rest on "the coordinator's
  reading". I found no READING, OPEN mark for them in the rulings' rows of this copy; the handoff block is blanked, so
  they may be listed there. The host should confirm they are put to him (D2611).
- **Item 3's test** proves only the switch to the member view with "Discard them"; the way back to the admin view and
  "Save them" are not tested.
- **I did not see any test fail before its fix** — I could not revert source in a read-only copy. All six changed files
  pass: roll-call 72, pick rights 10, bell re-check 6, Leave War discard 47, war switch 46, edit-rights readers 4.

## Explicit negatives — checked, nothing found
- **`askWarSwitch` / `askOtherSheets`:** `still` is judged before the card and again after Discard, before
  `closeAsADoor`; every one of the six callers read. The three "must not" cells hold: a war cannot be deleted in the
  app (no delete in the war's store), so a war switch cannot fail under the card.
- **A `still` that is wrong:** the clash strip is drawn for an admin only (`Chrome.tsx:670`, `:689`), so role-admin
  refuses nobody who may press it. "Create the period" keeps its "Only a scheduler…" note ahead of everything.
- **Create's refusal said at once:** `createWarProblem` returns all four refusals in `createWar`'s own order, and
  `createWar` calls it, so they cannot differ; the schedule's twin adds only the year's shape.
- **The Tracker's question:** `still` is read after the answer and before Save or Discard, at all three callers (pick,
  bell, view switch) and in the wait behind an earlier question. "Save them" as a Stay loses nothing — the edits stay
  unsaved behind Save changes. The landing on his own squadron rightly passes none.
- **Pick, view switch, bell, page door after "Discard what you typed?":** each runs its whole order again from its
  first check before anything closes.
- **Day list:** same award, other award and Move all ask at two boxes, under the button pressed; one box is quiet;
  Move's Discard saves only the moved line's own self-saving words, as Move does today, and nothing on Keep editing.
  Mouse, touch and keys reach the same handler.
- **Asking where it must not:** no Cancel, Save, one-box or search press was routed into a question by this patch.
- **The four Input window sheets** hold no box to type in (`UpchitConfirm`, `MedClashConfirm`, `OilConfirm`,
  `DocConfirm` — no input, textarea or select), so holding the keys costs nothing typed inside them; the hold is lifted
  when the sheet goes or the window unmounts.
- **Slim bar:** drawn for an admin only, from the same store read as the Approvals page.
- **OIL and squadrons:** no changed line writes OIL, a ledger row or another squadron's data.

## Tidiness — three questions of the changed lines (filed, not fixed)
1. `DayList.tsx`: `editorCount()` repeats the expression the Sheet's own `count` prop already builds a few lines down —
   should one feed the other?
2. `tracker/role.js` and `core.js` spell `typeof still === 'function' && !still()` three times while `sheetask.ts` has
   `stands()` — one shared spelling?
3. `trackerAtDoor`'s `still` is a default parameter, which is why the roll-call needs a special "its default" cell —
   would an explicit argument at the pick read more plainly?

## Files
- Report: `D:/raptor-work/325/reads5/g1e-read-fable.md`
- Proof test (three cases, all failing as predicted): `D:/raptor-work/325/reads5/fable-scratch/fable5-daylist-move-gone.test.tsx`; its run: `D:/raptor-work/325/reads5/fable-scratch/proof1.log`
- Runs of the six changed test files: `D:/raptor-work/325/reads5/fable-scratch/run-*.log`
