# Walk order i: what a hand carries, and a switch to another program

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?", with **Discard** and **Keep editing**. New: a press beside that card does nothing at all. The question stays, the page stands still, and only its own two buttons or Escape answer it. (In the live app a press beside it was **Keep editing** and moved the page, and the next quick press fell on whatever came under the finger.) No word, size or colour on screen was changed.

**Two walkers walk side by side; your report signs this build off or does not.** The app now keeps one list of what is held down. While something is held, the question does not come up; and a switch to another program in the middle of a drag puts back what was carried. It touches EVERY drag in the app, so your part is every drag: put back at a switch, and landing as ever when it is let go in the ordinary way. The other walker tries to break the question itself.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work; something lying over an answer, so that a person with no other way out is stuck; a question left standing where nobody can see it.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part i; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 8833a98d57eae91bc0e8910d5c1325a1ef8fd187`, check it out, print `git rev-parse HEAD`: it must be `8833a98d57eae91bc0e8910d5c1325a1ef8fd187`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The app's guards against a second quick press are timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: where this machine’s own rules allow installing a browser (if they do not, walk the phone sizes in the installed Chrome with touch, and say so), with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, `inputs-calendar.spec.ts`, `inputs-sans-calendar.spec.ts`, `leavewar.spec.ts`, `schedule-tab.spec.ts`, `board-layout.spec.ts`, `msq-s3-display-touch.spec.ts` (how a thing is dragged by mouse and by finger), and files whose name holds `inputs`, `input-` or `posting`. The last part of `msq-guard-discard.spec.ts`, from the words "THE QUESTION STAYS" on, is this job's own: stop reading there. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-723-held-i` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **8 scenarios, about 85 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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

**K1. The plain round** · Saber (142's master admin) · first D, then P, at a person's own pace · do it FIRST, before reading the other scenarios' presses; for this one alone do not open `find-your-way.md`
- **The jobs, in his words:** (1) "Change Ranger's (142's member's) sign-in name and make him an admin. Halfway, look at next week's schedule; decide to finish first. Finish and save." (2) "Start adding a public holiday. Halfway, move a note on the Inputs calendar to the next day, then finish the holiday." (3) "You are dragging something on the calendar and change your mind." (4) "You are dragging a person on next week's schedule, a message pops up in another program, you go and read it, you come back." (5) "Start a change to a leave counter, move the window out of the way, give up on it." (6) "Look at 149's week, come back, put Ranger's record back as it was."
- **EXPECTED:** each job finished, no word lost but by **Discard**, and after a reload the app holds exactly what he meant. What was carried in (4) is back where it was (D4981).
- **DISPROVED BY:** a job left stuck; a thing saved he did not mean; a page that had to be reloaded.
- **RECORD:** every moment an Escape or a press seemed dead, and how long until he got on.
- **DECIDES:** the end of (2), (4) and (6).

**K2. The schedule, every drag, a switch in the middle** · Saber · D, real mouse · Edit Schedule, then the Scheduler Board
- **Carry, one at a time:** a person in a seat to another seat; a person from the crew list to an empty seat; a name out of a ground row; a ground row by its dots; a section by its dots; a wave by its dots; on the Board an In-time line by its dots; on Quals (Edit quals) a column's heading.
- **Presses, each:** press, move until CARRIED, over a place where it would land; AWAY; let go there; BACK; the mouse moved across three other places; one click on bare ground. Then the same drag done whole, without a switch. Then **Undo** once.
- **Twice more, on two of them:** pressed and NOT yet moved, AWAY and BACK with the button still down, then moved. And: CARRIED, AWAY and BACK with the button still down, moved on, let go over a place.
- **EXPECTED:** PUT BACK at every switch; the later moves and the click move nothing (D4981). The whole drag lands at the first try, and **Undo** takes back that one step.
- **DISPROVED BY:** a seat, a row or a column changed; something following a mouse with no button down; a drag that no longer lands.
- **DECIDES:** each thing after the click; each thing after its whole drag.

**K3. Inputs and SANS, the same** · Saber · D, real mouse
- **Setup:** on the Inputs calendar a three-day course and two notes, one with two people in it.
- **Carry:** the course by its middle, then by one end; a note; a person on the note over the other person, then off the note; a run of empty dates drawn with the mouse; a person from the day's list, where the page lets one be dragged. On the SANS calendar: a run of dates, and a bar. In **+ Note**'s or an input's people list: a sweep over five people.
- **Presses:** as in K2, each, with the whole drag after it.
- **EXPECTED:** PUT BACK; the run of dates is let go and NO new input opens, neither at the let-go nor later. The sweep: the people passed before the switch stay picked, no more are picked after it (D685).
- **DISPROVED BY:** the course longer or shorter; a person gone from the note; an input opening by itself; a date picked with no button down.
- **DECIDES:** each after the click; the run of dates after BACK.

**K4. The Leave War and the Tracker, the same** · Saber · D, real mouse
- **Setup:** Leave War, VIEW: the period JAN - DEC 26. Rearranging (the double arrow) where a grip needs it.
- **Carry:** a run of days in one person's row; a sweep down the names; a person by the grip; a group by its grip; a counter row by its grip; in the settings a priority or a grade by its grip, if the page has one; **Open for bidding**, for this one in VIEW the period JAN - DEC 27 (every month of the year before is past, and locked): a run of months. Tracker: **Edit chart layout**, one event; then several events picked together; then the reorder list (the up-and-down arrows), one line.
- **Presses:** as in K2, each, with the whole drag after it.
- **EXPECTED:** PUT BACK; no "Selected days" window opens for a run that was let go at the switch; no month opens or closes; the chart has no unsaved change from it.
- **DISPROVED BY:** a window that opens by itself; an event half-way between two places; a line of the list stuck to the pointer.
- **DECIDES:** each after the click; the Tracker's event after BACK, and after a reload.

**K5. Escape, and two mouse buttons** · Saber · D, real mouse
- **Setup:** Inputs calendar settings (the gear), two boxes changed, moved aside; the course and a note of K3 in sight.
- **Presses:** (a) the note CARRIED, Escape, moved on over two dates, Escape twice, let go over a third date; at once Escape. **Keep editing**; then a click on a fourth date. (b) The note CARRIED with the left, the right button pressed too, the LEFT let go, Escape, moved on, the right let go; then Escape. (c) Bare page held with the left, the right pressed and let go, Escape; the left let go; Escape. (d) The note held, not moved, and sixteen separate short taps of a second finger on bare page (by touch, if this browser takes both), then Escape; let go; Escape. (e) The settings answered by **Discard**. Then the Calendar (from the settings, **Calendar…**), its **+ Add** a holiday, a name and a short name typed: this form stays up from page to page. Edit Schedule: the same as (a) on a seated person, the holiday form still up.
- **EXPECTED:** the first Escape puts the thing back (D1581). In (b) it is PUT BACK as the left button comes up, and nothing is saved. No question while ANY button or finger is down; at the first Escape after the last let-go it comes (D4980). The fourth date is an ordinary click and moves nothing.
- **DISPROVED BY:** the question up with a button down; the note moved by the later click; Escape dead after the last let-go.
- **DECIDES:** (a), (b), (e) after the later click; (d) at the first Escape.

**K6. Nothing is held, and the app must know it** · Saber · D, real mouse
- **Setup:** Admin → Users, Ranger's row open, his sign-in name and his Role changed, not saved (where the Role list is the thing tried, leave it on a role other than the one it opened on, or only one box differs and the row closes quietly, as ruled). **Keep editing** after each.
- **Before each Escape:** a plain click in a box (Escape within 50 ms); a double click; a right click on the page and its menu left; a wheel-button click on bare page; the Role list opened and left by a choice, by Escape, by a click elsewhere, by press, slide and let go on a choice; text selected from a box to outside the browser's window and let go there; the page's scroll bar dragged and let go, the mouse not moved (a browser with its scroll bars shown: start it without `--hide-scrollbars`); the mouse pressed on bare page, AWAY, let go there, BACK; and, in the Calendar's **+ Add** a holiday with its name and short name typed, that form's own date calendar opened and left.
- **EXPECTED:** the question comes at the first Escape the page is given; where the browser's own menu or list is open, that Escape closes it and the next one asks. Where the browser never told the page of the let-go, it may need one move of the mouse, never more.
- **DISPROVED BY:** an Escape that stays dead after a move; the row closed without asking; words lost.
- **RECORD:** for each, how many Escapes, and whether a move was needed.
- **DECIDES:** the scroll bar; the one let go while AWAY.

**K7. A finger that carries** · Saber · P, then L; the installed Chrome's own touch input
- **Carry by a finger, as the phone does it (a hold first where it needs one):** a note and a bar of the Inputs calendar; a person on the schedule; a row of the Board by its dots; a run of days on the Leave War; an event of the Tracker's chart.
- **Presses, each:** (a) CARRIED, then the touch taken away by the phone (`Input.dispatchTouchEvent`, `type: 'touchCancel'`, as a call does); a tap on bare page; (b) CARRIED, AWAY, BACK, the finger lifted; (c) the same carry, done whole. With calendar settings open and two boxes changed, once more: a note CARRIED by one finger while another taps the window's ✕.
- **EXPECTED:** (a), (b) PUT BACK, nothing saved, the chart with no unsaved change; (c) lands. The ✕ under the second finger asks nothing and closes nothing; with all fingers lifted it asks at the first tap.
- **DISPROVED BY:** an event left half-way; a note stuck on the screen; a page that no longer scrolls after it.
- **DECIDES:** each after (a); the ✕ after the lift.

**K8. A round of your own, about 10 minutes** · D and P
- At least four paths nobody wrote down: two at something carried that is still saved or still in the hand, two at an ordinary drag or key that no longer works after one was put back.
- **DECIDES:** whatever you found.
