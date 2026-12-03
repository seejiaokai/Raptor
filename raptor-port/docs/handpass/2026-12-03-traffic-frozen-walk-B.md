# [TRAFFIC-FROZEN] walk — walker B report (final; server on 4195 stopped)

Build: `raptor-port/.tmp/tf-walk-dist` served on port 4195 (vite preview). Sizes: D = Chromium 1536 x 864 at 1.25; P = WebKit 402 x 874, touch.
Scripts: `raptor-port/scripts/handpass/tf-walk-B-*.mjs` (lib `tf-walk-B-lib.mjs`, over `alw-lib.mjs`). Pictures:
`raptor-port/docs/img/handpass/2026-12-03-traffic-frozen/B/<scenario>-<size>-<n>-<what>.png`. Every state made through the
app's controls: traffic typed in the Traffic window (Add row, type, Done; ✕ to remove), Publish day / Publish ALn with the four
sign-off boxes chosen, the plans selector (`Original` / `ALn` "read-only — look, don't change"), "← Back to live copy",
"Load onto working copy", the top bar's Undo.

**Route proved** (`tf-walk-B-route.mjs`, D): fixture Original (WAVE 1 "ORIG ONE", WAVE 2 "ORIG TWO") → AL1 ("AL1 ONE") → AL2
("AL2 ONE") → "DRAFT ONE" waiting; the plans menu offers Live working copy, Original, AL1, AL2, + Alt Plan
(`route-D-7-plans-menu.png`); a look at the Original pressed, WAVE 1's Traffic opens "Traffic · WAVE 1 / ORIG ONE", no
typing box (`route-D-10-look-original-window.png`).

## Group 1 — Edit Schedule's looks on the Original / AL1 / AL2 fixture (`tf-walk-B-g1.mjs`, D and P, one world each)

| Scenario | Size | Result | What the screen said | Pictures |
|---|---|---|---|---|
| Astra 3 / Fable S9, S11 — look at Original | D, P | RECORDED (reading A as built) | head "Original ▾ · AL2 · 1 pending", "Viewing the issued Original — read-only"; WAVE 1 window "Traffic · WAVE 1" lists ORIG ONE, WAVE 2's lists ORIG TWO; no typing box, no row ✕, no Add row, no Done (only the head's ✕) | A3-D-2-Original-W1, A3-D-4-Original-W2, A3-P-3-Original-W1, A3-P-5-Original-W2 |
| Astra 3 — look at AL1 | D, P | RECORDED | AL1 ONE / ORIG TWO, read only | A3-D-6, A3-D-8, A3-P-8, A3-P-10 |
| Astra 3 / S11 — look at AL2 (the current issued) | D, P | RECORDED | AL2 ONE / ORIG TWO, read only; DRAFT ONE never shown | A3-D-10, A3-D-12, A3-P-13, A3-P-15 |
| Fable S10 — type, paste, Enter, Space, Tab in the look's window | D, P | RECORDED: nothing lands | window unchanged after typing "ZZZ", Ctrl+V, a paste event, Enter, Space; after "← Back to live copy" the working copy (WAVE 1 DRAFT ONE, WAVE 2 ORIG TWO), "1 pending", the changes list (29 lines), the Undo stack (30 @ 29) and the Undo button are as before the look | S10-D-2-after-typing, S10-D-3-back-live-head, S10-P-3, S10-P-4 |
| Astra 9 — live / look / live / look / live, same wave | D, P | PASS (live parts); RECORDED (look parts) | live openings: editor, DRAFT ONE each time, no read-only state left behind; look openings: AL1 ONE / ORIG ONE read only, no editor controls left behind | A9-D-2,-6,-10 (live), A9-D-4,-8 (look); P same numbers |
| Astra 9 — View-only (admin) then back | D, P | PASS | View-only issued: AL2 ONE read only; "Working draft — not issued": DRAFT ONE read only; back on Edit Schedule: the editor, DRAFT ONE | A9-D-12, A9-D-14, A9-D-16; P same |
| Astra 9 — merely reading wrote nothing | D, P | PASS | working copy, pending, changes list identical before and after all the openings | — |
| Fable S13 — back from the look, type a line | D, P | PASS | editor listing DRAFT ONE; "S13 LINE" typed and Done: saved, WAVE 1's Traffic marked waiting (AL3), one changes line for the typing; the bar's Undo takes the typing back (Add row is its own earlier step — a second Undo takes the empty row; that is the live window as it behaves, not this change) | S13-D-2-after-type, S13-D-3-after-undo1, S13-D-4-after-undo2; P same |
| Fable S29 — half-typed line, then the plans selector pressed | D, P | PASS | first press: the window closes, "HALF TYPED" is saved to the working copy, the menu does not open on that press; the next press opens the menu; the look at the Original lists ORIG ONE (the half line never in the Original) | S29-D-2-half-typed, S29-D-3-selector-in-sight, S29-D-4-after-first-press, S29-D-6-look-original; P: S29-P-2,-3,-4,-7 |
| Fable S15 — Monday looked at, Tuesday live | D, P | PASS | Monday's head "Original ▾"; Tuesday's WAVE 1 Traffic opens the editor ("No traffic booked yet — add a row.", Add row, Done) | S15-D-2-tue-window; P S15-P-? |
| Fable S16 — two looks at once (Monday Original, Tuesday AL1) | D, P | RECORDED | Monday ORIG ONE, Tuesday TUE AL1, both read only; Monday again ORIG ONE | S16-D-5-mon-original, S16-D-7-tue-al1; P same |
| Fable S37 — AL1, AL2, AL3 each changed WAVE 1; Edit Schedule looks | D, P | RECORDED | Original ORIG ONE, AL1 AL1 ONE, AL2 AL2 ONE, AL3 AL3 ONE, each read only, head naming the version | S37-D-4,-6,-8,-10 |
| Fable S37 — View-only issued at AL3 (admin) | D, P | PASS | AL3 ONE, read only, not "DRAFT AFTER AL3"; head "AL3 — as issued" | S37-D-12-view-issued; P S37-P-? |
| Fable S14 — Load onto working copy (Original), confirmed | D, P | PASS | "Load onto working copy" → "Discard 1 edit & load — confirm" → note "Monday is back to the Original. Viewers still see AL3."; WAVE 1's window is the editor listing ORIG ONE, WAVE 2's ORIG TWO | S14-D-2-after-load-window; P same |

(P picture numbers for S15 / S37 view: S15-P-3-tue-window, S37-P-5/-8/-11/-14 looks, S37-P-16-view-issued.)

Errors (console, page, 4xx): none on D or P.

## Group 2 — Edit Schedule's looks when the waves themselves changed (`tf-walk-B-g2.mjs`)

Waves added (+ Wave → Flying wave), titled (the wave's title box), removed (✕ Wave) and moved (the wave's grip) on the
Scheduler Board. **The grip drag does not move a wave under the test browser's driver at phone size** — neither in WebKit
(P) nor in Chromium at 402 wide (a try, `-PC` pictures); on D it moved. So the "inserted in front" (Astra 5, S12) and
"swapped" (Astra 6) states were made on D only; on P the same scenarios ran over the unmoved waves (an added / retitled /
removed wave still separates the issued day from the working copy) and are marked so.

| Scenario | Size | Result | What the screen said | Pictures |
|---|---|---|---|---|
| Astra 5 (Edit Schedule look half) — NEW WAVE ONLY added and moved in front, not published; look at the Original (the current issued) | D | RECORDED: matches reading A | working copy WAVE 3 [NEW WAVE ONLY], WAVE 1, WAVE 2 (live buttons open those, editor); look: two buttons only, "Traffic · WAVE 1" ORIG ONE, "Traffic · WAVE 2" ORIG TWO, read only; NEW WAVE ONLY never shown | A5-D-4-board-after-move, A5-D-6/-8/-10 (live), A5-D-12-look-orig-g0, A5-D-14-look-orig-g1 |
| Astra 5 | P | RECORDED (wave added at the end — the move could not be made) | look: WAVE 1 ORIG ONE, WAVE 2 ORIG TWO, read only | A5-P-* |
| Fable S12 — AL1 publishes the front wave; working copy deletes WAVE 2; looks at Original and AL1 | D | RECORDED: matches reading A | Original: WAVE 1 ORIG ONE, WAVE 2 ORIG TWO; AL1: WAVE 3 NEW WAVE ONLY, WAVE 1 ORIG ONE, WAVE 2 ORIG TWO (deleted live, still opens) — every one read only; head "AL1 ▾ · AL1 · 1 X 4 X 4" | S12-D-2,-4 (Original), S12-D-6,-8,-10 (AL1) |
| Fable S12 | P | RECORDED (front wave published at the end — no move) | Original WAVE 1 / WAVE 2; AL1 WAVE 1 ORIG ONE, WAVE 2 ORIG TWO, WAVE 3 NEW WAVE ONLY (its issued order) — each its own | S12-P-* |
| Astra 7 — WAVE 1 deleted on the working copy; look at the Original | D, P | RECORDED: matches A | WAVE 1 still opens with TUE ONE, WAVE 2 TUE TWO, read only | A7-D-4, A7-D-6; P same names |
| Astra 7 — a replacement with the same name ("WAVE 1"), TUE REPL, published AL1, then TUE REPL DRAFT waiting | D | RECORDED: matches A | Original: TUE ONE / TUE TWO; AL1: WAVE 1 TUE REPL, WAVE 2 TUE TWO — only the waves issued there; never TUE REPL DRAFT | A7-D-10,-12 (Original), A7-D-14,-16 (AL1) |
| Astra 7 | P | RECORDED: each its own (replacement left at the end — no move) | Original TUE ONE / TUE TWO; AL1 WAVE 2 TUE TWO, WAVE 1 TUE REPL | A7-P-* |
| Astra 6 — two waves titled the same ("WAVE 1" / "WAVE 1"), WED A / WED B, published; swapped and retyped on the working copy; look at the Original | D | RECORDED: matches A | look: first button WED A, second WED B (the issued order), read only | A6-D-6, A6-D-8 |
| Astra 6 — the swap published (AL1); looks back | D | RECORDED: matches A | Original WED A / WED B; AL1 WED B DRAFT / WED A DRAFT, each in its own order | A6-D-10..16 |
| Astra 6 | P | RECORDED (no swap made — retyped in place) | Original WED A / WED B; AL1 WED B DRAFT / WED A DRAFT | A6-P-* |
| Astra 8 — THU ONE, THU TWO published; every line removed and published (AL1); THU NEW waiting; looks | D, P | RECORDED: matches A | Original: THU ONE, THU TWO; AL1: "No traffic booked." (not THU NEW, not "add a row"); head "AL1 ▾" | A8-D-5,-7,-9,-11; P same pattern |

## Group 3 — the Scheduler Board and the live faces (`tf-walk-B-g3.mjs`)

| Scenario | Size | Result | What the screen said | Pictures |
|---|---|---|---|---|
| Fable S20 — board, live published day (AL2, DRAFT ONE waiting) | D, P | PASS | Traffic (marked waiting) opens the editor: DRAFT ONE, typing box, ✕, Add row, Done; the board's own Undo is the top element at its place with the window open | S20-D-2-board-live-window, S20-P-2 |
| Fable S21 / D3014 — board's look at Original, AL1, AL2 | D, P | PASS | no Traffic button in any look; Original: no word at all; AL1: the word "Traffic" (a plain span) on WAVE 1 in AL1's mark, nothing on WAVE 2; AL2: the word on WAVE 1 in AL2's mark; a press and Enter on the word open nothing; back live: both buttons return, WAVE 1's opens the editor (DRAFT ONE) | S21-D-1..-7, S21-P-2..-10 |
| Fable S22 — board OIL view on a Saturday with a flying wave and SAT ONE | D, P | PASS | before: a Traffic button; in the OIL view (P: through the ⋯ menu): no Traffic button or word | S22-D-2-oil-view, S22-P-3-oil-view |
| Astra 20 — Tuesday: Traffic-only AL1 on WAVE 1, an unrelated AL2 (a day note), then WAVE 2's Traffic waiting | D, P | PASS (by Astra 20's EXPECTED) — see note | Edit Schedule working: WAVE 1 button in AL1's older look, WAVE 2 dotted (waiting); look AL1: WAVE 1 underlined in AL1's colour (newest), WAVE 2 plain; look AL2: WAVE 1 in the older look; board live: WAVE 1 older, WAVE 2 waiting; board look AL1: the word on WAVE 1 newest, nothing on WAVE 2; board look AL2: the word on WAVE 1 in the older look, nothing on WAVE 2; View-only issued (AL2): WAVE 1 older, WAVE 2 plain, windows T AL1 / T2 ORIG; working draft: WAVE 2 dotted, windows T AL1 / T2 WAITING. Every window agrees with its face | A20-D-5..-18; P same |
| Astra 21 / Fable S19 — Wednesday published (W L1, W L2, W L3): replace line 1, add W L4, delete line 2, Done; reopen on Edit Schedule and on the board; board edits the last line | D, P | PASS | saved each time (W L1 NEW / W L3 / W L4 ADDED, then W L4 BOARD), Traffic marked waiting on both pages, the board's window lists the same; View-only issued still W L1 / W L2 / W L3 (read only), working draft W L1 NEW / W L3 / W L4 BOARD; after AL1 the issued list advances | A21-D-3,-6,-8,-10,-12; P same |
| Fable S19 — Escape mid-line; the head's ✕ mid-line | D, P | PASS | both keep the half-typed text in the working copy ("W L1 NEW ESC", "W L3 X") | S19-D-2, S19-D-4; P same |
| Fable S19 / D1645 — the bar's Undo and Redo with the live window open | D, P | PASS | the window stays open and re-reads: Undo shows "W L3" again, Redo "W L3 X" | S19-D-6, S19-D-7; P same |
| Fable S19 — a never-published day (Thursday) | D, P | PASS | the editor, TH W2 listed, no amendment marks | S19d-D-4, S19d-P-4 |
| Astra 24 — WAVE 2 moved above WAVE 1 on the board; its window open; Undo / Redo the move | D | PASS | "Traffic · WAVE 2" TH W2 before, after Undo and after Redo — follows the wave, never the one now in its place | A24-D-2,-3,-4 |
| Astra 24 — move | P | NOT REACHED | the grip drag does not move a wave under the WebKit driver (the window then showed WAVE 1 throughout, as nothing moved) | A24-P-2 |
| Astra 24 — a new wave's window, then Undo of the wave's creation | D, P | PASS | "Traffic · WAVE 3 / No traffic booked yet — add a row."; Undo: the window closes | A24-D-6,-7; P same |
| Astra 24 — Undo a traffic edit with the window open, then type | D, P | PASS | after Undo the window shows TH W1; " +R" typed lands as "TH W1 +R" on the same wave; WAVE 2 untouched | A24-D-10, A24-P-10 |

Note on Astra 20 / D3014 for the host: in the board's look at AL2 (AL2 changed only a day note) the word "Traffic" is drawn
on WAVE 1 in AL1's **older** look. Astra 20's EXPECTED says exactly that ("its older appearance under AL2"); Fable S21's
words, and the brief's line for D3014 ("marked only on a wave whose traffic that version changed"), could be read as
"no word at all in AL2's look". Not changed by this build (the board's word was built in [AL-LOOK]); put to the host as a
reading, not filed. Pictures: A20-D-14-board-look-al2, A20-P-14.

## Group 4 — Undo, Redo, Unpublish under a window; saved plans (`tf-walk-B-g4.mjs`, `tf-walk-B-probe-unpub.mjs`)

| Scenario | Size | Result | What the screen said | Pictures |
|---|---|---|---|---|
| Astra 10 / Fable S28 — Edit Schedule look at AL2, WAVE 1's window open; the top bar's Undo then Redo, last action a traffic edit | D | RECORDED: window holds | Undo is lit during the look and works: the working copy's typing goes back (WAVE 1 back to its Add-row line), Redo puts DRAFT ONE back; the window keeps "Traffic · WAVE 1 / AL2 ONE", read only, at 60 ms and settled; the look stays on AL2 | A10-D-2..-5 |
| Astra 10 — last action a wave move (WAVE 2 above WAVE 1) | D | RECORDED: window holds | Undo puts the order back, Redo moves it again; the window keeps AL2 ONE under "WAVE 1", read only | A10-D-7..-10 |
| Astra 10 — last action a wave removal (WAVE 2) | D | RECORDED: window holds | window "Traffic · WAVE 2 / ORIG TWO" (the look); Undo brings WAVE 2 back to the working copy, Redo removes it again; the window unchanged throughout | A10-D-12..-15 |
| Astra 11 — Undo of the publication itself (Tuesday AL1, the last change) with the look at AL1 and its window open | D | RECORDED: closes cleanly | at 60 ms the window is already closed (no live line shown), the page left the look ("Live working copy ▾", head "ORIG · Publish AL1"); Redo restores AL1, no window reopens by itself; a fresh look at AL1 and press lists T AL1 | A11-D-4,-5,-6,-7,-9 |
| Astra 11 — the same for an Original (Wednesday) | D | RECORDED: closes cleanly | window closed at 60 ms; the day back to DRAFT; Redo republishes; a fresh look lists W ORIG | A11-D-12..-17 |
| Astra 12 — Unpublish pressed with the live Traffic window open (Thursday at AL2) | D | RECORDED: the route closes Traffic first | the first press on Unpublish only closes the window (nothing withdrawn); the second press withdraws AL2 ("AL2 withdrawn … AL1 is the issued schedule"). With no window open one press withdraws (`A12c-D-3-nowindow-press0`). So an open-window invalidation by Unpublish cannot be walked: the window is always closed first | A12-D-5..-8, A12c-D-3 |
| Astra 12 — afterwards: member (role changed in place) on View-only; republished AL2 with U REPUB | D | PASS | issued face "AL1 — as issued", window U AL1 read only; after republishing "AL2 — as issued", U REPUB | A12-D-12, A12-D-15 |
| Astra 12 — the Original withdrawn (Saturday), republished with SAT REPUB | D | PASS | same two-press route; the member then reads the DRAFT day's line (SAT ORIG) read only; republished: "Original — as issued", SAT REPUB | A12o-D-3,-4,-6,-9 |
| Fable F1 / Astra 32 — View-only Sched, never-published Sunday with Plan A (PLAN A ONE) and Plan B live (PLAN B ONE + a second wave): the picker set to Plan A | D | RECORDED: that plan's lines, read only | window "Traffic · WAVE 1 / PLAN A ONE", no typing box; only Plan A's one Traffic button drawn | F1-D-6, F1-D-8 |
| Fable F1 — Edit Schedule: is there a look at a saved plan? | D | RECORDED: none on this build | the plans menu offers Plan A only as "tap to make it the live day" (a switch), Plan B ● live, + Alt Plan, Manage plans — no look; the View-only plan choice does not carry to Edit Schedule (head "Plan B ▾"); Traffic there is the editor on Plan B and a typed line lands on Plan B, the plan on screen | F1-D-5-edit-plans-menu, F1-D-10 |
| Astra 32 — Plan A made the live day; its Traffic | D | PASS | note "Sunday is now "Plan A"."; the editor lists PLAN A ONE | F1-D-12 |
| **P, group 4** — Astra 10 (traffic edit, wave removal), Astra 11 (AL1 and Original), Astra 12 (both runs), F1, Astra 32 | P | same as D, each | window holds through Undo / Redo in the look (AL2 ONE, ORIG TWO); Undo of a publication closes the window by 60 ms and leaves the look; Unpublish's first press only closes the window, the second withdraws; member then reads U AL1 / U REPUB, SAT ORIG (draft) / SAT REPUB; View-only plan look lists PLAN A ONE read only; no plan look on Edit Schedule | A10-P-3..-6, A10-P-15.., A11-P-5..-21, A12-P-5..-15, A12o-P-3..-9, F1-P-5..-12 |
| Astra 10 — wave move | P | NOT REACHED | the grip drag does not move a wave under the WebKit driver; that case's Undo took back the earlier typing instead (window still AL2 ONE, read only) | A10-P-9..-12 |

## Totals (scenario parts × size)

- **PASS 43** · **RECORDED 41** (every Edit Schedule look, the board-word note, Undo / Unpublish under a window, plans) ·
  **FAIL 0** · **NOT REACHED 4** — all four the wave move at P (WebKit; also tried in Chromium at 402 wide): Astra 5's
  "in front" state, Astra 6's swap, Astra 24's move, Astra 10's move. Each walked on D.
- Every RECORDED look matched reading A as built: the looked-at version's own wave (found through added, moved, removed,
  same-named and replaced waves), its own lines ("No traffic booked." for an emptied version), read only — never a line
  typed since, never another wave's list, and nothing typed or pasted in it ever reached the working copy.

## Errors seen

None: no console error, page error or 4xx response in any run (D, P, or the Chromium phone-width try).

## FAILs

None.

## Leads, to check (not findings)

1. With a read-only window open, after a press on its line, Tab goes to the page behind / the top bar (D: the page names;
   P: menu button, Undo, changes, sync), never to the window's ✕ — Fable S33 is walker C's. Pictures: S10-D-2, S10-P-3.
2. A press on a control of the page behind an open Traffic window (the plans selector, Unpublish) is used up closing the
   window; the control acts only on a second press (S29, Astra 12; with no window open one Unpublish press withdraws).
   Consistent with "a click-open popup closes on a click outside it"; noted so the host can judge whether the press should
   also act.
3. The board's look at AL2, where AL2 changed no traffic, draws the word "Traffic" on the wave AL1 changed, in AL1's older
   look (Astra 20 expects this; the brief's D3014 line could be read otherwise) — A20-D-14, A20-P-14.
4. Add row in the live editor is its own Undo step (the row arrives holding "1 X … / … / … / …"), so one Undo after typing
   a new line leaves the template row (S13). Live editor as built, not this change; to compare with `main` if it matters.
5. Thursday's head after its AL1 read "16 changes ▾" beside "AL1" with the sign-off boxes empty (A8-D-3-tap, first G2 run) —
   not looked into.

## Scripts and how to re-run

From `raptor-port/`, server on 4195 (`npx vite preview --outDir .tmp/tf-walk-dist --port 4195 --strictPort`):
`SIZE=D node scripts/handpass/tf-walk-B-g1.mjs` (and `g2`, `g3`, `g4`; `SIZE=P` for the phone; `ONLY=mon,thu` etc. to
run parts), `tf-walk-B-route.mjs`, `tf-walk-B-probe-unpub.mjs`. Results also as JSON lines in the scratchpad
`tfb-results.jsonl` (earlier attempts included: the first g2 D run before the move fix, and the `PC` try).
: with a read-only window open after a press on its line, Tab goes to the page / top bar (D: the
page names; P: the menu button, Undo, changes, sync) — never to the window's ✕ (Fable S33 is walker C's).
