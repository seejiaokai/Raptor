# A quick second press beside a question card — the evidence sheet (31 Dec 26, chat 690)

[FIRST-ADMIN-WALK-LEADS] (45), branch `claude/elastic-noether-204974`. No word, size, colour or place changed. **WALK, medium risk:** the question cards' shared code; a miss
suspends, archives or deletes a man nobody meant. Walk first, then the reads (D4692). His wish of 31 Dec 26: no test or walk on his PC.

## The eight questions
Money NO, published record NO, saved data NO, roles NO, the warning list NO: nothing the app works out, saves or allows changes. A shared drawer YES (every question card's
second-press guard). A new gesture NO, a new surface NO.

## The fault, repeated before the mend (GitHub, a Windows machine, `scripts/handpass/cardjump.mjs`, run 52885914241)
Saber (142's master admin), Admin → Users, Ranger's (142's member's) row open with two boxes changed, another name pressed from the top of the list:

| Pressed beside the card, 90 ms apart | Before |
|---|---|
| twice, where "Suspend" comes | "Ranger suspended" |
| twice, where "Archive" comes | "Ranger archived — his sign-in is suspended" |
| three times, where "Delete" comes | "Ranger deleted" |
| twice, 900 ms apart (a press of its own, to stay so) | "Ranger suspended" |
| "Keep editing" itself three times | nothing here, by where it stands: its second press is guarded, its third is his own. Left as it is: below |

## Roll-call: every question card, and whether its safe answer moves the page
| Card | Moves the page | Guarded |
|---|---|---|
| "Discard what you typed?" (`DiscardCard.tsx`) | yes, `backToHisBox` | has it |
| the Input window's "Close it and lose them?" (✕, Escape) | yes, `backToHisBox` | has it |
| its "Open the other input and lose them?" | yes, `backToHisBox` | has it |
| its "Delete this input for all?", "Take yourself out?", "Take people off?" | no | must not: D3286, a second press is an ordinary one |
| the opened day's "Delete this input?" (`InputsCal.tsx`) | no | must not, the same |
| the Leave War's posting deletes (`BidPicker.tsx`, `SelectSheet.tsx`) | no | must not, the same |

## Tests
`ui/askcard-off-press-moves.test.tsx`: before the mend 8 cases failed as they should (run 52886057523); a ninth failed by a slip in its own set-up, since put right.
`e2e/users-fit.spec.ts`: the same presses on a desktop and a phone's size, new. After the mend: see below.

## After the mend
The same script on GitHub (run 52886739553), on the first form of the mend: two presses where "Suspend" or "Archive" comes, three where "Delete" comes, and "Keep editing" three times: each time his row
open, his two changes kept, "Delete" not armed. Two presses 900 ms apart suspend him, as a press of its own should. The picture of the three presses opened by the host. Pictures:
`D:/raptor-work/690/cj-after/`, before: `cj-before/`. The new test and its eight nearest files: 250 passed (run 52886301701).

**Tried and taken out:** holding a third press after "Keep editing" itself too. The full check (run 52886724300) failed 5 tests: four in `msq-guard-answer-twin` and `msq-input-answers-double-tap`,
which hold that a third tap after an answer is his own, and one in the Leave War's `dragoildeleted`. The app's tests stand; the addition went. Left: three quick presses ON "Keep editing", with "Suspend"
come under that very spot, would press it. Filed at (45).

**The final form** (commit `44b975f658`): 408 tests in 16 files passed, the five among them (runs 52888727933, 52888727796); the browser script again, the same results as above (run 52888846428,
`D:/raptor-work/690/cj-final/`). The browser parts of the full check had passed on the first form, `users-fit.spec.ts` at both sizes among them; the full check on the final form is still to run.

## The plan's check, and the mend it asked for (chat 693, 31 Dec 26)
A fresh Opus held the plan: the very control pressed beside the card was pressed again only if it had not moved by half a pixel, where D3286 says "a second press on it is an ordinary press", an input
window's text box named. True, and shown first: 5 new cases failed as they should (run 52891639767: the same control moved 14 pixels, by mouse, finger and pen; a text box of the Input window
moved 15, beside both its cards). **The mend:** one condition in `eatWhatComes`: the same control, wherever it still lies under his finger. Its dangerous neighbours, each a test, passed
before and after: another man's "Suspend" come to the spot, bare ground of a panel whose button comes up. After it: 416 tests in 16 files passed (runs
52891791212, 52891792497). **The check's second look** held it once more: "saying the same" was asked too, and "Filter · 1" turns "Filter" as Keep editing clears the tick that hid his row (D3492), so the
second press on it was lost. Dropped for that one control, kept for its neighbours. Two of this branch's own tests, never live, had expected the opposite (its words changed; greyed as pressed): turned by
D3286, and failing before (run 52893762544); after it, all 16 files again (runs 52893959329, 52893959720). Not a failed fix (D4871): the fault, a press on what came, was not there again; the guard held back one press too many.

**Is any control drawn afresh as the card goes,** and so not known again? A throwaway look, not committed (`D:/raptor-work/693/probe.mjs`): every control on the page noted as Keep editing was given, and
looked for right after, in 26 test files that raise the card at each of its doors (runs 52891878865, 52892239377). 238 tests: none. 11: only lines and squadron buttons of the bell's list, which Keep
editing closes (D3442).

## The three leads of the scenario designers, settled before the walk (chat 697, 31 Dec 26)
Two true, shown first by 12 failing cases (run 52897982280) and mended (ae10af481a); one not shown. After the mends 23 test files passed (840 tests, one file run twice; runs 52898484986, 52898484490,
52898931324, 52899126758, 52899126844; `msq-guard-open.test.tsx` alone is too long for one machine there and waits for the full check).
- **(a) Bare ground tapped twice beside the card.** A phone hands a tap's click to a button a few pixels off, so a "Refuse" or "LL" scrolled up beside the finger was pressed (in the tests' model; a real phone browser: the walk's B2). Wider than the lead
  had it: the ground of a panel stands still while what it holds scrolls, so "spare a control only" would have let it through all the same. And a second press let through ended the guard, so a third,
  12 pixels off, pressed what had come. **The mend** (`ui/AskCard.tsx eatAnswerTwin`, for a press beside a card only): the click of a tap let through is asked again where it lands, and the guard stands to
  its end. **A cell of the Leave War's grid, a calendar's day:** the very thing he pressed is his, button or not, so nothing had to be ruled a control; a test holds a cell. The plan's words stand.
- **(b) His row hidden by a search, the question asked from the ☰ menu: NOT SHOWN, nothing changed.** By the code the menu closes after the row is shown and puts the page's old place back. A test in the model
  failed so (run 52897981811) and a mend was written, then pressed in a real browser on GitHub, in a computer window too narrow for the page names, for its machines refuse a phone
  (`scripts/handpass/menuback.mjs`, 830 by 700; runs 52899523261 before the mend, 52899587173 after): his row in sight, the keys in its box, the four pictures the same to the byte. The model stands in for
  the browser's scrolling. The mend and its test were taken out, kept as `D:/raptor-work/697/lead-b.patch`; the phone's own engine decides it: the walk's A3 (e), (f).
- **(c) A name at the screen's very foot.** Past the window's edge there is nothing to look at, and a name that had not moved lost its second press; the same at the head and both sides, and on every
  guard of Admin → Users. **The mend** (`ui/stoodthere.ts topAt`): such a point is read at the edge itself. A strip at the foot that covered a name and went is still told apart (a test).

## The two scenario lists joined (Astra 24, a fresh Opus 24, each blind to the other)
Walker a (Admin → Users), A1 to A10; walker b (the rest), B1 to B11. O = the Opus list, S = Astra's.
| Here | From | | Here | From |
|---|---|---|---|---|
| A1 | O23, S21 | | B1 | O24, S22 |
| A2 | O1, O2, S2 | | B2 | O4, S14 (its windows), lead (a) |
| A3 | O9, S19, lead (b) | | B3 | O14, O15, S8, S9 |
| A4 | O10, S19, S20, lead (c) | | B4 | O16, S23 |
| A5 | O11 | | B5 | O17, S11, S12 |
| A6 | O12, O13, S17, S18 | | B6 | O18, S1, S13 |
| A7 | O5, O19, S6, S7 | | B7 | O20, S10 |
| A8 | O6, O7, O21 b, S5, S24 (squadrons) | | B8 | O3, S24 (armed buttons) |
| A9 | O8, O21 a, S3, S4 | | B9 | O22, S22 (its table), S23 |
| A10 | a round of his own | | B10, B11 | O23 (last doors), S14 to S16, S24; a round of his own |

**Set aside, each with its reason:** S16's five Tracker editors but two, S15's five Leave War forms but two, S12's sheet read in: all come back by the one function `backToHisBox`, asked before anything moves, and the older
browser tests open each door (`msq-guard-discard*.spec.ts`); B10 walks one of each kind of window. S4's look-alike row: a test (its like, come there from another row). S18's exact 24 pixels, the 490 to 510 ms edge, the diagonal
pairs: tests with a set clock. S2's deletion with a future input and leave: what a delete takes with it is untouched here. S13's and S14's one-box cases, S15's Kind: whether the card comes at all is untouched. S7's bell
routes but one: one list, one closing. S21's Plan holder and View holder: they meet the same card by the same code; who may do what is untouched.

## Sizing the walk (31 Dec 26, by the host)
1. **Type:** C (what a quick second and third press does) with D (every door of three cards that share one body). No look changed, no drawing.
2. **What only a walk can find:** where the page, a window's own scroll, the ☰ menu, the bell's list or another part of Admin really puts a button; what a phone's browser does with a second tap; whether a guard outlives its form.
   The tests hold the rule at made-up places, for a mouse, a finger and a pen.
3. **The ledger:** its two nearest, 29 and 31 Dec (the same page, two fresh Opus in the cloud): 40 to 91 minutes side by side; 1 fault in the first change, none in the second, but this very fault found.
4. **The walk:** two fresh Opus in Claude's cloud at once, a signs off, b breaks: 10 and 11 scenarios, phone, phone on its side and computer; about 110 and 120 minutes each by estimate, side by side.
5. Its row in `docs/walk-ledger.md` after it.

**Every lesson of §7.11 held against it.** 1: A2, A3, A8 (armed or not, hidden or shown). 2, 20, 28, 30, 51, 55: every pair. 3, 22: every picture. 4: B3, B5. 5, 34, 38, 39: A3, A4 (his box clear of what is pinned; the search box). 10, 46:
A8. 12, 19: B2, B3, B5, B10. 14, 36: B1, B3 (the cursor, then a letter). 16: a refusal, none here. 17: A7. 21, 47: the iPhone's own keyboard, his look. 23, 32: D3286 read for a thing that is no button, a test and this sheet. 24: A4 (the
page's foot after a flick). 25, 57, 62: A9, B6 (two of a kind made). 33: B9 (each question's words read). 35, 45, 52: A4, A5 (nothing moves), A6. 49: A6 (a slowed page). 56: B4. 58, 61: tests (`msq-guard-rollcall.test.ts`); two
people signed in at once is NOT TODAY. 59: the roll-call above, by a search for the callers of `backToHisBox`. 60: B7. 63: B7, B9 (one step, after a reload). 66: B8. **Cannot apply** (no gesture steered by frame, no drawing, table, zoom, print,
clock, posting date, message, count or compared value changed): 6 but for the keyboard, 7, 8, 9, 11, 13, 15, 18, 23b, 26, 27, 29, 31, 37, 40 to 44, 48, 50, 53, 54, 64, 65, 67, 68, 69.

**Guide:** no route in `docs/find-your-way.md` is new or changed: nothing people set out to do was added.

## What the walk found

**Walker a (Admin → Users; Claude's cloud, thinking high, 04:34 to 05:48 UTC, 677 pictures, the count matching): 10 of 10 walked; SIGNED OFF for the quick presses.** About 140 quick tries, D, P and L: no second or third
press changed a person, a request, a squadron or a place that had come under the finger, and none was lost that should have acted. A name showing 8 to 10 px at the screen's foot, pressed 2 to 4 px from the edge, is heard (lead (c)). His
row hidden by a search and the question asked from the ☰ menu: in sight at once and a second later, on the phone's engine too, so **lead (b) is closed: no fault.** Report and pictures: `D:/raptor-work/697/walks/2026-12-31-quick-press-a/`.
Its finds, the host's reading, each still to be repeated by the host:
1. **A3's one failed line, not about a quick press:** his row hidden by a search or a tick, Role the box changed last: after Keep editing the keys stand in his sign-in box, not in Role, and a letter typed goes into his sign-in name (D and P, every time). The
   hidden row is taken off the page, so the box typed in last is gone (`UsersPanel.tsx reveal`: "else its first box"). By the code older than this job. To file, not mended here.
2. **A finger that drifts:** three presses 0.1 s apart, each 16 px on from the last: the third, 32 px from the first, suspends Ranger (twice of two, D and P). Within the plan's words (24 px from the FIRST press), against its aim ("a third press is held as a second
   is"). The mend thought of: 24 px from any press held so far, for a press beside a card only (`AskCard.tsx eatAnswerTwin`, `last`); a failing test first; the plan's point 1 then names it and is cleared again.
3. **Escape as Keep editing, then one press 0.12 s later where Suspend has just come:** suspends him. The plan's point 5: a key's Keep editing has no second half, one press is one press. Told to him, not mended.
Known already: Delete pressed three times on his own unmoved row deletes him on a desktop (D4416, not built).

**Walker b (the windows that float, bad data, what is saved; the same cloud and level, 04:34 to 06:01 UTC, 859 pictures, all here: four differ from their neighbours by capitals alone, which Windows keeps as one, and were brought over under names of
their own): 11 of 11 walked.** Nobody was changed, deleted, approved, posted or saved by a quick second or third press where something had come under the finger, before and after the reloads. **Lead (a) is confirmed on the phone's engine:** 12 of 18 taps on bare
ground had their click handed to a leave button 5 px off, and the app refused each. Both walkers ran on Opus 5.6 (each run's own record). Report: `D:/raptor-work/697/walks/2026-12-31-quick-press-b/`. Its finds, the host's reading:
1. **B2's failed line, "the keys stay in Remarks":** where the ground he pressed is the window's own and has not moved, the second press is an ordinary one and takes the keys out of the box; the words stay. That is D3286 and the plan's point 2: the scenario
   asked too much. The same rule let a second press fall on the "Delete" of the very award whose boxes were being typed in, which had not moved: his own press, known.
2. **"Post out" pressed over typed words** turns the window without asking, and Keep editing then leaves the words nowhere on screen. No quick press in it, older than this job: filed, (47).
3. The OIL tracker's "Delete" pressed twice deletes: D4416, not built. Three boxes in the browser's grey and two calendar oddities: (47).

**NOT DONE, and why it is not walked again:** Refuse, Approve and Delete of the one-day window (they stay under its head) and the armed "Clear edit history" on a computer (always 400 px below its boxes): Keep editing cannot bring them under a finger, and the tests hold the rule at any place.

## The drifting finger: the fix failed once, so a Fable redesigns it (D4871, D4340)
Walker a's second find is this very fault, still there: a third quick press suspends a man. Entered as bug 2 of [FAILED-FIX-TRIAL] (13 since 31 Dec 26: two chats had taken 2). Its nearby cases were listed and tested first (`ui/askcard-off-press-moves.test.tsx`, nine cases; `scripts/handpass/cardjump.mjs`, `suspend-drift` and
`suspend-slow`), then a fresh Fable was given the order `D:/raptor-work/697/fable-brief.md`. **Before it:** 7 of the nine failed, the two that must stay his passed (run 52914206926); in a browser on GitHub (run 52914467126)
"Ranger suspended" both for the drift and for three presses 0.3 s apart, the older tries unchanged. **The cause it found:** how one burst of presses is told, not a number: every press was measured from the FIRST.
**Its design, built:** each press is measured from the one before it (`AskCard.tsx eatAnswerTwin`, `landing`); the look reaches 48 pixels, so what stood there further out is still pressed; a second finger ends
nothing; the guard has a slot of its own, so one set by a press it let through stands beside it. Its six further tests all failed first as it said (13 in all, run 52916197496). One line kept from the old form, against its
code: for every other user of that function the half second still runs from the press that armed it. **Left as it is, filed or his to say:** the same measure in the Leave War's, Admin → Users' and the Filter's own guards.

**After it:** 250 tests in 10 files passed (run 52916729776): this file, every answer's guard, Admin → Users' own, the Leave War's. In a browser on GitHub (run 52916674024) the drift, the slower burst and the older tries all say
"nothing changed", and two presses 0.9 s apart still suspend him, as a press of his own should. `e2e/users-fit.spec.ts` now presses both bursts too, at both sizes. `main` brought in after it, no clash.

**The re-walk (D4692: what a fix touches is walked again):** 8 scenarios, one fresh Opus in Claude's cloud, about 80 minutes: runs that drift, slower runs, his own control and a drift off it, two fingers, the Leave War's one-day window, the Input window,
ordinary use straight after. Order: `docs/superpowers/briefs/2026-12-31-quick-press-walk-c.md`. Its result: below, once in.

## What the readers found
Two blind reads of the redesign (31 Dec 26), one Astra, one fresh Opus, each on a copy without the walks' reports or the host's notes; each held the work against V-d7d0ac6d. **No test weakened, no typed words lost, no other user of the shared code changed.**
Every find was a failing test on GitHub before it counted (runs 52919720635, 52921293330: 8 failed as their readers said, all 6 controls passed).
| Find | By | New or live too |
|---|---|---|
| 1. The question comes up again inside one run of presses: the second Keep editing looks afresh and forgets what came. A man is suspended | both | live too |
| 2. The open Filter's own half second hears a press first, so the run is measured from an older one. A man is suspended | Astra | live too |
| 3. A stalled phone: "Discard" tapped, two taps beside the card, then the first tap's late click falls on what came. A man is suspended | Astra | live too |
| 4. A press exactly 48 pixels from the first, on a thing that never moved, is lost | Astra | new |
| 5. A press exactly half a second after the let-go is lost | Astra | new |
| 6. An input's coloured square, then its name, two parts of one button, the list moved 4 pixels: the second press is lost | Astra | new |

**The same fault is still there (1 and 2), so the Fable's redesign has failed too:** a fresh Astra alone, on extra thinking, redesigns it, and a fresh Opus lists how a cure could fail before it sees the design, then accepts or refuses it (D4871, step 3).
Reports: `D:/raptor-work/697/report-read-ASTRA.md`, `report-read-OPUS.md`; proofs: `proofs/` beside them.

## The re-walk (walker c, Claude's cloud, Opus 5.6, thinking high, 06:49 to 07:29 UTC, 403 pictures, the count matching)
On the Fable's form (f2b23ab469): **8 of 8 passed**, phone, phone on its side and computer; no run suspended, archived, deleted, saved, added or picked anything, and after 0.7 s of rest each button worked at the first press. It was not sent down the readers' rarer roads, which are proved
by tests. **Its lead that matters:** a second press 30 pixels from the first, 0.1 s later, suspends Ranger, on the phone and the computer (`C8-jump-30px-*`): the 24-pixel rule itself lets it through, in every form so far and in Astra's design. Older leads, to file with (47): too many files refused only at the
leave button; "Couldn't save that document" on the phone's engine. Report and pictures: `D:/raptor-work/697/walks/2026-12-31-quick-press-c/`.

## The third design, and the guard rail to be asked first (D4871, D2404)
Astra's design (`D:/raptor-work/697/design-ASTRA/design.md`, 77 new cases written, none run): the run moves into the app's one record of presses, the first look is kept and only ever narrowed, and a question that goes takes its unfinished clicks with it. Large: it changes the shared record of presses, every question
card's listener and the Filter. The checking Opus wrote 36 ways a cure could fail before it saw it (`report-check1-OPUS.md`). **The checker REFUSED it** (`report-check2-OPUS.md`): it drops the later of "his let-go" and "when he can see the page moved", which today's form keeps, so on a phone busy 0.6 s a second tap 0.03 s after "Suspend" appears suspends a man; every reader's proof is answered all the same. Apart from the verdict: out of proportion, four of its parts asked for by no proof and riskier than the fault. **He chose the guard rail, "1A", 31 Dec 26 (D4940).** **Before anything is built the guard rail is put to him, as D2404 asks when one place keeps breeding faults; it was not asked before the first two cures, which it should have been:** after a press
beside a question, until he stops for half a second, only the very thing he pressed first answers (D3286 kept to the letter); everything else on the page waits. It needs no distance and no look at what stood where, and closes the 30-pixel road, which no other form does. Its cost: any other button pressed within
half a second of the last press needs one more. The late click on a stalled phone needs its own small mend in either case.

## The pause: its plan and its two readers (31 Dec 26, evening; nothing built)
Rewritten to D4940 and D4941, ranked high risk (a safety guard, D4341). **A fresh Opus** refused it once and held it three times, then accepted the design: a second finger ended the wait while the first was still down; a drag begun on the spared thing was cancelled; a day of the
Leave War's grid must count as one thing, but an award's open editor must not. **A fresh Fable, blind to it,** (Astra's service stopped its read on its safeguard, D4644) accepted it with four finds: a finger that slides into a scroll counted as stopped while still on the glass; a
question raised again inside the wait had no test; a pinch on the grid would have armed a selection (D1282); his iPhone's keys may move the page late, which only his phone can show. All are in the plan. Reports: `D:/raptor-work/697/report-plan-OPUS.md`, `report-plan-FABLE.md`.

## The pause, built (chat 707, 31 Dec 26, evening)
**The plan's own check** (a fresh Opus) held it on three points, all cured, then CLEARED it as V-bd736aab (`.claude/plan-clearances/V-bd736aab.md`): a second finger let on beside its first could itself press "Suspend" or move a row, so it is now heard
going down and refused whole; two times of one test clashed; and an eaten press eats its fingers' touch ends, so a pinch of the Leave War's grid stayed stretched until the next touch (by reading, live too): `pinchzoom.ts` now hears them on the window.
**The tests failed first** on the old form (run 52954608338): 30, 100 and 300 pixels off, ten presses 0.3 s apart, the slow page, a scroll, two fingers, the question raised again, the late "Discard", "Save" at once. The two for the second finger's drag and the pinch were written after that run; chat 710 sent them with their lines taken out: both failed as they should, the pinch in both its forms, and with them "a second finger's own click", which the same line holds (run 52966984407: 4 failed, the rest passed). The lines were put back.
**After the build:** the pause's own, the pinch's and the press record's 191 (run 52956594239); every other question card and press guard 943, one skipped, not this branch's (52955396581); Admin → Users 235 (52956595341); the Discard card's doors and the Leave War's guards 921 (52956594567). One
failure on the way was the test's own: it listened for the right button's menu on the window, where a stopped event is still heard.
**The failed cure is out whole:** `stoodthere.ts` is `main`'s again word for word, `eatAnswerTwin` too.

## Chat 710: `main` in, the presses in a real browser (31 Dec 26, evening)
**`main` brought in** (2fc5c4c759, the Leave War's landings with it): `ui/presses.ts` keeps both sides' additions side by side, its reset for the tests clears both; nothing else of the code clashed. On the joined code 1,581 tests in 43
files passed (runs 52967874119, 52967873910, 52967874364), every press guard of the app and the Leave War among them.
**In a real browser on GitHub** (`scripts/handpass/cardjump.mjs`, run 52967822546, a computer's size; pictures `D:/raptor-work/710/cj-pause/`): two presses where "Suspend" or "Archive" comes, three where "Delete" comes, three drifting 16 pixels a press,
three 0.3 s apart, and a second press 30 pixels off, the road every earlier form left: each time his row open, both changes kept, "Delete" not armed. Two presses 0.9 s apart suspend him, as a press of his own should. "Keep editing" three times: nothing here, by where it stands.
The picture of the 30-pixel try opened by the host. The same at a phone's size: `e2e/users-fit.spec.ts`, in the full check.

## The pause's walk: its scenarios and its size (31 Dec 26, chat 710)
**Two lists, each blind to the other:** Astra 18 with a table of doors, a fresh Opus 18 with one (`D:/raptor-work/710/report-scen-ASTRA.md`, `report-scen-OPUS.md`). Neither named a fault. Joined into walker d (Admin → Users and the plain round, A1 to A10; signs off) and walker e
(every other page, B1 to B10): `docs/superpowers/briefs/2026-12-31-quick-press-walk-d.md`, `-e.md`. S = Astra's, O = the Opus's.
| Here | From | | Here | From |
|---|---|---|---|---|
| A1 | S1, O1 | | B1 | S11, O7 |
| A2 | S1, S3, O3 | | B2 | S10, O7 (c), O12 |
| A3 | S2, O4 | | B3 | S12, O8 |
| A4 | S14, O9 | | B4 | S6, O5 |
| A5 | S4, O10 | | B5 | S17, O11 |
| A6 | S5, O9 (c) | | B6 | S14, S16, O13 |
| A7 | S7, O6, O15 | | B7 | S13, O16 |
| A8 | S15, O14 | | B8 | S6 (the member), O17 |
| A9 | S8, S9, O2, O12 | | B9 | S15, O17 (c) |
| A10 | S18, O18, a round of his own | | B10 | the last press after a switch (the host's), a round of his own |

**Set aside, each with its reason:** S3's and S16's 499, 500 and 501 thousandths, S8's pen beside a finger and S16's late "Discard" on a stalled phone: tests with a set clock, which no browser driver can place so exactly. S15's every form: all come back by one function and one card
(`DiscardCard.tsx`, the only card that says `pauses`), and the older browser tests open each door (`msq-guard-discard*.spec.ts`); B9 walks five of the seldom used. One changed box, one put back, a file: whether the question comes at all is untouched. S13's chart question, S17's other cards: untouched, held by
their own tests; B5 walks the Input window's two. S6's bell routes but two: one list, one closing. S10's drag over three days: B2 (c), (d). O10's Enter and Escape: open readings, held by tests as built; typing after a held press is A9 (c), recorded.
**The five lines.** 1. Type C (what a quick press does) with D (every door of the one card). No look changed, no drawing. 2. Only a walk finds: where each page really brings its form and what comes under the finger; what a phone's browser does with a held tap; a button left dead afterwards; whether the pause lives with the
Filter's and the Leave War's own half seconds, which came from `main`. 3. The ledger: this job's own three walks, 40 to 87 minutes each: one fault that failed a cure (the drift), then the 30-pixel road, which no test had. 4. Two fresh Opus in Claude's cloud at once (high risk: d signs off, e breaks), 10 scenarios each, phone, phone
on its side and computer, about 115 and 125 minutes. 5. Its row in `docs/walk-ledger.md` after it.
**The lessons of §7.11:** as held for the first walk above, with these places: 1, 20, 30, 51, 55: A1, A2, B1. 2: A9, B6. 4, 12, 19: B1, B2, B5. 5, 34, 38: A3, A4. 10, 46: A7 (d). 14, 36: A9 (c). 17, 66: A1 (c), A7, B10. 25, 57: B3. 33: every question's words read, in the order. 35, 45, 52: A4, B6. 49: A3. 60: B5. 63: A2 (one Undo for one Save).
21, 47: his iPhone, named to him. What cannot apply is as listed there, and 67 to 69 with it: no right, no note naming two things, no figure changed.
**Guide:** none: nothing people set out to do was added.
**The orders' own check:** two fresh Opus held them once each, d twice (steps the app's screens do not allow, a question it rightly does not ask, a try that proves nothing), all mended, then cleared: V-86b582c5, V-deb8aa68.
**The first full check** (run 52968746841, on 2daa0a4826): green, nothing failed and then passed; `e2e/users-fit.spec.ts` at both sizes in it, and the Leave War's new guards beside this one.

## The pause's walk: what it found (31 Dec 26, Claude's cloud, 13:25 to 14:30 UTC, thinking high)
**Walker d (Admin → Users): 9 of 10 passed, A3 FAILED, so not signed off. Walker e (every other page): 10 of 10 passed.** 586 and 334 pictures, the counts matching: `D:/raptor-work/710/walks/2026-12-31-pause-d/`, `-e/`. At a page's ordinary speed no quick press changed anybody or anything at any door, near or far, and no button was left dead.
**The fault (A3 (b)), D, slowed six times, a search hiding his row:** the page comes back in two steps, the list at 45 to 68 ms after the press beside the question, "Suspend" in sight at 336 to 361 ms; a press 340 to 345 ms after that suspends him, three of three (`SLO4-D-6x-search-340-try1` to `3`). The half second runs from the first step. Against D4940's "once
it has moved". Four times slower it holds, and at a phone's size at both speeds; without a search the page moves in one step and it holds at 6 and 12 times (at 20 times the only press came after the half second, so it proves nothing). At 20 times a phone's size fails too. Not repeated by the host yet; why the second step comes so late is not known (by reading, `UsersPanel.tsx reveal` does both at once).
**Stopped, and put to him (D4871, step 4).**
**Leads, the host's reading, none repeated yet:** (1) two quick presses on a button already in plain view beside the question act by the second: "Archive" archives him, three on "Delete" delete him on a computer: D3286 and D4940 as ruled, the very thing pressed first; he has not been told it reaches these buttons. (2) Escape on the question, then one press 0.1 s on
where "Suspend" comes, suspends him: as built, told to him once. (3) "Undid: Ranger’s role" after an Undo that took back two changes: older, to file. (4) The Leave War: leave typed for several days is lost with no question when other days are picked: older, to file. (5) The same holiday saved twice, nothing said: older, to file. (6) Somebody who taps every 0.4 s never
gets in, and nothing says why: D4940's cost.

## "1C": a press beside the question does nothing (his D4942; chats 716, 720, 721; 1 Jan 27)
High risk (a safety guard; its cures had failed). The plan read blind by a fresh Astra and a fresh Opus, cleared as V-b0f0c273, its one changed line as V-2ff2c698. Before the build 68 cases failed as they should (run 53095326911);
each of its eleven guards taken out at a time was caught (runs 53098322999, 53098911213).

**The eight questions:** as at the head of this sheet: a shared drawer YES, the rest NO. **Roll-call:** one card alone says `stays` (`DiscardCard.tsx`), by a search for every `AskCard` and `useQuestion`; the other question cards (the one-day window's, the picked days', the
Inputs calendar's, the Input window's own, the shared delete, "Take people off?") must not, D4942. Every road that raises it goes through one function, `askDiscard` (19 files). What closes at a press outside itself and could take it along: the bell's list, the two squadron lists (has it), the ☰ menu (its shade
hears the click the card eats), the Filter (has it); the movable windows and the sheets ask at their own press, which is eaten. What may lie over it: the slim Changes bar (kept clear of), a passing note (the walk, G5 (c), F8).

**The first full check of this form** (run 53099309995, on b8dd191a0c): every browser test passed, the new ones at both sizes among them (the question from a window dragged low over the Changes bar; in the bell's list and the squadron list; raised by the keys over
the Input window and the Calendar; Admin → Users). **Five older unit tests failed, all for one slip of the build:** "the menu gone, the question goes" was asked of the line he pressed, so one line leaving a list that stays dropped the question unanswered. Asked now of the box it is
drawn in. Five neighbouring cases written (the side menu too, the row or the whole list; the line gone, then the list), the three first ones seen failing before the mend (run 53101772434), all green after it (runs 53101859966, 53102504189 and the last send; the question's other 28 files:
two sends, 53101883115 and 53101883715). One is not as in the live app and better: with one squadron left the top bar's list goes whole, and the question with it as Keep editing, where the live app leaves it standing unseen.

**In a real browser on GitHub** (`cardjump.mjs`, run 53102603615, a computer's size; pictures `D:/raptor-work/721/cj2/`): the nine tries all say "nothing changed", the one that broke the half-second wait among them: the page slowed six times, a search hiding his row, ten presses over two seconds.
After "Keep editing" and a rest ONE press on that very spot suspended him, so the spot was the dangerous one. The host opened its picture.

### The walk's scenarios and its size
Two lists, each blind to the other: Astra 16, a fresh Opus 16 (`D:/raptor-work/721/report-scen-ASTRA.md`, `report-scen-OPUS.md`), both with a table of doors. Joined into walker f (Admin → Users, the menus, the bell, Undo, the plain round; signs off) and walker g (every other page; breaks):
`docs/superpowers/briefs/2027-01-01-question-stays-walk-f.md`, `-g.md`. S = Astra's, O = the Opus's.
| Here | From | | Here | From |
|---|---|---|---|---|
| F1 | O1, S2 | | G1 | O4, O9, S7 |
| F2 | O2 | | G2 | O8 |
| F3 | O3, S1 | | G3 | S11 |
| F4 | O5, S3 | | G4 | O7, S12 |
| F5 | O16, S9 | | G5 | O6, S8 |
| F6 | O14 (a), (b), S5 | | G6 | O13, S14 |
| F7 | O12, S6, S14 (the drags) | | G7 | O14 (c), (d), S13 |
| F8 | O15, S10 | | G8 | both tables of doors |
| F9 | O10, S16 | | G9 | O16, S16 (Back, Reload) |
| F10 | O11, S15, a round of his own | | G10 | a round of his own |

**Two finds by reading, neither pressed yet, both the Opus's:** a press begun on the card and let go on an award of the OIL tracker may ask the question again at another place (G4); the note with two buttons, "Use this section order as the default for every day?", stands up to seven seconds
and, over a low card, takes the answer's press (G5 (c)). Live too.

**Set aside, each with its reason:** S4, the phone's keyboard up: only his iPhone shows it, named to him. S14's pen and mouse in turn: a test with each. One change put back, a file, a sheet read in: whether the question comes at all is untouched. Every notification's line: one list, one closing; F5 walks one.

**The five lines.** 1. Type C (what a press does) with D (every door of the one card). No look changed, no drawing. 2. Only a walk finds: whether both answers can be reached wherever the question can be asked, scrolled, turned or covered; whether everything works at the first press after it. The tests press at made-up
places; a real browser has pressed seven doors. 3. The ledger: this job's own five walks, 40 to 87 minutes each: two faults that failed a cure. 4. Two fresh Opus in Claude's cloud at once (high risk: f signs off, g breaks), 10 scenarios each, phone, phone on its side and computer, about 115 and 120 minutes, side by
side. 5. Its row in `docs/walk-ledger.md` after it.
**The lessons of §7.11:** as held for the first walk above, with these places: 1, 20, 30, 51, 55: F1, F2, G1. 2: F2, G1. 4, 12, 19: G5, G7, G8. 5, 34, 38, 39: F7, G4. 10, 46: F9, G9. 14, 36: F4, F5 (a letter typed after). 17, 66: F1, G4. 22: every picture of an answer's middle. 24: F2 (the page's
end). 25, 57, 62: G8. 33: the question's words read, in the order. 35, 45, 52: STAYS. 49: F3. 56: G1. 60: G7. 63: F1, F8 (one Undo for one Save). 21, 47: his iPhone, named to him. What cannot apply is as listed there.
**Guide:** none: nothing people set out to do was added.

### The walk: what it found (1 Jan 27, Claude's cloud, two fresh Opus 5.6, thinking high, side by side, on 407861be12)
Walker f, 07:10 to 08:00 UTC, 10 of 10, 554 pictures, the count matching; walker g, 07:10 to 08:26, 10 of 10, 522, the count matching. **About 610 places or presses beside the question, by mouse or one finger: none did anything.** f did not sign off, for find 1. The host opened the pictures
of the finds.

| Find | Whose | What | New or live too | What became of it |
|---|---|---|---|---|
| 1 | f, 11 tries of 11 | Saber (142's master admin), a computer: Ranger's (142's member's) row or "Add a person" open, the question up, the window made narrow and wide again: Escape answers nothing, both answers do | live too, by reading, not pressed there | mended: `ui/sheetfocus.ts front`: what is drawn in the page's own flow never takes the Escape before a question in sight that keeps the keys |
| 2 | g, 7 of 7, and the Required panel once | a phone, one finger resting on the question, a second on the window behind it (the Leave War's picked days, the Required number's panel): that window comes in front of the question | new: in the live app a tap closes the question | mended with find 3 |
| 3 | g, 7 of 7 | the same with the Calendar over "Every Monday": it hides both, and no tap gets out, only a reload, his words lost | new | mended: `escToTop`, the one road that brings a window forward: never in front of a question standing over it that keeps the keys |
| 4 | g | the note "Use this section order as the default for every day?" lies over both answers about 7 seconds, then goes by itself; nothing lost | live too | filed, [FIRST-ADMIN-WALK-LEADS] (47) |

**Called finds and are none:** f's second, a row hidden by a search coming back with the keys in its first box: filed already at (47). g's, a saved change to a Tracker event's details is no step of Undo: as ruled, event details stay outside Undo but for the event list's (D349, D4824).

**The mends, each seen failing first, on GitHub:** find 1, run 53110780926, exactly its two new tests red; after it 53110843380 and 53110843435, 39 files green. Finds 2 and 3, run 53113298041, exactly their two new tests red; after it 53113374820, 53113375010 and 53113374890, 44 files green. Their browser tests (the window
narrow and wide over "Add a person" and over the Calendar's holiday form; two fingers over the Calendar on a phone) first run in the full check. Both rules hold for every question card that keeps the keys, not for this one alone.

### The re-walk of the two mends (walker h, a fresh Opus 5.6, Claude's cloud, thinking high, 08:56 to 09:21 UTC, on a97bbf39f9; signs off)
5 of 5, 531 pictures, the count matching. **Both mends hold, signed off:** Escape answers at the first press after narrow and wide, over his row, "Add a person", the holiday form and a day of the Leave War; no second finger brought a window in front of the question, upright and on its side, by four orders of lifting, a tap or a drag, over
the Calendar, the picked days and the Required panel; windows with no question up still come forward at a press and close in their turn. All in Chrome: its machine had no iPhone's engine. The host opened its deciding pictures.
Two faults met in passing, neither of the mends, both older by reading (the code they turn on is as on `main`; not pressed on the live app), filed at [FIRST-ADMIN-WALK-LEADS] (47): "Every Monday" wholly behind the Calendar and MON pressed again does nothing; "Keep editing" leaves a window he drew to the foot of the screen there, only its title showing.

### The three code reads (1 Jan 27: two Astras and a fresh Opus, blind, high thinking, on 00a3659636), and what became of each find
The full check of that commit passed whole (run 53119375270). Opus: may go live once its find is mended; both Astras: hold until theirs are. Each find below was first a failing test on GitHub.

| Find | Whose | What | New or live too | What became of it |
|---|---|---|---|---|
| R1 | Opus | beside the question a swipe on the window it hangs in scrolls nothing | new: on the live app the first swipe closes the card | mended, `ui/floatwin.ts holdPageScroll` (run 53120549989 before) |
| R2 | Astra 2 | a Leave War window dragged to the screen's foot, then its ✕: both answers cut off, and on a phone no press gets him out | new: a tap elsewhere closes it on the live app | mended, `ui/AskCard.tsx` (`out`): drawn on the page where its window would cut it (run 53122083383 before) |
| R3 | Astra 2 | the Input window dragged to the foot: the two answers of its own question out of sight; a press elsewhere closes it | live too by reading, not pressed | filed, (47) |
| R4 | Astra 2 | the Inputs list's "Default window" panel closes at a second finger's press beside the question; Keep editing finds no box | live too by reading, not pressed | filed, (47) |
| R5 | Astra 1 | "Save" held, Escape raises the question, let go: saved | live too by reading | mended, the shield |
| R6 | Astra 1 | the right button held on the question's words, "Suspend" clicked with the left: suspended | live too by reading | mended, the shield |
| R7 | Astra 1 | a second finger drags a person out of a note on the Inputs calendar: saved | live too by reading | mended, the shield; a second finger still moves a window by its bar (D3288) |
| R8 | Astra 1, and Opus by reading | End pressed in a question hung in the bell's list shuts the list; the question goes unanswered, and Users clears his search and moves the page | the moved page is new | mended: `ui/topbits.tsx`, and a question taken away told apart from his answer (`ui/discard.ts` `his`) |

**R5 to R8 went to a fresh Fable** (D4856: presses beside the question still acted), its design `docs/superpowers/plans/2027-01-01-question-stays-shield-design.md`, built by Opus: beside the question that stays, what a control acts on is refused by where it lands, never by the press it came of. Before it, run 53124855927, nine of its tests red
for the reason meant (a tenth was the test's own slip). Opus's three weak tests were made whole as well.

### The fix round's reads (1 Jan 27: fresh and blind, of the mends alone, 00a3659636 to 647a82a871)
| Find | Whose | What | New or live too | What became of it |
|---|---|---|---|---|
| S1 | Opus | a Leave War window's title held, the question raised by Escape (or a second finger on the title), the window dragged to the foot: both answers under the screen | live too | mended, `ui/AskCard.tsx`: placed again once the window is let go; `ui/askcard-moved-window.test.tsx` (before: run 53128002531; after: run 53128346836) |
| S2 | Opus | a Tracker ball held while a key other than Escape raises the question: its place is saved as the press is taken away | live too, no presses known | gone with D4980: no question comes up while it is held |
| S3 | Opus | a finger on Admin → Display's colour slider beside the question may move it; not saved, and dropped | live too, suspected | filed, (47) |
| S4 | Opus | the Days window's side form brought forward for a question taken away unanswered | no presses known | mended, `ui/DaysWindow.tsx` asks `his` |
| S5 | Astra 1 | a note of the Inputs calendar held by the mouse, Escape raises the question, the mouse carried off the month and let go, **Keep editing**: the next click on another date moves the note there and saves it | NEW, made by the mend of R5: a held press's lift is turned into a cancel where the mouse is, and the calendar (`ui/caldrag.ts`) hears a cancel on the month alone | mended by his D4980: the question does not come up while anything is held. Before: passes at 00a3659636 (run 53129986591), fails after the mend (run 53129764729) |
| S6 | Astra 1 | a finger held on the only person of a wordless note, the question raised by Enter, a second finger moves the day's window: the person is taken off and the note goes | live too | mended with S5 (D4980) |
| S7 | both Astras | as S1 | live too | mended with S1: their own tests pass (runs 53129626630, 53129764729) |
| S8 | both Astras | `?timing` open, one finger on the question, a second on the Timing bar's cross: the keys go to that bar, and Escape folds it instead of answering | live too | mended, `ui/AskCard.tsx movesBy`: never a button on a bar, never the bar of a window that stands by itself |
| S9 | Astra 2 | two windows up, a finger on each, the first lifted: the second's swipe may scroll nothing, question or none | live too | filed, (47) |
| S10 | Astra 1 | the Tracker's chart does not zoom by a pinch while the question stands | live too | filed, (47) |
| S11 | Astra 1 | a swipe that closes another question card ("Close it and lose them?") now scrolls the window as well | new, from the mend of R1 | kept: the swipe does what it does anywhere else in that window, and the card closes as before; to be told him |

**Verdicts:** Opus yes, once S1 is mended; both Astras hold until theirs are. **S5 and S6 are the fault this guard is for, by a press held since before the question, back after a fresh Fable's redesign: no further patch until he has chosen (D4856).**

**His answer, 1 Jan 27: "A" (D4980).** While a mouse button or a finger is held down on the page, no key brings the question up; he lets go and presses again. Built at the one door the question has (`ui/discard.ts askDiscard`, `ui/presses.ts heldBefore`), and the refusal of held presses, which made S5, taken out again.
Nearby cases listed and tested first (`ui/discard-held.test.tsx`; 15 failing before, run 53142618606): each pointer and button, two fingers, a scroll, a lift never reported four ways, raised by each part of a press, by a second finger and the mouse together, a click whose lift was never heard, a second question, the calendar's
note, the person under a finger, "Save" held, the Timing bar. **Older tests turned by D4980 (D4503):** `askcard-shield` "a button held since before it" and "a tick box held by its words" (nothing was pressed, the question up; now the question does not come up), and "Save held, the question raised by Escape" (the same); the browser
test "a Leave War window carried to the foot with the question up" (Escape now raises nothing until the title is let go). `msq-guard-g`'s own press now lets go, as a hand does; what it asks is unchanged.

### The reads of D4980's build (1 Jan 27, fresh and blind: 647a82a871 to 855f7385bf; every row repeated by the host on GitHub with the reader's own test, made-up presses: runs 53147295436, 53148622566, 53148848438)
| Find | Whose | What | New or live too | What became of it |
|---|---|---|---|---|
| T1 | Opus, Astra 1 | a calendar note held, Alt+Tab away and back with the button down, Escape: the question comes and the note moves and saves behind it | NEW: our own rule that a change of window ends a hold | HIS "A" (D4981): made anew, `ui/holds.ts`; a switch puts back what is carried |
| T2 | all three | both mouse buttons down, the left let go (its click counts as the end), the right still down, Escape: the note moves behind the question, or a person leaves a note | NEW | the same |
| T3 | both Astras | a finger or the mouse held, sixteen other taps, Escape: the hold has left the record of 16 presses | live too | the same |
| T4 | both Astras | a busy page: ✕ tapped and at once held again: the late first click raises the question under the newer finger | live too | the same |
| T5 | Astra 1 | a note carried by a finger over the month's edge, the month turned, let go: the let-go is heard by the calendar, never by the record, so a KEY brings no question until the next touch | NEW | the same |
| T6 | both Astras | a let-go never reported (another window): the calendar, or a person's puck, still follows the free mouse, and the press on Keep editing drops it | live too | MENDED with it, for every drag |
| T7 | both Astras | Tracker, All events: a half-typed row scrolled away, something held, Escape: no question, but the list scrolls to the row | NEW with the refusal | MENDED |
| T8 | Astra 2 | the ☰ menu closed after a refused Logout, switch or squadron: the keys are left nowhere | NEW | MENDED |
| T9 | Opus | no test holds `DaysWindow` `his`, nor `LETS_GO` `pointercancel`; a stale comment in `place`; the same-button let-go on a tick and "Save" no longer asked | | tests added, the comment put right |
| T10 | Astra 1 | an Undo that waited, a second press down by then | its control failed as well ("Ordinary Undo"), so the test shows nothing | suspected only |

**What keeps defeating us:** what is held is worked out from the record of clicks, which was made for another question (whose click is this?) and forgets, guesses and ends presses by rules of its own. The cure to weigh: a list of its own of what is down, filled and emptied by nothing but what the browser says of the buttons and the fingers.
**Verdicts:** Opus yes once T1 is mended and T2 settled; both Astras hold.
**His answer, 1 Jan 27, late evening: "A" (D4981).** Designed by a fresh Astra alone (`docs/superpowers/plans/2027-01-01-held-list-design.md`), judged twice by a fresh Opus that had first written 20 ways any cure could fail, built 2 Jan 27 to `2027-01-02-held-list-build-plan.md` (V-952150c5). Red first: 32 tests (runs 53162240771, 53162240468, 53162241164); then all green.
No test expects anything new: made-up moves that never said a button was down now say so (`src/testing/held-moves.ts`). Left, to be told him: a window, an edge or the Tracker's chart may follow a free mouse after a switch until the next click; a finger taken for a scroll no longer counts as held; a second finger's lift may end another's drag (live too).

### The reads of D4981's build (2 Jan 27, on bb3041248a; its quick check passed, run 53165075618: that runs only the tests that read the project's files, never the whole set)
Three fresh, blind readers. Each claim was run on GitHub first: Opus 53166870321, Astra 1 53167848327, Astra 2 53168010936. **The question never came up over something carried, but in U5; none says the design is wrong.** The Opus: may go live once its tests are in; the Astras: once their finds are mended.

| | Who | What | How often, by the reader | Now |
|---|---|---|---|---|
| U1 | Opus | a browser that never says which button is down: every mouse drag would die at its first move. Not known of any, the camp's included | never, or always | MENDED where the press says none either; to be tried there by him |
| U2 | Opus | five breaks no test caught; a test that passed if Escape went dead; the ☰ menu shut late leaving the keys nowhere (live too) | | tests in; MENDED |
| U3 | Astra 1, 2 | a face pressed at the picker's edge, let go just outside, a switch: a free mouse picks people (live too) | now and then | MENDED |
| U4 | Astra 2 | a sweep over faces by finger, then a tap within 0.4 s: the tap is lost (live too) | now and then | MENDED |
| U5 | Astra 1 | a mouse held, a switch and back, a pen passing first: Escape asks though the mouse is down | only on purpose | MENDED |
| U6 | Astra 1 | two fingers on one thing that leaves the page, one lifted: Escape stays dead till the next press | only on purpose | MENDED |
| U7 | Astra 1 | a person held on the Board by a finger as its day is changed by the keys: he stays on the screen after the lift and a switch | only on purpose | MENDED |
| U8 | Astra 1 | months swept, Escape, back to the far corner of the first month, the right button held and the left let go: that month opens or closes | only on purpose | MENDED |
| U9 | Astra 1 | months swept and the window closed by the keys: letting go opens them (live too) | only on purpose | MENDED |
| U10 | Astra 2 | the Tracker's Font stepped by the keys with an event in the hand: the half-done move is saved (live too); five more chart edits alike | only on purpose | MENDED, all six |
| U11 | Astra 2 | Leave War: fingers lifted over another app, the first hold after coming back refused (live too) | now and then | MENDED |
| U12 | Astra 2 | a pen cancelled just after a month turned: the month goes on turning (live too; its order of events not known of a real pen) | | MENDED |

Their tests are `ui/held-*.test.*`, `tracker/held-chart.test.tsx` and `leavewar/ui/held-grid.test.ts`; green, with every neighbour: `D:/raptor-work/723/f81*.txt`, `g81*.txt`, `h81*.txt`.

**The short read of those mends** (2 Jan 27, f02a23bc96; three fresh, blind; their tests on GitHub: Opus by reading, then its own run green after the mend, 53170723695; Astra 2 53171534412; Astra 1 53171709305). No find says the design is wrong; each but V2 is done only on purpose.

| | Who | What | Now |
|---|---|---|---|
| V1 | all three | Tracker: Delete, Save, Select all, a tool or Done pressed by the keys with something of the chart in the hand: a half-done drag saved or left unstored (live too) | MENDED by one guard in `core.js` (`meanwhile`: a key, a click or a typed value while something is held puts it back first), in place of U10's six |
| V2 | Astra 1 | a note or a run of months carried off its place, and a browser that cancels the press just before the window loses the keys: it stayed in the hand, and the next click saved it (live too; whether a browser does so on a PC is not known) | MENDED for every drag: a press taken away is put back where nobody heard of it (`holds.ts cancelled`) |
| V3 | both Astras | U8's mend: after nine seconds held the month changed (live too); with the right button held, a fresh click was lost (new) | MENDED |
| V4 | both Astras | a sweep over faces, then Enter on another face within 0.4 s: Enter lost (live too) | MENDED |
| V5 | Astra 2 | a second finger steers the first one's sweep of months (live too) | MENDED |
| V6 | Opus | a made-up right press in a test said the left button too; an Apple Pencil's drag over a month's turn given up by U12's mend | MENDED; U12 is held by the list instead |
| V7 | Astra 1 | a finger resting on a Leave War sheet, the sheet closed by Escape, then lifted: the next hold on the grid is refused once (live too) | LEFT: hold again |
| V8 | Astra 2 | a finger kept on the glass through a switch of app, then a pinch may pick days (whether a phone keeps it is not known) | LEFT |

### The walk of D4981's build (2 Jan 27, Claude's cloud, two fresh Opus 5.6, thinking high, side by side, on 8833a98d57)

**Walker i (every carry and a switch away; signs off; 17:40 to 18:33 UTC, 703 pictures, the count right; `D:/raptor-work/723/walks/2027-01-02-held-i/`): 8 of 8 passed, no find.** What was carried on the schedule, the Board, Quals, Inputs, the Leave War and the Tracker went back at the switch with nothing saved, landed when done whole, and one Undo took it back; no question while a button or a finger was down; the first Escape or tap after the let-go asked. The host opened the deciding pictures of K2, K4, K5 and K7: as written.
**Walker j (breaks; 17:40 to 18:37 UTC, 439 pictures, the count right; `-held-j/`): 8 of 8 walked, 7 passed.** No press, key or drag got past the question, nobody was left stuck. What it marks or leaves, each weighed by the host, nothing mended:

| | What | Settled |
|---|---|---|
| W1, its FAIL (J2) | the right button pressed on the question's OWN words brings up the browser's menu over "Keep editing"; Escape shuts it, the question stands | no fault: the browser's own menu, as on any words of the app; no ruling speaks of it, the line was the walk order's own |
| W2 | a button held on bare page and Tab pressed on past the page's last control: the keys go to the browser, which counts as another window, so the question comes with the button down; nothing is lost | accepted, nobody does it in real use; to be told him |
| W3 | a third quick press on "Discard" presses what has come under it (a person's row, "People"); never "Suspend", "Archive" or "Delete" in some sixty tries | filed at (47); by reading live too |
| W4 | the browser's own Back with the question up leaves the app and what was typed is gone | filed at (47); nothing of this change |

So no second walk is due: no mend followed this one.

### The last read, and the first full check since D4980 (2 Jan 27: three fresh, blind, on db5dbea745 against f02a23bc96; their tests on GitHub: Opus 53183051327, Astra 1 53184018154, Astra 2 53184018972; the full check 53182425655)

**The full check failed: 46 tests in eight files and a browser test.** It was the first whole run since D4980 was built; every run between had been a quick one or a chosen list. The walks had passed.

| | Who | What | Now |
|---|---|---|---|
| X1 | the full check, 38 tests (`doubletap`, `-more`, `-windows`) | NEW: where the page hears no let-go of a press (a browser that reports none; a made-up tap), the click that follows was refused although nothing had been picked up: a day of the Leave War did not open. An ordinary browser always reports it, so no walk could meet it; the secured browser at work is not known | MENDED, `holds.ts clickHeard`: with nothing lifted it is a plain click. No test was changed for it |
| X2 | the full check, 6 tests | the door register's three lines named code as it stood (`Drawer.tsx`, `trackerdiscard.ts`); a note's test and an Escape test pressed without ever letting go, or clicked without saying it was a mouse | the tests brought up to date; what they expect is as it was |
| X3 | the full check, a browser test of this job's (two answers) | it tapped a window in its first half second, when a finger's tap is ignored on purpose (D4790) | the test waits |
| X4 | Opus | NEW, by V1's guard: a tap's click heard late on a busy phone took the next drag of the chart out of the hand | MENDED (`core.js tapBefore`): the click of a tap on the chart that was over before is no new act |
| X5 | Astra 1 | NEW, by V6's mend: a pen without touch events (Windows) cancelled after the month turned stayed held, and no question came | MENDED: `holds.ts touches`; an Apple Pencil goes on as it did |
| X6 | Astra 2 | NEW, by V1's guard: Num Lock or AltGr put a ball back | MENDED: the keys the app calls idle elsewhere |
| X7 | Opus | V5's mend had no test | `ui/held-months-other-finger.test.tsx`, seen failing without the mend (53183848457) |
| X8 | Astra 2 | older, no press of this job: one Undo does not put back a drawn line's end or bend after a drag (Tracker) | filed, [TRK-LINE-DRAG-UNDO] |
| X9 | Astras 1, 2 | older or only on purpose: a mouse and a finger dragging two balls at once; a Find result pressed by the mouse during a finger's drag; Shift, then a pinch, in the middle of a drag (mended since, Y3); two fingers resting on two faces pick both; Space let go within a moment of a sweep is lost; a click beside a held middle button after a switch is refused once | LEFT, filed at (47) |

### The read of those mends (2 Jan 27: the same three seats, fresh, blind, on 26c2881c55 against db5dbea745; Opus 53186970436, Astra 1 53187971584, Astra 2 53187970398), and the second full check (53185749870: every unit and browser test passed; its build part failed on "F H1 concurrent driver ticks", a speed test of the PC's bookings, filed before)

| | Who | What | Now |
|---|---|---|---|
| Y1 | Opus | NEW, by X4: a double tap heard late with another thing of the chart in the hand did its work beside it (a bend added under a held corner) | MENDED: a double tap puts it back first, and so does a late tap on a drawn line |
| Y2 | Opus, Astra 1 | NEW, by X1, only where no let-go is told: a face picked by a small drag was unpicked by its own click | MENDED, `PeoplePick.tsx over` |
| Y3 | Astra 2 | NEW for Num Lock by X6, older for Shift: a ball in the hand, the key, then a pinch: the half-made move was saved | MENDED for every idle key; X9's Shift with it |
| Y4 | Astra 2 | X4's mend missed a drag begun while a thumb rests beside the chart | MENDED |
| Y5 | Astra 1 | older, only where the page is never told of a let-go: a date of the Inputs or SANS calendar does not open; the next hold on the Leave War's grid is refused once; months swept with a pen, nine seconds away, then the click alone | LEFT, filed at (47). It says of the secured browser at work: if it told no let-go, no date of the calendar would open there today |

Seen failing by the readers' own tests before, green after (53187280618, 53187781952, 53188422491).

### The last ten lines, read by one fresh Astra (2 Jan 27, on 79b75f9493; its tests, 53190474900), and the third full check: PASSED WHOLE on that commit (53188841120)

| | What | Now |
|---|---|---|
| Z1 | NEW, by Y3: Connect, an event tapped, a finger on the chart's margin, Escape, a second finger and a zoom: the connection Escape had dropped came back, and the next tap could add a link | MENDED: for Escape the line is again what the live app has (`core.js`, the pinch's key listener); `tracker/held-chart-escape-pinch.test.tsx`. Read by nobody since: it puts the live behaviour of that one key back |
| Z2 | NEW, by Y1, only on purpose: empty chart double-tapped and a ball dragged at once; the late double tap puts the ball back | LEFT: drag again; nothing is saved. To be told him |
| Z3 | older: a ball dragged, a second finger that touches beside the chart first, then a pinch: the half-made move is saved | LEFT, filed at (47) |
| Z4 | older, only where no let-go is told: a long sweep over faces goes on picking at the list's edge | LEFT, filed at (47) |

No further mends, as he was told: what is left is rare, and each round of mends brought one or two of its own.

### The re-walk of the mends X1 to Y4 (walker k, a fresh Opus 5.6, Claude's cloud, thinking high, 19:54 to 20:36 UTC, on 79b75f9493; signs off)

**4 of 4 passed, no find** (376 pictures, the count right; `D:/raptor-work/723/walks/2027-01-02-held-k/`). A day, a month, a face and an event each answered at the first press, 0.1 to 0.3 s after the one before; the chart's next drag landed eight of eight with the page slowed six times and the first tap's click heard late, as X4 had it. The host opened the deciding pictures of M1, M2 and M3: as written. Z1's one line came after it (Escape between two fingers of a pinch, as in the live app): tests alone. Two leads, both older, filed at (47): on a computer a note pushed hard against the screen's side does not turn the month (the live app, built beside it, the same); a help line over the Tracker's row of buttons on a phone.

**Walk:** i, j, k · 20 scenarios · phone, its side, computer, Chrome · 1,518 pictures · signed off by i and k. Kept: `kept/2027-01-02-held-list/`.
**The final full check passed whole on dfec47d13b** (53191250792). Two browser tests passed at their second try, each with no file of theirs changed here: `e2e/eventfoot-leavewar.spec.ts` ("on its side", read before the scroll had settled) and, the run before, `e2e/kbscroll.spec.ts` KS1 (the page behind 1 pixel off); filed.

**`main` brought in after it** (pull request 1122, the Leave War's event window, 2 Jan 27): no app file changed by both jobs, so no new walk; the whole set of tests runs on the joined app.

**Accepted by him, 2 Jan 27 ("Yes", D4982), after a fresh Astra's opinion:** the eight small gaps told him in the morning report, none holding the merge: W2, V7, V8, Z2, the menu closed by the keys with something held, a window, an edge or the chart following a free mouse after a switch, a finger's lift dropping what another holds, and a swipe that closes "Close it and lose them?" scrolling too. Three of them, and one Astra added, are to be fixed later: [SECOND-FINGER-DROPS]; the other five stay.

## Not checked

- **Safari's engine and a real iPhone** for D4981's build: both walkers had Chrome with touch alone. So how an iPhone takes a finger away, its keyboard, and a phone that really leaves the app. To ask at his look: one person and one row dragged in the secured browser at work too.
- **A second finger's TAP** beside the question, as proof: this Chrome makes no click of it with no question up either (its drags do count).
- **A bell line about 149** pressed after a switch of squadron (J6 (d)), and **the name badge by the keys** with All events open: neither could be reached.
- **A bar on the SANS calendar, and a grade list with a grip:** none found to carry.
