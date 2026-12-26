# Work order for Astra: build the plan of chat 486 (high risk)

You are the builder. The host is a Claude chat. You work in this folder, on its branch. You commit nothing, push nothing, write no
`HANDOFF.md` and no rule line. Your last message says what you changed, what you checked, and any read still owed.

**The plan, whole, is your specification:** `raptor-port/docs/superpowers/plans/2026-12-20-msq-faults-486-plan.md`. The host's
decisions at its end (1 to 13) win over everything above them, Revision 2 included. If code and plan disagree, or a rule is missing, stop that task and say so.

**This run:** Tasks 1, 3, 2, 9, 7, 4, 5, 6, 10, in that order. Task 8: only `docs/file-map.md`. Leave the rest of the records to the
host. **Task 6b is not authorised** unless this order ends with a line saying he answered 2A.

## How
- Each task: its test first, run red for the stated reason, then the smallest change, then green. Report both runs.
- Move the files of `raptor-port/src/lookback/` to the homes section 5 names, then delete that folder. They are the host's copies.
- Never weaken an assertion. The only expectations that may change are those section 5 lists, each with its ruling.
- `src/engine/`: compressed original style, the behaviour change only, no tidying. `src/ui`, `src/state`: two-space indent, no
  semicolons, single quotes. Comments say why, in prose, with the ruling's number.
- Nothing published may change or read pending because of this build (D44, D45, D327).
- No new words on screen. If a task seems to need any, stop and say so.

## Files you may change
The list "Files changed (complete)" in the plan, its test homes, the files the host's decision 12 adds, and `docs/file-map.md`. Before touching any other file, stop and
report. **Never touch** (another chat is building there): `leavewar/sync.ts` lines 550-710 as they stand at the start,
`leavewar/state/store.ts`, `leavewar/ui/SelectSheet.tsx`, `Sheet.tsx`, `sheetcount.ts`, `Matrix.tsx`, `state/person-delete.ts`,
`state/undo-wire.ts`, `state/guard.ts`, `ui/guard.ts`.

## Checks, from `raptor-port/`
- One unit test file at a time: `npx vitest run <file>`. Several together only through
  `node scripts/gatelock.mjs exec "486 Astra build" -- npx vitest run <files>`. Never the whole suite, no browser, no server.
- After Tasks 7 and 4: every crowd test the plan names. After Tasks 3 and 2: every test file naming `oilPendingFor`, `oilOpenOn`,
  `holidayLineOn` or `bellTap`.
- At the end `npx tsc -b` (a plain `tsc --noEmit` reports nothing here) and `node reference/tfin.js` (728 passed, 0 failed).
- No encoded or inline loaders for Node: a probe is a plain `.mjs` file under `D:/raptor-work/486/`.

## Your last message
Each task: done or not, the red run and the green run by file, the files changed. Then anything the plan got wrong, each choice you
made that the plan left open, and what you did not check.
