# Walk order w7: where a meeting stands on every plan of a day, two walkers

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY the cases under "Part a", in the order they stand, about 40 minutes, the install included.
- **Part b** walks ONLY the cases under "Part b", in the order they stand, about 40 minutes, the install included.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the saved days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**Your question:** where a meeting stands on each plan of its day, and whether picking another plan, or anything else a person presses, ever turns two lines round that nobody moved; and whose name stands by what waits. The build is newer than the one walked before: take nothing as known to work.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w7; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 927dfde6e0ca47254f8e7508d55b78a646cc62e4`, check it out, print `git rev-parse HEAD`: it must be `927dfde6e0ca47254f8e7508d55b78a646cc62e4`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
   **The saved days and the presses:** `git fetch origin a6bc99b3589798b2641dfc9bd378e181186ce425`, then for each file `git show a6bc99b3589798b2641dfc9bd378e181186ce425:<name> > <your working folder>/<name>`: `w6kit.mjs`, `base.json`, `early-issued.json`, `top-issued.json`, `dates-one-issued.json`, `dates-three-issued.json`. Keep the folder outside the repository's own folders, and never push what is in it.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   The browser, at both sizes: the installed one, `/usr/bin/google-chrome`. Install no other.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second case, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-731-lb-w7-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- A line that stands elsewhere on a plan whose OWN typed lines are others, or stand in another order, than on the live plan; a line dragged, or a list sorted, on one plan alone, so that a pick shows "1 pending" for the order: ruled (D5000). Two meetings turned round on plans whose own lines are the same and in the same order is always a finding, unless a published version was loaded on one of the plans: a load sets the order of the plan it is loaded onto alone.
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
| Arrival, D4882, D5000 | File, Accept, move here, return from Unavailable or replace ALL AVAIL with names. On each plan of the day insert by the rule below among the rows of THAT plan, by the times every line has at that moment (D5000); a plan not picked since shows it at that very place when it is picked, whatever time was given to it or to another line in between. Count later rows above the gap and earlier rows below it, including the tie rule. Take the fewest wrong, the lowest gap if tied. Ignore departed lines. Keep every other pair in place. |
| Sorting, D4882 | Earliest first. At one start, typed lines in creation order, then inputs in filing order. No start last, in the same order. A dragged line has no exemption. |
| Ring, D4882, D4884 | **Ring X** means the actor's cyan box on the Board around X, including an issued input coming back. Check immediately and after about six seconds. ALL or ALL AVAIL rings on Common. A second arrival starts its own full six seconds. On the Week only Accept **there** rings. No fresh ring from a time, drag, sort, Undo, Redo, pick, look, load or template. None on View-only Sched or an issued copy. A picked plan never lights a line afresh. Keep the drag flash and amendment marks separate. |
| Count, D4165, D4166, D4167 | **1**, **2**, etc. mean that many pending. Open **N pending → To go out**. Check every line, name and time. An addition or removal counts once. Only retained rows can make a further Order difference. All times on one retained item count together. |
| Order changed, D4882 | Compare each retained pair with issue. If reversed, excuse it only if the sort rule puts it in issued order at the issued starts **and** in today's order at today's starts. Count the remaining turns once per list. A time alone never turns a pair. |
| Names, D4780, D4781 | **Order S, H** means one line, both surviving makers, newest last, at the newest surviving turn's time. Removing turns nothing. A return can turn a pair. Name whoever put it back for that pair, even on a parked plan. Keep the other pairs' makers. A picker owns only differences already belonging to that plan at issue. A copy inherits the names. Check History against each name and time. |
| History, D4078, D4135 | Open **History → All changes**, by **Item** and **Who**. One genuine drag writes one order line. A moving section sort writes **Ground · Auto sorted**. A moving day sort writes **Every section on Fri sorted**. A sort that moves nothing says **Already in order** and writes nothing. Check the latter as the promised behaviour of this build. |
| Restoration, D98, D103, D178 | **0** means no waiting line, count or amendment. Restoring signed working content restores its four names. Publishing uses the working names. Undo restores the whole previous list on each plan, including a dragged place. Redo restores the whole result. Neither inserts afresh. The issued face keeps its issued rows, times and signatures until the next issue. |
| Plans, D4781, D4783, D4785 | One input on every plan or none. Each plan keeps its own typed lines and order. A look writes nothing. Picks and loads give no ring. A draft has History and no pending count. |
| Loads, D4885 | **Load V** = look at version V on Edit Schedule or the Board → **Load onto working copy** → where it asks, **Discard N edits & load — confirm**. It puts no input on a day and takes none off, that day or any other. An input that is on goes to V's place for it, or to the time it has at the load if V never had it. N counts no change to an input, but it does count the order that an input off and on again made. **Box X, reason** = the box "Left out when V was loaded" on that day of the live copy, one line an input: name, people, reason. **No box** = check both pages. Read the passing note each time. |
| Marks, D2619 | A changed time waits with a dotted underline. On the newest issued amendment it has a solid underline. Returning the value clears its waiting mark. |

Read an unchanged count even when the order changes. Check for an extra line as carefully as a missing one. A mere opening, look or confirmation question leaves the working day unchanged. Apply the ring rules even in rows that only give the order and count. A Board + Item also rings when added. For an arrival from Inputs go straight to the destination Board inside six seconds. Repeat from the saved start for the lists if necessary. A member cannot see his Board ring. A later sign-in never inherits it.

After each case, finish the Undo sequence, leave and return, reload, then sign out and back in. Compare the saved day, plan, filings, times, marks, names and both lists with the last picture. When actions must fit inside a ring, take a continuous picture sequence first. Use a separate run stopped at each press for the lists and History.

On the phone take a picture within 100 ms of lifting the finger and another once settled. Inspect the pictures. Three genuine failed attempts at a gesture → picture the obstruction, mark **NOT DONE**, carry on with independent cases.

**EXPECTED** gets PASS or FAIL. **RECORD** gets the result and picture without a verdict on the open point. A wrong known name fails. Keep the presses for every unexpected “earlier”.

### The dates, and how each step is read

- **Undo and Redo at every step.** On Inputs, before changing hands, Undo once to the **whole preceding row of the table** (first step to the issued start), Redo once to this row. Press Undo and Redo straight after the Save, before any plan is picked: a pick is an Undo step of its own, and it clears the Redo. Check dates, each list, count, makers and marks again. Read the other plan in a separate repeat, or as the very last press. Neither rings. For Away or R use separate repeats ending just after Undo and just after Redo, then open the week as H for each comparison. Keep a clean straight-through run as well. Check a fresh arrival's ring in a separate immediate pass by H. Wait out any previous ring first. Opening a week late never starts the timer.

## Part a: Your cases, on the desktop

### Q1. Two meetings, one given a new time, another plan picked (about 6 minutes)

The rulings: D5000 (an input takes its place on every plan as it comes on, by the times the lines have then; a new time later moves no line on any plan; so a pick turns no two meetings round), D4882, D98.
Start from `base`, all on Friday, in the order of the table. Form 1 is the very case the owner was shown.

| Form 1 | EXPECTED |
|---|---|
| S: + Alt Plan (Plan B, now live). Files REVIEW for Ranger, 09:00–10:00. | REVIEW. |
| S gives REVIEW 11:00–12:00 on Inputs. Files SYNC for Nomad, 10:00–10:30. | SYNC, REVIEW. |
| S signs and publishes. | SYNC, REVIEW, **0**. |
| H signs in (`K.later`, 10:20) and picks Plan A. | **SYNC, REVIEW**, **0**, the four names on the **Signed** line as they were (the four working boxes are empty after a publish: as built), nothing in "To go out". |
| H picks B, then A. Undo, then Redo. Reload, S signs in, picks B. | The same rows, **0**, the same **Signed** line, at each. |

| Form 2, the other way round (a fresh `base`) | EXPECTED |
|---|---|
| S files REVIEW 09:00–10:00. + Alt Plan (B). Files SYNC for Nomad, 10:00–10:30. | REVIEW, SYNC. |
| S gives REVIEW 11:00–12:00. Signs and publishes. | REVIEW, SYNC still, **0**. |
| H picks A, then B, then A. | **REVIEW, SYNC**, **0**, the same **Signed** line, at each. |

| Form 3, a load (a fresh `base`) | EXPECTED |
|---|---|
| S types MAP 09:00–09:30 on the Board. Signs and publishes. | MAP, **0**. |
| S files REVIEW for Ranger 08:00–08:30, then gives it 11:00–12:00. | REVIEW, MAP. **1**, S. |
| H signs in and loads Original. | **MAP, REVIEW**: the Original never had REVIEW, so it goes in by the time it has at the load. **1**, REVIEW, S. No box. |

**Picture:** the day's rows and head at H's first pick in forms 1 and 2, with the plan's name in sight; form 3 after the load.

### A3. A copy made in between, then another plan picked (about 8 minutes)

The rulings: D4780, D4781 (never whoever picked the plan), D4882, D98, D4885 (the load).

**First day, `dates-one-issued`, by the window.**

| Press | EXPECTED |
|---|---|
| S moves REVIEW to Thu 23. | Thu KIT, REVIEW, BUS, **1** S. Fri EARLY, BRIEF, **1** removal S. |
| S loads Original on Friday. | Fri EARLY, BRIEF, **1** S. Box "Left out when the Original was loaded": REVIEW, Ranger, Now on Thursday. Thursday as it was. |
| `K.tick(w, 3)`, then S moves REVIEW back to Fri 24. | Thu **0**. Fri **EARLY, REVIEW, BRIEF**, **1** Order, S, at the time of the move back. No box. |
| S: + Alt Plan (Plan C, now live). | The same rows, **1** Order S, the same time. |
| H signs in (`K.later`, 10:20). Picks Plan B, then A, then C, then B. | At each EARLY, REVIEW, BRIEF and **1** Order, **S, at the time of the move back**. Never H, never the time of a pick. Thu **0**. |
| H: Undo, then Redo. | The plan before, then B again; the same line, S, the same time. |
| H loads Original. | Fri EARLY, BRIEF, REVIEW. **0**. |

**Second day, `top-issued`.** S: + Alt Plan (B), picks A again: **0**. S rejects REVIEW, `K.tick`, → Ground: EARLY, REVIEW, BRIEF, **1** Order S. H signs in and it is H who presses + Alt Plan (C). H picks B, A, C. **EXPECTED** at each EARLY, REVIEW, BRIEF, **1** Order S, at the time of → Ground. Reload, S signs in: the same.

**Third day, `early-issued`, other changes than an order.** S: + Alt Plan, picks A again.
- S rejects REVIEW, then + Alt Plan again. H picks each plan. **EXPECTED** EARLY, BRIEF and **1** removal, S, on each.
- On a fresh copy of `early-issued`, after the same + Alt Plan and pick of A: S gives REVIEW 11:00 to 12:00 on Inputs, then + Alt Plan. H picks each plan. **EXPECTED** EARLY, REVIEW, BRIEF in that order still, **1** time, S, on each.

**Control, `top-issued`:** the second day without any + Alt Plan after → Ground. **EXPECTED** the same.

**Picture:** Plan B's open list after H's first pick, on each of the three days, beside All changes with S's press and H's pick.

### R1. A change and its return, seen from both plans (about 4 minutes)

Designed by a reader of the code. The rulings: D5000, D98, D4780. Start from `base`, Friday, desktop. S: + Alt Plan (B, live). Files REVIEW for Nomad 09:00–10:00, gives it 11:00–12:00, files SYNC for Blade 10:00–10:30, signs and publishes.

| Press | EXPECTED |
|---|---|
| S picks A. | SYNC, REVIEW, **0**. |
| S gives SYNC 12:00–12:30 on Inputs. | SYNC, REVIEW, **1** time, S. **Auto sort?** in amber on the Board: leave it alone. |
| S picks B, then A. | SYNC, REVIEW, **1**, S, the same time, on each. Never an Order line. |
| S gives SYNC 10:00–10:30 again. Picks B. | SYNC, REVIEW, **0**, on each. The button reads **Auto sort**. |

### R2. An order made by hand on one plan alone (about 5 minutes)

Designed by a reader of the code. The rulings: D5000's reading 2, D4785, D4780. A fresh `base`, Friday, desktop. S: + Alt Plan (B, live). Files REVIEW for Nomad 09:00–10:00, gives it 13:00–14:00, files LUNCH for Blade 12:00–12:30, signs and publishes: LUNCH, REVIEW, **0**.

| Press | EXPECTED |
|---|---|
| H signs in, drags REVIEW above LUNCH on B's Board. | REVIEW, LUNCH, **1** Order, H. |
| H picks A. | LUNCH, REVIEW, **0**. |
| S signs in, picks B. | REVIEW, LUNCH, **1** Order, **H**, at the time of H's drag, never S. |
| S presses Auto sort on B. | LUNCH, REVIEW, **0**. |
| S picks A, then B. | LUNCH, REVIEW, **0**, on each. |

**Picture:** the open list as S picks B.

### A-own. Paths of your own (about 8 minutes)

Try to make a pick turn two lines round, or a line jump with nobody having moved it, by presses nobody wrote down: plans copied, renamed and deleted in between, a meeting rejected, moved away or deleted and back, a template put on, another week opened, a second person's hand. Also make a day badly filled in (a meeting with no time, a line with no words), press the last button again after changing plan, and check after a reload what was kept, not only what the screen showed.

## Part b: Your cases, on the desktop (D), and Q2 on the phone (P)

### Q2. The same, filed by a member from another week (phone; about 6 minutes)

Start from `base`. S: + Alt Plan on Friday (B), logs out. R signs in on the phone, the week of 13 July on the schedule (`K.away(w, 'R')`), and files REVIEW for himself, Friday 24, 09:00–10:00. R gives it 11:00–12:00. H signs in, files SYNC for Nomad 10:00–10:30, reads B, signs and publishes, then picks A. **EXPECTED** SYNC, REVIEW on B and on A alike, **0** after the pick, the four names on the **Signed** line as they were. Reload, H signs in: the same on both.
**Picture:** A after the pick, and after the reload.

### A4. A new time while a plan has not been picked since (about 7 minutes)

The rulings: D4882 (a new time never moves a line; an input that comes on goes to its time; at one start typed lines first, then inputs as filed), D4785, D4781, D4780.
Start from `base`, all on Friday. S files REVIEW for Ranger and then LUNCH for Nomad, each 09:00–09:30, publishing nothing yet. S: + Alt Plan (B). On B's Board S types MIDDLE 09:00–09:30 and presses Auto sort: MIDDLE, REVIEW, LUNCH. S: + Alt Plan (C). S picks B and publishes it. **0**. A has no MIDDLE. Keep this day; each form below starts from it at 10:20.

| Form 1: rejected and accepted | EXPECTED |
|---|---|
| S on B: Reject on REVIEW, `K.tick`, → Ground. C is not looked at or picked. | MIDDLE, REVIEW, LUNCH. **0**. Ring REVIEW. |
| R signs in and gives REVIEW 07:00–08:00 on Inputs. H signs in and reads B. | **MIDDLE, REVIEW, LUNCH**. **1** time R. |
| H picks C. | **MIDDLE, REVIEW, LUNCH**, REVIEW reading 07:00. **1** time R. |
| H picks A. | REVIEW, LUNCH. **2**: time R, MIDDLE missing H. |
| H picks B, then C. | MIDDLE, REVIEW, LUNCH, **1** time R, on each. |
| On C's Board H types REVIEW back to 09:00 and 09:30. | The same order. **0**. |
| H picks B, then A. | **0**, then **1** MIDDLE missing H. |

**Form 2: a meeting filed after the copies.** S on B files TALK for Blade (`slash`), Friday 09:00–09:30: MIDDLE, REVIEW, LUNCH, **TALK**, **1** S. C is not picked. S gives TALK 07:00–07:30 on Inputs. **EXPECTED** B unchanged in order, **1** S. H picks C: **MIDDLE, REVIEW, LUNCH, TALK**, **1** S. H picks A: REVIEW, LUNCH, TALK, **2**: TALK S, MIDDLE missing H. Undo twice: C, then B, each as before.

**Form 3: the other way round.** S on B gives REVIEW 07:00–08:00, then Reject, then → Ground. **EXPECTED** it comes on at its new time: **REVIEW, MIDDLE, LUNCH** on B and, picked by H, on C; ring REVIEW on B, as S accepts it, and none at H's pick; no name but S's.

**Picture:** C's rows at H's first pick in each form, with the plan's name in sight.

### R3. Under Unavailable and back, another meeting re-timed between (about 5 minutes)

Designed by a reader of the code. The rulings: D5000, D4882, D4781. Start from `base`, Friday, desktop, not published: no count and no name anywhere. S files REVIEW for Nomad 09:00–10:00 and LUNCH for Blade 10:00–10:30. + Alt Plan (B, live).

| Press | EXPECTED |
|---|---|
| S gives LUNCH 12:00–12:30. | REVIEW, LUNCH. |
| S rejects REVIEW, then → Unavail on it. | LUNCH after each. |
| S gives LUNCH 08:00–08:30. | LUNCH. |
| S rejects REVIEW from Unavailable, then → Ground. | LUNCH, then **LUNCH, REVIEW**, ring REVIEW. |
| S gives LUNCH 13:00–13:30, then REVIEW 07:00–08:00. | LUNCH, REVIEW after each. No ring. |
| S looks at A on View-only Sched, closes it, picks A, then B. | **LUNCH, REVIEW** at each. No ring at a pick. |

### R4. Three meetings, two of one start, a second scheduler (about 6 minutes)

Designed by a reader of the code. The rulings: D5000, D4882, D98, D4780. A fresh `base`, Friday, desktop. S: + Alt Plan (B, live).

| Press | EXPECTED |
|---|---|
| S files REVIEW for Nomad 09:00–10:00, then gives it 13:00–15:00. Files LUNCH for Blade 12:00–12:30. | LUNCH, REVIEW. |
| S files SYNC for Cinder 13:00–13:30. | LUNCH, REVIEW, SYNC (REVIEW was filed first). |
| S gives LUNCH 14:00–14:30. Signs and publishes. | LUNCH, REVIEW, SYNC, **0**. |
| H signs in, gives SYNC 08:00–08:30. | LUNCH, REVIEW, SYNC, **1** time, H. |
| H picks A. Undo, then Redo. | The same rows, **1**, H, at each. |
| H gives SYNC 13:00–13:30 again. Picks B, then A. | LUNCH, REVIEW, SYNC, **0**, on each. |

**Picture:** A after H's first pick, with its open list.

### B-own. Paths of your own (about 8 minutes)

Try to make a pick turn two lines round, or a line jump with nobody having moved it, by presses nobody wrote down: plans copied, renamed and deleted in between, a meeting rejected, moved away or deleted and back, a template put on, another week opened, a second person's hand. Also make a day badly filled in (a meeting with no time, a line with no words), press the last button again after changing plan, and check after a reload what was kept, not only what the screen showed.
