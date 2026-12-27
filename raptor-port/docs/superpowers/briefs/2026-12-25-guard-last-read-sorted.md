# The guard's last read: every find, sorted by whether it can happen today (chat 593, 25 Dec 26)

Four fresh, blind readers read `2ac64c6385` (seats A, B, D Opus, C Fable; A and B in Astra's seats, owed). Reports, their failing tests and trial cures, on his PC: `D:/raptor-work/593/read13/`. The host has run C1 only; the others are the readers' own runs.

**The sorting question (D4568):** does a ruling settle it, and can he meet it on screen today? No leave, remark or file was lost in anything they pressed.

## Can happen today
| Find | What he meets | What to do |
|---|---|---|
| D's F1, and B's F2 (the Undo road) | One man, two squadrons: with 149 on screen his Undo takes back a 142 input; back on 142, a step of the Leave War can no longer be undone | **Build his own rule for inputs, never a patch:** Undo and Redo reach only the squadron in view (D2593), the grey arrow's words D4248, D4252. [UNDO-REFRESH-ANSWERS] 2, brought forward. `undo/timeline.ts` `inUnitView` takes a step whose ids name no squadron in any view: an input, a person, an account |
| B's F4 | "Refuse" tapped THREE times quickly: the third may place leave | Small cure tried by nobody yet: `ui/AskCard.tsx` `eatAnswerTwin` keeps its guard till the half second is over. Measured in a test's own layout only: see it on a real phone size first |
| D's F3 | A man refusing his own two leaves reads "Open his 24 Jul" | Words only (`leavewar/sync.ts` `putBackWhy`), with the usual words read; one job with the draft "Open your 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." |
| A's F3 | Nobody meets it: a blind spot of the history's own check with half days | `src/testing/history-rule.ts` rule 8, small |

## Cannot happen today: not worked on, filed at their step
**Needs another person's change to arrive while his Undo list stands** (another device; the list empties at every sign-in, `undo-contract.md` §4). For [UNDO-LIST-MOVES-ON], before the shared database:
- C's C1: his step undone and redone, then another's approval: the wrong man named, the list stuck. Run again by the host, 4 of 7 fail.
- A's F1 = B's F1: his own later entry, approved, cut or re-typed by another, has a new id: the list stuck.
- A's F2 = B's F2 (the Redo road): a medical brought back by an Undo, then re-worded by another: Redo stuck. New with the small cures.
- B's F3: the wrong man named where an entry was made longer since.
- B's Q1, Q2.
- **Cures tried, none in the app:** the host's, one rule for `standingSince` that cures C1 and D's F1, no old Undo test fell (`host-trial-standingSince.diff`); A's `proto.py`; B's `tryfix.diff`; D's `trial-fix.patch`.

**Needs a man moved between squadrons as well** (no screen can): D's F2 (the refusal's words still hint that something stands in 149's war) and D's Q1. For the Transfer step.

**Not shown:** C's Q1 (the stricter double-tap guard replaced by the weaker in one press), B's Q3. Dropped unless a test shows one.

## To judge first in the next chat
**The small Undo cures (`31c8cb80be` to `4ad5a178f7`) mend shapes that need another person's change, and broke two medical roads and the squadron road.** He chose them on 25 Dec without being told that such a change cannot arrive today. Whether they stay, with the one-rule cure, or come out of this job whole is the agent's to work out against the tests, by a reader who did not build them; he is told the result, not asked.

## GitHub's full run 51753953784 on `72b69635cf`: two reds, the rest green
1. **Code check, three lines:** `src/state/undo-wire.ts:303` (a "!" on a maybe-missing result), `src/test-support/undo-leave-random.ts:47` (an unguarded JSON.parse) and `:168` (a look-up in a loop; the line may have moved with `9168d779b6`).
2. **`src/leavewar/movestandard.test.ts`, "fix D1 names the latest change":** expected "Ranger changed this after your action…", now "Saber approved the bid for Tue 10 Feb after your action…". **An existing answer turned by the small cures, which their builder did not name (D4503):** it goes with the judgement above.
