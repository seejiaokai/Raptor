# Brief — rethink how the unit function matches (for a fresh Fable helper, effort high; chat 504, 21 Dec 26)

[DRAFT-COUNT-HANDOVER] step 1. `raptor-port/src/engine/units.ts` groups the stored comparison of two versions of a day into the changes a
person counts. Nothing calls it yet. Two rounds of fixes set tie rules case by case, and faults came back, so no third patch is
written (D4340, once D4128). You find the cause and design; Opus builds from your design; you write no code in `src`.

## Read first
`units.ts` and `units.test.ts` whole; `2026-12-21-draft-count-step1-fix-record.md` (the faults, the host's decisions);
`2026-12-21-draft-count-step1-fix-reads.md` (the four reads); `2026-12-15-c406-by-detail/design-v6/design.md` §2 and §7 and
`build-plan.md` §"Rules for every step", §Step 1 and §Step 2; the full rows D109, D4165–D4167, D4197, D4210, D4293, D4308, D4309
(`grep -h '^| D4308 |' .claude/decisions-full/*.md`). His rulings are fixed. Where they do not settle something a person would see, name it as
a question; do not choose.

**Size.** Keep it small. The last Fable read found the shape right — each number is a fewest-lines count — and three others found the faults in
the naming and in special cases. Start from that shape; replace it only if you can show it cannot hold the rules in point 2.

## What to decide
1. **One body of matching, or as few as can be,** for the three things matched by value: people on a list (the same placeholder may stand
   twice), the lines of a wave, and written notes (a retyped note has a new hidden id). Today each has its own rules. State in plain
   steps: which copies survive; when the survivors count as reordered; which cell a departure and an arrival name; how leftovers pair.
2. **What must hold, and what need not.** Must: the number is the fewest lines his rulings allow; the same both ways; never hangs on a
   hidden row id; never 0 beside a stored change; a line never names a cell that is the same on both days. Say whether the "earliest row
   first" tie rule is worth keeping once the rest holds, or whether any steady choice free of hidden ids will do.
3. **Moves and replacements across the day** (`reserveReplacements`, a search for the most pairs at once). Is there a simpler rule a person
   could predict that gives the same number? If not, say why the search stays and what bounds its time on the fullest day.
4. **The Ground order line:** the host's rule in the record. Check it against his D4165 and every reader's case; mend it if it is wrong.
5. **An input's row with no hidden id** counts as one list, in the units only: the stored comparison must not move.
6. **Stale words in the design and the plan** the reads list (Fable's last section, Opus's "Where the specification is unclear"): give the exact
   new sentences for `design.md` §2.1–2.4 and `build-plan.md` §Step 1, the stored comparison winning where it is one-sided.
7. **What step 2 will need of this shape:** people with and without a row in one pairing body, and a `kind` on a person's line.
   One line may carry two boxes with the same address, one of the earlier day: a screen must tell them apart.

## Deliver
One document, `2026-12-21-draft-count-step1-matching-design.md`, at most four pages: the rules in plain steps; a worked table with every case
from the record and the reads, each with its number and its lines both ways; the tests to write first, with Opus's uncaught breaks among
them; what is deleted from `units.ts`; what stays. Try your rules in a throwaway script outside `src` before you trust them: random small
days against a brute-force minimum, both ways, ids shuffled. End with what you are least sure of.

## After it
The host checks the table by running it. Astra and a fresh Opus, blind to each other, challenge the design once (D4340, the host's reading: it
is high-risk design). Opus then builds, tests first. Two Astras and a fresh Opus read the build fresh and blind (D4341). Then step 1 is closed and step 2 begins.
