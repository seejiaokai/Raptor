# Walk order e: a pause after a press beside a question, every other page

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?". A press beside the card is its **Keep editing**: the card goes, and the page or the window moves back to the form, so something else comes to stand under the finger. New: after such a press nothing else can be pressed until the person has stopped pressing for half a second. No word, size, colour or place on screen was changed.

**Two walkers walk at the same time, each blind to the other. You are the second: you break it.** The first signs the walk off, not you. Your part: the Leave War, the menus, Inputs and the other pages; bad moments, the last press after a switch, two fingers, what was saved.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part e; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 2daa0a4826d452fa74982f0734e966110005f551`, check it out, print `git rev-parse HEAD`: it must be `2daa0a4826d452fa74982f0734e966110005f551`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The thing walked here is timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-710-pause-e` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **10 scenarios, about 125 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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
- Known and left, each filed: three quick presses ON **Keep editing** itself, the third pressing what stands there; another control within 8 px of the question's edge needing one press more; an armed **Delete** staying armed; **Suspend** or **Archive** on a row with changes dropping them without asking; Admin → Data's forms and "Default window", hidden behind another part when the question came, not brought back; a question raised by the keys standing behind the schedule's Input pop-up; on a phone, other popups of the app handing one tap to what they covered; "Undo" double-tapped on a phone pressing Redo.
- The open **Filter** of Admin → Users has a rule of its own (D4812): a press outside its panel only shuts it, and for half a second a press at the same spot presses nothing.
- What only the iPhone's own keyboard does as it rises after **Keep editing**: name it as not looked at.

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a scenario: number, D and P apart, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A scenario with one failed line is FAIL: name the line.
3. **One table of every PAIR, TWICE, THRICE and QUICK:** the button, the size, the milliseconds between the presses, what stood under the finger before the first and after it, what each later press did, whose record changed, and what its TWIN did.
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
- **Leave War:** a day `[data-testid="cell-<id>-<date>"]`, a month `[data-testid="month-JAN"]`, the one-day window `[data-testid="bid-picker"]`, its Remarks `[data-testid="bid-remarks"]`, its ✕ `[data-sheet-x]` in it, a leave button `[data-testid="bid-LL"]`; OIL `[data-testid="oil-tracker"]`, an award `[data-testid^="oil-entry-"]`, its reason `oil-edit-reason`, given by `oil-edit-given`; Approvals `[data-testid="lw-tab-approvals"]`. The machine's date is at the very end of 2026: an admin may work on days already past; a member's bid needs a day still to come, in the VIEW period JAN - DEC 27.

## The world and the short forms

**The demo as it stands.** 142 has about 60 people, in one list by callsign: Ace first, Zulu last. 149 has ten, under the closed heading "▸ 149 · …" at the foot of 142's Users. Nobody waits for access and nobody is archived. There are only these two squadrons.

- **PICK <squadron>** = the number at the top left, then the squadron (on a phone in the ☰ menu).
- **ASKED <callsign>** = somebody signs in with a new name, the callsign in small letters, asks to join 142 (callsign, initials, seat, CAT, **Request access**) and signs out. New callsigns that are free: Finch, Lark, Swift, Magpie, Nova. The first who asked stands first.
- **TWICE** = two presses of the same kind at the same point, nothing scrolled between them, the second going down 60 to 180 ms after the first is let go. D: mouse down, up, about 100 ms, down, up, the second with `clickCount: 2`. P: two real taps. **Prove each one:** a listener added in an init script, before the page's own, on the window in its capture phase, that only writes down each `pointerdown`, `pointerup` and `click` with its time, its place and what it met. The second press not heard, or heard more than 250 ms after the first was let go: throw that try away and do it again. It is never a result.
- **THRICE** = three such presses, each 60 to 180 ms after the one before is let go. **QUICK** = one press going down 60 to 250 ms after the closing press is let go, at the place the scenario names.
- **UNDER** = what stands at that point after the first press: read by `elementFromPoint`, never pressed. **A try counts only where something that can be pressed stands there at the second press.** Blank ground proves nothing, unless the scenario asks for bare ground.
- **SNAP** = your script's reading of the whole page, before and after: every person's name, the line under it, his dots, his role, the group he stands in; every waiting request; the squadron picked; the open row and what its boxes hold. Every heading is opened for it and put back. **The difference between two SNAPs is the whole of what the presses did:** it must be the one change meant, his alone. After the reload once more.
- **LATE** = one press at the same point 0.7 to 0.9 s after the last press before it was let go.
- **REST** = 0.7 to 0.9 s with nothing pressed, no finger on the glass.
- **B** = the one press beside the question that closes it. Every time in a scenario runs from the let-go of one press to the going down of the next.
- **A question is RAISED** by the press the scenario names; then wait 0.7 s, so that the press that raised it cannot count.
- **PAIR TWICE at <button>** (or THRICE) = the heart of this walk. (1) Rehearse: raise the question, press once beside it far from everything, read where <button> comes to stand. (2) Put the page back at the very same scroll, raise the question the same way. (3) Prove two things or the try is void: that spot is NOT on the card now, and what lies there now is written down. (4) TWICE (or THRICE) at that spot, by its coordinates, never by the button's name, nothing scrolled between. (5) UNDER: the button did come there. (6) SNAP.
- **A RUN** = the first press beside the question, then the others the scenario names, each at its own place, 80 to 150 ms after the let-go before it unless it says otherwise, nothing scrolled between; rehearse, prove and SNAP as in PAIR.
- **TWIN** = the proof that the spot was dangerous: the same start, one press beside the question at that spot, then LATE there: now the button must do its own thing. A PAIR whose TWIN does nothing proves nothing. Do each TWIN last, or in a world of its own.
- **For TWICE, THRICE and PAIR here the first press is the one BESIDE the question;** the second and third follow it, 60 to 180 ms after each let-go.

## Your scenarios

**The rules walked here.** (1) A press anywhere off a question card closes it as its safe answer and presses nothing (D3225). (2) **Keep editing** brings the form back into sight, the keys in the box typed in last, what he typed kept (D3413); it closes the menu or the list the question was asked from, and brings back the part he was in (D3442). (3) **New here, the owner's words made a rule (D4940): after a press beside "Discard what you typed?" closes it, nothing else can be pressed until the person has stopped pressing for half a second.** If the page is slow to move, the half second starts once it has moved. **Only the very thing that press landed on still works at once,** by any part of it, wherever it now stands: a day of the Leave War's grid, its letters and its bare edge alike, is one thing; so is a name or a closed award of the OIL tracker; an award open for editing is not: its **Save** and **Delete** are things of their own. A press made sooner must be made again, and it starts the half second again. It holds wherever the app asks this question and wherever the next press lands. (4) **Not covered (D4941), and as in the live app:** the Input window's "Close it and lose them?" and "Open the other input and lose them?"; a press on **Keep editing** itself, whose second quick press is ignored and whose third counts. Every other question card is as it was: a quick second press beside it is an ordinary press (D3286). (5) As built, not in the owner's words, so RECORD what you see and judge nothing on it: keys and typing do not wait; the browser's own scroll and a pinch of the Leave War's grid do not wait; Escape starts no wait. (6) After a REST every button works at its first press, and no typed word is lost. **A button left dead is as bad as one that acts unasked.**

**How long is half a second here.** Give every press's own time from your listener, not from your script's waits. A press meant to be too soon goes down no later than 0.40 s after the let-go before it, one meant to count no sooner than 0.65 s. What falls between is RECORDED, never judged.

**When a try is void.** Read what lies at the spot BEFORE B. If the very button, box or day a later press is meant to hit already lies under B, that button is the thing pressed first, a second press on it rightly acts (rule 3), and the try proves nothing: scroll the form out of sight, or choose another spot, and do it again. Only B2 (a), B3 (b), B5 (b) and (c), and B6 (c) press the same thing twice on purpose.

**The Leave War's own half second (D4790):** on a phone a window that has just come up ignores a finger's tap for about half a second. It is live already and not this job's: allow for it before you call a press dead.

**B1. The Leave War's one-day window** · Saber (142's master admin) · P, L and D
- **Setup:** the Leave War, a day already past in JAN - DEC 26 on a person's row; its window open, its Duration changed to AM and Remarks typed; the window made long enough to scroll (documents added, or **Grant OIL** open: about a dozen on P, twenty on D) and Remarks scrolled out of sight, so that Keep editing moves what lies under the finger.
- **Presses:** (a) its ✕ raises the question; B on the dimmed page beside the window, then two quick presses, 30 and 100 px apart, where days of the grid lie. (b) B inside the window at the spot where **LL** or **OL** comes to stand, then two quick presses there, then REST and one press. (c) three at 0.3 s at that button.
- **EXPECTED:** the words kept, no leave placed and no other day opened inside the wait. After the REST one press places one leave; one **Undo** takes it off.
- **RECORD (a):** the dimmed layer is one thing, so a quick press on it is heard and may ask the question again: say what a person sees.
- **DISPROVED BY:** any bid or leave changed inside the wait; the window gone with his words.
- **DECIDES:** a, b, and b after a reload.

**B2. Selected days, a day of the grid, and a pinch** · Saber · P, L and D; the pinch and the hold in the installed Chrome by its touch input
- **Setup:** several days of one row picked so that the panel for picked days is up, two of its boxes changed, a day with letters on it in sight behind.
- **Presses:** (a) the panel's ✕ raises the question. B on a day's letters, the bare edge of that same day at 0.1 s; again with B on the edge and then the letters. (b) B on a day, then the day NEXT to it at 0.1 s, REST, that next day once. (c) two fingers put down beside the question, spread, lifted; then with one finger a hold on a day to pick days, 1 s later. (d) B, then two fingers put down at 0.1 s, spread, lifted; the same hold after.
- **EXPECTED:** (a) the same day answers at once, by either part (D3286): with two boxes changed, its answer is the question again. (b) the early press nothing; the late one answers, with the question again. (c), (d) no leave filed, no days picked by the two fingers; the grid comes to rest at its size, neither stretched nor stuck, and the hold picks days at the first try.
- **DISPROVED BY:** letters and edge treated as two days; another man's day opened; the grid left stretched.
- **DECIDES:** a, b, c, d.

**B3. The OIL tracker** · Saber · P and D
- **Setup:** Leave War → OIL. Give one person two awards by hand, with different reasons. OIL is earned leave.
- **Presses:** (a) the first award opened, its reason and its amount changed, another award or a name pressed: the question. B on the open award's own Reason box, then its **Delete** at 0.1 s, its **Save** at 0.1 s, REST, **Save** once. (b) a name picked and a reason typed in the bar that credits OIL; an award pressed, or the tracker's own ✕, raises the question (that bar has no ✕ of its own). B on ANOTHER name, that name again at 0.1 s, the name below it at 0.1 s. (c) B on bare ground, two quick presses where an award's **Delete** or **Save** stands.
- **EXPECTED:** (a) neither **Delete** nor **Save** answers inside the wait, not even an armed look; one **Save** after it. (b) the very name pressed first answers at once; the name below does nothing. (c) nothing.
- **DISPROVED BY:** an award deleted, armed, saved or given to the wrong person; two credits for one press.
- **DECIDES:** a, b, c; the balances after a reload.

**B4. Asked from the ☰ menu or the squadron picker** · Saber · P, L; D for the picker and the bell
- **Setup:** Admin → Users, Ranger's (142's member's) row with two boxes changed, scrolled out of sight.
- **Presses,** the question raised in turn by a page's name in the ☰ menu, by the squadron's number then 149, by the way to the member view, by **Logout**: (a) B on another line of the menu, then two quick presses where the menu's lines were. (b) B on the dimmed page beside the menu, then two quick presses there. (c) B, then ☰ at 0.2 s, REST, ☰ once. (d) on D from the bell: a line of the bell that leads elsewhere raises the question; B on another line, two quick presses there, REST, the bell once.
- **EXPECTED:** the menu or list closes, his row is in sight and stays in sight, both changes kept (D3442). Nobody suspended, no page, view or squadron changed, nobody signed out. ☰ and the bell open at one press after the REST.
- **DISPROVED BY:** any of those; the page jumping away after the row was shown.
- **DECIDES:** each of the four doors once; b; d.

**B5. The Input window: the question that waits and the two that do not** · Saber on D, Ranger on P
- **Setup:** an input of several people, opened on the Inputs page; Remarks typed. On D do (b) once more with the same input opened from Edit Schedule, where its window is a pop-up with its own dimmed surround.
- **Presses:** (a) "Discard what you typed?" by picking 149 or by **Logout**: B, two quick presses where a person's puck, a date or **Save** comes, REST, one ordinary press. (b) its ✕: "Close it and lose them?": one press beside it on a button or box that does not move, that same place again at 0.1 s. (c) (a)'s B, REST, then (b). (d) three quick presses ON **Keep editing** of "Discard what you typed?", at a place where nothing dangerous comes.
- **EXPECTED:** (a) nothing inside the wait. (b) the second press is an ordinary one at once: no wait here (D4941). (c) the same as (b). (d) the second does nothing, the third is an ordinary press (D4941).
- **DISPROVED BY:** a wait after the Input window's own questions; a person or a date changed in (a).
- **DECIDES:** a, b, c, d.

**B6. Drags, holds and the right button inside the wait** · Saber · D
- **Setup for (b), (c), (e):** the Inputs page, the calendar; an input's window open and changed; the question raised by picking 149. **For (a) and (d):** the Calendar window with its **Add a holiday** form (name and a date typed), left open and moved aside while you go to Edit Schedule; the question raised by **Logout**. If that window does not stay up over Edit Schedule, or no question comes, write how far you got and NOT DONE for (a) and (d).
- **Presses:** (a) B on bare page, at 0.15 s a drag of a puck to another seat; REST; the drag again; **Undo**. (b) B on bare page, at 0.15 s a drag of the window by its title; REST; again. (c) B ON the window's title, at 0.15 s a drag begun on that same title, let go over a button. (d) B with the RIGHT button, at 0.15 s the left button on a puck. (e) B, then the wheel at once.
- **EXPECTED:** (a), (b) nothing moves early, each moves at the first try after the REST. (c) the window follows (the very thing pressed first), stops where the mouse is let go, and the button is not pressed. (d) nothing. (e) RECORD whether the page scrolls.
- **DISPROVED BY:** a puck stuck to the pointer or left faded; a window that goes on following; a drag that needs two tries.
- **DECIDES:** a, b, c.

**B7. The Tracker** · Saber · P and D
- **Setup:** the Tracker, a student with a course; an event opened, **Edit details**, two boxes changed.
- **Presses:** (a) Escape on D, a tap on the dark surround on P, raises the question. The surround covers the chart and stays. B on the dark surround, two quick presses there. Raised again: B inside the window on a box or its bare ground, **Save** at 0.1 s, **Save** at 0.1 s, REST, **Save** once; **Undo**. (b) the flex settings with two values changed, its ✕; B, two quick presses where its buttons come. (c) **Show All**, a row's editor with two boxes changed, another row's **Edit**; B, two quick presses where **Save** or another row's **Edit** comes.
- **RECORD (a):** the surround is one thing, so a quick press on it is heard and may ask the question again: say what a person sees.
- **EXPECTED:** nothing marked, saved or undone inside the wait. (a) the early **Save** nothing, the late one saves both boxes, once.
- **DISPROVED BY:** a mark set or an event moved; the chart sliding with the pointer; a control dead after the REST.
- **DECIDES:** a, b, c.

**B8. A member on his phone** · Ranger · P
- **Presses:** (a) Help: a kind chosen and a few words typed for a report, then ☰ and another page: the question. B, two quick presses where **Send report** comes, REST, **Send report** once. (b) the Leave War, VIEW period JAN - DEC 27, his own row, a day where he may bid: AM and Remarks, the window long enough to scroll and Remarks out of sight as in B1; ✕; B on something else, two quick presses where a leave kind comes, REST, one press; **Undo**.
- **EXPECTED:** no report and no bid inside the wait; one report, one bid after it.
- **DISPROVED BY:** a report sent early or twice; a bid nobody meant.
- **DECIDES:** a, b.

**B9. The doors people seldom use** · Saber · D, and P where there is time · one PAIR TWICE each, no more
- **The doors:** Inputs' **Default window** (both boxes changed); the Calendar's **Add a holiday** form (name and date), left by another heading or its ✕; a settings window of the Inputs or the SANS calendar (two values); Admin → Data's **Edit history** (a period and a date), left by another page; the Leave War's event window (name and date); its **Required** figures or its counters (two values).
- **Presses:** two changes, a way out that asks, B, one quick press on a button that stands or comes to stand near, REST, that button once. **Never finish a clear of the history.**
- **EXPECTED:** the form in sight with both changes; the early press nothing, the late one acts (D4940: wherever the app asks this question).
- **RECORD:** any way out that loses two changes without asking.
- **DISPROVED BY:** a door where the early press acts; a door where the late one does not.
- **DECIDES:** one picture a door, after the early press.

**B10. The last press after a switch, then a round of your own** · Saber, then Ranger · P, then D · about 15 minutes
- **Setup:** Admin → Users, Ranger's row with two boxes changed; the question raised by another name.
- **Presses:** (a) B, REST, go to another page by one press (the question again: **Discard**), and there press three different things at a person's own pace. (b) B, then nothing for 1 s, then **Logout**, **Discard**, sign in as Ranger, and press three things. (c) B, REST, pick 149, **Discard**, press three things there.
- **EXPECTED:** every one of those presses acts at the first try: nothing of the wait is left on another page, for another person or in another squadron.
- **A round of your own:** at least three paths no scenario above names, each aimed at a quick press doing something nobody meant, or at a press that ought to act and does not. Write for each: why you thought of it, the presses, what came.
- **DECIDES:** a, b, c; whatever you found.
