# Browser proofs — chat A279, 5 Dec 26 (scratch copy s4, port 4391)

Lock taken 01:41. Commands run from the worktree folder (on the lock's branch) pointing at the scratch copy by path:
the push-lock guard matches the lock to the folder's branch, and the scratch copy has none, so a `cd` into it was
refused as "another chat holds the lock" though the lock was this job's.

## Baseline
- `npm run build` exit 0. Untouched `e2e/insights.spec.ts`: 16 passed, 30.0 s (31 s wall).
- D562 (geometry.spec.ts:6002) at 390 and 1440: 2 passed.

## The scrollTop question (D562 test)
On the untouched build, window 700 tall, after the test sets `scrollTop=500`:
- 390: scrollHeight 2420, clientHeight 674, scrollTop **500**
- 1440: scrollHeight 2295, clientHeight 586, scrollTop **500**
So the test does scroll the window at both sizes; the doubt does not stand.

## Part A
| Claim | Break (file, line, before → after) | Baseline | Broken | Undone |
|---|---|---|---|---|
| 532.1 cross stays on screen inside the window after scroll | `src/ui/scheduler/21-insights.css` l.4 `.modal-head{position:sticky` → `position:static` (style sheet) | pass | FAIL geometry.spec.ts:6008 `expect(r.y).toBeGreaterThanOrEqual(r.boxTop)` — 390: expected ≥ 12, got -472.5; 1440: ≥ 56, got -428.5 | pass |
| 532.2a a tap lands on the cross | same file l.6 `.x{flex-shrink:0}` → `.x{flex-shrink:0;pointer-events:none}` (style sheet) | pass | FAIL :6008 `expect(r.own).toBe(true)` — got false, both sizes | pass |
| 532.2b pressing it closes the window | `src/ui/Modals.tsx` l.235 `onClick={close}` → `onClick={()=>{}}` (component) | pass | FAIL :6009 `expect(#insightModal).toBeHidden()` — still visible, both sizes | pass |
| 558.4 phone: ellipsis before search on the same row | `09-week-responsive.css` l.16 `.filters .schedule-morewrap{…flex:0 0 auto}` → `…;order:99}` (style sheet) | pass | FAIL insights.spec.ts:18 `expect(measure.search.x).toBeGreaterThanOrEqual(measure.m.right)` — expected ≥ 378, got 208 (390 wide; row did not wrap, the same-row check passed) | pass |
| 558.9 at exactly 820 the ellipsis is there — side 1 | `src/ui/ScheduleInsightsMenu.tsx` l.18, l.26 `innerWidth<=820` → `<820` (component) | pass | FAIL at 820: insights.spec.ts:11 `expect(more).toBeVisible()` — element not found; 821 passed | pass |
| 558.9 — side 2 | same lines → `<=821` | pass | FAIL at 821: insights.spec.ts:10 `expect(more).toHaveCount(0)` — got 1; 820 passed | pass |
| 558.13 desktop keeps its direct Insights button | `21-insights.css` appended `#insightBtn{display:none}` (style sheet) | pass | FAIL insights.spec.ts:10 `expect(#insightBtn).toBeVisible()` — hidden, at 821 and 1440 | pass |

All five claims PROVED held by the named assertions. After undo, `tar -d` against the base showed no app difference.

## Part B — new cases at the end of `e2e/insights.spec.ts` (marker comment at line 157)
Each title runs at phone (390, isMobile, hasTouch) and desktop (1440); D562 at short phone 390x560 and short desktop 1440x620.
The AREA strip: Board `.sb-area[data-role-formation]` (the row labelled AREA under the formation's lines, and the app's own
question anchor there); week `.form[data-role-formation] .form-area` (the row labelled AREA closing the formation's block).
The formation is found by its id from `DAYS[0].waves[0].formations[0].rid`, never by the question's place in the page.
Test-writing notes: the phone week swipe must land on the day's heading (a swipe inside a wave block did not move the
week), and each swipe waits for the week to leave where it stood and settle; the desktop Board steps days by its day
chips (`#sbNextDay` is phone-only, hidden on a desktop).

| Claim | Title (line) | Named assertion (line) | Passes written | Break (file · before → after) | Broken result | Undone |
|---|---|---|---|---|---|---|
| 532.3 | "D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it" (250) | "the cross keeps its place from the window's top" (262) | yes, x2 | `21-insights.css` l.4 `position:sticky` → `position:static` | FAIL :262 — 15.5 before, -2408.5 / -2298.5 after | pass |
| 532.4 | same | "the window really scrolled" (261) | yes | `21-insights.css` + `#insightModal .modal-body{display:none}` (nothing to scroll) | FAIL :261 — scrollTop 0, both sizes | pass |
| (532.2 re-held) | same | "a tap at the cross's centre lands on it" (264) | yes | `21-insights.css` l.6 `.x{…;pointer-events:none}` | FAIL :264, both sizes | pass |
| 536.1 | "D520 D529 the blue/red question sits below its formation's AREA strip, within the formation, above the next — Board / week" (189) | "the question's top … is at or below the AREA strip's bottom" (191) | yes | `src/ui/mission-role-offer.ts` l.170 `at.after(node)` → `at.before(node)` (component) | FAIL :191 in all four places (e.g. desktop week 410.9 vs strip bottom 589.6) | pass |
| 536.2 | "D520 with the blue/red question open its formation's Remarks box is still in sight, uncovered — Board / week" (196) | "the question … does not overlap the Remarks box" (201) | yes | `21-insights.css` + `.mission-role-question{position:relative;z-index:50;margin-top:-300px;padding-top:300px}` (an overlay over the formation) | FAIL :201 in all four places | pass |
| 537.11 | "D599 on Edit Schedule's week an open blue/red question waits on its day while the week moves to another day and back" (205) — desktop `#weekNext`×2 / `#weekPrev`×2; phone a real swipe to Tuesday and back | "the question waited on its day" (230); then Red answers it and the answer is saved | yes | `mission-role-offer.ts` + a capture listener: a scroll of `#eWeek` clears open questions | FAIL :230 — 0 questions, phone and desktop | pass |
| 537.10 | "D535 D599 on the Scheduler Board moving to another day and back ends an open blue/red question" (237) — phone `#sbNextDay`/`#sbPrevDay`, desktop day chips | "the question ended with the day move" (242); then Remarks offers "Choose mission role" | yes | three lines: `src/state/view.ts` l.378 the Board's day change no longer bumps the navigation count; `mission-role-offer.ts` reconcile keeps a question while the Board shows another day and while its Remarks box is not drawn | FAIL :242 — 1 question, phone and desktop | pass |

The first two attempts at the 537.10 break (keeping the question only when its box was missing) did not change the
result: the Board retires the question through its view stamp (page, Board day, navigation count). Logged as tried.

No DISAGREEMENT. No case dropped.

## Finishing
- `npm run build` exit 0 on the untouched app. Whole `e2e/insights.spec.ts`: run 1 — 30 passed, 47.7 s; run 2 — 30 passed,
  46.6 s. Before: 16 tests, 30.0 s. The 14 new tests add about 17 s.
- Server on 4391 stopped by port. Probe file removed. Restore check printed only:
  `raptor-port/e2e/insights.spec.ts: Size differs`
- Lock released 02:02 (taken 01:41) — about 21 minutes.
