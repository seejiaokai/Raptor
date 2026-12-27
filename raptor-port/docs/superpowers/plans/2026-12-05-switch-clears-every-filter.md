# Every page's filter and search clear at a change of squadron — the inventory (his D3316, 5 Dec 26)

Chat A278. His D3316 ("B2 … each sqn is separated"): every page's filter and search clear when the squadron in view
changes, as Admin → Users' do (D3315); **each page drawn for him before it is built.** Item: [USERS-SWITCH-CLEARS-FILTER].
Admin → Users itself (D3315) is built on `claude/squadron-switch-filter-clear-0b5a3c`.

## How a change of squadron reaches a page (read from the code, 5 Dec 26, batch at `c9bfd9e7e`)

`enterSquadron` (state/store.ts) → `switchUnit` → `enterWeek`, which already clears the highlight chips and the week's
search state (`view.clearOtherHL`), the armed seat, the changes window and Insights' "Show all"; the Leave War's world is
swapped in place (no remount); a page not offered for the squadron is left for View-only Sched. Quals, Logic, Inputs,
Help and Admin are drawn only while current, so a pick made ON one of them keeps its component state; the Leave War and
the Tracker stay mounted once visited. `pageUnit('own')` follows a pick only for a master admin, or a Plan holder in the
admin view; a View holder is sent to View-only Sched (its own pages unmounted).

## What carries over today (each to draw, before and after)

| # | Page / control | State | Today at a change of squadron |
|---|---|---|---|
| 1 | Edit Schedule, View-only Sched, Scheduler Board: the search box (`#searchE`, `#searchV`, `#searchB`) | `SEARCH` (view.ts), boxes uncontrolled | the state clears, the box KEEPS the typed words — nothing lit (a mismatch as it stands) |
| 2 | Inputs (List and Calendar): Person, Type, Search | `InputsPage` useState | carries over; a 142 man left in Person empties 149's list |
| 3 | Inputs List: the date window (From–To, look-ahead / All) | `range` useState | carries over, not re-seeded from 149's look-ahead |
| 4 | Quals: the filter box; Pilots / WSOs / Personnel / All | `qSearch`, `qSeatView` | carries over |
| 5 | Logic: the search; the filter (All / Warnings / Advisories / Notes / Fired this week) | `LGQ`, `LGF` | carries over |
| 6 | Leave War → Balances: Find a person; Balances / Days taken | `q`, `searching`, `view` | carries over while Balances is up |
| 7 | Inputs Calendar, a day's "+ people" picker highlight | `pickHi`, `pickGrp` | unclear |

## Already clear today (nothing to build)

The week's highlight chips (all three surfaces), the armed seat, the changes window, Insights' Show all, Leave War
Approvals' filter, the Tracker's Find event (when the Tracker moves), the SANS calendar's one-man highlight.

## Readings to put to him with the drawings (not settled by his words)

- Is a page's **view choice** a filter? Pilots / WSOs / Personnel / All on Quals and Balances / Days taken narrow or
  switch what is shown — recommendation to draw: Quals' seat switch is a filter (it narrows the list), Balances / Days
  taken is a view (it shows the same people another way) and stays.
- **Folds** (the Leave War's folded groups, the highlighter fold) and **view choices** (Inputs' tab, month shown,
  Medical's "as of" date, the bell's Show chips — his saved choice) are not filters: left as they are.
- The **member-view switch** changes `pageUnit('own')` but not the squadron in view: not a change of squadron, left.

## Build notes (when drawn and approved)

Copy the Users pattern — hold the squadron the state was drawn for, compare while drawing, clear in the same draw:
Quals already holds one (`wordsSqn`), Inputs one (`pinWas`); Logic and Balances need their own. The week boxes: wipe
the three inputs where `clearOtherHL` runs at `enterWeek` (as interactions.ts's blank-click clear does).
