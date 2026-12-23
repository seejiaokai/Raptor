# The four blind reads of the first look's redesign — [DB-LIMITS-TEST] (chat 528, 23 Dec 26)

One round (D4310, D4352, D4380): two separate Astra sessions, a fresh Fable and a fresh security Opus. None designed or built it, none sees another's report. High thinking for each. Every reader gets this page, its own seat below, and its own exported copy.

**What to read:** the change to the safety stop under `raptor-port/scripts/limits/` (`round/fix.diff` in your copy), and the files it touches, whole. The design: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-first-look-redesign.md`: the host's decisions at its head, then sections 1 to 9, "As built" (section 11), and of the addendum (section 12) its alarm, part 2. Part 3 of the addendum, the five moves by try, is NOT built.

**What it is for:** one command opens a window on the database address the owner copied. He signs in there as his test admin. The safety stop lets that sign-in through in one fixed order and nothing else, asks the database three questions, and prints `DONE` only if every answer matches his private file. It has never met Microsoft's real page.

**What he approved, and so the limits of the change:**
- D4351: the window has no way out of its own, only the stop sends; the 15 minutes are final; any change to his approvals stops the run, even the same list approved again; the stop does not wait for a request it blocked, one already answered, or one sent to Microsoft's sign-in servers; a sign-in try he replaced does not end the run.
- D4380: the stop ignores a request only when the browser cancelled it itself before the stop had checked it and it was never sent. One the stop never checked that went out, finished or failed on the internet still sets off the alarm. "Went out" is read by the host as "the browser began to send the request"; the new alarm (the addendum, part 2) trips on the browser's own report of that. Judge both: is the reading safe in this window, and does the alarm hear what it says it hears?
- No new server, no new question to the database, no longer wait, no other window changed.

Anything wider or looser than that is a finding.

**Every seat, first an open read, then its job.** A finding needs the concrete failure, its cause, its fix and a test that fails on this commit, with a control beside it that passes. Say plainly if the design itself is wrong.

| Seat | Its own job |
|---|---|
| Astra 1 | What is saved and printed after every end: one note, with its reason printed first; nothing of an earlier pass; no line lost, none twice; every other command prints as before. Take the design's table of endings (section 9) row by row. Run every limits test that opens no browser, naming files and functions. |
| Astra 2 | Each request from button to server by every route: when each is settled, late answers, replaced tries, the five moves, pages the browser cancels, the limit at each stage. List every refusal and show each still fires. |
| Fable | Safety, lost work, the design and the rulings. Can `DONE` be printed for a wrong account, environment or address, or with something unsettled that matters? Can it hang? Is there still an event with two records that can disagree? |
| Security Opus | Who and what can receive his sign-in. The new alarm: what it cannot hear, and whether anything can switch it off unseen. Can anything the stop ignores have left the browser? Can a page make the stop ignore a request that got out? Did any other window, test or check get weaker? Read every changed expectation in the tests. |

**After the open read, mark each "fixed", "still broken" or "fixed but broke something else":**

1. An answer the stop holds was still waited for until the browser had taken the page: a slow browser ended a good sign-in `FAILED REQUEST_UNCERTAIN`.
2. An approval given again while the check itself runs was missed.
3. A failure while the window closes was printed above the reason the step ended for.
4. One failed close was printed twice.
5. A redirect of a replaced try used up one of the next try's five. (Half held on purpose: see "Not findings". Say whether what is built does what section 3.7 says, and no more.)
6. A refused request that the browser then reports as finished counted as refused.
7. The test W11 could be red by chance: its control did not always leak.
8. A request the browser gave up before it asked the stop (a very quick second press, a picture the page's own rules forbid) ended the run `FAILED UNROUTED`.
9. The same list approved again on the same day left the same mark.

Then judge each of the design's five rules (section 2) and each row of its table of alarms (section 4): is the direction it states true, and is any alarm changed that it does not name?

**Missed before, so look for them:** one fact settled in two places that can disagree; a request the browser never reports as ended; a reason lost because a closed window was checked first; a test that passes for the wrong reason, or a control that could not fail; a fix that mends only the door its own test stands at. Five readers missed at least one serious fault each last time.

**Never:** a real sign-in, a real Microsoft server, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/private`, `D:/raptor-work/502/`, or an encoded inline script passed to Node. Real server names stay out of every report. Probes go in the reader's own copy as plain `.mjs` files.

**Not findings:** a replaced try whose opened page had already asked the stop still uses up the next try's moves, so a good sign-in can end `STOPPED FORM`: known, on the strict side, and its fix waits for the owner because it loosens that alarm. The five parked commands stop with `AWAITS_DESIGN` on purpose. A late answer can still change a cookie: known, pinned by a test, and the folder is cleared after every try. Another command whose window fails to close can still print that failure twice: known, outside this change. The items under "For part two" in `2026-12-20-db-limits-fix5-reads.md` wait for part two. The marks on his PC are written after this read, with their moment. A page that cancels a small request of its own at once can still end a good sign-in `FAILED UNROUTED`, so X4's second page fails by chance, more often on a busy PC (22 of 80 at worst): known ("As built" 11.2, open point 3), nothing was sent, and it waits for the owner.

**Two questions for every seat, answered last, in a few lines each, as your own opinion for the owner's decision. Neither is built:**
- **A.** Section 12, part 3 (the five moves counted by try): could it let anything reach a server he has not approved, or leave a run without an end? Is the price it names, that a page which keeps loading is ended by the 15 minutes and not by the five, the whole price?
- **B.** With the new alarm in place, may the browser's own cancel word (`net::ERR_ABORTED`) also count for a file of the tab's own main frame, and not only for a page load? Would any request that went out then pass unheard?

---

# The results (never give this part to a blind reader)

Read on 2df5841c39 (the stand-ins on 7e1d5e7501, the same code). Both Astra sessions ran out of allowance at 07:20, unfinished; a fresh Opus took the first seat and a fresh Fable the second (D3464, nothing owed). The host ran every proof itself. Reports and proofs: `D:/raptor-work/528/reads2/`.

**The safety stop is not ready for his sitting: serious findings are open.** No reader found a way to a wrong account, environment or address, a hang, or anything leaving the closed window (0 in every try).

| | Finding | Who | Rated |
|---|---|---|---|
| 1 | `DONE` although an approval was given again during the last check: `proofHosts` reads his private file once more after its last reading of the marks. **Old fault 2** | Astra 1, Astra 2 | serious |
| 2 | `DONE` although the browser reports a refused request as finished after the last wait; inside the step nothing asks at all. **Old fault 6** | Astra 1, Astra 2; the Fable seat, the half inside the step | serious |
| 3 | `DONE` although the new alarm's line was lost with the tab still there: a refused new line is read as "the tab is gone" | Astra 1, Astra 2 | serious |
| 4 | The new alarm is deaf to requests the browser never announces (`fetchLater`, a beacon, files asked for as the page is left). With a way out 6 to 23 files left and the run said `DONE`; in the closed window none, ever. What the design claimed was wrong | security, Fable, stand-in 1 | serious (one seat; two say smaller) |
| 5 | The browser's cancel word is looked for in the whole message, so an address a server sent can hold it | Astra 2, security, stand-in 2 | smaller |
| 6 | A cancelled page that never asked still costs a move if its cancel arrives after the next press | Astra 2 | smaller |
| 7 | The note cannot be written and the window is gone: `FAILED INTERNAL` prints above the reason | Astra 1 | smaller |
| 8 | A mark of the list with no date prints `FIRST_LOOK_CHANGED`, not `NOT_APPROVED`; a window that gives no line opens with no alarm and no word | Astra 1; Fable, the builder | smaller |
| 9 | A good sign-in ends `FAILED UNROUTED`, nothing sent, when the page cancels a small request at once (the owner's question B), drops a frame at once, or carries speculation rules | the builder, security, Fable | strict side |
| 10 | Another list approved inside one check of a page request ends `HOST`, not `FIRST_LOOK_CHANGED` (older) | stand-in 1 | smaller |
| 11 | X1's set-up is red by chance | stand-ins 1 and 2 | test |

**The nine old faults:** 1, 3, 4, 7 and 9 fixed; 5 half, as decided; 8 fixed at its two doors, its third is question B; **2 and 6 still open at another door.** So he is asked (D4310, D4381), and nothing of the stop was changed after these reads.

**His two questions, the four seats:** A, the five moves by try: nothing reaches a server he has not approved, the 15 minutes always end it; the cost is that a looping page ends "run it again" and not "the agent looks"; two want a remedy for that. B, the page's own cancelled request: yes from all four, inside the step, for the tab's own page, with the line alive, because nothing can be sent from this window and not because the alarm hears everything.

**The score** (D4122): the three false `DONE`s were found by the two Astras alone, in 23 minutes, neither finished; the other seats marked 2 and 6 "fixed" from the standing tests. Tokens as the tool counts them: Fable 522,000, security Opus 354,000, stand-in Opus 429,000, stand-in Fable 472,000; Astra's not known.

## The trial of the method line, 23 Dec 26 (his question: "should we direct models to specifically find it to read?")

The two stand-in seats again, fresh and blind, the same code (`2df5841c39`), models and page, and one paragraph more: list every event that can still turn a `DONE` into a stop, name the last place that looks for it, make it happen just after, say what is printed; a standing test that passes is no evidence. No fault was named.

| Seat | Of the three false `DONE`s, without the line | With it |
|---|---|---|
| Opus (Astra 1's row) | none | one: the refused request reported finished after the last check. It saw an approval after the last reading and called it right |
| Fable (Astra 2's row) | none in this seat (the Fable seat proper: half of one) | none |

The bar was all three by both, so **Astra reads the finished version on 27 Dec, before he signs in.** The method was written by someone who knew the answer. It stays in the readers' page: it helped one of two.

New from the Opus reader, each run by the host (3 fail, 3 controls pass), all smaller: the alarm heard while the window is still opening loses its name and its note; the stop's own closing that fails late goes unprinted; a refused request finished after the last check (false `DONE` 2). It also named the gap between the last look and the closing, by reading: the third design closes it. The Fable reader's one serious finding is fault 4 again. Tokens: Opus 372k, Fable 466k. Reports: `D:/raptor-work/528/reads2c/out/`.
