# `[PLAN-BANNER-IN-USE]` — every look banner set as one sentence (his D3175) — WALK, 4 Dec 26

Chat 249 (Opus 5.5), branch `claude/plan-banner-241`, pull request 886. Built red first by chat 244 (10c6ac03a); the
host's route proof found two faults before the walk, fixed red first here (below). Pictures:
`docs/img/handpass/2026-12-04-banner-row/`.

## The eight answers and the tier

1 money NO — words and layout of a notice; no OIL, no count · 2 published record NO — a look at an issued version is
read only, its Load button unchanged in what it does · 3 saved data NO · **4 shared drawer YES** — `pvBannerText` draws
the banner on the edit week, View-only Sched and the board · 5 new gesture or mode NO · 6 new surface NO · 7 roles NO —
the same words for every role · 8 warning list NO. **Tier WALK** (told to him by chat 244).

## Roll-call — every place the app draws the look banner

| Place | SHOW (words as one sentence, eye with them) | USABLE (its buttons) | PAINTED beside it |
|---|---|---|---|
| Edit Schedule, issued version looked back at (ORIG, AL1, AL2…) | | | |
| Edit Schedule, same, armed ("Discard N edits & load — confirm", "Keep editing") | | | |
| Edit Schedule, a saved plan looked at (reachable only by the test bridge — both designers) | | | |
| View-only Sched, a saved plan looked at (member, admin) | | | |
| View-only Sched, the published day's "Working draft" face | | | |
| View-only Sched, an issued version looked back at (both designers: no control reaches it — to confirm on screen) | | | |
| The Scheduler Board, issued version looked at, plain and armed | | | |
| The Scheduler Board, a saved plan looked at (test bridge only) | | | |
| The protected-week note (same bar, not through the shared drawer — must be unchanged) | | | |
| The board's floating windows, placed by measuring the board's banner | | | |

## Sizing (the walk ledger, D607)

1. **Type:** E (layout and look) through D (one drawer, three surfaces draw it).
2. **What only a walk can find:** how the words wrap against the buttons at each real width — the tests run without a
   page and cannot measure a line; each surface's own width (the board's side column is the narrowest); WebKit's line
   breaking at the no-break space and the dash; the armed buttons' row; keyboard reach; the floating windows that
   measure the banner.
3. **The ledger:** type D walks found a fault every time (10 of 10), type E 4 of 10. This one found two before it began
   (below).
4. **The walk chosen:** two Opus walkers in their own worlds on one frozen build served at 4197 — **W1** View-only Sched
   (Astra 1–5, 13, 14; Fable 1–6, 12, 13, 18, 19, 20) and the bridge-only saved-plan banners (Astra 6; Fable 16, 17);
   **W2** Edit Schedule and the board (Astra 7–12, 15, 16; Fable 7–11, 14, 15, 19) and the plain-user round (both
   lists' glances). Sizes: P402 WebKit, P375 WebKit, D1536 at 1.25 scale, a narrow desktop (about 1050) for the board's
   column, 2560 zoomed out once (lesson 11). Nothing carried by a test: the structure test (`html.test.ts`
   `bannerSentences`, `board.test.tsx`) proves the markup only, never a line's wrap.
5. **Its row:** added to `docs/walk-ledger.md` after the walk.

**Lessons checked (§7.11):** 1 (each surface × plain / armed / long name), 3, 11, 15 (the bar over a scrolling day),
17, 22, 23b, 27 (Back and Load measured before and after arming), 28, 30, 32 (D3174's open reading: a renamed plan
pictured both ways for him), 33 (each banner read as its reader: member, admin). Not applying: 2, 4–8, 10, 12–14,
16, 18–21, 24–26, 29, 31 — no drag, gesture, window, keyboard rise, print or date in this change.

## The host's route proof — and two faults it found (fixed red first)

`scripts/handpass/br-route.mjs` (sizes D and P): Edit Schedule's AL1 look (plain, armed), the board's AL1 look,
View-only's saved plan and its "Working draft" face — every route passed.

- **F1 — the eye apart from its words, the words squeezed.** Before: on the board the eye stood alone beside "← Back
  to live copy", its words a row below (`route/board-al1-D.png`); on the desktop week the words ran three rows between
  the two buttons (`route/week-al1-D.png`); on a phone the words sat in a narrow column beside Back
  (`route/week-al1-armed-P.png`). His D3175: "its buttons a row of their own on a narrow phone". Cause: the eye was a
  piece of the bar of its own, the words' piece flexed from 14em. Fix: the eye and the words one piece, sized by the
  words on one line, so the buttons take their own row instead (`route2/`).
- **F2 — "read-only" split at its hyphen on a phone** (`route/week-al1-armed-P.png`: "read-" / "only."). Fix: "—
  read-only." one unbreakable piece.
- Red first: `html.test.ts` (`bannerSentences`) failed on the old code (2 tests), `board.test.tsx` updated; 261 green
  in the five banner files, type check clean.

## Scenarios — the two designers' lists combined

Astra's: `docs/superpowers/briefs/2026-12-04-banner-row-scenarios-astra.md`; Fable's: `…-fable.md`. Both found the
saved-plan banner on Edit Schedule and the board reachable only by the test bridge, and no control on View-only Sched
reaching an older issued version — walked as reachability checks, the bridge said so on each picture.

## Orders walked

## Pictures

## Break tests

## Errors seen

## Not walked, and why

## Gates

## Findings and dispositions

Walk: (to fill)
