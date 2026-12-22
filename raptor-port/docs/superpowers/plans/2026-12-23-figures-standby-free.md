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

## Corrected by the two blind reads, 23 Dec 26 (Astra: change needed; a fresh Opus: pass with fixes) — this part wins

Both ran the change in memory and found the same gap: a man standing by who also has part-day leave dropped out of every figure,
because `availByWave` still counted his standby hours as busy (`personBusy`). An SC SPARE with part-day leave does so today.

1. **`personBusy(d, id, standbyFree?)`**, off by default: when on, it skips a standby row that does not fly (`standbyRow`, SC SPARE
   among them) and a standby's desk whose wave does not fly (`dw.noconf && !saDeskFlies(d, dw)`). `availByWave` asks for it, for
   everyone. The Leave War (`leavewar/sync.ts` `availableFor`) does not, so it reads what it reads today.
   **The two readers differed:** Opus wanted it for a man not otherwise tasked, Astra for a man with a sim too. Astra's is taken: D2065
   says a man on AVALON or BB "can be planned for other thing", so his standby hours block nothing. A man with a morning sim and an
   afternoon BB stays tasked, and is offered in the afternoon wave. The agent's reading, for the morning report.
2. **Expected figures corrected.** A standby man on all-day leave, or with part-day leave, also leaves "Aircrew tasked". On a day with
   no waves a standby man with part-day leave is "Free all day", by the existing rule for such days
   (`avail.test.ts`: otherwise he is in no list). Left as it is.
3. **Not equal totals, by existing rules:** a SANS man counts in "Free all day" but is never in the strip; ground crew are in neither.
4. **Tests that state the replaced rule:** `rulesfirst-2-standby.test.ts` W21 (it reads `dayEngaged`, so it stays green): the figures are
   asserted through `dayTasked`, the `dayEngaged` lines kept as the Leave War's; `palette.test.ts`'s D1120 wording ("the day's own
   tasked list is unchanged") corrected. Each changed test names D2858 (D4303).
5. **Records:** also `docs/engine-rules.md` about line 1716. `ui-contracts.md` says nothing on it.
6. **Known and not this job:** a saved plan's preview reads the live day's figures ([DAYPOP-PLAN-PREVIEW]); an ALL AVAIL item in his
   standby hours still leaves him out until [ALL-AVAIL-STANDBY] is built (D2614).

On screen the strip is "Available crew" and "Available all day"; the day's ⓘ panel has "Aircrew tasked" and "Free all day".
