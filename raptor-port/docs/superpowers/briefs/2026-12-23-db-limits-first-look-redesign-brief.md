# The cause and the redesign — a fresh Fable's brief — [DB-LIMITS-TEST] (chat 528, 23 Dec 26)

The safety stop's correction (`../plans/2026-12-22-db-limits-first-look-fix-design.md`) kept two rules he approved only in part, and a third fault has now been met by a new door. The same kind of fault is back, so nobody patches: a
fresh Fable finds the cause and redesigns, and Opus builds it, tests first (D4340, D4352). You write no product code for the project; you write the design.

**Read, in this order:** `2026-12-22-db-limits-first-look-fix-reads.md`, the results from "The result" on (findings 1 to 9); the five readers' whole reports, `D:/raptor-work/523/reads/out/astra1.md`, `astra2.md`, `security.md`, `fable.md` and
`D:/raptor-work/528/reads/out/opus.md`; the design above, then the first one, `../plans/2026-12-21-db-limits-first-look-design.md`; then the code, under `raptor-port/scripts/limits/`: `limits-guard.mjs`, `limits-guard-live.mjs`, `limits-live.mjs`. The
rulings D4310, D4323, D4326, D4351 and D4352, in full, are in `.claude/decisions-full/` (the shell's grep).

**Answer first, in a few lines: why does this kind of fault keep coming back?** One cause for all of them if there is one, or say that there is not. Name every place in the code that decides whether a request is over, was sent, was
refused or was never seen, and every place that reads his approvals. Two places that can disagree are the usual cause.

**Then the redesign, the smallest that removes the cause.** It covers:

| Part | Findings | His yes |
|---|---|---|
| A | 1, 3, 4, 5, 6 and 7 | D4352 |
| B | 2, with 9: an approval given again must be seen, even the same list on the same day, and even while the check itself is running | D4352 (9 is part of 2: Astra 2's own fix asks for it) |
| C | 8: a request the browser gave up before the stop was asked | D4380, 23 Dec 26 (first "not yet"; the designer was told of his yes, with its limits, while at work) |

For part C, say exactly what may no longer trip the alarm and what still must, in the narrowest form that lets both known cases through. A list of the browser's own words is better than "anything that is not a network error", if the
words can be listed from the browser's or Playwright's source. Say what an unchecked request that really got out would look like, and show that it still trips.

**Nothing wider:** no new server, no new question to the database, no longer wait, no change to the 15 minutes, to any other window or to the five parked commands. If the cause cannot be removed within that, say so plainly: it goes back to him.

**The writer of the real marks** is `D:/raptor-work/513/write-first-look.mjs` (you may read it; never run it). It writes the day only. Say what it must write, and what the stop does with a mark that has no time.

**For each change:** the file and the function; the exact text or a sketch exact enough to build from; the failing test first and its control; which approved entries in `limits-approved.mjs` it renews; what it could break. Say which of the
readers' proof tests become standing tests, and mend the test faults listed at the end of the reads page. Try the design in your own copy: every proof green, the first look's own files green, and tell the builder what you ran.

**End with a table of every way the run can end** — what happened, the line printed, what the note holds, whether he may run it again — and a list of what you could not settle.

## Working rules

- Your copy is `D:/raptor-work/528/design/copy`, exported from this branch, with the readers' eight proof files already in `raptor-port/scripts/limits/`. Write only inside it. Your design is your final message; also save it there as `round/design.md` if the tools let you.
- Tests: from `D:/raptor-work/528/design/copy/raptor-port`, `node --import file:///D:/raptor-work/528/design/copy/round/hook.mjs --test scripts/limits/<file>`. Heavy, several or browser files go through
  `node C:/Users/User/projects/Raptor/raptor-port/scripts/gatelock.mjs exec "chat 528 redesign" -- <command>`: gather independent runs into one held command, at most four side by side, about a minute each. "PC record busy" means nothing ran: try again.
- Never: a real sign-in, a real Microsoft address, `.env.powerapps.local`, any `power.config.json`, `D:/raptor-work/398-db-limits/private`, `D:/raptor-work/502/visit/`, `D:/raptor-work/400/`, an install, a commit, a push, an encoded inline script, or a helper of your own. Real
  server names stay out of every word you write. Write script files with the Write tool: a guard refuses typed scripts that hold backslashes.
- Plain, short sentences. No padding.
