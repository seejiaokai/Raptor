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
<!-- now:claude/pc-places-book-391 -->
### CHAT 468 (after 467, 464, 460, 454, 444, 440) — [PC-PLACES] step 4: findings 1 and 2 fixed in two rounds, the four-seat fix read done; next, his answer to A9 and the re-check on his PC — written 18 Dec 26, about 05:50 UTC — verify before use
- **Where it started:** chat 467's opening line: Astra builds the fixes for findings 1 and 2 from the Fable's designs (`pc-check-467/fable-cause-467.md`), then the fix read round, then the re-check on his PC (tell him before it starts). The job's story: chats 407–467 (`git log`); the plan `raptor-port/docs/superpowers/plans/2026-12-14-pc-places-ownership-plan.md`; every brief and read `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/` (this chat's in `pc-check-468/`).
- **Shipped (branch, pull request 978, not live):** round 1 `2dea7d6d75` (Astra, high: finding 1 — a refused preview gives its place back; finding 2 — after Ctrl-C `exec` and `run` wait until the browser test ports are quiet, up to 60 s; a branch rider). The fix read (four seats, D4128; D4184 (c) once): two Astra sessions, a fresh Fable, a fresh Opus, exported copies, earlier results withheld — every finding reproduced by the host outside the sandbox (`D:/raptor-work/468/repro-*.txt`; the table on the evidence sheet §The fix read round). Round 2 (Astra, high, `98f520c052`): `run`'s interrupt counts the command stopped once it has exited (the orphaned runner held its output pipes); `e2e:board`, `e2e:quick`, `e2e:leave` recognised as browser runs, a test tying `runsBrowser` to `package.json`; a refusal landing during the walk's end; the rider removed (its name differed from git's); the bound's words tell the truth; a reused process number during the wait no longer keeps a finished hold. The Fable judged the port wait the right design (no rethink).
- **Gates:** round 1 — GitHub's full run on `2dea7d6d75` green (26 checks, 4 skipped as expected). Round 2 — outside the sandbox on his PC: the six new fault tests failing on round 1's code for their reasons, then pc-fixes 329/329, the guard 78/78, pc-places 7, pc-record 29, gatelock-beat 9, gatelock-expect 41, gatelock-port 5 (`D:/raptor-work/468/after2/`); GitHub's run on the pushed commit not yet read. `pc-record.test.ts`'s same-instant tests fail now and then on both versions — filed under [PC-PLACES] (tests only).
- **Unfinished:** (1) **A9 answered** — his "A9 A" (18 Dec 26), recorded as D4236 (rule words Astra's); it was (put to him in chat 468, Astra's wording `pc-check-468/question-a9-astra-wording.md`): accept as the ninth very rare problem (recommended) or fix by a redesign — an interrupted run still going after the 60 s wait, or a command a forced stop cannot end within 2 s, leaves the PC counting itself free while it finishes. Next free ruling D4237 as last seen (D4235 is chat 466's, D4240–D4244 chat 461's — check every branch). (2) **The re-check on his PC, with his yes** (he asked to be told before it starts): the sheet's §The re-walk after the fixes — P1 once, K11 three times, K5, K6, K7, K7b, K8, K9, K10 once each, about 35–45 minutes; copies `D:/raptor-work/460/pc/A` and `B` first moved to the fix (`git -C <copy> reset --hard <sha>`, both clean, branches `pcc460-A`/`-B`) and their `raptor-port/dist` removed (P1's refused walk needs no build); P1 is `node s/step-p1.mjs` and the K steps `node s2/<script> <variant>` from `D:/raptor-work/460/pc/run` (`bash D:/raptor-work/464/go.sh <path>`; K11 is `s2/k10.mjs pair`); rename the old `run/P1` folder first; a Sonnet runner (medium), the host judging each timeline — K11 now expects the lock held until the runner's port is quiet and the queued light job only after. (3) Close the sheet: results, the `Walk:` line, the tally (D4122, D4123 — the readers' finds are in its table; tokens: builder rounds output 8.6k, 15.1k, 23.3k; Astra 1 17.4k, Astra 2 21.9k; Fable 369k; Opus 286k), a row in `docs/walk-ledger.md`, a row in the Model B tally; mark D4228 SPENT (`DECISIONS.md` step 2: only the How we work line "Of §Order of work…" and the when-needed guide's [PC-PLACES] line — told to chat 469, whose clean-up skips them). (4) The go-live check just before the merge (`D:/raptor-work/394/p4-spec.md` §The go-live check). (5) GitHub green on the last commit; his "merge live" (code and rule files). Open residue: `[PC-PLACES]`, `[PC-PLACES-WORDS]`.
- **Branch:** `claude/pc-places-book-391`, pull request 978; released here (`git switch --detach`) after this block's push. Its folder has its own packages (`npm run pc -- ci`, no link). Also open, owned by no block here: pull requests 975, 965, 884, 880, 840, 826.
- **Start and figures (D4122):** start all models 89%, Fable 62%, Codex weekly 45%; at this block all models 94%, Fable 68%, Codex 50% (2–6 other chats working).
- **Running when written:** none. **Copies on D (delete when done):** `D:/raptor-work/468/read-astra1`, `read-astra2`, `read-fable`, `read-opus`, `before` (each has a `raptor-port/node_modules` junction — `cmd /c rmdir` it first, then `rm -rf`); the older ones in chat 467's list (`D:/raptor-work/467/read-astra`, `read-opus`; `393/before`, `393/read`, `392/main`, `392/before`, `407/rc`, `raptor-port/.local/pc-check-*`).
- **The pull request CLASHES with `main` (24 commits behind at 06:10 UTC), so GitHub runs no checks on round 2 yet.** Chat 468 tried bringing `main` in and stopped for room (its merge undone by a reset to its own last commit; nothing pushed changed). The settle step (`records-merge.mjs`) settles `HANDOFF.md`; left by hand — (a) `raptor-port/scripts/docsize.mjs`, two lines: take `main`'s How we work limit line and raise it to fit the merged page (55,129 bytes then → 55150, his D3601, named to him; `D:/raptor-work/468/resolve-docsize.mjs` does it); (b) the skill log: keep `main`'s new notes in place, re-append this branch's after them, this chat's 1547 renumbered 1553 (`D:/raptor-work/468/resolve-log.mjs`); (c) then `backlog-archive.mjs --rulings --merge`, after which the document check still failed on three things (`D:/raptor-work/468/docsize-merge.txt`; the two scripts and this output also kept in `pc-check-468/` as `resolve-docsize.mjs.txt`, `resolve-log.mjs.txt`, `docsize-merge.txt`): D3603's full row needs the mark "NARROWED … BY D4232" (main's own row lacks it too), and two backlog items `main` archived, [AGENT-BROWSER-TRIAL] and [OVERNIGHT-RETRY-TRIAL], each lost a line on the way (restore from the base, never change the check) — ask the chat that took D4232 (465 or 469) first. Note `backlog-archive.mjs --rulings` (no `--merge`) puts every file back when the inventory is not clean, and leaves `DECISIONS-ARCHIVE.md` changed so `git merge --abort` refuses — reset to the branch's own commit if it must be undone.
- **Pick up here:** bring `main` in as above, push, see GitHub green on round 2; then (2) on his yes.
- **Opening line:** (given 18 Dec 26 by chat 468) "This is chat [the next free number in main's HANDOFF.md, the live chat titles and no folder D:/raptor-work/<n> yet — was 470 at 05:50 UTC]. Confirm with get_session which model you are (Opus 5.5, high). First list the live chats (ListAgents) and say where you are: git branch --show-current, git status --short --untracked-files=no, level with origin/main or not. If a live chat already holds this job, message it before any heavy read. If that shows changes you did not make, or another live chat works in this folder, do not switch branches here: run git worktree add C:/Users/User/projects/Raptor-pcp claude/pc-places-book-391 and work only there; make one write there first, and if the file tools refuse it, stop and tell me. Otherwise switch this chat to the branch claude/pc-places-book-391: git fetch origin, git switch claude/pc-places-book-391, git branch -u origin/claude/pc-places-book-391, git pull --ff-only. If the switch is refused because another checkout holds the branch, release it there only if that checkout has no uncommitted changes and is on the same commit as origin/claude/pc-places-book-391; then git -C <that folder> switch --detach and switch again; otherwise stop and tell me. If raptor-port/node_modules is missing, check it is not a link, then run npm run pc -- ci from raptor-port. Read HANDOFF.md, the claude/pc-places-book-391 block under ## Now, and do its 'Pick up here': record my answer to A9 if I have given it (else ask it), then the re-check on my PC (tell me the firm size before you start)."
- **Rulings:** 1 recorded → How we work (D4236, his "A9 A") · **Walk:** open — the re-check on his PC still to come · **Reads owed:** none (D4184 (c): no read round after round 2 unless the re-check finds a real fault) · **Next chat number:** 470 (check `main`, the live titles and `D:/raptor-work/`) · **Model:** Opus 5.5 hosting (session set to extra); Astra (high) built and fixed; readers Astra ×2, Fable, Opus (high)
<!-- /now -->
<!-- now:claude/spent-lines-469 -->
### CHAT 469 (after 465) — [SPENT-LINES-CLEANUP] step 1, pull request 1003: read by two, fix round 1 done and read clean; waits for his "merge live" — written 18 Dec 26 — verify before use
- **Where it stands:** pull request 1001 (his D4230–D4233 and both fix rounds) is live on his "merge live" (18 Dec 26). Step 1 of the clean-up (his D4232) is on `claude/spent-lines-469`, pull request 1003 (draft): the general page, the project guide and `guide-full.md`, the four always-loaded rule files and the when-needed guide's two sorting lines; D3307, D3392, D3432 spent and archived; seven general-page lines skipped while open branches change them. The whole record — scope, skipped lines, who did what, both reads, the fix round: `raptor-port/docs/superpowers/briefs/2026-12-18-spent-lines-step1-record.md`.
- **Next, in order:** (1) fix round 1 (K1–K7) is done — Astra wrote it, the host applied it, a fresh Astra read only the fix: no findings; (2) his "merge live" on 1003 (marked ready), then the four merge steps and the live check; (3) step 2, the area pages (D2024 archived there; tell chat 461, whose new Leave War lines land on that page, and re-run the line-level overlap check); (4) [AREA-PATHS-FIX] with [STALE-LINES-CHECK].
- **Open chats told** (18 Dec 26): 449, 457, 461, 462, 463, 468 (PC places), 466 (handoff trim) and the "Code quality" chat (D4235); none changes a step-1 line. Held rulings: D4235 (Code quality chat), D4240–D4244 (chat 461), D4245 (chat 462).
- **Rulings:** none new. **Walk:** none, no app change. **Skill notes:** 1547, 1551, 1552 (first written as 1548–1549, renumbered when chat 466's 1548–1550 reached main first). **Reads owed:** none. **Model:** Opus 5.5 hosting; Astra wrote every line; fresh Fable and fresh Astra read blind (D4232). **Next free:** chat 470; ruling D4236 (check every branch; D4240–D4245 held).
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
