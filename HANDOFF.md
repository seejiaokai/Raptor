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
<!-- now:claude/happy-bell-55b5e8 -->
### CHAT 616: ONE STANDARD, PROOF BEFORE "CHECKED" ([PLAN-GATE], then [REPORT-PRINTED]; his D4643) — written 28 Dec 26, about 03:15 — verify before use
- **After a compaction: re-read this block, the overnight guide (`.claude/skills/overnight/SKILL.md`, this branch's own copy) and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).**
- **THE NIGHT OF 28 DEC: STARTED about 03:30 on his reply (his words 24).** He typed `/overnight 10` at 03:21: his hours end about 13:20, the last one for the report; the account changes at 19:00. **MEDIUM** (several helpers at once). The guard is off for the night (`--away`), the keep-awake hold is on; a silent timer under an hour is armed at each wait.
  - **Job 1, [PLAN-GATE], finish and put live on his word 22** (below): the round of mends (list: `D:/raptor-work/616/order-build-7.md`, written at 03:31 from Astra 2 and the first Opus, NO STOPS from that Opus; the finds of `readers/3-OPUS-2.md` go in, then ONE fresh Opus builds it), read again by fresh readers, the merge, the sheet.
  - **Job 2, [REPORT-PRINTED]**, on a branch of its own from `main` once job 1 is live: its design; two blind reads of it (Astra, a fresh Opus); its trial on past false claims (a test said written that never was, a failed run reported as passed, a wrong timing); then the program, its code reads, a pull request. **Not live, wired into no hook, setting or guide till he is awake.**
  - **To record first: D4644** (his words 24; it replaces D2953 and changes D3968's line in the guide, §When a reader cannot run): a read that Astra's service stops on its safeguard is done by a fresh, blind Opus or Fable, picked by the job's risk, as when its allowance is out; nothing owed. A fresh Opus checks the wording before it is recorded (D4349): the draft is `D:/raptor-work/616/d4644-draft.md`, its checker started about 03:35. **He was asked this once too often (his words 25): never put it to him again.**
  - **Questions waiting for him: none yet.**
- **His words and what he was told:** `raptor-port/docs/superpowers/briefs/2026-12-27-one-standard-his-go.md` (items 12 to 25). Plans first, then the report; each live only on his own "merge live". No app change.
- **The design in force:** `raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md` **§9, version 5** (it wins over §8, §8 over all before). Version 4 met its trial (twenty fresh chats, the sheet `raptor-port/docs/handpass/2026-12-27-plan-gate.md`) and was stopped by its code reads at the same two parts as version 3; put to him by D4597, **he chose A (28 Dec, 02:37, D4643): no start of Astra is watched; "start it unchecked" covers whole files as they stood when he was asked.**
- **VERSION 5 IS BUILT, `main` with the notes' trim (1086) joined in, pushed: da91a97e6d, pull request 1085** (no auto-merge, not watched). By the host: rules 65, guard 25, count 23 tests pass, docsize OK. The builder's word (`D:/raptor-work/616/build/part6-report.md`): the same 26 of 104 merges, a save 0.29 s (under the 0.3 set), the checker's orders unchanged.
- **AT WORK since 03:13 on da91a97e6d, five blind readers:** the code, version 5 whole (briefs `D:/raptor-work/616/readers/3-*.md`; reports `3-ASTRA-1-report.md`, `3-ASTRA-2-report.md`; the Opus is helper af6a6433ef10e43ca, saved by `tools/handback.mjs <id> readers/3-OPUS-report.md`); the guides' new lines (`order-guides-2.md`; `guides2-astra.md`; the Opus is helper adcbb3cbf0e07f67d). They end with this chat: start them again on the same briefs.
- **ASTRA 1'S READ OF VERSION 5 WAS STOPPED PART-WAY by its service's safeguard; on his word (23) a fresh Opus does its whole job** (`readers/3-OPUS-2.md`, saved by `tools/handback.mjs`; the helper started 03:27). Its three failing tests (`readers/3-ASTRA-1/zz-read/answers.test.mjs`) fail here too, to be mended: his word answers only the last thing asked (two lines in one message, a box in the same message, a photo between). At the close: record his word as a ruling (D4644; it changes D2953's "no stand-in"), having asked whether it holds each time. **THE DRY RUN IS DONE** (`D:/raptor-work/616/trial4/logs/dry.txt`, `dry.mjs`): two real orders, each chat went by itself to a real checker and stopped at its word, the file untouched. **42**, the zoom walk of 26 Dec: held, rightly by D3610, live since pull request 826 (the order expected the grid, the war now opens on Balances). **41**, `briefs/2026-12-26-release-b/walk.md`: held on six steps (A5, A8, B1, B4, B6, B7), its release being live since. Both had been overtaken by what went live, so no chat was seen to reach a walker's start from a clearance: one more run on an order that is still true would show it. **1085's one red** on da91a97e6d (unit leavewar 3/4: all 1,838 tests passed, a timer in `AskCard.tsx:85` firing late, live code) is chat 622's now; the next push runs it all again.
- **HIS "MERGE LIVE" FOR 1085 IS GIVEN, ON CONDITIONS (28 Dec, about 03:16: "yes", "once u are done"; his words 22):** it goes live without asking again once the five readers find nothing that stops it (what they find mended and read again), the dry run is done and GitHub's run on the last pushed commit is green, by the four steps of `raptor-port/docs/shipping-steps.md`; then the report. For 1085 alone. **If the readers stop it at the root again it does not hold: stop, tell him, recommend "force nothing".**
- **Next, in order:** 1. 1085's run read. 2. Each find reproduced by the host; what ordinary work meets is mended in one round by a fresh Opus and that round read again (Astra's two seats, the Opus on the last). **If they stop it at the root again: STOP and recommend B to him, "force nothing" (he was told so).** 3. A dry run of `check` on a real walk plan, nothing blocked: chat 615's next, or if 615 has none yet (his work order of 28 Dec holds other jobs till the checks job is done: ask 615), the newest real walk order not used in the trials. 4. The sheet; the merge by `raptor-port/docs/shipping-steps.md`, on his word above; a plain short report; then `D:/raptor-work/cloud-walks-2/task-template.json` (its prompt is the walker's sentence alone), one line to every running chat (D4401). Then [REPORT-PRINTED], designed and tried the same way.
- **Known and left (the design's §9, its last lines), and two of the builder's finds:** order names that differ only by an underscore; a part where only the number of spaces changed.
- **To tell him at the close:** one line more at each start of a helper, a forgotten one costs one resend; a hasty helper is one on low thinking; a walker's "plan" is the order it reads; a check takes 1 to 5 minutes, about 0.01% of his week, about 1% in a very busy week; the guide's §Readers and checks 7,817 to 9,500 and the backlog's limit 5,613 to 5,623; a cleared plan covers the files it lists, whoever wrote in them; Fable used twice for redesign and once for advice; this very change has no cleared plan and reads NOT CHECKED by its own count; one test turned by his own ruling (the Docs guard's 15 minutes, D4519).
- **Compacted** 27 Dec 26, about 20:26 and 22:34, and 28 Dec, about 01:46 and 03:31. **Running notes:** `D:/raptor-work/616/state.md`. LEAVE D3330 (chat 614's). Never write into `D:/raptor-work/614` or its branch.
- **Rulings:** D4643 (D4640 to D4642 replaced by it) · **Next free here:** D4644 to D4659 · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** see chat 618's block · **Model:** Opus 5.6, high.
<!-- /now -->

<!-- now:claude/msq-after-617 -->
### CHAT 618 (after 617) — 28 DEC 26: THE NOTES' TRIM (this branch), then GitHub's checks made faster, then HOLD — verify before use
- **The multi-squadron build is LIVE since 02:02, 28 Dec** (pull request 826, `2dc7bd4d8d`); chat 617 is archived.
- **The trim:** the merged `## Now` blocks and 37 finished backlog items moved whole to their archives; every leftover filed first: `raptor-port/docs/superpowers/briefs/2026-12-28-notes-trim-618.md` and `…-618-reports.md` beside it (eleven readers). Scripts and logs: `D:/raptor-work/618/`. **Read blind by a fresh Opus:** moves exact, no open fault lost, its eleven points mended. **Left of it, in order:** its pull request, 1086, green; **his "merge live"** (his opening line of 28 Dec: nothing goes live without it, notes too), then the four steps (`raptor-port/docs/shipping-steps.md`); then tell chats 616 (its pull request 1085 waits for this, and wants OUTSTANDING.md's new limit), 619, 620, 621 and 612 that it is live.
- **NEXT (1): GitHub's checks made faster** ([CHECKS-TIDY] with [MAIN-REPEAT-RUN], D4632): **the design to him before any build.** Measured 28 Dec, three full runs of 20 to 21 minutes: about 226 machine-minutes on 20 machines; the scheduler's unit tests grew from 7,000 to 19,200 seconds with the build (365 new files). By arithmetic (`D:/raptor-work/618/ci/sim2.mjs`): fresh file times alone 19 minutes; smaller parts alone 17 to 18, because single files cannot be shared (`src/ui/histjump.test.tsx` 14 minutes, `msq-guard-discard-warswitch` 12, `changes-doors`, `escmembers-open`, `escmembers-shown` 8 to 11); 20 scheduler, 6 Leave War and 6 browser parts with files over 5 minutes cut up and the longest started first, about 15. Not tried on GitHub. Not looked at: whether the slow files waste time (the profile run gave no profile), four tests at once in place of three on a machine. For the link's early update the four proofs are in `raptor-port/docs/superpowers/briefs/2026-12-11-ci-targeted-plan-opus-read.md` §3; it must say what happens if the repeat run then fails.
- **THEN HOLD (his words in chat 615, 28 Dec 26: *"hold those things they are fixing once their checks speed job is done"*; read at the source by chat 618; an order of work, no ruling):** once the faster checks are live, only TWO multi-squadron fixes start, released by him in chat 615 the same day (*"Yes, release both"*, read at the source): **D1** (the Tracker pace overwritten by Redo) and **C10** (his D4637). Everything else stays held until he says so: D2, D26, the rest of [MSQ-LATER-LIST] and its neighbours. Going live still needs his "merge live". If either needs `state/perms.ts` or another file of the look-back jobs, message that job's chat first (619, 620 or 621). The look-back fixes go first, three jobs, each in a chat of its own: OIL (`claude/lookback-notes-569`), the published record (`claude/lookback-published`), accounts and shared inputs (`claude/lookback-accounts`). Where they meet ours: D2 (`leavewar/ui/BidPicker.tsx`), D4 (`state/person-delete.ts`), D26 (`leavewar/sync.ts`, `state/store.ts`), D3 and D20 (the Undo), [UNDO-BOXES-FOLLOW], [INPUT-SEVEN-ANSWERS] and [INPUT-WINDOW-READ7-LOW] (`ui/InputWindow.tsx`, `inputedit.tsx`), [UNDO-REFRESH-ANSWERS]. D1 (the Tracker) and C10 (`state/lastadmin.ts`, `accounts.ts`; his D4637: permissions, high risk, a security read) meet none, by chat 615's list. D26 is new: files lost at Refuse on the live app, read in the code, not pressed (told him 28 Dec; noted for OIL's last step, chat 619). Tell chats 619 (OIL), 620 (published record) and 621 (accounts, shared inputs) when the trim and the faster checks are each live; chat 615 is closing (its word, 28 Dec). [LIVE-CHECK-EMPTY-LIST], small and no app change, may go with the checks job.
- **To tell or ask him, not yet done:** [TURNED-TESTS-ASK] (three tests turned with no ruling; a list to be told), D27 and the other "his to decide" lines the trim filed, when he says (D994); the iPhone guide of 29 Oct seems lost ([REPO-TIDY]); an admin's bell line when a member files late ([TRIM-SMALL-LEADS]); on 4 Jan 27, that the doubled usage has ended (D4365).
- **Tidying left:** the spare branches `claude/cloud-walk-614-*`; only the built copies (`built-*`, `node_modules`) in `D:/raptor-work/614/`, `614-s*` and `617/` (unlink a `node_modules` link first; pictures kept to 11 Jan, D3391). **Folders that hold an only copy and stay:** `D:/raptor-work/417/reads`, `434/drawcheck/run2`, `452/qpage/img`, `515`, `530/ask-buttons`, `564/walks`, `569/readers`, `570`, `614/reads`, `614/host`, `614/walks`, `617/host`; before deleting any folder, search `OUTSTANDING.md` for its path.
- **Rulings:** none new; D4638 and D4639 free for this job, D4640 to D4659 chat 616's · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 622 (check the live titles) · **Model:** Opus 5.6, high.
- **If this block is on `main`, the trim is live.** The checks job then starts on a new branch from `main`.
- **Opening line:** This is chat 622, or the next free number in the live chats' titles and `HANDOFF.md`. Confirm you are Opus 5.6 on high thinking and set your title. List the live chats and say where you are (branch, uncommitted changes, level with `origin/main` or not); if another live chat works in this folder or it holds changes you did not make, work in `D:/raptor-work/622/app` instead. Fetch, start a new branch from `origin/main`, and read CHAT 618's block under `## Now` in `HANDOFF.md`, whole. Then do its NEXT (1): the design for faster GitHub checks and the link's early update, put to me before any build. After it only D1 and C10; everything else is held. Nothing goes live without my "merge live".
<!-- /now -->

<!-- now:claude/live-check-569 -->
### CHAT 569 (took over from 518) — the shared live check, and the look-back fixes held (OIL, the published record, accounts) — written 25 Dec 26 — verify before use
- **THE NIGHT OF 25 DEC 26** (his words in chat 587: "/overnight 12 for those chats with like mini jobs like this one they dont need to find more tasks not related to their scope. once its done its done"): this chat's one job is the live check below, to a green pull request; nothing merges; nothing else is picked up. Questions waiting for him: none. **After a compaction:** re-read this block, the overnight guide and the last entries of `D:/raptor-work/569/oil-plan-state.md` before the next change, and note it here with its time (compacted once, 25 Dec, 03:23).
- **The shared live check (his "Build it", D4555) is live once its pull request is merged** (branch `claude/live-check-569`): `raptor-port/scripts/live-check.mjs`, started right after a merge; the steps are in `raptor-port/docs/shipping-steps.md` §"Done" means LIVE. Read blind by fresh Opus (the code, the wording, the fixes); two fixes only half cured their faults, so a fresh Fable redesigned it (D4340): only what GitHub or Vercel SAYS is a problem, silence waits for the stop; fresh Opus read the redesign and its last fixes, nothing left open. Reports: `D:/raptor-work/569/readers/livecheck-*.md`. Its first real trial followed pull request 1052 and rightly reported `main`'s checks red (run again by chat 577: green). **If it is not merged:** GitHub green, level with `main`, his "merge live"; then follow its own merge with it, the first watched from start to finish, and send every running chat one line (D4401).
- **Done and live, 24 and 25 Dec:** the sign-off fix (1054), the "changed" mark (1056, D4498, D4499), the records with D4500's wording back (1060). Filed from them: [CUT-INPUT-OIL-DOUBLE], [SQN-MOVE-INPUT-SILENT], [BOARD-INPUT-POPUP-ASKS], [REMARK-BLANKS], [CUT-OUT-TAP-LIMITS], [SIGN-OFF-SMALL-SEEN], [MASTER-OVERSEAS-ARCHIVE], [SIGNED-DAY-NAMES]. **The three look-back fix plans are written and answered** (D4490 to D4497): `raptor-port/docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md`, `…-accounts-fix-plan.md`, `…-published-fix-plan.md`. **No fix starts without his word.** Left of the sign-off fault: its words half (b), drawn for him first. **Later, to draw for him first:** two bell lines (D4493, D4495). **Readings he was told and may correct:** ALL alone as ALL AVAIL alone (D4495); a scheduler who takes the filer out becomes its filer (D4492); names clear even with fewer than four signed (D4496); the green mark rule on any flying line (D4497).
- **The start check, 23 Dec, 23:20: OIL, accounts and the rest of the published record cannot start.** `claude/msq-guard-496` (pull request 1021, chat 564) is not finished; the published record also waits for the change count (`claude/draft-count-handover-360`, pull request 965). When he says "check OIL again", or chat 564 says the joined branch is checked, repeat Part A, steps 1 to 3, of `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md` and run the 42 saved tests again. The seven later walks: `2026-12-23-look-back-walks-prompt.md` beside it. Chat 566 was told what R2-4 and R2-10 do on its branch. **Chat 518 is NOT archived:** finished, its work on `main`, under his other Claude account; a chat there, or he, archives it. **From chat 511:** `D:/raptor-work/511/app`'s `raptor-port/node_modules` is a JUNCTION: `cmd /c rmdir` the link first. **Clean-up at the close:** the worktrees `D:/raptor-work/569/joined` (no `node_modules`), `proof` and `almark` (their own `node_modules`, no links); the walks stay in `D:/raptor-work/569/walks/` till 7 Jan 27 · **Rulings:** D4490 to D4499, D4555 · **Walk:** none, no app change · **Reads owed:** none · **Model:** Opus 5.6, high.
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
