# The Ground Programme in time order, and a load that put inputs back — moved out 1 Jan 27

Passages moved WHOLE, word for word (D138), out of the reference documents by [ASTRA-LOOK-BACK-FAULTS] and
[PLAN-ORDER-THIRD] (pull request 1088). They tell what the app did until then. **None of it is how it works now:** the
Ground Programme stands as it is stored (D4882, D4883, D4884), and loading a published version leaves the filed inputs as
they are, with the box "Left out" (D4885). What holds is in `ui-contracts.md` §The OIL question comes before the change
and in `engine-rules.md`, "The Ground Programme's order" and "A load leaves every filed input as it is".

---

## From `ui-contracts.md` §The day's three closing blocks, and who sees them

**Ground Programme rows read in start-time order** (owner, Aug 26), via
`groundOrder` (`engine/order.ts`, moved out of `ui/html.ts` 8 Aug 26 so
`engine/reorder.ts` can freeze a rendered order without the engine importing
from `ui/`), used by the week AND the board panel. The sort
is render-time only: `ri` is the slot key (`g:di.ri` / `gr:di.ri`) and pending
marks, AL colouring and published amendments all address through it, so the
model array is never reordered — each rendered row keeps its model index for
every key it emits, which is why a delete or drag on a visually re-ordered row
still hits the right model row. Time-less rows (all-day accepts, fresh
`+ Item` blanks) sink to the bottom, which is also where the model appends
them. `parseHM` reads both the seed's `'1020'` and accept's `'10:20'` forms.
Version previews re-render through the same builders, so historical previews
sort too — render-time by design.

---

## From `ui-contracts.md` §The OIL question comes before the change

- **The load's note is short plain sentences (owner D863, 15 Oct 26 — "Shorten it").** "Friday is back to the Original.
  Viewers still see the Original. Det prep is on Saturday again too. 1 input needs an OIL answer." — what the day is back
  to; what viewers still see (only on a published day); each request that came back onto or went off the programme with
  its row, by its own name and the days that read it too; a row left out ("Ranger's Meeting is left out because it is
  on Tuesday's programme."); a member's change that stays pending ("1 change to a member's input stays pending. A load
  never puts back a member's own input."); and the OIL count. The count of unpublished edits replaced is not said — the
  confirming button just said "Discard N edits & load". "<day> is already at the Original." the same way. Built in
  `ui/interactions.ts` and `engine/drafts.ts` (`rowsLeftSentences`, `inputsLeftSaid`); the plan switch's note uses the
  same sentences since 15 Oct 26 (D865 — its older clauses, `rowsLeftSaid`, are gone). **And an input of several days is counted, and the
  list opens for the day that needs the answer (owner D862 — "Ok keep").**
- **A published version loaded back says what it left to answer (owner D818; built 14 Oct 26,
  `[OIL-LOAD-VERSION-UNASKED]`).** The load is made as before; its note ends " · 1 input needs an OIL answer" (" · 3
  inputs need an OIL answer") where an input it put back has none, and that day's one list opens — over the full-screen
  Scheduler Board too, its buttons reachable — headed "Public holiday · <name>" on a holiday and with no such line on a
  plain weekend. The list is the day's whole open list, so it may hold more lines than the note counts. Nothing is
  added and no list opens where none needs an answer. Pictures: `docs/img/handpass/2026-10-14-oil-uncancel-load/`.
  **Three edges, from the fresh read of the finished code (14 Oct 26):** an input of several days whose unanswered day
  is not the day loaded is counted too, and the list then opens for the day that needs the answer (a Fri–Sat input
  loaded back on Friday: "OIL — Sat 18 Jul"); a holiday with no name of its own is headed "Public holiday" alone,
  never by the preset's word; and the list's foot says "What is left goes to the schedulers’ bells" only where a
  scheduler's bell does carry a line for one of the days still unanswered — not on a plain weekend, and not on a
  holiday made while nothing on it could earn. **And the flash** after "Don’t un-cancel" lands on the row the input
  stands on at that moment (its button is found each time the question is put).

---

## From `engine-rules.md`, the bullet on a mark taken off an input (D816)

An Undo of a cancel, a Redo, a saved plan switched to: ask nothing (D793 reading 3). **A published version loaded
    back (owner D818, same day; built 14 Oct 26, `[OIL-LOAD-VERSION-UNASKED]`)** is not held: after it,
    `ui/interactions.ts` counts the inputs standing on the day that need an answer NOW and did not stand there needing
    one before the load (`leavewar/sync.ts oilOpenOn` read before and after — over EVERY day those inputs cover, since
    an input of several days has one row and its unanswered day may be another than the one loaded: the fresh read's
    F1 — kept on his word, D862), adds "N input(s) need(s) an OIL answer." to the load's note (short sentences since D863), and opens the one list for the days those
    inputs need an answer for — the loaded day, almost always (`ui/pops.ts setOilList`; named by the holiday's own
    name through `sync.ts holidayOwnName`, and `plain` where a day of it is not a public holiday, so a weekend's
    list is not headed "Public holiday"). The list is the day's WHOLE open list (D782), so it may show more than N; its
    foot promises "the schedulers’ bells" only where a scheduler's holiday line is live for a day still unanswered.
    Pins: `ui/oilwait.test.tsx` (ON10, ON11), `leavewar/holnotice.test.tsx`, `e2e/oil-uncancel-load.spec.ts`.

---

## From `engine-rules.md` §Reordering a board list

**Ground Programme's manual flag.** Ground renders in start-time order
(`groundOrder`, `engine/order.ts`) on both the week and the board, so a move
expressed in plain model indices would be undone by the very next redraw —
and the first move in particular would read as doing nothing at all: drag
the 1000 line above the 0800 line and a naive model move lands it at model
index 1, where the sort still prints it last. `moveGroundRow` freezes the
order on screen into the model before it moves anything: on a day with
`d.gman` unset, it runs `groundOrder` itself, permutes the ground array and
its keys into that rendered order (`permuteKeys` — the same primitive a
plain move uses), sets `d.gman = true`, translates the caller's model
indices into the frozen order, and only then does the ordinary splice. From
that point the day's Ground list renders in model order and a new row lands
at the bottom, same as every other list. The way back is Undo:
`histSnap()` serialises the whole of `DAYS`, so `gman` rolls back together
with the order and no dedicated control is needed.

---

## From `engine-rules.md` §Sorting a board section

**Ground's Auto sort (`sortGround`) also owns the day's manual flag, and
reports honestly when the flag is the only thing that moved.** Every
`sortGround` call clears `d.gman` unconditionally — Auto sort IS the way
back to the self-sorting render Ground normally has — even on the one path
where nothing in the row array needs to move: a day frozen in manual mode
whose rows already happen to read in time order. `wasMan` is read before
the clear, so the caller (`board.ts`'s `boardMbtn`) can tell that case
apart from a genuine no-op: `sortGround` still returns `true` and marks the
row (the flag flipping IS a change, even though the row array is the same
object, not a rebuilt copy), and the UI reports "Ground programme back to
time order" rather than the generic "Already in order" toast — clearing
the flag without moving a row is still something that happened, and saying
nothing would hide it.

---

## From `engine-rules.md` §Publishing / amendments

- **A load puts back what the version filed (D98, AM6).** `loadVersionToWorkingCopy` sets every request covering the
  day to the filing state the loaded version froze (`snap.fil`), in the load alone — never the general reconcile —
  and only where that moves no other day (`filingRestorePlan`: 'g' only with its row on a loaded day; never away from
  'g' while its row stands elsewhere; never for a request that covers ANOTHER loaded day at all — its one filing value
  is that day's too, so changing it would move that day; walker B3, 25 Sep 26) — EXCEPT that a request whose
  version row stands on the loaded day itself goes back on the programme, whatever other day it covers (a filing
  "taken off" beside its own standing row is the dangling state P2-REV2-05 forbids; that other day reads it and the
  message names it — Fable's code read, 25 Sep 26); a request of a protected week is never touched, in the one plan. What it cannot put back is left as filed and named in the load's message; `dayDiscardCount` counts what
  it will put back.

---

## From `feature-impact.md` Flow D

**A load can put inputs back that still need an OIL answer — it says so (owner D818, built 14 Oct 26).** The load's door
(`ui/interactions.ts`, `data-restore` — the week's preview bar and the board's own both route there) reads the day's
open OIL questions before and after `loadVersionToWorkingCopy`; what is newly open goes into the note's tail and opens
the day's one list (`ui/OilDayList.tsx`). A new door that puts inputs back onto a day reads the same two lists rather than counting by itself (a saved plan switched to puts none back: D4781). 

---

## From the design rulings page, `.claude/rules/decisions/design.md`, "Menus, the keyboard and questions"

Both its roads are gone: no switch of plans (D4781) and no load (D4885) opens the OIL list.

- With the Scheduler Board closed by ✓ Done while the OIL list a keyboard load or a keyboard switch of plans opened is still up, pressing Later in that list by the keys puts the keys on that day's plans button (the day's plans selector) on Edit Schedule's week, with the cyan ring — the agent's readings: every keyboard close of the list the same; a mouse close moving nothing; any keyboard switch of plans on the board, he asked only of picking a plan from the day's plans list; the switch's road ends when D4781 is built, the load's when D4885 is [D4885, D4004, D4781, D4783].
