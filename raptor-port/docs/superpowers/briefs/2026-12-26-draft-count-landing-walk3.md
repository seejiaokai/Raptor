# [DRAFT-COUNT-HANDOVER]: the walk of the landing's third build (chat 598, 26 Dec 26)

One fresh Opus, neither the builder nor an earlier walker. His rulings: D99, D107, D167, D672, D1780, D2295 (`grep -h '^| D99 |' .claude/decisions-full/*.md`, the shell). Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no note named "landing-redesign", no report. How to walk: `raptor-port/docs/walk-scripts.md` sections 2 to 7. Saber is the demo admin, Ranger a member. Every state by the app's own controls; desktop 1229 and 1536, phone 402 in both browsers. Problems living only in the demo's own stored data are not findings (D56). Build `main` (9596a2275) too and give it the same presses.

**What it should do.** History on, the changes window open, a press on one of its lines brings the change in sight, clear of the window and the bars, its ring whole, and it is STILL there a second later. In sight already: nothing moves. A line no place can show whole shows its START, about its first 240 pixels: judge such a line by its start. The window never moves. On a phone a crew list pulled out goes back to its tab at the press. Now and then the page moves a second time, a moment after the first: say how often you saw it, and whether it looks like a fault.
**Known, do not report:** what number "N new" shows; on a desktop's Board a hidden warning's own line landing behind the window; the phone Board's very last rows part under the bar; the far end of an In-time line on the Board under the window; a window dragged close under the top bar cutting 1 to 3 pixels of a day note's ring.

## Walker

1. **Phone, the Board, ⋯, Desktop layout**, the board at its left, its middle and swiped right to the crew list; the page at its top, middle and foot; pinched smaller, normal and larger. At each: a remark, a front seat, a take-off, an In-time line, a ground remark, a day note, a duty. Then the ordinary phone layout.
2. **Phone, the crew list pulled out** on Edit Schedule and the Board, a man picked in it and not: a line pressed. The list goes, the change shows, and pulling it out again works, the man still pickable.
3. **Desktop, quick presses:** pairs of lines 60 to 500 ms apart, on the Board, Edit Schedule, View-only Sched; a line at once after a day arrow, after a swipe or a wheel turn, after changing week.
4. **His own hand:** right after a press, scroll the other way, by wheel, by finger, by dragging the foot bar; click a box and type; press a day arrow; close the window; change page. The page must obey him and never pull back to the change.
5. **Scheduler Board, 1229 and 1536, Wednesday, WAVE 1 In-time**, from in sight, from the foot, from the top: the ring's top and left whole, the wave's title in sight.
6. **Every line of All changes and Everything**, in order and in reverse, three pages, at 1229 and on the phone; View-only as a member too. None worse than `main`.
7. **The window** at the left edge under the bar, the middle, the foot, small and large (about 640 by 675), ten lines each, day notes and the widest lines among them.
8. **Something else open over the schedule:** ALL AVAIL, the Traffic window, a day's details, a stores list, a passing note, the bell: a line pressed, the change clear of it or as on `main`.
9. **Warnings and pending lines** pressed, from the warning list and from "To go out", desktop and phone: as on `main` or better; on the phone's Desktop layout a hidden warning's line goes across.
10. **After a landing** everything works: day arrows count from where it rests, the foot bar, a drag, typing in the pressed box, Undo, Hide and Show the window, the History bubble beside its box. Less motion on; the display at 125%.
11. Then break it: at least ten orders of your own, most of them ordinary, a busy scheduler with History on.

## Report, at most 450 words
PASS or FAIL a step, each FAIL with exact presses, its picture, ORDINARY or RARE, and what `main` does; what was not reached. The last line: END, n of m.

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
