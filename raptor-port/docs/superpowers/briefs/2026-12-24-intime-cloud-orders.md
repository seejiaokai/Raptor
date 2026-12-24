# [INTIME-ONE-RULE]: the order for the cloud walkers (24 Dec 26, chat 567)
You are a WALKER: you drive the running app as a person would and write down what you see. It is not a bug check of its own: change no code, write no project records. Never stop to ask anyone. Send no notification. Use no connector (Gmail or any other), only the repository and the browser. Think hard about why anything fails, and click further in. Your message named your PART and your commit; walk that part only.

## Set up
1. Note the start time; print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`; print the bundle's name from `dist/index.html`.
2. The clock is UTC+08:00: `timezoneId: 'Etc/GMT-8'` in every browser context (the minus sign is right), never a place's name. Print the date the app shows.
3. Serve the build from `raptor-port/`: `npx vite preview --port 4610 --strictPort`, in the background. Sign in with the demo admin in `raptor-port/e2e/app.ts`; the member's sign-in is there or in `raptor-port/CLAUDE.md`, under Build & verify. Never print either password.
4. Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`, 1536 x 864. Phone: WebKit at 402 x 874, touch and mobile on; with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset run `npx playwright install webkit`, then `npx playwright install-deps webkit`. Swipes and holds by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`) at 402 x 874. Start each browser script with `node --import=file://<full path to raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never `kill -9`.
5. Read `raptor-port/docs/walk-scripts.md` section 2 before writing a script. Helpers: `raptor-port/scripts/handpass/ith-lib.mjs` (its `state()` gives a line's bold time as `bold`, its bold formations as `names`).
6. Do NOT open the evidence sheet `raptor-port/docs/handpass/2026-12-23-intime-one-rule.md`, `HANDOFF.md`, another walker's report or branch, this job's commit messages, or the design papers `2026-12-24-intime-design-*.md`: you walk blind.

## What changed, for a scheduler
On Edit Schedule and the Scheduler Board a wave has typed In-time lines. The app now reads every time on a line by its own words:
- `VL IN TIME 0900` puts VL in at 09:00, `IN TIME 0900` the whole wave; a formation with a line of its own keeps its own.
- One row for two formations, each with its own in-time (`VL IN TIME 0900 RU IN TIME 1000`), becomes two lines once the box is left. `VL/RU IN TIME 0900` stays one.
- A time beside BRIEF, STEP or T/O is never an in-time. A line only about those puts nobody in, with no note.
- Among several times for one formation the one that opens the line counts, else the one beside IN TIME, else the first.
- `ALL BUT RU` and `EXCEPT RU` leave RU out.
- The time the app uses is bold, and so are the formations it is for.
- Two red notes, once the box is left and the take-off is typed: no in-time found; more than 8 hours before take-off. A half-typed time (`10:0`) is told at once.
- His rulings, whole, by shell grep from the repository root: `grep -h -E '^\| D(4444|4445|4456|4457|4458|4460|4462|4463|4464|4318|4353|4404|4405|4406|4407|4409|500|504|509|594) \|' .claude/decisions-full/*.md`. His bold sentence is the rule; what a row calls a READING is not his.

**Known, do not report:** a name only mentioned in a line still counts as that formation (`IN TIME 0900, VL TO DO WX` is VL's alone), as his D504 has it. `VL IN TIME 1000 CHANGED TO 0900` stays at 10:00 (told to him). A title pressed out of at the very top of the page moves the box pressed. A published day's heading is late while the caret is in a box. A swipe with the caret in an In-time line.

## The scenarios
R = `2026-12-24-intime-scenarios-record.md`, P = `2026-12-24-intime-scenarios-person.md`, beside this file. Read each list's head first: its marks, and its set-ups, among them **REST, OIL-VL and OIL-RU, the only ones where the in-time alone decides crew rest and OIL**; in any other a misread looks fine. **The twin** is the yardstick: the same words typed as two ordinary lines on an identical wave must give the same bold, notes, crew rest, OIL, hours and sort. The worst fault here: a line that means 10:00, shown clean, with a man in later than typed or with no in-time, and no note.
Beside the listed words, in every scenario that types a line, also type three of your own as a scheduler in a hurry would.
- **PART 1, times, rest and OIL** (desktop; the starred also on the phone): R1*, R2*, R3, R4*, R5, R6, R7, R8, R9, R20, R23 · P1*, P2, P3, P5, P6, P10, P12, P16, P21.
- **PART 2, the box** (desktop and phone): R25, R26, R27, R28, R29, R30, R32, R33 · P13, P14, P15, P17, P18, P19, P20, P22, P26, P32, P33.
- **PART 3, the published day, the records, and a morning's work**: R10*, R11, R12, R16, R18, R19, R31, R38, R39 · P7, P8*, P9, P24, P45. Last, R41 (desktop and phone): the whole task as a scheduler would do it, start to finish, with every place that should show the result looked at.

Where a scenario says RECORD, no ruling settles it: write down exactly what you see, with its picture, never PASS. If an expected answer in a list differs from "What changed" above, this page wins; say so. Make every set-up through the app's own controls, never by changing its data. Press things as a person does, by position after bringing them into view. On the phone take a picture straight after each tap as well as the settled one. Watch console errors, page errors and failed requests throughout. For every scenario look at the whole picture you saved. After Undo, Redo and a reload, read what was saved, not only the screen. Leave out, written NOT DONE for the PC: anything that judges fit, wrapping or exact looks. If a step fails, try it once more by hand in a fresh world before you call it FAIL, and say how to repeat it in the fewest steps.

## Hand in
Within about 45 minutes: if time runs long, push what you have after every fourth scenario and stop at the hour. Push to the branch this session was given or, if none, to `claude/cloud-walk-567-part-<n>`, never to any other branch, never `main`, no pull request: a folder `raptor-port/docs/handpass/cloud-walk/` holding `report.md`, `steps.txt` and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names, and take them out.
`report.md`: the commit; the `thinking=` line; the bundle; the date the app showed; each browser's version; no model name; start and end times; every scenario PASS, FAIL, RECORD or NOT DONE with its picture's name and one or two plain sentences; how to repeat each FAIL; every line of your own you typed, with what the app read; the console errors; anything odd beside the scenarios; the number of pictures; the branch; a last line `END: <done> of <planned>`. Your final message: the branch, the counts, the FAILs.
