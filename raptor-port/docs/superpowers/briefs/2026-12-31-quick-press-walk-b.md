# Walk order b: the windows that float, bad data, and what is saved

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?" (the Input window has two of its own, "Close it and lose them?" and "Open the other input and lose them?"). A press beside the card is its **Keep editing**: the card goes, and the page or the window moves back to the form. What a quick second or third press at that same spot does was changed, in code every such card shares. No word, size, colour or place on screen was changed.

**You are the second of two walkers. The other one walks Admin → Users and signs off. You make bad data appear, press the last button after a switch, and check what was saved, not only the screen.**

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part b; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin ca9d3513394a9f35e9f9c77646dc285a6371af68`, check it out, print `git rev-parse HEAD`: it must be `ca9d3513394a9f35e9f9c77646dc285a6371af68`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The thing walked here is timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. **Not before B1 is done:** B1 is the plain-user round, which finds its own way.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-697-card-b` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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

- **11 scenarios, about 120 minutes** (an estimate), in the order they stand. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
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
8. The number of pictures, the branch, and as the very last line: `END: <done> of 11`.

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
- **LATE** = one press at the same point 0.7 to 0.9 s after the first was let go.
- **A question is RAISED** by the press the scenario names; then wait 0.7 s, so that the press that raised it cannot count.
- **PAIR TWICE at <button>** (or THRICE) = the heart of this walk. (1) Rehearse: raise the question, press once beside it far from everything, read where <button> comes to stand. (2) Put the page back at the very same scroll, raise the question the same way. (3) Prove two things or the try is void: that spot is NOT on the card now, and what lies there now is written down. (4) TWICE (or THRICE) at that spot, by its coordinates, never by the button's name, nothing scrolled between. (5) UNDER: the button did come there. (6) SNAP.
- **TWIN** = the proof that the spot was dangerous: the same start, one press beside the question at that spot, then LATE there: now the button must do its own thing. A PAIR whose TWIN does nothing proves nothing. Do each TWIN last, or in a world of its own.
- **For TWICE, THRICE and PAIR here the first press is the one BESIDE the question;** the second and third follow it, 60 to 180 ms after each let-go.

## Your scenarios

**The rules walked here.** (1) A press anywhere off a question card closes it as its safe answer and presses nothing (D3225). In the owner's words: a press off it "that lands on another control only closes the card: that control is not pressed, and a second press on it is an ordinary press — in an input's window too, where a press on a text box closes the card and a second press puts the cursor in" (D3286). (2) **Keep editing** brings the form back into sight, the keys in the box typed in last, what he typed kept (D3349, D3413); it lets go of a search or a tick that hides the row (D3492), closes the menu or the list the question was asked from, and brings back the part of Admin he was in (D3442). (3) **New here:** after a press beside "Discard what you typed?" or either of the Input window's two questions, for half a second from the let-go, or from when the page can be seen to have moved if that is later, a press at that spot (within 24 px, the same kind of pointer, the same button) presses nothing that CAME there or that the card covered; a third press no more than a second. What stands there UNMOVED is pressed. The very control pressed first is pressed wherever it still lies under the finger, moved or not, whatever it now says. A key pressed in between ends it; a press elsewhere is its own. (4) The other question cards move nothing and are as they were.

**B1. The plain-user round, first, without the guide** · Ranger on P, Saber on D · about 12 minutes
- **Presses:** find your own way, at a person's speed. (1) Inputs: file a leave with no document; file a course; open each, change one box, **Save**. (2) ✕ after one change: **Keep editing**, then "Discard and close"; Escape (D); **Cancel**. (3) D: a meeting for three people; its people changed; a person taken off; delete it; **Undo**. P: the member's own meeting, **Take me out** where offered. (4) an input open with one change, another input pressed behind it: each answer. (5) a date on the calendar, **+ Input**, another date pressed behind the window. (6) Look elsewhere: the list, the calendar, the opened day, the schedule's week; reload.
- **EXPECTED:** each press does one thing at the first try; what the window says, what is lit behind it and what stands after a reload agree. **Cancel** never asks. Press beside a question closes it and presses nothing; the next is ordinary (D3225, D3286).
- **RECORD:** every press made twice; every control hard to find; each question's words, whole.
- **DECIDES:** the end of (2), (3), (4), (6).

**B2. The Leave War's one-day window: a tap on bare ground, and on what comes** · Saber · P and L, then D
- **Setup:** the Leave War, the VIEW period JAN - DEC 26, a day that holds a waiting bid (Static's, 8 January, waits in the demo; look). Its window opened; **"Pick a range" pressed and a range really picked,** from that day to a later one (its calendar also makes the window tall); THEN Remarks typed; the window scrolled until Remarks is out of sight. (Without a range, Remarks on a waiting bid's own day is that bid's own box: it saves itself, counts for nothing, and the ✕ closes unasked with the remark kept. That is right, no fault.) Raise: its ✕; if no question comes, the setup is not made yet. If the window will not scroll at a size, say so and go to the next size.
- **Presses:** (a) PAIR TWICE at **Refuse**, at **Approve**, at a leave button (LL) and at **Delete** where they come, a world each. (b) **THE GROUND, the heart of this scenario:** press the window's own bare ground beside the question, at a place where after the scroll a **Refuse**, an **Approve** or a leave button lies 3 to 12 px away, not under the finger. TWICE there, three tries on each of three such places. (c) THRICE: the ground, the ground, then QUICK the button itself, within 20 px. (d) an empty day's window, Remarks and one more box changed: the same ground, a leave button beside it. (e) the raising ✕ TWICE; the day behind the window TWICE.
- **EXPECTED:** the bid as it was, no leave placed, the words still in Remarks, the keys there, Remarks in sight, the page and the grid behind not moved (D3413). (e) the ✕ raises it again at the second press; so does the day, if it still lies under the finger.
- **RECORD, for each try of (b):** what lies under the finger before and after, the distance to the nearest button, and what the browser's click landed on.
- **TWIN:** one LATE on the button itself.
- **DISPROVED BY:** a bid approved, refused or deleted; a leave on the day.
- **DECIDES:** a, b, c, with the day's cell, Approvals and Inputs after the reload.

**B3. The Input window: its ✕, and another input asked for over it** · Ranger on P, Saber on D; on L (a) alone
- **Setup:** two inputs with titles and long Remarks. The first opened, Remarks changed, the window's body scrolled so that Remarks is out of sight.
- **Presses:** (a) ✕: PAIR TWICE where a date, a type or a person will come. (b) TWICE on the ✕ itself. (c) a scroll so small that the box you press stays under the finger, moved 5 to 20 px: TWICE on that text box, then type a word. (d) another input pressed behind the window (D; on P where it can be reached): the question; TWICE on that same input; on a third input; on a spot the window will cover; on another date of the calendar. (e) then **Cancel**, open it again; anew, **Save**.
- **EXPECTED:** the first press only closes the question, the words kept. What came is not picked. (b) it asks again. (c) the second press puts the cursor in that box and the word arrives there (D3286). (d) the same input asks again; what the window brought there is not pressed; the window still says whose input it holds. (e) after **Cancel** nothing is changed; after **Save** Remarks alone.
- **TWIN:** (a) LATE picks it.
- **DISPROVED BY:** a date, type or person changed; a word typed into another box; the other input opened.
- **DECIDES:** a, c, d.

**B4. The Input pop-up over the schedule, and a question in front of a question** · Saber · P and D
- **Presses:** (a) Edit Schedule, an input opened from it, one change; the grey surround raises the question; the surround TWICE. (b) D, by the keys: Tab to **Logout** and to the squadron number behind the pop-up, Enter. (c) an input that is work on a coming Saturday, all filled; ✕; with the question up reach **Add** by the keys (D) or press it twice, 1 s apart: the OIL question (OIL: time off earned); its first answer once.
- **EXPECTED:** (a) the first press closes the question, the second raises it again; the schedule behind unchanged. (c) the first press on the OIL question picks its answer (D3287, D3292).
- **RECORD:** (b) whether the question stands in front of the pop-up (known, not a finding if not); where it can be reached, TWICE beside it over a seat of the schedule: the seat must not change.
- **DECIDES:** a, c.

**B5. A settings window under the Calendar, and the holiday windows** · Saber · P and D
- **Setup:** (a) Inputs, SANS, its settings (the gear), two boxes changed, "Calendar…" pressed so that the Calendar stands over it. (b) the same with the Inputs settings and its tick for members. (c) the Calendar, a holiday opened, two boxes changed, its body scrolled.
- **Presses:** (a), (b) another squadron picked (P: in ☰) raises it: PAIR TWICE on the Calendar where the settings' **Save** or tick will come. (c) its ✕, then another heading: PAIR TWICE where **Delete** or **Save** comes. Then close each window by ✕, by Escape (D) and by **Cancel**.
- **EXPECTED:** the window he typed in stands in front, its boxes as typed; nothing saved, ticked or deleted; still 142.
- **TWIN:** (a) LATE on **Save**.
- **DISPROVED BY:** a setting, a holiday or a squadron changed.
- **DECIDES:** a, c, after the reload.

**B6. The OIL tracker and the days dragged** · Saber · D, then P
- **Setup:** Leave War, OIL. The demo holds several awards.
- **Presses:** (a) an award opened, its reason and "given by" changed, the list scrolled far; another award raises it; PAIR TWICE where a third award, or the editor's **Save** or **Delete**, will come. "Edit…" on the same award, then TWICE there. (b) a person picked and a reason typed in the credit bar; an award pressed; TWICE beside, on a name. (c) a day that holds two awards (make the second) and an approved leave: its list, the first award's editor changed in two boxes. The other award's "Edit…" raises it: PAIR TWICE at **Delete** and at **Save**. **Delete** on the other award is a spot to PAIR at, never the press that raises the question: it loses nothing typed, so it asks nothing and deletes at once. In a fresh world press the leave's own **Move**. (d) several EMPTY days of ONE person dragged: Remarks and AM; another day raises it (over days that hold leave or a bid the remark is kept and the window closes unasked, rightly); that day TWICE; then PAIR at a spot of the window that scrolled.
- **EXPECTED:** every balance and award as it was, no leave placed, the typing kept (D3413, D3613). (d) that day asks again.
- **RECORD:** (c) whether the leave's **Move** raises the question; (d) whether the other day does.
- **TWIN:** (c) LATE on **Delete** takes that award away, last.
- **DISPROVED BY:** an award changed, moved or gone by a PAIR; a balance different after the reload of a PAIR's world.
- **DECIDES:** a, c, d.

**B7. Undo, Redo, and a question whose form has gone** · Saber · P and D
- **Setup:** Ranger's sign-in renamed and saved. His row again, two boxes, scrolled away. Undo raises the question.
- **Presses:** (a) PAIR TWICE at **Suspend**. (b) Undo itself TWICE. (c) **Discard** once, and QUICK a press where the row stood. The same from Redo. (d) an input filed, its window open and changed, Undo: one press beside the question; then at once Undo again and **Discard**, so that the window goes by a road other than its ✕; then QUICK a press elsewhere on the page.
- **EXPECTED:** (a) nothing. (b) the first closes it, the second raises it again; no step taken. (c) one step, never two, as its note says. (d) one step; the press elsewhere is heard.
- **RECORD:** (c) what the quick press did: it must open or change nobody unseen.
- **DISPROVED BY:** two steps; a step taken on **Keep editing**; a dead press in (d).
- **DECIDES:** a, b, c, after the reload.

**B8. Bad data: a button left waiting for its second press, then a switch** · Saber · P and D
- **Setup:** two real changes on the schedule first, so there is a history.
- **Presses:** (a) Admin → Data: "Edit history", a date range that holds today, "Clear edit history…" once ("Tap again to clear …"); a date range in "Old clutter" too; scroll until its boxes are out of sight; a page's name (P: ☰) raises the question; PAIR TWICE at the armed button; a fresh world, not armed, THRICE. (b) Ranger's **Delete** armed, two boxes changed; then ONE of these, a world each: Squadrons and back; 149 and back; the member view and back; whatever is asked answered first by a press beside it, then raised again and answered **Discard**. Open his row again if it is shut. READ the button's words. Then one press on it.
- **EXPECTED:** (a) the entries still there: Changes, **Everything**, after the reload. (b) a button that reads "Delete" deletes nobody at one press. One that still reads "Tap again to delete …" deletes him at that press: known, RECORD it, never a FAIL.
- **RECORD:** the button's words after each switch (D4416 is ruled and not built).
- **TWIN:** (a) LATE clears them, in a throwaway world, last.
- **DISPROVED BY:** entries gone; Ranger gone by one press on a button that read "Delete".
- **DECIDES:** a, b.

**B9. The question's own answers, and the questions that move nothing** · Saber, then Ranger · P and D
- **Presses:** (a) "Discard what you typed?" from another name: **Keep editing** TWICE, then THRICE; **Discard** TWICE. The Input window's two questions: each answer TWICE. (b) with each of the three up (D): Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z; Escape, then QUICK a press at a button. (c) the input window's **Delete** on a meeting of three; as Ranger, **Take me out**; two people taken off and **Save**; an opened day's Delete key (D); a posting's **Delete** in the Leave War: beside each question TWICE on a neighbouring button.
- **EXPECTED:** (a) one answer, once; its second press does nothing on what comes. (b) no box changes; the press after Escape is its own. (c) the first press only closes the question, the second presses that button: those questions are as they were (D3286).
- **RECORD:** the third press on **Keep editing**: it is his own, and may press what stands there (known). The words of each question.
- **DISPROVED BY:** an answer given twice; a second press lost in (c); an input or posting gone.
- **DECIDES:** a, c, after the reload.

**B10. The other doors, one PAIR each** · Saber · P and D
- **Presses, two boxes changed in each:** Help's bug report, a page's name: PAIR TWICE at **Send report**. Inputs, List, the dates, "Default window", a page's name: at its **Save**. The Tracker, a ball's "Edit details", the surround: at **Save** and "Reset to doc". The Tracker's flex settings, its ✕: at **Save**. The Leave War's "+ New period", its ✕: at its create button. The Leave War's event window and its Manning or counter settings, a way out: at **Save**.
- **EXPECTED:** the form back with its typing; nothing sent, saved, made or reset. Where nothing dangerous can be brought to a spot at that size, say so: that door counts as looked at by its question and one TWICE.
- **TWIN:** two of them, LATE.
- **DISPROVED BY:** a report sent, a default, a ball, a period or an event changed.
- **DECIDES:** the report, the Tracker's **Save**, the period.

**B11. A round of your own, 8 minutes** · anyone · P, then D
- You are Saber, answering questions fast and pressing twice, on the Leave War and Inputs. Where does a press place, approve, delete or move something nobody meant, or stay dead? One line for each path, found or not.
