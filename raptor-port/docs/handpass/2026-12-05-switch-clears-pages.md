# Evidence sheet — his D3316–D3318: every other page's filter and search clear at a change of squadron (chat A284, 5 Dec 26)

Branch `claude/squadron-switch-filter-clear-0b5a3c`. The change: `src/ui/squadronchange.ts` (new), `InputsPage.tsx`,
`QualsPage.tsx`, `LogicPage.tsx`, `leavewar/ui/BalancesPage.tsx`, `Shell.tsx` (search `D3316`); its test
`src/ui/msq-switch-clears-pages.test.tsx` (8 cases failed before the change, 4 "what stays" cases passed before and
after). Backlog: `[USERS-SWITCH-CLEARS-FILTER]`. The drawing of record: `docs/mock/2026-12-05-switch-clears-pages/`
(pictures 4, 8, 11, 14, 17, 20, 23, 26 — the "proposed"; 11 and 14 drew Quals back on Pilots, which D3318's G changed to
"tab kept"). Admin → Users (D3315, D3319) was checked on its own (`2026-12-05-users-switch-clears.md`); here only as a
page moved between.

## 1. The tier (§5) — WALK
1. Money / who counts as present — NO: the filters narrow lists on screen; no count, no OIL is read from them.
2. The published record — NO.
3. Saved data — NO: every cleared value is the open page's own state, never stored. The Inputs "Default window"
   editor now shuts at a change, so a draft typed for 142 can no longer be saved as 149's look-ahead — the change
   removes a wrong save, adds none.
4. A shared drawer — YES: one new shared piece (`useSquadronChanged`) read by four pages, and the week's three search
   boxes wiped from the shell — several pages and openers into one rule.
5. A new gesture or mode — NO new control.
6. A new surface — YES (a new kind of row): Quals' "No WSOs in 150" line on an empty tab (his words, D3318).
7. Roles — NO: `perms.ts` untouched; each page keeps the squadron it already showed.
8. The warning list — NO: Logic's filter only narrows what the page lists.
→ **WALK.** New to his eye (D1625): only the "No … in 150" line — its words his (D3318), its family reviewed by a fresh
Fable (D2441, §14); its place the table's own heading row; shown at his look. No security read (D1411).

## 2. The rulings that apply, in the app's words
| Ruling | What it says | Checked on the running build |
|---|---|---|
| D3316 | Every page's filter and search clear when the squadron it shows changes | (walk) |
| D3317 | Never kept per squadron — 149 → 142 → 149 opens 149 whole | (walk) |
| D3318 | The page and its tab stay (Quals' seat tab, Balances / Days taken, Inputs' List / Calendar); a page that did not change squadron keeps its filter; an empty tab says "No WSOs in 149"; A–E cleared as drawn, F stays, G kept | (walk) |
| D3315, D3319 | Admin → Users — built and checked before | seen in passing |
| D2627, D2403 | A pick ends Logic's and Quals' edit mode; a window open closes or refuses | (walk — "mid-edit") |
| D2252, D2381 | A View holder never reaches another squadron's Inputs, Quals, Logic, Leave War | (walk — Ranger) |

## 3. The scenarios
(to fill: Astra's and Fable's lists, combined)

## 4. The roll-call (§6, §2a) — each page's filter and search at a change of the squadron it shows
| # | Place / opener | Expected (has it / must not, because…) | SHOW | USABLE | PAINTED |
|---|---|---|---|---|---|
| P1 | Inputs List: Person, Type, search, the dates | has it — as a fresh page, the new squadron's look-ahead (A1) | | | |
| P2 | Inputs Calendar: the same three boxes | has it — they are the List's boxes | | | |
| P3 | Inputs, phone: the Filters panel and its count | has it — the count gone, the panel shut | | | |
| P4 | Inputs: the dates' calendar and the "Default window" editor, open at the change | has it — shut (a reading: "as fresh") | | | |
| P5 | Quals: the filter box | has it (B) | | | |
| P6 | Quals: Pilots / WSOs / Personnel / All | must not change — tab kept (G) | | | |
| P7 | Quals: an empty tab on the new squadron | has it — "No WSOs in 150" | | | |
| P8 | Logic: the search, the Filter and its menu | has it — back to All, menu shut (C) | | | |
| P9 | Balances: "Find a person" (desktop box; phone magnifier) | has it — emptied, folded on a phone (D) | | | |
| P10 | Balances / Days taken | must not change (F) | | | |
| P11 | Edit Schedule, View-only Sched, the Scheduler Board: the search box | has it — words and all (E) | | | |
| O1 | The top bar's squadron picker (desktop) | has it | | | |
| O2 | The ☰ menu's picker (phone) | has it | | | |
| O3 | A bell line bringing another squadron | has it | | | |
| O4 | A pick made on another page, then the page opened | has it — whole when opened | | | |
| O5 | His own move at midnight | has it — no door yet (Transfer, D2659): carried by the unit test | | | |
| O6 | The member-view switch | a reading — the pages whose squadron changes clear, Logic and the week do not | | | |
| N1 | A re-draw on one squadron (a save, Undo of a change on it) | must not clear | | | |
| N2 | A pick of the squadron already in view | must not clear | | | |
| N3 | A pick refused ("Not saved") | must not clear | | | |

## 5. The door check (§3) — not applicable (no new gesture)

## 6. The sizing lines (§7.0, `walk-ledger.md`)
1. **Type:** D (one rule — "clear at a change of the squadron the page shows" — drawn by five pages, each by its own
   code: the classic "never wired up") with C's outcome change on existing controls (the pick, the bell, the ☰ menu) and
   a small B (Quals' "No … in 150" line, a new kind of row).
2. **What only a walk could find:** a page whose real squadron change reaches it by a route the unit test does not drive
   (the unit test calls `pickSquadron` and `enterSquadron` directly; the app's picker, ☰ menu and bell go through the
   guard rail first); a page kept mounted out of sight (the Leave War, the Tracker) versus one drawn afresh (Inputs,
   Quals, Logic); the uncontrolled week boxes on the board and the two week pages; a frame of the new squadron drawn
   narrowed; the phone's Filters panel and its count, the Balances magnifier's fold; the tab kept on each page; the
   empty-tab line's place and look; the "mid-edit" pick on Quals and Logic.
3. **The ledger:** type D walks found faults every time; the nearest walk is A278's D3315 (Users: 26 steps, two Opus
   walkers, 286 pictures, nothing found in the app — two faults of the walk's own making, the WebKit saved-world trap
   among them, now fixed in its driver `scripts/handpass/n278/sc-lib.mjs`).
4. **The walk chosen:** (filled once the two scenario lists are combined) — two Opus walkers, desktop Chromium at 1.25
   (1536×864) and phone WebKit 402×874 by touch, one frozen build, under the checks lock, the driver copied from
   `n278/sc-lib.mjs`. Carried by a test, not walked: his own move at midnight (no door yet — Transfer, D2659).
5. **After the walk:** its row in the ledger.

## 7. The drawing check
(to fill)

## 8. The walk
(to fill)

## 9. The re-walk after any fixes

## 10. The cases carried by a test

## 11. The break tests

## 12. Errors seen

## 13. What was NOT walked, and why

## 14. The model reads, and the words review

## 15. What the walk and the reads found, and each disposition

## 16. The gate counts

## 17. His look, and the Walk line
