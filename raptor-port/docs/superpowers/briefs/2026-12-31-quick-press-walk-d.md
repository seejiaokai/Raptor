# Walk order d: a pause after a press beside a question, Admin → Users

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?". A press beside the card is its **Keep editing**: the card goes, and the page or the window moves back to the form, so something else comes to stand under the finger. New: after such a press nothing else can be pressed until the person has stopped pressing for half a second. No word, size, colour or place on screen was changed.

**Two walkers walk at the same time, each blind to the other. You are the first, and your report signs this walk off or does not.** Your part: Admin → Users, where a stray press suspends, archives or deletes a person, and the everyday round.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed; a second press a little further off than any that was tried; a button that stays dead after a guard has done its work.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part d; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 2daa0a4826d452fa74982f0734e966110005f551`, check it out, print `git rev-parse HEAD`: it must be `2daa0a4826d452fa74982f0734e966110005f551`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The thing walked here is timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-710-pause-d` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

**The rules walked here.** (1) A press anywhere off a question card closes it as its safe answer and presses nothing (D3225). (2) **Keep editing** brings the form back into sight, the keys in the box typed in last, what he typed kept (D3413); it lets go of a search or a tick that hides the row (D3492), closes the menu or the list the question was asked from, and brings back the part of Admin he was in (D3442). (3) **New here, the owner's words made a rule (D4940): after a press beside "Discard what you typed?" closes it, nothing else can be pressed until the person has stopped pressing for half a second.** If the page is slow to move, the half second starts once it has moved. **Only the very thing that press landed on still works at once,** by any part of it, wherever it now stands. A press made sooner must be made again, **Save** too, and it starts the half second again. It holds wherever the next press lands: at the same point, 30 pixels off, at the page's other corner. (4) **Not covered (D4941):** a press on **Keep editing** itself: its second quick press is ignored, its third counts, as in the live app. Every other question card is as it was. (5) As built, not in the owner's words, so RECORD what you see and judge nothing on it: keys and typing do not wait; the browser's own scroll does not wait; Escape starts no wait. (6) After a REST every button works at its first press, and no typed word is lost. **A button left dead is as bad as one that acts unasked.**

**How long is half a second here.** Give every press's own time from your listener, not from your script's waits. A press meant to be too soon goes down no later than 0.40 s after the let-go before it, one meant to count no sooner than 0.65 s. What falls between is RECORDED, never judged.

**When a try is void.** Read what lies at the spot BEFORE B. If the very button, box or day a later press is meant to hit already lies under B, that button is the thing pressed first, a second press on it rightly acts (rule 3), and the try proves nothing: scroll the form out of sight, or choose another spot, and do it again. Only A4, A5 (a) and (b), and A7 (b) press the same thing twice on purpose.

**A1. The fault itself, everywhere under the finger** · Saber (142's master admin) · P, D and L
- **Setup:** Admin → Users, Ranger's (142's member's) row open, his Role and his access to 149 changed, not saved. Scroll to the top of the list (P and L: a finger's flick; D: the wheel). Raise: another person's name pressed.
- **Presses,** each line in a fresh raise, 80 to 150 ms apart:
  (a) PAIR THRICE at **Suspend**; (b) at **Archive**; (c) four at **Delete**;
  (d) B, then one press 30 px off that lands on **Suspend**; the same 100 px off, landing on another of the row's buttons; the same with B at the page's far corner, more than 300 px away;
  (e) five presses, each 20 px on from the last, across **Suspend**, **Archive** and **Delete**.
- **EXPECTED:** B closes the question and brings his row back, both changes as left. No later press does anything: nobody suspended, archived or deleted, **Delete** still reading "Delete" (D4940).
- **TWIN:** (a) and (b): B, REST, one press there: it acts. Worlds of their own.
- **DISPROVED BY:** any person changed; **Delete** armed; a box changed back.
- **DECIDES:** a, b, c, d (each distance), e; SNAP after a reload.

**A2. Slower, longer, and Save** · Saber · P and D
- **Setup:** A1's.

| Presses | EXPECTED |
|---|---|
| B, then three at 0.3 s on **Suspend** | nothing after B |
| B, then ten at 0.33 s, wandering over **Suspend**, **Archive**, **Delete**, **Save** | nothing, though the last falls more than 3 s after B |
| the ten again, REST, then **Suspend** once | that one press suspends him |
| B, **Save** at 0.3 s, **Save** at 0.3 s, REST, **Save** once | the early ones nothing; the last saves both changes, once |
| B, **Save** pressed at 0.3 s and HELD for 1.5 s, let go | nothing: it began too soon |
| that, REST, **Save** once; **Undo** once; reload | saved at the first press; one Undo takes back the whole of it |

- **DISPROVED BY:** anything done inside the wait; **Save** dead after a REST; two steps for one **Save**; one change missing after the reload.
- **DECIDES:** the ten, the held one, the last row before and after the reload.

**A3. A slow page** · Saber · P's size and D, both in the installed Chrome, slowed by its own setting (`Emulation.setCPUThrottlingRate`), four times, then six
- **Setup:** A1's, the search empty. Again with a search typed that hides Ranger's row before the question is raised.
- **Presses,** B each time on bare page or on a thing that is not pressed again: (a) B, then **Suspend**'s spot every 0.2 s for 2 s. (b) B, then one press about 0.1 s after a picture or your reading shows the row back in sight; the same at about 0.35 s. (c) B, one press at **Suspend**'s spot while the old page still shows. (d) B, wait until the row has been in sight for 1 s, one press.
- **EXPECTED:** (a), (b), (c) nothing (D4940: "If the page is slow to move, the half second starts once it has moved"). (d) it suspends him.
- **RECORD:** for each, B's let-go, the moment the row came into sight, the press.
- **DISPROVED BY:** he is suspended less than half a second after the row could be seen; the button dead 1 s after it.
- **DECIDES:** a, b, d.

**A4. The very thing pressed first** · Saber · P and D
- **Setup:** A1's two boxes. For (a) scroll only until Ranger's row is out of sight while the search box and **Filter** are pinned near the top.
- **Presses:** (a) B on **Filter**, then **Filter** again at 0.1 s, and again at 0.1 s. (b) B on **Filter**, then **+ Add a person** beside it at 0.1 s, REST, **+ Add a person** once. (c) B on the search box, then the search box at 0.1 s, a letter typed. (d) a tick set in the Filter so that his row is hidden ("Filter · 1"), the panel shut, another name pressed; B on **Filter · 1**, then the same button at 0.1 s. (e) B on a name in sight that Keep editing leaves in sight, then the same name at 0.1 s at its new place, then the name next to it at 0.1 s.
- **EXPECTED:** (a) the second opens its panel, the third shuts it (D3286). (b) the early one nothing, the late one opens the form or asks. (c) the box takes the keys, the letter stands there. (d) the button answers at once though its words have changed. (e) his name asks the question again at once; the name next to it does nothing.
- **DISPROVED BY:** the very thing pressed first dead to a second press; its neighbour pressed.
- **DECIDES:** a, b, d, e.

**A5. The question comes up again inside the wait** · Saber · P and D
- **Setup:** A1's, two names near each other in sight before and after.
- **Presses:** (a) B on a name, that name again at 0.1 s (the question is up again), then at 0.1 s a press on the new question's **Discard**, REST, **Keep editing** once. (b) the same, the press after the second question made beside it on **Suspend**'s spot, then once more there. (c) the name that raised the question pressed twice quickly, so that its second press falls beside or on the new card. (d) after B, REST, the question raised again, **Discard** once.
- **EXPECTED:** (a) the early **Discard** does nothing and his words stay (D4940); **Keep editing** answers at one press after the REST. (b) nobody suspended. (c) as in the live app: the question stays up, nothing answered. (d) his words go, the name opens.
- **DISPROVED BY:** his words lost by an early press; a question that will not be answered after a REST; two questions at once.
- **DECIDES:** a, b, d.

**A6. The open Filter and the question take turns** · Saber · P and D
- **Setup:** A1's, both boxes changed.
- **Presses:** (a) **Filter** open, a name outside its panel pressed (it only shuts the panel, D4812), 0.7 s, the name again (the question), B on bare page at **Suspend**'s spot, two quick presses there. (b) the same, but only 0.1 s between shutting the panel and a DIFFERENT name well away, which raises the question; wait 0.7 s; B, two quick presses at **Suspend**'s spot. (c) no question at all: **Filter** open, a press outside, at once a different control well away.
- **EXPECTED:** (a), (b) nobody suspended. (c) the second press acts: the Filter's own half second is for the same spot only (D4812).
- **RECORD:** (c) the button and the time.
- **DISPROVED BY:** a person changed; controls far from the Filter frozen in (c).
- **DECIDES:** a, b, c.

**A7. Undo, the bell, Logout and another part of Admin as the next press** · Saber · P and D
- **Setup:** first save one change on Ranger himself (his Role to Admin), then open his row again and change two of its boxes, not saved. An Undo of that save would close his form, so it asks.
- **Presses:** (a) B on bare page, **Undo** at 0.1 s, **Undo** at 0.3 s, REST, **Undo** once: the question comes; **Discard**. (b) B on the bell itself, the bell again at 0.1 s. (c) B on bare page, the bell at 0.1 s, **Logout** at 0.1 s (P: the ☰ at 0.1 s), REST, each once. (d) with his row changed, go to Admin's **Squadrons**, then press the squadron picker and 149: the question; B at the spot where **Archive** will stand once Users is back, two quick presses there, REST, **Squadrons** once.
- **EXPECTED:** (a) nothing undone inside the wait; after it one press on **Undo** asks "Discard what you typed?", and **Discard** takes back exactly one step, the saved Role (D3413). (b) the bell answers at once (D3286). (c) neither acts early. After the REST one press opens the bell; it is shut again; then one press on **Logout** asks "Discard what you typed?" (two boxes are changed), and he stays signed in until it is answered. (d) Users comes back with his box in sight (D3442), nobody archived, **Squadrons** opens at one press.
- **DISPROVED BY:** two steps undone; signed out; the arrows, the bell or a part's name dead after the REST.
- **DECIDES:** a, c, d.

**A8. Who waits, who was archived, the smaller forms of Admin** · Saber · P and D
- **Setup:** two people ASKED; two people archived. In (a), (b) and (c) the half-filled form is scrolled out of sight before the question is raised.
- **Presses:** (a) **Give access** open on the first, two of its boxes changed; the other's **Give access** pressed; PAIR THRICE at the place where a **Refuse** comes to stand. (b) an archived person's row, two boxes changed, another archived row pressed; two quick presses where **Restore …** comes. (c) **+ New squadron** with two boxes filled, another squadron's row pressed; two quick presses where a button comes. (d) **+ Add a person** with a new callsign, initials, seat and CAT filled, scrolled out of sight; the question raised by picking 149 (another person's row asks nothing here, and that is right); B, two quick presses where **Add** comes, REST, **Add** once.
- **EXPECTED:** nobody refused, restored, added or given anything inside the wait (D4940); after it one press does its one thing. (d) one person added, not two.
- **DISPROVED BY:** any of these done unasked; a request gone.
- **DECIDES:** a, b, c, d.

**A9. Fingers, and typing** · Saber · P's size in the installed Chrome by its touch input; (c) on P and D
- **Setup:** A1's.
- **Presses:** (a) first finger down beside the question and kept down; 0.7 s later a second finger on **Suspend**; both lift; one tap on **Suspend** 0.1 s on; REST; one tap. (b) B as a flick that becomes a scroll of 150 px, the finger kept moving 0.7 s, then lifted; a tap on a button in sight 0.1 s on; REST; the tap again. (c) his sign-in box typed in LAST in the setup: B, then at 0.2 s a press on another box of the row, then at once three letters typed.
- **EXPECTED:** (a) nothing until the REST, then the tap suspends him. (b) the early tap nothing, the late one acts.
- **RECORD (b):** whether the page scrolls under the finger.
- **RECORD (c):** into which box the letters go, exactly what each box then holds, and whether anything on screen tells him. No earlier word may be lost: if one is, that is a FAIL (rule 6).
- **DISPROVED BY:** a second finger pressing anything; a button dead after all fingers have been off for 0.7 s.
- **DECIDES:** a, b, c.

**A10. The plain round, then a round of your own** · Saber · D, then P · about 15 minutes
- **The plain round,** at your own pace, none of it told where to click, nothing here about the wait: Ranger's sign-in is changing and he is becoming an admin; halfway through you remember to look at another person; you decide to finish Ranger first, then look at the other one. Something you just saved was wrong: take it back. Put it right, sign out, sign in again and check all of it. Double-press once or twice where a person well might.
- **EXPECTED:** every task done. No press has to be made twice, but one that only closed a question or the open Filter (as it should), or one made before you had stopped pressing for half a second. Every word kept, or given up by your own **Discard**; what was saved is there after signing in again.
- **RECORD:** every press you had to repeat, with the time since the press before it.
- **A round of your own:** at least three paths no scenario above names, each aimed at a quick press doing something nobody meant, or at a press that ought to act and does not. Write for each: why you thought of it, the presses, what came.
- **DECIDES:** the end of each task; whatever you found.
