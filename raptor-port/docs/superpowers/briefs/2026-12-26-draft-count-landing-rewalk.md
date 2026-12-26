# [DRAFT-COUNT-HANDOVER]: the walk of the redesigned landing (chat 598, 26 Dec 26)

One fresh Opus, neither the builder nor an earlier walker. His rulings: D99, D107, D167, D672, D2295 (`grep -h '^| D99 |' .claude/decisions-full/*.md`, the shell). Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no redesign note, no report. How to walk: `raptor-port/docs/walk-scripts.md` sections 2 to 7. Saber is the demo admin, Ranger a member. Every state by the app's own controls; desktop 1229 and 1536, phone 402 in both browsers. Problems living only in the demo's own stored data are not findings (D56). Build `main` (9596a2275) too and give it the same presses.

**What it should do.** History on, the changes window open, a press on one of its lines brings the change in sight, clear of the window and the bars, with its ring whole. In sight already: nothing moves. A line that no place can show whole (as wide as the board, or under a large window) shows its START, about its first 240 pixels, ring's leading corner whole, with air about it: judge such a line by its start, never by how much of it shows. The window itself never moves.
**Known, do not report:** what number "N new" shows; a hidden warning's own line landing behind the window; the Board's very last rows on a phone part under the bar; the far end of a line that cannot be shown whole.

## Walker

1. **Scheduler Board, 1229 and 1536, Wednesday, All changes, WAVE 1 In-time** changed: pressed as the Board opens (in sight: nothing moves), then from the foot of the Board and from its top. The ring's top and left whole, the wave's title in sight. The same for Wave 2, a night wave, a line at the Board's very top and very foot.
2. **Phone, the Board, ⋯, Desktop layout**: press a remark, a front seat, a take-off, an In-time line, from left and from right. It comes across; the ring whole. Then the ordinary phone layout again.
3. Every line of All changes pressed in turn, twice, in list order and in reverse, on the Board and on Edit Schedule, at 1229 and on the phone; View-only Sched too, admin and member. Each beside `main`: none worse. At least 12 kinds of change (row, seat, time, remark, note, In-time, area, stores, traffic, duty, sim, input, cancel).
4. The window dragged to the left, the middle, the foot, made small and large (about 640 by 675); ten lines each, the widest among them. Wednesday's cancelled jet: the week's side arrow never over the ring.
5. Two presses close together; a press while the week still moves; a press while a passing note shows; the ALL AVAIL window open; an edit of the pressed box straight after it lands.
6. Any list or panel on the Board that scrolls inside itself (a phone's issues list among them): the press moves the right one, and the board comes back to where it can be used: arrows, drags and the foot bar work after.
7. Less motion on (the browser's setting); the display at 125% (deviceScaleFactor 1.25 and a browser started so).
8. Warnings and pending lines pressed: they land as on `main`.
9. Then break it: anything a hurried scheduler might do with History on, ten orders of your own.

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
