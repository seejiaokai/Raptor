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

# The result (chat 523, 22 Dec 26): the first three of the four; an added Opus read and Fable's own (23 Dec 26) are below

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

# An added read: a fresh, blind Opus on Fable's row (chat 528, 22 Dec 26)

His ask, 22 Dec 26: *"Can u run opus to read it now first? Later I'll ask fable"*. Same commit, its own copy, high thinking. **It is beside Fable's read, not instead of it.** Report: `D:/raptor-work/528/reads/out/opus.md`; the host's
runs: `D:/raptor-work/528/runs/proof/`; its proof: `D:/raptor-work/528/reads/copy-opus/raptor-port/scripts/limits/opus-first-look-fix-528.test.mjs`.

No serious finding; the design is not wrong; no way to a wrong `DONE`, no hang. **It did not meet serious findings 1 and 2 above**, so its read clears neither.

| # | Finding | Mark |
|---|---|---|
| 8 | A second press as the stop opens an old redirect again: the browser drops that page request before it asks the stop, reporting `request` then `requestfailed` (`net::ERR_ABORTED`) with no route call. `end`, in `createGuard.attach`, takes it for an unrouted one: `FAILED UNROUTED`, `STOPPED INTERRUPTED`. A rest of old finding 7. The reader: 6 of 108 deliberate double presses with a redirect, 0 of 146 without one; the host: 3 of 68, and the proof fails | smaller, reproduced |
| 9 | The same list approved again **on the same day** leaves an identical mark, so nothing sees it. `D:/raptor-work/513/write-first-look.mjs` writes the day only, so the real run has it too. The list is the same, so nothing unapproved can pass | smaller, reproduced |
| - | W11's control again (7): red in its first 3 runs, green in 5 later ones | known |

- **9 belongs to 2.** Astra 2's own fix for 2 already asks for a mark that differs each time an approval is given, "including reapproval of the same list"; the host's view above left that out. Reading the marks once more is not enough by itself: the redesign needs both.
- **8 is outside D4352's seven, and its fix loosens an alarm of the stop: his yes first.** To be put to him once, with whatever Fable's read finds. The reader's fix (in `end`, a page request the browser itself aborted during the sign-in is not taken for an unrouted one) kept the 31 `limits-first-look-fix` tests green and gave 0 of 68; no other limits test has run with it. Until then the sitting notes say: press once, and wait.
- **For the sitting notes:** a line about closing the window can be printed before the code the note holds. W11's control still strips the old switch name. The 15 minutes follow the PC's clock.
- **The count (D4122):** 3 findings, 2 reproduced by the host (8, 9), 8 alone; 9's cause was already in Astra 2's report. About 11.4M tokens in (9.3M cached), 61k out.

# Fable's own read, the fourth seat (chat 528, 23 Dec 26)

The same commit, its own copy, blind, high thinking, after he reset the allowance. Report: `D:/raptor-work/523/reads/out/fable.md`; the host's runs: `D:/raptor-work/528/runs/proof-fable/`. **One serious, one smaller.** No wrong `DONE`, no hang,
the design not wrong but incomplete in one place. It marked old findings 2 and 3 fixed: it did not meet serious 1 and 2 above either, so only the Astras found them.

| # | Finding | Mark |
|---|---|---|
| 8, wider | Any request the browser gives up before it asks the stop ends the run `FAILED UNROUTED`, though nothing left. **The page can cause it by itself:** a picture its own content rules forbid (the browser's word: `csp`) ended the run each time (the reader 1 of 1, the host 1 of 1). Three page posts in one instant: 32 of 32, the host 6 of 6; 10 or 60 ms apart: none. If the real page does either, every try ends so | **serious**, reproduced; Opus had it smaller |
| 6, again | The refused file the browser reports as finished. Its fix: in `requestfinished`, a request refused unsent and never sent loses its `failed` mark, so the run fails. It makes an alarm stricter | smaller, reproduced, within D4352 |

- **8 is a new serious fault (D4352: he is asked before it is fixed). His yes, 23 Dec 26: D4380.** Fable's fix, tried in a copy (`D:/raptor-work/523/reads/copy-fable/raptor-port/scripts/fx2/limits-guard.mjs`): in a first look's window only, a request never handed to the stop
  that the browser gave up with `net::ERR_ABORTED`, or with a word that is no network error, is settled as refused. One that finished, or failed on the network, still trips. Host: 8 of 8 proofs, 3 of 3 page cases, 18 of 18 presses `DONE`.
  The narrower form, `net::ERR_ABORTED` alone (`fx/`), leaves the `csp` case failing.
- **Tests to mend with the fixes:** W3's two tests can fail in their own set-up under load (4 of 14); three guards have no test (`!attempts.includes(event)`, `ended()` in `refused`, `!ended()` in `lost`); `timeUp` is dead in the product.
- **The count (D4122):** 2 findings, both reproduced; none alone (8 was Opus's too, 6 the security seat's), but 8's page case and its seriousness are Fable's alone. About 26.1M tokens in (25.4M cached), 194k out; Fable's week 0% to 6%.
