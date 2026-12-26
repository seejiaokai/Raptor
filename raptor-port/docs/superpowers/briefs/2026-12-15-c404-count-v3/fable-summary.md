**Model: Fable 5.2 (claude-fable-5-2).**

Both files are written; nothing in the repo was edited or run (read-only, every number is reasoned, not tested).

- `D:/raptor-work/404/design/fable-design-v3.md`
- `D:/raptor-work/404/design/build-plan.md`

## What changed from v2

1. **D4047:** every "goes when I open" now reads "goes when I press Mark all as seen". Nothing is built for it: `ChangesWindow.tsx` already has the button as the one caller of `markSeen`, and the plan tells the builder not to touch that file. v2's Q4–Q7 fall away.
2. **D4048 / D4049:** v2's Q1, Q2, Q3 and Q8 are stated as his answers; §5 is replaced; E1–E3 are kept as worked examples of rulings. Every ruling in §4 now reads SAME.
3. **Three places where v2's table disagreed with v2's own rule, corrected and named:**
   - **A box signed again after a change to the day emptied it (new example E4).** v2 said "nothing". With no saved copy of the boxes (D4048) the rule gives "2 new": the man and the fresh signature. Today's build reads 1. Six built tests change for it (round 3's C1 ×2, round 4's D2 ×4).
   - **A row you typed on that someone else then deletes.** v2's rule 6 would read nothing, which breaks D3954 and the built A25 test. I wrote down what the build already does as rule 6a: your own or seen change to a detail means you knew its row or input was there. It is not a new idea, but v2's readers have not seen it.
   - **A hidden warning whose man has gone:** counts 1 until marked seen, as v2 said; the built D7 test changes from 0 to 1.
4. **A consequence of D4049 spelled out (E5):** a remark added while a meeting stood in another week shows in that week, not on the day the meeting stands on now. Round 4 built the opposite; it comes out.
5. **Made exact, where v2 was loose:**
   - which Undo lines are one press;
   - a publish and the four boxes it empties count as one;
   - where a cell counts: its own day, or for an input the days stored on its carrying line.
6. **One writer more than v2 listed:** the "Sign-offs cleared" button's line names no box today, so it must say its place.
7. **One v2 writer left out on purpose:** the Leave War's own move and delete lines. A war move files a new record, so I could not settle a safe place for "the same leave" by reading. Such a line counts 1 until marked seen; a move there and back by someone else reads "2 new" where D3462 says nothing.

## The plan

**9 steps:** baseline → tests first (red/green recorded on today's code) → the new pure file `src/ui/newcount.ts` → wire it into `freshOf` and delete `newPlaces` → three writers → the one listing rule → the random run → documents and comments → the full set.

- **Tests:** 28 named tests, each titled with its ruling, plus the design red team's nine sequences, synthetic-line tests, and the random run adapted from Fable's round-4 tool.
- **Built tests that change:** listed one by one with old → new numbers; several blocks are marked "re-derive and report" because I could not work their numbers out by reading. Any other red is a finding to report, not to edit.
- **Guard test:** `newcount.ts` may import only five named modules and may not contain `DAYS`, `SCHED`, `signShown` or `boxes`.
- **Do-not-touch list:** `ChangesWindow.tsx`, `state/changes.ts`, the rules engine, `slots.ts`, the memo keys, any word or button size.

## For him to decide or know (in the app's words)

1. **To decide — a box signed again.** Hex signs CUR CK on Friday and you mark it seen. Hex then adds a man, which empties the box, and signs it again. The day's heading would show **"2 new"** (the man and the new signature); today's build shows "1 new". Both are listed in the changes window and "Mark all as seen" clears both. I recommend accepting it: showing 1 would need a saved copy of the boxes, which D4048 rules out. This is the agent's reading of D4048 with D4049, and a "no" is a design change, not a tweak.
2. **To know — the other week.** A remark Hex adds while a meeting sits in next week shows as "1 new" on that day next week, and nothing on this week's Thursday once the meeting is moved back. This follows straight from D4049.
3. **To know — one Undo over two days.** Pressing "Mark all as seen" on either day clears both (already recorded with D4048).
4. **To know — Leave War moves.** A leave moved on the Leave War and moved back by someone else shows "2 new" until marked seen. It is filed as a limit, not built.
5. **To know — a hidden warning whose man was then taken off** still shows "1 new" until marked seen (v2 says this was already put to him).

## Not checked — the plan tells the builder to check and report each

- Whether a crowd's "add at the end" line stores the place reached.
- Whether removing a wave writes a place for the rows under it. If not, one writer in `board.ts` needs them, or a removed wave will not take its lines' details and Blue/Red answers with it.
- Whether the five key helpers `newcount.ts` imports read only their argument.
- What the `inputs-readers` guard asks for once `editlog.ts` reads no inputs.
- That a tap on the Tuesday remark lands on the meeting on Thursday; this is unchanged code and needs a walk.

The second blind red-team round recorded with D4048 has not happened on v3. E4, rule 6a, the publish unit and the day-placing rule are the parts no reader has seen.