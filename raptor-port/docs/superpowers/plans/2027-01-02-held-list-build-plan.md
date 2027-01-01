# What is held down has a list of its own; another window puts back what is carried — the build plan (chat 723, 2 Jan 27)

Files it changes: raptor-port/src/ui/holds.ts, raptor-port/src/ui/presses.ts, raptor-port/src/ui/sheetfocus.ts, raptor-port/src/ui/discard.ts, raptor-port/src/ui/trackerdiscard.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/ui/Drawer.tsx, raptor-port/src/ui/InputsCal.tsx, raptor-port/src/ui/PeoplePick.tsx, raptor-port/src/ui/caldrag.ts, raptor-port/src/ui/calpick.ts, raptor-port/src/ui/drag.ts, raptor-port/src/leavewar/ui/OpenDatesSheet.tsx, raptor-port/src/leavewar/ui/select.ts, raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/components/Modals.jsx, raptor-port/src/tracker/components/ShowAllPanel.jsx, raptor-port/src/tracker/role.js, raptor-port/src/testing/held-moves.ts, raptor-port/src/testing/marks-guard.ts

Backlog [FIRST-ADMIN-WALK-LEADS] (45), pull request 1117. His words: D4980 ("A", 1 Jan 27: no "Discard what you typed?" while a button or a finger is down), D4981 ("A", the same evening: this one piece made anew, and what a hand carries is put back at a switch to another program), beside D4942 (a press beside the question does nothing), D1581 (Escape puts back what is carried), D3288 (a second finger moves a window by its bar). The design, a fresh Astra's alone, with a fresh Opus's two checks of it, whole: `2027-01-01-held-list-design.md`.

## What a person meets
1. With any mouse button, finger or pen down, no key, other press or end of a save brings the question up; the form and what was typed stay. Let go and press again: it comes. So too with two mouse buttons where one is let go, after sixteen other taps, and under a newer finger.
2. He switches to another program, tab or phone app while he drags: a note, a bar, a person on a note, a run of dates or days, months, a schedule name, a row, wave or section, a Quals heading, a Leave War row, group, counter, grade or priority, a Tracker event or line of the reorder list goes back where it was. Nothing is saved. Letting go afterwards moves and opens nothing. One pressed and not yet moved is given up as well.
3. In the people picker the faces already passed stay picked; no more are picked until he presses again (D685).
4. On a phone, a Tracker event carried as a call or another app takes the screen goes back; it was saved half-way.
5. After a refused press the ☰ menu leaves the keys on its button, and the Tracker's All events list does not scroll.

## How
- `holds.ts`: the one list of what is down now, kept from the buttons the browser reports, lifts and cancels; emptied at the window's own blur, hidden, pagehide. `carried` registers a way back; the press whose carry was put back presses nothing (`presses.ts pressesNothing`).
- `sheetfocus.ts escHeld`, the one door of everything Escape puts back, registers there too: every drag that lifts at the press is covered with no change of its own. Those that wait first (caldrag, calpick, InputsCal's person, select, OpenDatesSheet, drag, Modals, PeoplePick) register from the press.
- `discard.ts askDiscard` asks `anyHeld`, before a standing card is replaced and before its place is made ready. A refusal is a plain "no", never "nothing to ask".

## Left as in the live app, to be told him
A window moved by its title, an edge dragged to resize, the page slid sideways, the Tracker's chart moved by hand: they stay where they stand (D4981's readings), and may follow a free mouse until the next click. A second finger's lift may end another finger's drag. A finger the browser took for a scroll no longer counts as held. After a switch a button still down is not known until the mouse moves. On a Mac, after the right button's menu, Escape may wait for the mouse to move.

## Checked by
The readers' tests and a switch case for every kind of drag, each seen failing first (32); the whole unit suite and every browser test on GitHub; two fresh Astras and a fresh Opus, blind; a walk in Claude's cloud with real presses: two buttons, a switch of window, a scroll bar.
