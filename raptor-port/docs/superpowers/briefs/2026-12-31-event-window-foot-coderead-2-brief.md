Not a walk: a blind code read of a few mends, read only.

# Code read brief, round 2: the mends alone, the Leave War's event window ([EVENT-WINDOW-SAVE-FOOT], chat 678, 31 Dec 26)

You are a fresh, blind code reader. Another reader gets this same brief; neither sees the other's report, an earlier round's report, a walk's report or the builder's account. Your folder is an exported copy of the branch, made without pictures. `fix.diff` at its top is all you judge: the mends made after the first round's read, app, styles and tests. `change.diff` is the whole change they sit in, for understanding only. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`; `OUTSTANDING.md` whole; this job's evidence sheet, scenario list, walk reports and walk orders. If any of it is pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. In your report's first lines name this brief's title, quote its last sentence and name the commit you read.

## The app, in short
React and TypeScript, under `raptor-port/`. The Leave War page is a grid of people by days, with Event rows on top. An admin's tap on an Event cell opens the event window: presets (PH, Off day, No Leave, SC) or "Other…" with a Kind, a name, an "On grid" short form, one day or a range on a calendar, then Move…, Save and Delete, held at the window's foot (his D4747), with what the window says just above them. "Edit presets" turns the same window into the list of presets, and "Done" turns it back. A preset's kind decides whether a day is a public holiday, and so whether work on it earns OIL, which is earned leave. Saber is an admin; a member has no event window.

## What the mends promise
1. **`EventSheet.tsx`, `useFootNoteGuard(view)`:** as the presets take the event's place, or the event the presets', the second tap of a quick double tap presses nothing in what came under the finger: "Done" twice had pressed Save or Delete. A press made on purpose afterwards works as ever.
2. **`EventSheet.tsx`, `presetAfter` and `listed`:** the preset picked is held as a place in the list; as the list changes under the open window (a preset removed, added, renamed, reset, or any of these undone) the pick follows its preset by name, by place where it was renamed, and is dropped where the preset is gone. Off day picked and PH removed had saved No Leave.
3. **`eventfoot.ts`, `high`:** a refusal stays in sight as the window is made narrower too, when the words take a line more in a box already at its tallest.
4. **`eventsheet.css`, `.evdt::after`:** the title's kept room is that of the widest dates, May's, not November's.
5. **Three browser tests for rulings that had lost theirs** (D4742, D4747, D2030 in their titles), one for each mend, a unit test for 2, and comments put right.
No word on screen was to change, and no one's right.

Rulings (full rows: `grep -h '^| D4747 |' .claude/decisions-full/*.md` in the shell): D4747, D4742, D2030, D4790, D3413, D3613.

## Your main job
- **Astra:** each mend, from the press to what is saved. Can one now eat a press he means (a slow second tap, a mouse, a key, another control), hold the wrong preset, set state on every paint, or scroll the words when he swiped them himself? What of a preset picked by its typed name, an event opened on its own preset, "Edit presets" opened by itself from the Events list, Undo pressed with the window open?
- **Opus:** the same rulings against the mends; anything typed or picked that a mend can drop, or that "Discard what you typed?" now counts wrongly; and the tests: does each fail without its mend, does any pass for a wrong reason, will any be unsteady on a slower machine or with other letters?

## What counts
- A fault needs who is signed in, on which screen, what they press, what happens, its cause in the code and its exact fix. End each with one line: `FIND n | TODAY | who ; screen ; presses`, or `NOT TODAY` with the reason nobody can do it. A problem only in data already stored is not a finding (D56). A harm only in parts of the web build that go at the move to Microsoft's platform is noted, not a fault (D4182).
- Known and filed, not to be reported: the calendar's arrow keys can reach a date behind the foot, and its month and year lists open partly behind it in a low window; a window just opened does not yet ignore a tap for half a second (D4790, built in another branch); a refusal stays after what it refused is put right; an Off day named PH stays one when PH is pressed.
- Last, a tidiness note on the changed lines, three lines at most; filed, not fixed.

The report is your final message, the finds first, worst first; say what you did not read.
