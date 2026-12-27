Model check: I run on Opus 5.5 (claude-opus-5-5). I read both lists, both briefs and decisions 1–14 at the U3 brief's head, and checked three facts in the repo: the test world's sign-in names, the drawing files, and the full rows of D2998, D2626, D2825 and D2955. I changed no file.

# U3 walk — one combined list (Astra = A, Fable = F)

## Rules for both walkers
- **Who's who** (callsigns as the app shows them): Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View of 149 and 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin; holds Plan of 149 only after U12 gives it).
- **Sign-in names** (from the test world's sign-in list; passwords are in the same list): Saber `ad`, Hunter `ad2`, Ranger `us`, Kestrel `ad9`, Osprey `us9`, Mako `mako`.
  - Mako's sign-in name is his callsign. A "sign-in does not find him" check can never use him, so F's S11 step "a fragment of Mako's sign-in finds nothing" is dropped.
- "149's page" means pick 149 in the top bar, then Admin → Users.
- **Not allowed:** browser developer tools (D2955), changing stored data by hand, or changing the PC's clock. Every set-up goes through the app's own controls (lesson 25). People take turns in one tab, signing out and in.
- **Not in scope:**
  - Step KR (D2825) is not in this build. Anything KR would change is **RECORD**: write down exactly what the screen shows. It is not pass or fail.
  - U4, U5 and U6 are not built: no "From other squadrons" block, no hiding of headings with no match, no "Nobody matches.", no jumps.
  - Faults in data already stored are not findings (D56).
  - No walk sets up a scheduler who is not an admin (D785).
- A decision marked "(reading)" is the orchestrator's reading, not a ruling of the owner's. It is checked as built and shown to him.
- **Pictures:**
  - Phone (P), every tap: one picture within about 100 ms of lifting the finger, the pointer left where it pressed, then the settled picture. Picture whatever opened before scrolling to its controls (lessons 28 and 30).
  - Desktop (D): a settled picture after each press marked ●.
  - Crop every picture to the area that matters.
  - On every picture, check that boxes side by side are one height and one line (lesson 23b).
- **Drawings** are in `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/`. Use the drawing's look, never its example numbers (it shows "38").
- **Walker D:** desktop 1536 wide, browser started at 125% Windows scaling. **Walker P:** phone 402 wide, touch.

## Run order
- **Walker D:** PU-D → U01 U03 U04 U05 U06 U08 U09 U10 U11 U12 U02 U13 U14 U15 U16 U17 U18 U19 U20 U21 U22 U23 U24 U27 U28 U29 U30 U31 U34 U35 → only if the host has a route: U26 U32 U33 → last, in a fresh copy of the world: U06z. U25 is test only.
- **Walker P:** PU-P → U01 U07 U09 U10 U11 U12 U02 U13 U14 U15 U16 U17 U19 U20 U21 U22 U23 U24 U27 U28 U30 U31 U36.
- **Shared scenarios** (in both runs): U01 U02 U09–U17 U19–U24 U27 U28 U30 U31.
- **Desktop only:** U03 U04 U05 U06 U08 U18 U29 U34 U35.
- **Phone only:** U07 U36.

---

## PU-D / PU-P — the plain-user round, first in each run
Signed in: Kestrel (149's own admin), then Hunter (142's admin).

Kestrel, on 149's page:
1. Scroll to the page's foot.
2. Open "▸ 142", then close it.
3. Open "▸ 150", then close it.
4. Open the Filter. Close it with the Filter button. Open it again and close it with a press outside it.
5. Type a callsign in the search ("Ranger"), then clear it with the search's ✕.
6. Open Mako's short row under 150. Pick View, press Cancel. Pick View, press Save.
7. Open and close "▸ Archived".
8. Open "+ Add a person", then press Cancel.

Then as Hunter (142's admin), on 149's page:
9. Open Ranger's short row and press "Edit on 142 →".
10. On 142's page, close his whole row with Cancel.

EXPECTED:
- Every control that opens also closes.
- Nothing opens out of sight unless something on screen says where it is.
- The page is never wider than the window, and the top bar never shows the page through it while scrolling.
- The detail of each step is checked in the scenarios below.

Pictures: every open and close (on the phone, after each tap and settled).

Rulings: D1557, D2652, D2654 E8. Lessons 1 and 3. [A30, F]

---

## A. The foot of the page, the order and the headings

**U01 — the headings: open, close, count** (D and P) [A01, F S01, F S03]

Signed in, one after another: Kestrel (149's own admin), Hunter (142's admin), Saber (master admin). Set-up: 149's page, search empty, no Filter ticks.

1. Scroll to the foot.
   - Top to bottom: the search / Filter / "+ Add a person" row, "Waiting for access" (only if anyone is waiting), "People · n", "▸ Archived", then two closed pill headings in the Archived fold's look.
   - First "▸ 142 · N people", then "▸ 150 · N people". One man reads "· 1 person".
   - No "From other squadrons" block. All three people see the same headings in the same order.
2. ● Press "▸ 142".
   - The arrow turns to "▾" and the count does not change.
   - Its men are listed A to Z, each as a short row: callsign, seat, CAT, role in words, and "also views / plans 149" where he holds it. RECORD the exact role words for Hunter and for Saber.
   - None of these on a row: a grey squadron number, a sign-in name or mail, status dots, a posting tag.
   - Hunter is listed both here and on People (decision 1).
   - Count the rows: their number equals N.
3. ● Press "▸ 150".
   - It opens too, and 142 stays open.
4. ● Press each heading again.
   - Its rows go; the heading and its count stay.
5. Measure before and after each press.
   - The pressed heading does not move. The heading below moves down only by the opened list.
   - Phone: RECORD the heading's height. It is not pass or fail, because the 44px clause is left for U8.

Drawings: `s2-21-d/p-master-foot-crop`, `j6-d-A-fold-crop`, `j6-p-fold-crop`, `u6-d/p-folded-crop`.

Rulings: D2629, D2652 N4 and N13c, D2635, D2625, R1, R2, decision 1. Lessons 1, 3, 8, 9 (measure the columns of a Pilot row and a WSO row, and each CAT), 17, 27.

**U02 — his home squadron comes first** (D and P) [A02, F S02]

Signed in: Mako (150's own admin, holding Plan of 149 from U12). Set-up: 149's page.

1. Scroll to the foot.
   - "▸ 150" stands before "▸ 142", even though the numbers run the other way.
2. Open 150, then 142.
   - Each holds its own men, with no grey number.
3. Close both and open them again.
   - Same order, same counts.

Then Saber (master admin):
4. On 150's page: "▸ 142", then "▸ 149".
5. On 142's page: "▸ 149", then "▸ 150", with 142's own men as the page itself.

Rulings: D2730 Q1, D2652 N3h and N4, V15, D2631. Lessons 1, 3, 28, 30.

**U03 — a master admin: no Squadron ticks, whole rows on the page's own squadron only** (D) [A03, F S07]

Signed in: Saber (master admin). Set-up: 142's page.

1. ● Open the Filter.
   - Seat, CAT and Role only. "Plans 149" is still among the Role ticks.
   - None of these: "All squadrons", Squadron ticks, "Showing both squadrons, grouped".
2. Close the Filter with a press outside it.
   - It closes.
3. Pick 149.
   - 149's men have whole rows.
   - The folds are 142, then 150.
4. Pick 150.
   - Whole rows for 150's men.
   - The folds are 142, then 149.
5. Open a fold and one of its men.
   - Still a short row, even for a master admin.
6. Repeat step 1 as Kestrel.
   - The same Filter groups.

Drawings: `s2-21-d-master-top-crop`, `s2-21-p-master-top-crop`.

Rulings: D2654 E8, R3, R7, D2400, D2730 Q1, and the rule that a popup closes on a press outside it. Lessons 1, 8, 12.

## B. The Filter

**U04 — the ticks inside an open fold; the counts stay** (D) [A04, F S08]

Signed in: Kestrel (149's own admin). Set-up: "▾ 142" open, with Pilot and WSO rows in it. Write down "People · n" and "Showing x of y".

1. ● Press Filter.
   - The panel opens beside the search.
2. ● Tick Pilots.
   - WSO rows go, both from People and from inside the 142 fold.
   - The fold's heading keeps its whole count, and "People · n" does not change.
   - "Showing x of y" counts 149's own list only.
   - The Filter button is pale blue, "Filter · 1".
3. Tick WSOs too.
   - Both seats show.
4. Add a CAT tick.
   - Only those seats with that CAT show.
5. Close the Filter with its button, open it again, then press outside it.
   - It closes both ways, and the ticks stay.
6. Press Clear (or untick everything).
   - All rows are back, A to Z, and the fold is still open.
7. Check throughout.
   - The Filter button and the search box never moved.
   - The fold's rows never add to "People" or to "Showing n of m".

Rulings: D2335, D2306, D2307, D2401, V14, R3, D2652 N13. Lessons 1, 3, 4, 17, 27, 28.

**U05 — a CAT only another squadron has** (D) [A05, F S09]

Set-up through 142's Quals page, as Saber: give one 142 man a CAT nobody in 149 holds, and RECORD which CAT. Then Kestrel (149's own admin), folds closed.

1. Open the Filter.
   - That CAT is offered, though 142 has never been opened.
2. Tick it.
   - People shows none of 149's men. RECORD the empty-list words.
   - RECORD whether "▸ 142" stays closed (decision 14 says nothing on this, and R4 opens a fold only for a search).
3. Close the Filter and open 142.
   - Only that man shows.
4. Clear the tick.
   - The whole fold is back, and the heading's count never changed.

Ruling: decision 14. Lessons 1, 23, 25, 32.

## C. The search

**U06 — another squadron's man is found by his callsign only** (D) [A06, A07, F S11]

Signed in: Kestrel (149's own admin), on 149's page. Use the seeded sign-in names. Type each, one at a time, and clear in between:

1. "Rang"
   - "▾ 142" opens on Ranger's short row. The heading keeps its whole count.
2. "us" (Ranger's sign-in)
   - Finds Osprey (149's member, by his sign-in `us9`) and never Ranger.
3. "us9", then "osp"
   - Osprey is found on People both times.
4. "ad2" (Hunter's sign-in)
   - Hunter is found neither on People nor under 142.
5. "Hunt"
   - Hunter is found on People and under "▾ 142".
6. "ad" (Saber's sign-in)
   - Kestrel himself may match, by his own sign-in `ad9`.
   - Saber is never found under 142.
7. Clear.
   - Every heading is back as it was. Hunter is counted once in 142's count.

Rulings: D2730 Q9, R4, security item 2, decision 1. Lessons 1, 23, 32.

**U06z — a new sign-in name** (D, run last in a fresh copy of the world)

Set-up: Saber, on 142's page, gives Ranger the sign-in `zebra.quagga` through his whole row. From then on Ranger signs in under that name. Then Kestrel, on 149's page:

1. Type "zebra.quagga", then "zebra".
   - Neither opens a fold, and neither shows Ranger.
2. Type "Ranger".
   - He is found.
3. Press Ctrl+F (the browser's Find), not developer tools, and search "zebra" with every fold open.
   - 0 hits.

Correction to A06: in its set-up Kestrel could not change a 142 man's sign-in, so Saber does it here.

**U07 — on the phone, can he see the match?** (P) [F S10, A06]

Signed in: Kestrel (149's own admin), on 149's page.

1. Type "Ran".
   - "▾ 142" opens on Ranger alone, with its whole count. "▸ 150" stays closed.
   - No flat list of finds, and no grey number.
   - RECORD whether Ranger is on screen without scrolling, or below with nothing to say a match is there.

Drawing: `s2-06-p-search-crop` (only the heading's half; hiding the other headings is U4's).

Rulings: R4, V13, D2647. Lessons 3, 28.

**U08 — clearing the search puts back the folds he set** (D) [A08, F S12]

Signed in: Kestrel (149's own admin). Set-up: open "▾ 150" by hand; 142 closed.

1. ● Type "Ranger".
   - 142 opens on him.
   - RECORD whether 150 stays open with all its rows, or opens empty (U3 hides nothing).
2. ● Clear with the search's ✕.
   - 150 is still open, and 142 is closed again.
   - RECORD whether the search box keeps the keyboard.
3. Repeat, this time clearing by deleting the letters.
   - The same result.
4. Repeat with the starting folds reversed.
   - Each fold goes back to how he had it.

Ruling: R4 ("Cleared, each heading is again as he left it"). Lessons 1, 3, 10, 17.

**U09 — pressing a heading the search opened** (D and P) [A09, F S13]

Signed in: Kestrel (149's own admin). Folds closed.

1. Type "Ran".
   - 142 opens.
2. Press "▾ 142".
   - It closes and stays closed while the search still reads "Ran".
3. Type "g".
   - It opens again on Ranger.
4. Clear.
   - Closed (he never opened it by hand).

Ruling: R4, last bullet. Lessons 1, 3, 16, 17, 27, 30.

**U10 — clearing the search keeps an open row and his pick** (D as Kestrel, P as Hunter) [A10, F S14]

Set-up: 149's page, 142 closed. Ranger holds View of 149.

1. Type "Ran" and open Ranger's short row.
   - Only the 149 line shows.
2. Pick None. Do not save.
3. Clear with ✕.
   - The search is empty.
   - 142 stays drawn open, and his row stays open with None picked.
   - No note, and nothing is saved or dropped (decision 3, reading).
4. Type "Osp".
   - RECORD whether his row and the 142 fold still stand.
5. Press Cancel and open his row again.
   - View is still saved.
   - RECORD the fold's state after Cancel.

Rulings: decision 3 (which sets aside the brief's older open point 3), R5, D2655 D5. Lessons 1, 3, 4, 23, 30, 32.

## D. The short row: everyday tasks

**U11 — change a member's View: Cancel, Save, then check what he can reach** (D and P) [A14]

Set-up: Ranger holds View of 149 and of 150.

As Kestrel (149's own admin):
1. Find Ranger by his callsign and open his row. Pick None, press Cancel, open the row again.
   - View of 149 is still saved.
2. Pick None and press Save.
   - The 149 line reads None, and the short summary agrees.
3. Reload and open the row again.
   - Still None.

As Ranger:
4. Open the squadron picker.
   - 149 is not offered; 150 still is.

As Kestrel:
5. Give View of 149 back and Save.

As Ranger:
6. Pick 149.
   - View-only Sched is there, with no Admin page.

Rulings: D2655, D2381, D2625. Lessons 1, 3, 12, 23, 25, 32.

**U12 — give View, then Plan, to another squadron's admin; then end it** (D and P; this is also the set-up U02 needs) [A15, F S15, F S16]

Set-up: Mako holds nothing of 149.

As Kestrel (149's own admin):
1. ● Open "▾ 150", then Mako's row.
   - The row opens in place with one line, "149  None · View · Plan", and Save · Cancel.
   - None of these: a sign-in, a role box, Suspend, Archive, Delete, "Edit on 150 →".
2. Pick View and press Save.
   - The row closes. RECORD its summary words (for example "also views 149").
   - The fold stays open, and the count does not change.
3. Open the row again and pick Plan.
   - Plan can be picked, because he is an admin. Its explanation speaks of full access to 149.
4. Press Cancel and open the row again.
   - View is still saved.
5. Pick the saved value again and press Save.
   - Nothing odd happens (lesson 16).
6. Pick Plan and press Save.
   - His summary says he also plans 149.
   - He now stands on People and under "▾ 150", and 150's count still equals its rows.

As Mako:
7. Pick 149.
   - Admin → Users is reachable.

As Kestrel (only after U02 and U14 have used Mako's Plan):
8. Change Mako's Plan to View and press Save.
   - He leaves People and stays under 150, reading View.

As Mako:
9. Pick 149.
   - Only View-only Sched and Help.

Drawings: `s2-16-d-admin-opened-crop`, `s2-16-p-admin-opened-crop`.

Rulings: D2625, D2626, D2211, D2381, D2652, decision 1, R7 ("never Kestrel"). Lessons 1, 3, 16, 23, 23b, 25, 28, 30, 32.

**U13 — a Plan holder may give View, never Plan; and the sign-in box he may not change** (D and P) [A16, F S16]

Signed in: Hunter (142's admin, Plan of 149). Set-up: 149's page; Mako holds no 149 right (or set him back to None first).

1. Open "▾ 150", then Mako's row.
   - Only the 149 line.
   - Plan cannot be picked, and its reason is shown. RECORD the words.
2. Press Plan.
   - It is not picked.
3. Pick View, Save, open the row again.
   - View is saved.
4. On Ranger's row (a member), check Plan.
   - Greyed, with "Plan is for admins only."
5. ● Open Kestrel's whole row (149's own admin).
   - The sign-in box is greyed, with "Only 149's own admins or a master admin can change a 149 admin's sign-in." (D2998; the full row checked.)
6. Press Cancel.
   - No account changes.

Rulings: D2626, D2998, D2303. Lessons 1, 3, 23, 30.

**U14 — one Plan holder in two places, one open row** (D and P) [A13, F S17]

Signed in: Kestrel (149's own admin). Hunter is on People and under "▾ 142". Open 142.

1. Open Hunter on People and pick View (or None). Do not save.
2. Open Hunter's row inside the 142 fold.
   - His People row closes and the unsaved pick is dropped, with no note.
   - The fold row reads the saved Plan, and only one row is open on the page.
3. Pick None in the fold, then open his People row.
   - The fold row closes, and the People row reads Plan.
4. Press Cancel.
   - Neither place shows an unsaved pick, and both summaries agree.
5. Pick View in the fold row and press Save.
   - Both of his rows then read the same words.
6. Give Plan back afterwards, or use a fresh world.

Rulings: decision 1, D2730 Q6, D2821. Lessons 1, 3, 4, 23, 32.

**U15 — a row open, another man's row pressed, across folds** (D and P) [A12, F S18]

Signed in: Kestrel (149's own admin). 142 and 150 open.

1. Open Ranger's row and pick None.
2. Press Mako's row.
   - Ranger's row closes and Mako's opens. The pick is dropped, with no note and no refusal.
3. Press Osprey's row on People.
   - Osprey's is a whole row (sign-in, Role, Archive).
4. Open Ranger again.
   - View is saved.

Ruling: D2821. Lessons 1, 3, 4, 30.

**U16 — a man with no sign-in, in a fold** (D and P) [A19, F S19]

Set-up as Saber: on 142's page, "+ Add a person" with no sign-in, callsign "Bandit". RECORD it if the form will not allow this.

As Kestrel (149's own admin), on 149's page:
1. Open "▾ 142", then Bandit.
   - A short row, and when opened, "No sign-in. Ask 142's admin to give him one first." (RECORD the exact words).
   - Cancel only: no access to give, no "Edit on".

As Hunter (142's admin), on 149's page, the same row:
2. Open it.
   - The same sentence, with "Edit on 142 →" beside Cancel. Decision 5 is a reading; show it to him, since the sentence reads oddly to 142's own admin.
3. Press the link.
   - 142's page opens on Bandit's whole row, ringed, with the usual way to give a sign-in.
4. Press Cancel.
   - Still no sign-in.

Drawing: `s2-17-d/p-nosignin-crop`.

Rulings: D2320, D2655 D5, decision 5. Lessons 1, 3, 23, 25, 28, 30, 32.

## E. Folding over an open row; a pick with a row open

**U17 — folding the heading over a changed row works as Cancel** (D and P) [A11, A12 last bullet, F S20]

Signed in: Hunter (142's admin, Plan of 149), on 149's page. Open "▾ 142" and Ranger's row; pick None and do not save.

1. Press "▸ 150" (a different heading).
   - 150 opens or closes. Ranger's row stays open, still changed and not saved.
2. Press "▾ 142".
   - The fold and the row close, as Cancel does. Nothing is saved, and no note shows anywhere.
3. Open 142 and Ranger again.
   - View, as saved.
4. Pick another squadron in the top bar.
   - It goes straight through, with no refusal.
5. Repeat step 2 with the row unchanged.
   - It closes normally.

Rulings: D2654 E9h, R5, V12. Lessons 1, 3, 17, 30.

**U18 — other controls with a fold's row open and changed** (D) [F S21]

Signed in: Kestrel (149's own admin). Ranger's row open and changed in "▾ 142".

1. Open and close "▸ Archived", then open and close Filter.
   - Ranger's row is untouched.
2. Press "+ Add a person".
   - The form opens and the row's pick is dropped, with no note. RECORD (D2821).

Ruling: D2821. Lesson 4.

**U19 — an ordinary squadron pick keeps the search and the Filter** (D and P; on the phone through the ☰ menu) [A21, F S22]

Signed in: Saber (master admin). Set-up: on 149's page, one Seat tick, one CAT tick, a search shared by men of two squadrons; open a matching row and change nothing.

1. Pick 150.
   - The same search and ticks stay and apply to 150's page.
   - The old open row never becomes an editor of the wrong man or the wrong squadron.
   - 150's number at the top left flashes twice.
2. Clear the search and ticks.
   - 150's whole rows, with 142 and 149 folded.

19b. Signed in: Hunter (142's admin). On 149's page, open Ranger's row, pick None and do not save, then pick 150.
   - **RECORD (changes at KR):** the "Blocked:" refusal note under the squadron button (on the phone, the foot of the ☰ menu), with the row and the pick kept.
   - Without the unsaved pick: 150 is entered. RECORD what Admin shows Hunter there (U27 expects no Admin page).
   - Back on 149: RECORD the folds.

Rulings: decision 12 (the ordinary pick keeps the ticks and search), K4 as built, D2825, D2620. Lessons 1, 3, 23, 30, 32.

## F. "Edit on 142 →"

**U20 — who sees the link, and his own row** (D and P) [F S23, A20]

On 149's page, open Ranger's row as each of these:

1. Hunter (142's admin) and Saber (master admin).
   - Blue "Edit on 142 →", right of Save · Cancel.
   - On the phone: on the same line, or on its own line underneath only if it does not fit. Never clipped, and the page is never wider than the screen.
2. Kestrel (149's own admin), and Mako (150's own admin, Plan of 149).
   - No link.
3. Hunter on Mako's row under 150 (Hunter has View of 150 only).
   - No link.
4. Saber on the same row.
   - "Edit on 150 →".
5. Hunter, on the opened row.
   - Still a short row: his home authority adds the link, not the whole editor.
6. Hunter presses his own row, in both places; Saber presses his own row.
   - It does not open, and there is no link. RECORD what the tap does.

Drawings: `u6-d-edit-crop`, `u6-p-edit-crop`, `s2-16-d-admin-opened-crop`.

Rulings: R7, D2652 N5, D2625. Lessons 1 (a table of each role against each row), 8, 23b.

**U21 — pressing the link: the landing** (D and P) [A17, F S24]

Signed in: Hunter (142's admin, Plan of 149). On 149's page, open Ranger's row under 142 and change nothing.

1. ● Press "Edit on 142 →".
   - The top bar shows 142, its number flashing twice. Admin → Users of 142.
   - Ranger's **whole** row is open (sign-in, Role, his squadron lines, Archive) and wears the blue landing ring, 8px outside the row and clear of his name.
   - No short row is left over, and no note.
   - Phone, at rest and before any scroll: his row is on screen, not under the top bar or the pinned search row.
2. Change his View of 150 and press Cancel; open the row again.
   - The original right.
3. Change it again, press Save, reload, open the row again.
   - The new right. His 149 right is unchanged.
4. Go back to 149.
   - RECORD whether its Filter and search were kept or cleared.

Drawing: `e8j2-d-after-crop`. It is drawn without the ring; the ring is decision 6, a reading to show him.

Rulings: D2652 N5, R7, decisions 6 and 12, D2620, D1694. Lessons 1, 3, 5, 8, 10, 12, 22, 23, 28, 30.

**U22 — the link clears a Filter that could hide where it lands; pressed from every place** (D and P) [A18, F S24, F S25]

Signed in: Saber (master admin). Set-up: on 149's page, tick "Plans 149", tick Hunter's CAT, and search "Hunter".

1. Open Hunter's row on People and press "Edit on 142 →".
   - 142's page, Hunter's whole row ringed.
   - The search is empty, the Filter has no ticks and is not lit, and "People · n" shows everyone.
2. Press Cancel.
   - People is not left narrowed.
3. Then, desktop only:
   - On 150's page, Hunter's row under 142 → "Edit on 142 →".
   - On 142's page, Osprey under 149 → "Edit on 149 →".
   - On 142's page, Mako under 150 → "Edit on 150 →".
   - Each lands on the man's own page with his whole row ringed, the Filter and search clear, and one open row.
4. Press Undo in the top bar.
   - RECORD what it says. It reaches only the squadron in view (D2593).

Rulings: decision 12, D2652 N5, R7, D2593. Lessons 1, 3, 5, 12, 23, 25, 28, 30, 32.

**U23 — the link with an unsaved pick on the row: RECORD only (changes at KR)** (D and P) [A22, F S26c]

Signed in: Hunter (142's admin). On 149's page, open Ranger's row and pick None (View is saved).

1. Press "Edit on 142 →".
   - **RECORD, the build without KR:** the pick's refusal note (its exact words and where it stands, expected under the squadron button), 149 still picked, the row still holding None, no ring.
2. Press Cancel and open the row again.
   - View is saved.

The KR branch (silent, landing ringed) is not walked. Rulings: decision 7, R7, D2825. Lessons 1, 3, 23, 30, 32.

**U24 — the link while the Tracker holds an unsaved chart change** (D and P) [A23, F S26b]

Signed in: Hunter (142's admin). Set-up: make an unsaved chart-layout change on 149's Tracker, then go to Users and open Ranger's row without changing it.

1. Press "Edit on 142 →".
   - The Tracker's question shows before anything is picked.
2. Press Cancel.
   - Still on 149. The short row is as before, nothing is dropped, and nothing is ringed.
3. Press the link again and choose the question's discard choice.
   - 142's page opens on his whole row, ringed.
4. In a fresh set-up, choose the question's Save choice.
   - It lands only after the save.

Rulings: decision 13, R7, the Tracker exception that still stands under D2825 (D2596). Lessons 1, 3, 5, 12, 19, 28, 30.

**U25 — the link while a failed save is waiting** — TEST ONLY [A24, F S26d]

Making a save fail needs developer tools (D2955), so this is left to the built tests: the "Not saved" refusal with its Retry note (D2594). See the open questions, item 3.

**U26 — the man's home squadron checked again at the press** — only if the host proves a route [F S26a, decision 13]

Two tabs of the same browser share one store; two browsers or profiles share nothing.

1. In tab 1, Hunter has Ranger's row open on 149's page.
2. In tab 2, Saber makes Hunter a member of 142. In a second run, Saber archives Ranger instead.
3. In tab 1, Hunter presses the link with nothing redrawn.
   - Nothing is picked; still 149.
   - If the row's own facts changed: it closes with "Ranger's row changed while it was open, so nothing was saved. Open it again."
   - Otherwise RECORD exactly what shows, and whether it is clear to him that nothing happened (lesson 3).

"Lowered during a save wait" is test only.

## G. What one squadron sees of another's men, the bell, and time

**U27 — the security sweep** (D and P) [A20, F S27]

Signed in: Kestrel (149's own admin). On 149's page: every fold open, then the search used, then Archived open.

1. Look at every man of 142 and 150.
   - Only his callsign, seat, CAT, role in words and his 149 access.
   - None of these for him: sign-in name or mail, dots, posting tag, held note, Role box, Suspend, Archive, Delete, Restore, "Edit on".
2. Desktop: press Ctrl+F (the browser's Find) for "ad2" and for the sign-in mail of any 142 man.
   - 0 hits.
3. Check Kestrel's squadron picker.
   - He is not offered 142 or 150.
4. Sign in as Ranger (142's member), at home and with 149 and 150 picked; then as Osprey (149's member).
   - Neither is offered an Admin page.
5. Sign in as Hunter, with only View of 150, and pick 150.
   - No Admin page.
6. Sign in as Mako before he has Plan of 149 (run this first, or after U12's step 8).
   - 149's Admin → Users cannot be reached.

Rulings: D2625, D2622, D2635, D2652, D2655, D2381, D322, R6, finding B, decision 2, security items 1–3, D1411, D785. Lessons 1, 3, 23, 30.

**U28 — archived men belong only to their own squadron's page** (D and P) [A25, F S04, F S27 tail]

Set-up through each man's whole row:
- Kestrel archives Osprey (149's member).
- Saber archives one 142 man who is not one of the six.

As Saber, on 142's page:
1. Open Archived.
   - The 142 man is there; Osprey is not.
2. Open "▾ 149", then search Osprey's callsign and then his sign-in `us9`.
   - No row, no Restore, no Delete, no callsign box.
3. Pick 149 and open Archived.
   - Osprey is there.
4. Open his row.
   - Callsign, Post in date, Restore, Delete.
5. Close the row and the fold.
   - Nobody is restored or deleted.

As Kestrel, on 149's page:
6. Open 142.
   - The archived 142 man is not listed, and the count is one lower than in U01 (RECORD both numbers).
7. Search his callsign.
   - Nothing, and no Restore.

Rulings: R6, D2654 E8, finding B, D322. Lessons 1, 3, 12, 23, 25, 30.

**U29 — the counts leave out men who do not belong** (D) [A26, F S04, F S05]

Signed in: Saber (master admin). Set-up through the app, all in 142:
- one live man with a sign-in;
- one live man with no sign-in (Bandit, from U16);
- one archived (U28);
- one deleted;
- one man waiting for access, if the sign-in page's request can make one. Otherwise RECORD that it could not.

On 149's page:
1. Open 142.
   - Only the live men show. The archived, the deleted, the waiting man and any placeholder do not.
   - The rows equal the heading's count.
2. Search, then tick a Filter box.
   - Fewer rows, the same count.
3. Clear.
   - The full list.
4. Only if the app's controls can make a squadron with nobody live: check every page.
   - No heading for it. Decision 4 is a reading; show it to him. Otherwise mark it NOT WALKED.

Rulings: R1, decision 4. Lessons 1, 23, 25, 32.

**U30 — a Plan line on the bell lands in the man's fold** (D and P) [A27, F S28]

Set-up: Kestrel gives Mako Plan of 149, then ends it (U12). Then Saber (master admin), with 149's lines switched on in his bell, standing on another page.

1. ● Tap "Plan of 149 given" for Mako.
   - 149 is entered (its number flashes) and Admin → Users opens.
   - "▾ 150" is opened and Mako is in sight, ringed. On the phone, at rest, clear of the top bar and the pinned row.
   - The other heading is as it was. The bell list closes and the line reads as read.
2. Tap "Plan of 149 ended".
   - The same fold and the same man, though he is no longer on People.
3. Tap the same line again: first with the fold already open, then with the fold closed by hand.
   - The fold opens and the ring shows again.
4. Open his ringed row.
   - It reads his rights as saved now, not as the bell line describes them.

Rulings: D2730 Q4, R8. Lessons 1, 3, 5, 10, 12, 22, 23, 28, 30.

**U31 — "made a master admin" lands; archived and deleted men open nothing** (D and P) [A28, F S28, decision 11]

Fresh variants, made through the app as Saber. Before any archive or delete, give 150 a second admin of its own.
- (a) Make Mako, holding Plan of 149, a master admin.
- (b) Archive him.
- (c) Delete him.
- (d) F's variant: Hunter made a member of 142.

As Kestrel (or Saber), tap each resulting line.
1. (a) and (d):
   - His home fold opens with his live row ringed.
   - RECORD which squadron is entered, and the line's words.
   - The row's words show the new role, and 149's admin can change none of his account.
2. (b) and (c):
   - No row opens, and no archived editor.
   - Neither 149's Archived nor its search shows him.

Rulings: decision 11, R6, D2205. Lessons 1, 3, 12, 22, 23, 30.

**U32 — a man moved by someone else under his open row** — only with the two-tab route of U26 [F S29a]

1. In tab 1, Kestrel has Hunter's row open on 149's People, View picked and not saved.
2. In tab 2, Saber ends Hunter's Plan of 149.
3. Look at tab 1.
   - Hunter leaves People and "▾ 142" is drawn open over his still-open row, still picked; or the row closes with the "row changed" note. RECORD which.
   - He is never left with a row open out of sight.
4. Press Save.
   - RECORD the result. Security item 5 names this as built.

Rulings: brief §6, decision 3, R5. Lessons 29, 32.

**U33 — midnight with the fold open** — only if the host gives a route through the app's own controls [A29, F S29b]

Never change the PC's clock. Set-up: a posting dated to run at the coming midnight (Ranger overseas), and 149's page open with 142 unfolded.

1. Let midnight pass, then click into the page without reloading.
   - His row leaves the fold and the count falls by one, the rows and the count agreeing.
   - No archived row of another squadron appears.
2. Search his callsign.
   - No live find.
3. On 142's page, open Archived.
   - He is there.

A's repeat with the Tracker question open across midnight: RECORD only. Otherwise test only.

Rulings: R1 ("that day"), R6, decision 13, D2730 Q13. Lesson 29.

**U34 — the folds he set are kept** (D) [F S06, A30 bullet 5]

Signed in: Hunter (142's admin). On 149's page, open 150 by hand and leave 142 closed.

1. Go to Admin → Squadrons and back to Users.
2. Pick 142, then 149 again.
3. Reload.
4. Leave Users, change squadron, wait more than 2 seconds, come back through Admin. Then come back through a bell landing.

EXPECTED:
- RECORD the folds' state after each step.
- The other-squadron folds must behave as the Archived fold does on the same trip; a difference between the two is a finding.
- Each time, the page is drawn at once, without a scroll to wake it.

Ruling: R1 ("as the Archived fold's"). Lessons 10, 32.

**U35 — keyboard and fit on the desktop** (D) [A30, F S30]

Signed in: Saber (master admin). On 149's page, with a long list, Pilot / WSO / Personnel rows, a callsign of the longest length, Bandit and a Plan holder.

1. Tab to each fold, press Enter, then Space.
   - It opens and closes, and the focus ring stays visible.
2. Reach "Edit on 142 →" by the keyboard and press it.
   - The landing is the same as U21's.
3. Escape closes what opened last, and the keyboard goes back to the button that opened it.
4. Open "+ Add a person", then press Cancel.
   - One add button only. Boxes side by side are one height.
5. Check at 125% scaling, at Ctrl+scroll zoomed out, and in a window 2560 wide.
   - The headings stay on one line and the pills are not stretched oddly.
   - The link does not overlap Save · Cancel.
   - Nothing leaks under the top bar on the way to the foot and back, and the page never scrolls sideways.
6. Measure the headings, arrows, counts, rows and buttons against the drawings, and look at the whole picture, not only the ring.

Rulings: D1494, design §2–§6, the rule that nothing pinned leaks, R7's wrap rule. Lessons 6, 8, 11, 15, 21, 24, 31.

**U36 — fit and pictures on the phone** (P) [A30, F S30]

Signed in: Saber (master admin), with the same data as U35.

1. Open and close each fold, the Filter and a short row; clear the search; press the link.
   - A picture right after each tap and one settled, before any scroll.
   - Nothing opens below the screen without a sign of where it is.
2. Look at the longest count, or RECORD the longest shown.
3. Scroll slowly, then flick hard to the foot and back.
   - No sideways scroll, no clipped controls, no top bar leaking, no last row lost.
4. A pill under 44px is not a failure (the drawing wins; U8 measures it).

A real iPhone keyboard, the bounce and Safari's toolbar stay a check on his own device.

Lessons: 2 and 20 (scrolling only), 3, 5, 9, 10, 14, 17, 22, 23b, 24, 27, 28, 30, 31.

### Lessons of §7.11 that no scenario covers
- 7, 11 (phone), 13, 26: U3 adds no phone motion, no heading that follows the view, no pinch.
- 16: no new number box (beyond U12's "same value" step).
- 18: nothing printed.

---

## What could not be settled before the walk
1. **Squadron 150 with Mako as its own admin.** The test world makes it by a move the app has no button for ("Transfer to Sqn" is greyed). The host must drive and prove a route through the app first, or every 150 and Mako step is blocked.
2. **KR is not in this build.** U19b and U23 are RECORD only; the KR branch is not walked.
3. **The failed save (U25) is test only.** The `?savefail` address switch (D1666) might make it walkable without developer tools, but Astra notes a sign-in obstruction on that route. The host decides.
4. **A change by someone else the walker does not see (U26, U32).** It needs two tabs of one browser. Whether the first tab picks up the second's change without a reload is unknown, and two browsers share nothing. "Lowered during a save wait" is test only.
5. **Midnight (U33).** No route through the app's own controls is known, and the PC's clock is not to be changed. If no route turns up, it is test only.
6. **Folds kept across leaving the page, a pick and back, and a reload (U34).** "While the page is mounted" names no case.
7. **Whether a Filter tick alone opens a fold (U05).** R4 opens a fold only for a search.
8. **What a tap on his own row in his home's fold does on another squadron's page (U20).**
9. **The phone heading's 44px clause.** Left for U8.
10. **A refused "Edit on" with "no new words" (decision 13).** What tells him nothing happened?
11. **After an "Edit on" landing, whether the page he left keeps its Filter and search (U21).**
12. **Whether the app's controls can make a squadron with nobody live (U29), or a man waiting for access.**
13. **Readings to show him, not pass or fail:** decision 3 (U10), decision 5's sentence (U16), decision 6's ring against the drawing drawn without one (U21), decision 4 (U29).
14. **Renaming Ranger's sign-in changes how the walker signs in as him.** That is why U06z runs last, in a fresh copy of the world.

**What I changed while merging:**
- U25 is marked test only.
- Astra's A22 branch for a build with KR is dropped (U23 is RECORD only).
- Fable's step searching a fragment of Mako's sign-in is dropped (his sign-in is his callsign).
- In A06's set-up, Saber gives the new sign-in, not Kestrel.
- Fable's "two browsers" became two tabs, walked only if the host proves the route.
- Wherever the two lists disagreed, I kept the stricter EXPECTED:
  - Hunter on 150: no Admin page (A20 over F S22's RECORD).
  - Another heading pressed over an open row: that heading still works and the row stays changed (A12 plus F S20).

Rulings: none this session.