# Three small faults of Admin → Users — the evidence sheet (29 Dec 26, chat 644)

[FIRST-ADMIN-WALK-LEADS] (5), (21), (22), branch `claude/users-small-644`, cut from pull request 1099's branch. No word, size, colour or place changed. The plan: `docs/superpowers/plans/2026-12-29-users-small-faults.md`, cleared by a fresh checker after the code. **WALK, medium risk:** a miss refuses, archives or arms a person nobody meant.

## The walk
Two fresh Opus 5.6 in Claude's cloud at the same time, thinking high, on `86569131ac`, phone (WebKit, touch, 402 × 874) and desktop (Chrome, 1536 × 864, once 700 high), the machine's own clock. Scenarios from two blind lists (Astra, a fresh Opus; 40 in all), both orders cleared by a fresh checker each. Reports, steps and pictures: `D:/raptor-work/644/walks/2026-12-29-users-a/` (1,198) and `-b/` (696); four kept in `kept/2026-12-29-users-small/`. Lessons: `D:/raptor-work/644/users/sizing.md`.

| Part | Scenarios | Result |
|---|---|---|
| **a**, who signs off: the plain-user round; every press that takes something away, by real double taps and double clicks | 11 of 11 | **Signed off, no failed line.** On every guarded button the second half opened, refused, archived, renamed and armed nobody, with another person's "Refuse", "Delete", "Archive" or name under the finger. Slow presses, refused presses, keys and presses elsewhere worked |
| **b**: Undo and Redo from every page and on Users, bad data, the note, the last button after a switch, what is saved | 12 of 12 | **No failed line.** The man changed is brought whole on screen by the least movement, ringed from another page; a request put back is shown; "Switch back to the admin view…" goes with the switch, "Quals saved" stands its full time; every reload agreed |

## What it found
| Find | Outcome |
|---|---|
| a: a phone, the jump "Others" pressed twice quickly opens whoever glides past (5 of 7) | the same fault, on the same page, and the plan had said nothing comes there: **fixed, test first** (`ui/UsersJumps.tsx`, `ui/users-second-press.test.tsx`); the host on the phone's engine: 14 double taps, 9 met a name, none opened; a slow tap opens as ever |
| b: Plan (or View) of another squadron ended, the man archived and restored, then Undo: the right is back, saved | **reproduced on the branch and on the live app: older, not of this job.** D2311 ends such rights at an archive, and the Undo of every change beside it is refused there. Filed, (34), a job of its own: it gives access |
| b: brought up from below he rests at the foot, under the "Undid: …" note for about 2.6 seconds | recorded, filed (35): the same wherever the app brings a row to the foot |
| b: a desktop, Undo pressed twice quickly on the scheduler board: the second press opens "+ Add a person" on the page it brought | filed (36); older |
| a: Delete pressed twice quickly deletes | known, ruled, its own job (D4416, [ASK-TWICE-AMBER]) |
| a: Quals' "Later" twice; the phone's menu twice | filed (32), (33); other pages |
| b: "Tap again to delete" still asks after a visit to another part of Admin | filed (37), with [ASK-TWICE-AMBER] |
| a: a third press of Cancel within 0.25 seconds opens the row that came | left: the guard is for a double press; nobody is changed |

## Not walked, and why
- **A real iPhone** (its own double-tap zoom, bounce, folding bar): the phone parts ran in the copy of Safari on a computer.
- **The board's Undo pressed twice on a phone:** never heard fast enough to count.
- **That no size, place or colour differs from before:** by the change itself, which touches no style and draws nothing new; no picture beside picture was made.
- **The undo of "Add person and give access":** known and filed (30).

**Walk:** WALK; two fresh Opus in Claude's cloud, 23 scenarios, 1,894 pictures, one find in the change, fixed; the host on his PC on that fix, phone.
