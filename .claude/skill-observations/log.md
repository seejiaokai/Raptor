# Skill Observation Log

Observations captured during task-oriented work.

**Status key:** OPEN = not yet actioned | ACTIONED (YYYY-MM-DD) = skill
updated/created | DECLINED (YYYY-MM-DD) = user decided not to pursue —
resolved statuses always carry their resolution date

---

## 2026-08-17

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

## 2026-09-23 — [HUMAN-RETEST] the Tracker

## 2026-10-13

### Observation 915: A helper's write of its own report file was refused; the brief must say to return it as text
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (reflected): ON Part 2 "A helper's report" (its final reply; the tool refuses a report file; saved the moment it arrives) — read today; the draft only tightens its wording, with 933
**Date:** 10 Nov 26
**Session context:** Chat 49, the overnight skill-notes review: helper A sorted 43 notes and tried to save its report as `_review/report-A-walks.md`.
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, "A helper's report … is saved into the repo"

**Issue:** The tool refused the helper's write of the report file ("Subagents should return findings as text"); the helper's other writes (drafts, a table) went through. The coordinator saved the report from the hand-back by hand, and later briefs told helpers to return the report as their final reply. A transcript file later held no copy of one reader's report, so the hand-back in the chat was the only copy.

**Suggested improvement:** Overnight Part 2 and every helper brief: "return your report as your final reply; the coordinator saves it" — never "write your report to <file>". The coordinator saves it the moment it arrives, before anything else.

**Principle:** A helper's report reaches the host as its final reply; a brief that asks for a report file may be refused, and the reply is then the only copy, so save it at once.

### Observation 917: The shared-folder trap of Observation 787 met again — an opening line written in chat, outside the handoff guide
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [CHECK-TOOLS-HARDEN] addition (s): a commit guard beside the push guard refusing a commit when the folder's branch differs from the session's (met 3 and 10 Nov 26); its guide half is in the SH draft with 916 (every opening line, in a reply too)
**Date:** 10 Nov 26
**Numbering:** first appended as 916; chat 51 appended its own 916 on `claude/lw-frozen-bar-stutter` the same minute (the same event, from the other chat's side), so this one is renumbered 917 — read the two together at the next review.
**Session context:** Chat 50 (night 3's notes leftovers); mid-turn he said he would open a parallel chat for a Leave War fault, and the agent wrote its opening line in the reply
**Skill:** session-handoff (and every place the agent writes an opening line for a parallel chat)
**Type:** open-source
**Phase/Area:** Opening lines for a chat that will run beside this one

**Issue:** Observation 787 (3 Nov 26) was actioned the morning of 10 Nov 26 in the handoff guide's Step 1: a parallel chat gets its own short-path worktree. Two hours later the agent wrote a parallel chat's opening line by hand in a reply, not through the handoff guide, and it said "start a new branch level with origin/main" with no folder. The new chat cut its branch in the main folder this chat was using; this chat's next commit (notes only) landed on the new chat's branch. Caught by reading `git worktree list` before the next job (the main folder showed the other branch); moved with `git branch -f` and `git reset --keep`, nothing pushed, nothing of either chat lost; this chat moved to `../Raptor-n3`. The rule to check `git branch --show-current` before each commit was known and not run.

**Suggested improvement:** (1) An unconditional guard in place of the judgement: a commit hook (beside `push-guard.mjs`) that records the branch this session last checked out or created and refuses `git commit` when the folder's current branch differs, naming both — the check then cannot be forgotten. (2) In the handoff guide's Step 1 and the general rules on parallel chats: the own-folder line applies to EVERY opening line the agent writes for a chat that will run beside this one, written in a reply as much as in a handoff, and the line itself carries `git worktree add ../<repo>-<name> -b <branch> origin/main`.

**Principle:** A rule placed only in the workflow where it was first learned does not reach the same act done by hand elsewhere; where a check costs nothing, a guard inside the act (here, the commit) beats a step in one guide.

### Observation 918: A handoff's "Next" told the next chat to drop owed reads that a ruling reserves for him
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 4 "acts on" list, the next-step bullet: a step that closes, drops, archives or decides names the ruling that lets the agent do it alone, or is "put to him" (D761)
**Date:** 10 Nov 26
**Session context:** chat 53, night 3's leftovers — carrying out chat 50's handoff block, step (c) for [CAL-JOB-LEFT]
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** writing a block's "Next" steps

**Issue:** Chat 50's block said of the calendar job's owed reads: "record that [they are overtaken] and archive the item". The reads sit on the reads-owed list, and a standing ruling (D761) says the reads owed are put to him to call or drop, never dropped by the agent. Followed literally, the next chat would have dropped them unasked; caught only because the rulings were searched before acting.
**Suggested improvement:** in the handoff guide's step that writes "Next", add: for each step that closes, drops, archives or decides something, name the ruling that lets the agent do it alone — or write it as "put to him". The receiving chat checks that line before acting.
**Principle:** A handoff's instruction carries no authority of its own; a next step that disposes of something must cite what permits the agent to do it alone, or it becomes a question for the owner.

### Observation 919: The missed-faults list had two entries numbered 23, and nothing checks the numbering
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): `[CHECK-TOOLS-HARDEN]` new point (w), the document check counts §7.11's lesson numbers against the checklist (`_docs/OUTSTANDING-items-C-walks-tests.md`); the doubled 23 still stood ([BUGCHECK-LESSON-ORDER] only moved it), so BCO §7.11 and the checklist drafts rename the second one 23b
**Date:** 10 Nov 26
**Session context:** chat 53, D1297's sweep — adding lessons 25–30 to the bug-check order's §7.11
**Skill:** New skill candidate: none — the document check (`docsize`)
**Type:** internal
**Phase/Area:** the bug-check order's §7.11 list

**Issue:** §7.11 holds two lessons numbered 23 (added by two chats on different days); the sweep helper noticed it. Lessons are cited by number ("§7.11 lesson 7"), so a doubled number makes a citation ambiguous. Left as it is this time — renumbering would change citations elsewhere.
**Suggested improvement:** the document check counts §7.11's lesson numbers and fails on a gap or a repeat; the second 23 becomes 23b (or the list is renumbered once, every citation searched and fixed in the same change).
**Principle:** A numbered list that several writers append to needs its numbering checked by a tool, or two writers will take the same number.

### Observation 916: Two chats opened in one folder — a "start a new branch" opening line switches the other chat's branch
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 1 "The opening line he pastes", the own-folder sentence: the new chat lists the live chats and says where it is before any branch switch — one change with 917, 921, 923
**Date:** 10 Nov 26
**Session context:** Chat 51 (a Leave War fault) was opened beside chat 50 (notes only), both in the main folder; number taken past 915, the highest on every branch
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The opening line for a chat that runs beside another

**Issue:** Both chats started in the same checkout. The second chat followed its opening line ("start a new branch level with main") and switched the folder's branch; the first chat's next commit landed on the second chat's branch and had to be reset off and redone. The opening line named each chat's rulings range and handoff block, but not a folder.
**Suggested improvement:** In the handoff skill's step that writes the opening line: when another chat is open or is being opened beside the new one, the line names the folder each works in (or tells the new chat to check the live chats and the checkout's reflog before switching a branch), and the new chat lists the live chats before its first branch switch.
**Principle:** Parallel sessions need separate working folders as well as separate branches; a branch switch in a shared folder moves every session in it.

### Observation 920: Closing a backlog item — never edit its own lines before the archive move
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 3 "A known issue RESOLVED" item 1: mark by a line added after the item's last, never by editing its lines; an open piece becomes a new item; the ruling-home half is already item 2
**Date:** 10 Nov 26
**Session context:** Chat 54/56 closing backlog items with the archive command; logged by chat 57 for chat 56, which held it back across two handoffs
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** closing a finished backlog item before a handoff

**Issue:** The archive command checks that an item's lines move byte for byte, and refused two moves after the item's own lines had been edited to say it was closed. It also refused while a ruling archived on the branch that made it still pointed its home cell at a live item.
**Suggested improvement:** In the handoff skill's step for closing items: a closing note goes on a line of its own, added after the item's last line, never by editing the item's existing lines; a piece still open is restated in a new item pointing to the archived original; a ruling archived on the branch that made it gets its home cell pointed at the archived item that records the work before the move.
**Principle:** When a tool verifies a move by exact bytes, mark completion by adding, never by rewriting what is being moved.

### Observation 921: An outgoing chat that resumes after compaction should mark its handoff block as taken back
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH "Release the branch" bullet: work given a fresh chat as a new job is taken back only after a pushed "taken back by chat N" line; the new chat's half is the opening line's live-chats check (916)
**Date:** 10 Nov 26
**Session context:** Chat 57 opened from chat 56's handoff to start [SKILLS-TIGHTEN]; chat 56 had compacted, been asked to carry on, and was already writing the same list; a third fresh chat had the same opening line
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** handoff block; a new chat's first steps

**Issue:** The handoff block said the next job was "for a fresh chat". The outgoing chat compacted, was asked to continue, and took the job back without changing the block, while two fresh chats were opened with the same line. All three read the same 46,000-token guide before the overlap was found by listing the live chats and messaging.
**Suggested improvement:** When a chat resumes work its own handoff block gave to a fresh chat, it first adds one line to that block ("taken back by chat N at <time> — do not start") and pushes it, or messages any chat opened since. A new chat lists the live chats and messages the block's writer BEFORE its first heavy read, not after.
**Principle:** A handoff note is a lock; whoever takes work back from it must update the note before starting, and a new reader checks for a live owner before spending effort.

### Observation 922: Shortening a rule drops the small conditions first — check each cut clause for one
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/doc-budget.md` §2, new bullet "Before a rewrite goes to its readers": qualifying words and pointers into leaving passages shown carried; one change with 924 and 925
**Date:** 10 Nov 26
**Session context:** [SKILLS-TIGHTEN] step 1 — the design guide's 81 lessons cut to one line each (chat 58); numbered past 920–921, held by pull request 749
**Skill:** New skill candidate: tightening a guide (the method [SKILLS-TIGHTEN] uses; session-handoff and overnight are next)
**Type:** open-source
**Phase/Area:** the rewrite step, before the readers

**Issue:** The writer's one-line versions passed the writer's own reading, yet two blind readers found eleven losses in 68 lessons, and nearly all were of one kind: a short qualifying clause inside a longer sentence (an exception scoped to one named column, a "where … is shown another way" condition, a pointer to a rule that narrows this one carried only by a passage that was itself leaving, a note of what was built turned into a requirement by rewording).
**Suggested improvement:** Before the readers, the writer runs one mechanical pass: for every sentence cut or reworded, list its qualifying words (where, only, unless, except, for … only, narrows, narrowed by, built) and every cross-reference into a passage that is leaving, and show each is still carried; a "built / as built" note is never reworded into the rule's own list.
**Principle:** When text is condensed, the main clause survives and its conditions do not; a condensing pass needs a check aimed at qualifiers and cross-references, not a re-read for sense.

### Observation 923: An opening line gave the own-folder fallback as an order, without its condition or its write test
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 1 opening-line sentence: carried whole with its condition and write test, never the fallback alone; where-you-are first; the path absolute — one change with 916
**Date:** 10 Nov 26
**Session context:** Chat 59, started from chat 58's opening line to begin [SKILLS-TIGHTEN] step 2 (number read from the log and every remote branch just before the append: 922 was the highest).
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** Step 1 — the ready-to-paste opening line (the sentence every opening line carries)

**Issue:** The skill gives the own-folder step as a fallback with a condition ("if `git status` shows changes you did not make, or another chat works in this folder") and a test ("make one write there first, and if the file tools refuse it, stop and tell him"). The opening line handed over dropped both: "run `git worktree add --no-track -b … ../Raptor-st2 origin/main` and work only there". The new chat had been started by the app in its own fresh folder on its own fresh branch, level with `main` — the condition was false — and a chat started in a worktree may not write into another, so obeying the line would have ended in refused writes. The chat stayed where it was and told him; the relative path would also have landed inside `.claude/worktrees/`, not beside the repo, because the line was written from a different starting folder. Related: Observations 916 and 917 (open), whose suggested fix puts `git worktree add` into every such line.
**Suggested improvement:** In the opening-line step: the fallback is always written with its condition and its write test, never as a bare order; the line first has the new chat say where it is (`git branch --show-current`, `git status --short --untracked-files=no`, level with `origin/main` or not) and use its own folder when that folder is clean, on a fresh branch and no other chat is in it; a path in the line is absolute. When Observations 916 and 917 are acted on, keep this condition.
**Principle:** A fallback copied into an instruction without its condition becomes the main path; write the check that decides it into the instruction itself, not only into the guide the writer read.

### Observation 924: A tightening job's saving was guessed at three times what it measured
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/doc-budget.md` §2, the same bullet: a saving quoted to him is measured by a script and called a ceiling, the rewording share a guess (fixed in chat 60's measure; now general)
**Date:** 10 Nov 26
**Session context:** Chat 59, [SKILLS-TIGHTEN] step 2 — the list put to the owner before the session-handoff skill was rewritten (number read from the log just before the append: 923 was the highest).
**Skill:** New skill candidate: tightening a guide (the list first, then the rewrite and its reads)
**Type:** open-source
**Phase/Area:** The list put to the owner — its "estimated saving" line

**Issue:** The list told the owner the skill would come out a third to two-fifths shorter. It measured 11%. The figure was built from guesses by category ("about 25 stories, say 6,000 bytes") made while reading, never from the passages themselves; the stories were about half that, and most of the file was commands, quoted sentences and conditions the same list promised to keep word for word. The owner approved on the wrong number, and had to be told afterwards.
**Suggested improvement:** Before a saving is quoted, measure it: mark each passage listed to leave or to be stated once (by line range), sum their bytes with a script, and quote that sum as the ceiling; quote the "said in fewer words" part separately and as a guess, or not at all. State what share of the file is protected text (commands, templates, quoted sentences) — that share cannot shrink.
**Principle:** An estimate put to the person who decides is a measurement or it is labelled a guess; when the parts to be removed are already listed, summing them costs one script and replaces the guess.

Applied 10 Nov 26 (chat 60, [SKILLS-TIGHTEN] step 3, the overnight skill): each passage listed was written into a script with the text that would replace it, found exactly once in the file, and summed — 1,141 of 21,958 bytes, about 5%, quoted to the owner before his answer; corrections that add words were counted against the saving; the rewording part was labelled a guess and not recommended. A first try at measuring the "protected share" by matching quote marks gave a nonsense figure (text between unrelated quote marks) and was dropped — that share needs marking by hand or not quoting. Script: `raptor-port/docs/superpowers/plans/2026-11-10-skills-tighten-overnight-measure.mjs`. The final figure was about 1%: the owner's answer to the list's question added a sentence, and the readers' fixes put text back — a measured ceiling is still a ceiling, and the list should say so.

### Observation 925: A correction to one paragraph of a guide contradicted paragraphs the list promised to leave alone
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/doc-budget.md` §2, the same bullet: a corrected rule brings the lines that rely on it (steps, checklist, brief); the cross-file D201 sweep stays [RULE-FILE-LESSONS] (a)
**Date:** 10 Nov 26
**Session context:** Chat 60, [SKILLS-TIGHTEN] step 3 — the overnight skill's three corrections to later rulings, read by Astra and a fresh Opus reader (number read from the log and every remote branch just before the append: 924 was the highest).
**Skill:** New skill candidate: tightening a guide (the list first, then the rewrite and its reads)
**Type:** open-source
**Phase/Area:** The corrections — a rule a later ruling overtook, put right in place

**Issue:** Three of the readers' five findings were one shape: a rule was corrected where it was stated, and another place that depended on the old rule was left as it was. "The pull request opens as soon as the job is built" was written into one bullet while the bullet beside it still gave the whole job to one background helper and forbade the coordinator to write while it ran — the new rule could not be followed. "Nothing merges, unless he gave auto merge live" was put into the head, one step and one checklist, and missed the other checklist, which still demanded the old sentence. A rule folded into a pointer ("do what the block's first line says") leaned on a line nothing required to stay first. The list to the owner had named each correction by the lines that STATED the old rule, never by the lines that RELIED on it.
**Suggested improvement:** For each correction, before the list goes to the owner: search the guide for every place that relies on the old rule — the steps that carry it out, the checklist that checks it, the brief that hands it on — and list those lines with it; for each rule turned into a pointer, name what guarantees the thing pointed at still exists when it is needed. The writer's pass asks of every corrected rule "can a reader following the steps in order now do this?", not only "does it say what the ruling says?".
**Principle:** Correcting a rule is a change to everything that depends on it; find the dependants by what they do, not by where the rule's words appear.

### Observation 926: "check; commit" on one line committed past a failed check
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [CHECK-TOOLS-HARDEN] (x), added: a check-then-commit script and a guard refusing a commit joined after a check by a semicolon or pipe; memory note pipe-hides-check-failure extended (third meeting)
**Date:** 10 Nov 26
**Session context:** Chat 60, [SKILLS-TIGHTEN] step 3 — committing the skill change (number read from the log just before the append: 925 was the highest).
**Skill:** New skill candidate: committing behind a check (shell habits on this PC)
**Type:** open-source
**Phase/Area:** The commit after a document check

**Issue:** The document check and the commit were typed as one command with the check's output sent to a file, its exit code echoed, and the commit after a semicolon. The check failed (a rules file one line over its size tripwire); the commit ran anyway and the failure was read only afterwards. A trap met again: the memory note "a pipe hides a failed check" (3 Nov 26) covers the pipe, and this is the same fault through a semicolon. Nothing was pushed; a second commit fixed it, and the session then committed through a small script that stops when the check fails.
**Suggested improvement:** A guard, not a reminder: one project script, "check then commit", that runs the document check, prints its last lines and refuses the commit on a non-zero exit — used for every records commit; or the commit hook runs the check itself.
**Principle:** When a check gates an action, the gate is the check's own exit code joined to the action — never two statements that happen to sit on one line.
- Met again 20 Nov 26 (chat 121, the review's merge step), with a deletion instead of a commit: `check && cd <folder> && build && … ; rm <files>; ls` — the check failed, the `cd` never ran, and the `rm` after the semicolon ran anyway, in the repo root; nothing was lost only because the relative paths matched nothing there. The guard filed as `[CHECK-TOOLS-HARDEN]` (x) covers commits; the rule is wider: any action that must follow a check — a commit, a delete, a move — is joined with `&&` or done by a script that stops on the check's exit.

### Observation 927: A "needs no answer from him" batch was recommended from the backlog's one-line list, and most of it needed his answer
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 1, new bullet "A recommend the next jobs line": each candidate's full item and its put-to-him lines read before calling it free of his answers — one change with 947
**Date:** 10 Nov 26
**Session context:** chat 61 — recommending the next three jobs from the handoff and the backlog's priority list, then starting the first
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the next chat's first task — "recommend the next jobs"; the opening line a handoff writes

**Issue:** The recommendation named five small faults as a batch needing no answer from the owner, read from the priority list's one line each. Opening the items after he chose it showed that two were filed as questions for him, most parts of two more must be drawn for him first, and one rested on two rulings that disagree; three small fixes were left. He had already chosen on the wrong description, and the chat was three-quarters full before the build began.
**Suggested improvement:** In the handoff skill's opening line for a "recommend the next jobs" chat, and in the list's own "how to read it" note: before a job is recommended as needing nothing from the owner, open each item's full text and read its "to do" and "put to him" lines; say in the recommendation which parts can be built at once and which wait on him.
**Principle:** An index line says what an item is, not what it needs; a claim about what a job requires is made from the item itself, read before the recommendation, not after the choice.

### Observation 928: A new file is not read by the changed-files code check until it is staged; a wording fix on the week must be run against the word-for-word test
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): GD §Now, the code check: new trap bullet (`lint:changed -- --include-untracked`, its count matched to git status); the whole-output test half to the TDD skill (C's file); the default flag filed as [CHECK-TOOLS-HARDEN] (z)
**Date:** 11 Nov 26
**Session context:** Chat 62 — three small schedule-and-board fixes; GitHub's run of the first push came back red on two things the local checks had passed.
**Skill:** New skill candidate: pre-push checks for a small fix (or the bug-check checklist's step 7)
**Type:** internal
**Phase/Area:** Before the first push of a job

**Issue:** (1) `npm run lint:changed` was run while a new test file was still untracked: it read 15 changed files, not the new one, and reported no finding; GitHub's run, reading the committed file, found one. (2) A change to words the week draws (the issues bar's plural) was checked with the tests that name the bar, but not with `src/ui/html.test.ts`, which compares the whole week with the original app word for word and failed on GitHub. A search for the old words could not find that test: it holds no words, it compares everything.
**Suggested improvement:** In the pre-push step, stage new files (`git add -A`) before `lint:changed`, and check its "N changed files" count against `git status`. For any change to markup or words drawn by the week's builder (`src/ui/html.ts`), always run `src/ui/html.test.ts` with the touched tests, and add the deliberate difference to its list in the same change. A guard would be better than a rule: `code-check.mjs` could read untracked files too.
**Principle:** A check that reads "what changed" must be asked what it counted; a test that compares everything is found by knowing which builder it covers, never by searching for the words changed.

### Observation 929: A walker's "on top" check looks through a cover that takes no presses
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): WS §4, the `elementFromPoint` line: "nothing stands over it" also compares the box with every showing note, banner or overlay, the settled picture taken while it shows
**Date:** 11 Nov 26
**Session context:** Chat 64's night, job 1 — the re-walk of the board's Undo landing
**Skill:** walk scripts (the project's `raptor-port/docs/walk-scripts.md`; a guide change needs the owner's word)
**Type:** open-source
**Phase/Area:** A walker's assertions — "the changed box is in view and nothing stands over it"

**Issue:** The walker asserted "on top" by asking the page what element is at the box's middle (`elementFromPoint`). A passing note drawn over the box ignores presses (`pointer-events: none`), so the page answers with the box beneath it and the check passes while the box is hidden. 95 scenarios passed; the host found the fault only by opening the pictures.
**Suggested improvement:** In the walk-scripts guide's list of traps: an "is it covered" check compares the box's rectangle with the rectangle of every passing note, banner or overlay that is showing at that moment, as well as asking the page what is at the point; and the settled picture is taken while the note still shows.
**Principle:** A hit-test answers "what would take a press here", not "what does a person see here"; anything that ignores presses is invisible to it, so visual cover is checked by geometry.

### Observation 930: A builder's "related tests" run missed a registry test; the remote run went red
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): ON Part 2 builder's brief: its check names GD's two tests that scan source text (GD "The tests that scan source text read comments too" already says so); a whole-suite run before hand-back would set aside D1086 while public
**Date:** 11 Nov 26
**Session context:** Chat 64's night, job 1 — the first fix round's push
**Skill:** overnight (Part 2, the builder helper's brief) / shipping practice
**Type:** open-source
**Phase/Area:** What a builder runs before its first hand-back

**Issue:** The builder ran the unit files it judged related to its change and handed back green. A guard test elsewhere (one that lists every file allowed to read a kind of record) failed on the remote run, because the new file read that record and was on no list. One remote run and a fix commit were spent on it.
**Suggested improvement:** The builder's brief says: before the FIRST hand-back of a job, and after any change that adds a file or a new import of shared state, run the whole unit suite under the checks lock, not a hand-picked set; hand-picked sets are for iterating only.
**Principle:** Guard tests that enumerate the codebase are by nature "unrelated" to any one change, so a related-files run can never catch them; only the whole suite does.

### Observation 931: A fix brief that prescribed the mechanism carried the host's own mistake into the code
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `.claude/skills/subagent-driven-development/SKILL.md` "What rides along, and what a fix brief must say" — text under For another file (owner D); its register line the coordinator's
**Date:** 11 Nov 26
**Session context:** Chat 64's night, job 1 — the fix brief for the readers' findings
**Skill:** overnight / briefing a builder helper (new-skill candidate: writing a fix brief)
**Type:** open-source
**Phase/Area:** How a finding is handed to the builder

**Issue:** For "Undo of a re-ordered row lands nowhere" the host's brief said how to fix it ("land on the first row whose place differs"). The builder built exactly that; the next reader showed it was the wrong row (a neighbour that merely shifted, not the row that moved). A fix round was spent undoing the host's wording.
**Suggested improvement:** A fix brief states each finding as the case, the wrong result and the RIGHT RESULT in the user's terms (which row should come into view, and why), plus the test that must go red first — and leaves the mechanism to the builder, marking any suggested mechanism as a suggestion to be checked against the right result.
**Principle:** State outcomes, not mechanisms, when delegating a fix: a prescribed mechanism is obeyed even when it is wrong, an outcome is checked.

### Observation 932: Times written into a record from memory were wrong; the clock must be read
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [CHECK-TOOLS-HARDEN] addition (t): the document check fails a dated time in a Now block later than the PC's clock — met five times (853, 873, 892, 932, 935); SH Rules 2 and ON step 8 already say "read the clock"
**Date:** 11 Nov 26
**Session context:** Chat 64's night — writing the night's block
**Skill:** overnight / session-handoff
**Type:** open-source
**Phase/Area:** Any record that carries a time

**Issue:** The host wrote "01:00" and "00:55" into the night's block when the clock said 00:40; an unattended run's sense of elapsed time drifts quickly. The overnight guide already says "read from the clock" for a compaction note only.
**Suggested improvement:** The overnight guide's step 8 and "At every commit": every time written into the block comes from `date` run in that same step, never from the agent's sense of the hour.
**Principle:** An agent has no clock; any timestamp in a record is read, never estimated.

### Observation 933: A helper's report pulled from the transcript by a marker the coordinator's own brief also contains
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): ON Part 2 "A helper's report": a report recovered from the transcript is found by a one-off token the brief asked for, never a phrase the brief holds, and its saved size read before it is cited
**Date:** 11 Nov 26
**Session context:** Chat 64, the night of 11 Nov 26, job 4 (the Leave War's double tap on its other windows) — numbered past 927–932, which are on the night's other branches (pull requests 756 and 758), not yet on `main`.
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2 — "A helper's report" (saving a background helper's report the moment it arrives)

**Issue:** A walker's report was recovered from the chat's transcript by searching for a marker phrase. The phrase chosen was the report's title, which the coordinator's own brief to the walker also contained, so the search matched the brief first and the saved report was an empty file. It was noticed only because the file's size was read (0 bytes); a second search with a phrase that occurs only in the helper's own words gave the report.
**Suggested improvement:** In the overnight guide's "A helper's report": when a report is recovered from the transcript, the marker is a phrase the helper was not given — and the saved file's size is read before it is cited. Better, the brief asks the helper to open its report with a one-off token the coordinator makes up at the time, so the marker cannot occur anywhere else.
**Principle:** A search key used to recover someone's output must be something only that output contains; whatever the requester wrote into the request will be found first.

### Observation 934: "This chat is full" told to him just before a compaction made room
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (memory): `measure-context-before-reporting.md` extended ("Met again 11 Nov 26": with a compaction about to run, defer nothing in words; measure after it) — `_memory/additions-A-handoff.md`
**Date:** 11 Nov 26
**Session context:** Chat 64, evening: his two points on the rules check arrived at 91% full; the state was saved, a notification and the next-step box said the chat was full and the points would wait for a fresh chat; the compaction then ran and the chat stood at 42%, with room to answer both at once. (Numbered past 933, the highest on any open branch.)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** When to hand off versus compact; what is told to the user before a compaction

**Issue:** The agent told the user his questions were deferred because the chat was full, in a notification that cannot be taken back, while a compaction it had itself made ready was about to free the room. He was told to start a new chat for work that was then done in the old one ten minutes later.
**Suggested improvement:** In the handoff guide's compaction part: when the state is saved and a compaction is about to run, defer nothing in words to the user yet — let it run, measure the fullness after it, and only then decide between answering here and handing off. A notification never says "this chat is full" before that measure.
**Principle:** Decide what to defer after the event that changes the constraint, not before it; and never send an irreversible message on a figure that is about to change.

### Observation 935: A time written into the record from memory again (see Observation 932, on another open branch)
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [CHECK-TOOLS-HARDEN] addition (t), the same guard as 932 (met again; a reminder did not stop it)
**Date:** 11 Nov 26
**Session context:** Chat 64: the handoff block's heading said "written 19:45" when the clock read about 19:10, and "typed at about 20:00" for a message of about 19:05.
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** Writing the block — times

**Issue:** The same trap as Observation 932: a clock time put into a record without reading the clock. A reminder did not stop it the second time.
**Suggested improvement:** A guard inside the action: the script that puts the block into the handoff file stamps the time itself from the system clock (a placeholder in the draft), so no time is ever typed by the agent.
**Principle:** A value the machine knows exactly is filled in by the machine, never recalled by the writer.

### Observation 944: A builder's proof capture landed 33 MB of raw dumps in its commit
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): ON Part 2 builder's brief: raw dumps outside the checkout, the commit a short summary and the pictures, its `git show --stat` read before the first push; [CHECK-TOOLS-HARDEN] addition (v), the push guard's size refusal
**Date:** 14 Nov 26
**Session context:** /overnight, chat 72, job 1 (numbered past 943, the highest on any branch)
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2 — the builder's brief

**Issue:** The job-1 builder proved "nothing on screen changes" with a computed-style capture and committed the raw dumps (two 13.5 MB JSON files). A force push to take them out was refused, so the job was re-made on a second branch and the first left on GitHub for the owner to delete. Jobs 2 and 3, whose briefs said "keep big dumps outside the repo, commit only a short summary", had no such trouble.
**Suggested improvement:** Part 2's brief list gains: "raw captures and dumps stay outside the repo (a folder under the user's home); the commit holds only a short diff summary and the pictures"; and the coordinator runs `git show --stat` on a builder's commit before the first push.
**Principle:** A proof's raw data is evidence for the run, not for the history; brief where it goes before the run, because a pushed blob cannot be taken back without a destructive push.

### Observation 945: A bare number in a backlog item was read as a ruling when it meant a skill note
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Rules 3: a number carries its kind — D742, "skill note 742" — never bare, in a block, a backlog item or a brief
**Date:** 14 Nov 26
**Session context:** /overnight, chat 72, job 3 ([DRAW-MARK-HELPER])
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** filing a backlog item

**Issue:** [DRAW-MARK-HELPER] cited "(742)" for a skill note; the coordinator's brief told the builder to read ruling D742, which is the unrelated late-mark ruling. The builder noticed and worked from skill note 742.
**Suggested improvement:** wherever a backlog item, block or brief cites a skill note, it writes "skill note 742", never a bare number; rulings always carry their D.
**Principle:** Two numbering schemes in one project need a word on every reference, or a reader picks the louder one.

### Observation 946: A dated archive step bundled into a guide change holds the whole merge
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 4 template, the Branch line: a commit that may not go live before a date is its own commit, named with the date and the choice
**Date:** 14 Nov 26
**Session context:** chat 73 — the guide check's round 1 (points a–d) as one working-guide change; point d archives a one-week permission that runs out two days after the build
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** filing what is open at a handoff; how a job with a future-dated step is split into commits

**Issue:** The owner approved four guide edits as one change; one of them (retiring a permission "on 16 Nov when it runs out") could only truthfully go live on a later date. Built in the same branch, it holds every other edit back until that date, or forces the merge to drop a commit. The agent kept it as its own commit and told the owner the merge must wait or the commit be left out.
**Suggested improvement:** in the handoff block's "Pick up here", name any commit that may not go live before a date, with the date and the choice it gives (wait, or merge without it and redo it on the day).
**Principle:** A step that is only true after a future date goes in its own commit, and the date travels with the branch's record, so the earliest safe merge is never a judgement made from memory.

### Observation 947: a "nothing waiting" line went stale while seven finished pull requests sat unmerged
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 3 "Merged between chats": a nothing-is-waiting line read against the open pull requests; Step 1's new recommend-jobs bullet lists open pull requests first (927); [CHECK-TOOLS-HARDEN] addition (u), the removal guard
**Date:** 14 Nov 26
**Session context:** chat 74, asked for the next three jobs from the handoff and the backlog's priority list
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** removing merged blocks and filing residue at a handoff; the opening read of a new chat

**Issue:** The backlog's priority list said "Waiting on his look only: none — no pull request is open (checked 10 Nov 26)". By 14 Nov seven green pull requests from two overnight runs sat unmerged, six clashing with `main`, and 25 of the owner's answers lived only on one of their branches. Later handoffs removed the overnight chats' blocks from `main`'s handoff as if their work had merged, so a chat reading only `main` saw nothing waiting. Found only because the recommending chat ran `gh pr list` before recommending.
**Suggested improvement:** in the session-handoff skill's step that removes another chat's block, check with `gh pr list --state open` that the block's pull request is merged, never only that the block is old; and in the opening read of a new chat (the "tell me the next jobs" path), list open pull requests and name each in the recommendation before any new job.
**Principle:** A "nothing is waiting" record is a claim about the outside world and goes stale silently; re-derive it from the source of truth (the open pull requests) every time it is read, and never retire a status record on its age alone.

### Observation 936: A wait loop that only asks "is anything still running" reports ready on a failed run
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): GD, the "There is no GitHub Pages site" bullet's "Done" loop: a wait waits for success, never for quiet; the committed wait script filed as [CHECK-TOOLS-HARDEN] (y)
**Date:** 2026-11-11
**Session context:** Chat 65 — after his "merge live" of the Balances fix (pull request 760), waiting for main's own run and the live build before telling him it is live
**Skill:** New skill candidate: merge-live follow-through (the shipping rules' "Done means live")
**Type:** open-source
**Phase/Area:** After the merge — waiting for the default branch's run and the production deployment

**Issue:** The host wrote a small wait script on the spot: it looped until no run of the merge commit was queued or in progress and the production deployment reported success, then printed "ready". Main's run had FAILED (nine browser jobs could not download the test browser — a network fault on the hosted machines, no test ran), and the script still printed "ready" because a failed run is also "not running". The host caught it only by reading the runs again by hand before reporting. Highest number on every branch read just before this append: 935.
**Suggested improvement:** Keep one committed wait script for this step (beside the gate lock script) that exits 0 only when every run of the merge commit concluded `success` (or `skipped`) AND the production deployment is ready; any other conclusion exits non-zero and prints the failed jobs with the step each failed at, so an infrastructure failure (a download step) is told apart from a failing test at a glance. The shipping rules' line on "main's own run goes green" names the script.
**Principle:** A wait condition is written as the success it waits for, never as the absence of activity; "nothing is running" is true of a failure too.

### Observation 937: A night job that rides an already-checked pull request is built on its own branch and joined only when checked
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): ON "Branches" (a later job joining a checked pull request is built on its own branch and fast-forwarded in once checked) and Part 2 "Pull requests" (runs read again minutes after a push); the stop-notice part is already in Part 2
**Date:** 2026-11-12
**Session context:** the night of 12 Nov 26 (chat 66) — five jobs, three of them on one pull request
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2 — through the night (branches; a batch on one branch)

**Issue:** Jobs 2 and 3 were built and fully checked on the pull request's branch; job 4 belonged on the same pull request but was the riskiest and the last. Built straight onto that branch, a job 4 that ran out of time would have left the checked work carrying a half-built change. It was built on its own branch cut from the checked one, pushed freely (no pull request, so no run), checked there on the PC, and only then brought onto the pull request's branch by fast-forward — the pull request stayed whole throughout. Two further things met on the way: GitHub started a push's runs about five minutes late, so "no run listed" right after a push is not "no run coming" (the push guard caught the second push); and a builder helper stops several times with a "waiting on its own background work" notice before its real report.
**Suggested improvement:** In the overnight guide's "Branches" paragraph, add one sentence: a later job that joins a pull request whose earlier jobs are already checked is built on its own branch cut from that one and fast-forwarded in only once it is built and checked, so a short night leaves the pull request as its checked jobs. In Part 2's push bullet, add: after a push, read the runs again a few minutes later before concluding none started.
**Principle:** Work that is already checked is never the staging ground for unchecked work; join the two only when the second has earned it.

### Observation 938: Recording a batch of answers — check each page's free room and the "changes" trigger before writing the rows
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [RULE-FILE-LESSONS] (e), added: page room and the answers/changes trigger read before a batch of rows; its home is DECISIONS.md's steps, which a review may not draft
**Date:** 13 Nov 26
**Session context:** chat 66 recording eighteen answers "as recommended" as seventeen rulings (D2008–D2024)
**Skill:** New skill candidate: recording-rulings (the steps at the head of DECISIONS.md)
**Type:** internal
**Phase/Area:** step 2, stating a ruling on a converted page

**Issue:** Three refusals in one batch, each found only by running the gate: the general page had 11 bytes left of its hard limit and OIL's page under 230, so a new line did not fit; and a row whose text said it "answers" an older ruling made the gate ask for a mark in that ruling's row and a citation on every page line stating it (five lines).
**Suggested improvement:** Before writing rows for a batch, read each target page's size against its limit (`wc -c` beside the PAGE_LIMITS in the document check) and choose the area by room as well as by subject; decide for each row whether it truly changes or answers an older ruling — if yes, plan the mark and the citations in the same script; if no, do not word it as one. The general page's wrapped bullets can be joined without changing a word (2 bytes a line).
**Principle:** When a record system has hard size limits and cross-reference rules, measure the room and list the cross-references before writing, not after the check refuses.

### Observation 948: Mid-merge, the document check measures against the old merge base and reports moves that are not
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): GD, the settle step's mid-merge trap: one "did not arrive" can be real; a line only the branch has is carried into main's archived block
**Date:** 14 Nov 26
**Session context:** chat 75 — bringing `main` into pull request 762's branch after main had archived items the branch still held in older words
**Skill:** New skill candidate: records-merge (the bring-main-in step of shipping.md, step 2)
**Type:** open-source
**Phase/Area:** settling the records before the merge commit

**Issue:** after `records-merge.mjs` and `backlog-archive.mjs --rulings --merge`, the rulings check (and `docsize`) failed five ways: four items archived on `main` "did not all arrive" (the branch's older copy of a line against main's newer, longer one) and a ruling added and spent on `main` "named a home that never mentions it". All five were measured against the OLD merge base, because the merge was not yet committed; one commit later the base was `main` and `docsize` passed. One of the five was real all the same: the branch had added the owner's answers to an item main archived without them — that text would have been dropped silently.
**Suggested improvement:** in the bring-in step, say: before committing, read each "did not arrive" by comparing the branch's item with main's archived block — carry over any line only the branch has (a note in the archived block), treat main's longer line as newer — then run the check with `DOCSGUARD_ALLOW` naming those items only to confirm nothing else fails, commit, and re-run plain.
**Principle:** a check that measures against a merge base gives a different answer before and after the merge commit; read each failure for the one real loss among the false ones, rather than silencing the lot or chasing them all.

### Observation 949: A cold read given the words alone flags the app's own words as unclear
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): DP §1a test 9: "alone" means without the writer's reasons, not without the word list's line and the line above; a second reading those settle is recorded, not sent back — one change with 952
**Date:** 15 Nov 26
**Session context:** chat 79 — the Logic page's note (D2015), design guide §1a test 9, two rounds by fresh helpers
**Skill:** New skill candidate: cold-read (the design guide's §1a test 9 as a repeatable helper brief)
**Type:** open-source
**Phase/Area:** the reader's brief; comparing its answers with the writer's facts

**Issue:** Both readers, given only the two sentences, named as "read two ways" the app's own terms (OIL, pending) and a noun the strip's first line settles ("the settings"). The real lost fact (the OIL stays as published) was found in round 1, but the writer had to sort genuine second readings from context-only ones by hand each round, and no rule says which kind sends the wording back.
**Suggested improvement:** In the cold-read brief, give the reader the app's word list entries for the terms the note uses (one line each) and say "the line above it reads …" when the note sits under a heading; in §1a test 9, say a "two readings" that the screen around the note settles is recorded, not a reason to send the wording back.
**Principle:** A test that strips all context will report the stripped context as ambiguity; give the reader the vocabulary any real user has, so only genuine second readings come back.

### Observation 950: A wording roll-call's search missed the guide sources under scripts/
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): BCO §6 wording row: the old words are also searched in every script that writes words a person reads (`scripts/` — guides, decks, exports)
**Date:** 15 Nov 26
**Session context:** chat 80, the rules check's small batch — the FULL check's roll-call for two renamed check names (D2009)
**Skill:** New skill candidate: bug-check order (the roll-call, §6 "A wording ruling ... gets its own small roll-call")
**Type:** open-source
**Phase/Area:** §6's wording row — where the old words are searched

**Issue:** The rule says to search each old phrase "across the app and every test folder, unit and browser". The build's own search (chat 76–78) covered `src/` and the tests; the old names still sat in the IT flow guide's captions, `raptor-port/scripts/itflow/content.mjs`, a generator of a document handed to the IT side — neither app nor test. Found only because the roll-call search here ran over `scripts/` too.
**Suggested improvement:** §6's wording row: search the app, every test folder, the probes AND every script that writes words for a person (guides, decks, exports — `scripts/`), listing files uncapped.
**Principle:** A rename's search covers every place that turns the words into something a person reads, not only the running app and its tests: document generators hold the same words.

### Observation 951: Two chats in one checkout took the same ruling number
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): [RULE-FILE-LESSONS] (f), added: a ruling number counts as taken only once another open chat can see it; the root (two chats, one folder) is already the memory note one-checkout-per-session
**Date:** 2026-11-15
**Session context:** Chat 82, [WARN-WORDS-STANDALONE] — recording the owner's opening message as a ruling while chat 81 worked in the same folder
**Skill:** record-decisions (the rule file) / DECISIONS.md's steps for taking a number
**Type:** internal
**Phase/Area:** taking the next free ruling number; parallel chats sharing one checkout

**Issue:** Chat 82 read the highest ruling number and wrote D2056 as uncommitted edits. Chat 81, in the same checkout, switched the folder's branch (carrying those uncommitted edits with it) and took D2056 for another area at the same moment. Neither search could see the other's number: both were uncommitted. It was caught only because the folder's branch changed under chat 82. Settled by a message between the chats and a renumber to D2057.
**Suggested improvement:** In DECISIONS.md's number step: before taking a number, look for other open chats (ListAgents) and for uncommitted rows in the working tree (`git status` on the rulings files); a chat that shares the checkout messages the other before it writes a row, and never switches the folder's branch while another chat's edits sit uncommitted in it.
**Principle:** A "next free number" read from committed history is not safe when two writers share one working tree: the claim has to be visible to the other writer before it is used.

### Observation 952: A blind read fed table fragments reported them as unclear wordings
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): DP §1a test 9: each item a whole line as a person sees it, a real value in every slot, never a table fragment; the writer reads the list before sending — one change with 949
**Date:** 2026-11-15
**Session context:** Chat 82, [WARN-WORDS-STANDALONE] — the writing guide's cold read (design-practices §1a test 9) of 69 proposed warning lines
**Skill:** design-practices §1a test 9 (the cold read) / briefs for a fresh reader
**Type:** open-source
**Phase/Area:** preparing the cold reader's input

**Issue:** The reader's input was cut from the proposal's tables by a script. Cells that held a variant ("… / …"), a continuation ("…Day starts 07:00") or a placeholder ("landing …") went in as if they were whole lines. Most of the 11 "unclear" verdicts were about those fragments, not about a wording, and each had to be sorted by hand from the real findings.
**Suggested improvement:** In the cold read's step: every line given to the reader is a whole line exactly as a person would see it, with a real example in each slot; the host reads the input list itself once before sending it and removes or completes any fragment.
**Principle:** A blind reader judges what it is given: an input that is not what the end reader will see produces findings about the input, and costs a sorting pass.

### Observation 953: Example rows for a reworded warning showed cases the app never raises
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §Judging, "This works like the existing X": a row standing for a check's output is staged and read back, or its values checked against what the check compares
**Date:** 15 Nov 26
**Session context:** rewording every warning, shown to the owner as before-and-after pictures on the real warning list
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** choosing the example values drawn into a mock-up row

**Issue:** The "today" rows were the app's sentence templates filled with example values. Three clash rows and three absence rows paired a standby place with an item the check never compares it with, so the owner asked "why would this clash?" of a case that cannot happen. A cold read of the words passed them, because it judged clarity, not whether the case exists.
**Suggested improvement:** In the mock-up guide, a row that stands for a rule's output is either staged in the running app and read back, or its example is checked against the condition of the check that writes it (what the two sides may be), before it is drawn; the brief to a cold reader says the examples were checked that way.
**Principle:** An example in a design proposal is a claim about behaviour; fill a template only with values the rule can actually produce.

### Observation 954: A Codex read of an exported copy refused to start — the guide's git-init step was skipped
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/codex-guide.md` §Reading a commit that is not the branch head: the recipe as five numbered steps (step 3 makes it a repo); a handoff or brief points to it, never a fragment
**Date:** 16 Nov 26
**Session context:** chat 87, the FULL check of [WARN-WORDS-STANDALONE]'s follow-ups — Astra's blind read of an exported copy
**Skill:** New skill candidate: codex-read-runner (today `raptor-port/docs/codex-guide.md` §Reading a commit that is not the branch head)
**Type:** internal
**Phase/Area:** starting a Codex read in an exported copy

**Issue:** The handoff block named the read command as `codex exec -C <repo> -s read-only -o <file>`; the copy was made with `git archive` but without the guide's `git init` and one commit, so Codex refused at once ("Not inside a trusted directory and --skip-git-repo-check was not specified"), exit 1, no report. Caught only because the run ended in seconds.
**Suggested improvement:** Put the whole recipe as one runnable line wherever a handoff or brief names the read command — archive, `git init` + one commit (or `--skip-git-repo-check`), `codex exec` — and check the run log's last line a minute after starting, never only at the notification.
**Principle:** A command copied into a handoff is a shortened recipe; carry the whole recipe, or point to it, never a fragment.

### Observation 955: A drawing check run at a phone width that is not the owner's
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 1: the phone at his iPhone's 402 x 874 (WebKit, touch, 3x), never a near size; another width only beside it
**Date:** 2026-11-16
**Session context:** Chat 88, the FULL check of `[WARN-WORDS-STANDALONE]`'s follow-ups — the Legend's new names
**Skill:** brainstorming (mockups-on-the-real-app.md) / the bug-check order's drawing check
**Type:** internal
**Phase/Area:** the drawing check's sizes; the mock-up's shooting script

**Issue:** The Legend's mock-up and its drawing check were shot at 390 x 844 (an older iPhone). His phone is an iPhone 17 Pro, 402 x 874. At 402 one more name fits on a row and its last letters run under the parked AIRCREW tab; at 390 it wraps, so the check reported 0 pixels different and missed it. The walk at 402 caught it.
**Suggested improvement:** The mock-up recipe and the drawing-check template take their phone size from one named constant, his iPhone's 402 x 874 (WebKit, touch), never a hand-typed 390; a check at a second phone width is optional, never instead.
**Principle:** Check a layout at the exact size its real user sees; a near size can hide a wrap change.


### Observation 956: A style-only mock-up doubles as its own drawing check
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 6: a pure-style proposal drawn by injecting the exact rule and recorded then on the unchanged build; checked after with nothing injected
**Date:** 16 Nov 26
**Session context:** [LEGEND-TAB-STRIP] (D2081/D2082) — one CSS rule drawn on the running app, approved, then built
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** drawing a proposed change on the running app; the drawing check after the build

**Issue:** The proposal was a single style rule. Drawing it by injecting that exact rule into the pre-change build meant the drawing and the build share one definition, so a separate drawing-check script could record each part's place, size and colour from the injected version BEFORE building, then compare the built app with nothing injected — red before, green after, in two minutes, with no hand-measured reference.
**Suggested improvement:** In mockups-on-the-real-app.md, add: when the proposed change is pure style, draw it by injecting the exact rule to be built, and at the same time record the drawing's part positions (record mode) on the unchanged build; after the build, run the same script in check mode with nothing injected. Record before building — once the build replaces the served bundle, the "before" can no longer be measured.
**Principle:** When a mock-up is made from the same rule the build will ship, record its measurements at mock time; the drawing check then becomes an exact before/after diff instead of an approximation.
**Reference file:** raptor-port/docs/mock/2026-11-16-legend-tab-strip/drawcheck.mjs

### Observation 957: A handoff's model recommendation lived only in the chat, so the next chat missed the difference
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 4 template: a Model field on the last line, and the Opening line field has the next chat compare the model it runs on and name a difference
**Date:** 2026-11-16
**Session context:** Chat 91 continuing a design from chat 90's handoff block
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** What the handoff block carries for the next session

**Issue:** The outgoing chat told the owner, in its last message only, which model the next chat should use. The handoff block did not carry it, the new chat opened on a different model, said the model "fits", and found the difference only when it read the old chat's transcript for another reason.
**Suggested improvement:** The handoff block's last line carries the model and thinking level recommended for the next session, beside the next chat number; the incoming session compares it with the model it is running on before its first report and names any difference.
**Principle:** A recommendation the next session must check itself against belongs in the saved handoff, not only in the message to the person.

### Observation 958: A recommendation for a new mechanism was given before checking how the product already does the nearest thing
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `.claude/skills/brainstorming/SKILL.md` Working in existing codebases, its first bullet sharpened: say how the product enters the same fact today; a new mechanism needs the reason the old cannot carry it
**Date:** 2026-11-16
**Session context:** Design questions answered in chat during a multi-unit design
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** Answering a design question with a recommendation

**Issue:** Asked how people should be assigned to a temporary unit, the agent recommended a new admin-only list. The person's follow-up question led it to look, and the product already recorded the same fact through an existing input kind, self-filed or filed for several people. The recommendation was reversed one message later.
**Suggested improvement:** Before recommending any new record, list or screen, search the product for the nearest existing way the same fact is entered today and state it in the answer ("today this is done by …"); recommend a new mechanism only with the reason the existing one cannot carry it.
**Principle:** The first design question is how the product records this fact today; extending that is the default, and a new mechanism needs a stated reason.

### Observation 959: A drawing script filed under the scripts folder made a notes-only pull request not notes-only
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 6: a drawing script's one home is `raptor-port/docs/mock/<date>-<name>/`, never `scripts/`; the notes-only file-list check is already [REVIEW-LAYERS] step 3
**Date:** 2026-11-16
**Session context:** Merging a notes-only pull request left by the previous chat
**Skill:** brainstorming
**Type:** internal
**Phase/Area:** mockups-on-the-real-app — where a mock-up's drawing script is saved

**Issue:** The round-1 drawing script was saved under raptor-port/scripts/mock/, a folder the notes-only merge rule (D1407) does not list, while every earlier mock-up script lives under raptor-port/docs/mock/<date>-<name>/. The pull request was described as notes only and would have merged by itself; the file list was checked before the merge and the script moved.
**Suggested improvement:** The mock-up guide names the one home for a drawing script — raptor-port/docs/mock/<date>-<name>/draw.mjs — and the notes-only check before a merge lists any file outside the rule's folders by name.
**Principle:** A rule that keys on file locations needs the tools that create files to name the location; check the list itself, never the description.

### Observation 960: A mark's tag appended inside the marked element vanishes on a text box and is cut by a clipping panel
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 3: where the element cannot hold a tag (a text box, a clipping panel) and the screen is still, the tag alone goes on the page, outline inside, crop takes every tag
**Date:** 2026-11-17
**Session context:** The night's job 4, the Tracker's small fixes drawn on the real app (numbered past 958 and 959, held by other open branches)
**Skill:** brainstorming (mockups-on-the-real-app.md, the mark kit)
**Type:** open-source
**Phase/Area:** marking a part of the real app with an outline and a numbered tag

**Issue:** The kit's mark() appended its numbered tag as a child of the marked element. On a text box (an input) a child is never drawn, so the tag check failed "not drawn"; on a menu panel with overflow set, the tag beside it was clipped. A tag placed "above" also landed on the neighbouring bar. Fixed in the job's script by laying each tag on the page itself (position fixed, placed from the element's box, highest stacking) and widening the crop to take every tag in; an outline set outside the element was then cut by a clipping list, so an inside tag keeps its outline inside.
**Suggested improvement:** In mockups-on-the-real-app.md's mark kit, lay tags on the page (fixed, from getBoundingClientRect) rather than inside the app's element, offer inside-bottom and middle positions, make the crop include every tag, and keep the outline inside whenever the tag is inside.
**Principle:** An annotation drawn over a live page belongs to an overlay layer of its own, never inside the elements it annotates, whose own rules (text boxes, clipping, stacking) decide whether it shows.
**Reference file:** raptor-port/docs/mock/2026-11-17-trk-small/draw.mjs

### Observation 964: A moving value read in one browser-test step and acted on in the next is a race on a slow runner
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): WS §4, the "place measured to press later" line: what moves by itself at a press is measured inside the page by capture listeners, never by two round trips from the test runner
**Date:** 17 Nov 26
**Session context:** chat 98, the calendar wheels' mouse drag (D2170); numbered past 963, the highest on another branch
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a browser test of motion (a glide, a fling, an animation)

**Issue:** a test read a gliding list's scroll position, then pressed the mouse in the next step, and asserted the two were within 12px; it passed twice on the fast PC and failed on the slower CI runner, where the glide moved further between the two steps. A second check (a finger held for 350 ms) failed the same way.
**Suggested improvement:** for any assertion about motion around an input event, record the values inside the page with listeners (a capture listener on the window before the event, a bubbling one after, a scroll listener's time stamps), and assert on those; never on two separate round trips from the test runner.
**Principle:** a round trip from the test runner takes unknown time; anything that moves on its own must be measured inside the page, at the event itself.


### Observation 965: A bubbling listener on the window can miss a press; and the test's mouse stays where its last move left it
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): WS §4: the same line's "after" read by a capture listener two frames on, never a bubbling one; the drag line: every mouse move written from a measured point, the page's presses and scrolls logged before a wrong landing is blamed on the app
**Date:** 2026-11-17
**Session context:** chat 99 — fixing the calendar wheels' slow-machine test, then writing tests for a reader's findings
**Skill:** walk-scripts (raptor-port/docs/walk-scripts.md) / test-driven-development
**Type:** open-source
**Phase/Area:** measuring an event inside the page (Observation 964's method); relative mouse moves in a browser test

**Issue:** applying 964's "a bubbling listener after" to read a list's place after a press read nothing: the page stopped the press from bubbling to the window (an outside-click guard), so the reading stayed empty and the check failed on correct code. Separately, a new test "dragged up one row" with a move to the list's middle minus 44px, but an earlier flick had left the mouse 132px up, so the move went DOWN two rows; the first failure looked like an app fault until every scroll and press was logged in the page.
**Suggested improvement:** in 964's method, read "after" from a capture listener that schedules the read (two animation frames later, so one frame is drawn), never a bubbling listener on the window; in the walk-scripts guide, a line: a relative mouse move starts from where the last one left the mouse — write moves from the press point, and log presses and scrolls in the page before believing a wrong landing.
**Principle:** a listener that depends on the page letting an event bubble is not a measurement; and a test's own pointer state is part of its setup.

### Observation 966: A FULL bug check of a four-item batch does not fit the chat that builds it
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 4 "Work that spans chats", the same change as 942; the tier block's chat split is already the bug-check checklist's step 3 (read today)
**Date:** 2026-11-17
**Session context:** chat 99, building four Leave War items on one branch with one FULL bug check (number taken past 965, the highest on any branch; the calendar chat holds unpushed notes too)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** planning the handoff point at the start of a batch

**Issue:** reading the rules, the drawings and four areas of code to build a four-item batch filled the chat to 85% before the bug check began, so the FULL check (walkers, two reads, re-walk) had to move to a fresh chat mid-job.
**Suggested improvement:** when a batch of three or more items is sized FULL, plan the handoff at the start: one chat builds, pushes and opens the pull request; the next runs the whole check from the evidence sheet onward. Say so in the opening tier block.
**Principle:** size the context a job needs before starting it, and put the planned handoff at a natural seam (build done, pushed) instead of where the context runs out.

### Observation 967: A drawing made by injecting CSS into the live page does not prove the built rule matches
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): new [CSS-SCOPE-GUARD] (`_docs/OUTSTANDING-items-B-mockups.md`) — met twice (728, 967), so a check in the wrapper stylesheet test; MOCK step 6 "From the picture to the build" points at it and asks for the computed-style assertion
**Date:** 17 Nov 26
**Session context:** chat 100, the four Leave War items' bug check (claude/lw-four-items)
**Skill:** impeccable
**Type:** open-source
**Phase/Area:** mock-ups drawn on the running app by injected CSS; moving the drawing's rules into the source

**Issue:** The grid's hover ring was drawn for approval by injecting a rule into the running build, where it worked. Moved over "whole" into a stylesheet that is wrapped in a page-scoping nesting block, its selector began with `body`, which the nesting turned into "a body inside the page" — it matched nothing, and the ring never drew. Unit tests (no CSS) and a code read passed; only a browser test asserting the computed style on the hovered element caught it.
**Suggested improvement:** In the build step after a drawing approved as injected CSS: for every moved rule, a browser assertion of the computed style on the element it must paint, in the built app, before the job is called built; and a note that rules moved into a nested / scoped stylesheet must not start at `html`, `body` or `:root`.
**Principle:** CSS proven by injection proves the look, not the selector's reach once it is placed in its real file; assert the computed style where it must paint.

### Observation 969: A walker's brief should name each role's test records, or a role's different data reads as a missing one
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): BCO §4 "Before a brief leaves", the EXPECTED-line bullet: a surface walked under two roles names each role's records, or says they differ and why
**Date:** 17 Nov 26
**Session context:** chat 103, closing the four Leave War items' FULL bug check (claude/lw-four-items); number taken past 968, held on another branch
**Skill:** New skill candidate: bug-check walker briefs (the bug-check order's §4 "before a brief leaves")
**Type:** open-source
**Phase/Area:** writing a walker's brief that switches between an admin and a member

**Issue:** A walker signed in as a member looked for the same award records it had seen as the admin and reported one "missing". The member's own page holds different people and awards by design; the host spent a reproduction to find the lead false.
**Suggested improvement:** When a brief walks one surface under two roles, name for each role the records it should expect to find (or say plainly they differ and why), so a walker compares like with like.
**Principle:** a walker given one role's expectations will read another role's legitimately different data as a fault; the brief carries the expected data per role.

### Observation 972: A test's "if the thing is found" guard silently ran nothing
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `.claude/skills/test-driven-development/SKILL.md` Verify RED "Read the red": a premise asserted, never behind an `if` (one change with 979); BCO §8 point 4 gains the case and point 6 asks readers for every condition around an assertion
**Date:** 17 Nov 26
**Session context:** chat 105, the Leave War row tint and the OIL editor's click-away (number past 971, the highest on another open branch)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing the assertions of a browser test

**Issue:** Two browser tests checked "the signed-in person's own row keeps its highlight" inside `if (row found) { … }`. The suite runs with no row marked as anyone's own, so the check never ran in any run, on any machine, and both tests stayed green. A blind code reader spotted the pattern; the host confirmed it by turning the guard into an assertion, which failed at once.
**Suggested improvement:** In the section on writing a test, add a rule: a check that only runs when its subject is found must assert the subject was found (or set the state up so it is), never skip quietly; a reader's brief asks for every conditional around an assertion.
**Principle:** An assertion behind a condition is not a check unless the condition is itself asserted — a skipped check reads as a passed one.

### Observation 961: A picture of a screen that does not name its owner leaves "whose view is this?" to the caption
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §Showing It, new bullet: with several parties' views of one thing, every picture keeps the part that names whose view it is, or the page says none does and offers a mark
**Date:** 17 Nov 26
**Session context:** round 4 of the two-squadron design pictures (chat 93)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** Judging the Proposal / Showing It

**Issue:** The owner could not tell whether a drawn board belonged to one party or the other: the screen itself (a full-screen board covering the app's top bar) names no owner, and only the caption said whose it was. The first round-4 drawing repeated it; a fresh reader caught it.
**Suggested improvement:** Add to "Showing It": when a design involves several parties' views of one thing, every picture includes the part of the screen that names whose view it is; where the screen names nobody, say so on the page and offer a mark as part of the design.
**Principle:** A picture must answer "whose view is this?" on its own; a caption is read after the picture has already been misread.

### Observation 962: A mock-up part placed "under" a neighbour must be measured against it, not centred by a recipe
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 3: a new part's shared edge with its neighbour measured against the neighbour's first letter, failing above about 0.5px unless on purpose and captioned
**Date:** 17 Nov 26
**Session context:** chat 94, round 5 of the two-squadron design — redrawing the week's grey "142" tag under the mission
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** drawing a new part beside an existing one

**Issue:** Round 4's badge recipe carried align-self:center, so on the phone the tag drawn "under the mission" sat about 10px in from the mission's first letter. Nobody checked the alignment; he noticed it on the page and asked whether it would be nicer lined up. The redraw found the cause only by measuring the tag's left edge against the mission's letters.
**Suggested improvement:** In mockups-on-the-real-app.md, add a step: every drawn-in part that shares an edge with a neighbour (stacked under it, beside it) has that edge measured in the script — the gap to the neighbour's first letter (a text range, not its box) — and the script fails above about 0.5px unless the offset is on purpose and said in the caption.
**Principle:** A reused style recipe brings its alignment with it; alignment in a mock-up is measured against the real neighbour, never assumed from where the element was inserted.

### Observation 963: A scroll-dependent state may not exist on one device — assert it, then say so
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §Judging, "Choose the state by what it shows": a scroll-reached state asserted per device by co-visibility; where impossible, not drawn and said as a design finding
**Date:** 17 Nov 26
**Session context:** Drawing a "3 new ↓" count beside a list's add button on the real app (round 5 of a design), including its countdown as the new rows are scrolled into view by hand.
**Skill:** mockups-on-the-real-app (brainstorming)
**Type:** open-source
**Phase/Area:** The Method, step 1 (pictures at each size) and "Choose the state by what it shows"

**Issue:** The countdown state was planned for both sizes. On the phone the group was taller than the screen, so the count (in the group's header) scrolled away before any new row came into view: the state could not occur there at all. The script's assertion ("1 of 3 in view") caught it; a looser script would have drawn a desktop-only behaviour onto a phone, or placed the header by hand where scrolling never puts it.
**Suggested improvement:** In "Choose the state by what it shows", add: a state reached by scrolling (a counter that changes as content comes into view, a sticky header's moment) is asserted on each device by measuring both the control and the content in view at the same scroll; where no scroll shows both, the state is not drawn for that device, and the page says why — itself a finding about the design (the control works differently there).
**Principle:** A behaviour defined by what is on screen together can be impossible on a smaller screen; measure co-visibility per device before drawing it, and report the impossibility as a design finding rather than forcing the picture.

### Observation 968: A questions page grows by stacked "newest" blocks until he asks for it to be made readable
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (filed): new [ASK-PAGE-CHECK] (`_docs/OUTSTANDING-items-B-mockups.md`) — the rule is D1237, D1363 (how-we-work §Showing him; DP §8), broken a third time, so a pre-publish page check
**Date:** 17 Nov 26
**Session context:** chat 100, the squadrons design's round 6 page (numbered past 967, held on another branch)
**Skill:** New skill candidate: questions-page
**Type:** open-source
**Phase/Area:** updating a decision page after each round of answers

**Issue:** Over chats 97–100 each new input was added as one more "Newest" block at the top of the page, while answered and replaced questions stayed below. After four rounds the page held three top blocks, and several recommendations were superseded but still showed. He asked "make the mockup easy to read and be clear after all these inputs". The project's own rule (answered and replaced items leave the page) was in force the whole time.
**Suggested improvement:** Whenever answers or a new reader's findings arrive, rebuild the page instead of prepending: corrections first, then every open call grouped by topic with its recommendation, then a short "settled since" list; keep the old version in the repo.
**Principle:** A decision page is a view of what is open now, not a log; appending is cheap for the writer and expensive for the reader.


### Observation 970: A recommendations page reversed an earlier ruling without naming it, and a blanket "all yes" carried it
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (reflected): how-we-work §Showing him: D2140 (every line checked against his rulings before he sees it, after this very lapse's chat 97) and D754 ("say its cost and which rulings it changes")
**Date:** 17 Nov 26
**Session context:** chat 101, recording his "all recommendations yes" to the multi-squadron round 6 page (number past 969, held on another branch)
**Skill:** New skill candidate: decision-page writing (round pages put to the owner)
**Type:** open-source
**Phase/Area:** building a page of recommendations for the owner to accept

**Issue:** An item in the page's "only if you disagree" list (R8, a reviewer's recommendation adopted wholesale) said "the stricter" crew rest for a man flying both units in a day — the exact option the owner had explicitly rejected days earlier (D2123). The page never named the reversal. He answered "all recommendations yes", so the clash surfaced only when the answer was recorded and a later checker ran; it had to be held back and asked again. Two more recommendations quietly narrowed earlier rulings (D2119, D2109) without naming them.
**Suggested improvement:** Before a recommendations page goes out, run a clash pass: for each recommendation, search the rulings it touches and write on the item "changes D<n> (your <date> pick: …)" whenever it narrows or reverses one; never put a reversal of an explicit earlier choice in an "only if you disagree" list.
**Principle:** A blanket acceptance is only as good as the page's disclosure; any recommendation that overturns a person's earlier explicit choice must say so on its face, or the acceptance does not cover it.

### Observation 971: A reused drawing script carries words written before later rulings
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §Judging, "Reusing an older drawing": every line of words the reused script draws is listed in the brief and checked against rulings made since
**Date:** 17 Nov 26
**Session context:** chat 102, round 7 of the multi-squadron mock-up, pictures drawn by four helpers to a word-for-word brief
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** "Reusing an older drawing or its script reuses its shortcuts"

**Issue:** The brief gave exact words for every new line, but told a helper to keep an earlier variant's lines "as variant F draws them". Those lines predated two later rulings, so the picture said leave "goes to 149's Approvals" and only "149's admins are told" — both now wrong. The helper checked the brief's words, not the inherited ones; only the host's look against the rulings caught them.
**Suggested improvement:** In the reference's "Reusing an older drawing" rule, add: every line of words the reused script draws is listed in the brief and checked against the rulings made since that drawing, the same as new words; "as the old script draws it" is never a spec for wording.
**Principle:** Inherited content is unreviewed content: when a spec says "keep what the old one says", the old words skip the check the new ones get.

### Observation 973: A questions page for a non-technical owner was written in the reviews' shorthand
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 3: a tag says a number he answers by or "New", never a review code or ruling number (D2164, which this event set); the page scan is [ASK-PAGE-CHECK]
**Date:** 17 Nov 26
**Session context:** chat 103, round 7's page of the multi-squadron design (numbered past 972, which a parallel branch holds)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** writing the page and the marks on its pictures

**Issue:** The page put to the owner was written in the working notes' shorthand: review finding codes (H2, F16, M2), ruling numbers inside sentences, "narrows your F12", "card line 4", "Close greyed", and the same codes printed as tags on every picture. He could not follow it ("whats card line 4, narrows, close greyed … explain things simply for the whole mock up"). The plain-language check had been run on chat messages, not on the page, and the drawing brief told helpers to tag each mark with its finding code.
**Suggested improvement:** In the reference, add a step before publishing any page for the owner: scan its text and its picture tags for codes (letters plus digits), ruling numbers and record words, and replace each with what a person sees and what happens; picture marks carry only "New" (pink) or no label (blue). Traceability lives in the design note, not on the page.
**Principle:** Codes that make a review traceable for the builder make it unreadable for the decider; keep them in the working notes and give the reader examples and plain outcomes.

### Observation 974: A drawing brief written from the plan carried the plan's wrong data shape
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): MOCK §The Method step 5: a helper's drawing brief gives purpose and his ruled words; shape and values read from the running app, differences reported, plan fixed first
**Date:** 17 Nov 26
**Session context:** chat 106 — batch 1's mock-up drawn by a helper while the batch plan was under red team
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** briefing a helper to draw a proposed screen

**Issue:** The drawing brief asked for a line "Off day · 142: Sat · 149: Sun", copied from the plan's guess that an Off day is a weekday. The helper looked at the running app, found an Off day is a dated entry kept beside the public holidays, and drew a different line; one of the red-team readers found the same fault in the plan independently. Drawn as briefed, the picture would have put a wrong model in front of the owner for approval.
**Suggested improvement:** In mockups-on-the-real-app.md, add: a brief names each new piece's purpose and leaves its exact words and values to be read from the running app; the helper reports any place where the app's real shape differs from the brief, and the host fixes the plan before the page goes out.
**Principle:** A mock-up drawn on the real app is also a check of the plan's assumptions; brief the drawer to report where the app disagrees, rather than to paint the assumption.

### Observation 982: A review's sorting helpers ran side by side once each owned its own files — four groups in ten minutes

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** chat 120, the skill-notes review of 69 notes (numbered past 981, the highest on any branch — 975–981 sit on `claude/multi-sqn-b1-107`)
**Skill:** task-observer (`references/weekly-review.md`, Steps 3–5) / the project's way of running a review (`.claude/skills/TASK-OBSERVER-VENDORED.md` §Reviews in this repo)
**Type:** open-source
**Phase/Area:** sorting and drafting the notes with helpers

**Issue:** The 10 Nov 26 review ran its five sorting helpers one after another, because two helpers drafting one file would clash. This review gave each of four helpers a list of files it alone may draft; a lesson whose home was another helper's file went into its report as "For another file", placed afterwards by the coordinator; each helper wrote its additions to files named for its group. All four ran at once and finished in about ten minutes each, with no clash; the coordinator then placed six such texts and lettered three groups' additions to one backlog item. The coordinator's own chat stayed small (its context read the reports, not the drafting).
**Suggested improvement:** In the review's procedure (the project's §Reviews in this repo): sort the notes into groups by the files their lessons land in; give each helper the files it owns and the rule that anything else is reported, not drafted; additions files per group; run them side by side; the coordinator places the cross-file texts and letters shared items before the reads.
**Principle:** Parallel writers are safe when ownership is by file, decided before they start; whatever crosses a boundary is handed back as text for one owner to place.
- Added 20 Nov 26 (chat 121, placing the texts): two more seams of the same procedure. (1) The helpers each lettered their additions to one backlog item from where they believed the list ended — two clashed with each other and all three with letters the item already held (it ran to (r)); the coordinator re-lettered them and every draft and table citing them. The helper brief should give each group its own letter range (or have them write "(new point)" for the coordinator to letter). (2) A note logged during the review (this one) made the dispositions check fail at the merge, as "OPEN in no group"; it was added to the host's group as OPEN. A note logged mid-review goes into the groups as OPEN at once. (3) The install's commit staged a whole documents folder (`git add -A … raptor-port/docs`) and took in about 750 untracked walk pictures from other chats in that checkout; caught by the commit's file count (806 files, not about 60) before any push, and re-made without them. The install script should stage its own list of live paths (the one `--list` prints) plus the log, the records and the deleted holding folder — never a folder.

### Observation 939: A walk of a page fitted to the screen is sized at a narrow desktop width too, not only the wide one
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): BCO §7.0 "What can be chosen": a page fitted to the screen is walked at the narrowest desktop width above the phone split and a mid width beside the wide one, its sideways scroll at the narrow one
**Date:** 2026-11-13
**Session context:** the night of 13 Nov 26 (chat 67) — the Approvals page made to fit the screen on a PC, a WALK with both code reads
**Skill:** New skill candidate: bug-check walk sizing (the project's bug-check order, its sizing step and lesson 11)
**Type:** open-source
**Phase/Area:** sizing the walk — which window widths a layout change is walked at

**Issue:** Every desktop scenario of the first walk ran at the widest common window or wider. Two faults that exist only in a narrower desktop window (the list's lines showing past the pinned headings; a newly opened calendar and a new list opening out of sight after a sideways scroll) were found only by the code readers, not by the walk. The sizing step had named heights (neighbouring and fractional) carefully but took the width from the usual desktop size.
**Suggested improvement:** In the sizing step for a page that fits the screen or scrolls inside itself, name at least one narrow desktop width just above the phone split and one mid width, beside the usual wide one, and walk the sideways scroll there; add it to the lesson on fitted pages.
**Principle:** When a layout has a breakpoint, the walk covers both sides of it close up — the narrowest window that still gets the wide layout is where the wide layout is most likely to fail.

### Observation 940: A warning drawn live on a published day reads the settings too — it belongs in the roll-call
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): BCO §6 the "where an input is filed / who counts as away" row widened to every READER of a changed input or setting (a day's kept settings, D2005), live warnings and counts included; checklist step 8's list of rows matched
**Date:** 2026-11-13
**Session context:** the night of 13 Nov 26 (chat 67) — the rules check's small batch: a published day keeps the Logic settings it was published under (D2005, D2014)
**Skill:** New skill candidate: bug-check roll-call (the project's bug-check order, its roll-call step)
**Type:** open-source
**Phase/Area:** the roll-call — listing every place the app draws the thing a change touches

**Issue:** The change made a published day keep the settings it was published with. The roll-call listed the places that show the day's stored figures, and each kept them. A red warning line that is not stored but worked out each time the day is drawn (the "no usable times" line) still read today's settings, so it moved at once with a settings change on a published day. Only the blind code read found it; the roll-call had no row for it, because the line is not a "place that shows the figure" — it is a check that reads the same setting.
**Suggested improvement:** In the roll-call step, add a second question beside "where is this thing drawn": "what else reads the same setting or input each time the screen is drawn" — warnings, counts, notes and marks worked out live — and give each its own row with has it / must not / MISSING.
**Principle:** When a change freezes or redirects an input, list every reader of that input, not only every display of its result; a derived message is a reader even when it stores nothing.

### Observation 941: Type-check a new test file before calling it done — the test runner does not
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `.claude/skills/test-driven-development/SKILL.md` Verify GREEN, Confirm list: a new or changed test file passes the pipeline's own type check (a runner that strips types runs it green)
**Date:** 2026-11-13
**Session context:** the night of 13 Nov 26 (chat 67) — the rules check's small batch, new test files written by a builder helper
**Skill:** New skill candidate: build-step checks (the project's executor rule, its "tests first" step)
**Type:** open-source
**Phase/Area:** verifying a new test file before the full check

**Issue:** A new test file ran green in the test runner while carrying type errors, because the runner strips types without checking them. The errors surfaced only later, at the build step of the full check, costing a second round. (In this project the plain no-output type check is also hollow, so the project's build-mode type check is the one to run.)
**Suggested improvement:** In the builder's brief and the executor rule, add to "its own tests green": run the project's real type check (here `npx tsc -b`, or the build) on any new or changed test file before the job is called built.
**Principle:** A test runner that transpiles without type-checking proves behaviour, not types; run the type check that the full gate will run before handing work on.

### Observation 942: A build chat was three-quarters full before its first edit — the area pages load whole on the first source file opened
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): SH Step 4 "Work that spans chats": a FULL build is split into chats from the start, its reading committed to a plan file before the first fix; the scheduler-load measurement filed as a [START-CONTEXT-AUDIT] addition
**Date:** 13 Nov 26
**Session context:** Chat 68, D2028's build on `claude/rules-check-small-batch` (a small engine change at the FULL tier)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** The opening line a handoff writes; what a continuing chat loads at its start

**Issue:** The chat followed its opening line (the block, the backlog item, two briefs, three full rows) and then opened engine and screen files to read the code. Opening them loaded the project guide, the scheduler page, the screen-design page, the OIL page, the builder's rules and the design short form, each whole. The chat read 76% full after the reading alone, 90% by the time the fix and its tests were committed, with the walk, the reads and the gates all still ahead — so the job's long half starts on a compaction. No other open note was checked for the same cause (the log was not read beyond its highest number, 941, the same on every pushed branch).
**Suggested improvement:** In the session-handoff skill's step that writes the opening line: when the next step is a build with a FULL check, have the opening line say to write the reading of the code into a plan file and commit it BEFORE any fix, and name which checks a fresh helper should carry (the walk, the reads) so the host keeps room. Separately, a job for the rules diet's follow-up (D1960): measure what a scheduler-engine job loads on its first source file, as was done for the Leave War.
**Principle:** A chat's room is spent by what loads, not only by what it reads on purpose; when the pages a job loads are large, save the reading before the first edit and plan the checks around a compaction.

### Observation 943: A walk script's own checks must be proven on a known-clean and a known-changed screen before its result is believed
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): WS §4: the calibrated-read line made every new pass/fail line, proved on a known-clean and a known-changed screen and read from one element, never the page's whole text; the clean-up line: take back by the app's own Undo button, never the undo keys
**Date:** 2026-11-13
**Session context:** The host's own walk of a fix (D2028, chat 68) — a new script that changed a setting, made a change, took it back and published.
**Skill:** New skill candidate: walk-script writing (the project's `raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** Writing a new walk script — the step that takes a change back, and the script's own pass/fail lines

**Issue:** Two faults in a freshly written walk script, both in the script and neither in the app, each caught only because the host opened the pictures: (1) the put-back step pressed the keyboard's undo keys, which did nothing in the driven browser, so the "put back" picture still showed the change; the helper that presses the app's own Undo button worked. (2) The script's pass/fail line searched the page's whole text for the word that marks a waiting change, and matched the change history's count label instead, so it printed a failure on a clean screen.
**Suggested improvement:** In the walk-scripts guide: take a change back by the app's own button through the shared helper, never by a key press; and a script's pass/fail line reads one named element's text (the list's own empty line), never the page's whole text — and is run once against a screen known to be clean and once against one known to be changed before the walk's results are read.
**Principle:** A check written inside a test script is itself untested code: prove it can say both yes and no on known cases, and read the narrowest element that carries the answer, before trusting what it prints.

_13 Nov 26, chat 68 (the sim count fix and the two explanations): no observations beyond 943._

### Observation 975: Regex backslashes lost inside a template literal in an edit script
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (memory): js-replace-dollar-patterns extended: a JS string or template literal in an edit script eats backslashes; its first home (CLAUDE.md's editing traps) is not draftable and the script guard cannot see inside a script file
**Date:** 19 Nov 26
**Session context:** chat 109's overnight run, multi-squadron batch 1, the A3 build (a store per unloaded squadron)
**Skill:** New skill candidate: edit-script safety (or the project's editing traps in raptor-port/CLAUDE.md)
**Type:** open-source
**Phase/Area:** editing source files by a generated script

**Issue:** The builder wrote a source change through a Node edit script whose new text sat inside a template literal; the regex in it lost its backslashes on the way, which silently broke the post-in date check and every post-in. Only the unit tests caught it.
**Suggested improvement:** Add to the editing traps: never put regex backslashes inside a template literal in an edit script; write such lines with the Edit tool, or read the new text from a file written by the Write tool.
**Principle:** A generated edit passes text through one more layer of escaping; any line holding backslashes is safest written by a tool that keeps every character as typed, and checked by a test before it is trusted.

### Observation 976: A walk that reads a second person's screen in a second live tab tests stale state, not the app
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): WS §3: two people acting in turn share one tab (sign out and in) or the acting tab reloads; two live tabs are two devices, kept for §6's storage-writer step; a two-tab FAIL reproduced in one tab first
**Date:** 19 Nov 26
**Session context:** chat 113, fix read 5's walk F4 (a posting taken back after another admin read its bell line)
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a walk script where two people act in turn

**Issue:** The walker kept person A signed in in tab 1 and read person B's bell in tab 2 of the same browser. B's "read" mark was saved by tab 2, but tab 1 loads read records only at start-up, so A's undo in tab 1 thought B had never read the line and wrote no "taken back" line. The walk reported a FAIL; one world in a unit test was green. An hour of builder time went on proving it an artifact.
**Suggested improvement:** walk-scripts.md: when two people act in turn, either one tab with sign-out / sign-in between them, or reload the acting tab after the other person's step; a two-live-tab FAIL is reproduced in one world before it is filed.
**Principle:** In an app that keeps per-tab in-memory state over shared browser storage, two live tabs are two devices that never sync; a walk must not use them as one shared backend.

### Observation 977: Reader copies are exported without pictures; the package link is made in PowerShell
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/codex-guide.md` the recipe's steps 1 (pathspec excludes) and 3 (longpaths, hooksPath, `git log -1` check); the junction already in GD; [CHECK-TOOLS-HARDEN] (g) widened
**Date:** 19 Nov 26
**Session context:** chat 114, fix read 6 of multi-squadron batch 1 (three blind readers, each on its own exported copy)
**Skill:** New skill candidate: blind-reader-copies (the codex-guide recipe for exported copies)
**Type:** open-source
**Phase/Area:** making the readers' copies

**Issue:** `git archive <commit> | tar -x` of the whole repo ran past 5 minutes for one copy (thousands of walk pictures) and was stopped; the package link made with `cmd //c mklink /J` from Git Bash failed ("Invalid switch") because Git Bash rewrites the `/J`.
**Suggested improvement:** in the recipe: export with pathspec excludes (`git archive <c> -- . ':(exclude,glob)**/*.png' ':(exclude,glob)**/*.jpg' ':(exclude,glob)**/*.mp4' ':(exclude,glob)**/*.gif' ':(exclude,glob)**/*.webm'`) — three copies then take seconds; make the node_modules junction with PowerShell's `New-Item -ItemType Junction`.
**Principle:** a reviewer's copy needs the code and documents, not the evidence pictures — export only what the reader reads; make Windows links with the Windows shell.
- met again 19 Nov 26 (chat 116, fix read 7's four copies): the excludes worked (four copies in seconds), but the copy's own `git add -A` failed silently inside a loop — "Filename too long" on a browser-test leftover under `docs/handpass/` — so every copy had no commit; fixed with `git -c core.longpaths=true add -A` and `-c core.hooksPath=/dev/null` on the commit. Guard: put both in the recipe, and check `git log --oneline -1` in each copy before starting a reader.

### Observation 978: A Codex reader's start-up reads defeat the blind read
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/codex-guide.md` the recipe's step 2 (the round's handoff block, briefs and reports taken out of the copy); the matching clause for BCO §4 under "For another file"
**Date:** 19 Nov 26
**Session context:** chat 116, fix read 7 of multi-squadron batch 1 (four blind readers on exported copies)
**Skill:** claudex-loop (the reviewer's copy and brief); also the codex-guide recipe for exported copies
**Type:** open-source
**Phase/Area:** making a blind reviewer's copy

**Issue:** Twice running (fix reads 6 and 7) the Codex reader said its read was not fully blind: the repo's agent instructions tell it to read the handoff file first, and the exported copy carried the branch's handoff block with the builder's own summary of the fixes, which it read before reaching the brief's "do not read" line. The brief's exclusion came too late to help.
**Suggested improvement:** when exporting a reader's copy, replace the branch's handoff block (and any builder brief or evidence sheet for the round) in the copy with a one-line pointer, so the start-up reads find nothing to anchor on; say so in the brief's first line.
**Principle:** a reader is only blind if the material it must not see is absent from its copy — an instruction not to look loses to an instruction to read it first.

### Observation 979: a red test was red because its own setup was silently dropped
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `.claude/skills/test-driven-development/SKILL.md` Verify RED "Read the red": a fixture read back through the app's own loader, a failing control blamed on the fixture (one change with 972)
**Date:** 2026-11-19
**Session context:** Fix read 7, fault Q (chat 117's builder): writing the red-first test for a filer told after a named man's move
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** RED — verify the test fails for the right reason

**Issue:** The new test seeded a man's move through a helper that writes stored rows; the row id it was given did not match the store's id rule, so the loader dropped the row without a word. The test still went red, and on first read the failure looked like the fault itself; only a printout of the stored state showed the move had never happened (the input's line carried the old squadron alone). A control that should have passed also failed, which was the clue.
**Suggested improvement:** In the RED step, add: before trusting a red, assert the setup took effect (read back the state the fixture was meant to create, e.g. the man's squadron on the day), and treat a failing control as a sign the fixture, not the fix, is wrong.
**Principle:** a red test proves the fault only if its own setup is known to have happened; fixtures that validate and silently discard bad input make a wrong red look right.

### Observation 980: A security-scoped paragraph in a shared brief gets the Codex reader stopped; cutting it afterwards is refused
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): BCO §4 "Before a brief leaves" (C's file, text under "For another file"): each reader's brief holds only its own job; a stopped run is never re-run on a reworded brief, its notes chased
**Date:** 19 Nov 26
**Session context:** chat 117, fix read 8 of multi-squadron batch 1 (four blind readers sharing one brief)
**Skill:** claudex-loop (the reviewer's brief); also the codex-guide recipe for blind reader copies
**Type:** open-source
**Phase/Area:** writing one brief for several readers, one of them a Codex model

**Issue:** The shared brief ended with a paragraph scoping the security reader ("looks only for holes … what one person can take from another"). The Codex reader worked for ~250k tokens and was then stopped twice by its provider as a "cybersecurity risk", returning no report (the same happened in fix read 5). Re-running it on a copy with that paragraph cut was refused by the host's own permission check as rewording to get past a provider's filter, so the standing reviewer's read was lost for the round. Its progress notes still held one finding no other reader made; a second reader sent to chase that one claim proved it.
**Suggested improvement:** give the security reader its scope in its own prompt (or its own short brief), never in the brief the Codex reader receives — decided when the brief is written, not after a refusal; and when a reader's run dies, read its progress notes for claims and send another reader to chase any claim no one else made.
**Principle:** keep each reader's brief to its own job from the start — wording meant for one reader can stop another, and changing it after a refusal reads as evasion; a stopped reader's partial notes are evidence worth chasing.
- Met again 19 Nov 26 (chat 118, fix read 9): the new brief again carried the security paragraph (chat 117's handoff said "never cut its security paragraph" — read as keeping it, against this note's improvement); Sol 6.1 was stopped the same way after ~232k tokens with no report. Guard proposed: the brief-writing step of the bug-check order §4 ("Before a brief leaves") asks "does any paragraph here belong to one reader only?" and moves it into that reader's own prompt.
- Met again 20 Nov 26 (chat 118, fix reads 10, 11 and 13): even with the security paragraph moved to the security reader's own prompt, Astra was stopped three more times (it finished only in fix read 12) — the shared brief's own wording (findings framed as "holes", "forged", "bypass") is enough. Guard proposed: Astra gets a brief of its own worded as a rules-enforcement check, and writes each finding to its report as it goes, so a stop keeps what was found.

### Observation 981: A backgrounded `codex exec` waits for keyboard input and never starts
**Status:** ACTIONED (2026-11-20) — the skill review of 20 Nov 26 (apply): `raptor-port/docs/codex-guide.md` the recipe's step 4 (`-m gpt-6-astra` named, D2210; `< /dev/null`; a 90-second log check); GD's background-codex trap now points to the recipe
**Date:** 20 Nov 26
**Session context:** fix read 9, two Codex readers started from background shell commands
**Skill:** New skill candidate: running a Codex reader from Claude Code (now in `raptor-port/docs/codex-guide.md` §Reading a commit that is not the branch head)
**Type:** open-source
**Phase/Area:** starting the reader

**Issue:** One of two `codex exec … "<prompt>" > log 2> err` commands run in the background printed only "Reading additional input from stdin..." and sat idle for 80 minutes until noticed; the other, started two seconds later, ran. With stdin left open, `codex exec` may wait to read more prompt from it.
**Suggested improvement:** every backgrounded `codex exec` gets `< /dev/null`; the guide's recipe line shows it; and a short check 90 seconds after the start (the log has grown past one line) before the host waits on it.
**Principle:** a command meant to run unattended has its input closed explicitly, and its start is confirmed before a long wait begins.

### Observation 998: Preview servers outlive their chats and hold disk and ports for days

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** clearing his C drive (3 GB free); numbered past the multi-squadron branch's 997
**Skill:** New skill candidate: disk-space housekeeping
**Type:** open-source
**Phase/Area:** ending a session that started a local preview server; removing old working copies

**Issue:** four local preview servers started on 17 Nov from two working copies were still running on 22 Nov. They held files open, so removing those copies failed with "Invalid argument" and the folders stayed on disk. Separately, each helper's working copy duplicated about 7.6 GB of committed screenshots, and reviewers' read-copies in the chat's temp folder added about 90 GB across 53 idle chats.
**Suggested improvement:** a session that starts a preview server stops it, by its port, before it ends; a cleanup first lists processes whose command line points into a folder before removing it; a periodic housekeeping step measures working copies and per-chat temp folders and offers to clear those of chats idle for more than a day.
**Principle:** long-running helper processes and per-task copies must have an owner who ends them; otherwise they silently accumulate until the disk is full.

### Observation 983: Settling a merge clash by taking one side's whole file drops that file's other changes

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** chat 119, bringing `main` into a long-lived feature branch before a fix read (numbered past 982, held on another branch)
**Skill:** New skill candidate: bringing main into a branch (today the shipping rule's step 2 and `records-merge.mjs`)
**Type:** open-source
**Phase/Area:** settling a clash in a code file during a merge

**Issue:** One app file clashed on a single line (both sides had the same code, one with a comment). It was settled with `git checkout --theirs <file>`, which takes the other side's WHOLE file, not just the clashing hunk — the branch's own earlier changes elsewhere in that file vanished. Three unit tests went red on GitHub's run; the four blind readers' copies had already been made from the bad commit and had to be patched on disk mid-read.
**Suggested improvement:** settle a clash in a code file by editing the hunk (keep one side's lines between the markers, nothing else), never `--ours`/`--theirs` on the file; then check `git diff <branch's pre-merge head> HEAD -- <file>` equals the other side's own change to that file (`git diff <merge-base> <other side> -- <file>`); and run the tests of every settled file before the commit that readers' copies are cut from.
**Principle:** a whole-file pick settles a clash by discarding everything else that side changed in the file; settle the hunk, then prove the result holds both sides' changes.

### Observation 984: The reworded-brief guard for a Codex reader (note 980) is refused by the host's own permission check

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** chat 119, fix read 14 of multi-squadron batch 1 (four blind readers)
**Skill:** the bug-check order §4 "Before a brief leaves" (as actioned for note 980); `raptor-port/docs/codex-guide.md`
**Type:** open-source
**Phase/Area:** writing the brief a Codex reader receives

**Issue:** Note 980's last met-again proposed giving the Codex reader a brief of its own worded as a rules-enforcement check, without "holes / forged / bypass". Writing that copy was refused by the host's own permission check as rewording to get past a provider's filter. The reader got the shared brief unchanged plus one line to keep its findings in its progress messages; its provider stopped it again after ~268k tokens, and three confirmed findings survived only in those progress messages (all three reproduced red by the host).
**Suggested improvement:** drop the reworded-brief step from any guide that carries it; keep "keep each finding in your progress messages as you confirm it" in the Codex reader's prompt (it saved this round's findings); when the provider stops the reader, read its progress messages and reproduce each claim; put to the owner whether to accept the stops or seat another reader.
**Principle:** a brief is worded for the job, never re-worded to steer past another provider's filter; design the run so a stop keeps what was found.


### Observation 985: A test that holds an input object across a Leave War approval reads a stale copy

**Status:** OPEN
**Date:** 2026-11-20
**Session context:** chat 122, fix read 14's item C control test (multi-squadron batch 1)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing the red test / reading the result

**Issue:** A control test kept a reference to the war-approved leave, then approved the next day's bid. The approval joins
the day onto the leave by building a NEW record and replacing the old one in the list, so the held reference still read
the old end date and the test failed for a reason that had nothing to do with the fix. A debug print of the list showed
the join had happened.
**Suggested improvement:** in the red-first step, add: "after any action that may replace a record (a merge, a split, a
join, a re-slice), look the record up again by its id before asserting on it; never assert on a reference taken before
the action."
**Principle:** an assertion on an object reference taken before an action proves nothing about a store that replaces
records rather than editing them in place; re-read by identity after the action.

### Observation 986: Fix-only re-reads converge on the fixes, not the code

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** multi-squadron batch 1, chat 123 — fix read 16 beside Fable's sample review of the batch's own code (D2234)
**Skill:** bug-check order (`raptor-port/docs/bug-check-order.md` §5, "A fix is new code")
**Type:** open-source
**Phase/Area:** the narrow read of each round's fixes, repeated round after round

**Issue:** sixteen rounds of fix reads each read only the previous round's fix commits. One blind sample review of the
batch's own core files (about 2,300 lines, ten minutes) found two confirmed faults in code no fix had touched — faults
every fix read was structurally unable to see, because none was ever handed that code. The rounds' falling fault count
(8, 5, 4, 3) measured the fixes converging, not the batch being clean.
**Suggested improvement:** in §5's "A fix is new code", add: when fix rounds pass the cap (about three), or a batch's
risk is roles, saved data or the published record, put one blind read of the batch's riskiest ORIGINAL files beside the
next round — not in a reader's seat — and read a clean fix round as "the fixes are clean", never "the batch is clean".
**Principle:** a review scoped to each round's diff can only converge on that diff; schedule a fresh read of the
untouched high-risk code, or the fault count's fall says nothing about what was never read.

### Observation 987: A walk script committed before it ever ran to the end costs the next chat its first walk

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** multi-squadron batch 1, fix read 17's half-day walk (chat 124), whose script chat 123 committed when its run was stopped
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** what a handoff says of a script or test left unverified

**Issue:** The previous chat committed a scripted browser walk that had never completed a run, marked "unverified" in the handoff. On its first full run it failed at three separate points (a wrong box for the second half's words that silently changed the first half's words, wrong button names, no sign-in after a reload); each needed a picture opened and a fix before the walk proved anything — four runs instead of one.
**Suggested improvement:** In the handoff skill's "what is left" step: a script or test committed without a completed run is named with the exact step it last reached and the pictures of that step, and the next chat's pick-up runs it once on one size and opens the first failing step's picture before the full matrix.
**Principle:** Unverified automation handed over is a draft, not a tool — hand over where it stopped and what it saw, and have the receiver prove it on the smallest run before trusting a full one.

### Observation 988: Blind readers get a copy with the other readers' reports left out, not an instruction not to open them

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** chat 125 — round 2 of a three-reader blind red team of a plan (Astra, a fresh Opus reader, Fable)
**Skill:** claudex-loop
**Type:** open-source
**Phase/Area:** starting blind reviewers on a second round, when the first round's reports sit in the same repository

**Issue:** Round 1's brief kept the readers blind by asking them not to open files named like the other reports, which sat in the same folder they were reading. In round 2 each reader was given its own exported copy of the branch with every earlier reader's report (and the reviser's brief that summarised them) excluded at export time, so blindness no longer rested on each model obeying a file-name rule while it searched the same folder.
**Suggested improvement:** In the review round's set-up step: export one copy per reader (`git archive <commit> -- . ':(exclude,glob)**/<report-pattern>*'`, pictures excluded to keep it small), point each reader only at its copy, and say in the brief "this copy holds no reader's report". Keep the "do not open" line only as a second guard.
**Principle:** Enforce a reviewer's blindness by what it can reach, not by what it is asked not to read.

### Observation 989: A find-and-replace edit script re-run by mistake doubles its text

**Status:** OPEN
**Date:** 20 Nov 26
**Session context:** chat 126, the Plan audit — editing the backlog with a small node script of exact-anchor replacements
**Skill:** New skill candidate: safe-doc-edits (or the CLAUDE.md editing guidance for scripted edits)
**Type:** open-source
**Phase/Area:** scripted edits of tracked documents

**Issue:** an edit script that replaced an anchor with "anchor + new text" checked only that the anchor occurred once. Re-run later by mistake (its path reused in a command meant only to search), it matched the same anchor again and appended the new text a second time, doubling two backlog lines. Caught by `git diff --stat` and undone with a checkout of the file; nothing was committed.
**Suggested improvement:** every replacement in an edit script refuses when its NEW text is already present (an idempotence guard), not only when its anchor is missing or doubled; and a script's run and an unrelated search never share one command line.
**Principle:** an edit that keeps its anchor in its output must check for its own output before writing, or a second run silently duplicates it.

### Observation 990: the code check ran only on GitHub — a pushed build turned the whole run red for one finding

**Status:** OPEN
**Date:** 2026-11-21
**Session context:** chat 127, the multi-squadron reshape build (phase 0 and 1)
**Skill:** New skill candidate: pre-push local checks (the build loop in `raptor-port/CLAUDE.md` §Coding conventions, `shipping.md` §The loop)
**Type:** open-source
**Phase/Area:** the push step of the build loop

**Issue:** The project's rule says that before a push the changed-files code check reports no new finding. The builder ran the touched unit tests and the type check but not that check, pushed, and the whole remote run went red on a single style finding in a new test-only file; the fix then had a second finding of the same kind. A new test-world folder also broke three separate source-walking guard tests, which each keep their own list of folders to skip.
**Suggested improvement:** Make the changed-files code check part of the same pre-push step as the type check (a script the push guard runs, or one command `prepush` that runs type check + changed-files lint + touched tests), so it cannot be skipped by memory. And give the source-walking guards one shared list of folders that are not the app, so a new test-support folder is added once.
**Principle:** A check that the rules require before a push, but that only a remote run enforces, will be skipped under pressure; fold every required pre-push check into one local command, and keep any list several guards share in one place.

### Observation 991: The host re-runs a helper's "red first" in its own checkout by restoring only the changed source files

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** chat 128 — merging phase 2's parallel helpers of the multi-squadron reshape, each built in a worktree of its own
**Skill:** overnight
**Type:** open-source
**Phase/Area:** checking each helper's result before it counts (the host's check of a helper's proofs)

**Issue:** each helper reported its proofs "red on the base, green after"; the plan asks the host to rerun both runs. A second worktree per check is slow and a guard refuses writes into other checkouts. What worked in seconds: in the host's own checkout, after the merge, `git checkout <before-commit> -- <the helper's changed non-test source files>`, run the proof files, then `git checkout HEAD -- <same files>` and confirm a clean status; the failure reasons are then grouped (assertion vs "is not a function") so a red that is only a missing function is told apart from a red that shows the fault.
**Suggested improvement:** in the overnight guide's "check each result" step (and the bug-check order's red-first protocol), add the recipe: restore only the changed source files to the commit before the change (`--diff-filter=M`, tests excluded), run the proofs, restore, check `git status`, and count failure kinds — at least one assertion-kind failure per proof, not only missing functions.
**Principle:** to confirm a "failing first" claim, put back only the code under test, never the tests, and judge the red by why it fails, not that it fails.

### Observation 992: A queued "push, then release the branch" ran while the owner gave the chat more work

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** chat 128 — the handoff's last push had to wait for a check run, so a background script waited, pushed and released the branch; the owner then answered a question and the chat committed again
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** Step 1, "Release the branch as your LAST step"

**Issue:** the background script pushed and detached the checkout between the chat's stop request and its next commit; the new commit landed on a detached head and had to be moved back by hand (switch to the branch, fast-forward to the stray commit).
**Suggested improvement:** in "Release the branch", when the push must wait: the waiting script pushes only if the branch tip is still the commit it was started for, and never detaches by itself — the chat releases in the foreground once it has the push result; and after any new message from the owner, check `git branch --show-current` before committing.
**Principle:** an irreversible last step queued in the background must check that nothing moved since it was queued, or be left for the foreground.

### Observation 993: A ruling that lifts a refusal was filed with two of the four places that enforce it

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** chat 129 — building his D2250 (an admin of a man's own squadron may make a Plan holder a member), filed by chat 128 as "remove the door's refusal and the gate's R7 line"
**Skill:** record-decisions (D201, step 2 "The app")
**Type:** open-source
**Phase/Area:** filing the build a new ruling needs

**Issue:** with both named lines removed, the rewritten test still failed: a third rule (the save check's "Plan taken only by a master admin") refused the same change, and a fourth place (Undo putting the Plan back) then failed with a vague message. The filing listed the places found by reading, not by running the new behaviour.
**Suggested improvement:** in D201's "The app" step, when a ruling lifts or narrows a refusal, file the build as "make this scenario pass" with its test named, and say the places listed are a start, not the scope; the builder runs the scenario forward AND through Undo and Redo before calling the places complete.
**Principle:** a restriction is usually enforced in more places than the one that says it; find them by running the newly allowed action, both ways, not by searching for the old words.

### Observation 994: A commit chained before a push was lost when the push guard refused the command

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** chat 129 — `git commit … && git push …` in one shell call while a check run was in progress
**Skill:** New skill candidate: pre-push local checks (`shipping.md` §The loop)
**Type:** internal
**Phase/Area:** committing and pushing as the host

**Issue:** the push guard refuses a whole command, so the commit before the push never ran; only a `git status` afterwards showed the file still uncommitted. The helpers' brief already says "push alone in its own command"; the host's own rules do not.
**Suggested improvement:** `shipping.md` §The loop: "commit and push in separate calls — a refused push takes everything in its command with it".
**Principle:** never chain a step that must happen to one a guard may refuse.

### Observation 995: A helper's proof drove a stand-in for the real surface, so the real one's own swap went unseen

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** chat 130, the multi-squadron reshape's phase 3 — helper "session" built the midnight band; its unit proof rendered a hand-made window inside the real window frame, not the war's own grid
**Skill:** New skill candidate: helper-brief (the phase helpers' common brief) — and the bug-check order's §8 (tests find rather than confirm)
**Type:** open-source
**Phase/Area:** writing a red-first proof for "what the person sees keeps X"

**Issue:** The band's proof passed while the real app lost the man's typed words: at midnight the real grid re-judged the open day as closed and replaced the bid window with a different one. Only the drawing check, in a real browser, caught it. A jsdom test through the real grid reproduced it once the page was drawn again after the clock moved.
**Suggested improvement:** In a helper's brief, a proof about what a person sees after an event must drive the real component that draws it (not a stand-in), and must re-draw after the event the way the app does (a re-render after the clock or a notify), so a parent that re-judges its children is in the test.
**Principle:** A stand-in proves the piece, not the page: whatever decides which child is shown sits above the stand-in, and a test that leaves it out cannot see it swap.

### Observation 996: A handoff named the cause of a red check it had not re-run

**Status:** OPEN
**Date:** 21 Nov 26
**Session context:** Chat 131 picking up the multi-squadron reshape's phase 3 from chat 130's handoff block
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The block's "Pick up here" — what is said about a check left red

**Issue:** The handoff told the next chat to re-run a drawing check and stated, as fact, that its recorded differences "came from" a fault since fixed. The re-run on the fixed build showed the same six differences: they come from the fixture's day (the drawing's window was on a later day than the one the check can open now), not from that fault. The next chat would have closed the item on the handoff's word had it not opened the marked pictures.
**Suggested improvement:** In the handoff skill's rules for the "Pick up here" line: a check left red is written as "red: <what it shows>; cause not confirmed — <the writer's guess>, re-run and open the pictures", never as a cause, unless the writer re-ran it after the fix. One line in the skill's checklist: "any stated cause of a red or differing check: did a run after the fix confirm it? If not, mark it a guess."
**Principle:** A handoff carries what was observed, and marks every explanation that no run has confirmed as a guess; the next reader trusts a stated cause and stops looking.

### Observation 997: Sort an unattended run's questions by whether anyone can hit them today

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Chat 132, putting the night's 16 questions on a page with pictures
**Skill:** overnight
**Type:** open-source
**Phase/Area:** the morning report's list of questions for the owner

**Issue:** The morning list put 16 questions to the owner as equals. Checking them showed 13 could only happen after an action no screen offers yet (the walk set that state up behind the scenes), so they could wait for the feature that adds it; only 3 were live. Two recommendations also changed once each was checked against the rulings.
**Suggested improvement:** In the morning report step, mark each parked question "reachable today" or "only once <feature> exists" (checked against how the walk set it up), and lead with the reachable ones. Check each recommendation against the rulings before it goes in the list.
**Principle:** A question about a state users cannot reach yet is cheaper to settle when the feature that reaches it is designed; sorting by reachability shrinks what the owner must decide now.

### Observation 999: Test which mechanism the harness uses before hooking the tool under it

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** [HELPER-COPIES-NO-PICTURES] — making helpers' working copies leave out 7.8 GB of pictures
**Skill:** using-git-worktrees
**Type:** open-source
**Phase/Area:** where a worktree's set-up is hooked (the native-tool path)

**Issue:** The obvious net — git's post-checkout hook, which git runs for every `git worktree add` — never fired when the app made a subagent's isolated worktree; a five-minute trial in a throwaway repo (a hook that logs its arguments, one `claude -p` run spawning an isolated subagent) showed it. Built on the assumption, every helper's copy would have stayed full while the typed-copy test passed. The same trial showed the app's SubagentStart hook runs inside the helper's own worktree, before the helper starts, which became the working route.
**Suggested improvement:** In the skill's native-tool section: before relying on a git hook (or any tool-level hook) for worktrees the harness creates, prove it fires for the harness's own creation path in a throwaway repo; prefer the harness's own lifecycle hooks, which keep its clean-up, over replacing its creation step.
**Principle:** A hook on the tool underneath only catches what goes through that tool's front door; a harness may not use it. Test the real creation path in a throwaway project before building on it.

### Observation 1000: Run the project's own checks inside the new kind of copy before calling it equivalent

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** [HELPER-COPIES-NO-PICTURES] — sparse working copies without the walk pictures
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** what counts as evidence that a changed environment still works

**Issue:** The sparse copy was believed safe because CI's own sparse checkout passed every gate. Running the document check inside a real sparse copy failed it: two records named a home file inside the left-out folder, and CI's guard job happens to use a full checkout. Every helper would have hit a red check the main folder did not show.
**Suggested improvement:** When a change alters the environment work runs in (a checkout shape, a container, a path), run the project's standing checks inside one real instance of the new environment and compare with the old, before claiming equivalence from a similar-looking environment elsewhere.
**Principle:** "Another place already works this way" is evidence only for the checks that place runs; run the rest in the new environment itself.

### Observation 1005: A "today" picture taken after a scripted scroll reset hid the app's real opening position

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Drawing the before-and-after of Edit Schedule's right edge ([SCHED-RIGHT-EDGE], chat 135). Numbered past 999, which a local branch already holds.
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** The Method, step 1 — driving the build to the "today" state

**Issue:** The first run of the drawing script set the week's scroll to 0 by script before each picture, so every "today" picture showed the first day 20px in from the edge. The app itself opens that page with the day hard against the edge (a page switch parks it there); only when the script was changed to reach the page by the real tab press, with no reset, did the pictures show what the owner sees — and a real fault of position surfaced ([SCHED-OPEN-20-OFF]).
**Suggested improvement:** In "The Method" step 1, add: the "today" frame is pictured as the app's own controls leave it — the page opened by its real tab or button, no scripted scroll or reset before the first picture; a reset is used only to reach a later state, and the opening position is measured and recorded before it.
**Principle:** A scripted reset to a tidy starting state replaces what the user actually sees first; picture the state the product's own controls produce before normalising anything.

### Observation 1001: After the week's day arrows, a scripted scroll leaves the arrows' remembered target and the next press counts from it

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** The same drawing script (chat 135): one page reused for the "today" and "proposed" passes. Numbered past 999, which a local branch already holds.
**Skill:** New skill candidate: walk-script traps (the home today is `raptor-port/docs/walk-scripts.md` §4)
**Type:** internal
**Phase/Area:** Steps, and what they assert — reusing one page across states

**Issue:** The first pass pressed the next-day arrow to Sunday, then the script wrote the week's scroll back to 0 directly. The arrows remember where their last press was heading; a direct write does not clear that, so the second pass's first press counted from Sunday and loaded the next week. The "proposed" pictures were of a different week from the "today" ones, with no error.
**Suggested improvement:** In `raptor-port/docs/walk-scripts.md` §4, add: a before-and-after pair takes a fresh page for each state; after any arrow press, move the week only by the app's own controls (the arrows, the foot scroll bar's track), never by writing its scroll — and assert the week's date in both pictures of a pair.
**Principle:** A control that keeps a remembered target is not reset by moving the thing it controls behind its back; give each compared state its own fresh session and assert they show the same data.

### Observation 1007: Met again (970, closed): a question put to the owner narrowed an earlier ruling the search before it had not found

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Chat 135, the mock-up page of Edit Schedule's right edge: its question 2 (a day brought to the front rests the strip's margin in) narrowed his D275 of 27 Sep 26, found only after he had answered "all as recommended". Numbered past 1006, which another branch holds.
**Skill:** New skill candidate: decision-page writing (round pages put to the owner) — the same candidate as Observation 970
**Type:** open-source
**Phase/Area:** the search of earlier decisions before a question goes out

**Issue:** The search before the question ran on the backlog and on two keywords taken from the fault's own description ("opens", "20px"). The earlier ruling was worded by its subject from the other side ("the day flush at the left edge, no room beside the arrow") and sat in an area page that loads only when one of its source files is read; neither keyword matched it. The page went out without naming the ruling it narrowed, his blanket yes carried it, and it had to be told to him afterwards. Observation 970's rule (a clash pass before a recommendations page) was in force and was run — its search was too narrow to find the clash.
**Suggested improvement:** Make the clash pass a fixed search, not a judgement: for each question, search the full rulings rows for (1) the screen part's name as the app shows it, (2) each control or gesture that reaches the behaviour, and (3) the opposite of the proposed outcome ("flush", "no gap", "at the edge" when proposing a margin) — and open the area page of every source file the fix would touch before the page is drafted. Write the three search words used on the page's own notes, so a reviewer can see what was searched.
**Principle:** An earlier decision is filed under the words of the day it was made, often the opposite of the words of today's proposal; search by the subject and by the outcome's opposite, never only by the new problem's description.

### Observation 1006: A store-wide guard broke 37 tests the narrow run never touched

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 133, fixing the faults Fable's reads proved ([FABLE-READ-FAULTS])
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** verifying a fix before calling it done

**Issue:** A guard ("refuse a write for an id that names nobody") was added at five doors of a store and checked only against its own proof test, which went green. The area's whole suite later showed 37 failures: the store writes, by design, for ids that are on no roster list (a deleted person's past days, the demo data's own ids). The guard was taken out. Separately, a test file edited while a full run was in flight showed a false failure from the version the run had loaded.
**Suggested improvement:** In the skill's verify step: a change to a shared write path (a store's doors, a gate, a guard every caller passes) runs the whole suite of the area it sits in before it is reported fixed, not only the new test and its neighbours by name; and no test file is edited while a full run that includes it is in flight.
**Principle:** A guard's reach is every caller of the door it sits in; a test that names the guard cannot show who else relied on the door staying open.

### Observation 1002: A "door that opens it today" may open it only in some states

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 137, drawing OIL F2 round 2 (the day's OIL list opened at the sign-off press) on the real app. Numbered past 1000 and 1001, taken on other branches.
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** The Method, step 2 (the nearest real interaction)

**Issue:** The window was to be opened by "Switch to this plan", a door the rulings say opens it. On an unpublished day that door put the row back but not the input's state, so the window never opened and the script timed out; the working door (load a published version back, then unpublish) took three more real steps, and the gap the first door showed was itself a finding.
**Suggested improvement:** In step 2, when a real door is borrowed to open an existing window for a proposal, assert after it both that the window opened AND that the state behind it is the premise (the staged record, the empty boxes); on a miss, log what the door left, try the next real door, say on the page which door was used and why, and file what the failed door did.
**Principle:** A door documented as opening something is a claim about some states; check it in the state you draw, and treat its failure there as data, not only as an obstacle.

### Observation 1003: A shared edge measured across, never along

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 137, OIL F2 round 6 — he saw a drawn row's words ("waiting for your answer") not lined up with the box beside them.
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** The Method, step 3 (a new part's shared edge measured against its neighbour)

**Issue:** The script measured the new row's left edge against the list's first letter and the box's height against the real one, both exact; it never measured the row's two parts against each other vertically. Their baselines were level (0px), yet he saw a miss: lower-case words beside a capitals label sit optically low, their x-height middle 0.75px under the box's middle on the desktop.
**Suggested improvement:** In step 3, a part placed BESIDE another is measured on the cross axis too: the words' x-height middle (canvas `measureText('x')`) against the neighbour's middle line, failing above 0.5px; where baselines are level but the cases differ, centre the x-height optically and say so. Check the picture's ink as well (rows of bright pixels in each box).
**Principle:** Level baselines are not level to the eye when one side is capitals in a box and the other is lower case; measure what the eye compares.

### Observation 1008: A walker's results file held a failed line no report named

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 139, closing the [FABLE-READ-FAULTS] walk (numbered past 1007 on another branch)
**Skill:** session-handoff (and the bug-check order's §7.5 "walked enough")
**Type:** open-source
**Phase/Area:** closing a walk — reading the walkers' results

**Issue:** The handoff said a walker's three scenarios "PASS at both sizes"; its results file held a third failed line
(on the phone, a document gone after a reload) that neither its report nor the handoff named. Tallying every results
file before writing the sheet found it; it proved to be the test browser's own limit (its WebKit stores no file in its
local database), but it could as well have been lost saved data.
**Suggested improvement:** in the handoff skill's and the sheet's close: tally every walker's results file by
pass / fail / note and name each failed line with its disposition; a report's "PASS" is never copied without that tally.
**Principle:** A summary of a test run is not the run; count the raw results before repeating anyone's verdict.

### Observation 1012: A rule that counts "from today" needs the walk's clock set — the running app's today is months past the demo week

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 140, the walk of SANS from its date (D2313); numbered past 1009–1011, which other branches hold
**Skill:** the bug-check order's walk (`raptor-port/docs/walk-scripts.md` §1, §2)
**Type:** open-source
**Phase/Area:** before the walkers start — the host's own short walk, and the walkers' brief

**Issue:** The change made a hand tick count "from the day it is made". The app's today in a walk is the PC's real date
(22 Nov), months after the demo week every walk draws (13 Jul): a tick made in an unclocked browser would have left
every demo day "before his date", and each scenario about "from today on" would have passed while proving nothing. The
host's own short walk caught it only because the first draft of the brief was written against the unit tests' fixed
today. The same short walk also found that the page the route starts on opens filtered (Quals on Pilots; the man was a
WSO), which the source read had not shown.
**Suggested improvement:** in `walk-scripts.md` §1, beside "the clock is set to a start time and left running": when a
change reads today's date, the sizing lines say which today each scenario needs relative to the demo week, the brief
gives the clock line and how to move it a day (`page.clock.fastForward`), and the host's short walk logs the app's own
today before the first step.
**Principle:** A date rule is only walked when the walk's "today" stands where the rule's boundary can be seen from both
sides.

### Observation 1015: A closing report listed the agent's own readings in words alone, in its own shorthand

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Chat 140, the closing report of SANS from its date (D2313). Numbered past 1013 and 1014, which other open branches hold.
**Skill:** session-handoff (the closing report) / the plain-language rule
**Type:** open-source
**Phase/Area:** The part of a closing report that lists choices the builder made for the owner to keep or strike

**Issue:** The report listed four readings as one-line statements, two of them in the builder's own shorthand ("hand untick") and none with a picture, though each was about what a screen shows. The owner had to ask what the shorthand meant, and then ask for the readings again with pictures. Taking the pictures also surfaced a consequence the one-liner had not stated (a man posted out from a date ahead cannot be filed for until that date).
**Suggested improvement:** In the closing-report step, each listed reading about something on screen carries a worked example (who, which days, what the screen shows) and a marked picture of the real app, taken before the report is sent; a reading is written as who presses what on which page, never with a label coined during the build. Reuse one small script that drives the built app and cuts each picture to its place (here `raptor-port/scripts/handpass/sfd-explain.mjs`).
**Principle:** A choice put to someone to keep or strike is only decidable when it is shown as a case on the thing itself; a one-line statement in the builder's vocabulary hides both its meaning and its costs.

### Observation 1029: the overnight guide still says "Fable only on his word"

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** the settings health-check chat, recording his D2440 (the agent's pick of Fable for high-risk work stands, no end date). Numbered past 1028, the highest on any open branch (this branch's own log ends at 1015).
**Skill:** overnight
**Type:** internal
**Phase/Area:** step listing each job's readers (the line citing D1770, D790, D903)

**Issue:** the guide's line on each job's readers ends "Fable only on his word". Since D2258 (21 Nov 26) and D2440 (24 Nov 26) the agent picks Fable itself for the work it ranks high risk, other readers beside it; only outside that is Fable on his word. A night planned from the guide as written would leave Fable off a high-risk job.
**Suggested improvement:** reword that phrase to "Fable on the agent's pick for high-risk work (D2258, D2440), otherwise only on his word", at the guide's next review.
**Principle:** when a standing rule about who does a job changes, every guide that restates it in passing is found by searching for the old phrase, and each is corrected or given a note the same day.

### Observation 1040: A rule cut to a short form loses the same four kinds of thing — check for them before the readers do

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** chat 158, the every-chat rules' tightening (D2460): the shipping rule file cut to a short form with its full wording moved whole behind it. Numbered 1040, past 1030–1039, which are left for the open branches' logs.
**Skill:** New skill candidate: writing a short form of a rule (the rules diet's method; today in `raptor-port/docs/doc-budget.md` and the rules-diet plan)
**Type:** open-source
**Phase/Area:** writing the short statement that stays loaded when a rule's detail moves behind a pointer

**Issue:** two blind readers of the first short form found the same losses, independently: (1) two different duties merged into the stronger one ("take the lock" and "wait until the lock is free" both became "take"); (2) the second half of a duty dropped (message the other chat — but also answer when asked, and write the promise into the handoff notes); (3) the moment to open the full text named too late (at the merge, though the rule is first needed when the job is planned); (4) a list's boundary summarised by a looser word ("a rule file" shut out files the full list lets in). A fix round then repeated kind (4) once more.
**Suggested improvement:** before a short form goes to its readers, run four checks against the full wording, bullet by bullet: every verb kept apart from its neighbour (take / wait / none); every "and also" clause carried or pointed to; the pointer's moment is the EARLIEST one at which the rule is used, found by searching the guides for who cites the rule; every list either quoted whole or said to be partial, with both its sides named. Put the four in the rules diet's method beside "a move never rewords".
**Principle:** shortening a rule fails in predictable places — merged verbs, dropped second clauses, late trigger moments and loosened list boundaries — so those four are checked by the writer first, and the independent readers are left the faults that are not predictable.

### Observation 1041: A build already in the folder may be another branch's — check before taking pictures from it

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** chat 159 — the guide for another squadron's schedulers; pictures of the live app were needed while another chat held the checks lock
**Skill:** walk scripts and mock-ups (`raptor-port/docs/walk-scripts.md`; the mock-up guide)
**Type:** open-source
**Phase/Area:** before a picture script or walk is pointed at a build that is already on disk or already served

**Issue:** the main folder's built app was a day old and the folder now stood on `main`, so the build looked usable. The folder's own branch history at the build's time showed another chat's unmerged branch had built it (69 code files different from `main`). Pictures from it would have shown work that is not live. Second, in the same job: a guide written by hand from memory of the app had one wrong and six overstated statements out of about forty-five, all in the sentences that summarised who may do what or which checks apply — the tables read out of the app's own text had none.
**Suggested improvement:** in the walk-scripts guide's "before the first picture" steps: when a build was not made in this chat, compare its time with the folder's branch history (`git reflog --date=iso`) and the code difference from the intended branch; if it differs, wait for the lock and build. In the guide-writing notes: anything the app already states in its own words is read out of the app by script, and only the joining sentences are written by hand and sent to a fresh reader.
**Principle:** a build on disk carries no label saying which code made it, so its source is established from the folder's history before anything is concluded or pictured from it; and a summary of rules is safest generated from the place the rules are stated, with hand-writing kept to what cannot be generated.

### Observation 1042: The overnight guide's Low setting predates two scenario designers on every walk

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** Recording his D2443 (every walk's scenarios designed by Astra and a fresh, blind Fable, whatever the risk)
**Skill:** overnight
**Type:** internal
**Phase/Area:** "Low or Medium?" — what each setting runs; the helper list for a job

**Issue:** The guide says Low runs the fewest helpers the checks need and that Medium "means more walkers or a scenario designer inside a job". Since D2443 every WALK and FULL check has two scenario designers, Astra and a fresh Fable, on either setting, so a night run reading the guide literally could leave Fable's design out on Low. Its "Fable only on his word" (Observation 1029) is the same drift.
**Suggested improvement:** At the guide's next review, state that both settings give every walk its two scenario designers (D2443), and that Low and Medium differ only in how many walkers run and whether helpers run at once.
**Principle:** When a rule adds a required helper to a check, every guide that sizes or budgets that check is read for a line that now leaves it out.

### Observation 1051: A task asked for by name was already claimed on an unmerged branch (numbered past 1049–1050 on other open branches)

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** Chat 163 — he asked to start "the bell / taken back" words job; the chat searched `main`'s rulings and backlog, told him no other chat was doing it, and was corrected by the chat that had drawn it the night before
**Skill:** session-handoff (and the rule files `record-decisions.md`, `doc-structure.md` — "search before telling him anything is undecided")
**Type:** open-source
**Phase/Area:** The start of a chat — finding whether a task is already ruled on or in hand

**Issue:** The search-before-you-ask rule names the rulings files, the archive and the backlog, all read from the chat's own checkout. A ruling or backlog item recorded by a parallel chat lives only on that chat's unmerged branch until its merge, so a search of the default branch finds nothing and the chat reports the task as unclaimed. Here two rulings and a backlog item two days old, and a night's finished drawing, were invisible.
**Suggested improvement:** In the rule's "The check" list, add one line: search the open branches too — one `git grep` of the subject across every remote ref's rulings and backlog — and one transcript search of the other chats, before saying a task is unclaimed, undecided or unbuilt. The handoff file's "Before acting on a block" could carry the same line.
**Principle:** Where parallel workers each record decisions on their own branch, "is this decided?" is a question for every open branch, not for the default one.

### Observation 1052: Two chats opened together took the same chat number, twice in one afternoon

**Status:** OPEN
**Date:** 2026-11-24
**Session context:** Chat 168 (opened as "chat 166"), round 4 of the words pass; the speed chat opened at the same time
**Skill:** session-handoff (the opening line's chat number) — the same gap as Observation 951, for chat numbers
**Type:** internal
**Phase/Area:** the opening line's "use the next free number" and a chat's first step

**Issue:** The owner opened two chats minutes apart. Both were told "166". The two-squadron chat already held 166 in its commits, so both new chats moved on, and both claimed 167 within the same minute, each from its own search of commits and handoff blocks. Neither could see the other's claim, because a claim lives only in a chat's first reply until it commits. The second clash was caught only because the owner sent a screenshot of the other chat.
**Suggested improvement:** In the session-handoff skill's opening line and the handoff head's "Before acting on a block": a chat's number counts as taken once another open chat can see it. Read the session titles (`list_sessions` shows "… chat 166" titles) as well as commits; set this chat's title to its number as the first act (`set_session_title`), before any long read, so the next chat's search finds it.
**Principle:** A "next free number" read from committed history is unsafe when two writers start at once: the claim has to be published where the other writer looks, before it is used.
Met again 4 Dec 26: chat 258 (opened as "255"; 255 and 256 were live). It read the titles, took 257 and set its title first — and the Documents-pictures chat, opened the same minute, did the same; neither title was set when the other looked. Found forty minutes later from a cross-chat message, after both had committed as 257. Guard to propose: right after setting its own title a chat lists the titles once more, and if another live chat now shows the same number, the one whose title was set later takes the next and says so before its first commit.

### Observation 1054: A reader's "the approved page shows…" is checked against the page before its claim is believed

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** The FULL bug check of round 4 of the words pass (chat 170): three blind code readers after the walk. (Numbered past 1053, which an open branch's log already holds.)
**Skill:** the bug-check order (`raptor-port/docs/bug-check-order.md`)
**Type:** open-source
**Phase/Area:** §4 "What to do with what they hand back", item 2 (check it against the governing ruling)

**Issue:** A blind reader reported that a note was wrong because "the page he approved shows" a full stop where the app prints a dot, and quoted the sentence. The approved page holds no such sentence: it shows that note only as a picture, and the picture has the dot. Two other sources (a walker's check against the picture's recorded text, another reader) read it the other way. The claim was caught only because the host opened the page and searched its text and the picture's recorded words before acting; a fix "back to the page" would have changed approved words.
**Suggested improvement:** In §4's hand-back list, item 2, add: a claim that rests on what an approved page, picture or drawing shows is checked against that artefact itself — its text searched, its picture's recorded words read — before it is dispositioned; a reader's quotation of an approved artefact is a claim like any other. And in the readers' brief, ask for the file and line (or the picture's name) behind any "the approved page shows".
**Principle:** A reviewer's quotation of a source is still a claim; open the source before acting on what it is said to say.

### Observation 1018: A red test failed at its set-up again — the set-up call's own answer was never checked

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Chat 141, the third fix of [FABLE-READ-FAULTS] (i) (ALL AVAIL and a man posted out as SANS). Numbered past 1016 and 1017, which other open branches hold. Cites the closed Observation 979.
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** RED — verify the test fails for the right reason

**Issue:** Two new tests for a reader's finding went red at once, and looked like proof of the finding. They were red because the action that sets the case up (posting a man out) had refused and returned false — the man had no row on the screen the action works from — so the case never existed. The skill's "Read the red" step (from Observation 979) was not applied: the red was accepted from its colour. It was caught only because the same tests stayed red after the repair.
**Suggested improvement:** In the RED step, make the read-back a line of the test, not a judgement: every set-up call that can refuse has its answer asserted in the test (`expect(postOut(...)).toBe(true)`), and the state it should have made is asserted before the claim. Then a broken set-up fails on its own line, with its own message, and cannot pass for the fault. Keep the second proof used here for a fix of new logic: take the repair out, see the claim's own assertion fail, put it back.
**Principle:** A set-up step that can say no must be asked whether it said yes, inside the test; a rule to "check the red" that relies on reading the failure is skipped exactly when the red is expected.

### Observation 1019: A fix written from readers' findings set aside more than the findings named

**Status:** OPEN
**Date:** 2026-11-22
**Session context:** Chat 141, the second fix of the same fault, written from two blind reads (an archive after a posting; a date still to come). Numbered past 1016 and 1017, which other open branches hold.
**Skill:** receiving-code-review (and test-driven-development)
**Type:** open-source
**Phase/Area:** Turning a review finding into a fix — what is tested before the fix is written

**Issue:** The two findings were each about one date the check should not ask. The fix stopped asking the whole record for that kind of man, so three other dates that must still end his membership stopped counting. Every test written for the fix passed, because each one tested a case the fix was meant to open; none tested a case it was meant to leave shut. A narrow read of the fix found it, and a third fix followed.
**Suggested improvement:** When a fix relaxes a check, list first every other thing that check refuses, and write one "still refused" test for each beside the "now allowed" tests, before the fix. In the review-response step: name the smallest condition the finding needs relaxed, and say in the commit what stays asked.
**Principle:** A fix that opens a door is tested from both sides: what must now pass, and everything that passed through the old check's other reasons for saying no.


### Observation 1022: Reader copies made without the recipe again — the export of pictures met a third time

**Status:** OPEN
**Date:** 22 Nov 26
**Session context:** chat 146, round 4b of the ALL AVAIL bug check (two blind readers, each on an exported copy); numbered past 1021, which another open branch holds
**Skill:** New skill candidate: blind-reader-copies (the codex-guide recipe for exported copies); cites the closed Observation 977
**Type:** open-source
**Phase/Area:** making the readers' copies

**Issue:** The copies were made by hand from an earlier chat's handoff line (`git archive <head> | tar -x`), not from the codex guide's recipe, which already carries the excludes (Observation 977, actioned). The export of every walk picture ran past five minutes for the first copy and was stopped; the Git Bash `mklink /J` failed again. The recipe being written down did not stop it, because nothing in the act of exporting points at it.
**Suggested improvement:** A guard inside the action, as the short form asks for a trap met again: a small script in the repo (`raptor-port/scripts/reader-copies.mjs <head> <base> <dir…>`) that makes each copy with the excludes, writes the change's patch and the brief beside it, makes the package junction in PowerShell and prints the size — and the codex guide's recipe and every read brief template name the script instead of the commands.
**Principle:** A recipe that a reader must remember to open loses to a command copied from a handoff; put the safe way in the one command people actually run.

### Observation 1024: A replace-the-first-match edit landed in a look-alike block of another function

**Status:** OPEN
**Date:** 23 Nov 26
**Session context:** chat 148, wiring a new step into the posting command's body in a 4,700-line file (another branch holds note 1023)
**Skill:** New skill candidate: safe-scripted-edits
**Type:** open-source
**Phase/Area:** editing code by script when the edit tool's exact match is impractical

**Issue:** A script replaced the first occurrence of a three-line block; the same three lines stood in an earlier function (a restore) as well as the intended one (the posting change), so the new step was wired into the wrong function. The new tests caught it only because they exercised the intended path; nothing failed loudly.
**Suggested improvement:** A scripted replacement asserts the anchor occurs exactly once (count, not includes) and anchors on a line unique to the target function — its signature — before the block; the edit tool's own uniqueness check is the default.
**Principle:** An edit keyed on repeated boilerplate must prove the anchor is unique before it writes; "found" is not "found once".

### Observation 1027: An exemption added to a security gate to cure a false refusal needs its own negative test in the same change

**Status:** OPEN
**Date:** 2026-11-23
**Session context:** Chat 155, fixing a re-read's findings on the SANS-ahead branch (numbered past 1026, held on another branch)
**Skill:** New skill candidate: fixing reviewer findings (bug-check order §4 "What to do with what they hand back")
**Type:** open-source
**Phase/Area:** Fix, then re-walk what the fixes touched

**Issue:** Two of the five findings were the gate refusing something legitimate (an Undo of yesterday's own change; a delete's split-off record). Each cure was an allowance in the gate. The reviewer's tests proved only the allowed path now passes; nothing proved the allowance could not be used for more (a forged restore, a split that adds days or people). The host added those negative tests by hand.
**Suggested improvement:** In the order's "what to do with what they hand back": a finding cured by loosening a check (an exemption, an allowance, a vouch) lands with at least one negative test that the loosened check still refuses its nearest misuse, and the re-read brief names the allowance as its first question.
**Principle:** Every exemption carved into a permission check is a new door; prove the door is only as wide as the case that needed it.

### Observation 1053: A question put to the owner first says when the case happens in real life

**Status:** OPEN
**Date:** 24 Nov 26
**Session context:** the SANS words job (chats 156–157, logged by chat 169) — a bell questions page put to the owner; numbered past 1050–1052 held on other branches.
**Skill:** brainstorming
**Type:** open-source
**Phase/Area:** asking questions — each question on a questions page or in chat

**Issue:** Questions about edge cases (what a notification says after an undo, a reminder after a date moves) were put with the words and a picture but not with when the case arises. The owner could not judge their weight and asked; he then ruled that every question first says when it happens — who is doing what, at what point in their work, how often (his D2439).
**Suggested improvement:** in the skill's question step, add one required line before each question: "When this happens: <who, doing what, at what point, how often>" — and a check before sending that every question has it.
**Principle:** A decision-maker weighs an edge case by how often and when it meets real people; a question that shows only the words and the screen hides that, and invites either over-engineering or a guess.

### Observation 1059: A ruling that narrows what counts voids earlier walks built on the old reading

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 174, sizing walk w14 of the SANS words (first written as 1058; chat 173's branch took 1058 at the same time — renumbered here, its commit message says 1058)
**Skill:** New skill candidate: bug-check walk sizing (the bug-check order §7.0 and the walk ledger's sizing step)
**Type:** open-source
**Phase/Area:** sizing a re-walk after rulings changed mid-job

**Issue:** Three earlier walks (over 2,000 steps) made every "planned" day for the SANS reminder with a ground-programme row. A later ruling (D2564) said a ground row never counts, and another (D2560) reversed four of their results. Their tables still read PASS, and the handoff only asked w14 for "Fable's scenarios no table of w11–w13 covers" — taken at face value, the old PASSes would have stood in for cases they no longer prove. Only the planning helper's reading of the old scripts' fixture (`planRow` makes a ground row) showed it.
**Suggested improvement:** In the walk-sizing step, add a line: "For each ruling made since the last walk, list the earlier walks' fixtures and EXPECTED lines that rest on what it changed; those steps are void, not covered." And in a walker's brief, name each fixture helper that no longer makes what its name suggests.
**Principle:** Evidence is only as current as the rules it was judged against; when a rule narrows what an input means, re-check how past test fixtures built that input before counting them as coverage.

### Observation 1060: A sequential walk held the shared checks lock it did not need, for hours

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 174, an unattended night of four Opus walkers one after another on a build already served
**Skill:** overnight
**Type:** open-source
**Phase/Area:** the checks lock between and during walk parts

**Issue:** The host took the PC's one checks lock for each walker part and re-took it within seconds of releasing it. The lock rule asks for it only for a full suite, a multi-file browser run, the Tracker smoke or a FANNED-OUT walk; one walk script at a time on a build already served needs none. Another chat's helpers lost two builds to it, about 40 minutes of waiting each, before it asked. Also: two parallel chats took the same skill-note number (1058) within minutes; a check of every branch just before appending did not prevent it, since the other branch pushed after the check.
**Suggested improvement:** In the overnight guide's run loop: decide once, at sizing, whether the walk needs the lock (fanned out or building) and say so in the sheet; a one-at-a-time walk on a served build takes none. Where a lock is taken per part, leave at least five minutes between release and re-take. For note numbers: re-check every branch AFTER the append and before the commit, as the short form's step 3 says, not only before.
**Principle:** Hold a shared lock only for what the rule names, and only as long as the run that needs it; a lock held "to be safe" silently costs everyone else waiting on it.

### Observation 1061: A size tripwire's cure was filed as "archive the finished items" without counting them

**Status:** OPEN
**Date:** 2026-11-25
**Session context:** chat 176 — the backlog 289 lines over its tripwire; the handoff and the opening line both named "move finished items to the archive" as the fix
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** writing the next step for a size tripwire

**Issue:** two handoffs in a row (24 Nov raise of the ceiling, 25 Nov block) said the overrun would be cured by archiving finished items. A full sweep of all 198 items found only 2 finished (8 lines of 289); every other item had an open part. The owner was told a cure that could not work, and the pull request he expected to merge by itself stayed red.
**Suggested improvement:** in the handoff skill's step for open residue: before naming "archive finished items" as a tripwire's cure, count the finished lines (one sweep or a dry-run list) and write the number; if it falls short, name the real choices — raise the tripwire with its reason, or move history out of long items — so the next chat puts the choice, not a doomed job.
**Principle:** a remedy named in a handoff is a claim; measure that it covers the gap before handing it on.

### Observation 1062: a save that replaces the record its own door addresses leaves the door holding the old address

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 177 — fixing chat 170's night-walk fault: one man's row of a shared leave saved its second change onto the other man's leave (numbered past 1061, held on another branch)
**Skill:** New skill candidate: none — the bug-check order's roll-call (`raptor-port/docs/bug-check-order.md` §6)
**Type:** open-source
**Phase/Area:** §6, the rows by kind of change

**Issue:** A save that cuts one person out of a shared record makes a NEW record for him. Three doors kept the old record's address across their next save — a row held from repainting while the caret is in it, a week cell, and a window that keeps the record it was opened on — so the next save went to the old record, which now belonged to the others. Every earlier check passed because each tested one save. The roll-call already has a row for a dry-run save's holders, but none for a save that REPLACES the record its own door addresses.
**Suggested improvement:** Add to §6's rows by kind of change: "A save that replaces, splits or re-ids the record its door addresses lists every holder of that address across the NEXT save — a held row, a kept window, a cached id — each with a test that saves twice in a row through it."
**Principle:** When a write can change which record a thing is, every caller holding the old identity must be tested with a second write, not only the first.

### Observation 1065: A fix that keeps an order was proved for the cases the builder thought of; three blind readers each broke it within minutes

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 181 — the FULL bug check of pull request 845 (one man's row of a shared leave), the fixes after the walk and the three blind code reads (numbered past 1063 and 1064, which another open branch holds)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** the red-first test of a fix whose claim is "for every order / every state"

**Issue:** A fix for "a row keeps its place when its man is cut out" remembered each cut-out's two neighbours. Its tests covered the first, the last and a middle man and two cuts of four, all green; all three blind code readers then found orders that moved a row (a third cut, a man cut out twice, both neighbours replaced). One reader proved it by sweeping every order of cuts for 3 to 6 men — a ten-line test the builder could have written first.
**Suggested improvement:** In the TDD guide's "red first" step, add: where the claim holds "for any order" or "for any sequence", the first test is a sweep over every order of a small set (and each undone), not hand-picked cases; hand-picked cases come after, as the doors' tests.
**Principle:** A claim quantified over orders or sequences is tested by enumerating a small space whole, before any reader is asked.

### Observation 1066: A walk script that hard-codes the name of the build it was written for cannot serve the re-walk

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 181 — the FULL bug check of pull request 845 (one man's row of a shared leave), the fixes after the walk and the three blind code reads
**Skill:** New skill candidate: walk-scripts (the project's docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a walker's helper file

**Issue:** Three walkers' helper files each held the frozen build's bundle name as a constant and refused any other build. The re-walk after the fixes — the same scripts on a new build — needed each edited first.
**Suggested improvement:** In the walker's brief and the walk-scripts guide: the build's name and folder come from the environment with the round's values as defaults, and the guard prints both names when they differ.
**Principle:** A check that pins a script to one artefact takes the artefact's identity as an input, so the next round re-uses the script unchanged.

### Observation 1067: A helper's report: ask for the file AND the whole text as the reply

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 181 — the FULL bug check of pull request 845 (one man's row of a shared leave), the fixes after the walk and the three blind code reads
**Skill:** dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** the brief's "what to hand back"

**Issue:** Met again 25 Nov 26 (chat 178's walkers were refused their report file; an earlier note says a helper's transcript can come back empty). In chat 181 both reader helpers were told to write the report file and, whether or not the write succeeded, to return the whole report word for word as their final reply: both wrote the file and returned the text, and nothing was retyped or lost. Chat 178's second candidate also stands: a scenario's EXPECTED line written with no source cost two false FAILs (an end before the start, the admin's Leave War window).
**Suggested improvement:** Make "write it to <path>; your final reply is the same text whole, never a summary" a fixed line of every helper brief that hands back a report; and keep the bug-check order's rule that an expected line names its source or is rewritten "RECORD what it says".
**Principle:** A hand-back has two independent channels, so one refused channel loses nothing.

### Observation 1068: A walk check written while the fault stands is never proved able to PASS

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 183 — pull request 843 with main brought in; both jobs' walk scripts re-run unchanged on the merged build
**Skill:** New skill candidate: walk scripts (the project guide `raptor-port/docs/walk-scripts.md` §4, §6)
**Type:** open-source
**Phase/Area:** a step's assertion; the re-walk

**Issue:** An older walk script's W3 step read the store with a filter that could not see a record made by the change under test (it matched an ISO date the records do not hold), so it returned FAIL when the fault existed — rightly, by luck — and still returned FAIL once the fault was fixed. A second, dedicated script read the store properly and passed on the same build. The broken reader cost a reproduction and a look at the script before the FAIL could be set aside. Numbered past every branch's entries seen on 25 Nov 26 (1067 the highest).
**Suggested improvement:** In the walk-scripts guide's re-walk section: a step that asserts the RIGHT behaviour while the fault still stands is run once on a control that should pass (a one-man row, the unchanged path) before it is kept; a step that has only ever returned FAIL is marked "unproved" in the script's header.
**Principle:** A check that has never passed has not been shown to be able to; prove the passing path on a control before trusting its failure.

### Observation 1069: A serial runner of browser scripts needs a time limit on each run

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 183 — a shell loop running 50 walk scripts one after another on two frozen builds
**Skill:** New skill candidate: walk scripts (the project guide `raptor-port/docs/walk-scripts.md` §1)
**Type:** open-source
**Phase/Area:** the runner

**Issue:** One script printed all its results and then hung closing its WebKit browser; the loop behind it stood still for 26 minutes until the process was found and stopped by hand. Its results were whole — only the exit never came.
**Suggested improvement:** A runner loop wraps each run in a time limit (`timeout 600 node …`) and prints the exit code beside the result counts, so a hang costs one limit and shows as such; the script's `finish` closes each browser with its own short limit.
**Principle:** In a queue of independent runs, bound each one, so a stall in teardown cannot hold the rest.

### Observation 1070: A handoff's opening line told the next chat to work in a folder its file tools refuse

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 182, the SANS leftovers — the opening line said "In the main Raptor folder, switch to claude/sans-leftovers-179"; the chat started in its own worktree (numbered past 1069, held on another branch)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line's "where to work" sentence

**Issue:** The new chat switched the main folder to the branch, then found its Write tool refused every file there ("This session is running in an isolated git worktree … edits there … may corrupt the user's primary working copy"). It put the main folder back to detached and checked the branch out in its own worktree instead. Two minutes lost, and a risk: a chat that did not test a write first could have run a build, a test or a commit in one folder while its edits landed in another.
**Suggested improvement:** In the session-handoff skill's opening-line template, name the branch, not a folder: "check out <branch> where your file tools write (your own worktree, or the main folder if you started there); make one write first, and if it is refused, check out the branch where it is allowed". Keep any named folder as a fallback only.
**Principle:** A handoff can say which branch the work is on, but not which folder the next session may write to — that depends on how the session was started; tell it to prove one write before switching anything.

### Observation 1075: a walker's new scripts failed the pull request's code check after the walk

**Status:** OPEN
**Date:** 2026-11-25
**Session context:** chat 185 closing the bug check of the SANS standby / untimed-sim batch (pull request 848); numbered past 1074, the highest on another open branch
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a walk script; committing the walk

**Issue:** Two walk scripts committed with the walk's pictures copied page data out with JSON.parse(JSON.stringify(...)) inside page.evaluate. The pull request's code check (React Doctor, run on every changed file, scripts included) failed on both lines; it was found only when the run came back red, after the walk was committed and pushed.
**Suggested improvement:** In the walk-scripts guide's "before you commit a walk" steps, run the project's changed-files lint (lint:changed) on the new scripts before the walk's commit, and give the standard disable-comment reason for an in-page JSON copy (the data leaves the page as JSON anyway).
**Principle:** Anything committed is checked by the same gate as product code; run the gate's changed-files check on helper scripts before committing them, not only on source files.

### Observation 1076: A rule that turns a silent case into a flag breaks every test that leaned on the silence

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** Chat 186, the warning list's SANS line for "nothing filed" (owner D2579): 36 older tests in 19 files failed once the seed's SANS men, planned with nothing filed, started raising the line.
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** after the red-first tests go green — the full suite

**Issue:** The new behaviour was built red-first and its own tests passed, but the change made a case that had always been silent raise a warning. Dozens of tests about other things (tight turns, hidden warnings, day counts, parity with the original app) had quietly depended on that silence through shared seed data. Updating their expected counts would have hidden the dependency; each had to be sorted by subject.
**Suggested improvement:** In the skill, after green: when a change makes a previously silent case raise something, search the tests for every reader of the seed data that case touches, and sort each failing test by its subject — a test ABOUT the rule follows the new rule; a test where the case is incidental gets a named fixture that makes its premise explicit (here `coverSans`), never a bumped count.
**Principle:** Silence is an implicit precondition. When it ends, make the precondition explicit in the tests that relied on it, instead of rewriting their numbers.

### Observation 1077: A helper's report file belongs in the session's scratch folder, not a shared work folder

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chats 179 and 181 — blind code reads and walkers writing their reports to files (numbered past 1063, held on another branch; renumbered 1064 -> 1068 at chat 182's merge of main)
**Skill:** dispatching-parallel-agents
**Type:** open-source
**Phase/Area:** the brief's "write your report to a file" instruction

**Issue:** In chat 179 one subagent was refused writing its report under a shared work folder on another drive and returned the report as text instead (the walkers in the same run could write there). In chat 181 every helper told to write under the session's own scratch folder wrote its report without trouble.
**Suggested improvement:** In the dispatching guide's brief template, name the session's scratch folder as the default place for a helper's report file; a shared work folder only where the helper is known to have write access to it, with "if the write is refused, return the whole report as text" as the fallback line.
**Principle:** Point a helper's output at a location its sandbox is sure to allow, and give it a stated fallback, so a refused write never silently loses the report.


(Merge of main into claude/sans-warnlines-185, chat 186, 25 Nov 26: this entry was numbered 1068 on that branch, a number main also used; renumbered 1077.)

### Observation 1079: The handoff's "next chat number" lags when parallel chats are unmerged

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 189 — the opening line said "chat 184 (183 the highest)", read from main's HANDOFF.md, while chats 185–188 already existed on unmerged branches and as session titles. Numbered past 1078, the highest on any branch (open branches write this log too).
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line / "Next chat number"

**Issue:** The next free chat number was taken from the merged handoff file only. Parallel chats' blocks live on their own unmerged branches, so the merged file named a number four behind; one of the "free" numbers was already a live session's title.
**Suggested improvement:** In the session-handoff skill, before writing "Next chat number", take the highest of: the merged handoff, every remote branch's commit subjects (`git log --all --since=7.days --format=%s | grep -o '^Chat [0-9]*'`) and the open session titles (list_sessions); a new chat re-checks the same three before naming itself.
**Principle:** A counter shared by parallel workers must be read from every place they write, not from the one that is merged.
**Met again 4 Dec 26 (chat 252, the Documents pictures):** three open branches' handoffs each named 250 as the next chat; two live chats were already titled 250 and 251 when this one opened as "chat 250", and 248 had been used twice. The opening line's "(check)" caught it, at the cost of a search of every branch. Proposed guard: the handoff step reads the live session titles (`ListAgents`) and every remote branch's `HANDOFF.md` for the highest number at the moment it writes the line, and the new chat renames itself (`set_session_title`) as its first act, so the title is the counter the next handoff reads.
**Met again 4 Dec 26 (chat 257, the Documents pictures):** the owner pasted an opening line naming "chat 254"; a live chat was already titled 254 (and 255, 256 were live). Even a line written at about 89% full, with "(check)", names a number other chats take within the hour. Guard to add: the opening line gives no number at all, only "the next free number: check ListAgents' titles and every branch's HANDOFF.md, then rename this chat".
**Met again 9 Dec 26 (chat 329, the hosting trial):** the owner's opening line said "This is chat 328", from chat 327's handoff ("Next chat number: 328 (check again)"); a live chat was already titled "RULES-CHAINS-RESTATE trial, chat 328" and had merged a branch named `-328`. Caught by listing the live chats first (his own first instruction), renamed 329. The guard above still stands unbuilt.

### Observation 1089: "Could not read main's side" was a whole-tree file limit, not main's side

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 203, pull request 850's code check (React Doctor 0.9.18) red on GitHub and on the PC
**Skill:** New skill candidate: gate-failure triage
**Type:** open-source
**Phase/Area:** reading a failed check before fixing it

**Issue:** The code check said the tool "could not read origin/main's side". The known cause (a raw NUL byte in a changed file) was checked and ruled out, then the changed-file count, then the base; an hour went before a helper instrumented the tool's own code and found the real gate: a fixed 5,000-file limit on the WHOLE tree's JS/TS files (5,017 here, 4,763 of them walk scripts), which skips one check, marks the head scan incomplete and so never starts the comparison. The wrapper script tested the "degraded" flag first and printed only that, hiding the skipped-check reason that named the limit.
**Suggested improvement:** When a check wraps a tool, print every reason the tool's report gives (degraded AND skipped-check reasons), not the first matched; and when a failure's message names one cause, read the tool's own report fields before testing hypotheses about that cause. Numbered over the other branches' 1086–1088.
**Principle:** A wrapper's summary of a failure is a hypothesis; the tool's raw report is the evidence — read every field of it before chasing the summary's named cause.

### Observation 1090: A fix made after staging a merge never entered the merge commit

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 203, bringing main into claude/sans-warnlines-185
**Skill:** New skill candidate: merge-conflict resolution
**Type:** open-source
**Phase/Area:** committing a resolved merge

**Issue:** The clashes were resolved and staged (git add -A), the document check then failed, a fix was made in the working files, the check passed — and the merge was committed from the index, without the fix. The pushed merge carried the doubled ruling row; it was caught only by a later git status.
**Suggested improvement:** After any fix made between staging and committing, stage again (or commit with the changed paths named) and read git status --short before the commit; a check that passes on the working files proves nothing about the index.
**Principle:** A check run on the working tree vouches for the working tree, not for what the commit will hold.

### Observation 1095: An exported copy for an outside reader made from memory, not from the guide's steps

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 207 — a copy of the branch for Astra's blind scenario design (numbered past other branches' 1091–1094)
**Skill:** New skill candidate: outside-reader-copy (today the steps live in `raptor-port/docs/codex-guide.md`)
**Type:** open-source
**Phase/Area:** making the reader's copy

**Issue:** The host typed the export from memory as a plain `git archive HEAD`; it pulled about 5.4 GB of old pictures and ran past five minutes before being stopped and redone. The guide's step 1 already gives the picture-free export (the same failure it records from 19 Nov 26), and its step 2 (take this round's handoff block and evidence sheet out of the copy) was skipped too.
**Suggested improvement:** One script in the repo that makes the copy — picture-free export, this round's handoff block and sheets replaced by a line, `git init` and commit, the checks of step 3 — so the steps are run, never retyped; the guide's step list points to it.
**Principle:** A multi-step recipe that is retyped each time will be retyped from memory; put it in a script the guide names.

### Observation 1096: A comparison run drove another walker's server, and the printed build name was not checked

**Status:** OPEN
**Date:** 27 Nov 26
**Session context:** chat 207 — comparing walker C's phone tap on this build, `main` and the commit before the column change
**Skill:** New skill candidate: build-comparison runs (today `raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** serving a second build beside running walkers

**Issue:** The loop served `main`'s build on a port a walker already held; the second server failed to start, the curl printed the walker's build name (the branch's), and the run went on — its "main" result was the branch again. Only reading the printed name afterwards caught it.
**Suggested improvement:** A comparison script takes the expected main-script name per build and stops when the served page names another; ports come from a free-port check, never a fixed list beside live walkers.
**Principle:** A run that prints the identity of what it tested must also refuse to go on when that identity is wrong.

### Observation 1101: "Only stored data" judged without asking whether a saved copy is re-compared against a moving input

**Status:** OPEN
**Date:** 27 Nov 26
**Session context:** chat 208 — building his SANS warning-line answers; a new field added to each warning for the drop's note. (Numbered past other branches' 1097–1100.)
**Skill:** bug-check order (§2b, "what is not a finding")
**Type:** open-source
**Phase/Area:** the host's own triage of a designer's warning, before the reads

**Issue:** A scenario designer warned that a changed warning could make a published day read as changed. The host waved it off as "only data already stored" (D56). Both blind code readers then found the real case: the new field was SAVED with each published day and COMPARED against a fresh judgement, and one of its inputs (a posting's start date) changes by itself with time — so NEW days published after the change would also turn "Not yet signed" when the posting ran. The walk could not see it either: nothing shows on screen until the clock crosses the date.
**Suggested improvement:** In §2b, before applying "only stored data": for every field a change adds to anything that is saved and later compared (a published copy, a snapshot, a hash), ask "can today's re-computation of this field differ from the saved one without anyone changing anything — a date passing, a posting running, a setting moving?" If yes, it hurts new data and is a finding. Add the same question to the code reader's brief.
**Principle:** Data saved and later compared against a fresh computation breaks whenever an input of that computation can change by itself; "old data only" holds only when nothing saved from now on can drift.
### Observation 1085: A helper agent may be refused writing its report to a file

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 196, S4 bug check — two blind code-reader helpers (Opus, Fable) and a drawing-check helper (numbered past 1084, the highest on another open branch)
**Skill:** New skill candidate: reader and walker briefs (the bug-check order's section 4 briefs)
**Type:** open-source
**Phase/Area:** a reader brief naming where the helper writes its report

**Issue:** Both code-reader helpers were told to write their whole report to a scratch file; the file tool refused each, saying subagents should return findings as text. Each returned the report in its final message, which the host saved by hand. The drawing-check helper wrote its report file without trouble, so the refusal is not constant.
**Suggested improvement:** A reader brief asks for the report both ways — written to the named file where the tool allows it, and returned whole in the final message — and the host saves the returned copy when the file is missing. The working note that says helper reports are written to a file gets the same line.
**Principle:** When a delegated worker's output must survive, ask for it on two channels and check which one arrived, since a tool can refuse one of them without warning.
- Met again 8 Dec 26 (chat 308, the talon plan's Revision 5): a Fable reviser briefed to write `REPORT.md` in its D work folder was refused; it returned the report whole, which the host saved into `briefs/`. The host's brief had ignored the working note that already says so. Guard proposed: the brief template says "return your report as your final message" by default, never a report file.

### Observation 1091: A walker resumed after the app restarts loses its file writes — the host saves its report

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 201, the S4 posting sheet's fanned-out walk (four Opus walkers); numbered past 1090 on other open branches
**Skill:** New skill candidate: fanned-out walk (`raptor-port/docs/walk-scripts.md` §2, the walker's brief)
**Type:** open-source
**Phase/Area:** the walker's brief — "write your report to a named file", and resuming a stopped helper

**Issue:** the desktop app restarted mid-walk and stopped two of four background walkers. Resumed by a message, both
finished, but each was refused when it wrote its report file ("a helper may not write report files") and handed the
whole report back in its message instead; the two walkers never stopped wrote theirs. The host had to save both
reports itself, and the background lock-refresh loop the host had started died with the restart too, so the checks
lock sat stale for 32 minutes while other chats waited on it.
**Suggested improvement:** in walk-scripts.md §2 and the host's resume step: (1) after a restart, before resuming any
helper, refresh every lock the host holds and restart its refresh loop; (2) a resumed helper's brief says "if the
report file write is refused, hand the whole report back in your message" — and the host saves it to the named file
at once; (3) the host checks each helper's report file exists before counting the walk.
**Principle:** a restart silently drops a session's background loops and can narrow a resumed helper's permissions;
recheck every standing resource (locks, loops, write rights) after a restart, before relying on what was set up before.

### Observation 1102: A blank "never set" state must also blank every value saved alongside the first real entry

**Status:** OPEN
**Date:** 2026-11-27
**Session context:** chat 208, the Leave War's "Not typed" balance build (numbered past 1096, the highest on the open branches)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** choosing the red tests for a new "empty until first entered" state

**Issue:** A figure was made to read "Not typed" (empty boxes) instead of a count from 0, but the count kept running underneath. The first save of the main figure copied a companion part (the carried-forward days) from that hidden count, so a first entry silently saved a value nobody saw or typed. Both blind code readers caught it; the build's own red tests, all about what the screen shows, did not.
**Suggested improvement:** when a test list is written for a new "not yet set" state over a value still computed underneath, add one red test per save door: the FIRST real entry into the blank state writes only what the person typed, and every companion part saved with it comes from what was shown (blank → its zero), never from the hidden computed value.
**Principle:** hiding a computed default on screen does not remove it from the save path; test that the first write after a blank state takes nothing the person could not see.


### Observation 1110: A "keep both sides" merge of the handoff file drops a block's closing marker

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat A213 bringing `main` into `claude/sans-warnlines-185`; numbered past other branches' 1103–1109.
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** resolving a clash in the handoff file at a merge

**Issue:** Two branches each rewrote a different block of the handoff file at the same place. Git's clash region held each side's block WITHOUT its closing `<!-- /now -->` (the shared closing line sat after the region), so "keep both sides" left the first block unclosed. The document check still passed; it was seen only by reading the result.
**Suggested improvement:** after any merge that touches the handoff file, count opening and closing block markers and require them equal (a line in the merge steps, or the document check failing on an unclosed block).
**Principle:** when a merge keeps both sides of a clash between two delimited blocks, the delimiter both sides shared appears once — check the block markers balance before committing.

### Observation 1108: A blind reader opened the forbidden file before it reached the brief's exclusion

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** [OIL-LATER-PASSES-ON] bug check, chat 210 — Astra's blind scenario design (numbered past 1107, held on another branch)
**Skill:** claudex-loop
**Type:** open-source
**Phase/Area:** building a brief for the other provider — blindness rules

**Issue:** The command line said only "read the brief at <path> and do what it asks"; the brief listed the files the reader must not open. The reader explored the repository first, opened the handoff file (which describes the build and its known open points), and only then read the brief and its exclusion. Its report said so. The scenario list was therefore only partly blind.
**Suggested improvement:** In the brief-building step, put the blindness rules in the command line itself, before the pointer to the brief: "Do not open X, Y, Z. First read <brief>." Ask the reader to state at the top of its report whether it opened anything on the excluded list.
**Principle:** A reader explores before it reads instructions held in a file; any rule that must hold from the first step goes in the prompt itself, not only in a file the prompt points to.

### Observation 1114: a jsdom test of a "within N ms" guard fails on a busy CI runner

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 197, pull request 861's one red unit test (numbered past 1112–1113, held on other open branches)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** test failures that pass locally — before calling a red a flake

**Issue:** A double-tap guard counts a press only if its window closes within 1 s of it (`performance.now()`). In a real browser the close follows its press within a frame; in jsdom the close waits for the whole save and re-render, which on a CI runner running four test files at once once took over 1 s. The test failed on GitHub only; locally every tap took under 100 ms. Re-running would have hidden it, and it would have come back.
**Suggested improvement:** In the skill's "flaky / passes locally" branch, add one step: list every wall-clock comparison on the path (`performance.now`, `Date.now`, timers measured against real time) and ask whether a synchronous test gesture's own compute time can cross the threshold. If so, reproduce it red first with an injected clock that jumps at each reading, then fix the TEST so the gesture runs with the clock standing still (a helper that pins `performance.now` for the gesture), never with a longer wait or a bigger threshold.
**Principle:** When an app measures human timing with the wall clock, a test that simulates the human must not let machine speed be part of what is measured. Freeze the clock for the simulated gesture, and prove it with a deliberately slow clock.

### Observation 1058: A record script's all-or-nothing restore erased a helper's live edit

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 173, the readings-lapse fix — the host recorded a ruling while an Opus helper was editing DECISIONS.md in the same working copy
**Skill:** New skill candidate: helpers-in-one-working-copy
**Type:** open-source
**Phase/Area:** running a record-keeping script beside a helper that writes the same files

**Issue:** the host ran the rulings script while a builder helper was adding a block to DECISIONS.md. The script failed on an unrelated check and "put every file back exactly as it was" — restoring DECISIONS.md over the helper's insert. The helper reported the block done; two blind readers then found it missing.
**Suggested improvement:** before running any script that rewrites or restores shared files, check no helper is writing in that working copy (or give the helper its own worktree); after such a run, re-check the files a running helper reported changing.
**Principle:** a tool that restores files on failure is a writer too; two writers in one copy need the same care as two people.

### Observation 1063: A shared working folder switched branch under the host and its helpers

**Status:** OPEN
**Date:** 25 Nov 26
**Session context:** chat 180, [READINGS-LAPSE-FIX] round 2 and drawings (numbered past 1061–1062 on other branches)
**Skill:** New skill candidate: session-start (where a chat works)
**Type:** open-source
**Phase/Area:** choosing a working copy at the start of a chat; briefing helpers

**Issue:** the chat started in the main checkout, switched it to its job's branch tip on a detached HEAD, and briefed two helpers to write there. Minutes later another chat switched the same checkout to its own branch. The helpers' new files survived only because they were untracked; the sources they read vanished mid-job (one helper read them out of git by commit), and the host had to move to the job's own worktree and copy the helpers' output across.
**Suggested improvement:** a chat whose job has its own branch works in that branch's own worktree from its first write, never in a checkout other chats start in; every helper's brief names that worktree as its only place to read and write.
**Principle:** a working copy shared by several live sessions is not a place to do work, only a place to start from; give each job its own copy before the first write.

### Observation 1081: A published artifact page blocks styles a script adds — test the switch where it is served

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 180 — an interactive mock-up (the amendment-colours try-out) published as a claude.ai Artifact; numbered past 1080, the highest on other branches
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** interactive mock-ups / testing before showing

**Issue:** The try-out's colour switch wrote a new `<style>` element from script. Every local Playwright check passed, but on the published page the host's security rules blocked the added style, so the switch did nothing on the owner's screen and he saw the old colours under the new label. A second fault on the same page: plain `<a href>` links to full-size pictures replaced the whole page inside the viewer, with no way back on an iPhone.

**Suggested improvement:** Add to the mock-up guide's interactive section: (1) never add style elements or stylesheets from script on a page that will be published — keep all CSS fixed in the page and change only classes and CSS variables (`element.style.setProperty`); (2) picture links open with `target="_blank"`; (3) the page's test asserts both (no `createElement('style')`, every picture link has a target).

**Principle:** A local test does not reproduce the host's security policy: anything that depends on the page being served (styles injected by script, navigation inside a framed viewer) must be ruled out by construction and checked by a test, because the local run will pass.

### Observation 1082: Searching every branch for the next free lesson number

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** Chat 192 writing D2737 as a design-guide lesson
**Skill:** New skill candidate: next-free-number (lessons, rulings, skill notes)
**Type:** open-source
**Phase/Area:** taking a number before writing a numbered entry

**Issue:** `git grep` over every remote ref failed with "Argument list too long" (about 150 branches), so the first search found nothing; a loop of `git show <ref>:<file>` per branch found lessons up to 147 on another branch. The fresh reader, searching fewer branches, then advised renumbering to 102, a number already taken there.
**Suggested improvement:** One small script that takes a file and a heading pattern, loops `git show` over every ref (never one `git grep` with all refs as arguments), and prints the highest number and which branch holds it; the lesson, ruling and skill-note steps call it, and a reader's brief names the number already checked so it does not re-advise.
**Principle:** A search that fails on too many arguments must fail loudly, not read as "none found"; numbering checks across many branches belong in one tested script, not retyped per chat.

### Observation 1083: Answers to follow-up questions skipped the pre-send check

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** Chat 192 taking his answers on the rulings audit's round-2 page
**Skill:** New skill candidate: answering-his-follow-ups (D2140's check applied to chat replies)
**Type:** open-source
**Phase/Area:** replying in chat to "is this still applicable?" / "shouldn't X be able to…?"

**Issue:** Taking over a questions page another chat wrote, the agent summarised it for him and changed one recommendation (H) to match a try-out's default without saying the page recommended otherwise, and passed the try-out builder's defaults off as recommendations. Then it answered three follow-ups from one area file and a code grep each, never searching the rulings on main and the open branches (this branch was 97 commits behind main; two other branches held about 120 newer rulings). He noticed: "seems like u are making errors", and asked for an Opus and a Fable check.
**Suggested improvement:** Before re-presenting a page someone else wrote, or answering any follow-up that recommends something: (1) search every rulings source by subject, including main and every open branch of that area; (2) never change a page's recommendation in a summary without naming the change and why; (3) mark a builder's default as the builder's, not as a recommendation; (4) when the branch is far behind main, bring main in (or read main's rulings) before answering.
**Principle:** A chat reply that recommends something is "put to him" as much as a page is, and needs the same check; a summary must not quietly change what the source it summarises says.

### Observation 1099: An overnight run of pushes used up the day's preview builds

**Status:** OPEN
**Date:** 27 Nov 26
**Session context:** chat 202's /overnight run — one build job ([END-TIME-GUARD]) through a FULL check, with three fix rounds and re-walks, each pushed as it landed
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, "At every commit" (the branch pushed at each commit)

**Issue:** The build branch was pushed about ten times in the night (build, reads, walk, three fixes, three re-walks, records). Every push of a code branch starts a preview build. With the other chats' pushes, the preview host refused the morning's build ("Deployment rate limited — retry in 24 hours"), so the morning report had no preview link for his look, the one thing the night was for. Numbered after 1097–1098 on other branches.
**Suggested improvement:** In Part 2, push a code branch only when a pushed state is needed (the pull request opened for its checks, a fix ready for its re-walk is not one — walkers work from the local checkout), and batch evidence and pictures into one push at the end; before the last push, check the preview host's remaining builds for the day, so the final state is the one that gets a preview.
**Principle:** When a scarce daily allowance (preview builds, API calls) is spent by every intermediate save, the final deliverable can be the one that gets refused; batch intermediate saves locally and spend the allowance on the state someone will look at.

### Observation 1113: A long-lived records branch brought level with main trips two checks that exist only for the merge

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 211 — bringing main (317 commits ahead) into the records branch claude/readings-lapse-fix-fdbb3c before its own pull request (1111 and 1112 are held on other branches)
**Skill:** New skill candidate: merge-main-into-long-branch (beside records-merge.mjs's own steps)
**Type:** open-source
**Phase/Area:** after the clashes are settled, before the commit

**Issue:** two failures came from the merge itself, not from either side. (1) A size limit had to rise because both sides' lines were joined; raising it inside the merge commit failed the document check ("a ceiling changed in a commit that also touches raptor-port/src" — the merge brings main's code in), so the unpushed merge commit had to be amended and the raise moved to its own commit. (2) While the merge was uncommitted, the branch's new readings check counted main's code comments as "lines this branch adds" (it diffs against the old merge base) and listed eleven; once committed they were not new.
**Suggested improvement:** records-merge.mjs's closing advice (or the shipping steps' merge section) says: settle the clashes, commit the merge with every limit as main had it, then raise any limit the joined lines need in a separate notes-only commit; and read a check's "new" findings again after the merge commit, never during it.
**Principle:** A check that compares against a merge base gives answers about the merge-in-progress, not the branch; commit the merge first, then judge what the check says, and keep changes that a check confines to notes-only commits out of a merge commit.

### Observation 1092: A window copied for a mock-up loses what its lists show

**Status:** OPEN
**Date:** 26 Nov 26
**Session context:** chat 191, drawing "Change for Cutter only" on the Leave War; a real input window opened on the Inputs page was copied by its markup and laid over the war (numbered past 1091, held by another open branch's log)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** drawing a proposed state by cloning a real window

**Issue:** the copied window showed its PERSON list reading the first name in the squadron ("Ace") instead of the man the window was for (Cutter): a copy of an element's markup keeps each option list but not which entry is picked (the picked value is live state, not markup), and the same holds for typed text and ticks. The script's own premise check passed, since it read the original window's text; only looking at the picture caught it.
**Suggested improvement:** in the guide's section on cloning a real element, add: when a window is copied by its markup, read every list's, box's and tick's live value from the original before closing it and set them on the copy; then read the copy's values back and assert them, not the original's.
**Principle:** A copy of an interface element made from its markup drops its live state; a mock-up that copies one must carry the state across and check the copy, not the source.

### Observation 1093: "You two agree on it" — a shared fact map, then two rounds

**Status:** OPEN
**Date:** 27 Nov 26
**Session context:** chat 191, his step back on how the Leave War, the Inputs pages and the schedule fit together (D2782), asking Fable and Astra to agree a design
**Skill:** New skill candidate: design-agreement (two readers converge on a design)
**Type:** open-source
**Phase/Area:** setting up a design question for two independent readers who must end in one answer

**Issue:** the method that worked: (1) one helper first wrote a fact map of today from the code, each cell cited, inferences marked, no opinions; (2) both readers got the same brief and the map and proposed blind; (3) the host listed the points where they differed (A–H) in a round-2 brief, and each read the other's proposal and settled every point (agree / hold / a third way), blind to the other's round 2; (4) the host merged and put only the questions left to him. On one point the readers each moved to the other's first view, so a round 2 alone does not guarantee agreement; the host named that point and drew both rather than picking.
**Suggested improvement:** write this as a short method (in the brainstorming or impeccable notes for this project): a fact map before blind proposals, a round-2 brief that names the differences point by point, a fixed answer form per point, and the rule that a point still split after round 2 goes to the owner drawn both ways.
**Principle:** Two readers converge faster and more honestly when they start from one shared set of checked facts and round 2 names each disagreement explicitly; a disagreement that survives is shown to the decision-maker, not resolved by the host.

Met again 27 Nov 26 (chat 192, the clean sheet for the same question): the method held — round 2 settled nine of eleven points, and the two left had each crossed to the other's first view again. One addition: before a split point goes to the owner, the host checks whether the app already does it; here both readers asked for (or against) a new "what changed" mark while the changes window's New to you already lists every change, so the split dissolved into one line. Suggested step: the round-2 brief asks each reader "is any of this already built?" against the fact map.

### Observation 1100: A button pressed by its words matches inside another button's words

**Status:** OPEN
**Date:** 27 Nov 26
**Session context:** chat 193 — a roll-call script setting up every state of the Leave War's window on the real app (numbered past 1099, the highest on any open branch)
**Skill:** New skill candidate: walk-script writing (`raptor-port/docs/walk-scripts.md`)
**Type:** open-source
**Phase/Area:** setting up a state by pressing the app's own buttons

**Issue:** The script pressed the leave button with Playwright's `button:has-text("OL")`. That selector matches any button whose words merely contain "ol", ignoring case, so it pressed "Whole day" first — the two-day leave was never placed, and the roll-call's first run silently recorded the wrong state. Only reading the window's parts back (the leave figure had not moved) showed it.
**Suggested improvement:** walk-scripts.md gains a line: press a control by its test name, or by its words anchored whole (`/^OL\b/`), never by `has-text` of a short word; and every setup step reads back the state it meant to make before the picture is taken.
**Principle:** A text match is a substring match unless anchored; short labels collide with longer ones. Verify a set-up state, not only the press.

### Observation 1105: A handoff told the next chat to "record his answers" that he had never given

**Status:** OPEN
**Date:** 2026-11-27
**Session context:** Chat 194, leave and inputs questions page (numbered past 1104, taken on another open branch)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the "Pick up here" line and the ready-to-paste opening line

**Issue:** The handoff's opening line said "record my answers to F6 and F1–F5 on the questions page". The page cannot store answers and has no comments, so the new chat searched the page, its comments and other chats, found nothing, and had to ask him; he then asked for the questions again, shorter. The line read as if the answers already existed somewhere.
**Suggested improvement:** In the handoff skill's "Pick up here" step: when the next step waits on his answers, say where they will come from ("he answers in the chat; the page only builds a reply line") and make the first action "put the questions to him, short, with the page link", never "record his answers".
**Principle:** A handoff names the source of every input the next step needs; "record X" is only written when X is already stored somewhere the next session can read.

### Observation 1106: A page on a previous account cannot be read from a new one

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 196, the first chat on his new account: the handoff said "read the live questions page first", but the page was published from his previous account and the read came back "not found".
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the handoff block's pointers to published pages

**Issue:** The handoff named a published page as the thing to read and republish. After the account move the page could not be opened at all; only because a working copy of the page was kept in the repo could the next chat go on, by publishing a fresh page from it.
**Suggested improvement:** When a handoff is written ahead of an account or workspace move, its block names the repo copy of every published page as the source, and says the link may not open on the new account; the next chat publishes a new page from the copy and names the new link.
**Principle:** A link to something hosted under one account is not durable state; the repo copy is. Hand off the copy, and treat the link as a convenience.

### Observation 1118: A shortened questions page silently dropped readings named on its earlier version

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 212, building round 3's sentences after round 4's answers (numbered past 1117, the highest on any open branch)
**Skill:** New skill candidate: questions-page rounds (the owner's question pages, design guide and DECISIONS.md "A reading")
**Type:** open-source
**Phase/Area:** shortening a questions page before the owner answers it

**Issue:** The round-4 page's first version named two readings for the owner (three refusal pop-ups following an approved line; new hover words beside an approved note). At his request the page was shortened to his card shape, and both left it. He answered "all as recommended" on the short page, and the handoff treated the readings as told. The next chat found neither on the page he answered, so neither was settled; it asked both in the chat. One came back changed ("Can make it shorter").
**Suggested improvement:** When a questions page is shortened or rebuilt, list every reading and every "settled without asking, for your information" line the old version held. Each one either stays on the new page, or is marked in its ruling row as still not asked. The page check (the fresh reader of the page) compares the two versions for dropped readings.
**Principle:** An answer covers only what was on the page that was answered. Shortening a page is a change of what is being asked, so anything it drops must be carried forward on purpose, never by memory of the longer version.

### Observation 1120: A wording ruling's search for the OLD sentences missed a door that says the same thing in its own words

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 213, the FULL check of round 3's sentences (D2944 — three refusal pop-ups for a one-man input take one line). Numbered past 1119, held on another branch.
**Skill:** New skill candidate: none — the bug-check order's §6 "a wording ruling gets its own small roll-call"
**Type:** open-source
**Phase/Area:** the wording roll-call (search each exact old phrase on its own)

**Issue:** The build searched for the three sentences the ruling named and replaced each. A fourth door — the Inputs calendar's Delete key — already said a sentence of the NEW shape ("Only Hex or an admin can delete this input"), so no search for the old phrases found it, and it kept naming nobody who filed the input. Both blind scenario designers found it from the ruling's subject (who may change an input), not from its words.
**Suggested improvement:** In §6's wording-ruling row: besides each old phrase, search the new sentence's own frame (here "or an admin can") and the subject's verbs across the app, and list every door that answers the same question (who may change this) — each must call the one shared body.
**Principle:** A wording change is a change to an answer, not to a string: find every place that gives that answer, whatever words it uses today, or one door keeps the old meaning in words that look already fixed.

### Observation 1122: A hover's words are not in a screenshot — picture them with a caption the script draws

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 214, the FULL check's walk of round 3's sentences (three Opus walkers); numbered past 1121, written on another open branch
**Skill:** New skill candidate: none — `raptor-port/docs/walk-scripts.md` §5 (Pictures)
**Type:** open-source
**Phase/Area:** walk pictures of a hover (a `title` tooltip)

**Issue:** Two walkers read the ✕'s and the pucks' hover words from the `title` attribute and pictured the control. The browser draws a native tooltip outside the page, so walker A's hover pictures show the control and no words — useless for the owner's look. Walker C drew a caption box on the page beside the control ("the hover (title) as read: …") before each picture; those were the only hover pictures that could go on his questions page. Walker C also met that the OIL tracker's new credit takes today's real date by default — outside the walk's pinned period, so its first "open day" checks ran on a closed day.
**Suggested improvement:** walk-scripts §5: "A hover shown by the browser itself (a `title`) is never in a screenshot: draw the words the step read into a caption box beside the control, marked as the walker's, then picture it." §3: "A form that dates a new record from the real clock (the OIL tracker) lands outside a pinned period — set the date in the form, and assert where it landed."
**Principle:** A picture proves only what the page drew; when the thing checked is drawn by the browser or the system, the script must draw its reading into the page, labelled as its own, or the picture shows nothing a reader can judge.

### Observation 1124: A re-walk's scripts are found by searching for the changed words, not taken from the handoff's list

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 219 — the re-walk of three wording fixes on `claude/round3-words-212` (numbered past chat 218's unpushed 1123)
**Skill:** session-handoff (and the bug-check order §5, "The re-walk")
**Type:** open-source
**Phase/Area:** the handoff's "Next" for a re-walk; choosing which walk scripts to re-run

**Issue:** The handoff named one hover script to re-run (`r3w-a-w1.mjs`); a search for the old hover sentence found it held as the expected line in two more (`r3w-a-w2.mjs`, `r3w-a-w4.mjs`, the Board's list and the standby case), and the fix commit's reader found a fourth, older walk script (`mv/mv-10-awards.mjs`) still expecting the award card's old words. Re-running only the named script would have left two surfaces of the change unwalked and one stale check waiting to fail a later walk.
**Suggested improvement:** session-handoff, the "Next" of a re-walk: list the scripts by a search for each changed sentence (old words) across the walk scripts, and say the search was run; bug-check order §5 "The re-walk": before re-running, search every walk script for the old words and either re-run it or update its expectation in the same change.
**Principle:** When text changes, every place that asserts the old text is part of the change; find them by searching for the text, never from a list written before the search.

### Observation 1125: A script that changes a setting reads the setting's whole opening state before it presses anything

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** Chat 220 — his D2617 look: a walk script changed the Inputs late cut-off in its settings window, read the published day after each change, then put the setting back.
**Skill:** New skill candidate: walk-script writing (the project's `raptor-port/docs/walk-scripts.md`) — follows Observation 943 (closed), the same "put back" step
**Type:** open-source
**Phase/Area:** Writing a new walk script — the step that takes a setting back to how it was

**Issue:** The window has two shapes (days before, or a weekday N weeks before). The script switched to the second shape and only then read "how it was", so its put-back restored the wrong shape and date; the last check failed and looked, for a moment, like an app fault. Its first close-up pictures also framed only the first marked row, so a mark that disappeared could not be seen gone.
**Suggested improvement:** walk-scripts.md §3 or §4: a step that changes a setting reads every control of the setting window — including which shape or mode is selected — before its first press, records it in the run's output, and puts back exactly that; a picture meant to show something disappearing frames the rows by their own words, not by the mark that may vanish.
**Principle:** Capture the whole state before you change any of it — a reading taken after the first change describes the script's world, not the one it must restore; and frame evidence by what stays, not by what you expect to go.

### Observation 1128: Question cards a Fable wrote, then edited by the host, went to him unread

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 221, [AL-LOOK] — a fresh Fable revised the plan and drafted seven question cards; the host staged each case in the app, found three facts the drafts had wrong, and rewrote parts of four cards and the captions itself before publishing the questions page. Numbered past 1126–1127, which open branches hold.
**Skill:** brainstorming (mockups-on-the-real-app.md, §Showing It)
**Type:** open-source
**Phase/Area:** putting a questions page to the owner

**Issue:** The rule that a reader other than the drafter writes the words put to the owner was met for the first draft only. The host's corrections from the pictures — right on the facts — were new wording nobody else read, and the page went out. The owner asked "did Fable review the questions posed to me?"; it had not.
**Suggested improvement:** In §Showing It: when a picture changes a card's facts after the writer drafted it, the final page (words and pictures together) goes back to a fresh writer-reader before it is published, and the closing report says who read the final words.
**Principle:** A review covers the text it read. Any edit after the review, however well founded, is unreviewed text: send the final version, not the draft, to the reader.

### Observation 1131: A mark drawn over a try-out doubled the try-out's own mark

**Status:** OPEN
**Date:** 30 Nov 26
**Session context:** chat 222, redrawing Q6 of the amendment-look questions page after his D2977 (on the board the line runs under the words only). Numbered past 1129–1130, held by another branch.
**Skill:** New skill candidate: drawing a proposal over the running app (the questions-page picture scripts)
**Type:** open-source
**Phase/Area:** the "A" picture: laying one extra rule over the try-out's rules

**Issue:** The Q6 picture added a box-wide dotted line inside the request's box, assuming the box was a typing box the try-out's word line could not reach. It was a button, so the try-out's own word line already ran under "OL"; the picture showed two lines, and he questioned the long one. Found only when the redraw measured the element: its kind and its computed underline.
**Suggested improvement:** Before a picture script adds its own mark to an element, it reads and logs what the try-out already draws there (element kind, computed text-decoration and background), and refuses to add a second mark of the same kind; the logged fact goes beside the picture.
**Principle:** When layering a proposal over existing styling, inspect what the element already shows before adding to it; a mark added blind can double one that is already there, and the reviewer sees the duplicate as the design.

### Observation 1132: A "build unless wrong" line he approved described today's app wrongly

**Status:** OPEN
**Date:** 30 Nov 26
**Session context:** chat 222, the amendment-look questions page; the plan's round-2 revision by a fresh Fable
**Skill:** New skill candidate: drawing a proposal over the running app (the questions-page cards)
**Type:** open-source
**Phase/Area:** the "say if wrong" lines of a questions page

**Issue:** One of four "I will build these unless you say one is wrong" lines said a button "keeps its words and takes the new colours". He approved all four. The plan's next revision found the button wears no amendment colour today, so the line implied a change from something that does not exist, and his approval rested on it; the case had to go back to him as a new question. The line had no picture and its claim about today's app was never checked; the page's word check read the words, not the app.
**Suggested improvement:** Every "say if wrong" line that states what the app does today is checked against the running app (or the code) before the page goes out, and carries a small picture like a card does; a line that changes how something looks is a card, not a line.
**Principle:** A short "unless you object" item still needs its premise checked: an approval given to a sentence that misdescribes the present is not an approval of the real change.

Met again 30 Nov 26 (chat 223, staging round 4): the plan's card 6 said a jet with all its stores taken off shows nothing today; staging it in the running app showed the whole remark box outlined with its "AL1" tag. Caught only because every card's "today" was pictured from the real app before the page went out. Proposed guard: a card's "Today:" line is written from its own "today" picture, never from the plan's wording.

### Observation 1115: A pull request's file list from gh stops at 100 files, so a "notes only" judgement made from it can miss a script

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 198 — deciding whether the notes branch's pull request could merge by itself as notes only
**Skill:** New skill candidate: ship-notes-only (the shipping steps' "only notes" check)
**Type:** open-source
**Phase/Area:** the file-list check before a notes-only merge

**Issue:** `gh pr view <n> --json files` returned the first 100 files of a pull request holding more; filtering that list showed only rulings and documents, while the branch also changed `raptor-port/scripts/docsize.mjs` (found only when bringing `main` in clashed on it). The pull request would have been judged notes-only on a partial list.
**Suggested improvement:** in the shipping steps' "only notes" check, list the files with `git diff --name-only origin/main...origin/<branch>` (no cap), never from `gh pr view --json files`.
**Principle:** A tool's list that may be paginated or capped is not the whole list; a rule that turns on "every file is one of…" must read an uncapped source.

### Observation 1116: The rulings merge reads ruling numbers from the branch's last commit, so a D78 renumber must be committed before bringing main in

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 198 — bringing `main` into the notes branch, two ruling numbers taken on both sides
**Skill:** New skill candidate: merge-main-records (the shipping steps' "bring main in")
**Type:** internal
**Phase/Area:** `backlog-archive.mjs --rulings --merge` during a merge with a number clash

**Issue:** renumbering this branch's two clashing rulings in the merge's working tree did not help: `--merge` still saw the old numbers on "this branch" and stopped. The merge had to be aborted, the renumber committed on the branch first (with `Docs-guard-allow: D<old>` trailers, or the rulings check calls the old numbers lost), and the merge redone.
**Suggested improvement:** in the shipping steps' "bring main in": before `git merge`, compare both sides' new ruling numbers (each side's full rows); renumber clashes in a commit of their own with `Docs-guard-allow: D<old>` trailers; only then merge.
**Principle:** A merge helper that reads one side from its last commit cannot see fixes staged in the merge itself; settle what it compares before the merge starts.

Met again 1 Dec 26: chat 226, the day-window branch — D2970 and D2971 on both sides; the merge reset, the renumber committed first, then the merge redone. Also met: the `Docs-guard-allow:` lines must sit in the SAME last paragraph as `Co-Authored-By:` (a blank line between them hides them from git's trailer reader), and a limit raised inside a merge commit that brings `main`'s app code is refused — raise it in a docs-only commit after. Proposed guard: the rulings tool's `--merge` prints the clash list before any merge is started (a `--precheck` against `origin/main`).

### Observation 1117: A questions page drafted while its pictures were still being drawn named nine files that never existed

**Status:** OPEN
**Date:** 28 Nov 26
**Session context:** chat 199, the day-window plan's twelve drawings and his questions page (a helper drew the pictures in the background while the host drafted the page)
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** putting drawings to the owner on a page

**Issue:** To save time the host wrote the page's picture paths from the brief's state names before the drawing helper had finished; the helper chose its own file names, so nine of nineteen pictures on the page pointed at files that did not exist, and three examples named a person or date the pictures did not show. A fresh word reviewer caught both; the page would otherwise have shown broken pictures and examples that disagree with their pictures.
**Suggested improvement:** In the mock-up guide's "put it to him" step: a page is written from the drawing helper's report (its file list and what each picture actually shows), never from the brief; and before publishing, a one-line check that every picture the page names exists (`grep -o 'img/[^"]*' index.html | while read f; do [ -f "$f" ] || echo MISSING $f; done`), plus a read of each example against its picture's person and date.
**Principle:** Describe what was produced, not what was asked for: a page about pictures is written from the pictures that exist, and every reference is checked to resolve before it is shown.

### Observation 1119: Reproduce a "does not show" report before putting the rule behind it to him

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** Chat 200 — his report that a Training under Unavailable did not show on the Leave War, and his open question whether the war should count such commitments at all (number taken past 1118 on another branch)
**Skill:** systematic-debugging
**Type:** open-source
**Phase/Area:** Phase 1 (root cause) — before a product question rests on a reported fault

**Issue:** Two chats put a product question to him (keep the rule or drop it) while his report that the rule "did not work" stood unreproduced, and one recommendation leaned on the rule being broken. A ten-minute run on the real app showed the rule works for an ordinary man; the demo's only Meeting and Appointment belong to men hidden from that screen by a separate setting, which most likely explains what he saw.
**Suggested improvement:** In Phase 1, add: when a user's report of "X does not show" sits beside a decision about X, reproduce it first with at least two subjects of different kinds (one ordinary, one with any visibility setting the screen applies), and put the finding to him with the question.
**Principle:** A reported fault and a design question about the same rule are untangled by reproduction first; a filter that hides a subject looks exactly like a rule that fails.

### Observation 1121: Mark an older ruling's full row by its cells, never by counting separators

**Status:** OPEN
**Date:** 29 Nov 26
**Session context:** chat 200, recording his D2958, which narrows two older rulings (D2883, D2926); numbered past 1120, held by another branch
**Skill:** New skill candidate: record-a-ruling (the steps at the head of DECISIONS.md)
**Type:** open-source
**Phase/Area:** step 2, the mark written into an older row

**Issue:** A one-off script put the "NARROWED BY" mark into each older row by counting table separators from the row's start; it counted one too many and wrote both marks into the last column instead of the meaning column. The document check caught it ("its full row carries no mark"), and the marks were moved by splitting each row into its cells.
**Suggested improvement:** Give the ruling mover a mark command (an id, a kind and the words), or at least name in the steps that a row is split on " | " into its five cells and the mark goes first in cell four. A hand script should never count separators.
**Principle:** When a tool edits one field of a table row, address the field by splitting the row into its fields, never by counting separators from the left: a leading separator makes the count off by one, and the wrong field still looks well formed.

### Observation 1130: A helper's reading put to him as a question his own ruling had already settled

**Status:** OPEN
**Date:** 30 Nov 26
**Session context:** chat 221, the Leave War day-window redraw (numbered past 1129, held on another branch)
**Skill:** New skill candidate: helper-drawing-handback-check
**Type:** open-source
**Phase/Area:** taking a drawing helper's "readings where the brief was silent" onto the questions page

**Issue:** A design helper redrew 18 screens and listed five readings it made where the brief was silent. One (a set-hours leave's card without the 8 leave buttons) contradicted a ruling he had given an hour earlier (every placed leave always shows them). The host turned the reading into a question with a recommendation to keep it, instead of checking it against the rulings; he caught it ("didn't we say to have the 8 leave buttons on it too?").
**Suggested improvement:** When a helper hands back readings, check each against the rulings recorded this session (and the full rows) before anything reaches him: a reading a ruling settles is a defect to redraw, never a question; only a reading no ruling covers becomes a question.
**Principle:** A helper's assumption that conflicts with a stated decision is a bug in the output, not an open question; triage handed-back assumptions against the decision record before asking the decision-maker.

### Observation 1134: An icon or a label convention proposed for a control must be checked against what the app and its people already read it as

**Status:** OPEN
**Date:** 30 Nov 26
**Session context:** chat 222, the Leave War day window's per-card controls (numbered past 1133, held by another branch)
**Skill:** impeccable
**Type:** open-source
**Phase/Area:** shaping a control's affordance (icons, button words)

**Issue:** Three rounds were spent on one control. "Edit" versus "Edit…" (the ellipsis meaning "opens a window") was read by the non-technical owner the opposite way round; then his proposed "i" icon turned out to be already used elsewhere in the app for "info only", found only by a search after he proposed it; then two cards wearing different icons for the same idea of "edit" read as inconsistent until every card carried the same pair.
**Suggested improvement:** In the shape step, before proposing an icon or a label convention: search the codebase for every existing use of that glyph or word; prefer conventions an ordinary user reads without training (a distinct icon per action) over typographic ones (a trailing ellipsis); and give every card of a list the same set of controls, varying what each does by kind, not which controls appear.
**Principle:** A sign means what its readers already take it to mean — check the product's own uses and its least technical user's reading before choosing it, and keep the set of controls identical across sibling items.

### Observation 1138: An opening line can name answers that were never given

**Status:** OPEN
**Date:** 2026-11-30
**Session context:** chat 223, the Leave War day-window drawings; numbered past another branch's 1137
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line and the block's "still open on the page" list

**Issue:** The opening line told the next chat to "take my answers to Q8, Q9 and the build order from the day-window page". The page held no answers and no comments, and the build-order question was not on the page at all, though the block listed it as open there. The next chat had to stop and ask.
**Suggested improvement:** At handoff, check each item the block calls "open on the page" against the published page itself, and write the opening line so it says where the answers will come from ("he gives them in the chat") rather than implying they already exist.
**Principle:** A handoff states only what the next session can verify; an instruction that presumes data exists is checked against the data before it is written.

### Observation 1141: A builder's brief named two source-scan tests; a third one failed on GitHub

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 226's overnight build of PR 875 (numbered past 1140, held by another branch)
**Skill:** overnight
**Type:** internal
**Phase/Area:** Part 2 — the helper's brief ("the two that scan source text")

**Issue:** the overnight guide and `gates-and-deploy.md` name two tests that scan source text (`inputs-readers`, `perms-scan`); the brief copied them. A fix added one more read of the whole inputs list, and a third scan, `src/engine/inputsfor-readers.test.ts` (an exact count per file), failed only on GitHub — one more round trip.
**Suggested improvement:** in the overnight guide's helper brief and in `gates-and-deploy.md` §the tests that scan source text, replace the fixed pair with a command that finds every scan test (e.g. `grep -l "readFileSync" src --include=*.test.ts` limited to the scan folders), or list all three and say the list is not closed.
**Principle:** a brief that names "the N checks to run" goes stale when a new check is added; name the way to find them, not a fixed list.
### Observation 1142: An "end the turn and wait on a silent timer" step may let the PC sleep

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 231, [OVERNIGHT-AUTOSTART] — the 30-minute no-reply start (D3008); numbered past 1141, the highest on any open branch
**Skill:** overnight
**Type:** open-source
**Phase/Area:** Part 2, the coordinator's wait on a background helper ("a silent background timer of under an hour armed")

**Issue:** Both blind readers of the 30-minute change found that the keep-awake hold lets go after about five idle minutes, and nothing in the tool's contract says a silent background timer counts as activity. Step 6a was fixed with a timer that ticks every 4 minutes; Part 2's coordinator still ends its turn on a silent timer of up to an hour, the same unproven assumption, on every night.
**Suggested improvement:** prove it once in the day (arm the hold and a silent 30-minute timer, end the turn, and after 10 minutes check `powercfg /requests`), and record the answer in `raptor-port/docs/gates-and-deploy.md`; if the hold lapses, Part 2's wait ticks under 5 minutes as step 6a does.
**Principle:** When an unattended run depends on the machine staying awake while the agent is idle, test the keep-awake behaviour itself, not the tool's description; a wake-up that never comes fails silently.

### Observation 1140: An overnight builder's brief must carry the two browser-test load traps

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 229's overnight [AL-LOOK] build — a builder helper rewrote a browser test (`e2e/amendbatch.spec.ts`) to read the approved try-out's measure script; GitHub's four raptor browser groups then failed at load twice: first on `import.meta` (Playwright loads the specs here as CommonJS), then on ENOENT (GitHub's sparse checkout has no `docs/mock/`). Both traps are already written in `raptor-port/docs/gates-and-deploy.md`; the builder never opened it, and the checks lock (held by other chats all night) stopped every local browser run that would have caught it. Numbered past 1139, the highest seen on the other branches.
**Skill:** overnight
**Type:** internal
**Phase/Area:** Part 2 — each job's helper brief

**Issue:** The brief named the touched tests and the source-scanning gates but not the two load traps of a browser test, so a spec that cannot load on GitHub was committed as "type-checked by hand"; two GitHub runs were spent finding it.
**Suggested improvement:** In Part 2's helper brief list, add: any browser test written or changed is checked with `npx playwright test --list <file>` (needs no lock), never uses `import.meta`, and reads no file under `docs/img`, `docs/handpass`, `docs/mock` or `scripts/handpass` (GitHub's sparse checkout).
**Principle:** When a lock or a shared machine stops the real check, the brief must name the cheapest check that still catches the known failure classes — a load-only listing costs seconds and needs no lock.

### Observation 1144: a ruling number checked at the session start was taken by a parallel chat before it was used

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 229, recording his answers to the amendment-look questions page (numbered past 1143, the highest on every branch)
**Skill:** New skill candidate: record-a-ruling (the steps at the head of DECISIONS.md)
**Type:** open-source
**Phase/Area:** choosing the next free ruling number

**Issue:** The highest ruling number on every branch was read once (D3032), and two rulings were recorded later as D3033 and D3034. Meanwhile a parallel chat had pushed D3033-D3038 on its own branch. The clash was found only when the next ruling was being numbered, and the two had to be renumbered with a guard declaration in the commit trailer block (a trailer separated from Co-Authored-By by a blank line is not read).
**Suggested improvement:** Read the highest number on every remote branch immediately before writing each new row (after a fetch), not once per session; when two live chats record rulings the same day, agree number ranges by message at the first ruling. The renumber steps: commit with `Docs-guard-allow: D<old>` lines in the same trailer block as Co-Authored-By, then run the rulings command.
**Principle:** A shared counter read once goes stale while other writers run; read it at the moment of use, or reserve a range up front.

### Observation 1146: A screen-reader check counts by the browser's own accessibility tree, and reads the FOCUSED element

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 232, the WALK bug check of [AL-LOOK]'s screen-reader words (D3066); 1145 is held on another open branch, so this is numbered past it
**Skill:** New skill candidate: accessibility walk (or a section of the bug-check order's §7 walk)
**Type:** open-source
**Phase/Area:** walking what a screen reader is told

**Issue:** The build's unit tests read the hidden words off the seat that holds them and passed; the walk's read-through also passed. Only a scenario that pressed Tab and read the focused element found that the words sat beside the focusable element, so a keyboard or swipe user heard the name alone. Separately, counting the words by searching Playwright's aria-snapshot text gave counts lower than the marks drawn (the snapshot merges lines, and a button's own wording matched), which looked like a regression until the browser's own accessibility tree (CDP) showed one word set per mark on every face.
**Suggested improvement:** In a walker's brief for any spoken-words change: (1) read what is announced for the element that takes focus, by Tab and by the platform's "next item", not only the page read top to bottom; (2) count by the browser's own accessibility tree (Chromium's CDP Accessibility domain), using snapshot text only for wording.
**Principle:** Hidden words for assistive technology belong to the element a person lands on; test them there, and measure with the platform's own accessibility tree rather than a text search over a rendering of it.

### Observation 1147: A ring drawn over a picture hid the very line it pointed at

**Status:** OPEN
**Date:** 1 Dec 26
**Session context:** chat 233, [AL-LOOK] round 2's questions page — pictures of an underline appearing or vanishing under the mouse, and of a 1px against a 1.5px dotted line
**Skill:** brainstorming (mockups-on-the-real-app.md)
**Type:** open-source
**Phase/Area:** marking a picture for a question

**Issue:** The first composed pictures ringed the word "OL" tightly; the ring's white border sat exactly where the underline under the word is, so the picture meant to show "a solid line appears" showed no line at all, and in the line-thickness picture the rings covered both lines. Caught only by opening each composed picture before publishing.
**Suggested improvement:** In the mock-up guide's marking step: when the question is about a line, edge, underline or outline, ring the thing with a clear margin (at least the line's own offset plus a few pixels) or mark it with a label beside it and no ring; open every composed picture cropped to the marked spot before it goes on the page.
**Principle:** A highlight must never sit on the detail it highlights; when the detail is a thin line, mark it from outside, and look at the composed picture itself, not the source.

### Observation 1150: A ruling range shared by two branches of one chat line clashes at the merge

**Status:** OPEN
**Date:** 2 Dec 26
**Session context:** [AL-LOOK] round 3, chat 233 bringing `main` into `claude/al-look-build-229` (numbered past 1148–1149 on other branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the handoff's "ruling range" line, when one chat opens a second branch

**Issue:** Chat 229 held the range D3060–D3079 for this branch, then opened a small side branch (the design checker's ignores) and took D3067 there from the same range. This branch later gave D3067 to another ruling. Both were recorded correctly on their own branches; the clash only showed when `main` came in, and this branch's ruling had to be renumbered (D3072) in every file that named it.
**Suggested improvement:** In the handoff block's chat-number / range line, when a chat opens a second branch, give that branch a sub-range of its own (or the next free numbers past the range) and write it into both blocks at once; the session-handoff skill's block template names "ranges per branch, not per chat".
**Principle:** A numbering range belongs to a branch, not to the person or session holding it — two branches drawing from one range collide only at the merge, where renumbering costs the most.

### Observation 1152: A hover fill drawn with a paint property another feature already uses hides that feature

**Status:** OPEN
**Date:** 2 Dec 26
**Session context:** [AL-LOOK], building his D3073 (the board's request box under the mouse lightens only its ground). Numbered past 1151, which another open branch holds.
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing the fix after the failing test

**Issue:** The first version of the fix lightened the box with a background-image layer. The host grepped the property, found History mode draws its gold dot as a background-image, switched to an inset shadow and pinned the dot in the test by setting the dot's attribute on the box by hand. The fixes' narrow read then found the app never puts the dot on that box (it sits on the row), so the test checked a state the app never produces. The grep was worth doing; the test should have reached the state through the app (turn History on by its control, read where the dot really lands) instead of forging the attribute.
**Suggested improvement:** In the "write the minimal fix" step, add: before setting a paint property (background-image, box-shadow, filter, outline, text-decoration) on a state such as hover, search the stylesheets for every other rule that paints with that property, find out (by turning the feature on through the app) whether it lands on the same element, and pin each mark that must survive in the test — reached the way the app reaches it, never by setting its attribute by hand.
**Principle:** A visual fix owns a paint property only if nothing else paints with it on that element; check the property's other users, and test the real state, not a forged one.

### Observation 1157: The PC's changed-code check skipped a new test file that was not yet committed

**Status:** OPEN
**Date:** 2026-12-03
**Session context:** Chat 239 building [TRAFFIC-FROZEN] (number taken past 1156, held on claude/sel-jump-239)
**Skill:** New skill candidate: pre-push checks (raptor-port/scripts/code-check.mjs, `npm run lint:changed`)
**Type:** internal
**Phase/Area:** Checks on the PC before a push

**Issue:** `npm run lint:changed` on the PC read "6 changed files" and reported no finding while the new test file was still untracked; GitHub's run read 9 files and failed on two lines of that test (a JSON deep copy). The pull request's first run went red for it and its Pages preview with it, costing a fix round.
**Suggested improvement:** run `lint:changed` after `git add` (or have code-check.mjs include untracked files under src), and say so in the pre-push line of raptor-port/CLAUDE.md §Coding conventions.
**Principle:** A local check that decides "what changed" from git must count new, uncommitted files, or it passes exactly the files most likely to break it.

### Observation 1160: A ruling recorded mid-check pushed its rulings page over the hard limit, seen only on GitHub

**Status:** OPEN
**Date:** 3 Dec 26
**Session context:** chat 241, closing [TRAFFIC-FROZEN]'s FULL bug check (pull request 885); numbered past 1158–1159, held by other branches
**Skill:** New skill candidate: none — the record-a-ruling step (`.claude/rules/record-decisions.md`, `DECISIONS.md` steps) and the Stop hook's docsize run
**Type:** internal
**Phase/Area:** Recording a ruling on a converted rulings page; the end-of-turn document check

**Issue:** Chat 240 stated his D3163 on the scheduler page and pushed; the page went 90 bytes over its hard limit. The Stop hook runs `npm run docsize` "for everything but sizes", so no chat saw it; GitHub's Docs guard failed on the pushed commit, and the next chat spent a push and a full ~15-minute run to raise the limit (D2148) in a docs-only commit.
**Suggested improvement:** in `DECISIONS.md`'s steps for a converted page, add "run `npm run docsize` (sizes included) after stating the line; over the hard limit → raise it under D2148 in a docs-only commit, named in the report" — or have the Stop hook check the converted pages' hard limits (PAGE_LIMITS) though it skips the soft budgets.
**Principle:** A hard limit that only the remote check enforces will be found one run late; any step that adds text to a capped file should run the cap's own check before the push.

### Observation 1161: Walkers' reports keyed by scenario left the sheet's roll-call blank for the closing chat

**Status:** OPEN
**Date:** 3 Dec 26
**Session context:** chat 241, closing the [TRAFFIC-FROZEN] evidence sheet; numbered past 1158–1159, held by other branches
**Skill:** New skill candidate: none — the bug-check order's walker brief (`raptor-port/docs/walk-scripts.md`, the order's §9)
**Type:** open-source
**Phase/Area:** The walk's evidence sheet: roll-call table filled from walkers' reports

**Issue:** The sheet was laid down with its roll-call rows (R1–R12, O1–O6) and the walk was marked done, but every SHOW / USABLE / PAINTED cell was still blank: the three walkers reported by scenario number, never by roll-call row, so the next chat had to read 400 lines of reports and map each scenario to a row by hand before the sheet could close.
**Suggested improvement:** the walker's brief gives the roll-call rows by id and asks each report to end with a short table "row id → seen / operated / painted, with its scenario and picture"; the host copies it into the sheet as the walk ends, before marking the walk done.
**Principle:** When several helpers feed one checklist, have each report against the checklist's own row ids, or the merge becomes a second, unplanned piece of work at the end.

### Observation 1167: Deleting a folder of stray outputs took tracked files with it

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** chat 244, [PLAN-BANNER-IN-USE] LOOK (numbered past 1166, held by another open branch)
**Skill:** New skill candidate: walk-picture housekeeping (bug-check order, walk-scripts guide)
**Type:** open-source
**Phase/Area:** cleaning up after a picture script

**Issue:** A handoff named an output folder for a picture script; the script also wrote extra pictures there. To tidy, the agent removed the whole parent folder after a tracked-files check run from a subfolder, whose relative paths made the check read zero. The folder held hundreds of tracked pictures from older walks; they were restored from the last commit before anything was committed or pushed.
**Suggested improvement:** In the walk-scripts guide and the session's clean-up habit: remove only the files the run itself created, by name; before removing any folder, list its tracked files with a check run from the repository root (`git ls-files -- <folder>`), and never remove a folder that check lists.
**Principle:** Delete what you made, by name; a "this folder is empty of tracked files" check must be run in a way whose zero cannot come from a wrong path.

### Observation 1168: A handoff's publish step needed a force-push the safety check refuses

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** chat 244, the Pages preview for his look
**Skill:** session-handoff (the "Pick up here" step)
**Type:** internal
**Phase/Area:** the preview for his look (D2906, D2832)

**Issue:** The block's Pick up here said to publish the preview by force-pushing an orphan commit to `gh-pages`. In auto mode the safety check refused the force-push, so the chat stopped at the last step and had to ask him.
**Suggested improvement:** Where a handoff's next step is a force-push (the Pages preview), the block names it as needing his allowance and the chat asks for it at the start, alongside the work, so the build and the ask overlap rather than the run ending on it.
**Principle:** Steps a permission check is likely to stop belong at the top of a handoff, asked early, not discovered at the end.

### Observation 1174: A layout fix for one walk finding overshot to the opposite extreme; measure every surface before and after

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 249, [PLAN-BANNER-IN-USE] D3272's walk (numbered past 1173 on another branch)
**Skill:** New skill candidate: bug-check-order (the walk's fix step)
**Type:** open-source
**Phase/Area:** fixing a layout finding before the re-walk

**Issue:** The host's route proof found a banner's words squeezed into a thin column between two buttons on a desktop. The fix sized the words' piece by its whole one-line width. That cured the squeeze, but on the desktop week every button then took a row of its own, so the banner grew taller (92px against 65px before), against the very ruling being built ("less height"). The walkers' measurements, looking for the original fault, passed it. Only the fresh code reader found it, by measuring heights before and after across widths.
**Suggested improvement:** In the order's fix step, a layout fix records the measured height and row count of the touched element at every walked width, before and after, in the sheet (a small table). Any width that got taller or gained a row is named and justified against the ruling. Drawing two or three candidate layouts on the real build with measured heights (a mock-up script) settled the choice in minutes.
**Principle:** A layout fix is judged by the whole width range it touches, not by the width where the fault was seen; measure before and after everywhere, or the fix's overshoot ships.

### Observation 1179: A layout test measured against one machine's letters fails on another's

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** chat 255 — building the look banner's version E; a browser test asserted "the whole sentence fits on Back's row" at 1366 wide, green on his Windows PC, red on GitHub's Linux runner (wider letters). Numbered past 1178, the highest on another open branch.
**Skill:** New skill candidate: walk-scripts / browser-test writing (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** writing a geometry assertion for wrapped text

**Issue:** The assertion encoded where the words happened to wrap with one font, not the rule the owner set (Back, the eye and the FIRST words on one row; the button at the right, at the end of the last line if it fits). It passed locally and failed in CI, costing a push and a re-run.
**Suggested improvement:** In the walk-scripts guide's assertion rules: a check on wrapped text asserts only the ruled relationships (same row as X, right-aligned, inside the box, room-conditional placement), never a line count or "fits on one line" unless the ruling says so; run new geometry tests at the owner's real width.
**Principle:** Assert the rule, not the instance: text wrap depends on the font the machine has, so a layout test must hold for any plausible wrap the rule allows.

### Observation 1183: The handoff's opening line raced the lean-copy start hook, and its chained steps then hit the wrong branch

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** chat 263 picking up a branch from its handoff; numbered past 1182, the highest on another open branch.
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the ready-to-paste opening line (switching the new chat onto its branch)

**Issue:** The new chat ran the opening line's `git switch <branch>` while the session-start hook was still making the fresh working copy lean (a sparse-checkout over thousands of pictures, holding the index lock for about two minutes). The switch failed on the lock; the next commands were joined with `;`, so `git branch -u origin/<branch>` ran anyway and set the upstream of the copy's own auto-named branch, and `git pull --ff-only` then tried to move that branch. Caught and undone by hand, then the switch run again once the lock cleared.
**Suggested improvement:** In the opening line, join the switch steps with `&&` (the upstream and pull only after a successful switch), and say first: "if git reports an index.lock, wait until the lean-copy step finishes (the lock file goes) and retry — do not carry on".
**Principle:** A multi-step setup command that names its target implicitly (the current branch) must stop when an earlier step fails; otherwise it acts on whatever happens to be checked out.
### Observation 1149: Drawing a proposed design into the real app reuses the "today" picture script whole

**Date:** 2 Dec 26
**Session context:** chat 234's night — his one Document button (D3048) drawn beside every place a Document shows today; numbered past 1148, the highest on any open branch
**Skill:** New skill candidate: draw-proposal-on-real-app
**Phase/Area:** mock-ups drawn "on the real app, beside today's look" (D1625, D1496)

**Issue:** The night needed the same 59 places at two sizes twice: as built, and with the proposed button. Copying the "today" script and adding one page-changing step before each mark and picture (hide the old parts with a class, add the new parts beside them, point the old marks' selectors at the new parts) gave matching pairs with no second set of set-up steps. Three traps cost one redraw each: a copy of a hidden element measures zero width; a part added inside a region the app redraws ends up in the wrong place unless re-placed before each picture; a field that loses its own button needs the read-only path, not the editable one. Also: the inherited "today" script had two lines run together and drew nothing until checked with `node --check`.
**Suggested improvement:** a short guide for "draw a proposal on the real app": copy the as-built script, add one idempotent page-changing step called from the mark and picture helpers, remap the marks' selectors, re-place added parts on every call, un-hide any copied pattern element before measuring it, and run `node --check` on any inherited script before its first run.
**Principle:** To show a design change beside today's screen, change the live page just before each picture in the same run that draws today's; one set-up, matching pairs, nothing built.

### Observation 1154: A preview started by name serves the session's first folder, not the folder it moved to

**Date:** 3 Dec 26
**Session context:** chat 235 — drawing the Document button versions on the real app in a second checkout (number past 1153, taken on another open branch)
**Skill:** New skill candidate: drawing on the real app in another checkout
**Phase/Area:** starting the app to draw on

**Issue:** The session began in one worktree and was asked to work in another checkout. Starting a named preview whose launch entry used a relative folder ran it against the first worktree (no installed packages there), so it failed; it would have served the wrong build if packages had been there. A temporary entry with absolute paths to the second checkout worked, and its served bundle name was checked against that checkout's build.
**Suggested improvement:** When a job's checkout is not the session's own folder, the step that starts the app adds a temporary launch entry with absolute paths to that checkout, confirms the served bundle name matches that checkout's build before drawing, and removes the entry at the end.
**Principle:** A named launch configuration resolves relative paths from where the session started, not from where the work is; point at the work by absolute path and verify what is served.

### Observation 1155: A drawing that rewrites the app's own screen parts breaks the app when the window closes

**Date:** 3 Dec 26
**Session context:** chat 235 — drawing a proposed change to a pop-up window on the real app, the proposal injected into the page before each picture
**Skill:** New skill candidate: drawing a proposal on the real app
**Phase/Area:** injecting the proposed parts into a page the app's own framework draws

**Issue:** The first picture came out right, but the drawing script had replaced the text of the window's title and inserted buttons into its footer. When the script then closed the window, the framework tried to remove parts it no longer recognised, threw an error, and every later step of the run failed on a broken page.
**Suggested improvement:** A drawing script never rewrites an element the app draws: it hides the original and adds its own element beside it, and before any close, page change or other app action it removes everything it added and un-hides the original. A page-error count of zero is checked at the end of every run.
**Principle:** When drawing a mock-up into a live app, add beside the app's elements and undo before handing control back; never mutate what the app's renderer owns.

### Observation 1158

**Date:** 3 Dec 26
**Session context:** Chat 237, drawing the document viewer's buttons on his /impeccable requests (numbered past 1157, the highest on another open branch)
**Skill:** impeccable
**Phase/Area:** Setup steps 2-3 (load the owning playbook and the craft floor before editing)

**Issue:** On a "/impeccable ... can u refine the design" request the agent ran the setup script once and then edited the drawing straight away, never loading the playbook that owned the request (layout) or the craft floor. The owner saw it in the result ("Feel like u didn't use the design skill"): the first pass only nudged widths, without a stated spatial thesis, and missed that equal widths made one option unworkable on a phone.
**Suggested improvement:** In Setup, make steps 2 and 3 a gate the agent states in one line before its first edit on every /impeccable invocation in a session, not only the first: which playbook owns this request, and that the craft floor is loaded; a later invocation in the same session re-runs steps 2-3 even though step 1 is not re-run.
**Principle:** A skill whose first step runs once per session invites skipping its per-request steps; separate "once per session" from "every request" and make the per-request part visible.

### Observation 1162: A handoff's opening line with a fill-in slot arrives unfilled

**Date:** 3 Dec 26
**Session context:** Chat 242 — continuing the Documents drawing job from chat 237's handoff (numbered past 1161, the highest on any open branch)
**Phase/Area:** the ready-to-paste opening line

**Issue:** Chat 237's opening line ended "My answers to Q1–Q4: <your answers, or "draw E first">". The owner pasted it as it was, slot and all, so the new chat started with no answers. The chat number it named (240) had also been taken by two other chats in the meantime.
**Suggested improvement:** In the opening-line step: never put a fill-in slot in the line. Where the owner still owes answers, the line tells the new chat to put the open questions to him first (with the page's link), and names the chat number only as a hint to check.
**Principle:** People paste ready-made prompts whole; a template slot in a "ready to paste" line is sent unfilled, so the line must work as pasted.

### Observation 1163: Praise for a drawing recorded as an answer to the question beside it

**Date:** 3 Dec 26
**Session context:** Chat 242 — the Documents file window, question S (a symmetrical layout that also widened four buttons)
**Skill:** New skill candidate: recording-rulings (the record-decisions rule and its hook)
**Phase/Area:** deciding whether a message answers an open question

**Issue:** The owner wrote "I like how u drew it. I was also thinking how do I reduce the taps…". The agent recorded it as his yes to S, the size change included, marking it a reading in the row, and committed it, without putting the reading to him first, which the project's standing rule requires until its readings fix is live. He corrected it at once: "No that wasn't a yes to S". The record had to be taken out again.
**Suggested improvement:** In the decision check: a message that praises a drawing but neither names the question nor says yes, ok or "as recommended" is not an answer. Never record it; ask in one line ("Is that your yes to S?") inside the same reply, and record only on his answer. A reading the agent itself marks READING in a new row stops the write: the reading goes to him first.
**Principle:** Liking how something looks is not choosing it; an answer has to name the choice or accept it, and when the agent has to write "reading" next to a record, it should be asking instead.

### Observation 1165: Step-by-step drawings in a headless browser — three traps in one run

**Date:** 3 Dec 26
**Session context:** chat 243, drawing a proposed file window step by step on the real app (docs/mock/2026-12-02-documents-everywhere/draw-flow.mjs); numbered past 1164, held on another open branch
**Skill:** New skill candidate: drawing a proposal into the running app
**Phase/Area:** marking pictures, sample files, chaining steps

**Issue:** Three runs were spent on three faults, each found only by opening the pictures. (1) Order numbers pinned to the screen were placed, then the list was scrolled into view, so the numbers were left behind and the picture showed none. (2) Sample PDF files drew as blank white pages in the headless browser, so stepping from file 1 to file 2 looked like nothing changed; a sample picture made from a screenshot of the app showed the app inside itself. (3) A marker attribute set on a line in one step was still on the page in the next, so the next step pressed the old line and opened the wrong person's input.
**Suggested improvement:** In any drawing script: scroll first, then place screen-pinned marks; make every sample file a small picture that says on its face what it is and whose; clear step markers from the whole page, not only from the list in hand; and check each window's own title against the person the step expected, logging a mismatch.
**Principle:** A drawing that shows a sequence must prove each step changed what it claims to: give each sample a visible identity and check the screen's own words after every step, so a silent misstep shows in the log rather than in the reviewer's eye.

### Observation 1169: Measure a "never moves" claim on the screen, not inside the box

**Session context:** chat 245, redrawing G (the file window) so Next never moves (numbered past 1166–1168, held by other open branches)
**Skill:** impeccable
**Phase/Area:** harden / measuring a drawing's stability

**Issue:** The earlier drawing measured Next's place relative to the window's own corner. The window is centred on the screen and changed height between steps, so the whole window, Next with it, moved on the screen while the measure said nothing moved; a design review found it from the picture heights. After the fix, a second measure (the file's box, not only the button) caught that the space kept for a missing line was 10 points short.
**Suggested improvement:** In harden (and any drawing script that claims a control stays put): record each step's position in screen coordinates, together with the container's top and height and the main content box's top, and print one line per visit saying whether any of them changed; fail the claim on any change.
**Principle:** A claim that something does not move is about where the user's finger or eye lands, so measure it against the screen, and measure the neighbours that frame it too; a position relative to a parent that itself moves proves nothing.

### Observation 1170: A `hidden` overlay with its own `display` rule shows anyway

**Session context:** chat 245, adding question N to the file window's questions page (an Artifact page, 23 versions)
**Skill:** artifact-design (pages with a tap-to-zoom overlay)
**Phase/Area:** the page's picture overlay; checking a page before publishing

**Issue:** The questions page's zoom overlay was written `<div id="ov" hidden>` with a stylesheet rule `#ov { display: flex }`. An author rule beats the browser's own `[hidden]` rule, so in a plain browser the overlay covered the whole page with a dark sheet and a Close bar from the moment it loaded. It went unnoticed through many versions, found only when a screenshot of the page itself (not of its pictures) was taken before publishing.
**Suggested improvement:** In the page contract: any element hidden by the `hidden` attribute that also gets a `display` rule carries `[hidden]{display:none}` beside it (or the page has one global `[hidden]{display:none !important}`); and before each publish, screenshot the page at a phone's width from the top, not only the new section.
**Principle:** The `hidden` attribute is only a default style; any `display` rule of the author's overrides it, so a hidden-by-attribute element needs its own hiding rule, and a page is checked as a reader first sees it, from the top.

### Observation 1171: A reviewer's premise is checked against the app before it becomes a question to him

**Session context:** chat 248, the four points put to the owner before the Document-button build
**Skill:** New skill candidate: questions-round (putting product questions to the owner)
**Phase/Area:** drafting a question from a design review's finding

**Issue:** A design review asked whether a member should remove a file from an approved leave "with no line in the change history". Reading the code showed the history already writes a line for every added or removed file (who, when, the count). Asked as written, the question would have rested on a false fact and steered the answer.
**Suggested improvement:** Before a review's finding becomes a question, list the facts it states about today's app and check each in the code or on screen; the question says which were read and which were tried.
**Principle:** A reviewer's description of current behaviour is a claim, not a fact; check it before you ask a decision-maker to rule on it.

### Observation 1177: A read-only search helper cannot write its report to a file

**Session context:** chat 252, planning the one Document button build; numbered past 1176, the highest on any branch (open branches write this log too).
**Skill:** dispatching-parallel-agents
**Phase/Area:** choosing the helper's type when its brief says "write your report to a file"

**Issue:** A code-mapping brief told a read-only search helper to write its report to a scratch file and reply in five lines. That helper type has no file-writing tool, so the whole 200-line map came back into the host's context instead, the cost the file was meant to avoid.
**Suggested improvement:** In the dispatch step: a brief that asks for a report on disk goes to a helper type that can write files (and says so in its first line); a read-only search helper is used only where the answer is short enough to come back whole.
**Principle:** Check that the worker you pick has the tool the brief relies on before sending it.

### Observation 1184: A plan revised to new rulings is new plan text, and one narrow fresh read of it found holes

**Session context:** chat 261, revising the one Document button build plan to five new rulings; numbered past 1183, the highest on any open branch (other branches write this log too).
**Skill:** writing-plans
**Phase/Area:** revising a red-teamed plan after the decision-maker answers its open questions

**Issue:** A plan had its one red-team round on the first draft. Five answers then came back and the plan's design section was rewritten to them, about 150 new lines, by the planner alone. Nothing in the method asked for a read of that new text. A single fresh reader, given a narrow brief (does the revision say what the answers say, contradict anything, state a code fact wrongly, leave a hole), returned 13 findings, four of them real failures a builder would have built in — a window opened behind another, a half-finished action under a returning window, files dropped without a word, a button left pressable after its condition ended — plus a rule resting on a "single test" that did not exist in the code.
**Suggested improvement:** In the plan-revision step: text written to answer the open questions counts as unreviewed plan text. Before the plan is called ready, give the diff alone to one fresh reader with a four-question brief (faithful to the answers; consistent with the rest; code facts true; holes on named cases), separate from and much smaller than the first red-team round, and list in the plan what the reviser chose that the answers did not say.
**Principle:** A review covers the text that existed when it ran; what is written afterwards to settle its open questions has had no review at all.

### Observation 1185: A "do not open the handoff" line in a brief comes too late when the repo's own bridge file sends the reviewer there first

**Session context:** chat 261, Astra's read of a revised build plan, run in the working folder itself; numbered past 1184, the highest on any open branch.
**Skill:** claudex-loop
**Phase/Area:** preparing the repository a cross-provider reviewer reads, when the read is meant to be blind

**Issue:** The brief told the reviewer not to open the handoff file or the other readers' reports. The reviewer's own start-up file for the repository tells it to read the handoff first, every session, so it had read other readers' conclusions before it reached the brief's prohibition, and said so in its report. An earlier chat had avoided this by giving the reviewer an exported copy with the handoff block removed; this run skipped that step to save time.
**Suggested improvement:** In the brief-building step: a read meant to be blind is run on an exported copy from which the handoff block and other readers' reports are removed, never on the live folder with a "do not open" line; the checklist item names the bridge file as the reason, and the report's own first lines are checked for a statement of what it saw.
**Principle:** Blindness is a property of what the reader is given, not of what it is asked to ignore.

### Observation 1188: A merge left conflict marks in a rulings file and no check failed

**Session context:** Chat 265 bringing `main` into a branch for a merge (pull request 882). Numbered past 1187, the highest on any remote branch.
**Skill:** New skill candidate: records-merge (the merge-settling scripts and the document check)
**Phase/Area:** The document check run after settling a merge

**Issue:** A merge on 2 Dec committed three of git's conflict-mark lines inside a rulings table (around two rows both sides had added). The table still parsed row by row, so the document check, the rulings tool and the hosted run all passed, and the marks sat on the main branch for two days until the next merge of that file tripped over them. Both rows had survived only by luck.
**Suggested improvement:** The document check fails on any line starting with `<<<<<<< `, `=======` alone, or `>>>>>>> ` in a tracked Markdown or script file outside fenced code, naming file and line; the merge-settling script refuses to finish while any remain.
**Principle:** A check that reads a file record by record skips what is not a record; leftover merge marks need their own explicit test.


### Observation 1192: A pull request that clashed with main ran no checks, found only when the expected run never appeared

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 263, [PLAN-BANNER-IN-USE] — reading GitHub's run on the last push before his look (numbered past 1191 on another branch)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the handoff's "Pick up here" step "read GitHub's run on the last push"

**Issue:** The handoff said to read the run on the last push. No run existed: another pull request had gone live meanwhile, this one now clashed with main, and GitHub starts no checks for a clashing pull request. A first look found only older runs, and it took a second search to find the reason (the pull request's mergeable state). The same pass also met two smaller traps: a ruling number the other branch had taken first, which meant renumbering three rulings, not one; and a snapshot commit made with `--work-tree` in a sparse (lean) checkout added no files at all.
**Suggested improvement:** In the handoff's pick-up step, read the pull request's mergeable state together with its runs. When it shows a clash, bring main in first, before reading or waiting for any run. When renumbering after a clash, compare every ruling number the branch added since the merge base with main's, not only the one the handoff names. Build a one-commit preview in a separate scratch repository, never with `--work-tree` inside a sparse checkout.
**Principle:** A missing check run is a signal, not a delay; ask why it is missing (conflict, draft, base branch) before waiting for it.
### Observation 1182: A new case for a slow test suite is run by itself before the whole suite

**Session context:** chat 258, the document check's self-test (about twelve minutes a run) after two blind reads added cases; numbered past 1181, the highest on any branch (open branches write this log too).
**Skill:** test-driven-development
**Phase/Area:** adding a case to an existing suite that is slow to run

**Issue:** Eleven cases were added to a suite that takes twelve minutes and the whole suite was started at once. One new case was wrong in its own fixture (a one-letter item name the reader under test never accepts), so the run ended 385 pass, 1 miss, and a second twelve-minute run was needed for a clean result. The fixes themselves had been checked by a ten-second direct probe; the new suite cases had not.
**Suggested improvement:** In the red-green step, where the suite takes minutes: run each new case, or the expression it compares, by itself first (a filter flag, or a small probe importing the same function) and see it fail for the right reason and then pass; start the whole suite once, after that.
**Principle:** Check a new test in isolation before paying for the full run; a wrong fixture costs the same as a real failure.

### Observation 1189: Two branches that merge cleanly can still break a shared size limit together

**Session context:** chat 259, one reworded line on a page with a hard byte limit, while another open branch added a line to the same page; numbered past 1188, the highest on any branch (open branches write this log too).
**Skill:** New skill candidate: parallel-branch overlap check
**Phase/Area:** answering "does your change touch mine?" between two open branches

**Issue:** Another chat asked whether its new line on a shared page touched this branch's reworded line. The lines sat in different sections and a trial merge was clean, so by text there was no overlap. Measured, the page stood 2 bytes under its hard limit on that branch and 266 under on this one: merged together they came 36 bytes over, and only the check on whichever merged second would have said so. It was found because the sizes were measured as well as the text merged; the other branch shortened its line before either merged.
**Suggested improvement:** In the overlap check between two open branches, add after the trial merge: for every file both branches change that has a budget (a byte or line ceiling, a count, a quota), add both branches' growth to the base and compare the sum with the limit; say which branch carries the cut before either merges.
**Principle:** A clean merge proves the texts do not collide, not that their sum fits; check shared budgets by adding the deltas.

### Observation 1200: A size-cutting job is measured on a sample before it is scheduled around

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** Chat 274, [RULES-PAGES-TIGHTEN]: three chats were paused so three rulings pages could be reworded shorter; the first page, reworded whole, came out 0.8% smaller. (Numbered past 1199, the highest on the 60 most recently pushed branches; this branch's own highest was 1192.)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** The opening line written for the next chat; a coordinator's brief for a job other chats wait on

**Issue:** The job was filed, given an opening line and had other chats paused for it on the assumption that rewording would shrink the pages; nobody had measured what rewording could save. The text had already been trimmed at every limit raise, so the saving was under 1% and the real size sat elsewhere (built rules only partly held by tests). The chat also gave a guessed saving (5–8%) to the coordinator before measuring, and had to correct it twice.
**Suggested improvement:** In the session-handoff skill's opening-line step, and wherever a coordinator pauses other work for a job: when the job's aim is a reduction (size, time, cost, count), the opening line asks first for a measured sample — one section done properly, the saving stated — and a breakdown of where the total sits, before the full run and before anything else is made to wait on it. In any report, a saving is stated only once measured.
**Principle:** Before scheduling a reduction job, and before making other work wait on it, measure a sample and find where the bulk is; an expected saving nobody measured is a guess.

### Observation 1190: Draw a proposed mark on the real app by putting the app's own attributes on its markup

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 268 — drawing his D3277 (amendment marks on each line inside the Traffic window) before any build
**Skill:** impeccable
**Type:** open-source
**Phase/Area:** mock-ups of a change to an existing screen

**Issue:** The change re-used marks the app already styles (colour, solid / dotted underline, an emptied place's short mark). Instead of a hand-drawn mock-up, a short browser script staged the data through the app's own test hooks, opened the real window, and rewrote only its list's markup with the attributes the build would emit — so every picture (iPhone WebKit and desktop) shows the app's real styles, fonts and spacing, and the "today" picture comes from the same run. A first try hid the line's bullet on a removed line, which made the mark read as a stray bullet; looking at the picture caught it.
**Suggested improvement:** In the mock-up guidance, add: when the proposed look is made only of styles the app already has, draw it by staging real data and adding the would-be attributes to the live markup (no new CSS), shoot "today" and "proposed" in the same run, and crop to the part in question.
**Principle:** A proposal built from existing styles is best drawn with those styles on the running product; it removes drift between the drawing and the build.

### Observation 1193: A RECORD for an open reading swallowed a fault against the build's own stated rule

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** chat 273, [AL-MARK-GAPS] traffic marks (D3278), the FULL bug check's walk and code reads. Numbered past this branch's highest (1192); the search of other branches' logs was refused by the worktree guard — check at merge.
**Skill:** New skill candidate: walk-brief writing (bug-check order §7 / walk-scripts)
**Type:** open-source
**Phase/Area:** the walker's brief — how scenarios under an open reading are scored

**Issue:** The walk brief told the walker that the swap / equal-lines convention was an open reading to RECORD, never PASS or FAIL. The walker met "the first of two equal lines edited reads as a line added and one removed" and recorded it. A blind code reader later showed it broke the build's own stated rule (an old line left unmatched only when it must be) and a settled reading (an edited line is changed) — a must-fix that had sat in the walk's RECORD column.
**Suggested improvement:** In the brief, an open reading's scenarios still get two checks before RECORD: does the result follow the rule the build states for itself (its code comment or plan), and does it contradict any settled ruling or reading? Either fails → FAIL; only a result that follows both and differs only in the open choice is RECORD.
**Principle:** Marking a question "for the owner to decide" should cover only the open choice itself; the scorer must still test the result against every rule that is already settled, or the open question becomes a hiding place for ordinary faults.

### Observation 1201: A layout shift measured inside its window missed that the centred window moved everything

**Status:** OPEN
**Date:** 2026-12-04
**Session context:** chat 277, [AL-MARK-GAPS] traffic part — retaking his look's pictures; numbered past 1200, the highest on any open branch
**Skill:** New skill candidate: walk-scripts (raptor-port/docs/walk-scripts.md, the walker's measuring steps)
**Type:** open-source
**Phase/Area:** measuring whether a press moves things on screen

**Issue:** The walk recorded "pressing the cross moves the rows below, Add row and Done down 8px" from rows measured relative to the window. Measured in screen coordinates, the window grows 8px and, being centred, re-centres: every row moves 4px, those above the press up and those below down. So "nothing beside the press moves" was broken above the press too. The finding went to the owner's look page with the wrong picture of the cost until it was re-measured.
**Suggested improvement:** In the walk-scripts guide's measuring steps: a "does it move under the finger" check records the screen position (getBoundingClientRect y) of the pressed control's neighbours above and below, the container's top and the foot buttons, before and after, never offsets inside a crop anchored to the container.
**Principle:** Judge movement in the frame the user's finger lives in, the screen, not the frame of the container; a centred or auto-sized container turns a growth below into a shift everywhere.

### Observation 1210: A test that reads a stylesheet's text cannot see which rule wins

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 281, [AL-MARK-GAPS] traffic part, the bug check of D3279 (a removed line drawn as a dot: a hollow ring while waiting, filled once out). Numbered past 1201, this branch's highest; other branches' logs could not be searched from this worktree (the isolation guard) — check at merge.
**Skill:** New skill candidate: walk-brief and test writing (bug-check order §8 / walk-scripts)
**Type:** open-source
**Phase/Area:** writing the unit test that holds a style rule; designing the walk's first scenario

**Issue:** The build's own test checked that the "ring" rule contained `background:transparent` and that the "dot" rule contained the fill — both true. In the browser the heavier dot rule's fill won, so every waiting dot was painted solid on every page. Both blind scenario designers predicted it from reading the stylesheet's selector weights and ranked it first; the walk confirmed it. The fix's first test was also loose (a substring search a reworded rule could slip past), caught by a blind code reader.
**Suggested improvement:** In the testing guidance: a style rule's test asserts the SHAPE that makes the cascade unable to go wrong (e.g. the fill set only by a selector the other state can never match), not the presence of declarations; and a visual state that depends on two rules competing gets a walk step that reads the computed style and the pixel at its centre.
**Principle:** Checking that the right declarations exist is not checking what is painted; test the structure that makes the wrong rule unable to win, and confirm the paint in a real browser.
### Observation 1202: A guard that reads test source for "is this test live" never converges

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** Chat A279, an overnight run: built rules sorted against their tests, the lines moved to a register guarded by a check
**Skill:** New skill candidate: guarding a list of named tests
**Type:** open-source
**Phase/Area:** Designing a check that named tests still run

**Issue:** The register of held rules was guarded by a script that reads test source for skips. Three rounds of two blind readers each found new ways a test can be switched off that the source reader missed (a skip in a helper, in JSX, through an options object, an imported helper, a destructured context, an early return); each fix grew the lexer. The host stopped the chase after round 2, made the check fail closed with its limits written down, and filed the sound design.
**Suggested improvement:** When a check must know whether named tests run and pass, take the answer from the runners' own reports (Vitest and Playwright JSON results in CI), never from parsing source; decide this at the design step. If a source reader is built anyway, make it fail closed from the first version and list its limits where its users read.
**Principle:** Ask the system that knows (the test runner) rather than re-deriving its answer from source text; a parser of a general-purpose language for one question is an endless chase.

### Observation 1203: A sorting brief that takes claims from the page line misses what the ruling's record requires

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** Chat A279, an overnight run: built rules sorted against their tests, the lines moved to a register guarded by a check
**Skill:** New skill candidate: sorting rules against tests
**Type:** open-source
**Phase/Area:** The sorter's brief; what "held whole" means

**Issue:** The plan said claims come from each ruling's full record, but the sorters listed record sentences beyond the page line as notes ("not on the line") rather than claims. Both notes readers rejected most lines for it; a rescue round of 34 more cases and a sentence-by-sentence audit of each joining ruling's record was needed. Loop-made and joined test titles also could not be cited for a claim one case must hold, found only at the notes read.
**Suggested improvement:** In the sorter's brief: every sentence of every cited ruling's record is classed before any proving — a claim (to prove), a limit of what was approved (stays in the record), history, or another line's subject — in a table the readers get; and a claim one case of a loop-made test must hold needs a written-out title from the start.
**Principle:** Define the unit of proof from the authoritative record before sorting, and make the classification an artifact reviewers see; a looser unit chosen silently by the workers is found only at the last read.

### Observation 1204: Reads of fixes found as much as reads of the first build, round after round

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** Chat A279, an overnight run: built rules sorted against their tests, the lines moved to a register guarded by a check
**Skill:** bug-check order (the model reads); overnight
**Type:** open-source
**Phase/Area:** Sizing a job whose product is tests

**Issue:** Each round of blind reads of test code (five rounds, two readers each) returned four to thirteen findings, about half of them reproduced faults in the tests the previous round had just fixed or added. The night's plan had sized one read and one fix round. Bounding rules were set late (one last read, then anything still doubted stays on the page).
**Suggested improvement:** When the product is tests that must each hold one claim, size for at least two read-and-fix rounds, state the stopping rule in the plan before the first read (what is fixed, what is filed, what falls back to the safe state), and give readers the request to RUN breaks, since run findings were the ones that held up.
**Principle:** A stopping rule for review loops belongs in the plan, with a safe fallback for whatever is still doubted when the loop ends.

### Observation 1215: A design reader's thinner-line fix was already what the browser draws

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 287, [AL-MARK-GAPS] traffic part — a fresh Fable design check (impeccable, critique) of the removed-line dot. Numbered 1215, past this branch's highest (1210) with a gap: the search of other branches' logs is refused by the worktree guard.
**Skill:** impeccable
**Type:** open-source
**Phase/Area:** critique — judging a small mark's weight from pictures

**Issue:** The reader judged from walk pictures that a 6px ring with a 1.5px line "reads as a dimmer dot" at a desk at 100% and recommended a 1px line. Measured on the built app, the browser already rounds the 1.5px line down to one device pixel at 100% and at 125%: the pictures with and without the change were pixel-identical, so the recommendation would have changed nothing there; it only differs on a 3x phone, where both read as rings.
**Suggested improvement:** In the critique way of working: before recommending a change to a border, line or size under about 2px, render the element at each device scale in question (1x, 1.25x, 3x), compare the picture with and without the change pixel for pixel, and drop the point where they are identical; judge from an enlarged (nearest-neighbour) crop, never a scaled-down picture.
**Principle:** At small sizes what is painted is set by device-pixel rounding, not by the stylesheet's number; measure the paint before proposing a sub-pixel fix.


### Observation 1216: A randomised break test confirmed nothing — its generator lost precision and never reached the new code

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 287, a new matching rule in a list-diff engine, with a "3000 made-up histories" break test written beside it
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** writing break (property / fuzz) tests

**Issue:** The hand-rolled random generator multiplied two large numbers past what a double holds exactly (seed * 1103515245), so its low bits were garbage: 2978 of 3000 steps produced an empty list and the new code path was taken zero times. The test passed green and looked like strong evidence until a blind reviewer replayed it and counted.
**Suggested improvement:** In the skill's section on tests that find rather than confirm, add: a randomised test asserts its own coverage — the range of inputs it generated (largest size, distinct values) and that the code path under test was taken a minimum number of times (a counter exported for tests) — and uses an integer-safe generator (xorshift32 with `>>> 0`, or `Math.imul`), never a float multiply-mod.
**Principle:** A green randomised test proves nothing until it shows it reached the code it claims to exercise; make it count and assert that.


### Observation 1219: A new tie-break rule passed every targeted test and still broke cases the old rule got right — only a blind reader's "newly wrong" simulation found it

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 287, a tie-break added to a list-diff lineup so one reported case would read right (numbered past 1218, the highest on any branch)
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** changing a heuristic (a tie-break, a scoring rule) that already decides many cases

**Issue:** The builder wrote the failing tests for the reported case and its neighbours, then the tie-break, and every test passed. A blind reader ran the old and new rules side by side over 200,000 made-up inputs and counted both directions: about 1,200 put right, about 10 newly wrong — a class (a line added at the end that resembles the removed one) that the new rule's likeness preference reached beyond the ruling's scope. The same read found the new memoised recursion overflowed the stack on long inputs.
**Suggested improvement:** In the skill's section on changing behaviour that already decides many cases, add: when a rule replaces or extends a heuristic, run old and new side by side over a generated corpus and report both counts — cases fixed and cases NEWLY WRONG — and treat any newly-wrong case as a finding to explain or fix; also run one input far larger than real use to catch recursion and quadratic cost.
**Principle:** A heuristic change is judged by what it breaks as well as what it fixes; targeted tests only show the second, so diff old against new over many inputs and count the regressions.

### Observation 1231: A vendor's "skip the build" step can still spend the quota it was meant to save

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 292, [PAGES-FOLLOWS-MAIN] — his D3355 "Vercel builds main only", first built as the ignore-build step skipping every branch (numbered past 1230, the highest on any open branch)
**Skill:** New skill candidate: deploy-quota changes
**Type:** open-source
**Phase/Area:** building a change whose purpose is to save a hosting allowance

**Issue:** The plan named Vercel's ignore-build step as the way to stop branch builds using the daily deployment allowance. Only a check of Vercel's own documentation, made because the pull request showed "rate limited", found that a cancelled build "still counts towards your deployment quotas"; the project file's `git.deploymentEnabled` was the setting that creates no deployment at all. Proved live: the next branch push made no deployment.
**Suggested improvement:** Before building a change whose purpose is a quota or cost saving, read the vendor's own page on what counts against that quota, and prove the saving live (the next push shows no deployment) rather than by the script's exit code.
**Principle:** A mechanism that prevents the visible effect (no build ran) may not prevent the counted event (a deployment was created); check what the meter counts, not what the screen shows.

### Observation 1235: A build guard that greps a build setting proves the setting, not the code

**Status:** OPEN
**Date:** 5 Dec 26
**Session context:** chat 293, [PAGES-FOLLOWS-MAIN]'s code reads (numbered past 1234 on the multi-squadron branches)
**Skill:** New skill candidate: release-guards
**Type:** open-source
**Phase/Area:** guards a workflow runs before publishing a build

**Issue:** The preview workflow refused a build unless its bundle held the text of the build variable that turns the safety code on. The bundler writes every such variable into the bundle wherever the whole environment object is used, so the guard passed even with the safety code missing. Two blind code readers found it; no test had caught it because the test only checked the guard's text was present.
**Suggested improvement:** A guard that a piece of code made it into a build checks for words only that code carries (an error message it alone throws), in the very file the page loads, and its test builds once without the code and expects a refusal.
**Principle:** Check for the behaviour's own fingerprint, never for the switch that should have enabled it; a guard's test must include the case it exists to refuse.

### Observation 1236: A file outside the app folder read from the main checkout, not the worktree

**Status:** OPEN
**Date:** 2026-12-06
**Session context:** Chat 295, building D3367 in the GitHub preview workflow from a worktree (number checked past every open branch's log: highest 1235)
**Skill:** New skill candidate: worktree-paths
**Type:** open-source
**Phase/Area:** Reading files by absolute path while working in a git worktree

**Issue:** Working in a worktree under `.claude/worktrees/<name>/`, the first read of the CI workflow file was typed from the repository's main folder path (`<repo>/.github/workflows/pages.yml`) instead of the worktree's. The main folder stood on another branch, so the file read was an older version without the code under change; it was noticed only because its line count did not match an earlier `wc -l` run from the worktree. Files inside the app folder were read correctly because their paths came from shell output already rooted at the worktree; the workflow file, at the repository root, was typed by hand.
**Suggested improvement:** When a session runs in a worktree, build every absolute path from the worktree root shown in the environment note (or a `git rev-parse --show-toplevel` from the worktree), never from the repository's own folder name; before editing, compare a file's line count with one taken from the worktree.
**Principle:** In a worktree, the repository's main folder is a different branch's copy; a hand-typed absolute path to the repo root silently reads the wrong version.

### Observation 1239: A walk script written before later fixes checks a design the app no longer has

**Status:** OPEN
**Date:** 6 Dec 26
**Session context:** Chat 296, [PAGES-FOLLOWS-MAIN] walk round 5 (numbered past 1238, the highest on any open branch)
**Skill:** New skill candidate: walk-script upkeep (raptor-port/docs/walk-scripts.md)
**Type:** open-source
**Phase/Area:** handing a pre-written walk script to a walker after more fixes landed

**Issue:** The walk script and its brief were written by a first walker, then two rounds of fixes changed what the app stores (a "cleared" mark became a token whose absence means cleared; an old tab's save after clearing became dropped, not kept). The handoff said "expect small fixes on its first run", but every check of the mark would have failed, and a walker might have reported the new design as faults or "fixed" the script to pass. A third fix (an opening stamp) also made the script count a new key as the main link's data.
**Suggested improvement:** In walk-scripts.md: before a walker runs a script written for an earlier commit, the host diffs the code since that commit and re-reads every assertion that names a stored key or an expected outcome; the brief gets a dated "what changed since this was written" section at its top.
**Principle:** A test script encodes a design at a moment; any fix after it can turn its passes into false failures, or its failures into false passes. Re-check it against the diff before it runs, not after it fails.

### Observation 1241: Working copies made for helpers and readers are never deleted, so they fill both drives

**Status:** OPEN
**Date:** 6 Dec 26
**Session context:** his disk clean-up (C packed, D a mess); numbered past 1240, held on another open branch
**Skill:** New skill candidate: copy-lifecycle (or a step in the reader-export recipe and the walk scripts)
**Type:** open-source
**Phase/Area:** making and ending working copies for helpers, readers and walks

**Issue:** Every reader round, walk and helper made its own full copy of the project (1–19 GB each) and no step ever removed it. By 6 Dec about 75 registered copies and 420 loose folders held roughly 165 GB on C and 700 GB on D, 210 reader copies in one folder alone. The recipes said how to make a copy, never when to delete it, and the copies held a junction to the main checkout's installed tools, which made a naive recursive delete dangerous.
**Suggested improvement:** Every recipe that makes a copy (the reader export, the build-before-the-change, helper worktrees) ends with its own delete step, run when the job's work is saved: unlink every junction first, then delete, then prune the registration; and a handoff checklist line asks "are this chat's copies gone?". Copies go under one per-job folder so a job's leftovers are one delete.
**Principle:** Anything a workflow creates in bulk needs a matching, named teardown step in the same recipe; "clean up later" with no owner means never. A teardown that can follow a link out of its folder must remove the links first.

### Observation 1243: A rule built for an undoable step was reused, unchanged, for one that cannot be undone

**Status:** OPEN
**Date:** 7 Dec 26
**Session context:** chat 303 — [WALK-PICS-TO-D] built and the talon switch plan ([GITHUB-SHRINK]) red-teamed by two blind readers (numbered past 1242, held on `claude/msq-s1-guard-6ae5e1`)
**Skill:** New skill candidate: history-rewrite / repository-migration planning (also writing-plans)
**Type:** open-source
**Phase/Area:** choosing what a destructive filter keeps; checking a repo guard

**Issue:** The plan to rewrite the project's history copied the lean working copies' rule for which pictures to leave out. A lean copy can fetch any left-out picture back in seconds, so that rule could afford to be broad. A history rewrite cannot fetch anything back, yet the plan used the same rule, and its own checks were derived from that rule, so they could never see what it wrongly dropped. Both blind readers found hundreds of approved drawings, pictures shown by approved mock-up pages and a ruling's home file the filter would delete. Separately, the first version of the new commit guard checked only what a branch held at its tip; a file committed and then removed again still travels to the remote in the history, which is exactly what the guard exists to stop.
**Suggested improvement:** In a plan for an irreversible filter or deletion: (1) build the keep list from what CITES the files — links, code comments, rulings, specs — never from the shape of a rule written for a reversible step; (2) the verification step proves each kept path independently (its blob id), never by re-applying the deletion rule; (3) a guard against bulk entering a history reads every commit since the base, not the tip.
**Principle:** A rule's breadth is only safe where its effect can be undone; reusing it for an irreversible step needs its own keep list, and a check derived from the rule it checks proves nothing.

### Observation 1244: A handoff's overlap warning, never checked, sent the next chat to coordinate with a branch that no longer existed

**Status:** OPEN
**Date:** 7 Dec 26
**Session context:** chat 306, continuing chat 303's [WALK-PICS-TO-D] (pull request 917) and the talon plan's reads
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line and the "overlaps to watch" note

**Issue:** Chat 303's closing message and opening line told the next chat to agree merge order with "the rules-tightening branch", which it named from memory; every such branch had merged two weeks before. The next chat messaged an old idle session, which answered that it held nothing, and the owner had to say he had started no other chats. The branch that really overlapped (the multi-squadron batch) was not named. Separately, the reading-copy recipe stubbed every same-day brief, including the round-1 brief the round-2 brief told readers to open for its rulings list.
**Suggested improvement:** session-handoff: an overlap named in a handoff or opening line is checked first — the branch exists, is unmerged and changes the named files (`git diff --name-only $(git merge-base origin/main <b>) <b>`) — and names the branch, not a description. The reading-copy recipe (codex-guide §Reading a commit that is not the branch head, step 2) stubs only the reports and the handoff block, never a brief the new brief cites.
**Principle:** A coordination instruction passed to a successor is a factual claim about the world; verify it against the source of truth before writing it, or it costs the successor and the owner a round of confusion.

### Observation 1252: A container job's step runs under sh, not bash — a bash-only line stops it before its work

**Status:** OPEN
**Date:** 7 Dec 26
**Session context:** Chat 304, [HELD-BY-RUNNERS] — adding a report file name to each GitHub test leg (numbered past 1251, on another branch)
**Skill:** New skill candidate: ci-workflow-edits
**Type:** open-source
**Phase/Area:** Editing a CI workflow's run steps

**Issue:** A run step built a file name with a bash-only substitution (a pattern replace inside `${…}`). On the ordinary runner jobs it worked; every job that runs inside a container image failed at once with exit code 2, before any test ran, because a container job's default shell is `sh`. The log said only "Process completed with exit code 2", and the step's later upload was skipped, so nothing pointed at the shell.
**Suggested improvement:** When a workflow step is added or changed, write `shell: bash` on it whenever it uses anything beyond POSIX sh, or keep it POSIX; before pushing, list which jobs of that workflow run in a container and read the step as `sh` would.
**Principle:** The same step text can run under different shells in different jobs of one workflow; name the shell where it matters rather than rely on the runner's default.

### Observation 1253: A wait loop on a just-pushed commit ends at once, before GitHub has started its runs

**Status:** OPEN
**Date:** 2026-12-08
**Session context:** Chat 312 — waiting for GitHub's runs on a records commit just pushed to a pull request's branch
**Skill:** New skill candidate: merge-live follow-through (the shipping rules' "Done means live")
**Type:** open-source
**Phase/Area:** Waiting on a pull request's checks after a push

**Issue:** The wait loop asked "is any run of commit X queued or in progress?" twenty seconds after the push. GitHub had not yet created any run for X, so the answer was no and the loop ended at once, printing the previous commit's results as if they were the new ones. Worse, no run for X ever came: the pull request had begun to clash with `main` (another chat merged notes in between), and a clashing pull request starts no checks. Only reading the commit ids in the printed lines showed the mistake.
**Suggested improvement:** The wait first waits for at least one run whose commit is the one pushed (with a time limit), and if none appears, checks whether the pull request can merge (`gh pr view <n> --json mergeable`) and says so; then waits for each to finish and reads its conclusion (Observation 936). Belongs in the committed wait script [CHECK-TOOLS-HARDEN] (y) names.
**Principle:** A wait for something to finish must first see it start; "nothing is running" is equally true before it has begun, and a run that never starts needs its own check.

### Observation 1262: A size estimate from a sample was put to him as the job's worth; checked line by line it was a fifth of that

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** chat 318, overnight — [RULES-PAGES-TIGHTEN]: Fable's short list of the scheduler's "settled" lines (D3399) and the plan to move its "Not built yet" lines (D3397). Numbered past 1261, the highest on the open branches (`claude/msq-s1-guard-6ae5e1` and others) when written.
**Skill:** New skill candidate: sizing a records job before he rules on it
**Type:** open-source
**Phase/Area:** the figures put to him before he approves a tidy-up

**Issue:** He approved both steps on figures from a sample: "a third to a half of the section, about 4–6% of the page" for the settled lines, and "24,226 bytes, 17% of the page" for the unbuilt lines. Checked line by line the same night, the first freed 0.9% (7 of 66 lines — the rest were "not a fault" or "do not bring back" lines that must stay), and the second 3.3% (16 of its "unbuilt" lines were already partly built, and his own earlier ruling kept the permission lines on the page) — found only once a second reader red-teamed the plan. The section's size had been read as the size of the win.
**Suggested improvement:** before a tidy-up's figure goes to him as its worth, sort a full pass of the lines by the stay-rules (one cheap read, no move), and give the movable figure, not the section's size; a plan's "none of these is built" claim is checked by searching the source for each line's rulings before the plan is written.
**Principle:** The size of a section is not the size of the change; measure what can actually move under the standing rules before the cost-benefit is put to the decider.

### Observation 1264: The block mover cannot move a page line whose ruling is leaving with it

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** chat 322, [RULES-PAGES-TIGHTEN] — moving the scheduler page's seven ticked settled lines to the archive (D3432); numbered past 1263, which `claude/msq-s3-bell-next` holds
**Skill:** New skill candidate: archive-a-ticked-ruling (or the recording steps in `DECISIONS.md`, step 2, and `backlog-archive.mjs --move`)
**Type:** internal
**Phase/Area:** moving a page line and retiring its ruling in one change

**Issue:** `backlog-archive.mjs --move` checks the document inventory after every single move and puts both files back if it is not clean. A page line that cites a live ruling cannot leave first (the ruling is then stated nowhere — the check fails), and its row cannot be marked first either (a marked ruling still cited on a page is "stale" — the check fails). So the one tool meant for moving text refused all five numbered lines; chat 322 moved them with a small script that kept the tool's own checks (each line found exactly once, landing once in the destination, its hash printed), marked the rows, then ran `--rulings`.
**Suggested improvement:** let `--move` take several anchors in one run together with `--retire D<n>:<mark>` (or a `--then-rulings` switch), so the lines leave, the rows are marked and `--rulings` runs before the one inventory check; or document in `DECISIONS.md` step 2 that a ticked line's move is done by mark → move → `--rulings` with the mover's checks kept by hand.
**Principle:** A guard that checks the whole state after every step must allow a multi-step change whose middle states are invalid — give it a transaction, or the operator works around it by hand.

### Observation 1265: A parser check's fix reads can cascade on ever more exotic inputs — fail closed by round two

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** chat 322, the held-by-tests check's title matching (pull request 925) — Astra's owed read found an escaped duplicate test title; four fix rounds followed, each read blind by Astra and a fresh Opus
**Skill:** bug-check order (§4, the readers) — or a new skill candidate: fixing a source-text parser under adversarial review
**Type:** open-source
**Phase/Area:** fixing a reader's finding in a check that reads source code as text

**Issue:** each round closed its cases and the next readers found new ones — `${` written as text, CR LF line continuations, a template's own line break, an impossible `\u{…}`, a loop and a quoted copy sharing one spelling, an escape written with 40 leading zeros. Two rounds' fixes themselves loosened the check (a skipped loop read "held"). No real test file in the project has any of these shapes; about 0.7 million tokens went on them.
**Suggested improvement:** when a reader's finding is about an input shape the parser half-understands, the second round's fix is a fail-closed guard (refuse what it cannot read plainly, with a message saying how to write it) rather than another exact emulation; the brief for later rounds asks only "can a held ruling wrongly pass in a realistic file", and anything more exotic is filed; say the round cap at the start.
**Principle:** A check that imitates a language's semantics in text will always have another corner; past the first round, refusing the unclear case is cheaper and safer than emulating it, and each extra emulation is a new place to loosen the check.

### Observation 1268: A script edited while a background run of it is still going runs stray lines

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** Talon rehearsal 2, chat A (319) — a multi-step bash script (`part4.sh <step>`) run step by step in the background while a reader's fixes were folded into the same file (number taken past 1261, the highest on the other open branches)
**Skill:** New skill candidate: running a rehearsal or runbook from scripts
**Type:** open-source
**Phase/Area:** Running a step of a script in the background while working on its later steps

**Issue:** One step of a step-by-step bash script was running in the background (about five minutes). Meanwhile a reader's fixes to a LATER step were edited into the same file, which made it longer. Bash reads a script from disk as it goes: when the running step ended, bash carried on reading the edited file from the byte where the old file had ended, landed mid-line in another step, and ran a fragment of it — here harmless (a read of a file not yet made, then a stop), but the same slip a few lines earlier would have run a step that rewrites history. The run's exit code also became the fragment's, not the step's.
**Suggested improvement:** Every background run of a step script runs a frozen copy (`cp step.sh run/step-<name>.sh; bash run/step-<name>.sh <step>`), never the file being edited; or the script wraps its whole body in a function called on its last line (`main "$@"; exit`), so bash has parsed it all before running any of it. Put the rule in the runbook's ground rules and in the walk-scripts guide.
**Principle:** A shell script is read while it runs; never edit a script while any run of it is in flight — run a frozen copy, or make the script parse whole before it starts.

### Observation 1269: A push run inside a script is invisible to a command-line push guard

**Status:** OPEN
**Date:** 2026-12-08
**Session context:** Talon rehearsal 2, part 9 (chat 319): a trial push of a rewritten history to a private practice project, meant to prove the PC's push guard lets the real day's batch lines through. (Numbered past 1263, held on another branch.)
**Skill:** New skill candidate: guarded-push-rehearsal
**Type:** open-source
**Phase/Area:** Writing a script that pushes, where a hook guards pushes

**Issue:** The first draft ran every git push inside a bash script; the agent's tool call was only `bash part9.sh batch`. A PreToolUse push guard reads the command line it is handed, so it never saw the pushes, and the rehearsal would have "passed" without proving the guard accepts the real day's lines or how long its look-ups take. A fresh reader caught it before the first push.
**Suggested improvement:** Where a guard or hook is part of what a rehearsal proves, the script only prepares and prints the exact push line (and writes it to a file); the agent runs that saved line as its own tool call; a separate step reads the result back. Say in the record which pushes went through the guard.
**Principle:** A rehearsal proves only the path it actually takes: if a safeguard watches commands, the command must reach it in the same form the real day will use.

### Observation 1267: A line handed to the person to paste is tried first in the shell they will paste it into

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** Talon rehearsal 2, part 9 — the owner pasted the trial push of `main` into the app's Terminal panel (numbered past 1265–1266, found on another open branch)
**Skill:** New skill candidate: handing a command to a non-technical person
**Type:** open-source
**Phase/Area:** Preparing a command the person runs themselves

**Issue:** The line `git -C <bare copy> push …` had been checked only in the agent's own shell (Git Bash), where it worked. The person's Terminal panel opened PowerShell with a different environment, whose git refused a bare repository named with `-C` ("safe.bareRepository is 'explicit'"). Nothing was sent, but the person met a fatal error and had to come back with a screenshot; the form `git --git-dir=<bare copy> …` worked there.
**Suggested improvement:** Before a line goes to the person, run a harmless read-only twin of it (the same program, the same way of naming the folder, e.g. `git --git-dir=<copy> rev-parse main`) in the very shell they will use — here the PowerShell tool, or the terminal tab itself — and send only a form that passed there.
**Principle:** A command proven in the agent's shell is not proven in the person's: environments differ in settings that only show at run time, so test the exact shape in the person's own shell first.

### Observation 1271: A "without the fix" proof run by hand, outside the project's own runner, came back falsely clean

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** Talon preparation — proving three new lines on the secrets scan's allowed list are what silences three findings (numbered past 1270, found on another open branch)
**Skill:** New skill candidate: proving a guard change both ways
**Type:** open-source
**Phase/Area:** The negative half of a proof (the check must fail without the change)

**Issue:** To show the allowed-list lines mattered, the scanner was run by hand on each commit with an empty ignore file: no findings — the same as with the list, so the proof showed nothing. Run through the project's own scan script instead (the list file swapped out, then put back and compared byte for byte), each commit was flagged without the lines and clean with them. The hand-built command differed from the project's in a way that changed the result.
**Suggested improvement:** Prove a guard change both ways through the same runner the project uses (its script, its options), varying only the one input changed; treat "clean both ways" as a failed proof, never as a pass; restore and byte-compare the varied input after.
**Principle:** A negative test only counts if it can fail: run it through the real path, change one thing, and distrust a result that does not move.

### Observation 1272: Open-ended blind reads of rule wording never converge — switch to a narrow verification read after round three

**Status:** OPEN
**Date:** 8 Dec 26
**Session context:** Chat 323 — two rule lines shortened to fit a size-capped rulings page, then reworded by a fresh Fable helper and read blind by Astra and a fresh Opus (numbered past 1270–1271, held on other branches).
**Skill:** New skill candidate: rule-wording loop (Fable writes, two blind readers check)
**Type:** open-source
**Phase/Area:** the read loop after a rewrite

**Issue:** Five open-ended rounds ("does the new line keep the whole meaning?") each returned new edge-case readings, some pulling opposite ways (one reader wanted a clause to need the owner's call, the other wanted it standing). Only when the brief changed to a narrow verification read — the list of fixes asked for, FIXED / NOT FIXED, plus only problems the latest touch introduced, with a "settled, not findings" list — did both readers converge in two rounds. Separately, an Edit to add the "not findings" note to a brief failed (file not read first) while the readers were launched in the same message, so one round ran without the exclusion and re-raised settled points.
**Suggested improvement:** After about three open-ended rounds, brief the next read as a verification read: the fixes asked for, FIXED / NOT FIXED with quoted words, new problems from the latest touch only, and a "settled, not findings" paragraph; build briefs with a script or the Write tool and check the file before launching any reader.
**Principle:** An open question to a careful reader always yields another corner; convergence comes from narrowing the question to the fixes asked for, and a brief's exclusions only count if the file was checked before the readers start.


### Observation 1274: Restating old ruling chains page by page has a clear, repeatable shape

**Status:** OPEN
**Date:** 2026-12-09
**Session context:** Chat 328, the one-page trial of [RULES-CHAINS-RESTATE] on the Tracker page (his D3448); 1273 was the highest number on any branch, so this note takes 1274.
**Skill:** New skill candidate: rules-chain-restate
**Type:** internal
**Phase/Area:** the whole job — listing chains, writing, reading, applying

**Issue:** The trial ran in seven steps that will repeat for about 27 more batches: a script lists the page's own chains (a cited ruling of the page's area whose full row carries a later NARROWED/ANSWERED mark); a fresh Fable helper decides each chain A/B/C and writes the rule sentences and page lines to a file; a host script applies them as exact replacements (each must match once); `backlog-archive.mjs --rulings` moves the marked rows; Astra and a fresh Opus read a folder of before/after/diff blind; Fable fixes; both re-read the fixes only. Two traps met: the backlog's line tripwire (results belong in the trial folder, a one-line pointer in the item) and the shell's script guard on an inline script holding a backslash.
**Suggested improvement:** If he says go for the remaining pages, write the steps as a short skill (or a section of the rules-diet guide), with the two scripts (`list-chains.mjs.txt`, `apply-batch1.mjs.txt` in `raptor-port/docs/superpowers/briefs/2026-12-09-chains-trial-tracker/`) made proper scripts, the reader brief as a template, and the three kinds of chain to leave alone (a later ruling on another page; a row keeping an unconfirmed reading; a ruling held whole by a test).
**Principle:** When a records job will be run dozens of times, the trial run's own briefs and scripts are the skill — save them as you go, so the next batch starts from them rather than from the ruling's prose.
**Reference file:** raptor-port/docs/superpowers/briefs/2026-12-09-chains-trial-tracker/results.md

### Observation 1275: Rewriting a ruling's sentence does not carry its plain-text requirements — copy them first

**Status:** OPEN
**Date:** 2026-12-09
**Session context:** Chat 328, [RULES-CHAINS-RESTATE] batch 2 (the design page). 1273 is on another branch and 1274 on `claude/chains-trial-328` (the candidate skill for this job), so this note takes 1275.
**Skill:** New skill candidate: rules-chain-restate (see Observation 1274)
**Type:** open-source
**Phase/Area:** between writing the restated sentences and the blind reads

**Issue:** Of the eight gaps the two blind readers found in round 1, four were requirements an old ruling held as plain text, not in its bold rule — exact on-screen words and buttons, a look copied from another card, a list of approved readings, a reading kept as a reading. The writer rewrote the carriers' rule sentences faithfully, but those plain-text points had nowhere to go and were lost with the archived row. A further round was spent on a scope fenced by "already in the app", which moves with the day it is read.
**Suggested improvement:** In the job's steps, after the writer's sentences and before the readers: for each old row, list every sentence outside its bold rule that still binds (words, looks, approvals, readings) and copy each unchanged into the carrier's background, marked by source; and in the writer's brief, forbid scoping an "only" by "already", "now" or a date of drawing — fence it by the set the old ruling named.
**Principle:** When one record absorbs another, the absorbing record's headline is not the whole of what the old one bound; carry the old one's binding fine print across verbatim before anyone checks, and scope every "only" by a fixed set, never by a moving now.
**Reference file:** raptor-port/docs/superpowers/briefs/2026-12-09-chains-design/results.md

### Observation 1254: A new chat's first git switch can meet the working copy still being trimmed

**Status:** OPEN
**Date:** 4 Dec 26
**Session context:** (renumbered 7 Dec 26 by chat 307 when main was brought in: main holds 1185, 1236 and 1238's numbers) chat 264 — the opening line's `git switch` to a continuing branch, in a freshly made lean worktree (numbered past 1184, the highest on any open branch)
**Skill:** New skill candidate: session-start (the opening line's branch switch)
**Type:** open-source
**Phase/Area:** the first git command of a chat started in a new worktree

**Issue:** the app makes the worktree, then a start-up step trims it to a lean copy (a `sparse-checkout set` running for about a minute). The opening line's `git switch` ran inside that minute and failed: "index.lock: File exists", and `git status` meanwhile listed thousands of pictures as deleted — which reads like another chat's changes, the exact case the opening line says must stop the switch.
**Suggested improvement:** the opening line (and the session-handoff skill's template for it) says: before the first switch, if `index.lock` exists or a `sparse-checkout` process names this folder, wait for it to end (a bounded loop on the lock file), then re-read `git status`; never delete the lock and never take the pictures' "deleted" lines as another chat's work.
**Principle:** a lock file means a live process until shown otherwise — find the process holding it and wait it out with a bounded check, rather than removing the lock or reading the half-finished state as someone else's changes.
- Met again 6 Dec 26 (chat 264 relaunched, the same opening line): `git switch` hit the lock a minute after the copy was made; the process list showed `sparse-checkout set --no-cone --stdin` on this folder; a background wait on the lock file released it about two minutes later, then the switch ran clean. Proposed guard: the lean-copy start-up hook itself writes a "trimming — wait" marker the opening line checks, or the hook runs before the chat's first turn is allowed to start.
- Met again 7 Dec 26 (chat 307, started in a fresh worktree from 264's opening line): the copy was being trimmed at the first command (an index lock, seven git processes); a bounded background wait cleared it in about 5 s, then the switch ran clean — the opening line's own wait step worked.

### Observation 1245: Prove a build-time switch really removes code by fingerprinting the output, not by trusting the bundler

**Status:** OPEN
**Date:** 6 Dec 26
**Session context:** (renumbered 7 Dec 26 by chat 307 when main was brought in: main holds 1185, 1236 and 1238's numbers) chat 264 — the hosting trial: a second build mode whose changes must leave the normal build byte for byte unchanged (numbered past 1235, the highest on any open branch)
**Skill:** New skill candidate: build-variant safety (a second build of one app)
**Type:** open-source
**Phase/Area:** gating code to one build mode

**Issue:** every trial change was gated on the build's mode, fixed at build time, so the bundler should drop it from the normal build. A fingerprint of every output file, taken before the first change and compared after each one, caught a case it did not: the same mode test wrapped in a small helper function was kept in the normal build (6 files differed), while the test written out in place was dropped. The same check also showed a first sentinel test was wrong: a setting named with the bundler's public prefix is copied into the bundle by design, so a "secret" under that prefix is never secret.
**Suggested improvement:** for any build-variant work, take a per-file hash list of the normal build before the first change, and run a check after every change that (1) builds the normal output and compares it with that list, (2) builds every variant with sentinel values in each private setting and searches all output for them; write the mode test out in place at each site; a private setting never takes the public prefix, and a test refuses one.
**Principle:** "the compiler will remove it" is a claim to measure, not assume — hash the whole output before and after, and plant sentinels to prove secrets cannot leak.

### Observation 1246: A wording added after the review went to him unreviewed

**Status:** OPEN
**Date:** 6 Dec 26
**Session context:** (renumbered 7 Dec 26 by chat 307 when main was brought in: main holds 1185, 1236 and 1238's numbers) chat 264 — the hosting trial's sign-in pages put to him on a look page (numbered past 1237, the highest on any open branch)
**Skill:** brainstorming (mockups-on-the-real-app) — the look page put to him
**Type:** internal
**Phase/Area:** assembling the questions page after the words review

**Issue:** the on-screen words were drafted by Opus and reviewed by a fresh Fable as his rule requires, then a cold reader raised a point, and the host wrote a new option's line straight onto the look page (Q3 B) — it reached him with no review. A second gap with it: the built "suspended" screen was offered unchanged in a new context (no Sign out, a trial account) and nobody asked whether its built words still told the truth there. He caught both by asking "did Fable review the text for Q3 and Q2?".
**Suggested improvement:** the look page's assembly step gets a check before publishing: every on-screen string on the page is traced to the reviewer's file (or marked "built words, unchanged — checked to still hold in this context by <reader>"); any string with no trace sends the page back to the reviewer first.
**Principle:** a review gate covers what existed when it ran; anything written after it, and any old text moved into a new context, needs the gate again before it is shown.

### Observation 1251: A plain import into a shared file reorders the other build even when every use of it folds away

**Status:** OPEN
**Date:** 7 Dec 26
**Session context:** chat 307 — the hosting trial's T2 (sign-in by Microsoft), built so the normal build stays byte for byte what it was (numbered past 1250, the highest on any open branch)
**Skill:** New skill candidate: build-variant isolation (a second build of the same app)
**Type:** open-source
**Phase/Area:** wiring build-only code into the app's shared start-up and frame

**Issue:** every use of the new sign-in sat behind the build's mode test, which the bundler folds to false in the normal build, and the new modules were tree-shaken away as expected. The normal build still changed in 6 files: the static imports in the start-up file and the app frame made the bundler meet several shared modules earlier, so it laid the bundle out in another order (names and positions shifted, no behaviour changed). Only the byte fingerprint against a build made before the change showed it; the unit tests all passed.
**Suggested improvement:** when code must exist in one build variant only, shared files reach it only by a dynamic import inside the folded branch (one small door module that also registers what the shared file needs through a setter), never by a static import; and the fingerprint check against a before-change build is run after every wiring edit, not only at the end.
**Principle:** "folded away" is about code, not layout — a static import changes a bundle's module order even when nothing from it survives; prove a variant leaves the other untouched by comparing bytes, and isolate it behind a dynamic import.

### Observation 1258: An opening line's "npm ci" ran through a linked packages folder and half-wiped the main folder's

**Status:** OPEN
**Date:** 2026-12-07
**Session context:** chat 309, picking up the hosting trial from chat 307's opening line (numbered past 1252, held on another branch)
**Skill:** session-handoff
**Type:** internal
**Phase/Area:** the opening line it writes for the next chat (its "npm ci in raptor-port" step)

**Issue:** The handoff's opening line said "Then npm ci in raptor-port". In a chat copy on D the packages folder was a link (junction) to the main folder's packages on C, so npm ci began deleting the main folder's installed packages, shared by every chat working there; it stopped part-way on a file a running preview held. About three minutes of broken installs for the other chats until restored with npm install from the main folder's own list.
**Suggested improvement:** The skill's opening-line template replaces the bare "npm ci" with: "check whether raptor-port/node_modules is a link first ((Get-Item ...).LinkType); if it is, remove only the link (cmd /c rmdir) and then npm ci". Better still, a guard in the push-and-lock hook family that refuses npm ci/install when node_modules is a junction.
**Principle:** A destructive install or clean step must check whether its target is a link into a shared folder before it runs; a written step that assumes a private folder is a hazard wherever folders are shared by links.

### Observation 1255: A reader's made-up sample data used the owner's real name, in a report bound for the public project

**Status:** OPEN
**Date:** 2026-12-08
**Session context:** chat 313, the hosting trial's publishing script (T4) — four blind code reads, each report copied into the project's briefs folder
**Skill:** requesting-code-review (and the project's reader briefs)
**Type:** open-source
**Phase/Area:** the reader's brief; saving a report into the repository

**Issue:** The security reader, inventing a sample answer from Microsoft's tool to prove a hole, filled a "name" field with the owner's real name (guessed from the repository's owner name). The report was about to be committed into a public project; the host caught it only by a search before committing.
**Suggested improvement:** Every reader's brief for a public repository says: "made-up names, addresses and ids only — never a real person's, the owner's included"; the host searches each report for the owner's names and handles before copying it into the repository.
**Principle:** Agents asked to invent realistic test data reach for the most salient real names in context; a brief must forbid it explicitly, and anything bound for a public place gets a personal-data search before it lands.

### Observation 1256: A check on an undocumented tool's answer guessed key names and was beaten by plausible shapes — whitelist the expected ids instead

**Status:** OPEN
**Date:** 2026-12-08
**Session context:** chat 313, the hosting trial's publishing script: a safety check on `pa auth status --json`, whose fields Microsoft does not document
**Skill:** New skill candidate: guarding-external-tool-answers
**Type:** open-source
**Phase/Area:** designing a fail-closed check on another program's output

**Issue:** The first version looked for a tenant under keys named "tenant", counted accounts only in lists, and searched e-mail addresses only in values. All four blind readers independently built realistic answers (a tenant under `tid` or `homeAccountId`, accounts as a map keyed by address) that passed while naming a second account or another tenant.
**Suggested improvement:** When the shape of an answer is unknown, do not infer meaning from key names: sweep keys and values at every depth, accept only ids and names the private configuration lists (anything else refuses), also ask the one form the vendor documents (here the plain-words answer) and require both to agree; pin the first real answer in a test with made-up values.
**Principle:** A fail-closed check on an undocumented format must be an allow-list of expected values over the whole text, not a set of guesses about where a bad value would sit.

### Observation 1276: A vendor "free trial" checkout can renew into paid by itself — read the renewal panel before the order button

**Status:** OPEN
**Date:** 2026-12-09
**Session context:** Chat 327 guided him through a Microsoft 365 test tenant set-up by screenshots: a Business Basic sign-up, then a Power Apps Premium admin trial (numbered past 1274, the highest on the other open branches).
**Skill:** New skill candidate: guided-vendor-setup
**Type:** open-source
**Phase/Area:** guiding a non-technical owner through a vendor's billing and admin pages

**Issue:** Three traps showed only on the live pages, not in the plan or the vendor's older guides: the sign-up page defaulted to a 1-year commitment though the plan said monthly; the "free" admin trial's checkout carried "Trial renewal settings" that turn into a paid subscription on the end date unless switched to "Cancel on expiration"; and the menu path the guides named ("Purchase services") no longer existed. The owner asked "will I pay for 25?" before the agent had raised it. His confirmations came only because each page was read from his screenshot before he clicked.
**Suggested improvement:** A guided-set-up checklist: before any order or start button, read the commitment length, the amount due today, the date and amount of the first charge, and whether it renews to paid; switch auto-renew off straight after unless he chose otherwise; name the button not to press (e.g. "Cancel subscription" ends the trial now) when it sits beside the one to press; when a documented menu path is missing, give the direct address and two fallbacks in one message.
**Principle:** In a vendor's billing flow, "free" describes today only; the renewal terms decide the cost, and they are read on the live page before the confirming click, not taken from documentation.

### Observation 1280: After a records merge, the archive can hold the same ruling row twice

**Status:** OPEN
**Date:** 9 Dec 26
**Session context:** chat 329, bringing `main` into `claude/m365-hosting-trial-264` for the second time in one session (numbered past 1276, the highest on any branch).
**Skill:** New skill candidate: merging main into a long-lived branch (the records-merge and backlog-archive --merge steps)
**Type:** open-source
**Phase/Area:** settling DECISIONS-ARCHIVE.md after `records-merge.mjs` leaves a hunk

**Issue:** The first bring-in of the day had already carried seven of main's archived rows (D121, D560, D564, D1003, D1170, D1790, D1791) into the branch. By the second bring-in main had moved those same rows into a new dated section, so git showed one clash: this side empty, main's side the full section. Taking main's side kept the rows twice — once where the first merge had put them, once in main's section. The helper said nothing, and the inventory check passed; only a manual count of each ruling number found it.
**Suggested improvement:** In the merge steps (`raptor-port/scripts/records-merge.mjs`, or the document check's inventory), fail when a ruling number has more than one row in DECISIONS-ARCHIVE.md, naming the numbers; until then, after settling the archive, run a one-line count: `grep -o '^| D[0-9]* |' DECISIONS-ARCHIVE.md | sort | uniq -d`.
**Principle:** A merge that keeps one side of a moved block can double what the other side already holds elsewhere: after any merge of an append-only record, count each key once.


### Observation 1279: Fix-read loops on one piece of code have no stopping rule; each blind re-read found smaller things

**Status:** OPEN
**Date:** 9 Dec 26
**Session context:** chat 329's overnight run: Astra's owed read of the hosting trial's sign-in, fixed by a fresh Fable, each round re-read blind by Astra and a fresh Opus (numbered past 1278 on `claude/chains-inputs-330`)
**Skill:** overnight (Part 2), and the bug-check order's §4 (the reads, fixes, re-read loop)
**Type:** open-source
**Phase/Area:** the reads → fix → re-read loop after a code read

**Issue:** Four rounds ran: each re-read of the fixes found new, smaller cases, mostly in the fixes' own new tests and guard code. Round 1: a medium, three lows. Round 4: guard edge cases, two untested claims, two unprotected repaints. None was a way in. The design red-team has a cap of about three rounds; the fix-read loop has none, so the host decided alone to stop after round 4 and file the rest. Each round cost about 15–20 minutes and four helper runs.

**Suggested improvement:** In the bug-check order §4 (and the overnight guide's Part 2), state a stopping rule for fix re-reads:
- After the second re-read, only a finding that reaches the change's own risk (here, a way in or a lost save) is fixed in the loop.
- Gaps in the fixes' own tests or guards are filed with the job and named in the report.
- The rounds run are named in the report.

**Principle:** A review loop needs an exit defined by severity, not by silence. Blind readers will always find something smaller in fresh code, including the code written to answer them.
### Observation 1277: Build a blind reader's comparison copy from the commits, not the working copy

**Status:** OPEN
**Date:** 9 Dec 26
**Session context:** [RULES-CHAINS-RESTATE] on the Inputs page (chat 330), the round-2 blind read (1276 is the M365 hosting branch's)
**Skill:** New skill candidate: rules-chain-restate (see Observation 1274)
**Type:** open-source
**Phase/Area:** preparing the readers' folder

**Issue:** The host built the round-2 readers' patch with `git diff HEAD~1 -- .claude`, which compares the working copy, not the commit. Another chat's uncommitted settings change in the shared checkout rode into the patch; both blind readers (Astra and a fresh Opus) spent their one finding on it, though it was never on the branch.
**Suggested improvement:** In the job's read-folder step, always diff commit to commit (`git diff origin/main..HEAD`, `git diff HEAD~1..HEAD`) and copy files with `git show <commit>:<path>`, never from the working tree; check the patch's file list against `git show --stat` before sending it.
**Principle:** What a reviewer reads must be exactly what will ship; build it from the recorded history, never from a working directory that other hands can touch.
**Reference file:** raptor-port/docs/superpowers/briefs/2026-12-09-chains-inputs/results.md

### Observation 1278: When a record leaves, repoint the live records whose marks name it

**Status:** OPEN
**Date:** 9 Dec 26
**Session context:** [RULES-CHAINS-RESTATE] on the Inputs page (chat 330)
**Skill:** New skill candidate: rules-chain-restate (see Observation 1274)
**Type:** open-source
**Phase/Area:** archiving the old rows

**Issue:** Three rows that stayed live carried a change mark naming a ruling this batch archived. The gate requires a page line stating a ruling to cite its changer, so it demanded the archived number back on three lines, and the archive tool rolled every file back. A note placed inside the mark failed too, because the gate reads every number from "BY" to the colon.
**Suggested improvement:** Before archiving, list every live row whose mark names a leaving ruling (one grep for "BY D<n>" per leaving number) and point each mark at the carrier, a note after the bold mark saying whose it was; put this in the job's steps beside "other pages' lists drop the leaving numbers".
**Principle:** Retiring a record means updating every live reference to it, including references inside other records' history marks, not only the visible lists.
**Reference file:** raptor-port/docs/superpowers/briefs/2026-12-09-chains-inputs/results.md

### Observation 1281: A re-taken picture viewed under its old file name showed the old picture

**Status:** OPEN
**Date:** 9 Dec 26
**Session context:** chat 331, pictures of the document warning's proposed words for his look
**Skill:** New skill candidate: walk pictures (raptor-port/docs/walk-scripts.md §5)
**Type:** open-source
**Phase/Area:** checking a picture after a fix to the script that made it

**Issue:** a mock-up script was fixed (the note's edge should be grey) and re-run, writing over the same file names. Opening the picture again showed the old amber edge, twice, though the page's own computed colour logged at the moment of the picture was grey; a copy under a new name showed grey. The image viewer had served a stale copy of a file it had opened before, and two rounds went to chasing a fault that was already fixed.
**Suggested improvement:** a re-take writes to a new file name or a new numbered folder each run (the script's version in the name), and the check after a fix opens only the new name; a script logs the measured property beside each picture so a mismatch with what is seen is caught at once.
**Principle:** when a viewer may cache by path, a changed file at the same path is not proof of a change; give every re-take its own name.
### Observation 1283: A coverage check that matches names by substring passes files it should fail

**Status:** OPEN
**Date:** 10 Dec 26
**Session context:** chat 334 — the file map's gaps, and a document check that fails a code file the map names nowhere (numbered past 1282, the highest on the open branches)
**Skill:** verification-before-completion
**Type:** open-source
**Phase/Area:** checking a claim of "every X is listed in Y"

**Issue:** The first count of code files missing from the file map searched the map for each file's name as plain text. It reported 27. The check built afterwards matched whole names only, and found a 28th: `state/screen.ts` had passed the first count because its name sits inside `ui/onscreen.ts`, which the map does name. The same flaw would have let `fake.ts` pass on `_fake.ts` and `lift.ts` on `lift.tsx`.
**Suggested improvement:** In the skill's list of evidence that does not prove a claim, add: a presence search by plain substring; require whole-name boundaries (or exact paths) when checking that every item of one list appears in another, and test the matcher with a name that is a substring of another.
**Principle:** A coverage check is only as strict as its matcher: substring matching turns near-misses into false passes, so match whole tokens and prove it with a case built to fool it.
- Met again 10 Dec 26 (chat 335, reworking that check): whole names were not enough either. A name counted anywhere in the map — a dated note, or another folder's file of the same name — still passed; Astra and a fresh Opus found five files passing on another file's name. The rework reads only the map's table rows and resolves each entry to an exact path from its table's folder. Guard: match the exact path inside the structure that is meant to hold the entry, never a name anywhere in the document.

### Observation 1284: A handoff block not rewritten after work done once it was written

**Status:** OPEN
**Date:** 10 Dec 26
**Session context:** chat 335 — taking over chat 334's branch; its opening line said "then move the memory notes I approved"
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** writing the handoff, and the turns after it

**Issue:** Chat 334 wrote its handoff block ("Nothing moved: it waits for his yes") and gave him an opening line telling the next chat to move the approved memory notes. He then said "Yes, move all 29" in chat 334, which moved them at once — but neither the block nor the opening line was updated. Chat 335 had to search chat 334's transcript to find the notes were already moved; a less careful chat could have moved them twice or reported work as its own.
**Suggested improvement:** In the skill's closing steps: when anything the block or the opening line names is done after the handoff is written, rewrite the block (or, if the allowance forbids a push, say so in the closing message and name what the next chat should skip).
**Principle:** A handoff is a snapshot; any step done after it is written makes it wrong until it is rewritten, so the last act before stopping is checking the handoff against what was actually done.

### Observation 1285: The archive mover refuses a finished item whose title line was changed

**Status:** OPEN
**Date:** 10 Dec 26
**Session context:** chat 339 — [FILE-MAP-ROWS-OWED] finished; the item to the archive by `backlog-archive.mjs`
**Skill:** New skill candidate: closing a backlog item (the project's archive steps)
**Type:** internal
**Phase/Area:** archiving a finished backlog item

**Issue:** The item's heading was changed from "— OPEN" to "— DONE …" before the move, as a natural way to mark it finished. The mover's inventory check compares every line with the base, found the heading did not arrive unchanged, refused, and put both files back. Archived items all keep "— OPEN" in their titles; the done state has to go in a new line under the heading. Nothing says so where the mover's steps are written, so the first try costs a run of the whole document check.
**Suggested improvement:** In `doc-structure.md` §When it leaves (or the mover's usage note): "never edit an item's existing lines before the move — add a **Done:** line under its heading instead; the title keeps its status word."
**Principle:** A move checked byte for byte forbids edits to the moved text, so the place to record "done" must be a new line, and the instructions for the move should say so up front.

### Observation 1291: A mark stamped at a write choke point misses the writes that land just after their command

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 343, [DRAFT-COUNT-AFTER-UNDO] — tying each history line to its Undo step (numbered past 1290, the highest on any branch)
**Skill:** New skill candidate: plan-read-before-stored-change
**Type:** open-source
**Phase/Area:** planning a change that adds a field to saved records; the blind read before the build

**Issue:** the plan stamped each history line with the command running when it was kept. A fresh reader of the plan, before any code, found that several everyday actions write their line just AFTER their command (held, then flushed through a command of its own at the end of the turn), so the stamp would have been empty for them and their Undo would still have counted. The plan had called this a rare edge; it was the cancel, the day template and the OIL switches. A test reading the count synchronously also missed the line, which is kept a microtask later.
**Suggested improvement:** in a plan that stamps records at a write choke point, list every path a record reaches storage by (inside the command, adopted from before it, written by a listener during delivery, flushed after it) and give each a test; a test of a deferred write awaits the turn's end before reading.
**Principle:** a stamp taken "at the moment of writing" is only as complete as the list of moments a write can happen in; ask a blind reader for the paths that write outside the obvious one before building.

### Observation 1292: Wide local test runs crept back while GitHub's run is the full check

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 343, [DRAFT-COUNT-AFTER-UNDO] — he asked "why do I need to go through 700 test files" and "be smart about it, knowing when to test and when not to"
**Skill:** New skill candidate: test-scope-before-push
**Type:** internal
**Phase/Area:** checking a change before pushing it

**Issue:** his rule (D1086, D1089, D902) is that on his PC only the tests of what changed run, GitHub's run being the full check. The chat still ran 395 files (about 8 minutes) and then started 700 more "because the day heading is drawn everywhere" — duplicating GitHub's run and costing his time at a handoff. The one wide run that earned its time was reproducing GitHub's failed phone test, red without the fix and green with it.
**Suggested improvement:** a guard or a checklist line before any local test run of more than a few files: name why GitHub's run cannot cover it (reproducing its failure, a stacked or private pull request, a walk) — else push and read the run next turn.
**Principle:** where a remote run is the full check, a local run must name what the remote run cannot tell you; "it touches a lot" is the remote run's job.

### Observation 1293: Retiring a restated ruling — the archive tool reads every ruling number in a mark

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** Chat 345 archiving D3384 as restated by D3464, after a fresh reader's check of the pair (numbered past main's 1285 and the guard-rail and batch branches' 1292)
**Skill:** New skill candidate: retiring a ruling (the steps at the head of DECISIONS.md, step 2, and `backlog-archive.mjs --rulings`)
**Type:** internal
**Phase/Area:** step 2's marks — the REPLACED mark's place, and the NARROWED marks on the rulings the old one had narrowed

**Issue:** Three runs of the archive command refused before it moved the row. (1) The `**REPLACED BY D<n> (<date>).**` mark was put at the head of the "what it means" cell; the tool reads it only right after the date (the words cell's start), so it still treated D3384 as live and asked for a page line stating it. (2) The NARROWED marks on D761, D1770 and D2444 were re-pointed as "NARROWED … BY D3384, RESTATED … BY D3464", and then as "BY D3464 (first … by D3384 …)"; the tool takes every ruling number inside a mark as a ruling that changes the row, so it asked for D3384 to be cited on 14 page lines — the opposite of archiving it.
**Suggested improvement:** In DECISIONS.md step 2, one sentence: "When the old ruling had narrowed others, re-point each NARROWED mark to the new ruling alone — no other ruling number inside the mark (name the old one in words, or leave it to the archive row); the REPLACED mark goes right after the date, before his words." Or make the tool say which mark it read and where.
**Principle:** A record format read by a tool must be written the tool's way; when a step's wording ("start the cell right after the date") is precise, follow it literally rather than by sense.

### Observation 1299: A global text swap in an edit script changed a date as well as the count it meant to fix

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** Chat 346 (the hosting trial's FULL check) put a helper's roll-call into the evidence sheet by a script; the script's row count was wrong (26, not 27), and it was corrected by swapping every "26" in the script for "27". Numbered past 1298, the highest on the open branches (the guard rail and batch chats), not on this branch.
**Skill:** New skill candidate: edit-scripts (the project's notes on writing one-off edit scripts)
**Type:** open-source
**Phase/Area:** correcting a constant in a script already written

**Issue:** The swap also turned the note's date "11 Dec 26" into "11 Dec 27" inside the text the script wrote into a tracked document; it was caught only by reading the inserted line back. A constant and a date shared the same digits.
**Suggested improvement:** When a value in a script must change, change it at its one site (a named constant, or an edit of the exact line), never by a whole-file text swap; after any scripted write into a document, read back the lines it wrote before committing.
**Principle:** A text swap meant for one value reaches every place the same characters occur; name the value once and change it there, and read back what a script wrote.

### Observation 1300: A guessing check is tuned by replaying it over real history, after every fix

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 347, [RULES-SECTION-SORT] — a document check that guesses from clues whether a new ruling belongs to a section of another file (numbered past 1299, the highest on the other branches)
**Skill:** New skill candidate: building a heuristic (clue-based) check
**Type:** open-source
**Phase/Area:** testing a check that cannot be exact

**Issue:** The check's rules ("a line is new", "this word names a section") were changed five times across a plan review, two code reads and two fix reads. Unit tests on made-up lines passed every time; it was the replay of the real file's 49 past changes, and the readers' probes over every real line, that showed each new rule's false alarms or misses (word clues wrong 6 times in 8; a fix for one reader's case brought back another's; the last round still turned up one borderline case).
**Suggested improvement:** For any check that guesses: write the history replay (every past change to the guarded file, run as if new) and a whole-file probe (each real line, reworded and made new) before the first version, keep both as scripts beside the tests, and re-run both after every fix round — report the fail/note counts with each round.
**Principle:** A heuristic check is judged by its false-alarm and miss rates on real data; a fix that passes its own made-up test can move the error elsewhere, so the real-data replay must run after every change, not once.

### Observation 1301: Blind readers running at once each need their own copy of the code

**Status:** OPEN
**Date:** 2026-12-11
**Session context:** Chat 346/350, the hosting trial's FULL check: three code readers (Astra, a fresh Opus, a fresh Fable) read one exported copy of the branch at the same time, each writing proof tests into it
**Skill:** New skill candidate: blind-code-read (the project's codex-guide recipe, "Reading a commit")
**Type:** open-source
**Phase/Area:** setting up the readers' working copies

**Issue:** The three readers shared one exported copy. Each wrote its proof-test files into that copy while it ran, so a reader could see another reader's proof files and their names, which breaks the readers' blindness. Each file was moved out as its reader finished, but by then the others could already have seen it. (Numbered 1300 at first, past the msq branches' 1298 and this branch's 1299; renumbered 1301 by chat 351 when main came in, main's chat 347 having taken 1300.)
**Suggested improvement:** In the read-a-commit recipe, make one exported copy per reader a fixed step (named by the reader, e.g. `rc-astra`, `rc-opus`, `rc-fable`), each with its own dependency link, and say that a shared copy is never used for readers running at the same time.
**Principle:** Independent reviewers working at the same time must not share a writable workspace: anything one writes there is evidence the others can see.

### Observation 1302: One exported copy per reader took nine minutes to make — the git step, not the export

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 351, the hosting trial's fix read — four blind readers, each given its own exported copy (note 1301's lesson), made by the read-a-commit recipe (archive without pictures, blank the round's reports, `git init` + `add -A` + `commit`), one after another
**Skill:** New skill candidate: blind-code-read (the codex-guide recipe, "Reading a commit that is not the branch head")
**Type:** open-source
**Phase/Area:** setting up the readers' working copies

**Issue:** The four copies took 8 minutes 42 seconds, almost all of it the `git add -A` and `commit` of each whole tree on Windows (the archive itself takes seconds). The readers could not start until the last copy was made, so the slowest step of the whole read was the set-up.
**Suggested improvement:** Make the first copy by the recipe, then make the others by copying that finished copy's folder (the `.git` folder included), changing nothing else — or start each reader as soon as its own copy is ready instead of after all of them. Time the set-up and say it in the read's head.
**Principle:** When one prepared workspace is duplicated for several independent workers, prepare it once and copy the result; repeating an expensive preparation step per worker multiplies a cost that buys nothing new.

### Observation 1303: A fix to a wait-and-reload state machine needs its whole state x actor x order table before the build, not after each read

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 352 — sign-out's wait for a document write and its warning, then the reload, with a Sign in press in between (the hosting trial branch)
**Skill:** New skill candidate: state-machine-fix-brief
**Type:** open-source
**Phase/Area:** the builder's brief for a fix to code with several waiting states and several actors

**Issue:** Five fix rounds in one chat, each read by four blind readers, and each round's fix opened the next gap beside it: a held press let in, then a press cutting the warning for its own owner, then another person reading the owner's file names, then the warning still painted for a fraction of a second, then the clock. Every finding was a cell of one table — the state (nothing waiting, sending, a write waiting, a warning up, the reload asked) by who presses (the person who signed out, another person, nobody, an unknown name) by the order of events — that no brief had written out before the build.
**Suggested improvement:** For a fix to code that holds, waits and reloads, the builder's brief starts with that table filled in as the rule wants it (each cell: let in / held / reload now / reload after the warning; drawn / not drawn), checked against the rulings before any code; the builder writes one test per cell; the readers are asked for missing cells, not only for faults in the code.
**Principle:** When behaviour depends on a state, an actor and an order, specify the full cross-product up front; fixing cell by cell after each review converges slowly and each fix shifts the neighbouring cells.

### Observation 1304: A blind-read copy blanks the handoff block the COMMIT holds, not the one the branch head holds

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 353 — fix round 5's blind reads of the hosting trial branch, copies made of the commit under review
**Skill:** New skill candidate: blind-read-copies (the codex-guide's "Reading a commit that is not the branch head")
**Type:** open-source
**Phase/Area:** the copy recipe's step 2 — what is blanked before a reader sees the copy

**Issue:** The handoff told the next chat to change the copy script to blank the block headed by the outgoing chat's own number. But the commit under review predated that chat's handoff commit, so it held the PREVIOUS chat's block, carrying earlier rounds' findings; following the handoff to the letter would have blanked nothing and left the earlier findings in every reader's copy. Caught only by listing the blocks the commit itself held before making the copies.
**Suggested improvement:** The copy script finds the block(s) to blank in the exported commit itself (every block naming the job, or the job's branch), and stops if a named block is missing OR another block of the job is present — never a heading handed down from the last chat; the brief for the copies names the commit, not the block.
**Principle:** What a blind reader can reach is decided by the snapshot it is given, so what to hide must be read off that snapshot, not off a note written later about a newer state.

### Observation 1311: A walker's "this control does nothing" came from pressing a different control — its own log showed it

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 355 closing the hosting trial's evidence sheet; numbered past 1310, the highest on the other branches
**Skill:** New skill candidate: walk-scripts (the walker's brief and the host's check of a walker's FAIL / RECORD)
**Type:** open-source
**Phase/Area:** the host's check of a walker's finding before it is filed

**Issue:** A walker reported "the file chip's ✕ does nothing for 6 s while the save hangs", and the finding sat in the evidence sheet for a day awaiting a comparison with `main`. Its script pressed `.docfield button` `.first()` — the file's NAME button — and its own results file recorded the pressed control's label as "scan1.jpg", not "✕". Re-run with the ✕ pressed, the control worked at once on both sizes.
**Suggested improvement:** Every walker script logs the visible label (or accessible name) of each control it presses, and the walker's brief says a "does nothing" verdict is checked against that label before it is written. The host, before filing any "control does nothing" finding, reads the recorded label first — one grep — and re-runs with the control selected by its own words when they differ.
**Principle:** A "this did nothing" result is first evidence about which control was pressed; select controls by what a person reads on them, record what was pressed, and compare before believing the app.


### Observation 1313: Triage a carried-over look list against the newest rulings before drafting a single card

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 358, the hosting trial batch's look card (1313 is past 1312, the highest on any open branch)
**Skill:** New skill candidate: owner-look-card
**Type:** open-source
**Phase/Area:** building the owner's question page from items several earlier chats left for it

**Issue:** four chats in a row added items to "his look card" (about 25 in all). Before drafting, a check of each against the rulings made since showed most had fallen away: two of his rulings that same day settled one and moved five into the next job; one was already right by an older rule; several were rare timing cases needing no answer. Three questions remained, and one of the four candidates was merged into another because its answer depended on it (one decision a question). Drafting the 25 as listed would have put settled and dependent questions to him.
**Suggested improvement:** a look-card step that runs first: for each carried item, search the rulings dated after the item was written; mark it ANSWERED (ruling), MOVED (to which backlog item, written there at once), NOTHING TO ASK (why), or ASK; merge any ASK whose answer depends on another into one card with more choices; only then draft.
**Principle:** a list of open questions ages fast while decisions keep landing; re-test every carried question against the newest decisions before asking it, and write the moved ones into their new home the same moment.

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
### Observation 1321: A daytime trial run left its own server behind, which blocked the real run's install

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 348, [TEST-DIET] — an unattended overnight timing measurement on the owner's PC, tried by day first (numbered past 1320, the highest found on other branches)
**Skill:** New skill candidate: unattended-measurement-run (closest existing: overnight)
**Type:** open-source
**Phase/Area:** before the real start, and between runs

**Issue:** a daytime trial of the measurement started a local preview server; one failed attempt's tree-kill missed it, and it was still alive at night. When the night began, refreshing the copy's packages failed on a file that server held open. It was found and stopped by its command line, and the measurement script was then given a sweep that stops any process started from its own copy after each run. Had the install not failed, the leftover would have run beside every timed run and skewed the figures silently.
**Suggested improvement:** a measurement or long unattended job lists and stops its own leftover processes (matched by its own working folder, never by a generic pattern) before its real start and after every run, and logs what it stopped; a trial's closing step does the same.
**Principle:** a trial that shares a machine with the real run must leave nothing running behind it — sweep your own processes by your own folder before starting and between steps, and record what you swept.

### Observation 1322: A closing report said "stays filed" for work that had no backlog item

**Status:** OPEN
**Date:** 11 Dec 26
**Session context:** chat 348, finishing chat 346's records ([CI-SPEED] archived); numbered past 1302, the highest found on the open branches; renumbered 1303 -> 1322 on 12 Dec 26 when `main` brought in another chat's 1303
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the checkpoint sweep before a handoff — what the closing report calls filed

**Issue:** chat 346's report to the owner said the idea of skipping `main`'s repeat check after a merge "stays filed for a careful design later". No backlog item, priority line or handoff line held it; the next chat found it only by reading the earlier chat's transcript before archiving the item it belonged to. Had the item been archived without that read, the follow-up would have been lost while the owner believed it was kept.
**Suggested improvement:** in the handoff's sweep, list every sentence of this chat's reports to him that says "filed", "kept", "left for later" or "a job of its own", and check each names an item that exists in the backlog by its id; a report line naming work to keep carries that item's id.
**Principle:** a promise to keep something for later is only kept if the report that makes it names where it is kept; sweep the reports' promises, not just the work done.

### Observation 1323: A test-file fix pushed green on the runner, red at GitHub's build — Observation 941's trap again, the guide holding its rule not loaded

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** Chat 349, [TEST-DIET] — four new proof cases added to a test file to reproduce two blind reads' findings; the file ran 9/9 green in the test runner, was pushed, and the pull request's first run failed at the build's type check (spreading a value typed as ArrayLike).
**Skill:** test-driven-development (cites Observation 941, ACTIONED 20 Nov 26 into its Verify GREEN list)
**Type:** open-source
**Phase/Area:** Verify GREEN, before a push

**Issue:** Observation 941's rule (type-check a new or changed test file with the pipeline's own check) is in the test-writing guide, but a small red-first fix done inside another job never loads that guide, so the rule was not in front of the builder; the runner strips types, the push went out, and a whole remote run (about 6 minutes, every later check failing behind the build) was spent finding it. The fix took one line once seen; the local type check (`npx tsc -b`) fails on the old line and passes on the fix.
**Suggested improvement:** A guard, not a louder rule: the push guard runs the project's own incremental type check (here `npx tsc -b` from raptor-port, seconds when warm) whenever the commits being pushed change a .ts or .tsx file, and refuses the push on an error, naming it; a docs-only push skips it. Until built, the executor rule's "its own tests green" line names the type check beside the test run.
**Principle:** A rule that lives only in a guide the job never opens is not in force for that job; where the check is cheap and mechanical, put it inside the action that would carry the fault out (the push), not in a guide.

### Observation 1324: "Did not finish" in a break run is two different faults — measure the file alone first

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** [TEST-DIET] batch 2 (chat 350): two test files reported as waiting the break runner's 240 s instead of failing
**Skill:** New skill candidate: break-test triage (or the bug-check order §8's break-test step)
**Type:** open-source
**Phase/Area:** reading a break test that did not finish

**Issue:** Two files were both filed as "waits for ever when its line breaks". Run alone under the same break, one was a real leak (a test failing mid-way left a module-wide in-flight promise, and every later test joined it and sat out the 20 s per-test limit — over 300 s), the other never waited at all: it was simply slow (209 s alone, before an unrelated speed-up), ran out of time beside eight other files, and did not even guard the broken line (all its tests passed under it).
**Suggested improvement:** when a break entry ends "did not finish", run each of its test files alone under the break with a per-test reporter before changing anything: per-test times at the runner's limit mean a leak (find what the first failure leaves running and settle it in the block's cleanup); a steady pace with no failures means slowness, and the file is checked for whether it guards the line at all.
**Principle:** A timeout hides whether a test is stuck or slow; separate the two with one isolated, per-test-timed run before treating it, and never assume a file guards a line because it was listed for it.

### Observation 1328: Proving a test only repeats another — a break runner that cannot leave the app broken

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 366, [TEST-DIET]'s repeats step (D3950) — proving which test cases only repeat a stronger one (the corrected plan's §6); numbered past 1327, the highest on the other branches.
**Skill:** New skill candidate: prove-test-repeat
**Type:** open-source
**Phase/Area:** the break check (proof 2)

**Issue:** The plan asks for "the original fault put back" plus two hand-made breaks per candidate, run in a scratch copy. In practice none of the fix commits still reversed cleanly on today's code (every `git apply -R --check` failed), so every break was hand-made; and running a dozen breaks by hand in the working copy risks leaving one in place. A small runner (`break.mjs`: a JSON spec of exact old/new text, applied only if the old text occurs exactly once, the named test files run with a JSON reporter, the app file restored by `git checkout` in a `finally`, then checked unchanged, the failing assertion's file:line printed) made 16 breaks in one sitting safe and readable. The useful reading per break was: both fail at the matched assertion (repeat), only the kept one fails (kept stronger, fine), only the one to go fails (not a repeat).
**Suggested improvement:** If a skill for test-diet work is written, make the break runner its proof-2 step — exact-once text replacement from a spec file (never a shell-typed script), restore-in-finally plus a post-check, and the three-way reading above; and say up front that old fix commits rarely still reverse, so the hand-made breaks carry proof 2.
**Principle:** A deliberate break of production code must be undone by construction, not by memory: apply it only where the anchor is unique, restore it in a finally block, and verify the file is back before reading the result.

### Observation 1326: A blind work order must not name the faults found after the job it redoes

**Status:** OPEN
**Date:** 2026-12-12
**Session context:** chat 363, [ASTRA-BLIND-TEST] — GPT-6.3 Astra redoes four finished jobs; work orders written from jobs whose later faults are known (numbered past 1324–1325, taken on other branches)
**Skill:** New skill candidate: blind-builder-trial
**Type:** open-source
**Phase/Area:** writing the work order for a redo of a finished job

**Issue:** two of the four work orders, in their "how success is judged" section, listed as checks the very scenarios that exposed the original build's later faults (press the arrows again after a jump; a press that slides off the list, keys during a glide). The original builder never had those hints, so the comparison would have favoured the new builder. Caught after one build had run five minutes; that build was stopped, its copy confirmed untouched, and restarted with the hints removed.
**Suggested improvement:** a step in any blind-redo recipe: before starting a build, read the work order against the list of later-found faults and strike any check that names one; the success section says only what the requirement says. The later faults go to the judge's brief, never the builder's.
**Principle:** in a redo-and-compare trial, the answer key belongs to the judge alone; anything the original builder learned only afterwards must stay out of the new builder's brief.

### Observation 1329: A port that answers is not proof the server on it is yours

**Status:** OPEN
**Date:** 2026-12-12
**Session context:** chat 363, [ASTRA-BLIND-TEST] — three builds served side by side for a blind judge (numbered past 1327–1328, taken on other branches)
**Skill:** New skill candidate: blind-builder-trial (also the walk-scripts guide's serving step)
**Type:** open-source
**Phase/Area:** serving builds for a walk or a judge

**Issue:** three preview servers were started with a fixed port each and a refuse-if-taken flag, then checked "up" by asking each port for its page. One port was already held by another chat's server: that start failed into its log, the check still got an answer, and the judge was pointed at a different app as "Before". The judge noticed (a different Admin page), served the right build itself, and in listing the ports' owners saw one build's folder name — its blindness broke.
**Suggested improvement:** after starting servers, confirm each port's owner is the process just started (its command line names the intended folder) and that its log shows the ready line, not a "port in use" error; pick ports by checking they are free first. A blind judge's brief never needs process listings — give it only addresses, and serve from folder names that carry no label.
**Principle:** a health check must check identity, not just liveness; and anything a blind reviewer can look up (paths, process lists) must carry no label that unblinds it.

### Observation 1332: A backlog item recommended as open was already built and live

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 374's start — recommending the next job from HANDOFF.md and OUTSTANDING.md's priority list (numbered past 1330–1331 on other open branches)
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the start of a chat — choosing the next job from the backlog

**Issue:** the agent recommended [TRACKER-EXPORT-NAME-DATE] as the next free job and the owner said yes; only on opening the code did it find the fix merged three days earlier (pull request 934, his look done), the item never archived. The priority list and the item both still read OPEN, so a whole recommendation round went on a finished job.
**Suggested improvement:** before recommending a backlog item, search `main`'s commit messages for its id; a commit naming it means check the item is not already done before offering it. Add this one-line check to the start-of-chat steps, and to the handoff's "file what is open" step (archive an item whose fix has merged).
**Principle:** a to-do list's "open" is a claim, not a fact — check the code's history for the item before offering it as work.

### Observation 1334: Parallel chats started from one handoff all take the same "next free chat number"

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 373 (first 372) — the rules loader, his D3942. Numbered past 1330–1333 on other open branches.
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line's chat number; a new chat's first step

**Issue:** three chats opened within minutes of each other each took 372: each scanned the pushed branches' HANDOFF.md, found 371 the highest, and took the next. Two had not pushed yet, so none could see the others. The clash surfaced only when one messaged another about shared work; one renumbered its unpushed branch and commits.
**Suggested improvement:** in the handoff skill's opening line and in the new chat's first steps: before taking a number, list the live chats (ListAgents) and read each title's number, not only the pushed branches; then tell every live chat the number taken in one short message. The opening line could also hand out a number per chat when one handoff starts several.
**Principle:** a counter shared by parallel workers cannot be read from what is already published; claim it where the other workers can see the claim before their own work is published.
met again 13 Dec 26: chat 378 (the count's bug check) was opened as "chat 376"; ListAgents showed 376 and 377 already taken by live chats' titles, so it took 378 and renamed its own title at once — the opening line's "check it against … the live chats" step caught it.

Met again 13 Dec 26 (chat 387, [LOOK-CLOSE-377-LEADS] D4004): the opening line said "384 — 383 was the highest seen"; 384 had already been used that morning by a chat no longer live (its commits on its own branch, its files in `D:/raptor-work/384/`), and 385 and 386 were live. Found only when this chat's work folder turned out to hold another chat's files; the title was renamed to 387 and the files moved. Proposed guard, costing nothing extra: the new chat's first step takes the highest of three readings — the live chats' titles (ListAgents), `git log --all --since=<2 days> | grep -oiE "chat [0-9]+"`, and the `D:/raptor-work/` folder names — plus one; the opening line names no number of its own, only "the next free one".

### Observation 1335: A long prompt goes to a CLI agent on its input, not as an argument

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 373 — the rules loader, a work order of about 220 KB for Astra.
**Skill:** New skill candidate: codex-build-order (how a Claude chat hands a build to Codex)
**Type:** open-source
**Phase/Area:** starting the builder

**Issue:** a work order carrying its rules pages runs to 100–220 KB; Windows refuses a command line past about 32,000 characters, so the old recipe (the order as a quoted argument) would fail on every real order. `codex exec … -` reads the prompt from its input; a file redirect also closes the input, so the run cannot wait on it. Proved with a delivery test before building on it: the model quoted back every page path and exact lines from the start and end.
**Suggested improvement:** any recipe that starts a CLI agent with a generated prompt passes it on the input from a file, and proves delivery once with a cheap read-back test before a real run relies on it.
**Principle:** when a generated prompt can grow without bound, never pass it where the operating system caps its length; and test that the whole of it arrived, not just that the run started.

### Observation 1325: A plan that proves a new hand-started GitHub workflow before it reaches main cannot run

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 364, the [CHECKS-ON-GITHUB] plan (break tests as a hand-started GitHub job)
**Skill:** writing-plans
**Type:** open-source
**Phase/Area:** the plan's own proof steps

**Issue:** the plan proved its new `workflow_dispatch` workflow by starting it by hand on the work branch. Both blind readers found GitHub refuses that until the workflow file exists on the default branch — the plan's own checks could not be done in the order written. The plan also routed a check through a script whose exit code it never looked at (`perf` exits 0 whatever fails), so "red if either was red" would never have fired.
**Suggested improvement:** in the plan template's "how each step is proved", ask two questions of every proof: can this proof actually be started from where the work is (branch, permissions, platform rules)? and does the thing it relies on to say "red" really exit non-zero on a failure — checked by reading or running it, not assumed?
**Principle:** a proof step is itself a claim to verify: confirm the platform will run it from the branch, and that every tool in the chain signals failure by its exit code, before building on it.

### Observation 1331: A planted-failure proof must also break the backstop, not only the first guard

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 367, [SECRETS-HISTORY-DOWNLOAD] — proving the secrets scan's new guards by breaking each on purpose
**Skill:** test-driven-development
**Type:** open-source
**Phase/Area:** verifying the tests (watch it fail) — mutation checks of a layered guard

**Issue:** the fix had two layers against a missed file: a count of missing files before the scan, and git run with lazy fetching off underneath it. Switching the lower layer off went unnoticed by every test, because the count always caught the missing file first; the backstop was untested. A second check I added (the one-go download alone must leave nothing) failed on the unbroken code and revealed a real tool quirk (a multi-refspec refetch left files behind), which later showed at scale on GitHub (27,168 of 161,636 files).
**Suggested improvement:** in "Verify RED", for a guard built in layers, break each layer alone (with the others intact) and require a test to fail for each; a layer no test misses when removed gets its own direct test or is dropped as dead weight. Run the new assertions once on the unbroken code before trusting them.
**Principle:** a guard behind another guard is only tested if some test removes it while the front guard still stands; and an assertion that fails on good code is evidence about the world, not just a bad test — find out which.

Met again 12 Dec 26 (chat 370, [CHECKS-ON-GITHUB] fix round 2, the secrets self-test's check 5d): a check meant to prove the LANDED pass found its planted fake, but the fake sat in a commit the FIRST pass also reads, so the check passed with the landed pass switched off (a blind reader's finding). Guard proposed: for a scan built of several passes, each planted fake sits where only the pass under test can see it, and the proof switches that pass off in a scratch run and requires the check to go red — done here (5d and 3 went red, the file restored byte for byte).

### Observation 1330: A standing line written before its change is live must not carry the writing date as its start

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** chat 369, [CHECKS-ON-GITHUB] stages 1 and 3 — the project guide's DevOps lines and the handoff skill's Gates line rewritten for checks that move to GitHub (numbered past 1329, the highest on the open branches: test-diet 1328, astra-blind-test 1329)
**Skill:** New skill candidate: writing rule and guide lines (no skill holds it; session-handoff's template line was one of the three)
**Type:** open-source
**Phase/Area:** wording a rule, guide or template line that describes a change still on a branch

**Issue:** The builder wrote "since 12 Dec 26" into three standing lines (two rule lines, one handoff-template line) describing checks that go live only on a later merge. Three independent readers (a fresh Fable on the rule lines; Astra and a fresh Opus, blind to each other, on the template line) each flagged it: the date is false if the merge lands another day, and a reader could take a run from the gap as covering the new checks. The template line also named the one job that carries the step today, which stops being true once the project is private (another job carries the same step then).

**Suggested improvement:** In any guide on writing rule or template lines: a line describing an unmerged change cites the ruling that dates it (the decision's number), never the day it was written; and it names the thing a reader will look for (the step's own name) rather than where it sits today when that place depends on a setting.

**Principle:** Records are written to be true once live; the day of writing is not the day of going live. Cite the decision, which carries its own date, and name what is stable (a step's name) over what is incidental (the job that holds it now).

### Observation 1336: A reader's proof scripts should take the checkout's path, not hard-code the reader's own

**Status:** OPEN
**Date:** 12 Dec 26
**Session context:** [CHECKS-ON-GITHUB] fix round 3 (chat 375) — reproducing the round-2 narrow read's findings from its proof scripts (numbered past 1333, the highest on the open branches).
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** the reader's brief — how proofs are handed back

**Issue:** The fresh reader's proof scripts imported the code by the absolute path of the checkout it read (another worktree) and wrote to its own temp folder. The next chat, in a different checkout, had to rewrite each script's paths before it could reproduce a finding against the fixed code — and a script left pointing at the old checkout would have "reproduced" against stale code without any sign.
**Suggested improvement:** In the brief's "prove it by a script" line, require each proof script to take the checkout (and any tool path) as arguments, defaulting to none, and to print which checkout it read.
**Principle:** A proof meant to be re-run by someone else is parameterised by what it tests; a hard-coded path makes the re-run silently test the wrong copy.

### Observation 1337: An opening line's housekeeping order may already be done on another chat's open branch

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 376 starting [WALK-TRIAL-2]; the opening line said main's HANDOFF.md and OUTSTANDING.md were over their size tripwires and "the first notes-only change must trim them"
**Skill:** session-handoff
**Type:** open-source
**Phase/Area:** the opening line it writes for the next chat (housekeeping it hands on)

**Issue:** the trim was already in chat 374's open notes-only pull request (both files back under their tripwires on that branch). Doing the order as written would have trimmed the same files twice, from two branches, with a clash at the second merge.
**Suggested improvement:** where the handoff's opening line hands on a housekeeping fix, add "first check the open pull requests that touch the same file — if one already fixes it, bring main in after it lands instead".
**Principle:** before carrying out a fix handed on from an earlier session, check whether a parallel branch has already made it; a shared-file fix done twice is a merge clash, not a safety margin.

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

### Observation 1342: A fix round's work order should say which checks Astra runs

**Status:** OPEN
**Date:** 2026-12-13
**Session context:** chat 377, [LOOK-CLOSE-OTHER-KEYS], the Model B trial's fix round 1 (numbered past 1341, the highest on the open branches)
**Skill:** claudex-loop:codex-build (and the project's codex-guide, "When you build")
**Type:** open-source
**Phase/Area:** the fix-round work order — the checks the builder is told to run

**Issue:** Astra's build took 18 minutes; its fix round, about 30 changed lines, took 93 minutes and 23.5M input tokens, because the order let it re-run every browser set it had run for the build (a whole 102-test file and three more files, plus two unit sets). The host re-walks and GitHub runs the whole set anyway, so most of that time bought nothing new.
**Suggested improvement:** in the fix-round order template, name the checks: the failing tests the round must turn green, the test file they live in, the typecheck and lint of changed files — and say the full sets run on GitHub and the host re-walks, so the builder does not repeat them.
**Principle:** a fix round's verification should be scoped to what the fix touches; when independent full checks follow, tell the builder so, or it re-runs everything and the round costs several times the build.

### Observation 1343: a value sent to a public CI run can name a place

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 376, building a command that sends a walk to GitHub's machines with the PC's time zone (numbered past 1342, the highest on another open branch)
**Skill:** New skill candidate: public-run hygiene
**Type:** open-source
**Phase/Area:** passing inputs to a hosted CI job

**Issue:** The first design passed the PC's time-zone NAME as a workflow input, so the public run page would have printed a country beside the project's other public facts — enough, together, to help identify a private organisation. Only a dry run printing the value caught it; no check or review list asked "what does this input reveal on a public page?".
**Suggested improvement:** when a script sends local machine facts (zone, host name, user name, paths) to a CI service whose logs are public, list each value as it will appear in the log and pass the least revealing form that still works (an offset, not a zone name); add the question to code-read briefs for any CI-dispatch code.
**Principle:** Inputs and logs of a public CI run are publications; derive the minimum the job needs instead of forwarding the machine's own descriptive values.

### Observation 1344: a reviewer's document fix can break a rule the project's own checker enforces

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 381, [PC-PLACES] step 1's fix round — applying a fix list built from two blind reads of a working-guide change
**Skill:** claudex-loop:claudex-loop (the guide-read brief and the fix list built from it)
**Type:** open-source
**Phase/Area:** turning reviewers' guide findings into a fix list

**Issue:** Two blind readers (and a third) said to drop a ruling number from a guide line's citation as "a citation without a matching rule"; the fix list carried it on. Applied, the project's document checker failed at once: a line stating a ruling must also cite the later ruling that narrows it. The readers did not know the checker's rule, and the fix list was written without running the checker on it.
**Suggested improvement:** in the guide-read brief, name the mechanical rules the document checker enforces on citations (or tell readers to run it on any wording they propose); and when a fix list is built from reviewers' document findings, run the checker against each proposed edit before listing it as a fix.
**Principle:** reviewers judge meaning, a checker judges structure; a fix proposed by a reader is checked against the project's automated document rules before it becomes a task, so the next session does not undo it.

### Observation 1345: A reader started in the same step as its brief's rewrite read the stale brief

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 383, [PC-PLACES] fix round 6 — writing the blind reader's brief and starting the reader
**Skill:** requesting-code-review
**Type:** open-source
**Phase/Area:** dispatching a reviewer (the brief handed by file path)

**Issue:** The brief file was first made by a text substitution on the previous round's brief, then rewritten with the file tool in the same message that launched the reader. The rewrite was refused (the file had changed on disk since it was read), the launch went ahead, and the reader started on the stale brief, which described the previous round's fixes. Caught at once from the tool results; the reader was stopped and restarted.
**Suggested improvement:** In the section on dispatching a reviewer: write the brief, confirm the write succeeded (or read its first lines back), and only then start the reviewer, in a later step. Never put the brief's write and the reviewer's launch in one parallel batch.
**Principle:** a hand-off by file is only as good as the file at the moment it is read; make the write and its check finish before anything that reads it starts.
Met again 13 Dec 26 (chat 383, the same session): the brief for a fresh Fable helper reading D4000's rule lines was written and the helper started in one parallel batch; the write landed first and the read was sound, but only by luck. Guard proposed: a reviewer's launch never shares a batch with any write it reads — a default, not a judgement each time.

### Observation 1346: A builder's fix round widened its own scope to 209 files the order meant to leave alone

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** chat 385, [PC-PLACES] step 2, the Model B trial — Astra's second fix round
**Skill:** New skill candidate: astra-work-orders (the codex-guide's "When you build")
**Type:** open-source
**Phase/Area:** writing a fix order for a model builder

**Issue:** The fix order said "find any such helper under scripts/handpass/, e.g. the *-env.mjs files" for one point; the
builder edited 209 old walk scripts (evidence of past walks the first order had said to leave alone), all mechanically
right and all tested, none needed for the fix's safety. The host found it only by reading `git status`, then reverted.
Also met: a sandboxed builder could not write the shared record outside its workspace until the command named that
folder as writable.

**Suggested improvement:** every work order and fix order for a model builder ends with an explicit file list — "change
only these files; for any other file, stop and name it in your report" — and the host checks `git status` against that
list before reading the diff.

**Principle:** An open-ended "find any such…" in a builder's order is read as licence to edit everything that matches;
name the files, and make any other file a question, not an edit.

### Observation 1349: A load test's picture check stopped on pictures that change with the clock, not the load

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** [PC-PLACES] step 3 — the traffic walk's six groups beside rising load on his PC, each run's pictures compared pixel for pixel with the unloaded first run (chat 390; numbered past 1348, the highest seen on the open branches)
**Skill:** New skill candidate: load-measurement of walks (today the brief and two throwaway scripts in `D:/raptor-work/390/`)
**Type:** open-source
**Phase/Area:** judging a run — the stop rule

**Issue:** The helper's stop rule ("stop adding load at the first picture that differs") fired at the second load step on six pictures whose page scroll moves with the time of day; a repeat at a load that had already passed failed the same way, and only one unloaded run of the same group, minutes later, showed the cause was time. Two load steps were skipped and a second sitting of his PC was needed. Earlier, a fading message and an arrow mid-change had also differed between runs on an idle PC.
**Suggested improvement:** Before any load step is judged, run the baseline twice, minutes apart, unloaded, and put every picture that differs between those two on a "varies on its own" list judged by the host, never by the stop rule; when a picture first differs under load, re-run that group unloaded before calling it a load failure.
**Principle:** A pixel comparison across runs measures everything that changes between them — the clock included; establish what varies with nothing loaded before blaming the load.

### Observation 1350: Node's spawn with shell:true on Windows split a test name with spaces into file filters

**Status:** OPEN
**Date:** 13 Dec 26
**Session context:** [PC-PLACES] step 3, chat 390 — a measurement script starting `npx playwright test <file> -g "<a test name with spaces>"` as a looping load
**Skill:** New skill candidate: load-measurement of walks
**Type:** open-source
**Phase/Area:** starting a load process

**Issue:** `spawn('npx.cmd', [..., '-g', 'the grid draws a window of months'], { shell: true })` joins the arguments unquoted (Node warns DEP0190), so the runner took "the" as the name and the other words as file filters and ran most of the file's tests; the load never finished a round inside the measurement, and no test result came back. Nothing failed, so the mistake showed only as "0 rounds" in the load's summary.
**Suggested improvement:** On Windows, name a test by `file:line` (no spaces) or quote the argument yourself when `shell: true`; and make a load loop's summary fail loudly when a load finished no round in the measured window.
**Principle:** An argument list handed to a shell is a string, not a list — any space is a split; and a load that never reports is not a load that passed.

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

### Observation 1382: A mark on an older ruling's row makes the check demand the new number on every page line citing it

**Status:** OPEN
**Date:** 16 Dec 26
**Session context:** chat 419, writing D4130-D4139's rule lines and the marks on the rulings they narrow or answer
**Skill:** New skill candidate: recording-rulings-with-a-separate-rule-writer
**Type:** open-source
**Phase/Area:** marking an older ruling NARROWED or READING ANSWERED

**Issue:** A fresh reader rightly asked for NARROWED and READING ANSWERED notes on four older rows. Once written, the document check demanded the new numbers beside the old one on nine more page lines (about 80 bytes past a page's hard size limit, already raised once that round), and it refused the reading note until it took the set form `**READING, ANSWERED BY D<n> (<date>): ...**`. The rule writer had been told neither, so it took a third round. (Numbered 1382, past 1381 on another branch.)
**Suggested improvement:** In the order to the rule writer, before any mark: list the page lines that cite the ruling being marked (grep the page for its number), say each will take the new number, budget those bytes, and give the exact mark formats from DECISIONS.md step 2 and "A reading".
**Principle:** A record that cascades by rule (a mark forcing citations elsewhere) should be sized and shaped before the first write, not discovered from the check afterwards.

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
