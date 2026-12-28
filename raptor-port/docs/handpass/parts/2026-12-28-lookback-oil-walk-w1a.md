# Walk w1a: report

## 1. The run

- Commit `3ab3ff5ed7bf0854066cdbf9337d2527607c3d6c`; bundle `assets/index-CFp7oKBn.js`.
- The app's date: Wed 15 Jul 2026, 10:00 at UTC+8 in every world (the page's own clock is the second line of each world in `steps.txt`; the Leave War marks WED 15; the day's History stamps 15/7 10:00).
- Browsers: Chrome for Testing 159.0.8154.112 (D, 1536 × 864); WebKit 26.5 (P, 402 × 874, touch, scale 3).
- `thinking=high`
- Start 27 Dec 2026, 19:54 UTC; end 20:20 UTC.
- Page errors and console errors: none, in any world.
- Every signing: CUR CK Ace, SKED CK Anvil, PLANNED BY Anvil, APPROVED BY Anvil (the first name offered each time).

## 2. The scenarios

| Scenario | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| C1 | D | PASS | `C1-D-06-3-DECIDES.png`, `C1-D-04-2-week-DECIDES.png` | Both pucks wore the half edge; after the CX only MAIN did, on board and week. One tap and a fast double tap on the cancelled puck gave the ruled note, MAIN stayed HO, and the Undo list and the day's History were unchanged. 0659 gave a full-height edge, 0900 a half again. Published: edge on MAIN alone, HO on the war, the same after a reload. |
| C1 | P | PASS | `C1-P-06-3-DECIDES.png`, `C1-P-04-2-week-DECIDES.png` | The same. The day's History was opened on D only. |
| C2 | D | **FAIL** (one line of step 4: the hover words) | `C2a-D-01-1-before-DECIDES.png`, `C2a-D-03-1-spare-first-DECIDES.png`, `OWNspare-D-01-SPARE-alone-DECIDES.png` | Failed line: "the hover offers 'tap to credit him'". No point on the puck gives those words; see FIND 1. All else passed: both pucks move together on every tap, one HO on the war, 1 pending then 0 with the four names back, SPARE alone starts off, one tap credits him, AL1 gives HO, AL2 takes it away. |
| C2 | P | PASS | `C2a-P-01-1-before-DECIDES.png`, `C2a-P-03-1-spare-first-DECIDES.png` | The same; the hover line is for D only. |
| C3 | D | PASS | `C3-D-05-1-issued-DECIDES.png` beside `C3-D-06-1-working-DECIDES.png` | After the CX the board, the week and Working draft dropped SPARE's edge; the issued face and Original kept both. After AL1 only MAIN had it, and Original still showed both. HO never moved. The same after a reload. |
| C3 | P (member's part) | PASS | `C3-P-01-3-member.png`, `C3-P-03-war-3-member.png` | Ranger saw the issued face with both edges, and HO on the war. |
| C4 | D, (a) to (h) and the last step | PASS | `C4cleara-D-01-a-MAIN-cancelled-DECIDES.png`, `C4g-D-*-DECIDES.png`, `C4last-D-02-war-last-orig-DECIDES.png`, `C4last-D-04-war-last-al1-DECIDES.png` | Every letter as expected. In all four published states (last step at ORIG and AL1; (g) with the second jet cancelled and with both) the puck and the war agreed. |
| C4 | P, (a) (c) (g) | PASS | `C4cleara-P-01-a-MAIN-cancelled-DECIDES.png`, `C4cleara-P-02-c-FLIES-MAIN-cancelled-DECIDES.png`, `C4clearg-P-01-g-first-cancelled-DECIDES.png`, `C4clearg-P-02-g-second-cancelled-DECIDES.png` | The same. |
| C5 | P, steps 1, 2, 3, 5 | PASS | `C51-P-05-1-last-DECIDES.png` beside `C51-P-06-war-1-DECIDES.png` | Puck and war agreed. The line's switch, once off, took both pucks with it; taps under it were refused; back on, each choice was as before. The day's switch likewise. Undo and Redo took and gave one tap, both pucks together. The line's name needed two presses to go off: lead 2. |
| C5 | D, step 4 | PASS | `C54-D-04-4-window-DECIDES.png`, `C54-D-06-4-ace-off-DECIDES.png` | With the shift off, his ground puck stayed HO. The window listed 44 people without Blade; switching Ace off changed Ace alone (43 of 44), then back to 44. |

C4 was walked as separate fresh worlds: (a) to (c), (d) to (f), (g), (h), and the last step.

### FIND 1, in full: the puck's hover never offers the credit

Hunter, desktop, the scheduler board, Sat 18 Jul: + Wave, SC, 0900 to 1300, Blade on the first SPARE seat only, OIL Earn. The words "Blade — this kind of event earns nothing by default; tap to credit him" are in the page, on the box around the puck. The puck fills that whole box and has hover words of its own, and a browser shows the innermost ones. Read across the whole puck, a mouse meets only "Blade · IP · instructor pilot" (140 of 175 points) or, on the dash, "Earns nothing from this event" (35 of 175). Once credited it is the same: "Blade earns half a day — tap to take him off this event" is never reached; "Half a day of OIL" is. Twice, in two fresh worlds (`HOVER-D`, `HOVER2-D`). The browser's own hover box does not appear in a picture taken this way, so this was read from the page, not seen drawn. No OIL is wrong: the tap works, and the bar above says "Tap a puck to take a man off that event", which does not mention crediting.

## 3. Records

- **C3, what a member sees of a waiting change.** On opening, nothing: "Original — as issued", both edges, "1 issue · 1 warning". The day's list also offers a member "Working draft — not issued". Chosen, it shows "AL1 WAITING", "To sign", "1 pending", "Viewing Working draft — not issued · the issued schedule is Original", "1 to clear once signed", and the cancelled row as "CX DUE WX" without an edge. `OWNmember-D-01-member-working.png`, `OWNmember-P-01-member-working.png`.
- **C3, the i window** (admin and member alike, change waiting): "✓ Published — APPROVED", "No amendment has touched this day yet", and the warning "Blade — Conflict: SC AM SPARE 09:00–13:00 & SC AM MAIN 09:00–13:00". `C3-D-07-2-i.png`, `C3-D-09-3-member-i.png`.
- **C3, print.** With the page switched to print media, the picture still shows the green edge on MAIN and none on the cancelled puck (`C3-D-18-5-print.png`). Put on paper by the browser with its usual settings (no background colours), no green edge shows on any puck (`C4clearprint-D-paper-landscape-1.png`).
- **C4, the figures.** (a) MAIN no switch, SPARE "—", then HO after one tap. (b) HO, HO. (c) FLIES: HO, HO; with MAIN cancelled, SPARE HO. (d) with one badge changed, so that both read SPARE, no edge; with the two changed over, HO, HO; with the new MAIN cancelled, none and "—". (e) SPARE HO. (f) neither puck lit, no switch, the "no working hours" note on both. (g) the live jet HO, the other no switch; both cancelled, neither. (h) FO on all three pucks; shift off: "—", "—", and HO on the flight; flight off instead: HO, HO, "—". Last: war empty at ORIG, HO at AL1.
- **C5, step 1.** He ends **not credited** on SPARE alone: the puck reads "—", nothing on the war, twice (P and D). `C51-P-05-1-last-DECIDES.png`, `C51-D-06-war-1-DECIDES.png`. See lead 1.
- **C5, step 3, the cancelled puck** under the day's switch: "Nothing changed for Blade. This row gives him no working hours to count OIL from." MAIN: "Nothing on this day earns. Turn off the switch first." `C523-P-16-3-tap-cancelled-now.png`.
- **The war's cell** reads "HO*". Pressed, it says "Worked out by the app from the published schedule." and "half a day, AM — worked 09:00–13:00". `OWNspare-D-03-war-cell-pressed.png`.

## 4. Leads, and My own paths

**Lead 1. An off-and-on tap loses a credit given earlier (OIL lost).** Why: C5 step 1 ended without the credit Hunter had given. The same presses without the off-and-on in the middle: Blade on SPARE alone, tap to credit him, put him on MAIN too, take him off MAIN, sign, publish. He **keeps** the credit: HO on the puck and on the war (D and P, `OWNcredit-D-03-last.png`, `OWNcredit-D-04-war-credit.png`, `OWNcredit-P-04-war-credit.png`). With one tap off and one tap on while he was on both rows, he ends with nothing (D and P). The two taps look as if they put everything back ("Blade earns OIL from SC again"), and nothing says the earlier credit has gone. The puck and the war agree both ways, so it can be seen before publishing.

**Lead 2. The first press on a line's name switches people on, not off.** Why: in C5 step 2 the first press on SC did not switch the line off. With Blade on MAIN and SPARE the name is already lit green; the first press says "SC earns OIL again" and nothing on the two pucks changes; the second says "SC earns nobody any OIL". Then with Ace on the other SPARE, who read "—": one press on the name made Ace HO, and after publishing the war gave Ace HO (D and P, `OWNline-D-03-after.png`, `OWNline-D-04-war-line.png`, `OWNline-P-04-war-line.png`). The bar says "tap an item to stop the whole item earning", which is the opposite of what the first press does here. The hover words do say "Part of this row earns — tap to make all of it earn"; a phone has no hover. That wording of the switch is on your list of what is not a finding, so this is a lead only.

**Lead 3. "again" on a first credit.** A person on SPARE alone, never credited before, tapped once: the note says "Blade earns OIL from SC again". He had not earned from it. D and P, `OWNspare-D-02-credited-now.png`.

**Lead 4. The browser's print, upright paper, prints another week.** View-only standing on Sat 18 Jul, printed to a file on upright A4 or Letter: the page turns to its phone layout and the paper shows Sat 25 Jul once and Sun 26 Jul once, not the day on screen. On sideways paper 18 Jul is right. Made with the test browser's print-to-file, not a person's print window. `C4clearprint-D-paper-portrait-1.png`; the Sun 26 Jul one was looked at but not kept.

**My own paths that found nothing wrong**

- Undo and Redo of CX on SPARE, CX on MAIN, FLIES and the MAIN / SPARE badge on a published, re-signed day (D, once): each came back exactly, pucks, count and four names. `OWNundo-D-*.png`.
- The day's History before and after two taps on the cancelled puck (D, once): the same five changes. `OWNlines-D-01-history-before.png`, `OWNlines-D-04-history-after.png`.

## 5. Controls I had to look for

- Saturday's date on Edit Schedule: off to the right, reached by scrolling the week sideways, on both sizes.
- Phone: the OIL Earn button is near the top of the board, out of sight once you are at the shift. The seats, the CX buttons and often the four sign boxes also needed a scroll. The phone engine's driver cannot swipe, so there the script moved the page itself; `steps.txt` marks each "looked for".
- Phone: the note after pressing OIL Earn stands over the shift's first rows for more than four seconds; the pucks under it were read once it had gone.
- Taking a person off a seat: there is no remove button on the puck; it is dragged off the seat. In the phone engine that drag was made with the mouse; a finger's drag in Chrome at phone size did the same.

## 6. Not looked at, and why

- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- The hover box as the browser draws it (FIND 1): it cannot be pictured this way.
- C4 (b), (d), (e), (f), (h) and the last step on P, C5 step 4 on P, and C5 steps 2, 3 and 5 on D: not asked for. C4 (b) was walked on P in passing.
- C4 (a) to (f) and (h) were read on the board and not published; only (g) and the last step were held against the war.
- A real printer or a person's print window.
- The Undo path and the History check on P.

## 7. Count

Pictures: 272. Branch: `claude/cloud-walk-623-oil-w1a`.

END: 5 of 5
