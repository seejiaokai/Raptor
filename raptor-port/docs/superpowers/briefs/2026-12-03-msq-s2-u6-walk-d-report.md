Model: Opus 5.5 (claude-opus-5-5) — walker D of U6's FULL check (chat 235's night, 3 Dec 26).

# U6 walk — walker D's report (his PC)

**Size:** Chromium *started* at 1.25 (`--force-device-scale-factor=1.25`), window 1536×730, no viewport emulated (the page
read `innerWidth 1536, innerHeight 730, devicePixelRatio 1.25` on every open). **Build:** the frozen `D:/wt/u6-dist-c0e4c9cf6`,
bundle `index-CxDVcAOk.js` checked on every load, served inside the test browser at `http://localhost:4795` (no port, no
server). **Worlds:** my copies `raptor-port/.tmp/n235-d/worlds/` laid by `layWorld` into a fresh context each run; 142's
"People · 59" and the four jumps asserted after every jump142 load. **Clock:** the real day (3 Dec 26, Singapore), never
moved. **Fonts:** Arial (the test browser's) — every fit here is Arial's, not his iPhone's. **Console / page errors / failed
requests:** none on any page of any run. **Time:** about 45 minutes of walking, inside the 90-minute cap.

**Walk:** 415 pictures · 34 of 35 scenarios walked (J18 cut, its cells walked in J19–J23) · 6 open findings (F1–F6 below,
each reproduced at least twice).

Pictures: `raptor-port/docs/img/handpass/2026-12-03-msq-s2-u6/d/`. Scripts: `raptor-port/scripts/handpass/n235/d/`.

## Faults first

**F1 — Typing into the stuck search box moves the page up about 38px for every key (J20 step 6). FAIL.**
- Presses: Hunter, jump142; wheel to mid-list (y 1500); press the stuck search box at its middle; type one space.
- Showed: the page moves 1500 → 1462; two more spaces → 1423 → 1385 (each key another 38–39px), the page's height
  unchanged, nothing else redrawn. Mid-list with People held: 137 → 98. At the page's end with "Incoming" held: 3229 → 3190
  and the hold ends — "From other squadrons" lit.
- Expected: "nothing changes and the page does not move (measured); a held jump stays."
- No code of the app asks for it: every scroll call the page makes was logged (none). The browser itself brings the typing
  point "into view" below the page's new stopping line (the root's pad 118.2; the stuck box's top 78.6). The build report
  says "a person's tap or key does not do that" — on his PC's Chromium a real key does.
- Pictures: `J20-6-space.png`, `J20-6r-mid-nohold-1-space.png`, `J20-6r-mid-people-held-1-space.png`,
  `J20-6r-end-incoming-held-1-space.png`, `J20-6u-spaces.png`, `J20-6t-space.png`. Scripts: `d-j20s`, `d-j20t`, `d-j20u`.

**F2 — Tab onto the stuck top row moves the page by hundreds of pixels (J40). FAIL.**
- Presses: Hunter, jump142, mid-list (y 1500); keys on the column's "Data"; Tab, Tab, Tab.
- Showed: keys to the search box → page 1500 → 826; to Filter → 490; to "+ Add a person" → 153. Twice, the same numbers. No
  scroll call from the app's code (logged). Shift+Tab up the rows from the first row under the band moves the page only to
  show the row the keys reach (correct).
- Expected: "the page does not move when the keys land on a stuck control (measured each stop) … Any jump of the page is a FAIL."
- Pictures: `J40-tab-down.png`, `J40-r-tab-down.png`, `J40-r-shift-tab-up.png`. Scripts: `d-s10`, `d-j40r`.

**F3 — Page Up during a jump's run stops the run but keeps the pressed jump lit, and whitens its heading off screen (J08 b). FAIL.**
- Presses: from the top press "From other squadrons" (mouse, at its place); 300ms later (and again at 600ms) Page Up.
- Showed: the run stops mid-list (y 997; 2389 at 600ms) with People's rows filling the screen, yet "From other squadrons"
  stays lit (with a focus ring — the keys are on it) and its heading, 2,640px below, turns white. Three times.
- Expected: "Page Up → the hold ends at once, the place decides, no white later from the cut run." At rest, Page Up does end a
  hold correctly (J07 k: People lit by place).
- Pictures: `J08-b-pageup.png`, `J08-b-repro-pageup-300ms.png`, `J08-b-repro-pageup-600ms.png`. Script: `d-j08b`.

**F4 — A mouse press on a jump, then Space, then Space folds that group (J16; settlement S2). FAIL.**
- Presses: from the top, mouse press on "Incoming" at its place; wait for the white to go; Space; Space.
- Showed: the first Space moves the keys onto the "Incoming" heading (a ring appears, page unmoved); the second Space folds it
  ("▸ Incoming · 1"), the page moves 55px and the lit jump becomes "From other squadrons". The same for "Outgoing" from the
  top and from mid-list (4 of 4).
- Expected (S2, the build brief): "the page moves down, no group folds … a pointer press never sends the keys to the heading."
- Pictures: `J16-5-mouse-then-space.png`, `J16-r-incoming-top-0-mouse.png`, `J16-r-incoming-top-1-space.png`,
  `J16-r-incoming-top-2-space.png`, `J16-r-outgoing-mid-2-space.png`. Script: `d-j16r`.

**F5 — Pressing the visible half of a row the stuck band half-covers opens it out of sight (J36 c, a RECORD scenario; against
PU-D's "nothing opens out of sight"). FAIL (reads as a fault; host to judge).**
- Presses: mid-list, the mouse on the lower part of a row whose top is under the band (Nomad; Relay).
- Showed: the row opens and the page jumps about 305px down (1530 → 1836; 2100 → 2405) in one step; the open row's top stands
  at −219 / −211 — the whole editor above the band, only its last few pixels showing under it. No scroll call from the app's
  code. A row pressed in mid-screen opens in place (no move). One press 7px under the band's foot opened nothing (Quill).
  My reading, unverified: the browser's own scroll anchoring.
- Pictures: `J36-c-half-row-pressed.png`, `J36-c-repro-3.png`, `J36-c-repro-4.png` (mid-screen, in place). Script: `d-j36c`.

**F6 — "+ Add a person" pressed mid-list stops 64px short of the page's top (PU-D 7, J17). FAIL against the scenarios' words.**
- Showed (3 times): the page at y 64, the top row at 72.4–108.4 (not stuck), the form 10 under it, the keys in Callsign; the
  card's "USERS" head is out of sight. Cancel leaves the page at 64.
- Expected: "the page to its top, the form 10 under the row" (his card 67's words: "brings the page back to its top").
- The build report's table records 64px as built ("the page to 64px from its top") — a builder's reading of "its top"; SHOW
  HIM if the host does not count it a fault. Quals' "+ Add person" opener, by contrast, opens Users at y 0 (J45).
- Pictures: `PU-D-7-press.png`, `PU-D-7-form.png`, `J17-1-add-open.png`, `probe-top.png` (the page at 0 for comparison).

## Every scenario on my run

**PU-D (Hunter jump142 1–8; Saber world 9–12)**
- 1 PASS — column: Admin; Users lit in its card with People 59 · Outgoing 1 · Incoming 1 · From other squadrons 1, People
  lit; Squadrons, Squadron config, Data. `PU-D-1-column.png`, `PU-D-1-page.png`.
- 2 PASS — slow wheel (100px notches) to the foot and back: the column never moved (0 of every notch); the top row stuck at
  69.2–105.2 under the bar (57.2), band to 117.2 (~60); hairline 1px only while stuck, none at rest. Lit: People → Outgoing
  (3000) → From other squadrons (3100); back: Incoming (3029) → People (2929) — at 100px notches one short heading is skipped
  each way (the wheel's step, trap 4; J06's 20px notches show every step). `PU-D-2-*.png`.
- 3 PASS — each jump from the top: lit at once, lit every frame, the heading painted white (241,244,247) about 1.02s, grey
  after a ~233ms fade. `PU-D-3-*-stop.png`.
- 4 PASS — Outlaw's row opened mid-list, closed by Cancel, by the row, by Escape; lit unchanged. `PU-D-4-*.png`.
- 5 PASS — Filter: Pilots ticked ("Filter · 1"), Clear all (panel stays open), closed by Filter, a press outside, Escape (keys
  back on Filter); counts never changed. `PU-D-5-*.png`.
- 6 PASS — `hun`: People 59 lit, the other three grey in place; cleared by the keys: all live. `PU-D-6-*.png`.
- 7 FAIL — F6.
- 8 RECORD — the bell's panel drops over the band and covers the search where they meet (`PU-D-8-bell.png`); the Schedules
  menu opens at the left, clear of the band; Insights opens. The desktop's bar has no History control and the name badge has no
  menu (it switches to the member view) — those two not walked.
- 9 PASS — 149 "People · 10", "From other squadrons · 3"; "+ Add a person": opener gone, keys in Callsign; Walkone (Pilot, a
  CAT, no sign-in) → "Walkone added to the roster — set flight and quals on the Quals page", People · 11, jump "People 11", form
  cleared; Role offered only once a sign-in is typed; Walktwo with `wktwo@mail` and Post in 4 Dec → "Add person and sign-in" →
  "Walktwo added — wktwo@mail can sign in now", "▾ Incoming · 1" and its jump, People still 11; Quals and the Leave War list
  both; Squadrons "149 · 11 people"; `wktwo@mail` signs in (WALKTWO · MEMBER). A reload returns to the sign-in screen (the app
  keeps no session); signed in again → the same counts. `PU-D-9-*.png`.
- 10 PASS — Ranger's row: sign-in, Role, access lines, Save/Cancel; "What each role allows" opens and closes; 149 → None,
  Cancel, reopen → View again; None and Save → "Saved", row closed; Suspend → "Ranger suspended", red sign-in dot; Ranger's
  sign-in: "Your access is suspended … Ask an admin to enable it when you're back."; Enable → "Ranger can sign in again"; his
  Schedules menu then 142 and 150 (no 149). Jester → "Give sign-in" → "Jester can sign in now", one row. `PU-D-10-*.png`.
- 11 PASS — Walkone archived ("Walkone archived"; People 10, "▸ Archived · 1"); "Save name" → "Renamed Walkuno"; Restore
  with Post in today → "Walkuno restored — he'll be asked to check his quals and CAT", People 11. `PU-D-11-*.png`.
- 12 PASS — Delete once → "Tap again to delete Walkuno" with "Goes: his account, his Quals row, every day still to come. Days
  he flew keep his puck. Can't be undone."; Cancel → nothing deleted. `PU-D-12-*.png`.

**J04 PASS** (12 presses + a repeat) — People stops at 126.5 against the line 126.2 from the top, mid-list and the foot;
Outgoing, Incoming, From other squadrons run to the end, the pressed one lit on every frame, never two. Run lengths: People
215ms (top) / 698 (mid) / 1050 (foot); the others ~1066 from the top, ~785 mid-list. White from ~30ms after the run's last
scroll, ~1.02s, ~233ms fade. The jump already at the line: no move, white at 158ms, grey at 1.42s. **SHOW HIM**: one stopping
line; the white after rest; Chromium's run up to ~1.1s. `J04-*-stop.png`, `-white`, `-after`.

**J05 RECORD** (Kestrel, cards 149 — A07's set-up of a spare 149 man posted out **not made**; the page as cards gives it):
the page scrolls 614px; lit at 0 People, at half People, at the foot "From other squadrons"; Incoming pressed from anywhere →
page to its end, Incoming lit and white, its heading at 189.3 (cannot reach the line). `J05-travel-*.png`.

**J06 PASS** — 20px notches: down People → Outgoing (2980) → Incoming (3020) → From other squadrons (3080); up Incoming → Outgoing
→ People; the same with the squadron folds opened. **SHOW HIM**: what "in view" means near the end. `J06-closed-*.png`, `J06-folds-*.png`.

**J07** — (a)–(h) PASS: a press on an empty part, opening Basher's row, the search box (page unmoved), Filter, a wheel at the
end, Tab, hovering the column, `bas` typed — "Incoming" kept every time. (i) one notch up → "From other squadrons" by place;
(k) Page Up at rest → People by place — RECORD. (j) NOT WALKED: the headless browser draws no scroll bar. (l) NOT WALKED: no
browser find bar headless. After a bell landing: a press on an empty part and the search kept People, a wheel ended it — PASS.
`J07-*.png`.

**J08** — (a) PASS: a wheel notch up mid-run ends the hold at once (People lit), no white later (the browser's own run then
carried on to the foot, the light following by place). (b) **FAIL — F3**. (c) P's. (d) NOT WALKED (no scroll bar headless).
(e) PASS: a wheel over the column at the end and over the open Filter panel, arrows in the empty search, Space on Filter —
"Incoming" kept (a wheel up over the column scrolls the page — the place decides). (f) **SHOW HIM**: a wheel within 120ms at the
end ends the hold ("From other squadrons"); after rest it leaves "Incoming" lit. `J08-*.png`.

**J10** — (a) "From other squadrons" then People 200ms later: only People lit, page at People, only People white — PASS. (b)
Outgoing, then Incoming inside Outgoing's white and inside its fade: Outgoing's white goes, Incoming's shows, never two — PASS.
(c) three fast presses: one white — PASS. Leaving Users mid-run and coming back: no late white — PASS. A landing during a run:
only the landing's jump, no white (J42) — PASS. (d) **RECORD/SHOW HIM**: Enter moves the keys to the heading at the press, so a
quick Shift+Tab lands on Cinch's row; the browser's focus scroll stops the run at 3076 with "Incoming" still lit and its heading
off screen (759 of 730); the next Enter opens Cinch's row. `J10-*.png`, `J10-d-trace-1.png`.

**J11 PASS** — Outgoing folded by its heading → its jump still "Outgoing 1"; pressed → "▾", runs, white; pressed again → stays
open; the jump's box did not move (380,198 before, at, after). "From other squadrons" folded → its jump opens it, "▸ View only"
stays folded. **SHOW HIM / RECORD**: with `cinc` typed and the group folded, the jump opens it and it stays open after the
search is cleared; open after leaving Admin and returning and after picking 149 and back; the heading itself pressed near the
foot folds it and the page moves 55px. `J11-*.png`.

**J12 PASS** — Outlaw's row changed (sign-in typed, 149 → View); every jump pressed, scrolled, waited: the same row open with
the same values each time, no note, Undo unchanged ("Undo" disabled before and after). One Undo after a real change (Kestrel
given View of 142) → "Undid: View of 142 given · Kestrel" — not a jump; Osprey's open pick kept. Cinch's open row with
Outgoing pressed: heading at 126.1, the row whole under it (157–506). Saber's 149 short rows NOT WALKED. `J12-*.png`.

**J13 PASS** (reduce motion) — each jump: the page there in one frame, white from the first frame for ~1s, gone with no fade.

**J14 PASS** — "Incoming" pressed on Squadrons, Squadron config and Data: Users opens, runs, Incoming lit and white. A grey
jump (`cinc` left typed) pressed on Squadrons: nothing. From Data with Users left at its foot, People → heading at the line,
page at 137 (RECORD). (a) a changed row after Squadrons → Outgoing, and after Squadrons → Users: the same row and value, no
note — PASS. (b) NOT WALKED. `J14-*.png`.

**J16** — **FAIL — F4.** Tab through the jumps: each ring whole (1.6px). Enter on folded "Outgoing": opens, keys on its
heading (ring), page at the end; next Tab → Cinch's row — PASS. Space on folded "Incoming": opens, keys on its heading — PASS.
**SHOW HIM**: Space on People → keys on "People · 59" with a 1.6px ring; grey jumps (`hun`) still stopped on by Tab, Enter on
a grey one does nothing. `J16-*.png`.

**J17** — **FAIL — F6** (the 64px stop); the rest PASS: the hold ends, People lit; a sign-in typed brings Role, cleared takes it
away; Personnel leaves CAT empty, Pilot fills it; every jump with Add open — form stays open, People 59, the search widens to 457
while the button is gone, each heading where a plain jump puts it; Callsign kept "Walkjump"; Cancel → search back to 337 wide.

**J19 RECORD** — folding Outgoing, then Incoming, at y 2990: the lit jump judged again in the first frame (Incoming, then
From other squadrons), never two, never none. Cinch's row opened at the end: Outgoing lit at once (the page grew); closed: back.
With Incoming held: Basher's row opened and closed, page unmoved, still Incoming; Personnel ticked → page shrank (y 276), the
place decided. Undo, a short row, "What each role allows" and Add as redraws NOT WALKED. `J19-*.png`.

**J20** — 1 PASS (`hun`: the three grey in place, 0px moves); 2 PASS (grey jumps by mouse and Enter: nothing); 3 PASS (`cinc`,
`bas`, `kes` each leave only their own jump live; the hidden hold does not come back); 4 RECORD (at the foot, the stuck box
pressed and `hun` typed: the page to its top, Hunter's row in sight at 234, People lit); 5 PASS ("Nobody matches." in sight,
every jump grey, none lit); **6 FAIL — F1**; 7 PASS (Saber 149: `bol` — Bolt under "▾ 142", every jump grey; `hun` — "From
other squadrons" live). `J20-*.png`.

**J21 SHOW HIM** — with `cinc` left typed, on Squadrons the list shows People grey, Outgoing live, Incoming and From other
squadrons grey; grey People pressed: nothing happens, nothing says why; Outgoing → Users opens with `cinc` still typed and
runs. `J21-*.png`.

**J22 PASS** — Incoming pressed; `hun` → Incoming grey, People lit; cleared → People (the old press does not come back).

**J23 PASS** — Personnel: "Filter · 1", "Showing 3 of 59 · Clear", Outgoing, Incoming and From other squadrons each keep their
whole count with "Nobody matches."; their jumps live; Outgoing pressed runs to its empty heading. `cinc` with the tick →
"Nobody matches.", all grey; cleared → back. "Clear all" (panel stays open) and the "Showing … · Clear" line each clear it.
`J23-*.png`.

**J27 PASS** — the column 71–504 (432px, no inner scroll) at the top, mid-list and the end.

**J29 PASS** — Tab from the name badge: Users, People, Outgoing, Incoming, From other squadrons, Squadrons, Squadron config,
Data, the search, Filter; each ring whole inside the column; page never moved. **SHOW HIM**: with `hun` the four grey jumps are
still stops; on Squadrons the same four. `J29-*.png`.

**J30 RECORD** — an unknown sign-in (`wkreq@mail`) asked 142 from the "Request access" screen it reaches ("Request sent").
The Users entry then reads "Users 1 / 1 waiting for access" (the line replaces "Sign-in and roster"; the card 124 tall either
way); one fill on the card, nothing doubled inside. Hovering a jump changes nothing but the pointer — **SHOW HIM** (no hover
look). The entry's middle, icon and "›" each open Users (People lit, page at 0). On Squadrons the card is unlit and still
shows "1"; the bell lit. `J30-*.png`.

**J34 PASS / J35 PASS** — a sweep through the sticking point (8px notches) and to the foot and back, plain, with an open editor,
Add open, a search typed, a Filter-empty state and Filter open: nothing of the list between the bar and the band or through it
once stuck (hit-tested every 12px × 3px across the card and 14px beyond each edge). The reader's hits before sticking with Add
open are the Add form's own heading inside the unstuck row's 12px (pictured) — not a leak. Hairline 1px (42,49,58), only while
stuck, 16px past each side. **SHOW HIM**: the fill's spacing and the hairline's trigger. `J34-*.png`, `J35-*.png`.

**J36** — (a) RECORD: the Post in calendar (walked from the Add form: no archived man on jump142) is a full-screen layer with a
scrim over everything, so it never meets the band. (b) NOT ESTABLISHED (no row with a sign-in just under the band in reach).
(c) **FAIL — F5**. (d) NOT WALKED. (e) PASS: presses on the band's blank parts open nothing.

**J39 PASS** — the first line 18px under the top row; the Add form 10px under. **SHOW HIM**: the states for the side-by-side
with the drawings (`J39-top-rest.png`, `-form-open-top`, `-search`, `-empty`, `-reached`; Mako's three jumps
`J39-mako-three-jumps.png`: People 0 lit · Outgoing 1 · From other squadrons 4); the 12 drawing differences are the host's run.

**J40 FAIL — F2.**

**J41 PASS** (if time) — 63 Tab stops from "+ Add a person" down to "From other squadrons": no focused control under the band.

**J42 RECORD (People, Archived, Incoming, block, View only walked; Outgoing, home fold, Waiting not walked)** — set-ups by the
app: Hunter posted Ace to SANS and Anvil overseas today; Saber restored Anvil with Post in 14 Dec, gave Kestrel Plan of 142,
lowered it to View. Lines: "Posted out · now SANS", "Posted out · archived", "Given Plan of 142 · Saber", "Plan of 142 ended ·
Saber". Each landing: the man ringed (2px blue inset), in sight below the band, no heading white, the keys not moved. From
View-only Sched, from Users at its foot, from Squadrons: People → People lit; Archived → no hold (place: From other squadrons);
Anvil's line after his restore → lands in Incoming, Incoming lit; block and View only → "From other squadrons" lit. A landing
during a run → only People lit, no white. After a landing a wheel → the place decides. (Deviation: one world for all branches,
the postings made in turn.) **SHOW HIM**: the mapping and the landing's scroll. `J42-*-1-landed.png`.

**J43 RECORD** — through a search (`zzqq`): the search cleared, ringed in Incoming. A tick that hides him (WSOs + CAT A, Ace a
pilot): every tick cleared ("Filter"), Ace ringed. His own row open with a sign-in typed: kept open with the typing, a note
"Type the sign-in name (the defence mail address)" showing. Another man's row open and changed (Outlaw 149 → View): it closes,
the change gone, no note, it does not come back. A folded group: not walked. `J43-*.png`.

**J45 RECORD / SHOW HIM** — the roads' stops on his PC: a jump — the heading at 126.5 (line 126.2); a bell line — the man
ringed in sight (307–473), never under the band; "+ Add a person" mid-list — F6; Quals' "+ Add person" → Users at y 0, the
form 10 under the row, keys in Callsign; Tab — F2; a cleared search with a row open (J54) — the row whole at the foot
(587–730). Not walked: the "Not saved" band, the keys' lift (P, Q). `J45-quals-opener.png`.

**J54** — 1 PASS: Kestrel's short row under "▸ 149" (142 → None), `kes` (he follows into "View only", pick kept), cleared by
Backspace, select-all Delete, the box's ✕, and select-all + one space: each time one scroll (0 → 3448) and the row whole at the
foot (587–730), the pick kept. (e) RECORD: Escape in the box closes the row, the search stays "kes", the pick is lost. 2
RECORD: no row open → nothing moves; a row in sight, its search cleared → it is kept in sight (moved with the list, whole). 3
PASS (Cinch under Outgoing: whole after clearing); archived row and tall editor NOT WALKED. 4 PASS (Saber 149: Hunter under
"▸ 142", View, `hun`, cleared → back under 142, View kept, whole). 5 RECORD: a WSOs tick hiding Kestrel, the search cleared →
his open row is not shown anywhere. `J54-*.png`.

**J57 SHOW HIM** (Saber, world; Plan is greyed for Osprey, a member, so (a) picked None in its place): (a) Undo → "Undid:
View of 142 given · Osprey", the open row follows to None, the pick kept; `osprey` typed and cleared → the row whole in sight;
Save → nothing saved, the row closes: "Osprey’s row changed while it was open, so nothing was saved. Open it again." (b) Undo
first, then View, Save → the same note. (c) Undo, no pick, Save → the same note. (d) Undo then Redo (back to the opening
values), None, Save → "Saved" — RECORD. (e) after each refusal, a fresh open, pick, Save → "Saved" — PASS. `J57-*.png`.

**J58 PASS** — Osprey's short row, View picked; "▸ 150" opened and closed, `mako` typed and cleared, a tick on and off, jumps
pressed, top to foot → Save "Saved". An Undo of an unrelated step (Kestrel's) then Save → "Saved". Past midnight NOT WALKED.

**J09 PASS** (if time; every squadron fold, "▸ Archived" and "View only" opened, max 3884) — People from the foot (1147ms) and
From other squadrons from the top (1114ms): the lit jump never changed before the run ended; the white began 34ms after the
last scroll. **SHOW HIM**: the white after rest.

**J18 NOT WALKED** — cut (the brief allows it): its cells are walked in J19–J23.

## What only his PC's real wheel and scroll bar can show
The scroll bar drag (J07 j, J08 d) — the headless browser draws none. The browser's find bar (J07 l). A real wheel's step near
the foot (trap 4): the wheel here is Chromium's own input at 20–600px a notch.

## Lessons my scenarios name — what showed
- 1 (states × readings): J19's first frames, J20's searches, J23's ticks, J54's four clears — read per state; F1 and F5 live
  in states (stuck + typing; stuck + half-covered row) no table cell named.
- 2 (ordinary gestures): slow 8px and 20px notches, quick 300px notches — PASS; F3 lives in an ordinary Page Up.
- 3 (feedback after a press): every Save/Undo/landing note recorded; J43's silent drop of another man's change noted.
- 5 (a box moved into sight, at rest): J54, J42 — whole in sight; F2, F5 — the browser moves the page wrongly.
- 14 (boxes from the code): every jump, heading, stuck control and editor box found by its id — F2 found by Tab.
- 20 / 26 (a gesture the ways a hand makes it; what stays under the hand): F4 (mouse then Space), F3 (Page Up mid-run).
- 22 (painted first frames): the white judged by painted colour each frame; J19's first frames.
- 27 (neighbours measured): J11's jump boxes did not move; J17's search width 337 ↔ 457.
- 30 (a picture after each step): every deciding step pictured.
- 31 (real windows at 125%): Chromium started at 1.25, no emulation — F1, F2, F5 are this window's.
- 32 (a ruled word, both sides): J08 f, J21, J29, J30, J57 pictured both sides.
- 33 (every line read as its reader): the notes recorded word for word above.

## Scripts (all `raptor-port/scripts/handpass/n235/d/`, run from `raptor-port/`)
`d-lib.mjs` (the library) · `d-probe`, `d-probe2`, `d-probe3` (reads of the screen) · `d-s1` (PU-D 1–8) · `d-s2` (PU-D 9),
`d-s2b` (PU-D 9's reload, 11, 12), `d-s2c` (PU-D 10) · `d-s3` (J04 J05 J06 J10 J13) · `d-s4` (J07 J08) · `d-s5` (J11 J12 J14
J16 J17) · `d-s6` (J19–J23) · `d-s7` (J27 J29 J30 J34 J35 J36 J39) · `d-s8` (J42 J43) · `d-s9` (J54 J57 J58) · `d-s10` (J40
J41 J45 J09) · `d-s11` (J12 Undo, J58 Undo, J43, J07 after a landing) · `d-j30` (J30) · reproducers `d-j08b`, `d-j10d`,
`d-j16r`, `d-j20s`, `d-j20t`, `d-j20u`, `d-j36c`, `d-j40r`. Raw logs in `raptor-port/.tmp/n235-d/` (not committed).
Script mistakes of mine, corrected and re-run (not app faults): a colour reader that confused Outgoing with "Others" (both
"o"), J20's and J16's own judges' patterns, the bell lines' selector, a reload that needed a fresh sign-in, the request form's
seat. Every browser and script I started is stopped.
