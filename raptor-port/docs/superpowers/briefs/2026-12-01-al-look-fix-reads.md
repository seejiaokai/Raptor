# [AL-LOOK] the narrow reads of the fixes (b19be8c54..0e3857473) — a fresh Opus and a fresh Fable, each blind; chat 229, 1 Dec 26

The brief: `2026-12-01-al-look-fix-read-brief.md`. Both replies, whole.

## Opus

FIX-READ-OPUS

PASS

Scope: the 14 commits from b19be8c54 to 0e3857473, code under raptor-port/src only. I read the fix list and the step-2 table. I did not open the evidence sheet or any reader's report.

Tests, run from raptor-port/: al-baseline, al-emptied, al-gaps, al-key, al-older, engine/parity, html, amendretest, unavmark, publish and lift-css. 11 files, 291 tests, all passing. No file was changed.

What I checked for each fix:
- **W1, slotCell.** The emptied-seat place is drawn only when the seat carries a published or waiting mark, so an unmarked empty seat and a pristine week are byte for byte as before. Edit Schedule takes the editable branch first, so it is untouched. The fix holds on View-only's issued face, its working draft (waiting) and a look back.
- **W3, itMarks.** A waiting mark compares against dayCurVer. A published mark n compares against the snapshot of version n−1. Both read the live version list, which the swap leaves alone, so a look back at AL2 on a day at AL6 compares against AL1. That is correct. A saved plan and a draft day get no data-alc or data-aln, so the block keeps the OG tag as before. The version lookup runs only when the wave's key is marked. After an Unpublish, the reopened marks are waiting and compare against the restored prior version, which is correct. A pristine week is byte-identical (al-baseline passes).
- **Item 2, slots.ts.** Publishing a day deletes that day's pending marks (publish.ts around line 508), so a `.who` key left from the draft never reaches a published day. On a published day the edit maps to `.label` as before. Unpublishing the Original leaves pending alone: a `.label` mark from a crew-name edit made while published then counts as one on the draft day. That is unchanged behaviour, not new.
- **Item 7, bookTail.** passMemo keys it by kind, day and the day object. Inside withDaySnap, DAYS[di] is the snapshot's object, so a look builds its own index from snap.c and never reuses the live one. publishReadPass opens only per dayHTML, boardHTML or boardSignHTML, so no cross-day leak can happen. Prefix matching through ridKey and the trailing-digit split works for `.x`, `.pax.` and `a:` lists. On the board, `upto` now also draws "+" boxes for unmarked holes before the last marked place. That matches the hole the list itself held before trimming, so it is harmless.
- **Item 9.** The 'ns' value is only computed outside a look, because a look's pending list is empty. nextSeq reads the live amendment list, which no swap changes, so nothing leaks into the live paint.
- **Items 4, 5 and 6.** Item 4 is guarded by `!oilm`, and goneAttr reads the swapped book inside a look. Item 5: npub does not depend on the note's text, so an emptied public note still passes notePub. Item 6 is CSS only.
- **Items 1, 3 and 8 and fault 2.** CSS only. I judged them by reading the rules; I did not measure them in a browser.

Findings (none blocks):

1. (reading) **A blank hinted box whose shared key changed for another reason looks emptied.** Case: a published day, a sim row with a blank label (the "EP SIM" hint showing), and the scheduler types a crew name, or toggles CX, the flag or the ⓘ. On the working board, item 3's rule draws the "emptied" short mark on the label box even though the label was never emptied. On a crew-name row it is a second mark beside the crew name's own. The same happens with a Ground item's name (the prog key also carries CX, flag, ⓘ, reason and source) and a duty block's label (its key also carries the desk's wave and the no-conflict flag). Cause: the label key bundles several fields (restore.ts dayKeys), and the CSS rule `:is(input,textarea):placeholder-shown:is([data-alc],[data-aln])` cannot tell a box that was emptied from one that was always blank. The week's read-only `:empty` rule already does the same, so this is consistent with the week, not a regression. Possible fix, if he rules that only an emptied box wears it: in board-html.ts sbName/sbTxt, add a class only when the box's own text differs from the issued text, and scope the rule to that class. Test to write first: on a published day with a blank sim label, set `.who`; the label textarea should carry no emptied class.
2. (reading) **An in-time line changed at an older amendment loses its older dot.** Case: AL1 changes line A, AL3 changes line B, and the day is at AL3. Line B is marked as the newest and line A carries nothing. Before the fix, A wrongly wore AL3's mark. The book keeps one number per key, so AL1 is not recorded for line A any more. Recovering it would mean comparing the lines version by version. This needs his call before anyone builds it.
3. (tidiness, filed) **One waiting mark still reads the amendment list for each request.** html.ts unavPendAtt still calls nextSeq once per waiting request row. Item 9 memoised only alAttr. There are few such rows, so the cost is small.

Rulings: none this session (read-only).
## Fable

FIX-READ-FABLE

PASS — with one finding to fix or list, and two low ones. Nothing a fix broke that held before.

Tests run (11 files, 291 tests, all green): al-baseline, engine/parity, html, al-emptied, al-gaps, al-key, al-older, amendretest, unavmark, publish, lift-css. No full suite, no browser, no build. Read only; no file changed.

Checked and holding:
- W1 (`html.ts slotCell`), W2 (doubled `[data-aln]` weight), items 1, 4, 5, 6, 8: each fixes its item; working copy, issued face, View-only draft, both look backs follow the same path; a saved plan and a draft day draw nothing (no mark string reaches the new branches).
- Item 7 `publish.ts bookTail`: index remembered per day AND day object, so a look back (its own day object and its own book) never reads the live index or the reverse; the issued face and the official-warnings pass share one object and the same day's marks. Empty book returns before any work. Every caller is inside a read pass.
- Item 9: the next number is asked only for a waiting mark, which no look has (waiting marks are emptied in the swap); cannot leak.
- Item 2 `slots.ts txtSet`: a day published AFTER a draft crew-name edit is clean — first publish clears the day's waiting marks, so no `.who` key survives.
- Pristine week: byte-identical (al-baseline, parity green; every new branch returns '' on an empty book).
- `itMarks` cost: version lookups only when the wave's key is marked. Look back: compares against the version before ALn from the look's own book — correct.

Findings

1. An in-time line changed by an EARLIER amendment loses its mark once another line of the same wave changes. (Traced by reading; not run.)
   - State: Mon Original → AL1 changes line 1 → AL2 changes line 2 (or: AL1 changes line 1, then line 2 edited and waiting).
   - Face: working copy, issued face, View-only draft, look at AL2 (week and board).
   - Drawn wrong: line 2 marked correctly; line 1 carries NO mark. The step-2 table says it stays as an older mark (AL1's colour, no line). In the waiting case the issued face still shows line 1 marked, the working copy does not.
   - Cause: `raptor-port/src/ui/html.ts itMarks` — compares only against version n−1 of the key's latest number; a line found there returns ''.
   - Fix: for a line found in the base version, read that base snapshot's own mark for the key (`snap.c[ridKey('it:…')]` = k); if k, compare the line against version k−1's wave, and so on down; the first version where it is not found gives ` data-alc="k" data-alo="1" title="Changed at ALk"` (no `data-alo` only if k equals the face's version). Bounded by the day's versions, still only when the key is marked.
   - Test first (al-gaps): publish AL1 with line 1 changed, AL2 with line 2 changed; expect line 1's span `data-alc="1"` + `data-alo`, line 2 `data-alc="2"` without. Second: AL1 line 1, line 2 waiting → line 1 `data-alc="1"`, line 2 `data-aln="2"`.

2. (low) Unpublish back to a draft: label and crew name edited while published stay ONE waiting mark; the draft day counts 1 where a pure draft counts 2; a further crew-name edit there adds a `.who` key (2 for one box). Cause: `slots.ts txtSet` folds by the day's state at edit time. Fix, if wanted: at `publish.ts unpublishDay` (Original branch) leave as is and accept — (reading) a draft's count is a raw edit count; recommend list, not fix.

3. (low, reading) Item 3's new hinted-box rule and the remark rule it copies set `text-decoration:none` at a weight far below the word-underline rule (two parts against ten), so it does not win. Harmless only if the browser draws no underline under a hint. The re-walk pictured Chromium; his iPhone's Safari is unchecked — one phone picture of an emptied sim label (waiting) would settle it. Fix if doubled: add `:not(:placeholder-shown)` for `input,textarea` to the two word-underline rules.

Tidiness (not fixed): `itMarks` calls `dayCurVer` per marked waiting wave rather than once per day; `txtSet` parses the day by hand where `keyDay` serves.
## Cases A and B (954f229cb, 350f421ae) — a fresh Fable

FIX-READ-AB-FABLE

FAIL — one face of case B; case A and the engine change pass.

Read from commits 954f229cb and 350f421ae. The seven named test files pass (189 tests). Nothing was run in a browser.

**Finding 1 — case B is not closed on Edit Schedule's week (typed boxes).**
- State: a sim row whose label was always blank; its typed crew name (or CX) changed, waiting or just published as the newest.
- Face: Edit Schedule week, the box editable.
- Drawn wrong: the box's grey "—" still carries the amendment's line under it (dotted waiting, solid newest), which is the emptied-place look on a typed page.
- Cause: `html.ts ted` adds `alnemp`, but `04-pucks-sections.css` only skips it in the three `:empty…::after` rules, two of which already exclude `[contenteditable]`. The typed page's emptied look comes from the word-line rules (`…[data-alc]:not([data-alo])…{text-decoration:underline solid}` and `…[data-aln]…{underline dotted}`) decorating `.txed:empty::before` (`12-schedule-editing.css`), and those never mention `alnemp`.
- Fix: add `:where(:not(.alnemp:empty))` to those two word-line selectors (no weight change).
- Failing test first: jsdom cannot see this, so in `e2e/amendbatch.spec.ts` — blank sim label, crew name changed on a published day, Edit Schedule: the label box's computed `text-decoration-line` is `none`; a label that had words and was emptied keeps `underline`.

**Checked and right**
- `alcAttr` is `alAttr`'s old expression verbatim, so the string is unchanged; one-line engine style matches the file.
- Pristine week: `alAttr` returns '' and `emptyBoxMark` returns at once; no walk, HTML unchanged.
- Walk-backs are reached only for a marked key (and, for B, an empty box); `lim` falls strictly, so they are bounded by the day's versions.
- Looks and issued face: the mark comes from the swapped book and `alcAttr` from the swap's version; the walk only reads lower-numbered versions; `dayCurVer` is reached only for a waiting mark, which a swap never has.
- `emptiedMark`'s day swap is restored in `finally` and calls nothing that reads the face.
- `AL_ATTR` matches both `alAttr` strings; every `data-bfld` box's path equals its mark's key; the read-only Remarks box keeps its own rule.

**Not findings, for the host's call**
- Rule question: AL1 changes line 1, AL2 only deletes line 2 (or the deletion is waiting) — line 1 is drawn as AL2 newest (or waiting), not AL1 older. The commit keeps this on purpose ("old rule", tested); the step-2 table would read it as AL1 older.
- Cost, small: `alHemp` calls `alAttr` a third time per hinted R/B box; `emptiedMark` and `itMarks` rebuild `dayVersions` (and `dayCurVer` for a waiting mark) per marked empty box, not once per day per paint. Both are bounded and never run on an unmarked day.
- `emptiedMark` with a missing earlier version answers "never emptied", where `itMarks` marks every line; this only arises with a malformed book.