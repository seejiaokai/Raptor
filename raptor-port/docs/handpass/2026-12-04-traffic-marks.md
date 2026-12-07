# Evidence sheet — [AL-MARK-GAPS], the traffic part: each changed line marked inside the Traffic window (his D3278)

Chat 268, then chat 273, 4 Dec 26 · branch `claude/al-traffic-lines-268` · pull request 896 · plan
`docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md` · the drawing he approved:
https://claude.ai/artifact/HtoiLoikgpopSF5s4k8ZUK (version 1), its pictures kept in
`docs/img/handpass/2026-12-04-traffic-marks/drawing/`. The walker's full report, step by step:
`2026-12-04-traffic-marks-walk.md` (beside this sheet); pictures `docs/img/handpass/2026-12-04-traffic-marks/walk/`.

## 1. The eight answers and the tier
1. Money (OIL, who counts as present) — NO: the marks read the versions; nothing is earned, paid or counted.
2. The published record — **YES**: the marks say which amendment changed an issued line; a wrong mark misreports the
   issued programme to members.
3. Saved data — NO: nothing new is stored (D3278 point 5); the marks are worked out from the versions already kept.
4. A shared drawer — **YES**: the same marks wherever the window opens (Edit Schedule, the board, View-only Sched, looks).
5. A new gesture or mode — NO: no new control; the removed line's row has no control at all.
6. A new surface — NO: the existing window; a new kind of row inside it (a removed line's kept place) — counted under 4.
7. Roles — NO: who may edit traffic is unchanged (D1647); the marks show the same to everyone who can open the window.
8. The warning list — NO.
**Tier: FULL** (question 2).

## 2. The rulings that apply (in the app's words) — each checked against the running build
| Ruling | What the screen must show | Result | Walk |
|---|---|---|---|
| D3278 | each changed line in its amendment's colour and line; a removed line keeps its place with the short mark, then the dot; no box and no ✕ there; as drawn | PASS (the row's height after fix 2 — see §6, RW-W17) | W1, W3, W11, W12, RW-W1 |
| D3014, D2976 | changed traffic marked on every page, each changed line inside it; a look back shows the word | PASS | W2, W7, W13, W22 |
| D2618, D2971, D2970 | newest published AL solid, waiting dotted, older colour only; "newest" is the day's version; a look back lines that version's changes as newest | PASS | W2, W12, S13 |
| D2974, D3139 | the AL colours (AL1 lemon, AL2 orange, AL3 mint, AL4 lilac…) | PASS (computed colours) | W1, W20 |
| D3018 | an emptied box keeps the short mark | PASS | W9 |
| D3141, D3163, D3172, D1647 | issued face and look backs show that version's list, read only; a saved plan on View-only its own, unmarked; View-only a read list for everyone | PASS | W7, W13 |
| D3278 point 4 | nothing marked on a day never published, a saved plan or the Original | PASS | W7, W12 |
| D3016 | the mouse's shading and line stay on changed words | PASS (no hover change) | W20 |
| D3071 | no screen-reader words added | PASS (none in the markup) | code |
| D1424, D3271 | built to the approved drawing, any departure named | FAIL → fixed (26px row, fix 2); a new trade-off named for his look (RW-W17) | W1, RW-W1 |
| D1557 | the plain-user round | PASS | W18 |
| D3278 READING, OPEN | the swap / equal-lines convention | RECORD — for his look | W5, W10, W18 |

## 3. The roll-call — every place the app draws a traffic line
| # | Place | SHOWS the line marks | USABLE (typing, ✕, Add row) | PAINTED there too | Proved by |
|---|---|---|---|---|---|
| R1 | Edit Schedule, live working copy of a published day (admin, typing boxes) | has it | has it | has it (computed style) | W1, W3, W4, W6, W20 |
| R2 | Edit Schedule, a look back at an older amendment (read only) | has it — that version's newest | must not (read only, D3163) | has it | W2, W12, S13 |
| R3 | Edit Schedule, a look at the Original | must not (nothing to compare) | must not | — | W12 s1 |
| R4 | Edit Schedule, a saved plan looked at | must not (D3278 point 4) | must not | — | test M11 (no door on Edit Schedule's menu — §11) |
| R5 | The Scheduler Board, working (the same window) | has it | has it | has it | W13, W16, S19 |
| R6 | The Scheduler Board, a look back (the word, no window — D3014) | has it (the button) | must not | has it | W13 |
| R7 | View-only Sched, the issued face (member; admin) | has it — no waiting marks (D3141) | must not | has it | W1, W7 |
| R8 | View-only Sched, "Working draft — not issued" (admin) | has it, waiting dotted | must not (D1647) | has it | W7, W9 |
| R9 | View-only Sched, a saved plan of a day not yet published | must not | must not | — | W7 |
| R10 | A day never published (Edit Schedule, View-only) | must not | has it (typing as before) | — | W6 draft, test M5 |
| R11 | The Traffic button's own mark (already built) — agrees with the lines | has it, agrees | — | has it | W8, W22 |
| R12 | The changes list and the pending list (a `tr:` change, unchanged) — agrees | has it, unchanged | — | — | W8, W18 |

## 4. The five sizing lines (§7.0)
1. Type of change: a new kind of mark inside an existing window, read from the day's kept versions — a published-record
   display change, on every face that draws the window.
2. Size: FULL — two scenario designers (Fable, Astra), each blind; one walker on iPhone-size WebKit (402×874, touch) and
   desktop Chromium (1536×864), the long list also on a desktop browser started at 125%.
3. The faces: R1–R12 above; every writer of a wave's traffic or a day's versions (typing, ✕, Add row, Undo / Redo,
   publish, Undo of a publish, Unpublish, a load, a plan switch, a wave moved / added / removed, a week change).
4. The orders: §6.
5. Cost: one walker, about 1 h 45 min, about 300k tokens; two fixes re-walked on the new build.

## 5. The scenarios (Astra and a fresh Fable, each blind; combined by the host)
Fable's S1–S28 and Astra's S01–S27, merged into W1–W23 and the rest: the walker's brief
`docs/superpowers/briefs/2026-12-04-al-traffic-lines/walk-brief.md`; each scenario's steps, what was seen and its
pictures: `2026-12-04-traffic-marks-walk.md`.

## 6. The orders walked
Every scenario on both devices unless the walk file says "D first". The verdicts (the walk file's totals):
- **PASS 34** — W1 (colours, lines, no box / ✕, read list), W2–W4, W6–W9, W11–W23, S9, S13/S11, S08, S19, S17, A13, W21,
  W21b, S27 (a 12-row list fits), and the re-walk: RW-W6b, RW-W1, RW-W6 (23 of 23 Undo / Redo checks on each device).
- **FAIL 4:**
  1. **W1** — the kept row in the typing list 26px where the approved drawing has 34px (an unnamed departure, D1424).
     **Fixed** (commit "the walk's two fixes"), held by `traffic-gone-row-css.test.ts`; re-walked: the bullets' spacing
     matches the drawing exactly (RW-W1-P-B-edit beside drawing/phone-B-edit-proposed, opened by the host).
  2. **W6b** — Undo pressed while a box still holds the keys (his iPhone's order: a tapped button takes no keys) left the
     line it put back wearing the waiting mark until a reopen. Cause: the rows were laid out from the list as last
     committed — the edit Undo had just taken back. **Fixed** red first (test M12); re-walked plain at once, after tapping
     away, on reopen and while typing in another box (RW-W6b-P-1, opened by the host).
  3. **RW-W17 (OPEN — his look, point e)** — with the drawing's 34px row, pressing ✕ on a line moves the rows below it, Add
     row and Done down 8px (RW-W17-P-branch-typing ↔ -afterX, opened by the host). The drawing and "nothing beside the
     press moves" pull against each other: built as drawn, put to him.
  4. **S27b/c (OPEN — older, the same on `main`)** — the window never scrolls its own list: from 18 rows on a phone (24 on
     a desktop at 125%) Add row and Done are cut off below its frame. Reached sooner now that removed lines keep a row.
     Filed: [TRAFFIC-WIN-LEADS] L7.
- **Re-walked after the code reads' three fixes** (the host, on the rebuilt bundle): 12 of 12 PASS on P and D — the walk
  file's last section.
- **RECORD 11** — for his look: W5 (✕ + Add row in one amendment vs two), W10 and W18 (the swap / equal lines — READING
  D3278, OPEN; W10's "one of two equal lines edited reads as added + removed" is now fixed as the code read's F1 — what
  stays open is the swap, and a kept place sitting one row from the line pressed among equal lines), W11 ("No traffic booked." under the kept places), S13 (a line typed back to its Original words reads
  changed by that amendment); and W4, W9, W9b (the mark comes on leaving the box), W16, W19 (runs of spaces folded in the
  read list), S27 (the wheel scrolls the page behind, as on `main` — [TRAFFIC-WIN-LEADS] L2).

## 7. Cases carried by a test (each with its test and what it proves)
- `src/engine/trafficmarks.test.ts` (27): the pairing of old and new lines (with the code read's F1: the first of two
  equal lines typed over, and one put back — no removed place) — the drawing's Monday, a kept place in the
  middle and at the foot, Add row's placeholder, ✕ + Add row inside one amendment, the swap, two equal lines, a mixed
  stretch in order, an emptied line, the marks' attributes.
- `src/ui/traffic-marks.test.tsx` (14): M1–M8 each face and look; M9 a kept place moving after a commit, the boxes the
  same nodes; M10 an emptied box's mark and Undo with the window open; M11 a saved plan unmarked; **M12** Undo with a box
  still holding the keys (the walk's W6b); **M13** a wave taken off and brought back (the code read's F2); **M14** Done
  with a box still holding the keys (F3) — each failed before its fix.
- `src/ui/traffic-gone-row-css.test.ts` (1): the kept row is the drawing's 34px (the walk's W1).
- `src/ui/frozen-traffic.test.tsx`: its line reader skips a kept place; the frozen faces unchanged.

## 8. Break tests
Odd words (`·`, `"`, `&`, `<`, runs of spaces, a very long line — W19), a list emptied line by line (W11), a 12-, 18-,
19- and 24-row list (S27), rapid typing across boxes with no pause (W4, Astra S12), two equal lines and a swap (W10),
a wave moved, added, removed and restored with the window open (W16), publish / Undo of a publish / Unpublish / publish
again (W15), "Load onto working copy" and a plan switch with Undo / Redo (W21, W21b).

## 9. Pictures
`docs/img/handpass/2026-12-04-traffic-marks/walk/` — about 790, named by scenario and device (`W<n>-P-…` iPhone size,
`W<n>-D-…` desktop, `RW-…` the re-walk on the fixed build). The ones the host opened to decide: RW-W6b-P-1-undo-noblur,
RW-W1-P-B-edit (beside drawing/phone-B-edit-proposed), RW-W17-P-branch-typing and -afterX.
His look's pictures, retaken by chat 277 on the current build (after fix 2 and F1–F3, 4 Dec 26) through the app's controls,
iPhone size (3x) and desktop, no error: `docs/img/handpass/2026-12-04-traffic-marks/look/` (`scripts/handpass/traffic-marks/tm-look.mjs`),
each iPhone one opened by the host; that set on his page `docs/mock/2026-12-04-traffic-look/` (points a–e, and S13 as f).
The rows read as the walk recorded them. RW-W17 measured on screen (`tm-look-e.mjs`, P and D alike): ✕ on the tanker grows
the window 8px and, the window centred, moves every row 4px — those above the press up, those below and Add row down.

## 10. Errors seen
None: no console error, page error or failed request in any run, on either build or either device.

## 11. What was NOT walked, and why
A look at a saved plan on Edit Schedule (no door there — held by test M11); a member's route to an older version (no door
found); the phone's week change in W14; copying a wave (no such control); a template applied to a published day (refused
by design: "Tuesday is published — a template can't be applied to a published day."); a wave with no Traffic button added
through + Wave (no such kind found). **Only his iPhone can show:** the keyboard rising and falling round the boxes, and
whether Undo taking the keys off a box closes it; the page's bounce; Apple's font drawing the lines inside the boxes; a
real finger's tap on Undo; the window's foot at 18+ rows on his real screen.

## 12. The reads (plan red team; code reads) and each finding's disposition
- **The plan's red team** (chat 268): Astra, Fable and a fresh Opus, each blind — every must-fix folded in as built: the
  plan's §"Build state — chat 273".
- **The walk's scenario design:** Fable and Astra, each blind, combined by the host (§5).
- **Code read, Astra** (an exported copy of commit 0dada7392, blind): no must-fix or should-fix finding; the swap /
  equal-lines convention his to decide (READING D3278, OPEN); tidiness — the records still gave the old 26px row (fixed),
  the in-place repaint and the first draw build the marks' attributes separately (filed, not fixed).
- **Code read, a fresh Opus** (the same copy, blind; report kept at `D:/rr/t273o-report.md` on his PC): three findings,
  each reproduced by the host with a test that failed first, fixed, and re-walked in the browser (the walk file's last
  section, 12 of 12 PASS on P and D):
  - **F1 (must-fix)** — two equal lines (Add row's ready-made words twice), the FIRST typed over, read as a line added
    and a line removed: a removed place nobody made, on the record for good, against reading 1 and the file's own rule.
    The walk had met it as a RECORD (W10, Astra S07). Fixed in the line matching: of the longest runs of unchanged lines,
    the one leaving the fewest lines added or removed (`trafficmarks.test.ts`, two cases; a sweep of all 14,641 pairs of
    lists up to four lines kept the shown list and the longest run every time).
  - **F2 (should-fix)** — a wave taken off by one amendment and brought back (an older version loaded, a saved plan
    switched in) wore its old lines as removed places above the same lines marked new. Fixed: a version without the
    wave carries nothing forward; the lines are all new where it appears (test M13, the button checked too).
  - **F3 (older, should-fix, made visible by this change)** — on his iPhone, closing the window (Done, ✕, a tap outside,
    a bar button, Escape) with a box still holding the keys never committed the line: no change recorded, no Undo step,
    nothing saved until another change, while the lines showed it waiting. Fixed: every way out lets the box go first,
    so its own save runs (test M14).
  - His to decide, already on the look list: a place at the list's end never filled; "No traffic booked." under kept
    places. Tidiness (filed, not fixed): the marks' attributes written in two places; the in-place layout rule's comment
    a block away from its code.

## 13. Gate counts
GitHub's run on the pull request — the full check while the repo is public (D1086): green on commit 0a9a76db0 (25 passed,
2 skipped; Vercel's own check red by design, the preview now from GitHub, D2906). The window's tests on his PC after every
fix: 226 in the twelve files that open the Traffic window, all passing; the build and the code check (no new finding)
pass. GitHub's run on the final commit: see the pull request.

---

# Round 2 — his D3279: a removed line becomes a dot in the gap (chat 281, 5 Dec 26)

Built by chat 277 (commit "Chat 277: his D3279 built"), checked here. His look page:
https://claude.ai/artifact/VmWyZSs6nunD37jskS59Sb (card G — the dot drawn on the real app; its pictures
`docs/mock/2026-12-04-traffic-look/dot/`, by `scripts/handpass/traffic-marks/tm-dot.mjs`). Round 1 above stands for
everything D3279 did not change (points 1, 3, 4, 5 of the rule); this round checks point 2.

## R2-1. The eight answers and the tier
1. Money — NO: nothing earned, paid or counted; the dot only draws what the marks already worked out.
2. The published record — **YES**: the dot's colour and fill now alone say which amendment removed an issued line and
   whether that removal is out or waiting; a wrong dot misreports the issued programme.
3. Saved data — NO: nothing new stored (D3279 point 5); the engine's working-out is unchanged but for comments.
4. A shared drawer — **YES**: the same dot in two lists (typing, read), on every face the window opens on.
5. A new gesture or mode — NO: no control added; ✕ and Add row unchanged.
6. A new surface — NO: a new look of an existing kind of row (counted under 4 and 2).
7. Roles — NO. 8. The warning list — NO.
**Tier: FULL** (question 2), as round 1.

## R2-2. The rulings that apply — each checked against the running build
| Ruling | What the screen must show | Result | Walk |
|---|---|---|---|
| D3279 (2) | a removed line takes no row; the list closes up on ✕; a dot in the removing amendment's colour in the gap, hollow while waiting, filled once out, newest or older alike; side by side in one gap, in order; above the first / below the last where it stood | FAIL → fixed (the waiting dot painted filled; fix c51ab1018, re-walked PASS); the rest PASS | X1, X3, X4, X5, X7, RW-X1, RW-X3 |
| D3279 look only | 6px across, at the words' start (22px typing, 15px read list), mid-gap; 10px apart; the read list's thin 10px row shared by a run; no box, no ✕ | PASS (within 2px of the drawing) | X4, X6, X12, RW-X12 |
| D3279 (3), D2970, D3014 | the same dot wherever the window opens; a look back marks its own version's removals newest; the board's look back the word only | PASS | X3, X13, X21 |
| D3279 (4) | no dot on a draft day, a saved plan, the Original | PASS | X17 |
| D3279 READING, OPEN | which line is marked where one comparison cannot tell — the swap, equal lines, and (new) ✕ then the line under the dot edited | RECORD — his card C (X10c, X11b, X13, X15) | X15, X11b |
| host's reading of "nothing fills a dot's place" | a line put back between its neighbours takes the dot's place (save at the foot) | RECORD — his card H (X2, X17 d5–d6; both code reads) | X2, X17 |
| D2974, D3139, D362 | the dot's colour is the amendment's colour; AL8 shares AL7's pink | PASS | X22, RW-X22 |
| D1424, D3271 | built to his chosen drawing (card G), any departure named | FAIL → fixed (the ring), then PASS; no other difference over 2px | X12, RW-X12 |
| D1557 | the plain-user round | PASS | X19 |
| D3071 | no screen-reader words added | PASS (none in the markup) | code reads |

## R2-3. The roll-call — every place a removed line's dot is drawn
| # | Place | SHOWS the dot | USABLE (typing, ✕, Add row around it) | PAINTED (computed) | Proved by |
|---|---|---|---|---|---|
| R1 | Edit Schedule, live working copy of a published day (admin, typing boxes) | has it | has it | has it (after the fix) | X1, X4, X7–X10, RW-X1 |
| R2 | Edit Schedule, a look back at an older amendment (read list) | has it — that version's newest | must not (read only, D3163) | has it | X3 |
| R3 | Edit Schedule, the Original | must not — none | must not | — | X3, X17 |
| R4 | Edit Schedule, a saved plan | must not (D3279 point 4) — none | must not | — | test M11 (no door on Edit Schedule) |
| R5 | The Scheduler Board, working (the same window) | has it | has it (✕ hits the right line) | has it | X13, RW-X1 |
| R6 | The Scheduler Board, a look back (the word, no window — D3014) | — (no window) | must not | — | X3 |
| R7 | View-only Sched, the issued face (member; admin) — read list | has it, no waiting ring (D3141) | must not | has it | X1, X3, X19 |
| R8 | View-only Sched, "Working draft — not issued" (admin) — read list, hollow dots | has it | must not (D1647) | has it (after the fix) | X1, X3, X6 |
| R9 | View-only Sched, a saved plan of a day not yet published | must not — none | must not | — | X17 |
| R10 | A day never published | must not — none | has it (typing as before) | — | X17 |
| R11 | The Traffic button's mark — agrees with the dots | has it, agrees | — | has it | X19 |
| R12 | The changes list and the pending list — agree | has it, agrees | — | — | X19 |

## R2-4. The five sizing lines (§7.0)
1. **Type of change:** E (the geometry of a kind of row: a 34px row becomes a 0-height place with a 6px dot, a 10px row
   in the read list) and D (the dot drawn in two lists, on every face the window opens), touching the published record
   (the dot's fill says out or waiting).
2. **What only a walk could find here:** what the browser actually paints (which style rule wins on the ring — both
   designers' rank 1; the unit test reads rule text only), what ✕ now moves on screen, the dot against the boxes, focus
   ring, head and foot, runs and gaps at each size, his chosen drawing beside the build, a 125% desktop. The engine's
   working-out is unchanged (57 window and engine tests green after main came in); the earlier walk's routes (round 1)
   still hold for points 1, 3, 4, 5.
3. **What the ledger says:** round 1 (D, B, G; FULL): one walker, about 1 h 45 min, about 300k tokens; 2 faults by the
   walk, 3 by the code reads; its W10 lesson — an open reading's RECORD hid a fault (skill log Observation 1193) — is in
   this brief.
4. **The walk chosen:** Fable's D1–D19 and Astra's D1–D24, each blind, merged into X1–X22
   (`docs/superpowers/briefs/2026-12-04-al-traffic-lines/dot-walk-brief.md`); two fresh Opus walkers (D2256, D16), each
   in its own world on its own port, X1–X11 and X12–X22; P 402 WebKit touch and D 1536 Chromium, X14 on a Chromium started
   at 125%; the frozen build `D:/rr/w281-9ae8891` (commit 9ae88912a). Carried by tests, not walked again: the engine's
   pairing (`trafficmarks.test.ts`), the marks on changed lines (`traffic-marks.test.tsx` M1–M14), the frozen faces
   (`frozen-traffic.test.tsx`).
5. **After the walk:** the ledger's row — below, at the close.

## R2-5. The orders walked, and what the walk found
Walker 1 (X1–X11) and walker 2 (X12–X22), reports `2026-12-05-traffic-dot-walk-1.md`, `-walk-2.md` beside this sheet;
pictures `docs/img/handpass/2026-12-05-traffic-dot/walk/` (about 1,000), the re-walk `…/rewalk/`. No console error, page
error or failed request in any run.
- **FAIL, one fault (both designers' rank 1, every waiting face, WebKit and Chromium, 100% and a real 125%):** a waiting
  dot painted FILLED, not a ring — the place rules' fill outweighed the ring's (deciding pictures, opened by the host:
  `X12-P-s2-after-x-close` beside `X12-P-s2-after-x-drawing`; `X11b-P-1a`/`1b` for card C). **Fixed red first**
  (c51ab1018; `traffic-gone-row-css.test.ts`, made strict after the code read, red against the old stylesheet).
  **Re-walked** on the rebuilt bundle (`D:/rr/w281-c51ab10`): X1 7/7 P and D; X3 14 and 18 pass, its one "fail" the
  walker's own script expecting the removed line still listed (the app right; the board and View-only agree); X4 10/10;
  X6 10/10; X12 5/5 P and D; X14 8/8 at 125%; X22 6/6 P and D, 4/4 at 125%.
- **For his look (RECORD — the reading's cases, both sides pictured):** card C — ✕ a line, then edit the line under its
  dot in the same amendment: the dot jumps one gap down (X11b, X13, both walkers; `img2/c3a`, `c3b` on his page); the swap
  and equal lines (X15, 13 cases, all following the stated rule). Card H — a removed line typed or loaded back between
  its neighbours takes the dot's place, at the foot it does not (X2, X17 d5–d6; both code reads). Card B (X8), card D
  (X5, X6, X11 all removed), card F (X20). Seen, no question: an emptied box and a removed line look alike once older
  (X16). AL8 shares AL7's pink at dot size, as ruled (D362).
- **Older, filed:** a quick second ✕ on a phone hits the line above, the centred window re-centring (X7; the same on a day
  never published) — [TRAFFIC-WIN-LEADS] L8. Chromium only, not a real gesture: Undo with the keys still in a box loses
  Redo (X9).

## R2-6. Cases carried by a test
`traffic-gone-row-css.test.ts` (6): the dot's shape and place; the fill only by `span[data-alc]` (strict).
`traffic-marks.test.tsx` M15 (two dots in one gap, typing and read list), M16 (the in-place re-lay moving a run of dots,
the boxes kept — the code read's F4). `trafficmarks.test.ts` (27) and `frozen-traffic.test.tsx`: green.

## R2-7. What was NOT walked, and why
X5's scrolling list (Add row unreachable past the screen — the older L7); X21's week change on a phone (no week chip
there); browser zoom keys (stood in by starting Chromium at 125% times the zoom). **Only his iPhone can show:** Apple's
drawing of a 1.5px ring at 3x; Apple's letters setting the 6px gap; a real finger's double tap on ✕.

## R2-8. The reads
- **Scenario design:** Fable (19, `briefs/…/dot-fable-scenarios.md`) and Astra (24, `dot-astra-scenarios.md`), each
  blind; both put the ring first, from the stylesheet alone.
- **Code read, a fresh Opus** (exported copy `C:/x281b`, this round's walk taken out, blind; `dot-opus-code-read.md`):
  0 must-fix; should-fix F2 (the ring test too loose — made strict, red against the old stylesheet), F3 (the old 34px
  wording in `ui-contracts.md` and four code notes — corrected, D201), F4 (the in-place run re-lay untested — M16, green);
  his to decide F1 = card H.
- **Code read, Astra** (the same copy and brief, blind; `dot-astra-code-read.md`): no must-fix or should-fix; his to
  decide = card H with the foot / top difference; a misleading engine note ("between two kept lines") corrected.
- **The pair D3278 → D3279** (a fresh Opus, `dot-pair-check.md`): three points added to D3279's row, then D3278 archived.
- The fixes were a stylesheet rule, a stricter test, a new test and notes — none rewrites logic, so no fix read.

## R2-9. Gates
On his PC after the last fix: the four Traffic test files 59/59 (M16 included), the type check clean (`tsc -b`),
`rulecheck` OK. GitHub's run on the pull request: green on 6af7e9f3a; the final commit's run — see the pull request.

Walk: docs/handpass/2026-12-04-traffic-marks.md (Round 2) · about 1,000 pictures · 12 surfaces · 22 scenario groups on P and D · MISSING: 1 fixed (the ring), 0 ruled, 1 older filed (L8)


# Round 3 — his answers to the look page's round 3 (chat 287, 5 Dec 26)

His "All as recommended" to cards I, J, H, C, B, D, F: D3283 (C — each changed line paired with the most alike old line),
D3335 (J — every line removed: the dots at the sentence's edge, "No traffic booked. Add a row."), D3334 (I — the dot
alone, its unreachable hover words taken off), D3284, D3285, D3332, D3333 (B, H, F, D — kept as built, each now named on
its test). Built in the commit "Chat 287: his round 3 answers recorded and built", fixed after the reads in the next.

## R3-1. The tier
The same eight answers as Round 2; question 2 (the published record) YES — the pairing decides where an issued line's
dot sits. **Tier: FULL**, run as the order's "fix → re-walk what the fixes touched" for a job already FULL-checked
(Round 2): the changed cases re-walked, both code readers on the change.

## R3-2. The rulings, each checked against the running build
- D3283 — X11b (the card C case) on P and D: PASS (in Round 2 the ring jumped). X15 (the swap and equal lines) reads as
  before on P and D. The twin case (two identical lines under the removed one) still drops the ring: put to him as
  card K (below).
- D3335 — `tm-r3-j.mjs` on P and D: the first ring starts exactly where the sentence starts (38px of 38px on P, 524 of
  524 on D), the next 10px on each; with one line left, or Add row's new empty line, the dots go back to the words'
  start; the words "No traffic booked. Add a row." PASS.
- D3333 — View-only once out: "No traffic booked." under the filled dots, P and D: PASS.
- D3334 — no dot carries hover words, waiting or out, either list: PASS.
- D3284, D3285, D3332 — as built; the window and engine tests name them.

## R3-3. The orders walked
X11b (P, D) · X13, the Scheduler Board, both layouts and every way out (P, D) · X15, the swap and equal lines (P, D) ·
J: one line left → every line removed → Add row → removed again → AL1 out on Edit Schedule → View-only (P, D). All
PASS; no page errors. Pictures `docs/img/handpass/2026-12-05-traffic-dot/r3/` (the host opened X11b-P-1b,
J-P-2 and J-P-5).

## R3-4. Cases carried by a test
The engine: the five D3283 cases, two cases with an earlier dot (Astra), a likeness worked out only where two pairings
exist (Astra and the fresh Opus F1), and a break test over 3000 made-up amendments that now fails unless its histories
are varied and the likeness pairing is taken. The window: M17 (D3333, D3334, D3335). The stylesheet: the D3335 rule.

## R3-5. What was NOT walked, and why
- The scenarios of this round were not designed afresh by Astra and a fresh Fable: X11b, X13 and X15 are Round 2's
  combined list; J's walk was written by the host from D3335 and both readers' hunts (they checked the all-removed rules
  against an emptied box, a half-typed line and Add row's new line). **Owed: a scenario design for J's walk — on the
  reads-owed list, his to call or drop.**
- A real 125% desktop for J: not walked (Round 2's X14 measured the dot at 125%; J moves its place only).

## R3-6. The reads (blind, exported copy C:/x287 of the build commit; brief `briefs/2026-12-04-al-traffic-lines/dot-r3-code-read-brief.md`)
- **Astra** — no must-fix. Should-fix 1: the likeness was worked out on every stretch, even where only one pairing
  exists, and each pair's likeness two or three times — **fixed red first** (a stretch of as many new lines as old works
  out none; an unequal one each pair once). Should-fix 2: the break test's numbers came from a multiplication past what
  a number holds exactly, so 2978 of its 3000 steps were an empty list and the likeness pairing was never taken —
  **fixed** (32-bit steps; the test now asserts its own variety and that the likeness pairing is taken), and its two
  earlier-dot cases added.
- **The fresh Opus** — no must-fix. F1 = Astra's 1, fixed. F2, his to decide: with an identical twin under the removed
  line, card C's jump survives (the run of unchanged lines keeps the first twin, so the removed and the changed line
  fall in different stretches) — reproduced by the host in a unit probe; **put to him as card K** of the look page,
  round 4, recommended A (keep the dot where the line went), pictures `docs/mock/2026-12-04-traffic-look/img4/` by
  `scripts/handpass/traffic-marks/tm-look4.mjs`. Tidiness: the code note's "each new line with the most alike old line"
  reworded (the whole stretch's pairing is the most alike); one helper for both layouts, a stronger break-test check and
  M17's order — filed, not fixed.

## R3-7. Gates
On his PC: the five Traffic test files 77/77 before the read fixes, 81/81 after them; `tsc -b` clean; the document check OK (over by 16, deferred — D29). GitHub's run: on the pull request, the last push.

Walk: docs/handpass/2026-12-04-traffic-marks.md (Round 3) · 80 pictures · 4 surfaces (Edit Schedule, the board, View-only issued and working) · 4 scenario groups on P and D · MISSING: 0 fixed, 1 put to him (card K)


## Round 4 — his D3336 (card K), built (chat 287, 5 Dec 26)

His "All as recommended" to card K: an identical twin under the removed line keeps the dot where its line went (A).
Built red first in `src/engine/trafficmarks.ts`: where two lineups of the old and new lists keep as many lines (the
first TANKER kept, or the second), the one whose edited lines are the more alike wins; a tie (no edited line differs —
a swap, one of two equal lines removed) keeps the old order. The likeness is worked out only where the walk meets two
such moves, each pair once a step (shared with the stretch's pairing).

### R4-1. Tier and roll-call
WALK — an engine change of what one window draws, nothing saved. Roll-call as Round 3 (the window on Edit Schedule,
the board, View-only issued and working): the change is inside the lineup the window reads, so every face draws it;
the twin case walked on Edit Schedule while waiting, and once AL1 is out on Edit Schedule and View-only Sched.

### R4-2. Tests (red first)
The engine: the two card K cases (red before the change), the second TANKER re-timed, one of two equal lines removed
alone (as built), a list with one best lineup working out no likeness; the 3000-amendment break test now also fails
unless the likeness changes which lines are kept in its steps; after the reads, a twin removed above 4000 unchanged lines and the fresh Opus F1's two shapes. The five Traffic test files 88/88, `tsc -b` clean (the window file timed out once at 20 s while another chat's full unit run loaded the PC; alone on a quiet PC its slowest test takes 7 s).

### R4-3. The walk (`scripts/handpass/traffic-marks/tm-r4-k.mjs`, pictures `docs/img/handpass/2026-12-05-traffic-dot/r4/`, P and D)
| Step | P | D |
|---|---|---|
| HELO removed, first TANKER re-timed, waiting: the dot above the re-timed TANKER | PASS | PASS |
| AL1 out, Edit Schedule: the dot still there | PASS | PASS |
| AL1 out, View-only Sched: the dot still there | PASS | PASS |
| HELO removed, second TANKER re-timed: the dot above both | PASS | PASS |
| One of two identical lines removed, nothing else: the dot after the line left, as built | PASS | PASS |
| After the reads' fixes (re-walk of all six): an unfilled row typed in, the FIGHTER under it removed, a re-timed FIGHTER added at the foot — the dot where the FIGHTER was (the fresh Opus F1) | PASS | PASS |
No page errors, the whole walk run again after the reads' fixes. The host opened K-P-1, K-D-3 and K-P-6 (the ring between the TRAINER and the unfilled row): the ring between the FIGHTER and the re-timed TANKER, the line in AL1's colour.

### R4-4. The reads (blind, exported copy C:/x287k of the build commit; brief `briefs/2026-12-04-al-traffic-lines/dot-r4-code-read-brief.md`; reports `dot-r4-astra-code-read.md`, `dot-r4-opus-code-read.md` there)
- **Astra** — no must-fix; the lineup checked against every possible lineup for 116,281 pairs of lists, no mismatch.
  Should-fix: a tie's worth was worked out by the code calling itself once a line, so one twin removed above about 2000
  unchanged lines ran out of the call stack and the window would draw nothing — **reproduced red** (4000 lines), **fixed**
  (a list of cells still to do). Tidiness: one helper for a move's worth (taken), "costs nothing extra" reworded (taken).
- **The fresh Opus** — no must-fix; the lineup proven by brute force (20,000 pairs, every lineup listed). **F1, fixed as a
  fault against D3279 and D3336's promise** (a dot stays where its line went; the build before D3336 got it right): a line
  added at the foot that looks like the removed one pulled the dot to the foot — an unfilled row typed in, the FIGHTER
  under it removed, a re-timed FIGHTER added; about 10 in 200,000 made-up steps. **Reproduced red**, fixed: of tied
  lineups with an edited line still to come, the one reading the fewest lines as added above an old line wins first (Add
  row only appends — the plan's reading 2), then the more alike; a tie with no edited line keeps the order as built. A
  technical choice, told to him. **F2, fixed:** the break test's counter counted moves that changed nothing; it now counts
  the steps where the likeness changes which lines are kept, and needs more than 10.
- Not taken (filed as tidiness): `like` and `alike` named alike; the walk weighing likeness inside one stretch.
- F1's fix is the fresh Opus's own fix steps, which it had run against its 400,000-step simulation (newly wrong 10 → 0)
  and the app's tests; the stack fix is Astra's steps: no third read (the agent's call, told to him); tests red first.

Walk: docs/handpass/2026-12-04-traffic-marks.md (Round 4) · 12 pictures · 2 surfaces (Edit Schedule, View-only issued) · 6 steps on P and D · MISSING: 0 (two read findings fixed red first, re-walked)

### R4-5. His look on the GitHub Pages preview (5 Dec 26) and the merge
- He asked for a test link: the build at 04e24562c put on the shared preview (`gh-pages`, replacing 895's, merged), checked by `scripts/handpass/tf-pages-check.mjs` — PASS at desktop and phone size.
- "When I remove a line in traffic I don't see a dot": a day never published — no marks by D3279. Reproduced on the link by real presses at his iPhone's size and a desktop's: Monday unpublished, a line removed, no ring; Monday published, a line removed, the ring in its gap. Not a fault.
- "Even if I delete the top line, the dot is always at the bottom?" (his picture: identical blank Add row lines): reproduced on the link — three lines with different words, the top removed, the ring at the top; three identical blank rows, the top removed, the ring after them, as D3336 keeps (which box was pressed is not saved, D3279 point 5). Not a fault; told him the "save which box" option (passed on at card C) stays open to him.
- The two probes were throwaway (kept in chat 287's scratchpad, not in the project); the host opened all four pictures.
- His "merge live": merged under the merge lock, level with `main`, its last run green; Vercel's live build refused at its daily limit (D2906: not retried).
