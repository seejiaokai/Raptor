# Work order — [DRAFT-COUNT-HANDOVER] step 1, fix round 1: what the four blind reads found (chat 501, 20 Dec 26; Astra, effort high)

You build; the hosting Opus chat reads your diff and commits. Commit nothing, push nothing, write no HANDOFF.md block.
HIGH RISK. Each item first as a failing test in `units.test.ts`, then the fix; keep the red output. Specification:
`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/design.md` §2 and `build-plan.md` §Step 1; the
reads, whole: `raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-step1-reads.md`; the host's decisions on
them: `…/2026-12-20-draft-count-step1-record.md`. Where a read and this order differ, this order wins. Read
`src/engine/units.ts` and `units.test.ts` whole first. The host reproduced every item below.

## Fix
1. **In-time and traffic lines (`waveLines`).** Among the longest ordered matches take the one that leaves the fewest
   changed + added + removed lines; then prefer lines at the same position. The number is then the same both ways.
   `[08:10, 08:20]` → `[08:20, 08:20]` = 1 (08:10 → 08:20). `[A,C,B]` → `[B,C,X]` = 2. `[A,B]` → `[B,A,C]` = 2. The pure
   reorder (same lines, other order) stays 1. A reorder BESIDE a change stays as §2.2a's steps 1–3 give it: it is an
   open question to him — put `READING D4210` in the comment there, and build nothing cleverer.
2. **Who left which cell (`people`).** Today blanks are dropped before matching and a replacement is written on the
   arrival's cell alone, so a line can name a cell nobody touched, or say a man sat where he never did.
   - Match survivors with their own cells in hand: among the longest ordered matches prefer the same token in the same
     cell. `[ALL, ALL]` → `['', ALL]` names the FIRST cell, and its reverse too.
   - Pair leftovers in this order: the same cell; then the same place. `[Ranger, Blade]` → `['', Pike]` = 2: cell 0
     Ranger → empty, cell 1 Blade → Pike.
   - One box for both people only where the cell is the same. Otherwise the one replacement line carries two boxes:
     `[Ranger, Blade]` → `['', Blade, Pike]` = 1 line, cell 0 Ranger → empty, cell 2 empty → Pike.
   - A departure from a LIST is named by its cell in the EARLIER day (row and cell position both), with `was: true`,
     because the list may have closed up over it; a seat keeps its live address unless its row is gone. Change the
     test that pinned the opposite, and the `Box` comment.
   - All five kinds of list: programme, duty extras, ground extras, sim passengers, sim extras; both directions.
3. **Replacement only within one place.** Drop the last pairing pass (same item, different places). Ranger out of jet
   1's front seat and Pike into jet 2's rear seat reads 2, as today; so does a desk's holder out and another man into
   its extras. D4166's words name one seat or one crowd; the wider pairing is a reading of §2.1 rule 3, being put to him —
   say so in the comment with `READING D4166`. An input's row stays one list, as `placeOf` has it. Change the test that
   pinned 1.
4. **Identical placeholders on several rows.** The number must not depend on hidden row ids or on which equal move is
   found first. Rows A [ALL], B [ALL], C [] → A [Ranger], B [], C [ALL] = 2 (B → C; ALL → Ranger on A), whatever the ids.
   Keep the rule that a move between two surviving rows comes first; then, among equal tokens, take the moves that leave
   the fewest lines; break what remains by the row's place on the day, never by id. Prove it against a brute-force
   minimum over small days, with the ids shuffled.
5. **Written notes.** A note only in the earlier day and one only in the later day with identical words are one note
   (retyped) and count nothing; the order unit is for a different order of WORDS, so two notes with the same words
   swapped count nothing. `[First, Last]` → `[First retyped with a new id, Last2]` = 1.
6. **A Ground row retimed past its neighbour = 1, not 2** (D4165: a row's changed times once; nobody reordered
   anything). Where the Ground Programme is in its own time order on BOTH days (`gman` unset) and the surviving rows'
   order differs only because a surviving row's start changed, the `mov:<di>.ground` entry adds no unit: the "when" unit
   carries it. An order set by hand, or one that changed with no start changed, still counts 1. Never an empty list
   while the record has an entry. (`publish.ts groundOrderMovedOnlyBy` already does this for an input's row: read it,
   do not import it.)

## The tests must hold what they claim
The readers broke copies of `units.ts` about 65 ways; some 39 breaks passed every test. Close them:
- a hand-written table from §2.2: every address of the filled day → its exact item AND aspect;
- people on a desk and a sim: holder replaced 1, holder to extras 1, desk to flying seat 1, passenger out and extra in 2;
- a man on a removed row and also on an added row: the two rows only, no move;
- an input's row (`src`): the first person leaves and the next takes the name box = 1;
- a blank cell added to a list = 1; a whole duty block added and removed; four section notes reworded = 4;
- `item`, `jump` and `keys` asserted on: a seat move, a list replacement, a list reorder, a row added, a row removed, an
  in-time line, a "when" unit;
- the same number both ways, seeded, with edits that make ties in lines and equal tokens on several rows.
Then break a throwaway copy at least these ways and show each is caught: each `aspectOf` row moved to a wrong aspect or
item; `jump`, `keys` or `item` emptied on each kind of unit; `inputRowIds` ignored; the blank-cell guard dropped; the
added-to-removed move allowed; every tie-break above reversed. Delete the throwaway files.
Wording: "safeguard" only on a test that passes on today's code without `units.ts`; D278 says only that a placeholder
may stand on a row twice, so drop it as the authority for matching equal tokens; say in their titles that the D4192,
D4195 and D4193/D4203 tests prove only the boundary of the day's record.

## Left out on purpose
A `null` note (stored data only, D56); passing in an already-made comparison, a `kind` on who units, history entries of one
line (later steps); anything in `canonical.ts`, `publish.ts` or the design files.

## Allowed files
`raptor-port/src/engine/units.ts`, `raptor-port/src/engine/units.test.ts`. Anything else: stop and say so. If an item cannot
be done as written, or two items pull apart, STOP on it and say so; do not choose.

## Checks before you report
From `raptor-port/`: `npm test -- src/engine/units.test.ts`, then `src/engine/pendunits.test.ts`, then `npm run build`. If the
sandbox refuses one, say NOT RUN. Last message: files changed; red output per item; the breaks tried and caught; checks;
anything left out or guessed.
