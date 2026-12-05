# Code read, round 4 — the fresh, blind Opus read (his D3336, card K)

I read an exported copy (C:/x287k) of the commit "Chat 287: his D3336 (card K) recorded and built". No handoff block
was pasted into me, and I opened nothing under the builder's checkout or any earlier reader's report. Read: the diff
beside the brief, `raptor-port/src/engine/trafficmarks.ts` whole, `trafficmarks.test.ts` whole, the full rows of D3279,
D3283, D3284, D3285, D3336, the scheduler page's traffic lines, the plan's top, and the one caller (`ui/Modals.tsx`
`trafficRows`, unchanged by this commit).

Every probe and test below is in C:/x287k-opus-scratch: `tm.ts` is a copy of the built `trafficmarks.ts` with its three
imports stubbed and `lcsPairs` exported; `tm_old.ts` is the same with the walk as it stood before this commit (rebuilt
from the diff); `shim.ts` is a small stand-in for vitest so the app's own test file runs there unchanged
(`run_new.ts`: 43 passed, 0 failed; `run_old.ts`: the three new D3336 cases fail — red first confirmed).

**Summary: no must-fix. One finding his to decide (F1), one should-fix on a test (F2). The lineup choice itself is
proven correct by brute force (N1).**

---

## F1 — his to decide (recommended: fix) — a line added at the foot that looks like the removed line pulls the lineup onto the other twin, and the dot drops to the foot again

**Setup through the app's controls.** A wave's traffic, published (Original), reads:
`1 X … / … / … / …` (an Add row line left unfilled), `2 X FIGHTER / EAST LOW / FL100 / 0900H - 1000H`,
`1 X … / … / … / …` (a second unfilled Add row line). Before AL1 goes out the scheduler (1) types TRAINER into the
first unfilled row (`1 X TRAINER / … / … / …`), (2) presses ✕ on the FIGHTER, (3) presses Add row and types a second
FIGHTER slot, `2 X FIGHTER / EAST LOW / FL100 / 1400H - 1500H`. Open the Traffic window.

**What the window shows (built):** TRAINER (marked) · the unfilled row · FIGHTER 1400 (marked) · **dot at the foot**.
**What it should show:** TRAINER (marked) · **dot** · the unfilled row · FIGHTER 1400 (marked) — the dot where the
FIGHTER went. Before this commit the window showed exactly that.

A second shape, no unfilled row needed as the twin: Original `FIGHTER 0900`, `1 X … / … / … / …`, `FIGHTER 0900` (two
identical FIGHTER bookings round an unfilled row); ✕ on the first FIGHTER, TRAINER typed into the row, a FIGHTER 1400
added. Built: TRAINER (marked) · FIGHTER · **dot** · FIGHTER 1400 (marked). Should be (and was): **dot** · TRAINER ·
FIGHTER · FIGHTER 1400.

**Why.** Both lists have two ways of lining up that keep as many lines unchanged (which of the two identical lines is
"kept"), each with one changed line. The new tie-break takes the one whose changed lines are the more alike. The
added FIGHTER 1400 is more alike to the removed FIGHTER 0900 than TRAINER is to the unfilled row, so the built step
reads the history as "TRAINER inserted above the first unfilled row, the FIGHTER re-timed to 1400, the second unfilled
row removed" — a history the app's controls cannot make (Add row only appends; the plan's reading 2 says so), and it
puts the dot at the foot, the very symptom card K was about. In the first shape the line under the removed FIGHTER (the
unfilled row) has an identical twin, so it is D3336's own shape and its promise ("the dot stays where its line went")
is broken there. The second shape is outside "an identical twin under the removed line", where D3336 and the plan
say two equal lines still read as built — and the reading changed.

**Cause.** `raptor-port/src/engine/trafficmarks.ts`, `lcsPairs`: the tie-break ranks tied lineups by likeness alone
(`worth` and the walk's `v`), the counting told to him in D3336's row ("where two ways of lining up keep as many lines
unchanged, the one whose changed lines are the more alike wins"), which reaches further than the ruling's own scope
("Narrows D3283's 'two equal lines read as built' to that case alone"). D3284 (a removal and an addition in one
amendment read as one changed line in the removed one's place) pulls the same way as the likeness here, so the two
rulings disagree on this compound case — hence his to decide.

**How often.** A simulation of one-step amendments on realistic lines (twins and unfilled rows frequent; edits are
re-times; adds at the foot): 200,000 steps, the built step reads ~1,200 cases right that the old walk read wrong, and
~10 wrong that the old walk read right — every one of those ~10 has a line added at the foot like a removed or twin
line (`p4.ts`, seeds 5 and 77). In a four-amendment simulation with earlier dots carried (`p3.ts`): 83 put right, 4
newly wrong.

**Options for him.** (a) Keep as built — rare, and the likeness reading has its own logic. (b) Recommended: among tied
lineups that have a changed line, first prefer the one that reads no line as added above an old line still to come
(Add row only appends), then the more alike; tied lineups with no changed line (a swap, one of two equal lines
removed) keep the old order. I tried (b) in scratch (`tm_fix.ts`): the app's whole test file passes unchanged (43/43,
card K's cases and the break test's new assertion included); the simulation's newly-wrong cases fall from ~10 to 0 in
400,000 steps, and the cases put right rise slightly (1,196 → 1,208; 1,232 → 1,244); the four-amendment simulation
from 4 to 1 (that one is a line re-timed into its neighbour's twin, which only likeness can guess).

**Exact fix steps for (b)** (in `lcsPairs`, after `moves`):
1. Add `const W = n + m + 1` and a move-value helper
   `const step = (i, j, di, dj, ed) => (ed ? like(a[i], b[j]) : 0) - (!di && dj && i < n ? W : 0)` — an add while an
   old line is still to come costs W, which outweighs any likeness sum (at most min(n, m) < W).
2. Add `const editsFrom = (i, j) => (S[i][j] + (n - i) + (m - j)) % (BIG + 2)` — the number of changed lines every best
   lineup from (i, j) has (S = kept × BIG − (n′ + m′ − 2·kept − edits), and edits < BIG + 2).
3. In `worth`, replace `(ed ? like(a[i], b[j]) : 0)` with `step(i, j, di, dj, ed)`.
4. In the walk, change `if (ms.length > 1)` to `if (ms.length > 1 && editsFrom(i, j) > 0)` and replace
   `(mv[2] ? like(a[i], b[j]) : 0)` with `step(i, j, mv[0], mv[1], mv[2])`.
5. Rewrite the comment above `lcsPairs` (and the file head's "(ties: …)") to say the order: kept lines, then fewest
   added or removed, then no line read as added above an old line, then the more alike, then the old order.
The scratch file `tm_fix.ts` lines 72–102 hold exactly this.

**The failing test** (`C:/x287k-opus-scratch/f1.test.ts`; red on the built step, green on `tm_fix.ts`):
```ts
describe('a line added at the foot like the one removed does not move the dot off a twin (D3336, Opus r4 F1)', () => {
  const F = '2 X FIGHTER / EAST LOW / FL100 / 0900H - 1000H', F14 = '2 X FIGHTER / EAST LOW / FL100 / 1400H - 1500H'
  const R = '1 X … / … / … / …', Q = '1 X TRAINER / … / … / …'
  it('two ready-made rows round the FIGHTER: the first typed in, the FIGHTER removed, a FIGHTER added at the foot', () => {
    expect(show(trStep(base(R, F, R), [Q, R, F14], 1))).toEqual([`${Q}@1`, '-@1', `${R}@o`, `${F14}@1`])
  })
  it('two equal FIGHTERs round a ready-made row: the first removed, the row typed in, a FIGHTER added at the foot', () => {
    expect(show(trStep(base(F, R, F), [Q, F, F14], 1))).toEqual(['-@1', `${Q}@1`, `${F}@o`, `${F14}@1`])
  })
})
```
Built: `[Q@1, R@o, F14@1, -@1]` and `[Q@1, F@o, -@1, F14@1]`.

---

## F2 — should-fix (test only) — the break test's new assertion does not prove what its message says

**Setup.** `trafficmarks.test.ts`, the 3000-amendment break test, asserts `trCounts.twinTaken > 10` with the message "a
lineup's tie is broken by likeness in some of the steps (his D3336)".

**What it measures.** `twinTaken` counts every cell on the walk where the likeness picked a move other than the first —
including the choice between "this old line is changed" and "this old line is removed" inside one stretch, which
leaves the kept lines exactly as the old walk had them (the stretch's own pairing, D3283, would have settled it
anyway). In the test's own 3000 steps (`p9.ts`): `twinTaken` = 584, in 268 steps; the kept lines actually differ from
the old walk's in only 41 steps. So the assertion stays green if the tie-break never changed a lineup at all — it
proves the likeness path runs, not that a tie between lineups is broken. (The card K cases pin the behaviour directly,
so this is test strength, not a live fault — the same kind of hollow check Astra's round 3 read caught.)

**Cause.** `lcsPairs`: `if (pick !== ms[0]) trCounts.twinTaken++` counts at the cell, which cannot know whether the
kept lines change.

**Exact fix steps.**
1. Export `lcsPairs` for the tests (or a thin `export const trLineup = lcsPairs`).
2. In the break test, before `trStep`, compute the visible old lines `vis` and count
   `JSON.stringify(lcsPairs(vis, next, alike)) !== JSON.stringify(lcsPairs(vis, next, () => 0))` — with every likeness
   0 every tie keeps the old order, so the second call IS the old walk.
3. Assert that count `> 10` (it is 41 on the test's seed) with the same message; drop `twinTaken` or rename it to what
   it counts ("a cell's choice made by likeness").
4. Stronger, optional: a brute-force oracle over small lists (`p1.ts`) asserting the lineup is a top-score lineup with
   the most likeness and the first of those in the old order.

**The failing test** — a mutation shows it: no cheap mutation of the walk fails the current assertion while keeping
card K, but the measured 268-of-3000 vs 41-of-3000 above is the defect; the replacement assertion is in
`C:/x287k-opus-scratch/p9.ts` (`stepsWhoseKeptLinesChanged`).

---

## Negatives — checked and found nothing

- **N1. The lineup is always a best one, then the most alike, then the old order** (`p1.ts`, brute force): 20,000
  random pairs of lists of 0–5 lines (twins, empty lines, ready-made rows frequent), every alignment enumerated by hand.
  In every case `lcsPairs` returned a top-score lineup with the most likeness among top-score lineups, and of those the
  first in the old order (keep, change, add, remove). 1,476 cases had more than one top-score lineup. 0 failures.
- **Equal-scoring lineups always have as many changed lines** — proven: the score is kept × BIG − (n + m − 2·kept −
  changed) with BIG > n + m, so equal score means equal kept and equal changed. The comment's claim is right; the
  likeness sums compare fairly.
- **No move leaves the walk on a cell whose best score it cannot reach**: every move offered keeps S exactly (integer
  arithmetic, no rounding); N1 confirms the end score is always the top one.
- **The lineup and the stretch's pairing (D3283) cannot disagree**: a best lineup's changed lines inside one stretch
  are a full in-order pairing (as many pairs as the shorter side), so `worth` is the stretch's best pairing summed over
  stretches; the stretch then takes that pairing or the in-order one when equally alike. Same value either way.
- **The old pinned cases are unchanged**: the swap, Add row's ready-made words twice (first or second edited), one of
  two equal lines removed (dot after), a line edited to another line's words, an earlier dot in the stretch, D3284,
  D3285, D3332 — all 43 cases of the file pass on the built step in my run.
- **The named shapes** (`p8.ts`): card K, three twins (first or middle re-timed), a twin pair above the removed line
  (either re-timed), card K at the top of the list, two removed lines above the twins, both twins re-timed, a twin
  across an earlier dot (AL1's dot between the twins), an earlier dot above the twins — every one shows the dot where
  its line went; the earlier dots keep their places. Card K plus an unrelated added line reads as D3284 (no dot) on
  both the built and the old step — not this change.
- **Floating point**: likeness values are fractions 2c / (la + lb); two different sums differ by far more than 1e-9 on
  lines of traffic length, and equal sums summed in a different order differ by at most a few units in the last digit,
  which the 1e-9 margin treats as a tie. `worth` takes an exact max, which only picks between near-equal values.
- **The shared cache**: built afresh inside each `trStep`, keyed by the two lines' words; likeness depends on the words
  only, so a twin's cached value is right; nothing carries between steps or paints.
- **Cost on each paint**: 40 mixed lines 0.44 ms a step, 30 ready-made rows 0.33 ms, 120 alternating twins 1.0 ms
  (`p5.ts`). A list with one lineup and equal-sized stretches works out no likeness. The tie-break works out extra
  likeness (beyond what the stretches need) in about 1 step in 10 of a random mix, at most 7 extra pairs (`p7.ts`).
- **Recursion depth**: `worth` recurses once per line; fine to 1,500 lines; at 1,800 it runs out of stack (the old
  walk did not recurse). A wave never holds that many traffic lines — not a finding.
- **Missing call sites**: `trStep` / `lcsPairs` have one caller, `trafficRows`, used by the Traffic window
  (`ui/Modals.tsx`) on every page and look; nothing else compares traffic lines line by line, so there is no second
  place the new lineup should also reach. The book of marks compares the list whole (unchanged).

---

## Tidiness note (filed, not fixed)

1. **Duplicated:** the move's value — `(ed ? like(a[i], b[j]) : 0) + worth(next)` — is written twice, once in `worth`
   and once in the walk; one helper (or letting the walk read the values `worth` already works out) would hold it.
   The likeness cache is a third copy of the same "work it out once" idea beside `L` — fine, but `like` and `alike`
   are near-identical names for the cached and uncached forms.
2. **Misleading:** the file head (lines 22–24, "of the runs that long, the one leaving the fewest lines added or
   removed … (ties: a new line is passed over before an old one)") and its close ("a swap of two lines' words, two
   equal lines — reads by this rule, as built") predate D3336 and no longer state the order of preference; the test
   file's head does not name D3336 either. `twinTaken` and its comment ("a lineup's tie broken by likeness") count
   something wider (F2). The comment "so a list with one lineup costs nothing extra" is right in effect but a list
   with one set of kept lines still works the likeness out in the walk (shared with the stretch, so no extra).
3. **More complicated than needed:** the walk examines likeness for choices inside one stretch that cannot change the
   kept lines (the stretch's own pairing redoes them); comparing only the kept-line choices would be enough. Small.
