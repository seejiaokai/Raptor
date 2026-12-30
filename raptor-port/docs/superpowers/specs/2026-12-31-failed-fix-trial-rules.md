# After a failed fix: the trial of ten bugs (his D4870, 31 Dec 26)

The rule's full row: `grep -h '^| D4870 |' .claude/decisions-full/*.md`. The ten are counted in `OUTSTANDING.md` [FAILED-FIX-TRIAL]. Why, with the
figures: `../briefs/2026-12-31-bug-check-stats.md`; his words: `../briefs/2026-12-31-astra-fix-his-words.md`. In force only from his "merge live".

- On trial until ten bugs, counted across all chats, have reached Fable (one fix failed, or a reader calls the design wrong) [D4870, D4597, D4340]:
  1. Before any fix: show the bug in a failing test, list its nearby cases from the readers' whole reports, and give each a test the fix must pass. The tests stay. The order asks for the simplest complete fix, never the smallest change. A known gap is fixed or told to him.
  2. The fix fails once: no second patch by Opus. A fresh Fable, with no Astra beside it, finds the cause and redesigns. Opus builds.
  3. The same fault is still there or comes back: a fresh Astra, on extra thinking, redesigns alone. A fresh Opus first writes down how a cure could fail, then sees the design and accepts or refuses it on evidence, never putting its own in its place. Opus builds. Astra unable to run: a fresh Opus redesigns alone.
  4. That fails too: stop, tell him what keeps defeating us and recommend a way on. Ask him only where the feature itself must change.
- Beside it: the usual code reads of each fix stand [D4341]. Astra's reports give proof and a test that catches the bug before a long fix, and mark what is only suspected. For each of the ten, record in [FAILED-FIX-TRIAL] the tries, what came back and Astra's allowance spent. If two of Astra's first three redesigns fail, tell him at once. After the ten he decides [D4870].
- The agent's readings: step 1 and Astra's reports hold for every bug meanwhile; it holds in the multi-squadron build too; a design the Opus refuses goes back to Astra once, and refused again counts as failed [D4870].
