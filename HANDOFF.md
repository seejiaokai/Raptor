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
<!-- now:claude/plan-not-last-admin-632 -->
### CHAT 632: PLAN NEVER COUNTS AS A SQUADRON'S LAST ADMIN (C10, his D4639) — written 28 Dec 26, 15:25 — verify before use
- **After a compaction: re-read this block, the brief below and the files of the step in hand before the next change; note the compaction here with its time, read from the clock (`date`).**
- **NOW, 28 Dec, 15:52: WAITING FOR HIS ANSWER.** The page was cleared (`P-87161756`) and is up, private to him: https://claude.ai/artifact/MNGv7tTatEBtmoFqvhbmyn (version 1798444323-50fa). It asks question 1 (master admins told on their bells: A yes, recommended; B no), shows the words, and tells four readings he may correct. **On his answer:** record it (Opus writes the line, a fresh Opus checks it; D4639's open reading marked answered; `docs/notifications-register.md` if A), then write the build plan. **Settle in the plan (the last checker's two finds, not on the page):** whoever makes the new admin gets no "150 has an admin again" line himself; does the line hide in the member view (D2626's open reading). Not asked: picture 10 leaves out Vapor's line.
- **HE ASKED BACK, 28 Dec (a question, no ruling):** "Technically hunter as a plan of 150 also cant create new admins. so does it matter if hes gone from it?" (he means Ranger). Told: right, making admins loses nothing; what 150 loses is the man running it day to day, and a master admin can do that too. So "150 now has no admin" is not quite true (it had none of its own before): new words are needed, drafted and read afresh before the build. Now put to him: 1 A note and bell; 1 B note only (NOW RECOMMENDED); 1 C neither. The page still recommends A.
- **HIS NEXT MESSAGE, 28 Dec (put as a question; confirm before recording it as a ruling):** "I thought the focus should be for the master admin to create an admin in 150?" Told: yes, agreed; the draft words "Only a master admin can give it [Plan]" are withdrawn. **Now proposed, waiting for his yes:** the note reads "Saved. 150 has no admin of its own. Only a master admin can make one."; and in place of the bell line, a standing line for master admins on 150's Admin → Users and its row in Admin → Squadrons, "150 has no admin of its own yet.", from the day 150 is made until it has one. New on screen: drawn and checked before any build (D1625).
- **Before that, 15:48:** the first check held the page; it was corrected (the bell line is now titled "Admins" and follows D2624 and D2437). Change words in `D:/raptor-work/632/draw/src.html`, never in the page, then `node D:/raptor-work/632/draw/build.mjs`, the "Gone through for" line, `ask-gate.mjs hold` and the check again. Once cleared: copy the page to the scratchpad if the publisher refuses its folder, publish it, one notification, and give him the link, question 1 and the four readings. The line "Only an admin of 150 can give access to 150." beside the new note stays as it is: D2336 means a master admin by it too. **For the plan:** the drawer reached pictures 2 to 4 by giving Kestrel (149's admin) Plan of 150 first; the bell line has no squadron number of its own; does it hide in the member view (D2626's open reading)?
- **Where it stood before that:** the words are drafted, reviewed by a fresh Opus and settled in the design: `raptor-port/docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md` (also the question, the pictures and the build's traps). Packages installed; `main` as built: `D:/raptor-work/632/built-main`. A helper (Opus, high) is drawing: pictures and script in `raptor-port/docs/mock/2026-12-28-no-admin-note/`, the page `D:/raptor-work/632/draw/page/index.html`, never committed by it. No app code is changed.
- **Next, in order:** (1) open its pictures, hold every line against D4639's row; (2) `node raptor-port/scripts/ask-gate.mjs hold index.html=D:/raptor-work/632/draw/page/index.html`, then a different fresh Opus (`lean-helper`) clears that exact version, the rules in its order; (3) publish it privately as an Artifact and give him the link, question 1 (A recommended), the four readings and the Suspend line, one notification; (4) his answers recorded, then the plan, its two reads (Astra, a fresh Opus), the build, the FULL check, the pull request. A helper's start needs `Not a walk: <what>` as its first line; an order for a drawing carries its rulings list in the checker's own three shapes.
- **Before touching `state/perms.ts` or `state/accounts.ts`:** message chat 624 (pull request 1090); it keeps the parts listed in `D:/raptor-work/622/c10/keep-out.md`. The design on `claude/plan-holder-master-622` is not used. Every other multi-squadron fix stays held.
- **Reading files here is dear:** opening a file under `raptor-port/src/ui`, `src/leavewar` or `src/state` loads several area pages; this chat was at 80% before drawing anything. Give the wide reading to helpers.
- **Rulings:** none yet; take numbers after a check of every branch (`DECISIONS.md`) · **Walk:** none yet (no app change) · **Reads owed:** none · **Next chat number:** 633 · **Model:** Opus 5.6, high.
<!-- /now -->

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
