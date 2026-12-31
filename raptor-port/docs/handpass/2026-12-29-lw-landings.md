# The Leave War's grid stays where it lands, and a late second tap decides nothing — the evidence sheet (chat 648, 29 Dec 26)

Backlog items [LW-GRID-LANDINGS] and [LW-DOUBLETAP-LEFTOVERS] 8. Branch `claude/lw-landings-648`, on top of `claude/lw-approvals-phone-639` (pull request 1100). The plan: `raptor-port/docs/superpowers/plans/2026-12-29-lw-landings-plan.md`. **NOT FINISHED: step 5 (part B) has not been walked, and the last mends have not been walked (section 11).**

## 1. The eight answers and the size of the check

| # | Does it touch… | Answer | Why |
|---|---|---|---|
| 1 | money, earned leave, counts | YES, part B | which press approves a bid or clears a day, OIL days among them; no figure is worked out anew |
| 2 | the published record | NO | nothing of the schedule or its publishing |
| 3 | saved data | YES, part B | nothing new is stored, but a press refused or let through decides what is saved |
| 4 | a shared drawer | YES | one grid for the phone and the desktop, and every road that jumps it |
| 5 | a new gesture or mode | NO | no new control |
| 6 | a new surface | NO | |
| 7 | roles | NO | no sign-in, permission or what one person sees of another |
| 8 | the warning list | NO | |

**FULL.** Part A (the grid; an Undo's day) is medium risk: walked first by two fresh Opus, then read. Part B (the late second tap) is high risk: its plan read by an Astra and a fresh Opus before it was built, its code by two Astras and an Opus.

## 2. The causes

- **The grid:** it kept its place as "where the scroll came out", never as the day he asked for, so any later redraw worked the day out again from the screen, too late. An Opus planned the redesign; a fresh Fable found the cause blind, kept the design and put six things in it right (D4340).
- **An Undo** asked for the first day written, not the leave's earliest.
- **The late second tap:** each guard asked when the page HEARD the press, never when he made it.

**The worst of it, on the live app today:** on a desktop, a drag over two days within a second or so of opening the war picks wrong days: over 14 and 15 December 4, 5 or 7 days, 6 of 6 (the host, `D:/raptor-work/648/walk/host-dragopen.mjs`); this build the right two, 6 of 6. The window names the days it holds, so he can see it before he presses.

## 3. What was built, and the failing tests first

- **One note of the landing, one place that lands** (`Matrix.tsx`, `reanchor.ts`): the day asked for stands through every redraw until his own move. Red first: `landing.test.tsx` 31 of 37, `undo-wire.test.ts` 1, browser 5 of the 9 that apply.
- **A press is as old as its DOWN** (`presses.ts` `ageOf`, `apprmotion.ts`, `secondtap.ts`): "Approve all", a line that moved, the note's Undo, Delete, and the way out after a refused save each keep their own time from the moment they are DRAWN. Red first: `latetap.test.tsx` 32 of 43, `latetap-comes.test.tsx` 9 of 14, browser 10 of 10.
- **What comes under the finger** after a request's dates, the last day of "Pick dates…" or "Decide it in Approvals ›" is not pressed by the same double tap (`gridguard.ts` `useCameUnderFinger`).
- **A sideways wheel at the year's end** that moves nothing ends nothing (the walk's find; red first).
- **Opening is no slower:** measured in pairs, old against new, the processor slowed 4 times (`D:/raptor-work/648/reports/landings2.md`).

## 4. The roll-call

**The grid's roads:** the sixteen of `2026-12-28-lw-grid-blank.md` §4 (J1 to J16): every one ends in `land()`, the one place that writes a landing. Must NOT hold a day: his own scroll, by finger, wheel, scroll bar or pinch.

**The late second tap:**

| The thing pressed twice | Guarded by | Has it | Walked |
|---|---|---|---|
| "Approve all" | 0.6 s from its drawing | YES | NO, step 5 |
| a decided line; the line that moves up under the finger | 0.6 s from the move | YES | NO |
| the note's Undo; a new note in its place | its own time | YES | NO |
| the list after Undo or Back | 0.6 s | YES | NO |
| "Pick dates…", its last day; closed from outside | the place under the finger | YES, the second since the reads | NO |
| a request's dates; a date under "Also since you last looked" | the place under the finger | YES | NO |
| "Decide it in Approvals ›" | the place under the finger | YES | NO |
| "+n pending in …" | the place under the finger | YES, since the reads | NO |
| the drag window's Delete; its ✕ after a refused save | half a second from its drawing | YES | NO |
| the one-day window's Delete that names an OIL award | must not: asks nothing twice today (D4272, D4416, [ASK-TWICE-AMBER]) | — | — |
| Move | the grid's guard, pull request 1100 | YES | YES, W6b there |

## 5. The walk's five sizing lines

1. **Type:** C and a shared path on every road that moves the grid; medium risk for part A.
2. **What only a walk could find:** a road that lands elsewhere; a slide of a few pixels; a moment on another day; what his own scroll does after.
3. **What the ledger says:** the two walks of 28 Dec found eleven older faults of this kind that no test had.
4. **Chosen:** two fresh Opus side by side, 25 scenarios and a plain-user round each, phone and desktop, Chromium and Safari's engine, each fault tried on `main` too. Both orders held once by their check, mended and cleared. They ran on his PC; at 60 and 70 minutes they belonged in Claude's cloud (D4424): the host's miss.
5. **After:** its row in `raptor-port/docs/walk-ledger.md`.

## 6. The orders walked

On the frozen build `8dbefdbcc3` (`index-BnxJjCQ3.js`), 29 Dec 26, 08:16 to 09:32. Reports whole: `D:/raptor-work/648/reports/walk-grid-a.md`, `walk-grid-b.md`; orders `2026-12-29-lw-landings-walk-a.md`, `-b.md`.

- **A** (12 scenarios, 265 pictures): 11 of 12 pass whole. DEC on a desktop stands through every fold, Manning, Rearrange, window size, page and quick press; the last press wins; the first frame back is right. **A8 fails in part:** after his own sideways scroll a fold moves his first day 17 to 21 px, 18 of 18, older. Found besides: the wheel at the year's end (mended).
- **B** (13 scenarios, 313 pictures): all pass. Undo and Redo land on the change or leave the screen still; only the step changed, read back after a reload; every window named the man and the day under the finger. Two small older ones (section 14).

## 7. The cases carried by a test

| Case | Test |
|---|---|
| a leave that starts before the month in view, a period of one year held by another, a finger held while the grid redraws, sixty more | `landing.test.tsx` |
| the second press heard late, by finger, mouse, pen and key; the exact half second and 0.6 s | `latetap.test.tsx`, `latetap-comes.test.tsx` |
| the drag just after opening | `e2e/grid-jump-leavewar.spec.ts` |

## 8. The pictures

Kept: `kept/2026-12-29-lw-landings/` (the drag on opening, the live app and this build; an everyday picture). 578 on D, `D:/raptor-work/648/walks/2026-12-29-lw-landings/a/` (265) and `b/` (313).

## 9. The break tests

33 breaks of part A, each red in the end (six needed a sharper test), in `D:/raptor-work/648/reports/landings-build.md`; part B's, one or more a point, in `tap5-build.md`; the last mends' in `job2-mend.md`.

## 10. Errors seen

None on this build in either walk.

## 11. What was not walked, and why

- **Part B whole (step 5), and what was mended after the two walks:** the night ran out of hours. It is built, tested and read; nobody has pressed it on screen but the builder's ten browser scenarios. **Due before it goes live:** a walk by a fresh Opus and a second, its scenarios from Astra and a fresh Opus, in the cloud.
- **His own iPhone:** the 0.4 s wait after a finger lifts and the 6 px of a still finger are choices made without one.

## 12. The reads

Reports in `D:/raptor-work/648/read/` and `reports/`; every reader blind.

- **Part B's plan** (`plan5-astra.md`, `plan5-opus.md`): build with changes, all taken in.
- **The whole build** (`astra4-report.md`, `astra5-report.md`, `opus4-report.md`): eight finds with presses, new or in this job's reach, mended in `df17414261`, each failing first; the older ones filed.
- **That mend** (`astra9-report.md`, `astra10-report.md`, `opus8-report.md`): sound in design, not finished. **OPEN, each to be seen failing first, then mended, before the walk of part B:**
  1. "Pick dates…" closed by a press outside it (D4036): an Enter pressed between that press's lift and its late click takes its place, and the click then approves a line (Astra 1); a press that makes no click leaves the next tap at its place unguarded (Astra 1); the wait for its click ends by a clock, 0.5 s, and at any finger's cancel (the Opus: three lines written out); a control that never moved, "Approve all" within 24 px of the press, loses its first tap (Astra 1, new).
  2. The note's words, not only its Undo, held as it goes: the click may refuse the line under it (Astra 1, older); the same note over the grid, `OilLeftNote.tsx`, has no such guard (the Opus, older).
  3. Another squadron's war opens on the right day without the ring that opening the tab gives (D1177; the Opus, older).
  4. The test "…nor with the second finger down before the first click is heard" moves only the pretended clock: it needs a real wait past half a second (the Opus).
  5. A slide from a row that leaves under the finger is not heard as his (the Opus, no presses known).
  6. Astra 2, on the landings and Undo: a shared leave cut by one man's medical entry still lands on the first unchanged day (older); leave whose kind or half is changed on the same day through Inputs is not landed on at all (older); a squadron change just after an Undo that ended the landing may miss its opening day (older); every ordinary touch leaves one spent listener behind (new, harmless to a person). His cure for the first two is one: compare each person's days over the whole step.
  **30 Dec 26 (chat 666):** 3, 5 and the whole of 6 are mended, each seen failing first (`landing.test.tsx`, `undo-wire.test.ts`, `whoplaced.test.ts`). 4: the test now waits 0.7 s for real, and it FAILS on this build: the late click approves a leave. So it belongs with 1 and 2, still open.
- Whose click it is, `owner()`: job 1's sheet, section 12.

## 13. The gate counts

On his PC, one file at a time, 29 Dec 26 (`reports/job2-mend.md`): `undo-wire` 55, `undoland` 27, `reanchor` 9, `m4list` 112, `latetap` 45, `latetap-comes` 21, `landing` 46 (one of its tests made stricter after that run); types and lint clean. GitHub's full set by hand: green on `b14272762a` (run 52430852280, before the last mends); on `063d13f6ea`, those mends and `main` in it (run 52439621936), every group green but one test: the roll-call of war switches (`msq-guard-discard-warswitch.test.tsx`) reads the "+n pending in …" button's line word for word, and the mend had added a call to it. Its pattern now asks for the new line, as exactly; 134 passed, and red with the ask passed by. The set was started again on the last commit: `gh run list --branch claude/lw-landings-648 --limit 1`

## 14. What was found, and what became of each

| Find | What became of it |
|---|---|
| The faults of [LW-GRID-LANDINGS] 1 to 3 and 5 to 7, [LW-DOUBLETAP-LEFTOVERS] 8 | mended |
| MY LEAVE's line of the other period does nothing (point 4) | filed: a picture for him first |
| After his own scroll a fold or Manning moves his first day 17 to 21 px | older, no ruling: his to decide |
| 1 January wears today's ring in a year that does not hold today | older, no ruling: his to decide |
| A landing nobody pressed a month for can light the month beside it, on a desktop | older, small, filed |
| A page scrolled up or down by the finger ends the hold on the day, a phone in Chromium | known limit, told to him |
| What the last three reads found that is older | filed, both items |

**Tests that ask something else (D4503), to be put to him before it goes live:** two in `e2e/grid-jump-leavewar.spec.ts`. The return from Approvals waited until the hidden grid had drawn away from the landing month; it now expects that month to stay drawn. The phone's wake expected January to June drawn; it now expects May to September, the months round the day he comes back to. No decision of his set what they expected.

Walk: part A, two fresh Opus on his PC, 25 scenarios and two plain-user rounds, 578 pictures. Part B: NOT WALKED.

## 15. The second part: a quick second tap decides nothing (chat 666, 30 and 31 Dec 26)
FULL, high risk (approving leave, saved data). The plan: `docs/superpowers/plans/2026-12-30-lw-his-five-answers-plan.md`, Steps 1 to 8; his rulings D4790 to D4799 and D4890. All on the branch of pull request 1111.

**How it went:** the first build (D4790 to D4793, "Pick dates…") read and walked; its faults on Approvals patched, which failed, so a fresh Fable and then a fresh Opus redesigned the calendar and the lines' guard (D4597); one last fix on his "A" (D4799); its walk and reads left five faults, mended on his "A" to question 13, "one round, then stop" (Step 8).

| Walk (each a fresh Opus in Claude's cloud, thinking high, both builds) | On | Done | Pictures | What it found |
|---|---|---|---|---|
| A | `1434fd8664` | 15 of 15, small parts named | 1,307 | My leave's ✕ twice over a line decides it; the other period's link, then a quick tap: both older, now D4795, D4796 |
| B | `1434fd8664` | 14 of 16 | 419 | the Calendar's own forms closed twice change a date (now D4797) |
| C | `6a1f142414` | 10 of 14, four but for named parts | 389 | about 740 judged runs: no quick tap decided a leave |
| D | `6a1f142414` | 10 of 10 | 645 | Remove tapped twice changes a date (now D4890) |
| E (Step 8) | `09fa2fe1d3` | 8 of 9; not done: "Approve all" with a request that cannot be approved | 378 | no quick press decided a leave or changed a date; one fault, on a PC, on the live app too: Remove double-clicked, the second press let go later than about 0.7 s after the first (held 0.22 s after a slow double click, 0.4 s after a quick one), presses what lies beneath: dates 10 of 10, none of 38 sooner; no leave, 0 of 18 |

**The reads, all blind:** six rounds, two Astras and a fresh Opus on the big ones. The last (Step 8's diff alone): no road for a member, nothing in three of the five mends; five rarer ways past the other two, each pressed by the host, each on the live app too, none mended (his word): [LW-DOUBLETAP-LEFTOVERS] 17.
**The host's own presses of Step 8** (before, `build-316f`; after, `build-38e1` and `build-b57f`): Remove twice by finger 0.15, 0.2 and 0.45 s apart over a date, with two rules, with Save come under the finger; a refused Enter elsewhere; Shift during the second tap; the mouse and Space held through Escape; the outline: before, a date changed, a leave refused or all approved with one press more; after, nothing, one Undo brings the rule back, a later tap counts.
**The gates:** GitHub's full check, green on `6a1f142414`; on `b57faddaa1` red on one browser test new from `main` (`calendar-keys` 238: it approved the moment "Pick dates…" opened; it waits 0.7 s now, D4799). Green on `09fa2fe1d3` (run 52850831268), the app as walked by E.

**Tests that ask something else (D4503), to be named to him:** two that let "Approve all" keep its question through "Pick dates…" (`pickdates.test.tsx`, `leavewar.spec.ts`; D4416); `apprstood`'s "a key between two taps", any key before, only Enter, Space or Escape now (D4890, reading 5); several that wait longer before a press on a line (D4799).

**Pictures kept:** `kept/2026-12-31-lw-double-taps/`. **Not walked, and why:** "Approved 2 of 3 bids" (seven ways tried: a medical over a waiting day takes the request away; its unit test holds it); a real iPhone and an iPad's pencil (no device); dragging the page's scroll bar (the test browser draws none).

## 16. The third part: one by one, quickly (his D4891; chat 666, 31 Dec 26)

**What:** after one line's own Approve or Refuse the lines that move up wait about 0.35 s from tap to tap, no longer 0.6 s; every other wait on Approvals stays. Plan: Step 9. Tier FULL: it decides who gets leave.
**The size of the walk, before it starts (D607):**
1. *Type:* E and C (a control answers sooner; the note is replaced in one drawing); high risk, for a stray press approves a leave.
2. *Only a walk can find:* whether a thumb's run feels whole on a phone, a PC, by the keys, just above the note and at the foot; what a real browser's slide, scroll bar and iPhone-named clicks do to it. The tests hold the times to the millisecond (`apprstood` "one by one"), each saved leave (`approvals-stood-leavewar.spec.ts`) and what a refused press met.
3. *The ledger:* walks A to E of this job, about an hour each, 378 to 645 pictures; what they found was always a second press on something just come, twice after a first cure.
4. *Chosen:* one walk, F, by one fresh Opus in Claude's cloud: ten ordinary minutes and nine scenarios (F9, a real scroll bar gone with the line, added after the reads), phone and desktop, his iPhone's names, a slowed phone, both builds; about an hour. Order: `../superpowers/briefs/2026-12-31-lw-landings-walk-f.md`.
5. *After it:* below, and the ledger's row.

**The reads, all blind** (read first, then the walk: it changes when a press counts, and draws nothing new, D4692):
- *Read 7* (two Astras, an Opus) on the build: four gaps in the app, each shown in a failing test: Approve sliding where Refuse stood as a PC's scroll bar goes; a slide begun afresh; the keys on a line that did not rise; the wait counted again at each line. Mended.
- *Read 8* (the same seats, fresh) on those mends: two of them fell short. In a narrower PC window (about 701 to 1206 wide) the whole line is carried sideways and Approve still comes where Refuse stood (all three); a slide the browser begins late outlasts its 0.2 s (both Astras). By D4871 a fresh Fable, alone, redesigned: brought up is straight up, and a slide itself says when it is over. Its bug: [FAILED-FIX-TRIAL] 9.
- *Not a fault, the host's judgement:* a line "Approve all" could not approve answers at once (Astra 2): it did not move (D4799).
- *Read 9* (two Astras, an Opus) on the redesign: both Astras found one order it left open. A blocked Approve pressed again above throws every slide away, and a press made while a line moved, heard after, decided it; shown by failing tests. The Opus found an older one, not ours: a run of Refuse at the foot of a phone presses the note's Undo ([LW-DOUBLETAP-LEFTOVERS] 18; pressed by the host, the live app the same). Test gaps mended: every saved request compared, a refused press says whether its line moved, the lines' buttons laid in their lines.
- *The third design* (D4871): a fresh Astra, alone; a fresh Opus wrote 18 ways a cure could fail before it saw it, then accepted it with 20 tests of its own, and found a second road to the fault (Undo pressed twice), cured by the same design. Built `3c4c081b2a`.
- *Read 10* on that build (two Astras, an Opus, fresh and blind): no fault in it, nobody decided unmeant, no press lost. Mended, tests alone: the WebKit case pressed too early to need the slide (both Astras; now seen to fail with a pending slide not asked); the scroll-bar pair's second press moved to 0.52 s; a request standing beside its own approved leave is now said. Found older, harmless, the live app the same: the note stays when a click on the heading closes "Pick dates…" ([LW-DOUBLETAP-LEFTOVERS] 19).

**Walk F** (one fresh Opus in Claude's cloud, 31 Dec 26, 13:38 to 14:24, 46 min, 738 pictures; on `901b117ef0`, the live app beside it; branch `claude/cloud-walk-666-landings-f1`, its pictures opened by the host): 9 of 10 whole, no page errors.
- *Holds:* at full speed every press of a run counts once, on the next man, 0.4 to 0.5 s apart, by finger, mouse, Enter and Space, just above the note too; a double tap one leave (and 36 of 36 on a slowed phone); the foot of the list, a month, Undo, "Approve all", "Pick dates…", My leave's ✕ and a PC's scroll bar still wait. No leave decided that was not pressed. The note never blinked.
- *Fault 1, the live app the same, MENDED:* a stray tap beside the buttons as the lines slid up counted as one that had pressed something, and the next proper tap was lost, 9 of 9 on a phone and a PC. The cure as it stands: below, "A miss costs nothing".
- *Slow phones, told, not a fault:* three times slower, 2 or 3 of 6 count, as before the mend: the list is drawn 0.6 to 0.9 s after a tap, and the lost ones began before the slide was over.
- *Fault 2, his iPhone only:* with `names: 'iphone-real'` (no click of a second tap within 0.75 s at the same spot) six taps decide one. That rule was measured on a page where the second tap fell on a plain box, which an iPhone gives no click anyway, so it says nothing of a button. Asked of him, 31 Dec, 14:45: five taps on one Approve.
- *Not done:* F7's red reason (no request could be refused in red by pressing; `apprstood` holds it). *Seen, older, small:* the top bar's Undo says only "a decision on a bid"; in a PC window 1000 wide, scrolled right, the names are off the left edge.

**The host's own presses:** Refuse twice 3 px inside its left edge as a real 15 px scroll bar goes, at 1000 and at 1280 wide: the next line's Approve comes under the spot both times; at 0.45 s nobody is approved, at 0.8 s he is. The slide's own clock, measured in Chromium 151 and WebKit 26.5 on a page busy 0.3 s: Chromium begins it late and says when, WebKit counts it from the asking.

**A miss costs nothing (his D4892; walk F's fault 1, [FAILED-FIX-TRIAL] 12).** Four cures in one day tried to tell whether such a tap had done something. Each was read by fresh, blind readers, and each left a rarer proper tap lost, or a leave decided unmeant.
- *Reads 11, 12 and 13* (two Astras and an Opus each) on the three that were built: a tap that met no button (`f4391d77d1`), Fable's (`59ddcb3332`), Astra's second, alone (its first was refused by the fresh Opus that checked it; `302344f00c`). After the last the work stopped and he was asked (D4871). *Reports:* `D:/raptor-work/666/reports/read11-*` to `read13-*`.
- *His own idea* (31 Dec 26, about 17:50), then "Ok": a tap on Approvals itself that decided nothing is no first tap; the 0.35 s wait and the guard of a window's ✕ stay. One condition in `apprmotion.ts`, and about sixty lines of the day's cures gone. In real browsers, on the build: 0 of 9 proper taps lost on a phone and on a PC, at either button's place (the live app 9 of 9), 0 of 22 double taps decided two on a page six times slower. Its cost, told him first: the bell's list closed by a tap beside it, a quick second tap there may decide that leave, as on the live app; Undo brings it back.
- *Read 14* (two Astras, an Opus) on it: sound. The Opus found one older slip: a finger's tap on one line's bare part, handed by the browser to the next line's button, let a second tap 0.2 s later decide the first line too. A clause his rule had left needless; it is gone (`9880e58c23`), its test red first. The Astras' two finds, three or four quick taps at different spots, the last on a Refuse in sight, left and filed: [LW-DOUBLETAP-LEFTOVERS] 21.
- *Read 15* on that mend alone (two Astras, an Opus): no fault in the app. All three found the same in the tests and words, mended: the new browser tests could miss a press the page had rightly refused, and now say which lines stood at each press; the bell's list by Approve and by Refuse, all that was saved read before and after Undo; the early press let go between the buttons kept beside the new one; a sentence of the plan and of the code's head that still told the deleted clause. The three stray-tap tests run with less motion set too.
- *Broken on purpose:* the condition taken out, and each half of it, 24, 1 and 25 tests red.

**Walk G, the size, before it starts (D607).**
1. *Type:* E, a control answers sooner; high risk, for a stray press approves a leave. A second walk, of what the change touched alone (the order's §5).
2. *Only a walk can find:* whether a run with a miss in it feels whole, what a real browser makes of a tap between two buttons or on a line's bare part, and a window's ✕ tapped twice over a line. The tests hold the times (`apprstood`, 248) and what is saved (`approvals-stood-leavewar.spec.ts`, phone and PC).
3. *The ledger:* walk F found this very fault with a stray tap, in 46 minutes; walks A to E, about an hour each, each found a second press on something just come.
4. *Chosen:* one fresh Opus in Claude's cloud (over 15 minutes, D4424), ten ordinary minutes and six scenarios, phone and PC, his iPhone's names, a slowed phone, the live app beside it; about 25 minutes. The scenarios are drawn from walk F's and from what reads 11 to 15 found; no new designers, for it walks again what a mend touched. Order: `../superpowers/briefs/2026-12-31-lw-landings-walk-g.md`, cleared by a fresh helper before it starts.
5. *After it:* below, and the ledger's row.

**Walk G** (one fresh Opus in Claude's cloud, 31 Dec 26, 19:14 to 19:50, 286 pictures; on `ae05335220`, the live app `05b0ab1306` beside it; branch `claude/cloud-walk-666-landings-g1`, its deciding pictures opened by the host): 7 of 7 in Chromium, no page errors.
- *Holds:* a miss, then the proper tap 0.5 s after the first, 36 of 36 on a phone, with his iPhone's names and on a PC (the live app lost 6 of 6); a miss at rest 24 of 24; a double tap never more than one leave, 54 of 54, a slowed phone among them; a window's ✕ 6 of 6 at 0.2 s and at 0.8 s; a mixed run the same on the grid and on Inputs after a reload.
- *As he was told (D4892):* the bell's list closed by a tap beside it, the second tap decides the leave there, 8 of 8, the note names it, and Undo brings back that one alone.
- *Fault 1, the test browser's alone, no change made:* in WebKit, which the walker tried beyond the order, a second tap on the next line's waiting button cost the proper tap after it, 15 of 22 (the live app 8 of 10). Repeated by the host, 6 of 6, and its cause found: that browser gives every touch the same number, 0, and sends no click for a tap the page refused, so the next tap's click is taken for the refused one's. His iPhone gives each touch a number of its own and its click carries it (measured on it, 29 Dec 26, 6 of 6): numbered so, 0 of 13 lost. Filed: [LW-DOUBLETAP-LEFTOVERS] 22.
- *Not done:* another man's window over a line, the squadron list, "Pick dates…" (tests hold them); a real iPhone.

**The full check of `ae05335220` on GitHub:** all green but one title, phone and PC: four quick Approves 0.5 s apart, 2 or 3 counted. Not the app: that title had never run on GitHub (a quick check leaves the browser tests out), whose machines draw the list later, and a press made while a line still slides is rightly ignored. Not `main`'s bell work either: one Approve takes the same with it and without (0.6 s from lift to list on a page four times slower, Refuse 0.5 s). By D87 the quick runs now wait for the lines to come to rest, the next press 0.5 s after the last or then; a press lost still fails them. At three times slower the old titles 0 of 8, the new 16 of 16, and at six times 8 of 8; every quick run of that file, the stray taps and the scroll bar with them, 22 of 22 at three times slower; with the app's wait put back to 0.6 s all 8 red at full speed.
