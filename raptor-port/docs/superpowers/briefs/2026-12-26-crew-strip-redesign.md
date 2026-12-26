**NOT IN THE APP (26 Dec 26): built, failed by a fresh reader (SC's two shifts read as one block), taken out. The code: `claude/strip-hours-598`. What is next: the backlog, [STANDBY-FLIES-STRIP-START].**

# The Available crew strip and a standby line that flies: the redesign

Chat 598, 26 Dec 26. Designer: a fresh Fable 5.2 on high thinking, who wrote none of the first fix (D4340).
The change: `D:/raptor-work/598/work/strip/strip.diff`, against e06658be28. Three files: `src/engine/avail.ts`,
`src/engine/figures-standby-free.test.ts`, `src/ui/figures-standby-drawn.test.ts`. Nothing is committed.

## 1. The one cause

The strip does not ask "can he fly this wave". It asks "is he busy inside this wave's band", and a band is not the
wave's hours: it runs from the wave's in-time to the NEXT wave's in-time (the first from midnight, the last to the end
of the day).

- A flying wave's band starts at its in-time. A standby wave's band starts at its START: its B and R are never read
  for the band (`events.ts waveInTime`, through `resolveReporting`, which empties both for a standby wave).
- The first fix started the man's busy hours at his B but left the band at START. So his B is, every time, inside the
  band before his own, and he is struck from that whole wave, even one that landed hours before he briefs (claim A).
- The mirror is the same mismatch from the other side: the standby wave's own band starts at START, so a man still
  flying at its B is clear of the band and is named under it (claim B, on main too).

How jets behave today, measured (three jet waves, the last in at 15:00 for a 19:00 take-off):

| Case | Jets today |
|---|---|
| The earlier wave has landed before the later wave's in-time | Right: the later wave's man is named under the earlier wave |
| Under the later wave, a man who lands after its in-time | Right: he is not named, because a jet wave's band starts at its in-time |
| The earlier wave flies 16:45–18:10, across the later wave's in-time (15:00) and step (18:00) | Wrong, and older: the later wave's man is named under the earlier wave. Its band is cut short at 15:00, so even the earlier wave's own pilot is named as free to fly it |

So jets are right in the two cases the reader found, only because a jet's band and a jet man's busy hours start in the
same order. They are wrong in the third case, the one main had for a standby man. That is the same cause on ordinary
days. It is not changed here (section 7).

## 2. The two designs weighed

**A. The standby wave's band starts at its earliest R or B, as a jet wave's does at its in-time.**
- Cures claims A and B.
- Brings back the fault the job set out to cure: AVALON 19:00 with B 15:00, a 2nd wave in at 14:00 flying 17:00. The
  2nd wave's band becomes 14:00–15:00, he is clear of it, and he is named under a wave flying while he briefs. It makes
  the standby line exactly as wrong as jets are in the third row above.
- On a day with a flying standby line it also moves the hours printed beside two waves and changes answers for men who
  have nothing to do with the standby line (the wave before now "ends" at the B).
- A day with no flying standby line: nothing changes.
- Not chosen: it fails "B before" and "B inside the other wave's flying".

**B. Ask against what the wave really occupies, instead of the band. Chosen, but only where a standby line that flies
is in the question.**
- Asked of every man on every day it would be the right strip, but it changes ordinary days: in the random run the band
  disagrees with the wave's real hours in 12,012 of 67,958 jet pairs. That is his to decide, so it is not done.
- Kept to the standby line that flies, a day without one is untouched by construction.

## 3. The rule, in plain words

On the Available crew strip:

1. A man seated on a standby row that flies (its shift's B or R typed, or the row ticked Flies), and any man asked about
   a standby wave that flies, is offered a wave when none of his busy hours touch what that wave really occupies.
2. What a wave really occupies:
   - a flying wave: from its in-time (or its first step, if that is earlier) to its last landing plus kit off. A
     landing not typed is the assumed one (D2046);
   - a standby wave: from the earliest of its R, B and START to its latest END, over every shift not cancelled.
3. A wave with no take-off or START typed yet keeps its band: nothing says when it ends.
4. Every other question is the band's, exactly as today.

His busy hours are unchanged from the first fix: a standby line that flies holds him from the earliest of R, B and
START to END; a row only ticked, from START; a cancelled row or line, not at all; a man only standing by is free.

The cases the order lists, each held by a new test:

| Case | Answer |
|---|---|
| B after the other wave is down and out of its kit | offered (claim A) |
| B inside the other wave's flying, or between its in-time and take-off | not offered |
| B before the other wave's in-time | not offered in it; still offered in a wave that is done before the B |
| R earlier than B, or B earlier than R | the earlier holds him |
| START alone, no tick | he only stands by: free all day, as before |
| A ticked row | flies from START; not offered in a wave that flies inside his shift |
| A cancelled row or line | not work |
| Two standby waves that fly | each man asked against the other wave's own hours |
| Over midnight | a landing after midnight and a B of the evening before both read on the right side |
| No landing typed | asked to the assumed landing plus kit off |

## 4. What changes on screen

- **A day with no standby line that flies: nothing.** Not a name, a count or an hour. 6,384 random days, identical to
  main and to the branch.
- **A day with one:** only the names and the "N can fly" counts under the waves, and the folded line's "+N wave"
  counts that are made from them. The hours printed beside every wave's name do not move (held by a test and by the
  run). No new words, boxes or marks, so nothing to draw first (D1625).
- One thing a reader may notice: a flying AVALON still prints "19:00–end" beside its name while its crew are asked from
  its B. Printing the B there is new on screen and is his to decide.

## 5. No other figure moves

- The change is inside `availByWave` and two private helpers beside it. `personBusy`, `dayTasked`, `dayEngaged`,
  `dayOff`, `events.ts`, `validate.ts`, `oil.ts` and the Leave War are not touched.
- `availByWave` has two readers: the strip, and the day panel's "Free all day", which reads only the all-day list.
- Measured on the 9,000 days, new against main and against the branch: the bands, the all-day list, "Aircrew tasked",
  the crew list's tasked and standby sets, who is off, and every man's busy hours as the ALL AVAIL crowd asks them:
  identical every time. The warnings and OIL never read this function.
- Not measured by number: the warnings and OIL themselves, since no line they run was changed.

## 6. The proof

- The reader's claims A and B pass. Claim C is the crew list's half, not this one, and still fails.
- Seven new tests in `figures-standby-free.test.ts`: all seven fail with the branch's `avail.ts` and all seven fail with
  main's.
- A random run, 9,000 made-up Tuesdays (a third with no standby wave, a third with standby waves and nothing typed, a
  third with lines that may fly; jets, sims, a meeting and a morning's leave mixed in), against my own model of what a
  wave occupies and against main's and the branch's own `avail.ts` side by side:
  - 26,104 man-and-wave pairs with a flying standby line in the question: the strip equals the model in every one
    (5,033 offered, 21,071 not). It differs from the branch in 4,219 and from main in 5,806;
  - 72,035 other pairs: equal to main and to the branch in every one;
  - 908 pairs where the wave has no take-off typed: equal to the band;
  - 6,384 days with no flying standby line: every list identical to main.
- The model's wave hours and its pairing rule are my own, with my own clock reader. The man's busy hours are the
  branch's `personBusy`, which seat 1 proved against its own model on 6,000 days. In-times are read by the engine.
- Run one file at a time, all green: the two changed test files (43 and 1), and twelve other files that read the strip
  or stand beside it (204 tests). Build green, lint no new finding, rulecheck OK.

## 7. Built tests whose expectation changes (D4503)

One. None is weakened.

- `src/ui/figures-standby-drawn.test.ts`, the one test in it. The seed Monday: WAVE 2 takes off 19:20 and 19:45; an
  AVALON row 19:00–07:00 is ticked to fly.
  - It used to expect: he is named under WAVE 1 and WAVE 2.
  - It now expects: he is named under WAVE 1 only, and WAVE 2's count is one fewer (a line added).
  - Why: WAVE 2's band ends at 19:00 where the AVALON's starts, so the band called him clear of a wave that flies inside
    his shift.
  - The ruling: D1045, a standby row that flies is "treated like a jet that's flying". No ruling of his speaks of the
    strip by name. D1045's reading for the strip is still marked open and not asked, and this design is a second
    reading on top of it. The host must name this change in the closing report and put the reading to him before it
    goes live.

## 8. What could break

- The wave behind each band is found by repeating the bands' own sort. If the two ever disagree the strip falls back
  to the band for that wave, which is today's answer, never a wrong pairing.
- Each wave's in-time lines are now read twice for each drawing of the strip. Not timed.
- On a day with a flying standby line two men under one wave can be judged by two measures: the standby man by the
  wave's real hours, his neighbour by the band. Each answer is no worse than today's, but they are not the same rule.
- Not run: the browser tests and the walk scripts that open the strip, the whole unit suite (GitHub's), the running app.

## 9. What stays unsolved

1. The band itself, for jets, on every day: an earlier wave that flies across a later wave's in-time still names the
   later wave's crew, and a wave's own pilot can be named as free to fly it. Older; his to decide; the cure is rule 2
   for every man, which changes ordinary days.
2. A wave with an in-time and no take-off typed keeps its band, so claim A's fault remains for that wave until a
   take-off is typed.
3. A man's own jet in-time is not in his busy hours (they start at the step). Older, and the jets' own.
4. Last night's standby is not seen by today's strip. Older.
5. Claim C of the read (a seat on a cancelled row answering "crew rest") is in the crew list's half.

## 10. If he does not want this half

The safest thing is to take the strip's half out whole (`avail.ts` back to main's, and the strip tests of the first
fix with it) and keep the crew list's half (SC-PICKER-TYPED-B). The strip is then as on main: wrong for B before a
wave's flying, right for B after it.
