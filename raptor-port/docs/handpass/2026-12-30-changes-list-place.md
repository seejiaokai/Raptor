# The list of changes keeps the lines being read — evidence (30 Dec 26, chat 669, overnight)

[CHANGES-LIST-JUMPS], branch `claude/changes-list-669`, pull request 1110. The plan `docs/superpowers/plans/2026-12-30-changes-list-place-plan.md`, written after the build and saying so.

**The fault, on the live app too.** The list of changes open and scrolled; someone is put on a line already in it: the list went to its top and the lines being read were gone.

## The eight answers and the tier
1 Money NO: nothing worked out changes. 2 Published record NO. 3 Saved data NO: a scroll place, never stored. **4 Shared drawer YES:** one window on Edit Schedule, View-only Sched and the Scheduler Board. 5 Gesture NO: no new control; the scroll itself is the browser's as before. 6 Surface NO. 7 Roles NO. 8 Warnings NO. **Tier WALK, low risk. The walk first, then the read (D4692).**

## Sizing, before the walker (30 Dec, 09:15)
1. **Type:** a thing drawn again under a person who is reading it.
2. **What only a walk finds here:** the order of changes a person really presses; the board over the week; a wheel or a finger still moving; the phone's bar; the keys on a line. The tests carry: a line listed already, its Undo and Redo, a new line, the line being read the one that changes, the very top, "Who", a fold, another day, the window made taller, "To go out", in two engines.
3. **The walk chosen:** one fresh Opus on his PC (low risk, D4342), the plain-user round and 11 rows, the build before beside it. First estimate: 60 minutes. Two lists designed blind (Astra 19, a fresh Opus 20), joined by the host.
4. **Found by the scenarios before any walker:** "To go out" is written anew whole at every change, and the plan had left its scroll alone. Pressed by the host on both builds: every change pushed the lines being read down one line (47 px on a computer, 43 on a phone), on the live app too. **Mended the same hour,** its test failing first at both sizes; pressed again, 14 of 14 presses with a line to hold hold it.

**One test red on GitHub, the deciding part designed anew (30 Dec, 09:13 to 10:07, D4340).** The first full check failed one new test, twice, in WebKit at a phone's size on GitHub's Linux alone: the scroll was not moved and the line being read went down 29 px. A fresh Fable found the cause: whether anything is held was decided by a copy of the scroll that the browser's scroll event writes, and a change drawn before that event read the list as standing at its top. Its design asks the box itself; the copy and its handler are gone; the box stays through the phone's slim bar. Five new tests, all red on the build before, green after. **Proven on GitHub's next run (52657350122, green):** the test that had failed records its scroll at 8685 ms, the change at 8950, and no scroll event between them; the line held.

**Scenarios set aside, each with its reason**
- Astra 1, 7, 12 to 14, 17 and 18 where they ask what a tap opens, what is counted or which box is marked ("as before"): nothing there changed; a tap and its place are walked once each on a computer and a phone.
- The fresh Opus's 6 (one item filling the box): the plan says which line is held; row 2 records the like.
- A real iPhone's flick: no machine; named under Not walked.

**The lessons of §7.11, checked once at sizing**
- Held by a row: 1 (each tab and grouping, rows 1 to 5), 2 (a flick, row 8), 4 (the page behind an open window: every row), 10 and 60 (the bar and back, row 7), 11 (the window at three sizes, row 6), 12 (each door, rows 1, 3, 11), 19 and 56 (Escape, the keys, row 10), 25 (lists made in the walk, not the demo's), 26 and 40 (where the line stands, not how far the list scrolled: the driver measures it), 28 (real presses), 31 (125%), 39 (the browser's own scroll anchoring: the very cause), 45 and 52 (the driver says when the list did not change).
- Cannot apply: 3, 5, 6, 7, 8, 9, 13 to 18, 20 to 24, 27, 29, 30, 32 to 38, 41 to 44, 46 to 51, 53 to 55, 57 to 59, 61 to 69 (no drawing, box to type in, keyboard, pinch, print, clock, question, right, count, saved answer or word is touched).

## Roll-call: every door to the list (the first walk's, pressed, a computer and a phone)
| Place | Keeps the lines being read | Row |
|---|---|---|
| The top bar's clock (a week, a day), Edit Schedule | yes | 1 |
| A day's History, a day's "N pending" | yes | 1, 3 |
| The Scheduler Board's History, its "N pending" | yes | 1, 3 |
| All changes: Item, Who, Affects schedule, Everything | yes | 1, 4, 5 |
| "To go out", a day's | yes, after the mend before the walk | 3 |
| "To go out", the week's (a button a day) | **NO: a day published puts its button in above; this change does worse than the live app** (the row said "must not", wrongly, until the read) | the read, 1 |
| View-only Sched, a member | yes at a line pressed; a change under it: nobody else's can arrive today | 11 |
| The phone's slim bar and back | as far down as it was scrolled; the lines a change brought in: [CHANGES-LIST-BAR-PLACE] | 7 |
| The window resized, a computer; a phone turned | the first build NO (below); since the second redesign yes, by 11 tests | 6 |

## The walk
**The first, on `index-Brcszxjw.js` (the build before the redesign), the live app's beside it** (09:19 to 10:28; Chromium 151, WebKit 26.5; 376 pictures, `D:/raptor-work/669/list/walk/shots/a/`): 12 of 12 rows pass. Changes pressed and held, new against live: Edit Schedule and the Board, computer and phone, 12 of 12 each against 7 of 12 each; twenty changes and their Undos in a row 0 px against about 1,400; "To go out" 15 of 15 against 1 of 15, phone the same; the line being read the one that changes 7 of 7 against 3 of 7; folds and tabs 4 of 4 against 1 of 4. No console, page or request error.
- **FIND 1, new, this change's own, every time (Chromium, a computer):** the window dragged narrower by its corner, then wider: the line being read goes from 4 px below the list's top to about 190, then out of sight above it. The live app keeps it. The builder had measured a narrowing alone and called it no worse. The host opened both pictures. The same kind of fault in the same piece after a redesign: designed again by a fresh Opus and a fresh Astra, blind to each other (D4597).
- FIND 2, older, both builds: [TO-GO-OUT-OPEN-LINE], now pressed; the lines under the opened one jump up about 40 px.
- Recorded: the newest item changed again, its heading half out of sight: the heading stays, the new line comes in under it. A change of plan with "To go out" open can turn the lines' order round: the place is lost, on both builds.
- For the guide, hard to find on a phone: how to change a man already on a flight seat; a row's second "+ add" shows only once tapped.

**The second, on `index-D2mpba0H.js` (the second redesign, `3a59abe071`), the same walker** (11:16 to 11:47; Chromium 151, WebKit 26.5; 215 pictures, `D:/raptor-work/669/list/walk/shots/b/`; the order `docs/superpowers/briefs/2026-12-30-changes-list-walk-2.md`, `V-1fd64fb8`): 8 of 8 rows pass, no find. The window sized 18 of 18 on a computer, the phone turned 8 of 8, a change after each 16 of 16 and 8 of 8; the fault itself 12 of 12 on each; the very top 12 of 12; another list 13 of 13; folds, "To go out" 12 of 12 each; an Undo during a scroll, 40 on a computer and 30 at a phone's size, never thrown to the top. The host opened `pair-r8-wider` and `pair-r1-desk`. Its order never asked for a day published under the week's "To go out", so the read's find 1 was not met by it: the roll-call had set that list aside with a wrong reason.

## The second redesign (30 Dec, 10:32 to 11:15, D4597)
A fresh Opus and a fresh Astra, blind to each other, came to the same design: the browser's own holding stays on, a redraw corrects what is left over, places are measured from the list's own top. The Opus's was built, as it had been pressed in both engines. `e2e/changes-list-resize.spec.ts`, 11 tests: 5 red on the build before, 11 green after; the 30 of the other file green. **Astra's design also had the week's day buttons known by their date; the host left that part out in building, and it is the read's find 1.**

## The read (one Astra, low risk, blind, on `3a59abe071`), each find pressed by the host on the new build and the live app's
1. **Real, this change's own, worse than the live app** (Chromium, the window at 280 x 371): six days published, "To go out" on Week, scrolled to its foot, Monday published: "Tuesday" goes from 21 px above the list's top to 19 below it, one button's height; Undo and Redo pressed, the same. The live app holds it. Cause: no line of that list is known to the box, so it holds nothing and puts the scroll back, undoing what the browser did right.
2. Two waiting changes of the same words, the older one changed again: not brought about in three tries (the older twin never stood first in sight with room under it). By the code it stands. The live app holds no line of that list at any change.
3. **Real** (Chromium, 280 x 371): a remark longer than the list's box is all that is in sight, and its flight is changed again: the remark moves up 179 px, its last lines still in sight; on the live app it moves down 65. Neither holds it; this change moves it further. The plan's line 1 promises it held.
4. A short window at its foot, the selected day pressed again: did not happen, on Edit Schedule or on the Scheduler Board with the Original looked at, at 1024 x 600.
5. The test of "To go out" counts twins as the code does, so it would not see find 2: right.

## STOPPED, 30 Dec, 11:27, FOR HIS WORD (D4597)
Find 1 is the same kind of fault in the same piece, a line being read lost where the live app keeps it, after the second redesign. So no further patch: he is told. Pull request 1110 is a draft, so it cannot be merged. The cure proposed, if he says yes: the day buttons known by their date; a change known by its own history number whether it stands alone or under a heading; with no line known, the browser's own place left as it is. Each with a test that fails first, then a short walk, one read, the full check.

## His word, and the cure (30 Dec, chat 672)
**His words, 30 Dec, about 20:35:** "4 yes, 5 yes, both cures the way Fable's review says" (recorded on `claude/holiday-drawings-669`, `docs/superpowers/briefs/2026-12-30-holiday-bell-his-answers.md`). A go-ahead for this job alone, no ruling.
- **Built, the three together, in `src/ui/ChangesWindow.tsx`:** the week's day buttons known by their date; a change known by its oldest history number, alone or under a heading, on Item and on Who; with no line known, nothing is moved, "back to where it was" kept only for the top nudged by less than 12 px.
- **One thing past the review's words, the builder's:** where a line stands is where its words do. Alone, a change has its item's name over its words; under a heading it has not, so held by its own top the words would jump up by that name's height.
- **Red first** (`e2e/changes-list-place.spec.ts`, a computer in Chromium, a phone's size in WebKit): Monday published under the week's "To go out" pushed the days 38 to 40 px (a computer: 21 above the list's top to 19 below, the read's own figures), its Undo and Redo moved them too; the long remark slid 54 and 74 px. By Who the remark held already: that test is a guard. (The computer's week test first failed at its own premise, six days leaving 29 to scroll by and not 60; mended, and seen failing on the code before the cure.) With the cure: 47 of 47 in the two browser files, 43 unit, build, lint, rulecheck green.
- **The short walk** (one fresh Opus, who signs off; 21:42 to 22:25, on `index-DyZHk8AE.js`, the live app's build beside it; Chromium 151, WebKit 26.5; 444 pictures, `D:/raptor-work/672/walk/list/shots/`; the order `docs/superpowers/briefs/2026-12-30-changes-list-walk-3.md`, `V-538aa6a9`; whole: `D:/raptor-work/672/report-list-walk3.md`): 6 of 6 rows walked, five pass on a computer and a phone. The fault itself 36 of 36 held, the live app 0 of 18; the week's "To go out" 78 of 80; another list at its top 84 of 84; folds 34 of 34; the window sized and the phone turned 37 of 37; the long remark 103 of 108. No console or page error.
  - **FIND 1, row 3.2 fails in one case, every time:** Item, a small window, a remark longer than the list's box and read past its start; another box of the same flight changed, so the remark goes under a heading: it is set narrower there, its lines wrap anew, and the words further in slide down: 16 px for about 330 characters, 64 to 160 for about 1,080, where all that was read left the sight; a phone 0 to 70. Its first words stay, as built. **Older, and more on the live app: 80 and 224 px.** By Who, at every later change, its Undo and Redo, it holds. The host opened `c-pair-32-desk-deep`. The same kind of fault in the same piece after his word: not patched, put to him (`docs/superpowers/briefs/2026-12-30-changes-list-question.md`).
  - FIND 2, older, the live app the same: a phone, the first change that puts a gold dot on the schedule brings "History on: Tap a gold dot…" in above the list, which stands 34 px lower on the screen; the line keeps its place in the list. FIND 3, older, the same: a phone turned on its side and back, the list within about 34 px of its foot: the line comes back up to 34 px lower. Both filed, [CHANGES-LIST-LEFT] (2), (3).
- **Still owed:** his word on find 1, one Astra read, the break tests of the three parts, the ledger's row, the full check.

## His word: A (31 Dec 26, chat 675)
**His words, 31 Dec 26 (the first message of chat 675):** "My answers, unless my next words say otherwise: the calendar's keys A, the list of changes A." A go-ahead for this job alone, no ruling. So what is done ships, and the long remark that slides once stays as it is, in [CHANGES-LIST-LEFT].

## The last read (one Astra, low risk, blind; 31 Dec, 00:50 to 00:56)
On a copy of `4a358d330a` (`main` in; build, lint and 281 unit tests in five files green); whole: `D:/raptor-work/675/report-list-astra.md`. The plan's parts found done, no press lost, no assertion weakened. Four finds:
1. **Real, this change's own, the live app right** (pressed by the host on both builds, Chromium, `D:/raptor-work/675/walk/list/twins2.mjs`): two Ground rows of one name and hours, the same new start typed on both within a minute, "To go out" scrolled so that the upper of the two waiting lines is first in sight; either change taken back: the line left moves down 48 px, one line; the live app 0. Such lines are known by their words and their place from the foot. With another line first in sight, 0 on both. The same kind of fault in the same piece, so not patched (D4597): to be put to him, [CHANGES-LIST-LEFT] (4).
2. Older, on `main` too, by reading, not pressed: by Who, at 2,000 changes kept the oldest falls away and the sitting takes another name, so the place is lost once. [CHANGES-LIST-LEFT] (5).
3. and 4. **Right, both tests:** the long remark's test wrote to a box that does not exist, and the sizing test never showed that the window had been sized. Mended: each now proves its premise. Both files green, 47 of 47 (31 Dec, his PC; the sizing test's last width was the test's own mistake: an unplaced window gets its own width back at the redraw).

## His second word: A, and "merge live" (31 Dec 26, chat 675)
**Asked, with the picture:** two waiting lines of the very same words, one taken back, the other moves one line, a little worse than the live app: A ship it and mend it later (recommended), B mend it first. **His words:** "A merge live". A go-ahead for this job, no ruling. It stands in [CHANGES-LIST-LEFT] (4).

## The break tests
**Of the three parts he said yes to, and more:** `scripts/handpass/breaks/changes-list.browser.json`, run 31 Dec, 01:12, on `e4c8313e8b`, the 36 tests of the place file, both engines: a change known by its element (2), held by its own top (5), the nudged top (7), nothing held (8) and the week's days with the scroll put back (4) CAUGHT. The days not known by their date (1) and the scroll put back with no line known (3) are each NOT CAUGHT alone: one rule in two layers, the browser or the date holding where the other is gone, and both gone is (4). A sixth, a change known by its newest number and not its oldest, was taken off the list: a line holds one number, or the two of a man moved, which never change, so nothing a person sees hangs on it. One case came of it: the remark being read typed again.
The builder broke the build one way at a time: nothing held; the places taken from the last redraw; held at the top; a fold not known; another list not sent to its top; a moved item held. Each was caught by a test of the new file. "To go out": its test failed on the build before its mend.

## Checks
- `e2e/changes-list-place.spec.ts`: 30 passed, Chromium and WebKit, on his PC and on GitHub.
- `changeswin.spec.ts`: 2 of 56 fail on his PC ("dragged to its smallest"), on `main`'s code too; all pass on GitHub.
- `e2e/changes-list-resize.spec.ts`: 11 passed, his PC.
- GitHub's full check of `2e512e6130` (31 Dec, 01:49, run 52806302984): red on one test of its own, twice, everything else green: "To go out" on Week, a day published above. The app was right; the test's premise failed: with GitHub's letters six day buttons left the smallest window 10 to scroll by (29 on his PC), and 10 is the very top still. The test is new since the last full check. It now makes the browser window lower (520), so this window goes lower too, and asks for more than 45 to scroll by on a computer where it asked for 20; what it expects of the days is unchanged. 2 of 2 green, both engines, 02:10. Break 4 of the list run again on it: still caught, in both engines.
- GitHub, the full check of `3317b56491`: green, 02:29. With `main` in, `92e0f43db9` (run 52821395993): one test of the PC booking tool over its time limit on the first go, nothing of this job (filed by chat 682 under [PC-PLACES]); green on the one re-run, 03:42. Merged 03:42, on the link 03:49.
- GitHub's full check of `5e9babf3d7`: green, 10:07. Of `3a59abe071`, the second redesign: green at 11:41 on its second go (run 52669492716): the first failed one Leave War test of 2,000, `doubletap-windows` "the event window's Save, and then its Delete", known as unsteady; that part alone was run again, nothing changed, and passed. The message is on its backlog line.
- Build, `lint:changed`, `rulecheck`: green.

## Errors
None in either walk.

## What was not walked, and why
- A real iPhone (its flick, its bounce; Undo tapped while the list still glides): no machine.
- The corner dragged in WebKit on a computer: the test could not take hold of it.
- "To go out" on Week, a day published under it: by the host after the read, in Chromium only (WebKit's window could not be made small enough to scroll).
- A second person's change arriving while the list is read: nobody can do it in the app today.
