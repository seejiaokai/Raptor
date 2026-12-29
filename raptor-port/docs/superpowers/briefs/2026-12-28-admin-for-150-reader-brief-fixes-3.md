# The last read of D4720's job, second part: the keys on a question card (29 Dec 26, chat 644)

Three fresh readers, blind to each other: two Astra, one Opus, on one small fix that the two readers of the card each asked for. Built by `D:/raptor-work/644/prompt2.mjs` with `FIXES=-fixes-3.md`, as the round before it.

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the work just before this fix. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 30 lines of `ui/AskCard.tsx` beside its tests. Read this fix alone and what it can reach; the rest of the job has been read three times. It is small: a short report is right.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. A **master admin** may do everything. An admin of one squadron may hold **Plan** of another: full access, but he makes no admins of it. A new squadron ("150") starts with a Plan holder and no admin of its own. His ruling D4720 (whole, in Bash from the copy's top folder: `grep -h '^| D4720 |' .claude/decisions-full/*.md`) lets a step through that leaves only a master admin able to plan it, and says so. His D4723 puts the amber line of a posting sheet into its Delete question too.

**The fix:** `ui/AskCard.tsx`, `lineOn` and `onkeydown`. A question card taller than its screen scrolls its words, the question and the answers staying in view, and the arrows and the Page keys move the words by whole lines. The keys counted in the grey line's height; the amber line (D4723) stands 9 lower in the same part and is a little taller, so in a very low window a line of it was never whole in sight. Now a key lands on the top of a line as the lines stand. Going up it counts from the first line that starts in sight, for End or the wheel can leave the words inside a line. Its plan, cleared after the code: `.claude/plan-clearances/V-9fc4d50f.md`: what does the work do that the plan does not say, and what does the plan say that it does not do? Beside it a line of one test (`leavewar/posting-plan-note.test.ts`) and four new tests (`ui/askcard-short-screen.test.tsx`, `ui/planlost-undo.test.tsx`, `ui/askcard-click-keys.test.tsx`).

**Tests:** this PC is shared tonight and each run waits its turn. Run only the files your job needs, five at most beside your own proof, one at a time; GitHub runs them all.

## B. The seats

### Seat KEYS-ASTRA-1 · the lines
**Your own job: is a line ever skipped, or a key ever dead?** Every shape of words a question card holds (plain grey words, words in drawn pieces, bold names, an amber line, none, one line, forty), every height of the part, sizes that are no whole pixels, a browser that rounds how far a part is scrolled, the page enlarged, a screen at 125%; from the top, the end, and a place the wheel left; down, up, a page, and turning round half way. Is any stop past the end, before the start, or the same place twice while more is to be read? A card with no amber line: does each key down land where it did before?

### Seat KEYS-ASTRA-2 · who else
**Your own job: what the change reaches.** Every question card of the app, and the cards that borrow its parts: does any now scroll, take a key, or leave one to the page behind, differently from before? What is measured at a key press while the card is moved by a transform, stands in a window that scrolls, or is redrawn under the key? `getBoundingClientRect` and `scrollTop` on a page zoomed by the app's own means. Are the four new tests honest: would each fail without its line, and does the hand-laid page in them match the stylesheet?

### Seat KEYS-OPUS · all of it once
**Your own job: the whole fix once, plainly.** The logic of `lineOn` line by line against its comment; the notes that speak of it (`raptor-port/docs/ui-contracts.md`, "The question card"); the tests that stood before it, unchanged? Break each changed line on purpose, one at a time, and say which test notices; one no test notices is a finding. Security: say in one line whether anything here can touch who may see or do what.
