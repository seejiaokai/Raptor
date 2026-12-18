# Fix round 3 log — browser, scratch copy s6, port 4391

Same set-up as round 2 (`fix2-log-browser.md`): builds from the lock's branch folder pointed at s6, vite preview on 4391,
Playwright with s6's config, project `raptor`. Breaks by `D:/raptor-work/a279/brk.mjs` (p1–p4 added this round), run by
`D:/raptor-work/a279/runbrk.sh`, each restored by tar from base2.tar. Outputs `D:/raptor-work/a279/pw3-*.txt`.
Lock taken 04:35:09, released 04:42:31. Port 4391 freed. Titles: none changed, none added.

## Job 1 — the mixed bar as SEEN
- Reproduced: under p1 (`.mix-segments{opacity:0;…}`) every assertion that existed before this round (all of lines
  357–367) passed; the case failed only at the new pixel assertion — so without it the case passes with the bar
  invisible. Finding confirmed.
- Changed (title and every old assertion kept): after the old assertions, a page screenshot is decoded in the page
  (createImageBitmap from a Blob, canvas drawImage, getImageData — no new dependency), points scaled by the screenshot's
  width over the viewport's; colour read at the blue part's centre, the red part's centre, and a background point.
  The two parts fill the whole track here (bgOnTrack false), so the background point is 3px above the track, on the
  row's own background.
- Pixels read on the untouched app: blue part (70,142,230), red part (215,104,113), background (20,24,29).
- Assertions added (each its own message): blue pixel b−r > 60 (actual 160); red pixel r−b > 60 (actual 102);
  summed channel distance from the background > 90 for each (actual 369 blue, 359 red). 60: both pass with room, a grey
  (0) or a swapped hue fails; 90: far above anti-aliasing noise, far below the real distance. No colour value written.
- Breaks (each rebuilt, run, restored):
  - p1 opacity:0 on `.mix-segments` → FAILED at "the pixel at the blue part's centre is blue to the eye" (read 26,31,38 = the track).
  - p2 cover `.mission-mix-row .track{position:relative}` + `::after{inset:0;background:#888;pointer-events:none}` → FAILED at the same (read 136,136,136 on both parts — the cover really covered).
  - p3 blue part and blue count both #888 → FAILED at "…blue part's centre is blue to the eye" (136,136,136).
  - p4 red part and red count both #3c8ce8 (a blue that differs from the app's blue as a string, so the old "different colours" and "colour of his red count" checks pass) → FAILED at "the pixel at the red part's centre is red to the eye" (60,140,232).
  - m1 (round 2) red part display:none → still FAILED at "the red part is painted: shown, a real size, the thing under its centre".
  - m3 (round 2) equal widths → still FAILED at "the painted widths are 3 to 1 … (blue 195px, red 195px)".
  - Restored: passes.

## Job 2 — the capped wait in "D520 answering … removes the question's space"
- Reproduced by reading: on `ok===false` the old code still awaited every running animation's `finished`.
- Changed (title unchanged, nothing loosened): `if(!ok)return false` at once; otherwise the remaining animations are
  awaited in a `Promise.race` with a timer of what is left of the 15s, returning false if it expires; then two frames;
  true.
- Proofs:
  1. Temporary line in the test after the answer: a 60s no-op animation on the schedule root. `-g "D520 answering Blue.*Board"`
     ran two cases (phone and desktop Board both match): both FAILED at "the schedule came to rest after the answer …
     within 15s"; the whole run, build and serve included, 04:38:34–04:39:02 (28s), so each case well under 20s, not the
     180s test timeout. Line removed (grep 60000 finds nothing).
  2. b8b (round 2: an empty block put back 80ms after the answer) → all 8 FAILED at "answering blue/red removes the
     question's space: once the page is at rest, … (gap 0 before, 125 now)".
  3. Restored: `--repeat-each=3` on the eight: 24 passed (42.8s).

## Whole file, restored
39 passed in 1.0m. Restore check: only `raptor-port/e2e/insights.spec.ts` differs from base2.tar (dist aside).
