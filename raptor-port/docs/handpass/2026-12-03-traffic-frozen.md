# [TRAFFIC-FROZEN] — the Traffic window from a frozen face reads that version, read only (his D3141) — the FULL bug check

Branch `claude/traffic-frozen-239`, pull request 885. Built by chat 239 (55f4da75c, b2f46208d); walked from chat 240 on a
frozen build of 3289fc22e (`raptor-port/.tmp/tf-walk-dist`, built 3 Dec 26 under the checks lock). Pictures:
`docs/img/handpass/2026-12-03-traffic-frozen/` (A, B, C — one folder per walker; H — the host's reproductions).

## The eight answers and the tier

1. Money (OIL, who counts as present) — NO: the window shows airspace bookings only; nothing it reads or writes feeds OIL or a count.
2. The published record — **YES**: which version a member reads as issued, and whether a frozen face can write.
3. Saved data — **YES**: a frozen window that could write would change the working copy (the edit log, the pending marks).
4. A shared drawer — YES: the week's day builder (`html.ts`) draws every face of both schedule pages.
5. A new gesture or mode — NO: no new control; the existing window gains a read-only state on frozen faces.
6. A new surface — NO.
7. Roles — **YES**: an admin's window on Edit Schedule's look loses its typing boxes.
8. The warning list — NO.

**Tier: FULL** (told to him 3 Dec 26 by chat 239).

## The rulings that apply — the rules sweep

| Ruling | In the app's words | Checked on the running build |
|---|---|---|
| D3141 (3 Dec 26) | On a published day the Traffic window opened from the issued schedule shows the traffic as issued, read only, never the working copy's unpublished lines. **The agent's reading, told to him:** the same for every frozen view — Edit Schedule's and the board's look at an older version, read only even for an admin. | **PASS** — every issued face read its own version's wave, read only (A: S1–S8, Astra 1, 2, 5–8, 22); every Edit Schedule look read only, nothing typed reaching the working copy (B: Astra 3, S10, S37, Astra 5–8, S12) |
| D1647 | On View-only Sched the Traffic window is the plain read-only list for everyone, an admin included. | **PASS** — A: S7 and every case run as the admin too |
| D3014 (30 Nov 26), narrowing D2976 | A changed Traffic is marked on every page that shows the day; on View-only Sched the button's word too; **in a look back the board shows the word "Traffic", marked — a word, not a button.** | **PASS** — B: S21, Astra 20 (the board's look: the word, no button, a press opens nothing); A: S23 (the marks per face). Edit Schedule's look keeps a button — his D3163, below |
| D1645 | With the Traffic window open, the top bar's Undo and Redo stay pressable and the window re-reads its list. | **PASS** — B: S19, Astra 10, 24; C: Astra 28, U2 (D and P) |
| D3019 | The board's OIL view draws what it draws today (no Traffic on its weekend view). | **PASS** — B: S22 (D and P) |
| AM5, AM24 (engine-rules) | Changes stay out of sight until the next amendment. | **PASS** — no unpublished line on any issued face or look (A, B); the print and the peek carry no traffic (C: S41) |
| D3163 (3 Dec 26, his T1 answer) | Edit Schedule's look back keeps the Traffic button, opening that version's traffic, read only. | **PASS** — B: Astra 3, S37 and the rest of group 1 (reading A, as built) |

**A clash to put to him (lesson 32):** D3014's question offered "a look back showing the word Traffic, marked, a word not a
button" and its ruled line names the board. Edit Schedule's look back today (built reading A, open question T1) shows a
button opening a read-only list. Whether D3014 already covers Edit Schedule's look is a reading — both sides walked and
marked "the reading's case — shown to him", never a pass, until he answers T1. **Settled 3 Dec 26: he answered A
(D3163)**, so Edit Schedule's look keeps the button and the board's look keeps the word. Walker B's RECORDED rows for
Edit Schedule's looks now stand as passes of D3163.

## The roll-call — every place the Traffic button or word is drawn, each SEEN and OPERATED

Thing: a wave's Traffic button (and the window it opens). Drawers found by searching `data-air` and `airbtn` across
`src` (3 Dec 26): `ui/html.ts` (the day builder — both schedule pages, every face), `ui/board.ts` (the Scheduler Board,
button live, word in a look). No other drawer; the next-week peek draws none (`ui/peek.ts`, searched); print: to be seen.

| # | Surface (face) | SHOW — button or word as it should be | USABLE — opens which version, editable or not | PAINTED — what else on those pixels |
|---|---|---|---|---|
| R1 | View-only Sched, a published day "as issued" — member, P and D | has it: one button per issued wave, even when the working copy has none (S8); marked in its version's colour (S23) — A | has it: that version's own wave, read only; never a waiting line or another wave's list (S1–S6, Astra 1, 2, 5–8) — A | has it: the grey starts at the bar's foot, ✕ on top (C: S32, U3). On P the page behind is barely dimmed — older, a lead (A, lead 3) |
| R2 | View-only Sched, a published day as issued — admin (D1647) | has it: as R1 — A, every case run as the admin | has it: read only for the admin too (S7) — A | has it: as R1 |
| R3 | View-only Sched, "Working draft — not issued" | has it: one button per working wave, dotted in the waiting colour (S23) — A | has it: the working copy's lines, read only; typing, paste and keys write nothing (Astra 2, S17, S35, Astra 22) — A | has it: as R1 |
| R4 | View-only Sched, a never-published day | has it: the button, no version selector (S18) — A; next week's day (C, group 3) | has it: the live list, read only (S18, Astra 23) — A | has it: as R1 |
| R5 | Edit Schedule, the working copy (published and draft day) | has it: the button with its waiting mark — B, C | has it: the editor, as before (S13, S19, Astra 21, 24) — B; C: U2 | has it: the grey from the bar's foot; Undo / Redo keep the window open, other bar controls close it first (C: Astra 28) |
| R6 | Edit Schedule, a look at an older version (reading A built; B the reading's other case) | has it: the button (his D3163, reading A) — B | has it: that version's lines, read only, through added, moved, removed, same-named and replaced waves; nothing typed lands (Astra 3, S10, S37, Astra 5–8, S12) — B | has it: the grey from the bar's foot; Undo stays pressable and the window keeps its version (Astra 10) — B |
| R7 | Edit Schedule, a look at a saved plan (the host's reading: frozen too) | MISSING by design: Edit Schedule has no look at a saved plan on this build; its menu only switches plans — B, F1 (`[PLAN-BANNER-DOOR]`, filed). View-only's plan preview stands in: one button per Plan A wave — B | has it (View-only's preview): Plan A's lines, read only (F1, Astra 32) — B | has it: as R1 |
| R8 | Scheduler Board, the live day | has it: the button, marked waiting (S20) — B | has it: the editor (S20, S19, Astra 21, 24) — B | has it: the grey from the board bar's foot (106 on D, 75 on P); its own Undo on top and pressable (S20 — B; C: Astra 28) |
| R9 | Scheduler Board, a look at an older version (the word, D3014) | has it: the word "Traffic", no button, only on a wave whose traffic that version changed or an older change still shows; none on the Original (S21, Astra 20 — B; C: U2) | must not open anything, because it is a word, not a button (D3014): a press and Enter open nothing (S21) — B | has it: the word in its version's mark — B |
| R10 | Scheduler Board, the OIL view on a weekend (none, D3019) | must not draw it, because the OIL view draws only what it drew before (D3019): neither button nor word (S22, D and P) — B | must not: nothing to press — B | — nothing drawn |
| R11 | Next-week peek | must not draw it, because the peek is the next week at a glance: none drawn (S41, D) — C | must not: nothing to press — C | — nothing drawn; P not reached (a swipe the test browser cannot make) |
| R12 | Print / PDF of a published day | must not print it, because the print has no Traffic column: no traffic in it, issued or waiting (S41, D and P) — C | must not: a printed page | — nothing printed |

**Other windows a frozen face opens** (both designers' inventories) — each pressed once on a frozen face, with a change
waiting: the ALL AVAIL count; ⓘ day details; a warning; an input's label or SANS card; the stores "C" and a stores chip;
"+ In time"; a wave's grip; a seat.

| # | Opener, on a frozen face | Opens what / nothing | Shows which version | Can it write? |
|---|---|---|---|---|
| O1 | ALL AVAIL count | the count window (F2, Astra 15) — C | the version on screen: "SODB · 07:45–08:15" on the issued face and both looks; the renamed, re-timed row on the live faces — C | no: reading only, nothing written on any face — C |
| O2 | ⓘ day details | the day-details window; not drawn on the board's look (F3, Astra 19) — C | the one the head names: "at AL1" issued, "at Original" in Edit Schedule's look, "5 unpublished edits" on the live faces — C | no — C |
| O3 | a warning | the warning list; a line pressed (F6) — C | — | no: no hide ✕ on any frozen face; nothing written — C |
| O4 | an input's label / SANS card | nothing: no opener drawn on View-only's faces or Edit Schedule's look; the board look's SANS card opens nothing (F4, Astra 17) — C | — | no — C |
| O5 | stores "C" / a stores chip | nothing: no "C" drawn; the chips are plain and a press does nothing (F5, Astra 18) — C | the issued stores (TPOD + 2 TKS, though TPOD was taken off live) — C | no — C |
| O6 | "+ In time", a wave's grip, a seat | nothing: no "+ In-time", no grip; a seat's puck pressed arms nothing (F5) — C | — | no — C |

**Rows by kind of change (§6):** a floating surface — the window over the top bar and every page it opens from (R1–R9);
a navigating action — none; one writer of a record — the window's three writes (typing, ✕, Add row), each asked
`airEditable`, walked on R6/R7 to write nothing; a storage writer — none new; a listener above its component — none new;
a removed control — Edit Schedule's look loses its typing boxes, ✕, Add row and Done (the read list keeps Close).

## The sizing lines (`docs/walk-ledger.md` §Before any walk)

1. **Type:** G (the publish path — which version a frozen face reads, across publish, undo, unpublish), H (who may
   write from which face), D (one window opened from three drawers and eleven faces).
2. **What only a walk could find:** a face whose button carries no version (a drawer the fix missed), a window that
   shows one version over a page showing another, a write landing from a frozen window, the window left stale or
   jumping to another wave when the version changes under it (another tab, undo, unpublish), the ways out on a phone.
   The unit tests (`frozen-traffic.test.tsx` T1–T6) cover the version read and the wave found by its id.
3. **The ledger:** G walks found a fault in 4 of 7, H in 2 of 2, D in 10 of 10. The amendment-look walk of 1 Dec
   (D, E, G, B; three Opus walkers) found 5.
4. **The walk chosen:** three Opus walkers (D2256 — Opus walks), each in its own world on the one frozen build, each on
   its own port: **A** View-only's faces and a version changing under an open window; **B** Edit Schedule's looks
   (older version, saved plan), the board, live editing pinned, Undo / Redo / unpublish; **C** the other windows from a
   frozen face, every way out, the bar and keys, navigation and sign-out, long traffic, and the plain-user round.
   D = 1536 wide at a 1.25 pixel scale (his PC at 125%), Chromium; P = 402 wide, WebKit. Astra's 32 and Fable's 41 + 3
   plain-user + 6 other-window scenarios, combined below. The host: the routes proved first, every deciding picture
   opened, every finding reproduced.
5. **After the walk:** its row in the ledger — below, at the close.

## The lessons of §7.11 against the scenarios

| Lesson | Covered by |
|---|---|
| 1 a surface with more than one state | the roll-call R1–R12 × the window's two states (read list / editor) |
| 3 after every press what tells the person | every open and close pictured (C) |
| 4 a window that leaves the page behind working | A: a version changing under an open window; C: the bar pressed with the window open |
| 5 a box moved into sight | C: the window on a phone at its resting place, long traffic |
| 10 a page hidden and shown again | C: hidden past idle and back (Astra 25) |
| 12 every page a window opens from | R1–R9, each opened and closed |
| 19 every window over another closed every way | C: Close, outside tap, Escape, Done, on P (WebKit) and D |
| 23 what a tap opens, the ruled window | the window's version per face, from D3141 / D1647 / D3014 |
| 24 against the top bar | C: the grey starts below the bar, the bar pressable, P |
| 25 made through the app's controls in every place | the fixture made by the app's own controls; standalone line, ground day (Fable S39) |
| 28 on a phone, what a press opens proved on screen first | C, every P opening |
| 29 reads today | no — the window does not read the date |
| 30 a picture within 100ms of a tap on P | C, every P tap |
| 32 a ruled word the build had to read | D3014 vs reading A (R6); the saved-plan look (R7); the window when a version changes under it — each RECORDED, the reading's case shown to him |
| 33 every line read as its reader | "No traffic booked." on a frozen face (Fable S6) |
| 2, 7, 13, 20, 26 gestures | no gesture is changed; a wave's drag is used only to make the fixture |
| 6, 21 what only the phone draws | the window scrolling inside itself on his iPhone — his look card |
| 8 an approved drawing | none — the window is unchanged in look |
| 9, 11, 14–18, 23b, 27, 31 | no list measured, no size-dependent reading, no keyboard walk of boxes, no bar over a scroll, no refusal, no show/hide control, no print change, no neighbour moved, no fitted page: none apply — print looked at once (R12) |

## The scenarios walked — the two lists combined

Each designer's case is kept unless set aside with its reason. EXPECTED lines name their source.

| Walker | Astra | Fable |
|---|---|---|
| A — View-only's faces; a version changing under an open window | 1, 2, 5, 6, 7, 8, 13, 14, 22, 23 | S1–S8, S17, S18, S23, S24–S27, S30, S35, S36, S38, S39, S40 |
| B — Edit Schedule's looks, the board, live editing, Undo / unpublish | 3, 4, 9, 10, 11, 12, 20, 21, 24, 32 | S9–S16, S19–S22, S28, S29, S37, F1 |
| C — other windows, ways out, bar, keys, navigation, sign-out, long traffic, plain-user round | 15–19, 25–30 | S31–S34, S41, F2–F6, U1–U3 |

**Set aside:** Astra 31 — View-only Sched has no look back at an older version yet (it comes with [SEL-JUMP]); it cannot
be reached, and is filed with that build. Astra 4 and the B half of Fable S9, S11 — reading B is not built: the board's
look (R9) is the B shape, walked; Edit Schedule under B is drawn for him only if he picks B.

**Walker A** (whole report: `2026-12-03-traffic-frozen-walk-A.md`; pictures `A/`, `A/rerun/`, `A/rerun2/`): 31 scenarios,
D and P, member and admin — **PASS 24** (Astra 1, 2, 5–8, 22, 23; Fable S1–S8, S17, S18, S23, S30, S35, S36, S38, S39),
**FAIL 0**, **RECORDED 6** (Fable S24–S27, Astra 13, 14: two tabs never update each other in this build, so a window
and the page behind it both stay on the version they opened with — always agreeing, never unpublished lines, never
another wave's list), **NOT REACHED 1** (Fable S40: no control makes a saved copy unreadable). No console error, page
error or 4xx. Two first-run FAILs were the script's (a press landing on the pinned scroll track; WebKit's Backspace
leaving the page), re-run PASS. The host opened S2-P-m-1-open (the member's phone, "Original — as issued", Wave 1 after a
wave was added in front on the working copy): "Traffic · WAVE 1", ALPHA 1, ALPHA 2, read only — PASS confirmed.
Leads, not findings: three WebKit starts from a saved world in about 80 came up wrong once each (a quarantine notice;
"Your access is suspended" twice), not reproduced in 24 tries — the test browser's storage restore, not the window;
Tab from the window reaches the page behind (C's S33); the phone's grey behind the window barely dims (C's S34).

**Walker B** (whole report: `2026-12-03-traffic-frozen-walk-B.md`; pictures `B/`): every part on D and P — **PASS 43**,
**FAIL 0**, **RECORDED 41** (Edit Schedule's looks under reading A: each look's own wave and lines, read only, through
waves added, moved, removed, retitled or replaced; nothing typed or pasted in a look's window reached the working copy;
Undo under a look's window works on the working copy, the window keeping its version; Undo of the publication itself
closes the window and leaves the look; Unpublish's first press only closes the window), **NOT REACHED 4** (the board's
wave grip dragged at phone width — the driver could not; each walked on D). No error seen. Saved plans: on View-only a
look at Plan A lists Plan A's lines, read only; **Edit Schedule has no look at a saved plan on this build** (its menu
only switches plans), as Astra found (`[PLAN-BANNER-DOOR]`). The host's own run of the look (the T1 mock-up script,
`scripts/handpass/tf-mock-t1.mjs`) reproduced the read-only AL1 window. Leads judged: a press on a page control behind
the window used up closing it — the standing rule that a click outside closes a popup, not a finding; the board's look
at AL2 showing AL1's older mark on the Traffic word — the amendment look's older colour (D2618, D3014), the brief's
"only the wave that version changed" was the host's narrower wording, not a finding; Add row its own Undo step, and a
"16 changes" head once after AL1 — older, outside this change, not pursued.

**Walker C** (whole report: `2026-12-03-traffic-frozen-walk-C.md`; pictures `C/`, one folder a group and size;
`attempt1-*` folders are failed script runs, not cited): 24 scenarios, D and P — **PASS 24** on their core, **FAIL 0**,
**RECORDED 1** (Astra 16's Unpublish: drawn only on the live working copy, so no frozen window can be open beside it),
**NOT REACHED 6 halves** (Astra 15's leave / weekend / OIL half, 16's row moved under the window, 17's input changed
after publishing, 25's hidden past idle — headless Chromium stays visible —, 26 on P — the phone bar has no name badge —,
S41's peek on P — a swipe WebKit cannot make). No error seen. The first-rank checks (F4, F5): no frozen face opened an
input window, the stores window, a chip removal, "+ In-time", a grip or an armed seat; nothing written from any frozen
face, either size, either role. ALL AVAIL's count and the ⓘ read the version on screen. Every way out closes the window
only, the page behind as left; the bar's Undo / Redo keep it open and re-read; every other bar control closes it first;
13 long lines show whole, `<` `&` and quotes kept; the print has no traffic; the peek none. Its note of an uncommitted
change dropping `airEditable`'s version term was the host's break test B4 caught mid-run (the script puts each file back;
`git status` clean after, the committed code carries the term). **Leads — older, met in passing, not in the change
(§7.0), filed as `[TRAFFIC-WIN-LEADS]`:** L1 Tab from an open read-only window walks onto the pucks behind it, never ✕;
L2 the wheel over the window scrolls the page behind; L3 pressing into a line and closing with nothing typed leaves an
Undo step that changes nothing; L4 the window's ✕ is 27×29 on a phone; L5 a long last line wraps under its dot.

**The re-walk of what F1's fix touched** (the host, `scripts/handpass/tf-rewalk-f1.mjs`, D, on the fixed build of
9e4955a32 frozen at `.tmp/tf-rewalk-dist`, its bundle checked to be the one served; pictures `H/`): the fixture made by
the window and Publish (Original, AL1, AL2, "DRAFT ONE" waiting). **F1-a PASS:** the live editing window open on Edit
Schedule, the keyboard on the day's plans selector, Enter, AL1 picked by the arrow keys → the window closed, the day
showing AL1, the working copy still "DRAFT ONE". **F1-b PASS:** the AL1 look's read-only window open (AL1 ONE), "Live
working copy" picked by the keys → the window closed, the day live. The keyboard was put on the selector by the script
(a stand-in for the Tab presses, which walk every puck behind the window first — L1); the keys after it were pressed.
Not reachable on P: a phone has no keyboard, and a tap on the selector closes the window first (the standing
outside-press rule). A first run was the script's fault (an old server on the port; the Tab route never reached the
selector) and is not cited.

## Cases carried by a test

| Test | What it proves | Through the real controls? |
|---|---|---|
| `src/ui/frozen-traffic.test.tsx` T1 | A member on the issued face reads the issued line, never the working copy's changed one (D3141) | The real App and the real Traffic button pressed; publishing and signing set by the engine's own calls, not the four boxes |
| T2 | A wave added in front on the working copy: the issued button opens the issued wave's own list, under its own name | As T1 |
| T3 | View-only's "Working draft — not issued" stays live: the working copy's line | As T1; the face chosen by the view's own setter |
| T4 | Edit Schedule's working copy stays live and editable: typing boxes and all | As T1; the line typed into the window's own box |
| T5 | Edit Schedule's look at the Original: the Original's line, read only — no typing box, ✕, Add row or Done (D3163) | As T1; the look set by the view's own setter |
| T6 | The version gone while the window is open (an unpublish): the window closes, no unpublished line anywhere in it | As T1; the unpublish by its command, not the button |
| T7 | Edit Schedule: the editing window open, the day turned to a look back → the window closes (F1) | As T1 |
| T8 | Edit Schedule: a look's read-only window open, the day back to live → the window closes (F1) | As T1 |
| T9 | View-only: the issued window open, "Working draft" chosen → closes; and the reverse (F1) | As T1 |

Every case above was also walked through the app's own controls (A, B, C, and the F1 re-walk); the tests hold it
against a later change. The break tests (below) show each wired place turns them red.

## Errors seen

None in any cited run: no console error, page error or 4xx response, on D or P, for any walker or the host's re-walk
(each report's error list empty). Script faults, written as such in the reports and re-run: A's press landing on the
pinned scroll track and WebKit's Backspace leaving the page; C's no-timeout hang, a spare Escape, an off-screen week
chip and a press through the phone's bar; the host's first re-walk on an old server. Three WebKit starts from a saved
world in about 80 came up wrong once each (A, lead 1: an "older version" notice; "Your access is suspended" twice), not
reproduced in 24 tries made the same way — the test browser restoring storage under load, not the window; not filed.

## What was NOT walked, and why

- **R7, Edit Schedule's look at a saved plan:** the build has no such look — the plans menu only switches plans
  (`[PLAN-BANNER-DOOR]`, filed). View-only's plan preview was walked in its place (B, F1).
- **Astra 31, View-only's look back at an older version:** not built yet; comes with [SEL-JUMP].
- **A version changing under an open window from another tab** (A: S24–S27, Astra 13, 14): two tabs never update each
  other in this build, so it cannot arrive; recorded, and the same-tab routes (Undo, unpublish, the selector) walked.
- **Fable S40, a week whose saved copy cannot be read:** no control makes one.
- **The wave grip dragged on P** (B: Astra 5, 6, 10, 24's moves): the test browser's driver cannot drag it at phone
  width; each walked on D, the P runs over unmoved waves.
- **C's six halves:** Astra 15's leave / weekend / OIL half and 16's row moved under the window (the fixture did not
  make them); 17's input changed after publishing (likewise — every opener still pressed); 25's tab hidden past idle
  (headless Chromium stays visible); 26's member-view badge on P (not drawn on the phone's bar); S41's peek on P (a
  swipe WebKit cannot make).
- **Astra 16, Unpublish with a frozen window open:** Unpublish is drawn only on the live working copy; recorded.
- **F1's fix on P:** a phone has no keyboard to move the selector with the window open, and a tap on the selector
  closes the window first (the outside-press rule); carried by T7–T9.
- **His iPhone:** the window scrolling inside itself there is his look's, not ours (lessons 6, 21).

## Findings, readings for him, and their dispositions

| # | Found by | What | Disposition |
|---|---|---|---|
| F1 | Fable F1; the fresh Opus's 1 | The window does not follow the face behind it: with it open, the day turned live ↔ a look back (the plans selector by the keys, the top bar's Undo of a switch, View-only's working-draft choice) left an EDITING window over a read-only look, or one version's list over a face showing another | **Fixed red first** (chat 240): `html.ts airFaceVer` — the version the face shows now, the builders' own cases — and `Modals.tsx airGo` returns nothing when the window's version is not it, so the window closes, as ALL AVAIL's does. Tests T7, T8, T9 (`frozen-traffic.test.tsx`) red before, green after. Also closes the security read's H1 (a hand-edited `data-airver` now closes the window) |
| F2 | Astra 2; the fresh Opus's 2 | T6 passed with the window still open on the working copy's line | **Fixed**: T6 asserts the window closed and no unpublished line anywhere in it |
| F3 | Astra 1 (adjacent, older than this change) | View-only Sched, a never-published day previewing a saved plan: the ⓘ day-details window reads the live plan's waves and warnings, while Traffic reads the plan shown | Filed `[DAYPOP-PLAN-PREVIEW]` (not in the changed path; a reader's claim until reproduced) |
| F4 | the security read's L1 (older, not active yet) | The window asks `isAdmin()`, not `perms.ts maySchedEditPage()`: once the multi-squadron step 5 moves the schedule pages onto it, an admin with View only of another squadron could type its traffic | Filed `[TRAFFIC-PERM-MSQ5]` |
| R1 | Readings (lesson 32) | T1 — Edit Schedule's look: button opening a read-only list (A, built) or the word (B); D3014's question offered "a look back showing the word" | Put to him 3 Dec with the mock-up https://claude.ai/artifact/CwCxXwEPDSGSNt4VfXkWKp (`docs/mock/2026-12-03-traffic-t1/`), **answered A — his D3163** (3 Dec 26: "if I look at the old AL… does it show the old AL version? Because that should be the way"): built and walked as is, nothing to build |
| R2 | Readings | The saved-plan look counted as a frozen face, read only (the builder's reading): all four readers — supported, his to confirm | D3163 answered only the look at an older amendment; this one stays open: marked `READING, OPEN (3 Dec 26, asked)` on D3141's row, tagged `READING D3141` in `html.ts airFaceVer`, and put to him on his look card (chat 241). **Answered A by D3172 (3 Dec 26, "T2 A"):** the reading marked ANSWERED BY D3172, the code comment citing it, a test pinning it (`frozen-traffic.test.tsx` T10) |
| R3 | Readings | A version changing under an open window: now it closes (F1's fix), as ALL AVAIL's window does | Told to him with the fix |
| W1 | Walker C, L1–L5 (older, met in passing) | Tab from the window walks onto the pucks behind; the wheel scrolls the page behind; an empty press-and-close leaves an Undo step; the ✕ 27×29 on a phone; a long line wraps under its dot | Filed `[TRAFFIC-WIN-LEADS]` (every face, the live editor too — not this change) |
| W2 | Walker B, leads 2–5 | A press behind the window used up closing it (the outside-press rule); the board's look at AL2 showing AL1's older mark (D2618, D3014, as Astra 20 expects); Add row its own Undo step; one "16 changes" head | Judged: not findings — the rules as built, or older and outside this change |

## The code reads (after the walk; same brief, each blind)

Run alongside the walk (§4's order: the reader on a handed commit, the walker on a frozen folder), on the export
`D:/tfr240` of 3289fc22e with this round's handoff block and scenario files taken out. Whole reports:
`docs/superpowers/briefs/2026-12-03-traffic-frozen-reads.md`; the shared brief `…-read-brief.md`.
- **Astra** (gpt-6-astra, high): no defect in the changed path; F2, F3; readings each ruled; Edit Schedule's saved-plan look has no ordinary door (`[PLAN-BANNER-DOOR]`).
- **A fresh Opus:** F1 (medium), F2.
- **A fresh Fable** (high risk, D2258): F1; tidiness: `PVV!=='live'` never matters under `PV`, three registry rows one reset.
- **The security read** (D1411): no holes; H1 hardening (closed by F1's fix), L1 (F4).

## The break tests

`scripts/handpass/tf-breaks.mjs` (3 Dec, on 3289fc22e): each wired place undone in turn — B1 the button's version, B2 the
press's, B3 `airWaves`, B4 `airEditable`, B5 `airGo`'s list, B6 `setAirKey`'s version — each turned the file red (T1, T2,
T5, T6; B4 T5, T6); the source put back after each.

## The lock, the build, the gate counts

- **The build walked:** `raptor-port/.tmp/tf-walk-dist`, a production build of 3289fc22e frozen under the checks lock
  (taken by chat 240, released when the walk ended); every walker checked the served bundle was that folder's. F1's
  re-walk: `.tmp/tf-rewalk-dist`, a build of 9e4955a32, its bundle checked the same way.
- **On his PC:** chat 239 — `frozen-traffic`, `trafficwin`, `pops`, `html`, `al-baseline`, `al-older`, `al-key`,
  `barfree`, `boardkeys`, `boardmenukeys`: 184 tests green; `npm run build`, `lint:changed`, `rulecheck`, `docsize`
  clean. Chat 240, after F1's fix — 15 window and board files, 540 tests green. Chat 241 — `frozen-traffic` 9 of 9
  green after the comment tag; `npm run readings` passes, the one open reading (R2) marked and asked.
- **GitHub, pull request 885:** the run on fd3a58bd7 green in every test group; its Docs guard red for one reason only
  — the scheduler page 90 bytes over its limit once D3163 was stated — fixed by chat 241 (the limit raised 138,300 →
  138,400 under his standing word D2148, named in its report). The run on the last pushed commit is read before his
  look is asked, and its result given in chat 241's closing report and handoff block.
- `Docs: OUTSTANDING 225 items (+4 −0) · DECISIONS D1–D3163 (new: D3141, D3163) · homes OK`
- `docsize: OVER by 23, deferred (D29)` (`HANDOFF.md` 12 lines and `OUTSTANDING.md` 11 over their budgets — a code
  change never trims them)

**§12, the non-substitution checklist:** the eight questions and the tier, in writing — yes · rulings listed, the D3014
clash put to him and answered (D3163) — yes · `npm run readings`: nothing this change builds left "not asked" — yes (R2
asked) · roll-call complete, no blanks — yes (R7 MISSING by design, filed) · the exact production build driven at both
widths — yes · the fixture made through the app's own controls — yes · every required surface seen and operated —
yes · the walk sized in writing first, every order with a result — yes (NOT REACHED halves named above) · the real
downstream result observed — yes (the saved records compared before and after every window; nothing written from a
frozen face) · tests through the real App and button, their set-up calls named — yes · one red break test per wired
place — yes (B1–B6) · the five gates — GitHub's run on the last pushed commit, read before his look · the model reads
done, reconciled, every finding dispositioned — yes · the sheet with pictures and what was NOT walked — yes · his
look — next.

## Walk line

`Walk: docs/handpass/2026-12-03-traffic-frozen.md · 1,799 pictures · 11 surfaces + 6 other windows · 82 orders (A 31,
B 25, C 24, F1's re-walk 2) · MISSING: R7 ruled by design (no saved-plan look on Edit Schedule), filed [PLAN-BANNER-DOOR]`

Carried by a test, apart from the walk: T1–T9 (above). Pictures counted without the `attempt1-*` folders (failed
script runs, not cited): A 678, B 639, C 472, H 10.
