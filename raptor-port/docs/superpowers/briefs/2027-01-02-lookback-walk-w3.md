# Walk order w3: is an input the same on every plan, and whose name is it: the third walker

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: every case under "Your cases" that stands BEFORE the heading "The Ground Programme: the rules of these cases, and the cases". About 90 minutes.
- **Part b** walks ONLY these, in this order: 4-20, 4-1, 4-2, 4-22, 4-23, BOX-2, 3-11 (its three parts). About 90 minutes.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the starting days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**You are the third walker:** one question, whose name it is and whether a plan ever puts an input on or takes it off. You do not sign off.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w3; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w3-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **18 cases, about 175 minutes** (an estimate). Begin with the DATES case under "The Ground Programme" below, then the rest in the order they stand, the older cases first. If time runs out, stop at a finished case and mark the rest NOT DONE.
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
7. The number of pictures, the branch, and as the very last line: `END: <done> of 18`.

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

**The rules, EXPECTED in every case.**
- *Names (D4780).* "To go out" names whoever made each waiting change, found by what it belongs to: its plan, the whole day, or the input or person it is about. Picking a plan and coming back to the SAME plan leaves every line, name, time and the count of that plan as
  they were. Two plans may differ from each other. What a plan already differed by as the day last went out names whoever brought that plan in last (reading 1). "+ Alt Plan" names nobody (reading 3). "Earlier" after ordinary presses where one maker is plain is a FAIL; after
  a rare order of presses, RECORD it with the presses.
- *Inputs (D4781, D4783).* A pick puts no input on and takes none off. On: on every plan, with the same time, remark, people and marks. Rejected, deleted, moved to another day or under Unavailable: on none. No pick opens an OIL question or list.
- *Back to what went out (D98).* No line, no name, no count, no "order changed".
- "All changes" stays one list in order of time, each line with its own maker.

**People:** S, Saber (admin). H, Hunter (admin). R, Ranger (member). **The days are made by the host's script** (`raptor-port/scripts/handpass/lbp-lib.mjs`, `ready`), each case in a fresh world, in the week of Mon 20 Jul 2026: a day with SODB, MASS BRIEF, two flying waves, two timed Ground items at one start time, three notes, two In-time
lines, and Plan A and Plan B, B copied before anything else; signed and published from A unless a case says otherwise. After EACH press write down every waiting line, its name, its time and the count. Pictures: before a pick, after it, after coming back, and once a case after a reload and a fresh sign-in.
Desktop; case 3-1 on the phone too. Undo belongs to the person signed in and ends at sign-out: press it before changing hands.

- **3-1. Inputs taken away and put back (one day, seven inputs; the phone too).** On it: four meetings, one Other, one course, one meeting at the same start time as a Ground item. S rejects the first, moves the second to Thursday, puts the Other under Unavailable (→ Unavail). R, on Inputs, deletes his own and
  moves his course under Unavailable. S files a new one. H picks B, then A. **EXPECTED** the rows of the rules above on both plans; S or R named, never H; no word of H's picks in R's bell. The pick's note may say which input was left out because it stands on Thursday (D175). Then H, with B live, puts back the
  rejected one (Accept) and the Other (→ Ground); S picks A, then B. **EXPECTED** those two have no line on either plan, their rows where they stood among rows of one start time. H moves the one on Thursday back to Friday: RECORD. It may wait as "not on the programme"
  until Accept is pressed: older, on the live app too, filed, never a FAIL.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** Lay the inputs in time order on both plans, typed lines above inputs at one start. Keep the one meeting tied with its typed line; give the others starts of their own. Accept and → Ground put each at its time, with the just-added ring; the move back from Thursday does the same by itself, with no second Accept, and a row fully back has no line and no count (D4882, D98). A rejection still waiting after a return by its date is a FAIL.

- **3-2. The same on a day never published.** Reject one, delete one, file one; pick B, A. **EXPECTED** the same rows on both; no count.
- **3-3. An input changed while a plan is parked (one day).** S picks B. On the meeting's own row S types a new time (the start time of another row), then a remark, and drags Nomad on; H re-times it again on Inputs. H picks A, S picks B. **EXPECTED** the same row on both plans and on Inputs; H for the
  time, S for the remark and for Nomad. Then S switches its red box, H picks A: S. A meeting for ALL AVAIL, changed by S to Ranger and Nomad, H picks A and B, H changes it back to ALL AVAIL: one row only each time, on Ground, then on Common, on both plans; nothing waits at the end. A meeting's
  type turned to LL by S: off both plans' programme; turned back: on both.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** On the Ground Programme only a drag, Auto sort or Sort all moves a line that stands there; a new time never does (D4882). A newly typed 07:00 item stays at the foot until Auto sort or Sort all: look at it in place before each sort. A sort puts a dragged line at its time too.

- **3-4. A plan's own changes, and AL1 from the other plan (one day).** B holds another take-off, and a typed Ground item with a meeting's very title and time, both from before the day went out. S types a time on A and rejects that meeting. H picks B, types a landing. **EXPECTED** H for the take-off and the landing; the typed
  item stays on B and only on B; S for the rejection. H signs and publishes AL1 from B. S picks A, H picks B and A. **EXPECTED** on A, H for S's time (A already differed as AL1 went out); the meeting waits nowhere. "Unpublish" AL1: S for the meeting, on both plans.
- **3-5. Two hands on one thing (one day).** (1) S takes Nomad out of a meeting, H rejects it, S picks B, H accepts it: S for Nomad. (2) S hands Ranger's part of a shared input to Nomad, H cuts Nomad's part out, S picks a plan, H undoes his own cut (his Undo, before signing out): the line is **S's** throughout: "Nomad replaces Ranger" before H's cut and again after H's Undo, "Ranger taken out" after the cut (Nomad was not in what went out, so H's cut leaves no line of its own). Make the change in the shared input's own window, Ranger having no hours of his own. (3) S changes a store on a
  jet, H another store, H puts his back: S. (4) S hides a warning (✕), H picks B, H flags it again (↺) then hides it: S, then H, each while it differs. (5) CX → WX on a meeting by S.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** Press H's Undo before signing H out. Use another saved ending for S's next pick.

- **3-6. An older version loaded, then a plan picked (one day).** S types a time on a typed line, deletes one meeting, rejects another, publishes AL1. H looks at **Original** and loads it. **EXPECTED (D4885)** the typed time is the Original's again and waits, H's; the two meetings stay off, nothing about them waits, and the box "Left out when the Original was loaded" names both, Deleted and Rejected. S picks B, then A. **EXPECTED** neither meeting is on either plan; the box went when H signed out, and S never sees it (in a copy saved before the load: H loads Original again and picks B himself, and the box goes at that pick); whoever made each waiting change is named, never "earlier". Then S accepts the rejected one: on both plans, at its time, S's. Sign, publish AL2: it goes out; nothing waits on A. No filing changed: look at both on Inputs.
- **3-7. The Saturday: OIL.** A meeting answered Yes, and a crew. H presses **No OIL earned**; S taps one person off, H another. S rejects the meeting, H picks B by each of the three ways in turn: the plans list, 👁 then "Switch to this plan", Manage plans → Select, once from the week and once from the Board, by keys once.
  **EXPECTED** no OIL question at any pick; "What this day earns" names the newest hand among the decisions, and "earlier" only where a decision and another cause share its line. No name is right only where no decision differs from what went out. RECORD: the meeting's own OIL switched off on A, then B
  picked: each plan keeps its own today (his to decide, not a FAIL).
- **3-8. Postings (people made for this walk).** The first is put on a seat of the published day **before it goes out**, and nobody else is. S posts him out from a later date, H moves the date to today, so it runs: see whether **To go out** says "Posted out" in H's name; a second with outcome **Delete**, alone on a filed meeting, set by S for today. **EXPECTED** whoever set the date it ran on: H, then S, the meeting's line too. A third, alone on a meeting of three days ending on the published day, set to **Delete** by S from its second day; H then opens the app on that day (`again`, with its date): **EXPECTED** once it has run, the published day's "no longer on this day" names S. A published day before the date that NAMES him reading "1 pending" is
  ruled (D321 (7), D4592), never a FAIL.
- **3-9. Lines alike (one day).** Two notes of the same words, one rewritten by H, the other by S. Two In-time lines alike, one changed by each. Two ALL AVAIL on one row, S takes the first off, H puts one back. **Auto sort** by H after S moved one of two rows alike. **EXPECTED** the maker, or "earlier" for lines alike; never the other person.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** For the sort that moves nothing make the two rows alike afresh, in the order made. Apart from that, two unlike typed rows of one start, dragged into the other order, then Auto sort: they go back to the order made, and the Order line goes with them (D4882).

- **3-10. A clash on the day that went out, and a meeting of two days (two days).** (1) A duty all day (OD) for Nomad, and a meeting at 09:00 for Nomad and Ranger beside the two Ground items: a clash stands when S publishes; the meeting was filed after B was copied. H picks B, A, B, S re-times the meeting to the
  Ground items' own start and back, H picks A. **EXPECTED** nothing waits at the end, no "Conflict … changed", no "order changed", the row drawn where it stood, and the published face shows the same clash throughout (D98, D4781). On B then H drags the two Ground items to the other order: that is a line, H's; it shows whenever B is live, never on A. Look through
  B, A, B. (2) A meeting for Pixel, Thursday and Friday, its row on Friday; Friday published, Thursday a draft. H rejects it on Friday and puts it on Thursday (→ Ground there). **EXPECTED** Friday's line for the meeting is H's, and the same after S picks Friday's other plan. **RECORD, never a FAIL:** a second line "Conflict: REVIEW … & Review …", its own 1 in the count, may stand beside it (older, on the live app too, filed: [MIDNIGHT-CLASHES], 1). The same begun with the row on
  Thursday and moved to Friday. Then a real clash for Pixel on the day without the row: it is still told, once.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** Place the two-day meeting by **Accept** on the day it is to stand. A Meeting has no move to Unavailable. Look at both days and at the note naming the day that holds its row. On the Ground Programme only a drag, Auto sort or Sort all moves a line that stands there; a new time never does (D4882). A newly typed 07:00 item stays at the foot until Auto sort or Sort all: look at it in place before each sort. A sort puts a dragged line at its time too.

- **Hunt, ten minutes,** beginning on the day of 3-1 with H going A, B, A, B, and then any presses by three hands. One question: does "To go out" ever name somebody who did not do it, or a plan bring back what was taken away? Write down the presses as you go, so the host can press them again.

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

### 4-20. DATES — the first date did not change

**PC · Three days · Window Here and Away, H and R each.** Leave the first press on Wed 22. End on Thu 23.

| Press | EXPECTED |
|---|---|
| Cut Wed–Fri to Wed–Thu. | Wed **MAP, REVIEW, CAR**, **1** REVIEW now here M. Ring REVIEW on Wed. Thu KIT, BUS, **1** till Thursday M. Fri EARLY, BRIEF, **1** removal M. The filing prints till Thursday. No Order. |
| Undo. | Wed MAP, CAR. Thu KIT, BUS. Fri **EARLY, BRIEF, REVIEW**. Wed–Fri again. **0** on each. No ring. |
| Redo. | Wed MAP, REVIEW, CAR. Thu KIT, BUS. Fri EARLY, BRIEF. **1** each M as on the cut. No ring. |
| Extend back to Wed–Fri by Save. | Wed MAP, REVIEW, CAR, **1** placement M. Thu KIT, BUS, **0**. Fri EARLY, BRIEF, **1** on Wednesday M. No ring. The Wednesday row stays. |
| Undo and Redo the extension. | First the cut, then the extension with those exact lists and counts. Neither puts a line on Friday. |

**Bar across Friday's edge.** Here R and Away H, clean Three days each time. Leave Tuesday 21 draft with typed VAN 08:00 and BOX 11:00. Carry Wed to Tue. Tue–Thu, Tuesday VAN, REVIEW, BOX, ring REVIEW there, draft. Wed MAP, CAR and Thu KIT, BUS, **1** till Thursday M on each. Fri EARLY, BRIEF **1** removal M. Carry Tue back to Wed. Tuesday VAN, BOX, draft. Wed MAP, REVIEW, CAR, **1** placement M, ring REVIEW there. Thu KIT, BUS **0**. Fri EARLY, BRIEF **1** on Wednesday M. Undo each drop and Redo as "Undo and Redo at every step", above, says.

**Picture:** both windows with Wednesday still first, the old Friday last, the new Wednesday middle and the exact old list on Undo. Keep the three names, the till change and the first look at B.

### 4-1. A line comes back after another crossed its place

**PC · H → S → H · Bus, issued.** For both runs give STORES 09:00–09:30 before issue. D4882, D4780, D4781, D98, D175.

| Press | EXPECTED |
|---|---|
| H rejects REVIEW. | STORES, BRIEF, BUS. **1** removal H. |
| S drags BUS onto STORES. | BUS, STORES, BRIEF. **2** removal H and Order S. |
| H accepts REVIEW. | **BUS, STORES, REVIEW, BRIEF. 1 Order S, H. Ring REVIEW.** H’s acceptance time. |
| H drags BUS onto BRIEF. | STORES, REVIEW, BRIEF, BUS. **0**. |

Reopen the issued start. H opens REVIEW to change its date. Thursday has KIT 08:00 and VAN 12:00, issued.

| Press | EXPECTED |
|---|---|
| H saves Thursday. | Friday STORES, BRIEF, BUS. **1** H. Thursday KIT, REVIEW, VAN. **1** H. Ring REVIEW on Thursday. |
| S drags Friday's BUS onto STORES. | Friday BUS, STORES, BRIEF. **2** H and Order S. Thursday KIT, REVIEW, VAN. **1** H. |
| H changes REVIEW back to Friday and saves. | Thursday KIT, VAN. **0**. Friday BUS, STORES, REVIEW, BRIEF. **1 Order S, H** at H’s return. Ring REVIEW on Friday. |
| H drags BUS onto BRIEF. | Friday STORES, REVIEW, BRIEF, BUS. **0**. Thursday KIT, VAN. **0**. |

From the top the four gaps cost 1, 2, 1, 2. Top puts REVIEW ahead of STORES at the same start. The lower winning gap puts it behind BUS. S turned BUS against STORES and BRIEF. H put REVIEW behind BUS.

**Picture:** both returns between STORES and BRIEF, both names on one Order line and both restored days.

### 4-2. The cross and Reject must agree

**PC · H → S → H · Early, issued.** D945, D947, D4882, D4780, D98.

| Press | EXPECTED |
|---|---|
| H presses ✕ on REVIEW's Ground row. | EARLY, BRIEF. **1** removal H. The note says it is back under Personal Inputs. |
| H opens Personal Inputs. | EARLY, BRIEF. **1** H. REVIEW is still filed and offers acceptance. |
| S drags BRIEF onto EARLY. | BRIEF, EARLY. **2** removal H and Order S. |
| H accepts REVIEW. | **BRIEF, EARLY, REVIEW. 1 Order S, H. Ring REVIEW.** |
| After the ring fades H rejects REVIEW. | BRIEF, EARLY. **2** removal H and Order S. |
| H accepts REVIEW again. | BRIEF, EARLY, REVIEW. **1 Order S, H**. Ring REVIEW. |
| H presses Auto sort. | EARLY, REVIEW, BRIEF. **0**. |

Above BRIEF puts REVIEW ahead of EARLY. Below EARLY puts it behind BRIEF. One wrong each, so take the lower gap. S turned BRIEF against EARLY. H put REVIEW behind BRIEF.

**Picture:** ✕'s note, the filing still present, both returns, both names at each fresh acceptance time and the clean sort.

### 4-22. Saber puts it back on B. Hunter only picks A.

**PC · S → H · Top, A and B alike, issued on A.** D4780, D4781, D4785, D4882. Keep the times of the acceptance and the pick distinct in History. Do the two Looks on a separate repeat, leaving the first run as Reject → Accept → change hands → pick A with nothing in between.

| Press | EXPECTED |
|---|---|
| S picks B. | REVIEW, EARLY, BRIEF. **0**. |
| S rejects REVIEW on B. | EARLY, BRIEF. **1** removal S. Look at A. EARLY, BRIEF there too. |
| S accepts REVIEW on B. | **EARLY, REVIEW, BRIEF. 1 Order S** at Accept. Ring REVIEW. No removal. |
| S looks at A and closes the look. | EARLY, REVIEW, BRIEF. B stays live, **1 Order S**. |
| H signs in and only picks A. | **EARLY, REVIEW, BRIEF. 1 Order S**, same acceptance time. H on the pick in All changes only. No ring. |
| H presses Undo, then Redo. | B then A. Same order, **1 Order S** at the same time after each. |
| H drags REVIEW onto EARLY. | REVIEW, EARLY, BRIEF. **0**. |
| H picks B. | EARLY, REVIEW, BRIEF. **1 Order S**. |

From S's rejection, Undo, Redo. Expect REVIEW, EARLY, BRIEF **0**, then EARLY, BRIEF **1** removal S. On a separate run accept, Undo, Undo again. Expect EARLY, BRIEF **1** removal S then REVIEW, EARLY, BRIEF **0**. Redo twice. Removal S then Order S in the middle order. No fresh ring on either reversal.

**Control for an older difference.** Make A Early, copy B, drag REVIEW first on B, issue B. H picks A. EARLY, REVIEW, BRIEF, **1 Order H**, because that difference stood at issue. Pick B, REVIEW, EARLY, BRIEF, **0**. Repeat with A made of EARLY, BRIEF **before** there was a filing, B copied from A and REVIEW filed and dragged first on B before issue. Same results at H's two picks. No return since issue.

**Picture:** S's acceptance and time, H's bare pick in History, the single name before and after, then the control naming H.

### 4-23. A load while REVIEW is away

**PC · S · "One day", of the starting days above.** D175, D98, D4882. Use the Window. Watch the note while it lasts.

| Press | EXPECTED |
|---|---|
| S moves REVIEW to Thursday. | Thu KIT, REVIEW, BUS, **1** S. Ring REVIEW. Fri EARLY, BRIEF **1** removal S. |
| On Friday load Original. | Friday EARLY, BRIEF, **1** no longer on this day S. **Box REVIEW, Ranger, Now on Thursday**. Thursday KIT, REVIEW, BUS, **1** S. No ring. |
| Straight after the load, with no look at B first (a look on an issued day is two picks, and a pick ends the box): pick B, then Undo. | At the pick EARLY, BRIEF, **1** S, no box; its own note names REVIEW on Thursday's programme. At the Undo the box is back. Thursday unchanged throughout. |
| S moves REVIEW back to Friday. | Thu KIT, BUS **0**. Fri **EARLY, REVIEW, BRIEF**, **1 Order S**. Ring REVIEW. No box. |
| Undo the move. Redo. | Thu middle and Fri without, **1** each S, the box back. Then Thu **0**, Fri middle **1 Order S**, no box. No fresh ring. |
| Pick C (a copy made now), B, A. | EARLY, REVIEW, BRIEF, **1 Order S** on each. Thu KIT, BUS **0**. |
| Load Original. | EARLY, BRIEF, REVIEW. **0**. No ring, no box. Thursday unchanged. |

Wednesday MAP, CAR **0** throughout.

**Picture:** the box beside both days directly after the load, the returned row, and the last load at 0.

### BOX — "Left out" after a load, approved 1 Jan 27 (D4885)

Take each picture whole: the host holds it beside the approved drawing.

#### BOX-2. The long list, the other reasons and a wrong Reject

**Phone, then PC · S · Friday issued with eight inputs, one with a very long title and four people, one for ALL AVAIL, one an Other.**

| Press | EXPECTED |
|---|---|
| Reject four, delete one, move one to Thursday and one to next Friday, put the Other under Unavailable. Load Original. | Eight lines, the Common Programme's first, then in the Original's order. Reasons Rejected, Deleted, Now on Thursday, Now on Fri 31 Jul, Under Unavailable. About five show; the rest scroll, with "↓ N more" at the foot. The long title wraps; no person's name breaks. The page never scrolls sideways. |
| Scroll the box to its end. | "↓ N more" counts down and goes. The page behind stays. |
| Accept the wrongly rejected one. | Its line goes, it stands at its time with the ring, the count drops by one unless the order then waits. |
| Sign and publish AL1. | The box is gone. AL1 goes out without those still off. No filing changed: check each on Inputs. |

No OIL list opens after any load, also where an input left out is on a weekend and earns OIL. Any other day an input covers keeps its rows, count and signatures.

**Picture:** the long box at rest and at its end on the phone, the same on the PC.

### 3-11. The missing middle line, by two plans and by three

**PC · S, H, R · Friday, draft at first.** D4882, D4785, D4781, D4780, D739, D740, D4165, D4167, D98, D103.

Use a clear Ground Programme. REVIEW and LUNCH are meetings for different people, filed in that order. All starts 09:00. All ends 09:30. H types MIDDLE with **+ Item**. Save the starting day at each fork.

#### (1) Two plans. Type after filing.

| Press | EXPECTED |
|---|---|
| R files REVIEW. | A REVIEW. Draft. |
| H presses + Alt Plan. | B REVIEW. Draft. |
| H presses + Item and types MIDDLE and its hours. | B REVIEW, MIDDLE after each box. Draft. Ring MIDDLE at addition. |
| H files LUNCH through + Inputs. | B REVIEW, MIDDLE, LUNCH. Draft. Ring LUNCH. |
| H looks at A. | A REVIEW, LUNCH. B remains live, REVIEW, MIDDLE, LUNCH. Draft. |
| H presses Auto sort on B. | B MIDDLE, REVIEW, LUNCH. Draft. |
| H drags MIDDLE onto REVIEW. | B REVIEW, MIDDLE, LUNCH. Draft. |
| H signs and publishes B. | B REVIEW, MIDDLE, LUNCH. **0**. Issued signatures present. |
| S picks A. | REVIEW, LUNCH. **1** MIDDLE missing, S. No Order. |
| S picks B. | REVIEW, MIDDLE, LUNCH. **0**. |
| H picks A. | REVIEW, LUNCH. **1** MIDDLE missing, H. No Order. |
| H picks B. | REVIEW, MIDDLE, LUNCH. **0**. |

Check the issued signatures throughout. For working names, H puts ROOM 2 on MIDDLE on B, **1** remark H. Sign again, still **1**. Pick A, REVIEW, LUNCH, **1** MIDDLE missing H. Pick B, REVIEW, MIDDLE, LUNCH, **1** remark H and all four working names back. Clear ROOM 2, **0**.

**Picture:** MIDDLE where it was typed, its sorted place, its dragged place, the single missing-item line on A and the clean return to B.

#### (2) Three plans. The route through A must change nothing.

Reopen draft B at REVIEW, MIDDLE, LUNCH before the sort. A has REVIEW, LUNCH. H presses **+ Alt Plan** on B. C reads REVIEW, MIDDLE, LUNCH. Pick B.

| Press | EXPECTED |
|---|---|
| S rejects REVIEW on B. | MIDDLE, LUNCH. Draft. |
| S looks at C. | MIDDLE, LUNCH. B still live. Draft. |
| S accepts REVIEW. | MIDDLE, REVIEW, LUNCH. Draft. Ring REVIEW. |
| S looks at C. Undo the acceptance on B. Redo. | C MIDDLE, REVIEW, LUNCH. Undo leaves MIDDLE, LUNCH on both. Redo gives both MIDDLE, REVIEW, LUNCH. Draft. No fresh ring. |
| S signs and publishes B. | MIDDLE, REVIEW, LUNCH. **0**. |
| S picks C directly, then B. | After each MIDDLE, REVIEW, LUNCH. **0**. |
| H picks A. | REVIEW, LUNCH. **1** MIDDLE missing, H. |
| H picks C. | MIDDLE, REVIEW, LUNCH. **0**. |
| H picks B. | MIDDLE, REVIEW, LUNCH. **0**. |
| H presses Undo. | C MIDDLE, REVIEW, LUNCH. **0**. |
| H presses Undo again. | A REVIEW, LUNCH. **1** MIDDLE missing, H. |
| H presses Redo twice. | C then B. Each MIDDLE, REVIEW, LUNCH. **0**. |

Repeat from the saved draft B **after Auto sort**, with C copied from that B. Reject and accept on B. Expect MIDDLE, LUNCH while off, MIDDLE, REVIEW, LUNCH on return. Issue B. H picks A, C, B. Expect REVIEW, LUNCH, **1** MIDDLE missing H. Then MIDDLE, REVIEW, LUNCH, **0** on C and on B.

#### (3) A different time while a plan is parked

Use the issued sorted B and C. A lacks MIDDLE.

| Press | EXPECTED |
|---|---|
| R saves REVIEW 07:00–08:00. | B MIDDLE, REVIEW, LUNCH. **1** time R. |
| H picks A. | REVIEW, LUNCH. **2** time R, MIDDLE missing H. |
| H picks C. | MIDDLE, REVIEW, LUNCH. **1** time R. |
| H types REVIEW back to 09:00–09:30 on the Board. | MIDDLE, REVIEW, LUNCH. **0**. Inputs agrees. |
| H picks A. | REVIEW, LUNCH. **1** MIDDLE missing H. |
| H picks B. | MIDDLE, REVIEW, LUNCH. **0**. |
| H presses Undo twice. | First A REVIEW, LUNCH, **1** MIDDLE missing H. Then C MIDDLE, REVIEW, LUNCH, **0**. |
| H drags REVIEW onto MIDDLE on C. | C REVIEW, MIDDLE, LUNCH. **1 Order H**. |
| S picks B. | MIDDLE, REVIEW, LUNCH. **0**. |
| S picks A. | REVIEW, LUNCH. **1** MIDDLE missing S. |
| S picks C. | REVIEW, MIDDLE, LUNCH. **1 Order H**, with H's original time. |
| S picks B. | MIDDLE, REVIEW, LUNCH. **0**. |

Reload and sign back in. B remains MIDDLE, REVIEW, LUNCH. Original still shows B's issued order, time and signatures. No ring from any pick or time edit.

**Picture:** direct B → C beside B → A → C, each plan's heading and rows, MIDDLE's sole removal, the two Undo results and H's surviving Order on C alone.
