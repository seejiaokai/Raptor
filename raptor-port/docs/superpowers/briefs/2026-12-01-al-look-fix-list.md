# [AL-LOOK] the merged fix list after the walk and the three code reads (host, chat 229, 1 Dec 26)

The host's combination of the walk's five faults (`raptor-port/docs/handpass/2026-12-01-al-look.md`) and the three
blind code reads (`2026-12-01-al-look-code-read-{astra,opus,fable}.md`). Every item is fixed red-first: its failing
test is written and seen red before the fix — a claim nobody can make fail is reported back, not fixed. Readings go to
him, not into code.

## Being fixed (the fix helper started 09:00 on these)
- **W1** — an emptied cockpit seat's mark lands on the neighbour on View-only Sched and the week's look back (walk fault 1).
- **W2** — an emptied store place and the board's cleared area / area time draw a solid line while waiting (walk fault 2).
- **W3** — one changed in-time line marks the whole block, the red note under it too (walk fault 3 = Astra 4 = Opus F1 =
  Fable F2 case A): the mark goes on the changed line only, worked out once per wave and only when the wave's key is marked.

## To fix next, in this order
1. **The missing-time outline hides the amendment mark on the board** (Astra 2 = Opus F5 = Fable F1): the board's
   `.alemp` rules carry `:not(.tg-miss)`; let the background line sit inside the inset outline, the outline outermost,
   grey and red unchanged — as the week already does.
2. **The sim crew-name change alters a draft day's change count** (Astra 7; Opus found the published-day count neutral):
   on a never-published day, a sim label edit and a crew-name edit must still count as two. Reproduce first; if red,
   keep separate draft edit tracking and map `.who` onto the label key for published-day marking only.
3. **Hinted boxes on the board lose their older dot** (Astra 3 = Opus F3): the sim label, a Ground item name, a duty
   block label, the day-note box, R or B showing a suggestion or the standby dash — waiting line, newest line, then the
   older dot, the hint kept in its own colour (D3018, D3020).
4. **A cleared area on a read-only board or a board look-back draws no strip, so no mark** (Opus F2): draw it when
   `goneAttr` answers for the area or area time; never in OIL mode (D3019).
5. **Read-only faces draw nothing for an emptied Common Programme sub-line or an emptied public block note** (Opus F6 =
   Fable F3): emit the empty marked element when `goneAttr` answers (as `plRmk` does) — D3018: any box an amendment
   empties keeps the short mark.
6. **Stores chips look the same newest and older** (Opus F4): an older stores change is colour only — the chip's own edge
   (D2618).
7. **Removed extras can vanish without a mark** (Astra 1): `rowGone` / `upto` stop at the first unmarked place and stop at
   16 — find every marked empty place of the list once per paint, no fixed limit.
8. **The cleared area on the working board may draw two marks** (Fable F5): the underlined grey dash and a 34px line —
   picture it; keep one (the week's: the underlined dash).
9. **The waiting marks scan the amendment list per cell** (Astra 8): reproduce with a count; if so, work the next
   amendment number out once per day per paint.
10. **A re-filed request loses its colour once a later amendment freezes it** (Astra 5; a known gap): carry the
    request's identity across the issued snapshots up to the version on screen, once per day and version — only if it
    is a contained change; otherwise list it.

## Readings for him (not code)
- R1–R6 of the walk's sheet; plus: the sim row's label and typed crew name share one mark (Astra 6, Fable F4, the
  builder's Q4); a deleted last in-time line — a deleted row (no mark, D3012) or an emptied place (a mark, D3018)
  (Fable F2 case B); an older late request's board pill shows nothing (Fable F6 = R4).

## Tidiness (filed, not fixed — D489)
The long `:not()` chain repeated about seven times and already drifting (one class on version labels would serve);
the underline declaration repeated about eight times; `.algone::after` copying `.seat::after`; `upto` repeating
`rowGone`; `alAttr` asked twice per box; comments saying the board's strip is built outside the swap (it is inside);
`board-html.ts gap()` emitting two `title` attributes when marked (the "tap or drop a puck" hint lost); the unexplained
16; `.seat[data-alp]{position:relative}` likely dead.
