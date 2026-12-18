# [AL-LOOK] step 2 — the check after the code (a different fresh Fable; D2964)

Written 1 Dec 26 by a fresh, blind Fable checker of chat 229 (read only), of commit d3ff2f224 against the rule table
`2026-12-01-al-look-step2-table-fable.md`. Its reply, whole:

FABLE-STEP2-CHECK

**Verdict: PASS — step 3 may start.** No blocking finding. Read only; no file changed, nothing committed.

**Tests run (all green):** `src/ui/al-older.test.tsx`, `src/ui/al-baseline.test.tsx`, `src/ui/html.test.ts`, `src/engine/publish.test.ts` — 120 passed; `src/engine/parity.test.ts` — 11 passed (it lives under `src/engine/`, not `src/ui/`).

## What I traced, face by face
- **Every mark on a changed thing comes from one place**, `publish.ts:alAttr`. The only other `data-alc` writers are version labels (`.verchip`, `.dip-al`, `.al-tag`, the pending list's head), which are not marks of this rule. No second code path can miss the older flag.
- **Working copy (week, board) and View-only working draft:** live, no swap → `faceSeq` → `dayCurVer`, remembered once per day per read pass. Correct.
- **Issued face:** `dayIssuedHTML` → `withDaySnap(di, dayCurVer(di))` → `withFaceVer`. The swap's version, as the table's point 5 asks.
- **Look on the week** (`dayPreviewHTML`), **look on the board** (`SchedBoard.tsx:487`), **ALL AVAIL window and the day panel** (`withChipWorld`, `Modals.tsx`, `AvailWindow.tsx`): all go through `withDaySnap`, so all read the looked-at version. Nothing inside a look reads the live version for the looked-at day.
- **Board sign strip:** in today's code `boardSignHTML` is called INSIDE the swap, and `boardSignBody` calls no `alAttr` (it draws only the version label). No fault.
- **Saved plan:** `'d:…'` fails `isValidVerId` → null → nothing flagged; its marks are empty anyway. **Draft day:** `dayCurVer` null → nothing flagged.
- **Version gone (retired):** `withDaySnap` runs `fn(false)` without `withFaceVer` → the live rule. Correct.
- **Validation's whole-week swap** (`validate.ts:withIssuedWeek`) draws nothing, so it needs no face version.

## Unpublish, memory, errors
- Nothing is stored. Unpublish removes that amendment's numbers from the marks and sets the day's current version back; the next read gives the previous amendment as newest.
- The only memory is `passMemo('fs', day)`, alive only inside one draw of one day or board (`dayHTML`, `boardHTML`, `boardSignHTML`), none of which writes. Inside a swap `FACE` answers first for that day, so the memory is neither read nor written under a look, and a look's answer cannot leak into the live draw or the reverse (test 8 holds both orders).
- `withFaceVer` saves the old value and restores it in `finally`; the value is built before the `try`, so an error there leaves nothing set.
- Mark numbers are per-day sequence numbers (`publishALDay` stamps `nextSeq(di)`), so comparing with `verSeq` is like for like. The Original's 0 is never a mark.

## Byte-identical, performance, engine style
- `bookEmpty()` is still first; a newest mark's string is unchanged; the waiting branch is untouched. Baseline, parity and html gates pass.
- No walk of the amendment list per cell inside a read pass; none at all inside a swap.
- `publish.ts`: one small block plus one line in `alAttr`, in the file's own dense style; only this behaviour.

## Notes — not findings, no failing case today
1. **One slot, not one per day (reading).** `FACE` holds a single day. If a swap for Tuesday were ever opened inside a swap for Monday, Monday's marks drawn in the inner part would read the LIVE version. No path does this today, and `withDaySnap` itself cannot nest (its `finally` sets `PV=false` rather than the old value). If nesting is ever added, make `FACE` a map by day. A guard test: `withDaySnap(MON, al1, () => withDaySnap(TUE, tueVer, () => alAttr(TIME)))` should not be older.
2. **Outside a read pass every call looks the version up (reading).** The three main builders wrap a pass. I did not trace every caller of the smaller exported builders (`blkNoteHTML`, `availHTML`, `sbInputsHTML`) to prove none is drawn on its own with many marks. The cost per call is small (one `als.find`), so not a fault; worth one check in step 3's walk.
3. **D3013** (a late request, once out, marked as its amendment's change): its mark today is only the waiting one, built outside `alAttr` (`html.ts` ~2431). Not in step 2 by the plan. Whichever step builds its published mark must send it through `alAttr`, or it will miss the older flag.

## Test quality
The 18 tests test what the table says. `holdsRule` reads the whole rule off the drawn HTML on each face, and the exact-string checks pin a newest mark and a waiting mark. Test 8 would fail on a version remembered by day only; tests 7 and 10 would fail on any reading of the live version inside a look; test 4 would fail on "newest taken from the marks present". None passes on a wrong implementation that I could construct.

## Untested, worth adding (short)
- An error thrown mid-draw inside a look, then a live `alAttr`: AL1 older again (the restore).
- A look at the CURRENT version with changes waiting (table 4a): newest is that version, no waiting mark.
- A look at the Original on an amended day (4b): no mark at all.
- A look at a retired version (unpublished while looked at): falls to the live rule.
- The ALL AVAIL window through `withChipWorld`, both official and not.
- A saved plan on the board on a DRAFT day (test 11 covers the week only for that case).
- Test 17 on the issued face and a look: zero lookups from marks.
- Undo of a publish (the history step), not only Unpublish: previous amendment newest again.
- Note 1's nested-day guard.

---

# The builder's report of steps 0b, 1, 2 (Opus, chat 229), kept with the check

## Steps 0b, 1, 2 — the Opus builder's report (chat 229, 1 Dec 26, about 04:15–05:10)

- **0b (b97bd0437):** `src/ui/al-baseline.test.tsx` + 14 stored files in `src/ui/__al-baseline__/` (the editable week's day HTML and the Board's HTML, seven untouched days); input ids rewritten as `input#k` before comparing; stable across two runs, Pacific/Midway, UTC, a faked date. 8/8 when written. Row added to `docs/file-map.md`.
- **1 (086f59686):** `AL_COLORS` + comment (`engine/publish.ts`), the eight `--alc` rules (`04-pucks-sections.css`); the catch-all pink, still first. Values: #F8F337 lemon, #FF9548 orange, #4FEBC8 mint, #D9B3FF lilac, #3DE86B green, #19AFFE azure, #FF7FC4 pink — the names are D2619's; the exact values from the try-out page's swatches. New guard `src/ui/al-colours-css.test.ts` (the stylesheet's colours equal the engine's). "AL colours follow the fixed sequence" rewritten (AL8, AL12 pink) — failed on the old values, passes now. `npm run build` passed.
- **2 (d3ff2f224):** `publish.ts`: `withFaceVer(di, ver, fn)` and a private `faceSeq(di)` (inside a swap the swap's version; outside, the day's current version looked up once per day per paint); a plan or no version → null → nothing flagged. `alAttr` adds `data-alo="1"` only when the mark's number is below the version on screen; a newest mark, the waiting mark and the empty-book short-circuit byte-identical. `html.ts withDaySnap` hands its version to `withFaceVer` inside its own try (the issued face, looks on the week and board, `withChipWorld`). New `src/ui/al-older.test.tsx`, 18 tests from the table's 1–17: 11 failed before the change, all for "no older flag" (1–5, 7, 8, 10, 13, 14, 15); 7 passed as guards (6, 11, 12, 16, 17, a place changed twice, the note toggle); the red state re-confirmed by reverting the change alone.
- **Checks:** 22 touched files, 603 tests green (parity, html, lift-css, the amendment tests, board, drafts, inputs-readers, perms-scan); `lint:changed` no new finding; docsize OK. **Step 2's `npm run build` NOT run** — the checks lock held by the S2 U4 chat's four-walker walk through a 30-minute wait; `npx tsc -b` (type check, no bundle) passed instead.
- **Left for later steps:** step 3 — no stylesheet rule reads `data-alo` yet; 3a — emptied places get the flag by themselves (test 15, an emptied cockpit seat); D3013 — a late request's published mark (drawn outside `alAttr`, from `pendingInputIds`); D3014 — Traffic marked on every page (the plan's step-7 test is stale); the table's extra faces 4a–c untested (the current version with changes waiting, the Original on an amended day, the ALL AVAIL window); the OIL-only variant of test 4 not built.
- **Unsure:** `tsc -b` while the lock was held (writes no bundle); test 17 counts reads through a Proxy — a guard against per-cell lookups, not an exact "once".
