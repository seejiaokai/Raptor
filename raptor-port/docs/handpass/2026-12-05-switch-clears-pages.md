# Evidence sheet — his D3316–D3318: every other page's filter and search clear at a change of squadron (chat A284, 5 Dec 26)

Branch `claude/squadron-switch-filter-clear-0b5a3c`. The change: `src/ui/squadronchange.ts` (new), `InputsPage.tsx`,
`QualsPage.tsx`, `LogicPage.tsx`, `leavewar/ui/BalancesPage.tsx`, `Shell.tsx` (search `D3316`); its test
`src/ui/msq-switch-clears-pages.test.tsx` (8 cases failed before the change, 4 "what stays" cases passed before and
after). Backlog: `[USERS-SWITCH-CLEARS-FILTER]`. The drawing of record: `docs/mock/2026-12-05-switch-clears-pages/`
(pictures 4, 8, 11, 14, 17, 20, 23, 26 — the "proposed"; 11 and 14 drew Quals back on Pilots, which D3318's G changed to
"tab kept"). Admin → Users (D3315, D3319) was checked on its own (`2026-12-05-users-switch-clears.md`); here only as a
page moved between.

## 1. The tier (§5) — WALK
**Answered again from the merged code (11 Dec 26, chat 344's helper, `6fe3e1e29` — this branch with the multi-squadron
batch `3795ae026` brought in):** the eight answers below stand. The batch adds the guard rail's card "Discard what you
typed?" in front of a pick (D3349, D3364, D3413) — it decides whether a pick happens, never what a page keeps once it has
happened, and a filter or search box is never a form it asks about (D3364); no question turns YES. The brief for this
job asks the code reads as well (Astra, a fresh blind Opus, a fresh blind Fable — his standing call for the
multi-squadron build), so they run as on a FULL check.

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
| D3349, D3364, D3413 | "Discard what you typed?" before a pick with typing in a form; Keep editing keeps the squadron; a filter or search box is never such a form | (walk) |

## 3. The scenarios
Designed blind on an exported copy of `6fe3e1e29` (11 Dec 26): GPT-6 Astra (A1–A36) and a fresh Fable (F1–F44), each
blind to the other, their lists whole in `docs/superpowers/briefs/2026-12-11-switch-clears-pages-scenarios-astra.md` and
`…-fable.md`; combined by the host into 26 walk steps, the plain-user round among them, with each set-aside's reason:
`docs/superpowers/briefs/2026-12-11-switch-clears-pages-scenarios-combined.md`.

## 4. The roll-call (§6, §2a) — each page's filter and search at a change of the squadron it shows
| # | Place / opener | Expected (has it / must not, because…) | SHOW | USABLE | PAINTED |
|---|---|---|---|---|---|
| P1 | Inputs List: Person, Type, search, the dates | has it — as a fresh page, the new squadron's look-ahead (A1) | YES (WA1, both) | YES (WA11) | YES — 149's rows, its own 11 → 18 Dec; back on 142 its 11 Dec → 1 Jan |
| P2 | Inputs Calendar: the same three boxes | has it — they are the List's boxes | YES (WA2) | YES (WA11) | YES — Calendar kept; the month he was on kept (RECORD) |
| P3 | Inputs, phone: the Filters panel and its count | has it — the count gone, the panel shut | YES ("Filters3" → "Filters", WA1 p) | YES (WA11) | YES — neighbours unmoved (WA10) |
| P4 | Inputs: the dates' calendar and the "Default window" editor, open at the change | has it — shut (a reading: "as fresh") | YES (WA3) | YES — two boxes changed ask "Discard what you typed?" first; Keep editing keeps 142 and its filters (D3413) | YES — 149's window unchanged, 142's old one kept |
| P5 | Quals: the filter box | has it (B) | YES (WA4, four tabs, both) | YES (WA11) | YES |
| P6 | Quals: Pilots / WSOs / Personnel / All | must not change — tab kept (G) | YES (WA4) | YES | YES |
| P7 | Quals: an empty tab on the new squadron | has it — "No WSOs in 150" | YES — each tab's line on an empty 150 (WA4) | NO-because a line, nothing to press | YES — right under the pinned heading, measured both devices; drawn in the heading's capitals ("NO WSOS IN 150") — a look point |
| P8 | Logic: the search, the Filter and its menu | has it — back to All, menu shut (C) | YES (WA5, each filter, the menu left open once) | YES (WA11: the menu shut by a tap outside, Escape, a second press) | YES — 149's whole list |
| P9 | Balances: "Find a person" (desktop box; phone magnifier) | has it — emptied, folded on a phone (D) | YES (WB1, both; re-walked on the fix) | YES (WB15) | YES — 149's 10 people |
| P10 | Balances / Days taken | must not change (F) | YES while Balances stays on screen (WB1) | YES | NO-because leaving the Leave War for another page and coming back opens it on Grid with Balances' default view, with no pick at all (WB2's control) — older navigation, a reading for his look |
| P11 | Edit Schedule, View-only Sched, the Scheduler Board: the search box | has it — words and all (E) | YES (WB3, all three, both) | YES (WB15) | YES — nothing lit |
| S1 | The SANS calendar's Highlight (the plan's "already clear") | has it — never kept per squadron (D3317) | MISSING → fixed: kept across 142 → 149 → 142 made off the SANS tab (all three code readers; reproduced on screen, both devices), now let go | YES | YES (re-walk, both devices) |
| O1 | The top bar's squadron picker (desktop) | has it | YES (WA1–WA10, WB1–WB15) | YES | YES |
| O2 | The ☰ menu's picker (phone) | has it | YES (every phone lot) | YES | YES |
| O3 | A bell line bringing another squadron | has it | YES (WB4 — the Raven line, four pages) | YES | YES; a 142 line clears nothing |
| O4 | A pick made on another page, then the page opened | has it — whole when opened | YES (WB2, WB5) | YES | YES — from the first frame |
| O5 | His own move at midnight | has it — no door yet (Transfer, D2659): carried by the unit test | MISSING-by-door — carried by `msq-switch-clears-pages.test.tsx` (the grade list's case) and `msq-users-switch-clears.test.tsx`, which call the entry directly | — | — |
| O6 | The member-view switch | a reading — the pages whose squadron changes clear, Logic and the week do not | Saber on 149: the switch keeps him on 149 as "View only", View-only Sched and Help offered, its box kept (WB8) — no own page moves, nothing to clear; a Plan holder's switch not walked | — | — |
| N1 | A re-draw on one squadron (a save, Undo of a change on it) | must not clear | YES (WA8: an input added, Undo, Redo, the bell, a resize) | YES | YES |
| N2 | A pick of the squadron already in view | must not clear | YES (WA8) | YES | YES |
| N3 | A pick refused ("Not saved") | must not clear | YES (WB12, `?savefail`) | YES | YES |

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
4. **The walk chosen (11 Dec 26, on `6fe3e1e29`):** the combined list's 26 steps (§3) — two Sonnet 5.5 walkers (D3362),
   A (WA1–WA11: Inputs, Quals, Logic) and B (WB1–WB15: Balances, the week's boxes, the routes, the roles), each on both
   devices — desktop Chromium started at 1.25 (1536×864) and phone WebKit 402×874 by touch — on one frozen build,
   under the checks lock; their scripts in `scripts/handpass/f344/`, over the libraries of `c299/` and `n278/`.
   Carried by a test, not walked: his own move at midnight (no door yet — Transfer, D2659). The rest set aside, each
   with its reason, in the combined list's last section.
5. **After the walk:** its row in the ledger.

## 7. The drawing check
The drawing (`docs/mock/2026-12-05-switch-clears-pages/`) drew states, not a new screen: no part list was made for it
(no new control, no moved part). The walk's pictures were compared by eye with its "proposed" pictures for each page; the
one departure is the one he ruled — Quals' tab kept (D3318's G), not back to Pilots as pictures 11 and 14 drew it.

## 8. The walk
11 Dec 26, the frozen build of `6fe3e1e29` (bundle `index-DBquTf-K.js`), under the checks lock. The host's probe first
(`scripts/handpass/f344/f344-host-probe.mjs`: Inputs, Quals and Logic clear at a pick, both devices; its traps went into
the walkers' brief). Two Sonnet 5.5 walkers (D3362), each on desktop Chromium started at 1.25 (1536×864) and phone WebKit
402×874 by touch, every set-up by presses in its own fresh profile: A — WA1–WA11 (`f344/fa-*.mjs`), B — WB1–WB15
(`f344/fb-*.mjs`, its worlds made by presses: Hunter Plan of 149, Ranger View of 149 and 150, Raven and Osprey posted out
by Kestrel, an empty 150). Their reports whole: `docs/superpowers/briefs/2026-12-11-switch-clears-pages-walk-a.md`,
`…-walk-b.md`; pictures in the chat's D folder (`D:/raptor-work/344/filter/walk/`, D3391), the deciding ones in
`docs/handpass/kept/2026-12-11-filter-clear/`. The host opened the deciding pictures (Inputs 142 narrowed and 149 whole;
Quals' "No WSOs in 150" on the phone; Balances on 149 with Days taken; the SANS calendar before and after the fix).
Every lot: 0 console errors, 0 page errors, 0 4xx.
- **PASS:** WA1, WA2, WA4, WA5, WA8, WA9 (first frames: no frame of 149 narrowed), WA11; WB1, WB3, WB4 (the Raven line),
  WB5, WB6, WB10, WB11, WB12, WB15 (bar the two below).
- **PASS with RECORDs:** WA3 (no card with one box of "Default window" changed — the draft dropped; two boxes ask;
  Keep editing and Discard as ruled); WA6 (Quals and Logic edit mode end at a pick, no card; Logic's numbers save as
  typed, nothing of 142 reached 149); WA7 (desktop: the card, Keep editing, Discard); WA10 (Quals' sort kept, the list at
  its top; Inputs' sort kept, its new-input mark gone; the pinned heading lines up with 149's columns, deviation 0);
  WB7 (Ranger's pick lands on View-only Sched, its box clears; Hunter 142 → 149 cleared, 149 → 150 lands on View-only
  Sched); WB13 (the Tracker's "Find event" and All events' filter empty after the pick, desktop); WB14 (a Leave War
  window open at the pick shuts with no card, Balances on 149 whole).
- **RECORD (readings):** WA2 the Calendar's month kept; WB2 the Leave War reopened on Grid, Balances' default view (with
  no pick too); WB3 a change of WEEK keeps the box's words with nothing lit; WB8 the member-view switch on 149 keeps
  Saber on 149, View only; WB9 midnight with no move keeps every filter (the dates' following the day not confirmed).

## 9. The re-walk after any fixes
On the frozen build of `2f767919a` (the fix), 11 Dec 26: `f344-host-sans.mjs` (the SANS Highlight's round trip and the
grade list at a pick) — PASS both devices, where the build before the fix FAILED it on both (its pictures kept, 05 and
06); `fb-wb1.mjs` (Balances, both views, both devices) — 8 of 8 PASS. 0 errors.

## 10. The cases carried by a test
- His own move at midnight (no door — Transfer, D2659): the grade list's case and Users' in the unit tests call the entry
  directly (`enterSquadron(u, false, false)`): they prove the pages' clear, never a route.
- The SANS Highlight's round trip and a View holder's pick keeping it: `msq-switch-clears-pages.test.tsx` (unit) beside
  the on-screen re-walk.

## 11. The break tests
`msq-switch-clears-pages.test.tsx`: 10 cases failed before the change (8 on 5 Dec 26; the SANS round trip and the grade
list on 11 Dec 26), 6 "what stays" cases pass before and after.

## 12. Errors seen
None in any lot (console, page, 4xx).

## 13. What was NOT walked, and why
His own move at midnight (no door, §10); a pick with an Inputs day window or an input's window open on the PHONE (the
sheet covers the ☰ and the squadron button — no pick can be made; desktop walked); the phone's week change and the
Tracker's boxes on the phone (the walker found no control); "clear by a blank click" and the highlight chips (WB15 —
not found); two browsers with rights changed while a card stands; every bell notice kind (one cross-squadron and one
same-squadron line walked). The set-asides and their reasons: the combined list's last section.

## 14. The model reads, and the words review
After the walk, on a fresh exported copy of `6fe3e1e29`, the same brief
(`docs/superpowers/briefs/2026-12-11-switch-clears-pages-read-brief.md`), each blind to the walk and to the others:
GPT-6 Astra, a fresh Opus, a fresh Fable (his standing call for the multi-squadron build) — reports whole in
`…-read-astra.md`, `…-read-opus.md`, `…-read-fable.md`. Each fix is a one-line guard, so no separate fix read (§5,
"A fix is new code"). The join's rule lines: one fresh Fable read, all three kept
(`…-join-rulelines-fable.md`, D3473). The empty-tab words: the fresh Fable review of 5 Dec 26 (D2441), unchanged.

## 15. What the walk and the reads found, and each disposition
1. **The SANS calendar's Highlight kept across 142 → 149 → 142 made off the SANS tab** (Astra 1, Opus F1, Fable F1;
   reproduced on screen, both devices) — FIXED red first (`2f767919a`): let go in `enterSquadron` when the page's own
   squadron changes; re-walked.
2. **Balances' grade list left open across a change nobody pressed** (Opus F2; Fable judged it unreachable today — a
   press anywhere else shuts it, and the walk saw a pick shut it) — FIXED red first with the search's clear; its only
   route is his own move at midnight (no door yet).
3. Edit mode (Quals, Logic) carried over a change nobody pressed (Fable F3) — the guard rail's ground, no door yet:
   FILED in `[USERS-SWITCH-CLEARS-FILTER]`'s lines for chat 344.
4. The People & accounts line "its six details kept [D3315, D3319]" — D3319's "a half-typed new person refuses the
   pick" is now asked ("Discard what you typed?", D3349, D3413) (Fable F4) — FILED for chat 344 (a ruling's record,
   D201).
5. A change of WEEK keeps the typed words with nothing lit (Fable F5, Opus, walker B — seen on desktop) — older than
   this change (D3318's E is about a squadron): a QUESTION for him, with a recommendation.
6. Leaving the Leave War resets Balances' view and Grid (walker B, with no pick) — older navigation: a reading for his
   look.
7. Test gaps (all three readers) — closed: the count line, the Logic title, the SANS and grade-list cases; the rest
   (a member's Person, the phone's fold, `#searchB`, the midnight route on each page) carried by the walk.
8. Walker A's P1 (one box of "Default window", a typed qual name, dropped with no card) — the guard rail's two-box rule
   (D3413), not this change; P3 (Inputs' new-input form: "Add" with no date does nothing visible, its calendar opens on
   July 2026) — not this change, not reproduced by the host: FILED to check. Walker B's "pucks lit in View-only Sched with its box empty" — not reproduced by
   the host, not counted; FILED as an observation to check.
9. Tidiness (all three): five bodies answer "did this page's squadron change" — FILED, not fixed (D489); the caller
   list in `squadronchange.ts` corrected.
10. **The full unit suite (step C): Inputs asked its edit question twice** — `state/edit-rights-readers.test.ts` counts
   each asking, and the clear of 5 Dec 26 (`8e99a3281`) asked `canEditOwn` a second time for the opening Person; never
   seen because the branch had no GitHub run. FIXED (`182ccf037`): the opening Person one body, read at the page's start
   and at a change of squadron — the same behaviour, so no re-walk; its tests (the inventory, the inputs tests, this
   change's) green.

## 16. The gate counts
On his PC under the checks lock, `gatelock.mjs run` on `a02d368c8` (11 Dec 26): unit FAIL — 3 of 21,955 (the
edit-rights inventory, finding 10; two tests timed out at 10–20 s under the PC's load, green alone: `msq-guard-drops`,
`msq-guard-fix8-stands`); build PASS; tfin PASS; e2e PASS (1,635 passed, 184 skipped); Tracker smoke PASS; rulecheck
PASS; docsize PASS. After the fix (`182ccf037`): the full unit suite again under the lock — PASS, 1,329 files, 21,912 passed (5 expected
fails, 22 skipped, 16 to-do), 0 failed. `npx tsc -b` clean. docsize measured
from the batch (`DOCSGUARD_BASE=3795ae026`): OK.

## 17. His look, and the Walk line
**The look card (drafted for chat 344 to put to him):** pictures of each page on 142 narrowed, then on 149 after a pick,
phone and desktop (the kept pictures 01–04; the walk's folders hold the rest).
1. Inputs, Quals, Logic, the Leave War's Balances and the week's three search boxes open whole on the squadron you pick:
   the filters and searches go, the page and its tab stay (Calendar stays Calendar, WSOs stays WSOs, Days taken stays).
2. A seat with nobody in it says so — "No WSOs in 150" — drawn in the table heading's capitals, so it reads "NO WSOS IN
   150" (picture 03). The two readings of 5 Dec 26 (Fable): the line shows on ANY empty tab, not only after a switch;
   a search that finds nobody keeps "Assigned WSOs · 0" instead.
3. The SANS calendar's Highlight now goes too (pictures 05 and 06).
4. [ANSWERED 11 Dec 26, his "All as recommended": a, b, d, e kept as built — D3607; c — D3605, D3606: within one squadron it reopens where he left it, to be built] Readings to confirm: the Calendar keeps the month you were on; Quals keeps its sort and opens at its top; leaving the
   Leave War for another page and coming back opens it on Grid (with or without a squadron change).
5. [ANSWERED 11 Dec 26, his "Q3 B": the words kept, as built — D3604] A question: on Edit Schedule, a change of WEEK clears what the search lit but keeps the typed words in the box —
   recommended: empty the box too, as at a change of squadron.

Walk: WALK — 2 Sonnet walkers + the host's probe and re-walk, 26 steps (WA1–WA11, WB1–WB15) with the plain-user round,
desktop and phone · 2 faults found by the code reads, fixed red first and re-walked · MISSING: his own move at midnight
(no door; carried by unit tests).
