# Blind read of the In-time reader at 2ffc1afefc

Thinking level: high, as the brief sets. Nothing in the project was changed. My scripts and lines are in `D:/raptor-work/577/read/`.

## Verdict
**The design is RIGHT; the build is not ready.** Sharing the words out by a table, taking the safe side, then telling what is unsure is the right shape. It got 142 of my 146 everyday lines right.

The silent faults come from a few local places, not from the shape. I tried cures for findings 1, 2, 3 and 7 on a copy, over 2,181 lines (the project's own lists plus mine). Only the lines each cure was meant for changed. The weak part of the design is the job rule (D4473), because it hangs on a list of words.

**The commit's own checks are red** (finding 5).

## Findings, worst first
VL takes off 12:40, RU 13:40, TG 14:40 unless said. "Silent" means no note at all.

**1. Two formations joined by AND, &, + or a comma after a time are split, and the second goes in at the next time. Silent, everyday.**

| Line | Gives | Should be |
|---|---|---|
| `IN TIME 0900 VL AND RU, SIM 1020` | RU 10:20 | 09:00 |
| `IN TIME 0900 VL & RU, LUNCH 1130` | RU 11:30 | 09:00 |
| `0900H: VL AND RU, WX 0930` | RU 09:30 | 09:00 |
| `IN TIME 0900 VL AND RU. TG IN TIME 1100` | RU 11:00 | 09:00 |
| `0900 VL AND RU, TG 1100` | RU 11:00 | 09:00 |

- The box also saves the wrong cut, e.g. `IN TIME 09:00 VL` / `RU. TG IN TIME 11:00`. `VL/RU` and names typed before the time are read right.
- **Cause:** `places()` lets a list be cut at any mark but a tight slash, and `shareOne`'s `part()` charges nothing for it. The other way is close, but `sure()` in `doubts` throws it out as "another's by name", so no note either.
- **Cure (tried):** charge a cut at a weaker mark than another in the same list (`apart`), and more where a stop stands before the next time (`remark`). It fixed all the stop cases and changed 12 of 2,181 lines, all to the right answer.
- **Still open after it:** `IN TIME 0900 VL AND RU SIM 1020`, `… VL AND RU + SIM 1020`, `IN TIME 0900 VL, RU, SIM 1020`. So `sure()` must also not excuse two names of one group; that part is not tried.

**2. Past midnight, the safe side and the note both stop working.**

I moved every line and take-off by 14½ hours. Of 1,942 lines, 38 became later or lost in silence, and 27 more lost their note. Moved by 6 hours, none became later in silence and 2 lost their note.

| Line (VL 01:30, RU 02:30) | Gives | Should be |
|---|---|---|
| `IN TIME 2200, VL TO SET UP BY 0015` | VL 00:15, silent | 22:00 (D4473) |
| `IN TIME 2230, RU TO BRING NVG BY 0030` | RU 00:30, silent | 22:30 |
| `VL IN TIME 2200 UR 2300` | RU none, silent | "not sure" note |
| `VL 2200 - 0130 T/O` | VL none, silent | "not sure" note |

- **Cause:** bare clock compares. In `intimeread.ts`: `timesOf` (Math.min), `choose`, `waved`, `remark` (`t<=at`, `t<now`), `doubts` (`at`, `t[i]<now[i]`, `Math.min(...its)`). In `reporting.ts` `lineNotes`: `d.loose.filter(t=>t<x.to-reportLead)`, which can never be true for an evening time before a take-off after midnight.
- **Cure (tried):** ask `later()` everywhere, and `day0` with a 12-hour limit for `loose`. The 38 became 0 and the 27 became 1 (a nonsense line). Only 6 of the 2,181 unmoved lines changed, all of them midnight lines.

**3. A job row typed over the wave's time in one box leaves the others out. Silent (D4473).**
- `VL TO DO WX` with `IN TIME 0900` on the row under it is saved as `VL TO DO WX IN TIME 09:00`: VL 09:00, RU none. The same words with a comma, in two boxes, or in the other row order, put both in.
- With three rows (VL's job, RU's job, the time), VL is left out, but with a note.
- **Cause:** `reportingLinesTyped` joins the rows with a space, and the stop is lost.
- **Cure (tried):** the row opens its own line where "above, comma, this row" would be the wave's. It fixed all the job rows and nothing else moved. `VL WX/NOTAMS` over `IN TIME 0900` still goes to VL alone.

**4. D4473 misses jobs, and RU is left out in silence.** Four gaps:
- **a. The line says ALL but not IN TIME:** `ALL IN 0900, VL TO DO WX`, `0900H: ALL IN, VL TO DO WX`, `ALL REPORT 0900, VL TO DO WX`. The line itself says everyone. `wavesOwn` asks for IN TIME, which is the agent's reading, not his bold sentence. **Cure:** let ALL or EVERYONE count too.
- **b. Work words not on the list:** `IN TIME 0900 VL SETTING UP PROJECTOR`, `VL SETTING UP, IN TIME 0900`, `VL HANDLES WX, IN TIME 0900`, `VL ON WX, IN TIME 0900`, `VL IN CHARGE OF WX, IN TIME 0900`.
- **c. The job typed before the name:** `IN TIME 0900. WX/NOTAMS BY VL`, `IN TIME 0900. MASS BRIEF BY VL`, `IN TIME 0900. NVG: VL`, `IN TIME 0900, WX (VL)`.
- **d. A time for something, for one formation:** `IN TIME 0900, SIM 1020 FOR RU` puts RU in at 10:20, and `IN TIME 0900, LUNCH 1130 FOR VL` puts VL in at 11:30. `RU SIM 1020` in the same place is right. The project's own "still wrong" list holds a cousin (`IN TIME 0900, WX 0930 VL`).
- **Cure for b, c and d (not tried):** past a stop from a time that says IN TIME, any other word in the name's own clause, before it or after it, makes it a job. Where that is still doubtful, tell the note.
- **The reverse, on the safe side:** `VL TO SET UP, IN TIME 0830. REST 0900` puts everyone in at 08:30. `IN TIME 0900, VL FORMATION` (or `VL PILOTS AND WSOS`) and `IN TIME 0900 VL TAKE OFF 1240` become the whole wave's; `VL T/O 1240` stays VL's.

**5. The unit tests are red at this commit on GitHub: 13 failures.**
- 11 are in `intimeshare.test.ts`, 1 in `intimerule.test.ts` and 1 in `crewrest-ui.test.ts`.
- **intimeshare:** `noted` counts the new note, but the lists' wanted answers were not updated. By my script 97 list lines now carry an unexpected note, plus 64 in the "still wrong" list. None differs in its time.
- **intimerule:** `BRIEF 1020, STEP 1155, VL IN TIME` wants "no in-time found" and now gets "can't tell if the 11:55 … is an in-time", though 11:55 is plainly the step's.
- **crewrest-ui:** expects 20 warnings and gets 19. The likely cause is one of the three notes being left out of View-only; I did not trace it.
- When mending, set the new wants line by line. Do not make `noted` skip the new note, or the check for "later and untold" loses its worth.

**6. A time can be drawn twice, and a click in and out of the box then saves it broken.**
- `IN TIME 0900, VL BRIEF 1020, IN TIME 1000` is drawn `09:0009:00`. The app's own box and fold code turns that text into `IN TIME 09: 00:09:00, …`, putting everyone in at 00:09. On a published day that would be a pending change nobody made. `0900 ALL IN, VL STEP 1155, IN TIME 1000` does the same.
- I ran the app's own drawing, box and fold code, not a browser.
- **Cause:** `choose` gives two readings the same time, and `intimeLineHTML` (`ui/html.ts`) draws both. The shape is rare.
- **Cure (not tried):** draw each place once.

**7. No note where another line gives the time.** Box 1 `IN TIME 1000`, box 2 `0900 VL BRIEF CANX`: VL is in at 10:00, silent. The same with `VL 0900 - 1240 T/O` or `0900 VL T/O NO CHANGE` in box 2.
- **Cause:** the `continue` in `lineNotes` when `inTimeLines` lacks this line.
- **Cure (tried):** still ask where the line names him and gives nobody a time. Only the 4 lines meant changed.

**8. The note's words and doubling (low).**
- It does stand beside "no in-time found" for the same man and line, e.g. `RU SIM 0830, IN TIME 10:0`. The `malformed` branch does not look at `asked`.
- `VL IN TIME 1000 CHANGED TO 0900` gives two notes about one 09:00: VL's, and "RU: … can't tell who the 09:00 is for".
- "More than one time" is said of a line with two times plus QNH 1013 or RM 101. That is still true. I found no wrong time or wrong formation.
- It may say "can't tell who" for a formation the line names only to leave out (`0900 ALL EXCEPT VL TBC`).

**9. The cut makes scraps where jets or missions stand between names (all noted, low).** `VL BFM, RU ACM IN TIME 0900` becomes `VL` / `BFM, RU ACM IN TIME 09:00`, with VL noted. Likewise `VL (4 JETS) + RU (2 JETS)`, `VL X4 + RU X2`, `VL WX, RU NOTAMS. IN TIME 0900`.

## Score of my lines
Wants were written before running.

| Set | Lines | Right | Wrong but noted | Early, or given a time not meant | Later unseen | Left out unseen |
|---|---|---|---|---|---|---|
| Everyday | 146 | 142 | 2 | 0 | 1 | 1 |
| Odd | 90 | 64 | 15 | 1 | 1 | 9 |
| Hunting set, written after those | 131 | 48 | 16 | 6 | 25 | 36 |

- **Everyday misses:** `VL WX, RU NOTAMS. IN TIME 0900` and `VL (4 JETS) + RU (2 JETS) IN TIME 0900` (noted); `IN TIME 0900, SIM 1020 FOR RU` (later); the two rows `VL TO DO WX` / `IN TIME 0900` (left out).
- **Odd, later:** `IN TIME 0900 VL (4), RU (2). TG (2) 1100`. **Left out:** nine lines of finding 4's kinds b and c, plus `IN TIME 0900 VL WX`. **Early:** `VL,RU,TG 0900,1000,1100`.
- **Odd, noted:** 12 are a changed or second time (`CHANGED TO`, `->`, `OR 0900 IF WX`). The others are `VL TO DO WX AT 0900, IN TIME 1000`, `VL TO PRINT MAPS, RU TO DRAW NVG IN TIME 0900` and `WX (VL), NOTAMS (RU), IN TIME 0900`.
- **The hunting set** aims at suspected holes, so its share is not a rate. Two of its 36 are the missing night notes of finding 2. Every miss prints with `node D:/raptor-work/577/read/w/score.mjs <file>`, for `lines.txt` and `lines2.txt`.

## The note's needless count
- **Mine:** 0 of 146 everyday, 2 of 90 odd (`VL IN 0900 B 1020`, `VL PILOTS 0900 WSOS 0930`).
- **The project's READER and MINE lists:** 25 of 1,066, about 2 in 100. That fits the 2 to 5 he was told.

## Speed (on this PC)
- **An ordinary week of 20 waves, one asking of the notes:** 0.4 ms with the note off, 10.7 ms as built. A redraw asks in several places (the warnings, the R boxes, the red text, its refresh), so perhaps 40 to 60 ms an edit. That total is my estimate, not measured.
- **A pasted line of 500 characters:** up to about 0.1 s an asking.
- **2,000 characters:** 3.3 to 3.5 s an asking at worst, repeated at every redraw. Reading the same line takes 0.09 s.
- **Cause:** `doubts` is worked out afresh each time, while `readings` are kept.
- **Cure (tried):** keep `doubts` by text and callsigns the same way; the week is back to 0.4 ms. A very long line still needs a lower bound on the ways weighed (`WAYS`).

## Tests: was any weakened?
- Both files are new since `a61a6ba42a`, so nothing on main was weakened. I read the commits between.
- **Loosened once:** the made-up-line test "a time straight after BRIEF, STEP or T/O is nobody's in-time" was exact, and since `b268677032` allows 20 named slips, held as an exact list. Its excuse for other lines was made tighter in the same commit.
- **Changed wants:** those I read follow D4444, D4458, D4473 and D4474.
- **"Still wrong, told"** holds about 100 lines at wrong answers, several of them silent. It passes while they stay wrong, so its green says nothing about them.

## Rest of point 4
- **The fold:** no time moved, and a second fold changed nothing, in 60,000 made-up lines.
- **Cut lines** left again were not cut again, in the same run.
- **The 8 hours and each note's moment:** the code read right against D4456 and D4462, and nothing I ran contradicted it.
- **The bold** follows the reading, right or wrong, but for finding 6.

## Not checked
- The running app, any screen, or a phone.
- The sort, beyond reading it (its key uses the day-before rule).
- OIL's window, crew rest and `events.ts`, beyond reading the changed lines.
- Hiding the notes and publishing (D4476 to D4478), beyond reading the diff.
- The typed wave title.
- The project's test suite was not run by me; the failures are from GitHub's log.
- The cures were tried on my copy only, not against the full tests.
