# [DRAFT-COUNT-HANDOVER] step 1 — the matching design to build (host, chat 510, 22 Dec 26; mended after its challenge)

Two fresh helpers redesigned the matching from one brief, blind to each other (D4312): **O** `2026-12-22-draft-count-step1-matching-design-opus.md`,
**F** `2026-12-21-draft-count-step1-matching-design.md`. The host took O as the base with rules from F; Astra ("rethink") and a fresh Opus ("build it with these changes") challenged that
once, blind (`2026-12-22-draft-count-step1-challenge-reads.md`). **This page is the design as mended, and wins over O and F.** Where it is silent, O stands. All of it was run
as a prototype, `D:/raptor-work/510/host/v2/` (made by `combine2.mjs`), unless marked *not run*. Nothing in `src` has changed.

## 1. The cause, on which all agree
One match answered three questions at once — how many lines, was the order changed, which cell to name — and each fix re-ranked it for one reader's case. No definition of the number existed apart
from the code: the tests' own counters copied its rule.

## 2. The rules
**A. One lineup for every list** — a crew place, a wave's in-times, its traffic, the day's written notes — and it is the app's own, built for the traffic marks: `lcsPairs`, `alike` and `likePairs` in
`trafficmarks.ts` (D3279, D3283, D3336). They move, word for word, to a file of their own with no imports, and `trafficmarks.ts` takes them from there.
1. **In order.** The longest run of the same words in the same order; of several, the one leaving the fewest lines.
2. **New order?** Yes only if that run is shorter than the words both days share, copies counted: lines that stayed as they were changed places. It counts 1 for the list, and all its shared words
   stood. "It would read fewer lines" is never a reason (question 1).
3. **An untouched cell stood.** Where a cell reads the same on both days, that copy is the one that stood, and its twin takes over the partner it had. Only naming moves, never a number.
4. **What is left** left or came. A crew list that differs only by an empty box counts 1, as its order line. An empty crew box is no word; an empty line or note is.

**B. Lines and notes.** What is left pairs between the same two standing lines (across the whole list if reordered), as many pairs as there can be, each pair one changed line: a note first with the same hidden
id, then the most alike, in order where none is more alike. So "HELO removed, TANKER 0900 → 0910", never "HELO → TANKER 0910", as the marks beside it say. An id or a likeness only chooses the wording, never the number.

**C. People, across the day.** 1. A search picks which copies of a name wait to be replaced, so that the most replacements form: for each name, at most its departures from rows that stay less all its arrivals, and likewise
for arrivals (O's `replaced`; no set-off, §3). 2. **Moves**, 1 each: between two rows that stay, then with one added or removed row. 3. **Replacements**, 1 each, within one place only (D4308): the same cell first, then in
order. 4. **The rest**, 1 each.

**D. The cell named.** An arrival: its cell on the later day. A departure from a list, or from a cell the later day lacks: its cell on the earlier day, marked `was`. A seat still there: its live address. A replacement in one cell
is one box. For people, lines and notes an order box holds each day's own words, never an id (a rows' order box holds ids, as today). A box is known by its address AND `was`.

**E. The Ground order line.** Look only at rows drawn on the Ground Programme on both days. The line stands unless every two rows that changed places are explained by their start times: their times stand
differently to each other on the two days, and neither day is drawn against its own times. No start is last; 0800 = 08:00. **The by-hand flag is not read**: nobody can see it, and with it a row dragged away and put back
added a change, against D109. So a drag that the new times also allow adds nothing (G4: 1), for the app draws the same picture without a drag when the rows were stored in that order.

**F. An input's row** (one with `src`, not a `kept` one) is one list, with or without a hidden id, in `units.ts` only; `canonical.ts` is not touched. Its people are drawn A to Z, so it has an order line only when
nobody left or came and the stored comparison holds nothing else for it. **[chat 516, asked by the builder; the prototype did neither]** It is an input's row if it is one on EITHER day, as
`inputRowIds` says, or the number differs backwards; "nothing else" means no other entry of that row's own (its times, words, marks): reordered and retimed is 1, the time.

**Must hold:** the same number both ways, save where the stored comparison is itself one-sided, which wins; no hidden id in the number; never 0 beside a stored change; no crew or note line names a cell that reads the same; each
list's lines add up to its difference; the traffic lines agree with the traffic marks. **Not promised:** which of several equal copies is named.

## 3. What was settled between O, F and the challengers
| Case | Number | Why |
|---|---|---|
| Two lines deleted at the top, two typed at the foot: `VL, RU, SP` → `SP, BM, HK` | **4**, no order line (F's rule said 3 with one) | D4210, D4197; nobody moved a line. Both challengers |
| Last in-time dragged to the top, BOTH others retimed | **4** (F 3) | the same two pictures as above, told apart by nothing: question 1 |
| MASS BRIEF deleted, SAFETY BRIEF added, the same name on both and replaced on SODB | **4**, as today (F's set-off 3) | D109: he left SODB and stands at SAFETY, a move; D4308 counts a replacement only "if neither person moves elsewhere" |
| A Ground row by hand, retimed, sorted; a row dragged and put back | **1** (O 2) | D109, rule E |
| An input's row becomes ALL AVAIL and leaves the Ground list | **1** | nobody reordered it; the same both ways |
| `Low cloud` deleted, `Crew bus 0700` → `0710` | **2**: one removed, one reworded | what was done |
| Input `[Ranger, Blade]` → `[Blade, Ranger, Pike]` | **1** | the order there is never drawn |
O's §3 table stands otherwise, L8 and L9 with the same numbers and other pairs.

## 4. What was run
**The random days of O, of this page's first version, and of the hosts' probes were nearly empty:** their generator overflowed and repeated, 324 different pairs in 12,005. Found by both challengers. Read no count of pairs in O, F's
probe or earlier records as evidence; F's `check-core.mjs` used a sound one. With a sound generator, on this design:
| Check | Result |
|---|---|
| Against a count written apart from the code, both ways, ids renamed, naming, adding up (seeds 510, 2212; Ground alone, seed 5) | 83,370 different pairs, 0 faults |
| Traffic lines beside the app's own marks | 32,434 different lists; every one of the 30,358 not reordered agrees |
| Both challengers' examples | 14 of 14, both ways |
| O's 65 cases | 61 as frozen; L8, L9 (pairs), G4, G6 (rule E) differ as said |
| The project's 120 tests | 114 pass; the 6 others are §5's four |
*Not run:* a typecheck, real vitest, the app, speed on a full day of this version, step 2. The apart count of rule E and rule F was written by the host.

## 5. Tests
**First, red before the build:** O's §3 table with §3 above, both ways, comparing each line WHOLE — item, aspect, boxes, jump, keys together, sorted only as whole lines (the readers swapped two lines' jumps and the table still
passed); the count written apart from the code, on days from a source that cannot overflow, asserting how many DIFFERENT pairs it ran, with jets and sim passengers; the four-word exhaustive line test kept; the traffic lines beside
`trStep`; crew `[Ranger, Blade, Pike]` → `[Pike, ALL, ALL AVAIL]` = 2 (longest run first); by hand H 09:00 above G 08:00 → G 09:00 above H 09:00 = 2 both ways (each half of rule E); a row dragged and put back; an input's row leaving the
Ground list, with and without a retime; every row of §3. Then the deliberate breaks of O and F that still have code to break, each seen to fail. `trafficmarks.test.ts` passes untouched.
**Four tests change (D4303).** A NUMBER: (a) a note with an id beside one without, other words, 2 → 1 — today's count, and the page reads as if typed over; (b) a Ground row retimed past its neighbour where the earlier day was arranged by hand,
2 → 1 (D109), two variants. LINES only: (c) the notes' order box holds words, not ids; (d) `X,A,Y,B,Z,C` → `B,A,y,x,C,z` pairs in order, two variants. Every other test passes as it stands.

## 6. In `units.ts`, and for step 2
As O §5, with `match` on the shared lineup and one `pairLines`. A who line carries `kind: 'move' | 'replace' | 'in' | 'out'`.
**Step 2** (*not run*): `pairPeople` takes places, not days. An input's people are ONE place under the input's id on both days, row or no row, and its `g:` cells are never handed in as well, or a landed input's two people read as two moves (D114).
An input with no row compares who is on it, not the order they joined. An order line that survives rule E is never folded into an input's item again (`groundOrderMovedOnlyBy`).
**Texts:** O §6, except: §2.2a step 1 "…the app's own lineup for the traffic marks", step 2 "…pair one for one, the most alike first (D3283), in order where none is more alike", step 5 "…what is left over pairs the same way across the list",
its line on notes as step 7; §2.2b's Ground and input sentences as rules E and F here.

## 7. Question 1, answered: C (D4313, 22 Dec 26) — wave lines only, never notes or crew
**D4313 is replaced by D4470, that by D4530 and that by D4531 (24 Dec 26), which restates it whole with his later answers; a line's own number is D4471. Where this page differs, they win.**
Wave 1 has VL 06:00, RU 07:00, ST 08:00. ST goes to the top and both others are retimed: **3**. VL and RU deleted, BM and HK typed under ST: **4**. The rows of §3 that said 4 for the first give 3; the second stays 4.
**How: `2026-12-22-draft-count-step1-known-lines-design.md` §2 (a fresh Fable), which wins.** This page first asked "just once on each day" of the wording test too; a blind reader showed that D4313 asks it of the formation test only, so `TANKER 0900, TANKER 1000, HELO 1100` → `HELO 1100, TANKER 0910, TANKER 1010` is **3**, not 4.
In short: lines that read the same stood, copies counted; of the rest, lines with the same words without their clock times are retimed, copies counted; then, in-times only, two lines naming the same formations where one such line is left on each day. Copies are taken so that the list keeps its order if any way does; only if none does is it a new order.
**Readings (the agent's).** A clock goes with its H or L; where it stood in the line, and the spaces it leaves, do not matter; other marks do (`0600H: X` and `0610 X` differ by a colon). A decimal (`121.500`) and a level after `FL` are no clock; nor are feet, nor either number of a range (`500 FT`, `FL100-250`, `500-1000 FT`, `A100-250`; D4314); a number with none of FT, FL and A (`BLOCK 150-200`) is read as the app's reader reads it.
A line that is only a time is known by having no other words; an EMPTY line is nobody's line. A formation goes by its row where both days have it, by its callsign where the row is new or gone; "exactly one line for it" is asked of the set of formations a line names.
What lies above a line known again and what lies below it are two places: `VL 06:00, RU 07:00` → `RU 07:30, BM 08:00` is **3** (it was 2).
**So a traffic list without a new order can name more removed lines than the Traffic window draws dots:** `HELO 0810, TANKER 0900` → `JET 1000, HELO 0800` is 3 (HELO retimed, TANKER removed, JET added) where the window colours two lines. The coloured lines are always the same. It follows from D4313 (which line is which) and D3283 (the marks stay as built); to be told to him.
**Tests whose expected value D4313 changed (D4303):** T2, his case, 4 → 3; L5 `V, RU 07:00` → `RU 06:50, V`, the pairs only (order and time, still 2); T5 backwards, the pairs only (still 2); the traffic lines beside the marks, narrowed as above (new orders 419 → 733).

**To tell him:** a note deleted and another typed in its place is 1, as today; a drag the new times also allow adds nothing; an in-time dragged AND retimed on a two-line list is 2, a new order and a new time (D4313); which of several ALLs moved is not promised.

## 8. The score (D4122, D4125) — finds the host reproduced / of those, found alone / tokens
Challenge: Astra 4 / 1 (the traffic marks), 12,571 out; Opus 6 / 4 (longest run first, G4 against itself, the input row's order, the halves of rule E), 329,410. Taken without the host running them: Astra's swapped jumps in the table, its two step 2 points;
Opus's one place for an input, its dead breaks. Not taken: Astra's order line for a drag into a tie (rule E says why).
Design: Opus 411,865, its base stands; Fable 222,232, one of its three counting rules stands (Ground). Both missed the empty random days, and so did the host.
