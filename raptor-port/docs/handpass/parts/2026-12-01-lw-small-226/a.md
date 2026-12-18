WALKER A REPORT — chat 226, PR 875, part A (the period list and the plain-user round). The build was served on port 4226. The served bundle is assets/index-q6Qfxm3C.js, which matches the build, checked in A1. The clock was installed at Tue 1 Dec 2026 09:00 +08:00 and left running, in the Asia/Singapore time zone. Every world used real storage in a fresh context; none used ?fresh=1.

Desktop: Chromium started at 125% (devicePixelRatio 1.25), 1536×864, plus a wide run at 2560×1440 (125%, so 2048×1152 CSS — not exactly the 2560 the sheet asked for).
Phone: WebKit iPhone 13 profile at 402×874, ×3, touch, with Verdana forced from the first paint as the wide-letter stand-in.

**Page errors: none in any run.** No pageerror and no console error in any attempt.

Picture root: raptor-port/docs/img/handpass/2026-12-01-lw-small-226/a/

Final runs to cite:
- run2/ — A1–A3, A7 and A9 (its A6 crashed; its A8 plant failed).
- run3/ — A6 and A8.
- phone1/ — A4, A2 on the phone, A6 on the phone, A9 on the phone.
- oilphone/ — A6 on the phone, the OIL tab.
- member1/ — A5 on the desktop. Its phone half crashed.
- member4/ — A5 on the phone.
- mid3/ — A10, desktop and phone.
- pu4/ — the plain-user round on the desktop.
- pu6/ — the plain-user round on the phone.

Earlier attempts, not to be cited:
- run1 — script reads were wrong.
- member2, member3 — the phone Logout sits in the ☰ menu.
- mid2 — desktop only.
- pu1, pu2, pu3, pu5 — script errors: the LL button's id; pressing Approve six times; the phone row tap hit the LATE button.
- probe/ — looks only.

Each folder has a log.txt. Scripts are in raptor-port/scripts/handpass/: lws226-a-lib, -desk, -phone, -member, -midnight, -pu, -oilphone, and -probe..probe8.

## Scenarios

**A1 — PASS** (run2, Saber, desktop)
- The list reads "+ New period | JAN - DEC 26 | JAN - DEC 27", with "+ New period" first and once. Picture: A1-01-list-as-opened. A headless browser draws no native list, so the options read from the control are laid beside it, marked so.
- The face stays "JAN - DEC 26" throughout.
- Choosing "+ New period" opens the sheet at 488,337 with the grid unchanged behind it (A1-02).
- Closed by ✕, by Escape and by a press outside (it lands on the scrim). After each, nothing was created and the face is unchanged (A1-03 to A1-07).
- Choosing "+ New period" again straight after closing opens the sheet again.
- A press on a grid cell behind the open sheet: no bid window, no day list, no cell marked, Undo unchanged (A1-08).
- The sheet has only one closing button, its ✕, which a screen reader names "Cancel". There is no separate Cancel button, so "Cancel" was not walked as its own way.

**A2 — PASS on both sizes** (run2 A2-09 to A2-16; phone1 A2p-18 to A2p-28)
- Range 3 Jan – 31 Mar 28: the Name filled itself as "JAN - MAR 28".
- After one Create, the list reads "+ New period | 26 | 27 | JAN - MAR 28". The face shows the new name and the grid moved to it.
- Choosing 26, then 27, then the new one landed on each period's own days, with no sheet. JAN - DEC 26 landed with today (Tue 1 Dec) in view.
- Undo (labelled "Undo — a new Leave War period") removed the period and the face fell back to "JAN - DEC 26". Redo brought it back.

**A3 — PASS, with points to name to him** (run2; key log in run2/log.txt; A3-17, A3-18)
- Tab from the Grid tab lands on View.
- ↑ from 27 goes to 26, with no sheet.
- **↑ from JAN - DEC 26 (the first period) opens the sheet. So do Home and typing "+".** A keyboard user stepping up through periods opens the sheet every time he reaches the top. It opens once per arrival.
- End goes to the last period. The wheel on the focused list changes nothing.
- The face never read "+ New period". After Escape the focus returns to View.
- Not walkable here: Alt+↓ then ↑ then Escape/Enter. Headless Chromium drew no open list, so ↑ acted on the closed control and opened the sheet. Whether Escape from an open list changes nothing is not proven — that needs his PC.

**A4 — PASS** (phone1)
- Measured before and after: tab row 12,53 326×44; View line 0,102 402×39; View 56,105 133×32; My leave 199,105 191×32. Identical after a real period was chosen. No sideways scroll.
- "+ New period" is first in the control. This is the test browser's stand-in; the phone's own picker is not drawn.
- The sheet is on screen (12,307 378×553, met by a finger point) before anything in it is pressed.
- Name tapped: focused, box at 362–391 of 874, so above the lower 42% an iPhone's keys would cover. The test browser draws no keyboard.
- Closed by ✕, Escape, and a tap outside (at 200,267 above the sheet). The face is "JAN - DEC 26" after each.
- Pictures within about 100 ms of every tap: the *-just-after files.

**A5 — PASS** (member1 desktop, member4 phone)
- Ranger's list reads "JAN - DEC 26 | JAN - DEC 27": no line, no gap, no empty first line. He can choose 27.
- In one tab, no reload (0 navigations): Ranger out, Saber in, the line is back first; Saber out, Ranger in, the line is gone.
- After a reload the app asked for a sign-in again (both sizes). Signed back in as Ranger: none.
- Saber's name badge switched to the member view: Approvals tab gone, no line. Switched back: the line is first. Desktop only; on the phone the badge sits in the ☰ menu.
- An unknown sign-in ("walker226a") lands on Request access. After sending, the screen reads "Waiting for an admin … Request sent / An admin approves / You're on the schedule". No Leave War link, no period list (member1 and member4 "awaiting-access" pictures).

**A6 — PASS for Approvals, Balances and Days taken; the OIL tab contradicts its roll-call cell** (run3 A6-01 to A6-11; phone1 A6p; oilphone)
- From Approvals, Balances and Days taken (desktop and phone), the sheet was visible and on top. On closing, the tab was exactly as left: Approvals "11 pending", its filters "All" pressed; Balances scroll at 300; Days taken scroll at 200.
- **OIL: the OIL tracker fills the screen on both desktop and phone and covers View** (the press point meets "oil-tools", or "vword" on the phone). A person cannot reach the period list while OIL is up. Pictures: run3 A6-07-oil-up, oilphone A6p-oil-*-oil-up. The roll-call cell "Admin, OIL tab: YES / YES" is not what is drawn. This looks like the tracker's existing full-screen design, not this change — the host to judge.
- In one earlier run (run2, A6-08), choosing "+ New period" by script while OIL was up opened the sheet hidden under the tracker, and its ✕ could not be pressed. A person cannot do this.
- Approvals → choose JAN - DEC 27 → wait 3 s → OIL → Grid: the first frame shows 2027 fully drawn, with no striped gaps, desktop and phone (run3 A6-10-grid-first-frame; phone1 A6p-14). My script's cell-sampling read reported 0 drawn points both times. That read is wrong; the pictures decide.

**A7**
- (a) PASS. ⚙ → Days… → Holidays on 2028 reads "No leave period covers 1 Apr – 31 Dec 28 yet." Its "Add a period for 1 Apr – 31 Dec…" opens the same sheet, raised, with "1 Apr 28 – 31 Dec 28" picked and the name "APR - DEC 28" (run2 A7-05, A7-06). After Create, "+ New period" is still first, with 5 lines.
  - The year 2028 was covered in part by a JAN - MAR 28 period made through the store's create door (lwCreateWar), not the sheet.
  - The schedule's worked-weekend "Create the period" door was not walked. By search it creates the whole year directly, without this sheet.
- (b) PASS for Approvals: "+2 pending in JAN - DEC 27 ›" moved the face to JAN - DEC 27, with "+ New period" still first. **A bell line that switches period: NOT WALKED** (not tried).
- (c) PASS: the Days taken heading reads "DAYS TAKEN IN JAN - DEC 26", then "… JAN - DEC 27", after choosing each from the list.

**A8**
- (a) PASS, planted. I removed the stored 2027 period and its records, then reloaded; the app has no control that deletes a period. The list reads "+ New period | JAN - DEC 26", and "+ New period" opens the sheet (run3 A8ab-*).
- (b) **NOT WALKED.** The store refuses an empty list of periods (lwLoadWars([]) returns false) and the demo seeds periods; a store with none is a build-time setting. By search, the page then reads "No leave period yet" with a "Create the first period" button that opens the same sheet. Not seen on screen, so there is no comparison with the old build.
- (c) PASS. With 12 periods, one named "2037 LEAVE PERIOD FOR THE WHOLE SQUADRON AND DETACHMENT 2037", at 1536 and in the wide run: "+ New period" first, 13 lines. The closed face is held to 320 px and ends before My leave (801 vs 1192/2216). The top stays 65 tall (A8c-*). How the native open list scrolls among many periods cannot be shown here.

**A9 — order and words PASS; one departure to name to him** (run2 A9-01, A9-02; phone1 A9p)
- Options: "+ New period | JAN - DEC 26 | JAN - DEC 27", matching p1-periods-desktop.png and -phone.png.
- The closed face is unchanged: "VIEW", then a green pill "JAN - DEC 26 ⌄", 12px weight 600, 30 tall.
- Departure: the drawing shows a rule under "+ New period" and a tick on the period in view. The browser's own list draws no rule. The tick appears only where the device's own picker draws one — likely on iOS, not seen here.
- No part-list file was written (§10). The check was by eye and by the options read.

**A10**
- Face, sheet and list after midnight — PASS, desktop and phone (mid3).
  - A set-hours LL 09:00–13:00 for Ranger on Tue 1 Dec, filed through the Inputs page. Days taken LL went 5 → 5.5.
  - The clock was set to Wed 2 Dec 00:00:20 with no reload. Waited 65 s, then a further 10 minutes on the page's clock with its timers run.
  - The face stays "JAN - DEC 26"; nothing chose "+ New period"; choosing 27 then 26 is normal.
  - The 1 Dec leave still counts 0.5 (Days taken 5.5).
  - Ranger's My leave after the turn reads "LVE 12 · OIL 0 · 5 pending", the same figures. Only "next 1 Dec" dropped, which is right. My script's check called this a FAIL; it is a PASS.
- **The ringed date heading: FAIL.** It stays on Tue 1 Dec 65 s and 10 minutes after midnight, desktop and phone (mid3 A10-*-after-midnight-grid, -after-midnight-10min). A reload on Wed 2 Dec rings Wed 02 (-after-reload-wed2). So the ring does not follow the day turn with the page open.
  - The ring is the date heading the grid lands on. It is likely not caused by this change. The host to reproduce.

**PU — PASS except the press outside the input window** (pu4 desktop as Saber, pu6 phone as Ranger, plus Saber where an admin's step)

Steps, each a PASS:
- Period changed twice.
- JAN - MAR 28 created via "+ New period".
- "Open for bidding" with January: the bar reads "Open for bidding 3 Jan – 31 Jan" ("Open 3 Jan – 31 Jan" on the phone).
- Ranger's Whole-day LL on Wed 5 Jan 28 and AM LL on Thu 6 Jan 28 both placed. My leave read "LVE 11 · 6.5 pending" on the desktop run.
- Saber approved both: each button turns "Approved", the count reads "0 pending".
  - Note: a second press on "Approved" takes the approval back. An earlier script pressed it six times and left both pending (pu3).
- The set-hours LL 09:00–13:00 on Thu 3 Dec 26 filed on the Inputs page. The list reads "3 Dec 09:00–13:00 … LL" on the desktop and "09:00–13:00 Ranger LL" on the phone.
- Its window reopens with Custom lit, 09:00 am – 01:00 pm, and no "AM" label.
- Closed by ✕ (its "Close Ranger · 3 Dec"), Cancel and Escape: PASS on both sizes.

**The press outside: FAIL against the sheet.** On the desktop, a press on the empty page (30,432) leaves the window open (pu4 PU-desktop-36). On the phone the window fills the screen, leaving a 12px margin; a tap there also leaves it open (pu6). This is probably the movable non-blocking window as built — the host to check against its rule.

Figures, every place agreeing on 0.5 (desktop / phone the same):

| Place | Before | Filed | After the delete |
|---|---|---|---|
| Grid cell, Thu 3 Dec | empty | top-half "LL" box (top 2, 9 of 23 high; phone 7 of 18) | empty |
| Figures beside Ranger on the grid | 11 / 7.5 | 10.5 / 8 | 11 / 7.5 |
| Manning IP / SXO | 16 / 12 | 15.5 / 11.5 | 16 / 12 |
| Day panel Available P | 28 | 27.5 | 28 |
| Balances Official / carried fwd / War bal | 13.5 / 2 / 11 | 13 / 1.5 / 10.5 | 13.5 / 2 / 11 |
| Person window | War bal 11 | War bal 10.5; line "LL Thu 3 Dec, AM 0.5 Approved" | War bal 11 |
| My leave (Ranger) | LVE 11 | LVE 10.5 · next 3 Dec | LVE 11 |
| Days taken LL | 5 | 5 (3 Dec is after today, rightly not counted) | 5 |

- After the delete, every figure was exactly back where it started, with nothing left on Manning.
- Undo brought back exactly 0.5; Redo removed it again (all compared fields equal).
- The day panel's Away line reads "LL · 3 Dec · 0.5 Approved". There is no "AM" or "(AM)" word, while the person window says "Thu 3 Dec, AM" (pu4 PU-desktop-39, -40). This is a lead for part B's B1 Away-line row, which expects "LL (AM)".

## Roll-call "Seen" (Thing 1)

| Place | Seen |
|---|---|
| Admin, desktop, Grid | YES/YES — A1, A2 (run2 A1-01, A1-02, A2-10) |
| Admin, desktop, Approvals | YES/YES, filters kept — A6 (run3 A6-01, A6-02) |
| Balances, both views | YES/YES, scroll kept — A6 (run3 A6-03 to A6-06) |
| OIL tab | CONTRADICTED: the list is covered by the full-screen OIL tracker, desktop and phone (run3 A6-07; oilphone) |
| Admin, phone | YES/YES, top unchanged — A4 (phone1) |
| Keyboard | reachable first; opens at most once per arrival; face never "+ New period"; ↑ from the first period, Home and "+" all open the sheet (name to him); Alt+↓ not walkable headless — A3 |
| Member, desktop and phone | NO line, no gap — A5 (member1, member4) |
| Awaiting access | no Leave War, waiting screen — A5 |
| The other door (Holidays "Add a period for…") | same sheet, dates picked; list correct after — A7a (run2 A7-06, A7-07) |
| Switch made elsewhere | Approvals "+2 pending in JAN - DEC 27 ›" follows (run2 A7-02); bell line NOT WALKED |
| One / none / many | one PASS (planted); none NOT WALKED; many PASS — A8 |
| Drawing | order and words match; rule-under and tick departure — A9 |

Thing 2 rows seen in passing (PU, the A10 leave):
- War grid cell, desktop and phone: top-half box.
- Day panel: Available down 0.5; Away line without "(AM)" — lead.
- Manning rows: down 0.5.
- Figures beside his name on the grid: down 0.5.
- Person window: tiles down 0.5; leave line "Thu 3 Dec, AM, 0.5 Approved".
- My leave: down 0.5.
- Balances view: down 0.5.
- Days taken: +0.5 for the 1 Dec leave dated today (A10).
- Inputs page: "Custom", 09:00–13:00, no AM label.

## Words pictured

- **The sheet:** "NEW LEAVE WAR"; "Pick a start date"; "Starts in draft. Any span, down to a single month."; Name placeholder "JUL - SEP 26" in grey. Its title says "leave war" while the list line says "+ New period" — two names for one thing, for him to judge.
- **Holidays:** "No leave period covers 1 Apr – 31 Dec 28 yet." and "Add a period for 1 Apr – 31 Dec…" — reads right for an admin.
- **Other lines:** "DAYS TAKEN IN JAN - DEC 26"; "+2 pending in JAN - DEC 27 ›"; "Open for bidding 3 Jan – 31 Jan"; "Undo — a new Leave War period" (the button's tooltip).
- **Awaiting screen:** "Waiting for an admin … Request sent / An admin approves / You're on the schedule".
- **The 1 Dec / 3 Dec leave:** "LL Thu 3 Dec, AM 0.5 Approved" in the person window; "LL · 3 Dec · 0.5 Approved" in the day panel.
- **The Inputs list:** a "LATE" tag and "after the cut-off, Mon 16 Nov" on the phone.

## Surprises and leads (to check, not findings)

1. **The ring does not move at midnight** without a reload (A10 above).
2. **The OIL tracker covers View** on both sizes (A6 above).
3. **The keyboard path:** ↑, Home or "+" on the first period opens the sheet, for him to judge (A3).
4. **A reload asks for a sign-in again**, desktop and phone.
5. **Wide letters on the phone (Verdana stand-in, wider than an iPhone):**
   - The OIL tab reads "OI".
   - Names are cut ("Reape", "Range").
   - My leave reads "0 …".
   - In the person window, PL's "Pending −0.5" shows as "−0" (pu6 PU-phone-73).
   - This is a cut ".5". It is probably older than this change. Worth his iPhone look.
6. **Tiny digits in Balances:** the desktop Official bal boxes draw their figures much smaller than the column beside them (e.g. "22", "13"; pu4 PU-desktop-40). Probably older.
7. **2028 bids lower the 2026 balance:** after Ranger's two approved 2028 bids (1.5 days), his War bal read 12.5 → 11 while JAN - DEC 26 was in view. The leave line reads "2026 and ahead". Not this change; noted only.
8. **The month strip lights "NOV"** while today, Tue 1 Dec, is ringed in view on the desktop grid.

Every browser and script I started is closed. One orphaned run (lws226-a-pu.mjs desktop) was stopped after a crash, and no child processes were left.