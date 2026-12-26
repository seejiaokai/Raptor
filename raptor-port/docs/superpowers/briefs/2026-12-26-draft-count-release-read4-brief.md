# [DRAFT-COUNT-HANDOVER]: the read of the last two parts (chat 595, 26 Dec 26)

For a fresh Opus 5.6 on high thinking. You wrote none of this. Read code to find faults a person would meet; change nothing in the checkout.

## What to read
1. **"N new" after an Undo.** `D:/raptor-work/595/redesign2/trial.diff` and `changesmodel.after.ts`: the new `newPlaces`, `linesFor`, `entriesOf` in `raptor-port/src/ui/changesmodel.ts`. A builder is putting it into the app now; read the design's own file. The rule, in the shell: `grep -h '^| D4571 |' .claude/decisions-full/*.md`, then D4569, D4567, D3954, D3466, D4133, D4150, D4296, D4292, D736.
2. **Where a pressed change lands.** Commit 0541e98726: `src/ui/changeland.ts`, `interactions.ts` (`landChange`, `cutting`, `flashChange`), `scheduler/03-week.css` (`.chgflash`, `.chgroom`). His D99, D107, D167, D2295, D672.

Do not open the design's report, its random runs, a walk's report or the evidence sheet's findings before your own list is written: they would lead you.

## Your main job
- **A change hidden from "N new" is the worst fault,** worse than a number one too high. Look for a place where the value now differs from what the person last knew, and nothing is counted or no line is marked NEW. Look hardest where the new code leaves early.
- A history cut short at its start (old lines trimmed), a line kept by an older version without its before and after, a history from another tab or another person arriving late, a day never opened, a saved plan loaded, a published day and its amendments, a row deleted and its number used again.
- The landing: a page that moves when it should stand still, scrolls the wrong list, never ends a ring, leaves a cell let out, or throws where nothing is laid out. The phone, the Scheduler Board, his PC at 125%, the ALL AVAIL window open too.
- What one person sees of another: the count and the list must show a member nothing that the day itself does not. Say plainly what you checked for this.

## Prove it
Write every claim as a failing test before you believe it, in your own copy under `D:/raptor-work/595/reader5/` (never open `reader4/`, a stopped reader's): the design's `changesmodel.after.ts` laid over the files of 0541e98726. A `node_modules` link there is removed again as a link (`cmd /c rmdir`), never by a recursive delete. One test file at a time. Nothing on ports 3580 and 3581; close no browser. No encoded inline Node code. No git command that changes anything. One wait a step, at most 4 minutes.

## Not a finding
Harm only to data already stored, where new data is right (D56; the store is demo data). The exact count behind `UNITS_V2`, switched off. A scheduler who is not an admin (D785). An edit so rare that it takes three unusual steps and leaves the number one or two too high: list it in one line as rare, without a proof.

## Report, in your final message, at most 450 words
Each finding: what the person does, what they see, what they should see, how common, the test's name and its result. Then what you read and found sound, and what you did not check.
