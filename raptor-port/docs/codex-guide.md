# Codex's guide — how Codex reviews and builds in this repo (D1556, 2 Nov 26)

**For Codex only; never loaded by itself.** `AGENTS.md` is Codex's door and names this file; it keeps the read-first
list, what Claude gets from its hooks, the hard limits and when you stop. The three passages below stood in `AGENTS.md`
until 2 Nov 26 and were moved here whole, byte for byte, by `backlog-archive.mjs --move` (D138): who does what now,
when you review, and when you build. **Read this file before any review or build.** Paths inside them are from the repo
root.

**Who does what now (D67, D590, D601).** Opus 5.5, in Claude Code, plans and builds (Fable the high-risk work; it designs every walk's scenarios beside Astra and adjusts the app's words: D2440, D2441, D2443). Codex is called as the REVIEWER:
Astra reviews what Opus or Fable wrote — the standing reviewer again since D1770 (8 Nov 26), first of two where two are required
(OIL, published records, permissions, saved data, an important plan, a changed working guide); a fresh, blind Opus read of
finished code stays beside his on every code read (D790); where two are required, Sol 6.1 is the second only on his call,
otherwise the fresh, blind Opus reader (D1760, D1761); each reads independently and never reads the other's report first. **Codex BUILDS only on his word, each time.** For a build, follow his instruction for it and the
current rulings; what Codex writes, Opus 5.5 reviews, and the writer never approves its own artifact (D67). The
arrangement that ran until Monday 5 Oct 26 (D494, D496 — Codex planning and building by itself) is over; its text is
kept whole in `raptor-port/docs/archive/codex-arrangement-2026-10-07.md`.

## When you review

- Your brief names what to read; read the live files it points at, whole, and nothing of the other reader's.
- A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in
  data already stored is not a finding (D56).
- Read-only: change no file. You never review, inspect or approve an artifact your own model wrote (D67).

## Reading a commit that is not the branch head

The recipe for the exported copy the bug-check order §4 calls for, when the version under review is not the branch
head or the branch already holds another reader's report (7 Nov 26). A handoff or brief that names a read points here,
never a shortened copy (16 Nov 26: a copy made without step 3 refused to start). Until `[CHECK-TOOLS-HARDEN]` (g)'s
script is built, in Git Bash:

1. **Export without the pictures**, from the repo root, into a new, empty folder at a short absolute path outside the
   checkout — `<copy>` names it in every step below; stop if it already holds files: `mkdir -p <copy> && git archive
   <commit> -- . ':(exclude,glob)**/*.png' ':(exclude,glob)**/*.jpg' ':(exclude,glob)**/*.gif'
   ':(exclude,glob)**/*.mp4' ':(exclude,glob)**/*.webm' | tar -x -C <copy>` — seconds; the whole tree ran past five
   minutes (19 Nov 26).
2. **Take out what the reader must not see:** the branch's `HANDOFF.md` block, and any builder brief, report or
   evidence sheet of this round, each replaced in the copy by one line saying so — the start-up reads (`AGENTS.md`:
   the handoff first) reach them before the brief's "do not read" (19 Nov 26, twice); the brief's first line says so.
3. **Make the copy a repo** — every git command here names the copy, never the checkout: `git -C <copy> init -q`,
   `git -C <copy> -c core.longpaths=true add -A`, `git -C <copy> -c core.hooksPath=/dev/null commit -qm copy`, each
   only if the one before succeeded; then `git -C <copy> rev-parse --show-toplevel` must name the copy and
   `git -C <copy> log --oneline -1` print its new commit — Codex refuses a folder that is not a repo, and the `add`
   failed silently on a long leftover name (19 Nov 26). To run the repo's scripts there, junction `node_modules` with
   PowerShell (`gates-and-deploy.md`, the four traps met running the checks by hand).
4. **Start it with the model named and its input closed:** `codex exec -m gpt-6.3-astra -c model_reasoning_effort=high
   -s read-only -C <copy> -o <report> "<prompt>" < /dev/null > <log> 2>&1` — without `-m` his PC's default model reads
   (D3907; the Codex tool 0.177.3 or later — 0.160 refused the name); with its input open, a backgrounded run waited
   80 minutes on "Reading additional input from stdin" (20 Nov 26). About 90 seconds in, check the log has grown past
   its first lines before waiting on it.
5. The saved report's head says it read an exported copy, and of which commit.

## When you build — only on his word

- **The Model B trial (his D3941, 12–26 Dec 26):** Astra builds the ordinary and medium-risk jobs, a Claude chat
  running each; high-risk work stays Fable's; no trial build starts until the rules loader below is live on `main`
  (his D3942). A fresh, blind Opus reads every Astra build, Astra never its own — where a build needs two readers a
  fresh, blind Fable takes Astra's seat, and whenever its walk needs scenarios, a fresh, blind Fable and a fresh, blind
  Opus design them, each blind to the other (the agent's readings). The chat keeps the bug check, the records and the
  questions to him (as he was told), and the trial's count of the faults he finds and each job's allowance: before the
  build starts it opens `raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` §Who writes what, and
  when. The agent's readings, for a trial build only: the chat's work order is his word for it; Astra builds in the
  chat's working folder, on its branch, writes no `HANDOFF.md` block and commits nothing — its last message says what
  it changed, what it checked and any read still owed; the chat reads the diff, commits and pushes. For any other
  build `AGENTS.md`'s `codex/` branch and "When you stop", and the bug check, the questions and the `OWED` line in the
  bullets below, stand as written.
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

     The startup check catches bare installs and books direct walk launches. Use `npm run pc -- ci` or
     `npm run pc -- install …` and the walk command in `walk-scripts.md` §1 even without it. A bare install
     or direct launch in a shell without either protection can go uncounted.
     `--add-dir` opens only the record. If the sandbox refuses the old lock beside it, a light job such as
     `npm run build` or one unit file still books a light place and reports that the old lock was not held.
     Browser places and exclusive runs still need that lock until step 5. If refused, the host runs the printed
     command from this copy's `raptor-port` outside the sandbox. See `gates-and-deploy.md` for the changeover risks.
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

  The fresh Opus reader still checks the build against the rulings (the agent's reading). A build order without its
  "The rules for this job" section: stop and say so before you change anything (the agent's reading).
- For that job, take the builder's tasks. What Codex writes, Opus 5.5 reviews; the arrangement of 2–5 Oct 26 (D496)
  stays over. Keep every independent read the rules require: for high-consequence code Codex wrote, the checking order's
  §4a has Opus read it beside a fresh Codex inspector whose model did not write it. The writer never counts as a
  reader, and two Opus reads never count as two independent readers. Write every read still owed in your `HANDOFF.md`
  block and in the bug check's evidence sheet as `OWED: Claude's read`, naming the branch.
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

