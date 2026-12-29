# Read one small change: a click that carries its finger's own number (chat 656, 29 Dec 26)

You read finished code you did not write. Another reader has the same brief; you will not see their report, nor they yours. Read only: change no file of the copy, start no helper, run no browser. Thinking level high. Blind: open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/`, `.claude/plan-clearances/` or `raptor-port/docs/walk-ledger.md`, and no file of 2026-12-28 or 2026-12-29 in `raptor-port/docs/superpowers/` but this one. If you met a conclusion about this change anywhere, say so at the top.

## The change

The patch is @PATCH@ (the app's file is `raptor-port/src/ui/presses.ts`; the rest is tests). A flying-schedule, leave and training web app, used by members mostly on iPhones. `presses.ts` is the app's one record of presses: whoever hears a click asks it which press made that click (`pressOf`), and what the app refused of a press stays refused by that press's number. It is asked by the Leave War grid's guard (`src/leavewar/ui/gridguard.ts`), the question cards (`src/ui/AskCard.tsx`), the Escape list (`src/ui/sheetfocus.ts`) and the schedule's text boxes (`src/ui/textedit.ts`).

**Measured on the owner's iPhone** (iOS 18.7, six double taps, all alike): each touch has a number of its own, below zero (-1280703345, then -1280703343); its click carries the SAME number, calls itself a mouse's, and is stamped when the page hears it, not when the finger lifted. The page busy 0.4 s at the first press: down, up, down, up, then the first click. The page busy 0.7 s after the window went: down, up, click, window gone, down, up. The second press never makes a click.

**Before:** the record asked for the number AND the kind, so on his phone it threw the number away and guessed by place and time; two taps 0.7 s apart on a busy page, the second a few pixels aside, were given each other's clicks, and a question's Delete could be answered unseen.

**Now:** a click whose number is a finger's or a pen's in the record is that press's, whatever kind it calls itself, unless a press there has that very number and kind (a real mouse's). The guess stays for a click whose number no press had. A click of another kind than its press's still takes the press's down, not its lift, as the time it was made.

## What must hold

1. The second tap of a double tap opens, places, answers or deletes nothing on what came under the finger. While a question card is up, the first press off it only closes it; the next press there is an ordinary one.
2. His own next press works at its first try, after a second tap that never made a click too, a tap into a text box among them (that box's own mouse press carries no number).
3. Never the wrong press where the browser gives the number: a number used again later; a real mouse (number 1) beside a finger; a pen; a press the app ate, refused or took away; more presses than the record keeps; a click made by code or a key.
4. The test browser of Safari's kind, whose clicks are all number 1 and a mouse's, behaves as it did before this change.

**Known, not a finding:** the guess itself, for a click that names no press here (two taps about 0.7 s apart, a few pixels aside, on a page busy over 0.6 s, in a browser that gives no number). The Events list's ✕ tapped twice on a phone opening the bell's list, and a tap where a window was just closed by a tap beside it opening that day: both left so on purpose. A Leave War window just opened taking a quick second tap, and the Calendar window's ✕ over the gear: ruled, being built elsewhere. A fault only in data already stored. A fault nobody can bring about in the app today: one line, NOT TODAY, with the road you looked for.

## Your main job

@JOB@

Ask first what is MISSING, not whether the lines are right: which place that hears a click or keeps a press for itself should have changed with this one and did not? Then the lines, the tests (does each fail without its line? is one weaker than it says?), and the comments (is each sentence still true?).

## What to hand back

At most 900 words. Quote this brief's first and last sentence, so we know you read it whole. Then each finding, the worst first: what a person does, press by press; what goes wrong and what it costs; the lines; how sure you are; whether it is this change's or older; and a failing test, whole, in the shape of the tests beside it, or why none can be written. Then what you looked for and found sound. If you find nothing, say so plainly.

A finding without the presses that lead to it is not yet a finding.
