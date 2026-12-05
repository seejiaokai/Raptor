Model: Opus 5.5 (claude-opus-5-5) — walker E of U6's FULL check (chat 235's night, 3 Dec 26).

# U6 walk — walker E's report (his PC at its other sizes, the other Admin pages, his answered leads)

**Build:** the FIXED frozen build `D:/wt/u6-dist-2cbe70819`, bundle `index-T2fanHcW.js` (checked on every load), served
inside the test browser at `http://localhost:4796` (no port held). **Worlds:** my copies in `.tmp/n235-e/worlds/`
(`world`, `jump142`, `cards`), laid by `layWorld` into a fresh context each script; `jump142`/`cards` asserted whole
("People · 59", four jumps) on each load. **Sizes:** PC = Chromium STARTED at 1.25, 1536×730, nothing emulated; PC150 /
PC200 / PC67 = started at 1.25×zoom with the window divided by the zoom (1.875 1024×487; 2.5 768×365 — the phone's layout;
0.8375 2293×1090 — the passes' own way); W2560 = scale 1, 2560×1300 (and 2560×1440 for a page that does not scroll);
SHORT = 1536×460 / 461 / 487 at 1.25; N822 = 822×730; widths for J32 drawn by the browser's own window bounds (CDP), never
a viewport. Fonts: Arial (every fit here is Arial's; his iPhone draws Apple's wider letters). **Presses:** every press at
the part's own measured middle (`page.mouse.click`); searches emptied by the keys; no driver click or fill on anything
pinned; selects (seat, CAT, role, Data period) set through the select itself. **Clock:** Playwright's clock installed at
the real now, then moved with the page left open — only in J25, J55 (4 Jan), J56/J25 (14 Dec), J24's column read and
J61 — a stand-in, named. **Walking time:** about 41 minutes of the 90 (09:40–10:21 by the PC's clock); stopped to write
this with the cuts named below. No console error, page error or failed request on any page of any script (`errs []`
throughout). Pictures: `docs/img/handpass/2026-12-03-msq-s2-u6/e/` (334); logs and dumps `.tmp/n235-e/`.

## Faults first

**F-E1 — FAIL: at SHORT 460, the focus ring of "Squadrons" is cut at the column's foot** (J29 / J28).
- Presses: his PC at 1536×460, Hunter, `jump142`, Users mid-list; press beside the name badge, then Tab through the top
  bar into the column: Users, People, Outgoing, Incoming, From other squadrons, **Squadrons**, Squadron config, Data.
- What showed: the column scrolls inside itself (432 tall in 255); Tab brings "Squadrons" to the clip's very foot — its
  box ends at 326.0, the column's clip at 326.0 — and its ring (1.6px wide, 1.6px out) reaches 3.2px past the clip, so its
  bottom stroke is not painted. Read as painted pixels through the entry's middle: "Data" (clear inside) paints two ring
  pixels `59.198.232` under its border; "Squadrons" paints none — the border's row, then the page's own dark straight away.
- Expected (J29): "each ring whole, none cut at the column's sides or its scroll edge".
- Reproduced twice (`e-j29r` measure, `e-j29p` painted pixels). Pictures `J29r-h460-6-SquadronsPlace.png` (the column,
  Squadrons ringed at the foot), `J29p-h460-Squadrons.png` beside `J29p-h460-Data.png`.

**F-E2 — FAIL: Admin opened on the phone's first screen (window 820 wide), the window then drawn to 1024 — the desktop
draws Users but U6 is not running on it: no jump lit, the lit jump never follows the list, and the root has no stopping
pad, so rows reached by Shift+Tab stand under the top bar and the band** (J32 (d), found walking it; reproduced three
times: `e-s15` (Saber, `world`), `e-j32d`, `e-j32e` (Hunter, `jump142`)).
- Presses: a window 820×730 at 1.25; sign in; open Admin by the burger's drawer → the first Admin screen (four entries, no
  jumps — correct); draw the window to 1024 (the browser's own bounds).
- What showed: Users drawn with its list of four jumps, **none lit**; `scroll-padding-top` `auto` and no `--pin-band`. A
  wheel from the top to the foot: still nothing lit at any place. Mid-list, the search pressed, Tab down 30 stops, then
  Shift+Tab up 20: seven focused rows left under the band (Hex at 86, Havoc 33, Grit 0, Echo 138, Drifter 86, Diesel 33,
  Dash 0 — the band's foot at 151), so the keys go out of sight. Pressing "People" brought the jump back to life (lit,
  heading at the line 172.2); a space typed into the stuck search and Tab onto Filter / "+ Add a person" did not move the
  page on either road.
- The control, the same 1024 window reached by the Users entry: People lit at rest, "From other squadrons" lit at the
  foot, the pad 103.2 + 61, no row under the band.
- Expected (J32): "exactly one set of jumps… the pad follows the layout"; J46: "back to Users… the pad back once, right
  for the layout".
- Pictures: `J32-d-820-admin-first.png`, `J32-m1024.png` (Users drawn, nothing lit), `J32d-first-screen-then-1024-0.png`
  beside `J32d-entry-at-1024-0.png`, `J32e-first-screen-then-1024-under-1.png` (the focused row hidden under the band).
- To check (not proven): the same road on his iPhone — Admin's first screen upright, then turned on its side (874 wide,
  the desktop's layout) — walker P's J31/J52 ground.

## The re-walk of fix round 1 (his PC, started at 1.25, 1536×730; then 150% and 200%) — `e-rw1`, `e-land`, `e-f5h`

| | his PC | PC150 | PC200 (the phone's layout) |
|---|---|---|---|
| **F1** spaces into the stuck search | **PASS** — mid-list no hold 1500 → 1500 ×3; People held 137 held; Incoming held at the end 3229 held; the lit jump unchanged (`RW-F1-pc-*.png`) | **PASS** — 1500, 136, 3291 held (`RW-F1-pc150-*.png`) | **PASS** — 1200, 192, 3388 held (`RW-F1-pc200-*.png`) |
| **F2** Tab onto the stuck row | **PASS** — search pressed mid-list (1500): Tab → Filter → "+ Add a person", Shift+Tab back to "Data", Tab down again onto search, Filter, Add: 1500 at every stop; a press on the band's blank strip, then Tab/Shift+Tab: 1500 (`RW-F2-pc-a-tab-down.png`, `-b-band-tab.png`) | **PASS** — the same, 1500 at every stop | **PASS** — search → Filter → the jump row: 1200 held; Shift+Tab past the search reaches "‹" (scrolled away) and the page goes to 0 to show it — the browser bringing an off-screen control, as before |
| **F3** Page Up 300 / 600 ms into a run | **PASS** — others → people, no white, keys on the page, the place decides (`RW-F3-pc-pageup-*.png`) | — | (J08 (b) below: PASS) |
| **F4** mouse press on a jump, Space, Space | **PASS** — People from the foot: 137 → 725 → 1313, nothing folds; Incoming from the top and Outgoing mid-list: at the end, no move, no fold; the keys on the page, no ring (`RW-F4-pc-*.png`) | — | (J16 below: PASS) |
| **F5** the visible half of a row under the band | **PASS** — Nomad (117–170, band foot 118) and Relay (94–146) open in place, the page unmoved, editors to 466 / 443 (`RW-F5-pc-1.png`, `-3.png`) | **PASS** — Otter, Ratchet, Rune open in place (`RW-F5-pc150-*.png`) | **PASS** — Fable, Piston open in place; Hunter's own row opens nothing anywhere, mid-screen too (`RW-F5H-pc200-Hunter-mid.png`) — his own row never opens (people-accounts, D322), not the band |
| **F6** "+ Add a person" mid-list | **PASS** — twice: 1500 → 0, row foot 172.4, form 182.4 (10 under), the keys in Callsign (`RW-F6-pc-*.png`) | — | — |
| J54's cleared search | **PASS** — Kestrel under "▸ 149" (142 → None), `kes` (follows into View only), three Backspaces → 0 → 3448, the row whole at the foot 587–730, None kept (`RW-J54-pc-*.png`) | — | — |
| a bell landing's ring | **PASS** — Saber gave Kestrel Plan of 142; Hunter from the foot pressed "Kestrel · Given Plan of 142 · Saber": Kestrel ringed (2px blue inset) 421–473, clear of the band (118), "From other squadrons" lit, keys not moved (`RW-LAND2-1-bell.png`, `-2-landed.png`). Hunter's two own lines ("Given View of 150", "Given Plan of 149") ring nobody on 142 — RECORD | — | — |
| a jump's stopping line | **PASS** — People from the foot: heading 126.5 at the line 126.2, white painted `241.244.247` (`RW-STOP-pc-*.png`) | — | — |

Relay (F5) opens where it stood, so its name line stays under the band — as the fixer recorded (his SHOW HIM, unchanged).

## Every scenario of my share

**J02 — each other Admin page with the list standing.** Steps 1, 2, 4: **PASS** — pointer on Squadrons, Squadron config,
Data: every entry and jump at the same place before and in the frame after the press (0px); the list under "Users",
none lit; the pressed entry lit; root pad `auto`, no band, no stuck row on each page; back on Users "People" lit, pad
57.2 + 61 (`J02-1-*-pressed.png`, `J02-*-page.png`; the FAIL in the log was my check reading `auto` as a pad). Step 3
(part) RECORD: Squadrons shows "142 Home base · 61 people / 149 · 10 / 150 · 1 person"; a squadron opened
(`J02-3-squadron-142-open.png`); the place form not walked. Step 5 **RECORD**: Saber's "+ New squadron" opens a form
(number, place, first admin, "The first admin gets Plan of 150, full access to it, so 150 starts with an admin.", Save,
Cancel); **Escape does nothing — the form stays open** (`J02-5-new-squadron-open.png`, `J02-5-after-escape.png`). Step 8
(part) RECORD: the period choices draw "OLDER THAN Pick a date ▾", "DATE Pick a date ▾", and a month calendar ("Tap the first
day, then the last") (`J02-8-data-period.png`); "Clear old clutter…" pressed once with no date picked arms nothing (not
established — no full period). Steps 6, 7: **NOT WALKED** (time).

**J05 — a short page (Kestrel, `cards`, 149).** W2560×1440 (the page does not scroll): **SHOW HIM** — People lit at rest;
Incoming pressed: nothing moved (0 scrolls), Incoming lit, its heading painted white; a wheel → still Incoming
(`J05-W2560x1440-0-rest.png`, `-1-incoming-white.png`, `-2-after-wheel.png`). PC67 (247px of travel) and W2560×1300 (31px)
**RECORD**: every jump from top, half and foot ends lit as pressed, white each; the lit jump at 0 / half / full travel:
PC67 people / … / others; W2560 people / people / others (`J05-PC67-travel-*.png`, `J05-W2560-travel-*.png`). The
A07 set-up (a spare 149 man posted out) not made.

**J06 — the lit jump follows the list.** PC67 and W2560, `jump142`: **PASS** — down people → outgoing → incoming → others,
up the reverse (`J06-PC67-jump142-*.png`, `J06-W2560-jump142-*.png`). PC67 `cards` 149: **PASS**. W2560 `cards` 149 (31px
of travel): **RECORD / SHOW HIM** ("in view" near the end) — read every 4px: down people to 16, others from 20 (Incoming
never lit going down at 4px steps); up others to 23, incoming at 19, people from 15 (`J06-W2560-cards-4px-end.png`).

**J08 — his own scroll during the run (PC200).** (a) one wheel notch up 300ms into the run to "From other squadrons":
**PASS** — the hold ended at once (people lit), no white; RECORD: the wheel did not stop the browser's own run — the page
went on to 3494 of 3599 and the place lit "others" there (`J08-pc200-a-wheel-up.png`). (b) Page Up: **PASS** — others →
people, 436, no white. (e) **RECORD (lead)**: Incoming held at 3388; Filter opened (the page did not move); **one wheel
notch over the open Filter panel scrolls the page 100px** (the panel, 234 tall, has nothing to scroll inside) and the lit
jump goes by place to "From other squadrons" — reproduced (`e-j08e`); at his PC the same wheel moves nothing (the page at
its end) and Incoming stays lit (`J08e-pc200-1-filter-open.png`, `-2-after-panel-wheel.png`, `J08e-pc-*.png`). The
scenario expected "still lit (not page scrolls)"; here it is a page scroll. Arrows in the search box: no move. Escape from
the panel puts the keys on Filter. (f) **RECORD**: at PC200 Incoming can reach the line, so the reading's case (nothing can
move) is not made here: a wheel 60ms after pressing Incoming was swallowed by the run (ended at 3388, Incoming lit); after
rest the wheel moved 100px and the place lit "others" (`J08-pc200-f-*.png`). (d) scrollbar drag: **NOT WALKED** (no
scrollbar to grab in this headless browser).

**J16 — the keys and the pointer (PC200).** Mouse then Space: **PASS** — Incoming from the top then Space, Space: to the
end, no fold; People from the foot then Space, Space: 192 → 469 → 746, no fold, the keys on the page
(`J16-pc200-mouse-*.png`). Keys: **RECORD** — Enter on Incoming: the keys land on its heading's fold button (ring 2px), the
run not cut (3388), the next Tab inside the group (Basher); Space on Outgoing: the same; Space on People: the keys on
"People · 59" itself with a 2px ring — **SHOW HIM** (`J16-pc200-*-Enter.png`, `-Space.png`). Grey jumps (`hun` typed): Tab
still stops on all three grey jumps — **SHOW HIM** (`J16-pc200-grey-tab.png`).

**J28 — a window shorter than the column.** SHORT 460, 461, 487 and PC150: **SHOW HIM** — the column scrolls inside itself
(432 in 255 / 256 / 282; PC150 430 in 237); its box ends 134px above the window's foot at every height (460 → 326, 487 →
353), so it scrolls though room is left below it; at its end "Data" whole (256–314 in a clip to 326); the page's end: the
column's top still 71 under the bar; pressing Squadrons and Data and back: no entry moved, no jump lit on the other pages
(`J28-*-0-top.png`, `-1-column-end.png`, `-2-page-end.png`). **RECORD**: eight wheel notches over the column ran on into
the page once the column had reached its end (page 0 → 720). The ring at the column's foot: F-E1.

**J29 — Tab through the column (SHORT 460).** Order: Users, People, Outgoing, Incoming, From other squadrons, Squadrons,
Squadron config, Data, then the search; the page did not move at any stop (900). With `hun` typed the grey jumps are
still four stops — **SHOW HIM** (`J29-h460-hun.png`). Rings: **FAIL** at "Squadrons" (F-E1); all others whole.

**J32 — the window drawn across 821px.** Incoming held, 900 → 830 → 822 → 821 → 820 → 700 → back → 1024: **PASS** — exactly
one set of jumps each time (the column's list ≥ 821 — 821 is drawn as 822 by the browser — the phone's row at 820 and
below); the hold dropped at the change (S3) — RECORD the lit after: 830 others, 822 incoming (place), 820 others, 700
incoming…; "People" pressed after each change stopped at that layout's line (128.1 / 127.8 desktop; 150.1 / 149.8 phone);
the pad desktop 58.8 + 61 (103.2 + 61 at 900 where the bar wraps), phone 48.8 + 93 (`J32-w*.png`). Open work across 820
and back (Saber, `world`): **RECORD** — a row open with an unsaved View pick: kept open, pick kept; Add open with
"Walkwide": kept; Filter open with Pilots ticked: kept open, tick kept (`J32-a-*`, `J32-b-*`, `J32-c-*.png`). At 820 with
Users not opened: the first Admin screen, no jumps. Then 1024: **FAIL** — F-E2.

**J34 — the leak look.** PC67, PC150, PC200, W2560, N822 (slow 20px through the sticking point and back, a quick run to
the foot and back, the Add form open slowly): **PASS** — once stuck, nothing of the list in the strip from the bar's foot
to the band's foot or 3px beside the card's edges at any step (the read found the page's own head there before sticking
— the read is live); the hairline only while stuck (desktop `#accTop::after` 1px `42.49.58`; PC200 `.od-topwrap::after`
1px — `J34h-pc200-*.png`) (`J34-*-0-rest.png`, `-1-slow-sticking.png`, `-2-quick-mid.png`, `-3-foot.png`). The host's
sweep and band probe read painted pixels; this read is `elementFromPoint`.

**J35 — states the sweep never had (PC150).** (b) Filter open, scrolled until stuck; (c) a row open under the band; (e)
`an` typed: **PASS** — no leak (`J34-pc150-filter-*`, `J35-pc150-c-row-under-band.png`, `J34-pc150-search-*`). (a) the Add
form open = J34 pc150-add (PASS). (d) a landing's ring under the band: NOT WALKED.

**J37 — the Filter panel's own room.** PC150, PC200, SHORT 460, at rest / stuck / "Nobody matches.": **PASS** — its foot
inside the screen with 8 or more clear (PC200 at rest 8.6, the panel capped to 180 and scrolling inside itself — **SHOW
HIM** the cap); all 15 ticks and "Clear all" reached by Tab with the page unmoved; Escape returns the keys to Filter;
desktop: a jump pressed with the panel open closes it and the run goes (Incoming lit) (`J37-*-open.png`,
`J37-*-jump-with-panel.png`). The PC200 panel hangs over the row of jumps — SHOW HIM.

**J38 — the "Not saved" band while pinned (`?savefail`, his D1666 switch — a stand-in).** **PASS** — Outlaw's role changed
and saved while stuck: "Not saved — keep this page open / Retry"; recorded every frame: in the one frame it appears
(375ms) the bar's foot goes 57 → 93, the pinned row 69 → 105, the column 71 → 107, the page 1400 → 1436 (Outlaw's row held
at 322) — no gap, no overlap (`J38f-1-band-first.png`); "People" then stops at 162.5 on the line 162.2 under the taller
bar; Retry → still "Not saved" (no false success); a fresh normal tab: no band, the pad 57.2 (`J38-*.png`). "Focus a low
box" not walked.

**J40 — Tab into the stuck row (PC200).** **PASS** — People held at 192: search, Filter, the four jumps, and back by
Shift+Tab: 192 at every stop, People still lit (`J40-pc200-held.png`).

**J41 — Tab down the rows (PC200).** **PASS** — 70 stops (search, Filter, four jumps, "+ Add a person", 59 rows, the
headings, Basher, View only): no focused control under the band or pinned rows (`J41-pc200-last.png`).

**J46 — where the pad must be gone.** **PASS** — from Users stuck to Squadrons, Squadron config, Data, Edit Schedule,
View-only Sched, Inputs, Quals, Logic, Leave War, Tracker, Help, signed out, Ranger signed in: the root's pad `auto`, no
band on every one (`J46-*.png`); back by the Users entry and by a jump pressed on Data: 57.2 + 61, Incoming lit
(`J46-back-by-jump.png`). Quals' add-person opener, a bell line back, Tab low on Quals and the Leave War: NOT WALKED.

**J47 — the member view and signing out.** **PASS** — Incoming held; the name badge pressed → "Hunter · Member", View-only
Sched, no Admin, no list; pressed again → Admin back; Users fresh: People lit, y 0, search empty; signed out, in as
Kestrel → his own 149 page ("People · 10", two jumps) (`J47-*.png`).

**J48 — Users hidden, a request unseen (part).** **RECORD** — a request to 142 made at the sign-in screen (Walknova); Hunter
signs in onto Data: no jump lit, the list "People 61 / From other squadrons 0", the Users entry "Users 1 · 1 waiting for
access" (`J48-1-data-request-unseen.png`); then Users: "Waiting for access" above People, no jump for it
(`J01-4-hunter-users.png`). The Undo / day-change while hidden: NOT WALKED.

**J24 — an Undo that removes a group.** **RECORD**: the top bar's Undo cannot take back an archive, a restore or a posting —
after archiving Ace its button is grey, titled "Adding, archiving or restoring a person, and a posting, aren't undone
here — use Restore, Delete or the posting sheet's own Undo. A delete is final." (D350) (`J24-1-after-archive.png`). So the
group-removing Undo is the posting sheet's own Undo in the Leave War — NOT WALKED (time). **E's part — SHOW HIM**: when
Incoming left with the day (14 Dec, the clock stand-in, no press on the column), "From other squadrons" moved 258 → 228 and
Squadrons 303 → 273, Squadron config 368 → 338, Data 434 → 404 — every entry below 30px up (`J24-col-1-before-14dec.png`,
`J24-col-2-after-14dec.png`).

**J25 — the day passing (the clock stand-in).** 1–2 **PASS** — Incoming held; 14 Dec 00:00:01 with the page open: Basher on
People, "People · 60", no Incoming heading or jump, "From other squadrons" lit by place (the page at its end); 4 Jan 27:
Cinch gone from Outgoing, two jumps (People, From other squadrons) and a new "▸ Archived · 1" (Cinch) (`J25-1-*`, `-2-*`,
`-3-*.png`). 3 **PASS** — `cards`, Saber on Squadrons, 14 Dec with no reload: "142 · 61 people, 149 · 10 people, 150 · 1
person"; 149's Users: People 10, no Incoming, "▸ 142 · 61 people" (`J25-3-*.png`; the FAIL in the log was my count reader).
4 **RECORD (S4)** — 4 Jan, `cards`: 150's page "People · 1" — Mako still there, "Mako is 150's last admin. The posting waits
until 150 has another admin." on his row and as a note; no Outgoing; 142's foot "▸ 150 · 1 person"
(`J55-4-150-after-4jan.png`, `J55-4-142-after-4jan.png`). The copy with Users hidden: not walked.

**J53 — the Plan line's words.** **PASS** — Saber, `world`: Kestrel's short row on 142 → "Full access to 142, every page,
except making its admins, changing their sign-ins or who has Plan."; Hunter's on 149 → "…149…"; Hunter's on 150 → "…150…"
(`J53-saber-*.png`). RECORD: a member's row (Ranger on 150) reads "Plan is for admins only."; Hunter on 149 opening Saber's
row under "▸ 142": no Plan offered, "149 Full access", Save, Cancel, "Edit on 142 →" (`J53-hunter-149-Saber.png`). The
phone's wrap: Q's.

**J55 — "People · 0" (Mako, `cards` 150).** **RECORD** — "People · 0" with its SIGN-IN / ROSTER heads (foot 307), nothing
under them, then "▾ Outgoing · 1" at 331 (24 below), Mako "posting out 4 Jan · Overseas Sqn"; no "Nobody matches."; the jump
"People 0" pressed runs, its heading 126.5 at the line 126.2; `zzqq` → one "Nobody matches.", People not drawn
(`J55-1-mako-150.png`, `-2-people0-pressed.png`, `-3-zzqq.png`). 142's last-row gap for comparison, a tick, a new empty
squadron: not walked. Past 4 Jan: see J25 4.

**J56 — counts as of today.** **RECORD** — Admin → Squadrons on `cards` today pictured (`J56-1-squadrons.png`; my text
reader missed its "Home base · n people" lines — read by eye there and, after 14 Dec, in J25 3); 142's "▸ 149 · 9 people" opened lists ten names, Heron alone tagged
"posting in 14 Dec" in amber `229.168.59`, **its tag 36px after the name — SHOW HIM** (card c72 drew it touching)
(`J56-2-142-fold-149.png`); `heron` → still "▾ 149 · 9 people"; Pilots ticked → still 9; Kestrel's 149: "People · 9",
"▾ Incoming · 1" (`J56-4-kestrel-149.png`). 14 Dec: 10 on both pages with no reload (J25 3). Other counting places, Heron's
block row, a new squadron's "0 people": not walked.

**J59 — an Undo changing a line the short row does not show.** **RECORD / SHOW HIM** (D3101 reading 2) — Saber, `world`: on
150 gave Osprey View of 150, Saved; on 142 opened Osprey under "▸ 149", picked View; the top bar's Undo ("Undo — View of 150
given · Osprey") → the page stays on 142, the row stays open with View picked, the note "Undid: View of 150 given · Osprey";
Save → refused: "Osprey's row changed while it was open, so nothing was saved. Open it again.", the row closes; after:
Osprey None of 150 (the Undo) and None of 142 (nothing saved) (`J59-*.png`).

**J60 — a sign-in taken back.** **PASS** — Ace given a sign-in on 142 ("Ace can sign in now"); on 149 his short row under
"▸ 142", View picked; Undo ("Undo — giving a sign-in") → the row closes with "Ace's row changed while it was open, so
nothing was saved. Open it again."; Redo ("Redid: giving a sign-in") → the pick does not come back (`J60-*.png`). Undo/Redo
back to the opening values then Save: **NOT ESTABLISHED** — an Undo of the sign-in always closes the row, so that case needs
an access line (J57 (d), walker D's).

**J61 — one press, several pieces of open work (F60 side) — SHOW HIM.** Hunter, `jump142`, the clock stand-in: "+ Add a
person" open (Walknine, a seat and CAT; Post in not set) and Basher's row under Incoming open with a sign-in typed; the
clock to 00:00:01 of 14 Dec, nothing pressed: Basher moves to People with his row still open and its typing kept — the
open row now ~3000px above the view; the Add form kept. (i) the row's "Give sign-in" → "Basher can sign in now" (saved, no
changed-row note); the Add form untouched (Walknine kept). (ii) "Add person" → "Walknine added to the roster — set flight
and quals on the Quals page", added on the new day with no new-day warning; Basher's row still open with its typing
(`J61-i-row-*.png`, `J61-ii-add-*.png`). With no seat the form answered "Pick pilot, WSO or personnel" first (my first
run). The A47 side (a request approved with other open work): NOT WALKED.

**J63 — a squadron picked while scrolled.** **RECORD** — Hunter at 142's foot ("others" lit), 149 picked: 149's page, its own
jumps (People 9, Incoming 1, From other squadrons 3), "From other squadrons" lit, the page at 614; 150 picked (View): View-only
Sched, no Admin at all; Saber, 150: People 0, Outgoing 1, From other squadrons 4 (`J63-*.png`). Unsaved work at the pick:
not walked.

**J64 — each viewer's own page and jumps.** **PASS** — Kestrel 149, Mako 150 (no picker), Saber 142/149/150, Hunter 142/149:
People first, "From other squadrons" last, Outgoing/Incoming only where their headings are, counts their headings'; Hunter on
150 (View) and Kestrel on 142 (View): no Admin; Ranger, Osprey: no Admin (`J64-*.png`). **RECORD**: Kestrel on 150 (Plan of
150 in these worlds) gets Admin on 150's page — People 0, Outgoing 1, From other squadrons 4, "Squadron config · 150"
(`J64-ad9-150.png`).

**J65 — the list's counts only ever the page he may open.** **PASS** — every viewer: the list on Squadrons and on Squadron
config equals the Users page he then gets. **RECORD / SHOW HIM**: Hunter with 150 picked has no Admin at all (View-only
Sched), so the "150's set-up beside 142's counts" case cannot arise.

**J66 — the fold's tag, as each viewer.** **SHOW HIM** — Mako (no right over 149): "▸ 149 · 9 people" opened shows Heron
tagged "posting in 14 Dec"; `heron` from 150 → the same row and tag (`J66-*.png`). The rest (Mako untagged in "▾ 150", the
short rows' contents per viewer, `ad2` searches): not walked.

**J01 — waiting requests (part).** RECORD — at the sign-in screen an unknown sign-in gets "Request access — You're not on the
squadron's list yet…" (squadron, callsign/name, initials, seat, CAT); sent: Hunter sees "Waiting for access" above People
with no jump, "wknova@mail asked as Walknova · WN · Pilot · CAT OCU · 3/12 10:17", Give access / Refuse; the Users entry "1
waiting for access". "Give access" opens "On the roster" / "New person" (the roster way a callsign picker; the new way
filled "from what he gave"); "Add person and give access" → "Walknova added — wknova@mail can sign in now", People and its
jump 61 → 62 together, "Nobody is waiting for access." (`J01-*.png`). The roster link and Refuse: NOT WALKED.

**J09 — a run longer than 1.5 s (PC200).** **PASS / SHOW HIM** — People from the foot: run 1500ms, lit "people" on every
frame, white first painted at 1534ms (after rest); "From other squadrons" from the top: run 1516ms, lit on every frame,
white at 1534ms (`J09-pc200-*.png`) — the white comes after rest, not on arrival.

**J26 (if time) — a reload while scrolled.** **RECORD** — at the foot of Users a reload brings the app back on View-only
Sched at the top (not Users), from its first frame. The browser's Back: NOT WALKED.

**J62 (if time) — a refusal, then another try (part).** **PASS** — "Ace" in Add → "Ace is already taken — callsigns must be
unique", nothing added; corrected to Walkfix → one man added, "People · 62" and the jump 62 agree (`J62-*.png`). The
midnight and pinned / calendar cases: NOT WALKED.

**J33 (if time):** NOT WALKED — the browser's zoom keys cannot be pressed in this headless browser; a zoom change mid-page is
for a real window.

## Lessons the scenarios name — what showed
- 1 states × readings: J25, J32, J53–J56, J59–J61, J63–J66 read per state — F-E2 is a state (Users drawn by a layout
  change) the jumps never learned.
- 3 feedback after a press: every note recorded word for word (J01, J59–J62, J38).
- 5 a box moved into sight: J37, J38, J41 PASS; F-E2 leaves Tab's rows under the band.
- 9 lists measured: J28 the column (134px short of the window), J55 gaps, J56 the tag 36px.
- 10 hidden and shown: J46, J47, J48, J26 — and F-E2 (Users shown by a resize, not by its entry).
- 11 the ends: J05 (31px and 0px of travel), J06 (4px steps), J25 the year's turn.
- 14 boxes from the code: every press measured at the part's own place.
- 15 a bar's own fill: J38 frame by frame — none showing through.
- 17 shows/hides/resizes both ways: J32 (both directions, open work kept).
- 22 painted pixels: F-E1 read as painted pixels; whites read by painted colour.
- 23 what a tap opens: J47 (the badge), J02 (Escape on "+ New squadron" closes nothing).
- 24 the top bar: J38 (the bar grows, all below follow in one frame); J32 (the bar wraps at 900).
- 25 made through the app's own controls: every set-up by presses (selects by their own control).
- 26 what stays under the hand: J08 (a wheel over the open panel reaches the page — PC200).
- 27 neighbours measured: J24's column entries 30px up; J02 0px.
- 29 the clock past midnight: J25, J61 (the stand-in).
- 31 fitted, scrolling inside itself, real windows at 125%: J28/J29 — F-E1.
- 32 a ruled word's reading both sides: J05, J06, J08 (f), J09, J16, J59, J61 pictured both sides where reachable.
- 33 every line read as its reader: J53, J55, J59–J62, J64–J66.

## Not walked (the 90-minute cap — I stopped at about 41 minutes of walking to keep room for this report; nothing silent)
J02 6, 7 and the place form; J01 the roster link and Refuse; J08 (d); J24 by the posting sheet's own Undo; J25 the copy with
Users hidden; J26 Back; J32 nothing else; J33; J35 (d); J38 "focus a low box"; J46 Quals' opener, a bell line back, Tab low
on Quals / Leave War; J48 the Undo / day change while hidden; J53 the phone wrap (Q's); J55 the comparison gap on 142, a
tick, a new empty squadron; J56 other counting places, Heron's block row, a new squadron's "0 people"; J60 the opening-values
case (not reachable by a sign-in); J61 the A47 side; J62 the midnight and calendar cases; J63 unsaved work at a pick; J66
the short rows per viewer.

## What only his PC (or his iPhone) can show
- A real wheel's notch size and a real scrollbar drag (J08 (d)); a real zoom change mid-page (J33).
- F-E2's road on his iPhone turned on its side (not proven here).

Walk: 334 pictures · 34 scenarios on the run (33 walked whole or in part, 1 not walked: J33) + the fix-round-1 re-walk (F1–F6,
J54, a landing, a stopping line; F1, F2, F5 at 150% and 200%) · 2 open findings (F-E1, F-E2) and 2 leads (J08 (e) the wheel
over the open Filter panel at PC200; J02 5 Escape on "+ New squadron").

Scripts (`raptor-port/scripts/handpass/n235/e/`): `e-lib.mjs` (walker D's library copied, sized launch, the fixed build);
`e-rw1.mjs`, `e-land.mjs`, `e-f5h.mjs` (the re-walk); `e-s1.mjs`, `e-s1b.mjs` (J02 J05 J06); `e-s2.mjs`, `e-j08e.mjs` (J08 J16
J40 J41); `e-s3.mjs`, `e-j29r.mjs`, `e-j29p.mjs` (J28 J29 J32); `e-s4.mjs`, `e-hair.mjs` (J34 J35 J37); `e-s5.mjs`,
`e-j38f.mjs` (J38 J46 J47); `e-s6.mjs` (J53 J55 J56 J63–J66); `e-s7.mjs` (J09 J24 J25); `e-s8.mjs` (J59); `e-s9.mjs` (J60);
`e-s10.mjs`, `e-s11.mjs`, `e-s14.mjs` (J26 J01 J48); `e-s12.mjs` (the clock: J24's column, J25 3–4, J55 4 Jan); `e-s13.mjs`
(J61); `e-s15.mjs`, `e-j32d.mjs`, `e-j32e.mjs` (J32's open work, F-E2); `e-s16.mjs` (J02 3/5/8, J62). Each run from
`raptor-port/`; every browser each opened was closed at its end.
