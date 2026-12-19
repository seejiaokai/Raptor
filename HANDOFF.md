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
<!-- now:claude/sans-lines-478 -->
### CHAT 477 (after 469) — [SPENT-LINES-CLEANUP] step 2 live (pull request 1013); next, the four SANS bell lines he said yes to — written 19 Dec 26, 06:10 UTC — verify before use
- **Where it started:** his D4232's clean-up of used-up rule lines, step 2, the area pages; then, 19 Dec 26, his "Yes, correct the four SANS lines".
- **Shipped:** steps 1 and 2 are live (pull requests 1003 and 1013; `main`'s document check green, Vercel's build done). The record: `raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-record.md`.
- **Unfinished:** the four lines, not started; the rest of [SPENT-LINES-CLEANUP] is in its backlog item.
- **Branch:** `claude/sans-lines-478`, from `main` after 1013; it holds only this block and the item's note; no pull request yet; released here (`git switch --detach`).
- **Gates:** for 1013: GitHub's document check green on the branch and on `main`; on his PC, `npm run rulecheck` OK, the document-reading tests 129 and 198 passed. For this branch: `npm run docsize` only. No app change, so no probes or perf.
- **Open questions for him:** none.
- **Running when written:** nothing.
- **Pick up here:** scheduler page, the four lines beginning "When his SANS posting or tick changes", "The SANS reminder, once read", "The SANS reminder counts a day only" and "A SANS man's change leaving". Astra's texts are the E block of `raptor-port/docs/superpowers/briefs/2026-12-19-spent-lines-step2-astra.md`; they have been read by nobody. Check each against the source and tests named there; correct the notifications register's B13 in the same change (it still counts SC MAIN and some flying standby lines; a reference document); a fresh Fable and a fresh Astra read blind, as in step 2 — give each a copy without the writer's files: `D:/raptor-work/477/mkcopy.sh` (switch Git's housekeeping off in the copy: `gc.auto 0`, `maintenance.auto false`); Astra writes any fix; a fresh Astra reads it; then his "merge live". Page limit: scheduler 139,700 bytes. Before editing, run `node D:/raptor-work/477/overlap.mjs <repo root>`: on 19 Dec 26 no open branch changed these lines.
- **After it:** [AREA-PATHS-FIX] with [STALE-LINES-CHECK]; the 13 skipped lines once their branches merge. `D:/raptor-work/477/` and `D:/raptor-work/469/` are deleted once the four lines are live (D3373; the reports are in the repo).
- **Merged blocks still below, not this chat's:** chats 470, 471 and 472 (pull requests 1002, 978, 1006, 1007 merged); each needs its open residue read before it is removed.
- **Opening line:** "This is chat 478 (a hint: take the next number with no live chat and no `D:/raptor-work/<n>` folder, and make that folder). First list the live chats (`ListAgents`; where this chat has no such tool, say whose the folder is cannot be checked, and take the worktree below) and say where you are: `git branch --show-current`, `git status --short --untracked-files=no`, level with `origin/main` or not …" — given whole in the chat; then "Read `HANDOFF.md`, the `claude/sans-lines-478` block under `## Now`, and do its Pick up here."
- **Rulings:** none (his yes is a go for these four lines, in the item) · **Walk:** none, no app change · **Reads owed:** none · **Next chat number:** 478; next ruling D4238 at the lowest, D4240–D4245 held, check every branch · **Model:** Opus 5.5 hosting, medium; Astra writes and reads, high; a fresh Fable reads, high
<!-- /now -->
<!-- now:claude/friendly-knuth-8ea4f6 -->
### CHAT 470 — his D4235 (checks in place of by-hand steps) recorded; the wording's two blind reads, then his "merge live" — written 18 Dec 26 — verify before use
- **What:** his questions on Lauren Tan's talk on trusting AI-written code led to his D4235 ("Yes", 18 Dec 26): for a mistake in how agents work, first make it impossible, then let a check catch it by itself; keep written steps for what needs judgement; never delay a ruling or lesson for a check; replace a by-hand step only with proof and his yes each time. Rule words by Astra (high) after a fresh Fable's read (high) of Astra's first draft. Stated on the general page §Records and the when-needed guide §The rules diet; the trial checks filed as [CHECKS-NOT-RULES], after pull request 826. Reports (this chat worked as "466" until another chat committed under that number): `D:/raptor-work/466/` — the talk plan's blind reads (Astra, a fresh Opus), Astra's checks-versus-rules view (466-B), Fable's read (`fable-rule-read/report.md`), Astra's final words (466-D).
- **Next:** pull request 1002 (draft). Done: two blind reads of the wording (a fresh Astra, a fresh Opus, both CHANGE NEEDED, `D:/raptor-work/466/wording-reads/`); fix round 1 by Astra (high), applied word for word; its fresh Opus read (CHANGE NEEDED: "for a check" lost, the register sentence's "above", three clarity points, `fix-round-1-read/`); fix round 2 by Astra (high), applied word for word (`fix-round-2/`). Round 2's fresh Opus read: READY (two optional notes left unapplied: "agent errors" in the row's opening, the guide's register pointer could add "and the one after it", `fix-round-2-read/`). **HIS "MERGE LIVE" IS GIVEN, conditional (18 Dec 26, about 13:35 his time, his own typed words in chat 470): "merge live after the other chat merges", then, asked whether that meant A (chat 469's clean-up, pull request 1003, recommended) or B (pull request 978), "as recommended" - so merge pull request 1002 once 1003 has merged: bring `main` in first, settle the records, green run, then the four merge steps (`shipping-steps.md`); never ask him again (D1640)** - a rule that governs the agent, never notes-only (`shipping.md`). Chat 469's clean-up skips the two new bullets (agreed by message). **Told him, not filed (his "nvm, I'll archive"):** the talk plan's other ideas - the reviewer test set (D1410), a speed "before" reading before 826 goes live, a random-user tester at the command level first - kept only in the D folder's reports.
- **Rulings:** D4235 → How we work. **Walk:** none, no app change. **Model:** Opus 5.5 hosting; Astra wrote the rule; Fable and a fresh Opus read. **Next free:** ruling D4237 (D4234 and D4236 are on `claude/pc-places-book-391`, chats 467 and 468); chat 471.
<!-- /now -->
<!-- now:claude/test-guard-records-472 -->
### CHAT 472 — [BRANCH-ONLY-RULINGS] (1) and (2): the new kinds of leave's records live (pull request 1006); 880's records brought across (this branch); 840 handed to a fresh chat — written 18 Dec 26 — verify before use
- **Done here:** `claude/lw-leave-types-246-7dcc8b` merged into `claude/leave-kinds-records-472` and settled by `records-merge.mjs` and `backlog-archive.mjs --rulings --merge`: 46 rulings and their full rows, [LW-LEAVE-KINDS] and its plan, the mock-up folder, design lesson 179, five skill notes (1557–1561). Its D3413 → **D4237** (the batch keeps its D3413; told to chats 457, 461, 469). Left out: its `.impeccable/config.json` and its handoff blocks. A fresh Astra read the settled records blind (D:/raptor-work/472/report-read1.md): all 46 rulings and 43 page lines whole, no clash with a newer ruling; eight stale points in the carried text, all checked and fixed — four reworded by Astra (D4037), four by the host.
- **For the chat that merges second on the Leave War page:** chat 457's `claude/lookback-fable-441` rewords several lines this merge cites onto — the Balances heading, Official bal, "Not typed" (replaced there by "never reads Not typed"), the person window's line, "A leave balance changes only by…", the day window's and the leave block's lines; keep its new wording and carry this merge's added citations onto it.
- **Limits raised:** the general page 54850 → 55000 (D3601, D3263's line); the backlog's tripwire 3830 → 3900 (`main` was 47 over; his "merge live").
- **His call, 18 Dec 26 ("Yes to all"):** the leave-kinds branch closed (deleted on GitHub; its tip was inside `main`). (2) 880: D3090 and [TEST-WEAKEN-GUARD] brought word for word on `claude/test-guard-records-472` (D3090's line under the general page's §Order of work; a fresh Astra checked it, two wording fixes taken); the backlog's tripwire 3900 → 3910 and the general page 55000 → 55250 (D3601) — so it waits for his "merge live". (3) 840: a fresh chat, opening line below.
- **Pull request 840, for the fresh chat:** `claude/app-speed-readout-161` (25 ahead, about 2,300 behind). Finished and green on 24 Nov (chats 161–167, his look answered, D2485); held only because Vercel's daily build limit hid its preview, then forgotten. Bringing `main` in: one code clash, `raptor-port/src/main.tsx` (the readout's start-up marks), the rest records for the two scripts. The risk is staleness: it hooks into Escape and the movable windows (`boardescape.ts`, `topbits.tsx`, the shared window), which `main` may have changed. Medium risk: Astra settles the clash and any fix, Opus hosts at high; two fresh Astras read blind, then Opus; walk scenarios by Astra and a fresh Fable, blind; Sonnet walks and signs off, Astra walks too; Escape and the movable windows on a phone and a desktop, the readout on and off; then his "merge live".
- **Opening line for 840:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). Job: bring pull request 840 (branch claude/app-speed-readout-161, the hidden ?timing readout) into main — read chat 472's block in HANDOFF.md and OUTSTANDING.md [BRANCH-ONLY-RULINGS] first. Work on that branch: git fetch origin, git switch claude/app-speed-readout-161, git branch -u origin/claude/app-speed-readout-161, git pull --ff-only. Bring main in by shipping-steps.md step 2 (records-merge.mjs, then backlog-archive.mjs --rulings --merge); Astra (high) settles the raptor-port/src/main.tsx clash; check every ruling number (D2481–D2485) and skill note against main and every open branch. Then the bug check by its checklist: tell me the tier and the walk's size first. Readers and walkers as chat 472's block says. Tell me which model does which task before starting."
- **Copies:** `D:/raptor-work/472/c1` deleted once live; the reports and briefs in `D:/raptor-work/472/` kept.
- **Rulings:** none new (D4237 is D3413 renumbered) · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 473 (check `main`, the live titles and `D:/raptor-work/`) · **Next free ruling:** D4238 (D4240–D4245 held) · **Model:** Opus 5.5 hosting (high); Astra (high) read blind and wrote the four rewordings; a fresh Astra (high) read them
<!-- /now -->
<!-- now:claude/pc-places-book-391 -->
### CHAT 471 (after 468, 467, 464, 460, 454, 444, 440) — [PC-PLACES] step 4: `main` in, GitHub green, the re-check on his PC passed (both findings fixed, no new fault); waits for his "merge live" — written 18 Dec 26, about 06:30 UTC — verify before use
- **Where it started:** chat 468's opening line: bring `main` in, see GitHub green, then the re-check on his PC. The job's story: chats 407–471 (`git log`); the plan `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md`; every brief and read `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/`; the evidence sheet `raptor-port/docs/handpass/2026-12-18-pc-places-step4.md` (closed: results, the re-walk, the tally, the `Walk:` line).
- **Done here:** `main` brought in (`c993d0136c`, 33 commits): the handoff by the settle step; the skill log by hand (this branch's 1547, 1551, 1552 renumbered 1553–1555); `docsize.mjs`'s How we work limit 54525 → 54850 for the merged page (54,820 bytes then; his D3601, named to him); the rulings by `backlog-archive.mjs --rulings --merge`. The three checks left were `main`'s own declared exceptions (chat 465: [AGENT-BROWSER-TRIAL], [OVERNIGHT-RETRY-TRIAL], D4232) — re-declared in the merge commit's trailers, nothing repaired (skill note 1556). Scripts: `D:/raptor-work/471/`. GitHub's full run on `c993d0136c` green (26 checks, 4 skipped as expected). The re-check (the sheet's §Results of the re-walk): 12 runs, a Sonnet runner (medium), 8 min, host-judged — P1 shows finding 1 fixed; K11 ×3 show finding 2 fixed (in one run the runner outlived Ctrl-C by 30 s and the lock stayed held throughout); K5–K10 as before. No read round follows (D4184 (c)). The walk ledger's and the Model B tally's rows added; D4228 SPENT and archived (its sentence off the when-needed guide's [PC-PLACES] line, its citation off the general page). The go-live check passed at 06:27 UTC.
- **Unfinished:** (1) GitHub green on the last pushed commit (records only since `c993d0136c`). (2) His "merge live" (code and rule files): just before the merge, the go-live check once more (the sheet's §The go-live check — read only, the PC free), then the four merge steps (`raptor-port/docs/shipping-steps.md`), then live as `shipping.md` says. Open residue after it: `[PC-PLACES]` (the rest of the job: step 5 and the same-instant test flakes), `[PC-PLACES-WORDS]`.
- **Branch:** `claude/pc-places-book-391`, pull request 978; this chat's folder `D:/raptor-work/chats/Raptor/sad-elion-d35e66` (own packages, no link). Also open, owned by no block here: pull requests 975, 965, 884, 880, 840, 826.
- **Start and figures (D4122):** start all models 95%, Fable 68%; at this block all models 96%, Fable 68%; the re-walk runner 134k tokens.
- **Running when written:** none. **Copies on D (delete when done):** `D:/raptor-work/460/pc/A`, `B`, `C` and `run/` (the check's copies and evidence — keep until merged live); chat 468's list (`D:/raptor-work/468/read-astra1`, `read-astra2`, `read-fable`, `read-opus`, `before` — each has a `raptor-port/node_modules` junction: `cmd /c rmdir` it first, then `rm -rf`); chat 467's (`467/read-astra`, `read-opus`; `393/before`, `393/read`, `392/main`, `392/before`, `407/rc`, `raptor-port/.local/pc-check-*`).
- **Pick up here:** on his "merge live": the go-live check, then merge (four steps), then live.
- **Opening line:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). First list the live chats (ListAgents) and say where you are: git branch --show-current, git status --short --untracked-files=no, level with origin/main or not. If a live chat already holds this job, message it before any heavy read. If that shows changes you did not make, or another live chat works in this folder, do not switch branches here: run git worktree add C:/Users/User/projects/Raptor-pcp claude/pc-places-book-391 and work only there. Otherwise switch this chat to the branch claude/pc-places-book-391: git fetch origin, git switch claude/pc-places-book-391, git branch -u origin/claude/pc-places-book-391, git pull --ff-only (if another checkout holds the branch, release it there only if it has no uncommitted changes and is on the same commit, with git -C <folder> switch --detach). Read HANDOFF.md, the claude/pc-places-book-391 block under ## Now, and do its 'Pick up here' once I say merge live."
- **Rulings:** none new this chat (D4228 marked SPENT) · **Walk:** 12 runs on his PC, both findings shown fixed, no new fault · **Reads owed:** none · **Next chat number:** 472 (check `main`, the live titles and `D:/raptor-work/`) · **Model:** Opus 5.5 hosting (high); a Sonnet runner (medium) for the re-walk
<!-- /now -->
<!-- now:claude/handoff-449 -->
### CHAT 449 — took over chat 425's three waiting fix chats and held them; nothing started — written 18 Dec 26 about 13:15 — verify before use
- **Where it started:** his paste of 16 Dec 26: take over from chat 425, do nothing until he asks, and when he asks whether it is a good time to start 444 (OIL), 445 (published record) and 446 (accounts and shared inputs), check the numbers, the files against the running chats and the newest ruling on every branch, then say which can start and which wait; start a chat only on his word. He never asked; on 18 Dec 26 he moved the job to his other account on the same PC.
- **Shipped:** this block only — pull request for `claude/handoff-449`, notes only.
- **Unfinished:** the start check itself, never run. Chat 425's block (below) and `D:/raptor-work/425/pending-chats-444-446.md` stay the briefs; that file is on this PC, so the other account reads it too. Already stale in them: 444 and 447 went to other chats (PC places, guard rail), so the OIL job and the seven walks need new numbers; they name 438–443 as the running chats, all closed since. Chat 457 ("lookback-fable close-out", 17 Dec) and the open pull request 975 (Astra look-back) may already hold some of these faults — check both before calling any job free.
- **Branch:** `claude/handoff-449`; released here once its pull request merges.
- **Gates:** none on his PC — notes only; GitHub's run on the pull request decides the merge.
- **Open questions for him:** none.
- **Running when written:** nothing. PC: chat 464 rewrites its PC-check scripts and gives every chat 10 minutes' notice before the check starts (no heavy runs during it). Chat 469's rules clean-up (pull request 1003) asks to be told before any line of the general page, `raptor-port/CLAUDE.md` or the always-loaded rule files is changed.
- **Pick up here:** wait for his ask; then run the check in "Where it started", redoing it from scratch.
- **Opening line:** "This is the chat after chat 449 — the next free number in main's HANDOFF.md, put first in this chat's title. First list the live chats (`ListAgents`; where this chat has no such tool, say whose the folder is cannot be checked, and take the worktree below) and say where you are: `git branch --show-current`, `git status --short --untracked-files=no`, level with `origin/main` or not. If a live chat already holds this job — the block's writer, or one opened with this same line — message it before any heavy read. If that shows changes you did not make, or another live chat works in this folder, do not switch branches here: a new job runs `git worktree add --no-track -b claude/<new-name> C:/Users/User/projects/Raptor-<short> origin/main`, a continuing one `git worktree add C:/Users/User/projects/Raptor-<short> claude/<name>` (the branch itself, never detached, so its commits land on it), and works only there; make one write there first, and if the file tools refuse it (a chat started in a worktree may not write into another), stop and tell him. Run `git fetch origin` and check this branch is level with `origin/main`. Confirm with get_session which model you are. Read HANDOFF.md — chat 449's block and chat 425's under `## Now` — then `D:/raptor-work/425/pending-chats-444-446.md`. You hold the three waiting look-back fix chats (OIL, published record, accounts). Do nothing until I ask. When I ask whether it is a good time to start them: check whether each job is still open (chat 457 and pull request 975 may hold some), pick free chat numbers, check each job's files against what every running chat is changing, read the newest ruling number on every branch, then tell me plainly which can start now and which should wait, and why. Start a chat only on my word."
- **Rulings:** none · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 471 (as told by chat 470's block; check `main`) · **Model:** Opus 5.5, high
<!-- /now -->
<!-- now:claude/held-reviews-425 -->
### CHAT 425 — held reviews done; the parallel look-back fix chats, three started and three waiting — written 16 Dec 26 about 19:00 his time — verify before use
- **The four held reviews (his D4128)** are done, every finding reproduced by the host and filed: `raptor-port/docs/superpowers/briefs/2026-12-16-held-reviews-425.md`. The lost document is accepted under his D4182. U1–U3 on `claude/msq-s1-guard-340` were proved by chat 426, and D4182 accepts them on that branch. The guard's landing tests went into round 15's order. The split-test gap: [TEST-DIET], now chat 442's job. His D4140: the runner stays registered and the write account is his IT side's.
- **Started 16 Dec 26 from this chat, on his word:** 441 Fable's permission review (read-only, from `claude/msq-s1-guard-340`), 442 test-split coverage check (`main`, medium risk), 443 records-merge duplicate fix (`main`, medium risk). Astra's progress survey: `D:/raptor-work/425/astra-progress/report.md`. Running already: 436 (database limits test), 438 (draft counts, pull request 965), 439 (msq-s1-guard fix round, holds the branch), 440 (PC places, pull request 978).
- **Waiting — the successor starts them on his word:** 444 OIL, 445 published record, 446 accounts and shared inputs. Their briefs, the order (Astra: OIL first once 439 is stable, accounts last) and the corrected model line-up are in `D:/raptor-work/425/pending-chats-444-446.md`. Astra checked the line-up against main's rules (`D:/raptor-work/425/astra-models/report.md`), and his view on starting fewer at once is in `D:/raptor-work/425/astra-parallel/report.md`. Before starting any: check the chat numbers are still free, check each job's files against the running chats, and read the newest ruling number on every branch.
- **Later — chat 447, the seven walks:** `D:/raptor-work/425/prompt-447-walks.md`, which he pastes himself once 444–446 and the batch's 13 fixes have landed. Correct its fix-chat numbers first (see the pending file).
- **Rulings:** D4140 → How we work. **Walk:** none — no app change. **Model:** Opus 5.5, high; Astra for each survey and the rule lines. **Next free:** chat 448 (444–447 kept); ruling D4189 (as told by chats 439 and 440, 16 Dec 26 — check every branch).
<!-- /now -->

- **Thirteen merged chats' blocks** (chats 330, 319, C286, 296, the Documents pictures' 234–265, 358, [TRAFFIC-FROZEN]'s 239–241, 198, A213, 208, 201, the SANS words job, 170): moved whole to `raptor-port/docs/archive/handoff-merged-blocks-2026-12-18.md` on 18 Dec 26 by chat 466 ([HANDOFF-TRIM]), each block's leftovers checked first — still open ones filed in `OUTSTANDING.md`, the rest found done or overtaken (the archive's head says how).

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

**THE MODEL B TRIAL (his D3941, 12–26 Dec 26):** every chat that finishes a job that builds or fixes something in these
two weeks — a Claude-built job as well as Astra's — adds its row to the trial's tally, so it reads the usage figures at
the job's START as well as its end; a fault he finds in such a job's change goes in it too. What to record, and when:
`raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` §Who writes what, and when — open it before
starting the job. No Astra build of the trial starts until the rules loader is live (his D3942, `[ASTRA-RULES-LOADER]`).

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
