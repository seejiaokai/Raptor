Re-walk of PR 875 after fix round 1: bundle checked (4226 is serving index-jfya8maW.js, 4227 is serving index-DqXSy5nh.js). Every scripted check on the final runs passes. One line is MARKED for you: the day panel's Away line. No page errors in any run. All browsers are closed.

Folders: script C:/Users/User/projects/Raptor-lwsmall/raptor-port/scripts/handpass/lws226-r-walk.mjs (parts d1, p1, d2, d5, old5). Pictures are under C:/Users/User/projects/Raptor-lwsmall/raptor-port/docs/img/handpass/2026-12-01-lw-small-226/r/, written R/ below. The runs to cite are R/d1-run2 (34 pictures), R/p1-run1 (9), R/d2-run4 (37), R/d5-run1 (32) and R/old5-run1 (4).
Earlier attempts are kept separately and are not cited:
- R/d1-run1: same result; the "+1" check was misread (see item 1).
- R/d2-run1 to R/d2-run3: the script's own mistakes. Two whole-day bids on 8 and 9 Dec joined into one leave; the script looked for the input on the wrong date; and it never pressed a leave with AM lit, which is the only press that brings up the sentence.

ITEM 1 — two leaves of one man on one day (Ranger, Official bal typed 20 first)
- 06:00–10:00 + 10:00–14:00 on Tue 1 Dec (today): **PASS**, charged 1 everywhere. Official 20 → 19; LVE beside the name 17.5 → 16.5; Days taken LL 5 → 6; War bal −1; Available P −1 (28 → 27). Both filings landed with no refusal.
  - Cell: the earlier leave's top-half LL box with a grey card behind it. That card is how the "+1" now draws (no "+1" letters on screen; the cell carries the stack class and its hidden words read "LL+1").
  - The day's list opened with 06:00–10:00 first, then 10:00–14:00. Both boxes are top-half and both lines end "· change it on the Inputs page".
  - Pictures: R/d1-run2/R-d1-03…-cell.png, -05…-balances.png, -06…-daystaken.png, -07…-tap-opened.png.
- **MARKED for you:** the day panel's Away line reads "Ranger · IP · LL · 1 Dec · 0.5 · Approved" while the charge is 1 (picture R/d1-run2/R-d1-04…-daypanel.png). The same holds for the OL pair: "Ranger · IP · OL · 2 Dec · 0.5 · Approved" with a charge of 1 (R-d1-11…-daypanel.png).
- Phone, same pair on 1 Dec: **PASS**. Same figures; the cell is the top box with the card behind; the list is in the same order. Pictures: R/p1-run1/R-p1-03…-cell.png, -05…-daypanel.png (Away 0.5, Available P 27), -08…-tap-tap-just-after.png, -09…-tap-opened.png.
- OL 07:00–09:00 + LL 09:00–14:00 on 2 Dec: **PASS**, charged 1 (Official 19 → 18, LVE −1, Available −1). Cell is the top OL box.
- Controls, each **PASS** at 0.5 (Official, LVE and Available each −0.5; Away 0.5):
  - 08:00–09:00 + 10:00–11:00 on 3 Dec
  - a lone 10:00–14:00 on 4 Dec
  - 08:00–10:00 + 10:00–14:00 on 7 Dec (exactly six hours)

ITEM 2 — Ranger's war-approved leave given set hours
- Fixture: Ranger, signed in as the member, bid a whole day on 8 Dec and on 10 Dec. Saber approved each in its window, then on the Inputs page set 8 Dec to 10:00–14:00 and 10 Dec to 08:00–10:00. Both saves went through.
- 8 Dec (10:00–14:00): **PASS**.
  - The cell draws a top-half LL; tapping it lights Whole day, with AM and PM unlit and no "Pick…" sentence (R/d2-run4/R-d2-11-i2a-8-1000-1400-opened.png).
  - LL pressed with Whole day lit says "That time is already taken by LL — clear it first." (R-d2-12).
  - PM pressed, then LL: nothing placed. The cell stays as it was and the inputs count stays at 2 (R-d2-13, -14, -15).
- Control, 10 Dec (08:00–10:00): **PASS**.
  - AM is held and lit, Whole day greyed (R-d2-16).
  - LL pressed with AM lit says "The morning is LL. Pick PM to place the afternoon." (R-d2-17-i2c-the-sentence.png).
  - PM then LL placed the afternoon bid: the cell went from top to top + bottom, both approved (R-d2-19).

ITEM 3 — the medical's cut sentence (Ranger)
- LL 10:00–14:00 on 15 Dec, then ATT C 08:00–11:00: **PASS**. The note reads "Ranger's LL on 15 Dec is cut for the ATT C · Input added", with no "goes back to the balance" (R/d2-run4/R-d2-20-i3-LL1000-1400-the-note.png). The charge stays 0.5: Official 18.5 → 18 after the LL, and 18 after the ATT C; LVE 16 → 15.5 → 15.5.
  - The note ends with " · Input added". The fix's unit test expects the sentence to end at "ATT C"; on screen the save's own "Input added" follows it. It reads fine to an admin.
- Control, a whole-day LL on 17 Dec then the same ATT C: **PASS**. The note reads "Ranger's LL on 17 Dec is cut for the ATT C — that leave goes back to the balance · Input added" (R-d2-25…-the-note.png).

ITEM 4 — a refused PM bid, then LL 10:00–14:00 filed (Ranger, 21 Dec): **PASS**.
- Saber placed a PM LL with Auto-approve on, then refused it; the cell showed the refused bottom box.
- LL 10:00–14:00 was then filed on the Inputs page and was accepted.
- Tapping the cell opens the day's list: "10:00–14:00 · change it on the Inputs page", then "PM · refused" with Approve greyed (disabled), Refused lit, and Delete.
- Approve's title reads exactly "LL 10:00–14:00 holds 21 Dec, so the bid can’t be approved". Hovered, with the walk's own caption drawn under it: R/d2-run4/R-d2-37-i4-approve-hover-title.png.

ITEM 5 — the day panel's Away line by hours (15 Dec): **PASS**
- Ranger LL 08:00–11:00: "Ranger · IP · LL · 15 Dec · 0.5 · Approved"; Official 20 → 19.5; LVE −0.5; Available −0.5; cell top.
- Hex LL 14:00–16:00: "Hex · C · LL · 15 Dec · 0.5 · Approved"; Official 20 → 19.5; cell bottom.
- Cinder (B) OL 15–16 Dec, 08:00–11:00: "Cinder · B · OL · 15 – 16 Dec · 1 · Approved" on both days; Official 20 → 19; both cells top.
- One picture holds all three lines: R/d5-run1/R-d5-13-i5-all-three-15-daypanel.png.
- The day's list box for Cutter, 16 Dec (LL 08:00–09:00 plus an HO granted the same day): **PASS**. The LL line's box is the top half, "08:00–09:00 · change it on the Inputs page" (R-d5-16-i5-dl-opened.png).
- OLD build (4227), Ranger LL 08:00–11:00 on 15 Dec: the Away line reads "Ranger · IP · LL · 15 Dec · 1 · Approved" while Official fell only 0.5 and the cell is top. That is the old fault, pictured: R/old5-run1/R-old5-02-i5-LL0800-1100-day.png.

ITEM 6 — regression sweep (R/d5-run1, one -day.png per case): all **PASS**
| Case | Cell | Away | Available | Official |
|---|---|---|---|---|
| Cutter, AM preset LL, 17 Dec | top | 0.5 | −0.5 | 19.5 → 19 |
| Cutter, whole-day LL, 18 Dec | whole | 1 | −1 | 19 → 18 |
| Cutter, LL 09:00–13:00, 21 Dec | top | 0.5 | −0.5 | 18 → 17.5 |
| Hex, OML 09:00–13:00, 17 Dec | top | 0.5 | −0.5 | unchanged, 19.5 |

Page errors: none in any run (d1, p1, d2, d5, old5).

Words pictured, read as their reader would see them:
- "That time is already taken by LL — clear it first." Admin. Reads right.
- "The morning is LL. Pick PM to place the afternoon." Admin. Reads right, and tells him what to do.
- "Ranger's LL on 15 Dec is cut for the ATT C · Input added". Admin. Reads right: it no longer promises leave going back that doesn't.
- "Ranger's LL on 17 Dec is cut for the ATT C — that leave goes back to the balance · Input added". Admin. Reads right.
- "LL 10:00–14:00 holds 21 Dec, so the bid can’t be approved". Admin, shown only on hover. Reads right, and names what holds the day.
- "06:00–10:00 · change it on the Inputs page" (and the other list lines). Admin. Reads right.
- The Away lines ("… · 0.5 · Approved"). Admin. Right per leave, but on a day with two leaves the line shows one figure, 0.5, while the day costs 1: the MARKED item above.

Also seen: the HO detail in the day's list reads "GIVEN BY Not given" because the script left that box empty. That is not part of this check.