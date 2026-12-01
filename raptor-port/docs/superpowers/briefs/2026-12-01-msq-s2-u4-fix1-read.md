Model: Opus 5.5 (claude-opus-5-5)

# Fix read of 3fddfa37b (worktree D:/wt/a225-u4): the fresh, blind Opus reader

Fault 2's fix and fault 3's fix are right and complete. Fault 1's fix closes the case it was given, but it has two problems. First, it leaves a lasting change that it claims not to leave (finding A). Second, it misses one path other than the search box: the archived row's own Save name (finding B). B brings back the original harm exactly: work that is counted, hidden behind a shut fold.

My proof files were `zz-fixread-proof-1.test.tsx` and `zz-fixread-proof-2.test.tsx` in `raptor-port/src/ui/`. I ran each one alone and then deleted both. `git status` now shows only `raptor-port/.tmp/`, which was already there. The host's own commit 8cb112fef landed while I worked; it is not mine.

## Finding B (low; the same class as Fable's finding 2, which Fable rated low to medium): the row's own Save name folds the Archived fold over his open row once the search is cleared

**Scenario:** Kestrel on 149, Merlin archived.
1. He types "merlin" in the search, opens Merlin's row in the fold, types "Wizard" and picks a post-in date of 16 Jul.
2. He presses Save name. The search no longer matches "Wizard", so the fold hides; the row is held.
3. He clears the search.

**Expected (R7, decision 3, "back open on clearing"):** the fold is open on his row, with the date there.
**Actual:** "▸ Archived" is shut, no editor shows, and the work is still counted. No note appears.

**Test B2:**
```
await p.find('merlin'); press mer9's row; typeIn('#accArCs','Wizard'); pick '2026-07-16' in #accArPostIn's calendar
await p.press(p.$('#accArSave')); await p.find('')
expect({ open, date, counted: workOn('archrow'), notes }).toEqual({ open:'true', date:'2026-07-16', counted:true, notes:0 })
```
**Output:**
```
- "date": "2026-07-16", + "date": null,
- "open": "true",       + "open": "false",
  "counted": true, "notes": 0
Tests 1 failed
```
Test B (the same without a date) also fails: open "false", editor null; counted is false there. The control, Save name with no search typed, passes: the fold stays open.

**Cause:** `UsersPanel.tsx` l.2284, `const keepArch = drawn && … && archOpenNow`. The change handler reads the draw before the change. After Save name, the row is already off the page (`drawn` is false), so nothing is kept. `tap[ARCHIVED]` stays false, and `foldIsOpen` has no `held` for an archived man, because `openPlace` returns null for him.

## Finding A (low): the fix leaves a lasting change to his no-search Archived choice, unlike the squadron folds

`keepArch` writes `tap[ARCHIVED]=true` on any change of the search while his row is drawn, and nothing takes it back.
- **A:** type "merlin", open his row, narrow the search to "merli", press Cancel, clear the search. The fold is open, but he had it shut before the search.
- **A2:** type "merlin", open his row, clear the search (kept open, as intended), press Cancel. The fold is still open.
- **Control:** the same steps with Ranger under 142 pass; 142 folds back.

This goes against R3 ("each fold as he left it before the search") and R7 ("its fold state underneath kept"). It also contradicts the fix's own comment, "a row he closed first leaves nothing behind". The new pin test covers only the case where the row is closed before any change of the search.

**Output:**
```
A:  AssertionError: expected 'true' to be 'false'   (zz-fixread-proof-1.test.tsx:49)
A2: AssertionError: expected 'true' to be 'false'   (:59)
Tests 3 failed | 3 passed (6)   [A, A2, B failed; A2 control, B control and C passed]
```

## Exact fix for A and B together (recommended; I have not run it)

Hold the Archived fold open on the open archived row as the model holds a squadron's fold, instead of writing his tap.
1. Add the state: `const [archOver, setArchOver] = useState<string|null>(null)`.
2. Work out `const archHeld = !!editing && archOver === editing && !!P(editing)?.archived`.
3. Pass `held: heldPlace ?? (archHeld ? ARCHIVED : null)` to `withPage` (l.2158).
4. After `drawn` is worked out (l.2183), add: `if (drawn && editing && P(editing)?.archived && archOver !== editing) setArchOver(editing)`.
5. In `pressArch`, when `archOpenNow && archHeld`, call `setArchOver(null)` before its `setFolds`. His press then still folds the fold over the row, held and counted, which keeps the R3a pin.
6. Remove the `keepArch` lines at l.2284–2287 and restore the old one-line `setFolds`.

What this gives:
- Clearing the search with the row open keeps the fold open.
- Save name out of the search, then clearing, keeps it open.
- Closing the row lets the fold return to his tap, so nothing lasting is left.
- `stillListed` and ListAt read `folds` only and are untouched.

**Narrower alternative (fixes B only; A stays):** at l.2378, `onWrote={() => { ownWrite(pid); if (archOpenNow) setFolds(fo => fo.tap[ARCHIVED] ? fo : { ...fo, tap: { ...fo.tap, [ARCHIVED]: true } }) }}`.

Tests to add: A, A2 (with the Ranger control), B and B2 above.

## Explicit negatives

### Fault 1's fix
- It does fire when he types a search that hides the fold over his row: "merlin", then row open, "Wizard" typed, "merlinzz". The page shows "Nobody matches." alone and the fold is hidden. When the search is cleared, the fold is open on his row with "Wizard" and the work counted. My test C passes.
- It does not fire when his own press on "▾ Archived" has folded the fold: `archOpenNow` is false, so the pin holds.
- It is pure under strict mode.
- No landing needs it. Every landing writes `tap[ARCHIVED]` itself, and a landing for another man closes the row.
- A squadron pick does not change the search; the row closes on a pick.
- Undo does not change the search.

### Fault 2's fix: no landing broken (proof-2, 6 of 6 passed)
- L1: a bell for the open archived man, in the fold "merlin" opened. The search is cleared, the fold is open, his typing is there, ringed, counted, no note.
- L2: the same while "merlinzz" hides the fold. The search is cleared, the fold is open, the typing is there, ringed.
- L3: a bell for the open man found by the search in a fold (Ranger under 142). The search is cleared, 142 is open, his row open and ringed.
- L4: a landing shaped like "Edit on 142 →" (it opens his row) under a search that hides him. The search is cleared, the row open and ringed.
- L5: a bell for an archived man under a search for someone else. The search is cleared, the fold is open, ringed.
- L6: his presses during the search are not carried past a landing.
- The keep branch of `landingSearch` (null) can no longer be reached: "found" now always implies "listed", because `rowInView` counts fold rows whatever their open state, and a search only narrows the list. So every landing on the open man clears the search. That is harmless, and the `found` parameter could be dropped.
- The change to `landWrites` (`q: u || to !== null ? {} : q`) is close to a no-op once the search is cleared, since `q` is read only while a search is typed. It is correct.
- A ringed row stays hidden only where a Filter tick hides him. That is the owner's question, not a finding.

### Fault 3's fix
- `.cs-long` is drawn only by PersonFields, which serves "+ Add a person" (accAdd) and Give access → New person (apv). The sign-up card's copy sits outside `#page-admin`.
- These are untouched: the Role box's pair (its own `:has` rule), Give access's on-the-roster mode (no PersonFields), and the archived row's Callsign/Post in pair (no `.cs-long`).
- No phone rule changes `.adm-2col`'s direction.
- With no warning, the pair keeps its foot alignment. Both labels are one line ("Callsign/Name", "Initials"), so lining up at the head changes nothing beside the warning. The new browser test checks this at 1536 wide at 125% and at 402 wide.

### Coverage of the twin paths
- Fault 2: covered (the tick case plus a control in §46; the landings by the existing files and by my L1–L6).
- Fault 1: the Save name path and the lasting change (A, A2, B, B2) are not covered.

## Not checked
- I ran no browser test and no build. Fault 3's layout I read from the CSS only, and I did not check it below 402 wide.
- I did not run the existing suites. Per the brief, I ran only my own files.
- The recommended fix for A and B is not implemented or run.