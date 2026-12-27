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

<!-- now:claude/lookback-notes-569 -->
### CHAT 623 (after 619) — the look-back OIL fixes: built; the FULL check is under way tonight; written 28 Dec 26 — verify before use
- **THE NIGHT OF 28 DEC 26** (`/overnight 10`, typed 03:23: to 13:23, the last hour for the report). After a compaction: re-read this block, the overnight guide and the files of the step in hand before the next change; note the compaction here with its time (`date`). **CHAT 623 HOLDS THE NIGHT since 03:30, 28 Dec 26** (fresh, D4579; his selection typed there: jobs 1 and 2, Medium), in `D:/raptor-work/chats/Raptor/jovial-newton-52c100`; its scratch and pictures: `D:/raptor-work/623/`. Chat 619 starts nothing; 623 archives it once Astra's report is in and nothing is left only in its folder. Compactions of 623: one, 05:03 on 28 Dec 26 (block re-read 05:04). **Questions waiting for him: none yet.**
  - **Job 1:** this job's FULL check on this branch, about 5 h (the sizing is the next step). **Job 2:** [HOLIDAY-WARNING-WORDS] with [LW-PH-EVENT-WARNS] (D4215, D4219: words approved, the place drawn on his page of 17 Dec, `D:/raptor-work/452/qpage/`), a new branch `claude/holiday-warning-<chat>` cut from `main`, one WALK, about 2 h 30 (a guess). **Medium.** No question open, no "auto merge live".
  - Weekly allowance at the start 17%, Fable 8%. **Scenarios:** Opus's are in, `D:/raptor-work/619/scen/opus.md` (26). Astra's run was started by 619 and ends by itself: `D:/raptor-work/619/scen/astra.md` is empty till then; do not archive 619 before it holds the report.
  - **WHERE JOB 1 STANDS (04:15), and what is left, in order.** Everything of this chat: `D:/raptor-work/623/`.
    1. **Pull request 1087's first full run (52158727380): one group red, cured.** `src/engine/unitswitch.test.ts`: on 30 of 1,200 made-up days the stored OIL entry of a day that cannot earn now carries R1-1's mark; no count, line or discard moved, no app fault. The test takes that one word out, still compares every day to the frozen values, and holds the 30 days by number (D2, D43, D142). Taken in from `claude/fix-623-oil`; pushed with everything before it about 04:15: **read that run once, about 21 minutes after the push.** The fix helper keeps its copy `D:/raptor-work/623/fix` for later finds (bring this branch into it first). For the closing report (D4503): the test used to ask that what is stored be exactly as written down on 24 Dec; now the same, but for the word saying "this day cannot earn OIL", on those 30 days.
    2. **Break tests DONE:** 64 of 64 turn a test red (sheet §9); 26 tests added, taken in from `claude/breaks-623-oil`; pushed 04:37 (`d9dcb8067b`) after run 52165340397 on `935be872c1` came back ALL GREEN; the new run is read about 04:59.
    3. **The walk is sized** (sheet §4; `docs/superpowers/briefs/2026-12-28-lookback-oil-sizing.md` and `…-scenarios-combined.md`): 29 scenarios and the plain-user round, six cloud walkers on `3ab3ff5ed7` (the app's code has not moved since), orders on the spare branch `claude/cloud-walk-623-oil-orders`, results on `claude/cloud-walk-623-oil-<w1a|w1b|w1c|w1d|w2a|w2b>`. Task ids, times and finds: `D:/raptor-work/623/cloud.md`. This account's cloud is "raptor" (`task-template-other-account.json`). **ALL SIX ARE BACK (04:44), each complete, thinking=high, nothing outside its folder:** 30 of 30 scenarios, 2,578 pictures, in `D:/raptor-work/623/walks/2026-12-28-lookback-oil-<w>/`, reports in `docs/handpass/parts/2026-12-28-lookback-oil-walk-<w>.md`. **The three fixes held in every scenario.** The host's sort of the finds: `D:/raptor-work/623/finds.md` (A: four that touch this job's note or Undo; B: three where OIL can go missing without a word, beside this job; C: older, to file). **NOW (05:12):** A (four finds round the note and Undo) is with the fix helper, order `D:/raptor-work/623/fix-order-2.md`, agent a71fafe2051a3b2dd, on `claude/fix-623-oil`: A1 and A2 fixed there, A3 and A4 to come. B is reproduced on both builds (`D:/raptor-work/623/reports/repro-b.md`; scripts `D:/raptor-work/623/repro/`, which the host runs himself before a find counts): **B7 was this job's own** (a credit given by hand on SPARE lost by an off and an on once MAIN is held too; the live app keeps it), CURED red-first (`ui/oilkeepcredit.test.tsx`, a remembered credit, `oild.kept`); **B5, live too** (the one-day window's "Pick a range", Grant OIL gives the first day only and says nothing): to fix with this job, D335 with D1394; its twin over a leave placed on the war ("All 3 days" gives the tapped day alone) is as `leave-war.md` states the choice, so a question for him; **B6, live too** (a phone tap just under the ALL AVAIL puck replaces it): to file beside [SANS-STANDBY-WALK-LEADS] (1). Run 52168030012 on `d9dcb8067b`: all green but `unit (raptor 3/8)`, two tests of other work that waited on a slow machine (`changes-doors`, 20 s run out in a file that took 979 s; `undo-grey-tap`, a double tap), the app's code the same as in the all-green run before it; the next full run answers it. Then the host decides fix or file for the rest, searches the backlog for C, fills the sheet's §2, §3, §6, §11 and §12, adds the six score lines to `D:/raptor-work/cloud-walks-2/score.md`, a row to `docs/walk-ledger.md`, then deletes the seven spare branches (`claude/cloud-walk-623-oil-*`). The PC's rows are DONE, all pass (sheet §8), its copy `D:/raptor-work/623/pcwalk` kept for NOT DONE rows of the cloud's. Two small older phone faults to file at the close (sheet §11, 2 and 3). Helpers' reports: `D:/raptor-work/623/reports/`, saved by `python D:/raptor-work/623/save_report.py <agent id> <file>`. The frozen build to reproduce finds on: `D:/raptor-work/623/built-0e5b524ac3/dist` (bundle `index-CFp7oKBn.js`, the same app code).
    4. **The reads, after the walk and its fixes:** two Astra sessions and one fresh Opus, blind (D4341). The brief: `docs/superpowers/briefs/2026-12-28-lookback-oil-reader-brief.md` (§A to all, one paragraph of §B each, §C after the open read). Copies: `python D:/raptor-work/623/reads/copies.py <head> ASTRA-1 ASTRA-2 OPUS`. Astra starts: `C=<copy>; codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write --skip-git-repo-check -C "$C" --json -o <report> - < <brief> > <log> 2>&1`.
    5. Fixes by the fix helper, re-walk of what they touch, the sheet filled (`docs/handpass/2026-12-28-lookback-oil.md`), the closing records, "landed" to chat 624. Then job 2.
  - **Pushes:** never while a run of 1087 is going. Auto-fix is off: 1087 is bound to no live chat; look again after each push (D1090).
  - **Chat 624** (`local_991cb0cf-52b4-4edc-87c3-d66aa733493c`, live since 03:37; it took over from 621, archived 28 Dec) builds the accounts and shared-inputs job tonight on its OWN branch, this one not brought in (agreed 03:46). In the shared files it touches only: `state/perms.ts` `allPutBy`, `byAfterLeaving`, `filedWhole`, `filedForOther`, `mayChangeInput`, `ownPart`, `inputBreach`, `inputWhoProblem`, `INPUT_FILER_NOTE` and one new check called by `planLineViolation`; in `BidPicker.tsx` and `SelectSheet.tsx` the Delete button's class on the posting's question cards. 623 changes none of those without writing first. Whichever goes live second brings `main` in and re-runs what the two touch together; so either may go first. **When the reads are done, message it "landed" and write LANDED here. LANDED: not yet.**
  - Not tonight: [AWARD-EDIT-STALE-DAYS] (needs a second device), [CUT-INPUT-OIL-DOUBLE] (chat 620 is in `engine/publish.ts`), [LW-SILENT-DROPS] (after the multi-squadron build, D4622).
- **His go is given for this job** (to chat 615, 28 Dec 26). Nothing goes live without his "merge live". Beside it: the published record in chat 620 (`claude/lookback-published`), accounts and shared inputs in chat 621 (`claude/lookback-accounts`).
- **Built and pushed:** R1-1 (a holiday added or taken away on a published ALL / ALL AVAIL day now waits for an amendment), R1-4 (a cancelled SPARE has no switch and no green edge), R1-3 (no OIL for someone deleted, from the day of the delete; everyone else gets theirs and a note says who was left out). Each saved test failed first and passes unweakened. The reference notes, file map and the two "not built" marks on `oil.md` are done.
- **Tests:** the 296 neighbouring files pass on GitHub with the third fix in (runs 52157006741, 52157041438, 52157208459: 2,616, 1,584 and 1,147 tests). Added after them: `leavewar/ui/dragoildeleted.test.tsx` (the real Grant OIL press on the grid, 4) and six more in `leavewar/deletedaward.test.ts` (13), both green on his PC before the note's way in moved to `ui/oilleftsay.ts`; **not run since that move**: GitHub's pull request run covers them.
- **The note beside its drawing:** `scripts/handpass/lbo619-note.mjs`, desktop and phone, all pass; pictures `D:/raptor-work/619/walks/2026-12-28-note/`. The "Blocked:" line shows a serif letter in the phone stand-in only (Windows WebKit has no `system-ui`; every such note asks for the same): not a fault on his iPhone.
- **Chat 619's hand-over, done:** both scenario lists are in the project (`…-scenarios-opus.md`, `…-scenarios-astra.md` beside the brief).
- **Pick up here:** "WHERE JOB 1 STANDS", above.
- **To look at on the walk:** after an Undo on the war the cyan ring on the date row stood on Fri 17 Jul and today's (Sat 18) was not ringed (pictures `desk-2-note` and `desk-4-blocked`): the undone day's mark, or a fault? Not this job's code.
- **Files:** the OIL job holds `leavewar/ui/Matrix.tsx`, `leavewar/state/store.ts`, `leavewar/sync.ts`, `state/person-delete.ts`, `state/plan.ts`, and shares three with chat 624 by function (above). Whoever does C10 messages first about `perms.ts`.
- **D26** (files past the 20th lost at Refuse, [MSQ-LATER-LIST]) meets `leavewar/sync.ts`: held by him, not this job's to fix.
- **Faster checks:** chat 622 takes them and will say when they are live; then bring `main` in. Until then keep GitHub's full runs for finished pieces.
- **For all three jobs:** `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md` (Part A). The later walks: `2026-12-23-look-back-walks-prompt.md` beside it. Walk pictures of chat 569: `D:/raptor-work/569/walks/`, kept till 7 Jan 27.
- **Branch:** `claude/lookback-notes-569`, pull request 1087, level with `main` at `f385764e26` · **Gates:** build, type check and the changed-code check clean · `docsize` says `OUTSTANDING.md` is 1 line over: raise its limit with the closing records · **Open questions for him:** none
- **Rulings:** none new · **Walk:** not done · **Reads owed:** two Astra sessions and one fresh Opus (D4341; Astra needs no asking, D4598); the fresh Opus also checks the two marks taken off `oil.md` · **Model:** Opus 5.6, high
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
