# Rehearsal 2 of the talon move — the run sheet ([GITHUB-SHRINK], step 0.2)

Written 7–8 Dec 26 by chat 308 (Opus, his D3421), for the plan
`raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md` at **Revision 5**; checked by a fresh
Fable on 8 Dec 26 (no blocker, seven should-fix, all folded in below — its report:
`…/briefs/2026-12-08-talon-r2-run-sheet-check-fable.md`). **It runs as two Opus chats at once, with seven narrow
Fable checks and no Sonnet (his D3422, 8 Dec 26 — §Two chats at once).** Nothing here has run. The plan says *what* rehearsal 2
proves (step 0.2 and §Rehearsal 2's table); this sheet says **in what order it runs, what each part touches, how long
it should take, which parts a fresh Fable checks before they run, and which need his word.** Where the two differ, the
plan wins and this sheet is corrected.

## The ground rules

- **Names.** `CH` = `D:/raptor-work/308` (this chat's folder; a later chat running it uses its own and says so).
  `K` = `D:/raptor-work/keep/talon`, `R` = `K/r2`, `B1` = `D:/raptor-work/github-backup-2026-12-06.git`,
  `M` = `CH/rehearsal2.git` (the mirror — in the plan's commands it stands where `talon.git` stands).
- **Nothing touches** the main folder (`C:/Users/User/projects/Raptor`), any chat's working copy, or GitHub's Raptor
  project — except two read-only things: `git ls-remote` and part 10's partial fetch of one old walk. Outside `CH` and
  `K` the rehearsal makes only one tiny made-up repository in the scratchpad (part 4's guard test) and, on his word,
  the private practice project (part 9).
- **`B1` is only ever read.** Its `origin` is the Raptor project itself, as a mirror (`mirror = true`): **never `git -C
  B1 push` and never `git -C B1 fetch` in the rehearsal** — the first would force-push the backup over GitHub's
  Raptor, the second would change the backup. Every reference of `B1` is written to `R/b1-refs-before.txt` at the
  start (`git -C B1 for-each-ref --format="%(objectname)%09%(refname)" | sort`, about 1,620 lines) and compared
  (`cmp`) after parts 6 and 12 and at the end: equal, or the rehearsal failed.
- **Every clone of `B1` other than the mirror is made with `--no-hardlinks`** (a plain copy, minutes): on Windows a
  hard-linked pack shares the backup's read-only mark, and deleting the clone's would clear it on the backup's too.
  Clones of `M` may use hard links — `M` is a throwaway.
- **Every throwaway clone is disarmed the moment it is made:** `git -C <clone> remote set-url --push origin
  DISABLED-no-push`, read back with `git -C <clone> remote -v`. A clone of `B1` would otherwise push into the backup;
  a `--mirror` clone of `M` would force-overwrite `M`; part 10's partial clone would push to GitHub's Raptor. Never
  `remote remove` on a mirror clone.
- **Every writing git command names its repository by full path** (`git -C <path> …`), never by a `cd` in an earlier
  call — a helper shell starts back in the main folder's `raptor-port` on every call. Before each part that rewrites
  or deletes, one line proves where it will act: `git -C <path> rev-parse --absolute-git-dir` prints the expected
  path under `CH`, and `git -C <path> rev-parse --is-bare-repository` the expected answer.
- Git Bash for every command (the plan's runbook head); `-c core.quotepath=false` where names print; every clone of
  the slim history `-c core.autocrlf=false`; every script's exit code read on its own, never through a pipe; output
  to a file under `R`, then read. A list a command feeds to a writing command is written to a file and read first.
- **Stop at any failed check.** A failure is written into the plan's §Rehearsal 2 table as "failed", with its
  evidence, and what was done about it — never re-run until it passes without saying so. A script a failure changes
  gets one fresh read (the plan's step 0.4) before the rehearsal re-runs it.
- **The checks lock** (`node raptor-port/scripts/gatelock.mjs take "talon-r2 — <what>"`) is taken for part 6's
  browser run and part 7's unit suites, and released the moment each ends.
- **Never `npm ci` through a link to the main folder's `node_modules`** — each checkout gets its own real install
  (the trap of 7 Dec 26: an install through a link emptied the main folder's).

## The parts, in order

| # | Part | Plan step | Touches | About | Fable checks before it runs | His word |
|---|---|---|---|---|---|---|
| 0 | Revision 5's four files into `K`, cut from the appendices and compared (the filter takes the mirror's path as its second argument, the verifier the live-branch list as its fifth); tool versions; the scanner unpacked into its own empty folder, its version read; `R/b1-refs-before.txt` | 0.1, 0.3 | `K` | 15 min | — | — (D3420 given) |
| 1 | The mirror: `git clone --mirror --no-local B1 M`, then disarmed | 0.2 | `CH` (writes); `B1` (reads) | 40 min | — | — |
| 2 | The lists: `old-heads`, an empty `stale-heads`, `live-branches` by Revision 5's 1.2 line (made at the end of 1.4), the count read; the baseline `R/day` by 1.5's line, timed; the host's hand read of its three lists | 1.2, 1.5 | `R` | 30 min + the read | — | — |
| 3 | The fixtures, in disarmed throwaway copies of `M` (`git clone --mirror M CH/fixture-*.git`), before part 4 changes `M`: the **aged branch** (a picture only its own record names, dated 1 Oct) and the **stale unmerged head** — each shown on, or kept off, the lists as the plan says; the extra-keep proofs in a copy of `extra-keep.txt` | 0.2 | `CH/fixture-*` | 45 min | **yes** — the fixture commands, before any `update-ref` or commit | — |
| 4 | **The cut and the filter.** First **the filter's guard** tried on three made-up repositories — a non-bare one under `CH`, a bare one named `CH/guard-backup-x.git`, a tiny bare one in the scratchpad — each refused with "nothing was run", its references the same before and after. Then 2.2 in `M` by its file form (below); 2.3 the list again from `M`, `cmp` with the day's list; 2.4 the filter with `M`'s full path; 2.5 the commit map and `boundary.txt` | 0.2, 2.2–2.5 | `M` (rewritten); `CH`, scratchpad | 25 min | **yes** — every line, before the first `update-ref` and again before the filter | — |
| 5 | **The checks of the slim history:** 3.1–3.3 the verifier with its five arguments, ALL PASS; the 614 `e:extra` lines of `keep-main.tsv` among V5's checked lines; its **seven negative tests** (0.2's four, and the three wrong live-branch lists — one too many, one missing, none given) on disarmed copies of `M` and of `R/final`; 3.4 by id and path, the file names taken from `ls R/final/keep-*.tsv` (1 + 110), a missing or empty file on either side a failure | 3.1–3.4 | `R/after`, throwaway copies | 45 min | **yes** — the negative tests' copies, so none is made in `M` itself | — |
| 6 | **Every page in every state (3.5):** two checkouts, `CH/old-main` (from `B1`, `--no-hardlinks`, disarmed) and `CH/new-main` (from `M`); the press-every-control script written, **read by a fresh Fable against the bar below before it runs**, timed on 10 pages first, run under the checks lock; screenshots of the 37 pages' states to `R/final/mock-pages/` and looked at; `B1`'s references compared after | 3.5 | `CH/old-main`, `CH/new-main` | 2 h to write; the run timed on 10 pages before it is estimated | **yes** — the script itself | — |
| 7 | Size (gc, count-objects) and `fsck --full`; then in both checkouts: a real `npm ci`, build, both unit suites (lock), the original's 728/0, `docsize`, the Docs guard's self-tests, the drawing-check tests; every `docs/mock/` file's id old = new | 3.6, 3.7 | `M`, the two checkouts | 1.5 h | — | — |
| 8 | The strict secrets scan of the whole slim history, the allow-list re-keyed by script through the commit map and the diff read | 3.8 | `CH/new-main` | 20 min | **yes** — the re-key script's output, before the scan is believed | — |
| 9 | **The trial push** to a new **private** project `talon-rehearsal`, added to `M` as the remote **`rehearsal`** (never `talon`): Actions off at once; `load-n` stretches under 2 GB pushed by the agent; **`main` by his one pasted line, as step 4.3 words it** (the push guard refuses any push naming `main`, whatever the remote); default branch set and read back; load branches deleted; one 50-name batch line through the push guard; the time | 4.1–4.4 | GitHub (a new private project) | 1–2 h | **yes** — before the first push: part 8 passed; `gh api repos/seejiaokai/talon-rehearsal -q .private` reads `true` and Actions reads off; `git -C M remote -v` shows only `rehearsal`; every push line names `rehearsal` and branches by name — never `--all`, `--mirror`, a pattern | **yes — before part 9 starts** (below); afterwards **his clicks** delete it |
| 10 | One old walk fetched from the archive into `CH/old-walk` by 6.2's recipe, disarmed at once: time, pictures counted | 6.2 | `CH`; reads GitHub | 10 min | — | — |
| 11 | A Write and an Edit by the agent into a throwaway clone under `CH` — allowed or refused | 6.1 | `CH` | 5 min | — | — |
| 12 | **Step 6's way back, three cases** (a change merged, one on a new branch, one on an old carried-over branch), in disarmed throwaway clones of `M` and of `B1` (`--no-hardlinks`); nothing pushed; `B1`'s references compared after | 6 | `CH/wayback/*` | 1 h | **yes** — the recovery commands, before any commit | — |
| 13 | **The old copies after the swap**, on a throwaway set under `CH/swap/` made of **made-up `git init` repositories only, never clones of `M` or `B1`** (a stand-in main folder, one copy inside it, one beside it, a stand-in second project, a new copy of the same inside name); the two renames; 7.5's `worktree repair` with the paths; all three read back | 7.1–7.5 | `CH/swap/*` only | 30 min | **yes** — every `worktree` and rename line, each proven to name only `CH/swap/` | — |
| 14 | `B1`'s references compared with `R/b1-refs-before.txt`; the plan's §Rehearsal 2 table filled in, line by line — including what was not covered (part 6's list below; the `GH013` refusal of 4.3, since a free private project has no push protection); the measured times and size into the plan's "For him"; a short report to him | — | the plan | 30 min | — | — |

**Step 2.2 in its file form** (the plan's 2.2 reads so from Revision 5's fix of 8 Dec): `git -C M for-each-ref
--format="delete %(refname)" refs/pull refs/heads/gh-pages > R/delete-refs.txt`; the file read; `git -C M
update-ref --stdin < R/delete-refs.txt`; the check `git -C M for-each-ref --format="%(refname)" | grep -v
"^refs/heads/"` prints nothing.

**In all:** about a working day one part after another, most of it waiting, part 6's run not yet measured. Parts 0–8
and 10–13 need nothing from him. The switch itself still waits for pull request 826 to be merged live and his go
(step 1.6), which needs every line of the table filled.

## Two chats at once, and the Fable checks kept narrow (his D3422, 8 Dec 26)

Two fresh **Opus** chats start together, each on its own branch from `main`; **no Sonnet** anywhere. About 5–7 hours
instead of a working day (an estimate). Where this section and the parts table's "Fable checks" column differ, this
section wins.

| | **Chat A — the practice copy's line** (`CH` = `D:/raptor-work/<A's number>`) | **Chat B — alongside** (`CH` = `D:/raptor-work/<B's number>`) |
|---|---|---|
| First | Parts 0, 1, 2, 3 | Waits until A's part 0 has saved the scripts into `K` (it reads `K/` for them, never writes there), then starts its `CH/old-main` copy from `B1` (`--no-hardlinks`, disarmed) a few minutes after A's part 1 began, so the two big copies do not start together. **Part 6's script written and proven on the old pages alone** — its counts, the planted failure in the open state on a scratch copy of `CH/old-main`, Astra's proof page |
| Meanwhile | Parts 4 and 5 | The script's Fable read; parts 10, 11, 13; part 7's old-`main` half (install, build, both unit suites under the checks lock, the original's 728/0, `docsize`, the Docs guard's self-tests, the drawing-check tests) |
| Once A's part 4 is done | Parts 8 and 12 (they need the commit map); A tells B `M` is ready | `CH/new-main` cloned from A's `M` (read only from A's folder, disarmed); part 6 run on both checkouts, both planted failures, the screenshots; part 7's new-`main` half and the `docs/mock/` ids |
| Last | Part 9 — only after part 8 passed, B's part 6 passed, and his yes; then part 14 | Writes every result, line by line, to `R/chat-b-results.md` (passed, failed or not run, with its number or evidence), tells A, and stops |

- **Only chat A writes** the plan's §Rehearsal 2 table, the run sheet and the backlog item; B writes only under its
  own `CH` and its one results file in `R`. Each keeps its own `## Now` block in `HANDOFF.md`.
- **They talk by message** (each finds the other with `ListAgents`): A when `K` is filled and when `M` is filtered; B
  when its results file is complete, or at once when a check fails. A failure in either stops both until the host who
  found it has said what it was.
- **The checks lock** is shared with every other chat on the PC: B's browser run and unit suites, and A's none (A runs
  no lock-taking step), wait their turn — never alongside.

**The Fable checks, seven, each by a new fresh Fable, each briefed with its own part's commands and rules only** —
the run sheet's ground rules, that part's row and its plan steps, never the whole plan:
1. A — parts 3, 5 and 12 together: the practice copies and every command that uses them, all written out before part
   3 runs (part 5's and part 12's commands with their paths named for after part 4; part 12's commit-map ids looked
   up by a script at run time, never typed).
2. A — part 4, before the first reference is deleted.
3. A — part 4 again, before the filter runs.
4. A — part 8, the re-keyed allow-list's diff, before the scan is believed.
5. A — part 9, before the first push.
6. B — part 6, the page script against the bar below, before it runs on the new pages.
7. B — part 13, the made-up stand-ins and every `worktree` and rename line.

(Fable's advice paired parts 12 and 13; they fall in different chats, so part 12 joins A's first check instead.) A
part that fails and is changed gets its own fresh check before it runs again.

## The risky parts, and what each Fable check is for

- **Done 8 Dec 26 — Revision 5's three departures from the scripts' read** (the wider form 4, the wider guard, the
  decode line): read by the fresh Fable that checked this sheet — each right; form 4 keeps everything Revision 4 and
  the reader's fix kept (0 lost on `main` and across the branches) and holds on the new history; the guard accepts
  the day's and the rehearsal's mirrors and refuses backup 1, the main folder, working copies, GitHub origins.
- **Part 4 — the filter rewrites history.** Started in the wrong folder it would rewrite that folder's history.
  Revision 5's filter refuses anything but a bare copy under `D:/raptor-work/` that is not a backup; part 4 proves
  that on three made-up repositories first. The check confirms the command names `M` by full path, the proof line
  was run, and 2.2's deletions name only `refs/pull/*`, `gh-pages` and the stale list (empty here).
- **Parts 3, 5, 12, 13 — throwaway copies.** The danger is acting on `M`, `B1` or a real copy instead of the
  throwaway one. The check reads each command's path against the part's folder, and each clone's disarmed push.
- **Part 6 — the page script is itself the proof.** A script that presses too little passes everything. The bar:
  - every button, tab, `select` option, radio and element with a click handler pressed one at a time, **handlers
    found as the page attaches them** (an init script wrapping `addEventListener`, or the browser's listener
    query), not only `onclick` in the markup; a handler on a container presses each child;
  - a fresh browser context for each press; every picture made to load; loaded only when `complete` and
    `naturalWidth > 0`; a state not pressable in both checkouts is a failure;
  - per page, controls found and pressed are printed for old and new — unequal counts, or a control in the old with
    no press, is a failure;
  - **two planted failures in `CH/new-main`'s working files only, never committed:** one kept picture that shows as
    a page opens is renamed, and one that shows only after a press (the Desktop state of
    `2026-10-17-allavail-common`, Astra's proof page `D:/raptor-work/303/copy3/.astra-out/page-proof/`) — the
    script must fail on both, then pass once they are put back;
  - the four pages of `pages-building-names-main.tsv` each show more than one state;
  - **said in the table as not covered:** pictures drawn by a style's `background-image`, `<video>` and `<source>`
    (V5 covers those by id where the keep list found them), and states reached only by two presses in a row.
- **Part 8 — the re-keyed allow-list.** A wrong id would let a key through or fail a real line's match; the check
  reads the old-to-new diff: same lines, only the ids changed, each id found in the commit map.
- **Part 9 — the only part that leaves the PC.** The danger is a push to the Raptor project. The guards: the
  rehearsal's remote is named `rehearsal`, added by the full `talon-rehearsal` address; the mirror has no other
  remote (the filter removed `origin`); the project reads private; the scan has passed; every push names
  `rehearsal` and a branch by name.

## What is put to him, and when

- **Before part 9, one message:** the private practice project made by the agent, about 2.4 GB pushed to it, and why
  (it measures how the first push must be split and proves the push guard lets the batches through); that **he pastes
  one line into the Terminal himself** — the push of `main`, as step 4.3 words it, with the practice project's
  remote — what he sees when it worked (`* [new branch]      main -> main`), about how long it takes, and that he is
  at the PC for it; and that he deletes the project himself afterwards (his clicks: the project's page → Settings →
  the bottom of the page → Delete this repository → type its name; he then sees his list of projects without it).
  Parts 0–8 run before it, so his yes is not waited on.
- **At the end:** the filled table in plain words — passed, failed or not run, each with its number — the measured
  size and times, and what is left before his go.

## What the run of 8 Dec 26 taught (chats 319 and 320) — for the day's own run

- **Run every script from a frozen copy** (`CH/run/`), never the file being edited: bash reads a script as it runs, so
  an edit made while a step ran in the background made it read on into the new file's end and run a fragment of
  the next step (part 4, no harm, checked).
- **A file removed in a bare copy goes through `update-index --index-info` with a mode-0 line** (or `-z` input):
  `update-index --force-remove` needs a work tree and fails in a bare one (part 12's first run).
- **A push is run by the agent as its own command,** printed by the script and run as printed: the push guard reads
  only the agent's own command line, so a push inside a script passes unseen.
- **Every line he pastes names a bare copy with `git --git-dir=<copy> …`, never `git -C <copy> …`:** his Terminal
  panel's git refuses a bare copy named with `-C` (`safe.bareRepository` is `explicit` there).
- **A read loop never uses bash's `$_`** as its variable: it is never empty, so the loop runs one turn too many.
- **A keep file of a branch with no walk pictures holds one blank line,** never 0 bytes — the "empty file" bar
  trips only on a missing file or a 0-byte one.
- **Never run a browser check alongside a unit suite,** even a short one: it made the suite time out (chat B).
- **A helper's report is taken from its transcript by script** when its own Write is refused.
