**Model: Fable 5.2 (claude-fable-5-2).** Fresh, blind narrow read of U6 fix round 4, in `D:/cx/u6r4-fable` only. No other reader's report, walk report or git history was read; no handoff block was pasted into me. No repo file changed; three proof files added under `raptor-port/src/ui/zz-fable-proof-*.test.tsx`, outputs at `D:/cx/u6r4-fable/proof1.out`, `proof2.out`, `proof3.out`, `existing.out`.

## Result in one line

One confirmed finding in the Save guard's count (round 4's fix is half of its own case: the first save is handled, its Undo is not), one test-strength finding in the browser test of the jumps, and no fault found in the jumps' timing logic itself.

---

## Finding 1 (medium) — the Undo of a store's first save of sign-ins is read as a change of every man

**Concrete failure.** On a store that never saved its sign-ins (the demo as it first opens):
- Saber (142's master admin) has Hunter's (142's admin) row open with a new sign-in name typed.
- Kestrel (149's admin) renames Osprey's (149's member) sign-in — the store's first save — then presses Undo.
- Hunter's row closes with "Hunter's row changed while it was open, so nothing was saved. Open it again." and the typed name is lost.
- Nobody changed Hunter: after the Undo the seeded list is back and his sign-in is identical.

The same happens if Hunter's row is opened after the first save and that save is then undone (proof 3). A short row's Save would be refused the same way, since it uses the same count.

**Cause.** `src/ui/useraccess-model.ts` lines 127–135.
- Round 4 taught the count that "nothing → his row" (the first save, `writeAccounts` storing every row with no before) is a change only where the facts differ from what was last known.
- The mirror image is not handled. The Undo of that first save takes every sign-in's row out again, so each change is `before = his row, after = nothing`.
- Line 132 then gives `is = acctFacts(after) = null`, `was = his facts`, so `changed = true`.
- But a store with no sign-in row at all reads as the seeded list again (`accountsLoad`, `accountsAfter`, `accountBefore` in `state/accounts.ts`), so his access is exactly what it was.

**Failing tests (run here, all fail for the stated reason; every premise assertion before the last passes).**
- `zz-fable-proof-1.test.tsx`, "the count: Hunter's mark; Kestrel renames OSPREY (the first save), then takes it back with Undo — Hunter not changed": `expected true to be false`. The premises hold: round 4's first save alone reads as not changed, the Undo goes, Hunter's row is written from nothing then taken out, and his account is byte-identical.
- `zz-fable-proof-1.test.tsx`, "the whole row: Saber has Hunter's row open, a name typed; Kestrel renames Osprey and Undoes it — the row still open, its Save goes, no note": got `{ open: false, said: 1, name: 'ad2' }`, expected `{ open: true, said: 0, name: 'hunter.new@mail' }`.
- `zz-fable-proof-3.test.tsx`, "Kestrel renames Osprey (the first save); Hunter's mark; Kestrel's Undo — Hunter not changed": `expected true to be false`.

**Fix, step by step.** Measure each watched sign-in by what the app would read of it, not by the raw row.
1. `AccessMark` also holds how many sign-in rows the store held at the opening (`stored: rowsOf(ACCOUNT_PFX).size`, or an exported reader of it from `state/accounts.ts`).
2. In `accessChangedSince`, walk the record one command (envelope) at a time. For every `account:` change of any sign-in, keep the count: +1 where before is nothing and after is a row, −1 where before is a row and after is nothing.
3. For each watched sign-in keep its last row's facts, as now (`known`).
4. At each command's end, a watched sign-in's facts as read are: its last known row's facts while the count is above 0; the seeded account's facts (`acctFacts(accountBefore(id, null))`) while the count is 0.
5. "Changed" is any command after which that read differs from the read before it. This covers round 4's own case (count 0 → n, seed facts equal the row's) and its Undo (n → 0), keeps "a change put back still counts", and keeps a real delete on a saved store a change (count stays above 0, facts → none).
6. Add the three proofs above as tests, plus a pin: on a never-saved store, Hunter's own rename undone still reads as changed.

**One for the owner's list, not a finding.** The same cause fires for one admin alone: Saber renames Osprey (first save), opens Hunter's row, types, presses his own Undo — Hunter's row closes with the note. I did not write a test for this; it follows from the same lines. It sits beside "the admin's own Undo stopping his Save", already his to settle, though here the Undo was of another man's change. The fix above removes it either way.

---

## Finding 2 (low, test strength) — the browser test of "nowhere to go" cannot fail when the measure is wrong

**Where.** `e2e/msq-s2-u6-band.spec.ts`, test "R4-3 a jump pressed again with nowhere to go…", lines 199–216. Not run here (needs a build and a browser; the brief forbids the build).

**Failure.** `hasWay` reads the page's real places, which only a browser has, and this is its only browser test. After the second press the test waits for the heading's white with no time bound (the config's timeout is 180 s), then moves the page.
- If `hasWay` wrongly judged "somewhere to go" (a rounding at 125%, say), the white still comes at the 1.5 s clock, which also puts the run at rest (`late` → `toRest`, since nothing moved).
- The `scrollTo` after it then ends the hold and "People" lights, so the test passes.
- The fault R4-3 fixed (a scrollbar drag inside 1.5 s keeping the pressed jump lit) would be back and this test would stay green. It only tells round 3's code from round 4's.

**Fix.** Bound the wait: `await page.waitForFunction(() => !!document.querySelector('#accOtherHead[data-jumpwhite]'), null, { timeout: 600 })` after the second press. Or move the page about 300 ms after the press without waiting on the white, then expect "People".

---

## Checked and found sound (explicit negatives)

**The count (`useraccess-model.ts`).**
- The two existing files run green here: `msq-s2-u6-d3101.test.tsx` and `msq-s2-u6-page.test.tsx`, 169 passed.
- First save with another man's change reads as not changed for an admin (Hunter); his own change in the first save still counts; a sign-in newly made for a man who had none still counts; off-then-on still counts — all by the existing round 4 tests, green here.
- Lines (grants): the units' seeds hold no grant (`state/units.ts` SEED `grants: []`), so a first save of lines has no "written with no before" twin.
- The seeds hold one sign-in a person, so a first save cannot write a second, unknown sign-in of the same man that would read as new.
- `AccessMark` is built only by `accessMark` (`UsersPanel.tsx` line 554) and read at lines 711 and 905; no hand-built mark is missing the new `facts`.

**The jumps (`UsersJumps.tsx`), read whole and probed in `zz-fable-proof-2.test.tsx` (5 probes, all green).**
- A phone's row: "nowhere to go" is measured against the phone's own line (wrapper + 21 + 8); a heading on a desktop's line has somewhere to go there (probes A, A2).
- Nowhere to go, then his wheel that does scroll inside the first 120 ms: the hold ends at once and no white comes (B).
- A run that moved and rested, the same jump pressed again: white again at 120 ms, a drag after is his (C).
- A landing that moved nothing, then a press with nowhere to go 50 ms on: the press has its own rest at 120 ms, not the landing's 1.5 s (D).
- By reading:
  - each run starts with no noted input (`own: -Infinity`), and a note is made only on the newest run while it runs and holds;
  - Space or Enter pressing a jump is never noted as a scrolling key;
  - with less motion the white starts at the press and is not begun twice;
  - a "nowhere" run that moves after all keeps its scrolls inside 120 ms of each other;
  - the hold is never ended by the run's own clocks (`quiet`, `late` only rest or whiten).
- `hasWay`'s line (pinned foot + 8) is the same sum the stylesheet stops a heading on: root pad = the bar; the headings' margin = `--pin-band` + 8 (`15-admin-help.css` lines 196–201).

## Could not check

- Anything only a browser shows: whether `hasWay`'s page-end test (`scrollHeight − innerHeight`, 1 px allowance) holds at 125%, with a horizontal scrollbar, or on an iPhone's moving toolbars; the e2e file was read, not run.
- Round 3 behaviour left as it was and not judged here: a wheel that moves nothing inside 120 ms before the run's own late first scroll ends the hold; the 1.5 s white can start while a very long run is still moving.

## Tidiness note (changed lines only)

- **New responsibility in a busy file:** `accessChangedSince` now replays the store's "no row means the seed" rule by hand inside a screen's model file, and Finding 1 is that replay being incomplete. The rule already lives in `state/accounts.ts` (`accountBefore`, `accountsAfter`); a "sign-in as read after these changes" reader there would be its one home.
- **Feature-only branch in a shared flow:** none seen.
- **Helper that already exists:** `hasWay` and `placeNow` each compute the page's travel (`scrollHeight − innerHeight`), as does `pulledUp`; one small reader would serve all three.