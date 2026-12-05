**24 ranked scenarios are ready. These are proposed checks, not passed tests or confirmed faults.**

I read the exported copy described by the brief as “Chat 277: his D3279 built”, inspected the supplied drawing pictures, and reviewed the named code, tests, rulings and earlier walk. The export contains only its copy commit, so I could not reconstruct the original change’s diff. I did not read the other designer’s report or change any file.

The check remains **FULL** because the marks describe the published record and appear through several doors. This report supplies the scenario-design part only.

**Common setup and evidence**

- **P:** iPhone-size WebKit, **402×874**. **D:** desktop Chromium, **1536×864**. “Both” means these two.
- Sign in as admin **`ad` / `a`**; member **`us` / `us`**. Change roles in the same tab.
- Create every list through Traffic’s typing boxes, delete buttons and **Add row**. Publish through the four sign-offs and **Publish / Publish ALn**. Use fresh days or browser worlds for independent cases.
- Photograph each decisive state. On P, capture within about 100ms after lifting the finger, then again after settling.
- Measure the painted dots and their positions. An existing element or a passing stylesheet-text test does not prove a visible hollow ring.
- If a setup has no reachable control, report **NOT WALKED**, with the doors tried. Never manufacture the state by editing stored data.

**Coverage of places and actions**

| Place | Required sign | Working gesture |
|---|---|---|
| Edit Schedule, published working copy | Issued dots plus waiting rings | Admin can type, remove, add and undo |
| Working board, phone layout | Same marks | Same editing controls; board stays beneath Traffic |
| Working board, desktop layout | Same marks | Same editing controls |
| View-only, issued face | That issued version’s filled dots | Read-only for admin and member |
| View-only, working draft | Issued dots and waiting rings | Read-only |
| Edit Schedule, older amendment | That version’s dots and line marks | Read-only |
| Member’s older-version view | Same version-specific result, where its door exists | Read-only; earlier walk found no door |
| Original | No amendment dots | Read-only |
| Saved plan on View-only, before publication | That plan’s words, no dots | Read-only |
| Never-published working day | No amendment dots | Editing only on authorised editing surfaces |
| Board looking back | Marked Traffic word; no Traffic window | No Traffic-button action |
| Pending changes, history and Traffic button | Agree with the actual traffic change | Existing reading/navigation controls |

The writers considered are typing, clearing a box, removing a line, adding a line, Undo/Redo, publishing/withdrawing, loading an earlier version, switching plans and removing/restoring a whole wave. The readers include each Traffic face, its button, pending changes, history and a reopened saved world. The overlapping parts considered are neighbouring boxes, focus rings, delete buttons, window edges, empty-list words, top bars, the board beneath the window and the phone keyboard.

**Ranked scenarios — rank 1 is most likely to find a fault**

**D1 — Rank 1: A waiting removal must look hollow**

- **Surface/device:** View-only working draft, compared with Edit Schedule; both.
- **Setup:** Publish `ALPHA`, `BRAVO`, `CHARLIE`. Remove `BRAVO`, without publishing.
- **Action:** Open Traffic on both faces. Then publish AL1 and reopen.
- **EXPECTED — D3279:** One hollow ring between ALPHA and CHARLIE before publication; one filled dot afterwards, in the same amendment colour. View-only stays read-only.
- **Disproves correctness:** The waiting centre is coloured, the ring disappears, waiting and issued look identical, or the two faces disagree.
- **Lessons:** 1, 8, 12, 22, 25, 30.

This leads because the existing checks inspect separate style rules; they do not establish which background actually wins when the browser paints the ring.

**D2 — Rank 2: Loading an earlier version must challenge the old “fill the place” rule**

- **Surface/device:** Edit Schedule’s look-back and **Load onto working copy**; both.
- **Setup:** Publish `ALPHA`, `BRAVO`, `CHARLIE`. Remove BRAVO and publish AL1.
- **Action:** Load Original onto the working copy and reopen Traffic. Compare with a separate case restoring BRAVO through Add row after AL1.
- **EXPECTED — D3279, “nothing fills a dot’s place”:** The issued AL1 removal dot remains. Restored words do not silently erase it; Add row appends its line.
- **Disproves correctness:** Loading Original consumes the dot while Add row preserves it.
- **Reading boundary:** If loading is intended to be an exception, that needs an owner decision. The superseded fill rule cannot establish the exception.
- **Lessons:** 1, 23, 25, 32.

**D3 — Rank 3: A look back uses its own gaps after waves move**

- **Surface/device:** Edit Schedule look-back; member View-only look-back where reachable; both.
- **Setup:** Publish `ALPHA`, `BRAVO`, `CHARLIE`, `DELTA`. Remove BRAVO in AL1 and CHARLIE in AL2. Add another wave before this wave in the working copy.
- **Action:** Open Traffic in AL1, AL2 and Original, through the available selector and AL buttons.
- **EXPECTED — D3279, D2970, D3141:** AL1 has one filled dot between ALPHA and CHARLIE. AL2 has two between ALPHA and DELTA, in original line order and their own colours. Original has four lines and no dots. All look-backs are read-only.
- **Disproves correctness:** Another wave’s traffic, later-version dots, hollow issued dots or different results through different doors.
- **Limit:** The earlier walk found no member look-back door. Try both ruled routes; if absent, record NOT WALKED.
- **Lessons:** 1, 10, 12, 23, 25, 28, 30.

**D4 — Rank 4: Board deletion still targets the correct surviving line**

- **Surface/device:** Board phone and desktop layouts on P; desktop board on D.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE, DELTA. Remove BRAVO and publish AL1.
- **Action:** Remove CHARLIE, then type `DELTA CHECKED`. In separate repetitions close Traffic by its close button, Done, outside tap and Escape.
- **EXPECTED — D3279, D1647:** ALPHA and DELTA CHECKED remain. BRAVO’s filled dot precedes CHARLIE’s waiting ring in their shared gap. Closing Traffic returns to the same board position.
- **Disproves correctness:** A shifted delete button removes another line, typing changes the wrong line, or closing Traffic also closes the board.
- **Lessons:** 3, 12, 19, 23, 25, 28, 30.

**D5 — Rank 5: Repeated taps after the list closes up**

- **Surface/device:** Both editing surfaces; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE, DELTA, ECHO.
- **Action:** Remove BRAVO with one deliberate tap. Repeat separately with two quick taps at the same screen position. Also remove the last line. Measure neighbouring delete buttons, Add row, Done and the window before and after.
- **EXPECTED — D3279 and card G:** One completed press removes one line. The list and window shrink as approved.
- **Disproves correctness:** One press removes two lines, retains a blank row or activates another control.
- **RECORD:** Which target a second physical tap reaches. Movement caused by the approved closing-up is not itself a fault.
- **Lessons:** 3, 20, 21, 26, 27, 28, 30.

**D6 — Rank 6: First, middle and last dots match the drawing**

- **Surface/device:** Typing list and View-only working/issued lists; both.
- **Setup:** Three published lists, each ALPHA, BRAVO, CHARLIE.
- **Action:** Remove the first line in one, middle in another and last in the third. Inspect waiting and issued.
- **EXPECTED — D3279’s look-only choices:** Dots are 6px across. Typing dots start 22px from the row’s left, occupy the 6px gap and retain no row. Read-list dots start 15px from the row’s left, with one 10px row per gap. Top and foot dots remain visible. No old bullet, short underline, box or delete button remains.
- **Disproves correctness:** Clipping, doubled marks, extra blank space, wrong alignment or overlap with neighbouring content.
- **Lessons:** 5, 8, 9, 22, 23b, 25.

**D7 — Rank 7: Runs keep line order and restart at each gap**

- **Surface/device:** Both editing surfaces and both View-only faces; both.
- **Setup:** Publish ten separate lines `A` through `J`. Remove C and H in AL1; B, D and I in AL2; leave E’s removal waiting for AL3.
- **Action:** Inspect after each removal/publication and after reopening.
- **EXPECTED — D3279:** Between A and F: B, C, D, E dots, coloured AL2, AL1, AL2, waiting AL3. Between G and J: AL1 then AL2. Centres are 10px apart. Each gap starts at the words’ start; each read-list run shares one 10px row.
- **Disproves correctness:** Stacking, overlap, amendment-order sorting, offsets carried into the next gap or one read row per dot.
- **Lessons:** 1, 8, 9, 22, 25.

**D8 — Rank 8: Undo/Redo rebuilds runs while Traffic stays open**

- **Surface/device:** Both editing surfaces; both.
- **Setup:** Publish A, B, C, D, E. Remove C and publish AL1. Remove B, then D, without publishing.
- **Action:** Undo twice, then Redo twice, with Traffic open. Compare every result with closing and reopening.
- **EXPECTED — D3279; open and reopened views must agree:** The issued C dot persists. Undo restores D, then B; Redo reconstructs the three-dot run. Restored boxes and remaining dots occupy their correct places immediately.
- **Disproves correctness:** Stale dots, missing boxes, wrong colours or offsets, or a result repaired only by reopening.
- **Lessons:** 1, 3, 4, 17, 22, 27, 30.

**D9 — Rank 9: Typing beside a dot preserves the caret and neighbour**

- **Surface/device:** Both editing surfaces; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE, DELTA. Remove BRAVO and publish AL1.
- **Action:** Type `ALPHA CHECKED`, move into CHARLIE, and type `CHARLIE CHECKED` gradually. Pause, reposition the caret, finish, then press Done without first tapping away. Reopen.
- **EXPECTED — D3279; agreement before and after reopening:** The issued dot stays between the same surviving neighbours. Words, caret and focus survive typing; committed edits gain their waiting marks.
- **Disproves correctness:** The dot moves or disappears, letters are lost, another line changes, focus jumps or closing loses the edit.
- **Lessons:** 3, 5, 14, 21, 22, 30.

**D10 — Rank 10: Emptying a box differs from removing its line**

- **Surface/device:** Both editing surfaces and View-only; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE, DELTA.
- **Action:** Erase BRAVO’s words but keep its box. Delete CHARLIE’s line. Inspect waiting, issued, then older after an amendment changing only the day note.
- **EXPECTED — D3018 versus D3279:** BRAVO remains an empty line with the existing emptied-box mark. CHARLIE takes no typing row and has a gap dot: hollow waiting, filled once issued and when older.
- **Disproves correctness:** The empty box disappears, both become gap dots, or CHARLIE retains the old short underline.
- **Lessons:** 1, 8, 9, 22, 25.

**D11 — Rank 11: All removed, then a new line added**

- **Surface/device:** Both editing surfaces; View-only working and issued; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE; remove all three individually.
- **Action:** Inspect waiting and after AL1. Then add DELTA without publishing.
- **EXPECTED — D3279:** Three ordered dots share a gap. DELTA goes after them and consumes none. Dots have no typing box or delete control.
- **RECORD — open question D, “the reading’s case — shown to him”:** Compare this with an originally empty list. Record exactly where each “No traffic booked…” sentence appears; its continued presence remains an owner choice.
- **Disproves the ruled part:** Lost dots, overlapping words, an added line replacing an issued dot or inaccessible Add row.
- **Lessons:** 1, 3, 5, 8, 9, 22, 25, 32, 33.

**D12 — Rank 12: Remove/add within one amendment versus across two**

- **Surface/device:** Edit Schedule and View-only working draft; both.
- **Setup:** Two published lists, each ALPHA, BRAVO, CHARLIE.
- **Action:** On one, delete CHARLIE and add DELTA before issue. On the other, delete CHARLIE, publish AL1, then add DELTA. Repeat with a middle deletion.
- **EXPECTED — RECORD exactly what it shows; open question B, “the reading’s case — shown to him”:** Compare “one changed line” within one amendment against “a dot plus an added line” across amendments, before and after issue.
- **Disproves the ruled part:** Add row places text anywhere but the foot, or consumes an issued removal dot. Same-amendment attribution remains open.
- **Lessons:** 1, 23, 25, 32.

**D13 — Rank 13: Equal lines expose the unresolved attribution**

- **Surface/device:** Edit Schedule and View-only; both.
- **Setup:** Separate published lists: ALPHA, TANKER, TANKER, DELTA.
- **Action:** Delete the first TANKER in one and the second in another. Separately edit each TANKER to `TANKER CHECKED`. Also change OTHER to TANKER in ALPHA, OTHER, TANKER, DELTA.
- **EXPECTED — RECORD exactly what it shows; D3279’s open reading, “the reading’s case — shown to him”:** Record the pressed box, surviving words, marked line and dot position. Show the proposed dot after the surviving equal line beside attribution to the actual removed position.
- **Disproves correctness:** Lost/reordered words, inconsistency after reopening, or unresolved attribution presented as approved.
- **Lessons:** 1, 22, 23, 25, 32.

**D14 — Rank 14: Two histories producing the same swapped words**

- **Surface/device:** Edit Schedule and View-only; both.
- **Setup:** Two published lists, ALPHA, BRAVO.
- **Action:** In one, type the boxes to BRAVO, ALPHA. In the other, delete ALPHA and append ALPHA. Inspect waiting and issued.
- **EXPECTED — RECORD exactly what it shows; D3279’s open reading, “the reading’s case — shown to him”:** The proposed comparison keeps ALPHA, marks BRAVO above it and leaves a dot below ALPHA. Show this beside the actual editing history; attribution to edited boxes is the alternative.
- **Disproves correctness:** Final words differ from BRAVO, ALPHA, or the attribution is passed as settled.
- **Lessons:** 1, 23, 25, 32.

**D15 — Rank 15: Publication changes fill, not the removal’s identity**

- **Surface/device:** Edit Schedule, board and View-only; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE. Remove BRAVO in AL1; publish AL2 changing only the day note.
- **Action:** Inspect each stage. Unpublish AL2, then AL1, and publish the removal again. Separately Undo/Redo publication, reopening Traffic where required.
- **EXPECTED — D3279, D2971:** Waiting removal is hollow; issued and older removal is filled. Its colour remains the removing amendment’s. Issued Traffic never displays a waiting removal.
- **Disproves correctness:** An older dot becomes hollow, takes the unrelated amendment’s colour, vanishes or appears in the issued list before issue.
- **Lessons:** 1, 3, 4, 12, 22, 25.

**D16 — Rank 16: Returning to Original words beside an issued dot**

- **Surface/device:** Edit Schedule and View-only; both.
- **Setup:** Publish ALPHA, BRAVO, CHARLIE. AL1 changes ALPHA to `ALPHA REVISED` and removes BRAVO.
- **Action:** Type ALPHA again. Compare with a separate repetition typing a temporary change and returning to the currently issued ALPHA REVISED.
- **EXPECTED — RECORD exactly what it shows; open question F, “the reading’s case — shown to him”:** Record whether Original words are attributed to AL2. The control returning to currently issued words leaves no pending edit under D98. BRAVO’s issued dot remains in both.
- **Disproves the ruled part:** The issued dot disappears or a net-zero edit creates a pending removal.
- **Lessons:** 1, 23, 25, 32.

**D17 — Rank 17: Long lists shrink without stale space or detached dots**

- **Surface/device:** Typing/read lists; P and real desktop Chromium at 125%.
- **Setup:** Through desktop controls at 100%, prepare published lists of 18 and 24 distinct lines, `LINE 01` onward. Include `1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H` beside a gap.
- **Action:** At target sizes, delete reachable lines, inspect top/middle/foot, scroll slowly and flick/wheel to both ends, then Undo. At 125%, test neighbouring real window heights.
- **EXPECTED — D3279 and card G:** Removed typing rows take no height; each read-list run takes 10px. Dots stay beneath the correct wrapped line and clear of window bars.
- **Disproves correctness:** Retained removal space, detached/clipped dots, new sideways overflow or reduced control reach caused by the new dots.
- **Record separately:** The already-filed long-list and wheel faults.
- **Lessons:** 2, 3, 5, 6, 9, 15, 20, 21, 22, 24, 27, 28, 31.

**D18 — Rank 18: Focus and the keyboard do not hide dots**

- **Surface/device:** Edit Schedule and both board layouts; both, plus real iPhone.
- **Setup:** D7’s four-dot gap, with boxes above and below.
- **Action:** Tap both boxes; Tab/Shift+Tab between them; open/dismiss the keyboard; press the adjacent delete button. Inspect immediate and settled frames.
- **EXPECTED — D3279 placement and standing focus rules:** Dots remain distinct from the cyan focus ring. The edited box remains visible. Dots add no keyboard stop or action.
- **Disproves correctness:** Covered dots, overlapping letters/controls, lost caret or dots detaching during keyboard movement.
- **Limit:** Emulation cannot pass the real iPhone keyboard motion.
- **Lessons:** 5, 6, 14, 21, 22, 23b, 24, 28, 30.

**D19 — Rank 19: Hover information remains reachable—or its loss is recorded**

- **Surface/device:** Typing/read lists on D; phone tap comparison on P.
- **Setup:** Adjacent dots from different amendments, one issued and one waiting.
- **Action:** Hover each visible centre, its surrounding gap and a marked surviving line. Tap each dot on P.
- **EXPECTED — RECORD exactly what it shows:** Can the old amendment explanation actually be reached? D3279 supplies no new editing action for the dot.
- **Disproves the ruled part:** Tapping changes traffic or triggers a neighbouring delete.
- **Reading boundary:** Missing hover information is a loss to show the owner, not an invented tooltip requirement.
- **Lessons:** 3, 21, 22, 32, 33.

**D20 — Rank 20: Returning to a page does not reuse stale dots**

- **Surface/device:** Edit Schedule, board and View-only; both, WebKit first.
- **Setup:** One day has issued and waiting removals; another has none.
- **Action:** Open Traffic, leave through the top bar, wait over two seconds and return. Repeat through the phone menu, board Done, another day/week, issued/working selection and look-back/back-to-live routes. Change the day while View-only is hidden.
- **EXPECTED — D1645, D3141, D3279:** Navigation closes the old window. Reopening immediately shows the selected day, wave and version.
- **Disproves correctness:** Wrong-face dots, stale first frames, a window over the wrong page or marks appearing only after scrolling.
- **Lessons:** 1, 4, 10, 12, 17, 22, 28, 30.

**D21 — Rank 21: Drafts, plans and Original remain unmarked**

- **Surface/device:** Edit Schedule, working board and View-only; both.
- **Setup:** A never-published ALPHA, BRAVO, CHARLIE day with a saved alternative plan; retain D3’s published day too.
- **Action:** Delete BRAVO on the draft, preview the saved alternative on View-only, return live; then inspect Original and AL1 on the published day.
- **EXPECTED — D3279 point 4, D3172:** Draft, saved plan and Original show their own words without dots. Returning to AL1 restores its dot. View-only is read-only for both roles.
- **Disproves correctness:** Dot leakage, live traffic substituted for the saved plan or an issued dot lost on return.
- **Limit:** Do not manufacture Edit Schedule’s absent saved-plan preview door.
- **Lessons:** 1, 10, 12, 23, 25, 30.

**D22 — Rank 22: Everyday editing survives closing, reload and member reading**

- **Surface/device:** Edit Schedule → View-only; both.
- **Setup:** Fresh browser with normal saving enabled; publish ALPHA, BRAVO, CHARLIE.
- **Action:** Delete BRAVO; type `CHARLIE <090 / A & B / 1300H - 1715H`; close directly. Read Traffic’s mark and pending changes, reload, reopen, sign and publish. Sign out/in as member in the same tab.
- **EXPECTED — D3279, D3141; Traffic and changes must agree:** Literal text survives; one removal dot remains. Before issue, View-only still contains BRAVO. Afterwards it shows the issued result. Reading creates no change.
- **Disproves correctness:** Lost/interpreted text, missing/duplicate dots after reload, unpublished traffic reaching the member or a change caused by reading.
- **Lessons:** 1, 3, 12, 21, 22, 25, 30, 33.

**D23 — Rank 23: Whole-wave removal cannot transfer dots to another wave**

- **Surface/device:** Board and Edit Schedule, checked on View-only; both.
- **Setup:** Publish two waves with different traffic. Give the first an issued removal dot.
- **Action:** Remove that whole wave; Undo/Redo. Separately publish its removal and restore it by loading the earlier version.
- **EXPECTED — D3141; the plan’s already-walked wave-restoration behaviour:** Traffic follows its wave or closes when the wave disappears. Dots never transfer to the wave taking its position. Undo restores the proper list. A wave absent from an issued version returns with new lines, without phantom removals for all its former lines.
- **Disproves correctness:** Wrong-wave dots/title, wrong gaps after Undo or phantom line-removal dots after restoration.
- **Lessons:** 1, 4, 12, 17, 23, 25, 30.

**D24 — Rank 24: Every amendment colour works at dot size**

- **Surface/device:** Typing/read lists; both, D also at 125%.
- **Setup:** Publish START, R1 through R8, END. Remove one R-line per amendment through AL7; leave R8 waiting for AL8.
- **Action:** Compare dots with the day’s colour key. Publish AL8, then look back at AL3. Inspect normal size, enlarged and beside a focused box.
- **EXPECTED — D3279 and the day’s colour key:** Issued dots are filled, waiting hollow; each carries its removing amendment’s colour. Eight distinct 6px dots have 10px centres. AL3 contains only its three removals.
- **Disproves correctness:** Wrong colours, invisible rings, filled/hollow states painted alike, clipping or overlap.
- **RECORD:** Amendment-number detail lost where later amendments share a colour; do not invent new colours or labels.
- **Lessons:** 1, 5, 8, 9, 22, 23b, 25, 32.

**Open readings**

| Reading | Disposition |
|---|---|
| Removed dots can still be filled by later lines | **Contradicted** by D3279’s new wording; D2 challenges the surviving old behaviour |
| Remove/add in one amendment versus two | **Owner’s to decide** — D12 |
| Swaps, duplicate removal and duplicate editing | **Owner’s to decide** — D13–D14 |
| Empty-list words below all-removal dots | **Owner’s to decide** — D11 |
| Returning to Original words remains changed | **Owner’s to decide** — D16 |
| Approved list/window movement on deletion | **Supported** by D3279/card G; measure its consequences, do not reject it merely for moving |
| A dot must retain a hover explanation | **Not established** by the named ruling; RECORD in D19 |

**Lesson coverage and explicit non-applicability**

| Lesson | Coverage or reason |
|---|---|
| 1 — states and readings | D1, D3, D7–D8, D10–D16, D20–D24 |
| 2 — ordinary and slow gestures | D17; traffic-line dragging remains a separate future job |
| 3 — visible feedback | D4–D5, D8–D9, D11, D15, D17, D19, D22 |
| 4 — active page behind window | D8, D15, D20, D23 cover the exposed top-bar actions |
| 5 — overlapping content | D6, D9, D11, D17–D18, D24 |
| 6 — real phone behaviour | D17–D18; keyboard, bounce and toolbar motion remain real-device checks |
| 7 — modelling native motion | No motion-steering mechanism changes here; no simulated keyboard result may claim real-device proof |
| 8 — approved drawing | D1, D6–D7, D10–D11, D24 use card G |
| 9 — measured list geometry | D6–D7, D10–D11, D17, D24 |
| 10 — hidden page returns | D3, D20–D21 |
| 11 — viewport-derived readings | Cannot apply: amendment identity is not selected by how much fits on screen |
| 12 — every opener | D1, D3–D4, D15, D20–D23 |
| 13 — mid-list pinch | No Traffic pinch or zoom mechanism; do not invent one |
| 14 — typing boxes | D9, D18 cover the repeated Traffic boxes found in the code |
| 15 — pinned coverage | D17 checks dots/list content against the window and top bars |
| 16 — refusal followed by re-entry | No new value-validation or refusal path in this change |
| 17 — controls changing the layout | D8, D20, D23 |
| 18 — print/download result | No new print/download route or dot renderer there |
| 19 — window over window | D4 closes Traffic over the board by each route |
| 20 — gesture timing | D5, D17 |
| 21 — browser touch limitations | D5, D9, D17–D19, D22; real-device limits stated |
| 22 — painted evidence | Every dot assertion, especially D1, D6–D7 and D24 |
| 23 — ruled doors and meaning | D2–D4, D12–D14, D16, D21, D23 |
| 23b — surrounding layout and Apple letters | D6, D18, D24; inspect the whole pictured window |
| 24 — top-bar/viewport movement | D17–D18 |
| 25 — newly created cases everywhere | All fixtures use controls; positions/runs in D6–D7 and D11 |
| 26 — what moved beneath the finger | D5, allowing the movement expressly approved |
| 27 — neighbouring controls | D5, D8, D17 |
| 28 — visible before pressing | Every opener; especially D3–D5, D17–D18, D20 |
| 29 — midnight | Cannot apply: dots depend on version history, not today’s date |
| 30 — immediate post-tap picture | Common evidence rule for every P action |
| 31 — real desktop at 125% | D17, with neighbouring window heights and actual wheel limitation recorded |
| 32 — open readings | D2, D11–D14, D16, D19, D24 |
| 33 — words read as their reader | D11, D19, D22 |

**Explicit negatives**

- **No wholesale repeat of the old changed-line walk.** Ordinary changed-word colours, newest/older underlines and net-zero reconciliation were covered by W8, W9, W12 and W20. Their mechanisms remain; D9–D10, D15–D16 and D24 check their contact with the new dots.
- **No reuse of the old removed-row approval.** W1, W17 and RW-W17’s 34px-row expectations are obsolete. D5–D7 use card G and D3279.
- **No invented missing doors.** The earlier walk could not reach a member’s older version, Edit Schedule’s saved-plan preview or wave-copy control. These are not created behind the screen. Available ruled doors are attempted and absent routes reported.
- **No new traffic-drag scenario.** Dragging traffic lines is a separate deferred job; it is not part of this build.
- **No new VoiceOver work.** D3071/D3072 explicitly exclude it. Keyboard use remains covered.
- **No broad repeat of unrelated publishing, permission or whole-wave tests.** The earlier W2, W7, W13–W16 and W21 coverage remains historical evidence; the scenarios above retest the changed dot result on those routes.
- **Known older Traffic faults are not newly attributed to this change.** Tab escaping the read window, wheel movement behind it, empty Undo steps, the small phone close target, wrapped text beneath its bullet, half-typed text lost to phone Undo, and long lists hiding the foot are already filed. D17–D18 record their interaction with dots without calling them newly introduced.
- **No migration or old-demo-data cases.** Every proposed fault must recur with newly created data.
- **No claim of current passes.** The earlier walk and inspected tests help select coverage; neither proves this dot build’s rendered result.

**Walk:** NOT RUN — scenario design only.  
**Files changed:** none.  
**Lessons added:** none.  
**Rulings:** none this session.

