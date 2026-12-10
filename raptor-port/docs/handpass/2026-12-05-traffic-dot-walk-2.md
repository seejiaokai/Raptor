# Walk 2 report — D3279 dot walk, X12–X22 (walker 2, fresh Opus, 5 Dec 26)

Build: D:/rr/w281-9ae8891 (bundle index-CFdOClG5.js), served on port 4295. Scripts: raptor-port/scripts/handpass/traffic-marks/dot-walk/w2-*.mjs. Pictures: raptor-port/docs/img/handpass/2026-12-05-traffic-dot/walk/X<n>-<P|D>-*.png.
Devices: P = WebKit 402x874 touch (DPR 2 unless said), D = Chromium 1536x864 (DPR 1 unless said). Clock started 2026-07-15 09:00 and left running.
Readers calibrated (w2-probe.mjs): a known 6px ring drawn on the page reads centre = window ground, rim = colour; a known filled dot reads centre = colour (pictures X00-D-calibrate-*).
Probe first finding (lead, carried into X12/X14/X22): a WAITING removal's dot is painted FILLED — computed background rgb(248,243,55) with a 1px lemon border, centre pixel lemon (X00-D-probe-waiting.png).

## X12 — Fable D12 — beside his drawing (card G) — P (WebKit, DPR 3 as the drawing) and D (Chromium, DPR 1)
What I did (w2-x12.mjs): rebuilt the drawing's four states through the app's own controls (tm-fix.mjs build to AL2 on Tue WAVE 2: AL1 edited the fighter line and removed the helo, AL2 added the trainer; then ✕ on the tanker, left waiting; View-only issued AL2; and a second world: three lines published, all three ✕, waiting, then AL1 out, View-only). Each state measured twice on the SAME page: as built, then with tm-dot.mjs's CSS (the drawing's exact figures) laid over it; every dot's size, left from its row, top, the space above and below it in the gap, every line's top and height, and each dot's centre pixel.
EXPECTED (look-only D3279 + the drawing): dot 6x6; typing list 22px from the row's left, filling the 6px gap; 10px apart; read list 15px, a 10px row shared by a run; hollow ring while waiting, filled once out; nothing over ~2px from the drawing.
Shown (both devices, identical figures):
- s1 two amendments out (typing list): PASS — AL1 dot 6x6, 22px from the row, 0px above / 0px below inside the 6px gap, 2px left of the first letter in the box below; lines at 12/44/76/108 both ways. Pictures X12-{P,D}-s1-two-amendments-built.png / -drawing.png.
- s2 after ✕ on the tanker (AL3 waiting beside AL1's dot): FAIL — places and sizes identical (22px and 32px, 10px apart, in the gap), but the waiting AL3 dot is painted FILLED: computed background rgb(79,235,200) with a 1px (D) / 1.33px (P) mint border; centre pixel [79,235,200] (mint). With the drawing's CSS the same element is a ring: background transparent, centre pixel [20,24,29] (the window's ground). Deciding pictures: X12-P-s2-after-x-close.png (two solid dots, mint and lemon) beside X12-P-s2-after-x-drawing.png / docs/mock/2026-12-04-traffic-look/dot/dot-2-after-x-P.png (mint ring). Also X12-D-s2-after-x-built.png vs X12-D-s2-after-x-drawing.png.
- s3 View-only issued AL2 (read list): PASS — dot 15px from the row's left (the words' start), a 10px row (next line top − previous line bottom = 10.0), dot 2px below the row's top; identical to the drawing. X12-P-s3-view-only-issued-built.png beside the drawing's dot-3-view-only-P.png.
- s4 every line removed, typing list, waiting: FAIL — three waiting AL1 dots at 22/32/42px painted filled lemon (centre [248,243,55]); the drawing's CSS paints three rings. X12-P-s4-all-removed-typing-waiting-built.png (three solid lemon dots above "No traffic booked yet — add a row.") vs -drawing.png.
- s4 every line removed, View-only after AL1 (read list): PASS — three filled dots at 15/25/35px in one 10px row, "No traffic booked." under them; identical to the drawing's dot-4-all-removed-view.
Steps to reproduce the FAIL: sign in ad/a → Edit Schedule → a published day → Traffic → ✕ any line → the dot in the gap is a solid disc in the next amendment's colour, the same look as an issued removal's dot. Cause seen in the stylesheet (lead for the host): the hollow rule `#airBody .trgone > span[data-aln]` weighs less than the dot rules `#airBody .airrow.trgone > span:is(...)` / `#airBody .airview > .trgone > span:is(...)`, which set `background:var(--alc)`.
Verdict X12: FAIL (the waiting ring; s2 and s4-typing, P and D) — every other figure PASS (no difference over 2px).

## X13 — Fable D13 = Astra D4 — the Scheduler Board's Traffic window — P (phone layout and the phone's Desktop layout) and D
What I did (w2-x13.mjs): Tue WAVE 2 published as L1 fighter, L2 helo, L3 tanker, L4 trainer; ✕ helo, Publish AL1. Opened Traffic on Edit Schedule (reference), then on the Scheduler Board (its own Traffic button), ✕ on the tanker there (P: picture within ~60ms of the lift and settled), typed the trainer line to "… CHECKED", tap-away, then left the window by Done, the window's ✕, Escape, a tap outside it; reopened on the board; on P switched ⋯ → Desktop layout and opened Traffic there; closed the board and reopened on Edit Schedule.
EXPECTED: the board's window shows the same dots/order/colours as Edit Schedule's (D3279 point 3); ✕ takes the line pressed; AL1's filled dot then AL2's waiting dot side by side in the gap between fighter and trainer, in the lines' order; every way out closes the window and leaves the board up; Edit Schedule then shows what the board did.
Shown (P and D the same):
- board = Edit Schedule (●1 between fighter and tanker, filled lemon): PASS (X13-{P,D}-1-editsched.png, -2-board.png).
- ✕ on the tanker took the tanker (words left: fighter, trainer): PASS; the run read fighter, ●AL1 (22px), AL2 waiting (32px), trainer: PASS (X13-P-3-x-L3-tap.png, -settled.png). The AL2 waiting dot again painted FILLED orange (computed bg rgb(255,149,72)) — the X12 fault, here on the board too.
- Done / ✕ / Escape / tap outside: each closed the window, the board stayed up: PASS ×4 each device (X13-{P,D}-5-out-*.png).
- Phone's Desktop layout of the board: the same dots: PASS (X13-P-7-board-desktop-layout.png, the "Desktop layout: pan sideways…" note confirms the layout).
- Edit Schedule after: same as the board: PASS (X13-{P,D}-8-editsched-after.png).
- RECORD (flag for the host — a new case of "what one comparison cannot tell apart"): after ✕ on the tanker, typing the trainer line (the line BELOW the gap) to "2 X TRAINER … 1300H CHECKED" moved AL2's waiting dot from the gap between fighter and trainer to BELOW the trainer (order: fighter, ●AL1, trainer-CHECKED (dotted orange underline), AL2 dot). Deciding picture X13-P-4-typed.png beside X13-P-3-x-L3-settled.png. The saved list is right (fighter, trainer CHECKED). Against the build's own rule (trafficmarks.ts: leftover old and new lines between two kept lines are paired off in order as ONE edited line; an old line left over is removed) the result follows it: AL1 [fighter, tanker, trainer] → [fighter, trainer CHECKED] pairs tanker→"trainer CHECKED" as an edit and reads the trainer as removed at the foot. The two histories (✕ tanker + edit trainer, vs edit tanker into the trainer's words + ✕ trainer) give the same lists, so this is READING D3279's kind; it contradicts Astra's EXPECTED line ("BRAVO's filled dot precedes CHARLIE's waiting ring in their shared gap") and what the person did. Not in the reading's named examples (swap, equal lines) — the host to judge whether it is RECORD or a FAIL against D3279 point 2.
Verdict X13: PASS (surfaces, ✕ target, ways out, layouts) with the waiting-dot fill fault carried from X12; one RECORD (✕ beside an edit of the line below).

## X14 — Fable D14 (+ Astra D24's 125%) — Chromium STARTED at 125% (--force-device-scale-factor=1.25, window 1536x864 css, no emulated size), and page zoom 80/110/150% stood in by starting it at 1.25×0.8 / ×1.1 / ×1.5 with the css window divided alike (headless Chromium takes no zoom keys; this is what a zoom does to the layout and the pixels — said so) — D only
What I did (w2-x14.mjs): Tue WAVE 2 published L1–L4; ✕ tanker, Publish AL1; ✕ helo left waiting → one gap holding the AL2 waiting dot then AL1's filled dot. Read at each scale on Edit Schedule (typing list) and View-only "Working draft" (read list): each dot's box, 10px apart, the gap between the two boxes, the centre pixel; close-ups.
EXPECTED: each dot round and whole, not shaved by the boxes; the ring still shows a hole; two dots apart; the gap between the boxes unchanged (6px).
Shown, at devicePixelRatio 1.25 / 1.0 / 1.375 / 1.875 (css 1536 / 1920 / 1396 / 1024 wide):
- dots 6x6 at every scale, 10px apart, gap between boxes 6px, both dots whole and round (X14-D-z125-typing-x8.png, 8x enlarged): PASS on place/size/roundness.
- the waiting AL2 dot FILLED at every scale, both lists (centre pixel [255,149,72] orange; computed bg orange, border 0.8–1.45px): FAIL — the X12 fault, here on his PC's 125% too and in View-only's Working draft read list (X14-D-z125-read-working.png).
- Stand-in, NOT the build (a one-line style making the hollow rule win, as the drawing has it): at all four scales the waiting dot then paints a true ring — centre = the window's ground [20,24,29], rim orange (X14-D-z125-typing-standin-hollow-x8.png). So the 1.5px ring itself survives 125% and the zooms; only the fill fault stops it.
Verdict X14: FAIL (waiting ring painted filled at 125% and every zoom, typing and read lists). Everything else PASS.

## X15 — Fable D15 = Astra D13 = Astra D14 — the swap and the equal lines (READING D3279, OPEN) — D (one device, as the scenario allows)
What I did (w2-x15.mjs, two worlds): thirteen cases, each on its own wave (Mon–Thu, WAVE 1/2), Original published through the four sign-offs, the edit made in the window, read waiting on Edit Schedule, closed and reopened (same screen both times: PASS ×13), then Publish AL1 and read View-only issued. Checked each result against the build's stated rule (trafficmarks.ts header) and the READING row of D3279; none contradicts D3279 points 1–5 beyond the open choice, so each is RECORD.
- F1 swap: [fighter, helo] typed to [helo, fighter] → helo marked (AL1 dotted, "added" in its new place), fighter plain, a dot BELOW fighter (helo's old place); issued the same with the dot filled. = the reading's stated convention. Other side: both typed to new words → two changed lines, no dot. Pictures X15-D-F1-swap-waiting.png / -issued-view.png; X15-D-F1-other-side-both-new-*.png.
- A14 two histories, same words: [ALPHA, BRAVO] typed to [BRAVO, ALPHA] and, on another wave, ✕ ALPHA then Add row + ALPHA → both show [BRAVO marked] [ALPHA] then a dot below ALPHA — the screen cannot tell the two histories apart (X15-D-A14-swap-typed-waiting.png beside X15-D-A14-x-ALPHA-then-append-ALPHA-waiting.png).
- F2 / A13 one of two equal lines removed: [fighter, fighter, tanker] ✕ the FIRST fighter → dot after the fighter left (between fighter and tanker), not above it; [ALPHA, TANKER, TANKER, DELTA] ✕ the first OR the second TANKER → the same screen both times, dot after the TANKER left. Other side [fighter, helo, tanker] ✕ fighter → dot above the first line. (X15-D-F2-*, X15-D-A13-equal-x-*.)
- F3 / A13 a line edited to another line's words / one of two equal lines edited: helo typed to the tanker's words → one changed line (the box that was edited), no dot; OTHER → TANKER → the edited box marked; first or second TANKER → "TANKER CHECKED" → that box marked, no dot. Other side ✕ helo → a dot. (X15-D-F3-*, X15-D-A13-edit-*, X15-D-A13-OTHER-to-TANKER-*.)
Verdict X15: RECORD ×13 ("the reading's case — shown to him"), all following the stated convention; every waiting dot in these pictures shows the X12 fill fault (filled, not a ring).

## X16 — Fable D16 = Astra D10 — an emptied box beside a removed line — P and D
What I did (w2-x16.mjs): Tue WAVE 2 published L1–L4 (and WAVE 1 one line). In the window: helo's box emptied (select all, delete, box left in place), tanker ✕. Read waiting on Edit Schedule and View-only "Working draft"; Publish AL1, read newest on Edit Schedule and View-only issued; changed WAVE 1's line, Publish AL2, read older on both.
EXPECTED: D3018 — the emptied line keeps its row and box, its short mark inside the box: dotted while waiting, solid newest, the small dot once older; D3279 — the removed line no row, a dot in the gap: hollow waiting, filled after; never both marks on one removal.
Shown (P and D the same; saved list [fighter, "", trainer]):
- emptied box kept its row: waiting = dotted lemon short line inside the box (repeating gradient, 34px), newest = solid short line, older = 5px lemon dot with a dark 1px halo inside the box; read list the same marks (dotted/solid 34px line, then 5px haloed dot): PASS (X16-P-1-waiting-editsched-close.png, X16-*-2-newest-*, X16-*-3-older-*).
- removed tanker: no row, one dot in the gap between the emptied box and the trainer; newest and older filled lemon: PASS; waiting: painted FILLED (bg lemon) — the X12 fault again (X16-P-1-waiting-editsched-close.png shows a solid lemon dot under a dotted line).
- no second mark drawn on the gap dot, the gap dot never inside the box: PASS.
- RECORD for his look: once older, the emptied line (bullet + 5px haloed lemon dot on its own line) and the removed line (6px lemon dot in a 10px row below it) read as two near-identical lemon dots stacked one above the other in the read list (X16-P-3-older-view-issued.png); in the typing list one sits inside the box, one in the gap (X16-P-3-older-editsched-close.png). Can a person tell "emptied" from "removed"? — for him.
Verdict X16: PASS (both marks, every stage), the waiting-dot fill fault carried; one RECORD (the two marks once older).

## X17 — Fable D17 = Astra D21 — no dot where none is ruled — P and D
What I did (w2-x17.mjs): Wed (never published) WAVE 1 set to L1–L4. (a) ✕ helo, Undo (top bar), Redo. (c) plans menu → "+ Alt Plan" (Plan B the live day, Plan A kept), ✕ tanker in Plan B; View-only's plan picker → Plan A (the saved plan), then Plan B. (b) Published Plan B as the Original; Edit Schedule and View-only issued. (d) ✕ trainer, Publish AL1; a look back at the Original, at AL1, back to live; then the plans menu → "Plan A" switched in on the published day (RECORD); then a look at the Original → "Load onto working copy" → "Discard 1 edit & load — confirm" (RECORD). Each window read for removed-line elements and empty 10px rows.
EXPECTED: D3279 point 4 — no dot on a draft day or a saved plan; the Original shows none; returning to AL1 restores its dot (Astra D21).
Shown (P and D identical):
- (a) draft day ✕ / Undo / Redo: list closes, no dot, no removed-line element at any step: PASS ×3 (X17-*-a1/a2/a3).
- (c) View-only saved Plan A and live Plan B on a draft day: no dot, no empty 10px row: PASS ×2 (X17-*-c1/c2).
- (b) the Original on Edit Schedule and View-only issued: no dot: PASS ×2.
- (d) AL1 live: ●AL1 dot below the fighter: PASS; look back at the Original: two lines, no dot: PASS; look back at AL1: the dot, in its 10px read row: PASS; back to live: dot back: PASS.
- RECORD d5: Plan A switched in on the published day ("Wednesday is now "Plan A". 1 difference from AL1 is pending.") → fighter, AL1's dot (kept), tanker and trainer both AL2-waiting below it (X17-P-d5-saved-plan-switched-in.png). The trainer AL1 removed is back, as a new line under the dot; nothing fills the dot's place.
- RECORD d6: the Original loaded onto the working copy ("Wednesday is back to the Original. Viewers still see AL1.") → fighter, AL1's dot, trainer marked AL2 waiting (X17-P-d6-original-loaded.png) — the removed line back under its dot, which stays (D3279 "nothing fills a dot's place"; the host's reading question, walker 1's X2 kind).
Verdict X17: PASS ×10 per device; RECORD ×2.

## X18 — Fable D18 = Astra D23 — a whole wave removed / brought back; a wave added in front — D
What I did (w2-x18.mjs): Tue WAVE 1 one line, WAVE 2 L1–L4, published; ✕ helo, Publish AL1. On the Scheduler Board: ✕ Wave on WAVE 2 ("Wave removed — WAVE 2, 2 formations · 4 aircraft"), Undo (board's own), open WAVE 2's window, Redo with it open; Publish AL2 (WAVE 2 gone). Look back at AL1 → Load onto working copy (WAVE 2 back, AL3 waiting). Then + Wave → Flying wave and dragged it by its grip above WAVE 1 (order WAVE 3, WAVE 1, WAVE 2); opened WAVE 2 live and on a look back at AL1.
Note on my own first run: a press on the board's ✕ Wave with the Traffic window open only closes the window (the veil — as built); my Undo then took back the AL1 publish and the dot read as waiting. Script fixed to close the window first; that run is not cited.
EXPECTED: dots follow their wave, never cross to another; Undo restores the wave's list with its AL1 dot; Redo with the window open closes it; a wave brought back after an issued version without it returns with every line new and no phantom dots (Fable M13 / Astra D23); with a wave in front the window still shows this wave's own dots (live and look back).
Shown: AL1 — WAVE 2 ●AL1 between fighter and tanker, WAVE 1 none: PASS. Undo of the removal: WAVE 2's three lines and ●AL1 back: PASS; WAVE 1 none: PASS. Redo with WAVE 2's window open: window went: PASS; WAVE 1 no dots: PASS. AL2 out: WAVE 1 no dots on Edit Schedule and View-only issued: PASS ×2. Brought back by loading AL1 ("Tuesday is back to AL1. Viewers still see AL2."): WAVE 2's three lines each AL3-waiting (mint dotted), no dot, Edit Schedule and View-only Working draft: PASS ×2 (X18-D-6-brought-back.png). Wave added and dragged in front: WAVE 2's window titled WAVE 2 with its own lines, the new WAVE 3 "No traffic booked yet", no dots: PASS; look back at AL1 with the live order changed: WAVE 2's own lines and ●AL1: PASS (X18-D-8-lookback-AL1-wave2.png).
Verdict X18: PASS ×10.

## X19 — Fable D19 = Astra D22 — the plain-user round (D1557) — P and D
What I did (w2-x19.mjs), Tue WAVE 2 published L1–L4: opened Traffic by its button on Edit Schedule (P: picture ~60ms after each tap and settled), ✕ helo, Add row, typed "CHARLIE <090 / A & B / 1300H - 1715H" and pressed Done with the caret still in the box (no tap-away); read the Traffic button's mark; opened the day's "1 pending" list; signed out, signed in as us/us (member) and read View-only; back as admin; reloaded the page; closed by the window's ✕, then (D) Escape / (P) a tap outside; the four sign-offs and Publish AL1; reopened; Undo of the publish from the top bar and reopened; Redo; member again; a look back at the Original.
EXPECTED: the button, the lines, the dots and the lists agree at every step (W22's rule); literal text survives; one dot after a reload; before issue the member still sees the helo; reading changes nothing; after issue the member sees the dot, no boxes; the Original no dot (D3279, D3141).
Shown (P and D the same):
- ✕ helo: list closed at once, waiting AL1 dot in its gap — the picture within ~60ms of the lift already shows the closed list, no hole or flash (X19-P-02-x-helo-tap.png): PASS.
- Done with no blur saved the typed line exactly, '<' and '&' included: PASS (X19-*-05-done-no-blur-*).
- Traffic button: AL1 waiting mark (lemon, dotted underline): PASS (X19-*-06-traffic-button.png).
- Pending list: "Waiting to go out as AL1 · 1 change — WAVE 2 · traffic … 4 traffic → 4 traffic": names the Traffic change: PASS (X19-*-07-pending-list.png). Observation, not a D3279 matter: the line says only "4 traffic → 4 traffic" (one removed, one added) — it does not say which line.
- Member before issue: View-only shows the issued Original (helo listed, no dot, no new line); pending unchanged by reading: PASS ×2.
- After a reload: one waiting dot, the line exactly as typed: PASS.
- ✕ / Escape (D) / tap outside (P) close the window: PASS.
- Publish AL1, reopen: AL1's dot filled lemon; CHARLIE line lemon solid underline: PASS (X19-*-11-after-publish.png).
- RECORD: Undo of the publish ("Undid: publishing an amendment"), reopened → the dot back to a waiting removal (data-aln; painted filled — the X12 fault), CHARLIE waiting again, 1 pending (X19-P-12-after-undo-publish.png). Redo → filled again: PASS.
- Member after AL1: read list, filled dot between fighter and tanker, "CHARLIE <090 / A & B / 1300H - 1715H" shown literally, no boxes / ✕ / Add row: PASS (X19-P-14-member-after-AL1.png).
- Look back at the Original: four lines, no dot: PASS.
Verdict X19: PASS ×13 per device; RECORD ×1; the waiting dot painted filled throughout (X12 fault).

## X20 — Astra D16 — a line typed back to its Original words beside an issued dot (card F) — P and D
What I did (w2-x20.mjs): Tue WAVE 1 and WAVE 2 each published as [ALPHA, BRAVO, CHARLIE]; AL1 (both waves): ALPHA → "ALPHA REVISED …", ✕ BRAVO; Publish AL1. WAVE 1: typed ALPHA's box to a temporary line, then back to "ALPHA REVISED …" (the issued words). WAVE 2: typed it back to the Original's "ALPHA / NORTH / FL100 / 0900H".
EXPECTED: back to the currently issued words → nothing pending (D98), the line as AL1 left it, BRAVO's dot stays; back to the Original's words → RECORD (card F: does it read as changed in AL2?), BRAVO's dot stays.
Shown (P and D the same):
- WAVE 1 back to the issued words: 0 pending, the line AL1-marked as before, ●AL1 dot stays, the button AL1 solid: PASS (X20-*-1-back-to-issued.png).
- WAVE 2: BRAVO's AL1 dot stays (filled): PASS.
- RECORD (card F): the line typed back to the Original's words reads CHANGED — AL2 waiting (orange, dotted underline), 1 pending, the Traffic button AL2 waiting; View-only Working draft the same (X20-P-2-back-to-original-words.png). Follows the build's rule (each step compared with the version before it; AL1 → working differs) and D3279 point 1.
Verdict X20: PASS ×2, RECORD ×1 per device.

## X21 — Astra D20 — leaving and coming back by every route, WebKit first — P then D
What I did (w2-x21.mjs): Tue WAVE 2 published L1–L4, ✕ helo → AL1 out, ✕ trainer left waiting; Mon WAVE 2 two plain lines. Then, with Tuesday's Traffic open where the route allows: the page names on the top bar (P: through the side menu "Menu") to View-only Sched, >2s away, back to Edit Schedule; Monday's window then Tuesday's; a week chip (Jul 20) and back (Jul 13); the Scheduler Board with Traffic open → the board's ✓ Done; View-only issued ↔ Working draft both ways; a look back at AL1 and "back to live"; the day changed (✕ tanker) while View-only was not on screen, then View-only's Working draft.
EXPECTED: navigation closes the old window; each reopen at once shows the selected day, wave and version's own dots (D1645, D3141, D3279).
Shown:
- Page name (P via the side menu, D the top bar): the window closed; View-only issued reopened ●AL1 with the trainer listed; Edit Schedule reopened ●AL1 + AL2 waiting dot below the tanker: PASS ×3 each.
- Monday's window: Monday's two lines, no dots; Tuesday again: its own: PASS ×2 each.
- Week chip: D — the window closed, back on Jul 13 Tuesday's own dots: PASS ×2. P — the phone's week bar has no "Jul 20" chip (the phone steps weeks by swipe / the calendar), so the week-change step was NOT WALKED on P; its "back" reopen still PASS.
- Board ✓ Done with Traffic open: the window and the board both closed (the bar button closes the window, then does its own job — D1645); Edit Schedule reopened right: PASS each.
- View-only issued / Working / issued again: ●AL1 + trainer listed / ●AL1 + AL2 waiting dot / back to the issued: PASS ×3 each.
- Look back at AL1 / back to live: issued AL1 face / live with the waiting dot: PASS ×2 each.
- Day changed while View-only was away: Working draft showed ●AL1 then two AL2 dots side by side (tanker, trainer), no stale picture: PASS each (X21-*-7-view-working-after-change.png).
- No console or page errors.
Verdict X21: PASS ×14 (P), ×15 (D); NOT WALKED ×1 (P week chip — no such control on the phone).

## X22 — Astra D24 — eight amendments' colours at dot size, against the day's colour key; a look back at AL3 — P, D, and D at 125%
What I did (w2-x22.mjs, w2-x22-125.mjs): Tue WAVE 2 published as START, R1…R8, END; for k = 1…7 ✕ Rk and Publish ALk (four sign-offs each time); ✕ R8 left waiting (AL8). Read the eight dots on Edit Schedule (typing list), View-only Working draft (read list), against the day's colour key line under Signed (`AL1 … AL7`, "AL8 waiting"); focused the END box and the START box beside the run; Publish AL8; a look back at AL3. The D world reopened in a Chromium started at 125%.
EXPECTED: each dot its removing amendment's colour = the key; issued filled, waiting hollow; eight distinct 6px dots, 10px apart; AL3's look holds only its three removals. RECORD AL7/AL8 sharing a colour (D2619, D2982: AL8+ share AL7's pink).
Shown:
- Order and place: AL1…AL8 in the lines' order at 22,32,…,92px (typing) / 15,…,85px (read list, one 10px row), 6x6, at P, D and D 125%: PASS (X22-P-1-AL8-waiting-close.png, X22-D125-typing-x6.png).
- Colours = the key: AL1 lemon, AL2 orange, AL3 mint, AL4 lilac, AL5 green, AL6 azure, AL7 pink, AL8 pink — each dot's computed colour equals its key tag's: PASS.
- Waiting AL8: painted FILLED pink (centre pixel pink) on P, D and D 125%: FAIL — the X12 fault; here it means the waiting AL8 dot and the issued AL7 dot beside it are two identical pink discs (X22-D125-typing-x6.png, X22-P-1-AL8-waiting-close.png).
- RECORD: AL7 and AL8 share pink at dot size; with the waiting ring working, the ring would still tell AL8-waiting from AL7; once AL8 is out the two dots are identical (X22-*-4-AL8-out*.png) — the number detail is lost there, as ruled for AL8+.
- RECORD: beside a focused box (the box's own white 2px focus edge), all eight dots stay whole and visible, touching the box edges (X22-D-2-focus-END-x6.png, -START-x6.png). (My script's "covered at the middle" count read 8 — not a finding: the dots take no presses, so elementFromPoint returns what is under them; the pictures decide.)
- AL8 out: all eight filled, each its colour: PASS. Look back at AL3: START, three dots (AL1, AL2 older, AL3 newest), R4–R8 listed, END: PASS (X22-P-5-lookback-AL3.png).
Verdict X22: PASS ×5, FAIL ×1 (waiting ring, every device and 125%), RECORD ×2.

## Summary (walker 2, X12–X22)
Scenario verdicts: PASS 7 (X13, X16, X17, X18, X19, X20, X21 — each with the fill fault below visible wherever a waiting dot shows) · FAIL 3 (X12, X14, X22 — all one fault) · RECORD 1 whole scenario (X15, 13 cases) plus RECORD items inside X13 (1), X16 (1), X17 (2), X19 (1), X20 (1), X22 (2) · NOT WALKED: one step (X21 week chip on P).
The one FAIL (one cause): a waiting removal's dot is painted FILLED, not as a hollow ring — computed background = the amendment colour, centre pixel = the colour — on Edit Schedule, the Scheduler Board and View-only's Working draft, WebKit and Chromium, at 100%, 125% and every zoom. It makes a waiting removal look exactly like an issued one (and AL8-waiting identical to AL7-issued). The drawing's own CSS on the same page paints a true ring (X12), and a stand-in making the hollow rule win paints a true ring at 125% and every zoom (X14). Deciding pictures: docs/img/handpass/2026-12-05-traffic-dot/walk/X12-P-s2-after-x-close.png (vs X12-P-s2-after-x-drawing.png), X14-D-z125-typing-x8.png (vs X14-D-z125-typing-standin-hollow-x8.png), X22-D125-typing-x6.png.
Flag for the host: X13's RECORD (✕ a line, then edit the line BELOW the gap in the same amendment → the waiting dot moves below the last line) is a case of what one comparison cannot tell apart that is not among READING D3279's named examples — the host to judge RECORD or FAIL against point 2.

## Errors seen
None: no page errors, console errors or 4xx in any final run (every script logs "errs []").

## Not walked, and why
- X21 week change with the window open, on P: the phone's week bar has no week chip (weeks move by swipe / the calendar); walked on D only.
- Browser zoom keys (X14): headless Chromium takes none; stood in by starting Chromium at 125% × the zoom with the css window divided alike — said so in X14.
- Own-run mistakes, not cited: X14's first two runs (a picture helper needing a set viewport); X18's first run (✕ Wave pressed under the Traffic window's veil only closed the window; the Undo then took back the AL1 publish).

## What only his real iPhone can show
- The 1.5px ring at his iPhone's 3x screen once the fill is put right (WebKit at 3x with the drawing's CSS shows a true ring — X12-P-s2-after-x-drawing.png — but Apple's own rendering of a 1.5px border is his phone's).
- Apple's letters setting the box height, so the 6px gap the dot sits in (here 26px boxes, 6px gap).
- A real finger's double tap on ✕ and the "hovered" state after a tap (pictures within ~60ms showed no flash or hole in WebKit).
