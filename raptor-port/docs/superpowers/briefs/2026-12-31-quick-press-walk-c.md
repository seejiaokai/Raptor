# Walk order c: a run of quick presses beside a question

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A person half fills a form and presses something that would lose it: a small question card comes up, "Discard what you typed?" (the Input window has two of its own, "Close it and lose them?" and "Open the other input and lose them?"). A press beside the card is its **Keep editing**: the card goes, and the page or the window moves back to the form. What a quick second or third press at that same spot does was changed, in code every such card shares. No word, size, colour or place on screen was changed.

**You walk alone, and your report signs this walk off or does not.** Two walkers walked the whole job before you; one fault was left, a third quick press, and what cures it is what you walk. You also break it: bad moments, the last press after a switch, what was saved.

**Faults earlier walks missed; look for their kind here:** what comes to stand under the finger after a press, never looked at; a question answered by one clean press only, never by a fast double tap; a tap on bare ground which the phone hands to a button beside it; the third press, after a second that was allowed; a control at the very edge of the screen; a control that opens a form, pressed only once; a check that a thing did not happen, where it could not have happened; a run of three or more presses, each a little on from the last or a little slower, tried only at one point and one speed.

## The order

1. A live walk for the job QUICK-PRESS-CARD, part c; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin f2b23ab469c54ea8ce870e7e2c7289db56ea2e50`, check it out, print `git rev-parse HEAD`: it must be `f2b23ab469c54ea8ce870e7e2c7289db56ea2e50`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock is the machine's own. Install none:** no `context.clock` and no `page.clock` anywhere. The thing walked here is timed by the page's own stopwatch, and an installed clock changes that. Only the zone is set, UTC+08:00, as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **First thing in every world: write down the date the app itself shows.**
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`, `hasTouch: true`, `isMobile: true`. A swipe or a drag by finger: touch in the installed Chrome (`Input.dispatchTouchEvent`), for WebKit's driver cannot swipe.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. One browser open at a time in a script, one script at a time. Close every browser from inside its script, never by `kill -9`.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff, other report or test of this job in the repository, and not its history. For the names of controls, and for how each question is raised, you may read these files of `raptor-port/e2e/` and nothing else there: `msq-guard-discard.spec.ts`, `msq-guard-discard-rows.spec.ts`, `msq-guard-discard-leavewar.spec.ts` (older tests: they raise the card at nearly every door), `app.ts`, and files whose name holds `inputs`, `input-` or `posting`. Never `users-fit.spec.ts`, nor `scripts/handpass/cardjump.mjs` or `menuback.mjs`: they are this job's.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the parts for the pages you are on; no route in it is new for this job. 
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, what stands under the finger, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-697-card-c` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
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
- **A RUN** = the first press beside the question, then the others the scenario names, each at its own place, 80 to 150 ms after the let-go before it unless it says otherwise, nothing scrolled between; rehearse, prove and SNAP as in PAIR.
- **TWIN** = the proof that the spot was dangerous: the same start, one press beside the question at that spot, then LATE there: now the button must do its own thing. A PAIR whose TWIN does nothing proves nothing. Do each TWIN last, or in a world of its own.
- **For TWICE, THRICE and PAIR here the first press is the one BESIDE the question;** the second and third follow it, 60 to 180 ms after each let-go.

## Your scenarios

**The rules walked here.** (1) A press anywhere off a question card closes it as its safe answer and presses nothing (D3225). In the owner's words: a press off it "that lands on another control only closes the card: that control is not pressed, and a second press on it is an ordinary press — in an input's window too, where a press on a text box closes the card and a second press puts the cursor in" (D3286). (2) **Keep editing** brings the form back into sight, the keys in the box typed in last, what he typed kept (D3349, D3413); it lets go of a search or a tick that hides the row (D3492), closes the menu or the list the question was asked from, and brings back the part of Admin he was in (D3442). (3) **New here:** after a press beside "Discard what you typed?" or either of the Input window's two questions, his quick presses are ONE RUN: a press within 24 px of the press BEFORE it (the same kind of pointer, the same button) and within half a second of that press's let-go (for the second press, or of when the page can be seen to have moved, if later) presses nothing that CAME there or that the card covered, however many presses there are and however far the run has drifted from the first. What stands there UNMOVED is pressed, as far as 48 px from the first press; further out it may be held. The very control pressed first is pressed wherever it still lies under the finger, moved or not, whatever it now says. The run ends at a press 24 px or more from the one before, at half a second without a press, at a key, at another button or another kind of pointer: that press is his own. A second finger ends nothing. (4) The other question cards move nothing and are as they were.

**C1. A run that drifts** · Saber (142's master admin) · P and D; (a) on L too
- **Setup:** Admin → Users, Ranger's (142's member's) row, his Role and his access to 149 changed, not saved. Scroll to the top of the list (P and L: a finger's flick; D: the wheel). Raise: another person's name pressed.
- **Presses:** a RUN = the first press beside the question, the others after it, 80 to 150 ms after each let-go, none stopping. (a) three presses, each 16 px to the right of the last, all of them where **Suspend** comes to stand. (b) five presses, 22 px on each time, starting where **Suspend** comes and ending past it, over **Archive** and **Delete**. (c) three, each 12 px right and 6 px down, on **Delete**. (d) three, 20 px to the left each time, from **Archive** to **Suspend**. Each in a fresh raise.
- **EXPECTED:** the first closes the question and brings his row back, both changes as left. No later one does anything: nobody suspended, archived or deleted, **Delete** still reading "Delete".
- **RECORD:** for every press its place, what lay under it, the milliseconds.
- **TWIN:** (a) the first press, then one press at the last place after LATE: it suspends him. A world of its own.
- **DISPROVED BY:** "Ranger suspended", "archived" or "deleted"; **Delete** armed; a box changed back.
- **DECIDES:** a, b, c, d, each with SNAP after a reload.

**C2. A slower run** · Saber · P and D
- **Setup:** C1's; the spot on **Suspend**.

| Presses, all at one point | EXPECTED |
|---|---|
| three, 0.3 s from each let-go to the next press | nothing after the first |
| six, 0.35 s apart | nothing after the first, though the last falls near 2 s after it |
| ten, as fast as they come | the same |
| three at 0.1 s, a rest of 0.7 s, then one | the last one suspends him (the TWIN) |
| two at 0.1 s, then **Save** at once, at least 24 px from the last press | saved: his Role reads as changed |
| his sign-in name typed in LAST in the setup; two at 0.1 s, then at once a letter typed, the box read, then one press on **Suspend** | the letter in the sign-in box, read there before the last press; that press is its own and suspends him |

- **RECORD:** every time in milliseconds, from the presses themselves.
- **DISPROVED BY:** he is suspended inside a run; a button dead after a rest of 0.7 s; the **Save** or the letter lost.
- **DECIDES:** 0.3 s, six at 0.35 s, the rest, **Save**.

**C3. His own control, then a drift off it** · Saber · P and D
- **Setup:** C1's two boxes, but NOT the very top of the list: scroll up only until Ranger's row is out of sight while the row with the search box and **Filter** is already pinned near the top. Raise the question by a name in sight. Rehearse: **Filter** must stand at the same spot before the first press and after it, or the try is void.
- **Presses:** (a) beside the question on **Filter**, then twice more on it, quickly. (b) the first on **Filter** near its left or right edge, then two more, each 14 px on, sideways, toward and past that edge (never past its foot: the panel opens there). (c) D: the first on a name of the list that Keep editing carries off, then two quick ones there.
- **EXPECTED:** (a) the first only closes the question; the later ones are ordinary presses on **Filter**: the second opens its panel, the third shuts it. (b) a press still on **Filter** the same; a press past its edge while the panel is OPEN only shuts the panel and presses nothing (D4812); past its edge with the panel shut, what came there is not pressed and what stood there unmoved is. (c) nothing that came is pressed.
- **RECORD:** what lay past the edge before and after.
- **DISPROVED BY:** a name opened, a person changed, that had come under the finger; **Filter** dead to a press on it, the third press of (a) among them.
- **DECIDES:** a, b.

**C4. Two fingers** · Saber · P's size in the installed Chrome, by its touch input
- **Setup:** C1's; the spot on **Suspend**.
- **Presses:** (a) one finger down beside the question at that spot; before it lifts a second finger down 150 px away; both lift; at once one tap at that spot. (b) the same, then two taps, 16 px on each.
- **EXPECTED:** the first closes the question and brings his row back; no tap after it does anything; he is as he was.
- **RECORD:** whether the browser sent a click for the second finger, and to what.
- **DISPROVED BY:** he is suspended.
- **DECIDES:** a, b.

**C5. The Leave War's one-day window: a run on bare ground beside a leave button** · Saber · P and D
- **Setup:** the Leave War, the period JAN - DEC 26, a day that holds a waiting bid (Static's, 8 January; look). Its window opened, **"Pick a range"** pressed and a later day picked, Remarks typed; the window scrolled so that Remarks is out of sight (it may need documents added, or **Grant OIL** open, to be long enough: a dozen is enough on P, twenty on D). Raise: its ✕.
- **Presses:** (a) THRICE at a leave button that comes there (**LL** or **OL**), each press 16 px on. (b) three taps on bare ground 5 to 10 px from where one comes to stand, 10 px on each time. (c) three at 0.3 s at that button.
- **EXPECTED:** the first closes the question, the words kept. No leave placed, no bid answered, before and after a reload. On ground that has not moved, the keys may leave Remarks: an ordinary press (D3286), not a fault.
- **TWIN:** LATE at that button places the leave. A world of its own.
- **DISPROVED BY:** any bid or leave changed after a run.
- **DECIDES:** a, b, c.

**C6. The Input window: its ✕, and another input** · Ranger on P, Saber on D
- **Setup:** Inputs, the calendar; an input of several people opened, its Remarks typed, the window scrolled to its other end.
- **Presses:** (a) its ✕ raises "Close it and lose them?"; a run of three, 16 px on each, on the people's pucks or the dates that come there. (b) the window scrolled so that Remarks is only just out of sight; the first press ON its title box, in sight, then two more there. Rehearse: the title box must still lie under the finger after the first press, or the try is void. (c) D: with another input asked for behind the window, "Open … and lose them?", a run of three beside it at 0.3 s.
- **EXPECTED:** (a), (c) nobody and no date picked, the words kept. (b) the second press puts the cursor in the box (D3286) and the third is an ordinary one: a letter typed lands there.
- **DISPROVED BY:** a person or a date changed; the cursor not in the box after the second press in (b).
- **DECIDES:** a, b, c.

**C7. Ordinary use straight after, and the questions that move nothing** · Saber, then Ranger · P and D
- **Presses:** (a) Users: the question, one press beside it, then at a person's own pace (0.7 s or more between) press **Archive**, and restore him; again with **Cancel**. (b) an input's **Delete**, "Delete this input for all …?", a press beside it, then quickly the ✕ of the window, which has not moved. (c) an armed **Delete** on Admin → Users: pressed once, the question raised by another name, a run of four over it.
- **EXPECTED:** (a) each press does its one thing at the first try. (b) the second press is an ordinary one: the window closes, or asks. (c) he is not deleted.
- **RECORD:** every press that had to be made twice.
- **DISPROVED BY:** a dead button at a person's own pace; (c) "Ranger deleted".
- **DECIDES:** a, b, c.

**C8. A round of your own, 8 minutes** · anyone · P, then D
- **Presses:** at least three paths no scenario above names, each aimed at a run of quick presses beside a question doing something nobody meant, or at a press that ought to act and does not. Write for each: why you thought of it, the presses, what came.
- **DECIDES:** whatever you found; else one picture of each path's end.
