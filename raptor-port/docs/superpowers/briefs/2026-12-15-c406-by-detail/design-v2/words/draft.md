# The new history lines — the host's draft words (chat 414, 15 Dec 26)

For [DRAFT-COUNT-HANDOVER]'s revised design (`D:/raptor-work/414/design/design.md` §5.1). These changes write no
history line today; each will get one. A line shows in the changes window (and, where keyed to a box, lights that box's
gold dot and leads its History bubble). Each line is new on screen, so its words go to the owner as a picture first.

The app's existing lines these copy (in `raptor-port/src/state/changelines.ts` and `raptor-port/src/ui/board.ts`):
- an input's red box: `‹who› · ‹what› ‹dates› · red box`, its change shown `off → on`
- an input's information only: `‹who› · ‹what› ‹dates› · information only`, shown `no → yes`
- "Sort all": `Every section on ‹Mon› sorted`
- a plan made: `Plan "‹name›" created — a copy of the day as it stood`

| # | Change | Draft words (as the window shows them) | Example |
|---|---|---|---|
| L1 | Red box on or off — a flying line's jet, a programme item, a duty row, a sim row, a typed ground row | `‹the row's name› · red box` with `off → on` or `on → off` | `VL BFM · red box   off → on` |
| L2 | "Info only" on or off — a programme item, a typed ground row | `‹the row's name› · information only` with `no → yes` or `yes → no` | `SODB · information only   no → yes` |
| L3 | A row moved by ▲ / ▼, or a row, line, jet, note or wave dragged to a new place in its list | `‹the list› · order changed` | `Wave 2 · order changed`; `Duties · order changed`; `Ground · order changed` |
| L4 | A section's ⇅ Auto sort | `‹the section› on ‹Mon› sorted` | `Ground on Mon sorted` |
| L5 | A saved plan renamed in Manage plans | `Plan "‹old name›" renamed "‹new name›"` | `Plan "Wx backup" renamed "Low cloud"` |
| L6 | A saved plan deleted in Manage plans | `Plan "‹name›" deleted` | `Plan "Low cloud" deleted` |

Not new words: a calendar note moved to another day now also shows on the day it left (its existing line); a man
dragged to another day on the week gets the existing "put on …" line on the day he reaches.

Choices in the draft:
- L1 and L2 reuse the input's own words exactly, so a red box reads the same whatever row it is on.
- L3 names the list, not the row, because the design records only which list changed, with no before and after.
- L4 follows "Sort all"'s own line, one section instead of every section.
- L5 and L6 follow the plan-made line.
