# [DRAFT-COUNT-HANDOVER]: the redesign of "stays 1 new", by a fresh Fable (25 Dec 26)

Its words, unchanged.

**Redesign of "stays 1 new" — a fresh Fable, high thinking. Designed from e131394f32 (the model file on disk is still that commit). No app code written; trial in a copy only.**

## 1. The cause
The count asks of each place "what value did you last know?", and takes any line that is yours, or marked seen, as you knowing the value it left — an Undo's or Redo's line included. An Undo teaches nothing: it puts back what stood, and with it what you did or did not know. The first fix closed one route into this (your edit of a box on an unmarked row, `observed`/`seenAt`); the others stayed open: your delete and Undo landing on the thing's own place (row, wave, line, input), your Undo of an edit, and the NEW list, which takes every line after the last known one.

## 2. The rule
**A change that stands undone is as if never written, its Undo and Redo lines with it.** Yours (or one you marked, Undo and all): what you knew is what you knew before it. Someone else's you never saw: never NEW. A chain part known, part unseen reads exactly as today (D3466: a change you had seen, undone by him, is still 1).

Where — `newPlaces` only, three touches (57-line diff: `D:/raptor-work/595/fable/trial.diff`):
- `Op` keeps its lines, `evs: Ev[]`: its own from `set`, each Undo/Redo line pushed in the reversal branch.
- End of the reversal branch: `mine = op.evs[0].known`, `same = every line's known === mine`; on each line of the chain `dead = un && same && mine`, `mute = un && same && !mine`. A Redo clears both.
- The per-place loop reads `evs = p.evs.filter(e => !e.dead)` for `n`, `last`, `lastKnown`, `known`, `since`; `rows` leaves out `mute` lines unless none is left.

It removes nothing built. e131's input place fits and stays: one rule serves rows and inputs, no per-kind code. It saves an input-only mend for delete-and-Undo and a separate filter for claim 3. `observed`, `seenAt`, `covered`, `goneRows` unchanged.

## 3. Cases (Saber looks; "thing" = row, wave, line, input; all run but the publish)

| Case | His thing, unmarked | Marked first |
|---|---|---|
| Your edit of a box | 1; his lines NEW, bar the box you set (D4569) | 0 |
| …your Undo | 1; his line on that box NEW again (the walks' find) | 0 |
| Your cancel, a man put on, an input's row edited or cancelled; Undo, Redo | 1; his lines, none of yours | 0 |
| Your move of an input to Thursday; Undo | 1 on Thursday; 1 on Friday | 0 |
| Your delete (an input's row too) | 0 | 0 |
| …Undo | **1, his adding and fills NEW** (was 4 on a row; 0 on an empty wave and on an input, both hidden) | 0 |
| …Redo; Undo again | 0; 1 | 0 |
| Then his next change | 1, his new line too | 1 |
| His delete, you never touched it | 0 | 1, the removal |
| His delete, you had edited it | 1, the removal (D3954) | 1 |
| His delete, then his Undo | 1; adding and fills NEW, his Removed and Undo lines no longer | 0 |
| His change and Undo unseen, then his next (claim 3) | — | 1, one line (was three) |
| His change, Undo, Redo unseen | — | 1, three lines (as now) |
| Box on a row you know: his change / yours / your Undo | — | 1 / 0 / **1 again (was 0)** |
| Plan switched to one without his new row | 2 (as now) | 1 |
| New row published | 1, same lines (walks; my probe's publish did not take) | 0 |

## 4. Tests first (`draft-count-fresh.test.tsx`, a new describe "D4571 — an Undo puts back what you knew")
- each kind (ground item, programme item, duty, sim, note, wave, line, jet): "Hunter adds it; Saber, unmarked, deletes it: nothing; Undo: 1, his adding NEW, none of hers; Redo: nothing; Undo: 1; marked: nothing"
- "…an input he filed: her delete nothing, her Undo 1, his filing NEW"
- "marked first: her delete and Undo leave nothing new" (row, input)
- "Hunter adds PLANNING with its end; Saber changes the end and presses Undo: 1, his End line NEW again"
- "a box on a row she knows: his change 1, hers 0, her Undo 1, her Redo 0"
- "his change and its Undo unseen, then his next: 1, one line NEW (D4133); his Redo instead: three"
- "a row she edited, its adding undone by Hunter: 1, his Undo's line NEW (D3954)"
- "a change she marked, undone by Hunter: 1; redone unseen: nothing (D3466)"
The reader's five claims go in as they are. No built test must expect the opposite: the 17 files that read the count, e131's four reversals included, pass 750 of 750 on the trial.

## 5. What it could break, what is left
- **One number moves beyond the order:** on a row you know, his unseen change to a box, your change of it, then your Undo reads 1 again (today 0). It is the same rule that mends the walks' find. D4569 says your change settles his; a change you took back settles nothing — an agent's reading, the host's to record or put to him. Keeping 0 there means scoping `dead` to a thing's own place, and the walks' find stays.
- Rare, left: his delete after your delete-and-Undo alone of an unmarked thing, 0 (was 1); a plan switch counts his unmarked row though not shown, one out; your own delete-and-Undo is not a "touch".
- Cost: one filter per place.

**Files:** trial `D:/raptor-work/595/fable/changesmodel.trial.ts`; cases `fable2.test.tsx`, results `out-f2-all.txt` (rule) and `out-f2-none.txt` (e131). The packages link is removed, as a link. For the host: my first suite run went outside the launcher before the guard told me; the later ones used it.

## The chat's answers, before the build (25 Dec 26, about 21:30)

1. Accepted as designed: "a change that stands undone is as if never written, its Undo and Redo lines with it."
2. On a row you know: his unseen change to a box, your change of it, your Undo: 1 again. Kept. D4569 settles his change because you set the box; taken back, his value stands there unseen, and 0 would hide it. An agent's reading, told to him.
3. One addition. His unmarked thing, deleted by you and brought back by your Undo, then deleted by him: 1, the removal NEW, not 0. You knew it was there (D3954), and a hidden change is always mended (D4567). Your delete, though undone, still shows you knew of the thing: it feeds `observed`, and nothing else. If that takes more than a few lines, stop and say so.
4. Left as rare: a plan switched to one without his new row counts it still, one out (one backlog line).
5. The trial's switches (`ENV`, `VARIANT`, `FOLD_KNOWN`, `ownPlace`) stay out of the build.
