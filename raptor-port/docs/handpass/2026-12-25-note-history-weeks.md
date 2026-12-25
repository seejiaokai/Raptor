# Evidence sheet: a day note deleted or dragged no longer renames other weeks' history (25 Dec 26, pull request 1067)

A day's "+ Note" notes are kept in the change history by place, with a weekday and no date. Deleting or dragging a note on Friday 17 July renumbered the saved lines of Friday 24 July, and of every other Friday, too: their bubbles, gold dots and changes window named the wrong person, for good. One line in `elogRemap` (`src/engine/editlog.ts`) now leaves other dates' lines alone. Found by chat 592; sent ahead of pull request 965 on his yes of 25 Dec 26 ("All as recommended").

**Tier: FULL, risk high: it changes which saved history lines are rewritten.** 1 money: no. 2 published record: no, the history only. 3 saved data: yes. 4 shared drawer: yes, one history feeds the bubble, the dot and the window. 5 new gesture: no. 6 new surface: no. 7 roles: no. 8 warnings: no.

## The sizing step (D607)
1. **Type:** a rule of the saved change history; nothing new on screen.
2. **What only a walk could find:** whether the lines each day shows still name the right note after real presses, a reload and a week switch.
3. **The walk chosen:** a first fresh Opus on the build before and the build after, 7 scenarios; then a second fresh Opus on the saved rows, 8 cases. The second was added after the first had run: the host had first sized the job too small.
4. **A gap, told to him:** the scenarios are the host's own list, with each walker's additions, not two blind designers' (D4345).

## The roll-call
| Place | Has it |
|---|---|
| The bubble of a day note, board and week page | yes |
| The gold dot on it | yes |
| The changes window's lines and their taps | yes |
| Rows, formations, seats, in-times, traffic | must not change: they are kept by the row's own number, not by place; walked, the same before and after |
| Undo of a note's delete or drag, that same day | MISSING, as before the change: [ASTRA-LOOK-BACK-FAULTS] R2-5, R2-6 |

## The walks
**Walk 1**, commit `a6be8c31fb` beside `main` at `2cf43474b5`, on his PC, desktop 1229 by 800 and phone 402 by 874. The build before fails five of the seven, the mended one passes all seven: a delete and a drag, desktop and phone, read again after a reload; five Fridays and a Saturday across a month's end; both Fridays published; a programme row deleted and a formation moved, the same on both builds; an everyday round. 46 pictures.

**Walk 2**, the same mended build, on his PC, desktop, the saved rows read before and after every press: all eight cases pass. A delete and a drag, up and down; a delete with the next week opened in the same instant; Undo, Redo and a second delete, Undo pressed from another week; a sign-out straight after, another admin then reading the right bubbles; a day emptied note by note; a day filled from a template and two weeks never opened; the clock either side of midnight on a week's edge. Other days' saved lines matched to the letter in 664 comparisons; 80 more, read before the save had landed, are left out. No page error. 24 pictures. Seen: a drag of a note writes no history line of its own, as before the change.

**Older, on both builds:** a member on View-only Sched who taps a "Day note" line reads "That detail is not shown on this page", the note in plain sight ([VIEWONLY-CHANGE-JUMP]); after a programme row is deleted its old line is still a button and lights nothing.

| Picture, in `kept/2026-12-25-note-history-weeks/` | What it shows |
|---|---|
| `1-before-hex-note-says-saber.png` | the fault, phone: a note dragged on 17 July, and on 24 July Hex's note says Saber wrote it |
| `2-mended-hex-note-says-hex.png` | the same presses on the mended build: Hex |
| `3-mended-desktop-everyday.png` | the mended board on desktop; also the everyday picture |

The others: `D:/raptor-work/590/cure-walk/` and `cure-walk2/`, two weeks past merge live.

## The tests
| Test | Proves |
|---|---|
| `src/engine/elog-durable.test.ts`, the day-note titles | a delete and a drag renumber that week's lines and no other's; both fail on the code before |
| GitHub's full run on the pull request | the whole set |

## The reads
Two fresh, blind Opus 5.6 readers, high thinking: one on the change and its reach, one on when the renumbering runs and every caller. Nothing against it from either. A saved line with no date is now never renumbered; no route writes one, so it is stored data only (D56). Astra's two seats could not run (out of allowance until 27 Dec 26): owed, in [NO-ASTRA-LIST].

**By reading only, not reproduced, older:** putting on a day template, a saved plan or an older version replaces a day's notes without renumbering their history lines.

**Walk:** 2 fresh Opus walkers, 15 scenarios and cases, desktop and phone, 70 pictures, 664 saved lines compared; every deciding picture opened.
**Not checked:** a published day, the month's end and the everyday round on a phone; two people at once; squadron 149; a real iPhone.
