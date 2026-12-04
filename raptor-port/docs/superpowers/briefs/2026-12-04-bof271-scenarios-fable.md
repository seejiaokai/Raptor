# SCEN-271 — walk scenarios for [BANNER-OLD-FINDS] L1, L5, L8 (designer: fresh Fable, blind)

Model: Fable 5.2 (claude-fable-5-2). Read only inside `D:/rr/bof271s`. `HANDOFF.md` not opened; no `SCEN-271-*` file
opened; no handoff block was pasted into me; no file in the copy changed.

What I read: the brief; `OUTSTANDING.md` [BANNER-OLD-FINDS]; the two walk sheets (`2026-12-04-banner-row-W1.md`, `-W2.md`);
the full rows D3271, D3272, D3228, D3224, D1106, D1523, D1646, D1771, D2112; the banner lines of
`.claude/rules/decisions/scheduler.md` and `design.md`; `design-practices.md` §2; the checklist's §7.11 one-line list;
and, to find surfaces and call sites (not to review a fix — none exists yet): `src/ui/interactions.ts` (the Load, Keep
editing, Back presses), `src/ui/SchedBoard.tsx` (the board's banner in `#sbWarn`), `src/ui/EditWeek.tsx`,
`src/ui/floatwin.ts`, `src/ui/board.ts` (`wireSideGrip`, `wireWarnSplit`), `src/ui/DraftsModal.tsx`, `src/state/view.ts`
(the one armed confirm), `src/ui/sheetfocus.ts`, the modal's CSS, `scripts/handpass/brw1-rename.mjs`.

Sizes: **PC** = a real Chromium window 1536×864 started at 125% scaling; **iPhone** = 402×874 WebKit, touch.
Fixture, through the app's own controls (as W2's): Monday Original → AL1 → AL2 plus one unpublished edit ("DRAFT ONE");
Tuesday Original + AL1, nothing waiting; one never-published day with THREE saved plans (Plan A live, Plan B, Plan C) for
the rename window; ALL AVAIL on SODB in Monday's AL2 so the availability window can be opened on the board.

---

## 0. Four things for the host before the walk (they change what "expected" means)

**H1 — the plan for L1 puts the keys on the DANGEROUS answer; the design guide's own table says the safe one.**
`design-practices.md` §2, the table: "A dangerous question | the keyboard starts on the SAFE answer". The armed banner is
exactly that question ("Discard N edits & load — confirm" / "Keep editing"); the code calls it "the one deliberate
confirm in the app" (`interactions.ts`, the Load comment; `view.ts` RESTARM). The host's plan (keys on the armed confirm)
follows a different row of the same table ("the keyboard goes back to the button that opened it"). Two rows of one guide
point two ways, and no ruling of his picks. Lesson 32 applies: walk a case on each side and put it to him — never a pass
on the host's reading alone. Scenario K5 below shows why it matters in practice.

**H2 — a held Enter.** A button in Chromium is pressed again by every auto-repeat of a held Enter. Today that is harmless
(focus drops to the page after arming). After the fix as planned, one long press of Enter on "Load onto working copy"
could arm AND confirm — discarding the edits on one physical press; and held on "Keep editing" it could go Load → armed
→ load. Space does not repeat (it presses on release). K5 is must-walk; its expected line is "one physical press makes
one step" (source: the deliberate two-press confirm, owner 16 Aug 26, in the code's comment) — the host should decide the
guard (ignore a repeating keydown) before building, not after.

**H3 — the board's banner can move under a window without changing size.** The banner sits inside the Live Checks scroll
box (the "not built" question L2). A window opened while the banner is scrolled up out of the box rests at its corner;
scrolling the list back brings the banner down under it. A fix that watches the banner's SIZE never sees this; today's
scroll watch listens only to the whole board's scroll. Scenario W9 records it. It is the same harm as L8 by another
door, so either the fix covers it or it is named to him with L2's question — not silently left.

**H4 — where the keys go when the banner goes.** After the second press loads (or Load closes the look at once on a day
with nothing to discard), the banner is gone with the focused button in it. §2 says "the nearest sensible place if that
is gone"; the brief says nothing. K1/K9 say RECORD; the host should name the expected place (my suggestion to weigh:
the day's plans selector on the same surface) or tell him it is left on the page as today.

---

## 1. Roll-call — where the sign and the gesture must exist

### L1 (keys after arming)

| Place the armed banner is drawn | Has Load / confirm / Keep editing | Keys must land, after the fix |
|---|---|---|
| Edit Schedule's week, each day's column (`#eWeek … .dprev-bar`), PC | yes | on THAT day's twin in the week |
| Edit Schedule's week, iPhone | yes (touch) | must NOT move focus, scroll or raise a keyboard (finger press) |
| Scheduler Board side column (`#sbWarn`), PC | yes | on the board's twin — never the week's copy behind the board |
| Scheduler Board, iPhone (banner at the top of the board's scroller) | yes (touch) | untouched |
| Scheduler Board, phone on its side / narrow desktop (stacked at 816) | yes | as PC board |
| View-only Sched | must not — no button (W1 S6); a member never | nothing to add |
| Saved-plan look ("Switch to this plan") | other button, one press, no arm | not in the fix — K-neg checks it is not disturbed |
| A protected (read-only) week | buttons inert | nothing to add (checked: the press returns before arming) |
| **Sibling, not in the brief:** Unpublish's own armed confirm (`unpubArmed`, when OIL is bid against the day) | a two-press confirm on the day head | MISSING from the job — same redraw, probably the same dropped keys. RECORD once (K14); file or put to him (lesson 33: a fix on one line lists its sibling lines) |

Facts that make a missing call site likely: (a) the week behind stays in the page while the board is open, so on a day
with a look there are TWO "Load" buttons with the same day and version — a focus by day-and-version alone can land on
the hidden one; (b) the board draws its banner later than the week (after the screen has otherwise updated), so a focus
set at the press can land on a button that is then replaced; (c) only ONE day can be armed at a time — arming Tuesday
quietly un-arms Monday and redraws Monday's banner; (d) two days can show a look of the same version name (two
"Original"s).

### L5 (rename window)

One window (`#draftsModal`), two doors: the plans menu's pencil on Edit Schedule's day head and on the board's plans
selector (the board lies over Edit Schedule; the window is drawn only there, admin only). It is centred on the screen,
so ANY change of its height moves everything in it — the ✕ and tabs up or down by half, Done and the foot by half the
other way. Things that change its height when a name is committed: (1) the plan tabs re-wrapping, one row ↔ two —
BOTH directions; (2) **the note under the name box, which quotes the live plan's name** ("“Afternoon recovery plan” is
the live Monday — …") and can itself go from two lines to three — a height change with no tab re-wrap at all; (3) on a
real iPhone, the keyboard going down as the box loses focus (only his phone shows this). Controls a press can lose:
Done, Select, Delete plan, ✕, each plan tab, and the dark surround (a press outside closes).

### L8 (window over the board's banner)

Windows: ALL AVAIL (both its tabs), the changes / History window; each alone and both together. States of a window:
never touched · bar tapped but not moved · resized only · dragged · dragged then closed and reopened (back at the
corner, the app's again). What changes the banner's box with no redraw: the side grip (drag, ← → Home End, double-click)
— written straight to the page; the Live Checks split grip (changes the box the banner scrolls in); the list's own
scroll (H3). What already re-places today (must keep working): banner appears / armed / gone, browser resize, the
board's own scroll. Phone: bottom panel, no grip — untouched.

---

## 2. Scenarios, ranked by likely harm

**M** = must-walk. "Disproves" = the observation that would show it wrong. Lessons = §7.11 numbers.

### Group K — L1, the keyboard's place

**K1 (M) — Week, PC: Enter arms, keys on the confirm; Enter again loads.**
Setup: Edit Schedule, Monday looked at AL1 (plans selector → AL1), one unpublished edit. Tab to "Load onto working
copy" (ring on it). Press Enter once, ordinary speed; picture; wait 1 s; press Enter once.
Expected: after press 1 the banner reads "Discard 1 edit & load — confirm" + "Keep editing", and the focused thing is
that confirm button inside Monday's column of the week, ring painted round it (source: the host's plan; §2 "focus is
always visible"). After press 2: banner gone, Monday holds AL1's content, note "Monday is back to AL1. Viewers still see
AL2." (as on main, W2 S2). Focus after press 2: **RECORD exactly what holds it** (H4).
Disproves: `document.activeElement` is the page, Back, or a button outside Monday's week column; no ring pixels round
the confirm (lesson 22 — check the painted outline, not only the focus); the page scrolled (scroll position and the
banner's top differ before/after press 1).
Lessons: 3, 22, 27 (Back's and the words' boxes measured before/after), 32.

**K2 (M) — Board, PC: the same, and never the week's copy behind.**
Setup: same day, open the Scheduler Board on Monday, look at AL1 from the board's plans selector. Tab to Load in the
side column, Enter, picture, Enter.
Expected: focus on the confirm inside `#sbWarn`; ring visible; second Enter loads; (source: brief — "the SAME surface").
Disproves: the focused element is inside the week under the board (invisible to him — the next Enter would still load,
unseen), or the page; Tab after press 1 does not go to "Keep editing".
Lessons: 3, 4, 22.

**K3 (M) — Week after the board has been used on the same look (order of actions).**
Setup: K2's look; close the board with ✓ Done WITHOUT arming; back on the week, the look still up. Tab to Load, Enter.
Then the reverse: arm on the week by keys, press Keep editing by keys, open the board, Tab to Load there, Enter.
Expected: each time the keys land on the confirm of the surface in front (brief).
Disproves: focus lost to the page on either (a leftover hidden twin took it), or a ring appears on a button that is not
on the screen.
Lessons: 10, 12.

**K4 (M) — Keep editing by keys puts the keys back on Load; three times round.**
Setup: K1 armed by Enter. Tab to "Keep editing", Enter → picture → Enter (arms again) → Tab, Enter (keep) … three
rounds, on the week and on the board.
Expected: after each Keep editing the focused thing is "Load onto working copy" on the same surface and day, ring on;
after each arm, the confirm; nothing discarded at any point — "1 pending" and DRAFT ONE still there (brief; W2 S2).
Disproves: focus on Back or the page on any round (a fix that works once and fails on the redrawn banner); the edit gone.
Lessons: 1 (state × reading: plain / armed × week / board × Enter / Space / mouse / touch — this table is the sheet),
3, 17.

**K5 (M) — a held Enter (H2).**
Setup: K1's look, plain. Hold Enter down on Load for 1.5 s (script: key down repeated with the repeat flag, as a held
key sends), release. Reset. Arm by one Enter, Tab to Keep editing, hold Enter 1.5 s.
Expected: one physical press makes one step — armed and nothing loaded; Keep editing pressed once and the banner plain
(source: the deliberate two-press confirm; **no ruling — if the build does otherwise RECORD exactly what it shows and
put it to him with H1**).
Disproves: after one held press the banner is gone, DRAFT ONE is gone and the note says "Monday is back to AL1".
Lessons: 20 (a press the ways a hand makes it), 32.

**K6 (M) — Space arms the same way.**
Week and board: Space on Load; Space on Keep editing; Space on the confirm.
Expected: as K1/K4 (brief: "Enter (or Space)").
Disproves: Space arms but focus drops to the page (the fix wired to Enter only).

**K7 (M) — a mouse press is left as today.**
Setup: K1's look. (a) Mouse-click Load. (b) Tab to Load first (ring on), then mouse-click it. (c) Arm by Enter (keys on
the confirm), then mouse-click "Keep editing". (d) Mouse-click the confirm.
Expected: after each mouse press no ring is painted on any banner button and the focused thing is what main gives today
— RECORD it on main first (W2: the page) and compare (source: brief "a mouse press leaves focus where the browser puts
it"; D1646 "the ring shows for the keys only, never after a click").
Disproves: a ring on the confirm or on Load after a mouse press — especially in (b) and (c), where the keyboard was
used just before.
Lessons: 22, 27.

**K8 (M) — a finger press, iPhone: week and board.**
Setup: 402×874 WebKit, Monday looked at AL1 with one edit, on the week; again on the phone board. Tap Load; picture
within 100 ms of the lift and settled; tap Keep editing; tap Load; tap the confirm.
Expected: armed on the first tap, loaded on the confirm; the page does not scroll or jump, no ring, no on-screen
keyboard, the banner's top and Back's box where they were (as on main today; brief).
Disproves: the page moves at the tap (a focus that scrolled the confirm "into view"); a ring; the second tap missing.
Only his iPhone shows: whether a focus set by code shows Safari's own ring or moves the page — name it on his look card
(lessons 6, 21). Lessons: 3, 26, 27, 30.

**K9 — nothing to discard: Enter on Load closes the look.**
Setup: Tuesday looked at AL1, no edits. Tab to Load, Enter. Week and board.
Expected: look closes at once, note "Tuesday is already at AL1.", working copy unchanged (W2 S4). Focus: RECORD (H4).
No error in the console.
Disproves: a page error (code focusing a button that no longer exists); focus on another day's banner button.

**K10 (M) — two looks open, one arm.**
Setup: week, PC: Monday looked at AL1 (one edit); Tuesday given one edit and looked at its Original. Enter on Monday's
Load (armed, keys on Monday's confirm). Tab on to Tuesday's Load, Enter.
Expected: Tuesday armed, keys on TUESDAY's confirm; Monday's banner back to plain "Load onto working copy" (one arm at a
time — as on main). Then Enter on Tuesday's Keep editing → keys on Tuesday's Load. Monday's edit and Tuesday's edit
both still there.
Disproves: focus jumps to Monday's banner, or to the first Load in the page; either edit lost. Repeat with both days
looking at their "Original" (same version name on two days).
Lessons: 1, 25.

**K11 — the keys walk on from where they were put.**
After arming by Enter: Tab → Keep editing; Shift+Tab twice → Back. After Keep editing by Enter: Shift+Tab → Back; Tab →
the next control after the banner. Week and board (on the board Tab stays inside the board — D1646).
Expected: that order (W2 S6's order, now starting from the confirm). Disproves: Tab from the confirm leaves the banner
or lands on Back.

**K12 — the focused confirm is in sight.**
Setup: week, PC; scroll so Monday's banner sits (a) half under the sticky top bar, (b) at the very foot of the window.
Enter on Load.
Expected: the focused confirm is wholly in sight — §2 "nothing that takes the keyboard may be hidden under a bar that
stays"; and where it was already in sight nothing scrolls. RECORD both cases with scroll position before/after.
Disproves: the ring under the top bar or below the window's foot.
Lessons: 5, 24.

**K13 — the arm cleared from elsewhere.**
Armed by keys on AL1; then pick Original in the plans selector by keys (↓, Enter). Expected: plain Load, no Keep
editing (W2 S5); the keys back on the selector (D1646) — not dragged onto the banner. Then wait 10 s idle armed (no
press) and press Enter: it still loads (nothing redrew the banner under the keys). Disproves: focus taken from the
selector; Enter after the idle wait does nothing.

**K14 — the sibling: Unpublish's armed confirm.** RECORD only. On a published day where OIL is bid against it, Tab to
Unpublish, Enter: what holds the keys after it arms? (No expected line — outside the brief; H-list, lesson 33.)

**K-neg — "Switch to this plan" and View-only.** One pass: the saved-plan banner's Switch pressed by Enter (bridge-made
look) still switches and throws nothing; View-only's banner still has no button for admin or member.

### Group R — L5, the rename window

**R1 (M) — W1's counting run, repeated: 12 renames, one press of Done each, PC and iPhone.**
`brw1-rename.mjs` as it stands (its eight names, to 12), mouse on PC, touch on iPhone, pressing Done at its centre AND,
second run, 3 px inside its top edge and 3 px inside its bottom edge (a press near an edge is the one a small move
loses).
Expected: 12 of 12 closed, each name saved, at both sizes, all three press points (brief).
Disproves: one window left open; or closed with the OLD name (a fix that stopped the commit instead of the move).
Lessons: 26 (what was under the finger stays under it), 27, 30.

**R2 (M) — the note, not the tabs, changes the height.**
Setup: two plans whose tabs stay on one row whatever the name; rename the LIVE plan from "Plan A" to
"Afternoon recovery plan" (the note quoting it grows a line), and back. One press of Done each; PC and iPhone.
Expected: closes each time. Measure the window's height and Done's box before the press, at press-down and at lift.
Disproves: Done's box differs between press-down and lift and the window stays open — a fix that only steadied the tabs.
Lessons: 26, 27, 25 (the live plan and a stored plan are different rows of this window).

**R3 (M) — both directions of the re-wrap.**
Longer name (one row → two) and shorter name (two rows → one), each by one press of Done. For the shorter: the window
shrinks, so the press point may end on the dark surround below the foot.
Expected: closes with the name saved in both; the day head's plans selector shows the new name.
Disproves: left open (grow) — or closed by accident as an outside press with a different outcome than Done (check the
name was saved and no other control acted).

**R4 (M) — a press on another plan's tab with a name half typed (three plans).**
Setup: Plans A (live), B, C; pencil on B; type a long name; press tab **C** once (mouse; finger).
Expected: B takes the new name and C is the tab shown selected, its own name in the box (as on main: the name commits,
then the tab pressed is selected; brief: "what was under the finger stays under it").
Disproves: A or B shown selected after the press, or nothing selected anew — then press "Delete plan" in the walk's
world and see WHICH plan goes: deleting the wrong plan is the real harm here (Undo brings it back — check it does).
Lessons: 26, 3.

**R5 (M) — Select, Delete plan and ✕ with a name half typed.**
One press each (separate runs), PC and iPhone, on a stored plan (Select and Delete are greyed on the live one):
Select → the plan becomes the live day under its NEW name, note names it; Delete plan → that plan is deleted, note
"“<new name>” plan deleted"; ✕ → window closes, new name saved.
Expected: as on main today for what each does (the name is committed as the press starts) — RECORD main first, then the
fix must match and must not need a second press.
Disproves: the control did nothing on the first press; or it acted but the typed name was dropped (differs from main).
Then Undo: RECORD how many presses of Undo put back the name and the delete (main: the rename is one step; the delete
another).

**R6 (M) — the name rules, unchanged.**
(a) empty the box, press Done → toast "A plan needs a name", old name kept; (b) type the other plan's name → toast
"Another plan on this day already has that name", old name kept; (c) type a name, Escape → window closes, old name
kept, no toast; (d) type a name, Enter → saved, window stays open, then Done closes with no second toast and no second
undo step; (e) 26 letters typed → 24 kept; (f) spaces only → as (a); (g) the same name retyped with spaces round it →
no change, no toast, no undo step.
Expected: all as on main (brief; `DraftsModal.tsx`). For (a), (b): whether Done also closes the window — RECORD on main
and match.
Disproves: a refused name saved; a toast shown twice; the refused case leaving the window open where main closes it (or
the reverse).
Lessons: 16.

**R7 (M) — one rename, one undo step.**
Rename by Done; press the top bar's Undo once → old name everywhere (selector on the week, on the board, the window's
tab if reopened); Redo once → new name. Again for a rename committed by Enter-then-Done and by ✕.
Expected: exactly one step each (brief). Disproves: Undo needs two presses, or the first Undo undoes something else
(the rename was written twice — once at the press, once by Done).

**R8 — pressed and slid off.**
Mouse down on Done, drag 40 px off it, release; finger down on Done, slide off, lift. RECORD: is the window open, is
the name saved? (Main: name saved at press, window stays open.) No source — a fix that closes on press-down would
change this and would also close on a scroll that starts on the foot.
Lessons: 20.

**R9 — the keyboard through the window, and the keys home.**
Type a name, Tab (the name commits), Tab to Done, Enter. Expected: closes, name saved, the keys back on the control
that opened the window or the nearest place (§2; as on main — RECORD on main). Both doors: the week's day-head pencil
and the board's plans selector pencil (lesson 12: every page a window opens from).
Disproves: a second Enter needed; the keys left on the page where main returns them.

**R10 — a press outside with a name half typed.** Press the dark surround 10 px below the foot. Expected as on main
(RECORD main: name saved, window closed). Disproves: the press lands inside the grown window and nothing closes.

**R11 — everything else that names the plan.** After a rename of the live plan with a look open on another version of
that day: the banner's second sentence, the plans selector on week and board, View-only's selector — all the new name
at once (D3223; W1 S2/S3). One pass, pictures.

Only his iPhone shows (look card): the on-screen keyboard going down as Done is tapped moves the whole window — a
stand-in browser has no keyboard; and the name box's serif letters (L7 of the job item).

### Group W — L8, a window over the board's banner

For every W scenario measure the window's box and the banner's box (and each banner button's box) and judge "no pixel
of the window over the banner"; picture each step. Watch the console for "ResizeObserver loop" messages.

**W1 (M) — reproduce on main first, then the fix: grip by keys.**
Setup: PC, board on Monday, side column dragged to its widest, look at AL1 armed (words one row); open the ALL AVAIL
window from SODB's count (never touched). Focus the grip, press Home (narrowest).
Expected: the banner grows to several rows; the window's top is 8 px below the banner's foot (D1106's rule, the code's
account above `BOARD_BAR`); all of Back, the confirm and Keep editing can be pressed at their centres.
Disproves: the window's box overlaps the banner's; a press at a banner button's centre lands on the window.
Then End (widest): the window moves back UP to 8 px under the shorter banner — not left low.
Lessons: 4, 5, 17 (both ways and back), 27.

**W2 (M) — grip by drag, at a hand's speed, and a quick flick.**
Same, dragging the grip from widest to narrowest in about 1 s; again as a 150 ms flick; again by double-click (back to
320). Picture mid-drag and at rest.
Expected: at rest, clear as W1. Mid-drag: RECORD (following during the drag is not promised; resting covered is the
fault).
Disproves: covered at rest after any of the three.
Lessons: 2, 20.

**W3 (M) — the changes window, and both windows together.**
W1 and W2 with the changes / History window alone; then both windows open, both never touched.
Expected: each clear of the banner (each places itself). Disproves: one of the two left over it.

**W4 (M) — a banner that was replaced, then resized (the "keep watching" half).**
Order A: window open → narrow by Home (window follows) → press Keep editing (banner redrawn, shorter) → End → Home.
Order B: window open with NO look → start the look → Home. Order C: look → Back to live copy (banner gone, window back
at the corner) → look again → arm → Home. Order D: change the board's day by a day chip to Tuesday (its own look up),
then Home.
Expected: the window clear after the last step of every order.
Disproves: clear the first time and covered after the banner was redrawn — the watcher still on the old banner.
Lessons: 1, 10.

**W5 (M) — a window he dragged keeps his place.**
Drag the ALL AVAIL window by its bar to sit over the banner's place; Home, End.
Expected: it does not move (as on main; `availwin.spec.ts` "a window he dragged is NOT moved when a preview starts
under it"). Then close it and open it again: it is the app's again (back at the corner, S11) and DOES follow on Home.
Disproves: the dragged window moved; or the reopened one did not.

**W6 (M) — a window he only resized.**
Resize the window by its corner (taller and wider), never move it; Home; End.
Expected: its width, its left edge and its height stay his; its top goes to 8 px under the banner and comes back
(D1523). Where the lower place leaves less room it is held shorter, and when the banner shrinks again it returns to the
height he chose — close and reopen nothing: measure the height at each step.
Disproves: after Home → End the window is permanently shorter than he made it (the squeezed height was recorded as his);
or its left edge moved.

**W7 — a tap on the window's bar is not a drag.** Tap the bar without moving; Home. Expected: follows (as
`availwin.spec.ts` "a tap on the bar does not pin the window"). Disproves: left over the banner.

**W8 — the keys and the window together (L1 × L8).**
Window open over the look; Tab to Load in the side column, Enter.
Expected: armed; the window moves down (W2 S8: 31 px); the keys stay on the confirm — the window re-placing itself does
not take them.
Disproves: focus inside the window or on the page after the press.

**W9 (M, RECORD) — the banner scrolled, not resized (H3).**
Setup: enough warnings on Monday's looked-at version that Live Checks scrolls; scroll the list so the banner is out of
the box; open the ALL AVAIL window; scroll the list back to its top.
RECORD exactly what it shows: is the window over the banner? No expected line from this job — but it is L8's harm by
another door; name it to him with L2's question if the fix does not cover it. Also drag the Live Checks split grip
shorter and taller with a window open: RECORD.
Lessons: 15, 17.

**W10 — the squeezed screen.**
PC window narrowed to 1050 and to 768×432 (the 200% stand-in; the board stacks at 816): look armed, window open, Home.
Expected: the window still has a usable height and its bar is on screen, or it is clearly elsewhere. RECORD its height:
a window pushed below a tall banner on a short screen can be capped to almost nothing while still "open" (Escape would
close a thing he cannot see).
Lessons: 11.

**W11 — stop when the window closes.**
Close the window by ✕; by Escape (D2112 — it was opened last); by leaving the board. Then Home / End on the grip, arm,
Keep editing: no console error, and the grip and banner behave as with no window. Open the window again after
narrowing: it opens clear at once.

**W12 (M) — iPhone: the bottom panel untouched.**
402×874: phone board, look at AL1, open ALL AVAIL (bottom panel); arm; Keep editing; drag the panel down by its bar, arm
again; turn the phone on its side and back.
Expected: the panel is the bottom panel throughout, where he dragged it stays his, the banner at the top of the board
is never covered and never moves the panel (`availwin.spec.ts` "phone: the window stays the bottom panel over a
preview"; brief).
Disproves: the panel jumps to the top, changes height or loses his dragged place on arm / Keep editing.
Phone on its side (874 wide, not the phone layout): RECORD where the window stands against the banner after arming and
after scrolling the board to its foot and back (D1780's rule, lesson 24).

---

## 3. The plain-user round (on top, not instead)

A scheduler at his desk: looks at Monday's AL1 on the week, arms, keeps editing, arms, loads; Undo; opens the board,
opens ALL AVAIL, looks at AL1, drags the panel narrower, presses Back; opens the plans menu, renames a plan, Done;
switches plan. Every control that opens or closes pressed once by mouse; the same on the iPhone by finger. Pictures
after each press (lesson 3).

## 4. Would the "not built" questions change a scenario?

- **Where the board's banner sits (L2):** changes W1–W10 wholly — if the banner leaves the Live Checks scroll box, its
  place, the window's rule and W9 all change; W9 disappears. Re-walk group W if he moves it.
- **The cyan ring (L3):** changes only the COLOUR asserted in K1, K2, K4, K7 (today: the browser's white ring). Write
  those checks as "a ring is painted", not "a white ring".
- **The phone's AIRCREW tab (L4):** K8 on the week taps the banner's right-hand button; tap its middle, and name that
  the right end is under the tab today — a missed tap there is L4, not L1.
- **View-only's drop-down (L6):** none of mine.

## 5. Explicit negatives

- View-only Sched: no Load button for anyone — nothing to add for L1.
- A protected week: the Load press returns before arming — nothing to arm, nothing to add.
- A member or guest: cannot reach Load or the rename window (admin only) — nothing to add; D785 means no non-admin
  scheduler scenario.
- L8 on Edit Schedule's week and View-only: the code's account says a window's corner sits over the crew palette there
  and View-only's banner has no button; no grip changes the week's banner — nothing to add.
- The phone board has no side grip — nothing to add beyond W12.
- Stored data: no scenario depends on anything already stored; every fixture is made fresh (D56 — nothing excluded
  needed excluding).
- The banner's words, rows and drawing (D3271, D3272, D3224, D3228): not changed by this job; K1/K2/K7 measure the
  neighbours' boxes so a fix that shifts them is caught, and the drawing check re-runs unchanged (lesson 8).
- I looked for a text box that could hold the caret while Load is pressed by keys (the board skips redrawing a look
  while a caret is in text): a keyboard press of Load takes the focus itself, so none — but a MOUSE press of Load in
  WebKit with the caret in the board's search box may not redraw the banner at all. Outside this job; RECORD once in K8's
  run if the walker has time.

## 6. Must-walk list (24 of 37)

K1 K2 K3 K4 K5 K6 K7 K8 K10 · R1 R2 R3 R4 R5 R6 R7 · W1 W2 W3 W4 W5 W6 W9 W12. If time is short drop K6 and W3 first —
never K5, R4, W4, W6.
