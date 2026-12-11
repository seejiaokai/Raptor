# [LW-RETURN-KEEPS-SEARCH] — the bug check's sheet (opened by chat 353, 11 Dec 26; the walk is the next chat's)

**The change:** his D3605 and D3606 — left from Balances, the Leave War comes back on Balances as he left it (its view,
the words in "Find a person", its own scroll); left from Grid or Approvals, the Grid as before; a change of squadron
still empties the box and keeps the page and its view (D3318). Branch `claude/lw-return-search-353` (on top of the guard
rail branch `claude/msq-s1-guard-340`, itself level with the batch), not pushed to a pull request: it joins the batch
(pull request 826) once checked. Code: `src/leavewar/LeaveWarPage.tsx` (the cleanup no longer puts Balances down; a
return onto Balances keeps the grid off screen and the window at its top), `src/leavewar/ui/lwnav.ts` (comment).

**Tier: WALK** (chat 353's answers to the order §5's eight): 1 money/OIL — NO, view state only, nothing counted; 2 the
published record — NO; 3 saved data — NO by design (view state, not saved), BUT the figure boxes save as they leave the
screen or lose the keyboard (`BalancesPage.tsx FigBox`): before, leaving unmounted them and saved a half-typed figure
on the way out; now they stay mounted, hidden, and save when the keyboard leaves them (the click on another page's
control), still refused after a squadron change (the box's `unit` check) — the walk proves it (Fable's S16, Astra's 25);
4 a shared drawer — YES (the page-in-the-grid-card's-place state, `lwnav.ts`, read by the tab row, the grid, the bell's
`openWarAt` and the page); 5 a new gesture or mode — NO; 6 a new surface — NO; 7 roles — NO (Balances is everyone's;
the member view is checked, Fable S13, Astra 8–9); 8 the warning list — NO.

**Tier raised to FULL by chat 356 (11 Dec 26):** question 3 (saved data) and question 1 (what a man is owed — a leave
balance is) cannot be answered NO with a reason: the figure boxes' save on leaving moved from the page's removal (which
always ran it, at once) to the box losing the keyboard (which a press elsewhere may or may not give — a phone above all),
so whether and when a half-typed balance is saved on the way out is changed by this change. FULL adds: the rules sweep,
both blind code reads (Astra and a fresh Opus) given the same brief, and his look. The walk is sized below.

**The roll-call (§6) — the thing: the page standing in the grid card's place (`lwnav.ts` `lwPage`), and the Balances
page now kept alive, hidden, while he is away.** Every reader and writer, found by searching `setBalancesUp`,
`balancesUp()`, `lwPage()` across `src` (11 Dec 26). Columns: SHOW (the right page shows) · USABLE (its controls work) ·
PAINTED (what else is on those pixels). Filled from the walk (§8 below); a cell reads its step until walked.

| Place | SHOW | USABLE | PAINTED |
|---|---|---|---|
| The war's page on return (`LeaveWarPage.tsx` enter effect: the grid kept off screen, the window at its top) | WA1 | WA1, WB11 | WA4, WA5 |
| The war's page on leaving (the cleanup: Approvals' visit ended, Balances no longer put down) | WA2, WA3 | WA3 | WA5 |
| The tab row (`Chrome.tsx`: Grid / Balances presses; the member guard) | WA1, WA8 | WA2, WB6 | WB11 |
| The grid's first showing after a return on Balances (`Matrix.tsx` focus jump guarded by `lwPage()`) | WA4 | WA4 | WA4 |
| The bell's Leave War line (`sync.ts openWarAt` puts Balances down) | WA9 | WA9 | WA9 |
| The person window's leave line (`Matrix.tsx` onGo puts Balances down) | WB6 | WB6 | WB6 |
| Rearrange and an event's Move (`Matrix.tsx` put Balances down) | WB5 | WB5 | WB5 |
| The OIL tracker over Balances (D1503) | WB4 | WB4 | WB4 |
| Balances' search and view across a trip (D3606) and a squadron change (D3318) | WA1, WA6 | WA1, WA6 | WA1 |
| Balances' figure boxes — the save on leaving (§6's "what else ran on the event it removes": the removal ran the box's save of typed words; now its losing the keyboard does) | WB1 | WB1 | WB1 |
| Balances' grade list, Grades window, red tags (the removal shut them; now they stay) | WB2 | WB2 | WB2 |
| Every other page while the war dozes (nothing of it on top) | WA5 | WA5 | WA5 |

**The sizing lines (§7.0, the walk ledger):**
1. **Type:** C (a mode's lifetime changed — Balances stays up across a trip away) and D (one state read by six places),
   with G's question (a save's moment moved).
2. **What only a walk finds:** the real browsers' focus and blur on leaving (a phone above all), the dozing page's
   layering over other pages, the grid's first showing after a return, each of the six readers' routes, the first
   frame of each return. The unit tests hold the ruled case and a squadron change while away by calling the state.
3. **The ledger:** the nearest walk is [USERS-SWITCH-CLEARS-FILTER] (11 Dec 26: two Sonnet walkers, 26 steps, about
   50 min, no fault in the app; its three code reads found two) and the M5a Balances walks (faults in the figure boxes
   each time).
4. **The walk chosen (11 Dec 26, on `55ef90f86`, bundle `index-D3QIK8DV.js`):** the host's probe first (5/5 on both
   devices); then two Sonnet 5.5 walkers side by side, each on desktop Chromium started at 1.25 (1536×864) and phone
   WebKit 402×874 by touch (375 where a step says): A — WA1–WA11 (the ways out and back), B — WB1–WB11 (what the page
   keeps alive), the combined list `docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-combined.md`.
   Lessons of §7.11 the steps carry: 3, 10, 12, 13, 16, 17, 19, 23b, 24, 29, 30, 33 by name in the designers' lists;
   6, 7, 21 named for his iPhone. Carried by a test, not walked: none beyond the unit tests above, which only repeat
   WA1 and WA6's first case.
5. **After the walk:** its row in the ledger.

**Unit tests (red first, then green on this PC, 11 Dec 26):** `src/leavewar/ui/balances.test.tsx` — "coming back to the
Leave War keeps Balances as he left it" (two tests) and the M5a test's leave line turned to D3606;
`src/ui/msq-switch-clears-pages.test.tsx` — the squadron changed on another page. With them: `leavewarpage.test.tsx`,
`clashwayout.test.tsx`, `m5a-gate.test.ts`, `m5a-readers.test.ts`, `personwindow.test.tsx`, `phonehead.test.tsx` —
258 tests green. `npm run lint:changed`: no new finding. Typecheck by `npm run build`: NOT RUN yet (the walk's build).

**The scenarios (his D2443 — each designer blind to the other, neither the builder):**
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-astra.md` (25) and
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-fable.md` (25). The brief:
`docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios.md`. **Combining them is the next chat's first
step** — the two agree on the core: the ruled case on a desktop and both iPhone widths (Fable S1–S2, Astra 1–4); left
from Grid and from Approvals, the slim bar too (Fable S3–S5, Astra 13–15, 19); the grid's first showing after a return
on Balances, at 125% and in WebKit (Fable S6); nothing of the war left over another page, its speed (Fable S7); the
squadron changed on the page, while away, and there-and-back while away (Fable S8–S10, Astra 5–7); the bell's lines
(Fable S11–S12, Astra 10–12); the member view (Fable S13, Astra 8–9); sign-out, another person, a reload (Fable S14–S15,
Astra 24); half-done things left on Balances — a half-typed figure, an open grade list, Grades…, a red tag (Fable S16,
Astra 25); the place, the sideways slide and the pinch (Fable S17, Astra 22); the OIL tracker from Balances and left up
(Fable S18, Astra 16); Settings, Rearrange, an event's Move (Fable S19, Astra 17–18); the period and Days taken (Fable
S21, Astra 20); midnight (Fable S23, Astra 23); figures changed while hidden (Fable S24, Astra 21); the plain-user round
(Fable S25, D1557).

**Questions the designers found the rulings do not settle — to be checked against the full rows first, then put to him
in one small round (his card shape), each with its picture and a recommendation:** (a) after a return from another page,
is Balances' place in the list, sideways slide and pinch also kept (D1503 keeps them for the OIL tracker's return; the
build keeps them)? (b) a figure half-typed when he leaves: saved as he clicks away (as the build does, and as the old
leave did on the way out), or dropped? (c) the OIL tracker left up when he leaves: back on the tracker, or on Balances?
(d) Balances put down WITHIN the visit (Grid, Approvals, Rearrange, a bell line, My leave), then pressed again: fresh, as
today, or as he left it? (e) to another squadron and back while away from the war: empty box (D3317) or kept (D3318's
"a page that did not itself change squadron")? (f) the member-view switch, at home and where he holds Plan only: are the
words kept? (g) after sign-out or a reload: fresh (the build: fresh — module state is lost)? (h) Approvals at a squadron
pick, and Days taken across squadrons with unlike periods (Astra's last two). (i) D3606's own row carries the agent's
reading "leaving from Grid still reopens on Grid, as today" — the build follows it; put it to him with the rest, not as a
pass (`DECISIONS.md`, "A reading"; his D2611 until [READINGS-LAPSE-FIX] is live).

**Still to do, in order (the checklist's steps):** combine the lists; the roll-call (§6) with §2a's rows; size the walk
(§7.0, the walk ledger, every §7.11 lesson against the combined list); `npm run build` and the walk on the real build,
phone and desktop, by Sonnet walkers in their own worlds, the host opening every deciding picture; the plain-user round;
Astra's code read (a low-risk change, D3471); fix and re-walk; join into the batch through the guard rail branch; the
sheet closed with its `Walk:` line; the questions above to him.

**Chat 357 (11 Dec 26) — the owed tests and the walkers' possible faults, each reproduced by the host:**
- The two owed red-first tests written: `src/leavewar/ui/warask.test.tsx` (the Calendar's new-period offer,
  `openNewPeriod`) and `src/ui/oilperiod-offer.test.tsx` (the schedule's "create the period") — each FAILED with its
  one `showWarGrid()` call taken out and passed with it put back; 16/16 in the two files.
- Walker A's (1), the Grid's place down the page lost after Balances: NOT A FAULT — walker A's `balTab()` scrolls the
  window to the top before pressing the tab, so the grid's remembered place became 0 by the script's own scroll. The
  host's probe (`scripts/handpass/r356/r357-host-gridy.mjs`, frozen build of `55ef90f86`, pictures
  `D:/raptor-work/357/walk/host-gridy/`): the tab row is not pinned (at y 47 on a desktop the top bar already covers
  it — a person scrolls up to press it); pressed where it shows (y 20): Grid → Balances → Grid and Grid → Balances →
  Help → back on Balances → Grid both land at y 20, desktop and phone, 0 console errors.
- Walker A's (2), the first frame after pressing Leave War drawn dimmed: NOT A FAULT — every page fades in over 0.15 s
  (`02-shell.css` `.page.on{animation:pagein}`), the same on any page.
- Walker B2's (1), Ranger archived while Balances was hidden and still listed on return: NOT A FAULT — Balances lists
  the people on the grid in the period shown, read fresh at each draw (`BalancesPage.tsx`, reading 9), and an archived
  man stays on the grid for his days before the archive (his D323); the same with or without the trip.
- Walker B2's (2), a desktop person window left open coming back with the page: NOT NEW — the window is the grid's
  (`Matrix.tsx`), which stays mounted while he is away, as it did before this change; a desktop window does not block.
- Walker B2's (3), squadron 150 showing JAN – DEC 26 with nobody and no "No leave period yet": NOT A FAULT of this
  change — each squadron has its own leave world, and on this demo build a new squadron's world starts with the demo's
  seeded period (`sync.ts` `swapWarWorld`, `seedDemo` true); "No leave period yet" shows only where a world holds no
  period at all (`LeaveWarPage.tsx` `hasNoWar`). Demo data (D22, D56).
- Walker B2's midnight pictures, opened by the host (`D:/raptor-work/356/walk/b2/wb9-d/07`, `11`, `15`, `17`): across
  midnight with the war hidden the today ring moved Fri 11 → Sat 12; across New Year the leave figures rolled over on the
  grid and on Balances alike, Balances back with Days taken and "Ranger" kept.
- Built for the re-walk: `npm run build` at `2bb2ac5ba` (typecheck included) clean; frozen `D:/raptor-work/357/dist-2bb2ac5`
  (bundle `index-B7n4hQKw.js`). The re-walk and the first walk's gaps: two Sonnet walkers, brief
  `docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-rewalk-brief.md`; the fix commit's narrow read: a fresh
  Opus, brief `D:/raptor-work/357/nread/brief.md`.
- **The fix round's narrow read (a fresh Opus, blind to the walks and the other reports):** F1 (the pad), F2 (Undo from
  another page), F3 (the schedule's "create the period") and Q5 (the sign-out that cannot reload) CLOSED, phone and
  desktop by reading; the tests real (the sign-out test's body-class half cannot fail — filed). **Finding 1 (low to
  medium), reproduced by the host as a test that failed:** the Calendar's new-period offer put the grid in front when the
  sheet was ASKED for, so a cancelled or refused ask lost his Balances view and search (Astra's finding 1 had asked that
  a cancel keep the page) — FIXED red first (`164448ea1`: only a period made from the ask lands on the grid, `WarSheet.tsx`
  `create`, `initial` only; `warask.test.tsx` failed before, passes after; 287 tests of every file touching the sheet
  green, `tsc -b` clean, `npm run lint:changed` no new finding). **Finding 2 (low, not new with D3606):** an OIL tracker
  left up stays over the grid when one of the new doors brings the grid forward — the comment corrected, filed in the
  backlog item. **That fix's own narrow read (a fresh Opus): no finding** — Create, Cancel, ✕, Escape, a press outside, a
  refused Create, Approvals up, "+ New period" on the war, a member, proved by its own throwaway tests; its tidiness note
  taken (`f119bf1fd`). Its one browser-only point — the new period's first day landed on after Create — is the host's
  re-walk below.
- **The re-walk and the gaps (walkers C and D, Sonnet, build `2bb2ac5ba`, desktop Chromium at 1.25 and phone WebKit 402,
  0 console errors in every lot; pictures `D:/raptor-work/357/walk/{c,d}/`, scripts `scripts/handpass/r356/wc-*`,
  `wd-*`; their reports are kept whole in this chat's transcript, summarised here):**
  - WC1 the pad (F1): PASS both devices, seven pages each reached from the Grid and from searched Balances, the same pad
    either way (120px; Inputs and the Tracker 0 by their own design), `lw-bal-on` off away, on back on Balances.
  - WC2 Undo from another page (F2): a holiday PASS (the grid, 15 Sep ringed); Undo on the war while on Balances PASS
    (Balances stays). **Leave placed and approved on the grid: FAIL — the war came forward on Balances, Undo and Redo,
    both devices, two runs.** Reproduced by the host as a test that failed (`undoland.test.ts`); cause: approved leave is
    an Input, so the step's day-finder (`undo-wire.ts lwDateOf`) found no day; FIXED `18efafff3` (2441 tests of 135 war
    and undo files green, `tsc -b` clean). **Its narrow read and its re-walk are owed.**
  - WC3(a) the Calendar's new-period offer: walked on the old timing (RECORD: the grid at the ask) — superseded by
    `164448ea1`; **the host's re-walk on `D:/raptor-work/357/dist-164448e` (bundle `index-C7Jr1_60.js`) is owed:** the
    window over Balances, Cancel → Balances with the words, Create → the grid at the new period's first day. Walker C also
    saw the Calendar window (opened from Inputs) stay open beside the Leave War after the offer, and a Balances tab press
    after Create not taking (perhaps under that window) — to judge on that re-walk. WC3(b) the schedule's "create the
    period": NOT WALKED (no worked, published weekend in an uncovered year reached) — held by `oilperiod-offer.test.tsx`.
  - WC4 the sign-out that cannot reload (Q5): NOT REACHABLE by `?savefail` — the next sign-in waits for the save ("Sign in
    waits until it saves"), so no other person can open the war in that tab; held by `balances.test.tsx`.
  - WC5 the clash note (WB8): NOT WALKED (one attempt made no clash).
  - WD1 an event's Move: PASS both devices (the grid in front, Balances down). RECORD: a desktop tap moves at once, a
    phone asks "Move this event here?" — not touched by this change.
  - WD2 changed while hidden: a leave filed for a past day raised Days taken on return (PASS, and after 5 minutes idle);
    a FUTURE day's leave not counted in Days taken, with or without the trip (RECORD — not this change); a rename on
    Quals: the words kept, "No one by that name on the Leave War" (PASS, also after 5 minutes); an archive on Admin →
    Users: desktop PASS. **Phone only: after the archive the search words are gone (box folded, all 50 shown), three
    runs — POSSIBLE FAULT, to reproduce by the host** (pictures `walk/d/wd2b-ph-archive-1/wd2-p-archive/only-archive/03`,
    `04`). A posting out: NOT WALKED (no posting control on Admin → Users in this build — the war's own ⋯ only).
  - WD3 the bell's bidding opened / closed and "added and approved" lines: PASS both devices (the grid, Balances not lit;
    Balances fresh when pressed after). A line whose leave was deleted: the grid with a ring, no note (RECORD). Minor: a
    "Bidding closed" tap lit NOV on the desktop's month strip (RECORD, to look at).
  - WD4 a departure stopped: PASS ("Discard what you typed?" from Help's report; Keep editing, then Discard → Balances
    with the words).
  - WD5 the plain-user round again: PASS; RECORD — the person window and the Grades window do not close on a tap outside,
    on a first visit too (not this change; whether a ruling wants it, to check against the full rows).

**Walk:** NOT DONE — handed to the next chat at chat 353's 72% (11 Dec 26).
