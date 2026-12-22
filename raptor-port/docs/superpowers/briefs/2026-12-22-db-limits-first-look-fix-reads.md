# The four blind reads of the first look's correction — [DB-LIMITS-TEST] (chat 523, 22 Dec 26)

One round (D4310, D4351): two separate Astra sessions, a fresh Fable and a fresh security Opus. None built it, none sees another's report. High thinking for each. Every reader gets this
page, its own seat below, and its own exported copy.

**What to read:** the change to the safety stop since `28927f8f39`, under `raptor-port/scripts/limits/` (`round/fix.diff` in your copy). The design:
`raptor-port/docs/superpowers/plans/2026-12-22-db-limits-first-look-fix-design.md` — "The named changes" rule, then points 1 to 10, then "As built", then the redesign below them. It corrects
`2026-12-21-db-limits-first-look-design.md`.

**What it is for:** one command opens a window on the database address the owner copied. He signs in there as his test admin. The safety stop lets that sign-in through in one fixed order
and nothing else, asks the database three questions, and prints `DONE` only if every answer matches his private file. It has never met Microsoft's real page.

**What he approved (D4351):** the window has no way out of its own, only the stop sends; the 15 minutes are final; any change to his approvals stops the run; the stop no longer waits for a
request it blocked, one already answered, or one sent to Microsoft's sign-in servers; a replaced sign-in try no longer ends the run. The servers, their order and the three questions are
unchanged. Anything wider than that is a finding.

**Every seat, first an open read, then its job.** A finding needs the concrete failure, its cause, its fix and a test that fails on this commit. Say plainly if the design itself is wrong.

| Seat | Its own job |
|---|---|
| Astra 1 | What is saved and printed after every end: one note, with the reason printed first; nothing of an earlier pass; no line lost, none twice. Run every limits test, naming files and functions. |
| Astra 2 | Each request from button to server by every route: what the stop now stops waiting for, late answers, replaced tries, a second route call, the limit at each stage, and that each allowed step still works. |
| Fable | Safety, lost work, the design and the rulings (D4323, D4326, D4351). Can `DONE` be printed for a wrong account, environment or address, or with something unsettled that matters? Can it hang? |
| Security Opus | Who and what can receive his sign-in. Can a page reach anything past the stop from the closed-off window? Can a request marked as settled hide one that got out? Did any other window, test or check get weaker? |

**After the open read, check each of these and mark it "fixed", "still broken" or "fixed but broke something else":** findings 1, 2, 3 and 5 to 11 of
`2026-12-22-db-limits-first-look-reads.md`, "The result" (4 is refused on purpose: the design says why); points 1 to 9 of the design's top part with their named changes. Then judge each of the
eight points of "As built".

**Never:** a real sign-in, a real Microsoft server, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/private`, `D:/raptor-work/502/visit/`, or an encoded inline script passed to Node. Real
server names stay out of every report. Probes go in the reader's own copy as plain `.mjs` files.

**Not findings:** the five parked commands stop with `AWAITS_DESIGN` on purpose. A late answer can still change a cookie: known, pinned by a test, and the folder is cleared after every try. Two
items wait for part two (`2026-12-20-db-limits-fix5-reads.md`, "For part two").

**Missed before, so look for them:** one fact settled in two places that can disagree; a request the browser never reports as ended; a reason lost because a closed window was checked first;
a test that passes for the wrong reason, or a control that could not fail.
