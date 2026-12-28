# The last read of D4720's job: the two fixes the read of the fixes asked for (29 Dec 26, chat 644)

Three fresh readers, blind to each other: two Astra, one Opus. Built as the round before it, by `D:/raptor-work/644/prompt2.mjs` with `FIXES=-fixes-2.md`: part A below, then "Proof" and what is no finding from the first round's brief, then the reader's own seat.

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the work just before these two fixes. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 20 lines of app code beside its tests. Read these fixes alone and what they can reach; the rest of the job has been read twice. It is small: a short report is right.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. A **master admin** may do everything. An admin of one squadron may hold **Plan** of another: full access, but he makes no admins of it. A new squadron ("150") starts with a Plan holder and no admin of its own. His ruling D4720 (whole, in Bash from the copy's top folder: `grep -h '^| D4720 |' .claude/decisions-full/*.md`) lets a step through that leaves only a master admin able to plan it, and says so. His D4723 puts the amber line of a posting sheet into its Delete question too.

**The two fixes:**
1. **The Undo's note says nothing where the step cost the squadron nothing** (`state/planlost.ts planNotBack`, `signsIn`): it named 150 after the Undo of a step on a Plan holder whose sign-in is suspended, though nobody but a master admin could plan 150 before that step either, whether his Plan came back (a master admin's Undo) or not (another admin's, D2626).
2. **The question card on a short screen** (`ui/AskCard.tsx`, `ui/scheduler/27-ask-card.css`): the amber line now stands inside the grey line's own part (`.askcard-sub`), so on a screen too short for both they scroll together, by finger, wheel or keys, the question and the answers staying in view (before, only the grey could shrink, and it went); and the card is placed again when its question, grey line or amber line changes while it stands (before, a line that came at midnight pushed its answers under the sheet's edge). Where it all fits it must look as it did: 9px between the grey line and the amber, 12px text, `#F2C879`.

## B. The seats

### Seat LAST-ASTRA-1 · the note
**Your own job: fix 1.** Write out every step whose Undo or Redo holds a Plan row (made a member and back, a Plan given, changed, ended, a squadron made with its first holder, a sign-in suspended or enabled in the same step or one just before it, a holder archived, deleted, posted, moved, made a master admin, two holders, two squadrons) and say for each what the note should say by D4720 and what it says. Find one where it speaks though the step cost nothing, or is silent though the Undo left out a Plan somebody could use. Run every test file of the note and of Undo's words, one at a time, and name each with its result.

### Seat LAST-ASTRA-2 · the card
**Your own job: fix 2.** Every question card of the app (Discard's names, the shared delete, the input swap, the Inputs calendar, the three posting sheets, those with no second line, those whose lines are drawn pieces and not plain words): is any drawn, placed, sized, scrolled or keyed differently now? Can placing it again on a change of words loop, flicker, move a card under a finger about to press, take the keyboard, or cost a redraw at every tick? Held to a short screen, then given or losing its amber line, then the screen turned. The keys' step by whole lines (`onkeydown`) with two lines of unlike height and a gap in the part. The posting sheets' own rule on it (`bidpicker.css`, `.bidsheet .askcard .askcard-sub`). Run every test file of the question card and of the three sheets, one at a time, and name each with its result.

### Seat LAST-OPUS · both, and what they broke
**Your own job: both fixes whole, with the eye of security on the first.** Does the note tell somebody a thing he may not know, or stay silent where it must speak? Who else reads `canSignIn`, `planNotBack`, `.askcard-sub`, `.askcard-warn`? Are the comments and the reference notes that speak of them (`raptor-port/docs/undo-contract.md`, `ui-contracts.md`) true? Break each changed line on purpose, one at a time, and say which test notices; one no test notices is a finding. Run every test file near, one at a time, and name each with its result.
