## Part 1 — S1

```text
@@@ .claude/rules/decisions/scheduler.md | 1 | - A SANS man's change leaving
- A SANS man's change or delete gives the schedulers one bell line a day only when it leaves a flying seat or sim he is planned on uncovered. Name only what lost cover. "Ranger changed his SANS availability for Sat 18 Jul." (never "cut back"), then what he now offers and what he is planned on. For a delete use "Ranger deleted his SANS availability for Sat 18 Jul." A scheduler's delete names who did it and tells only the other schedulers. Approved as drawn, not built [D2588, D2589, D2590, D2751].
@@@ END
```

## Part 2 — S2

**When — OLD**

```text
the same places the warning list and an armed seat ask it of — an SC MAIN seat counts, an SC SPARE and an AVALON / BB row only once the row flies, a cancelled line or box never —
```

**When — NEW**

```text
the same places the warning list checks — SC MAIN, SC SPARE, AVALON and BB never count, even when the row flies, nor does a cancelled line or box (though the crew list still strikes him for nothing filed if its seat is armed) —
```

**Last cell — OLD**

```text
D2338, D2339, D2340, D2341, D2342, D2390, D2391, D2394, D2421, D2560, D2564, D2565
```

**Last cell — NEW**

```text
D2338, D2339, D2340, D2341, D2342, D2390, D2391, D2394, D2421, D2560, D2564, D2565, D2568, D2576, D2578, D2584
```

## Part 3 — Checks

**S1.** Checked D2588–D2590, D2751, B1s, the approved drawing, `[SANS-SCHED-BELL]` and `state/notices.ts`. Still unbuilt. No disagreement.

**S2.** Checked D2564, D2568, D2576–D2578 and D2584 Q4 against `avail.ts`, `validate.ts`, `sansunfiled.ts` and both named tests. Both OLD passages occur exactly once. No disagreement.

**Rulings:** none this session. No files changed.