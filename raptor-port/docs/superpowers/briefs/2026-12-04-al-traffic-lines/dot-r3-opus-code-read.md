# Read an exported copy of commit d8b92b327 (C:/x287)

Fresh, blind Opus code read, round 3 (D3283, D3334, D3335). No handoff block was pasted into me, and I read none.
Note: the copy's git history is one commit ("copy"), so `git show` of the round's commit was not possible; I read the
named files whole at the copied state instead. Every scratch file below is under
`C:/Users/User/AppData/Local/Temp/claude/s/502130147027/scratchpad/r3/` (the engine's pure functions copied verbatim
into `tm.ts` and run with node; nothing written under C:/x287). The engine's own unit file, run through a small shim
there (`tmtest.ts`), passes 33 of 33.

## Findings (written as confirmed)

### F1 — should-fix (low): the likeness pairing is worked out on every paint where it cannot change anything
- **Concrete failure.** Setup: a published day, a wave with 10 traffic lines; six amendments each re-time every line
  (a wave slipping 30 minutes is exactly this). Open the Traffic window on Edit Schedule, type, blur — every commit
  repaints the window, and the window works out the whole history again. What it costs: ~6 ms a paint on this PC
  (~25 ms for 20 lines; his slower PC several times that), where before this round the same history cost well under a
  millisecond. What it should cost: ~0.06 ms — in these stretches there is nothing for the likeness to decide.
  Measured warm: `r3/t3.ts` (with the skip below: `t3b.ts`, using `tm2.ts`).
- **Cause.** `raptor-port/src/engine/trafficmarks.ts`, `trStep`: `likePairs(olds, news)` runs for every stretch. Where a
  stretch has as many new lines as old ones, or none on one side, only ONE pairing has the most pairs — the in-order
  one — so the p×q table of `alike` (each a letters-in-common table of the two lines) is pure waste. `likePairs` also
  works out `alike(olds[i], news[j])` twice per cell (filling the table and walking it back), and `pairsScore` a third
  time for the in-order pairs.
- **Fix, step by step.**
  1. In `trStep`, just before `const like = likePairs(olds, news)`, add:
     `if (olds.length === news.length || !olds.length || !news.length) { out.push(...inOrder) } else { …the existing two lines… }`
     (keep `if (pk < prev.length) out.push(prev[pk])` and the `pe`/`nb` update after it, for both branches).
  2. In `likePairs`, fill a `p × q` table `A[i][j] = alike(olds[i], news[j])` once, and use it in the table fill and in
     the walk back; pass it to `pairsScore` (or compute the in-order score from it) so no pair's likeness is worked out
     twice.
  3. Leave the comment "a handful of lines; no memo" (trafficRows) true by adding "the likeness only where the counts
     differ".
- **Evidence it changes no output:** `r3/t9.ts` — 24,000 made-up steps, the skip against the build: 0 differences.
- **Test I would write** (scratch, `r3/f1-skip-equal-counts.test.ts`): a 10-line wave re-timed in one step, worked out
  200 times, under a time bound — or, better, a counter of `alike` calls exposed for tests, expected 0 for an
  equal-count stretch.

### F2 — his to decide (low): card C's jump survives when the line under the removed one has an identical twin
- **Concrete failure.** Setup: a published wave reading FIGHTER, HELO, TANKER 1100–1200, TANKER 1100–1200 (two equal
  lines — or two of Add row's ready-made rows, `1 X … / … / … / …`, issued unfilled). Saber presses ✕ on the HELO and
  re-times the FIRST tanker to 1130–1230 (or types a TRAINER into the first ready-made row) before the amendment goes
  out. What the window shows: FIGHTER, TANKER 1130 (marked), TANKER 1100, then the hollow dot at the FOOT — the HELO's
  dot jumped two gaps down, read as "HELO changed into the tanker's new words, the last tanker removed". What D3283's
  purpose says it should show: FIGHTER, ○, TANKER 1130 (marked), TANKER 1100 — the dot where the HELO was. Reproduced:
  `r3/t8.ts` ("equal", "equal2"); the same history without the twin ("distinct") is right.
- **Cause.** `trafficmarks.ts`, `lcsPairs`: of the two equal-cost alignments (keep the first equal line, or keep the
  second), the walk from the top keeps the FIRST, so the re-timed line falls in a different stretch from the removed
  one and `likePairs` never sees the two together. D3283's own text says "a swap of two lines' words and two equal lines
  read as built", so this is within what he accepted by the letter — but it is the very jump card C was raised to cure,
  in the shape he was not shown (a removal beside an equal-line edit), so it is his call, not a fix to make unasked.
- **Fix, if he wants it (prototype `r3/tm3.ts`):**
  1. In `lcsPairs`, make the edited-line option worth a sliver of its likeness: replace `-1 + S[i + 1][j + 1]` (the
     second option in the `Math.max`) with `-1 + alike(a[i], b[j]) / BIG + S[i + 1][j + 1]`. The bonus in total stays
     under one unit (at most min(n, m) / BIG < 1), so it never outweighs a kept, added or removed line — it only
     chooses between alignments of equal cost.
  2. Make the walk-back comparisons tolerant (`Math.abs(x - y) < 1e-9`) for the kept-line and edited-line tests and the
     added-line test, as `likePairs` already does.
  3. Cost: `alike` for every old/new pair in `lcsPairs` — do F1's step 2 table first, shared.
  The prototype keeps all 33 of the engine's pinned tests green (`r3/tmtest3.ts`) — the swap and the equal-lines cases
  read exactly as built — and turns both twin cases right (`r3/t8b.ts`).
- **Test I would write** (scratch, `r3/f2-equal-twin.test.ts`): the two cases above, failing at d8b92b327.

## Explicit negatives — checked and found nothing
- **Lines out of order, dropped or doubled; a dot no removal made; a dot filled where the built rule would not.**
  A differential run (`r3/t5.ts`, `t6.ts`): 24,000 made-up steps over 3,000 histories, words including Add row's
  ready-made line, `P` twice and an empty line, the likeness layout against the in-order layout on the same entries.
  The lines shown were always the list as it stands (so `trafficRows` never fell back to no marks); this step's new
  dots were always exactly as many as the in-order layout's; earlier amendments' dots that stayed kept their order and
  marks; the likeness layout NEVER filled an earlier dot the in-order layout left (0 cases) — it only leaves one unfilled
  where the new line it would have taken is now the edited line's partner (178 cases; I read eight: each consistent with
  D3285's "between the same neighbours").
- **Why `stretchFrom` cannot misorder:** `likePairs` only returns pairings in order; a kept place is filled only by the
  next new line no old line takes, and every later old line's partner lies after it.
- **The in-order pairing always has the most pairs** (fills only use surplus new lines), so `pairsScore` vs
  `likePairs`' score compare like with like; equal worth keeps the build (strict `>` with 1e-9).
- **The old pinned cases** (swap, equal lines, Add row's words twice, a kept place and an old line given two new lines):
  within one stretch no old line can equal a new one (it would lengthen the kept run), the swap and equal-line cases
  never put old and new lines in the same stretch, and the single-letter words give likeness 0 so the build stands.
  Note: those tests pin the build only for unlike words; with real words "a kept place and an old line given two new
  lines" can now leave the earlier dot (that is D3283 working, not a fault — see the tidiness note).
- **D3283's promise at scale:** `r3/t4.ts` — one line removed and every other line in the stretch edited a little
  (re-timed, re-levelled, count, area), real line shape: the dot lands where the removed line was in 94% of 3,955
  cases (the in-order build: 12%). The misses are lines of one type and area re-timed by hours, where another line's
  times are closer — the letters-in-common measure cannot tell; it was told to him as a technical choice. Not a finding.
- **Card C's realistic shapes** (`r3/t2.ts`): re-timed, moved into the HELO's slot, area changed to the HELO's, level,
  count — all keep the dot above the tanker.
- **A stretch holding an earlier amendment's dot:** order and marks kept (the differential above; the unit test).
- **Look back and live agree:** the same pure step on the same versions — an issued amendment's dot sits in the same
  place on a look back and on the live list.
- **D3335 rules matching with a line still there:** the typing-list rule needs no `.airrow` without `.trgone` — an
  emptied box, a half-typed line and Add row's new line each keep an `.airrow`; the read-list rule needs no `div`
  that is not `.trgone` — lines are `div`s, the sentence a `span`. Both outweigh the indented rules (1,5,1 and 1,4,2
  against 1,3,1). The board's window and a look back are the same `#airBody`; the board's typing list and the read list
  take the same rules. Browsers without `:has()` drop the rule and keep the indented look (harmless).
- **The all-removed list repainted in place** (`trPaintInPlace` with no boxes, e.g. at publish): the dots go back before
  the sentence, never after it.
- **The sentence on a wave that never had traffic:** "No traffic booked. Add a row." — as D3335 and the plan say
  ("one sentence whether or not traffic was ever booked"); no other place in the app or its browser tests still says
  "yet".
- **D3334 — anything the dot's title held that something else read:** nothing in the app's code, stylesheets or tests
  reads it (only the hand-pass scripts printed it); `trPaintInPlace`'s order check reads `data-trm`, not the title; the
  changed lines keep their hover words. The dot never had screen-reader words (D3071 in the plan).
- **`alike`'s worked example in its comment** (11 of 12; 5 of 11): checked, right.

## Tidiness note (filed, not fixed)
1. **Duplicated:** the in-order layout is built inline in `trStep` while the likeness layout has its own `stretchFrom`
   — two layouts of one stretch with two different fill rules (`news.length - ni > oldsLeft` against
   `!taken.has(ni)`); `stretchFrom(seg, news, orderPairs, …)` reproduces the in-order layout exactly (checked:
   `r3/t9b.ts`, 24,000 made-up steps, 0 differences), so one helper can hold both — the in-order pairs worked out, then
   one call to `stretchFrom` with whichever pairing wins. `alike` is worked out up to three times per pair
   (F1).
2. **Misleading:** the file's head comment and D3283's line say "each new line with the most alike old line"; the code
   maximises the stretch's TOTAL likeness, so a new line can be paired with a less alike old line when that makes the
   whole more alike. Say "the pairing, in order, whose lines are most alike in all". The engine test's break test says
   "never more removed than there were", but only checks against the whole old list's length — a stronger check is
   "this step's new dots equal the in-order layout's" (`r3/t5.ts`). M17 relies on being the last test of its file
   ("the last test, so M5's day never published is done with") — fragile to a reorder.
3. **More complicated than needed:** building `inOrder` and also running `likePairs` on every stretch, then choosing,
   where most stretches have one side empty or equal counts (F1's skip makes the common path the simple one).
