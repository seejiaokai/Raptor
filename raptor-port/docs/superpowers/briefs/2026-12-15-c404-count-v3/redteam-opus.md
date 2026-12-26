Red-team report: design v3 and build plan for the simpler "N new" count (blind read of D:/raptor-work/404/copy, read-only)

I could not find a stranded count. Rule 8's fallback and "the carrier is the tail's last, unseen change" mean every counted cell has an unseen line listed on its day. Marking that day's lines always empties the tail. The findings below are miscounts, hidden changes, and places where the plan is wrong or unclear.

## Findings

**1. Rule 8 puts a cell only on the days of its last line. This breaks A22 and misreads D3955 and D4049.**
- **Sequence:** Saber files a one-day meeting on Monday. Hex moves it Mon→Tue (line L1: Tue, wdate Mon), then Tue→Wed (L2: Wed, wdate Tue). Saber has seen neither.
- **What v3 and the plan say:** the dates cell's tail is [L1, L2] and its net change is Mon→Wed. Pass 4 places it only on L2's days, so the week reads Mon 0, Tue 1, Wed 1.
- **Why that is wrong:** Monday is where Saber last knew the meeting and where it left from. D3955's surviving clause says "a place their change left, which you have not touched, still counts". D4049 says each change shows on the day it was made for, and L1 was made for Monday.
- **Effect on the plan:** the built test `draft-count-fresh.test.tsx` "A22 — Monday to Tuesday to Wednesday" expects [1,0,1]. It will go red, but the plan lists draft-count-fresh as staying green except A1 and A28.
- **Same flaw with a new input:** Hex files a meeting on Tue, moves it to Thu and adds a remark, all unseen. The arrival folds the details and counts on the add line's day only: Tue 1, Thu 0, though the meeting stands on Thursday. Marking Tuesday then makes Thursday rise to 1.
- **How sure:** reasoned from the plan's Pass 4 and the dates line writer in `state/changelines.ts`.
- **Fix:** place a cell on every week day touched by any line of its unseen tail. A folded cell's tail days join its arrival's days. Properties (a) and (b) still hold, because every tail line is unseen and listed. Re-derive A22 and add the case to `newcount.test.ts`.

**2. A hidden standing change: the Blue/Red cell ignores the answer's context.**
- **Where:** the answer's id is (week, day, formation, context). The context is the mission text plus the cue clauses (`engine/mission-role.ts`). The line stores only `sub: formationRid` (`state/changelines.ts`). The plan's cell is `role|<date>|<sub>`.
- **Sequence (Friday):**
  - Formation F's mission "ACM DS" (context c1) is answered Blue, and Saber has seen it.
  - Hex changes c1 Blue→Red.
  - Hex edits the mission to "BFM DS" (context c2) and answers c2 Unresolved→Blue.
  - Hex edits the mission back to "ACM DS".
- **Result:** the role tail [Blue→Red, Unresolved→Blue] runs Blue→Blue, so nothing. The mission cell is put back, so nothing. Friday reads 0, but the live answer under c1 is now Red where Saber knew Blue.
- **How sure:** the shared cell is proved from the code. That an old context's answer applies again when the mission text returns is reasoned.
- **Fix:** the writer adds `pl: 'role:'+<encoded id>`, and the cell keys on it. Lines without it become a cell of their own (rule 10).

**3. Saved plans are not modelled. A change made on a plan that is then parked counts as standing.**
- **Where:** each plan of a day shares one set of row ids. A plan switch writes one plain line (`ui/board.ts switchDraft`).
- **Sequence (built test A11):**
  - Saber puts Ranger on a seat.
  - Hex duplicates the plan, replaces Ranger with Saber on the copy, and switches back to the original.
- **Result:** the seat cell tail Ranger→Saber is new, plus the switch line, so v3 reads 2. The live day shows Ranger, as Saber knew it. D4048 asks for changes "that still leave the day different". A11 expects 1, but the plan lists it as staying green. Each plan's own four signatures share one cell in the same way.
- **How sure:** reasoned from the code.
- **Fix:** either stamp the live plan id on schedule lines and count only cells of the plan now live, or list this in v3 §7 as a known limit for his word and change A11 to 2.

**4. A note's typed text is not tied to the note's own row.**
- **Where:** the text line carries `pl: note:<rid>`, the add and remove lines carry `row:<rid>`, and `dn` keys are not row keys (`rowIdsOfKey` returns nothing for them). The plan's 6a and Pass 3 owner lists leave out `note`.
- **Result:** Hex adds a note, types "Weather" and removes it, all unseen: v3 reads 1, and A3 (seen = false) expects 0. A note added and typed reads 2 where today's build reads 1.
- **How sure:** proved from the code.
- **Fix:** a note cell's owner is the id after `note:`.

**5. A hand-over between two men and a man added or removed are separate cells, so a put-back by hand counts.**
- **Sequence:** an input [A]. Hex makes it [A,B] (member B in), then [B] (member A out), then [A] (a "whose" hand-over B→A). All unseen.
- **Result:** v3 reads 3 (B in, A out, the hand-over as a detail) though the input is exactly as Saber knew it. D4048 says a put-back by hand counts nothing.
- **How sure:** reasoned from the people line writer in `state/changelines.ts` and the plan's table.
- **Fix:** always write member cells; count a one-for-one swap in an input of one as one unit inside `unitsOf`, as today's `membership().sole` does.

**6. A withdrawal empties the four boxes too, and v3 treats it as changing nothing.**
- **Where:** `unpublishDay` calls `retireIssued(…{clearSigns:true})` and `signClearPlans` (`engine/publish.ts`). The built test in `draft-count-fresh` says the Unpublish leaves the boxes empty. v3 §7 and the plan's §7 say the withdrawal's effect on the boxes is unchecked and give it none.
- **Sequence:** a published day. Hex signs the four boxes for the next amendment and Saber sees them. Hex withdraws, then re-signs CUR CK.
- **Result:** reads 2 where the same sequence with a publish reads 1, and three boxes are really empty.
- **How sure:** proved from the code.
- **Fix:** apply rule 4 to withdrawal lines too (same unit, no reversal).

**7. Built tests the plan says stay green but which go red. The plan's rule is that "any other test that goes red is a finding to report, not to edit", so the build will stop on each.**
- **a. `changes-fresh.test.ts`, the old membership place.** Two tests write the old per-person membership place `inp:i1:p:<man>`. The plan's table makes it an input detail, so all three steps of the first read 1, against expected 1, 2, 3. "a man out of one input and into another the same day is one move" reads 2, against expected 1. Proved. Fix: map `inp:<iid>:p:<man>` to a member cell, or rewrite those tests onto `:people` lines.
- **b. `draft-count-fix3.test.tsx` C2 "an edit in another week follows the meeting back after Redo".** It expects Thursday 1 and the clock 1. By E5 the Redo line is stored on 21 Jul (next week), so v3 gives 0 and 0. The plan's table lists only C2's "proof 3" and its control. Proved from how Undo and Redo lines are dated. Fix: add it to the table as 1→0, citing D4049.
- **c. A22 and A11** — see findings 1 and 3.
- **d. A3 (seen = false)** — see finding 4.

**8. Wrong claims about the code, and places a builder would have to guess.**
- **a. Helpers `newcount.ts` cannot reach.** The table calls `publishVer`, `withdrawVer`, `isPubSwitch`, `verPush` and `verPop`, and parses sign-off labels the way `signLine` does. All are private to `changesmodel.ts`, which will import `newcount.ts`. The plan allows `newcount.ts` five imports only (T27 checks this) and says these helpers "stay, untouched". Fix: move them into `newcount.ts`, export them, and have `changesmodel.ts` import them back.
- **b. `unitsOf` cannot move "as it is" with three changes.** It calls `membership()` (which the plan says stays in `changesmodel`), uses the deleted `Place` type and reads the old `p.kind==='pl'` input branches. Its input part has to be rewritten for the new inp, detail and member kinds.
- **c. Moves cannot pair with an input's member cells.** Member and detail cells have `date: null`, so `people()` and the moves map key on `null|<man>`:
  - a man taken off a seat and put into an input the same day reads 2, where rule 7 says it is one move;
  - on the clock, a man out of one input on Monday and into another on Friday wrongly pairs into one.
  Fix: each day's call stamps that day on the cells; the clock groups by each of a cell's days.
- **d. `readHidePlace`** returns undefined for a plain `hide:<key>` place; it reads only `hide-row:`. Following the table literally crashes on the changes-fresh warning test. Fix: fall back to `pl.slice(5)`.
- **e. Table order for "Sign-offs cleared".** The first row ("`pl` starts `sign:` and has `pv`") also matches the new `sign:*` line, which then becomes a box called `*`. Fix: state the order, `sign:*` first.
- **f. Wrong proof references in the test table.**
  - T16: `zz-proof-opus-1` is a Friday sequence expecting 2, not "Thu 1". It also asserts `mine.boxes`, a field this build drops, so `npm run build` fails if it is copied as told.
  - T17: Fable's finding 3 is proof file `zz-proof-fable-2`. File `-3` is the Leave War remark set, whose case (d) expects the opposite of D4049.
  - T18's "Fable finding 1" is proof file `-7`.
- **g. Small ones:**
  - `editlog-unit.test.ts` line 16 also imports `elogInputDays`;
  - T28 must read `(r as any).boxes` once the field is gone;
  - `editlog.ts` also loses its `./publish` and `./inputs` imports entirely.

**9. The rule 6a sighting un-folds an unseen new row.**
- **Sequence:** Hex adds a ground row and gives it a title, two times and three men, all unseen: 1 new. Saber types its remark: 6 new.
- **Why:** her sighting makes the arrival known, so every detail counts on its own. This is inherited from the current build, not new in v3.
- **How sure:** reasoned.
- **Fix:** a sighting only makes a later removal count; it never cancels an arrival's fold.

**10. The random run cannot catch an under-count.** Its properties (a)–(e) prove only that every count can be cleared. Hidden changes like finding 2 pass it.
- **Fix:** add an oracle. At each "mark", snapshot the day as drawn (the rows, `signShown`, the inputs on the day, the Blue/Red answers). After each of Hex's steps, assert that a changed day means a count above 0, apart from the stated changes that write no line.

**11. A doubt on the hidden-warning case (D7).** v3 counts 1 for a hide whose man and warning are gone. The day as anyone sees it is unchanged, and D4048 asks whether the day is still different. Low confidence. It goes to him with E4, not as a fault.

## Verdict

- **Design:** it holds on clearing — every count is listed and "Mark all as seen" clears it. It does not yet hold on correctness. Rule 8's placing (findings 1 and 15's twin case under finding 1) and the cell identities in findings 2–6 need changes before code.
- **Plan:** not buildable as written. At least A22, A11, A3, two changes-fresh tests and fix3's C2 Redo test go red against its own "stays green" list, and items 8a–8f leave the builder guessing.
