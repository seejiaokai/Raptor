# The question to him, 1 Jan 27 (chat 722, [EVENT-WINDOW-LEADS] 27, 28, 42, pull request 1122; D4856: the same kind of fault after a Fable's redesign, so a simpler way)

Picture: `holiday-on-two-rows.png`, three screens of the real app on a phone, cut to the Event rows and marked. Nearest rulings: D4744, D4831, D4832, D4950. Checked by a fresh Opus before he saw it, its words taken.

**When it happens:** Saber (142's admin) has PH on Mon 16 to Fri 20 Nov, saved with "Repeat each day". He opens Monday, presses "Edit presets", renames PH to "Holiday", and saves. Later he opens Monday again and makes it Mon to Fri.

**What goes wrong:** Monday stays a public holiday, because he saved it again. Tuesday to Friday stop being one, and the Leave War doesn't say so. Someone on local leave all that week was charged nothing; now it costs them 4 days. Work on those days earns no OIL once they are published, or published again. The rename does this to every event saved as plain PH, in every year, for 142 only.

Then, when he makes Monday run to Friday, the app sees two different events and puts the holiday on the Event 2 row, with the old days still on Event 1. All five days count as holidays again. No event is deleted, an amber line says before Save which row it will go on, and Undo takes each step back.

**Question 1. When a preset is renamed, deleted or removed by "Reset to standard", what should happen to the events already made with it?**

- **A (recommended). They stay what they were.** PH stays a public holiday, still called PH on the grid, as in screen 1. An event with its own name, such as National Day, already works this way. Nothing new to see or press. It cures both the two rows and the lost leave. The catch: those events then stand on their own, so changing "Holiday" later, or making a new preset called PH, won't change them.
- **B. The app refuses.** A preset can't be renamed, deleted or reset away while any event, in any year, still uses it, and the app says why. It also cures both. But to rename PH you would first have to delete every PH. I'd show you the words first.
- **C. Leave it.** This job goes on as it is. After a preset is renamed or deleted, leave can still be charged wrongly and a holiday can still land on two rows, until someone notices. It stays on the list.

**What he has settled already:** the app will ask first when a preset's change *makes* a public holiday of a published day (not built yet). When he agreed to the "Reset to standard" question he was told a reset can also take a holiday away; that was left open, and this answers it. Changing a preset's *kind* on purpose still changes the events that follow it, as today, whichever he picks. If he wants none of the three, a fresh helper designs another cure.

**HE ANSWERED A, 1 Jan 27 (D4970).**

## For whoever builds A (the checker's notes, read in the code)
1. The letters on the grid are kept too: the Off day preset renamed, its events would print OD, the code for overseas duty ([EVENT-WINDOW-LEADS] 57). PH, NL and SC come out the same either way.
2. Write no letters where they would come out the same anyway: the Events list treats an event with letters of its own as another one than its neighbour without, so one holiday would show as two lines. (Set aside 1 Jan 27, chat 725: letters left unwritten were changed by a later preset of the same name; the list now goes by the letters shown.)
3. The event window open during the rename still holds the old "no kind" and "no letters": its next Save must not wipe what was just written on that day.
4. Merged bars as well as day words, every period, "Reset to standard", one Undo for the lot. A rename that changes only capitals or spaces writes nothing.
5. The words of that Undo, once it touches the periods: "a Leave War setting" may become "the war's dates or name". Look.
6. It does not cure [EVENT-PICKED-PRESET].

## Astra's view, asked for by him (1 Jan 27, "astra what do u think")
Whole: `astra-view.md`. Astra was not told what the chat recommends. It picks A too. It would go further: a preset's changed kind or letters would not reach the events already made either. Not put to him as a choice: it would leave nothing for the questions he agreed (D4744, D4831, D4832) to ask, and he is told so. Its traps worth a test beside the list above: Undo then Redo; a published holiday with OIL earned; PH on Wednesday from the Holidays form under a repeat; a note whose name the preset is given; custom letters. Two of its points are known: [EVENT-PICKED-PRESET], and the letters that split one holiday into two lines (2 above).

## The step-by-step page, asked for by him (1 Jan 27)
`index.html` with `img/`, taken by `steps.mjs` and cut by `crops.py`. "With the fix" shows the same presses on a holiday made by "Other…" with the kind Public holiday, so each day carries its own kind. The page he has: https://claude.ai/artifact/EDFqPeuB3YoCudQbY1Xh7z, held once by its checker (six points, all taken), then cleared. Pressed on a build of `main` too: the lost holiday and the 4 days of leave (Reaper 22, then 18) are in the app he has now; the two rows are not, since there the repeat writes over the single days. So the two rows come only with this job's own build.
