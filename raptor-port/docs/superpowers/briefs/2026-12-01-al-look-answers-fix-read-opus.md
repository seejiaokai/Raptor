FIX-READ-Opus — narrow read of commit 34c87301b ([AL-LOOK] words inside the puck; no mark in the board's OIL view)

Verdict: both fixes are right and complete. 0 findings (no concrete failure found). Two notes below, neither a defect.

## Fix 1 — the words inside the puck (saidIn)

Coverage. Every place that put the words beside a man's puck now uses `saidIn` instead. Checked by listing every
`alSaid(` and every `alAttr(` call in src/ui:
- the five puck-seat builders are all converted: html.ts slotCell (week cockpit seats, View-only Sched both faces,
  a look back) and lSeat (week sims, desks, Ground and Common Programme), board-html.ts Common Programme seat, sbSeat
  (desks, sims, ground rows, `.xN` overflow via sbMore, group rows via sbGroupPeople → sbSeat) and sbSlot (cockpit).
- every alSaid call left is on an emptied place with no puck (slotCell's `+ kind` box and `.algone`, goneTail,
  goneSpots, the board's emptied cockpit `sbSlot` lines 985–986 and line 566) — correct to keep alSaid there.
- every other alAttr call is a text box, a label `.itxt`, the Traffic word or the remarks cell — no puck inside.
- the next-week peek (peek.ts) draws its own plain pucks with no marks; the Unavailable / Personal Inputs pucks carry
  no seat `al` (their waiting mark is the name box's, unavMarkAtt); the ALL AVAIL window draws no marks. Nothing missed.

`saidIn`'s assumption. puck() has exactly three returns: `''` (no person shown), the sentinel `…<span class="nm">…</span></span>`
and the person `…${qchip}</span>`; both non-empty ones end with the puck's own closing tag, so the slice puts the words as
the puck's last child. The `''` case falls to `pk+w` = the words alone — the same output as before the fix (puck '' +
alSaid beside it), so no regression; it is only reachable from slotCell's `if(id)` without a PEOPLE check (stale id).
No caller passes anything but a puck() result.

What reads a puck's children or text — none disturbed:
- `.alsr` is `position:absolute;1px;clip` — out of the inline-flex flow, so `.nm` ellipsis, the qualification chip,
  puck width/height and the corner mark are unchanged; `.puck` has no `position`, but the clipped 1px box at its
  static position adds no scroll extent.
- CSS: no `.puck > :last-child`, `:empty`, `:only-child` or sibling selectors on puck children; `.puck *` only sets
  user-drag:none.
- drag ghosts (drag.ts 630, 902) clone the puck, words included — invisible (clipped) and drag.test 463's
  `ghost.textContent === puck.textContent` still holds by construction.
- the OIL placeholder tap (board.ts 1561) reads `PEOPLE[...].cs` first; `phb.textContent` is only a fallback, and in
  the OIL view there are now no words anyway.
- oilmode.ts 1092 reads `[data-oilitem]` text (an item's name, not a puck); schedule-tab.ts 177 and dayswap compare a
  control's text / markup between two fresh renders of the same state — consistent.
- tests reading a puck's text (quals.test 525, geometry.spec 5593 `.rpuck .puck`) read roster or Quals pucks, which
  never carry an amendment attribute.

## Fix 2 — no amendment attribute in the board's OIL view

Right and reaches every board builder a placeholder can fall through to in the mode:
- Common Programme: guarded; the OIL list (oilRowPeople drops blanks and repeats) can shift `k`, so dropping the mark
  is the right fix. The shifted `k` still feeds `data-slot`, but `ro` is mvRO, true in the mode (board.ts 106/116/425),
  so no data-slot / data-drag is drawn there — no stale address reaches a handler (and drag.ts 215 refuses drags in the
  mode anyway).
- sbSeat: guarded; it is the one path for desks, sims, ground rows and group rows in the mode (each maps oilRowPeople
  → sbSeat with the row's `base` key, which before the fix would have read the row-level `base` mark for a placeholder).
- sbSlot (cockpit) needs no guard: in the mode every PEOPLE id, placeholders included, goes to oilSeatHTML (line 962),
  and placeholders are refused on cockpit seats regardless.
- The week has no OIL view (oilModeOn is the board's OILDAY only); D3019 is the board's — the week rightly keeps marks.

What dropping `al` drops: only the seat's data-al* / title attributes and, through saidIn, the words — the OG corner tag
is part of the same attribute and is correctly gone too (an ordinary man in the mode, via oilSeatHTML, never carried it).
It does not touch data-slot, data-drag, the late / LATE marks (row-level, lateRowCls) or the OIL count chip (deco.chip /
oilDeco.chip are emitted after the puck as before). Leaving the mode redraws with the mark and words (the new test pins it).

## Notes (not findings)
1. Test reach: the new D3019 test exercises only the Common Programme placeholder; the sbSeat guard (an ALL AVAIL on a
   desk, sim or ground row, changed in an AL, viewed in the OIL view) has no test of its own. The code is right; a second
   case in al-spoken.test.tsx would pin it.
2. The drag ghost appended to body carries the hidden words with no aria-hidden — it already carried the callsign the
   same way, so this adds nothing a screen reader did not already meet mid-drag. Not worth a change.
