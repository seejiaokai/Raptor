# [DRAFT-COUNT-HANDOVER] step 1 — the matching redesigned (Opus, chat 510, 22 Dec 26)

From `2026-12-21-draft-count-step1-rethink-brief.md`, blind to the Fable design. **R** Ranger, **B** Blade, **K** Pike, **AA** ALL AVAIL. Every rule was
run in a prototype (`D:/raptor-work/510/opus/`) unless marked *not run*.

## 1. The cause
One match was asked three questions at once — how many lines, was the order changed, which cell to name — and each fix added a tie rule that answered one
and disturbed another. For people the number does not depend on which copy stands (who left and who came is plain subtraction), so naming is free to follow
the cells. Notes were matched by hidden id first and by words second; the two disagree. **The shape holds:** each number stays a fewest-lines count.
On 61,642 random crew and wave-line days `units.ts` had no wrong number; its wrong numbers are the notes, the Ground order and the row with no id.

## 2. The rules
**A. One body, `match(before, after)`,** for a crew place, a wave's in-times, its traffic and the day's notes. It sees words and cells.
1. **Stood in order.** Take the longest run of the same words in the same order; of several, the one leaving the fewest lines (rule C).
2. **New order?** Yes if that run is shorter than the words both days have in common, copies counted. One order line for the list. Then the other common words
   stood too. This is asked of the words alone, never of the cells named in step 3.
3. **An untouched cell stood.** Where a cell reads the same on both days, its copy is the one that stood; its twin takes over whatever that copy had
   been given. Only the naming moves, never a number. An empty crew box is no word; an empty line or note is.
4. **What is left over** left (earlier day) or came (later day). A crew list differing only by an empty box has nothing left over: it counts 1, as its order line.

**B. People, across the day.** (i) A name that left one place and came to another is a move, 1: first between two rows that stay, then with an added or removed
row (whose own line covers everyone else on it). (ii) What remains pairs within one place: the same cell first, then in order; each pair a replacement, 1.
(iii) The rest, 1 each. Before (i), `replaced()` chooses which copies of a name on several rows wait for (ii), so that the most pairs are made.

**C. Lines and notes.** Leftovers pair one for one between the same two standing lines (across the whole list if it has a new order): the same place first — for a
note, the same hidden id — then in order. The id only chooses the wording; the number never reads it.

**D. The cell named.** An arrival: its cell on the later day. A departure from a list, or from a cell the later day lacks: its cell on the earlier day,
marked `was`. A seat still there: its live address. A replacement in one cell is one box.

**E. The Ground order line.** Look only at rows drawn on the Ground Programme on both days. By hand (`gman`) on either day: any new order counts 1. Otherwise it counts 1 only if two
rows changed places though their starts were equal on both days (0800 = 08:00; no start = no start). *The host's rule is right by D4165, with one mend: "drawn on both
days".* An input's row that becomes ALL AVAIL leaves that list; nobody reordered it, yet it read 2, or 1 one way and 2 the other (G10–G12).

**F. An input's row with no hidden id** is one list: `units.ts` adds its row number to the set `inputRowIds` returns. `canonical.ts` is not touched.

**What must hold, and what need not.** Held on every random day: the fewest lines; the same both ways (where the stored comparison is itself one-sided, it wins: X1); no
hidden id in the number; never 0 beside a stored change; no crew or note line names a cell that reads the same; each list's lines add up to its difference. **"Earliest row first" is not worth
promising.** The plain case still gives it (M2), but with competing names only a second search could, and no number moves. Any steady choice free of hidden ids will do.

**Why the search stays.** Two simpler rules were tried on 40,000 five-row days with both placeholders: "first come, first moved" gave too many lines on 4,926; "going down the day, a copy
stays where someone took its place" on 276 (168 with one placeholder: a named person on several rows is enough). `[ALL,R] [K] [] [ALL] [R,AA]` →
`[K] [] [ALL,R] [K,K] []` is 6, and the plain rule says 7. Rewritten, it is about 45 lines, not 70. Its rounds are at most the copies left without a move, and
each round passes each such copy once. 480 rows, reshuffled: 341 ms both ways, 142 of it the stored comparison; `units.ts` 295.

## 3. Every case (65 run; the rest are controls)
Cells count from 0; `*` the earlier day's cell; "was" is what `units.ts` gives. Backwards is the same number and the same lines turned round, unless shown.

| Case | Number | Lines |
|---|---|---|
| P1 record 2: `[ALL,AA,ALL,R]` → `[B,R,ALL,AA]` | 2 | order · 0 ALL→B |
| P2, P3 `[ALL,R,ALL,B]` → `['',B,ALL,R]`; the same with AA | 2 | order · 0* ALL (AA) off |
| P4 `[ALL,R,ALL]` → `[B,'',ALL,R]` | 1 | 0 ALL→B |
| P5 `[B,ALL,K]` → `[K,ALL,B,ALL]` | 2 | order · 3 ALL on |
| P6 `[B,ALL]` → `[ALL,ALL,B,ALL]` | 2 | 0 ALL on · 3 ALL on (`units.ts` named 1) |
| P7 `[K,ALL,R,ALL]` → `[R,ALL]` | 2 | 0* K off · 3* ALL off |
| P8 `[R,'',B]` → `[R,B]` | 1 | order |
| P11 a list swapped on a row that also moved | 2 | rows' order · the list's order, at the later row |
| S1 D4308: seat to another seat; S2 holder off, K on the extras | 2 | R off · K on |
| S3 record 8: a sim's two seats become a passenger list | 3 | front* R off · passenger 0 B on · order (the empty rear seat gone; not reachable) |
| I1 record 5: input row, no id, `R+[B]` → `B+[K]` | 1 (was 3) | name box* R off + extra 0 K on |
| M1 record 4: a`[R]` b`[B]` c`[ALL]` d`[R]` → `[ALL] [ALL] [] []` | 4 | a R→ALL · ALL c→b · B off · d R off. Back: a R on · ALL a→c · b ALL→B · d R on |
| M2 the same, d unchanged | 3 | ALL c→a · a R off · b B→ALL |
| M3 a`[ALL]` b`[AA]` c`[AA,ALL]` d`[]` → `[R] [B] [K] [ALL,AA]` | 5 | a ALL→R · AA b→d · b B on · c AA→K · ALL c→d. Back: ALL d→a · a R off · b B→AA · AA d→c · c K off + ALL on |
| M4 x`[ALL]` y`[R]` z`[B]` → z`[B,ALL]` y`[R,ALL]` x`[]` | 3 | order · ALL x→z · y ALL on |
| M5 b`[ALL,'',ALL]` c`[…]` → b`[ALL,B,AA]`, new row a`['',ALL,B]` | 5 | c removed · a added · b2 ALL→a · b1 B on · b2 AA on |
| M6 Opus's five rows (reads, 4a) | 8 | rows' order and 7 people lines, checked by the count |
| M7 K leaves a removed row for a kept row's first cell | 2 | removed · K a:2.1.0* → a:2.1.0 |
| M8 the same where R has just left that cell | 3 | removed · K moves in · R off |
| M9 `[R] [B] [K] [ALL]` → `[ALL] [ALL] [ALL,K] []` | 3 | R→ALL · B→ALL · ALL d→c |
| M10 ALL on old, f → on new, g | 3 | removed · added · ALL f→g |
| Q1 sim seat replaced; Q2 desk → sim, rows moved too | 2 · 3 | the later row's address, item, jump and keys |
| L1 `08:10, 08:20` → `08:20, 08:20` | 1 | 08:10→08:20 |
| L2 D4309: `V, RU 07:00, S` → `S, V, RU 06:50`; L3 `A,C,B` → `B,C,X` | 2 | order · RU 07:00→06:50; order · A→X |
| L4 `A,B` → `B,C`; L5 `V, RU 07:00` → `RU 06:50, V` | 2 | one removed · one added (question 2) |
| L6 `A,A,A,B,A,A` → `A,A,B,A,B,A,B` | 2 | A→B · B added |
| L7 `A,B,A,B,A,B,A` → `B,A,B,B,A,B,B,B,B` | 4 | A→B twice · B added twice |
| L8 `A,B,B,C,A` → `B,B,D,B`; L9 `B,C,C,D,C` → `A,B,C,A` | 3 · 4 | A removed, A→D, C→B · A added, two C removed, D→A |
| L10 in-times and traffic both reordered; L11 `P,Q,K` → `K,X,Y` | 2 · 4 | one order each · two removed, two added |
| N1 record 1: `First, Last, First` → `Last, First` retyped; N11 blanks | 1 (was 2) | 0* First removed |
| N2 record 7: swapped, one retyped | 1 | order, each day's own words |
| N3 `A, A2` → `A, A`; N6 `C,C` → `A,C`; N7 `A,B` → `B,B` | 1 | the one place that changed |
| N4 two notes' words exchanged by typing | 1 (was 2) | order |
| N5 `B, A` → `A`, by deleting B or by deleting A and retyping B | 1 (was 2) | 0* B removed |
| N8 `First` deleted, `Other` typed there | 1 (was 2) | First→Other (question 1) |
| N9 `Drop, Old` → `New`, Old's id kept | 2 | 0* Drop removed · Old→New |
| N10 `P,X,Q,X` → `Q,X` | 2 | 0* P removed · 3* X removed |
| G1 record 3: two rows at 08:00 swapped, both to 09:00 | 3 (was 2) | order · two times |
| G2 retimed past its neighbour; G8 beside a removed row; G9 beside a programme swap | 1 · 2 · 2 | the time · + removed · + programme order |
| G3 G retimed to H's 09:00, dragged below, Sort pressed | 1 | the time |
| G4 the same before Sort; G6 by hand on the earlier day | 2 | order · the time |
| G5, G13 equal or no starts, swapped; G7 with one END changed | 1 · 2 | order · + the end time |
| G10 input row becomes ALL AVAIL, three rows; G11 two rows | 1 (was 2; 1 and 2) | K→AA |
| G12 and retimed; G14 beside a hand swap of two others | 2 (was 2 and 3; 2) | the time · K→AA; order of those two · K→AA |
| X1 two sim rows split between kinds | 0, back 1 | the stored comparison's own |

## 4. Tests to write first
1. The table, both ways, each comparing **whole** lines: item, boxes, jump, keys. It caught all 25 deliberate breaks, those of the reads that move a number among them (L6–L8, N3,
   N5–N7, G7–G9, G14, M5, M6, M9), and the wrong desk or sim item (S2, Q1, Q2). The 120 tests of today miss 10 of the 25.
2. A count written apart from the code, on seeded random days: number, both ways, never 0, the naming, "adds up".
3. Every row id renamed: the same lines. Every note's id replaced: the same number. A whole wave added: no key twice.
4. Two tests change their answer (D4303): deleting a note and typing another in its place was 2, now 1 (question 1); the notes' order box held ids, now holds words. The other 118 pass as they are.

## 5. In `units.ts`
**Goes:** `matchInOrder` with its two modes; `onlyIn`; the bodies of `waveLines` and `writtenNotes`; in `people`, the three-pass block, `emit`, `pair` and `used`; `reserveReplacements`; `retimed`.
**Comes:** `match`, `pairOff`, `replaced` (117 lines; a file of their own, `listmatch.ts`, with a line in `file-map.md`), one small caller each. 514 lines become about 430.
**Stays:** `aspectOf`, `wholeRows`, `unitsOf`, the other lists in `listOrders`, `Unit`, everything in `canonical.ts`.

## 6. Exact new words
**design.md §2.1 rule 2**, from "new for the day's written notes": "**new for the day's written notes**, which today compare by position and so read 2 for a swap: they are matched by their
words, as a wave's lines are (§2.2a); a hidden id never moves the number. On the Ground Programme see §2.2b." **Add to rule 2:** "A crew list that differs only by an empty box counts 1, as its order."
**§2.1, a new last line:** "The number is the same both ways wherever the stored comparison is; where that is one-sided (rows split between sim kinds) the stored comparison wins."
**§2.2a, step 1:** "Lines that read the same are matched first, in order: the longest run, and of several the one that leaves the fewest lines." **Step 6 goes** (now in step 1). **New step 6:** "The day's
written notes follow the same steps: a changed note is its 'what', a note added or removed counts 1."
**§2.2b, whole:** "**Cells.** An arrival names its cell on the later day; a departure from a list, or from a cell the later day no longer has, its cell on the earlier day, marked `was`; a seat still there its live
address. No line names a cell that reads the same on both days. **The same name on several rows.** A move between two rows that stay comes first, then a move with an added or removed row; then the most
replacements possible. Which of several equal copies is named is steady and free of hidden ids, and nothing more is promised. **Written notes.** Matched by their words; retyped in the same words, a note counts nothing. **The
Ground Programme.** Only rows drawn there on both days are compared. If the day's by-hand flag is on on either day, a new order counts 1. If not, it counts 1 only where two rows changed places though their starts were
equal on both days; otherwise the times say it (D4165). **An input's row** is one list of people, with or without a hidden id."
**§2.3, the boxes:** "`boxes: [{addr, from, to, was?}]`; `was` marks an address of the earlier day. Two boxes of one line may share an `addr`: tell them apart by `addr` and `was` together, and never paint or jump to a `was` box."
**§2.4, first list:** after "two written notes swapped 1" add "· their words exchanged by typing 1 · one of two equal notes removed and the other retyped 1 · two Ground rows level on both days swapped and both retimed 3".
**build-plan.md §Step 1:** "§2.4's fourteen worked numbers" → "every worked number of §2.4's first list"; "one out + one in on one item = 1, seat and list" → "one out + one in on one place = 1, a seat or a list; on two places
of one item = 2 (D4308)"; "Written notes paired by id: swap = 1 (order); one reworded = 1; one added = 1" → "Written notes matched by their words: swap = 1 (order), by dragging or by typing; one reworded = 1; one added = 1".

## 7. What step 2 needs of this shape
- `people` is two halves: each place's list becomes "left" and "came" events; one body pairs events into lines. An input with no row hands in its events (place `iu:<id>`, a list, "stays" if the input is on both
  days), and both kinds are paired in **one** call. Never twice, or a move from a filed input to a seat reads 2. *Not run.*
- A person's line gets `kind`: `move` (one name, two places), `replace` (two names), `in`, `out` — read off the pair, never worked out again.

## 8. Questions for him
1. **A note deleted and a different one typed in its place: 1 change or 2?** Tuesday reads "Low cloud"; Hex deletes it and types "Bird state high". Recommended: **1**, "Low cloud → Bird state high", as if typed over: the page is the same, and it is 1 today.
2. **An in-time retimed past its neighbour, then Auto sort: 2 or 1?** VL 06:00 above RU 07:00; VL goes to 07:30 and the list is sorted. Recommended: **2**, as designed ("VL 06:00" removed, "VL 07:30" added): lines have no identity, so 1 would also say "VL 06:00 →
   RU 07:30" when one line is deleted and another added (D4210), and would hide the drag in L5. If he says 1, one line of `match` changes (run: L4, L5, L9, L11 become 1, 1, 3, 2).
3. **Which ALL is said to have moved, when several could have (M1)?** Recommended: any steady choice; the number is the same.

## 9. Least sure of
- **P4.** One line is the fewest and names only a changed cell, but Ranger also stands on the other side of the ALL that stayed, and no line says so. The two musts leave no other answer at 1.
- **G3.** Pressing Sort takes the count from 2 to 1 with nothing moving on screen. The published day cannot show the drag, so I kept the host's rule.
- **Notes' history.** A note reworded into another note's words (N5) has no line of its own, so its edit is found only in the history.
- The random days are small (at most seven people out and nine in). The fuller days were timed, compared both ways, not counted apart.
