# The day's figures read a man only standing by as free ([ROUND3-SMALL-BUILDS] (9), D2858) — plan, 23 Dec 26, chat 537

**His ruling:** D2858, 26 Nov 26: "the day's figures read a man only standing by as free, the Leave War unchanged (9)". It narrows
D1120, whose reading (4) had left the figures alone. D2804 confirmed D1120's readings (2) and (3).

**Today:** `src/engine/avail.ts` `dayEngaged(d, standbyFree)` leaves standby rows out of "tasked" only when asked, and only the crew
list asks (`palette-html.ts`, `dayTasked(d, true)`). The day's info panel ("Aircrew tasked", "Free all day", `html.ts`) and the
free-crew strip (`html.ts`, through `availByWave`) call `dayTasked(d)`, so a man whose only row is an AVALON or BB line that does not
fly, or that standby's desk, counts as tasked. An SC SPARE already reads as free everywhere.

**The change, in `avail.ts` only:** `dayTasked`'s `standbyFree` becomes true by default. `dayEngaged` keeps its default, so the Leave
War (`leavewar/sync.ts`) and every other caller read what they read today. `html.ts`, `palette-html.ts` and `events.ts` are not
touched (other chats hold them); the crew list's `dayTasked(d, true)` stays valid.

**What a person will see:** "Aircrew tasked" falls by each such man; "Free all day" and the free-crew strip's free-all-day names
gain him, unless he is away or has a timed absence. He leaves the strip's per-wave names, as an SC SPARE does.

**The agent's readings, for the morning report:** "the day's figures" covers "Free all day" and the strip as well as "Aircrew tasked",
because all three are one count today and his words are plural; a man with any other task that day stays tasked; a standby row that
flies is a flight (D1120 (1)); an SC MAIN line and an SC desk are not changed (D1120 (2)).

**Risk:** high, because the file is in the engine. A published day's face is drawn from its own issued copy and reads the same count,
so its figures move too: they are worked out when drawn, never saved. To confirm in the walk.

**Tests first (each red on today's code):** a man only on an AVALON line; only on a BB line; only on that standby's desk, a second man
dropped on the desk's row included; each then free all day and not tasked. Green before and after: the same man with a sim too; the
row flying (B or R typed; the Flies tick); the row cancelled; an SC SPARE; an SC MAIN; `dayEngaged`'s default and the Leave War's
clash; a man on leave; a man with a timed absence; a day with no waves.

**Records with it:** `decisions/scheduler.md` lines 184 and 411 brought level (411 still says the figures are not changed), the
comments at `avail.ts` 56–62 and 126–132, `docs/ui-contracts.md` where it says so, `docs/feature-impact.md` if it lists the figures.
