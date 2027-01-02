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

---

# The result (chat 513, 22 Dec 26)

Read on `28927f8f39`, each seat blind in its own exported copy, high thinking. Whole reports: `D:/raptor-work/513/reads/out/`; the host's runs of
every proof: `D:/raptor-work/513/host/` (18 proofs, all 18 fail on that commit as reported).

**The safety stop let nothing out, and nobody found a way to print `DONE` for a wrong account, environment or address. No test was weakened.
The first look is on hold: 11 findings, six serious.** Both Astras call the design incomplete on finding 2, Astra 1 on finding 4 as well; Fable and the
security Opus say the design is not wrong. An old kind of fault is back (finding 8). So, by D4310 and D4340, no patching: a fresh Fable redesigns, and he is asked before the safety stop changes.

| # | Finding | Found by | Mark |
|---|---|---|---|
| 1 | An answer after the 15 minutes still completes and prints `DONE` | Astra 1, Astra 2 | serious |
| 2 | Re-approving the list in mid-air is not noticed (the list itself changing is) | Astra 1, Astra 2 | serious |
| 3 | A good sign-in ends `FAILED REQUEST_UNCERTAIN`, waiting for a file the stop itself refused (6 of 810 under load, 0 of 90 alone) | security | serious |
| 4 | An earlier confirmed address survives a stop at `NO_BINDING` | Astra 1 | serious |
| 5 | The private note says `INTERNAL` where the line says `REQUEST_UNCERTAIN` | Astra 1 | serious |
| 6 | One failed note write is tried twice and its `FAILED` line is lost | Astra 1 | serious |
| 7 | A sign-in try he has replaced (pressed twice, reloaded) can end the step | security, Fable | smaller |
| 8 | `NO_REPLY` becomes `INTERRUPTED` when he then closes the window | Astra 2 | smaller |
| 9 | A lost read reads `INTERNAL`: only the first tab closed, or a silent database | Astra 2; Fable | smaller |
| 10 | An organisation answer that also holds a list ends `INTERNAL`, not `FORM` | Astra 1, Astra 2 | smaller |
| 11 | B5 never presses "Use another way" (the test only; Astra 2's own check of it passed) | Astra 1, Astra 2 | smaller |

**The host's answers to two open points:** the visit saw the sign-in page take its files from the three listed sign-in servers only, so refusing files-only servers in this step
is safe (Fable's question); on his real values the extra server has the database's own region and another first name (As built, point 11).

**The seats' count (D4122):** Astra 1 - 7 reproduced, 3 alone (4, 5, 6), about 20.9M tokens in (20.7M cached), 21k out. Astra 2 - 6 reproduced, 2 alone (8, half of 9), about
9.6M in (9.4M cached), 15k out. Fable - 2 reproduced, 1 alone (half of 9), about 391k. Security Opus - 2 reproduced, 1 alone (3), about 303k.
**Tests they ran on that commit:** no failure but their own proofs; the new files 114 of 114 and 38 of 38 for all four. This time Astra could run tests, the browser's too, one file at a time.
