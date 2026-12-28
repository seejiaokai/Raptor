# A Tracker pace typed just after an Undo is no longer overwritten by Redo — evidence (28 Dec 26, chat 622)

[MSQ-LATER-LIST] D1, branch `claude/tracker-pace-redo-622`. The plan: `docs/superpowers/plans/2026-12-28-tracker-pace-redo-plan.md`. Rulings: D4590, D372.

**The fault, on the live app too.** Saber (master admin) types pace 3.1 for a student, clears End date A, presses Undo, and within two seconds types 3.2. Redo stayed lit; pressing it put the pace back to 3.1 and cleared the date. Now 3.2 is a step of its own and ends Redo.

## The eight answers and the tier
1 Money NO: no earned leave on the Tracker. 2 Published record NO. **3 Saved data YES:** which pace is kept. 4 Shared drawer NO: nothing is drawn differently. 5 Gesture NO: no new control. 6 Surface NO. 7 Roles NO: the line reads only the step lists. 8 Warnings NO. **Tier FULL, high risk, a small walk:** the change is one condition.

## Roll-call: every place that shows the pace or the two arrows
| Place | Mark | Seen |
|---|---|---|
| The pace box and its projected end, desktop | has it | A1, B1 |
| The same on a phone, under Info | has it | B1, B4 |
| Undo and Redo in the top bar, desktop, and their hover words | has it | A1 |
| The same on a phone, and the grey press's words at the foot | has it | B1 |
| Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z | has it | A2 |
| Another squadron's page, its grey arrows' words | has it | B3 |
| End dates, marks, lulls, the chart: steps without joining | must not change | A3, A5, A6 |

## The five sizing lines
- **Type:** A (one shared rule) and G (saved data, Undo, a reload).
- **What can go wrong on screen:** the gesture itself at a person's speed; what else may wait in Redo; another student or squadron in between; what must stay (quick digits one step).
- **What tests carry:** the edge at 1,999 and 2,000 ms, eight things waiting in Redo, the 60-step limit (a reader's probe).
- **The walk:** two fresh Opus, blind to each other, 18 cases from two blind lists (Astra, a fresh Opus): A at the desktop, B on the phone and on saved data. Both on his PC: the cloud start was refused by the app's own permission check.
- **Sized by** the host (Opus).

## What the walks showed
| Case | Result |
|---|---|
| A0, B1 on the build BEFORE the change | the fault shown: Redo lit, then 3.1 back and End date A cleared, and kept so after a reload |
| A1 buttons, A2 keys alone | PASS |
| A3 a mark, a lull removed, "Copy to…", a moved ball waiting in Redo | PASS, each wrong on the build before |
| A4 two dates waiting, then 3.25; A5 straight after a Redo | PASS |
| A6 the same date picked again | as before: Redo stays lit |
| A7 quick digits, slow digits, the box's arrows | PASS: as before |
| B1 149, phone and desktop; B4 Ranger (142's member), phone | PASS |
| B2 another student in between; B3 142 and back, quick and slow | PASS; the other's records unmoved |
| B5 Kestrel (149's admin) with View of 142 | PASS: 142's Tracker not offered |
| B6 Saber signs out with Redo lit, Ranger signs in | PASS: both arrows grey |
| B7 the box emptied | PASS |
| B8 stored records beside the screen, four students | PASS, before and after a reload |
| Plain-user rounds, desktop and phone | nothing of this change |

The gap between the two typings was measured each time: 77 to 1,330 ms. No page or console error. B's plain round was not blind: that walker had read the guide first. The student picker was set by script on the phone.

**Pictures:** 179 taken (80 and 99), in `D:/raptor-work/622/d1/walkA/` and `walkB/`; the host opened the deciding ones. Kept: [before, after Redo](kept/2026-12-28-tracker-pace-redo/before-after-redo.png), [now, at once](kept/2026-12-28-tracker-pace-redo/now-at-once.png), [now, on a phone, the grey Redo pressed](kept/2026-12-28-tracker-pace-redo/now-phone.png).

## Tests and break tests
`src/tracker/trk-pace-redo.test.tsx`, 15 cases: 12 red on the code as it was, 3 pin what stays. The condition taken out: the same 12 red. Six other wrong versions of the line, by the Opus reader: each caught.

## The reads
The plan: Astra and a fresh Opus, blind: sound. The code: two Astra sessions (lost work; what else it touches) and a fresh Opus (tests, rulings, the security read), blind: sound, no fault made by the change.

## Found beside it, older, filed under [MSQ-LATER-LIST], not built (his hold)
- A ball held on the chart while a pace is typed, then Ctrl+Y or Escape and Redo: the old pace comes back (all three code readers; shown by hand-made presses, not in a browser). One line cures it.
- "−" at Fails 0, and a lull's same two days picked again, end Redo and add an empty step; renaming or adding a student, or saving event details, leaves Redo lit; a refused pace save leaves an empty step (no presses known).
- The Set pace box cuts off 12.5 and 3.25; it takes 0 and -3 with no word. On a phone "Nothing to redo." stays about 4 seconds after Redo is lit again; the lull window speaks of Escape.

## Not walked, and why
- His own iPhone: the phone was a test browser on Windows. There the Crew, Course and Syllabus boxes cut their words in half: the test browser's own, whole on his iPhone (D1564). A pace of 3.12 reads 3.1 there, not known on an iPhone.
- A storage that is full: not tried.

`Walk: docs/handpass/2026-12-28-tracker-pace-redo.md · 179 pictures · 6 surfaces · 18 orders · MISSING: none of this change; older finds filed`
`Guide:` none needed: no route is new or moved.
