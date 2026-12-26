# D672's row — an Undo or Redo of a Leave War change brings the man's row into view — the bug check's sheet

Opened by chat 375, 12 Dec 26, on `claude/msq-s1-guard-340` (pull request 826), for chat 371's build `5edc2a912`
([LW-RETURN-KEEPS-SEARCH]'s D672 note: chat 358's re-walk found an Undo pressed on Inputs for a man far down showed the
right day's column, his row below the window). Frozen build: `D:/raptor-work/375/build-5edc` (built from `5edc2a912`,
12 Dec 26). Pictures: `D:/raptor-work/375/walks/2026-12-12-lw-undo-row/` (his D3391); the deciding few copied to
`docs/handpass/kept/2026-12-12-lw-undo-row/`. Walk library: `scripts/handpass/r375/`.

## The eight answers and the tier

| # | Question | Answer, with its reason |
|---|---|---|
| 1 | Money (OIL, who counts as present) | NO — the change only scrolls the page after an Undo or Redo; what the step takes back is the step's own, unchanged |
| 2 | The published record | NO — nothing published, signed or amended is touched; the war's steps only |
| 3 | Saved data | NO — the row ask is kept outside the war's state, in memory, taken once; nothing stored |
| 4 | A shared drawer | **YES** — the undo landing every war step uses (`state/undo-wire.ts` → the war's `focusDay`), from every page Undo can be pressed on |
| 5 | A new gesture or mode | NO — no new control; Undo and Redo as before |
| 6 | A new surface | NO |
| 7 | Roles | NO — the landing is the same for every role that may press Undo; nobody gains or loses a door |
| 8 | The warning list | NO |

**Tier: WALK** (question 4). Told to him by chat 370 (the tier block, 12 Dec 26).

## The rulings that apply

- **D672** (8 Oct 26): everywhere in the app, Undo and Redo leave the screen where it is when what they change is already in
  view; the screen moves to the change only when it is out of view. Its reading (6): "in view" for a row means wholly on
  screen, clear of the app's top bar; (7) the changed row or day still outlined as before; (8) an Undo that changes
  something on another page still takes him to that page.
- **D670** (8 Oct 26): the war's Undo — the day's column, the same rule sideways; reading (1) "wholly between the frozen
  name columns and the grid's right edge"; (4) an Undo pressed on another page follows the same rule once the page is up.
- **D1266** (the day clock's ask moves the mark, never the view) and the Balances builder's 4 (Balances in front: the page
  he reads is not moved) — both left as they are by this build.
- [LW-RETURN-KEEPS-SEARCH] D3605, D3606 (the war left from Balances reopens on Balances) — the row ask meets it in W5, W16.

## The roll-call

The thing: the man's row brought into view by an Undo or Redo of a war step. It is drawn in one place — the war's grid —
but asked from every page Undo can be pressed on (a navigating action: one row per opener), and it lands against
everything that can stand over a row (§7.11 lesson 5).

| Opener / what stands over the row | SHOWS (his row in view after) | USABLE (Undo, Redo, Ctrl+Z) | PAINTED there (what stands over it) |
|---|---|---|---|
| The war's Grid, scrolled away from him | | | |
| The war with Approvals in front | | | |
| The war with Balances in front | | | |
| Inputs | | | |
| Edit Schedule | | | |
| View-only Sched / the Board | | | |
| Another page (Quals, Admin, Help) | | | |
| Desktop keys (Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y) | | | |
| The pinned date row and the top bar | | | |
| The month strip / the slim Approvals bar | | | |
| The passing note ("Undid: …") at the foot | | | |
| The manning bubble / Manning rows | | | |
| A day panel or a window left open over the row | | | |

## The five sizing lines (§7.0, `docs/walk-ledger.md`)

1. **Type of change:** G (undo) and D (a landing asked from every page, drawn once) — a scroll after Undo and Redo; no new
   control, nothing saved.
2. **What only a walk could find here:** whether the row really lands clear of everything that stands over it at each
   size — the pinned date row, the top bar, the month strip, the passing note, the manning bubble, the slim Approvals bar,
   a window left open; every opener (each page Undo is pressed on, the keys); the orders (Undo, then Redo; five fast
   Undos; leave and come back; a reload); his row hidden (folded group, SANS off). The unit test proves only whose row
   each kind of step names; the browser test only the last man from the war itself, one kind of step, by a direct write.
3. **What the ledger says:** the last walk of this landing ([LW-RETURN-KEEPS-SEARCH], 11 Dec 26, FULL, about 3 h over
   three chats) found 1 fault by the walk and several by the reads and fix reads — this very gap among them (chat 358's
   re-walk). Undo landings have been a steady source of faults found only by walking from another page.
4. **The walk chosen:** three Sonnet walkers (his D3362) side by side, each in its own world on the frozen build, served
   inside the test browser: **A** desktop Chromium started at 125% on a 1536-wide screen (W1, W2, W4–W11, W16, W20, W21,
   the keys; W1 also at 2560 wide, lesson 11); **B** phone WebKit 402 by touch (W1 as W3, W2, W6, W7, W9, W10, W16, W17,
   W19, W20, W18 at both sizes); **C** both sizes (W12 each kind of step, W13, W14, W15, W22, and the plain-user round,
   §7.0a). The host's own route probe first (`r375/rr-host.mjs`, 12 Dec 26, both sizes: 4 PASS each). Carried by a test
   only: whose row each kind of step names, as a calculation (`undo-wire.test.ts`, "whose row an Undo of a Leave War step
   brings into view") — every kind is still pressed once on screen in W12. Lessons of §7.11 that apply: 1 (the state
   table: in or out of view × up or down × column in or out — W6–W11), 3 (a picture after every press), 5 (the row against
   everything over it — W3, W7, W18, W19), 6 (the phone's own scroll and bounce — named for his look), 10 (hidden and
   shown again — W16, W21), 11 (2560 wide — A), 22 (pixels drawn — pictures), 24 (the top bar, flicked to the foot — W19),
   29 (the day clock — left as is, D1266, met in W16), 30 (phone pictures within 100 ms — B), 31 (real 125% windows — A);
   the rest cannot apply (no drag, no gesture, no print, no keyboard boxes, no drawing).
5. **After the walk:** the ledger's row — below, at the close.

## The scenarios — Astra's 28 and Fable's 54, combined

Astra: `docs/superpowers/briefs/2026-12-12-lw-undo-row-scenarios-astra.md`; Fable:
`docs/superpowers/briefs/2026-12-12-lw-undo-row-scenarios-fable.md` (each blind to the other). Combined by chat 371,
checked by chat 375:

| W | Scenario | From | Walker |
|---|---|---|---|
| W1 | Undo from Inputs, the last man | A1, F1 | A (d), B (p, as W3) |
| W2 | a far month: column and row in one go | F2 | A, B |
| W3 | the phone from Inputs | F3 | B |
| W4 | the top man from Edit Schedule: no up or down move | F4 | A |
| W5 | left from Balances | A2, F5 | A |
| W6 | row below, day in view: down only | A3, F6 | A, B |
| W7 | row above: lands below the pinned date row | A4, F7 | A, B |
| W8 | column out, row in: sideways only | A6, A7, F8 | A |
| W9 | both in: nothing moves | A5, F9 | A, B |
| W10 | half-cut rows | A8, A9, F10 | A, B |
| W11 | a row touching the edges: no move | A10 | A |
| W12 | each kind: approve, move, delete, OIL award, group leave's first man | A14–A18, F13–F24 | C |
| W13 | no man: holiday, manning figure, no leftover man | A23, A24, F25–F28 | C |
| W14 | a folded group | A20, F29 | C — a READING (Astra would unfold, Fable not; built: not) |
| W15 | SANS off | A22, F30 | C — as W14 |
| W16 | Approvals / Balances in front: nothing moves, the grid not jumped later | F34, F35, A28 | A, B — a READING (A28 reads otherwise) |
| W17 | phone zoom 0.4 / 1.4 | A11, A12, F40, F41 | B |
| W18 | a day panel or a window over the row | A25, A26, F11, F37, F38 | B — RECORD for him |
| W19 | the pinned row and top bar after the move, a picture right after the press | F43 | B |
| W20 | five fast Undos | A27, F45 | A, B |
| W21 | leave and come back, no re-ask; a reload moves nothing | F52, F53 | A |
| W22 | Ranger's own bid | F50 | C |
| PU | the plain-user round (§7.0a) | both | C |

## The orders walked

## Cases carried by a test

| Claim | Test | Through real controls? |
|---|---|---|
| whose row each kind of war step names (a cell, an award, a deleted award, a holiday, an event, a war-approved leave, a deleted one, a group's first man, an old one-person record, an Inputs step, a balance) | `src/state/undo-wire.test.ts` "whose row an Undo of a Leave War step brings into view (D672)" | No — calls the calculation directly; every kind is pressed on screen once in W12 |
| Undo on the war brings the last man's row into view; Redo with it in view moves nothing (phone and desktop) | `e2e/leavewar.spec.ts` "Undo and Redo bring the changed man’s row into view…" | Undo and Redo pressed; the leave placed by a direct write |

## The pictures

## The break tests

## Errors seen

## What was NOT walked, and why

## The gate counts

## What the walk found, and each disposition

Walked by chat 375 on the frozen build of `5edc2a912`; the two blind code reads ran BESIDE the walk, for time (an exported
copy, `HANDOFF.md` and this round's briefs taken out — `HANDOFF-NEXT.md` was left in by mistake; the Opus reader says it
did not open it). Reports: `docs/superpowers/briefs/2026-12-12-lw-undo-row-{walker-a,walker-b,walker-c,read-astra,read-opus}.md`.
Walked and passed: W1 (desktop, 2560), W2, W4, W5, W6, W7, W8, W9, W10, W20, W21 (A); W2, W6, W7, W9, W10, W17, W19,
W20 (B). No console errors, page errors or 4xx in any lot.

**The fix round's list — every finding reproduced by the host or found by two independent sources; NONE FIXED YET (chat
375 handed off at 77% full before the round; the red-first tests it wrote are in
`docs/superpowers/briefs/2026-12-12-lw-undo-row-red-tests.md`):**

| # | Finding | Found by | Host's check | Disposition |
|---|---|---|---|---|
| X1 | A row brought up from below lands under the "Undid: …" / "Redid: …" note at the foot: desktop 12 of 22 px covered, phone 7 of 17 (the changed day too), about 3 s | Opus F1, walker A (W1n, W10, W20), walker B (W3, W6, W10, W17 — 22 of 32 px at zoom 1.4), Astra (e) | reproduced, `scripts/handpass/r375/rr-host-note.mjs`, both sizes FAIL | FIX: the board's own fix (`ui/boardland.ts noteTop`, 11 Nov 26) moved to `ui/toast.ts` and shared — a landing that MOVES the page rests above the note; a row already in view stays (D672) |
| X2 | Phone: with the day panel open (`win-lwday`, resting on the foot, 343–861 of 874) an Undo lands his row wholly behind the panel | walker B W18a; Opus (e) | picture opened: `D:/raptor-work/375/walks/2026-12-12-lw-undo-row/b/w18a-p/08-w18-03-undo.png` | FIX with X1: a window standing on the screen's foot counts as the foot while the room above it holds the row (the board's `.chgwin, .availwin` test, boardland.ts) |
| X3 | A row wholly on screen but within 8 px of the pinned date row, or 16 px of the foot, is nudged (contradicts D672 (6)) | Astra F3, Opus F2, walker A W11 (FAIL, thresholds measured) | three sources | FIX: decide "in view" against the true band (the pinned row's foot; the window's foot less the desktop's 15 px scroll strip `.mx-hbar` and the slim Approvals bar, measured); the 8 / 16 px margins only for where a moved row rests |
| X4 | One step over two men's approved leave pairs one man's row with the other man's day (`lwDateOf` and `lwPersonOf` read separately) | Astra F2, Opus F4 | two sources; red test written (not run) | FIX: one pass returning date and man (`lwLandingOf`) |
| X5 | An OIL award or leave placed and approved, Undone or Redone after another period was picked: the other period stays in front and is asked for the day | Astra F1 | REPRODUCED red: `undoland.test.ts` "…another period picked since…" — `y2026` expected, the 2031 war in front | FIX: in `snapView`, select the period holding the date (`warHolding`, as `sync.ts openWarAt` does) before the ask; older than this build for the day, the row makes it worse |
| X6 | A day's class (and an absence filed on Inputs that the war shows), Undone while on the Leave War: nothing moves at all | Astra F6, Opus F3a | red test written for the class (not run) | FIX: when the step stays on the war through `also`, ask its day softly (`flyDateOf`; an input's changed day and man) — D670 (2) names "a day's class" |
| X7 | An older Undo's row search (4 s) jumps the page when a folded group is unfolded inside those seconds | Astra F4, Opus note | two sources | FIX: drop the search at once when his row is not in the roster (folded, SANS off); end it on a fold, a page change, a quiet ask |
| X8 | Undo of a Required figure or an Event row with the page scrolled down: the column moves, the figure / event row stays above the screen (D672 "everywhere") | Opus F3b | not checked | FILE for his call, with a picture: a reading of D672 (the two designers expected "nothing up or down" for a step with no man) |
| X9 | A moved event (drag) gives Undo no day; a holiday's day overridden by the war's first-visit landing | Astra F5, F7 | not checked; older than this build | FILE: the landing's older gaps, [LW-UNDO-LANDING-GAPS] (to be filed) |
| X10 | The desktop's Ctrl+Z / Ctrl+Shift+Z did nothing in the driven browser | walker A | the walk library's known trap (walk-scripts §4) | NOT WALKED — the keys' own test holds the chord (`msq-guard-answer-twin.test.tsx`); re-try by hand in the re-walk |
| X11 | Roster reflow: a month's joiners drawn after the search finished could push his row back out | Astra §5 | not checked | a browser case for the re-walk |
| X12 | Phone: with his group folded, the Undo moved the page 17 px (592 → 575) with no row to land on; a Redo of Ranger's own bid with his row in view moved it 2 px | walker C (W14 p, W22 p) | not checked | check in the fix round with X3 and X7 — the folded case may be the war's own scroll put-back, not the row search |

Walker C (W12 every kind on the last man, both sizes: bid, approve, refuse, move, delete, OIL award and its delete, a
three-man drag — all PASS on position, X1's note over the row in 8 of 14; W13 holiday and Required figure: nothing moves;
W22 Ranger's own bid: PASS; the plain-user round: PASS; not walked: a several-people input from the Inputs page, the
Event-row and "man since gone" steps, the Document viewer). RECORDs for him besides W14–W16: an approved leave's Delete
deleted at the first press with no "sure?" (older; checked against the rulings in the fix round).

**Readings for his look (RECORD, never a pass):** W16 — Undo pressed on the war with Approvals or Balances in front moves
nothing, and the Grid shown afterwards is where he left it, the change out of view (the Balances builder's 4; Astra's A28
read otherwise); W14 / W15 — a folded group, SANS off: nothing unfolds (walker C); W18 (b, c) — a bid window open, the
first Undo press only closes the window (desktop: its scrim takes the press).

## The reads

Astra (`gpt-6.3-astra`, high, read-only, the exported copy) and a fresh, blind Opus — both after the build, beside the
walk, blind to it and to each other: 7 and 4 findings, folded into the table above. The fix commit gets its own narrow
read (§5, "a fix is new code").

## The fix rounds and their reads (chat 376, 13 Dec 26 — Astra builds, his D3991)

Each round red first, each read by three fresh blind readers (a fresh Opus, a fresh Fable in Astra's seat, the batch's
standing Fable), the briefs and reports in `docs/superpowers/briefs/2026-12-13-lw-undo-row-fix*`:
- **Round 1** (`1299c61f2`) — X1–X7 as the table says. Its reads found R1 (a weekday rule undone on the war jumped to
  its first day and could switch the period), R2 (the new period switch fired under Balances / Approvals), R3 (desktop:
  a day panel at the foot counted as the foot for every row), R4 (the new switch was off the guard rail's roll: a war
  form left open lost or mislaid typed work) — R1, R2 reproduced red by the host, R3 proved in a browser (570 → 621).
- **Round 2** (`510aed0ef`) and **round 3** (`ae65de20f`) — R1–R4; P13, the adapted probes driving the app during the
  held sign-in (his D3951), brought up to date. Their reads found L1 (the Undo's older period switch did the same harm
  for a bid, a holiday or an event) — all three readers, reproduced red by the host; F4 (the speed check's own sign-in).
- **Round 4** (`1a477df46`) — L1 (one protection for both switches; bids and holidays proved to restore with their
  year off screen), F4. Its reads: **no fault** (the four new tests run with the fix removed in memory — all four red).
  Pull request 826's full GitHub run on `1a477df46`: green.

## The re-walk (chat 376, 13 Dec 26 — round 4's build, both sizes)

Two Sonnet walkers on the build of `1a477df46` (built 05:10): A desktop 1536×864 started at 125%, B phone 402×874 by
touch; briefs `docs/superpowers/briefs/2026-12-13-lw-undo-row-rewalk-brief.md`; reports and 434 pictures in
`D:/raptor-work/376-fix/walks/{A,B}/` (the deciding four in `kept/2026-12-13-lw-undo-row/`, each opened by the host).
No console error, page error or 4xx in any lot.
- **PASS, both sizes:** W1 Undo / Redo from Inputs (his row lands wholly in view, clear of the "Undid: …" note); W2 a
  row already in view moves nothing; W3 (phone) the row lands above the day panel, (desktop) a window at the foot-right
  beside his row moves nothing; W4 a folded group: nothing jumps, then or after the unfold; W5 an award in 2026 undone
  with 2027 picked brings 2026 forward and shows his row, with Balances up nothing moves; W6a a bid in 2027 undone with
  the Required panel holding 4 over July 2026: the period stays, the panel keeps its 4, nothing asked; W7 a weekday
  rule undone and redone on the war: no jump, no period change; a day's class: the grid goes to it only when out of
  view; W8 place, approve, move, delete, award — each Undo / Redo matches on the war and the Inputs page; every
  control pressed opened and closed.
- **W6b — as ruled, not a fault (host, phone pictures `run7`):** a bid window holding only its remarks box (one box
  changed) closes at any press outside it, Undo included, nothing asked — his D3349 / D3613 count forms one by one and
  ask from two boxes; on a day holding his bid the remarks are saved onto it. (The desktop walker pressed Undo by a
  script click, which a person cannot, so its window stayed open: the phone's real tap is the behaviour.)
- **W9 / X10 — as built:** Ctrl+Z / Ctrl+Shift+Z do nothing on the war; the schedule pages have no Undo key (only the
  Tracker has one) — `[SCHED-CTRL-Z]`, his question, not put until he says (D994). The sheet's earlier note that "the
  keys' own test holds the chord" was wrong: that test only refuses the text-undo keys while a question card stands.
- **X11** (the roster drawn after the search) and **X12** (the folded phone's small move): neither seen in either
  walk (W4 phone 0 → 0, desktop 1411 → 1411).
- **For his call, filed:** the foot — a row already wholly in view at the very foot stays still (D672), then the
  "Undid: …" note sits over it for its 3 s (both walkers); with X8, X9, a weekday rule wholly off screen, several days'
  classes landing on the earliest day, the OIL tracker case, and his Q1 / Q2 — `[LW-UNDO-LANDING-GAPS]`.

## The Astra walk trial (his D3992, 13 Dec 26 — one-off)

On his word, GPT-6.3 Astra walks the parts the host judged hardest for a Sonnet walker, beside the two Sonnet walks
above, to see whether a stronger model catches more. Astra built this job's fix rounds, so its finds count — each
reproduced by the host first — and its passes prove nothing; the Sonnet walks stay the check. The order:
`docs/superpowers/briefs/2026-12-13-lw-undo-row-astra-walk-order.md`.

**Result (06:23–06:47, about 24 minutes, output 38.5k tokens; report
`docs/superpowers/briefs/2026-12-13-lw-undo-row-astra-walk-report.md`, its 784 pictures in `D:/raptor-work/376-fix/walks/astra/`):**
255 observations at both sizes; it viewed its pictures. **Six findings the two Sonnet walks did not catch** — the host
opened the deciding pictures of the first three (kept in `kept/2026-12-13-lw-undo-row/astra-f*`) and confirms them:
- **F1 (phone) — CONFIRMED:** a bid on Mon 13 Sep 2027 undone from 2026 brings 2027 and Widget's row forward but the
  grid shows 15 February on (Redo: 17 April); the changed day is never shown — the period switch resets the drawn
  months under the landing (`Matrix.tsx` `jumpTo` / the period-change effect, Astra's guess). D672.
- **F2 (both) — CONFIRMED:** with Manning folded, Undo of "the required pilots and WSOs for 11 Mar" from 2027 brings
  2026 forward at January, 11 March off screen; with Manning open it lands on March. D672.
- **F3 (desktop 125%) — CONFIRMED:** a row wholly on screen, its foot flush with the foot scroll strip (849.0000134 vs
  849), jumps 66 px on Undo — the in-view test reads an unrounded edge (`cellring.ts bringRowIntoView`). D672 (X3's case).
- **F4 (desktop)** — a day window dragged to the foot-left over the changed man's NAME, his changed cell clear: nothing
  moves, his name stays hidden — the reading the round-2–3 Opus reader noted; for his call.
- **F5 (phone)** — the phone turned sideways right after an Undo lands: the landing is lost, and upright again part of
  the day sits under the pinned names. Edge case; not opened by the host yet.
- **F6** — a weekday rule wholly off screen asks nothing: already filed (F3 of the reads, `[LW-UNDO-LANDING-GAPS]`).
Also as ruled or unsure, none a fault: most war windows take the press meant for Undo (their backdrop or outside tap),
so the step waits behind "Discard what you typed?" — the Required panel the one window letting Undo run under it, both
its boxes kept; on a phone the Open for bidding page covers the arrows; a below-zero LL awaiting its second tap with
remarks typed closes quietly (is the unconfirmed code a box?).

## Walk:

Walk: `raptor-port/docs/handpass/2026-12-12-lw-undo-row.md` · 434 pictures (re-walk) beside chat 375's three walkers ·
1 surface (where an Undo or Redo of a Leave War change lands) · 9 steps at 2 sizes, every one PASS or as ruled; then
Astra's walk trial (D3992), 255 observations: 3 faults CONFIRMED (F1 the phone's wrong month, F2 a folded Manning's
wrong month, F3 the flush row's jump) — a fix round and its re-walk OWED, so NOT ready for "merge live" ·
MISSING: the keys (no Undo key on the war — `[SCHED-CTRL-Z]`), a several-people input from the Inputs page, the
Event-row and "man since gone" steps, the Document viewer (walker C's gaps, not reached by these fixes).
