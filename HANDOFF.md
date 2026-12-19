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
<!-- now:claude/app-speed-readout-161 -->
### CHAT 481 (after 475, 474, 473) — pull request 840, the hidden `?timing` readout ([APP-SPEED] step 1, his D2481–D2485): fixed, walked by four Sonnet walkers, the three faults they found fixed and re-walked; the code reads next — written 20 Dec 26 — verify before use
- **Where it started:** chat 480's opening line (his paste, 19 Dec 26).
- **His choice (19 Dec 26, "Go" — a choice of order within the job, no ruling):** fix first, then the four-walker walk on the fixed build.
- **Done here:** (1) `main` in, GitHub green on it. (2) Astra's 12 FAILs and X3 reproduced by the host — the table in the sheet `raptor-port/docs/handpass/2026-12-18-timing-readout-main.md` §What the walk found; C3, C4 and the Tracker's loading claw are older faults, on `main` today. (3) The fixes: two Astra builds (high) side by side, orders and reports in `D:/raptor-work/481/fixA/` and `fixB/`. **A, the figures** (C8, C20, C31, C33, C35, X3, the claw): built, read line by line by the host, committed. **B, the windows and keys** (C17, C18, C41, C39, C47, C3, C4): built, read line by line by the host, committed. Every route re-run on the fixed build comes right — the sheet's §The fixes, and the same routes on the fixed build. (4) New words, a fresh Fable's read (D2441): "under 1 KB" kept; "size not given by…" made "total size not given by…". (5) The four walkers' briefs `D:/raptor-work/481/briefs/w1.md`–`w4.md` (`make.mjs` makes them), and today's `main` built for comparison in `D:/raptor-work/481/main/raptor-port/dist`.
- **The walk (19 Dec 26):** four Sonnet walkers (high), 49 scenarios and the empty Tracker; reports in `D:/raptor-work/481/walks/2026-12-19-timing-walk/w1`–`w4`; three faults (F1 a phone window's Save off the screen after a title tap and F3 a held Escape putting down a picked seat, both on `main` today; F2 Copy all pressed twice), fixed by Astra (orders C, C2 in `D:/raptor-work/481/fixC/`), read and re-walked by the host — the sheet's §What the Sonnet walk found and §F1, F2 and F3 fixed. What is for his look: `D:/raptor-work/481/findings-walk.md`.
- **His "merge live" (20 Dec 26, this chat, his own typed words): "After everything is done merge live"** — for pull request 840, once: the two Astra reads and the Opus read are back, every real find fixed and re-walked, GitHub green on the last pushed commit, level with `main`, the closing records pushed. Then the four merge steps and the whole way to live (`raptor-port/docs/shipping-steps.md`), without asking again (D1640). Stop and tell him first only if a read says it should not go, or a fix would change what he sees outside the readout. His look-card points go to him with pictures in the closing message, each with a recommendation; none holds the merge.
- **The reads (20 Dec 26), both back:** `D:/raptor-work/481/reads/r1.md` (A, 15 points) and `r2.md` (B, 13), blind copies of `5f34463179`. The host sorted them in order D, `D:/raptor-work/481/fixD/order.md` (14 fixes D1–D14; the filed ones named there). Reproduced on the real app (`D:/raptor-work/481/walks/2026-12-20-rewalk/host-d.mjs`): **B1, brought in by this pull request and the reason it must not go live as it is** — the bell opened by the keys, Tab into a board time box, type, Escape: `main` puts the old time back, this build keeps the new one; and A12, a sideways phone opens the window. Reproduced from the code only: A1/B2 (Delete with the keys in the readout removes a selected Tracker line). **Fix round D:** built by Astra (high), all 14 items, report `fixD/report.md`, every app line read by the host, one line corrected by the host (`tracker/App.jsx`: Escape from the folded Timing button still goes to the Tracker), committed. `main` is in (commit `66de0ea908`, pushed; GitHub's run on it: read it). **Round D on the real app:** all right (`host-d.mjs`, `host-d2.mjs`; logs `d-fixed.log`, `d2-fixed.log`, the walkers' scripts again in `fd-*.log`: the incomplete cases stopped in the first walk too). Four older faults filed, `[WINDOW-OLD-FINDS-481]`.
- **Round D's reads (two fresh Astras, high, the fix alone, copies of `66de0ea908`), both back:** `reads/rd1.md` (A, 6 points), `rd2.md` (B, 6), five the same. **The bell went wrong a second time** (reproduced, `host-e.mjs`): the list now closes at the first Tab, so the keys cannot reach a notice; on `main` it stays. So no more patches there (D4128): a fresh Fable (high) is rethinking the bell's closing rule, started 20 Dec 26; its answer comes back in this chat — if lost, ask again with the question in `rd1.md` 1 and 5. The host's own idea: drop the focus rule; a key USED outside the list (not Tab, Shift, Ctrl, Alt, Meta, Escape) closes it, as a press outside does. **Order E** (`fixE/order.md`, six items, the bell apart): Astra (high), started 20 Dec 26, report `fixE/report.md`.
- **To do then:** read every line of E; order F, the bell, to Astra from Fable's design; build; `host-d`, `host-d2`, `host-e` and the bell scripts `w2-esc`, `w2-c14b`, `w3-esc` again; commit, push; both Astras fresh on E and F alone (`reads/make2.mjs`, `prep2.sh` with the new base commit), then the fresh Opus on the last round with both reports and the sign-in glance.
- **Pick up here:** (1) `get_usage`. (2) GitHub's run on the last pushed commit: green, or fix it. (3) Fix round D and its reads, as above. (4) Reproduce each new claim, Astra fixes red-first, re-walk what is touched. (5) The sheet's gate counts and reads, the ledger row (walkers' tokens 473k, 556k, 204k, 436k; 49 to 76 minutes each), the reader and planner tallies (D4122, D4123). (6) His look card (each with a picture): the folded Timing button over the Tracker's zoom buttons and the week's left arrow (`kept/…/c46-folded-button.png`, the agent to recommend a place); the drawing difference left (the phone window 4px right, D1426), the new height limit on long lists, the open readout over a phone sheet's buttons, the RECORD questions (combined list §1's end; Astra's C2, C16, C22, C23, C43, C48, C51), D2484's and D2485's open readings, the Power Apps rows; his "merge live".
- **Seen by Astra, outside its order:** the subtitle says the address "ends in ?timing" though `?timing&x=1` also opens it — for the look card.
- **Re-running Astra's routes:** `D:/raptor-work/481/walks/2026-12-19-timing-repro/scripts/`, from `raptor-port/` on a built app: `node --import ./scripts/pc-browser.mjs <script> <new folder name> "<case pattern>"`; the commands used are in that folder's `logs/`.
- **Running Codex here:** `--add-dir` on a sub-folder another sandbox wrote into failed with "windows sandbox failed: setup refresh had errors"; the plain form in `codex-guide.md` works, two at once included.
- **Opening line:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). Job: finish the bug check of pull request 840 (branch claude/app-speed-readout-161, the hidden ?timing readout) — it is built, walked and re-walked; the code reads are next. List the live chats (ListAgents) and message any that holds this job. git fetch origin; if git worktree list shows another checkout holding the branch, release it there only if it is clean and level with origin (git -C <folder> switch --detach), otherwise stop and tell me; then git switch claude/app-speed-readout-161 and git pull --ff-only. Read HANDOFF.md — chat 481's block — and do its 'Pick up here', reading the weekly allowance first. Tell me which model does which task before starting."
- **Scorecard 2** (he asked for the latest, 19 Dec 26): `raptor-port/docs/superpowers/plans/2026-12-19-scorecard-2.md`; the next is due 26 Dec 26.
- **Rulings:** none new · **Walk:** done and re-walked · **Reads owed:** none yet · **Next chat number:** 483 (482 is the lighter download, pull request 1017, started by this chat on his ask) · **Model:** Opus 5.5 hosting (high); Astra (high) ×2 the fixes; Fable (medium) the words
- **Asked of him, not answered:** from 475 — archive chats 473 and 474 (D3351 — not without his yes).
- **Left on his PC by chats 164–167 (24 Nov):** `C:/t167r`, `C:/t164m`, `C:/t164b` — each with a `node_modules` link to unlink first; delete once 840 is live. Folders `D:/raptor-work/473/`, `474/`, `475/` (`475/draw/pre/` holds a build of `4d2dcf32c9` with a `node_modules` junction — unlink first), `481/` (`481/main/raptor-port/node_modules` is a junction too — unlink first).
<!-- /now -->
<!-- now:claude/docs-guard-light-download-482-64c7b6 -->
### CHAT 482 — the document check's lighter download (pull request 1017) — written 20 Dec 26 — verify before use
- **Where it started:** his ask to chat 481 on 19 Dec 26 to start the lighter download now; his "After u are done, merge live" the same evening.
- **Built:** GitHub's document check no longer downloads old file contents or pictures: about 13 seconds instead of 197 to 510, the whole check about 3 minutes instead of 6 to 12. It refuses a failed read instead of taking it for an absent file. Old and new gave the same answers on 41 of 41 cases, 12 of them on the final check: `raptor-port/docs/superpowers/briefs/2026-12-20-docs-guard-light-download.md`. How it works: `raptor-port/docs/gates-and-deploy.md`, "The Docs guard's time limit".
- **If the check goes red at "Check every history read" or says "Git read failed":** a download failed, not a lost record; re-run the job once.
- **Left:** in [DOCS-GUARD-SELFTEST-TIME] (the 15-minute limit, the self-test's time, four small leftovers) and [DOCS-GUARD-REQUIRED] (his click on GitHub).
- **Branch:** `claude/docs-guard-light-download-482-64c7b6`, done once 1017 is live. Nothing running.
- **Gates:** GitHub's run on the pull request, the full set.
- **Open questions for him:** none now; [DOCS-GUARD-REQUIRED] after a week.
- **Opening line:** none — nothing to continue.
- **Rulings:** D4246, a one-off, recorded and spent · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 483 · **Next free ruling:** D4247 (D4242–D4244 held) · **Model:** Opus 5.5 hosting (high); Astra built (high); Astra, Fable and Opus read (high)
<!-- /now -->
<!-- now:claude/astra-look-back-386 -->
### CHAT 480 (after 389 and 479) — the Astra look-back's records brought to `main` (pull request 975); next, pull request 840's bug check — written 19 Dec 26 — verify before use
- **Where it started:** his "Go. For job 1 & 2" (19 Dec 26): job 1 this branch, job 2 pull request 840 (the hidden `?timing` readout — its state is chat 475's block on `claude/app-speed-readout-161`).
- **Done here:** `main` brought in; the shared-input ruling renumbered D4009 → **D4239** (`main` gave D4009 to the walks-on-GitHub ruling of the same day); its D4008 kept. `main`'s newer wording kept on every line both sides changed, this branch's citations carried onto it. [ASTRA-LOOK-BACK-FAULTS] given its own priority line and brought up to date. No app file changed.
- **What the records hold:** 34 real faults in the multi-squadron batch's code, 42 failing tests kept beside them (`raptor-port/docs/superpowers/briefs/2026-12-13-c389-look-back/`). None is fixed: 13 are the batch's own ([C389-MSQ-FAULTS] on its branch), 21 the OIL, published-record and accounts groups in [ASTRA-LOOK-BACK-FAULTS].
- **The fix chats:** the briefs to use are `D:/raptor-work/425/pending-chats-444-446.md` (chat 449's block below says how to start them), not this folder's older `handoff-prompts.md`, whose numbers and builder question are overtaken (Astra builds high-risk fixes, D4070; readers by D4128).
- **Limits raised:** the OIL page 19200 → 19250 (D3601, for D4239's citations).
- **Removed here:** the blocks of chat 479 (live, pull request 1015) and chat 471 (live, pull request 978; its open residue is [PC-PLACES] and [PC-PLACES-WORDS]).
- **Open questions for him:** Q3 and Q4 of the Leave War page https://claude.ai/artifact/B17BX2ZWBjXaA9MnimRaqh (A recommended for both), which hold up the multi-squadron work; his answers go word for word into `raptor-port/docs/superpowers/briefs/2026-12-17-lw-round15-fixround4-his-answers.md` on `claude/msq-s1-guard-340`.
- **Pick up here:** pull request 840 — chat 475's block on its branch, its "Pick up here" (1) to (6). Bring `main` in first, once this branch is live (clashes on 19 Dec: the skill log, `DECISIONS.md`, `HANDOFF.md`). Then the host reproduces Astra's 12 FAILs; nothing of that is started.
- **Opening line:** "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet]. Confirm with get_session which model you are (Opus 5.5, high). First list the live chats (ListAgents) and say where you are: git branch --show-current, git status --short --untracked-files=no, level with origin/main or not. If a live chat already holds this job, message it before any heavy read. Job: finish the bug check of pull request 840 (branch claude/app-speed-readout-161, the hidden ?timing readout). git fetch origin; if git worktree list shows another checkout holding the branch, stop and tell me; otherwise git switch claude/app-speed-readout-161, git branch -u origin/claude/app-speed-readout-161, git pull --ff-only. Read chat 480's block in main's HANDOFF.md (git show origin/main:HANDOFF.md), then chat 475's block on that branch, and do its 'Pick up here', reading the weekly allowance first. Tell me which model does which task before starting."
- **Rulings:** none new (D4239 is D4009 renumbered) · **Walk:** none — no app change · **Reads owed:** none · **Next chat number:** 481; next ruling D4246, D4242–D4244 held by `claude/msq-s1-guard-340`, check every branch · **Model:** Opus 5.5 hosting; a fresh Astra read the merged records blind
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
