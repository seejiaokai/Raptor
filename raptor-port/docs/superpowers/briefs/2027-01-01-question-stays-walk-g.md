# Walk order g: a question that stays until it is answered, every other page

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?", with **Discard** and **Keep editing**. New: a press beside that card does nothing at all. The question stays, the page stands still, and only its own two buttons or Escape answer it. (In the live app a press beside it was **Keep editing** and moved the page, and the next quick press fell on whatever came under the finger.) No word, size or colour on screen was changed.

**Two walkers walk at the same time, each blind to the other. You are the second: you break it.** The first signs the walk off, not you. Your part: the Leave War, the OIL tracker, the movable windows, the board, the Tracker, Inputs and the seldom used forms; bad moments, two fingers, what was saved.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work; something lying over an answer, so that a person with no other way out is stuck; a question left standing where nobody can see it.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part g; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 407861be12d49bddcc0a54f681f3ccd93b159685`, check it out, print `git rev-parse HEAD`: it must be `407861be12d49bddcc0a54f681f3ccd93b159685`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The app's guards against a second quick press are timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. The last part of `msq-guard-discard.spec.ts`, from the words "THE QUESTION STAYS" on, is this job's own: stop reading there. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-721-stays-g` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
   **The repository is public.** Before each push look through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. End as "The report" says.

## Who is who (all demo)

| Person | Sign-in | Who that is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: works in every squadron |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member |
| Outlaw | `outlaw` | 142's member |
| Hex | `hex` | 142's member |
| Kestrel | `ad9` | 149's only admin |
| Osprey | `us9` | 149's member |

Everybody else of the demo has no sign-in. The passwords are in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there by script. **Never print one, never let one show in a picture.** A person you add yourself signs in with his sign-in name and any password but an empty one. Never use a real name or mail address. **A scheduler is always an admin:** set up no scheduler who is not one.
**Never archive or delete Saber.** Nobody can open his own row: "Your own account — another admin can change it" is as it should be.
Hidden ids for a script: Ranger `bane`, Saber `stiff`, Hunter `prowler`, Outlaw `casper`, Hex `rocky`, Kestrel `kes9`, Osprey `osp9`.

## How to walk

- **10 scenarios, about 120 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864. P = phone, the WebKit engine, touch, 402 × 874, scale 3. L = the same phone on its side, 874 × 402.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. Each scenario and each size begins in a fresh world; its lettered parts may share one, each on people of its own. Right after building a world, prove one thing you made is there.
- **Press, never plant.** No writing to storage, no calling the app's code to change anything, no forced state. Reading from the page is fine. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got: a state no press can make is itself worth saying.
- **Press as a person does:** a real mouse press or a tap on the control itself. First prove it is on screen and nothing lies over it. If it is not in sight, look for it as a person would and say where it was. No script that quietly scrolls to it, no forced click. (While building a world's setup, a script may scroll.)
- **On a phone,** what a press opens is proved in sight, by its box inside the screen and a finger's point on it, before anything in it is pressed.
- **Type with real keys;** press outside to finish.
- **People take turns in ONE tab,** signing out and in; never two live tabs. A sign-in or a reload empties the Undo list: that is as meant.
- **A note on screen lasts a few seconds.** Read its words from the page at once (`#toastEl`), exactly, with every full stop, note its colour, and take the picture while it stands. Two notes that follow each other are both written down.
- **"Saved" is claimed only after a reload.** Wait until "Saving…" has gone, reload, sign in, look again. The reload comes last in a scenario.
- **Log every page error and console error** (`pageerror`, `console` of type error) with what was pressed just before. One is a lead.
- **Three failed tries at one gesture:** NOT DONE, with what was sent, and go on. A set-up step that could not act is NOT DONE, never a FAIL.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. Write one small helper of your own; spend no more than ten minutes on it. End every script by closing its browsers.
- **Waits:** one wait in a step, 4 minutes at most, then a quick look. A run likely to pass 4 minutes goes in the background. One script at a time: a busy machine hears the second press late.

## Pictures

- After every press that matters: one within about 100 ms of it, the pointer left where it is, and one settled. Put the two side by side: name anything only the first shows. The scenario's **DECIDES** line names the ones that settle it: call them `<scenario>-<step>-DECIDES.png`.
- Open the deciding pictures and look at them yourself. What you write comes from the picture, not from the script's log.
- The whole window, never a crop. The squadron number in sight wherever the claim is about which squadron.
- **A step with no picture did not happen.**

## PASS, FAIL, RECORDED, NOT DONE

- **EXPECTED** is judged PASS or FAIL as a person would see it. The numbers in brackets (D2, D4491) name the ruling behind it. Words in "quotation marks" must stand exactly so; "…" stands for words left out. Where they differ, write down what stood there and mark FAIL for the words, then judge the rest on its own.
- **RECORD** and **RECORDED** are never passed or failed: write the exact words and what happened, with the picture. If a recorded thing changes a person nobody meant to change, gives or takes away somebody's access, or blocks a person, say so as a lead.
- **Before a FAIL is written,** ask why: what does the world really hold; what did the script really press; was the second press really quick, and at the same point? Then do it a second time in a fresh world. Say "twice" or "once of two".
- Never guess. "I did not see it" is an answer.
- **Read every sentence the app says twice:** are the words right, and would the person reading them know what to do, on the screen in front of them?
- **A fault met in passing** is a lead: who, page, every press, what was seen, the picture.
- **Leave the script when something looks wrong, or when you think of a path nobody wrote down.** Follow what looks wrong until you can say what happens and when. For a path of your own, finish the scenario you are in first, then try it in a fresh world. Keep both to about a quarter of your time. Report each under "My own paths": why, every press, what you saw, its picture, tried twice.

## Not findings

- **Delete's first press:** its longer words "Tap again to delete …" take the place of "Cancel", in red. Ruled to change (D4416), its own job. Its second press deletes him: yours where a scenario says so.
- A double press on Admin → Squadrons, "Make an admin on 150 →".
- None or View picked on a person's access line moving Save up or down.
- An Undo by an admin who may not give that Plan (Hunter, 142's admin, for 149) that brings a role back and not the Plan (D2626); where Saber, a master admin, presses it the Plan must come back with the role, and if not it IS a fault. Archive then Restore not saying that his rights elsewhere stay ended (D2311).
- Adding a person, Archive, Restore, Delete and a posting being no Undo steps (D350): the grey arrow says so. An empty Undo list after a reload or a sign-in.
- On a phone: an archived person's row showing no role; a tapped name staying lit until the next tap.
- A problem that lives only in data already stored, where new data is right: the whole store is demo data, to be cleared.
- What nobody can do in the app today: two people signed in at once, on two devices or two live tabs; another person's change arriving while you are signed in; a person moved from one squadron to another.
- Words for screen readers. In the phone engine here, plain serif letters in a note.
- What only a real iPhone can show (its own double-tap zoom, its bounce, its folding bar): name it as not looked at.
- Known and left, each filed: three quick presses ON **Keep editing** itself, the third pressing what stands there; an armed **Delete** staying armed; **Suspend** or **Archive** on a row with changes dropping them without asking; Admin → Data's forms and "Default window", hidden behind another part when the question came, not brought back; on a phone, other popups of the app handing one tap to what they covered; "Undo" double-tapped on a phone pressing Redo.
- The open **Filter** of Admin → Users has a rule of its own (D4812): a press outside its panel only shuts it, and for half a second a press at the same spot presses nothing. That is with no question up; with one up, rule 5 below.
- What only the iPhone's own keyboard does as it rises after **Keep editing**: name it as not looked at.

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a scenario: number, D and P apart, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A scenario with one failed line is FAIL: name the line.
3. **One table of every press BESIDE:** the scenario, the size, what asked the question, what stood under the finger, how many presses and the milliseconds between them, whether it STAYED, whether both answers were IN REACH, what the SNAP showed, and what the TWIN did.
4. Every RECORD, with the exact words and its picture.
5. Leads, and "My own paths".
6. Where you had to look for a control, and where it was.
7. What you did not look at, and why.
8. The number of pictures, the branch, and as the very last line: `END: <done> of 10`.

**Your final message: the same report, once.** Before it, one line for each fault:
`FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or
`FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`, or, where nobody can do it today,
`FIND <n> | NOT TODAY | <what would be needed>`. With none: `FINDS: none`.

## Controls, by name (from the app's own passing browser tests, but for those marked *; check each on screen)

- **Pages:** `#topnav [data-page="editsched"]` and so on (`viewsched`, `inputs`, `quals`, `logic`, `leavewar`, `admin`); on a phone `#burger`, then `#drawer [data-page="…"]`. Squadron picker `#sqnMenuBtn`, rows `#sqnMenu .sqm-row`; on a phone `#drawerSqnBtn`, `#drawerSqnList .sqm-row`. Sign out `#logout`, on a phone `#drawerLogout`. Sign in: `#luser`, `#lpass`, `#loginForm button[type=submit]`. The way to the member view and back: the name badge `#roleBadge`; on a phone `#burger`, `#drawerRole`.
- **The arrows:** `#undoBtn`, `#redoBtn`; on the scheduler board `#sbUndo`, `#sbRedo`.
- **Admin's own pages:** `.adm-cat` with the page's name (Users, Squadrons, Data); on a phone `.adm-back` first.
- **Users:** the search `#accFind`; a person's row `.acc-row[data-person="<id>"]`, his name on it `.acc-tap`; the open row `.od-row-on`. Opened: sign-in `#accEdName`, Role `#accEdRole` (Member, Admin, Master admin), access `[aria-label="Access to 149"] [data-line="none"]`, `"view"`, `"plan"`, `#accEdSave`, **Suspend / Enable** `#accEdOnOff`, `#accEdArchive`, `#accEdDel`, `#accEdCancel`; with no sign-in yet `#accGiveName`, `#accGiveRole`, `#accGive`.
- **Waiting for access:** the block `#admWaiting`, a request `[data-req]`, **Give access** `[data-approve]`, **Refuse** `[data-decline]`; the form: `#apvModeRoster`, `#apvModeNew`, the person `#apvPid`, `#apvCs`, `#apvIni`*, `#apvSeat`*, `#apvCat`*, `#apvRole`, its go `#apvGo`, `#apvCancel`.
- **Archived:** `#accArchToggle`, the list `#accArchList`; opened: `#accArCs`, `#accArPostIn`*, `#accArRestore`, **Save name** `#accArSave`, `#accArDel`, `#accArCancel`.
- **Add a person:** `#accAddOpen`; `#accAddCs`, `#accAddIni`, `#accAddSeat`, `#accAddCat`, `#accAddName`, `#accAddRole`, `#accAdd`, `#accAddCancel` (the form stays open after an add).
- **The rest:** a squadron's heading `[data-fold="u149"]`; the other headings `[data-group]`; "View only" `#accViewToggle`*; the Filter `#accFilter`, its ticks `[data-ftick]`, **Clear all** `#accFilterClear`; **Clear** beside "Showing …" `#accShowingClear`; the jumps `[data-jump]`; "What each role allows" `.acc-edit summary`; **Edit on 149 →** `#accEdEditOn`.
- **The question** "Discard what you typed?": `[data-testid="discard-card"]`, **Discard** `[data-testid="discard-go"]`, **Keep editing** `[data-testid="discard-stay"]`.
- **The access card** (a sign-in name the app does not know): `#accSqn`, `#accCs`, `#accIni`, `#accSeat`, `#accCat`, **Request access** `#accSend`; after asking `#accessWaiting`; **Sign out** `#accOut`.
- **Inputs:** `#inListBtn`, `#inCalBtn`, `#inNew`, a list row `#intbl [data-iid]`, on a phone `#inList .icard`; the window `#inpEditPop`: Remarks `#inpEditRmk`, title `#inpEditOwnTitle`, `#inpEditSave`, `#inpEditDel`, its ✕ `[data-testid="win-inputedit-x"]`; its two questions `[data-testid="inped-escask"]`, `[data-testid="inped-swap"]`.
- **Leave War:** a day `[data-testid="cell-<id>-<date>"]`, a month `[data-testid="month-JAN"]`, the one-day window `[data-testid="bid-picker"]`, its Remarks `[data-testid="bid-remarks"]`, its ✕ `[data-sheet-x]` in it, a leave button `[data-testid="bid-LL"]`; OIL `[data-testid="oil-tracker"]`, an award `[data-testid^="oil-entry-"]`, its reason `oil-edit-reason`, given by `oil-edit-given`; Approvals `[data-testid="lw-tab-approvals"]`. The machine's date is the first days of January 2027: an admin may work on days already past too (the VIEW period JAN - DEC 26); a member's bid needs a day still to come, in JAN - DEC 27, and its dates opened first by an admin with **Open for bidding**.

## The world and the short forms

**The demo as it stands.** 142 has about 60 people, in one list by callsign: Ace first, Zulu last. 149 has ten, under the closed heading "▸ 149 · …" at the foot of 142's Users. Nobody waits for access and nobody is archived. There are only these two squadrons.

- **PICK <squadron>** = the number at the top left, then the squadron (on a phone in the ☰ menu).
- **THE QUESTION** = the card "Discard what you typed?". **RAISED** by the press the scenario names; then wait 0.7 s, so that the press that raised it cannot count.
- **BESIDE** = a press whose point is not on the card. Read what lies there first (`elementFromPoint`) and write it down. Bare ground proves little: unless the scenario asks for bare ground, press where something stands that can be pressed.
- **TWICE, THRICE** = two or three presses at one point, nothing scrolled between, each going down 60 to 180 ms after the one before is let go. D: mouse down, up, about 100 ms, down, up, the later ones with `clickCount` 2 and 3. P: real taps. **Prove each press:** a listener added in an init script, before the page's own, on the window in its capture phase, that only writes down each `pointerdown`, `pointerup` and `click` with its time, its place and what it met. A press not heard, or heard late: do that try again.
- **REST** = 0.7 to 0.9 s with nothing pressed, no finger on the glass.
- **SNAP** = your script's reading of the whole page, before and after: on Users every person's name, the line under it, his dots, his role, the group he stands in, the squadron picked, the open row and what its boxes hold; elsewhere whatever the scenario's boxes, figures and marks are. **The difference between two SNAPs is the whole of what the presses did.** After the reload once more.
- **STAYS** = all of this, read after every press beside it and pictured after the last: the question is up, once, with the same words; on D the keys are on **Keep editing**; the page, and what the question hangs from, is scrolled as it was; what it was asked from (a window, a menu, a list) is still open; the SNAP is the same.
- **IN REACH** = the card stands whole inside the screen, and a press at the middle of **Discard** and at the middle of **Keep editing** would each meet that button itself (`elementFromPoint`), nothing lying over it. On a phone with nothing else to answer with, this is the whole matter: a person who cannot reach either button is stuck.
- **TWIN** = the proof that a spot was dangerous and that your reading works: in a world of its own, or last, the same start, then **Keep editing**, REST, one press at the very spot: now the button there must do its own thing and your SNAP must show it. A try whose TWIN does nothing proves nothing.
- **FIRST PRESS AFTER** = after the answer and a REST, the next ordinary press does its own thing at the first try.

**The rules walked here.** (1) **New, the owner's words made a rule (D4942): while "Discard what you typed?" is up, a press beside it does nothing. The question stays, the page does not move, nothing under the press is pressed, however many or quick the presses. Only "Discard", "Keep editing" or Escape answers it. The same wherever the app asks this question.** (2) **Keep editing**, and Escape, bring the form back into sight, the keys in the box typed in last, what he typed kept (D3413); they let go of a search or a tick that hides the row (D3492), close the menu or the list the question was asked from, and bring back the part he was in (D3442). **Discard** drops what was typed and does the one thing he had pressed. (3) A press on a question standing in front of this one is that question's; this one closes as **Keep editing** (D3292). (4) Every OTHER question card still closes on a press beside it, as its Cancel, pressing nothing (D3225): the Input window's "Close it and lose them?" and "Open the other input and lose them?" among them. (5) The agent's readings, not the owner's words: a swipe, the wheel or the scrollbar beside it still scrolls and a pinch still zooms a grid, the question staying up and IN REACH; with the **Filter** of Users open as well, the question wins and the panel stays open. Judge these as written here. (6) After an answer and a REST every button works at its first press, and no typed word is lost but by **Discard**, by **Cancel**, which never asks, by **Suspend** or **Archive** on a row with changes (filed), in the next rule's case, or where a scenario says so. (7) **The question comes only where TWO or more boxes of one form differ from what it opened with; a form with ONE box changed closes quietly and asks nothing, as ruled (D3349), and that is never a finding.** The Input window asks at one; so does any form with a file picked or a sheet read in, whatever else is typed (D3613). So change two in every set-up, each to something OTHER than what it opened on. **A person who cannot get on is as bad as a press that acts unasked.**

**Accepted by the owner, never a finding (D4942):** the second quick press on **Keep editing** is ignored and a third is the person's own, whatever it then meets; so is a quick press after Escape, and a quick second press beside the Input window's own two questions.

## Your scenarios

**G1. The Leave War's picked days, the grid swiped far away** · Saber (142's master admin) · P, then L; swipes, holds and pinches in the installed Chrome by its touch input
- **Setup:** the Leave War, a period with room; a hold and a drag over two empty days of one person; in the panel for picked days AM pressed and Remarks typed. RAISED by a tap on another day.
- **Presses:** tap BESIDE TWICE, once on a day, once on a month's name. Swipe the grid beside the card five or six months along and REST 2 s; swipe the page down. A tap BESIDE after each. Two fingers beside the card spread and lifted one after the other; pinched back; one finger on the card and one on the grid, spread, lifted; two fingers put down and lifted without moving. Turn the phone and back. **Keep editing**. Then in this order: a pinch, a one-finger swipe, a tap on a day (two boxes are still changed, so it asks the question again: **Keep editing**, REST), a hold and a drag over two days. The same start again, swiped far, and **Discard**.
- **EXPECTED:** the question stays and is IN REACH through all of it (rule 5). No leave, no days picked and no window opened by any touch BESIDE. The grid is at rest and sharp after each lift, never left stretched. **Keep editing**: the panel, AM and the words as they were. Each of the four gestures works the first time, the tap by asking again.
- **RECORD:** the last drag: as built it picks the new days and lets AM and the words go without asking (D642): not a fault; where the card stands once its day is no longer drawn; what **Discard** does when the day tapped is far out of sight.
- **DISPROVED BY:** no question to be seen while taps still do nothing; a grid that stays stretched or ignores the next touch; leave on anybody.
- **DECIDES:** swiped far; each lift; turned; after **Keep editing**; after **Discard**.

**G2. The one-day window, a member's and an admin's** · Ranger (142's member) on P; Saber on D
- **Setup:** first Saber, the VIEW period JAN - DEC 27, opens dates of some weeks still to come with **Open for bidding**, and signs out: without that nobody may bid there (D1177). Ranger: that period, one of those days on his own row, AM and Remarks. Saber: a day of somebody else's row, the same two, and **Grant OIL** open if it is there.
- **Presses:** RAISED by a tap on the grid outside the window; again by its ✕. BESIDE: another day, ☰ or a page's name, the bell, the window's own Remarks, **LL** THRICE, the ✕ TWICE. On P: one finger resting on the card while a second taps a day, then the ✕; then the second drags the window by its top bar. **Keep editing**. REST. **LL** once. **Undo** once. The question again by a tap on another day, **Discard** (as built this only closes the window, the other day does not open), the same day tapped.
- **EXPECTED:** STAYS; no bid, no leave, no other day opened. The second finger's taps press nothing; its drag moves the window, and the grid behind may zoom out as a pinch does (D3288: not a fault, and the one exception to STAYS here); the question stays and nothing is saved. **LL** acts at the first press after the answer, once, and one **Undo** takes it off.
- **TWIN:** **LL**'s spot after **Keep editing** and REST.
- **DISPROVED BY:** a bid filed by a press BESIDE; the window gone with his words.
- **DECIDES:** after **LL** THRICE; the two fingers; after the reload.

**G3. A number half typed, and Undo that leads to another period** · Saber · D
- **Setup:** two periods (JAN - DEC 26 and JAN - DEC 27; if only one is there, make one with **+ New period**). One small leave change in the first. VIEW the second; its **Required** figures: several days picked, a number typed and "From that date on" or what stands there chosen.
- **Presses:** RAISED by **Undo**. BESIDE: **Apply**, **Clear**, a month, the VIEW box, **Open for bidding**, TWICE each. **Keep editing**. RAISED by the VIEW box; **Keep editing**. RAISED by **Undo**; **Discard**. **Redo**.
- **EXPECTED:** STAYS; the same period in view; the number and the choice kept. **Discard** lets exactly that one **Undo** go through, **Redo** brings it back; the number is nowhere applied.
- **RECORD:** any way out that loses two changes without asking.
- **DISPROVED BY:** the number applied; another period shown before an answer; two steps undone.
- **DECIDES:** after **Apply** TWICE; after **Discard**; after the reload.

**G4. The OIL tracker, which covers the whole screen** · Saber · D and L. OIL is earned leave.
- **Setup:** Leave War → OIL. Two awards given by hand to one person, with different reasons. (a) The first opened, its reason and amount changed; RAISED by the other award. (b) A name picked and a reason typed in the bar that credits OIL; RAISED by an award, then by the tracker's own ✕.
- **Presses,** BESIDE: another name; the gear; a date range; the award's **Save** and **Delete** TWICE each; the ✕ TWICE. The list scrolled until the award asked about is out of sight, BESIDE again. The mouse pressed on the card's own words and let go on another award; then pressed BESIDE and let go on **Discard**. **Keep editing**. REST, **Save** once. The question at the ✕, BESIDE TWICE, **Discard**.
- **EXPECTED:** one question, IN REACH; nothing opened, picked, given or deleted; **Delete** not armed. A press begun beside the card answers nothing. **Save** saves once. **Discard** at the ✕ closes the tracker; every balance but the saved one as it was; the app's top bar works at the FIRST PRESS AFTER.
- **RECORD:** the press that slides off the card: whether the question is asked again or jumps, and whether anything else happens.
- **DISPROVED BY:** an award or a balance changed by a press BESIDE; two questions; an answer off the screen on L.
- **DECIDES:** a, b; the slid press; balances after the reload.

**G5. A movable window at every edge, over the board, and things that lie over the answers** · Saber · D; (c) and (d) on P too
- **Setup:** Inputs → the gear → **Calendar…** → Monday's heading: the window "Every Monday", its choice and its "until" changed. Leave it up and go to Edit Schedule. Where the app does not let a window stay up, say how far you got.
- **Presses:** (a) The window dragged as far as it goes to each of the four corners; at each its ✕, BESIDE TWICE (once on another window or the day behind), **Keep editing**. (b) First one change of your own on that day (a man put into an empty seat), so that **Undo** is lit. The scheduler board opened with the window over it, its ✕; BESIDE: a puck, and a try to drag it; a seat; the board's **Undo**, its bell, **Publish day**, **✓ Done**; **Discard**; then **Undo** and **✓ Done** once each. (c) The window low, its ✕ about 140 px above the screen's foot near the middle. A section of the day dragged to another place, so that a note with buttons comes up ("Use this section order as the default…"); at once the window's ✕; picture what lies over the card; **Keep editing** within 3 s. (d) P: the changes window hidden to its slim bar at the screen's foot, the "Every Monday" window dragged low, its ✕; the slim bar's own buttons TWICE; the phone turned and back.
- **EXPECTED:** (a) the question IN REACH at each corner, the window not moved. (b) no puck lifts, nothing published, signed or undone before the answer; each button works after it. (d) the question stands clear of the slim bar in both positions, both answers IN REACH.
- **RECORD (c):** whether the note's buttons or words lie over an answer, for how long, whether an answer can be pressed meanwhile, and what the press there did. Say it as a lead.
- **DISPROVED BY:** an answer off the edge or under a bar; a change on the board; a button dead afterwards.
- **DECIDES:** each corner; b before and after **Discard**; c; d in both positions.

**G6. The Tracker** · Saber · D and P
- **Setup:** the Tracker, a student with a course; an event's ball pressed, **Edit details**, two boxes changed. RAISED by the dark surround (D: once by Escape). Then the flex settings, two values changed, RAISED by the ✕.
- **Presses,** BESIDE: the surround THRICE; the window's **Save** and **Cancel** TWICE each; a text box; the top bar; the right button on the surround; a drag across the surround; the wheel over the chart; P: a pinch on the surround. The browser window made narrower, or the phone turned; BESIDE again. **Keep editing**. **Save** once. Then a drag and a zoom of the chart. Flex settings: BESIDE TWICE, **Discard**.
- **EXPECTED:** STAYS, IN REACH, also after the new size. Nothing marked, saved or moved. **Save** saves both boxes, once, and one **Undo** takes it back. The chart drags and zooms at once.
- **RECORD:** where the card stands against its window after the new size.
- **DISPROVED BY:** the window closed under the question; the chart sliding with the pointer; a control dead after it.
- **DECIDES:** after **Save** TWICE; the new size; after the reload.

**G7. The questions that are NOT this one, and one standing in front** · Ranger on P, Saber on D
- **Setup:** two inputs of his own. One opened and its Remarks changed.
- **Presses:** (a) its ✕: "Close it and lose them?"; one press BESIDE it, then the ✕ again 1 s later. (b) the other input pressed while the first is changed: "Open the other input and lose them?" if that is asked; one press BESIDE. (c) D, Saber: an input of several people, its delete question and the "take yourself out" question if offered: one press BESIDE each. (d) D: an input's window changed, and by the keys (Tab, Enter) **Logout** (another page's name asks nothing for this window, which stays up: D3442): "Discard what you typed?" over the window; BESIDE on the window's own **Save** or **Add** and on its ✕, TWICE; Escape; Escape again. (e) D: a duty on a weekend prepared so that its save asks about OIL; "Discard what you typed?" raised first by the keys, then, by the keys alone, the window's **Add**: if the OIL question comes in front, press one of its answers once. If no road a person has leads there, write NOT REACHED.
- **EXPECTED:** (a), (b), (c) each closes at the one press BESIDE it, pressing nothing, and the next press is an ordinary one (D3225, D4942). (d) STAYS and IN REACH over the window; the first Escape answers this question only, the second asks the window's own. (e) the press is the front question's (D3292).
- **DISPROVED BY:** another question card that will not go; the window's buttons pressed in (d); a question standing unseen.
- **DECIDES:** a, b, c, d; e if reached.

**G8. The doors people seldom use** · Saber · D, and P where there is time · one try each, no more
- **The doors:** Admin → Squadrons, **+ New squadron** half filled, another row pressed; an existing squadron's row, in Place the choice of a new place and the new place's name typed (Place alone is one box and asks nothing), another row; Admin → Data, **Edit history**'s period and a date, another page (**never finish a clear**); Inputs' **Default window**, both boxes; the settings window of the Inputs calendar and of the SANS calendar, two values, its ✕; the Calendar, **+ Add a holiday**, name and short name, another weekday's heading and then its ✕; the Leave War's event window, name and date; its counters or its manning limits, two values; **Waiting for access**: somebody ASKED first (signs in with a new name, callsign Finch, and asks to join 142), **Give access** half filled, another name pressed.
- **Presses:** two changes, the way out that asks, BESIDE TWICE on the most dangerous button in sight (**Save**, **Refuse**, a delete), **Keep editing**, REST, one ordinary press in the form.
- **EXPECTED:** the question STAYS and is IN REACH at every door (D4942: the same wherever the app asks it); the form in sight with both changes; the ordinary press acts at once.
- **RECORD:** any way out that loses two changes without asking.
- **DISPROVED BY:** a door where a press BESIDE still closes it or presses something.
- **DECIDES:** one picture a door, after the second press.

**G9. The browser's own ways out** · Ranger on P, Saber on D
- **Setup:** Help with a kind OTHER than the one it opens on chosen and a sentence typed; the question RAISED by another page.
- **Presses:** with the question up: the browser's Back; Forward; in a fresh try Reload; in a fresh try the window's focus given to another tab for 3 s and back. After each: one press BESIDE if the question is up, then an answer, then three ordinary presses.
- **RECORD:** what each does, what is left of the sentence, whether TALON is left.
- **EXPECTED:** afterwards every button works at its first press; no report was sent; no question stands unseen.
- **DISPROVED BY:** a page that takes no press after coming back.
- **DECIDES:** after each.

**G10. A round of your own, to break it** · Saber, then Ranger · P and D · about 15 minutes
- At least four paths no scenario above names: a press BESIDE that gets through, a person who cannot reach or press an answer, a button dead after one, words lost without **Discard**, something saved that nobody saved. Look first where two things meet: the question and a passing note, a second window, a turned phone, a page that is still loading, the last press just before it comes up.
- Write for each: why you thought of it, every press, what came, its picture, tried twice.
