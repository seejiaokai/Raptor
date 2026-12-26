# Evidence sheet: words typed in a box stay in the week they were typed on (26 Dec 26, pull request 1071)

[INTIME-WEEK-STEP-CARET]. Chat 598, the night of 26 Dec 26. On a phone, a swipe past Sunday or Monday with the caret still in a box wrote that box over the same place of the other week: `VL IN TIME 05:30` typed on Monday 20 July stood on Monday 13 July. It did so in every kind of box, even one only entered. A finger's tap on next week's pale days did the same. The box is now left first, in the one place every change of week goes through (`loadWeek`, `src/state/store.ts`), and the week come to is drawn again wherever a box was typed in (`src/ui/dayswap.ts`).

**Tier: FULL, risk high: it decides which week a typed word is saved in.** 1 money: yes, by the times it carries. 2 published record: yes, a published day of the other week turned "1 pending". 3 saved data: yes. 4 shared drawer: no. 5 new gesture: no, what an old one does. 6 new surface: no. 7 roles: no. 8 warnings: no.

## The sizing step (D607)
1. **Type:** G, what is saved; C, what a swipe does.
2. **What only a walk could find:** the words in both weeks after real swipes and a reload; the caret, the slide and its frames; published days, plans and Undo.
3. **What the ledger says:** walks of saved data have found faults in the orders around publish, Undo and a reload.
4. **The walk chosen:** two fresh Opuses in Claude's cloud, on two joined blind lists: one the gestures and boxes, one what is saved, published and undone. Every kind of box by the dozen is carried by a test.

## The roll-call: a week changing while a box is held
| Way | Answer |
|---|---|
| A finger's swipe past Sunday or Monday, cancelled too; Safari's pull | cured |
| A finger's tap on next week's pale day, a wide screen | cured |
| Week arrows, week buttons, the board's arrows and day chips, a press in the calendar | already left the box first (23 Dec 26) |
| The calendar by the keyboard | cannot: opening it takes the caret |
| A slide along the board's day chips | the day only, never the week; the words stay on their day. Older fault beside it, below |
| Undo or Redo landing in another week | already left first |
| Midnight of a man's own move | must not: his words go into neither squadron, as before |
| View-only Sched | cannot: no boxes |

## Two builds
**The first saved the words rightly but could still show them on the other week** (walker B). The page writes a block only when its words differ from those last written; where both weeks read alike it was passed over with the typed words in it. One failed fix, so a fresh Fable measured the cause and redesigned it (D4340): a box typed in is no longer what was written there, so its block is written again. It covers the Scheduler Board's week arrow too, which the walk had missed: `docs/superpowers/briefs/2026-12-26-intime-week-redesign.md`.

## The walks
**Walker A, the gestures and the boxes:** 18 of 18 steps, 465 pictures, 27 minutes, phone and desktop, beside a build of the code before (it wrote 05:30 over 13 July, read from its saved lines, so the walk catches the old fault). Every crossing saved the words where they were typed, in both weeks, after a reload; 18 kinds of box; the slide's frames the same with and without a box. Three steps failed, each the same before the change: the day chips' slide (filed); a pale day pressed then slid off saves the line (harmless); the bell's press leaves the box and saves (D4408).

**Walker B, what is saved, published and undone:** 18 of 19 steps, 699 pictures, 42 minutes, on the first build. Every typed word was saved in the week it was typed in. One ordinary fault of the build, picture opened by the host: Sunday 19 July's SDO start typed 0900, the week swiped on: Sunday 26 July READ 09:00 over a saved 08:00, wherever both weeks read alike; on a desktop by the week button too, and there on `main` as well. Redesigned, below. Two rare ones, older, filed: the day chips' slide; a list or menu left open across a swipe.

**Walker C, the redesign, a fresh Opus:** 14 of 14 steps pass, 280 pictures, 47 minutes, on the redesign, beside `main` built there (which still shows the other week's words, so the walk can see the fault). The SDO start, an end time, a remark, the first note, a ground title, a sim time, a take-off, a store, an area and its time, In-time lines typed over, added and emptied, suggested times; by five ways of changing the week, at 402, 1229 and 1536; refused times, Escape, Undo and Redo, two plans, published Sundays, ten quick swipes, ten orders of its own with every box read after every press. **No fault of the change.** Three older leads, the same on `main`, filed.

| Picture, in `kept/2026-12-26-intime-week/` | What it shows |
|---|---|
| `1-saved-on-the-week-typed-on-phone.png` | 05:30 on Monday 20 July, where it was typed; also the everyday picture |
| `2-first-build-sunday-26-reads-0900-phone.png` | the first build: Sunday 26 July's SDO reads 09:00, 08:00 is saved |
| `3-older-thursday-over-mondays-lines-desktop.png` | older: Thursday's heading over Monday's lines |
| `4-older-blank-after-a-swipe-phone.png` | older: a swipe from a day's foot lands on nothing |

The others: `D:/raptor-work/598/walks/intime-a/` and `intime-b/`, two weeks past merge live.

## The tests
| Test | Proves |
|---|---|
| `src/ui/weekleave.test.tsx` | 21 cases; 16 fail with the rule off |
| `src/ui/weekleave-reload.test.tsx` | the words stored, then loaded afresh, stand in the week typed on; fails with the rule off |
| `src/ui/weekredraw.test.tsx` | 24 cases, every way the week changes, week and board; 13 fail on the first build |
| `src/ui/dayswap-typed.test.ts` | 8 cases: a block typed in is written again, the caret's own never |
| `e2e/weekswipe.spec.ts` | real touches in Chromium: the words saved in the week left, and not shown on the week come to |
| GitHub's full run on the pull request | the whole set, on its last commit |

**One expectation changed (D4503):** `src/ui/board-heldpanel.test.tsx`: after the board's week step the caret used to stay in the In-time line; now the line is left first and the new week drawn whole. A full press saves the box, then the button acts (D4408). The old expectation is kept, with the new rule off.

## The reads
**The first build:** one fresh, blind Opus, the security read included: no fault in the change. **The redesign:** another, the security read included: the cure holds, 45 random runs of about 80 steps found no box showing anything but what is saved. **One low side effect, new, told to him:** type in one box, go straight to a time box in another part, type a time that is refused, then press the man beside it by mouse: that press is lost, a second works. A box that really changed loses it on `main` too ([SCHED-PRESS-ODDITIES] 3, first in line), so it is filed there with its test and the job is not held for it.

**A reading to tell him:** D4408 speaks of a full press. That a swipe saves what was typed too is the agent's reading.

**Astra's two seats, by two fresh, blind Fables,** her allowance being used up (his D3464, nothing owed), on 1449e0ba42:
- **Seat 1, is what is saved right:** yes. Its own model against the app: 78 random orders, 725 typings, 487 left by a change of week, 87 Undo or Redo, 37 reloads, published days, second plans: no word in another week, one history line a change, on the right day. With the rule switched off the same model fails 6 of 6. 460 tests of the area pass.
- **Seat 2, every road to the saved record:** no fault in the change. Every change of week takes one door, the box left once, before the week moves; 540 random steps; 1,112 tests in 43 files pass; no test weakened but the one named above, its old case kept with the rule switched off.
- **Both:** a green "saved" flash of about a second at the same place of the week come to. On screen only, filed.

## Found beside it, older, filed as [WEEK-CHANGE-LEFTOVERS]
A jet's stores list or the plans menu left open across a swipe; the day chips' slide; a swipe from a day's foot.

**Walk:** 3 fresh Opus walkers in Claude's cloud, phone and desktop, the third on the redesign; Edit Schedule, the Scheduler Board, the pale next week, published days, plans, Undo and History.
**Not checked:** a real iPhone (Safari's own pull, the keys folding during the slide); the live app beside it (the build before was used); a week changed while the window is behind another.
**Guide:** none needed: no route changed.
