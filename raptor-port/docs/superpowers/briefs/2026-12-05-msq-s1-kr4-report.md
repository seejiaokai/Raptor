# Section 1 (the guard rail), step KR-4 — the builder's report (a fresh Opus 5.5 builder for chat A300, 6 Dec 26)

The brief: `2026-12-05-msq-s1-kr4-brief.md`, with the fresh Fable's check `2026-12-06-msq-s1-kr4-brief-fable-check.md`
(F1–F9; these win where they differ). Branch `claude/msq-s1-guard-6ae5e1`, folder `msq-s3-bell-next-cfd085`. Nothing
committed or pushed; HANDOFF.md, OUTSTANDING.md and the rulings files untouched. The orchestrator commits.

## The one STOP item (why the status is BLOCKED)

Three titles taken off `RED_UNTIL_KR4` still fail after the source change. The brief's STOP rule covers this case, so
**they are left as they are: not re-pointed and not weakened**:

- drops D1 "the Undo of "+ New squadron" with 151 picked: goes through, the old window closed and its words stored
  nowhere, no note (D2825)";
- drops D1 "row 13's landing (a belt: an Undo that brings his own squadron back, by the engine the Undo button calls): …";
- drops D8 "(a belt: the engine the Undo button calls) Ranger's own leave undone from 149 with an Input window of his
  open and words typed: through — …".

Every other check in each of these passes: the change goes through, the window closes, the words are stored nowhere,
nothing is held, and the Redo is still offered. Each fails at one line only, the drops kit's `noNote`, because
`note()` reads **the Undo's own bubble**: "Undid: adding a squadron" and "Undid: Ranger’s LL". That bubble is D1582's
feature, and it shows after ANY Undo that goes through. It is not a guard note. Under the old code these Undos were
refused, so the bubble never showed. That is the only reason the line held then.

**Proposed re-point, for the host to settle (mine, not applied):** for an Undo or Redo door, "no note" means the note
box is empty or holds only the Undo's own `Undid: …` words, and no "Blocked:" toast is said. For example,
`expect(note()).toMatch(/^(Undid: .*)?$/)`, plus the existing "Blocked:" filter. My own new pins at a landing (D11, D12)
already take this shape. If the host prefers, the kit could gain a `noGuardNote(from)` for the Undo doors only.

## Status / Changes / Checks / Open items / Readings

```
Status: BLOCKED — on the STOP item above alone (three drops titles fail only on the Undo's own "Undid:" bubble);
        everything else READY FOR INDEPENDENT REVIEW
Changes: (raptor-port/src)
  app:   state/belltap.ts (enterForLine through pick.ts trackerAtDoor; openBellRequest(open(then), toast) — the toast in
           the door's then), state/pick.ts (trackerAtDoor exported, not copied), state/store.ts (the landing: ownFirst →
           landThrough with a LANDING flag and pageBack — the page he was on is put back before the closing; a wait at
           step 7 is LANDASK; kept.then runs only after the entry), state/undo-wire.ts (row 21: squadronRefusal closes
           everything — `if (takesUnit && !closeOpen()) return UNSAID`), ui/guard.ts (NO_BLOCK_DOORS gone; guardAsk
           refuses "Not saved" only), ui/topstate.ts (openNotice: every branch marks read and closes the list inside
           the door's then; offCaret's F9 comment), ui/adminopen.ts (openAdminUsers(opts, first) — the intent inside the
           setPage then), leavewar/sync.ts (openWarAt(iso, personId?, first?) and openNewPeriod — what they set inside
           the setPage then), testing/entry-checker.ts (CheckerDeps { openRows, rawByName?, open } — every entry asks
           open(skip); noBlock and the first check's ask gone); comments only: state/guard.ts, tracker/role.js,
           ui/OilDayList.tsx.
  tests: ui/msq-guard-drops.test.tsx (the red list, itKr's it.fails branch and its comment removed; D10–D15 new),
           ui/msq-guard-doors-bell.test.tsx, ui/msq-guard-doors-undo.test.tsx, ui/msq-guard-closeopen.test.tsx,
           ui/msq-guard-rollcall.test.ts, ui/msq-guard-open.test.tsx, ui/msq-guard-input-sqn.test.tsx,
           ui/msq-s2-u2-tap.test.tsx, ui/msq-s2-u2fix-tap.test.tsx, test-support/msq-guard-closeopen-kit.ts (noBlock,
           noBlockClear, SHIPPED removed; unwatchTemplates puts the store's setItem back — F9's leak),
           test-support/msq-guard-testkit.ts (guardTeardown also puts guardCloseOpen back),
           state/edit-rights-readers.test.ts (KR-3's red, below: store.ts isAdmin 8 → 9 with its reason).
Checks (all from raptor-port/):
  gatelock status → free; `node scripts/gatelock.mjs exec "a300-guard — KR-4 full suite" -- npm test`
    → 1291 files, 20975 tests: 4 failed, 20929 passed, 5 expected fail, 21 skipped, 16 todo — FAIL:
    drops ×3 (the STOP item) and edit-rights-readers ×1 (KR-3's, fixed after; that file re-run alone: 4/4 PASS).
    The full suite was not re-run after that one-line inventory fix.
  `node scripts/gatelock.mjs exec "a300-guard — KR-4 build" -- npm run build` → PASS (lock released)
  `npm run lint:changed` → PASS, no new finding
  `npm run docsize` → PASS ("docsize OK — every record accounted for"; its OVER line is deferred under D29)
  the 315-file door set (the brief's grep widened by F7, with msq-s3 in the name filters) on the new code before the
    re-points: 30 fails in 6 files, none in a msq-s3-* file; after: every re-pointed file passes;
    msq-guard-open 190/190.
  red first: the drops file before the source change (the patch method): 17 failed of the 17 taken off the list (count
    confirmed: 17) — none passed; D10–D15 on the old code: 19 failed, 2 passed (both pins, named below).
Open items: the STOP item; F9's test at a bell line with a schedule text box focused (txtCommit's timer-0 tidy-up) —
    not written, left for the walk; what only a browser can show (below).
Readings: R1–R4 below, each mine, none his rule.
```

## KR-3's red found by the full suite (outside my doors)

`state/edit-rights-readers.test.ts`: "each file asks each question exactly as often as listed". `state/store.ts` asks
`isAdmin()` 9 times against an inventory of 8. Using the test's own stripper, I counted 8 at `99a9606a2~1`, 9 at KR-3's
commit `99a9606a2`, and 9 at `fadde743c` and on this tree. So the ninth is KR-3's `closeThenSwitch`, which re-asks the
role once the closing is done; KR-4 adds none. I raised the inventory to 9 and extended its reason. That is the test's
own instruction: list it with its kind and reason. `docs/data-schema.md` §Edit rights already covers it under "role".
The host may revert this and file it instead.

## Every red line and its fate (item 2, F5, F8)

**msq-guard-drops** — the 17 off the list: 14 now pass; 3 are the STOP item (D1 ×2, D8). Four existing tests were
rewritten to a reachable premise, named:
- D11 row 13: the note may show only the Undo's own "Undid:" words;
- D12: rewritten as "a line of his own 142 input / row 13: Insights plus the Input window, both closed before the
  entry". The old premise was unreachable: after the raw entry the war is held, so the page stays leavewar;
- D14's Duty templates case: reports what he is left with, two Undos (below);
- D15: waits for the ask or the war sheet, because the war's top row consumes the ask.

New: D10 (order at KR-4's doors), D11 (a landing stopped by a save its closing started), D12 (F1: two things open at a
landing), D13 (F3: the Tracker at a bell line by the keys and at the landing), D14 (F4: row 21 with work that keeps),
D15 (pin, the waiting holiday's button).

**msq-guard-doors-bell** — re-pointed to "goes through, closed, no note", with what the press leaves (line read, list
closed, intent/toast/seen) checked by the new helper `throughLine`:
- B6;
- B7: its five families plus the holiday line;
- B7b: the window case (INPVIEW stays 'table');
- B9; B11: three cases, plus newsqn and chat 205's;
- B12: Not saved, checked inline because refusedLine's noteFor picked the window's words;
- B13: the Tracker's question first;
- B4b: the ALL AVAIL line;
- K7c ×2 ("the line refused; Close closes it…" → through).

`lineRefused` was deleted with the refusal it checked. B6b, B6c, B8, B10, B17, B20, B22, B23, B25–B29, F2b and B7b's
entry stay: they did not turn red.

**msq-guard-doors-undo** — re-pointed:
- B24: the holiday, sqnmove and OIL-list cases go through, checked by the new helper `throughUndo`;
- the Redo belt;
- B23: the window case.

Stays, with a `closeOpen` spy added: the l.380 and l.391 pins ("nor closeOpen"). K8c stays and passes.

**msq-guard-closeopen** — l.410 deleted. l.413 and l.429 → "neither refused for the window, both for Not saved".
l.440's "another door" clause deleted. The entry-checker case → "the switch's door as the pick's". 4 expects removed, 4
added.

**msq-guard-rollcall** — R6's seven old-branch tests re-pointed one by one to the new checker (`open(skip)` at every
entry). The census gains kind `'then'` with its fn. DOOR_CALLERS for the landing merged into `landThrough`'s one entry.
R8 widened by the regex. 6 removed, 6 added.

**msq-guard-open** — A15 and the l.960 pin spy on `closeOpen` ("nor closeOpen"). The §8.2 row's A2, A4, A6, A12, A13,
A16 and A17 stay unchanged: none turned red, since those are KR-3's converted pick doors. KR-3 had already done A7.
190/190.

**msq-guard-input-sqn** — F2 "…refused with a window open (D2627 A8)" re-pointed: the window is closed and the press
goes through to 142, Inputs and his duty's window with its OIL question, with no note. 6 removed, 5 added. Removals win
because the three premise lines read the guard's bell words (`guardWords`, "…press the bell again."), and those words
no longer exist for a window. They are replaced by "the window counts", 142/Inputs/the new window, "not the old
window", no note, and only the OIL question's words said.

**msq-s2-u2-tap** — the window case: refused → through. **msq-s2-u2fix-tap** — the host's addition: refused → the
open row closed by its own way out, its typing dropped, and the line goes through.

**msq-guard-note, msq-guard-g, msq-guard-asis, msq-guard-drawn-*, test-support/msq-guard-a10.ts, every msq-s3-* file**
— stay; none turned red.

## `expect(` counts per changed test file (F8)

| file | removed | added |
|---|---|---|
| msq-guard-closeopen.test.tsx | 4 | 4 |
| msq-guard-doors-bell.test.tsx | 29 | 45 |
| msq-guard-doors-undo.test.tsx | 5 | 17 |
| msq-guard-drops.test.tsx | 0 | 67 |
| msq-guard-input-sqn.test.tsx | 6 | 5 |
| msq-guard-open.test.tsx | 0 | 2 |
| msq-guard-rollcall.test.ts | 6 | 6 |
| msq-s2-u2-tap.test.tsx | 3 | 5 |
| msq-s2-u2fix-tap.test.tsx | 1 | 2 |
| kits, entry-checker, edit-rights-readers | 0 | 0 |

Removals win only in msq-guard-input-sqn (the reason is above).

## Order pins (item 3) and the Fable check's pins (F1–F9)

- **Item 3 / D10** — a window with words and unsaved chart edits at a bell line and at the landing:
  - the Tracker's question comes first;
  - Stay → the window is still open with its words;
  - Discard → through, the window closed.
- **D11** (F6) — a landing whose closing starts a save that fails gives the Retry note under the line; he stays on 149,
  with no window, the line unread and the list open. The same case with the save landing goes through. At the page
  door (row 13) and the OIL card the refusal is pinned as silent, with no words added, because neither has an ending of
  his yet (Q1). The closing's save is a stand-in, named a belt, because no View holder's box saves as it is left there
  (the D8 comment).
- **F1 / D12** — two things open at a landing (a bell line, and row 13's Undo): both closed before the entry, nothing
  open at the entry.
  - `pageBack` is pinned: disabling it fails D11 and D12.
  - The `LANDING` flag is a belt: the tests pass without it. It is kept because it matches the brief's "no second
    landing while the closing runs".
  - `setPage`'s callers see nothing new: `then` runs after the entry, never after Not saved, a dropped wait or
    `closeOpen`'s false.
- **F3 / D13** — a bell line reached by the keys while:
  - an import's box is up;
  - the question is standing;
  - KR-2's reading 3 applies (from the member view).
- **F4 / D14:**
  - K8c (Logic's value → 151) is kept green as a pin.
  - The Duty templates box "0730" focused on 151, then Undo: what he is left with is below.
  - `closeOpen`'s false at the hook: refused, nothing said, 151 still there.
  - The Leave War sheet with kept words on 151's war is **not reachable by a press**: 151 is brand new and has no war,
    and his own war is 142's. It is not written, and is left for the walk.
- **F2** — callers moved, each now setting what it sets inside the door's `then`:
  - `openNotice`, every branch: holiday via `ownSquadronFirst`; posting/sqplan via `openAdminUsers`' first; SANS via
    the setPage then (no tab, month or day asked when stopped — D11); war via `openWarAt`'s first; input via
    `openInputOnPage`'s first. The branches that open nothing still mark read at once.
  - `openBellRequest`'s toast.
  - `openAdminUsers`' intent.
  - `openWarAt`, `openNewPeriod`.
  - `WelcomeBack` "Check my quals" is **left as built**. Its card shows only on his own squadron, where `quals` is an
    offered page, so `setPage` there always goes straight through ('went') and can never stop after `markBackSeen`.
- **F5** — the entry checker and its kit's `noBlock`, `noBlockClear` and `SHIPPED` are removed. The comments in
  `state/guard.ts`, `pick.ts`, `store.ts` and `role.js` are rewritten.
- **F7** — the widened grep plus `msq-s3`: no red line in a msq-s3 file.
- **F9:**
  - `offCaret`'s comment now says leaving a schedule box before the Undo is right as built;
  - `templateTypedAndWatched`'s leak is closed (`unwatchTemplates`);
  - the bell-line test with a schedule text box focused was **not written** (open item).

Red first on the old code (D10–D15): 19 failed and 2 passed. The two that passed are D13's reading-3 case, which holds
on both like KR-3's, and D15, a pin of today's behaviour by design.

## G1 list (item 4 — told, not built)

Of the tests I made pass or re-pointed, only one has an open form holding two or more boxes filled or changed:
- **drops D15**: the Calendar's holiday form (name and dates) left open across "Add a leave period for …". It is a page
  change within his own squadron, so it closes nothing today; G1-2 re-points it.

Every other drops, doors-bell and doors-undo case types into one box (Remarks).

## Row 21 — what he is left with (F4, for §14 risk 7 and the walk)

On 151, a Duty templates Start box with "0730" still focused, then the top bar's Undo:
- The press lets the caret go first (`offCaret`), so "0730" saves on 151 as its own step, and that newest step is what
  the first Undo takes back. The window stays, 151 stays, and 142 is untouched.
- A second Undo is row 21's: 151 is gone, 142 is in view, the window is closed, and 142's template is still untouched.

An Undo refused AFTER the hook (`snap`, the second conflict check, `applyRestore`) was not reached by any test. If it
happens, what was open has already closed and the step does not apply. `undo/timeline.ts` was not touched.

## Readings (each mine; none is his rule)

- **R1** — At the Undo doors, the Undo's own "Undid: …" bubble is not a note in D2825's "no note" sense (the STOP item).
- **R2** — The landing puts back the page he was on before closing (`pageBack`), so a stopped landing leaves him where
  he was, as D2627 A11 asks of a stopped line.
- **R3** — A held war after the raw entry keeps the page on the Leave War (D12's rewritten premise). This is as built,
  not a new rule.
- **R4** — `WelcomeBack` needs no move (above).

## What only a browser can show (for the walk's designers)

- the landing's page-back in the real app: no flash of 142 before a stopped landing settles on 149;
- the bell line, the board's bell and its Undo pair, the Events list's Undo inside a Leave War sheet, and the page
  door's plain presses, by touch and by keys;
- a schedule text box focused when a bell line is pressed (F9's untested case);
- Safari's focus at the Undo press (D14's premise);
- row 21 with a Leave War sheet open on another squadron (not reachable in tests);
- the D1/D8 bubble: after these Undos he sees "Undid: …" and no guard words, which is today's intended look.
