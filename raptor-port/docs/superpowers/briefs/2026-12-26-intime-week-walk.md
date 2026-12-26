# In-time words and the change of week: the walk (chat 598, 26 Dec 26)

[INTIME-WEEK-STEP-CARET]. Two fresh Opuses, neither a builder, blind to each other. Two blind designers' lists, one a walker. FULL, high risk (saved data).

Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no builder's or reader's report. Rulings, in the shell: `grep -h '^| D4460 |' .claude/decisions-full/*.md`, for each number a step names. Where to click: `raptor-port/docs/find-your-way.md`. How to walk: `raptor-port/docs/walk-scripts.md` sections 3 to 7. Every state by the app's own controls; a script may repeat presses, but open and look at every picture. Problems living only in the demo's own stored data are not findings (D56). Where a step says "by reading", its maker had not pressed it: find out.

**What changed.** Words typed in an In-time box, or in any other box of the schedule that saves when the caret leaves it, are saved into the week and day they were typed on, before the screen moves to another week, whatever moves it. What is SAVED in both weeks is checked, by going back and by a reload, not only the screen.

## Walker A

**Walk scenarios, In-time line and the week change: designer one**

**By reading**
- Lines are saved by day number, wave and line, so Mon 20 Jul's words land on Mon 13 Jul's.
- The day chips' slide changes only the day; the chips show on a desktop only.
- The calendar takes the caret as it opens, so 13 may already be clean.
- `pan.ts` also crosses weeks on an iPhone pull that gives the page no touch. The fix must cover it; no test browser can show it.

**Set-up**
- Saber (admin) unless said. Address `/`, never `?fresh=1`.
- Demo, WAVE 1: Mon 13 Jul has VL 09:40H, RU 10:40H. Mon 20 Jul has VL 05:40H, RU 05:40H.
- **HOLD** = Edit Schedule, Mon 20 Jul, VL's line, select all, type `VL IN TIME 0530`, caret left in.
- **BACK** = one rightward finger swipe on a bare part of the day, lands Sun 19 Jul.
- **BOTH** = read Mon 13 and Mon 20 on screen, reload, read again, and read the saved rows.
- Swipes: real touch in Chrome, finger resting about 90 ms before the lift, in a new tab (a swipe back can leave the app: known, SCHED-PRESS-ODDITIES 6).

**Ranked**

1. **Phone. One swipe back.** HOLD, BACK. BOTH: Mon 20 VL `VL IN TIME 05:30`, its RU line unchanged; Mon 13 still 09:40H and 10:40H. *The job's rule.*

2. **Phone. Held, nothing typed.** Change Mon 20's RU line, Undo, tap VL's line, type nothing, BACK. BOTH: nothing changed. No history line; Redo still lit and works. *A box merely held is no change.*

3. **Phone. The long way forward.** Mon 13: type `VL IN TIME 0900` in VL's line, swipe day by day to Sun 19, then once more. On the way: caret still in, nothing saved. BOTH: Mon 13 has 09:00; Mon 20 still 05:40H twice. *Caret kept as today; saved only at the crossing.*

4. **Phone. A line the other week lacks.**
   - (a) Mon 20: **+ In-time**, type `RU IN TIME 0545` in the third line, BACK.
   - (b) Mon 13, WAVE 2, RU's line: retype `RU IN TIME 1600`, swipe forward past Sunday (Mon 20's WAVE 2 has one line).
   
   Words saved where typed, never dropped; no line added elsewhere.

5. **Phone. Two in one box.** HOLD with `VL IN TIME 0530 RU IN TIME 0545`, BACK. Again with the two on separate rows. Mon 20 gets two lines, the old RU line under them; Mon 13 still has two. All changes shows them joined by " / ". *D4444, D4318, D4406.*

6. **Phone. Emptied box.** Clear VL's line on Mon 20, BACK. Only that line goes, RU's stays; Mon 13 keeps both. Undo brings it back on Mon 20.

7. **Phone. Published days.** Sign and publish Mon 13 and Mon 20 (`publish-day`). HOLD, BACK. Mon 20: "1 pending", four names cleared, **Publish AL1** offered; View-only Sched still 05:40H. Mon 13: nothing pending, names kept. Repeat with nothing typed: neither pends. *D103.*

8. **Phone. Every other box.** On Mon 20, one at a time, then BACK:
   - first jet's remark `1B: BFM-4` to `BFM-9`;
   - VL's take-off 08:40 to `0845`, its callsign, area, area time, typed stores;
   - a day note; a Common Programme time;
   - an input's time in its row;
   - the wave title typed `SC`.
   
   Mon 20 alone changes. Mon 13 keeps `1B: BFM-6`, 12:40 and a flying WAVE 1. An untouched area box stays worked out by the app. *D4459 for the title.*

9. **Phone. A week never opened.** Mon 13: type `VL IN TIME 0900`, swipe back to Sun 12 Jul. Mon 13 saved. The week of 6 Jul stays blank, no saved row, no console error (its Monday has no wave). Return: 09:00 stands.

10. **Phone. Undo and Redo across weeks.** Change Mon 13's RU line; go to Mon 20; HOLD, BACK. Undo: the view goes to Mon 20, VL 05:40H. Undo again: to Mon 13, RU back. Redo twice: each on its own week. Then HOLD and press Undo, caret in: only the held words go. One change, one step. *D148.*

11. **Desktop. The board's chip slide.** Board, Mon 13, type `VL IN TIME 0900`. Press **Mon 13**, slide to **Thu 16**, lift. Mon 13 saved; Thu 16 draws its own two 09:45H lines, nothing left of Monday. Next-week arrow: Thu 23 keeps 04:30H. Repeat sliding Mon to Tue to Mon, to empty Sat 18, quick and slow, and from a take-off box.

12. **Phone. Swipes that do not cross.** HOLD, then: a 15 px sideways nudge; a scroll down; a sideways scroll inside the wave; Mon to Tue and back. Caret, keys and words stay; nothing saved, no Undo step. Escape then restores 05:40H. Half typed `RU IN TIME 10:0`, then BACK: saved so on Mon 20, with its red note. *D4405.*

13. **Desktop. The calendar by the keys.** Edit Schedule, then the board: HOLD, open **Jump to a date**, arrows to 14 Jul, Enter. Repeat to 23 Jul (same week) and with **Today** (a week never opened). BOTH; the right day opens; no error.

14. **Phone. A saved plan.** Board, Mon 20: **Live working copy ▾**, **+ Alt Plan**; close. HOLD, BACK. Only the plan in use on Mon 20 has 05:30; the other plan keeps 05:40H, Mon 13 untouched. Then look at the other plan: its lines take no caret, and BACK changes nothing.

15. **Phone. Back and forth at once.** HOLD, BACK, then forward before the slide settles; also a quick flick and a curling thumb. Mon 20 shows 05:30 on arrival, saved once, one history line. Compare the slide, frame by frame, with no box held: no jump, no flash of the old line, day at rest in place, keys gone, page not left scrolled or lifted.

16. **Both sizes, iPhone WebKit taps. The mended buttons.** HOLD, then each: calendar and a date; desktop week buttons; the greyed next-week day beside Sunday; board day arrow past Monday; board week arrow. First press works, words on Mon 20. Press and slide off: caret stays, nothing saved. *D4408.*

17. **Phone. The bell's list open.** HOLD, press the bell (caret stays), swipe back on the week beside the list. BOTH, as in 1. Again, press a line in the list instead: words saved on Mon 20 before the page changes. *D4258.*

18. **Both. Who may not edit, and typed back.**
   - Ranger (member), View-only Sched: tap the 05:40H line, BACK. No caret, no change, no Edit Schedule.
   - Saber, desktop: HOLD, press **SABER · ADMIN**: saved, then member view; change week; nothing more changes.
   - Saber, phone: HOLD, retype the exact old line, BACK: no history line, no Undo step.

**Read after 1, 3, 7 and 10:** All changes has one line, by Saber, under the day typed on; none under the other week.

**Lessons (§7.11):** 1 (states: 2, 7, 12, 14), 2 and 20 (speeds, frames: 11, 15), 4 (behind an open list: 17), 10 (hidden week changed, then returned to: 9, 10), 16 (same value: 2, 18), 25 (where a person can put it: 4, 8), 28 (a script's tap must not scroll first: all phone steps), 7 and 21 (only his phone). The rest concern layout, print, pinch, colour or wording, untouched here.

**Only his iPhone can show:** a swipe Safari hides from the page; the keys folding during the slide; autocorrect finishing a word at the crossing.

## Walker B

**Eighteen scenarios, ranked by the code. Nothing was pressed or run.**

All: Saber (admin), Edit Schedule, unless said. "Phone swipe" = touch in Chrome, 402 wide, starting on bare day card, not inside a wave's sideways-scrolling block.

**Check both weeks** = go back by the week button and read the line in each week; clock → All changes → Everything in each; reload, read again. A swipe back lands on Sunday, so a spoiled Monday is out of sight.

Demo lines, WAVE 1 Monday: 20 Jul `0540H…VL`, `0540H…RU`; 13 Jul `0940H…VL`, `1040H…RU`. Weeks of 6 and 27 Jul are blank.

1. **Typed, swipe back** (phone). Mon 20 Jul: replace VL's line with `VL IN TIME 0500`, caret in, swipe right. Check both. 20 Jul has 05:00, VL bold; 13 Jul still 09:40 (the rule; D4460). Repeat as a slow drag, a quick flick, and starting on the line itself. Known trap: Chrome left the app for the browser's previous page here; report it if so, and whether the words were saved.

2. **Held, nothing typed** (phone). Tap into the same line, type nothing, swipe right. Repeat in VL's area-time cell (it shows a worked-out window, never typed). Nothing changes in either week: no history line, no "pending". By reading, today the box's old words are compared with the other week's and written.

3. **Into a week never opened** (phone). Mon 13 Jul: type `VL IN TIME 0900`, swipe right to 6 Jul, which has no waves. Saved on 13 Jul; 6 Jul stays blank, no error, the page still works. Then from 6 Jul swipe back.

4. **Sunday's duty, forwards** (phone). Sun 19 Jul: type SDO start `0900`, swipe left. 19 Jul 09:00; Sun 26 Jul, the same duty, still 08:00. Repeat with the day's first note.

5. **Caret left behind** (phone). Type in Mon 13 Jul's VL line, swipe day by day to Sunday, then on to 20 Jul. Saved on 13 Jul; 20 Jul still 05:40.

6. **Title half-way to a standby wave** (phone). Mon 20 Jul: type `SC` over WAVE 1, swipe right. 20 Jul turns STANDALONE, its lines hidden (D4459); 13 Jul's WAVE 1 still flies, lines there. Then callsign VL → `UR`, and take-off → `0900`, each the same way.

7. **Both Mondays published** (phone). Sign and publish Mon 13 and Mon 20 Jul. Type in 20 Jul's VL line, swipe right. "1 pending" on 20 Jul only; 13 Jul says no changes to publish, its four names standing. Go back, retype the exact old line, swipe again: 20 Jul has nothing pending (D98).

8. **Undo and Redo after the swipe** (phone). After 1, on 13 Jul's week, press Undo once: 20 Jul's Monday comes into view with 05:40 (D672); 13 Jul untouched. Redo: 05:00. One press each, never two. Repeat with the caret first put in a box of 13 Jul, nothing typed.

9. **What was typed, by kind** (phone, each then a swipe right from Mon 20 Jul).
   a. `VL IN TIME 0900 RU IN TIME 1000` becomes two lines on 20 Jul only (D4444).
   b. The line emptied: it goes from 20 Jul only.
   c. Typed, then typed back: no history line.
   d. Half a time, `10:0`: kept as typed, red note on 20 Jul only (D4462).

   History: one line each, under 20 Jul, Saber's name, old → new.

10. **Two weeks in one breath** (phone). Type on Mon 27 Jul after adding a wave and "+ In-time"; swipe right, then at once keep swiping to cross 20 Jul's Monday too. Saved on 27 Jul once; 20 and 13 Jul untouched; no box in the arriving week holds the caret.

11. **The day strip slid on the Scheduler Board** (desktop, mouse and touch; phones have no dots). Open Mon 20 Jul's board, type in VL's line, press on "Mon", slide to "Wed", release. The words are on Monday; Wednesday's lines unchanged; the body under the heading is Wednesday's, not Monday's. Slide back, then press the week's ‹ arrow: 13 Jul untouched. Repeat with a take-off box and a remark.

12. **The pale next week** (desktop, mouse and touch). Scroll to Sunday; keep the caret in Mon 13 Jul's line with words typed; press a pale day of "Next week: click a day to load it" (it is no button, so the 23 Dec cure does not cover it). Saved on 13 Jul; 20 Jul unchanged; one press loads the week. Repeat after typing two rows with Shift+Enter, switching to another window and back, then pressing: both rows arrive.

13. **The calendar by keys** (desktop, week and board). Type in Mon 20 Jul's line, Tab to the calendar button, Enter, arrows to 13 Jul, Enter. Then with the calendar open, Tab and Shift+Tab out of it: if a schedule box behind takes the caret, type there and choose a date by keys, mouse and touch. Every word stays in the week it was typed on.

14. **An open list carried over** (phone). Mon 20 Jul: press **C** on VL's first jet, swipe right with the list up, press TPOD. Repeat with **+ Wave** → Flying wave. Nothing may be written on 13 Jul. By reading, only a tap elsewhere or a page change closes these lists.

15. **Two plans** (phone). Mon 20 Jul's board: Live working copy ▾ → + Alt Plan → ✓ Done. Type in VL's line, swipe right. The plan in use has the words; the other still says 05:40; 13 Jul gains no plan. Look at the other plan: it cannot be typed in, and swiping away writes nothing.

16. **A line just made** (phone, then the board on desktop). Mon 20 Jul: + In-time, the caret lands in the new line, type nothing, swipe right (board: the week's ‹). The line stays on 20 Jul once; 13 Jul still has two.

17. **What must not change** (phone, desktop). Words typed, then: a swipe within the week, a short pull at Monday that does not cross, an up-and-down scroll, a sideways scroll inside a wave, a wheel pan. The caret and unsaved words stay as before the job. Trace a crossing frame by frame with and without a held box: same slide, no jump of the page, Sunday lands in place.

18. **Buttons and the member** (both).
   - Saber: type, then use week chip, ‹ ›, board day and week arrows, Undo, Logout. Saved in the right week, one press each.
   - Ranger (member): View-only Sched, tap an In-time line, swipe across weeks and back. No caret, no change, no history line.

**Lessons (§7.11):**
- 2 and 20: every speed of swipe, 1 and 10.
- 3: damage out of sight, "check both".
- 6, 7 and 21: only his iPhone shows the keyboard folding and the swipe Safari does not report to the page. Put these on his look card.
- 14: the boxes were found by searching the code.
- 22: read what is drawn.
- 25: a made wave and line, 10 and 16.
- 28: prove a list opened before pressing in it.
19. Then break it: ten changes of week by different ways in any order, words half typed each time; the last button pressed after each change of day, week, plan and page; then every line of both weeks read against what was typed.

## Report, at most 500 words
PASS or FAIL a step, each FAIL with exact presses, its picture, ORDINARY or RARE, and whether the live app does the same; what was not reached. The last line: END, n of m.

## How a cloud walker works

A live walk, not a bug check of its own: write no project records. Never stop to ask. Send no notification. Use no connector (Gmail or any other), only the repository and the browser. You are a fresh walker: you did not build this. Read no HANDOFF.md, no evidence sheet in raptor-port/docs/handpass/, no build order, no reader's report and no other walker's report.

1. On the commit you were given: print git rev-parse HEAD and the thinking= line. From raptor-port/: npm run pc -- ci, then npm run build; print the bundle's name from dist/index.html.
2. Read this file whole, the rulings your steps name, and raptor-port/docs/walk-scripts.md sections 2 to 7. Paths on D: and its ports do not exist here.
3. Write your own scripts, small ones, a step at a time; open and look at every picture before you call a step PASS.
4. The clock at UTC+08:00: timezoneId 'Etc/GMT-8' (the minus sign is right), Monday 13 July 2026 09:00; print the date the app shows.
5. Serve the build in the background: npx vite preview --port 4610 --strictPort. Sign in with the demo accounts in raptor-port/e2e/app.ts; never print a password. Desktop browser: the installed one, executablePath '/usr/bin/google-chrome'. Phone: in raptor-port, with PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD unset, npx playwright install webkit, then npx playwright install-deps webkit. Start each browser script with node --import=file://<raptor-port>/scripts/pc-browser.mjs ; close every browser from inside it, never kill -9. A drag, swipe or pinch by finger: touch in the installed Chrome (Input.dispatchTouchEvent); if it does not work, NOT DONE, for the PC.
6. Fit, wrapping and exact looks: NOT DONE, left for the PC. The live app, for a comparison: https://seejiaokai.github.io/Raptor/ .
7. Every FAIL is repeated once from a fresh browser before it is reported, with a word on whether the live app does the same after the same presses. When a step fails, ask why and click further in.
8. Push to the branch this session was given or, if none, to the one your task names, a new one, never another: a folder raptor-port/docs/handpass/cloud-walk/ with report.md, steps.txt, your scripts and EVERY picture. Push once when half done and again at the end. No pull request, never main. The repository is public: before each push look through the report, the steps and the pictures for personal details, tokens, environment values (the thinking= line is fine) or place names.
9. The report, at most 500 words: commit, bundle, the app's date, browser versions, no model name, the thinking= line, start and end times, every check PASS / FAIL / NOT DONE with its picture, exact presses for each FAIL, ORDINARY or RARE, the number of pictures, the branch, and a last line "END: <done> of <planned>".
