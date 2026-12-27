Model: Fable 5.2 (claude-fable-5-2). A fresh helper, blind to the other designer; no file named `*d3004-scenarios*` or `*astra-scen*` opened or looked for. No file in the repo changed, nothing started.

**What I read:** the brief, whole; the full rows of D3004, D3005, D3006, D3007, D1691, D2647, D3092, D3093, D3094, D3095; the People & accounts page's two lines on Admin → Users while a search is typed and on the gap and the bell tap; the change itself (`git diff ab5cc3390..claude/msq-s2-d3004-227 -- raptor-port/src raptor-port/e2e`: `landWrites`, `landingSearch`, `useRingLanding` and the long comment above them in `UsersPanel.tsx`, `postout.css`, the new and re-pointed tests, the new gap test); the Admin page's taking of a bell tap and the ring's six seconds (`AdminPage.tsx`); the Filter's model (`usersfilter-model.ts`: Seat, CAT, Role; several ticks in one group mean any, the groups combine); U4's evidence sheet §15; U4's walk report §U34; the test world's `withThird()`; the notifications register's rows for the lines that open Admin → Users (B12, B15, the Plan lines); the lessons list of the checklist; the head of U4's scenario list, for form and for the cast and search strings it checked.

**Not read:** the drawing s2-07 itself and the built pictures (the rulings' figures used instead); the bell's own code; where the Filter's ticks are kept when Admin is left (S12 asks the app).

---

# D3004–D3007 — walk scenarios (Fable's list, 14)

## For the walker, before any scenario

- **The cast, checked first** by signing in as each and reading the top bar and Admin → Users: Saber `ad`, Hunter `ad2`, Ranger `us`, Kestrel `ad9`, Osprey `us9`, Mako `mako`. The base world built through the app as U4's walk built it (150 made, Mako its admin, Hunter Plan of 149 and View of 150, Ranger View of 149 and 150). No developer tools, no stored data changed by hand, no clock change (D2955).
- **Read before use, never assumed:** each man's seat and CAT on his row (Osprey is a WSO in the test world; Merlin a Pilot, CAT B, no sign-in; 149 has no Personnel; Kestrel's and Hunter's seats read off the page). Where a scenario says "a tick that hides him" or "a tick that keeps him", pick it from what his row shows and write which.
- **Sizes:** desktop 1536 wide in a browser started at 125%; phone 402 wide, touch, WebKit. On a phone every tap is pictured within about 100ms of the lift and again settled (lesson 30), with no scrolling by the script before the picture (lesson 28).
- **After every landing, read and picture six things** (lesson 3): (a) the search box's words; (b) the Filter button's words ("Filter" or "Filter · n"); (c) the Filter panel opened once: which boxes are ticked; (d) People's "Showing n of m · Clear" line, there or gone, and People's heading count; (e) which row wears the plain blue ring, and that only one does, and that the whole ring is in sight, clear of the top bar and of the phone's foot (lesson 5); (f) which folds are open.

### How each bell line is made (the app's own controls)
U4's walk found that giving View and archiving a man with no Plan put no line on an admin's bell. These routes are from the notifications register; the walker confirms each line is on the bell before using it, and where a route gives none, says so and marks the scenario NOT WALKED rather than swapping in a different case silently.

- **Line H-ended, line H-given (about Hunter, on Kestrel's bell):** Saber, on Hunter's row, ends Hunter's Plan of 149 and saves ("Plan of 149 ended · Saber"); then gives it again ("Given Plan of 149 · Saber"). Kestrel did not press, so he gets both. With the Plan held, Hunter stands on 149's People and under "▾ 142"; with it ended, only under "▾ 142".
- **Line K (about Kestrel, on Hunter's bell):** Saber gives Kestrel Plan of 142 — "Given Plan of 142 · Saber" to 142's admins, never the presser. Kestrel then stands on 142's People and under "▾ 149".
- **Line O (about Osprey, a man on 149's own People):** an admin posts Osprey out from 149's Leave War, dated today, outcome SANS — the admins' line "Osprey · Posted out · now SANS". Read which admins' bells carry it (Kestrel's if the presser is told; otherwise have Saber press and read Kestrel's and Hunter's). Undo the post out after the scenarios that use it.
- **Line M (about an archived man):** the same door for Merlin with the outcome that archives him, dated today — "Posted out · archived". He then stands only in the Archived fold.
- **Line D (about a deleted man):** Kestrel adds a disposable man "Walkdel" on 149 through "+ Add a person", then posts him out dated today with the outcome Delete — "Posted out · deleted". He has no row anywhere.

---

## S1 — The plain case, desktop and phone: one tick hides him
**Who:** Kestrel on 149's Admin → Users. **Set-up:** Line O on his bell. He ticks the seat Osprey is not in (Pilots, if Osprey is a WSO). Osprey's row is gone; "Filter · 1" is lit; People shows "Showing n of m · Clear".
**Presses and expected:**
1. Tap the bell, tap the line about Osprey. → Admin → Users stays or opens; the search is empty; the button reads "Filter" (not lit); the Showing line is gone and People's heading reads its full count; Osprey's row is on People wearing the plain blue ring, the whole ring in sight; no other row ringed; no note or toast says anything.
2. Open the Filter panel. → no box ticked.
3. Wait past six seconds. → the ring goes; the page is otherwise as in step 1 (the ticks do not come back).
4. Phone, the same from the set-up, with Osprey's row first scrolled far out of sight (the page scrolled to its foot before the tap). → as steps 1–3; the picture at the lift and the settled one both show his row brought to the middle of the screen, ringed, not under the top bar; the page has no sideways scroll.
**Rulings:** D3005, D3007. **Lessons:** 3, 5, 28, 30.

## S2 — Two ticks of different groups, only one hiding him: both go (D3007's own picture)
**Who:** Kestrel, 149. **Set-up:** Line O. Tick Osprey's own seat (keeps him) and Role "Admin" (hides him, a member). "Filter · 2".
1. Tap the line. → both ticks gone, "Filter" unlit, the whole list back, Osprey ringed. In the panel neither box is ticked — in particular his own seat's box is NOT left ticked.
2. Repeat with three ticks across all three groups: his seat, his own CAT, and Role "Admin". → all three go.
3. Repeat with two ticks in ONE group that between them keep him (Pilots and WSOs both ticked) and nothing else. → nothing is hidden, so both ticks STAY, "Filter · 2" stays lit, the Showing line as it was, Osprey ringed.
**Rulings:** D3007 ("every tick, not only the one hiding him"; "ticks that leave him on the page stay"). **Lessons:** 1 (the table: ticks in one group / across groups × hides / keeps), 3.

## S3 — A landing that must NOT clear: ticks that keep him, with and without a search
**Who:** Kestrel, 149. **Set-up:** Line O. Tick Osprey's own seat only ("Filter · 1").
1. Tap the line. → the tick stays: "Filter · 1" lit, the Showing line still there with the same figures, the box still ticked in the panel; Osprey ringed.
2. With the same tick, type "zzqq" in the search (the page shows "Nobody matches." alone under the top row, "Filter · 1" lit — D3094). Tap the line again. → the search is emptied; the tick STAYS; People is back with its Showing line; Osprey ringed. (A search alone hiding him is never a reason to drop a tick.)
3. With the same tick, type a search that finds him ("osp"). Tap the line. → he is ringed; the tick stays. RECORD whether the search is emptied or kept (before this change a landing emptied it; expected: emptied).
**Rulings:** D3007's last sentence; D3005 ("as the tap already clears a typed search"). **Lessons:** 1, 32 (a case on each side of the reading).

## S4 — A hiding tick AND a typed search together
**Who:** Kestrel, 149. **Set-up:** Line O. Tick the seat that hides Osprey.
1. Type "zzqq" (nobody; "Nobody matches." under the top row). Tap the line. → the search empty AND every tick gone; the whole page back — People with its full count and no Showing line, every fold heading back; Osprey ringed. Never "Nobody matches." left on screen, never an empty People with a lit Filter.
2. Tick again, type "osp" (finds nobody, the tick hiding him). Tap the line. → the same as step 1.
3. Tick again, type "Ranger" (finds Ranger under "▾ 142", fold opened by the search). Tap the line about Osprey. → search empty, ticks gone, "▾ 142" back to folded as it stood before the search (a fold he did not press open is not left open by a search he no longer has), Osprey ringed on People.
**Rulings:** D3005, D3007, D2647, D3094. **Lessons:** 1, 3.

## S5 — A man under another squadron's fold: the fold opens AND the ticks go
**Who:** Kestrel, 149. **Set-up:** Saber ends Hunter's Plan of 149 (Line H-ended on Kestrel's bell). Hunter now stands only under "▾ 142", folded. Kestrel ticks Role "Member" (hides Hunter, an admin).
1. Tap the line "Plan of 149 ended · Saber" about Hunter. → ticks gone; "▾ 142" open; Hunter ringed inside it, brought into view (it is at the page's foot — on the phone the whole ring in sight); 142's other men all listed, not only those a tick would leave.
2. Fold "▾ 142" by hand, tick Role "Admin" (keeps Hunter), tap the line again. → the tick STAYS, "Filter · 1" lit; "▾ 142" opens under the tick, showing only the men the tick keeps, Hunter ringed among them.
3. Fold it, tick Role "Plans 149" (Hunter held it until the Plan ended — he no longer does). Tap the line. → that tick hides him now, so it goes; "▾ 142" open, Hunter ringed. (A tick is judged by what he is today, not by what the line's words say he was.)
4. Phone: step 1 again.
**Rulings:** D3005, D3007; the landing's fold rule (D2730 Q4, as built). **Lessons:** 5, 25 (each kind of list he can stand in), 28, 30.

## S6 — A man who stands in two places: the Plan holder on People and under his own squadron
**Who:** Kestrel, 149. **Set-up:** Saber gives the Plan back (Line H-given). Hunter stands on People and under "▾ 142".
1. Tick Role "Member". Hunter is gone from both places. Tap "Given Plan of 149 · Saber". → ticks gone; Hunter ringed on People and brought into view THERE; RECORD whether "▾ 142" is opened as well and whether his row there is ringed too (expected: the fold not opened for him, since he stands on People; if both rows are ringed, picture it — it goes to the host as a reading, not a pass).
2. Tick Role "Plans 149" (keeps Hunter alone on People). Tap the line. → the tick stays, "Filter · 1", People shows him ringed with its Showing line.
**Rulings:** D3005, D3007. **Lessons:** 25, 32.

## S7 — An archived man: the Archived fold and the ticks
**Who:** Kestrel, 149. **Set-up:** Line M (Merlin archived by his posting). Kestrel ticks the seat Merlin is not in. The Archived fold shut.
1. Tap the line about Merlin. → ticks gone; the Archived fold open on him; Merlin ringed and in view; People back in full.
2. Shut the Archived fold by hand; tick Merlin's own seat (keeps him). Tap again. → the tick stays; Archived opens; Merlin ringed. RECORD what the Archived fold lists under a tick.
3. Tick the hiding seat again and type "Merli" (D3093: with a search the Archived fold shows only on a match — the tick leaves none, so the page reads "Nobody matches."). Tap. → search empty, ticks gone, Archived open on him, ringed.
4. Clear nothing by hand; now type and clear a search of his own ("zz", then empty). → Archived stays open (the landing set it open with no search), Merlin still there.
**Rulings:** D3005, D3007, D3093. **Lessons:** 1, 25.

## S8 — His own row open with typing in it
**Who:** Kestrel, 149, phone first, then desktop. **Set-up:** Line O. Kestrel opens Osprey's row and types something unsaved in it (a changed sign-in name). He then ticks the seat that hides Osprey — the open row goes out of sight.
1. Tap the line about Osprey. → ticks gone; Osprey's row back in view STILL OPEN, his typing exactly as typed, its Save and Cancel as they were, ringed; no note said. On the phone: the opened row's top is in sight; RECORD whether Save and Cancel are on screen (a known older lead, U4's §15 item 3 — record, not a new fault).
2. Press Save. → it saves what he typed, once; the row closes as any Save does; the Filter stays unlit.
3. **Another man's row open:** open Falcon's row (or any 149 man), type in it, tick the seat hiding Osprey (keep Falcon in view if the seats allow, else hidden too). Tap the line about Osprey. → ticks gone, Osprey ringed, Falcon's row closed with no note and its typing dropped — RECORD that with a picture (the rule before this change: a bell tap for another man closes the open row silently; the walk shows it to the host, it is not this change's).
**Rulings:** D3005; the landing rules as built. **Lessons:** 3, 5, 28.

## S9 — The Add form open and a waiting request open while the ticks go
**Who:** Kestrel, 149. **Set-up:** Line O; one request waiting for 149 (a stranger presses "Request access" asking 149 as "Nova", NV, Pilot).
1. Open "+ Add a person", type a callsign "Walkadd" and initials; tick the seat hiding Osprey. Tap the line. → ticks gone, Osprey ringed; the Add form still open with "Walkadd" and the initials as typed; "Waiting for access" and Nova's request untouched.
2. Cancel the form. Press Give access on Nova's request so its form is open, pick nothing. Tick the hiding seat. Tap the line. → ticks gone, Osprey ringed; RECORD whether the Give access form is left open as it was (expected: left as it is).
3. With the Filter PANEL itself left open showing the hiding tick ticked, tap the bell and the line. → the panel shut (a press outside it); reopened, no box is ticked — the panel never shows a tick the button does not count.
**Rulings:** D3005, D3095, D3092. **Lessons:** 4, 12, 19.

## S10 — A line that opens nothing leaves the ticks alone; "Edit on 142 →" still clears all
**Who:** Kestrel, then Hunter.
1. Kestrel, 149: Line D (Walkdel, deleted). Tick Pilots and Role "Member" ("Filter · 2"), type "Osprey". Tap the line about Walkdel. → it opens nothing and rings nothing (D1691); RECORD whether the page moves at all; whatever it does, both ticks are still ticked and "Filter · 2" still lit — a man with no row is not "a man the ticks hide". RECORD whether the search was emptied.
2. Hunter, picked to 149, Admin → Users: tick a seat that KEEPS Ranger and one CAT that keeps him ("Filter · 2"); open "▾ 142", press Ranger's short row's "Edit on 142 →". → 142's page, every tick gone, the search empty, Ranger's row open and ringed (unchanged from before this change).
**Rulings:** D1691, D3007 ("as 'Edit on 142 →' already clears every tick"). **Lessons:** 23, 32.

## S11 — The tap arrives from somewhere else: another squadron in view, another page, another Admin card
**Who:** Hunter (142's admin, Plan of 149 — his bell carries both squadrons' admin lines).
1. Hunter on 142's Admin → Users ticks Personnel (on 142: Cotter, Ratchet, Widget only). Kestrel makes Line O (Hunter, a Plan holder of 149, is told). Hunter, still looking at 142's page with Personnel ticked, taps the 149 line about Osprey. → the app takes him to 149 (through its usual guard); on 149's page the ticks are gone (Personnel would hide Osprey), the search empty, Osprey ringed on People. Not an empty People under a lit "Filter · 1" with nobody ringed.
2. The other way: Hunter on 149's page ticks the seat that hides Kestrel; Saber gives Kestrel Plan of 142 (Line K, on Hunter's bell). Hunter taps it. → 142's page; ticks gone; Kestrel ringed on People (he holds Plan of 142 now).
3. Same as 1 but with a tick that keeps Osprey and would have hidden nobody of interest (Osprey's own seat). → the tick stays across the move to 149, "Filter · 1" lit, Osprey ringed.
4. Hunter sets a hiding tick on Admin → Users, goes to Admin's Data card (desktop) / back to Admin's list of cards (phone), taps the line from there. → Users shown (on the phone drilled straight in), ticks gone, Osprey ringed.
5. Hunter sets a hiding tick, goes to the schedule page, taps the line from there. → Admin → Users opens, Osprey ringed and in view; the Filter button, the panel's boxes and the Showing line agree with each other (all showing no tick). RECORD whether a tick survives leaving Admin at all when no bell is tapped (the walker checks that first, as the control).
**Rulings:** D3005, D3007; ticks stay across a pick (D2654 E8). **Lessons:** 10, 12, 25.

## S12 — A second tap, his own tick put back, and Undo of nothing
**Who:** Kestrel, 149. **Set-up:** Line O; a fresh sign-in, so the top bar's Undo is greyed; note its state and its hint.
1. Tick the hiding seat; tap the line. → ticks gone, ringed. Undo is still greyed exactly as before, Redo too: letting go of ticks is not a change to take back. (If Undo is live because of the set-up's post out, read its hint before and after the tap: the same words.)
2. Within the ring's six seconds, tick the hiding seat again by hand. → Osprey hides at once and STAYS hidden; the tick is his and is not cleared again by anything but a new tap; "Filter · 1" lit; no ringed row floats on the page.
3. Still within the six seconds, go to another Admin card and back (phone: back to the list and into Users); then to another page and back. → his tick is as he left it each time, and no fold has re-opened by itself. RECORD if the page comes back with the ticks cleared and Osprey ringed with no tap — that would be the landing run twice.
4. Wait past six seconds; tap the same line a second time. → the ticks go again, Osprey ringed again for a fresh six seconds.
5. Tap the line twice quickly (desktop double-click, phone two taps). → one landing's result: ticks gone, one ringed row, no flicker of "Nobody matches.".
6. After a landing that cleared the ticks, press the top bar's Undo if it is live from the set-up (it takes back the post out). → the app's usual Undo words; the page does not put the ticks back; RECORD what the bell line and Osprey's row do.
**Rulings:** D3005, D3007; Undo's own rule (D148). **Lessons:** 3, 10, 20.

## S13 — The gap, desktop: every state of the first line under the top row
**Who:** Kestrel on 149 (no request waiting at first). Measure, in the real browser at 125%, the distance from the foot of the top row (search · Filter · "+ Add a person") to the box of whatever stands first under it, and to its words; picture each, cropped to the top of the page.

| State | First thing under the top row | Expected |
|---|---|---|
| a. "zzqq" typed, no request, form shut | the page's own "Nobody matches." | 18px to its box, 22px to its words (D3004) |
| b. search emptied, one request waiting (Nova) | "Waiting for access" | 18px to its box — the SAME place as (a): the two pictures laid over each other, the first line does not move |
| c. request waiting, "zzqq" typed | "Waiting for access", the request in full, its rule, then "Nobody matches." under the rule | Waiting at 18; the line under the rule where it stood BEFORE this change (compare with U4's picture `q1-rec` / the built app on `main`): not moved |
| d. no request, "+ Add a person" open, "zzqq" typed | the Add form, then "Nobody matches." under the form's rule | the form where it was; the line under it where it stood before this change |
| e. no search, a tick that empties People (Personnel on 149) | People's heading, the Showing line, column heads, People's own "Nobody matches." | all unchanged from before this change |
| f. that tick on, "zzqq" typed (D3094) | the page's own "Nobody matches.", "Filter · 1" lit | 18 / 22, as (a) |
| g. (f), then the Filter panel OPENED and left open | the same line, with the panel showing | the line does not jump: still 18 / 22 with the panel open, and after it is shut |
| h. (a), then "+ Add a person" opened and Cancelled | the line again | back at 18 / 22, not 12 |
| i. (c), then the request Refused while "zzqq" is still typed | the line moves up to stand first | 18 / 22 |
| j. Saber on 142 and Mako on 150, "zzqq" | the line | 18 / 22 on every squadron's page, a master admin's too |

Also in each state: the top row's own three controls do not move or change size between states (lesson 27), and the line's left edge lines up with "Waiting for access"'s left edge in (b).
**Rulings:** D3004, D3006, D3092, D3094, D3095. **Lessons:** 1 (this table), 8, 17, 22, 27, 31.

## S14 — The gap, phone 402 (WebKit, touch), and the drawing
**Who:** Kestrel, then Saber.
1. States a, b, c, d, f, g, h, i of S13 on the phone. → (a), (f), (h), (i): the line's box 18px under the foot of the top row's LAST control ("+ Add a person", which stands under the search and Filter on a phone), its words about 23px under — NOT 29; (b): "Waiting for access" at the same place; (c), (d): unchanged from before this change.
2. With the phone's keyboard up (the search box tapped and "zzqq" typed by touch): the line is in sight above the keyboard, at the same gap; with the keyboard put away, unchanged. Name on the sheet what only his iPhone shows (its own letters and keyboard) as a look for him (lessons 6, 21).
3. Turn nothing; make the phone narrower and wider by one size (390 and 430 wide). → the top row may wrap differently; the gap under its last control stays 18 to the box at each.
4. The drawing check for this build run at both sizes after the walk's last fix, and the built line laid beside s2-07 at desktop: a difference over about 2px is red unless it is the phone's ruled 23-not-29 (D3006), which the sheet names as the one ruled departure.
5. From state (f) on the phone, tap a bell line about a man the tick hides (Line O). → "Nobody matches." gone, the whole page back, ticks and search gone, Osprey ringed and in view: the two changes together in one press, pictured at the lift and settled.
**Rulings:** D3004, D3006, D3005, D3007, D1494, D1495. **Lessons:** 6, 8, 21, 23b, 24, 30.

---

## What the walk should treat as most likely to go wrong (in this order)
1. **S11** — the tap that also changes the squadron in view: the ticks are judged against a page, and the page changes in the same press.
2. **S12 step 3** — the landing run a second time by a page drawn again, taking away a tick he has just put back.
3. **S13 g, h, i** — the gap holds only while the line stands straight under the top row; anything the page puts between them (an open panel, a form closing, a request going) could drop it back to 12.
4. **S5 step 3 and S6** — a tick judged by what the man is today, and a man standing in two places.
5. **S10 step 1** — a line with no man must not drop ticks.

## Not walked by design
- A scheduler who is not an admin (D785). A member has no Admin page and no admin lines.
- A problem only in data already stored (D56); any road needing the browser's developer tools (D2955).
- U5 and U6's unbuilt blocks and jump buttons (the reason for D3006's 23px).
