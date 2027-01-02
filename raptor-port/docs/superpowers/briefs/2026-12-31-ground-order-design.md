# The Ground Programme's order, anew (D4840) — the design, not built, not tried

**Overtaken the same day by his "C" (D4880, then D4882): kept as the record of the choice put to him.**

Written 31 Dec 26 by chat 653 (Opus) from the code of `claude/lookback-published` at `1693eb0bbb`. Pull request 1088, [ASTRA-LOOK-BACK-FAULTS], [PLAN-ORDER-THIRD]. It takes the place of
"HIS CURE, D4806" in the names plan §12, 8 (iv), and of the trial scripts `cure.py` and the two designs of the name in `D:/raptor-work/653/pub/` (`c9-opus`, `c9-astra2`): none of those is built. Read D4840's full row first.
What is said of the code below was read, not run, but for "pressed" things.

**In one line:** the stored list IS the order shown. Nothing sorts at drawing, and nothing remembers a drag. So the branch's code gets shorter.

## 1. One order, on the day itself
- `engine/order.ts`: `groundOrder` stops sorting and `gman` goes. One reader for all, `drawnGround(day)`: the stored rows with their places, less an input's row that stands on the Common Programme (`onCommon`).
  It is asked by `canonical.ts` (movIf ground), `drafts.ts` (near 766 too), `publish.ts` (the signature's `shown`), `units.ts`, `waiting.ts listsOf`, `board-html.ts`, `boardland.ts`, `html.ts`, `peek.ts`, `rowlines.ts`, `daytpl.ts`.
- `gman` also in `schema.ts`, `canonical.ts DAY_EXCLUDED_FIELDS`, `board.ts` (near 887, 900, 1041, 1051), `rowdrag.ts` 59 and 306, `testing/pendworld.ts`.

## 2. THE RULE (used by Auto sort and by an arriving row, nowhere at drawing)
`ruleOrder(a, b)`: start, none last; at one start typed rows (no `src`) before inputs' rows; typed rows by their own ids, inputs by theirs.
- An id begins with the moment it was made, so it is "as typed" and "as filed", and no sort or drag alters it. Astra's case: Brief 10:00 typed, then Bus 09:00; Auto sort; Brief to 09:00; Auto sort: Brief first. Stored places cannot say that.
- `engine/newid.ts` needs a count, so that ids made in one moment keep the order they were made in (`cure.py`, its `engine/newid.ts` edit). A row whose id does not say (a seed's): by its stored place.

## 3. What moves a line
- **A drag** (`reorder.ts moveGroundRow`): as `moveProg` does it, slide and `moveKeys`; the freeze goes, and with it the special landing address in `rowdrag.ts`.
- **Auto sort** (`sortGround`), Sort all: the rule, with `permuteKeys`, as `sortSims`. Rows on the Common Programme keep their stored places and are not asked, so a sort that moves nothing seen does nothing: "Already in order". The note "Ground programme back to time order" goes. `keepHandOrder` goes.
- **"+ Item":** at the foot, as now.
- **An arriving input** (`overlay.ts placeRequestRow`, for a landing and for Accept in `slots.ts acceptInput`): the gap among the drawn rows where the fewest pairs stand against the rule; of gaps as good, the lowest. In a list in order that is its own place, "as filed" among its start.
- **An input given a new start in its own window** (the Inputs page, the schedule's pop-up, a Personal Inputs box): `overlay.ts reconcileRequestRows` re-makes the row in place today; where its start changed, it is taken out and placed as an arriving one. Its other words, its end and its people move nothing (Astra's case: a room corrected must not undo a drag).
- **A start typed on the row itself moves nothing, though the input gets it (D739). THE TRAP:** that typing (`ui/reqrow.ts`, then `inputedit.tsx setInpField`) writes the request alone, and the row is worked out again from the saved day at every pass and every load (`state/holderbase.ts rederive`): with the rule above it would jump at once, or after a reload.
  So that door writes the row's own start and end in the same command (the save's result, not the typed text: an end is filled in, a cleared time makes it all day), and the day is saved with it. Then the pass finds no other start and leaves the row. One Undo for both. A commit raised inside another joins it (`command/commit.ts`): to be proved with a test that reloads.
- **One rejected and accepted again, its start the same: back where it stood.** The day keeps, for each input's row taken off it, its start and the names of the rows in order as it went (`gwas`, workspace like `secOrder`: out of the comparison and the signatures). It goes back before the first row that followed it and is here still, else after the last that stood over it.
  Without such a note: beside its neighbours in the version that went out, if that has it at the same start (the code in `acceptInput` today; `cure.py`'s `issuedPlace` is that one body). Else as an arriving one. Auto sort clears `gwas`: all stands by the rule then.

## 4. Plans (D4785 stands)
`drafts.ts levelGround`, as the live plan is left, on each other sheet: an input's row there takes the live row's words at its own place; if its start differs from the sheet's, it is placed as an arriving one; one the sheet has not goes in by `gwas`, the issued neighbours, or as an arriving one; one whose input is off the day goes, noted in that sheet's `gwas`. Nothing is asked of another plan's order.
Out go `asLeft`'s `landed`, `byHand`, `base`, `shelf`, `level`, and `besideRows`, `amongLines`, `sideIn`, the record's `hand`. `away` (D175) stays, and so does `dayFromPlan`, one body for the pick and the look.

## 5. "Order changed": the count
Of two rows on both days that stand the other way round (`units.ts turnedByHand`): **their times did it** only where one of the two starts changed, and the rule, asked with the starts of the day that went out, has them as they went out, and, asked with today's, as they stand now. Else it is an order.
- A time typed: the time alone; Auto sort after it: still the time alone. Dragged there instead: the same two days, so the same (D98).
- A list published out of order, then sorted: an order, the sorter's. 09:00 and 10:00, the second given 09:00 and dragged over the first against the rule: an order beside the time ([RETIMED-THEN-DRAGGED], ended).
- Published T 12:00 over R 10:00; Ranger gives R 08:00 and it goes over T: an order beside the time, Ranger's. Truthful, and never a change hidden (D4782).

## 6. Its name
`waiting.ts orderHand` already asks, for each two rows still turned, the newest act after which they stood so and before which they did not. It was right in kind and failed because typed times moved rows with no act of order. Now every act that turns two rows is a drag, a sort, an arriving input, or a day put in another's place.
- All names whose turn still stands, on the one line ("Saber, Hunter"; D4780, D4165 has several names on a line already), in place of the newest alone; "earlier" where the history cannot say.
- To press: Saber turns two, Hunter turns them back, Hunter's Undo: Saber. The same by Redo, a reload, a plan picked, a version loaded, an amendment taken back.

## 7. The Common Programme
Its ALL and ALL AVAIL inputs still stand there by time (D955), those of one start as filed: `html.ts commonOrder` breaks a tie by `ruleOrder`, not by stored place, which a drag of the Ground Programme or a pick could turn with nothing pending ([COMMON-ORDER-SILENT], ended). The signature reads that order too.

## 8. Days stored before this
A stored list out of time order would be drawn so (D56: no conversion). The seeds must be stored in order, or the first screen and the parity tests against the reference change.

## 9. The ring
The board rings a row added by "+ Inputs" or Accept already (pressed; `HOOKS.flashAdded`). To add: a row placed anew because its start was changed in its own window with the board open. The week pages draw no ring at all today: to be told to him. Somebody else's input: [DB-STEP].

## 10. Tests, red first
- The 112 roads of a plan left alone and the cases in `D:/raptor-work/653/pub/plan-order-fixed.test.tsx`, `plan-order-scenes.test.tsx` (22 of names) and `c9-opus`'s `zz-astra-pairs`: the harness and roads stand; what each expects of a typed time, a hold and a drag through a sort is read again against D4840, each turned line named (D4503).
- New: a typed time on a typed row, on an input's row, each on Edit Schedule and the board, then a reload and an Undo; the same start changed in the input's window; the arriving input in a list out of order; Astra's six cases (`report-astra-way.md`); the rejected input in a dragged list, on every plan; two names.
- Random: any roads by two admins; no act but a drag, a sort, an arriving or re-timed input, a pick or a load changes the order; nobody else is ever named; Undo then Redo, a reload, and a plan left and come back to change nothing.
- Broken on purpose, one way at a time, as `breaks.py` does.

## 11. A sign that the times are not in order
Astra's advice, the host agrees, he has been told it will be drawn for him: beside Auto sort, before publishing, and over the list on a phone. New on screen (D1625): drawn and shown first, never built unasked, and the build does not wait for it.

## 12. To be told to him with the build (D4840's readings)
In its full row. Besides: a time changed in a Personal Inputs box sends the line to its time, for that is not the line he is typing on; the week pages show no ring.
