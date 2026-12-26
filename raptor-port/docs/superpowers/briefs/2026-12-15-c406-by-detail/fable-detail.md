**Check of "A by detail" — blind read (Fable 5.2). Read only; nothing changed or run.**

Read: `raptor-port/src/engine/editlog.ts` (whole), `raptor-port/src/ui/changesmodel.ts` (item filing, the Undo netting, the place model's head), `raptor-port/src/state/changes.ts` (the bookmark), the line writers in `raptor-port/src/state/changelines.ts` and `raptor-port/src/ui/board.ts`, `fable-summary-v5.md`, the scheduler page's History lines and D3955's full row. Not opened: the `redteam3-*` reports and the c401 folder.

## 1. Can it hide a change, or leave a count that will not clear?

**A count that will not clear: none found.** The count and the button read the same unseen lines, and the button marks lines by their own identity. One condition: the heading must file a line on a day by the same rule the window uses for that day.

**Hidden changes: three, one of them in the sketch itself.**

- **H1 — Undo of a change you had already seen (the sketch's rule 4, "already built").**
  - Steps: Hex puts Rune on VIPER. Saber marks all as seen. Hex presses Undo.
  - The built netting drops every Undo line and every undone step, whoever saw what. Heading reads nothing; it should read "1 new" (D3466).
  - Same with Redo: Hex changes and undoes, Saber marks seen, Hex presses Redo. Reads nothing, should read 1.
  - Fix, small: an Undo cancels a change only when both lines are unseen. Otherwise the Undo or Redo line counts, on the detail of the step it names. With no step line loaded, it is its own "1".
- **H2 — crowd places are filed by position.** A man's place in a meeting or crowd row is a number, and the others shuffle up with no line.
  - Hex takes Bane off place 1, then Ace, now in place 1. Both lines share one address: reads "1 new", should read 2 (D736). An under-count, not a blank.
  - With rule 5 it becomes a blank: Hex takes Bane off place 2, Saber later adds Viper and he lands on place 2. Her own line "settles" Bane's removal, which she never saw.
  - Fix: on any row holding several people, file by the thing plus the man, never the place.
- **H3 — the 2,000-line limit.** Unseen lines older than the newest 2,000 are gone from both the count and the window. After a long absence the heading under-reads. Today's build has the same gap.

**Not hidden, but coarse.** These write one line with no address, so a wholesale change reads "1 new":
- a saved plan switched in;
- a version loaded onto the working copy;
- a day template applied;
- Sort all.

**Two to watch:**
- A Quals change (CAT, seat) is filed on the day it was made, not on the schedule days whose pucks it changes. Those days show nothing.
- At the database step the bookmark is a position by each device's clock. A line from a device with a slow clock can land behind the bookmark and never be new. One browser today, so not live.

**Checked, no hide found:** moves across days, an input moved between days, signatures, a signature cleared later, two schedulers at once (lines arriving between drawing and pressing stay unmarked), an Undo covering two days, lines from before addresses existed (each its own "1").

## 2. Do the lines carry enough address?

**Mostly yes.**
- Cells: a row-anchored key.
- Rows added or removed, a cancel, a hidden warning, a signature box, a note: a place.
- An input's details: the input plus the field.

**No usable address — each line would be its own "1":**
- Plan created; plan switched in; version loaded; day template applied; "Every section sorted".
- The day's "no OIL earned" switch; one man switched on or off earning; "earns nobody any OIL".
- "Sign-offs cleared" (one line for all four boxes).
- A calendar note of people: words, moved, each man. It carries a date but no note id.
- Leave War lines: the man and the day only.

Effect: toggles over-count (switch on then off reads 2). Sign four boxes then "Sign-offs cleared" reads 5 on a day that is back as you knew it. Never a blank.

**Folding a new or deleted thing works** for rows: the row's hidden id sits in both its "added" line and its cells' keys.

## 3. Everyday cases

| Case | Pending | A by detail | A by thing |
|---|---|---|---|
| New line, four details | 1 | 1 | 1 |
| Two details on an existing line | 2 | 2 | 1 |
| A move | 1 | 1 | 1 (2 if both groups are counted) |
| A move dragged back by hand | nothing | 1 if both legs pair as one move, else 2 | 2 |
| A swap in one formation | 2 | 2 | 1 |
| A man added to a re-timed meeting | 2 | 2 | 1 |
| Four boxes signed | 4 as ruled | 4 | 1 |
| A change and its Undo (both unseen) | nothing | nothing | nothing |
| Your own later change to the same detail | not counted | nothing for that detail | still 1 if the thing holds another unseen line |

## 4. Building it

- **Time:** about 2–3 days with its tests, then the check.
- **Risk:** medium. It only reads, and nothing can strand. The risk is filing: H1, H2, and matching a new row to its details.
- **Saves:** nothing new. The bookmark exists.
- **Speed:** one pass over at most 2,000 lines, remembered between draws as the present count is. It must file by the stored address text, not by the window's item lookup, which searches the live week for every line. Then it is well under a few milliseconds on a phone. Not measured by me.

## 5. Rulings it bends

- **D3461, D3462, D4048 — put back by hand reads nothing.** Here it reads 1. The same family: a thing added then deleted unseen reads 1, and signed then cleared reads 1 or more.
- **D4048 — "changes that still leave the day different".** It counts details touched, not differences.
- **D3466 — a seen change put back by Undo reads "1 new".** Broken unless H1 is fixed; then kept.
- **D736 — each man is one.** Bent by H2 unless crowds are filed by man.
- **D3956 — one input counts once.** Kept only because rule 4 folds an input to 1. So a meeting's time plus remark reads 1 while a typed Ground row's time plus remark reads 2. That matches pending, but looks uneven.
- **D4049 — new on the day it was made for.** The window today also lists an input's detail lines on the days the input covers now. The heading must use the line's own date, and the two then differ. Harmless, but not what D4049 says of the window.

**Rule 5 is not an extra.** It is already ruled: D3955, narrowed by D4049. Leaving it out would bend those. It is safe only if "same detail" means the exact same address, with four exclusions:
- never a folded new or deleted thing;
- never a crowd place by number (H2);
- never a line with no address;
- not while your own change is undone.

## 6. Verdict

**A by detail, on three conditions: the Undo rule is fixed (H1), crowds are filed by man (H2), and the address-less lines are accepted as "1 each".** It then matches pending on every everyday case except put-back-by-hand, cannot strand a count, and its remaining gaps (the 2,000 limit, Quals) are the ones today's build already has. A by thing is safer to build but reads 1 where pending reads 2 or 4, which he would notice daily.