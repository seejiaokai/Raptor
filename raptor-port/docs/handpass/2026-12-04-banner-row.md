# `[PLAN-BANNER-IN-USE]` — every look banner set as one sentence (his D3272) — WALK, 4 Dec 26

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
| Edit Schedule, issued version looked back at (ORIG, AL1, AL2…) | YES — W2 S1, all four sizes; one row on both desktops | YES — Back, Load (W2 S2, S4, S5) | the "Changed in" key above, colours matching (W2 S1) |
| Edit Schedule, same, armed ("Discard N edits & load — confirm", "Keep editing") | YES — W2 S2, S7 (1536 → 700) | YES — confirm loads, Keep editing keeps the look; keyboard reaches all three, but the keys' place is lost after arming (older, [BANNER-OLD-FINDS] L1) | Back and the bar's height do not move on arming (W2 S2) |
| Edit Schedule, a saved plan looked at (reachable only by the test bridge — both designers) | YES — W1 S9 by the bridge, said so | YES — Switch and Back (W1 S9) | the parked AIRCREW tab covers its right end on a phone, as it covers every row of the day (older, [BANNER-OLD-FINDS] L4) |
| View-only Sched, a saved plan looked at (member, admin) | YES — W1 S1–S4, S8; one row at 1536, 402, 2560; two at 375, broken between the sentences | NO — no buttons, because it is a look only | the day's traffic is the plan's (W1 S1) |
| View-only Sched, the published day's "Working draft" face | YES — W1 S5, member and admin; no eye, by design | NO — no buttons, because it is a look only | dashed amber edge kept |
| View-only Sched, an issued version looked back at (both designers: no control reaches it — to confirm on screen) | NO — no control reaches it, because the day's AL chips open nothing there (W1 S6, recorded); a look on Edit Schedule does not follow (W1 S6b) | NO — not reachable | — |
| The Scheduler Board, issued version looked at, plain and armed | YES — W2 S1, S3, S7, the side panel at its narrowest and widest; the armed pair split in the narrow column (fixed, below) | YES — W2 S3 confirm loads, View-only still AL2 | the banner scrolls away inside Live Checks on a desktop (older, [BANNER-OLD-FINDS] L2) |
| The Scheduler Board, a saved plan looked at (test bridge only) | YES — W1 S9b, long names, 375 / 1050 / 1536 | YES — W1 S9b | — |
| The protected-week note (same bar, not through the shared drawer — must be unchanged) | NOT WALKED — no way to make a protected week through the app's controls; its markup is untouched (`quarantineNote`, no `.dprev-say`), and the new rules style only the new classes | — | — |
| The board's floating windows, placed by measuring the board's banner | YES — W2 S8: open below the banner, move down 31px as it grows and back | YES | — |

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
  (`route/week-al1-armed-P.png`). His D3272: "its buttons a row of their own on a narrow phone". Cause: the eye was a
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

Walked on a8ce4eb4e's build (served at 4197) by two Opus walkers, each in its own browser world; their reports:
`2026-12-04-banner-row-W1.md` (View-only, the bridge-only saved-plan banners; 432 pictures in `W1/`) and
`2026-12-04-banner-row-W2.md` (Edit Schedule and the board; pictures in `W2/`). Sizes: P402 and P375 WebKit, D1536 at
1.25, a 1050 desktop, D2560, and 1024×576 / 768×432 at 1.25 standing in for 150% and 200% zoom (said so).

- Version → version (ORIG → AL1 → AL2) on the week and the board: only the name and colour change (W2 S1).
- Look → Load (nothing to discard) → closed (W2 S4); look → Load → armed → Keep editing → Back (W2 S2); armed →
  confirm → working copy holds the version, View-only still the issued one (W2 S2, S3); armed → change version → not
  armed, nothing discarded (W2 S5).
- View-only: Plan A → Plan B (banner gone) → Plan A (back), member and admin (W1 S1); Working draft → as issued (W1
  S5); a look on Edit Schedule → View-only: does not follow (W1 S6b); a look whose plan becomes the working one in
  another tab → reload: the look clears itself, no strip left (W1 S7).
- Width: desktop stepped 1536 → 700 with a look up and armed, week and board (W2 S7, W1 S2): no width puts a button on
  the words or squeezes them to a thin column.

**The host's checks of the deciding pictures:** route2 (all four routes, both sizes), W2's
`N1050/N1050-027-s3-board-armed-panel-narrowest.png` and `P375/P375-008-s2-armed.png` (the split armed pair), W1's
`cover-P402/cover-P402-look-settled.png` (the AIRCREW tab) — opened, each agreeing with its walker's verdict.

**D3174's open reading, both cases pictured for him:** a renamed plan reads by its name alone ("Viewing Wet weather
backup — read-only.", `W1/` S2), and the other reading would keep "Viewing plan" — not built, so drawn only by its
words.

## Pictures

`docs/img/handpass/2026-12-04-banner-row/`: `route/` (before the host's fixes), `route2/` (after), `W1/`, `W2/`,
`rewalk/` (after the armed-pair fix).

## Break tests

`html.test.ts` `bannerSentences` — failed on 10c6ac03a's code (the eye a loose piece, "read-only" breakable), passes
after a8ce4eb4e; its armed-pair check failed on a8ce4eb4e's code, passes after dc8869e5d. `board.test.tsx`'s saved-plan
banner checks the eye stands with its words. These prove the markup only — never a line's wrap, which only the walk
measured.

## Errors seen

None — no console error, page error or failed request in any cited run (W1, W2).

## Not walked, and why

- The protected-week note — no way to make one through the app's controls; its markup and classes untouched.
- View-only's look at an older issued version — no control reaches it (W1 S6, recorded, not a fault of this change:
  his D3124 asks for one, `[SEL-JUMP]`'s branch).
- The phones' own drop-down keyboard (W1); the 1050 desktop's board panel at its widest one-row layout — the grip
  stops at 420px there (W2; seen at 1536).
- Real 150% / 200% browser zoom — stood in for by smaller windows at 1.25.

## The code reads

Astra (`gpt-6-astra`, high, read only) and a fresh, blind Opus reader, each on its own exported copy of dc8869e5d with
this sheet, the walkers' reports, the scenario briefs and the branch's handoff block taken out (`docs/codex-guide.md`'s
recipe), the same brief (the order §4's finder wording and the demo-data exclusion), each blind to the other and to the
walk. Neither ran the app; the Opus reader measured the banner's CSS in a static page. Their findings: F4–F7 below.
Explicit negatives from both: names escaped everywhere, "the" / "your" right on each face, no "Viewing plan" left,
the armed pair's buttons still found by their presses, the protected-week note untouched, nothing saved, published
or permitted differently. Tidiness (filed, not fixed): the banner is still written twice (`html.ts`,
`SchedBoard.tsx`); the old `.dprev-cancel` margin is now overridden; three comments were untrue and are corrected.

## Gates

On his PC: the six banner test files 306 green, `npx tsc -b` clean (dc8869e5d). GitHub's run: (to fill on the last
pushed commit).

## Findings and dispositions

| # | Found by | What | Provenance | Disposition |
|---|---|---|---|---|
| F1 | host's route proof | the eye alone beside Back, words a row below (board); words squeezed to three rows between two buttons (desktop week); words a thin column beside Back (phone) | new in 10c6ac03a (D3272's build) | fixed red first, a8ce4eb4e |
| F2 | host's route proof | "read-only" split at its hyphen on a phone | made reachable by 10c6ac03a (the words now flow) | fixed red first, a8ce4eb4e |
| F3 | W2 | armed, in the board's narrow column and at 375, "Discard … — confirm" at the right and "Keep editing" alone at the left of the next row | made more frequent by a8ce4eb4e (buttons now take their own row) | fixed red first, dc8869e5d; re-walked (`rewalk/`) |
| L1 | W2 | Enter on Load arms it but the keys' place is lost; Tab then lands on Back | older (the banner was redrawn the same way before) | filed, [BANNER-OLD-FINDS] |
| L2 | W2 | on the desktop board the banner scrolls away inside Live Checks | older | filed, his to rule |
| L3 | W2 | the banner's buttons wear the browser's white focus ring | older | filed, his to rule (D1771) |
| L4 | W1 | the parked AIRCREW tab covers the right end of the day on a phone, the banner's button with every row | older | filed, his to rule |
| L5 | W1 | the plans rename window's Done sometimes needs a second press (2 of 12 desktop, 4 of 12 at 402) | older | filed |
| L6 | W1 | View-only's day drop-down loses the keys after a pick, and wears the browser's ring | older | filed |
| L7 | W1 | the rename box draws in a serif font in WebKit — to check on his iPhone | older | filed, his look |
| L8 | W1 | copied text runs two sentences together ("read-only.Plan B") where they sit on separate rows | new with 10c6ac03a, the screen itself right | noted, not fixed: copying a banner is not a task the app serves |
| F4 | fresh Opus code read (F1) | on Edit Schedule's desktop week (a 552px day) the eye-and-words piece, sized by its whole one-line width, could not sit beside Back: Back, words and Load each took a row, 92px against 65px before — the buttons on their own rows on a desktop, not only "a narrow phone" (D3272) | new in a8ce4eb4e (F1's fix overshot) | fixed red first: the piece flexes from 26em (77px, two rows: the words beside Back, hung as his drawing, Load below; phone and board unchanged). The reader's own fix (each later sentence a piece of the bar, 67px) was drawn beside it on the real build (`docs/mock/2026-12-04-banner-desktop-rows/img/`, `scripts/handpass/br-opts.mjs`) and not taken: 9px taller on a phone, and on View-only its second sentence would start under the eye, not under the words as his approved drawing `flow2-375-P.png` has it. Pinned in a real browser, `e2e/lookbanner.spec.ts` (failed before, 2 pass after) |
| F5 | fresh Opus code read (F2) | the standing drawing check of the banner and its eye (D1792 (a), `scripts/drawcheck/specs/sched-marks.mjs`) not re-run | — | run on the fixed build, `drawcheck/report.md`: **RED, 22 differences.** The banner's (12): its height, where its words start and where the eye sits — the 8 Nov drawing shows the very fault D3272 fixed ("Viewing the issued  Original" then "— read-only." on the next row); on a phone the banner is 17px taller there, Back now on a row of its own (D3272: "its buttons a row of their own on a narrow phone"); the eye's own size unchanged. **Put to him** (D1424): keep D3272's banner over the drawing. Not from this change (10): the Unavailable row's name colour (now the amendment's colour), the hidden-warning line's height and the plans selector's words 20px further right — this branch's code touches none of them; filed for the drawing check's owner |
| F6 | fresh Opus code read (F3) | on a phone Back sits above the words and Load below, not one shared row | follows his "Back before the eye … unchanged, a separate question for later" | his, with that held question |
| F7 | Astra's code read | the board's side panel narrowed: a window placed by the app is not moved below the taller banner | older (the window watcher sees the banner replaced, not resized) | filed, [BANNER-OLD-FINDS] L8 |
| — | both reads | D3174's open reading: the code reads a renamed plan by its name alone | his to decide | put to him before "merge live" |
| — | W2 | Unpublish acts on one press, no confirm | outside the change — W2's brief expected a confirm no ruling gives (Fable's list) | not a finding |

**The re-walk after the reads' fix (F4):** `e2e/lookbanner.spec.ts` drives the real build at 1366 and 402 (the words
beside Back on the desktop, Back / words / Load on the phone, the eye with the first line); `br-opts.mjs` measured the
fixed layout (OPT C) against today's on the week, the board and View-only at D1536, P402, P375 — the board, the phones
and View-only unchanged, the desktop week 92 → 77px.

Walk: docs/handpass/2026-12-04-banner-row.md · ~830 pictures (W1 432, W2 and the re-walk the rest) · 8 surfaces (2 not reachable, recorded) · 14 orders · MISSING: 0 — 4 faults fixed red first (F1–F4), 8 older filed ([BANNER-OLD-FINDS]), 3 put to him (D3174's reading, the drawing check's banner differences, Back's place on a phone)
