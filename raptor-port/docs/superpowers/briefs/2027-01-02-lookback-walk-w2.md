# Walk order w2: what waits and whose name stands by it, after two and three hands: the second walker

**TWO WALKERS SHARE THIS ORDER, each in worlds of their own. Your start names your part as a run fact, `part=a` or `part=b`; if it names none, stop and say so.** This paragraph wins over every other line that says how many cases, how many minutes or which comes first.
- **Part a** walks ONLY these, in this order: W2-1, W2-2, W2-3, W2-4, W2-5, W2-6, W2-7, W2-8. About 85 minutes.
- **Part b** walks ONLY these, in this order: 4-18, 4-15, 4-21, RET-1, RET-2, W2-9, W2-10, W2-11, W2-12. About 120 minutes.

The other part's cases are not yours: read past them, never walk them, and do not list them as NOT DONE. The rules, the starting days and the notes of every section are yours too. Name your part in the report's first line; its last line counts your own cases alone.

You are one walker of a live walk of a flying-schedule and leave web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort throughout.

**What this walk is about.** A scheduler plans a week. A day is signed by four names and published (ORIG); what is changed after that waits as "N pending" until the next amendment (AL1, AL2). **"To go out"** lists what waits, one line a change, each with the name and time of whoever made it; **"All changes"** lists every line of the history. A day may hold several plans (Plan A, Plan B); one is live. What changed in this job: every mark, order, note, store and plan change leaves its own line; the count, the list and the four signatures go by what truly differs from what went out; a change is named by what it belongs to, its plan, the whole day, or the input or person it is about (D4780); and an input (a meeting, a course, an Other) is on every plan of its day or on none, so picking a plan never puts one on or takes one off (D4781, D4783); on the Ground Programme only a drag or a sort moves a line that stands there, and an input that comes on goes to its time (D4882); and a published version loaded back never puts an input on or takes one off, a box naming those left out (D4885). A wrong name, a change nobody is told of, and a count that is not what differs are the faults to look for.

**You are the second walker:** make bad data appear, press the last button after a switch, and check what was SAVED, not only what the screen shows. You do not sign off.

**Faults the owner found that earlier walks had missed; look for their kind here:** a press whose neighbours move (measure them, before and after); a thing a press opens or saves that is out of sight, with nothing to say so; a refusal still standing once it is no longer true; a window closed by each of its own ways; a warning seen only for a moment.

## The order

1. A live walk for the job ASTRA-LOOK-BACK-FAULTS, part w2; not a bug check of its own. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser. Start no helper.
2. `git fetch origin 5a9d9d06d5ad30346fd223cb7579c928028840d1`, check it out, print `git rev-parse HEAD`: it must be `5a9d9d06d5ad30346fd223cb7579c928028840d1`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. **The clock.** UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Wed 15 Jul 2026, 10:00** unless a scenario names another time: `await context.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })` before the first page opens, then left **running**, never frozen. **First thing in every world: write down the date the app itself shows** (the week it opens on, or a new record's stamp), and stop that world if it is not the one you set.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. Sign in as the table below says; never print a password.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's drag or scroll: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. This walk is blind: open no evidence sheet, plan, brief, scenario list, handoff or other report in the repository, and not its history.
   Read before you write a script: `raptor-port/docs/walk-scripts.md` §3 to §7. Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. Open it only after your plain-user round, where you have one.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-729-lb-w2-<your part, a or b>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and EVERY picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited file of the app.
   **The repository is public.** Before each push look through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. End as "The report" says.

## Who is who (all demo)

| Person | Sign-in | Who that is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: works in every squadron |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member |
| Kestrel | `ad9` | 149's admin |
| Osprey | `us9` | 149's member |

Their passwords are in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there by script. **Never print one, never let one show in a picture.** Never use a real name or mail address. **A scheduler is always an admin:** set up no scheduler who is not one.
**Never delete Ranger, Saber or Hunter:** they must sign in again. Where a case deletes, archives or posts somebody out, take a person with no sign-in, or add one (Admin → Users) with a made-up callsign.
Hidden ids for a script: Ranger `bane`, Saber `stiff`, Hunter `prowler`, Blade `slash`, Cinder `ammo`, Static `wolf`, Drifter `slipway`, Piston `pump`, Ace `dj`, Kestrel `kes9`, Osprey `osp9`; the crowd pucks `all` and `allavail`.

## How to walk

- **18 cases, about 185 minutes** (an estimate). Begin with the DATES case under "The Ground Programme" below, then the rest in the order they stand, the older cases first. If time runs out, stop at a finished case and mark the rest NOT DONE.
- **Sizes.** D = desktop Chrome, 1536 × 864, mouse and keyboard. P = phone, 402 × 874, touch: the WebKit engine for presses, the installed Chrome with a finger (`Input.dispatchTouchEvent`) for drags and swipes. Both = the stated presses at each size.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: that keeps everything in memory only. **Each scenario, and each size, begins in a fresh world** unless it says "one world". Right after building a world, prove one thing you made is there.
- **Press, never plant.** No writing to storage, no calling the app's code to change anything, no forced state. Reading from the page is fine. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got: a state no press can make is itself worth saying.
- **Press as a person does:** a real mouse press or a tap on the control itself. First prove it is on screen and nothing lies over it. If it is not in sight, look for it as a person would and say where it was. No script that quietly scrolls to it, no forced click. Tap at the control's own box, never a row's middle.
- **On a phone,** what a press opens is proved in sight, by its box inside the screen and a finger's point on it, before anything in it is pressed.
- **Type with real keys;** press outside, or ✓ Done, to finish a line on the schedule.
- **A second press** comes about 0.6 s after the first, unless a row says fast or at once: then within 0.2 s. A scripted finger rests about 0.09 s before it lifts.
- **People take turns in ONE tab,** signing out and in; never two live tabs. A sign-in or a reload empties the Undo list: that is as meant.
- **A note on screen lasts a few seconds.** Read its words from the page at once, exactly, with every full stop, and take the picture while it stands.
- **After an Undo or a Redo** look at both: the words, and the thing itself on its own page. The page's arrows are `#undoBtn` and `#redoBtn`; on the board `#sbUndo` and `#sbRedo`, because the board covers the page's. A grey arrow's words are its `title`; on a phone tap it and read the note.
- **"Saved" is claimed only after a reload.** Wait until "Saving…" has gone, reload, sign in, look again. The reload comes last in a scenario.
- **Log every page error and console error** (`pageerror`, `console` of type error) with what was pressed just before. One is a lead.
- **Three failed tries at one gesture:** NOT DONE, with what was sent, and go on. A set-up step that could not act is NOT DONE, never a FAIL.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. Write one small helper of your own; spend no more than ten minutes on it. End every script by closing its browsers.
- **Waits:** one wait in a step, 4 minutes at most, then a quick look. A run likely to pass 4 minutes goes in the background.

## Pictures

- After every press that matters: one within about 100 ms of it, the pointer left where it is, and one settled. Put the two side by side: name anything only the first shows. The case's **Picture** line, or its EXPECTED one, says which settle it: call them `<scenario>-<step>-DECIDES.png`.
- Open the deciding pictures and look at them yourself. What you write comes from the picture, not from the script's log.
- The whole window, never a crop. The squadron number in sight wherever the claim is about which squadron.
- **A step with no picture did not happen.**

## PASS, FAIL, RECORDED, NOT DONE

- **EXPECTED** is judged PASS or FAIL as a person would see it. The numbers in brackets (D2, D4491) name the ruling behind it. Words in "quotation marks" must stand exactly so. Where they differ, write down what stood there and mark FAIL for the words, then judge the rest on its own.
- **RECORD** is never passed or failed: write the exact words and what happened, with the picture. If a recorded thing gives or loses OIL, shows someone another squadron's matter or blocks a person, say so as a lead.
- **Before a FAIL is written,** ask why: what does the world really hold; what did the script really press; what did the box really read? Then do it a second time in a fresh world. Say "twice" or "once of two".
- Never guess. "I did not see it" is an answer.
- **Read every sentence the app says twice:** are the words right, and would the person reading them know what to do, on the screen in front of them?
- **A fault met in passing** is a lead: who, page, every press, what was seen, the picture.
- **Leave the script when something looks wrong, or when you think of a path nobody wrote down.** Follow what looks wrong until you can say what happens and when. For a path of your own, finish the scenario you are in first, then try it in a fresh world. Keep both to about a quarter of your time. Report each under "My own paths": why, every press, what you saw, its picture, tried twice.

## Not findings

- "earlier" in place of a name after a rare order of presses, with lines, placeholders (ALL, ALL AVAIL) or people that look alike: RECORD it with the presses. A WRONG name is always a finding.
- A published day that NAMES the person (a seat, a desk, a row, his own input), before the date of his posting out, reading "1 pending" with "Posted out": ruled (D321). A published day BEFORE that date where he is only in the ALL AVAIL crowd must read nothing pending for it (D327): one that does is a finding. From the date on he is out of the crowd, so a published day then rightly waits, on the line "‹row› · who it stands for": never a finding.
- A line about Logic values, the brief setting on a day saved before names were kept, and a meeting the app itself put on as a day went out: no name is right.
- The meeting's own OIL switch kept by each plan apart: the owner's to decide, RECORD. An OIL switch on a day coming back with the version loaded: as built, RECORD.
- A problem that lives only in data already stored, where new data is right: the whole store is demo data, to be cleared.
- What nobody can do in the app today: two people signed in at once, on two devices or two live tabs; a person moved from one squadron to another.
- Adding a person, Archive, Restore, Delete and a posting being no Undo steps. An empty Undo list after a reload or a sign-in. The warnings of the demo week.
- Words for screen readers. In the phone engine here, plain serif letters.

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a case: number, D and P apart, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A case with one failed line is FAIL: name the line.
3. Every RECORD, with the exact words and its picture.
4. Leads, and "My own paths".
5. Where you had to look for a control, and where it was.
6. What you did not look at, and why.
7. The number of pictures, the branch, and as the very last line: `END: <done> of 18`.

**Your final message: the same report, once.** Before it, one line for each fault:
`FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or
`FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`, or, where nobody can do it today,
`FIND <n> | NOT TODAY | <what would be needed>`. With none: `FINDS: none`.

## Controls, by name (found in the code or used by an earlier script; check each on screen)

- **Pages:** `#topnav [data-page="editsched"]` and so on (`viewsched`, `inputs`, `leavewar`, `admin`); on a phone `#burger`, then `#drawer [data-page="…"]`. Squadron picker `#sqnMenuBtn`, rows `#sqnMenu .sqm-row`. History clock `#histBtn`. Many controls are drawn twice, one copy hidden: take the visible one, and on the board only what is inside `#schedBoard`.
- **Another week:** the calendar button (**Jump to a date**), then `[data-testid="wcal-day-2026-07-29"]`.
- **The board:** a day's date `#eWeek [data-sbday="5"]` (Monday is 0); `#sbDone` closes it. Wave `[data-wvadd="5"]`, then **SC** or **Flying wave**. A seat `[data-slot="5.0.0.2.p"]` is day, wave, formation, aircraft (0 and 1 are MAIN, 2 and 3 SPARE), front `p` or back `w`; then the person in the list, `#sbRoster [data-person="slash"]`. Start and end `[data-bfld="ff:5.0.0.to"]`, `…ld`; B `…br`. A row's CX `[data-lcx="5.0.0.2"]`, then the reason window's button `#cxSave`. FLIES `[data-safly]`, the MAIN / SPARE badge `[data-sarole]`, another aircraft `[data-lac]`.
- **A Ground item:** `[data-gradd="2"]`; its boxes `[data-bfld="gr:2.0.prog"]`, `.str`, `.end`; its people `[data-fill="g:2.0.+"]`. Common Programme `[data-padd]`, `ap:`, `a:`. Duty block `[data-dwadd]`, row `[data-dradd]`, `dr:`, `d:`. Its CX `[data-grcx]`, ⓘ `[data-grinfo]`.
- **OIL Earn:** `#sbOil` on a desktop, `[data-oilmode]` on a phone. A puck with a switch has `data-oilp`; one that cannot earn has class `inert`. The day's switch `[data-oilblank]`. The passing note is `#toastEl`, made at its first note.
- **Signing:** `#schedBoard [data-sign="cur"]`, `"sked"`, `"plan"`, `"appr"`; **Publish day** `[data-beak="2"]`; **Publish AL…** `[data-alpub="2"]`; **Unpublish** `[data-unpub]`; the count `[data-pendlist]`; the plans menu `[data-planmenu]`; the i window `[data-dayinfo]`.
- **Users:** the search `#accFind`, a row `.acc-row .acc-tap`, **Delete** `#accEdDel` (it asks once more on the same button).
- **Waiting and history:** the count on a day's head `.day-head .dpend`; the window `.chgwin`, its lines `.pl-item`, the place `.pl-where`, the words `.pl-chg`, the name and time `.pl-who`.
- **Plans:** a day's plans button `[data-planmenu="2"]`; in its menu a plan `[data-plansel]`, **+ Alt Plan** `[data-plandup]`. **An input's own buttons:** `[data-acc="g"]` Accept or → Ground, `"u"` → Unavail, `"x"` Reject, under **Personal Inputs** (folded: `[data-pitog]`) or on its row under Unavailable.

## The short forms

- **S** = Saber, admin `ad`. **H** = Hunter, admin, find his details under **Admin → Users**. **R** = Ranger, member `us`. Change people by **✓ Done → Logout → sign in**, using the phone menu where needed. Never photograph credentials. Finish Undo/Redo before signing out.
- **Board** = **Edit Schedule → date**, not weekday name. **Week** = **✓ Done**, blue ✓ on phone. Use the Board's own Undo/Redo while there.
- **Sign** = choose eligible names in **CUR CK, SKED CK, PLANNED BY, APPROVED BY**. Fill required times and answer outstanding OIL questions first. **Issue** = Sign → **Publish day**, check **ORIG**. **Sign again** after issue whenever testing names falling and returning. Publishing spends the four working signatures. Distinguish them from the issued **Signed** line.
- **All** = **History → All changes → Item**, then **Who**. **Out** = press **N pending → To go out**. Check the day, number, actual words, name, time, order and destination. Also open **ⓘ** and compare the amendment information. Check for extra lines, not just missing ones.
- **Save check** = finish the Undo sequence, allow the save to finish, reload, then Logout and sign back in. Reopen the exact week, Board, input or plan. Compare actual saved values, both lists, counts and names against the pictures before leaving. Where a reload interrupts Undo, replay the sequence separately.
- **At every step** record the initial state, press, feedback, result, anything covering it, and errors. Picture each decisive assertion. On phones capture within 100 ms of lift and again settled. Before touching a pop-up, prove it is visible and receives the finger there without automatic scrolling. Drag slowly and at ordinary speed, short and long, including a quick repeat. Picture the motion and destination.
- For each changed state, check Undo, Redo, putting back by hand and reopening where offered. Repeat the meaningful two-action orders on draft and issued copies. Give separate results for each, even within a joined case.

## Your cases

Use fresh dates and your own issued copies. Work by real controls. Make deliberately awkward but possible records. At every numbered case, compare the saved result after reload **and** a fresh sign-in. Never rely on a screenshot of the editor alone.

**Reusable days:** Monday with SODB, SQN PT, Programme rows A/B/C/D and two timed Ground items. Two distinguishable jets on an ordinary flight. Wednesday onwards with shared inputs. Additional dates in adjacent weeks for mutually exclusive endings. Keep the switch of person separate from Undo.

**W2-1. The last hand on a mark** — Both, S → H → S. A10, O5–6.

Issue Monday. S renames SODB to SODB EAST. H presses **■**. S clears **■**. Next repeat with H renaming and S marking, and with the mark first, the rename second. Add **ⓘ** separately. **CX → WX → Cancel line**, press its history line, **CX → Un-cancel**. Undo and Redo the last mark.

On a different Ground item H presses both marks. S removes it with ✕, Undo, Redo. Press its earlier lines after removal. Repeat on a draft.

**EXPECTED** Words and marks on the same retained item count together. Removing the entire item counts once. Actual cancel and restore appear under the named row and lead there when it stands. Changed marks retain their lines (D4165, D4572, D4135, D4204).  
**RECORD** Out's author/time at every stage, marks that survived CX, old heading and destination after deletion. Compare H's mark against S's surviving rename.  
**Picture** Each hand's line and Out, cancellation, deleted row and Undo.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.

**W2-2. Who reversed which pair?** — Both, S → H, then reversed. A18, O10.

Issue A B C D. S drags B above A. H adds X via **+ Item**, drags X above B, then reverses C/D. Undo H's last drag, Redo, then restore C/D by hand and A/B by hand. Delete X. Repeat with A/B/C, reverse hands, turn B/C after A/B, restore the later pair first. Try duplicate titles with distinctive remarks. Delete the parent of a reordered pair.

**EXPECTED** Added X contributes its own item. Each outstanding list reorder contributes once. Restored differences disappear (D4165, D98).  
**RECORD** Whether X steals the order attribution, newest surviving reversal and earlier hand after restoration. Compare every history time.  
**Picture** The sequence of named rows and corresponding Out lines, including deletion.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** Where both original turns stand, both names, newest last. When one pair is put back, only the maker of the other (D4780). On the Ground Programme only a drag, Auto sort or Sort all moves a line that stands there; a new time never does (D4882). A newly typed 07:00 item stays at the foot until Auto sort or Sort all: look at it in place before each sort. A sort puts a dragged line at its time too.

**W2-3. In-times by three doors** — Both, S → H. A2, O2, O4. F5.

AM → **+ In-time** as necessary. Make separate lines RU IN TIME 1000 above VL IN TIME 0900. Keep formations already sorted. Issue. H uses AM **Auto sort**. Read history and Out. Undo to the original. Repeat with **Sort all → Sort all**, then by grip. Repeat with S dragging first, H sorting, once returning to issued order and once leaving a different order.

On D add a second wave with two reversed lines and sort both together. Try two identical lines beside an earlier third. Turn a wave into SC, sort and turn it back.

**EXPECTED** Board grips and both sorts order visible In-times, earliest first for sorts. Each reordered list counts once. One history line for the actual sort (D594, D4078, D4167, D4309). SC hides and retains its lines (D4425).  
**RECORD** Hunter, Saber, blank or “earlier” on each order. Identical-line swap and sorting hidden lines.  
**Picture** Each door, both lists' names/times, duplicate control, hidden/back.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.

**W2-4. A drag followed by a different edit** — Both, S → H. A2 extension, O4 extension. F10.

Issue three separate In-times, **0900 + WX, 0700 + NOTAMS, 0800 + STEP**. S drags the first below the second. H changes only the third to **0830 + STEP**. Undo, Redo. Add a fourth above, then remove it. Repeat with text containing `VL / RU`. Delete an original line and type it again.

Use **Traffic → Add row** to make two distinguishable entries before issuing another wave. **Traffic** again, exchange their words in the boxes, **Done**. Edit a third line. Compare both lists.

**EXPECTED** A surviving In-time reorder and separate retiming give two differences. Each changed wave line counts individually (D4197, D4309).  
**RECORD** S's order against H's retiming, attribution after insertion, deletion/retyping or slash-containing text, Traffic's independently saved order.  
**Picture** Three original lines, order alone, order plus retiming, Undo and fresh sign-in.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. Also: an In-time line and a day note deleted, then typed again at the foot by the other person.

**W2-5. Store names and list order** — D, S → H → S. A7, A24, O19.

Issue bare jet. H ticks **C → 2 TKS, TPOD**. Sign again. S uses **C → pen (Edit the list) → Move up/down** to exchange their displayed order. Rename one temporarily, leave the box, **Done editing the list**. Check both pages and Out. Restore the list.

On a jet issued with both, S removes them and H ticks them in reverse order. Then try S ticking A and H ticking and unticking B on a bare jet. In this isolated demo only, remove a carried store from the list, reopen the saved jet, add the standard name back. Restore settings.

**EXPECTED** Returning the actual load to its issue leaves no amendment, and returning to signed content restores the names (D98, D103).  
**RECORD** Hunter's original attribution, one changed jet, chip wording, effects of reordering/renaming/removing the choice and whose name survives the second tick.  
**Picture** Editor before/after, actual chips, Out and four names after reopening.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. Also, RECORD only: a published day that carries a store since renamed or removed in the list ([STORE-LIST-PUBLISHED], the owner's to decide).

**W2-6. One person's own part deleted** — Both, S → H. A19, O15a. F1.

**Inputs → List → + Input → Several people**, choose Ranger, Hex and two more, **OD**, all day Wednesday, remark EXERCISE X → **Add**. Confirm four Unavailable rows. Issue Wednesday, sign again. On Hex's **Unavailable → remarks** alone type EXERCISE X BACK THURSDAY. Check List → date button → **All dates** and find his separate input.

H opens that one on List → **Delete**, confirms if asked. Undo, Redo, save check. Press the relevant All and Out lines on week and Board. Repeat with individual hours, 08:00–12:00, on a shared LL.

**EXPECTED** Own hours give one change, not removal plus filing. Only a visibly changed Unavailable row gets the amendment mark. Filed changes stay in history (D4540, D4498, D4204).  
**RECORD** Remark-only count, removal wording and name sequence S/H/S/H. Whether a line goes to the remaining party or the wrong row.  
**Picture** Original group, Hex alone, separate record, delete/Undo/Redo lists and reopened history.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.

**W2-7. Reject, restore, delete or move** — Both, S → H → S. A20, O15b–c, O16.

Make equivalent issued Wednesday OD groups on three fresh dates as in W2-6. S separates Hex through his Unavailable remark.

1. H **Reject** on Hex's Unavailable row → Undo → Redo. S opens the rejected entry on **Inputs → List → All dates → Delete**.
2. Reject again on another copy. Restore through **Personal Inputs → → Unavail**. Have the other admin delete the restored part.
3. H opens the separate input → select Friday instead of Wednesday → **Save**. Undo, Redo. S changes Friday's remark and then deletes it.

After the first sequence S reopens the original shared duty, adds Hex back, **Save**, then removes him again through **Several people → Hex → Save**.

**EXPECTED** Published differences compare with the issue. A restored difference drops out. History keeps the recorded acts (D98, D99, D4204). **RECORD, never a FAIL:** which history lines stand on Wednesday and which on Friday after H's move and S's remark (D4203, built in part, [MOVED-INPUT-HISTORY]).  
**RECORD** Each removal's actual author and time. Does the first effective rejection survive a later deletion? Contrast restoration, date movement, addition and direct removal.  
**Picture** Both dates, rejected and restored rows, before/after each person's action.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.

**W2-8. Two people, sick leave and a member** — Both, S → R → H. A22, O17a–b.

Issue another shared OD. S separates Hex and Ranger with distinct remarks. R opens his own separate entry on **Inputs → List → All dates → Delete**. Check the rest after signing in as H.

On another week file **LL**, Monday–Friday, for Hex and others. Use **No document** if asked. Issue Wednesday and Thursday, record both. Separate Hex, then file **ATT C** for him on Wednesday. Confirm the actual intervals saved. H opens **Leave War → month → Hex's Thursday**, and only LOOKS at the choice between Thursday and All days: an LL filed on Inputs has no Delete in that window (D1565; a Delete there is a finding). He closes it, then takes Thursday off in the input's own window on Inputs. Inspect Wednesday, Thursday, Friday, the List and both issued days.

Repeat the split on another copy, changing the surviving piece's **Person** to a different eligible person and saving. Include an unrelated duty of the same title beside it.

**EXPECTED** Ranger can delete his own individual input, while other people's shared entry remains subject to its own permissions (D4239). The several-day window opens with its scope choice (D1565, D2965). Own hours count once (D4540).  
**RECORD** Exact cut, affected person, Thursday versus Wednesday attribution, effects of handing over and same-title confusion.  
**Picture** Scope selected before deletion, both saved dates, Ranger's own entry and the untouched people.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. Also: a shared input's part handed to another man. And the bells: once Ranger has deleted his own separated part, an input for one person, no scheduler is told as a scheduler: Hunter's bell gets no line. RECORD Saber's, who may be told as its filer. The same where H deletes Hex's own part. Every scheduler is told only when the SHARED input itself is deleted whole (D4347, D4490).

**W2-9. Automatic removal versus deliberate removal** — D, S → H. A21, O17c.

In an isolated demo world only, use an expendable fictional person with no other commitments or administrative duty. Give them only the new shared OD, issue it and separate their part. H opens **Leave War → their date → ⋯ → Post out → Delete → Post out → Delete**. Use a valid effective date that runs during this walk. Confirm the posting actually executed before reading history. Compare an equivalent manual input deletion by H.

**RECORD** Both results, whether the automatic removal has a recorded hand, whether the separator is wrongly credited, and precisely which records disappeared. If the outcome cannot be made to run through the real controls, mark NOT DONE.  
**Picture** Effective date, final question, posting result, saved absence and comparative Out lines.
**THE HOST ADDS (it wins where it differs):** The posting that runs by itself names whoever set it in "To go out". "All changes" shows that act with no name today: RECORD both, never a FAIL.

**W2-10. Plans and an issued version loaded back** — Both, S → H → S. A17, O23, O28.

Issue SODB, two programme rows, Alpha/Bravo/Charlie, one shared input and a distinct flight. H deletes Bravo, retypes Alpha and flags SODB. S chooses **Live working copy → + Alt Plan**, clears the flag on B, swaps two rows and recreates Bravo with identical text.

Choose **Plan A**, then B, then A. Repeat with no clearing of the flag. Preview **Original**, inspect it, **Back to live copy**. Preview again → **Load onto working copy → Keep editing**. Repeat → **Discard N edits & load — confirm**. Inspect the input's actual filing, programme, notes, marks, names and signatures after reopening.

**EXPECTED** Count each difference a switch brings. A load of the latest issued version restores its schedule and filing with no pending changes (D4167, D98).  
**RECORD** Switcher's name versus H on both paths, history on equal-word replacement notes, last bubble wording, premature changes during preview and input landing under the wrong programme.  
**Picture** A/B summaries, issue preview, both confirmation outcomes, restored schedule and Inputs.
**THE HOST ADDS (it wins where it differs):** Picking a plan changes nothing about any input: on, it is on every plan of the day; off, on none (D4781, D4783); its line names whoever filed, moved, rejected or deleted it, never the picker. A version LOADED puts no input on a day and takes none off, that day or any other; an input changed since is not changed back; what else that version held comes back (D4885). An input left out is named in a box on that day, "Left out when … was loaded", and the passing note says so. For the rest of a plan, whoever brings it in is named for what that plan already differed by as the day went out; whoever changed the plan since is named for that; "+ Alt Plan" names nobody. EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** A version LOADED puts no input on a day and takes none off, that day or any other; an input changed since is not changed back; what else that version held comes back (D4885). An input left out is named in a box on that day, "Left out when … was loaded", and the passing note says so. So after a load of the version that is out, an input filed, rejected, moved or changed since still waits; nothing else does.

**W2-11. Publish, take back, publish again** — Both, S → H → S. A28, O27.

On a draft make a red box and reorder, inspect History, issue. S reverses the mark, signs → **Publish AL1**. H reverses that mark again, then puts it back. S reorders, signs → **Publish AL2**.

Press **Unpublish**, confirming **Withdraw — confirm** if offered. Read against AL1. Unpublish AL1 and compare against Original. Repeat once with the order in the same AL as the mark. Re-sign → **Publish AL1**, Undo the publish, Redo, then withdraw through Original. Compare the draft and issue history at each boundary. Preview an older, non-latest version, load it and compare with the latest issue.

**EXPECTED** Each comparison uses the remaining issue. Withdrawal leaves differences pending, republication clears them. Draft has History without a pending count. Issued counts stay fixed. Publish and withdrawal remain in history, outside Out (D101, D98, D4165, D4296, D4585).  
**RECORD** Whose mark/order and time survive each withdrawal, older-version load and any signature differences after Undo.  
**Picture** ORIG → AL1 → AL2 → AL1 → ORIG → draft, each count and both lists.
**THE HOST ADDS (it wins where it differs):** EXPECTED: the name and the time of whoever made that very change, whichever plan is live; "earlier" only where two lines read alike and nothing tells them apart, or a record is gone (D4780). A wrong name is a FAIL; an "earlier" is a RECORD, with the presses that led to it. After "Unpublish", what a plan had brought keeps the name of whoever brought it.
**THE HOST ADDS, 1 Jan 27 (it wins over every line above it):** A version LOADED puts no input on a day and takes none off, that day or any other; an input changed since is not changed back; what else that version held comes back (D4885). An input left out is named in a box on that day, "Left out when … was loaded", and the passing note says so. The marks after an Unpublish: case RET-2.

**W2-12. A member, switches and the last press** — Both, S → H → R → S. A8, A29–30, O26. F1.

Leave a pending mark, rearranged Programme, changed public note and ALL AVAIL row on an issued day. Keep an adjacent quiet day and one draft. S opens Edit Schedule's top clock, Board **History**, quiet-day clock, then **N pending** on both pages. In each use **Week → day → Item → Who**, fold/reopen, **Affects schedule → Everything**, Tab and arrows. Open ALL AVAIL above Changes and reverse their order. Escape, ✕, outside, Hide/Show. Switch week and return. On P rotate with the bar hidden, reopen and also use **⋯ → Desktop** layout.

R signs in → **View-only Sched → issued day's History → All changes**. Press the mark, then note. Inspect **Working draft → N pending → To go out**. Try to edit, sort, drag, or change a signatory. Reopen the issued face.

S sets up a pending record in 142 only. Leave **Load**, a template confirmation, an OIL answer or a row's next press waiting in turn. Switch day, week, page, plan, member view and **142 → 149** wherever allowed. Press the last available control. Reopen both squadron schedules and compare saved results. Use two matching labels where possible.

**EXPECTED** Working counts open Out, clocks open All. Week clock and Board History have their respective scopes. Edit opens Affects schedule, View-only opens Everything. Member's issued face has only History, jumping to a change explains the working draft. Member access is read-only (D338, D345, D4204, D4290, D4585).  
**RECORD** Every retained or dismissed pending action, wrong-target write, inaccessible layer and misleading instruction.

**Picture** Every entrance and scope, both stacked orders, member's before/jump/after, switched-away and reopened records.
**THE HOST ADDS (it wins where it differs):** A day signed but not yet published loses its names for an input or CAT change too only by D4496, not built: RECORD, never a FAIL.

**Hunt beyond the list.** Reserve five minutes. Try a rejected save followed by the same value, a second press before a flash ends, removing the named target, stale selection after switching, rapid double answers, held Enter, and an edit whose last visible effect vanishes. Follow the most suspicious result through the saved record. No sign-off.

## The Ground Programme: the rules of these cases, and the cases

In these cases the clock starts at 08:00 on Wed 15 Jul 2026. They use the short forms here, which win over any other in this order.

### What the host proved on the built app, 1 Jan 2027 (it wins over every line of the cases that differs)

- **The clock only goes forward.** Make a world from 08:00 on. Reopen a saved world at a LATER time than it was saved (10:00, then 11:00, and so on). Reopened at an earlier time, "To go out" reads "earlier" for a change whose maker is plain: that is the clock going backwards, never a finding.
- **The demo week is not empty.** Wed, Thu and Fri of 20 July carry demo Ground rows, and Thursday holds a demo Meeting of Ranger and Saber at 10:00, Wednesday a demo Sports afternoon. Before a case, take those rows and those two inputs off by the app's own controls, and save that world as your base. Flying, duties, sims, Common rows and notes of the demo stay.
- **Free on Wed to Fri:** Ranger, Nomad, Saber, Hunter, Blade, Cinder, Drifter, Pixel. Thursday has two demo warnings (Gambit, Saint): they change no count. REVIEW and LUNCH wear a LATE tag in every world: as built.
- **A look at a saved plan is offered on a DRAFT day alone** (View-only Sched). On an ISSUED day that list holds only the issued versions and the working draft: wherever a case asks for a look at a plan on an issued day, pick the plan, read it, and pick the first one again; say so in your report. "Switch to this plan" need not be there.
- **Accept** reads **→ Ground** (beside **→ Unavail** or **Reject**) for named people; **Accept** itself stands only for ALL and ALL AVAIL. On another day the input covers, the button reads **Reject · Fri**.
- **Delete** in an input's window of one person deletes at once. **Unpublish** withdrew at one press.
- **Accepting on a day an input covers:** a Wed to Fri meeting lands on Wednesday; Reject there, then → Ground on Friday.
- **A bar dropped so that it covers Sat or Sun asks the OIL question first:** answer Yes, and go on.
- **The members' switch** (Inputs → the gear → "Members may file duties for others") is on already.
- **Away works:** with the week of 13 July on the schedule, dates may be changed by the window and by the bar, as Hunter and as Ranger.

### Before starting

- **S** = Saber (master admin, working on 142). **H** = Hunter (142's second admin). **R** = Ranger (142's member). **K** = Kestrel (149's admin). Use one squadron's own people throughout each filing.
- **PC** = 1536 × 864, mouse and keys. **Phone** = 402 × 874, by finger. Sideways = 874 × 402.
- Use one saved world at a time. Start the clock on Wednesday 15 July 2026 at 08:00, Singapore time. Leave it running. Use Thursday 23 and Friday 24 July. Check the dates on screen.
- Make each starting day once. Keep a saved copy of the world (`storageState`, with its IndexedDB) at each fork. Reopen that copy for the other ending. Make the typed lines, filings, plans, drags, signatures and issues by the app's controls. Do not use old demo rows to establish which came first.
- Give the people no other commitments that change these counts. Keep the other lists in time order unless a case says otherwise. Answer any outstanding OIL question before signing. Keep the switch allowing members to file commitments for another person on for 4-11 and 4-16.
- **Board** = Edit Schedule → press the date. **Week** = Done, the blue tick on a phone. Change people by Done → Logout → sign in. Finish Undo and Redo before Logout. One browser, one tab. R changes his own inputs, checks his filing and the issued face. Where R cannot read the working list, keep a separate run to each stopping point, then sign in as H to read it. Never try to use R's Undo as H.
- **File** = Inputs → List → + Input → Person → Type → Title → first date → last date → Duration → Add. For one day press its date twice. **Change** = press the input, change the named boxes, Save. Choose **All dates** if needed.
- **Accept** = open Personal Inputs and press **→ Ground** on the rejected input, or **Accept** where shown. **Reject** = press **Reject** there. The ✕ at the end of an input's Ground row takes the row off. **Delete** in its window deletes the filing.
- **Pick** = press the current plan's name, then the wanted plan. **Copy** = Live working copy, or the current plan's name → **+ Alt Plan**. **Look** = choose the saved plan on View-only Sched without making it live. Use **Switch to this plan** where offered.
- **Sign** = choose a name in **CUR CK**, **SKED CK**, **PLANNED BY**, **APPROVED BY**, in turn. Check the day after each choice. **Issue** = sign → **Publish day**. Check ORIG. An amendment needs four fresh names → **Publish AL1**, then **Publish AL2**. Keep the issued **Signed** line separate from the four working names.
- **Drag X onto Y** = carry X by its dotted grip. Going up, X lands immediately above Y. Going down, immediately below Y. Follow the line under the pointer or finger and the flash where it lands. A Ground row has a grip on the Board only. No arrows.
- **Sort all** = **Sort all → Sort all**. On the phone open **⋯** first. The first press opens the question and changes nothing.

### What to read after every press

The following expectations apply to every row below.

| Check | EXPECTED |
|---|---|
| Order, D4882 | Read the actual rows from top to bottom. The Board and Week agree. A new Start or End anywhere, cleared time, remark or change of people moves no standing Ground row. A drag moves that row alone. A new typed row stays at the foot until moved by hand or sorted. |
| Arrival, D4882 | File, Accept, move here, return from Unavailable or replace ALL AVAIL with names. On each plan insert by the rule below among the rows showing there now. Count later rows above the gap and earlier rows below it, including the tie rule. Take the fewest wrong, the lowest gap if tied. Ignore departed lines. Keep every other pair in place. |
| Sorting, D4882 | Earliest first. At one start, typed lines in creation order, then inputs in filing order. No start last, in the same order. A dragged line has no exemption. |
| Ring, D4882, D4884 | **Ring X** means the actor's cyan box on the Board around X, including an issued input coming back. Check immediately and after about six seconds. ALL or ALL AVAIL rings on Common. A second arrival starts its own full six seconds. On the Week only Accept **there** rings. No fresh ring from a time, drag, sort, Undo, Redo, pick, look, load or template. None on View-only Sched or an issued copy. A picked plan never lights a line afresh. Keep the drag flash and amendment marks separate. |
| Count, D4165, D4166, D4167 | **1**, **2**, etc. mean that many pending. Open **N pending → To go out**. Check every line, name and time. An addition or removal counts once. Only retained rows can make a further Order difference. All times on one retained item count together. |
| Order changed, D4882 | Compare each retained pair with issue. If reversed, excuse it only if the sort rule puts it in issued order at the issued starts **and** in today's order at today's starts. Count the remaining turns once per list. A time alone never turns a pair. |
| Names, D4780, D4781 | **Order S, H** means one line, both surviving makers, newest last, at the newest surviving turn's time. Removing turns nothing. A return can turn a pair. Name whoever put it back for that pair, even on a parked plan. Keep the other pairs' makers. A picker owns only differences already belonging to that plan at issue. A copy inherits the names. Check History against each name and time. |
| History, D4078, D4135 | Open **History → All changes**, by **Item** and **Who**. One genuine drag writes one order line. A moving section sort writes **Ground · Auto sorted**. A moving day sort writes **Every section on Fri sorted**. A sort that moves nothing says **Already in order** and writes nothing. Check the latter as the promised behaviour of this build. |
| Restoration, D98, D103, D178 | **0** means no waiting line, count or amendment. Restoring signed working content restores its four names. Publishing uses the working names. Undo restores the whole previous list on each plan, including a dragged place. Redo restores the whole result. Neither inserts afresh. The issued face keeps its issued rows, times and signatures until the next issue. |
| Plans, D4781, D4783, D4785 | One input on every plan or none. Each plan keeps its own typed lines and order. A look writes nothing. Picks and loads give no ring. A draft has History and no pending count. |
| Loads, D4885 | **Load V** = look at version V on Edit Schedule or the Board → **Load onto working copy** → where it asks, **Discard N edits & load — confirm**. It puts no input on a day and takes none off, that day or any other. An input that is on goes to V's place for it, or to its time if V never had it. N counts no change to an input. **Box X, reason** = the box "Left out when V was loaded" on that day of the live copy, one line an input: name, people, reason. **No box** = check both pages. Read the passing note each time. |
| Marks, D2619 | A changed time waits with a dotted underline. On the newest issued amendment it has a solid underline. Returning the value clears its waiting mark. |

Read an unchanged count even when the order changes. Check for an extra line as carefully as a missing one. A mere opening, look or confirmation question leaves the working day unchanged. Apply the ring rules even in rows that only give the order and count. A Board + Item also rings when added. For an arrival from Inputs go straight to the destination Board inside six seconds. Repeat from the saved start for the lists if necessary. A member cannot see his Board ring. A later sign-in never inherits it.

After each case, finish the Undo sequence, leave and return, reload, then sign out and back in. Compare the saved day, plan, filings, times, marks, names and both lists with the last picture. Include a departure to another week and back in 4-9. When actions must fit inside a ring, take a continuous picture sequence first. Use a separate run stopped at each press for the lists and History.

On the phone take a picture within 100 ms of lifting the finger and another once settled. Inspect the pictures. Three genuine failed attempts at a gesture → picture the obstruction, mark **NOT DONE**, carry on with independent cases.

**EXPECTED** gets PASS or FAIL. **RECORD** gets the result and picture without a verdict on the open point. A wrong known name fails. Keep the presses for every unexpected “earlier”.

### Starting days

All unspecified typed rows end half an hour after their start. REVIEW belongs to Ranger, 09:00–10:00. LUNCH belongs to another free person. Use different people for simultaneous meetings.

| Day | Ground Programme, top to bottom |
|---|---|
| **Stores** | STORES typed 09:00, REVIEW meeting 09:00, BRIEF typed 10:00 |
| **Bus** | STORES typed 08:00, REVIEW meeting 09:00, BRIEF typed 10:00, BUS typed 11:00 |
| **Early** | EARLY typed 08:00, REVIEW meeting 09:00, BRIEF typed 10:00 |
| **Top** | REVIEW meeting 09:00, EARLY typed 08:00, BRIEF typed 10:00 |
| **Ties** | STORES typed 09:00, REVIEW meeting 09:00, LUNCH meeting 09:00 |

Make Early first. Save a separate starting copy before dragging REVIEW onto EARLY to make Top. Keep both draft and issued starting copies. Make Stores before adding a fourth row. Make Ties from a copy with STORES and REVIEW, filing LUNCH second. A case starts issued on A unless stated otherwise.

### The starting days of the DATES cases, and how each is read

- Wednesday has typed MAP 08:00, CAR 12:00. Thursday has typed KIT 08:00, BUS 12:00. Friday has typed EARLY 08:00, BRIEF 10:00. No other inputs, duties, warnings or outstanding questions for Ranger. All three dates go out separately **after** setting up the filing and row. Leave the ordinary till-date tick at its default. Use distinct saved worlds.
- **Three days.** File Ranger's REVIEW 09:00–10:00 Wed–Fri. If it lands Wednesday, Reject there. On Friday press Accept in Personal Inputs. Expect EARLY, REVIEW, BRIEF, ring REVIEW. Drag REVIEW onto BRIEF. Copy Friday to B, pick A and issue the three days. Both Friday plans now EARLY, BRIEF, REVIEW, the filing says Wed–Fri and prints till Friday. On Wed and Thu check Personal Inputs refers to Friday. Neither has a programme row for REVIEW.
- **One day.** Make the same start with REVIEW filed for Friday alone. Same Friday drag, copy and issues. No printed till. No Wed or Thu filing. Both starts read **0** on each day.
- **Here** means the schedule open at Mon 20–Sun 26. **Away** means open Mon 13–Sun 19 and leave it there. Find 22–24 July in Inputs without bringing up next week's schedule. Check the week heading before leaving for Inputs. For an Away sequence **do all its edits before opening the target week**, with no pick, sort or save of a schedule between. Use a fresh run stopped at each intermediate result to inspect it. Repeat the whole sequence without looking in between, then open the week and reload.
- **Window** = Inputs → List → REVIEW → dates, first then last (twice on one day) → Save. **Bar** = Inputs → Calendar → carry the bar from its first day to the named date, release and check both ends. It keeps its length. Use the window for a cut or stretch. **M** in these tables means whoever made this run, H or R. R edits his own filing. In R’s runs read “ring” as the expected arrival on his own action, invisible to him. Confirm its appearance on H’s matching run, never by signing in as H after R. Use the same hand for the whole run unless a pick is assigned to H.
- **After every Save or drop in 4-17 to 4-20, including every repeat**, read the range in Inputs. Check Wed, Thu, Fri and any day touched on either side. Only the stated day has a programme row, exactly one on the live plan and one in its place on each alternative when looked at. On every other day the two typed lines stay in the order above. Check the filing on each covered date, none outside, and no duplicate on Common or under Unavailable. A disappeared row fails even if the count is right. Compare all three **To go out** lists with issue. Unmentioned issued dates read **0**. A covered date with the row elsewhere still has its filing. Losing that filing counts once (D114). A change to printed till words counts once on a retained item (D189, D953). Never add those words a second time to a whole item arriving or leaving. No Order for a date or till change alone.
- **Undo and Redo at every step.** On Inputs, before changing hands, Undo once to the **whole preceding row of the table** (first step to the issued start), Redo once to this row. Press Undo and Redo straight after the Save, before any plan is picked: a pick is an Undo step of its own, and it clears the Redo. Check dates, each list, count, makers and marks again. Read the other plan in a separate repeat, or as the very last press. Neither rings. For Away or R use separate repeats ending just after Undo and just after Redo, then open the week as H for each comparison. Keep a clean straight-through run as well. Check a fresh arrival's ring in a separate immediate pass by H. Wait out any previous ring first. Opening a week late never starts the timer.

### 4-18. DATES — Thursday holds it until Friday alone

**PC · One day · Window Here and Away, each as H and as R.** Start again for each run. For the first press use Thursday twice. On the next use Thu then Fri. Finish with Friday twice.

| Press | EXPECTED |
|---|---|
| Move Fri to Thu. | Wed MAP, CAR **0**. Thu **KIT, REVIEW, BUS**, **1** addition M. Ring REVIEW on Thu. Fri EARLY, BRIEF, **1** removal M. |
| Stretch Thu to Thu–Fri. | Thu **KIT, REVIEW, BUS**, till Friday, **1** addition M. Fri EARLY, BRIEF, **1** REVIEW on Thursday M. It is covered again but its row stays on Thursday. No ring. |
| Cut to Fri alone. | Thu KIT, BUS **0**. Fri **EARLY, REVIEW, BRIEF**, **1 Order M**. Ring REVIEW on Fri. No till, no missing meeting and no time change. |
| Undo the cut, Undo the stretch, Undo the move. | Thu middle with till, then Thu middle without, counts **1** each day M both times as above. Then Thu empty of REVIEW, Fri EARLY, BRIEF, REVIEW. **0** both. |
| Redo three times. | Thu middle, Thu middle with till, Fri middle. Read the three rows above in order, no rings. |

Keep Wed **0** throughout. For the first three steps, Thu shows **1** while the row is there even when its words change, since that whole item is new to Thursday. After the final Redo look at B, pick B and pick A. Friday EARLY, REVIEW, BRIEF, **1 Order M** at the cut after each. For R's run H does the picks after sign-in. Drag REVIEW onto BRIEF on A for **0** there. B still shows EARLY, REVIEW, BRIEF.

**Bar and window together.** Here R, Away H. Move by bar on the first press, stretch and cut by window. Same three rows. On a separate copy drag BUS onto REVIEW on Thursday after the first move as H. KIT, BUS, REVIEW, **1** addition H. The stretch leaves that precise order and count. The cut restores KIT, BUS **0** and puts REVIEW between EARLY and BRIEF, **1 Order H**. Undo the cut restores the dragged Thursday.

**Picture:** Thursday before and after the stretch, Friday covered but without its row, the final return on both plans and the two different Undo results.

### 4-15. Load the issued day over a drag and a rejection

**PC · S → H · Ties, A and B alike, A issued.** D4885, D98, D4781, D4785, D4780.

| Press | EXPECTED |
|---|---|
| S drags LUNCH onto STORES. | LUNCH, STORES, REVIEW. **1 Order S**. |
| S rejects REVIEW. | LUNCH, STORES. **2** removal S and Order S. |
| H chooses Original. | Read-only STORES, REVIEW, LUNCH. Live A remains LUNCH, STORES. **2** S. |
| Load onto working copy. | The confirmation names **1 edit**, the drag; the rejection is not counted. Nothing discarded yet. |
| Keep editing. | Live A LUNCH, STORES. **2** S. No box. |
| Load Original, confirm. | STORES, LUNCH. **1** removal S. No ring. **Box REVIEW, Ranger, Rejected**. Note: "Friday is back to the Original, but 1 input is left out. Viewers still see the Original." |
| Load Original again. | The same list, count, box and note. No confirmation. |
| Undo once. | **LUNCH, STORES. 2** removal S and Order S. No box. |
| Redo. | STORES, LUNCH. **1** removal S. The box is back. No ring. |
| Pick B. Pick A. | After each STORES, LUNCH. **1** removal S. No box. |
| Undo once. Undo again. | B then A. Each STORES, LUNCH, **1** removal S. The box is back on A. |
| H accepts REVIEW. | STORES, REVIEW, LUNCH. **0**. Ring REVIEW. The box is gone. |
| Undo. | STORES, LUNCH. **1** removal S. The box is back. |

Look at Original again. It remains STORES, REVIEW, LUNCH, with its issued signatures.

**Picture:** the confirmation, the load with its box and note together, the two S lines after Undo without the box, and the unchanged issued face.

### 4-21. One date in two squadrons

**PC · Fri 24 · three runs of each table.** D96, D98, D175, D4882, names plan §12, 8 (iv). Use the same browser store for both squadrons. Start afresh for each cell below. S selects **142** for his presses. Sign out to check the other squadron as its own admin, after the Undo checks. Use separate repeats stopped at each result for that check.

| Act on | Who presses Load and, on a fresh draft, Templates | Other day to inspect |
|---|---|---|
| 142 | H | K checks 149 |
| 142 | S | K checks 149 |
| 149 | K | H checks 142 |

**Other day each time.** In the other squadron only, type WATCH 08:00 and COACH 10:00. File its own member's MEET 09:00–09:30. Drag MEET onto COACH. Copy B, pick A and issue A. Both show WATCH, COACH, MEET. Put CHECK in WATCH's remark as that squadron's admin. Live A **1** remark K on 149 or H on 142. Sign the four again without publishing. Photograph both plans, time, filing, count, name, change time, four names, issued copy and last History entry.

**After every press below** that other day keeps exactly that picture. In particular MEET stays last, once, and never appears on the day being worked on. No new History line, ring, Order or changed signatures there. Also leave Friday and come back, then reload and check both squadrons. A refusal for the other squadron's input fails just as a silent move does.

**Load.** In the squadron being worked on, make Top with a local person's REVIEW, issue Original. P = H, S or K from the table.

| Press | EXPECTED |
|---|---|
| P rejects REVIEW and accepts it again. | EARLY, REVIEW, BRIEF. **1 Order P**. Ring REVIEW. |
| Original → Load onto working copy. | Confirmation for **1** edit. Still EARLY, REVIEW, BRIEF, **1 Order P** on the working copy. |
| Confirm discard and load. | Load goes through. **REVIEW, EARLY, BRIEF**, **0**. No ring, no box: the version's own place for it. |
| Undo. Redo. | EARLY, REVIEW, BRIEF, **1 Order P**. Then REVIEW, EARLY, BRIEF, **0**. No ring. |
| P rejects REVIEW, then loads Original. | EARLY, BRIEF, **1** removal P. **Box REVIEW, its person, Rejected**. The other squadron's Friday shows no box. |

**Day template.** In the target squadron make a separate draft Thursday with only typed PACK 08:00, VAN 11:00 on Ground. Save by **+ Save this day as a template** as KIT RUN. Start Friday on draft Top with its own local REVIEW. Use a separate world from the load. A published day refuses templates.

| Press | EXPECTED |
|---|---|
| Friday Board → Templates → KIT RUN. Stop at confirmation. | Still REVIEW, EARLY, BRIEF. Draft. |
| Confirm application. | Goes through. **PACK, REVIEW, VAN**. Draft. No ring. REVIEW absent from the template goes to its time among the new rows. |
| Undo. Redo. | REVIEW, EARLY, BRIEF. Then PACK, REVIEW, VAN. Draft, no ring. |
| From the fresh draft reject REVIEW. Apply KIT RUN and confirm. | EARLY, BRIEF until confirmation, then PACK, VAN. REVIEW still rejected. Draft. |
| Accept REVIEW. | PACK, REVIEW, VAN. Ring REVIEW. Draft. |

**Picture:** the squadron and Friday above both lists, the successful load and template, and the untouched signed change in the other squadron each time.

### RET-1. Away and back is no change, and one load after another

**PC · S → H · Friday: BASE 11:00 typed, REVIEW 09:00 for Ranger, issued as Original. Found by the code's readers, 1 Jan 27.** D98, D4165, D4885, D4780.

| Press | EXPECTED |
|---|---|
| S moves REVIEW to Thursday on the Calendar. Types a remark on Friday's BASE and takes it off. Types a line on Thursday. | Fri BASE, **1** removal S. |
| S moves REVIEW back to Friday. | Fri REVIEW, BASE. **0**. No Order, no removal, To go out empty. ORIG, its issued Signed line as it was. Publish AL1 not offered. RECORD the four working sign-off boxes (publishing empties them, and nobody has signed since). |
| Opens the next week, comes back. Loads Original. Undo. Redo. | At the load **0**, the same two lines, note "Friday is already at the Original.": with nothing waiting a load is no Undo step. So Undo takes back S's move: Fri BASE, **1** removal S. Redo: REVIEW, BASE, **0**. |
| S rejects REVIEW, signs, publishes AL1. Loads Original, then AL1. | At Original the box: REVIEW, Ranger, Rejected. At AL1 no box; note "Friday is already at AL1." |
| S accepts REVIEW, types a new line EXTRA 14:00 (so that each load changes the day and is a step of its own), puts it out as AL2. Rejects REVIEW. Loads Original, then AL2. Presses ✕. Undo. | A box at each load. ✕ closes AL2's alone. At the Undo Original's box is back. |
| Fresh copy: S puts the red box on REVIEW. Loads Original. | The red box stays. **1**. The note says one change to a member's input stays pending. |
| Fresh copy with LATE 12:00 and LAST 13:00 typed, REVIEW dragged under BASE before issue. S moves REVIEW away and back; H drags LAST onto LATE. | REVIEW, BASE, LAST, LATE. **1 Order**, "Saber, Hunter": the newest last. |

**Picture:** Friday at 0 after the return, beside Thursday; the ✕ and the Undo; the two names.

### RET-2. An amendment withdrawn: the marks are made again (new, 1 Jan 27)

**PC, then the first row on the phone · S · Friday: BASE 11:00 typed, REVIEW 09:00 for Ranger, issued as Original.** AM20, AM37c, D98, D101, D2618, D2619. A mark says "differs from the version that is out now". After each press look at every box of both rows on the Board and on the Week.

| Press | EXPECTED |
|---|---|
| S rejects REVIEW, signs, publishes AL1. Accepts it again, types its start 09:15. Presses **Unpublish** on AL1. | **1**, the time. 09:15 alone waits with a dotted line. The name REVIEW has no mark, nothing says a row was removed. |
| Signs, publishes AL1 again. Opens View-only Sched. | 09:15 alone wears AL1's solid line. REVIEW's name has none. |
| In a copy saved just before the Unpublish (a reopened copy has an empty Undo list): press Unpublish there, Undo, Redo. | At the Undo the marks as they stood before the press. At the Redo as in the first row. |
| Fresh copy, issued without REVIEW. S files REVIEW, publishes AL1, sets its times to 09:10 and 10:20, Unpublishes AL1. | **1**. The name REVIEW alone is marked; its times and its person are not. The same once AL1 is out again. |
| Fresh copy. S adds a second person to REVIEW, publishes AL1. Rejects REVIEW, publishes AL2. Accepts it, Unpublishes AL2. | **0**. The second person wears AL1's mark again, as he did when AL1 was the newest. |
| S types a line BRIEF 13:00 on that copy, signs, publishes AL2. | BRIEF wears AL2. The second person still wears AL1's, older now: a dot. REVIEW's name wears nothing. |
| H changes the front seat of a jet, AL1 goes out, he changes it again, Unpublishes AL1, puts the first man back. | The seat waits with one mark after the Unpublish; **0** and no mark once the first man is back. |

A line TYPED BY HAND that the withdrawn amendment added is marked where it holds something: its empty boxes wear nothing (D4963).

**Picture:** both rows after each Unpublish, dotted, and after each publish, solid, on the Board and on View-only Sched.
