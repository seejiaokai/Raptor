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

**Chat 358 (11 Dec 26) — the last fix's read, walker D's phone case, and a fix of the fix:**
- **Walker D's phone archive case: NOT A FAULT — the walk script's own Escape.** The host's probe
  (`scripts/handpass/r358/r358-archive-probe.mjs`, build `D:/raptor-work/357/dist-2bb2ac5`, phone WebKit 402) read the
  hidden Balances box at each step: "Ranger" while typed, EMPTY the moment the script reached Admin — before the archive.
  The library's `go('admin')` on a phone presses Escape before opening the ☰ menu; the cursor was still in the search
  box, and Escape on a phone empties and folds it (`BalancesPage.tsx`, by design). With `--noesc` (the ☰ menu with no
  Escape) the words stayed: on Users, after the archive and back on the Leave War, "Ranger", one row. A person on a
  phone has no Escape key. The desktop took the top bar's link, no Escape — hence "phone only". The trap is written in
  `docs/walk-scripts.md` §7.
- **`18efafff3`'s narrow read (a fresh Opus, blind to the walks; brief `D:/raptor-work/358/nread/brief.md`):** walker C's
  fault CLOSED, Undo and Redo, both devices; an Undo pressed on the war while reading Balances still moves nothing; an
  input filed on Inputs still lands on Inputs; an approval (a cell change) unchanged. **Finding 1 (medium), reproduced by
  the host as a test that failed:** the landing day was the leave's FIRST day, not the day that changed — approved leave
  1–21 Sep, 21 Sep deleted, Undo pressed on the grid with 21 Sep in view: the grid asked for 1 Sep, so on a phone it would
  jump away from the day put back (D670), and from another page land with that day out of view (D672). Before
  `18efafff3` this step asked for no day and nothing moved. FIXED red first: the day asked is the earliest day covered on
  one side of the step and not the other (a deleted, cut or moved day; a new or removed leave's first day), its first day
  only where both sides cover the same days (`undo-wire.ts lwDateOf`); `undoland.test.ts` failed before ("2026-09-01"),
  passes after, Undo and Redo; 5738 tests of 362 war and undo files green, `tsc -b` clean. Its tidiness note, filed: the
  `lw.` type check is redundant (the landing is decided by the step's area).
- **The re-walk of every fix since the first walk (the host, build of `7a2b72851`, frozen `D:/raptor-work/358/dist-fix`,
  bundle `index-CXnd4bkz.js`; walker C's scripts re-run unchanged, desktop Chromium at 1.25 and phone WebKit 402, 0
  console errors; pictures `D:/raptor-work/358/walk/{wc2,wc3a}/`, opened by the host):**
  - WC2 leave placed and approved on the grid (Auto-approve), Balances left up with "Reaper", Undo then Redo pressed on
    Inputs: **PASS by the pictures, both devices** — the Leave War forward on the Grid, 15 Sep ringed; the phone shows
    Saber's 15 Sep empty after Undo and the leave back after Redo; the desktop's figures move (IP 16 → 15, Available P
    28 → 27, My leave 17.5 → 16.5). The script's four FAILs are its own strictness: it asks Balances to be "drawn and
    hidden" and gets "not drawn" (the grid put it down), and on the desktop Saber's row sits below the window's foot.
    RECORD for him: an Undo from another page brings the day's COLUMN into view, not the man's row — the desktop page
    opens at its top, so a row far down is out of sight (as before this job; D672 says "shows the day changed").
    Undo and Redo pressed ON the war with Balances up: PASS both devices (Balances stays, "Reaper" kept).
  - WC3(a) the Calendar's new-period offer with Balances left up (the fix `164448ea1`): **PASS, both devices** — with the
    "New leave war" window up, Balances stays under it with "Reaper"; Cancel → Balances, "Reaper" kept, the same period;
    Create → the Grid on the new period (APR - DEC 28), the waiting holiday saved by itself. RECORD for him: the Calendar
    window (opened from Inputs) stays open after the offer — on a desktop over the tab row, which is why walker C's
    Balances press after Create "did not take" (it landed on the window); on a phone it covers the whole screen, so after
    Create he sees the Calendar's Holidays list, not the grid, until he closes it. As built (D641, D3442), not touched
    by this job.
- **`7a2b72851`'s narrow read (a fresh Opus, blind; brief `D:/raptor-work/358/nread2-brief.md`, its probe
  `C:/Users/User/AppData/Local/Temp/claude/s/298648871228/scratchpad/probe/land.test.ts`):** every leave step proved to land
  on the day changed, Undo and Redo — several days placed, a day cut from the start, middle and end, a whole leave
  deleted, a day or a whole leave moved (lands where it left, as a moved request already does), a leave across the year's
  end, two people in one step; Undo on the war while reading Balances, an input filed on Inputs, a cell or award change
  all unchanged. **F1 (low), reproduced by the host as a test that failed:** a step that changed only an approved leave's
  WORDS (the drag window's remarks, `lw.reqmeta`) changed no day, yet asked the grid for the leave's first day — pressed
  on the grid with 1 Sep out of view, the grid jumped from the days he was working on (D670). FIXED red first: such a step
  asks for nothing when pressed on the war, as before this job, and from another page still brings the grid forward at
  the leave's first day (D672) (`undo-wire.ts lwDateOf`, `offWar`); `undoland.test.ts` failed before, passes after; 5739
  tests of 362 war and undo files green, `tsc -b` clean. Tidiness, filed: the comment named "half" — no war step changes
  an approved leave's half; the `lw.` type check is redundant. **That fix's own narrow read (a fresh Opus, brief
  `D:/raptor-work/358/nread3-brief.md`): no finding** — on the war nothing moves, from another page the grid forward at the
  first day, `from` read before the page moves, no other caller; tidiness, filed: the `undoland.test.ts` block puts
  Balances down only on each test's last line (an `afterEach` would be safer).
  - Not re-walked in the browser: the Undo of one day cut from a long approved leave, and the words-only Undo (held by `undoland.test.ts`; the
    soft ask itself is the one every Undo uses, D670's own tests).

**Chat 359 (11 Dec 26) — the round to him:** put on https://claude.ai/artifact/FbZ7BXV2VC4JpCYMKF5CV4 with his look
(walker A's WA7 pictures): Q6 = (i), Q7 = (a) with the Grades window, Q8 = (b), Q9 = (d) — recommended A, keep the words
for the whole visit within one squadron, a small build — Q10 = the fresh Opus's Q6 (an Undo from another page lands on the
Grid), Q11–Q13 = D3609's three readings. Not put, each with its reason: (c) unreachable — the OIL tracker covers the top
bar and ☰, so nobody leaves with it up (walker B, WB4 b); (e) settled by D3318 — the Leave War that never itself showed
another squadron keeps its words (WA7), one that did is emptied (WA6, D3317); (f) the member-view switch keeps the words
(WA8) — "as he left it", within Q7's spirit, and D3607 keeps him on the squadron; (g) sign-out and reload fresh — view
state is session-only by design (`raptor-port/CLAUDE.md` §What actually persists), and the next person must not see the
last one's search; (h) Days taken follows the period picked in View (D1484), the roll-over pictures opened in chat 357;
the person and Grades windows not closing on a tap outside — the war's windows are non-blocking by his D641; the Calendar
window left open after the new-period offer — D3442 (8); a future-day leave not in Days taken — "taken", not this job,
not put; a desktop event Move with no confirm — not this job. The readers' Q5 was fixed (chat 356) and Q7 (the hidden
page's cost) is the agent's to judge: the war's store notifies only on real changes — no measurement owed unless the
speed check flags it. Filed, not fixed: the Undo's row out of view (D672) — the backlog item.

**Chat 359 (11 Dec 26, later) — his answers and the Q9 build:** his "All as recommended" on round 3 → D3610 (Q6, Q7, Q9,
Q10; restates D3605 and D3606, archived, a fresh Fable reading the pairs), D3611 (Q8), D3612 (Q11–Q13). Q9's A built:
Balances' words, its open phone box and its view now live in `ui/lwnav.ts`, kept across the war's own tabs; every squadron
swap empties the words (`sync.ts swapWarWorld`), the view kept (D3318); the page taken away forgets them. Red first
(`balances.test.tsx`: Grid tab and back; `msq-switch-clears-pages.test.tsx`: a squadron changed on the Grid tab, and
142 → 149 → 142 — failed with the swap's clear switched off, "Ran" coming back). A fresh Opus narrow read: F1, on a phone
the kept words drew the box with the cursor in it on the Balances tab (the keys could open over the list) — fixed red
first, the box takes the cursor only when the magnifier opens it; a second fresh Opus read of that fix: no finding, and one
pre-existing case filed (turned sideways and back with words typed). Checks: 5642 tests of 356 war files green but one
slow test that passes alone (`flyrows.test.tsx`, a 20 s limit under load), the two changed files 101 then 83 green after
F1, `tsc -b` clean, the code check no new finding (against this branch's last commit; against `origin/main` it ran past
its 10 minutes). Short re-walk `scripts/handpass/r359/rq9.mjs` on the build with every fix, desktop Chromium at 1.25 and
phone WebKit 402: Grid tab and back, Approvals tab and back, Help and back — "Ranger" and Days taken kept; 149 picked on
the Grid — box empty, Days taken kept; back on 142 — still empty; 0 console errors. 22 PASS, 0 FAIL; the host opened
the deciding pictures (`D:/raptor-work/359/walk/q9-p/27-…-balances-again.png`, `q9-d/07-…`).

**Walk:** DONE — FULL, three chats (353, 356–358): the host's probe; walkers A, B, B2, C, D (Sonnet) and the host's re-run of
walker C's scripts on the last fix's build, desktop Chromium at 1.25 and phone WebKit 402, 0 console errors; the walk found
1 fault (an Undo from another page landing on Balances for leave placed and approved), the code reads 3 more rounds of
faults, every one fixed red first and its fix read; the two cases held by tests only (a cut day's Undo, a words-only
Undo) named above. Ledger row: `docs/walk-ledger.md`, 11 Dec 26. **His look is still owed** (FULL) — with the questions
above, in one small round.
