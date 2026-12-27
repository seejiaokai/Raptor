| ID | Result | Cause fixed |
|---|---|---|
| A1 | GREEN | Undo and Redo track each affected day’s seen state separately. |
| A2 | GREEN | Input history stores underlying values even when displayed words coincide. |
| A3 | GREEN | Day-note edits retain their stable note identity through deletion. |
| A5 | GREEN | MAIN/SPARE, Flies and Remarks have independent history identities. |
| A6 | GREEN | Cancellation changes retain the original and replacement reasons. |
| A7 | GREEN | Moves pair by person across occupied places. |
| A8 | GREEN | Direct replacements and shared-list edits compare the same membership. |
| A9 | GREEN | Programme crowds count each departure and arrival separately. |
| A11 | GREEN | Counts read live cells, and OG checks the current occupant. |
| A12 | GREEN | Removing a formation also removes its Blue/Red answer from the count. |
| A14 | GREEN | Row ownership uses actual row identities scoped to the day. |
| A21d | GREEN | A new row includes its typed cells in one count. |
| A21f | GREEN | Signatures compare person identities across callsign changes. |
| A22 | GREEN | Input presence is compared separately on each affected day. |
| A23 | GREEN | Re-signing accounts for a box previously seen empty after a content change. |
| A25 | GREEN | Editing a row establishes that the reader knew it existed. |
| A26 | GREEN | Input membership additions receive OG on their current puck. |
| A28 | GREEN | Warning changes use the saved clash identity. |
| A29 | GREEN | Removing and restoring someone to the same place preserves both history entries. |
| A31 | GREEN | Day details reads the saved plan without the live count. |

**Status — BLOCKED on wider verification.** All 22 originally failing tests pass.

### Checks

Run from `raptor-port`.

| Check | Result |
|---|---|
| `npx vitest run src/ui/draft-count-fresh.test.tsx` | **PASS** — 43/43, previously 22 failed |
| `npx vitest run src/ui src/state src/engine` | **FAIL** — 11,181 passed, 3 failed, 1 expected failure, 7 todo |
| `npm run build` | **NOT RUN** — another chat retained the build lock throughout the 12-minute wait |
| `npx tsc -b` | **FAIL** — unchanged A12 test type error and shared cache write permissions |
| `npm run lint:changed` | **BLOCKED** — npm access. The installed React Doctor 0.9.18 ran with the project's comparison arguments and report reader, **zero new findings** |
| `node reference/tfin.js` | **PASS** — 728/0 |
| `git diff --check` | **PASS** |

### Conflicting assertions and decisions for chat 380

**Three older assertions conflict with D113 and A9.** `src/ui/changes-fresh.test.ts` lines 106, 135 and 139 describe single-seat replacements using programme crowd addresses. They expect 1, 1 and 2 respectively. The corrected counts are 2, 2 and 3. Recommend using genuine single-seat addresses for those cases. I left all three untouched.

**A12 has an existing type error** at `src/ui/draft-count-fresh.test.tsx:546`. The command can return a queued result without `.ok`. I verified that the test and its return-type definitions are unchanged from the starting commit. The separate application type check reports only this error. The Node type check passes.

### Files changed

- `src/engine/canonical.ts`, `editlog.ts`, `publish.ts`, `rowids.ts`
- `src/state/changelines.ts`
- `src/ui/changesmodel.ts`, `board.ts`, `interactions.ts`, `Modals.tsx`, `oilsign.ts`

No tests, browser checks, layout, or handoff changes. No commit or push. The independent reads remain with chat 380.

**Readings** — A11 follows the host’s selected live-day comparison. Legacy positional history without stable row identities retains its recorded values. A23 reconstructs the previously visible box from the signature’s recorded before-value and the intervening known edit.

**Rulings** — None added.