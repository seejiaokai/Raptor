**Model: Fable 5.2 (claude-fable-5-2).** Fresh, blind to the other designer. Nothing changed, nothing run; I read the U3 brief (decisions 1–14 first), plan §19.3 and §19.12, the People & accounts page, the order's §4 "Before a brief leaves" and §7.11 (lessons 1–32), walk-scripts §2, and the test world.

# U3 walk scenarios — 27, phone 402 and desktop 1536

**Conventions for the walker**
- Cast on screen (callsigns as the app shows them): Saber (master admin, home 142), Hunter (142's admin, Plan of 149, View of 150), Ranger (142's member, View of 149 and 150), Kestrel (149's own admin), Osprey (149's member), Mako (150's own admin; Plan of 149 only where a scenario's set-up has Kestrel give it).
- "149's page" = that squadron picked at the top bar, then Admin → Users.
- Every EXPECTED names its source. Where I could not source it to a ruling or decision, it says **RECORD** (write down exactly what the screen says; not pass/fail).
- Phone scenarios: a real touch tap, no scripted scroll-into-view before the tap (lesson 28); a picture within about 100 ms of the lift, pointer left in place, plus the settled picture (lesson 30); every pictured screen also checked for side-by-side boxes one height, one line (lesson 23b).
- Nothing needs developer tools (D2955). No scheduler who is not an admin is set up (D785).
- Not findings: data already stored (D56); the K4 refusal of "Edit on" over an unsaved pick is "changes at KR (D2825)" — RECORD only; U4/U5/U6 items (no "From other squadrons" block, no hiding of unmatched headings, no "Nobody matches." over folds, no jumps).

## A. The page's shape and every fold heading

**S01 — the foot of the page, three viewers.** Kestrel (149's own admin), then Hunter (142's admin, Plan of 149), then Saber (master admin); desktop 1536. Each: pick 149 → Admin → Users → scroll to foot.
EXPECTED: order top to bottom: search/Filter/"+ Add a person" row, Waiting for access (if any), "People · n", "▸ Archived", then two closed pill headings in the Archived fold's look, "▸ 142 · N people" then "▸ 150 · N people" (150 with one man reads "▸ 150 · 1 person"). No "From other squadrons" block. Same headings and order for all three. Compare beside drawings `s2-21-d-master-foot-crop`, `j6-d-A-fold`.
Checks: D2629, D2652 N13c, D2635, R1/R2, words §4 (singular). Lessons 8, 1 (three roles).

**S02 — Q1's order: home first.** Set-up: Kestrel gives Mako Plan of 149 (Mako's short row under "▾ 150" → Plan → Save). Sign in Mako (150's own admin, Plan of 149); phone 402; pick 149 → Admin → Users → foot.
EXPECTED: "▸ 150 · …" stands before "▸ 142 · …". Then Saber on 150's page: "▸ 142" then "▸ 149". Saber on 142's page: "▸ 149" then "▸ 150", 142 open as the page itself.
Checks: D2730 Q1, D2652 N3h, V15, D2631. Lesson 28/30 (phone picture after tap).

**S03 — open, close, open: the heading and its rows.** Kestrel (149's own admin); desktop then phone. Tap "▸ 142 · N people"; tap again; tap again.
EXPECTED: first tap: arrow "▾", count unchanged, rows A to Z, each a short row — callsign, seat, CAT, role in words ("admin" on Hunter, "master admin…" on Saber — RECORD exact words), "also views/plans 149" where held; **no grey squadron number, no sign-in name or mail, no dots, no posting tag**. Count the rows: N equals the heading's number (Hunter, a Plan holder, is listed here AND on People — decision 1). Second tap: folded, "▸". Measure before/after each tap: the tapped heading's own box does not move; "▸ 150" moves down only by the opened list; page no wider than the window. Phone: heading at least a comfortable tap target — RECORD its height (the 44px clause is undecided). Compare `u6-d-folded-crop`, `u6-p-folded-crop`.
Checks: D2625, D2652 N4, D2655, decision 1, R1. Lessons 3, 9 (measure the rows' columns, pilot and WSO, each CAT), 17, 27, 23b.

**S04 — who is NOT in a fold, and no Restore.** Set-up through the app: on 142's page Saber archives one 142 man (not a cast member), and one man is waiting for access to 142 if the app can make one (else note it). Kestrel on 149's page opens "▾ 142".
EXPECTED: the archived man and the waiting man are not listed; the heading's count dropped by one against S03 (RECORD both numbers); no Restore, no Delete, no callsign box anywhere under the 142 fold. Open 149's own "▸ Archived": only 149's archived men.
Checks: R1, R6, finding B, security S6. Lesson 25 (made through the app, not seeded), 1.

**S05 — a squadron with nobody live has no heading.** RECORD-led: if the app lets Saber make a fourth squadron with only its first admin, then move/archive so nobody is live — otherwise skip and say so. EXPECTED (decision 4, the agent's reading — show him, not a pass): no "▸ 151 · 0 people" heading on any page.

**S06 — fold state is his own and kept.** Hunter (142's admin, Plan of 149); desktop. On 149's page open "▾ 150", leave "142" closed. Go to Admin → Squadrons and back to Users; then pick 142 and pick 149 again; then reload the browser.
EXPECTED: after the tab change — RECORD (brief says "kept while the page is mounted, as the Archived fold's is": compare with what the Archived fold does on the same round trip; the two must agree). After pick-and-back and after reload: RECORD, same comparison with Archived. A difference between the two folds' behaviour is a finding.
Checks: R1 "as the Archived fold's". Lessons 10 (every way back), 32 (two surfaces, one rule).

## B. The Filter

**S07 — the Squadron ticks are gone, for everyone.** Saber (master admin); desktop and phone. On 142's page press Filter.
EXPECTED: groups Seat, CAT, Role only ("Plans 149" still among Role's); no "All squadrons", no squadron ticks, no "Showing both squadrons, grouped". Close the Filter by a press outside it — it closes. Repeat as Kestrel: same.
Checks: D2654 E8, R3, D2400; popup-closes-outside rule. Compare `s2-21-d-master-top`, `s2-21-p-master-top`. Lesson 8.

**S08 — a tick hides rows inside an open fold; counts stay.** Kestrel; desktop. Open "▾ 142"; Filter → Seat "Pilots".
EXPECTED: WSO rows gone from People and from inside the 142 fold; the heading still reads its whole count; "People · n" unchanged; "Showing x of y" counts 149's own list only (folds left out); Filter button lit pale blue "Filter · 1". Untick: all back, fold still open. Measure the Filter button and search box did not move.
Checks: V14, R3, D2652 N13. Lessons 27, 1.

**S09 — a CAT only another squadron has.** Set-up: on 142's Quals give one 142 man a CAT nobody in 149 holds (RECORD which). Kestrel on 149's page, folds closed → Filter.
EXPECTED: that CAT is offered among CAT's ticks though the 142 fold is closed. Tick it: People shows none of 149's (or RECORD the empty-list words); "▸ 142" — RECORD whether it stays closed (a tick is not a search; R4 only opens on a search). Open it: only that man.
Checks: decision 14.

## C. The search

**S10 — find another squadron's man by callsign.** Kestrel; phone 402. Type "Ran" in the search.
EXPECTED: "▾ 142 · N people" drawn open on Ranger alone (whole count kept); "▸ 150" stays, closed; no flat list of finds; Ranger wears no grey number. The fold is at the page's foot: RECORD whether Ranger is on screen without scrolling on the phone or below the fold with nothing saying so (lesson 3 — what tells him there is a match below?). Compare `s2-06-p-search`.
Checks: R4, V13, D2647, brief "where the plan no longer fits" 6. Lessons 3, 28.

**S11 — sign-in names find own men only.** Set-up: Saber on 142's page gives Ranger the sign-in name "zebra.quagga" (if the row allows a rename; else use the seeded names: Ranger "us", Hunter "ad2", Osprey "us9"). Kestrel on 149's page types, one at a time: "zebra" (or "us"), "ad2", "us9", "osp", "Hunt".
EXPECTED: "zebra": nothing of 142 anywhere — no fold opens, People empty of him. "us": finds Osprey by his sign-in "us9" only — never Ranger. "ad2": Hunter NOT found on People nor in the fold (he is another squadron's man though listed on People). "us9" and "osp": Osprey found on People. "Hunt": Hunter found on People and under "▾ 142". Also type a fragment of Mako's sign-in: nothing.
Checks: D2730 Q9, R4, security item 2 (the oracle). Lesson 1.

**S12 — clear the search: every heading as he left it.** Kestrel; desktop. Open "▾ 150" by tap. Type "Ran" (142 opens by the search, 150 — RECORD whether it stays open with its rows or open and empty; U3 hides nothing). Press the search's ✕ clear.
EXPECTED: 150 still open as he left it; 142 closed again; box empty and focused or not — RECORD. Repeat clearing by deleting the letters with the keyboard: same result.
Checks: R4 "Cleared, each heading is again as he left it", V13. Lesson 1 (two ways to clear), 10.

**S13 — press a heading the search opened.** Kestrel; phone. Type "Ran"; tap "▾ 142".
EXPECTED: it folds and stays folded while the search still reads "Ran"; type one more letter ("Rang"): it opens again on Ranger. Clear: closed (he never opened it by tap).
Checks: R4 last bullet (the Archived fold's pattern). Lessons 30, 16 (same state re-entered).

**S14 — search with a row open in the fold, then clear (decision 3).** Hunter (142's admin, Plan of 149); desktop. On 149's page, 142 fold closed. Type "Ran"; open Ranger's short row; pick "None" (he holds View); do not save. Clear the search with ✕.
EXPECTED (decision 3, the red team's change — a reading; show him): the 142 fold stays drawn open because his row is open in it; the row still open with "None" picked; nothing dropped, no note. Then type "Osp": RECORD whether Ranger's open row and the 142 fold still stand. Then Cancel: row closes; the 142 fold now — RECORD (he never tapped it open).
Checks: decision 3, R5. Lessons 1, 4.

## D. The short row: everyday tasks

**S15 — give View, Save.** Kestrel (149's own admin); phone 402. Set-up: Mako holds nothing of 149. Open "▾ 150" → tap Mako's row.
EXPECTED: the row opens in place to one line "149  None · View · Plan" with Save · Cancel; no sign-in, role box, Suspend, Archive, Delete; no "Edit on 150 →" (Kestrel is no admin of 150). Compare `s2-16-p-admin-opened`. Pick View → Save: row closes, short row now reads "also views 149" (RECORD words); the fold stays open; heading count unchanged. Sign in Mako: 149 offered to view (one look).
Checks: D2625, D2652, D2655, R7 "never Kestrel". Lessons 3, 28, 30, 23b.

**S16 — change and Cancel; then Plan as its giver.** Kestrel; desktop. Open Mako's row under "▾ 150", pick Plan, Cancel. Open again.
EXPECTED: the line reads as stored (View from S15). Pick Plan → Save: saved (149's own admin may give Plan — U2). Now Mako stands on People (a Plan holder) AND under "▾ 150"; the 150 count still equals its rows. On a member's row (Ranger, under 142): Plan greyed, "Plan is for admins only."
Checks: decision 1, D2626, D2303. Lesson 16 (same value re-picked: pick the stored value and Save — RECORD that nothing odd shows).

**S17 — one opened row a page: the man in two places.** Kestrel; desktop. Hunter is on People and under "▾ 142". Open "▾ 142". Open Hunter on People and pick None (unsaved). Scroll down and tap Hunter's row in the fold.
EXPECTED: Hunter opens in the fold; his People row is closed; the unsaved None dropped without a note (D2821); only one opened row on the page. Reverse it (open in fold, then on People): same. Save from the fold row with View picked: both his rows then read the same words.
Checks: decision 1, D2730 Q6, D2821. Lessons 32 (two places, one fact), 4.

**S18 — a row open, another man's row pressed, across folds.** Kestrel; phone. Open Ranger (142 fold), pick None, then tap Mako's row in the 150 fold; then tap Osprey on People.
EXPECTED: each press opens the new row, closes the last, typing dropped, no note, no refusal. Osprey's row is whole (his own squadron's: sign-in, Role, Archive).
Checks: D2821. Lesson 30.

**S19 — a no-sign-in man in a fold.** Set-up: Saber adds a person to 142 with no sign-in (callsign "Bandit"). Kestrel on 149's page opens "▾ 142" → Bandit.
EXPECTED: short row; opened, the app's no-sign-in sentence ("No sign-in. Ask 142's admin to give him one first." — RECORD exact words) with Cancel, no Save of access, no link for Kestrel. Compare `s2-17-*-nosignin`. Then as Hunter (142's admin) on the same row: "Edit on 142 →" drawn beside Cancel (decision 5 — a reading to show him, the sentence reads oddly to 142's own admin).
Checks: D2320, decision 5. Lesson 25.

## E. Folding over an open row; picks with a row open

**S20 — fold the heading over a changed row (E9h).** Hunter (142's admin, Plan of 149); desktop then phone. 149's page → "▾ 142" → Ranger → pick None, no Save → tap "▾ 142".
EXPECTED: the fold closes; the row closes as Cancel; nothing saved; no note anywhere. Open the fold and Ranger again: line as stored (View). Then pick another squadron at the top bar: goes straight through with no "unsaved" refusal (the guard counts nothing).
Also: with Ranger's row open and changed, tap "▸ 150" (a different heading): Ranger's row stays open and changed (only its own heading closes it) — RECORD.
Checks: D2654 E9h, R5, V12. Lessons 1, 30.

**S21 — fold "▸ Archived" and other controls with a fold row open.** Kestrel; desktop. Ranger's row open and changed in "▾ 142". Press "▸ Archived" open and closed; press Filter open and closed; press "+ Add a person".
EXPECTED: Archived and Filter: Ranger's row untouched. "+ Add a person": per D2821 the form opens and the row's typing is dropped, no note — RECORD.
Checks: D2821, lesson 4.

**S22 — pick another squadron with a fold row open.** Hunter; desktop and phone (☰ menu). 149's page, Ranger's short row open, nothing picked → pick 150 at the top bar. Then again with None picked and not saved.
EXPECTED, nothing picked: 150 entered (Hunter views it — RECORD what Admin shows him there, he is no admin of 150), the number at top left flashes twice. With an unsaved pick: **RECORD** — today's door refuses with its "Blocked" note under the squadron button (foot of the screen from the ☰ menu), row and pick kept; this changes at KR (D2825). Back on 149: folds as he left them or not — RECORD.
Checks: K4 as built / D2825, D2620. Not a finding either way.

## F. "Edit on 142 →"

**S23 — the link: who sees it, where.** Desktop and phone. On 149's page, Ranger's short row opened by: Hunter (142's admin), Saber (master admin), Kestrel (149's own admin), Mako (150's own admin, Plan of 149).
EXPECTED: Hunter, Saber: blue words "Edit on 142 →" right of Save · Cancel; on the phone the same line, or its own line under them only if it does not fit — nothing clipped, page no wider than the screen. Kestrel, Mako: no link. On Mako's row under "▾ 150" as Hunter (View of 150 only): no link; as Saber: "Edit on 150 →". Hunter's own row and Saber's own row: do not open / no link — RECORD what a tap on his own row in a fold does. Compare `u6-d-edit-crop`, `u6-p-edit-crop`, `s2-16-d-admin-opened`.
Checks: R7, D2652 N5. Lessons 1 (role × row table), 8, 23b.

**S24 — press it: the landing.** Hunter; desktop, then phone. First on 149's page set Filter → Role "Plans 149" and a CAT tick, and type "Ran" in the search. Open Ranger's short row, change nothing, press "Edit on 142 →".
EXPECTED: top bar now 142, its number flashing twice; Admin → Users of 142; Ranger's **whole** row open (callsign/sign-in, Role, his squadron lines, Archive) and wearing the blue landing ring 8px outside the row, clear of his name; the search box empty; the Filter unlit (no ticks) so "People · n" shows everyone; no note; no short row left. On the phone: his row on screen at rest, not under the top bar or pinned search row, and not behind the keyboard (no keyboard up) — picture at rest, plus the after-tap picture. Then change his Role box or a right → Save: saved on 142; Cancel on a second try: closes clean. Compare `e8j2-d-after-crop` (drawn without a ring — decision 6, show him).
Then go back to 149: its Filter and search — RECORD (cleared or kept).
Checks: R7, decisions 6, 12, D2620. Lessons 5, 3, 28, 30, 8, 10.

**S25 — press it from each place he stands, and for Saber.** Saber (master admin); desktop. On 150's page: open Hunter's row under "▾ 142" → "Edit on 142 →"; back; on 149's page open Osprey? (no — 149 is the page). On 142's page open Osprey under "▾ 149" → "Edit on 149 →"; open Mako under "▾ 150" → "Edit on 150 →". Also Hunter on 149's People (his Plan-holder row opened by Saber) → "Edit on 142 →".
EXPECTED: each lands on that man's home page, whole row open, ringed, Filter and search clear; one opened row only. Then press Undo at the top bar: it reaches only the squadron now in view — RECORD what it says.
Checks: R7, D2593. Lesson 12 (opened from every place), 25.

**S26 — the destination re-checked, and a refused press.** Two browsers (or two profiles). (a) Hunter has Ranger's short row open on 149's page; in the other browser Saber makes Hunter a member of 142 (or, second run, moves nothing but archives Ranger on 142). Hunter, with nothing redrawn by him, presses "Edit on 142 →".
EXPECTED (a): nothing picked — still 149; no whole row opens; if the row itself changed: it closes with "Ranger's row changed while it was open, so nothing was saved. Open it again." Otherwise RECORD exactly what shows (decision 13 says "no new words": a silent nothing is possible — is it clear to him that nothing happened? lesson 3). (b) Tracker: Hunter makes an unsaved chart change on the Tracker, returns to 149's Admin → Users, presses the link: the Tracker's question is asked; "Cancel" → stays on 149, short row as it was, nothing dropped. (c) With an unsaved pick on the row: RECORD (K4's refusal note under the squadron button, row kept — changes at KR). (d) "Not saved": only if the walker can make a save fail without developer tools (D2955) — otherwise leave to the named tests and say so.
Checks: decision 13, D2730 Q13, D2395, D2594. Lessons 3, 16.

## G. The security edge, the bell, and time

**S27 — what one squadron's admin can see and reach of another's men (one sweep).** Kestrel (149's own admin); desktop. On 149's page, all folds open, then with the search used and the Archived fold open:
EXPECTED: for every 142 and 150 man — callsign, seat, CAT, role in words, his 149 access only; no sign-in name or mail anywhere on the page, including by selecting the page's text and by the browser's own Find (Ctrl+F) for "ad2", "us", "mako", "zebra" — 0 hits outside 149's own men (no developer tools; D2955). No Suspend / Archive / Delete / Restore / role box for them. 149's "▸ Archived" lists 149's men only; typing an archived 142 man's callsign (from S04) finds nothing anywhere and offers no Restore. Kestrel cannot pick 142 or 150 (not offered). Sign in Ranger (142's member, View of 149): the Admin tab is not offered at all; Osprey (149's member): same. Sign in Mako without Plan of 149: 149's Admin → Users not reachable.
Then Saber on 142's page: Osprey archived on 149 (set-up: Kestrel archives Osprey) is in no fold, not in 142's Archived, found by no search; no Restore/Delete for him.
Checks: D2625, D2622, D2635, D2381, R6, finding B, decision 2, security items 1–3, D1411. Lesson 1.

**S28 — a bell line lands in a fold.** Set-up: Kestrel gives then ends Mako's Plan of 149. Saber (master admin, 149's lines switched on in his bell); phone and desktop. Tap "Plan of 149 ended" for Mako.
EXPECTED: 149 entered (number flashes), Admin → Users, "▾ 150" opened for him, Mako's short row in sight and ringed — on the phone at rest clear of the top bar and the pinned row; the other heading as it was. The bell list closed, the line read. Repeat with the "made a master admin" / "made a member" line about Hunter (lands in "▾ 142" on the page it enters — RECORD which squadron it enters), and tap the same line a second time with the fold already open and then with the fold folded by hand: fold opens again, ring shows again. A line about an archived or deleted man from another squadron: opens nothing.
Checks: D2730 Q4, R8, decision 11. Lessons 5, 10, 12, 23, 28.

**S29 — a man regrouped under an open row, and the day turning.** (a) Two browsers. Kestrel has Hunter's row open on 149's People with View picked, unsaved; Saber ends Hunter's Plan of 149. EXPECTED: Hunter leaves People; "▾ 142" is drawn open over his still-open row, View still picked — or the row closes with the "row changed" note where its own facts changed: RECORD which, and that he is never left open out of sight. Save then — RECORD what it gives (security item 5, as built and named). (b) Leave 149's page open with "▾ 142" open; move the PC clock past midnight (or use a posting dated tomorrow: Saber archives a 142 man effective today, then cross midnight), focus the page without reload. EXPECTED: the 142 heading's count and rows follow the new day together (count = rows), no reload needed.
Checks: brief §6 "regrouped by no act of his", decision 3, R1 "that day". Lessons 29, 32.

**S30 — zoom and width.** Saber; desktop at 1536 started at 125% scaling, then Ctrl+scroll zoomed out, then a 2560-wide window; phone 402 with a long callsign and "▸ 142 · 138 people"-length count if the data can reach it (else RECORD the longest shown). 149's page, folds open, a short row open with "Edit on 142 →".
EXPECTED: headings stay one line, pills not stretched oddly; the link not clipped or overlapping Save · Cancel; nothing leaks under the top bar while scrolling to the very foot and back with a hard flick on the phone (folds are at the foot).
Checks: design rulings (nothing pinned leaks), R7 wrap rule. Lessons 11, 15, 24, 31.

## Lessons of §7.11 — cover, or why not
1 S01,S23,S27 (role × state tables) · 3 S10,S26 · 4 S14,S17,S21 · 5 S24,S28 · 8 S01,S03,S07,S23,S24 (drawings beside) · 9 S03 · 10 S06,S12,S24,S28 · 11 S30 · 12 S25,S28 · 15, 24, 31 S30 · 16 S13,S16,S26 · 17 S03 · 23 S28 (a bell tap on a posting line elsewhere opens the man's own row — the fold landing is set beside it) · 23b all phone pictures · 25 S04,S19,S25 · 27 S03,S08 · 28, 30 every phone scenario · 29 S29 · 32 S06,S14,S17,S24 (each reading marked "show him") · 2, 20, 21, 26, 13 no drag, swipe or pinch in U3 · 6, 7 nothing handed to the phone itself · 14 no new typing box · 18 nothing printed · 19 no window over a window (the Filter popup's outside-press is S07) · 22 the ring is checked by its picture in S24/S28, not by the element being there.

## Unclear, which a scenario cannot settle
(1) how the walker's world gets squadron 150 with Mako as its OWN admin — the test world moves him by a door the app has no button for ("Transfer to Sqn" is greyed); a fixture or a route the host has driven first is needed · (2) whether KR (D2825) is in the build walked — S22 and S26c are RECORD until said · (3) the brief's "prow (his callsign)" for Hunter does not match the app, whose callsign is "Hunter" · (4) whether a fold is kept across leaving Admin → Users, a pick and back, and a reload ("while the page is mounted" names no case) · (5) whether a Filter tick alone opens a fold (decision 14 builds the CAT choices from folded men but R4 opens only on a search) · (6) what a tap on his own row inside his home's fold does on another squadron's page · (7) the phone heading's 44px clause, left for U8 · (8) what a silent refused "Edit on" (decision 13, "no new words") tells him · (9) whether 149's Filter and search stay cleared when he comes back from an "Edit on" landing · (10) a failed save ("Not saved") cannot be made on screen without developer tools (D2955).