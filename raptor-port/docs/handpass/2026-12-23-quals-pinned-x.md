# Evidence sheet: the ✕ on Quals' pinned headings (23 Dec 26, pull request 1043, [QUALS-PINNED-X-DEAD])

In Edit quals, scrolled down, each heading in the row pinned under the top bar shows a ✕; pressing it did nothing. It now removes its column as the table's own ✕ does. The walk then found that a quick double tap on either ✕ took two columns off, or answered "remove?" unread; that is fixed too, in both heading rows.

**Tier: WALK, risk low.** 1 money: no. 2 published record: no. 3 saved data: no, the column list is stored as before, by the same removal. 4 shared drawer: yes, the headings are drawn in the table and in the pinned row. 5 new gesture: yes, a control that did nothing now works. 6 new surface: no. 7 roles: no, both routes ask the same "may he edit quals". 8 warnings: no.

## The sizing step (D607)
1. **Type:** C (a control that starts to work), with D (the same heading in two rows).
2. **What only a walk could find:** what slides under the finger once a column goes; the pinned row after a removal, after Undo, and when the page moves; a tap beside a drag or a pinch; both rows asking at once.
3. **The ledger:** of 15 walks led by type C up to 7 Oct 26, 8 found a real fault, 27 of the 31 faults in the change itself: worth a walk even for a small control.
4. **The walk chosen:** one fresh Opus 5.6 in Claude's cloud, low risk, 13 scenarios from two blind designers (Astra and a fresh Opus), at 1440 × 900, 1000 wide and 402 × 874, with a short screen. Estimated 30 minutes, took 33.
5. **After it:** its row is in the ledger.

## The roll-call
| Place | Has it |
|---|---|
| The table's own headings | yes, as before; now also deaf to a second press within half a second |
| The pinned row, its moving copy | yes, new |
| The pinned row, its frozen Callsign / Name copy | must not: the ✕ of a column slid behind it is covered, and a press there only sorts (walk 1, scenario 8) |
| Management's heading, both rows | must not: it is never removed (D1502) |
| A member, or an admin outside Edit quals | must not: no ✕ is drawn, a press where it would stand sorts (walk 1, scenario 13) |

## The walks
**Walk 1**, commit `d864248ef`, 23 Dec 26, 13 of 13 scenarios and the plain-user round, 306 pictures. Twelve passed. **Scenario 1 failed:** NVG, two taps 80 to 200 ms apart, took NVG and IMC; SC DAY was asked and answered in one double tap; 3 of 3, in WebKit and by real touches. The table's own ✕ did the same, on `main` too.

**Walk 2, the fix**, commit `873f54f76`, a fresh Opus 5.6, 8 of 8 passed, 189 pictures. Second presses at 80, 200 and 400 ms do nothing; at 700 ms they count. Also held: SC DAY still asks and its message can be read; Undo, Redo, Done, a sort and a drag straight after are not held back; five columns taken off one a second all go; a mouse on a ✕ while a finger holds a heading removes nothing and the next press works.

Pictures that decided something, in `kept/2026-12-23-quals-pinned-x/`:
| Picture | What it shows |
|---|---|
| `1-fault-double-tap-two-gone.png` | the fault: one double tap on NVG, and IMC gone too |
| `2-fixed-double-tap-one-gone.png` | the fix, phone: only NVG gone, one message |
| `3-fixed-sc-day-still-asks.png` | the fix, phone: SC DAY still asking, its message readable |
| `4-fixed-desktop.png` | the fix, 1440 wide; also the everyday picture of the page |
| `5-older-heading-see-through.png` | an older fault, filed: Callsign / Name see-through under the mouse |

All the others: `D:/raptor-work/find-your-way/walks/2026-12-23-qualsx/` and `…-qualsx2/`, two weeks past merge live.

## The tests, and what each proves
| Test | Proves |
|---|---|
| `e2e/geometry.spec.ts`, three `[QUALS-PINNED-X-DEAD]` titles | in a real browser, phone and desktop: the pinned ✕ removes its column and one Undo returns it, the row still over its columns; a second press at 80 and 200 ms does nothing and at 700 ms works, in both rows; a mouse's press during a finger's hold removes nothing |
| `src/ui/quals-pinframe.test.tsx` | both rows ask through one removal; a quick second press does nothing whichever row it lands on |
| `src/ui/quals.test.tsx`, two titles | the half second to the millisecond (499 no, 500 yes), counted from the press that did something; the mouse and finger case |

Seen failing before the change: the pinned ✕, the double press and the mouse-and-finger case, each in the browser. The fix's unit tests were first run on GitHub, with the fix in; they were not seen failing.

**A test that now expects the opposite (D4303):** one browser test expected a press on a pinned ✕ to leave every column in place. It now expects the column to go and one Undo to bring it back. His choosing this job for the night allowed it.

## The reads
| Seat | What it found | Reproduced | Alone |
|---|---|---|---|
| Astra (code read, round 1) | SANS goes without asking (older); a mouse on a ✕ during a finger's drag; a qualification named Constructor asks first (older) | the first two | the second |
| Fable, medium, in Astra's seat (the fix) | both parts fixed; three unlikely cases, none met in walk 2 and none built | none | none |
| Walk 1 | the double tap | yes | yes |
| Walk 2 | the see-through heading under a mouse (older; walk 1 had met it by a tap) | seen in its picture | no |

Astra ran out of allowance until 27 Dec 26, so a fresh, blind Fable read the fix (D3464, D4341): nothing owed. Tokens: Fable's read 161k, the fix's builder 229k; Astra's and the cloud walks' not known. Planner, both briefs: the host, Opus 5.6. Builders: two fresh Opus 5.6. The double tap traces to the plan: the order did not ask what slides under the finger once a column goes.

**The three cases not built** (Fable): the device's clock jumping back; a click with no pointer press just after two pointers clashed; a second finger, not a mouse, on a ✕ during a finger's drag. Each low, none seen.

## Found and filed, all older
[QUALS-SANS-ASK] (he ruled it the same morning, D4421), [QUALS-HEAD-SEE-THROUGH], [QUALS-EDIT-SMALL-FINDS].

## Not walked, and why
- A real iPhone: no test browser stands in fully for Safari's own double tap. His look.
- A finger's drag in WebKit: that browser cannot be driven to do it here; done by real touches in Chrome.

## The gates
GitHub's full run on `873f54f76`: green, every group. On this PC: type-check, lint and `docsize` clean.

Walk: docs/handpass/2026-12-23-quals-pinned-x.md · 495 pictures · 2 surfaces · 21 orders · MISSING: none
