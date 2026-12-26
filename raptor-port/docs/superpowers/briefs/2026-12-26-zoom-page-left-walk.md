# A page left in the middle of a zoom: the walk (chat 598, 26 Dec 26)

[PINCH-PAGE-LEFT]. One fresh Opus, not the builder. Two blind designers' lists: walk the first whole, then what the second adds; do not repeat a step both have. WALK, low risk.

Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no builder's or reader's report. Rulings, in the shell: `grep -h '^| D4460 |' .claude/decisions-full/*.md`, for each number a step names. Where to click: `raptor-port/docs/find-your-way.md`. How to walk: `raptor-port/docs/walk-scripts.md` sections 3 to 7. Every state by the app's own controls; a script may repeat presses, but open and look at every picture. Problems living only in the demo's own stored data are not findings (D56). Where a step says "by reading", its maker had not pressed it: find out.

**What changed.** On the Leave War grid (Approvals and Balances taking its place included), a zoom still unfinished when the grid is hidden is dropped there and then: the page gone to opens at its top, and coming back the grid stands as it did before that zoom, on the same days, at the same height. Quals, the Scheduler Board, Balances and the OIL tab were found not to have the fault and were not changed: press each once, no more. Late in the year matters: also start from November, at 1100, 1440 and 1536 wide. Ordinary zooming is as before.
**Known, older, say only whether it is still so:** on the Leave War grid, Ctrl+scroll and then a month button within a fifth of a second: the press is lost and the grid stays on its month, zoomed.

## Walker

### List one

**For every scenario**
- Ctrl+scroll exists only on the Leave War grid and OIL. Quals, the board and Balances zoom by phone pinch only.
- Only Ctrl+scroll has the 0.2s tail; a pinch finishes at the lift. On a phone, leave with two fingers still down (third touch; if it presses nothing, a mouse click, and say so), then lift.
- Script the last notch and the press together. Prove the zoom was still pending (grid: `.lw-pinching`).
- Control: repeat after a one-second wait; that zoom must finish and be kept as today.
- Measure where one day and one name stand on screen, not the zoom figure.
- The app has no Back of its own.

Admin unless stated.

**1. Leave War, part-way down (desktop 1536, 2560).** Scroll half-way down, dates pinned. Ctrl+scroll OUT mid-grid, press Inputs at once, wait 3s, press Leave War. See: same size, same name at the same height, same day at the left. Why: zooming out scrolls the page itself, and the Leave War remembers that mid-zoom height; undoing only the size returns him to the wrong row.

**2. The page gone to (desktop).** Pointer low on the grid, Ctrl+scroll, press Inputs, scroll down at once without Ctrl. Repeat to View-only Sched and Quals. See: the new page never jumps back up, trace every frame for half a second.

**3. Pinned parts on return (desktop).** Scroll to DEC, part-way down, dates open for bidding. Ctrl+scroll IN, leave, wait 3s, return by the page name; again by the bell's Leave War line. See, on the first frame and after scrolling: pinned dates over their columns, month lines and open-dates outline on their days, nothing showing through, right month lit. By the bell, its day is in sight. Then zoom, sign out, sign in as a member: normal size.

**4. The Leave War's own tabs (desktop).** Ctrl+scroll part-way down, press Approvals at once, then Grid. Repeat with Balances. Repeat from Approvals: tap a request's dates, zoom, press "Back". See: the page gone to in its proper place; the grid as in 1. Why: the grid is hidden though the Leave War is still the page.

**5. OIL (desktop).** Scroll the OIL list down and sideways, Ctrl+scroll. (a) Press ✕ at once: the grid is unmoved. (b) Press Inputs, return: same list place and size. (c) Zoom the grid, press OIL at once: OIL unmoved; close it: grid whole, nothing half-stretched. (d) Open OIL from Balances, zoom, ✕: Balances as left.

**6. Two zooms (desktop).** Zoom out, wait a second, zoom out again, leave at once. Return: the first zoom kept, only the second dropped. Then zoom immediately: smooth, both limits still reached. Also leave and return inside 0.2s: one whole state, never half.

**7. Staying on the page (desktop).** Ctrl+scroll, then at once: a month button; another period in VIEW; the bell; MY LEAVE; your own name (member view). See: the zoom finishes normally, windows open in place, and the month pressed stays shown.

**8. Quals and the Leave War, mid-pinch (phone).** Part-way down, pinch, fingers drifting, leave by ☰ and a page name, lift, return. Leave War: as in 1. Quals: normal size at its top, because leaving Quals always resets it (D1110). That is not a fault. Heading row and names line up; one finger scrolls; the page itself is never zoomed.

**9. The board's desktop layout (phone).** Pinch and lift; next day: zoom kept. Pinch again, press the day arrow while holding, lift: new day whole, bar its own size. Pinch, ✓ Done while holding, lift: the week stands where it was. Reopen: today's size (D1109).

**10. Balances (phone).** Half-way down, pinch and lift. Press an OIL figure, ✕: same place and zoom (D1503). Pinch, press Days taken while holding, lift: headings and names held, no blank strip. Pinch, leave the Leave War while holding, lift, return: the grid, unmoved.

**Lessons (7.11):** 2, 10, 11, 12, 13, 15, 20, 21, 26. Not provable here: his iPhone's bounce and folding toolbar (24).

Read from code only; nothing was pressed. FIND 1 is older than this job: the zoom's finish scrolls the grid back to the day under the pointer.

### List two

**ZOOM WALK, DESIGNER TWO (from the code; nothing run)**

**Code facts**
- Ctrl+scroll zooms only the Leave War grid and the OIL tab. Quals, the Board and Balances zoom by pinch only.
- The Leave War stays mounted when left, keeping its old measurements, so "has no size" does not prove it is hidden. The other four pages are removed.

**Leaving in time (desktop):** focus the control first (Tab), rest the pointer on the grid, Ctrl+scroll, press Enter within 0.15s. Confirm the zoom was unfinished. Wait 1s, then measure.
**Phone (375 wide):** hold two real touches, press the control by script, then lift. A third finger may not press; say so.
**Measure:** zoom, page scroll, the day and row under the pointer, console errors. Run each on the build before too.

Signed in: demo admin, unless said.

1. **Lands on a scrolled page (both).** Leave War, 1,400px down, JUN. Ctrl+scroll out, Enter on Quals. Repeat zooming in, and to Inputs, Help, Admin. *See:* each opens at its top and stays there. Quals and Inputs stand before the Leave War in the page, Help and Admin after, so the stray scroll may go opposite ways.

2. **Back to Approvals (both).** Approvals, scroll down, tap a request's dates (the grid shows, "Back ▴" at its foot). Zoom the grid, press Back ▴ at once. *See:* Approvals at the same line, not jumped up. Then again through the Balances tab.

3. **Coming back part-way down (both).** As 1, zooming out, then Leave War again. *See:* zoom, page scroll, day and row exactly as before the unfinished step. The page itself scrolls during a zoom, so the zoom may be right and the place wrong. Dates row pinned in every frame; month lines and open-dates outline on their days.

4. **Fingers still moving after leaving (phone).** Leave War 1,400px down, start a pinch, go to Quals, keep both fingers moving, lift. *See:* Quals never moves, during or after. Stopping only the final step would miss this.

5. **Ordinary zoom on all five (both).** Leave War and OIL by Ctrl+scroll and pinch; Quals, Balances and the Board's desktop layout by pinch. Open OIL from the grid, Balances and Approvals. One notch, then a long zoom to each limit, part-way down, fingers drifting. *See:* the zoom stays after 1s and the spot stays under the fingers. A wrong "is it on screen?" test would undo every zoom on one page.

6. **Two zooms, second unfinished (both).** Zoom out, let it settle; zoom again, leave, return. *See:* the first zoom kept, only the second dropped. Zoom again at once: it starts cleanly, nothing stretched, hidden or unpinned.

7. **Away and back inside 0.2s (desktop).** Ctrl+scroll, Enter on Quals, straight back. *See:* the old zoom or the finished one, whole; never stretched, never at another month.

8. **A window over the grid (both).** Zoom, then at once: OIL, the bell, MY LEAVE, ⚙. Close each. *See:* the window still, the grid behind whole and at its place. In OIL opened from zoomed Balances: Ctrl+scroll, then ✕, and again with Escape. *See:* Balances with the same view, zoom and place (D1503).

9. **Month, period, day or view changed mid-zoom (both).** Leave War: press AUG, scroll to MAR, Ctrl+scroll, Enter on AUG (still focused). *See:* AUG stays. Also: another VIEW period; Balances ↔ Days taken; Board day arrow (zoom kept until ✓ Done, D1109), then ✓ Done mid-pinch, reopen: normal size.

10. **Sign-out and turning (both).** Zoom, sign out at once; sign in as the member, open Leave War. *See:* the sign-in card still, the grid at opening size, no errors. Phone: turn it mid-pinch on each page; nothing stays stretched. Quals: zoom, leave, return: normal size (D1110).

**Lessons (7.11):** 1 and 12 (5, 8); 2 and 20 (4, 6, 7); 10 (2, 3, 9); 11 (3, 9: also at 1536 and 2560 wide); 13, 15 and 26 (3, 5); 19 (8). 6 and 21: test touches do not prove his iPhone; name it under "Not checked".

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
