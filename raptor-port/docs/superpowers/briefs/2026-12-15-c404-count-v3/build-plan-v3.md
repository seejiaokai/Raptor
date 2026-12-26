# Build plan v3 — changes to `build-plan-v2.md` for design v5 (chat 404, 15 Dec 26)

**Read with `build-plan-v2.md`: v3 = v2 with the changes below, section by section.** Where v3 is silent, v2 stands.
I have not merged the two into one text: design v5 §8 recommends that v5 is **not built** until he has chosen between
it and a smaller count, and a merged plan is only worth writing after that. If he chooses v5, the host should have
the two merged into one file (a mechanical job, read by a fresh reader) before Astra starts. Nothing was run.

## §1 Out, moved, stays — changes

- `editlog.ts`: "the diff is these lines and nothing else" → "…these lines, and the three comments §6 names".
- The `changesmodel.ts` deletions (incl. `chgDayHasLines`'s `elogInputDays` / `inputDetail` lines) all happen in
  **step 5**; step 7 touches `editlog.ts` and the two engine tests only.
- Writers are now **seven** (§3).

## §2 `newcount.ts` — changes

**Types.** `NewCell` gains `gained?: string[]`, `lost?: string[]` (crowd: places), `knownIn?: string[]` (`inp`: men
whose latest member change is known and ends in), `listBefore?: string[]`, `listAfter?: string[]` (on the `inp:<iid>`
bookkeeping, see members), `issue?: string`. Drop `soleBefore`, `soleAfter`.

**"running" (pass 1)** = the `after` of the last change put on that cell so far, in history order, presses included;
undefined before the first. It has nothing to do with runs or walls.

**§2.1 table — changed rows**
- Row 5 (publish): unit `pub|<r.lineId>` on the `ver` change; the boxes' emptying carries the same unit and `noReverse`.
- Row 6 (withdrawal): `before` = running; if running holds no entry of that version: `before = '<ver>#?'`, `after = ''`
  (so it is a change). The boxes' emptying is **reversible** (no `noReverse`) and carries unit `wd|<r.lineId>`.
- Row 7 (`day:`): the line is a `wall` cell `l|<lineId>` (`''` → `'1'`); record the wall as `{ date, step: r.step, pos }`
  where `pos` = the index of the **first** line in `rows` with that `step` (the line itself if it has no step).
- Row 8: `r.pl` starts `note:` → if it ends `:pub` (new writer) or `isPubSwitch(r)`: cell `<date>|note:<rid>|pub`
  (kind `cell`), owner `<rid>`; else the note's words as v2. Row 9 stays for old keyed lines.
- Row 10 (crowd): unchanged; the cell's places are a **multiset is not needed** — a place key is unique in a row.
- Row 15 (people): also keep on each change `listBefore` = the first list of `pv`, `listAfter` = the second (arrays).
- Row 20 (hide): the owner is the one named by the cell's **latest** line that is `hide-row:`; `*` clears it; a plain
  `hide:` line leaves it as it was.
- Row 20a (Blue/Red): `pl` is `role:<path>:<id>`; cell `role|<id>`; owners = the parts of `<path>` (wave, formation).
  A line without `pl`: cell `role|<date>|<sub>`, owner `<sub>`.

**Owners are chains.** `ownersOf(cell)` returns every row id above it: `rowIdsOfKey` gives the whole chain for a
keyed cell; a `row` cell's are the earlier parts of its path, **and the owners of those**; a `role` cell's its path;
a `note`, `hide`, `cx` cell as v2 plus, where that owner has a `row` cell, the earlier parts of that row's path.
Sightings are pushed onto every owner in the chain.

**§2.2 presses.** A reversed change keeps the original's `unit`, `noReverse`-ness aside, and for a member change
swaps `listBefore` / `listAfter`. A Redo's replayed change keeps the original's `unit` too. A reversed **sg** change
records `runOf` = the original change (see runs). A press that names a wall's step: an **undo** marks that wall
inactive from the press's `pos`; a **redo** active again. A press's `known` is kept per day: `knownOn` = the days
(any week) touched by its known lines.
- For a cell with a date in `knownOn` (and every cell with no date): the press's changes are `known`, as v2.
- For a cell with a date not in `knownOn`, when the press has some known line: mark the press's change on that cell
  **and** the step's original change it reverses as `dropped` — neither is in any tail, neither is a "last known".
  (An unknown press: unseen changes, as v2.)

**§2.2b runs.** As v2, with: a change with `runOf` goes into the run that holds `runOf`, at its end, whatever
`running` says, and does not start or break a run; walls start a new run (active walls only). After judging each run
by itself: if any run of the box holds a **known sign-off line of the viewer's own or seen** (a known change that is
a signature, not an emptying), every **earlier** run of that box is not new.

**§2.3 — stretches (replaces `wallIn` / `wallAfter`).** For a dated cell, cut its changes at the active walls of its
date (a wall at `pos` p: changes with `pos < p` before it, the rest after). In each stretch: `k` = last known change
of that stretch; tail = what follows; new when the tail is not empty and its first before ≠ its last after — or
rule 6a's case. The cell is a `NewCell` if any stretch is new: `from` = the first new stretch's tail's first before,
`to` = the last new stretch's last after, `lines` = all new tails' lines, `rep` = the last new tail's last change's
first line. Crowd cells: their segments are these stretches (drop "a tail in more than one segment is new").
`wall` cells and cells with no date are never cut.
- **gone(owner):** in the owner's **last** stretch, its last change ends `''` — **and** no later line (not a press)
  changes a cell that has this owner in its chain.
- **arrived(owner):** as v2. **folded:** any owner in the chain gone or arrived.
- **unit of a `ver` cell:** if `to` is not empty, `pub|<the lineId after # of its newest entry>`; else the tail's last
  change's unit. Boxes keep the unit of the change that emptied them, only when that emptying is their new tail's last change.
- **`inp` cell new as removed** (`to === ''`): add to its `days` the days of `wk` in the **first-before** span of a
  folded `…:dates` cell of that input, ∩ the days that cell's tail lines touch.
- **`inp` cell new as arrived:** `knownIn` = the men whose member cell's last change is known and ends `'1'`.
- **crowd:** `gained` = places in `to` not in `from`; `lost` = places in `from` not in `to` (as lists).
- **days of a `…:dates` cell:** both spans read → `(B ∪ A) ∩ touch(lines)`, **even when empty**; the fallback
  `touch(lines)` only when a span cannot be read. `came = A \ B`, `left = B \ A`, each ∩ `days`.
- **a dated cell whose date is outside `wk`:** `days = []`.
- **order of work:** compute every cell's own `days` first; then add folded cells' days to their arrived owner.

**§2.4 `dayUnits` — changed points**
- 3 (members): per input on this day, among its new, not-absorbed member cells: `first` = the `listBefore` of the
  earliest tail change among them, `last` = the `listAfter` of the latest. `first.length === 1 && last.length === 1
  && first[0] !== last[0]` → one id `inp:<iid>` (a hand-over), no person events. Unknown lists (old `:p:` lines) → never a hand-over.
- 4 (crowds): for a man with both `lost` and `gained` not empty and nothing else: `ord|<day>|<crowd>` (as v2). Beyond
  that, each place in `gained` is an `on` event and each in `lost` an `off` event (so ALL AVAIL put on twice is two).
- 6 (pairs): a pair's id is `mv|<man>|<the two cell ids sorted>`.
- **The clock** (replaces `all.size` in §2.5): union the days' ids, then drop a single member id that is also one
  of the two cell ids inside any `mv|…` id of the week.

**§2.5 `ogOf`.** `crowd`: only the places in `gained`. `inp` arrived: every puck on its row **except** the men in `knownIn`.

## §3 Writers — seven

b. `interactions.ts`, "Sign-offs cleared": add **both** `signShown` and `SIGN_ROLES` to the import from
   `../engine/publish`; before the command, `const cdi = +sc.dataset.signclear!`; inside it, before `signClear(cdi)`,
   `const was = signShown(cdi)`; then the line as v2 with `cdi`.
c. `changelines.ts`, the mission-role line: `pl: 'role:' + path + ':' + <the change's own id string>`, where `path` =
   `<wave rid>.<formation rid>` found on the loaded week by `role.formationRid` (the helper above line 638 already
   finds the formation; take its wave's `rid` the same way); not found → `role.formationRid` alone.
f. **New.** `interactions.ts`, the load of a version onto the working copy (the `[data-restore]` branch,
   `logAction(di, saidAll)` near line 1880): `logAction(di, saidAll, { pl: 'day:load' })`. **Drop v2's grep.**
g. **New.** `changelines.ts`, the `sched.notePub` block (a note made public / scheduler-only): the line gains
   `pl: 'note:' + <the note's rid> + ':pub'`. If that writer cannot reach the note's rid, BLOCKED — report what it has.
a, d, e as v2.

## §4 Tests — changes to v2's §4.2 (every other row stands)

- **T2:** `linesFor([fri], saber)` has **2** lines over **3** rows, all fresh; `byItem` of them has **3** entries; the day reads 0 throughout.
- **T7b (new) D3957:** four signatures marked by modelled Saber; Hunter publishes, withdraws, Undoes the withdrawal → Mon **1**.
- **T7c (new) D4048:** put 2,000 synthetic lines after a marked publish so it leaves the history (`newcount.test.ts`, `atCap`): a withdrawal line alone → 1.
- **T8a:** add: published Monday; Hunter signs CUR CK (unseen); withdraws; Undoes the withdrawal → Mon **1** (the signature stands). Same with the signature marked before the withdrawal → **0**.
- **T8b:** Hunter signs four, publishes Monday, puts a man on a programme row (the day goes pending), signs CUR CK again, all unseen → Mon **3** (the publish; the man; the signature).
- **T9a:** continue: Undo the man, Undo the first signature → Fri **0**; then Redo ×4 in order → 2 at the end (signature, man; the second signature and its Undo redone cancel only if both are redone — assert after each Redo: 1, 2, 2, 2).
- **T9b (new) D3955:** Hunter signs CUR CK (unseen); Saber puts Ranger on a row; Saber signs CUR CK herself → Fri **0** for the box (count 0).
- **T9c (new) the reading of D4048 / D4049:** Hunter signs CUR CK (unseen), blanks that box by its picker → 0; signs, then "Sign-offs cleared" → 0.
- **T13a:** two worlds. (i) mark this week's Thursday first: its fresh rows are exactly the filing line and the move line; then Thu 0 and next week's Tue **0**. (ii) open next week first and mark Tuesday: its fresh rows are exactly the move line; then Tue 0 and this week's Thu **1**. Step 5's and 6's "expected red" lists name **T13 only**.
- **T13b:** add the other order: mark Wednesday's list first → Mon **0**, Tue 0, Wed 0, and Monday's `linesFor` still holds the first move as fresh (the named reading).
- **T13c (new) D4049 — Undo and Redo of a remark made in another week:** Saber files Thursday; Hunter moves it to 21 Jul, adds a remark, Undo, Redo, moves it back. This week: all 0; mark this week's fresh lines; next week: Tue 1, and its fresh rows are exactly the remark line, the Undo line and the Redo line; mark them; `elogLoad()`; 0.
- **T13d (new) D3955:** Saber files Monday; Hunter moves it to Tuesday, then deletes it → Mon **1**, Tue 1, clock 1. With a second move (to Wednesday) before the delete → Mon 1, Tue 0, Wed 1.
- **T13e (new) D4049:** Saber files Mon 13 Jul; Hunter moves it to Tue 21 Jul, then to Wed 15 Jul. Week of 20 Jul: Tue **0**. Week of 13 Jul: Mon 1, Wed 1.
- **T10 / T13:** add: `jumpOf` (from `changesjump.ts`) of T10's remark line is not null and names the meeting on Thursday; of T13's remark line next week it is `null` (Q4's stated cost — a pin, not a wish).
- **T19a (new) D4048 — a hand-over over two saves:** a Thursday meeting of Tally alone (Saber's); Hunter adds Ranger (one save), takes Tally out (another) → Thu **1**. Opposite: a meeting of Ranger and Tally; Hunter takes Tally out, then adds Saber → 2.
- **T22b (new) D3462:** Hunter adds a Friday note, types it, makes it public, removes the note — unseen → **0**. Without the removal → 1 (the note, its words and switch folded).
- **T27:** moves to `newcount.test.ts`. It reads the file as text and asserts the **exact** import clauses — five lines, these names only: `rowTouches, isPersonKey, type ELogRow` · `placeOf as personPlace, isList` · `rowIdsOfKey` · `readHidePlace` · `SIGN_ROLES`; no `import *`. And **T27b:** build a fixed list of 30 lines of every table row; call `newCells(lines, isNew, wk, false)`; then change the live world (sign and clear boxes, publish a day, push and clear `ELOG.rows`, move a man) and call it again with the same list → deep-equal output.
- **T30 D4048 — a Blue/Red answer is told apart by its wording** (Friday, tracking on): formation F's mission reads "ACM DS"; Saber answers Blue (her own). Hunter: changes that answer to Red; edits the mission to "BFM DS" and answers Blue; edits the mission back to "ACM DS". Expect Fri **1** (the answer for "ACM DS" is Red where she knew Blue; the mission text is put back; the "BFM DS" answer, `''` → Blue, is a second cell: it counts too if the app keeps it — **so assert 2 and list both lines**, and report if the app writes a line that clears the "BFM DS" answer when the wording goes).
- **T31 D4048 — plans `// Q2`** (Friday; "the menu" = the plans menu's own buttons, so the "Plan … created" line is written):
  - (a) Saber: menu-copy the day as plan B (now live), remove ground row R on B, switch back to A. Hunter: puts Ranger on R. → Hunter's seat counts: Fri **1** as Saber; its fresh list holds the seat line.
  - (b) Saber knows seat S empty on A. Hunter: puts X on S (A); menu-copy → B live; takes X off S; puts X on S; switches to A. → Fri **4**: S (new in the stretch before the first wall), the plan created, the switch; on B's stretch S reads X → '' → X, put back, 0 … so **3** — assert 3 and that the fresh list holds the first seat line.
  - (c) A and B both known, a row's time 09:00 on both. Hunter on B: time → 10:00. Saber: switches to A, sets that time 11:00, switches back to B. → Fri **1** (Hunter's time, in B's first stretch); the fresh list holds it.
  - (d) Hunter switches A → B → A, then Undo twice → **0**. Hunter applies a day template carrying a Blue/Red answer, then Undo → **0**.
  - (e) the load: a published day, seat X holds Ranger in the Original; Saber knows X empty on the working copy. Hunter puts Tally on X; Saber loads the Original onto the working copy; Hunter takes Ranger off X → **2** as Saber before her load is counted… derive: stretch 1 (`''` → Tally) new; stretch 2 (Ranger → `''`) new; one cell → **1**. Assert 1 and both lines fresh.
  - (f) A11 as built stays **3**; the same through the menu → **4** (Q2's picture).
- **T32:** add: meetings A (Thu–Fri) and B (Thu); Ranger out of A, into B → Thu 1, Fri 1, clock **1**; assert the same with the two meetings filed in the other order.
- **T33:** add: Hunter files a Friday meeting for Ranger; Saber adds herself → Fri 1; Ranger wears "OG", Saber does not. ALL AVAIL put on two places of an empty programme row → 2, both tagged; one known and a second added → 1, only the second tagged.
- **T34:** add built B3's shape (a line Saber added; Hunter answers Red; Hunter removes the wave → 1) and: Hunter adds a wave and a line; Saber answers Blue; Hunter removes the wave → **1** (rule 6a up the chain). And Fable's guard: a line `row:<a real row's id>` `'1'` → `''` written by a member, then Hunter changes a seat on that row → the seat counts.
- **T35:** the cell is the input's **own row** (the element carrying `data-inprow` / key `iu:<iid>`) on Thursday, drawn as `histbubble.test.tsx` draws one; `storyOf` holds Saber's move and Hunter's Thursday remark, not the Tuesday remark. A ground puck of the same meeting keeps its person-only history (one assertion).
- **T36 (new) D338, D4048 — a press known from another day:** Saber knows Thursday seat X = Bane. Hunter replaces Bane with Tally on X; drags Tally from X to a Tuesday row (one step); Undo. Thu 1. Modelled Saber marks Tuesday's fresh lines → Tue 0 and Thu **1** still (Bane → Tally stands).
- **T37 (new) `// Q5`:** built A22-second's sequence (Hunter files a Friday meeting, removes its programme row) → Fri **1**.

**The v2 red team's block — written out, numbers under v5** (titles `D4048 — two things are never one cell: …`):
1. *fields of one row* — a standby row Saber knows as MAIN, not flying: Hunter flips it to SPARE, ticks Flies, unticks Flies → **1**.
2. *a crowd line naming two men* — a programme crowd holding Bane: Hunter drops Viper onto Bane's place, then adds Bane at the end → **1** if the app counts Bane's new place as another order… derive: Viper gained 1 place (an `on`), Bane lost one and gained one → `ord` → **2**. Assert 2 (the kept over-count of design row 14) with the comment "pending says 1".
3. *a deleted note* — Saber knows notes 1 and 2: Hunter deletes note 1, then retypes note 2 → **2**.
4. *a wave named back* — Hunter makes "1st wave" a night wave with the picker, then types its old label back → **1**.
5. *switches beside words* — (a) MAIN → SPARE, then a remark typed and deleted → **1**; (b) a note's words changed, made public, words typed back → **1**.
6. *back into a crowd at the end* — a crowd Ranger, Saber, Tally: Hunter takes Ranger off and adds him at the end → **1**.
7. *your own Undo* — Saber puts X on a seat, Undoes it; Hunter puts X on that seat → **1**.
8. *publish and Undo* — four signatures marked; Hunter publishes, Undoes → **1**.
9. *spacing* — a remark "a  b" retyped by Hunter as "a b" → **0**.

**§4.4 the random run.** Oracle (f) only for a viewer whose snapshot is still valid: taken at the start and at his
"mark the week"; made invalid for a day by any change of his own on that day or a one-day mark by him, until his next
"mark the week". No cross-day drags among the acts.

**§4.5 built tests — changes to v2's list**
- `draft-count-fresh` A22 second ("filed and taken off the programme unseen") `// Q5`: 0 → **1**.
- `draft-count-fix4` D6 second test: **no change** (stays 2 after `grdel i`) — remove it from v2's list; if it reads 3, report what `pl` the "flagged again" line carried.
- `draft-count-fix2` B3: stays green (1) with writer c's path.
- Everything else as v2.

## §5 Steps — changes

- Step 5 does all of `changesmodel.ts`'s deletions; expected red after it: T13's "no fresh remark line this week" and
  the writer-bound tests T15 (b)–(d), T21, T22b, T28, T30, T31, T34's B3 shape.
- Step 6: seven writers. Expected red after it: T13's listing assertion only.
- Step 11: ask the host to run `e2e/changeswin.spec.ts` and `e2e/day-head-places.spec.ts` (two browser files — the
  checks lock) and report them with the rest.

## §7 Risks — additions

- Three numbers in this file were corrected while writing them (T30, T31 b and e, block 2): they are the places most
  likely to be wrong again. Each test must print its `ELOG.rows` (`lbl`, `pl`, `pv`, `date`, `step`, `rv`) on failure,
  and a different number is reported with that print, never adjusted.
- Q5 joins Q1–Q3 as a number waiting on his word (T37, A22 second).
- Not opened: `sched-commit.ts`, `undo/timeline.ts`, `changesjump.ts`, `avail.ts`, `histbubble.ts keyOf`, the
  `sched.notePub` writer, the helper near `changelines.ts` 638.
- **This plan is a change list on v2, not a merged text** — see the head. Design v5 §8 recommends he chooses the path first.
