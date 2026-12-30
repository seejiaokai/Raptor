# Three small faults of Admin → Users — the evidence sheet (29 Dec 26, chat 644)

[FIRST-ADMIN-WALK-LEADS] (5), (21), (22), branch `claude/users-small-644`, cut from pull request 1099's branch. No word, size, colour or place changed. The plan: `docs/superpowers/plans/2026-12-29-users-small-faults.md`, cleared by a fresh checker after the code. **WALK, medium risk:** a miss refuses, archives or arms a person nobody meant.

## The walk
Two fresh Opus 5.6 in Claude's cloud at the same time, thinking high, on `86569131ac`, phone (WebKit, touch, 402 × 874) and desktop (Chrome, 1536 × 864, once 700 high), the machine's own clock. Scenarios from two blind lists (Astra, a fresh Opus; 40 in all), both orders cleared by a fresh checker each. Reports, steps and pictures: `D:/raptor-work/644/walks/2026-12-29-users-a/` (1,198) and `-b/` (696); four kept in `kept/2026-12-29-users-small/`. Lessons: `D:/raptor-work/644/users/sizing.md`.

| Part | Scenarios | Result |
|---|---|---|
| **a**, who signs off: the plain-user round; every press that takes something away, by real double taps and double clicks | 11 of 11 | **Signed off, no failed line.** On every guarded button the second half opened, refused, archived, renamed and armed nobody, with another person's "Refuse", "Delete", "Archive" or name under the finger. Slow presses, refused presses, keys and presses elsewhere worked |
| **b**: Undo and Redo from every page and on Users, bad data, the note, the last button after a switch, what is saved | 12 of 12 | **No failed line.** The man changed is brought whole on screen by the least movement, ringed from another page; a request put back is shown; "Switch back to the admin view…" goes with the switch, "Quals saved" stands its full time; every reload agreed |

## What it found
| Find | Outcome |
|---|---|
| a: a phone, the jump "Others" pressed twice quickly opens whoever glides past (5 of 7) | the same fault, on the same page, and the plan had said nothing comes there: **fixed, test first** (`ui/UsersJumps.tsx`, `ui/users-second-press.test.tsx`); the host on the phone's engine: 14 double taps, 9 met a name, none opened; a slow tap opens as ever |
| b: Plan (or View) of another squadron ended, the man archived and restored, then Undo: the right is back, saved | **reproduced on the branch and on the live app: older, not of this job.** D2311 ends such rights at an archive, and the Undo of every change beside it is refused there. Filed, (34), a job of its own: it gives access |
| b: brought up from below he rests at the foot, under the "Undid: …" note for about 2.6 seconds | recorded, filed (35): the same wherever the app brings a row to the foot |
| b: a desktop, Undo pressed twice quickly on the scheduler board: the second press opens "+ Add a person" on the page it brought | filed (36); older |
| a: Delete pressed twice quickly deletes | known, ruled, its own job (D4416, [ASK-TWICE-AMBER]) |
| a: Quals' "Later" twice; the phone's menu twice | filed (32), (33); other pages |
| b: "Tap again to delete" still asks after a visit to another part of Admin | filed (37), with [ASK-TWICE-AMBER] |
| a: a third press of Cancel within 0.25 seconds opens the row that came | gone with the code read's fixes: a third quick press on what came does nothing either |

## The code read, after the walk
One Astra and one fresh Opus, blind to each other and to the walk (medium risk), on `716b1eccdc`; both opened the security side too, and Opus found nothing there. Reports: `D:/raptor-work/644/report-USERS-ASTRA.md`, `report-USERS-OPUS.md`. Fixes `ad4109b95d`, test first.

| Find | Outcome |
|---|---|
| Astra 1 to 3: the guard also ate a quick press on ANOTHER control beside the first that had not moved: the jump beside a jump, "Cancel" after an add with no sign-in, the name above a row folded by its name | real, of this change: **fixed**, `ui/stoodthere.ts`, one helper for the whole page |
| Astra 4, Opus 1: an archived man's name typed back as the Undo or Redo brings it was told "was lost" | real, of this change: **fixed**; a third name is still told |
| Opus 2: the double-press test unsteady | **steadied**, three causes; three runs, 46 of 46 each |
| Opus 3: lines no test noticed | tests added; 14 lines broken one at a time, all noticed |
| Opus, his to decide: an Undo from another part of Admin for a man under a folded heading points at nobody | filed (39) |

**The host's presses on the new build** (its own copy of the bundle on port 4603, phone's engine and desktop, second press 0.11 seconds after the first): the neighbouring jump goes; Nova added once and the form folded by "Cancel"; "Cinch" opened just after "Cinder" was folded; "Cancel" twice opened nobody; "Ranger" typed back: "Undid: Ranger’s callsign" alone, the Redo the same, another name typed told as lost. On a phone at the very top of the page the row of jumps itself moves up at the first press, so a second at the same place, quick or slow, falls beside it, as before this job.

**The fixes read again** by a fresh Astra and a fresh Opus (`report-USERS2-ASTRA.md`, `report-USERS2-OPUS.md`): the check of "what stood there" was itself at fault, so no patch: **a fresh Fable's redesign** (D4340; `D:/raptor-work/644/users/order-fable.md`), built by the host, test first.

| Find | Outcome |
|---|---|
| Opus 1: an archived man's "Delete" armed, a new name typed, "Save name" pressed twice at its right end: the Delete that slid under the finger was pressed | **real, and the worst of the job:** the host pressed it on a desktop, the second press 13 pixels to the right, and Ranger was deleted for good. **Live today too, and easier there** (no guard at all: gone at the first try, 4 pixels to the right, on the live demo app, 29 Dec 10:30); on this branch the guard had held it till the first fix let it through again. **Cured:** 7 of 7 held on a desktop and on a phone |
| Astra 2: a name behind the Filter's panel opened as the panel went | real, pressed; **cured** |
| Astra 1: "Refuse" by its rounded corner refused the next man too | shown in a model; 18 real presses with the next man's button under them all held; **cured** with the same check |
| Astra 3: a name showing a strip under the pinned bar not opened | real: 2 to 6 pixels high it is still not opened, from 7 it is; left on purpose: one more press |
| Astra 4, Opus 2: "Ranger" typed back told as lost where another Ranger exists, "Ranger 2" not told | real; **cured** |
| Opus 3: lines no test noticed | tests added; the new check's lines broken one at a time (below) |

**The host's presses again on the redesign,** phone's engine and desktop: the Delete, the panel, the strip, six waiting requests, the jump on a phone (14 double taps, 10 met a name, none opened), Nova then "Cancel", the name above, the jump beside, "Cancel" twice, the archived name three ways. The first build of it ate "Cancel" and the jump beside: a button held down draws in by 3%, and that had counted as moved. Seen only in the browser; cured, with a test.
**Lines broken on purpose:** 20 of the new check, 14 noticed; the other 6 give the same answer without them, each covered by another line.

**The redesign read,** by a fresh Astra and a fresh Opus, blind (`report-USERS3-ASTRA.md`, `report-USERS3-OPUS.md`). Opus: no fault in the app, no harm by a second press found, it may go live once its missing tests are in: they are. Astra: nothing let through by the new check; three finds:

| Find | Outcome |
|---|---|
| 1: closing the Filter by its button, then a press just below: a request it covered is refused | **real, pressed; live too, older; never guarded. Cured** (`ui/UsersFilter.tsx`), test first; pressed again: the request stays, 3 of 3 |
| 2: a name pressed beside the open Filter, then where the panel was: the person above opens instead | the same; now the man pressed opens, 3 of 3 |
| 3: "Cancel" one pixel above the window's foot needs a second press | true, and left: the check wants proof all round the place; one more press |

**The Filter's guard read,** by a fresh Astra and a fresh Opus, blind (`report-USERS4-ASTRA.md`, `report-USERS4-OPUS.md`): nobody refused, opened, archived or deleted by a second press; two presses eaten that should be heard, both pressed in the app, both made by this fix. **A fix that failed once goes to a fresh Fable's redesign (D4340): below.**

| Find | Pressed |
|---|---|
| both readers: a word in the search box double-clicked while the Filter's panel is open is not picked; what is typed next lands inside it | "ran", then "x": "raxn"; with the panel shut the word is picked and replaced |
| Astra: the panel left open, Squadrons reached by the keys, a click just beside "+ New squadron" and at once on it: the form stays shut | so; with the panel shut it opens |
| Opus: no test holds "the name pressed twice folds him" with the panel open, nor three smaller lines | its tests: `read-USERS4-OPUS/raptor-port/src/zz-644-USERS4-OPUS/` |

**The Filter's guard redesigned** (chat 659, 29 Dec, evening; a fresh Fable, D4340; its order `D:/raptor-work/659/order-fable.md`), built by the host, tests first (`ui/users-filter-closing.test.tsx`, 12; five failed before, all pass). The Filter kept a memory of its own of the press that closed it; now the page's one record of presses (`ui/stoodthere.ts eatSecondPressAtClick`) holds it, spares whatever was pressed, and holds back nothing once Users is off his screen; the panel shuts when Users goes, its ticks kept.

| Pressed by the host in the running app, a desktop, the second press 0.08 seconds after the first | Before | After |
|---|---|---|
| "ran" double-clicked in the search box, the panel open, then "x" typed | "raxn" | "x" |
| the panel left open, Squadrons by the keys, beside "+ New squadron", then on it | shut | its form opens |
| **a third case, found while the tests were written:** the panel open, "View-only Sched" pressed in the top bar, then "Edit Schedule" beside it | not opened | opens |
| Users left and come back to by the keys | panel still hanging | shut, "Filter · 1" kept |
| a name beside the panel twice | folds | folds |
| what the panel covered: another man's name (3), a waiting request (3) | held | held |
| the panel beside an open row (1 within reach); "Refuse" by its corner (18) | held | held |
| an armed "Delete" slid under "Save name" (7 on a desktop, 7 on a phone) | held | held, nobody deleted |
| the jump on a phone, 14 double taps; Nova, then "Cancel"; the jump beside; the name above | as they should | the same |

**Its lines broken on purpose, one at a time:** ten; seven noticed. The other three give the same answer without them, each covered by another line: the guard asked for only while Users is on screen, forgotten once set, and forgotten as Users goes.

**The redesign read,** by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/659/report-USERS5-ASTRA.md`, `report-USERS5-OPUS.md`). Both: the presses eaten are cured, no harm new against the live app. The host pressed each find:

| Find | Outcome |
|---|---|
| both: a greyed button pressed beside the panel sends no click, so no guard is set, and the second press opens what the panel covered | **real:** a phone 2 of 2, a desktop 0 of 2; older. (The desktop's 0 was the script's: its second press fell a pixel short of the name; aimed at the name, 3 of 3 there too.) **Cured** by the redesign below (D4597) |
| Astra: on a phone Undo double-tapped on Users undoes, then redoes | real, 2 of 2; the top bar's, not this job's: filed, [UNDO-ARROWS-SHIFT] |
| Astra: the Filter's ticks go when he leaves for another page | as before this job; the plan's and the contract's words corrected |
| Opus: plain text beside the panel double-clicked is not picked | no fault: that text cannot be picked with the panel shut either |

**The guard redesigned again** (chat 661, 29 Dec, night; D4597): a fresh Opus and a fresh Astra, both on extra, blind to each other (`D:/raptor-work/661/report-DESIGN6-OPUS.md`, `report-DESIGN6-ASTRA.md`). One cause named by both: the guard waited for a click, and a greyed button sends none. **The Opus's built:** the guard set at the press's let-go, one listener changed. Astra's kept a picture of every press, with limits of its own on time and movement: more to go wrong. Built by the host, tests first (`ui/users-filter-closing.test.tsx`, now 25: seven failed before; `e2e/users-fit.spec.ts`, phone and desktop, both failed before).

**A second fault, found by the host while pressing it, older too: ONE tap.** A phone's browser hands a tap to the nearest button a few pixels off, and looks for it once the panel has gone: with the Filter open, a single tap 2 to 4 pixels under the panel refused the man whose "Refuse" lay behind its edge (the copy of Safari; never Chrome). Not the same fault: no second press. Cured in the same file: the press that shuts the panel may press only what was in sight when it went down.

| Pressed by the host on the final build | Before | After |
|---|---|---|
| his greyed name, then at once the name the panel covered (3 on each) | opened, phone and desktop | not opened; made slowly, opened |
| a greyed "Plan", then at once the "View" the panel covered (2 on each) | View picked | not picked; slowly, picked |
| one tap 2 and 4 pixels under the panel, "Refuse" just behind its edge (a phone) | refused, 2 of 2 | nobody, 3 of 3; the panel shut, the same tap refuses as ever |
| every earlier script again: 11 runs, phone and desktop | as they should | ten the same to the letter; the phone's jump, nothing opened, 14 of 14 |

**Its lines broken on purpose, one at a time:** twelve, ten noticed. The other two give the same answer without them, each covered by another line: the click's own check forgotten once asked, and as Users goes.

**That build read,** by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/661/report-USERS6-ASTRA.md`: hold; the Opus's in chat 661: may go live with one line more). More of the same kind, so no further patch (D4597): he was asked, and ruled the shape (D4810): a press outside the open panel only closes it. Built below.

| Find | How it was shown |
|---|---|
| Astra 1: a slow phone, a tap just under a covered "Refuse", then quickly one elsewhere: the man refused. Live too | its test, run again by the host |
| Astra 2, Opus 3: a slow phone, a name in sight, then quickly the one uncovered: neither opens. New | their tests |
| Astra 3: a tap just above a name, then on it: stays open. Live too | its test |
| Astra 4: his greyed name, then just under the unmoved name above: ignored. New | its test |
| Astra 5: the right button held, then the left on a name: ignored. New | its test |
| Opus 1: a greyed "Plan" tapped twice within 6 px of its edge: the covered "View" picked, not saved | pressed on the copy of Safari, 3 of 3; one tap there picks it with the panel shut too; a greyed name twice opens nobody |
| Opus 2: one tap a few px beside the Filter button: shut and opened again. Live too | pressed on the copy of Safari, 3 of 3; never on a desktop |

**D4810 built** (chat 663, 30 Dec 26). **Size: WALK, medium risk** (what a press does on one page, and the question cards' code, now shared). The unseen cover that chat 661 named was set aside on paper: the top bar lies in a layer above the page's, so it needed a second cover, timers for a press that sends no click, and a guard for a press begun on it. Instead the press is eaten by the very code that eats a press off a question card (`ui/AskCard.tsx eatPress`, his D3225 and D3286, live since 5 Dec). About 35 lines of the page's own guard went. Tests first: 11 failed before, all pass (`ui/users-filter-closing.test.tsx`, now 32).

| Pressed by the host in the running app, the panel open | A desktop | A phone (the copy of Safari) |
|---|---|---|
| Hunter's name, the search box, the bell; "+ Add a person" and Quals in the top bar (a desktop), the ☰ (a phone): pressed once | only the panel shut, 5 of 5 | 4 of 4 |
| the same pressed again, slowly and at once | each acts, 10 of 10 | 8 of 8 |
| a tick, "Clear all", the button, Escape | as before | as before |
| a wheel; the scroll bar dragged (bars shown); a swipe (Chrome's phone) | scrolls, the panel stays; scrolls, shut | scrolls, shut |
| a long press, a slide to another name, the right button | nobody opened, shut | a name held 0.1 and 0.9 s: nobody opened, shut |
| his greyed name, then at once the name the panel covered (3); slowly | not opened; opened | the same |
| his greyed name twice; a greyed "Plan" twice, 2, 4 and 6 px inside (the Opus's find 1) | - | no click made at all; nothing opened, View not picked |
| one tap 3 px beside the Filter button, three sides (its find 2) | - | shut, and stays shut |
| one tap 2, 4 and 9 px under the panel, "Refuse" just behind its edge | - | no click made at all; nobody refused; the panel shut, the same tap refuses as ever |
| every earlier script again, 11 runs | the same to the letter | the same; the jump: nothing opened, 14 of 14 |

A tap 0.25 s after a flick opens nobody, the panel open or shut before it: the browser uses it to stop the page's glide.

**Tests turned by D4810 (D4503)**, each said what he pressed beside the open panel is heard at once, and now says it only closes the panel and his next press is heard: the search word, his name, a heading, his Role, "Add person", the link beside a link, a name in plain sight handed the tap (`ui/users-filter-closing.test.tsx`); a name beside the panel, his row open or not (`ui/users-second-press.test.tsx`). Two set up otherwise, saying the same: "Clear" by the Filter's count (the panel shut first), and the press outside in `ui/msq-users-filter.test.tsx` (a first finger's, as every real press is).

**Checks:** GitHub's first full check of pull request 1105 green (`cdba2aa707`, before the redesign), `e2e/msq-s2-u6-band.spec.ts` "F3 Page Up during a jump's run" with it, which fails on his PC only, this job in or out. After the redesign: the page's own test files, types 0, the code check no new finding; the full check runs again on the last commit.

**The D4810 build read** (chat 664, 30 Dec 26) by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/663/report-USERS7-ASTRA.md`: hold; `report-USERS7-OPUS.md`: may go live once its first is fixed). `useOffCard` the same as before in every branch, by reading; security: nothing touched. Run again by the host on the unchanged code: Astra's seven tests fail as said, and the Opus's two (a waiting request refused; the panel never opened again). Its word alone, not run again: that two lines can be lost with no test noticing.

| Find | Who | Outcome |
|---|---|---|
| "Discard what you typed?" raised by the keys over the open panel: one press beside both, then a quick second on what the panel covered, is heard: an account suspended, a request refused. The one press is eaten twice, by the Filter and by the card, and the second eating drops the Filter's let-go (`ui/AskCard.tsx swallowRest`) | both; the Opus scenario designer first | **real, new with D4810; open** |
| A press on bare ground beside the panel, a scroll of 28 pixels, the same place pressed at once: "Suspend", which the panel had covered, is pressed. The guard asks only where the panel was | Astra | **real, new; open** |
| The button held beside the panel while the keys open Squadrons, pick 149 or open the Filter again: the next press there does nothing | Astra | real, one more press; open |
| The let-go heard 0.8 seconds late: a press 0.86 seconds after it does nothing | Astra | real, older too, one more press; open |
| The test of the keys going back to the button never opens the panel again, so its second half proves nothing; no test for bare ground pressed twice nor for a second finger | Opus | tests only; open |

**Not patched:** the same kind of fault after two redesigns by a Fable, one by an Opus and an Astra, and his first answer (D4810). D4597: he was told, and asked (Question 2, 30 Dec 26). **His answer, 2A (D4811):** for about half a second after the press that closes the Filter, a press at the same spot presses nothing. Tried on the code by chat 667, never committed: every wrong suspension, refusal and repeated question of both readers gone, no card test failing (GitHub runs 52584311076 and 52584394981). The refused request is cured by the lost let-go's own mend, not by 2A.

**D4811 built** (chat 667's builder, a fresh Opus, 30 Dec 26). For half a second from the let-go of the press that shut the panel, the same spot presses nothing, whatever stands there: no longer asked is where the panel had been, or what stood there. Three small changes to the code already in use, no second one beside it: `ui/AskCard.tsx eatAnswerTwin` has a second word, `held` (a third press eaten too, the time from the let-go, a press elsewhere ends nothing), asked for by `ui/stoodthere.ts eatPressesThere` alone; `swallowRest` keeps the Filter's let-go where a question card eats the same press; a key pressed while the button is held drops it. Everyone else who calls them passes neither, and is answered as before.

**Tests first:** `ui/users-filter-half-second.test.tsx`, 35, 22 of them failing on the code before (both readers' finds each among them), all pass. With the change in and the older tests not yet turned, those nine failed and no other of the three files' tests (GitHub run 52590561744).

| Test turned (D4503), by D4811 | Before: the same spot pressed again at once | Now: at once; and after half a second |
|---|---|---|
| the search box (`ui/users-filter-closing.test.tsx`) | heard | nothing; heard |
| his name under the panel; his name half covered by it (two) | opened | not opened; opened |
| a heading that stands folded | unfolded | still folded; unfolded |
| his Role in an open row | the list hears it | nothing; heard |
| "Add person" | he is added | nobody added; added, once |
| the link beside a link in the top bar | Quals opens | nothing; Quals opens |
| the live name beside his greyed one | opened | not opened; opened |
| a name beside the panel, pressed twice (`ui/users-second-press.test.tsx`) | opened | not opened; opened |
| the search box and the bell, in a browser (`e2e/users-fit.spec.ts`) | each acts | nothing; each acts |

Two more changed without a new answer: the keys going back to the Filter button (its second half now really opens the panel again), and a name in plain sight a phone hands the tap to (its own press now comes later). Two added for lines no test held: bare ground tapped twice, a second finger beside the panel.

| Pressed by the builder in the running app | The build before | This build |
|---|---|---|
| Ranger's row open, the Filter over "Suspend", a click just under the panel, the wheel up 28 pixels, a click at the same spot 0.08, 0.16 and 0.23 s after the let-go, on "Suspend" (a desktop) | suspended, 3 of 3 | not suspended, 3 of 3; pressed later, suspended |
| "Discard what you typed?" raised by the keys over the open Filter, one click beside both, at once one on "Suspend" (a desktop) | suspended | both shut, not suspended, his row still open |
| Hunter's name, the search box, "+ Add a person", the bell, Quals (a desktop); the name, the search box, the bell, the ☰ (the copy of Safari): once; again slowly; again at once; three at once | not pressed again | only the panel shut; acts; nothing, then acts later; nothing: 9 of 9 things |
| a key between two quick presses | not pressed | the second opens him, both sizes |
| a tick, "Clear all", the button, Escape; a wheel, a long press, a slide, the right button (a desktop) | as before | as before |

**Checks:** 26 test files, 590 tests, passed (run 52590684041: the page's own, the presses, every question card's); 24 more, 1061 tests, passed, 1 skipped by its own condition (run 52590801143: every other file that opens the Filter or uses the same guard, the Leave War's three among them); types and the build, no error; the code check, no new finding; `e2e/users-fit.spec.ts` "greyed name beside", phone and desktop, 2 passed on his PC. Pictures: `D:/raptor-work/667/pics/` (`suspend-before-2-after.png` beside `suspend-new-2-after.png`; `card-…`; `2a-…`).

**Left as it was in that build:** a closing press that slides is counted from where it went down.

**That build read** (chat 667, 30 Dec 26) by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS8-ASTRA.md`: may go live after repairs; `report-USERS8-OPUS.md`: once its one is fixed). Every find run again by the host on the unchanged code, failing as said.

| Find | Who | Outcome |
|---|---|---|
| Inside the half second a press elsewhere, on a control with a guard of its own ("Archived", "+ Add a person", another "Refuse"), throws the Filter's away: a third press back at the spot suspends, opens or refuses | both; the builder had named it | real; **cured** |
| A finger's tap while the mouse button that closed the panel is still held: no half second starts | Astra | real; **cured** |
| A tap elsewhere whose click comes late on a busy phone is lost to the next press at the spot | Astra | real; **cured** |
| The Filter opened again inside it, the old spot pressed: the panel stays open | Astra | real, pressed on the copy of Safari and on a desktop's build before; **cured** |
| Users left and come back to, or 149 picked, inside it: the spot presses nothing | Astra, as a question of scope | his words name no page: kept, now pinned |
| `e2e/users-fit.spec.ts` looks only after both presses | Astra | a single press is now looked at first |

**The same fault after a fix, so no patch: a fresh Fable's redesign** (D4340; `D:/raptor-work/667/report-REDESIGN-FABLE.md`). Its cause: the half second was three listeners handed on by one another, each in a place shared with the page's other guards. **Built by the host, tests first:** one mark on the closing press itself, in the app's record of presses, asked for in one listener of the Filter's own (`ui/UsersFilter.tsx`), no timer; `eatAnswerTwin` is again to the letter what it was before the half second, `eatPressesThere` gone; `swallowRest` hears, for the Filter alone, what belongs to another press made since; `ui/presses.ts` notes whose a tap's mouse press is, and lists the presses before one. 17 tests more (`ui/users-filter-half-second.test.tsx`, now 52): 11 of them failed on the build before, all pass.

| Pressed by the host in the running app, the third press 24 to 280 ms after the closing let-go | The build before | This build |
|---|---|---|
| Hunter's name, "+ Add a person" (a desktop) or another name (the copy of Safari), Hunter's name, 3 tries each | - | the middle one acts, Hunter not opened: 6 of 6 |
| Hunter's name, the Filter button, Hunter's name, 3 tries each | the panel left open, 3 of 3 (Safari's copy) | shut, nobody opened, 6 of 6; later he opens |
| Ranger's "Suspend" under the panel, the wheel between, 74, 155 and 235 ms | suspended (the build before last) | not suspended; pressed later, suspended |
| "Discard what you typed?" raised by the keys over the panel, one press beside both, one at once on "Suspend" | suspended (the build before last) | both shut, not suspended |
| the builder's nine things again, both sizes | as ruled | as ruled |

On a phone "+ Add a person" is scrolled away with the page's head: the host's first script pressed it there, off the screen, and read three false faults; the script's, not the app's.

**Checks:** the build and types, no error; the code check, no new finding; every test file that uses this code, 105 files, 3,316 tests, passed, 4 skipped by their own conditions (GitHub's runs 52607824829, 52609582338, 52610172354, 52611075452, 52612421780); `e2e/users-fit.spec.ts` "greyed name beside", phone and desktop, 2 passed on his PC.

**The redesign read** (chat 667, 30 Dec 26) by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS9-ASTRA.md`, `report-USERS9-OPUS.md`). Every find run again by the host on the unchanged code, failing as said. The half second itself held.

| Find | Who | Outcome |
|---|---|---|
| (T) A busy phone: a tick tapped in the panel, the panel shut by the next tap, a third tap: the tick's late click presses what the panel covered | both; partly live today | real, **seen in a real browser**: "Suspend" suspended Ranger; **cured** |
| (R) After "+ Add a person" the Filter button tapped, then the spot: the button's tap is lost | Astra | real; **cured** |
| (P) A pen on a Windows screen: the spot heard after a greyed name tapped between | Opus, in the test's model | **cured** there; no real pen tried |
| A finger down on a name as a mouse presses the spot again: the finger's tap lost | Astra | real, a touchscreen PC with both at once; **cured** (one line) |
| The closing finger held while another taps fifteen times: the record keeps 16 presses | Astra | left: no hand meets it, and the record is every window's |
| Lines no test held | both | held now |

**The same kind of harm at the same piece after a Fable's redesign: D4597.** A fresh Opus and a fresh Astra, extra thinking, blind to each other, each designed the cure (`report-DESIGN10-OPUS.md`, `report-DESIGN10-ASTRA.md`). Both said: keep the half second; what is missing is whose click a late click is. **The Opus's built:** as the panel goes, by whatever takes it, each press that went down on it or its button is refused by its number (`ui/UsersFilter.tsx`), which also shut five roads no reader had named (Escape, another page by the keys, a question in front, a finger still down on the tick twice); the other two are in `AskCard.tsx swallowRest`, for the Filter alone. Not Astra's: it changed how the app's one record matches every click. Its tests were run on this build: all pass but two, one a grey focus step with nothing pressed, one a pen whose click comes after its next press, which no browser is known to do. 22 tests more (now 74): 16 of them failed on the build before, all pass.

| Pressed by the host in the running app | The build before | This build |
|---|---|---|
| Chromium as a phone, real touches, the page standing still 400 to 1500 ms: a tick over Ranger's "Suspend", a tap beside, a third tap | suspended, 4 of 4 | not suspended, 4 of 4; the third tap opened its own row |
| the same without the third tap | not suspended, 2 of 2 | the same |
| every press of the table before this one, both sizes | - | 78 of 78 as ruled; "Suspend" and the card as before |

**Checks on it:** the build and types, no error; the code check, no new finding; the wide run of the 105 test files that use this code: 3,338 tests passed, 4 skipped by their own conditions (GitHub's runs 52623149490, 52623825123, 52625286920, 52626354894, 52624643854, 52624654888).

**That cure read** (chat 667, 30 Dec 26, 06:35) by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS10-ASTRA.md`: hold; `report-USERS10-OPUS.md`: may go live once its one is mended or accepted). Every find run again by the host on the unchanged code, failing as said. Neither found a late tick's tap pressing anything.

| Find | Who | Outcome |
|---|---|---|
| **A pen on a Windows screen:** Ranger suspended, the greyed Redo tapped, Undo and the Filter by the keys, Redo tapped at the very same spot: the press that only closes the Filter does the Redo, and he is suspended again. Its click goes to the greyed tap by the pen's one number, and `swallowRest` lets it by at an equal distance | Astra; new in this branch's exception | real, **seen in Chromium, 2 of 2** (not without the greyed tap, 2 of 2): **NOT CURED, the stop below** |
| A busy phone: a tap 25 px from the spot, sliding a little, lost to the next press at the spot | both | real in the test's model; waits with it |
| A finger down on a name as a PEN presses the spot: its tap lost | both; as before this branch's cure | waits with it |
| The Filter button double-tapped, Squadrons reached by the keys between the two clicks: the second opens 142's place | Astra; live too | filed, backlog 43 |

**STOPPED, by his D4597:** the same kind of harm at the same piece, after a Fable's redesign and after the Opus's and Astra's. Nothing patched. All that is left sits in one exception, `own` in `ui/AskCard.tsx swallowRest`: a press made elsewhere keeps its late click. **Tried in a throwaway copy, never on the branch:** the Filter's one call without it (`eatPress(e)`), as every question card. The pen's cases, every "Suspend" and "Refuse" and `users-filter-closing` (34) pass; what fails is a tap elsewhere lost on a stalled page or beside another pointer, 6 tests of 74 in `users-filter-half-second`, which would turn. **Question 3 is put to him:** may that tap be lost (A, recommended), or is the exception mended once more (B)? It narrows D4811's "one anywhere else, works as usual".

**His answer, 3A ("A", 30 Dec 26, 11:13), recorded as D4812 (it restates D4811 and narrows it):** such a tap may be lost; no exception saves it. Told of the risk: on a stalled phone, or with two pointers at once, a tap elsewhere just before may have to be made again.

**3A built** (chat 667, the host, tests first). `own` out of `ui/AskCard.tsx swallowRest` and `eatPress`; `ui/presses.ts` as `main` has it but for the two lists the Filter asks (`pressesBefore`, `pressesOn`), so every question card eats as it does live. What was pressed on the open panel or its button is still refused by its number as the panel goes. `ui/users-filter-half-second.test.tsx` 86: **8 failed before** (Astra's pen on "Suspend" and on Redo; the six turned), 0 after; `users-filter-closing` 34, `users-second-press` 62, `presses` 57 pass. Brought in: Astra's pen cases (5), the Opus reader's "Suspend" and "Refuse" under a tick (4), another page by the keys, and a question card's own late tap.

| Test turned (D4503), by D4812 | Before | Now |
|---|---|---|
| A tap on the search box, then the spot, its click late (2) | the box takes the keys | lost; tapped again, it takes them |
| A mouse button down on a name, a tap at the spot, let go | he opens | nobody; pressed again, he does |
| "+ Add a person" and the Filter button tapped, then the spot, their clicks late | the panel opens | neither; pressed again, it does |
| A name tapped before the keys opened the panel, its click late | he opens | nobody; tapped again, he does |
| A finger held on a name as a mouse (now a pen too) presses the spot | he opens | nobody; tapped again, he does |

**The 3A build pressed and read** (chat 667, 30 Dec 26, 12:03). `f15d7078fe`, bundle `index-fGVpr0-0.js`: 88 of 88 presses as ruled, both sizes; the pen on Redo suspends nobody, 0 of 2 (2 of 2 before); GitHub's wide sets 3,350 tests in 105 files, 4 skipped. A fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS11-ASTRA.md`; `report-USERS11-OPUS.md`): the change does what it says, and the question cards and the Leave War's windows eat as they do live. Both found the same road left:

| Find | Who | Outcome |
|---|---|---|
| **A pen and a finger at once.** The pen taps a greyed control, taps Filter, goes down on "Suspend" beside the panel; a finger goes down elsewhere before it is lifted: he is suspended. The other pointer's press ends the eating, and the pen's click is given to its older greyed tap (`presses.ts ate` calls an eaten pen press one that makes no click; on a computer it makes one) | both; as before this change | **real, seen in Chromium 2 of 2** (`pen3.mjs`; by the keys and Redo too, `pen2.mjs`, 2 of 2); a mouse beside it 0 of 3, nothing beside it 0 of 6. **NOT PATCHED (D4597): Question 4** |
| The same press off a question card | Opus; the live app's own code | filed, backlog 44 |
| A right click that shuts the Filter, a finger down meanwhile: the browser's own menu shows | Astra; harmless | filed, backlog 44 |
| No test notices `stopPropagation` gone from `eatPress`, nor a finger's touch let by while a mouse's press is eaten | Opus | filed, backlog 44 |

Tried in a throwaway copy (`trial5.py`): two lines in `ui/UsersFilter.tsx`, the pen's older presses refused with the one that is eaten: every pen case of both readers passes; half-second 86, closing 34, second-press 62.

**His answer to Question 4: "Ok mend it" (30 Dec 26, 21:39), which is A.** The choice was to mend it now or leave it filed and walk; no ruling number, for D4812 already says such a press may press nothing. The question-card case stays filed (backlog 44), as he was told.

**Mended** (chat 667, the host, tests first): those two lines. `ui/users-filter-half-second.test.tsx` 110, 24 new: a pen with a finger laid down, a finger's tap, a mouse press or nothing before it is lifted; over "Suspend", at the spot again within the half second, and on Redo; **15 failed before**, none after. Each ends with a press of its own, which works.

**The mended build pressed and read** (chat 667, 30 Dec 26, evening). `main` in at `bd40b64f34`, bundle `index-f953r1V_.js`: 97 of 97 presses as ruled, both sizes, nine of them a pen beside another pointer; GitHub's wide sets 3,381 tests in 105 files, 4 skipped. A fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS12-ASTRA.md`; `report-USERS12-OPUS.md`): the two lines do what they say and harm no other reader of the record.

| Find | Who | Outcome |
|---|---|---|
| **The same pen and finger get past the guard on a quick second press** (`ui/AskCard.tsx eatAnswerTwin`): "Refuse" pressed twice refuses two; the Filter button pressed twice can suspend the man its panel covered | Opus | **real: "Refuse" in Chromium 2 of 2** (`twin.mjs`; 0 of 3 with a mouse, with no finger, or with no greyed tap); the Filter button in the test's model alone. **NOT PATCHED (D4597): Question 5** |
| A finger on the search box, a mouse or pen down elsewhere, the finger lifted first: the box takes the keys | Astra | not so in Chromium, 0 of 8 (`search.mjs`); nothing is pressed or saved; `ui/AskCard.tsx` leaves two devices at once uncovered on purpose |
| No test notices one half of the mend gone alone (`noClick`, or `refuse`) | Opus | no press found where one half alone fails; filed with it, backlog 44 |

Tried in a throwaway copy (`trial6.py`): the two lines moved from the Filter into `ui/presses.ts ate`: "Refuse" refuses one, 5 of 5 in Chromium; both readers' proofs pass, the question card's case (backlog 44) among them; 28 files of the cards, the Leave War's guard, the text boxes and the Escape list, 630 tests, pass.

**His answer to Question 5: "A, fix it now" (31 Dec 26, 00:47),** and before it: "can the fix not use my computer to run the test? so use github or the cloud". No ruling number: a mend of a fault, and how this one job is tested. Told of the cost: two fresh readers and the wide tests again, for the same code serves every question card and the Leave War's windows.

**Mended in the one place** (chat 667, the host, tests first): the two lines moved from `ui/UsersFilter.tsx` into `ui/presses.ts ate`, so a pen's older presses go with any press the app eats. 16 new tests: in `ui/users-filter-half-second.test.tsx` the Filter's button pressed twice, "Refuse" pressed twice and a press off "Discard what you typed?", each with a finger laid down, a finger's tap, a mouse press or nothing before the pen is lifted; in `ui/presses.test.ts` four. **11 failed before** (GitHub's run 52795626500). One of the four then failed on the mended code by its own wrong claim (which press the refused click is given to) and was put right; another could not fail for its stated reason (the Opus's find) and was made two. The question card's case of backlog 44 is cured by it.

**Checks on it, none on his PC:** GitHub's wide sets 3,397 tests in 105 files, 4 skipped, then the tightened tests (run 52798290363); each part of the line taken out in turn, 6 of 6 caught (run 52798348521, `scripts/handpass/breaks/users-667-pen.json`); GitHub's quick check. **Read** by a fresh Astra and a fresh Opus, blind (`D:/raptor-work/667/report-USERS13-ASTRA.md`: hold until its finds are settled; `report-USERS13-OPUS.md`: may go live). Astra's four run by the host on GitHub, on this build (52801404210) and on the one before (52801516662):

| Find | Who | Outcome |
|---|---|---|
| A calendar note on Inputs that names two people, the "Delete" question up on another input: the RIGHT mouse button held on a name of the note, a pen put down elsewhere, the button let go: the question goes, and he is taken off the note too. `swallowRest` ends at the pen's press, and the right button's menu comes after it | Astra; the live app's own code, the same before the mend | real in the test's model; a mouse's right button and a pen at once. Not patched: filed, backlog 44, with its cure |
| A question card's words tapped, then two quick taps off it, on a stalled phone: the first tap's late click opens the input the card covered | Astra; live too | real in the test's model; it only opens a window. Filed, backlog 44 |
| A finger on the search box, a mouse down elsewhere: the box takes the keys | Astra, again | not so in Chromium, 0 of 8, on the build before; nothing pressed or saved |
| **New with the mend:** a mouse held down on the search box and the pen pressed on it: the pen's press does not put the cursor there (its mouse press is taken for the mouse's). Without two greyed taps before, the same on the build before | Astra | real in the test's model; harmless: nothing pressed, saved or lost, pressed again it works. Filed, backlog 44 |
| A test that could not fail for its stated reason | Opus | mended |

**Why this is no stop under D4597:** the fault mended, a pen's click given to its older tap, is found nowhere again by either reader; the right button's is another road, in the live app before this branch, and is filed.

## The Filter's walk, sized (D607; 30 Dec 26)
1. **The type of change: C and G.** C: what a press beside the open Filter does, and one at its spot for half a second after. G: nothing is saved in a new way, but a miss suspends, refuses or opens a person nobody meant. The question cards' code is shared by it. WALK, medium risk.
2. **What only a walk could find.** What a real browser hands a tap to as the panel goes; what lies under the panel's edge at each size; the wheel, a swipe, a flick, a held finger; the top bar and the pinned row; the four kinds of question card, whose code moved. *Held by tests:* the half second's edges, each pointer and button, a late click (`users-filter-half-second`, `users-filter-closing`, the cards' `askcard-*`), nine kinds of thing beside the panel at both sizes (`e2e/users-fit.spec.ts`).
3. **What the ledger says.** Type C found a real fault in 8 walks of 15, type G in 4 of 7. This page's own walk of 29 Dec found one in the change; five reads since found the rest, most by the odd third press.
4. **The walk chosen.** Two fresh Opus 5.6 (D4365, D4342), high, one after the other on his PC, idle for the night, about 90 minutes each. **a** (12 scenarios, the Filter) signs off; **b** (9: the cards, bad data, what is saved). Phone 402 × 874 in the copy of Safari, desktop 1536 × 864; once the phone on its side. Scenarios from two blind lists, Astra's and an Opus's. The lessons: `D:/raptor-work/667/sizing.md`. *Left for his iPhone:* to which button it hands a tap beside one.
5. **After it:** its row in the ledger.

## The Filter's walk (31 Dec 26)
Two fresh Opus 5.6 in Claude's cloud at the same time, thinking high, on `f0002c3af2` (bundle `index-DUi_vZK5.js`; every later commit is tests and notes). Both orders cleared (V-93fa14a1, V-cdd99962). Desktop 1536 × 864 in Chrome, phone 402 × 874 in the copy of Safari, once on its side; a finger's swipes in Chrome's phone mode. Reports, steps and pictures: `D:/raptor-work/667/walks/2026-12-31-users-filter-a/` (798) and `-b/` (609), the counts right; four kept in `kept/2026-12-29-users-small/` (`filter-phone-…`, `card-far-…`).

| Part | Scenarios | Result |
|---|---|---|
| **a**, who signs off: a press beside the open Filter, once, twice, three times, late; every kind of row, the top bar, the forms with typing in them, gestures, leaving the page | 12 of 12, both sizes | **Signed off, no find.** 145 double and triple presses: nobody suspended, refused, archived, deleted, added or changed by a press that should do nothing. Dead to 469 ms after the let-go, alive from 519; dead 22 px away, alive at 27 |
| **b**: the pens and fingers of Questions 4 and 5 by the given scripts, every kind of question card, bad data, the last button after a switch, what is saved | 10 of 10 | The given run 114 of 114 as ruled: "Refuse" pressed twice refuses one. **One find, older than this job, and it does harm** (below) |

| Find | Outcome |
|---|---|
| **b: Ranger's row open, two boxes changed, up the list, another name pressed: "Discard what you typed?" comes; two quick presses beside the card.** The first closes it and brings the page back to his row, as Keep editing does; the second lands on whatever of his row stands there: "Suspend" or "Archive" at once, "Delete" at the third. Both sizes; on the phone the third press missed "Delete" | **reproduced by the host on GitHub's Windows machines, on this build (run 52822154299) and on the live version `8457363f6d` (run 52822774354): the same on both, 4 tries of 4 each** (`D:/raptor-work/667/cardjump.mjs`; a first pair of runs pressed the card itself and proves nothing). `ui/DiscardCard.tsx` is untouched here, and `ui/AskCard.tsx` answers a press off a card as it did. **Not of this job, not patched: filed, (45), to be mended next.** With the Filter open as well the second press does nothing |
| b: the strip of highlights above the week stays open at a press outside it | no fault: it covers nothing and is folded by its own button; the order's line was too wide |
| b: part A of `pair` pressed bare ground | the walker aimed it at "Give access" and ran it again, 4 of 4 as ruled |
| a, b: nine small leads | (44) and (46); two are as ruled (one changed box asks nothing, D3349; a press at another place counts, D4812) |

**The same press twice at a longer pause** (0.9 s) also lands on his row, on both versions: by then the page has stood still and he can see it.

## Not walked, and why
- **The first walk's scenarios again on the last build:** not run whole; the second walk's plain-user round, its rows and its own paths went over the same buttons.
- **A "Refuse" behind the panel's edge on a desktop:** at 1536 wide it stands 55 px beside the panel, never behind it; pressed from the gap beside it, and behind the edge on the phone.
- **A real pen, a tablet, a finger and a mouse on one screen:** the pens and second pointers were imitated in Chrome.
- **A real iPhone** (its own double-tap zoom, bounce, folding bar, and to which button it hands a tap that falls beside one): the phone parts ran in the copy of Safari on a computer.
- **The board's Undo pressed twice on a phone:** never heard fast enough to count.
- **That no size, place or colour differs from before:** by the change itself, which touches no style and draws nothing new; no picture beside picture was made.
- **The undo of "Add person and give access":** known and filed (30).

**Walk:** WALK, twice; first two fresh Opus in Claude's cloud, 23 scenarios, 1,894 pictures, one find in the change, fixed; then, on the Filter as it stands, two more, 22 scenarios, 1,407 pictures, thinking high, no find in the change, one older one that does harm, filed. The host opened the deciding pictures and pressed that find on GitHub, here and on the live version.
