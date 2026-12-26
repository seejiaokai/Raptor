# Words typed on one week, shown on another: the walk of the redesign (chat 598, 26 Dec 26)

[INTIME-WEEK-STEP-CARET]. One fresh Opus, neither the builder nor an earlier walker. High risk (what is saved, and what is shown of it).

Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no redesign note, no builder's or reader's report. Rulings, in the shell: `grep -h '^| D4408 |' .claude/decisions-full/*.md`, then D4460, D4459, D4444, D98, D103. Where to click: `raptor-port/docs/find-your-way.md`. How to walk: `raptor-port/docs/walk-scripts.md` sections 3 to 7. Every state by the app's own controls; a script may repeat presses, but open and look at every picture. Problems living only in the demo's own stored data are not findings (D56).

**What changed.** (1) A box still held when the week changes is left first: its words are saved in the week they were typed on. (2) The week come to never shows them: a part of the page that was typed in is drawn again even where both weeks read alike.
**Known, do not report:** a list or menu left open across a swipe acts on the week come to; a slide along the board's day chips with an In-time, area or stores box held leaves the old day's lines under the new heading; a swipe back from the foot of a long Monday lands on a blank screen; the bell's press leaves the box and saves.

**How.** Saber, the demo admin. Clock Mon 13 July 2026 09:00, UTC+08:00. Phone 402 by 874 with real touches in Chrome, taps in WebKit; desktop 1536 and 1229. **After every change of week read three things:** what the box shows on the week come to, what is saved there (the Scheduler Board, then a reload), and the week left.

## Walker

1. Phone, Edit Schedule, Sunday 19 July, the SDO row's start, type 0900, swipe on; Sunday 26 July reads 08:00, Sunday 19 July 09:00. The other way too: typed on 26 July, swiped back.
2. The same with an end time, a remark, the day's first note, a ground row's title, a sim row's time, a take-off, a store, an area time, each on two weeks that read alike there. Where the demo's weeks differ, first make them alike by typing the same words on both.
3. An In-time line that reads the same in both weeks: typed over, a second line added with Shift+Enter, a line emptied. Swipe. The other week keeps its own lines, no more and no fewer.
4. A brief or rally box: tap it so that its suggested time is placed, then swipe with the caret in it.
5. Desktop, the same boxes, by the week arrows, a week button, Today, a date in the calendar, next week's pale day.
6. The Scheduler Board, Sunday 19 July, the SDO row's start typed, the week's arrow; the day arrow past Sunday; back again.
7. Typed and then nothing saved: a refused time ("99"), Escape, typed and deleted back; then swipe, and separately then change another box of that day. No history line, no Undo step, nothing "pending", and the words right.
8. A box typed in, then a press on a name in the same section that starts a drag, by mouse and by a finger: the drag starts and lands as ever.
9. Undo and Redo after a swipe with a box typed in: each step in its own week, the page showing what is saved.
10. Two plans; a published day (1 pending only in the week left); switch to View-only Sched and back.
11. Type in one box, tap straight into a second box of the same section, type, swipe: both saved in the week left, neither shown on the other; while typing in the second, its caret and the phone's keys never jump.
12. The slide itself: where the day comes to rest, no hop, no flicker of the typed words; ten quick swipes with a box held each time.
13. Ordinary editing for five minutes on each size, no change of week: times, notes, In-time lines, drags, sorts. Nothing drawn late, no box losing its caret.
14. Then break it: any ten orders of your own of typing, swiping, Undo, plans and the board.

## Report, at most 500 words
PASS or FAIL a step, each FAIL with exact presses, its picture, ORDINARY or RARE, and whether a build of `main` (9596a2275) does the same; what was not reached. The last line: END, n of m.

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
