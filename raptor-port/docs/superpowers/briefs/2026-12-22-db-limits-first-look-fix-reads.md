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

---

# The result so far (chat 523, 22 Dec 26): three of the four are in, Fable's waits for its week, 24 Dec about 5 pm

Read on `5379982acb`, each seat blind in its own copy, high thinking. Whole reports: `D:/raptor-work/523/reads/out/`; the host's runs of every proof: `D:/raptor-work/523/runs/proofs/`. No test failed for anyone but W11 (7).

**Nobody found a way out of the closed window (17 ways tried, none got through), nor a `DONE` for a wrong account, environment or address. No other window or test got weaker. On hold: two serious findings, both a rule he
approved in D4351 that the build does not fully keep, so an old kind of fault is back twice (D4310: back to him; D4340: no patching, a fresh Fable finds the cause and redesigns). His "A" to fixing all seven: D4352, 22 Dec 26.**

| # | Finding | Found by | Mark |
|---|---|---|---|
| 1 | A request whose answer the stop holds is still waited for until the browser has taken the page: `route` sets `settled` only in its `finally`. A slow browser then ends a good sign-in `FAILED REQUEST_UNCERTAIN` after ten seconds | Astra 1, Astra 2 | serious |
| 2 | An approval renewed in the few thousandths of a second inside the check itself is missed: `proofHosts` keeps the marks it read first and judges the servers on newer ones. At the last check of all, `DONE` | Astra 2 | serious |
| 3 | A failure while the window closes is printed above the reason the step ended for; the note is right | Astra 1 | smaller |
| 4 | One failed close is printed twice | Astra 1 | smaller |
| 5 | A redirect of a try he has replaced still uses up one of the next try's five | Astra 2 | smaller |
| 6 | A refused file that the browser then reports as answered counts as `refused`: a lost alarm, with no known way to reach it in the closed window | security | smaller |
| 7 | W11's control does not always leak, so W11 can be red by chance (4 of its 5 runs; 0 of the host's 6). The test only. Its own control, a preconnect, leaked 5 of 5 (W13, to take in) | security | smaller |

**The host's view, for the redesign:** 1 needs the mark beside `event.reply`. 2 needs the marks read once more after the servers are judged, and any difference to stop the run. 3: "what closing found leads a stop" is an old rule
of the final printer for every command; for a first look the reason should lead.

**The seats' count so far (D4122):** Astra 1 - 3 reproduced, 2 alone (3, 4), about 13.0M tokens in (12.7M cached), 19k out. Astra 2 - 3 reproduced, 2 alone (2, 5), about 13.5M in (13.3M cached), 16k out. Security Opus - 2,
both alone (6 reproduced; 7 not met by the host, accepted as a race), about 271k.
