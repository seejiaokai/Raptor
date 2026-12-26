# [LW-RETURN-KEEPS-SEARCH] — Fable's scenario list (a fresh, blind Fable; chat 353, 11 Dec 26), saved whole from its hand-back

# [LW-RETURN-KEEPS-SEARCH] — walk scenarios (fresh, blind Fable designer)

Read: the brief; the Leave War page, OIL page, the Leave War seam file; full rows D3605, D3606, D3316, D3317, D3318, D1421, D1483, D1503, D1506; the backlog item; the earlier sheet's §17; the checklist's lessons; People & accounts §Many squadrons lines (D3316–D3318, D3607, the guard rail lines); the design page's search-box line; and, to find ways in and out, `LeaveWarPage.tsx`, `lwnav.ts`, the state lines of `BalancesPage.tsx`, the callers of `setBalancesUp` / `setApprMode` in `Chrome.tsx`, `Matrix.tsx`, `sync.ts` (`openWarAt`, `openNewPeriod`), the page lines of `Shell.tsx`, and the two added tests. No file changed. I did not run the app.

What the two added tests already hold (so the walk need not re-prove them by figure, only on screen): left from Balances in Days taken with "Reaper" typed → back on Balances, Days taken, "Reaper", the grid hidden; left from Grid → Grid; squadron changed on another page while Balances was left up → Balances, Days taken, box empty. Everything below is what those do NOT show: a real browser, a phone, the other ways out and in, the grid's first frame afterwards, and what else now stays alive on a page that used to be torn down on leaving.

The one structural fact the walk should lean on: before this change, leaving the Leave War took the Balances page off the screen entirely, so everything on it started fresh. Now it stays alive, hidden, for as long as he is away. So every half-open thing on Balances (a half-typed figure, an open grade list, the Grades window, the phone's zoom, the list's place) now survives a trip away, whether or not anyone ruled that it should. Scenarios 6–9 and questions Q1–Q3 come from that.

---

## 1. Scenarios (most important first)

**S1 — the ruled case, desktop.** Saber (admin), desktop, 142.
Leave War → Balances → Days taken → type "Reaper" in "Find a person" → press Help in the top bar → press Leave War.
EXPECTED: Balances tab lit; Days taken lit; "Reaper" in the box and the list still narrowed to Reaper; the heading still "DAYS TAKEN IN <the period in View>"; the window at its very top (tab row flush under the top bar); no grid, no grid's bottom scroll bar, no pinned dates showing anywhere. Picture the FIRST frame after the press as well as the settled one (lesson 10): no flash of the grid, no flash of an empty box.

**S2 — the same, iPhone width (402 and 375), folded search.** Saber, phone.
Balances → press the magnifier → type "Reap" → ☰ → Quals → ☰ → Leave War.
EXPECTED: Balances up; the search line shown open under the bar with "Reap" in it; the magnifier lit; the list narrowed; the heading row flush under the bar with nothing showing between or behind (D1504/D1505). Each tap pictured within ~100ms of the lift and settled (lesson 30). Then press the magnifier: box empties and folds, the full list back — the fold still works after a return.

**S3 — the other half: left from Grid.** Saber, desktop, then phone.
Balances → type "Reaper" → press Grid → scroll the grid down and sideways to, say, June → Inputs → Leave War.
EXPECTED: Grid, at the same place down and across; pinned dates and names in place; month strip lighting the month he was on. Then press Balances: this is NOT ruled to be kept or cleared by D3606 within the same visit — record what shows (today: the page starts fresh, default Balances view, empty box) and see Q4.

**S4 — the other half: left from Approvals (D1421 still ends the visit).** Saber, desktop and phone.
Approvals → approve one line (it stays lit "Approved") → pick a month chip → Help → Leave War.
EXPECTED: Grid, where he last was on the grid (not at Approvals' scroll place); Approvals tab not lit; pressing Approvals shows a fresh visit — the decided line gone, chips back to default. Also from the slim "Back to Approvals" bar (tap a request's dates, then leave): returns on Grid, no slim bar.

**S5 — Balances → Approvals → away.** Saber, desktop.
Balances, Days taken, "Reaper" typed → press Approvals → Help → Leave War.
EXPECTED: Grid (he left from Approvals). Press Balances: record whether Days taken / "Reaper" are there (today: fresh). Must NOT land on Balances.

**S6 — after a return on Balances, the grid still works (the hidden grid's first showing).** Saber, desktop at 125% (a browser started at 125%, per the standing note about his PC) and phone.
Grid scrolled to August, part-way down → Balances → Help → wait 60 s → Leave War (lands on Balances) → press Grid.
EXPECTED: the grid at August, same place down; pinned dates row pinned under the top bar, names column pinned; the month strip correct; the bottom scroll bar present and the right width; on a desktop the whole year fills in within a moment (scroll to January and December — no blank months); the day-hover ring works; a tap on a day opens its window. Picture the first frame after pressing Grid. Repeat in WebKit (lesson 10).

**S7 — while away, nothing of the Leave War leaks onto the other page.** Saber, desktop and phone.
Leave from Balances to Help, Edit Schedule, Inputs, Quals, Tracker in turn.
EXPECTED on each: no Leave War bottom scroll bar, no manning bubble, no Balances bar or search line, the other page's own scroll untouched (opens where that page should), and its speed ordinary (typing on Edit Schedule is not sluggish while Balances sits hidden).

**S8 — squadron changed while away, and the half kept.** Saber (holds 142 and 149), desktop then phone.
142 Balances → Days taken → "Reaper" → Help → pick 149 in the squadron picker → Leave War.
EXPECTED: Balances up, Days taken kept, box EMPTY (on a phone: folded away, magnifier unlit), 149's people, 149's period in the heading. Then type "Viper" (a 149 name), Help, Leave War: "Viper" kept (the new rule holds in the new squadron too).

**S9 — squadron changed ON the page (the unchanged rule).** Saber, desktop.
142 Balances, Days taken, "Reaper" → pick 149 with Balances on screen.
EXPECTED: stays on Balances, Days taken, box empty, 149's rows; an open grade list shuts. (Guard against the change having disturbed D3318 as built.)

**S10 — there and back while away (D3317's case).** Saber, desktop.
142 Balances, "Reaper" typed → Help → pick 149 → (do NOT open the Leave War) → pick 142 → Leave War.
EXPECTED per D3317's words ("going 149 → 142 → 149 opens 149 whole, its filter gone"): box empty. This is the case most likely to slip, because the hidden page may never have "seen" 149. Whatever shows, picture it — and see Q5, since D3318's "a page that did not itself change squadron keeps its filter" can be read the other way.

**S11 — the bell's Leave War line while Balances was left up.** Ranger (member), phone and desktop; Saber decides one of Ranger's bids first.
Ranger: Balances, type "Sab" → Help → bell → tap "Your leave · … approved".
EXPECTED: the Leave War opens on the GRID at that day, the cell ringed in cyan; Balances not lit. Then press Balances: record what shows (fresh, or "Sab" kept?) — Q4. Repeat with the bell tapped while ON Balances (the grid must come up at once, ring in view, not hidden behind Balances).

**S12 — the bell's bidding line ("Bidding opens/closed") from another page with Balances left up.** Ranger, phone.
EXPECTED: Grid on that period, not Balances.

**S13 — the member-view switch.** Saber, desktop and phone.
(a) Balances, "Reaper", Days taken → tap his name badge (member view) while on Balances. EXPECTED: stays on Balances, now a member's page (no Grades…, no lock switch, only his own row in boxes); record whether "Reaper" stays (same squadron, so by D3607 "keeps the squadron in view" nothing should clear — Q6).
(b) Balances, "Reaper" → Help → switch to member view there → Leave War. EXPECTED: Balances, member's page; no Approvals tab; nothing of an admin's left open (see S16).
(c) the reverse, member view → admin view, same two ways.
(d) Approvals up → switch to member view → the Approvals page gone at once, Grid shown; then leave and return: Grid.

**S14 — sign-out and a second person.** Desktop.
Saber: Balances, Days taken, "Reaper" → sign out → sign in as Ranger → Leave War.
EXPECTED: Grid, first-visit landing (first open date from today, else today); pressing Balances shows the default Balances view, empty box. Saber's words must never be shown to Ranger. Also: Saber signs out and back in as Saber → Grid, fresh.

**S15 — a reload.** Saber, desktop and phone.
Balances, Days taken, "Reaper" → reload the browser → (signed in again if asked) → Leave War.
EXPECTED: Grid, landing as on a first visit; Balances fresh. (A picked view and a search are for the visit only; nothing ruled keeps them over a reload.) Also the refresh card's Refresh button (where the squadron changes without his press): same as a reload.

**S16 — things left half-open on Balances.** Saber, desktop; then Ranger for (a).
For each, leave to Help and come back, and picture what is there on return:
(a) a figure half-typed in a box (Saber: Reaper's Official bal "12" typed, not entered; Ranger unlocked: his own CCL). Before the change this box was torn down on leaving. Record: is the figure saved, dropped, or still half-typed in the box? Was he asked "Discard what you typed?" on the way out? Nothing may be saved that he did not enter, and nothing half-typed may be saved later without a press.
(b) a row's grade list open (tap a grade box) → leave → return: the list must not be floating detached or over the wrong row; a pick in it must write the right man's grade. Scroll the list first, so the anchor row has moved.
(c) the Grades… window open → leave by ☰/the bell (whatever can be reached with it open) → return: either shut or exactly as left, never a backdrop with no window.
(d) a red tag showing ("Type the Official bal first", "Type a figure") → leave → return: tap away, tap the box afresh (lesson 16).
See Q2.

**S17 — the list's place and the phone's pinch.** Saber, phone, then desktop.
Balances → pinch out until every column fits → slide the figures sideways → scroll the list to its foot → Help → Leave War.
EXPECTED (the code's own note says the page's scroll is kept; D3606 names only the view and the words — Q1): record the zoom, the sideways slide and the place in the list on return. Whatever it is: the names column still pinned, the heading row a solid strip flush under the bar, no torn rows, nothing behind the bar (D1504, D1505, D1519). Then pinch again part-way down the list (lesson 13), pictured mid-pinch.

**S18 — the OIL tracker over Balances (D1503 must still hold).** Saber, phone and desktop.
(a) Balances, Days taken, "Reaper" → Reaper's OIL "0 ›" → tracker → ✕. EXPECTED: back on Balances, same view, words, place, zoom.
(b) the same, but leave the Leave War with the tracker UP (Help), then return. EXPECTED: not ruled which shows first — picture it; then ✕ (if the tracker is up) must close onto Balances as left, not the grid, and never onto a blank card. If Balances shows with the OIL tab still lit, or the tracker shows with Balances' search line over it, that is a fault.
(c) the OIL tab pressed while Balances is up, then another page, then back; then the Grid tab.
(d) a person window opened from Balances (tap a name) → leave → return: the window either shut or as left; its OIL line → tracker → ✕ → Balances.

**S19 — Settings, Rearrange and an event's Move over Balances.** Saber, desktop and phone.
(a) Balances, "Reaper" → ⚙ → "Rearrange the grid". EXPECTED: the Grid comes up in Rearrange (Balances put down). "⇅ Done" → press Balances: record fresh or kept (Q4).
(b) Balances → ⚙ → Events… → an event's Move. EXPECTED: Grid in move mode.
(c) Balances → ⚙ (Settings window open over it) → leave by the bell or ☰ → return: Settings shut or as left, Balances under it as left; never Settings over a hidden grid with a blank card.
(d) Balances → ⚙ → Calendar… (the scheduler's Calendar window) → close → still Balances as left.
(e) Enter Rearrange from the Grid, then go to another page and back: still as before the change (not Balances).

**S20 — My leave and the person window's leave line from Balances.** Ranger, phone.
Balances, "Ran" typed → My leave → tap one of his leaves. EXPECTED: Grid at that day, ringed. Leave to Help, return: Grid (he left from Grid). Press Balances: record (Q4).

**S21 — the period changed while on, and while away from, Balances.** Saber, desktop.
Days taken, "Reaper" → View → pick JAN – DEC 27 (on the page). EXPECTED: heading follows the period; same squadron, so "Reaper" stays (record). Then: Balances left up → Help → the Holidays list (Calendar window, from the schedule side) on dates no period covers → "create the period" offer. EXPECTED: the Leave War comes forward with the New-period window in sight and usable; record what is under it (Balances as left, or Grid) and that after Create the heading / rows are the right period's; after Cancel he is where he was.

**S22 — the clash note / "Decide it in Approvals ›" with Balances left up.** Saber, desktop and phone; needs a clash for a man with no row (a SANS man with SANS off the war) and one for a man with a row.
From Balances, and from another page with Balances left up, tap the clash. EXPECTED: with a row — the Grid at that day, the day opened for him; without a row — Approvals with his request ringed. Never Balances with the thing asked for hidden behind it. (If the clash note is not shown on Balances at all, record that as today's fact.)

**S23 — midnight with Balances left up and the app elsewhere (lesson 29).** Saber and Ranger, clock moved.
Balances, Days taken, "Reaper" → Help → move the clock past midnight (and once past 31 Dec → 1 Jan) → Leave War.
EXPECTED: Balances, Days taken, "Reaper" kept; every figure that reads today follows the new day without a reload (1 Jan: the rolled-over LVE figures, "till 31 Dec"); press Grid: today's ring on the new day, a member's locked days moved. His own move of squadron at midnight (the sheet's old MISSING item) stays MISSING unless a door exists — say so.

**S24 — hidden for a long time, changed underneath (lesson 10).** Two browsers are not possible (per-browser store), so: Saber on Balances with "Reaper" → Admin → Users / Quals: rename Reaper's callsign, or archive him, or post him out → Leave War.
EXPECTED: Balances with "Reaper" still in the box; the list is true to now — the renamed man no longer matches (an honest empty result with its heading, not a stale row), the archived man gone. Also: on Inputs, file an approved leave for a man → return: his Days taken / Pending figures are up to date with no press. Wait past 5 minutes idle on the other page before returning, in WebKit too; first frame pictured.

**S25 — plain-user round on Balances after a return (D1557).** Saber then Ranger, phone and desktop, having come back onto Balances by S1's route.
Press every control once: Balances / Days taken both ways; search typed, cleared by hand, Escape on a phone; "Lock for members" on and off (Ranger's page follows: padlock, "Locked by admin"); a grade picked; Grades…; a figure typed and entered (the person window and the grid's LVE figure then show it); OIL "›"; a name tapped; each tab in the tab row. EXPECTED: each behaves as on a first visit; pinned names and headings hold; "Only leave after post-in is deducted." line in place; no control dead after the return (keyboard: Tab reaches the box, focus is not stuck on something hidden).

---

## 2. Ways out and back the walk must cover

Do each from **Grid**, **Approvals** (page, and slim bar) and **Balances**, phone and desktop. Expected return: from Grid → Grid where he was; from Approvals → Grid where he last was on the grid, visit ended; from Balances → Balances as left (same squadron).

| Way out | Way back | Note |
|---|---|---|
| Top bar / ☰ to each other page (Edit Schedule, View-only Sched, Board, Inputs, Quals, Tracker, Admin, Help) | the Leave War button | S1–S4, S7 |
| the same | the bell's Leave War line (a decision; bidding opens/closes; "added and approved") | always Grid, day ringed — S11, S12 |
| the same | a button that brings the Leave War forward: the Holidays list's new-period offer; OIL's "create the period" offer for an uncovered weekend; the clash note | S21, S22 |
| "Show on the schedule ›" style jumps OUT of the war (the Calendar… line in ⚙, an Inputs-filed entry's window, a clash's "leave's own window on the Inputs page") | the Leave War button / browser Back if the app uses it | from Balances where reachable |
| the squadron picker — on the page | — | S9 |
| the squadron picker — on another page, once and there-and-back | the Leave War button | S8, S10 |
| a bell line / button that brings another squadron into view | the Leave War button | search empty, page kept |
| a View holder's pick of a squadron where he holds View only (the Leave War button is hidden there), then back to his own | the Leave War button | Q5's sibling: what shows |
| the member-view switch (name badge), both directions, on the page and on another page | — | S13 |
| sign-out → same person; sign-out → another person | sign in, Leave War | S14 |
| browser reload; the refresh card's button | Leave War | S15 |
| midnight with the app left on another page | Leave War | S23 |
| phone: the app put in the background / screen locked on another page, reopened | Leave War | his iPhone only — name it for his look |
| browser Back/Forward, if the app answers them at all | | record what happens; not ruled |

## 3. What the change could break elsewhere

- **The grid's landing and first showing.** After a return onto Balances the grid has not been shown since before he left: its first showing on pressing Grid (S6) — place, pinned rows, month strip, bottom scroll bar, the desktop's whole-year fill, no January drift. Also the very first visit of a session still lands on the first open date from today (unchanged), and a bell ring still beats that landing.
- **The window's scroll.** Balances scrolls inside itself; on return the window must be at its top. Come back after leaving the OTHER page scrolled far down (Help's foot): Balances' tab row must sit under the top bar, not scrolled off. And the other page's own scroll must not be yanked when he leaves (S7).
- **The OIL tracker from Balances** (D1503) and from a person window opened there — S18; the tracker left up across a trip away is new ground.
- **Settings, Rearrange, an event's Move** put Balances down (S19) — still true, and Rearrange entered then left by another page must not come back on Balances.
- **The pinned rows / phone layout**: names column, heading row flush under the bar, nothing behind the bar at every zoom after a return (S17); the slim "Locked by admin" line on a member's phone still under the bar.
- **A phone's folded search box**: returns open with its words; folds and empties on the magnifier, on Escape, and at a squadron change while away (returns folded, magnifier unlit) — S2, S8.
- **Days taken's period**: follows View's period on return, after a period change made elsewhere (the bell's bidding line selects another period; the new-period offer) — S21; over 1 Jan — S23.
- **Approvals' visit**: still ends on leaving, and Balances coming up still ends it; the tab's count correct on return.
- **The member's page**: a lock switched by the admin while the member's Balances sat hidden (same browser cannot show this; carry by the test or name MISSING).
- **Speed**: Balances' rows now stay alive while he works elsewhere — typing on Edit Schedule and dragging on the Board with Balances left up should feel as before (S7); the return itself should be instant.
- **Keyboard**: on return, focus is not inside the hidden grid or a control of the page he left; Tab from the top bar reaches Balances' controls.
- **Mid-edit leftovers** now surviving a trip away — S16.

## 4. Questions for him (not decided here)

**Q1 — the place in the list and the phone's zoom.** Saber on his iPhone has Balances pinched out to show every column and scrolled down to the WSOs, goes to Quals and comes back. D3606 names the page, its view and the search words; D1503 (the OIL tracker's return) names "place in the list and zoom" too. On a return from another page: also the same place and zoom, or back at the top at normal size? (The build keeps them, by its own note.)

**Q2 — something half-done on Balances when he leaves.** Saber has typed "12" into Reaper's Official bal without pressing Enter (or has a grade list or the Grades window open) and presses Help. Before, leaving always closed these. Now: should a half-typed figure be dropped, be saved, or still be sitting in the box when he comes back an hour later? The guard-rail rulings say half-typed work is dropped at a squadron pick; nothing says what a plain page change within the squadron does here.

**Q3 — the OIL tracker left up.** Saber opens Reaper's OIL from Balances, then goes to Help with the tracker still open, and comes back. Should he find the tracker still open (closing onto Balances), or Balances itself?

**Q4 — Balances put down by something other than leaving.** D3606 covers leaving the Leave War from Balances. Within the Leave War, Saber on Balances (Days taken, "Reaper") presses Grid — or Approvals, or a leave line in My leave, or "Rearrange the grid", or taps a bell line — and later presses Balances again. Today that opens Balances fresh (Balances view, empty box). Is that still wanted, now that going all the way to Help and back keeps them? (The same squadron throughout.)

**Q5 — to another squadron and back without opening the Leave War.** Saber on 142's Balances with "Reaper" typed goes to Help, picks 149, then picks 142 again, then opens the Leave War. D3317 says a search is never kept across a change ("149 → 142 → 149 opens 149 whole"); D3318 says a page that did not itself change squadron keeps its filter. Box empty, or "Reaper" still there? The same for a View holder who picked a squadron where the Leave War is not offered to him and came back.

**Q6 — the member-view switch.** Saber on Balances with "Reaper" typed taps his name badge to the member view (same squadron, D3607). Do the words stay? And the reverse.

**Q7 — left from Approvals, having come from Balances** is taken as "Grid" (D1421) in S5; and **left from Grid with a search still typed on Balances** as "Grid, Balances' words not ruled". If he wants either different, it is his to say — both follow the agent's reading in D3606's row, which he has not been asked about case by case.

## What only his iPhone can show (name on the look card)
The first frame of the return on Balances (any flash of the grid or of the top bar), the keyboard rising over the folded search line after a return, the pinch after a return, and the app reopened from the background on another page.
