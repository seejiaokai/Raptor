# The order for a cloud walk of pull request 1054 (chat 569, 24 Dec 26)

A live walk, not a bug check of its own: write no project records (no HANDOFF, backlog, rulings or evidence sheet). Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Open nothing else on the branch this file came from.

1. The commit to walk is `c9b4384b5d` in full: `c9b4384b5d60b05461da96db3893fad39771f1dd`. `git fetch origin c9b4384b5d60b05461da96db3893fad39771f1dd`, check it out, print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, `npm run build`; print the bundle's name from `dist/index.html`.
2. The clock at UTC+08:00: `timezoneId: 'Etc/GMT-8'` (the minus sign is right), with the dates the set-up below names; print the date the app shows.
3. Serve the build: `npx vite preview --port 4610 --strictPort`, in the background. Desktop browser: the installed one, `executablePath: '/usr/bin/google-chrome'`. Phone: `npx playwright install webkit` with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, then `npx playwright install-deps webkit`; if WebKit will not run, touch in the installed Chrome at 402 wide, and say so. Start each browser script with `node --import=file://<raptor-port>/scripts/pc-browser.mjs`; close every browser from inside it, never `kill -9`. Scripts are written to files, never typed inline.
4. Anything about fit, wrapping or exact looks: NOT DONE, left for the PC.
5. Walk your part of the brief below, whole. If time runs short, finish and report what you have: a scenario not walked is NOT DONE, never guessed.
6. Push to the branch your session was given or, if none, to `claude/cloud-walk-569-signoff-<a or b>`, a new one, never the job's own: a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture. No pull request, never `main`. The repository is public: before the push look through the report, steps and pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names.
7. The report also carries: commit, bundle, the app's date, browser version, the `thinking=` line, start and end times, the number of pictures, its branch. No model name.

# The walk: the four sign-off names and a cut-out input

You are a fresh walker for RAPTOR, a squadron flying-schedule app (in `raptor-port/`). You did not build this. Drive the REAL app in a real browser through its own controls, look at your own pictures, and report. Read `raptor-port/docs/walk-scripts.md` §3 to §7 first. Open no evidence sheet, no other report, no HANDOFF file.

**The promise you are testing (D103):** any change that shows as pending on a published day clears the four sign-off names (CUR CK, SKED CK, PLANNED BY, APPROVED BY); putting it back restores them. **What was fixed:** one person (Hex) is cut out of an input filed for several, by changing the remark, start or end on Hex's own row, so Hex has an input of Hex's own. The four sign. Hex's own input is then changed, deleted, rejected or moved: the names used to stay, and must now clear.
**Known, not a finding:** the "To go out" line does not say exactly why the names cleared; after a Reject it still reads "his own now". A day signed but NOT yet published keeps its names when an input changes.
**Not a finding:** harm only in data already stored; all of it is demo data (D56).

**Base set-up (a script of 24 Dec pressed all of this on screen; its selectors):** the browser's clock at 13 July 2026, 09:00, UTC+08:00 (`page.clock.setFixedTime`), so an input filed earlier is on time: set it to 22 June first, file the input, then 13 July. Open the plain address, never `?fresh=1`. Sign in `#luser`, `#lpass`, `#loginForm button[type=submit]` with the demo admin of `raptor-port/e2e/app.ts` (never print the password).
1. Inputs → List → "+ Input" → "Several people" on → Drifter, Hex, Ranger, Tally → Type OD → Fri 17 Jul 2026, all day → Remarks "Exercise X" → Add. (Names are found by callsign in the picker; if one is not there, use another aircrew and say so.)
2. Edit Schedule, then press Friday's date: the Scheduler Board (`#schedBoard`). The four boxes are `[data-sign="cur"|"sked"|"plan"|"appr"]`, choose Ace, Anvil, Bolt, Cinch. If a missing time stops the signing, type that time first.
3. "Publish day" (`[data-beak="4"]`). The chip reads ORIG.
4. The cut: Unavailable list, Hex's row, remarks box (`textarea[data-ifld$="~rocky.rmks"]`: Hex's hidden id is `rocky`). Type "Exercise X, back Thursday", leave the box. Expect "1 pending" and empty names.
5. Sign the four again. This is "BASE, signed". Save the browser's storage here and start each scenario from it in a fresh context, waiting for "Saving…" to go before saving or reloading.
Hex's own input opens from `[data-inpedit="<its id>"]`; its Delete is `#inpEditDel`.
**After every press read three things and picture them together:** the four boxes, the pending count, and whether "Publish AL1" is live. PASS needs all three. EXPECTED has its source in brackets; RECORD means write exactly what it says, never pass or fail.
Watch console errors, page errors and 4xx through the whole walk.

## Walker A (desktop 1280 wide, then a phone 402 wide with touch). First the plain-user round.
A1. **Plain-user round, nobody cut out, phone and desktop.** From step 3: change the shared remark for everyone in the input's window; sign; change it again; Undo; put the first remark back. Press every opener and closer on the way: "N pending", the Changes window's three tabs, ✕, Escape, a tap outside, the i window, Clear, ✓ Done. EXPECTED: names clear at each change and return on Undo; nothing pending when all is back (D98, D103); the board, the week's day heading and the Amendments box agree every time (D109). Say what was hard to find.
A2. **The everyday case, every sign, both sizes.** BASE. Change Hex's remark. EXPECTED at once, no page change: four boxes empty, "4 to sign", tag "Not yet signed", all three "Publish AL1" (board, week, Amendments box) dead, still "1 pending" (D103, D736). Type the old words back: all return.
A3. **Deleted, both sizes.** BASE. Hex's window → Delete. EXPECTED: names clear, 1 pending. Undo: return. Redo: clear (D103).
A4. **Row buttons on an overseas duty.** BASE. Reject: clear; Undo: return. Reject, sign four, → Ground: clear. On the Ground Programme row, signed: CX with a reason: clear; CX off: return (D760, D103). Reject then → Unavail: RECORD (as built the names stay empty).
A5. **Names signed at different times, both sizes.** From step 3 sign CUR CK and SKED CK, cut Hex: both empty. Sign those two. Change Hex's remark to "Friday": empty. Sign PLANNED BY and APPROVED BY. Type "back Thursday" again. EXPECTED: CUR CK and SKED CK return, the other two empty, "Publish AL1" never live (D103, each name holds what it signed).
A6. **Publish and read the issued day, both sizes.** BASE, Hex's remark changed, unsigned: press each "Publish AL1": nothing goes out. Sign, publish. EXPECTED: AL1; nothing pending; View-only Sched shows the new remark and the new signers (D178); before that it showed the old remark. Change the remark again: AL1's face unchanged, 1 pending. Then Unpublish: RECORD count and boxes.
A7. **Undo and Redo, both pairs (board and top bar), and the Changes window's "All changes"**: a "signed" line is counted only while its box shows a name (the two must agree).

## Walker B (desktop, phone where said). The special doors, and what was SAVED.
After each scenario reload the page and read again: the screen must match what was saved.
B1. **Leave War.** Four people on one leave (LL) on Fri 17 Jul, Friday published. Leave War, July, the first person's cell that day: type a remark. Sign Friday. Change that remark on the Leave War. EXPECTED: Friday's names clear, 1 pending; the others' remark untouched; the first words back: return (D103, D178).
B2. **Sick leave as the cut.** Shared LL Tue 14 to Fri 17 Jul, Friday published. "+ Medical" ATT C for Hex on Tue 14. Sign Friday. Type a start of 10:00 on Hex's Friday row: clear; Undo: return. Then Delete Hex's own leave: clear; Undo: return (D103, D98).
B3. **The person himself.** BASE with the demo member in it as the one cut out. Sign out; as that member change your own input's remark and save. View-only Sched still shows the issued words (D178). Admin back: names clear, 1 pending (D103, D178). If the member's window is read only, write its sentence and stop there.
B4. **Already rejected when signed.** BASE, Reject Hex's part, sign four. Under Personal Inputs change its remark; Undo; then Delete it. EXPECTED: names STAY throughout, the count does not move (the rule behind D174 and D176: taken off on both sides shows on neither).
B5. **An "Other" with Goes to Unavailable**, shared by four, published, Hex cut out, signed. Reject: clear; → Unavail: return; remark changed: clear (D103). RECORD the count at each step.
B6. **Two published days, one input (LL Thu 16 to Fri 17), both cut and signed.** Change the remark: both days clear; put back: both return. Move Hex's input to Friday only in its window: Thursday clears; RECORD Friday. Undo.
B7. **Another name on Hex's puck.** BASE. Put Outlaw on Hex's puck in the Unavailable row. EXPECTED: names clear, 2 pending; Undo: return (D103).
B8. **What must NOT clear.** (a) If Hex's row wears a LATE chip, drop it and bring it back. (b) Type the same remark again. (c) Go to the week of 20 July and back. (d) Add a document to Hex's own leave. EXPECTED: names stay (D1621, D2617, D98). (d): RECORD.
B9. **Reload, sign out and in, at three moments, desktop and phone:** signed over the cut; changed and empty; put back. EXPECTED: each reads back as left, and the saved data agrees with the screen.
B10. **Bad order.** Publish pressed at once after a change, before the page settles; Undo pressed twice quickly after a Delete; the last "Publish AL1" pressed straight after switching page and back. EXPECTED: AL1 never goes out over a change the four did not sign (D103).
B11. **Two people cut out (Hex and Tally), signed, one changed**: clear; put back: return; 2 pending (D736).

**Report:** per scenario PASS / FAIL / RECORD / NOT DONE, one line of what you saw, its picture; why anything failed (press further in before you call it a fault); anything odd beside the scenarios; what was hard to find; console errors; start and end times; pictures counted; last line "END: <done> of <planned>". No scenario is passed without a picture you opened yourself.
