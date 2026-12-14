# Scenario brief — an Undo on the Leave War brings the man's row into view too (chat 370, 12 Dec 26)

You are designing walk scenarios for a change you did not build. Design blind: no other designer's list exists for you.
Ask what is MISSING — which situations would show this change wrong — never whether the code is right. Return a numbered
list in your final message: each scenario its starting state, the steps a person takes (phone or desktop named), and the
EXPECTED line (what the person must see), plus any reading of the rulings a scenario rests on, marked as a reading.

## The app, in two lines

TALON, a flying-squadron planner. The Leave War is one of its pages: a year grid, one row per person (grouped: pilots,
WSOs, categories; groups can be folded), one column per day; rows hold leave, OIL, medical and other entries. The app has
one Undo / Redo pair in its top bar, taking back the signed-in person's own changes from any page.

## What is changing

When Undo or Redo takes back a Leave War change, the app brings the change into view only if it is out of view (his
rulings D670 and D672: "Undo and Redo, everywhere, leave the screen where it is when what they change is in view, moving
to the change only when it is out of view"). Today that check looks only at the day's COLUMN: if the column is off screen
the grid slides sideways to it. It never looks at the man's ROW. On a desktop the page opens at its top, so an Undo
pressed on another page (Inputs, say) for a change to a man far down the grid brings the Leave War forward on the right
day, but his row is below the bottom of the window: the change undone is not shown. On the war itself, if he has
scrolled down or up away from the row, the same.

The change: the man's row is also brought into view when it is out of view (above the pinned date row, or below the
bottom of the window), and the screen does not move up or down when his row is already in view. The sideways rule is
unchanged. Changes with no man (a public holiday or an event on the Event rows; a Manning figure) move nothing up or
down.

Which man: the one whose day the step changed — a leave bid, an approval, a move, a delete, an OIL award on his row; for
an entry filed for several people (a group leave or course), the first of them.

## Rulings that apply (read each before designing)

- D670 (8 Oct 26): on the Leave War, Undo and Redo leave the grid where it is when the day they change is on screen; jump
  only when it is out of view. Its reading (1): "in view" means the day's column is drawn and wholly between the frozen
  names and the right edge.
- D672 (8 Oct 26): the same, everywhere in the app.
- D3610 (11 Dec 26, the job [LW-RETURN-KEEPS-SEARCH]): within one squadron Balances keeps its search and view; back from
  another page the war reopens on Balances only if he left from it; "an Undo pressed on another page brings it forward on
  the Grid at the day undone".
- D1449: a day brought into view on the war wears the Leave War's cyan ring (the bell's and Approvals' jumps).
- The war's groups fold (a folded group's people have no rows drawn); SANS men are off the war unless "+ SANS" is on.
- On a phone the grid zooms by pinch (0.4 to 1.4 of normal); a day panel opens from the foot when a date heading is
  tapped; windows (the bid window, the person window, Grades) can stand over the grid.

## The job's records

The backlog item [LW-RETURN-KEEPS-SEARCH] in `OUTSTANDING.md` (where this was found: chat 358's re-walk, "an Undo from
another page brings the day's COLUMN into view, not the man's row — the desktop page opens at its top, so a row far down
is out of sight"). No `Look only` rows name it.

## What not to report

A problem that lives only in data already stored (the demo data) is not a finding, provided new data would be handled
correctly. Do not report code review; design scenarios a walker runs in the real app, phone (an iPhone-sized 402 wide)
and desktop (1536 wide at 125%).
