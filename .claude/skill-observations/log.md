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
