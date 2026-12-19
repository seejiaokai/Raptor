# Astra - finish the texts for the four SANS bell lines, and correct the register's B13 (chat 478)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). **Read-only. Change no file.** Return the
texts in your final message. Start no helpers. No Node with an encoded or inline loader. Work in this folder, branch
`claude/sans-lines-478`.

**His go (19 Dec 26, chat 477):** "Yes, correct the four SANS lines" - the four lines of `.claude/rules/decisions/scheduler.md`
(106-109) whose "not built" no longer matches the app. Your texts for them are the E block of
`raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-astra.md`. The host checked the first three against
the full rows, the source and the tests named there and takes them as they stand. Two texts are left.

## The two texts

- **S1 - line 109** (starts `- A SANS man's change leaving`). Your draft says "when his change or delete leaves ..."
  with nobody named: the line before it speaks of a SANS man and of a scheduler, and a chat meets this line alone by
  search. Name whose change it is at the start, as the line of today does. Keep the rest of your meaning: approved as
  drawn, not built; only a flying seat or sim he is planned on left uncovered; once a day; only what lost cover; the two
  sentences; never "cut back"; a scheduler's delete names who did it and tells only the other schedulers (D2588, D2589, D2590,
  D2751).
- **S2 - `raptor-port/docs/notifications-register.md`, row B13.** In its "when" cell this is no longer true: "the same places
  the warning list and an armed seat ask it of — an SC MAIN seat counts, an SC SPARE and an AVALON / BB row only once the
  row flies, a cancelled line or box never —". Since D2576, D2578 and D2584 (Q4) SC MAIN, SC SPARE, AVALON and BB never
  count, even a row that flies (`raptor-port/src/engine/avail.ts` `daySansSeats`; `src/engine/sans-standby-sim.test.ts`;
  `src/leavewar/sans-planned-r5.test.ts`). An armed seat on a cancelled line still strikes him (D2568), so "the same places"
  must not cover that case. Write the corrected words, and the row's last cell with the rulings that now belong in it. Change
  nothing else in the row: it is a reference record, its history and its readings stay.

Keep every live rule, add none, mark nothing of an agent's as his. Plain, short, in each file's own style.

## Return

**Part 1:** one fenced `text` block for S1, exactly this form (the prefix is the start of the line as it stands now):

```
@@@ .claude/rules/decisions/scheduler.md | 1 | - A SANS man's change leaving
- the new line, whole
@@@ END
```

**Part 2:** for S2, each change as a pair of fenced `text` blocks, OLD then NEW: OLD copied exactly from the row and found once
in the file, NEW its replacement.

**Part 3:** one or two lines for each text: the rows and source you checked, and anything you disagree with.
