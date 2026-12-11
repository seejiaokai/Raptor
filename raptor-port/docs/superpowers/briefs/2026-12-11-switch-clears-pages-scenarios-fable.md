FABLE SCENARIO DESIGNER (prefix F) — walk scenarios for "every other page's filter and search clear at a change of squadron" (D3316–D3318), designed against the exported copy at D:/raptor-work/344/filter/copy only.

Housekeeping first
- No file written: my prompt said read-only and named no file, so this message is the whole report.
- No compaction happened; no handoff block was pasted or read.
- Look-only rows for [USERS-SWITCH…]: searched, none found (as the brief said).
- I read: the brief, full rows D3315–D3319, the job item, the plan/inventory, src/ui/squadronchange.ts, the changed parts of InputsPage / QualsPage / LogicPage / BalancesPage / Shell, pageUnit (perms.ts), pick.ts whole, enterSquadron / switchUnit / the member-view switch (store.ts), the unit test's case list, msq-world.ts's cast, the §7.11 lesson lines. I did NOT open walk-scripts.md, guard.ts's whole table, d2-draw.mjs or the mock page's captions — setups below are by the app's ordinary controls and the walker should check selectors against those.

What the build does (facts the scenarios lean on)
- Inputs clears on the squadron Inputs shows (own pages): Person back to opening choice, Type all, search empty, dates to the new squadron's look-ahead, and shuts the phone's Filters panel, the dates calendar, the "Default window" editor. Tab (List/Calendar/Medical) and Inputs/SANS mode are kept (reset only at sign-in).
- Quals clears its filter box on own-pages squadron; seat tab kept; "No WSOs in 150" line only when the box is empty.
- Logic clears search, Filter → All, and shuts the Filter menu — keyed on the squadron PICKED (not own pages).
- Balances clears "Find a person" and folds it (phone) — keyed on the squadron the Leave War's world is on (swapped only when the war is not held by an open window).
- The three week search boxes are wiped in the shell, keyed on the squadron picked.
- Inputs, Quals, Logic, Admin are only drawn while current (a pick made from another page gives a fresh page anyway); the Leave War stays built once visited.
- A pick of the squadron already in view does nothing. A member-view switch enters "the same squadron" for the schedule (no week reload) but moves own pages for a master admin / Plan holder looking at another squadron.
- The unit test covers the picker only for Inputs, Logic, Balances and the week box; a bell line only on Quals; nothing on a phone, Hunter, Ranger, Undo, midnight, Keep editing/Discard, the Calendar tab, the ☰ route.

Cast (msq-world): Saber — master admin, home 142; Hunter — 142 admin, Plan of 149, View of 150; Ranger — 142 member, View of 149 and 150; Kestrel — 149 admin; Osprey — 149 member; Mako — 150's admin. Raven — a 149 WSO (from D3315's example; confirm on screen). Where the walk's world lacks 150, Saber makes it by Admin → Squadrons "+ New squadron" (nobody in it). Desktop = Chromium 1536×864 started at 125%; phone = WebKit 402×874 touch.

==================== RANKED SCENARIOS ====================

--- MUST ---

F1 MUST — Inputs List, desktop picker (the core of A). Could fail: one of five things not reset; Person left on a 142 man empties 149's list.
Who/where: Saber, desktop, Inputs → List on 142.
Setup: Person = a named 142 man (e.g. Hunter's callsign); Type = one type; type "leave" in Search inputs; change the dates by the dates button to a hand-picked From–To.
Action: top-left squadron menu → 149.
EXPECTED (D3316, D3318 A): Person reads Everyone, Type all, search box empty, dates button reads 149's own look-ahead words, List tab still pressed, 149's whole list of rows.
Disproof: any box still holding its value; dates button still the hand-picked range; zero rows; Calendar tab pressed.

F2 MUST — Inputs dates go to the NEW squadron's look-ahead, not the old one's or a fixed default. Could fail: range re-seeded from 142's window or before the squadron's settings reload.
Who/where: Saber, desktop.
Setup: on 142 Inputs open the gear's "Default window", set it to a distinctive figure (e.g. 6 weeks), Save. Pick 149, set 149's to a different one (e.g. 2 weeks), Save. Pick 142; confirm dates button reads 142's.
Action: pick 149; then pick 142.
EXPECTED (D3318 A): each time the dates button reads that squadron's own window.
Disproof: 149 showing 6 weeks, or 142 showing 2.

F3 MUST — "Default window" editor open at the pick (the cross-squadron save the builder found). Could fail: editor left open; draft saved to the wrong squadron; or the "Discard what you typed?" card now stands in the way (D3349/D3413) and its two answers differ.
Who/where: Saber, desktop and phone.
Setup: 142 Inputs, open "Default window", type a new figure, do not save.
Action (a): pick 149. Record whether the card asks. (b) If it asks: Keep editing. (c) repeat, Discard.
EXPECTED: (b) squadron stays 142, editor and typed figure still there, filters untouched (brief: Keep editing changes no squadron). (c)/no card: 149 shown, editor shut, 149's window unchanged, and back on 142 its window is the OLD saved figure (D3316 code note; "RECORD exactly" whether a one-box editor raises the card).
Disproof: 149's window now the typed figure; editor open on 149; anything cleared after Keep editing.

F4 MUST — Quals filter box and seat tab, picker, both sizes (B, G). Could fail: tab reset to Pilots; box keeps words with rows narrowed.
Who/where: Saber, desktop and phone; Quals on 142.
Setup: press WSOs; type a 142 WSO's callsign fragment in the filter box.
Action: pick 149.
EXPECTED (D3318 B, G): box empty; WSOs still pressed; heading row "Assigned WSOs · n" with all 149's WSOs (Raven among them).
Disproof: Pilots pressed; box holding words; heading count 0 or the list narrowed.

F5 MUST — the plain line for an empty seat, every tab, and the search-finds-nobody side. Could fail: blank table; wrong word; squadron shown as an id; the plain line shown when a search is the reason.
Who/where: Saber, desktop and phone; needs 150 made by "+ New squadron" (nobody, or only Mako).
Setup: Quals on 142, each tab in turn: Pilots, WSOs, Personnel, All.
Action: pick 150 on each tab; then on 150 type "zzz" in the filter box; then clear it; then on 149 (people present) type "zzz".
EXPECTED (D3318): "No pilots in 150" / "No WSOs in 150" / "No personnel in 150" / "No one in 150" (the bare number, D58) wherever nobody stands; with "zzz" typed the count line "Assigned WSOs · 0" instead (as built — RECORD and show him: a reading); never an empty table; on All with Mako only, his row.
Disproof: a table with headings and no line; "in u150" or an id; the phone's line cut off or under the pinned name column (lesson 9, 15 — measure the line's box against the pinned heading).

F6 MUST — Logic, picker (C), including the open Filter menu. Could fail: menu left open over the new squadron; filter chip still lit.
Who/where: Saber, desktop and phone; Logic on 142.
Setup: type "rest" in Search; Filter → Fired this week (repeat with Warnings, Advisories, Notes); leave the Filter menu OPEN on one run.
Action: pick 149.
EXPECTED (D3318 C): search empty, Filter reads All and not lit, menu shut, the full rule list of 149.
Disproof: the button still naming a filter; menu still drawn; list narrowed.

F7 MUST — Balances "Find a person" (D) with Days taken kept (F), desktop and phone. Could fail: view reset to Balances; phone's box left unfolded and empty, or folded with the list still narrowed.
Who/where: Saber; Leave War → Balances on 142.
Setup: press Days taken; desktop: type a 142 callsign in Find a person. Phone: press the magnifier, type it, keep the keys up.
Action: pick 149 (desktop menu; phone ☰).
EXPECTED (D3318 D, F): box empty; on the phone folded away as if the magnifier were pressed again; Days taken still pressed; every group and person of 149 listed.
Disproof: Balances pressed; box holding words; groups missing; phone keyboard still up over a box that is gone (lesson 6 — name for his iPhone look).

F8 MUST — the week's search box on each of the three schedule surfaces (E). Could fail: one of the three boxes not wiped (three separate boxes, one wipe); words left with nothing lit.
Who/where: Saber desktop: Edit Schedule and View-only Sched; phone: the Scheduler Board's box. Hunter repeats Edit Schedule 142 → 149.
Setup: type a 142 callsign so its pucks light.
Action: pick 149.
EXPECTED (D3318 E "words and all"): box empty, nothing lit, 149's week whole.
Disproof: words still in the box; a 149 puck lit; on return to the page the words reappear.

F9 MUST — 149 → 142 → 149 never remembers (D3317), every page. Could fail: state kept per squadron somewhere, or restored on return.
Who/where: Saber, desktop; run once each on Inputs List, Inputs Calendar, Quals, Logic, Balances, Edit Schedule.
Setup: set that page's filter/search on 149.
Action: pick 142, then pick 149.
EXPECTED (D3317): 149 whole both times; tabs as left.
Disproof: the filter back on 149.

F10 MUST — the first frame after the pick (no frame of the new squadron narrowed). Could fail: a clear that lands a frame late; the week boxes are wiped by a different mechanism than the four pages.
Who/where: Saber; phone (picture within ~100ms of the lift, lesson 30) and desktop; Inputs with a 142 man in Person, Quals with a filter, Logic "Fired this week", Balances with a name, Edit Schedule with a search.
Action: pick 149; capture the first drawn frame and the settled one.
EXPECTED (D3316; lesson 22): no frame showing 149 with zero rows / narrowed rows / old words.
Disproof: a first frame with "no inputs" or a 142 callsign in a box on 149.

F11 MUST — a bell line bringing another squadron, on each page (the test has it on Quals only). Could fail: the bell's entry is a different door from the picker.
Who/where: Saber on 142 with a bell line about a 149 person (e.g. Raven); desktop and phone bell.
Setup: on each of Inputs (Person + search), Logic (search + filter), Balances (name), Edit Schedule (search) set the filter; open the bell.
Action: tap the 149 line.
EXPECTED (D3315 route list, D3316): squadron 149 shown; wherever the tap lands, that page and the page left behind (when reopened) are whole.
Disproof: landing page narrowed; going back to the earlier page on 149 shows the old filter.
Also: a bell line about a man of the SAME squadron (142) → nothing clears ("as on the build today", D3315's "within one squadron nothing changes").

F12 MUST — "Edit on 142 →" from Admin → Users, then the other pages. Could fail: third door to the pick.
Who/where: Saber, desktop.
Setup: on 149 set a Balances name (Leave War stays built when left) and note it; go to Admin → Users, find a 142 man listed under another squadron.
Action: press "Edit on 142 →"; then open Leave War → Balances, Inputs, Quals, Logic.
EXPECTED (D3315, D3316): all whole on 142; Balances' box empty though it was never in sight during the change.
Disproof: Balances still holding the 149 name.

F13 MUST — a pick made while ANOTHER page is showing, then each page opened (lesson 10). Could fail: the Leave War stays built while hidden — the one page whose state can survive unseen.
Who/where: Saber, desktop and phone (WebKit).
Setup: Balances on 142: Days taken, a name typed. Go to Edit Schedule. Wait past idle.
Action: pick 149; open Leave War → Balances (by the tab, and on the phone by ☰); picture the first frame.
EXPECTED (D3316, D3318 F; D3319's "a change made while unseen still clears"): box empty, Days taken pressed, 149 whole, in the first frame.
Disproof: first frame shows the 142 name or a narrowed list.

F14 MUST — what must NOT clear: a re-draw on one squadron. Could fail: the clear firing on any store change.
Who/where: Saber desktop, Hunter phone; each page with filter set on 142.
Action (each, no squadron change): add an input; tick a qual; change a Logic setting; type a Balances figure; change the week with the arrows; open and close the bell; Undo and Redo an ordinary change; resize the window / turn the phone; pick 142 from the menu while on 142.
EXPECTED ("as on the build today"; D3318 "a page that did not itself change squadron keeps its filter"): every filter, search, dates range and open panel as left.
Disproof: any box emptied or the dates reset.
Special case inside it — the week arrows: RECORD exactly what the schedule's search box and the lit pucks do at a change of WEEK on one squadron (the build clears the search at every week load but wipes the box's words only at a squadron change — so words with nothing lit may remain; see reading R2).

F15 MUST — Ranger (View holder): pages on different squadrons (reading 1), both sides.
Who/where: Ranger, phone and desktop.
Setup A: Leave War → Balances (if a member has it; else the Leave War page he has), type a name. Setup B: Inputs with Type and search set.
Action: pick 149 (he is taken to View-only Sched); type a 149 callsign in its search; pick 142 back; reopen the Leave War; reopen Inputs.
EXPECTED: View-only Sched's box empty on arriving at 149 and again on return to 142 (D3318 E — that page changed squadron). Balances: his page never left 142 → name still there (D3318 "keeps its filter") — a reading, shown to him. Inputs: reopened as a fresh page (it is rebuilt on every visit) — RECORD; a reading, shown to him: "keeps its filter" cannot hold for a page he was taken off.
Disproof: View-only Sched on 142 still holding the 149 words; Balances emptied AND that judged wrong by him, or vice versa — put both pictures to him.

F16 MUST — Hunter (Plan holder): Plan squadron vs View squadron.
Who/where: Hunter, desktop.
Setup: Inputs on 142, Person = a 142 man.
Action 1: pick 149 (Plan): EXPECTED Inputs shows 149, cleared, Person "Everyone" (D3318 A).
Action 2: on 149 set Quals filter + WSOs; pick 150 (View only): he is sent to View-only Sched. RECORD where he lands and that no 149 filter shows on any page offered. Pick 142: open Quals → whole, tab per build (fresh page → RECORD which tab; a reading: "the tab stays" vs a page he was taken off).
Action 3: Logic on 142 with search, pick 149 → cleared (Logic follows the pick).
Disproof: Person still the 142 man on 149; Logic search kept across 142 → 149.

F17 MUST — the member-view switch (reading 1 — a reading, shown to him; the plan first said "left", the build clears where the switch moves the page).
Who/where: Saber (home 142) with 149 picked, admin view; also Hunter on 149. Desktop badge and phone ☰ "Switch to the member view".
Setup: on 149 set, in turn: Inputs Person/Type/search/dates; Quals filter; Balances name; Logic search + filter; Edit Schedule search.
Action: switch to the member view; then back to the admin view.
EXPECTED per build: Inputs, Quals, Balances now show 142 → cleared (Inputs' Person becomes HIMSELF if a member's opening choice is his own name — RECORD exactly); Logic and the schedule search still on 149 → KEPT (the unit test's case). Back to admin: own pages move to 149 again → cleared again.
Other side: same switch made with his OWN squadron (142) in view → nothing clears on any page ("as on the build today").
Disproof: Logic's search gone on a switch; Inputs on 142 still filtered to a 149 man (empty list); a week search box left with words and nothing lit after the switch.

F18 MUST — the guard card on a pick: Keep editing vs Discard, on each page.
Who/where: Saber, desktop and phone ☰.
Setup: page filter set on 142; then open a form with two boxes changed (Inputs: a new input half typed; Quals: edit mode with a new qual name typed plus a tick; Logic: edit mode with a value changed; Balances: a figure typed and not left).
Action: pick 149 → card "Discard what you typed?". (a) Keep editing. (b) again → Discard.
EXPECTED (brief; D3349): (a) still 142, form and typing intact, filter/search/dates/tab unchanged, phone ☰ closed with the card in sight. (b) 149 shown, form gone, page whole, edit mode off (Quals/Logic), nothing saved to 149.
Disproof: filter cleared after Keep editing; edit mode still on in 149; a 142 value written into 149's Logic or Quals (lesson 25: check 149's own setting afterwards AND 142's).
Also (D3318 "mid-edit … checked before the build"): Quals edit mode ON with nothing typed, filter set, pick 149 — RECORD: edit mode off or on, box empty, no card. Same for Logic edit mode.

F19 MUST — a filter box is never "a form" (D3364/D3413 as the brief states).
Who/where: Saber, phone and desktop; words typed in ONLY the search/filter box of each page (nothing else open), cursor still in the box.
Action: pick 149.
EXPECTED: no card; pick goes through; page cleared.
Disproof: "Discard what you typed?" raised by a search box.

F20 MUST — phone ☰ pick with the keys up in a search box and with a panel open.
Who/where: Saber, phone.
Setup (each): Inputs — open Filters panel, set Person + Type + search ("Filters 3" on the button, summary line with "Clear filters" showing), keys up in the search; Inputs — dates calendar open; Logic — keys up in Search, Filter menu open; Balances — magnifier open with keys up; Quals — keys up in filter.
Action: ☰ → 149.
EXPECTED (D3318 "the phone's Filters N count clears with them"; build): Filters button plain (no count, not lit, aria "Filters"), panel shut, summary line and "Clear filters" gone, calendar shut, Filter menu shut, Balances box folded, keyboard down, top bar in place.
Disproof: "Filters 3" still on the button; an empty panel left open; the page scrolled so the top bar is off place after the keyboard folds (lesson 24, 28 — picture right after the tap; name the keyboard fold for his iPhone).

--- SHOULD ---

F21 SHOULD — Inputs Calendar tab: shares the boxes, tab stays (D3318).
Who/where: Saber, desktop and phone.
Setup: Calendar tab, Person = a 142 man, Type set, search typed, a later month shown.
Action: pick 149.
EXPECTED: Calendar still pressed; Person/Type/search cleared; 149's bars all shown. Month shown: RECORD (a view choice per the plan — reading R3). Then press List: dates = 149's look-ahead.
Disproof: List pressed; calendar empty because Person still a 142 man.

F22 SHOULD — Inputs Calendar: a day's "+ people" picker and its highlight (inventory item 7, "unclear").
Setup: Calendar on 142, open a day's people picker, highlight a group/person; (a) leave it open, (b) close it.
Action: pick 149; open the same day's picker.
EXPECTED: RECORD exactly; no 142 person or group offered or lit in 149.
Disproof: a 142 name lit or listed.

F23 SHOULD — Inputs Medical tab and SANS mode (reading 4: is there a tab a squadron lacks?).
Setup: Saber on 142 Inputs: (a) Medical tab with its "as of" date moved; (b) SANS mode with one man highlighted on the SANS calendar.
Action: pick 149; pick 150 (nobody; no SANS people).
EXPECTED: tab and mode stay (D3318); the one-man highlight gone (plan: already clears); on 150 a plain empty state, not a blank or broken page — RECORD its words; "as of" date RECORD. If 150 cannot show SANS at all, falls back to the first tab (D3318) — RECORD which.
Disproof: a blank Medical/SANS page; a 142 man still highlighted.

F24 SHOULD — Inputs sort, pinned/lit row, scroll.
Setup: 142 List sorted by a non-default column, scrolled down, a just-added input pinned and lit.
Action: pick 149.
EXPECTED: pinned row gone (build); sort and scroll — RECORD (reading R3: "opens whole / as a fresh page"); the page not left scrolled past 149's shorter list into blank space.
Disproof: a 142 row pinned at the top of 149's list; blank screen from stale scroll.

F25 SHOULD — Quals sort, zoom, scroll and the pinned heading after a pick (lessons 9, 15, 17).
Setup: 142 Quals sorted by a column, pinched/zoomed, scrolled right and down so headings are pinned; filter typed.
Action: pick 149; pick 150 (the "No … in 150" line).
EXPECTED: box empty; pinned heading row lines up with 149's columns (149 may have a different column list); the plain line readable at the scroll position; sort/zoom RECORD.
Disproof: headings from 142's columns over 149's rows; the plain line off-screen to the left of a scrolled table.

F26 SHOULD — two picks quickly, and pick → back before settling.
Who/where: Saber, desktop menu and phone ☰; each page with filter set on 142.
Action: 149 then at once 150; and 149 then at once 142.
EXPECTED (D3317): final squadron whole; back on 142 the filter is gone (it left 142, however briefly).
Disproof: 142's filter survived a round trip; the page showing one squadron's rows under another's name.

F27 SHOULD — Undo / Redo that moves the squadron (D3319's "an Undo that removes 150 lands on 142 whole").
Who/where: Saber, desktop.
Setup: "+ New squadron" 150 (he is taken to / picks 150); go to Logic, type a search and set a filter on 150; then Inputs filter; return to a page where Undo is offered.
Action: Undo until 150 is removed; then Redo.
EXPECTED: lands on 142 with Logic, Inputs, Quals, Balances, schedule search all whole (D3319 by likeness; D3316 "every change"); Redo → RECORD.
Disproof: Logic on 142 still showing 150's search.

F28 SHOULD — his own move at midnight (lesson 29).
Who/where: Hunter or a member moved by posting; an admin sets the move through Admin → Users counting from tomorrow; the walk moves the clock past midnight with the page open (job item: "walked once Transfer exists" — if the posting door is not there by presses, say so and list this as not walkable, never plant data).
Setup: the moved person signed in on Inputs (filters set), then again on Balances (name typed, and separately with a Leave War window open — the war is held), Quals filter.
Action: clock past midnight, page left open; then reopen.
EXPECTED (D3315 route list): his pages now the new squadron's, whole, tab kept. With a war window open: RECORD — Balances stays on the old squadron with its name until the window closes, then clears when the war moves.
Disproof: new squadron shown narrowed by the old squadron's person.

F29 SHOULD — a right taken away while he is there (a change he did not make).
Who/where: Hunter on 149 Logic with search + filter, and on 149 Inputs with filters; in a second window Saber removes Hunter's Plan of 149.
Action: wait for the app to move Hunter home (or the next midnight check — RECORD when).
EXPECTED (D3316 "every change"): on 142 everything whole.
Disproof: 142's Logic or Inputs narrowed by what he set on 149.

F30 SHOULD — sign out and in.
Setup: Saber on 149 with filters on every page incl. Balances; sign out; Kestrel signs in on the same browser; then Saber again.
EXPECTED: every page fresh for each person — no words of the earlier person in any box (the week boxes especially, and Balances since the Leave War stays built).
Disproof: a search box holding Saber's words under Kestrel.

F31 SHOULD — pick with a window or sheet open over the page (lessons 4, 12, 19).
Setup (each, filter set underneath): Inputs — an input's window open (nothing typed); Balances — Grades… sheet open; Balances — a person's window open; Balances — the small picker on a person's name open; Logic — Filter menu; schedule — the changes window, Insights menu.
Action: pick 149 from the top bar (desktop) and ☰ (phone).
EXPECTED: window closes (as the guard closes it today), page beneath whole on 149; nothing of a 142 person left floating.
Disproof: a 142 person's window or picker still open over 149's Balances; a sheet closed but the filter kept.

F32 SHOULD — Leave War held by an open window at the pick (Balances keyed on the war's own squadron).
Setup: Saber, Balances 142, name typed, Days taken; open a Leave War window and type in it (one box, then two).
Action: pick 149; answer any card both ways.
EXPECTED: after a pick that goes through, the top bar's squadron and the Leave War's people agree (both 149) and the box is empty. RECORD any moment the bar says 149 while Balances lists 142's people.
Disproof: bar 149, list 142 with the old name still filtering — and it stays so.

F33 SHOULD — the Tracker's question on the way (pick.ts asks about unsaved chart edits first).
Setup: Saber: unsaved chart-layout edits in the Tracker on 142; then on Logic set search + filter.
Action: pick 149 → "Save them before switching to 149?": Stay; again → Discard them; again (fresh edits) → Save them.
EXPECTED: Stay — still 142, Logic's search kept. Save/Discard — 149, Logic whole.
Disproof: cleared after Stay.

F34 SHOULD — "Not saved" refuses the pick.
Setup: force a failed save by the walk's usual means (if drivable by presses/offline switch); filters set.
Action: pick 149.
EXPECTED ("as on the build today", D2594): refused with the Retry note, squadron unchanged, filters all kept.
Disproof: filters cleared though the squadron did not change.

F35 SHOULD — the Tracker's own search and filter (a page D3316's words cover; the plan lists only "Find event (when the Tracker moves)").
Who/where: Saber, desktop and phone.
Setup: Tracker on 142: type in "Find event…"; open "All events", type in its "filter…" box; also leave it closed after typing.
Action: pick 149; open the Tracker / All events.
EXPECTED: D3316 — both empty on 149. RECORD exactly; if "All events"' filter survives, a finding (reading R5 if he should be asked).
Disproof: 142's words in either box on 149's chart.
Also Ranger/member case: the Tracker stays his own squadron on a View pick → its Find stays (D3318 "did not itself change").

F36 SHOULD — other filters the plan says "already clear": prove each once, with the picker.
Setup/Action: on 142 set, then pick 149: the week's highlight chips (Edit Schedule, View-only, Board), an armed seat, the changes window, Insights' "Show all", Leave War → Approvals' filter, the SANS calendar's one-man highlight.
EXPECTED: each cleared (plan's "Already clear today"; D3316).
Disproof: any left on.
And the bell's "Show" chips: RECORD — the plan calls them his saved choice, kept (reading R6).

F37 SHOULD — plain-user round, each page, on 149 AFTER arriving by a pick (order's §7.0a). The cleared page must still work as a filter page.
Who/where: Hunter (Plan of 149) desktop; Saber phone.
Do, start to finish: Inputs — set Person, Type, search, dates; Clear filters; add an input for a 149 person (it appears, pinned and lit, Person filter not hiding it); open/close Filters panel, dates calendar, Default window, gear; List ↔ Calendar ↔ Medical. Quals — type, clear, each seat tab, sort, edit on/off. Logic — search, each filter, menu open/close by each of its ways (outside tap, Esc, re-press), edit on/off. Balances — magnifier open/close, type/clear, Balances ↔ Days taken, Grades…, a figure typed. Schedule — search type/clear (blank click), chips. After each: the other places that should show the result (the input on the Calendar and on the week; the qual on the schedule's sign-off lists).
EXPECTED: all as on 142 before the change ("as on the build today"); each control opens and closes; nothing needs a second press after a pick.
Disproof: a filter that will not set on the first try after a pick; "Clear filters" setting dates to 142's window; an added 149 input hidden by a stale filter.

F38 SHOULD — Admin → Users as one of the pages moved between (not re-walked whole).
Setup: Saber: Users filter ticks + search on 142; Logic search on 142; go to Admin → Squadrons card.
Action: pick 149; visit Users, Logic, Inputs.
EXPECTED (D3315, D3316): all whole.
Disproof: any narrowed.

--- COULD ---

F39 COULD — desktop window at 125% and narrow heights: after the clear, the Inputs toolbar and Logic's bar keep one row and their place (lesson 27, 31): measure the Filters button, the dates button and neighbours before and after the count badge goes.
Disproof: neighbours shifted or wrapped when "Filters N" vanishes.

F40 COULD — Balances zoomed/pinched and scrolled part-way, name typed, then pick (lesson 13): list of 149 drawn from its top or at a sane place, zoom RECORD, pinned name column opaque.

F41 COULD — keyboard route: squadron menu opened and chosen by keys with focus in a search box (desktop): pick goes through, box empties, focus lands somewhere visible; Esc in the menu changes nothing and keeps the words.

F42 COULD — browser Back / reload after a pick: reload on 149 → pages fresh, tab per build (RECORD); nothing of 142's filter restored from anywhere.

F43 COULD — two browser windows, same sign-in: a pick in window A does not empty filters in window B unless B's squadron itself changes — RECORD.

F44 COULD — squadron 150 then gains its first person (Saber adds a WSO to 150 through Admin → Users) while Quals' WSOs tab shows "No WSOs in 150": the line gives way to "Assigned WSOs · 1" without a reload (lesson 25).

==================== THE §7.11 LESSONS, ONE BY ONE ====================
1 state × readings table → F5 (tab × empty/peopled × search), F15–F17 (role × page × route). 2 drags/swipes → not this change (no gesture added); F40 touches pinch. 3 what tells him it happened → F1, F7, F20 (pictures of the emptied boxes and the bar's squadron). 4 window leaving the page working → F31. 5 row moved into sight → F24 (pinned input), F5 (plain line's resting place). 6 handed to the phone → F7, F20 (keyboard folding): his iPhone look. 7 frame-steered motion → cannot apply. 8 approved drawing → the mock page's pictures 4, 8, 11, 14, 23, 26: F1, F4, F7 are compared beside them (PNGs not in this copy — the host compares). 9 tables measured → F5, F25. 10 hidden and shown again → F13, F12. 11 depends on how much fits → F39 in part; otherwise cannot apply. 12 every page a window opens from → F31. 13 pinch part-way → F40. 14 keyboard boxes found by searching the code → done here: the boxes are Inputs "Search inputs", Quals "filter", Logic "Search", Balances "Find a person", the three "Search by name or callsign", Users "Find a callsign or sign-in", Tracker "Find event…", All events "filter…", Tracker "Search by callsign" (a window) → F19, F20, F35. 15 bars over scrolling areas → F25. 16 refusal at a box → F34 only; else cannot apply. 17 show/hide controls both ways → F37, F20. 18 print/download → cannot apply. 19 windows over windows → F31. 20, 21 gestures / real phone → F20's keyboard note for his look. 22 judged by what is drawn, first frames → F10. 23 ruled tap target → F11 (where a bell tap lands is the ruling's, not the build's). 23b side-by-side boxes one height → F39. 24 top bar after keyboard/scroll → F20. 25 every place the thing can be put → F5 (each tab), F8 (each of three boxes), F18, F44. 26 gesture measured by sight → cannot apply. 27 neighbours measured → F39. 28 phone press proved before pressing in it → F20, F7. 29 past midnight → F28. 30 phone tap within 100ms → F10. 31 125% real window → F39. 32 ruled word read by the build → F15, F16, F17, F5 (search side), F14's week case — each with both sides, marked to show him. 33 words read as their reader → F5 ("No WSOs in 150" read by an admin of 150 and by a View holder — does it ask anything of them? it should not).

==================== EXPLICIT NEGATIVES ====================
- I searched every placeholder / label containing search, filter or find across src: the only boxes are the ones named under lesson 14. I found no filter box on Help, Admin → Squadrons, Display, Holidays or the OIL lists.
- The member-view switch does not reload the week when the squadron in view is unchanged (the week entry returns early for the same squadron), so I found no route there that clears the schedule's search while leaving its words — F17 still checks it by sight.
- A pick of the squadron already in view returns at once: nothing can clear (F14).
- Inputs, Quals and Logic are rebuilt on every visit, so "a pick while another page shows" cannot leave them stale; only the Leave War (and the Tracker) can — hence F13, F35.
- Quals' plain line cannot show while the filter box has words (the count line shows instead) — by the code; F5 pictures both.
- I found no tab on Quals, Balances or Inputs' List/Calendar that a squadron can lack; candidates only: Inputs' SANS mode and Medical (F23).
- I did not find a per-squadron store of any filter (D3317) — F9 proves it on screen.

==================== OPEN READINGS (for the host to put to him where needed) ====================
R1 The member-view switch: the build clears Inputs, Quals and Balances when the switch moves his own pages to another squadron, and keeps Logic and the schedule search; the plan had said the switch "is not a change of squadron, left". Both sides: F17.
R2 The schedule's search box at a change of WEEK inside one squadron: the search is dropped by the week load but the box's words are only wiped at a squadron change — the same "words with nothing lit" D3318's E called for fixing may still show on a week change. F14 records it; if seen, it is the app doing it to new input, so a finding or a question for him.
R3 "Opens whole / as a fresh page": the build shuts Inputs' Filters panel, dates calendar and Default window, Logic's menu and Balances' phone box; it keeps Inputs' sort, month, Medical "as of", SANS mode, Quals' sort/zoom/scroll. Not ruled: F21–F25 record each.
R4 A page he is taken off by the pick (a View holder; Hunter picking 150): its filter is lost because the page is rebuilt, though "its squadron did not change"; the Leave War keeps its. F15, F16.
R5 The Tracker's "Find event…" and All events' "filter…": covered by "every page" in D3316's words, not drawn for him, and All events' filter is not in the inventory. F35.
R6 The bell's Show chips and Leave War Approvals' filter: treated as saved choice / already clearing. F36.
R7 A search that finds nobody on an empty squadron shows "Assigned WSOs · 0", not "No WSOs in 150". F5.
R8 Quals' half-typed new-qual name is dropped at a squadron change only for someone who cannot edit; for an editor the guard's card decides. F18.
R9 Whether the one-box "Default window" editor raises "Discard what you typed?" at a pick, or just shuts. F3.
R10 A war window open at midnight (his own move): Balances may stay on the old squadron, filter and all, until it closes. F28, F32.