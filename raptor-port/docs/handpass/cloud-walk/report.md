# Walker 4 of 5: every place it shows, the doors, the member, the phone

- **Commit:** 385f09b7b3798dd376f014b188a96fe0ea80dc26 · **bundle:** index-g2r35yVk.js · thinking=high
- **The app's date:** Mon 13 July 2026, 09:00, GMT+8, clock running (`Etc/GMT-8`). Scenario 10 starts at 23:50 that day.
- **Browsers:** desktop Chrome 159.0.8154.112, 1229 wide; phone WebKit 26.5, 402 wide; phone by touch, Chrome at 402 wide (scenarios 5 and 7).
- **Start and end:** 25 Dec 2026, 10:26 to 10:50 UTC.
- **Order of the steps:** `steps.txt`, every reading as it was read. 318 pictures, all in this folder.

**In short:** the numbers and the first tabs were right everywhere. Two scenarios have a FAIL, neither about a number: by keys, the window that opens is hundreds of Tabs away (7), and the heading's height is not the same in every state on View-only Sched and the Board (8). Eight scenarios pass; in 10, "· Today" is an older matter.

## The world walked

- **Hunter:** the demo already gives him an admin sign-in, so no sign-in was made for him; his row on Admin, Users was read and left alone.
- Saber signed and published Tue, Wed and Thu. Everyone marked all as seen. Then Hunter made 2 changes on Thu and 2 on Fri (a person and a remark each), Saber typed one remark on Tue and added a day note on Sat. Mon and Sun untouched.
- Scenarios 6 and 8 use the same world with 10 more changes by Hunter on Thu and 10 on Fri, and Tue withdrawn.
- This world was made once by the app's own controls and its saved data opened in a fresh browser for each scenario.

**AGREE on it, for Saber** (`fixture-saber-edit`, `fixture-saber-view`): Edit Schedule and the Board: Tue "1 pending", Wed clock, Thu "2 pending" with its dot, Fri "2 new" with OG on the new man's puck, Sat clock. ⓘ: Tue 1 and Thu 2 unpublished edits, Fri 2 new. Gold dots Thu and Fri. Top clock 4. "New to you" 4 lines. View-only Sched: the clock alone on the published days, Fri "2 new". Every change was in "All changes" under "Everything", every time it was read.

## The scenarios

| # | Desktop | Phone | What showed, and pictures |
|---|---|---|---|
| 1. The member | PASS | PASS | Below |
| 2. The doors | PASS | PASS | Below |
| 3. The Board | PASS, one RECORD | PASS, one RECORD | Below |
| 4. Looks | PASS | PASS | Below, with an oddity |
| 5. By finger | does not apply | PASS; the fling in Chrome only | Below |
| 6. The window's views | PASS | PASS | Below |
| 7. By keys | FAIL on one point | FAIL on one point (Chrome at 402) | Below |
| 8. The heading's states | FAIL on height; look and pictures PASS | the same | Below, with the figures |
| 9. Every way it closes | PASS | PASS | Below |
| 10. Past midnight | counts PASS; "· Today" RECORD | the same | Below, and OLDER |

### 1. Ranger on View-only Sched: PASS
- Thu, the issued face: the clock alone. It opens "All changes 7" on "Everything", with Hunter's two unpublished changes listed (`s1-phone-thu-issued`, `s1-phone-thu-issued-window`).
- Thu, the working draft: one count in sight, "2 pending" with its dot. With the dot it opens "New to you 2"; after his Mark the dot goes and it opens "To go out · AL1 2" (`s1-*-thu-draft`, `-thu-draft-window`, `-thu-draft-marked`, `-thu-draft-out`).
- Fri, a draft day: "2 new" opens "New to you 2"; after his Mark, the clock (`s1-*-fri-new`, `-fri-marked`).
- No top clock. No "Read only" line on any of the three tabs, and no foot at all on "All changes".
- After his Marks Saber still has top clock 4, Thu "2 pending" with its dot and Fri "2 new" (`s1-*-saber-after`).

### 2. The doors: PASS, 17 openings with news and 17 after Saber's Mark, on each size
- With news: top clock, "N new", "2 pending" with its dot, and the Board's History on Thu and Fri all open "New to you" with lines in it. "1 pending" without a dot opens "To go out". A day's clock, and History on Mon, Tue, Wed and Sat, open "All changes".
- After Mark: the top clock and every History open "All changes", "2 pending" opens "To go out".
- No door opened an empty "New to you". A second press of the top clock and of History closed the window every time. Pictures `s2-*-news-*` and `s2-*-seen-*`.

### 3. The Board: PASS
- History on Fri (news) opens "New to you 2"; on Wed (none) "All changes 5". The button measured the same both ways: colour, ground, edge and size (`s3-*-fri-board`, `-wed-board`).
- **RECORD, the arrows with the window open:** the Board goes to Sat, the window stays on "Changes · Friday 17/7" (`s3-*-moved-to-sat`). ORDINARY. On the phone this was walked with the window hidden, not with the panel up.
- **RECORD, the slim bar:** it counts what the window is on, not always the week. Opened from the Board on Fri: "History on · 2 entries". With "Week" picked: "History on · 21 entries", the same as the window (`s3-phone-fri-hidden`, `s3-phone-week-hidden`). The order says the strip's count is the week's; if the slim bar is meant, that is so only with "Week" picked. ORDINARY.
- ✓ Done with it open: the Board closes, the window stays, over Edit Schedule (`s3-*-done-with-window`).

### 4. Looks: PASS
- The Original of Thu, on Edit Schedule and on the Board: no "new", no gold dot, no OG, no "To sign"; the top clock stays 4 (`s4-*-look-original`, `s4-*-look-original-board`). Back to live copy: "2 pending" with its dot and "To sign" are back (`s4-*-back-board`, `-back-week`).
- A saved plan (Plan A of Fri, on View-only Sched): no count, no OG; the top clock stays 4; back on the live plan "2 new" and OG return (`s4-*-look-plan`, `-plan-back`).
- **Not walkable as written:** a look at a saved plan on a day with changes pending. A published day offers no such look: View-only Sched lists "Original" and "Working draft" only, and the plans button switches plans. Making "+ Alt Plan" on Thu and Fri moved no number (`s4-*-thu-alt-plan`).
- **Oddity, ORDINARY:** in the look at the Original, Edit Schedule's heading keeps "2 pending" (no dot), while the Board's strip shows no count at all in the same look. Compare `s4-desktop-look-original` with `s4-desktop-look-original-board`.

### 5. The phone by finger: PASS
- Hunter added a third change, low on Fri's page. "3 new" tapped, then each of the three lines: the window shrinks to the slim bar and the change stands in sight. Measured in WebKit: the change at 414 to 442 down the screen, the slim bar from 813, nothing over it. The same in Chrome by touch.
- Show, Hide, a gold dot (its bubble opens, the slim bar stays) and ✕ (the gold dots go with it) all did as they say. A picture 100ms after each tap, and one settled: `s5-phone-*-100ms`, `s5-phone-chrome-*-100ms`.
- The fling, by touch in Chrome: the page went 0 to 3047, its foot, and back to 0; the window did not move and the headings stayed the same (`s5-phone-chrome-flung-to-foot`, `-flung-back`).
- **NOT DONE:** the fling in WebKit, whose driver cannot swipe. For the PC.

### 6. The window's own views: PASS
- Item, Who, a fold, "Affects schedule", "Everything", "Show everything", a day dot and the week: the headings, the top clock and the gold dots never moved. With a day picked, "New to you" and "To go out" count that day.
- "Show everything": a calendar note on Sun gave "No changes on Sunday affect the schedule", then its one line. It added nothing to Sun but the clock (`s6-*-nothing-affects`, `-show-everything`).
- Closed and reopened: the week, by Item, "Affects schedule".
- A 42-line list scrolled to its foot, then another tab, day, choice or grouping: the new list's first line in sight each time (`s6-*-scrolled`, `-scrolled-then-new`).

### 7. By keys: FAIL on one point, the rest PASS
- **FAIL: the window that Enter opens cannot in practice be reached by Tab.** Exact presses: Edit Schedule, the keys on Fri's "2 new", Enter, then Tab. The keys stay on the count, and the window stands after everything else on the page.

| From | Desktop | 402 wide |
|---|---|---|
| Fri's count, Tab | 263 presses | 256 presses |
| Fri's count, Shift+Tab | 680 presses | 664 presses |
| The top clock, Tab | not reached in 900 | not reached in 900 |
| The Board's History, Tab | not reached in 900 | not reached in 900 |

  A mouse gets there in one move. RARE: a scheduler at a desk uses the mouse. I cannot say whether this release brought it or the window was always so. Seen in two separate browsers.
- To go on, the walk put the keys on the window's ✕ itself. From there, all PASS: Tab to the tabs, Enter switches them; the arrows, Home and End move the choice, the keys going with it; "✓ Mark all as seen" by Enter leaves the keys on "New to you"; Escape closes.
- The keys go back where they came from: Fri's count (by then the clock), the top clock, the Board's History, the Board's "2 pending". Escape over the Board leaves the Board open. The focus ring showed throughout (`s7-*`).

### 8. The heading's states: pictures and look PASS, height FAIL
- A picture of each state: `s8-<size>-editsched-*`, `s8-<size>-viewsched-*`, `s8-<size>-board-*`.
- "12 new" has exactly the look of "12 pending": the same ink, ground, edge, corner, letters, padding and height (16).
- **Edit Schedule holds: 70 high on the desktop, 97 on the phone, in all 13 states but a look.** Templates, Unpublish, Publish, the selector and ⓘ keep their places. On the desktop the count stands 96 from the left on a draft and 178 on a published day, because Unpublish comes before it.
- **FAIL, "nothing else moves":** measured twice in fresh browsers.

| Page | Height, desktop | Height, phone | What moves |
|---|---|---|---|
| View-only Sched, not published | 36 | 61 | |
| View-only Sched, published | **41** | **77** | Desktop: every part 2.5 to 3.5 lower, the count and tag further left. Phone: the count and ⓘ 8 lower. The version selector appears with publishing |
| Board, most states | 24 | 51 | |
| Board, published with nothing waiting | **21** | **48** | The selector, ⓘ and Unpublish 1.5 higher on the desktop; Unpublish 1.5 higher on the phone. There is no Publish button to hold the line |
| Edit Schedule, a look at the Original | **39** | **68** | The buttons' line is gone; on the desktop the count moves up beside the tag |
| Board, a look at the Original | **21** | **41** | No count, no ⓘ, no buttons |

  ORDINARY for the first two pages; RARE to notice on the Board, 3 pixels. Whether the approved drawing means these to differ is for the host.
- The line of amendments: 19 to 27 high, one line each time. No day had enough amendments to need a second line.
- **NOT DONE:** fit and wrapping by eye. For the PC.

### 9. Every way it closes: PASS
- From Edit Schedule, View-only Sched and the Board: ✕, Escape, and the top clock or History again. A press elsewhere leaves it open.
- Over ALL AVAIL: Escape closes ALL AVAIL first when it opened last, then Changes; ✕ closes Changes alone when it is on top. Over Traffic and the day details: Escape closes them first and Changes stays (`s9-*-over-allavail`, `-changes-over-allavail`, `-traffic`, `-day-details`). The day details over the phone's Board were not walked.
- Another page, Inputs, another week, signing out: it closes, does not come back, and the next person signs in to no window. Back on the week, the headings are the same.

### 10. Past midnight: the counts PASS
- Left open from 23:50 to 00:10, then closed and reopened, then the page itself opened again: "1 new", "1 pending", "2 pending" with its dot, "2 new" and top clock 5 all held. A change made at 23:50 still reads 13/7 23:50 (`s10-*`).
- **RECORD:** "· Today" stays on Monday through all of it. See OLDER.

## Oddities
- Scenario 4: "2 pending" in a look on Edit Schedule, no count in the same look on the Board.
- On the desktop ALL AVAIL opens on top of the right half of Changes and hides its ✕ and half its tabs until one is moved or closed (`s9-desktop-editsched-over-allavail`). ORDINARY.

## OLDER
- "· Today" is always on Monday 13 July. A fresh browser with the app's date at 14, 16 or 22 July still marks Monday the 13th (`s10-desktop-fresh-*`): the demo week carries the mark in its own data. The two FAIL lines in `steps.txt` under scenario 10 are this.

## Errors
Page errors: none. Console errors: none. Failed requests: none.

## Limits of this walk
- The phone is an emulated screen 402 wide, not a real phone.
- AGREE was read at the end of scenarios 1 to 6, 9 and 10 and after the main steps of 1 and 2, not after every single press. Scenarios 7 and 8 have no AGREE line of their own beyond the readings above.
- The Clean step was done once, before the shared world was made, not before each scenario.

Branch: claude/cloud-walk-595-release-4

END: 10 of 10
