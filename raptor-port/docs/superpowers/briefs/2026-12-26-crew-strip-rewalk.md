# The Available crew strip, second build: the walk (chat 598, 26 Dec 26)

[STANDBY-FLIES-STRIP-START]. One fresh Opus, neither the builder nor an earlier walker. High risk. Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no other brief of this job, no report. Rulings, in the shell: `grep -h '^| D1045 |' .claude/decisions-full/*.md`, then D2046, D2065, D2858. How to walk: `raptor-port/docs/walk-scripts.md` sections 3 to 7. Build `main` (9596a2275) too for "before".

**What it should do.** The Available crew strip names, wave by wave, who can fly it. A man on a standby line (SC, AVALON, BB) that flies, one with a brief (B) or rally (R) typed or its row ticked FLIES, is held from the earliest of R, B and START to END. He is offered every wave whose own hours, from its in-time to its last landing and kit off, are clear of that, and no other. Under the standby wave itself, only men clear from its earliest brief. Days with no such line read exactly as on `main`, name for name, count for count.

**How.** Saber, the demo admin. Clock Mon 13 July 2026 09:00, UTC+08:00. Each standby wave made by hand, by the app's own controls (+ Wave, AVALON). Press outside the box after each typed time. Problems living only in the demo's own stored data are not findings (D56).
**Known, do not report:** jets alone on a day where one wave flies across the next one's in-time; a wave with no take-off typed; the AVALON's printed "19:00–end"; the strip reading its own day only; the ALL AVAIL count.

## Walker

1. Thursday 16 July, Scheduler Board, desktop 1536: AVALON 19:00 to 07:00, Vandal in a MAIN front seat. Write down each wave's in-time and last landing first. B typed later than the 2nd wave's landing and kit off: he stands in the 1st and 2nd wave. B inside its flying: the 1st only. B before its in-time: only waves already down. Each at once, and the same after a reload.
2. The 2nd wave's landing typed later, across his B: he leaves it; typed back: he returns. Its take-off cleared, then typed again. Its lines cancelled, all but one, then restored.
3. R earlier than B, B earlier than R, each cleared; Undo and Redo to the ends; FLIES ticked with nothing typed; CX on his row, on the line, on the wave.
4. Under the AVALON's own group: a man landing after its B is not named, one down before it is; the count agrees with the names.
5. Two standby waves that both fly (AVALON and SC, then BB), a man on each: each offered against the other's own hours. Over midnight: a wave landing after midnight; a B of the evening before.
6. The same on Edit Schedule's week, on a phone at 402, folded and open; a second plan; a published day and its amendment.
7. **Nothing else moved.** Beside `main`, the same presses: Monday to Friday with no standby line, every wave's names and counts; then with an AVALON that has nothing typed. "Free all day", "Aircrew tasked", the ALL AVAIL window, the crew list's fade and its reasons: the same.
8. Then break it: eight orders of your own.

## Report, at most 400 words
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
