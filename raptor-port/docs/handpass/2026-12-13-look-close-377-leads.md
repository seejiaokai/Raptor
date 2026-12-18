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

Script `D:/raptor-work/382/walks/walk.mjs`, real keys (a control placed under the bar by scrolling the page, focused
only with `preventScroll`, as the keys leave it), the browser's scroll bars shown. "Good" = the control holding the keys
whole, its 4px ring too, clear of the foot bar, the top bar, the CREW tab and the arrows, its centre on top, ringed —
at once and 1 s later. Walk 1 on `main` bd8586e12 (frozen, `walks/w0-main`, `w0b-main`) — the baseline; walk 2 on the
build f016f01ce (frozen `D:/raptor-work/382/dist2`, `walks/w2`), 13 Dec 26.

| # | Scenario | `main` | Build |
|---|---|---|---|
| W1 | 1000×450 and 874×402: Load under the bar, Enter (or Space) six times — arm, Keep editing, arm… | FAIL ×2: under the bar | PASS ×2: each landing clear; no creep |
| W3 | 1000×330: the day head under the bar, "← Back to live copy" by the keys → the plans selector | FAIL: under the bar | PASS |
| W5 | 1536×864: Enter, Enter with the banner clear — nothing moves | PASS | PASS: scroll unchanged |
| W6 | 821×450 (bar shown) and 820×450 (none) | PASS ×2 | PASS ×2 |
| W7 | 2560×450, crew folded (the bar still on: the week spills) | PASS | PASS |
| W8 | 1000×450, crew folded: Thursday's Load under the CREW tab and the bar at once — Enter, Enter | FAIL | PASS: clear of both |
| W9 | Armed at 1000×700, then the window made 450 tall (and the crew folded too); Keep editing by the keys | FAIL ×2 | PASS ×2 |
| W10 | 1000×450: Load under the top bar, armed by the keys | PASS | PASS |
| W12 | 874×402 with "Not saved" up (`?savefail`): squeezed between the band and the bar — Enter, Enter | FAIL | PASS |
| W13 | The board at 1000×450 and 874×402: Enter, Enter (the board's branch); then ✓ Done and the week's landing | board PASS, week FAIL | PASS ×2 |
| W14 | Phone upright 402×874: no bar; Load armed by the keys | PASS | PASS |
| W15 | 1000×450: Load and Keep editing by the MOUSE — the page not moved | PASS | PASS |
| W16 | 1000×450: Enter held on Load (key repeat) — arms once, lands clear, never loads | FAIL (under the bar) | PASS |
| W17 | Real windows started at 125% (no emulated size), 450, 451 and 437 tall | FAIL ×3 (`w0b-main`) | PASS ×3 |
| C1 | His D3999: a keyboard load on the board, ✓ Done with the OIL list up, Later by the keys | (the page) | the cyan ring on Friday's "Live working copy ▾" on the week (picture 27) |

Not walked, with reason: the page at its very foot before a press (a control off screen cannot be pressed by the keys
without Tab bringing it into view first — the scenario was a script artefact); Switch and the refusals at a short window
(the same landing code as W3, carried at full size by `e2e/lookbanner.spec.ts`); the OIL list's closes at a short window
(the same landing as W3, carried by the e2e file). For his iPhone look: a phone on its side, where Safari's own toolbar
at the foot can sit over a landing — the test browser cannot show it.

## The cases carried by a test

`e2e/lookbanner.spec.ts`: the block `[LOOK-CLOSE-377-LEADS] (a)` (commit 5d167d47f; both failed on `main`) and the
block "his D3999" (Later and Escape failed before build 2; a mouse Later passes both ways). The whole file: 107 passed
on his PC on the build.

## The pictures

`D:/raptor-work/382/walks/w2/` (27, each deciding one opened by the host): 01 and 03 — Keep editing clear of the bar at
1000×450 and 874×402; 05 — the plans selector clear at 1000×330; 15 — squeezed under "Not saved"; 27 — D3999's landing.
Kept in the project: `docs/handpass/kept/2026-12-13-look-close-377-leads/`. Before the fix: `D:/raptor-work/382/walks/a/`.

## Errors seen

None — no page error, console error or failed request in any scenario of walk 2. **Met on the way (RECORD, not this
change's):** in 01, 03 and 15 the passing note "Monday published and approved" (raised by the walk's own set-up) sits
over part of the confirm pair for its few seconds — the note's place over controls is [W345-OLDER-FINDS] (2).

## The read

A fresh, blind Opus read both builds after the walk (brief `D:/raptor-work/382/read-brief.md`, report
`D:/raptor-work/382/read-opus.md`): **no finding** in either change — every state of the bar (hidden by width with its
class still on, the week fitting, the board, zoom, the bands at the top) and every way out of the board (each other one
changes the navigation counter, so the carried return is dropped) checked. Put to him: **Q1** — a keyboard switch of
plans opens the same list and is not carried across ✓ Done (D3999 names a load). Filed in the item: **L1** — other
week landings and the browser's own focus scroll ignore the foot bar; **L2** — the board reopened before the list closes.
Its tidiness note, filed: the new foot line could read per branch; the bar's selector now lives in two files.

## D4004 — the keyboard switch (chat 387, 13 Dec 26)

His "Q1 yes" (D4004) restates D3999 with a keyboard switch of plans added. **Tier:** the closing round of this sheet's
WALK check — the read's question, ruled, then fixed and re-walked (the order's §5, "a fix is new code"): no OIL,
published record, saved data, permission or warning touched, no new control or surface.
- **Red first:** three tests "D4004 (switch)" — the plans list's row, the banner's "Switch to this plan", Manage plans'
  Select, each by the keys, then ✓ Done, then Later by the keys — failed on the build before the fix, the keys on the
  page (commit 287621ca7; the D3999 block's titles renamed "D4004 (load)").
- **Built:** Astra, the Model B trial (fd6318b62): `board.ts closeScheduler` no longer carries only a load's return;
  the load/switch tag, then unread, removed. Its own checks: vitest planselector, draftsui, board 192 passed; build passed.
- **Tests:** `e2e/lookbanner.spec.ts` whole through the checks lock — 110 passed.
- **Re-walk of C1 for a switch** (a throwaway copy of the spec with a picture step, never committed; 1440×900, real keys):
  load, plans list's row, banner, Manage plans — each lands on Friday's "Plan B" button on the week with the cyan ring,
  the page not moved, picture right after Later and settled; a mouse Later after a switch moves nothing; 0 page errors.
  Pictures `D:/raptor-work/387/walks/2026-12-13-d4004/` (20 pictures, 5 result files); the three deciding ones kept in
  `raptor-port/docs/handpass/kept/2026-12-13-d4004/`.
- **The read:** a narrow, fresh, blind Opus read of the fix (brief `D:/raptor-work/387/read-brief.md`, report
  `D:/raptor-work/387/read-opus.md`): **no finding** — no reader of the old tag left; a week's switch, a day step, a
  page change and a list closed before ✓ Done each drop the return; the D865 switch tests unaffected. Its lead, filed as
  L3 in the item: a board opened by the keys (no test covers it; the same as a load). Its tidiness note, filed: the
  ✓ Done comment no longer says the return must be "still current" (the check lives in `takeOilPlan`); the
  "made on the board" check cannot fail today, a cheap guard.
- **Rulings:** none new (D4004 was recorded by chat 382).
