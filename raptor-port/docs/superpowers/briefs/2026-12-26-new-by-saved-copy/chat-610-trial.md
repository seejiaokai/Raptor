# [DRAFT-COUNT-HANDOVER] The trial of the "N new" plan (chat 610, 27 Dec 26): the helper's two reports, word for word

Tests only, by a fresh Opus in a private copy of the release's code (340ee7b0d9); no app file changed. Its files are beside this one as `zz-plan-*.txt`. The host's own
runs, and what the plan took from it: `../../plans/2026-12-27-n-new-plan.md`, section 11.

## First report

**1. Does the design hold?**
Yes in shape, no as written. Going back from now to her bookmark and laying her own steps on gave the right day and number in every worked case. It failed in random sessions until I added the points in section 3. On the last fresh seeds, 4 sessions of 270 still disagree. It is fast enough.
Example: he types 14:20 over 14:40, she types 14:10 (reads 0), she presses Undo, and his 14:20 reads 1 again.

**I went past your limit of two mending rounds.** The method changed four times after the first D runs: plan ids, input rows, old marks, then the rows of deleted inputs. I stopped with the four sessions unmended.

**2. Results**
- **A: pass.** 70 days and their inputs there and back the same; 2,086 single changes likewise.
- **B: pass, with one known gap.** 198 kinds of day detail, 1,470 changes: none unread, each number equal to "pending"'s. All seven parts I hid on purpose were caught. Meeting and leave details and all six printed marks pass. Gap: I skipped an input's "on the programme" mark, and D shows it matters.
- **C: pass.** 45 of 45 (17 reads 0, 36 reads 1), 12 of 12, and all 21 tests of the new cases.
- **D: not clean.** Last run, new seeds, after the last mend: 270 sessions, 91,460 readings. The number differed in 39, the whole day in 34, in 4 sessions:
  - *q_plans 41021* (record 1, should be 0): the record is wrong. An Undo of a plan pick also restored the parked plan; I record only the plan in front. Confirmed by printing both.
  - *q_mix 41028* (record 0, reference 1): he withdrew a day and a waiting meeting landed by itself. I dropped the "on the programme" mark; "pending" counts it.
  - *q_mix 41001 and 41024* (record 2 and 3, reference 1 and 2): the reference omits a changed last day or time. In 41024 the time really moved 09:00 to 10:00, so I think the record is right. Cause not proven; probably the same mark.
  - The run before that mend failed 7 of 270.
  - Six parts of the record broken on purpose were each noticed by the reference.
- **E: the record and the reference agree on all four.**
  - *Saves 514:* Hunter himself moved the meeting off Friday, and the other was added and deleted unseen. Reads 0; should be 0.
  - *Plans 513:* Saber put Plan A in front; the third man picked B, then undid it. Reads 2; should be 2, because his Undo uncovers Saber's switch.
  - *Plans 515:* Hunter picked B, which holds Saber's unmarked item. Reads 1; should be 1.
  - *Publish 518:* Hunter withdrew and undid it, then Saber withdrew. Reads 0; should be 0 by D4292, as he never issued or marked it.
- **F: time for the week's seven numbers** (test rig, not a browser): 20 ms with no steps, 21–27 with 200, 58–63 with 2,000. One save takes about 2 ms to record. Bytes a step, in the 2,000-step run: middle 91, 95% 2,289, most 4,467.
- **G: yes.** It reads "1 pending" after untick, no chip is drawn, and the four names fall. A store the jet was published with goes off and on to 0. Already filed as [PUTBACK-EMPTY-VALUES].

**3. What the plan must say differently**
1. A save records changes to **every** plan of the day, parked ones too (41021).
2. A bookmark per plan as well as per day: her Mark showed her only the plan in front.
3. Keep her **earlier** marks of a plan while a copy made from it is unmarked. One last number loses what she knew when it was copied.
4. Her own Duplicate leaves her screen's known day alone, or it hides his unseen switch.
5. Name an input's row by its input: the app gives it a new id each time it lands. A deleted input's row that a picked plan still prints is that same row.
6. A row she knows only through a mark on another day stands where it does today, or a false "order" appears.
7. Marking an input marks every piece cut from it.
8. Record whether an input is waiting or on the programme.
9. A person's step holds only what a day prints. The first people edit otherwise wrote 61 steps, one a man.
10. Before comparing, treat a store ticked off as never ticked and an empty crowd place as absent, or "new" copies G's fault.
11. For printed marks, the day keeps each man's number at the first issue that printed him.
12. Order: redo only the pairs she turned, on her copy; for Ground, use the order as drawn.

**4. Files** (all in `D:/raptor-work/610/trial/raptor-port/src/ui/`)
Method: `zz-plan-boxes.ts`, `zz-plan-book.ts`. Reference: `zz-plan-ref.ts`. Sessions: `zz-plan-gen.ts`, `zz-plan-watch.ts`. Cases' world: `zz-plan-world.ts`. Tests: `zz-plan-a`, `b`, `c1`, `c2`, `d0` to `d9`, `e`, `f`, `stores`.

A builder would get wrong:
1. Plan ids: `dr3` is reused after a delete. Lasting ids must survive Undo and Redo.
2. In-time and traffic lines need saved ids.
3. Opening a week changes things; that is nobody's step.
4. Picking a plan lands inputs again; that is not work on the input.
5. Undo is not always newest-first: a Redo can come between.

**5. Not checked**
- The reference is mine too. It shares no code, but it uses the same worded rules and the app's own "pending", so agreement cannot expose a wrong rule. I corrected it several times (plan ids, Undo after a later Redo, detail order, how a deleted input's row is named).
- Own hours, Leave War moves, two-week inputs and Ground drawn by time are in C only, not in random sessions.
- Two devices saving at once, stored size over months, trimming old steps, real browser speed, and the 149 schedule beyond part A.
- In G, the line on Edit Schedule was put in by data; on the Board it was pressed.

FIND 1 | TODAY | an admin ; Scheduler Board ; + Line on a wave, sign the four names, publish the day, C on the new jet, 2 TKS, 2 TKS again: "1 pending" stays | D98: breaks it
HIS TO DECIDE: when someone withdraws a day and a waiting input lands on the programme by itself, is that "1 new"?

## Second report, after one more round

**Not clean yet: one hidden change remains in the method, proven and left alone.**

**The points**
- **Duty row, 810903 (hidden change), a new cause, mended.** Extra names were slipway and nact. Saber took nact off. Hunter, not having seen that, took off slipway. My record then dropped the whole list, nact with it. Now only what she removed goes. Reads 3 and 3.
- **1. Every plan at each save: done.** 41021's seeds were not re-run. The reference had the same gap (920707, 920708, 920904): the app's parked Plan A had changed while the reference kept the old one. Mended there too.
- **2. Waiting or on the programme: done.** It is the same whatever week is open; tests added. The mark caused all three:
  - 41028 reads 1.
  - 41001 reads 1.
  - 41024 reads 2.
  - The reference was right. I was wrong to favour the record: "pending" folds times and words into one line when the place moves.
- **3. 810709, and 810911 too: the reference was wrong.** Hunter duplicated a plan, Saber typed on the copy, and Hunter undid his Duplicate. The app moved Saber's line to the original, and the reference called it Hunter's own. He never marked it there, so it is new: record 2 was right. Reference mended.

**Last run** (seeds 920101 to 920901): 243 sessions, 82,484 readings, **0 numbers and 0 days differing**. The first pass had 23 of each, in those three sessions, all the reference's fault. So this zero is on seeds I had already repaired the reference against. Files a, b, c1, c2, d0 and e pass.

**Extra unused seeds** (930301, 930701, 930901): 81 sessions, 33,540 readings, 1 number and 5 days differing. They ran before the reference's last correction (order of its steps, 810901); 930301's file and 12 sessions of 930701's were re-run after it, same result.
- **930301: a hidden change, new kind, proven, not mended.** She duplicates a plan, he types on the copy, she marks, then undoes the Duplicate. The Undo carries his work to the original plan, and my record counts all of it as hers. A direct test (`zz-plan-carry.test.tsx`: she marks, then he types, then she undoes) reads record 0, reference 1.
- **930708:** same number, two Ground rows in another order. The reference misses a deleted meeting's row that a plan still prints. Values printed; left alone.

**What the plan must say**
1. A step holds every plan's changes, parked ones too.
2. Emptying a list removes only what she took off.
3. Record an input's place from its own days, never from the app's mark for the week on screen.
4. An Undo or Redo is hers only for the details her act wrote. Anything it carries stays its author's, also after a Mark. **Not built or tried.**

**Not checked:** point 4's cure; timing and step size since these changes; part G again; the rest as in my first report.

FIND 1 | NOT THE APP | zz-plan-book.ts: an Undo after a Mark hides another person's change it carries
FIND 2 | NOT THE APP | zz-plan-ref.ts: 930708, the place of a deleted meeting's row
FIND 3 | NOT TODAY others-change | D148: breaks it
