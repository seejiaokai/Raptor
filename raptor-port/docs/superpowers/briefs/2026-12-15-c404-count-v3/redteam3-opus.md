Red-team report: design v4 and build plan v2 of the simpler "N new" count (blind reader; read-only, nothing run).

FINDINGS

1. The note's "view-only" switch becomes a stray line once its note is removed. Design rule 2 and plan §2.1 row 9 get this wrong.
- Sequence (Friday, all unseen by Saber): Hex adds a day note, types its words, makes it public (and may switch it back), then removes the note.
- What v4 and the plan say: the note's row cell is put back (0), and its words are folded or put back (0). The public-switch line falls to row 9, which needs `r.key`.
- What the code does: the switch line is written with only the positional key `dn:<di>.<i>` and no `pl` (`state/changelines.ts`, the `sched.notePub` block). `engine/editlog.ts` `elogRemap` blanks that key when the note is removed (`m == null ? ''`). The line then has no key and no pl, so it drops to row 21 as a line cell and counts 1. If the switch was flipped back, both lines count, so 2. Even with the key intact, row 9's owners are `rowIdsOfKey('dn:…')`, which is empty, so the switch never folds with the note.
- Should say: D3462 (added and removed, never seen) gives 0.
- Sureness: proved from the code.
- Fix: make this a sixth writer. Give the switch line `pl: 'note:<rid>:pub'`, using the note's rid. Then a cell `<date>|note:<rid>|pub` with owner `<rid>` folds with the note. Add a test.

2. A wall cancels a step against its own Undo, which breaks D3462. Rule 11; plan §2.3 `wallIn`.
- (a) A template with Blue/Red answers, applied and undone: Hex applies a day template that carries Blue/Red answers to Friday, then presses Undo. Saber has seen none of it. The answer lines ("copied with the day template") are written inside the template's own command by `changeLinesFor`. The template's own line (`ui/board.ts`, "Day template "…" applied") is logged after `notify()`, so it is kept later and the wall sits after the answers. The Undo comes after the wall. Each answer's tail is [''→Red before the wall, Red→'' after it], so `wallIn` marks it new. Friday reads 1 per copied answer; D3462 says 0. The copied formations are new rows with no row lines, so nothing folds them.
- (b) Two walls, both undone: Hex switches A→B, then B→A (or applies two templates), then presses Undo twice. The first wall's own cell [''→'1' at W1, '1'→'' at U1] has W2 strictly between, so it counts 1. One switch plus its Undo counts 0, so the two cases disagree.
- Sureness: reasoned from the order of writers in the code.
- Fix: `wallIn` ignores a wall whose step is the step of either end change (or the step the closing press reverses). Wall cells are exempt from rule 11.

3. A hand-over spread over two saves counts 2, where the design says 1. Rule 7; plan §2.1 row 15, §2.3 member, §2.4 step 3.
- Sequence: Saber knows Thursday's meeting holds Tally alone. Hex adds Ranger in one save, then takes Tally out in another (or makes and undoes it in two steps).
- What the plan does: `soleBefore`/`soleAfter` come from each member cell's own tail. Ranger's change carries nBefore 1 and nAfter 2, so he is not sole after. Tally's carries 2 and 1, so she is not sole before. Step 3's condition fails whichever cell it reads, giving 2 units.
- Should say: design §0 row 4 says the hand-over is "decided when counting, from the first and last lists". Here the input held one person before and holds one after, so 1, as "N pending" counts it.
- Also missing from the plan: step 3 does not say whose `soleBefore`/`soleAfter` it means. §2.2 does not say whether a press swaps nBefore and nAfter when it reverses a change.
- Sureness: reasoned from the code (the `inputLines` people writer).
- Fix: per input and day, take the list before the earliest unseen people change among its new member cells (that change's `pv[0]`) and the list after the latest (`pv[1]`). Call it a hand-over when both have length 1. State that a press swaps nBefore and nAfter. Add a count test; T33 only checks the "OG" tag.

4. Q2's worked example, the one going to him, is wrong when done through the app's own buttons. Design §5 Q2 and P15.
- Example: Saber puts Ranger on Friday's MET. Hex makes a copy plan ("+ Alt Plan"), swaps on the copy, and switches back.
- What it says: "3 new — the switch, and the two men changed".
- What the code does: the plans menu's copy writes its own line, `logAction(di, 'Plan "…" created — a copy of the day as it stood')` (`ui/board.ts`, beside `draftDup`). It has no place, so it falls to row 21 and counts 1. The heading would read 4, and the window lists that line too. Built test A11 gets 3 only because it calls the engine's `draftDup` directly, which writes no line.
- Sureness: proved from the code.
- Fix: say 4 in Q2 and P15, and name the line.

5. The plan's check for "a version loaded onto the working copy" finds nothing, though that load does write a line. Plan §3 (the grep) and §7.
- The grep `grep -rn "working copy" src/ui src/state | grep logAction` matches no line.
- The load does write a line: `logAction(di, saidAll)` in `ui/interactions.ts`'s load handler, where `said` is "<day> is back to <version>." The builder would report "writes none".
- Consequence: a whole-day replace gets no wall. A row removed before the load reads as gone after it, and changes before and after the load cancel across it. Rule 11 lists only a plan switch and a template.
- Sureness: proved from the code.
- Fix: name the site and have it write `pl: 'day:load'`. Add the load to rule 11 and to the tests.

6. Test T13a's expectation fails on correct code. Plan §4.2.
- Sequence: Hunter files Thursday's meeting, then moves it to 21 Jul. The plan expects "marking either leaves the other".
- What the code does: the move line keeps `wdate` = Thursday, so it is listed on Thursday. Marking Thursday marks both the filing line and the move line, so next week's Tuesday then reads 0. Only the other direction holds: marking Tuesday leaves Thursday at 1, as design §7 itself says.
- Sureness: reasoned from `logAction`'s `wdate` rule.
- Fix: "marking next week's Tuesday leaves Thursday 1; marking Thursday clears both."

7. The random run's oracle (f) would fail on correct code. Plan §4.4.
- (a) Snapshot after the viewer's own step: that snapshot takes in others' unseen changes, but D4049 says her own edit does not make theirs known. With the newly added act "a swap inside a crowd": Hex swaps two men in a Friday crowd (unseen); Saber adds a Friday row and the snapshot is taken; Hex swaps them back. The day now differs from her snapshot, so the oracle demands more than 0. The rule gives 0: the crowd change is put back and her row is her own.
- (b) The one-press reading: marking one day makes an Undo press over two days known. The other day's count goes to 0, but its snapshot was never retaken. The input moves plus UNDO plus "mark seen" in one day can produce this; Friday's `signShown` follows the meeting's row on the programme.
- Sureness: (a) reasoned and fairly sure; (b) reasoned, a doubt about whether the run reaches it.
- Fix: take snapshots only at the start and at the viewer's "mark the week" act. After a one-day mark, retake the snapshot of every day the marked press lines touch.

8. Tests that would pass on wrong code, and missing tests. Plan §4.2.
- T8b has no number ("counts beside the publish"). By the rule it should read Mon 3: the publish, the edit, and CUR signed again. A build that folds the signature into the publish unit would give 2 and still pass.
- T31 (a)–(c) assert only "above 0".
- T2's "two entries over three rows" is ambiguous. `linesFor` gives 2 lines, but `entriesOf`/`byItem` gives 3 entries (a move between two programme rows is two entries). Name `linesFor`.
- Missing tests: a day template as a wall; runs restarting after a plan switch refills the boxes; a hand-over count (finding 3); the note public switch (finding 1); the load (finding 5).

9. A ruling read that v4 marks SAME without stating it. D4049; rule 4a; §4.
- Sequence: Hex signs CUR CK (unseen), then blanks that box with its picker, or presses "Sign-offs cleared".
- What v4 gives: 0, because it is a put-back inside one run.
- The tension: D4049's rule says "a signature stays new until marked seen even if a later change clears its box", and the question he answered was worded "after its box has been cleared". D4048's "put back by hand counts nothing" points the other way.
- Sureness: a doubt (a reading).
- Fix: name the case in §4 as the agent's reading, or put it to him. T15 tests only the variant where the first signature was already seen.

10. Places where a builder would have to guess. Plan §3, §5.
- §3b uses `SIGN_ROLES`, which `ui/interactions.ts` does not import; the plan names only `signShown`. The day index there is `+sc.dataset.signclear!`, not `di`. Proved.
- Steps 5 and 7 both claim the `chgDayHasLines` and `changesmodel.ts` deletions.
- §2.1's `came`/`left`, and whether a dated cell whose date is outside the week may use the fallback days, are not spelled out.

**Does the design hold?** Mostly. Every count is still cleared by "Mark all as seen" (I found no count the window cannot clear). It needs findings 1–3 fixed so put-backs read 0 and two-save hand-overs read 1, and Q2's example corrected before it goes to him.

**Is the plan buildable as written?** Yes, with corrections: the note switch writer, the load site, the hand-over computation, and the T13a, T8b and oracle fixes. As written, a faithful build would leave reds that are the plan's own errors (T13a, the random run) and would mis-count findings 1–3.
