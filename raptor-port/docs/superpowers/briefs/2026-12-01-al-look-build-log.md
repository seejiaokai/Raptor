# [AL-LOOK] build log — chat 229, the night of 1 Dec 26

The builders' reports, kept as each arrives (steps 0b–2's report is with step 2's check,
`2026-12-01-al-look-step2-check-fable.md`). Step 3a's Fable table and check: `…-step3a-table-fable.md`, `…-step3a-check-fable.md`.

## Steps 3, 3a, 4, 5 — the second Opus builder's report (about 05:00–05:50), whole

AL-LOOK steps 3, 3a, 4 and 5 are built, committed and pushed to claude/al-look-build-229. None of it has been seen in a browser: the checks lock was held the whole run (first by msq-s2-u4-225's walk, then lw-small-226's), so `npm run build`, every browser test and the drawing check are NOT RUN. Type checks used `npx tsc -b` (0 errors) instead, and the specs were type-checked by hand.

**Step 2 extras**
- 77fc1e7f2: added the Fable check's eight untested cases to al-older.test.tsx. All passed. Its two deep copies now use structuredClone, which the code check asked for.
- 4202afab5: the check's ninth case, a look at one day nested inside a look at another, failed as the check predicted. Fixed test-first: the on-screen version is now held per day, not in one slot. No path nests a look today, so nothing anyone sees was wrong.

**Step 3 (7826da2ad), changed words**
- Changed words, cells and board boxes take their amendment's colour. A 1px line at offset 0 sits under them: solid for the newest, dotted for waiting, none for older.
- Gone: the "ALn" words, every outline, and the old tag that sat under a time.
- The rules are no longer limited to Edit Schedule and the board, so View-only's working draft shows waiting changes too (D2982).
- A waiting request's pill keeps its own colours and gets the dotted line (D2981). Stores chips take the colour.
- A probe in Chromium and WebKit showed a board box can underline its own words, so the try-out's box-wide line was not ported (D2977). One measured difference: in a wrapped remark the line also runs under the trailing space, a few px.
- Tests: six stylesheet tests in amendretest.test.tsx, all red before, green after. geometry.spec's old tag-under-the-time test was rewritten as "adds no height, not cut", purpose kept.

**Step 3a (030eb7f2c, plus fix 7c7e273a1), emptied places**
- A fresh Fable wrote the table first; it is in briefs.
- Built: the board's empty seat, including its "— FCP empty —" place in a look back; a desk left empty (the mark on its "+ add" box, or a small empty place where there is no such box); the read-only week's deleted remark; a cleared area. No marks in the board's OIL mode (D3019).
- al-emptied.test.tsx: 10 tests, 6 red before.
- A different fresh Fable checked it and failed it on two points. F1 (an older emptied box drew a line instead of the dot) is fixed test-first. F2 (the week's empty seat still said "AL1") was fixed by step 4.
- Left as today: D3011 (a man off a row that keeps others, or off a sim seat), D3015 (stores to none), D3020 (the board's empty remark box with its grey hint), D3013 (a late request once out). D3013 has no published mark to read yet.
- The checker thinks the board's emptied sim seat is cheap now.

**Step 4 (ff79dd0b4), pucks**
- Pucks show the bare number, solid or hollow-dotted. Older pucks show a 5px dot in a rule of its own, after the number. The lift-css pin still holds, and the dot keeps its corner next to an ALL AVAIL count.
- Browser tests rewritten (not run): amendbatch (number, plus a new older-dot test), og-tag-count, and changeswin (colour, line and history dot).

**Step 5 (5c76d76fa), the "Changed in" line**
- `changedInHTML` draws it under the Signed line on the week and the board's sign strip. It is built from the day's versions, and "waiting" comes from the same check the pending count uses (`dayHasChanges`).
- al-key.test.tsx: 6 tests, 5 red before.
- html.test.ts now checks the day head only for ">AL1<", since the key rightly lists AL1. al-older.test.tsx treats the key's entries as version labels.

Every commit: 66 touched suites (1323 tests) green, `lint:changed` no new finding, docsize OK.

**Departures from the approved drawing:**
- The key line's left inset is the Signed line's 15px, not the try-out's 12px, so the two lines start together.
- The board's line is the box's own underline (D2977 replaced the try-out's line across the box).
- The step-3 browser tests were moved into amendbatch.spec.ts, because the document check wants a browser test the rulings page already lists, and I may not edit `.claude/`.

**Words needing a fresh Fable, then his look (D2441):** "Changed in", "ALn waiting", and the screen reader's "Changes on this day: AL1, AL2, AL3 waiting". These are the plan's wording, not a ruling's.

**Unsure:**
- Whether a read-only emptied time's short line wraps on a phone (the checker's R1).
- The colour on an in-time strip also reaches the controls inside it; I kept the controls in their own colour.
- The week's waiting-request button now has its dotted line on every page.

No new questions for the owner. Next: run the build, the browser tests and the drawing check once the lock is free.
