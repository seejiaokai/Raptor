# The four SANS bell lines and the register's B13 - the record (chat 478, 19 Dec 26)

His "Yes, correct the four SANS lines" (19 Dec 26, chat 477), part of [SPENT-LINES-CLEANUP]. Branch
`claude/sans-lines-478`, from `main` at 3814872d78. No app change.

## What changed

- `.claude/rules/decisions/scheduler.md`, four lines become five (106-110):
  - what his bell says when someone else changes his SANS posting or tick: said "not built", is built;
  - the SANS reminder once read: said "not built", is built;
  - what the reminder counts: built, now a line of its own;
  - the separate bell line for anything else he is planned on, and the crew list's "SANS — told on his bell": rightly not
    built ([SANS-INFO-LINE]), now a line of its own, the note marked already approved (D2584 Q4);
  - the schedulers' line: rightly not built ([SANS-SCHED-BELL]), his approved answers spelled out.
- `raptor-port/docs/notifications-register.md`, row B13: SC MAIN, SC SPARE, AVALON and BB never count, flying or not (D2576,
  D2578, D2584 Q4); an untimed seat counting is his ruling since D2568; the last cell cites them.

No page limit raised (the page 139,700 bytes). No ruling recorded, spent or archived.

## Who did what

- **Host (Opus 5.5, medium):** checked the drafts against the full rows, the source and the named tests; applied every text by
  script; reproduced every finding. Put the long dash back in "SANS — told on his bell".
- **Astra (high):** the texts (`2026-12-19-spent-lines-step2-astra.md`, E block; `2026-12-19-sans-lines-astra.md`), the split the
  document check asked for (`...-astra-fix.md`) and fix round 1 (`...-astra-fix2.md`).
- **Blind reads:** a fresh Astra (high), `...-read-astra.md`: 2 medium, 3 low; a fresh Fable (high) in the fresh Opus seat,
  `...-read-fable.md`: 1 medium, 5 low. Each read its own exported copy without the writer's files.
- **Readers' own finds (D4122):** both 3 ("same stretch of SANS", "affects a reminder", the filing exemption); Astra alone 2
  (the demo-week gap, the note already approved); Fable alone 3 ("only the other schedulers", the name "the SANS reminder", "the
  standby crew list"), and two of its side notes taken (where the "hidden" sentence sits; D2568 in B13).
- **The fix read:** a fresh Astra (high), only the fix (`...-read-fix-brief.md`, `...-read-fix-astra.md`): nine of ten fixed; one medium,
  taken - "still showing just before the change" had come from the host's own fix order and stated a reading of the build as his
  ruling. Put right in the reader's own words, which are D2391's, and not read again. Its own finds (D4122): 1.

## Checks

`npm run docsize`, `npm run rulecheck` and the 198 tests of the document scripts: passed on his PC. Size of check: NONE (no app
change), so no walk.

## Seen, not this job (filed with [SPENT-LINES-CLEANUP] and [SANS-WORDS-LEFTOVERS])

- Full rows D2390, D2391, D2394, D2560, D2564, D2565 and D2578 still say "not built" of what is built (Fable).
- Scheduler, the line "SANS availability shows and counts only on a day he is SANS" quotes the take-back sentence from before
  D2391's words (Fable).
- A comment in `raptor-port/src/engine/avail.ts` above `daySansSeats` still says an AVALON or BB row counts once it flies; the
  code below it is right (a code file, left alone in a notes job).
- A question for him, never put: a reminder he read that has since gone gives no line when his date then moves.
