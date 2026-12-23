# The blind reads of the first look's fourth design — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

One round (D4383): a fresh security Opus and a fresh Fable that did not design it, and no Astra before he signs in (his D4384). No reader designed or built it, none sees another's report. High thinking for each. Every reader gets this page, its own seat below, and its own exported copy.

**What to read:** the change to the safety stop under `raptor-port/scripts/limits/` (`round/fix.diff` in your copy), and the files it touches, whole. The design: `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-first-look-design-4.md`: the host's decisions at its head (C4 is not built), the designer's text, and "As built" at its end. What it stands on, beside it: `2026-12-23-db-limits-first-look-design-3.md`, section 3, and `2026-12-23-db-limits-first-look-redesign.md`, sections 2, 4 and 9 (the five rules, the alarms, the table of endings) and section 12's alarm.

**What it is for:** one command opens a window on the database address the owner copied. He signs in there as his test admin. The safety stop lets that sign-in through in one fixed order and nothing else, asks the database three questions, and prints `DONE` only if every answer matches his private file. It has never met Microsoft's real page.

**What he approved, and so the limits of the change:**
- D4383: a wrong `DONE` when the browser reports as answered or finished a request whose answer the stop never handed over, and a locked-off frame the stop cannot fully hear, are redesigned as kinds, not patched; smaller faults only where that adds no new risk. **Stricter only.** Anything looser needs his yes first, so anything looser is a finding.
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
| Fable | Safety, lost work, the design and the rulings. **The table of deeds and reports (section 2): is every state, every report and every order of them in it, is each cell right, and is each deed written before the browser can speak of it?** Can a good sign-in meet a cell or a rule that stops it? Can `DONE` be printed for a wrong account, environment or address, or with something unsettled that matters? Can it hang? Is there one moment that decides, as the design says, and does anything wait inside it? |
| Security Opus | Who and what can receive his sign-in. Is "one tab, one frame, and the reads' own tab" held from the window's opening to its close, and what can sit in the window that it does not see? The stop's own line and its new hold: what they cannot hear or refuse, and whether anything can switch them off unseen. Can anything the stop ignores have left the browser? Did any other window, test or check get weaker? Read every changed expectation in the tests. |

**After the open read, and before you mark anything, go through the whole run once in this way:**
- List every event that can still turn a `DONE` into a stop, at any point from the window's opening to the printed line.
- For each, name the last place in the code that looks for it, by file and function.
- Make the event happen just after that place, in a test, and say what the run prints and what the note holds.
- A standing test that passes is not evidence that a fault is gone: it holds one moment only. Mark an old fault "fixed" only by this method. That includes the build's own test that fires events after every reading: is its list whole, and could it pass for the wrong reason? The same of the test made from the table: does it take the table from the code it checks?

**Then mark each "fixed", "still broken" or "fixed but broke something else":**

1. An approval given again during the last check was missed: `DONE`.
2. **Back twice.** A request whose answer the stop never handed over (refused unsent, fetched and kept back, a redirect let go, sent and not answered), reported as answered or finished: `DONE`.
3. The stop's line lost with the tab still there, no new line given: `DONE`.
4. **Back twice.** Something in the window that the stop cannot hear (a sandboxed frame, `fetchLater`, a beacon, files asked for as a page is left, reports a server orders from the browser).
5. A small request the page itself cancels at once ended a good sign-in `FAILED UNROUTED`.
6. A trip between the last look and the closing of the window was printed by nobody, in a run that ends `DONE` or for a reason.
7. The clear-up command typed while the window opens left a folder that no command could use.
8. A change of any value of his private file after the last question: `DONE`.
9. A failure while the window closes was printed above the reason the step ended for, or twice. The same list approved again on the same day left the same mark.

Then judge each row of the design's table of alarms: is the direction it states true, and is any alarm changed that it does not name? Does each of its three parts come out alone?

**Missed before, so look for them:** one fact settled in two places that can disagree; a request the browser never reports as ended; a reason lost because a closed window was checked first; a test that passes for the wrong reason, or a control that could not fail; a fix that mends only the door its own test stands at. Every round so far has missed at least one serious fault, and faults 2 and 4 were each called fixed twice. So for those two, do not look for the old cases: make your own list of the kind first, from the browser's side, before you read the design's.

**One fact the build showed:** a running first look does not hold the store's one lock; only the window's opening takes it, for a moment. So another command of the test, or a second first look, can be typed beside a running one. The older design's table says such a command ends `STOPPED LOCKED`. Judge it: can anything that can be typed on the real store change what a running first look prints, saves or lets through?

**Never:** a real sign-in, a real Microsoft server, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/private`, `D:/raptor-work/502/`, or an encoded inline script passed to Node. Real server names stay out of every report. Probes go in the reader's own copy as plain `.mjs` files.

**Not findings, known and left on purpose:**
- The sealed window, not the stop's hearing, is what holds everything in (the design's section 4); saying so again is no finding.
- He presses twice fast, or again after a further page has asked: a good sign-in can end `STOPPED FORM`. Strict side; waits for him.
- An address a server sends that holds the browser's cancel word, with a page that hangs: a wait to the 15 minutes, not `NO_REPLY`.
- The note cannot be written and the window is gone: `FAILED INTERNAL` above the reason. A mark of the list with no date prints `FIRST_LOOK_CHANGED`, not `NOT_APPROVED`. Another list approved inside one check of a page request ends `HOST`.
- Any frame, pop-up or second tab ends a good sign-in `FAILED UNROUTED`, nothing sent: on purpose. So do speculation rules.
- A trip just as the note is written: `FAILED UNROUTED` alone, the note `OK` (the host's decision on C4).
- An alarm heard while the window is still opening prints `STOPPED INTERNAL` with no note. The stop's own closing that fails late goes unprinted. A tripped stop can print the line's loss as a second line. The note has no word for which alarm rang.
- A second first look or `abandon-local` beside a RUNNING one: he types one command at a time.
- The tests marked "to do" with a fault's number are these same faults. If one of them is worse than said here, that IS a finding.
- The five parked commands stop with `AWAITS_DESIGN`. A late answer can still change a cookie; the folder is cleared after every try. Another command whose window fails to close can print that twice. What waits for part two: `2026-12-20-db-limits-fix5-reads.md`. The marks on his PC are written after these reads.

---

# The results (never give this part to a blind reader)

Read on `56594ae94f` by a fresh security Opus and a fresh Fable; Astra skipped (D4384). The host ran both proofs. Reports: `D:/raptor-work/541/reads4/out/`; the host's runs: `D:/raptor-work/541/host/`.

**No way to a wrong account, environment or address, and nothing left the window in any run, with its lock on or off.** Fault 2 is fixed as a kind (both). Fault 4's kind is back a third time, at one door.

| | Finding | Who | Rated |
|---|---|---|---|
| S1 | **"One tab" does not hold for a tab whose first page never comes** (`window.open` of a `data:` address). The browser library announces such a tab to nobody; the run ends `DONE` with two tabs. Fix offered, stricter only: one condition in `attach` on the stop's own line (`Target.targetCreated`), tried by the reader: its proof 6 of 6, the kinds in a real browser 24 of 24 | security | serious |
| S2 | A tab opened in the moment the window comes up is counted as nothing: `DONE`. The same condition covers it | security | smaller |
| F1 | A request the page answers from its own memory (`blob:`) is announced on the stop's line, never brought to the stop, and rings nothing: `DONE`. Nothing leaves. The host's choice: said here and in the design, not built, because hearing it could end a good sign-in | Fable | smaller |

**Words of the design that are not exact, and stand corrected here:** section 4's promise "no `DONE` with anything in the window but the one tab" (S1, S2) and "none after a report the table does not allow" (F1); section 6's row on the note (C4 is not built) and "that instant only" for the lock (it is the whole start of the browser). The list's row 29 calls the stop's listener by hand, so it could not find S1.

**The score** (D4122): S1 and S2 security alone, F1 Fable alone. Tokens: security 369k, Fable 363k.
