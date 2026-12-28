# Walk report r4 — job ASTRA-LOOK-BACK-FAULTS, part r4

FIND 1 | TODAY | Saber ; Leave War, Approvals (desktop and phone) ; press Approve on one line, then press Approve on the next line 0.5 to 0.67 seconds later: the second press does nothing and nothing says so
FIND 2 | TODAY | Hunter ; Edit Schedule, the board of a weekend already over (Sat 11 Jul, read on Wed 15 Jul, phone) ; + Wave, SC, put Blade on MAIN: the note says "Not published yet, so nobody earns OIL for this day. Publish it before the day is out." The day is long out, and publishing it now still gives the OIL

## 1. The build and the world

- Commit: `e9a6aad5db787b8e2f0bb8de8fba12aa23c0e65a`. Bundle: `assets/index-CS3PaEnR.js`. `thinking=high`.
- Browsers: desktop installed Chrome 159.0.8154.112 at 1536 × 864; phone WebKit 26.5 at 402 × 874, touch, scale 3.
- The app's date: the clock was set to Wed 15 Jul 2026, 10:00, UTC+08:00, left running. The app's own stamps agree: "15 Jul 10:00 · by Saber" on a new request (U3), "Cinder was deleted from 15 Jul" (U2, own paths), "Entered by Saber · 15 Jul 26" (U5); in U4 the Leave War's heading rings Wed 15. **I did not write a date down first in every world, as the order asks:** in U1 I read the page's clock (15 Jul) and the schedule's own mark, which says "Jul 13 · Today" (lead 1). I carried on, since every stamp the app made said 15 Jul.
- Start 00:13 UTC, 28 Dec 2026; walking ended about 00:31 UTC, the report followed.
- No page error and no console error was logged in any world.

## 2. The scenarios

| Scenario | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| U1 | D | PASS | `U1a-08-end-DECIDES`, `U1b-10-…`, `U1c-10-…`, `U1d-14-…`, `U1e-13-…`, `U1f-14-end-DECIDES`; the war `U1f-13-war-AL1-DECIDES` | In all six letters Blade ends refused on MAIN and on SPARE (both pucks dim, "—"), and still so after a reload. (f): the war's 18 Jul read HO* after the first issue and blank after AL1, also after a reload. |
| U2 | D | PASS | `U2a-08-on-balances-DECIDES`, `U2b-07-other-period-DECIDES`, `U2c-08-in-149-DECIDES`, `U2d-08-logged-out-DECIDES`, `U2e-09-after-undo-DECIDES` | The note was gone on the next tab, the other period, in 149 and after Logout, and did not return on coming back. The grant stood in (a) to (d), also after a reload; no OIL showed in 149 on those days. (e): taken back once; Static's earlier FO, given just before, stayed. |
| U3 | D | **FAIL** | `U3D-10-two-fast-DECIDES`, `U3t3-04-gap560-fast`, `U3t3-05-gap560` | Failed line: "an Approve pressed on purpose and ignored more than half a second after the press before it". The rest held: Undo a second later worked, Undo twice fast took back one decision, no press changed two requests. |
| U3 | P | **FAIL** | `U3P-10-two-fast-DECIDES`, `U3tP-08-gap550-fast`, `U3tP-09-gap550` | The same line, the same way; the rest held as on the desktop. |
| U4 | D | PASS | `U4raD-04`, `-05`, `-08`; `U4rbD-02`, `-05`; `U4rcD-04`, `-05`, `-06`; `U4dD-02`, `-05`; `U4eD-04` (all `…-DECIDES`) | (a) "Days come in halves — 1, 1.5, 2 …", nothing given. (b) FO on 14 Jul only, also after a reload. (c) "Give FO · 2 days" on the day, "Give FO" on the range, "Give FO · 2 days" again on the day. (d) nothing asked, then asked once. (e) the second person's window opened clean. |
| U4 (a), (c) | P | PASS | `U4raP-04`, `-05`, `-08`; `U4rcP-04`, `-05`, `-06` (all `…-DECIDES`) | The same words and amounts as on the desktop. |
| U5 | P | PASS, with FIND 2 | `U5P-09-war-published-DECIDES`, `U5P-15-war-after-give-DECIDES` | Sat 11 Jul: Blade on MAIN and SPARE, Piston on MAIN and tapped off. Published: Blade HO*, Piston nothing. Half a day by hand: HO* and HO on Blade's day, also after a reload. |

**U3's times,** finger-down to finger-down, read inside the page, on the next line's own Approve:
- Desktop, three fresh worlds. Ignored at 400, 470, 501, 519, 530, 554, 570, 589, 608, 647, 660 and 671 ms. Worked at 712 and 739 ms.
- Phone, one world. Ignored at 424, 495, 589 and 683 ms. No longer gap was timed there; about a second after, it worked.
- The buttons look live throughout. The pressed line stays in the list and the note names only the first person, so nobody loses anything but the press. Someone going quickly down the list will miss lines.

## 3. Every RECORD

- **U3, does a note come?** Yes: "Approved Cinder's LL · Tue 21 Jul" with Undo (`U3D-06-note1`). After its Undo: "Undid: a decision on a bid".
- **U4 (a), the emptied box.** After the refusal the range was changed in the window's own calendar: the line went, 0.3 stayed in the box and AM stayed lit (`U4raD-05-range-changed-DECIDES`). Emptied, the amount fell back to HO and the button read "Give HO". Give gave HO on each of 14 to 17 Jul, as the button named (`U4raD-08-gave-empty-DECIDES`).
- **U4 (a), by dragging a new range instead:** the window started afresh: whole day, Grant OIL folded, 0.3 gone (`U4aD-05-range-changed-DECIDES`).
- **U4 (d), what is asked:** "Discard what you typed?", under it "Selected days", with Discard and Keep editing (`U4dD-05-asked-DECIDES`).
- **U1, who signed:** CUR CK Ace; SKED CK, PLANNED BY and APPROVED BY Anvil, each time.
- **U1 (f), signatures:** after "sign again" the tap off cleared all four names, so I signed once more before Publish AL1.
- **U1 (f), a variant (`U1g`):** Blade back on MAIN as well before AL1. Same end: refused on both, the war blank.
- **U2, the note's words:** "OIL granted, except to Cinder on 15–16 Jul. Cinder was deleted from 15 Jul." Cinder's 14 Jul got FO.

## 4. Leads, and my own paths

**Leads**
1. Edit Schedule marks Monday as "Jul 13 · Today", and its Jump to a date rings the 13th, while it is Wed 15 Jul (`U5x-01-edit`, `U5x-02-cal`). Looking for why, I found it fixed at that date in the code, so it may be the demo's own; the rest of the app uses the real date.
2. U1 (d): with only Blade on SPARE, credited by a tap, the shift's own name reads "This kind of event earns nothing — tap to make it earn", though Blade on it shows HO. The first press said "SC earns OIL again" and changed nothing for Blade; the second said "SC earns nobody any OIL"; the third gave it back. Switching the shift off therefore took two presses, and the first note says the opposite of what was wanted. Seen in two worlds (`U1d-07-row-press1`, `U1d-09-row-press2`, `U1d-11-row-press3`).
3. With 0.3 typed, the green button still reads "Give HO". The press is refused, so nothing wrong is given, but the button names an amount it will not give (`U4raD-04-refused-DECIDES`).
4. In U2 (e) the ring on the war's heading moved from Wed 15 to Tue 14 after the Undo (`U2e-06-before-give`, `U2e-09-after-undo-DECIDES`). It did not move on a press or a give (`OWNhead-02` to `-05`). It may mark the day the Undo landed on; I did not find out.

**My own paths**
- **Give pressed twice on one spot** (a repair of this job): `OWNgD60`, `OWNgD250`, `OWNgD400` on the desktop, `OWNgP60` on the phone. One grant each time, and the note's Undo pressed on purpose afterwards took it back once. **Limit:** in this window Undo does not come up under Give (they stand about 60 px apart on the desktop, further on the phone), so the second press never fell on Undo. This does not prove the repair where they overlap.
- **A "Blocked:" line, then other days** (a repair of this job): Cinder deleted, Give over 15 to 16 Jul: "Blocked: Cinder was deleted from 15 Jul. Nothing was saved. Pick only days before 15 Jul." (`OWNbD`). In the dragged window and in the day's own window the line went once the days were changed, and Give on 14 Jul then worked. One world, both windows.
- **Give again, untouched, on a day that holds 2 days:** Cinder's OIL figure stayed 6; nothing was added and nothing was said (`OWNtD-02-after-again-DECIDES`). One world.
- **Two presses on one Approve's own spot:** at about 80 and 300 ms only the first request was approved (`U3ts`). At about 700 ms the second press approved the next line, which had moved up under it.
- **FIND 2** was seen in two fresh worlds (`U5x-08-blade`; the words read again in `U5P`).

**U5, where I hesitated**
- FIND 2's note made me think it was too late to publish. It was not.
- The board warned "Blade — Conflict" for MAIN and SPARE; expected, not counted.
- After Give on the phone no words confirm it; the cell changes under your eye.
- The day's window then explains both halves clearly: earned AM, award PM.

## 5. Where I had to look for a control

My script scrolled straight to these and logged it; a person would scroll by hand.
- Edit Schedule, desktop: Saturday's heading is off the right side of the week.
- Leave War: the rows of Cinder, Rune, Static and Blade are below the first screen. After scrolling to them, the tabs, View and the months are off the top.
- Approvals: the July requests stand at the foot of the list.
- Phone board: the first front seat is below the first screen; after reaching the pucks, OIL Earn / OIL done is back up at the top.
- Phone, the day's window with its calendar open: the green Give button is past the window's foot and needs a scroll inside it (`U4rcP-05`, `-06`).

## 6. What I did not look at, and why

- U4 (b), (d) and (e) on the phone: the order asks the phone only for (a) and (c).
- U3 on the phone between 0.68 and 1 second, and a quick Refuse after an Approve: not timed.
- Give where the note's Undo comes up right under it (see the limit above).
- A save that is refused (the fifth repair): no scenario of this part reaches it, and I had no press that makes one.
- Fit and wrapping: not judged, as the order says.
- A real finger's drag: the phone's grid was tapped, never dragged.
- **Passwords:** while finding the sign-in table, a search of mine printed the demo passwords once in this session's private log, against the order. None is in the report, the steps or the pictures.
- Not cited runs: `U1d` pictures named `row-off` and `row-on` (a first try my script stopped in), and pictures starting `x`, `U2x`, `U5x`, `U3tn` and `U3ts` are first looks and an earlier timing run, kept because every picture is to be kept.

## 7. The count

400 pictures (cut to 256 colours), `steps.txt` and this report, on the branch `claude/cloud-walk-623-oil-r4`.

END: 5 of 5
