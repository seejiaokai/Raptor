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
<!-- now:claude/users-small-644 -->
### CHAT 661 (after 659, 644): THREE SMALL FAULTS OF ADMIN → USERS ([FIRST-ADMIN-WALK-LEADS] 5, 21, 22, 40) — written 30 Dec 26, 00:15 — verify before use
- **After a compaction: re-read this block and the files in hand.** Chat 661 worked in `D:/raptor-work/chats/Raptor/unruffled-cannon-75c0f6`; beside it `D:/raptor-work/661/` (this chat), `D:/raptor-work/659/` (chat 659, archived) and `D:/raptor-work/644/` (its `users/`, `look/`, `walks/`, reports).
- **Now: built, walked (two fresh Opus in the cloud), read; the Filter's guard redesigned twice (a fresh Fable, D4340; then a fresh Opus's design over a fresh Astra's, D4597), built, pressed by the host on a phone and a desktop.** Pull request **1105**, into `main`, a draft; its first full check green on `cdba2aa707`, quick checks since. `main` with 1099, 1102 and 1103 is in.
- **What the last build does** (`ui/stoodthere.ts`): the guard is set at the let-go of the press that shuts the panel, not at its click, which a greyed button never sends; and that press's own click presses nothing the panel covered (`own`): ONE tap on a phone refused the man whose "Refuse" lay behind the panel's edge, live too, found by the host. Evidence sheet, its last two parts; the presses: `D:/raptor-work/661/presses.sh new <script:size …>` (it refuses a wrong build; reserve a port of your own and give it as `P=<port>`; freeze your build as `D:/raptor-work/661/served-after` first), `grey6`, `view6`, `one10`.
- **He has ruled the shape (D4810, his "A"): with the Filter's panel open, a press anywhere outside it only closes it and presses nothing else, this Filter alone.** The last build's reads had found the same kind of fault again (evidence sheet, its last table), so it is not patched further.
- **Pick up here, in this order:**
  0. **Bring main in before anything else:** pull request 1105 clashes with it since 1106 went live (30 Dec), so GitHub starts no checks on it.
  1. **Design it on paper first, then tests, then build.** The shape chat 661 would try, not yet tried: an unseen cover over the whole page while the panel is open, only the panel and the Filter button above it, gone at the press's CLICK, never at its down: nothing is uncovered while a press is still going on, a greyed button never gets it, a late click still meets the cover, and a phone has no nearer button to hand a tap to. At that click the page's own guard for the second half (`eatSecondPress`), as at the Filter's button. It should take the place of `eatSecondPressAtLetGo`, `pay`, `own`, `due` and `mine` in `ui/stoodthere.ts`. Settle on paper: a press that sends no click (a slide, a long press, a scroll, the right button) and how the panel then shuts; the page scrolling under the cover by finger and wheel; the top bar and the pinned search row under it; Escape, Tab and the keys; the panel left open as Users goes; the performance rules; after 1100.
  2. **Its tests:** those in `ui/users-filter-closing.test.tsx` that say what he pressed beside the panel is heard (the search word, his name, a heading, his Role, "Add person", the link beside a link) now expect the opposite: turned, and named to him with D4810 (D4503). Every find of the two reads becomes a test: `read-USERS6-ASTRA/raptor-port/src/zz-661-USERS6-ASTRA/press.test.tsx`, `read-USERS6-OPUS/raptor-port/src/zz-661-USERS6-OPUS/` (both under `D:/raptor-work/661/`).
  3. **Press it,** phone and desktop: `grey6`, `view6`, `view8`, `one9`, `one10`, `read6` and the eleven runs of `D:/raptor-work/659/presses.sh`; a fresh walker looks at the Filter too, for a person now sees the change.
  4. **The words:** the plan's section 1, `ui-contracts.md` (marked), `file-map.md`, OUTSTANDING (40); the plan cleared again (`node raptor-port/scripts/plan-gate.mjs check <plan>`); the find-your-way guide, if a route goes from the open Filter to a name.
  5. A fresh Astra and a fresh Opus read it blind (`mkbrief6.py`, `reads6.sh`, `astra6.sh` in `D:/raptor-work/661/`: new seat names, BASE_C the commit before it).
  6. `main` in, the closing records, `gh pr ready 1105`, the full check on the last commit; then his look with the preview https://seejiaokai.github.io/Raptor/pr/1105/, and his "merge live".
- **Agreed with chat 648** (now chat 656, `claude/lw-approvals-phone-639`, pull request 1100; 29 Dec, 08:05): `ui/AskCard.tsx` joins by itself; there `eatAnswerTwin(stood?)` is asked of a CLICK too: our `ui/stoodthere.ts` reads only `target`, `clientX`, `clientY`. Whoever goes live second brings `main` in and re-runs `askcard-*.test.tsx`, the second-tap tests, `users-second-press`, `users-filter-closing` and the double presses of Admin → Users. Then (38): the two "what stood there" checks made one.
- **The evidence sheet:** `raptor-port/docs/handpass/2026-12-29-users-small.md`.
- **To tell him:** the readings in D4810's row (a quick second tap presses nothing the panel covered; the Filter button and Escape still close it, the ticks stay, a scroll still scrolls); no look or word changed; **live today: an archived man's "Delete" pressed once, a new name typed, then "Save name" double-clicked at its right end deletes him for good; this branch cures it;** closing the Filter could open another man's row or refuse a waiting request, live today, cured here, and on a phone ONE tap just under the open panel could refuse the man hidden behind its edge, live today, cured here (other popups of the app may do the same on a phone, not looked at, item (42); his iPhone would tell); the Filter's panel shuts when he leaves Users by the keys, its ticks kept; a name showing under 7 pixels beside a press, or "Cancel" at the very foot of the window, may need a second press; an open row of another squadron's man stays open at an Undo, as before; one test turned (D672's reading 6: a man half hidden now moves the page); **an older gap the walk found, live too: a right ended, the man archived and restored, then Undo gives the right back** (item (34), a job of its own, high risk, recommended first); the "Undid: …" note lies over a man brought to the foot on a phone (item (35), his to see in a drawing); an Undo from Admin's Data or Squadrons for a man under a folded heading points at nobody (item (39), his to say); (30) to (33), (36), (37), (41) filed.
- **Filed by this chat:** [UNDO-ARROWS-SHIFT] (a phone's second tap on Undo presses Redo; tell him: worth doing soon).
- **Branch:** `claude/users-small-644`, pull request 1105, a draft; released here. **Gates:** the full check green on `cdba2aa707`; since then quick checks only. **Questions for him:** none. **Running:** nothing.
- **Once it is live:** [FIRST-ADMIN-WALK-LEADS] 5, 21, 22 and 40 closed; ports 4601 and 4603 released; `D:/raptor-work/644/read-USERS*` and `D:/raptor-work/659/read-*` and `D:/raptor-work/661/read-*` deleted, links checked first (1099's own copies are gone already).
- **Rulings:** D4810 · **Walk:** the evidence sheet · **Not checked:** a real iPhone; the live app for the Undo fault · **Reads owed:** those of step 5 · **Next chat number:** 663, or higher if a live title says so · **Model:** Opus 5.6, high.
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
