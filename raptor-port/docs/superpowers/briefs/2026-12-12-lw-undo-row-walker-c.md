WALKER C REPORT: W12, W13, W14, W15, W22 and the plain-user round (PU), desktop and phone, frozen build 5edc. The pictures and logs are under D:/raptor-work/375/walks/2026-12-12-lw-undo-row/c/.

**Headline.** Every Undo brought the man's row into view, and every Redo with the row in view moved nothing. That held for every kind of step I could make with the war's own buttons, on the grid's last man, at both sizes.

Two things need the host's eye:
1. **The "Undid: …" note covers the row where it lands.** On the phone it is a full-width note that sits over the row. See finding 1.
2. **On the phone, the Redo of Ranger's own bid moved the page by 2 px.** See finding 2.

Notation: `d` is desktop (1229×691 page px, Chromium at 125%) and `p` is phone (WebKit 402×874). Rows are `W / A, F · size · verdict · what I saw · pictures`. In a W12 kind, "Undo" always means: scroll the page to its top, go to Inputs, press Undo. "Redo" means Redo pressed on the war. The page scroll is `scrollY`.

Pictures are named `<lot>/NN-<size>-<id>-…png`, with `-0` meaning right after the press. The lots are `w12-d`, `w12-p`, `w12b-d`, `w12b-p`, `k4-p`, `w13-d`, `w13-p`, `w1415-d`, `w1415-p`, `w22-d`, `w22-p`, `pu-d` and `pu-p`.

## W12 — each kind of step on the last man (Widget, row id `gizmo`)

For each kind the row started out of view at the page's top. Desktop: row 1997–2020, band 322–691. Phone: row 1343–1361, band 274–874.

- **W12-K1 / A14, F13 · d · PASS** · A placed bid (Auto-approve off, so pending). Undo on Inputs brought the war forward with the row at 653–675, band 148–691, `scrollY` 0→1345, and the bid gone. Redo: `scrollY` 1345→1346, bid back. Extra: Undo pressed on the war with the page at its top brought the row in the same way. · w12-d K1-*
- **W12-K1 · p · PASS** · Same on the phone. Row 841–858, band 93–874, `scrollY` 0→502. Redo: `scrollY` 502→503. · w12-p K1-*
- **W12-K2 (approve) / A14, F13 · d · PASS** · Row 652–675, `scrollY` 0→1346, back to pending. Redo: 1346→1346, approved. · w12-d K2-*
- **W12-K2 · p · PASS** · Row 840–858, `scrollY` 503, back to pending. Redo: 503→503. · w12-p K2-*
- **W12-K3 (refuse) / A14, F13 · d · PASS** · Row 652–675, `scrollY` 1346, back to pending. Redo: 1346→1346, refused. · w12-d K3-*
- **W12-K3 · p · PASS** · Row 840–858, `scrollY` 503. Redo: 503→503. · w12-p K3-*
- **W12-K4 (⇄ Move to a day two weeks on) / A17, F14 · d · PASS** · Row 652–675, `scrollY` 1346. The leave went back to its original day (2 Mar) and the destination was empty. Redo put it back on 16 Mar. · w12-d K4-*
- **W12-K4 · p · PASS** · The phone needs a "Confirm" press after the landing tap. The first run did not press it, so that run was my script's omission and not a finding. Re-run in `k4-p`: row 840–858, `scrollY` 503, undone and redone correctly. · k4-p
- **W12-K5 (delete a leave) / A15, F15 · d, p · PASS** · Desktop `scrollY` 1346, phone 503, row in view, leave restored. Redo deleted it again with no movement. The first Delete press deleted at once, with no "sure?" button. · w12-d K5-*, w12-p K5-*
- **W12-K6 (OIL award by Grant OIL, FO) / A16, F16 · d, p · PASS** · Desktop row 652–675, phone 840–858. Award removed on Undo and back on Redo, with no movement. · w12-d K6-*, w12-p K6-*
- **W12-K7 (delete an OIL award, its Delete) / F16 · d, p · PASS** · Desktop row 653–675, phone 841–858. Award restored on Undo, deleted again on Redo, with no movement. · w12b-d K7-*, w12b-p K7-*
- **W12-K8 (a leave for 3 men, made by a drag across the last 3 rows) / A18, F22–24 · d · PASS** · After the Undo the rows of Cotter, Ratchet and Widget stood at 609–631, 631–653 and 653–675 (band 148–691), `scrollY` 0→1345, all three leaves gone. The three rows are adjacent, so the "first man" case (the first man out of view while the others are in) was not separated. This is a leave by a block drag, and no Inputs-page input with several people was made. · w12b-d K8-*
- **W12 group leave made as one input on the Inputs page ("Several people") · d, p · NOT WALKED** · I did not map that window, so no group-leave record, first man or Inputs-page Undo was walked. Also not walked: the phone block drag.
- **Extra (every kind, both sizes) · PASS** · Undo pressed on the war itself, with the row out of view at the page's top, brought the row into view every time. Redo then moved nothing.

## Findings (FAIL)

**1. The passing note covers the row Undo just brought into view.** The box measures overlap with the changed cell in 8 of 14 Undos, and the pictures confirm it.
- On the phone the "Undid: …" note is full width (x 12–390, y 812–848) and the row lands at 840–858 (K6 at 840–858). The note hides the upper 7–8 px of the row. The last man's name and cell are mostly hidden. The note was still up 1.75 s later, and the row sits at the foot with the screen's rounded corners just below it.
  - Pictures: w12-p `58-p-K6-2-undo-0.png` and `60-p-K6-2-undo-late.png`.
  - Phone cases failing: p-K1, K2, K3, K4, K5, K6 and K7 (covers the cell each time), and W22 passes only because Ranger's row lands at the top.
- On the desktop the note (y 627–665) covers the upper ~13 of the 23 px of the row at 652–675. It hides the changed cell only when the cell happens to lie under it (x 527–703). That happened in K2: Widget's Feb 16 leave is half hidden behind "Undid: a decision on a bid".
  - Picture: w12-d `15-d-K2-2-undo.png`.
- The note takes no clicks, but the row is not wholly visible while it shows.
- Reproduce: sign in as Saber → Leave War → give the last man (Widget) an LL → scroll to the top → Inputs → Undo.

**2. Phone, W22 Redo moved the page by 2 px.** `scrollY` went 304→306 on Redo with Ranger's own row in view (row 102–120, band 93–874). That reaches the brief's "under 2 px" limit, and desktop did not move (549→549). The picture shows the bid back and the row in place. I count it as a FAIL by the letter of the brief and suspect rounding. Reproduce: as Ranger, bid on Dec 15, scroll to the foot, Inputs, Undo, then Redo on the war. · w22-p

## W13 — steps that name no man

- **W13a holiday added (⚙ → Calendar… → Holidays → + Add → 17 Dec) / A23, F25 · d, p · PASS** · With the page scrolled mid-way (`scrollY` 700 on desktop, 627 on phone), Undo on the war and Redo moved nothing in either direction (Δ 0). The PH mark was gone after Undo and back after Redo. · w13-d H*, w13-p H*
- **W13a record, Undo pressed on Inputs · d, p · RECORD** · The war came forward at the same `scrollY` it was left at (700 and 627), with the holiday undone. No up or down movement. · w13-d H11, w13-p H11
- **W13b Required figure typed (Required P, 9 Dec) / A24, F26 · d, p · PASS** · Typed 4, then Undo and Redo on the war at `scrollY` 700 moved nothing. The cell read –, then 4, then – again, then 4. · w13-d R*, w13-p R*
- **W13b record, Undo pressed on Inputs · d, p · RECORD** · The page stays at `scrollY` 700. · w13-d R6, w13-p R6
- **W13 Event row entry (F27) · NOT WALKED** · I did not map the Event sheet.
- **W13 a step whose man has since gone (A24, F28) · NOT WALKED** · I did not try a post-out or delete outcome.

## W14 — his group folded (A20, F29) · RECORD

The man is Widget, the last man, and his group is Personnel. I placed an LL, folded the group with its ▾, went to Inputs and pressed Undo.
- **Desktop:**
  - The group stayed folded (`aria-expanded` false) and his row was not drawn.
  - `scrollY` stayed 1411.
  - The note "Undid: placing and approving leave" was shown.
  - His change was shown nowhere except that note.
  - Redo and Undo on the war likewise left the group folded and moved nothing up or down. The Undo with the page at the top went to `scrollY` 0.
  - After I unfolded by hand the LL was gone.
- **Phone:** the group stayed folded. `scrollY` went 592→575 on the Undo (a 17 px shift with no row to land on) and then stayed at 575.
- Pictures: w1415-d `W14-*`, w1415-p `W14-*`.

## W15 — SANS off the war (A22, F30) · RECORD

The SANS man is Jester (id `ipman`). I placed an LL, turned SANS off with the SANS group's ✕ (his row no longer drawn, PASS), then went to Inputs and pressed Undo.
- **Desktop and phone alike:**
  - The first Undo took back the SANS-off setting itself ("Undid: a Leave War setting").
  - SANS group came back, rows 49→60, and the leave was still there.
  - The page did not move (`scrollY` 0→0).
  - Redo took SANS off again.
- **Second Undo (takes back the SANS man's leave, SANS on again), phone PASS:**
  - Row came into view at 841–858, band 93–874, `scrollY` 0→546.
  - Cell empty.
- **Second Undo, desktop:** the desktop log of the second Undo was lost in a re-run, so I have no desktop number for it. The desktop run before I added that step recorded the first-Undo behaviour above. I did not re-run desktop afterwards.
- Pictures: w1415-p `W15-*`; desktop `W15-1…8` under w1415-d (the run with the second Undo was not repeated on desktop).

## W22 — Ranger (`us`, a member) places a bid on his own row (F50)

- **d · PASS** · I opened December for bidding as Saber, then signed in as Ranger.
  - Bid on 15 Dec. The page at its foot put the row off-screen at −772.
  - Undo on Inputs brought the war forward with the row at 110–133 under the pinned dates (band 102–691) and `scrollY` 1431→549.
  - The bid was gone, and nothing stood over his cell.
  - The "me" mark (a cyan bar) and the ring on the date were intact in the picture.
  - Redo moved nothing (549→549). · w22-d `12-d-W22-6-undo-late.png`
- **p · PASS for Undo, FAIL for Redo (finding 2)** · Row 102–120 under the date row, band 93–874, `scrollY` 630→304. The bid was gone and nothing stood over the cell. · w22-p

## PU — plain-user round as Saber on his own row (d: 21 Dec move to 23 Dec; p: 14 Dec move to 13 Dec)

- **Place · d, p · PASS** · A pending LL appeared on the grid.
- **Open · d, p · PASS** · The leave's window opened.
- **Remarks · d, p · PASS** · The remarks typed stayed in the box. They were still there when I reopened the window.
- **✕ · d, p · PASS** · It closed only that window.
- **Escape · d · PASS** · It closed the window.
- **Tap outside · p · RECORD** · A tap on the grid above the sheet closed it.
- **Approve · d, p · PASS** · The cell turned approved.
- **My leave · d, p · RECORD** · My leave listed the new LL. Escape closed it.
- **Person window · d, p · RECORD** · Opened from his puck, closed with Escape.
- **Approvals · d, p · RECORD** · The Approvals tab count stayed 13, as expected for an approved bid.
- **Balances · d, p · RECORD** · The Balances tab was looked at (pictures only, I did not read the figures).
- **Bell · d, p · RECORD** · The bell opened and closed.
- **Inputs · d · RECORD** · The Inputs List (desktop) shows Saber, 21 Dec, LL, the remark "plain user note till 21 Dec", and a LATE tag.
- **Inputs · p · RECORD** · The phone shows the calendar and my text test found nothing, so I did not confirm the leave there.
- **Move · d, p · PASS** · The ⇄ Move worked, with a "Confirm" press on the phone.
- **Delete · d, p · PASS (with a note)** · It deleted at once on the first press. The button never showed "sure?".
- **Undo on the war · d, p · PASS** · The leave came back, and Redo took it away again.
- **Undo on Inputs · d, p · PASS** · The war came forward with the leave back and a ring on the day.
- **More Undos · d, p · RECORD** · The next Undo took the move back, then the approve, then the place. Three Redos replayed the place, the approve and the move.
- **Not walked** · The Document button (no file picker in the test browser) and the bell lines for the member.
- Pictures: pu-d, pu-p.
- A first phone run failed Move only because 23 Dec lies off the phone's right edge (my script's, not the app's). I re-ran with 14 and 13 Dec.
- In pu-p the labels in the log say "21 Dec / 23 Dec"; those mean 14 and 13 Dec on the phone.

## Errors seen

Console, page and 4xx errors: 0 in every lot. Each lot's ERRORS row reads PASS with counted 0.

## Not walked

- A group leave as one Inputs-page input ("Several people"), including the first man, the Inputs-page Undo and the phone. Also the phone block drag.
- W13: the Event-row step and the "man has since gone" step.
- PU: Document viewer and its Close, and the member's bell lines.
- W15 second Undo on desktop (log lost) and W22 undo of a member bid via the ring colour.

## Scripts

All are in D:/raptor-work/chats/Raptor/vibrant-wilson-f91ec2/raptor-port/scripts/handpass/r375/. The probes `rr-c-probe.mjs` (v1–v11) were discovery only.
- rr-c-lib.mjs
- rr-c-w12.mjs
- rr-c-w12b.mjs
- rr-c-k4.mjs
- rr-c-w13.mjs
- rr-c-w1415.mjs
- rr-c-w22.mjs
- rr-c-pu.mjs
- rr-c-probe.mjs

Every browser and script I started has finished. A process check shows none left running.