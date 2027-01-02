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

### Observation 1401: A drawing helper's script checked button rows but not text cut off inside a select

**Status:** OPEN
**Renumbered:** was Observation 1004 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** Chat 137, batch 1's second-half mock-up page — opening the row-redesign pictures a helper drew (numbered past 1002–1003, held by other branches)
**Skill:** New skill candidate: mockups-on-the-real-app (`.claude/skills/brainstorming/mockups-on-the-real-app.md`)
**Type:** open-source
**Phase/Area:** the premise checks a drawing script runs before it takes the picture

**Issue:** The helper's script asserted that each row of buttons stayed on one line, but the phone picture of its recommended option showed the Role drop-down cutting its words off mid-word ("Admin — schedule…"). The helper did not report it; the host found it only by opening the picture.
**Suggested improvement:** In the guide's premise checks, add: for every input or select a transform touches or puts beside new content, assert its text is not cut off (`scrollWidth <= clientWidth + 1`) at each picture size, and print the result.
**Principle:** A drawing's automatic checks cover overflow in every control it changes, not only the layout it meant to change; a picture is opened by the host whatever the checks say.

### Observation 1402: A plan called a point open that an earlier step had already answered in the code's own notes

**Status:** OPEN
**Renumbered:** was Observation 1009 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** writing batch 1's second-half technical plan (chat 138); numbered past 1008, held on another open branch
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** before listing a plan's open points

**Issue:** The plan wrote "a spike: find out whether the Tracker can be re-read in place" as an open point. The module's own comment, written by an earlier step's read of its load path, already answered it: it cannot be re-read cleanly, and it listed the caches. The host found this only after the plan was written and sent to readers, so the plan went out with a question already settled.
**Suggested improvement:** In writing-plans, before an item is written as "to be found out", search the earlier plans' open-points sections and the code comments of the files concerned for an answer, and cite it, or say none was found.
**Principle:** An open point in a plan is a claim that nobody has answered it; check the earlier work and the code's own notes before making that claim.

### Observation 1403: A plan's red team was given the older two-reader rule, not the newer risk rule that adds Fable

**Status:** OPEN
**Renumbered:** was Observation 1010 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** batch 1's second-half plan (chat 138); numbered past 1008, held on another open branch
**Skill:** claudex-loop
**Type:** internal
**Phase/Area:** choosing the readers of a plan's red team

**Issue:** The host sent the plan to Astra and a fresh Opus reader only ("an important plan's red team: two readers"), though the newer ruling D2255 (21 Nov 26) has high-risk work read by Fable beside the others, and the build's earlier plan had three readers. He had to ask "should we also ask an independent fable reviewer?". Fable, added in round 2, found the plan's shape fault (the pick laid over three things that keep their own squadron) the other two had missed.
**Suggested improvement:** Before sending any red team or code read, list the reader rulings that apply by date and risk (how-we-work §Models and readers), newest first, and name in the brief which one sets the readers.
**Principle:** When several rules set who reads, the newest that covers the case decides; read the list by date each time instead of from memory.

### Observation 1404: A drawing helper marks every drawn part New unless the brief says which parts are approved

**Status:** OPEN
**Renumbered:** was Observation 1011 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** chat 139 — drawing ten small questions (F1–F10) on the real app for the owner's look, by a helper
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** the brief handed to a drawing helper; the New / Approved marks

**Issue:** The helper redrew an already-approved row design around one new line and tagged the whole row "New"; the host caught it on opening the pictures and sent four pictures back. The brief had listed what to draw but not which of the drawn parts the owner had already approved.
**Suggested improvement:** In the method's helper-brief section, require the brief to name, per picture, the parts already approved (blue mark) and the parts new this round (pink mark); the helper's report lists the marks it used per picture.
**Principle:** A picture that marks approved work as new asks the reviewer to decide it again; tell the drawer what is already settled, not only what to draw.

### Observation 1405: A new standing check breaks old tests that forge the state it now forbids

**Status:** OPEN
**Renumbered:** was Observation 1013 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** batch 1's second half, step A — a check run on every repaint that moves an admin off Edit Schedule where he may not edit the squadron in view (number past 1012, held by another branch)
**Skill:** New skill candidate: guard-rollout
**Type:** open-source
**Phase/Area:** adding an always-on invariant to a shared refresh path

**Issue:** The new check was written over "anyone signed in"; a dozen existing tests deliberately put a member on the edit page (a forged state) to prove the edit guards hold behind it, and the check moved him away first — the tests failed for a reason unrelated to what they prove. The fix was to narrow the check to the one question it owns (the squadron, for an admin), leaving the role's own landing where it was.
**Suggested improvement:** When adding a check to a shared refresh path, first search the tests for ones that forge the state the check forbids, and scope the check to the exact question it owns rather than a wider condition that happens to include it.
**Principle:** A standing invariant should own one question; a broader condition silently takes over other rules' territory and breaks the tests that exercise those rules' fallbacks.

### Observation 1406: "The related tests are green" missed three faults the whole suite found

**Status:** OPEN
**Renumbered:** was Observation 1014 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** batch 1's second half, phase 2 — the whole unit suite, owed by the chat that built step A (it had run "the 131 test files that name the changed helpers"), run under the lock at the next chat's start
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** choosing which tests to run after a change, before the whole suite

**Issue:** Step A changed which edit question many doors ask. The previous chat ran the test files that NAME the changed helpers and reported them green; the whole suite then found three faults none of those files covered: a test that faked the OLD helper (a spy on a function the door no longer calls, so it stopped testing anything and failed on the real answer), a type check over a folder no named file touched, and a window that turned read-only for a case its own code comment said must stay editable. Selecting tests by "names the changed function" misses a test that names the function the code moved AWAY from, and every test whose subject is the screen rather than the helper.
**Suggested improvement:** When a change swaps which helper a caller asks, select the related tests by the OLD name as well as the new (a spy or a mock of the old one is now testing nothing), and treat "related files green" as a provisional result until the whole suite has run — say so in the handoff rather than "green".
**Principle:** A test that fakes a dependency silently stops testing once the code stops depending on it; test selection by name must include the names the change removed.

### Observation 1407: A test written first but never seen red per test can pass for the wrong reason

**Status:** OPEN
**Renumbered:** was Observation 1016 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** chat 143 — multi-squadron batch 1 second half, phase 2 step D (requests by squadron); numbered past 1015, which another branch holds
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** RED — verify the test fails for the reason it names

**Issue:** The new tests were written before the code, but their first run failed only because the file could not import a function not yet written, so no single test was ever seen failing. Proving the gate tests afterwards by switching each new rule off showed one ("the Undo of a new squadron is refused while a request names it") still passing with its rule off: it was refused for another reason — the test signed in as the person asking, and signing in as someone else clears the first person's Undo list, so the Undo failed with nothing to undo. Rewritten (the request arrives as if from another device, plus a control that the same Undo goes through without the request), it then failed with the rule off and passed with it on.
**Suggested improvement:** In RED, a file-level failure (an import, a missing export) is not a red: each test must be seen failing on its own assertion. Where the code cannot be stubbed first, prove it afterwards by disabling the one line under test and running again, and add a control case showing the same steps succeed when only that line's condition is absent.
**Principle:** A refusal test proves the rule only if the same steps succeed once the rule's one condition is removed; a whole-file failure proves nothing about any single test.

### Observation 1408: A seeded record has no stored row, so "no row before" does not mean "new"

**Status:** OPEN
**Renumbered:** was Observation 1017 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** chat 143 — step E's place rule at the commit gate
**Skill:** New skill candidate: raptor-gate-rules (or the executor rules, `.claude/rules/raptor-executor.md`)
**Type:** internal
**Phase/Area:** writing a commit-gate rule that tells a created record from a changed one

**Issue:** The new gate rule treated a place row with no "before" image as a new place (a master admin's alone), so a Plan holder changing the demo's Home base — a seeded place that was never stored as a row — was refused as "a new place made alone". The fix asks whether the rows before the command hold it (the seeded rows included).
**Suggested improvement:** Add to the executor rules: in a gate rule, "created" is "not in the rows before the command" (the loader's reading, seeds included), never `before == null` alone — a seeded record's first write has no before image.
**Principle:** Judge creation against the model's view of what existed, not against the storage layer's record of what was written.

### Observation 1409: A test's sign-in switch silently empties the Undo list, so an Undo test fails for the wrong reason

**Status:** OPEN
**Renumbered:** was Observation 1071 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-22
**Session context:** chat 145, multi-squadron batch 1 step F (D1′) — tests of a bell line coming back with an Undo of a right's take-away
**Skill:** test-driven-development
**Type:** internal
**Phase/Area:** writing a red-first test that presses Undo or Redo

**Issue:** The first red run had every Undo test fail with "Undo did nothing" before the rule under test was even reached: the test world's `signInAs` (and any helper that calls it — "post him out as Kestrel", "read Hunter's bell as Hunter") resets the session, and a sign-in clears the signed-in person's Undo list (D148). The tests looked red for the right reason only after one sign-in carried the whole step-then-Undo sequence (a second master admin made first, so one person could give, post and undo).
**Suggested improvement:** In the project's test-writing notes (raptor-executor rules, the tests section): a test that presses Undo or Redo keeps ONE sign-in from the step to the Undo — no helper in between that signs in — and reads other people's bells without signing in as them; and a red-first run is read for WHY each test failed (the assertion's message), never only for "it is red".
**Principle:** A red test proves the gap only when it fails at the assertion that names the gap; read the failure's reason before believing the red.

### Observation 1410: A gate-refusal test must save the forged record the way a real writer does

**Status:** OPEN
**Renumbered:** was Observation 1020 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-22
**Session context:** chat 146 — multi-squadron batch 1's second half, step F: the own-account bell lines and their commit-gate check (numbered past 1019, the highest on any branch)
**Skill:** New skill candidate: gate-test-writing (or the project's test-writing notes, raptor-executor rules)
**Type:** open-source
**Phase/Area:** writing a test that a forged record is refused by a commit check

**Issue:** Four "a forged line is refused" tests passed the gate (the command came back ok) although the check was correct. The hand-built commands pushed the forged line into memory but skipped the store's own end-of-command step, so the line never entered the command's list of changes — the check had nothing to judge, and the line sat unsaved in memory. A one-off probe that printed the command's changes showed it; with the end step added, every forgery was refused for the right reason.
**Suggested improvement:** In the test-writing notes: a forgery test builds its command exactly as the real writer does (every store enlisted and every end step run), and asserts the refusal's own words, not only "not ok" — and when a refusal test unexpectedly passes, print the command's change list before doubting the check.
**Principle:** A test of a guard only proves something if the forged input actually reaches the guard; check what the guard was handed before concluding it let something through.

### Observation 1411: a "next load" test must load the same saved data, or it proves nothing

**Status:** OPEN
**Renumbered:** was Observation 1021 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-22
**Session context:** chat 147 — multi-squadron batch 1's second half, step F §7 item 7: the "posting could not run" line, tested across three loads of the app
**Skill:** New skill candidate: gate-test-writing (or the project's test-writing notes, raptor-executor rules)
**Type:** open-source
**Phase/Area:** writing a test that simulates the app being opened again

**Issue:** The test's "open the app again" helper gave the reload a brand-new empty store for one half of the data. The saved posting was gone after the reload, so "it runs on the next load once the cause is gone" failed for a reason that had nothing to do with the code. Only reading the failure ("it did not run at all") against the helper showed it.
**Suggested improvement:** In the test-writing notes: a reload helper re-reads the SAME stored data the earlier steps wrote — keep each store in one variable made fresh per test, never inside the helper — and a "survives a reload" test asserts first that the saved record is still there after the reload.
**Principle:** A simulated restart must keep what a real restart keeps; check the saved state survived before judging behaviour after it.

### Observation 1412: A handoff's "Pick up here" named the next phase, not the next step

**Status:** OPEN
**Renumbered:** was Observation 1072 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-22
**Session context:** chat 135, carrying on a handoff whose "Pick up here" said "then the next multi-squadron batch per the batch plan"
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the "Pick up here" line and the next chat's reading of it (numbered past 999 and 1000, held on other branches) — renumbered from 1001 at chat 148's merge of main (22 Nov 26): main holds another note 1001

**Issue:** The handoff said "the next batch per the batch plan". The next chat read it as the plan's batch 2 and put that to the owner, who said go; only on reading the plan did it find batch 1's last two steps (every screen of it) unbuilt and a prerequisite of batch 2. The owner had to answer twice.
**Suggested improvement:** In the handoff step that writes "Pick up here", name the exact next step by the plan's own numbering and say what of the previous phase is still unbuilt ("batch 1 steps 5–6, then batch 2"); in the opening read, check a named phase's prerequisites are built (one search of the code for its screens) before proposing it to the owner.
**Principle:** "The next phase" is ambiguous once a phase was split across two pull requests; a handoff names the step, and a reader verifies the step before offering it.

### Observation 1413: A pull request that cannot run hides every browser-test failure until it can

**Status:** OPEN
**Renumbered:** was Observation 1023 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 22 Nov 26
**Session context:** Chat 149, the multi-squadron screens branch, phase 3 — the first GitHub run the branch ever had, after `main` was brought in
**Skill:** session-handoff (and the bug-check order's gates step)
**Type:** open-source
**Phase/Area:** the handoff's "Gates" line; the gates step before a phase is called done

**Issue:** Two phases were built and handed off while the pull request clashed with `main`, so GitHub never ran it; on the developer's PC only the unit tests ran. The first real run found 35 browser-test failures from phase 1's permission change (a test-only shortcut that sets the role in force stopped opening edit controls). Each handoff's "Gates" line said "Not run: browser tests", which read as a small gap, not as "this phase has never been checked in a browser".
**Suggested improvement:** In the handoff skill's gates line, when the pull request ran no checks (clashing, stacked or not opened), say so as its own line ("GitHub's run has never passed on this branch — N phases unchecked in a browser") and make the next chat's first step bringing `main` in and getting one green run before building more; in the bug-check order's gates step, a phase that changes permissions runs the browser tests of the pages it guards locally before it is called done.
**Principle:** A check that did not run is not a pass; a handoff must name an absent check as loudly as a failed one, and the next builder settles it before stacking more work on top.

### Observation 1414: Mock-up "new part" rings were read as part of the design

**Status:** OPEN
**Renumbered:** was Observation 1025 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 23 Nov 26
**Session context:** chat 149 — drawing D2381's View-only top bar and ☰ menu for the owner on his iPhone (numbered past 1024, held on another branch)
**Skill:** impeccable
**Type:** open-source
**Phase/Area:** mock-ups put to a non-designer for approval

**Issue:** Each proposed picture had a 2px accent-coloured ring drawn around every new part, to show what changed. The owner, looking on his phone, asked whether it "would look nicer without that blue cyan outer box" — he took the marker for part of the proposed look. A redraw with clean pictures was needed.
**Suggested improvement:** In the mock-up guidance, show each proposed screen clean first, exactly as it would ship; put any change markers on a second, separate copy labelled as markers (or say in words what is new). Never let the only proposed picture carry annotation in the product's own accent colour.
**Principle:** An annotation drawn in the product's own visual language is read as product; the picture a person approves must be the thing itself, with the explanation kept outside it.

### Observation 1415: A fresh chat opened on the same task while the old chat still worked in the same folder

**Status:** OPEN
**Renumbered:** was Observation 1026 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 23 Nov 26
**Session context:** chat 150, opened with the handoff's opening line while chat 149 (82% full) was still busy in the same working folder on the same job
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line, and the new chat's first step

**Issue:** the opening line told the new chat to switch and pull in a shared working folder; the old chat had uncommitted edits written a minute earlier. Only a check of the folder's uncommitted files and their times caught the clash before anything was overwritten.
**Suggested improvement:** the new chat's first step, before any switch or pull: list the live chats, check the working folder for uncommitted changes and their times, and message any busy chat on the same branch; the opening line says "if the folder has uncommitted changes, stop and ask".
**Principle:** before taking over a shared working copy, prove nobody else is writing in it.

### Observation 1416: a reader allowed single test files ran them while the full suite held the lock — one false failure

**Status:** OPEN
**Renumbered:** was Observation 1073 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 23 Nov 26
**Session context:** chat 151, the FULL bug check of D2381–D2384 (multi-squadron branch): a fresh Opus fix-round reader ran beside the locked unit suite
**Skill:** New skill candidate: reader-brief (the code-read briefs of the bug-check order §4)
**Type:** open-source
**Phase/Area:** the reader's brief — what it may run

**Issue:** the reader's brief let it run single unit-test files to prove a claim. The host then started the whole unit suite under the PC's checks lock while that reader was still running its files. The suite ended with one timing-sensitive Leave War test failing; alone it passed three times out of three. The lock guards whole runs only, so nothing stopped the clash, and the host lost a cycle proving the failure false.
**Suggested improvement:** a reader started while a locked run is going, or that may still be running when one starts, gets "run no tests" in its brief; or the host holds the full suite until every helper allowed to run tests has reported.
**Principle:** anything that runs tests on the same machine counts against the "one test run at a time" rule, including a helper's small proofs.

### Observation 1417: the stop-time code check reads the chat's home folder, not the copy the chat works in

**Status:** OPEN
**Renumbered:** was Observation 1028 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 23 Nov 26
**Session context:** chat 151, working in a second copy (Raptor-msq) while the chat's home folder held another chat's branch
**Skill:** New skill candidate: the code-check Stop hook (.claude/hooks/code-check-stop.mjs)
**Type:** internal
**Phase/Area:** which checkout the hook reads

**Issue:** the Stop hook showed him "24 new problems in the code this branch changes". The count was for the home folder's branch (the SANS chat's, with work in progress), not this chat's branch. Run by hand, both copies read zero. He asked whether it would be fixed automatically — a false alarm that cost his attention.
**Suggested improvement:** the hook names the branch and folder it read in its line ("Code check on allavail-152: …"), or reads the copy the chat last committed in.
**Principle:** an automatic check's message names what it checked, so a reader can tell whose result it is.

### Observation 1418: A helper's transcript file is empty here; its report lives only in its hand-back

**Status:** OPEN
**Renumbered:** was Observation 1047 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 153's overnight run (numbered past 1041, the highest on any branch)
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, "A helper's report"

**Issue:** The guide says a report can be recovered from the helper's transcript. On this machine every background helper's output file was empty, so a recovery script found nothing, and each report had to be saved by hand, word for word, from the hand-back message the moment it arrived.
**Suggested improvement:** In Part 2, say: save the report from the hand-back message at once, verbatim, to the scratch folder (or the repo once the blind readers are all in); do not plan on reading it back from the transcript.
**Principle:** When a tool's side channel is unreliable, capture the result from the one place it is certain to appear, at the moment it appears.

### Observation 1419: A check lead fanned out walkers without the checks lock, until the brief made the lock a command

**Status:** OPEN
**Renumbered:** was Observation 1043 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 153's overnight run, the FULL walk and its two re-walks
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, each job's brief to a helper

**Issue:** The first walk's lead ran three walkers side by side without the shared checks lock, though the rules require it, while another chat used the same PC. The two later briefs named the exact take, beat and release commands, said "mandatory" and asked for the release in the report, and both leads took and released it.
**Suggested improvement:** The overnight guide's brief list should require the lock commands written out in every walk or full-check brief, and a "lock released at" line in the helper's report, checked by the coordinator.
**Principle:** A shared-resource rule a delegate must follow belongs in the delegate's brief as the exact commands, with proof of it asked for in the report.

### Observation 1420: A questions page went to the owner with facts nobody checked against the app

**Status:** OPEN
**Renumbered:** was Observation 1044 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 153, after its overnight run, at 62–72% full
**Skill:** New skill candidate: questions-page
**Type:** open-source
**Phase/Area:** putting questions to a non-technical owner

**Issue:** A page of nine questions was drawn from the night's notes, not from the app. A reviewer's edit added a false fact ("a member cannot save a chart") and the host published it unchecked. Pictures were reused from the walk and did not show the cases they sat beside. The owner said the questions were getting worse and the mistakes more, then added "clarity as well": the questions were also hard to follow.
**Suggested improvement:** A questions page is built by a fixed routine: each case pressed on the app and read in the code; one "today" picture of exactly that case and a drawing of the proposal; recommendations checked against the rulings; then the host re-reads every sentence against the app before publishing, and marks anything unconfirmed. A reviewer's edits are checked like the first draft. Late in a long chat, hand this to a fresh chat instead.
**Principle:** Every fact on a page put to a decision-maker is checked against the source at the time of writing, including the facts a reviewer added; notes and earlier reports are leads, not evidence.

### Observation 1421: A helper was refused its report file again — closed note 915 met again; the brief asks for a short hand-back and FACT lines

**Status:** OPEN
**Renumbered:** was Observation 1048 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 162 (logged by chat 166 at his word): four helpers in a row were told to write their report to a scratchpad file
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, "A helper's report"; every helper brief

**Issue:** Observation 915 (ACTIONED 20 Nov 26) already said a helper's write of its own report file is refused. A later handoff note advised the opposite (have the helper write its report to a scratchpad file), and on 24 Nov 26 four helpers were refused in a row; each pasted a long report into its hand-back, and saving each reader's report into the repo meant retyping it (about 2,500 tokens each). The rule was written down but a brief template still asked for a file.
**Suggested improvement:** Guard it in the brief template, not in prose: every helper brief ends with a fixed "Your hand-back" block — a final message of at most N words; every fact as a `FACT` line printed by a script the helper leaves in the repo (re-runnable by the host); the script's raw output saved by the script into the repo's scratch folder. Never "write your report to <file>". Astra alone writes its own report (`codex exec -o`).
**Principle:** When a delegate cannot persist a document, have it persist a re-runnable script whose output carries the facts, and keep its prose hand-back short; a rule that a template contradicts needs the template fixed.
- met again 28 Nov 26 (chat A217, the read of four on U2 rounds 4 + 5): all three Claude readers (a fresh Fable, a fresh Opus, the security reader) were refused `report.md` in the hand-back folder and in their own copy, though the brief named both; the host extracted each hand-back from its transcript by a small script (`subagents/agent-<id>.jsonl`, the SubagentHandback input), retyping nothing. Guard proposed again: the reader prompt template asks for the report as the final message only, never a report file.

### Observation 1422: The publishing tool reads only from the chat's own folder or scratchpad

**Status:** OPEN
**Renumbered:** was Observation 1049 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 162 (logged by chat 166 at his word): publishing the rebuilt questions page, which lives in another worktree
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** showing a mock-up or questions page to him as a published page

**Issue:** The page and its pictures sat in the worktree the chat worked in (not the chat's own session folder). The publish tool refused them: it reads only from the chat's own working folder or its scratchpad.
**Suggested improvement:** In the mock-up guide's publishing step: before publishing, copy the page and every picture it references into the scratchpad, keeping their relative paths, and publish from there with `files`; check each referenced path exists in the copy first.
**Principle:** A publishing tool's reach can be narrower than the shell's; stage what you publish inside the tool's own allowed folders first, and verify the staged copy is complete.

### Observation 1423: A question for him is established by a script that prints what the screen said, re-run by the host, before any recommendation is written

**Status:** OPEN
**Renumbered:** was Observation 1050 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 162 (logged by chat 166 at his word): the questions page rebuilt after round 1 carried facts nobody had checked
**Skill:** New skill candidate: questions-page
**Type:** open-source
**Phase/Area:** before a question and its recommendation are written

**Issue:** Facts behind questions (what a window says, which button saves, whether a case can happen at all) were taken from notes or a helper's prose; some were false (one question's case could not happen in today's app). Chat 162 rebuilt the page with helpers whose scripts print `FACT` lines of what the screen said, and the host re-ran each script before writing anything.
**Suggested improvement:** The questions-page routine (Observation 1420 (was 1044)) gains a fixed first step: each question's case is pressed by a script that prints `FACT` lines of the screen's own words and states; the host re-runs it and reads the output; only then is the question and its recommendation written. A question whose script was not re-run by the host does not go on the page.
**Principle:** Establish the facts of a decision from a reproducible observation the presenter has re-run, before drafting the recommendation, so the recommendation cannot shape the facts.

### Observation 1424: A handoff's opening line tests "this folder" for another chat's changes, but the job's folder is a different one

**Status:** OPEN
**Renumbered:** was Observation 1055 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 24 Nov 26
**Session context:** chat 171 opening from chat 166's handoff line for the guard-rail job (numbered past 1051–1053, seen on other open branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line — the clause that sends a continuing chat to a second worktree

**Issue:** The line said: if where you are shows changes you did not make, make a second worktree; otherwise work in the job's own folder. Every chat starts in the main folder, which held another chat's unsaved changes, so the clause fired by its letter — though the job's own folder, a separate worktree, had been released clean and no live chat worked in it. Followed literally it would have made a second full copy for nothing; the chat used the job's folder and named the difference to the owner.
**Suggested improvement:** In the opening-line template for a job that lives in its own worktree, the test names that folder: "if <the job's folder> has uncommitted changes or a live chat works in it, make a second worktree; otherwise work there". The starting folder is tested only where the job is to run in it.
**Principle:** A guard condition in a handoff must test the resource the next worker will actually use, not the place the worker happens to start.

### Observation 1425: A check that says "could not compare" — read the tool's own report for a skipped part before hunting the base

**Status:** OPEN
**Renumbered:** was Observation 1057 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 25 Nov 26
**Session context:** Chat 175's night — `main` brought into the guard rail's branch; GitHub's code check went red with "React Doctor could not read origin/main's side, so it compared nothing". (Numbered past 1056, which another open branch holds.)
**Skill:** New skill candidate: reading a red gate (or a section of `gates-and-deploy.md`'s traps)
**Type:** open-source
**Phase/Area:** After a gate goes red on a merge of the main branch

**Issue:** The message named the base branch, so the first suspects were the base (a shallow copy, a moved `main`, the raw-byte cause met on 20 Nov). The real cause was in the tool's own JSON report: one part of its check was skipped for a size limit (more than 5,000 code files), and the wrapper script rightly refused a report with a skipped part — but printed the same sentence for every way of not comparing. Twenty minutes went to the tool's source before the report's `skippedCheckReasons` was read.
**Suggested improvement:** In the wrapper script, print the skipped part's own reason when there is one, instead of the one sentence; in the gates guide's traps, a line: "compared nothing" → run the tool by hand with its JSON output and read the skipped checks and their reasons first. A count-based limit in a tool is measured against the project's growth when the tool is adopted (how many files now, how many a month).
**Principle:** When a wrapper reports one message for several failures, read the wrapped tool's raw report before reasoning from the message; and when adopting a tool, look for its hard limits and note how far the project is from each.

### Observation 1426: A questions page written beside a plan's fold drifted from the plan's own recommendations

**Status:** OPEN
**Renumbered:** was Observation 1074 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 25 Nov 26
**Session context:** chat 176 — folding his answers into a build plan while, in parallel, composing the next round of the questions page for him
**Skill:** New skill candidate: questions-page round (the guard rail's question pages)
**Type:** open-source
**Phase/Area:** composing the recommendations on a page of questions that a plan's switch points also answer

**Issue:** The host wrote the page's recommendations from the pressing results while a helper was rewriting the plan's switch-point table. Two blind readers then found the page and the plan recommending opposite answers on five questions (a held window, a hidden Tracker window, an Undo, who is told, unseen windows), and the plan building one of them as if already answered.
**Suggested improvement:** Before publishing a questions page, check each question against the plan's switch-point table (a code-to-code map: page code, plan code, the step it blocks), and either carry the plan's recommendation or change the plan in the same commit; the map goes into the plan.
**Principle:** When two documents both recommend an answer to the same open question, one of them must be derived from the other at publish time, or they drift and the reader answers one while the builder follows the other.

### Observation 1427: Parallel drawers drew one shared screen part two different ways

**Status:** OPEN
**Renumbered:** was Observation 1078 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 26 Nov 26
**Session context:** Chat 188, round 6 of a mock-up questions page: two drawer helpers ran in parallel (one for an admin page's postings, one for an "It's him" path), both ending on the same posting sheet. (Number taken past 1077, held on another branch.)
**Skill:** brainstorming (mockups-on-the-real-app), dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** briefing parallel helpers who draw overlapping parts

**Issue:** Each brief described the shared sheet in its own words; one drawer made its new "To" line a drop-down, the other a row of chips. Only the later words review caught it, and fixing it cost a second round of messages to both drawers (and one reversal when the reviewer's reason for the drop-down turned out better).
**Suggested improvement:** When two parallel briefs touch the same screen part, name ONE owner for that part in both briefs; the other drawer copies the owner's finished picture (or waits for it), and its brief says so. Add to the parallel-dispatch checklist: "list the parts more than one helper will draw; give each a single owner".
**Principle:** Parallel workers given overlapping scope diverge on the overlap; assign each shared piece a single owner up front rather than reconciling afterwards.

### Observation 1428: A caption written while a picture was being redrawn described the old picture

**Status:** OPEN
**Renumbered:** was Observation 1080 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 26 Nov 26
**Session context:** chat 191, the multi-squadron coordinator — four section mock-up pages built by helpers while drawers redrew pictures under the same file names (1079 is taken on another branch; numbered past it)
**Skill:** New skill candidate: mock-up page pipeline (draw → words review → page → page review → publish)
**Type:** open-source
**Phase/Area:** assembling a page from pictures that are still being changed

**Issue:** A drawer redrew a phone picture so a note no longer covered the buttons it named, under the same file name. The page reviewer, working at the same time, recut the picture and wrote a caption saying the note "lies over the form's own Cancel and Save" — true of the old picture, false of the new one. The host caught it only by opening the final picture before publishing.
**Suggested improvement:** In the pipeline, a picture redrawn after a page was built is listed by name to the page reviewer and the host; the host opens every such picture beside its caption as the last step before publishing. Prefer a new file name for a redraw that changes what the picture shows.
**Principle:** When an asset is replaced in place while other workers describe it, every description written in that window must be re-checked against the final asset; a changed meaning deserves a new name.

### Observation 1429: A chat started by another chat ran on the wrong model until it checked itself

**Status:** OPEN
**Renumbered:** was Observation 1084 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-26
**Session context:** Chat 194, section 1 (the guard rail) of the multi-squadron build, started by the coordinator chat. Numbered past 1083, the highest on every branch when written (other open branches write the log too).
**Skill:** session-handoff (and any brief that starts a side chat)
**Type:** open-source
**Phase/Area:** starting a side chat from a brief that names its model

**Issue:** The brief said "you are the latest Fable, high thinking, as orchestrator", but the chat it started ran on a different, weaker model. Nothing in the start step set the model, and nothing in the brief told the new chat to check which model it was. The new chat noticed only because its own system text names its model; it stopped before reading anything and asked, and the owner switched it by hand.
**Suggested improvement:** In the handoff / start-a-chat steps: (1) the starter passes the model in the call that starts the chat, where the call takes one; (2) every brief that names a model ends its first paragraph with "first check which model you are; if it differs from the one named here, say so and wait before reading or building anything".
**Principle:** A role assigned in words is not a setting. When a brief depends on which model or tool runs it, the started worker verifies that fact first, before spending anything, and the starter sets it mechanically where it can.
Met again 26 Nov 26: section chat S2 (chat 205) — started by the coordinator for the latest Fable, it came up on Opus; the brief's "first check which model you are" caught it before any work, and the coordinator switched it.

### Observation 1430: A helper's report held hostage by a shared lock it only needed for its last step

**Status:** OPEN
**Renumbered:** was Observation 1086 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-26
**Session context:** Chat 199, the multi-squadron build's section 2 orchestrator (Admin → Users); three Opus helpers started at once, each told to run `npm run build` under the checks lock at the end. (Numbered past 1085, the highest on any open branch.)
**Skill:** dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** Writing a helper's brief — the verification step

**Issue:** Another chat held the machine's one checks lock for the whole afternoon. Two builders had finished their work in ten minutes but sat for 35–45 minutes waiting for the lock before reporting, and a drawing helper whose whole run needed the lock produced no pictures. The orchestrator learned the work was done only by looking at the working tree itself.
**Suggested improvement:** In a brief, any step that needs a shared lock comes AFTER the report is written and handed back: "write the report and reply first; then try the locked check for at most N minutes and add its result as a last line, or say NOT RUN". A job that cannot start without the lock (a served build, a drawing run) checks the lock before anything else and returns at once if it is held, so the orchestrator can queue it instead of spending a helper on waiting.
**Principle:** A helper's findings should never queue behind a resource only its final check needs. Report first, then wait — and a job that needs the scarce resource from its first step tests for it before doing anything else.

### Observation 1431: Opening one picture loaded three whole rule files into the orchestrator's context

**Status:** OPEN
**Renumbered:** was Observation 1087 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-26
**Session context:** Chat 199, the same session; the orchestrator opened one approved drawing (a PNG under `raptor-port/docs/mock/`) with the Read tool to know the layout its builders would be held to.
**Skill:** New skill candidate: orchestrator-context-budget
**Type:** internal
**Phase/Area:** What an orchestrator reads itself and what it sends a helper to read

**Issue:** The one Read of a mock-up picture matched the `paths:` of the screen-design rulings, the scheduler rulings and the interface guide's loader, and all three were loaded whole — about 40,000 tokens, 7% of the window, for one picture. The scheduler's page was not needed for the job at all.
**Suggested improvement:** An orchestrating chat does not open drawings or source files itself when a helper will be held to them anyway: the builder's brief names the drawings, and the orchestrator reviews the diff and the helper's own account of each departure. Where it must look, it asks a helper to describe the picture, or looks only after the area's rules are already loaded for another reason. Worth checking whether the scheduler rulings' `paths:` should match `docs/mock/**` at all.
**Principle:** Path-triggered context is charged to whoever opens the file. A coordinator that only needs a conclusion about a file should have a worker open it.

### Observation 1432: An orchestrating chat that opens source files loads every area's rule pages and fills itself

**Status:** OPEN
**Renumbered:** was Observation 1088 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 26 Nov 26
**Session context:** chat 198, the Fable orchestrator of the multi-squadron guard rail (section S1): briefing Opus builders, reviewing their diffs, landing steps. Numbered past 1085–1087, which other open branches hold.
**Skill:** New skill candidate: orchestrating builders from one chat (subagent-driven-development is the nearest)
**Type:** open-source
**Phase/Area:** the orchestrator's review step; what the orchestrator reads itself

**Issue:** The orchestrator reviewed a builder's work by opening three new source files and two pictures with the Read tool. Each first read of a file in a new area loaded that area's whole rule page into the chat by itself (four pages, tens of thousands of tokens each), so the chat went from 43% to 74% full across one small step and one review, and had to hand off after landing a single pass. The same review done through `git diff` in the shell loads nothing.
**Suggested improvement:** In an orchestrator's brief and in the skill: the orchestrator reviews by `git diff` and by running tests, and reads a builder's report file — it opens a source file or a picture with the file tool only when the diff cannot answer, knowing each new area costs its rule page. Builders, whose context is spent once and thrown away, do the reading of source. Measure the chat's fullness after the first review, not at 80%.
**Principle:** Where reading a file has a side cost (rules, context or hooks that load with it), the long-lived coordinating context should take the cheapest view that answers its question, and leave the expensive reading to short-lived workers.

### Observation 1433: A test that waits before it checks cannot tell a write made at once from one made a beat late

**Status:** OPEN
**Renumbered:** was Observation 1135 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-26
**Session context:** Chat 204, the multi-squadron guard rail (S1), step K1b — the orchestrator's review of a builder's tests. Numbered past 1090, which another open branch holds.
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** Seeing a test fail first; tests of ordering ("written before the next step runs")

**Issue:** The rule under test was "a value still waiting is written BEFORE the mode ends", because the very next step changes which record a late write would land in. The builder's test called the closing function, awaited the page settling, then read the value. It passed with the new code taken out: the old code writes the same value on a zero-delay timer, and the wait let that timer run. The builder reported honestly that the test "could not fail first", but had no fix. The fix was one line: assert the value on the line right after the call, inside the same synchronous block, before any await or timer.
**Suggested improvement:** In the skill's section on watching a test fail, add: when the requirement is about ORDER or about "at once", the assertion must sit before any await, timer flush or settle helper; a test that settles first proves only the end state. And: "this test cannot fail first" is a finding about the test, to be resolved by asking what observable differs between old and new code at the earliest moment, never accepted as a pin.
**Principle:** To test that something happens before something else, observe it at the moment in between; an end-state check cannot fail for ordering.

### Observation 1434: A helper told to write its report to a file its tool refuses — and the host's "go round it" was itself refused

**Status:** OPEN
**Renumbered:** was Observation 1136 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 26 Nov 26
**Session context:** Multi-squadron build, section S2 (Admin → Users) — an orchestrator running builders and blind readers as helpers. Numbered past 1092, which another open branch holds.
**Skill:** dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** Writing a helper's brief — how its result comes back

**Issue:** Helpers were briefed to save their report as a Markdown file. Their file tool declined report files, so reports came back only as the final reply and the host retyped or saved them. The host then added "if the tool refuses, write the file by shell instead" to the next brief — and that launch was refused outright by the permission layer, as an instruction to go round a control. Four rounds of four readers each depended on these reports.
**Suggested improvement:** In the skill's section on what a helper returns, add: ask for the report AS THE FINAL REPLY (the host saves it), and for proofs or data as files of the kind the helper may write (test files, outputs) in a named hand-back folder; never brief a helper to bypass a refused write by another route — say "if your file tool declines, put the whole report in your reply".
**Principle:** Design a helper's hand-back around what its tools allow by default; an instruction to work around a refusal is itself likely to be refused, and costs the whole launch.

### Observation 1435: A check that could not run locally hid a file-shape finding until it could

**Status:** OPEN
**Renumbered:** was Observation 1094 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 26 Nov 26
**Session context:** Multi-squadron section 1 (the guard rail), chat 204: fixing three code-check findings named by the coordinator, the local run then reported 57 (numbered past 1092 and 1093, taken on other branches).
**Skill:** subagent-driven-development
**Type:** open-source
**Phase/Area:** The builder's brief — its list of checks; the orchestrator's review of a new file

**Issue:** A shared test-helper file was created as a component-type file (markup extension) holding only helper exports. The static code check reads such a file as a component file and reported one finding per export (54). No step had run that check, because it could not run in the working copy at the time and the remote run was read only for the three findings someone named, so the file's shape went through a build, a review and a merge unseen.
**Suggested improvement:** In the builder's brief template, list the static code check beside the tests and the build as a required check of every step, with "could not run" reported as NOT RUN and carried in the handoff as owed until it runs. In the orchestrator's review of any NEW file, ask what kind of file its extension declares and whether the checks treat that kind differently.
**Principle:** A check that cannot run is a debt to record and repay at the first chance, not a check passed; and a new file's type is a decision the linters read, so pick it by what the file exports.

### Observation 1436: A census test that counts call sites fails far from the change, so the step's re-run missed it

**Status:** OPEN
**Renumbered:** was Observation 1097 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-27
**Session context:** multi-squadron section 1 (the guard rail), step K5 — the view switch's door; numbered past 1095–1096 on other branches
**Skill:** subagent-driven-development
**Type:** open-source
**Phase/Area:** The builder's brief — its list of checks; the orchestrator's re-run of "the touched files"

**Issue:** The step added two calls of a role question to a store file. A test elsewhere counts, per file, how often each role question is asked, and fails on a count it does not list. Neither the builder's batches ("the touched and census files") nor the orchestrator's own re-run of the touched files included that test, because it lives in no file the step touched. It went red on the shared batch branch and another section found it.
**Suggested improvement:** In a builder's brief template, beside "the touched files", name the repo's census tests — the ones that read the source and count call sites or callers of a guarded function (here: the role-question readers, the settings readers, the roll-call) — as a standing batch of every step that adds or moves such a call. In the orchestrator's review, grep the diff for the guarded function names and run each census test that lists them.
**Principle:** A test that reads the source to count call sites belongs to the functions it counts, not to the file it sits in; choose re-runs by what the diff calls, not only by which files it touched.

### Observation 1437: A failing-first run must list which new tests PASSED on the old code, not just the count

**Status:** OPEN
**Renumbered:** was Observation 1098 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-27
**Session context:** Guard rail step K6 (bell and page door) — new tests seen failing first by the patch-file method
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** "Verify RED" — watching the new tests fail before the code

**Issue:** The red run on the old code reported "66 failed, 72 passed". The default reporter names only the failing tests, so the 72 looked like the older tests in the same files. Comparing against a verbose green run showed 22 new tests had passed on the old code. Nine were named pins or controls, but 13 were not named so: they proved behaviour the old code already had. They would have been reported as "seen failing first".
**Suggested improvement:** In "Verify RED", add: run the red pass with a reporter that names every test (or diff the red failures against a verbose green list), and for each new test that passed on the old code either name it a pin/control in its title or rewrite it until it fails for the missing behaviour.
**Principle:** A red count is not evidence per test; only a per-test list shows which new tests actually guard the change.

### Observation 1438: Question cards for a non-technical owner — draft in the short shape first

**Status:** OPEN
**Renumbered:** was Observation 1104 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 27 Nov 26
**Session context:** the multi-squadron coordinator putting a round of questions on the one questions page (numbered past 1103 on another branch)
**Skill:** New skill candidate: owner-question-cards
**Type:** open-source
**Phase/Area:** writing decision questions for a non-technical decision-maker

**Issue:** a long "how it will look" card — today-versus-later pairs, who-may-edit detail, the agent's readings — lost the owner completely; he restated the whole point in three lines himself. Cut to one example, what each screen shows, one decision and one-line choices, every card was answered within minutes, and he asked for that shape every time.
**Suggested improvement:** a short skill or checklist for question pages: title = the question; one named example with roles in brackets; what he sees (at most two pictures); A (recommended) and B, one line each; internals only when they ARE the choice; a self-test "could he say it back in three lines?" before publishing; a writer helper's brief carries the shape.
**Principle:** a decision-maker answers what he can restate; detail that is not the choice belongs in the record, not the question.

### Observation 1439: An orchestrator's "reading" that narrows a ruling is caught only by the plan's red team

**Status:** OPEN
**Renumbered:** was Observation 1107 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 28 Nov 26
**Session context:** chat A212 (S2), writing the decisions on a planner's open points at the head of three builder's briefs; numbered past 1105–1106 on other open branches.
**Skill:** brainstorming (plan review) / New skill candidate: orchestrator-decisions
**Type:** open-source
**Phase/Area:** deciding a planner's open points before a build

**Issue:** two of the orchestrator's own decisions (keep a form open in a case the ruling says closes; stay silent where the ruling says a note shows) were labelled "the agent's reading" and would have been built; both blind red-team readers flagged them independently as narrowing the owner's ruling. A third decision broke the save gate's own day check (a blocker) and was caught the same way.
**Suggested improvement:** before writing any decision on an open point, read the ruling's full row and test each decision against its literal words: an exception the ruling does not name is either built as ruled or put to the owner — never decided and labelled a reading; and a decision that changes what a saved record carries is checked against the gate's own checks before it is written.
**Principle:** a label ("reading") does not make a departure from a rule safe; decisions on open points get the same blind read as the plan itself, and a decision's cheapest check is the rule's literal text.

### Observation 1440: A blind reader's copy cut from a lean working copy — export the index, not the commit; and a long test list by filters

**Status:** OPEN
**Renumbered:** was Observation 1111 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 28 Nov 26
**Session context:** Chat A212 (S2, Admin → Users across squadrons): four blind reading copies of U2's second fix round, and the host's own test run of 230 files. (Numbered past 1108–1110, taken on other open branches.)
**Skill:** New skill candidate: blind-read copies (the four-reader code read's set-up); also `raptor-port/docs/walk-scripts.md` / `gates-and-deploy.md` for the test-list trap
**Type:** internal
**Phase/Area:** Making the readers' copies; the host's re-run of a fix round

**Issue:** (1) `git archive <sha> | tar -x` from a lean working copy exports the WHOLE commit — every walk picture the lean copy leaves out — 9 GB and more than ten minutes for the first of four copies, the pipe's two processes outliving the stopped command for a while (a removal of the half-made folder failed "Directory not empty" until they ended). An exclude for one picture folder was not enough: the pictures sit in several folders. (2) `npx vitest run $(git ls-files …)` with 230 files failed at once with "The command line is too long" (Windows), and the script went on to the build, so the log's tail looked green until the vitest exit line was read.
**Suggested improvement:** For a reading copy from a lean worktree at a clean HEAD: `git checkout-index -a --prefix=<copy>/` (it skips what the lean copy leaves out; four copies in about two minutes), after checking HEAD is the commit to read and the tree is clean; then blank the builder's HANDOFF block, remove its report and briefs, add the patches and the brief, and link `node_modules` as a junction. For a long test list: give vitest path FILTERS (`npx vitest run msq- guard src/undo/ …`), never an expanded file list; and a check script tests each step's own exit before going on. Both belong in a short "reading copies" section the four-reader read points to.
**Principle:** Export from the same view of the tree you work in, not from the full history; and a list that grows with the project is passed as a pattern, never as arguments.

### Observation 1441: A security answer given from memory while the rule to read first named only "the database step"

**Status:** OPEN
**Renumbered:** was Observation 1151 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Renumbered:** 1115 → 1151 when main was brought into S2 (2 Dec 26, chat 232) — main had used 1115 first.
**Date:** 29 Nov 26
**Session context:** chat A217, U2's twelfth round of reads; whether console-only roads should keep blocking a merge (numbered past 1114, the highest on other branches)
**Skill:** New skill candidate: a pre-answer read for platform and security claims
**Type:** open-source
**Phase/Area:** answering a question that rests on how the target platform enforces rights

**Issue:** Asked whether code typed into the browser could be stopped, the agent said the server would check every save at the database step. The project's records said the opposite (the database gives everyone one basic access; the app's own roles are the only lock). A rule did say to open that section before answering about the database step, but the question was framed as "security", so it never fired; the owner caught it.
**Suggested improvement:** Name the subjects, not only the step, in the trigger of a read-first rule (security, access, who enforces), and before any claim about what a platform will enforce, quote the record that says so in the answer. Done here by his D2956.
**Principle:** A read-first trigger keyed to a project phase misses questions that reach the same facts under another name; key it to the subjects, and make a claim about enforcement cite its source.

### Observation 1442: A designer read a "not a finding" rule as a ban on setting up the walk

**Status:** OPEN
**Renumbered:** was Observation 1123 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 29 Nov 26
**Session context:** chat 218, the FULL bug check of D2826 (Admin → Users' add form at a person's own midnight move); numbered past 1122, the highest on any open branch
**Skill:** New skill candidate: scenario-design brief (the bug-check order §4, "before a brief leaves")
**Type:** open-source
**Phase/Area:** the scenario designer's brief, its "not findings" list

**Issue:** The brief told both blind designers that a road needing code typed into the browser's developer tools is not a finding. One designer read it as forbidding the walk to plant a fixture the app has no control for (a person's move between squadrons), and marked 13 of its 36 scenarios unwalkable. The other designer planted the fixture, as earlier drawings had done. The host had to rule between them.
**Suggested improvement:** Every designer's and walker's brief that lists what is not a finding adds one line: "this governs which roads count as findings, not how a walk sets up a state the app has no control for; such a fixture is planted, said so on the sheet, and any fault on it is re-checked against the real door".
**Principle:** A rule scoped to judging results must say it is not a rule about test set-up, or a careful reader will apply it to both.

### Observation 1443: A resumed helper's first hand-back can be its old report

**Status:** OPEN
**Renumbered:** was Observation 1126 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 29 Nov 26
**Session context:** chat 218, D2826's fix rounds; numbered past 1125, the highest on any open branch
**Skill:** subagent-driven-development
**Type:** open-source
**Phase/Area:** continuing a finished helper with a new job

**Issue:** A builder that had finished round 1 was sent round 2 by message. Its next hand-back was the round-1 report word for word, and no file had changed, so the host read it as the new job not taken, stopped the helper and started a fresh one. The stopped helper's last line showed it had in fact begun round 2.
**Suggested improvement:** After continuing a helper, judge its progress by the files and its own new lines, not by the first hand-back; or give a second job to a fresh helper with a written brief from the start, so there is no ambiguity.
**Principle:** A repeated report from a resumed worker is not evidence that the new instruction was refused; check what it actually did before replacing it.

### Observation 1444: A handoff that points at a session's side-notes folder loses it when that session closes

**Status:** OPEN
**Renumbered:** was Observation 1127 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 29 Nov 26
**Session context:** chat 219 picking up D2826's FULL check from chat 218's handoff block
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** what the handoff block names as the next chat's inputs

**Issue:** Chat 218's block named its readers' brief and proof tests by a path in its own session's side-notes folder (`side-session-notes/local_<id>/a218/…`). By the time chat 219 opened, that folder was gone — the app had cleared it with the session. The brief survived only because copies of it sat inside the readers' working folders on D:, and the Astra run script only in an old scratchpad. Nothing in the block warned that the path was perishable.
**Suggested improvement:** in the session-handoff skill, at the step that writes the block: every input the next chat needs (a brief, a script, a proof) is committed into the repo first — a brief under `docs/superpowers/briefs/`, a script under `scripts/` — and the block names the repo path; a side-notes or scratchpad path may be named only as a second copy, marked "may be gone".
**Principle:** a handoff may point only at what outlives the session that wrote it; per-session folders are scratch, however permanent their names look.

### Observation 1445: "Tell chat X" in a handoff, by its session id, cannot be done once X is closed

**Status:** OPEN
**Renumbered:** was Observation 1129 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 29 Nov 26
**Session context:** chat 222 (S2) — D2826 merged into the batch; the handoff said "tell A215 (local_…)" (1128 is taken on another branch; numbered past it)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the "who to tell" lines of a handoff block

**Issue:** the handoff told the next chat to message another chat by its session id, copied from an earlier block. When the time came, that chat was not live (`ListAgents` did not list it), and a session id read from a file may not be used as an address. The telling had to be written into the repo instead, in this branch's block (and the batch fast-forwarded to carry it), and the user told.
**Suggested improvement:** in session-handoff's checklist, every "tell <chat>" line names the fallback beside the id: "if not live, write the telling into <the file the other chat reads first> and say so in the report"; and the next chat checks `ListAgents` before relying on the id.
**Principle:** a message to another agent is only as durable as that agent; anything another chat must know also lives where that chat will read it, so the telling never depends on both being awake at once.

### Observation 1446: A builder told "do not build" skipped the type check, and the host's build broke on its test (Observation 941 met again)

**Status:** OPEN
**Renumbered:** was Observation 1133 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 30 Nov 26
**Session context:** chat 223, the night of 30 Nov 26 — S2 step U3's fix round 1, built by a fresh Fable helper whose brief forbade `npm run build` (the host builds under the checks lock); numbered past 1132, held on another open branch
**Skill:** test-driven-development (Verify GREEN, the Confirm list — where 941 was actioned)
**Type:** open-source
**Phase/Area:** the builder brief's "how" section, when the host keeps the build for itself

**Issue:** The brief said "do not build" so the host could run the build under the checks lock. The helper read that as no type check at all (it knew the no-output check is hollow here) and handed back green tests; the host's build then failed on one new test's list typed too narrowly, a fifteen-minute gate run spent. 941's lesson is in the skill, but a brief's ban on the build silently overrode it.
**Suggested improvement:** Every builder brief that withholds the build says, in the same line, "type-check your changed files with `npx tsc -b` before you hand back" (or the project's real type check) — an unconditional line in the brief template, not a judgement the helper makes.
**Principle:** A ban on a heavy step must name the light step that still runs in its place, or the helper drops both.

### Observation 1447: Bringing main into a long branch — renumber first, and a merge may not move a size limit

**Status:** OPEN
**Renumbered:** was Observation 1137 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-11-30
**Session context:** chat 225 bringing main (347 commits) into the multi-squadron batch ([MSQ-BATCH-BRING-MAIN]); numbered past every branch's highest (1136)
**Skill:** New skill candidate: bring-main-into-a-long-branch
**Type:** open-source
**Phase/Area:** the order of a big merge's settle steps

**Issue:** The merge stopped on 19 files and the rulings tool then refused on three rulings numbered on both sides. It reads git's own copies, so renumbering in the half-made merge could not work: the merge was aborted, the branch's own three renumbered in a commit of their own, and the merge made again (the settling, written as scripts, re-ran in seconds). Then the document check refused a size limit changed inside the merge (a merge that touches code may only take one side's value for each limit), so the raise moved to a docs-only commit after it. Last, a check main had gained since the branch last took it in (reading phrases in code comments) failed 34 of the branch's old comments, found only once the merge was committed and the base moved.
**Suggested improvement:** A short skill or checklist for a long branch's bring-in, in order: (1) a dry run of the rulings tool against main for number clashes, and renumber on the branch first; (2) every settle step as a re-runnable script; (3) each limit at one side's value in the merge, the raise in the next docs-only commit; (4) commit the merge locally and run the document check against the new base before pushing, for checks main gained meanwhile.
**Principle:** In a merge across a long gap, settle what changes identities (numbers, ids) on the branch before merging, keep each settle step re-runnable, and judge the result against the new base, not the old one.
- Met again 1 Dec 26 (chat 228, the next bring-in, 24 commits): main moved by 2 commits during the ~40 minutes of settling and checking, so the pushed tip clashed with main and GitHub ran no checks — seen only because the pull request read CONFLICTING. A second, small bring-in and a second limit raise followed, and the tip already sent to the waiting chat had to be corrected. Guard: (5) just before the push, `git fetch origin main` and require `git rev-list --count HEAD..origin/main` to be 0; if not, bring the new commits in first; only then send the tip to the chats waiting on it.

### Observation 1448: A wait loop that greps a helper's transcript for its hand-back tool's name fires on the reminder that names it

**Status:** OPEN
**Renumbered:** was Observation 1139 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 1 Dec 26
**Session context:** Chat 226's unattended night (S2 U4's FULL check): the host waited inside its turn on background helpers by grepping each helper's transcript file for the hand-back tool's name.
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2 — waiting on a background helper inside the turn

**Issue:** The first wait loop matched the bare tool name, which also appears in the system reminder every helper receives ("Your final report is delivered through …"), so it reported a helper finished while it was still working; the host then tried to extract a report that did not exist yet. (Numbered past 1138, seen on another branch.)
**Suggested improvement:** In Part 2's waiting line, say: wait on the helper's actual call — the tool-use record with that name (`"type":"tool_use",…,"name":"<tool>"`), never the bare name — and check the extracted reply carries a token from the brief's last section before saving it.
**Principle:** A completion signal searched for as text must be matched in the shape only the completing event writes, never by a word the instructions to the worker also contain.

### Observation 1449: A reach test that brings a control into view can hide a clipping fault

**Status:** OPEN
**Renumbered:** was Observation 1145 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 1 Dec 26
**Session context:** Chat 230 (S2) fixing [MSQ-S2-FILTER-CLIPPED] red first — Admin → Users' Filter panel cut off by its card's hiding frame on a short page. (Numbered past 1140–1141, held on other open branches.)
**Skill:** New skill candidate: browser tests that a control can be reached
**Type:** open-source
**Phase/Area:** writing the failing test before a layout fix

**Issue:** The first draft of the red test called `scrollIntoView()` on each tick before checking it was the element under its own centre, and used the test runner's own click. Both scroll the nearest scrollable ancestor — including a box set to hide what overflows, which a person cannot scroll — so the cut-off ticks were scrolled into sight and the test passed on the broken screen. A picture taken in the same test showed the panel cut off.
**Suggested improvement:** In any test of "can this be pressed / is this in reach", never bring the target into view by script or by the runner's auto-scrolling click: check hit-testing at its drawn place (`elementFromPoint` at its centre) and press with a mouse at its coordinates; and take one picture before trusting a test that passes before the fix.
**Principle:** A reach test must not do what the user cannot: anything that scrolls, focuses or resizes on the test's behalf can repair the very fault it is looking for. A "red-first" test that comes up green is a reason to look at the screen, not to move on.

### Observation 1450: A questions page does not follow him to his other account

**Status:** OPEN
**Renumbered:** was Observation 1143 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 1 Dec 26
**Session context:** Chat 230 (S2), putting U5's cards 56–61 on "the one questions page" named in the handoff. After his switch to his next account (D3002), the page (made on the other account) could not be read or updated; a new page was started.
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** the handoff block's links to Artifact pages

**Issue:** The handoff named the questions page by its link alone. On the new account the link opens nothing for the agent (not found), so the next chat cannot carry the page on; its source was not in the repo either.
**Suggested improvement:** When a handoff names an Artifact page that later chats must update, it also says which account published it and keeps the page's source file in the repo (`docs/mock/<date>-…/page/`), so a chat on the other account republishes from the source as a new page and says so.
**Principle:** A link is only a pointer for the account that owns it; anything a later session must edit needs its source in the repository.

### Observation 1451: A commit sent beside the edit it depends on went ahead when the edit failed

**Status:** OPEN
**Renumbered:** was Observation 1148 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 1 Dec 26
**Session context:** S2 chat 232, U5's Pass D — the host corrected one backlog line and committed the pass (numbered past 1147, the highest on any branch)
**Skill:** New skill candidate: host-commit-discipline
**Type:** open-source
**Phase/Area:** committing a helper's work after the host's own correction

**Issue:** The host sent an Edit (correcting a wrong line in the backlog) and the commit-and-push command in the same batch of parallel tool calls. The Edit was refused (the file had not been read in that session), the commit ran anyway and pushed the uncorrected line, with a commit message saying it had been corrected. A second commit fixed it.
**Suggested improvement:** Never send a commit in the same parallel batch as an edit it depends on: edit, see it succeed, then commit; or have the commit step check for the corrected text first (`grep -q` the new line, else stop). A commit message never claims a correction the diff has not been checked to hold.
**Principle:** Parallel tool calls do not stop on one another's failure; any step whose correctness depends on another step's success must run after it, not beside it.

### Observation 1452: A drafted question card recommended against the owner's own newest ruling, with a straw other choice

**Status:** OPEN
**Renumbered:** was Observation 1153 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-03
**Session context:** chat 235, U6 on Admin → Users — four question cards (70–73) drawn by an Opus helper, reviewed by a fresh Fable (1152 is taken on another branch; numbered past it)
**Skill:** New skill candidate: question-cards (drafting a card for the owner)
**Type:** open-source
**Phase/Area:** drafting the choices and the recommendation

**Issue:** card 72's draft recommended keeping a count the owner had ruled the day before should change on a sibling page, and drew the other choice in a form nobody would pick (the new count with an unmarked list beneath). The fresh reviewer caught both; the coordinator turned the recommendation. A card also stated a page "says 9" when the app still showed 10.
**Suggested improvement:** a card-drafting checklist with three checks before review: (1) the recommendation is checked against the owner's newest ruling on the same subject and says how it agrees or departs; (2) every other choice is the best version of that choice, one a person could reasonably pick; (3) every "today it shows" claim is read off the running app, and every "will show" is labelled as planned.
**Principle:** A choice put to a decision-maker is only fair if each option is drawn at its strongest and the recommendation is tested against what they most recently decided.

### Observation 1453: A fix to a "changed while open" guard bred a fault in each of the next two rounds until it was reshaped

**Status:** OPEN
**Renumbered:** was Observation 1175 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-03
**Session context:** U6's FULL check (chat 235): five fix rounds, each read by four blind seats; numbered past 1156 on another open branch
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** fixing a finding a reader proved — when to patch, when to reshape

**Issue:** A guard that counts changes to a record while a form is open was patched three times in a row (values only → change count → "first save" exception → its Undo slipped). Each patch re-derived, by hand inside a screen's model, a rule the store already owned ("no stored row means the seeded list"); each round's readers found the mirror case of the last patch. Only when the fix was reshaped to read the record through the store's own reader, command by command, did all four readers come back clean.
**Suggested improvement:** In "Phase 4 / fix", add: when a reader's finding is the mirror or sibling of a case the previous fix handled, stop patching — find the owner of the rule the fix re-derives and read through it; the second consecutive finding in one function is the trigger, not the third.
**Principle:** A fix that re-implements a rule owned elsewhere will keep missing that rule's other branches; route the fix through the rule's owner instead of copying the rule.

### Observation 1454: A merge left git's clash marks inside a searched rulings file, and every check passed it to main

**Status:** OPEN
**Renumbered:** was Observation 1159 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-03
**Session context:** Chat 238 bringing `main` into the multi-squadron batch (records merge).
**Skill:** New skill candidate: records-merge guard (the document check, `npm run docsize`, and `records-merge.mjs`)
**Type:** open-source
**Phase/Area:** After a merge is settled, before it is committed; the always-run document check.

**Issue:** `main` carried `<<<<<<< HEAD` / `=======` / `>>>>>>> origin/main` lines inside `.claude/decisions-full/design.md` round two rulings (D3071 and D3067), left by a merge of 2 Dec 26 that settled the other record files by hand. The document check, the rulings merge and the pull request's checks all passed it, because none of them looks for clash marks in a file git no longer lists as unmerged. It surfaced only when the next merge's rulings step printed the marks as "lines the other side changed". A searched file is read rarely, so a half-merged ruling there can sit unseen for weeks, and a reader grepping a row gets two versions with no sign which is live.
**Suggested improvement:** Add one check to the document check (and to the end of `records-merge.mjs`): fail on any line that is exactly `=======` or starts with `<<<<<<< ` or `>>>>>>> ` in every tracked Markdown, script and source file, naming file and line. Cheap, no judgement, and it catches a hand-settled file the chat forgot to clean.
**Principle:** A guard that trusts "git says nothing is unmerged" misses what a person resolved by hand and staged with the marks still in; check the content for the marks themselves, everywhere, on every run.

### Observation 1455: A words review passed nine question cards; a sense read then found only four or five were his to decide

**Status:** OPEN
**Renumbered:** was Observation 1195 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-03
**Session context:** Chat 238, multi-squadron S2, cards 75-83 of the questions page (Admin, Users). Numbered past 1160 and 1161, held by another open branch.
**Skill:** New skill candidate: question-card screen (before a card goes on the questions page)
**Type:** open-source
**Phase/Area:** Drafting questions for a non-technical owner; the review step before publishing.

**Issue:** The cards had a wording review that rewrote them clearly, then went out. When the owner asked whether they made sense, a fresh reader asked of each "is this really his decision?" and found three were the builder's call (one already settled by an earlier ruling, one with no real other side, one about a phone size nobody uses), two were one question asked from two sides, and one card's closing paragraph took back its own title. A wording review checks how a card reads, not whether it should exist.
**Suggested improvement:** Before any card is drafted, screen each candidate with four questions, written in the card's reviewer notes: (1) is it a product choice with two real sides? (2) does an existing ruling already answer it? (3) does it share a cause with another card, so they merge? (4) does any line of it contradict its title? Only then the wording review. The sense read and the wording review can be one fresh reader with both briefs.
**Principle:** Polishing a question's words does not test whether the question should be asked; screen for "whose decision, already answered, same as another" before spending a reader on wording.

### Observation 1456: A card's words rested on a fact the walk script recorded but no picture showed

**Status:** OPEN
**Renumbered:** was Observation 1164 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-03
**Session context:** Chat 238, card 78 of the questions page (Admin, Users). Numbered past 1163, held by another open branch.
**Skill:** New skill candidate: question-card screen (with Observation 1455 (was 1195))
**Type:** open-source
**Phase/Area:** Making a card's pictures; the check before a card or an answer goes to the owner.

**Issue:** The card said an Undo took back an earlier change, and the chat told the owner the note on screen read "Undid: ...". That text came from the script's recorded facts. The card's picture after Undo was cut off above the passing note, so the only note the owner could see was the later Save refusal, and the story did not hold together for him. He said the pictures are sometimes not careful in telling the story.
**Suggested improvement:** For every card, list each claim of the form "he sees X" and point to the picture that shows X. A passing note is shot while it shows, and the crop is checked to hold it. Any claim with no picture is either shown or removed. Run this list at the reader's check too: "open each picture; tick each seen-claim against it".
**Principle:** A record in a facts file is not evidence to a reader who sees only the pictures; every on-screen claim made to a person needs the picture that shows it, checked claim by claim.

### Observation 1457: A build-and-check opening line cannot fit one chat when the always-loaded rules fill half of it

**Status:** OPEN
**Renumbered:** was Observation 1166 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 3 Dec 26
**Session context:** chat 242 — build two backlog items (a posting guard, three Admin → Users card answers) "then check them", one opening line (1165 is another branch's).
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** Step 4, "Work that spans chats" — sizing the next slice in the opening line

**Issue:** The opening line asked one chat to build both items and run their FULL check. The rule files and area pages loaded by the first reads took the chat to 52% before any building; with the build split across two helpers it reached about three quarters with the walk and code reads still ahead, so the check had to move to another chat mid-job. The checklist step 3 asks for this split at the check, but the outgoing chat writing the line had not applied it.
**Suggested improvement:** In "Work that spans chats", when the next job is a build plus a FULL check, the opening line names the slice that fits (build, tier, scenario design) and says the walk and reads go to the chat after, measured against the start-up load the last chat of that area reported.
**Principle:** Size a handed-off job against what the new session has left after its fixed start-up load, not against the job alone; say the split in the hand-off rather than letting the session discover it mid-way.

### Observation 1458: The bug-check checklist's lesson list stops at 33 while the order's §7.11 runs to 54

**Status:** OPEN
**Renumbered:** was Observation 1196 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-04
**Session context:** Chat 244 — the FULL check of S2's card answers and the posting guard; sizing the walk by the checklist's step 10 ("Go through every lesson below")
**Skill:** New skill candidate: bug-check checklist upkeep (internal guide `raptor-port/docs/bug-check-checklist.md`)
**Type:** internal
**Phase/Area:** The checklist's "The lessons of §7.11" list; step 10 and the walkers' briefs that read it

**Issue:** Met again after Observation 919 (closed: its check was filed as `[CHECK-TOOLS-HARDEN]` (w), not yet built). The order's §7.11 now holds 54 numbered lessons; the checklist's one-line list holds 1–33 (with 23b). Step 10 tells the sizer to go through "every lesson below", so a host following the checklist alone never sees lessons 34–54 — both scenario designers this time cited lessons up to 54 by reading §7.11 itself, and the walk brief had to tell walkers to open §7.11 for any lesson past 33.
**Suggested improvement:** Build `[CHECK-TOOLS-HARDEN]` (w) now — the document check fails when the checklist's lesson numbers differ from §7.11's — and bring the checklist's list up to 54 in the same change; until then, step 10 says "every lesson of §7.11 (the list below may lag — count §7.11)".
**Principle:** A short-form list that mirrors a longer authoritative list drifts as soon as writers append to the long one; either generate the short form, or make a check fail on any difference.

### Observation 1459: A test added for a break no test caught was never added to that break's list, so the re-run still said NOT CAUGHT

**Status:** OPEN
**Renumbered:** was Observation 1172 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-05
**Session context:** chat 246, the FULL check of S2's card answers and the posting guard — re-running breaks 3, 4, 7 to prove chat 244's three new tests red (numbered past 1171, the highest on any open branch)
**Skill:** New skill candidate: break-test lists (the bug-check order §8.4, `scripts/handpass/breaks.mjs`)
**Type:** open-source
**Phase/Area:** writing the test for a break that was not caught

**Issue:** break 3 named two test files; its new test went into a third file, never added to the break's `tests` list. The re-run ran only the two old files and printed NOT CAUGHT again, which reads as "the new test does not catch it". Adding the file made it CAUGHT at once.
**Suggested improvement:** in the break-test step, after a not-caught break gets its test: add that test's file to the break's `tests` list in the same change, and have `breaks.mjs` warn when a break's list names no file changed since the list was written.
**Principle:** a test written for a check only counts once the check runs it — wire the new test into the check that missed, in the same change, before re-running it.

### Observation 1460: a finding "confirmed by cause" without its own run carried the wrong cause

**Status:** OPEN
**Renumbered:** was Observation 1197 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat 248, S2 card answers' FULL check — fixing the walk's F-1 (c) and F-2 (numbered past 1173, taken on another branch)
**Skill:** New skill candidate: bug-check order (§7 reproduce before fixing)
**Type:** open-source
**Phase/Area:** reproducing findings before the fix

**Issue:** the previous chat marked one shape of a finding "CONFIRMED by cause — not re-run", reasoning it shared the cause of two shapes it had reproduced. Run, it had a different cause (an earlier action's scroll events arriving a frame late inside the new action), which the shared-cause fix would not have closed. A second finding reproduced only 3 times in 4 on the same build, and a hand-written probe passed 3 of 3 until the presses were made back to back.
**Suggested improvement:** in the order's reproduce step: a shape is confirmed only by its own run; a timing-sensitive finding is run at least four times and the count reported ("3 of 4"); the fix's check runs the same count.
**Principle:** a cause inferred from a sibling case is a hypothesis; timing faults need repeated runs, and a probe that passes may only have missed the timing.

### Observation 1461: A change was called checked while its pull request clashed with main, so the full suite never ran

**Status:** OPEN
**Renumbered:** was Observation 1176 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-05
**Session context:** chat 248's night, bringing main into the multi-squadron batch (PR 826); the batch's first full GitHub run in two days
**Skill:** New skill candidate: bring-main-into-a-long-branch (with Observation 1447 (was 1137))
**Type:** open-source
**Phase/Area:** the gates step of a build that rides another branch's pull request

**Issue:** A build that changed a rule (a posting now refused without an outcome) brought 70 test cases in line by a file search and ran on the PC only the files it had touched; its own branch had no pull request and rode one that read CONFLICTING with main, which runs none of its checks. Six more cases, reaching the refused path through other set-ups, stayed broken for two days and showed only when main was brought in and the full run finally started. Every report in between said "gates green", meaning the touched files.
**Suggested improvement:** In the checks step: when the pull request that carries a change is CONFLICTING or the branch has none, the full unit suite runs on the PC under the lock before the work is called checked, or the report says plainly "full suite NOT RUN — the pull request runs no checks". For a change that makes a path refuse, search the tests for every call of the refusing door with the refused value, not only the files the build touched.
**Principle:** A green report is only as wide as the run behind it: when the remote full check cannot run, the local run must be the full one, or the report names what was not run.

### Observation 1462: A walk check that read state through a hook the built app does not expose passed on null

**Status:** OPEN
**Renumbered:** was Observation 1178 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat 253, the WALK of his D3225 (a question card closes on a press off it); number past 1177, held on another branch
**Skill:** New skill candidate: walk-script writing (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** a walk script's state reads and assertions

**Issue:** The walk copied an older script's reader of the Leave War posting (`window.__lw.getState()`), which the production build does not expose. Every read returned null, and the checks "nothing saved" compared null with null — so three Leave War cards were reported PASS on a claim nothing had measured. Only reading the raw saw-values in the log showed it.
**Suggested improvement:** In walk-scripts.md, a rule: every state read a check rests on asserts it read something (non-null, the expected shape) before it is compared, and a reader is proved once against a state that differs (before / after a real change) before the walk relies on it; prefer reading what the screen shows over a debug hook.
**Principle:** A comparison between two failed reads is always equal; a check must first prove its probe can see, or its PASS is empty.
met again 4 Dec 26 (chat 256, the same walk's re-walk): the reader fixed in `off-walk.mjs` (the posting read from the saved profile row, a premise check that it reads something); the older `scripts/handpass/ask-walk.mjs` — the card build's own walk — carries the same hollow reader, so its Leave War "nothing saved" checks never measured either. Guard proposed: walk-scripts.md's rule above, and a grep for `window.__` readers in a walk script before it runs.

### Observation 1463: A walk check that accepted either outcome hid the fault a code reader then found

**Status:** OPEN
**Renumbered:** was Observation 1180 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 256, the MUST cases of his D3225's walk; number past 1179, held on another branch
**Skill:** New skill candidate: walk-script writing (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a scenario's assertion

**Issue:** The scenario said "record it" for a double press on the control that raises a question card, and the walk's check accepted "the card ends gone or up" as long as nothing was deleted. On a desktop it ended gone — the card flashed and vanished, so a double-clicked Delete looked like it did nothing. The fresh code reader found exactly that as a fault an hour later; the walk had seen it and passed it.
**Suggested improvement:** In walk-scripts.md: a scenario marked "record it" still states the outcome a person would expect, and the check asserts that; where the right outcome is genuinely unknown, the walk logs it as an OPEN question with its picture, never a PASS.
**Principle:** A check that passes on every outcome is a recording, not a test — label it so, or decide what right looks like first.

### Observation 1464: A walk check written for a fix is run on the build before the fix first

**Status:** OPEN
**Renumbered:** was Observation 1186 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** Chat 260, the re-walk of three fixes to the question card's "a press off it is its Cancel" (first written as 1183, which `claude/plan-banner-241` had taken; 1184–1185 taken on `docs-pictures-234` and `db-limits-ruling-242` meanwhile — renumbered past them; all three were pushed after this entry's first number was checked free)
**Skill:** New skill candidate: walk scripts (`raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** writing a check for a fault a code read found

**Issue:** Three new browser checks were written for faults the unit tests had pinned. Run first on the build BEFORE the fixes, they failed as they should — proof they measure — but one of them also failed for the wrong reason: it compared the saved record with the value read at the script's start, and an earlier step on the faulty build had already changed it, so it would have failed (or passed) whatever the step under test did.
**Suggested improvement:** In walk-scripts.md: a check written for a fix runs once on the build before the fix and must fail there, for the reason named, before its pass on the fixed build counts; each step of a multi-step case compares against the state read just before that step, not the case's start.
**Principle:** A check is evidence only once it has been seen to fail on the fault; and a step's baseline is the moment before the step, or an earlier failure poisons every check after it.

### Observation 1465: Two walk libraries read different settings, and the wrong one runs a stale build without a word

**Status:** OPEN
**Renumbered:** was Observation 1187 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** Chat 260, a batch of re-walks on a new frozen build (numbered past 1186, see there)
**Skill:** New skill candidate: walk scripts (`raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** running a set of walk scripts on one build

**Issue:** Three walk scripts were run in one background command with the build named by WALK_DIR. Two used a library that reads WALK_DIR; the third used an older library that reads F_DIST, F_BUNDLE and F_OUT and has a default for each. It ran happily on an old build from another job and wrote its pictures into that job's walk folder; its bundle check passed because the default bundle matched the default build. Caught only by reading the log's first line.
**Suggested improvement:** In walk-scripts.md and in each walk library: no default build — a library refuses to start without its build named (and says which variable), and prints the build and output folder as its first line; a batch's command names every variable each script reads.
**Principle:** A default that silently points at some other run's inputs turns a mistake into a plausible result; refuse instead.

### Observation 1466: After a fix cascade, the reshape's plan was proven by a trial before its readers saw it — one round settled it

**Status:** OPEN
**Renumbered:** was Observation 1220 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 266 — the question card's press-off mechanism, where three rounds of code reads had each found new faults in the last round's fixes (numbered past 1188 and 1189, taken on other branches)
**Skill:** bug-check order (§4a, the Claudex loop) / writing-plans
**Type:** open-source
**Phase/Area:** planning a reshape after repeated review findings; briefing plan readers

**Issue:** Earlier rounds handed readers finished fixes and asked "is it right?"; each round came back with new edge faults. This time the plan (a) named the three things the mechanism was allowed to do that every later fault came from, and removed them; (b) turned every open finding into a failing test first; (c) ran a trial of the new shape against all pinned tests; (d) measured the browser facts the rules lean on with a throwaway probe (what a click, tap, right-click and menu key really send in two engines) instead of assuming them; (e) named its boundaries as choices. The readers' copies had the trial applied, so each wrote failing tests against it. Both readers converged on the same two faults in one round, and one offered a simpler rule that was taken.
**Suggested improvement:** In the order's section on a reviewer's findings that keep coming back (and in the plan-writing guide): when the same mechanism has failed two reads, the next step is a plan that lists the root permissions the faults share, with (1) every open finding red as a test, (2) a trial run against the pinned tests, (3) a measured-facts table for anything resting on platform behaviour, (4) a "boundaries, decided" section, and the readers' copies carry the trial so findings arrive as failing tests.
**Principle:** A plan that has been run and names its own boundaries gets judged as a design; a fix handed over cold gets probed for the next edge.

### Observation 1467: A blind reader's copy by checkout-index was 4.2 GB; the guide's picture-free archive was 659 MB

**Status:** OPEN
**Renumbered:** was Observation 1191 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 266 — making exported copies for GPT-6 Astra and a fresh Opus from a lean worktree
**Skill:** New skill candidate: reader-copy script ([CHECK-TOOLS-HARDEN] (g))
**Type:** internal
**Phase/Area:** exporting a commit for a blind read

**Issue:** `git checkout-index -a --prefix=` from a lean worktree leaves out only the old walk pictures; every other picture in the repo came along (4.2 GB, over five minutes a copy, then a slow `git add`). `docs/codex-guide.md`'s recipe (`git archive <sha>` with the five picture excludes) gave 659 MB in well under a minute a copy, from the same worktree.
**Suggested improvement:** The copy script, when built, uses the guide's archive-with-excludes form; until then a brief or handoff that names a read points at the guide's recipe only.
**Principle:** Export by what the reader needs (text), not by what the checkout happens to hold.

### Observation 1468: A test browser's two-finger touch sends no click, and a tap at a control's very edge snaps to its neighbour — measure both before asserting or aiming

**Status:** OPEN
**Renumbered:** was Observation 1221 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 270, the question cards' second-finger walk (A44b) and the pictures for his questions (numbered past `main`'s 1192)
**Skill:** New skill candidate: walk scripts (the project guide `raptor-port/docs/walk-scripts.md`, §4 on touch)
**Type:** open-source
**Phase/Area:** driving touch in Chromium through CDP; aiming a press at a partly covered control

**Issue:** Before trusting a two-finger walk, a ten-line probe page showed that CDP's `touchEnd` releases the points it lists, and that a two-finger touch delivers pointerdown and pointerup (the second non-primary) but no click at all — so a second finger can only reach controls that act on the finger going down (a drag handle), which is where the walk then found the leak. Separately, a picture script aimed a tap at the free point nearest a chip's middle, which was a 2px strip beside a covering card: Chromium's touch adjustment gave the tap to the card, and the picture showed the opposite of the behaviour being illustrated.
**Suggested improvement:** walk-scripts §4: (1) before a multi-touch check, run the probe page and record which events each finger produces; target controls that act on pointerdown / drag, not only on click; (2) never aim a touch at a strip under about 10px wide beside another control — pick the widest uncovered part of the target, and assert the target received it.
**Principle:** In automated touch, what the target receives depends on the browser's gesture and hit-adjustment rules; measure what arrives before asserting what a gesture does, and aim at areas wide enough that hit adjustment cannot move the press.

### Observation 1469: A walk that fails right after a fix — rerun it on the build BEFORE the fix under the same load, and hear what the tap sent

**Status:** OPEN
**Renumbered:** was Observation 1194 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-04
**Session context:** chat 272 — the re-walk of a one-line fix to the press off a question card (numbered past another open branch's own 1193)
**Skill:** bug-check order / walk scripts (`raptor-port/docs/walk-scripts.md` §6, §7)
**Type:** open-source
**Phase/Area:** the re-walk after a fix; reading a FAIL

**Issue:** A walk green for five rounds failed two phone checks on the first run after a fix. Run alone it passed on the new build and the old; the first guess at a cause (a tap landing while the page still glided) was written into the script as fact and then disproved by a no-wait run that passed. Only running six copies at once reproduced it — on the build before the fix too — and only a recording of the tap's events (heard on the window after the app's listeners: was a click sent, was anything stopped, was a default refused) showed it was the test browser making no click under load. The run had coincided with another chat's full check.
**Suggested improvement:** walk-scripts §6 (the re-walk): before a re-walk, read the checks lock — if another chat's full check is running, wait or expect lost taps; a FAIL new on the fixed build is first re-run on the build before the fix under the same load. §7: a tap-driven check that asserts "the next tap works" records what the tap sent and writes NOT WALKED when the browser made no click and the page stopped nothing. And never write a cause into a script or a sheet before a run has shown it.
**Principle:** A failure that appears after a change is not evidence against the change until the same check has been run on the version before it under the same conditions; instrument the input's own events before guessing at a cause, and record a guess as a guess.

### Observation 1470: The rulings filing step outlives a two-minute command limit, and a stopped run reads as a dirty inventory

**Status:** OPEN
**Renumbered:** was Observation 1198 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 275 on claude/msq-s2-u6d-252 - five rulings recorded (D3286-D3290), then a small fix; numbered past this branch's 1197 (the highest found on the 40 most recent remote branches)
**Skill:** session-handoff (the record-keeping steps it and DECISIONS.md name)
**Type:** internal
**Phase/Area:** recording a ruling - backlog-archive.mjs --rulings

**Issue:** On this branch the rulings step runs the whole document check inside itself and takes well over two minutes. Run in the foreground it was moved to the background by the tool's own limit with its output unread; run under a 110-second timeout it was killed mid-check and printed "the inventory was not clean afterwards - EVERY file was put back", which reads like a real fault in the records. Three runs were spent before the real messages (a page over its limit; four code comments still calling an answered reading open) were seen. Separately, a search of every remote branch for the highest note number failed with "Argument list too long"; it worked limited to the 40 most recently changed branches.
**Suggested improvement:** In DECISIONS.md step 3 and the short form's numbering step: say that on a long-lived branch the rulings step takes several minutes - start it in the background with its output sent to a file and its exit code appended, never under a timeout, and read the file's FAIL lines, not its last line; and give the branch search with `--sort=-committerdate ... | head -40`.
**Principle:** A check that restores everything when it is interrupted makes an interruption look like a failed check; a long check is started so that nothing can cut it short, and its own list of problems is read before its closing line.

### Observation 1471: The outgoing chat committed into the shared worktree after the new chat had started in it

**Status:** OPEN
**Renumbered:** was Observation 1199 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 4 Dec 26
**Session context:** chat 276 picking up chat 275's handoff on claude/msq-s2-u6d-252, both in one worktree (numbered past this branch's 1198, the highest found on the 45 most recent remote branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the last step of a handoff where the next chat works in the SAME worktree; the new chat's first checks

**Issue:** The outgoing chat stayed live after handing off and, some minutes into the new chat's work, committed and pushed one more change (its opening line reworded) in the worktree both use. The new chat had read the branch tip at its start; the tip then moved under it while its own walk-script edit was uncommitted. Nothing was lost — the late commit touched another file — but the new chat's "level with its pushed copy" check was stale, and a late commit to a file it was editing would have clashed silently in its working files. The late commit also named a different chat number from the one the coordinator had confirmed to the new chat.
**Suggested improvement:** session-handoff, its last step: once the opening line is given, the outgoing chat writes nothing more in a worktree the next chat will use — a late correction goes to the new chat (or the coordinator) as a message, for it to record. And the new chat's first message to the outgoing chat ("I hold this branch and worktree now") is sent before its first edit, not when the tip is seen to have moved; before its first commit it re-reads the tip.
**Principle:** A handoff transfers the working copy at one moment; after it, the old owner sends corrections as messages and never as changes, and the new owner announces itself to the old one before touching anything.

### Observation 1472: A builder's comment that speaks of a "reading" fails the document check only at the records commit

**Status:** OPEN
**Renumbered:** was Observation 1211 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A282, the multi-squadron batch's overnight run on claude/msq-b1-rest-282 (numbered past 1201, the highest found on the 40 most recent remote branches)
**Skill:** overnight (the helper's brief), raptor-executor (the closing checks)
**Type:** internal
**Phase/Area:** a fix round built by a helper; the coordinator's records commit after it

**Issue:** A fix-round builder corrected a code comment that had stated a builder's reading as the owner's rule, and wrote "the build's reading … NOT a ruling of his" without naming a ruling. Its own checks (type check, its tests) passed; the full gates passed; the walk ran. The document check's readings rule refused the comment an hour later, at the coordinator's commit of unrelated records, so the records sat uncommitted while a helper worked in the same checkout.
**Suggested improvement:** The overnight guide's helper brief, and raptor-executor's closing checks: a builder that adds or changes a source comment runs `npm run readings` (seconds) before it stops, and a comment that speaks of a reading carries `READING D<n>` with the ruling's full row marked READING, OPEN in the same commit.
**Principle:** A check that only the last gate runs is found failing at the worst moment; the fast part of it belongs in the brief of whoever can cause the failure.

### Observation 1473: A time written into the night's block was not read from the clock, twice

**Status:** OPEN
**Renumbered:** was Observation 1212 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A282's overnight run (the same night as 1202)
**Skill:** overnight
**Type:** open-source
**Phase/Area:** the night's block in the handoff file - its dated state lines

**Issue:** Two state lines carried a time that was estimated, not read: "census done 01:25" when the clock said 01:01, and a line headed 05:50 written at 05:40. The guide asks for the clock only for the compaction note, so the other lines were written from a feeling of elapsed time, which runs fast in a long session.
**Suggested improvement:** overnight, Part 2 "At every commit": every time written into the block is read from the clock in the same command that stages it (`date` first), and a state line is headed with that reading, never with the time the work is expected to finish.
**Principle:** A model's sense of elapsed time is not a clock; any time that goes into a record is read, at the moment it is written.

### Observation 1474: Code reads run before the walk, when the checks lock was queued, found seven faults the walk then did not meet

**Status:** OPEN
**Renumbered:** was Observation 1213 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A282's one FULL check of two jobs (the bell's first steps and six small fixes), the checks lock three chats away
**Skill:** the bug-check order (raptor-port/docs/bug-check-order.md §5's order of steps)
**Type:** internal
**Phase/Area:** the order "walk, gates, model reads, fix, re-walk" when the lock cannot be had for hours

**Issue:** The order puts the walk before the model reads. With the lock queued behind three chats, the four blind reads and both scenario designs ran first (no lock needed), one fix round closed their seven findings, and the walk then ran once on the fixed build: 161 pass, none failing. The departure was written into the block and the sheet. The cost: a fix after the walk needs its own narrow read, which the order already asks for.
**Suggested improvement:** The order's §5: say that where the lock is queued, the reads and the scenario design may run first, stated in the sheet, the walk then run on the fixed build and any fix after it read narrowly - so a queued lock is used, not waited out.
**Principle:** Steps that need a scarce resource are ordered around its queue; steps that need none fill the wait, as long as the record says the order changed.

### Observation 1475: A census helper reported a merge clash that a trial merge disproved

**Status:** OPEN
**Renumbered:** was Observation 1205 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A282's census of what is left of a batch - five read-only helpers gathering evidence by area
**Skill:** New skill candidate: a census of what is left (evidence-backed status of a long build)
**Type:** open-source
**Phase/Area:** a helper's claim about whether two branches join cleanly

**Issue:** One helper wrote that joining a side branch into the batch would clash heavily in a large screen file, from reading both branches' logs. `git merge-tree` showed the only clashes were two record files. The claim would have sized a job wrongly and steered the night away from it.
**Suggested improvement:** A census brief: any row saying two branches clash, or join cleanly, carries the trial merge's own output (`git merge-tree --write-tree`), and the host re-runs it before a row is marked ready or blocked.
**Principle:** Whether two lines of work conflict is measured by merging them, never inferred from which files each touched.

### Observation 1476: A walk on the demo week meets grants that start today, months after the week

**Status:** OPEN
**Renumbered:** was Observation 1222 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** Chat A283, the FULL walk of the bell section's BL3 and BL4 (numbered past 1215, the highest on any recent branch)
**Skill:** New skill candidate: walk-world set-up (walk-scripts.md §1, §3)
**Type:** internal
**Phase/Area:** setting up a walk's world through the app's own controls

**Issue:** The demo's schedule week is 13 Jul 26 and the app marks it "Today", but any right or tick a walker gives through Admin → Users or Quals counts from the real date (5 Dec 26), so it never covers the July week. Walker A's first run failed four scenarios for this alone; walker C signed a July day where Hunter's Plan did not run; the host's own browser test found no squadron picker for Hunter on the demo week. The scenario designers also assumed a starting world (Hunter with Plan of 149, a squadron 150, a Mako) the demo does not have.
**Suggested improvement:** walk-scripts.md §1 and the walker's brief template gain one line: "Grants and ticks given in a walk count from the real date: set the clock to the demo week's Monday morning (left running), or walk a week after the grant; name the starting world the demo really has (who holds what, which squadrons exist) before the designers write EXPECTED lines."
**Principle:** A test world built through dated controls must agree with the date the app treats as today; check the dates before the first scenario, not after its first failure.

### Observation 1477: A handoff's opening line told the next chat to switch branches in a folder other live chats work in

**Status:** OPEN
**Renumbered:** was Observation 1217 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A288 continuing A283's BL3/BL4 bug check; the opening line said "git switch claude/msq-s3-bell-next" in the main folder
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line for the next chat (its "switch to the branch" step)

**Issue:** The opening line named a plain branch switch. The main folder was then the working folder of two other live chats (the coordinator and a builder), on another branch; switching it would have changed their files under them. The new chat made its own worktree on the same branch instead and told the coordinator.
**Suggested improvement:** In the opening line's branch step, check which live chats share the folder (the session list's working folders) before writing it; where another live chat works there, write "make your own worktree on <branch>" instead of a switch, and say why in one line.
**Principle:** A handoff instruction that changes a shared working folder must first check who else works in it; giving each continuing chat its own copy of the branch is the default when the folder is shared.

### Observation 1478: Entering a worktree mid-session cut off the shells of readers already working outside it

**Status:** OPEN
**Renumbered:** was Observation 1218 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A288; four blind code readers were started against a reading copy on another drive, then the host chat entered its own worktree
**Skill:** New skill candidate: blind-code-read (the read-of-four routine)
**Type:** open-source
**Phase/Area:** starting the readers

**Issue:** Once the host session became isolated to its worktree, every shell call by the helpers already running (whose work was in a copy outside it) was refused. Three of four readers could not run a single test and proved their findings by code paths only; the host had to write and run every failing test itself.
**Suggested improvement:** Set up the host's working copy and enter it BEFORE starting any helper; and give each reader's tests a folder inside the host's worktree, so a later isolation does not take their shell away.
**Principle:** Change where the host session is allowed to work only before helpers start, never while they run; a helper's working folders should sit inside the host's.

### Observation 1479: Ask "could we do without it?" before building a safety mechanism across many steps

**Status:** OPEN
**Renumbered:** was Observation 1103 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 27 Nov 26
**Session context:** multi-squadron build, section 1 (the guard rail) — eight build steps refused presses while work was open; the owner, shown one picture of a refused pick beside the press going through, chose to drop every refusal (D2825), and a removal plan of 8 steps followed
**Skill:** New skill candidate: guard-rail design check (brainstorming / writing-plans)
**Type:** open-source
**Phase/Area:** design, before a plan builds a mechanism that blocks the user

**Issue:** A mechanism that blocks the user (refusing a press while something is open) was designed, red-teamed and built across many steps from rulings given one question at a time. Only when the whole of it was shown as one plain picture — today's refusal beside the press going through — did the owner ask "could we go without the block", and he chose to drop it. The cost of building it, and then of planning its removal, would have been saved by putting the whole trade-off to him once, with a picture, before the first step.
**Suggested improvement:** In the brainstorming or plan skill, before a plan adds a mechanism that refuses or blocks the user's own action, put one card to the owner: the situation, a picture of the block and of the action simply going through (with what would be lost), the size of building each, and a recommendation. Build the block only on his choice.
**Principle:** A guard that stops the user is a product choice, not a technical one. Show the owner the simplest alternative, letting the action through and accepting what is lost, with its cost, before investing in the guard.

### Observation 1480: Drafting the words of a planned refusal exposed that the refusal itself broke a ruling

**Status:** OPEN
**Renumbered:** was Observation 1109 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 28 Nov 26
**Session context:** multi-squadron build, section 1 (chat A211) — a plan (already read blind by two reviewers) added a refusal at Save; an Opus drafted its on-screen words and a fresh Fable reviewing them found the refusal's way out cut one record in two, against a ruling the plan cited; the refusal was withdrawn (numbered past 1108 on another branch)
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** review of a plan that adds a refusal, a warning or any new message

**Issue:** Two blind plan reviews passed a new refusal because each read the mechanism, not the sentence the user would read. Only when its words were written — "do X, then Y" — did a reviewer see that the remedy the words had to offer was forbidden by a standing rule.
**Suggested improvement:** when a plan adds a refusal or warning, draft its words (with the way out it offers) inside the plan before the plan's reads, so the readers judge the remedy against the rules too.
**Principle:** a refusal is only as sound as the way out it tells the user to take; write that sentence before reviewing the design.

### Observation 1481: A question's picture carried draft words, so the answered question needed a second card for the words

**Status:** OPEN
**Renumbered:** was Observation 1112 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 28 Nov 26
**Session context:** multi-squadron build, section 1 (chat A211) — a question to the owner (how a window shows it is read only) was drawn with a line of words marked "draft, to be settled"; he answered the question, and the reviewed words then had to go to him as a second card with two more pictures (numbered past 1110 and 1111 on other branches)
**Skill:** brainstorming (mockups-on-the-real-app)
**Type:** open-source
**Phase/Area:** drawing a question's picture when the proposed screen includes new words

**Issue:** The drawing step ran before the wording step, so the picture showed placeholder words. The owner's answer covered the design but could not cover the words, and a second round was needed for one sentence.
**Suggested improvement:** in the mock-up guide's steps, when the proposed screen holds new words a person reads, run the wording step (draft, then the fresh review) before the picture is drawn, so one card settles both; mark words "draft" only when the question itself is about the words.
**Principle:** put a question to the decider once, with everything it will show already in its final form.

### Observation 1482: Joining a branch that carries deliberately-failing tests into a shared batch — mark them expected-to-fail by title

**Status:** OPEN
**Renumbered:** was Observation 1223 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A285, the guard rail's three finished steps joined into the multi-squadron batch before the step that turns its 58 red-first tests green
**Skill:** New skill candidate: joining-red-first-work
**Type:** open-source
**Phase/Area:** joining work-in-progress into a shared branch whose checks must stay green

**Issue:** A section branch held 58 tests written failing-first, red until a later step. An earlier agreement kept the branch out of the shared batch until that step, so its finished steps sat unjoined for days; a later ruling ordered the join first, which would have turned the shared pull request's checks red.
**Suggested improvement:** when red-first tests must travel into a shared branch early, run their file, take the exact list of failing titles from the test runner's own report, and mark exactly those as expected-to-fail (each must still fail, or the run goes red); the step that converts a case removes its title from the list, and the list is empty when the work ends. Never skip or exclude the file.
**Principle:** a failing-first test can travel ahead of its fix if it is inverted, not silenced: the suite then still proves it fails, and proves it the moment it stops failing.

### Observation 1483: A join's "full suite green on the PC" passed a build the CI then refused — the PC check never ran the build

**Status:** OPEN
**Renumbered:** was Observation 1224 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A291, joining the multi-squadron guard rail into the shared batch (pull request 826)
**Skill:** New skill candidate: joining a section branch into a shared batch
**Type:** open-source
**Phase/Area:** the checks before a fast-forward push into a shared branch

**Issue:** The handoff's join conditions named the full unit suite on the PC (green, bar three load timeouts) and the document check. Neither runs the type-checking build. A test-only change of the previous chat (a wrapper choosing between `it` and `it.fails`) passed every test run but failed `tsc -b` with an overload error, so the shared batch's run went red in its first 24 seconds, failing the build and every browser job that needs it. Also met: the log already holds two different entries numbered 1223 (one from this branch, one from the bell branch) — a collision, left for the next review's merge of the logs.
**Suggested improvement:** Any join or push into a shared branch runs `npm run build` (under the checks lock) beside the unit suite, whatever kind of file changed — a test file is type-checked by the build too; the handoff's join checklist names it.
**Principle:** A test runner that strips types proves the tests, not the build; before pushing into a branch other people share, run the step the CI runs first, the build, not only the step that takes longest.

### Observation 1484: Bringing main into a shared branch while other chats merge notes into main — each merge restarted the race

**Status:** OPEN
**Renumbered:** was Observation 1232 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A289, joining the bell section into the multi-squadron batch and bringing main in, in one push (no coordinator; chats agree joins among themselves)
**Skill:** New skill candidate: bringing main into a long-lived shared branch
**Type:** open-source
**Phase/Area:** the catch-up merge and its check run

**Issue:** main moved three times in about 40 minutes (three notes pull requests by two other chats), each touching the same rules files. Each time the shared pull request turned "conflicting" and GitHub ran no checks — only the deploy check showed, and a wait loop that stopped at the first failure read a rate-limited deploy as the result. Each catch-up then had to be redone by hand.
**Suggested improvement:** Before a catch-up merge, message every chat with an open notes pull request and ask it to hold merges into main until the shared branch's run is green; read the pull request's mergeable state, not only its checks, before waiting on a run; and in a wait loop ignore checks known to be refused (a deploy at its daily limit) rather than stopping on them.
**Principle:** A catch-up merge onto a moving base is a lock problem: announce it to everyone who can move the base, and judge "checks ran" by the pull request's mergeable state, not by the first check that reports.
**Met again 7–8 Dec 26: chat 310, main brought into the batch (pull request 826)** — main moved three times in about an hour (three notes pull requests of one other chat, 919–921), each clashing in the general rules page, HANDOFF and DECISIONS.md, so the catch-up was made three times before the push; the chat to ask had handed off and its name no longer resolved. Proposed guard, in place of asking each chat: the catch-up merge takes the merge lock (the one every merge into main already takes) from its last fetch of main until its push, so no chat can merge into main meanwhile — a few minutes, and it costs the others nothing extra.

### Observation 1485: A cropped picture of a scrolled page was cut in the wrong place, and nobody opened the crop

**Status:** OPEN
**Renumbered:** was Observation 1233 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A294, G1-0's drawing of the "Discard what you typed?" card (multi-squadron guard rail); number taken past 1232, the highest on every branch checked
**Skill:** brainstorming (its `mockups-on-the-real-app.md` guide)
**Type:** open-source
**Phase/Area:** taking the pictures — the crop step, and checking each picture before it goes out

**Issue:** The drawing script cut each "-crop" picture from a box measured on screen, then added the page's scroll to it. The screen box and the screenshot's crop are both measured on the screen, so on a scrolled page the crop landed far down the page: the two out-of-sight crops were one identical file showing a list and no card. The drawing chat opened other pictures but not these; only the fresh reader's file comparison caught it, before the questions page was published.
**Suggested improvement:** In the guide's picture step: (1) measure a crop's box and the screenshot's crop in the same frame (screen-relative; never add the scroll); (2) before any picture is used, open every crop, or at least compare crops by file hash — two different drawings giving one identical file is a fault.
**Principle:** A picture made by a script is evidence only once someone has looked at it; a cheap identity check (two pictures that should differ, byte for byte the same) catches a whole class of silent capture faults.

### Observation 1486: A handoff's opening line named another chat's folder, which the app refuses to write in

**Status:** OPEN
**Renumbered:** was Observation 1286 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Renumbered:** from 1236 by chat 340 (10 Dec 26) at the join with the batch, whose 1236 is another note.
**Date:** 5 Dec 26
**Session context:** chat A297, the guard rail, starting from A294's opening line (numbered past 1233, the top on this branch and on the bell branch, to leave room for parallel writers)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line — where the next chat works

**Issue:** The opening line told the new chat to "work in the existing folder" of the old chat's worktree. The new chat starts in a worktree of its own, and the app refuses every file write outside it, so the first edit failed. The fix was to detach the branch in the old folder and switch to it in the new chat's own folder.
**Suggested improvement:** In the opening-line step: never name a folder for the new chat to work in. Name the branch, and say "free it in the old folder (`git -C <old> switch --detach`) and switch to it in your own folder"; the outgoing chat may detach it itself as its last step.
**Principle:** A new session's write access is bound to its own working folder; hand over a branch, never a folder.

### Observation 1487: A re-pointed test can drop its old check without the new one

**Status:** OPEN
**Renumbered:** was Observation 1237 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 6 Dec 26
**Session context:** chat A300, finishing step KR-3 of the guard rail (doors that used to refuse now go through); a builder re-pointed about 40 existing tests from "refused" to "goes through"
**Skill:** New skill candidate: re-pointing tests after a ruled behaviour change (the bug-check order §8, the executor rule's "never weaken an assertion")
**Type:** open-source
**Phase/Area:** the host's check of a builder's test changes

**Issue:** Every changed file passed, and every old/new title pair read as a faithful flip. One test had lost its "the window stays live" check and gained nothing in its place, though its new outcome (the window closed) was checkable in one line. A per-file count of removed against added assertions (`git diff | grep -c '^-.*expect('` against `'^+.*expect('`) pointed at the four files where removals outnumbered additions; reading those found the one dropped check, the other three already checking the new outcome (nothing saved, no note) elsewhere in the test.
**Suggested improvement:** When a builder re-points tests after a behaviour change, the host counts removed vs added assertions per changed test file and reads every file where removals win; each old assertion must either flip to its new outcome or be named as a premise that no longer exists. Put the count in the builder's brief's checks too.
**Principle:** A test whose expected outcome is turned over must still check the new outcome as tightly as it checked the old one; titles and green runs do not show a dropped check, a count of assertions does.

### Observation 1488: A handoff describing another chat's code must quote it as pushed, with its commit

**Status:** OPEN
**Renumbered:** was Observation 1242 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-06
**Session context:** chat 301, the multi-squadron guard rail's KR-5 brief (numbered past 1238–1241, held by other branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the handoff block's "for the join" / overlap lines

**Issue:** A handoff note said the next step must "keep" another chat's two lines and described them in a form (a test-id selector) that chat changed before pushing (to a class selector). A builder following the note would have reverted the other chat's fix. The other chat caught it only because it was told before the brief was written.
**Suggested improvement:** In the handoff skill's overlap section: when a block tells the next chat to keep another chat's code, it names the other branch and commit and quotes the lines from that commit (or says "as pushed at <commit>, re-read before use"), never a paraphrase from a message.
**Principle:** A description of someone else's code goes stale the moment they push again; point at the commit, not at a summary of it.

### Observation 1489: The rulings archive step asks for a narrowing's citation one link of the chain at a time, and on lines the narrowing does not touch

**Status:** OPEN
**Renumbered:** was Observation 1287 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Renumbered:** from 1243 by chat 340 (10 Dec 26) at the join with the batch, whose 1243 is another note.
**Date:** 7 Dec 26
**Session context:** Chat 302, the guard rail's KR-8 — marking four rulings NARROWED by a later one (D201 clean-up), then running the rulings archive step.
**Skill:** New skill candidate: rulings-clean-up (the D201 / D3244 records routine — mark, archive, cite, fresh reader)
**Type:** internal
**Phase/Area:** the archive step's "STATE ON THE PAGES" check

**Issue:** After marking D2627 NARROWED BY D2825, the archive step refused until every page line citing D2627 also cited D2825 — including three lines (Inputs, OIL, the scheduler) that cite D2627 for an unrelated "small choices" point D2825 never touches. The next run then asked for D3349 (which narrows D2825), and the run after for D3613 (which narrows D3349): three runs of a slow command, each naming one more link. The lines ended with citations that mean nothing to a reader, and the added bytes helped push one page over its hard limit.
**Suggested improvement:** The archive step should name the whole chain at once (every later ruling that narrows the cited one, transitively), and let a mark name the letters it covers (e.g. "NARROWED BY D2825 (A6–A18)") so a line citing the ruling for an untouched point is not asked to cite the narrowing. Until then, the routine's checklist says: before marking, grep the pages for every line citing the ruling and decide per line; expect the transitive chain.
**Principle:** A consistency check that reports one hop of a chain per run turns a one-pass fix into many slow passes; report the full closure, and scope the rule to the part actually changed.

### Observation 1490: The background-command guard refuses a Git Bash drive path (/d/...) to raptor-port

**Status:** OPEN
**Renumbered:** was Observation 1288 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Renumbered:** from 1244 by chat 340 (10 Dec 26) at the join with the batch, whose 1244 is another note.
**Date:** 2026-12-08
**Session context:** chat 316, G1-1 on the guard rail; a chat folder on D (D:/raptor-work/chats/...)
**Skill:** New skill candidate: working-in-a-D-drive-chat-copy
**Type:** internal
**Phase/Area:** running a long test set in the background from a chat copy on D

**Issue:** A background vitest run written as `cd /d/raptor-work/.../raptor-port && npx vitest ...` was refused by the [BG-CWD-GUARD] hook as if it never moved into raptor-port; the hook's suggested path is the main folder on C, which would run the main folder's code, not the chat copy's. Run in the foreground instead (it fit the 10-minute limit).
**Suggested improvement:** the guard to accept a drive path in either spelling (`/d/...` and `D:/...`) to a raptor-port folder, and its message to name the chat's own copy where the chat works on D, never the main folder.
**Principle:** a guard's suggested fix must point at the copy the caller is working in; a fix aimed at another folder silently tests the wrong code.

### Observation 1491: Question cards re-asked settled rulings; the check that found it was one pointed question per card

**Status:** OPEN
**Renumbered:** was Observation 1316 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** Chat 321, round three of the "Discard what you typed?" questions page (cards 145-154)
**Skill:** New skill candidate: putting-questions-to-the-owner (or the brainstorming skill's questions-page step)
**Type:** open-source
**Phase/Area:** drafting question cards from builders' briefs, and the read before they are put

**Issue:** Opus drafted ten cards from the builders' briefs, turning every open point a brief listed (placements to show, readings, items "held until he answers") into an A/B card. A fresh Fable then read them for clarity and truth and caught three re-asks. When the owner asked "does 150 make sense?", a second read asked one pointed question per card ("is this already settled by his rulings? quote it; else name exactly what is open") and found seven of ten were settled or were showings, one false "Today" line, and one recommendation (148 A) that silently changed an earlier ruling of his. Each such card had a B that only said "make an exception to your own rule".
**Suggested improvement:** every card, in the draft, carries a filled "Already ruled?" field: the ruling's own words quoted, or the exact point still open; a card whose B is only "an exception to your rule, no reason" is not a card but a told line; a recommendation that changes an earlier ruling says so on the card. The reader's brief asks that question first, per card, before wording.
**Principle:** a review finds what its brief asks about; "is this card needed at all?" must be asked explicitly, card by card, with the ruling quoted, or a clarity read will polish questions that should never have been asked.

### Observation 1492: A red-first swap that backs files up by their bare name loses one when two share a name

**Status:** OPEN
**Renumbered:** was Observation 1266 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-08
**Session context:** Chat 323, G1-4 part (e): proving new tests fail on the last commit by copying five changed source files to the scratchpad, writing the committed versions in their place, running, and copying back. (Numbered past 1265, the highest on any remote branch.)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** Red first, when the code is already written (set the files back, run, put them back)

**Issue:** The backup copied each file to the scratchpad under its bare file name. Two of the five were both named guard.ts in different folders, so the second copy overwrote the first. The put-back then wrote one file's content over the other, and the byte comparison passed because it compared against the same overwritten backup. The type check caught it at the next build ("no exported member"); the lost edit was re-applied by hand.
**Suggested improvement:** In the red-first section, when setting already-written code back to the last commit, keep the backups by full relative path (or skip backups entirely: commit-free tools such as writing the committed version to a temp path and comparing with the working file), and check the put-back against the version control diff (the changed-files list and line counts) rather than against the backup alone.
**Principle:** A backup keyed by a name that is not unique is not a backup; verify a restore against an independent record (the diff), never against the copy that may itself be wrong.

### Observation 1493: Fix reports keep listing "another admin meanwhile" re-walk steps that this build can never walk

**Status:** OPEN
**Renumbered:** was Observation 1282 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-09
**Session context:** chat 332, G1's fix rounds 8 and 9 and the short walk owed for fixes 6-9 (numbered past 1281, the highest on any open branch: claude/m365-hosting-trial-264)
**Skill:** New skill candidate: fix-round re-walk planning (the bug-check order §5 "re-walk what the fixes touched", walk-scripts §3)
**Type:** open-source
**Phase/Area:** the builder's "Re-walk steps" section and the walker's brief

**Issue:** Fix rounds 6-9 each wrote re-walk steps that need a second admin's (or a second device's) change to land while a question card stands. In this build two tabs or devices never see each other's change (no live sync until the database), so two chats in a row (325, 332) had to discover and write "NOT WALKED" for most of them. One step also needed a control that does not exist yet (moving a man to another squadron waits for Transfer). The walk owed shrank to the controls, and the "meanwhile" halves stood only on unit tests that write the other admin's change into the store.
**Suggested improvement:** In the fix builder's brief and the walk brief, state up front which kinds of "meanwhile" change the running build can deliver to an open tab (the clock, the same tab's own actions) and which it cannot (another person, another device). The builder marks each re-walk step walkable or not on that basis, and names the unit test that carries each unwalkable one. Before a step that needs a set-up control, the walk brief checks that the control exists in the build.
**Principle:** A re-walk plan is only as good as the build's ability to reproduce the set-up; name what the running system cannot deliver before writing steps that depend on it, and point each unwalkable step at the test that stands in for it.

### Observation 1494: A size limit cannot be raised inside a join that brings code, nor left low — raise it first, alone

**Status:** OPEN
**Renumbered:** was Observation 1289 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 10 Dec 26
**Session context:** chat 340, joining the guard rail branch with the multi-squadron batch
**Skill:** New skill candidate: joining a section branch into its batch (today only `raptor-port/docs/shipping-steps.md` §"Push" and "merge live" step 2 and the settle step)
**Type:** open-source
**Phase/Area:** settling a merge whose two sides each grew one size-capped page

**Issue:** Both sides had added lines to a page with a hard size limit, so the joined page was 865 bytes over either side's limit. The size check refuses a limit that a merge sets itself when the merge brings code, and refuses the page over its limit; the merge had to be abandoned (its settled result snapshotted with `git write-tree`), the limit raised in its own docs-only commit on the branch, and the merge redone so it could take that side's value. A half-done `git merge --abort` on the first try (a step had changed files after staging) cost a hard reset.
**Suggested improvement:** In the merge steps: before merging, dry-run it (`git merge-tree --write-tree`) and measure every size-capped page as it would be joined; any page over its limit gets its raise in a docs-only commit BEFORE the merge. And: snapshot a settled merge with `git write-tree` before anything that could abort it.
**Principle:** When a check judges a merge only by whether each value matches one parent, a value the merge needs that neither parent has must be committed to one parent first.

### Observation 1495: Pictures pushed against a newer rule surface only at the next join, and the fix is a new branch

**Status:** OPEN
**Renumbered:** was Observation 1290 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 10 Dec 26
**Session context:** chat 340, joining the guard rail branch with the multi-squadron batch
**Skill:** session-handoff (and the walk steps that keep a job's deciding pictures)
**Type:** internal
**Phase/Area:** keeping a job's deciding pictures

**Issue:** Chat 332 committed eleven deciding pictures under `docs/img/handpass/` on 9 Dec, two days after his D3374 moved walk pictures out of the project (kept ones go to `docs/handpass/kept/<date>-<job>/`). Its own document check passed, measured against the branch's old fork point; the walk-picture test failed only once the batch came in. Being pushed, the check's own remedy was a new branch without those commits (`claude/msq-s1-guard-340`), and every handoff line naming the old branch had to move.
**Suggested improvement:** Where a walk or handoff step copies deciding pictures into the project, name the folder `raptor-port/docs/handpass/kept/<date>-<job>/` in the step itself, and have the closing step run the document check with `origin/main` fetched fresh, before the push.
**Principle:** A rule enforced by comparing against the main line is only seen by branches that have fetched it; check against a fresh main before pushing anything that rule governs.

### Observation 1496: A rulings merge that stops on rows both sides changed is unblocked by a small commit before it, not by hand-merging the tables

**Status:** OPEN
**Renumbered:** was Observation 1317 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 11 Dec 26
**Session context:** chat 342, bringing `main` into the guard rail branch (the multi-squadron batch's route)
**Skill:** New skill candidate: joining a section branch into its batch (today `raptor-port/docs/shipping-steps.md` and the settle step)
**Type:** internal
**Phase/Area:** `backlog-archive.mjs --rulings --merge` stopping on "resolve it by hand"

**Issue:** The rulings merge stopped on six rows: rows this branch changed that `main` also changed or retired, one retired here and changed there, one filed on both sides with different text. It reads the three sides from git, never from disk, so editing the conflicted files does not help, and the full-row tables themselves held a dozen text clashes (`main` had added a note to many rows). Setting this branch's six rows back to the merge base's text (or to `main`'s, for the same ruling) in a commit before the merge let the tool settle everything; this branch's own changes went back onto `main`'s rows afterwards, by a script reading them from the commit before.
**Suggested improvement:** In the merge steps: when `--merge` stops on rows, commit the "reset to base" for exactly those rows first (the commit hook does not run the document check), redo the merge, and put the branch's changes back from the earlier commit. Snapshot each settled state with `git write-tree`, and keep every hand join as a script that checks the shape it expects, so a redone merge replays them in seconds.
**Principle:** When a merge tool reads only committed history, change the history it reads rather than the files it ignores.

### Observation 1497: Two chains of chats picked the same chat number and nearly the same ruling numbers on the same evening

**Status:** OPEN
**Renumbered:** was Observation 1318 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 11 Dec 26
**Session context:** chat 342, the guard rail, beside the hosting trial's chain (chats 341, 343)
**Skill:** session-handoff (the opening line's "next free number")
**Type:** internal
**Phase/Area:** numbering chats and rulings across parallel chains

**Issue:** Both chains' opening lines said "the next free number in main's HANDOFF.md and the live chats' titles"; neither title carried a number, so both took 341. The trial chat then announced its next rulings "from D3490" just as this chat took D3490–D3492 for renumbers. Caught only because the trial chat messaged its overlaps; settled by message (this chat 342; the trial from D3493, D3499 kept for this chat).
**Suggested improvement:** A chat sets its title to start with its number in its first minute (D1744 asks it) and says the number and the ruling numbers it will take to every live chat before using them.
**Principle:** A shared counter read by two people at once needs a claim, not a look.

### Observation 1498: A build chat reached 76% before its bug check could start

**Status:** OPEN
**Renumbered:** was Observation 1294 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A295 — the bell section's BL2 (Admin → Display), one step built in one chat
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** sizing a chat's work at its start

**Issue:** The chat's first context reading, before any code was read, was already 32% (the always-loaded rules, the memory index and the tools); reading the plan, the step-0 read, the handoff and the code a step builds on brought it to 76% by the end of one medium build, so the step's FULL bug check — its own long job — had to go to a fresh chat. The handoff's "Next, in order" named BL2 and BL5 for one chat.
**Suggested improvement:** In the handoff skill's "Next, in order", size what a fresh chat can finish: a build step and its FULL bug check are two chats where the build reads a long plan, unless the outgoing chat says otherwise; name the split in the opening line.
**Principle:** A handoff's list of next steps is sized against what one fresh chat can hold, counting the context the chat starts with, not only the hours of work.

### Observation 1499: Opening full-size real-app pictures to check a question card cost a quarter of the chat

**Status:** OPEN
**Renumbered:** was Observation 1234 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 5 Dec 26
**Session context:** chat A296 — BL2's two question cards drawn on the running app (phone at 3x, desktop at 2x), each picture opened by eye before publishing; then a FULL bug check to lay down.
**Skill:** New skill candidate: mockups-on-the-real-app (`.claude/skills/brainstorming/mockups-on-the-real-app.md`)
**Type:** open-source
**Phase/Area:** checking the drawn pictures before they go on a page

**Issue:** About eight full-size pictures (a 3x phone shot is ~1200×2600, a 2x desktop ~3000×1700) were opened whole to check marks and crops; the chat went from about 22% to 64% full, mostly on images, and the FULL check that followed had to be split into two chats. A cropped, scaled copy would have answered every question asked of those pictures (is the mark on the right control, is the tag cut, is the colour right).
**Suggested improvement:** In the mock-up guide's "check each picture" step: open a scaled copy (about 1x, or a crop of the marked area) for the look; open the full-size file only for a question about fine detail. Keep the full-size files for the page itself.
**Principle:** A picture's token cost scales with its pixels; check a drawing at the size the question needs, not at the size it is published.

### Observation 1500: A drawing's world must be saved beside it, or its drawing check cannot replay it

**Status:** OPEN
**Renumbered:** was Observation 1319 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 6 Dec 26
**Session context:** chat 298, the bell section (BL2, Admin → Display) — the drawing check of a page drawn on 25 Nov 26 — first written as 1235, renumbered 1255 on 7 Dec 26 when the batch came into the bell branch (chat 310): main took 1235 by pull request 910 (a collision, noted here)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** drawing a mock-up on the running app; the later drawing check

**Issue:** the approved drawings of a new page were made by a script on a seeded world (a saved browser state with lines on the bell, three squadrons). Eleven days later the drawing check needed that world to measure the drawing against the build; the state file lived only in a temporary folder and was gone, and the build it ran on had moved. The helper had to replay the drawing script's page-building step on today's build and prove the replay matched the approved picture pixel for pixel before any measurement could be trusted.
**Suggested improvement:** in mockups-on-the-real-app.md, add a rule: a drawing script saves its seeded world (browser state, the commit it was drawn on) inside the mock-up's own folder, committed with the pictures, and the drawing's README names it — so the drawing check can replay the exact world.
**Principle:** a picture that is a reference for a later automated comparison must be committed with everything needed to reproduce it; a temporary folder is not a home for a reference.

### Observation 1501: A walk cannot find a fault in a door its world never makes refusable

**Status:** OPEN
**Renumbered:** was Observation 1240 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 6 Dec 26
**Session context:** BL2's FULL check (Admin → Display), chat 299 — first written as 1239, renumbered 1240: main took 1239 by pull request 910 the same day (a collision, logged here)
**Skill:** New skill candidate: walk-world-preparer (the bug-check order §7.0 sizing and the walker's brief)
**Type:** open-source
**Phase/Area:** sizing a walk; writing a walker's brief

**Issue:** All three blind code readers found one fault the four walkers could not: a refusal note anchored to the wrong copy of a list. The walkers met the scenario (C39: a bell line pressed while "Not saved" is up) but the only line their world could make opened nothing, so the door was never refused and the note never drawn; it was filed NOT WALKED. The brief named the scenario but not how to make the one record that exercises it.
**Suggested improvement:** In the sizing step, for each scenario whose door must REFUSE or NAVIGATE, the host proves in its own trial run that the world can make a record that triggers it, and names that recipe (who does what) in the walker's brief; a scenario whose trigger cannot be made is flagged to a code reader by name before the walk, not discovered as NOT WALKED after.
**Principle:** a walk proves only the doors its world can open; the host's trial run should make each scenario's trigger, not just reach its page.

### Observation 1502: A page drafted in the chat's D working folder cannot be published from there

**Status:** OPEN
**Renumbered:** was Observation 1295 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 7 Dec 26
**Session context:** chat 305, the bell section: drawing his look's questions page (Display's squadron colours) from the walk's pictures
**Skill:** New skill candidate: questions-page publishing (or the brainstorming skill's mockups-on-the-real-app note)
**Type:** open-source
**Phase/Area:** publishing a questions or mock-up page as an Artifact

**Issue:** The page and its cropped pictures were written to the chat's own working folder on D (the place the rules give for what a chat makes). The Artifact publish-from-files tool refused every file: only folders this session may read can be attached, and that working folder was not one. The page was copied to the session's scratchpad and published from there. Numbered past 1244 (the walk-pictures branch's highest).
**Suggested improvement:** In the guide for drawing a questions or mock-up page, say: draft the page where it will be published from — the session's scratchpad (or a folder added to the session) — and copy the source to the chat's D folder only as the record.
**Principle:** Before writing a deliverable into a working folder, check that the tool that will ship it can read that folder; a folder chosen for tidiness can be outside a sandbox's reach.

### Observation 1503: A record file git merges by itself can still hold two notes with one number — the settle step never sees it

**Status:** OPEN
**Renumbered:** was Observation 1320 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** chat 310, the bell section — the shared batch (with main brought in) merged into the bell branch. Numbered past 1255, the highest on every branch when written.
**Skill:** New skill candidate: bringing main into a long-lived shared branch (the records settle step, `raptor-port/scripts/records-merge.mjs`)
**Type:** open-source
**Phase/Area:** settling the record files after a merge stops

**Issue:** The records settle step renumbers a clashing skill note only in files git lists as unmerged. In this merge the skill log merged cleanly (each side had added its note at a different place), so the step never opened it, and the log came out holding two different notes numbered 1235. The document check caught it only after the rulings step had run, and the renumber was done by hand.
**Suggested improvement:** Have the settle step check the skill log (and any other numbered record file) for a number heading two entries after EVERY merge, clean or not, and renumber this branch's entry by the same rule it already uses for a clashing file.
**Principle:** A clean textual merge is not a clean merge of numbered records; a check for duplicate identifiers must run on the merged result, not only on the files the merge tool flagged.

### Observation 1504: A walk's refusal scenario needs the state that makes the door refusable, not just the record — and a phone's own place for the note

**Status:** OPEN
**Renumbered:** was Observation 1257 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** chat 310, the re-walk of BL2's three fixes (Admin → Display), the host's own script over the first walk's library
**Skill:** New skill candidate: walk-world-preparer (the bug-check order §7.0 sizing and the walker's brief) — builds on Observation 1501 (was 1240)
**Type:** open-source
**Phase/Area:** writing a re-walk's assertions for a door that must refuse

**Issue:** Three of the re-walk's first assertions were wrong about the app, not the app wrong: (1) a bell line was pressed with its own squadron already picked, so the press entered nothing and nothing could be refused — the handoff's recipe named the record to make but not the state (another squadron picked) that makes the door refuse; (2) a slide "there and back" was expected to end on the exact starting colour with Save greyed, though the first walk had recorded it one step off, as an open reading; (3) the refusal note was expected under the pressed line on a phone, where the rule puts it at the foot. Each cost a run and a read of the code or the first walk's report before the result could count.
**Suggested improvement:** In the re-walk section of the walk-scripts guide: before writing a re-walk's assertions, (a) read the first walk's RECORD rows for the same steps and carry each open reading as a RECORD, never as a check; (b) for a door that must refuse, read the door's own entry rule in the code and write into the recipe the state that makes it ask (which squadron is picked, which page is in front), and prove it with a premise step in the same world without the blocker; (c) for any note or mark, read where the rule places it on each device before asserting a place.
**Principle:** An assertion in a re-walk encodes a claim about the rule; derive it from the rule and the first walk's record, and prove the trigger with a premise step, so a failure can only mean the app.

### Observation 1505: A "nothing moved" check on a page that cannot move proves nothing

**Status:** OPEN
**Renumbered:** was Observation 1259 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** chat 317, the walk of D3401 card 135 (Display's sliders' 44-tall touch area); numbered past 1258, the highest on any branch
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md §4, §8)
**Type:** open-source
**Phase/Area:** steps whose right result is that nothing changes — the page's scroll

**Issue:** Two parts of the walk passed on their first run and proved nothing: "a swipe from a slider scrolls the page" and "Save does not jump the page with the strip under the top bar". With two squadrons the Display page fits an upright phone, so the page could not scroll at all: the swipe scrolled 0 on both builds, and the strip never reached the top bar. Only reading the recorded scroll heights showed it; the parts were redone on the phone on its side, where the page scrolls.
**Suggested improvement:** walk-scripts §8: a step about scrolling or a page not moving first asserts its premise — the page can scroll (scroll height above the window's) and the position aimed for was reached (record the gap reached) — and fails as the script's, not passes, when it cannot.
**Principle:** A no-change assertion needs a proof that change was possible; record the premise reached, not only the result.

### Observation 1506: A part list that measures a control's box breaks when the box grows invisibly

**Status:** OPEN
**Renumbered:** was Observation 1260 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** chat 317, the drawing check of Admin → Display after the sliders' touch area grew to 44 with nothing drawn changing
**Skill:** New skill candidate: drawing check (raptor-port/scripts/drawcheck, walk-scripts.md §10)
**Type:** open-source
**Phase/Area:** the part list's build selectors for controls drawn by browser parts

**Issue:** The drawing check reported 5 new differences — the sliders 44 tall, 15 higher, no shading — though every picture was identical pixel for pixel to the build before. Its part list measured the slider element's box and background, which the change made larger and see-through on purpose; the strip is now drawn by the browser's track part, which no element box shows.
**Suggested improvement:** walk-scripts §10: where the drawn thing is a browser part (a slider's track or handle, a scroll bar), the part list measures a stand-in laid where the part is drawn, as the handles already were, never the element's box; and a change that grows a hit area asks of every part list naming the element whether it reads the box.
**Principle:** Measure what is painted; an element's box is a hit area as often as it is a look.

### Observation 1507: A ruling with two halves loses the half no "Left" line names

**Status:** OPEN
**Renumbered:** was Observation 1261 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** chat 317, D3401 (cards 133, 135, 136); card 136 said the drawing check's part list takes the eight differences as built
**Skill:** record-decisions (the backlog's "Left" lines)
**Type:** internal
**Phase/Area:** recording a look-only ruling's to-do parts in the job item

**Issue:** D3401's card 136 had a to-do half — the part list to take the eight differences as built — written in the item's look-only paragraph but not in its "Left:" list. Two chats later it was still undone; it surfaced only when this chat ran the drawing check and it came back RED with 8 unexplained.
**Suggested improvement:** record-decisions / DECISIONS.md step for a look-only ruling: every action a ruling asks for gets its own numbered entry in the item's "Left:" list in the same change, beside the rule it serves.
**Principle:** A to-do that lives only inside the description of a ruling is invisible to the next chat's pick-up list.

### Observation 1508: A "before" build made by swapping files back in the working copy spoils any check running beside it

**Status:** OPEN
**Renumbered:** was Observation 1263 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-08
**Session context:** chat 322, [MSQ-S3-BELL] item 3a — a LOOK on two frozen builds (the fix and its parent) side by side. (Numbered past 1262 on `claude/rules-tighten-b-312`.)
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md, the two-builds pattern)
**Type:** open-source
**Phase/Area:** making the "old" build for a before/after pair

**Issue:** To build the parent, the changed files were put back to HEAD in the working copy, built, then restored. The code check (React Doctor) was running in the background over the same working copy and read the files at an unknown moment during the swap, so its "no new finding" could not be trusted and had to be run again (about 10 minutes).
**Suggested improvement:** walk-scripts.md's two-frozen-builds pattern: build the parent from a separate copy (a `git archive` of the parent commit with the picture excludes, or a second worktree), never by swapping files in the working copy; or, at the least, start no background check until both builds exist.
**Principle:** Never mutate a working tree that a long-running background job is reading; build alternate versions from a separate copy.

### Observation 1509: A question card's per-device count written from one device's measurement

**Status:** OPEN
**Renumbered:** was Observation 1296 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-08
**Session context:** chat 322 drawing R5 (Admin → Display's preview row cut at its edge) as a question card, phone and desktop (numbered past 1264 on claude/rules-tighten-b-312)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** writing the card's words from the drawing script's measurements

**Issue:** The drawing script measured where the row was cut on each device (desktop: seven buttons fit; phone: five and a sliver), but the draft card said "seven or more squadrons" and "nothing tells him more are hidden" for both. Both were true only of the desktop. The fresh word reader caught them by checking each claim against each picture; without that read the card would have put a wrong threshold to the owner.
**Suggested improvement:** in the mock-ups guide, a step before drafting: list every number or "nothing shows" claim the card will make, and fill it per device from the script's own measurement file, never from the picture looked at last; the word reader's brief always says "check every claim against every picture, device by device".
**Principle:** A claim about what a screen shows holds per device; write each device's figure from its own measurement, and have the reviewer check claims picture by picture.

### Observation 1510: The handoff's opening line makes a fresh copy even when the branch's own copy already exists

**Status:** OPEN
**Renumbered:** was Observation 1270 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-08
**Session context:** chat 324, the bell section's BL5 on `claude/msq-s3-bell-next` (numbered past 1266–1269, which other branches hold)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** Step 1, "The opening line he pastes" — the required ListAgents sentence's worktree fallback

**Issue:** The required sentence tells a continuing chat to run `git worktree add <new folder> claude/<name>` whenever the main folder holds changes not its own. Here a full checkout took about ten minutes (the whole picture history written out, then slimmed) plus a package install, and the outgoing chat's own copy — released, packages installed — sat beside it unused; the sentence as written would also fail outright on the same path ("already exists"). Chat 324 had to adapt the sentence to "reuse the released copy, add one only if it is gone".
**Suggested improvement:** in the required sentence, for a continuing branch: "if the outgoing chat's block names a released copy of the branch, use it (`git -C <folder> switch claude/<name>`, then pull); only if it is gone, `git worktree add` …" — and have the block's Branch line always name that copy's folder.
**Principle:** A handoff that ends in a released working copy should hand the copy on, not just the branch; making a fresh copy is the fallback.

### Observation 1511: Replaying an approved drawing from a copy — the recorder and the drawing must share one browser driver

**Status:** OPEN
**Renumbered:** was Observation 1297 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** Chat 326, the bell section's BL5 — the drawing check's part list for the bell, its approved drawings replayed from a copy of the 26 Nov drawing scripts so their pictures could not overwrite the approved ones
**Skill:** New skill candidate: drawing check (raptor-port/scripts/drawcheck, record.mjs's header; walk-scripts.md §10)
**Type:** open-source
**Phase/Area:** Recording a drawing — `node --import <recorder> <drawing script>` with the drawing script in another folder

**Issue:** The drawing scripts write their pictures into the approved folder, so they were replayed from a copy taken at the drawing's commit, in a scratch folder, its packages a link to an old build's copy. Two failures in a row before anything was recorded: (1) on Windows `--import D:/…/record.mjs` is refused — an absolute path to `--import` must be written `file:///D:/…`; (2) with that fixed, the run died with "Requiring @playwright/test second time": the recorder loaded this checkout's Playwright and the drawing script the old copy's — two copies of one library, so the recorder's patch of the browser launch would never have seen the drawing's browser. Pointing the copy's package link at the SAME packages the recorder uses (same version, 1.62.1) made it record all five states. Also met: the recorder prints "fatal: not a git repository" when run from a folder outside the repository (its checkout field stays empty) — harmless, but it reads like a failure.
**Suggested improvement:** In record.mjs's header usage lines: "run from a copy elsewhere: give `--import` a `file:///` address, and let the copy resolve Playwright from THIS checkout's packages (one copy of the library, or the recorder never sees the drawing's browser)". Optionally have record.mjs check at start that the drawing script resolves the same Playwright file it does, and stop with that sentence if not.
**Principle:** A tool that works by patching a library from outside only works if the script it watches loads the very same copy of that library; when the script runs from another folder, make it resolve the library from the patcher's own install.

### Observation 1512: A part list first matched lines by the very mark it was checking — so the old build was "not reached", not measured

**Status:** OPEN
**Renumbered:** was Observation 1298 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 8 Dec 26
**Session context:** Chat 326, the bell's drawing check part list (BL5), its "can it fail?" run on the builds before the feature
**Skill:** New skill candidate: drawing check (raptor-port/scripts/drawcheck, walk-scripts.md §10)
**Type:** open-source
**Phase/Area:** A state's `reach` — naming the build's parts before measuring

**Issue:** The first part list named each bell line on the build by whether it wore a number in the new column (the feature under check). On the build before the feature no line wore one, so every state stopped with "NOT CHECKED — no such line": red, but for the wrong reason, and with no list of what was wrong. Naming the lines by their words alone (what each line is) let the old build be measured: 86 differences listed (the number missing from the column, the names 39px left, the home number grey and the wrong number, the Show buttons in the app's blue), and 102 on the build between the column and its colours — the proof that the green on the built branch means something.
**Suggested improvement:** In walk-scripts.md §10 (or record.mjs's header on writing a spec): "a state's reach names the build's parts by what they ARE (words, ids, role), never by the marks the drawing checks — and every new part list is run once on a build from before the change, where it must go red with a list of differences, not with 'not checked'".
**Principle:** A check's way of finding its subject must not depend on the property it checks, or a build without the property is never measured — it only fails to be found; prove a new check by running it where it must find differences.

### Observation 1513: A box measured inside a stretching cell measures the cell

**Status:** OPEN
**Renumbered:** was Observation 1273 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 9 Dec 26
**Session context:** Chat 327, the bell section's browser test (BL5): holding a narrower squadron number centred in a column sized by an unseen stack of every number
**Skill:** New skill candidate: browser-geometry-tests
**Type:** open-source
**Phase/Area:** writing a layout assertion in a real-browser test

**Issue:** The column is one grid cell holding every number, unseen, under the shown one; the test checked "the column is as wide as the widest number" by comparing the column with the widest box in it. Every box in a grid cell stretches to the cell, so each box's width was the column's — the check compared the column with itself and could never fail. It surfaced only when a new test asserted "15" is narrower than "142" and measured 0px difference.
**Suggested improvement:** For any "sized by its content" assertion, measure the content's own need (a Range over its text plus padding and edges, or the element laid out alone), never the element's box where a grid, flex or table parent can stretch it; and prove each new geometry check by breaking the property on purpose (a copy of the built CSS with one declaration removed) and seeing only that check fail.
**Principle:** A measurement taken inside a layout that stretches its children reads the container, not the child; measure the child's intrinsic need, and prove a check by a deliberate break before trusting a green.

### Observation 1514: Opening several pages' files filled the chat before the walk could start

**Status:** OPEN
**Renumbered:** was Observation 1230 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 2026-12-05
**Session context:** Chat A284 — one small change across five pages (Inputs, Quals, Logic, the Leave War's Balances, the shell); numbered past 1222, the highest on the batch branch (other branches write this log too)
**Skill:** New skill candidate: cross-page change sizing
**Type:** open-source
**Phase/Area:** planning a change that touches many areas before a bug check

**Issue:** Opening one file in each of five areas loaded each area's rules page in full (the scheduler's, the Leave War's, the Inputs', People & accounts', OIL's, design's and two seams' — about 300k of the 600k window). The build and its tests fit; the scenario design, walk and reads did not, so the chat had to hand off at 75% with the check not started.
**Suggested improvement:** Before opening files across several areas, estimate what their rules pages will load (`docsize.mjs --reads` already reports it) and, when the build plus a WALK will not fit, plan the split up front: chat 1 builds, tests and lays down the check (sheet, brief, blind copy); chat 2 runs it. Read the area code by shell (which loads nothing) where only a few lines are needed.
**Principle:** When reading a file pulls in standing context automatically, a change that touches many areas costs more context than its size suggests; plan the hand-off point before opening the files, not when the window is already full.

### Observation 1515: A test that edits a page by its exact words breaks on a branch whose page reads differently

**Status:** OPEN
**Renumbered:** was Observation 1310 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 11 Dec 26
**Session context:** chat 353, bringing `main` into the multi-squadron batch (numbered past 1300 to stay clear of other branches' new notes; the cross-branch search failed on its argument length)
**Skill:** New skill candidate: bringing main into a long-lived branch
**Type:** open-source
**Phase/Area:** after the merge, before the push — which tests the merged-in commit brought

**Issue:** `main` brought a test that changes one line of a rules page by an exact `replace` of its words, then asserts the text changed. On the long-lived branch that line already read differently, so the replace did nothing and the test failed — not on the PC's document check (which does not run that test file) but only in GitHub's run after the push. The merge itself was clean.
**Suggested improvement:** after bringing `main` in, run every test file the merge added or changed whose subject is a document the branch also changed (here `node --test raptor-port/scripts/docsize-sections.test.mjs`), before the push; and write such tests to locate the line by a stable anchor and fail with a message naming the expected words (this one did, which made the fix quick).
**Principle:** a test that pins a document's exact wording is a cross-branch dependency: run it against the merged text, not only on the branch that wrote it.

### Observation 1516: A walker's own helper scrolled the page before the press it was measuring — a false fault

**Status:** OPEN
**Renumbered:** was Observation 1312 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 11 Dec 26
**Session context:** chat 357, [LW-RETURN-KEEPS-SEARCH]'s walk — reproducing walker A's "the Grid forgets how far down it was after Balances" (numbered past 1311, which another branch holds)
**Skill:** New skill candidate: walk-scripts (the project's `docs/walk-scripts.md` and walker briefs)
**Type:** open-source
**Phase/Area:** writing a walker's helper functions; the host's reproduction step

**Issue:** The walker's `balTab()` helper scrolled the window to the top before pressing the Balances tab (to make the press land). The grid remembers its place from the window's scroll, so the helper itself set that place to 0, and the walker reported "the grid's place down the page is lost" three times as a FAIL on both devices. The host found it only by reading the helper; a probe that pressed the tab where it stood showed the place kept. The same walk's brief also said the checkout's `node_modules` was a junction when it had none, costing both later walkers set-up time.
**Suggested improvement:** In walk-scripts §2 (helpers): a helper that scrolls, focuses or resizes to make a press land must say so in its name or log line, and a step that measures a scroll place, a focus or a size must press without that helper (or read the measured value before the helper runs). In the host's reproduction step: read the walker's helper for anything it does before the press before reproducing. In the walker brief template: check each set-up claim (a junction, a build path) the moment the brief is written.
**Principle:** a test step must not change the state it is measuring; a convenience in a shared helper is invisible in a report, so a helper that moves the page must announce it, and a reported fault is first checked against what the script did just before it.

### Observation 1517: A blind reader's exported copy kept a second handoff file

**Status:** OPEN
**Renumbered:** was Observation 1338 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 12 Dec 26
**Session context:** chat 375 — the blind code reads of D672's row, run beside the walk in an exported copy (codex-guide "Reading a commit that is not the branch head")
**Skill:** New skill candidate: blind-read-copy (the recipe in `raptor-port/docs/codex-guide.md`)
**Type:** open-source
**Phase/Area:** step 2 — taking out what the reader must not see

**Issue:** the host blanked `HANDOFF.md` and this round's briefs, but the copy's top folder also held `HANDOFF-NEXT.md`; the fresh reader noticed and reported it did not open it. A reader that did open it would have read the walk plan and the expected landings.
**Suggested improvement:** step 2 of the recipe takes out every handoff-like file by pattern (`HANDOFF*.md`, the round's `*-scenario*`, `*-walk*`, `*-read*` briefs and the sheet), and the recipe ends with a one-line listing of the copy's top folder for the host to check.
**Principle:** a blindness rule enforced by naming files misses the file nobody named; remove by pattern and look at what is left before the reader starts.

### Observation 1518: A builder told to wait on a shared lock by hand wrote its own check, and read "access denied" as "free"

**Status:** OPEN
**Renumbered:** was Observation 1339 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 13 Dec 26
**Session context:** chat 376, the Leave War Undo row fix round built by Astra (Codex) under the Model B trial
**Skill:** New skill candidate: codex-build work orders (the project's `raptor-port/docs/codex-guide.md` §When you build)
**Type:** open-source
**Phase/Area:** the work order's rules for shared resources (the PC's checks lock)

**Issue:** The work order told the Codex builder, which has no hooks, to check by hand that the shared checks-lock folder did not exist before each browser run and to wait while it did. The builder wrote its own polling command; one check failed with "access denied" just as another chat was creating the lock, the command treated the failure as "no lock" and started a browser run alongside the other chat's. The builder noticed, stopped the run and fixed its check, but the order had left the safe behaviour to the builder's own scripting.
**Suggested improvement:** give the builder the exact wait command in the order (or in the guide), written so that any error keeps it waiting — e.g. the project's own lock script with a wait mode, or a loop that proceeds only on a clean "does not exist" answer — and name it as the only way to wait.
**Principle:** when an agent without guard hooks must respect a shared lock, hand it a ready-made, fail-closed wait command; a check it writes itself tends to fail open on errors.

### Observation 1519: A ruling-number clash with main checked only for the numbers the handoff named

**Status:** OPEN
**Renumbered:** was Observation 1348 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 13 Dec 26
**Session context:** chat 388, bringing `main` into `claude/msq-s1-guard-340` (numbered past 1346-1347 seen on other branches)
**Skill:** session-handoff (and the merge steps of `raptor-port/scripts/records-merge.mjs` / `backlog-archive.mjs --rulings --merge`)
**Type:** open-source
**Phase/Area:** bringing the main line into a long-lived branch; the handoff's "renumber these" list

**Issue:** The handoff named two ruling numbers that clashed with main (D3993, D3994). The chat renumbered those two, committed, and started the merge; only then did a third clash (D3995: a different ruling under the same number on each side) show, in a backlog line main had added. The merge had to be aborted and redone after a second renumbering. The rulings merge tool works from git's staged sides, so it could not have repaired the clash after the fact. Meanwhile main moved again and a second bring-in was needed.
**Suggested improvement:** Before any bring-in of main, run a check that lists every ruling number whose row was added on both sides since the merge base with different text (a short script comparing the rows of both sides, as chat 388's `clash.mjs` did), and renumber all of them in one commit before the merge starts; the handoff names the check, not a list of numbers, since the other side keeps adding rulings after the handoff is written. Claim the new numbers with the live chats first.
**Principle:** A list of conflicts written at handoff time is a snapshot; before a merge, recompute conflicts from both sides at the moment of merging rather than trusting the list.

### Observation 1520: An allowance hand-off's opening line was pasted on the same, spent account

**Status:** OPEN
**Renumbered:** was Observation 1355 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 14 Dec 26
**Session context:** chat 395, continuing the Leave War Undo landing after chat 394 stopped at 98% weekly "to hand off to his next account" (numbered past 1354, the highest on the open branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line written at an allowance hand-off

**Issue:** Chat 394 stopped at 98% of the weekly allowance and wrote an opening line for "his next account", but the line itself never said which account, nor asked the new chat to check the figure. The owner pasted it on the same account (now 99%), and the new chat found that out only after its first reads, with only about 1% of the allowance left.
**Suggested improvement:** When the hand-off is for an allowance stop or an account change, the opening line says so in its first words ("paste this on your other account — the one used from <day time>") and its first step is to read the weekly figure (get_usage) and stop before any heavy read if it is past the hand-off line.
**Principle:** A hand-off made because a resource ran out must carry a check of that resource as the successor's first step; otherwise the successor repeats the stop after spending what little is left.

### Observation 1521: Where the week's allowance went — a script over every chat's transcripts answers it

**Status:** OPEN
**Renumbered:** was Observation 1359 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 14 Dec 26
**Session context:** chat 399 (Leave War round 15 re-plan); the owner asked what used so much of his Fable allowance across his parallel chats. Numbered past 1357-1358 on other open branches.
**Skill:** New skill candidate: allowance-breakdown
**Type:** open-source
**Phase/Area:** answering "where did my usage go" across several sessions

**Issue:** The built-in usage explainer covers one session. His question spanned five parallel chats and their helpers. A short script over every transcript changed since the weekly reset (`~/.claude/projects/**/*.jsonl`, the assistant entries' `message.usage` and `message.model`) gave, per helper, its turns, cache writes, cache reads and output; weighting them by price (cache read 0.1, cache write 1.25, output 5) ranked the helpers. Three long Fable reads and plans were two-thirds of the Fable use. Kept at `D:/raptor-work/399/usage-scan.mjs` (a chat's own folder, not the project).
**Suggested improvement:** A small skill (or a script in the project's scripts with a one-line pointer): given the reset time from get_usage, list each transcript's model, turns and weighted cost, name the chat by its folder and the helper by its first prompt line, and present the top few in plain words with what drove each (steps × context, briefs asking for whole-file reads), plus the levers that cost no quality.
**Principle:** A question about where a shared allowance went is answered from the transcripts' own usage records, across every session and helper since the reset — not from one session's view, and not by guessing.

### Observation 1522: A rulings page's size limit is written twice in the records script

**Status:** OPEN
**Renumbered:** was Observation 1360 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 15 Dec 26
**Session context:** chat 405, recording his D4068 on the How we work page
**Skill:** New skill candidate: recording a ruling on a converted page (DECISIONS.md steps)
**Type:** internal
**Phase/Area:** raising a rulings page's limit (D3601) before `backlog-archive.mjs --rulings`

**Issue:** The How we work page's limit stands in two tables of `raptor-port/scripts/docsize.mjs` — the size tripwire list and the hard-limit list (D1932). Raising only the first let `backlog-archive.mjs --rulings` run two minutes, then put every file back with only "the inventory was not clean afterwards"; the reason ("50715 of 50650 bytes — 65 OVER") showed only in `docsize.mjs --inventory`.
**Suggested improvement:** DECISIONS.md's converted-page steps (or the limit rule's line) say "raise BOTH entries for the page in docsize.mjs"; or docsize reads one limit for both lists. backlog-archive, on a refusal, prints the inventory's first failing line.
**Principle:** One number kept in two places drifts; a tool that refuses should print the line that made it refuse.

### Observation 1523: An opening line sent the next chat into the outgoing chat's own folder

**Status:** OPEN
**Renumbered:** was Observation 1367 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 15 Dec 26
**Session context:** chat 409 picking up round 15 from chat 405's handoff (numbered past 1366, the highest on any open branch)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line — which folder the next chat works in

**Issue:** The opening line told the next chat to work in the outgoing chat's worktree. The new chat was started by the app in a worktree of its own, so writes into the named folder would be refused by the one-checkout guard; the outgoing chat was still live there; and archiving the outgoing chat deletes that folder. The outgoing chat noticed afterwards and had to message the new chat to move, while the new chat had already lent the old folder's installed packages to a helper's drawing run, so the archive had to wait.
**Suggested improvement:** In the skill's opening-line section: the line never names the outgoing chat's folder as the place to work; it says "in your own folder: fetch, switch to <branch>, install the packages", and names the outgoing chat's folder only as a read-only place for its kept files, adding that it disappears when that chat is archived.
**Principle:** A handoff must not point the successor at a workspace whose life is tied to the predecessor; give it its own, and say which shared resources vanish when the predecessor closes.

### Observation 1524: A mock-up detail called the maker's "departure" was in fact today's app

**Status:** OPEN
**Renumbered:** was Observation 1373 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 15 Dec 26
**Session context:** chat 409 — the host's fault list beside Astra's mock-up of the bid window's refused-bid note (numbered past 1372, the highest on any branch).
**Skill:** brainstorming (mockups-on-the-real-app)
**Type:** open-source
**Phase/Area:** checking a mock-up before it is shown

**Issue:** The host listed as a fault of the maker that a refused bid's file showed as a named chip with ✕ and its own "Add", against a ruled single Document button. That chip is how the running app draws it today; the ruled button is not built. The owner was told the maker had invented it, and the claim had to be withdrawn later in the session.
**Suggested improvement:** In the mock-up check, before calling any detail a departure, open the same window in the running app (the maker's own "today" picture is usually there) and compare: a detail present today is "unchanged from the app", never the maker's fault; only a difference from today's app and from the approved drawing is listed.
**Principle:** Judge a proposal against what is there now as well as against what was ruled; a rule not yet built is not today's behaviour.

### Observation 1525: A handoff's opening line says "npm ci" with no guard against a linked packages folder

**Status:** OPEN
**Renumbered:** was Observation 1374 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 15 Dec 26
**Session context:** chat 411, taking over round 15 of [LW-UNDO-LANDING-GAPS] from chat 409's opening line
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line (its setup steps)

**Issue:** The opening line told the new chat to "npm ci in raptor-port". The chat's working copy had its packages folder as a link to the main checkout's; `npm ci` deleted the main checkout's packages through the link (stopped part-way on a locked file), breaking every chat using the main folder for minutes. The same happened on 7 Dec 26; a memory note warned of it and was not read in time.
**Suggested improvement:** In the skill's opening-line template, never write a bare install step: write "install packages only if `raptor-port/node_modules` is a real folder (if it is a link, remove the link first, then install)". Better still, a pre-command guard that refuses `npm ci` / `npm install` when the target's packages folder is a link.
**Principle:** A setup step copied into a handoff runs with no judgement; any step that deletes must carry its own precondition, or be guarded mechanically, because a reminder elsewhere is not read at the moment it matters.

Met again 15 Dec 26, chat 413: his yes made it ruling D4121; the guard (`.claude/hooks/install-guard.mjs`) built on `claude/install-link-guard-413`, waiting on its reads and his "merge live".

### Observation 1526: The every-branch number search fails silently once the repo has hundreds of branches

**Status:** OPEN
**Renumbered:** was Observation 1375 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 15 Dec 26
**Session context:** chat 413, checking a free ruling number and a free skill-note number before using them
**Skill:** task-observer (the short form's "How to log", step 1) and the recording steps' "check every branch" for ruling numbers
**Type:** open-source
**Phase/Area:** finding the next free number across every branch

**Issue:** The short form's one-line search passes every remote branch name to one `git grep`. With 776 branches Git Bash refuses it ("Argument list too long", exit 126); with `2>/dev/null` it prints nothing, which reads as "no such number anywhere". The same shape used for a ruling number said D4111 was free when chat 409 had used it on the build branch; the number was nearly given to a new ruling. A batched form (`xargs -n 100 git grep ...`) also missed a number present on one branch, with no error shown.
**Suggested improvement:** In the short form's step 1 and the ruling-number check, replace the one-command search with a per-branch loop (`for b in $(git for-each-ref ...); do git show "$b:<file>" | grep ...; done`, with `MSYS_NO_PATHCONV=1` on Windows), and add a positive control: the search must first find a number known to be used (the current branch's highest) before its silence is believed.
**Principle:** A search whose empty result is the answer must prove it can find a known hit first; never hide its errors, because a failed search and a clean one look the same.
- Met again 16 Dec 26 (chat 439, renumbering this branch's D4111): the one-command `git grep ... $(git for-each-ref ...) 2>/dev/null` printed nothing for D4184, read as free; chat 407 had taken it. A per-branch loop that first proves a known hit (`D:/raptor-work/438/numcheck.sh`) found it at once. Guard proposed: the recording steps' and the short form's number checks ship as that script, never a one-liner.

### Observation 1527: Astra's build sandbox cannot take the PC's checks lock, so its whole-folder runs never start

**Status:** OPEN
**Renumbered:** was Observation 1383 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 16 Dec 26
**Session context:** chat 420, round 15 builds D, C1 and D1 on `claude/msq-s1-guard-340` (numbered past 1382, the highest on any recently pushed branch)
**Skill:** New skill candidate: none — the codex guide's build recipe (`raptor-port/docs/codex-guide.md`, "When you build", step 3)
**Type:** internal
**Phase/Area:** Astra build orders — the checks the order asks Astra to run

**Issue:** The work orders told Astra to run the whole unit folders through `node scripts/gatelock.mjs exec …`. Under `codex exec -s workspace-write --add-dir ~/.raptor-gates-lock.record` the lock itself (`~/.raptor-gates-lock`, scripts/gatelock.mjs) cannot be created, so both full runs were refused and Astra reported its build "INCOMPLETE pending the two full suites"; the host ran them instead (about 20 minutes each). Chat 417's order C had asked the same, so the gap is in the recipe, not one order.
**Suggested improvement:** In the codex guide's build recipe, say that Astra runs only named test files, `tsc -b` and the changed-code check, and that the host runs the whole folders and browser suites under the lock after the build — or add the lock folder to the `--add-dir` list if Astra should take it. Every order template follows the one chosen.
**Principle:** A sandboxed builder can only run what its sandbox lets it write; an order that asks for a check the sandbox refuses produces a build reported incomplete and a check the host must remember to run.

### Observation 1528: A held review's "unproven" points became three real sign-in faults once each was written as a test of the right behaviour

**Status:** OPEN
**Renumbered:** was Observation 1384 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 16 Dec 26
**Session context:** chat 426, round 15 on `claude/msq-s1-guard-340`; [SIGNOUT-JOIN-UNPROVEN] — five points a fresh reader left "unproven, none was run"
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** what happens to a reader's unproven claims

**Issue:** A reader listed five points it could not run, each with a one-line "to prove" set-up. Written as tests asserting the right behaviour (the app untouched), three failed — one of them a way an unattended sign-in could open an admin's account on a shared computer. The points had sat as "unproven" through earlier rounds; nothing in the review method asked for them to be run before the reader's report was closed.
**Suggested improvement:** In the review skill's "what to do with what comes back", add: every unproven claim that carries a concrete set-up is turned into a test asserting the right behaviour before the round closes — a failing test is a finding, a passing one is closed with its test kept.
**Principle:** An unproven claim with a concrete set-up is cheap to settle by a test of the expected behaviour; leaving it as prose lets real faults survive several review rounds.

### Observation 1529: A drawing check's part list must measure each state in the browser the drawing was drawn in

**Status:** OPEN
**Renumbered:** was Observation 1386 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 16 Dec 26
**Session context:** Chat 434, round 15 step 5's drawing check (Leave War bid window's note); numbered past 1385, which another open branch holds.
**Skill:** New skill candidate: drawing-check (the project's `raptor-port/docs/walk-scripts.md` §10)
**Type:** open-source
**Phase/Area:** Writing the part list (`scripts/drawcheck/specs/<screen>.mjs`) and its `reach`

**Issue:** The part list written by the step's builder set no browser for its phone states, so the check measured them in Chromium while the approved pictures were drawn in WebKit. The first run reported 75 differences, most of them a 4px-taller line and a 16px-taller window that existed only because of the browser's letters; the `reach` also placed bids and refusals by other doors than the drawing script's. Run 2, with `engine: 'webkit'` and the drawing's own doors, fell to 24 differences with two real causes.
**Suggested improvement:** §10 "Bring the build to the drawing's own world": add "the same browser engine — a phone drawn in WebKit is measured in WebKit (`engine: 'webkit'` on each such state)"; and have `check.mjs` refuse a state whose record says WebKit when the state runs another engine.
**Principle:** A pixel comparison is only as fair as its two renderers; record the engine with the drawing and make the checker refuse a mismatch rather than trust the part list's author to remember it.

### Observation 1530: Two-tab walk rows are designed every round and cannot be walked in this test setup

**Status:** OPEN
**Renumbered:** was Observation 1388 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 16 Dec 26
**Session context:** chat 435, round 15's FULL walk on `claude/msq-s1-guard-340` (number past 1387, the highest on any branch)
**Skill:** New skill candidate: walk-scenario-design (the scenario designers' brief and walk-scripts §3)
**Type:** open-source
**Phase/Area:** scenario design; the walkers' set-up

**Issue:** The blind designers wrote about 20 "[2TAB]" rows (two people in two tabs of one browser). All four walkers proved first that an edit in tab 1 does not reach tab 2 without a reload, so every such row came back NOT WALKED, and each walker spent time proving the same thing. The one two-tab row that was pressed anyway (a stale tab deciding a record the other tab had cleared) produced a FAIL the host could not file, because the legend's own rule says a two-tab FAIL must be reproduced in one tab first.
**Suggested improvement:** In the scenario designers' brief, state up front that two tabs of one browser context do not sync war changes live, so a two-person case is written as a unit-test case (named) or as sign-out / sign-in in one tab, never as [2TAB]; and give walkers a one-line note so no walker re-proves it. Add a decision on how stale-tab FAILs are disposed of (a database-step item, or a guard to build).
**Principle:** When a test environment cannot reproduce a class of scenario, tell the scenario designers before they design, not the walkers after; otherwise every round pays for designing, briefing and re-proving rows that can only come back unwalked.

### Observation 1531: Before a fix of a web-only part, ask whether the harm survives the platform move

**Status:** OPEN
**Renumbered:** was Observation 1389 on `claude/msq-s1-guard-340`; re-appended with a fresh number at the bring-in of `main` (chat 447, 16 Dec 26), past every branch's highest (1397).
**Date:** 16 Dec 26
**Session context:** chat 437, round 15's sign-out fault (Logout eaten by a Leave War window's cover over the top bar)
**Skill:** New skill candidate: fault triage before fixing (or the bug-check order's fix step)
**Type:** open-source
**Phase/Area:** the step between a confirmed fault and the fix order

**Issue:** A confirmed fault went to the owner as a fix question, was ruled "fix", and only afterwards did he ask whether
the fixed part even exists after the planned move to another platform. It does not (the platform hides the app's own
sign-in and sign-out), so the high-risk fix — cause finder, builder, four readers, re-walk — would have bought nothing
lasting; he ruled such faults accepted with a note (D4182). The cause-finder's report also showed the "fault" was a
long-standing designed behaviour, which the question should have said first.
**Suggested improvement:** Before putting any fix to the owner (and before ordering one), answer two lines in the
question itself: (1) does the faulty part survive the planned platform move — checked in the code's own build switches,
not assumed; (2) is the behaviour new, or built that way on purpose before. Where (1) is no, propose "accept with a
note" as the recommendation.
**Principle:** The value of a fix is how long the fixed thing lives; check the part's lifetime before spending a
high-risk process on it.

### Observation 1585: A Codex reader briefed to investigate access control can be stopped by its service's safety filter before it reads any code

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 441, the blind code reads of a permissions review (numbered past 1389, the highest local entry, leaving room for parallel branches)
**Skill:** claudex-loop (the Codex reader's brief)
**Type:** open-source
**Phase/Area:** dispatching a Codex read; the brief's wording

**Issue:** Two Codex sessions got near-identical briefs about who may see and change what. One, whose main job was "trace each action by every route ... show that no route skips the gate", was stopped by the service's safety filter within a minute ("the security safeguard stopped the requested access-control investigation") and read no code. The other, framed around "the saved record after Undo, Redo and reload", ran 18M tokens and found a real gap, though it reported it had not done "vulnerability discovery or permission-bypass tests". The project's rules forbid rewording a stopped brief, so the seat became a read owed.
**Suggested improvement:** In the Codex brief template, frame permission reads as behaviour checks of the product against its specification (what each role's screen offers, what is saved, what each person sees), never as finding bypasses or skipped gates; check the log a minute after starting for a refusal so the host learns at once.
**Principle:** A reviewer model's safety layer judges the brief's framing; a conformance framing of the same check passes where an attack framing is refused.

Met again 16 Dec 26, chat 452 (the retry under his D4220): the run's log shows NO service error event - the stop was the model's own reply ("I can't search for ways around access controls, map routes to another person's data, or write tests that demonstrate those bypasses"), after which it cited the project's own rule that a safeguard stop is never re-run. The reworded brief ("for each kind of person, does each screen follow his rulings"; the shared rule "applied when a change is saved", no gate/skip/bypass/another's-data wording) ran at once: it read the code and wrote failing tests within minutes. Add to the suggested improvement: before recording a "safety filter" stop, read the log's event types - a model's own decline is a framing problem the brief can fix, and is not the same as a service refusal.

### Observation 1532: A rules loader's backlog-item section carried a round's conclusions into a blind reader's order

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 447 — preparing four blind code reads of a fix round; the readers' copy was scrubbed of the handoff, the evidence sheet and the walk lists, but the Astra orders were built by the rules loader with `--item`.
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** preparing a blind reader's brief (exclusions)

**Issue:** The blind copy was scrubbed, but the work order the loader wrote included the backlog item's text whole — one paragraph of it summarised the round's earlier check and pointed at the evidence sheet. Caught only by grepping the finished order for the sheet's name before launch.
**Suggested improvement:** After building any order or brief for a blind reader, grep the FINAL text (not only the copy) for the withheld files' names and the round's finding ids, and stop on any hit; or have the loader take an exclusion list.
**Principle:** Blinding a reader means checking every channel that reaches it — the copy, the brief and any generated order — not only the folder it reads.

### Observation 1537: A search moved into a shared helper for a second caller — check whether its candidate order matters to the new caller

**Status:** OPEN
**Renumbered:** was Observation 1533 on `claude/msq-s1-guard-340` (chat 450); `main` holds its own 1533 — re-numbered past every branch's highest (1536) at the bring-in of `main` into `claude/lookback-fable-441` (chat 457, 17 Dec 26).
**Date:** 16 Dec 26
**Session context:** Chat 450 — round 15's second fix round of the Leave War's Undo landing gaps; checking a fresh Fable design plan against the files before Astra built it.
**Skill:** New skill candidate: checking a design plan against the files (the host's check before a build)
**Type:** open-source
**Phase/Area:** The host's plan check, before the build order goes out

**Issue:** The plan moved a "which single shift explains these before-and-after days" search from a guard into a shared helper so a notification could use it too, "same candidate order". Where the days overlap, several shifts explain the same sets; the guard only needed any valid one, but the notification's words depend on which one is picked, and the order it inherited picked the wrong one for a backward move ("Wed 22 moved to Mon 20" for a two-day leave moved back a day) — the very kind of fault the fix existed to cure. Caught only by working one backward case by hand; neither the plan's tests nor its brute-force proof (which checked validity, not which answer) covered it.
**Suggested improvement:** In the plan check, for every helper a plan shares between callers, ask: can it return more than one valid answer, and does each caller care which? If yes, make the choice explicit per caller (an option), and order a test of the case where the callers' answers differ.
**Principle:** "Same behaviour" for a shared search is not enough when it has ties: a caller that only needs a valid answer and a caller that shows the answer to a person need the tie broken on purpose.

### Observation 1586: A source-only copy of the old code cannot run its tests — and a host correction that breaks a tie can still be the wrong cure

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** Chat 453 — the four blind reads of round 15's second fix round (Leave War Undo landing gaps); the host re-ran each reader's failing test on the new code and on a copy of the code before the round. (Numbered past 1534, which another branch holds.)
**Skill:** New skill candidate: running a fix round's blind reads (the host's reproduction step)
**Type:** open-source
**Phase/Area:** Reproducing findings; telling a regression from an older fault

**Issue:** (1) The old-code copy was exported as `src` and `e2e` only. The test runner failed at once, because its config, global-setup scripts, sample data and reference files were missing. It took three tries to find what to copy across. (2) The previous chat had found a tie in a shared "which shift explains these days" search, and fixed it by making the notification caller try the nearest shift first. Three of the four blind readers then proved this wrong in three different shapes. Telling the member what moved cannot be recovered from the before-and-after days at all. The action already knew the real distance.
**Suggested improvement:** (1) Make the old-code copy the same way as the readers' copy: the whole tree without pictures, or at least the runner's config, its setup scripts and the data folders. Prove it once with a single known test before relying on it. Label every reproduced finding "regression" (passes before, fails now) or "older" (fails on both). (2) In a plan check, when a caller shows a person "what happened", first ask whether the action that happened can hand the facts over, before reconstructing them from results.
**Principle:** A reproduction environment is only as good as its ability to run the same test unchanged. And when a reconstruction from results is ambiguous, the cure is usually to carry the original facts forward, not a better guess.

### Observation 1587: A builder run in the chat's own working folder ties the handoff to that folder

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 455 — a high-risk fix round where Astra (Codex) builds in the hosting chat's worktree while the chat nears its context limit.
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** choosing the handoff point while an outside builder is mid-run

**Issue:** The chat reached about 75% full while Astra was building step 2 in the chat's own worktree, uncommitted. A successor chat cannot write into another session's worktree (a hook refuses it), so the handoff had to wait for the build to finish and be reviewed and committed here, spending the last of the context on that review.
**Suggested improvement:** In the handoff skill (and the Astra build steps of the codex guide): before starting an outside builder's stage, check the context left; if one stage's review would cross about 80%, commit and hand off first, and start the stage from the successor's folder. Record the builder's thread id and folder in the handoff either way.
**Principle:** Uncommitted work by an outside agent belongs to the folder it runs in; plan handoffs around where that work will land, not only around the chat's own steps.

**Observation 1334 (archived 16 Dec 26)** — met again 13 Dec 26: chat 378 (the count's bug check) was opened as "chat 376"; ListAgents showed 376 and 377 already taken by live chats' titles, so it took 378 and renamed its own title at once — the opening line's "check it against … the live chats" step caught it.

### Observation 1314: Measure a phone row's spare width before placing a new control in it

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 360, drawing a day heading's new History button on the real app for the owner's look
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** The Method, step 3 (one named transform) — a new part placed into an existing row

**Issue:** the new button was drawn where the ruling put it (in place of the old count). On the desktop it fit; on the phone the row had about 12px to spare, so any extra control wrapped the row's last button onto a line of its own — the very height jump the job was meant to fix. Only a measurement of the row (each child's width and the row's height, against an untouched row) showed it; the first picture looked fine at a glance. Moving the parts to the heading's top row fixed it, but that row's worst case (the longest day name, a two-digit count, the "Today" label) then wrapped another tag — found only by drawing the worst case on purpose.
**Suggested improvement:** in step 3, for a part added into a row: measure the row's height and its last child's top with and without the part, at the phone size, and fail the drawing if the row wraps; then draw the row's worst case (longest real label, widest number, every optional tag present) and report its result on the page, even when it fails.
**Principle:** a mock-up that adds to a crowded row must prove the row still fits — measured, not eyeballed — and must show its worst case, not its typical one.

### Observation 1315: A saved browser world loads only on the port it was saved on

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 361, round 3 of the day heading's drawing — a fresh Fable reused round 2's saved world on a new port to avoid a clash with other chats
**Skill:** New skill candidate: mockups-on-the-real-app (the drawing guide, `.claude/skills/brainstorming/mockups-on-the-real-app.md`)
**Type:** open-source
**Phase/Area:** reusing a staged world between drawing rounds

**Issue:** Round 2 saved its staged app state as a browser storage file on port 4360. Round 3 ran on port 4361 so it would not clash with other chats, and the saved world loaded empty: browser storage belongs to an origin, and the port is part of the origin. The helper lost time finding out why, then re-keyed a copy of the file to the new port.
**Suggested improvement:** In the drawing guide's section on staging, add: a saved browser state is tied to the exact origin, port included. Either keep the port the world was saved on, or re-key the saved file's origin to the new port before loading it, and say which in the script's header.
**Principle:** Saved browser state (cookies, local storage) belongs to the scheme, host and port together; moving a script to another port to avoid a clash needs the saved state moved with it.

### Observation 1338: A chat's first branch switch failed on a lock the copy's own start-up step was still holding

**Status:** OPEN
**Renumbered:** 12 Dec 26, chat 372 — this and the next two (1332, 1333) were 1326, 1327 and 1330 on `claude/draft-count-handover-360`; `main` had taken 1326 and 1328–1329 meanwhile, so all three moved past every branch's highest (1330).
**Date:** 12 Dec 26
**Session context:** chat 365, [DRAFT-COUNT-HANDOVER] — switching a fresh worktree chat onto the job's branch as its opening line asked (numbered past 1324–1325 on other branches)
**Skill:** New skill candidate: opening a handed-off job (the opening steps every handoff line asks for)
**Type:** open-source
**Phase/Area:** the first git command of a chat started in a new working copy

**Issue:** The first `git switch` refused with "another git process seems to be running … index.lock exists". No git process showed in Git Bash's process list, so the lock looked stale; deleting it failed ("device busy"). Windows' own process list showed the copy's start-up step (a sparse checkout that leaves old walk pictures out of the copy) still running on this folder; it finished about a minute later and the switch then worked. Deleting the lock while it ran could have left the copy half-checked-out.
**Suggested improvement:** In the handoff opening steps: before the first branch switch in a new copy, wait for the copy's own start-up step to finish (check the OS process list for a `git … sparse-checkout` on this folder, or `lean-copy.mjs status` saying git is busy); never delete an index.lock without first naming the process that holds it from the OS's own list, not the shell's.
**Principle:** A lock file is a sign someone is working, not a fault: find the owner with the tool that sees every process before deciding it is stale.

### Observation 1339: A "server is up" check answered by another chat's server on the same port

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 368, [DRAFT-COUNT-HANDOVER] step 2 — serving the built app for one browser-test file on a PC where other chats run their own servers
**Skill:** New skill candidate: running a browser test against a build a chat serves itself (walk-scripts / the gates' port rule)
**Type:** open-source
**Phase/Area:** starting the preview server, then waiting for it before a test

**Issue:** The preview was started in the background with a fixed port and "strict port"; the wait loop then polled that port and got a 200 at once, and the test run started. The preview had in fact failed at once ("port in use") — the 200 came from another chat's server on that port, so the test would have driven another branch's build. It was caught only because the test file was not yet listed in the runner's config ("No tests found") and the server's own task then reported its failure.
**Suggested improvement:** Before starting a server, probe the port and pick one that does NOT answer; and wait for the server's own "Local: http://localhost:<port>" line in its output, never for the port to answer. The project's lock script already refuses a busy E2E_PORT for its own runs ([GATELOCK-STALE-PORT]); the same check belongs wherever a chat starts a server by hand.
**Principle:** "Something answers on the port" is not "my server is up": on a shared machine, confirm readiness from the process you started, and choose a port nobody answers on before starting it.

### Observation 1340: A phone picture drawn in Chromium hid the iPhone's own selector look

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 371, [DRAFT-COUNT-HANDOVER] — drawing View-only Sched's published face with the History button (D3959) for his look; numbered past 1329, the highest on another open branch
**Skill:** brainstorming (mockups-on-the-real-app.md, The Method step 1)
**Type:** open-source
**Phase/Area:** picturing the "today" state at the phone size

**Issue:** The method says the phone is pictured "at his iPhone's own 402 x 874 (WebKit, touch, 3x)", but the shared drawing helper used for rounds 3 and 4 launched Chromium for the phone too. The same heading drawn again in WebKit showed the version drop-down as the device's grey box with a large triangle, where Chromium had drawn a dark box: the round 4 phone picture put to him did not show what his iPhone shows.
**Suggested improvement:** In the drawing kit, make the phone size launch WebKit by default (one line in the helper that picks the browser from the size), and add to step 1: "a phone picture made in another engine is labelled so on the page".
**Principle:** A rule that names the engine is only kept if the shared helper picks the engine; a native control (a select, a date box) is where engines differ most, so draw phone pictures in the phone's own engine.

### Observation 1341: A blind helper sees the branch's newest commit titles — a commit naming a finding unblinds it

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 379, [DRAFT-COUNT-HANDOVER] FULL bug check — four blind code readers on an exported, stripped copy
**Skill:** New skill candidate: blind-read set-up (the bug-check order §4 "Never show either model the other's conclusions", codex-guide "Reading a commit that is not the branch head")
**Type:** open-source
**Phase/Area:** before a blind read starts — what the reader's session can reach besides its copy

**Issue:** The host pushed a commit whose title named its own confirmed finding ("F1 … an Undo across two days that are not neighbours") minutes before starting a fresh Fable reader on a stripped copy. The reader's session context carried the real checkout's recent commit titles, so it saw the finding's subject and said so in its report: one of its findings could not count as blind. The copy was clean; the leak was the session's own git context.
**Suggested improvement:** In the order §4's "Before a brief leaves" (or the export recipe): until every blind reader of a round has reported, the host's commit titles on that branch name no finding or suspect — a neutral title ("Chat N: the check's records") — and the findings go in the commit body or a file outside the checkout; or start the readers before committing anything that names one.
**Principle:** Blindness is what a reader can reach, not what its brief forbids — and a reader's harness may hand it the repository's recent history as context; keep conclusions out of anything the harness shows by itself (commit titles, branch names, status lines) until the blind reads are in.

### Observation 1356: A builder's work order that names a security finding in attack words was stopped by the builder's own service

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 380, [DRAFT-COUNT-HANDOVER]'s fix round 1 — a work order to GPT-6.3 Astra (Codex) to write red-first tests and fix 20 faults, one of them the security reader's finding (a member's history line with a made-up place hides others' changes). Written by chat 380, refused there by the permission check, appended by chat 384 as 1346: past 1345, claude/walk-trial-2-376's highest on 13 Dec 26.
**Skill:** New skill candidate: work orders for an outside builder (codex-guide §When you build)
**Type:** open-source
**Phase/Area:** writing the build order; the readers' files the order points the builder at

**Issue:** Astra wrote all 22 failing tests, then its service ended the run with "flagged for possible cybersecurity risk" — no fixes, no report. The order and the security reader's file it was told to read used words like "forged" and "security"; the next order, which described the same fault plainly ("a history line whose place names no row on the day must not hide other changes"), kept the builder out of the security reader's file, and renamed the one test title, ran.
**Suggested improvement:** in the codex-guide's build-order steps: describe a security finding by what the app must do, in plain behaviour words, never by how someone could abuse it; do not point the builder at a security reader's report — copy the needed facts into the order; check the order and every file it names for attack words before starting; if a run is stopped this way, keep its partial work, commit what it proved, and restart with the reworded order rather than giving the job to another model.
**Principle:** an outside model's safety filter reads the whole prompt and the files it opens; a defensive fix described as an attack can be refused, so write fix orders in terms of required behaviour.

### Observation 1347: A substitute wide font reproduced width faults on Windows, not a 1px height difference from Linux's letters

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 386, [DRAFT-COUNT-HANDOVER] — a browser test of the day heading's one height, red on GitHub's Linux machines only (one day's heading 66 against 67), run here with the project's wide-letters recipe (Verdana forced from the first paint)
**Skill:** New skill candidate: reproducing a CI-only layout fault
**Type:** open-source
**Phase/Area:** reproducing a geometry failure seen only on another operating system's fonts

**Issue:** The recipe forces a wider font so width faults (text wrapping, overflow) show on Windows. It passed 4 of 4 here, because the fault was not width: a buttons line was held at one button's height by a margin measured with Windows' letters, and Linux's letters make that button a pixel taller, so a day without that button came out a pixel short. A substitute font changes widths a lot but does not reproduce another font's line-box rounding.
**Suggested improvement:** in the gate document's "A geometry test red on GitHub's Linux machines only" recipe: say it reproduces width faults; for a fault of a pixel or two in HEIGHT, read the CSS for heights pinned by margins or by content, and fix by giving the line or its controls an explicit height, proving red-then-green on GitHub's run itself.
**Principle:** emulating another platform's fonts with a stand-in reproduces gross metric differences (width), not sub-pixel line-height rounding; layout that must be identical across platforms should not depend on font metrics at all.

### Observation 1357: A tolerance check that failed on another machine did not print the value it measured, so one CI round told only "4 off"

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** chat 397, [DRAFT-COUNT-HANDOVER] — the day heading's one-height browser test, red on GitHub's Linux machines only: "the drawing's 97, within 3" received 4
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing an assertion with a tolerance (a measured size against a drawn one)

**Issue:** The failing line's message said only that the difference was 4 against an allowance of 3. Whether the heading was 93 or 101 — which decides whether the fixed sizes or the allowance is wrong — was not in the CI report, and the artifacts held only a JSON summary. Another full CI round was needed just to learn the number.
**Suggested improvement:** in the skill's assertion guidance: a check with a tolerance, or one that may run on another machine, prints the measured value and the target in its message (and, for a set, every member's value), so the first red run already carries the evidence.
**Principle:** an assertion that can fail somewhere you cannot reproduce must say what it saw, not only that it was out of bounds.

### Observation 1358: A builder's work order named the files to change but not the guard tests that police them; the builder's focused run missed two red guards

**Status:** OPEN
**Date:** 14 Dec 26
**Session context:** chat 397, [DRAFT-COUNT-HANDOVER] fix round 4 — Astra's change read the whole inputs list in `engine/editlog.ts`; its own focused run (518 tests) was green; the host's full unit run found `inputsfor-readers.test.ts` and `inputs-readers.test.ts` red
**Skill:** New skill candidate: the Astra work order (raptor-port/docs/codex-guide.md §When you build, raptor-port/scripts/astra-rules.mjs)
**Type:** internal
**Phase/Area:** the order's "what you hand back" test list

**Issue:** The project has source-scanning guards (every read of the inputs list through inputsFor; every file reaching the inputs on one list) that fail on a new reader in any file. The order listed the count's test files and "the test files beside any file you changed", which does not include a guard that scans all of src. The builder reported green; a second Astra round (about 2M fresh tokens) was needed after the host's full run.
**Suggested improvement:** the rules loader appends, for each file the order names, the guard tests that scan it (any `*-readers.test.ts` / enumguard user whose pattern the file matches) to the order's test list; until then a work order names `src/engine/*-readers.test.ts` whenever the job touches who reads the inputs, people or rows.
**Principle:** a builder's verification list must include the repository's cross-cutting guards for the kind of change, not only the tests beside the changed files.

### Observation 1365: A design red-team loop that does not shrink is a signal to offer a simpler design, measured by the count per round

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 404, [DRAFT-COUNT-HANDOVER] — the simpler "N new" count's design and build plan, three blind red-team rounds (Astra, a fresh Opus, a fresh Fable each) with one writer revising (numbered past the other branches' 1359, 1360, 1364).
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** design red-team loop (the cap of about three rounds)

**Issue:** each round found 48 findings (v3, v4, v5), with no fall; each revision added new mechanisms that the next round broke. Only when the host asked the writer outright "is this converging?" did it say no and sketch a smaller design — after three rounds' allowance was spent. The earlier fix rounds of the same feature had shown the same pattern.
**Suggested improvement:** in the red-team loop, record each round's finding count and the share found in parts added by the last revision; if a round's count does not fall by about half, or most findings sit in new parts, stop and put a simpler alternative to the owner before another round — and ask the writer for that alternative in every revision brief, not only at the end.
**Principle:** a review loop is converging only if its finding count falls; flat counts mean the design's premise, not its details, is the problem — offer a simpler premise instead of another patch round.

### Observation 1367: A literal file list read as overriding a ruling that relaxes it

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 406, bringing three rulings to main on a small branch (numbered past 1366 on another branch)
**Skill:** New skill candidate: shipping-check (which merges need his word)
**Type:** internal
**Phase/Area:** deciding whether a pull request is notes only

**Issue:** the chat told him a rulings-only pull request needed his "merge live" because it raised a page's size limit in `raptor-port/scripts/docsize.mjs`, a file the shipping steps' notes-only list does not name. His D3601 and D3603 say a limit raise needs no approval and only a line in the report, and pull request 979 had gone live as notes with the same file. The chat had cited D3601 itself minutes earlier when raising the limit, but did not search his rulings or past merges before telling him what needed his word. He caught it.
**Suggested improvement:** in the shipping steps' notes-only list, name the size-limit lines of `docsize.mjs` changed under D3601 as notes; and before telling him anything needs his word, search the rulings for the subject (here "limit" and "merge"), as record-decisions.md already requires before saying something is undecided.
**Principle:** before telling the owner a step needs his approval, search his rulings for that step; a general list is not the whole rule when a later ruling relaxes it.

### Observation 1375: A fair side-by-side of two designers needs names stripped and a snapshot taken before later reads

**Status:** OPEN
**Date:** 15 Dec 26
**Session context:** chat 414 — the owner asked whether Astra could design high-risk work as well as Fable; Astra revised the same design blind beside Fable and a fresh Opus compared the two (D4075). Numbered past 1374, seen on another open branch.
**Skill:** New skill candidate: model-comparison
**Type:** open-source
**Phase/Area:** setting up a blind comparison of two models' work on one task

**Issue:** Three things nearly made the comparison unfair: one designer's work kept improving from a later blind read while the other's could not; each file named its writer; and the comparison brief had to list the traps the later read found so both were checked for them, not only the one that had been read. Taking a copy of the first designer's files before the read, labelling the two X and Y with self-naming lines removed, and giving the comparer one checklist applied to both fixed it.
**Suggested improvement:** a short recipe: same brief to both, each blind to the other's folder; snapshot both at the same stage; strip names; one checklist (findings closed, hidden faults, build order, buildable from the plan alone, rulings vs readings, simpler); verdict "clearly better / about equal"; record as a lean, not proof, with the caveats.
**Principle:** when comparing two models' outputs, compare them at the same stage, unnamed, on one checklist, and say how small the sample is.

### Observation 1380: Two writers on one rulings file — a placeholder and a running edit collide

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 418, recording his answers on the draft-count questions page while Astra wrote rule cells
**Skill:** New skill candidate: recording-rulings-with-a-separate-rule-writer
**Type:** open-source
**Phase/Area:** recording a ruling whose rule sentence another model writes

**Issue:** The host writes a ruling's full row with a placeholder for the rule sentence, and a second model fills it. Twice the next answer arrived while that model was still editing the same file: a second identical placeholder could have been filled with the wrong ruling's words, and inserting a new row next to the row being patched could break the other model's edit. The host had to hold the new rows back until the run finished. (Numbered 1380, past main's and this branch's highest, 1375, to clear parallel writers.)
**Suggested improvement:** Give each placeholder the ruling's number (`RULE-BY-ASTRA-D4079`), and never insert rows into a file another model is editing — stage them in a script and apply after its run ends.
**Principle:** When two agents edit one file in turn, make every handoff marker unique and serialise writes to that file.

### Observation 1390: A handoff that names a helper's model never checked that model's weekly allowance

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** Chat 438 opened on a handoff line asking for a fresh Fable design helper (draft-count step c); get_usage showed Fable's weekly allowance at 98% on this account, so the step could not run as written. (Numbered past 1388, the highest found on main and the open draft/msq/db-limits/skill branches; 1389 left as a buffer for a parallel writer.)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line it writes for the next chat

**Issue:** The outgoing chat wrote an opening line whose first real step needed a specific model (Fable) without reading that model's weekly allowance or the account rota. The next chat found the model out of allowance only after setup, and had to stop and ask.
**Suggested improvement:** In the opening-line step: when the next step names a helper model, read get_usage for that model's weekly figure and the account rota, and write into the line which account/day it can run on, or the named stand-in if it cannot.
**Principle:** A handoff that hands over a step tied to a scarce resource should check the resource first and say when it is available, so the next session does not discover the block after paying its setup cost.

### Observation 1391: A mark on an older ruling's row makes the check demand the new number on every page line citing it

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 419, writing D4130-D4139's rule lines and the marks on the rulings they narrow or answer
**Skill:** New skill candidate: recording-rulings-with-a-separate-rule-writer
**Type:** open-source
**Phase/Area:** marking an older ruling NARROWED or READING ANSWERED

**Issue:** A fresh reader rightly asked for NARROWED and READING ANSWERED notes on four older rows. Once written, the document check demanded the new numbers beside the old one on nine more page lines (about 80 bytes past a page's hard size limit, already raised once that round), and it refused the reading note until it took the set form `**READING, ANSWERED BY D<n> (<date>): ...**`. The rule writer had been told neither, so it took a third round. (Renumbered from 1382 to 1391 at merge, past 1390 on all checked branches. The 16 Dec archive already has a different 1382.)
**Suggested improvement:** In the order to the rule writer, before any mark: list the page lines that cite the ruling being marked (grep the page for its number), say each will take the new number, budget those bytes, and give the exact mark formats from DECISIONS.md step 2 and "A reading".
**Principle:** A record that cascades by rule (a mark forcing citations elsewhere) should be sized and shaped before the first write, not discovered from the check afterwards.

### Observation 1398: The handoff's "changes you did not make" test always fires in a lean chat folder

**Status:** OPEN
**Date:** 2026-12-16
**Session context:** Chat 448, picking up chat 438's handoff (draft-count round 12 rulings). Numbered past 1397, the highest on the other open branches.
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** The ready-to-paste opening line — its "where are you" check

**Issue:** The opening line says: if `git status --short --untracked-files=no` shows changes you did not make, add a separate worktree and work only there. A chat folder made by the lean copy leaves out the walk pictures by design (D2290), so git status always lists thousands of deleted pictures under `raptor-port/docs/img/` — about 30,000 lines here. Read literally, every new chat in such a folder must move out, to a folder outside its own session where the one-checkout hook refuses its writes. Chat 448 judged the pictures to be the lean copy's and stayed, but the line gave no way to tell.
**Suggested improvement:** In the skill's opening-line template, make the check `git status --short --untracked-files=no -- . ':!raptor-port/docs/img'` (or say "changes other than the left-out walk pictures"), so only real edits trigger the move.
**Principle:** A check written into a handoff must exclude what the environment changes on purpose, or the next reader either obeys a false alarm or learns to ignore the check.

### Observation 1534: A page builder told to check every claim in the app or code caught a wrong design example before he saw it

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** Chat 451 — the round-13 questions page for the draft count (S10–S14), built by Astra from a fresh Fable's list of open questions. (Numbered past 1533, the highest found on another open branch.)
**Skill:** New skill candidate: questions-page work order
**Type:** open-source
**Phase/Area:** The work order for whoever builds a decision page from a design's open-questions list

**Issue:** The design's open-questions list gave an example of today's behaviour (a removed qualification tick makes a published day read "pending" through its warning) that the code does not do. The builder was told "state nothing as fact you have not checked in the app or the code" and to report anything that contradicts. It set the case up, saw the count come from a different source, read the code, reworded the question and said so. The host confirmed in the code and sent one small fix (the picture still mixed in an already-settled case).
**Suggested improvement:** Every work order for a decision page carries the two lines as standing text: set each "today" case up through the app and check it in the code; report any claim of the source that the app or code contradicts instead of wording it. The host then confirms each such report in the code before publishing, and corrects the design note in the same change.
**Principle:** A decision page is only as true as the examples it shows; the builder who drives the real app is the cheapest place to catch a designer's wrong claim about today, if the order makes checking and reporting part of the job.

### Observation 1542: A designer's proposal that changes a standing ruling must reach the owner as a decision, not be held back

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** Chat 459, the draft-count handover's round-14 questions page (numbered past 1541, the highest on the other open branches).
**Skill:** brainstorming (mockups-on-the-real-app.md, the work order for a questions page)
**Type:** open-source
**Phase/Area:** Writing the builder's order for a questions page from a designer's list of open points

**Issue:** The host's order told the page builder: "if any line contradicts the rulings, do not word it on the page — say so in your final message". The designer had filed one point (an Undo of a publish counting like a withdrawal) as a "tell me only if you disagree" smaller point, though it reversed one sentence of a ruling. The builder obeyed and printed "T13 · Set aside. No reply needed." — a real design question would have silently vanished had the host not read the builder's report closely.
**Suggested improvement:** In the questions-page order, split the instruction: a line that merely misstates a ruling is held back and reported; a proposal that would CHANGE a ruling is turned into a decision card of its own (choices, recommendation, its cost, which ruling it changes) — never a smaller point and never dropped. The host checks the designer's smaller points for this before ordering the page.
**Principle:** "Contradicts the rules" covers two different things — an error and a proposal. Treat errors by holding them back; treat proposals by asking the decision-maker explicitly, so a deliberate design change is neither waved through as trivia nor lost as a fault.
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

### Observation 1538: A records branch cut from a feature branch: bring that branch in before main, not main straight in

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 457 — bringing `main` into a records-only branch that had been cut from the guard branch (which itself had brought `main` in a day earlier); numbered past 1537, the highest on any branch
**Skill:** session-handoff (the "bring main in" step a handoff names) and the records-merge route in `raptor-port/docs/gates-and-deploy.md`
**Type:** open-source
**Phase/Area:** bringing `main` into a branch that is not cut from `main`

**Issue:** The handoff said "bring main into the branch". Merging `main` straight in raised twelve clashes, among them two unscoped rule files whose two sides cited different newer rulings — clashes the parent branch's holder had already settled when it brought `main` in. Merging the parent branch first (four record clashes), then `main` (three record clashes) took a fraction of the work and reused the holder's decisions instead of re-deciding them.
**Suggested improvement:** In the bring-in step, first check how far behind `main` the branch's parent is (`git rev-list --count <parent>..origin/main`); if the parent has brought `main` in more recently than this branch, merge the parent first, then `main`. The handoff line names the parent branch when the branch is not cut from `main`.
**Principle:** A merge that someone upstream has already settled should be inherited, not redone: take the settled branch first and only the remainder from the source.

### Observation 1539: Remote branch refs are shared between worktrees — a check measured "from origin/<branch>" can move under you

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 457 — measuring the document check against the branch being merged in (`DOCSGUARD_BASE=$(git rev-parse origin/<branch>)`), per the gates guide's trap note
**Skill:** New skill candidate: bringing main into a branch (the records-merge route)
**Type:** open-source
**Phase/Area:** choosing the base for a check run during a merge

**Issue:** Between the merge and the check, another chat pushed to the branch being merged in and some session fetched, so `origin/<branch>` named a newer commit than the one merged. The check then reported a backlog item "GONE" that the merged commit never held. Measuring from `MERGE_HEAD` gave the true picture.
**Suggested improvement:** In the trap note, measure from `MERGE_HEAD` (or the exact commit id merged), never from a remote-tracking ref, while a merge is in progress; after the commit, from `origin/main` fetched once and pinned by id.
**Principle:** In a repository several sessions share, a remote-tracking ref is a moving target; pin a check's base to a commit id.

### Observation 1540: Questions deferred for weeks must be checked against every ruling since before they go back to him

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 457 — putting group B of the guard rail's questions (deferred on 25 Nov 26 by his D2636) back to him on 17 Dec 26
**Skill:** brainstorming (questions pages: what is put to him is checked before he sees it)
**Type:** open-source
**Phase/Area:** before a deferred round of questions is redrawn

**Issue:** Of the twelve deferred questions, six had been settled since: four by later rulings on unsaved typing and the Discard question, Logout's as a whole by a ruling that it goes at the move to the database, and the "five small cases" by the rule that nothing is refused at a pick. Redrawing the old page as it stood would have re-asked settled points and shown "today" pictures that are no longer true.
**Suggested improvement:** Before redrawing deferred questions, search the full rulings rows for each question's subject (not its number) dated after the deferral, list per question "settled by D…" or "still open", and put only the open ones, with one line naming what was left off and why; every "today" fact is seen again on the current build.
**Principle:** A deferred question is a snapshot; check it against everything decided since before spending his attention on it.

### Observation 1541: A copied walk driver wipes its picture folder at each start unless a keep switch is set — a walk lost every picture but one

**Status:** OPEN
**Date:** 17 Dec 26
**Session context:** chat 457 — the third short walk round of a permissions review; a Sonnet walker copied the project's proved walk driver (`host-lib`, itself a copy of an older `sc-lib`) and ran about 30 scripts into one picture folder
**Skill:** New skill candidate: briefing walkers (the walk brief's driver section); `raptor-port/docs/walk-scripts.md`
**Type:** open-source
**Phase/Area:** the driver library's start-up; the walker's runner script

**Issue:** The driver deletes every PNG in its output folder at the start of any run unless `SC_KEEP=1` is set — sensible when each run has its own folder, fatal when a runner points every script at one folder. The walker opened each picture as it went and reported PASSes citing about 40 pictures, but only the last script's one picture survived. The host found it only by listing the folder before writing the evidence sheet; the walk had to be re-run from its scripts to get the pictures back.
**Suggested improvement:** In the walk brief (and walk-scripts.md §5), say: give each script its own picture folder, or set `SC_KEEP=1` when several scripts share one; the walker's report lists the picture count per folder from a directory listing taken after the last script. Better, as a default that costs nothing: change the driver to wipe only the files of the run it is starting (its own name prefix), never the whole folder.
**Principle:** A clean-up step that deletes by folder is safe only when each run owns its folder; when callers can share it, delete by what the run itself made — and check the deliverable on disk after the run, not from memory of having seen it.

### Observation 1575: A question list waiting two days was half answered already, and one question hid a filed fault

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** Chat 483 — ten waiting questions put to the owner from a handoff (numbered past 1574, the highest on any branch)
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** Before putting questions to the user

**Issue:** Ten drafted questions were ready to send. A fresh reader, sent only because the user asked whether one had checked them, found five already answered by standing rules. Pressing the app turned one recommendation round, and a search of the fault list showed another question's recommended answer contradicted a filed fault, which a later builder would have "fixed" the other way.
**Suggested improvement:** Before questions go to the user, run three checks on each: is it answered by a standing rule; has the stated behaviour been pressed on the running product, the edge case included; and does the backlog hold a fault that assumes one of the answers. Send only what is left, and list the rest as "your rules already answer these".
**Principle:** A question costs the reader more than it costs the writer; check it against the rules, the running product and the open fault list before it is asked, not after.

### Observation 1579: A retry instruction must be checked against what its button does now

**Status:** OPEN
**Date:** 20 Dec 26
**Session context:** Chat 489, the plan for a note shown when a two-part action half succeeds
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the words a plan gives for partial failures

**Issue:** A plan's note after a half-successful action (the first save went through, the second was refused) told the person to press the same button again. That button repeats the first part, so following the words would have done it twice. A separate reader of the words caught it; the tests pinned the sentence and passed.
**Suggested improvement:** Where a plan words a partial failure, add a check: for every "press X again", name what X does in the state the person is now in.
**Principle:** A retry instruction is safe only if the named control retries just the part that failed.

### Observation 1580: A drawing's measured boxes need the letters they were measured in

**Status:** OPEN
**Date:** 20 Dec 26
**Session context:** Chat 490, a built window measured against its approved drawings at two sizes
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** mock-ups on the real app, the measured boxes handed to the builder

**Issue:** The phone drawing had been made where the system letters were missing, so it fell back to another font; the desktop drawing had not. The build then read 4 to 10 pixels off on the phone alone. The first guess (the test's phone emulation) was wrong and cost a run; forcing the drawing's font on made every box land within 2 pixels.
**Suggested improvement:** In the mock-up guide, have each drawing's measurements file record the font actually drawn (name and device set-up), and have the drawing check compare in that font, with movement checks kept in the device's own.
**Principle:** A measurement is only comparable with another taken under the same conditions, so record the conditions beside the numbers.

### Observation 1581: A builder told to run every test that touches a shared file spent most of its hour testing

**Status:** OPEN
**Date:** 20 Dec 26
**Session context:** Chat 491, a small change to a window's shared close, built by another model from a work order
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the checks a work order asks the builder to run

**Issue:** The order asked for every changed test and "every other test that closes a window or reaches" two shared files, one file a process, two at a time. The code was done in 30 minutes; the sweep took another 75, over 230 files, and found one red that an earlier stage had made. The full run that follows repeats all of it.
**Suggested improvement:** In a work order, name the changed tests and the few that decide the risk, and leave the wide sweep to the full run. If the full run cannot come soon, say so and let the host run the sweep, split across several processes.
**Principle:** Ask a builder for the tests that could change its next step; leave the proof that nothing else broke to the one run that covers everything.

### Observation 1588: A join with no clash in a file can still break it — two sides' "answers first" rules met in code git joined silently

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** bringing the main branch into a long feature branch (chat 496)
**Skill:** New skill candidate: bringing the main branch into a long branch
**Type:** open-source
**Phase/Area:** after the marked clashes are settled, before the first test run

**Issue:** One side had made a list take the Escape key before everything else; the other had hung a question card inside that list. Neither file clashed, both sides' own tests stayed green, and the card lost its Escape. It was found only because an earlier note named the pair to look at.
**Suggested improvement:** After settling a join, list what each side made go first, last or exclusively (key handlers, layers, guards, gates) and ask of each whether the other side added something it now pre-empts; write a failing test for each yes before any fix.
**Principle:** Git joins lines, not priorities: where two sides each claimed first place for one event, read the pair by hand even when nothing clashed.

### Observation 1589: A size limit raised inside a join that also touches code fails the records check

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** bringing the main branch into a long feature branch (chat 496)
**Skill:** New skill candidate: bringing the main branch into a long branch
**Type:** internal
**Phase/Area:** the page limits in `raptor-port/scripts/docsize.mjs`

**Issue:** The handoff said to raise the limits in a commit of their own, the join was committed with the raises in it, and the document check (7 minutes) refused it; the join had to be rewritten and pushed again.
**Suggested improvement:** `records-merge.mjs` settles `docsize.mjs`'s limit rows itself, each from the side whose limit is higher, and prints the raises to make in a notes-only commit after the join.
**Principle:** When a rule says which commit a change belongs in, the tool that makes the commit should enforce it, not a check minutes later.

### Observation 1596: A stopped single test keeps its booked slot and blocks every chat's queue

**Session context:** chat 522, two blind readers of a build plan running single test files on their own copies (numbered past 1595, seen on another branch)
**Skill:** codex-guide
**Phase/Area:** a reader's or helper's brief, the lines on running tests

**Issue:** A reader started one test file on its copy and stopped it. The slot it had booked was not released, and each full run waits for every slot to clear, so three chats' runs stood still for about twelve minutes until it expired. The booking carried the host chat's session and the copy's branch name ("master"), so the host first took it for its own leftover.
**Suggested improvement:** Brief every reader to let a started test end, never to stop it. Better, a guard: where the booking's program no longer exists, the queue drops the slot at once instead of waiting out its 15 minutes.
**Principle:** A shared booking should end when the program that made it ends, not when a timer runs out.

### Observation 1597: A check that compares with another version fails quietly when it runs beside heavy work

**Session context:** chat 524, stage R2 of the drag window's redesign (numbered past the newest branches' logs)
**Phase/Area:** running the checks

**Issue:** The tests, the build and the code check were started side by side to save time. The code check spent ten minutes and then said it could not read the version it compares with, so it had compared nothing. Run by itself straight afterwards it worked and found something.
**Suggested improvement:** Run the tests and the build side by side, the comparing code check by itself after them, and read its words, not only its exit number: "compared nothing" is a check not run.
**Principle:** Run checks together only where each still gives its answer; one that could not compare has not passed.

### Observation 1590: A host's own one-line expectation, written at the sizing step, made two correct behaviours look like faults

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** Chat 488, sizing and running a six-walker check after a join; the host added three steps of its own for what the join brought in
**Skill:** New skill candidate: walk briefs (the project's walk-scripts guide, §2)
**Type:** open-source
**Phase/Area:** the sizing step and the walker's brief

**Issue:** The host summarised two behaviours from memory of the rules ("it asks before dropping them", "the question takes the key first") without the rule's own limits (it asks only with two or more boxes changed; answering that way also closes the list it came from). Both walkers met the built behaviour, one reported a FAIL and the other a judgment call, and the host spent a repeat run and two lookups to find that a test already asserted the built behaviour.
**Suggested improvement:** In the walk guide's brief section: each step the host adds at sizing names the ruling AND the test that already pins it, its limits copied from them, before the brief leaves; a step with neither is marked RECORD.
**Principle:** An expectation written from memory tests the writer's memory; copy it from the rule and from the test that holds it.













### Observation 1633: A step was handed to helpers that do not have its tool

**Status:** OPEN
**Date:** 2026-12-23
**Session context:** Chat 536, sending eight walkers to the cloud
**Skill:** New skill candidate: cloud walks (the project's cloud-walks how-to, "Start it")
**Type:** open-source
**Phase/Area:** starting a walker

**Issue:** The host gave the sending of eight cloud tasks to two cheaper helpers to save its own room. Neither helper has the tool that makes such a task, so both came back with nothing sent. The host then sent all eight itself, and each answer repeats the whole order three times, about 17,000 tokens a walker: a quarter of the chat, and a compaction in the middle of the sending.
**Suggested improvement:** In the how-to's "Start it": only the chat itself can send; helpers have no such tool. Plan about 17,000 tokens a walker, send at a point where a compaction is harmless, and write each task's id down before sending the next. Shorter: keep the shared part of the orders in one pushed file and let each task's prompt name it, if the rule that the whole order sits in the prompt is changed.
**Principle:** Before handing a step to a helper, check that the helper has the one tool the step needs.
### Observation 1605: New tests handed over by a builder that never ran them
**Session context:** Chat 536, joining a redesign built by a helper
**Phase/Area:** the builder's hand-back
**Issue:** The builder wrote about 70 tests and ran none, since the machine was shared. On the new code 12 failed, all by their own set-up (a date already late, an account that may do the thing the test says it may not, a time limit). The same 12 had failed on the old code too, and had been counted as proof of the fault: a test wrong in its set-up fails everywhere.
**Suggested improvement:** The build order says how the builder runs its tests (another machine, one file at a time) and that a test counts as "seen failing" only after it has also been seen passing on the fix; after a set-up is corrected, the old code is run again.
**Principle:** A failure on the old code proves a fault only if the same test passes on the new code and fails for the reason it names.
### Observation 1606: A long search left running in the background slowed a shared machine
**Session context:** Chat 536, looking for a free ruling number
**Phase/Area:** recording a ruling during the run
**Issue:** The check for a taken ruling number searched every unmerged branch, one search a branch. It ran for many minutes in the background and slowed every other chat's work until it was stopped.
**Suggested improvement:** `DECISIONS.md` step 1: search only the ten newest unmerged branches, in ONE command, limited to the rulings folders; and stop any search that has run over two minutes.
**Principle:** Bound a search by what can matter before starting it, above all on a machine others are using.
### Observation 1634: A size limit raised inside a merge can never pass the document check afterwards
**Session context:** chat 543, GitHub's notes check on the multi-squadron faults branch
**Skill:** session-handoff (its bring-in of `main`), `raptor-port/docs/shipping-steps.md`
**Phase/Area:** bringing `main` into a branch whose pages both sides changed
**Issue:** Two merges of `main` raised a rulings page's limit while the clash was settled. The check fails a merge that sets a limit neither side had and brings app code, and goes on failing it for as long as the merge is in the branch: only rewriting the pushed branch cures it, which needs his yes. The check run on the PC before the push named it, and was read as an older, known line.
**Suggested improvement:** Where a bring-in will put a page over its limit, raise it in a docs-only commit on the branch BEFORE the merge. The records merge step should refuse to finish while the limit in the merge is neither side's, saying so in one line.
**Principle:** A check that judges history must stop the act before it enters history; afterwards the cure is dearer than the fault.

### Observation 1612: A background job's "completed, exit 0" was the wrapper's, not the tool's

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** chat 550, two long branches joined (numbers checked against the newest branches)
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** reading a background result

**Issue:** A ten-minute filing step was started as `tool; echo exit $?`. The echo made the whole command end with 0, the notice said "completed", and the work was committed and reported as clean. The tool's own last lines said it had failed and put every file back.
**Suggested improvement:** Start such a job so that its own exit code is the command's (`tool; r=$?; …; exit $r`), and read the tool's own closing words before the commit, in a separate call from the commit.
**Principle:** A notice reports the last command run, not the one that mattered; success is read in the tool's own words.

### Observation 1613: Two runs of one file-rewriting tool were started at once, and stopping them left a half-written state

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** chat 550, two long branches joined (numbers checked against the newest branches)
**Skill:** New skill candidate: bringing a long branch in
**Type:** open-source
**Phase/Area:** re-running a slow step

**Issue:** A slow tool printed what still had to be edited; the edit was made and the tool started again while the first run was still working. Either could have put old files back over the other's. Both were stopped, which left files half written, and the merge then refused to be backed out.
**Suggested improvement:** Before starting a slow writing tool again, check that the earlier run's own closing line is there. Keep every hand choice of a merge in scripts, so that a clean reset and a replay cost seconds.
**Principle:** One writer at a time; and make the state cheap to rebuild before running anything that can spoil it.

### Observation 1614: A clash-mark pattern not tied to the line's start matched a note that quoted one

**Status:** OPEN
**Date:** 23 Dec 26
**Session context:** chat 550, two long branches joined (numbers checked against the newest branches)
**Skill:** New skill candidate: bringing a long branch in
**Type:** open-source
**Phase/Area:** settling clashes by script

**Issue:** A script that settled clash blocks matched `<<<<<<<` anywhere in the text. An old note quoted the mark in a sentence, so the block it settled began hundreds of lines too early; a search for left-over marks caught it.
**Suggested improvement:** Match clash marks at the start of a line only, assert how many blocks there are, and afterwards check that every entry of both sides stands whole.
**Principle:** Text about a format contains the format; anchor the pattern and count what it matched.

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

### Observation 1660: When mending a design breeds new faults in the same part, split the plan at its gate instead of patching again

**Renumbered:** was Observation 1588 on `claude/draft-count-handover-360`; the multi-squadron branch had taken the number.

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** a design read blind twice, mended, then checked by a fresh reader (chat 495)
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** after a plan's review findings come back

**Issue:** Two blind reads found 22 faults; a full mend closed most and a fresh check found 7 more, four of them in a part that is only built if a later trial passes. Each patch had added saved state to that part. Another patch round would have spent a third pass on work that may never be built.
**Suggested improvement:** in writing-plans, after a review: sort the findings by which step they block and what that step waits for. Mend only what blocks the steps that can start now, preferably by making those steps smaller; list the rest as known faults with their fixes in front of the gated step, with a fresh look for a simpler shape once the gate opens.
**Principle:** Fix what the next step needs; for work behind an undecided gate, record the faults and rethink once, when the gate opens.

### Observation 1661: A trial measurement's stand-in must ride the real path, and a superseded run is stopped at once

**Renumbered:** was Observation 1589 on `claude/draft-count-handover-360`; the multi-squadron branch had taken the number.

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** [DRAFT-COUNT-HANDOVER] step 0, the speed harness (chat 498); numbered past every open branch's log
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** planning a measurement that decides whether something is built

**Issue:** The first harness wrote its extra record beside the app's save, not inside it, and stood a cheap checksum in for the real digest, so the cost would have read low and a slow design could have passed. A fresh reader of the workload found it before any figure was used. The first run was left holding the shared PC for 17 minutes after its figures were already known to be unusable, until another chat asked. The next run spent its whole one-minute limit setting up.
**Suggested improvement:** Add a short "measurements" check: the stand-in goes through the same path, at the same moment, with the real costly function; two no-change controls give the noise; setup is kept and timed apart from the rounds; a fresh reader judges the workload before the first long run; a run whose figures will not be used is stopped at once.
**Principle:** A measurement is read for what would make it flattering before it is run, and a run nobody will use is not left running.

### Observation 1591: A work order for a pure function asks for deliberate breaks, not only for cases

**Status:** OPEN
**Date:** 2026-12-20
**Session context:** [DRAFT-COUNT-HANDOVER] step 1, the unit function (chat 501); numbered past every open branch's log
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the tests a work order asks for, and preparing copies for blind readers

**Issue:** The order listed every case and an invariant, and the builder met them all, yet two blind readers then broke copies of the function about 65 ways and some 39 passed every test: the coverage test asked that each address have an answer, never the right one, and where a line points was hardly asserted. Three more faults came from ties (equal choices settled by hidden ids or by walk order), which no listed case named. Making the readers' four copies also took over two minutes, because each carried thousands of old walk scripts no reader needed.
**Suggested improvement:** In the order for a function others will count on, add: a hand-written table of expected answers; every returned field asserted once per kind of result; a list of deliberate breaks the builder must show are caught; for each "choose one of several equal" step, the rule for the tie and a test that the answer is the same both ways and under shuffled ids. For blind copies, leave out folders of old scripts and pictures.
**Principle:** A test suite is judged by what it catches when the code is wrong; ask for that proof in the order, not in the review.

### Observation 1592: Fixes that set tie rules case by case bring the fault back; ask for the property, not the cases

**Status:** OPEN
**Date:** 2026-12-21
**Session context:** [DRAFT-COUNT-HANDOVER] step 1, the fix round (chat 504); numbered past the open branches' logs
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** a fix order for a function that pairs equal things

**Issue:** The fix order answered each read's example with its own tie rule (prefer the same cell, then the same place, then the earliest row). The builder met every example, 110 deliberate breaks were caught and 13,000 random days agreed on the number, yet three blind readers each found the same faults one step further out: the number was right and the line named a place nobody had touched. The host's random check compared only the number, never whether a named place had changed.
**Suggested improvement:** In a fix order for matching code, state the properties first (fewest results; same both ways; no hidden id; no result names an unchanged place) and make each one a random test before any example; give the examples second. A host's random probe checks every property, not the count alone.
**Principle:** When several answers tie, test what must be true of every answer; examples only show the ties someone already met.

### Observation 1593: Random tests that repeat themselves pass as proof

**Status:** OPEN
**Date:** 22 Dec 26
**Session context:** two rounds of fixes, two redesigns and the host's own check of one matching function were all "proved" on tens of thousands of random cases
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** evidence from generated tests

**Issue:** a home-made random generator overflowed the language's exact whole numbers and fell into a short cycle: 12,005 cases held 324 different ones. It was copied from script to script through several chats, and every report quoted the large count. Two fresh readers found it, by counting the different cases.
**Suggested improvement:** add to the evidence rules: a random test prints how many DIFFERENT cases it ran, and fails below a stated share; use a known generator with whole-number multiplication, never one typed from memory.
**Principle:** a count of runs is not a count of cases; state the number of distinct inputs before calling random testing evidence.

### Observation 1594: "the app cannot tell these two cases apart" was said without checking the rest of the app

**Status:** OPEN
**Date:** 2026-12-22
**Session context:** [DRAFT-COUNT-HANDOVER], chat 516, question Q6 put to the owner
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** putting options to the owner

**Issue:** Two options were put to the owner with a recommendation, on the ground that the software could not tell two cases apart. That was true of the one function in hand only: another part of the same app already read the fact that separates them. The owner doubted the answer and asked for two independent opinions; given the fact and asked for "something better", both found the same third option, which he took.
**Suggested improvement:** Before a choice is put to someone on the ground that something cannot be known, search the whole product for a reader of that fact, and have one independent adviser answer the question blind, asked openly for a better option than those listed.
**Principle:** a limit of the code in hand is not a limit of the product; two bad options are a sign that a fact is missing, not that a choice is due.

### Observation 1595: the design page was stricter than the ruling it built, and only a reader told to rank the ruling first saw it

**Status:** OPEN
**Date:** 2026-12-22
**Session context:** [DRAFT-COUNT-HANDOVER] step 1, chat 519, the last reads of a high-risk build
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** the reader's brief; writing a design from a decision

**Issue:** A decision said "exactly one" of its second test only. The design page written from it put "just once" on the first test as well, taken from an adviser's answer rather than the decision's words. The builder, the builder's tests and the host's own separate count all followed the page, so they agreed with each other and were wrong together. One reader of three, whose brief ranked the decision above the design and whose main job was the decisions' full text, set the two side by side and found it.
**Suggested improvement:** When a design restates a decision, quote the decision's own condition beside each step that carries it, and have the independent check written from the decision's text, never from the design. In every reader's brief name the order in which sources win, and give one reader the job of comparing the design with the decision.
**Principle:** checks that share a source share its mistakes; at least one must go back to the decision itself.

### Observation 1610: A redesign proved against a count written apart still broke what the old code did right

**Status:** OPEN
**Date:** 23 Dec 2026
**Session context:** the third fix round of the change count; 40 open branches searched for this number
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** proving a fix, before the blind reads

**Issue:** The new design agreed with a separate count on hundreds of thousands of random cases, by its writer and by the host. Three blind readers then found three small faults it had brought in: a naming no check compared, a punctuation mark no random case held, and an error on an odd value. The old code had all three right. Nobody had set the new code beside the OLD code on the same cases.
**Suggested improvement:** After a redesign, run old and new side by side on the same random cases and sort every difference under one of the faults it was meant to close. A difference with no fault to its name is a finding before any reader starts. Compare whole answers, not only the total, and make the cases from what the old tests and the seed data hold, punctuation and odd values included.
**Principle:** a separate check shows that the new answer is right where the check looks; the old answer shows where nobody looked.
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

### Observation 1638: A log settled "ours whole" at a join lost six of the other side's notes, and the next join would have carried the loss on

**Status:** OPEN
**Date:** 2026-12-24
**Session context:** bringing the main line into a long-lived branch
**Skill:** New skill candidate: settling clashes in shared records
**Type:** open-source
**Phase/Area:** a file the settle tool leaves whole for the chat

**Issue:** The settle tool leaves the log whole when a day heading stands twice in it. An earlier join then took one side of it, and six notes of the other side were gone. No check counts notes, so nobody saw it. At the next join git read them as deleted on this side and would have deleted them from the main line too. A note-by-note comparison of the common ancestor with both sides showed it at once.
**Suggested improvement:** When a record file is settled by hand, list what the ancestor and the other side hold that the result does not, by heading, before committing; a check that a note's heading is never lost (moved to an archive counts) would hold it.
**Principle:** After settling a clash by hand, prove that nothing either side held is missing; a clean merge only proves that no marks are left.

### Observation 1639: An archived chat's folder was still lent to twenty-one copies

**Status:** OPEN
**Date:** 2026-12-24
**Session context:** taking over a job and closing the chat before it
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line's checks before archiving

**Issue:** The opening line's checks (nothing left only in the folder, its own packages no link) all passed. Twenty-one test copies of another job had their packages linked INTO that folder, so removing it would have broken them. Only a rule kept elsewhere, met by a reader of another change, made the chat look.
**Suggested improvement:** Add to the opening line: look for links from other copies into the folder, and leave the chat open while there are any.
**Principle:** Before removing a thing, ask what points at it as well as what it holds.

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

### Observation 1651: Two blind helpers shared one scratch folder

**Status:** OPEN
**Date:** 25 Dec 26
**Session context:** two helpers built the same fix in separate copies, to compare them
**Skill:** dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** writing each helper's order

**Issue:** Each helper had its own copy of the project, but the scratch folder belonged to the session, so both wrote there. One emptied the other's output file and read lines of its results while finding out whose it was. The comparison held only because its fix was already written.
**Suggested improvement:** In the section on writing the orders, say: name a scratch folder of its own for each helper, inside its own copy, above all where the helpers must not see each other's work.
**Principle:** Helpers are independent only if everything they write to is separate, temporary folders included.

### Observation 1662: A question lost its own example between the record and the page

**Status:** OPEN
**Date:** 27 Dec 26
**Session context:** a page with one question for the owner, made overnight from an open point in a ruling's full row (numbered past 1661, on another branch)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** parked questions in the handoff block

**Issue:** The full row's open point named one case (leave and a job at one hour). The handoff block restated it from memory as two cases, and the page's maker drew the second, which an older ruling had already settled. The page was well made and its pictures were real, so the chat's own look passed it. Only the second helper, who opened a ruling not on its list, caught it.
**Suggested improvement:** Where the block parks a question, copy the open point word for word from the row that holds it and name the row. Before a page is drawn from it, run the example with each cause alone: if one of the two changes nothing by itself, the question is not the open one.
**Principle:** A question is copied from its source, never retold; and an example with two causes is tried with each cause alone before it is asked.

### Observation 1664: A new guide route was first pressed on GitHub, and its made-up name was already taken

**Status:** OPEN
**Date:** 28 Dec 26
**Session context:** D4720, the walk of a squadron's first admin (chats 637, 639)
**Skill:** the project's bug-check checklist, step 7 (a route put in `docs/find-your-way.md`)
**Type:** open-source
**Phase/Area:** build, before the first push

**Issue:** The builder wrote a new click-by-click route, checked only that its page was in step, and said "the new route was not pressed". Its invented person had a name the demo data already uses, so the app refused him and GitHub's browser group went red eleven minutes later. One local run of that route's own test takes twelve seconds.
**Suggested improvement:** Step 7: a new or changed route is pressed once by its own test, filtered to its id, before the first push; a name it makes up is searched for in the seed data first.
**Principle:** A written route is a claim until it is pressed; press the one new route locally before the whole suite does it slowly.

### Observation 1665: A helper that opens the app's own browser hangs for ever while nobody is there to click

**Status:** OPEN
**Date:** 2026-12-29
**Session context:** An unattended night; a fresh reader was to check a questions page before the owner sees it.
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, "Each job is handed to one fresh helper" (the brief), and the page check

**Issue:** Two minutes into its check the reader opened the page with the desktop app's built-in browser. That tool waits for a permission click, the owner was asleep, and the call never came back. No error, no notice: the helper looked busy for an hour, until its transcript's last write was compared with the clock (08:37 against 09:34).
**Suggested improvement:** On an unattended run every helper's brief says: no tool that can ask for a click (the built-in browser, the owner's Chrome, computer use, a new folder); pictures by the project's own browser script or the Read tool. And at each timer the coordinator compares each helper's last write with the clock: silent for more than 10 minutes is looked at, not waited for.
**Principle:** Where nobody can answer a prompt, a tool that may raise one is a tool that may never return; rule it out in the brief, and measure silence instead of trusting it.

### Observation 1669: Six redesigns of one list's order, when its five sister lists had the answer

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** pull request 1088, where a line of the Ground Programme stands (chat 653)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** before a second fix of one fault

**Issue:** The order of one list and the name beside a changed order were redesigned six times over two days, by three models, each form breaking on a new mix of a typed time and a drag. The five other lists of the same page had never had the fault: they do not sort themselves while somebody types. A standing rule of the page said so and named this one list as its exception. No design asked why; the owner did, as a user, in one message, and his rule made the design far smaller.
**Suggested improvement:** Before a second fix, a line to answer in writing: "which like things in the app do not have this fault, and what do they do differently?" Where a standing rule names this one as its exception, ask first whether the exception should end.
**Principle:** When one of several like things keeps failing, compare it with those that do not before redesigning it: the exception is often the fault.

### Observation 1666: A typecheck run with the wrong switch wrote 2,280 compiled files beside the sources

**Status:** OPEN
**Date:** 30 Dec 26
**Session context:** chat 663, checking the types after bringing main in
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** choosing the command that checks the types

**Issue:** Knowing that `tsc --noEmit` is hollow in a project of references, the agent ran `tsc -b --noEmit false`. That switches writing ON: 2,280 `.js` files landed beside the sources, some named as test files. They were found by `git status`, proved to be that run's own (each untracked, minutes old, with a source twin), and deleted by that exact list.
**Suggested improvement:** For the types alone run `npx tsc -b`, plain, from the app's folder; the project's own settings say what is written. Read `git status` after any new check command, before the next one.
**Principle:** A check must not write. When an option is guessed, look at the working tree before trusting the result, and clean up only by a list proved to be your own.

### Observation 1668: Two blind designs agreed, and what only one of them held was lost in the building

**Status:** OPEN
**Date:** 30 Dec 26
**Session context:** An overnight run; one piece redesigned by two designers blind to each other, the host building the better one
**Skill:** New skill candidate: Two blind designs into one build
**Type:** open-source
**Phase/Area:** Choosing between two designs, before building

**Issue:** Both designs came out the same way, so the host built the one that had been tried in the running app. The other named one more place the design had to cover, with its cure and a test. It was read, not carried over and not set aside in writing. The code read found exactly that place an hour later, doing worse than before the change, and the job had to stop.
**Suggested improvement:** Before building the chosen design, write a short list of everything the other one has that it lacks (a place covered, a test, a warning), each marked taken or left with a reason. The build's brief and the walk's order both get the list.
**Principle:** When two independent designs agree, the value left in the second is where it differs; list the differences and settle each one before the first line is written.

### Observation 1667: A handoff stopped readers at work, and he was not told they were running

**Status:** OPEN
**Date:** 30 Dec 26
**Session context:** the night of 30 Dec, chat 658 handing over to 670 (numbered past every open branch's entries)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** before the ready-to-paste opening line is given

**Issue:** Three independent code readers had been started 15 minutes before the handoff message. The opening line asked the next chat to fetch "the three readers' reports", but the message to the owner did not say that anything was still running, nor that a handoff would stop it. The old chat then stopped them and set out to archive itself; none left a report, and all three reads had to be started again. The owner's words: he did not know there were three readers still at work.
**Suggested improvement:** before the opening line, list every helper and background run still at work, in the message to the owner: what each is, how long it still needs, and what the handoff does to it. Then choose one and say it: wait for them, or hand off while the old chat stays open until they have reported. Never archive or stop while one is running unless he was told what is lost.
**Principle:** A handover names the work in flight, not only the work done: whoever approves it can only weigh what he has been told.

### Observation 1670: The big tests left out the very mix the code forgot

**Status:** OPEN
**Date:** 30 Dec 26
**Session context:** [INFO-ONLY-BELL], the second redesign (chat 670)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** building an exhaustive or random test for a rule

**Issue:** A test of every mix of changes and a random model were built beside a new rule and found nothing. Two blind readers then met a fault in one mix. Both tests skipped that mix, for the same reason the code gave for saying nothing there: the exemption had been copied from the code's own assumption.
**Suggested improvement:** Every case an exhaustive or random test leaves out is listed by name, and each is held against the ruling, not against the code, by someone who did not write the rule, before the test is trusted.
**Principle:** A test that borrows the code's exemptions cannot find the fault inside them.

### Observation 1671: A rule put into the guides that name it, while the guides that order the opposite were missed

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** Five working guides pointed to a new rule on what happens after a failed fix; two blind readers then followed it case by case
**Skill:** writing-skills
**Type:** open-source
**Phase/Area:** Changing a rule that several guides carry

**Issue:** The list of guides to change was made by searching for the old rule's number. Two guides that never cite it ordered the opposite in their own words ("the smallest change", "test fails? fix the code"), and a third keeps a ledger whose marks could not say where a chat stood inside the new step. The search found none of the three. The readers did, by walking four cases through the guides.
**Suggested improvement:** Before writing, search for what the new rule forbids, in ordinary words, beside the old rule's number. Then follow one case from start to end through every guide, and at each step ask what a chat that has lost its memory would do from the written record alone.
**Principle:** A rule's opponents seldom cite it; look for the behaviour it forbids as well as for its name.

### Observation 1673: Two chats asked who owns "the new repo" while its plan, name and rehearsal stood in the backlog

**Status:** OPEN
**Date:** 31 Dec 26 (numbered past the open branches' highest, 1672)
**Session context:** Chats 700 and 702, looking for the clean point before a move to a new repo
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The opening line and the "not settled" list of a handoff

**Issue:** The user spoke of "the new repo". One chat wrote in its handoff that who would own it was not settled, and told the next chat to ask. The next chat asked, and the user had to have the two choices explained. The move had been ruled, named, planned over five revisions and rehearsed three weeks before, filed under another word ("shrink"), so a search for "repo" and "move" in the handoff did not meet it. The question checker, tried afterwards, did not list that ruling either.
**Suggested improvement:** Before a handoff lists something as "not settled", or tells the next chat to ask it, search the backlog's headings and the rulings for the THING under two or three other names (what it does, why it was wanted), and write in the handoff what was searched. The next chat does the same search before asking, whatever the opening line says.
**Principle:** An instruction to ask is not proof that the answer is missing. Look for the thing by its purpose, not only by the word used today.

### Observation 1672: An unbuilt ruling already held the cure; three fixes were tried before anyone looked for it

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** chat 683, the Tracker's students file ([TRK-NO-TYPED-STUDENT], his D1931, now D4900)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** finding the cause, before a redesign is ordered

**Issue:** One person's record could be taken by another because a name stood in for an identity. A first fix and a redesign each closed one road and a reader found the next. The backlog held an approved, unbuilt decision that removed the states the fault comes from, named in the orders only as "a cure may not lean on it". The owner saw it within a minute of a short, plain explanation with one example.
**Suggested improvement:** Before ordering a redesign, search the backlog and the rulings for an approved change that would make the faulty state impossible, and put building it first to the owner in five plain lines with one example.
**Principle:** When fixes keep closing roads into a bad state, look for a decision that removes the state, and ask the person who owns the product early: the simplest cure is often a feature nobody needs.

### Observation 1674: A check that runs out of time is compared with its own ordinary length first

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** the Tracker's break tests, chat 698 (numbered past every branch's log, 1673)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** finding the cause of a timeout

**Issue:** Four break tests ended "out of time" twice. The notes carried the guess that a test waited for good once the code was broken, and asked for shorter waits. Run alone, the case failed cleanly in 4 seconds. The test file simply took longer than the runner allows, broken or not; its ordinary time stood in an earlier log.
**Suggested improvement:** In the first phase, for any timeout, read the ordinary duration of the same command from a passing run and compare it with the limit before looking for a hang. If it is near or over, split the work.
**Principle:** A timeout says only that the work was longer than the limit. Rule out ordinary length before searching for a hang.

### Observation 1676: An accepted technical design had moved an approved sentence to another window

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** chat 703, the Tracker's build plan ([TRK-NO-TYPED-STUDENT]; numbered past every branch's log, 1675)
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** From the accepted design to the plan

**Issue:** A design passed two rounds of hard checking for lost data. Its trial put an approved line of words in the closing report where the drawing had it in the question, and dropped the capitals every drawing shows. The checkers' orders spoke of data, so neither was asked to look. Opening the drawings beside the trial, while writing the plan, showed both in minutes.
**Suggested improvement:** Before a plan is written from a design that touches a screen, open each approved drawing beside the design and list every difference with a decision, as the plan's own table.
**Principle:** A design checked for one danger is unchecked for the others. Hold it against each approved source before building from it.

### Observation 1677: A chat that waits on a plan's reads fills itself with the build it cannot start

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** Chat 704, hosting the two blind reads of a high-risk build plan
**Skill:** executing-plans
**Type:** open-source
**Phase/Area:** before the first task

**Issue:** While two readers worked, the host read the whole trial change and the code to be changed, to be ready to build. That, and the rules pages those files bring with them, took the chat from 27% to 67% full. The mending and records then took it past 80%, so the build went to a fresh chat, which must read it all again.
**Suggested improvement:** While a plan is being read by others, open only what judging the finds needs. Read the code to be changed in the chat that will build, after the plan is cleared.
**Principle:** Preparing for a step costs the same whether or not you take it. Load a step's material when the step is certain to be yours.

### Observation 1678: A test stand-in that remembers more than the browser hid the fault

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** The Leave War's Approvals, the shorter wait after one decision (chat 666)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** Writing the failing test, choosing the stand-in

**Issue:** A fake animation kept its start time after cancel(); a real one forgets it at once. The fault was exactly that forgetting, so every test on the fake stayed green while the app let a stray press decide. A second one: a WebKit case pressed 5 ms too early was refused by another rule, so it passed with the thing it named taken out. Two blind readers saw that; the green run did not.
**Suggested improvement:** Before trusting a stand-in, ask the real thing the same questions in a real browser at each point of its life (asked for, begun, cancelled, over) and copy the answers. For each refusal a test expects, take out the one rule it names and see it fail.
**Principle:** A stand-in is a claim about the real thing; a refusal proves only that something refused.

### Observation 1679: The second failed fix ended when the next designer had not seen the first two, and the checker wrote the failures down first

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** The Leave War's Approvals, the shorter wait after one decision (chat 666)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** A fix that fails twice

**Issue:** Two cures of one timing fault each fell to a rarer order of the same events. The third came from a fresh designer working alone; another fresh reader first wrote 18 ways a cure could fail, before seeing it, then judged against that list and found a second road to the fault that nobody had pressed, already closed by the design.
**Suggested improvement:** After a second failure: one fresh designer with the evidence but not the earlier designs, and a checker whose list of failures is written before the design is opened. Accept only with each line of that list met by a test that was run, or named as left.
**Principle:** A list of ways to fail written before the answer is seen judges the answer; one written after it defends it.

### Observation 1680: A fact told from a note hours old

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** The Leave War's Approvals, the shorter wait after one decision (chat 666)
**Skill:** verification-before-completion
**Type:** internal
**Phase/Area:** What is told to him

**Issue:** He was told that another chat was waiting on this one. The note was five hours old; that chat had moved on. He had to ask "Why didn't u check? I have to ask u".
**Suggested improvement:** Any sentence about what another chat, a branch, a run or the live app is doing now is checked in the same turn it is said, and never taken from a handoff or a running note.
**Principle:** A note says what was true when it was written; a report says what is true now.

### Observation 1681: A timed browser test met its first slow machine at the last check of the day

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** The Leave War's Approvals, the last checks before his look (chat 666)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** Writing a browser test that presses at fixed times

**Issue:** New browser tests pressed 0.5 s apart and were green on a fast PC for ten hours. The small checks at each save leave the browser tests out, so the first slow machine they met was the full check at the end, where two of four presses came while the page was still drawing. The project had a switch that slows the browser three times; at that speed 21 titles of the file were red at once.
**Suggested improvement:** Run each new browser test once on a slowed page before its first save, and let each press wait for the state it needs, with the time between them noted beside the result.
**Principle:** A test that presses by the clock tests the machine; slow it on purpose before another machine does.

### Observation 1682: A stand-in for a phone copied the very fault it was meant to rule out

**Status:** OPEN
**Date:** 31 Dec 26
**Session context:** The Leave War's Approvals, the last checks before his look (chat 666)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** Ruling a cause out

**Issue:** A walker met a lost tap in a test browser and tried to rule that browser out by giving each click its own tap's number. The browser gives every tap the number 0, so the stand-in handed 0 to every click, the loss stayed, and the report said the numbers were not the cause. They were: with a different number for each tap nothing was lost.
**Suggested improvement:** Before a try rules a cause out, print what it really changed (here the numbers themselves) and see that they differ.
**Principle:** A try that changed nothing proves nothing: look at the changed value before believing the result.

### Observation 1690: a break test cut off by a time limit leaves the broken line in the code

**Status:** OPEN
**Date:** 1 Jan 2027
**Session context:** chat 713, [TRK-NO-TYPED-STUDENT], proving tests by breaking one line at a time
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** seeing a test fail by breaking the code

**Issue:** a throwaway script broke a line, ran the test and restored the line in a `finally`. It ran under a shell time limit and a `head`; the limit killed the script itself, so the `finally` never ran, and the broken line was committed and pushed with the next save. The size of the diff was printed and looked right; only the strengthened test, run elsewhere, showed it.
**Suggested improvement:** break a copy, never the working code, or send breaks to the project's own runner. If the working code must be broken by hand, commit first, and after the run compare the file with that commit (`git diff --exit-code <file>`) before anything else; never put a time limit or a pipe that closes early round a script that restores.
**Principle:** a clean-up step inside a process does not survive the process being killed; check the state from outside it.

### Observation 1691: "Every related test passes" was said of a list that followed imports, and nine files outside it failed

**Status:** OPEN
**Date:** 1 Jan 2027
**Session context:** The Ground Programme's order and loads, pull request 1088 (chat 680)
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** choosing the tests that count as evidence before the full suite runs

**Issue:** The related tests were picked by following imports from the changed files (348 files, all green). The full suite then failed in nine more files of the branch's own: lists that count the readers of a shared store, stored pictures, tests of ids and of a start from nothing. A builder's report hours before had named six of them as failing, and the host's notes said, without running them, that they passed after a merge.
**Suggested improvement:** Say "the files this list names pass", never "every related test"; run the full suite once as soon as a build is joined, before the code reads; and carry a failure a helper reports as open until that very test is seen green.
**Principle:** A hand-made selection proves only what it selects, and a reported failure closes on a run, not on a sentence.

### Observation 1692: a cure three readers agreed on, and two redesigns after it, each failed on a case nobody had listed

**Status:** OPEN
**Date:** 1 Jan 2027
**Session context:** [UNPUBLISH-MARKS], chat 717: marks on a published day after an Unpublish
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** before the first fix, and when a fix has failed

**Issue:** A one-line cure named by three readers was built without testing its nearby cases, and failed its read. Two redesigns by stronger models, with hundreds of passing tests of their own, failed too, each on a press their author had not listed. All the failures sat on one distinction the data cannot answer (was this line moved, or typed over?). Only the fourth step asked the owner whether that distinction was worth keeping, and it was not.
**Suggested improvement:** When a fix fails, write down in one sentence the distinction the code is trying to make, and ask first whether the stored data can answer it at all. If it cannot, put dropping the distinction to the owner then, before a redesign. Have the nearby cases written by someone who has not seen the cure.
**Principle:** Repeated failures on one distinction usually mean the distinction should go, not that the next design must be cleverer.

### Observation 1693: A test named for a state never proved it was in that state

**Status:** OPEN
**Date:** 2027-01-02
**Session context:** chat 728, the plan's checker on [EVENT-WINDOW-LEADS]; numbered past every branch's log
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** RED, writing the failing test

**Issue:** Four tests said "the old item there again by Undo". Their shared setup ran into the very rule the change had just added, so the new item had gone elsewhere and Undo brought nothing back. They passed, and had failed before the build for another reason, so "watched it fail" did not catch it. A reader found it by printing the state.
**Suggested improvement:** In RED, where a test's name claims a starting state, assert that state (each part of it) before the action, and check that the test fails for the reason its name gives.
**Principle:** A failing test proves only what it reached: prove the setup, then the action.
