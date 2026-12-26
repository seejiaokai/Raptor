# G1 placements drawing: report (chat 321 helper, 8 Dec 26)

**Where things are:** copy `D:/raptor-work/321/draw`, local branch `claude/g1-draw-321`, commit **8fa74401c764468c589636fd69533f7cea361da4** (not pushed). The folder is `raptor-port/docs/mock/2026-12-08-g1-placements/`: README.md, draw.cjs, facts.json, measures.json and 30 pictures (15 full screens, each with a captioned `-crop`). Logs, the explore script and the fact pictures are in `D:/raptor-work/321/draw-logs/` (outside the copy, as D3374 asks).

**Build:** `npx vite build --outDir dist-g1draw` at 37a34bb05. I took and released the checks lock through `gatelock exec`. Chat 320 held the lock from about 03:02 to 05:43, so I waited about 2 h 40 min. I served on 4297, then stopped it by port, along with an exploring server on 4298. Exploring used another chat's existing build, for finding controls only; every picture and fact comes from my build. I deleted `dist-g1draw` after the commit. Nothing under `src` changed. The document check passes, and there were no console errors, page errors or 4xx responses in the final run.

**The card:** round two's clone, in look A. The buttons now read "Discard" and "Keep editing". Each card is drawn inside the wrapper of the menu or list that is open, one layer above it: 445 in the ☰ menu, 495 in the bar's menu, 505 in the bell's list. A control on the top bar gets 65, one on a page gets 35. For every card I checked that the point at the middle of Keep editing is Keep editing itself. Each crop has the change's plain name written above it.

## The pictures
| # | Files | What it shows |
|---|---|---|
| 1 | `01-menu-squadron-row-phone(-crop)` | "Add a person" half typed. The ☰ menu's squadron list is open and 149 is tapped. The card hangs from the 149 row inside the menu, and the menu stays open. **Phone only.** At 1536 there is no ☰ menu. |
| 2 | `02-menu-switch-line-phone(-crop)` | The card hangs from the ☰ menu's "Switch to the member view". **Phone only.** It covers Logout, just below. |
| 3 | `03-name-badge-desktop(-crop)` | The card hangs from the "Saber · Admin" badge, with the keys on Keep editing. **Desktop only.** The badge is hidden on the phone. |
| 4a | `04a-bell-line-{desktop,phone}(-crop)` | The bell's list is open on the line "149 · Hunter 142 · Tue 8 Dec · Given Plan of 149 · Kestrel". The card hangs from the line inside the list, and the list stays open. On the phone the card covers the list's foot (the Show row and "Mark all read"). |
| 4b | `04b-lit-bell-{desktop,phone}(-crop)` | The bell is lit by an access request waiting on 149. The card hangs from the bell. |
| 6 | `06-edit-on-142-{desktop,phone}(-crop)` | 149 is in view and "Add a person" is half typed on 149's Users. Ace's row (142's, under "From other squadrons") is open. The card hangs from "Edit on 142 →", second line "Add a person". |
| 8 | `08-other-section-card-{desktop,phone}(-crop)` | "Add a person" half typed on Users, then Squadrons shown, then 149 picked from the bar's menu. The card's second line is "Add a person". |
| 8A | `08A-keep-editing-nothing-moves-*` | As ruled: the menu closes and Squadrons stays shown. The form is kept, out of sight. |
| 8B | `08B-keep-editing-users-shown-*` | The alternative: Users is shown again, the form is brought just under everything pinned at the top, and the caret is in Initials (outlined). |

**Not drawn, because no press reaches them on this build (fact pictures in draw-logs):**
- **5, the OIL list's card bringing another squadron.** `F5-oil-list-after-149-desktop.png`
- **7, a page link while a squadron he only views is in view.** `F7-view-only-149-{desktop,phone}.png`

## Values staged and read back off the screen
- "Add a person": Callsign "Bandit", Initials "BK". The form was confirmed still typed before every card was drawn.
- Saber's bell had 149 **off** in its Show row at sign-in. I switched it on with its own button (that choice is saved on his account).
- 4a: Kestrel (`ad9`) opened Hunter's row under "From other squadrons" (None · View · Plan), pressed Plan, then Save. The note read "Saved". Saber's bell then lit, and its list held the one line above.
- 4b: the stranger "maverick" asked 149 for access as Maverick / MV / Pilot / CAT B. The screen read "Waiting for an admin … Request sent". Saber's bell lit, and a press goes straight to 149's Admin → Users (checked on this build). The list holds no line for the request.
- 6: the bar read 149. Ace's row read "Ace · Pilot · CAT A · No sign-in. Ask 142's admin to give him one first. · Cancel · Edit on 142 →". "Add a person" stayed typed beside it.
- 8: with Squadrons shown, "Add a person" was still on the page (Bandit, BK) but not on screen.
  - After Keep editing (A): Squadrons still shown, bar still 142.
  - B: Initials in view below the pinned strip (form top 182 under 172 on the desktop, 217 under 207 on the phone) and focused.
- 5 (fact): Saber filed a Duty, "Range duty", on Mon 21 Dec, then saved the holiday "Founders Day" on 21 Dec. The OIL list opened as "OIL — Mon 21 Dec … 1 to answer · Saber · Duty · Range duty", for 142 over 142. A pick of 149 then went through: the bar read 149, the list was gone, and nothing was said.
- 7 (fact): Saber, 149 picked, then switched to the member view. The bar read 149, the page was View-only Sched, and the badge read "Saber · View only". The top bar showed "View-only Sched" and "Help" only, and the phone's ☰ menu showed the same two.
- Measures: every card is 300 wide (111.7 tall on the desktop, 119.7 on the phone) and sits 9 to 9.8px from its control. Look A read back as surface rgb(20,24,29), edge rgb(57,66,77) 1px, second line rgb(138,150,163). Discard is 70 wide and Keep editing 98, both 36 tall on the desktop and 44 on the phone. Full table in the README.

## Facts the G1-2 brief and its Fable check get wrong or leave out
1. **"Edit on 142 →" is never asked about for the row it sits in.** The Fable check's F5, item 1, says "the row it is pressed in is the form at risk". That row is another squadron's man's short row, and it holds at most one choice (None · View · Plan, or none if he has no sign-in). So it counts at most one box and never asks by itself (`ui/UsersPanel.tsx rowBoxes`, the `short` branch). The card at the link comes only from another two-box form open on the same page, such as "Add a person", which stays typed beside the short row (picture 6).
2. **The page door is never reached by a page link.** F1 lists, and F5 item 4 says "every caller of setPage", including the ☰ menu's page links and the bar's. But on a squadron he only views, the bar and the ☰ menu show only View-only Sched and Help. Both are pages that squadron offers, so `setPage` sets them directly and never reaches `ownFirst`. Nothing counted can be typed there either.
   - In the demo, the only person who only views another squadron is Saber in the member view. Hunter and Kestrel each see one squadron.
   - The page door's tests open the Input window by hand (`windowWithWords` → `setInpEdit`). In the app that window covers the top bar (D1645).
   - So G1-2b's "page door" has no case a person can reach by pressing a page link.
3. **The OIL list's card never brings another squadron by a press** (item 5 of the brief's doors, and G1-2b). The list always opens for the squadron in view, and every door closes it (checked on this build). Only the test kit's raw entry reaches the case, and `msq-guard-drops.test.tsx` D7 itself calls it "a belt … reached by the raw entry".
4. **The ☰ menu is phone-only and the name badge desktop-only** at his two sizes. So the ☰ menu's squadron row and switch line are drawn on the phone only, and the badge on the desktop only.
5. **Saber's bell starts with 149 switched off.** Neither 149's lines nor its access request reach him until he switches 149 on. An access request makes no line in the list; the lit bell goes straight to it. Seen while exploring, on another chat's older build: a 149 member filing leave made no line on Saber's bell.
6. **A card inside a menu or list covers what is below the control:**
   - Logout, under the ☰ menu's switch;
   - the menu's first page names, under its squadron list;
   - the bell list's foot, on the phone.

   The check's F1 does not mention this.
7. **On the phone, each Admin section stands alone** behind a ‹ back button. "Add a person" stays typed when he goes ‹ then Squadrons, so question 3's case exists on both sizes. Result B on the phone needs ‹ then Users.

## Readings taken in the drawings (each his to answer)
- The card names only forms at risk: at "Edit on 142 →" the second line is "Add a person", not Ace's row.
- A card inside a menu or list follows AskCard's edge rule, so on the phone the ☰ cards and the bell-line card sit at the screen's left.
- 08B shows Users by its own section button, brings the form just under everything pinned, and puts the caret in Initials (the last box typed). This is not his ruling: 142 A rules scrolling only.
