Not a walk: a blind code read of a few mends, read only.

# Code read brief, round 3: the picked preset, the Leave War's event window ([EVENT-WINDOW-SAVE-FOOT], chat 678, 31 Dec 26)

You are a fresh, blind code reader. Another reader gets this same brief; neither sees the other's report, an earlier round's report, a walk's report or the builder's account. Your folder is an exported copy of the branch, made without pictures. `fix.diff` at its top is all you judge: one redesign and what goes with it, app and tests. `change.diff` is the whole change they sit in, for understanding only. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`; `OUTSTANDING.md` whole; this job's evidence sheet, scenario list, walk reports and walk orders. If any of it is pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. In your report's first lines name this brief's title, quote its last sentence and name the commit you read.

## The app, in short
React and TypeScript, under `raptor-port/`. The Leave War page is a grid of people by days, with Event rows on top. An admin's tap on an Event cell opens the event window: presets (PH, Off day, No Leave, SC) or "Other…" with a Kind, a name, an "On grid" short form, one day or a range on a calendar, then Move…, Save and Delete, held at the window's foot (his D4747), with what the window says just above them. "Edit presets" turns the same window into the list of presets, and "Done" turns it back. A preset's kind decides whether a day is a public holiday, and so whether work on it earns OIL, which is earned leave. Saber is an admin; a member has no event window.

## What the build promises
The window's pick was held as a place in the list of presets, so a list changed under the open window ("Edit presets", "Reset to standard", Undo, Redo) could turn it into another preset, and save that. The design it was built to: `raptor-port/docs/superpowers/plans/2026-12-31-event-picked-preset-design.md`; read it, and say too where the design itself is wrong.
1. **`EventSheet.tsx`, `litOf`, `presetAfter`, the block under `listed`:** as the list changes, what was lit is settled against the list as it was, and carried by the preset itself: by its name, or renamed where it stands with every other preset unchanged, else gone. A lit preset that can be lit no longer leaves its kind under "Other…" where a Name is typed; with no Name nothing is picked and Save asks for one.
2. **The count behind "Discard what you typed?"** goes by the lit preset's name (`lit`, `openLit`).
3. **"Edit presets" and "‹" have keys of their own,** so the second tap of a double tap is not let through to the one that came.
4. **Two browser tests tightened** (D2030's now presses presets; the narrower one waits for the next frame) and one added for the arrow keys.
No word on screen was to change, no one's right, and nothing saved by a road that was right: a typed preset name follows its preset, an event opened and saved unchanged keeps its three values.

Rulings (full rows: `grep -h '^| D3613 |' .claude/decisions-full/*.md` in the shell): D3413, D3613, D4360, D645, D4747.

## Your main job
- **Astra:** each kind of list change, and its Undo and Redo, by each kind of pick (pressed; lit by the name typed; "Other…" with a kind; as the event opened; none): what is lit, what is said, what is saved? Two list changes at once, or one while the window is not drawn; state set while drawing.
- **Opus:** the same against his rulings and the comments' rules A and B; anything typed or picked that can now be dropped or counted wrongly; the tests: does each fail without the build, does any pass for a wrong reason, what road has none?

## What counts
- A fault needs who is signed in, on which screen, what they press, what happens, its cause in the code and its exact fix. End each with one line: `FIND n | TODAY | who ; screen ; presses`, or `NOT TODAY` with the reason nobody can do it. A problem only in data already stored is not a finding (D56). A harm only in parts of the web build that go at the move to Microsoft's platform is noted, not a fault (D4182).
- Known and filed, not to be reported: the calendar's arrow keys can reach a date behind the foot, and its month and year lists open partly behind it in a low window; a window just opened does not yet ignore a tap for half a second (D4790, built in another branch); a refusal stays after what it refused is put right; an Off day named PH stays one when PH is pressed.
- Last, a tidiness note on the changed lines, three lines at most; filed, not fixed.

The report is your final message, the finds first, worst first; say what you did not read.
