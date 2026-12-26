# Scenario list — a fresh, blind Fable (Agent, model fable), [USERS-SWITCH-CLEARS-FILTER] his D3315

Head (5 Dec 26): a fresh Fable helper, read-only, on the same exported copy of `6ebc77c51` and the same brief (`2026-12-05-users-switch-clears-scenarios-brief.md`); blind to Astra's list; ~6 minutes, 22 tool calls. Its report file follows unchanged.

---

# Scenario list — Admin → Users: every change of the squadron in view clears the Filter's ticks and the search (D3315)

Designer: the fresh, blind Fable (prefix F). Read-only, from the exported copy at commit `6ebc77c51`. No handoff block
was pasted into my context; no other designer's or reader's report was opened. Nothing was run but grep/sed reads.

## 0. What I read, and what the build does (so each EXPECTED has a footing)

- Rows opened in full: D3315, D3316, D3007, D3005, D3305, D3289, D3169, D3222, D3103, D2654, D2652. **D3293 has no full
  row in `.claude/decisions-full/`** (the grep returns nothing) — it is cited by D3315 and the job item only; say so to
  the host (it may sit in the archive; I did not need it, D3315 "states it whole").
- Look-only rows for `[USERS-SWITCH…`: I did not find any cited in the job item; the brief's "none" stands as far as I read.
- The build (`UsersPanel.tsx`, the block under "A CHANGE OF THE SQUADRON IN VIEW OPENS ITS LIST WHOLE"): the page holds
  the squadron it last drew (`listUnit`); on a draw where `pageUnit('own')` differs it empties the search, the ticks and
  the search-time presses on the folds (`folds.q`), in that same draw. **It clears nothing else**: the folds he tapped
  with no search (`folds.tap`, the Archived fold among them), the Filter panel's own open/closed state (a `useState`
  inside `UsersFilterBox`), the keys' focus in the search box. The open row and the add form are closed by an older
  rule ("no entry outlives a change of the squadron in view"); the scroll goes to the top by D3222's effect (only while
  Users is on screen and no landing came with the pick).
- The squadron the build watches is **the Users list's** (`pageUnit('own')`), not the top bar's schedule squadron.
- **The Admin page is taken off the screen whole whenever another page (Sched, Quals, Tracker…) is opened** (`Shell.tsx`:
  the Admin page is drawn only while Admin is the page). So leaving Admin and coming back already opens Users with no
  ticks and no search, squadron changed or not — older behaviour, "kept while the page is open". A sign-in also sends the
  page to the schedule. This matters for sizing: the only places a tick can *survive* to meet a squadron change are
  (a) Users on screen, (b) another Admin card on screen, (c) the phone's list of Admin cards.
- Ways the Users list's squadron can change that I found in the code: the picker / ☰ menu (`pickSquadron`); a bell line
  (`enterForLine` — access alert, posting line, Plan line); "Edit on 142 →" (`editOnPress` → `pickSquadron` → landing);
  the check every redraw runs (`maybeReenter`): his own move at midnight, **a Plan or View of his taken or ended while he
  is on that squadron's pages** (→ his home), and re-entries for the Leave War / Tracker; the member-view switch
  (`enterRoleView`); an Undo that takes a right or a squadron away.
- People of the demo world relied on: **Saber** (master admin, 142), **Hunter** (142's second admin, not a master),
  **Ranger** (142 member), **Kestrel** (149's admin), **Osprey** (149 member), **Raven** (a 149 WSO — the ruling's own
  example), **Cinch** (a 142 man, D2652 N7's example). A third squadron (150) exists only once "+ New squadron" is
  pressed.
- Measures a walker reads (ids from the code): the Filter button `#accFilter` (words "Filter" / "Filter · n", lit class
  `on`), the search `#accFind` (its value), the Showing line `#accShowing` ("Showing n of m · Clear"), "Nobody matches."
  `#accNoMatch` / `.od-gnomatch`, the panel `#accFilterPanel` (ticks `[data-ftick]`, "Clear all" `#accFilterClear`),
  rows `.acc-row[data-person]`, the ring `.acc-row.acc-ring`, the add form `#accAddBlock`, "Edit on 142 →" `#accEdEditOn`.

"The narrowed page" below = the drawing's own set-up: **WSOs ticked and "r" typed** on 142's Users, the Filter button
reading "Filter · 1" and lit, the Showing line in sight. "WHOLE" = Filter button reads "Filter", not lit; search box
empty; no Showing line; no "Nobody matches."; the list holds pilots as well as WSOs, all of the squadron picked — the
drawing's pictures 3 (desktop) and 6 (phone).

---

## 1. Ranked scenarios

### MUST

**F1 — a bell line about a man of another squadron whom the tick does NOT hide (the question's own example)** · MUST
- Why it could fail: before D3315 the landing only let go of ticks that hide the man (D3007). Raven is a WSO: "WSOs"
  does not hide him, so only the new line clears it. In the app the entry and the landing arrive in ONE redraw (the
  unit test makes them two) — the landing reads the ticks "as already gone" (`filtIn`); a wrong order would ring nobody
  or keep the tick.
- Who/where: Saber; desktop and phone.
- Setup: sign in Kestrel → 149's Users → open Raven's row → "Post out…" dated a few days ahead, save (a posting line now
  goes to Saber). Sign out; sign in Saber → Admin → Users (142) → tick WSOs, type "r".
- Action: open the bell, tap the line about Raven.
- EXPECTED: 149's Users, WHOLE, Raven's row ringed and in the middle of the screen (D3315; ring D1691/D3007).
- Disproves: "Filter · 1" still lit; "r" still in the box; a Showing line; Raven not ringed; the page still 142's.
- Second side (search hides him, tick does not): same with "zz" typed instead of "r" → same EXPECTED.

**F2 — the squadron picker, Users on screen, desktop** · MUST
- Why: the plain route; the picture of record (3).
- Saber, desktop 1536×864. The narrowed page on 142 → pick 149 in the top bar's squadron menu.
- EXPECTED: WHOLE, 149's list, the page at its top with "People" the lit jump (D3315; D3222, D3103).
- Disproves: any of the WHOLE measures; rows of WSOs only; scroll not 0.

**F3 — the same on the phone, by the ☰ menu** · MUST
- Why: the phone's picker is another component (the ☰ drawer); it closes itself around the pick, and the page behind
  it redraws under the panel (lessons 4, 30).
- Saber, WebKit 402×874 touch. Admin → Users (drilled in), the narrowed page → ☰ → pick 149.
- EXPECTED: the menu closed; 149 WHOLE (picture 6). A picture within ~100 ms of the lift, and the settled one.
- Disproves: as F2; the menu left open; the keys up over nothing.

**F4 — the first frame after the pick** · MUST
- Why: the promise is "opens with its whole list", and the build claims no frame draws the new squadron narrowed.
- Saber, desktop and phone. The narrowed page on 142. Before the pick, start a recorder on the page (a
  MutationObserver noting, at every change, the page's squadron heading, `#accFilter`'s words, `#accFind`'s value,
  whether `#accShowing` exists, the row count) and film it.
- Action: pick 149.
- EXPECTED: no recorded moment in which the list is 149's AND (the Filter reads "Filter · 1" OR the box holds "r" OR
  a Showing line stands OR the rows are WSOs only) (D3315; lesson 22).
- Disproves: one such record, or one film frame of 149 narrowed.

**F5 — a pick made while another Admin card shows (desktop)** · MUST
- Why: Users stays mounted but hidden; the clear must happen there, and the landing/scroll effect is skipped while
  hidden.
- Saber, desktop. The narrowed page on 142 → press the Squadrons card → pick 149 in the top bar → press Users.
- EXPECTED: 149 WHOLE the moment Users shows (D3315's own words). RECORD where the page stands (top or not) and
  which jump is lit — D3222 speaks only of a pick with Users on screen; "a reading — shown to him" if it is not the top.
- Disproves: WHOLE measures. Also look at the left column's jumps while Squadrons shows: their counts are 149's.

**F6 — the same on the phone: a pick from the Admin card list, and from inside another card** · MUST
- Why: on a phone Users is "not shown" both under another card and under the list of cards — two hidden states.
- Saber, phone. (a) the narrowed page → back to the list of Admin cards → ☰ → pick 149 → tap Users. (b) the narrowed
  page → back → Squadrons → ☰ → pick 149 → back → Users.
- EXPECTED: 149 WHOLE in both (D3315).
- Disproves: WHOLE measures; the phone's row of jumps lit somewhere other than People at the top.

**F7 — "Edit on 142 →"** · MUST
- Why: its landing already let go of ticks and search for the row it opens (D2652 N5) — check nothing of 149's
  narrowing comes back after the six-second ring ends, and that the row opens whole.
- Saber, desktop and phone. Setup: on 142's Users open Hunter's row, give him Plan of 149, Save (he now stands on 149's
  page under "From other squadrons"). Pick 149 → Users WHOLE → tick Pilots, type Hunter's callsign's first letters so
  his short row shows → open it.
- Action: press "Edit on 142 →".
- EXPECTED: 142's Users, WHOLE, Hunter's row open whole and ringed, in the screen's middle (D3315, D2652 N5). After 7
  seconds: ring gone, still WHOLE.
- Disproves: "Filter · 1"; the typed letters still in the box; his row not open; the page scrolled to the top over the
  ring (D3222: not where a landing came with the pick).

**F8 — his own move at midnight, Users open** · MUST
- Why: nobody presses anything; the change arrives on the app's own midnight wake (lesson 29). The unit test only
  calls the entry directly.
- Hunter (142's admin), desktop; repeat the last step on a phone. Setup: sign in Saber → 142's Users → Hunter's row →
  "Post out…" to 149, from tomorrow → save. Sign out, sign in Hunter → Admin → Users → the narrowed page. The walk's
  clock, left running, is stepped to 23:59:50 and let run past 00:00:01; nothing is reloaded or pressed.
- EXPECTED: if Admin → Users is still his page on the new day it is 149's and WHOLE (D3315 "his own move at midnight").
  RECORD exactly what page he stands on and what it says (whether he is an admin in 149 after the move is not this
  job's); if he was moved off Admin, open Admin → Users: WHOLE.
- Disproves: 149's list with "Filter · 1" / "r"; 142's list still drawn after midnight.
- F8b (the page hidden at midnight, lesson 10): same, but another Admin card (Data) is on screen at midnight; and once
  with the browser tab hidden across midnight and shown again → come back to Users: WHOLE.

**F9 — within one squadron: a midnight on which he does NOT move keeps everything** · MUST
- Why: the other side of F8 — a clear tied to "the day changed" instead of "the squadron changed" would pass F8.
- Saber, desktop. The narrowed page on 142; clock past midnight, page open.
- EXPECTED: "Filter · 1" lit, "r" in the box, the same rows (as on the build today; D3315 "within one squadron nothing
  changes").
- Disproves: anything cleared.

**F10 — within one squadron: a bell line about a man of the squadron in view** · MUST
- Why: must stay as D3007 — and D3007 has three cells; a clear-all slipped onto every landing would pass F1.
- Kestrel on 149's Users (or Saber on 142's), desktop + phone. Make a posting line about a WSO of the squadron in view
  (another admin posts him out, as F1's setup).
  - (a) WSOs ticked, no search, tap the line → EXPECTED tick STAYS ("Filter · 1"), he is ringed (D3007 "ticks that leave
    him on the page stay").
  - (b) WSOs + role "Admin" ticked (Admin hides him) → EXPECTED every tick goes, whole list, ringed (D3007).
  - (c) WSOs ticked and a search typed that does not find him → EXPECTED the search cleared, the WSOs tick stays, ringed
    (D3005/D3007 "as the tap clears the whole search").
  - (d) WSOs ticked and a search typed that DOES find him → RECORD whether the search stays (as on the build today).
- Disproves: (a)/(c) "Filter" unlit; (b) any tick left; nobody ringed.

**F11 — within one squadron: the four jumps, pressed on Users itself** · MUST
- Why: D3289 — "a jump pressed on Users itself never touches them, even where they hide the whole group".
- Saber on 142, desktop (left column) and phone (the row of jumps under the search). Tick so that a group is emptied
  (e.g. a CAT nobody in Incoming holds), type nothing. Press People, Outgoing, Incoming, "From other squadrons"/"Others"
  in turn.
- EXPECTED: the ticks stay through each; "Filter · n", "Showing 0 of …" and "Clear" stay in sight; "Nobody matches."
  under the emptied group's heading (D3289, D3085). With a search typed as well: RECORD what a jump on Users does to it
  (as on the build today).
- Disproves: a jump clearing a tick.

**F12 — within one squadron: the jumps pressed from another Admin card** · MUST
- Why: D3169/D3305 keep their own rule (search always cleared; ticks go only where they hide EVERYONE in the group).
- Saber on 142, desktop. (a) tick WSOs (hides only some of People), type "cinc" → Squadrons card → press People under
  Users → EXPECTED Users at People, search empty, "Filter · 1" STAYS (D3169, D3289). (b) ticks that empty Incoming →
  Squadrons → press Incoming → EXPECTED every tick gone (D3305). (c) the mixed order: narrowed → Squadrons → pick 149 →
  press Incoming under Users → EXPECTED 149 WHOLE at Incoming (D3315 first, nothing left for the jump to judge).
- Disproves: (a) the tick gone; (b) a tick left; (c) anything of 142's narrowing on 149.

**F13 — a pick the app refuses changes nothing** · MUST
- Why: "every change of the squadron" — a refused pick is no change; a clear run on the press instead of the change
  would lose his ticks while he stays on 142.
- Saber, desktop + phone (☰). (a) The narrowed page; open a WSO's row found by "r", change his role (not saved) → pick
  149 → EXPECTED the "Blocked:" note, still 142, "Filter · 1", "r", the row open with its change (the guard, D2627).
  (b) "+ Add a person" open with a callsign typed → pick 149 → the same. (c) Tracker with unsaved chart edits, then
  Admin → Users narrowed → pick 149 → the Tracker's question → **Stay** → EXPECTED nothing cleared; then pick again →
  **Discard them** → 149 WHOLE. (d) pick the squadron already in view (142 in the menu) → nothing changes. (e) open the
  picker / ☰ and close it without picking (✕, Escape, tap outside) → nothing changes.
- Disproves: any tick or the search lost while the squadron stayed.

**F14 — a pick and back: nothing remembered** · MUST
- Why: "it's a new page" both ways; a per-squadron memory, or a second pick not seen, would bring the old ticks back.
- Saber, desktop + phone. Narrowed on 142 → pick 149 (WHOLE) → tick Pilots, type "a" → pick 142.
- EXPECTED: 142 WHOLE — neither WSOs/"r" back nor Pilots/"a" carried (D3315).
- F14b (hidden, both changes unseen): narrowed on 142 → Squadrons card → pick 149 → pick 142 → Users. EXPECTED 142
  WHOLE (two changes of the squadron in view; "every change", D3315). **A reading — shown to him** if the build keeps
  them: he comes back to the squadron he narrowed and may read it as "the same page".
- F14c (two picks quickly): on Users, pick 149 then 142 as fast as the menu allows (and by keyboard on the desktop,
  if the picker takes keys). EXPECTED 142 WHOLE.
- Disproves: "Filter · 1" or a search value on 142 at the end.

**F15 — the admin with Plan of another squadron (not a master)** · MUST
- Why: his page follows the pick only by his Plan (`pageUnit` reads the Plan); a different branch from the master's.
- Hunter, after Saber gave him Plan of 149 (F7's setup). Desktop + phone. Narrowed on 142 → pick 149 → WHOLE; tick
  something → pick 142 → WHOLE.
- EXPECTED: D3315, both ways.
- Disproves: WHOLE measures.

**F16 — a change he did not make: his Plan of the squadron in view ends** · MUST
- Why: named by neither test nor ruling list but inside "every change … a change he did not make himself"; it arrives
  through the redraw check (`maybeReenter` → his home), not through a pick.
- Hunter with Plan of 149, on 149's Users, ticked and typed. The only one-tab road by presses is his own: open his own
  short row under "From other squadrons" on 149's page and take the Plan away (or lower it to View), Save. If the page
  does not let him change his own row, RECORD that and drive it the two-people way (Hunter's tab left on 149's Users
  narrowed; sign-out is not possible without losing the page — so say "not drivable in one tab", and the host covers it
  by the unit level).
- EXPECTED: his pages fall back to 142; when Admin → Users is next on screen it is 142's and WHOLE (D3315 "every
  change"). RECORD the page he lands on and any note said. Then **Undo** → RECORD what it gives back (the Plan; whether
  149 comes back into view) and that whatever squadron Users then shows is WHOLE.
- Disproves: 142's Users drawn with 149's ticks or search.

**F17 — the plain-user round (the order's §7.0a), one long pass on each device** · MUST
- Why: the everyday use end to end; every opener and closer pressed.
- Saber, desktop then phone (WebKit, touch). On 142's Users:
  1. Open the Filter panel; tick WSOs; close it three ways in turn (the button again, Escape, a tap outside), reopening
     between. Type "r". Read the Showing line. Press the Showing line's "Clear" → all gone; redo. Open the panel, "Clear
     all" → ticks gone, search kept (RECORD); redo.
  2. Open a row found; Cancel; open it, change his CAT or role, Save; read the row, the Quals page's row for him and the
     bell line it sends (the other places that show it) — come back by the Admin card (note: leaving Admin for Quals
     opens Users afresh, as on the build today; re-make the narrowing).
  3. Undo the change (top bar) → row back as it was; **the ticks and the search stay** (within one squadron).
  4. "+ Add a person": open, Cancel; open, Escape; open, type a callsign, Cancel. Ticks and search stay throughout.
  5. Open the bell and close it (its own ✕, Escape, a tap outside); open ☰ (phone) and close it each way. Nothing changes.
  6. Go to the Squadrons card and back: ticks and search stay (as on the build today, D3169's example).
  7. Pick 149: WHOLE. Open a row there, close it. Tick Pilots. Pick 142: WHOLE.
  8. Look at every other place: 149's and 142's schedule, Quals and the Leave War show their own lists untouched by
     any of this (D3316's pages — only looked at, their filters are **out of scope, D3316**).
- EXPECTED: each line above; sources D3315 for 7, "as on the build today" for 1–6.
- Disproves: a tick or search lost in 1–6 other than by its own Clear; anything kept at 7.

### SHOULD

**F18 — a pick with the Filter panel itself open** · SHOULD — **a reading, shown to him** (reading 4)
- Why: the panel's open state is its own and is NOT cleared by the build. A press on the top-bar picker is a press
  outside the panel, which closes it on a desktop — but a pick by keyboard, the ☰ drawer's taps on a phone, and a change
  he did not make (midnight, F8) are not.
- Saber. (a) desktop: panel open with WSOs ticked → click the picker → 149. (b) desktop: panel open → reach the picker
  by Tab/Enter only. (c) phone: panel open → ☰ → 149. (d) Hunter's midnight move (F8) with the panel left open.
- EXPECTED: ticks gone in all (D3315). RECORD whether the panel is open or closed on the new squadron, and if open that
  its CAT chips are the new squadron's and none shows ✓. No ruling says which — put to him if it stays open.
- Disproves: a ✓ on any chip; the button reading "Filter · n".

**F19 — a pick with the search box focused, the phone's keys up** · SHOULD
- Why: the box is emptied under the caret; on iOS a controlled box cleared while focused can keep the old text until the
  next key, or the "search" box's own ✕ can lag (lessons 6, 14, 22).
- Saber, phone (WebKit; the stand-in keys set per walk-scripts §3). Type "r", keys still up → ☰ → pick 149. Then type "a".
- EXPECTED: the box drawn empty (pixels, not only its value), list WHOLE; after "a" the box reads "a" (not "ra") and
  149 is searched for "a". RECORD whether the keys stay up and where the page stands. Name for his iPhone look: only his
  phone shows the real keys' behaviour.
- Disproves: "r" still drawn; "ra"; the list narrowed by a letter the box does not show.
- Desktop twin: box focused, pick by mouse, type at once → same.

**F20 — a pick with a row open, nothing changed** · SHOULD
- Why: the row closes by the older rule; its close must not put back a search (the page remembers "the search and ticks
  as they stood when the row was last on the page" for an open row).
- Saber, desktop + phone. Narrowed; open a WSO's row; change nothing → pick 149.
- EXPECTED: 149 WHOLE, no row open, no note (his own pick). Pick 142 back: WHOLE, the row NOT open (D3315; the open-work
  rule).
- Disproves: a row drawn open with no press; the old search back.

**F21 — a pick with "+ Add a person" open and untouched** · SHOULD
- Saber, desktop + phone. Narrowed; open the add form, type nothing → pick 149.
- EXPECTED: 149 WHOLE. RECORD whether the form is open or folded on 149 and, if open, that "+ Add a person" is not also
  on the page (D2726) and a man added now joins 149 (D2729). Reading 4 — shown to him only if it reads oddly.
- Disproves: WHOLE measures; two add buttons.

**F22 — the order of narrowing does not matter** · SHOULD
- Saber, desktop. (a) tick then type → pick. (b) type then tick → pick. (c) ticks in all three groups (Seat, CAT, Role)
  → pick ("Filter · 3" → "Filter"). (d) search only → pick. (e) ticks only → pick. (f) a narrowing that shows nobody
  ("Showing 0 of n", "Nobody matches.") → pick.
- EXPECTED: WHOLE each time (D3315); in (c) open the panel on 149: no ✓ anywhere, and a CAT that only 142 holds is
  not among 149's chips.
- Disproves: any tick surviving — in particular a CAT tick for a CAT 149 has no chip for (a tick he could not see to
  untick).

**F23 — the folds he opened and shut** · SHOULD — **a reading, shown to him** (reading 4)
- Why: the build clears only the presses made during a search; his taps with no search are kept across the pick, and
  they are keyed by group — so "▾ Archived" opened on 142 is open on 149, and 149's folded heading opened on 142's page
  leaves 142's... RECORD.
- Saber, desktop + phone. On 142 with nothing typed: open "Archived"; open 149's folded squadron heading at the foot;
  shut "From other squadrons". Pick 149.
- EXPECTED: "opens with its whole list" (D3315) does not say. RECORD each fold's state on 149, then pick 142 back and
  record again. Put to him with pictures: is "a new page" also every fold as on a fresh open?
- Second side (a search-time press): type "r", fold a group that has matches, pick 149 → that press is gone (the
  build's `folds.q`); record.

**F24 — the access alert on the bell bringing another squadron** · SHOULD
- Why: a third bell route (no man to ring; a toast instead), through `openBellRequest`.
- Saber on 142's Users, narrowed. Setup: at the sign-in screen ask for access to 149 as a new person (the app's own
  request form). Sign in Saber, Admin → Users, narrow, tap the bell's "waiting for access" alert.
- EXPECTED: 149's Users WHOLE, "Waiting for access" showing the request, the toast "1 waiting for access to 149"
  (D3315; D216).
- Disproves: 149 narrowed (the Waiting list is never filtered, D3092 — so look at People below it).

**F25 — a Plan line on the bell bringing another squadron** · SHOULD
- Why: the third landing kind (`sqplan`), ringed.
- Saber. Setup: Kestrel on 149 gives Osprey… no — a Plan is given to an outside man: Kestrel gives Ranger (142) View
  or Plan of 149 (the line goes to master admins with 149 on, never the presser — D2654 E6). Sign in Saber, 142's Users
  narrowed with a tick that does NOT hide Ranger, tap the line.
- EXPECTED: 149's Users WHOLE, Ranger ringed where he stands ("From other squadrons", its fold opened for him).
- Disproves: tick kept (it did not hide him — the F1 trap on a second road); not ringed.

**F26 — a bell line of a squadron his pages may never be** · SHOULD (reading 1's other side)
- Why: `enterForLine` answers "no": the squadron in view does not change, so by the words nothing clears — check the
  tap does not half-clear.
- Kestrel (149's admin, no right on 142) on 149's Users, narrowed. A line about a 142 man reaches her only where he
  touches 149 (a 142 man posted in to 149 → he stands in 149's Incoming). Tap it.
- EXPECTED: still 149; D3007's rule alone (F10's cells). "As on the build today."
- Disproves: every tick gone though none hid him.

**F27 — the admin who only VIEWS another squadron** · SHOULD (reading 1)
- Why: the schedule's squadron changes, the Users list's does not; the ruling's "squadron in view" could be read either
  way.
- Hunter with View (not Plan) of 149 (Saber lowers it by presses). On 142's Users narrowed → pick 149.
- EXPECTED by the build: he is taken to 149's View-only Sched (Admin is not offered there, D2381); pick 142 back and
  open Admin → Users: no ticks, no search — because Admin was left, not because of D3315. RECORD it; **no case falls
  between the words here in practice** (he can never see 142's Users while 149 is in the top bar), say so on the sheet.
- Disproves: Admin → Users reachable with 149 in the top bar and 142's list narrowed under it.

**F28 — the member-view switch and back** · SHOULD (reading 2)
- Why: for a master admin or Plan holder with another squadron in view the switch moves his own pages home.
- Saber with 149 picked, on 149's Users, narrowed → the name badge → "Switch to the member view" → "Back to the admin
  view" → Admin → Users.
- EXPECTED: RECORD what each step shows. On return Users shows whichever squadron is in view, WHOLE (D3315 if the
  squadron changed; "as on the build today" if Admin was simply left). Same on 142 (home in view): ticks are lost only
  because Admin is left — RECORD, a reading shown to him only if ticks survive one way and not the other.
- Disproves: a member-view frame of Admin → Users at all; ticks back after the round trip on 149 but not on 142 or the
  reverse, unexplained.

**F29 — sign-out and sign-in** · SHOULD (reading 2)
- Saber narrowed on 142 → sign out → sign in as Hunter (the same squadron, another admin) → Admin → Users.
- EXPECTED: WHOLE — nothing of Saber's narrowing reaches Hunter (the sign-in lands on the schedule; as on the build
  today). Then sign in as Kestrel → 149 WHOLE.
- Disproves: one person's ticks or search shown to the next.

**F30 — Undo that changes the squadron in view** · SHOULD (reading 2)
- Why: an Undo can take away the squadron he stands on.
- Saber: Admin → Squadrons → "+ New squadron" (150) → pick 150 → Users → tick, type → press Undo (the newest of his own
  changes is the new squadron).
- EXPECTED: RECORD — refused with "Blocked: …" (D2654 E7 speaks of an open window or unsaved change; a tick is
  neither), or 150 gone and his pages back on 142. If the squadron in view changed: Users WHOLE (D3315 "every change").
- Disproves: 142's Users with 150's ticks.
- Twin, within one squadron: Undo of a saved role change with ticks on → ticks stay (in F17 step 3).

**F31 — the master admin's own move at midnight with another squadron in view** · SHOULD
- Why: `pickAfterMove` — a master's pick of a third squadron stays; the squadron in view does not change, so nothing
  should clear; and with his old home in view it moves to the new home and clears.
- Saber. Setup: Saber posts himself out to 149 from tomorrow (if the page lets him; else Kestrel cannot — RECORD and
  drop). (a) 142 in view, Users narrowed, midnight → 149 WHOLE. (b) 149 already in view, narrowed, midnight → no change
  of the squadron in view → ticks STAY (within one squadron; RECORD — a reading shown to him only if it clears).
- Disproves: (a) narrowed 149; (b) see RECORD.

**F32 — the scroll and the lit jump after the clear** · SHOULD
- Why: with the ticks gone the list is longer than the one he was scrolled in; D3222's top-of-page and D3103's lit jump
  must hold with the new clear (lessons 5, 24).
- Saber, desktop 1536 and phone. On 142 scroll to the very foot ("From other squadrons" lit), tick WSOs there (the top
  row is pinned on a desktop), pick 149. Also: press the Incoming jump and pick 149 while its glide is still running.
- EXPECTED: 149 WHOLE at its top, "People" lit, the pinned search row not over the first row (D3222, D3103, D3102).
- Disproves: scroll > 0 after two frames; "From other squadrons" lit at the top; the first row under the pinned band.

**F33 — a pick made from a page other than Admin, then Admin → Users** · SHOULD
- Saber: narrowed on 142 → Sched → pick 149 → Admin → Users. And: narrowed → Quals → "+ Add person" (lands on Users
  with the form) with no pick.
- EXPECTED: 149 WHOLE (D3315; also what a fresh open gives). The Quals round trip on one squadron: no ticks, no search,
  the form open — "as on the build today" (Admin was left). RECORD.
- Disproves: anything narrowed.

**F34 — the neighbours of the Filter button do not move when it loses its count** · SHOULD (lessons 17, 27, 23b)
- Saber, desktop + phone (an iPhone's letters). Measure the boxes of the search, the Filter button and "+ Add a person"
  (and the phone's row of jumps) on 142 narrowed with "Filter · 3", then on 149 after the pick, then on 149 with three
  ticks of its own.
- EXPECTED: the same boxes for the same words as a hand-cleared page on one squadron (compare with pressing "Clear" on
  142); no jump of the row beyond what "Filter · 3" → "Filter" always makes.
- Disproves: a different layout after a pick-clear than after a hand-clear.

**F35 — the drawing check** · SHOULD (lesson 8; D1494)
- Run `sw-draw.mjs` with `SW_AFTER=1` against the build at both sizes: pictures 3 and 6 beside the built pick.
- EXPECTED: no difference over ~2 px that the picture did not have; each one named to him.

### COULD

**F36 — "Edit on 142 →" refused, and after the Tracker's Stay** · COULD
- Saber on 149 narrowed, Hunter's short row open with a change typed in it → "Edit on 142 →".
- EXPECTED: per `editOnPress`: the row judged, the pick's door refuses or asks; a refusal or Stay leaves 149, its ticks
  and search exactly as they were. RECORD the note's words.
- Disproves: 149's ticks gone with the squadron unchanged.

**F37 — a bell tap refused by an open change** · COULD
- Saber on 142 narrowed, a row open with a change → tap F1's line about Raven.
- EXPECTED: "Blocked: … then press this line again." under the line; 142, ticks, search and the row untouched. Cancel
  the row, press the line again → 149 WHOLE, Raven ringed.

**F38 — a bell tap that waits for a save, landing a redraw after the entry** · COULD
- With the test switch for a slow save if the walk has one (else leave to the unit level and say so): Save a row and
  tap F1's line while "Saving…" stands.
- EXPECTED: once saved, 149 WHOLE and Raven ringed; never 149 narrowed in between.

**F39 — three squadrons** · COULD
- Saber, "+ New squadron" 150. 142 narrowed → 149 → tick → 150 → tick → 142.
- EXPECTED: WHOLE at each arrival; 150's Filter panel has no CAT chip from another squadron.

**F40 — zoom and size** · COULD (lessons 11, 31)
- Desktop started at 125% and at 2560 wide: F2 once each; the Showing line gone, nothing clipped in the top row.

**F41 — Kestrel, an admin of one squadron only** · COULD
- Kestrel on 149's Users, narrowed. She has no picker entry that moves her Users page; press everything she has (the
  jumps, the bell, cards, the member view and back).
- EXPECTED: nothing clears except by D3007/D3305's own rules and by leaving Admin. "As on the build today."

**F42 — a member** · COULD
- Ranger / Osprey: Admin → Users is not theirs; confirm no Filter or search of Users is reachable. Nothing to clear.

**Out of scope, D3316** (one line each, not walked): Inputs' filter and search at a pick; Quals' search at a pick;
Logic's; the Leave War's Balances; the week's search boxes; the schedule's Highlight strip.

---

## 2. The four ruled words — what the build makes each cover

1. **"the squadron in view"** — the build reads the Users list's squadron (`pageUnit('own')`), not the top bar's.
   *Supported*: the ruling is about Admin → Users, whose list is that squadron's. No case falls between in practice: where
   the two differ (a View-only squadron picked, the member view) Admin is not on offer, and leaving Admin empties the
   page anyway (F27, F28). One side each is given so the sheet shows it.
2. **"every change"** — the build covers every way `pageUnit('own')` changes while the Admin page is up, whoever
   caused it: pick, bell, "Edit on", midnight, a Plan ended (F16), an Undo (F30), the member-view switch (F28). It does
   NOT see a change that goes and comes back with Users never redrawn in between — I found no such road by presses
   (every pick redraws at once), F14b/F14c test it. A sign-in is not a change of squadron but clears by leaving the page
   (F29). *Supported*; F16/F30/F31b are RECORD cases shown to him if they surprise.
3. **"within one squadron nothing changes"** — the build runs nothing when the list's squadron is the same: jumps
   (F11, F12), a same-squadron bell line (F10, F26), midnight without a move (F9), Undo, Save, the add form, another
   Admin card and back, a refused pick (F13). **One thing the owner may not know:** leaving Admin for any other page and
   coming back opens Users with no ticks and no search even within one squadron — older than this job, "as on the
   build today", not a finding; it should be said on the evidence sheet so "nothing changes" is not read wider than the
   app is.
4. **"opens with its whole list"** — the build makes it: ticks, search, search-time fold presses; and by older rules
   the open row closes, the scroll goes to the top (Users on screen, no landing), "People" lit, no Showing line, no
   "Nobody matches.". **Falls between the words — the owner's to decide:** (i) the Filter panel left open through a
   change that is not a press outside it (F18); (ii) the folds he tapped with no search, the Archived fold among them,
   carried to the new squadron (F23); (iii) an untouched "+ Add a person" form (F21); (iv) where the page stands when he
   comes back to Users after a pick made under another card (F5); (v) the keys' focus left in the search box (F19).

## 3. The §7.11 lessons, one by one

1. More than one state → the table is F22 (kinds of narrowing) × F2/F3/F5/F6/F1/F7/F8 (routes) ; the "within" column F9–F13.
2. Drags and swipes — none in this change; cannot apply (the ☰ drawer is tapped, not dragged; if it can be swiped shut, F13e does it at ordinary speed).
3. What tells him it happened / what is out of sight → F2, F3 (the list whole, top of page), F32 (out of sight below).
4. A window leaving the page working → the ☰ drawer and the Filter panel: F3, F18.
5. A row moved into sight at its resting place → F1, F7 (the ring in the screen's middle, not under the pinned row), F32.
6. Handed to the phone itself (keys) → F19; his iPhone look named there.
7. Steered frame by frame against the phone's motion — not here (the scroll to top is instant); F32 covers the glide still running.
8. An approved drawing → F35, and F2/F3 against pictures 3 and 6.
9. Lists measured heading against figures → the list is unchanged by this job; F34 measures the top row; the whole list on 149 is the same draw as a fresh open (say so, not re-measured).
10. Hidden and shown again → F5, F6, F8b, F14b.
11. Depends on how much fits → F40; the Showing line's wrap on a 375-wide phone is the older job's.
12. Every page a window opens from → the picker from Users, another Admin card, the phone's card list, Sched (F2, F5, F6, F33); the bell from Users and from another card (F1 twice: once with Squadrons showing).
13. Pinch — cannot apply.
14. A keyboard walk's boxes found by search → one box, `#accFind` (searched: the only search input in `UsersPanel.tsx`); the add form's boxes are not this job's. F19.
15. A bar over a scrolling area → the pinned top row after the clear: F32.
16. After a refusal: tap away, tap afresh → F13a/b, F37 (cancel, press the line again).
17. Controls that show/hide/resize → Filter panel, Showing line, add form: F17, F34.
18. Prints or downloads — cannot apply.
19. A window over another closed by each way → F17 steps 1, 4, 5 on WebKit touch and desktop.
20, 21, 26. Gestures — cannot apply beyond taps; lesson 21's "his phone only" named in F19.
22. Checked by what is drawn, first frames included → F4, F19.
23. What the rulings say a tap opens → F1, F10, F24, F25 expect the RULED landing (D1691, D3007), never the build's.
23b. Side-by-side boxes one height → F34.
24. Against the top bar, flicked to the foot and back → F32 on the phone.
25. Made through the app's own controls in every place → the man of F1/F10/F25 tried in People, Incoming, Outgoing, "From other squadrons" and Archived (an archived man's posting line: the Archived fold opens for him on the new squadron — add as F1c).
27. A press that changes what stands beside a control → F34.
28. On a phone, what a press opens proved on screen first → F3, F6 (no script scroll before the picture).
29. Anything that reads today → F8, F9, F31.
30. Every phone tap pictured within ~100 ms → F3, F4.
31. A page that scrolls inside itself at 125% → the Filter panel only: F40 with the panel open (F18a).
32. A ruled word the build had to read → §2 above; F5, F14b, F16, F18, F21, F23, F27, F28, F30, F31b marked.
33. Words read as their reader → no new words in this job; the "Blocked:" notes of F13/F36/F37 are read as the person who must act on them and recorded.

## 4. Explicit negatives — checked, no gap found

- The clear runs in the same draw the squadron changes, and the landing in that draw reads the ticks and search as
  already gone (`findIn`, `filtIn`) — I found no path where a landing reads the old ticks. F1 still walks it, because the
  unit test drives the entry and the ring in two draws and the app does it in one.
- Users re-draws on every store notify (the shell's subscription is synchronous), also while hidden under another card —
  I found no road by which a pick is "missed" because the list was not drawn.
- The Filter's ticks and the search live nowhere but the page's own state: nothing saved, nothing per person, nothing
  per squadron — so nothing can come back after a reload or a second sign-in (F29 confirms on screen).
- A pick is navigation and not on the Undo list (D148): Undo cannot "un-clear" the ticks. No scenario needed beyond
  F17 step 3.
- "Edit on 142 →" goes through the picker's own door, so every refusal the picker has, it has (F36).
- The jumps' own rule (D3305/D3289) reads the ticks at the press; after a pick there are none — no interplay beyond F12c.
- A scheduler who is not an admin: not walked (D785).
- Data already stored: nothing here is stored, so the exclusion has nothing to exclude.

## 5. Open readings found (for the host to put to him, each with its picture)

- **R-a (F18):** the Filter panel open through a change of squadron that is not a click outside it — closed, or open
  showing the new squadron's chips with nothing ticked?
- **R-b (F23):** the folds he opened or shut with no search (Archived; another squadron's heading; "From other
  squadrons") — carried to the squadron picked, or every fold as on a fresh open?
- **R-c (F21):** an untouched "+ Add a person" form at a pick — RECORD first; a question only if it stays open.
- **R-d (F5):** coming back to Users after a pick made under another card — at the top with People lit, as D3222 gives a
  pick made on Users?
- **R-e (F14b):** away to 149 and back to 142 without ever looking at Users — cleared (the build, "every change") or
  kept ("the same page")? The build clears; shown to him, not a fault.
- **R-f (F16, F30, F31b):** a Plan ended, an Undo, a master's move with another squadron in view — RECORD cases;
  questions only if what the app does would surprise him.
- **Not a reading, a note for the sheet:** leaving Admin for another page and coming back empties the ticks and search
  within one squadron too (older behaviour) — "within one squadron nothing changes" is true of this job, not of that.
- **Housekeeping:** D3293's full row was not found by the grep the brief gives.

Counts: MUST 17 (F1–F17), SHOULD 18 (F18–F35), COULD 7 (F36–F42).
