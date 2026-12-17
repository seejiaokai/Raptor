**My recommendation: yes, count each change, not 1 for the whole day.** Today the app lumps three different things into a single "1". That breaks your own pattern: two people's CATs are two separate things.

| What changed after the day went out | Counts | Why | Example |
|---|---|---|---|
| One person's CAT | 1 | One person, one change | Viper goes C to B: 1 |
| One person's CAT and SXO together | 1 | Same as "a flight's words and marks read 1": all of one person's printed marks are one group | Viper is upgraded and made SXO: 1, the line names both |
| Two people's CATs | 2 | Separate people are separate things | Viper and Bane both upgraded: 2 |
| A person posted out who is printed on the day | 1 | One act. If his CAT changed too, still 1 for him | Ranger posted out: 1 |
| Brief setting changes five flights with no brief typed | 1 | One setting, one act, like stores on four jets of one line. The line names the five flights | Brief lead goes from 1h30 to 1h45: 1 |
| One new kept warning | 1 | Each warning is its own thing to read, like each traffic line | A new double-turn warning: 1 |
| A warning disappearing | 1 | Readers of the published copy still see it, so it is a difference | That warning clears: 1 |
| The same warning, new wording | 1 | One warning changed, not one gone plus one new | 1 |
| A person on three published days, CAT changes | 1 on each day | Each day is its own published record, signed and re-issued separately | Tue 1, Wed 1, Thu 1 |

Rings and flags on a puck never count by themselves. They belong to their warning.

**P3 in two lines:** Count per person (your lean of 2 is right), with all of one person's marks read as 1. Count each kept warning as 1 and the brief setting as 1 for the day.

**What it costs:**
- Numbers get bigger. One edit that raises three warnings reads 4 (the edit plus three warnings), where today it reads 2. Each one is a real line someone must read, so I think that is honest.
- A CAT change that also raises a kept warning reads 2: the person and the warning.
- This touches the published record and the sign-offs, so it is high-risk work: full bug check and a walk.

**S13:** I agree warnings stay "pending" only, because nobody typed them. I would let a person's marks and the brief setting count as "new", because someone did change them. Your call.

**For the host**
- I read the code only; nothing was changed or run.
- "pers" is the ground-crew flag (rear seat only; `engine/avail.ts` line 482, `isPersonnel` in `engine/people.ts`). It joins the person's group of marks.
- The bundle is one entry, `warn:<day>`, from `warnDelta` in `raptor-port/src/engine/publish.ts` (about lines 884–898), counted at line 392.
- No new saved data is needed. The version already keeps marks per person (`snap.pa`), the warnings list (`snap.w`) and the brief lead (`snap.rv`).
- Suggested entries: `pa:<day>.<person id>`, `rv:<day>`, and one per warning keyed like `hidePending` does (a fingerprint of the warning's key with callsigns folded to ids, so a rename or re-sort does not drop sign-offs).
- The "same warning, new wording reads 1" row needs a matching rule (code plus who plus place). Not designed here.
- Keep these existing exceptions: a deleted person is never compared; a crowd-only person has no "posted out"; SANS is read on the day's own date; the SANS-availability single-act rule; the `crewWhy` words; live warnings (`LIVE_ON_FACE`) stay out of the comparison.
- Sign-offs are bound to these entries (`pendingKey`). Check that splitting does not drop signatures on days already signed. Check `ui/pendlist.ts` lists the same items the count counts.
- Not searched: the full rulings rows for earlier rulings on this count beyond those cited in the code comments (D186, D321, D327, D109, D113, D2313).
