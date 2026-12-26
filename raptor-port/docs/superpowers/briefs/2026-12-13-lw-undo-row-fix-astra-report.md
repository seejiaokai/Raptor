**Chat 376 — READY FOR INDEPENDENT REVIEW**

X1–X7 are fixed on `claude/msq-s1-guard-340`. All seven findings have tests I saw fail before the fix and pass afterwards.

### Findings

| Finding | Test and result |
|---|---|
| X1 | Passing note above the landed row — failed, then passed on desktop and phone |
| X2 | Open day panel above the landed row — failed, then passed on phone |
| X3 | Row just clear of the pinned dates or foot — failed, then passed at both sizes |
| X4 | Two men’s approved leave, earliest changed day paired with its man — failed, then passed |
| X5 | Award and approved leave after switching periods — failed, then passed |
| X6 | Day’s class and absence filed on Inputs — both failed, then passed |
| X7 | Unfolding a group after Undo — failed, then passed at both sizes |

**X12 investigated and left unchanged.** At 402 × 874, the folded page shortened by 18 pixels. The member’s Redo moved the page from 304 to 306 as its height grew by two pixels. Both movements came from the page’s own layout and scroll restoration. The row search caused neither.

### Files changed

- `src/state/undo-wire.ts` — chooses the day and person together, selects the correct period and handles changes made through Inputs.
- `src/leavewar/undoland.test.ts` — adds the absence test and corrects the period test’s setup. Creating the second period previously became the first Undo step. All supplied expectations remain unchanged.
- `src/leavewar/ui/Matrix.tsx` — cancels outdated row searches and ignores folded or absent people.
- `src/leavewar/ui/cellring.ts` — measures the visible space and keeps moved rows clear of the note and day panel.
- `src/ui/toast.ts` — shares the existing passing-note measurement.
- `src/ui/boardland.ts` — uses that shared measurement.
- `e2e/leavewar.spec.ts` — adds the four browser regression tests.

### Checks

All run from `raptor-port/`.

| Check | Result |
|---|---|
| `npx vitest run` on the seven relevant files | **211 passed** |
| `npx tsc -b` | **Passed** |
| `npm run build` through Playwright | **Passed** |
| `npx playwright test e2e/leavewar.spec.ts -g "Undo row\|Undo and Redo bring the changed"` | **9 passed**, one desktop copy of the phone-only test skipped |
| `npx playwright test e2e/board-undo-land.spec.ts -g "lands\|passing note shows\|the changes window open"` | **8 passed** |
| `npx playwright test e2e/board-layout.spec.ts -g "lands"` | **1 passed** |
| `npm run lint:changed` | **Passed**, no new findings, using a temporary package cache |
| `git diff --check` | **Passed** |

Every browser run used port 4376. An initial lock check returned access denied and incorrectly allowed a run to start. I stopped that session, corrected the wait command and repeated the browser checks after the lock cleared. The earlier frozen build independently reproduced all seven applicable browser failures.

**Readings:** D672 keeps an already visible row still, including when the passing note briefly covers it. A moved row clears the note and any resting day panel. X8–X11 remain untouched.

**Open items:** The host’s independent read and follow-up walk remain due. No physical iPhone check was performed.

**Rulings:** None added. No commit, push or record edit by me. The seven-file change is ready for the host.