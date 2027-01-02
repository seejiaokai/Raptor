# Walk order j: trying to break the question that stays

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?", with **Discard** and **Keep editing**. New: a press beside that card does nothing at all. The question stays, the page stands still, and only its own two buttons or Escape answer it. (In the live app a press beside it was **Keep editing** and moved the page, and the next quick press fell on whatever came under the finger.) No word, size or colour on screen was changed.

**Two walkers walk side by side. The other one signs the build off; your part is to break the question.** Since the last walk the code was read and mended: what acts without a first press of its own (a second mouse button, a second finger) no longer acts beside it; it does not come up at all while something is held down; its answers stay in reach when it is asked from a Leave War window dragged to an edge; a swipe beside it scrolls the window it hangs in; its own keys no longer shut the bell’s list. Make bad data appear, press the last button after a switch of page, person and squadron, and read what was SAVED, not only the screen.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work; something lying over an answer, so that a person with no other way out is stuck; a question left standing where nobody can see it.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part j; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 8833a98d57eae91bc0e8910d5c1325a1ef8fd187`, check it out, print `git rev-parse HEAD`: it must be `8833a98d57eae91bc0e8910d5c1325a1ef8fd187`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The app's guards against a second quick press are timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: where this machine’s own rules allow installing a browser (if they do not, walk the phone sizes in the installed Chrome with touch, and say so), with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, `inputs-calendar.spec.ts`, `inputs-sans-calendar.spec.ts`, `leavewar.spec.ts`, `schedule-tab.spec.ts`, `board-layout.spec.ts`, `msq-s3-display-touch.spec.ts` (how a thing is dragged by mouse and by finger), and files whose name holds `inputs`, `input-` or `posting`. The last part of `msq-guard-discard.spec.ts`, from the words "THE QUESTION STAYS" on, is this job's own: stop reading there. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-723-held-j` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **8 scenarios, about 80 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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
- **Left as in the live app, each to be told the owner:** a window moved by its title, an edge dragged to resize, a page slid sideways and the Tracker’s chart moved by hand stay where they stand at a switch, and may follow the mouse afterwards until the next click, which does nothing else. The side panel keeps a new width. People already picked by a sweep in the people list stay picked (D685). After a switch back with the button still down, nothing is known until the mouse moves. Once Escape has put a thing back, a second Escape does nothing until he lets go. With something held, the ☰ menu or the squadron list pressed by the KEYS closes though no question came. A second finger’s lift may end another finger’s drag.
- Known and filed, each older than this job: the Input window dragged to the screen’s foot and then closed, its OWN two answers out of sight (a press elsewhere closes them); the Inputs list’s "Default window" panel closing at a second finger’s press; a window dragged to the foot staying there after **Keep editing**; "Every Monday" behind the Calendar and its heading pressed again; a finger on Admin → Display’s colour slider beside the question; the note "Use this section order as the default for every day?" lying over an answer for some seconds.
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
8. The number of pictures, the branch, and as the very last line: `END: <done> of 8`.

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

**The two rules that are new in this build.** (8) **D4980, made a rule from his answer: while a mouse button or a finger is held down on the page, Escape or Enter does not bring the question up; the form and what was typed stay.** The agent’s reading, not asked of the owner yet: nor does anything else that would ask (another finger, a page, Undo); it does nothing at all, and no step is spent. Let go, and the next press or key asks as usual, at the first try. (9) **D4981, made a rule from his answer: switching to another program in the middle of a drag puts back what was carried, as Escape does (D1581). The drag saves nothing, letting go afterwards moves nothing, and he drags it again. It holds for everything a hand carries.** (The agent’s design, by no ruling: with two mouse buttons down, the thing goes back as the one that carries it comes up.) And an ordinary drag, let go in the ordinary way, lands as it always did: a drag given up though he never let go or switched is as bad as one saved though he did.

**AWAY and BACK, how a switch is made.** The test driver tells every page that it always has the keys, so first switch that off: `const c = await context.newCDPSession(page); await c.send('Emulation.setFocusEmulationEnabled', { enabled: false })`. Use a browser with a window of its own (`headless: false`, under `xvfb-run -a` if this machine has no screen). AWAY = another window or tab of the same browser brought in front while the mouse button is still down; BACK = this page brought in front again. **Prove it before the first scenario:** a listener of your own writes down each `blur` and `focus` of the window (`e.target === window`) and each change of `document.hidden`; AWAY must write one down. If, after 10 minutes, no real switch can be made, send the page the event it would have had (`window.dispatchEvent(new Event('blur'))`, then `'focus'`) and write MADE UP beside every claim that rests on it. Where he lets go while AWAY the page hears nothing: bring it back, and only then lift the driver’s button, first moving the mouse with `buttons: 0` by `Input.dispatchMouseEvent`; say how you did it.
**A second mouse button** is a real one: `Input.dispatchMouseEvent` with the button and the `buttons` down together (left and right = 3), or the driver’s own `mouse.down({ button: 'right' })` while the left is down. Prove by your listener what the page heard.
**CARRIED** = the thing visibly follows the pointer: a picture of it, always, before anything is claimed about putting it back. Each whole drag is done twice, once slowly and once quickly (about 0.2 s), as a hand does it. **PUT BACK** = the SNAP is the one from before the press, nothing follows the pointer, no grey copy, line or blue mark is left, the arrow of Undo has no new step, and after a reload it still is so.

**Accepted by the owner, never a finding (D4942):** the second quick press on **Keep editing** is ignored and a third is the person's own, whatever it then meets; so is a quick press after Escape, and a quick second press beside the Input window's own two questions.

## Your scenarios

**J1. Asked from a Leave War window dragged to an edge** · Saber (142's master admin) · P, L and D
- **Setup:** the Leave War, an EMPTY day of somebody's row opened (no leave, no bid on it), AM pressed and Remarks typed. The window dragged by its title as far as it goes, its ✕ still in sight: to the foot; to the left; to the right; each in a fresh start. RAISED by its ✕.
- **Presses:** at each edge: two presses BESIDE, one on the window and one on the grid. P and L: the phone turned and back with the question up. Then **Keep editing**, and at the next start **Discard**. At the foot once more, each way while the question stands: P, one finger resting on the question's words, a second dragging the title to the foot, both lifted.
- **EXPECTED:** the question drawn once, whole, IN REACH at every edge, after every turn, and after the window is let go; it STAYS. **Keep editing** leaves the window as it was typed; **Discard** closes it, and nothing is saved. At the FIRST PRESS AFTER **Discard**, a day of the grid opens (after **Keep editing** a press on another day asks again, rightly).
- **DISPROVED BY:** an answer off the screen, cut, covered or dead; the question drawn twice; a tap on it that reaches the grid or the window under it.
- **DECIDES:** each edge on P and L; the two carried to the foot.

**J2. Held down on "Save", "Suspend" and the words beside it** · Saber (142's master admin) · D, real mouse
- **Setup:** Admin → Users, Ranger's (142's member's) row open, his sign-in name and his Role changed, not saved.
- **Presses:** (a) the mouse down on **Save**, Escape three times, slid off, let go on bare page; Escape; **Keep editing**; then a proper **Save**, and **Undo** once. (b) The same on **Suspend** and on **Archive**, slid off each time. (c) The mouse down on another person's name, Escape, let go in place. (d) Held on bare page: Tab to a page's name and Enter; then let go and the same again. (d2) In a fresh world: Ranger's row, his sign-in name changed and SAVED, the row opened again and two boxes changed; the mouse held on bare page, the Undo arrow reached by Tab and pressed with Enter; let go, and the same again. (e) The question RAISED by Escape, the right button held on its words, and **Suspend** clicked with the left, twice; then **Archive**; then all let go. (f) The left button held on its words, the right, then the wheel's button pressed on **Suspend** and on a page's name.
- **EXPECTED:** (a) to (d): no question while the button is down, nothing closed, no page changed, no step of Undo spent; after the let-go it asks at the first press; in (d2), RECORD whether that Undo asks (it does only where its step would close the row: D3413). In (c) the let-go in place is his own press on that name, and asks. Nobody saved, suspended or archived but by the proper **Save**. (e), (f): it STAYS, no new tab, no browser menu, nothing pressed.
- **DISPROVED BY:** any change between two SNAPs that he did not press for; a button dead after the answer.
- **DECIDES:** (a) after the let-go; (d) before and after it; (e) after the last let-go.

**J3. A second finger beside it** · Saber · P, then L; by the installed Chrome's own touch input
- **Setup:** (a) Inputs, the calendar: a day opened, a note added with two people in it. Inputs settings (the gear), two boxes changed, not saved; RAISED by its ✕. (b) The Leave War: an EMPTY day of somebody's row opened, AM pressed and Remarks typed; RAISED by its ✕.
- **Presses:** one finger resting on the question's words throughout. (a) A second taps a person in the note, drags that person out of it, taps **Delete** or another button of the day, then drags the day's window by its title. (b) A second taps another day of the grid, a leave button of the window, then drags the window a little by its title. The fingers lifted, the second first. Then with no finger on the question: two fingers opened and closed over the grid, and a swipe over it.
- **EXPECTED:** it STAYS; the note keeps both people, nothing is placed, opened or deleted. A window dragged by its title moves (D3288). The grid zooms and scrolls. After **Keep editing** the same person CAN be dragged out of the note at the first try, and **Undo** brings him back.
- **DISPROVED BY:** a person gone from the note; a zoom or a scroll that is dead during it or after it.
- **DECIDES:** (a) after the drag; (b) after the taps; the zoom; the drag after the answer.

**J4. The question in the bell's list, and its keys** · Saber · D, the window 1536 × 864, then about 500 high
- **Setup:** make the bell hold a line about an input of Saber's own: signed in as Hunter (142's second admin) change or file one for Saber, sign out, in as Saber. Admin → Users, Ranger's row open, two boxes changed; his name hidden by typing "zzz" in the search. The bell opened, a line pressed: the question comes inside the list.
- **Presses:** End, Home, the arrows, Page Down and Page Up, each once; a letter key once. Two presses BESIDE, one on the list, one on the page. Then **Keep editing**. Once more from the start, answered by Escape; once more, by **Discard**.
- **EXPECTED:** the list and the question stay at every one of those keys, the search still says "zzz", the page does not move. **Keep editing** and Escape bring Ranger's row back with what was typed, the search let go (D3492). **Discard** does what the line does. With no question up, the bell's list closes at a press outside it, and at a letter typed in a box elsewhere (the keys put in the search box first); Tab alone leaves it open (D4258).
- **DISPROVED BY:** the list or the question gone at a key; the search emptied before an answer.
- **DECIDES:** after End; after the answer, each of the three.

**J5. Scrolling beside it, and with no question** · Saber · P, then L; by the installed Chrome's own touch input; the wheel on D
- **Setup:** a movable window that asks THE QUESTION and has more in it than it shows: the Inputs calendar's settings (the gear), or the SANS calendar's, on L; on D the browser's window made low until it overflows. Two boxes changed; RAISED by its ✕. Never an input's own window: its question is another. Name the window used.
- **Presses:** a swipe up beginning beside the question, inside that window; another beginning on the page behind it; then **Keep editing** and the same two swipes. The same two with no question ever asked, and with two windows up, in each. D: the wheel over the window and over the page, with the question up and after it.
- **EXPECTED:** the window scrolls under the finger at the first swipe, with the question up (it STAYS and is IN REACH) and without. While a swipe is inside a window, the page behind stands still at the window's ends, as it does with no question.
- **DISPROVED BY:** a first swipe that does nothing; the page running away behind a window.
- **DECIDES:** the first swipe with the question up; the first after the answer.

**J6. The last press, after a switch of page, person and squadron** · Saber, then Ranger, then Saber · D, then parts (a) and (c) on P
- **Presses:** (a) Ranger's row, two boxes changed; the mouse down on **Save**, Escape, slid off, let go; PICK 149, **Discard**; at once, 0.2 s later, a press on what now lies where **Save** was, then on a name. (b) Inputs calendar settings, two boxes, a note held, Escape, let go off the month; **Logout**, **Discard**; in as Ranger: Inputs, one date, another date. (c) Ranger: Help, a problem report half written; its words held, Escape, let go; a page's name, **Keep editing**, one more word; **Logout**, **Discard**. (d) Before (a), make the bell line: as Kestrel (149's admin), or as Saber with 149 picked, do what rings Saber's bell about 149 (an access asked for there by a new sign-in is one); if none can be made, NOT DONE. Saber again: one person of 142 given a new sign-in name and SAVED (a step for Undo); **+ Add a person** half filled; that bell line; **Keep editing**; **Undo** once. (e) One box only changed, a note held, a page's name by Tab and Enter, let go on the new page.
- **EXPECTED:** nothing held or pressed before acts on the next page, person or squadron. **Discard** drops what was typed and does the one thing pressed. In (e) one box asks nothing (D3349): the page may change, and the note is as it was. Each FIRST PRESS AFTER works.
- **DISPROVED BY:** anything in 149 changed; the note moved in Ranger's session; a half-written word of one person seen by the next.
- **RECORD:** what **Undo** in (d) takes back, and whether it asks first.
- **DECIDES:** (a) and (b) after the first press; the reload at the end: Ranger's row, the note's date, 149's people.

**J7. The Tracker, the ☰ menu, and the other cards** · Saber · D; the ☰ parts on P
- **Presses:** (a) Tracker, a student's chart, **All events** open, an event's **Edit details** in it, two fields changed; the mouse held on bare page, another event pressed by the keys, then the view changed to the member's (the name badge by the keys); let go; the same once more. (b) P: **+ Add a person** half filled, ☰ open, one finger resting on bare page, **Logout** tapped by another; all lifted; **Logout** tapped. (c) An input's window, one box changed, its ✕: "Close it and lose them?", then one press on a button of the page; raised again, its **Keep editing**. In the opened day of the calendar, the keys on an input's card that holds several people, the Delete KEY: its question, one press beside it. (The window's own **Delete** of one man's input asks nothing, as ruled.)
- **EXPECTED:** (a) while held nothing is asked, nothing closes, the list does not scroll away from where he was; after it the question comes. (b) Nobody is signed out while a finger rests; afterwards it asks. (c) Those cards close at ONE press beside them, pressing nothing (D3225), and their own answers work at the first press.
- **DISPROVED BY:** the view changed or the typing gone without the question; a signed-out screen with no answer given; a card of (c) that stays.
- **DECIDES:** each of (a), (b) before and after the let-go; (c) after the press beside.

**J8. A round of your own, about 10 minutes** · P and D
- At least four paths nobody wrote down: two aimed at a press, a key or a drag that still gets past the question or is saved unasked, two at a person left stuck or a control left dead after the answer.
- **DECIDES:** whatever you found.
