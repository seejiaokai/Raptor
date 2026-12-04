# [TRAFFIC-FROZEN] walk — walker A report (View-only Sched's faces; a version changing under an open window)

Build served: `raptor-port/.tmp/tf-walk-dist` on port 4194 (index-DeQgf7Aa.js — the bundle the served page named equals the
folder's). Server stopped by its port at the end.
Sizes: D = Chromium 1536×864 at scale 1.25; P = WebKit 402×874, touch on, scale 2 (every P press a finger tap with a
picture ~60 ms after the lift, `…-tap.png`, beside the settled picture).
Roles: m = member Ranger (`us`), a = admin (`ad`) — every View-only case run for both, at both sizes.
Pictures: `raptor-port/docs/img/handpass/2026-12-03-traffic-frozen/A/` — first run in `A/`, re-runs in `A/rerun/` and
`A/rerun2/`; fixture proofs in `A/fixture/`. Names: `<case>-<size>-<role>-<n>-<what>.png`.
Scripts: `raptor-port/scripts/handpass/tf-walk-A-lib.mjs`, `-fix`, `-base`, `-branches`, `-view`, `-twotab`, `-misc`,
`-sum`, probes `-probe1..4`. Results (one line a check, value judged): scratchpad `tfa/*.json` and `tfa/*.log`.

## Fixture — made by the app's own controls (admin, D), then saved and loaded into each world
- **base:** Mon WAVE 1 [ALPHA 1, ALPHA 2], WAVE 2 [BRAVO 1] — published Original, nothing waiting. Tue WAVE 1 [TUE 1],
  WAVE 2 [] — published. Wed ORIG ONE / ORIG TWO → Original; AL1 ONE → AL1; AL2 ONE → AL2; then DRAFT ONE / DRAFT TWO
  waiting. Thu THU 1 / [] — never published. Traffic typed in the Traffic window on Edit Schedule (row ✕, Add row, typing);
  published by the four sign-off boxes and Publish day / Publish AL (notes: "Monday published and approved", "Published AL1 ·
  1 item on Wed only…", "Published AL2…").
- **Branches** (each from base): s1 SECRET 9 added to WAVE 1; a1 ALPHA 1 edited, ALPHA 2 removed, SECRET 9 added, BRAVO NEW
  added; s2 = s1 + a new wave (board "+ Wave", label WAVE 3, traffic "EARLY 1 NEW WAVE ONLY") dragged in front by its grip;
  s3 WAVE 1 deleted (✕ Wave); s4 WAVE 2 dragged above WAVE 1 and WAVE 1 retitled Night wave; s5 every WAVE 1 line ✕'d; s6
  Tue WAVE 2 (issued empty) gets NEW 1; a8 Tue WAVE 1 emptied → AL1 published (an empty issued list), then TUE UNPUBLISHED
  typed; s8 both Monday waves deleted (a ground day in the working copy); s39 an SC line added and dragged in front; a6a Thu
  both waves titled "2nd wave" (both labelled WAVE 2), THU A / THU B, published, then swapped and the first changed to THU A
  CHANGED (a6b: that published as AL1); a7a Thu published (THU 1 / THU 2) then WAVE 1 deleted (a7b: a replacement titled 1st
  wave → WAVE 1, REPLACEMENT, published AL1); s38 Monday unpublished ("It is a draft again…"), WAVE 1 → REPUB 1, published
  again; s30 Monday WAVE 1 → ALPHA 1 AL1, published AL1. Every branch printed its traffic after (all landed as intended).
- The route each scenario starts from is pictured in its `…-0-face.png` (the day's selector reading "Original — as issued",
  "AL2 — as issued", "Working draft — not issued", or no selector on a never-published day).

## Results — by scenario (both sizes, both roles unless said)

| Scenario | Size | Result | What the screen said | Pictures (first of each; same pattern for every button/role) |
|---|---|---|---|---|
| Fable S1 (member) + S7 (admin, D1647) — SECRET 9 waiting | D, P | PASS | "Original — as issued"; WAVE 1 → "Traffic · WAVE 1" ALPHA 1, ALPHA 2 (no SECRET 9); WAVE 2 → BRAVO 1; no typing box, no row ✕, no Add row, no Done; records unchanged | S1-D-m-1-open, S1-D-a-1-open, S1-P-m-1-open(-tap), S1-P-a-1-open |
| Astra 1 — edit / remove / add waiting | D, P | PASS | issued WAVE 1 ALPHA 1, ALPHA 2; WAVE 2 BRAVO 1; read only. (First P admin start came up wrong — see Lead 1; re-run PASS) | A1-D-m-1-open; rerun/A1-P-a-1-open |
| Fable S2 / Astra 5 — a wave added in front (not published) | D, P | PASS | issued: 2 buttons; "Traffic · WAVE 1" ALPHA 1, ALPHA 2; "Traffic · WAVE 2" BRAVO 1; never WAVE 3 / EARLY 1; face still "Original — as issued" | S2-D-m-1-open, S2-P-m-1-open-tap |
| Fable S3 — WAVE 1 deleted live | D, P | PASS | issued WAVE 1 opens ALPHA 1, ALPHA 2; WAVE 2 BRAVO 1. Working face: one button, WAVE 2 BRAVO 1 | S3-D-m-1-open, S3w-D-m-1-open |
| Fable S4 — waves swapped, WAVE 1 retitled | D, P | PASS | issued titles "WAVE 1" / "WAVE 2" with their own lines; working face WAVE 2 first, the retitled wave second with ALPHA lines | S4-D-m-1-open, S4-P-m-1-open |
| Fable S5 — WAVE 1 emptied live | D, P | PASS | issued ALPHA 1, ALPHA 2 (not "No traffic booked."); working "No traffic booked." | S5-D-m-1-open, S5w-D-m-1-open |
| Fable S6 — issued empty, NEW 1 waiting | D, P | PASS | issued Tue WAVE 2 "No traffic booked." (never NEW 1); working NEW 1 | S6-D-m-2-open, S6w-D-m-2-open |
| Astra 8 — an empty issued version | D, P | PASS (half not reachable) | "AL1 — as issued": WAVE 1 "No traffic booked." — never TUE UNPUBLISHED, never "add a row"; working TUE UNPUBLISHED. The Original's lines (TUE 1) cannot be looked at on View-only (no look back there — Astra 31, set aside) | A8-D-m-1-open, A8w-D-m-1-open |
| Fable S8 / S39b — the working copy has no waves | D, P | PASS | issued face still draws both buttons; each opens its own issued list (WAVE 1 ALPHA…, WAVE 2 BRAVO 1); working face draws no Traffic button | S8-D-m-1-open, S8-D-m-2-open, S8w-D-m-0-face |
| Fable S39a — an SC line in front (working only) | D, P | PASS | issued buttons open their own lists; working face: 2 buttons only (none on the SC line), each its own wave | S39-D-m-1-open, S39w-D-m-0-face |
| Astra 6 — two waves with the same label | D, P | PASS | a6a issued (Original): button 1 "Traffic · WAVE 2" THU A, button 2 "Traffic · WAVE 2" THU B — each its own, not the first matching label; working: THU B then THU A CHANGED. a6b "AL1 — as issued": THU B then THU A CHANGED, the second Traffic marked AL1 | A6a-D-m-1-open, A6aw-D-m-1-open, A6b-D-m-2-open |
| Astra 7 — deleted wave, then a replacement of the same name | D, P | PASS (look-back half not reachable) | a7a issued (Original): WAVE 1 THU 1 still opens though deleted live; WAVE 2 THU 2. a7b "AL1 — as issued": WAVE 2 THU 2 then WAVE 1 REPLACEMENT (only the waves issued there). The Original cannot be looked at on View-only after AL1 | A7a-D-m-1-open, A7b-D-m-2-open |
| Fable S38 — unpublished, changed, republished | D, P | PASS | "Original — as issued": WAVE 1 REPUB 1 | S38-D-m-1-open |
| Fable S30 — published at once; member opens after | D, P | PASS | "AL1 — as issued": WAVE 1 ALPHA 1 AL1. (Also S24's reload leg: the tab that had seen the Original reads AL1's lines after a reload — the first version seen is not pinned) | S30-D-m-1-open, S24-D-5-reload-0_0 |
| Astra 2 — AL2 issued with DRAFT ONE waiting | D, P | PASS | "AL2 — as issued": WAVE 1 AL2 ONE, WAVE 2 ORIG TWO; close; "Working draft — not issued" (bar "…the issued schedule is AL2"): DRAFT ONE / DRAFT TWO; never ORIG ONE or AL1 ONE; all read only | A2-D-m-1-open, A2seq-D-m-1-issued, A2seq-D-m-2-working |
| Fable S23 — the Traffic word's mark per face | D, P | PASS | issued AL2 face: WAVE 1's Traffic orange (AL2's colour), solid underline; WAVE 2's plain (its DRAFT TWO not out); day key "Changed in AL1 AL2". Working face: both underlined dotted in the waiting colour. Windows agree: working WAVE 2 DRAFT TWO, issued WAVE 2 ORIG TWO | S23-D-m-1-issued-marks, S23-D-m-2-working-marks, S23-D-m-3/4 |
| Fable S17 — working draft, then back to issued | D, P | PASS | working: WAVE 3 "EARLY 1 NEW WAVE ONLY", WAVE 1 ALPHA 1, ALPHA 2, SECRET 9, WAVE 2 BRAVO 1; back to issued without reload: ALPHA 1, ALPHA 2 (S35 #4). First D run 2 FAILs were the script's (below) | rerun/S17-D-m-1-open, S35-D-m-4-issued-w1-again |
| Fable S35 — four windows in a row | D, P | PASS | issued W1 ALPHA 1, ALPHA 2 → issued W2 BRAVO 1 → working W1 + SECRET 9 → issued W1 ALPHA 1, ALPHA 2; no list carried over; records unchanged | S35-D-m-1..4, S35-P-m-1..4 |
| Fable S36 — Original only, nothing waiting | D, P | PASS | issued = working = Edit Schedule's editing window, line for line (ALPHA 1, ALPHA 2 / BRAVO 1) | S36-D-m-1-open, rerun/S36w-D-m-1-open, S36e-D-0_0-edit |
| Astra 22 — working draft: try to write | D, P | PASS | the new wave's list read only; a line clicked, "XYZ" typed, Backspace (D), Ctrl+A, Delete, a paste, Tab ×4, Enter on a focused button (D) — list unchanged, saved records unchanged; Enter opened WAVE 1's working list read only; Escape closed it, the keys back on the button that opened it | A22-D-m-1/2/3; rerun2/A22-P-m-1/2 |
| Fable S18 / Astra 23 — never-published day | D, P | PASS | View-only (no version selector): WAVE 1 THU 1, WAVE 2 "No traffic booked.", read only. Admin: Edit Schedule's window empty "No traffic booked yet — add a row." with Add row/Done; first line THU FIRST added there; the board's window shows it editable; View-only admin and member then list THU FIRST read only; still no issued version on the day | S18-D-m-2-open, A23-D-1..6, A23-P-1..6 |
| Fable S24 / Astra 14 — another tab publishes AL1 | D, P | RECORDED | tab 1 (member, window open on the Original) before any reload: the window still ALPHA 1, ALPHA 2 and the page behind still "Original — as issued" — nothing arrives from the other tab; window and page agree. Pressing again in that tab: the same. After reload: "AL1 — as issued", WAVE 1 ALPHA 1 REV | S24-D-1-member-open, S24-D-3-member-back, S24-D-4-member-repress, S24-D-5-reload-0_0 |
| Fable S25 — AL1 deletes WAVE 1 | D, P | RECORDED | tab 1: window stays WAVE 1 ALPHA 1, ALPHA 2 over the still-"Original" page (no other wave's list). After reload: "AL1 — as issued", one button, "Traffic · WAVE 2" BRAVO 1 | S25-D-3-member-back, S25-D-5-reload-0_0 |
| Fable S26 — the day unpublished in another tab | D, P | RECORDED | tab 1: window and page stay on the Original. After reload: no selector (a draft), lists ALPHA 1, ALPHA 2 / BRAVO 1, read only | S26-D-3-member-back, S26-D-5-reload-0_0 |
| Fable S27 / Astra 13 — unpublished traffic + a wave in front, other tab | D, P | RECORDED (P: the wave was added at the end, not moved — WebKit's driver cannot drag) | tab 1: the window does not change by a letter and does not jump to another wave; after reload still "Original — as issued", WAVE 1 ALPHA 1, ALPHA 2, no SECRET 9, no EARLY 1 | S27-D-3-member-back, S27-D-5-reload-0_0 |
| Fable S40 — a week whose saved copy cannot be read | — | NOT REACHED | no app control makes a saved copy unreadable (it needs damaged storage). Seen once by accident in Lead 1's odd start: the notice "This day's published schedule was created by an older version of the app and can't be shown here…" and no Traffic button | A1-P-a-0-face |

Totals by scenario (31 in my list: Astra 1, 2, 5, 6, 7, 8, 13, 14, 22, 23; Fable S1–S8, S17, S18, S23, S24–S27, S30, S35,
S36, S38, S39, S40): **PASS 24 · FAIL 0 · RECORDED 6 (S24, S25, S26, S27, Astra 13, Astra 14) · NOT REACHED 1 (S40)**.
Checks run (one line a check): View-only cases D 236 + P 230 (after re-runs all PASS), sequences D 37 / P 35, two-tab D 16 /
P 16. In every View-only case the saved store's size, the pending count and the days' traffic were the same after every
window was opened and closed.

## The readings, for him (RECORDED)
- **A version changing under an open window, in another tab (S24–S27, Astra 13/14):** two tabs of the built app do not
  update each other — the other tab's publish, unpublish, deleted wave or new unpublished lines never reach tab 1 until it is
  reloaded. The open window then stays on the version it opened with, and the page behind stays on that same version, so the
  window always matches a page on screen; it never showed unpublished lines, another wave's list or nothing. After a reload
  each reads the new state correctly. Whether the window should follow, close or stay when a change does arrive could not be
  walked: no route delivers one in this build (the database step's live updates would).

## Errors seen
None: no console error, page error or 4xx response in any run (every run's error list empty).

## Script faults, written as such (not findings)
1. First D run, S36w button 1 and S17 button 3 (both roles) "opened nothing": the script had scrolled each button only to
   the screen's foot, under the week's pinned scroll track, and the click landed on the track (probe1: the point's top
   element was the track; centred, the same button opened WAVE 1 / ALPHA 1, ALPHA 2). The press helper now centres the
   target and logs anything lying over it; re-run: PASS (`A/rerun/`).
2. P, Astra 22: Backspace with no text box focused is the WebKit test browser's "Back" (probe2: the page went to
   about:blank; every other key alone left the app and the list as they were). Backspace left out on P; an iPhone has no
   such key without a text box. Re-run: PASS (`A/rerun2/`).

## Leads (outside my list or not reproduced — "to check", not findings)
1. **Three P (WebKit) starts from a saved world came up wrong, once each, not reproduced:** A1 admin — Monday showed "This
   day's published schedule was created by an older version of the app and can't be shown here…" with no Traffic button,
   the stored total about 25,000 characters smaller than the saved world (274,356 vs 299,6xx) (`A/A1-P-a-0-face.png`); S17
   admin and a later A22 member — "Your access is suspended" straight after signing in (`A/S17-P-a-ERR.png`,
   `A/rerun/A22-P-m-ERR.png`). Re-runs of all three passed; probe3 (13 restores) found the saved world whole before the app
   runs; probe4 (24 sign-ins made the same way, P, admin and member) never reproduced it. Possibly the test browser's
   restore under load, possibly a sign-in racing the store's loading — about 3 in 80 P starts. Not the Traffic window.
2. **Tab from inside the Traffic window goes to the page behind** (D: the top bar's links; P: the menu, sync, bell, the
   week's calendar button) — the window keeps no keys. C's S33 covers it ("Tab stops only on ✕").
3. On P the page behind the open window looks barely dimmed in the pictures (e.g. `A/S2-P-m-1-open-tap.png`,
   `A/S4-P-m-1-open.png`) — C's grey-surround check (S34) is the place to judge it.

## Every FAIL with steps from a fresh world
None.
