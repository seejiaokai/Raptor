# The new design for D4882: where a line of the Ground Programme stands (chat 680, Opus, 31 Dec 26, 13:20)

Written whole before anything is built. It takes the place of `redesign-report-3.md` and `mend-report-4.md`. Start: `Q/try`, head `604384faf8`. READ TWICE, REVISED THREE TIMES: **read Revision 3, at the foot, first; the later holds.** Not tried yet.

## The one idea
Every arrival has a number, and a row carries the number of the arrival that put it there.
- `Input.came = { t, over, under }`: the input's LAST arrival on the Ground Programme of the date it is on. `t`, an id made at that moment (`newId`), is the number; `over`, `under`, the names of the lines over and under the place it was given. Written in one function, at the end of every command (`sched-commit.ts keepCame`), whenever the input was not on that Ground list before the command and is after it (filed, accepted, moved there, back from Unavailable, ALL AVAIL to named people). Deleted when it leaves. A new time, other words, other people: not an arrival, `came` stays.
- `row.arr = came.t`: an ordinary field of the input's row, beside `srcv` (which says what the row was made from) and left out wherever `srcv` is (canonical, compare, print, count, history).

**A saved row stands where it is if `row.arr === input.came.t` (both absent counts as equal: the seeds, older rows). If they differ, the input has left and come back since the row was saved: the old row goes, and the input arrives.** That is the whole rule. Nothing is remembered of a line that is off.

## What it answers
| Case | How |
|---|---|
| Filed, then a new time, before the day is saved (a member may write no day, D1751) | no saved row; placed by `came.over`, `under`; the new time moves nothing |
| The day is saved | the row is in the list with its `arr`; `came.over`, `under` are not asked again |
| Rejected and accepted; another day and back; Unavailable and back; ALL AVAIL and back | a new `t`: goes to its time, on every plan |
| The same by a member, with no save between | the saved row has the old `arr`: it goes, the input arrives by its new `came` |
| Undo of the reject, the move, the delete | the input's old `came.t` is back, the saved row still wears it (or is put back with the day): the line is where it stood, to the letter |
| A published day: moved away and back | `came.t` is not the `arr` of the row that went out: it comes on at once, as a newly filed one does. Its time unchanged and the list in order: the same place, nothing pending (D98) |
| A version loaded that has no row of it, though it went out later | `came.t` IS the `arr` of the version that is out: it waits for Accept (D98). Then moved away and back: a new number, it comes on at once. **This cures D2 and its simpler form** |
| A plan's sheet, brought level | the live row's words at the place the sheet's row has if both wear the same `arr`; else, and where the sheet has none, at its time (`ruledPlace`), no order asked of another plan or of the version that went out |

## The doors
1. **An Accept** (`slots.ts acceptInput`): the row put in by `ruledPlace`, by the lines that show; `keepCame` gives the number and the row takes it in the same command (order: number first, then the row; or the row is stamped as keepCame finds it standing).
2. **The working-out** (`viewOfWeek`): rows whose `arr` is not their input's go; those to land, and those off the Common Programme (`sentAnew`), are placed in order of `came.t`: beside their neighbours by `came` (`placeBack`), else by `ruledPlace`. Each lands wearing `arr`.
3. **A sheet** (`drafts.ts levelGround`): the table's last line.
4. **A version loaded, a template** (`comeAnew`): the lines stand in the version's own order, each input's row stamped with its input's present number (or the working-out would take it for one that has come since). An input of the day the version has no row of, and which would land (the version that is out did not place it with this number), is put in at its time in the same act, with its number, so no old `over`, `under` is asked again.
5. **A drag, Auto sort, Sort all:** the stored list alone. No notes to keep.
6. `landRequests`: "the version that is out placed it: only Accept puts it back" holds only while that version's row wears the input's present number.

## What goes
`d.gwas`, `GoneFrom`; `Input.visits`, `Visit`; `d.gbase` with `snapshotDay`, `withPlacement`, `carryGroundBase`, `groundKeys`, `pendingPlacement`, `ViewDayInfo.placement`, `history.ts historyContent` and the "completes the step" branch of `histPush`; `order.ts withOff`, `noteOff`; `overlay.ts noteGone`, `setNote`, `standsIn`, the `out` note; `reorder.ts` and `waiting.ts` go back to the plain list; `Leaving.starts`, `issued`. `ruledPlace` has no unseen lines to count, so Astra's safeguard holds by itself: two lists that look the same give a new line the same place.

## To settle while building, each with a failing test first
- `waiting.ts turnOf` read the order with the lines that are off put back, so that a turn was not laid on whoever took a line off. With the plain list: does an order still name the right person when a line leaves and comes back (it is now the accepter's act)? D4780.
- Several arrivals in one command, and two unsaved arrivals that are each other's only neighbour: the later sees the earlier, in order of `t`.
- A neighbour named in `over`, `under` that has itself left and come back: names are ids, so it is found where it now stands. Is that right, or should the place then be by time?
- A row re-made in place (`srcv` differs) keeps its `arr`. A split makes a new input: its own number.
- The published record: `came` out of an issued version's own inputs (as `publish.ts` 925 does); `arr` stays on an issued row, unseen, or door 6 cannot ask it. Is it then in what is signed? It must not be (canonical).
- `kept` rows (dead by the holder's choice) as they are.
- The demo's own filings: numbered once on a fresh store (`seedGroundPlaces`), rows and inputs alike, or left without on both sides (simpler: left without).
- Does an undone line wear the ring? The board rings by the act; expected: no.

## What must hold (tests)
His examples; the plan reader's six (`plancheck-b1d38fa0.test.tsx`); D2 and l1; the judge's 193, those resting on "its own place" turned round by D4882 and named for him (D4503); the 18 older tests of the mark; 100 random rounds and the judge's random model, its rule rewritten: an arrival goes to its time by the lines that show, nothing else is remembered; what is saved and signed (`zz-golden-dump`).

---

# REVISION 1 (chat 680, 31 Dec 26, 13:30), after a fresh Astra's read: NOT SOUND as written above, its nine finds taken

The read, whole: `2026-12-31-ground-order-arrivals-read-astra.md`, beside this file. Its evidence is from the code, not pressed: each find becomes a failing test first. Where this part and the part above differ, this part holds.

**Kept:** every arrival has a number, a row wears the number of the arrival that put it there, and no place is kept for a line that has left. **Put right:**

1. **Undo gives back the SAVED day, not the day as it was worked out (F1).** A meeting deleted, the day changed and so saved without its row, then both Undone: the first Undo must give back the saved day that still held the row where it was dragged. So an Undo step's before-picture of a day is the holder's saved day (`holderbase.ts` BASE), its marks with it, wherever a command takes a worked-out day up into the saved one. Nothing is reserved on the live day. Expected: LUNCH above EARLY as it went out, nothing pending.
2. **A version loaded writes down what it leaves off (F2).** `d.off = { [input id]: number }`, written by the load alone, in the scheduler's own save, no place in it: "left off by a load, while the input wears this number". The working-out does not land such an input. An Accept, or any fresh arrival (a new number), ends it by itself. This takes the place of door 6: no look at the version that is out in the ordinary working-out. **An Accept where the row is absent is always a new arrival,** though the input's filing reads the same before and after it. D2 and its simpler form come right by the same line.
3. **A returning meeting keeps its row's own id on that day (F3).** The stale rows go first and give their ids back; only then are the arrivals given theirs (`landedRid`), so one moved away and back in its own time and order is the same row to the count and the signatures: nothing pending. The same people in the order they went out in (`asIssuedOrder`).
4. **One order of work, everywhere (F4):** first every departure, then the standing rows brought to their inputs' present words and times, then the arrivals one at a time, by number, each seeing the ones before it. On screen, off screen, on a sheet, at a load.
5. **A load (F5):** first what it restores is settled (other days, filings, kept rows, what it leaves off); then its rows take their inputs' present times; then they are given their inputs' present numbers; then the inputs filed since are put in at their time. "Discard N edits" counts by the same body.
6. **"Does its row stand" asks the number too, wherever it is asked (F6):** `standsOn`, `standingRow`, the second row for one request, the search of the other weeks, an Accept, the load's leave-out. The target squadron's weeks, less the week being worked out.
7. **The name of an order (F7, D4780):** an input's arrival is an act on the order of every pair it is in, its maker whoever brought it; the newest act that made the turn names it. A departure turns nothing. Where it cannot be told, "earlier".
8. **The older step list (F8):** a step is filled in once the day is worked out, never a second step.
9. **The ring (F9):** by what is on the Ground list before and after the command (`keepCame` knows it), so ALL AVAIL taken off a named input rings too. Never at an Undo or Redo, a new time or a look.

**Also from it:** `came.over`, `under` are read against neighbours that still wear the number they had when named (one that left and came back is no neighbour): so each name is kept with its number. At equal starts, the order filed, never the arrival's number. `arr` and `off` are taken out of a day template (`daytpl.ts` 146 to 155) and out of what a member may be seen to have changed (`perms.ts` 997 to 1033, tested, not exempted). The off-screen weeks' stored comparison (`overlay.ts` 684 to 705) takes the number in. The demo's filings are numbered once, rows and inputs alike (`ground-order-week.test.tsx` 61 to 76 decides it). `placeBack` and the gathering of neighbours stay, for an unsaved arrival alone.

**The leak test:** two days alike but for the numbers: the print, the count, the four signatures, the discard count, the named history and a stored template are the same.

**Next:** a fresh reader reads this revision (a fresh Astra, only the finds and what they touched, D4341's way), then the plan's own Opus through the gate; then the build, F1 to F3 first.

---

# REVISION 2 (chat 680, 31 Dec 26, 13:36), after a second fresh Astra read Revision 1 (`2026-12-31-ground-order-arrivals-read-astra-2.md`)

Cured by Revision 1: F4 (with the safeguard below), F8, F9. Put right here, and this part holds over both above:

1. **Undo (F1).** Two halves. (a) A step's before- and after-picture of a day is the SAVED day with its marks, for every command that saves one, a pick, a copy, a sign-off and a publish too, though the Ground list did not change. (b) An Undo or Redo puts that saved day down and stores it as it is: the working-out after it is for the screen alone and is NOT taken up into the saved day. So LUNCH's row waits in the saved day, unseen, till its input is back. Spent signatures are not revived. Hunter, signing in, gets Saber's saved day, not Saber's Undo.
2. **What a load left off (F2).** One decision for the date, not one a sheet: `d.off` belongs to the working day, goes with it from plan to plan (`levelGround`, `dayFromPlan`, the look, the copy), and a parked sheet's own is never read. It holds the number the input had; **the number is therefore not deleted as an input leaves Ground: `came` loses its `over` and `under` and keeps `t`; the next arrival gives a new `t`.** An input that never had a number (Common, a seed) is given one by the load. A new time leaves it off; an Accept, or a real going away and coming back, ends it. A template carries neither `off` nor numbers.
3. **The row's own id (F3).** One that comes to a date takes, in this order: the id it wears in that date's saved day or in the version that is out for it; else the usual one. An id another day of the saved week still holds, a historical row's too, is not taken: the usual second id then.
4. **Order of work (F4):** the "before" is the list as it was when the whole action began, never a closed week worked out with the action's own inputs; one number an arrival, however often the action saves.
5. **A load (F5):** a row the version held on the Common Programme, whose input is now on Ground, is an arrival on Ground: at its time. "Discard N edits" is counted on the finished result of the version chosen.
6. **The number is not asked of what is published (F6).** The official check, the look at a version, the print: they ask as before. With point 2 the ordinary working-out no longer reads the version that is out for its number, so **an issued row carries none**: taken off at issue, as `came` is from the issued inputs. (Withdrawn: "`arr` stays on an issued row", and door 6 whole.) Then a load numbers its rows by their inputs' present ones, as said.
7. **The name (F7):** the arrival is written in the day's own history as an act of whoever did it (accept, move, file, off Common), by input and number, and `waiting.ts` weighs it with the drags and sorts. What a parked plan already differed by as the day went out stays as D4780 has it.
8. **Said once more:** a split's new piece has no number till it arrives; a posting that runs by itself has no maker; a historical (`kept`) row is seen and claims no place.

**NEXT: no third read on paper.** This goes into the plan (§12, 8 (iv)), to the plan's own reader through the gate (D4171, one round each), then the build in `Q/try`, each of F1 to F7 and these eight points red first, F1, F2 and F3 before any other. If F1's half (b) cannot be had without changing how every Undo stores a day, stop and weigh that alone: it is the widest change here.

---

# REVISION 3 (chat 680, 31 Dec 26, 13:50), after the code itself was read through for Revision 2. It holds over all above

Revision 2 answered the readers' cases by adding records (a saved day in every step, `d.off`, a rule for ids). Read against the code, three of them need nothing stored. The cases stay as they were found; only the cures are smaller. **To be tried in `Q/try` first, each case red first, and only then written into the plan and read.**

1. **A line with an old number is MOVED, never taken off and put on again (F3, F6).** In the working-out, a saved row whose `arr` is not its input's `came.t`, on the day its input STARTS, is the same row (its id, its marks) given a new place and the new number, in the very way a row that comes off the Common Programme is already re-placed (`sent`). So no "one off, one on". On any other day the input covers (a scheduler accepted it there, D175) the row is left as today: no other place in the app asks the number, no week can lose its row, the official check asks nothing new. A row that is not in the saved day at all lands as today, with the id it went out with if that is free, its people in the order they went out in.
2. **Undo (F1): the saved day is kept beside the step, in memory.** As the after-command pass takes a worked-out day up into the saved one, and the two differ, it keeps the saved day as it was, with its marks, under that command. As that command is Undone, the kept day becomes the saved day again, on one condition, tested at that moment: worked out with the inputs as they now are, it gives exactly the day the Undo put on the screen. If not, all is as today. Nothing more is stored; the step, the history, the names and the row in the store are untouched. (Undo itself lives only till sign-out.) Redo is an ordinary save.
3. **What a load left off (F2): read from the version that is out, no `d.off`.** An input the version that is out places is not landed by itself while that version's row wears the input's present number; so a load of a version without it holds, on every plan, looked at, picked or copied. Moved away and back, it has a new number: it lands. An Accept that puts a row where none stands is always a new arrival (the row says so, and is numbered as the command ends).
4. **The number:** one an arrival, one a command, on the Ground Programme and the Common one alike (a change from one to the other is an arrival); gone when the input leaves the programme. `came = { t, over, under }`; the names of inputs' rows carry their number, so one that left and came back is no neighbour. The places are worked out with the lines that left in the same command taken off first (F4). A load or a template empties `over` and `under` of the day's inputs, so one the version has not is placed by the times that then show (F5).
5. **The name (F7):** where a row wears another number than at the older act, that act no longer tells why the pair stands so: whoever put the input on does.

Kept from the revisions above: F8, F9, the template, the member's rights, the leak test. Withdrawn: `d.off`, the saved day in the step's own picture, the number asked wherever a row stands, "an issued row carries none".
