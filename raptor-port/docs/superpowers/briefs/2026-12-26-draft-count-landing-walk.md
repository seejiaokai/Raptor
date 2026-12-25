# [DRAFT-COUNT-HANDOVER]: the walk of where a pressed change lands (chat 598, 26 Dec 26)

One fresh Opus, not a builder. His rulings: D99, D107, D2295, D672 (`grep -h '^| D99 |' .claude/decisions-full/*.md`, the shell). How to walk: `raptor-port/docs/walk-scripts.md` sections 2 to 7. Saber is the demo admin, Hunter the second admin (`ad2`, in `raptor-port/src` or the end-to-end helpers), Ranger a member. Every state by the app's own controls; desktop 1229 and phone 402. Problems living only in the demo's own stored data are not findings (D56). **Known, do not report:** what number "N new" shows after a change is moved, undone or made on another plan; only where the press lands is walked here.

## Walker B: where a pressed change lands

1. The changes window at its opening place and size. On View-only Sched and Edit Schedule, press a change on every day of the week in turn, at the top, middle and foot of the day: a remark, a name, a time, an In-time line, a man, a cancelled jet, a note, an input. After each: is the item wholly in sight, clear of the window, and its ring whole.
2. An item already in plain sight: nothing on the page moves. An item behind the window: the week moves by whole days and rests as a day arrow leaves it; the arrows and the bar at the foot still work after.
3. The window dragged to the left, to the top, made large, made small: the same presses. What cannot be cleared shows as much as it can. The window itself never moves or changes size.
4. The Scheduler Board: the same presses, a Live Checks line, a small window and a large one.
5. A phone: both pages and the Board, the window's bar at the foot; the ring round a remark, a seat, an In-time box; the day before and after stays as a swipe leaves it.
6. The ring goes by itself in under two seconds; a second press ends the first ring; nothing on the page is a different size or place once it has gone. With less motion asked for (`reducedMotion: 'reduce'`): a steady ring that goes.
7. A warning pressed in the warning list, and a line pressed in the pending list: they land as before.
8. Then break it: press twice fast; press and scroll at once; the ALL AVAIL window open too; a very long day; the last day of the week; zoomed on a phone; a wave wider than the phone scrolled sideways first.

## Report, at most 450 words
PASS or FAIL a step, each FAIL with exact presses, its picture, ORDINARY or RARE; what was not reached. The last line: END, n of m.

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
