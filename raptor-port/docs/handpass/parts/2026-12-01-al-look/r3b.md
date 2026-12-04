# [AL-LOOK] round 3 — walker B (phone and read-only pages), report

Build: the frozen `D:/w233new`, served by me on `http://localhost:4872/`; the page named `index-DfHVi7h0.js` (proved by fetching the index page before the first run). Every state was made through the app's own controls (taps, clicks, typing, the four sign-off boxes, Publish, the request window's Save). Scripts: `scripts/handpass/alw-r3b-*.mjs` (c13c, c14a, c14c to c14i, c15, c16, c16b, c17, with the helpers `-lib`, `-setup`, `-px`; probes 1 to 8 were for finding controls). Pictures: `docs/img/handpass/2026-12-01-al-look/r3b/`. Walker B's own scripts left no other file changed. Nothing committed or pushed.

Summary: PASS 5 (C13, C14, C15, C16, C17), RECORD 5 sub-items (inside C14, C15, C16), NOT WALKED 1 sub-item (C15's truly hidden page), FAIL 0.

## Traps of the walk (script side, not findings)

- On the phone, `fileRequest` (alw-a-lib) lands the request one day on (the phone's Inputs day cell offsets the click by one column): asked for 14 Jul, it filed on 15 Jul. Every phone run reads the new input's date from `window.INPUTS` and publishes that day. On desktop it lands on the day asked.
- A request is drawn twice on Edit Schedule only when Personal Inputs is unfolded; the Personal Inputs copy of a request name is never marked (as the code passes no mark there — per the Opus designer's list). I read marks from the Unavailable copy.
- A first phone script of mine pressed a "Remove this In-time line" button by mistake while looking for a window's close button (my script's fault, in a throwaway world). The script was thrown away and rewritten to close the window by its own `#inpEditClose`.
- The headless test browser never reports a hidden page (`document.visibilityState` stayed `visible` even with a second tab brought to the front) — see C15.
- The marks' redraw after a click away: in every run the mark was drawn by the time of the first read, 900 ms after the click-away (the script waits 900 ms); I did not time it finer than that. RECORD: not longer than 900 ms.

## C13 — the phone (WebKit 402×874, scale 2)  — PASS

Set-up: Tuesday/Wednesday published through the sign-off boxes and Publish, then each case through taps and the keyboard.

- Erase a remark by tap + Ctrl+A + Backspace, leave by tapping a plain part of the page: the remark's emptied box is waiting, dotted, `text-decoration-thickness 1.5px`, lemon (248,243,55), `data-aln=1`; after "Publish AL1" it is solid 1.5px, `data-alc=1`. Drawn pixels (c13-003 waiting, c13-005 newest, read with `alw-r3b-px.mjs`): 3 device rows of lemon at scale 2 = 1.5 css px; waiting 35 lemon px in the row (half-filled, dotted), newest 68 lemon px (solid). Pictures `c13-001…006`.
- Clear an area (tap, Ctrl+A, Delete): waiting dotted 1.5px, then solid 1.5px after AL1; drawn pixels 3 device rows each (c13-004: 6 px wide, c13-006: 11 px wide — the area box is 5 px wide, the "—" ). The caret stayed in the box until the tap away, as built.
- Tap a marked request name (an OL filed after publishing, then its remark changed through its window, so waiting; later newest): the request's window opens (visible at the first picture, 80 ms after the tap, and at the settled one); closed by its ✕ (`#inpEditClose`, tapped). After the close: waiting line `underline dotted` unchanged; newest `underline solid` unchanged (values in the script's output; pictures `c13c-007…012`). Thickness 1px (changed words), as ruled.
- Tap an unmarked name (a demo request, "OML"): window opens; after closing the name has `text-decoration-line none` — no underline or tint left behind (pointer left where the tap was). Picture `c13c-003`.
- 100 ms pictures: the tap makes the window appear faster than 80 ms, so the 100 ms and the settled picture both show the open window; the pictures of the names after close are `c13c-003, 009, 012`.
- RECORD for his iPhone only: the test browser's WebKit does not keep a "hovered" state after a touch the way an iPhone does; the real keyboard's motion and the real hover-after-tap are only visible on his iPhone. Not claimed.

## C14 — the read-only faces  — PASS (with RECORDs)

Set-up (desktop Chromium): Tuesday 14 Jul published; an OL filed after publishing and its remark changed; one flight remark erased -> AL1 (2 items); a second erased -> AL2 (1 item, unrelated); a third erased and left waiting (AL3).

- Edit Schedule at that point: the AL1 remark older (`alo=1`, colour lemon, no line, 1.5px thick value kept); AL2 remark newest orange solid 1.5px; the waiting one cyan (AL3) dotted 1.5px; the request older (no line).
- View-only Sched (admin): 0 waiting marks (`[data-aln]` count 0) — PASS D2982. The face shows "CHANGED IN AL1 AL2", AL1 colour only, AL2 solid. Picture `c14d-001`, and the member's `c14i-001`.
- Look back at AL1 (plans menu on the day, then "AL1 read-only"): the day's marks are drawn as AL1 newest — the OL name `new1 underline solid`, the emptied place `new1 underline solid`, key line "CHANGED IN AL1" with AL1 solid; AL2's change not drawn; the plan button reads "AL1". Back to live working through "Live working copy" restores all marks. PASS D2970.
- Board OIL Earn (a published Saturday 18 Jul, AL1 with an OL change and an emptied day note): in OIL Earn the request pill is no longer drawn as a name (the item's OIL switch stands), "Changed in AL1" line kept; the emptied day note keeps its AL1 line (picture `c14h-002`). Three marks remained drawn on the board in OIL Earn (not enumerated by script; from the picture: the signed AL1 chip, the day's AL1 chip and the emptied note's line). Names and badges unmarked — PASS D3019. Leaving OIL Earn puts the pill back with its solid line.
- RECORD, member `us`/`us`: the issued day Tuesday shows "CHANGED IN AL1 AL2", the same marks as the admin's issued face, 0 waiting marks; no plan menu; `c14i-001`. WebKit desktop gives the same values.
- RECORD, print: Chromium `emulateMedia({media:'print'})` of the issued day looks the same as the screen (picture `c14i-chromium-print-viewsched.png`); marks drawn in print media: AL1 older (no line), AL2 solid. A PDF of the page was written (`c14i-chromium-viewsched.pdf`); I did not open it. WebKit print media: same marks, same values. A real print dialog / iPhone print not walked.

## C15 — hidden page, week change, reload, sign-in  — PASS (Chromium and WebKit), hidden page NOT WALKED

Set-up: an OL filed after publication (waiting, dotted 1px) and a remark erased (waiting, dotted 1.5px). Then changed the request on the Inputs page (opened by its bar "Saber · OL", remark changed, Save: "Input updated"), second tab to the front for 62 s, back, board in and out, next week and back by the week chips, reload (the app asks the sign-in again, signed in), sign out and in.

At every read (first read right after returning, +1.5 s, after the board, after the week chips, after reload, after sign out/in), in both engines: request `underline dotted 1px` (waiting), remark `underline dotted 1.5px` — unchanged; no stale mark, no lost mark. Outputs in the script runs (`c15c`: Chromium, `c15w`: WebKit).

NOT WALKED: a truly hidden page. The headless browser reports `visibilityState visible` and `hidden false` for the first tab even with the second tab in front, so the page never went through a visibility change; what was walked is the 62 s wait and a return. Route tried: a second tab with `bringToFront` (3 runs: Chromium twice, WebKit once).

## C16 — History and the windows (desktop Chromium)  — PASS (with RECORDs)

- History: the top-bar "Changes" button (`#histBtn`) on: the marks do not change (all lines the same values before / on / after); the page scrolls to the week's changes list (scrollY 0 -> 1053) and stays there after turning it off. The gold dot shows beside each changed box (`c16-002`, `c16-004`): told apart from the amendment line, the focus ring and the missing-time outline (an emptied duty END: the grey missing-time box with its inset line, the dotted 1.5px amendment line inside it, the gold dot at its right; `c16-001`, `c16-004`). The outline class `tg-miss`, waiting line `underline dotted 1.5px` cyan (AL3), outline box-shadow unchanged.
- The request's window from Edit Schedule: closes by ✕, by Cancel and by Escape, each back to the page as it was (scrollY and all marks identical, no window left); after Escape the keyboard is on the request's name button. RECORD: this window (from Edit Schedule) has no Type "?" legend.
- RECORD: the Type legend ("What each type means", the `?` button beside TYPE) exists in the window opened from the Inputs page: while it is open the window's Escape closes the legend first (window still open), the second Escape closes the window (`c16b-002, 003`). Nothing covered a mark in these pictures; the open window covers the right-hand column of the Inputs page, as designed.
- Traffic's window: closes by Done, by ✕ (`#airClose`) and by Escape; the marks and the scroll are unchanged after each.

## C17 — the plain-user round, desktop and phone  — PASS

Desktop (Chromium) and phone (WebKit), same steps: admin publishes the day; the member `us` files an allowed Appointment (`c17d-001`); as the admin it is found in two places on Edit Schedule — the Ground Programme row (a typing box, marked waiting, dotted 1px: the day was published first) and, after unfolding Personal Inputs, the name button (never marked; no underline when unmarked).

- Opened from the name button: the window opens; changed its remark to "edit one", Save ("Input updated"); the Ground Programme row and the Inputs data agree.
- Through the programme row: typed "APPT TWO" into the name box; the request's title becomes "APPT TWO" (`window.INPUTS`: title APPT TWO, remarks edit one), and the Personal Inputs name shows "APPT TWO" — both routes changed the one request (D739, D755).
- Personal Inputs folded and unfolded (header `data-pitog`): the name button disappears and returns, with the same words.
- Board: opened and closed with ✓ Done; the page returns as it was.
- Undo (top bar, the app's button): the title returns to "Appointment" in both places; Redo returns "APPT TWO".
- Four sign-off boxes + Publish: "Published AL1 · 1 item on Wed only"; the row goes from waiting dotted to newest solid (1px, words changed); no pending left.
- Member afterwards: View-only Sched shows the issued day with "CHANGED IN AL1", the words "APPT TWO / edit one", no waiting marks; the bell (opened by the button, `c17d-013`, `c17p-013`) says "APPT TWO Wed 15 Jul · Renamed — was Appointment · Saber" and "Appointment Wed 15 Jul · Remark changed · Saber".
- Pictures: `c17d-001…013`, `c17p-001…013`.

## What only a real iPhone can show

The real keyboard's motion (the remark/area boxes under the phone's keyboard), the iPhone's kept "hovered" state after a tap, the real hidden-page return after a long time away, and a real print dialog. The test browser's WebKit stands in for the engine but not for these.

## Open question noted, not judged

None in this walk (the board's brighter shade under the mouse belongs to walker A's C8).
