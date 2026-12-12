Model: Fable 5.2 (claude-fable-5-2). U6 fix round 4 — all three faults fixed, red first, in `D:/wt/a235-u6b` on `claude/msq-s2-u6-235b`. Not pushed. The other worktree was not touched. `HANDOFF.md`, the evidence sheet and `bug-check-order.md` were not edited.

## The three faults

**R4-1 (Fable 1) — the first save of sign-ins read as a change of every man's access.**
- Cause: on a store that never saved its sign-ins, the first write stores every sign-in's row with nothing before it. Round 3's count compared "nothing" with his row, so every man read as changed.
- Fix (`raptor-port/src/ui/useraccess-model.ts` only): the mark now also holds the facts of the sign-in he held (`AccessMark.facts`). A row with no "before" is measured against what was last known of that sign-in, seeded from the mark and updated at each change read. A sign-in newly made for him still counts.

**R4-2 (Astra 1 = Opus 1) — one run's noted input was read by the next run.**
- Cause: the time of his wheel, key or finger was one variable shared by every run in `UsersJumps.tsx`; a new press never cleared it.
- Fix: the time sits on the run itself (`Run.own`), and every press or landing starts a run with none.

**R4-3 (Astra 2 = Fable 2 = Opus 2, with Opus 2b) — a press that moved nothing held every scroll for 1.5 s as the run's own.**
- Cause: round 3's clocks could not tell "my first scroll is late" from "I have nowhere to go". The 120 ms clock also turned the heading white before a late run had moved.
- Fix: before asking the scroll, `hasWay` measures the heading's top against the stopping line (pinned foot + 8) and the page's travel left in that direction.
  - Nowhere to go (on the line within 2px, or below it at the page's end, or above it at the page's top, or no heading): the run rests and turns white at 120 ms, as before round 3. Later scrolls are his.
  - Somewhere to go: the late-first-scroll allowance stays, and the 120 ms clock no longer turns it white. The white comes at rest, or at the 1.5 s clock.
  - A run judged "nowhere" that moves after all still has its scrolls taken as its own, each inside 120 ms of the last.

## Tests, red then green

- **R4-1** → `msq-s2-u6-d3101.test.tsx`, 9 new cases. On round 3's code 4 failed for the stated reason (the count; the whole row closed with the note; the short row's Save refused; the one-admin road by "+ Add a person"); the other 5 are pins. All 27 in the file pass with the fix.
  - That file must keep the three-squadron set-up (the roll-call test R9), which has already saved the sign-ins. So a small helper in the test, `neverSaved()`, takes the sign-in rows out of the store and reloads the seeded list. Each case asserts as a premise that the first save wrote Hunter's row with nothing before it.
  - Pins added: the first save that is his own rename counts; off then on again counts; a sign-in newly made for a man with none counts; the already-saved control.
- **R4-2 / R4-3** → `msq-s2-u6-page.test.tsx`, 14 new cases. On round 3's code 10 failed for their stated reasons; 4 are pins. All 142 in the file pass with the fix.
  - Moved in: Opus proofs 1 (desktop, phone), 2 and 2b; Fable proof 3 (400 / 1000 / 1400 ms and the 1600 ms control); Astra's proof 1, written from his report (Page Down at the page's end, then People).
  - Opus proof 2's page layout was changed when moved. It said "heading already in place" but its stubbed heading stood 374px below the line, which the new measure rightly reads as somewhere to go. It now uses a heading on the line (`IN_AT_STOP`), and a second case covers the heading below the line with the page at its end. Both failed on round 3's code.
- **One browser test added** to `e2e/msq-s2-u6-band.spec.ts` ("R4-3 …", his PC's shape at 125%), because the measure reads real page places jsdom does not have. "From other squadrons" is pressed twice, then the page is moved by script with no wheel or key. It failed on round 3's code ("others" stayed lit at the page's top) and passes with the fix, and passed 4 of 4 when repeated.
- All four `zz-*` proof files are deleted.

**Three existing tests changed (R5/R7), each with a "— changed in U6 fix round 4" note where it stands:**
1. "a second press inside the white second" — the run's own scroll is now sent before each white is read. It used to read the white at 120 ms with nothing moved, on a heading with somewhere to go.
2. "two quick presses by the keys" — same change, for the second run.
3. Round 3's "pin: a press that moves nothing … at 1.5s … at rest" — this pinned the very 1.5 s window that was the fault. It now presses a heading already on its line: white and rest at 120 ms, still lit at 1.5 s, and a scroll then is his.

No other hold test was touched.

## Counts

| Check | Result |
|---|---|
| `npx vitest run src/state/msq-s2 src/ui/msq-s2 kbscroll users-fit onedoor` | 73 files, 1893 passed, 1 skipped (run before the last one-word title rename; the page file's round cases re-run after it: 46 passed) |
| `npx tsc -b` | exit 0 |
| `npm run lint:changed -- --base 04d3d97a1 --include-untracked` | no new finding (5 files) |
| Browser, under the checks lock, port 4393: `e2e/msq-s2-u6-band.spec.ts` + `e2e/msq-s2-u6-fix2.spec.ts` | 16 passed (15 before the new test) |

The lock was released each time and is free now. No frozen copy was built.

## Not fixed, and why

- **A bell landing that moves nothing** still stays "the run's" for 1.5 s, so a scrollbar drag inside that time keeps the landing's jump lit. The landing's scroll is asked elsewhere (the ring landing), so this file cannot measure whether it has anywhere to go. The brief named a press only, and no reader proved the landing case. For the host to rule or file.
- **The two "not yours" questions** (a held posting out still counted after its date; another squadron's fold listing a posted-out man with no tag) were left alone.
- **Unchanged by design:** where the measure says "somewhere to go" but the browser moves nothing (a mismatch over 2px), the white comes at 1.5 s and the 1.5 s window stays — the same as round 3 today, and pinned by a test. The browser test shows the measure agrees with the real stopping place on his PC's shape at 125%; a phone was not checked in a browser for this.
- **Tidiness, not done:** the readers' note that `accessOf` and `acctFacts` are two lists of "his access" was not merged. It is outside the three faults.

## Proposed §7.11 lesson lines (the last is 49)

- **50 (R4-1):** A guard that reads the record of changes is tested on a store as the demo first opens, never saved, as well as on one already written to. The three-squadron test set-up has always saved the sign-ins, so the first-save shape never ran.
- **51 (R4-2):** A note kept for "the run" lives on the run, and each fix to a jump's hold is tested with a second jump pressed straight after — every round 3 hold test used one run.
- **52 (R4-3):** A test of "a press that moves nothing" stubs a heading that truly has nowhere to go (on its line, or the page at its end), and tries the scroll with no wheel or key before it (the scrollbar) inside every window a clock leaves open. Round 3's pin pressed a heading 374px from its line and called it "moves nothing".

## Commits (on `claude/msq-s2-u6-235b`, from `04d3d97a1`)

- `ec458b54a` — R4-1: `useraccess-model.ts`, `msq-s2-u6-d3101.test.tsx`
- `daad3c03b` — R4-2 and R4-3: `UsersJumps.tsx`, `msq-s2-u6-page.test.tsx`, `e2e/msq-s2-u6-band.spec.ts`

Rulings: none this session.