Model: Fable 5.2 (claude-fable-5-2) — checked before anything else.

**What I read.** The designers' brief, whole. The build brief, whole (head, both red-team tables, §1–§9, "For the readers"). Pass 0's report, whole (§8 governs). The build report, whole (D3101, Passes A, B, C1, C2 both halves, E, D). `OUTSTANDING.md` `[MSQ-S2-U6-LEADS]` and `[MSQ-S2-U5-LEADS]`. The full rows of D2651, D2652, D2730, D3081, D3084–D3086, D3097–D3104, D3161, D3302, D3303, D3128, D1518, D1519, D1873, D2056, D687, D926, D991, D3006, D2821, D2825, D1557, D1281, D2955, D2956. `how-we-work-when-needed.md` §The platform and the database, and `data-model.md` §11 with its 8 Nov note. The contract block "The jumps, Admin's left column and the pinned rows". Code, to learn states and listeners: `UsersJumps.tsx` whole, `AdminPage.tsx` (the page), `UsersPanel.tsx` (the page's draw, the search effect, the Add form's scroll, the jumps' wiring), `UsersFilter.tsx`, the jumps' half of `usersfilter-model.ts`, `useraccess-model.ts` (the Plan line), the U6 rules of `postout.css` and `15-admin-help.css`, `topbarvar.ts`, `perms.ts` (`pageUnit`). The world's sign-ins and the stage kit's head. U5's combined list for its form and world steps only. The checklist's lessons 1–33.

**What I did not open.** Any `*u6-scenarios*` file, the other designer's folder, any handoff block, the evidence sheet. Also not opened, said plainly: the People & accounts page and the screen-design page themselves (I worked from their full rows), `handover-dataverse.md`, the approved drawings' pictures and films (named below by file for the walker to hold beside the screen — I did not look at them), `kbscroll.ts`, `squadrons-model.ts`, the questions kit's `REPORT.md`, the cards' pictures, and §7.11's full text (the checklist's one-liners only). No file was changed. No `READ-U6.patch` exists in the copy; I read the finished files.

**One departure from the brief, on the caller's word:** this reply is the list itself; nothing was written to `D:/cx/u6s-out-fable/`.

---

# U6 walk — scenarios F01–F62

## Rules for the walker

- **Sizes.** PC = Chromium started at 125%, window 1536×730. PC150, PC200 = started at 150% / 200% (PC200 draws the phone's layout). PC67 = PC zoomed out to 67%. W2560 = 2560 wide. SHORT = PC with the window 1536×460. N822 = 822 wide. M1024 = 1024 wide. iP = WebKit 402×874 ×3, touch. iP125/150/200 = its page zoom stand-in. SIDE = WebKit 874×402. SE = WebKit 375×667 ×2; SE150, SE200.
- **Press like a person.** Every press is at the control's own place on screen (mouse or finger at coordinates). Never the driver's own click, tap or fill: those scroll the stuck box "into view" and move the page by themselves (the build report's trap). Typing is by keys into a box already pressed.
- **Before every scenario** re-read the page's headings; a jump's count must equal its heading's. Never use a drawing's example numbers.
- **Search strings** are checked by the host against every callsign, sign-in and request on 142, 149 and 150 before the run. Used below: `hun`, `sab`, `mako`, `outlaw`, `kes`, `cinc` (Cinch — `cin` also finds Cinder), `bash`, `zzqq` (nobody).
- **Worlds.** `world`, `jump142`, `cards` as the brief gives them. In `jump142`, Hunter on 142 reads "People · 59", "▾ Outgoing · 1" (Cinch), "▾ Incoming · 1" (Basher), "▾ From other squadrons · 1" (Kestrel under "▸ View only"), then "▸ 149 · …", "▸ 150 · …".
- **The stopping line** = the foot of what is pinned + 8px (about 126 on PC, about 150 on iP). The walker's instrument reads it, the page's scroll position, and the root's stopping pad; reading is not a road.
- **Marks.** SHOW HIM = a builder's reading, pictured for him, never a pass. RECORD = no ruling, drawing or contract line gives the answer: write down exactly what the screen says. "Both sides" = the reading's case, shown to him.
- **Cannot be walked:** two admins at once (two tabs never sync). Named where a scenario needs it.
- On a phone every tap gets two pictures: within 100ms of the lift, and settled.

---

## A. The plain-user round

**F01 — An admin's ordinary visit to Admin → Users, desktop**
Signed in: Hunter, `jump142` · Size: PC
Presses → EXPECTED
1. Open Admin. → Left column: "Admin", then Users (lit, in its card), Squadrons, Squadron config, Data. Under "Users": People 59, Outgoing 1, Incoming 1, From other squadrons 1; "People" lit. Picture beside `s2-02-d-column`.
2. Scroll by wheel to the foot and back. → Column never moves. Search, Filter and "+ Add a person" stay under the top bar in a band about 61px, a hairline under it only once stuck. Lit jump: People, then over the last screenful Outgoing, Incoming, From other squadrons at the very end; the same steps backwards.
3. Press each jump in turn from the top. → Pressed jump lit at once; page runs; heading white about a second, then grey.
4. Press a man's row mid-list, change nothing, close it by its Cancel, by pressing the row again, by Escape. → Opens and closes as before U6; no jump changes except by place.
5. Open Filter, tick Pilots, Clear all, close by Filter, by a press outside, by Escape. → Panel opens under the stuck row, closes each way; counts in the column unchanged throughout.
6. Type `hun`, clear it. → As F21.
7. Press "+ Add a person" mid-list. → Page goes to its top, form opens 10px under the row, keys in Callsign. Cancel. → Button back.
8. Look at the bell, the Schedules menu, the name badge menu, History, each opened while scrolled mid-list. → Each drops fully over the band; nothing of the search row shows through or over it.
Checks: D1557, D3102, D3103, D3104, D2652 · Lessons: 3, 12, 17, 19

**F02 — The same visit on his iPhone**
Signed in: Hunter, `jump142` · Size: iP
Presses → EXPECTED
1. Open Admin. → First screen is the list of four entries; no jumps anywhere; "Users" entry has no list under it.
2. Tap Users. → "‹ USERS" head whole; search and Filter one row; under it People 59 · Outgoing 1 · Incoming 1 · Others 1, equal widths, "People" lit; "+ Add a person" full width under them; "Waiting for access" 18px under the button. Picture beside `j6-p-149`. No hairline at rest.
3. Drag slowly to the foot; flick to the foot; flick back. → Search row and jumps stay under the bar (band about 93px), hairline once stuck; "+ Add a person", Waiting and "‹ USERS" scroll away; lit jump steps as on the desktop. Nothing of the list behind, beside or above the band at any frame. Picture beside `j6-p-mid`.
4. Tap each jump; tap a row open and closed (Cancel, the row, a tap on the head); open Filter, tick, Clear all, close each way; tap "+ Add a person" at the top, Cancel.
5. Tap "‹". → First Admin screen; no jumps. Tap Users again. → Page at its top, "People" lit, no hairline.
Checks: D1557, D2652, D1518, D1281 · Lessons: 2, 3, 17, 19, 28, 30

**F03 — Each other Admin page, with the list standing**
Signed in: Hunter, `jump142` · Size: PC, then SIDE
Presses → EXPECTED
1. On Users, pointer on "Squadrons"; picture; press; picture at once. → No entry moved (each entry's box measured before and after: 0px). List still under "Users", none lit. Squadrons lit as the page open.
2. The same for Squadron config and Data, and back to Users each time. → 0px each press; back on Users "People" lit.
3. On each page do its everyday task: Squadrons — open and close what opens; Squadron config — "Duty templates…", "Day templates…", "Wave templates…" each opened and closed; Data — "Clear old clutter…" first tap then away. → Each as on the build before U6; the column stays put; no band, no hairline, no pinned row on these pages.
4. On Squadrons the page is shorter than the column. → The column sets the page's height; nothing scrolls; nothing cut.
5. SIDE: the same. → Column scrolls inside itself (F33).
Checks: D3104, D687, D1557, R3 · Lessons: 12, 17, 27

**F04 — A phone's other Admin pages**
Signed in: Hunter, `jump142` · Size: iP, PC200
Presses → EXPECTED: tap Squadrons, Squadron config, Data from the first screen, "‹" back from each. → No jumps on any of them; no pad (F47); each page as before U6. On PC200 the same in Chromium.
Checks: R2, R7 point 0 · Lessons: 12

**F05 — Hunter's second squadron, start to finish**
Signed in: Hunter, `cards` · Size: PC, iP
Presses → EXPECTED
1. On 142's Users scrolled to the foot ("From other squadrons" lit), pick 149 in the Schedules menu. → 149's page. Every jump's count equals 149's own headings, re-read. Jumps present only for groups on 149's page. No jump left lit from 142: the lit one follows where the page now stands (RECORD which, and where the page stands after the pick).
2. Pick 150 (he holds View only). → Admin → Users shows 142 again (his own), counts 142's. RECORD the pane's title.
3. Phone: the same picks; the row's look judged again each time (jumps 4 → 3 or 2: equal shares).
Checks: D2825, R1, R4, the security reader's cases · Lessons: 1, 25

**F06 — The other admins' own pages**
Signed in: Kestrel, then Mako, then Saber, `cards` · Size: PC, iP
Presses → EXPECTED: each opens Admin → Users on his home, and Saber on 142, 149 and 150 by the menu. → For each page: one jump for People and one for "From other squadrons" always; Outgoing and Incoming only where that heading is on the page; each count its heading's; order People, Outgoing, Incoming, From other squadrons. Mako on 150: "People 0", "Outgoing 1", "From other squadrons n" — three jumps, the phone's three sharing the row equally (`s2-09`). Pressing "People 0" runs to "People · 0".
Checks: R1, D3099 · Lessons: 1, 25

## B. A press, the run, the hold, the white

**F07 — Each jump from the top, mid-list and the end, long page**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: from each of three starts, press each of the four jumps (12 presses a size).
- "People": heading stops at the stopping line (±1px), white a second.
- Outgoing, Incoming, From other squadrons: page runs to its end (they cannot reach the line); the pressed one stays lit at the end though the place rule would light the last group; its heading white.
- A press of the jump whose heading already stands at the line: nothing moves; white still shows, by 1.5s at the latest.
- Each run: pressed jump lit on every frame; no other jump flickers lit; picture beside `s2-03-*-reached` and the films.
Checks: R5, R7, D2730 · Lessons: 3, 5, 22

**F08 — Each jump on a short page**
Signed in: Kestrel, `cards` (149) · Size: PC, W2560, PC67, iP
Presses → EXPECTED: where the page does not scroll at all (W2560 or PC67 — say which): "People" lit at rest; press "Incoming": nothing moves, "Incoming" lit, its heading white; turn the wheel: still "Incoming" (SHOW HIM — it stays lit with the page at its top until a real scroll, which this page cannot make). Where it scrolls a little: the line slides over the whole travel; RECORD the lit jump at 0, half and full travel.
Checks: R7 point 3 · Lessons: 11

**F09 — The hold's end, each case**
Signed in: Hunter, `jump142` · Size: PC, iP
Set-up: press "Incoming"; wait for the white to go.
Presses → EXPECTED, each from a fresh press: (a) click an empty part of the page; (b) open a row; (c) press the search box (the page must not move — measure); (d) press Filter; (e) turn the wheel at the page's end; (f) press Tab once; (g) hover the column. → "Incoming" still lit after each. Then (h) wheel up one notch. → the place decides. Also after rest: (i) drag the scrollbar; (j) Page Up; (k) Ctrl+F for a callsign off screen. → the place decides each time.
Checks: R7 point 2 (SHOW HIM: the hold's exact end) · Lessons: 4, 20

**F10 — His own scroll during the run**
Signed in: Hunter, `jump142` · Size: PC (the run is about 1s there)
Presses → EXPECTED, each from the top after pressing "From other squadrons": mid-run (a) one wheel notch up; (b) Page Up; (c) Space with the pointer over the list after a mouse press — see F38; (d) grab and drag the scrollbar. → (a), (b): hold ends at once, place decides, no white later. (d) RECORD: does the jump stay lit while he drags against the run, and what is lit when he lets go. (e) wheel with the pointer over the left column, over the open Filter panel. → still lit. (f) Reading's case, both sides — SHOW HIM: at the page's end, press "Incoming" and turn the wheel within the first 120ms (nothing can move): the build ends the hold; after rest the same wheel leaves it lit.
Checks: R7 point 2, Pass B reading 6 · Lessons: 20, 32

**F11 — A run longer than a second and a half**
Signed in: Hunter, `jump142` · Size: PC200 (measured run 1.5s there), then PC with every squadron fold opened and the Archived fold open so the page is longer
Presses → EXPECTED: from the very foot press "People"; from the very top press "From other squadrons". Film it. → Ruled: the pressed jump stays lit until his own scroll, and the heading turns white once the page has come to rest. RECORD frame by frame: whether the lit jump changes before the run ends, and whether the heading is already white (or already grey again) when it arrives. A change of the lit jump with no hand on the page is a fault; the white before arrival is SHOW HIM (the "never later than 1.5s" reading).
Checks: R5, R7 "never ends because the run has finished" · Lessons: 22, 32

**F12 — Two presses, and a press inside the white second**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: (a) "From other squadrons" then "People" 200ms later: only "People" lit, page ends at People, only People's heading white, never two whites. (b) "Outgoing", and inside its white second "Incoming": Outgoing's white goes at once, Incoming's shows. (c) the same jump pressed three times fast: one white, no flicker. (d) By the keys: Enter on "Incoming" then quickly Shift+Tab, Enter on "Outgoing": keys end on Outgoing's heading only.
Checks: R5 superseding · Lessons: 20

**F13 — A folded group**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: fold "Outgoing" by its heading ("▸ Outgoing · 1"). Jump still "Outgoing 1", live. Press it. → Opens ("▾"), runs, white. Fold "From other squadrons"; press its jump. → Block opens; "▸ View only" inside stays folded. Leave Admin and return / pick a squadron and back: RECORD whether the group stays open as after his own press. With `cinc` typed and "Outgoing" folded during the search, press the jump → opens; clear the search → RECORD open or folded (SHOW HIM: a jump's opening counts as his own press).
**And measure:** each jump's own box before and after the press that opens a fold — on the phone and the desktop it must not move under the finger.
Checks: R6, D3086, D687, `[MSQ-S2-U6-LEADS]` item 6 · Lessons: 17, 27

**F14 — A row open and changed, then every jump**
Signed in: Hunter, `jump142` · Size: PC, iP
Set-up: open a People row mid-list, change a field, do not save.
Presses → EXPECTED: press each jump. → Row stays open with its change, no note, nothing saved, Undo in the top bar unchanged (no new step). Come back to the row: change still there. The same with the open row under Outgoing while "Outgoing" is pressed: heading stops at the line, open row whole under it.
Checks: R6, R11, D2821 · Lessons: 3, 4

**F15 — Less motion**
Signed in: Hunter, `jump142` · Size: PC, iP, with "reduce motion" on
Presses → EXPECTED: press each jump. → Page there at once, no glide; white at the press, stands a second, goes with no fade. Hold rules as F09.
Checks: R5 · Lessons: 22

**F16 — A jump pressed from another Admin page**
Signed in: Hunter, `jump142` · Size: PC, SIDE
Presses → EXPECTED: on Squadrons, Squadron config and Data in turn, press "Incoming". → Users opens, then the run, "Incoming" lit, white. Press a grey jump from another page (F22). → nothing. Press "People" from Data when Users was left scrolled to its foot. → RECORD where the page ends and that People's heading stands at the line.
Then with work left open: (a) on Users open a row and change it, press "Squadrons", press jump "Outgoing". → the row and its change are exactly as they are after pressing the "Users" entry instead (walk both, side by side; RECORD any note). (b) On Squadrons start "+ New squadron" (Saber), type a number, press a jump, press "Squadrons" again. → the form as it is after going to Users by its entry.
Checks: D3104, D2825 · Lessons: 10, 12

**F17 — A jump while the list still glides (his iPhone only)**
Size: iP in the test browser as far as it goes; the real thing on his look
Presses → EXPECTED: flick, and tap "Incoming" while it glides. → RECORD in WebKit. Named for his iPhone: the first tap only stops the glide.
Checks: "For the readers" · Lessons: 6, 21

## C. The lit jump after a draw with no scroll

**F18 — The state table**
One row a state, one column a reading (which jumps drawn, each grey or live, which lit, each count), on PC and iP, Hunter `jump142`: at the top; mid-list; at the end; a search finding only People; only Outgoing; only the block; only a squadron's fold (`mako`); nobody; a tick emptying Incoming; Add form open; a row open; another Admin page open; the first Admin screen (phone). Each cell is checked in F19–F27 or here.
Lessons: 1

**F19 — Folding by hand under a lit jump**
Signed in: Hunter, `jump142` · Size: PC
Presses → EXPECTED: scroll so "Outgoing" is lit by place near the end. Fold "Outgoing", then "Incoming", by their headings. → Page shortens with no wheel; the lit jump is judged again at once by where the headings now stand — RECORD it; never a jump whose heading is off the line's side wrongly, never two lit, never none while a live jump exists. Unfold. → back.
Checks: R7 "judged after every draw" · Lessons: 17

**F20 — A row opened and closed near the foot**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: at the very end ("From other squadrons" lit), open Cinch's row under Outgoing. → Page grows; it is no longer at its end; lit jump judged again (RECORD). Close it. → as before. With "Incoming" held by a press, open and close a row: still "Incoming" unless the page itself scrolled (RECORD whether the browser moved it).
Checks: R7 · Lessons: 17

**F21 — A search, typed while scrolled, and cleared**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED
1. At the top type `hun`. → People live and lit; Outgoing, Incoming, From other squadrons grey where they stand, same order, same counts, none moved (boxes measured: 0px). Picture beside `j6-*-search`, `s2-06`.
2. Press each grey jump by mouse, finger, and Enter. → Nothing: no scroll, no lit change, no white, no fold opened.
3. Clear. → all live; lit by place.
4. Scrolled to the foot with "From other squadrons" lit, press the stuck search box and type `hun`. → The matching row is in sight without a scroll by him (RECORD where the page stands); lit jump is a live one; band still whole.
5. Scrolled mid-list type `zzqq`. → "Nobody matches." in sight, every jump grey, none lit (`s2-07`).
6. Scrolled mid-list, type one space. → Nothing on the page changes and **the page does not move** (scroll position measured before and after the keystroke); a held jump stays lit.
Checks: R9, D687, D2652 · Lessons: 3, 5, 27

**F22 — A search left typed, seen from another Admin page**
Signed in: Hunter, `jump142` · Size: PC
Presses → EXPECTED: on Users type `cinc`; press "Squadrons". → RECORD the list under "Users": which jumps are grey there, with the search out of sight. Press grey "People". → RECORD (nothing happens, and nothing on screen says why). Press "Outgoing". → Users opens with the search still typed, runs. SHOW HIM the picture of the grey list on Squadrons.
Checks: D3104, R9 — a case no reading names · Lessons: 10, 33

**F23 — A press, then a search that hides the pressed group**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: press "Incoming" (lit). Type `hun`. → "Incoming" grey, not lit; "People" lit. Clear. → "Incoming" is **not** lit again by the old press; the place decides.
Checks: R7 point 2 · Lessons: 16

**F24 — Filter ticks**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: tick Personnel (empties Outgoing and Incoming). → Their headings keep their whole counts with "Nobody matches." under each; their jumps stay live with the same counts; pressing one runs to it. "Filter · 1" lit. Clear by "Clear all" and by the Showing line's "Clear". → lit jump judged again each time.
Checks: R9, D3085 · Lessons: 17

**F25 — The Add form opened and closed under a lit jump**
Signed in: Hunter, `jump142` · Size: PC
Presses → EXPECTED: mid-list with "Incoming" held, press "+ Add a person". → Page to its top (a real scroll): hold ends, "People" lit. Cancel. → still at top, "People". On iP: form open, jumps still there, "+ Add a person" gone, jumps → form 10px.
Checks: D3102, R4, R7 · Lessons: 17

**F26 — An Undo that removes a group**
Signed in: Hunter, `world` · Size: PC, iP
Set-up: post Cinch out through the Leave War's posting sheet (Overseas Sqn, 4 Jan 27); back to Users.
Presses → EXPECTED: press "Outgoing" (lit, at the end). Press Undo in the top bar. → RECORD first whether Undo stays on Users or leaves the page. If it stays: "Outgoing" heading and jump gone, the rest closed up, lit jump judged again, no white left behind; phone: three jumps, equal. **Measure the column:** RECORD how far Squadrons, Squadron config and Data moved when the jump left (a jump is 30px) — SHOW HIM (entries moving with no press of his on the column). Redo. → back, counts right.
Checks: R1, R7, D687 · Lessons: 27, 29

**F27 — The day passing with the page open (a stand-in: the browser's clock moved)**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: press "Incoming" (Basher, post-in 14 Dec; lit). Move the clock to 00:00:01 of 14 Dec, bring the page to the front, do not reload. → Basher on People; "People · 60"; no Incoming heading, no Incoming jump; nothing lit that is not on the page; lit jump by place; phone's three jumps equal. Then to 4 Jan 27. → Cinch gone from Outgoing; two jumps (`s2-08`), People and From other squadrons. Reopen the page on the new day: the same.
Checks: R1, R7, D3081 · Lessons: 29

**F28 — A reload and the browser's Back while scrolled**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: scroll to the end; reload. → RECORD where the page comes back. If the browser restores the scroll: band stuck with its hairline from the first frame, the lit jump the place's (not "People"), nothing of the list above the band in the first frames (film the first second).
Checks: R7, D1518 · Lessons: 10, 22

## D. The left column

**F29 — The column at his window, a fifth entry drawn in**
Signed in: Hunter, `jump142` · Size: PC
Presses → EXPECTED: column top stays about 71px at the top, mid and end of Users. The walker's instrument adds a fifth entry of the same size (a stand-in for the bell section's "Display"; not a road). → still whole in the room with no inner scroll (measured: about 502 in 517). Remove it.
Checks: R3 · Lessons: 31

**F30 — A window shorter than the column**
Signed in: Hunter, `jump142` · Size: SHORT, PC150, SIDE; heights 460, 461, 487, 402 and one giving a fractional height
Presses → EXPECTED: column scrolls inside itself; "Data" reachable by wheel and by Tab; at the column's own end the wheel does not jam; RECORD whether the page then scrolls. At the page's very end the column's top is still under the bar, never pushed up behind it. Nothing of the page shows through or beside the column (the sweep's "see-through" points at PC: confirm by eye nothing scrolls behind). SHOW HIM a picture of the cut foot.
Checks: R3, D1518 · Lessons: 15, 31

**F31 — Tab through the column**
Signed in: Hunter, `jump142` · Size: PC, SHORT, SIDE (a keyboard on WebKit)
Presses → EXPECTED: Tab from the top bar. → Order: Users, People, Outgoing, Incoming, From other squadrons, Squadrons, Squadron config, Data, then the page. Each focus ring whole, none cut at the column's sides or its scroll edge. With `hun` typed: the grey jumps are still stopped on (SHOW HIM — four extra stops that do nothing). On Squadrons: the same four stops. The page itself does not jump as Tab moves inside the column.
Checks: R3, R10, Pass B reading 1 · Lessons: 14

**F32 — The Users entry's looks**
Signed in: Hunter, `world` with a request waiting (an unused sign-in asks 142 on the sign-in screen) · Size: PC
Presses → EXPECTED: the entry shows its badge and "1 waiting for access"; the list under it whole; the card the same height as without the badge (measured). Lit look drawn once: one fill, one accent edge, on the card — not a second inside it. Hover the entry, hover a jump: RECORD (no hover look on a jump was built). Press the entry's middle, its icon, its "›": each opens Users, never a jump. Open Squadrons: the card not lit, the list plain, the request still new (the bell not cleared by the list standing).
Checks: decision 3, D216/D227 · Lessons: 9, 22

**F33 — The phone on its side**
Signed in: Hunter, `jump142` · Size: SIDE
Presses → EXPECTED: desktop's layout: column with the list, scrolling inside itself; top row stuck as on a desktop; no row of jumps under the search. Press each jump (some after scrolling the column to reach them). → runs; the column's own scroll does not end a hold.
Checks: R3 · Lessons: 24

**F34 — The window drawn across 821px while scrolled**
Signed in: Hunter, `jump142` · Size: PC narrowed 900 → 822 → 821 → 820 → 700 and back, at mid-list with "Incoming" held
Presses → EXPECTED: at every width exactly one set of jumps: the column's list from 821, the phone's row below; never both, never neither while Users is open. The hold is dropped at the change (RECORD the lit jump after). Band and pad follow the layout: a press of "People" right after each change stops its heading at that layout's line. The top bar wrapping to two rows while narrowing: column, band and hairline move down with it, no gap, no overlap. At 820 and below with Users not drilled: RECORD what shows.
Checks: R2, R7 · Lessons: 11, 24

**F35 — The zoom changed while he is on the page**
Signed in: Hunter, `jump142` · Size: PC, Ctrl + and − through 67% … 200% at mid-list with the band stuck
Presses → EXPECTED: at each step: band whole, hairline shown, nothing leaking; the pad right (press "People": stops at the line); at 200% the phone's row appears with the look that fits; back down the column's list returns.
Checks: D1518, R4 · Lessons: 11, 15

## E. What stays put, and what shows behind it

**F36 — The leak look: slow, flicked, every zoom**
Signed in: Hunter, `jump142` · Size: iP, iP125, iP150, iP200, SE, SE150, SE200, PC67, PC, PC150, PC200, W2560
Presses → EXPECTED: at rest; a slow drag through the whole page; a flick to the foot and back; a pinch part-way down, fingers drifting, pictured mid-pinch. → Never a row, a heading or an edge of the list between the bar and the band, through it, beside it (left and right edges of the card) or between the two pinned rows. Hairline only while stuck. At rest the "‹ USERS" head whole and its arrow answers. Run the sweep, the pinch and the band probe as well; the flick's spring at the foot is marked "his iPhone only".
Checks: D1518, D1519, D1873 · Lessons: 2, 13, 15, 24

**F37 — States the sweep never had**
Signed in: Hunter, `jump142` · Size: iP, SE200, PC, PC150
Presses → EXPECTED, each scrolled slowly through the sticking point and on: (a) the Add form open (the band's foot 2px different at rest: look for a sliver as it sticks); (b) Filter panel opened at the top, then scrolled until stuck; (c) a row open just under the band; (d) the landing's ringed row passing under the band; (e) a search typed; (f) the two-row and one-to-a-row looks. → No leak in any; the hairline right in each.
Checks: D1518 · Lessons: 15

**F38 — A mouse press on a jump, then the Space bar**
Signed in: Hunter, `jump142` · Size: PC, PC200
Presses → EXPECTED (the build brief's case: "the page moves down, no group folds"): from the top, click "Incoming" with the mouse; when at rest press Space; press Space again. → RECORD exactly: what each Space does (pages down, presses the jump again, moves the keys, folds "Incoming"). A group folded by the Space bar after a mouse press is a fault.
Then by the keys: Tab to "Incoming", Enter. → keys on Incoming's fold button, no ring-less surprise; the run not cut short; next Tab inside that group. Space on "People". → keys on "People · 59" itself: RECORD whether the heading wears a focus ring (SHOW HIM).
Checks: R10 · Lessons: 14, 23

**F39 — Things that open over or under the band**
Signed in: Hunter, `jump142` · Size: PC, iP
Presses → EXPECTED: (a) open an archived man's row and its "Post in" calendar, scroll so it meets the band. → calendar goes under the band, never over it. (b) Open a row whose top is just under the band and press its Role box / "What each role allows". → what opens is not hidden under the band. (c) Press the half of a row showing below the band. → RECORD whether its first boxes end under the band. (d) Passing notes ("…row changed…") while stuck: readable, not under the band. (e) Click the blank parts of the band — between Filter and "+ Add a person", the strip above the row, the 12px under it, on the phone the 8px between the two rows. → nothing behind opens, no row lights under the pointer.
Checks: D1518 · Lessons: 4, 5

**F40 — The Filter panel while pinned**
Signed in: Hunter, `jump142` · Size: SE, SE150, SE200, iP200, PC150, PC200; then with the stand-in keys up
Presses → EXPECTED: open at the top and when stuck. → panel never past the visible foot (8px clear); scrolls inside itself where needed; every tick and "Clear all" reached by finger and by Tab; with keys up the same. On a phone it hangs over the row of jumps (SHOW HIM). Tab through its ticks with the page mid-list: **the page does not move** (scroll measured after each Tab). Press a jump on the desktop with the panel open. → panel closes and the run goes. Turn the phone with it open: RECORD.
Checks: R8, `[MSQ-S2-FILTER-CLIPPED]` · Lessons: 5, 14, 19

**F41 — A band in the top bar**
Signed in: Hunter, `jump142` · Size: PC, iP
Set-up: the "Not saved" band made as the save-band drawing check makes it (a refused save; if that needs a write the app's controls cannot make, name it a stand-in).
Presses → EXPECTED: with Users mid-list. → column, band and hairline move down with the bar in the same frame; no gap showing rows, no overlap. Press "People". → stops under the taller bar. Retry clears it: everything back.
Checks: R3, D1518 · Lessons: 24

**F42 — The 18px, the button, the form**
Signed in: Hunter, `jump142` · Size: PC, iP, SE, iP150
Presses → EXPECTED: at rest: first line under the top row 18px from its foot (both devices); phone button full width, 36 high, 8px under the jumps; form open 10px under. Compare the drawing check's 12 named differences by eye beside `s2-02`, `j6-p-149`, `j6-p-mid`: SHOW HIM each.
Checks: D3006, D1494 · Lessons: 8, 9

## F. Every road onto the pad, and where it must be gone

**F43 — Tab into the stuck row**
Signed in: Hunter, `jump142` · Size: PC, PC200, SIDE
Presses → EXPECTED: mid-list, press a row, then Shift+Tab back up until the keys reach "+ Add a person", Filter, the search box; and Tab down from the column's "Data". → **The page does not move** when the keys land on a stuck control (scroll measured at each stop); a held jump stays lit. Any jump of the page here is a fault.
Checks: R5, R10 · Lessons: 14, 26

**F44 — Tab down the rows**
Signed in: Hunter, `jump142` · Size: PC, PC200
Presses → EXPECTED: Tab through twenty rows and each group's heading. → No focused control ever hidden under the band or the phone's pinned rows; ring whole.
Checks: R10 · Lessons: 5, 14

**F45 — A bell line's landing**
Signed in: Hunter, `jump142`; and Saber · Size: PC, iP
Set-up: bell lines made by the app: a posting line for Cinch (Outgoing), one for Basher (Incoming), a "Given View of 142" for Kestrel (View only), a man under a squadron's fold, an archived man.
Presses → EXPECTED: tap each from another page, from Users at its foot, and from Admin → Squadrons. → Users opens; the man's row ringed, in sight and clear of the band (the ring whole, not under it). Lit: Outgoing / Incoming / "From other squadrons" (View only opened for Kestrel) held; under a squadron's fold or the Archived fold — no hold, the place decides, any earlier hold dropped. No heading turns white. A landing during a run to "People": the landing's jump only, People never white. After a landing, wheel: place decides. Picture beside `s2-34-*-lands`.
Checks: R7, D2730 Q4 · Lessons: 5, 12

**F46 — The keys' lift on a phone (stand-in keyboard)**
Signed in: Hunter, `jump142` · Size: iP, SE, iP150
Presses → EXPECTED: Add form's boxes and an opened row's boxes, each tapped (found by searching the code for every box). → focused box above the keys and below the pinned rows. SE200: 20px of room — named for his iPhone, not a fault. Real keys and Safari's own pan: his iPhone only.
Checks: R5, Pass 0 §8 answer 5 · Lessons: 6, 14, 21

**F47 — Where the pad must be gone**
Signed in: Hunter, then others · Size: PC, iP
Presses → EXPECTED: from Users scrolled and stuck, go to each of: Squadrons, Squadron config, Data; the phone's first Admin screen; Edit Schedule, the Board, Quals, the Leave War, Inputs; the member view by the name badge; sign out to the sign-in screen and in as Ranger. → On each the instrument reads no stopping pad on the root; a control reached by Tab low on Quals and the Leave War stops where it did before U6; the phone keyboard walk on one other page as before. Back on Users: pad back, right for the layout.
Checks: R5 "held to Admin → Users" · Lessons: 10, 12

**F48 — The member view and sign-out**
Signed in: Hunter · Size: PC
Presses → EXPECTED: on Users with "Incoming" held, switch to the member view. → View-only Sched, no Admin, no list anywhere. Switch back. → still View-only Sched. Open Admin. → Users fresh, "People" lit, no old hold, no old search. Sign out, sign in as Kestrel. → nothing of Hunter's page.
Checks: R7 point 0, the security reader's cases · Lessons: 10

## G. The phone's looks

**F49 — Each look at each zoom**
Signed in: Hunter, `jump142` · Size: iP, iP125, iP150, iP200, SE, SE125, SE150, SE200, PC200
Presses → EXPECTED (the test browser's font is Arial — say so): iP equal with counts; iP125 words alone; iP150 two rows of two with counts; iP200 two rows without; SE200 one to a row with counts. All four always in sight, none cut, no sideways slide, page never wider than the screen. Beside `s2-11-p-375-*`, `c70-wrap-z150`, `c70-wrap-z200`. In each look press each jump: heading stops under the taller band (127 / 195). SHOW HIM: counts all-or-none in a look; one to a row keeping counts; SE200's band 195 of 334. The fit in Apple's font: his iPhone only.
Checks: D3302, D2730 Q2, R4 · Lessons: 9, 11

**F50 — Three and two jumps in the narrow looks**
Signed in: Mako (three jumps), Saber on 142 in `world` (two) · Size: iP150, iP200, SE200
Presses → EXPECTED: three: RECORD — two rows, the third under the first (SHOW HIM, not drawn). Two: RECORD. Nothing cut.
Checks: Pass C1 readings 3, 4 · Lessons: 25

**F51 — A count that changes the look**
Signed in: Kestrel, `cards` (149, "People · 9") · Size: SE, and SE narrowed to the equal look's edge
Presses → EXPECTED: add one person through "+ Add a person" (callsign `Walkone`). → "People · 10", jump "People 10"; the look judged again at once (RECORD before and after), no jump cut, nothing wider than the screen. Archive him again.
Checks: R4 · Lessons: 25

**F52 — The phone turned**
Signed in: Hunter, `jump142` · Size: iP ↔ SIDE, with "Incoming" held, then with the Add form open, then with a row open and changed
Presses → EXPECTED: each turn: one set of jumps only; look right; typing in the form and the row's change kept; band and pad right after the turn.
Checks: R2, R4 · Lessons: 24

## H. His answered leads

**F53 — The Plan line's words**
Signed in: Saber · Size: PC, iP
Presses → EXPECTED: on 142, open Kestrel's short row, pick Plan. → under it exactly: "Full access to 142, every page, except making its admins, changing their sign-ins or who has Plan." On 149 and 150 the number follows. On a phone it wraps inside the row, nothing cut. Hunter (a Plan holder, not 149's admin) on 149: RECORD the line he gets instead. Read each sibling line in that row as its reader.
Checks: D3097 · Lessons: 33

**F54 — A cleared search brings the open row into view**
Signed in: Hunter, `jump142` · Size: PC, iP, SE200
Set-up: open "▸ 149", open Kestrel's short row there, pick a line, do not save.
Presses → EXPECTED: type `kes` (the open row follows him into "View only", pick kept). Clear it by: (a) Backspace; (b) select all, Delete; (c) the box's own ✕; (d) select all, type one space; (e) Escape with the keys in the box. → (a)–(d): the open row is whole in sight, under the pinned part, pick kept. (e) RECORD: does Escape clear the search, close the row, or both — and what is lost. On SE200 the row may be taller than the room: RECORD which end shows and whether Save is in sight. Controls: no row open → nothing moves; search shortened but not cleared → nothing moves; row already in sight → nothing moves. Also with an archived man's row open, and with a row under Outgoing.
Checks: D3098, D3084, Pass E reading 5 · Lessons: 5, 16

**F55 — "People · 0"**
Signed in: Mako, `cards` · Size: PC, iP
Presses → EXPECTED: "People · 0", its two column heads (SIGN-IN, ROSTER), nothing under them, no empty band, then Outgoing with Mako's row straight after. No "Nobody matches." anywhere. Beside `c71-keep-*`. Tick a Filter tick. → "Nobody matches." under the heads. Clear. → gone. Type `zzqq`. → the page's one "Nobody matches.", People not drawn. Jump "People 0": live, pressed, runs.
Then the stand-in clock to 4 Jan 27, Saber picks 150: RECORD the page with no man at all (SHOW HIM: heads kept over nothing) and whether 142's page still has a "150" heading and what it counts.
Checks: D3099, D3303, D3094 · Lessons: 9, 29

**F56 — Counts as of today, both pages**
Signed in: Hunter, Saber, Kestrel, `cards` · Size: PC, iP
Presses → EXPECTED: Admin → Squadrons: 149 "… · 9 people". 142's Users foot: "▸ 149 · 9 people"; opened "▾ 149 · 9 people" listing ten names, Heron alone tagged "posting in 14 Dec" in the app's amber tag; RECORD the gap before the tag (card `c72-a-open-*` drew it touching — SHOW HIM). Type `her`: heading still "· 9 people". Tick Pilots: still 9. 150: Mako leaving still counts — "150 · 1 person". Kestrel's own 149: "People · 9", "Incoming · 1". Stand-in clock to 14 Dec, page open: 10 on both pages, tag gone, without a reload; and again on reopening.
Then read every other place that counts a squadron's people (the Schedules menu, ALL AVAIL, the Leave War's manpower): RECORD each beside these two.
Checks: D3100, D3128, D2328 · Lessons: 25, 29, 32

**F57 — A Save refused: his own Undo standing in for another admin**
Signed in: Saber on 142, `world` · Size: PC, iP
Set-up: open "▸ 149", Osprey's row, pick View, Save (an Undo step now exists).
Presses → EXPECTED
(a) Open Osprey's row again, pick Plan; press Undo in the top bar. → row still open, pick kept, no note. Save. → nothing saved, row closes, note: "Osprey's row changed while it was open, so nothing was saved. Open it again." Osprey holds None of 142 (re-read the block). SHOW HIM (his own Undo counts).
(b) Other side: Undo first, watch the row follow to None, then pick View, Save. → RECORD: refused with the same note as built. SHOW HIM (a pick made after a change he saw).
(c) Undo, pick nothing, Save. → RECORD: the note, though nothing would be sent. SHOW HIM.
(d) Undo then Redo, then Save the pick. → RECORD.
(e) After each refusal: open the row again, pick, Save. → saves, no note.
Checks: D3101 and its three readings · Lessons: 16, 32

**F58 — No false refusal**
Signed in: Saber on 142, `world` · Size: PC
Presses → EXPECTED: open Osprey's short row, pick View, then with nobody changing him: open and close "▸ 150"; type and clear `mako`; tick and clear a Filter tick; press each jump; open and close the Filter panel; scroll top to foot; change another man (open? — no: one row at a time; instead press Undo of an unrelated earlier step about a different man). Save. → View saved, no note, each time (a fresh open for each).
Then the stand-in clock past midnight with the row open, nobody changed: Save → RECORD.
Checks: D3101 · Lessons: 16

**F59 — A change to a line the short row does not show**
Signed in: Saber, `world` · Size: PC
Set-up: pick 150, give Osprey View of 150, Save; pick 142.
Presses → EXPECTED: open Osprey's row under "▾ 149", pick View; press Undo (takes his View of 150 back). → RECORD: does the Undo take the page to 150 and close the row, or leave it open. If open: Save → nothing saved, the note, his View of 150 as the Undo left it.
**Cannot be walked:** card 66's own case — another admin changing him unseen — needs two admins at once. Named; the build's own tests hold it.
Checks: D3101 reading 2 · Lessons: 32

**F60 — One press finding two pieces of open work changed (the open reading)**
Signed in: Hunter, `jump142` · Size: PC
Set-up: open Basher's row under Incoming (post-in 14 Dec) and change it; open "+ Add a person" beside it with a callsign typed, Post in not set. Stand-in clock to 00:00:01 of 14 Dec, no reload, nothing pressed.
Presses → EXPECTED, both sides, each from a fresh set-up — SHOW HIM: (i) press Save on the row; (ii) press "Add person". → RECORD every note said at that one press and what happens to the other piece (the row's "changed while it was open" note; the form's "It is a new day, so Post in now shows today. Check it, then press Add person again.").
A request answered elsewhere beside an open row needs two admins: cannot be walked.
Checks: D2730's open reading · Lessons: 29, 32

## I. What one squadron's admin is told about another's man

**F61 — The list's counts are only ever the page he may open**
Signed in: Hunter, Kestrel, Mako, Saber, `cards` · Size: PC, SIDE
Presses → EXPECTED: for each, on Squadrons, on Squadron config and on Data (Users hidden), pick each squadron the Schedules menu offers. After each pick read the list under "Users", then press "Users" and read the headings. → The list always equals the Users page he then gets — never another squadron's Outgoing or Incoming count. For a View holder (Hunter picking 150; Kestrel picking 142) the list stays his home's. **RECORD and SHOW HIM:** Hunter with 150 picked on Squadron config — the pane says it is 150's set-up while the list beside it counts 142's people; nothing says whose the counts are.
Ranger and Osprey (members): no Admin, no list, by any road in the app.
Checks: D1411, D2956, the security reader's cases · Lessons: 1, 33

**F62 — The fold's tag and count, read as each viewer**
Signed in: Mako (no right over 149), Hunter (Plan of 149), Kestrel on 149, `cards` · Size: PC, iP
Presses → EXPECTED: on Mako's 150 page open "▸ 149 · 9 people". → Heron listed, tagged "posting in 14 Dec". SHOW HIM: an admin with no right over 149 is told the day a man joins it. Search `her` from 150: the same row and tag. In "▾ 150" on 142's page Mako (leaving 4 Jan) wears no tag; a man who holds a right on this page and is arriving in his own squadron wears none in "From other squadrons" (make one: Kestrel archives and restores a View holder of 142 with a later post-in — RECORD his row in the block and in his fold). Nowhere does the column's list, a heading or a tag tell more about another squadron's man than these.
Checks: D3128, Pass E reading 1 · Lessons: 32, 33

---

## The lessons of §7.11 → where each is covered

1. F18 (the table), F05, F06, F61.
2. F02, F36.
3. F01, F07, F14, F21.
4. F09, F14, F39.
5. F07, F21, F39, F44, F45, F54.
6. F17, F46; the spring, real keys, Apple's font named for his iPhone (F36, F49).
7. Cannot apply: nothing here is steered frame by frame against the phone's motion — the run is the browser's own.
8. F01, F02, F42, F49, F55, F56.
9. F32, F42, F49, F55.
10. F16, F22, F28, F47, F48.
11. F08, F34, F35, F49.
12. F01, F03, F04, F16, F45, F47.
13. F36.
14. F31, F38, F40, F43, F44, F46.
15. F30, F35, F36, F37.
16. F23, F54, F57, F58.
17. F01, F13, F19, F20, F24, F25.
18. Cannot apply: nothing prints or downloads.
19. F01, F02, F40.
20. F09, F10, F12.
21. F17, F46.
22. F07, F11, F15, F28, F32.
23. F38.
23b. F42 (side-by-side boxes in the top row and the row of jumps measured at a phone's width).
24. F33, F34, F36, F41, F52.
25. F05, F06, F50, F51, F56.
26. F43 (what he pressed stays under the hand), F13.
27. F03, F13, F21, F26.
28. F02.
29. F27, F55, F56, F60.
30. F02 and every phone scenario (two pictures a tap).
31. F29, F30.
32. F10, F11, F56, F57, F59, F60, F62.
33. F22, F53, F61, F62.
