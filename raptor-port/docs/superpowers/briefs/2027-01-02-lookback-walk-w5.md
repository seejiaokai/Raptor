# Walk order w5: the marks a published day wears after every press: the fifth walker

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: A-1, A-2, O-10, A-11, A-7, A-5, A-6. About 115 minutes.
- **Part b** walks ONLY these, in this order: N-3, N-1, N-2, O-4, A-8, A-9, A-10, A-12, O-11. About 130 minutes.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the starting days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**You are the fifth walker:** one question, which words and which pucks wear an amendment mark after each press, and whether each of them differs from the version that is out. You do not sign off.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w5; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w5-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
   **The repository is public.** Before each push look through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. End as "The report" says.

## Who is who (all demo)

| Person | Sign-in | Who that is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: works in every squadron |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member |
| Kestrel | `ad9` | 149's admin |
| Osprey | `us9` | 149's member |

Their passwords are in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there by script. **Never print one, never let one show in a picture.** Never use a real name or mail address. **A scheduler is always an admin:** set up no scheduler who is not one.
**Never delete Ranger, Saber or Hunter:** they must sign in again. Where a case deletes, archives or posts somebody out, take a person with no sign-in, or add one (Admin → Users) with a made-up callsign.
Hidden ids for a script: Ranger `bane`, Saber `stiff`, Hunter `prowler`, Blade `slash`, Cinder `ammo`, Static `wolf`, Drifter `slipway`, Piston `pump`, Ace `dj`, Kestrel `kes9`, Osprey `osp9`; the crowd pucks `all` and `allavail`.

## How to walk

- **15 cases, about 225 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished case and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864, mouse and keyboard. P = phone, 402 × 874, touch: the WebKit engine for presses, the installed Chrome with a finger (`Input.dispatchTouchEvent`) for drags and swipes. Both = the stated presses at each size. Each case names its size.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. **Each scenario, and each size, begins in a fresh world** unless it says "one world". Right after building a world, prove one thing you made is there.
- **The days are laid by the host's script, and only the days.** `raptor-port/scripts/handpass/lbp-lib.mjs` (its use: `lbp-check.mjs` beside it, a run that passed) serves the build inside the test browser, sets the clock, signs people in and lays a day (`open`, `as`, `ready`, `week`, `again`), and it presses the app's own controls for the rest: `copyPlan`, `pick`, `sign`, `publish`, `amend`, `acc` (an input's own buttons), `fileInput`, `editInput`; it reads the list with `waiting`. Run from `raptor-port/`: `CHROMIUM_PATH=/usr/bin/google-chrome WR4_OUT=<your picture folder> WR4_NEW=<full path of raptor-port/dist> node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`. Import it by its full path; write no other helper but what it lacks. For the phone: `open('phone')`. **Read what a press did on the screen, in its picture, and not only from the script.**
- **Press, never plant.** No writing to storage, no calling the app's code to change anything, no forced state. Reading from the page is fine. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got: a state no press can make is itself worth saying.
- **Press as a person does:** a real mouse press or a tap on the control itself. First prove it is on screen and nothing lies over it. If it is not in sight, look for it as a person would and say where it was. No script that quietly scrolls to it, no forced click. Tap at the control's own box, never a row's middle.
- **On a phone,** what a press opens is proved in sight, by its box inside the screen and a finger's point on it, before anything in it is pressed.
- **Type with real keys;** press outside, or ✓ Done, to finish a line on the schedule.
- **A second press** comes about 0.6 s after the first, unless a row says fast or at once: then within 0.2 s. A scripted finger rests about 0.09 s before it lifts.
- **People take turns in ONE tab,** signing out and in; never two live tabs. A sign-in or a reload empties the Undo list: that is as meant.
- **A note on screen lasts a few seconds.** Read its words from the page at once, exactly, with every full stop, and take the picture while it stands.
- **After an Undo or a Redo** look at both: the words, and the thing itself on its own page. The page's arrows are `#undoBtn` and `#redoBtn`; on the board `#sbUndo` and `#sbRedo`, because the board covers the page's. A grey arrow's words are its `title`; on a phone tap it and read the note.
- **"Saved" is claimed only after a reload.** Wait until "Saving…" has gone, reload, sign in, look again. The reload comes last in a scenario.
- **Log every page error and console error** (`pageerror`, `console` of type error) with what was pressed just before. One is a lead.
- **Three failed tries at one gesture:** NOT DONE, with what was sent, and go on. A set-up step that could not act is NOT DONE, never a FAIL.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. End every script by closing its browsers.
- **Waits:** one wait in a step, 4 minutes at most, then a quick look. A run likely to pass 4 minutes goes in the background.

## Pictures

- After every press that matters: one within about 100 ms of it, the pointer left where it is, and one settled. Put the two side by side: name anything only the first shows. The case's **Picture** line, or its EXPECTED one, says which settle it: call them `<scenario>-<step>-DECIDES.png`.
- Open the deciding pictures and look at them yourself. What you write comes from the picture, not from the script's log.
- The whole window, never a crop. The squadron number in sight wherever the claim is about which squadron.
- **A step with no picture did not happen.**

## PASS, FAIL, RECORDED, NOT DONE

- **EXPECTED** is judged PASS or FAIL as a person would see it. The numbers in brackets (D2, D4491) name the ruling behind it. Words in "quotation marks" must stand exactly so. Where they differ, write down what stood there and mark FAIL for the words, then judge the rest on its own.
- **RECORD** is never passed or failed: write the exact words and what happened, with the picture. If a recorded thing gives or loses OIL, shows someone another squadron's matter or blocks a person, say so as a lead.
- **Before a FAIL is written,** ask why: what does the world really hold; what did the script really press; what did the box really read? Then do it a second time in a fresh world. Say "twice" or "once of two".
- Never guess. "I did not see it" is an answer.
- **Read every sentence the app says twice:** are the words right, and would the person reading them know what to do, on the screen in front of them?
- **A fault met in passing** is a lead: who, page, every press, what was seen, the picture.
- **Leave the script when something looks wrong, or when you think of a path nobody wrote down.** Follow what looks wrong until you can say what happens and when. For a path of your own, finish the scenario you are in first, then try it in a fresh world. Keep both to about a quarter of your time. Report each under "My own paths": why, every press, what you saw, its picture, tried twice.

## Not findings

- "earlier" in place of a name after a rare order of presses, with lines, placeholders (ALL, ALL AVAIL) or people that look alike: RECORD it with the presses. A WRONG name is always a finding.
- A published day that NAMES the person (a seat, a desk, a row, his own input), before the date of his posting out, reading "1 pending" with "Posted out": ruled (D321). A day where he is only in the ALL AVAIL crowd must read nothing pending for it (D327): that is a finding.
- A line about Logic values, the brief setting on a day saved before names were kept, and a meeting the app itself put on as a day went out: no name is right.
- The meeting's own OIL switch kept by each plan apart: the owner's to decide, RECORD. An OIL switch on a day coming back with the version loaded: as built, RECORD.
- A problem that lives only in data already stored, where new data is right: the whole store is demo data, to be cleared.
- What nobody can do in the app today: two people signed in at once, on two devices or two live tabs; a person moved from one squadron to another.
- Adding a person, Archive, Restore, Delete and a posting being no Undo steps. An empty Undo list after a reload or a sign-in. The warnings of the demo week.
- Words for screen readers. In the phone engine here, plain serif letters.

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a case: number, D and P apart, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A case with one failed line is FAIL: name the line.
3. Every RECORD, with the exact words and its picture.
4. Leads, and "My own paths".
5. Where you had to look for a control, and where it was.
6. What you did not look at, and why.
7. The number of pictures, the branch, and as the very last line: `END: <done> of 15`.

**Your final message: the same report, once.** Before it, one line for each fault:
`FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or
`FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`, or, where nobody can do it today,
`FIND <n> | NOT TODAY | <what would be needed>`. With none: `FINDS: none`.

## Controls, by name (found in the code or used by an earlier script; check each on screen)

- **Pages:** `#topnav [data-page="editsched"]` and so on (`viewsched`, `inputs`, `leavewar`, `admin`); on a phone `#burger`, then `#drawer [data-page="…"]`. Squadron picker `#sqnMenuBtn`, rows `#sqnMenu .sqm-row`. History clock `#histBtn`. Many controls are drawn twice, one copy hidden: take the visible one, and on the board only what is inside `#schedBoard`.
- **Another week:** the calendar button (**Jump to a date**), then `[data-testid="wcal-day-2026-07-29"]`.
- **The board:** a day's date `#eWeek [data-sbday="5"]` (Monday is 0); `#sbDone` closes it. Wave `[data-wvadd="5"]`, then **SC** or **Flying wave**. A seat `[data-slot="5.0.0.2.p"]` is day, wave, formation, aircraft (0 and 1 are MAIN, 2 and 3 SPARE), front `p` or back `w`; then the person in the list, `#sbRoster [data-person="slash"]`. Start and end `[data-bfld="ff:5.0.0.to"]`, `…ld`; B `…br`. A row's CX `[data-lcx="5.0.0.2"]`, then the reason window's button `#cxSave`. FLIES `[data-safly]`, the MAIN / SPARE badge `[data-sarole]`, another aircraft `[data-lac]`.
- **A Ground item:** `[data-gradd="2"]`; its boxes `[data-bfld="gr:2.0.prog"]`, `.str`, `.end`; its people `[data-fill="g:2.0.+"]`. Common Programme `[data-padd]`, `ap:`, `a:`. Duty block `[data-dwadd]`, row `[data-dradd]`, `dr:`, `d:`. Its CX `[data-grcx]`, ⓘ `[data-grinfo]`.
- **OIL Earn:** `#sbOil` on a desktop, `[data-oilmode]` on a phone. A puck with a switch has `data-oilp`; one that cannot earn has class `inert`. The day's switch `[data-oilblank]`. The passing note is `#toastEl`, made at its first note.
- **Signing:** `#schedBoard [data-sign="cur"]`, `"sked"`, `"plan"`, `"appr"`; **Publish day** `[data-beak="2"]`; **Publish AL…** `[data-alpub="2"]`; **Unpublish** `[data-unpub]`; the count `[data-pendlist]`; the plans menu `[data-planmenu]`; the i window `[data-dayinfo]`.
- **Users:** the search `#accFind`, a row `.acc-row .acc-tap`, **Delete** `#accEdDel` (it asks once more on the same button).
- **Waiting and history:** the count on a day's head `.day-head .dpend`; the window `.chgwin`, its lines `.pl-item`, the place `.pl-where`, the words `.pl-chg`, the name and time `.pl-who`.
- **Plans:** a day's plans button `[data-planmenu="2"]`; in its menu a plan `[data-plansel]`, **+ Alt Plan** `[data-plandup]`. **An input's own buttons:** `[data-acc="g"]` Accept or → Ground, `"u"` → Unavail, `"x"` Reject, under **Personal Inputs** (folded: `[data-pitog]`) or on its row under Unavailable.

## Your cases

## The marks: the rules of these cases, and the cases

**The rule (AM20, D98, D101, D2618, D2619).** A mark says "this differs from the version that is out now". Yellow and dotted: it waits for the next amendment. Solid, in the amendment's colour: the newest amendment changed it. An older amendment's: its colour alone on words, a dot on a puck. A thing nobody changed wears none, whatever was added, taken off, moved or withdrawn beside it. A change put back loses its dots, and an earlier amendment's own mark comes back. Unpublish leaves the marks as they stood just before that amendment went out. **Any mark not in the table, and any missing one, is a FAIL,** but for the lines under "Meant".

**Meant, never a FAIL:** a new SC, AVALON or BB wave, and a wave or duty block from a template, dots the words it comes with, not its title alone; empty boxes of a new line wear nothing; a whole line cancelled dots its callsign too; MAIN or SPARE turned on a standby wave that is itself new dots nothing. Removals and new orders are never painted on the day, a wave's In-time and Traffic lines aside: they stand in the count and in "To go out" (D4965). The day's notes go by their words alone: a note whose words stand on a note of the version that is out wears no new mark, however it came there (D4964). A blank box of a new row may carry a mark with no line drawn: record it, no more.
**RECORD, never a FAIL:** a demo line whose area shows words nobody typed on it ("EAST · SOUTH": they come from its jets in the demo data): typed over and typed back it stays marked, and it changes when a jet is taken off. Use a line whose area you typed. A box that held nothing, typed in and cleared, may still count as one pending.

**The clock only goes forward:** reopen a saved world at a later time than it was saved. **Two designers wrote these cases and use different short forms: A-cases by the first list, O-cases by the second.** The exact words of a "To go out" line may differ in punctuation: judge the thing named, the old and new values and the name of who did it. Before each Unpublish and each publish save the world, so a step can be done again.

### How to read the A-cases

- **W** — Edit Schedule, week. **B** — open the date on the Scheduler Board. **V** — Ranger signed in on View-only Sched.
- **P** — waiting mark. Dotted underline on words, hollow dotted amendment number on a puck. **1**, **2**, **3** — issued, newest amendment, solid underline or solid puck number. **old 1**, **old 2** — earlier amendment, colour without an underline on words, coloured dot on a puck.
- **Ø** — no amendment marks anywhere on the things under examination. **0 / —** — zero pending, empty To go out, no Publish AL button.
- A list entry in brackets below is one **To go out** line. Several changed details inside the same brackets belong to that one line. I give the identifying words and before/after values, allowing for the screen's separators and capitalisation. Expect the person who made the surviving change beside it, newest first.
- Every row below gives the **complete** expected marks for that case, including surviving issued marks. Everything unmentioned stays plain. Removal and order changes have no surviving word to underline.
- A typing step means select the box, replace its contents and press a non-editable heading to commit. A drag means take the grip, move the row and release it. Opening a menu, arming a seat, opening CX, typing an uncommitted reason, opening or closing the list and changing between B and W must each retain the preceding result.
- **Issue ALn** means choose CUR CK, SKED CK, PLANNED BY and APPROVED BY in order, then press Publish ALn. Each of the four name presses must retain the preceding marks, count and list. The publish press produces the result shown. Unpublish means the actual Unpublish button on the live day.
- Use separate starting copies of a normal weekday, with the stated Original genuinely signed and published. Give every occupied item both times. Use available, qualified people, no overlapping assignments, no holiday, no OIL decisions, no changing warnings or ALL crowds. Otherwise those can legitimately contribute further list entries.
**Two important reading details.** The app's amendment-colour contract uses lemon for AL1, orange for AL2 and mint for AL3, including the dotted waiting preview of the next amendment. Older words retain colour alone. The older **puck** gets the dot. The Board's wave-title select is also different from the marked title on W. Check wave-title paint on W.

### How to read the O-cases

- Start from fresh demo data, week of Mon 13 Jul. Edit on the Board. **Unpublish is on Edit Schedule only** (close the Board with ✓ Done first).
- "Publish" means four names, then Publish day. "AL1 out" means four fresh names, then Publish AL1.
- Notation:
  - `w` = yellow dotted, waiting
  - `1`, `2`, `3` = solid, in that amendment's colour
  - `1•` = an older amendment's mark: its colour alone on words and times, a small dot on a puck
  - "none" = no mark
- **Read every mark twice:** by eye, and by attribute (`data-aln` waiting, `data-alc` out, `data-alo` older). An empty box that was never emptied can carry the attribute with no line drawn (`alnemp`). Examples are a new jet's blank remark, or Flies ticked beside a blank remark. Record both readings. Do not call the missing line a fault of this change.
- Removals and new orders are never painted on the day. They show only in the count and "To go out".
- After every press, list all marks on the whole day and on both neighbouring days. **Any mark not listed in the case is a fault.** Compare Board and Week each time.
- The line wordings come from the code's labels. Judge the thing named and the old → new values, not the punctuation.
- A take-off change also moves the brief suggestion and the worked-out area time beside it. Those wear nothing.

### A-1 — The transport instruction must follow the right note

**Saber · B and W · also phone · 24 minutes**

Saber is correcting the departure gate, removing an obsolete bus instruction and putting the instruction people need first. He subsequently has to withdraw an amendment.

**Start:** Friday Original. Overall notes, in order, `BUS 06:30`, `GATE A`, `BRING ID`. Common Programme `SODB 07:45–08:15`, empty. All plain, 0 / —.

| Press, in order | Expected marks | Pending / To go out |
|---|---|---|
| 1. B, replace `GATE A` with `GATE B` | P `GATE B` | 1 [Day note, GATE A → GATE B] |
| 2. Press SODB's empty people box, then Ranger | P `GATE B`, Ranger | 2 [SODB, Ranger added] [Day note, GATE A → GATE B] |
| 3. Issue AL1 | 1 `GATE B`, Ranger | 0 / — |
| 4. Remove the first note, `BUS 06:30` | 1 `GATE B` now first, Ranger. `BRING ID` plain | 1 [Day note removed, BUS 06:30] |
| 5. W, type `GATE C` over the now-first note | P `GATE C`. 1 Ranger | 2 [Day note, GATE B → GATE C] [Day note removed, BUS 06:30] |
| 6. W, type `GATE B` back | 1 `GATE B`, Ranger | 1 [Day note removed, BUS 06:30] |
| 7. B, drag `BRING ID` above `GATE B` | 1 `GATE B` now second, Ranger. `BRING ID` plain | 2 [Day note · order changed, BUS 06:30, GATE B, BRING ID → BRING ID, GATE B] [Day note removed, BUS 06:30] |
| 8. Issue AL2 | old 1 `GATE B`, Ranger. No AL2 underline | 0 / — |
| 9. Unpublish AL2 | 1 `GATE B` in its second place, Ranger | 2, exactly step 7's lines |
| 10. Drag `GATE B` above `BRING ID` | 1 `GATE B`, Ranger | 1 [Day note removed, BUS 06:30] |
| 11. Issue AL2 again | old 1 `GATE B`, Ranger | 0 / — |
| 12. Replace `GATE B` with `GATE D` | P `GATE D`. old 1 Ranger | 1 [Day note, GATE B → GATE D] |
| 13. Issue AL3 | 3 `GATE D`. old 1 Ranger | 0 / — |
| 14. Type `GATE B` back while AL3 is out | P `GATE B` for AL4. old 1 Ranger | 1 [Day note, GATE D → GATE B] |
| 15. Unpublish AL3 | old 1 `GATE B`, Ranger. Neither pending | 0 / — |
| 16. Unpublish AL2 | 1 `GATE B`, Ranger | 1 [Day note removed, BUS 06:30] |
| 17. Reload, return to Friday B and W | Exactly step 16 | Exactly step 16 |

At steps 8 and 11 the new amendment legitimately has no visible new underline. At step 15 the withdrawal must actually extinguish a pending edit.

**Cost:** A crew member reports to the wrong gate, or a scheduler issues an unnecessary amendment because removing a bus instruction appears to have rewritten the remaining orders.

### A-2 — A spare aircraft must not change the range booking

**Saber · B and W · 20 minutes**

The range is booked. Saber is changing the aircraft allocation while negotiating a possible change of airspace.

**Start:** Friday Original. WAVE 1, `VL BFM`, TO `09:00`, LD `10:00`, two aircraft distinguished by remarks `LEAD` and `TWO`. Explicitly typed formation area `WSD 205`, area time `0910-0950`. No individual overrides. A neighbouring formation `RU NAV` has `EAST`, `1010-1050`. All plain.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. W, change VL area to `WSD 300` | P `WSD 300` | 1 [VL BFM, Area WSD 205 → WSD 300] |
| 2. Change its area time to `0920-0945` | P `WSD 300`, `0920-0945` | 2 [VL BFM, Area time 0910-0950 → 0920-0945] [VL BFM, Area WSD 205 → WSD 300] |
| 3. Issue AL1 | 1 `WSD 300`, `0920-0945` | 0 / — |
| 4. B, press the aircraft **+** beside VL | 1 both booking words. P only the third aircraft's structural remark place | 1 [VL · #3 remarks, added] |
| 5. Type `CHASE` in that new aircraft's remarks | 1 both booking words. P `CHASE` | 1 [VL · #3 remarks, added] |
| 6. Change area to `WSD 400` | P `CHASE`, `WSD 400`. 1 `0920-0945` | 2 [VL BFM, Area WSD 300 → WSD 400] [#3 added] |
| 7. W, type `WSD 300` back | 1 both booking words. P `CHASE` | 1 [#3 added] |
| 8. B, remove the issued aircraft `TWO` | 1 both booking words. P `CHASE`, now #2. `LEAD` plain | 2 [VL · #2 remarks, removed — issued TWO] [VL · #2 remarks, added — live CHASE] |
| 9. Remove `CHASE` too | 1 both booking words. No P word | 1 [VL · #2 remarks, removed] |
| 10. Type area time `0930-0950` | 1 `WSD 300`. P `0930-0950` | 2 [VL BFM, Area time 0920-0945 → 0930-0950] [#2 removed] |
| 11. Type `0920-0945` back | 1 both booking words | 1 [#2 removed] |
| 12. Issue AL2 | old 1 `WSD 300`, `0920-0945` | 0 / — |
| 13. Unpublish AL2 | 1 both booking words | 1 [#2 removed] |
| 14. Reload and reopen W | Exactly step 13 | Exactly step 13 |

At step 8 the two structural lines can name the same numbered position. Check **which aircraft survived** as well as the two opposite verbs. At no point may RU's booking, VL's TO/LD or either remaining crew seat acquire a mark.

**Cost:** Operations re-coordinates an unchanged range booking, or misses a genuine change of booking among spurious area marks.

### O-10. Three amendments, one pulled back in the middle (Saber, Hunter, Ranger; Wed 15; Week, then View-only Sched)
**Start:** published. WAVE 1, VL ACM 10:35–12:00: Trident/Relay, Gambit/Hex. RU ACM #1 remark "RED AIR".

| # | Who and press | Marks expected | Count and lines |
|---|---|---|---|
| 1 | Saber: VL take-off `10:45`, AL1 out | 10:45 `1` | 0 |
| 2 | Hunter: take-off `10:55`; Hex off VL #2 RCP | 10:55 `w`, empty RCP `w`, Gambit none | 2: Take-off 10:45 → 10:55; VL ACM · #2 RCP, Hex taken off |
| 3 | Hunter: AL2 out | 10:55 `2`, empty RCP `2` | 0 |
| 4 | **Ranger, View-only** | 10:55 `2`, a small empty place `2`, nothing else | no waiting mark anywhere |
| 5 | Saber: RU #1 remark `RED AIR X2` | + RED AIR X2 `w` | 1 |
| 6 | **Ranger** | as step 4, still "RED AIR" unmarked | n/a |
| 7 | Hunter: Unpublish | 10:55 `w`, empty RCP `w`, RED AIR X2 `w` | 3; the remark keeps Saber's name |
| 8 | **Ranger** | AL1: 10:45 `1`, Hex back with none | n/a |
| 9 | Hunter: take-off `10:45` | 10:45 `1` | 2 |
| 10 | Hunter: Hex back in #2 RCP | Hex none | 1 |
| 11 | Hunter: AL2 out again | RED AIR X2 `2`, 10:45 `1•` | 0 |
| 12 | Saber: take-off `10:35` (the Original's time) | 10:35 `w` | 1: 10:45 → 10:35 |
| 13 | Saber: AL3 out | 10:35 `3`, RED AIR X2 `2•` | 0 |
| 14 | **Ranger** | the same as 13 | n/a |
| 15 | Saber: Unpublish | 10:35 `w`, RED AIR X2 `2` | 1 |
| 16 | Saber: take-off `10:45` | 10:45 `1•`, RED AIR X2 `2` | 0, and no Publish AL button |
| 17 | Undo, Redo, reload | as 15, as 16, as 16 | 1, 0, 0 |

Pressing signs out and in between people. The Undo list starts empty for each.
**Cost:** a crew steps at the time of an amendment that was pulled back.
**Minutes:** 10.

### A-11 — Hunter leaves a correction between Saber's two edits

**Saber → Hunter → Saber · W and B · 15 minutes**

Saber changes the briefing venue. Hunter independently changes its time before Saber learns that the original venue is available after all.

**Start:** Tuesday Original. Common Programme `INTEL 10:00–10:30`, remark `ROOM A`, Ranger assigned. Second row `SAFETY 11:00–11:30`, Blade assigned. Use the same saved schedule, changing actual signed-in scheduler between turns.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. S on W, INTEL remark `ROOM B` | P `ROOM B` | 1 [INTEL, Remarks ROOM A → ROOM B — Saber] |
| 2. S drags SAFETY above INTEL on B | P `ROOM B` on the second row | 2 [Order changed, programme items — Saber] [ROOM A → ROOM B — Saber] |
| 3. H signs in, opens B | Exactly step 2 | Exactly step 2, both still Saber |
| 4. H changes INTEL start to `1015` | P `10:15`, `ROOM B` | 3 [INTEL, Start 10:00 → 10:15 — Hunter] and step 2's lines |
| 5. H changes INTEL end to `1045` | P `10:15`, `10:45`, `ROOM B` | 3 [INTEL · Times, Start 10:00 → 10:15 + End 10:30 → 10:45 — Hunter] and step 2's lines |
| 6. H red-boxes SAFETY | P `SAFETY`, INTEL's two times and `ROOM B` | 4 [SAFETY → SAFETY · flagged — Hunter] and step 5's lines |
| 7. S signs back in and reloads W | Exactly step 6 | Exactly step 6, including both names |
| 8. S restores `ROOM A` | P `SAFETY`, `10:15`, `10:45` | 3 [SAFETY flagged — Hunter] [INTEL times — Hunter] [Order changed — Saber] |
| 9. S drags INTEL back above SAFETY on B | P `10:15`, `10:45` on first row, `SAFETY` on second | 2 [SAFETY flagged — Hunter] [INTEL times — Hunter] |
| 10. S issues AL1 | 1 exactly those three words | 0 / — |
| 11. S unpublishes AL1 | P exactly those three words | 2, both Hunter, exactly step 9's lines |

Neither Ranger nor Blade gains a puck mark. Neither returning the venue nor restoring the order makes Saber the author of Hunter's changes.

**Cost:** A real timing instruction disappears when somebody else tidies the programme, or the wrong scheduler is held responsible for it.

### A-7 — Two identically named desks and a relief who comes off

**Hunter · B and W · 14 minutes**

Hunter moves the late desk to the top while arranging relief, then restores printed order.

**Start:** Tuesday Original. Duty block `OPS`, two `SXO` rows. Early `08:00–12:00` with Saber and an extra Ranger. Late `13:00–17:00` with Drifter. Set up the early row before publishing by adding Blade and Ranger as extras, then removing Blade, leaving an empty extra place before Ranger. No other duties.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. Drag late SXO above early SXO | Ø | 1 [Order changed, duty rows] |
| 2. Change the early row's start to `0830` in its new place | P `08:30` on Saber's row only | 2 [SXO, Start 08:00 → 08:30] [Order changed, duty rows] |
| 3. Right-click Ranger's puck to remove him | P `08:30`, one empty place after Saber. No mark for the earlier empty place | 3 [SXO · extras, Ranger taken off] and step 2's two lines |
| 4. Drag early SXO back above late SXO | P `08:30` and Ranger's empty place, now on first row | 2 [Ranger taken off] [Start 08:00 → 08:30] |
| 5. W, type `0800` back | P Ranger's empty place alone | 1 [SXO · extras, Ranger taken off] |
| 6. B Undo | P `08:30` and the one empty place | 2, step 4's lines |
| 7. B Redo | P the one empty place | 1, step 5's line |
| 8. Issue AL1 | 1 one empty place after Saber | 0 / — |
| 9. Unpublish AL1 | P one empty place after Saber | 1 [SXO · extras, Ranger taken off] |

Saber and Drifter never receive amendment marks. Confirm the empty-place mark by counting the actual corner tags, including after the list has shortened.

**Cost:** A handover appears to have lost two relief personnel, or a time change is attributed to the wrong shift because both jobs say SXO.

### A-5 — Replace a wave with a saved pattern in the same position

**Hunter · B and W · 13 minutes**

An afternoon launch is replaced by a prearranged pairs sortie.

**Start:** Friday Original. Last wave `WAVE 2`, one `TP BFM` line `14:00–15:00`. A visible flying template `PAIRS` supplies a single line `TP BFM`, TO `14:00`, LD `15:00`, no crew, remarks or stores. Prepare that template through the ordinary template editor before the case.

Here **Pairs words** means `PAIRS`, `TP`, `BFM`, `14:00`, `15:00`.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. B, remove WAVE 2 | Ø | 1 [Wave · WAVE 2, removed] |
| 2. + Wave, pick PAIRS | P all five Pairs words, even though four equal the old line's words. Empty seats, remarks, areas, R and B plain | 2 [Wave · PAIRS, added] [Wave · WAVE 2, removed] |
| 3. Red-box TP's aircraft | P Pairs words and its aircraft remark place. Red box on | Same 2 lines |
| 4. Clear the red box | P Pairs words alone | Same 2 lines |
| 5. Press + Line on PAIRS | P Pairs words plus the new line's structural callsign place only | Same 2 lines |
| 6. Remove that blank line | P Pairs words alone | Same 2 lines |
| 7. Issue AL1 | 1 Pairs words | 0 / — |
| 8. Unpublish AL1 | P Pairs words alone | 2, exactly step 2's lines |
| 9. Remove PAIRS | Ø | 1 [Wave · WAVE 2, removed] |

At step 5 the empty name place represents the addition. Its empty mission, suggested times, area, stores, remarks and seats have no independent change.

**Cost:** Crew read a replacement wave as the old launch with a renamed heading, overlooking that the whole assignment has been replaced.

### A-6 — Add the standby desks, then lose the requirement

**Saber · B and W · 11 minutes**

Operations asks for the SC duty desk alongside an existing standby wave. The request is later withdrawn.

**Start:** Thursday Original with SC already present, no corresponding duty block.

**Desk words** means `SC Shift`, `SXO AM 07:00 13:00`, `OPS O AM 07:00 13:00`, `SXO PM 13:00 19:00`, `OPS O PM 13:00 19:00`. Thirteen marked fields in total.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. B, Duties + Block, choose SC Shift | P all Desk words. No people or remarks marked. Existing SC wave plain | 1 [Duty block · SC Shift, added] |
| 2. Put Ranger on SXO AM | P Desk words and Ranger | 1 [Duty block · SC Shift, added] |
| 3. Change SXO PM start to `1330` | P Desk words with that start now `13:30`, Ranger | Same 1 |
| 4. Type `1300` back | P original Desk words and Ranger | Same 1 |
| 5. Issue AL1 | 1 Desk words and Ranger | 0 / — |
| 6. Remove the entire SC Shift block | Ø. No mark on the existing wave | 1 [Duty block · SC Shift, removed] |
| 7. Unpublish AL1 while the block is absent | Ø | 0 / — |
| 8. Add SC Shift again | P Desk words only. Ranger is absent | 1 [Duty block · SC Shift, added] |
| 9. Remove it again | Ø | 0 / — |

Step 7 is essential. The issued addition and subsequent removal cancel when the issued version underneath contains no such desk.

**Cost:** Someone is called in for a desk which no longer exists, or a nonexistent removal still has to be signed out.

### O-4. Standby crews added, then adjusted (Hunter; Wed 15; Board and Week)
**Start:** published.

| # | Press | Marks expected | Count and lines |
|---|---|---|---|
| 1 | + Wave → SC | nine words `w`: title SC; SC, AM, 07:00, 13:00; SC, PM, 13:00, 19:00. Seats, remarks, MAIN and SPARE none | 1: Wave · SC, added |
| 2 | AM row 1: press MAIN (becomes SPARE) | the same nine | 1 |
| 3 | Press it back to MAIN | the same nine | 1 |
| 4 | AM row 1 remark: type `HOT SPARE` | + HOT SPARE `w` | 1 |
| 5 | AM row 1: FLIES | no further word; HOT SPARE stays `w` | 1 |
| 6 | FLIES off; Zenith into AM row 1 FCP | + Zenith `w` | 1 |
| 7 | AL1 out | nine words, HOT SPARE and Zenith `1` | 0 |
| 8 | AM row 1: MAIN → SPARE (the row is now issued) | HOT SPARE `w`, the rest `1` | 1: SC AM, remarks · MAIN → · SPARE |
| 9 | AL2 out | HOT SPARE `2`, the rest `1•` | 0 |
| 10 | Unpublish | as step 8 | 1 |
| 11 | SPARE → MAIN | HOT SPARE `1` | 0 |
| 12 | ✕ on the SC wave, then Undo | no marks; then as 11 | 1: Wave · SC, removed; then 0 |

**Cost:** standby crews hunt for changes on rows that never changed, or miss being made SPARE.
**Minutes:** 7.

### A-8 — Ranger reads the reporting order and airspace booking

**Saber, then Ranger · W, B and V · also phone · 21 minutes**

A tanker booking moves. Saber changes the morning reporting time and Ranger needs to know which instructions have actually been released.

**Start:** Wednesday Original. WAVE 1 with separate VL and RU formations. In-times `VL IN TIME 07:00`, `RU IN TIME 07:30`. Traffic lines `TANKER 1000`, `HELO 1130`. No timing conflict.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. W, change VL's line to `VL IN TIME 0715`, leave it | P `VL IN TIME 07:15` only | 1 [WAVE 1 · In-time, VL IN TIME 07:00 → VL IN TIME 07:15] |
| 2. Open Traffic, replace `TANKER 1000` with `TANKER 1030`, leave the box | P VL line, `Traffic` and `TANKER 1030`. RU and HELO plain | 2 [WAVE 1 · traffic, TANKER 1000 → TANKER 1030] [VL in-time change] |
| 3. Traffic Done, issue AL1 | 1 VL line, `Traffic`, `TANKER 1030` | 0 / — |
| 4. B, change RU's line to `RU IN TIME 0745` | 1 VL line, Traffic and tanker. P `RU IN TIME 07:45` | 1 [WAVE 1 · In-time, RU IN TIME 07:30 → RU IN TIME 07:45] |
| 5. Open Traffic and change HELO to `HELO 1200`, leave it | 1 VL and tanker. P RU, `Traffic`, `HELO 1200` | 2 [WAVE 1 · traffic, HELO 1130 → HELO 1200] [RU in-time change] |
| 6. Close Traffic, issue AL2 | old 1 VL and tanker. 2 RU, Traffic and `HELO 1200` | 0 / — |
| 7. W, change VL to `VL IN TIME 0800` | P VL `08:00`. 2 RU, Traffic and HELO. old 1 tanker | 1 [VL IN TIME 07:15 → VL IN TIME 08:00] |
| 8. Traffic, change tanker to `TANKER 1100`, leave and close | P VL, Traffic and `TANKER 1100`. 2 RU and HELO | 2 [TANKER 1030 → TANKER 1100] [VL in-time change] |
| 9. Ranger signs in, V, select AL2 as issued, open Traffic | old 1 `VL IN TIME 07:15`, `TANKER 1030`. 2 `RU IN TIME 07:45`, Traffic and `HELO 1200` | No pending chip on this face. Scheduler still has step 8's 2 |
| 10. Close Traffic, choose Working draft - not issued, open Traffic | Exactly step 8's words and marks, read-only | 2, step 8's lines, both Saber |
| 11. Close Traffic, switch back to AL2 as issued | Exactly step 9, including the old tanker time on reopening | No pending chip |
| 12. Saber returns, puts VL back to `0715` | old 1 VL. 2 RU and HELO. P Traffic and tanker `1100` | 1 [TANKER 1030 → TANKER 1100] |
| 13. Put tanker back to `TANKER 1030` | Exactly step 6 | 0 / — |

On the phone, look inside the actual Traffic window after closing and reopening it. Check whether the dotted and solid lines can be seen under the words, including the second line, with the keyboard dismissed.

**Cost:** Ranger obeys an unissued report time or plans against a tanker slot the published programme never offered.

### A-9 — Build an AMT session without disturbing the OFT

**Hunter · B and W · 16 minutes**

A simulator becomes available. Hunter schedules an AMT session while correcting a previously booked OFT.

**Start:** Wednesday Original. OFT `EP-4 14:00–15:00`, Blade and Static, remark `ROOM 1`. No AMT rows.

Let **A** be the three separate list entries `[Sim · AMT BRIEF · label, added]`, `[Sim · AMT BOX · label, added]`, `[Sim · AMT DEBRIEF · label, added]`. Let **T** be the accumulated AMT words in the table.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. B, AMT + Block | P `BRIEF`, `BOX`, `DEBRIEF` only | 3 [A] |
| 2. BRIEF start `0900` | Previous P words plus `09:00` | 3 [A] |
| 3. BRIEF end `0930` | Previous P words plus BRIEF `09:30` | 3 [A] |
| 4. BOX start `0930` | Previous P words plus BOX `09:30` | 3 [A] |
| 5. BOX end `1030` | Previous P words plus BOX `10:30` | 3 [A] |
| 6. DEBRIEF start `1030` | Previous P words plus DEBRIEF `10:30` | 3 [A] |
| 7. DEBRIEF end `1100` | P all three labels and all six times — T | 3 [A] |
| 8. Put Ranger in BOX's first left seat | P T and Ranger. Empty right seat plain | 3 [A] |
| 9. Put Hex in the matching right seat | P T, Ranger and Hex | 3 [A] |
| 10. W, change OFT's remark to `ROOM 2` | P T, Ranger, Hex, `ROOM 2` | 4 [OFT EP-4, Remarks ROOM 1 → ROOM 2] [A] |
| 11. Issue AL1 | 1 T, Ranger, Hex and `ROOM 2` | 0 / — |
| 12. B, right-click Hex off BOX | 1 T, Ranger, `ROOM 2`. P one empty right seat | 1 [AMT BOX · passengers, Hex taken off] |
| 13. Remove the BOX row | 1 BRIEF and DEBRIEF with their four times, `ROOM 2`. No empty-seat mark | 1 [Sim · AMT BOX · label, removed] |
| 14. Undo | Exactly step 12, including the empty right seat | 1, step 12's line |
| 15. Unpublish AL1 | P T, Ranger and `ROOM 2`. No marked empty right seat | 4 [OFT remark change] [A] |

The unoccupied BOX seat at step 15 was never issued in the Original. BRIEF and DEBRIEF must never gain people marks.

**Cost:** A WSO is still expected at the simulator, or removing one session appears to cancel the whole afternoon's training.

### A-10 — The stores change, the red box and the weather cancellation

**Saber · B and W · 17 minutes**

Saber updates one aircraft's load, flags the sortie for attention, then receives a weather cancellation which is subsequently lifted.

**Start:** Thursday Original. Single-aircraft `KO NAV`, TO `13:00`, LD `14:00`, remark `LOW LEVEL`, stores `2 TKS`, no CX or flag.

Every bracket below is headed **KO NAV**. Its stores, remarks, flag and callsign cancellation are details of one words change.

| Press | Expected marks | Pending / To go out |
|---|---|---|
| 1. W, press the lit `2 TKS` chip | P short empty-stores mark | 1 [Stores 2 TKS → empty] |
| 2. Open C, select `2 TKS` again | Ø | 0 / — |
| 3. C, select `TPOD` as well | P stores `TPOD`, `2 TKS` | 1 [Stores 2 TKS → TPOD, 2 TKS] |
| 4. B, change `LOW LEVEL` to `HIGH LEVEL` | P both stores and `HIGH LEVEL` | 1 [Stores change + Remarks LOW LEVEL → HIGH LEVEL] |
| 5. Red-box that aircraft | P stores and `HIGH LEVEL`. Red box on. `KO` plain | 1 [Stores change + Remarks LOW LEVEL → HIGH LEVEL · flagged] |
| 6. CX, enter `WX`, press Cancel line | P `KO`, `HIGH LEVEL`, stores. CX and red box on. NAV and times plain | 1 [KO → KO · CX + Remarks LOW LEVEL → HIGH LEVEL · CX (WX) · flagged + Stores change] |
| 7. Issue AL1 | 1 `KO`, `HIGH LEVEL`, stores | 0 / — |
| 8. CX, Un-cancel | P `KO` and `HIGH LEVEL`. 1 stores. Red box stays | 1 [KO · CX → KO + Remarks HIGH LEVEL · CX (WX) · flagged → HIGH LEVEL · flagged] |
| 9. Clear red box | P `KO`, `HIGH LEVEL`. 1 stores | 1 [same cancellation removal, final remarks HIGH LEVEL without flag] |
| 10. Unpublish AL1 | P `HIGH LEVEL`, stores. `KO` plain, no CX, no flag | 1 [Remarks LOW LEVEL → HIGH LEVEL + Stores 2 TKS → TPOD, 2 TKS] |
| 11. W, press the TPOD chip | P `HIGH LEVEL` only | 1 [Remarks LOW LEVEL → HIGH LEVEL] |
| 12. Type `LOW LEVEL` back | Ø | 0 / — |

Check the stores' own chip decoration and the separate remark underline. The red warning box and CX styling are not substitutes for amendment paint.

**Cost:** Armourers prepare the wrong load, or a sortie appears cancelled after operations has reinstated it.

### A-12 — Move the duty holder to tomorrow

**Hunter, then Ranger · W, B and V · 15 minutes**

Hunter needs Ranger covering tomorrow's desk instead of today's.

**Start:** Wednesday and Thursday both Original. Wednesday `SXO 08:00–12:00`, Ranger alone. Thursday `SXO 08:00–12:00`, empty. Ranger eligible and free on Thursday. Friday is the untouched control day.

Use W's real puck drag onto the **empty people cell** of the other day. Take pictures of both day heads together.

| Press | Wednesday | Thursday |
|---|---|---|
| 1. Drag Ranger from Wednesday SXO to Thursday SXO | P empty SXO place. **1** [SXO, Ranger taken off — Hunter] | P Ranger. **1** [SXO, Ranger added — Hunter] |
| 2. W Undo | Ranger restored, Ø. **0 / —** | Empty, Ø. **0 / —** |
| 3. W Redo | Exactly step 1 | Exactly step 1 |
| 4. Open each Board in turn, return to W, reload | Exactly step 1 | Exactly step 1 |
| 5. Issue Wednesday AL1 alone | 1 empty SXO place. **0 / —** | P Ranger. **1** [Ranger added] |
| 6. R signs in, V, both as issued | Empty SXO with solid 1 on its empty place. No pending chip | Original empty SXO, plain. No pending chip |
| 7. R chooses Thursday Working draft | Wednesday unchanged | P Ranger. **1** [SXO, Ranger added — Hunter] |
| 8. H returns, issues Thursday AL1 | 1 empty place. **0 / —** | 1 Ranger. **0 / —** |
| 9. H unpublishes Wednesday alone | P empty place. **1** [Ranger taken off] | 1 Ranger. **0 / —** |
| 10. H drags Ranger from Thursday back to Wednesday | Ranger restored, Ø. **0 / —** | P empty place. **1** [SXO, Ranger taken off] |
| 11. H unpublishes Thursday AL1 | Ranger present, Ø. **0 / —** | Empty, Ø. **0 / —** |
| 12. R reopens both issued Originals | Ranger present, plain | Empty, plain |

For the empty desk, expect the corner mark on the editable add place and a small marked empty place on the issued face. There must never be one combined weekly move entry in place of the two days' own entries.

**Cost:** Ranger turns up on the wrong day, or two published versions give him responsibility for both desks without the scheduler seeing the discrepancy.

### O-11. Lines and ground items put out of order and back, with things changed on the way (Saber; Tue 14; Board)
**Start:** published. Ground Programme as shown.

| # | Press | Marks expected | Count |
|---|---|---|---|
| 1 | WAVE 1: drag RU above VL | none painted | 1: Order changed, formations |
| 2 | RU take-off `09:50` | 09:50 `w` | 2 |
| 3 | AL1 out | 09:50 `1` only | 0 |
| 4 | Drag RU back under VL | 09:50 `1` (travels with RU) | 1 |
| 5 | VL: drag jet #2 above #1, then Basher → Torch on that jet pair's second row | only Torch `w`; Outlaw, Hex and Warden none | 3: two orders, VL seat |
| 6 | Drag the jets back | Torch `w`, now on #1 | 2 |
| 7 | Ground: drag MEDICAL APPT (the 13:30 one) to the top | no ground word marked | 3 |
| 8 | Its remark: `ROOM 2` | ROOM 2 `w` only | 4 |
| 9 | Drag it back; clear the remark | none on the ground | 2. If 3, the cleared box is the known filed item [PUTBACK-EMPTY-VALUES] |
| 10 | Undo back to step 3, Redo forward | the same marks and count at every stop | same |
| 11 | Unpublish | 09:50 `w`, Torch `w` | 2: RU take-off, VL seat. **No order line** (the order is the Original's again) |

**Cost:** a reader sees times changed on lines that only moved.
**Minutes:** 7.

### N-1. The day's notes go by their words (Saber; Friday; Board, then Week; the first three rows on the phone too)

**Start:** Friday, notes `FOD CHECK`, `BRIEF IN MAIN`, `BUS 06:30`, published as the Original. All plain. D4964, D4965.

| Press | EXPECTED: the notes, and the count with "To go out" |
|---|---|
| Type each of the first two notes' words over the other. | No dots on any note. **1**, Day note · order changed. |
| Sign, publish AL1. Look on View-only Sched. | No note wears AL1's colour. AL1 stands in the line under Signed. |
| Unpublish AL1. Type the two back in their places. | No dots. **0**. |
| Remove `BUS 06:30`, add a note, type `BUS 06:30`. | No dots. **0**. |
| Drag `FOD CHECK` to the foot. | No dots on any of the three, `BUS 06:30` above all. **1**, order changed. |
| Sign, publish AL1, then look at each note. | None coloured. |
| Type `BUS 06:45` over `BUS 06:30`. | `BUS 06:45` alone dotted. **1**. |
| Publish AL2. Drag that note to the top. | It keeps AL2's colour where it now stands; the others plain. **1**, order changed. |
| Type `BUS 07:00` over it. Undo. | Dotted, then AL2's colour again. |
| Remove `FOD CHECK`, and type `FOD CHECK` over `BRIEF IN MAIN`. | No dots on `FOD CHECK`. The list names a note removed. |

Two notes of the very same words may trade a colour: accepted, never a FAIL.

### N-2. Four presses that once left a mark wrong (Saber; Friday and Thursday; Week)

**Start:** Thursday and Friday published, a man in the front seat of a Friday jet and nowhere else, a meeting with two people on Thursday; one Friday wave with three In-time lines, the lower two reading the same, typed before the Original is published. D98, AM20. The first, fourth and sixth rows each open in a fresh copy of this start, with only the Original out.

| Press | EXPECTED |
|---|---|
| In a copy of the world: Admin → Users, delete the man in the front seat. Back to Friday, and again after another week. | The emptied seat is marked as waiting, and it is counted. |
| Cancel a Common Programme row typed by hand (SODB, never one that came from an input) with the reason `WX`. Publish AL1. Change a time elsewhere on Friday. Open the cancelled row's reason again, press Save reason with `WX` unchanged. | The row keeps AL1's look, not dotted. The count does not move. |
| Press Undo once. | The time changed elsewhere goes back: the unchanged Save reason was no step. |
| Put a man of Thursday's meeting into the Friday front seat and publish AL1. Put another man there. Now drag the first man from Thursday's meeting onto the seat. | The seat reads as AL1 did and wears AL1's mark again at once; Friday **0**. Thursday waits for its meeting. |
| Undo, Redo, another week and back. | The same each time as before the press, and after it. |
| Friday, the wave with the three In-time lines of the start: remove the top one. Then retime one of the two. | After the removal every In-time line of the wave is marked. After the retime the changed line is marked and its twin is not. |

### N-3. A callsign changed after an amendment keeps every In-time line's colour (Saber; Friday; Board, then Week and View-only Sched; the first table on the phone too)

**Start:** Friday, one flying wave, its first formation's callsign `VL`, two In-time lines: `IN TIME 06:00` and `VL 07:00`. Publish the Original. An In-time line goes in by **+ In-time** on the Board, and by typing over the line. D98, D2618, D4531. Read the colour of EACH line, by its look on screen and by its words' mark, and write all of them down each time.

| Press | EXPECTED: the lines from the top |
|---|---|
| Type `IN TIME 06:00 WX` over the first, `VL HOT 07:10` over the second, add a third: `IN TIME 06:00`. Sign, publish AL1. | AL1's colour with a solid line, the same, plain. |
| Change the callsign alone, `VL` to `RU`. | The same three. **1** pending, the callsign alone. |
| Look at the Week, at View-only Sched's issued face, and back at AL1. | The same three on each. |
| Sign, publish AL2. | The same colours, AL1's without the solid line now; the third plain. |
| Unpublish AL2, then Undo, Redo, another week and back, reload. | The same three each time. |
| Change the callsign to `HAWK`, and retime the third line to `IN TIME 06:10`. | The first two keep AL1's colour; the third alone is dotted. |

**Second table, a fresh world.** Callsign `VL 600`, three lines: `VL 600`, `HELO 07:00`, `RU 07:10`. Publish the Original.

| Press | EXPECTED: the lines from the top |
|---|---|
| Type `VL 06:00` over the first. Sign, publish AL1. | AL1's colour, plain, plain. |
| Change the callsign to `VL`. | The same. "To go out" names the callsign alone. |
| Type `RU 07:20` over the third. | AL1's colour, plain, dotted. |
| Sign, publish AL2. Look back at AL1, then at AL2. | AL2: AL1's colour, plain, AL2's. AL1: AL1's colour, plain, plain. |
| Remove the second line. | Every line left is dotted: a line taken off and nothing else marks the wave's whole list. As built, never a FAIL. |
