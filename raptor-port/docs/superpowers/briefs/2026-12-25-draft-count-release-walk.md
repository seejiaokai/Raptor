# The walk of what [DRAFT-COUNT-HANDOVER] releases (chat 595, 25 Dec 26): the order for walkers 1 to 5

Folded by the host from two blind lists (`2026-12-25-draft-count-release-scenarios-opus1.md`, S1 to S34; `…-opus2.md`, 1 to 35). Each walker reads "Every walker" and its own part only.

## Every walker

A live walk, not a bug check of its own: write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. You are blind: open no evidence sheet, no `HANDOFF.md`, no code read, no scenario list, no other walker's branch or part.

1. Your message names a commit: `git fetch origin <commit>`, check it out; print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, `npm run build`; print the bundle's name from `dist/index.html`.
2. Clock: `timezoneId: 'Etc/GMT-8'`, set with `ctx.clock.install` to Mon 13 July 2026, 09:00 and left RUNNING; print the date the app shows. The demo week is 13 to 19 July.
3. Serve: `npx vite preview --port 4610 --strictPort` in the background. Open '/' (never `?fresh=1`, which keeps nothing). The demo admin (Saber) and member (Ranger) are in `raptor-port/e2e/app.ts`; never print a password. Make Hunter a second admin first: Admin → Users, a sign-in for him.
4. Desktop: `executablePath: '/usr/bin/google-chrome'`, 1229 wide. Phone: 402 wide in WebKit; with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. Start each browser script with `node --import=file://<raptor-port>/scripts/pc-browser.mjs`; close every browser from inside it, never `kill -9`.
5. Read `raptor-port/docs/walk-scripts.md` §3 to §7. A passing recipe (clock, sign-in, the window's selectors): `raptor-port/scripts/handpass/changes-view-look.mjs`. Where to click: `raptor-port/docs/find-your-way.md` (never in the plain-user round). Every change by the app's own controls, never by a call into its code.
6. **Two people:** by turns in ONE tab, signing out and in. Undo empties at sign-out: where the order says "his Undo, after she looked", keep his tab open beside hers in the same browser and reload hers before each look.
7. **Clean:** before a scenario Saber, Hunter and Ranger each open the week from the top clock (Ranger: each day) and press "✓ Mark all as seen".

**AGREE, asked after every step for the person looking:** write down the heading on Edit Schedule, View-only Sched and the Scheduler Board, the gold dot, the ⓘ panel, the window's day dots, Edit Schedule's top clock, the OG tags, and "New to you" (its number and its lines). The first six must say the same. "New to you" goes line by line and may be higher. **And: is every change in "All changes", under "Everything"? One missing is always a FAIL.**

**How "N new" counts:** another person's change is new until you press "✓ Mark all as seen"; looking marks nothing; your own never is. A change you saw, put back by another: 1. A change and its put-back, neither seen: nothing. Your change put back by another: 1. You change the same place yourself: theirs is settled, and the place it left still counts. A move on one day 1, a swap 2, one seat's replacement 1. One changed input 1, its row included; a known shared input 1 for each person in or out. No sign-off counts. Publishing adds nothing. Another's withdrawal of the newest issue you marked seen while it was out, or issued yourself: 1 while it stands. An Inputs calendar note, an input's documents, its LATE mark and a day title add nothing and are never NEW. "Nothing" on a touched day is the clock alone.

**Not findings:** "New to you" listing a change and its unseen put-back, or one you settled yourself, beside a heading with no number; the ⓘ panel naming only what is pending when both stand; no line for a row moved by its arrows or grip, the red box, "information only" or one section's own Auto sort; "new" with no two-week limit; no number on the Mark button; a man moved between two items listed under both; "New to you" listing a grade or a balance; a scheduler who is not an admin. A fault that has nothing to do with this: one line under OLDER.
**RECORD** means write down exactly what each place says and its picture; never a PASS or a FAIL. Beside every wrong or odd number write ORDINARY or RARE: would a scheduler meet it in a normal week?

**Deliver.** Every 4 scenarios, and at the end, push to `claude/cloud-walk-595-release-<1 to 5>` (or the branch your session was given): a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (no `.log`) and every picture (names: letters, digits and - only). No pull request, never `main`. The repository is public: before each push look through the report, steps and pictures for tokens, environment values (the `thinking=` line is fine), personal details or place names.
A FAIL is repeated once from a fresh browser before it is reported, with the exact presses. When a step fails, ask why and click further in. After 4 failed tries at one gesture: NOT DONE and say what stopped you.
**Report:** commit, bundle, the app's date, browser versions, the `thinking=` line, start and end times; every scenario PASS, FAIL, RECORD or NOT DONE with what showed and its picture; oddities; OLDER; page errors, console errors and failed requests; the number of pictures; your branch; last line "END: <done> of <planned>".

## Walker 1: a day's planning, drafts, the schedule's own changes

Desktop; 2, 4 and 6 on the phone too. Hunter acts, Saber looks, unless said.
1. A start 07:40 to 07:50, unseen; put back by typing; the same on another day by Undo: nothing. Seen first, then put back by typing: 1; by his Undo: 1; his Redo after that, unmarked: nothing.
2. A man dragged between two items, then on to a third; a swap; a replacement in one seat; a man taken from Tuesday and put on Wednesday: 1, 2, 1, and 1 on each day. OG on the arrivals alone, on all three pages. One slow drag and one quick flick each.
3. Hunter types 07:50; Saber, unseen, types 08:00: nothing new to her; Hunter then sees 1, and types 08:10: 1 for her. Hunter moves a man A to B; Saber puts another man on B: A still counts, B wears no OG.
4. Saber puts Ranger on a seat; Hunter takes him off: 1, the empty seat no OG. Saber puts him back: nothing for her, 1 for Hunter.
5. A Ground Programme row added and filled (name, start, end, remarks, a man): RECORD the number, 1 expected. Saber marks; Hunter deletes the row: 1. Added, filled and deleted unseen: nothing. The same for a flying line, a duty row, a sim row, a Common Programme row and a whole wave.
6. A line cancelled with a reason, marked, restored: 1, then 1; both unseen: nothing. On a flying line, a duty, a sim and a ground row.
7. A day note, a scheduler-only one: 1 each. "Make public" pressed on it: RECORD. Ranger on View-only Sched: RECORD what he is told and whether a scheduler-only note's words show to him.
8. A day template on a draft day where Saber typed three names and two times: RECORD number, OG tags, list; then Hunter's Undo. The same template on a day never touched: the clock shows at once, without another press. Nothing Hunter did earlier leaves "All changes".
9. A second plan made, two rows changed in it, switched to and back and to it again: RECORD each number. No OG on a man who is not there; a day that looks different to Saber has a number.
10. "Sort all" on a day out of order; its Undo: RECORD; on a day already in order: nothing. Then one section's Auto sort and its Undo: RECORD every place.
11. A formation's Blue / Red answer changed; a warning hidden, marked, flagged again; its row deleted; an OIL Earn switch off and on; an in-time line and a traffic line changed; a jet's stores: RECORD the counts; every one listed.
12. Fifty small changes over the week, a dozen Saber's own; she marks Wednesday, then the week: Wednesday alone clears, then all.

## Walker 2: inputs, the calendar, documents, leave

Desktop; 1, 5 and 9 on the phone too. Hunter acts, Saber looks, unless said.
1. The Inputs calendar, a day of this week: a note added, a person added, reworded, moved to another day, put above another note, removed; each step's Undo and Redo: no number, no dot, no NEW, "New to you" empty and its button grey, after EVERY press. The lines stand under "Everything". A day title typed and cleared, Undo, Redo: the same.
2. Ranger's Tuesday meeting, known to Saber, on the programme. A document alone, its Undo and Redo: nothing. Time and document in one save: 1, the document's line without NEW. Time alone, marked, then his Undo: 1.
3. The LATE mark dropped and put back, Undo and Redo: nothing. Dropped and the remarks changed in one save: 1.
4. **What a document proves.** Hunter files an input for Ranger; Ranger, who has not looked, adds a document to it: RECORD whether the filing is still new to him (it should not be). Hunter deletes the input: 1 for Ranger. The same with Saber adding it to an input Ranger filed and Hunter deletes; and with the LATE mark in place of the document. A new input filed WITH a document: 1.
5. Ranger files a meeting by phone; Hunter puts it on the programme, retimes it, moves it to Thursday, deletes it; Saber marks between: 1 each time; the move 1 on Tuesday, 1 on Thursday, 1 on the top clock. The whole run again unmarked: nothing at the end. Every door on both days opens a list with a line in it.
6. A shared meeting Tuesday and Wednesday, known: two men added and one taken out: 3 on each day, 3 on the top clock. Then one man replaced by another, then a new time: RECORD. An unseen filing for four, then one out: 1. Saber marks from Tuesday's list alone: RECORD Wednesday; never half marked.
7. An input spanning this week and next: marked from this week; look from next week. Hunter changes next week only: this week's numbers do not move; next week's show when it is loaded.
8. Leave: Ranger bids; Hunter approves, moves it, takes the approval back; refuses another bid: RECORD each day's numbers for Saber and for Ranger. A balance, a grade and a CAT changed: RECORD.
9. In one sitting: a calendar note, a document on Ranger's input, one man moved, the same day: 1 everywhere, OG on that man alone; after "Mark" nothing is new.
10. An input filed for a man; Hunter then posts him out before its day. Saber presses "1 new" or the dot: no empty list; RECORD whether she can clear the number at all.
11. The input changed from the Inputs page, the calendar, the Board and Edit Schedule's day: the same number each way. An unchanged save: nothing.

## Walker 3: publishing, signing, withdrawing, "N pending" beside the live app

Desktop; 1, 2 and 6 on the phone too.
1. Hunter signs four, clears one, signs it with another name, publishes: Saber and Ranger see the clock alone, no NEW, the Mark button grey. His Undo and Redo of the publish: still nothing. On a signed day he retimes one row: exactly 1, whatever boxes clear.
2. Hunter puts out AL1 with a new start; Saber marks while it is out; he withdraws it with Unpublish: "1 pending" with its dot, one NEW line, "AL1 withdrawn"; Mark clears the dot, not the number. Again, but he puts it out before she looks: nothing. Again with the Original: "1 new", no pending.
3. The same by his Undo of the publish, his tab kept open: 1; RECORD the words of the NEW line; his Redo: nothing.
4. Saber puts out AL1 herself; Hunter withdraws it: 1 for her, nothing for him. Saber marked AL2; Hunter withdraws AL2, then AL1: 1. An issue she only looked at, with nothing to mark: withdrawn, nothing.
5. An account made on Admin → Users after Tuesday went out: signs in, sees nothing new; Tuesday is withdrawn: RECORD what he sees.
6. Published Monday, Saber's two changes and Hunter's one: "3 pending" with its dot for each of them. The dot's list; Mark; the dot gone, "3 pending" the same; the press now opens "To go out".
7. "To sign" while a box is empty, "To publish" once four stand, "To sign" after another change, gone after the publish: straight after the waiting amendment, on the three pages, never on the issued face. A greyed Publish pressed: what it tells you.
8. **Beside the live app.** Build `main` too, commit named in your message, in a second worktree, served on 4611 (its own browser storage). On both, one published day, the same steps, reading after EACH: a seat; start and end on one row; a move; a swap; a replacement; a note; a scheduler-only note; a ground row added, filled, removed; a cancel; an input filed, retimed, taken off the programme, deleted; one man out of a shared input; a plan switch; Sort all; the Undo of each. "N pending" on the heading, the Board, the Amendments box, "To go out" and "Discard N edits" is the same number in both. Any difference is a FAIL.
9. A version loaded back onto the working copy, with something new and something pending; a publish with two people's changes in it: RECORD who then sees what.
10. After 2, 4 and 6: reload, sign out and in, next week and back: the same numbers, the same lists.

## Walker 4: every place it shows, the doors, the member, the phone

Phone and desktop for all.
1. Ranger on View-only Sched, one draft day and one published with changes waiting. The issued face: the clock alone, "All changes" on "Everything", though the working copy holds news. The working draft: one count in sight, never two; "New to you" with the dot, "To go out" without. No top clock, no "Read only" line at the window's foot. His Mark leaves Saber's news alone.
2. The doors: "N new", "N pending" with and without its dot, a day's clock, the top clock and the Board's History, each with and without something new: the right tab, never an empty "New to you". A second press of the top clock and of History closes.
3. The Board: History on a day with news and one without; the arrows to another day with the window open; ✓ Done with it open; Hide and Show. The strip's count is the week's. The button looks the same either way.
4. Saber looks at the Original from the plans button, then at a saved plan, with news and pending on the day: no "new", no OG, no "To sign" in the look; all of it back after; the top clock unmoved.
5. Phone, by finger: "2 new", a line tapped (is the change in sight, clear of the slim bar?), Show, a gold dot on the schedule tapped, Hide, ✕. A picture 100ms after each tap. Fling the page to its foot and back with the window up.
6. The window: Item and Who, a fold, "Affects schedule · Everything", "Show everything", a day dot, the week; close, reopen. The numbers never move because of a view. A long list scrolled, then another tab: its first line in sight.
7. By keys: Tab to a count, Enter, the tabs, the choice by arrows, "✓ Mark all as seen", Escape: nothing worse than a mouse gives, the keys back where they came from.
8. The heading's states on one page after another: untouched, clock, "1 new", "12 new", "12 pending" with and without its dot, signed, published with nothing waiting, withdrawn, a look, today: a picture of each, and the height and every control's place MEASURED. Only the line of amendments may take a second line; nothing else moves; "N new" has the look of "N pending". (Fit and wrapping are judged on the PC; report your figures.)
9. Close the window by each of its ways from each page, over ALL AVAIL, the Traffic window and day details; change page, week and person with it open.
10. The page left open past midnight, then reopened: "· Today" and the counts.

## Walker 5: the plain user, then the breaker

1. PLAIN-USER ROUND, no guide open, about 25 minutes, one world, Monday published, the rest draft. Saber (desktop) plans Tuesday: a wave, two crews, a ground item, a note, one Undo and Redo. Ranger (phone) reads what is new, marks it, files a Wednesday appointment with a document. Hunter (desktop) reads the top clock, marks Wednesday, moves one of Saber's men, swaps two, retimes her ground item, cancels a line, Sort all, a calendar note; signs and publishes Tuesday; retimes Monday. Saber (phone) notes every heading first, opens each, changes one thing Hunter also changed, marks, signs and publishes AL1, goes to next week and back, reloads. Hunter withdraws Tuesday, corrects it, puts it out again. Then all three look. At every hand-over and for every person: **does the number match what was done, and can I find every change?** Every control that opens or closes something pressed. Say what confused you.
2. Then break it. At least 14 orders of your own, most of them ORDINARY, aimed at: a change missing from "All changes"; a count that never clears; a number on one page and not another; one person's Mark reaching another's; something counted twice, or a real change counted 0. Among them: a row changed, dragged above another, changed again, deleted; an input changed, then its row on the schedule; two people changing the same row in turn three times; a mark pressed on a day, then on the week, then the same change undone; a withdrawal, a new publish, a second withdrawal; a document and a calendar note mixed with real changes and undone together; a reload in between; presses in quick succession. After each, press the last button again after a switch of page and check what was kept after a reload, not only the screen.
