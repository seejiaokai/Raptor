# Fix log — browser findings Astra 6, 7, 8 (scratch copy s6, port 4391)

All runs: build from the scratch copy (`npm --prefix D:/raptor-work/a279/s6/raptor-port run build`, run from the lock's branch folder), served by `vite preview --port 4391`, Playwright with `--config D:/.../s6/raptor-port/playwright.config.ts`. Break script: `D:/raptor-work/a279/brk.mjs`; runner `D:/raptor-work/a279/runbrk.sh`; outputs `D:/raptor-work/a279/pw*.txt`. Every break restored by tar from base2.tar.

Baseline after the edits: 18 targeted cases passed (2 D562 + 4 + 4 + 8 new) — titles exist only in the scratch spec, so the scratch file ran.

## Astra 6 — close-cross case lets the title bar sit below the top
- Reproduced: by reasoning on the old assertions (headTop >= boxTop only; offset unchanged) — Astra's break (sticky top:100px) keeps the offset and keeps the cross in the bar. Not run on the old case (time); the new assertions are what fail under it.
- Changed: `read()` now returns `clientTop`; two new assertions: before and after the scroll, |headTop − (boxTop+clientTop)| ≤ 1. Title unchanged.
- Proof: break `21-insights.css` `.modal-head{…top:0}` → `top:100px`: both sizes FAIL at "before the scroll the title bar is at the window's inside top edge (113 vs 13)" / "(150.6 vs 50.6)" (spec line 290). Restored: passes (final whole-file run).

## Astra 7 — question-placement cases accept an invisible question
- Reproduced in effect: break `.mission-role-question{visibility:hidden}`; the old cases measure only rectangles and the Remarks hit, so they have no assertion that could see it (not run on the old case, time).
- Changed: `drawn()` returns `qShown` (computed visibility visible, opacity 1, height ≥ 20px) and `qHit` (elementFromPoint at the question's centre is the question); both asserted first in both cases. Titles changed (see final message).
- Proof: under the visibility break all 8 (Board/week × phone/desktop × 2 cases) FAIL at "the question is drawn: visible, opaque, a real height" (lines 195 and 204). Restored: pass. The `qHit` assertion was not proved by its own break (time) — open.

## Astra 8 — no case holds "either answer removes its space"
- Added: `D520 answering Blue|Red removes the question's space: what sat below it moves back up to where it was — Board|week`, phone 390 touch + desktop 1440 (8 cases). Measures gap = next formation's top − this formation's AREA strip bottom before typing; asserts the open question pushed it down by ≥ its height; answers; blurs; polls until 8 readings in a row (50ms apart) are within 1px of the gap before the question.
- Astra's own break (`o.node.replaceWith(gap)` in dropAsking): the cases PASS under it — the app's redraw after the answer wipes the inserted block, so the space is in fact gone; that break does not falsify the claim. (A first version that polled until the gap was back once also passed a delayed-spacer break; hence the "stays" readings.)
- Proof break b8b: after a successful answer, 80ms later an empty block of the question's height (+16 margin) is put after the formation: all 8 FAIL at "answering blue/red removes the question's space … and stays" (line 231). Restored: pass.

## Whole file, untouched app (`npm run build`, served)
38 passed in 1.0m (30 before tonight's fixes + 8 new). Restore check lists only `raptor-port/e2e/insights.spec.ts`. Lock released.
