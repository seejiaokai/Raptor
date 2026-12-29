**"Scenario design brief: the FULL check of the Leave War grid's two faults (chat 642, 28 Dec 26)"; last sentence: "At most 3,000 words."**

Read only: nothing run or changed. No handoff block was pasted in. My searches of the backlog printed a few of this job's own lines; I opened no sheet, walk or read file.

**Two facts to fix before walking**
- The brief's "guest" no longer exists: D2239 removed the guest view. The view-only person today is one given **View** of another squadron (S25).
- With no dates open, the war lands on today, so on 28 Dec 26 that is **December**, not January. From 1 Jan 27 it is JAN 27. Log the landing first.

## 1. Roll-call (★ = not on the host's list)

**Roads that move the grid. Each should show: the day clear of the pinned names, its month lit, and once shown, never gone.**

| Road | Note |
|---|---|
| Month button | pressed month lit (D1477) |
| Request's dates; ★ an "Also since you last looked" line's dates | cyan ring, slim bar (D1231, D1449) |
| Undo / Redo on the grid; ★ pressed on another page; ★ into another period | moves only if out of view, with the man's row (D672) |
| Period picked on the grid; behind Approvals, Balances or OIL; ★ Approvals' "+N in <period> ›" | landing kept while hidden |
| Bell line: war closed, up, on Balances, ★ on another period | ring |
| My leave line; ★ a leave line in **any** man's window, opened from grid, Approvals or Balances | `onGo` |
| Clash line, which also opens the man's window; under-manned day; Create; first visit; leave and return | |
| "Show ›" | moves the page up, not the months |
| ★ Squadron switch and back; ★ a period reached by the Holidays list's "create period" offer | whole war reloaded |
| ★ Desktop bottom bar dragged; ★ a long fling | view parked over undrawn months, window **replaced** |
| ★ Pinch / Ctrl+wheel; ★ turning the phone, resizing past 700 | redraw without a jump |
| ★ Edge scroll while moving or dragging; ★ grid scrolled above an opened window (D1290); ★ number pad bringing its cell into view; ★ Tab / arrow keys | grid's own writes |
| ★ Midnight | mark moves, view must not |

**Readers of "where the grid stands":** lit month, corner year, pinned dates and names, desktop bottom bar, month lines, open-bidding outline, which men's rows stand, the drawing engine, ring, and the held mark on an open window's days.

**Windows.** The host's list matches the code's (`WINDOW_PRESS` plus every bit). Way-outs to name separately: ★ a member's Remarks and closed-day windows, the day's list, the posting sheet, the drag window's Pick/Move, the event box's Edit, ⚙'s "Rearrange the grid", and "Discard" on a question over any window (another eater, `AskCard`).

★ **Not in the guard:** Legend (closes only by its shade or button: must not, a press outside is his own); CAT chip pop-up; bell list; **a request's dates**; **"Back ▴"**; foot notes' Undo. See section 5.

## 2. Scenarios, ranked

**Recorder (all fault 1).** From before the press until 3 s after rest, at every animation frame **and** every change to the grid's cells, log: time, grid shown?, drawn months, day headings in view, first day, sideways place, lit month, corner year. Add a video. *Blank* = after the target day first shows, any entry with the grid shown and no drawn day in view, or the first day outside the target month before he touches it. Hold back no scroll events. WebKit: at least 10 repeats a press. Run S5 on `main` too: if the recorder never sees the old blank there, its passes prove nothing.

**Recorder (all fault 2).** Real touch in the browser's own time: lift-to-lift gap, time the window went, what the second tap hit, windows open 1 s later, records and Undo count before and after. State the point and what lies under it. If no grid lies under it, scroll until it does, or record "no grid there".

**S1 · 2 · Request's dates tapped twice.** Saber, Approvals, phone (both engines) and desktop. Use a line mid-screen, so a day comes under the finger. Tap the dates twice, 0.2 s apart; again at 0.4 s; mouse double click.
EXPECTED: grid at the day, ringed, slim bar, no window (D1231; the promise's spirit). DISPROVED: a day's, man's or event window opens. Record window and bar.

**S2 · 2 · "Back ▴" tapped twice.** Continue S1 with a long pending list, scrolled so a line's Approve or Refuse returns under the bar. Double tap Back; mouse double click.
EXPECTED: Approvals back as he left it, nothing decided (D1231, D1421). DISPROVED: pending count, Undo count or a note changes.

**S3 · 1+2 · Bell line, far month.** Saber approves Ranger's leave in FEB; sign out. Ranger, phone WebKit: (a) from Inputs, war not opened this session; (b) war up on OCT; (c) Balances up. Tap the line once; repeat with a double tap.
EXPECTED: ringed day, never blank (D1142, D1449); double tap: RECORD what opens. DISPROVED: blank, no ring, FEB not lit, a window opens.

**S4 · 1 · Approvals pressed as a month lands.** Saber, phone, both engines, normal and slowed 4×. Rest on MAY; press OCT; press Approvals 0, 16, 50, 120, 300 ms after OCT first shows. Wait 0.5 s, then 6 s (hidden drawing starts after 2 s idle); press Grid.
EXPECTED: October drawn from the first frame, lit. DISPROVED: first shown frame striped, another month, drawing drifting to January. Repeat via Balances, and via Inputs and back.

**S5 · 1 · Another period picked while away.** Saber, phone WebKit. Rest far from the landing month. Approvals → JAN-DEC 27 → back to 26 → wait 6 s → Grid. Repeat from Balances. Then with the OIL tracker up (the grid is *not* hidden there), pick the period and close by ✕. Then pick 27 only, and return.
EXPECTED: lands on the period's first open date from today, else today, else its first day (D1177); no blank. DISPROVED: recorder; or the month left before is shown.

**S6 · 1 · Undo from elsewhere, row and day out of view.** Saber. Place LL for a man far down in FEB; go to NOV; open Inputs; Undo. Then Redo from Quals. Then the same change with FEB in view, on the grid. Both sizes.
EXPECTED: first two bring day and row into view, no blank; the third moves nothing (D672). DISPROVED: blank, row under the pinned dates, or any sideways change in the third.

**S7 · 1 · Undo into the other period.** Place leave in JAN-DEC 27; pick 26; rest in JUN; Undo on the grid; then Redo.
EXPECTED: 27 shown at the day (D672), right corner year (D1561). DISPROVED: 26's June place in 27 for a frame after the day shows; wrong year.

**S8 · 1 · A jump that changes the rows.** Phone, both engines. Through the app post a man out from 1 AUG with leave in JUL. Press JUL → SEP → JUL, then APR → MAY (the demo's own leaver). Repeat with "+ SANS" on.
EXPECTED: first of the month clear of the pinned names; right rows; no blank (D1477). DISPROVED: first day not the 1st, row missing or left, days gone after showing.

**S9 · 1 · Groups folded.** Fold all groups but one, then all. Press far months; My leave → a line whose man is in a folded group; unfold.
EXPECTED: jump as ever; folded row not hunted later. DISPROVED: blank; page moves by itself on unfolding.

**S10 · 1 · Two jumps, one after the other.** Phone and desktop just returned to: MAR then OCT 80 ms later; OCT then the same OCT; OCT then a request's dates in FEB; a bell line then a month button within 1 s.
EXPECTED: last ask wins, stays, stays lit (D1477). DISPROVED: ends or passes back to the first after the second shows; ring on a day he left.

**S11 · 1 · January and December.** Both sizes, both periods; JAN, DEC, JAN by button; DEC again within 0.3 s of returning from another page; desktop also 2560 and zoomed out.
EXPECTED: pressed month lit though DEC cannot reach the left edge (D1477); DEC's last day at the right end. DISPROVED: NOV or OCT lit; grid drifts as the year fills.

**S12 · 1 · Desktop, jump while the year fills.** 1536, slowed 4×. View-only Sched → Leave War → press SEP at first paint, touch nothing for 5 s.
EXPECTED: 1 Sep stays at the pinned edge throughout; whole year drawn (`ui-contracts.md`). DISPROVED: first day changes, blank, window restarts, year not whole.

**S13 · 1 · Undrawn month on a very slow page.** S12 at 10×, pressing DEC.
EXPECTED: DEC lit (D1477). DISPROVED: another month lit at rest (suspect D, section 5).

**S14 · 1 · Moving an entry across months.** Saber. Tap an LL → Move → month button to a far undrawn month → land (phone Confirm; desktop click). Again with edge scroll, and leaving to Approvals mid-move.
EXPECTED: month draws, move still on (D262), entry lands on the tapped day; RECORD what Approvals mid-move does. DISPROVED: move dropped by the month press, blank, wrong date.

**S15 · 1 · Phone on its side.** 874×402 touch, both engines (over 700 it draws the whole year). Turn during a jump, after a jump, and back; press FEB and NOV while it fills; Approvals and back.
EXPECTED: same first month, no blank. DISPROVED: month lost at the turn; day creeping under the names.

**S16 · 1 · His own scroll after a jump.** Phone: press OCT; within 0.3 s swipe back; flick across four months; stop. Desktop: drag the bottom bar mid-year; wheel sideways just after a jump.
EXPECTED: his scroll is kept, no snap back. DISPROVED: grid returns to OCT; stripes staying over 1 s after rest.

**S17 · 1 · Zoomed out.** Pinch to smallest (a whole month fits), press months 6 apart; pinch in mid-list; Approvals and back. Desktop Ctrl+wheel out, the same.
EXPECTED and DISPROVED as S11; also the day under the fingers stays there.

**S18 · 1 · Every other road once.** Saber, both sizes, resting in a month at least 5 away: under-manned day (make one by Required figures), My leave line, leave line in another man's window from Balances, "Also" dates, clash line, "+N in …›", 142 → 149 → 142, midnight with the page open.
EXPECTED: per section 1. DISPROVED: recorder. If no clash can be made by hand, say so; don't inject one.

**S19 · 2 · Slow page, page busy at the close.** Phone, 4×, 6×, natural slowness. Day panel ✕; one-day window's LL; drag window's ✕; New period's Create; under-manned day (the last two redraw most). Second tap 0.2 and 0.4 s after the first.
EXPECTED: nothing behind opens. DISPROVED: any window, or a second record. (A second try at 0.9 s at 10× is not a finding.)

**S20 · 2 · Page busy between lift and click.** Same, load falling on the first tap: open the window during the desktop-width year fill (tablet 768 touch) and press its ✕ at once.
EXPECTED / DISPROVED as S19.

**S21 · 2 · Every window's way out, twice.** Phone, normal speed, each window in section 1, each way out (✕, Save, Cancel, Delete, Done, Confirm, Apply, Clear, Discard), 0.2 s gap. Page scrolled so days or pinned dates lie beneath.
EXPECTED: nothing opens. Except: Events list's ✕ may open the bell (D1984). The day panel's › steps twice.

**S22 · 2 · Each hand's way.** On the day panel's ✕ and LL: gaps 80, 200, 400, 550 ms; second tap 20 px and 40 px off; ✕ held 1.2 s then tapped again; three quick taps; two fingers; mouse double click; pen.
EXPECTED: within 0.6 s and close → nothing; a mouse's *single* click on a day at once → opens. RECORD the third tap and the long hold (a second press *lifted* after 0.6 s goes through by the new rule).

**S23 · 2 · What must get through.** Normal and 6×. After a ✕, separately: same spot at 0.8 s; another day at 0.2 s; month button; ⚙; Undo; bell; key (Enter on a focused day); after Escape, the same spot at once; event window closed by tapping the grid, same spot again (D1985); event box closed by a scroll. **Then:** close, wait 10 s, go to another page and back, tap the old spot.
EXPECTED: each works at its *first* press. DISPROVED: any dead tap.

**S24 · 2 · "Show ›".** Phone, Manning folded and out of view; place a bid that turns a row red; tap Show, again at 0.2 s and 0.7 s.
EXPECTED: rows shown; the 0.2 s tap opens nothing, the 0.7 s one works (D1358).

**S25 · 1+2 · Member and viewer.** Ranger: phone S4 without Approvals (Balances, OIL), S5, My leave line; own Remarks window's and closed-day window's ✕ twice; Open for bidding ✕ twice. Then Ranger given **View** of 149 by an admin: its war, months, person window ✕ twice.
EXPECTED: same promises; the viewer changes nothing. DISPROVED: blank, or a window offering a change.

**S26 · 1 · Rest of the page beside a jump.** Phone, page scrolled down so dates are pinned, slim bar up, Rearrange on, then ordinary: press far months.
EXPECTED: pinned dates, pinned names, open outline and month lines match the body in every frame. DISPROVED: pinned dates of another month; outline in the wrong place after settling.

## 3. Plain-user round

*Without the guide first.* **Phone, Saber, about 15 min:** open the war; note where it lands. Look at two other months. Open for bidding: open a month, close. Legend, open, close. Manning, open, fold. Tap a man's name, look, close. Place LL, see the note. Tap a date heading, step two days, close. Approvals: take the dates of one request, look, Back, approve it, Undo, approve again. Balances: find a man, his OIL, close. OIL tab, close. My leave, tap a line. ⚙: Calendar, Events, a counter, each closed. Pick JAN-DEC 27, return. Move one entry to another month. Undo twice, Redo once. Go to Inputs, come back.
**Desktop, Saber:** the same, plus a drag over several days, the bottom bar, Required cells and the panel, Rearrange, New period (created, then used).
**Then look at every other place:** Inputs list and calendar, View-only Sched on that day, Changes, Balances (LVE, days taken), Approvals count; sign in as Ranger: bell line, My leave, his grid. Every stray opening, dead tap, flicker or jump is written down, wanted or not. Reload once: the same leave stands, no extra record.

## 4. Lessons

| Lessons | Carried by |
|---|---|
| 1 | roll-call × S4, S5, S14, S26 |
| 2, 20 | S16, S22 |
| 3 | S14, S24 |
| 4 | S14, S21 (Required panel, person window up) |
| 5, 28 | S1, S6 |
| 6, 7, 21 | his iPhone's look: Safari's order of scroll event and drawing; whether Safari's time on a tap is the finger's; momentum when Approvals is pressed |
| 9, 15 | S26 |
| 10, 46 | S4, S5, S10 |
| 11 | S11 |
| 12 | S18, S21 (person window from three pages) |
| 13, 26 | S17 |
| 14 | S23 |
| 17, 40 | S9, S15 |
| 19 | S21 |
| 22, 30 | recorder; S4's first frame |
| 23, 32 | S23 (D1984, D1985), S5's landing |
| 24 | S26, flicked to the foot |
| 25 | S8, S18 |
| 27 | S1, S2, S24 |
| 29 | S18 midnight |
| 31 | S11, S12 in a real window at 125% |
| 35, 36 | S23 key case |
| 37 | S11, S24 |
| 45, 52 | S6's in-view Undo; S11 pressing the month already shown |
| 47 | S15 |
| 49, 54 | S19, S20, S22 |
| 51 | S10; S22's third tap |
| 55 | S21 Discard |
| 56 | S23 with a window up, months and Undo by keys |
| 57 | S10 same month twice |
| 59, 61 | section 5: closers found by search |
| 60 | S14, S23's last part |

Cannot apply: 8 (no drawing: nothing new to see); 16, 41 (no boxes, focus rings); 18 (no print); 23b, 33 (no new words or layout); 34, 38, 39 (no pinned part changed; S26 looks); 42–44, 50, 53 (no saved-data guard or count); 48 (no posting count; rows in S8); 58, 62 (rights cannot be taken meanwhile today). Past 62: 63 → S19's record count; 66 → S14.

## 5. Negatives and suspected missing call sites

**Suspected, by reading only, not pressed:**
- **A. A request's dates** (`leavewar/ui/ApprovalsPage.tsx`, `openAt`): the grid appears under the finger, but nothing arms a guard. The slim bar only comes *up*, and the Approvals page is not in `WINDOW_PRESS`. S1. The existing browser test waits 650 ms past this moment, so it cannot see it.
- **B. "Back ▴"** (`SlimBar`, same file): the comment calls arming "harmless". The guard eats only grid taps, so the second tap reaches Approvals, where Approve and Refuse stand. S2: a decision never made is worse than a window opened.
- **C. The bell's Leave War line** (`ui/topbits.tsx` → `sync.ts openWarAt`): the list draws no shade, so I read it as outside the app's "answered" eater, and it is not in the grid's guard. S3.
- **D. The pressed month forgotten on a slow page** (`Matrix.tsx measureStrip`): the commit that draws a far month re-reads the view *before* the scroll, and drops the press if over 1 s old. At December on a wide screen another month would light. Older than this change. S13.

**I checked and found nothing to design for, because…**
- *A landing kept while hidden:* on return the view is read first, then the jump runs through the mended door.
- *A jump to a month already drawn:* the view is noted by the jump itself; no redraw can overwrite it earlier.
- *The hidden-grid test:* asks only at place 0 with no width, so a visible grid at January's start is still read.
- *Second tap heard late, a stale old press, another finger's cancel:* each is asked of the press itself. Real browsers still need S19, S20, S22.
- *The guard now stays until the next later click, with no timer:* it lets that click through. S23's last part proves it.
- *Question cards:* their clock moved file, wording unchanged; S21's Discard is enough.
- *Saved data, permissions, OIL, published record:* the change writes none. S19 counts records only because a stray tap could.
- *Second device, another person's change arriving:* cannot happen today.

FINDS (code reading only; the walk must confirm 1 to 3):
FIND 1 | TODAY | Saber (admin) ; Leave War → Approvals, phone ; double tap a pending request's dates where a day of the grid comes under the finger: the second tap is not held and can open that day
FIND 2 | TODAY | Saber (admin) ; Leave War grid with the "Back to Approvals" bar up, a long pending list ; double tap "Back ▴" where a line's Approve or Refuse comes under the finger: the second tap can decide it
FIND 3 | TODAY | Ranger (member) with a Leave War line in his bell ; any page, phone ; bell, double tap the line where a day comes under the finger: the second tap can open what stands there
FIND 4 | NO PRESSES KNOWN | read in `Matrix.tsx measureStrip`: DEC pressed on a desktop while the year fills, the redraw taking over 1 s, may leave NOV or OCT lit | D1477: breaks it
FIND 5 | NOT THE APP | the scenario brief: "a guest is view-only", a role removed by D2239