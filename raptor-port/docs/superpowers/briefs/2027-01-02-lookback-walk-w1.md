# Walk order w1: what waits, who did it and the change history: the first walker

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: W1-1, W1-2, W1-3, W1-4, W1-5, W1-6, W1-7, W1-8, W1-9. About 95 minutes.
- **Part b** walks ONLY these, in this order: 4-17, 4-3, SIGN-1 to SIGN-3, RING-1, RING-2, BOX-1, W1-10, W1-11, W1-12. About 100 minutes.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the starting days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**You are the first walker.** You alone sign this walk off: after your report's table write SIGNED OFF, or NOT SIGNED OFF and why.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w1; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w1-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **20 cases, about 175 minutes** (an estimate). Begin with the DATES case under "The Ground Programme" below, then the rest in the order they stand, the older cases first. If time runs out, stop at a finished case and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864, mouse and keyboard. P = phone, 402 × 874, touch: the WebKit engine for presses, the installed Chrome with a finger (`Input.dispatchTouchEvent`) for drags and swipes. Both = the stated presses at each size.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. **Each scenario, and each size, begins in a fresh world** unless it says "one world". Right after building a world, prove one thing you made is there.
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
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. Write one small helper of your own; spend no more than ten minutes on it. End every script by closing its browsers.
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
7. The number of pictures, the branch, and as the very last line: `END: <done> of 20`.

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

## The short forms

- **S** = Saber, admin `ad`. **H** = Hunter, admin, find his details under **Admin → Users**. **R** = Ranger, member `us`. Change people by **✓ Done → Logout → sign in**, using the phone menu where needed. Never photograph credentials. Finish Undo/Redo before signing out.
- **Board** = **Edit Schedule → date**, not weekday name. **Week** = **✓ Done**, blue ✓ on phone. Use the Board's own Undo/Redo while there.
- **Sign** = choose eligible names in **CUR CK, SKED CK, PLANNED BY, APPROVED BY**. Fill required times and answer outstanding OIL questions first. **Issue** = Sign → **Publish day**, check **ORIG**. **Sign again** after issue whenever testing names falling and returning. Publishing spends the four working signatures. Distinguish them from the issued **Signed** line.
- **All** = **History → All changes → Item**, then **Who**. **Out** = press **N pending → To go out**. Check the day, number, actual words, name, time, order and destination. Also open **ⓘ** and compare the amendment information. Check for extra lines, not just missing ones.
- **Save check** = finish the Undo sequence, allow the save to finish, reload, then Logout and sign back in. Reopen the exact week, Board, input or plan. Compare actual saved values, both lists, counts and names against the pictures before leaving. Where a reload interrupts Undo, replay the sequence separately.
- **At every step** record the initial state, press, feedback, result, anything covering it, and errors. Picture each decisive assertion. On phones capture within 100 ms of lift and again settled. Before touching a pop-up, prove it is visible and receives the finger there without automatic scrolling. Drag slowly and at ordinary speed, short and long, including a quick repeat. Picture the motion and destination.
- For each changed state, check Undo, Redo, putting back by hand and reopening where offered. Repeat the meaningful two-action orders on draft and issued copies. Give separate results for each, even within a joined case.

## Your cases

**Reusable weekday:** On Monday make SODB, SQN PT and BEER CALL under **Common Programme → + Item**, two timed Ground items, two duty blocks with two roles each, AMT **+ Block**, two OFT rows, two flying waves AM and PM. Give AM two VL BFM formations, each with two aircraft using **+ Line** and **+**, distinct remarks LEFT and RIGHT. Add SC with MAIN and SPARE. Fill necessary times, include a pilot, WSO, crowded item and warning. Add a separate clean weekday for stores and one for the brief cases. Keep Monday's original order written down.

**W1-1. An ordinary scheduler's round** — D, S. A3, A15, A29, O9, O22.

Before opening the guide or the remaining cases, find how to file a Meeting for Ranger, find it on the schedule, change its remark, mark it, find who did it, close everything, Undo and put it back. Find it again on Inputs, the week, Board, Ranger's person window and bell where applicable. Try Close, ✕, Escape and outside each window, including one over another. Repeat the ordinary route by finger first on P.

**EXPECTED** The schedule's changed input remark reaches Inputs (D739–740). History stays on the current schedule page when following a change (D107). Escape closes Changes when foremost (D2112).  
**RECORD** Anything difficult to discover, unexpected closures or missing feedback.  
**Picture** Meeting before and after, history landing, nested close and Undo.

**W1-2. One dot, then none** — P, S. A8, A15, O25. F1.

Use a clean week. Board → **+ Note**, type ONLY, leave the box → **History → Hide ▾**. Tap the dot. Close its bubble. Touch the note's ✕. **Show ▴**. Repeat from the week, reload, reopen History. Open a week with a fresh shared absence as well and press its history line.

**EXPECTED** A detail with history has its dot while History is on. Hide and Show preserve access, ✕ ends History (D345). The history survives reopening (D338).  
**RECORD** Exact hint before/after the last dot, deleted line's button and whether it opens anything. Note whether the week or dots stop drawing.  
**Picture** Hint, sole dot and bubble, deleted state, reopened week and absence.

**W1-3. Every mark and its own history** — Both, S. A9, A8, O7, O9.

On the reusable weekday, first while drafting, then issue and repeat. On jet Remarks, each standby MAIN/SPARE, Common item, duty role, AMT BRIEF/BOX/DEBRIEF, typed AMT and OFT labels and Ground item press **■** on/off. On Common and Ground also press **ⓘ** on/off. Check All after each pair, then Out for a mark left on. Open each corresponding dot on Board and week.

On SODB make four successive mark changes. On P **Hide → tap dot → all N changes**, scroll, tap away, drag the row while History remains on. On D hover, then move into the long bubble and scroll.

**EXPECTED** One line per changed mark, “red box off → on” or “information only no → yes”, reverse on removal. Schedule changes appear in **Affects schedule**. Words and marks on one surviving item count together (D4135, D4204, D4165). Hover/tap and long-bubble scrolling work (D105, D116, D345).  
**RECORD** Exact headings, dot positions, latest-three expansion, whether tapping edits or moves anything.  
**Picture** Every row kind's mark and bubble, both directions, four-change expansion and drag.

**W1-4. Two identical flights, one jet** — Both, S. A4, A12, O7–8, O13. F8.

Issue the weekday if not already out. On the second VL BFM press **■** on RIGHT, its #2. **All → Item**, press its line, repeat under **Who**, then inspect the Remarks bubble. Drag #2 above #1, rename that formation, press the old history line again. Drag its grip onto the other formation in AM. Try AM onto a PM aircraft. Move AM over PM by the week's wave grip, back using the Board. Drag a section panel on both pages. Try a same-place drop and Escape during a desktop drag.

**EXPECTED** The changed detail remains findable on its current page (D107, D345). Each genuine schedule-list reorder counts once, with its own order line (D4135, D4165).  
**RECORD** RIGHT's number and callsign in both readers before and after. Does crossing formations carry the formation? Section layout, invalid drop and cancelled drag effects.  
**Picture** Both duplicate headings, RIGHT before/after, each landing, order lines and invalid drop.

**W1-5. A Meeting changes programmes** — Both, S. A3, A11, O9. F7.

**Inputs → List → + Input → Person Ranger → Type Meeting**, title TEAM BRIEF, dated weekday, timed, **Add**. File another for ALL AVAIL and one for ALL. Check where each lands. Expand **Personal Inputs**. If waiting, use **→ Ground** or **Accept**. On each programme row press **■**, **ⓘ**, Undo once, Redo once. Press each line in All. Inspect programme name and Personal Inputs, Board and week.

Open the named Meeting on Inputs, change people to ALL AVAIL → **Save**, then back to Ranger. Try moving the Common input between programmes. **Reject → → Ground** or **Accept**. Change the date in Inputs → **Save**. Check both dates.

**EXPECTED** Marks travel with the input, on the schedule only. ALL and ALL AVAIL belong on Common, named people on Ground. No manual transfer between those programmes (D760, D955). One input and its schedule row count as one item (D4165). **RECORD, never a FAIL, what the history of an input moved to another date shows** (D4203, built in part, [MOVED-INPUT-HISTORY]): known today, its marks, times and remark follow it to the new date; the line that it was filed stays on the old date, which still lists its other lines; there are no date notes; a gold dot's bubble may lack what was written before the move.  
**RECORD** Bare versus named mark wording, number of history entries per press, detail reached, duplicated entries and old-date dots.  
**Picture** Both programmes, both bubbles and Personal Inputs, rejected/restored and old/new dates.

**W1-6. A Saturday and its unanswered question** — Both, S. A1, A11. F11.

Give Saturday a timed, staffed duty and issue it. Sign again. Flag the duty role. Photograph earnings. **OIL Earn → History**, press the role's mark line without pressing the role's earning switch. Leave OIL Earn and compare.

On a separate non-working day make a timed named Meeting, or Duty, with information only on and no OIL answer. If needed file it on a working day, mark it, then make the day a holiday. Turn **ⓘ** off. Choose **Don't change** or **Back**, whichever appears. Repeat → **Yes: credit …** or **No OIL → Change**. Undo and Redo. Try the corresponding ordinary weekday.

**EXPECTED** Information only travels with an input (D760). Changed schedule marks have their history wording (D4135).  
**RECORD** With OIL Earn on, the missing dot, bubble or refusal to locate a visible role is the filed F11. Record earnings before/after. Record each question, abandoned action, answer and Undo separately.  
**Picture** Role normally and in OIL Earn, earning figures, both answers and saved state.

**W1-7. Each grip and each section sort** — Both, S → H → S. A6, A12–14, O3, O11–14. F2, F6.

Starting with the weekday in time order, H flags a duty role and drags its row. Undo twice, Redo twice, save check. S puts the row and flag back by hand.

Drag separate pairs in **Common Programme, Ground Programme, Duties, AMT, OFT**, then each section's **Auto sort**. Try crossing duty blocks and AMT to OFT. Repeat with blank duty-block and wave titles. On Ground change 08:00 to 10:00 past the 09:00 row, restore it, H drags 09:00 above 08:00, S presses **Auto sort**.

On a tidy draft add Ground **+ Item**, start 07:00, end 07:30. Confirm it already draws first. Press **Sort all → Cancel**, then **Sort all → Sort all**. Repeat from the same newly added state with Ground **Auto sort**. Also drag apart and back before sorting. Issue a tidy copy, sign again, repeat both sorts. On P use **⋯ → Sort all**.

**EXPECTED** Actual section reorders leave “‹list› · Auto sorted” or “‹list› · order changed”. A restored schedule has no pending difference and restores prior signatures (D4078, D4135, D98, D103).  
**RECORD** Time-only automatic movement versus deliberate order, exact blank labels, refusals, no-motion messages and extra lines. Specifically compare “Already in order” against a day-sort sentence.  
**Picture** Each grip's destination and line, Ground's four states, tidy before/after counts and names.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. Also: **Sort all** once more after a Ground row was dragged away and back; and **+ Wave → SC** added on Monday under another house order of waves (Logic).
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** On the Ground Programme only a drag, Auto sort or Sort all moves a line that stands there; a new time never does (D4882). A newly typed 07:00 item stays at the foot until Auto sort or Sort all: look at it in place before each sort. A sort puts a dragged line at its time too. Keep the cancel, repeat and signed-day checks.

**W1-8. Everything sorted at once** — Both, S → H. A14, O14.

Make a separate Monday with later wave and duty block first, two rows within each reversed, Programme and sims reversed. Include two unsorted waves' In-times. Issue in that order. S moves one sim row. H opens **Sort all → Cancel**, then **Sort all → Sort all**. Open All and Out, read each changed list, Undo once, Redo once. Save check.

**EXPECTED** One day history line, “Every section on Mon sorted”. Each list reordered against the issue counts once, independently of the single press. In-times sorted earliest first (D4078, D4167, D594).  
**RECORD** All names and times including the sim before/after Undo. Check whether one Undo restores every changed list.  
**Picture** Whole before/after order, confirmation, one line, individual pending lines and Undo.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. Also on this day: two Traffic lines exchanged by typing over both boxes.

**W1-9. The two kinds of notes** — Both, S → H → S → H. A5, A15, O1, O22. F4.

On another weekday S types Alpha, H Bravo, S Charlie with **+ Note**. S edits Bravo once on the week and once on the Board, each with distinct words. Put three different notes on the same weekday next week. Return, issue the first day, sign again. H drags Charlie to the top. Check Out and All. Undo, Redo and reload. Restore order by hand.

With History on delete Alpha, Undo, Redo, Undo. Delete Alpha again, drag Charlie, Undo twice, Redo twice, delete Bravo. Compare every surviving bubble and every removed line after each step. Reopen both weeks. Replay with two notes of identical text.

Separately **Inputs → Calendar → date → + Note**, make two notes. **+ people → choose two → Add 2**. Drag the notes into reversed order and swap their people.

**EXPECTED** Schedule notes count. Calendar order alone adds neither history nor pending. Calendar content is under Everything. History survives return (D4203, D4204, D338).  
**RECORD** “Day notes · order changed”, the name and time against it, dots, dead lines and any story transferred between notes or weeks. Also check the order restored by hand.  
**Picture** Three authors, reorder lists, delete/Undo/Redo, other week and calendar comparison.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.

**W1-10. Template and draft plans** — Both, S. A16–17, O24.

On a separate draft with Alpha and Bravo choose **Live working copy → + Alt Plan**. On B delete Alpha and type a new Alpha with the same words, edit Bravo, then choose **Plan A**, **Plan B**. Read both bubbles each time.

On a different draft make Delta and Echo → **Templates → + Save this day as a template** → name it TWO NOTES → **Done**. Return to B → **Templates → TWO NOTES**. If prompted reopen Templates and pick it again. Undo, Redo, Undo. Try TWO NOTES on a published day from both the week and Board.

**EXPECTED** A published day refuses application (D96). Template effects and actual schedule changes belong in Affects schedule, mere plan creation in Everything (D4204).  
**RECORD** Reused wording versus shared original notes, inherited dots, Undo and the exact refusal.  
**Picture** A/B's different histories, template before/after/Undo and both published refusals.

**W1-11. Stores there and back** — Both, S. A23–24, O18.

Issue a bare jet, sign again. On the Board press **C → 2 TKS**, read Out, remove by its lit chip. Repeat by reopening C and unticking. Type MK82×2 in the box beside C, leave it, clear it. Repeat these doors on the week. Undo and Redo the tick/untick sequence. Save check.

On another issued jet carrying **2 TKS and TPOD**, add an independent note change, sign its four names, untick both, then tick in reverse order. Undo, Redo. Inspect the amendment mark when both are removed and again when restored.

**EXPECTED** A return to the issued load removes its pending difference. A return to the signed content restores the four names. All stores removed from an issued load leave the short mark where they stood (D98, D103, D3015).  
**RECORD** “2 TKS” versus an internal label, independent count, visible mark after full restoration.  
**Picture** C, chip, bombs, Out and names at each boundary, both pages.
**THE HOST ADDS (it wins where it differs):** Also: a store named BOMBS (C → the pen → add it), ticked on a jet whose bombs box holds words, one by S and one by H: in **All changes** each has its own line with its maker; in **To go out** the jet's stores stand on one line, counted once (D4165).

**W1-12. Which brief was actually printed?** — Both, S. A25–27, O20–21. F3.

Issue four clean days together.

- M: two ordinary timed flights, blank B, plus a typed B and standalone SC.
- T: empty flight, no person, no take-off or landing.
- W: typed B and a second empty flight.
- Th: staffed SC only, start/end filled.

Sign again. **Logic → Edit → Brief before take-off**, record original, change 140 to 90 minutes, **Done**. Compare each Board, week, Out and **View-only Sched**. From Edit Schedule use **Export to Excel (CSV)** and **Export as PDF (print)**. Read the downloaded rows and print-media result in Chrome and WebKit. Restore the setting.

Now give T take-off and landing without typing B. On W change only the timed flight's landing. Sign both again. Change the setting by 15 minutes, compare, restore, reload and sign back in.

**EXPECTED** One setting difference per issued day whose printed suggestions change, naming all affected flights. No such difference for a typed B, no take-off or standalone-only day. Issued face, print and CSV retain their issued brief. The applicable change clears names and reversal restores them (D186, D4205, D103, D98). A wholly empty unstaffed row is permitted (D2852).  
**RECORD** T's working-only suggestion, count and names falling/returning, alongside W's unchanged suggestion status. Setting editor and saved value after switching pages.  
**Picture** Four-day comparison, each B, signatures before/change/back, Out, actual CSV and print output.
**THE HOST ADDS (it wins where it differs):** A day signed but not yet published should lose its names for an input or CAT change too (D4496): not built. RECORD what happens, never a FAIL.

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

### 4-17. DATES — Friday becomes the first day

**PC · H, then R on a fresh copy · Wed 22 to Fri 24 July.** D4882, D175, D98, D114, D189, D953, D4785. Use the same starts for 4-17 to 4-20.

- Wednesday has typed MAP 08:00, CAR 12:00. Thursday has typed KIT 08:00, BUS 12:00. Friday has typed EARLY 08:00, BRIEF 10:00. No other inputs, duties, warnings or outstanding questions for Ranger. All three dates go out separately **after** setting up the filing and row. Leave the ordinary till-date tick at its default. Use distinct saved worlds.
- **Three days.** File Ranger's REVIEW 09:00–10:00 Wed–Fri. If it lands Wednesday, Reject there. On Friday press Accept in Personal Inputs. Expect EARLY, REVIEW, BRIEF, ring REVIEW. Drag REVIEW onto BRIEF. Copy Friday to B, pick A and issue the three days. Both Friday plans now EARLY, BRIEF, REVIEW, the filing says Wed–Fri and prints till Friday. On Wed and Thu check Personal Inputs refers to Friday. Neither has a programme row for REVIEW.
- **One day.** Make the same start with REVIEW filed for Friday alone. Same Friday drag, copy and issues. No printed till. No Wed or Thu filing. Both starts read **0** on each day.
- **Here** means the schedule open at Mon 20–Sun 26. **Away** means open Mon 13–Sun 19 and leave it there. Find 22–24 July in Inputs without bringing up next week's schedule. Check the week heading before leaving for Inputs. For an Away sequence **do all its edits before opening the target week**, with no pick, sort or save of a schedule between. Use a fresh run stopped at each intermediate result to inspect it. Repeat the whole sequence without looking in between, then open the week and reload.
- **Window** = Inputs → List → REVIEW → dates, first then last (twice on one day) → Save. **Bar** = Inputs → Calendar → carry the bar from its first day to the named date, release and check both ends. It keeps its length. Use the window for a cut or stretch. **M** in these tables means whoever made this run, H or R. R edits his own filing. In R’s runs read “ring” as the expected arrival on his own action, invisible to him. Confirm its appearance on H’s matching run, never by signing in as H after R. Use the same hand for the whole run unless a pick is assigned to H.
- **After every Save or drop in 4-17 to 4-20, including every repeat**, read the range in Inputs. Check Wed, Thu, Fri and any day touched on either side. Only the stated day has a programme row, exactly one on the live plan and one in its place on each alternative when looked at. On every other day the two typed lines stay in the order above. Check the filing on each covered date, none outside, and no duplicate on Common or under Unavailable. A disappeared row fails even if the count is right. Compare all three **To go out** lists with issue. Unmentioned issued dates read **0**. A covered date with the row elsewhere still has its filing. Losing that filing counts once (D114). A change to printed till words counts once on a retained item (D189, D953). Never add those words a second time to a whole item arriving or leaving. No Order for a date or till change alone.
- **Undo and Redo at every step.** On Inputs, before changing hands, Undo once to the **whole preceding row of the table** (first step to the issued start), Redo once to this row. Press Undo and Redo straight after the Save, before any plan is picked: a pick is an Undo step of its own, and it clears the Redo. Check dates, each list, count, makers and marks again. Read the other plan in a separate repeat, or as the very last press. Neither rings. For Away or R use separate repeats ending just after Undo and just after Redo, then open the week as H for each comparison. Keep a clean straight-through run as well. Check a fresh arrival's ring in a separate immediate pass by H. Wait out any previous ring first. Opening a week late never starts the timer.

| Press | EXPECTED |
|---|---|
| Here, H, Window. Change Wed–Fri to Thu–Fri. | Wed MAP, CAR, **1** filing gone H. Thu KIT, BUS, **0**. Fri EARLY, BRIEF, REVIEW, **0**. Same printed till Friday. No ring. |
| Window, make Friday alone. | Wed MAP, CAR and Thu KIT, BUS, **1** filing gone H on each. Fri **EARLY, BRIEF, REVIEW**, **1** till Friday gone H. No Order. No ring. |
| Window, restore Wed–Fri. | MAP, CAR. KIT, BUS. EARLY, BRIEF, REVIEW. **0** all three. Till Friday back. No ring. |

**Direct cut.** From Three days, Window straight to Friday alone. Same result as the middle row, all three changes M. Undo straight to Three days, Redo to Friday alone. Run Here and Away, H and R each. Also do this on a fresh Here copy with the Friday line dragged **first** before issue. It stays REVIEW, EARLY, BRIEF through cut, Undo and Redo. Same counts.

**Bar, Here H and Away R.** From Three days carry Wed 22 to Fri 24. Check Fri–Sun 26, Friday now first. Leave Sat and Sun draft. Wed MAP, CAR and Thu KIT, BUS, **1** filing gone M each. Friday EARLY, BRIEF, REVIEW, **1** till Sunday M. No Order, no ring. No row on either weekend day. Carry Friday back to Wednesday. Three days restored, **0** on each issued day, no ring. Check both reversals.

**Picture:** the Friday grip's result before issue, the dates before and after, Friday still last, the till words and the three lists. Keep Friday's untouched B beside A.

### 4-3. File into a gap opened by somebody else's change

**PC · R → S · Early, BRIEF at 12:00, issued.** D4882, D174, D178, D4780, D4165.

| Press | EXPECTED |
|---|---|
| R changes REVIEW to 11:00–11:30 on Inputs. Save. | EARLY, REVIEW, BRIEF. **1** time R. |
| Without touching the schedule, R files DRILL at 10:00–10:30 on Inputs. | **EARLY, DRILL, REVIEW, BRIEF. 2** time and filing R. No Order. |
| S opens Friday's Board. | EARLY, DRILL, REVIEW, BRIEF. **2** R. No ring for S. |
| S rejects DRILL. | EARLY, REVIEW, BRIEF. **1** time R. |
| S presses Board **+ Inputs**, files SAFETY for a different person at 10:00–10:30, Add. | **EARLY, SAFETY, REVIEW, BRIEF. 2** time R, SAFETY S. Ring SAFETY. |
| S accepts DRILL. | EARLY, DRILL, SAFETY, REVIEW, BRIEF. **3** time R, SAFETY S, DRILL S. Ring DRILL. Filing order breaks the tie even before sorting. |
| S presses Auto sort. | EARLY, DRILL, SAFETY, REVIEW, BRIEF. **3**, no Order. |
| S types REVIEW back to 09:00–10:00. | EARLY, DRILL, SAFETY, REVIEW, BRIEF. **2** additions only. No line follows REVIEW to a new place. |

Also use the saved start with S making the 11:00 change and filing DRILL through Inputs. Go straight to S's Board within six seconds. Expect EARLY, DRILL, REVIEW, BRIEF, **2** S, ring DRILL. Let it fade.

**Picture:** both first arrivals against the visible 11:00, the two meetings immediately after Accept, then their filing order after Auto sort. An arrival below REVIEW fails.

### SIGN — approved 31 Dec 26 (D4883)

**Sign up** means **Auto sort?** on the Ground Programme's Board button. Amber words, question mark, arrows and edge only. No amber fill, second label or confirmation. **Sign gone** means plain **Auto sort** in its usual colour. On PC hover for “Times out of order. Sort this section.” and “Sort this section” respectively. Only compare starts which show. A timed line below any later start brings it up even across a blank. Include a cancelled line while its start shows. Other sections' buttons stay plain. No sign on Edit Schedule, View-only Sched, an issued copy or print. It adds no waiting change or History line, clears no signature and stops no issue.

**PC and phone, before SIGN-1 and SIGN-2 respectively.** The host compares your pictures with the approved drawings. Use draft Stores on each. Align both pictures at the Ground heading. Measure the left, top, width and height of the button, and the gaps to **+ Inputs** and **+ Item**, at the same width and scroll. Expect no shift or resize. Ground stays about 6 CSS pixels wider than another section's Auto sort in **both** states. Use CSS pixels, not doubled phone picture pixels. Neither neighbour clips, wraps unexpectedly or loses a press.

| Press | EXPECTED |
|---|---|
| Put the caret in BRIEF Start at 10:00. | STORES, REVIEW, BRIEF. Plain. |
| Type 08:00. Picture the completed start with the caret still inside Ground, before tapping outside. If focus advances to End, keep it there. | Same rows. Amber **Auto sort?** already. Keep the keyboard in the phone picture. |
| Still inside Ground, type 10:00 back. | Same rows. Plain already. No lost digit or jump. |
| On the Week change BRIEF to 08:00. Reopen the Board. | Same rows. No sign on Week. Amber **Auto sort?** on opening the Board. |
| Press once. | BRIEF, STORES, REVIEW. Plain immediately. One sort in History. Draft throughout. |

#### SIGN-1. A sign appears, clears and survives publication

**PC · S · draft Stores.**

| Press | EXPECTED |
|---|---|
| Type BRIEF's Start 08:00. | STORES, REVIEW, BRIEF. Draft. Sign up on Board. None on Week. |
| Drag BRIEF onto STORES. | BRIEF, STORES, REVIEW. Draft. Sign gone. |
| Drag BRIEF onto REVIEW. | STORES, REVIEW, BRIEF. Draft. Sign back. |
| CX → WX → Cancel line on BRIEF. | STORES, REVIEW, BRIEF. Draft. Sign stays up while the cancelled 08:00 still shows. |
| CX → Un-cancel. | STORES, REVIEW, BRIEF. Draft. Sign up. |
| Sign the four. Publish day. | STORES, REVIEW, BRIEF. ORIG, **0**. Sign still up on Board only. |
| Auto sort. | BRIEF, STORES, REVIEW. **1 Order S**. Sign gone. |

Done → Week. Check there is no Ground row grip, Auto sort or sign. Press the date to reach the Board. Check View-only Sched at issue before sorting.

**Picture:** both editable headings, cancelled and restored line, the signed day, the issued face without the sign and the sorted day.

#### SIGN-2. An early meeting still last on the phone

**Phone · R → S → R → S · issued EARLY 08:00, BRIEF 10:00, REVIEW 11:00.**

| Press | EXPECTED |
|---|---|
| R saves REVIEW at 07:00–08:00. | Working EARLY, BRIEF, REVIEW. **1** time R. Issued 11:00. |
| S opens Edit Schedule, then the Board. | EARLY, BRIEF, REVIEW. **1** R. No sign on the Week. Sign up on the Board. |
| Rotate sideways and back. | EARLY, BRIEF, REVIEW. **1** R. Sign, + Inputs, Auto sort and + Item whole and reachable. |
| Open + Inputs and close. Open + Item, type KIT, then remove it. | EARLY, BRIEF, REVIEW, **1** R after closing. KIT at foot, ring KIT, **2** time R and KIT S when named. Back to **1** R after removal. Sign stays. |
| Press Auto sort? once. | REVIEW, EARLY, BRIEF. **1** time R. Sign gone. |
| Undo. | EARLY, BRIEF, REVIEW. **1** R. Sign back. |
| Choose CUR CK, SKED CK, PLANNED BY, APPROVED BY. | After each, EARLY, BRIEF, REVIEW. **1** R. Each chosen name stands. Sign stays. |
| Publish AL1. | EARLY, BRIEF, REVIEW. **0**. Sign stays on the Board alone. |
| R opens AL1 as issued. | EARLY, BRIEF, REVIEW at 07:00. Solid amendment underline. No sign. |
| S presses Auto sort. | REVIEW, EARLY, BRIEF. **1 Order S**. Sign gone. |
| Undo. | EARLY, BRIEF, REVIEW. **0**. Sign back. |

**Picture:** upright and sideways headings, every neighbouring button in use, the same sort before and after issue, and the member's AL1.

#### SIGN-3. Equal times and missing starts

**PC · H · draft.** Create STORES, REVIEW, LUNCH, FOD in that order. STORES and FOD typed. Both meetings filed. All 09:00.

| Press | EXPECTED |
|---|---|
| Drag LUNCH onto STORES. | LUNCH, STORES, REVIEW, FOD. No sign. |
| + Item → KIT, times blank. | LUNCH, STORES, REVIEW, FOD, KIT. Ring KIT. No sign. |
| Drag KIT onto REVIEW. | LUNCH, STORES, KIT, REVIEW, FOD. Plain. No sign. |
| Type KIT Start 10:00, then End 11:00. | LUNCH, STORES, KIT, REVIEW, FOD after each. Sign from the Start change. |
| Clear KIT's Start. | LUNCH, STORES, KIT, REVIEW, FOD. Plain again while the caret remains in Ground. |
| Set KIT Start 09:00. | LUNCH, STORES, KIT, REVIEW, FOD. No sign. |
| Auto sort. | STORES, FOD, KIT, REVIEW, LUNCH. No sign. |
| Undo. | LUNCH, STORES, KIT, REVIEW, FOD. No sign. |
| Sort all → Sort all. | STORES, FOD, KIT, REVIEW, LUNCH. No sign. |

Draft throughout. No pending count. Neither equal starts nor moving equal-start rows creates a time inversion.

From the blank KIT between STORES and REVIEW, type REVIEW 08:00. Same order, sign up across KIT. Undo. Plain. On that blank copy file REST for a free person other than the two meeting holders, all day. LUNCH, STORES, KIT, REVIEW, FOD, REST. Ring REST. Plain. Auto sort gives STORES, FOD, REVIEW, LUNCH, KIT, REST. Plain. Undo restores LUNCH, STORES, KIT, REVIEW, FOD, REST. Clear times on an existing input by setting REVIEW all day. It stays between KIT and FOD. Auto sort gives STORES, FOD, LUNCH, KIT, REVIEW, REST. All three untimed items come last, typed first, then filing order.

**Picture:** one blank between timed rows, the same line at 10:00, cleared and restored, then both sorts.

### RING — Accept on Edit Schedule (D4884)

**PC then phone · H · press on Week unless the row says Board.** The host compares your pictures with the approved drawings. Check a thin cyan box round the whole accepted line, including its people. No new box on a neighbour or on Personal Inputs. Picture at once, just before six seconds and after seven. No scrolling to fetch the row. Check counts at once and again after fading.

#### RING-1. First acceptance and another acceptance

| Press | EXPECTED |
|---|---|
| Start issued Early. On Week reject REVIEW. | EARLY, BRIEF. **1** removal H. |
| On Week accept REVIEW. | EARLY, REVIEW, BRIEF. **0**. Ring REVIEW on Week. |
| Reject, then accept there again about three seconds into the first ring. | EARLY, BRIEF **1** removal H. Then EARLY, REVIEW, BRIEF **0**. Fresh full ring. Still there at the first expiry, gone about six seconds after the second Accept. |
| Undo the second Accept after fading. Redo. | EARLY, BRIEF **1** removal H. Then EARLY, REVIEW, BRIEF **0**. No fresh ring. |
| Reopen Early, reject. In the filing change Start to 08:30, Save, then Accept on Week. | Until Accept EARLY, BRIEF, **1** removal H. Then EARLY, REVIEW, BRIEF, **1** time H. Ring REVIEW around the row, dotted 08:30 under the changed words. The dots last after the ring. |
| Restore 09:00. | EARLY, REVIEW, BRIEF **0**. No new ring or dots. |

On a fresh draft type EARLY 08:00 and BRIEF 10:00. File an **Other** called TRIP 09:00 to Unavailable. Reject it there and press **→ Ground** under Personal Inputs on Week. Until that press EARLY, BRIEF, no programme ring. Then EARLY, TRIP, BRIEF, ring TRIP on Week **for its first programme acceptance**. Reject and choose **→ Unavail**. EARLY, BRIEF each time, no Week ring. Draft throughout.

From issued Top reject on Week, scroll so only the control and no part of Ground is in view. Accept. No jump. Bring Ground into view at once by hand. EARLY, REVIEW, BRIEF, ring REVIEW, **1 Order H**. In separate repeats open View-only Sched and Original during the ring. No ring there, issued REVIEW, EARLY, BRIEF. S signing in afterwards sees EARLY, REVIEW, BRIEF **1 Order H**, no ring.

#### RING-2. Common, and the arrivals that do not light up the Week

**Both widths.** Start from the issued Stores day with these Common Programme rows: SODB 07:45, SAFETY (a meeting filed for ALL AVAIL) 14:00–14:30, SQN PT 15:00, MASS DEBRIEF 17:00 (the demo's own row reads MASS DEBRIEF + BEER CALL). Keep the people behind ALL AVAIL the same. Then use fresh drafts as indicated.

| Press | EXPECTED |
|---|---|
| Reject SAFETY on Week. | Common SODB, SQN PT, MASS DEBRIEF. **1** removal H. Ground STORES, REVIEW, BRIEF. |
| Accept SAFETY on Week. | Common SODB, SAFETY, SQN PT, MASS DEBRIEF. **0**. Ring SAFETY on Common alone. Ground unchanged. |
| On draft Early with that same Common list, change SAFETY from ALL AVAIL to one free named person. Save and go straight to Week. | Ground EARLY, REVIEW, BRIEF, SAFETY. Common SODB, SQN PT, MASS DEBRIEF. **No Week ring**. Repeat to Board for ring SAFETY on Ground. |
| Restore ALL AVAIL by Save. | Ground EARLY, REVIEW, BRIEF. Common SODB, SAFETY, SQN PT, MASS DEBRIEF. No Week ring. On the Board ring SAFETY on Common. |
| Fresh draft Early, Board + Item → KIT. Done straight away. | EARLY, REVIEW, BRIEF, KIT. Ring KIT on Board, none on Week. |
| Fresh draft Early, file DRILL 08:30–08:45 for a free person from Inputs. Open Week at once. | EARLY, DRILL, REVIEW, BRIEF. No Week ring. Repeat to Board for ring DRILL. |
| Move DRILL to Thursday's draft KIT 08:00, BUS 12:00 by its dates. | Fri EARLY, REVIEW, BRIEF. Thu KIT, DRILL, BUS. No Week ring. Repeat to Board for ring DRILL there. |
| Fresh draft Early, reject REVIEW on Board. Accept on Board, press Done straight away. | EARLY, BRIEF, then EARLY, REVIEW, BRIEF. Ring REVIEW on Board only. No transferred box on Week. |

**Picture:** both acceptance routes on each width, the Common line, the restart across expiry, the waiting dots alone, the unchanged scroll and the same line on the issued face.

### BOX — "Left out" after a load, approved 1 Jan 27 (D4885)

Take each picture whole: the host holds it beside the approved drawing.

#### BOX-1. His drawing, and everything that ends it

**PC, then Phone · S → H · Early, with a second meeting DET PREP 10:00 for four people, issued.**

| Press | EXPECTED |
|---|---|
| S rejects REVIEW and deletes DET PREP. | EARLY, BRIEF. **2**. No box. |
| S loads Original. | It loads without a confirmation. EARLY, BRIEF. **2**. Box, on the Week above the sign-off and on the Board first in the checks: "Left out when the Original was loaded"; REVIEW, Ranger, Rejected; DET PREP, its four people A to Z, Deleted. Note: "Friday is back to the Original, but 2 inputs are left out. Viewers still see the Original." |
| Open Original. Close it. | It still shows both. No box on the look. The box is still on the live copy. |
| S types a line. Opens Thursday, the next week, Inputs, and comes back. | The box is unchanged. |
| S accepts REVIEW on the Week. Undo. | REVIEW's line goes, DET PREP's stays. Ring REVIEW. Undo: the line is back. |
| S presses ✕ on the Week. | The box is gone from the Week and the Board. No Undo step: Undo takes back the step before it. |
| Load Original again. | The box is back. |
| H signs in. S signs in again. | No box for either. |

One ending each, every one from a copy saved just BEFORE the load (opening a saved copy is itself a reload and a sign-in, which ends the box): load the Original, take the picture with the box up, then press the one ending: publish AL1; Unpublish; pick another plan (made before the load); reload the page. No box after any. While the box is up look as Saber at View-only Sched and at Export as PDF: neither shows it. (Signing in as a member ends the box by itself.) History has one line for the load, ending with both names and their reasons.

**Picture:** the Week and the Board with the box, both widths; the passing note while it shows; the PDF without it.
