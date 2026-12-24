# Skill Observation Log

Observations captured during task-oriented work.

**Status key:** OPEN = not yet actioned | ACTIONED (YYYY-MM-DD) = skill
updated/created | DECLINED (YYYY-MM-DD) = user decided not to pursue —
resolved statuses always carry their resolution date

---

**Numbering:** the resolved notes of each review move to `archive/`; the last one stays here so the highest number
is always read from this file (the 16 Dec 26 review, chat 431).

---

## 2026-09-06

### Observation 120: Vendoring a whole app as a tab is a repeatable recipe — worth a skill

**Status:** OPEN — deferred by the owner (D73, 2026-09-23): write the "whole app as a new tab" guide only if a third app is brought in as a tab
**Date:** 2026-09-07
**Session context:** Merging the standalone OCU Progress Tracker (seejiaokai/Tracker) into Raptor as a new tab — the second time this repo has vendored a whole React app (Leave War, 16 Aug 26), and the steps were the same both times.
**Skill:** New skill candidate: vendor-app-as-tab
**Type:** open-source
**Phase/Area:** whole workflow

**Issue:** Both merges followed one unwritten sequence, re-derived from the first merge's comments each time: (1) intersect the two apps' element IDs and CLASS names before touching anything (this merge found 2 id collisions and 5 bare-class collisions — `.day`, `.modal`, `.sub` … — the class ones only surfaced when the vendored browser suite ran inside the host); (2) wrap the vendored stylesheet in the host's page-section selector with native CSS nesting, converting `:root`/`body`/`#root` rules to `&` and moving body-appended elements' rules OUTSIDE the wrapper; (3) replace the vendored app's storage/sync layers with one small doorway module of the same async shape; (4) put the host→guest role flag in a no-import module so the host can set it without loading the guest bundle (the first cut pulled ~280 KB into the host's first download via a store import); (5) keep the guest mounted after first visit when its render is imperative/once-only, and gate its document-level listeners on an `active` prop; (6) adapt the guest's browser suite by replacing every `goto`/`reload` with ONE "open via host login + tab" helper; (7) enforce the host's roles at the guest's write paths AND its affordances, and pin the pair with a test.

**Suggested improvement:** Write a `vendor-app-as-tab` skill whose core is that ordered checklist plus the two audits as runnable one-liners (id intersection; class intersection restricted to bare-class rules in the host stylesheet). Include the "measure the guest's column height off the section's own top edge, not a hard-coded bar height" note and the "lazy chunk regression guard" test pattern.

**Principle:** A second occurrence of a multi-hour integration is the moment to capture it as a skill; the two collision audits are the part nobody remembers and the browser suite is the only thing that catches what they miss.

### Observation 122: "Keep it mounted" is not enough when the HOST unmounts everything — a once-only imperative init needs a remount redraw

**Status:** OPEN — deferred by the owner (D73, 2026-09-23): write the "whole app as a new tab" guide only if a third app is brought in as a tab
**Date:** 2026-09-07
**Session context:** Bug sweep after vendoring the OCU Tracker into Raptor as a tab. The tab was kept mounted across tab switches because its flow board is drawn imperatively by a once-only init — but Raptor's logout swaps the WHOLE shell for the login screen, so the next login remounted the tab with an empty board and the guarded init drew nothing. Found only by a scenario that crossed a session boundary; every tab-switch test passed.
**Skill:** New skill candidate: vendor-app-as-tab (extends observation 120)
**Type:** open-source
**Phase/Area:** integration checklist — lifecycle

**Issue:** The "keep the guest mounted so its once-only render survives" rule (obs 120, step 5) has a hole: any host lifecycle that unmounts ABOVE the guest (logout, a route change, an error boundary reset) brings the guest back with fresh DOM and a guard that refuses to re-run. Tab-switch tests cannot see it.

**Suggested improvement:** Add to the vendor-app-as-tab checklist: "for every once-only init in the guest, make the mount effect 'boot if not ready, else REDRAW' — and test mount → unmount → mount explicitly, plus the host's session boundary (logout/login) in the browser sweep." The bug sweep's scenario list (session boundary, in-between widths, live resize, host overlays over the guest, host notify while the guest is up) is the reusable part.

**Principle:** A guard against double-initialisation is also a guard against re-initialisation; wherever a host can recreate the guest's DOM, the guest needs a redraw path that is not the init path — and the test that proves it must cross the host's own lifecycle boundaries, not just the guest's.

### Observation 1383: A document check run before a commit in the same call, its exit never tested

**Status:** ACTIONED (2026-12-16) — 16 Dec 26 review (backlog) — [CHECK-TOOLS-HARDEN] (x) already asks for a commit conditional on the check’s own exit. Add this redirected-output case to its proof.
**Date:** 16 Dec 26
**Session context:** chat 431 recording a ruling before starting the skill-notes review
**Skill:** New skill candidate: records-commit (the ruling-recording steps)
**Type:** open-source
**Phase/Area:** committing a records change

**Issue:** The document check was run with its output sent to a file and its exit printed, then `git add` and `git commit` ran in the same command regardless; the check had failed (a file one line over its line ceiling), and the commit landed red. A follow-up commit fixed it before any push.
**Suggested improvement:** In the recording steps, make the commit conditional on the check's own exit in the same command (`check > file; r=$?; [ $r = 0 ] && commit`), never "run check; commit".
**Principle:** A gate whose result is only printed is not a gate; chain the action on the check's exit code.

### Observation 1387: A review's clean-up that archives every resolved note leaves the log's highest number low

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 431, the skill-notes review's clean-up (numbered past 1386, the highest on any open branch; chat 434's branch also holds a different 1383)
**Skill:** task-observer
**Type:** open-source
**Phase/Area:** references/weekly-review.md, clean-up; the short form's numbering step

**Issue:** The review resolved every note but two old ones (120, 122). Moving all resolved notes to the archive would have left 122 as the log's highest number, and the numbering step reads the next number from the live log only, so the next note would have been 123, a number already used in the archive. The host kept the last note (1383) in the log as an anchor and added a header line saying so.
**Suggested improvement:** In the clean-up step, keep the highest-numbered note in the live log (or write the next free number in its header) and have the numbering step read past both the log and the newest archive file.
**Principle:** When a counter is derived from a store, any clean-up that moves items out of that store must leave the counter's maximum behind.

### Observation 1388: Test fixtures built by a helper hid the real file's shape, so the fix missed the commonest case

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 443, [RECORDS-MERGE-SAME-ADD] — the records settle step kept a skill note twice when both sides of a merge added it word for word (numbered past 1387, the highest on any open branch)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing the failing test first — choosing the fixture

**Issue:** The host wrote the failing tests first with the test file's own note builder, which always ends a note with a blank line. The real log ends with a single line end, so its last note differs from the same note placed mid-file by one blank line. Round 1's fix compared notes byte for byte and passed every test, yet in the commonest real shape (main's newest note is the log's last; the branch took it earlier and wrote more after it) the note was still kept twice. Two later blind readers each found it by first checking how the live file actually ends; a third round and a design rethink followed.
**Suggested improvement:** In the skill's "write the failing test" step, add: before writing the fixture, open the real data the code will meet (its ending, line endings, the first and last records) and build at least one test from that exact shape, not only from the suite's helpers; name the shape in the test title.
**Principle:** A test helper encodes one shape of the data; a fix that passes helper-built tests may still miss the shape real data has. Write at least one fixture from the real file's actual bytes, especially its edges.

### Observation 1533: A guard's blind readers escalate into sabotage cases unless the brief states the threat model

**Status:** OPEN
**Date:** 2026-12-16
**Session context:** Chat 442, a test guard that GitHub's split run loses no leg, share or browser file ([TEST-DIET]); three read rounds (numbered past 1532, the highest on the other open branches)
**Skill:** requesting-code-review (and the project's reader briefs for checks and guards)
**Type:** open-source
**Phase/Area:** writing the reviewer's brief for a guard or check

**Issue:** Each read round of a guard test found new ways round it, and by the second round half were sabotage-shaped (an env-conditional ignore that only fires in one CI job, a shell variable that remaps which part is planned, an early `exit 0`). The host had to decide scope after the fact, round by round, costing a round of reads each time. Separately, the host's own repro harness treated "returned a non-empty list" as "red", which made one misread case look caught until checked by hand.
**Suggested improvement:** In a reviewer brief for any guard, state its threat model up front — "catches an honest edit that loses X; deliberate concealment is out of scope, and why (another check or review covers it)" — and ask readers to label each finding honest-edit or sabotage. In repro harnesses, assert the specific expected outcome (refused, or the named item present), never "any non-empty result".
**Principle:** A guard has no natural stopping point for an adversarial reader; name what it defends against before the read, not after, and make each reproduction assert the exact outcome it claims.

### Observation 1545: A trial with an end date had no reminder, so its keep-or-drop question was never asked

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** Chat 465 — a search of the always-loaded rules for one-off and used-up lines (numbered past 1544, the highest on the open branches)
**Skill:** New skill candidate: rules-hygiene (closing a job's time-bound lines)
**Type:** open-source
**Phase/Area:** Recording a trial; closing a job

**Issue:** A one-week trial ruled on 8 Dec said "at the week's end the agent reports and he rules to keep or drop it". No chat owned that step and nothing reminded anyone, so on 18 Dec the always-loaded shipping rule still read "on trial 8–15 Dec" and chats could not tell which rule applied. Astra's independent search the same day found about 40 more loaded lines whose moment had passed ("not built" for built work, "until X is built" after X shipped, one-off permissions already used), several of which could mislead a builder about what the app does today.
**Suggested improvement:** When a ruling sets a trial with an end date, schedule a dated check-in (or file a backlog item with the date in its title) at the moment it is recorded. When a job closes, search the loaded rule pages for its ruling numbers beside "one-off", "trial", "until", "once", "not built", "not live" and "next chat", and list the hits for retirement by the usual method (never removed automatically).
**Principle:** A time-bound instruction needs its expiry wired to an event at the moment it is written; otherwise it outlives its moment and turns into a stale rule that competes with the current ones.

### Observation 1547: Two handoffs gave out the same next chat number

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** Chat 469, continuing chat 465's spent-rules job (numbered past 1546, the highest on the open branches, on `claude/pc-places-book-391`)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The handoff block's "Next free" line; the new chat's first step

**Issue:** Two chats wrote their handoff blocks on the same morning and each named 468 as the next free chat number. One successor started at 11:44 and made the folder `D:/raptor-work/468`; the other was opened about 15 minutes later with "Chat 468" in its opening line and only found the clash when it went to make the same folder. One of the two opening lines told the new chat to check that no `D:/raptor-work/<n>` folder exists yet; the other did not.
**Suggested improvement:** In the session-handoff skill's opening-line step: never hard-code the next chat number; write "the next free number (check the live chat titles and that no `D:/raptor-work/<n>` folder exists; make that folder at once to claim it)". In a new chat's first steps: claim the number by making the folder before any other work, and rename the chat if it is taken.
**Principle:** A shared counter handed out by several writers needs a claim step at the moment of use (create the marker, then proceed), not a value copied into a note hours earlier.
**Met again 23 Dec 26 (chat 569):** six chats opened within a minute of each other, three of them on 564 from their opening lines. A plain `mkdir` in a loop, which fails if the folder exists, gave each its own number at once; `mkdir -p` would not.

### Observation 1548: The text mover cannot lift a handoff block with its markers — its end marker repeats

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 466, [HANDOFF-TRIM] — 13 merged `## Now` blocks moved to the archive (numbered past 1547, the highest on the 60 newest branches)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** Step 1, removing another chat's merged block

**Issue:** `backlog-archive.mjs --move` needs `--to-line` to occur once at or after the start, and every block ends in the same `<!-- /now -->`, so a block cannot be moved marker to marker. Ending on the block's last content line leaves an orphan end marker; the mover's own check then fails the handoff's shape and puts both files back. What worked: move from the block's `###` heading to its last line (the empty marker pair keeps the shape), then delete the pair by hand and name each block's branch in the archive's head.
**Suggested improvement:** give the mover a `--now-block <branch>` mode for `HANDOFF.md` that takes the whole block, markers included, and checks the shape after; until then, state the heading-to-last-line recipe in the skill's Step 1.
**Principle:** A move tool anchored on unique lines needs a structural mode for blocks whose boundaries repeat by design.

### Observation 1549: Two blind readers of the same leftovers found different things — and both missed what the other caught

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 466, [HANDOFF-TRIM] — Astra and a fresh Fable each read 13 merged handoff blocks (95,000 characters) for open leftovers, blind to each other
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the residue check ("a long block goes to a helper with that exact brief")
**Reference file:** `raptor-port/docs/archive/handoff-merged-blocks-2026-12-18.md` (the blocks); the two reports stay in the chat's work folder

**Issue:** Both found the open question round. Only one found that whole branches of rulings never reached main and a dead launch entry; only the other separated two asked-back questions and the full list of copies awaiting deletion. Each also called some items "filed" where the only home was an unmerged branch. One reader alone would have lost real leftovers.
**Suggested improvement:** for a residue check of more than a few blocks, brief two readers blind to each other, then have the host combine and check each against the files; tell each reader that a home on an unmerged branch is to be named as such, not counted as filed.
**Principle:** For a "find everything" read, two independent finders beat one finder plus a checker; the checker anchors on the first list.

### Observation 1550: A ruling can be lost on a branch that no pull request and no handoff block tracks

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 466, [HANDOFF-TRIM]
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** "Every open pull request is accounted for"
**Reference file:** `OUTSTANDING.md` [BRANCH-ONLY-RULINGS]

**Issue:** 52 of the owner's rulings sat only on three branches — one with no pull request at all, two with pull requests open for weeks — named in passing by merged blocks. The rule accounts for open pull requests, not for records on branches without one, and nothing compared the branches' rulings with main's.
**Suggested improvement:** at a handoff or a trim, list ruling rows and backlog ids that exist on any remote branch and nowhere on main (a short read-only script does it in seconds), and name each to the owner with its branch; consider adding it to the planned stale-lines check.
**Principle:** Records written on a branch are not recorded until they reach the main line; check for strays, not only for open requests.

### Observation 1551: "Skip lines an open branch is changing" needs a line-level check, not a file-level one

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** Chat 469, [SPENT-LINES-CLEANUP] step 1 (numbered past 1550, the highest on main after the handoff trim merged; first written as 1548 and renumbered at the merge)
**Skill:** New skill candidate: rules clean-up round (also [STALE-LINES-CHECK]'s design)
**Type:** open-source
**Phase/Area:** Deciding which lines a clean-up may touch while other branches are open

**Issue:** The ruling said to skip any line an open branch is changing. A file-level check (which open branches change each file) flagged nearly every target file, because one long-running batch branch touches almost every rules page; read that way, the clean-up could touch nothing. A line-level check settled it: for each target line, take a unique phrase from it, find the line holding that phrase in the branch's merge-base with main and in the branch's tip, and call the line "changed by that branch" only if the two differ. 7 of 47 target lines were skipped; the rest went ahead. Several flagged branches had no open pull request but were still live chats' branches, so open pull requests alone were not a safe test.
**Suggested improvement:** For any clean-up or move of shared documents, compare each target line in every unmerged branch's merge-base against the same line in its tip, not the file lists. Keep the small script (`D:/raptor-work/469/lineoverlap.sh` this time) as a reusable tool beside the document check. Count a branch as open if it is unmerged and recently active, whether or not it has a pull request.
**Principle:** Overlap between parallel branches is a property of lines, not files: a file-level test on a shared document blocks everything once one broad branch is open.

### Observation 1552: The host flagged two "additions" that were in the full rows all along

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** Chat 469, [SPENT-LINES-CLEANUP] step 1, the host's check of Astra's rewrites
**Skill:** New skill candidate: rules clean-up round
**Type:** open-source
**Phase/Area:** The host's check of a writer's restated rule lines

**Issue:** The host compared each rewritten rule line only with the short line it replaced and sent two phrases back to the writer as unsourced additions ("for that walk", "and why"). Both were in the rulings' full rows; the short lines had left them out. The revision round cost a writer run and only confirmed the original text.
**Suggested improvement:** Before flagging a rewritten line's phrase as new, grep the cited rulings' full rows for it (and the fuller guide's matching line). Send back only what neither the old line nor any full row says.
**Principle:** A short form is a lossy summary: check a restatement against the source it was restated from, not only against the summary it replaces.

### Observation 1392: Re-ask "is this design still worth its weight?" when fix rounds keep finding faults in the machinery itself

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** Chat 391, [PC-PLACES] step 4: Astra's build of the booking system for sharing his PC, read blind three times and fixed three times (renumbered from 1361–1364 when chat 440 brought main in, 16 Dec 26: main's review had moved past them)
**Skill:** claudex-loop
**Type:** open-source
**Phase/Area:** The review and fix loop: when to stop fixing and question the design

**Issue:** A plan written before its measurements was built in full. Three blind read rounds found 46 faults, most of them in machinery that guarded against overload: a queue, leases, a process supervisor, a start-up hook and a compatibility bridge. Each fix round added more machinery, and the next read found faults in that. The measurements taken between planning and building had already shown that overload slowed the work but never spoiled a result. Nobody re-asked whether the machinery was still needed until the owner asked why the build was so complicated. A blind two-reader red team then split on keeping it.
**Suggested improvement:** In the loop's fix step, after a second round whose findings sit mostly in the protective machinery rather than the feature, add a checkpoint. Re-read the evidence gathered since the plan was approved, and ask the readers one question beside the fault list: would a smaller design meet the requirement? Then red-team the two designs blind before a third fix round.
**Principle:** When fixes keep generating faults in the same layer, the design is the finding: re-test it against the newest evidence before fixing again.

### Observation 1393: Measuring a guard that wraps every command — run the bare load from a copy without it

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 392, [PC-PLACES] step 4's measurement (full vs simple booking system) (renumbered from 1361–1364 when chat 440 brought main in, 16 Dec 26: main's review had moved past them)
**Skill:** New skill candidate: measuring-a-shared-guard
**Type:** open-source
**Phase/Area:** setting up a load measurement

**Issue:** The branch under test made every build, unit run and browser test book through its own guard, and its builds wait behind the old lock the measurement itself holds. Running the loads from that branch would have measured the guard's queueing, not what the loads do to each other, and holding the lock would have stalled the build timings. The host found it only by reading the guard's code mid-preparation, which cost about 20 minutes.
**Suggested improvement:** Before writing a load measurement for a change that wraps commands, list which commands the change intercepts and which locks it waits on; run the "what happens physically" loads from a clean copy of the main line, and time the change's own commands separately, without any lock it would wait behind. Write the rule for choosing before the figures come back.
**Principle:** To measure what a guard protects against, take the guard out of the path; to measure what the guard costs, time it alone — never both in one run.

### Observation 1394: Fix rounds that keep opening edge cases — put the requirement's scope to the owner, with a size estimate

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** chat 392, [PC-PLACES] step 4, three Astra fix rounds on the SIMPLE booking system (renumbered from 1361–1364 when chat 440 brought main in, 16 Dec 26: main's review had moved past them)
**Skill:** New skill candidate: bounding-a-review-loop
**Type:** open-source
**Phase/Area:** deciding what to do after a fix round's read finds new faults

**Issue:** Each blind read closed the main faults but found new edge cases, most of them from one aim: "count every browser, however it is started". The loop only stopped converging once the host named the aim as the source, asked a fresh reviewer for its view and for a size estimate of chasing every case (4–17 hours, new cases still appearing), and put the scope to the owner; he narrowed it ("usual routes counted, the rest known gaps"), and the next round was small and clean.
**Suggested improvement:** After a second read that finds as many new faults as it closes, group the findings by the requirement that produces them; where one requirement produces most, put its scope to the owner as a choice — the full requirement with a reviewer's size and risk estimate, or a narrower one with the gaps listed — before another fix round. Keep fixing the faults that stall or break work meanwhile.
**Principle:** A review loop that does not converge is usually measuring an unbounded requirement, not poor fixes; bound the requirement, with the person who owns it, before spending more rounds.

### Observation 1395: A read-only Codex reader's restricted shell can pass for a product fault

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** Chat 393, [PC-PLACES] step 4 — a fresh Astra's blind read (read-only sandbox) of the SIMPLE booking system's simplification round (renumbered from 1361–1364 when chat 440 brought main in, 16 Dec 26: main's review had moved past them)
**Skill:** New skill candidate: codex-blind-read (the project's codex-guide "When you read")
**Type:** open-source
**Phase/Area:** briefing a read-only reader that runs the code's own system calls

**Issue:** The reader rated "critical" a failure of the Windows process-start enquiry, which its read-only sandbox runs under PowerShell's constrained language mode. The same test passed in the builder's workspace-write sandbox and on the host. The finding still pointed at a real hole (a failed identity check retried silently forever), but its severity and reproduction came from the reader's environment, not the PC's.
**Suggested improvement:** In a read brief for code that shells out (PowerShell, process queries, file locks), tell the reader its sandbox may restrict those calls and ask it to mark any finding that reproduces only there; the host re-runs such a test in the normal session before rating it.
**Principle:** A reviewer that executes code in a more restricted environment than production must separate "fails here" from "fails there" before calling something critical.

### Observation 1396: Proving a blind read's findings — the reader's own test, verbatim, then read each failure's message

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 440, [PC-PLACES] step 4: reproducing 15 findings of two blind code reads before a planner judged them
**Skill:** requesting-code-review (the host's step after a review returns)
**Type:** open-source
**Phase/Area:** acting on a reviewer's findings — reproduction before judgement

**Issue:** Two readers each supplied failing tests for their findings. Appending all of them verbatim to a scratch copy of the suite file (so they share its helpers) and running them by name pattern took one run; all 15 failed. Only reading each failure's own message showed that every one failed for the reader's stated cause rather than on a harness slip. The planner then rated four of the "critical" ones very rare: their tests inject an exact interleaving or 14 minutes of continuous failure, which a red test cannot show.
**Suggested improvement:** In the receiving step, add: run each reviewer's own test verbatim from a scratch copy of the suite, deleted after; record per test the failure message and whether it matches the claimed cause; state in the sheet that reproduction proves the path, not its frequency; hand frequency and severity to a separate judge.
**Principle:** A red test proves a code path exists, not that it matters; check the red is the claimed red, then judge likelihood apart from it.

### Observation 1397: Ruling numbers taken from a stale "next free" line clash with a branch that has not said so yet

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 440, recording his three answers on [PC-PLACES] step 4
**Skill:** New skill candidate: records-commit (the ruling-recording steps)
**Type:** internal
**Phase/Area:** choosing a ruling number; renumbering after a clash

**Issue:** The chat took D4185–D4187 after searching the 80 most recent remote branches; chat 439 had claimed D4185 by message to two chats and pushed it minutes later. Renumbering to D4188 then met two refusals: `backlog-archive.mjs --rulings` restores every file when a number vanishes ("D4185 is GONE"), and the document check fails until the commit carries `Docs-guard-allow: D4185`. The fix was the map edited by hand and the trailer in the commit, as chat 433 had done for D4151.
**Suggested improvement:** In the recording steps (DECISIONS.md head), before taking a number: also ask the live chats (one ListAgents message) and take the highest of branch search and their replies; and add a "renumbering your own new ruling" step — rename the row, fix every page citation, edit the map line by hand, commit with `Docs-guard-allow: D<old>` and a sentence saying whose the old number is.
**Principle:** A counter shared by parallel writers needs a claim step that reaches unpushed claims, and a documented undo for when two claims collide.

### Observation 1535: A builder's sandbox makes some tests fail falsely — the order must say so, and the host reruns outside

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** Chat 444, [PC-PLACES] step 4 — GPT-6.3 Astra building pieces of the booking code in its workspace-write sandbox (numbered past 1532, the highest on the other branches when written)
**Skill:** New skill candidate: astra-build-host (the codex-guide's "When you build" recipe)
**Type:** open-source
**Phase/Area:** the work order's checks; the host's verification after each build run

**Issue:** Astra stopped twice on tests that failed only because of its sandbox: Windows refused to let it stop a child process (an interrupt test could not reach its check), and the sandbox passes the browser preload to every command through `NODE_OPTIONS`, so a test that expects to run without the preload failed. Under the stop rule it reported BLOCKED each time; the host reran the suites outside the sandbox and all passed but known, unrelated failures. Two further tests failed on every run because other chats' preview servers held the shared ports they book — failing identically on the old code. Each costs a builder round trip.
**Suggested improvement:** In the codex-guide's build recipe, step 3 (or the order template): name the sandbox's known side effects (no process kill, inherited preload), tell the builder to report a failure of only that kind as "sandbox only" with its output rather than stop, and have the host rerun the full suites outside the sandbox after every build run, comparing any other failure against the code before the change before it counts.
**Principle:** When a builder works in a restricted sandbox, its test results are evidence about the sandbox as well as the code; the order names the sandbox's known effects up front, and the host re-proves outside it before a failure blocks or a pass is believed.

### Observation 1536: A builder told "one file per command, stop after 5 minutes waiting for the heavy lock" re-waits for every piece

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** Chat 454, [PC-PLACES] step 4 pieces A–C, built by GPT-6.3 Astra in one run of three pieces
**Skill:** New skill candidate: astra-work-order (the codex-guide's build recipe and the order template)
**Type:** open-source
**Phase/Area:** the work order's "Checks, by file" — the per-piece reruns of the small test files that wait behind another chat's heavy lock

**Issue:** The order told Astra to run three single-file unit checks after each piece, and to stop any still waiting on the PC's heavy lock after 5 minutes. Another chat held the lock for most of the run, so Astra spent about 5 minutes waiting per check per piece (one check marked NOT RUN after piece A), stretching a 2-hour build. The host reran all three outside the sandbox at the end anyway, as the order said it would.
**Suggested improvement:** In the order template: run the files that wait for the heavy lock once, after the last piece, and only when `gatelock.mjs status` shows the lock free; otherwise mark them NOT RUN at once and leave them to the host, who reruns everything outside the sandbox after each run regardless.
**Principle:** When a later independent rerun is already guaranteed, a builder's own run of a check that can block on shared resources should be attempted once and skipped quickly, not retried per step.

### Observation 1544: A long live check needs its harness read before each step runs

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 460, the [PC-PLACES] step 4 PC check on the owner's PC (numbered past 1543, the highest on any open branch)
**Skill:** New skill candidate: live-check-harness
**Type:** open-source
**Phase/Area:** writing and running the throwaway scripts that drive a long live check

**Issue:** The host wrote and ran its own step scripts for a two-hour live check with no second reader. Six harness mistakes reached the PC before being caught: a stand-in kept a second browser open and spoiled four rows; a process filter matched a build step and killed a launcher a second too early; a wait loop timed out and the host stopped a batch mid-run; a wildcard listing scanned the whole home folder; a label with a colon broke a folder name; a launcher's output pipe kept the step script blocked until the orphaned command ended, so the waiting behaviour it was meant to test was never observed. Each cost a re-run; the owner noticed the pattern and offered a second model.
**Suggested improvement:** Before each step script of a live check runs, a fresh reader (another model) reads it blind against the plan's step: what it waits for, what it kills, what its filters match, and whether the observation the step exists for can actually be made. Start launchers that will be killed detached, with their output to a file, so the driver never waits on a pipe the orphan holds.
**Principle:** A test harness is code too; on a long live check its mistakes cost real time and a reviewer's eye is cheaper than a re-run. Read the harness, not only the product.
- Met again 17 Dec 26 (chat 464): the three remaining step scripts, read blind by Astra before any ran, were all NOT READY — 24, 20 and 21 findings, most of them false-pass risks (every wait's timeout ignored, event logs read before the jobs judged had finished, an observer frozen by a synchronous press helper, a whole step (Z1) missing). Guard proposed: a live-check step script never runs until a fresh reader's verdict is READY TO RUN; the reader's brief asks above all for false passes.

### Observation 1546: A chat number can be taken by a chat whose title and branch do not show it yet

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 467, taking over [PC-PLACES] step 4 from chat 464's opening line (numbered past 1545, the highest on any open branch)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** the opening line's "next free number" check

**Issue:** The opening line said to take the next free chat number from main's HANDOFF.md and the live chat titles. Neither showed 466: the chat that had taken it minutes earlier still had an app-made title and no handoff entry. The clash showed only because its work folder D:/raptor-work/466/ already held its files when this chat wrote there; this chat moved its own files to 467 and renamed itself.
**Suggested improvement:** In the session-handoff skill's opening-line template, add to the number check: "and no folder D:/raptor-work/<n>/ exists yet"; a chat makes its folder as its first write, so the folder is the earliest sign a number is taken.
**Principle:** When several agents pick ids from a shared sequence, check the place each one writes first, not only the places it announces itself later.

### Observation 1553: A fresh chat folder has no packages, and a baseline run there looks like real failures

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 468, taking over [PC-PLACES] step 4 from chat 467's opening line (numbered past 1546 at first; renumbered from 1547 to 1553 at the merge of main in chat 471, where another chat's 1547 had landed)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** the opening line and "Pick up here" for a job whose next step runs tests

**Issue:** The app started this chat in a fresh worktree on D with no `raptor-port/node_modules`. The handoff's next step needed the touched test files run, and nothing in the opening line said to install first. The baseline run failed 17 of 317 node tests ("Cannot find package 'playwright'") and every vitest file ("Could not resolve 'vite'"), which reads like real failures until the messages are opened. `npm run pc -- ci` fixed it (no link to the main folder's packages, so the junction trap did not apply).
**Suggested improvement:** In the session-handoff skill's opening-line template, when the next step runs tests or a build: "if `raptor-port/node_modules` is missing, run `npm run pc -- ci` first (check it is not a link to another folder before any install)".
**Principle:** Before trusting a baseline, check that the environment has what the tests need; a missing dependency fails loudly but looks like a product failure at a glance.

### Observation 1554: On Windows, a Node stand-in for an orphaned grandchild dies with its Node parent

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 468, [PC-PLACES] step 4's fix for "the test runner outlives the lock after Ctrl-C" (numbered past 1550 at first; renumbered from 1551 to 1554 at the merge of main in chat 471, where another chat's 1551 had landed)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing the failing test first — stand-in process trees

**Issue:** The builder's Windows-only test modelled npm → inner shell → test runner with Node stand-ins: the middle Node process started the leaf as an ordinary (non-detached) child and then exited. On Windows, Node puts each non-detached direct child in a job object that ends it when its Node parent exits, so the leaf died with the middle and the test failed for the wrong reason ("the leaf did not survive"); it could never have passed after the fix either. In the real chain the runner is a shell's child, not a Node process's, so it survives. The builder's sandbox hid it (a timeout instead).
**Suggested improvement:** In the skill's "watch it fail" step, add: check the failure message is the fault's own, not the setup's; and for process-tree tests on Windows, start any stand-in that must outlive its parent through a shell or detached, never as a Node process's plain child.
**Principle:** A red test proves nothing until its failure message names the fault itself; a stand-in must reproduce the real chain's lifetime rules, not just its shape.

### Observation 1555: "Each new test must fail first" needs an exception for a test that guards unchanged behaviour

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 468, Astra's work order for [PC-PLACES] step 4's fixes
**Skill:** New skill candidate: codex-work-order (the codex guide's build orders)
**Type:** internal
**Phase/Area:** the work order's test-first and stop rules

**Issue:** The order told Astra every new test must fail before the change and to stop if one passed. One of them guarded behaviour meant to stay the same (a detached checkout still reads "unknown"), so it passed before the fix, and Astra stopped — a round lost to the order's own wording.
**Suggested improvement:** In the codex guide's build-order checklist: mark each new test as "fault" (must fail first, for the named reason) or "guard" (must pass before and after); the stop rule applies to the fault tests only.
**Principle:** A test-first rule must say which tests prove the fault and which pin what must not change, or a careful builder stops on the second kind.

### Observation 1556: A merge-only document-check failure can be main's own declared exception, not a fault to fix

**Status:** OPEN
**Date:** 2026-12-18
**Session context:** chat 471, bringing main into [PC-PLACES] step 4's branch (numbered past 1555, the highest on any branch)
**Skill:** New skill candidate: bringing main into a long-lived branch (the records-merge / backlog-archive --merge steps)
**Type:** open-source
**Phase/Area:** settling the merge — the document check after the rulings step

**Issue:** After bringing main in, the document check failed on three things (two archived backlog items "truncated on the way", one ruling's full row missing a mark). The previous chat read them as damage and planned to restore lines and ask the chat that made them. They were main's own deliberate changes: main's commits carried `Docs-guard-allow:` trailers for exactly those three, but a merge is measured from the branch's fork point, and the check reads trailers only from the branch's own commits, so main's declarations were invisible.
**Suggested improvement:** In the merge steps, before treating a check failure as damage: `git log <fork-point>..origin/main --format='%h %s%n%(trailers:key=Docs-guard-allow)'` and match each failure to a declared exception; re-declare matches in the merge commit's own trailer block, citing main's commit. Better still, have the check read main's trailers itself during a merge of main.
**Principle:** A check that compares against a fork point sees the other side's deliberate changes as damage; look for the other side's own declarations before "repairing" anything.

### Observation 1557: Drawing over the real app, a text search finds the other pages first

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** Chat 250, the leave-kinds questions round L4 to L7, pictures drawn over the running app with a Playwright script (numbered past 1172, the highest on any open branch)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** internal
**Phase/Area:** Writing the drawing script: finding the element to click or crop

**Issue:** Every page of this app stays in the page with real size after it is left, so "the first visible element whose text is Anvil" found a puck on the hidden week page, not the Admin row, and a click timed out; a grid row scrolled sideways reported a left edge far off screen, so a crop measured from the row came out empty. Three reruns were spent on it.
**Suggested improvement:** In mockups-on-the-real-app.md, a line under writing the script: find an element inside the page in front (its own container, such as the Admin list or the Leave War page), never by text across the whole document; measure a crop from the pinned name cell and the cells shown, never from a row of a grid scrolled sideways; and log the crop box once before the first screenshot.
**Principle:** In an app that keeps every screen mounted, a search by text is not a search of what the person sees; scope every lookup to the screen in front.

### Observation 1558: An inserted comment swallowed the rest of a one-line statement

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 254, drawing a mock-up picture with a Playwright script (numbered past other branches' 1180)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** editing a drawing script by a find-and-replace script

**Issue:** A scripted replace matched only the first half of a line holding two statements (`…className = …; c.textContent = txt`) and appended a `// comment` after it; the comment turned the second statement into a comment, every code box in the picture came out empty, and two runs were spent before the cause was seen.
**Suggested improvement:** In the mock-up guide's script section: a scripted edit never appends a `//` comment to a line it matched partly — the comment goes on a line of its own above, or the match takes the whole line; and every redrawn picture is opened and looked at before it is used.
**Principle:** When patching code by text, a line comment added mid-line silently disables whatever follows on that line; put comments on their own line.

### Observation 1559: A drawing of the owner's idea went to him before anyone read its logic

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 262, leave kinds round 8 — the owner's own "save and lock" idea drawn on the real app and published at once (numbered past 1192, the highest on every branch)
**Skill:** brainstorming (mockups-on-the-real-app)
**Type:** open-source
**Phase/Area:** before a mock-up page is put to the owner

**Issue:** His idea was drawn fast with reviewed words and published as three cards. Only when he asked for a review did a fresh reader find that choice A contradicted one of his own rulings (members re-type figures each 1 Jan), left a figure-loss hole (leaving the page unsaved), hid a builder's reading in its text, and split one decision into three dependent cards. The page was redrawn the same hour.
**Suggested improvement:** In the mock-up guide: before a page of questions about a NEW interaction goes to him, one fresh reader checks its logic against the rulings of the area (what each choice settles that he was not asked, what a real user would hit) — a words review alone does not count; and a choice's text that settles an unasked case is marked as a reading or becomes a later question.
**Principle:** A reviewed wording on an unreviewed design gives false confidence: review what a proposal does before how it is worded.

### Observation 1560: A mock-up round drawn on a slim copy with no build tools

**Status:** OPEN
**Date:** 7 Dec 26
**Session context:** Chat 300, the leave-kinds questions, round 9 drawn on the real app from a notes-only branch 418 commits behind main, in a slim worktree with no node_modules. Numbered past 1244, the highest on the 60 newest branches, since other branches write the log too.
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** Drawing a mock-up on the running app

**Issue:** The round's drawing scripts expect a raptor-port with its tools and a built bundle. The chat's own copy had neither and its branch was far behind main, so pictures drawn from it would show an old app. What worked: export main without pictures to the chat's own folder on D (the reading-copy recipe), link node_modules from the main folder, build, serve on a free port, and run the drawing script from there with its words and output folders passed in; draft pictures went to D first and only the chosen ones were copied into the page's folder.
**Suggested improvement:** In mockups-on-the-real-app.md, a short "where to draw from" step: draw on the newest main, not the job's branch; from a slim or stale copy, use an exported main copy on D with linked tools; give the drawing script input and output folder settings; keep drafts outside the project.
**Principle:** A mock-up shows the app as it is now: draw it on the newest build, wherever the notes branch happens to sit, and keep draft pictures out of the record.

### Observation 1561: Parallel drawers of one questions page drew the same box two ways

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** chat 315, leave-kinds round 12 — three forked helpers drew the cards of one questions page at once on the real app (numbered past 1255, the highest on any branch).
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** drawing a proposed change across several pictures, split between helpers

**Issue:** one helper drew Other leave's name in the input window as the window's built TITLE box; another, drawing a different card of the same page, added a new box labelled NAME in its place. The host caught it only by opening the pictures, and one helper had to redraw four pictures. Separately, the plan's drafted bell line was in a shape the built bell never uses; it was caught only because the host read the notifications register before drafting.
**Suggested improvement:** in the mock-up guide's section on splitting a drawing job, add: before helpers start, the host lists every shared piece the cards will draw (a box, its label, its place) and which built element each copies, in the brief of every helper; and drafted app words are written in the shape of the built message they join, read from the built source first.
**Principle:** when several hands draw one proposal, fix the shared pieces once, up front, from what is built; a later "make them match" pass costs a redraw.

### Observation 1562: A ruling-number clash check looped once per number per branch and ran past ten minutes

**Status:** OPEN
**Date:** 2026-12-18
**Session context:** chat 472, bringing a stranded branch's 46 rulings to main ([BRANCH-ONLY-RULINGS] (1)); every number had to be checked against main and every open branch (D78)
**Skill:** New skill candidate: records-merge (bringing a stranded branch's records to main)
**Type:** open-source
**Phase/Area:** the number check before renumbering

**Issue:** The first check ran one `git grep` per ruling number per remote branch (46 numbers x 799 branches) and was still running after the ten-minute limit. Redone as one `git grep` per branch with all 46 numbers in one pattern, and only over branches with a commit on or after the day the first number was taken, it finished in seconds and found the one clash (D3413).
**Suggested improvement:** give the merge scripts (or the recording steps in DECISIONS.md) a ready command for "these numbers against every branch": one combined pattern per branch, branches filtered by commit date to those that could hold the numbers, output as number -> branches.
**Principle:** when checking many identifiers across many refs, search each ref once with all identifiers together and skip refs too old to hold them; a loop of loops over git objects scales badly.

### Observation 1563

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** Chat 161, building the hidden timing readout from a measuring script already written in the plan (numbered past 1044, held on another branch); first written as 1045 on pull request 840's branch, renumbered 1563 by chat 473 (18 Dec 26) when that branch's records were brought to main, where 1045 is another note
**Skill:** New skill candidate: porting a measurement into the app
**Type:** open-source
**Phase/Area:** turning a working measuring script into in-app instrumentation

**Issue:** The plan's script waited for the loading overlay anywhere in the document; the in-app version, rewritten from memory, looked for it inside the page's own section, where it never is. Both blind scenario designers found it by reading before any walk; unit tests written by the builder had passed because they modelled the builder's assumption.
**Suggested improvement:** When code reimplements an existing measuring script's end condition, copy its selectors and conditions verbatim, cite the script's line, and pin the condition with a test built from the real component's DOM shape (where the overlay is actually appended), not from the builder's picture of it.
**Principle:** An instrument rebuilt from memory of a working one silently changes what it measures; carry the proven condition over word for word and test it against the real structure.

### Observation 1564: A walk's outside stopwatch started by the test runner misses the wait a busy page imposes

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** chat 164, the walk of the hidden ?timing readout (comparing its figures against an outside stopwatch at 4x CPU slow-down); first written as 1046 on pull request 840's branch, renumbered 1564 by chat 473 (18 Dec 26) when that branch's records were brought to main, where 1046 is another note
**Skill:** New skill candidate: walk scripts (raptor-port/docs/walk-scripts.md §5, "A response is timed from the press")
**Type:** open-source
**Phase/Area:** timing a response from the press

**Issue:** The first outside stopwatch read performance.now() in a capture-phase pointerdown listener, then started its frame watch with a later page.evaluate. On a busy page both start late: the listener ran 0.78 s after the tap once, and the evaluate queued behind long tasks, so its end came late too. The comparison then blamed the readout for a gap that was the stopwatch's own, and hid a real fault (the readout also started at the handler, missing the same wait).
**Suggested improvement:** In §5's "A response is timed from the press", take the start from the event's own timeStamp (the moment the browser received the press, on performance.now()'s clock), and arm the frame watch inside the page BEFORE the press, so every frame from the press on looks.
**Principle:** Time a response from when the input arrived, not from when a busy main thread got to it, and start watching before the action, never after it returns.

### Observation 1565: A Playwright-driven browser never hides a tab — walk "a tab behind another" through the browser's developer port alone

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** chat 167, the `?timing` readout's walk, step W24 (a tab loaded or left behind another); numbered past 1050–1051 held on other open branches; first written as 1052 on pull request 840's branch, renumbered 1565 by chat 473 (18 Dec 26) when that branch's records were brought to main, where 1052 is another note
**Skill:** New skill candidate: walk-scripts (the guide `raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** browser set-up for visibility scenarios

**Issue:** Three chats tried to walk "the tab behind another" with Playwright: headless, a real window placed off the screen, the second page opened as a real tab through the developer protocol, Playwright connected to a plainly started browser, its focus emulation switched off. Every time the page behind read `document.visibilityState === "visible"`, so the scenario never reached its premise and was recorded as passed or "never hidden". A Chromium started plainly with `--disable-backgrounding-occluded-windows` (so an off-screen window does not count as covered) and driven only through its developer port (no Playwright attached) hid the tab at once.
**Suggested improvement:** In the walk-scripts guide: any scenario whose premise is a hidden page (tab switch, background load, visibilitychange) first asserts the page really went hidden, and is driven by a plain browser over its developer port (the pattern in `raptor-port/scripts/handpass/timing-walk-w24.mjs`), never by Playwright.
**Principle:** An automation tool can keep pretending a page is in front; when a test's premise is a browser state, assert the premise was reached before judging the result, and drive the browser without the layer that fakes that state.

### Observation 1566: The rulings merge, run on a branch thousands of commits behind, wrote the branch's old prose over main's

**Status:** OPEN
**Date:** 2026-12-18
**Session context:** chat 473, bringing pull request 840 (about 2,400 commits behind `main`, five rulings of its own) to `main` by shipping-steps step 2
**Skill:** New skill candidate: records-merge (bringing a stranded branch's records to main)
**Type:** internal
**Phase/Area:** `backlog-archive.mjs --rulings --merge` after `records-merge.mjs`

**Issue:** The rulings merge reported "WRITTEN" and its map rows were right, but `DECISIONS.md`'s prose came out as the branch's 24 Nov wording (main's newer recording steps, D3244, D3241, D3399 and others, removed) and `DECISIONS-ARCHIVE.md` differed from `main`'s by 270 lines, though the branch had changed neither file's prose and the archive not at all. The script's own message asked for main's prose to be re-applied by hand, which on a three-week gap is error-prone. Its long gate list also counted main's 2,400 commits as "this branch adds", because the merge was not yet committed. Caught by diffing each rulings file against `origin/main` and against what the branch itself changed since its fork (`git diff <fork> HEAD`): five full rows and five map numbers. Fixed by rebuilding the three files from main's copies plus exactly those (`D:/raptor-work/473/rebuild-rulings.mjs`).
**Suggested improvement:** In shipping-steps step 2 (and the [BRANCH-ONLY-RULINGS] recipe): for a branch far behind, take `main`'s rulings files whole and re-add only the branch's own rows and map numbers (`git diff <fork> HEAD -- <file>`), then run the rulings merge as a check; and in the script, keep the side with the newer prose where only one side changed it, or stop rather than write.
**Principle:** When merging records far apart in time, start from the newer side and replay the older side's own additions; check a tool's "WRITTEN" against a diff of what each side truly changed.

### Observation 1567: A whole-commit git archive in a lean copy downloads every left-out picture

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** Chat 474, pull request 840's WALK check: making Fable's blind scenario-design copy by the handoff's recipe (`git archive <commit>` piped to `tar` with the pictures excluded)
**Skill:** New skill candidate: blind-reader copies (the bug-check order §4, "give each blind reader a separate exported copy")
**Type:** internal
**Phase/Area:** making a blind reader's exported copy in a chat's lean worktree

**Issue:** The chat's worktree is a lean copy (the old walk pictures left out). `git archive f84d447f61 | tar -x --exclude='*.png' …` still streams every blob of the commit, so git fetched the left-out pictures from GitHub one by one: after five minutes the copy was 196 MB of an expected ~635 MB, git holding 3.3 GB of memory, and it was stopped. The `tar` exclusion drops pictures only after git has downloaded them.
**Suggested improvement:** In the recipe for a blind copy (the handoff's "made the same way" lines, and wherever the bug-check order or `codex-guide.md` describes making an exported copy): when a blind copy of the same commit already exists, copy it (robocopy /E, seconds) and verify it — `git archive <commit> raptor-port/src raptor-port/scripts .claude/rules .claude/decisions-full | tar -x` into a scratch folder and `diff -rq` each folder against the new copy, then check the exclusions are absent; otherwise archive only the folders a reader needs, or exclude the picture paths in git's own pathspec (`':(exclude,glob)**/*.png'`) so git never fetches them.
**Principle:** Filter before the fetch, not after: in a partial clone, any command that reads every blob of a commit downloads what the clone left out, whatever the next tool in the pipe throws away.

### Observation 1568: A handoff's "worktree add the branch" fallback cannot work while the old chat's checkout still holds it

**Status:** OPEN
**Date:** 18 Dec 26
**Session context:** chat 475, carrying on pull request 840 from chat 474
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line's branch steps

**Issue:** Chat 474's opening line said: switch to the branch; if another checkout holds it, `git worktree add <new folder> <branch>`. The branch was held by chat 474's own (idle, clean) checkout, and git refuses to check one branch out in two worktrees, so the fallback could never run. Releasing it there (`git -C <old checkout> switch --detach`) was refused by the permission check as an action on another chat's folder. The new chat worked on a detached copy of the same commit instead, pushing to the branch by name.
**Suggested improvement:** In session-handoff's last step, the outgoing chat releases its own branch (`git switch --detach` in its own checkout) before it ends, as doc-structure's "the outgoing chat releases its branch as its last step" already requires; and the opening line's fallback becomes `git worktree add --detach <folder> origin/<branch>`, pushing with `git push origin HEAD:refs/heads/<branch>`, never `worktree add <folder> <branch>`.
**Principle:** A fallback step in a handoff must be one that can succeed in the very situation it is written for; release a shared resource from the side that holds it, before leaving.

### Observation 1569: bringing main in that touches app code — a size-limit raise must go in its own commit

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chat 476 — bringing main into pull request 1002 (notes and rules only) before merging it on his "merge live"
**Skill:** New skill candidate: bring-main-in (the records-merge and rulings-merge steps of shipping-steps.md step 2)
**Type:** open-source
**Phase/Area:** settling a clash in the document check's size-limit list during a merge of the main line

**Issue:** both sides had raised the same page's size limit, so the merge clashed in the size-check script. Settling the clash with a new, higher limit inside the merge commit failed the document check: the merge also carried main's app-code changes, and the check refuses a size-limit change in any commit that touches app code. The fix was to take main's version of the script in the merge commit, then raise the limit in a second, documents-only commit. Nothing in the step-2 instructions or records-merge's output says this; records-merge leaves the script "yours to settle" without the hint (numbering checked past 1568 on every branch).
**Suggested improvement:** records-merge.mjs, when it leaves the size-check script unsettled, prints: "take main's side here, then raise any limit in its own commit after the merge"; and shipping-steps.md step 2 says the same in one line.
**Principle:** when a guard forbids mixing two kinds of change in one commit, a merge commit counts as carrying everything from the other side; settle in the merge only what is needed to merge, and make deliberate changes in a commit of their own.

### Observation 1570: merging into the main line without checking what it does to the other open branches

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chat 476 — merging pull request 1002 (rule text and records only) after bringing main in
**Skill:** New skill candidate: bring-main-in (with the four merge steps of shipping-steps.md)
**Type:** open-source
**Phase/Area:** the moment between "the branch is level with main" and the merge itself

**Issue:** the four merge steps check only this branch against main. The written rule to tell any open chat whose branch changes the same files (shipping-steps.md §The checks) was not run before the merge, only afterwards when he asked. A trial merge of each open pull request against the new main showed the merge gave one live chat's pull request two new clashes (the rulings map and the handoff file) that it did not have before. Both are settled by the records scripts, so the cost was small, but the other chat learnt of them only after the fact. Separately, a blind read of the merged files found that the merge had broken a pointer in the newly added rule line: the line named a bullet by its opening words, and main had reworded that bullet. Neither side was wrong alone; only the combination was.
**Suggested improvement:** add to merge step 2: "Before merging, run `git merge-tree --write-tree --name-only` of the new main against each open pull request's branch, compare with the same against main now, and message each chat that gains a clash." And to the settle step: "after bringing main in, search the result for every quoted phrase this branch's new lines point to (a bullet's opening words, a heading) and check each still exists."
**Principle:** a merge is checked for what it does to its neighbours as well as to itself; and a reference by quoted wording can break when only the other side changed, so check every such pointer in the combined result, not in either side alone.
- 19 Dec 26, chat 476: on his "ok", both suggestions are filed as candidate checks, not written steps (his D4235), in `OUTSTANDING.md` [CHECKS-NOT-RULES] ("Two more candidates", (a) and (b)); the review weighs the note against that item.

### Observation 1571: A merge helper still checking in the background undid its own result after the commit

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chat 477, bringing `main` into a branch with `records-merge.mjs`
**Skill:** using-git-worktrees (or the merge steps in `shipping-steps.md`)
**Type:** internal
**Phase/Area:** settling a stopped merge

**Issue:** The settle script wrote a clean `HANDOFF.md`, then ran its document check. The shell's two-minute limit moved it to the background; the file looked settled, so the merge was committed. The check then failed (it compared against the branch's old starting point) and the script put the clash marks back into the working copy and the index. The commit itself was clean, and restoring the file from it settled it.
**Suggested improvement:** The merge steps say: wait for the settle script's own exit before `git add` or a commit, and run it in the background from the start. The script could also print "still checking, do not commit" before its check, and leave the files alone if the merge has been committed meanwhile.
**Principle:** A tool that can roll back its own output is not finished when its output looks right; commit only on its exit code.

### Observation 1572: Blind readers get a copy with the writer's files physically left out

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chat 477, two blind reads of a rules change
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** preparing a blind read

**Issue:** In the step before, a reader told not to open the writer's report still met it in a search and had to throw its read away. This time each reader had its own exported copy, as two commits (before, after), with the writer's files and the host's handoff block left out; neither reader reported any exposure. Git's automatic housekeeping failed in the fresh copies until it was switched off there, and "open nothing under the job's folder" had to exempt the copy itself.
**Suggested improvement:** Make the copy script a committed one (`mkcopy.sh` of this job is a start): base commit, change commit, named files left out, housekeeping off, the brief's paths filled in.
**Principle:** Enforce blindness by what the reader can reach, not by asking it not to look.

### Observation 1573: The rulings map cannot be rebuilt until the merge of main is committed

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chats 480 and 481, main brought into a branch whose only rulings clash was the map
**Skill:** New skill candidate: bringing-main-in
**Type:** internal
**Phase/Area:** shipping-steps.md, the merge's settle step

**Issue:** With every clash settled, `backlog-archive.mjs --rulings` refused and put every file back, over two archived items whose wording main had already accepted in its own commits. Those exceptions are read from commits, so they count only once the merge is committed; committed first, the same command ran clean. Both chats met it and had to work it out.
**Suggested improvement:** In shipping-steps.md step 2: where git merged the rulings files cleanly and only the map clashes, take main's side of the map, commit the merge, then run `--rulings` and commit the map by itself.
**Principle:** A check that reads accepted exceptions from history cannot pass on work that is not in history yet; say which step comes first.

### Observation 1574: The log's "search every branch" command no longer fits on this PC's command line

**Status:** OPEN
**Date:** 19 Dec 26
**Session context:** chat 481, numbering a note
**Skill:** task-observer
**Type:** open-source
**Phase/Area:** How to log, step 1 — the one search of every branch

**Issue:** `git grep … $(git for-each-ref …)` failed with "Argument list too long": the repository now has more remote branches than one command line holds. It prints nothing useful, so a chat in a hurry would number past its own branch only and could clash.
**Suggested improvement:** Pass only the recently changed branches (`--sort=-committerdate --count=80`), or feed the list in batches.
**Principle:** A check that expands to one argument per branch stops working as branches build up; bound the list or batch it.

### Observation 1576: A side-by-side proof must hold a case for every kind of read, and one with the safety net off

**Status:** OPEN
**Date:** 20 Dec 26
**Session context:** chat 482, a check's download made lighter, old and new run side by side
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** proving a replacement gives the same answers

**Issue:** The first comparison matched on 39 rows and looked complete, yet none of the 12 replayed changes touched the kind of file whose contents the new way must fetch while it runs, so that path had never run for real; a blind reader saw it, the host had not. The same run's "connection lost" case showed the check passing a destroyed record, because it took a failed read for an absent file.
**Suggested improvement:** Before such a run, list each kind of read the new way changes and name the row that exercises it; add one row with any warm-up step left out, and one with the source cut off. When a program starts reading something it may not hold, search it for every place a failed read becomes "nothing there".
**Principle:** Matching answers prove only the paths the cases took; a replacement's proof starts from the list of what changed underneath, not from a sample of past inputs.

### Observation 1577: A fix round that widens a one-line fix into new behaviour earns a new design, or none

**Status:** OPEN
**Date:** 20 Dec 26
**Session context:** chat 482, small leftovers of a guard script
**Skill:** receiving-code-review
**Type:** open-source
**Phase/Area:** deciding what to do with a reviewer's finding

**Issue:** A filed fault that could only stop a good change, and had never happened, was given a one-line fix. Two readers found the fix incomplete, and the host ordered a general rewrite of how the guard finds folders. The next two readers found that the rewrite let several kinds of bad change pass that the old code stopped. It was taken out whole.
**Suggested improvement:** Before ordering a fix for a finding, write its worst outcome beside the worst outcome of getting the fix wrong. Where the fault only stops good work and has never occurred, and the fix touches what stops bad work, leave it and file it. When a second round would widen a small fix, go back to the old code first.
**Principle:** In a guard, a rare false alarm is cheaper than any new way past it.

### Observation 1578: Words can arrive with no key and no press, and a redraw between listeners loses them

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** chat 481, the bell's list closing when something else is used (pull request 840)
**Skill:** systematic-debugging; bug-check order §2a (orders to walk)
**Type:** open-source
**Phase/Area:** designing and walking a thing that closes when the person acts elsewhere

**Issue:** Three fix rounds on one small list each brought in a new fault, the last one serious: closing the list from a window-level `input` listener redrew the whole app between two listeners of the same event, so words put in by a menu paste or dictation were written back to the old value. Unit tests with a synthetic event missed it (the framework's scheduled redraw never ran in between); the host's walk missed it too, because every step typed with keys. One of two blind readers found it, and the browser's own text insert proved it.
**Suggested improvement:** In the walk's list of orders add: open by the keyboard, then use something else; and enter words with no key and no press (a browser's text insert), a tick by a bare click, a pick by value. In a design that closes something on another control's event, state what it redraws, and redraw only that thing.
**Principle:** A listener that runs before the control has read its own event must not cause a redraw of that control.

### Observation 1600: A refused command skips its harmless first half too

**Status:** OPEN
**Date:** 2026-12-22
**Session context:** the In-time heights check, chat 527 (numbers checked against the newest 70 branches)
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** before saying a step is done

**Issue:** A script that added a test and the run of that test were sent as one command; a guard refused the whole command, so the test was never added, and the notes and a message to the owner said it was written. The next run passed with the old number of tests, which is what gave it away. The same hour a queued run gave up without starting, and its "exit 0" was the exit of the filter its output went through.
**Suggested improvement:** After any refused command, list what else was in it and check each part on disk before saying it was done; send edits and guarded runs as separate commands; for a queued run read the run's own exit and one line only a real run prints (the number of tests).
**Principle:** A refusal covers the whole command, and a success belongs to the last link of a chain: confirm the work by its own trace.

### Observation 1601: A typecheck by hand can write compiled files beside the sources

**Status:** OPEN
**Date:** 2026-12-22
**Session context:** the In-time heights check, chat 527 (numbers checked against the newest 70 branches)
**Skill:** New skill candidate: running a project's checks
**Type:** open-source
**Phase/Area:** typecheck

**Issue:** A type-check command typed with an option that turned output on wrote about 1,600 compiled files into the source folder; the test runner and the document check then read some of them, giving false results until they were removed.
**Suggested improvement:** Use the project's own build or check command, never a hand-made variant; after any check look at the list of changed files before trusting the next one.
**Principle:** A check that writes is not a check: look at what changed on disk after running one.

### Observation 1602: Ask whether it ever happens before asking whether to fix it

**Status:** OPEN
**Date:** 2026-12-22
**Session context:** the In-time heights job, chats 519 to 532, stopped by the owner (numbers checked against the newest 90 branches)
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** before a job is made of a fault found by reading code

**Issue:** An agent reading code for another job saw that a certain kind of text would be misread, and asked the owner "should this be fixed?", recommending yes. He agreed. Five chats, two walks and six code reads later he was shown the examples and said nobody ever types that there. His earlier answer had already hinted at it and was read only for the narrow point asked. The agents had also widened the job with a case he never raised.
**Suggested improvement:** For a fault seen only in code, the first question is "does anyone ever do this, and when?", with the real place marked on a picture; the fix is offered only after a yes. When a later answer says the case hardly happens, stop and put the whole job again. List apart, at the start, every case the agents added themselves.
**Principle:** A fault nobody can meet is not worth a risky change; ask for the occasion before the remedy.

### Observation 1603: A repair that guesses what was meant spreads the fault it repairs

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** the code reads of [INTIME-GLUED-TIME] (chat 535)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** choosing the fix, before writing it

**Issue:** a button redrawn under a held press lost the press. Each repair found the "same" button again by its look or its place; each was right where it was found, and the last let a closed page's button act and a look-alike be pressed. All three readers found faults in it; its own tests and a walk had passed. Pasted markup had the same shape: the lines were guessed from the styling.
**Suggested improvement:** before a repair that identifies a thing again by likeness (looks the same, stands in the same place, starts with digits), ask first whether what makes the guess necessary can be removed (delay the redraw, take only the plain words); if not, write down what else would match the guess, and test those.
**Principle:** remove the need to guess before improving the guess; a matching rule is tested on what it must not match.
### Observation 1604: A note that says "replaced by" may itself be out of date

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** chat 537, condensing architecture notes that carried an old rule beside a later correction (numbered past other open branches' notes, the highest 1603)
**Skill:** New skill candidate: condensing annotated notes; meanwhile verification-before-completion, Common Failures
**Type:** open-source
**Phase/Area:** rewriting a passage so that only today's rule is left

**Issue:** A draft condensed several passages by keeping what each correction said and dropping what it corrected. The corrections were months old. Four of the "current" facts it kept had since been replaced too: a removed workflow, an incomplete list of writers, a boundary rule whose reason had ended, and a feature already ruled out but not yet removed. Two readers who opened the code and the later decisions found them. The draft's author had compared the text only with itself.
**Suggested improvement:** When a passage is cut down to "what holds today", check each surviving sentence against the code and the newest decision on its subject, searched by subject, before the old text goes. A thing still in the code but ruled out is written as "still there until X removes it".
**Principle:** Cutting old layers turns the last correction into a statement about today, so it needs a check made today.

### Observation 1607: A list of what is allowed was found short three times; a plain copy to compare with was right the first time

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** chat 537, the test that holds the switches of the two required checks (pull request 1042); numbered past 1606 on another open branch
**Skill:** systematic-debugging; the bug-check order §4 (a fix found short goes to a fresh designer)
**Type:** open-source
**Phase/Area:** designing a check that a file still says what it must

**Issue:** A check that a workflow file still does its job was first a list of forbidden keys, then a list of allowed keys. Blind readers got past each with one-line edits, because a list judges a line by its name and not by what it does. The third design held the file's meaningful text as a plain copy and refused any difference; it caught every edit the readers had written, with less code. The host had the simpler idea only after the second failure.
**Suggested improvement:** When the thing guarded is a short text that changes seldom, ask first whether a held copy would do, before writing rules about its contents. Count how often the text changes to know what the copy costs.
**Principle:** To notice any change to a small, stable text, compare it whole; rules about its parts only notice the changes someone thought of.

### Observation 1608: A standing duty of the next chat was kept only as a rule, so each new chat missed it

**Status:** ACTIONED (2026-12-23) — `.claude/skills/session-handoff/SKILL.md`, the opening line's archive sentence (D4431)
**Date:** 2026-12-23
**Session context:** taking over a job from an earlier chat
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The opening line he pastes

**Issue:** The rule that a successor archives the chat it took over stood on a page every chat loads, yet the owner had to repeat it: no opening line carried it, and the outgoing chat told him to do it himself.
**Suggested improvement:** Any step the next chat must do at its start goes into the line it is started with, filled in with the names it needs.
**Principle:** A duty tied to one moment is kept by putting it in what is read at that moment, not by stating it once more among the rules.

### Observation 1609: Tests written first for a missing time limit hung on the unfixed code

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** failing-first tests for a wait that could last two hours
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** Verify RED

**Issue:** The new test showed the fault by waiting out the old two-hour limit, so the run never came back and had to be stopped.
**Suggested improvement:** When the fault under test is a wait with no end or a long one, run the failing-first pass with a limit on each test (and forced exit), so it fails with a reason in seconds.
**Principle:** A test for "this never ends" needs its own end.

### Observation 1611: tests that lean on the folder they stand in pass here and fail on the build machine

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** chat 551, the blind read of the PC door's fixes ([PC-DOOR]); numbered past every branch's log
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** watching a new test pass; before the first pull request

**Issue:** New tests read this checkout's own branch, its copy of `main` and a scripts folder. All passed in every chat's folder. The build machine downloads one commit, on no branch, with no `main` and that folder left out, so several would have failed on the first pull request. Three readers found it; six chats of green runs had not.
**Suggested improvement:** Give a test that needs a branch, a main or a folder a small checkout of its own. Before a job's first pull request, run its new test files once in a copy made the way the build machine makes it (one commit, detached, the same folders left out); borrowing the project's object store makes that copy in seconds.
**Principle:** A test passes for the place it ran in; run it once in the place that will judge it.

### Observation 1615: A guard's advice is tried while the thing it guards is in use

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** [PC-DOOR], the redesigned line a chat is told to paste (chat 555)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** choosing the cases for a test of a guard, a lock or a queue

**Issue:** A guard refuses a command and hands back one to run instead. Nineteen handed-back commands were run for real and compared with the originals, all the same, and ten deliberate breaks were caught. Two blind readers then found that some handed-back commands got round the lock altogether: every trial had run with the lock free, so taking no lock, or the wrong one, looked the same as taking the right one. Two of the cases even listed the bypass as the expected result.
**Suggested improvement:** For a guard, a lock or a queue, run every case twice: with the resource free, and with it held by someone else. In the second the case must wait or be refused. Add a case for each way a program can leave the guard's reach: its own lock setting, work sent to the background, a mode that switches the guard off.
**Principle:** A test of a guard that never meets a conflict proves the ordinary path, not the guard.

### Observation 1616: Check what a folder holds before calling it "the old version"

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** [PC-DOOR], the old guard against the new over really typed commands (chat 559)
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** before-and-after comparisons

**Issue:** The "before" side was taken from a finished session's working folder, at the right version an hour earlier. The app had since given that folder to another session, at another version. The comparison ran without an error and reported some 150 commands newly refused, none of them real.
**Suggested improvement:** In any before-and-after check, print the version each side stands at as the first line of its output, and take the "before" side from a copy frozen for the job, never from another session's folder.
**Principle:** A comparison names the version of both its sides, or its differences mean nothing.

### Observation 1617: A break list written by hand still starts with the unbroken copy

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** [PC-DOOR], 72 breaks of the redesigned guard (chat 562)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** proving that tests notice a break

**Issue:** Each break ran in a cut-down copy of the project. Three tests failed there even with nothing broken, because the copy was not a git checkout, so every break of that file read as "caught": 68 of 72. With an unbroken run first and those failures left out, 19 of the 72 were caught by nothing. The project's own break tool runs the unbroken copy first (`raptor-port/docs/walk-scripts.md`); the list written by hand for files that tool does not cover did not, and the list it was copied from did not either.
**Suggested improvement:** Any script that breaks code to test the tests runs the same tests on an unbroken copy first, prints what fails there, and counts a break as caught only by a test that passed unbroken. The same few names on every line of the output is the sign that this step is missing.
**Principle:** A failing test shows a break only if it passed without it.

### Observation 1618: A rule mended one example at a time is asked for its design verdict before it is built, not after

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** building one reading rule for free typed lines from a plan mended by three readers
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the plan's review, before the build

**Issue:** Each reader of the plan listed misread lines, and each was answered by one more point (26 in the end). The build then followed them faithfully, and only the blind read of the code asked whether the shape was right: it was not, and a build and three rounds were spent. A prototype had passed its own 185 lines all along, since the lines and the rules were written together.
**Suggested improvement:** For a rule over free input, the plan's reader is asked "is this shape right, or a pile of cases?" and runs a generator of ordinary inputs with known answers before the build; a second round of added cases is itself the sign to stop.
**Principle:** Examples written beside a rule cannot show what the rule leaves out; generated inputs with known answers can.

### Observation 1632: A search that asks for the words around a match can run for ever on very long lines

**Status:** OPEN
**Date:** 24 Dec 26
**Session context:** the How we work move (D4500, D4501), its last code reader
**Skill:** New skill candidate: reader and helper briefs
**Type:** open-source
**Phase/Area:** searching a repo with very long lines

**Issue:** a helper ran `git grep -o -E ".{0,160}(words).{0,120}"` to see each match with its surroundings. The leading `.{0,160}` makes the search try every start on every line, and some lines run to thousands of characters: 15 minutes at full load, over two hours of processor time, other chats' timed tests failing, until another chat noticed.
**Suggested improvement:** every helper's brief says: search for plain words (`git grep -n -F -e "words" -- <files>`), cut long lines with `cut -c`, and give each search a time limit. A guard could refuse a pattern that opens with `.{0,N}` or `.*`.
**Principle:** Find with a fixed string first, then cut the context from the few lines found; never ask the search itself for the context.

### Observation 1640: A watcher that waits for a fixed number of runs never ends when fewer start

**Status:** OPEN
**Date:** 24 Dec 26
**Session context:** following the How we work merge (pull request 1051) to live
**Skill:** New skill candidate: following a merge to live
**Type:** open-source
**Phase/Area:** waiting for checks after a merge

**Issue:** the watcher waited until at least two runs of the merge commit had finished. That merge changed only notes and document scripts, so one run started, and the watcher would have waited for ever. The change had been live for over an hour before it was noticed, and the next job waited on it. Which runs start depends on the files changed.
**Suggested improvement:** before waiting, work out from the changed files which runs will start; wait for those; give every watcher a last time, after which it reports what it sees.
**Principle:** A wait needs a condition that must come true and a time limit; a count guessed from the usual case is neither.

### Observation 1619: "Archive the chat before you" cannot be done when it ran under the owner's other account

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** chat 569, taking over the look-back fixes from chat 518; numbered past 1618 on another open branch
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line's step that has the new chat archive the old one

**Issue:** The opening line told the new chat to check the old one was idle and archive it. The old chat had run under the owner's other account on the same PC, so it was in no list and the archive call answered "not found". Its idle state could be read only from its transcript file on disk, and it stays open until someone on that account archives it.
**Suggested improvement:** When a handoff may cross accounts, the old chat says so in its block and archives itself as its last act, or tells the owner to; the new chat's step reads "archive it if this account can see it, else say in one line that it is left open".
**Principle:** A step that hands a duty to a successor must be one the successor has the reach to do; otherwise the one leaving does it.

### Observation 1641: An empty script handed to Python loops for ever, and hidden errors keep it unseen

**Status:** ACTIONED (2026-12-24) — .claude/hooks/script-guard.mjs, its measurement M6 and refusal 3
**Date:** 2026-12-24
**Session context:** the look at what slows the owner's PC; numbered past 1640 on every recent open branch
**Skill:** New skill candidate: none (a hook)
**Type:** open-source
**Phase/Area:** scripts typed into the shell

**Issue:** A long read-only command ended with `python -` and a here-document holding nothing, its errors sent to /dev/null and `|| true` after it. Bash gives an empty here-document as /dev/null, which Python on Windows takes for a keyboard: it looped for 13 hours on a whole processor core. The guard already refused `python - < /dev/null` for the same reason, but not the empty here-document, a second way to the same state.
**Suggested improvement:** Refuse the empty form too (done). When a guard is built on a measured cause, list every way a command can reach that cause and measure each, not only the form that was met.
**Principle:** A guard should cover the state that does the harm, not the one spelling of it that was seen first.

### Observation 1642: A reader's break tests ran several at once past the PC's guard

**Status:** OPEN
**Date:** 2026-12-25
**Session context:** chat 582's code reads of the test send; numbered past 1641, taken on main meanwhile
**Skill:** requesting-code-review
**Type:** internal
**Phase/Area:** the reader's brief, what it may run

**Issue:** The brief let two readers run one test file and said nothing of how many at once. Each wrote a script that started three or four copies together for its break tests. The guard reads the command typed, not what a script starts, so none was refused until a later shell loop was, and another chat's timings on the same PC may have been slowed. The second round's brief said "one test file at a time, never from a script or a loop, the path typed out", and it held.
**Suggested improvement:** The standing brief for any reader that may run tests carries that sentence.
**Principle:** A guard on typed commands does not see what a helper's script starts; the brief must say how much may run at once.

### Observation 1650: A chained setup step was skipped in silence, and the measurement then timed something else

**Status:** OPEN
**Date:** 25 Dec 26
**Session context:** Timing a PC setting before and after one change
**Skill:** New skill candidate: before-and-after timing on a shared PC
**Type:** open-source
**Phase/Area:** Setting up the measurement; reporting the first figures

**Issue:** A command joined by "&&" first packed a small sample, then pointed the timing script at it. The packing failed on a few missing files, so the second step never ran. The packing alone was repeated, and the script went on timing the whole project. Its figure was multiplied by five as if it were the sample, and a wrong time was told to the owner. It showed only when a second script disagreed by four times.
**Suggested improvement:** After a chained command fails, list which later steps did not run and repeat each. A timing script prints what it worked on (the input's name and its count of files) beside every figure. A scaled figure is not reported until the count behind it has been seen.
**Principle:** A measurement states its own input beside its result, so a figure for the wrong thing cannot pass as the right one.

### Observation 1359: An opening line's pre-filled chat number froze into the branch name

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** chat 398, [DB-LIMITS-TEST] — his pasted opening line said "chat 391 (or the next free number)" and also gave the literal command `switch -c claude/db-limits-test-391`; 391 was already taken (391–394, 396, 397 in use), so the chat took 398 and renamed the unpushed branch before its first push. Numbered past every open branch's log (1358 the highest seen).
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** Step 1 — The opening line he pastes ("A chat number in it is a hint")

**Issue:** the skill marks the chat number a hint, but the same opening line baked that hinted number into a literal branch name. A chat obeying the command verbatim creates a branch named for a number another chat holds, and the hint's own correction does not reach it.
**Suggested improvement:** in "The opening line he pastes": when the line creates a new branch, write its name with a placeholder the chat fills from the number it settles on (`claude/<job>-<your chat number>`), or name the branch without a number; never a literal number beside "the next free number".
**Principle:** an identifier written as a guess must not be copied into another identifier as a fact; derive both from the one value settled at the start.

### Observation 1360: An owner's "kit" or "file" named in the records was taken to be the first matching file found on disk

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** chat 400, [DB-LIMITS-TEST]: finding the IT side's table-building kit (D4042) on the owner's PC
**Skill:** New skill candidate: owner-files-locator
**Type:** open-source
**Phase/Area:** locating an artefact the owner refers to by a loose name

**Issue:** Asked where "the IT side's kit" was, the owner showed a zip on his desktop. The chat unpacked it, found a written guide with no table builder, and told him the kit "cannot build tables" and put a choice to him on that basis. The project's own handover document already recorded (8 Nov 26) that the IT side builds from a `tables.json` with their kit; a second zip (the real deployment kit, with the builder) was in his downloads. He had to send a screenshot of his chat with the IT side before the right file was found; two questions put to him were withdrawn.
**Suggested improvement:** before telling the owner what an artefact can or cannot do, search the project's records for its subject (here "tables.json", "kit") and compare what the records say it does with what the found file does; if they disagree, search the PC for other candidates (by the names the records use) before putting anything to him.
**Principle:** when a found file contradicts what the records say the thing does, the likelier error is the file, not the records — reconcile before reporting a limit.

### Observation 1368: Astra's sandbox can fail a passing test by refusing to stop a timed-out program

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 408, [DB-LIMITS-TEST] Order 6a.1 built by Astra (numbered past 1367, the highest on any branch)
**Skill:** New skill candidate: codex-build work orders (the project's codex-guide, "When you build")
**Type:** open-source
**Phase/Area:** the builder's final test run, and the host's check of it

**Issue:** Astra reported the unchanged hosting tests 71/72 FAIL, three runs, because Windows denied its sandbox the right to stop a timed-out test program; the same suite run by the host outside the sandbox passed 72/72. Its lock-folder creation was refused for the same reason. A report taken at its word would have sent a fix after code that is not broken.
**Suggested improvement:** in the work-order template, say that a failure whose cause is the sandbox (a refused kill, a refused folder) is named as such and left for the host to rerun; the host always reruns every suite outside the sandbox before believing a red or a green.
**Principle:** a sandboxed builder's test result is evidence about the sandbox as well as the code; the host reruns outside it before acting on either verdict.

### Observation 1372: A watcher matching a failure word in a whole log fires on harmless lines

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 410, [DB-LIMITS-TEST] — a background watcher waiting for four reader copies (numbered past 1368 on this branch and 1366 on main, leaving room for open branches)
**Skill:** New skill candidate: waiting on background work
**Type:** open-source
**Phase/Area:** watching a long-running script for its finish or failure

**Issue:** the watcher looked for the letters "rror" anywhere in the copy script's log to catch a failure. The log also held hundreds of git line-ending warnings, one of which named a file containing "error", so the watcher reported a failure while the script was working normally. Separately, a fresh Astra reading seat said at its start that it would not probe ways around the safety guards — its read was functional only — which a chat must notice and name, so the security seat is known to carry that part alone.
**Suggested improvement:** match only the script's own failure lines, anchored (its "stop" and "not its own repo" messages, a line starting "fatal"), never a bare word over the whole log; and when a reader states a narrower scope than its brief, record that in the report and the reads' summary.
**Principle:** a failure signal is the program's own failure message, matched exactly — never a word that ordinary output can contain; and a reviewer's self-declared scope is part of its result.

### Observation 1374: A text rewrite that knows one spelling silently breaks the others

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 412, [DB-LIMITS-TEST] — bringing four blind readers' proof tests onto the branch (numbered past 1373, the highest on any branch)
**Skill:** New skill candidate: bringing a blind reader's proofs onto the branch (the bring-proofs step)
**Type:** open-source
**Phase/Area:** rewriting a proof file's paths from the reader's copy to the branch

**Issue:** the helper script rewrote a reader's file reads to absolute addresses and then repaired the closing bracket with a pattern written for a loop variable named `f`. A reader who named it `n` got a line with the bracket in the wrong place — a read that would have failed for a reason unrelated to the finding. It was caught only because the script prints every rewritten import and read line and the chat looked at them.
**Suggested improvement:** in the bring-proofs step, after the rewrite, parse the file (`node --check`) and run it once, and treat any failure whose message is a syntax or module error as the script's, not the finding's; better, rewrite by a path resolver (an import hook) rather than by text patterns.
**Principle:** a text rewrite proves nothing about the cases it was not written for; check its output mechanically before a failing test is counted as evidence.

### Observation 1376: A builder run started in the background dies with the chat that started it

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** [DB-LIMITS-TEST], chat 416 continuing chat 412 (numbered past every branch's log, highest 1375)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the handoff block's "Running when written" line

**Issue:** Chat 412 handed off while a Codex build (Order 6a.10) ran as one of its own background commands, and wrote "wait for the report". When the chat closed, the build process was killed mid-run: no report, the log cut off, half the final checks undone. The next chat found an empty report and no running process, and had to work out that the run was dead, not slow, before resuming the same Codex session by its thread id.
**Suggested improvement:** In session-handoff's step for work still running: name whose process it is; if it is this chat's own background command, say it stops when this chat closes, and give the resume command (for Codex: `codex exec resume <thread id>` from the same folder, with the same model and sandbox settings, the thread id read from the log's first line). Better still, hand off only after the run finishes, or start long builder runs detached from the chat.
**Principle:** A handoff that says "wait for X" must also say whether X can outlive the chat writing it, and how to restart X if it did not.

### Observation 1377: Blind fix rounds that fix only the named instances keep finding the same kinds elsewhere

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 421, [DB-LIMITS-TEST] fix rounds 6a.12–6a.16 (four blind readers per round)
**Skill:** claudex-loop
**Type:** open-source
**Phase/Area:** the build-and-inspect loop — writing the next work order from the readers' findings

**Issue:** For several rounds each order fixed exactly the faults the readers named, and each read then found 3–8 new medium faults of the same kinds (a write credited from its reply, an exact figure where only a range is proven, a later step replacing an outcome) in places no fix had touched. One order that fixed each kind once, everywhere, with the builder listing every place it applied the fix, cut the next read's findings sharply; the remaining ones were places that list had missed (other commands), found because the readers were told to check the list against the code.
**Suggested improvement:** In the loop's "next order" step: when a finding's kind has already appeared in an earlier round, order a fix by kind (one shared helper or rule), require the builder to list every place it applies, and brief the readers to check that list for gaps. Also set a stopping rule at the start (for example: stop open-hunt reads once the safety seats find nothing of their own kind; then one narrow check of the last fixes), so the owner is not asked mid-stream.
**Principle:** Fix the kind, not the instance, once a kind repeats; make coverage a checkable list.

### Observation 1378: A fixture change can make an old proof pass for another reason — counting removed assertions misses it

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 421, [DB-LIMITS-TEST] 6a.14's stricter write proof changed 20 earlier proof files' fake data
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** checking that changed tests still prove what they proved (D25-style check)

**Issue:** The host checked a large fixture change by counting removed assertion lines (none). The next read found two old proofs now passing for another reason — the stricter code refused the fake data before reaching the check the proof was written for. The builder's next order fixed it by mutation: reverting each fix in memory and confirming each changed proof still fails at its own assertion (66 cases).
**Suggested improvement:** When a change touches the fixtures of existing proof tests, the check is a mutation check per proof (revert the fix, the proof must fail at its intended assertion), not a count of removed assertions; put it in the builder's order so it arrives with the build.
**Principle:** A test proves something only if it fails for the right reason; check the reason, not just the assertion count.

### Observation 1385: A tool's help names its flags, not the environment variables a script sets for it — read the installed package

**Status:** OPEN
**Date:** 2026-12-16
**Session context:** chat 427, [DB-LIMITS-TEST] pre-sitting records: checking the publishing tool's own help against the command words the test sends it (numbered past 1384, the highest on the other open branches)
**Skill:** New skill candidate: checking a command-line tool's interface before a live run
**Type:** open-source
**Phase/Area:** before a first real run of an external tool from a script

**Issue:** The test's sender passes the publishing tool five settings as environment variables. The tool's help listed every flag the sender uses, but named none of the environment variables. Only a search of the installed package's own code showed it reads any `<prefix><NAME>` from each option's declared `envVar`, which confirmed all five names and that the value "off" really switches telemetry off. The help also showed there is no delete command for the app or its sharing, which changes what removal must have on file.
**Suggested improvement:** When a script's tool calls are checked "against the tool's help", check three things: each flag in the help, each environment variable in the installed package's code (its option table), and, for each thing the script will make, whether the help offers a matching remove command.
**Principle:** Help text documents what a person types; a script's hidden inputs (environment variables, defaults) and the absence of an undo command are only visible in the tool's code or by their missing entry in the help.

### Observation 1543: A helper's thinking level is left to the tool's default unless the call sets it

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 456, [DB-LIMITS-TEST] — a fresh Fable started to rethink a safety check (high-risk design) without an effort setting; numbered past 1542 on other branches (this branch's log ends at 1385)
**Skill:** dispatching-parallel-agents (and every brief that starts a helper or a Codex run)
**Type:** open-source
**Phase/Area:** starting a helper — the call's parameters

**Issue:** The helper-starting tool's own description says to set the effort only when instructions ask, so a host that does not think of it gets the default level silently. The owner noticed ("we dont use fable on high usually?"), the helper was restarted, and he ruled that every helper's level is chosen per job (D4227). A Codex default can sit above the intended ceiling, so an unset run can also go too high.
**Suggested improvement:** In the skill's "how to start a helper" step, add: set the thinking level on every call, chosen by the job's difficulty and risk, and name it in the brief; for Codex pass the reasoning effort on every run, resume included.
**Principle:** A setting that defaults silently should be set explicitly every time; a default chosen by the tool is not a decision.

### Observation 1584: a builder's own focused tests miss the older tests that cut source text; the order should have it search for them

**Status:** OPEN
**Date:** 20 Dec 2026
**Session context:** [DB-LIMITS-TEST] fix round 4, part B (chat 492); numbered past every branch's highest
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the work order's test list and its exact-placement instructions

**Issue:** The builder ran seven related files, all green. The host's full run then found an older test that could not load, because it cuts a block out of the source by its exact text and new lines now stood inside that block. The small fix order then told the builder exactly where to put the moved check; that place asked each window too late and lost a case the first version had caught. The host found it only by reading the change, since every named test passed.
**Suggested improvement:** In an order that edits code other tests read as text, have the builder search the tests for text cut out of each function it changes and run those files too. In a fix order that moves working code, state what must still hold (here: a trip during another window's close is reported) and let the builder choose the place, with a test for that property first.
**Principle:** Order the property, not the line. A precise placement instruction carries the author's mistake straight into green tests.

### Observation 1590: a test run whose name filter matched nothing reported a pass

**Status:** OPEN
**Date:** 20 Dec 2026
**Session context:** [DB-LIMITS-TEST] fix round 5, the host's browser runs (chat 497); numbered past every branch's highest
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** running a chosen part of a test file, and reading its result

**Issue:** The host split a slow browser test file into four groups by a name pattern. A quoting layer ate the pattern's backslash in two groups, so they matched no test; the runner still printed "pass 1, fail 0" (the file itself) and exited 0. Twelve of the 24 tests had not run. Only the half-second duration gave it away.
**Suggested improvement:** Add to the gate: when tests are chosen by a filter, count the named tests that ran and compare with the number expected; a group that ran none is a failure. Put the check in the script, not in the reader's eye, and keep the pattern free of characters a shell can eat.
**Principle:** "Nothing failed" is not "it passed". A check must prove it ran something before its result counts.

### Observation 1596: a launch rule proved in the small headless browser did nothing in the full one

**Status:** OPEN
**Date:** 22 Dec 2026
**Session context:** [DB-LIMITS-TEST] the first look's closed-off window (chat 523); numbered past every recent branch's highest
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** choosing where a safety proof runs

**Issue:** A reader proved a browser switch in the test tool's default headless browser, and it went into an approved design. The visible window the person would use is a different, fuller program that knows the switch by another name and ignores the old one without a word. Every automated test passed; only a visible run with an escaping control showed packets leaving.
**Suggested improvement:** Add to the gate: a proof about a program's own switches or settings runs in the very program the person will use, beside a control that must fail. Where that program can run unseen, make it the standing test's browser.
**Principle:** An ignored option looks exactly like a working one. Prove a setting by its effect, in the program that will be used, never by its presence.

### Observation 1635: A fix's own standing tests make a later reader call the fault fixed

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** chat 528, the database limits test's safety stop, four blind reads of a redesign
**Skill:** requesting-code-review; bug-check order §4 (briefs for readers)
**Type:** open-source
**Phase/Area:** the reader's brief, the part that asks to mark each old fault "fixed" or "still broken"

**Issue:** The change listed nine old faults with a test for each. Three of six readers marked two of them "fixed" and named the green standing tests as their reason. Two other readers, apart and within 25 minutes, showed both still there: each took the same event and moved it past the last place in the code that looks for it. The tests held the scenario of the read before, not the rule.
**Suggested improvement:** In the brief, beside the list of old faults: "A standing test is not evidence that a fault is gone. For each, name the last place that looks for the event, make the event happen just after it, and say what the run does." Ask for that place by file and function in the table of marks.
**Principle:** To ask whether a fault is fixed, move its event past the last check; a green test only shows the door it stands at.

### Observation 1636: A file edited while a commit is adding it is stored cut short, without an error

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** chat 528, a background script that checks the documents for three minutes and then adds and commits them
**Skill:** verification-before-completion; New skill candidate: background saves
**Type:** open-source
**Phase/Area:** committing from a background script while the session goes on

**Issue:** A correction was written to two files in the second in which the script ran `git add`. The commit succeeded and was pushed, and both files lacked their last words (189 and 27 characters): the size was read before the edit and the text after it. Only an unexpected "modified" in the next status showed it.
**Suggested improvement:** Never write a file that a running save is about to add; or have the script copy the named files first and commit the copies. After each such commit compare every committed file with the one on disk (`git show HEAD:<file> | cmp - <file>`) before pushing.
**Principle:** A commit that succeeded is not proof of what it holds; compare the stored text with the text meant.

### Observation 1630: A repair was designed whole before anyone asked whether it was the right way

**Status:** OPEN
**Date:** 2026-12-24
**Session context:** chat 565, a design to repair our wrapper around an outside tool, twelve faults and about 23 hours of building
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** before a repair is designed

**Issue:** The order asked for the repair and only allowed other ways "weighed honestly" at the end; the designer kept the tool. One of the two blind readers was given a single first job, "is this the right way at all?", and showed that a simpler way, already in use for four neighbouring steps, needed eight instructions and none of the riskiest unknowns. It came after the full design was paid for.
**Suggested improvement:** When a check finds that something needs more than two or three repairs, first ask a fresh reader only that question, with the ways side by side (work, the owner's time, what stays unknown, which decisions change), and design afterwards. Keep one reader's seat for it on every important plan.
**Principle:** The cheapest moment to question the way is before the repair is designed, and it needs a reader with no other job.

### Observation 1631: Run the check's quick rules alone before the slow whole check

**Status:** OPEN
**Date:** 2026-12-24
**Session context:** chat 565, a document check of four to twelve minutes on a busy PC, refused four times for one line's length, its citations or a file's line count
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** before a slow gate

**Issue:** Each refusal cost a whole run, though the failing rule itself takes a second. Importing the page rule and counting lines beforehand ended the refusals.
**Suggested improvement:** For a gate over about two minutes, run its cheap, exact rules on the changed files first, by importing them, then the whole gate once.
**Principle:** Fail on the cheap rule in a second, not at the end of the slow run.

### Observation 1637: A chat number and a ruling number were each taken twice by chats that had read the same pushed state

**Status:** OPEN
**Date:** 2026-12-24
**Session context:** chat 572, [DB-LIMITS-TEST], bringing `main` in: two dated lines this branch had added under Observation 1334, which `main`'s review of 16 Dec closed without them, moved here whole.
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** taking a chat number or a range of ruling numbers

**Issue:** Met again 16 Dec 26 (chat 436, [DB-LIMITS-TEST] first-look fix): this chat took 436 at 08:35 from the session titles (435 the highest, live and archived); another chat started at 08:40 took 436 too and wrote into the same `D:/raptor-work/436/` folder before the clash was found by its message. It renamed itself 437. The three-readings guard above would not have stopped this one: the second chat started before this chat had a commit or a folder. Proposed guard: a new chat creates its `D:/raptor-work/<n>/` folder as its very first act with an exclusive create (`mkdir` without `-p`, refusing if it exists), and takes the next number if that refuses — the folder is the claim others can see at once.

Met again 15 Dec 26 (chat 402, [DB-LIMITS-TEST] — ruling numbers, not chat numbers): it searched every pushed branch for D4052, found it free and recorded his ruling there; the unhobble-audit chat had already claimed D4052–D4059 but not yet pushed, and its message arrived minutes later; three other chats sent range claims the same hour (D4060–D4069, D4070–D4079), two of them overlapping each other. Renumbered D4052 → D4080 (D78), declared to the docs guard. The same guard fits both counters: before taking a ruling number, message the live chats (ListAgents) with the range you will take, and wait one short beat for a clash, rather than reading only what is pushed.
**Suggested improvement:** The two guards proposed in the lines above: the chat's folder made first, with a create that refuses if it exists; a message to the live chats before a ruling number is taken.
**Principle:** Reading what is already published cannot show a claim made a minute ago; the claim itself has to be the thing that others collide with.

### Observation 1652: Stopping a background test run leaves its workers running, and its results are not to be trusted

**Status:** OPEN
**Date:** 24 Dec 26
**Session context:** a long test run held the PC lock; another chat asked for its turn, so the run was stopped from the chat (numbered past every other open branch).
**Skill:** New skill candidate: long-test-runs
**Type:** open-source
**Phase/Area:** Stopping a run that was started in the background

**Issue:** Stopping the background task ended the command and let the lock go, but the script behind it and its test processes carried on for minutes without the lock. The stop also took away the browsers of the files then running, so four files failed as if the program had broken ("Target crashed").
**Suggested improvement:** After stopping a run: list the processes it started, stop that tree by process id, confirm none is left, and only then tell another chat that the machine is free. Treat every file that was running at that moment as not run, and run it again by itself. Better: have the launcher end its whole process tree when it is stopped.
**Principle:** Stopping the starter does not stop what it started. A result from the moment of a stop is no result.
