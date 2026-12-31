# The new design for D4882: where a line of the Ground Programme stands (chat 680, Opus, 31 Dec 26, 13:20)

Written whole before anything is built. It takes the place of `redesign-report-3.md` and `mend-report-4.md`. Start: `Q/try`, head `604384faf8`. NOT READ, NOT TRIED YET.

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
