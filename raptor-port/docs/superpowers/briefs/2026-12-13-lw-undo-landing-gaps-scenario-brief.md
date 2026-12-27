# Scenario brief — where a Leave War Undo lands: fix round 5 (chat 378, 13 Dec 26)

You are designing walk scenarios for a change you did not build. Design blind: no other designer's list exists for you,
and do not open any `*-scenarios-*`, `*-report*` or `*-read-*` file under `raptor-port/docs/superpowers/briefs/`, nor
`HANDOFF.md`. Ask what is MISSING — which situations would show this change wrong — never whether the code is right.
Return a numbered list in your final message: each scenario its size (phone 402 wide / desktop 1536 wide at 125%), its
starting state, the steps a person takes, and the EXPECTED line (what the person must see) naming its source — a
ruling's words, "as on the app today", or "RECORD exactly what it shows" where no ruling settles it. A scenario resting
on an open reading is marked "a reading's case", with a case on each side of it. Twenty to forty scenarios, the hard
ones first. Write nothing into the repo.

## The app, in two lines

TALON, a flying-squadron planner. The Leave War is one of its pages: a year grid for a chosen period ("JAN - DEC 26 ▾",
the View box picks another period, e.g. JAN - DEC 27), one row per person (grouped; groups fold; a Manning block of
Required figures above the people, which also folds), one column per day. It has two other tabs: Approvals (requests
waiting for a decision, listed per period) and Balances. The app has one Undo / Redo pair in its top bar, taking back
the signed-in person's own changes from any page. Forms on the war: the bid window, the Required panel (drag over days,
type a figure, "From … on"), Selected days, an award edit, the counter editor, the event form, new period, rename.
Most are windows that stand over the grid; the Required panel and Selected days do not cover the top bar.

## What is changing (round 5 of the fix; rounds 1–4 brought the changed man's row and day into view, D672)

1. **His D4005 (13 Dec 26, People & accounts):** "An Undo or Redo of a Leave War change in another period, pressed
   while a Leave War form holds typed work, asks 'Discard what you typed?' first, as the View box does: Keep editing
   undoes nothing, Discard switches the period and shows the change." Redo as well as Undo — confirmed by him. Told to
   him as readings: "typed work" counts as the View box's own question counts it — two changed boxes; a form with one
   changed box closes quietly, as at the View box (D3349, D3613); the Required panel counted like any war form; phone
   and desktop alike; pressed from another page no war form is open, so nothing changes there. Until now the step ran
   quietly, the period unchanged, only "Undid: …" said.
2. **His D4006 (13 Dec 26, Leave War):** "On Approvals, an Undo of a decision whose request lies in a period not in
   view switches Approvals to that period and shows the request as it now stands; 'Discard what you typed?' comes
   first only where a form holding typed work is open over Approvals." Readings: Redo the same (not yet told to him —
   a reading's case); the request brought into view in its period's list, Approvals staying the tab in front — told to
   him; the decided lines of the period left stop showing as decided, as at any change of the dates (D1421) — told to
   him; Balances unchanged: pressed on the Leave War while Balances is up, nothing moves — told to him.
3. **Three faults a walk found** (fixed now): F1 — on the phone, an Undo of a bid placed in another period (13 Sep
   2027, from JAN–DEC 26) landed on the right year and man but the wrong month (15 Feb; Redo 17 Apr); desktop was
   right. F2 — with Manning folded, an Undo of a Required figure (11 Mar 2026) pressed while JAN–DEC 27 was shown
   landed on January, not March; with Manning open it was right. F3 — desktop at 125%: a row resting exactly against
   the bottom scroll strip (wholly visible, to a fraction of a pixel) jumped 66 px on Undo; one pixel clear, it stayed.

## Rulings that apply

- D670 / D672 (8 Oct 26): Undo and Redo, everywhere, leave the screen where it is when what they change is in view,
  moving to the change only when it is out of view.
- D3413 (People & accounts): no press loses or mislays typed work in an open form without asking "Discard what you
  typed?" first; D4005 narrows its "where the form stays open, nothing is asked" for the case above.
- D3349, D3613: a form with one changed box closes quietly at the View box; two or more ask.
- D1421: changing the dates on Approvals drops the "decided" look of lines just decided.
- D1449: a day brought into view on the war wears the Leave War's cyan ring.
- D3610: Balances keeps its search and view; an Undo pressed on another page brings the war forward on the Grid at the
  day undone.

## The job's records

The backlog item `[LW-UNDO-LANDING-GAPS]` in `OUTSTANDING.md` (read it whole: it lists the cases NOT in this round —
F4 a day window over the name, F5 turning the phone, the weekday rule, X8, X9, the foot note, the OIL tracker; you may
add a scenario that checks one of them is no worse, marked so). No `Look only` rows name it. The earlier round's evidence
sheet, `raptor-port/docs/handpass/2026-12-12-lw-undo-row.md`, shows how the walk ran (you may read its scenario list
and results; not its fix-round sections).

## What not to report

A problem that lives only in data already stored (the demo data) is not a finding, provided new data would be handled
correctly. Sign in as `ad` / `a` (an admin who schedules). Do not design scenarios for a scheduler who is not an admin
(D785).
