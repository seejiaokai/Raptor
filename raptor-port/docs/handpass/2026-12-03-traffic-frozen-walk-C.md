# [TRAFFIC-FROZEN] — walker C's report (final, 3 Dec 26)

Build: `raptor-port/.tmp/tf-walk-dist` served on 4196 (bundle index-DeQgf7Aa.js, checked against the folder). Scripts:
`raptor-port/scripts/handpass/tf-walk-c-*.mjs` (lib, fix = fixture, g1–g6 = scenario groups, probe1–8 = route finding
and one lead). Pictures: `raptor-port/docs/img/handpass/2026-12-03-traffic-frozen/C/<group>-<size>/`, each with its
`log.txt` (the run's version line first). The cited runs are g1-D v3, g1-P v3, g2-D v2, g2-P v3, g3-D v2, g3-P v3,
g4-D, g4-P (print only), g5-D, g5-P (second run), g6-D, g6-P. Folders named `attempt1-*` are earlier failed attempts
(script faults, below) — not cited. `probe*-*` folders are route finding.

## Summary
24 scenarios in list C, each walked on D (Chromium 1536×864 at 1.25) and P (WebKit 402×874, touch) unless a row says
otherwise. **PASS 24** (on their core) · **FAIL 0** · **RECORDED 1** (Astra 16's Unpublish route) · **NOT REACHED 6
halves** (listed at the end). First-rank checks F4 and F5: no input window, stores popup, chip removal, + In-time, grip or
armed seat from any frozen face — nothing written on any frozen face, on either size, for admin or member.
Console errors, page errors, 4xx responses: **none** in any cited run (each log's last line).

## The fixture (every step through the app's own controls, proved each run)
Fresh world, admin `ad`, Edit Schedule's week, Monday 13 Jul:
- WAVE 1's Traffic window: Add row ×2, typed "ORIG ONE", "ORIG ONE B"; WAVE 2: "ORIG TWO" (Done / ✕).
- SODB (Common Programme) "+ add" pressed, ALL AVAIL pressed in the crew list → SODB carries ALL AVAIL.
- Four sign-off boxes picked (Saber), Publish day → "Monday published and approved" (Original).
- WAVE 1 line 1 → "AL1 ONE", signed, Publish AL1 → "Published AL1 · 1 item on Mon only".
- Waiting (not published): WAVE 1 + "DRAFT ONE"; WAVE 2 + "DRAFT TWO"; SODB renamed "SODB RENAMED" and its start
  07:45 → 07:50 by its own type-in-place boxes; VL's first jet's TPOD taken off through its C. Head reads "5 pending".
Proved on D and P in every run (the log's first lines).

## Results

### Group 1 — the other windows a frozen face opens (g1-D, g1-P; script `tf-walk-c-g1.mjs`, run v3)
Faces of Monday walked, on D and P: View-only issued (admin), View-only working draft (admin), Edit Schedule live
(control), Edit Schedule's look at the Original, the board live (control), the board's look at the Original, and
View-only issued as the member Ranger (signed out and in after the writes). On each, every opener pressed once, then
the model (Monday's day record, the inputs, the pending chips, Undo's state) compared before and after.

| Scenario | Size | Result | What the screen said | Pictures (g1-D / g1-P) |
|---|---|---|---|---|
| Fable F2 / Astra 15 (issued half) — ALL AVAIL count from a frozen face | D, P | PASS | Issued face (admin and Ranger), Edit Schedule's look at the Original and the board's look: window titled "SODB · Jul 13 · 07:45–08:15" (the issued name and time). Working draft, Edit Schedule live, board live: "SODB RENAMED · 07:50–08:15" (the waiting change). Reading only — nothing written on any face. Not walked: Astra 15's leave filed for a listed man, the weekend day and the OIL-earn half (see NOT REACHED). | D 03 (issued), 12 (draft), 21 (live), 36 (look), 45 (board live), 56 (board look), 62 (Ranger) / P 05, 21, 65, 101, 113 |
| Fable F3 / Astra 19 — ⓘ day details agree with the face | D, P | PASS | Issued: "✓ Published — APPROVED · at AL1", no edits line. Working draft and live: "… at AL1 · 5 unpublished edits". Edit Schedule's look: "… at Original". Each matches the version the head names. Board look: the ⓘ is not drawn on the board's look (nothing to press). | D 04, 13, 22 (live), 37, 63 (Ranger) / P 07, 23, 67, 115 |
| Fable F4 / Astra 17 — an input's own window from a frozen face (FIRST RANK if it opens) | D, P | PASS | Issued face, working draft, Edit Schedule's look: no input opener drawn at all (no input label button, no SANS card button); pressing the input row's words opens nothing. Board look: the SANS card is drawn, pressed → nothing opened, nothing written. Live control: Edit Schedule and the board open "Tally · 13 Jul" input window from the label and the SANS card. Not walked: changing the input's remarks/times after publishing (the fixture did not change an input). | D 05, 14, 38, 57 (board look SANS card), 64 (Ranger), 23 and 25 (live) / P 09, 25, 69, 103, 117 |
| Fable F5 / Astra 18 — stores "C", stores chips, + In-time, wave grip, a seat (FIRST RANK if a writer opens) | D, P | PASS | Frozen faces draw no "C", no + In-time, no grip; the stores show as plain chips (issued face shows the issued TPOD + 2 TKS though TPOD was taken off live). Pressing the stores chips and a seat's puck: nothing opened, nothing armed, nothing written. Live control: C opens "STORES CONFIGURATION"; a chip press toggles (wrote); + In-time adds a line (wrote) — as built. | D 06, 07, 15, 16, 39, 40, 58, 59, crop-VI-stores.png; live 26–28 / P 11, 13, 27, 29, 71, 73, 105, 107 |
| Fable F6 — a warning tapped on a frozen face | D, P | PASS | Issued, working draft, look, Ranger: the warning list opens from its bar, a line pressed — nothing written; no hide ✕ drawn on any frozen face (live Edit Schedule draws it, and its press hides the warning — as built). | D 09, 18, 42, 68 / P 16, 32, 76, 124 |

### Group 2 — every way out, the bar, the keys, long traffic (g2-D run v2, g2-P; script `tf-walk-c-g2.mjs`)
Fixture as above, then WAVE 2 given 13 lines on Edit Schedule (line 1 `2 X F-15 / <090 inbound / A&B / "NORTH"`, line 2
`<090 inbound / FL250`, ten "LINE n" lines, a long last line), published as AL2 ("Published AL2 · 5 items on Mon only"
— AL2 also carried the waiting changes, so WAVE 1's issued list is now "AL1 ONE | ORIG ONE B | DRAFT ONE"), then WAVE
2's first line changed to "LIVE CHANGED" (waiting).

| Scenario | Size | Result | What the screen said | Pictures (g2-D) |
|---|---|---|---|---|
| Astra 27 / Fable S32 — every way out | D | PASS | On View-only issued, View-only working draft, Edit Schedule live, Edit Schedule's look at the Original and the board (live): head ✕, a press on the grey, Escape, and (live) Done each close the window only — the page behind unchanged (same page, version selector, plans selector, scroll; the board still open on Monday), the model unchanged; on D the keys return to the Traffic button that opened it. A press inside the list (on a line) leaves it open. Read-only windows have no Done. (The first ✕ per face logged a scroll change: the script's own scroll-into-view of the opener, taken before the reading — fixed in v2, the other ways read "unchanged".) | 01–22 |
| Astra 28 / Fable S32 (bar) — the bar above the window | D | PASS | Grey starts at the bar's foot: veil top 57–58 under the app's top bar, 106 under the board's own bar. Board: Undo and Redo pressed with the window open → window stays open (toast "Undid/Redid: a change to the schedule" — the step undone here was lead L3's empty step, so the list did not change; a list re-read after a real traffic Undo is proved in group 5, U2); History, the bell, ✓ Done → the window closes first and the control does its own job once (changes window / bell list / board closed). Edit Schedule live: the same for Undo, Redo, History, bell, Insights. Edit Schedule's look: Undo pressable, window stays on the looked-at version ("ORIG TWO"), read only; bell closes it first. View-only issued: no Undo in the bar (none gained); bell, Insights close it first then open. Escape closes it afterwards. | 23–36 |
| Astra 29 / Fable S34 (D half) — long and odd traffic | D | PASS | Issued face (AL2): "Traffic · WAVE 2", all 13 lines exactly as typed — the `<`, `&` and quotes kept, the long last line wrapped whole; plain list, no boxes/✕/Add row/Done; the box 279–642 on an 864 screen, ✕ on top and pressable. Working draft: the same with "LIVE CHANGED" first, read only. Edit Schedule live: 13 typing boxes with the live text. Edit Schedule's look at AL1: "ORIG TWO" only (AL1's list). | 37–44 |
| Fable S33 — the keys on the issued face | D | PASS (core) + lead | Tab from the version selector reaches the Traffic button (10 presses); Enter opens "Traffic · WAVE 1" as issued, read only, no typing box takes the keys. Lead: the next Tabs walk OUT of the window onto the pucks behind the grey (picture 47 shows a puck ringed behind it), never reaching ✕; Escape still closes it. | 45–48 |
| Plans menu (for B's reference) | D | — | Edit Schedule's plans menu after AL2 offers "Original", "AL1", "AL2" each "read-only — look, don't change". | — |

### Group 3 — navigation and sign-out with a window open (g3-D run v2; script `tf-walk-c-g3.mjs`)

| Scenario | Size | Result | What the screen said | Pictures (g3-D) |
|---|---|---|---|---|
| Astra 25 / Fable S31 — a page tab | D | PASS | Issued window open ("AL1 ONE \| ORIG ONE B"); the top bar's Inputs tab → window closed, Inputs shown; back on View-only no window; WAVE 2's Traffic then opens its own issued list ("ORIG TWO"). | 01–04 |
| Astra 25 / Fable S31 — the week | D | PASS | With the window open the week chips have scrolled away with the day (not on screen); a press where the week's foot "›" sits closes the window only (still Jul 13). Then "Jul 20" → week Jul 20, no window; its Monday WAVE 1 Traffic opens Jul 20's own list ("No traffic booked.", a never-published day, the button carries no version). Back to Jul 13. A press where the calendar button sits with the window open: window closed, nothing else opened. | 05–08 |
| Astra 25 — hidden and shown again | D | NOT REACHED | Another tab brought to the front for 6 s: headless Chromium kept this tab "visible", and the app's idle time is longer than a walk can wait. The window was still open and unchanged on return — recorded only. | 09 |
| Astra 25 — the board's day controls | D | PASS | Board live, Monday WAVE 1 editor open; the board's "Tue 14" day chip (in the board's bar) → window closed, board on Tuesday; Tuesday's WAVE 1 Traffic opens Tuesday's own (empty) list. | 10–12 |
| Astra 26 — member view and sign-out | D | PASS | Editor open on Edit Schedule; the name badge → window closed, "SABER · MEMBER", on View-only; issued WAVE 1 → plain read list "AL1 ONE \| ORIG ONE B". Badge again → admin; Edit Schedule live opens the editor again (3 boxes). Logout with the editor open → sign-in shown, window gone. Ranger signs in on View-only: issued list read only; working draft "AL1 ONE \| ORIG ONE B \| DRAFT ONE" read only; no Edit Schedule tab. Admin signs in again: Edit Schedule opens the editor. | 13–19 |

### Group 5 — the plain-user round (g5-D; script `tf-walk-c-g5.mjs`)
A fresh world; Monday; the admin then Ranger.

| Scenario | Size | Result | What the screen said | Pictures (g5-D) |
|---|---|---|---|---|
| Fable U2 / Astra 30 (admin) | D | PASS | Typed "U2 ONE", "U2 ONE B" and "U2 TWO" in the editor, ALL AVAIL on SODB, published (Original). Changed line 1 → "U2 ONE CHANGED" ("1 pending"). View-only issued: "U2 ONE \| U2 ONE B"; working draft: "U2 ONE CHANGED \| U2 ONE B", both read only. Editor: row ✕ on "U2 ONE B" → gone; the top bar's Undo with the window open → back in the list; Redo → gone; Undo → back (D1645: the list re-read each time, the window stays). Escape closes. Published AL1: View-only issued WAVE 1's Traffic word underlined solid in AL1's lemon (rgb 248,243,55), opening "U2 ONE CHANGED \| U2 ONE B" read only. Edit Schedule's look at the Original: "U2 ONE \| U2 ONE B", read only, nothing written. Board's look at the Original: no Traffic button, no word (the Original changed nothing — the word shows only where a version changed traffic, D3014; B owns that). Bell: "Nothing new". Changes clock, All changes: the publications, sign-offs, Undo/Redo lines — no line from any look. | 01–14 |
| Fable U3 (geometry on D) | D | PASS | Look's read list: box 508–1028 × 402–520, ✕ 27×26 at its top right; the keys on the opening button, no typing box focused. (Phone run: below.) | 11 |
| Fable U1 (member, D) | D | PASS | Ranger: no Edit Schedule tab; WAVE 1 issued "U2 ONE CHANGED \| U2 ONE B" (closed by ✕); WAVE 2 "U2 TWO" (closed by the grey); working draft and back; a warning line pressed; ⓘ "at AL1"; ALL AVAIL "SODB · 07:45–08:15". Every window read only, each closed, nothing left open. | 15–22 |

### The phone runs of groups 2, 3 and 5 (g2-P run v3, g3-P run v3, g5-P run v2 — WebKit 402×874, touch; a picture within
~40 ms of each tap's lift (`*-tap.png`) beside each settled one)

| Scenario | Size | Result | What the screen said | Pictures |
|---|---|---|---|---|
| Astra 27 / Fable S32 — every way out | P | PASS | Issued, working draft, Edit Schedule live, Edit Schedule's look, board live: ✕ and a tap on the grey close the window only (page, selectors, board day unchanged; model unchanged); a tap inside the list leaves it open; live Done closes. Read-only windows have no Done. Grey from 49 (the phone's top bar foot), 75 on the board (its bar's foot). | g2-P 01–51 |
| Astra 28 / Fable S32 — the bar | P | PASS | Board: Undo/Redo with the window open keep it open; History, bell, "› Next day" (board to Tuesday), ✓ Done close it first and then do their job. Edit Schedule live and the look: Undo keeps the window (the look's still "ORIG TWO"); bell closes first. View-only issued: no Undo in the bar; bell and the ☰ menu close it first, then open. | g2-P 52–79 |
| Astra 29 / Fable S34 — long traffic, phone | P | PASS | Issued AL2: all 13 lines exactly, `<`, `&`, quotes kept, the long last line wrapped whole; the window 269–654 on an 874 screen, ✕ on top and pressable, the grey from the bar's foot; it fits without scrolling inside itself. Working draft and the look read only; the live editor 13 boxes. (No wheel or finger-scroll in mobile WebKit: the "page behind does not scroll" half was not testable here — D lead L2.) | g2-P 80–91 |
| Astra 25 / Fable S31 — page, week, board day | P | PASS | Issued window open; ☰ (the window closed at the menu press) → Inputs; back, no window; WAVE 2 its own list. With the window open the calendar button has scrolled away with the day (off screen); closed, the calendar → 20 → week of 20 Jul, its Monday WAVE 1 opens its own (empty, unversioned) list; calendar → 13 back. Board: "› Next day" with the editor open → window closed, board on Tuesday, Tuesday's WAVE 1 its own list. | g3-P 01–19 |
| Astra 26 — sign-out | P | PASS (member view half NOT REACHED) | Logout from the ☰ menu with the editor open → sign-in shown, window gone; Ranger: issued and working draft read only, no Edit Schedule; admin again: editor. The name badge (member view) is not drawn on the phone's bar — not walked on P. | g3-P 20–25 |
| Fable U2 / Astra 30 (admin) | P | PASS | As on D, every step: published, changed, issued vs working draft, row ✕ / Undo / Redo / Undo with the window open (list re-read each time), AL1 (word underlined solid lemon), the look at the Original read only, the board's look with no button, bell "Nothing new", changes list with no line from a look. | g5-P 01–19 |
| Fable U3 — the look-back on the phone | P | PASS | Edit Schedule's look at the Original, WAVE 1: read list "U2 ONE \| U2 ONE B"; the window 22–380 × 401–522 inside the screen; ✕ at 337,414 (27×29 — reachable, small, as on every face); the keys on the page (BODY), no typing box focused, so no keyboard would rise. | g5-P 15–16 |
| Fable U1 (member, phone) | P | PASS | Ranger: WAVE 1 and WAVE 2 read lists (✕, grey), working draft and back, a warning line, ⓘ "at AL1", ALL AVAIL "SODB · 07:45–08:15"; nothing left open. | g5-P 20–31 |

### Group 4 — the peek and the print (g4-D; script `tf-walk-c-g4.mjs`)

| Scenario | Size | Result | What the screen said | Pictures (g4-D) |
|---|---|---|---|---|
| Fable S41 — print / PDF | D | PASS | Edit Schedule's PDF button builds the print document "Monday Jul 13 Published — AL1 …"; it has no Traffic column at all — none of "ORIG ONE", "AL1 ONE", "DRAFT ONE" is in it. View-only Sched has no PDF button. So traffic never prints, issued or not. | 01 (the print document rendered) |
| Fable S41 — next-week peek | D | PASS | From the week of 6 Jul the peek "NEXT WEEK: CLICK A DAY TO LOAD IT" shows Monday 13 Jul as issued (SODB 07:45 with ALL AVAIL — the issued row, not the renamed one) and draws no Traffic button or word. | 02 |
| Fable S41 — print / PDF | P | PASS | The same: the print document carries no traffic, issued or working. | g4-P 01 |
| Fable S41 — next-week peek | P | NOT REACHED | The phone has no week chips and the peek sits past Sunday, reached by a swipe, which mobile WebKit cannot make (the run stopped there). The D run's peek draws no traffic. | — |

### Group 6 — the ALL AVAIL window when its version goes away (g6-D, g6-P; script `tf-walk-c-g6.mjs`)
The P run gave the same result on every line (g6-P 01–11; the ☰ menu's Edit Schedule for the page change).

| Scenario | Size | Result | What the screen said | Pictures (g6-D) |
|---|---|---|---|---|
| Astra 16 — Undo removes the version under an open count window | D | PASS | AL2 published as the last change; Edit Schedule's look at AL2; SODB's count opened (the window reads AL2's row). Top bar Undo (takes back AL2's publication) → the count window closed, the page left the look ("Live working copy"), nothing flashed. Redo → no old window came back; a fresh press opened the live row. | 01–05 |
| Astra 16 — the board's look | D | PASS | Board's look at the Original, SODB count → "SODB · 07:45–08:15" (the Original's); closed by ✕ → the board still on Monday, still "Original", same place; opened again and Escape → the window closed, the board stayed open. | 06–07 |
| Astra 16 — a page change with a frozen count open | D | PASS | View-only issued count open; the top bar's Edit Schedule tab → the window closed. | 08 |
| Astra 16 — Unpublish with the window open | D | RECORDED | Unpublish is drawn only on the live working copy; the frozen count windows come from the looks, which draw "Back to live copy" and "Load onto working copy" instead — the route cannot hold a frozen count window beside Unpublish. Not walked as a FAIL or PASS. | g1 face dumps |
| Astra 16 — a row moved/deleted under the issued count | — | NOT REACHED | The fixture renamed and re-timed SODB (the issued window kept "SODB · 07:45" — group 1) but did not move or delete a counted row. | — |

Leads from group 2 (outside the judging sources — each "to check"):
- L1 (keys): with a read-only Traffic window open on the issued face, Tab moves the keys to the pucks behind the grey
  and never onto the window's ✕ (picture g2-D/47). The window "holds no keys" by design; whether this differs from main's
  live window was not compared.
- L2 (wheel): the mouse wheel over an open Traffic window scrolls the page behind it (issued 703→1503, live 1561→2361);
  the window stays put and its wave scrolls out of sight (picture g2-D/38). Same on every face, the live editor too.
- L3 (phantom Undo step, live editor — probe7): pressing into a line of the LIVE editor and closing it with nothing
  typed lights Undo as "Undo — a change to the schedule"; pressing it says "Undid: a change to the schedule" and
  nothing on screen changes (g2's Undo/Redo presses above hit exactly this step). `probe7-D/log.txt`, pictures 1–3.

Note (script, not app): on P the fixture's rename typed "SODB RENAMED" after the old name ("SODBSODB RENAMED") — the
select-all key did nothing in WebKit; the working copy's name was simply that. It changes nothing in the reading.

## Errors seen
None: no console error, no page error, no 4xx response in any cited run, D or P (each `log.txt` ends `errors: []`).

## FAILs
None.

## RECORDED (for him, with its picture)
- Astra 16, Unpublish with a frozen count window open: the route cannot be made — Unpublish is drawn only on the live
  working copy; a look draws "Back to live copy" / "Load onto working copy" instead (g1 face dumps, g6 logs).
- (Not mine to judge, seen in passing for B: Edit Schedule's look at the Original shows a Traffic **button** opening a
  read-only list of the Original — reading A, g1-D 35, g5-D 11, g5-P 16; the board's look at the Original draws no
  Traffic word or button, the Original having changed no traffic — g5-D 12.)

## NOT REACHED (and why)
1. Astra 15 — leave filed for a man in the issued crowd, a weekend day, the OIL-earn half of the count window: the
   fixture changed the counted row's name and time only. The issued window kept the issued row (PASS above).
2. Astra 16 — a counted row moved or deleted on the working copy under an open issued count: not made.
3. Astra 17 — an input's remarks/times changed after publishing: the fixture did not change an input (the openers were
   still pressed on every frozen face — none drawn as a door; the board look's SANS card opens nothing).
4. Astra 25 — hidden past idle: headless Chromium kept the tab "visible" with another tab in front, and the app's idle
   time is longer than the walk could wait; the window was still open and unchanged after 6 s.
5. Astra 26 on P — the member-view switch: the name badge is not drawn in the phone's bar (sign-out walked on P).
6. Fable S41 on P — the next-week peek needs a swipe mobile WebKit cannot make (print walked on P).

## Leads seen outside the list (each "to check", none filed)
L1, L2, L3 under group 2 above. Also:
- L4: the Traffic window's ✕ is 27×29 on the phone (every face, live too) — below a finger-sized target; seen only.
- L5: the phone's long last traffic line wraps back under its dot (no hanging indent) — g2-P 80; as built on every face.

## Notes for the host
- While this walk ran, `raptor-port/src/ui/Modals.tsx` showed an uncommitted change in the working tree that is NOT
  mine (`airEditable()` with the `AIRVER == null` term removed — it looks like a break test). It did not touch this walk:
  everything ran on the frozen `.tmp/tf-walk-dist` build. I changed nothing under `raptor-port/src`.
- Script faults met and fixed (none was the app's): Playwright's library default of no action timeout hung one run
  (g2-D attempt 1); a spare Escape after a bar control closed the board and stalled the rest (g2-D/P attempt 1); my
  week-chip press went off screen (g3-D attempt 1) and the phone has no week chips (g3-P attempt 1); a target under the
  phone's fixed top bar was pressed through the bar (g5-P attempt 1). The `attempt1-*` folders keep them; none is cited.
- The server on 4196 was stopped by its port at the end; no walker C process is left running.
