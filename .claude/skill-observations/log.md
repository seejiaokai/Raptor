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

## 2026-09-06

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
