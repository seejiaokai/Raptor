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
<!-- now:claude/printed-report-616 -->
### CHAT 616: ONE STANDARD, PROOF BEFORE "CHECKED" ([PLAN-GATE] live as a trial, then [REPORT-PRINTED] part A; his D4643, D4647) — written 28 Dec 26, 12:34 — verify before use
- **After a compaction: re-read this block, the guide in use and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).**
- **Where it started:** he asked for one standard so that no model passes its own work: first a check on plans, then a closing report printed by a program; each live only on his own word. His words and what stood before him: `raptor-port/docs/superpowers/briefs/2026-12-27-one-standard-his-go.md` (items 12 to 27).
- **[PLAN-GATE]: LIVE 28 Dec, 12:30** (pull request 1085), his "A merge live": a trial over ten real jobs, its known weak spot accepted (D4647). What is left of it, the count and what ends the trial, is its item in `OUTSTANDING.md`. **Seen in force the same day in this chat, open since before it was live:** a start with no first line refused, a checker's start let through, the lines of code told at a save. The design in force: `raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md` §11; the whole story: `raptor-port/docs/handpass/2026-12-27-plan-gate.md`.
- **[REPORT-PRINTED] part A: LIVE with this pull request, 1091** (branch `claude/printed-report-616`), these notes with it. Sheet: `raptor-port/docs/handpass/2026-12-28-report-printed.md`. Its plan went through the live plan check, the first job to do so. **Beside chat 622's `claude/early-link-622`:** whichever merges second mends three lines of `report.test.mjs`: the `{ served: null }` case goes (the record is read only from the address, as `shown`); "its own repeat ended in failure" becomes "ended in failure"; the stand-in page answers `arrayBuffer()` too. Part B (a hook, a setting, the guides' lines) is not begun and waits for his word.
- **Open question for him:** part B of the printed report, go or not; its cost told: a chat's report with "Not checked:" and no print sent back once, some 27 a day, seconds each.
- **Pick up here:** the count of the ten jobs (its item), then part B on his word. **If this block stands on `main`, 1091 is live;** on the branch alone, it waits for his "merge live" and the four merge steps of `raptor-port/docs/shipping-steps.md`.
- **To tell him, if not told yet:** a third way an objection can be lost (a checker sent a second order that then falls silent: 209 were written to again, none silent); after a first lost one the check still blocks until the change is live.
- **D4644 is recorded:** a read Astra's safeguard stops is never run again; a fresh Opus or Fable takes its seat, by risk. **Never put it to him again.** `raptor-port/docs/bug-check-order.md` §4 still holds the old wording ([MODEL-RULES-RIPPLE]).
- **Gates:** 1085's last run green before its merge (12:30); 1091 green on 8d06a1cd01 (12:28), its pushes after it: `gh pr checks 1091`. On his PC, by the host on 28 Dec, after `main` came in: the plan check's rules 96, guard 31, count 26; the page check 88, 304, 128, 87; the report 63: all pass; `docsize` OK.
- **Branch:** `claude/printed-report-616`; `claude/happy-bell-55b5e8` has merged. **Running when written:** none. **Compacted** 27 Dec 26, about 20:26 and 22:34, and 28 Dec, about 01:46, 03:31, 06:53 and 11:18.
- **Copies to delete once 1091 is settled (D3373):** under `D:/raptor-work/616/`: `readers/*` (the clones, not the reports), `report/copy`, `report/r*-*`, `trial4/copy*`. LEAVE D3330 (chat 614's); never write into `D:/raptor-work/614`.
- **Rulings:** D4643 (D4640 to D4642 replaced by it), D4644 (D2953 replaced), D4647 · **Next free here:** D4648 to D4659 (D4643 to D4646 stand on `claude/db-limits-test-398` too, whose handoff says it renumbers the first two when `main` comes in) · **Walk:** none, no app change · **Not checked:** the plan check on a real walk's start in the app (none was due yet); either on his phone · **Reads owed:** none · **Next chat number:** check the live titles (627 is taken) · **Model:** Opus 5.6, high.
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

<!-- now:claude/nostalgic-tu-23cd72 -->
### CHAT 646 — THE NIGHT OF 29 DEC 26 — two Tracker faults: the line that loses its link, then Export's full backup
- **After a compaction: re-read this block, the overnight guide and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).**
- **The night:** his "/overnight 12 to all chats" and "Medium to all" (typed in chat 644, read there), then "Go" here at 00:20 for jobs 1 to 3. Medium. Until about 12:00, the last hour for the report. Nothing merges. Everything of the night in `D:/raptor-work/646/`.
  1. **[TRK-LINE-LOSES-LINK], this branch, about 4 hours:** the two readers' reports (Astra, a fresh Opus: `readers/plan4-*`) → each find run by the host → the plan and the module mended → `plan-gate.mjs` check → the page of pictures, cleared by a second fresh Opus. **Not built tonight: he sees the pictures first (D4673, D1625).** If a reader proves the design itself wrong: stop, tell him (D4597). Pictures that no find can change (Reset's question, 2024's four drawings) are taken while the readers read.
  2. **[TRK-EXPORT-NOT-FULL] (D4670), branch `claude/trk-small-646` from `main`, worktree `D:/raptor-work/646/trk-small`:** the plan's §3, taken out of the line fix's pull request (the agent's call: it touches none of the same code). With job 3: one branch, one pull request (to be opened), one FULL check, high risk (deleted students' places are saved data): two Astra reads and one Opus, two Opus walkers, scenarios by Astra and a fresh Opus. About 5 hours for both.
  3. **[TRK-GONE-EMPTY-CHART] (D4591, "Q1 1A"),** on the same branch: the cure two readers named, `raptor-port/docs/superpowers/briefs/2026-12-26-tracker-roads-tests/blank-cure.txt`.
- **Now (00:40):** both reports are in (`D:/raptor-work/646/readers/plan4-astra-report.md`, `plan4-opus-report.md`). Neither found a saved prerequisite lost by a line edit in the module; both found ones ADDED (joined by eye, Arrow on a saved line). **Astra calls its find 3 (a leftover drawing keeps a trial prerequisite) the design; the Opus reader says slips; the host judged it a slip:** cured on all four charts from what is already stored (`mend/try-find3.mjs`). TELL HIM both views in the morning. A fresh Opus mends the plan and the module (order `mend-order.md`, every decision in it, scripts in `mend/`): only it writes in those two documents.
  Then: the mender's report read and its module run by the host; `plan-gate.mjs` check, whose checker is the fresh reader of the changes; the page (below); its second reader.
- **The page of pictures:** real-app pictures and their report in `page/` (`report-1.md`). Opened by the host: B2, B3, a Reset box. Known: drawing 3 (AAW-01, 02 to 03, 04, 05) cannot be said by one arrowhead, `head-on-each` can; drawings 1, 2, 4 can by one. **Found, run by the host (`touch.mjs`): on 2024 the lines of AVI-07 and AVI-08 touch the bar and are not joined, IAT-02 and AVI-10 need only AVI-06 and AVI-09 (2026: all four). His to decide, question (d), recommended: as 2026. To file in `OUTSTANDING.md` as [TRK-2024-TWO-NOT-LINKED] once the mender is done.** Still to take: the button, a line deleted, an end moved, Arrow on a saved line, the loop hint, from the mender's list.
- **Jobs 2 and 3: BUILT, pull request 1102** (`claude/trk-small-646`, `9eabe941cc`; worktree `D:/raptor-work/646/trk-small`). Its first full check is GREEN (01:20). The host read the diff. Builder's report `build-small-report.md`.
  **Running at 01:30:** two Astra reads (`small-report-A1.md`, `small-report-A2.md`, logs `small-log-*.txt`), one Opus read (a helper, order `small-order-O.md`: save its report as `small-report-O.md` with `save-report.mjs <id> <out> <words>`), Astra's scenarios (`small-scenarios-astra.md`). In: Opus's 30 scenarios (`small-scenarios-opus.md`, its short list of 14 at the end of the table).
  **Next:** every find run by the host → `gh pr ready 1102 --undo`, the fixes (a fresh Opus), fresh reads of the fixes alone → the two lists combined, sized (`walk-ledger.md`), each walker's order cleared (`plan-gate.mjs check`) → two Opus walkers, cloud first → the sheet `raptor-port/docs/handpass/2026-12-29-trk-small.md`, a ledger row, a route for Export in `find-your-way.md` (D4634: none there) → D4670's row and line and both backlog items brought to that branch → `main` in, `gh pr ready 1102`, green.
  **The host's calls, to tell him:** a deleted man leaves a chart never yet saved even with its events marked done (the app goes by the saved chart); one who stayed because he had finished a chart stays when every event of it is deleted later (his past is kept, D4591; "only a hand changes his place", D981's contract).
- **Tally:** the plan's fourth read: Astra 13 finds, 414,000 tokens, 24 min; Opus 10 finds, 486,000 tokens, 32 min; run by the host: A1, A3, A4, A8.
- **Questions waiting for him (go on the page, with pictures):** (a) Arrow on a saved line: only show or hide the arrowhead (recommended), or turn it round and link anew; (b) 2024's four drawings; (c) Reset keeping the prerequisite of a line not saved yet; (d) 2024: should IAT-02 and AVI-10 also need AVI-07 and AVI-08, as on 2026.
- **What chat 636 left (written 28 Dec 26, night; verify before use):**
- **Where it stands:** he answered "yes for the mix" (D4673, recorded and read by a fresh Opus). The plan's FOURTH version is written and read by nobody: `raptor-port/docs/superpowers/plans/2026-12-28-tracker-line-link-plan.md`, its module and what was checked in `2026-12-28-tracker-keeper-design.md`. No app code is changed; nothing pressed.
- **The mix:** the list = what was saved or typed + what the lines show now; before Save a prerequisite follows its line; a saved one is never taken out by a line, it stays as a plain arrow and one button names and removes it; one arrowhead gives the flow of every plain line joined to it.
- **Pick up here:**
  1. **Two fresh readers of the plan and the module, blind to each other:** Astra (extra thinking) and a fresh Opus. The last order is a pattern: `D:/raptor-work/636/readers/plan3-order.md`; how Astra is run, `raptor-port/docs/codex-guide.md`. Ask each above all for a saved prerequisite lost by a line edit or one added that nobody saved, typed or drew; the 8 unexplained "no road" (the design's §3); the by-product (§2, the plan's §10.6); loose ends joined by eye (§10.7). An order to a Claude helper that is no walk starts "Not a walk:".
  2. Mend, then `node raptor-port/scripts/plan-gate.mjs` `check` and `build`.
  3. **The page of pictures to him (D1625, D4673),** through [ASK-GATE]'s list and a second fresh Opus before he sees it: the button "Remove them" and its line; Arrow on a saved line (it cannot turn round, and why); a line deleted, an end moved; plain lines with no arrowhead yet; "That would create a loop."; Reset's question in new words (A10) and its line for an app line that stays off. Real-app pictures so far: `D:/raptor-work/630/walks/2026-12-28-new-words/` (script `raptor-port/scripts/handpass/trk-line-link-pictures.mjs`); the last page's builder `D:/raptor-work/629/reset-page.py`.
     **Questions on it, his to decide:** 2024's four joined drawings with no arrowhead (22 prerequisites): an arrowhead each (recommended) or left as they are; and ↺ Reset keeping the prerequisite of a line not yet saved (the agent's reading of D4672: yes).
  4. Opus builds in the plan's §5 order, `main` brought in first (207 commits behind at 23:00; it changed how a pull request is checked, D4701, and the order of the bug check, D4692: this job shows new words, so walk, fix, then read).
  5. Pull request; scenarios by Astra and a fresh Opus; two Opus walkers; two Astra reads and one Opus; the sheet; his look. Count the job in `walk-ledger.md`.
- **The trial, outside the repo, `D:/raptor-work/636/mix/`:** `keeper.mjs` (the design's §4, made by `assemble.mjs` from `read.mjs` and `keeper-edit.mjs`), `fuzz-k.mjs`, `back-k.mjs`, `build-pic.mjs`, `t-read.mjs`; `../judge.mjs`, `../repro4.mjs`. Set `RAPTOR_PORT`; about a minute each, two at once at most.
- **How it got here (reports in `D:/raptor-work/636/readers/`):** the third read broke the design before it (`plan3-*-report.md`), stopped under D4597; Fable's view (`fable-view-report.md`), then Astra's and Fable's on the choice (`choice-astra-report.md`, `fable-choice-report.md`: the mix is Fable's). His own words on the flow are in D4673's full row.
- **Export is answered (D4670),** drawing `raptor-port/docs/mock/2026-12-28-tracker-export/index.html`; built with the line fix (the plan's §3).
- **Tests failing on purpose, `raptor-port/src/tracker/`:** `trk-line-link` (14 of 19), `trk-chart-edits` (13 of 48), `trk-chart-halves` (15 of 22), `trk-export-full` (5 of 9), `trk-chart-keeper` (12 of 18; some of its cases turn round under D4673), `trk-chart-strays` (3 of 4: jobs of their own, it leaves this pull request).
- **Told to him already:** keep off ↺ Reset layout, and draw or change no lines, on a chart he cares about until this is live. **To tell him before "merge live" (D464):** export a copy first; "Revert edits only" also drops the lines, bends and fonts he added; a saved Reset is final; each turned test (D4503).
- **After it is live:** offer him a fresh copy of the stand-alone Tracker for his colleague (`D:/raptor-work/Tracker-standalone.zip` and its folder have the faults; LEAVE both until he says).
- **For the tally:** third read: Astra 13 finds (8 STOP), Opus 12 (4 STOP), about 475,000 tokens. Fable's two views about 318,000 and 397,000 tokens; Astra's view 6 breaks, 4 reproduced by the host (1, 2, 3, 6).
- **Branch:** `claude/nostalgic-tu-23cd72`, `main` in to 28 Dec 16:30, no pull request. **Running (chat 646, since 29 Dec 26, 00:03):** step 1's two readers, orders and reports in `D:/raptor-work/646/readers/` (`plan4-*`), their copies `D:/raptor-work/646/read-A` and `read-O`. Chat 636 is archived. **Rulings:** D4672, D4673 (free here: D4674 to D4679, check every branch). **Walk:** none yet. **Not checked:** the fourth version by any reader; anything in the running app. **Reads owed:** none beyond step 1. **Next chat number:** 648 (live titles ran to 647 on 29 Dec, 00:12; check them).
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
