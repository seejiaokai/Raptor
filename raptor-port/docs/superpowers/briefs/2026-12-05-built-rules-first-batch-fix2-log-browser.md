# Fix round 2 log — browser (Astra 7, Opus F8), scratch copy s6, port 4391

Setup: the repository's `e2e/insights.spec.ts` copied over s6's (no other `e2e/` file differed). Builds by
`npm --prefix D:/raptor-work/a279/s6/raptor-port run build` run from the lock's branch folder; served by vite preview on
4391; Playwright with `--config D:/raptor-work/a279/s6/raptor-port/playwright.config.ts`, project `raptor`. Breaks by
`D:/raptor-work/a279/brk.mjs` (m1–m5 added this round), run by `D:/raptor-work/a279/runbrk.sh`, each restored by tar from
base2.tar. Outputs `D:/raptor-work/a279/pw2-*.txt`. Lock taken 03:52:00, released 03:59:14.

## Astra 7 — the mixed bar as painted
- Reproduced: not re-run on the unit case (it reads markup and written widths only; a CSS break cannot reach it). The
  gap is plain: no browser case looked at the mixed bar at all.
- Line 528 cites D512, D523 first (the split itself) — title starts `D512 D523`.
- Added (desktop 1440x1000, project raptor, unconditional), at the end of the marker block:
  `D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red has his Insights bar painted as two parts: blue on the left, red on the right, widths 3 to 1, each its own colour against the track`
  Setup by the app's own route: tracking switched on in Logic; on Edit Schedule's week a DS cue typed in Monday wave 1
  formation 2 aircraft 2's Remarks, the question answered Red. Its back-seater (Relay, 4 BFM/ACM sorties in the demo
  week, found from DAYS, not hard-coded) then reads 3 blue / 1 red / 4 (asserted as the setup).
  Assertions: each part shown (display, visibility, opacity), at least 1x1 px painted, the element under its centre;
  blue right edge ≤ red left edge; |blue width − 3 × red width| ≤ 1px (layout is in 1/64px steps, so a true split is
  off by far less; an even split is off by ~195px); blue and red colours differ; neither is the colour behind it (the
  track's, or the first painted ancestor's); blue part = the blue count's text colour, red part = the red count's
  (the app's own Blue/Red, no colour value written in the test).
- Proofs (each: break → rebuild → run → restore):
  - m1 `.mix-red{…;display:none}` → FAILED at "the red part is painted: shown, a real size, the thing under its centre" (line 352).
  - m2 `.mix-red{background:#468ee6}` (same as blue) → FAILED at "the blue and red parts are painted in different colours" (357).
  - m3 `.mix-segments>span{…flex:1 1 0;width:auto!important}` (equal widths) → FAILED at "the painted widths are 3 to 1 … (blue 195px, red 195px)" (356).
  - m4 blue and red colours swapped → FAILED at "the blue part is the colour of his blue count" (360).
  - m5 `.mix-red{background:var(--panel-2)}` (the track's colour) → FAILED at "neither part is painted the colour of the track behind it" (358).
  - Restored: passes (untouched baseline before the breaks, and the restored whole-file run after them — one restored
    rebuild after all five breaks, the restored file being byte-identical each time).

## Opus F8 — a sounder wait in "D520 answering … removes the question's space"
- Reproduced by reading (the 8 × 50ms poll is a fixed-time window); Opus's own 1500ms late-redraw break was not run.
- Changed (title unchanged): after the blur, `.mission-role-question, .mission-role-action` must be gone
  (toHaveCount(0)); then, in the page, wait until the schedule root (#sbBoard / #eWeek) has had no DOM change (nodes,
  attributes, text — MutationObserver) and no finite running animation for 600ms (checked each frame, capped at 15s);
  then every finite animation's `.finished`; then two frames; assert it came to rest; ONE reading of the gap, compared
  with the gap before the question (≤ 1px — unchanged tolerance). Why 600ms: the app's save waits 300ms (postman
  coalesceMs) before it sends and redraws; any change restarts the quiet spell.
- Proof: first round's break b8b (an empty block of the question's height put back 80ms after a successful answer)
  → all 8 FAILED at line 249, "answering blue/red removes the question's space: once the page is at rest, … (gap 0
  before, 125 now)" etc. Restored: 8 pass; `--repeat-each=5`: 40 passed (1.2m), no flake.
- Left open: a space put back after the page has been fully still for 600ms (Opus's 1500ms example) is not caught —
  no test can wait for "never"; the 600ms quiet spell outlasts every timer the app itself starts after an answer
  (0ms reconciles, 300ms save).

## Whole file, restored (`npm run build`, served)
39 passed in 1.0m (project raptor; the file runs under no other project). Restore check: only
`raptor-port/e2e/insights.spec.ts` differs from base2.tar (dist aside). Port 4391 freed.
