# Walker `we` — KR FULL check (W9, W10, W12, W13, W14, W26, W28, W49)

Build f3fd5255c (bundle index-hSkUfSMO.js), world `base`. Scripts: `raptor-port/scripts/handpass/n300/we/`. Logs: `raptor-port/.tmp/n300-we/`. Pictures: `raptor-port/docs/img/handpass/2026-12-06-msq-s1-kr/we/` (names below, `we-` prefix). Hunter (`ad2`) walked all doors except W26 desktop and W28 Quals/Logic desktop checks of the world, which used Saber (W26) or Hunter (W28). The phone W26 cases ran as Hunter (a 142 admin), not Saber. Every set-up and check was made by mouse or finger on the app's own controls; page code only read.

Walker notes that apply to many rows:
- "Window covers the bar": Duty templates, Leave War bidding sheet and the Tracker "+ Add" window cover the top bar, so the first press only closed the window (the ordinary outside click). The second press then went through. Recorded per row as "2 presses".
- Where the squadron picker went through, the keyboard focus was on the squadron button (`#sqnMenuBtn`), no note showed, and the old work was gone. Where the badge went through, focus was on the badge.
- The toast element can hold stale hidden text ("Editing rules — the schedule rechecks as you type" after Logic edit). It was not visible in any picture. Not a fault.

## Table

| Scenario | Size | What I did | EXPECTED | What I saw | Verdict | Pictures |
|---|---|---|---|---|---|---|
| W9 A, Input window | desktop | Hunter, Inputs list, "+ Input", remarks "Dentist we-a" typed; bar pick 149; separate run pick 150 | through at once, window gone, no question or note, nothing stored | One press. 149 (then 150) in view. Inputs stayed on 149; 150 View-only Sched. Window gone, no note or question. Focus on `#sqnMenuBtn`. Neither 142 nor 149 list has the text; "+ Input" opens empty | PASS | we-w9d-A-149-1-open, -2-after, -3-list-149, -3-list-142; we-w9d-A-150-2-after |
| W9 B, Users row changed (Ranger, access to 149 set to None) | desktop | row opened, button pressed, then pick 149 / pick 150 | row closed, nothing saved | One press. 149: Admin page, People list lit, scroll top, no row or form open. 150: View-only Sched. Back on 142, Ranger still View/View | PASS | we-w9d-B-149-*, we-w9d-B-150-* |
| W9 C, Leave War bidding sheet with a month box pressed | desktop | pick 149 / 150 | through, sheet gone | 2 presses (sheet covers bar). Then 149 Leave War (or 150 View-only Sched). 142's chip "Open for bidding 6 Dec – 31 Dec", no sheet | PASS | we-w9d-C-149-1b-firstpress, -2-after, -3-lw142 (and -150-) |
| W9 D, Tracker "+ Add" window | desktop | pick 149 / 150 | through, window gone | 2 presses. 149 Tracker or 150 View-only Sched; window gone, nothing left on 142 | PASS | we-w9d-D-149-*, we-w9d-D-150-* |
| W9 E, Duty templates, start box typed 0730, focused | desktop | pick 149 / 150 | box saved on 142 only | 2 presses. 142 holds 07:30; 149 template empty. Focus on the squadron button | PASS (D2838) | we-w9d-E-149-*, we-w9d-E-150-* |
| W9 F, Logic edit mode, Crew rest typed 11h | desktop | pick 149 / 150 | edit ends, saved on 142 | One press. 149 Logic not in edit mode; 142 shows 11h saved | PASS | we-w9d-F-149-*, -150-* |
| W10 (B, F, E) | phone | ☰ → squadron list → 149 and 150 | as W9; menu stays open; one tap | B and F: one tap, drawer open after with 149 shown, then closed by a tap outside. E: first tap only closed Duty templates, second opened ☰, then 149 (07:30 on 142). 150: View-only Sched | PASS | we-w10-B-pick149-1-open, -2-door, -2-door-tap, -3-drawer-open, -4-settled (same for F, E, B-pick150, F-pick150) |
| W10 A, Input window | phone | "+ Input", remarks typed; tried the burger | ☰ reachable? | Input window is full screen; the thing at the burger's place is the window bar, two taps did not open ☰ | NOT WALKED (route covered, as the brief says) | we-w10-A-pick149-1-open, -1b-nodrawer |
| W12, badge | desktop | admin to member and back, with A (Input window), B, C, D, E, F open | through, no note | A, B, F one press; C, D, E 2 presses. Badge reads "Hunter · Member". Admin → Users went to View-only Sched. Back to admin with an Input window opened in the member view: one press, window gone, topnav full again, typed text not filed. Tab went to the Person filter | PASS | we-w9d-*-badge-*, we-w12b-1..5 |
| W12 | phone | looked for the badge | — | badge is 0x0 on a phone; the member switch is only in ☰ (W13) | NOT OFFERED on phone | — |
| W13, ☰ member view and back | phone | B (Users row), F (Logic edit), E (Duty templates), and Tracker page; each way | menu closes, one change, no stale window | B, F: one tap each way. F stays on Logic in the member view (Logic is on a member's menu) with edit mode ended. B: Users went to View-only Sched. E: first tap closed the window, then through (142 holds 07:30). Tracker page: switch works | PASS | we-w13-B/F/E/T-member-* |
| W13, Leave War bidding sheet open | phone | tried ☰ | ☰ reachable? | sheet is full page, covers ☰ | NOT WALKED (☰ covered) | we-w13-C-member-1b-nodrawer |
| W13 | desktop | — | — | no ☰ on the desktop bar | NOT OFFERED | — |
| W14, chip | both | In the member view opened "+ Input" for himself (no chip shown), also from the list. No held window is made by any press | chip case | no chip drawn on any ordinary route | NOT REACHABLE BY APP CONTROLS | we-w12b-2-member-input |
| W26 (a) row opened untouched | desktop | Saber, Ranger row open, pick 149 | row closed, nothing changed | 149 Admin, People lit, top, no row; 142 Ranger unchanged | PASS | we-w26d-a-pick-* |
| W26 (b) role/access changed | desktop | access to 149 set None; pick 149; badge | closed, nothing saved | pick: PASS; badge: Member view, Ranger unchanged, 61 people | PASS | we-w26d-b-pick-*, -badge-* |
| W26 (b) | phone | Users row Ranger changed (Hunter), pick 149/150, member switch | same | same (see W10/W13 B rows) | PASS | we-w10-B-*, we-w13-B-* |
| W26 (c) Give access | desktop | request made through the app by "mako" (request form), then Saber pressed Give access, set "On the roster" line, picked 149 | form closed, request still waiting | form closed; request still "asked as Mako" under Waiting; People 61, Mako not added | PASS | we-w26ce-c-1-give-open, -2-line-set, -3-on149, -4-142-back |
| W26 (d) + Add a person, callsign only | desktop and phone | callsign "WeTest" typed; pick 149 and badge / ☰ switch | form dropped | desktop pick and badge: form dropped, count 61, form reopens empty. Phone pick and member switch: same | PASS | we-w26d-d-*, we-w26-D-*-5-142-form |
| W26 (e) archived row callsign box changed | desktop | archived Zulu, opened the archived row, typed X (box shows ZuluX), pick 149 / badge | not renamed or restored | pick: Zulu stays archived, name Zulu, People 60. badge: switched; archived count still 1 (the callsign was not re-read after the badge run) | PASS (pick); badge partly checked | we-w26e2-1..4 |
| W28 (a) Logic edit, Crew rest 9h, door 0.4 to 1.8 s later | desktop | pick 149; badge | 149 not in edit mode, 149 untouched, 142 holds typed | pick: 149 Crew rest still 12h, not editing; 142 shows 9h with "1 setting changed". Badge: member and back, 9h kept, not editing | PASS | we-w28d-a-pick149-*, -badge-* |
| W28 (b) Quals edit: tick Ace's SANS cell, "NVG2" typed in Add qualification, not added | desktop | badge and back; pick 149 and back; member (second run) | edit ended; tick kept; no NVG2 | no Done after; tick kept (✓ in SANS col); no NVG2 column; box empty. No note | PASS | we-w28d-b-badge-*, -pick149-* |
| W28 (b) | phone | Edit, Edit quals, cell tapped, NVG2 typed; ☰ member / pick 149 | same | edit ended, box empty, no NVG2. The cell tap did not tick (row unchanged), so the tick half is not shown | PASS for edit ended and NVG2; tick NOT WALKED | we-w28p-b-member-*, -pick149-* |
| W49 | desktop | "another admin in a second tab" half | nothing closes | a second live tab is not allowed, so that half is NOT WALKED | NOT WALKED | — |
| W49 Undo with Insights open | desktop | filed an OL input (No document), opened Insights, pressed Undo | Undo leaves Insights open | The first press on Undo only closed Insights (outside click) and did not undo. A second press undid it ("Undid: Hunter's OL"). Ctrl+Z with Insights open did nothing | RECORD (Insights cannot stay open through an Undo press; D1645's list does not name Insights) | we-w49d-3-insights, -4-after-undo, -5-after-undo2, -6-ctrlz |

## Records / readings
- A press on the top bar while a window covers it (Duty templates, bidding sheet, Tracker "+ Add", Insights) closes the window only; the door needs a second press. All the same ordinary behaviour; the saving-box keeps what was typed (E, F).
- On the phone the Leave War bidding sheet and the Input window cover the ☰ button, so no door from them (W10 A, W13 with a sheet).
- After a successful phone pick the ☰ menu stays open and shows the picked squadron (C2).
- Logic page stays visible to the member view (Logic is on a member's menu); edit mode ends.

## FAIL
None.

## Errors seen
`s.errs` was empty on every run (no console, page or 4xx errors).

## Not walked
W14 (not reachable); W49's second-tab half; W10/W13 from an Input window or bidding sheet on the phone (☰ covered); W9's page-scrolled and lower-box variants; the phone Quals tick; W26 (e) callsign check after the badge route; W26 (c) and (e) on a phone; "+ Add" window on the Tracker on a phone (I did not confirm it opened); keyboard-up cases (WebKit headless has no on-screen keyboard).
