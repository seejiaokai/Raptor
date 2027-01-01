# Walk order w6: the same questions on a newer build, two walkers

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: A1, A2, A5, A6 [POSTING], A7. Five cases, about 50 minutes, the install included. (There is no A3 and no A4: they wait for the owner.)
- **Part b** walks ONLY these, in this order: B1, B2, B3 [POSTING], B4 [WEEKS], B5, B6. Six cases, about 60 minutes, the install included.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the saved days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**Your question:** whose name stands by each waiting change, where a line of the Ground Programme stands, and whether anything beside them has moved. The build is newer than the one walked before: take nothing as known to work. You do not sign off.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w6; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 08e4c4c91bdb203cddb84e64152678ee140d7109`, check it out, print `git rev-parse HEAD`: it must be `08e4c4c91bdb203cddb84e64152678ee140d7109`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
   **The saved days and the presses:** `git fetch origin a6bc99b3589798b2641dfc9bd378e181186ce425`, then for each file `git show a6bc99b3589798b2641dfc9bd378e181186ce425:<name> > <your working folder>/<name>`: `w6kit.mjs`, `base.json`, `early-issued.json`, `top-issued.json`, `dates-one-issued.json`, `dates-three-issued.json`. Keep the folder outside the repository's own folders, and never push what is in it.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   The browser, at both sizes: the installed one, `/usr/bin/google-chrome`. Install no other.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second case, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w6-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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
**Never delete Ranger, Saber or Hunter:** they must sign in again. Hex signs in too. Whoever this order posts out or deletes is Nomad or Cinder, who have no sign-in.
Hidden ids for a script: Ranger `bane`, Saber `stiff`, Hunter `prowler`, Blade `slash`, Cinder `ammo`, Static `wolf`, Drifter `slipway`, Piston `pump`, Ace `dj`, Nomad `pike`, Hex `rocky`, Kestrel `kes9`, Osprey `osp9`; the crowd pucks `all` and `allavail`.

## How to walk

- **Your part's cases, in the order they stand** (the minutes are estimates). If time runs out, stop at a finished case and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864, mouse and keyboard. P = phone, 402 × 874, by touch, in the same installed Chrome: that is what `K.openWhole('phone', …)` opens, and its drags are a finger's. The phone engine is not asked for in this order. Each case names its size.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. **Each scenario, and each size, begins in a fresh world** unless it says "one world". Right after building a world, prove one thing you made is there.
- **The saved days and the presses are ready.** `w6kit.mjs` holds the presses on the app's own controls; the host ran every one of them on the built app, 2 Jan 27. It stands on `raptor-port/scripts/handpass/lbp-lib.mjs`, which serves the build inside the test browser, sets the clock and signs people in. Read both files before your first script. Run from `raptor-port/`: `WORLDS=<your working folder> CHROMIUM_PATH=/usr/bin/google-chrome WR4_OUT=<your picture folder> WR4_NEW=<full path of raptor-port/dist> node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`; your script begins `import * as K from '<full path>/w6kit.mjs'`. Write no other helper but what it lacks. Its presses bring a control into view before they press it: so for every control met for the first time take a picture first, and say where it was if a person would have had to look for it. **Read what a press did on the screen, in its picture, and not only from the script.**
- **A saved day can come back short.** The test browser sometimes loses the last records of a saved day as it puts it back; people, days or changes are then missing, and that is not the app. So open every saved day with `K.openWhole`, and carry a day on with `K.later`: each compares the records in the browser with the file's, prints `<n> of <n> records`, and lays a short one again before anybody signs in. **Look for that line after every opening.** Without it, or with two different numbers, nothing seen in that world counts: close it and open it again. Laying the file's own records again in this way is the one write to storage allowed.
- **Press, never plant.** No other writing to storage, no calling the app's code to change anything, no forced state. Reading from the page is fine. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got: a state no press can make is itself worth saying.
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
- A published day that NAMES the person (a seat, a desk, a row, his own input), before the date of his posting out, reading "1 pending" with "Posted out": ruled (D321). A published day BEFORE that date where he is only in the ALL AVAIL crowd must read nothing pending for it (D327): one that does is a finding. From the date on he is out of the crowd, so a published day then rightly waits, on the line "‹row› · who it stands for": never a finding.
- A line about Logic values, the brief setting on a day saved before names were kept, and a meeting the app itself put on as a day went out: no name is right.
- The meeting's own OIL switch kept by each plan apart: the owner's to decide, RECORD. An OIL switch on a day coming back with the version loaded: as built, RECORD.
- Older, on the live app too, and written down already. Note one in a line if you meet it, and go on: a meeting a posting out has just cut short, clashing with itself ("Conflict: X & X", no name); one sick leave telling two lines on its own day; an overseas duty rejected and put back reading "under Unavailable → under Unavailable"; people who stayed in a shared meeting wearing a mark after another was taken off; the blue line of a downward drag drawn above the row; the note "added to the ground programme" for ALL AVAIL; the note after undoing a change to LL; the note after Unpublish when nothing waits.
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
7. The number of pictures, the branch, and as the very last line: `END: <done> of <your part's cases>`.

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
- **A posting out:** Leave War → the month (`[data-testid="month-JUL"]`) → the person's day (`[data-testid="cell-pike-2026-07-24"]`) → **Post out** (`bid-postout`; if it is not in sight, behind **⋯**) → **Delete** (`po-delete`) → **Post out** (`po-confirm`) → "Delete Nomad?" → **Delete** (`po-delete-go`). A posting already set opens from the same day; its date is `postout-date`.
- **Users:** the search `#accFind`, a row `.acc-row .acc-tap`, **Delete** `#accEdDel` (it asks once more on the same button).
- **Waiting and history:** the count on a day's head `.day-head .dpend`; the window `.chgwin`, its lines `.pl-item`, the place `.pl-where`, the words `.pl-chg`, the name and time `.pl-who`.
- **Plans:** a day's plans button `[data-planmenu="2"]`; in its menu a plan `[data-plansel]`, **+ Alt Plan** `[data-plandup]`. **An input's own buttons:** `[data-acc="g"]` Accept or → Ground, `"u"` → Unavail, `"x"` Reject, under **Personal Inputs** (folded: `[data-pitog]`) or on its row under Unavailable.

## The rules, the saved days, and the short forms

**The rules, EXPECTED in every case.**
- *Names (D4780).* "To go out" names whoever made each waiting change, found by what it belongs to: its plan, the whole day, or the input or person it is about. Picking a plan and coming back to the SAME plan leaves every line, name, time and the count of that plan as
  they were. Two plans may differ from each other. What a plan already differed by as the day last went out names whoever brought that plan in last (reading 1). "+ Alt Plan" names nobody (reading 3). "Earlier" after ordinary presses where one maker is plain is a FAIL; after
  a rare order of presses, RECORD it with the presses.
- *Inputs (D4781, D4783).* A pick puts no input on and takes none off. On: on every plan, with the same time, remark, people and marks. Rejected, deleted, moved to another day or under Unavailable: on none. No pick opens an OIL question or list.
- *Back to what went out (D98).* No line, no name, no count, no "order changed".
- "All changes" stays one list in order of time, each line with its own maker.

### What the host proved on the built app, 1 Jan 2027 (it wins over every line of the cases that differs)

- **The clock only goes forward.** The saved days were kept before 08:30. Open them at 10:00, and carry each on at a LATER time than it was kept (10:20, then 10:40, and so on). Reopened at an earlier time, "To go out" reads "earlier" for a change whose maker is plain: that is the clock going backwards, never a finding.
- **The demo week is not empty.** Wed, Thu and Fri of 20 July carry demo Ground rows, and Thursday holds a demo Meeting of Ranger and Saber at 10:00, Wednesday a demo Sports afternoon. The saved days have those rows and those two inputs off already. Flying, duties, sims, Common rows and notes of the demo stay.
- **Free on Wed to Fri:** Ranger, Nomad, Saber, Hunter, Blade, Cinder, Drifter, Pixel. Thursday has two demo warnings (Gambit, Saint): they change no count. REVIEW and LUNCH wear a LATE tag in every world: as built.
- **A look at a saved plan is offered on a DRAFT day alone** (View-only Sched). On an ISSUED day that list holds only the issued versions and the working draft: wherever a case asks for a look at a plan on an issued day, pick the plan, read it, and pick the first one again; say so in your report. "Switch to this plan" need not be there.
- **Accept** reads **→ Ground** (beside **→ Unavail** or **Reject**) for named people; **Accept** itself stands only for ALL and ALL AVAIL. On another day the input covers, the button reads **Reject · Fri**.
- **Delete** in an input's window of one person deletes at once. **Unpublish** withdrew at one press.
- **Accepting on a day an input covers:** a Wed to Fri meeting lands on Wednesday; Reject there, then → Ground on Friday.
- **A bar dropped so that it covers Sat or Sun asks the OIL question first:** answer Yes, and go on.
- **The members' switch** (Inputs → the gear → "Members may file duties for others") is on already.
- **Away works:** with the week of 13 July on the schedule, dates may be changed by the window and by the bar, as Hunter and as Ranger.

### The saved days

Each opens with nobody signed in, on Wed 15 Jul 2026, and holds the week of Mon 20 Jul.

| File | What it holds |
|---|---|
| `base` | Nothing on the Ground Programme of Wed 22, Thu 23 and Fri 24. No day out. No second plan. Mon 20 and Tue 21 keep the demo's rows; Tuesday's are GROUND SCHOOL - EW 09:00 and MEDICAL APPT 13:30. |
| `early-issued` | Friday out: EARLY typed 08:00, REVIEW (Ranger's meeting, 09:00–10:00) and BRIEF typed 10:00. **0** |
| `top-issued` | Friday out: REVIEW first (dragged there), then EARLY 08:00, BRIEF 10:00. **0** |
| `dates-one-issued` | Wed, Thu and Fri out. Wed MAP 08:00, CAR 12:00. Thu KIT 08:00, BUS 12:00. Fri EARLY 08:00, BRIEF 10:00 and last, dragged there, REVIEW: Ranger's, Friday alone, no "till" printed. Friday has Plans A and B alike, A live. **0** on each. |
| `dates-three-issued` | The same, but REVIEW runs Wed 22 to Fri 24, its row on Friday, "till 24 Jul" printed. **0** on each. |

**Prove each opening:** the records line, then the date the app shows, then the day's rows and its **0**, before the first press.

### The presses, by name

`w = await K.openWhole('desk', K.saved('<file>'), '10:00')` opens a saved day (`'phone'` for the phone), then `K.L.as(w, 'S')` signs in, `'H'` and `'R'` alike, and stands on the week of 20 July (**Here**). `K.away(w, 'H')` signs in and leaves the week of 13 July on the schedule (**Away**). `w = await K.later(w, 'H', '10:20')` carries the day on to a new page at that time and signs Hunter in; with a date behind it, `K.later(w, 'S', '08:00', '2026-07-24')`, on that morning. `K.tick(w, 3)` sends the clock on three minutes, so that two presses carry two times: use it between any two presses whose times a case compares.
Days of the week: `K.TUE`, `K.WED`, `K.THU`, `K.FRI`; `K.iso(K.FRI)` is 2026-07-24. `K.iidOf(w, 'REVIEW')` finds an input by its title.
`K.file(w, { who, title, a, b, from, to, remark, type, tillOn })` files an input. `K.change(w, id, async () => { … })` opens it, does what stands inside (`K.dates(w, first, last)`, `K.times(w, '07:00', '08:00')`, `K.people(w, ['slash'])`), and saves. `K.bar(w, id, from, to)` carries its bar on the Calendar. `K.L.acc(w, day, id, 'x')` is Reject, `'g'` is → Ground. After any of Inputs or the Leave War, `K.week(w)` brings back Edit Schedule on the week of 20 July; `K.week(w, '27/07/2026')` the next one.
`K.board`, `K.done`, `K.item`, `K.box`, `K.drag`, `K.autosort`, `K.undo(w)`, `K.undo(w, true)` for Redo, `K.L.copyPlan(w, day)`, `K.L.pick(w, day, 'Plan B')`, `K.L.load(w, day)` (the Original), `K.L.publish(w, day)` (four names, then Publish day), `K.L.amend(w, day)`. `K.read(w, '<case>', '<step>', [days])`, `K.counts(w, '<case>', day)`, `K.rings(w)`, `K.pic(w, '<name>')`.
`K.postOut(w, 'pike', '2026-07-24')` posts Nomad out with Delete from that day; `K.rePost(w, 'pike', '2026-07-25', '2026-07-24')` gives a posting already set another date. **M** is whoever made this run.

- **S** = Saber (master admin, working on 142). **H** = Hunter (142's second admin). **R** = Ranger (142's member). 
- **PC** = 1536 × 864, mouse and keys. **Phone** = 402 × 874, by finger. Sideways = 874 × 402.
- **Board** = Edit Schedule → press the date. **Week** = Done, the blue tick on a phone. Change people by Done → Logout → sign in. Finish Undo and Redo before Logout. One browser, one tab. R changes his own inputs, checks his filing and the issued face. Where R cannot read the working list, keep a separate run to each stopping point, then sign in as H to read it. Never try to use R's Undo as H.
- **File** = Inputs → List → + Input → Person → Type → Title → first date → last date → Duration → Add. For one day press its date twice. **Change** = press the input, change the named boxes, Save. Choose **All dates** if needed.
- **Accept** = open Personal Inputs and press **→ Ground** on the rejected input, or **Accept** where shown. **Reject** = press **Reject** there. The ✕ at the end of an input's Ground row takes the row off. **Delete** in its window deletes the filing.
- **Pick** = press the current plan's name, then the wanted plan. **Copy** = Live working copy, or the current plan's name → **+ Alt Plan**. **Look** = choose the saved plan on View-only Sched without making it live. Use **Switch to this plan** where offered.
- **Sign** = choose a name in **CUR CK**, **SKED CK**, **PLANNED BY**, **APPROVED BY**, in turn. Check the day after each choice. **Issue** = sign → **Publish day**. Check ORIG. An amendment needs four fresh names → **Publish AL1**, then **Publish AL2**. Keep the issued **Signed** line separate from the four working names.
- **Drag X onto Y** = carry X by its dotted grip. Going up, X lands immediately above Y. Going down, immediately below Y. Follow the line under the pointer or finger and the flash where it lands. A Ground row has a grip on the Board only. No arrows.
- **Sort all** = **Sort all → Sort all**. On the phone open **⋯** first. The first press opens the question and changes nothing.

### What to read after every press

The following expectations apply to every row below.

| Check | EXPECTED |
|---|---|
| Order, D4882 | Read the actual rows from top to bottom. The Board and Week agree. A new Start or End anywhere, cleared time, remark or change of people moves no standing Ground row. A drag moves that row alone. A new typed row stays at the foot until moved by hand or sorted. |
| Arrival, D4882 | File, Accept, move here, return from Unavailable or replace ALL AVAIL with names. On each plan insert by the rule below among the rows showing there now. Count later rows above the gap and earlier rows below it, including the tie rule. Take the fewest wrong, the lowest gap if tied. Ignore departed lines. Keep every other pair in place. |
| Sorting, D4882 | Earliest first. At one start, typed lines in creation order, then inputs in filing order. No start last, in the same order. A dragged line has no exemption. |
| Ring, D4882, D4884 | **Ring X** means the actor's cyan box on the Board around X, including an issued input coming back. Check immediately and after about six seconds. ALL or ALL AVAIL rings on Common. A second arrival starts its own full six seconds. On the Week only Accept **there** rings. No fresh ring from a time, drag, sort, Undo, Redo, pick, look, load or template. None on View-only Sched or an issued copy. A picked plan never lights a line afresh. Keep the drag flash and amendment marks separate. |
| Count, D4165, D4166, D4167 | **1**, **2**, etc. mean that many pending. Open **N pending → To go out**. Check every line, name and time. An addition or removal counts once. Only retained rows can make a further Order difference. All times on one retained item count together. |
| Order changed, D4882 | Compare each retained pair with issue. If reversed, excuse it only if the sort rule puts it in issued order at the issued starts **and** in today's order at today's starts. Count the remaining turns once per list. A time alone never turns a pair. |
| Names, D4780, D4781 | **Order S, H** means one line, both surviving makers, newest last, at the newest surviving turn's time. Removing turns nothing. A return can turn a pair. Name whoever put it back for that pair, even on a parked plan. Keep the other pairs' makers. A picker owns only differences already belonging to that plan at issue. A copy inherits the names. Check History against each name and time. |
| History, D4078, D4135 | Open **History → All changes**, by **Item** and **Who**. One genuine drag writes one order line. A moving section sort writes **Ground · Auto sorted**. A moving day sort writes **Every section on Fri sorted**. A sort that moves nothing says **Already in order** and writes nothing. Check the latter as the promised behaviour of this build. |
| Restoration, D98, D103, D178 | **0** means no waiting line, count or amendment. Restoring signed working content restores its four names. Publishing uses the working names. Undo restores the whole previous list on each plan, including a dragged place. Redo restores the whole result. Neither inserts afresh. The issued face keeps its issued rows, times and signatures until the next issue. |
| Plans, D4781, D4783, D4785 | One input on every plan or none. Each plan keeps its own typed lines and order. A look writes nothing. Picks and loads give no ring. A draft has History and no pending count. |
| Loads, D4885 | **Load V** = look at version V on Edit Schedule or the Board → **Load onto working copy** → where it asks, **Discard N edits & load — confirm**. It puts no input on a day and takes none off, that day or any other. An input that is on goes to V's place for it, or to its time if V never had it. N counts no change to an input. **Box X, reason** = the box "Left out when V was loaded" on that day of the live copy, one line an input: name, people, reason. **No box** = check both pages. Read the passing note each time. |
| Marks, D2619 | A changed time waits with a dotted underline. On the newest issued amendment it has a solid underline. Returning the value clears its waiting mark. |

Read an unchanged count even when the order changes. Check for an extra line as carefully as a missing one. A mere opening, look or confirmation question leaves the working day unchanged. Apply the ring rules even in rows that only give the order and count. A Board + Item also rings when added. For an arrival from Inputs go straight to the destination Board inside six seconds. Repeat from the saved start for the lists if necessary. A member cannot see his Board ring. A later sign-in never inherits it.

After each case, finish the Undo sequence, leave and return, reload, then sign out and back in. Compare the saved day, plan, filings, times, marks, names and both lists with the last picture. When actions must fit inside a ring, take a continuous picture sequence first. Use a separate run stopped at each press for the lists and History.

On the phone take a picture within 100 ms of lifting the finger and another once settled. Inspect the pictures. Three genuine failed attempts at a gesture → picture the obstruction, mark **NOT DONE**, carry on with independent cases.

**EXPECTED** gets PASS or FAIL. **RECORD** gets the result and picture without a verdict on the open point. A wrong known name fails. Keep the presses for every unexpected “earlier”.

### The dates, and how each step is read

- **After every Save or drop in A1 and A2**, read the range in Inputs. Check Wed, Thu, Fri and any day touched on either side (`K.read` prints each day's rows, count and lines, and takes its picture). Only the stated day has a programme row, exactly one on the live plan and one in its place on each alternative when looked at. On every other day the two typed lines stay in the order above. Check the filing on each covered date, none outside, and no duplicate on Common or under Unavailable. A disappeared row fails even if the count is right. Compare all three **To go out** lists with issue. Unmentioned issued dates read **0**. A covered date with the row elsewhere still has its filing. Losing that filing counts once (D114). A change to printed till words counts once on a retained item (D189, D953). Never add those words a second time to a whole item arriving or leaving. No Order for a date or till change alone.
- **Undo and Redo at every step.** On Inputs, before changing hands, Undo once to the **whole preceding row of the table** (first step to the issued start), Redo once to this row. Press Undo and Redo straight after the Save, before any plan is picked: a pick is an Undo step of its own, and it clears the Redo. Check dates, each list, count, makers and marks again. Read the other plan in a separate repeat, or as the very last press. Neither rings. For Away or R use separate repeats ending just after Undo and just after Redo, then open the week as H for each comparison. Keep a clean straight-through run as well. Check a fresh arrival's ring in a separate immediate pass by H. Wait out any previous ring first. Opening a week late never starts the timer.

## Part a: Your cases, on the desktop

### A1. A meeting of three days, its first date unchanged (about 13 minutes)

`dates-three-issued` for every run, a fresh copy each time. The rulings: D4882 (where the line stands), D4780 (the name), D189 and D953 (the "till" words), D114 (a line and its filing count once), D98.

| Press | EXPECTED |
|---|---|
| Cut Wed–Fri to Wed–Thu. | Wed **MAP, REVIEW, CAR**, **1** REVIEW now here M. Ring REVIEW on Wed. Thu KIT, BUS, **1** till Thursday M. Fri EARLY, BRIEF, **1** removal M. The filing prints till Thursday. No Order. |
| Undo. | Wed MAP, CAR. Thu KIT, BUS. Fri **EARLY, BRIEF, REVIEW**. Wed–Fri again. **0** on each. No ring. |
| Redo. | Wed MAP, REVIEW, CAR. Thu KIT, BUS. Fri EARLY, BRIEF. **1** each M as on the cut. No ring. |
| Extend back to Wed–Fri by Save. | Wed MAP, REVIEW, CAR, **1** placement M. Thu KIT, BUS, **0**. Fri EARLY, BRIEF, **1** on Wednesday M. No ring. The Wednesday row stays. |
| Undo and Redo the extension. | First the cut, then the extension with those exact lists and counts. Neither puts a line on Friday. |

**The runs.** Runs 1 to 4 use the window (Inputs → List → REVIEW → dates → Save).
1. H, Here: the whole table. Read Plan B at the end, by picking it and picking A again: the same rows, count, name and time there.
2. R, Here: the cut, then the extension, no Undo between; then H signs in and reads. M is Ranger.
3. H, Away: the cut and the extension one straight after the other, then open the week of 20 July.
4. R, Away: the same; then H signs in and reads.

**By the Calendar's bar**, its length kept. 5: R, Here. 6: H, Away.

| Press | EXPECTED |
|---|---|
| Carry Wed 22 to Tue 21. | The filing runs Tue to Thu. Tue GROUND SCHOOL - EW, **REVIEW**, MEDICAL APPT, a draft with no count. Wed MAP, CAR and Thu KIT, BUS, **1** each: till Thursday, M. Fri EARLY, BRIEF, **1** removal M. |
| Carry Tue 21 back to Wed 22. | Tue its two demo rows, a draft. Wed MAP, **REVIEW**, CAR, **1** on the programme M. Thu KIT, BUS, **0**. Fri EARLY, BRIEF, **1** on Wednesday's programme M. |
| In run 6: Undo, Undo, Redo, Redo, straight after the second drop, before any look at a plan. | The row before, the start (**0** on each day, Fri EARLY, BRIEF, REVIEW), then forward again the same way. No ring. |

After every run: no name but M's, and never "earlier", on any day. Reload, sign in as S, read once more.

**Picture:** in every run Wednesday's and Friday's open lists with the dates back at Wed to Fri.

### A2. The same meeting, its row on Wednesday (about 6 minutes)

`base`. S types KIT 08:00–08:30 and BUS 12:00–12:30 on Thursday's Board, and files REVIEW for Ranger (`bane`), Wed 22 to Fri 24, 09:00–10:00: its row lands on Wednesday. S publishes Wed, Thu, Fri. Each **0**. Keep that day (`await K.keep(w)`), and open each run from it at 10:20. D4882, D4780, D114, D189.

| Run | Press | EXPECTED |
|---|---|---|
| 1. H, Here, by the window | The dates made Thu 23 to Fri 24. | Wed no REVIEW, **1** no longer on this day, H. Thu **KIT, REVIEW, BUS**, **1** on the programme, H. Fri **0**. |
| 2. R, Away, by the window | The same. | The same, M Ranger. |
| 3. H, Away, by the bar | Wed 22 carried to Thu 23: the meeting runs Thu to Sat, "till 25 Jul". The OIL question comes first: the press answers Yes. | Wed **1**, Thu **1** (KIT, REVIEW, BUS), Fri **1** (the till words), each H. |
| 4. R, Here, by the bar | The same. | The same, M Ranger. |
| 1, carried on | S signs in and puts the dates back to Wed 22 to Fri 24 by the window. | The row stays on Thursday: KIT, REVIEW, BUS. Thu **1**, on the programme: **H**, who brought it there. Fri **0**. RECORD Wednesday's line, its words, name and time. |

**Picture:** Thursday's open list in each run, and after S put the dates back.

### A5. What must not have moved (about 6 minutes)

`dates-one-issued`. The rulings: D98, D4780, D4781, D4882, D4167, D4885, D2619.

| Press | EXPECTED |
|---|---|
| H picks B, A, B; + Alt Plan (C); picks A. Nothing else changed. | EARLY, BRIEF, REVIEW and **0** at every step, on all three days. No ring, no name, no mark. |
| H looks at Original and loads it. | The same, **0**. No box. |
| S signs in and on Friday's Board drags REVIEW onto BRIEF. | EARLY, REVIEW, BRIEF. **1** Order S. |
| `K.tick`. S puts ROOM 2 in BRIEF's remark box on the Board (`K.box(w, 'gr:4.<its row, from 0>.rmks', 'ROOM 2')`). | **2**, both S. |
| `K.counts(w, 'A5', K.FRI)`. | The same number on the day's head on the week, on the window's "To go out" tab, on the Board and in the AMENDMENTS box, and as many lines in the list. RECORD any place that says otherwise, with its words. |
| S: Undo. Undo. Redo. Redo. | **1** Order S; **0**; **1**; **2**. Each list, count, mark and name as it stood then. |
| H signs in and loads Original ("Discard 2 edits & load — confirm"). | EARLY, BRIEF, REVIEW, **0**, no box. |
| H: Undo. Redo. | EARLY, REVIEW, BRIEF, ROOM 2, **2**, both **S**, at S's times. Then **0**. |
| H: Undo again, signs out. Reload, S signs in. | **2**, both S. No ring. |
| S signs and publishes AL1 (`K.L.amend`). | **0**. AL1 holds both changes; Original, looked at, still reads EARLY, BRIEF, REVIEW. |

**Picture:** the four counts beside one another, and the list after H's Undo of the load.

### A6. [POSTING] A posting out that cuts a meeting short (about 13 minutes)

**The rules of A6 and B3.** A posting out with **Delete** runs by itself on its date. It takes the person off, and ends a meeting that runs on past that date the day before it.
- **EXPECTED** "To go out" names **whoever set the date the posting ran on** for what it did, on every published day it changed: the new "till" words, a line that came to or left a day, a changed order, a person's own part (D4780). It counts as of the day it RAN, so it stands for a part changed before that night too. The time printed beside the name: RECORD it.
- **EXPECTED** Whatever somebody changed by hand, before or after that night, and which still differs, stays theirs. A posting that changed nothing of an input is never named for it (D4780).
- "earlier" or no name for what the posting did is a **FAIL** in these cases, and so is any other person's name.
- **EXPECTED** In All changes no line says that a person did something that night who did not: the app did it by itself, and such a line carries no name (D2808). RECORD whether All changes tells of it at all; no line there is no fault.
- Friday stays a draft in these cases unless one says otherwise. From the posting's date on he is out of the ALL AVAIL crowd, as "Not findings" says.
- On the morning of the posting RECORD once what Inputs, Leave War and the bell show of Nomad and his meeting.

"The night" is `K.later(w, '<who>', '08:00', '<the posting's date>')`.

**P1. One person, the row on the first day.** `base`. S files REVIEW for Nomad (`pike`), Wed 22 to Fri 24, 09:00–10:00, and publishes Wed and Thu. H (10:20) posts Nomad out with Delete from Fri 24. **EXPECTED** nothing waits yet. The night, and the first to sign in is **R**; then `K.later` to 08:30 that morning with S. **EXPECTED** Wed REVIEW still there, **1**: "till 24 Jul" → "till 23 Jul", **H**. Thu **1**, the same, **H**. The filing ends Thu 23. S signs and publishes AL1 for Wednesday: Wed **0**, Thu still **1** H.

**P2. "till" not shown.** As P1, but the meeting filed with its till tick off (`tillOn: false`). **EXPECTED** after the night Wed and Thu **0**: nothing those days print has changed (D189).

**P3. Made longer by hand first.** `base`. S files REVIEW for Nomad on **Wed 22 alone** and publishes Wed. Two runs: in the first S makes it Wed to Fri, then H posts him out from Fri 24; in the second H posts him out first, and S makes it longer after. Before the night **EXPECTED** Wed **1**, "till 24 Jul", **S**. After the night **EXPECTED** Wed **1**, "till 23 Jul", **H**, in both runs.

**P4. The row comes back into another order.** `base`. S types MAP 08:00–08:30 on Wednesday, files REVIEW for Nomad, Wed 22 to Fri 24, 09:00–10:00, drags REVIEW onto MAP (REVIEW, MAP) and publishes Wed. S (10:10) rejects it on Wednesday and presses → Ground on Friday: Wed MAP, **1** S. H (10:20) posts Nomad out from Fri 24. After the night **EXPECTED** Wed **MAP, REVIEW**, **2**: the till words, **H**; Order changed, **H**. S's press put it on Friday, never here. Once with the till tick on, once with it off (then **1**, the Order alone, **H**).

**P5. Cut by hand, and the posting finds nothing to do.** `base`. S files REVIEW for Nomad, Wed 22 to Fri 24, publishes Wed and Thu, then ends it on Thu 23 by hand: **1** S on each. H posts Nomad out from Fri 24. After the night **EXPECTED** Wed and Thu **1** each, **S**, at S's time. **H here is a FAIL.**

**Picture:** in each, Wednesday's open list before the night and after it, and the posting's window with its date.

### A7. Paths of your own (about 8 minutes)

On a fresh copy of any saved day, by two or three hands. Begin with what you trust least after A1 to A6. One question: does "To go out" ever name somebody who did not do it, say "earlier" or nothing where the maker is plain, or a line of the Ground Programme move by itself? Write the presses down as you go. Counts as a case once two paths are walked and reported.

## Part b: Your cases, on the desktop (D) and the phone (P)

### B1. The ring, when the week is opened late (about 10 minutes)

The ruling is D4882: an input that comes onto the Ground Programme goes to its time and wears the just-added ring, which fades about six seconds after **it came**, not after the week was opened. The times below are from the Save or the drop; `w.at` holds that moment, and the host's own run had the Board open 2.6 to 2.9 s after it. Take one picture as the Board opens, one at about five seconds and one at about seven.

| Press, this week (13 July) left open | EXPECTED |
|---|---|
| 1. D. `dates-one-issued`. H, Away, by the bar: REVIEW from Fri 24 to Thu 23. At once open the week of 20 July and Thursday's Board. | KIT, **REVIEW**, BUS, ring REVIEW. Gone by about six seconds after the drop. Thu **1** H, Fri **1** H. |
| 2. D. The same, and straight back to Fri 24; then open the week and Friday's Board. | EARLY, **REVIEW**, BRIEF, ring REVIEW, **1** Order H. Thursday's Board: no ring, **0**. |
| 3. D and P. The same as 1, by the window. | As 1, at each size. |
| 4. D and P. `early-issued`. H, Away, files NEWONE for Blade, Fri 24, 09:30–09:45. Open the week and Friday's Board. | EARLY, REVIEW, **NEWONE**, BRIEF, ring NEWONE alone. **1** H. |
| 5. D. As 4, but wait seven seconds on Inputs before opening the week. | The same rows and count. **No ring.** |
| 6. D. Ring over, H, Away again (`K.week(w, '13/07/2026')`), gives NEWONE 11:00–11:15 and opens the week at once. | The row has not moved. No ring. |
| 7. D. `dates-one-issued`. H, Away, by the window: REVIEW to Thu 23, then Undo on Inputs, then open the week. | Fri EARLY, BRIEF, REVIEW, **0**. Thu KIT, BUS, **0**. No ring on either. |
| 8. D. `early-issued`, Here. H rejects REVIEW, waits seven seconds, → Ground; at once the week of 13 July, back to 20 July, and Friday's Board. | EARLY, REVIEW, BRIEF, **0**, ring REVIEW for what is left of its six seconds, none after. Turning the week starts nothing again. |

On the week itself only a line accepted there wears the ring (D4884): in rows 1 to 7 RECORD whether the week shows one.
**Picture:** the Board as it opens and after the six seconds, for rows 1, 2, 3 on the phone, 4 and 5.

### B2. Sick leave filed by the second admin (about 9 minutes)

The rulings: D4780 (the name of whoever made that very change), D4540 (one person's own part is one change), D98.

**First ending, D, then the same at P.** `base`. S files LL for Ranger, Hex, Nomad and Blade (`who: ['bane', 'rocky', 'pike', 'slash']`, `type: 'LL'`), Mon 20 to Fri 24, all day, remark TRIP, and publishes Wed and Thu. On Thursday's Board, under Unavailable, S makes Hex's own remark TRIP HEX (`K.remark(w, id, 'rocky', 'TRIP HEX')`).

| Press | EXPECTED |
|---|---|
| Read Wed and Thu. | **1** each: Hex, his own now, TRIP → TRIP HEX, **S**. |
| H (10:20) files ATT C for Hex on **Wed 22 alone**, remark FEVER, No document. Read Inputs. | Hex's LL stands before and after Wednesday, both with his remark; ATT C on Wednesday. The other three untouched. |
| Read Thu. | **1**, the same words, **S, at S's time**. H here is a FAIL. |
| Read Wed. | Every line that tells of the sick leave is **H**'s. RECORD the lines, word for word. |
| H: Undo, read Thu. Redo, read Thu. | **S** and S's time at both. |
| `K.tick`. On Thursday's Board H makes Hex's remark TRIP BACK (`K.remark(w, null, 'rocky', 'TRIP BACK')`: the piece that stands there now). | Thu **1**, **H**, at this time. |
| S signs in after a reload. | The same. |

**Second ending, D: a leave of one person's own.** `base`. S files LL for Blade alone, Mon 20 to Fri 24, remark TRIP, and publishes Wed, Thu and Fri. H files ATT C for Blade on Wed 22. **EXPECTED** Thu **0** and Fri **0**: nothing there has changed, and no name (D98). On a fresh copy S first changes his remark on Thursday to TRIP BLADE (Wed, Thu, Fri **1** S each), then H files the same ATT C. **EXPECTED** Thu and Fri **1** each, still **S**, at S's time.

**Third ending, D: two sick leaves.** The first ending again, then H files a second ATT C for Hex, on **Mon 20**. **EXPECTED** Thu still **1**, **S**.

**Picture:** Thursday's open list before and after H's filing, in each ending, and the List with the pieces of the leave.

### B3. [POSTING] The same, with two people, and the meeting changed by hand after the night (about 10 minutes)

The rules stand under A6, "The rules of A6 and B3", and are yours here. D only.

**P6. Two people, out before.** `base`. S files REVIEW for Nomad and Cinder (`who: ['pike', 'ammo']`), Wed 22 to Fri 24, 09:00–10:00, and publishes Wed and Thu. H (10:20) posts Nomad out with Delete from Fri 24. After the night **EXPECTED** Wed and Thu **1** each: Nomad, his own part, "till 23 Jul", **H**. Nothing waits for Cinder, whose meeting still ends on Friday.

**P7. Two people, filed after the days went out.** `base`. S publishes Wed and Thu first, then files the same meeting: **1** S on each. H posts Nomad out from Fri 24. After the night **EXPECTED** on Wed **and on Thu** **2**: Nomad's part, **H**; Cinder's, **S**. Then S (08:30 that morning) adds Blade to Cinder's meeting, no date touched. **EXPECTED** Nomad's line still **H**. S: Undo, Redo: still **H**.

**P8. The row on the last day, then handed on.** `base`. S files REVIEW for Nomad, Wed 22 to Fri 24, rejects it on Wednesday, presses → Ground on Thursday, and publishes Wed and Thu (Wed has no row). H posts Nomad out from **Thu 23**. After that night:

| Press | EXPECTED |
|---|---|
| Read. | The filing is Wed 22 alone. Wed REVIEW, **1**, **H**. Thu no REVIEW, **1** no longer on this day, **H**. |
| S (08:30) opens REVIEW, puts Blade in Nomad's place and the end back to Fri 24, one Save. | The row stays on Wednesday. Wed and Thu each tell Blade for Nomad, **S**, and that the row now stands on Wednesday, **H**. Nowhere "earlier". |
| S: Undo. Redo. | The first reading, then this one. |
| On a fresh copy of the same morning S only puts the end back to Fri 24. | The row stays on Wednesday: that is **H**'s, on both days. |
| Carried on from there: `K.tick`, then S sets the dates Thu 23 to Fri 24. | The row is on Thursday again, **once**: one REVIEW on the week, the Board and after a reload, none on Wednesday. Whatever still waits, on either day, is **S**'s. |
| The same two steps on a fresh copy, with Blade put in Nomad's place first, in a Save of its own. | One REVIEW on Thursday, Blade's. Every line **S**'s. |

**P9. Two people post two people out, and one date is changed.** `base`. As P6, but S posts Cinder out from Fri 24 and Nomad from Sat 25; H (10:20) then gives Nomad's posting the date Fri 24 (`K.rePost`). After the night **EXPECTED** Wed and Thu **2** each: Nomad's "till 23 Jul" **H**, who set the date it ran on; Cinder's "till 23 Jul" **S**.

**Picture:** both days' open lists after the night, in each, and the posting's window with its new date.

### B4. [WEEKS] A meeting that runs into the next week (about 7 minutes)

D. The rulings: D4780, D4781, D4882, D953. The OIL question comes as a meeting over the weekend is filed: answered Yes.

**K1.** `base`. S files REVIEW for Nomad, Fri 24 to Mon 27, 09:00–10:00, rejects it on Friday, publishes Fri 24, then in the week of 27 July publishes Mon 27. Both **0**. H (10:20) presses → Ground on **Friday**. **EXPECTED** Fri REVIEW on, **1** H. Mon no row, **1** H, never "earlier". RECORD Monday's words. On a fresh copy H presses → Ground on **Monday** instead: Mon **1** H, Fri **1** H.

**K2.** `base`. S files REVIEW for Nomad, Wed 22 to Mon 27, rejects it on Wednesday, presses → Ground on Monday, and publishes Wed 22 and Mon 27. H signs in Away (the week of 13 July) and ends the meeting on Thu 23; `K.tick`; H puts the end back to Mon 27. **EXPECTED** the row now stands on Wednesday. Wed **1**, Mon **1**, each **H**: never "earlier", never without a name. Then S moves the end to Tue 28: RECORD both lists.

**K3.** `base`. S files REVIEW for Nomad, Wed 22 to Fri 24, its till tick off, and publishes Wed and Thu. H makes it Wed 22 alone, then Wed to Fri again. The tick comes back with the dates, as ruled (D953). **EXPECTED** Wed and Thu **1** each, "till 24 Jul", **H**.

**Picture:** Monday's list in K1, both lists in K2, Wednesday's in K3.

### B5. What must not have moved (about 10 minutes)

P. Row 1 on D too.

| Press | EXPECTED |
|---|---|
| 1. `early-issued`. H on the week rejects REVIEW, waits seven seconds, presses → Ground. | EARLY, REVIEW, BRIEF. **0** (D98). Ring REVIEW on the week, gone after about six seconds (D4884). One line ringed, and its box not cut. |
| 2. H: Undo. Redo. | Off, **1** removal H. On, **0**. No ring from either. |
| 3. View-only Sched, Friday. | As issued throughout. No ring, no count of what waits. |
| 4. H rejects it, signs out. R signs in, opens his own REVIEW on Inputs and gives it 11:00–12:00. H reads. | Still off the programme: only a scheduler's press brings it back (D4781). RECORD Friday's count, lines and names. |
| 5. H presses → Ground. | It comes on at its time: 11:00 stands after BRIEF. EARLY, BRIEF, **REVIEW**, ring REVIEW. RECORD the lines; no name but R's for the time and H's for the order. |
| 6. Fresh `early-issued`. R gives his own REVIEW 09:30–10:30. | View-only Sched still 09:00. H reads EARLY, REVIEW, BRIEF, **1** time R. |
| 7. Two runs, each a fresh copy: R does row 6 and presses Undo; R does row 6, Undo, Redo. H reads after each. | After the first **0**. After the second **1** time R. |
| 8. Carried on from the second run: R files TALK for himself, Fri 24, 13:00–13:30. H reads, picks nothing. | TALK last, **1** more, R. |
| 9. R moves REVIEW to Thu 23 by the window. H reads Thu and Fri. | Thursday a draft, the row at its time there. Fri REVIEW gone, its line R's. |
| 10. Fresh `early-issued`. H rejects REVIEW, waits seven seconds, then presses → Ground twice at the same spot within 0.2 s. | EARLY, REVIEW, BRIEF: one REVIEW, **0**. RECORD what the second press did. |
| 11. Reload, S signs in. | Everything as last read. No ring. |

On each list met here compare the number on the day's head with the lines in the list (D4167).
**Picture:** the ring on the phone at once and after seven seconds; H's list after 5, 6 and 9.

### B6. Paths of your own (about 8 minutes)

As A7, at the phone's size for at least one path, and with two inputs on one day. The same one question.
