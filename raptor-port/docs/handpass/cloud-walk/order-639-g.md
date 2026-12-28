# Walk order g: a squadron's first admin of its own, the plain-user round, the form, who sees what

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** One app holds several squadrons (142, 149, and here a new one, 150). A squadron has **admins of its own** (people at home there), and an admin of another squadron can hold **Plan** of it: full access to it, but he cannot make its admins. A **master admin** works in every squadron and can. The rule being walked (D4720): the app protects a squadron's last admin only once it has a first admin **of its own**; one who only holds Plan of it never counts. Until it has one, nothing is refused for leaving it without an admin; a master admin looks after it, and the app keeps reminding master admins to make one. What is new on screen:
- **THE ROW:** Admin → Squadrons, 150's row, master admins only: a second grey line, "No admin of its own.", or, where nobody holding Plan of it can sign in either, "No admin of its own. Only a master admin can plan it."; and beside it the button **Make an admin on 150 →**, which goes to 150's Admin → Users, whole and at its top.
- **THE TOP LINE:** the top of 150's Admin → Users. A master admin reads "150 has no admin of its own. Add a person with a sign-in, or open a member, then set Role to Admin."; one who holds Plan of it, "You plan 150, but it has no admin of its own. Ask a master admin to make one."; nobody else reads anything.
- **THE NOTE:** after a press that leaves nobody but a master admin able to plan 150, where somebody could before: one passing note in amber, that press's own words first, then the two sentences (MAKE or ASK, below).
- **THE SHEET'S LINE:** the same said beforehand, with its date, on the amber line above **Post out** when a person is posted out.
- **THE FORM:** "+ New squadron" says "Give Plan to" and what that gives.

**You walk one part of the first walker's half.** Others walk the rest.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment; a sentence that sends its reader to something not on his screen.

## The order

1. A live walk for the job ADMIN-FOR-150, part g; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 42c44b53891161c3e850766a9353e798f85740a6`, check it out, print `git rev-parse HEAD`: it must be `42c44b53891161c3e850766a9353e798f85740a6`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Mon 28 Dec 2026, 10:00**: `await context.clock.install({ time: new Date('2026-12-28T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **CLOCK ON** = `await context.clock.fastForward(<milliseconds>)`, never backwards; it goes on running after. **First thing in every world: write down the date the app itself shows,** and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe. In the phone engine a drag over the Leave War's grid may be made with the mouse.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. New in it for this job: "Make a new squadron's first admin". **Not before D1 is done:** D1 is the plain-user round, which finds its own way.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-639-first-admin-g` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
   **The repository is public.** Before each push look through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. End as "The report" says.

## Who is who (all demo)

| Person | Sign-in | Who that is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: works in every squadron |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member, made an admin of 142 in most worlds here |
| Kestrel | `ad9` | 149's only admin |
| Osprey | `us9` | 149's member |

Their passwords are in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there by script. **Never print one, never let one show in a picture.** A person you add yourself signs in with his sign-in name and any password but an empty one. Never use a real name or mail address. **A scheduler is always an admin:** set up no scheduler who is not one.
**Never delete Saber or Hunter:** they must sign in again. Ranger, Kestrel and Osprey are deleted only where a scenario says so, in a fresh world.
Hidden ids for a script: Ranger `bane`, Saber `stiff`, Hunter `prowler`, Kestrel `kes9`, Osprey `osp9`.

## How to walk

- **4 scenarios, about 40 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864. P = phone, the WebKit engine, touch, 402 × 874, scale 3. "Phone, finger" = Chrome at 402 wide with touch, for a swipe.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. **Each scenario, each size, and each lettered part that says so, begins in a fresh world.** Right after building a world, prove one thing you made is there.
- **Press, never plant.** No writing to storage, no calling the app's code to change anything, no forced state. Reading from the page is fine. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got: a state no press can make is itself worth saying.
- **Press as a person does:** a real mouse press or a tap on the control itself. First prove it is on screen and nothing lies over it. If it is not in sight, look for it as a person would and say where it was. No script that quietly scrolls to it, no forced click. Tap at the control's own box, never a row's middle. (While building a world's setup, a script may scroll.)
- **On a phone,** what a press opens is proved in sight, by its box inside the screen and a finger's point on it, before anything in it is pressed.
- **Type with real keys;** press outside to finish.
- **A second press** comes about 0.6 s after the first, unless a row says fast or at once: then within 0.2 s. A scripted finger rests about 0.09 s before it lifts.
- **People take turns in ONE tab,** signing out and in; never two live tabs. A sign-in or a reload empties the Undo list: that is as meant.
- **A note on screen lasts a few seconds.** Read its words from the page at once (`#toastEl`), exactly, with every full stop, note its colour, and take the picture while it stands. Two notes that follow each other are both written down.
- **After an Undo or a Redo** look at both: the words, and the thing itself on its own page. The page's arrows are `#undoBtn` and `#redoBtn`; on the board `#sbUndo` and `#sbRedo`. A grey arrow's words are its `title`; on a phone tap it and read the note.
- **"Saved" is claimed only after a reload.** Wait until "Saving…" has gone, reload, sign in, look again. The reload comes last in a scenario.
- **Log every page error and console error** (`pageerror`, `console` of type error) with what was pressed just before. One is a lead.
- **Three failed tries at one gesture:** NOT DONE, with what was sent, and go on. A set-up step that could not act is NOT DONE, never a FAIL.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. Write one small helper of your own; spend no more than ten minutes on it. End every script by closing its browsers.
- **Waits:** one wait in a step, 4 minutes at most, then a quick look. A run likely to pass 4 minutes goes in the background. Scripts for different worlds may run side by side, three at most.

## Pictures

- After every press that matters: one within about 100 ms of it, the pointer left where it is, and one settled. Put the two side by side: name anything only the first shows. The scenario's **DECIDES** line names the ones that settle it: call them `<scenario>-<step>-DECIDES.png`.
- Open the deciding pictures and look at them yourself. What you write comes from the picture, not from the script's log.
- The whole window, never a crop. The squadron number in sight wherever the claim is about which squadron.
- **A step with no picture did not happen.**

## PASS, FAIL, RECORDED, NOT DONE

- **EXPECTED** is judged PASS or FAIL as a person would see it. The numbers in brackets (D2, D4491) name the ruling behind it. Words in "quotation marks" must stand exactly so; "…" stands for words left out. Where they differ, write down what stood there and mark FAIL for the words, then judge the rest on its own.
- **RECORD** and **RECORDED** are never passed or failed: write the exact words and what happened, with the picture. If a recorded thing gives or takes away somebody's access, shows someone another squadron's matter or blocks a person, say so as a lead.
- **Before a FAIL is written,** ask why: what does the world really hold; what did the script really press; what did the box really read? Then do it a second time in a fresh world. Say "twice" or "once of two".
- Never guess. "I did not see it" is an answer.
- **Read every sentence the app says twice:** are the words right, and would the person reading them know what to do, on the screen in front of them?
- **A fault met in passing** is a lead: who, page, every press, what was seen, the picture.
- **Leave the script when something looks wrong, or when you think of a path nobody wrote down.** Follow what looks wrong until you can say what happens and when. For a path of your own, finish the scenario you are in first, then try it in a fresh world. Keep both to about a quarter of your time. Report each under "My own paths": why, every press, what you saw, its picture, tried twice.

## Not findings

- **Post out** moving up or down as the amber line above it comes and goes (D2809: ruled, its own job).
- "Undo post out", the Leave War's other presses, "+ New squadron" and the app's own run of a posting on its date saying nothing of who can plan 150: ruled so; the reminder stands. No bell line is added.
- An own admin whose sign-in is suspended ending the reminder, though only a master admin can then plan 150: ruled so; picture it where a scenario asks.
- Two admins of one squadron posted out from the very same date named wrongly, or not at all, on the posting sheet: accepted.
- A 150 person with no sign-in, opened from another squadron's Users, reading "No sign-in. Ask 150's admin to give him one first.": known, to be put to the owner.
- Plan given to a man whose posting is already saved, with nothing said of its date at that press: known, to be put to the owner.
- The only master admin posted out or deleted by a posting: another job.
- A problem that lives only in data already stored, where new data is right: the whole store is demo data, to be cleared.
- What nobody can do in the app today: two people signed in at once, on two devices or two live tabs; a person moved from one squadron to another.
- Adding a person, Archive, Restore, Delete and a posting being no Undo steps. An empty Undo list after a reload or a sign-in.
- Words for screen readers. In the phone engine here, plain serif letters in a note.

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a scenario: number, D and P apart, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A scenario with one failed line is FAIL: name the line.
3. Every RECORD, with the exact words and its picture.
4. Leads, and "My own paths".
5. Where you had to look for a control, and where it was.
6. What you did not look at, and why.
7. The number of pictures, the branch, and as the very last line: `END: <done> of 4`.

**Your final message: the same report, once.** Before it, one line for each fault:
`FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or
`FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`, or, where nobody can do it today,
`FIND <n> | NOT TODAY | <what would be needed>`. With none: `FINDS: none`.

## Controls, by name (used by the host's own passing script on this very build, but for those marked *; check each on screen)

- **Pages:** `#topnav [data-page="editsched"]` and so on (`viewsched`, `inputs`, `leavewar`, `admin`, `quals`*); on a phone `#burger`, then `#drawer [data-page="…"]`. Squadron picker `#sqnMenuBtn`, rows `#sqnMenu .sqm-row`. Sign out `#logout`. Sign in: `#luser`, `#lpass`, `#loginForm button[type=submit]`; the name badge switches to the member view and back.
- **Admin's own pages:** `.adm-cat` with the page's name (Users, Squadrons); on a phone `.adm-back` first.
- **Squadrons:** a row `#sqList .acc-row`, its own button `.acc-tap`, THE ROW's lines `.acc-sub`, its button `.acc-jump`; the row's form `#sqPlace`, `#sqMoveSave`, `#sqMoveCancel`. "+ New squadron" `#sqNew`; `#sqNewNum`, `#sqNewPlace`*, `#sqNewAdmin` (its choices read "Ranger · 142"), the sentence `#sqNewNote`, `#sqNewSave`, `#sqNewCancel`.
- **Users:** THE TOP LINE `#accNoAdmin`; the search `#accFind`; a row `.acc-row .acc-tap`; opened: Role `#accEdRole` (Member, Admin, Master admin), sign-in `#accEdName`, `#accEdSave`, `#accEdCancel`, **Suspend / Enable** `#accEdOnOff`, `#accEdArchive`, `#accEdDel` (it asks once more on the same button); access to another squadron `[aria-label="Access to 150"] [data-line="plan"]`, `"view"`*, `"none"`*. "+ Add a person" `#accAddOpen`; `#accAddCs`, `#accAddIni`, `#accAddSeat`, `#accAddCat`, `#accAddName`, `#accAddRole`, `#accAdd`, `#accAddCancel` (the form stays open after an add). Give sign-in* `#accGive`, `#accGiveName`, `#accGiveRole`. The Archived group* `#accArchToggle`, `#accArRestore`, `#accArDel`. A waiting request* `#admWaiting`, `#apvGo`, `#apvPid`, `#apvRole`.
- **The Leave War:** a cell `cell-<id>-<date>`; the months `month-JAN` and so on; the day's window `bid-picker`, its ⋯ `bid-more`, **Post out** `bid-postout`; then `po-overseas`, `po-delete`, `po-sans`, the date `po-date` (its calendar `dcal`, `dcal-next`, `dcal-day-2027-01-04`), THE SHEET'S LINE `po-blocked`, **Post out** `po-confirm`. Several days dragged: `sel-po-blocked`, `sel-po-confirm`*. A saved posting (tap a day he is gone on): `postout-sheet`, `postout-date`, `postout-overseas`*, `postout-delete`, `postout-sans`*, THE SHEET'S LINE `postout-blocked`, Delete's question `postout-delete-ask` with `postout-delete-go` and `postout-delete-cancel`, `postout-undo`, ✕ `postout-cancel`. All are `data-testid`. A new period of 2027 is there already in the demo; if a date has no column, say so.

## The world and the short forms

**The demo as it stands.** 142 has 60 people, two of them admins (Saber, the master admin, and Hunter); 149 has ten, Kestrel its only admin. There is no 150.

- **MAKE** = "Only a master admin can plan 150 now. Make an admin of 150 on its Admin → Users." **ASK** = "Only a master admin can plan 150 now. Ask one to make an admin of 150."
- **MAKE 150** = Saber makes Ranger an admin of 142 (Users, Ranger's row, Role, **Save**), then Admin → Squadrons, **+ New squadron**, 150, the place already there, Give Plan to Ranger, **Save**.
- **PEOPLE OF 150** = with 150 picked, Users, **+ Add a person**, twice: Magpie with the sign-in `magpie`, Finch with `finch`, both members.
- **WAITING KESTREL** = 150 made with Plan given to Kestrel; then 149 picked and Kestrel posted out, Overseas Sqn, from today: he waits, as 149's last admin, and the app says "Kestrel is 149's last admin. The posting waits until 149 has another admin."
- **POST OUT <who>** = the Leave War with his squadron in view, a day of his, ⋯, **Post out**.
- **PICK <squadron>** = the number at the top left, then the squadron.
- **MEASURE** = the edges of a thing by the page's own numbers, to a tenth of a pixel, read just before a press and again about 0.1 s and 0.6 s after it.

## Your scenarios

**D1. The plain-user round, first, without the guide** · Saber, then Ranger, then Magpie · P whole, then D whole
- **Presses:** as a person setting up a new squadron who has never done it, finding your own way. **Saber:** makes Ranger an admin; Admin → Squadrons; "+ New squadron", its Cancel; again, Escape; again, 150, a place, somebody in "Give Plan to", Save. Opens and shuts 150's row. Follows what the page tells him to do. Adds Magpie with a sign-in, a member, and Finch with none; a half-typed third, cancelled. Opens and shuts "What each role allows" and the Filter. Opens Magpie, makes him an admin. **Ranger:** picks 150; before that and after it looks at its Users; adds a person; opens a row and reads what is greyed; Quals; Edit Schedule: one wave with a crew, a duty; the board open and shut; signs and publishes a day; the Leave War: a leave placed, Post out opened and shut; Undo. **Magpie** signs in and does one thing on each page.
- **Then look** at the Schedules menu of Saber, Ranger and Hunter, each one's bell and its Show, "All changes" on 142 and on 150, Quals, the Leave War's rows, 150's View-only Sched, Users on 142 and on 150, Squadrons' counts.
- **EXPECTED:** at every step the page tells the person reading it what is true and what is theirs to do. No line anywhere calls Ranger 150's admin, or says that 150 has one before Magpie (D4720).
- **RECORD:** the greyed line "Only 150's own admins or a master admin can make an admin of 150." is as ruled (D2806), never a FAIL. Every place you had to look for something, and every sentence you had to read twice.
- **DECIDES:** 150's row and Users at each step.

**D2. The form** · Saber · D and P
- **Presses:** "+ New squadron": read it before anybody is picked; pick Ranger (an admin), type 150: read; pick Kestrel: read; "+ New place…" with a name: read. Empty the pick, **Save**: read. Pick again, **Save**. A second one numbered "15CDE". Look at whom the list offers. After the refusal for an empty pick, pick Ranger: is the refusal still there? MEASURE each pair of side-by-side boxes. Last, in a fresh world: the form open with Ranger picked, press the page's **Undo** of his being made an admin; then **Save**.
- **EXPECTED:** the label "Give Plan to"; "The admin you pick gets Plan of 150, full access to it, but cannot make its admins. Once saved, make one on 150's Admin → Users."; with Ranger "Ranger gets Plan of 150, …"; with a new place "Saved together: 150 and its new place, …" in front (D4720). With the number still empty the sentence shows 150. With no pick: "Pick an admin to give Plan to.", the form kept. Never "First admin". The list offers Hunter, Ranger and Kestrel, never Saber. Side-by-side boxes: one height, one line. No squadron is ever saved for a man who is no longer an admin.
- **RECORD:** the words at that last Save.
- **DISPROVED BY:** the old words anywhere; a squadron saved with nobody picked.
- **DECIDES:** the form empty, picked and refused.

**D5. Who sees what** · Saber, Ranger, Hunter, Kestrel, Magpie · D and P
- **Setup:** MAKE 150; PEOPLE OF 150 (Magpie a member with a sign-in); Hunter given View of 150.
- **Presses:** at the same state each signs in and opens Admin, Squadrons and Users, with 150 picked where he may. Saber once more in the member view. Ranger with 142 picked. Then Ranger opens a member of 150 and reads the greyed Role line.
- **EXPECTED:** Saber: the grey line and the button on 150's row, and on 150's Users "150 has no admin of its own. Add a person with a sign-in, or open a member, then set Role to Admin." Ranger, 150 picked: "You plan 150, but it has no admin of its own. Ask a master admin to make one.", nothing on Squadrons; with 142 picked, nothing. Hunter, Kestrel, Magpie: neither, anywhere (D4720); Magpie, a member, has no Admin page. The greyed Role line: "Only 150's own admins or a master admin can make an admin of 150." (D2806).
- **DISPROVED BY:** a line above another squadron's people; a button for anyone but Saber.
- **DECIDES:** each person's two pages.

**D8. A round of your own, 5 minutes** · anyone · P, then D
- You are Ranger, given a squadron nobody explained. Do what the pages tell you. Where do they send you wrong, or leave you with nothing to do? Write each path in one line.
