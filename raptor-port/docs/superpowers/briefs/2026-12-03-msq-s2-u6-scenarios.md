Model: Opus 5.5 (claude-opus-5-5) — the host's fresh helper that combined the lists (chat 235's night, 3 Dec 26). I read,
whole: the evidence sheet, the walk brief, the scenario brief, Astra's list (A01–A50) and Fable's list (F01–F62); the
checklist's steps and the order's §7.0, §7.0a and §7.11 heads; U5's combined list (its form); the build brief's R1 and its
"For the readers" lines on the keys; the build report's top-row table (every size and zoom). I checked every world on
the frozen build (below), every search string against 142's 61 callsigns (`engine/people.ts`), 149's ten and the
sign-ins, and the `?savefail` switch (`storage/boot.ts`, his D1666). I wrote no scenario of my own beyond the merges; where
the two lists disagree the settlement is in "Clashes" at the end.

**Note for the host (reads owed, blindness):** Astra's list says two exposure limits: the supplied copy still held U6
build/night handoff blocks, and an allowed U5 read ran into the first eleven steps of U5's opening scenario (excluded
from its reasoning, it says). Fable says it opened no handoff block, no other list and not the evidence sheet. Whether
Astra's design counts as blind is the host's to record (the reads-owed list).

# U6 walk: one combined list (Astra = A, Fable = F)

## Rules for the walkers

- **Sizes** (each walker's own, the walk brief): **PC** = Chromium *started* at 1.25, window 1536×730, nothing emulated.
  **PC150 / PC200** = started at 1.875 / 2.5 (PC200 draws the phone's layout). **PC67** = PC zoomed out to 67%.
  **W2560** = a 2560-wide window. **SHORT** = PC with the window 1536×460, and neighbouring heights 461, 487 and one
  giving a fractional page height. **N822 / N830 / M1024** = 822, 830, 1024 wide. **iP** = WebKit 402×874 ×3, touch.
  **iP125 / iP150 / iP200** = the window divided by the zoom, the density times it (a stand-in for Safari's page zoom —
  say so). **SIDE** = WebKit 874×402 (the desktop's layout). **SE** = WebKit 375×667 ×2; **SE125 / SE150 / SE200** the
  same way. Every test browser here draws Arial: a fit is Arial's, his iPhone draws Apple's wider letters — say so on
  every fit.
- **The worlds** (staged by presses on the frozen build and checked, 3 Dec 26 — the walk brief names your copies). Lay
  each with `layWorld` into a fresh context; after each load, re-read the headings below before any step. A drawing's
  example numbers are never the expected ones.

| World · page (viewer) | Top to bottom under the top row, no search, no tick | Jumps (desktop list / phone row) |
|---|---|---|
| `world` · 142 (Hunter, Saber) | "Waiting for access" ("Nobody is waiting for access."); "People · 61"; "▾ From other squadrons" (no count) with "Nobody from another squadron plans or views 142."; "▸ 149 · 10 people", "▸ 150 · 1 person" | People 61 lit · From other squadrons 0 / People 61 · Others 0 |
| `world` · 149 (Kestrel, Saber) | "People · 10"; "▾ From other squadrons · 3" (Hunter, Saber, "▸ View only · 1 person" Ranger); "▸ 142 · 61 people", "▸ 150 · 1 person" | People 10 · From other squadrons 3 |
| `world` · 150 (Mako, Saber) | "People · 1" (Mako); "▾ From other squadrons · 4" (Kestrel "also plans 150", Saber, "▸ View only · 2 people" Hunter, Ranger); "▸ 142 · 61 people", "▸ 149 · 10 people" | People 1 · From other squadrons 4 |
| `jump142` · 142 (Hunter) | "People · 59"; "▾ Outgoing · 1" (Cinch, posting out 4 Jan · Overseas Sqn); "▾ Incoming · 1" (Basher, posting in 14 Dec); "▾ From other squadrons · 1" (Kestrel under "▸ View only"); "▸ 149 · 10 people", "▸ 150 · 1 person" | People 59 · Outgoing 1 · Incoming 1 · From other squadrons 1 / … · Others 1 |
| `cards` · 142 (Hunter) | as `jump142`, but "▸ 149 · 9 people" (Heron arriving) | as `jump142` |
| `cards` · 149 (Kestrel) | "People · 9"; "▾ Incoming · 1" (Heron, 14 Dec); "▾ From other squadrons · 3"; "▸ 142 · 60 people", "▸ 150 · 1 person" | People 9 · Incoming 1 · From other squadrons 3 |
| `cards` · 150 (Mako) | "People · 0" with its SIGN-IN and ROSTER heads; "▾ Outgoing · 1" (Mako, "posting out 4 Jan · Overseas Sqn", "you"); "▾ From other squadrons · 4"; "▸ 142 · 60 people", "▸ 149 · 9 people" | People 0 · Outgoing 1 · From other squadrons 4 / … · Others 4 |
| `cards` · Admin → Squadrons (Saber) | "142 · 60 people", "149 · 9 people", "150 · 1 person" | — |

  - **Two differences from the scenario brief, both the kits' own presses (kept, so the worlds match the approved
    drawings and cards):** Kestrel still holds **Plan of 150** (the kit's step 3 looks for him on 150's People, where U5
    moved him) — so 150's block reads "· 4" and Kestrel's row on 149 reads "also plans 150"; and on `world`'s 142 the
    empty block's heading has no count while its jump reads 0 — the build brief's R1 ("the block's reads 0 when nobody
    is in it", D2730): expected, picture it once.
  - Mako's posting sheet said "On 4 Jan: archived, account suspended." (no last-admin hold words).
- **The cast:** Saber (master admin, home 142, `ad`), Hunter (142's admin, Plan of 149, View of 150, `ad2`), Ranger (142's
  member, View of 149 and 150, `us`), Kestrel (149's admin, Plan of 150 in these worlds, View of 142 from `jump142` on,
  `ad9`), Osprey (149's member, `us9`), Mako (150's admin and only man, `mako`). Passwords: the kits' `PASS`.
- **Search strings, checked** (a page matches its own men by callsign or sign-in, other squadrons' men by callsign only):
  `hun` → Hunter (142 People; 149 the block; 150 "View only"); `cinc` → Cinch (142 Outgoing) — **never `cin`** (it finds
  Cinder on People too); `bas`, `bash` → Basher (142 Incoming); `kes` → Kestrel (142 "View only"; 149 People; 150 the
  block); `sab` → Saber; `mako` → Mako; `outlaw` → Outlaw (142 People); `heron` → Heron (149 Incoming, or under "▸ 149")
  — **never `her`** (it finds 142's Basher); `bol` → Bolt (under "▸ 142" on 149's page only); `ad2` → Hunter on 142,
  nobody on 149 or 150; `zzqq` → nobody. A disposable man is a callsign starting "Walk" with a sign-in `wk…@mail` (none
  holds a string above). Re-check a string after any man is added.
- **The walk's day:** the PC's real day, 3 Dec 26 (Singapore). Heron's and Basher's post-in is 14 Dec 26, Cinch's and
  Mako's post-out 4 Jan 27. **The day passing** = the test browser's clock moved with the page left open — a stand-in,
  named so; only where a scenario says so.
- **Press like a person** (the walk brief's traps 1–4): measure the part, press at its middle (`page.mouse.click`,
  `page.touchscreen.tap`); never a driver's click, tap or fill on anything pinned; empty a search by the keys. Every
  phone tap: a picture within about 100 ms of the lift, the pointer left there, then the settled one. What a press
  opens is pictured before anything in it is pressed, with no script scrolling first.
- **The stopping line** = the foot of what is pinned + 8 (about 126 on PC at rest-stuck, about 150 on iP — read it, never
  assume it). "At rest" = the scroll position unchanged over ten frames.
- **Marks:** **SHOW HIM** — a builder's reading (or a case of his words no ruling settles that the designers marked so):
  pictured, never PASS; where a reading is open, both sides pictured ("the reading's case — shown to him"). **RECORD** —
  no ruling, contract line, drawing or "as before U6" gives the answer: write exactly what the screen says, picture it.
- **Not allowed:** the browser's developer tools or a storage write after the world is laid (D2955); the PC's own
  clock. **Not in scope:** a scheduler who is not an admin (D785); anything for a screen reader (D3161, D3162); step KR
  (D2825 — what KR would change is RECORD); Transfer (U7); a "Display" entry in the column; data already stored (D56).
- **Drawings** (their look, never their numbers): `docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` (`s2-02-d-column`,
  `s2-03-*`, `j6-*`, `s2-06*` to `s2-11*`, `s2-34-*-lands`), `docs/mock/2026-12-02-msq-s2-u6-questions/`,
  `docs/mock/2026-12-03-msq-s2-u6-cards/` (`c70-*`, `c71-*`, `c72-*`).
- **Each walker's run is "The split" at the end.** Each scenario names its walkers; where a scenario has parts by size,
  the letter beside each part says whose it is. "If time" = the lowest value on that run: walked last, and a cut is
  named in the report, never silent.

---

## PU-D: the plain-user round on Admin → Users, desktop [F01 + A01 + A02] — D (first)
Signed in: Hunter, `jump142` (steps 1–8); Saber, `world`, 149 then 142 (steps 9–12). Size: PC.
1. Open Admin → left column: "Admin", then Users (lit, in its card), Squadrons, Squadron config, Data; under "Users":
   People 59, Outgoing 1, Incoming 1, From other squadrons 1, "People" lit. Picture beside `s2-02-d-column`.
2. Wheel slowly to the foot and back → the column never moves; search, Filter and "+ Add a person" stay under the top
   bar in a band about 61px, a hairline under it only once stuck. Lit jump: People, then over the last screenful
   Outgoing, Incoming, "From other squadrons" at the very end; the same steps backwards.
3. Press each jump from the top → that jump lit at once, the page runs, its heading white about a second, then grey.
4. Open a man's row mid-list, change nothing; close it by Cancel, by pressing the row again, by Escape → opens and
   closes as before U6; no jump changes except by place.
5. Filter: open, tick Pilots, "Clear all"; close by Filter, a press outside, Escape (focus back on Filter) → the
   column's counts never change.
6. Type `hun`, clear it by the keys → as J20.
7. Press "+ Add a person" mid-list → the page to its top, the form 10 under the row, the keys in Callsign. Cancel → the
   button back.
8. The bell, the Schedules menu, the name badge's menu, History, each opened while scrolled mid-list → each drops fully
   over the band; nothing of the search row shows through or over it.
9. (Saber, `world`, 149: "People · 10", "From other squadrons · 3".) "+ Add a person" → the form opens, its opener goes,
   the callsign box has the keys. Walkone, initials, Pilot, a CAT, no sign-in → "Add person" → "People · 11", the jump
   "People 11", the form cleared for another. Look at his Quals row, his Leave War line from today, Admin → Squadrons
   "149 · 11 people". Back: Walktwo with sign-in `wktwo@mail` and a Post in a day ahead → Role offered only once a
   sign-in is typed → "Add person and sign-in" → "▾ Incoming · 1" and its jump appear, People stays 11, Squadrons still
   11 today. Sign in as `wktwo@mail`, back as Saber, reload → the same.
10. (142.) Open a row with a sign-in → sign-in, Role, access lines, Save/Cancel. Open and close "What each role allows".
    Change, Cancel, reopen → the saved value. Change and Save → the closed row and a later sign-in show it. Suspend,
    then Enable → row and sign-in agree. Open a man with no sign-in → "Give sign-in" → he has one, no second roster row.
11. Archive a Walk man → "▸ Archived" → his row → "Save name" with a new name → Restore with Post in → each list and its
    jump follow.
12. Delete once → "Tap again to delete <callsign>" and its words; Cancel → nothing deleted.
- EXPECTED throughout: every control that opens also closes; nothing opens out of sight; no sideways scroll.
- Checks: D1557, D3102, D3103, D3104, D2652, R1, R4, R8, R11, D3100. Lessons: 1, 3, 12, 14, 17, 19, 25, 28, 33.

## PU-P: the same round on his iPhone [F02 + A01 + A02, phone] — P (first)
Signed in: Hunter, `jump142` (1–6); Saber, `world` (7–9). Size: iP.
1. Open Admin → the first screen is the list of four entries; no jump anywhere; no list under "Users".
2. Tap Users → "‹ USERS" whole; search and Filter one row; under it People 59 · Outgoing 1 · Incoming 1 · Others 1,
   equal widths, "People" lit; "+ Add a person" full width under them; "Waiting for access" 18 under the button; no
   hairline at rest. Picture beside `j6-p-149`.
3. Drag slowly to the foot; the browser's smooth scroll to the foot and back (the flick's stand-in, named) → search row
   and jumps stay under the bar (band about 93), hairline once stuck; "+ Add a person", Waiting and "‹ USERS" scroll
   away; the lit jump steps as on the desktop. Nothing of the list behind, beside or above the band in any picture.
   Picture beside `j6-p-mid`.
4. Tap each jump; tap a row open and closed (Cancel, the row, a tap on its head); Filter: open, tick, "Clear all",
   close each way; "+ Add a person" at the top, Cancel.
5. Tap "‹" → the first Admin screen, no jumps. Tap Users → the page at its top, "People" lit, no hairline.
6. "+ Add a person" → form 10 under the jumps, jumps kept, button gone; Cancel → button back, full width.
7–9. Saber on `world`: PU-D steps 9, 10 and 12, by taps (Walkthree, `wkthree@mail`), each result pictured.
- Checks: D1557, D2652, D1518, D1281, D3006. Lessons: 2, 3, 14, 17, 19, 25, 28, 30.

---

## A. The other everyday tasks

**J01: waiting requests, both ways of giving access** [A03] — E (PC); Q (iP) if time
Signed in: new applicants at the sign-in screen, then Hunter, `world`, 142.
- Set-up: three requests to 142 from the sign-in screen's "Request access": one for an existing roster man without a
  sign-in, one a new person (Walknova, `wknova@mail`), one to refuse.
- Users → "Waiting for access" above People, with no jump. "Give access" → "On the roster" and "New person"; open each,
  cancel, reopen. Link the first to his roster man → a sign-in, People unchanged. The second by "Add person and give
  access" → one new man and account; People and its jump rise together. Refuse the third → it leaves the list. Each
  applicant's next sign-in; the Admin waiting badge and the Users entry's "n waiting for access" follow. At zero:
  "Nobody is waiting for access." RECORD each note exactly.
- Checks: R1, R11, D1557. Lessons: 1, 3, 12, 14, 17, 25, 33.

**J02: each other Admin page, with the list standing — desktop** [F03 + A04 + A05 + A06] — E
Signed in: Hunter, `jump142` (1–4); Saber (5, 7); Kestrel (6). Size: PC, then SIDE's desktop layout is P's (J31).
1. On Users, pointer on "Squadrons"; picture; press; picture at once → no entry moved (each entry's box before and
   after: 0px); the list still under "Users", none lit; Squadrons lit as the page open.
2. The same for Squadron config and Data, and back to Users each time → 0px each press; back on Users "People" lit.
3. Squadrons: open a squadron, its Place list, "+ New place."; fill, Cancel, reopen → nothing saved. Save a place change
   → "Saved at once. The new place applies from tomorrow." The squadron's place before and after.
4. Squadrons is shorter than the column → the column sets the page's height; nothing cut; no band, hairline or pinned
   row on these pages.
5. Saber: "+ New squadron" (number, place, first admin), Save → it appears once and is pickable. Do not assume Escape
   closes this form — RECORD what it does.
6. Kestrel on Squadrons: the controls and grey reasons he is offered.
7. Squadron config: the heading names the squadron; Section order up/down, reset; Flying-wave order and "Turn off wave
   order" where offered → the schedule after each. "Duty templates…", "Day templates…", "Wave templates…" (titled
   "Flying waves") — pick, new, name, add and remove a role or line, order, times; close each by Done, ✕, a press
   outside and Escape (separate branches) → closes by its rule, the page beneath unmoved. These save as used: Done is
   not Cancel. Once with the column scrolled inside itself (E's SHORT).
8. Data: Old clutter and Edit history — "Anything older than a date", "A specific date", "A date range" → the right date
   control; open and close the calendar, month/year and range choices; the clear button once on a full period → "Tap
   again to clear …"; change the period → disarmed; an empty period → "No old clutter in that period" / "No edits on
   record in that period". Never the second press. The date controls not pushed down by Users' stopping pad.
- EXPECTED throughout: the list present, nothing lit, on every page; each page as on the build before U6.
- Checks: D3104, D687, D1557, R2, R3, R11. Lessons: 3, 4, 5, 12, 14, 16, 17, 19, 23, 27, 29, 33.

**J03: a phone's other Admin pages** [F04 + A04–A06 phone] — Q
Signed in: Hunter, `jump142`. Size: iP; PC200.
- Tap Squadrons, Squadron config, Data from the first screen, "‹" back from each → no jumps on any; no stopping pad
  (J46's read); each page as before U6. J02 steps 3, 7, 8 by taps (one template window, one Data period, one place
  form), each opener and closer pressed. PC200: the same in Chromium.
- Checks: R2, R7 point 0, D1557. Lessons: 12, 17, 19, 28, 30.

---

## B. A press, the run, the hold, the white

**J04: each jump from the top, mid-list and the end — the long page** [F07 + A07 on 142] — D, P
Signed in: Hunter, `jump142`. Size: PC (D); iP (P).
- From each of three starts (top, mid, exact foot), press each of the four jumps — 12 presses a size.
- "People" → its heading stops at the stopping line (±1px), white about a second, then grey over about 0.3 s.
- Outgoing, Incoming, "From other squadrons" → the page runs to its end (they cannot reach the line); the pressed one
  stays lit at the end though the place would light the last group; its heading white; stays visible.
- A press of the jump whose heading already stands at the line → nothing moves; the white still shows, by 1.5 s at the
  latest.
- Each run: the pressed jump lit on every frame; no other flickers lit. Pictures: the press, the stop, the white, the
  fade, beside `s2-03-*-reached`.
- SHOW HIM: one stopping line; the white after rest; the browser's own run length (about 0.2 s WebKit, up to 1.5 s
  Chromium — not the film's 0.6 s).
- Checks: R1, R5, R7, R8, D2652, D2730, D3102, D3103. Lessons: 2, 3, 5, 8, 20, 22, 30, 32.

**J05: each jump on a short page** [F08 + A07 on 149] — D (PC), E (W2560, PC67), P (iP)
Signed in: Kestrel, `cards` (149: People 9, Incoming 1, From other squadrons 3); A07's set-up for D: Saber posts a spare
149 man out on a December date ahead through the Leave War → People 8, "▾ Outgoing · 1", Incoming 1, block 3.
- Where the page does not scroll at all (W2560 or PC67 — say which): "People" lit at rest; press "Incoming" → nothing
  moves, "Incoming" lit, its heading white; turn the wheel → still "Incoming" (SHOW HIM — lit with the page at its top
  until a real scroll, which this page cannot make).
- Where it scrolls a little: each jump from top, middle and foot; RECORD the lit jump at 0, half and full travel.
- Checks: R7 point 3, D3103. Lessons: 11, 32.

**J06: the lit jump follows the list with no press** [A08 + F01 step 2] — D (PC), P (iP), E (PC67, W2560)
Signed in: Hunter, `jump142`; Kestrel, `cards` 149. Enter Users fresh (no hold); folds closed, then the squadron folds
open.
- Scroll slowly top to foot → the lit jump follows the heading at the stopping line, then steps on through the last
  screenful so "From other squadrons" is lit at the foot; back → the reverse, same order. Picture both sides of each
  change, a heading still below the line included. Never "People" lit while the screen shows the last groups.
- Do not use the drawings' remaining-scroll figures. SHOW HIM: what "in view" means near the end.
- Checks: R7, D3103. Lessons: 1, 2, 5, 11, 20, 22, 32.

**J07: what ends a settled hold, and what does not** [F09 + A12] — D, P
Signed in: Hunter, `jump142`. Set-up each time: press "Incoming", wait for the white to go.
- Each from a fresh press, "Incoming" still lit after: (a) a press on an empty part of the page; (b) open a row; (c)
  press the search box — the page must not move (measure); (d) press Filter; (e) a wheel at the page's end that moves
  nothing; (f) Tab once; (g) hover the column; (h) type a search that still includes Incoming (`bas`).
- Then (i) one wheel notch up; (j) drag the scrollbar (D); (k) Page Up (D); (l) Ctrl+F for a callsign off screen (D) →
  the place decides each time. Repeat (a)–(i) after a bell landing holds a group (J42's set-up).
- Picture the page position beside the light every time (a browser scroll is not "nothing moved").
- SHOW HIM: both sides of the hold's exact end.
- Checks: R7 point 2, D3103. Lessons: 1, 3, 4, 17, 20, 22, 26, 32.

**J08: his own scroll, or a nested control, during the run** [F10 + A13] — D (PC), E (PC200), P (finger)
Signed in: Hunter, `jump142`. From the top press "From other squadrons" (the run about 1 s at PC).
- Mid-run: (a) one wheel notch up; (b) Page Up; (c) P: a finger drag on the list → the hold ends at once, the place
  decides, no white later from the cut run.
- (d) grab and drag the scrollbar against the run → RECORD whether the jump stays lit while dragging and what is lit
  on letting go.
- (e) a wheel over the left column, over the open Filter panel; arrows inside a text box or select; Space on a button →
  still lit (not page scrolls).
- (f) the reading's case, both sides — SHOW HIM: at the page's end press "Incoming" and turn the wheel within the first
  120 ms (nothing can move) → the build ends the hold; after rest the same wheel leaves it lit.
- Record which action actually moved the page. Checks: R5, R7 point 2, R10, Pass B reading 6. Lessons: 2, 4, 14, 20, 21,
  22, 26, 31, 32.

**J09: a run longer than a second and a half** [F11] — E (PC200, measured 1.5 s); D (PC, every squadron fold and
"▸ Archived" opened so the page is longer) if time
Signed in: Hunter, `jump142`. From the very foot press "People"; from the very top press "From other squadrons"; film.
- Ruled: the pressed jump stays lit until his own scroll; the heading turns white once the page is at rest. RECORD frame
  by frame whether the lit jump changes before the run ends (a change with no hand on the page is a FAIL — R7 "never ends
  because the run has finished") and whether the heading is already white, or grey again, on arrival (SHOW HIM — the
  "never later than 1.5 s" reading).
- Checks: R5, R7. Lessons: 22, 32.

**J10: the newest press or landing owns every later effect** [F12 + A14] — D, P
Signed in: Hunter, `jump142` (and J42's set-up for the landing).
- (a) "From other squadrons", then "People" 200 ms later → only "People" lit, the page ends at People, only People's
  heading white; never two whites. (b) "Outgoing", and inside its white second "Incoming" → Outgoing's white goes at once,
  Incoming's shows; again inside the fade. (c) one jump three times fast → one white, no flicker. (d) by the keys (D):
  Enter on "Incoming", quickly Shift+Tab, Enter on "Outgoing" → the keys end on Outgoing's heading only.
- A jump then a bell landing, a landing then a jump → the newest wins; an old heading never whitens later; an old key
  target never takes the keys.
- Leave Users during a run, come back after its timers would have run → no late white.
- Record first frames through the older run's possible end. Checks: R5, R7, R10. Lessons: 3, 10, 20, 21, 22, 30, 32.

**J11: a folded group reached by its jump** [F13 + A09] — D (PC), P (iP), Q (PC200)
Signed in: Hunter, `jump142`.
- Fold "Outgoing" by its heading ("▸ Outgoing · 1") → its jump still "Outgoing 1", live. Press it → "▾", runs, white;
  never toggles it shut. Press again while open → stays open.
- Fold "From other squadrons"; press its jump → the block opens; "▸ View only" inside stays folded.
- With `cinc` typed and "Outgoing" folded during the search, press its jump → opens; clear the search → RECORD open or
  folded (SHOW HIM: a jump's opening counts as his own press of the heading).
- Leave Admin and return; pick a squadron and back → RECORD whether the group stays open as after his own press.
- Measure each jump's box before, right after and after rest of each press that opens a fold → it must not move under
  the finger; any other movement the opening causes is RECORD with its displacement pictured. Compare with pressing the
  heading itself near the foot.
- Checks: R5, R6, R9, D2652, D3086, D687, `[MSQ-S2-U6-LEADS]` item 6. Lessons: 3, 17, 20, 26, 27, 28, 30, 32.

**J12: a row open and changed, then every jump** [F14 + A10] — D, P
Signed in: Hunter, `jump142` (a whole row); Saber, `cards` 149 (a short row in the block, its copy under "▸ 142", an
archived row). Note the last real Undo step first.
- Press each live jump, scroll by hand, wait through the white and fade, return → the same row open with exactly the
  typed or picked value; no Save, no note, no new Undo step; caret, selection and the picker not reset.
- The open row under Outgoing while "Outgoing" is pressed → the heading at the line, the open row whole under it.
- One Undo, in a throwaway branch → it undoes the noted real change, not a jump.
- A heading's own closing press is a different action — never counted as a jump.
- Checks: R5–R8, R11, D2821. Lessons: 1, 3, 4, 17, 20, 22, 25, 32.

**J13: less motion** [F15] — D, P (the browser's "reduce motion" on)
Signed in: Hunter, `jump142`.
- Press each jump → the page there at once, no glide; white at the press, stands about a second, goes with no fade. Hold
  rules as J07. Checks: D2652 N13 b, R5. Lessons: 22.

**J14: a jump pressed from another Admin page** [F16] — D
Signed in: Hunter, `jump142` (Saber for (b)).
- On Squadrons, Squadron config and Data in turn, press "Incoming" → Users opens, then the run, "Incoming" lit, white.
  Press a grey jump from another page (J21's set-up) → nothing. From Data with Users left at its foot press "People" →
  RECORD where the page ends; People's heading at the line.
- (a) On Users open a row and change it, press "Squadrons", press "Outgoing" → the row and its change exactly as after
  pressing the "Users" entry instead — walk both side by side; RECORD any note. (b) Saber on Squadrons: "+ New squadron",
  type a number, press a jump, press "Squadrons" → the form as after going to Users by its entry.
- Checks: D3104, D2825. Lessons: 10, 12, 23.

**J15: a jump while the list still glides** [F17 + A27] — P (WebKit, what it can show); the rest his iPhone
- The browser's own smooth scroll as the glide's stand-in; tap "Incoming" during it → RECORD in WebKit.
- Named for his iPhone look (A27, not reachable here): slow drags, real flicks, a tap during a glide (the first tap only
  stops it), a pinch at the top and midway with fingers drifting, the spring at the foot as Safari's toolbar folds — no
  list through the band; the Chrome top-bar exception kept apart from leaks through Users' own rows.
- Checks: R5, R8, D1567, D1518, D1873, D2056. Lessons: 2, 6, 7, 13, 15, 20, 21, 24, 26.

**J16: the keys and the pointer** [A15 + F38] — D (PC); E (PC200)
Signed in: Hunter, `jump142`; no row or window open.
- Tab through every jump; Enter, and separately Space → a folded target opens, the keys land on the heading reached (its
  fold button), the run not cut short, the next Tab inside that group. "People" (not a fold button): Space → the keys on
  "People · 59": RECORD whether it wears a focus ring (SHOW HIM).
- From the top click "Incoming" with the mouse; at rest press Space, then Space again → **EXPECTED (the build brief): the
  page moves down, no group folds**; RECORD exactly what each Space did. A group folded by Space after a mouse press is a
  FAIL. A pointer press never sends the keys to the heading.
- Repeat with text selected first, and with grey jumps (`hun` typed). Picture whole focus rings, in the short column too.
- SHOW HIM: the keys' destination; grey jumps still in the keys' reach. No spoken names (D3162).
- Checks: R9, R10. Lessons: 3, 5, 14, 22, 23, 31, 32.

**J17: the Add form stays open while jumping** [A11 + F25] — D (PC), P (iP), Q (SE200)
Signed in: Hunter, `jump142`.
- Mid-list with "Incoming" held, press "+ Add a person" → the page to its top (a real scroll): the hold ends, "People"
  lit. Cancel → still at the top, "People".
- Open Add, type a Walk man, leave unsaved. Type and clear a sign-in → Role appears and goes, the rest kept. Personnel
  then Pilot → CAT follows. Press each jump with Add open → Add stays open, nobody added, the band measured from what it
  now holds. Back to Add → its boxes reachable. Cancel → phone: the full-width button back; PC: the search its normal
  width. Phone: form open → jumps still there, button gone, jumps → form 10.
- Picture each change of height or width and the next jump's first frame.
- Checks: D3102, R4–R8, R11. Lessons: 3, 5, 14, 17, 23b, 27, 28, 30, 32.

---

## C. The lit jump after a draw with no scroll

**J18: the state table** [F18] — D, P — if time (its cells are walked in J19–J25; fill the rest here)
Signed in: Hunter, `jump142`. One row a state, one column a reading (which jumps drawn, grey or live, which lit, each
count): at the top; mid-list; at the end; a search finding only People (`outlaw`), only Outgoing (`cinc`), only the block
(`kes`), only a squadron's fold (`mako`), nobody (`zzqq`); a tick emptying Incoming; Add open; a row open; another Admin
page open (D); the first Admin screen (P). Lessons: 1.

**J19: a redraw with no scroll — folds, rows, ticks, Undo** [A18 + F19 + F20] — D, P
Signed in: Hunter, `jump142`; Saber, `cards` 142 and 149. Each branch once with no hold, once with a live hold.
- Near the end with "Outgoing" lit by place, fold "Outgoing", then "Incoming", by their headings → the page shortens with
  no wheel; the lit jump is judged again at once by where the headings stand — RECORD it; never two lit, never none while
  a live jump exists. Unfold → back.
- At the very end ("From other squadrons" lit) open Cinch's row → the page grows, no longer at its end, lit jump judged
  again (RECORD); close → as before. With "Incoming" held, open and close a row → still "Incoming" unless the page itself
  scrolled (RECORD whether the browser moved it).
- Open/close a short row, "What each role allows", Add; tick/untick; clear a search; an Undo → unheld, the light follows
  at once; held and live, it stays; its group gone, the hold ends for good. Picture the first draw, not after a scroll;
  an editor growing above the line and one shrinking below it.
- Checks: R6–R9, D3103. Lessons: 1, 3, 17, 22, 27, 30, 32.

**J20: a search greys jumps in place** [F21 + A16] — D, P
Signed in: Hunter, `jump142`; Saber, `cards` 149.
1. At the top type `hun` → People live and lit; Outgoing, Incoming, "From other squadrons" grey where they stand, same
   order, same whole counts, none moved (boxes: 0px). Beside `j6-*-search`, `s2-06`.
2. Press each grey jump by mouse, finger and Enter → nothing: no scroll, no lit change, no white, no fold opened.
3. `cinc`, `bas`, `kes` separately → only that group's jump live. Clear by the keys → all live, lit by place; a hold whose
   group was hidden does not come back.
4. At the foot with "From other squadrons" lit, press the stuck search box and type `hun` → the match in sight with no
   scroll by him (RECORD where the page stands); the lit jump a live one; the band whole.
5. Mid-list type `zzqq` → "Nobody matches." in sight, every jump grey, none lit (`s2-07`).
6. Mid-list, an empty search, type one space → nothing changes and the page does not move (measured); a held jump stays.
7. Saber on 149: `bol` → Bolt only under "▸ 142", every jump grey though there is a match; `hun` → "From other squadrons"
   live.
- Checks: R1, R7, R9, D687, D2652, D3084–D3086. Lessons: 1, 3, 5, 17, 22, 27, 30, 32.

**J21: a search left typed, seen from another Admin page** [F22] — D
Signed in: Hunter, `jump142`. On Users type `cinc`; press "Squadrons" → RECORD the list under "Users" (which jumps grey,
the search out of sight). Press grey "People" → RECORD (nothing happens, nothing says why). Press "Outgoing" → Users
opens with the search still typed, runs. SHOW HIM the grey list on Squadrons (a case no reading names).
Checks: D3104, R9. Lessons: 10, 33.

**J22: a press, then a search that hides its group** [F23] — D, P
Signed in: Hunter, `jump142`. Press "Incoming" (lit); type `hun` → "Incoming" grey, not lit; "People" lit. Clear → "Incoming"
is not lit again by the old press; the place decides. Checks: R7 point 2. Lessons: 16.

**J23: a Filter tick that empties a group is not a search that hides it** [F24 + A17] — D, P
Signed in: Hunter, `jump142`. Search clear.
- Tick Personnel (empties Outgoing and Incoming) → their headings keep whole counts with "Nobody matches." under each;
  their jumps stay live with the same counts; pressing one runs to its empty heading; "Filter · 1" lit.
- Add a search that finds none of the kept rows → those groups hide, their jumps grey. Clear the search → the empty
  headings and live jumps back.
- Clear by "Clear all", and in another branch by the "Showing … · Clear" line → ticks clear, rows back, the lit jump
  judged again each time. The panel stays open on a tick; a press outside, Filter and Escape close it. Picture both
  empty states side by side.
- Checks: R7–R9, D3085, D3099. Lessons: 1, 3, 17, 19, 23, 27, 32.

**J24: an Undo that removes a group** [F26 + A20 part 2] — E (PC), Q (iP)
Signed in: Hunter, `world` 142. Set-up: Cinch posted out through the Leave War's posting sheet (Overseas Sqn, 4 Jan 27);
Basher archived and restored with Post in 14 Dec — the post-out the latest step.
- Press "Outgoing" (lit). Undo in the top bar → RECORD first whether Undo stays on Users or leaves the page. If it stays:
  the Outgoing heading and jump gone, the rest closed up, lit jump judged again, no white left; phone: three jumps,
  equal. Undo again (the restore) → two jumps, no dead gap; two jumps never get an empty second row. Redo, Redo → back in
  order, counts right. A jump held before its Undo never stays lit or whitens later.
- E: measure the column → RECORD how far Squadrons, Squadron config and Data moved when the jump left (a jump is 30px) —
  SHOW HIM (entries moving with no press of his on the column).
- Checks: R1, R4, R7, D687, D3302. Lessons: 1, 3, 17, 22, 25, 27, 29, 30, 32.

**J25: the day passing with the page open** (the browser's clock moved — a stand-in) [F27 + A41] — E (PC), Q (iP)
Signed in: Hunter, `jump142` (1–2); Saber, `cards` (3–4). Separate copies before 14 Dec and before 4 Jan.
1. Press "Incoming" (Basher, lit). Clock to 00:00:01 of 14 Dec, the page brought to the front, no reload → Basher on
   People; "People · 60"; no Incoming heading or jump; nothing lit that is not on the page; lit by place; phone's three
   jumps equal. Reopen on the new day → the same.
2. Clock to 4 Jan 27 → Cinch gone from Outgoing; two jumps (`s2-08`), People and "From other squadrons". Through the
   year's turn.
3. `cards`, a copy left on Admin → Squadrons and one with Users hidden behind another Admin page: 14 Dec → 149's "9" →
   "10", Heron's tag gone, Incoming gone on 149, without a reload; and on reopening.
4. Past 4 Jan with Mako's posting → RECORD what 150's page and its counts show (never assume zero; settlement S4).
- Counts, fit and the lit jump update with no reload. Checks: R1, R4, R7, R11, D3081, D3100, D3128. Lessons: 1, 3, 10,
  11, 17, 22, 25, 29, 32, 33.

**J26: a reload, and the browser's Back, while scrolled** [F28] — E (PC), Q (iP) — if time
Signed in: Hunter, `jump142`. Scroll to the end; reload → RECORD where the page comes back. If the browser restores the
scroll: the band stuck with its hairline from the first frame, the lit jump the place's (not "People"), nothing of the
list above the band in the first frames (film the first second). The same by Back from another page.
Checks: R7, D1518. Lessons: 10, 22.

---

## D. The left column

**J27: the column at his window** [F29, its fifth entry set aside — S1] — D
Signed in: Hunter, `jump142`. The column's top stays about 71 at the top, mid-list and the end of Users; whole in the room,
no inner scroll (about 502 in 517, measured). No entry is added by the instrument. Checks: R3. Lessons: 31.

**J28: a window shorter than the column** [F30 + A24] — E
Signed in: Saber or Hunter, `jump142`. Size: SHORT at 460, 461, 487 and one fractional height; PC150; PC200's desktop
crossing if it holds; (SIDE is P's, J31).
- The column scrolls inside itself; every entry, "Data" included, reached by wheel and by Tab with its whole focus ring.
  At the column's end, a real wheel → RECORD whether the page then scrolls or rebounds; the column never hides its last
  entry. At the page's very end the column's top still under the bar.
- Press each Admin entry and back → the Users card does not shrink and move the next entry under the pointer; the jumps
  present, unlit, on other pages. Once with the "Not saved" band (J38) and an editor open on the other page.
- Nothing of the page through or beside the column (the sweep's "see-through" points: confirm by eye nothing scrolls
  behind). SHOW HIM a picture of the cut foot, and the inner scroll (its available-height reading).
- Checks: R2, R3, R10, R11, D3104, D1518. Lessons: 3, 4, 9, 15, 17, 22, 27, 30, 31, 32.

**J29: Tab through the column** [F31 + A24's Tab] — D (PC), E (SHORT), P (SIDE with a keyboard) if time
Signed in: Hunter, `jump142`. Tab from the top bar → Users, People, Outgoing, Incoming, From other squadrons, Squadrons,
Squadron config, Data, then the page; each ring whole, none cut at the column's sides or its scroll edge. With `hun`
typed: the grey jumps still stopped on (SHOW HIM — four stops that do nothing). On Squadrons: the same four stops. The
page itself does not move as Tab moves inside the column. Checks: R3, R10, Pass B reading 1. Lessons: 14, 31.

**J30: the Users entry's looks** [F32] — D
Signed in: Hunter, `world` with a request waiting (an unused sign-in asks 142 at the sign-in screen).
- The entry shows its badge and "1 waiting for access"; the list under it whole; the card as tall as without the badge
  but for that line (measured). Lit look drawn once: one fill, one accent edge, on the card — never a second inside it.
- Hover the entry, hover a jump → RECORD (no hover look was built on a jump — SHOW HIM the no-hover reading).
- Press the entry's middle, its icon, its "›" → each opens Users, never a jump. Open Squadrons → the card unlit, the list
  plain, the request still new (the bell not cleared because the list stands).
- Checks: decision 3, D216, D227. Lessons: 9, 22.

**J31: the phone on its side** [F33 + A21 part] — P
Signed in: Hunter, `jump142`. Size: SIDE. The desktop's layout: the column with the list, scrolling inside itself; the
top row stuck as on a desktop; no row of jumps. Press each jump (some after scrolling the column) → runs; the column's own
scroll does not end a hold. Checks: R3. Lessons: 24, 31.

**J32: the window drawn across 821px while scrolled** [F34 + A21] — E
Signed in: Hunter, `jump142`. Width 900 → 830 → 822 → 821 → 820 → 700 and back, mid-list with "Incoming" held; once with a
row open and an unsaved pick, once with Add open, once with Filter open; then M1024.
- At every width exactly one set of jumps: the column's list from 821, the phone's row below; never both, never neither
  while Users is open; counts and greys the page's own; no old copy later flashes or takes the keys.
- **The hold is dropped at the change** (settlement S3) — RECORD the lit jump after. The pad follows the layout: "People"
  pressed right after each change stops at that layout's line. The top bar wrapping to two rows while narrowing: column,
  band and hairline move down with it, no gap, no overlap. At 820 and below with Users not opened: RECORD what shows.
- Checks: R2–R4, R7, R8, R11. Lessons: 1, 10, 11, 17, 20, 22, 24, 27, 30, 31, 32.

**J33: the zoom changed while on the page** [F35] — E — if time
Signed in: Hunter, `jump142`. Ctrl + and − through 67% … 200% mid-list with the band stuck → at each step the band whole,
hairline shown, nothing leaking; "People" stops at the line; at 200% the phone's row with the look that fits; back down,
the column's list. Checks: D1518, R4. Lessons: 11, 15.

---

## E. What stays put, and what shows behind it

**J34: the leak look — slow, quick, every size** [F36 + A22] — D (PC), E (PC67, PC150, PC200, W2560, N822), P (iP), Q
(iP125, iP150, iP200, SE, SE150, SE200)
Signed in: Hunter, `jump142`. Long rows, an open editor, Add open and closed, a search-empty and a Filter-empty state.
- At rest; a slow scroll through the sticking point and back; a quick one through it to the foot and back (phone: the
  browser's smooth scroll as the flick's stand-in) → never a row, heading, dot, focus ring or posting tag between the bar
  and the band, through it, beside it (both edges of the card) or between the two pinned rows; the seam under the bar
  checked. Hairline only while stuck, spanning the band. At rest "‹ USERS" whole and its arrow answers. Desktop: search,
  Filter, "+ Add a person" under the bar; phone: search and jumps, while Add and "‹ USERS" scroll away.
- The host runs the sweep, the pinch and the band probe on the same build; a probe result counts only if it found the
  pinned parts. The spring at the foot and a real pinch: his iPhone only.
- SHOW HIM: the fill's spacing at rest and stuck, and what makes the hairline show.
- Checks: D1518, D1519, D1873, D3006, D3102, R8. Lessons: 2, 5, 8, 11, 13, 15, 20, 22, 24, 30, 32.

**J35: states the sweep never had** [F37] — D (PC), E (PC150), P (iP), Q (SE200)
Signed in: Hunter, `jump142`. Each scrolled slowly through the sticking point and on: (a) the Add form open (the band's
foot 2px different at rest — look for a sliver as it sticks); (b) Filter opened at the top, then scrolled until stuck;
(c) a row open just under the band; (d) a landing's ringed row passing under the band; (e) a search typed; (f) the
two-row and one-to-a-row looks (Q) → no leak in any; the hairline right in each. Checks: D1518. Lessons: 15.

**J36: things that open over or under the band** [F39] — D, P
Signed in: Hunter, `jump142`. (a) An archived man's row and its "Post in" calendar scrolled to meet the band → the calendar
goes under the band, never over it. (b) A row whose top is just under the band: its Role box, "What each role allows" →
what opens is not hidden under the band. (c) Press the half of a row showing below the band → RECORD whether its first
boxes end under the band. (d) Passing notes while stuck → readable, not under the band. (e) Press the blank parts of the
band (between Filter and "+ Add a person", the strip above the row, the 12 under it; on the phone the 8 between the two
rows) → nothing behind opens, no row lights. Checks: D1518. Lessons: 4, 5.

**J37: the Filter panel's own room** [F40 + A25] — E (PC150, PC200, SHORT), P (iP, with the stand-in keys up), Q (SE,
SE150, SE200, iP200)
Signed in: Hunter, `jump142`. At rest, while stuck, and with only "Nobody matches." shown.
- Open → its foot within the visible screen, 8 clear, measured from where it opens; scrolls inside itself; every Seat,
  CAT and Role tick and "Clear all" reached by finger and by Tab without scrolling the page first; with the keys up the
  same (the cap follows the room; turn the phone and close/reopen the keys — RECORD). Ticks keep it open; "Clear all"
  works; Escape returns the keys to Filter. Tab through its ticks mid-list → the page does not move (measured).
- Desktop: a jump pressed with the panel open → the panel closes and the run goes.
- Where almost no room is left, RECORD it — never a "fit" from a height of zero.
- SHOW HIM: the desktop's cap; the phone's panel hanging over the row of jumps.
- Checks: R8, `[MSQ-S2-FILTER-CLIPPED]`, Pass C2 readings. Lessons: 4, 5, 6, 14, 17, 19, 22, 23b, 28, 30, 31, 32.

**J38: the "Not saved" band while pinned** [F41 + A23] — E (PC), Q (iP, SE200)
Signed in: Hunter, a saved `jump142`, opened with the `?savefail` address switch (his D1666 test switch — a stand-in,
named; settlement S5).
- Scrolled and stuck, make a small real change → "Not saved", "keep this page open" and Retry. The column, the pinned
  rows, the hairline and the stopping line move under the taller bar in the same frame — no gap showing rows, no
  overlap. Press "People" → stops under the taller bar; focus a low box → clears the band. Retry → the failure stays
  while the switch is on, never a false success. Compare a fresh normal tab: no band, everything back.
- Checks: R3, R5, R8, D1666, D1518, D3102. Lessons: 3, 5, 15, 17, 22, 24, 30, 32.

**J39: the 18px, the button, the form — and the drawings** [F42 + A50] — D (PC), P (iP), Q (SE, iP150)
Signed in: Hunter, `jump142`; Mako, `cards` (three jumps); the drawings' states made with this world's numbers (top,
reached, search, empty, three jumps, waiting, narrow, landing).
- At rest: the first line under the top row 18 from its foot (both devices); phone button full width, 36 high, 8 under
  the jumps; the form open 10 under.
- Beside the drawings and answered cards: hierarchy, the cyan lit mark, quiet whole counts, indents, the desktop's
  counts in one right column, the full-width phone button, the SIGN-IN/ROSTER heads. Measure each row kind, button pair,
  tag and focus ring, long names, "you" marks, grey and pressed states.
- Show each of the drawing check's 12 named differences side by side (the Users entry's list 12 shorter and its four
  lines 9 higher on both desktop states; the phone's "+ Add a person" 9 nearer the jumps at rest; the stuck search row 6
  higher) — SHOW HIM each; none marked accepted. Keep older leads (squeezed search, top bar, wrapping) apart.
- Real-iPhone items (the fit in Apple's font, J15, J44's real keys) go to his look.
- Checks: D3006, D1494, D1281, D1518, D2652, D3302, D3303, D3128. Lessons: 3, 6, 8, 9, 22, 23b, 27, 30, 32, 33.

---

## F. Every road onto the pad, and where it must be gone

**J40: Tab into the stuck row** [F43] — D (PC), E (PC200), P (SIDE) if time
Signed in: Hunter, `jump142`. Mid-list press a row, then Shift+Tab up to "+ Add a person", Filter, the search box; and Tab
down from the column's "Data" → the page does not move when the keys land on a stuck control (measured each stop); a held
jump stays lit. Any jump of the page is a FAIL. Checks: R5, R10. Lessons: 14, 26.

**J41: Tab down the rows** [F44] — E (PC200); D (PC) if time
Signed in: Hunter, `jump142`. Tab through twenty rows and each group's heading → no focused control hidden under the band
or the pinned rows; each ring whole. Checks: R10. Lessons: 5, 14.

**J42: a bell line's landing, into every mapped place** [F45 + A28] — D (all eight); P (People, Incoming, block, Archived)
Signed in: Hunter and Saber taking turns, a fresh `world` per branch. Each bell line made through the app, never by hand:
- People: Hunter posts a spare 142 man to SANS today → Saber gets "Posted out · now SANS".
- Archived: Hunter posts a spare man Overseas today.
- Incoming: restore that archived man with Post in 14 Dec (the earlier posting line stays).
- Outgoing: Saber reads the SANS posting line; Hunter changes that posting to a date ahead → Saber gets its taken-back line.
- The block: Saber gives Kestrel Plan of 142 → Hunter gets "Given Plan of 142".
- View only: that Plan lowered to View → "Plan of 142 ended".
- Home fold: Kestrel's right ended → the ended-Plan line.
- Waiting: a new request to 149; Hunter presses the bell before seeing its waiting list.
Tap each from another page, from Users at its foot, from Admin → Squadrons → Users opens; the man's row ringed (blue
outline), in sight, clear of the band. Held: People / Outgoing / Incoming their jump; the block and View only →
"From other squadrons" (View only opened for Kestrel). Under a squadron's fold, Archived or Waiting → no hold, the place
decides, any earlier hold dropped. No heading whitens, the keys do not move. A landing during a run to "People" → the
landing's jump only, People never white. After a landing, a wheel → the place decides. Waiting → "1 waiting for access to
149", not a ringed person. A posting ahead alone is not a bell set-up. Beside `s2-34-*-lands`.
SHOW HIM: the landing's mapping and its scroll as its own run. Checks: R7, R8, R11, D2730 Q4, D2652. Lessons: 3, 5, 12,
22, 23, 25, 28, 30, 32, 33.

**J43: landings through a search, a tick and an open row** [A29] — D
Signed in: the receiving admin of J42, a real line ready. Branches: the man hidden by a search; by one of several ticks;
by a folded group; his own row open; another man's row open.
- Tap the line → the man visible and outlined. Hidden by a tick → every tick clears; ticks that still include him stay.
  Search and folds follow the landing's rule. The jump held is his place now, not the line's old place. Landing on his own
  open row keeps its open work; on another man the row-replacement rule, the older row never coming back. The outline and
  an opened editor are different states — a landing need not open one.
- Checks: R7–R9, R11, D3005, D3007. Lessons: 1, 3, 5, 12, 17, 22, 23, 28, 32.

**J44: the keys' lift under the pinned rows** (a stand-in keyboard) [F46 + A26] — P (iP), Q (SE, iP150, SE200)
Signed in: Saber, `cards`, with J01's request and PU's Walk man set up. Every box found from the code (`UsersPanel.tsx`):
search; Add's callsign, initials, sign-in; the Seat, CAT and Role selects; a whole row's sign-in; an archived man's
name; the request's person picker and new-person boxes; the Post in calendar and month/year.
- Tap each low on the screen, and one already in sight near the band → the box above the keys and below the pinned rows;
  no extra lift for a box already in sight. Move between boxes, close and reopen the keys → no jump, no flash, no
  leftover spacer. The date opens the app's calendar, its choices closing in order. An editor taller than the room: RECORD
  the part in sight and how its next control is reached. SE200: 20px of room — named for his iPhone, not a fault.
- SHOW HIM: the lift's new upper limit. Real keys and Safari's pan: his iPhone only.
- Checks: R5, R8, R11, D1412, Pass 0 §8 answer 5. Lessons: 5, 6, 7, 12, 14, 19, 21, 22, 28, 30, 32.

**J45: every road stops at one line** [A30] — D (PC), P (iP); Q (SE200) if time
Signed in: Saber, `cards`; the row in one, two and one-to-a-row looks; the "Not saved" band absent and present (J38).
- Reach a place by a jump, a bell line, "+ Add a person", Quals' add-person opener, Tab, a cleared search with a row
  open, the keys' lift → each stops clear of the same pinned band; none a band's height lower; none hides its control
  under the band; a target already in sight not moved by a "nearest" road. Picture each at rest with the band's foot.
- SHOW HIM: one stopping space; only the jump adds its heading's 8 and its white.
- Checks: R5, R8, R10, R11, D3098, D3102. Lessons: 3, 5, 12, 14, 22, 23, 28, 32.

**J46: where the pad must be gone** [F47 + A31] — E (PC), Q (iP)
Signed in: Hunter, `jump142`, then others. From Users scrolled and stuck, go to: Squadrons, Squadron config, Data; the
phone's first Admin screen ("‹"); Edit Schedule, the board, Quals, the Leave War, Inputs; the member view; sign out to the
sign-in screen and in as Ranger.
- On each the instrument reads no stopping pad on the page's root; a control reached by Tab low on Quals and the Leave
  War stops where it did before U6; the phone's keys on one other page as before; no live jump effects. Use each page's
  own focus or opener to show a stale offset, not just its top.
- Back to Users by its entry, a desktop jump, Quals' add-person opener and a bell line → the pad back once, right for the
  layout. Picture the first frame back.
- Checks: R2–R5, R7, R8, R11. Lessons: 5, 10, 12, 17, 22, 23, 30, 32.

**J47: the member view and signing out** [F48 + A34 part] — E (PC), Q (iP)
Signed in: Hunter. On Users with "Incoming" held, switch to the member view → View-only Sched, no Admin, no list anywhere.
Switch back → still View-only Sched. Open Admin → Users fresh, "People" lit, no old hold, no old search. Sign out, in as
Kestrel → nothing of Hunter's page. Phone: no jump row on the first Admin screen until Users is opened.
Checks: R7 point 0, the security reader's cases. Lessons: 10, 12.

**J48: Users hidden, a request unseen, a return later** [A32] — E (PC), Q (iP WebKit)
Signed in: Saber or Hunter, `cards`, a new request made at the sign-in screen. Phone: stay on the first Admin screen; PC:
another Admin page. Separately hide Users before an Undo or the day changes its data.
- While hidden, wait past the white's and the ring's lifetimes → no jump lights, no run, no late white on the page in
  view. The request is not marked seen because the desktop list stands elsewhere. Back by each real opener → counts and
  the look the current data's, in the first painted frame. A set-up that shows Users before the unseen step is "not
  established" for that check, said so.
- Checks: R2, R4, R7, R11, D3104. Lessons: 1, 3, 10, 12, 17, 22, 29, 30, 32.

---

## G. The phone's looks

**J49: each look at each zoom** [F49 + A19] — Q
Signed in: Hunter, `jump142`. Size: iP, iP125, iP150, iP200, SE, SE125, SE150, SE200, PC200, and widths a pixel either side
of each change. In Arial (say so):
- iP equal with counts (77.5 each); iP125 by words, no counts; iP150 two rows of two with counts; iP200 two rows of two,
  no counts; SE equal with counts; SE125 no counts; SE150 two rows of two with counts; SE200 one to a row with counts;
  PC200 equal with counts (the build report's table). All four in sight, none cut, no sideways slide, the page never
  wider than the screen. Beside `s2-11-p-375-*`, `c70-wrap-z150`, `c70-wrap-z200`.
- Going back through each change → the earlier look returns with no squeezed frame between. A search and clear → the
  widths do not change because jumps grey. In each look press each jump → the heading stops under the taller band
  (about 127 / 195).
- SHOW HIM: counts all or none in a look; one to a row keeping counts; SE200's band 195 of 334; the narrow phone's trade.
  The fit in Apple's font: his iPhone only.
- Checks: D3302, D2730 Q2, R4, R9. Lessons: 1, 6, 8, 9, 11, 17, 20, 22, 23b, 27, 30, 32.

**J50: three and two jumps in the narrow looks** [F50 + A20 SHOW HIM] — Q
Signed in: Mako, `cards` (three jumps); Saber on 142, `world` (two: People and "From other squadrons 0"). Size: iP150,
iP200, SE200. Three → RECORD: two rows, the third under the first (SHOW HIM, not drawn). Two → RECORD; never an empty
second row. Nothing cut. Checks: Pass C1 readings 3, 4. Lessons: 25.

**J51: a count that changes the look** [F51 + A20 part 1] — Q
Signed in: Kestrel, `cards` (149, "People · 9"). Size: SE, and SE narrowed to the equal look's edge.
- "+ Add a person" Walkone → "People · 10", jump "People 10"; the look judged again at once, no resize (RECORD before and
  after); nothing cut, nothing wider than the screen. Undo, Redo → the look follows. Archive him again.
- If time: 41 more Walk men added through the form to 142's People 59 (Hunter, a fresh `jump142`) → "People 100": the same.
- Checks: R1, R4, R7, D3302. Lessons: 1, 3, 17, 22, 25, 27, 30.

**J52: the phone turned** [F52 + A21 phone] — P
Signed in: Hunter, `jump142`. iP ↔ SIDE, with "Incoming" held, then with Add open and typed, then a row open and changed →
each turn: one set of jumps only (the column on its side, the row upright, fitted afresh); the look right; the typing and
the change kept; band and pad right after the turn; the hold dropped (S3). Checks: R2, R4, R7. Lessons: 10, 17, 24, 30.

---

## H. His answered leads

**J53: the Plan line's words** [F53 + A42] — E (PC), Q (iP)
Signed in: Saber, `world` (then Kestrel and Hunter).
- On 142 open Kestrel's short row (in a fold), pick Plan → under it exactly: "Full access to 142, every page, except
  making its admins, changing their sign-ins or who has Plan." On 149 and 150 the number follows. Every row that offers
  Plan (People's whole row, a squadron's fold, the block, View only, Outgoing, Incoming).
- On a phone it wraps inside the row, nothing cut. Read beside the Role control, an existing admin's row, the sign-in
  limits and the other lines, as their reader. Jump away and back, search and clear, Save and reopen → the words and
  rights hold. A Plan holder choosing Member does not unlock a Plan line he cannot change.
- Hunter (a Plan holder, not 149's admin) on 149 → RECORD the line he gets instead. Any role case beyond the ruled words
  → RECORD.
- Checks: D3097, D2730. Lessons: 1, 3, 9, 17, 23b, 32, 33.

**J54: a cleared search brings the open row into view** [F54 + A36 + A37] — D (PC), P (iP), Q (SE200)
Signed in: Hunter, `jump142` (1–3); Saber, `cards` 149 (4–5).
1. Open "▸ 149", Kestrel's short row there, pick a line, no Save. Type `kes` → the open row follows him into "View only",
   pick kept. Clear by: (a) Backspace; (b) select all, Delete; (c) the box's ✕; (d) select all, one space → the open row
   whole in sight under the pinned part, pick kept, after the redraw, no double scroll. (e) Escape with the keys in the
   box → RECORD: clears, closes the row, or both, and what is lost.
2. Controls: no row open → nothing moves; a search shortened but not cleared, or one search changed to another →
   nothing moves; the row already in sight → nothing moves.
3. Also with an archived man's row open, a row under Outgoing, a whole row, and a tall editor. SE200: the row taller than
   the room → RECORD which end shows and whether Save is in sight.
4. Saber, 149: open Hunter under "▸ 142", pick View, type `hun` (the row carried into the block), clear → Hunter back open
   under "▸ 142", View still picked, brought into view under the band.
5. Clear the search while a tick still hides the man → RECORD where the open work is (clearing a search is not clearing
   a tick).
- SHOW HIM: "nearest", the frame after the draw; spaces only count as cleared; every kind of row covered.
- Checks: D3098, D3084, R8, R9, R11, Pass E reading 5. Lessons: 1, 3, 5, 14, 16, 17, 22, 28, 30, 32.

**J55: "People · 0"** [F55 + A38] — E (PC), Q (iP)
Signed in: Mako (and Saber), `cards` 150; Saber on a new empty squadron.
- "People · 0", its SIGN-IN and ROSTER heads ending at their rule, nothing under them, no message-sized blank row, then
  Outgoing with Mako's row at the normal spacing (measure the gap from the heads' rule to Outgoing's heading beside the
  gap from People's last row to Outgoing on 142). No "Nobody matches." anywhere. Beside `c71-keep-*`.
- A tick → "Nobody matches." under the heads; clear → gone. A tick that empties a full People elsewhere keeps its
  "Nobody matches.". `zzqq` → the page's one "Nobody matches.", People not drawn. The jump "People 0": live, pressed, runs.
- Saber: "+ New squadron" with no man → the same heads over nothing (SHOW HIM). Picture the three causes side by side.
- Then the clock stand-in to 4 Jan 27, Saber picks 150 → RECORD the page (S4) and whether 142's page still has a "150"
  heading and what it counts.
- Checks: D3099, D3303, D3094, D3006. Lessons: 1, 8, 9, 17, 22, 23b, 29, 32, 33.

**J56: counts as of today, on both pages** [F56 + A39 + A40] — E (PC), Q (iP)
Signed in: Hunter, Saber, Kestrel, Mako, `cards`.
- Admin → Squadrons: "149 · 9 people". 142's foot: "▸ 149 · 9 people"; opened "▾ 149 · 9 people" listing ten names, Heron
  alone tagged "posting in 14 Dec" in the amber tag; RECORD the gap before the tag (card `c72-a-open-*` drew it touching —
  SHOW HIM). Type `heron` → still "· 9 people". Tick Pilots → still 9. 150: Mako leaving still counts — "150 · 1 person"
  on 142's page and Squadrons, though 150's own page reads People 0 and Outgoing 1. Kestrel's own 149: "People · 9",
  "Incoming · 1"; the tag agrees. Picture each apparent mismatch with the names that explain it; never assert People
  must equal Squadrons.
- Heron's rows: his home Incoming row, the foreign fold's row (tagged), and — if he is given a sign-in and View of
  another squadron by the home page's controls — his block row there (no tag: SHOW HIM). A man leaving has no tag in a
  foreign fold.
- Saber: a new squadron through Squadrons, one Walk man added with a Post in ahead → its fold "0 people" listing him
  (SHOW HIM: zero count but listed); a squadron with nobody at all has no fold of living men.
- Clock stand-in to 14 Dec with the page open → 10 on both pages, tag gone, no reload; and on reopening.
- Read every other place that counts a squadron's people (the Schedules menu, ALL AVAIL, the Leave War's manpower):
  RECORD each beside these two (lesson 32: one reader, D2328's rule).
- Checks: D3100, D3128, D3081, D2328, Pass E readings. Lessons: 1, 3, 8, 9, 17, 22, 23b, 25, 27, 29, 32, 33.

**J57: a Save refused — his own Undo standing in for another admin** [F57 + A43] — D (PC, all); P (iP, (a) only)
Signed in: Saber on 142, `world`. Set-up: open "▸ 149", Osprey's short row, pick View, Save (an Undo step now exists).
- (a) Open Osprey's row again, pick Plan; Undo in the top bar → the row still open, pick kept, no note. Before Save, open
  another fold and type and clear `osprey` → the row follows its place, the pick kept. Save → nothing saved,
  the row closes, the note "Osprey's row changed while it was open, so nothing was saved. Open it again." Osprey holds None
  of 142 (re-read the block). SHOW HIM (his own Undo counts).
- (b) Undo first, watch the row follow to None, then pick View, Save → refused with the same note as built. SHOW HIM (a
  pick made after a change he saw).
- (c) Undo, pick nothing, Save → the note, though nothing would be sent. SHOW HIM.
- (d) Undo then Redo (back to the opening values), then Save the pick → RECORD (settlement: open — J60).
- (e) After each refusal: tap away, open the row afresh, pick, Save → saves, no note.
- Checks: D3101 and its three readings, D2730. Lessons: 1, 3, 16, 17, 22, 25, 32, 33.

**J58: no false refusal** [F58] — D
Signed in: Saber on 142, `world`. Open Osprey's short row, pick View, then, nobody changing him: open and close "▸ 150";
type and clear `mako`; tick and clear a tick; press each jump; open and close Filter; scroll top to foot; an Undo of an
unrelated earlier step about a different man. Save → View saved, no note, each time (a fresh open each). Then the clock
stand-in past midnight with the row open, nobody changed: Save → RECORD. Checks: D3101. Lessons: 16.

**J59: an Undo changing a line the short row does not show** [F59 + A44] — E
Signed in: Saber, `world`.
- Pick 150, give Osprey View of 150, Save; pick 142. Open Osprey under "▾ 149", pick View; Undo (takes his View of 150
  back) → RECORD: does the Undo take the page to 150 and close the row, or leave it open. If open: Save → nothing saved,
  the note, his View of 150 as the Undo left it.
- On 142, separately change Hunter's 150 View to Plan, his role, his on/off; pick 149, open Hunter's short row (no other
  save); pick a 149 change; Undo → the earlier change undone, the 149 row still the work in hand. With no pick, and with a
  pick after the change seen. Save → where the pick is still valid, refused with the note though the 150 line is not in
  this row. Check his real rights on his home row and by signing in as Hunter after closing work. A guard that blocks a
  set-up: RECORD it, never a storage write.
- SHOW HIM: "his access" is every line, his role and his on/off.
- Checks: D3101 reading 2, D2730. Lessons: 1, 3, 16, 17, 25, 32, 33.

**J60: a sign-in taken back, and Undo/Redo back to the opening values** [A45 + F57 (d)] — E
Signed in: Saber, `world`.
- Give a 142 man with no account a sign-in; pick 149, open his short row under "▸ 142"; pick View; Undo the sign-in → the
  pick cannot survive: the row closes with the note; Redo → the old pick does not come back. No-pick branch: Undo → the row
  follows to "No sign-in. Ask 142's admin to give him one first." with no Save.
- An access line changed by Undo and back by Redo to exactly the opening values, then Save → RECORD; beside it, values
  still different at Save.
- SHOW HIM: "changed while it was open" — any change between, or a difference still there at Save (not settled by the
  build's way of comparing).
- Checks: D3101, D2730. Lessons: 1, 3, 16, 17, 22, 25, 32, 33.

**J61: one press finding several pieces of open work changed** (the open reading on D2730) [F60 + A47] — E
- (F60) Hunter, `jump142`: Basher's row under Incoming opened and changed; "+ Add a person" open with a callsign, Post in
  not set. Clock stand-in to 00:00:01 of 14 Dec, no reload, nothing pressed. Both sides from a fresh set-up: (i) Save on the
  row; (ii) "Add person" → RECORD every note at that one press and what happens to the other piece (the row's "changed
  while it was open" note; the form's "It is a new day, so Post in now shows today. Check it, then press Add person
  again.").
- (A47) Saber, `world` 142: a waiting request; a roster man with no sign-in open; Add open with unsaved details; "Give
  access" open for the request. "On the roster", link the open man, approve → the receipt and any changed-row note for the
  now-changed open man both readable; Add's typing neither saved nor lost. Again with "New person" approval and another
  open row. RECORD the whole note.
- SHOW HIM: how one press tells its own result and the other changed work, both sides; one sentence never replaces
  another.
- Checks: D2730's open reading. Lessons: 1, 3, 4, 17, 25, 29, 32, 33.

**J62: a refusal, then another try** [A49] — E — if time
Signed in: Saber, `world`. Add with a duplicate callsign or sign-in → nothing added; RECORD the words. Tap away, back, type
the shown value again → still usable, nothing saved by accident. Correct it → one man added, heading and jump agree.
Across a midnight (clock stand-in) press Add before any other redraw → RECORD the new-day warning and the date shown;
check it, press again → added once on the intended day. Again while pinned and with the calendar open, closing the
calendar before the form. Checks: R8, R11, D1557. Lessons: 3, 5, 14, 16, 19, 25, 28, 29, 33.

---

## I. Squadrons, viewers, and what one squadron's admin is told of another's men

**J63: a squadron picked while scrolled** [F05 + A33] — E (PC), Q (iP)
Signed in: Hunter, `cards` (1–2); Saber (3).
1. On 142's Users at the foot ("From other squadrons" lit), with "Incoming" held in another branch, pick 149 in the
   Schedules menu → 149's page; every jump's count its own headings; jumps only for 149's groups; nothing of 142 left lit;
   RECORD which is lit and where the page stands. Phone: the row's look judged again (four → three, equal).
2. Pick 150 (Hunter holds View) → RECORD the pane's title and whose counts show (F: "Admin → Users shows 142 again").
3. Saber: back to 142, pick 150 → People 0, Outgoing 1 drawn right. Search and ticks follow the pick's existing rules.
   Once from another Admin page. With unsaved work, the same pick → RECORD (KR not built).
- Checks: D2825, D3099, R1–R4, R7, R11, the security reader's cases. Lessons: 1, 3, 10, 17, 22, 23, 25, 27, 30, 32.

**J64: each viewer's own page and jumps** [F06 + A34] — E (PC), Q (iP)
Signed in: each of the six, `cards` (and `world` for Saber's 150 with Mako home).
- Kestrel, Mako, Saber (142, 149, 150 by the menu), Hunter (142, 149): each opens Users → one jump for People and one for
  "From other squadrons" always; Outgoing and Incoming only where the heading is on the page; each count its heading's;
  order People, Outgoing, Incoming, From other squadrons. Mako on 150: People 0, Outgoing 1, From other squadrons 4 —
  three jumps, the phone's three sharing the row equally (`s2-09`); "People 0" runs to "People · 0".
- Who has Admin: Saber on 142/149/150; Hunter on 142/149, never 150 through View; Kestrel on 149, never 142 through View —
  and **RECORD what he gets on 150** (he holds Plan of 150 in these worlds); Mako on 150; Ranger and Osprey no Admin by
  any road. Member view, leave and re-enter Admin, pick a squadron, back → no list left showing a page he cannot open, and
  none of its folds opened.
- Checks: R1–R4, R7, R11, D2730, D3099. Lessons: 1, 3, 10, 12, 22, 23, 25, 32, 33.

**J65: the list's counts are only ever the page he may open** [F61 + A35 part] — E
Signed in: Hunter, Kestrel, Mako, Saber, `cards`. Each on Squadrons, Squadron config and Data (Users hidden): pick each
squadron the menu offers; read the list under "Users"; press "Users"; read the headings → the list always equals the
Users page he then gets — never another squadron's Outgoing or Incoming count. A View holder (Hunter picking 150; Kestrel
picking 142) → the list stays his home's. **RECORD and SHOW HIM:** Hunter with 150 picked on Squadron config — the pane says
150's set-up while the list counts 142's people; nothing says whose. Compare counts before and after a search and a tick:
whole, never a second channel. Ranger and Osprey: no Admin, no list.
Checks: D1411, D2956, R9, the security reader's cases. Lessons: 1, 9, 33.

**J66: the fold's tag and count, the short row, as each viewer** [F62 + A35 + A40 tag] — E (PC), Q (iP)
Signed in: Mako (no right over 149), Hunter (Plan of 149), Kestrel on 149, Saber, `cards`.
- Mako's 150 page: "▸ 149 · 9 people" opened → Heron listed, tagged "posting in 14 Dec". SHOW HIM: an admin with no right
  over 149 is told the day a man joins it. `heron` from 150 → the same row and tag.
- In "▾ 150" on 142's page Mako (leaving 4 Jan) wears no tag. A man holding a right on this page and arriving in his own
  squadron wears none in "From other squadrons" (make one: Kestrel archives and restores a View holder of 142 with a later
  post-in — RECORD his row in the block and in his fold).
- The same man as each viewer: short rows show no sign-in address, no Role to edit, no other squadrons' lines, no Suspend,
  Archive or Delete. `ad2` on Hunter's home 142 may find him by sign-in; on 149 it finds nobody; his callsign finds him.
- Nowhere do the list, a heading or a tag tell more about another squadron's man than these.
- Checks: D3128, D2730, D2652, Pass E reading 1, the short row's contract. Lessons: 1, 3, 9, 17, 22, 23, 32, 33.

---

## The §7.11 lessons → scenarios (merged)
- **1** (states × readings): J18 (the table), J10–J12, J19, J20, J23–J25, J32, J48, J49, J51, J53–J57, J59–J61, J63–J66.
- **2** (ordinary and slow gestures): PU-P, J04, J06, J08; the real flick J15 (his iPhone).
- **3** (feedback after a press): PU-D, PU-P, J01–J04, J07, J10–J12, J17, J19, J20, J23–J25, J38, J42–J45, J57–J66.
- **4** (a window leaving the page working): J02, J07, J08, J12, J28, J36, J37, J61.
- **5** (a box moved into sight, at rest): J04, J06, J17, J20, J35–J38, J41–J45, J54, J62.
- **6** (handed to the phone): J15, J37, J39, J44, J49; scroll bars judged only with hide-scrollbars off.
- **7** (steered frame by frame): cannot apply to the app's motion (the browser's own smooth scroll and sticky); the keys'
  lift is a model — J44 proves the handling, his iPhone the real keys.
- **8** (the drawing): J04, J24, J34, J39, J49, J55, J56; the drawing check (host).
- **9** (lists measured): J28, J30, J39, J49, J53, J55, J56, J65, J66.
- **10** (hidden and shown): J10, J14, J21, J25, J26, J32, J46–J48, J52, J63, J64.
- **11** (how much fits, the ends): J05, J06, J25 (the year's turn), J32, J33, J34, J49.
- **12** (every page a window opens from): PU-D, J01–J03, J14, J42–J46, J48, J64.
- **13** (a pinch part-way down): J34 (the host's pinch script); his iPhone's real pinch J15.
- **14** (boxes from the code): PU-D, PU-P, J01, J02, J08, J16, J17, J29, J37, J40, J41, J44, J45, J54, J62.
- **15** (a bar's own fill, forced spill): J28, J33, J34, J35, J38; the host's sweep and band probe.
- **16** (after a refusal): J02, J22, J54, J57–J62.
- **17** (shows, hides, resizes, both ways): PU-D, PU-P, J01–J03, J11, J12, J17, J19, J20, J23–J25, J28, J32, J37, J38,
  J46, J48, J49, J51–J57, J59–J61, J63, J66.
- **18** (print or download): cannot apply — U6 prints and downloads nothing.
- **19** (each way a window closes): PU-D, PU-P, J02, J03, J23, J37, J44, J62.
- **20** (a gesture the ways a hand makes it): J04, J06–J11, J15, J32, J34, J49.
- **21** (a test browser's touch): J08, J10, J15, J44.
- **22** (drawn pixels, first frames): J04, J06, J07, J09–J13, J19, J20, J24–J26, J30, J32, J34, J38, J39, J42–J46, J48,
  J49, J53–J57, J59, J60, J63, J64, J66.
- **23** (what a tap opens, by the rulings): J02, J14, J16, J23, J42, J43, J45, J46, J63, J64, J66.
- **23b** (side-by-side boxes): every picture; J17, J37, J39, J49, J53, J55, J56.
- **24** (the top bar, flicked to the foot): J15, J31, J32, J34, J38, J52.
- **25** (made through the app's own controls): PU-D, PU-P, J01, J12, J24, J25, J42, J50, J51, J56, J57, J59–J63.
- **26** (what stays under the hand): J07, J08, J11, J15, J40.
- **27** (neighbours measured): J02, J11, J17, J19, J20, J23, J24, J28, J32, J39, J51, J56, J63.
- **28** (proved on screen first): PU-D, PU-P, J03, J11, J17, J42–J45, J54, J62.
- **29** (the clock past midnight): J02, J24, J25, J48, J55, J56, J61, J62.
- **30** (a picture after each tap): every phone tap; PU-P, J03, J04, J11, J17, J19, J20, J24, J32, J34, J38, J39,
  J42–J46, J48, J49, J51, J52, J54, J63.
- **31** (fitted, scrolling inside itself, real windows at 125%): J08, J16, J27, J28, J29, J31, J32, J37.
- **32** (a ruled word's reading, both sides): J04–J09, J11, J12, J16, J17, J19, J20, J24, J25, J28, J32, J34, J37–J39,
  J42–J45, J48, J49, J53–J61, J63, J64, J66.
- **33** (every line read as its reader): PU-D, J01, J02, J21, J25, J39, J42, J53, J55–J57, J59–J62, J64–J66.

## Readings to show him (merged)
1. One stopping line; the white after rest; the browser's own run length (J04, J09).
2. The lit jump at a short page's top until a real scroll (J05); what "in view" means near the end (J06).
3. The hold's exact end, both sides; a wheel in the run's first 120 ms ending it at the page's end (J07, J08).
4. A jump's opening of a folded group counting as his own press (J11).
5. The keys' destination; grey jumps in the keys' reach; People's heading's focus ring (J16, J29).
6. The grey list seen on another Admin page with a search left typed (J21).
7. The column's entries moving 30px when a jump leaves, with no press on the column (J24).
8. The column scrolling inside itself, its cut foot (J28); the Filter panel's cap and its hanging over the jumps (J37).
9. The fill's spacing and the hairline's trigger (J34); the no-hover jump (J30).
10. The 12 drawing differences, each side by side (J39).
11. The landing's mapping and its own run (J42); one stopping space for every road (J45); the keys' lift's new limit (J44).
12. Counts all or none; one to a row with counts; SE200's band; three jumps in two rows (J49, J50).
13. "Nearest" the frame after the draw; spaces only as cleared (J54).
14. "People · 0" keeping its heads, a squadron with nobody included (J55); a "0 people" fold listing an arrival; the tag's
    gap; no tag in the block (J56); an admin with no right over 149 told the day a man joins it (J66).
15. D3101's three readings — his own Undo counts, a pick after a change he saw, a Save with no pick; "his access" all of
    it; any change between versus a difference at Save (J57, J59, J60).
16. D2730's open reading — one press, several pieces of open work changed (J61).
17. Hunter with 150 picked on Squadron config: whose counts the list shows (J65).

## Corrections
1. **A16's `Cin`** finds Cinder on People as well as Cinch under Outgoing → `cinc` (J20).
2. **F56's and F62's `her`** finds 142's Basher too → `heron` (J56, J66).
3. **Kestrel's Plan of 150**: the scenario brief says the `world` presses end it; the kit's press looks for him on 150's
   People, where U5 moved him, so the staged worlds keep it ("From other squadrons · 4" on 150; "also plans 150" on 149).
   Kept so the worlds match the approved drawings and cards (both made by the same presses). J64 records what he gets on
   150; F06's "From other squadrons n" is 4.
4. **`world`'s empty block on 142**: heading "▾ From other squadrons" with no count, its jump "From other squadrons 0" /
   "Others 0" — the build brief's R1 (D2730's list): expected, not a fault; pictured once (PU-D, J50).
5. **A01's counts**: Saber's `world` 149 reads "People · 10" and "From other squadrons · 3" — checked.
6. **F57's search** between the Undo and the Save names no string; `osprey` used (it finds Osprey alone on 142's page).
7. **Mako's posting**: the sheet said "On 4 Jan: archived, account suspended." — no last-admin hold words; still RECORD on
   the day (S4).
8. **Checked and correct, no change:** 142's "People · 59", Outgoing 1, Incoming 1, block 1 on `jump142`; 149's "· 9"
   everywhere on `cards` and "142 · 60 people" (Cinch counts until his date, Basher not until his); 150's People 0,
   Outgoing 1; the phone's looks per zoom (the build report's table); `?savefail` (his D1666); `bol`, `hun`, `kes`, `bas`,
   `outlaw`, `mako`, `ad2`, `zzqq`.

## Clashes — the host's settlements
- **S1 — a fifth entry drawn into the column (F29) against "do not invent a fifth entry" (A24).** Settled: no entry is
  added; the scenario brief's limits name a "Display" entry in the column as not built, so not a scenario. J27 measures the
  column as built.
- **S2 — a mouse press, then Space (F38: RECORD; A15: "the page moves down without folding").** Settled: EXPECTED is the
  build brief's ("a jump pressed by the mouse, then the Space bar — the page moves down, no group folds"; R10: the keys move
  only after a press by the keys); each Space is also recorded; a fold is a FAIL (J16).
- **S3 — the hold across the 821px crossing and a phone turn (A21: RECORD any unruled keeping; F34: dropped).** Settled:
  dropped is EXPECTED — the roll-call's row from the build report ("the hold dropped"); the lit jump after is recorded
  (J32, J52).
- **S4 — 150 past 4 Jan (F55: "the page with no man at all"; A41: do not assume zero, the sole admin's hold).** Settled:
  RECORD what the page and counts show (J25, J55); F55's SHOW HIM (heads kept over nothing) only if the page has no man.
- **S5 — the "Not saved" band's set-up (F41: as the save-band drawing check makes it; A23: the `?savefail` switch).**
  Settled: the `?savefail` switch, his D1666 test switch, the same one the save-band check uses — a stand-in, named (J38).
- **Open — not settled here, RECORD / SHOW HIM:** D3101's "changed while open" — any change between, or a difference still
  at Save (J57 (d), J60); D2730's several pieces at one press (J61); Kestrel's rights on 150 with Plan of 150 (J64);
  Hunter's 150 pick on Admin (J63 step 2, J65); the entries moving when a jump leaves (J24); the grey list with a search
  left typed (J21).

## Set aside, with reasons
- **A46 — a second admin's change reaching an open row; A48's remote side; F59's card-66 case; F60's "a request answered
  elsewhere":** cannot be walked: two admins at once (two tabs never sync until a reload; leaving Users closes the row).
  Carried by `msq-s2-u6-d3101.test.tsx` and the turned rejudge tests, listed NOT EXERCISED (sheet §10, §13).
- **F29's fifth entry:** S1.
- **A27 (real finger motion, a real pinch, the spring, Safari's toolbar) and F17's real glide:** reachable only on his
  iPhone; J15 records what WebKit shows, the rest goes to his look card.
- **Lessons 7 and 18:** cannot apply (the map says why).
- **Duplicates merged:** F01+A01+A02 → PU-D; F02+A01+A02 → PU-P; A03 → J01; F03+A04+A05+A06 → J02; F04 → J03; F07+A07 →
  J04, J05; F08 → J05; A08 → J06; F09+A12 → J07; F10+A13 → J08; F11 → J09; F12+A14 → J10; F13+A09 → J11; F14+A10 → J12;
  F15 → J13; F16 → J14; F17+A27 → J15; A15+F38 → J16; A11+F25 → J17; F18 → J18; A18+F19+F20 → J19; F21+A16 → J20; F22 →
  J21; F23 → J22; F24+A17 → J23; F26+A20 → J24, J51; F27+A41 → J25; F28 → J26; F29 → J27; F30+A24 → J28; F31 → J29; F32 →
  J30; F33 → J31; F34+A21 → J32, J52; F35 → J33; F36+A22 → J34; F37 → J35; F39 → J36; F40+A25 → J37; F41+A23 → J38;
  F42+A50 → J39; F43 → J40; F44 → J41; F45+A28 → J42; A29 → J43; F46+A26 → J44; A30 → J45; F47+A31 → J46; F48 → J47;
  A32 → J48; F49+A19 → J49; F50 → J50; F51 → J51; F52 → J52; F53+A42 → J53; F54+A36+A37 → J54; F55+A38 → J55;
  F56+A39+A40 → J56; F57+A43 → J57; F58 → J58; F59+A44 → J59; A45 → J60; F60+A47 → J61; A49 → J62; F05+A33 → J63;
  F06+A34 → J64; F61+A35 → J65; F62+A35+A40 → J66. Every A01–A50 and F01–F62 is in one of these or set aside above.

## The split — four walker runs on one frozen build, about 90 minutes each
Each run starts from its own fresh copies of the worlds; a scenario that archives, deletes or moves the clock does it in
a fresh copy. The order is the order to walk; **"if time"** is walked last and a cut is named.

- **D** (his PC, U6's own behaviour, 35): PU-D → J04 J05 J06 J07 J08 J10 J11 J12 J13 J14 J16 J17 → J19 J20 J21 J22 J23 →
  J27 J29 J30 → J34 J35 J36 J39 → J40 J42 J43 J45 → J54 J57 J58 → if time: J18 J09 J41.
- **E** (his PC's other sizes, the other Admin pages, his answered leads, 34): J02 → J05 J06 J08 J16 (their E parts) →
  J28 J29 J32 → J34 J35 J37 J38 J40 J41 → J46 J47 J48 → J24 J25 → J53 J55 J56 → J59 J60 J61 → J63 J64 J65 J66 → J01 J09
  → if time: J26 J33 J62.
- **P** (his iPhone, 31): PU-P → J04 J05 J06 J07 J08 J10 J11 J12 J13 J15 J17 → J19 J20 J22 J23 → J31 J52 → J34 J35 J36
  J37 J39 → J42 J44 J45 → J54 J57 (a) → if time: J18 J29 J40.
- **Q** (phones at every zoom, the phone's other Admin pages, his leads on a phone, 27): J03 → J49 J50 J51 → J34 J35 J37
  J38 J39 J44 → J11 J17 J54 (their PC200 / SE200 parts) → J24 J25 → J46 J47 J48 → J53 J55 J56 → J63 J64 J66 → if time:
  J01 J45 J26 (and J51's hundred).
- Cuts if a run is long: D may leave J18 to the cells already walked; E may leave J62 and J26; Q may leave J51's hundred
  men. J04, J07, J20, J42, J54, J57 stay whole.
