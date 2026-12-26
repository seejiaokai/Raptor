U6 plan red team round 2 — a fresh blind Opus (2 Dec 26)

U6 build plan, revision 2: red team round 2 (the fresh, blind Opus reader)

I read only inside D:/cx/u6r2-opus. Sources: the brief (revision 2), its round-1 table, REPORT.md version 2, and `u6-draw.mjs` (`drawJumps`, `litNow`). In the code I checked `UsersPanel.tsx` l.2500–2545, `postout.css` l.40–120 and l.170–200, `15-admin-help.css`, `AdminPage.tsx` l.280–345, `UsersFilter.tsx` l.40–64, `kbscroll.ts` l.100–360 and `balances.css`. I also checked the approved-drawing pages and the nav report's notes on `j6-*-mid`. I changed no file.

Findings, most serious first.

---

**1. R5 and R7: the stopping place and the lit-jump line are two different numbers, so the lit jump can flip right after a press. The bar can also be counted twice.**

- **What is wrong.** R5 stops a heading "just under what is pinned … with a small gap", with no number. R7.3 sets "a line just under what is pinned", also with no number; the kit's `litNow` uses the pinned foot + 8px. Nothing says these are the same number, or that "the heading" means the same box in both. `litNow` measures the fold button's top for the three folding groups and `.od-head .adm-sub` for People; the stopping margin goes "on the four headings", which could mean the h4.
- **A second gap.** R5 gives each heading its own stopping margin and, on a phone, gives the page a stopping pad "equal to the bar and the pinned rows". If the heading margin also includes the bar (as it must on a desktop, where there is no pad), a phone adds the two and the heading stops a whole bar-height too low.
- **Case.** Hunter, desktop, on a page where Outgoing can reach the top. He presses "Outgoing"; the run stops its heading at bar foot + 12. He then clicks a row in Outgoing to open it. R7.2 ends the hold on "the mouse pressed on the page". The place now decides: the heading's top (bar + 12) is below the line (bar + 8), so "People" lights while Outgoing's heading stands at the top. A 0.4px rounding difference at 125% gives the same flip with equal numbers.
- **Change:**
  1. In R5 and R7.3, define one number: **the stopping line = what is pinned (its measured foot) + G**, with G named (the kit's 8, or whatever Pass 0 measures from the film), and say R7's line *is* that line.
  2. Name one element per group as "its heading": the h4 (`GroupHead`) for the three folding groups and "People · n"'s `.adm-sub`. That one element carries the stopping margin and is the one measured by R7.
  3. Compare with a 1px allowance: "at or above the line, within 1px".
  4. Put the bar and the pinned rows in **one place only**: the root's stopping pad on both devices (desktop: `--topbar-h`; phone: `--topbar-h` + the pinned rows' measured height). Each heading carries only G. Say so in R5.
  5. Add to Pass A: "a heading stopped by a press, read by the place rule, is its own group (pin)". Add to Pass B (fake layout): "a press, then a pointer press on a row, keeps the pressed group lit".

---

**2. R7.2: the hold's end is not exact. Different builders would give different answers, and one sequence undoes a press with nothing moving.**

The rule ends the hold on "the wheel, a finger on the page, the mouse pressed on the page, or a key that scrolls". Five cases it does not settle:

- **(a) "On the page" is undefined.** Does it include the pinned search box, Filter, the left column, the top bar (the bell)? Case: Hunter presses "Incoming", then clicks into the search box. One builder ends the hold (the place lights "From other squadrons"), another keeps it.
- **(b) The list misses ways his hand scrolls.** Dragging the window's scrollbar (he has classic scrollbars on Windows at 125%) does not reliably reach a page-level press listener on every engine. The browser's Find, middle-click autoscroll and a Tab that moves focus down the page are also missing. In each, the page moves and "Incoming" stays lit over People's rows.
- **(c) A wheel that moves nothing ends the hold.** Case: on 142, "Outgoing" and "Incoming" both stop at the page's end. Hunter presses "Incoming", then gives the wheel one more downward turn by habit. Nothing moves, yet "From other squadrons" lights. The same happens on a page with no travel at all: press "Incoming", touch the wheel, and "People" lights.
- **(d) After a search is cleared, does the hold come back?** "While its jump is live" can mean either. Case: press "Incoming", type "Bol" (Incoming greys, the place decides), clear the search: is it "Incoming" again, or the place?
- **(e) A landing with no jump.** A bell landing under "▸ 149" after an earlier press: is the earlier hold kept or dropped?

Two smaller gaps with the white mark:

- If his hand ends the hold mid-run, is the pending white cancelled?
- Does the 120ms "at rest" clock start at the press, or only at the first scroll event? The second gives the full 1.5s for a press that moves nothing.

**Change: replace R7.2's hold paragraph with:**
1. "The hold ends at the first scroll of the page that is not the run's own. The run's own scroll is every scroll from the press until the run is at rest. After rest, any scroll ends the hold, whatever caused it (wheel, finger, keys, scrollbar, Find, a draw that pulls the page up). A wheel, finger or scroll key during the run also ends it at once. A press or touch that scrolls nothing never ends it."
2. "A hold whose jump stops being live ends for good; clearing the search does not bring it back."
3. "Every landing replaces the hold; a landing with no jump leaves none."
4. "His hand ending the hold before the white has started cancels that white."
5. "The 120ms quiet clock starts at the press and restarts at every scroll event; it is capped at 1.5s."
6. Add each of 1–5 as a Pass A or Pass B sequence test, including: a wheel at the page's end after a press keeps the jump; a scroll event with no input event after rest ends the hold.

---

**3. Decision 6: under `display: contents`, the phone's top row loses its layout as well as its box, and the brief names only the box.**

- **What is wrong.** On a phone today, the children's layout comes from `#accTop`/`.od-top`:
  - `display:flex; flex-wrap:wrap; gap:8px; margin:0 0 12px` (`postout.css` l.58, l.187);
  - `.od-addbtn{flex:1 1 100%}` (l.189).

  With `#accTop` as `display: contents`, its children become block-flow children of `section#admUsers` (`display:block`). That has three effects:
  - "+ Add a person", a `<button>`, shrinks to its words. `flex:1 1 100%` means nothing outside flex, which breaks `s2-10-p` ("the button full width").
  - The 8px between the search row and the button is gone.
  - The row's 12px bottom margin is gone. `#page-admin .od-add{margin-top:-2px}` was set as "2 nearer the top row than the row's own 12" for the `s1-add2-a` drawing.
- **Case.** On a phone with the Add form open, the form's "ADD A PERSON" heading now starts 2px *inside* the pinned rows' hairline instead of 10px below it. Closed, the button no longer spans the row.
- **Change:**
  1. Decision 6's "What it costs" gains: "the top row's flex layout on a phone (the button's full width, the 8px gap, the 12px under, and every margin set relative to that 12, such as `.od-add`) is rebuilt on the children at a phone's width". For example: the button `display:block; width:100%; margin-top:8px`, and the 12px moved onto the last child, so that `.od-add`'s −2 still means 10.
  2. Pass 0's measuring list gains: "the button's width and place, the gaps, and the Add form's place on a phone, before and after the shape, against `s2-10-p` and `s1-add2-a`".
  3. Add a stylesheet-as-text pin for those rules, and a drawing-check measure of the button's width and the form's top on the phone.

---

**4. R8: the fill "built as the Balances strip's" would cover the "‹ USERS" head when the page is at rest.**

- **What is wrong.** Balances' upward fill (`balances.css` l.204–207, a 64px `::before` above the stuck row) "shows nothing at rest" only because the strip sticks inside its own scroller (`.bp-hs`), which cuts the fill off at the scroller's top. U6's rows stick to the window, inside a card whose clipping is lifted to `overflow: clip`. At rest the wrapper sits straight under the pane's head ("‹ USERS", about 58px tall), and that head is inside the card, so nothing cuts the fill.
- **Case.** On a phone at the page's top, the card-coloured fill paints over the back arrow and the title. Copied as written, `pointer-events:none` keeps the arrow pressable, but it is hidden.
- **Change:** in R8 and Pass C2, state that the fill stays under the pane head at rest. For example, give `.adm-pane-head` `position:relative` and a z-index above the fill (with the card's own fill). Add "at rest, scroll 0, the pane head whole at 67–200%" to the leak check's states and to Pass C2's stylesheet test.

---

**5. R8 and the Filter panel: once the search row is pinned, a panel taller than the room below it cannot be scrolled into reach. The brief states the goal but not how.**

- **What is wrong.** `.od-fpanel` is absolute under `.od-findrow`, which will be inside the sticky wrapper. Today, scrolling the page brings the panel's foot into view. Pinned, the panel moves with the stuck row, so scrolling the page never reveals its lower ticks.
- **Case.** A 667-high phone at zoom 200% (a state the sweep runs): bar + 16 + the 36px row + 6, then a panel of Seat, CAT and Role chips about twice its normal height. "Clear" and the Role ticks fall below the screen's foot and no scroll reaches them. The same happens with the keys up.
- **Change:**
  1. Name the mechanism in R8: while pinned, the panel's height is capped to the room between its top and the visible screen's foot, and it scrolls inside itself (`overflow-y:auto; overscroll-behavior:contain`).
  2. Pass 0 measures the panel's height at 375×667 and 402×874, at 100% and 200%, with the demo's longest CAT list.
  3. Pass C2 pins it in the stylesheet test; the walk case already listed stands.

---

**6. R5's "one rule" does not reach the keys' lift, and the stopping pad's element is not named.**

- **What is wrong.**
  - The brief says the keys' lift reads the scroller's `scroll-padding-top` (`kbscroll.ts` l.163). That is true only for inner scroll boxes (`keptClear`, used by `panels()` and `panelRoom`). For the page itself, `pageLift` is `lift(page, el, visBot - GAP, visTop + GAP)` (l.333–334). It ignores the scroll padding, so its ceiling is the visible top + 8, under both the bar and the pinned rows. `kbscroll.ts` is on §6's "Not touched" list, so U6 cannot fix it.
  - Separately, "the page carries a stopping pad" does not say where. `scroll-padding` works only on the scroller, here the root `html` element. On `section#admUsers` it silently does nothing, and Pass C2's stylesheet-as-text test would still pass.
  - The pinned rows' height is not stated as a measured value. It differs with zoom, the 375 look and the font.
- **Case.** On a 667 phone with the Add form open and the keys up, a box the lift moves can stop with its top under the 97px pinned rows (plus the bar), and the "one rule" does not hold.
- **Change:**
  1. Correct R5: the keys' lift on the page does not read the pad.
  2. Either take `kbscroll.ts` off "Not touched" for one change (the page lift's ceiling = visible top + the page's `scroll-padding-top`, with its own tests and the keys' owners' files kept green), or keep it untouched and name the gap as a walk item on his iPhone. Pass 0 decides which and reports.
  3. In R5, write "the root element (`html`) carries the pad, by a class or `:has()` held to Admin → Users on a phone". Its value is `calc(var(--topbar-h) + var(--u6-pin-h))`, the second measured by a ResizeObserver in U6's own code (`topbarvar.ts` stays untouched).
  4. Pass C2's stylesheet test checks that the selector targets the root.

---

**7. R10 (round-1 Opus 12, taken): moving the keys after a *mouse* press makes the Space bar fold the group he just jumped to. This round-1 change made things worse.**

- **What is wrong.** After a press, focus moves to the reached group's fold button. Space on a focused button presses it.
- **Case.** Hunter clicks "Incoming" in the left column and the page runs. He then presses Space to page down, as many do. Incoming folds shut, and the group he jumped to disappears.

  Today, with focus on the jump, Space re-presses the jump, which does no harm. On WebKit a tap gives a button no focus, so a script's focus afterwards may show the ring on his iPhone. R10 promises "a mouse press shows no ring there", but nothing is set to measure it.

  Also, the brief says "without cutting the run short" without naming `focus({ preventScroll: true })`. Without it the browser jumps to the heading at once and the smooth run is lost; jsdom cannot see this.
- **Change:**
  1. In R10: "after a press **by the keys** (Enter or Space on the jump), the keys move to the heading reached, with `preventScroll`. After a mouse or touch press, focus is left where the press put it."
  2. Pass B tests: a pointer press leaves focus untouched; a key press moves it; `focus` is called with `preventScroll`.
  3. Pass 0 checks on WebKit, by a tap, that no ring shows.

---

**8. Card B is one-sided: the recommended choice also flips after a press, but the card names the flip only for the other choice.**

- **What is wrong.** The other choice's paragraph says that after pressing "Incoming", the first touch of the wheel lights "People". Under the recommended rule, on 142 both "Outgoing" and "Incoming" stop at the page's end. The first touch of the wheel lights "From other squadrons" (R7's own "consequence, said at his look"). He decides on the card, not at his look.
- **Change:**
  1. Add one plain sentence to the card's recommended paragraph: "On a long list, pressing Outgoing or Incoming takes him to the very end; when he next scrolls, the lit jump follows the screen, so the last group lights."
  2. If finding 2 is taken, a wheel at the end moves nothing and keeps the jump. The sentence then reads "when he next scrolls up".
  3. A fresh Fable reads the line before it reaches him (D2441).

---

**9. Card C: the recommendation is sound, but what its build needs is missing, and one line of the card is untrue.**

What I checked, and why the recommendation holds:
- Every Admin panel stays mounted while hidden (`.adm-panel{display:none}`), so a switch loses no unsaved change. Admin's entries have no leave guard to bypass.
- Every admin sees every entry (a non-admin gets only the "Admin tools are for schedulers…" message), so no viewer is shown Users' counts without being allowed Users.
- A bell landing comes through the same open-Admin path either way.

What is missing or wrong:
- **(a) No-lit rule for other pages.** R7 has no "Users not open → none lit". Judged after every draw, the hidden panel's headings measure 0, and R7.3 ("none at or above → the first live jump") would light "People" on Squadrons. Add a rule 0 to R7 now; it costs nothing under the interim.
- **(b) The jump's run from another page.** It must run only after Users is drawn (the next frame). A call in the same handler scrolls a hidden heading, and nothing happens. Add this to card C's "for the coordinator" line, for if he chooses the recommendation.
- **(c) "On this page" becomes false.** On another page, the screen-reader name "On this page" is untrue, and §4 forbids a new word. The coordinator's line must say that choosing the recommendation needs one new name, words by Fable.
- **(d) "A phone has no left column" is untrue on its side.** A phone held on its side (874 wide, from 821px) gets the desktop layout with the column, which the brief itself says is then already taller than the room. Card change: "On a phone held upright there is no left column; held on its side the column is there, and the list's 140px makes it scroll inside itself."
- **(e) The code readers' brief.** It lists "the list alive while another Admin page is open" as a fault. Add "— changes at his question C".

---

**10. Card B's interim against `s2-34`, D1424 and D1478: sound.**

Every approved drawing with a lit jump agrees with the recommended rule:
- `s2-02`: the top, "People" lit;
- `j6-d-A-mid` and `j6-p-mid`: halfway down 142, "People 60" lit — far from the last screenful (nav report l.218, l.222);
- the film: lit at the press;
- `s2-34`: lit under a landing's hold, which both rules share.

So building the recommended rule departs from no approved picture, and the card shows the other choice side by side.

One correction to the reasoning in "The readers disagree": after the first wheel turn, `s2-34` is kept by the place rule only if the landing left the page within its last screenful. The argument should rest on "no approved drawing shows a lit jump inside the last screenful except under a hold". The decision stands.

---

**11. Decision 3 (minor): two lit looks.**

- **What is wrong.** The new card "draws the lit look", while `.on` stays on the button inside it. `#page-admin .adm-cat.on{background; border-left-color:var(--accent)}` still paints the button, so the accent edge is drawn twice, nested. Drawing-check and walk measures that read `.adm-cat`'s box now read the button, not the card that `s2-02` drew.
- **Change:**
  1. Decision 3 adds "inside the card the button's own `.on` look is turned off (one mark, one look); measures of the entry's box are re-pointed to the card, each named".
  2. Add a Pass B stylesheet test for it.

---

**Round-1 findings taken in a way that makes things worse:**
- **Opus 12** — yes. Moving the keys after a mouse press makes Space fold the group (finding 7).
- **Opus 5** — yes, in part. It claims one stopping rule that the page's keys' lift does not follow, and risks counting the bar twice (findings 1 and 6).
- **Opus 4** — yes, in part. "Built as the Balances strip's" hides the pane head at rest (finding 4).
- **Opus 1** — yes, in part. `display: contents` drops the phone row's layout, not only its box (finding 3).
- **Opus 2** — yes, in part. A wheel that moves nothing ends the hold (finding 2c).
- **Astra 2, Astra 3, Opus 6, Opus 9** — no; sound, given the changes above. The other round-1 findings: no.

**Plan ready to build after these changes: yes.** Findings 1–7 must be written into the brief before Pass A. 8 and 9 go to the cards and the coordinator's lines before his questions page, and 10–11 are small.
