# [LOOK-CLOSE-377-LEADS] — the evidence sheet (chat 382, 13 Dec 26)

Chat 377's four leads, checked on his "Ok checked" (13 Dec 26). (a) the look banner's keyboard landings under the
week's foot scroll bar — REPRODUCED, fixed (Astra builds, the Model B trial, his D3941/D3991); (b) tidiness — left for
the area's next batch; (c) ✓ Done with the OIL list up, then Later by the keys — put to him as question C1
(https://claude.ai/artifact/FroGt9xKnc2HEbhV5wxrs1); (d) the bell's list and a keyboard load — NOT REPRODUCED.
Branch `claude/look-close-leads-382`. Work order `D:/raptor-work/382/order.md` (its full form with the rules pages,
`full.md`, beside it).

## What was reproduced, before any fix

- **(a)** On `main` bd8586e12, a frozen build, at 1536×864 and 1000×600 nothing is covered: the page cannot scroll the
  banner down to the foot. At 1000×450 Keep editing (after Load armed by Enter) rested with its foot 5px under the
  week's foot scroll bar, its ring 9px; at 874×402 (a phone on its side, over 820 wide so the bar shows) 10px of the
  button; Load the same after Keep editing. Pictures `D:/raptor-work/382/walks/a/` (1000x450-armed: the confirm pair
  cut by the bar). The walk's baseline on `main` (below) also found the day's plans selector under the bar after
  "← Back to live copy" by the keys at 1000×330, and in a real window started at 125%.
- **(d)** The OIL list opened from the bell's holiday line, then a keyboard load on Friday, then Later or Escape by the
  keys: the keys land on Friday's plans selector each time. The list's opener is the bell's line, gone once the bell
  list closes, so the window gives the keys to nobody, and the load's own return wins. Escape on the list straight
  after opening it from the bell drops the keys to the page — filed as a lead of its own (the item), the same shape as (c).
- **(c)** Pictures `D:/raptor-work/382/walks/c-*.png`, cropped for the question page.

## The eight answers and the tier

1. Money / OIL — NO: only where the keys rest after a press. 2. The published record — NO. 3. Saved data — NO.
4. A shared drawer — **YES**: `interactions.ts showPlanControl` places every keyboard landing of the look banner and the
   day's plans selector, on the week and the board. 5. A new gesture or mode — NO. 6. A new surface — NO. 7. Roles —
   NO. 8. The warning list — NO.

**Tier: WALK.** Scenarios designed blind by a fresh Fable and a fresh Opus (Astra builds, so it does not design), the
host combining them (`D:/raptor-work/382/scenarios-{fable,opus}.md`); the roll-call (a shared drawer); a host-walked
script, real keys; the whole `e2e/lookbanner.spec.ts` run; a fresh, blind Opus read of Astra's build.

## The roll-call

| Where the landing is drawn | SHOW | USABLE (the keys rest there, in sight) | PAINTED there |
|---|---|---|---|
| Week: Keep editing after Load armed by the keys | YES — W1, W12, W16, W17 | (walk below) | the foot scroll bar under it; the "Not saved" band above (W12) |
| Week: Load after Keep editing by the keys | YES — W1, W12, W17 | (walk below) | the foot scroll bar |
| Week: the day's plans selector after a close / switch / refusal / the OIL list | YES — W3 | (walk below); Switch, the refusals and the OIL list: the same landing code, carried by `e2e/lookbanner.spec.ts` [LOOK-CLOSE-OTHER-KEYS] | the foot scroll bar |
| Week, crew folded: the landings under the CREW tab and the arrows | YES — W8, W9 | (walk below) | the CREW tab, the ‹ › arrows, the foot bar |
| Week, the bar's width boundary (821 / 820) and a week that fits (2560) | YES — W6, W7 | (walk below) | the bar there or not |
| Board: Keep editing, Load | YES — W13 | NO-change-because the board's branch measures its own scroll box, untouched by the fix | the board's bar |
| Phone upright (no foot bar) | YES — W14 | NO-change-because the bar is hidden at 820 and below; the fix reads a bar of height 0 as none | — |

## The five sizing lines (§7.0)

1. **Type of change:** C — where the keyboard lands after a press, one shared helper, one measurement (the foot).
2. **What only a walk could find:** the bar's real place at real sizes (it shows only past 820 wide and when the week
   spills), the squeeze between the top bar or "Not saved" band and the foot bar, the CREW tab and arrows at a short
   window, a real window at 125%, and the board left as it was.
3. **What the ledger says:** the two walks of this type ([LOOK-CLOSE-KEYS], [LOOK-CLOSE-OTHER-KEYS], 12–13 Dec 26):
   host-walked, one script, real keys; most of their faults came from the reads and the round before's change.
4. **The walk chosen:** the host walks one script (`D:/raptor-work/382/walks/walk.mjs`), real keys, first on `main`
   (the baseline: what must fail), then on the fix's frozen build; sizes 1000×450, 874×402, 1000×330, 821 and 820 wide,
   2560×450, 1536×864, 402×874 and real windows started at 125%; the browser's scroll bars shown (lesson 6).
5. **After the walk:** its row in `docs/walk-ledger.md`.

## The scenarios walked

(filled in after the walk)

## The cases carried by a test

`e2e/lookbanner.spec.ts`, the block `[LOOK-CLOSE-377-LEADS] (a)` (commit 5d167d47f; both failed on `main`).

## The pictures

(filled in after the walk)

## Errors seen

(filled in after the walk)
