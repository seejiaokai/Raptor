# [DRAFT-COUNT-HANDOVER] step 1 — the matching design to build (host, chat 510, 22 Dec 26)

Two fresh helpers redesigned the matching from one brief, blind to each other (D4312): **O** `2026-12-22-draft-count-step1-matching-design-opus.md`,
**F** `2026-12-21-draft-count-step1-matching-design.md`. This page takes O as the base, with three counting rules and two smaller points from F. It is the design
to challenge and then to build. Where it is silent, O stands; where it differs from either, it wins. Everything here was run as a prototype unless marked *not run*.
Nothing in `src` has changed.

## 1. The cause, on which both agree
One match answered three questions at once — how many lines, was the order changed, which cell to name — and each fix re-ranked it for one reader's case. No definition of "the
fewest lines" existed apart from the code: the tests' own counters copied its rule. The shape holds: each number is a fewest-lines count.

## 2. The rules
**A. One body, `match(before, after)`,** for a crew place, a wave's in-times, its traffic and the day's written notes. It sees words and cells only.
1. **In order.** Take the longest run of the same words in the same order; of several, the one leaving the fewest lines, a gap costing its longer side.
2. **New order?** Yes if that run is shorter than the words both days share, copies counted. **For lines and notes, also yes if it reads fewer lines** (F): 1 + the longer list − the
   shared words is less than the lines in order. A tie has no order line. A reordered list counts 1 for its order, and all its shared words stood.
3. **An untouched cell stood.** Where a cell reads the same on both days, that copy is the one that stood, and its twin takes over the partner it had. Only naming moves, never a number.
4. **What is left** left or came. A crew list that differs only by an empty box counts 1, as its order line. An empty crew box is no word; an empty line or note is.

**B. Lines and notes.** What is left pairs one for one between the same two standing lines (across the whole list if reordered): for a note, first the same hidden id; then in order.
O's "same position first" goes: on a list dragged and retimed it pairs unlike lines. The id only chooses a note's wording — "Crew bus 0700 → 0710" beside "Low cloud removed", not
"Low cloud → Crew bus 0710" — and never the number.

**C. People, across the day.**
1. **Which copies wait to be replaced.** For each name, count the copies that left and came on rows that stay (`ko`, `kn`) and on removed and added rows (`ro`, `an`). At most
   `ko − kn − max(0, an − ro)` departures and `kn − ko − max(0, ro − an)` arrivals can wait (never below 0). A search picks them so that the most replacements form.
   **The set-off** (F): a copy on a removed row and one on an added row cancel first, since those two rows' own lines say them (question 1).
2. **Moves**, 1 each: between two rows that stay, then with one added or removed row.
3. **Replacements**, 1 each, within one place only (D4308): the same cell first, then in order. 4. **The rest**, 1 each.

**D. The cell named.** An arrival: its cell on the later day. A departure from a list, or from a cell the later day lacks: its cell on the earlier day, marked `was`. A seat still there: its
live address. A replacement in one cell is one box. An order box holds each day's own words, never an id. A box is known by its address AND `was`.

**E. The Ground order line.** Look only at rows drawn on the Ground Programme on both days (O). The line stands unless every two rows that changed places are explained by their start times:
their times stand differently to each other on the two days, and neither day is drawn against its own times (F). No start is last; 0800 = 08:00. **The by-hand flag is not read:** nobody can see it,
and with it a row dragged away and put back added a change, against D109 ("a move put back is nothing"). This replaces the host's rule in the fix record.

**F. An input's row with no hidden id** is one list, in `units.ts` only. `canonical.ts` is not touched.

**Must hold:** the fewest lines; the same number both ways, save where the stored comparison is itself one-sided, which wins; no hidden id in the number; never 0 beside a stored change; no crew or note line
names a cell that reads the same; each list's lines add up to its difference. **Not promised:** "earliest row first", or which of several equal copies is named.

**Why the search stays:** without it 774 of F's 30,000 random days, and with O's two simpler rules 4,926 and 276 of 40,000, read too many lines.

## 3. Where the two differed, and what was chosen
| Case | O | F | Chosen, and why |
|---|---|---|---|
| Last in-time dragged to the top, both others retimed: `V 1, RU 07:00, S` → `S, V 2, RU 06:50` | 4 | 3 | **3**: 1 for the order, 1 a changed line, in D4309's own words |
| `P, Q, K` → `K, X, Y` | 4 | 3 | **3**, the same rule |
| A row deleted, another added with the same name on it, that name replaced on a third row (O's M5 is one) | 1 more | — | **F's**, subject to question 1 |
| A Ground row by hand, retimed, sorted; a row dragged and put back | 2 | 1 | **1**, D109 |
| An input's row becomes ALL AVAIL and leaves the Ground list | 1 | 2, or 1 one way | **1**: nobody reordered it, and it is the same both ways |
| Notes `'', C, C, B, C` → `'', B, C`: the line's cell | a changed one | cell 2, which reads C on both days | **O's** |
| Note `Drop` deleted, `Old` reworded `New` | Drop removed, Old → New | Drop → New, Old removed | **O's**: it is what was done |

Every other case is as O's §3 table gives it. Only O's P-, S-, M-, Q-, N- and G-lines not named here, and L1–L7 and L10, stand unchanged; L8 and L9 keep their numbers, their leftovers now paired in order.

## 4. What was run (`D:/raptor-work/510/host/`: `combine.mjs` makes the prototype in `comb/`)
| Check | Result |
|---|---|
| Against a count written apart from the code, both ways, ids renamed, naming, adding up (seeds 510, 2212) | 47,890 pairs of days, 0 faults |
| The number beside F's own code, on F's random days (seeds 510, 901) | 11,387 pairs, 0 faults; the numbers differ on 1,519, all on the Ground order. With "rows drawn on both days" given to F's copy too: 10,423 pairs, no number differs |
| The earlier hosts' probes (chats 501 and 504) | 11,039 pairs, 0 faults; every fault in the record reads as it should |
| O's 65 cases | 59 as O froze them; the 6 others are the choices above (M5, L8, L9, L11, G4, G6) |
| Rule left out: "fewer lines" · the set-off | caught 494 times · only 3 times in 20 s, so it needs its own named tests |
| The project's 120 tests | 113 pass; the 7 others are §5's five |
| Fullest day, both ways | 41 ms, the stored comparison 14 of them |
*Not run:* a typecheck, real vitest, the app; step 2's shape. The random days are small. The count's rules for "fewer lines", the set-off and Ground were rewritten by the host from F's words.

## 5. Tests
**First, red before the build:** every case of O's §3 and F's §3 with the choices above, both ways, whole lines (item, aspect, boxes, jump, keys); the three counts written apart from the code (F §4, 1–3) on seeded
days, which replace `directLineCount` and `minimum`; O's 25 deliberate breaks and F's nine, each seen to fail; F §4's 6, 9, 10 and 12; named tests for the set-off, for a row dragged and put back, and for
an input's row leaving the Ground list, with and without a retime.
**Five tests change (D4303).** A NUMBER: (a) a note with an id beside one without, other words, 2 → 1 — the same page counts the same whichever way it was typed; (b) a Ground row retimed past its neighbour where the
earlier day was arranged by hand, 2 → 1 (D109), two variants; (c) the direct line count, `A,A,B` → `B,C,C` 4 → 3 (D4309). LINES only: (d) the notes' order box holds words, not ids; (e) `X,A,Y,B,Z,C` →
`B,A,y,x,C,z` pairs in order, two variants. Every other test passes as it stands.

## 6. In `units.ts`, for step 2, and the design's new words
As O §5, §6 and §7, with: `match` takes a flag for lines and notes (rule A2); `replaced` counts as rule C1; a who line carries `kind: 'move' | 'replace' | 'in' | 'out'`; `pairPeople` takes places, not days, so an input with no row
joins in one call (*not run*). For the texts: `design.md` §2.2a steps 5 and 6 as F §7; §2.2b's Ground sentences as rule E here; §2.4 adds F's "an in-time line dragged to the top and the three others retimed 4".

## 7. For him
**Question 1, the only one open** (put to him after the challenge). Hex deletes MASS BRIEF, which has ALL on it, adds SAFETY BRIEF with ALL on it, and on SODB swaps ALL for ALL AVAIL. 3 changes or 4? Recommended **3**: one row
removed, one added, one replacement. The app says 4 today: it reads "ALL moved from SODB to SAFETY BRIEF" and "ALL AVAIL added". The other answer is one line of the code.
**Settled, to tell him:** O's question 1 (one note deleted, another typed in its place) is 1, as today, for the page is the same; O's question 2 and F's Q3 (an in-time dragged and retimed on a two-line list) is 2 by D4309, read as
one line removed and one added; F's Q1 is 1 by D109; which ALL is named is not promised.

## 8. Least sure of — for the challengers
- The set-off for a named person: Ranger on a deleted row, on an added one, and replaced on a third.
- P4, `ALL, R, ALL` → `B, '', ALL, R`: 1, though Ranger now stands on the other side of the ALL that stayed.
- Rule A2's second half: a list nobody dragged may read "new order" when that is fewer.
- Rule E: a row dragged by hand to an order its new times also allow reads as the time alone.
