<!-- GPT-6.3 Astra's report on fix round 2, word for word (its -o file), chat 384, 13 Dec 26. Order: D:/raptor-work/384/fix2/order.md. Codex tokens: 11,747,613 input (11,387,776 cached), 19,201 output. -->

**Chat 384 — READY FOR INDEPENDENT REVIEW**

All six faults fixed. **428 tests passed, 0 failed** in the final nine-file run. Another 71 related tests passed separately.

### Part A — failures reproduced and fixed

The first run of the permanent tests produced 10 failures and 4 passes. All 14 now pass.

| Item | Before the fix | After |
|---|---|---|
| B1 | Five wave-name cases expected 0, received 1, including Undo and typing then picking back. | 8 passed, including Night wave and back. |
| B2 | “Thursday: the input Saber took off it is back, by someone else” expected 1, received 0. | 2 passed, including the date-only control. |
| B3 | “The wave is gone, and its line's answer with it” expected 1, received 2. | Passed |
| B4 | “A sign-off and its clearing Saber never saw” expected 1, received 2. | Passed, including the existing sign-off tests. |
| B5 | “Moved from Programme · SODB to Programme · SODB” named the same row twice. | Passed |
| B6 | The saved plan showed one live conflict instead of zero. | Passed, with the entire issues section absent. |

### Files changed

| File | Change |
|---|---|
| `src/ui/draft-count-fix2.test.tsx` | Seven proof files consolidated into six groups. Added four wave-name cases. |
| `src/engine/restore.ts` | Shared the published day's existing wave comparison with history. This additional file was checked through the rules loader before editing. |
| `src/engine/editlog.ts` | Kept comparable wave values alongside the original history wording. |
| `src/engine/publish.ts` | Passed the Board's previous wave value through to history. |
| `src/ui/board.ts` | Captured the wave's previous state before changing its kind. |
| `src/ui/changesmodel.ts` | Fixed B1–B5 and corrected both Part C comments. |
| `src/ui/html.ts` | Omitted the issues section on saved-plan looks. Issued-version warnings remain unchanged. |
| `e2e/amendbatch.spec.ts` | Expected ORIG first, under D3139. |
| `e2e/geometry.spec.ts` | Checked the desktop's fixed two-row layout under D3498. Preserved the phone checks. |
| `e2e/board-escape-traffic.spec.ts` | Checked the three Shift+Tab steps through ⓘ and the selector to the date. |
| `e2e/board-undo-land.spec.ts` | Read the Signed line independently of its position in the bar. |
| `e2e/lookbanner.spec.ts` | Changed only the agreed setup block. Switch receives focus before scrolling and retains it when off screen. |

The seven transferred proof files were deleted after checking their setup and assertions against the permanent file. Both OIL switch proofs remain untouched.

### Checks

Run from `raptor-port/`.

```text
npx vitest run src/ui/draft-count-fix2.test.tsx src/ui/draft-count-fresh.test.tsx src/ui/changes-fresh.test.ts src/ui/changesmodel.test.ts src/ui/html.test.ts src/ui/board.test.tsx src/engine/editlog.test.ts src/engine/restore.test.ts src/engine/publish.test.ts
```

**PASS — 428/428.**

An earlier run passed 427 and failed one. The existing simulator passenger test expected “Ranger moved” from Pax 1 to Pax 2 and received “Ranger put on”. I corrected the distinction between a single move and separate removal and return actions. The existing assertion is unchanged.

```text
npx vitest run src/ui/audit-a-hist.test.tsx src/ui/draft-count-after-undo.test.tsx src/ui/amendretest.test.tsx
```

**PASS — 71/71.** `git diff --check` also passed.

### Open items

- **NOT RUN — build and browser tests**, as instructed. The code confirms the amendment order, keyboard route, Signed line and intended layout. Exact desktop positions and the sideways-scroll behaviour still need the browser run.
- The final unit run printed a simulated-browser navigation warning. No test failed.
- Fresh, blind Opus and Fable reads remain with the host.
- No commit, push or handoff edit made.

**Readings:** B5 treats separate recorded actions within the same crowd as removal and return. A single action between distinct numbered places remains a move.

**Rulings:** None added this session.