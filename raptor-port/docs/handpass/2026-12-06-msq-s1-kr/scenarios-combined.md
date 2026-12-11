# KR-3 / KR-4 (his D2825) — FULL check — the combined walk-scenario list

Merged from two blind designers: [A] = GPT-6 Astra (astra-scen.md, W01–W40), [B] = a fresh Fable (fable-scen.md, 1–42).
Every case either gave is here; where both wrote the same case it is ONE scenario, the stricter EXPECTED kept and every extra check of either added. Source numbers in the tag: A7 = Astra's W07, B9 = Fable's 9.

Fields: WHO / SIZE — SET-UP — DOOR — EXPECTED (focus folded in) — RULINGS — REAL iPHONE — UNIT COVER.

## Before any walker starts (both designers)

- **The build walked must hold KR-4.** The reading copy holds KR-3 only: its bell, page-door, Undo and OIL-card tests still read "refused" for an open window (B, note A; A, closing paragraph: "some KR-4 cases … still marked expected-to-fail"). On a KR-3-only build W15–W25 and parts of W34 would fail for the wrong reason. (Open point O1.)
- **Sizes:** desktop 1536 × 960 (A); phone 402 × 874. Normal browser storage, never "start fresh" (A). Records prepared through the app, saved, reloaded, confirmed before a run starts (A).
- **Demo world:** 142, 149, 150 (D2630). Saber (ad / a, master admin) confirms all three exist. Through Admin → Users give Hunter (142 admin) Plan of 149 and View of 150 and check the row's line shows it before going on (A, B). Ranger (142 member, us / us) gets View of 149 and 150 (A). Practice records carry recognisable remarks, e.g. "W07 — not saved" (A).
- **Another squadron's bell lines** are made by a second person acting in the same tab in turn — sign out, sign in, file, sign out — never by code (D2955) (B; A the same for W13).
- **"?savefail"** goes on the address of that one tab only (D1666); the first real save in it raises "Not saved" (B). If turning it on destroys a needed history or held window, that case is NOT WALKED — never a planted state (A).
- **Every "nothing stored" check** reopens the record AND picks the other squadron(s) and looks there too — the fault this build guards is words landing in the next squadron (B). Each judged only after waiting for the slowest road to something happening (lesson 54, B).
- **Phone runs:** a picture of the first response right after the tap AND of the settled screen; check the destination can actually be used, not only that its heading changed (A, D1281).
- **Focus, every door (A):** after a door that goes through, no cursor stays in a vanished box and Tab / Enter / typing never reach a closed window; after a refusal, the current work and Retry stay reachable.
- **Never** force a covered control, manufacture a hidden window, or make a combination through browser code; record an unavailable combination and why (A, D2955).
- **Not a fault of this build:** a form with two or more boxes filled is also dropped silently at every door — "Discard what you typed?" is G1's (D3349, D3613) (A, B).
- **Not a finding (D56):** a fault living only in data already stored, the code right going forward — an old malformed demo record included (A37).

The six kinds of open work Astra repeats at each door (A, set-up block): A — an Input window with unsaved remarks; B — an Admin → Users row or form with an unsaved change; C — a Leave War sheet with unsaved work; D — a Tracker window with no unsaved chart edit; E — a focused box that saves when left (a Duty templates time); F — Logic or Quals in edit mode. A–D lose only what their ordinary close would drop; E and a keeping-close in C save into their own squadron; F ends edit mode, keeping what was already saved.

---

## GROUP 1 — the data-in-the-wrong-squadron risks (walk these first)

### W1 — A focused Duty templates time, the squadron picked [A+B: A1, B1, B2]
- WHO / SIZE: Hunter (A) and Saber (B); desktop, repeated in a WebKit browser (B); phone 402 × 874 through ☰ with the keyboard up (A, B2); the real iPhone.
- SET-UP: on 142, Edit Schedule → Duty templates. Note one template's start time on 142; pick 149, note the same template's time there; back to 142. Open Duty templates, click into the Start box, type 0730, do NOT click away, no Tab.
- DOOR: desktop — top bar "Schedules" → 149. Phone — ☰ → the squadron list → 149.
- EXPECTED: one press goes through; 149 in view on the right schedule page, the number flashes; Duty templates gone; no refusal and no lost-work note. Reopen Duty templates on 149: its old time. Pick 142, reopen: 07:30 stored. 150's schedule unchanged (A). Phone: the ☰ menu stays open after the pick (D2382–D2384) and the flash comes after it closes (B — see contradiction C2); keyboard gone; nothing of Duty templates left behind the menu. No cursor left in the closed template; the visible navigation works. Repeat with a Flying waves or Day templates box that saves when left (A).
- RULINGS: D2838, D2825, D2630, D2620; plan §5 6a.
- REAL iPHONE: essential — Safari's buttons take no focus, so the tap does not blur the box by itself; only his phone proves the time lands on 142, not lost, not on 149. Keyboard, focus, the flash's timing.
- UNIT COVER: the closing's blur is unit-tested, but in a test browser with no real focus (lesson 36) — the walk is needed (B).

### W2 — A save the closing starts, made to fail [A+B: A2, B8]
- WHO / SIZE: Hunter (A) / Saber (B); desktop and phone; a ?savefail tab.
- SET-UP: save the starting template normally first (A). Open the same address with ?savefail, sign in; make no change yet and assert no "Not saved" band shows. On 142, Duty templates, type a valid new time, box focused.
- DOOR: pick 149. Repeat separately with the name badge (to the member view) (A).
- EXPECTED: refused: 142 and the original view stay, no flash of the number; Duty templates is closed and stays closed — never reopens, never appears on 149; the grey note "Blocked: press Retry to save your changes, then pick 149." (badge run: the view switch's ending) by the picker (at the foot from ☰ on the phone), never over Retry or the band; "Not saved" with Retry showing. Press Retry: refused again while ?savefail stays, the note still true. Press the pick again: refused again. The door never completes later by itself (A). Reopen the normal address: the last successfully stored time remains (A). Focus on a visible current-page control or Retry, never the removed box (A).
- RULINGS: D2838, D2594, D2627 A9, A13–A15, D1666; plan §5 step 7.
- REAL iPHONE: where the note stands against the band; the keyboard leaving; Retry visible during the closing.
- UNIT COVER: the logic is covered; the note's place and the closed window beside the band are the walk's. That the time is "held in the Retry" cannot be shown in a savefail tab — the unit test carries it (B).

### W3 — A plan's name typed (valid), then a pick or a bell line [A+B: A23 valid name, B3]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP: save a practice plan on 142. Edit Schedule → Plans, rename it ("Wet weather W23" / "Night wave B"), box still focused. For the bell run: a 149 person files an input in turn in the same tab so a 149 line stands unread in Hunter's bell.
- DOOR: run 1 — pick 149 by desktop Schedules or the phone ☰ (A). Run 2 — the bell → the 149 line (B).
- EXPECTED: through in one press. Run 2: 149 in view, the line's input open on 149, the line read. Plans closed; no note. Back on 142, Plans: the new name stored once. 149's Plans: no plan of that name, no copied plan. After the menu closes, Tab, Space and Enter act on the visible Schedules control (A).
- RULINGS: D2838, D2825, D2627 A19.
- REAL iPHONE: the name box's focus order (plan §8.3); whether validation shows before the door handles the box.
- UNIT COVER: the name's keeping is unit-tested at the closing step; not through either door on screen (B).

### W4 — A plan's name the box refuses (empty, or a name already used), then a pick [A+B: A23 invalid names, B4]
- WHO / SIZE: Saber (B) / Hunter (A); desktop and phone.
- SET-UP: Plans on 142; clear a plan's name, or type another plan's exact name; box focused.
- DOOR: pick 150 (B) / 149 (A).
- EXPECTED: the switch completes; no warning toast about the name, no irrelevant validation note, no sheet held open; the destination in view. Back on 142 the plan keeps its old stored name.
- RULINGS: D2825; plan §3 (a refused value dropped silently — the plan's reading, open point O8).
- REAL iPHONE: no (B); A asks the phone for whether validation appears before the door handles the box.
- UNIT COVER: well covered (event-presets and plan-name cases) — B: one desktop pass is enough; A: both sizes.

### W5 — An Inputs calendar note typed, people picker half used [A+B: A24, B5]
- WHO / SIZE: Hunter (A) / Saber (B); desktop and phone.
- SET-UP: 142, Inputs → calendar → open a day → "+ Note", type unique words ("Runway works"); open its people picker and leave tentative picks unfinished — or leave the note box focused. Second run: an existing note's words still focused (A).
- DOOR: pick 149 (A); the name badge to the member view (B).
- EXPECTED: the day window and picker gone; no note. Badge run: member view of 142. Back on 142 (admin view), open that day: the note's words there once, with no people and nothing ticked from the picker. 149, same date: no such note. Neither the note box nor the vanished picker keeps keys.
- RULINGS: D2838 (names "a calendar note"), D2825; plan §3 `inputsday` row (the planner's reading under Q4 — open point O7).
- REAL iPHONE: the box focused under the keyboard; note box, picker and keyboard order.
- UNIT COVER: partial.

### W6 — Leave War remarks that keep their words; a new unsaved bid that does not [A+B: A22, B6]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP: on 142's Leave War, separately open: an existing bid's Remarks; a day list with morning and afternoon bids; an approved leave's Remarks; a person's window; a new unsaved bid form. Type a different marker in each ("Wedding 14th"). Leave it open.
- DOOR: pick 149 (bar; phone ☰); repeat one keeping case through the view switch (A).
- EXPECTED: through; the sheet gone with no held band drawn and no flash of the sheet over 149; 149's Leave War (or the page offered) in view; no note. Remarks that save on close stay on the right 142 entry, the right half-day included. The new unsaved bid is absent. Nothing appears in 149's war (open the same kind of window there). Reopen on 142, then reload and recheck (A). No old Remarks cursor.
- RULINGS: D2825, D2838, D1339 (keep the words); plan §5 6c, §14 risk 2.
- REAL iPHONE: the sheet closing with the keyboard up; leaving Remarks by a button tap without a blur first.
- UNIT COVER: the loop is unit-tested; the screen (no band, no flash of the sheet) is the walk's.

### W7 — A Leave War Save-button form that drops [B: B7]
- WHO / SIZE: Saber; desktop.
- SET-UP: 142's Leave War → Rename (or Required figures, or "New leave war"): change ONE box, no Save.
- DOOR: pick 149; then again with the name badge.
- EXPECTED: through; the sheet gone; no note; back on 142 the name / figure as before. (Two or more boxes changed: also dropped silently for now — D3349 not built; note it, not a fault.)
- RULINGS: D2825.
- REAL iPHONE: —
- UNIT COVER: good; walk once.

### W8 — Nested Leave War sheets: Edit presets, a valid value and a duplicate name [A: A21]
- WHO / SIZE: Hunter; desktop and phone.
- SET-UP: 142 Leave War → Settings → Events → Edit presets. Separate runs: change a valid value; type a duplicate preset name the box normally rejects.
- DOOR: pick 149; repeat with an accessible 149 bell line.
- EXPECTED: every old sheet gone before 149's war is usable. A valid self-saving value belongs only to 142. The invalid value is dropped, the stored preset unchanged, and the door not stranded behind an invisible sheet. No old-war held band flashes. No closed sheet traps Tab.
- RULINGS: D2825, D2838; invalid-value handling is the plan §3 reading (O8).
- REAL iPHONE: nested sheets, keyboard leaving and the frames in between.
- UNIT COVER: B4 notes the event-presets case is unit-tested.

---

## GROUP 2 — every door × an Input window with words typed (and the other kinds A–F)

### W9 — Desktop "Schedules": an Input window, and every kind of open work [A+B: A7, B9]
- WHO / SIZE: Saber (B) / Hunter (A); desktop.
- SET-UP: (B) 142, Inputs → "+ Input", pick a person, type remarks "Dentist", attach nothing. (A) separate runs with each of A–F on 142.
- DOOR: top bar "Schedules" → 150 (B); → 149 as the editable destination, then → 150 as the View-only one (A).
- EXPECTED: through at once; window gone; no "Close it and lose them?" question, no note, no held band, no role chip. 150's Inputs list (Saber) has no "Dentist"; 142 none either; "+ Input" opens empty. On 149 an allowed current page follows the pick; on 150 View-only Sched replaces pages Hunter cannot use. Dropping windows and rows gone; keeping boxes saved only on 142; edit modes ended. Returning to 142 resurrects no closed form; reopen each record for its saved value. Schedules stays usable; Tab never enters the vanished work.
- RULINGS: D2825, D2836, D2838, D2627 A4, D2630.
- REAL iPHONE: none (desktop route).
- UNIT COVER: B: very well covered — the walk adds the look; one pass with pictures. A: the A–F matrix on desktop.

### W10 — Phone ☰ squadron pick, an Input window (and A–F) [A+B: A8, B10]
- WHO / SIZE: Saber (B) / Hunter (A); 402 × 874.
- SET-UP: as W9; keyboard up in remarks. A: A–F repeated, a lower text box focused, and separately with the page scrolled.
- DOOR: ☰ → the squadron list → 149; repeat for 150 (A).
- EXPECTED: as W9. One deliberate tap — no second tap needed because a window ate the first. The window is gone behind the menu, never fading over 149's page; the flash comes after the menu leaves (menu behaviour: C2); the page is not left scrolled or raised for a keyboard that has gone. Menu navigation works when reopened; no hidden text box keeps typing.
- RULINGS: D2825, D2838, D2382, D2620, D2627, D2630; plan §8.3.
- REAL iPHONE: yes — keyboard, Safari's toolbar folding, the page height after, the fades, whether the first tap reaches the menu.
- UNIT COVER: logic only.

### W11 — "Edit on 142 →" with open work [A+B: A9, B11]
- WHO / SIZE: Hunter (Plan of 149) (B) / Saber (A); desktop and phone.
- SET-UP: on 149, Admin → Users. Open 142's folded group and find a person whose row offers "Edit on 142 →". Separate runs: an editable 149 row with a change; "Add a person" unfinished; an Input window with words typed then Users by the page tab (B: if the tab itself closes the window, record that and use a Users row instead — a 142 man's short row under "From other squadrons", its access line changed).
- DOOR: "Edit on 142 →".
- EXPECTED: 142 in view on Admin → Users, that man's row open and ringed, his name in sight under the search, visible below the pinned controls. The 149 row / form / window gone silently: no access granted, nobody added, no draft saved — reopen on 149. No note. An existing failed save refuses before the destination row opens (as W34). Keys cannot stay in the old row.
- RULINGS: D2825, D2821, D2594, D2630, D2652 N5, D3222.
- REAL iPHONE: the row landing beneath the pinned search and the keyboard.
- UNIT COVER: partial (the pick door); the landing with open work is thin — walk it (B).

### W12 — The name badge, both ways [A+B: A10, B12]
- WHO / SIZE: Saber (B) / Hunter (A); desktop and phone wherever the badge is offered.
- SET-UP: 142 admin view, an Input window with words (B); A–F in turn (A). For the way back: in the member view open "+ Input" for himself and type (B), or a permitted Leave War sheet or Tracker window a member can genuinely open (A).
- DOOR: the badge, each way.
- EXPECTED: each press goes through; the window gone; no note, no chip, no band; nothing filed (his own Inputs list and the admin list). Work closes by its saving behaviour. Admin → Users leaves for View-only Sched on entering the member view. On 149 the member view offers the schedule View only and never 149's admin pages. Back to admin: admin controls back, no abandoned typing restored. Focus on a visible badge or destination control; no old edit-mode control takes the next key.
- RULINGS: D2825, D2838, D2403, D2627 A4, A20, D2827.
- REAL iPHONE: the badge tapped while a box still owns the keyboard.
- UNIT COVER: B: well covered — walk once. A: both sizes.

### W13 — ☰ "Switch to the member view" / "Back to the admin view" [A+B: A11, B13]
- WHO / SIZE: Saber (B) / Hunter (A); phone, plus desktop if the menu is offered there.
- SET-UP: as W12; start once on Inputs, once on Leave War, once on the Tracker (A).
- DOOR: ☰ → the switch line, each way.
- EXPECTED: as W12 — same saved values, dropped drafts and page access. The ☰ menu closes at the switch; the view changes once; the keyboard gone; no stale window over it. Reopening the menu and using Tab / Enter does not revive the earlier press. Its "Not saved" variant (W34) names the right direction.
- RULINGS: D2825, D2594, D2627, D2827.
- REAL iPHONE: menu and keyboard closing together; first-tap behaviour.
- UNIT COVER: well covered (B).

### W14 — The Input window's own "Back to the admin view" chip [A+B: A12, B14]
- WHO / SIZE: Saber (B) / Hunter (A); desktop and phone; conditional (A).
- SET-UP: (B) member view, open his own input from the Inputs list (the window shows the chip), type a change in remarks; ALL AVAIL open beside it (desktop). (A) find an ordinary-control route that really leaves an Input window showing the chip — never made by browser code.
- DOOR: the chip.
- EXPECTED: admin view; THAT Input window still open (the chip leaves its own window), now with the admin's controls; ALL AVAIL and any other work closed. What was typed: A expects it kept ("stays open with its contents"); B records whether it stands or resets and puts it to the host (C3 / O3). No note. Focus stays in the kept window or its return control, never a removed sibling. With "Not saved": see W36.
- RULINGS: D2825, D2594; plan §5 table (the chip's skip).
- REAL iPHONE: the chip stays visible above the keys.
- UNIT COVER: the chip tests manufacture the held state; if no ordinary route reaches it, report NOT REACHABLE BY APP CONTROLS, not PASS (A). What the window shows after is the walk's (B). (O4.)

### W15 — A bell line of another squadron, open work under it [A+B: A13, B15]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP: (B) a 149 line unread in his bell (made in turn); Hunter on 142 with an Input window and words. (A) a fresh 142 input line for Hunter; Hunter picks 149 and opens each reachable A–F.
- DOOR: the bell → that line.
- EXPECTED: one press: the line's squadron in view, the line's own input open there (person, dates, saved remark correct), the line read, the bell's list closed; the old work gone, no note. The new window shows that squadron's record and none of the old words — the old cleanup must not close the newly opened window. Close it; back on the first squadron nothing filed, drafts dropped or self-saved there as each should be. Focus in the new record. Lesson 46: go back and press the same line again — it opens once, never re-runs on the next redraw (B).
- RULINGS: D2825, D2838, D2594, D2630, D2627 A11 (reversed for open work), A19.
- REAL iPHONE: the bell list's reach above an open window; the right content in the first frame (A).
- UNIT COVER: the copy's tests still say refused — this is KR-4's; walk it (B).

### W16 — The lit bell's tap that brings another squadron [A+B: A14, B16]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP: a person requests access through the sign-in card's "Request access" (in turn): to 149 with Hunter on 142 (B), and to 142 with Hunter on 149 (A). Check the bell is lit for it. On the starting squadron: Admin → Users, a man's row open with the role changed (one box), not saved (B); or other reachable unfinished work (A).
- DOOR: the lit bell itself.
- EXPECTED: the request's squadron's Admin → Users, the request under "Waiting for access" in sight with its controls reachable; the old row closed, its role unchanged (reopen); nobody given access by navigating; no "row changed while it was open" note; no Blocked note. Under an existing failed save: stays put, the bell stays lit, the note ends "…then press the bell again." Lesson 46: press again after going back — opens once (B).
- RULINGS: D2825, D2594, D2627 A8 (reversed), A13, D2325.
- REAL iPHONE: one tap must reach the bell, not just dismiss a window (A).
- UNIT COVER: KR-4's — walk.

### W17 — A holiday's bell line (the squadron, then its OIL list) [A+B: A17, B17 first run]
- WHO / SIZE: Hunter or Saber / the master admin; desktop and phone (A); desktop (B).
- SET-UP: (A) on 142 save a weekday commitment, then declare that date a holiday through Calendar, leaving an OIL answer outstanding; pick 149 with reachable unfinished work. (B) a holiday on 149's Calendar over a planned day so its line stands; Hunter on 142 with the Calendar open and "Every Monday" half filled.
- DOOR: the holiday's bell line.
- EXPECTED: the holiday's squadron in view first, then that day's OIL list open, holding the expected input and date — not the other squadron's same-dated records. The old Calendar and its form gone, nothing of the form stored on either squadron; no unanswered OIL choice silently committed; no note. Under a failed save: the starting squadron stays, the line stays unread.
- RULINGS: D2825, D2594, D2621, D2627 A19, D2837.
- REAL iPHONE: the list and the Retry note's place without covering their buttons.
- UNIT COVER: KR-4's — walk.

### W18 — The bell's OIL tap [A+B: A15, B17 second run]
- WHO / SIZE: Hunter; desktop and phone (A); desktop (B).
- SET-UP: (A) through the app, an own 142 non-working-day input that still needs its OIL answer; check the bell offers the OIL action; pick 149 and open unfinished work. (B) as W17, the bell's OIL tap.
- DOOR: the bell's OIL tap.
- EXPECTED: the owning squadron brought into view first; then — A: the right input opens (it or its OIL question the live surface), its saved details intact, no OIL answer supplied silently; B: that day's OIL list opens (contradiction C1 — record what opens). Old work closes; no note. Under a failed save: no destination opens, Retry asked for; record the exact ending, never invent one (A — O2).
- RULINGS: D2825, D2594, D2838; plan §5 lists this route.
- REAL iPHONE: the bell tap, the input opening, keyboard stacking.
- UNIT COVER: KR-4's — walk.

### W19 — The SANS reminder's line [A+B: A16, B18]
- WHO / SIZE: (A) a 142 SANS member with View of 149 and 150, set up by Saber; (B) Saber with 149 picked or Hunter on 149; desktop and phone.
- SET-UP: (A) through the schedule, plan that person on a flying seat or sim needing availability, unfiled; check the reminder; pick 150. A ground-only or duty-only placement is a negative control, not a substitute. (B) the reminder of his own 142 in the bell; on 149, SANS calendar settings open with one box changed.
- DOOR: the SANS reminder line.
- EXPECTED: 142 in view, Inputs on its SANS tab at the reminder's work, the right tab visible at once with no extra scroll; the settings window gone, 149's SANS settings unchanged (reopen); no note. File availability, reopen, and the reminder's condition is resolved (A). Under a failed save: refused, the reminder not marked handled.
- RULINGS: D2825, D2594, D2627, D2654; lessons 23, 32, 33.
- REAL iPHONE: the right tab in sight immediately.
- UNIT COVER: KR-4's.

### W20 — The page door: a page of his own squadron pressed while 150 (View only) is picked [A+B: A18, B19]
- WHO / SIZE: Hunter (View of 150), and Ranger separately (A); desktop and phone (☰).
- SET-UP: pick 150; check its limited pages (only View-only Sched and Help offered — B). Open legitimate work in that state — ALL AVAIL and Insights on 150's schedule (B); never assume Users, Logic or Leave War open there (A).
- DOOR: the offered Inputs page tab or ☰ page entry that returns to 142. If none is offered, B falls back to a bell line of his own input (W21) or "Check my quals" where shown; A records the reachability result and uses the genuine way home, never a hidden control (O18).
- EXPECTED: 142 in view on that page (Inputs, showing his own records), the number flashes; ALL AVAIL, Insights and any kept window closed; nothing filed into 150; no note. Visible Inputs controls.
- RULINGS: D2825, D2627 A18, D2630, D2381, D2596, D2597.
- REAL iPHONE: the menu's landing and immediate visibility.
- Failure variant (A): cause the failure only after reaching 150, through an allowed writable control; if there is none, record the limitation — never fail first on 142 and pretend the refused pick reached 150 (O14).
- UNIT COVER: the landing is unit-tested; which control on screen is this door needs the walk — call a control MISSING only after every door is tried (B).

### W21 — The page door by a bell line of his own input, with open work on a squadron he plans [B: B20]
- WHO / SIZE: Hunter (Plan of 149, View of 150); desktop.
- SET-UP: Hunter files his own input on 142; a 142 admin changes it (in turn) so a line of his own input stands in Hunter's bell. Hunter picks 149, opens 149's Leave War "Open for bidding", changes one box.
- DOOR: the line of his own 142 input.
- EXPECTED: 142 in view, his input's window open; 149's sheet gone, nothing stored in 149's war (reopen); no note.
- RULINGS: D2825, D2621, D2740 (refusal set aside).
- REAL iPHONE: —
- UNIT COVER: KR-4's.

### W22 — Undo / Redo of a change made on another squadron (brings that squadron) [B: B21]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP: on 142 Hunter files a leave for himself (or any change Undo can take back). Picks 149; there "+ Input" with words typed. If Undo is greyed on 149 with its reason (D2593), record the words and report; then walk it from the place the build offers (O5).
- DOOR: Undo (top bar); then Redo from 149.
- EXPECTED: the 149 window closes, 142 in view on the page of the change, the leave gone, "Undid: …" said once; Redo from 149 the same way back. Nothing typed on 149 stored anywhere.
- RULINGS: D2825, D2593, D148.
- REAL iPHONE: —
- UNIT COVER: row 13 is unit-tested; the on-screen order (close, enter, step, toast) is the walk's.

### W23 — Undo / Redo of "+ New squadron" with the new squadron picked [A+B: A19, B22]
- WHO / SIZE: Saber (master admin); desktop and phone (A); desktop once (B).
- SET-UP: Admin → Squadrons → "+ New squadron", make 151 (142/149/150 kept); pick 151. Runs: Logic → Edit, a new value typed in one rule's box, not left (B); 151's Calendar with a holiday half typed (A, B). The creation is the change Undo reverses.
- DOOR: Undo; then the offered Redo (A).
- EXPECTED: through: 151 gone from the Schedules list, the bar back on 142 (check the actual heading and page after each press), Logic not in edit mode, no window, no note. 142's Logic value for that rule unchanged — the typed value never lands on 142 (B). The holiday draft not stored. Redo restores the creation once, without the draft (A). No focus left in Calendar.
- RULINGS: D2825, D2654 E7 (refusal set aside); plan §5, §14 risk 7.
- REAL iPHONE: the top-bar control's reach.
- Scope (A): the plan defers this creation-Undo route's full save-wait / Tracker-question treatment — record that apart from KR-3/KR-4 faults; never reload into ?savefail and assume the Undo history survived (O12, O13).
- UNIT COVER: unit-tested (row 21 with Logic's value) — B: walk once for the screen.

### W24 — The OIL list's card that belongs to another squadron [A+B: A20, B23]
- WHO / SIZE: Hunter (Plan of 149) (B) / Saber (A); desktop and phone; the cross-squadron part conditional.
- SET-UP: make a fresh holiday / OIL list through the app; check the ordinary same-squadron card opens its input (A). Then a genuine route to a card of another squadron: (B) a 142 man planned by Hunter onto a 149 weekend day (borrowed), that day issued, its OIL list opened on 149; (A) a moved person's open input, if the app offers it. Tick one or two picks; ALL AVAIL open beside it.
- DOOR: that man's card.
- EXPECTED: the input's squadron selected before its window opens; his input opens there. The OIL list STILL open, now showing that squadron's list for the day, its picks reset — old picks never applied to another squadron's inputs. ALL AVAIL and other unfinished windows closed; no note; nothing signed off on either squadron. Close the input: the kept list still works. Save one deliberate answer and reopen it on the owning squadron (A). Focus: the new Input window first, the kept list after its close.
- RULINGS: D2825, D2835, D2594, D2403 (the OIL list a window); plan §5 table and its OIL-list exception, R10.
- REAL iPHONE: two windows stacked; closing the upper one.
- UNIT COVER: KR-4's. The cross-squadron test plants the kept list; if no app route reaches it, report NOT WALKED with the roads tried — never call the test a walk (A, B; O16).

### W25 — A moved person's open request follows its present owner [A: A37]
- WHO / SIZE: Saber; desktop and phone.
- SET-UP: through the app, two practice requests for a 142 person, one open, one closed. Move the person to 149 through the posting controls, using the app's date mechanism or a real date change — no browser-code clock.
- DOOR: from 150, press each request's bell line.
- EXPECTED: the open request opens under 149; the closed one stays with 142. In each run the old unfinished work closes before the destination opens. Reopen the record on its owning squadron and check it. An old malformed demo record is not this build's fault (D56).
- RULINGS: D2835, D2825, D2630, D56.
- REAL iPHONE: the right squadron and record in the first frame, no old content flashing.
- UNIT COVER: not stated.

---

## GROUP 3 — the other kinds of open work

### W26 — Admin → Users: a row, Give access, "Add a person", an archived row [A+B: A25, B24]
- WHO / SIZE: Saber (master admin); desktop and phone.
- SET-UP, one at a time on 142: (a) a man's row opened, untouched; (b) the row with Role changed; (c) "Give access" on a fresh waiting request with a squadron line set; (d) "+ Add a person" with callsign only; (e) an archived row with the callsign box changed (rename / restore). A: each also opened unchanged, and once with two boxes changed (dropped silently — G1 excluded).
- DOOR: pick 149 for each; the name badge for (b) and (d) (B) — A: the view switch for each, and "Edit on 142 →" where offered.
- EXPECTED: through each time; the row or form closed; no note of any kind (no "…changed while it was open…"). 149's Users opens at its top, People lit, search and ticks cleared. Back on 142: nothing changed, nobody added or restored, no role or access change, the request still waiting, "+ Add a person" opens empty; an earlier saved change still there. After the badge: off Admin, on View-only Sched, member view. No old row box focused; the destination row and pinned search reachable.
- RULINGS: D2825, D2821, D2594, D2595 / D2598 (refusals set aside), D3226, D3293.
- REAL iPHONE: the Add form's removal, page position and keyboard lift.
- UNIT COVER: well covered row by row — B: walk (b), (d) on both sizes, the rest once.

### W27 — Work out of sight: a Users row behind Squadrons; a Leave War sheet or Tracker window behind another page [A+B: A33, B25]
- WHO / SIZE: master admin (B) / Hunter (A); desktop (B); both sizes (A).
- SET-UP: (B) 142 Users, a row changed; Squadrons in Admin's left column; open a place's row and type. (A) a Leave War sheet or Tracker window left mounted by ordinary navigation while another page shows — confirm it is a real route; leave the page idle.
- DOOR: (B) pick 150. (A) change squadron by a bell line or Schedules, then return to the first page by its tab, the menu and a bell route in separate runs.
- EXPECTED: through; no note naming a section. Back on 142 both Users rows closed and unchanged. The destination page draws at once with its own squadron's records; no old sheet, dark cover, stale edit mode or delayed old-squadron content returns; keeping-close values checked on the source records. No invisible window takes Tab, Enter or typing.
- RULINGS: D2825, D2838, D2627, D2627 A6, D2814 (words set aside).
- REAL iPHONE: the first frame after idle and after Safari's toolbar moves (A).
- UNIT COVER: B: covered — low value.

### W28 — Logic's and Quals' edit modes end [A+B: A26, B26]
- WHO / SIZE: Saber (B) / Hunter (A); desktop; Quals on the phone (B); both sizes (A).
- SET-UP: (a) Logic → Edit, type a recognisable valid value (Crew rest) and press the door within a second, before it settles. (b) Quals → Edit quals, tick one qual for a man, type "NVG2" in "Add qualification", do not add it.
- DOOR: (a) pick 149; (b) name badge, then back. A: also a 149 bell line and the member-view switch for both.
- EXPECTED: (a) 149's Logic opens normally, not in edit mode; 149's value untouched; 142 holds the typed value. (b) member view; back in the admin view Quals shows no Done, the tick kept, "NVG2" not a qual, the box empty. Returning to 142 restores neither edit mode nor the unadded name. No note, no gratuitous Done note. Focus on normal-page controls.
- RULINGS: D2627 A4, D2825, D2838, D2729 Q2 (set aside).
- REAL iPHONE: the press made while the number keyboard is still up.
- UNIT COVER: covered; (a)'s timing on screen is worth one walk (B).

### W29 — The Calendar family [A+B: A31, B27]
- WHO / SIZE: Saber; desktop and phone.
- SET-UP on 142: the Calendar open; press one day's class (stored at the press) / save one ordinary day-class change. Separate runs: "Every Monday" unfinished (A); "Add a holiday" filled for a date no leave period covers, so the form says it is kept only while the window stays open; a holiday sheet read in and not added (B); Inputs calendar settings with one box changed, the Calendar over it (B).
- DOOR: pick 149 then back to 142 (A); B: pick 149; second run a 149 bell line; third the badge.
- EXPECTED: through; Calendar and its child forms closed; no note. Back on 142: the day class kept; no holiday added and none appears later when a leave period is made; the sheet's holidays not added; settings unchanged; reopening Calendar shows no held draft. No new holiday on 149. Removed fields take no keys.
- RULINGS: D2837, D2900, D2825, D2654 E1 (set aside).
- REAL iPHONE: Calendar above settings, the closing order.
- Limit (A): a previously saved holiday later made "waiting" needs a genuine set-up — the unit test marks it unresolved; do not manufacture it (O17).
- UNIT COVER: closers covered; the "never saved by itself later" check is the walk's (B).

### W30 — Question sheets and waiting changes [B: B28]
- WHO / SIZE: Saber; desktop.
- SET-UP, one each on 142: the cancel-reason box with a reason typed; Sort all open; the medical question up over a move; the OIL question up (from the board, and from a row of the Inputs list); the OIL list with a sign-off waiting.
- DOOR: pick 149 by the keys where the sheet's shade covers the bar (Tab to "Schedules", Enter), otherwise by the mouse (see C4).
- EXPECTED: through; the sheet gone; the cancel not made, the order not changed, the move not made, the OIL answers not stored, nothing signed, no "Not swapped" bar; no note.
- RULINGS: D2825, plan R3.
- REAL iPHONE: —
- UNIT COVER: well covered — walk two of the five (the medical question, the OIL list).

### W31 — Tracker windows with no chart edit, and its unfinished jobs [A+B: A29, B29]
- WHO / SIZE: Hunter (Plan of 149); desktop and phone.
- SET-UP, separately: "Edit details" with a field typed; a course / student editor, Reorder, Copy (A); Flex settings; Show All with inline typing; lull controls (A); "Edit chart layout" open, nothing moved, on his own 142 (B). One more run (A): move a chart event and leave Add event's name question open.
- DOOR: pick 142 / 149, or the badge — a genuinely reachable control.
- EXPECTED: through with no question (nothing unsaved in the chart); the window gone; the Tracker on the squadron entered; unfinished window edits dropped, the field unchanged on reopening; committed marks kept. Edit chart layout: B — the editor closes at the switch on his own squadron too; A — check against D2827 and report separately if its closing belongs to a later step (C5 / O11). Add-event run: the unfinished addition ends before the chart-save question; Stay keeps the earlier chart edit but does not restart the abandoned addition; no delayed second prompt, nothing later steals the keyboard.
- RULINGS: D2825, D2827 B, D2654 E3, D2627 A20; prompt cancellation is the plan §5 reading (O9).
- REAL iPHONE: the Flex settings window with the keyboard (lesson 14); covered controls, delayed focus.
- UNIT COVER: covered — B: walk the first and fourth.

### W32 — Show-only windows, folded and stacked ones, and the top-bar four [A+B: A32, B30]
- WHO / SIZE: Hunter; desktop and phone.
- SET-UP: open each offered surface once: ALL AVAIL, Changes (folded to its bar on the phone), Insights, a SANS day, the Leave War's day panel, a Tracker event's ⓘ / details, the marking window, Down days, Failures (A); Traffic, Jump to a date, a day's ⓘ (B); a document over an Input or Leave War window.
- DOOR: pick 149 / the badge. Separately close the document by each offered Close, ✕, Escape or tap outside before trying the door (A).
- EXPECTED: all close, the press goes through, no note, no record changed; a document and the window under it both gone at a door; closing only the document keeps its parent window and focus returns to its opener. With an existing failed save, the guard's windows stay; small pop-ups that close on the first outside press are told apart (A).
- RULINGS: D2596, D2597, D2627 A1, D2825.
- REAL iPHONE: the upper window's Close must not close the lower one.
- UNIT COVER: well covered and unchanged by this build — B: a short regression pass only.

### W33 — A window held across the person's own midnight move [A: A38; B42's note]
- WHO / SIZE: a practice admin moving from 142 to 149, with the needed access; both sizes; conditional.
- SET-UP: schedule the move through the app. Before the date changes, leave an Input window open with unsaved words; keep the page open across the change.
- DOOR: deliberately pick the squadron that owns the held window.
- EXPECTED: the pick closes the held window and drops its words, with no lost-work note. Reopen the record: its last saved content. The automatic midnight change itself is not this door — tell them apart. No held-window box keeps keys.
- RULINGS: D2836, D2825.
- REAL iPHONE: a page really kept open across midnight.
- UNIT COVER: A: if the change cannot be reached by the allowed set-up, the midnight tests carry it and the walk is NOT WALKED. B: not walkable by presses in one sitting — the unit tests carry it; say so on the sheet (C6 / O15).

---

## GROUP 4 — "Not saved" at each door

### W34 — An existing failed save refuses every door, before any work closes [A+B: A4, B31]
- WHO / SIZE: Hunter (Plan of 149, View of 150), Saber or Ranger as the door needs; desktop and phone; a ?savefail tab.
- SET-UP: prepare each destination normally first (A). In the ?savefail run reach the starting squadron, then make one saved-at-once change (a qual tick) → "Not saved" with Retry. Then open fresh unfinished work — an Input window with words. Unread 142 lines stand in the bell.
- DOORS, each separately: desktop Schedules; phone ☰ pick; "Edit on 142 →"; the badge both ways; the ☰ switch both ways; the Input chip if reachable (W36); another squadron's bell line; the lit bell; the bell's OIL tap; the SANS reminder; a holiday's line; the own-squadron page tab / menu page; Undo of a 142 change; Redo; the OIL list's card (if W24's set-up is at hand).
- EXPECTED at each: refused; squadron, page, role and view unchanged; no destination opens; no flash. Nothing closes before the refusal: the Input window STILL open with its words. The grey note "Blocked: press Retry to save your changes, then <the door's ending>" — naming the action tried, never the words "Not saved" in it — under the control pressed where the bar shows the picker, at the foot for a press inside ☰ and on a phone, under the band, never over Retry or a window's ✕, two lines on a phone. The ☰ menu closes after a refused pick. A refused bell line stays unread with its list open; the lit bell stays lit. Retry, then the door again: still refused, with no questions piling up. Retry stays uncovered; keys stay in visible controls. Record the exact ending at the page door, the card, Redo and the bell's OIL tap (O2).
- RULINGS: D2594, D2627 A11–A16, D2825, D2996, D1666.
- REAL iPHONE: the note at the foot against Safari's bar, below the band; keyboard overlap; real tap reach.
- Sizing (A): every reachable door needs its own observed refusal. Where ?savefail destroys a needed history or held window (Undo / Redo, the OIL card), mark that case NOT WALKED — no planted state (O13).
- UNIT COVER: the logic is fully covered at every door; places and words on screen are the walk's — both sizes (B).

### W35 — "Not saved", then the way out [B: B32]
- WHO / SIZE: Saber; desktop.
- SET-UP: in a ?savefail tab, refused once at a pick (as W34). Then Logout.
- DOOR: Logout; sign in again (a tab cannot leave the switch without a reload).
- EXPECTED: Logout asks "This change isn't saved. Log out and lose it?" and is never refused; after it the note is gone; the next sign-in picks any squadron freely, nothing "open" left behind.
- RULINGS: D2594, D2592.
- REAL iPHONE: —
- UNIT COVER: covered — low value, once.

### W36 — In the member view with "Not saved": the chip and the badge back [A+B: A12 failure variant, B33]
- WHO / SIZE: Saber (B) / Hunter (A); phone; a ?savefail tab.
- SET-UP: member view; file his own input (fails → "Not saved"); open another input's window showing the chip.
- DOOR: the chip; the badge.
- EXPECTED: both refused with "…then switch back to the admin view."; still the member view; the window open with its contents.
- RULINGS: D2594.
- REAL iPHONE: —
- UNIT COVER: covered.

---

## GROUP 5 — the Tracker's question

### W37 — The question with a window open under it — Stay, then Discard [A+B: A3, B34]
- WHO / SIZE: Hunter; desktop and phone.
- SET-UP: save a recognisable chart layout (142's Tracker — A; 149's — B). Move one event, unsaved. By ordinary navigation open "+ Input" and type a unique remark; check the chart edit is still pending. Second run: the open thing is ALL AVAIL (B).
- DOOR: pick the other squadron (149 / 142).
- EXPECTED: the Tracker's question about unsaved chart edits, on the chart's name, with Stay / Discard / Save, appearing BEFORE the Input window closes. STAY: the squadron and page unchanged, the Input window still open with every word, the chart edit still unsaved; press the pick again → the question again. DISCARD: the destination in view, the window gone, its words stored nowhere (reopen), the chart as last saved (pick back and look). No other discard question in this build. The question works by keyboard; after Stay, control returns to the kept work; after Discard, no hidden focus.
- RULINGS: D2825, D2627 A20, D2395, D2403; D3349 / D3613 not in this build.
- REAL iPHONE: the question and the window under it stacked right above the keyboard.
- UNIT COVER: covered in logic; the question drawn over a window, and focus after Stay, are the walk's.

### W38 — The question at the view switch, both ways, and Save [A+B: A27, B35]
- WHO / SIZE: Saber on 142 (B) / Hunter (A); desktop and phone.
- SET-UP: an unsaved chart edit on 142's Tracker; a Leave War sheet with remarks typed left open behind (B), or a reachable Tracker window (A). Repeat in the member view, where the Tracker stays usable.
- DOOR: the badge and the ☰ switch, each way. B's order: badge → Save them; then in the member view make a test event and press the badge back.
- EXPECTED: Save them → saved (reopen to check), the view switched, the sheet gone, its remarks kept in 142's war. Stay → the view, the chart edit and the window under it kept. Discard → the saved chart back, the window closed, then the switch. The way back reads: "You have unsaved chart edits on “2026”. Save them before switching back to the admin view?" with Stay, Discard them, Save them. Focus: the question first; after Stay the kept work; after the switch the destination's controls.
- RULINGS: D2825, D2827 A, D2627 A20.
- REAL iPHONE: the question's place and its controls usable above the keys.
- UNIT COVER: covered; B: the words on screen once.

### W39 — Leaving a multi-chart import part-way [A+B: A30, B36]
- WHO / SIZE: Hunter on 149; desktop, then phone with its real file picker (A).
- SET-UP: through Tracker controls, prepare and export a file of three practice charts; arrange the destination so the second asks about an existing chart (its "Skip this one" prompt standing); check the first has arrived. B: also one unsaved chart edit.
- DOOR: while the second's prompt stands, an ordinarily reachable squadron / view door — B: Tab to "Schedules", Enter, pick 142 by the keys; A: if a modal prevents reaching any door, record that boundary rather than clicking through (C4).
- EXPECTED: the import's prompt goes and the import stops: back on the source, the first chart once, the third not imported, no later question; saved marks kept. B: then the unsaved-edits question; Stay → 149, the import NOT resumed (the planner's reading R4 — record and report it as a reading, O6); Discard → 142. The cancelled import never takes focus back.
- RULINGS: D2825; plan §5 step 3b.
- REAL iPHONE: the phone's file picker and the return to the app.
- UNIT COVER: the three-chart test covers the queued-job logic; the walk adds the real file picker and the reachable door (A). B: walk only if a file set is at hand, otherwise the unit test stands.

### W40 — A failed save and the Tracker's question [A+B: A28, B37]
- WHO / SIZE: Hunter; desktop (B); both sizes (A); ?savefail.
- SET-UP: run 1 — an unsaved chart edit; pick 142; at the question press Save them. Run 2 — a non-chart save failed first ("Not saved" showing), then an unsaved chart move and another window open.
- DOOR: pick (149 / 142) or switch view.
- EXPECTED: run 1: refused with the Retry note; the starting squadron still in view; the destination never opens. Run 2: the Retry note at once and NO question — the refusal comes before the question; no window closes; the chart edit remains. The band and the question never hide each other; Retry and the kept work reachable.
- RULINGS: D2594, D2825, D2627, D2627 A10.
- REAL iPHONE: the band and the question not covering each other.
- UNIT COVER: covered — B: once on desktop.

### W41 — A door pressed while the Tracker's question stands [B: B39]
- WHO / SIZE: Hunter on 149; desktop.
- SET-UP: unsaved chart edit; pick 142 → the question up. By the keys reach the badge (or the bell) and press it.
- EXPECTED: the first question taken as Stay, and one new question stands for the new door; never two questions, never a dead screen; Stay leaves 149 and the admin view.
- RULINGS: plan §5 step 4, R5 (a reading — report what is seen; O10).
- REAL iPHONE: —
- UNIT COVER: covered; walk once.

---

## GROUP 6 — presses in quick succession

### W42 — A second press while a door waits; fast presses [A+B: A5, B38]
- WHO / SIZE: Saber (B) / Hunter (A); desktop and phone.
- SET-UP: W1's focused Duty templates time on 142.
- DOOR: (B) pick 149 and at once pick 150; pick 149 and at once the badge; double-tap the same squadron on the phone. (A) pick 149, then while a save is visibly pending: press blank page space; pick 150; press the view switch.
- EXPECTED: he ends on exactly one squadron — the last pressed — in one view, one flash, no window, no note; never two squadrons' pages mixed, never the view switched twice; no delayed jump to an abandoned destination. A plain press that cancels the wait leaves the original squadron, anything already closed staying closed (A). A new door is judged on its own destination and rights and never inherits the first door's answer (A). The time is on 142 only (check 149 and 150). Focus never goes back into the closed box when the save settles.
- RULINGS: D2627 A9, D2838; plan §5 step 7 (second-press handling the plan's reading — O10).
- REAL iPHONE: a quick double tap (lessons 2, 20); real rapid taps and the keyboard leaving.
- UNIT COVER: the waiting door's second press, "a pointer-down during that wait" and "a pick pressed while the switch waits" are well unit-tested; a save that hangs cannot be made by presses. If local saves show no observable wait, record the timing as test-carried, not walked (A); the walk shows the fast-fingers case (B).

### W43 — A non-change and a cancelled menu discard nothing [A: A39]
- WHO / SIZE: Hunter; desktop and phone.
- SET-UP: on 142 type one marker in an Input window. Open Schedules and cancel it; separately choose the already-picked 142.
- DOOR: cancel the menu / the same-squadron pick.
- EXPECTED: neither acts as a change of squadron: the input stays with its typing, nothing stored; cancelling the menu returns focus to its opener. Then pick 149 deliberately: the window closes, the marker dropped. Repeat after an earlier refused door, once in a fresh normal-saving run, to catch stale refusal handling.
- RULINGS: plan §5 step 1, D2825, D2594.
- REAL iPHONE: cancelling the menu while the keyboard is up.
- UNIT COVER: not stated.

---

## GROUP 7 — the plain-user round, three squadrons, rights in several

### W44 — An everyday morning across three squadrons (plain-user round, D1557) [B: B40]
- WHO / SIZE: Hunter (home 142, Plan of 149, View of 150); desktop, then the whole of it again on the phone.
- STEPS: sign in on 142. File an input for a 142 man; Save. Open it again, change remarks, leave it open → pick 149 (window gone; later on 142: the first save kept, the change not). On 149: Edit Schedule, drag a man onto a line, open Duty templates, change a time and press Close properly; open Plans, Escape; open the Calendar, ✕; tap outside ALL AVAIL. Open 149's Leave War, a person's window, type remarks → press a 142 bell line (through; remarks in 149's war). On 142 answer the line; Undo it; Redo it. Pick 150: only View-only Sched and Help offered, the badge reads "View only" in plain words with no switch; open Insights and a day's ⓘ → press the page that brings 142 back. Badge to the member view with "+ Input" open → through; file his own leave; badge back. End: Logout with an Input window open (its own question, D2592).
- EXPECTED, looked at in every other place: each squadron's Inputs list, schedule, bell and Leave War show only their own records; the number flashes at each change of squadron and never at a refused or same-squadron press; no "Blocked:" note anywhere; no held band or role chip left over; every Close / ✕ / Escape / tap outside closes only its own window.
- RULINGS: D1557, D2630, D2825, D2622, D2381, D2620.
- REAL iPHONE: the whole round on his phone is the one look that proves the keyboard, the ☰ menu and the fades together.
- UNIT COVER: walk-only.

### W45 — Ordinary planning work survives a three-squadron round trip [A: A35]
- WHO / SIZE: Hunter; desktop, with a phone follow-up.
- SET-UP: on 142 save a practice schedule change and a plan. On 149 save a distinct allowed change. Open one unsaved Input edit on 149.
- DOOR: pick 150 to read its schedule; home by the offered page route; pick 149 again.
- EXPECTED: each saved change in its own squadron; the unfinished Input edit absent; 150 stays read only. Reopen both saved plans / records; look at Changes in the view that includes the walker's own changes. Offered Undo / Redo on the right squadron changes the matching record. Normal page controls after each landing.
- RULINGS: D2825, D2838, D2630, D1557.
- REAL iPHONE: menu navigation and the schedule readable after returning.
- UNIT COVER: walk-only (related to W44).

### W46 — A member (Ranger) files, abandons an edit, goes and comes home [A+B: A6, B41]
- WHO / SIZE: Ranger (us / us; View of 149 and 150 given first); phone, then desktop (A).
- STEPS: (A) on 142 Inputs file a valid weekday leave input and save; check it on the Inputs calendar / list and the Leave War; reopen it and change Remarks, no Save → pick 150 → the offered Inputs page route home. (B) "+ Input" for himself with words → ☰ pick 149 (through, window gone, View-only Sched); pick 150; a bell line of his own 142 input from 150 (142 back, its window open). Then with ?savefail and his input failing: each of those doors refused with the Retry note at the foot.
- EXPECTED: the first door closes the window and shows the View-only Sched; the way home brings 142 and Inputs; reopening the leave shows its saved remark, dates and person; the abandoned remark nowhere; Ranger never stranded and never given admin controls. Edit and save normally, reopen, then the offered Undo / Redo and the visible result (A). Each landing has usable controls, no old window trapping keys.
- RULINGS: D2825, D2594, D2621, D2381, D2630, D2627 A18, D1557.
- REAL iPHONE: the menu's reach with the keyboard up; the first frame after returning home.
- UNIT COVER: covered in parts; the member's phone path is cheap and worth walking (B).

### W47 — Ordinary access administration across three squadrons [A: A34]
- WHO / SIZE: Saber, then Hunter and Ranger; desktop and phone.
- SET-UP: through Users, make and save a legitimate access change for a practice person. Pick 149, find the same person in the right group, return by "Edit on 142 →". Start a second access change and leave it unfinished.
- DOOR: switch squadron; then switch to the member view.
- EXPECTED: only the first saved change persists. Sign out and in as that person: exactly the granted pages. Hunter's Plan of 149 and View of 150 stay distinct; Ranger never gains admin controls. The relevant bell line checked through the app. The destination person visible below the pinned controls; after sign-in no stale editor.
- RULINGS: D2825, D2821, D2630, D1557.
- REAL iPHONE: folded groups, long lists, the pinned search while the keyboard opens.
- UNIT COVER: walk-only.

### W48 — Ordinary leave and Tracker tasks, with doors between them [A: A36]
- WHO / SIZE: Ranger, then Saber where approval is needed; desktop and phone.
- SET-UP: open bidding, place a practice leave bid, enter remarks, close and reopen it. The admin decides it; back as Ranger, look at it. Separately make a permitted Tracker mark and reopen its attempt details.
- DOOR: between stages, visit 149's or 150's schedule and come home by the right page.
- EXPECTED: the saved leave, decision, remarks and Tracker mark correct; opening and closing details writes nothing; an abandoned new bid or unfinished Tracker form leaves no record. Look at the leave on Inputs / Leave War and the mark in the chart / details wherever they normally appear. Each close returns to its visible opener; each door releases old focus.
- RULINGS: D2825, D2838, D2630, D1557.
- REAL iPHONE: nested detail windows, document controls if used, native scrolling.
- UNIT COVER: walk-only.

### W49 — A change he did not make closes nothing (control) [B: B42]
- WHO / SIZE: Saber; desktop.
- SET-UP: on 142 with ALL AVAIL and an Input window with words open, another admin (second tab) changes something that reaches Saber's tab.
- EXPECTED: nothing of Saber's closes, no note. An ordinary Undo on 142 (squadron unchanged) with Insights open leaves Insights open.
- RULINGS: D2403's reading, kept by D2825 ("a change he did not make asks nothing and closes nothing").
- REAL iPHONE: —
- UNIT COVER: well covered — walk only if time allows. His own midnight move: see W33.

### W50 — Final reach, focus and repeated-entry pass [A: A40; B's lesson-46 check]
- WHO / SIZE: Hunter and Saber; desktop and phone.
- SET-UP: reuse the passing and failed-save set-ups above. On Users, scroll midway, open a row partly under the pinned search, type. Phone: repeat with the keyboard up, after a flick to the foot and back, after turning sideways and back.
- DOOR: Schedules, a bell line and a view switch; repeat a bell landing straight after leaving it (lesson 46 — it opens once, B15 / B16).
- EXPECTED: every destination visible before any scripted scrolling. Notes never cover Retry, Close or the pressed control. No stale ring, duplicate window or delayed focus theft. After real mouse presses, Tab, Shift+Tab, Space and Enter act on visible controls, never an abandoned door. A short desktop window at 125% (his display), focus rings at scroll edges.
- RULINGS: D2627 A13–A15, D2825; keyboard / focus guidance and the walk lessons.
- REAL iPHONE: keyboard animation, visible-screen position, toolbar folding, bounce and taps while settling — desktop emulation cannot prove these.
- UNIT COVER: walk-only.

---

## SIZING

Counts: G1 8 (W1–W8) · G2 17 (W9–W25) · G3 8 (W26–W33) · G4 3 (W34–W36) · G5 5 (W37–W41) · G6 2 (W42–W43) · G7 7 (W44–W50) — 50 scenarios.

The two designers size differently: Fable sorts by where a unit test already holds the logic; Astra asks for both sizes almost everywhere, because the faults this build can make are focus, layering, phone taps and the destination — things tests in a no-focus browser do not see. Below, the stricter call is taken, and where they differ it says so, so the host can trim knowingly.

**Desktop AND phone — both designers agree the walk is the only proof:**
W1 (plus a WebKit desktop run), W2, W3, W5, W6, W10 (phone route), W11, W14, W15–W24 (the KR-4 doors, new on screen — B: the copy's tests still say refused), W26 (b) and (d), W29's "never saved later" check, W34 (the note's place and words at every door), W37, W42, W44 (whole round twice), W46.
- Reasons: lesson 36 (no real focus in the test browser — W1, W2, W3, W5, W6); KR-4 doors untested on screen (W15–W24); the note's place against the band and Safari's bar (W2, W34); the keyboard, ☰ menu and fades together (W10, W44, W46).

**Desktop and phone on Astra's call; Fable would take one desktop pass (designers differ):**
W4, W8 (A only), W12, W13 (B: phone only), W23 (B: once; A: both, with a scope note), W25 (A only), W26 (a), (c), (e), W27 (B: low value), W28 (B: desktop + Quals on phone), W31 (B: first and fourth runs), W32 (B: short regression), W38 (B: the words once), W40 (B: once on desktop), W43, W47, W48, W50.

**Once on desktop:** W7, W9 (the A–F matrix; desktop route only), W30 (two of five: the medical question, the OIL list), W35, W41, W49 (only if time allows); W45 desktop with a phone follow-up; W36 phone only.

**Conditional — walk only if the app reaches it by ordinary presses, else NOT WALKED / NOT REACHABLE (never PASS):** W14 (the chip's route), W24's cross-squadron card, W33 (midnight move), W39 (a three-chart file at hand), W20's failure variant, W34's Undo / Redo / OIL-card doors under ?savefail.

**Carried by the unit tests (no walk can make them by presses):**
- a save in flight is waited for; a save that never answers; a pointer-down during the wait; a pick pressed while the switch waits (B; A's W05 — "controlled waits");
- the Retry holding the typed time in a savefail tab (B8 → W2);
- states ordinary controls may not reach: the chip's held window (W14), the creation-Undo's save-wait treatment (W23), the planted cross-squadron OIL list (W24), the own midnight move (W33) (A; B42 for the midnight);
- repeated drop / keep value checks row by row (A, B — but A warns they never replace focus, layering, phone taps or destination checks, and some KR-4 tests in the copy are still marked expected-to-fail, which is not proof of cover).

**Walkers — a guess, not a measure.** About 11 Sonnet walkers, each its own browser world on a production build, bundled by shared set-up:
1. self-saving boxes — W1, W3, W4, W5, W8;
2. Leave War — W6, W7, W27;
3. "Not saved" — W2, W34, W35, W36, W40 (a ?savefail world of its own);
4. pick and view-switch doors — W9, W10, W12, W13, W14;
5. bell doors — W15–W19, W21, W25 (needs the in-turn second sign-ins);
6. page door, Undo / Redo, OIL card, Edit on 142 — W11, W20, W22, W23, W24;
7. other open work — W26, W28, W29, W30, W32, W33;
8. the Tracker — W31, W37, W38, W39, W41;
9. presses and focus — W42, W43, W50;
10. plain-user rounds I — W44, W46, W49;
11. plain-user rounds II — W45, W47, W48.
Roughly 60–120 minutes each, with both sizes; run three or four at a time under the checks lock on his PC, about 4–6 hours of elapsed time for the walking, plus the host's opening of every deciding picture and reproducing every finding. A guess from the scenario count (about 90 scenario-runs across the two sizes), said so.

---

## OPEN POINTS — for the host (to him only where no ruling settles it)

O1. **Which build is walked.** The reading copy holds KR-3 only; KR-4's door tests still read "refused". Confirm the walked build has KR-4 (B note A; A closing).

O2. **The Retry note's ending** where none is in the copy: the page door, the OIL list's card, Redo (B); the bell's OIL tap (A15: "do not invent unapproved wording"); whether the holiday line and the SANS reminder use the bell line's "…then press this line again." The walker records the exact words; the host sets them against D2627 A13, A18 — a wording nobody ruled is a question for him, not a pass.

O3. **The chip's window — does it keep what was typed?** The ruling says only that the window stays (B14 asks; A12 expects "with its contents" — see C3).

O4. **Is the chip reachable by ordinary presses?** B14 gives a route (member view, his own input opened from the Inputs list); A12 doubts it and says the tests manufacture the held state.

O5. **Undo greyed on another squadron (D2593) against "Undo brings that squadron" (the brief).** B21 asks which stands; A19 adds that an own-page Undo with no visible Undo button is not a walkable route.

O6. **An import stopped for good after Stay** — the planner's reading R4 (B36); A30 agrees it stops (third chart never imported) but does not cover Stay.

O7. **A new calendar note kept with no people** — the planner's reading under Q4 (B5); A24 expects the same; still a reading.

O8. **A refused value (empty / duplicate plan name, duplicate preset) dropped silently** — the plan §3's reading (A21, A23; B4 takes it as settled).

O9. **Add event's name question cancelled at a door, not restarted after Stay** — the plan §5's reading (A29).

O10. **A second press while a door waits, and a door pressed while the Tracker's question stands** — plan §5 step 4 / step 7 and R5 are readings (A5, B39).

O11. **Edit chart layout at the switch** — B29: closes on his own squadron too (D2827 B); A29: if its closing belongs to a later step, report that scope separately (C5).

O12. **The creation-Undo (151)** — A19: the plan defers its save-wait / Tracker-question treatment; faults there are recorded apart from KR-3/KR-4. B22 walks it once.

O13. **"Not saved" at Undo / Redo (and the OIL card)** — in a ?savefail tab the change Undo would take back itself fails to save, and reloading into ?savefail loses the history (A19, A4); B31 lists Undo of a 142 change as a door. How it is set up by presses is open; else NOT WALKED.

O14. **"Not saved" at the page door from 150** — A18: the failure must be caused after reaching 150, by a writable control there; Hunter may have none on a View-only squadron. Else a recorded limitation.

O15. **The person's own midnight move with a held window** — A38: walk if reachable, else NOT WALKED; B42: not walkable in one sitting, the unit tests carry it (C6).

O16. **A cross-squadron card on the OIL list** — two candidate routes: a borrowed 142 man on a 149 weekend day (B23) or a moved person's open input (A20); either may be unreachable.

O17. **A holiday "waiting for a leave period"** — B27 gives a route (a date no leave period covers); A31 says the earlier-saved-then-waiting case has no genuine set-up yet and must not be manufactured.

O18. **Which control is the page door while 150 is picked** — B40 says only View-only Sched and Help are offered there; B19 and A18 both say: find the offered route home, and call it MISSING only after every door is tried.

### Where the two EXPECTED lines contradict (side by side, not resolved)

C1. **The bell's OIL tap — what opens (W18).**
- A15: "142 is brought into view before the correct input opens … The input or its OIL question is the live surface."
- B17 (second run): the squadron in view first, "then 149's OIL list for that day open".

C2. **The ☰ menu after a successful squadron pick (W1, W10).**
- B2 / B10: "the ☰ menu stays open after the pick (D2382–D2384) and the number's flash comes after it closes".
- A8: "The chosen destination appears after the menu closes" (and the flash "after the menu leaves").
- (Both agree a refused pick closes the menu; B13 says the menu closes at a view switch.)

C3. **The chip's window contents (W14).**
- A12: "that particular Input window stays open with its contents".
- B14: "record whether the words stand or reset, and put it to the host".

C4. **Reaching a door under a sheet's shade (W30, W39).**
- B28 / B36: reach "Schedules" by Tab, then Enter, where the shade covers the bar.
- A (set-up rule; A30): "Never force a covered control"; "If a modal prevents reaching any door, record that boundary rather than clicking through it."

C5. **Edit chart layout (W31).**
- B29: "fourth: the editor closed at the switch on his own squadron too."
- A29: "check unchanged Edit chart layout against D2827; if its closure belongs to a later planned step, report that scope separately."

C6. **The midnight move (W33).**
- A38: a conditional walk, NOT WALKED only if unreachable.
- B42: "not walkable by presses in one sitting; the unit tests carry it".

C7. **Sizing.** Where Fable says one desktop pass will do and Astra asks for both sizes — listed under SIZING above (W4, W12, W13, W23, W26 a/c/e, W27, W28, W31, W32, W38, W40).

---

## §7.11 LESSONS the designers named, and the scenarios that cover each

Fable named lessons by number:
- **Lesson 1** (one state only — each door walked with open work, with "Not saved", and with nothing open as a control): W9–W25 (open work), W34 (Not saved), W43 and W49 (controls).
- **Lessons 2, 20** (a quick double tap): W42.
- **Lessons 4, 19** (a window over a window): W29, W32, W37, W44 (every Close / ✕ / Escape / tap outside).
- **Lessons 10, 12** (a way back; a window opened from more than one page — the Input window from Inputs, the schedule's dialog, a bell line, the OIL card): W9, W15, W21, W24.
- **Lesson 14** (a window with the keyboard on the phone): W31 (Flex settings).
- **Lesson 25** (only where the demo already had it — a third squadron; View of one squadron and Plan of another): W3, W21, W34, W44.
- **Lesson 36** (focus in a browser that gives none): W1, W3, W5 in WebKit and on his phone; also W6 (A22's button tap without a blur), W2.
- **Lesson 46** (a landing taken twice — open once, never re-run on the next redraw): W15, W16, W50.
- **Lesson 54** (each "nothing happened" step waits for the slowest road to something happening): every "nothing stored / no note" check — first in W4, W7, W9, W26, W34, W43.

Astra named lessons 23, 32 and 33 (a real set-up, a negative control not a substitute) for **W19** (the SANS reminder), and covered the rest by theme:
- **state and ordering:** W2, W34, W42 (A2–A5); W38, W40, W31, W39 (A27–A30); W43 (A39);
- **hidden and stacked surfaces:** W37 (A3), W24, W8, W6 (A20–A22), W32, W27 (A32–A33);
- **real focus and pinned controls:** W10–W14 (A8–A12), W3 / W4 (A23), W26 (A25), W47 (A34), W50 (A40);
- **fresh records and end-to-end tasks:** W46 (A6), W19, W17 (A16–A17), W47, W45, W48, W25, W33 (A34–A38);
- **first-frame and real-phone evidence:** throughout (every phone run's first-tap and settled pictures).
- Out of these changes, so not claimed covered by incidental use (A): drag / pinch geometry, print output, changed-record revision counters, scheduler calculations.
