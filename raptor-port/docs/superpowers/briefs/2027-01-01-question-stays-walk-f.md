# Walk order f: a question that stays until it is answered, Admin → Users and the menus

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?", with **Discard** and **Keep editing**. New: a press beside that card does nothing at all. The question stays, the page stands still, and only its own two buttons or Escape answer it. (In the live app a press beside it was **Keep editing** and moved the page, and the next quick press fell on whatever came under the finger.) No word, size or colour on screen was changed.

**Two walkers walk at the same time, each blind to the other. You are the first, and your report signs this walk off or does not.** Your part: Admin → Users, where a stray press suspends, archives or deletes a person; the menus, the bell, Undo; and the everyday round.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work; something lying over an answer, so that a person with no other way out is stuck; a question left standing where nobody can see it.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part f; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 407861be12d49bddcc0a54f681f3ccd93b159685`, check it out, print `git rev-parse HEAD`: it must be `407861be12d49bddcc0a54f681f3ccd93b159685`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The app's guards against a second quick press are timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. The last part of `msq-guard-discard.spec.ts`, from the words "THE QUESTION STAYS" on, is this job's own: stop reading there. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-721-stays-f` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **10 scenarios, about 115 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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

**The rules walked here.** (1) **New, the owner's words made a rule (D4942): while "Discard what you typed?" is up, a press beside it does nothing. The question stays, the page does not move, nothing under the press is pressed, however many or quick the presses. Only "Discard", "Keep editing" or Escape answers it. The same wherever the app asks this question.** (2) **Keep editing**, and Escape, bring the form back into sight, the keys in the box typed in last, what he typed kept (D3413); they let go of a search or a tick that hides the row (D3492), close the menu or the list the question was asked from, and bring back the part he was in (D3442). **Discard** drops what was typed and does the one thing he had pressed. (3) A press on a question standing in front of this one is that question's; this one closes as **Keep editing** (D3292). (4) Every OTHER question card still closes on a press beside it, as its Cancel, pressing nothing (D3225): the Input window's "Close it and lose them?" and "Open the other input and lose them?" among them. (5) The agent's readings, not the owner's words: a swipe, the wheel or the scrollbar beside it still scrolls and a pinch still zooms a grid, the question staying up and IN REACH; with the **Filter** of Users open as well, the question wins and the panel stays open. Judge these as written here. (6) After an answer and a REST every button works at its first press, and no typed word is lost but by **Discard**, by **Cancel**, which never asks, by **Suspend** or **Archive** on a row with changes (filed), or in the next rule's case. (7) **The question comes only where TWO or more boxes of one form differ from what it opened with; a form with ONE box changed closes quietly and asks nothing, as ruled (D3349), and that is never a finding.** The Input window alone asks at one. So change two in every set-up, each to something OTHER than what it opened on. **A person who cannot get on is as bad as a press that acts unasked.**

**Accepted by the owner, never a finding (D4942):** the second quick press on **Keep editing** is ignored and a third is the person's own, whatever it then meets; so is a quick press after Escape, and a quick second press beside the Input window's own two questions.

## Your scenarios

**F1. Somebody who presses elsewhere to be rid of it** · Saber (142's master admin) · D
- **Setup:** one small change on Hex (142's member) saved first, so that **Undo** is lit. Admin → Users, Ranger's (142's member's) row open, his Role and his access to 149 changed, not saved; scrolled so that his **Save**, **Suspend**, **Archive** and **Delete** are in sight. RAISED by another name in sight.
- **Presses,** BESIDE, about 0.4 s apart, one each: bare page; the search box; **Undo**; the bell; another page's name; the name badge; **Logout**; Ranger's **Save**; **Archive**; **Suspend** THRICE; **Delete** THRICE; the right button on **Suspend**; the middle button on a name; a press held 1.5 s on **Archive**; the browser's own scroll bar. At once **Keep editing**. REST. **Save** once. **Undo** once, **Redo** once. Then the two changes again, the question again, two presses BESIDE, **Discard**.
- **EXPECTED:** STAYS after each (but for the scroll bar's own scroll). **Delete** never armed, its words "Delete". **Keep editing** answers at its first press, both changes as left. **Save** saves both at its first press; one **Undo** takes back the whole of it, one **Redo** brings it back. **Discard** lets the second draft go and does the one thing pressed.
- **TWIN:** **Suspend**, by **Keep editing**, REST, one press.
- **DISPROVED BY:** anything opened, armed, undone or saved before the answer; a button that needs two presses after it.
- **DECIDES:** after **Logout**; after **Delete** THRICE; after **Save**; after the reload.

**F2. A thumb on a phone** · Saber · P; the swipes in the installed Chrome by its touch input at P's size
- **Setup:** F1's row and its two changes, then back to the top of the list. RAISED by a name in the lower half of the screen.
- **Presses:** tap BESIDE TWICE. Swipe up hard beside it and tap BESIDE while the page still glides; swipe back. A finger held 1.5 s on a name, then on bare page. A tap 2 px inside the card's edge, one 2 px outside it. Two taps on the card's own words. A swipe begun on the card. Then the page swiped to its very end and back, a tap BESIDE at each end. **Discard**. REST. One tap on the first button of the row that opened.
- **EXPECTED:** the page scrolls, the question stays up and IN REACH at each end (rule 5); no tap opens, picks or presses anything; the taps on its words answer nothing. **Discard** answers at the first tap, and the FIRST PRESS AFTER works.
- **RECORD:** where the card stands once its name is scrolled far away; what comes under the finger if the card moves under it.
- **DISPROVED BY:** the card cut off or gone; an answer dead; a name opened by a tap in the glide.
- **DECIDES:** each end of the page; after **Discard**.

**F3. A slow page, his row hidden** · Saber · D and P's size, both in the installed Chrome, slowed by its own setting (`Emulation.setCPUThrottlingRate`) six times; once more unslowed on P
- **Setup:** F1's row. (a) A search typed that hides Ranger's row; RAISED by a name still listed. (b) The same with a tick of the **Filter** ("Filter · 1"), its panel shut. First rehearse, with **Keep editing**, where **Suspend**, **Archive** and **Delete** come to stand.
- **Presses:** BESIDE at those three spots as soon as the card shows: TWICE, THRICE, then six 90 ms apart, then every 0.2 to 0.3 s for 3 s, wandering over the three. **Keep editing**. Wait until his row has been in sight for 1 s; **Cancel** on his row (the same start once more: **Save**).
- **EXPECTED:** STAYS, his row still hidden, the search or the tick still there. **Keep editing** lets go of what hid him and shows his row, both changes kept (D3492). **Cancel**, and **Save**, work at their first press.
- **TWIN:** one press at **Suspend**'s spot after **Keep editing** and REST: it suspends him.
- **DISPROVED BY:** he is suspended, archived or deleted; the search cleared before an answer; the row not coming back.
- **DECIDES:** (a) and (b) after the last press; the row back; the TWIN.

**F4. Asked from the ☰ menu or the squadron list, and the phone turned** · Saber · P → L → P; the squadron list on D too
- **Setup:** Admin → Users, **+ Add a person**, callsign and initials typed, scrolled far down. RAISED in turn by (a) ☰, the number, 149; (b) ☰, **Quals**; (c) ☰, the way to the member view; (d) ☰, **Logout**; (e) the top bar's own squadron number (D, and P if it is there), 149.
- **Presses:** BESIDE: the dimmed page TWICE; ☰ itself; another line of the menu or the list; the menu's own ground. Turn the phone (a new screen size in the same page); within 0.3 s tap BESIDE TWICE, then look; turn back; tap BESIDE. Answer (a), (c) and (e) with **Keep editing** and type one more letter; (b) and (d) with **Discard**.
- **EXPECTED:** the menu or list and the question both stay, IN REACH in every position. **Keep editing** closes the menu or list (D3442), the form in sight, the letter in the box typed in last. **Discard** goes where he had pressed, once. ☰ and the squadron number open at the FIRST PRESS AFTER; the page scrolls.
- **DISPROVED BY:** the menu shut with the question gone or unseen; a page, view or squadron changed by a press BESIDE; a page that will not scroll after.
- **DECIDES:** each of the five doors once; each position of the phone.

**F5. A member's unfinished report, and his bell** · Saber, then Ranger (142's member) · P
- **Setup:** Saber files a meeting on a weekday still to come, with Ranger in it, and signs out. Ranger signs in: Help, a kind OTHER than the one it opens on chosen and a sentence typed for a report. (a) RAISED by ☰ → **Inputs**. (b) RAISED by the bell, then the line of that meeting.
- **Presses:** (a) BESIDE: a menu line held 2 s, a swipe to the left on the menu, the grey beside it TWICE; **Keep editing**; one more word typed. (b) BESIDE: another line or the list's own ground, **Mark all read** if it is there, the bell, **Send report** if in sight, TWICE each, and once more after 2 s. **Keep editing**. (b) again, **Discard**. Then back to Help: a report typed and sent.
- **EXPECTED:** (a), (b) STAYS, the menu or the list with it. **Keep editing**: the sentence whole, the word typed after it (D3442); the meeting not opened. **Discard**: that meeting opens, no report is sent. The last report is sent once.
- **DISPROVED BY:** another line opened; lines marked read by a press BESIDE; a report sent by one.
- **DECIDES:** a, b, after **Discard**.

**F6. By the keys, the Filter open as well** · Saber · D
- **Setup:** F1's row; the **Filter** opened, and by Tab to another page's name, Enter: both are up. Once more with the name badge as the door.
- **Presses:** BESIDE both panels TWICE; on a tick inside the **Filter**'s panel; on **Clear all**; on **Filter** itself; on **Suspend**. Tab five times, Shift+Tab. BESIDE again. Enter held for 1 s. The same start again: Escape once; then one press outside the **Filter**'s panel. The same start again: **Discard**.
- **EXPECTED:** the question in front and IN REACH, the panel open, no tick changed (rule 5). Tab stays on its two answers. The held Enter is one **Keep editing** and nothing more. Escape answers the question alone; the next press outside then shuts the panel only (D4812).
- **DISPROVED BY:** a tick changed; the keys lost from the answers; anything saved by the held Enter.
- **DECIDES:** after the press on **Suspend**; after Escape.

**F7. The wheel between quick clicks, and a press let go elsewhere** · Saber · D
- **Setup:** F1's row, RAISED by a name in the middle of the long list.
- **Presses:** (a) a click BESIDE, one notch of the wheel, a click at the same point, and so on, up and down, until an answer stands under the still pointer: stop there and do not click. (b) The wheel to the list's far end, BESIDE TWICE; to the top, BESIDE TWICE. (c) The mouse pressed BESIDE, let go on **Discard**. (d) Pressed on the card's own words, let go on another name, then on **Suspend**. (e) Pressed on **Discard**, let go BESIDE. (f) The window made half as wide, BESIDE TWICE. (g) Escape, REST, the same name once.
- **EXPECTED:** (a), (b), (f) the question stays, IN REACH. (c) a press begun beside it answers nothing. (d) nothing is opened or suspended. (e) nothing answered. (g) back to Ranger's row, both changes there; then the name asks again at once.
- **RECORD:** (a) how many notches bring an answer under the pointer. (d) whether the question is asked again or moves.
- **DISPROVED BY:** his words lost by (c) or (e); an answer off the edge or under the top bar.
- **DECIDES:** a, b at each end, c, d, f.

**F8. Undo is the thing waiting for an answer** · Saber · D and P
- **Setup:** Hex's sign-in name changed and saved; then his row open again with two boxes changed. RAISED by **Undo**.
- **Presses:** **Undo** again at 0.15 s, 0.6 s, 1 s and 2 s; **Redo**; Ctrl+Z (D); BESIDE TWICE. **Keep editing**. REST. **Undo**: the question again; BESIDE TWICE; **Discard**. REST. **Redo** once. Then the same on the Inputs page: an input added, opened again and its Remarks changed, **Undo** pressed at once while the note of the save still shows; each answer pressed once in its own turn.
- **EXPECTED:** one question, no step taken however often it is pressed. **Discard**: one step back; **Redo**: one forward. The note, where it lies over the card, never takes the answer's press: picture it.
- **RECORD:** whether the input's window asks this question at **Undo** or only shows what the input now is.
- **DISPROVED BY:** two steps gone; an answer covered and dead; typed words saved.
- **DECIDES:** the card with the note up; after **Discard**; after **Redo** and a reload.

**F9. The last press after a switch of page, person and squadron** · Saber, then Kestrel (149's only admin) · D, then P
- **Setup:** 142's Users, **+ Add a person**, callsign and initials typed.
- **Presses:** 149 picked; BESIDE THRICE; **Discard**. There a row opened at the first press and two boxes changed; the page **Inputs**; BESIDE THRICE; **Discard**; three different things pressed there. Help, a kind OTHER than the one it opens on, and words; **Logout**; BESIDE TWICE, once on **Send report**; **Discard**. Kestrel signs in: three different things at the first press; **+ Add a person** with a new callsign, initials, seat and CAT, RAISED by **Quals**; BESIDE at the two places where the question's answers stood last time; **Keep editing**; **Add person** once. Reload. Both squadrons' lists read.
- **EXPECTED:** each **Discard** does the one thing pressed, once. Nothing of a question, a draft or a dead press is carried over to the next page, person or squadron. Only the last person added exists, in 149.
- **DISPROVED BY:** an old draft or card met by Kestrel; a first press lost; a report sent.
- **DECIDES:** after each **Discard**; after the reload.

**F10. The plain round, then a round of your own** · Saber · D, the last two tasks on P
- **First, without `find-your-way.md` and at a person's own pace, one task after another:** start to give Ranger a new sign-in name and a view of 149; before saving, look at somebody else; change your mind and finish Ranger. Do it again and this time let it go. Start a new squadron (two boxes filled), then look at 149's row instead. Write a holiday (name and short name), close its window by mistake, get it back, save it. Write a new input with one remark, try to close it, think again, add it. Undo the last thing. On the phone: start to add a person (callsign and initials), try to look at 149, stay, finish.
- **EXPECTED:** every task can be finished; at each question it is plain what to do next; only what was saved is there after a reload.
- **RECORD:** how often you, as that person, pressed beside the question, and what you expected of it; anything hard to find.
- **Then** at least three paths no scenario above names, each aimed at a press that does something nobody meant, or a person who cannot get on.
- **DECIDES:** each task's end; the reload; whatever you found.
