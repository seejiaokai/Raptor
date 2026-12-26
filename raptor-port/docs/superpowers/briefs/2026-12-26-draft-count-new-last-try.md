# "N new": the last try (his "A", 26 Dec 26, chat 598; D4580)

**His words:** "A", 26 Dec 26, 12:12, to "What should I do with the day count's "N new" number?":
- A (recommended): one last try with the two-line cure. If it hides an everyday change again, the number comes out.
- B: take the number out now, until the database step.
- C: keep it as on the preview, where your own edit and Undo can hide someone's move.

**The right count, told to him and not disputed.** Saber has marked a Thursday meeting seen. Hunter moves it to Friday and adds Ranger in one Save: Thursday "1 new" (it left), Friday "1 new" (it arrived). He takes Ranger off again: both still "1 new"; the meeting stays on Friday. Hunter moves an input, Saber edits it herself and presses Undo: "1 new" again.

| | Friday, Ranger taken off again | After Saber's own Undo |
|---|---|---|
| This branch now | 1 new, right | nothing, wrong (findings 24 to 27 of the sheet) |
| `claude/count-redesign2-598`, f40b6c0f41 | nothing, wrong | 1 new, right |
| The same with the cure | right in tests, not walked | right in tests, not walked |

## To build, on `claude/draft-count-handover-360`
1. `git cherry-pick -n f40b6c0f41` (its parent is f299027e50). No commit since that parent touches `changesmodel.ts`, `draft-count-fresh.test.tsx` or the two new test files here; `OUTSTANDING.md`, `file-map.md` and `ui-contracts.md` did change, so expect clashes in those alone and keep this branch's records.
2. The failing tests first: the fifth read's (`2026-12-26-count-read5/r5b.test.tsx.txt`, and part 1 of `r5a`) into `draft-count-fresh.test.tsx`; 3 of 3 of r5b fail before the cure.
3. The cure: `2026-12-26-draft-count-new-last-try/cure.patch`, two lines of `changesmodel.ts` (the reader's `trial-cure.diff.txt` in Fable's hands).
4. The standing random test never joins a move and a change of people in one Save: widen it from `2026-12-26-draft-count-new-last-try/zz-f-rand.test.tsx.txt` (200 pass with the cure; 12 of 40 differ with its first line out). Fable names what is still not joined at random: kind, title or cancel inside a moving Save. Add those before the read, and run a few thousand sessions once.
5. Known and too high, not hidden, so the backlog (D4567): an item added, then the edits discarded by the other person (r5a part 3); a moved meeting the other person then deletes, Thursday (D4206, ruled, not built).
6. High risk: the area's unit files, build, lint, rulecheck, docsize, GitHub's full run; the walk's list from two blind designers; two fresh walkers; an Opus and Astra's two seats (hers again from 27 Dec 26, 05:58; before that fresh Fables sit in, D3464), each blind. The Fable that gave the view below does not read it.
7. **The stop:** an everyday change that reads nothing new, found by any of them: no more fixes, no redesign. The number comes out until the database step, the rest released without it. A rare one is told to him with its cost (D4580, whole row). **D4583, 26 Dec 26:** the In-time line cut in two was one such, mended on his "A"; a dragged row, flying line or wave, the red box and "information only" do not count for the stop. The live app shows an older "N new" already, so what stands in its place is drawn and shown to him first (D1625).

## Fable's own view, asked for in his words "what do u think fable of n new", told nothing of the host's
### For him (Fable's own view of "N new")

**1. Is a number that compares sound?** The idea is sound; its footing is not there yet. The app keeps no copy of the day as you last saw it, so the number works that out again each time from the history list, and every kind of edit writes its history lines a little differently. Rare cases will keep turning up until the app keeps real copies, after the database step. The latest redesign is the first with one plain rule and a machine check behind it. The case that slipped through was one the machine was never told to try.

**2. What I would do.** Finish the redesign with the two-line cure, one last time. I tried it: the hidden meeting shows again, and in 490 made-up two-person sessions, some moving a meeting and adding a man in one Save, the number matched the rule every time. Cost: about half a day of agents' time, a day if Astra's reads are waited for, for the cure, one blind read and one short walk. Risk: about 1 in 3 that the read finds one more everyday case. Rare numbers one out will remain, for the backlog under your freeze of 24 Dec. Not as the pull request has it: there your own edit and Undo hide someone's move.

**3. What would change my mind.** That last read, or a few thousand more machine sessions, finding another everyday change that reads nothing new. Then no third redesign: release the rest and leave the new number out until the database step.

**4. How sure.** About 65%.

### For the host

Fable 5.2, thinking high. Copy `D:/raptor-work/598/reader5b` at f40b6c0f41; nothing committed.

- Reader's moved-meeting tests: 3 of 3 fail uncured, 3 of 3 pass cured. Its older file, cured: 8 pass, 3 fail (two "too high", one its own wrong expectation), as its report says.
- Cured: `draft-count-fresh` 209, `changes-fresh` 80, `draft-count-fix4` 30, `new-to-you.random` 26, all pass.
- `src/ui/zz-f-rand.test.tsx`, the random test widened so one Save changes dates with people, time or all. Cured: inputs 250, all 60, planday 60, air 60, lists 60; none differ. Control, first cure line out: 12 of 40 differ. The standing generator never joins dates and people in one Save; add that.
- `src/ui/zz-f-probe.test.tsx`, 25 hand cases (move, retime, man in or out, Undo, Redo, mark, her own move, four drags): 22 as expected, one my own wrong expectation. New, too high, nothing hidden, uncommon: FIND 3.
- No new hidden change.

**Not checked:** a browser; the second cure line alone; kind, title or cancel inside a moving Save at random; the pull request's own count (not run). Taking the number out was not sized: the live app already shows an older "N new", so that is work too.

I met no other agent's present view. Left uncommitted in the copy: the cure and my `zz-f-*` files; the `zz-seat2-*` files were there before me.

FIND 1 | TODAY | Hunter, then Saber ; Inputs, then Edit Schedule ; Hunter opens a Thursday meeting Saber has marked seen, sets Friday, adds a man, Save; opens it, takes him off, Save; Saber signs in and reads Friday | D3466: breaks it
FIND 2 | TODAY | Hunter, then Saber ; Edit Schedule, a published day without plans ; Hunter adds a ground item; Saber looks at the Original, presses Discard and load twice, reads the day
FIND 3 | TODAY | Hunter, then Saber ; Inputs, then Edit Schedule ; Hunter opens a Thursday meeting Saber has marked seen, sets Friday, Save; Saber signs in, deletes the meeting, reads Thursday | D4206: ruled, not built
