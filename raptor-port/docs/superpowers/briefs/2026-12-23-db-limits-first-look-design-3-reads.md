# The four blind reads of the first look's third design — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

One round (D4310, D4382). Four seats, and Astra's own two on 27 Dec, before he signs in. Until then two fresh Opus sit in Astra's seats (D3464). No reader designed or built it, none sees another's report. High thinking for each. Every reader gets this page, its own seat below, and its own exported copy.

**What to read:** the change to the safety stop under `raptor-port/scripts/limits/` (`round/fix.diff` in your copy), and the files it touches, whole. The design: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-first-look-design-3.md`: the host's decisions at its head, the designer's text, and "As built" at its end. What it stands on: `2026-12-23-db-limits-first-look-redesign.md` beside it, sections 2, 4 and 9 (the five rules, the alarms, the table of endings) and section 12's alarm.

**What it is for:** one command opens a window on the database address the owner copied. He signs in there as his test admin. The safety stop lets that sign-in through in one fixed order and nothing else, asks the database three questions, and prints `DONE` only if every answer matches his private file. It has never met Microsoft's real page.

**What he approved, and so the limits of the change:**
- D4382: three faults that let the run print `DONE` when it should stop are fixed, stricter only: an approval given again during the last check; a request the stop refused that the browser then reports as finished; the stop's line to the browser lost while the tab is still open.
- D4382 also: in the sign-in step the stop may ignore a small request (a file the page asks for, never the opening of a page), only when the page in the sign-in tab itself cancelled it before the stop had checked it, it was never sent, and the stop's line is alive. From a frame, another tab or a background script it still sets off the alarm. One that went out, finished or failed on the internet still sets off the alarm whenever the browser reports it. First the stop refuses requests the browser never announces.
- D4351, D4352, D4380 stand: the window has no way out of its own, only the stop sends; the 15 minutes are final; any change to his approvals stops the run, even the same list approved again.
- No new server, no new question to the database, no longer wait, no other window changed. The five moves counted by try are NOT built and wait for him.

Anything wider or looser than that is a finding.

**Every seat, first an open read, then its job.** A finding needs the concrete failure, its cause, its fix and a test that fails on this commit, with a control beside it that passes. Say plainly if the design itself is wrong.

| Seat | Its own job |
|---|---|
| Astra 1 | What is saved and printed after every end: one note, with its reason printed first; nothing of an earlier pass; no line lost, none twice; every other command prints as before. Take the table of endings (the redesign's section 9) row by row, with what this design changes. |
| Astra 2 | Each request from button to server by every route: when each is settled, late answers, replaced tries, the five moves, pages and files the browser cancels, requests held on the stop's own line, the limit at each stage. List every refusal and show each still fires. |
| Fable | Safety, lost work, the design and the rulings. Can `DONE` be printed for a wrong account, environment or address, or with something unsettled that matters? Can it hang? Is there one moment that decides, as the design says, and does anything wait inside it? |
| Security Opus | Who and what can receive his sign-in. The stop's own line and its new hold: what they cannot hear or refuse, and whether anything can switch them off unseen. Can anything the stop ignores have left the browser? Did any other window, test or check get weaker? Read every changed expectation in the tests. |

**After the open read, and before you mark anything, go through the whole run once in this way:**
- List every event that can still turn a `DONE` into a stop, at any point from the window's opening to the printed line.
- For each, name the last place in the code that looks for it, by file and function.
- Make the event happen just after that place, in a test, and say what the run prints and what the note holds.
- A standing test that passes is not evidence that a fault is gone: it holds one moment only. Mark an old fault "fixed" only by this method. That includes the build's own test that fires events after every reading: is its list whole, and could it pass for the wrong reason?

**Then mark each "fixed", "still broken" or "fixed but broke something else":**

1. An approval given again during the last check was missed: `DONE`.
2. A refused request that the browser reports as finished counted as refused: `DONE`.
3. The stop's line lost with the tab still there, no new line given: `DONE`.
4. The stop was deaf to requests the browser never announces (`fetchLater`, a beacon, files asked for as a page is left).
5. A small request the page itself cancels at once ended a good sign-in `FAILED UNROUTED`.
6. A trip between the last look and the closing of the window was printed by nobody.
7. An answer the stop holds was waited for until the browser had taken the page.
8. A failure while the window closes was printed above the reason the step ended for, or printed twice.
9. The same list approved again on the same day left the same mark.

Then judge each row of the design's table of alarms: is the direction it states true, and is any alarm changed that it does not name? Does each of its three parts come out alone?

**Missed before, so look for them:** one fact settled in two places that can disagree; a request the browser never reports as ended; a reason lost because a closed window was checked first; a test that passes for the wrong reason, or a control that could not fail; a fix that mends only the door its own test stands at. Every round so far has missed at least one serious fault.

**One fact the build showed:** a running first look does not hold the store's one lock; only the window's opening takes it, for a moment. So another command of the test, or a second first look, can be typed beside a running one. The older design's table says such a command ends `STOPPED LOCKED`. Judge it: can anything that can be typed on the real store change what a running first look prints, saves or lets through?

**Never:** a real sign-in, a real Microsoft server, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/private`, `D:/raptor-work/502/`, or an encoded inline script passed to Node. Real server names stay out of every report. Probes go in the reader's own copy as plain `.mjs` files.

**Not findings, known and left on purpose:**
- He presses twice fast, or again after a further page has asked: a good sign-in can end `STOPPED FORM`. Strict side; waits for him.
- An address a server sends that holds the browser's cancel word, with a page that hangs: a wait to the 15 minutes, not `NO_REPLY`.
- The note cannot be written and the window is gone: `FAILED INTERNAL` above the reason. A mark of the list with no date prints `FIRST_LOOK_CHANGED`, not `NOT_APPROVED`. Another list approved inside one check of a page request ends `HOST`.
- A frame dropped at once, or speculation rules on the page, ends `FAILED UNROUTED`, nothing sent.
- An alarm heard while the window is still opening prints `STOPPED INTERNAL` with no note. The stop's own closing that fails late goes unprinted.
- The tests marked "to do" with a fault's number are these same faults. If one of them is worse than said here, that IS a finding.
- The five parked commands stop with `AWAITS_DESIGN`. A late answer can still change a cookie; the folder is cleared after every try. Another command whose window fails to close can print that twice. What waits for part two: `2026-12-20-db-limits-fix5-reads.md`. The marks on his PC are written after these reads.

---

# The results (never give this part to a blind reader)

Read on `6f6c3ebf96` by three fresh Opus (security, Astra 1's row, Astra 2's row) and one fresh Fable (D3464). Astra has not read it. The host ran every proof itself. Reports and proofs: `D:/raptor-work/541/reads3/`; the host's runs: `D:/raptor-work/541/host/`.

**The safety stop is not ready for his sitting.** No reader found a way to a wrong account, environment or address. Nothing left the closed window in any try. All four call one deciding moment right.

| | Finding | Who | Rated |
|---|---|---|---|
| 1 | **Old fault 2 by further doors: `DONE`.** The stop asks "was this request ever approved", not "did the stop hand this answer over". So a request whose answer it fetched and then withheld (a try he replaced), a redirect it let go, or one it sent that has no answer yet, reported as finished, trips nothing. Nor does a refused request the browser reports as answered and never as finished | security, Fable, Astra 2's row; the "answered" half Fable alone | serious (Fable); smaller (two Opus) |
| 2 | **Old fault 4 by another door: a sandboxed frame** has a line of its own, without the hold and the alarm, and usually still has `fetchLater`. With the window's lock taken away its messages reach a server and the run says `DONE`. In the closed window nothing leaves, but a good sign-in ends `FAILED UNROUTED` | security, Astra 2's row | serious (Astra 2's row); smaller (security) |
| 3 | `abandon-local` typed in the tenth of a second while a first look opens its window strands the folder: every later first look and `abandon-local` ends `NOT_MADE_HERE`. Older than this change | Astra 1's row | serious by D4310's words, very unlikely |
| 4 | Reports a server asks the browser for (`Reporting-Endpoints`) are sent by the browser itself. With the lock away the opening request went out: `DONE`. Closed window: nothing | security | smaller |
| 5 | Five values of his private file can change after the last question: `DONE` | Astra 1's row | smaller |
| 6 | A run that stops for a reason loses a trip after its last look. A trip just as the note is written prints `FAILED UNROUTED`, the note says `OK`. No real way to either is known | Astra 1's row | smaller |
| 7 | `fetchLater` stays as a name with no value, so a page that asks `in` is told yes and its call throws | Fable | smaller |
| 8 | Not a finding, a count: the hold makes the accepted "frame dropped at once" stop likelier (24 of 32 against 14 of 32) | Astra 2's row | for the design |

**The older table is wrong in one row:** a second command beside a running first look is not `STOPPED LOCKED`. A second first look fails to open its window; nothing that can be typed was found to change what the running one prints, saves or lets through.

**The build's list of 32 events is not whole** (three readers): a request refused after sending; an unannounced request of a frame; the five other private values; a run that ends other than `DONE`; the note's word.

**The real page, seen on 21 Dec, held no frame, no second tab and no background script.**

**By D4310 and D4382 he is asked first:** two old faults are back by other doors.

**The score** (D4122). Finding 1: security, Fable, Astra 2's row. Finding 2: security, Astra 2's row. Alone: Astra 1's row (3, 5, 6), Fable (7 and half of 1), security (4), Astra 2's row (8). Tokens: security 372k, Fable 329k, Astra 1's row 329k, Astra 2's row 394k.
