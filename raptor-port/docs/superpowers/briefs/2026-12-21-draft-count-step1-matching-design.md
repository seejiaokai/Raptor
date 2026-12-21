# [DRAFT-COUNT-HANDOVER] step 1 — how the unit function matches: the design (fresh Fable, effort high; chat 510, 22 Dec 26)

For Opus to build, after one challenge by Astra and a fresh Opus. Answers `2026-12-21-draft-count-step1-rethink-brief.md`. Nothing in `src` was
touched. Every number and line below was run on a prototype wired into the engine, both ways, unless marked **not run**. Scripts and outputs:
`D:/raptor-work/510/fable/` (`match.mjs` is the matching, `brute.mjs` the independent minimums, `cases-out.txt` the table as run).

## 0. The cause
Each list entry had several identities at once — its hidden id, its cell, its words, its place in the order — and each fix round re-ranked them for
one case: "same cell first" broke a list that closes up, "longest match first" then named a cell nobody touched, notes took ids first and words
second. And there was no stated definition of "the fewest lines" to test against: the tests' own counters copied the code's rule, and their shared
comparison dropped item, jump and keys. So each fix was checked against its own example only.

## 1. What must hold, and what need not
**Must (each is a test in §4):** (1) the number equals an independent brute-force minimum written from his rulings; (2) the same number both ways;
(3) nothing — number or line — changes when every hidden id of rows and notes is renamed; (4) no units exactly when no stored entry; (5) a person's
line never names a cell that reads the same on both days; (6) every line is true: replayed on the earlier day it gives the later day.
**Need not hold, and is not promised:** which of two equal copies is named beyond (5) — the "earliest row first" tie rule is dropped as a promise (no
person can see which of two ALLs moved; it cost two rounds; lines stay steady because rows are always walked in the day's stored order, top to
bottom, never by id — the prototype still tries later rows first for staying behind, so today's two tests of equal moves pass as they are: a habit,
not a promise); the reverse comparison's lines being the exact mirror (121 of 30,000 random days differ, same number); the order units come
out in; the same number both ways where the stored comparison itself holds a row-order entry one way only (sim rows split between kinds, an
input's row entering or leaving the Common Programme) — there the stored comparison wins.

## 2. The rules
### 2.1 One body, `matchList(a, b, kind)`: people on one place, a wave's in-time lines, its traffic lines, the day's written notes
An entry is a value (a person's token; a line's or note's words) and a cell (a list cell's row-anchored key; for lines and notes its position).
Written notes are matched by their words exactly as a wave's lines are: a note's hidden id names the unit's item and nothing else.
- **M1 In order.** Match the entries both days share by the longest in-order match (today's `matchInOrder`, kept). Ties: for lines and notes the
  match leaving the fewest lines (an old and a new line in the same gap are one changed line); then the most pairs in the same cell.
- **M2 Reordered?** People: yes only if M1 could not take every shared copy. Lines and notes: also if a new order reads FEWER lines:
  number = min(lines by M1, 1 + longer list − copies shared); a tie stays without an order line. A reordered list counts 1 order line.
- **M3 Who survives.** Not reordered: M1's pairs — except, for people, when M1 would leave unmatched a person standing in the same cell on both
  days. Then, and whenever the list is reordered: the same value in the same cell first; then the longest in-order match of the rest, read between
  those; then the copies still shared, in order. (So (5) holds always; a list that only closed up or opened out is still read in order.)
- **M4 What is left.** Lines and notes, not reordered: inside each gap an old and a new line pair in order, each pair one changed line; the rest are
  added or removed. Reordered: what is left pairs one for one in order. People: what is left goes to §2.2.
A place whose cells differ only by a blank cell still counts 1, shown as an order line, so (4) holds (as today).

### 2.2 People across the day: `pairPeople(places)` — one body for seats and lists, with or without a row
A place is `{ key, list, kept, was: cells, now: cells }`; `kept` = its row is on both days. Departures are walked in the earlier day's order, arrivals
in the later day's. **The number is the fewest lines of any true account** made of: a move (one person out of one place into another, at least one
end on a surviving row), a replacement (one out, a different one in, the same surviving place), an out, an in; people on added or removed rows who
are in no move belong to their row's line; **a move is always a move** — no account may leave a departure and an arrival of the same person both
outside a move, except a copy on a removed row set against a copy on an added row, which those two rows' lines already say.
- **P1** Per person, count `ko, ro` (departures from surviving / removed rows) and `kn, an` (arrivals on surviving / added rows). At most
  `max(0, ko − kn − max(0, an − ro))` of his copies can stay behind on surviving rows, and likewise `max(0, kn − ko − max(0, ro − an))` arrivals.
- **P2 The search (it stays).** Choose which copies stay behind so that the most replacements form at once: one unit of flow per replacement, from
  departing person, through the shared place, to arriving person, within P1's limits (today's `reserveReplacements`, its limit mended as P1). No
  simpler rule gives the same number: two placeholders can compete for one newcomer and a greedy pick loses a line (A1.5; 774 of 30,000 random
  days wrong without it). A person can still predict it: "the copy whose place gets a newcomer is the one replaced; the others moved."
  Its time is bounded by (people who left or came on surviving rows)² steps and it ran in 15 ms on 400 lists of 4 all re-crewed; no cut-off.
- **P3 Moves.** Copies not held by P2 pair with the same person's arrivals in order: two surviving rows first, then one surviving end.
- **P4 Replacements.** What is left on one surviving place pairs one for one: the same cell first, then in order. **P5** The rest: out, in.

### 2.3 Which cell a line names
An arrival: its cell on the later day. A departure from a list: its cell on the EARLIER day, marked `was` (the list may have closed up). A departure
from a seat: the live address if that seat is still there, else the earlier one with `was` (row gone, or the cell gone though the row stays). A
replacement in one cell is ONE box, `from → to`, live. A removed note: its earlier `dn:` address with `was`. A box is identified by address AND
`was`: one line may carry both (F4). An order box holds each day's own values (people's tokens, lines' or notes' words), never an id.

### 2.4 The Ground Programme's order line (the host's rule, mended)
The stored entry `mov:<day>.ground` is kept as a line unless EVERY pair of surviving rows that changed places is explained by its start times:
the pair's time relation (earlier / equal / later; no time = last) differs between the two days, and on each day the pair is drawn as that day's
times allow. So: tied on both days and swapped — the line stands (R3); retimed past a neighbour — no line; a hand order against the times undone
by Sort — the line stands. **The hand-order flag is not read.** The host's rule ("no hand order on either day") is wrong in one case, run through
the app's own mover: retime a row past its neighbour (1), drag a row and drag it back — the day looks the same and reads 2, because the flag is
now set. That breaks D109's "a move put back is nothing"; its reverse is Opus's case of a hand-ordered list already in time order (Q1).
Rows not in both drawn lists (an input's row on the Common Programme): the stored entry stands, as today.

### 2.5 An input's row with no hidden id
In the units only: a ground row with `src`, not `kept`, and no id is named by its position, as the stored comparison already pairs such rows, so its
name box and the people under it are one list (R5). A local set in `units.ts`; `canonical.ts inputRowIds` and the stored comparison do not move.

## 3. The worked table — every case of the record and the reads (number the same both ways in every row; R Ranger, B Blade, P Pike, AA ALL AVAIL; c2 = cell 2; * = earlier day's cell)
| Case | Earlier → later | N | Lines → | Lines ← |
|---|---|---|---|---|
| R1, A2.1, O1 | notes [First, Last, First] → [Last, First retyped] | 1 (built 2) | note removed dn0* | note added dn0 |
| R7 | notes [First, Last] → [Last, First retyped] | 1 | order, box = each day's words | mirror |
| Fable notes | [A, B] → [B, A], by retyping or by dragging | 1 (built 2 retyped) | order | mirror |
| F1b | notes [A, A2] → [A, A] (swapped, one retyped) | 1 | dn1 A2 → A | dn1 A → A2 |
| O4a notes | [B, A] → [A], whichever note's id survives | 1 (built 2 or 1 by id) | removed dn0* B | added dn0 B |
| O4a notes | [C, C] → [A, C]; [A, B] → [B, B] | 1; 1 | dn0 C → A; dn0 A → B | mirror |
| R2 | list [ALL, AA, ALL, R] → [B, R, ALL, AA] | 2 | order; c0 ALL → B, one box | order; c0 B → ALL |
| A2.2 | [AA, R, AA, B] → [blank, B, AA, R] | 2 | order; AA out c0* | order; AA in c0 |
| A2.2b | [ALL, R, ALL] → [B, blank, ALL, R] | 1 | c0 ALL → B | mirror |
| O2 | [B, ALL, P] → [P, ALL, B, ALL] | 2 | order; ALL in c3 | order; ALL out c3* |
| O spec 2 | [B, ALL] → [ALL, ALL, B, ALL] | 2 | ALL in c0; ALL in c3 (not c1) | out c0*, c3* |
| O4b | [ALL, B] → [B, AA, B] | 2 | c0 ALL → B; AA in c1 | c0 B → ALL; AA out c1* |
| new | [ALL, R, ALL, ALL, B] → [R, ALL, ALL, B] | 1 | ALL out c0* | ALL in c0 |
| R4 | rows a[R] b[B] c[ALL] d[R] → a[ALL] b[ALL] c[] d[] | 4 | ALL c → b; a R → ALL; B out b*; R out d* | ALL a → c; b ALL → B; R in a; R in d |
| R4b | the same, d unchanged | 3 | ALL c → a; b B → ALL; R out a* | mirror |
| A1.5 | a[ALL] b[AA] c[AA, ALL] d[] → a[R] b[B] c[P] d[ALL, AA] | 5 | AA b → d; ALL c → d; a ALL → R; c AA → P; B in b | ALL d → a; AA d → c; b B → AA; c P → ALL; R out a* |
| F1c | x[ALL] y[R] z[B] → z[B, ALL] y[R, ALL] x[] | 3 | row order; ALL x → z, the later day's first row; ALL in y | row order; ALL z → x; ALL out y* |
| O4a | "one held departure a placeholder is not enough" (its five rows) | 8 | order, 2 moves, 3 replacements, 2 outs | 8 |
| O4a | b[ALL, –, ALL] c[–, ALL, R] → b[ALL, B, AA], new a[–, ALL, B] (c removed) | 4 (built 5, Q2) | c removed; a added; b c2 ALL → AA; B in b c1 | mirror |
| F4 | gone[P] kept[] → kept[P] | 2 | row removed; P: `a:2.0.0`* → `a:2.0.0` | row added; P back |
| A2 spec | Ground rows stored 10:00, 08:00, 12:00; ALL on the first two → on the third | 2 | ALL from the first STORED row → third; ALL out second | mirror |
| R5 | input row, no id: name R, under it B → name B, under it P | 1 (built 3) | R out `g:2.0`*, P in `g:2.0.x0`, one line | P out `x0`*, R in |
| R8 | sim row seats R, B → passenger list [P] | 3 | R out p*; B out w*; P in pax0 | P out pax0*; R in p; B in w |
| F1a | lines [A,A,A,B,A,A] → [A,A,B,A,B,A,B]; [A,B,A,B,A,B,A] → [B,A,B,B,A,B,B,B,B] | 2; 4 | +B, A → B; +B, +B, A → B, A → B | mirror |
| O4a, O4b | [A,B,B,C,A] → [B,B,D,B]; [B,C,C,D,C] → [A,B,C,A] | 3; 4 | −A, C → D, A → B; +A, −C, D → A, −C | mirror |
| O spec 3 | [V, RU 07:00] → [RU 06:50, V] | 2 | +RU 06:50; −RU 07:00 (a tie, no order line: Q3) | mirror |
| new | [VL 0700, RU 0710, SP 0720, D] → [D, VL 0705, RU 0715, SP 0725] | 4 (built 6) | order; VL, RU, SP each old → new | mirror |
| new | D4309's case, both others retimed: [V 1, RU 07:00, S] → [S, V 2, RU 06:50]; [A,A,B] → [B,C,C] | 3; 3 (built 4; 4) | order; V 1 → V 2; RU → RU | mirror |
| R3, O3b | Ground: two rows tied on both days, swapped, both retimed | 3 (built 2) | two times; order | mirror |
| F2, O3 | G 08:00, H 09:00 → H, G both 09:00 | 1 | G's time | mirror |
| O4a | tied rows swapped, one END changed; a row removed above a retime; a retime beside a reordered programme | 2; 2; 2 | end + order; time + row removed; time + programme order | mirror |
| O spec 1 | hand-ordered list already in time order, a row retimed, sorted | 1 (built 2, Q1) | the time | mirror |
| new | retime past a neighbour, then a row dragged and dragged back (the app's mover) | 1 (built 2) | the time | mirror |
Unchanged from today's tests: `[08:10,08:20] → [08:20,08:20]` 1; `[A,B] → [B,C]` 2; `[V,R,S] → [S,V,R2]` 2; all of §2.4's other worked numbers.
113 of the 120 existing tests pass against the prototype as they stand. The seven that do not are five tests; three change a NUMBER and go in the
closing report (D4303): a note with an id beside one without, words differing, 2 → 1 (ids no longer match notes); the Ground retime with the hand
flag on the earlier day, 2 → 1 (Q1); the direct line count, whose own counter held the old rule. Two change lines only: the notes' order box
(words, not ids) and `[X,A,Y,B,Z,C] → [B,A,y,x,C,z]` (what is left now pairs in order: X → y, Y → x, Z → z).

## 4. The tests to write first (red before the build unless marked safeguard)
1. **Lines and notes against `fewestLines`** (every mapping of old lines to new, 1 for a new order): every pair up to 4 lines over 3 words (14,641) and
   seeded lists up to 7 lines; replaces `directLineCount`. With F1a's two pairs and `[A,B,B,C,A] → [B,B,D,B]` = 3 by name (the edit weight).
2. **People on one list**: the order line exactly when no in-order pairing of the shared copies exists; (5) on 40,000 seeded pairs with placeholders
   repeated and blanks; the table's list rows with whole boxes.
3. **People across the day against `fewestPeople`** (every account of §2.2): seeded days of seats and lists, two placeholders and names, rows
   added and removed; both ways; hidden ids renamed. Replaces `minimum`, which knew no added or removed row.
4. **Every line true (6)** on the same days: each box names a cell that held, or holds, that person; each departure and arrival said once.
5. **The table's rows**, each with its whole units: item, aspect, kind, boxes, jump, keys — the shared `check` no longer drops the last three.
6. **Desks and sims whole** (record row 6): holder replaced; extra out; sim seat replaced; passenger out; extra in; a move into each; the same on a
   row that also moved. Then break the code as the readers did (item wrong, no jump, no keys on desk and sim lines) and see each test fail.
7. **Notes are id-free**: the same two days reached by retyping, by dragging and with every note id renamed give identical units; R1, R7, F1b,
   Opus's three pairs. 8. **Hidden ids renamed** on seeded mixed days: identical boxes (safeguard for rows, red for notes).
9. **Ground**: R3, O3b, F2, the end-time pair, a row removed above a retime, another list's order kept beside a dropped Ground line, an input's row
   for ALL beside a Ground reorder, drag-and-back = 1, a hand order against the times then Sort = order. The rule gives the same answer both ways.
10. **Opus's other uncaught breaks**: F1c (arrivals in the later day's order); the removed-and-added-rows row (4); the five-row "one held departure"
    day both ways (8); `[ALL,B] → [B,AA,B]`; a people-order line on a row that also moved (box and jump on the LATER day's row); a whole added wave's
    keys not doubled; a row both retimed and turned into ALL AVAIL. 11. R5 with and without an id, and a `kept` row staying a seat and a list.
12. R8 and F4 (`was`; two boxes, one address). 13. **Safeguards**: `canonicalDiff` byte for byte on the fixed days; neither day changed; (4).

## 5. `units.ts`: what goes, what stays
**Goes:** `onlyIn`; both branches of `waveLines`; all of `writtenNotes` (ids first, the `changedOrder` test, the id order box); in `people` the
two rescue passes after `matchInOrder` and its own reorder flag; in `listOrders` the `retimed` set, the `gman` test and "drop if the others kept
their order"; in `reserveReplacements` the limit `kept − all arrivals` and the early return; `unitsOf`'s collecting of retimed rows.
**Stays:** `aspectOf`, `wholeRows`, `listOrders` but for its Ground block, `unitsOf`'s walk of the stored entries, `matchInOrder` (one more weight:
same-cell pairs first, for M3), the flow search, the two move passes and two replacement passes, the box rules of `emit`.
**New, small:** `matchList` (M1–M4, about 25 lines) used by all three kinds; one `lineUnits` for a wave list and for notes; `pairPeople(places)`
taking places, not days; the Ground test (about 10 lines); the local input-row set. The prototype is 190 lines with its comments.

## 6. What step 2 needs of this shape
`pairPeople` takes places, so an input's people with no row on the schedule join as one more list place and cannot disagree with the rows
(**not run**). A who unit carries `kind: 'move' | 'replace' | 'in' | 'out'`. A box is `{ addr, from, to, was? }`; screens key boxes by address AND
`was`, and never paint or jump to a `was` box — step 2 holds that with F4's day. `unitsOf` works the stored comparison out itself: step 2 calls one
of the two, not both. Each who unit's `keys` are still every cell of both places.

## 7. New sentences for the design and the plan (the stored comparison wins where it is one-sided)
- **`design.md` §2.1 rule 2**, for "As today for rows … by their own `rid`": "Rows and people's lists as today; the Ground Programme's rows as
  §2.2b. The day's written notes are matched by their words, as a wave's lines are (§2.2a); a note's hidden id only names its item. A place whose
  cells differ by a blank cell alone counts 1, shown as an order line."
- **§2.1 rule 3 who**, add: "A person on a removed row and on an added row is said by those two rows' lines. Which of several equal copies a line
  names is not promised, save that it is never one standing in the same cell on both days (§2.2b)."
- **§2.2a steps 5 and 6**, replace with: "5. A list is read as reordered when the lines both lists share cannot all be matched in order, or when
  reading a new order gives fewer lines. Then the order counts 1, the shared lines pair same position first, and what is left pairs one for one in
  order: `[V,R,S]` → `[S,V,R2]` = 2; `[V 1,RU 07:00,S]` → `[S,V 2,RU 06:50]` = 3. On a tie there is no order line: `[A,B]` → `[B,C]` = 2.
  6. A list's number is the smaller of: the fewest lines with the shared lines in order; and 1 + the longer list − the lines shared."
- **§2.2b**, replace its four points with §2.1 M3, §2.2 (the paragraph in bold and P2), §2.3 and §2.4 of this document, and add: "The number is
  the same both ways, except where the stored comparison holds a row-order entry one way only; there it wins. 'The day's order' is the stored order
  of rows, not the order the Ground Programme is drawn in; it only settles which of two equal lines is named."
- **§2.3**: boxes are `{addr, from, to, was?}`; a who unit adds `kind`. **§2.4**: "an in-time line dragged to the top and the three others retimed
  4 · two notes exchanged by retyping 1 · a Ground row retimed past its neighbour 1, two tied rows swapped 1 more."
- **`build-plan.md` §Step 1**: "§2.4's fourteen worked numbers" → "every worked number of §2.4"; "one out + one in on one item = 1, seat and list"
  → "one out + one in on one PLACE = 1 (a seat, or one list); on two places of one item = 2 (D4308)"; "Written notes paired by id" → "Written notes
  matched by words: swap = 1, one reworded = 1, one added = 1, and the same days reached by retyping read the same"; add "the three brute-force
  checks of the matching design, §4 tests 1 to 3".

## 8. Questions for him (his rulings do not settle them; the design is written with the recommendation, the other answer is one line each)
- **Q1** A Ground list arranged by hand, its rows already in time order. One row's start changes and the list is sorted; the row moves to its new
  time. 1 change or 2? **Recommend 1** — he sees only the row at its new time, and it is the same picture as "retime, then drag a row away and
  back", which must not add a change (D109).
- **Q2** He deletes MASS BRIEF (ALL on it), adds SAFETY BRIEF with ALL on it, and on SODB swaps ALL for ALL AVAIL. 3 changes or 4? Run: today's count 4, the built function 4, this design 3. Today: "ALL
  moved from SODB to SAFETY BRIEF" and "ALL AVAIL added". **Recommend 3**: one row removed, one added, one replacement.
- **Q3** A wave has two in-time lines. He drags RU to the top and retimes it. It counts 2 either way; the lines read "RU 07:00 removed, RU 06:50
  added". Should they read "new order" and "RU 07:00 → 06:50"? **Recommend leaving it**: from two versions of the day this cannot be told from
  deleting one line and typing another; pairing by likeness (as the Traffic window's marks do) could be a later job.

## 9. What I am least sure of
- **Q2's rule** changes a number against today's app, in a corner (the same person or placeholder on a removed row, on an added row and leaving a
  surviving one). It follows from "fewest lines"; without it 56 of 30,000 random days read one line more.
- **M3's fallback.** With placeholders repeated on a list that opened out, the copy named is the one that keeps (5), not always the one a person
  would point to (99 of 40,000 heavily repeated random lists). I put (5) first because every reader did.
- **Lines read as reordered when that is fewer** is new: it follows D4309's wording, but no reader asked for it and the built rule reads 6 where
  this reads 4. If he meant "a new order only when unchanged lines changed places", M2's second half is one condition to remove.
- **What is left of a reordered list pairs in order**, not same position first: right for his own D4309 case, not provably best elsewhere.
- **Not run:** anything on screen; the real build; an input with no row as a place; the tests above as vitest files (the checks ran as plain scripts).
