# Walk order u: four everyday tasks, done without help

Size: about 30 minutes, in Claude's cloud.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You are given four small tasks as a scheduler would be, and nothing else: no route, no expected result, no word of how the days were made. That is on purpose. What is wanted is what a person who knows schedules, but not this screen, would try first, where they would go wrong, and what they end up with. You do not decide whether the app may go live. Think at high effort throughout.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part u; not a bug check of its own. Change no code and no project file. Never stop to ask. Send no notification. Use no connector. Start no helper.
2. **Blind.** Open no handoff, plan, brief, ruling, evidence sheet, scenario list, guide to the app's screens, other report or git history, and none of the app's source. Do not open the saved days' files to read them. If you learn by accident what a task is about, say so in the report.
3. **Do the tasks in their order, one at a time.** Finish one, with its answers written down, before you read the next.
4. **The app.** `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`; print the bundle's name from `dist/index.html`.
   **The four saved days:** `git fetch origin 7f9429de2964ed88b8bd77927c65d855bfd05875`, then for each `git show 7f9429de2964ed88b8bd77927c65d855bfd05875:<name>.json > <your folder>/<name>.json` (`task1`, `task2`, `task3`, `task3b`).
5. **Driving it.** Use `raptor-port/scripts/handpass/lbp-lib.mjs`, and of it only: `open(size, state, '10:00')` (size `'desk'`, 1536 × 864, or `'phone'`, 402 × 874 with touch; `state` is the saved day, read with `JSON.parse(readFileSync(<file>, 'utf8'))`), `as(w, 'H')` or `as(w, 'S')` to sign in (H is Hunter, S is Saber, both schedulers of squadron 142), `press(w, <locator>)`, `shot(w, '<name>')`, `log` and `finish` (it closes the browser). It serves the build inside the test browser. `as` also brings up the week of Mon 20 July, where Friday is Fri 24. Every other press you find on the screen yourself. Run from `raptor-port/`:
   `CHROMIUM_PATH=/usr/bin/google-chrome WR4_OUT=<your picture folder> WR4_NEW=<full path of raptor-port/dist> node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`
   The clock is Wed 15 July 2026, set by `open`. Open each saved day first at 10:00. **Each time you carry a day on to a new script, open it at a LATER time than it was kept** (`open(size, state, '10:30')`, then `'11:00'`, and so on), never an earlier one: reopened earlier, the app reads "earlier" where a name should stand, and that is the clock going backwards, never a finding. Never print a password or let one show in a picture.
6. Write each script to a file with the file tool, then run it; never paste one into the shell, no encoded or inline loader. Close every browser from inside its script. One wait in a step, 4 minutes at most.

7. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-u` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and every picture. Push only that folder: no script, no saved day, no edited file of the app. Save and push after every second task.
   **The repository is public.** Before each push look through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.

## How to press

- **Look first, then press.** Take a picture, open it, and decide from it what a person would press next. Work in short steps: a script of a few presses, its pictures looked at, then the next. Write down your first guess each time, even when it turns out wrong. Carry a day from one script to the next within a task by keeping the browser's state (`await w.ctx.storageState({ indexedDB: true })`), opened again at a later time than it was kept, and say where you did: reopening empties the Undo list.
- Press what is on screen with a real mouse press or a tap on the control itself; if it is not in sight, look for it as a person would. No forced click. Never write to the app's storage and never call its code to change anything.
- On a phone a drag is a finger's: touch in the installed Chrome (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
- Type with real keys. Read every note the app shows at once, word for word, and picture it while it stands.
- Open and close every window you meet by each way it offers: Close, ✕, Escape, a press outside.
- After each task look at every other place that should show its result: Inputs, the schedule as everyone sees it (View-only Sched), the person's details, the bell. Then wait until "Saving…" has gone, reload, sign in again and look once more.
- One picture after every press that matters, the whole window. A step with no picture did not happen.
- Three failed tries at one gesture: write down what you sent, and go on by another way if there is one.
- Log every page error and console error with what was pressed just before.

## The tasks

**Task 1. Phone, Hunter.** The saved day: `task1.json`.
"Ranger's REVIEW has moved to 07:00. Find it, tell me what everyone currently sees, then check Friday and publish the change."

**Task 2. Desktop, Hunter, starting on Edit Schedule.** The saved day: `task2.json`.
"Take REVIEW off Friday without deleting Ranger's filing. Put it back. Put STORES CHECK last and leave the other lines in their present order."

**Task 3. Phone, Saber.** The saved day: `task3.json`.
"You have taken over Friday. Make a spare plan. Tell me what is waiting, who changed the order, and put the order back."

**Task 4. Desktop, Saber.** The saved day: `task3b.json`.
"Friday says 1 pending. What is it, who did it, and put it back."

## The report

In `report.md`, and again as your final message, in plain words. First the commit, the bundle, the date the app shows, the browser's version, the `thinking=` line, and the start and end times; no model name. Then for each task:
- what you took the task to mean, and **the first place you looked and the first thing you pressed**;
- every wrong turn: what you thought a control would do, and what it did;
- your answers to what the task asked, in your own words;
- what the day reads at the end, line by line in order with their times, its count, and each waiting line in the app's exact words with its names and times;
- what you were unsure of, and any word, mark, ring, note or button you could not explain, or read one way and found to mean another;
- the deciding pictures, by file name.

Then **Faults**: anything that did the wrong thing, lost something, named the wrong person or could not be reached, each tried twice in a day opened afresh ("twice" or "once of two"). Then **Page errors**. Then **Not done**, with why. Then the number of pictures and the branch. The last line: `END: <tasks finished> of 4`.
