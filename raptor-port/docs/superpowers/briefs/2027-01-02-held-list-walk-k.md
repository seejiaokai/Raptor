# Walk order k: ordinary presses and drags after the last mends

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?", with **Discard** and **Keep editing**. New: a press beside that card does nothing at all. The question stays, the page stands still, and only its own two buttons or Escape answer it. (In the live app a press beside it was **Keep editing** and moved the page, and the next quick press fell on whatever came under the finger.) No word, size or colour on screen was changed.

**You walk alone, and your report signs this build off or does not.** Two walkers have walked every drag and the question itself on the version before this one and found no fault. Since then its last code read was mended: a click is no longer refused where nothing had been picked up; the Tracker’s chart tells a tap that is over from a new act, and leaves a drag alone at Num Lock and its like; a pen or a finger taken away after the month turned under it is let go. So your part is the ORDINARY press and the ordinary drag in those places: each must do its work at the first try.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work; something lying over an answer, so that a person with no other way out is stuck; a question left standing where nobody can see it.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part k; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 79b75f9493645e1433c84254c52a5b44f3ee40ea`, check it out, print `git rev-parse HEAD`: it must be `79b75f9493645e1433c84254c52a5b44f3ee40ea`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The app's guards against a second quick press are timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: where this machine’s own rules allow installing a browser (if they do not, walk the phone sizes in the installed Chrome with touch, and say so), with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, `inputs-calendar.spec.ts`, `inputs-sans-calendar.spec.ts`, `leavewar.spec.ts`, `schedule-tab.spec.ts`, `board-layout.spec.ts`, `msq-s3-display-touch.spec.ts` (how a thing is dragged by mouse and by finger), and files whose name holds `inputs`, `input-` or `posting`. The last part of `msq-guard-discard.spec.ts`, from the words "THE QUESTION STAYS" on, is this job's own: stop reading there. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-723-held-k` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **4 scenarios, about 40 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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
- Known and filed, each older than this job: one Undo not putting back a drawn line of the Tracker’s chart whose end or bend was dragged; the Input window dragged to the screen’s foot and then closed, its OWN two answers out of sight (a press elsewhere closes them); the Inputs list’s "Default window" panel closing at a second finger’s press; a window dragged to the foot staying there after **Keep editing**; "Every Monday" behind the Calendar and its heading pressed again; a finger on Admin → Display’s colour slider beside the question; the note "Use this section order as the default for every day?" lying over an answer for some seconds.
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
8. The number of pictures, the branch, and as the very last line: `END: <done> of 4`.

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

**M1. The Leave War's days and months, press after press** · Saber (142's master admin) · D (real mouse), then P (touch)
- **Setup:** Leave War, VIEW: the period JAN - DEC 27. No window open. On P a window that has just opened ignores a finger's tap for about half a second, by ruling (D4790): wait 0.7 s after each window opens before you press in it, its ✕ too; a tap made sooner that does nothing is no fault.
- **Presses:** (a) six different empty days of different people, one after another, each once; each opens its day's window, closed by its ✕ before the next. (b) A day's window open half a second and more, a kind of leave that files at once pressed (for an admin it goes in and the window closes), then AT ONCE (within about 0.3 s) another person's day at least 100 pixels away, once. Three times. (c) The window open 0.7 s, the same leave button pressed twice fast, where a day stands behind the button. (d) A day pressed and held about 0.3 s, let go without moving (by a finger **Selected days** may open for that one day in place of the day's own window: either counts). (e) A run of days in one row dragged whole, then its window closed, then one day pressed once. (f) **Open for bidding**, a second after it opened: read which months are open; one closed month pressed once; then a run of three OTHER months, all closed, swept sideways, D by the mouse, P by one finger (a sweep begun on an open month closes what it passes, by ruling, D1169); then one more closed month pressed once. **Undo** each.
- **EXPECTED:** (a), (d): each day opens at its FIRST press. (b): the leave stands in the row and the other day opens at its first press. (c): the leave is filed once and NO window opens behind it (the second press of a fast double is meant to do nothing). (e): **Selected days** for the run, then the one day at its first press. (f): the month opens at its first press, the three open together, the last one at its first press; one Undo takes each back.
- **DISPROVED BY:** a press on a day or a month that does nothing (say how long after the press before it); a window that opens by itself; a month that turned and was not pressed or swept.
- **DECIDES:** (a) the last day; (b) each; (f) after the sweep, D and P.

**M2. The Tracker's chart, keys and quick fingers** · Saber · D (real mouse), then P (touch)
- **Setup:** Tracker, **Edit chart layout**, the tool that moves events; the chart saved. How an unsaved change is shown, noted first.
- **Presses, D:** (a) an event CARRIED and, still held, one key at a time pressed and let go: Shift, Control, Num Lock, Caps Lock; then moved on and let go. (b) An event CARRIED, and still held: Delete; let go. Then CARRIED, and **Save changes** reached by Tab and pressed with Enter; let go. (c) An event moved whole, one **Undo**. (d) Several events picked together and moved whole, one Undo.
- **Presses, P, twice: as the machine is, and slowed six times** (`Emulation.setCPUThrottlingRate`, rate 6; take it off after): (e) one event tapped, and at once (about 0.1 s) another pressed and dragged whole by the same finger; five times. (f) The same after a tap on empty chart. (g) An event dragged whole by a finger; a pinch on the chart; a swipe that slides it.
- **EXPECTED:** (a) the event goes on following and LANDS where it is let go. (b) The held event is back where it was BEFORE the key does its work, and letting go moves nothing; what Delete does to an event that was picked before, RECORD. Nothing half-way is saved. (c), (d) land, and one Undo each. (e), (f) the second event follows the finger and LANDS every time. (g) each as ever.
- **DISPROVED BY:** an event that stops following though the finger or the button is still down, but for (b); an event left half-way, on screen or after a reload; an Undo that takes back nothing.
- **DECIDES:** (a) after the let-go; (b) after the let-go and after a reload; (e) slowed.

**M3. A finger over the edge of the month** · Saber · P, then D by the mouse
- **Setup:** Inputs, the calendar, the month of today. A note on a day of it. Calendar settings (the gear) open, two boxes changed, not saved, moved to where the calendar's side edge is free; if the month cannot be reached beside it on P, close it first and say so.
- **Presses:** (a) the note CARRIED to the side edge and held there until the month turns; let go on a date of the new month. (b) P only: the same again, and after the month turned the touch taken away by the phone (`type: 'touchCancel'`); wait two seconds; then the ✕ of the settings, once. (c) A run of dates begun by a hold, carried to the edge until the month turns, let go; its window closed; then, on P, the same with the touch taken away. (d) **+ Input**, **Several people** on; read which faces are lit; a sweep begun on a face NOT lit, over three that are not lit, let go; one more that is not lit pressed once, at once (a sweep begun on a lit face takes people off, by ruling, D685).
- **EXPECTED:** (a) the note lands on that date; one Undo brings it back. (b) PUT BACK; the month does not go on turning by itself; the ✕ asks at the first press. (c) The run opens its window for the dates passed over; taken away, nothing opens and nothing turns. (d) The three picked stay, and the fourth is picked at its first press.
- **DISPROVED BY:** a month that turns with nothing held; a note stuck on the screen; the question that does not come after the let-go.
- **DECIDES:** (a) after the let-go; (b) two seconds after, and the question.

**M4. A round of your own, about 8 minutes** · D and P
- At least three paths nobody wrote down, each aimed at an ordinary press or drag that does nothing, is lost, or is done twice: on the schedule, the Scheduler Board or Quals as well.
- **DECIDES:** whatever you found.
