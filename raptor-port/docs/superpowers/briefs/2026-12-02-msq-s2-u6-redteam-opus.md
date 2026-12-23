U6 plan red team — a fresh blind Opus (2 Dec 26)

# U6 plan red team: fresh blind Opus reader (2 Dec 26)

I read the plan (revision 1), its REPORT and kit, §19.12, §21.2 with its Step 0 block, and §21.5. I opened the full rows of D2651, D2652, D2730, D1873, D1518, D1519, D926, D3006, D2956, D2439, D1281 and D2955. I also read the rulings pages, the design guide's §3 and lessons 27, 72, 103 and 104, and the code: `AdminPage.tsx`, `UsersPanel.tsx` l.2490–2649, `usersfilter-model.ts`, `postout.css`, `15-admin-help.css`, `02-shell.css`, `topbarvar.ts`, `kbscroll.ts` and `pinned-sweep.mjs`. Every reader of `.adm-cat`, `#accTop` and `.od-findrow` was grepped. No file was changed.

Findings are ranked most serious first.

---

## 1. The phone's pinned rows cannot stick in the place the plan puts them (HIGH)

**What is wrong.** R4, R8, decision 6, Pass C and §7 Pass C put the row of jumps "in the top row between the search row and + Add a person", and pin "the search-and-Filter row and the row of jumps".
- Today that row is `#accTop`, which holds the find row and "+ Add a person" (UsersPanel l.2509–2530).
- A sticky element only sticks within its parent's box. Anything made sticky inside `#accTop` stops sticking once `#accTop` (about 120px) has scrolled past.
- The planner's own drawing proves the point. `u6-draw.mjs` had to move the find row out of `#accTop` into a new wrapper placed before it (`u6Pin`). The listing `q0-top-p.txt` shows `u6Jumps@179` above `accTop@224`.
- The plan never says the top row's structure must change.
- Several pinned tests read that structure:
  - `msq-s2-page.test.tsx` l.70 and l.75–77 (the page's direct children, `#accTop`);
  - `msq-s2-u5-page.test.tsx` l.197, l.611 (`.od-top`'s next sibling), l.802 and l.830 (`#accTop ~ *`);
  - `msq-guard-g.test.tsx` l.110 and l.130;
  - `msq-users-filter.test.tsx` l.60.
- The plan says "pins: the page's order… as built" and asks for every listed test green.

**What would go wrong.** Say the builder makes the jumps' row and the find row sticky inside `#accTop`. Hunter on his iPhone scrolls 142's 59 people. The search and the jumps scroll away after about 120px, as if nothing were pinned, and the jsdom tests stay green.

Say instead he moves them out as the drawing did. Then four pinned test files go red with no re-point named, and the drawing check reads a new geometry for `#accTop`.

**Change to the plan.**
1. In decision 6, add this. "The pinned part must be a child of the box that spans the whole page (`section#admUsers`), not of `#accTop`."
2. Name the recommended shape, for Pass 0 to confirm:
   - `#accTop` keeps its id, its class and its place;
   - inside it, a new wrapper (`.od-pin`) holds the find row and the jumps' row, followed by "+ Add a person";
   - at ≤820px `#accTop{display:contents}`, so the wrapper becomes a direct box of the section and sticks across the page;
   - at ≥821px the wrapper is `display:contents`, so search, Filter and "+ Add a person" stay one row as today.
3. This keeps every jsdom structure pin unchanged. Pass 0 must list which browser measurements read `#accTop`'s box: under `display:contents` it measures 0×0. That includes the U4 and U5 drawing-check specs and the D3006 18px pin. Each one is re-pointed to its children's outer edge.
4. If Pass 0 rejects that shape, list in §8 each test above that a restructure changes. Each re-point must be named ("U6 — D2652 way A") and must fail before it is re-pointed.
5. In §7 Pass C, change the first case to: "the jumps' row inside the pinned part, which holds the find row and the jumps; '+ Add a person' after it, outside it".

---

## 2. Nothing says how the pressed jump stays lit, or when the white heading starts (HIGH)

**What is wrong.**
- R7 says "a press lights its own jump at once and it stays lit until he next scrolls by his own hand". The run is the browser's own smooth scroll, which fires scroll events on every frame.
- No pass says how the page tells his scroll from the run's. The app already records that `scrollend` is "still patchy on Safari" (`Matrix.tsx` l.2895).
- R5 says the heading "stands white for about a second", but not when that second starts.
- The bell landing (`scrollIntoView` with `block:'center'`, l.1428) is a programmatic scroll too.

**What would go wrong.** Hunter, at the top of 142's page, presses "Incoming".
- The run carries the page to its end, because Incoming cannot reach the top. On every frame R7's rule runs.
- At the foot, question B's interim lights "People". So within 0.6 seconds of his press "People" is lit and "Incoming" is not, which is against the film D2730 took.
- If the white starts at the press, a long run takes about 3,000px from the top of 142. The white can end before the heading arrives, so he never sees it.
- The same happens after a bell landing: "From other squadrons" is lit, as drawn in s2-34 and ruled by Q4, then the landing's own scroll relights it.

**Change to the plan.**
1. Add to R7, Pass A and Pass B: "A press or a landing sets a hold on the lit jump.
   - While the hold stands, scroll events do not change the lit jump.
   - The hold ends at his own input: `wheel`, `touchstart`, `pointerdown` on the page, or a key that scrolls (arrows, Page Up/Down, Home/End, space outside a box).
   - It never ends because the run has finished.
   - Under 'less motion' the hold is the same."
2. Add to R5: "The white mark starts when the run comes to rest and lasts about a second.
   - The run is at rest when no scroll event has arrived for 120ms, the app's own way (`SCROLL_REST_MS`).
   - Where the browser has `scrollend`, use it.
   - Cap the wait at 1.5 seconds, so a run that never moved still marks.
   - Under 'less motion' the white starts at the press."
3. Tests in Pass B, with fake timers:
   - a press, then scroll events from the run → the pressed jump stays lit;
   - then a `wheel` event → the rule takes over;
   - the white appears only after 120ms with no scroll;
   - a second press within the second moves the white to the new heading, never two at once;
   - a landing behaves as a press.
4. Add to the code readers' brief: "the hold ended by the run itself; the white ending before arrival".

---

## 3. The lit jump is judged only "as he scrolls", but it also changes with no scroll; and redrawing it must not redraw the whole page (MEDIUM-HIGH)

**What is wrong.**
- R7 and Pass B judge the lit jump on scroll only ("no work on every scroll frame beyond a read"). Headings also cross the line with no scroll event:
  - he folds a heading, and the groups below move up;
  - he types a search, and groups hide;
  - he opens or closes a row;
  - the Add form opens;
  - a group appears or goes after an Undo or a save, or after midnight when a posting lands (the day changes).
- The plan does not say where the lit state lives. If it lives in `UsersPanel`, which is 2,649 lines and draws 60 or more rows, every change of the lit jump during a scroll redraws the whole page. D991 asks for smooth scrolling.

**What would go wrong.**
- Kestrel on 149 sits at "Outgoing" with it lit, and folds "Outgoing". "Incoming" rises above the line, but "Outgoing" stays lit until he next scrolls.
- On Hunter's iPhone, each heading crossed during a flick redraws all of 142's rows, and the scroll stutters.

**Change to the plan.**
1. Add to R7: "The lit jump is judged again after every draw of the page and after every scroll, never only on scroll."
2. The recommended shape is an IntersectionObserver on the four headings. Its root margin puts the line just under what is pinned, and it is rebuilt when `--topbar-h` or the pinned height changes. That is no script work on each scroll frame, and it fires on layout changes as well.
3. If a scroll listener is kept instead, it is throttled to one read per animation frame, with a layout effect after each draw.
4. Add to decision 2: "the lit jump and the white mark are state of the small jumps component, not of `UsersPanel`; a change of either redraws only the jumps and one heading's class".
5. Pass B tests: a fold that moves the next heading past the line lights it with no scroll event; a group gone after an Undo drops its jump, and the rule re-judges; the rows of `UsersPanel` are not redrawn by a change of the lit jump (count the renders).

---

## 4. Sticky rows on his iPhone ride the bounce at the page's end; the plan does not weigh D1873 or name the app's own leak tools (MEDIUM)

**What is wrong.**
- D1873, his ruling: on his iPhone the top bar was carried off screen by the bounce at the page's end. That bar was sticky. It was made fixed for exactly that reason (`02-shell.css` l.15–25), and the rule "the top bar stays on screen as a page springs past its foot" stands on the design page.
- Decision 6 pins the phone's rows with `position: sticky`. They will ride the same bounce and slide under the fixed bar for about a quarter of a second.
- The test browsers do not replay Safari's bounce (`performance.md`: "Safari's edge bounce does not replay here"). The walk cannot see it.
- The plan does not name the app's existing tools for D1518:
  - `scripts/handpass/pinned-sweep.mjs` (it finds every sticky or fixed part, checks it at 67% to 200%, and forces a spill);
  - `pinned-pinch.mjs`;
  - the Balances lesson (D1505 and D1519): the pinned strip's fill reaches up past its own top, so a rounding gap never shows a row.
- The sweep's existing 'admin' state, on a phone, reaches only the Admin category list. It never reaches the Users page with its rows pinned.

**What would go wrong.** Hunter flicks to the foot of 142's page on his iPhone. The search and the jumps jerk up under the top bar and come back. That is the movement he called out in D1873, and the walk passes because WebKit in the test browser does not bounce.

At some zoom levels a slit about 1 device pixel high can open between the bar and the pinned rows, and a row shows through it. That is D1518's exact complaint.

**Change to the plan.**
1. Add to Pass 0: "Weigh the sticky rows against D1873 (read its full row and design.md's top-bar line). Report whether the sticky rows ride Safari's bounce. This cannot be shown in the test browser, so it goes on his iPhone look card as an item of its own with a short film, named before the build. If he rejects it, the cure is decided then."
2. Add to R8 and Pass C: "The pinned part's fill reaches 4px above its own top, under the top bar (a `::before` in the card's colour), as the Balances strip does (D1505, D1519). A rounding gap then shows the card's colour, never a row."
3. Add to Pass C and the walk: "Run the leak check with `pinned-sweep.mjs` and `pinned-pinch.mjs`, after adding a state 'Admin → Users, drilled in, 142, scrolled mid-list' (the phone, and his desktop at 125%), plus one with the Filter panel open."
4. Add to the walk cases: a flick to the page's foot on WebKit, with the bounce marked "his iPhone only" on the evidence sheet.

---

## 5. Where a run stops, and every other scroll on the page, are left to chance under the fixed bar and the pinned rows (MEDIUM)

**What is wrong.** R5 says "the heading stops just under what is pinned", but no pass says how.
- `scrollIntoView` puts a heading at the very top of the window, which is under the fixed top bar on both devices.
- R10 and Pass C keep the landing (l.1428), the Add form (l.2274) and a row reached by Tab clear of the pinned rows, one by one.
- The keyboard lift (`kbscroll.ts` l.163) already reads the page's `scroll-padding-top` and nothing else.

**What would go wrong.** On a desktop, Hunter presses "People". The "PEOPLE · 59" heading lands 57px under the top bar's top edge, so it is hidden, with its white mark under it.

On a phone, he opens "+ Add a person" while scrolled. The form's own "nearest" scroll aligns its heading to the top of the window, which is under the top bar and the 93px of pinned rows.

**Change to the plan.**
1. Add to R5, Pass B and Pass C:
   - the four headings carry `scroll-margin-top`: the bar's height plus 8px on a desktop; on a phone, the bar's height plus the pinned rows plus 8px;
   - while Admin → Users is open on a phone, the root carries `scroll-padding-top` equal to the bar's height plus the pinned height, scoped by `:has()` to that page.
   That one rule covers the jump's run, the landing, the Add form, focus moved by Tab, and the keyboard lift.
2. Add to Pass 0: confirm WebKit honours both on `scrollIntoView` and on focus.
3. Pass C test, reading the stylesheet as text: both rules present and scoped.

---

## 6. Decision 3 is incomplete: the list can be clicked by mistake, and it shows on the phone's category list (MEDIUM)

**What is wrong.**
- Decision 3 counts six test files and the walk kits as readers of `.adm-cat`. These are missed:
  - `src/test-support/msq-guard-testkit.ts` l.217;
  - e2e `cslong-users-fit`, `geometry` (l.5901, l.6301), `onedoor` and `users-fit`;
  - the drawing-check specs `msq-s2-u4`, `msq-s2-u5`, `save-band` and `taken-back-sans`.
  Most of these use `.adm-cat` with the text "Users" and take `.first()`. A new card element carrying class `adm-cat` would be picked first, and its centre on a desktop lands on a jump.
- R2 gives the list for "while Users is the Admin page open". On a phone that is not drilled in, the category list is the whole screen, and Users is the open category by default (`cat` starts as 'users', and `.adm-cat.on` is lit at every width). The list would show there, and pressing a jump does nothing because the pane is hidden.

**What would go wrong.**
- GitHub's run of `users-fit.spec` clicks the card's centre, which runs the "Outgoing" jump instead of opening Users, and the run goes red.
- On Hunter's phone, opening Admin shows the four counts under "Users" on the category list. Pressing "Outgoing" there does nothing.

**Change to the plan.**
1. In decision 3, add this. The class `adm-cat`, `.on`, `aria-current` and the label's text stay on the `<button>` alone. The new card element gets a class of its own (for example `adm-catcard`) and carries the lit look. The list sits beside the button inside that card, never inside the button.
2. Add to R2: "The list is drawn only at ≥821px (the page's own breakpoint, `HOOKS.isPhone()`). Below that, the phone's row is the only jump list. Never both at once."
3. In §8, add every file named above to the green list. The e2e files and drawing-check specs go in the walk's run.
4. Add to decision 2 what the portal needs:
   - the slot is passed as state through a callback ref, because a parent's ref is not set when its child first draws;
   - the portal is taken away when Users is not the open page, or the width is below 821px;
   - React passes events from a portal up through `UsersPanel`'s parents. Pass 0 lists every handler that would receive a press on a jump (Escape, a click outside the Filter panel, the guard), and what each would do.

---

## 7. Question B's interim breaks an approved drawing, and the card lacks how often (MEDIUM)

**What is wrong.**
- The interim lights "People" whenever the screen is at the foot.
- D2730 ("every screen as its page drew it") ruled s2-34: a Plan line's landing at "From other squadrons" on 142, at the page's foot, with that group's jump lit.
- Under the interim, once the lit jump is re-judged (finding 3) or he scrolls 1px, the jump becomes "People" while the landed row is still in the middle of the screen. The same happens after a press of Outgoing, Incoming or Others at the foot.
- The card does not show that flip. Its "When" has no "how often" (D2439).

**What would go wrong.** Hunter taps "Given Plan of 142". He lands on Kestrel under "From other squadrons", with "From other squadrons" lit. He nudges the page and "People 59" lights while the screen is mostly the other three groups. At his look he reads it as a fault.

**Change to the plan.**
1. Build the recommended choice as the interim: as the page nears its end, the lit jump steps through the last groups, and the last one is lit at the very end. It agrees with s2-34 and with the plain sense of "in view". The test "— changes at his question B (U6)" pins it, and the plain rule stays one function away.
2. Add to card B's other choice: "After a press of 'Incoming', or a bell line landing at the foot, the smallest scroll lights 'People' again." Add a picture of that.
3. Add to the card's "When": how often (for example "whenever he checks who is leaving or arriving — a few times a week").
4. The card's final words must drop the D-numbers and file names (D2164). The fresh Fable's pass does this.

---

## 8. Question A's card states facts that were not checked, and its recommendation is not "one rule" (MEDIUM)

**What is wrong.**
- "About 7% of an 864-high screen, about 10% at his PC's 125%": 864 already is his PC at 125% (1920×1080 ÷ 1.25), and the designer calls it "his 864-high screen". The app's own sweep sizes his real browser window at 1536×730 (`pinned-sweep.mjs` 'desk'), so a 60px band is about 8%. D2140 says no fact goes to him unchecked.
- "One rule on both devices" is not true. The phone pins search, Filter and the jumps, and "+ Add a person" scrolls away (R8). The recommended desktop band pins "+ Add a person" too.
- The card does not say where "+ Add a person"'s form opens when it is pressed from a pinned band halfway down the list. The form opens at the page's top, and its "nearest" scroll aligns it under the band (finding 5).
- The designer's option was the search row alone, at 36px plus its padding.

**What would go wrong.** He picks "recommended" on figures that are wrong. The build then pins "+ Add a person" on the desktop only. Pressed mid-list, it carries the page three screens up, with the form's heading hidden under the band.

**Change to the plan.**
1. Measure the band in Pass 0 at 1536×730, as the sweep's 'desk' size does, and state the percentage from that measurement.
2. Make the recommendation match the phone: search and Filter pinned, "+ Add a person" scrolling away. Then "one rule on both devices" is true. Or, if "+ Add a person" stays in the band, say where its form opens and how it is reached.
3. Redraw `q1-rec-d` to the chosen band.

---

## 9. R2 moves the other Admin entries under the pointer; this is a choice for him, not only a reading (MEDIUM)

**What is wrong.** R2 shows the list only while Users is open. The list is about 130px tall: four lines of 28px, the gaps and the 8px margin.

Switching from Users to Squadrons, Squadron config or Data takes the list away, so the entry he just pressed jumps up about 130px. Switching back pushes the entries down again. That conflicts with §3's standing rule, "a control tapped again and again never moves under the finger" (D687).

The approved drawings do support "no list on the other pages", so that much is sound, but the movement is never named.

**What would go wrong.** Hunter, on Users, presses "Squadron config". The card moves about 130px up under the pointer, and his next click at the same place lands on "Data" or on empty space.

**Change to the plan.**
1. Keep R2 as a reading, and name it at his look with a pair of pictures: before and after the switch, the pointer marked.
2. Add a walk case: from Users, press each other entry, then come back, with a picture right after each press (D1281).
3. If the orchestrator judges this a product choice, it is card C, with the alternative shown: the list stays on every Admin page, and from another Admin page a jump opens Users at that heading. Interim: R2 as drawn.

---

## 10. The drawing checks: U4's and U5's phone specs will go red, and the approved drawings cannot be replayed (MEDIUM-LOW)

**What is wrong.**
- §7 Pass C pins "the drawing check's U4 spec still green". But the U4 and U5 specs were recorded on the phone page without the jumps (the U4 spec's header). Adding the jumps' row moves every part below the top row down by about 36px on a phone, so those specs fail.
- Decision 8 and Pass 0 build U6's spec by "reading off" s2-02, j6-p-mid and s2-03 as pictures. The U4 spec's header says the j6-* and early s2 drawings cannot be replayed any more: their world and the 4700 build are gone. So the measures would be taken by eye from pixels.

**What would go wrong.** GitHub's run or the walk's drawing check fails on the U4 and U5 phone states with no re-point planned. U6's own spec is calibrated from hand-read pixels and can miss a difference of 2–4px.

**Change to the plan.**
1. Add to Pass 0: list every measure in the U4 and U5 specs that sits below the top row on a phone. Pass C re-points each one, named with its reason: either measured from the top row's foot, or with the jumps' row height added. Each one fails before it is re-pointed.
2. Add to decision 8: U6's spec records the U6 kit's `drawJumps` on the current build. It is checked by eye, side by side, against s2-02, j6-p-mid, s2-11-* and s2-03-*-reached first (each difference named). A copy of those measures goes into the spec's header.
3. The Display card in s2-02 is a named difference (finding 14).

---

## 11. Lifting the card's clipping, and the column's own scroll (MEDIUM-LOW)

**What is wrong.**
- Decision 6 and R8 leave "how the card's clipping is lifted" to the builder. `overflow:visible` would remove the clipping that Squadrons, Squadron config and Data rely on (the card's round edge).
- R3's scroll inside the column (`overflow-y:auto`) turns sideways clipping on too. The 2px focus ring that every entry and jump draws 2px outside its box would be cut at the sides, on every Admin page.

**What would go wrong.** Tabbing through the Admin column at his PC shows each entry's ring cut on the left and right. A long word on Squadron config spills past the card's round corner.

**Change to the plan.**
1. Name `overflow: clip` as Pass 0's first candidate. It keeps the round edge and lets a sticky part stick to the window. Measure it on WebKit. The Filter panel's rule (`overflow:visible` while the panel is open) stays.
2. Add to R3: the column becomes a scroll box only when it is taller than the room. Its height limit is `calc(100dvh - var(--topbar-h) - 18px - <foot gap>)`. It gets 4px of padding on each side, offset by a −4px margin, so rings are not cut.
3. Walk case: Tab through the column with focus rings, with four entries and with a fifth drawn in.

---

## 12. R10's reading defeats the jump for anyone using the keys (LOW-MEDIUM)

**What is wrong.** "After a press the keys stay on the jump." The next Tab then goes to the next jump, then into the top row, Waiting, and all 59 People rows before it reaches "Incoming".

**Change to the plan.** Replace the reading. "After a press, the keys move to the heading reached: its fold button for the three folding groups; for People, the heading with `tabindex=-1`. The move uses `preventScroll:true`, so the run is not cut short. The browser's own focus-visible rule means a mouse press shows no ring." Add a test in Pass B.

---

## 13. Walk cases missing from "For the readers" (LOW-MEDIUM)

Add each of these, with what should happen:
1. A squadron picked in the Schedules menu while scrolled, with a jump lit (Hunter 142→149; Saber as master admin). The counts, which jumps exist and the phone's look are all judged again, and nothing stays lit wrongly.
2. A group that appears or goes while he watches: an Undo of a post-out, a save, midnight while the page is open. This includes the lit jump vanishing, and a count going 9→10 that changes the phone's look.
3. The "Not saved" band appearing while the rows or the column are pinned. They move down with `--topbar-h`, with no gap and no overlap.
4. The window resized across 821px while scrolled. The list and the phone's row swap, and only one exists.
5. On his iPhone, a jump tapped while the list is still gliding after a flick. iOS's first tap only stops the glide; name it at his look.
6. Two presses during one run.
7. The phone held sideways. It gets the desktop layout (width over 820), and the column scrolls inside itself. Say what is expected.
8. The Filter panel open with the rows pinned, on the shortest phone (an SE, 667 high) and with the keys up. Every tick must be reachable.
9. The Add form's boxes with the keys up, under the pinned rows (the keyboard lift).
10. A pinch on the iPhone engine (`pinned-pinch.mjs`).
11. A second jump within the white second.

---

## 14. Finding 3 (the Display entry) departs from §21.5, and an unchecked figure goes to the bell section (LOW)

**What is wrong.**
- §21.5 finding 3 recommends that the Display entry be "added by whichever of the two reaches the file first, as its own small commit". Decision 4 says "U6 adds no Display entry" without naming the departure.
- "Tell the coordinator" passes on "with five entries the column is close to the screen's height at 125%" before anyone has measured it. My estimate is about 570–600px against about 655px of room.

**Change to the plan.**
1. Name the departure in decision 4 and ask the coordinator to confirm it.
2. Pass 0 and the walk measure the column with a drawn fifth card, at 1536×730 and on a phone held sideways.
3. Send the figure to the bell section only after Pass 0 has measured it.

---

## 15. A wrong citation (LOW)

**What is wrong.** §2 and R9 cite "lesson 27 (a control never moves under the hand)". Lesson 27 is "something that opens when clicked looks clickable". The rule meant is §3's, D687. §19.12 repeats the slip.

**Change to the plan.** Cite §3 (D687) in §2, R9 and the U8 note.

---

## 16. Size (LOW-MEDIUM)

**What is wrong.**
- 18 hours of building is roughly right, but Pass C (7 hours) does not count the change to the top row's structure (finding 1), the re-pointed U4 and U5 drawing-check specs (finding 10), the scroll stops (finding 5), or the new leak-check state.
- 7 hours of checking is light. U4 and U5 each needed two or three rounds of fixes with re-walks and re-reads. This check adds two scenario designs, three code reads, the leak check on two engines at four zooms, and the drawing check on both sizes.

**Change to the plan.**
1. Split Pass C:
   - C1: the row, its three looks and the measuring;
   - C2: the pinned rows, the clipping, the scroll stops and the leak check.
   Stop and report after C2's first WebKit leak check, before the drawing check.
2. Re-estimate at about 20 hours of building and 10–11 hours of checking.

---

## Areas with no finding
- **Tier WALK:** right. Questions 4, 5 and 6 are yes; 1, 2, 3 and 8 are no. Question 7 is no, provided every count comes from the same view object the heading draws (decision 1). The empty block's 0 matches its heading's "Nobody from another squadron…" line, so no new fact is shown.
- **Readers:** right (Astra, a fresh blind Opus, a fresh blind Fable by his standing call). No security reader is needed.
- **Questions A and B:** both are truly open. A was named "his choice, not drawn" in the designer's report §4. B is not covered by any approved drawing of a scroll by hand to the foot.
- **The other readings:** R3, R5 and R6 are fairly the builder's.
- **Decision 2:** sound once finding 6's points are added.
- **Decisions 1, 5 and 6:** sound in principle, subject to findings 1, 4 and 11.

Plan ready to build after these changes: yes

