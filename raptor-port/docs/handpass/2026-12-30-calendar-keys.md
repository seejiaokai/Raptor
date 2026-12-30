# The calendar's keyboard cursor, always in sight — evidence (30 Dec 26, chat 669, overnight)

[CALENDAR-KEYS-UNSEEN], branch `claude/holiday-drawings-669` (on `claude/holiday-warning-623`, pull request 1092, not merged). The plan `docs/superpowers/plans/2026-12-30-calendar-keys-plan.md`, cleared as `V-9a2f9444`.

**The fault, on the live app too.** On a computer, in a window with little room, the arrow keys took the calendar's cursor to dates behind the form's buttons, under its title or below its foot, and Enter picked a date nobody could see.

## The eight answers and the tier
1 Money NO: which date is picked and what is saved are as before. 2 Published record NO. 3 Saved data NO. **4 Shared drawer YES:** one calendar in every window that has one. 5 Gesture NO: no new key or control; the old keys now also scroll. 6 Surface NO. 7 Roles NO. 8 Warnings NO. **Tier WALK, medium risk. The walk first, then the read (D4692).**

## Sizing, before any walker (30 Dec, 05:10)
1. **Type:** D (one thing drawn in many windows) and E (what lies over it).
2. **What only a walk finds here:** what covers the cursor in each window, at each size, with the keys where the app's own presses leave them; a press while a key is held; a message coming; two engines. The tests carry: the Holidays form at 450 and 456 (WebKit too), the event window, both input windows, "Jump to a date" on the board, the OIL question, Admin's date box and range, Approvals at 370.
3. **The ledger on D and E:** such walks found places never wired up, and parts pinned over others; one session a walker, 25 to 45 minutes.
4. **The walk chosen:** two fresh Opus on his PC, one after the other (his "Low"), on the frozen build, the build before the change beside it. Walker 1, who signs off: the plain-user round and 12 rows, every window. Walker 2, the breaker: 12 rows, the orders. Two lists designed blind (Astra 27, a fresh Opus 28), joined by the host. First estimate: 45 minutes each.
5. The ledger's row: after the walk.

**The host's own route first,** both builds: Holidays dragged to 450, a holiday waiting, 19 key stops: 19 out of sight before, 0 with the change. Two mends before the walk, each with a test that failed first: a very low Approvals list cut the date though a whole row fits (the fresh Opus's scenario 1); Option+Tab, Safari's way from button to button on a Mac, was not followed (the builder's find).

**Scenarios set aside, each with its reason**
- Astra 14 to 24 where they ask what is picked, saved or refused ("as before"): nothing there changed; one pick and its result is checked in each window of walker 1's rows, and the calendar's own tests (`datecal.test.tsx`, 75) hold the rest.
- Astra 22, all six posting boxes, and 27, the other doors to the OIL question: one floating card and one question, each one piece of code (`DateBox.tsx`, `OilConfirm.tsx`); two posting boxes and one more door are walked.
- The tablet with keys on its screen (Astra 12, Opus 27): a tablet's screen keys have no arrows and no Tab, so the two cannot meet; the phone rows look at the lift alone.
- "Not saved" showing (Opus 28): kept, in walker 2.

**The lessons of §7.11, checked once at sizing**
- Held by a row: 3, 5, 12, 22, 34, 35, 36, 38, 41 (walker 1); 4, 17, 19, 31, 39, 40, 45, 47 (a pinch: only on a phone, row 1.12), 52, 60 (walker 2); 14: the windows were found by searching the code, twice, blind; 61: the cure sits in the calendar itself, not in each window; 28 and 30: row 1.12.
- Cannot apply: 1, 9, 11, 18, 23, 23b, 32, 33, 37, 44, 48, 53, 63, 65, 68, 69 (no figure, words, list or saved answer changes); 2, 7, 13, 20, 21, 24, 26 (no finger's gesture changes; what only his iPhone shows is named for his look); 6, 10, 15, 16, 25, 27, 29, 42, 43, 46, 49, 50, 51, 54, 55, 56, 57, 58, 59, 62, 64, 66, 67 (no bar, clock, question, right, count or kind of row is touched); 8: no drawing, nothing new on screen.

## Roll-call: every window with the calendar (walker one's, pressed)
| Place | Shows the cursor whole | Tab followed | What stood over it | Row |
|---|---|---|---|---|
| Holidays form | yes; part of a row where none fits (D4748) | yes | title, buttons, messages | 1.1 to 1.4 |
| Input window: Inputs' List, SANS, Medical, Scheduler Board | yes, 0 of 274 stops hidden | yes | title, buttons | 1.7 |
| Input window from Edit Schedule's Unavailable | must not: it has no calendar there | | | 1.7 |
| OIL question, "Only some days…" | yes, 0 of 82 | yes | buttons | 1.8 |
| Jump to a date: week, board, View-only | yes, 0 of 150 | yes | nothing | 1.9 |
| Event window; a day's "Pick a range" | yes | yes | the title | 1.5 |
| **"+ New period"; "Open for bidding"** | **NO at one stop, in a browser about 380 high or less: STOPPED, his to decide** | yes | the window's own title | 1.5 |
| Approvals, "Pick dates…" | yes, after the mend; under the note only until the next key | yes | filter row, note, top bar at 690 wide | 1.6, 2.1 |
| Inputs List's dates; Admin → Data, both forms | yes | yes | the top bar on Data | 1.9 |
| The floating card, eight boxes | yes, at 320 and 280 | yes | the card's edge | 1.10 |
| Inputs' and SANS's month titles | yes | yes | nothing | 1.11 |
| OIL tracker's Range; a "New leave war" sheet dragged below the screen | must not: nothing scrolls there | | | [CALENDAR-CUT-LOW-WINDOW] |

## STOPPED, 30 Dec, 07:35: his word is needed (D4597)
Walker one does not sign off: 12 of 13 rows pass, 1.5 fails at one stop in two windows. By D4597 the same kind of fault in the same piece, still there after the redesign by a fresh Opus and a fresh Astra, is not patched: the chat stops and tells him. **Said plainly: the note's mend above (walker two's 2.1) was already a patch of that kind, made at 06:20 before the ruling's row was opened; it is in the branch, tested, and he is told.**
- **The case:** Saber (admin), Leave War, a browser about 320 high, "+ New period", the dates, Down twice: the date goes behind the window's title; the next key brings it back. "Open for bidding", exact days, the same. Before the change that stop was hidden as well, below the window's foot, and 27 and 30 more with it.
- **The cause, read in the code, not tried:** the title sticks to the window's top only once the window has scrolled a little. On the first press it still stands lower, so `sightOf` meets nothing at the very top and takes the whole top as free; the scroll then brings the title up over the date.
- **The cure proposed, not built:** look again after the form has moved, and put it right in the same moment. A few lines in `showCursor`, a test that fails first in both windows, a short walk of the windows with a title, then the reads.
- **Not done because of the stop:** the two code reads, the break tests, the unit files on GitHub, the ledger's row.

**A fresh Fable's review, on his ask (30 Dec, 12:10 to 12:21), read only:** the design is right; the cause above confirmed in the code (`bidpicker.css`, the title sticks only once the form has scrolled). Its word: build the cure, as a rule and not a title case: look and move again until a round moves nothing, three rounds at most. New: Enter takes a date wheeled out of sight (pressed by the host, the live app too; [CALENDAR-KEYS-LEADS] (3)). The tests' gaps it named: no form whose title sticks late; the Safari test skips without a word where that engine is not installed.

## His word, and the cure (30 Dec, chat 672)
**His words, 30 Dec, about 20:35:** "4 yes, 5 yes, both cures the way Fable's review says" (`docs/superpowers/briefs/2026-12-30-holiday-bell-his-answers.md`). A go-ahead for this job alone, no ruling.
- **Built as that review has it:** `showCursor` in `src/ui/sight.ts` looks and moves again until a look moves nothing, three looks at most; a rule for whatever comes to lie over the date, no title case.
- **Red first:** a unit form whose title sticks only after a scroll (the date ended 17 px behind it), and both windows at 320 high in Chromium, each at the one stop the walk found (`e2e/calendar-keys.spec.ts`, "from the first press on"). Guard: a list taller than its room is moved once, and the same key again moves nothing.
- **Still owed:** a short walk of the windows with a title, the two reads (one Astra, one fresh Opus, blind, each holding the work against the slip `V-9a2f9444`), the break tests, the ledger's row, the full check.

## The walk
**Walker one, who signs off** (06:25 to 07:32, on `index-BbIvBIGk.js`, the build with the three mends, the one before the change beside it; 851 pictures, `D:/raptor-work/669/walk/shots/a/`): 13 of 13 rows walked, 12 pass. Of the stops counted, hidden with the change and before it: Holidays 0 and 112 of 112; Tab round it 0 and 21 of 34; the lists 0 and 17 of 19; the OIL question 0 and 39 of 82; Admin → Data 0 and 13 of 58 in each form. About 2,900 stops more at 35 heights: none but the one above. The plain-user round: a holiday, a course and a leave landed on every page; the pictures alike but for the course window, taller than the screen, which now follows the keys. The phone (WebKit, upright and on its side): every place after 37 taps the same on both builds. No console or page error. Kept: `kept/2026-12-30-calendar-keys/everyday-new-ranged.png`, `new-period-date-under-title.png`.
- As built, not a find: with "Pick dates…" open a mouse press on Approve only shuts the calendar, on both builds; the code says why (`ApprovalsPage.tsx`: a press on what the calendar's closing moves is taken, so the wrong line is never approved).
- For the guide (`docs/find-your-way.md`), hard to find: "+ Input" stands only on List; on a phone a holiday's "+ Add" is behind the Holidays tab; "Post in" is behind ⋯; Upchit's Date is under Medical, a man's card.

**Walker two, the breaker** (05:28 to 06:18, on `index-C04mNe0G.js`, the build before beside it; 413 pictures, `D:/raptor-work/669/walk/shots/b/`): 12 of 12 rows, 11 as they should be, one not.
- **2.1, not:** Approvals in a narrow window, the note with Undo standing: it covered the date the keys were on though a whole row fitted above it (860 x 420, 768 x 400, 1100 x 460); hidden before the change too. The change measured what the list declares it keeps clear, not what lies there. **Mended the same hour:** the room is now read down to the first thing that lies over it, whatever it is; the unit test and the browser test failed first. Pressed again by the host with real keys at the three sizes: whole, above the note. Kept: `kept/2026-12-30-calendar-keys/note-over-the-date-before.png`, `-after.png`.
- 2.3, better than before: with an arrow held, a date or › pressed is the one taken in both engines; before, the press was lost where the month turned.
- 2.4: the form moves only by the wheel and by a key, read at every painted frame. Enter on a covered date picks it, as before.
- 2.5: Tab with a calendar left open elsewhere, 141 steps: no difference. On Admin → Data and Inputs' List three controls Tab went to were hidden before and show now.
- 2.7: at the calendar's first and last day the same key again does not bring the date back, on either build: the cursor has not moved.
- 2.10: whole at 200% and at a real 125%. 2.11: whole below the "Not saved" band, where it was hidden before.
- Recorded, left as they are: a fresh arrow pressed while the mouse is held down on a date moves the form as any key does, so the release may land elsewhere; a right press whose release never reaches the page lets a held arrow take one step only, until the mouse moves (made by a browser command, no presses known).
- Older, filed as [CALENDAR-KEYS-LEADS]: Tab moves the Approvals list for a button in sight; Safari's engine slides the Holidays form under a dragged month list.
- No console or page error.

**The short walk after the cure, walker one, who signs off** (20:56 to 21:21, on `index-DnELzG8Z.js`, the build before the change beside it; Chromium 151, WebKit 26.5; 234 pictures, `D:/raptor-work/672/walk/keys/shots/`; the order `docs/superpowers/briefs/2026-12-30-calendar-keys-walk-3.md`, `V-ffcbf09b`): 6 of 6 rows walked; the stop that was mended holds. "+ New period" and "Open for bidding" at five heights from 440 to 300: 510 stops, 0 hidden, and 590 more through six-week months, 0; WebKit at 320, 102, 0; the build before, 102 stops, 46 hidden. The neighbours 204 and 236, 0; each key whole in the first frame painted, nothing moving after; the lists 32 in each engine, no creep; Holidays at 450 and 540, "+ Input", Approvals and Admin → Data, 0. Only a key moves it. No page or console error. The host opened `c-sheet-period-low` and `c-zoom-bidding-foot`.
- **One row fails by the letter, older, the same on the build before:** the date whole, but the lowest 2 px of its ring cut by the window's foot or its title ("Open for bidding" at 320 and 300, the first date). Filed, [CALENDAR-KEYS-LEADS] (4); not mended here.
- Recorded: a key that turns the month may shift the form up to 76 px within the first frame, by the browser and not the app, on both builds.

**The same, walker two, the breaker** (21:01 to 21:27, the same two builds, Chromium 151; 243 pictures, `D:/raptor-work/672/walk/keys/shots-d/`; the order `docs/superpowers/briefs/2026-12-30-calendar-keys-walk-4.md`, `V-0e45b2db`, held once by its checker and mended): 6 of 6 rows, no find. From every place the form can stand, 168 stops, 0 hidden (the build before, 42 of 84); sized between two keys, 183, 10 hidden, all with the sheet dragged half way down and nothing left to scroll, filed as [CALENDAR-CUT-LOW-WINDOW] (2), the build before the same; an arrow held and a date pressed, 80, the date pressed taken; the wheel, then a key, 80, 0; a period picked at 320, made and undone, 4 of 4 as the window's words said; at 125% and 250%, 80, 0. "Keep editing": the box whole and clear of the title, 28 of 28 on each build. No page or console error. The host opened the dragged sheet's picture.

**The last mend, the breaker** (31 Dec, 00:52 to 01:37, on `index-CNU-Uu9O.js`, the builds before the mend and before the whole change beside it; Chromium 151; 264 pictures, `D:/raptor-work/675/walk/keys/shots-d/`; the order `docs/superpowers/briefs/2026-12-31-calendar-keys-walk-6.md`, `V-3b5edaf7`; whole: `D:/raptor-work/675/report-keys-walk6.md`): 6 of 6 rows pass. From every place the form can stand 336 stops, 0 hidden, and finer sweeps of about 740, 0; sized between two keys 144, 0; keys with the mouse and the wheel, 80 runs, 0, every date pressed taken; a period picked, made and undone, 30 checks, 0 failed; at 125% and 200%, 192, 0; "+ Input" and Holidays with their buttons, 72 and 168, 0. Before the whole change 9 to 62 of 84 hidden. The form's longest move for one key 172 (before the mend 296). No page or console error.
- **One find, tiny:** the top 2 px of a date's ring cut by the stuck title, its number whole: "Open for bidding" and "+ New period" at 320 high from one exact place of the wheel (old), and "+ New period" at exactly 155 high (new with the mend, 3 of 84). The host opened the picture. The plan promises the date, not every pixel of its ring: filed with its like, [CALENDAR-KEYS-LEADS] (4).

**The same mend, who signs off** (31 Dec, 01:38 to 02:01, the same three builds; Chromium 151, WebKit 26.5; 145 pictures, `D:/raptor-work/675/walk/keys/shots/`; the order `docs/superpowers/briefs/2026-12-31-calendar-keys-walk-5.md`, `V-6bed3c2a`; whole: `D:/raptor-work/675/report-keys-walk5.md`): **6 of 6 rows pass; signed off.** From a sheet's own top the first key that moves it now moves it 10 to 36, where it ran 146 to 239 before the mend. The two windows' whole round of keys 408 stops in both engines, their neighbours 204, the lists 91, Holidays 44 (dragged so low that 16 px of a row show, the number exactly in the middle each time), "+ Input" 33, Admin → Data 44, Approvals with its note standing 18: 0 hidden (Approvals before the whole change: 16 of 18). Presses, typing and waits moved nothing. No page or console error; one browser crash while the PC was busy, the row run again. The host opened the sheet of twelve pictures, new beside old, and Holidays at its lowest.
- Recorded, on all three builds: a key that turns the month may move the sheet though the date would have been whole without it; one case traced, the browser's own, as the month is drawn again (as the short walk of 30 Dec found).
- **One find, older, no part of this change, seen by the host in the picture and the code:** "Open for bidding", a stretch's exact days: Cancel is drawn in the browser's own grey with a white edge. Filed, [CALENDAR-KEYS-LEADS] (8).

## The reads
On copies of `6180d89252` (`main` in), blind to each other and to the walks; the brief `docs/superpowers/briefs/2026-12-30-calendar-keys-coderead-brief.md`.

**The fresh Opus** (21:43 to 21:50; whole: `D:/raptor-work/672/report-keys-opus.md`): the design right and small enough; no press lost; "Keep editing" the same line for line; no test weakened; no sign-in or right touched. Three finds, each pressed by the host in the real app (Chromium; the probe `D:/raptor-work/672/probe672-calendar-keys.spec.ts`, its pictures `D:/raptor-work/672/probe-keys/`), all three real:
1. **Approvals, a browser 700 wide or less, the note with Undo standing:** the date in the row at the screen's foot goes behind the note (650 x 420, 700 x 420, 600 x 500: one stop of six each; 860 none). There the page scrolls and not a box, and what lies at the page's foot is not looked for. On the live app too, by the code.
2. **New, this change's own:** a Leave War sheet at its very top, the arrow to the first date below its foot: the date is in sight, but the sheet moves much further than it need ("+ New period" at 440 high 146 where about 9 would do; "Open for bidding" 235). The sheet's own title, not yet stuck, is taken for something lying over the dates.
3. **Approvals scrolled sideways** (860 wide): an arrow to a date off the list's left side leaves it there. Up and down only is looked at. On the live app too, by the code.


**Astra** (GPT-6.3 Astra, high; 21:43 to 21:57; whole: `D:/raptor-work/672/report-keys-astra.md`): the same three, found alone, and more. Each that has presses was pressed by the host on this build and on the one before the change (`D:/raptor-work/672/walk/keys/e-finds.mjs`, `e-over.mjs`; pictures `D:/raptor-work/672/probe-keys/new`, `main`):
- **Its 1 and 2 are the first reader's 3 and 1: on the build before the change exactly the same.**
- **Its 3, real, the same on the build before:** the Calendar window dragged over the upper part of the holiday form; the arrow up goes to dates behind it, though the form has room below. A person has to lay one window over the other first.
- Its 4: from 880 wide the note's corner covers the lowest 7 px of the date's round, never its number (the build before hides the whole date there). No fault for a person.
- Its 5 (a date pressed in the sixtieth of a second after Tab), 6 (a hidden calendar still listens for Tab, nothing seen to move) and 7 (Shift+Tab and Tab within 0.4 s of a click): by reading; no person's hand is that quick, or nothing shows. Left.
- Its 8 is the first reader's 2.
- Its 9 and 10, older, no part of this change: Medical's "as of" and the Tracker's lull period draw calendars of their own, with no arrow keys. Filed, [TWO-OWN-CALENDARS].
- Its 11, the tests: the page's own move is now held (the box runs out first, then the page); the others are asked by the break tests below.

**Cured the same evening, the change's own find (the sheet that ran too far):** only what sticks to the box's foot counts as its foot (`atFoot`, `src/ui/sight.ts`); a title that has not stuck yet is passed by, and where it then comes over the date the next look finds it. Red first: two unit forms (the date ended at 152 where 548 is asked) and both windows at 440 high (146 and 235 moved where at most 56 is asked). With the cure: 18 unit, 19 of 19 browser tests, build, lint, rulecheck green. Three comments put right.

## STOPPED again, 30 Dec, for his word (D4597): three places left
A date the keys go to is still out of sight in three places, each the same on the live app: Approvals 700 wide or less with the note standing; Approvals scrolled sideways; one window laid over the form. The same kind of fault in the same piece, so not patched: put to him, `docs/superpowers/briefs/2026-12-30-calendar-keys-question.md`, A recommended (ship what is done, these three later).

## His word: A (31 Dec 26, chat 675)
**His words, 31 Dec 26 (the first message of chat 675):** "My answers, unless my next words say otherwise: the calendar's keys A, the list of changes A." A go-ahead for this job alone, no ruling. So what is done ships, and the three places stay as they are today, in [CALENDAR-KEYS-LEADS] (5) to (7).

## The last read, of the last mend alone (31 Dec, chat 675)
On two alike copies of `fe98948ffa`, blind to each other and to the walks; the brief `D:/raptor-work/675/brief-read-keys.md`. The app's code is the same today.

**The fresh Opus** (01:50 to 01:54, thinking high; whole: `D:/raptor-work/675/report-keys-opus.md`): **"Fixed."** Small enough, the design under it holds; no press lost, no test weakened, no right touched; every window's foot judged right.
- **Its one find, pressed by the host on this build and the live one, is not one:** a date behind the input window's own question "This input has unsaved changes. Close it and lose them?", reached by Tab while the question stands. Tab and Shift+Tab go round the question's two buttons only (40 presses at 480 and at 560 high), and a press on a date closes the question first. So the keys never reach the dates while it stands (`D:/raptor-work/675/walk/keys/f-card.mjs`, `f-card2.mjs`, their logs beside them).
- Tidiness, left: one test shared with `keptClear`; two comments' words.

**Astra** (GPT-6.3 Astra, high; 01:50 to 01:59; whole: `D:/raptor-work/675/report-keys-astra.md`): **no find; "fixed".** Every stuck or fixed thing in every window with the calendar judged right, by window; no order of the three looks leaves a date covered or further away. Its one check asked of the host, done: what each engine answers for the foot of a title stuck to the top is "auto", before and after a scroll, in Chromium 151 and WebKit 26.5, and a foot row's is a length (`D:/raptor-work/675/walk/keys/f-bottom.mjs`).

**Both reads are clear. No code changed after them.**

## Break tests
**The unit list, twelve breaks, on GitHub** (31 Dec, 00:54, run 52796434868, `ae71a712dc`; two are new, for the last mend): 9 caught, 3 not: one look only (1), a look that moved nothing no longer ends it (2), what is in sight is moved all the same (3). Nobody had run the list before. The app is right in each; the tests could not see it. (1) The last mend had made that form right in one look. Mended in `src/ui/sight.test.ts`: the late title's room made a row and 2; a form that can scroll no further is asked once; a date out by its lowest pixel is left alone. 20 of 20 green. **The whole list again, 01:15 (run 52798022861, `547d3cd2a8`): 12 of 12 caught.**

**The browser list, twelve breaks, on his PC** (31 Dec, 02:03 to 02:08, `b9326c894b`; whole: `D:/raptor-work/675/breaks-keys-browser.txt`): 10 caught, 2 not.
- **4, a list's own arrow brings the month chosen back into sight:** the app does it; no test had scrolled the form away from an open list first. Added to `e2e/calendar-keys.spec.ts` ("an arrow in the list, scrolled away"): green on the true build, the break then caught (02:13).
- **9, one look only:** no browser test needs a second look since the last mend made the first one right in both windows at every height the tests use. The rule is held by the unit list's break 1 (a title that comes over the date only once the form has scrolled), caught there. Left so.

## Errors seen
None of the app's: no page or console error in any walk. A browser crashed once while the PC was busy (31 Dec, the sign-off walk); the row was run again and passed.

## What was not walked, and why
- A real iPhone's keys rising, and a real Mac: no machine. WebKit beyond rows 1.1 to 1.3, 2.3, 2.4, the event and "+ New period", and the phone.
- Signed in as a member: the calendar is the same piece for everyone.
- A list scrolled sideways by the wheel, the calendar partly off its left edge, then an arrow: the change looks up and down only.

## Gates so far
- His PC, 31 Dec: build, `lint:changed` (no new finding), `sight.test.ts` 20 of 20, `e2e/calendar-keys.spec.ts` 19 of 19 on this app code on 30 Dec and its one mended test again today, both break lists above, the document check.
- GitHub: quick checks green on `ae71a712dc` and `b9336a4085`. The first full check, of `337ae37f04` (02:24, run 52812501141): red on one test, both tries, by its time limit: `e2e/leavewar.spec.ts` "the Holidays form on a computer whose scroll bars take room", five window widths in one test. Not the change: that machine ran every one of 130 tests about 1.22 times slower than the green run half an hour before, this one 1.25, and it takes 25 of its 30 seconds on a good day. Mended: a test a width, what each checks unchanged; 5 of 5 green on his PC. The full check after it is read on pull request 1112.
