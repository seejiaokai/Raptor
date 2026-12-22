# The change history tells a changed remark by its days (round 15, rows 15, 22, 23; Q-d)

**REPLACED the same night: built at 6bf94e37d9, failed both blind reads (D4340). The design that stands: `2026-12-23-lw-round15-history-one-subject-plan.md`.**

23 Dec 26, chat 530. Two fresh designers worked blind on the same returned fault, one Opus and one Fable (D4336, D4340).
Both named the same cause and the same rule. This is the one built, taken from both. It replaces R1 of
`2026-12-22-lw-round15-redesign-plan.md`.

## The cause

A line such as "remarks: Trip → Private" is about a man's DAY. The app worked it out by comparing a RECORD with itself, before
and after the press. The Leave War changes which record carries a day all the time: a join makes two one, a refusal cuts one
in two or turns it into a bid, a Move files it afresh. So the line named days that never held the old words, or was not
written. Three cures each paired one more record with one more record; the next shape was always outside them.

## The rule

For each half-day an input held before the command, ask what stands there now, and tell each old value on exactly the days
that held it, in the history of the squadron that is the man's on that day (D263, D2243).

What stands there now, the first that answers: a Move says where the day went; the same record, if it still holds the half;
what CAME to that half in this command, a leave or a bid (absences only); the same record, wherever its days are now; nothing,
and the delete's own line tells it.

## What is built (`src/state/changelines.ts`, `src/engine/editlog.ts`; `leavewar/sync.ts` is not touched)

| Part | From |
|---|---|
| `WORDS` (the three things compared), `newcomersOf`, `wordLines`, `lineAbout`; gone: `wordsOnly`, `into`, `stays`, `joined`, the Move exception | Opus |
| An input handed to other people still tells its changed remark; two leaves of set hours in one half never tell each other's remark; the squadron and the line are looked up once a day, not once a word | the blind reader of 22 Dec |
| One line for one old value, though two separate leaves held it ("LL 20 Jul, 22 Jul · remarks"): one man, one kind of absence. Any other input keeps a line of its own | Fable |
| An Undo's own line claims only the exact days of a line that keeps them, never the gap between two leaves | Fable |
| An Undo or Redo told in two squadrons is told in each on that squadron's own days, and on any day neither was told of. The step's lines are remembered with their days (`elogStepUnits`) | new: the reader's point 3, which neither design solved |

**Not built, waiting for the owner's look (D1625):** naming the half, "LL (AM) 20 Jul · remarks". Two halves that said different
things are two lines alike but for the old remark.

**Filed, not built:** a file added to a waiting bid writes no line (D3247, [DOC-ONE-BUTTON]); an input shared by men of two
squadrons is told in the first man's history alone (as today).

## To tell the owner

1. Two separate leaves with the same old remark, changed in one press: one line where there were two.
2. A leave across a man's move to another squadron is told in both histories, each its own days; so are its Undo and Redo.
3. On the Inputs page, a leave moved or made longer and re-worded in one save: the remark is told on the days that held the
   old one. The dates' line still shows on both.
4. A remark changed in the press that refuses a leave is now told. Refusing one whole leave with a remark told nothing.
5. Q-d: a leave wholly after his move, changed from the old squadron's war, is told in the new squadron's history alone.
   Both designers would leave it so.

## Tests

`src/state/changelines-words.test.ts` reads each half-day from the stored leaves and bids before and after every press and
holds the history to the difference: 25 joins by 3 presses, 36 cuts, 36 pairs of halves, moves, replacements, a squadron move,
the Inputs page, hand-overs, set hours, and two worlds of 45 presses drawn by lot. `src/leavewar/words-by-days.test.ts` is
Fable's own table of 31, written blind. No existing test is turned over.
