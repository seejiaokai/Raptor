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
<!-- now:claude/event-save-foot-660 -->
### CHAT 678 (after 677) — [EVENT-WINDOW-SAVE-FOOT], pull request 1113: his "merge live" given; the next design agreed — written 31 Dec 26, late morning — verify before use
- **The job is done.** Save held at the Leave War event window's foot, the green words just above it (his D4747). The sheet, whole: `raptor-port/docs/handpass/2026-12-30-event-window-save-foot.md`. The item is in the archive.
- **His "merge live. all windows." (31 Dec 26, about 10:35):** 1113 merges once its full check is green with `main` in (1118, notes only); then the live check, and one line to 685 and 666. If `main` does not hold it, start there.
- **"all windows" is his yes to the next design:** its rulings D4749 to D4752, its job [LW-WINDOWS-ABOVE-KEYS] and all that was talked through are on the branch `claude/lw-windows-keys-678`, pushed, not merged. Next there: the drawings for him first.
- **The design, his words and all he was told:** `raptor-port/docs/superpowers/briefs/2026-12-29-holiday-pages-his-answers.md`, its last section; Astra's review and what each point was found to be: `2026-12-31-event-window-phone-astra-review.md` beside it; scripts and pictures `D:/raptor-work/678/idea`.
- **"This day" on a merged event ([EVENT-WINDOW-LEADS] 35):** he could not repeat it on his phone. Pressed again on the live link and the preview, an iPhone's engine and Chromium: it needs a run made as "One merged bar"; "Repeat each day" keeps each day its own and is right (`replicate.mjs`).
- **Filed by this job:** [EVENT-PICKED-PRESET] (recommended next: the wrong kind of event saved, live; two cures fell short; the first bug of the order after a failed fix, D4871, at its step 3: a fresh Astra designs it, a fresh Opus checks); [EVENT-WINDOW-LEADS] (27) to (36); [CALENDAR-KEYS-LEADS] (9).
- **Other chats:** 685 builds the holiday drawings and leaves `EventSheet.tsx` and `eventsheet.css` alone until 1113 is live (told of the one overlap, `e2e/leavewar.spec.ts` at 4863). The branch also holds chat 660's steadied `leavewar/ui/doubletap.test.tsx` (`4792601c26`). Chat 666 (pull request 1111) changes the same file and `leavewar/ui/Sheet.tsx`: whoever merges second keeps 666's test file whole and runs `e2e/eventfoot-leavewar.spec.ts` again with both in.
- **Browser tests of this file on his PC:** `node scripts/gatelock.mjs exec "…" -- npx playwright test e2e/eventfoot-leavewar.spec.ts` (the guard refuses it bare until it is on `main`).
- **Clean-up:** two previews (ports 4604, 4605; `gatelock.mjs port --release` both). Once live: `D:/raptor-work/678/main`, the readers' copies `678/readers/{astra,opus}*` (written results kept). Walk pictures kept two weeks past merge: `677/walks`, `678/walks`.
- **Folders:** walk pictures kept till 13 Jan 27 (D3391): `D:/raptor-work/660/walk` (its `outx` is named by [CHANGES-LIST-JUMPS]). To go, looked at first: `D:/raptor-work/652/readers/`, `651/readers/`, `639/readers/` and, once this job is live, `639/mock/app`. Kept: `D:/raptor-work/569/walks/` till 7 Jan 27; the three read copies of chat 585 (`D:/raptor-work/585/read3-*`), which link to its old folder's packages.
- **Look-back jobs:** `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md` (Part A), `2026-12-23-look-back-walks-prompt.md` beside it. **Still open:** [AWARD-EDIT-STALE-DAYS] (needs a second device), [CUT-INPUT-OIL-DOUBLE] (after 1088), [LW-SILENT-DROPS] (D4622). **D26** is held by him.
- **Kept from chat 660, still true:** the two pages he answered: https://claude.ai/artifact/VHM3z8BmHhNevnFbvvoYMr (the look), https://claude.ai/artifact/5D4axPW44qPBLi6H8jv3sY (the drawings); his answers: `raptor-port/docs/superpowers/briefs/2026-12-29-holiday-pages-his-answers.md`.
- **Rulings:** D4749 to D4752, on the other branch · **Next chat number:** by the live titles (D1744) · **Model:** Opus 5.6, high
<!-- /now -->

<!-- now:claude/new-order-stays-686 -->
### CHAT 686 (after "Astra bug fix token cost"): the new order after a failed fix stays, with no end (his D4871) — written 31 Dec 26, 10:45 — verify before use
- **His words, 31 Dec 26, about 10:20:** *"B actually just continue using the new bug check. Just give me info on how it turns out vs the old one."* Recorded as D4871, which replaces D4870 (the trial of ten, live in pull request 1115) and D4597 (the pair).
- **Where it stands:** built, read by Astra and a fresh Opus, both answered (`raptor-port/docs/superpowers/briefs/2026-12-31-failed-fix-guides-reads.md`). He said *"merge live when ready"* (31 Dec 26, about 10:29): it merges once its full check is green; then the live check, the main folder brought level and one line to every running chat (D4401). If `main` does not hold it, start there.
- **After it:** the comparison goes to him once the first ten bugs that reach Fable have each ended. None so far.
- **Rulings:** D4871 (this chat holds to D4874) · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 688 or the next free one by the live titles.
- **Work files:** `D:/raptor-work/686/`, `D:/raptor-work/interesting-bhabha/` (the old order's figures).
<!-- /now -->
<!-- now:claude/elastic-noether-204974 -->
### CHAT 697 (after 693): A QUICK DOUBLE PRESS BESIDE A QUESTION CARD ([FIRST-ADMIN-WALK-LEADS] (45)) — written 31 Dec 26 — verify before use
- **Where it stands:** pull request 1117, a draft; `main` is in as of 87d4d4f2a7. Two of the three leads are mended (ae10af481a, tests first; 23 test files passed on GitHub); the third, the ☰ menu over a hidden row, did not show in a real browser and nothing was changed for it: the walk's A3 (e), (f) presses it on a phone (its mend, if needed: `D:/raptor-work/697/lead-b.patch`). The two scenario lists are joined and the walk sized. Not walked, not read, not live. The evidence sheet holds all of it: `raptor-port/docs/handpass/2026-12-31-quick-press-card.md`; the plan, cleared, its words unchanged: `raptor-port/docs/superpowers/plans/2026-12-31-quick-press-card-plan.md`.
- **The mend whole:** `ui/DiscardCard.tsx backToHisBox` (every such card's Keep editing) first asks `ui/stoodthere.ts eatWhatComes`; for half a second what came to the spot, or what the card covered, is not pressed; what stands unmoved is, and so is the very thing he pressed first (D3286). New from chat 697: a phone's click is asked again where it lands and a press let through ends nothing (`ui/AskCard.tsx eatAnswerTwin`, `landing`); a point past the window's edge is read at the edge (`topAt`).
- **Next, in order:** (1) the two walk orders, `D:/raptor-work/697/order-697-a.md` and `-b.md` (made by `orders.mjs <full commit>` beside them, from `scen-a.md` and `scen-b.md`; the commit walked is `ca9d3513394a9f35e9f9c77646dc285a6371af68`): held once, their seven slips put right, the second check asked for (V-dadae256, V-76613c4d; `plan-gate.mjs state <file>` says where each stands); once cleared, pushed under `claude/cloud-walk-697-orders`, then Claude's cloud (`docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`), phone and computer; (2) each find repeated on GitHub, mended, read afresh; (3) the reads: one Astra, one fresh Opus, blind, one of them holding the work against `.claude/plan-clearances/V-86115dc9.md`; (4) `gh pr ready 1117`, the full check, the sheet closed, his look, his "merge live"; (45) archived.
- **His wish** (31 Dec 26, for this job): no test or walk on his PC; GitHub (`D:/raptor-work/697/send.sh <name> "<files>"`, three sends at once at most) or the cloud; ask him first if something cannot run there. Nothing live without his "merge live".
- **To tell him:** another control within 8 pixels of a card's edge may need one more press; three quick presses ON "Keep editing" may still press what comes there, as after every answer (his to say, at (45)); in the closing report (D4503), two of this branch's own tests, never live, turned by D3286: a control whose words changed, or greyed as he pressed it, is now pressed by the second press.
- **Chats 690 and 693** are archived. **Branch:** `claude/elastic-noether-204974`, held by chat 697.
- **Work files:** `D:/raptor-work/697/`, `D:/raptor-work/693/`, `D:/raptor-work/690/`. **Rulings:** none new · **Reads owed:** none · **Next chat number:** 698 or the next free one by the live titles · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/changes-list-669 -->
### CHAT 675 (after 672) — the calendar's keys (1112) and the list of changes (1110), both on his "merge live" of 31 Dec 26 — written 31 Dec 26, 03:20 — verify before use
- **His words, 31 Dec 26:** "A merge live": the list ships as it is, its one rare move later; both jobs go live. A go-ahead, no ruling. 1112 merged 03:11 (`3aed9d09f0`). 1110 merges on the same word once its check with `main` in is green; then the live check (`live-check.mjs`).
- **The sheets:** `raptor-port/docs/handpass/2026-12-30-calendar-keys.md`, `2026-12-30-changes-list-place.md`. Both items are in the archive; what is left is small and filed: [CALENDAR-KEYS-LEADS], [CHANGES-LIST-LEFT], [TWO-OWN-CALENDARS], [CALENDAR-CUT-LOW-WINDOW].
- **Waiting for his look, no hurry:** the drawings of 30 Dec 26, https://claude.ai/artifact/JMyY7G6obsRtzPgbLwtpQ1 ([PH-MOVE-IMPORT-WARNS], [HOLIDAY-SIDEWAYS-MORE]); [PH-PUBLISH-AGAIN-BELL] is answered, to build. D4830 and D4831 are recorded; D4832 to D4839 were kept for these jobs and are free.
- **For chat 653 (pull request 1088):** in `ChangesWindow.tsx` left as they were: the import from `./changesmodel`, `EntryLine`'s `who`, `anyDots`, the `cw-ghname` heading; `changesmodel.ts`, `changesjump.ts`, `pendlist.ts` untouched.
- **Clean-up once both are live** (codex-guide, step 6), written results kept: `D:/raptor-work/672/list`, `read-keys-a`, `read-keys-o`; `D:/raptor-work/675/read-list-a`, `read-keys-a`, `read-keys-o`, and the walks' app builds.
- **Rulings:** none new · **Not checked:** a real iPhone, a real Mac · **Reads owed:** none · **Work files:** `D:/raptor-work/675/`, `672/`, `669/` · **Next chat number:** 676 or the next free one by the live titles (D1744) · **Model:** Opus 5.6, high
- **Opening line:** Chat 676, from 675 (a hint: take the next free number by the live chat titles). First list the live chats (`ListAgents`) and say where you are: `git branch --show-current`, `git status --short --untracked-files=no`, level with `origin/main` or not. If chat 675 is live, message it first. Read `HANDOFF.md`, the `claude/changes-list-669` block under `## Now`. If pull request 1110 is not merged, finish it from there: my "merge live" of 31 Dec 26 covers it. If it is, run its live check and the clean-up, then archive chat 675 once nothing is left only in its folder, `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, and tell me what you recommend next.
<!-- /now -->

<!-- now:claude/lw-approvals-phone-639 -->
### CHAT 656 (after 648), written 29 Dec 26, 23:52: JOB 1 DONE, waiting for his look and his "merge live" — verify before use
- **Done:** `main` in (1099, 1102, 1106). The fix in `raptor-port/src/ui/presses.ts`: a click that carries a finger's or pen's own number is that press's, whatever kind it calls itself (`exactly`, `names`, `byName`); the guess stays only for a click whose number no press had. Failing first: 11 in `presses.test.ts`, 1 in `askcard-second-down-first.test.tsx`, 1 in `msq-input-answers-double-tap.test.tsx` (Astra's greyed "Save"); then 56, 22 and 39 passed; the every-order test asks 13,788 more orders named as his iPhone names them, 0 wrong. Four breaks, each red (`D:/raptor-work/656/breaks.mjs`). Types and the code check clean. No other file asks a click's kind (`AskCard.tsx` 171 and 274 ask a press's; `gridguard.ts` the record's; `textedit.ts` goes by `samePress`; `apprmotion.ts` by the number alone).
- **DONE, 29 Dec 26, 23:52 (chat 656; compacted more than once, the last about 23:50; the app restarted once): the gap is fixed, walked, read; WAITING FOR HIS LOOK and his "merge live".** Written to be true once the last full check is green: read it on pull request 1100. The sheet's section 15 has it all: the stand-in for his iPhone, two walkers (nothing new, six older faults), two readers (nothing a person can meet; one test added, comments corrected). Limit raised: the Leave War page 139,885 to 141,500.
- **Questions for him, with his look:** (1) on a PC, should a just-opened Leave War window also ignore a mouse's click for about half a second (D4790's open reading)? (2) in this year too, with dates open for bidding, the ring stands on the first open date, not today (read, not pressed): should it mark today only? (3) should the day panel's ✕ never open Settings at a second tap either, as D4791 rules for the Calendar's? (4) [LW-DOUBLETAP-LEFTOVERS] 16: one rule for the whole app, or a guard a place? (1) to (3) go with job 2; none holds this merge.
- **At the merge:** chat 657 moved its rulings to D4800 to D4804: look once that no number clashes. Work files: `D:/raptor-work/656/` (walks, reads, host repeats; the copies under `read/` and the two builds to delete once live).
- **Next:** his look on the preview of pull request 1100, with quick double taps on his own iPhone; his "merge live"; the four merge steps (`raptor-port/docs/shipping-steps.md`); then job 2, [LW-GRID-LANDINGS] on `claude/lw-landings-648`: bring this and `main` in, build D4790 to D4793, then its walk.
- **His four answers** (*"All as recommended in the mock up"* = 1a, 2a, 3a, 4a): recorded as D4790 to D4793; D4794 to D4799 are this job's to use. To build in job 2.
- **Chat 648:** not archived: this account does not list it, and its old folder is now live chat 654's (pull request 1092). Leave it.
- **Work files:** `D:/raptor-work/656/`. **Next chat number:** 661, or the next free one by the live titles (D1744).

**Below, chat 648's block as it stood; its job 2 is still true, its job 1 is overtaken by the lines above.**
### CHAT 648 (after 642) — THE NIGHT OF 29 DEC 26, DONE: [LW-APPROVALS-PHONE-FLAKE] (pull request 1100) and [LW-GRID-LANDINGS] (branch `claude/lw-landings-648`), written 29 Dec 26, 11:51 — verify before use
- **Where it started:** his "/overnight 12, Medium. Jobs 1 and 2 are picked: go" and "Nothing goes live without my "merge live"." Nothing was merged. The chat compacted six times (the last about 11:07); the night's whole log is `git log` and this block's older versions.
- **Shipped, JOB 1, pull request 1100, this branch:** the phone's grid no longer goes blank after a jump; a window's ✕ tapped twice opens nothing behind it (one record of presses for the whole app, `src/ui/presses.ts`). Walked three times (28 Dec two walkers; 29 Dec his PC, then Claude's cloud), read by five blind pairs. The evidence sheet: `raptor-port/docs/handpass/2026-12-28-lw-grid-blank.md`.
- **Unfinished, JOB 1, ONE PART STOPPED ON (D4597), HIS TO SAY:** whose click it is where the browser names none (the test browser of Safari's kind; his iPhone not known). A fresh Fable's redesign (`c5e5b063b3`) mended the known orders and newly gets wrong two taps about 0.7 s apart on a page busy over 0.6 s: a card's Delete may be answered unseen. The live app's card fails 19 of the 22 card tests, this one 1. The order for the next round, with the failing tests: `raptor-port/docs/superpowers/briefs/2026-12-29-lw-press-owner-redesign-brief.md`. **HIS IPHONE ANSWERED (29 Dec, afternoon): the click carries the finger's own number but is called a mouse's, so the app ignores it and guesses. HIS CHOICE: "fix the gap first", before 1100 goes live. The measured table and what to build stand at the head of that brief: a small, exact change in `presses.ts`, not built yet.**
- **Shipped, JOB 2, `claude/lw-landings-648` (checkout `D:/raptor-work/648/cause`; no pull request yet; job 1 and `main` are in it):** the grid stays on the day asked for; a drag just after opening picks the right days; "Approve all", Delete, a request's dates and "Pick dates…" pressed twice do nothing unasked. The plan `raptor-port/docs/superpowers/plans/2026-12-29-lw-landings-plan.md`; the sheet `raptor-port/docs/handpass/2026-12-29-lw-landings.md` (on that branch). The grid's part walked (two walkers, 578 pictures); three blind reads of the whole, their finds mended in `df17414261`. Those mends were read by two Astras and an Opus: right in design, thirteen finds open.
- **Unfinished, JOB 2:** its second part (the late second taps, step 5, HIGH risk) and the mends of `df17414261` are **NOT WALKED**: two scenario designers (Astra, a fresh Opus), an order, Claude's cloud (D4424). Then `gh pr create`, GitHub's full check, his look. **First the thirteen open finds** (that sheet §12: most older; three round "Pick dates…" may let a stray press decide a bid, D4036), each a failing test, then mended, then a fresh pair on the mend.
- **Branch:** `claude/lw-approvals-phone-639`; pull request 1100, open when written; released here (`git switch --detach`). `claude/lw-landings-648` is released too; its folder `D:/raptor-work/648/cause` is clean and pushed.
- **Gates:** job 1: GitHub's full check GREEN on `d71a96dc8a`, every group (run 52440870023); after it only this block and two pictures were pushed, and that run is the pull request's own: read it. Job 2: the full set by hand on `063d13f6ea`, all green but one roll-call test, mended (`57e4e43aee`, 134 passed); started again on `47c451e7e4`, run 52444071357: read it. On his PC: the files each sheet's §13 lists.
- **Open questions for him:** (1) the four of the morning page: ANSWERED 29 Dec 26, evening, in chat 656, his words: *"All as recommended in the mock up"* = 1a, 2a, 3a, 4a (a new window ignores a tap for about half a second; the second tap on the Calendar's ✕ does nothing; the days stay put when a group is folded; no today's ring in a year without today). The page: https://claude.ai/artifact/Nxgiii6QQ9qSpBbNhuVAM7, from `D:/raptor-work/648/morning-page/`; (2) told him, no answer needed: the bell under the Events list's ✕ no longer opens at a second quick tap (D1984 says "may"); (3) before job 2 goes live: two browser tests of job 2 now expect something else, no decision of his behind it (D4503): the hidden grid is drawn round the month he will come back to, not where it stood.
- **`main` FIRST:** pull request 1099 (chat 644) went live on 29 Dec, so 1100 CLASHES with `main` (in `HANDOFF.md` and `docs/file-map.md` alone; `ui/AskCard.tsx` and `Matrix.tsx` join by themselves) and runs no checks until `main` is in: bring it in before the build, then re-run `askcard-*`, the second-tap tests and the double presses on Admin → Users. Three tests are unsteady under load (backlog [LW-DOUBLETAP-LEFTOVERS] 10).
- **Running when written:** none. Work files: `D:/raptor-work/648/` (walks, reports, reads, builds) and `D:/raptor-work/642/`; copies and builds there to delete once both jobs are live (D3373).
- **Pick up here:** JOB 1'S GAP FIRST (his choice, above), on this branch, up to his "merge live"; then job 2, a chat of its own or the same.
- **Opening line:** given to him in chat 648, 29 Dec, evening, for a chat on his OTHER account: it cannot see chat 648 nor its private pages.
- **Rulings:** none new · **Walk:** both sheets · **Not checked:** job 2's step 5 and mends unwalked; job 1's mends after `c73b433059` held by tests alone; his own iPhone · **Reads owed:** none · **Next chat number:** 653 (649 to 652 are taken), or the next free one by the live titles (D1744) · **Model:** Opus 5.6, high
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
