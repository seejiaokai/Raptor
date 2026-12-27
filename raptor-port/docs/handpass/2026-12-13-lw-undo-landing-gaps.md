# Where a Leave War Undo lands — fix round 5: D4005, D4006, F1–F3 — the bug check's sheet

Chat 378, 13 Dec 26. Branch `claude/msq-s1-guard-340` (the batch's pull request 826). Backlog item `[LW-UNDO-LANDING-GAPS]`.
Built by Astra under his D3991 (the Model B trial, D3941); the earlier rounds and their walk: `2026-12-12-lw-undo-row.md`.

## The eight answers and the tier

1. Money — NO: the step undone or redone is unchanged; only where the screen lands, and whether a question comes first. An OIL award's Undo puts back the same award as before.
2. Published record — NO: no publishing, signing or amendment path is touched.
3. Saved data — NO: nothing new is stored; Keep editing stops the step, so nothing is written; Discard drops typed words that were never saved, as the View box does today.
4. Shared drawer — YES: the landing every Leave War Undo and Redo uses (`state/undo-wire.ts`), and the grid's jump (`Matrix.tsx jumpTo`).
5. New gesture or mode — YES: Undo and Redo now ask "Discard what you typed?" in a case where they did not.
6. New surface — NO: the question card is the one the View box already shows.
7. Roles — NO.
8. Warning list — NO.

**Tier: WALK.** Told to him before the build (chat 378).

## The rulings that apply

(filled during the walk)

## The roll-call

The thing: where an Undo or Redo of a Leave War change lands, and the question asked first.

| Place | SHOW | USABLE | PAINTED there |
|---|---|---|---|
| War grid, desktop — row and day of the change | | | |
| War grid, phone — row and day of the change | | | |
| Required panel open, typed (two boxes) | | | |
| Required panel open, one box | | | |
| Selected days panel open | | | |
| Other war windows (bid, award edit, counter, event, new period, rename, open for bidding) | | | |
| Approvals in front | | | |
| Balances in front | | | |
| OIL tracker up | | | |
| Pressed from Inputs | | | |
| Pressed from Edit Schedule | | | |
| The "Undid: …" / "Redid: …" note | | | |
| The question card itself | | | |

## The five sizing lines (§7.0, `docs/walk-ledger.md`)

1. **Type of change:** a shared path (the landing every Leave War Undo and Redo uses), a new question at an existing
   control (Undo / Redo now ask in one more case), and a landing fix in the grid's jump and its row check.
2. **What only a walk could find:** whether the card can be reached at all with each war form up (most stand behind a
   backdrop); what one press does when a backdrop takes it; the phone's month landing after a period change (F1 was
   phone-only and timing-bound — a unit test can't see the drawn month range); Manning folded (F2, layout during the
   switch); a fractional pixel at 125% (F3 — real scaling only); Approvals' list after a switch (which line, the filters,
   the decided lines). The unit tests carry the guard's count and which step is at risk; they never press the top bar.
3. **What the ledger says:** the earlier walk of this path (13 Dec 26, the row above in the ledger): 82 blind scenarios,
   three Sonnet walkers, 7 faults; its re-walk of nine steps at two sizes found 0; then Astra's trial walk of the same
   build found 3 more (F1–F3), all timing-, zoom- or scale-bound — so this walk drives each of those at the exact size
   and scale, with a picture right after each press as well as settled.
4. **The walk chosen:** two Sonnet walkers, one per size (desktop 1536 at 125% started scaled, phone 402 by touch), each
   in its own world on the production build served locally; W1–W27 below, all at both sizes except where a line says
   one; the host opens every deciding picture and reproduces every finding. Carried by a test (named after the build):
   the guard's box count per form (`msq-guard-discard-warswitch.test.tsx`), F3's comparison (Astra's unit test), Keep
   editing leaving history unmoved — each also pressed on screen in W1/W25. **Astra walks the hard parts as a third
   walker — his D3998 (one-off, 13 Dec 26, his "A")**: W1, W3, W6, W13, W15, W19, W22, W24, W25 at both sizes; its finds
   count once the host reproduces them, its passes are not the sign-off (it built this round).
   **§7.11's lessons:** 1 (state table) — W3/W6, each form × none / one / two boxes; 2 (drags at speed) — W1's drag
   over the Required cells on the phone, quick and slow; 3 (after every press) — the at-once picture on every step;
   4 (a window leaving the page working) — the Required panel and Selected days are such windows, W1/W4/W5; 5 (moved
   into sight, checked against what stands over it) — W1, W13 (the line clear of the chips and the note), W25;
   6 (the phone's own scrolling) — F1's landing on his iPhone named for his look; 7 — none here; 8 (a drawing) — no
   approved drawing: the card is the existing one, its picture sent to him first; 9 (a list measured) — W13's line on
   Approvals after the switch, both sizes; 10 (a page hidden and shown) — W9, W21; 11 (zoom-dependent) — W25 at 1536 and
   2560; 12 (a window from every page) — the card from the Grid (W1) and over Approvals (W19); 13 (a pinch part-way
   down) — W22 at 0.4 and 1.4; 14 (keyboard boxes) — the phone's keys and number pad, W1 and W12.
5. **After the walk:** the ledger row (below the earlier one), with what it found.

## The scenarios — a fresh Fable's (38, `F`) and a fresh Opus's (45, `O`), combined

Both lists whole: `D:/raptor-work/378-fix/scenarios-fable.md`, `…/scenarios-opus.md` (kept 2 weeks past merge live, D3391).
Start for all: `ad` / `a`, periods JAN - DEC 26 and JAN - DEC 27 (made first if missing, then one unrelated change).
Every press: a picture at once and one settled. Every question case first gets a **View box control run** (the same
form state, the View box pressed): D4005 says "as the View box does", so Undo must match it.

**A — D4005, the question at an Undo / Redo into another period**
- W1 (F1, F2, O1, O9, O34) Required panel, two boxes (a figure and "From … on"); the step on top a bid on 13 Sep 2027 for a man far down; Undo → the card at Undo naming the panel; Keep editing → nothing undone, both boxes kept, no "Undid" note, still 26, the step still on top; Undo again asks; Discard → JAN - DEC 27, SEP lit, corner 2027, 13 Sep ringed cyan, the row wholly in view, one "Undid" note, the figures not saved (D4005, D672, D1449, D1477, D1561). Phone: pressed with the number pad / keys up — RECORD where the card stands and whether the pad closes.
- W2 (F3, O2) The same with Redo (D4005, his "1 yes").
- W3 (F4, F5, F7, O3, O4) Required panel with one box / nothing typed / typed and put back / a figure + "From … on" only / days dragged, nothing typed → each does what its View box control run does (D3349, D3613; the counting reading told to him); RECORD whether a lone typed figure is dropped.
- W4 (F6, O5) Two boxes typed, the step on top in the period in view → nothing asked, the panel stays; the row and day brought in only if out of view (D3413, D672).
- W5 (O6, O7) Selected days with typed words, a step in the other period → ONE card naming it once; Keep editing / Discard as W1; and the same-period case asks as today (D3413).
- W6 (F8, F9, O8) Each other war window — bid window, drag window, award editor, counter editor, event form, New period, rename, Settings: is the top bar's Undo reachable? RECORD per window; FAIL if one press both drops typed work and runs an Undo of another period. Rename: one box, quiet. New period: the self-filled Name not a box (D2158) — RECORD.
- W7 (F11, O11, O12) With the card up: Undo again, a quick double tap, Redo, Escape, a tap outside, a double tap on Keep editing → never two cards, never a step behind the card; after Discard exactly one step taken (D3413).
- W8 (F14, O13) Two Undos crossing periods, a form typed before the second → the first switches without a question, the second asks; Redo twice with no form lands each on its own day, period and man.
- W9 (F16, O14) From Inputs, no war form → the war on the Grid in 2027 at 13 Sep, the row in view (D3610); with the Input window typed → its own question, once.
- W10 (F13) A step from Edit Schedule on top, a war form with two boxes → asked once (a page change, D3349, D3413); Discard → Edit Schedule at the change.
- W11 (F15) As the member Ranger (`us` / `us`) on open dates in both periods: his bid window typed, his 2027 bid on top → RECORD whether Undo can be reached; if so, as W1.
- W12 readings, RECORD only: a change across both periods (O15); Undo of the period in view's creation (F17); two forms with one box each (F12); the phone's number pad typed, unconfirmed (O10 — the figure never saved by the press).

**B — D4006, Approvals**
- W13 (F31, O16, O17) His example: Approvals on 26, approve Ranger's 12 Feb 2026, the link to 27, Undo → Approvals stays in front, on 26, the line pending and wholly in view, the tab count +1, the link's count right, no card (D4006).
- W14 (F32, O18) The decided lines of the period left stop showing as decided (D1421, the reading told to him); in-view Undos move nothing.
- W15 (F33, O19) Redo across periods — a reading's case (not yet told to him): RECORD whether it switches and how an approved request shows.
- W16 (F34, O20, O21, O29) Filters: a month chip or New picked in 27, then Undo → the 26 list starts afresh and shows the line; same period, the line hidden by a chip (a reading's case) or scrolled away (D672: brought into view); in view → nothing moves.
- W17 (O22, O24, O25) Undo of "Approve all" across periods (which line comes into view); "Approve all" armed then Undo (disarmed, nothing approved); Pick dates… open (one press closes it and switches).
- W18 (F35, O23) A decision made on the Grid, Undo pressed on Approvals in the other period → Approvals switches, not the Grid; a bid placed (not a decision) under Approvals — a reading's case, RECORD, and whether the Grid then jumps when opened.
- W19 (F36, O26, O27) Over Approvals: the OIL tracker's award editor with two boxes → one card only, then as W1; one box → quiet; the tracker up with nothing typed → RECORD (the tracker gap, no worse); Official bal typed in a person window, not left → RECORD; FAIL if dropped back to the old figure (D3611).
- W20 (F37, O28) Balances in front, a step in another period → nothing moves, search and place kept (D3610, reading told to him); Grades window with two boxes — a reading's case, RECORD; then the Grid tab: RECORD which period and day.
- W21 (O30, O31, F38e) From Inputs with the war left on Approvals → RECORD Grid (D3610) or Approvals (D4006), never unseen; the slim "Back ▴" bar after a jump, Undo of a decision in the other period → RECORD where Back returns.

**C — F1, F2, F3**
- W22 (F18–F22, O32, O34) F1: phone, from JAN - DEC 26 on January, Undo and Redo of a bid for Widget on 13 Sep 2027 → SEP, the day ringed, his row in view, never Feb or Apr; again with the grid on June and on December, with the bid on 4 Jan 2027 and on 30 Dec 2027, at pinch 0.4 and 1.4, with a group folded and the last man; the mirror (a 20 Aug 2026 bid from 27); desktop the same once.
- W23 (O33, O35) F1 for other kinds made in 2027: an OIL award, a holiday added by Events…, a Grid approval; a period DEC 26 - FEB 27 overlapping JAN - DEC 27, a bid on 15 Feb 2027 — RECORD which period holds it (PASS only if the bid shows).
- W24 (F23–F27, O36–O38) F2: a Required figure on 11 Mar 2026, Manning folded, from 27 → March 2026, 11 Mar ringed, never January; with Manning open (control); the same period folded, scrolled to October / with 11 Mar in view (nothing moves); a "From … on" run and a shift-dragged block (earliest day); the phone with Manning folded by default; folded and a typed form → the card, then March. RECORD whether Manning unfolds (X8, no worse).
- W25 (F28–F30, O39–O42) F3, desktop at 125%: a man's row flush on the foot strip / 1 px clear / 1 px cut / two rows up → 0 px, 0 px, brought wholly in, 0 px; the same at the top under the pinned dates, against the pinned names and the right edge, flush on the slim Approvals bar; grid zoom 1.1 and 0.9 (Ctrl+scroll); a 2560 window. Measure the scroll before and after each.

**D — no worse, and the plain-user round**
- W26 (F38, O43, O44) RECORD only, against the earlier sheet: F4 (a day window over the name), F5 (the phone turned sideways after a landing), the weekday rule, X9 (a dragged event, a holiday), the foot note over a row at the foot, five fast Undos alternating periods.
- W27 (O45, §7.0a) The plain-user round: after W1's Discard, open the Required panel on 27, type and Apply; place a bid; approve it on Approvals; Undo twice, Redo twice; open and close every window met (✕, Escape, a tap outside); look at Inputs, the bell, the person window and the other period. No console or page errors, no 4xx.

Set aside: none — every designer case is in a W line above.

## The orders walked

## Cases carried by a test

## The pictures

## The break tests

## Errors seen

## What was NOT walked, and why

## The gate counts

## What the walk found, and each disposition

First walk, of round 5's build (`4481db26c`), by two Sonnet walkers (desktop 1229×691 at 125%, phone 402×874 touch;
reports `D:/raptor-work/378-fix/walk-desk-report.md`, `walk-phone-report.md`, pictures `378-fix/walks/desk|phone/`).
The host opened the deciding pictures of each FAIL. Every finding below was fixed in Astra's round 7 (`356acc044`),
red first in the browser:
- **W3a / W3d** (desktop; = Astra A1, A2): one typed Required figure, or "From … on" alone — the View box kept the
  panel open over the new year, Undo dropped it; an untouched panel survived a switch and its Apply wrote the OLD
  year's days. Fix: both doors close old-period war windows on a quiet switch.
- **W16c** (desktop, new): Approvals, same period, the undone line scrolled out of view inside the list — not brought
  in. Fix: the list scrolls the line into view and rings it.
- **W22 year end** (both sizes; = Astra A3, three walkers): an Undo of a 30 Dec 2027 bid from January lands about
  8 Nov, the day off the right edge. Fix: year-end landings measured on the drawn months.
- **P3** (phone): 25 Nov 2027 lit DEC. Fix: the lit month follows the landed day.
- **P1** (phone, D4005): with the bid window, event form or counter editor up, the card showed, but Discard closed the
  form and the Undo never ran. Fix: Discard over a modal war window runs the Undo / Redo.
- **W10** (desktop): an Undo to Edit Schedule with a typed Required panel asked nothing — the same as pressing the
  page tab (control run). Judged: already safe under round 6's other-page question; pinned by a test.
- **RECORD → fixed:** W4 the landed row under the open Required panel (now rests clear of it); Astra A4 folding
  Manning dropped a typed Required panel unasked (now asks, D3413); Astra A5 the phone pad's unconfirmed figure saved
  then undone (now dropped before the Undo).
- **RECORD, left:** W7(c) Escape does not close the card; W6 the war's modal windows cover the top bar's Undo (a press
  there is a tap outside — asks or closes as the View box does); W9(b) an Undo from Inputs with an Inputs window open
  runs at once (that window is the Inputs page's, not a war form); W18 / W20 the Grid tab after an Undo made under
  Approvals or Balances shows the period's first month, not the changed day.

## The Astra walk (his D3998, one-off)

Astra walked the hard parts as a third walker beside the two Sonnet walkers (order `378-fix/awalk-order.md`, report
`378-fix/awalk-report.md`, its table and 1,512 pictures `%TEMP%/raptor378-astrawalk/Astra-walk.html`; desktop
1536×864 at 125%, phone 402×874 touch). W1 and its Redo PASS at both sizes. Five findings, each reproduced by a
failing test before round 7 fixed it: A1 an untouched or one-box Required panel survives a switch and Apply writes the
old year (the View box too); A2 View keeps a typed figure, Undo drops it; A3 30 Dec 2027 off the right edge; A4
folding Manning drops a typed Required panel; A5 the phone pad's unconfirmed figure saved then undone. Its passes are
not the sign-off (D3998).

## The reads

Three blind reads of `5fdff3f24..4481db26c`, run beside the walk (not after it — the readers stay blind to the walk
either way; any fix gets its own read and re-walk). Reports saved whole in `D:/raptor-work/378-fix/read-*.md`.

- **Fresh Fable, Astra's seat** — R1 (medium, REPRODUCED red by the host, its tests A1/A2): on Approvals an Undo or
  Redo of a step that is not a request (an OIL award, a holiday, an event, a Required figure) switches the period and
  shows nothing, the lit lines lost, and with a typed form asks first. D4006 covers a decision only; the host's work
  order had widened it to any war step — the order's error, not the builder's. Fix: switch under Approvals only for a
  step that changes a request (`lw.cell`). R2 (low, REPRODUCED, its test B): Undo of "+ New period" pressed from another
  period lands on the first period, and now asks first; fix: no switch to a war the step removes. R3 (low, by reading):
  a Redo of "Approve all" across periods shows one of its lines; fix: a line per man. R4 (note): the grid's first
  month trusts a soft focus date outside the period; one-line guard. Tidiness: filed with the round.
- **The batch's standing Fable** — F1 (highest, REPRODUCED red by the host, `378-fix/repro-fable-s-test.tsx`): the
  Required panel stays open across a page change; an Undo pressed on Inputs switches the war's period under it with no
  question (round 4 refused that switch) — and the reading told to him with D4005, "pressed from another page no war
  form is open", is untrue: to correct with him. F2 = fable-a R1; F3 = R3; F4: an untouched panel rides the switch
  holding the old year's days; F5 = R2. Several squadrons: no finding.
- **Fresh Opus** — O1 = R1 (its own failing test, red); O2: `closeWarWork` closes forms before the restore is known to
  apply (a refused restore loses a quiet one-box form), the roll's line for `undo-wire.ts` no longer true; O3: the
  request brought back on Approvals wears no ring (D672's reading (7), D1449); O4 = R4.
- **Fix round 6** (Astra, D3991; order `378-fix/order6.md`): all of the above but the tidiness notes; unit tests only
  while the walkers serve the build. Committed `4cca80275`.
- **Round 6's narrow read** (a fresh Opus, the fix commit only, the shared undo core first — `378-fix/read-opus6.md`):
  N1–N3, REPRODUCED red by the host (`378-fix/repro-opus6.txt`): an Undo of a weekend publish on Edit Schedule
  carries the war's OIL credit cell, so the landing gave a period switch for a step that does not land on the war — it
  closed war windows, could ask the question, could refuse silently, and moved the war's period behind (N2 older).
  Its note: under Approvals, look for a changed request record, not any war cell. **Fix round 8** (Astra, `4fff75792`):
  no switch for a step that does not land on the war; under Approvals a request step means a changed request record.
- **Fix round 7** (Astra, `356acc044`): the walk's findings (§What the walk found).
- **The narrow read of rounds 7–8** (a fresh Opus, `f95cc24b7..4fff75792`, `378-fix/read-opus78.md`): **no findings.**
  Round 8's seven unit tests fail on round 7's code, each for its own reason (its run, `reads/opus78/base8-run.txt`).
  Notes: a comment on the war-window list now untrue for phones (tidiness, filed); the year-end fix leans on a 1px
  padding whose WebKit behaviour no test checks (the phone browser tests run in Chromium) — taken into the re-walk in
  WebKit; the test "Undo landing on Edit Schedule keeps both Required changes" holds today's behaviour, not a failing
  first (W10, already safe). Its own suspicion (Remarks on a placed bid lost under a phone Undo) did not hold — its
  test `reads/opus78/keptwords.read.test.tsx` green.
- **GitHub on `615bf94bb`:** two checks red — `inputs-readers.test.ts` (round 7's Approvals reveal reads the inputs
  and is on none of its lists, D756) and the F3 browser test at 125% on Linux (the set-up's flush position not
  reachable there: the overlap read −0.4). **Fix round 9** (Astra, `378-fix/order9.md`).

## Walk:
