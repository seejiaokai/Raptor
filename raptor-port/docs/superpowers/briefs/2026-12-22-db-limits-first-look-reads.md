# The four blind reads of the first look's build — [DB-LIMITS-TEST] (chat 506, 22 Dec 26)

One round (D4126, D4310): two separate Astra sessions, a fresh Fable and a fresh security Opus. None built it, none
sees another's report. High thinking for each. Every reader gets this page, its own seat below, and its own exported copy.

**What to read:** the diff `84f21ee5b6..28927f8f39` under `raptor-port/scripts/limits/`. The design:
`raptor-port/docs/superpowers/plans/2026-12-21-db-limits-first-look-design.md` — its corrections rule, then the design,
then "As built", which lists where the builder read or extended it. Judge each of those.

**What it is for:** one command opens a window on the database address the owner copied. He signs in there as his test
admin. The safety stop lets that sign-in through in one fixed order and nothing else, asks the database three
questions, and prints `DONE` only if every answer matches his private file. It has never met Microsoft's real page.

**Every seat, first an open read, then its job.** A finding needs the concrete failure, its cause, its fix and a test
that fails on this commit. Say plainly if the design itself is wrong. Mark each of the design's ten corrections
"fixed", "still broken" or "fixed but broke something else".

| Seat | Its own job |
|---|---|
| Astra 1 | What is saved, after every end: nothing but the note of fixed words. An earlier pass never survives. Run every limits test, naming files and functions. |
| Astra 2 | Each request from button to server by every route, each refusal, and that each allowed step still works. Races, late answers, reloads, a second tab, redirects in a row. |
| Fable | Safety, lost work, the design and the rulings (D4323, D4326). Can `DONE` be printed for a wrong account, environment or address? Can it hang? |
| Security Opus | Who and what can receive his sign-in. Can a page reach another server, another tab, or a read not on the list? Was any test or check weakened? One existing test was edited, on his yes: "As built", point 12. |

**Never:** a real sign-in, a real Microsoft server, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/private`,
`D:/raptor-work/502/visit/`, or an encoded inline script passed to Node. Real server names stay out of every report.
Probes go in the reader's own copy as plain `.mjs` files.

**Not findings:** the five parked commands stop with `AWAITS_DESIGN` on purpose. The guard's old `UNROUTED` and
`REQUEST_UNCERTAIN` detection is unchanged by the design. Two items wait for part two
(`2026-12-20-db-limits-fix5-reads.md`, "For part two").

**After the open read, look for these, missed before:** a reason lost because a closed window was checked first; one
redirect's failure taken for the next one's; a setting or approval changed in mid-air; an answer that is not JSON; a
redirect with no address or with two; a test that passes for the wrong reason.
