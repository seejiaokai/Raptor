# Codex's guide — how Codex reviews and builds in this repo (D1556, 2 Nov 26)

**For Codex only; never loaded by itself.** `AGENTS.md` is Codex's door and names this file; it keeps the read-first
list, what Claude gets from its hooks, the hard limits and when you stop. The three passages below stood in `AGENTS.md`
until 2 Nov 26 and were moved here whole, byte for byte, by `backlog-archive.mjs --move` (D138): who does what now,
when you review, and when you build. **Read this file before any review or build.** Paths inside them are from the repo
root.

**Who does what now.** Use How we work §Models and readers, including exceptions and stand-ins
(D4340, D4341). Codex builds only on his authority. Opus hosts. No session reviews its own work.
Keep the independent reads of important plans and guide changes (D1761, D1770). The October arrangement
remains in `raptor-port/docs/archive/codex-arrangement-2026-10-07.md`.

## When you review

- Read the brief's live sources whole. Keep other reports out (D4341).
- A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in
  data already stored is not a finding (D56).
- Give proof and a test that catches the bug before a long fix. List what is only suspected apart from the findings,
  marked so (D4856).
- Called to redesign after a Fable's redesign has failed: the order says that he said no to a simpler way (D4856), or that you were asked before that rule; if it says neither, stop and ask the chat. Then follow step 3 of
  `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md` from the redesign on (D4856). You alone redesign, a fresh Opus
  checks the design, and you build nothing.
- Read-only: change no file. Never judge your own work. A separate fresh Astra session may read an Astra build (D4341).

## Reading a commit that is not the branch head

The recipe for the exported copy the bug-check order §4 calls for, for each blind read or a read off the branch head
(7 Nov 26). A handoff or brief that names a read points here,
never a shortened copy (16 Nov 26: a copy made without step 3 refused to start). Until `[CHECK-TOOLS-HARDEN]` (g)'s
script is built, in Git Bash:

Prepare one folder per blind reader under the job's D folder. For comparisons take the patch between the
named commits and check its paths against their changes. Never include working edits.

1. **Export without the pictures**, from the repo root, into a new, empty folder at
   `D:/raptor-work/<chat>/<short name>`, never loose at the top of D (D3373; 75 copies lay there by 25 Dec 26, and
   `.claude/hooks/copy-place-guard.mjs` now refuses it) — `<copy>` names it in every step below; stop if it already holds files: `mkdir -p <copy> && git archive
   <commit> -- . ':(exclude,glob)**/*.png' ':(exclude,glob)**/*.jpg' ':(exclude,glob)**/*.gif'
   ':(exclude,glob)**/*.mp4' ':(exclude,glob)**/*.webm' | tar -x -C <copy>` — seconds; the whole tree ran past five
   minutes (19 Nov 26).
2. **Remove excluded conclusions before startup.** In the exported commit itself locate every job block in
   `HANDOFF.md`. Replace each with one line saying it was withheld. Do the same for every current or earlier
   report, evidence sheet, builder brief or summary revealing conclusions the reader must not see, including
   the reviser's account. Preserve required sources separately. Resolve any conflict with the host first.
   Verify the exclusions. Stop on a missing expected block, a remaining one or any leak. Start the brief with
   the exclusions because startup reads reach the handoff first.
3. **Make the copy a repo** — every git command here names the copy, never the checkout: `git -C <copy> init -q`,
   `git -C <copy> -c core.longpaths=true add -A`, `git -C <copy> -c core.hooksPath=/dev/null commit -qm copy`, each
   only if the one before succeeded; then `git -C <copy> rev-parse --show-toplevel` must name the copy and
   `git -C <copy> log --oneline -1` print its new commit — Codex refuses a folder that is not a repo, and the `add`
   failed silently on a long leftover name (19 Nov 26). Then tell the copy whose it is, so that its tests can go to GitHub
   (D4851): `git -C <copy> config raptor.host "<this chat's checkout>"` and `git -C <copy> config raptor.commit <the exported
   commit's whole number, 40 characters>`. That commit must be on GitHub before a test is sent. Every reader's order gives the exact send line, its copy and that commit filled in; for one that cannot push it is marked for the host to run (D4854; shipping steps, §The checks). **Every reader's order says** (D4851): "A new test or code goes under `raptor-port/src/`, is sent, and stays public: no finding,
   ruling or name in it. A patch or a report may lie at the copy's top as `.diff`, `.md` or `report.txt`; everything else of yours goes in a new folder `probe/` there, output as
   `.txt`, not `.log`. Any other file of yours, and any git leaves out, stops your tests from going to GitHub, by its name." To run the repo's scripts there, give each reader's copy its own
   `raptor-port/node_modules`, copied in whole with PowerShell, never a link (D4333; the command: `gates-and-deploy.md`,
   the four traps met running the checks by hand). Never install through any link (D4121). Start each independent reader
   as its own copy passes these checks. Keep the time spent preparing the copy.
4. **Read back the saved brief, then launch separately with its file as input.** `codex exec -m gpt-6.3-astra -c model_reasoning_effort=high
   -s read-only -C <copy> -o <report> - < "<brief-file>" > <log> 2>&1` — a walk's order is cleared first (`walk-scripts.md` §2, D4643), though nothing stops one that is not;
   the effort is `high`, or `xhigh`
   (extra) in the cases D4486 lists, never `ultra` or `max`. Set
   `model_reasoning_effort` explicitly on every Astra run because his Codex defaults to `ultra`, and name the chosen
   level in the brief or report (the agent's reading) (D4486); without `-m` his PC's default model reads
   (D3907; the Codex tool 0.177.3 or later — 0.160 refused the name); with its input open, a backgrounded run waited
   80 minutes on "Reading additional input from stdin" (20 Nov 26). About 90 seconds in, check the log has grown past
   its first lines before waiting on it. Prove each new generated-brief route once before relying on it.
   Have the reader quote identifying text from both the beginning and the end.
5. The saved report's opening says it read an exported copy, naming the revision, preparation time, exclusions
   and any exposure. The host verifies those statements before accepting the read.
6. **Delete the copies once the job is live** (D3373): this job's own, its helpers' and its app builds, never another
   chat's. Check each first. `git -C <copy> status --porcelain --ignored` lists only what can be rebuilt; a build copy
   that was never made a repo has no such list, so there `find <copy> -type f -newer <copy>/raptor-port/package.json
   -not -path '*/node_modules/*'` shows what was written since. In a git worktree, `git -C <copy> branch -r --contains
   HEAD` names a branch on `origin`. Every report and picture the job relies on is on GitHub. Move what exists only
   there (a reader's tests, logs, reports, walk pictures) to `D:/raptor-work/<chat>/`: written results are never
   deleted. Then remove each `node_modules` link by itself, `unlink <copy>/raptor-port/node_modules`, because a delete
   that goes through the link empties another folder's packages. When `find <copy> -type l` prints nothing, delete
   `<copy>`, a worktree by `git worktree remove`. Say in the closing report what went and the space freed.

## When you build — only on his word

- **Since 22 Dec 26 Opus builds (Model C, D4340); the Model B trial is over.** Astra builds only a twin build (D4124),
  a piece handed to it before that day, or on his word. Keep the rules loader (D3942), the fresh readers by risk
  (D4341) and both scenario designers (D4056, D4345). The chat keeps the bug check, records, questions to him and the
  tally: before the build starts it opens `raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` §Who
  writes what, and when. The agent's readings, for such a build: the chat's work order is his word for it; Astra builds in the
  chat's working folder, on its branch, writes no `HANDOFF.md` block and commits nothing — its last message says what
  it changed, what it checked and any read still owed; the chat reads the diff, commits and pushes. For any other
  build `AGENTS.md`'s `codex/` branch and "When you stop", and the bug check, the questions and the `OWED` line in the
  bullets below, stand as written.
- For a blind repeat, compare the order to later findings and remove hindsight. Keep original requirements
  intact. Give later cases only to the judge. For builds and fixes list allowed files, failures to reverse
  and checks by file, including type and changed-code checks. Name the host's re-walk and GitHub's checks.
  Stop and report before editing any unlisted file. The host compares all changed paths to the list before reading the diff.
- **Every work order for Astra carries its rules pages (his D3942).** The Claude chat, in Git Bash at the root of the
  job's working folder, keeps the order and its full form in its own folder under `D:\raptor-work\` (D3373) — `375-x`
  in the examples, which are a screen job's:
  1. Lists the pages: `node raptor-port/scripts/astra-rules.mjs --screen raptor-port/src/ui/interactions.ts
     raptor-port/src/ui/SchedBoard.tsx` — naming every file or folder the job will touch (a folder not yet made: a
     file that will sit in it); `--screen`, given for every screen job, adds the design rules.
  2. Searches the rulings by subject for what no area page carries — at the least, for every file the loader names as
     covered by none — and writes what applies into the order, a UTF-8 file (the agent's reading).
  3. Makes the full order and starts Astra only if it was made — the order on Astra's input, never as an argument (a
     long one passes Windows' limit). It runs the command in the background, as a build outlasts the shell's time
     limit, first moving into the job's working folder by its full path, `<folder>` below — a background command
     starts where the chat started (the trap in `AGENTS.md`):

     ```
     cd "<folder>" && mkdir -p "$(cygpath -m ~)/.raptor-gates-lock.record" && node raptor-port/scripts/astra-rules.mjs --order "D:/raptor-work/375-x/order.md" --out "D:/raptor-work/375-x/full.md" --screen --item LOOK-CLOSE-KEYS raptor-port/src/ui/interactions.ts raptor-port/src/ui/SchedBoard.tsx && preload=$(node -p "require('node:url').pathToFileURL('raptor-port/scripts/pc-browser.mjs').href") && codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -c "shell_environment_policy.set.NODE_OPTIONS='--import=$preload'" -s workspace-write --add-dir "$(cygpath -m ~)/.raptor-gates-lock.record" -C "$(pwd -W)" --json -o "D:/raptor-work/375-x/report.md" - < "D:/raptor-work/375-x/full.md" > "D:/raptor-work/375-x/log.txt" 2>&1
     ```

     The effort is `high`, or `xhigh` in the cases D4486 lists, never `ultra` or `max`.

     The `NODE_OPTIONS` above counts direct Playwright launches in Astra's commands, including older walk
     scripts. Declare the peak with `WALK_BROWSERS` for several browsers. Use `npm run pc -- ci` or
     `npm run pc -- install …` even here. A bare install goes uncounted. Builds and unit tests count themselves.
     `--add-dir` opens only the record. Walks and light jobs need no write access to the old lock.
     If counting fails they warn and run. Heavy checks go to GitHub first, and the PC refuses the ones GitHub can
     run (D4430). Astra cannot push, so it runs a single short unit test file here, a light job; several on one version, a slow
     one or a heavy check it names in its report. The host then sends them, or runs them from this copy when GitHub cannot (shipping
     steps, §The checks). That report is unsigned until the same session has read every answer (D4851), woken with the
     settings it was started with (tried 31 Dec 26; the options before `resume` hold):
     `codex exec -s <as at its start> -C "<copy>" -o "<new report>" resume -m gpt-6.3-astra -c model_reasoning_effort=<its level> <the session id in its log> - < "<answers>" > "<new log>" 2>&1`
     A build's also takes the `--add-dir …` and the `-c "shell_environment_policy…"` it was started with, both before `resume`.
     A light job waits up to 5 minutes for the PC. `PC BUSY — NOT RUN` is no result: ask again later, never in a loop.
     Keep the home folder private. A second grant on an existing lock cannot cover its removal and re-creation.

     About 90 seconds in, it checks the log has grown past its first lines; a log missing, or older than this run,
     means the loader refused — the command's own output says why. Leave out `--screen` for a job that is not screen
     work and `--item` for a job with no backlog item; `--item` adds the job's item and its look-only rows. The
     loader appends, each whole, the general how-we-work page first, then every rules page whose `paths:` match
     those files.
  4. After the build, lists what the order lacked:
     `node raptor-port/scripts/astra-rules.mjs --against "D:/raptor-work/375-x/full.md"` — every file changed since
     the order was made, committed or not, that it did not name, and the pages they bring; it exits 3 when there is
     any. Those pages, and what the chat's search of the rulings finds for each such file, go into the reader's
     brief and back to Astra, to check its build against (the agent's readings).

  The assigned readers check the rulings under D4341. A build order without its
  "The rules for this job" section: stop and say so before you change anything (the agent's reading).
- Take the assigned tasks only. Follow the independent review rules above. Two Opus reads cannot substitute for
  different required readers. Outside a twin build or a piece handed over before 22 Dec 26, name the branch and every read owed in the handoff and evidence
  sheet, including `OWED: Claude's read` when due.
- The bug-check order (`raptor-port/docs/bug-check-order.md`) is yours to run in full EXCEPT those reads: state the
  tier, the roll-call, the sizing step (§7.0), the walk of the RUNNING app with pictures, the gates, the evidence
  sheet with its `Walk:` line. In Codex only, the proportional-checks addendum applies (D499,
  `raptor-port/docs/codex-review-workflow.md`).
- "A skill" (`.claude/skills/…`) is a Claude working guide. Read one as a document where a rule points at it; never
  edit one (D70, D1761 — a change to a working guide is read by Astra and a fresh, blind Opus reader before he approves it). The skill
  observation log (`.claude/skill-observations/log.md`) is not yours to write.
- **No feature is designed until he says what it means.** Before building one, ask him — in rounds of at most four
  questions, each with your recommended answer; product choices only, the technical how is yours. Search the rulings
  first so you never ask what he has already ruled. Write a short design note under
  `raptor-port/docs/superpowers/specs/<date>-<name>.md`, linked from the backlog item; a visual change gets a
  picture first. The order of the feature batches is D495's (`OUTSTANDING.md` `[FEATURE-WISHLIST]`).

