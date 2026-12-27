# The look-back's three OIL faults — the evidence sheet (chat 619, from 28 Dec 26)

[ASTRA-LOOK-BACK-FAULTS]: R1-1, R1-3, R1-4 (R1-5 to R1-7 were already cured; their tests came home). Branch `claude/lookback-notes-569`,
pull request 1087. Plan: `docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md`. Pictures: `D:/raptor-work/619/walks/`. OIL is earned
leave, never pay.

## 1. The eight answers and the tier: FULL
1. Money (what a man is owed, OIL included): **YES**, all three change who gets OIL. 2. The published record: **YES**, a holiday on a published
day now reads pending and drops the four names. 3. Saved data: **YES**, the save check and Undo refuse an award. 4. A shared drawer: **YES**,
the flying puck's green edge. 5. A new gesture or mode: NO, no new control but the note's Undo. 6. A new surface: **YES**, the note on the
grid. 7. Roles: NO right changes; the save check is in the permissions file, so the reads look at it (D1411). 8. The warning list: NO.

## 2. The rulings that apply
| Ruling | What the running app must do | Seen |
|---|---|---|
| D2, D142 | A holiday declared after publication waits for a new publication; one taken away never removes OIL silently | |
| D43, D44 | ALL / ALL AVAIL earn as named people do; the crowd is frozen at publication | |
| D45, D103 | The change reads pending, the four sign-offs fall, and putting it back restores both | |
| D1, D4497 | MAIN and SPARE of one shift are one event; a cancelled row wears no edge and a tap on it takes nothing away | |
| D24 | Someone on SPARE alone still earns nothing by default | |
| D1783 | A tap on a puck that cannot earn says why in the plain passing note | |
| D299, D321, D4491 | No OIL from the day of the delete; everyone else gets theirs; the note, its Undo; days between a posting out and the delete still allowed | |
| D82 | A second press cannot give anyone theirs twice: the window closes | |
| D1667, D1668 | A refusal is the app's grey "Blocked:" note, above Days | |
| D2193, D4215 | The holiday forms' green warning names the published days, unchanged | |

## 3. The roll-call
Marks: YES, NO because, MISSING. Blank: not walked yet.

### A. A published day whose OIL no longer matches (R1-1)
| Place that draws "N pending" or acts on it | Shows | Usable | What else is painted there |
|---|---|---|---|
| Edit Schedule, the day's head: "N pending", "To sign" / "To publish" | | | |
| The Scheduler Board, the same head | | | |
| View-only Sched: the issued face, and its working copy | | | |
| The four sign-off boxes fall, and come back when the holiday is taken away | | | |
| The Publish AL panel and its count | | | |
| The changes window, "To go out": the line's words | | | |
| The saved plans' list count | | | |
| The amber "Publish this day again…" line (D2003, D2004) | | | |
| The Leave War's FO / HO and the OIL tracker after the amendment, both ways | | | |
| The three doors: Inputs → Holidays; the war's New event → PH; the holidays file | | | |

### B. A flying puck's green edge and its OIL switch (R1-4)
| Place | Shows | Usable | What else is painted there |
|---|---|---|---|
| Edit Schedule's week, a flying line and an SC line | | | |
| The Scheduler Board, the same | | | |
| View-only Sched, working and issued | | | |
| OIL Earn on the board: the puck, the row's switch, the day's figure | | | |
| The ALL AVAIL window's earning half | | | |
| His other pucks that day (a desk, a ground row) | | | |

### C. OIL given by hand to someone deleted (R1-3)
| Door, or way back | Shows | Usable | What else is painted there |
|---|---|---|---|
| The drag window: several people, one deleted | | | |
| The drag window: his row alone, some days barred; all barred | | | |
| The one-day window over an entry of several days, "All n days" | | | |
| The one-day window on a barred day; the day's list editor | | | |
| The OIL tracker's form and editor | | | |
| Undo and Redo, in the top bar and on the note | | | |
| A reload, a sign-out, another admin | | | |
| The note: its six seconds, another press, a page left, a phone's keys | | | |

## 4. The five sizing lines (§7.0)
1. The type of change:
2. What only a walk could find here:
3. What the ledger says:
4. The walk chosen:
5. After the walk:

## 5. Scenarios (Astra and a fresh Opus, blind), and any set aside with its reason

## 6. Orders walked: what the screen said, what the OIL said

## 7. Carried by a test
| Claim | Test | Through the real controls? |
|---|---|---|
| A holiday declared, taken away, put back; ALL AVAIL alone, ALL alone, with named people; an amended day | `src/engine/oilholidaycrowd.test.ts` (10) | No: the writers |
| MAIN and SPARE, one cancelled, either way round; SPARE alone; an ordinary line | `src/ui/oilseatrow.test.tsx` (11) | The board's own tap for some |
| Every store door, the save check in both stores, Undo and Redo, a Delete posting run and not run, 149's own, one war alone | `src/leavewar/deletedaward.test.ts` (13) | No: the store's doors |
| The real drag and Grant OIL press; the window gone; the note; its Undo; the "Blocked:" note above Days | `src/leavewar/ui/dragoildeleted.test.tsx` (4) | Yes, in a browser without layout |

## 8. The drawings beside the build
The note and the "Blocked:" line (`docs/mock/2026-12-24-lookback-questions/img/q1-a-*`, `q1-none-*`), 28 Dec 26, by
`scripts/handpass/lbo619-note.mjs`: desktop (Chromium, 1536) and phone (WebKit, 402), all 18 steps pass, no page errors. Same words, place, box
and wrapping as drawn; "Give FO" does not move when the refusal comes. The refusal's letters are serif in the phone stand-in alone: Windows
WebKit has no `system-ui`, which every such note asks for; an iPhone has it.

## 9. Break tests

## 10. The reads (D4341: two Astra sessions, one fresh Opus)

## 11. What was found, and each disposition

## 12. Not walked, and why

## 13. Gates
