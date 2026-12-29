# HANDOFF — where things stand, and what is next

**A new chat reads this first.** It is the ONE handoff (D140, 24 Sep 26): `## Now` holds one block per open chat's
branch — where it stands, what it left, what to do next — and `## Next, in order` is the project's order; below
them, the standing facts. It holds CURRENT state only: a finished story is in git and, when a whole section left,
in `raptor-port/docs/archive/` (the 4 Sep 26 snapshot of this file is `HANDOFF-ARCHIVE.md`, frozen); open work is
in `OUTSTANDING.md`; where each kind of fact goes is `.claude/rules/doc-structure.md`, loaded in every chat.

**Before acting on a block:** `git fetch`, then check the branch and PR it names — it describes the world when it
was written. Never push while a PR's checks are running (D151) — a push starts two runs, so read them all: `gh run list --branch <branch> --limit 6 --json status,workflowName,headSha`, none of the last pushed commit `queued` or `in_progress` (D870).
Bring the checkout level BEFORE reading this file: a chat continuing a pushed branch runs `git pull --ff-only`; a fresh
worktree has no upstream, so "git pull" pulls nothing there — `git fetch origin`, then `git merge --ff-only origin/main`.
Before building anything, list the live chats and the files each one's branch changes, compare them with the files your job will touch, and if they overlap tell him plainly — which chat, what clashes, and whether to wait, go first or run alongside (D3352). List the live chats (`ListAgents`): if the one that wrote
the block is still running, or another already holds the item you were told to start, message it and agree who owns
each remaining step before touching anything. If your opening message and the block's "Opening line" or "Pick up
here" differ, name the difference to him and ask before starting.
**Writing a block** (the session-handoff skill does it, at every handoff): rewrite ONLY your own block, between its
markers, even when nothing is pending; newest block first; remove another chat's block only after `git fetch` shows
its work merged and its open residue is filed in `OUTSTANDING.md`. Two parallel chats each keep their own block, and
the later merge keeps both (D78).

## Now
<!-- now:claude/lw-landings-648 -->
### CHAT 666 (after 656) — THE GRID JOB, [LW-GRID-LANDINGS]: the open finds mended but "Pick dates…", his four answers planned — written 30 Dec 26, about 02:10 (compacted once, 01:51) — verify before use
- **Where it started:** his line of 30 Dec: do the Unfinished list in order; "Nothing goes live without my "merge live"." Chat 656 is archived; its folder held nothing of its own.
- **Done:** `main` in (`bfa2cedbc6`; one import line of `Matrix.tsx` clashed, both sides kept; `ui/presses.ts` is `main`'s with `ageOf` added). Build clean; `undo-wire`, `latetap`, `latetap-comes`, `doubletap-busy`, `ui/landing` green after it. **The slow-machine tests** ([LW-DOUBLETAP-LEFTOVERS] 5): `ownClock` in `leavewar/testkit.ts`; `doubletap`, `-windows`, `-more`, `daylist-double-tap`, `undo-twice` stand on it, no answer changed (one wait of 600 became 601, the guard's own edge), all green.
- **Unfinished, in order:**
  1. **DONE: GitHub's full set by hand on `c3df2683b2`** (run 52576580334): every group green. (The test clock is proved: all five files pass on a machine 0.7 s slow, and each fails with its half of the guard off; `D:/raptor-work/666/logs/b-*.log`.)
  2. **The Undo finds: DONE** (sheet §12, 6; Astra 2's 1 and 2): each man's days compared over the whole step, `undo-wire.ts` `lwLandingOf`; both seen failing first; `undo-wire` 55, `whoplaced` 30, `undoland` 27 green. To be read and walked with the rest (5 and 6).
  3. **"Pick dates…"** (§12, 1; mended before and found again, so D4340): a fresh Fable has the cause and redesign, its report not in yet. Order `D:/raptor-work/666/orders/fable-pickdates.md`, its copy `D:/raptor-work/666/fable` (its tests `src/leavewar/pickdates.test.tsx`). It also gives the cure of the note's words and of `OilLeftNote.tsx` (§12, 2). Opus builds it. With it goes `latetap-comes.test.tsx` (§12, 4), uncommitted: given a real 0.7 s it FAILS on this build, the late click approves a leave. No report within the hour: ask the helper, or start a fresh Fable with the same order.
  4. **The grid's small finds: DONE** (§12, 3 and 5, and the last two of 6; `c7ffb0830a`): each seen failing first; `landing` 49, `msq-fix4-approvals-pick`, `multi-sqn-fixread2-war` green; types and lint clean. To be read and walked with the rest.
  5. **His four answers, D4790 to D4793: PLANNED**, `raptor-port/docs/superpowers/plans/2026-12-30-lw-four-answers-plan.md` (high risk: D4790 is a guard). Astra is reading it (order `D:/raptor-work/666/orders/plan-read-four.md`, copy `read-astra1`, report `D:/raptor-work/666/reports/plan-astra.md`); then the plan is put right and a fresh Opus reads it by the same order (its copy by `orders/make-copy.mjs`); then it is built, tests first.
  6. A fresh pair of reads on all that changed; the walk of part B and the mends, HIGH risk (two scenario designers, `plan-gate.mjs`, Claude's cloud, D4424); `gh pr create`; GitHub's full check; his look.
  7. **DONE:** [LW-APPROVALS-PHONE-FLAKE] archived and its block out; what it left open is in 5, 6 and the questions below, and one unsteady schedule test in [LW-TESTS-SETTLE-SWEEP]. The sheet and `file-map.md` are true up to `c7ffb0830a`.
- **Branch:** `claude/lw-landings-648`, level with `main` as of `ad466a720e`; no pull request yet.
- **Overlap:** chat 660 (pull request 1092, may go live first) agreed 30 Dec: `store.ts` is free for `initStore`, `focusDay`, `dayTurned`, `warFocus`; `ui/EventSheet.tsx` and `ui/keepbelow.ts` are left to it (D4790 must reach the event window without changing that file, or ask it first).
- **In the folder, uncommitted:** `raptor-port/src/leavewar/latetap-comes.test.tsx` alone, waiting for 3.
- **Open questions for him** (each needs a picture, a recommendation and a fresh reader first; none put yet): (1) on a PC, should a just-opened Leave War window ignore a mouse's click too (D4790's open reading)? (2) with dates open for bidding the ring stands on the first open date, not today: only today? (3) should the day panel's ✕ never open Settings at a second tap, as D4791 rules for the Calendar's? (4) [LW-DOUBLETAP-LEFTOVERS] 16: one rule for the whole app, or a guard a place? Before it goes live, tell him two browser tests of this job now expect something else (D4503): the hidden grid is drawn round the month he will come back to.
- **Work files:** `D:/raptor-work/666/` (this chat's), `D:/raptor-work/656/`, `D:/raptor-work/648/` (copies and builds to delete once live).
- **Pick up here:** 3 and 5, whichever report is in.
- **Rulings:** none new; D4790 to D4793 on `main`; D4794 to D4799 kept for this job · **Walk:** part B and the mends not walked · **Not checked:** an iPad with its pencil · **Reads owed:** none · **Next chat number:** 667, or the next free one by the live titles (D1744) · **Model:** Opus 5.6, high
<!-- /now -->

<!-- now:claude/db-limits-notes-657 -->
### CHAT 657 (after 634) — [DB-LIMITS-TEST]'s findings, IT guide and rulings brought to `main`, with two more notes jobs — written 29 Dec 26, 22:25 — verify before use
- **What:** notes only, on branch `claude/db-limits-notes-657` in D:/raptor-work/chats/Raptor/elated-williams-b71fb0. His go: "Now, alongside", to the three jobs he had put off. The test itself goes on, on its own branch, which is never merged: its block is in `HANDOFF.md` of C:/Users/User/projects/Raptor-trial329.
- **Done:** (1) the findings, the IT guide, the report and 66 rulings, five renumbered: that branch's D4530, D4531, D4532, D4643, D4644 are D4800 to D4804 here; the test's own rules moved whole to `raptor-port/docs/superpowers/specs/2026-12-29-db-limits-test-rules.md`. (2) `raptor-port/docs/data-model.md`: Microsoft's id, "joined once", the rights kept apart, the AccessRecord. (3) the IT guide's section 3 part E written anew by D4770; the five practice jobs as text, `raptor-port/docs/superpowers/specs/2026-12-29-db-trial-jobs.md`.
- **Left on the test's branch on purpose:** its programs, their designs and reads that no ruling names, its notes in the skill log (to come at the test's end).
- **From now on the findings, the report and the IT guide are written HERE,** not on the test's branch: his try of A and B (one save lets a person in, with a role) goes into them.
- **Read twice by fresh Opus helpers,** for private details (3 passages out, 5 made plainer) and for meaning (12 points mended, most in the job that lets people in); a third looks at the mends alone. **Next:** his "merge live" on the pull request (it changes the working guide), then the four steps of `raptor-port/docs/shipping-steps.md`. **With him:** one question about older branches, in the state file on his PC; delete no branch without his word. By the minute: `D:/raptor-work/657/STATE.md`.
- **Rulings:** none new; the next free number is past D4804 · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 658 or the next free one by the live titles · **Model:** Opus 5.6, high.
<!-- /now -->
<!-- now:claude/plan-not-last-admin-632 -->
### CHAT 644 (after 632, 633, 637, 639 and 643): A SQUADRON'S FIRST ADMIN OF ITS OWN (C10, his D4720) — written 29 Dec 26, 11:14 — verify before use
- **Now: two small additions in hand after his answers (below); the rest DONE.** Branch `claude/plan-not-last-admin-632`, pull request 1099, worked on in D:/raptor-work/chats/Raptor/strange-greider-d26650. Built, walked, every read in and settled; `main` brought in 29 Dec, 11:12, with chat 647's job (pull request 1103), no line of the app joined by hand but two rules of `27-ask-card.css` side by side; the joined code is tested by the full check on that push. Read that full check on the last pushed commit before merging; its preview: https://seejiaokai.github.io/Raptor/pr/1099/.
- **His look page** (private, 13 pictures of the real app, six items): https://claude.ai/artifact/QESQP4hGhJ44Tt88qJGPAy. Made by `D:/raptor-work/644/page/make.py`; a changed word is a new version, `page/hold.py`, cleared by a fresh lean helper before he gets it.
- **THE NIGHT OF 29 DEC 26, 00:00 to 12:00, Medium. After a compaction: re-read this block, the overnight guide (`.claude/skills/overnight/SKILL.md`) and the files of the step in hand before the next change; note the compaction with its time, read from the clock (`date`).** His word: "12 to all chats", "Medium to all", "Go" (00:02). Nothing merges. Compacted three times: noted 00:52, 03:22, 05:25.
  - **(1)** this job: done, above.
  - **(2)** three small older faults on Admin → Users ([FIRST-ADMIN-WALK-LEADS] 5, 21, 22), branch `claude/users-small-644`, cut from this one, no pull request at night. **Where it stands is written in that branch's own `HANDOFF.md`, this chat's block,** and `D:/raptor-work/644/users/`.
  - Not picked: (3), the drawings for [LAST-ADMIN-GUARD].
- **IN HAND, 29 Dec, afternoon: he answered "A, 6 yes"** (his exact words and the line: the his-words brief `raptor-port/docs/superpowers/briefs/2026-12-28-admin-for-150-his-words.md`, numbers 6 to 9). NOT ready for "merge live" until all of this is done; the pull request is a draft meanwhile. Tick each here as it lands:
  1. **The line (A): DONE** in `raptor-port/src/ui/squadrons-model.ts noAdminLine`, test first.
  2. **6 yes: it was built already** (item 6 showed the app as built; the block and the morning report wrongly said a small build): only a test with the app's own words added, `src/leavewar/posting-plan-note.test.ts`. Tell him so.
  3. **Records: written** (D4723 confirmed by "6 yes"; D4784, look only, at C10 and [XFER]), checked by a fresh Opus.
  4. **LEFT:** GitHub's full check on the last pushed commit (`gh pr ready 1099` after `main` is level), then tell him it is ready, with the pictures and the preview; then his "merge live".
- **Settled:** D4720, D4723, D4784; the plans `raptor-port/docs/superpowers/plans/2026-12-28-admin-for-150.md` and `2026-12-29-question-card-short-screen.md`, each cleared (`.claude/plan-clearances/`), the second after its code.
- **The evidence sheet:** `raptor-port/docs/handpass/2026-12-28-admin-for-150.md`: the walk, every read and its outcome, the host's presses, what was not walked. Orders and reports: `D:/raptor-work/643/`, `D:/raptor-work/644/`.
- **To tell him in the closing report:** an Undo that leaves 150's last Plan ended now says so; overdue postings run by their dates (before, the later leaver went first: as a Delete, for good); an open posting sheet follows a change of access; the Delete question fits a phone on its side and its keys reach every line, but for a sliver of a line's edge in a window about 200 high (two of the last read's three readers wanted that sliver corrected before it went live, the third advised no change; the host left it and called no second redesign, a narrow reading of D4597: his to change); two "+ New squadron" faults after an Undo filed; page limits raised, People & accounts to 67,867 and screen design to 28,484 (D3601); the tests that now expect the opposite (D4503, the sheet's table); no note where the Plan holder is made a master admin; the reminder comes back should 150 ever again have no admin of its own; the note also speaks when an Undo or a new admin frees a waiting posting that ends the last Plan (Astra wanted it silent); the button clears an old search on Users even with 150 in view; two squadrons lost on different dates get a sentence each. **Told already, no answer:** two admins of one squadron leaving on one date may be named wrongly or not at all; "Undo post out" says no note; the new amber line moves "Post out" (D2809, its own job).
- **On his "merge live":** the four steps of `raptor-port/docs/shipping-steps.md`; then C10 in `OUTSTANDING.md` [MSQ-LATER-LIST] closed, [UNDO-SMALL-ONES]' "+ New squadron … First admin" with it; port 4601 released (`gatelock.mjs port --release 4601`); this job's copies deleted (`D:/raptor-work/644/read-*`, the links in them checked first); then job 2's pull request. Chat 643 has stopped, nothing left in its folder; the app refused to archive it: ask him.
- **Other chats:** 648 (pull request 1100) also changes `src/leavewar/ui/Matrix.tsx`, `gridguard.ts` and `ui/AskCard.tsx` (the second tap; the two join by themselves, agreed 29 Dec 08:05); 647 (1103) is live and in here. Whoever goes live second brings `main` in and re-runs what the two touch together.
- **Rulings:** D4723 (his "1A"; narrows D1628) · **Walk:** ten in the cloud, 28 Dec, the evidence sheet · **Reads owed:** none · **Next chat number:** 648, or higher if another block or a live title says so · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/checks-each-merge-631 -->
### CHAT 635 — GITHUB'S CHECKS AT EACH MERGE, STEP 1: built, read and tried; pull request 1098 waits for his "merge live" — written 28 Dec 26, 19:20 (compacted once, about 17:50) — verify before use
- **Where it started:** chat 631 designed it and he ruled D4700 to D4703, "all as recommended". Chat 635 has step 1 of [CHECKS-EACH-MERGE] only: quick checks while a job is fixed (D4701).
- **Shipped:** nothing until pull request 1098 is merged (`gh pr view 1098 --json state,mergedAt`); then all of step 1.
- **What it is:** a draft pull request gets a quick check (about 6 minutes) and can never be merged; marked ready it gets the full one by itself. What fails and then passes with no app file changed is named on the run's page and by `node raptor-port/scripts/ci/unsteady.mjs list`. How a chat uses it: `raptor-port/docs/shipping-steps.md` §"The loop, change by change".
- **The plan, cleared** (V-0aafbf76): `raptor-port/docs/superpowers/plans/2026-12-28-checks-step1-plan.md`; its §3.4 and §6 are overtaken by `raptor-port/docs/superpowers/briefs/2026-12-28-checks-step1-redesign.md` (a fresh Fable's redesign, D4340; every read, what was taken and what was accepted and why; the trial's results).
- **Next, in this order:**
  1. The last full check of pull request 1098 green on its last commit, then his look and "merge live"; the four merge steps.
  2. Once live: one line to every running chat (D4401), naming the open drafts 884, 1021, 1022, 1076: a draft now gets a quick check only. The next handoff removes the block of `claude/report-notes-616` (merged) and this one.
  3. [LW-APPROVALS-PHONE-FLAKE], a job of its own that changes the app: a fault, not a test's: the Leave War's phone grid goes blank for a moment (evidence `raptor-port/docs/superpowers/briefs/2026-12-28-grid-goes-blank-after-approvals.md`). A fresh Fable finds the cause. It must be live before the next.
  4. [RED-MAIN-REFUSED], step 2 of the four; then the wider split and the notes (the order: `raptor-port/docs/superpowers/plans/2026-12-28-checks-each-merge-order.md`).
- **To tell him with the look:** no real merge was tried in the trial; two of the three unsteady tests were steady already and the third is the fault of 3.
- **Branch:** `claude/checks-each-merge-631`; worked on in D:/raptor-work/chats/Raptor/confident-lovelace-5df57f; work files D:/raptor-work/635-checks/.
- **Open questions for him:** none but his look. **Settled with other chats:** none open; chat 630's send-back hook is in force (a report with `Walk:` and `Not checked:` carries `report.mjs`'s print).
- **Rulings:** none new; D4704 to D4719 are this job's to use · **Walk:** none, no app change · **Next chat number:** 636 (check the live titles) · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/report-notes-616 -->
### CHAT 630 (after 616): THE PRINTED CLOSING REPORT, PART B ([REPORT-PRINTED]; his D4643, D4647) — written 28 Dec 26, 15:17 — verify before use
- **After a compaction: re-read this block, the plan and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).**
- **What it is:** a hook at the end of a chat's turn sends a closing report that speaks of GitHub or of going live back once where the program's print is missing, or where a print in it is not the program's. Plan: `raptor-port/docs/superpowers/plans/2026-12-28-report-asked-design.md`, cleared before any code (V-e365c5cd). Sheet, with what was tried: `raptor-port/docs/handpass/2026-12-28-report-asked.md`.
- **Where it stands (16:23):** built, tried with eight real chats, read twice, blind, by an Astra and an Opus: nothing left that stops it; a few shapes no real message has listed in the backlog item; the plan's version 3 cleared (V-2f6cb993). **His "Merge live" was typed in chat 630 on 28 Dec, about 16:20,** after the report with its print, the 39 a day and the ten-jobs reading: it covers pull request 1096. **Steps left, if this still reads "not live" (`gh pr view 1096 --json state`):** GitHub's run on the last commit green; the four merge steps (`shipping-steps.md`, lock with `RAPTOR_GATE_LOCK='C:/Users/User/.raptor-merge-lock'`; behind `main`: bring it in and run again, his word still stands); `live-check.mjs 1096` with `--link` and without; the main folder `C:/Users/User/projects/Raptor` brought level with `main` if nothing unsaved stands in it, then the hook seen at work in a real chat; chats 623, 624, 625, 628, 629, 631 told in one line (D4401; 631 asked for the word); the copies `r1-astra`, `c1-*`, `c2-*`, `old`, `oldhook` under `D:/raptor-work/630` deleted, reports kept; one notification; the closing report with the program's print.
- **Then:** his look is this chat's own report. It goes live only on his own "merge live", typed here.
- **To tell him before he is asked:** 39 messages a day, not the 27 he was told (counted over days before the "Not checked:" line existed), a few of them answers that carry a report's two lines; 5 to 9 lines more in each; forgotten, the report comes twice; what it cannot stop (the plan's section 7).
- **Once live:** the main folder is brought level with `main` (chats take their hooks from there; it was 41 merges behind on 28 Dec), if nothing unsaved stands in it. Then ten real jobs of its own; the plan check's ten run on ([PLAN-GATE]: this job is one of them, its first version held on two rulings).
- **Overlap:** chat 631, not started yet, will change the push guard and the shipping pages ([RED-MAIN-REFUSED], D4681, told by 622): this branch adds one line to `shipping-steps.md` and one entry to `settings.json`, and leaves the push guard alone.
- **From chat 616, still true:** D4644: a read Astra's safeguard stops is never run again; never put to him again; `bug-check-order.md` §4 still holds the old wording ([MODEL-RULES-RIPPLE]). The two unsteady Leave War tests ([LW-TESTS-SETTLE-SWEEP]) hold up `main`'s link when GitHub is busy. LEAVE D3330 (chat 614's); never write into `D:/raptor-work/614`.
- **Open questions for him:** none but "merge live". **Branch:** `claude/report-notes-616`. **Copies:** `D:/raptor-work/630/` (`r1-astra`, `c1-astra`, `c1-opus`, `old`: deleted once live; orders, reports and scripts stay).
- **Rulings:** none new; D4648 to D4659 were this branch's to use, D4663 to D4669 and D4681 are others' · **Walk:** none, no app change · **Not checked:** the hook in a chat of the app itself, only possible once live; a report sent twice on his phone; a cloud chat · **Reads owed:** none · **Next chat number:** 632 (631 is promised; check the live titles) · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/plan-holder-master-622 -->
### CHAT 622 (after 618) — THE NIGHT OF 28 DEC 26, 03:37 to about 13:25: faster GitHub checks and D1 live, C10 designed — verify before use
- After a compaction: re-read this block, the overnight guide and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).
- **His go, 03:37: *"Go medium"*, and 03:39: *"After job 1 and 2 is done auto merge live"*** (jobs 1 and 2 and their records, this run only; job 3 waits for his "merge live"). His words and the questions: `raptor-port/docs/superpowers/briefs/2026-12-28-faster-checks-his-words.md`.
- **Job 1, the faster checks: LIVE** (pull request 1089, merged 10:48). About 18 minutes on GitHub in 14 unit and 9 browser parts, every test still run; the sheet `raptor-port/docs/handpass/2026-12-28-faster-checks.md`. The main link now carries `main-link.json`, and `live-check.mjs` reads it.
- **Job 2, D1, the Tracker pace overwritten by Redo:** **LIVE** (pull request 1093); the sheet `raptor-port/docs/handpass/2026-12-28-tracker-pace-redo.md`. Older small finds beside it: [MSQ-LATER-LIST], D1's line.
- **Job 3, C10: ruled again (his D4639), not built.** [MSQ-LATER-LIST], C10, holds the whole order: his picture first, then the build. The design on branch `claude/plan-holder-master-622` and `D:/raptor-work/622/c10/build-order.md` are NOT to be used. Before touching `state/perms.ts` or `state/accounts.ts`: `D:/raptor-work/622/c10/keep-out.md` (chat 624).
- **The early update: MERGED 28 Dec, 14:20** (pull request 1094, merge `6d1bf5796e`, his "Merge live  the early update"): its page was published within a minute; **LIVE 14:37**, both live checks ended well, the running chats told. [MAIN-REPEAT-RUN] archived; what it left, the overnight guide's two lines among it: [CHECKS-EACH-MERGE].
- **His three answers of 28 Dec, afternoon: RECORDED**, on `main` by the notes pull request of branch `claude/last-admin-622` (his yes, 28 Dec) (his words: `raptor-port/docs/superpowers/briefs/2026-12-28-questions-622-his-words.md`). **D4639**: Plan never counts as a squadron's last admin; the guard rail starts with its first admin of its own; replaces D2247 and D4637; to build: [MSQ-LATER-LIST], C10, the note's picture first. **D4680** (a real fault on the link: at any hour, the old version put back if he has not answered in time) and **D4681** (no merge onto a failed `main`): not in force until built by [RED-MAIN-REFUSED].
- **NEXT, two fresh chats he starts:** (a) chat 631, on GitHub's checks at every merge: [CHECKS-EACH-MERGE], with [RED-MAIN-REFUSED] in the same files; (b) chat 632, C10 (D4639): the picture, his answer, then the build. Chat 622 touches none of their files.
- **Questions waiting for him:** none now. To be asked with C10's picture: are the master admins told on their bells when a squadron is left with nobody (D4639's row).
- **To tell him from the night, if the morning report did not:** the early update holds to "within minutes" only when GitHub's own page queue is short (28 Dec: 34 minutes once), filed with a cure to look for in [CHECKS-EACH-MERGE]; the file cuts he approved in outline are not built (by the plan's estimate under a quarter of a minute); the tests whose expectations turned (D4503: job 1's sheet, the redesign's plan); the cloud walk's start was refused by the app's permission check, so both walks ran on his PC; an older Tracker fault still loses a pace (a chart ball held while typing), one line to cure, held by his hold.
- **THEN HOLD (his words in chat 615, 28 Dec 26: *"hold those things they are fixing once their checks speed job is done"*; read at the source by chat 618; an order of work, no ruling):** once the faster checks are live, only TWO multi-squadron fixes start, released by him in chat 615 the same day (*"Yes, release both"*, read at the source): **D1** (the Tracker pace overwritten by Redo) and **C10** (now his D4639). Everything else stays held until he says so: D2, D26, the rest of [MSQ-LATER-LIST] and its neighbours. Going live still needs his "merge live". If either needs `state/perms.ts` or another file of the look-back jobs, message that job's chat first (619, 620 or 621). The look-back fixes go first, three jobs, each in a chat of its own: OIL (`claude/lookback-notes-569`), the published record (`claude/lookback-published`), accounts and shared inputs (`claude/lookback-accounts`). Where they meet ours: D2 (`leavewar/ui/BidPicker.tsx`), D4 (`state/person-delete.ts`), D26 (`leavewar/sync.ts`, `state/store.ts`), D3 and D20 (the Undo), [UNDO-BOXES-FOLLOW], [INPUT-SEVEN-ANSWERS] and [INPUT-WINDOW-READ7-LOW] (`ui/InputWindow.tsx`, `inputedit.tsx`), [UNDO-REFRESH-ANSWERS]. D1 (the Tracker) and C10 (`state/lastadmin.ts`, `accounts.ts`; his D4639: permissions, high risk, a security read) meet none, by chat 615's list. D26 is new: files lost at Refuse on the live app, read in the code, not pressed (told him 28 Dec; noted for OIL's last step, chat 619). Tell chats 619 (OIL), 620 (published record) and 621 (accounts, shared inputs) when the trim and the faster checks are each live; chat 615 is closing (its word, 28 Dec). [LIVE-CHECK-EMPTY-LIST], small and no app change, may go with the checks job.
- **To tell or ask him, not yet done:** [TURNED-TESTS-ASK] (three tests turned with no ruling; a list to be told), D27 and the other "his to decide" lines the trim filed, when he says (D994); the iPhone guide of 29 Oct seems lost ([REPO-TIDY]); an admin's bell line when a member files late ([TRIM-SMALL-LEADS]); on 4 Jan 27, that the doubled usage has ended (D4365).
- **Tidying left:** the spare branches `claude/cloud-walk-614-*`; only the built copies (`built-*`, `node_modules`) in `D:/raptor-work/614/`, `614-s*` and `617/` (unlink a `node_modules` link first; pictures kept to 11 Jan, D3391). **Folders that hold an only copy and stay:** `D:/raptor-work/417/reads`, `434/drawcheck/run2`, `452/qpage/img`, `515`, `530/ask-buttons`, `564/walks`, `569/readers`, `570`, `614/reads`, `614/host`, `614/walks`, `617/host`; before deleting any folder, search `OUTSTANDING.md` for its path.
- **Rulings:** D4638 (restates D4632); D4639, D4680, D4681 (28 Dec, afternoon); D4640 to D4659 chat 616's · **Walk:** job 1 none due (no app change); job 2 its sheet · **Reads owed:** none · **Next chat number:** 633 (629 and 630 are taken, 631 and 632 given above); check the live titles · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/shared-input-keeps-right -->
### CHAT 647 (after 645) — [SHARED-INPUT-KEEPS]: everyone named in a shared input may edit it (D4760, D4761, D4762): BUILT, walked, read clean; pull request 1103, waiting for his look and his "merge live" — written 29 Dec 26, 09:50 — verify before use
- **State:** the app's last commit is `6bcfe2e268`; after it only records. The full check runs on the branch's last pushed commit: read it (`gh pr checks 1103`) before saying green. The night of 29 Dec 26 (Medium, to 12:00, no "auto merge live"): nothing merged. The full check of 09:47 was red on one test out of date (`windowdoors.test.tsx`), put right at 10:12 with no app file changed. Compacted 00:19, 03:35, 06:44, about 09:36 and 10:12.
- **What it does:** everyone named in an input for several people changes it for everyone, adds or takes off people, deletes it and gives its OIL answer; "Save" asks before two or more come off, or one dropped by the "Several people" switch or from the one-name list; "Take me out" beside "Delete"; the bell tells of an OIL answer given, changed or ended. Evidence, walks, five rounds of reads, turned tests: `raptor-port/docs/handpass/2026-12-29-shared-input-keeps.md`. Plan: `raptor-port/docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md`, slip `.claude/plan-clearances/V-277b8f3f.md`.
- **Two questions wait for him, neither holds the merge:** 14 ([INFO-ONLY-BELL]) and 15 ([FILE-OTHERS-LINE]), on https://claude.ai/artifact/SB3nnYjphSZSSE4APE36WX; he answers "14A 15A". The same page shows the one place that differs from his drawing: on a computer the note after "Keep them" stands beside the window, not over its "Delete". Each answer is a small build of its own, on a branch from `main`.
- **To tell him with it:** the note goes at his next press or key; the size limit of `oil.md` raised 23465 to 23530; the readings he was not told (`D:/raptor-work/647/reports/build.md`, D4762's "not told"); his older open question, whether a refusal may name somebody with no sign-in at all (`OUTSTANDING.md`, "(4) Chat 219's narrow read"), met again by two readers; small finds filed, [SHARED-INPUT-SMALL] (y) to (jj).
- **On his "merge live":** the four steps of `raptor-port/docs/shipping-steps.md`; then the copies and builds in `D:/raptor-work/647/` go (never `reports/`, `orders/`, `walks/`, `draw/pics/`, `page/`: two weeks).
- **Other chats:** 644 (pull request 1099) also changes `raptor-port/src/state/perms.ts`; `undo-wire.ts`, `undo/timeline.ts`, `lastadmin.ts` and `AskCard.tsx` are its own (this job changed one comment in `timeline.ts`). Of `ui/toast.ts` this job changed `toastAt`, `placeToast`, `clearOfWindow`, and added `goAtPress`, `pressCounts`. Whoever merges second brings `main` in.
- **After it, recommended:** [HELD-KEY-MOVES] (5), one long press of Enter asks and answers itself, with [SHARED-INPUT-SMALL] (s), "Save" pressed twice opens the input beneath: both live today; designed in `raptor-port/docs/superpowers/plans/2026-12-28-one-enter-one-press.md`.
- **Ask him before deleting** the cloud branches `claude/cloud-walk-624-*` and `claude/cloud-walk-647-*` (their pictures are all in `D:/raptor-work/624/walks/` and `D:/raptor-work/647/walks/`). Chat 624 is not archived: the app refused it twice; he does it in the sidebar.
- **Rulings:** D4762 by this chat (D4761 by 645); D4763 to D4769 free for this job · **Reads owed:** none · **Next chat number:** 649 or the next free one by the live titles (D1744) · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/lookback-notes-569 -->
### CHAT 623 (after 619) — THE NIGHT OF 28 DEC 26, 03:23 to 13:23: the look-back's three OIL fixes checked whole, and the holiday warning — written 12:47, 28 Dec 26 — verify before use
- **Where it started:** his `/overnight 10`: jobs 1 and 2, Medium, no "auto merge live". His go for job 1 is of 28 Dec 26 (to chat 615). Nothing goes live without his "merge live".
- **Job 1, the three OIL fixes (R1-1, R1-3, R1-4 of [ASTRA-LOOK-BACK-FAULTS]): READY FOR HIS LOOK.** Pull request 1087, this branch. FULL check: `raptor-port/docs/handpass/2026-12-28-lookback-oil.md` holds the walks, the 25 finds, the reads, the break tests (98) and the runs. Older small finds: [OIL-WALK-LEADS-623], [LOAD-VOID-REFUSAL]. Its last full run is read before his look is asked for.
- **Job 2, the holiday warning ([HOLIDAY-WARNING-WORDS], [LW-PH-EVENT-WARNS]; D4215, D4219): BUILT, walked, its last designs read last.** Pull request 1092, branch `claude/holiday-warning-623`, folder `D:/raptor-work/623/holiday`. **NOT READY:** what is left is that branch's own block and its sheet `raptor-port/docs/handpass/2026-12-28-holiday-warning.md` §8, round 4. Its run 52229254788 on `158b10ef45` FAILED in one test of 1,751, `src/leavewar/ui/daylist-double-tap.test.tsx`, "Delete", again 0.35 s later, at once: the branch does not touch that file, it waits on a real clock, and it passed twice alone on his PC at 14:41 on the same code; whether a slow machine alone did it is not settled, so read that part again on the next run. It clashes with `main` in `HANDOFF.md` only. The designs it was built to: `D:/raptor-work/623/reads/FB-2b.md` (the line above the calendar, Save held in a full window) and `FB-3.md` (the Holidays form answers for now); the reads: `PH4-A.md`, `PH4-O.md` beside them
- **The page for his look** (both jobs, one question), private to him, cleared by a fresh Opus: https://claude.ai/artifact/DFrRsupc15kHVQdoifvufc (this account's; its copy `D:/raptor-work/623/page/published-6a749c7f.html`). **Q1 is answered: A** (28 Dec 26, about 14:41), recorded as D4671, filed as [PH-MOVE-IMPORT-WARNS]: a drawing first, nothing built
- **To say to him** (each the agent's reading, his to change): a picked range covers Grant OIL too and opens on its Duration's amount (D335 with D1394); over several days the box opens with no reason and no giver; an emptied amount goes back to the pick pressed, else the app's own; over a leave placed on the war Grant OIL still gives only the day tapped, cured by the new day window ([LW-FULL-EDITING]); on the Leave War with the calendar up the green line stands above the calendar (D4185, D2030), a place his drawing of 17 Dec did not show; the Holidays form keeps an empty space for its own.
- **For D4503:** the safeguard test `src/engine/unitswitch.test.ts` used to ask that what is stored be exactly as written down on 24 Dec; now the same but for the word saying "this day cannot earn OIL", on 30 days held by number (D2, D43, D142). `src/ui/oilkeepcredit.test.tsx` asks a count of 2 where it asked the mark 1.
- **Chat 624** (`local_991cb0cf-52b4-4edc-87c3-d66aa733493c`, `claude/lookback-accounts`, pull request 1090) was told at 11:50 that job 1 has settled. Shared files, by function: `state/perms.ts`, `leavewar/ui/BidPicker.tsx`, `SelectSheet.tsx`. Whichever goes live second brings `main` in and re-runs what the two touch together. The published record is chat 620's line (`claude/lookback-published`, pull request 1088).
- **For the look-back jobs still to come:** `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md` (Part A); the later walks, `2026-12-23-look-back-walks-prompt.md` beside it; chat 569's walk pictures `D:/raptor-work/569/walks/`, kept till 7 Jan 27.
- **Not tonight, still open:** [AWARD-EDIT-STALE-DAYS] (needs a second device), [CUT-INPUT-OIL-DOUBLE] (after 1088), [LW-SILENT-DROPS] (after the multi-squadron build, D4622). **D26** is held by him.
- **After "merge live", to delete** (step 6 of `codex-guide.md` §Reading a commit that is not the branch head; unlink no `node_modules` link, there is none): the worktrees `D:/raptor-work/623/breaks`, `fix`, `holiday`, `main`, `pcwalk`, the builds `built-*`, the reader copies `D:/raptor-work/623/readers/*`; the local branches `claude/breaks-623-oil`, `claude/fix-623-oil`. **Stay:** `D:/raptor-work/623/reads`, `reports`, `repro`, `orders*`, `job2` (its texts), `page`; the walks' pictures two weeks past merge live (D3391). GitHub's 23 spare branches are deleted.
- **Branch:** `claude/lookback-notes-569`; released here (`git switch --detach`).
- **Gates:** 1087: run 52226447177 on `5fdabc62be` ALL GREEN (read 14:39); after it only `main` (no app code in it) and his answer were brought in: read the run on the last pushed commit before any merge · docsize OK · **Plan: NOT CHECKED** by the plan check (D4643, live 28 Dec 26 at 12:30, after both jobs were built; job 1's plan had its two readers)
- **Running when written:** none
- **Pick up here:** his look; on his "merge live" (asked for here, in chat 623, not given when this was written), 1087 first, then 1092 (each: level with `main`, the merge lock, `raptor-port/docs/shipping-steps.md`), then the deletions above.
- **Rulings:** D4671 · **Walk:** both sheets · **Reads owed:** none · **Next chat number:** 628 or the next free one by the live titles (D1744) · **Model:** Opus 5.6, high
<!-- /now -->
<!-- now:claude/sel-jump-239 -->
### CHAT 239 — [AL-LOOK] closed (merged 3 Dec 26, pull request 876; chat 236's block removed); [SEL-JUMP] being planned — written 3 Dec 26 — verify before use
- **After a compaction:** re-read this block and the files of the step in hand before the next change; note the compaction here with its time (`date`).
- **Chat number:** 239 (237 is the Documents-pictures chat, 238 promised to the multi-squadron chat by chat 235's block). Ruling range: D3141–D3150, checked against every branch before each one is taken (D3135–D3138 chat 235's, D3140 found taken). Design lessons: 173+ after checking every branch.
- **Branch:** `claude/sel-jump-239`, from `main` (3 Dec), no upstream — push `git push origin HEAD:refs/heads/claude/sel-jump-239`.
- **Done:** [AL-LOOK] archived (its one priority line made an item word for word, then moved by the script; homes: the evidence sheet `raptor-port/docs/handpass/2026-12-01-al-look.md`, the scheduler page); the drawings' measured facts from chat 236's block copied into `raptor-port/docs/mock/2026-12-03-sel-jump/README.md`.
- **[SEL-JUMP] — in hand:** the plan, from the settled design (D3077–D3079, D3120, D3122, D3124, D3125, D3129–D3134, D3139), `raptor-port/docs/mock/2026-12-03-sel-jump/fable/STANDARD.md` §Final set and the drawings `…/fable/img/final2-*.png`. High risk: Fable plans or reads beside Astra and a fresh Opus; a FULL bug check.
- **Left standing from chat 236 (not done — another live chat may still use them):** previews on ports 4891 (`D:/w234pages`, which the drawing script reads) and 4887 — stop by port when no chat needs them; then delete `D:/w233*`, `D:/rc232`, `D:/rc233*`, `D:/w232dist`, and `D:/w234*` only once the Documents chat (237, `docs-pictures-234`) has finished with them. `.claude/launch.json` was found clean in the main folder (3 Dec).
- **Rulings:** none yet. **Walk:** none yet (no app change). **Reads owed:** none.
<!-- /now -->

## Next, in order

**MODEL C (his D4340 to D4345, 22 Dec 26):** who builds, reads, walks and writes is on the general rulings page, §Models and
readers; the Model B trial is over. Every chat that finishes a job that builds or fixes something still adds its row to the
tally (each reader's and the walk's own finds, D4122; who shaped the plan, D4123), so it reads the usage figures at the job's
START as well as its end: `raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` §Who writes what, and when.
The next suitable new medium-risk job is built twice, by Opus 5.6 and by Astra (D4124): the chat that meets it says so.

**HIS ORDER OF WORK (D2086, 16 Nov 26, changed 17 Nov 26 by D2186–D2188):** the multi-squadron and detachment design (answered whole, chat 104) → its BUILD now, in batches, before the database step, each batch's agreed design and mock-up shown to him first (`[MULTI-SQN-DESIGN]`; D2187, D2188) → the Tracker expansion with the Tracker's small fixes. Caps and ops limits (`[CAPS-OPS-LIMITS]`) PAUSED until he calls for it (D2186).

**RIGHT NOW (7 Nov 26):** the rules diet (`[RULES-DIET]`, plan `raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md` §7) — step 1 LIVE (pull request 656) → step 2 LIVE (pull request 657) → step 3, reading by section, LIVE (pull request 658; re-measured: about 7% of a job's read) → step 4, the every-chat layer → step 5a, the small areas, OIL first → re-measure and report to him → step 5b, the big three (all LIVE 9 Nov 26: Inputs, the scheduler, the Leave War — pull request 732) → step 6, the final measure, to him (done 9 Nov 26) → one follow-up (D1949, LIVE 10 Nov 26, pull request 735); each step on his "merge live" (D1737). Left: stating once what both the general page and a checklist state (D1762), later.

*(The "RIGHT NOW" lines of 6 Oct to 5 Nov 26, with his two words of 12 Oct 26 (D774, D775 — rulings in `how-we-work.md`) — all done, live or filed — are in `raptor-port/docs/archive/handoff-right-now-2026-11-07.md`, moved whole on 7 Nov 26; more of 13 to 20 Oct 26 in `raptor-port/docs/archive/handoff-right-now-2026-10-20.md`.)*

0. **THE DATABASE COMES AT THE END (D473, 1 Oct 26 — replaces D354's "starts now"):** the app's features are built first; after
   phase 7 no more database-readiness work until then; the table list (`raptor-port/docs/data-model.md`) is kept up to date as
   each feature is added, and he — with his AI — writes the table format for the IT side to enter. `[WARN-HIDE-KEPT]` is BUILT, FULL-checked and MERGED (1 Oct 26, PR #478); `[INSIGHTS-WHICH-COPY]` (D477, D478) BUILT, WALK-checked and MERGED on his "merge live" (1 Oct 26, PR #479). *(Its next two, `[WORKSPAN-NEGATIVE]` (D483) and `[INSIGHTS-BOARD-DOOR]` (D481), are done and archived — checked 17 Nov 26.)*
   *Done while the step was "starting now" (29 Sep – 1 Oct 26):* `[IT-FLOW-GUIDE]` DONE (the guide for IT, `raptor-port/docs/it-flow-guide/`, 29 Sep 26); `[DB-SYNC-MODEL]`'s design DONE and merged (PR #475); `[DB-READINESS]` group A PLANNED 30 Sep 26 (plan v4,
   `claude/db-readiness-table-shaping-4094f6`) — its build under way: phases 0–5 and 5b built 30 Sep 26, the group's FULL check done (the walk and both code reads, every finding fixed); phase 6 (a), (b), (d) built and FULL-checked 30 Sep 26 (`raptor-port/docs/handpass/2026-09-30-dbr-phase6-check.md`); phase 6 (c) v3 built and FULL-checked 1 Oct 26 on `claude/db-readiness-p6c-holder-base` (D467 — `…/2026-10-01-dbr-phase6c-check.md`) — phases 0–6 MERGED 1 Oct 26 on his "merge live" (PR #476); phase 7, the small OIL follow-ups, BUILT and FULL-checked 1 Oct 26 (`…/2026-10-01-dbr-phase7-check.md`) and MERGED the same day on his "merge live" (PR #477) — group A is closed (D453); `[WARN-HIDE-KEPT]` (D469, D471, D472, D475) BUILT, FULL-checked and MERGED 1 Oct 26 (PR #478). The IT team is taking the app into Dataverse now, and he means to
   keep working on the app beside it. What to finish before the hand-over was put to him the same day; record his answer
   here and in `OUTSTANDING.md`'s priority list the moment he gives it. Everything below keeps its ORDER; its timing is overtaken — *and that hand-over now waits for the end (D473).*
1. **HIS ORDER to the database step (D203, 26 Sep 26 — its timing overtaken by D354):** `[ACCOUNTS]`, `[ACCOUNTS-NEW-PERSON]`,
   `[POST-OUT-OUTCOMES]`, `[LW-MOVE-STANDARD]` (D264–D266) and `[ONE-DOOR]` (D309, D310, with `[POST-IN-DATE]`) MERGED
   (PRs #442, #443, #446, #447, #450) → **the one changes window (`[DRAFT-PENDING]`)** MERGED (PR #451, 28 Sep 26); its
   two follow-ups `[HIST-PHONE-HIDE]` and `[CHG-BY-ITEM]` (D345, D346) MERGED (PR #455, 28 Sep 26); beside it, he talks to the IT side
   (`[IT-QUESTIONS]`). Development as normal: `[HUMAN-RETEST]`'s remaining three in his order (D147 — the absence record
   with `[S4-HUNT-REST]` and D260–D262 MERGED, PR #444 — then change-recording, the Leave War links last), then `[LW-LOCKMARK]` → `[LW-WEEKDAY-WORK]` (`[PUB-UNAVAIL]`
   closed by the absence-record re-test).
2. **HIS ORDER NOW (D453, 29 Sep 26):** `[DB-SYNC-MODEL]`'s design fixed with the red team's findings → `[DB-READINESS]`
   **group A** (what decides the tables' shape — saving in small pieces, the schedule a day per piece, the change log, no
   week-deleting reconcile, the planning calendar's own records, no demo seed; with the small OIL follow-ups, D147) BEFORE
   IT settles its tables → the app connected (`[DB-STEP]`) → **group B** (tuned against the real database) → the lock's
   screens. *(D473, 1 Oct 26: group A is built; the connection, group B and the lock's screens wait for the end — there is no
   "before its tables settle" to race now.)* The whole list: `OUTSTANDING.md`'s priority list.
3. Filed, none blocking: `[TRK-ASYNC-STALE]` (with `[DB-READINESS]`); `[TRK-PINCH-ASK]`, `[LW-FROZEN-BAR-GAP]`, `[SAVE-NOTE-COVERS]` and
   `[TRK-REMOUNT-LANDING]` are done and archived (checked 17 Nov 26). Everything else: `OUTSTANDING.md`'s priority list.
4. **Before ANY collaborator:** take the checks runner off this repo (Astra SEC-101, `[REPO-PRIVATE]`).

## Gate baseline

**The latest counts watched — 19 Oct 26, `claude/schedule-amendments-fixes-fffce0` at `40c7af45e` (`main` with the D994 batch, every fix of its check in — NOT `main`'s code), the whole gate set under the PC lock in one run, browser tests on 4232: build clean · tfin 728 / 0 · unit 11855 / 11855 · e2e 865 passed, 0 failed, 61 skipped · smoke 453 / 0 · rulecheck OK · docsize OK — WHOLLY GREEN.** (The run before it, at `9cbdc5e64`, met the Leave War phone test of `[LW-WINDOW-PRUNE-FLAKE-2]` once — 2 of 3 alone.)

Older counts, 9–19 Oct 26: moved whole to `raptor-port/docs/archive/handoff-gate-baseline-2026-11-07.md` (D1733).

Only the newest count stays in this section: when a newer one is written, the one it replaces moves whole to that archive file (D1733).

## Standing constraints

Every one of these is the same missing piece — the server / sync backend —
wearing a different hat.

- **No shared data.** localStorage only; two devices never see each other's
  edits. Needs a server or sync backend; touches the storage seam (`raptor-port/src/storage/`,
  `raptor-port/CLAUDE.md` §Where things live) and the mutation funnel. *(Corrected 24 Sep 26: it used to name
  `engine/hooks.ts:storeBackend`, which the storage seam replaced for everything but the `sqn142_*` settings.)*
- **Prototype auth.** *(Rewritten 26 Sep 26 by `[ACCOUNTS]`, on its branch.)* Accounts — one per person, tied to a
  callsign, managed on Admin → Users; the sign-in stands for the defence mail's and the app keeps no password; people on
  no list ask for access (D166, D204). Like all data, they live in one browser until the database, and the sign-in is no
  security (the app sits behind his Vercel sign-in — Vercel's lock, not the app's). A member is NOT view-only: they
  add, edit and delete their own Inputs and edit their own Quals row (D149).
  Roles table `docs/engine-rules.md` §Auth / roles; ONE permissions module (`raptor-port/src/state/perms.ts`,
  mirroring `data-model.md` §11, drift-tested); enforcement at the page, the write path and the command gate.
- **One dataset.** The schedule is the demo week (Mon 13 – Sun 19 Jul 26; the
  weekend is non-flying, duty crew only). Week chips re-label but every week
  shows the same data. *(Corrected 24 Sep 26: a second demo week is authored from Mon 20 Jul —
  `raptor-port/src/engine/week2.ts` — and a week once edited keeps its own copy, persisted; an untouched week
  still falls back to the seed.)*
- **What survives a reload** — nearly everything, on a built site (the 19 Aug "session-only" rule was superseded 17 Sep 26 and its text archived in `raptor-port/docs/archive/handoff-2026-09-24.md`): the authoritative table is `raptor-port/docs/data-schema.md`; the short form is `raptor-port/CLAUDE.md` §WHAT ACTUALLY PERSISTS.

## Where to look

The map of every document is `raptor-port/CLAUDE.md` §Where things live (it loads with any file under
`raptor-port/`). From the root: the backlog `OUTSTANDING.md`, the rulings map `DECISIONS.md`, and — loaded in every
chat — `.claude/rules/shipping.md` (how a change ships) and `.claude/rules/doc-structure.md` (where each fact goes).

## Moved on 24 Sep 26 — where each old section of this file lives now

| Old section | Now |
|---|---|
| §Reference docs — where to look | `raptor-port/CLAUDE.md` §Where things live; the old table: `raptor-port/docs/archive/handoff-2026-09-24.md` |
| §Gate status (the baselines, the per-gate table, the Windows note, "How the gates lie") | `raptor-port/docs/gates-and-deploy.md` §How the gates lie |
| §In flight (and its storage-seam "Historical" story) | `raptor-port/docs/archive/handoff-2026-09-24.md` |
| §Open / deferred / queued — incl. "PARKED DIRECTION", "Unverified on a real iPhone", "Open questions for the owner" | open items → `OUTSTANDING.md`; the parked Power Apps direction → `raptor-port/docs/architecture-direction.md`; the iPhone caveats → `raptor-port/docs/ui-contracts.md` §Device caveats; the rest → `raptor-port/docs/archive/handoff-2026-09-24.md` (its head lists every new home) |
| §Known issues / open work (its name before 4 Sep 26) | `HANDOFF-ARCHIVE.md` (the frozen 4 Sep snapshot) |
| §Deploy — the traps | `raptor-port/docs/gates-and-deploy.md` §Deploy |
| §File map | `raptor-port/docs/file-map.md` |
| `HANDOFF-NEXT.md` | this file's `## Now` and `## Next, in order`; "How rulings are kept" → `DECISIONS.md` (its head) and `.claude/rules/record-decisions.md`; its merged stories → `raptor-port/docs/archive/handoff-2026-09-24.md`; "the checks run on his PC" and "how pushes cost runs" → `raptor-port/docs/gates-and-deploy.md` |
