# Walk order w4: where a line of the Ground Programme stands, and whose change it is: the fourth walker

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: 4-19, 4-4, 4-5, 4-6, 4-7, 4-8, 4-9. About 85 minutes.
- **Part b** walks ONLY these, in this order: 4-10, 4-11, 4-12, 4-13, 4-14, 4-16. About 75 minutes.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the starting days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**You are the fourth walker:** one question, where each line stands after each press, and whose change is named for it. You do not sign off.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w4; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w4-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **13 cases, about 155 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished case and mark the rest NOT DONE.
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
7. The number of pictures, the branch, and as the very last line: `END: <done> of 13`.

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

## The Ground Programme: the rules of these cases, and the cases

In these cases the clock starts at 08:00 on Wed 15 Jul 2026. They use the short forms here, which win over any other in this order.

### What the host proved on the built app, 1 Jan 2027 (it wins over every line of the cases that differs)

- **The clock only goes forward.** Make a world from 08:00 on. Reopen a saved world at a LATER time than it was saved (10:00, then 11:00, and so on). Reopened at an earlier time, "To go out" reads "earlier" for a change whose maker is plain: that is the clock going backwards, never a finding.
- **The demo week is not empty.** Wed, Thu and Fri of 20 July carry demo Ground rows, and Thursday holds a demo Meeting of Ranger and Saber at 10:00, Wednesday a demo Sports afternoon. Before a case, take those rows and those two inputs off by the app's own controls, and save that world as your base. Flying, duties, sims, Common rows and notes of the demo stay.
- **Free on Wed to Fri:** Ranger, Nomad, Saber, Hunter, Blade, Cinder, Drifter, Pixel. Thursday has two demo warnings (Gambit, Saint): they change no count. REVIEW and LUNCH wear a LATE tag in every world: as built.
- **A look at a saved plan is offered on a DRAFT day alone** (View-only Sched). On an ISSUED day that list holds only the issued versions and the working draft: wherever a case asks for a look at a plan on an issued day, pick the plan, read it, and pick the first one again; say so in your report. "Switch to this plan" need not be there.
- **Accept** reads **→ Ground** (beside **→ Unavail** or **Reject**) for named people; **Accept** itself stands only for ALL and ALL AVAIL. On another day the input covers, the button reads **Reject · Fri**.
- **Delete** in an input's window of one person deletes at once. **Unpublish** withdrew at one press.
- **Accepting on a day an input covers:** a Wed to Fri meeting lands on Wednesday; Reject there, then → Ground on Friday.
- **A bar dropped so that it covers Sat or Sun asks the OIL question first:** answer Yes, and go on.
- **The members' switch** (Inputs → the gear → "Members may file duties for others") is on already.
- **Away works:** with the week of 13 July on the schedule, dates may be changed by the window and by the bar, as Hunter and as Ranger.

### Before starting

- **S** = Saber (master admin, working on 142). **H** = Hunter (142's second admin). **R** = Ranger (142's member). **K** = Kestrel (149's admin). Use one squadron's own people throughout each filing.
- **PC** = 1536 × 864, mouse and keys. **Phone** = 402 × 874, by finger. Sideways = 874 × 402.
- Use one saved world at a time. Start the clock on Wednesday 15 July 2026 at 08:00, Singapore time. Leave it running. Use Thursday 23 and Friday 24 July. Check the dates on screen.
- Make each starting day once. Keep a saved copy of the world (`storageState`, with its IndexedDB) at each fork. Reopen that copy for the other ending. Make the typed lines, filings, plans, drags, signatures and issues by the app's controls. Do not use old demo rows to establish which came first.
- Give the people no other commitments that change these counts. Keep the other lists in time order unless a case says otherwise. Answer any outstanding OIL question before signing. Keep the switch allowing members to file commitments for another person on for 4-11 and 4-16.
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

After each case, finish the Undo sequence, leave and return, reload, then sign out and back in. Compare the saved day, plan, filings, times, marks, names and both lists with the last picture. Include a departure to another week and back in 4-9. When actions must fit inside a ring, take a continuous picture sequence first. Use a separate run stopped at each press for the lists and History.

On the phone take a picture within 100 ms of lifting the finger and another once settled. Inspect the pictures. Three genuine failed attempts at a gesture → picture the obstruction, mark **NOT DONE**, carry on with independent cases.

**EXPECTED** gets PASS or FAIL. **RECORD** gets the result and picture without a verdict on the open point. A wrong known name fails. Keep the presses for every unexpected “earlier”.

### Starting days

All unspecified typed rows end half an hour after their start. REVIEW belongs to Ranger, 09:00–10:00. LUNCH belongs to another free person. Use different people for simultaneous meetings.

| Day | Ground Programme, top to bottom |
|---|---|
| **Stores** | STORES typed 09:00, REVIEW meeting 09:00, BRIEF typed 10:00 |
| **Bus** | STORES typed 08:00, REVIEW meeting 09:00, BRIEF typed 10:00, BUS typed 11:00 |
| **Early** | EARLY typed 08:00, REVIEW meeting 09:00, BRIEF typed 10:00 |
| **Top** | REVIEW meeting 09:00, EARLY typed 08:00, BRIEF typed 10:00 |
| **Ties** | STORES typed 09:00, REVIEW meeting 09:00, LUNCH meeting 09:00 |

Make Early first. Save a separate starting copy before dragging REVIEW onto EARLY to make Top. Keep both draft and issued starting copies. Make Stores before adding a fourth row. Make Ties from a copy with STORES and REVIEW, filing LUNCH second. A case starts issued on A unless stated otherwise.

### The starting days of the DATES cases, and how each is read

- Wednesday has typed MAP 08:00, CAR 12:00. Thursday has typed KIT 08:00, BUS 12:00. Friday has typed EARLY 08:00, BRIEF 10:00. No other inputs, duties, warnings or outstanding questions for Ranger. All three dates go out separately **after** setting up the filing and row. Leave the ordinary till-date tick at its default. Use distinct saved worlds.
- **Three days.** File Ranger's REVIEW 09:00–10:00 Wed–Fri. If it lands Wednesday, Reject there. On Friday press Accept in Personal Inputs. Expect EARLY, REVIEW, BRIEF, ring REVIEW. Drag REVIEW onto BRIEF. Copy Friday to B, pick A and issue the three days. Both Friday plans now EARLY, BRIEF, REVIEW, the filing says Wed–Fri and prints till Friday. On Wed and Thu check Personal Inputs refers to Friday. Neither has a programme row for REVIEW.
- **One day.** Make the same start with REVIEW filed for Friday alone. Same Friday drag, copy and issues. No printed till. No Wed or Thu filing. Both starts read **0** on each day.
- **Here** means the schedule open at Mon 20–Sun 26. **Away** means open Mon 13–Sun 19 and leave it there. Find 22–24 July in Inputs without bringing up next week's schedule. Check the week heading before leaving for Inputs. For an Away sequence **do all its edits before opening the target week**, with no pick, sort or save of a schedule between. Use a fresh run stopped at each intermediate result to inspect it. Repeat the whole sequence without looking in between, then open the week and reload.
- **Window** = Inputs → List → REVIEW → dates, first then last (twice on one day) → Save. **Bar** = Inputs → Calendar → carry the bar from its first day to the named date, release and check both ends. It keeps its length. Use the window for a cut or stretch. **M** in these tables means whoever made this run, H or R. R edits his own filing. In R’s runs read “ring” as the expected arrival on his own action, invisible to him. Confirm its appearance on H’s matching run, never by signing in as H after R. Use the same hand for the whole run unless a pick is assigned to H.
- **After every Save or drop in 4-17 to 4-20, including every repeat**, read the range in Inputs. Check Wed, Thu, Fri and any day touched on either side. Only the stated day has a programme row, exactly one on the live plan and one in its place on each alternative when looked at. On every other day the two typed lines stay in the order above. Check the filing on each covered date, none outside, and no duplicate on Common or under Unavailable. A disappeared row fails even if the count is right. Compare all three **To go out** lists with issue. Unmentioned issued dates read **0**. A covered date with the row elsewhere still has its filing. Losing that filing counts once (D114). A change to printed till words counts once on a retained item (D189, D953). Never add those words a second time to a whole item arriving or leaving. No Order for a date or till change alone.
- **Undo and Redo at every step.** On Inputs, before changing hands, Undo once to the **whole preceding row of the table** (first step to the issued start), Redo once to this row. Press Undo and Redo straight after the Save, before any plan is picked: a pick is an Undo step of its own, and it clears the Redo. Check dates, each list, count, makers and marks again. Read the other plan in a separate repeat, or as the very last press. Neither rings. For Away or R use separate repeats ending just after Undo and just after Redo, then open the week as H for each comparison. Keep a clean straight-through run as well. Check a fresh arrival's ring in a separate immediate pass by H. Wait out any previous ring first. Opening a week late never starts the timer.

### 4-19. DATES — next Friday out and back without opening its week

**PC · One day · Away first.** Keep the week of Wed 15 on the schedule. Run the two presses together from Inputs. First H by Bar, then R by Bar on a clean copy. Repeat by Window for H and R. Repeat the Bar as H Here. Take the separate stopping pictures that "Undo and Redo at every step", under the starting days of the DATES cases, describes.

| Press | EXPECTED |
|---|---|
| Move Fri 24 to Thu 23. | Thu KIT, REVIEW, BUS, **1** addition M. Fri EARLY, BRIEF, **1** removal M. Ring REVIEW on Thu. |
| Move Thu 23 straight back to Fri 24. Only now open next week. | Thu KIT, BUS **0**. Fri **EARLY, REVIEW, BRIEF**, **1 Order M**, at the return. Ring REVIEW on Fri inside its six seconds. The old last place fails. |
| In a repeat still Away, Undo once, then again. | First Thu KIT, REVIEW, BUS and Fri EARLY, BRIEF, **1** each M. Then Thu KIT, BUS and Fri EARLY, BRIEF, REVIEW, **0** each. |
| Redo once, then again. | First the Thursday move above. Then the Friday return above. No ring from either. |
| H looks at B, picks B, picks A. Leave the week, return and reload. | Each Fri EARLY, REVIEW, BRIEF, **1 Order M**. Thu KIT, BUS **0**, Wed MAP, CAR **0**. No new ring or change of name. |

**Picture:** the week left open, both bar ends on each drop, the very first opening of next Friday and the returner's time after a pick.

### 4-4. A time explains somebody else's drag

**PC · S → R → H · Stores, issued.** D4882, D4165, D4780, D98.

| Press | EXPECTED |
|---|---|
| S drags REVIEW onto STORES. | REVIEW, STORES, BRIEF. **1 Order S**. |
| R saves REVIEW at 08:00–08:30. | REVIEW, STORES, BRIEF. **1** time R alone. S's drag stays in All changes. |
| H presses Auto sort. | REVIEW, STORES, BRIEF. **1** R. Already in order. |
| H types REVIEW back to 09:00–10:00 under Personal Inputs. | REVIEW, STORES, BRIEF. **1 Order S**, with S's original time. |
| H drags REVIEW onto STORES. | STORES, REVIEW, BRIEF. **0**. |
| H presses Undo. | REVIEW, STORES, BRIEF. **1 Order S**. |
| H presses Redo. | STORES, REVIEW, BRIEF. **0**. |

Reverse which line was carried.

| Press | EXPECTED |
|---|---|
| H drags BRIEF onto REVIEW. | STORES, BRIEF, REVIEW. **1 Order H**. |
| R saves REVIEW at 11:00–12:00. | STORES, BRIEF, REVIEW. **1** time R alone. |
| R saves REVIEW at 09:00–10:00. | STORES, BRIEF, REVIEW. **1 Order H**, with H's original time. |
| H drags BRIEF onto REVIEW. | STORES, REVIEW, BRIEF. **0**. |

**Picture:** the same standing order with the Order line present, absent and present again. Beside it put the original drag in All changes.

### 4-5. Two people turn different pairs

**Phone · S → H → S · issued.** STORES, KIT, RADIO, BUS, all typed at 09:00 in that order. D4780, D4785, D4165, D98, D4882.

| Press | EXPECTED |
|---|---|
| S drags KIT onto STORES. | KIT, STORES, RADIO, BUS. **1 Order S**. |
| H drags BUS onto RADIO. | KIT, STORES, BUS, RADIO. **1 Order S, H**. H's time. |
| S drags STORES onto KIT. | STORES, KIT, BUS, RADIO. **1 Order H**. H's original time. |
| S presses + Alt Plan. | B live. STORES, KIT, BUS, RADIO. **1 Order H**. |
| S picks A. | STORES, KIT, BUS, RADIO. **1 Order H**. |
| S picks B. | STORES, KIT, BUS, RADIO. **1 Order H**. |
| S presses Auto sort. | STORES, KIT, RADIO, BUS. **0**. |
| S presses Undo. | STORES, KIT, BUS, RADIO. **1 Order H**. |
| S presses Redo. | STORES, KIT, RADIO, BUS. **0**. |
| S picks A. | STORES, KIT, BUS, RADIO. **1 Order H**. |

**Picture:** both names on one line, then H alone after S's later press. Include the copied plan's name, the drag flash and the original times.

### 4-6. A member changes the time on two unlike plans

**PC · H → R → S → R → H · Stores, A and B alike, A issued.** D4882, D4785, D4780, D98, D178.

| Press | EXPECTED |
|---|---|
| H picks B. | STORES, REVIEW, BRIEF. **0**. |
| H drags BRIEF onto STORES. | BRIEF, STORES, REVIEW. **1 Order H**. |
| H picks A. | STORES, REVIEW, BRIEF. **0**. |
| R saves REVIEW at 08:00–09:00. | A STORES, REVIEW, BRIEF. **1** time R. The issued REVIEW still reads 09:00. |
| S looks at B. | B shows BRIEF, STORES, REVIEW at 08:00. A remains live, STORES, REVIEW, BRIEF, **1** R. |
| S switches to B. | BRIEF, STORES, REVIEW. **2** time R and Order H. |
| S presses Auto sort. | REVIEW, STORES, BRIEF. **1** time R alone. |
| S picks A. | STORES, REVIEW, BRIEF. **1** time R. |
| R saves REVIEW at 09:00–10:00. | A STORES, REVIEW, BRIEF. **0**. |
| H picks B. | REVIEW, STORES, BRIEF. **1 Order S**. S sorted it. H's earlier turn no longer stands. |
| H picks A. | STORES, REVIEW, BRIEF. **0**. |

**Picture:** the look, the pick, the order before and after sorting B, then B naming S when R restores the time.

### 4-7. What a sort did while a meeting was off

**Phone · H → S → H · Top, issued.** Common Programme has PARADE 12:00 above BUS 07:00. Every other list is tidy. D4882, D4167, D4780, D98.

| Press | EXPECTED |
|---|---|
| H rejects REVIEW. | Ground EARLY, BRIEF. Common PARADE, BUS. **1** removal H. |
| S presses ⋯ → Sort all → Sort all. | Ground EARLY, BRIEF. Common BUS, PARADE. **2** removal H and Common Order S. |
| H accepts REVIEW. | Ground **EARLY, REVIEW, BRIEF**. Common BUS, PARADE. **2** Common Order S and Ground Order H at Accept. Ring REVIEW. |
| H rejects REVIEW. | Ground EARLY, BRIEF. **2** removal H and Common Order S. |
| H drags BRIEF onto EARLY. | Ground BRIEF, EARLY. **3** removal H, Ground Order H, Common Order S. |
| H presses Ground Auto sort. | Ground EARLY, BRIEF. **2** removal H and Common Order S. |
| H accepts REVIEW. | Ground **EARLY, REVIEW, BRIEF**. **2** Common Order S and Ground Order H. Ring REVIEW. |

Reopen the start. H rejects REVIEW. S presses Ground Auto sort without a preceding drag. Expect EARLY, BRIEF, **1** removal H, Already in order. H accepts REVIEW. Expect EARLY, REVIEW, BRIEF, **1 Ground Order H**, ring REVIEW. Common stays PARADE, BUS. Drag REVIEW onto EARLY for **0**.

**PC · S · draft Top copied to B.** Both plans start REVIEW, EARLY, BRIEF. D4781, D4785, D4882.

| Press | EXPECTED |
|---|---|
| Reject REVIEW on B. Pick A. Pick B. | After each press EARLY, BRIEF. Draft. |
| Drag BRIEF onto EARLY on B. | BRIEF, EARLY. Draft. |
| Auto sort. | EARLY, BRIEF. Draft. |
| Accept REVIEW. | B EARLY, REVIEW, BRIEF. Draft. Ring REVIEW. |
| Pick A. | EARLY, REVIEW, BRIEF. Draft. No new ring. |
| Pick B. Reload. | After each, EARLY, REVIEW, BRIEF. Draft. |

Repeat the moving sort on B with **Sort all** in place of Auto sort. Expect EARLY, BRIEF after sorting, EARLY, REVIEW, BRIEF on acceptance, EARLY, REVIEW, BRIEF on A.

From the same point just **before** sorting B, accept instead. B BRIEF, EARLY, REVIEW (the lower tied gap), ring REVIEW. Look at A, then pick it. A EARLY, REVIEW, BRIEF both times. Undo the pick, B BRIEF, EARLY, REVIEW. Undo Accept, B BRIEF, EARLY and A EARLY, BRIEF. Redo twice, first B with REVIEW last, then A with REVIEW in the middle. Draft throughout, no new ring on a look, pick or reversal.

**Picture:** Common alone moving, both Order lines, the no-motion sort and both saved Ground orders after one plan was sorted.

### 4-8. Back through a different door

**Phone · H → R → S · draft.** A REVIEW, EARLY, BRIEF. B EARLY, REVIEW, BRIEF. A live. D1399, D4781, D4783, D4785, D4882.

| Press | EXPECTED |
|---|---|
| H rejects REVIEW. | A EARLY, BRIEF. Draft. |
| R opens REVIEW on Inputs, changes Type to Event, keeps title and hours, Save. | A EARLY, BRIEF. Draft. The filing says Event and stays rejected. |
| S looks at B. | B EARLY, BRIEF. A still live. Draft. |
| S opens the rejected input under Personal Inputs, changes Type to Meeting, Save. | A EARLY, REVIEW, BRIEF. Draft. Ring REVIEW. |
| S picks B. | EARLY, REVIEW, BRIEF. Draft. |
| S picks A. | EARLY, REVIEW, BRIEF. Draft. |

**PC · S · issued Top.** D98, D4882, D4783.

| Press | EXPECTED |
|---|---|
| Open REVIEW's filing → Delete → Delete. | EARLY, BRIEF. **1** removal S. No REVIEW filing. |
| Board Undo. | REVIEW, EARLY, BRIEF. **0**. Filing and hours restored. No ring. |
| Redo. | EARLY, BRIEF. **1** removal S. |
| Undo. | REVIEW, EARLY, BRIEF. **0**. |
| Change the active meeting to LL. Save, answer **No document** if asked. | EARLY, BRIEF. REVIEW off Ground. The absence appears under Unavailable. **1** changed filing S. No Ground Order. |
| Change it back to Meeting, restore REVIEW and 09:00–10:00, Save. | EARLY, REVIEW, BRIEF. **1 Order S**. Ring REVIEW. The LL is gone. |
| Undo. Redo. | EARLY, BRIEF and LL, **1** S. Then EARLY, REVIEW, BRIEF, **1 Order S**. No fresh ring. |

Use an issued copy with **Other** titled REVIEW, originally filed to Ground and dragged first. D2954, D4783, D4882.

| Press | EXPECTED |
|---|---|
| Reject. | EARLY, BRIEF. **1** removal S. |
| Personal Inputs → → Unavail. | EARLY, BRIEF. REVIEW under Unavailable only. **1** changed placement S. No programme ring. No Ground Order. |
| Reject on its Unavailable row. | EARLY, BRIEF. **1** removal S. No Unavailable row. |
| Personal Inputs → → Ground. | EARLY, REVIEW, BRIEF. **1 Order S**. Ring REVIEW. |
| Drag REVIEW onto EARLY. | REVIEW, EARLY, BRIEF. **0**. |
| Open the Other's filing, change **Goes to** to Unavailable, Save. Change it back to Ground, Save. | EARLY, BRIEF, **1** placement S. Then EARLY, REVIEW, BRIEF, **1 Order S**. Ring REVIEW on Ground. |

**Picture:** the member's changed kind still rejected, the scheduler's Save restoring it, both plans, the restored filing after Undo, and the difference between Undo and a real return.

### 4-9. Out by the Calendar, back through the window

**PC · S → H · both days issued.** Thursday KIT 08:00, BUS 12:00. Friday A EARLY 08:00, BRIEF 10:00, REVIEW 09:00 dragged last before issue. B EARLY, REVIEW, BRIEF. Copy B before dragging on A. D175, D4780, D4785, D4882, D98, D2619.

| Press | EXPECTED |
|---|---|
| S opens Inputs → Calendar. Drag Friday's REVIEW bar onto Thursday. | Thursday KIT, REVIEW, BUS. **1** arrival S. Ring REVIEW on S's Thursday Board. Friday EARLY, BRIEF. **1** removal S. |
| S undoes the drop and redoes it. | Thu KIT, BUS **0**, Fri EARLY, BRIEF, REVIEW **0**. Then Thu KIT, REVIEW, BUS and Fri EARLY, BRIEF **1** each S. No fresh ring. |
| H picks Friday B. | EARLY, BRIEF. **1** removal S. On this first pick the note identifies REVIEW left on Thursday. |
| H picks Friday A. | EARLY, BRIEF. **1** removal S. A was live when the row left. No second removal. Thursday KIT, REVIEW, BUS. **1** S. |
| H opens REVIEW from Thursday's Personal Inputs, changes Start time to 07:00, Save. | Thursday KIT, REVIEW, BUS. **1** addition S, now at 07:00. Friday EARLY, BRIEF. **1** removal S. No Order or fresh ring. |
| H opens Inputs → List → REVIEW, presses Friday twice, Save. | Thursday KIT, BUS. **0**. Friday **REVIEW 07:00, EARLY, BRIEF**. **2** time H and Order H. Ring REVIEW. Dotted start. |
| In a repeat H presses Undo, then Redo before typing. | Undo to Thu KIT, REVIEW at 07:00, BUS, **1** addition S and Fri EARLY, BRIEF **1** removal S. Redo to Thu **0** and Fri REVIEW, EARLY, BRIEF **2** time H and Order H. No fresh ring. |
| H types 09:00 back on Friday's Ground row. | REVIEW, EARLY, BRIEF. **1 Order H** at the return. Dots gone. Amber **Auto sort?**. |
| H picks B. | EARLY, REVIEW, BRIEF. **1 Order H** at the return, no fresh ring. B had to take REVIEW again, at the start now showing as A is left. |
| H picks A. | REVIEW, EARLY, BRIEF. **1 Order H** at the return. |
| H drags REVIEW onto BRIEF. | EARLY, BRIEF, REVIEW. **0**. |

At 07:00 the time explains passing EARLY. It cannot explain passing BRIEF since Friday went out with 10:00 above 09:00. Check B by **Look** straight after the 07:00 Save in another run. Expect REVIEW, EARLY, BRIEF there. Close without picking. Leave the week and return. One REVIEW across the two days.

From S's first Calendar drop, S drags the bar straight back. Thursday KIT, BUS, **0**. Friday EARLY, REVIEW, BRIEF, **1 Order S**, ring REVIEW. Undo gives Thursday KIT, REVIEW, BUS and Friday EARLY, BRIEF, **1** each S. Redo gives Thursday **0**, Friday **1 Order S** as above, no new ring.

**Picture:** both days, the note, 07:00 between KIT and BUS, then first on Friday, the two counts and B before and after restoring 09:00.

### 4-10. Two meetings off at once

**PC · H → R → S → R → H · issued.** LUNCH 09:00 dragged first, STORES 09:00, REVIEW 09:00, BRIEF 10:00. REVIEW was filed before LUNCH. Thursday KIT 08:00, BUS 12:00, issued. D4882, D4780, D175, D98.

| Press | EXPECTED |
|---|---|
| H rejects LUNCH. | STORES, REVIEW, BRIEF. **1** LUNCH H. |
| R moves REVIEW to Thursday on Inputs. | Friday STORES, BRIEF. **2** LUNCH H and REVIEW R. Thursday KIT, REVIEW, BUS. **1** R. |
| S types BRIEF's Start 09:15. | STORES, BRIEF. **3** LUNCH H, REVIEW R, BRIEF time S. |
| R moves REVIEW back to Friday. | Friday STORES, REVIEW, BRIEF. **2** LUNCH H, BRIEF time S. Thursday KIT, BUS. **0**. |
| H accepts LUNCH. | **STORES, REVIEW, LUNCH, BRIEF. 2** BRIEF time S and one Order. H turned LUNCH against STORES. Check the two inputs as below. Ring LUNCH. |
| H restores BRIEF 10:00. | STORES, REVIEW, LUNCH, BRIEF. **1** same Order. |
| H drags LUNCH onto STORES. | LUNCH, STORES, REVIEW, BRIEF. **0**. |

Reopen after S's typing. H accepts LUNCH first. STORES, LUNCH, BRIEF, **3** REVIEW off R, BRIEF time S and Order H. Ring LUNCH. Thursday KIT, REVIEW, BUS, **1** R. R returns REVIEW. Friday STORES, REVIEW, LUNCH, BRIEF, **2** BRIEF time S and the same two turned pairs as above. Thursday KIT, BUS, **0**.

**Who the Order line names.** STORES against LUNCH is H's in both runs. **RECORD** the whole Order line in each run, every name and its time, or "earlier" if it says so. S named for typing BRIEF is a FAIL. Then repeat the two returns with H moving REVIEW back too: orders and counts stay the same, and EXPECTED is **Order H** alone.

**Picture:** both orders of return, both original removals, one Order line and its makers.

### 4-11. The member's time, four signatures and a shared meeting

**Phone · H → R → H → R → H · Stores, issued.** D4882, D178, D103, D98, D4165, D2619.

| Press | EXPECTED |
|---|---|
| H presses + Item. Type FOD WALK, 13:00–13:30. | STORES, REVIEW, BRIEF, FOD WALK throughout typing. **1** addition H once entered. Ring FOD WALK at addition. |
| H signs the four, without publishing. | STORES, REVIEW, BRIEF, FOD WALK. **1** H. Each chosen name stands. |
| R saves REVIEW at 07:00–08:00. | Working draft STORES, REVIEW, BRIEF, FOD WALK. **2** time R, addition H. Issued REVIEW still 09:00. |
| H opens Friday. | STORES, REVIEW at 07:00, BRIEF, FOD WALK. **2** R and H. Four working names down. Dotted time. |
| R ticks **all day**, Save. | STORES, REVIEW, BRIEF, FOD WALK. REVIEW has no start. **2** R and H. |
| R clears all day and restores 09:00–10:00, Save. | STORES, REVIEW, BRIEF, FOD WALK. **1** FOD WALK H. |
| H opens Friday. | STORES, REVIEW, BRIEF, FOD WALK. **1** H. All four working names back. |
| R files an Appointment for another free person 09:30–09:45. | STORES, REVIEW, Appointment, BRIEF, FOD WALK. **2** appointment R, FOD WALK H. |
| H opens Friday. | STORES, REVIEW, Appointment, BRIEF, FOD WALK. **2** R and H. No arrival ring for H. Record what tells H it is new. |

**Phone · R → S → R · issued Early with BRIEF 11:00.** REVIEW for Ranger and Hex, filed by Ranger. D739, D4165, D4166, D2619, D4780.

| Press | EXPECTED |
|---|---|
| R saves REVIEW 12:00–13:00. | EARLY, REVIEW, BRIEF. **1** time R. Both people have the new hours. |
| S changes End under Personal Inputs to 14:00. | EARLY, REVIEW, BRIEF. **1** time S. Both now 12:00–14:00. |
| S types ROOM 2 in Ground Rmks. | EARLY, REVIEW, BRIEF. **2** time and remark S. |
| S opens REVIEW, takes Hex out, Save. | EARLY, REVIEW, BRIEF. **3** time, remark and Hex S. |
| S puts Hex back, Save. | EARLY, REVIEW, BRIEF. **2** time and remark S. |
| S clears ROOM 2. | EARLY, REVIEW, BRIEF. **1** time S. |
| R restores 09:00–10:00, Save. | EARLY, REVIEW, BRIEF. **0**. Neither person has a waiting mark. |

**Picture:** the four names before, gone and restored, the member's issued and working times, the single shared row, both people's input details and the dotted underline. No Order or retiming ring.

### 4-12. Common Programme keeps its own rule

**PC · H · issued Stores.** Common SODB 07:45, SAFETY 14:00–14:30 for ALL AVAIL, SQN PT 15:00, MASS DEBRIEF 17:00. Keep the people behind ALL AVAIL unchanged. D955, D4882, D4620, D4165.

| Press | EXPECTED |
|---|---|
| H types SAFETY's End 15:30. | SODB, SAFETY, SQN PT, MASS DEBRIEF. **1** time H. |
| H types its Start 15:15. | SODB, SQN PT, SAFETY, MASS DEBRIEF. **1** time H. Record what happens to the box under the hand. |
| Undo the start. | SODB, SAFETY, SQN PT, MASS DEBRIEF. **1** End H. |
| Undo the end. | SODB, SAFETY, SQN PT, MASS DEBRIEF. **0**. |
| Type SQN PT's Start 13:30. | SODB, SQN PT, SAFETY, MASS DEBRIEF. **1** time H. SAFETY follows its Common position. |
| Undo. | SODB, SAFETY, SQN PT, MASS DEBRIEF. **0**. |
| Drag SQN PT onto SODB. | SAFETY, SQN PT, SODB, MASS DEBRIEF. **1** Common Order H. |
| Undo. | SODB, SAFETY, SQN PT, MASS DEBRIEF. **0**. |

Ground stays STORES, REVIEW, BRIEF throughout. Check ALL AVAIL's actual people at both times. If they differ, D4620 adds one line for the people. Fix the starting commitments and repeat.

**PC · S → H · draft.** Typed EARLY 08:00 and BRIEF 10:00. File REVIEW 09:00 for Ranger, then SAFETY 09:00 for ALL AVAIL. Common has PARADE typed 09:00. A REVIEW, BRIEF, EARLY. B REVIEW, EARLY, BRIEF. A live.

| Press | EXPECTED |
|---|---|
| S changes REVIEW's Person to ALL AVAIL, Save. | Ground BRIEF, EARLY. Common PARADE, REVIEW, SAFETY. Draft. Ring REVIEW on Common. No grip on either meeting. |
| S types REVIEW's End 12:00, then Start 11:00. | Ground BRIEF, EARLY. Common PARADE, REVIEW, SAFETY after End, PARADE, SAFETY, REVIEW after Start. Draft. No fresh ring. |
| S presses Ground Auto sort. | Ground EARLY, BRIEF. Common PARADE, SAFETY, REVIEW. Draft. |
| H picks B. | Ground EARLY, BRIEF. Common PARADE, SAFETY, REVIEW. Draft. |
| H changes REVIEW back to Ranger, Save. | Ground **EARLY, BRIEF, REVIEW**. Common PARADE, SAFETY. Draft. Ring REVIEW on Ground. |
| H picks A. | Ground **EARLY, BRIEF, REVIEW**. Common PARADE, SAFETY. Draft. |
| H picks B. | Ground EARLY, BRIEF, REVIEW. Common PARADE, SAFETY. Draft. |
| H gives REVIEW End 12:30, then Start 12:00. | Ground EARLY, BRIEF, REVIEW. Common PARADE, SAFETY. Draft. No fresh ring. |

Use the saved point just after REVIEW went to Common. H on A, draft. Keep PARADE 09:00 on both. Use a free second person for SAFETY.

| Press | EXPECTED |
|---|---|
| H names Ranger on REVIEW. Then names the second person on SAFETY. | Ground BRIEF, EARLY, REVIEW then BRIEF, EARLY, REVIEW, SAFETY. Common PARADE, SAFETY then PARADE. Ring each on Ground in turn. |
| H drags SAFETY onto REVIEW. | Ground BRIEF, EARLY, SAFETY, REVIEW. Common PARADE. |
| H gives REVIEW ALL AVAIL, then SAFETY ALL AVAIL. | Ground BRIEF, EARLY, SAFETY then BRIEF, EARLY. Common PARADE, REVIEW then PARADE, REVIEW, SAFETY. Ring each on Common. |
| H presses Ground Auto sort. Issue A. | Ground EARLY, BRIEF. Common PARADE, REVIEW, SAFETY. **0** at issue. |
| H picks B, then A. | After each, Ground EARLY, BRIEF. Common PARADE, REVIEW, SAFETY. **0**. |
| H rejects SAFETY. Accept again. | Common PARADE, REVIEW, **1** removal H. Then PARADE, REVIEW, SAFETY, **0**, ring SAFETY on Common. |

**Picture:** SAFETY moving past SQN PT, the two meetings in filing order, the 11:00 return on each plan, and the row staying put when retimed again.

### 4-13. A hand still in a time box

**PC · S → H · Bus, issued.** Give REVIEW an End of 13:00 before issue for the first sequence. D4882, D739, D740, D4165, D4135.

| Press | EXPECTED |
|---|---|
| S types REVIEW's Start 12:00. Without pressing elsewhere grab BUS's grip. | STORES, REVIEW, BRIEF, BUS. REVIEW reads 12:00. **1** time S. |
| Carry BUS over STORES. Press Escape before releasing. | STORES, REVIEW, BRIEF, BUS. **1** time S. No drag history. |
| Grab BUS again. Drop onto STORES. | BUS, STORES, REVIEW, BRIEF. **2** time S and Order S. One drag history line. |
| Done. Drag Ground Programme's heading above another section, then back. | BUS, STORES, REVIEW, BRIEF after each. **2** S. No schedule order for moving a panel. |
| H types REVIEW's Start 09:00 on the Week. Press outside. | BUS, STORES, REVIEW, BRIEF. **1 Order S**. |
| H opens the Board and presses Auto sort. | STORES, REVIEW, BRIEF, BUS. **0**. |

**PC · S · Stores, issued.** D4882, D739, D740, D4078, D98.

| Press | EXPECTED |
|---|---|
| REVIEW's Ground End 12:00, Tab. | STORES, REVIEW, BRIEF. **1** time S. |
| Start 11:00, press Auto sort straight from the box. | STORES, BRIEF, REVIEW. **1** time S. Ground · Auto sorted in History. |
| Undo. | STORES, REVIEW, BRIEF. REVIEW 11:00–12:00. **1** time S. |
| Undo the start, then the end. | STORES, REVIEW, BRIEF after each. **1** at 09:00–12:00, **0** at 09:00–10:00. |
| Type BRIEF 08:00 and immediately drag its own grip onto STORES. | BRIEF, STORES, REVIEW. **1** time S alone. The successful drag is in History. |
| Undo the drag, then the typing. | STORES, REVIEW, BRIEF after each. **1** then **0**. |
| Type REVIEW 08:00 under Personal Inputs. | STORES, REVIEW, BRIEF. **1** time S. |
| Type REVIEW 09:00 on Edit Schedule's week. | STORES, REVIEW, BRIEF. **0**. |

Before issue in a saved variant put a free person on STORES. On the Week drag his puck onto the **+ add** place of REVIEW's Ground row, not onto Ranger's puck. Expect STORES, REVIEW, BRIEF, **1** person added to REVIEW S, no Order; he still stands on STORES, and on REVIEW beside Ranger (D2774), so a clash warning on him is right. Check both rows and the meeting's actual people. Undo restores STORES, REVIEW, BRIEF, **0**.

**Time first, drag second.** On Bus with STORES ending 09:30 before issue, S types STORES 09:00. Expect STORES, REVIEW, BRIEF, BUS, **1** time S. H drags STORES onto REVIEW. Expect REVIEW, STORES, BRIEF, BUS, **2** time S and Order H. H presses Auto sort. Expect STORES, REVIEW, BRIEF, BUS, **1** time S. Restore STORES 08:00. Expect STORES, REVIEW, BRIEF, BUS, **0**.

**Picture:** the carried row with the time committed, Escape's result, the successful drag's sole History line, both Undo steps and the two different counts after time then drag.

### 4-14. New typed lines, a long finger drag and the ring

**PC · H · Stores, issued.** D4882, D4165, D98.

| Press | EXPECTED |
|---|---|
| + Item. Type FOD WALK, 09:00, 09:15, ROOM 2, without pausing between boxes. | STORES, REVIEW, BRIEF, FOD WALK after each box. Ring FOD WALK at addition. **1** addition H. No other box changed. |
| Auto sort. | STORES, FOD WALK, REVIEW, BRIEF. **1** addition H. |
| Drag FOD WALK onto STORES. | FOD WALK, STORES, REVIEW, BRIEF. **1** addition H. |
| Press ✕ on FOD WALK. | STORES, REVIEW, BRIEF. **0**. |
| Sort all → Cancel. Then Sort all → Sort all. | STORES, REVIEW, BRIEF after each. **0**. Already in order after confirmation. No sort line. |
| Drag REVIEW onto STORES. | REVIEW, STORES, BRIEF. **1 Order H**. |
| Sort all → Sort all. | STORES, REVIEW, BRIEF. **0**. One day-sort History line. |

**Phone · H · issued.** STORES, REVIEW, BRIEF, ONE 11:00, TWO 12:00, THREE 13:00, FOUR 14:00, FIVE 15:00, SIX 16:00. All six extras typed in that order. D4882, D4780, D4165.

| Press | EXPECTED |
|---|---|
| Carry SIX by its grip. Hold near the top until the list scrolls. Drop onto STORES. | SIX, STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE. **1 Order H**. Flash on SIX. One History line. |
| Drag SIX onto FIVE. | STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE, SIX. **0**. |
| Carry SIX onto the Ground Programme heading. Repeat onto empty space, then release outside the Board. | After each STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE, SIX. **0**. No drag history. |
| Try an ordinary thumb scroll beginning over the grips. | **RECORD** the gesture. With no carry expect the same nine rows, **0**. Picture any accidental carry, then Undo it. |
| + Inputs → Meeting → REVIEW2, 11:00–11:15 → Add. | STORES, REVIEW, BRIEF, ONE, REVIEW2, TWO, THREE, FOUR, FIVE, SIX. **1** addition H. Ring REVIEW2. |
| While it rings drag TWO onto ONE. | STORES, REVIEW, BRIEF, TWO, ONE, REVIEW2, THREE, FOUR, FIVE, SIX. **2** addition H and Order H. Ring stays on REVIEW2. |
| Undo the drag. | STORES, REVIEW, BRIEF, ONE, REVIEW2, TWO, THREE, FOUR, FIVE, SIX. **1** addition H. No neighbour rings. |
| Reject REVIEW2. Accept it before its first ring would have expired. | First STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE, SIX, **0**. Then STORES, REVIEW, BRIEF, ONE, REVIEW2, TWO, THREE, FOUR, FIVE, SIX, **1** H. A fresh full ring on REVIEW2. |

During that ring add **+ Item** KIT. It stands after SIX. **2** additions H. KIT's ring starts independently. Watch REVIEW2 fade first. Remove KIT. The ten rows after Accept remain, **1** REVIEW2 H. Then reject REVIEW2. Expect the original nine rows, **0**.

Reopen the long issued start. Repeat the first drag and return at ordinary speed, quickly, sideways, then **⋯ → Desktop layout**. Each outward drag gives SIX, STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE, **1 Order H**. Each return gives STORES, REVIEW, BRIEF, ONE, TWO, THREE, FOUR, FIVE, SIX, **0**.

On the phone also type FOD WALK, its two times and remark straight through on the shorter Stores day. It stays last, **1** addition H. Record the keyboard, sight of the box and where each character landed.

**Picture:** the list scrolling under a held finger, the landing flash, each refused drop, both rings together and each expiry. Include the bottom of the phone screen.

### 4-16. A version without the meeting, then an order-only amendment

**PC · R → H → S · Stores, issued as Original.** Turn on the members' switch for filing a commitment for someone else (D654). Use a free member. Make a copy B before issue for the extra picks below. D4885, D98, D4780, D4781, D4882, D4165.

| Press | EXPECTED |
|---|---|
| R files LUNCH for that person alone, 09:00–09:30. | STORES, REVIEW, LUNCH, BRIEF. **1** filing R. |
| H drags BRIEF onto STORES. | BRIEF, STORES, REVIEW, LUNCH. **2** filing R and Order H. |
| H signs and publishes AL1. | BRIEF, STORES, REVIEW, LUNCH. **0**. Original still STORES, REVIEW, BRIEF. |
| S looks at Original, then loads it. | The look leaves AL1 live. The load gives STORES, REVIEW, LUNCH, BRIEF. **1 Order S**. No ring, no box. Note: "Friday is back to the Original. Viewers still see AL1. 1 input accepted or filed since the Original stays on the programme." |
| S drags BRIEF onto STORES. | BRIEF, STORES, REVIEW, LUNCH. **0**. |
| Undo. Load AL1. | **1 Order S**, then BRIEF, STORES, REVIEW, LUNCH, **0**. No box. |

**An input the loaded version never had is not in its box.** From there S rejects LUNCH.

| Press | EXPECTED |
|---|---|
| S rejects LUNCH. | BRIEF, STORES, REVIEW. **1** removal S. |
| S loads Original. | STORES, REVIEW, BRIEF. **2** removal S and Order S. No box. |
| S drags BRIEF onto STORES, then BRIEF onto REVIEW. | BRIEF, STORES, REVIEW, **1** removal S. Then STORES, REVIEW, BRIEF, **2**. |
| S loads AL1. | BRIEF, STORES, REVIEW. **1** removal S. **Box LUNCH, its person, Rejected**, headed "Left out when AL1 was loaded". |
| S accepts LUNCH. | BRIEF, STORES, REVIEW, LUNCH. **0**. Ring LUNCH. No box. |

**A dragged newcomer.** Reopen the point immediately after R filed LUNCH. H drags LUNCH onto BRIEF. Expect STORES, REVIEW, BRIEF, LUNCH, **1** addition R. H signs and publishes AL1, **0**. S loads Original. Expect STORES, REVIEW, LUNCH, BRIEF, **1 Order S**, no box: LUNCH goes to its time, for the Original has no place for it. S loads AL1. Expect STORES, REVIEW, BRIEF, LUNCH, **0**.

**Order alone.** Reopen Stores as issued, with B copied before issue.

| Press | EXPECTED |
|---|---|
| S drags BRIEF onto STORES, signs, publishes AL1. | BRIEF, STORES, REVIEW. **1 Order S** before issue, **0** after. |
| R opens View-only Sched. H checks the Board, Week, Original, AL1 and Export as PDF. | AL1 BRIEF, STORES, REVIEW. Original STORES, REVIEW, BRIEF. Both unchanged by looking. |
| H types REVIEW 08:00, then 09:00 again. | BRIEF, STORES, REVIEW each time. **1** time H, then **0**. |
| H presses Auto sort. | STORES, REVIEW, BRIEF. **1 Order H**. Issued AL1 still BRIEF, STORES, REVIEW. |
| H presses Auto sort again. | STORES, REVIEW, BRIEF. **1 Order H**. Already in order. |
| H presses Undo. | BRIEF, STORES, REVIEW. **0**. |
| H presses Sort all → Sort all. | STORES, REVIEW, BRIEF. **1 Order H**. |
| S signs and publishes AL2. | STORES, REVIEW, BRIEF. H owns the Order until issue. **0** after. |
| S picks B. R looks at AL2. | STORES, REVIEW, BRIEF. **0**. AL1 remains BRIEF, STORES, REVIEW. |

From the saved order-only AL1 have S load Original, Undo the load, then **Unpublish → Withdraw — confirm** where offered. Expect STORES, REVIEW, BRIEF, **1 Order S**. Undo gives BRIEF, STORES, REVIEW, **0**. Withdrawal leaves BRIEF, STORES, REVIEW, **1 Order S** against Original. Drag BRIEF onto REVIEW. Expect STORES, REVIEW, BRIEF, **0**.

**Picture:** the note after the Original is loaded, AL1's box, the dragged newcomer before and after each load, both issued versions, the actual printed page and the surviving name at withdrawal.
