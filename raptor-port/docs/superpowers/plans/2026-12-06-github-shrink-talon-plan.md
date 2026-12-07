# The GitHub shrink — the move to a new project, talon (his D3376, [GITHUB-SHRINK])

**Revision 2, 7 Dec 26 (a fresh Fable, folding in round 1's reads) — a second round of reads is owed before it runs.**
Written 6 Dec 26 by a fresh Fable, from the repo as it stood at `6195e0c38`; revised against `main` at `f148f9c2e`.
A plan only: nothing here has been run except the first rehearsal (6 Dec) and the read-only measurements of the keep
list (7 Dec, below). It must not run before round 2's reads (step 0.4), rehearsal 2 (step 0.2) and his go (step 1.6).

## For him — what will happen, in plain words

- **What:** a new GitHub project named **talon** is made. It holds everything the Raptor project holds — every
  version of the app, every note, every evidence sheet — except the bulk of the old walk screenshots: about 96,000 of
  the 101,000 pictures go, about 11.7 GB of 12.3 GB.
- **What stays, about 5,200 pictures:** every approved drawing and mock-up picture that a ruling, the app's code, a
  test, the drawing check, a plan, a guide or a mock-up page points to; everything in the drawing check's own
  folders; the pictures and recordings you sent yourself; and each picture an evidence sheet names one by one. The
  list is made by a script, checked twice, and shown to you — its size and what is on it — before you say go.
- **How big:** about 2 GB instead of about 10 GB (the first estimate, 1 GB, left the approved drawings out — the two
  readers caught that). The second rehearsal measures it exactly before your go.
- **The old Raptor project is not touched.** It stays on GitHub as the archive, pictures and all. An old pull
  request number (say "826") means the one in the archive; talon starts counting again from 1. An old walk's
  pictures can still be fetched from the archive when a job needs them.
- **What changes for you:** the GitHub link becomes `https://seejiaokai.github.io/talon/` (a new bookmark on your
  iPhone — and a new Home Screen icon, if you made one for the old link; your saved data comes along, the browser
  keeps it under the same site). The live app on Vercel keeps its address.
- **When:** after the multi-squadron batch is merged live, on your new account, with no other chat running. About
  half a day, most of it waiting; the second rehearsal's measured times go in here before your go.
- **What you do yourself** (each spelled out at its step, with what you will see): copy one backup file to your
  external drive; paste one line into the Terminal (the first push of `main` — the project's guard rightly stops the
  agent doing that); about six clicks in Vercel; maybe two clicks to let Vercel and Claude see the new project;
  "merge live" once; a look on your phone; and near the end close the Claude app, rename two folders and open a
  fresh chat with a line the agent gives you.
- **Four choices are yours,** asked together with your go, each with a recommendation: make the old project
  read-only; switch the old link off; whether the second person who can write to Raptor today is added to talon;
  and whether the old project's open pull requests are closed with a note pointing to talon.
- **If anything goes wrong:** until the last step the old project is still the working one, so the way back is
  "stop and carry on in Raptor". **Nothing is deleted on the day** — not the old main folder, not any chat's
  working copy, not a backup. Two weeks after you have said it is good, the agent lists what can go and deletes
  only what you agree to.

## What was found in the repo (the facts the steps rest on)

Line numbers are as read on 6 Dec 26; each is read again on the day before it is edited.

| Thing | Where | What the switch does |
|---|---|---|
| The app's build address | `raptor-port/vite.config.ts` — `base: './'` (relative) | nothing: the same build serves at any address |
| The GitHub link's address, written out | `.github/workflows/pages.yml` lines 4, 6, 125 (`--base /Raptor/`), 139, 193 (`--base "/Raptor/pr/$PR/"`), 215 | six lines to `/talon/` (step 6.2) |
| The project's name in workflows | every other use is `${{ github.repository }}` / `$REPO` (`pages.yml`, `deploy.yml`) | nothing |
| The publish script | `raptor-port/scripts/pages-publish.mjs` — takes `--remote`, names the address only in its comment (lines 3, 7); makes `gh-pages` itself if missing | comment only |
| Vercel | `vercel.json` (root; `main` only, D3355) and `raptor-port/scripts/vercel-ignore.mjs` — neither names the project; an earlier-build id it cannot find means "build" | nothing in the repo; his clicks (step 6.4) |
| Notes and scripts naming `seejiaokai/Raptor` or `/Raptor/` (searched again 7 Dec 26 on `main`) | `raptor-port/docs/shipping-steps.md` (76, 109 — the guide every merge opens), `gates-and-deploy.md` (249, 251, 257, 688), `data-schema.md` (33), `file-map.md`, `guide-full.md` (523–526), `raptor-port/CLAUDE.md` (109), `raptor-port/src/storage/dataspace.ts` (comment, 4–5), `raptor-port/scripts/handpass/live-check.mjs` (14, 33) and `bre-pages-check.mjs` (5, 6), `HANDOFF.md`, `OUTSTANDING.md` (354, 488). Left as dated stories: `deploy.yml` 173, the four `docs/mock/2026-12-01-al-look-readings/index*.html` pages, the old jobs' local-server walk scripts (`pfm-serve.mjs`, `pfm-probe.mjs`, `lw-pages-check.mjs`), archives | step 6.2 |
| The secrets scan's allow-list | `.gitleaksignore` — 21 lines begin with a commit id; every id changes in talon. A whole-history finding turns a run red only on a **manual** run; on a pull request or a push it is a warning (`secrets-scan.yml`, its header) | re-keyed from the commit map and proven by a strict whole-history scan **before** anything is pushed (step 3.8), and by the manual run after the merge (step 6.5) |
| The walk pictures | `raptor-port/docs/img/handpass/` on `main`: 101,186 picture files, 12,337 MB (`.png` 101,086, `.jpg` 68, `.webp` 32; no other picture or video kind, no upper-case ending); 394 folders at its top; about 3,700 other files there (results, notes, pages, scripts) which all stay | the pictures not on the keep list leave the history (step 2.4) |
| The pictures that must stay — **the keep list** | found by script (appendix A); measured 7 Dec 26: **5,027 on `main`, 630 MB; 5,202 paths with the six open branches**; the reasons, the counts and the checks are in §The keep list | saved, shown to him, used by the filter, proven after it (steps 1.5, 2.3, 2.4, 3.3–3.5) |
| Lean copies | `raptor-port/scripts/lean-copy.mjs` (rule: media files under `raptor-port/docs/img/handpass/`, never a path with a `/drawcheck/` or `/drawcheck-records/` folder in it); its hooks in `.claude/settings.json`; git's own two hooks live in the main folder's `.git/hooks`, put there by `install`. Its `get` reads the copy's own project, so after the switch it can fetch a kept picture and **cannot** fetch a dropped one; its note and the guide (`gates-and-deploy.md` §Lean working copies) say every old picture "stays in the main folder and on GitHub" | the note, its test and the guide corrected (step 6.2); `install` run again in the new main folder (step 7.5); fetching an old walk from the archive is step 6.2's tested recipe |
| The push guard | `.claude/hooks/push-guard.mjs` — refuses any push landing on `main`, on any remote; `--all` / `--mirror` / `--branches`; **and any branch pattern with a `*`**; it looks each named branch up on GitHub; no override | he pastes the push of `main` (step 4.3); every other branch goes by its own name, about 50 a push (step 4.4); never edited |
| The main folder's own git settings | `core.autocrlf=false`, `user.name=Claude`, `user.email=noreply@anthropic.com`, `extensions.worktreeConfig=true`, `push.default=upstream`. A fresh clone on this PC takes `core.autocrlf=true` and then fails 5 test files (first rehearsal) | every clone of talon is made with `-c core.autocrlf=false`; the new main folder gets all five, read back (step 7.2) |
| GitHub settings today (read 6 Dec 26, `gh api`; collaborators 7 Dec) | public; Pages "from a branch", `gh-pages`, root, HTTPS on; **one ruleset "main: secrets scan"** on the default branch: no deletion, no force-push, required checks `secrets scan` and `checks passed` (GitHub Actions), not strict, no bypass; no classic branch protection; secret scanning on, push protection on, 0 alerts; Actions on, all actions allowed, workflow permission read-only, may not approve reviews; **no secrets, no variables** (`CI_ON_GITHUB` unset — while public the gates run on GitHub's machines); no webhooks, no deploy keys, no tags, no releases, no issues; wiki off; all three merge kinds allowed; delete-branch-on-merge off; auto-merge off; Dependabot off; **two people can write: the owner, and a collaborator `OverFridge` (write)** | recreated by the agent through `gh api` (step 5), read back; the collaborator only on his word (steps 1.6, 5.1) |
| Size of the job (backup 1, as the readers counted it; re-counted on the day) | 11,588 commits on all references, 11,201 on the branches without `gh-pages`, 9,278 on `main` (9,290 on 7 Dec); 701 branches + `gh-pages`; 918 `refs/pull/*`; 6 open pull requests on 7 Dec (826, 840, 848, 880, 884, 917); about 20 working copies on the PC, most on a detached commit, one of them Codex's (locked) | — |

## The keep list — which pictures stay, how they are found, how it is proven (reads' rows 1, 3)

**The choice (row 1): a keep list applied at the filter, not a copy of the kept pictures to a new folder on `main`
first.** Why, in one line: moving about 5,000 pictures would mean re-pointing every line that names one — in the app's
code and tests, the drawing check's specs, the rulings and the mock-up pages — a change under `src` with its own bug
check before the switch, while the keep list changes no file at all and lets step 3 prove each picture by its id.

**The rule.** A picture or video (`.png .jpg .jpeg .gif .webp .mp4 .webm`, any letter case) under
`raptor-port/docs/img/handpass/` is **dropped from every commit unless its path is on the keep list**. Every other
file anywhere is kept. A path is on the keep list when, on `main` or on the tip of a carried-over branch, any of
these holds:

- **(a) the drawing check's folders** — any folder in its path has `drawcheck` in its name (`drawcheck`,
  `drawcheck-records`, `2026-11-05-drawcheck-cr4`, `drawcheck-fix2`…).
- **(b) it is named by a tracked file outside the walk folders.** Two kinds of naming file:
  - *a record* — a place that states what a screen must look like: the rulings (`.claude/decisions-full/`,
    `.claude/rules/`, `DECISIONS.md`, `DECISIONS-ARCHIVE.md`); the code (`raptor-port/src`, `e2e`, `probes`,
    `scripts/drawcheck`); the mock-up pages (`.html .css .md .svg` under `raptor-port/docs/mock/`); the plans and
    specs (`docs/superpowers/plans`, `specs`); the guides (every `.md` directly in `raptor-port/docs/` but the two
    inventories, every `CLAUDE.md` and `AGENTS.md`, the skills). A record keeps **a picture it names, every picture
    in a folder it names, and every picture a pattern it names matches** (`…/drawing/*.webp`, a name built in code).
  - *a story* — a place that tells what a walk did: the evidence sheets (`raptor-port/docs/handpass/`), the briefs,
    `OUTSTANDING.md`, `OUTSTANDING-ARCHIVE.md`, `HANDOFF.md`, the two inventories (`file-map.md`,
    `walk-ledger.md`), mock-up generator scripts, everything else. A story keeps **only a picture it names exactly,
    file name and all** — D3374's "the few pictures that decided something on its evidence sheet". Its mention of a
    whole walk folder keeps nothing: measured, the sheets' folder mentions alone cover 91,157 pictures, 11.2 GB —
    the shrink itself.
  - Not read at all: the walk scripts (`raptor-port/scripts/handpass/` — they make pictures, they cite none),
    `raptor-port/reference/`, the walk folders' own files, binary files.
- **(c) his own pictures** — a folder in its path is named `owner` or `his-recording`.
- **(d) a drawing's or mock-up's folder** — a folder in its path is named `draw`, `drawing`, `drawings`, `mock`,
  `mockup` or `mockups`, alone or as a word of the name (`2026-10-25-lw-drawings`, `handover-mock`,
  `drawing-fixes`). Added by the fold-in: 260 pictures, 26 MB, that only a story named (the traffic marks' approved
  `.webp` drawing among them).

**The path forms the script matches**, in each naming file's text (after undoing `%20`-style and `&amp;` codes and
turning `\` into `/`):
1. whatever follows `img/handpass/` — a full path, a path from the project's top, a `../img/handpass/…` link;
2. a walk folder's own name (`2026-11-07-pictures-round`, checked against the real folder list), alone or with a
   path after it — this catches a path built in pieces in code (`join(HP, '2026-12-01-al-look', …)`). In prose
   (anything but code and mock-up pages) a bare folder name with nothing after it is a mention of the walk and keeps
   nothing;
3. in a page or a note (`.html .css .md .svg`), every `src=`, `href=`, `poster=`, `url(…)` and `](…)` link, resolved
   from that file's own folder — the relative links of the mock-up pages.

A name ending in a picture kind that matches no file goes to a "named but absent" report (already dead today, not the
shrink's doing); a story's folder mention goes to a "story folders not kept" report. Both are saved with the list.

**Measured, read-only, 7 Dec 26** (the script of appendix A run on this PC against `origin/main` at `f148f9c2e`; 34
seconds on backup 1):

| | Pictures | Size |
|---|---|---|
| Under the walk folders on `main` | 101,186 | 12,337 MB |
| **Kept on `main`** | **5,027** | **630 MB** |
| Dropped on `main` | 96,159 | about 11.7 GB |
| Kept paths, `main` and the six open branches together (pull request 826's branch adds 175) | 5,202 | 653 MB at 826's tip |
| Every version of a kept path, all history (approximate — git names a repeated picture once) | about 5,220 | about 620 MB |

By reason on `main` (a picture can have several): the drawing check's folders 860 (827 for that reason alone,
143 MB); plans and specs 2,380; the code 1,065; a drawing's or mock-up's folder 992; the guides 626 (611 through
`ui-contracts.md`); the rulings 574; the evidence sheets, exactly named, 186; other stories, exactly named, 91; the
mock-up pages 51 (six pages: `undo-topbar.html` 34, `rally-box.html` 11, `2026-11-28-day-window-more/` 4,
`changes-window.html` 1, `2026-11-17-trk-small/page.html` 1); his own 32.

Checked against the folders the two readers named — all kept in full: `2026-10-17-till-switch` 14 of 14,
`2026-11-05-consistency-round4` 99 of 99, `2026-11-07-pictures-round` 161 of 161, `2026-10-19-standby-flies/mock` 6
of 6, `2026-12-04-traffic-marks/drawing` 5 of 5 (by rule d), `lw-postin-balance` 125 of 125, `trk-flex-legend` 19 of
19, `2026-11-06-lw-cell-combos/draw` 453 of 453, D340's home `2026-09-28-draft-pending/byitem/byitem-mockup.png`,
`2026-11-08-board-keys/walk/003-narrow-q1-proposed.png`, and `lw-whole-leave/v2-all.png` (the one picture its plan
names; the folder's other 127 are walk pictures and go). "Named but absent" on `main`: 185, of which 155 are two
evidence indexes of 4 Oct 26 naming pictures that were never committed.

**So talon comes to about 2 GB,** not 1.41 GiB: the first rehearsal's figure plus about 0.6 GB of kept pictures, which
do not compress. Rehearsal 2 measures it; `main` alone may then pass GitHub's 2 GB-a-push limit, so step 4.3's
stretch-by-stretch route is expected, not a fallback.

**Where it is saved.** The keep folder, `D:/raptor-work/keep/talon/` (never deleted without his word, D3373):
the three scripts (appendices A–C); and, from each run, `talon-keep-list.txt` (one path a line — what the filter
reads), `talon-keep-blobs.tsv` (id and path), and per branch `keep-<branch>.tsv` (id, path, every reason),
`ref-<branch>.txt`, `citing-<branch>.tsv` (how many pictures each naming file keeps),
`named-but-absent-<branch>.tsv` and `story-folders-not-kept-<branch>.tsv`. At step 6.2 the list goes into talon too,
as `raptor-port/docs/archive/talon-keep-list.txt`, beside the commit map.

**How step 3 proves it** (the verifier, appendix C; it reads the keep files made **before** the filter, so it does
not take the filter's word for what should survive):
- every line of every `keep-<branch>.tsv` — a picture's id and path — is found at that path with that id on the new
  tip of that branch (V5);
- the pictures left under the walk folders on each such new tip are exactly the keep-list paths the old tip had, by
  count (V5), and every branch's whole new tip equals its old tip with the rule applied, file for file, by kind, id
  and path (V4);
- no dropped picture is reachable anywhere in the new history, read two ways (V3);
- the keep-list script, run again on the **new** `main`, gives a `keep-main.tsv` identical to the old one, and no
  new "named but absent" line — every reason for every picture still stands (step 3.4);
- every mock-up page that shows a walk-folder picture is opened in a browser from a checkout of the new `main`, and
  no picture fails to load that loaded from the old `main` (step 3.5);
- `npm run docsize` is green on the new `main` (step 3.7) — D340's home among the homes it checks.

The verifier was tried read-only on 7 Dec 26 against backup 1 and the first rehearsal's copy: with the real keep
list it fails that copy as it must (4,848 kept pictures missing, 70 `.webp` and exact-name leftovers, 11 commits
short, `gh-pages` left in); with a list made from what that copy really holds, V3, V4 (701 branches, 7.5 million
files compared, none differing) and V5 pass, and V1 and V2 still fail as they must — two minutes a run. Its full
pass is rehearsal 2's to show.

## The runbook

Scratch folder throughout: `D:/raptor-work/<chat>/` (D3373) — `<chat>` is the running chat's own folder name, filled
in before any line is given to him. The keep folder: `K` = `D:/raptor-work/keep/talon`. `OLD` =
`https://github.com/seejiaokai/Raptor.git`, `NEW` = `https://github.com/seejiaokai/talon.git`, `B1` =
`D:/raptor-work/github-backup-2026-12-06.git`, `HP` = `raptor-port/docs/img/handpass`. Every git command that prints
file names carries `-c core.quotepath=false` or `-z` (some pictures have `✕` in their names, which git otherwise
prints quoted — the "34 files ending `png"`" of the first draft were only that). Every clone of the slim history is
made with `-c core.autocrlf=false`. Stop at any failed check; do not improvise past it.
The model: Fable, high (his rule for a risky one-off). Record his go as a ruling before step 2.

### 0 — Before the day (may be done now; nothing here touches the Raptor project or `main`)

- [ ] 0.1 **The three scripts saved** into `K` with the Write tool, character for character from appendices A–C
  (`talon-keep-list.mjs`, `talon-filter.py`, `talon-verify.mjs`). `python -c "import git_filter_repo"` succeeds
  where the run will happen (7 Dec 26: it does — Python 3.14.7, git 2.55.0.windows.5, the module in the user's
  Python packages; it is called as a module, never as `git filter-repo`, which is not on Git Bash's path).
- [ ] 0.2 **Rehearsal 2 — the exact final commands, on a copy.** `git clone --mirror --no-local B1
  D:/raptor-work/<chat>/rehearsal2.git` (after `git -C B1 fetch origin '+refs/*:refs/*'`), then steps 2.2–2.5 and
  3.1–3.8 exactly as written below, with `rehearsal2.git` in place of `talon.git` and the open pull requests'
  branches as the carried-over ones. Each line of §Rehearsal 2 is then filled in: **passed, failed or not run**,
  with its number or its evidence — an empty line is "not run", never "passed". Its extra lines, beyond step 3's:
  the drawing-check tests and the Docs guard's self-tests pass in the clone; every file under
  `raptor-port/docs/mock/` has the same id as on the old `main`; a **trial push** to a throwaway **private** project
  `talon-rehearsal` (made on his go; deleted only on his go, after its results are written down) — the time, whether
  the 2 GB limit bites on `main` and how many stretches it took, one 50-name batch line accepted by the push guard,
  and a push of an old commit to a `load-1` branch accepted; **one old walk fetched from the archive** by step
  6.2's recipe; a Write and an Edit by the agent into a separate clone outside its own working copy (allowed or
  refused — step 6.1 depends on it); the negative tests of the verifier (one kept picture removed from a scratch
  copy of the keep files' branch → V5 fails; one dropped path added to the list's complement → V3 fails).
- [ ] 0.3 The pinned secrets scanner for Windows (gitleaks 8.30.1, the version `secrets-scan.yml` pins) is on the
  PC, downloaded on his word from the project's own release page and checked against its published checksum — step
  3.8 needs it. If he would rather not, step 3.8 runs instead on GitHub in `talon-rehearsal` by the manual run, and
  on the day in talon **before** any branch but `main` is public — said to him at 1.6.
- [ ] 0.4 **The reads owed — round 2:** this revision, with rehearsal 2's results in it, is red-teamed again by
  **Astra first, then a fresh, blind Opus**, each blind to the other (D3376, how-we-work §Models and readers; about
  three rounds at most, this the second). The file is not edited mid-read. The readers are asked, beside the plan:
  is any approved drawing or deciding picture still off the keep list (they are given `keep-main.tsv`,
  `citing-main.tsv` and `story-folders-not-kept-main.tsv`), and is anything on it that should not be.
- [ ] 0.5 [WALK-PICS-TO-D] is live (D3374, D3376; pull request 917) — otherwise the next walk puts pictures straight
  back. Its `.gitignore` rule and the document check refuse a new picture under the walk folders outside the drawing
  check's; read both on `main` on the day.

### 1 — The quiet moment (the day)

- [ ] 1.1 Pull request 826 is merged live and `main`'s run is green. No other chat is running (ask him; list the
  sessions). The checks lock and the merge lock are free.
- [ ] 1.2 Every open pull request is either merged, closed on his word, or listed here as "carried over" (its
  branch goes across by itself; its pull request is re-opened in talon at step 6.6).
- [ ] 1.3 **The inventory of every copy — written to `K/copies-<date>.tsv`, one line a copy** (`git worktree list
  --porcelain` from the main folder, the main folder itself, Codex's copies under his user folder): its full path;
  its branch, or "detached"; its HEAD; whether that HEAD is on `OLD` (`git -C B1 fetch origin '+refs/*:refs/*'`
  first, then `git -C B1 branch --contains <HEAD>` names at least one branch — **asked of every copy, a detached one
  too**; `git log --branches --not --remotes` alone misses a detached commit); `git status --porcelain` (uncommitted);
  `git stash list`; and `git status --porcelain --ignored` without `node_modules/` and `dist*/` (ignored files — a
  fresh walk's pictures are ignored since [WALK-PICS-TO-D]). Then, for each finding: a commit not on `OLD` is put on
  a named branch and pushed to `OLD`; a stash that matters likewise; uncommitted work is committed by the chat that
  owns it or, with no chat, put on a branch named `rescue/<copy>` and pushed; ignored pictures, logs and reports are
  copied to `K/copies/<copy>/` and the copy's file count and total bytes compared with the source. The inventory is
  run again until it is clean. Other devices: he confirms nothing unpushed sits on another PC or a cloud chat.
  **No copy is deleted, today or at step 7** — see 7.1.
- [ ] 1.4 **Backups refreshed and proven readable.**
  Backup 1: `git -C B1 fetch origin '+refs/*:refs/*'` (no prune); `git -C B1 fsck --full` (every object read, not
  only the links between them) ends with no error; `git -C B1 for-each-ref refs/heads` equals `git ls-remote --heads
  OLD`, line for line.
  Backup 2: `git -C B1 bundle create D:/raptor-work/raptor-backup-<date>.bundle --all`; its SHA-256 written into
  `K` (`certutil -hashfile <file> SHA256`). **His step:** copy that one file (about 10 GB) to his external 2 TB drive
  — the drive that took the 7 Dec copy, so it takes a file this big — and say where it is (File Explorer: drag the
  file across; when the bar finishes, right-click the copy → Properties shows the same "Size … bytes"). Then the
  agent, with the drive still plugged in: `certutil -hashfile <the copy> SHA256` equals the one written down — a
  matching size alone does not pass this; and **a restore test from the copy on the drive**: `git clone --mirror
  <the copy> D:/raptor-work/<chat>/restore-test.git`, `git -C restore-test.git fsck --full` clean, and its
  `for-each-ref` equal to backup 1's, id for id. If the drive cannot be read from the PC, he copies the file back to
  a second place on D and the same three checks run there. His folder copy of 7 Dec on that drive stays as it is, an
  extra. No step 2 before every check here has passed.
- [ ] 1.5 **The keep list made and looked at.** `node K/talon-keep-list.mjs B1 K/day main <each carried-over
  branch>`. Read its summary against §The keep list's figures — a count far from them is explained before going on.
  Open `K/day/citing-main.tsv` (the biggest keepers) and `story-folders-not-kept-main.tsv` (what a story named and
  is not kept); check the twelve named folders of §The keep list again. The list is the host's to read, not his: he
  gets its size and its kinds in plain words at 1.6.
- [ ] 1.6 **Ask for his go, in one message** — not before every line of §Rehearsal 2 has a result and round 2's
  reads are folded in. It carries: rehearsal 2's size and times; both backups proven; the keep list in plain words
  (how many pictures stay, of what kinds, how many go); the list of working copies on the PC and that none is
  deleted today; each thing he will do, with what he will see; and **four choices, each with the recommendation**:
  (a) make the Raptor project read-only right after talon is live (recommended); (b) switch the old `/Raptor/` link
  off at the same moment (recommended); (c) whether `OverFridge`, who can write to Raptor today, is invited to talon
  (no recommendation — his to say who that is for); (d) close Raptor's carried-over pull requests with a line
  pointing to talon (recommended). Wait. His go is recorded as a ruling before step 2.

### 2 — Make the slim history (nothing leaves the PC)

- [ ] 2.1 Fresh mirror, from backup 1 as just refreshed and proven equal to `OLD` (no 10 GB download): `git clone
  --mirror --no-local B1 D:/raptor-work/<chat>/talon.git` (never the rehearsal copies — they are older than the
  batch). Record `git ls-remote --heads OLD` to `K/day/old-heads.txt` and check the mirror's heads equal it.
- [ ] 2.2 In the mirror, delete `refs/pull/*` and `refs/heads/gh-pages` (GitHub refuses the first; the second is
  old builds made for `/Raptor/`, rebuilt by the workflow): `git for-each-ref --format="delete %(refname)" refs/pull
  refs/heads/gh-pages | git update-ref --stdin`. Check: `git for-each-ref | grep -v " refs/heads/"` prints nothing.
- [ ] 2.3 The keep list made again, from the mirror itself: `node K/talon-keep-list.mjs
  D:/raptor-work/<chat>/talon.git K/final main <each carried-over branch>`. `K/final/talon-keep-list.txt` must be
  byte-identical to `K/day/talon-keep-list.txt` (`cmp`); if not, something moved since 1.5 — stop and find out what.
- [ ] 2.4 **The filter — the command rehearsal 2 ran, unchanged**, from inside the mirror:
  `cd D:/raptor-work/<chat>/talon.git && python K/talon-filter.py K/final/talon-keep-list.txt` (appendix B: drops a
  picture or video under the walk folders unless its path is on the list; `--prune-empty never --prune-degenerate
  never`, so every old commit has exactly one new commit). Its output and run time are saved to `K/final/`.
- [ ] 2.5 Keep `filter-repo/commit-map` (old id → new id): copy to `K/final/` and into the tree at step 6.2. Check
  it has no line mapping a commit to nothing (`grep -c " 0000000" commit-map` is 0).

### 3 — Check the slim history (still nothing has left the PC)

- [ ] 3.1 `node K/talon-verify.mjs B1 D:/raptor-work/<chat>/talon.git K/final` ends **ALL PASS** (about two
  minutes). V1: the same branches as `old-heads.txt` without `gh-pages`, none missing, none extra. V2: the same
  number of commits on `main`, and on all branches together, old and new.
- [ ] 3.2 V3: no dropped picture is left anywhere in the new history — 0, by the objects every reference reaches and
  by every path any commit touches.
- [ ] 3.3 V4: every branch's new tip equals its old tip with the rule applied — nothing else missing, nothing
  changed, by kind, id and path. V5: every kept picture of `main` and of each carried-over branch is at its path
  with its id, and the count of pictures left in the walk folders equals the keep-list paths the old tip had.
- [ ] 3.4 The keep-list script run on the new history: `node K/talon-keep-list.mjs D:/raptor-work/<chat>/talon.git
  K/after main <each carried-over branch>`; `K/after/keep-main.tsv` is byte-identical to `K/final/`'s, and
  `named-but-absent-main.tsv` has no line `K/final/`'s lacks; the same for each carried-over branch. By hand, the twelve named folders of §The
  keep list once more on the new `main` (`git ls-tree -r --name-only main -- <folder> | wc -l`).
- [ ] 3.5 **The mock-up pages open.** Two checkouts on D, each `git clone -c core.autocrlf=false`: the old `main`
  (from `B1`) and the new `main` (from the mirror). A short Playwright script (the repo's own browser fallback)
  opens, by `file://`, every page `K/final/citing-main.tsv` lists as a mock-up page (six on 7 Dec) in both, and
  lists each `img` that did not load and each failed request. Pass: the new list equals the old list (a picture
  already missing today is not the shrink's doing), and a screenshot of each page from the new checkout is saved to
  `K/final/mock-pages/` and looked at.
- [ ] 3.6 Size (`git gc --prune=now --aggressive`, then `git count-objects -vH`) as rehearsal 2's, within a few
  per cent; `git fsck --full` clean.
- [ ] 3.7 In the new-`main` checkout of 3.5: `npm ci`, `npm run build`, the unit tests of both projects (checks
  lock), `node reference/tfin.js` 728/0, `npm run docsize` green (the rulings' homes — D340's picture among them),
  the Docs guard's self-tests, the drawing-check tests. All as on the old `main`'s checkout.
- [ ] 3.8 **The strict secrets scan of the whole slim history, before anything is public.** In the new-`main`
  checkout (a clone carries every branch as `origin/…`, which the scan's `--all` reads): `.gitleaksignore` replaced
  by its re-keyed copy (each of the 21 commit ids looked up in the commit map — by a script, the result diffed by
  eye: same lines, new ids), then `node raptor-port/scripts/secrets-scan-selftest.mjs <gitleaks>` and `node
  raptor-port/scripts/secrets-scan.mjs history --bin <gitleaks> --event workflow_dispatch` — the manual-run mode,
  the only one in which a history finding fails. Pass: exit 0, both passes, no finding. A finding: stop; nothing is
  listed as "not a secret" without opening it as the allow-list's own header says, and a real key is changed, not
  only deleted (D1408).
- **Way back from here:** nothing has changed anywhere but the scratch folder; stop, and it waits for the sweep.

### 4 — Create talon and fill it

- [ ] 4.1 `gh repo create seejiaokai/talon --public` (empty: no README, no licence), on his go of 1.6. Then at once
  switch Actions **off** (`PUT …/actions/permissions` `enabled=false`) so nothing runs half-set-up.
- [ ] 4.2 `git -C D:/raptor-work/<chat>/talon.git remote add talon NEW`.
- [ ] 4.3 **His step — one pasted line.** If rehearsal 2 showed `main` passes GitHub's 2 GB-a-push limit (expected
  now), the agent first pushes older stretches of `main` — each a commit id it names, each under 2 GB, sizes from
  rehearsal 2 — to branches `load-1`, `load-2`… (`git push talon <new id>:refs/heads/load-1`; none lands on `main`,
  so the guard lets them through), so that his push carries only the last stretch. Then he is sent, in one message:
  *"Open the Terminal panel in the Claude app (or Windows Terminal — either works). Paste this one line and press
  Enter:* `git -C D:/raptor-work/<chat>/talon.git push talon main` *(the chat's real folder written in). A GitHub
  sign-in window may open — sign in as yourself. It takes about <rehearsal 2's time>. It worked if the last lines
  include* `* [new branch]      main -> main`*. If you see* `rejected`*,* `remote: error` *or* `GH013`*, change
  nothing — copy what it says to me."* Then the load branches are deleted (`git push talon --delete load-1 …`) and
  `gh api repos/seejiaokai/talon -q .default_branch` reads `main`. If push protection refuses the push (`GH013`),
  stop: read what it names; nothing is bypassed without his word (D1408).
- [ ] 4.4 The agent pushes every other branch **by its own name, about 50 names a push, never a pattern**: a script
  prints the push lines from `old-heads.txt` without `main` and `gh-pages` (701 names → 15 lines of the form `git -C
  …/talon.git push talon <name> <name> …`), each run as printed; the guard looks every name up, so small batches
  stay inside its time. Never `--all`, `--mirror`, `--branches`, a `*`; nothing aimed at `main`. No tags exist.
- [ ] 4.5 Check: `git ls-remote --heads NEW` equals the mirror's heads, id for id; default branch is `main`;
  `git ls-remote --heads OLD` still equals `old-heads.txt` (nobody pushed to the old project meanwhile — if they
  did, stop and redo from 1.4). `gh api repos/seejiaokai/talon -q .size` (it lags up to an hour) is about
  rehearsal 2's figure.
- **Way back:** he deletes talon (Settings → the bottom of the page → Delete this repository → type the name).
  Raptor is unchanged. Deleting talon and making it again under the same name is a clean second start, as long as
  no real work has begun there.

### 5 — GitHub settings (the agent, through `gh api`, each read back and compared with the table above)

- [ ] 5.1 Wiki off, issues and projects on, the three merge kinds, delete-branch-on-merge off, auto-merge off.
  The collaborator `OverFridge`: invited with write access only if he said so at 1.6(c); otherwise recorded here as
  "not added, his word of <date>".
- [ ] 5.2 Secret scanning and push protection on (`PATCH` `security_and_analysis`); Dependabot left off.
- [ ] 5.3 Actions: all actions allowed; workflow permission read-only; may not approve reviews. No secret or
  variable is needed — the workflows read only `github.token` and `vars.CI_ON_GITHUB` (unset on purpose).
- [ ] 5.4 The ruleset, copied from Raptor's (`gh api repos/seejiaokai/Raptor/rulesets/26267463`, posted to talon
  without its ids): default branch; no deletion; no force-push; required `secrets scan` and `checks passed` from
  GitHub Actions; not strict; no bypass. Made **after** 4.3, or it would refuse the first push. Read back through
  the API and compared field by field — that read is the proof `main` is guarded; nobody is asked to try a push.
- [ ] 5.5 His PC's runner is not registered to talon (not needed while public; if the project ever goes private he
  registers it himself, D89). *Seen 6 Dec 26: Raptor's runner "JK" shows online though D106 says it stays stopped
  while public — told to him, his call.*
- [ ] 5.6 Pages is set at step 6.3 (it needs the `gh-pages` branch to exist).

### 6 — The first change in talon proves the whole chain

- [ ] 6.1 Clone talon fresh: `git clone -c core.autocrlf=false NEW D:/raptor-work/<chat>/talon-work`, then
  `user.name`, `user.email` and `push.default upstream` set in it as in the main folder (never a working copy of the
  old project — see the top risk). Branch `claude/talon-switch`. If rehearsal 2 showed the agent's Write and Edit
  are refused outside its own working copy, he starts a fresh chat in `talon-work` with the opening line this chat
  gives him, and that chat does 6.2–6.6.
- [ ] 6.2 One change, on that branch:
  - `pages.yml`'s six lines to `/talon/`;
  - the notes and scripts of the facts table: `shipping-steps.md` (both lines — where the preview link is, and the
    "done means live" fetch), `gates-and-deploy.md`, `data-schema.md`, `file-map.md`, `guide-full.md`,
    `raptor-port/CLAUDE.md`, `dataspace.ts`'s comment, `live-check.mjs`, `bre-pages-check.mjs`, `HANDOFF.md`,
    `OUTSTANDING.md`;
  - `.gitleaksignore` as re-keyed and proven at 3.8;
  - the commit map as `raptor-port/docs/archive/talon-commit-map.txt` (about 1 MB) and the keep list as
    `raptor-port/docs/archive/talon-keep-list.txt`, with one passage in `gates-and-deploy.md` saying: ids and pull
    request numbers before the switch date are the archive's; which pictures were kept and why (the rule of §The
    keep list, in short); and **old walk pictures are only in the Raptor archive**;
  - **the lean-copy note and guide made true** (`lean-copy.mjs`'s printed note, its test, and `gates-and-deploy.md`
    §Lean working copies): `get` fetches a picture talon kept; an old walk's dropped pictures are fetched from the
    archive into the chat's folder on D, never into a talon copy, by this recipe, tested in rehearsal 2 —
    `git clone --filter=blob:none --no-checkout --depth 1 OLD D:/raptor-work/<chat>/old-walk`, then in it
    `git sparse-checkout set --no-cone "raptor-port/docs/img/handpass/<walk folder>/"` (no leading `/` — Git Bash
    rewrites one) and `git checkout main`; for a walk at an older commit, `git fetch --depth 1 origin <old id>` and
    `git checkout <old id>` instead, the old id from the evidence sheet or the commit map;
  - the records ([GITHUB-SHRINK] closed with its homes, `HANDOFF.md`).
  **Its bug-check tier is LOOK, said out loud:** `pages.yml`'s `--base` lines are not comments — they change how the
  GitHub link is built; the look is 6.3's opening of the preview link at his iPhone's and a desktop's size, with
  pictures, which gives the closing report its `Walk:` line. It touches a workflow, two scripts, a source file's
  comment and working guides (`shipping-steps.md`, `raptor-port/CLAUDE.md`): so **Astra and a fresh, blind Opus read
  it**, and it merges only on his "merge live".
- [ ] 6.3 Switch Actions on. Open pull request 1. Expect all checks green; the preview job makes `gh-pages`. **A
  green pull request does not prove the re-keyed allow-list** — a history finding only warns there: open the secrets
  scan's summary and require it to list no finding in the history (3.8 already proved it strictly). Then set Pages:
  from a branch, `gh-pages`, root, HTTPS (`POST …/pages`; if the API refuses, his clicks: Settings → Pages → Branch:
  gh-pages, / (root) → Save). Check `https://seejiaokai.github.io/talon/pr/1/` opens the app and its entry file is
  the built one; the look of 6.2, both sizes, pictures saved to the chat's folder on D.
- [ ] 6.4 **His clicks — Vercel** (on his PC, before "merge live"): Vercel → the project **raptor** → Settings →
  Git → **Disconnect** → confirm in the box that opens → **Connect Git Repository** → GitHub → **seejiaokai/talon**
  (if it is not in the list: "Adjust GitHub App Permissions" → tick talon → Save, then pick it) → Production Branch
  stays `main`. **What he sees when it worked:** Settings → Git shows `seejiaokai/talon`. The project is not
  renamed, so the live address stays. The live app keeps serving its last build meanwhile. If he uses the Claude
  GitHub app with chosen projects only, the same tick for talon at github.com → Settings → Applications.
- [ ] 6.5 His look at the preview link, then his **"merge live"**; the four merge steps of `shipping-steps.md`.
  Then, as "done means live": `main`'s run green → the "GitHub link and previews" run publishes →
  `https://seejiaokai.github.io/talon/` serves the merge → **the manual whole-history secrets scan** (`gh workflow
  run "Secrets scan" --ref main`) green → a READY Production deployment on Vercel holding the merge. **If Vercel
  refuses the build for its daily limit** (its own message says so; any other failure is chased): say plainly that
  the GitHub link is current and Vercel is behind, and keep the catch-up owed under D3356 and [VERCEL-CATCH-UP] —
  brought up to date once the limit allows, with no push to `main` and no Promote asked of him. **Right after
  `/talon/` serves,** on his choices of 1.6: (b) the old link switched off (Raptor → Settings → Pages → Unpublish),
  so the stale old app stops reading and writing the same saved data on his phone; (a) Raptor made read-only
  (Settings → Archive this repository; undone by one click), so no stray old copy can push to it; (d) Raptor's
  carried-over pull requests closed with a line naming talon — (d) before (a), a read-only project takes no comment.
  He is told to replace his iPhone bookmark, and his Home Screen icon if he has one, with the `/talon/` link.
- [ ] 6.6 Each carried-over branch: `gh pr create` in talon, its text naming the archive's pull request it
  continues. Its checks and preview start by themselves. (A preview's saved test data is named by its pull request
  number; talon's numbers will in time repeat Raptor's old ones — demo data, cleared by the next preview opened,
  D3367.)
- **Way back:** Vercel reconnected to Raptor by the same clicks; Raptor un-archived and its link published again
  if those were done; work carries on in Raptor. **Before talon is deleted on a way back, whatever exists only
  there** — pull request 1's branch, the records it changed, any later work — is saved first: `git bundle` of every
  talon branch whose tip is not in the mirror, into `K`, and each such branch's final difference carried to Raptor
  by step 7.6's method run the other way.

### 7 — The PC: the main folder onto the new history

**Never re-point an old copy** (`git remote set-url` on a copy holding the old history): its next push would upload
the pictures again. Old copies are left as they are; new ones are made from talon.

- [ ] 7.1 **No old working copy is deleted** (D3373: a chat never deletes another chat's copies; the sweep deletes
  only on his go). After the swap of 7.4 each is cut off by itself — its link points into the main folder's git
  store, where the new project has no entry for it, so git refuses to run there and nothing can be pushed from it.
  They stay, whole, with the archive main folder, for 8.2. Before 7.4: `git ls-remote --heads OLD` compared with
  `old-heads.txt` once more, and the inventory of 1.3 run again — a new commit, a changed head or a new ignored file
  since the morning goes the 7.6 route or into `K/copies/` first. The main folder's own untracked and ignored files
  worth keeping are listed (`git status --porcelain --ignored`): `.claude/settings.local.json` and anything else
  local, never `node_modules`.
- [ ] 7.2 `git clone -c core.autocrlf=false NEW C:/Users/User/projects/talon-new`; copy 7.1's kept files in; in it
  set and read back all five settings of the facts table (`core.autocrlf false`, `user.name`, `user.email`,
  `extensions.worktreeConfig true`, `push.default upstream` — the trap of 17 Oct stays guarded); `npm ci` in
  `raptor-port`; `npm run build`; `npm run docsize`; `node --test` of the hooks' tests.
- [ ] 7.3 **This chat's last writes, before the swap:** the handoff goes into talon as a notes-only pull request
  pushed from `talon-work` and merged by the notes rule (the four merge steps); the opening line for the fresh chat
  is given to him now — it names the new main folder, `HANDOFF.md`, and step 7.5 as its first job. After 7.4 this
  chat's own working copy no longer works with git (expected), and it does nothing more there.
- [ ] 7.4 **His step — the swap** (the app holds the main folder open, so the agent cannot rename it): *"1. Copy
  the opening line I just gave you. 2. Close the Claude app completely. 3. In File Explorer open*
  `C:\Users\User\projects`*. 4. Rename the folder* `Raptor` *to* `Raptor-archive-<date>`*. 5. Rename* `talon-new`
  *to* `Raptor`*. 6. Open the Claude app, start a new chat in* `Raptor` *and paste the line. If Windows says the
  folder is in use, restart the PC and do 3–6."* **The folder keeps the name Raptor** — the app's memory, the hooks'
  paths and his settings hang on that path.
- [ ] 7.5 The fresh chat, in the new main folder: `git remote -v` shows talon; the five settings read back; `node
  raptor-port/scripts/lean-copy.mjs install` (git's two hooks, per clone); its rules and hooks loaded (the start
  hook's note appears); `npm run docsize`; it makes one lean working copy and removes it. Codex makes its own copy
  from the new main folder on its next run.
- [ ] 7.6 **A commit an old copy still held and nobody pushed** (found late) — never fetched across, never by
  re-pointing. In an isolated scratch clone of talon: find the old branch's base `M` (its merge-base with the old
  `main`), look up `M`'s new id in the commit map, branch there. Then carry **the final difference**, merge
  resolutions included: for every path `git -C <archive folder> diff --name-status -z M <old tip>` lists, copy the
  old tip's file in (or remove it), **leaving out only a picture under the walk folders that is not on the keep
  list** — the same rule as the filter, never the whole walk folder; commit once, the message naming the old branch,
  its old tip id and "its commits are in the archive". Where the stretch is linear and its separate commits matter,
  `git format-patch --binary M..<old tip>` and `git am` may be used instead, the same pictures left out. Either way,
  the proof before the source is let go: the new tip's file list equals the old tip's with the rule applied — kind,
  id and path, by the verifier's V4 comparison for that one branch — and the tests of what it changed pass.
- [ ] 7.7 Other devices and cloud chats — **he says which exist**; for each, the agent gives the steps and he or a
  chat on that device runs them: the old copy is first inventoried as in 1.3 (HEAD on `OLD` or not, uncommitted,
  stash, ignored files — anything found goes the 7.6 route), then left or renamed, never re-pointed; talon is cloned
  beside it with `-c core.autocrlf=false`. The cloud environment's project list is his setting (claude.ai →
  Settings → the environment → Repositories: add talon, remove Raptor) — his clicks, on the agent's steps. His
  memory notes naming the old link (`pages-preview-is-shared`, `git-bash-mangles-vite-base`,
  `vercel-can-miss-a-merge`) corrected.
- **Way back:** he closes the app and renames the two folders back; the archive folder is the old main folder,
  whole, and every old working copy works again the moment it is back under its name.

### 8 — Success, and what stays for two weeks

- [ ] 8.1 The list, each seen, not assumed: talon's size about rehearsal 2's (GitHub's figure, read the next
  day too); every branch present (4.5); the app builds and the unit tests pass from the new main folder; pull
  request 1's checks, `main`'s run and the manual whole-history secrets scan green; the ruleset read back from the
  API, field for field (5.4); `/talon/` and `/talon/pr/<n>/` serve; **Vercel recorded as one of two: "current —
  READY from talon, holding the merge" or "catch-up still owed — refused for its daily limit on <date>",** the
  second left open under [VERCEL-CATCH-UP]; secret scanning and push protection read back as on; the fresh chat's
  checks of 7.5; one kept drawing opened from the new main folder and one old walk fetched from the archive by
  6.2's recipe.
- [ ] 8.2 Kept two weeks, then **listed to him and deleted only on his go** (D3373's sweep): the archive main
  folder; every old working copy of 1.3's list, each inventoried once more before it goes; the rehearsal copies; the
  scratch mirror and checkouts; `talon-rehearsal` on GitHub if it still exists. Kept for good: backup 2 on his
  drive, backup 1 until he says otherwise, the keep folder `K` (the commit map, the keep list and its reports, the
  copies' saved files), the Raptor project.
- [ ] 8.3 The four choices of 1.6 — (a) Raptor read-only, (b) its link off, (c) the collaborator, (d) its open pull
  requests closed with a pointer — are his, asked once at 1.6 and carried out at 5.1 and 6.5, not at the end: each
  hour the old project stays writable and its link stays up is an hour a push can be stranded there or the stale app
  can write to his phone's saved data. Each changes the archive's settings, not its contents, and is undone by a
  click.
- [ ] 8.4 The closing report: Status / Changes / Checks / Walk (the look of 6.3, its pictures) / Rulings /
  reads done and owed; `OUTSTANDING.md` item closed with its homes; a row in the walk ledger for the look.

## Risks, worst first

1. **An approved drawing or a deciding picture is dropped from talon for good** — once real work has begun there, a
   dropped picture can only come back as a new commit, never into the history. Guarded by the keep list being made
   by rule and by naming (not by the two folder names the first draft trusted), read by the host and by round 2's
   readers, proven by id after the filter (3.3–3.5) and by `docsize` (3.7); and the archive keeps every picture, so
   one found missing later is fetched and added back by 6.2's recipe. What the rule cannot see: a picture nothing
   names and no folder name marks — by D3374 that is a walk picture.
2. **An old copy pushes into talon** and brings 10 GB back (GitHub never forgets a pushed pull request). Guarded by
   step 7's rule, the swap of the main folder (which cuts every old copy off), 0.5's check, and Raptor made
   read-only. Before real work has begun in talon the cure is to delete it and make it again; after, a third project.
3. **Work stranded on the old history** — a branch, a detached commit, a stash, an ignored file or another device
   nobody listed; or a push to Raptor after the mirror was taken. Guarded by 1.3's inventory of every copy whatever
   its state, the re-checks of the old heads at 4.5 and 7.1, Raptor read-only right after 6.5, 7.6's rescue, and no
   copy deleted for two weeks.
4. **The command that runs is not the command that was rehearsed** — the first rehearsal's was not (no `.webp`,
   default pruning, 11 commits short, most checks never run). Guarded by rehearsal 2 running steps 2.2–3.8 as
   written, from the same three script files, each result recorded, and 2.4 running that command unchanged.
5. **A secret in the slim history goes public unseen**, the allow-list's ids having all changed. Guarded by 3.8's
   strict scan before anything is pushed, GitHub's push protection at 4.3, and the manual run at 6.5.
6. **Commit ids in the notes no longer resolve** (handoffs, evidence sheets). The allow-list is re-keyed; the rest
   are history, answered by the commit map and the archive. `#123` in an old commit message will in time link to
   talon's own number 123 — cosmetic, left.
7. **Evidence sheets' picture links go dead** for old walks, where the sheet named a folder rather than the
   picture. Accepted by D3374; the pictures remain in the archive and 6.2's recipe fetches them. `docsize` at 3.7
   shows whether any gate minds.
8. **The first push** — the 2 GB limit (expected now, at about 2 GB), push protection, or the guard. Each has its
   branch in step 4, and rehearsal 2 tries each on a private project first.

## The rehearsals

### Rehearsal 1 (6 Dec 26, the disk-clean-up chat) — a different command from the one that will run

It proved the route and gave the first size; **it did not rehearse step 2.4's command** (reads' row 2): no keep
list, `.webp` not dropped (32 left), default pruning (11 picture-only commits dropped — `main` 9,278 → 9,267),
`gh-pages` left in, and none of the document check, the Docs guard's self-tests, the drawing-check tests, the
id-for-id comparison, the secrets scan or the trial push was run. Its figures are kept as it wrote them:

- **Command:** a `--no-local` mirror copy of Backup 1 (`D:\raptor-work\github-backup-2026-12-06.git`) into
  `D:\raptor-work\rehearsal-talon.git`; `refs/pull/*` deleted; `python -m git_filter_repo --force --filename-callback`
  dropping every `.png .jpg .jpeg .gif .mp4 .webm` under `raptor-port/docs/img/handpass/` outside any `/drawcheck/` or
  `/drawcheck-records/` folder (the callback: return `None` for such a path, else the name), then `git gc --prune=now
  --aggressive`. The copy took about 40 minutes; the rewrite 12 seconds; the repack 11 seconds.
- **Size:** 10.14 GiB → **1.41 GiB**. 702 branches before and after; 11,191 commits; `main`'s 5,991 files under
  `raptor-port/docs/mock/` all present; 147 pictures left under the walk folders (the drawing check's); a checkout of
  `main` 2.7 GB with the main folder's tools linked in.
- **Checks on `main`:** `npm run build` green; the full unit suite 17,106 passed, 1 failed in 5 files, and the original's
  checks 726/2 — **all from line endings, not the shrink:** a fresh clone takes Git for Windows' `core.autocrlf=true`,
  while the main folder sets `false`. With `git config core.autocrlf false` and a fresh checkout the 5 files pass
  (78 tests) and the original's checks are 728/0. **So every fresh clone of talon (step 7's main folder, every
  copy) sets `core.autocrlf false` before its first checkout** — `git clone -c core.autocrlf=false …`.

### Rehearsal 2 — owed (step 0.2): every line passed, failed or not run

The commands are steps 2.2–2.5 and 3.1–3.8 as written, from the three script files in `K`. Filled in by the chat
that runs it; until then every line reads **not run**, and step 1.6 may not be asked.

| Check | Result | Number or evidence |
|---|---|---|
| The three scripts in `K` equal appendices A–C (compared by eye or `cmp` with a copy cut from this file) | not run | |
| Tool versions: Python, `git_filter_repo`, git, the shell | not run | |
| References removed before the filter (`refs/pull/*`, `gh-pages`): how many | not run | |
| The keep list: paths, MB, by reason; equal on two runs (2.3) | not run | |
| The filter's command line as typed, its run time, its output saved | not run | |
| The commit map: lines, none mapped to nothing | not run | |
| 3.1–3.3 the verifier: V1, V2, V3, V4, V5 each | not run | |
| The verifier's two negative tests fail as they must | not run | |
| 3.4 the keep-list script on the new history gives the same files; the twelve folders | not run | |
| 3.5 the mock-up pages: pages opened, pictures missing old / new | not run | |
| 3.6 size after repack (was 1.41 GiB without the kept pictures; expected about 2 GiB); `fsck --full` | not run | |
| 3.7 build; unit tests of both projects; the original's 728/0; `docsize`; Docs guard self-tests; drawing-check tests | not run | |
| Every file under `raptor-port/docs/mock/` has the old `main`'s id | not run | |
| 3.8 the strict whole-history secrets scan with the re-keyed allow-list | not run | |
| Trial push to private `talon-rehearsal`: time; did 2 GB bite on `main`; stretches needed; a 50-name batch line and a `load-1` push accepted by the guard | not run | |
| One old walk fetched from the archive to D by 6.2's recipe: time, pictures counted | not run | |
| The agent's Write and Edit into a separate clone: allowed or refused | not run | |
| `talon-rehearsal` deleted (his go) | not run | |

## Not determined when this was written

- ~~The rehearsal's command, time and resulting size~~ — rehearsal 1 above; the final command's are rehearsal 2's.
- ~~Whether the lean rule's match on file endings is case-sensitive, and 34 oddly named files ending `png"`~~ —
  settled by the Opus read: the names are git's quoted display of `✕`, ordinary `.png` files; no upper-case ending
  and no other picture kind exists under the walk folders; the filter matches any letter case all the same.
- **Whether the open backlog's folder mentions should keep their pictures.** `OUTSTANDING.md` names walk folders
  holding 2,260 pictures (235 MB) the keep list drops, because the backlog is a story, kept only for a picture it
  names exactly (15 on `main`). A look-only design choice is kept in its backlog item (D3241), so a picture such an
  item relies on by folder name would go. Round 2's readers are asked; if in doubt the host adds those folders by
  hand to the list (`K/day/extra-keep.txt`, each with its reason) — a cost of at most 0.24 GB.
- **Whether a story names an approved drawing by folder in a way rules (a)–(d) miss.** Rule (d) was added for the
  two cases found (the traffic marks' drawing, the Leave War drawings of 25 Oct); `story-folders-not-kept-main.tsv`
  (1,158 mentions) is the list a reader checks for a third.
- The filter driver (appendix B) has not been run: it is the documented way to call the tool from a file, written
  so because a callback typed into this shell loses its backslashes; rehearsal 2 is its proof. The keep-list script
  and the verifier were run read-only on 7 Dec 26 (figures above).
- Whether the agent's file tools may write into a separate clone on D (6.1) — rehearsal 2.
- Vercel's side: whether its GitHub app, and Claude's, see all his projects or chosen ones; any setting kept only
  in Vercel's dashboard. GitHub's "approve workflow runs from forks" setting (not readable here; left at default).
- Which other devices and cloud chats hold a copy (7.7) — his to say at 1.6.
- ~~Whether the main folder can be renamed while the app is open~~ — not relied on: 7.4 is his step, app closed.
- ~~Whether anything already refuses a new walk picture being committed (0.4).~~ — answered by [WALK-PICS-TO-D]
  (chat 303, branch `claude/walk-pics-to-d-303`, pull request 917, not yet live): `.gitignore` and the document check.

## Appendix A — `talon-keep-list.mjs` (run read-only on 7 Dec 26; the figures of §The keep list are its output)

```js
// talon-keep-list.mjs — read-only: it reads git objects and writes only into <out-dir>.
// Usage: node talon-keep-list.mjs <repo> <out-dir> <ref> [<ref>…]
// For each ref it lists every picture under the walk folders and decides which are KEPT, and why.
import { spawnSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
import { posix } from 'node:path'

const [repo, outDir, ...refs] = process.argv.slice(2)
const HP = 'raptor-port/docs/img/handpass/'
const MEDIA = /\.(png|jpe?g|gif|webp|mp4|webm)$/i
const BINARY = /\.(png|jpe?g|gif|webp|mp4|webm|ico|pdf|woff2?|ttf|otf|zip|xlsx|pptx|docx|bundle)$/i
const git = (args, input) => {
  const r = spawnSync('git', ['-C', repo, '-c', 'core.quotepath=false', ...args], { input, maxBuffer: 2 ** 31 - 1 })
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr)
  return r.stdout
}
// Who may name a kept picture. First match wins. RECORD = a place that states what a screen must look like:
// a file, a folder or a pattern it names is kept. STORY = a place that tells what a walk did: only a picture it
// names exactly, file name and all, is kept. null = not read (the walk scripts make pictures, they cite none).
const CLASSES = [
  [null, p => p.startsWith(HP) || p.startsWith('raptor-port/scripts/handpass/') || p.startsWith('raptor-port/reference/')],
  ['rulings', 'RECORD', p => /^\.claude\/(decisions-full|rules)\//.test(p) || /^DECISIONS(-ARCHIVE)?\.md$/.test(p)],
  ['mock-page', 'RECORD', p => p.startsWith('raptor-port/docs/mock/') && /\.(html?|css|md|svg)$/i.test(p)],
  ['code', 'RECORD', p => /^raptor-port\/(src|e2e|probes|scripts\/drawcheck)\//.test(p)],
  ['plans', 'RECORD', p => /^raptor-port\/docs\/superpowers\/(plans|specs)\//.test(p)],
  ['inventory', 'STORY', p => /^raptor-port\/docs\/(file-map|walk-ledger)\.md$/.test(p)],
  ['guides', 'RECORD', p => /^raptor-port\/docs\/[^/]+\.md$/.test(p) || /(^|\/)(CLAUDE|AGENTS)\.md$/.test(p) || /^\.claude\/(skills|agents)\//.test(p)],
  ['sheets', 'STORY', p => p.startsWith('raptor-port/docs/handpass/')],
  ['other', 'STORY', () => true],
]
const classOf = p => { const c = CLASSES.find(c => c[c.length - 1](p)); return c[0] ? { cls: c[0], tier: c[1] } : null }
const CODE = new Set(['code', 'mock-page'])

const keepAll = new Map() // path -> Set(blob)
const summary = {}
mkdirSync(outDir, { recursive: true })
for (const ref of refs) {
  const tree = git(['ls-tree', '-r', '-z', '-l', ref]).toString('utf8').split('\0').filter(Boolean).map(l => {
    const [meta, path] = l.split('\t'); const [, , blob, size] = meta.split(/\s+/); return { path, blob, size: +size || 0 }
  })
  const media = tree.filter(f => f.path.startsWith(HP) && MEDIA.test(f.path))
  const rel = new Map(media.map(f => [f.path.slice(HP.length), f]))
  const dirs = new Set(); const tops = new Set()
  for (const r of rel.keys()) { const s = r.split('/'); for (let i = 1; i < s.length; i++) dirs.add(s.slice(0, i).join('/')) }
  // the walk folders' names, from every file there (a folder keeps its notes and results when its pictures go)
  for (const f of tree) if (f.path.startsWith(HP) && f.path.indexOf('/', HP.length) > 0) tops.add(f.path.slice(HP.length).split('/')[0])
  const why = new Map() // rel -> Set(reason)
  const perFile = new Map(); let cur = ''
  const add = (r, reason) => {
    if (!why.has(r)) why.set(r, new Set()); why.get(r).add(reason)
    if (cur) { const k = reason + '\t' + cur; if (!perFile.has(k)) perFile.set(k, new Set()); perFile.get(k).add(r) }
  }
  // (a) the drawing check's folders, (c) his own pictures — by folder name, anywhere in the path
  for (const r of rel.keys()) {
    const segs = r.split('/').slice(0, -1)
    if (segs.some(s => s.toLowerCase().includes('drawcheck'))) add(r, 'a:drawcheck-folder')
    if (segs.some(s => s === 'owner' || s === 'his-recording')) add(r, 'c:his-own')
    // (d) a folder named as a drawing or a mock-up: draw, drawing(s), mock, mockup(s), alone or as a word of the name
    if (segs.some(s => /(^|-)(draw|drawings?|mock(up)?s?)(-|$)/i.test(s))) add(r, 'd:drawing-folder')
  }
  // (b) named by a file outside the walk folders
  const cites = tree.filter(f => !BINARY.test(f.path) && classOf(f.path))
  const out = git(['cat-file', '--batch'], cites.map(f => f.blob).join('\n') + '\n')
  let off = 0; const absent = new Set(); const skipped = new Map()
  const resolveTok = (tok, c, from, bare) => {
    tok = tok.replace(/[.,:;)\]]+$/, '').replace(/\/+$/, '')
    if (!tok) return
    if (rel.has(tok)) return add(tok, `b:${c.cls}:file`)
    const fixed = tok.split(/[*$]|\{/)[0]
    const isDir = dirs.has(tok), isPattern = fixed !== tok && fixed.includes('/')
    if (isDir || isPattern) {
      // a walk's bare folder name in prose (no "handpass/" before it, nothing after it) mentions the walk, not a picture
      if (isDir && bare && !CODE.has(c.cls) && !tok.includes('/')) return
      const hit = [...rel.keys()].filter(r => isDir ? r.startsWith(tok + '/') : r.startsWith(fixed))
      if (c.tier === 'RECORD') return hit.forEach(r => add(r, `b:${c.cls}:${isDir ? 'folder' : 'pattern'}`))
      if (hit.length) skipped.set(`${from}\t${tok}`, hit.length)
      return
    }
    if (MEDIA.test(tok)) absent.add(`${from}\t${tok}`)
  }
  for (const f of cites) {
    const nl = out.indexOf(10, off); const size = +out.subarray(off, nl).toString().split(' ')[2]
    let text = out.subarray(nl + 1, nl + 1 + size).toString('utf8'); off = nl + 1 + size + 1
    const c = classOf(f.path); cur = f.path
    text = text.replace(/%[0-9A-Fa-f]{2}/g, m => { try { return decodeURIComponent(m) } catch { return m } })
    text = text.replace(/&amp;/g, '&').replace(/\\+(?=[A-Za-z0-9_.-])/g, '/')
    // form 1: whatever follows "img/handpass/" — a full path, a path from the project's top, a "../img/handpass/…" link
    for (const m of text.matchAll(/img\/handpass\/([^\s"'`<>|\\]+)/g)) resolveTok(m[1], c, f.path, false)
    // form 2: a walk folder's own name, alone or with a path after it (a path built in pieces, a short mention)
    for (const m of text.matchAll(/(?<![A-Za-z0-9_/.-])((?:20\d\d-\d\d-\d\d-|drawcheck)[A-Za-z0-9._-]*)((?:\/[^\s"'`<>|\\,]+)?)/g)) {
      if (tops.has(m[1])) resolveTok(m[1] + m[2], c, f.path, true)
    }
    // form 3: a relative link in a page or a note, resolved from that file's own folder
    if (/\.(html?|css|md|svg)$/i.test(f.path)) {
      for (const m of text.matchAll(/(?:src|href|poster)\s*=\s*["']([^"'#?]+)|url\(\s*["']?([^"')#?]+)|\]\(([^)\s#?]+)/g)) {
        const link = m[1] || m[2] || m[3]
        if (/^[a-z]+:|^\//i.test(link)) continue
        const abs = posix.normalize(posix.join(posix.dirname(f.path), link))
        if (abs.startsWith(HP)) resolveTok(abs.slice(HP.length), c, f.path, false)
      }
    }
  }
  cur = ''
  const kept = [...why.keys()].sort()
  const safe = ref.replace(/[^A-Za-z0-9._-]/g, '_')
  const mb = n => +(n / 1048576).toFixed(1)
  writeFileSync(`${outDir}/keep-${safe}.tsv`, kept.map(r => `${rel.get(r).blob}\t${HP}${r}\t${[...why.get(r)].sort().join(',')}`).join('\n') + '\n')
  writeFileSync(`${outDir}/ref-${safe}.txt`, ref + '\n')
  writeFileSync(`${outDir}/citing-${safe}.tsv`, [...perFile].map(([k, v]) => `${v.size}\t${k}`).join('\n') + '\n')
  writeFileSync(`${outDir}/named-but-absent-${safe}.tsv`, [...absent].sort().join('\n') + '\n')
  writeFileSync(`${outDir}/story-folders-not-kept-${safe}.tsv`, [...skipped].map(([k, n]) => `${n}\t${k}`).join('\n') + '\n')
  const by = {}; const only = {}; let bytes = 0
  for (const r of kept) {
    bytes += rel.get(r).size
    const cs = new Set([...why.get(r)].map(w => w.split(':').slice(0, 2).join(':')))
    for (const k of cs) by[k] = (by[k] || 0) + 1
    if (cs.size === 1) { const k = [...cs][0]; only[k] = only[k] || { n: 0, b: 0 }; only[k].n++; only[k].b += rel.get(r).size }
  }
  summary[ref] = { pictures: media.length, picturesMB: mb(media.reduce((s, f) => s + f.size, 0)), kept: kept.length, keptMB: mb(bytes), dropped: media.length - kept.length, keptBy: by,
    keptOnlyBy: Object.fromEntries(Object.entries(only).map(([k, v]) => [k, `${v.n} / ${mb(v.b)} MB`])), namedButAbsent: absent.size, storyFoldersNotKept: skipped.size }
  for (const r of kept) { const p = HP + r; if (!keepAll.has(p)) keepAll.set(p, new Set()); keepAll.get(p).add(rel.get(r).blob) }
}
writeFileSync(`${outDir}/talon-keep-list.txt`, [...keepAll.keys()].sort().join('\n') + '\n')
writeFileSync(`${outDir}/talon-keep-blobs.tsv`, [...keepAll].sort().flatMap(([p, bs]) => [...bs].map(b => `${b}\t${p}`)).join('\n') + '\n')
console.log(JSON.stringify({ keepListPaths: keepAll.size, summary }, null, 1))
```

## Appendix B — `talon-filter.py` (not yet run — rehearsal 2 is its proof; its options were checked to parse)

```python
# talon-filter.py — run from INSIDE the mirror: python <this file> <talon-keep-list.txt>
# Drops every picture or video under the walk folders whose path is not on the keep list; keeps every commit.
import re
import sys
import git_filter_repo as fr

KEEP = set(open(sys.argv[1], 'rb').read().split(b'\n')) - {b''}
HP = b'raptor-port/docs/img/handpass/'
MEDIA = re.compile(rb'\.(png|jpe?g|gif|webp|mp4|webm)$', re.I)
if len(KEEP) < 1000 or any(b'\r' in p or not p.startswith(HP) for p in KEEP):
    sys.exit('the keep list looks wrong (too short, a CR in it, or a path outside the walk folders) - nothing was run')


def name(path):
    return None if path.startswith(HP) and MEDIA.search(path) and path not in KEEP else path


args = fr.FilteringOptions.parse_args(['--force', '--prune-empty', 'never', '--prune-degenerate', 'never'])
fr.RepoFilter(args, filename_callback=name).run()
```

## Appendix C — `talon-verify.mjs` (tried read-only on 7 Dec 26 against backup 1 and rehearsal 1's copy)

```js
// talon-verify.mjs — read-only. Proves the slim history against the old one and the keep list.
// Usage: node talon-verify.mjs <old.git> <new.git> <keep-dir>
//   <keep-dir> holds talon-keep-list.txt and the keep-<ref>.tsv files talon-keep-list.mjs wrote from the OLD history.
// Exit 0 only when every check passes; each check prints PASS or FAIL with its numbers.
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'

const [OLD, NEW, keepDir] = process.argv.slice(2)
const HP = 'raptor-port/docs/img/handpass/'
const MEDIA = /\.(png|jpe?g|gif|webp|mp4|webm)$/i
const git = (repo, args, input) => {
  const r = spawnSync('git', ['-C', repo, '-c', 'core.quotepath=false', ...args], { input, maxBuffer: 2 ** 31 - 1 })
  if (r.status !== 0) throw new Error(`git -C ${repo} ${args.join(' ')}: ${r.stderr}`)
  return r.stdout.toString('utf8')
}
const keep = new Set(readFileSync(`${keepDir}/talon-keep-list.txt`, 'utf8').split('\n').filter(Boolean))
const dropped = p => p.startsWith(HP) && MEDIA.test(p) && !keep.has(p)
const heads = repo => new Map(git(repo, ['for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads']).split('\n').filter(Boolean).map(l => l.split(' ')))
const tree = (repo, id) => git(repo, ['ls-tree', '-r', '-z', id]).split('\0').filter(Boolean)
let bad = 0
const say = (ok, name, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} — ${detail}`) }

// V1 the same branches (the old published-builds branch aside)
const oh = heads(OLD); oh.delete('gh-pages'); const nh = heads(NEW)
const missing = [...oh.keys()].filter(b => !nh.has(b)), extra = [...nh.keys()].filter(b => !oh.has(b))
say(!missing.length && !extra.length, 'V1 branches', `${oh.size} old, ${nh.size} new, ${missing.length} missing, ${extra.length} extra ${[...missing, ...extra].slice(0, 5).join(' ')}`)

// V2 the same number of commits — on main, and on all branches together
const count = (repo, ids) => +git(repo, ['rev-list', '--count', '--stdin'], ids.join('\n') + '\n')
const cm = [count(OLD, [oh.get('main')]), count(NEW, [nh.get('main')])], ca = [count(OLD, [...oh.values()]), count(NEW, [...nh.values()])]
say(cm[0] === cm[1] && ca[0] === ca[1], 'V2 commits', `main ${cm[0]} old / ${cm[1]} new; all branches ${ca[0]} old / ${ca[1]} new`)

// V3 no dropped picture anywhere in the new history — by the objects every ref reaches, and by every path any commit touched
const objPaths = git(NEW, ['rev-list', '--objects', '--all']).split('\n').map(l => l.slice(l.indexOf(' ') + 1))
const logPaths = git(NEW, ['log', '--all', '-m', '--format=', '--name-only', '-z', '--', HP]).split('\0').map(s => s.replace(/^\n+/, ''))
const left = new Set([...objPaths, ...logPaths].filter(dropped))
say(left.size === 0, 'V3 nothing dropped is left', `${left.size} dropped pictures still in the new history ${[...left].slice(0, 3).join(' ')}`)

// V4 every branch's tip: the old tip's files with the rule applied == the new tip's files (mode, kind, id, path)
let v4bad = [], files = 0
for (const [b, oid] of oh) {
  if (!nh.has(b)) continue
  const want = tree(OLD, oid).filter(l => !dropped(l.slice(l.indexOf('\t') + 1))), got = tree(NEW, nh.get(b))
  files += got.length
  if (want.length !== got.length || want.some((l, i) => l !== got[i])) v4bad.push(b)
}
say(v4bad.length === 0, 'V4 every branch tip', `${oh.size} branches, ${files} files compared, ${v4bad.length} differ ${v4bad.slice(0, 5).join(' ')}`)

// V5 the keep list itself, read from the files made BEFORE the filter: every kept picture is at its path with its id
let v5n = 0, v5bad = []
for (const f of readdirSync(keepDir).filter(f => /^keep-.*\.tsv$/.test(f))) {
  const rows = readFileSync(`${keepDir}/${f}`, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'))
  const ref = readFileSync(`${keepDir}/${f.replace(/^keep-/, 'ref-').replace(/\.tsv$/, '.txt')}`, 'utf8').trim() // the branch that file was made from
  const at = new Map(tree(NEW, nh.get(ref)).map(l => { const [meta, p] = l.split('\t'); return [p, meta.split(' ')[2]] }))
  for (const [blob, path] of rows) { v5n++; if (at.get(path) !== blob) v5bad.push(`${ref}:${path}`) }
  const pics = [...at.keys()].filter(p => p.startsWith(HP) && MEDIA.test(p)).length
  const oldPics = tree(OLD, oh.get(ref)).map(l => l.slice(l.indexOf('\t') + 1)).filter(p => keep.has(p)).length
  say(pics === oldPics, `V5 pictures on ${ref}`, `${pics} pictures in the walk folders on the new tip; ${oldPics} keep-list paths on the old tip; ${rows.length} kept for this branch's own reasons`)
}
say(v5bad.length === 0, 'V5 kept pictures', `${v5n} checked by path and id, ${v5bad.length} missing or changed ${v5bad.slice(0, 3).join(' ')}`)

console.log(bad ? `\n${bad} CHECK(S) FAILED — stop` : '\nALL PASS')
process.exit(bad ? 1 : 0)
```

## The reads of 7 Dec 26 — step 0.3, round 1 (chat 303)

Astra (`gpt-6-astra`, on an exported copy of `915e5be79`) and a fresh, blind Opus, each blind to the other, briefed
alike (`raptor-port/docs/superpowers/briefs/2026-12-07-talon-plan-read-brief.md`); their reports whole beside it
(`…-talon-plan-read-astra.md`, `…-talon-plan-read-opus.md`). **Both: revise before running.** The host checked each
finding against the project before it counts. **Not yet folded into the steps above** — the next step is that fold-in,
then a second round (about three at most).

| # | Finding (A = Astra, O = Opus) | Host's check | Disposition |
|---|---|---|---|
| 1 | A1, O1 — the filter drops approved drawings and deciding pictures: drawings of record cited by contracts, code, rulings and drawing-check specs, pictures shown by approved mock-up pages, the drawing check's own `<date>-drawcheck-<x>` folders, his own pictures (`owner/`, `his-recording/`) | Confirmed: 273 pictures in four cited folders (`2026-10-17-till-switch`, `2026-11-05-consistency-round4`, `2026-11-07-pictures-round`, `2026-10-19-standby-flies/mock`); 713 in drawing-check folders not named exactly `drawcheck`; 6 mock-up pages showing 41 walk-folder pictures | Blocker. A keep list made by script (paths named by any tracked non-picture file outside the walk folders, rulings rows included; any folder whose name contains `drawcheck`; `owner/`, `his-recording/`), put to him at 1.5; step 3 checks every kept path's blob and that each mock-up page opens with no missing picture. The walk change's reader (Opus) adds: copy each to `docs/handpass/kept/` on `main` first and point its citing line there — the fold-in chooses |
| 2 | A7, O2 — the rehearsal's recorded command is not the runbook's (`.webp` left out; default pruning dropped 11 commits); most of 0.1's checks never ran | Confirmed against the rehearsal section | Blocker. Re-rehearse the exact final command (keep list, both prune flags), pasted verbatim; every 0.1 check recorded pass / fail / not run |
| 3 | O3 — D340's full row names a walk-folder picture as its home, so the document check goes red on talon | Confirmed (`2026-09-28-draft-pending/byitem/byitem-mockup.png`) | Should-fix: covered by 1's keep list (rulings rows); `npm run docsize` on the new `main` in 3.5 |
| 4 | A2, O5 — the checks before deleting copies miss work on a detached commit and ignored files (walk pictures now ignored); 7.1 deletes other chats' copies, against D3373 | Confirmed: most of the PC's working copies sit on detached commits | Should-fix: per copy, HEAD checked against OLD whatever its state; `--ignored` inventory copied to a keep folder; the list of copies put to him at 1.5 |
| 5 | A4 — a pull request's green run does not prove the re-keyed secrets list: history findings only warn there | Confirmed (`secrets-scan.yml`, its header) | Should-fix: a strict whole-history scan of the candidate before step 4, and the manual run after merge |
| 6 | A5 — the backup checks read no file contents; a byte count is not a checksum | Confirmed in principle | Should-fix: full `fsck` of backup 1, a restore test of backup 2, its SHA-256 at its place |
| 7 | A6 — step 7.6's rescue drops the whole walk folder (sheets' records, drawings) and `format-patch` loses merge resolutions | Confirmed (the plan's text) | Should-fix: the rescue uses 1's keep list and keeps merge resolutions |
| 8 | A8 — `lean-copy.mjs get` cannot fetch an old picture after the switch | Confirmed (talon holds none) | Should-fix: the guide and note say old pictures are the archive's; a tested way to fetch one walk from it to D |
| 9 | A9 — a Vercel daily-limit refusal is a catch-up still owed (D3356, [VERCEL-CATCH-UP]), not "left" | Confirmed (`shipping.md`) | Should-fix |
| 10 | O4 — `shipping-steps.md` (two lines), `scripts/handpass/live-check.mjs` and `bre-pages-check.mjs` name `/Raptor/` | Confirmed (`shipping-steps.md`) | Should-fix: into 6.2 |
| 11 | O9 — the push guard refuses any refspec with `*` | Confirmed (`push-guard.mjs`) | Should-fix: explicit names in batches |
| 12 | O11 — a second collaborator has write access, not in the table | Confirmed | Should-fix: his word whether talon needs it |
| 13 | O6, O7, O8, O10, O12–O16 — clone settings beyond line endings; OLD's heads checked once; this chat's own copy breaks at the swap; his steps not spelled out enough; 6.2's tier LOOK; the `png"` names are git's quoting; commit counts; unpublish `/Raptor/` sooner; clone from backup 1 | Read; not each re-run | Should-fix or note, as each reader rated it |
| 14 | A3 — a push made with the workflow's own token does not rebuild GitHub's link | **Rejected:** GitHub's own record shows the link rebuilt by such pushes, five times on 5–7 Dec 26, the last for pull request 917 | None |

His Backup 2 (7 Dec 26): he copied `D:\raptor-work\github-backup-2026-12-06.git` to his 2 TB drive (`E:\New folder\raptor-work\`);
the host compared it with Backup 1 — the same 1,620 references, id for id, the same 241,465 objects, 10.14 GiB — and
`git fsck --connectivity-only` passed. Finding 6's fuller check, and a refresh after the batch, are still owed on the day.

**Folded into the plan — revision 2, 7 Dec 26 (a fresh Fable); one line a row:**

- Row 1 — a keep list at the filter (chosen over copying to a kept folder; why: §The keep list, its first lines): §The keep list, appendices A–C, steps 0.1, 1.5, 2.3, 2.4, 3.3–3.5, "For him", the facts table, risk 1.
- Row 2 — step 0.2 and §The rehearsals (rehearsal 1 marked as a different command; rehearsal 2's table, every line "not run" until filled); step 2.4 runs that command unchanged; step 1.6 waits for every line; risk 4.
- Row 3 — the rulings are a naming source of the keep list (D340's picture measured kept); `npm run docsize` in step 3.7.
- Row 4 — step 1.3 (every copy inventoried whatever its state, ignored files saved), step 7.1 (no copy deleted; re-checked before the swap), step 8.2 (deleted only on his go), "For him", risk 3.
- Row 5 — step 3.8 (the strict whole-history scan before anything is pushed), step 6.3 (a green pull request is not the proof), step 6.5 (the manual run after the merge), the facts table, risk 5.
- Row 6 — step 1.4 (`fsck --full`, the checksum at its place, a restore test from the copy on his drive).
- Row 7 — step 7.6 (the keep-list rule, the final difference with merge resolutions, proven before the source goes); step 6's way back.
- Row 8 — step 6.2 (the lean-copy note, its test and the guide; the archive recipe), tested at 0.2, seen at 8.1; the facts table.
- Row 9 — steps 6.5 and 8.1 (behind, catch-up owed under D3356 and [VERCEL-CATCH-UP]).
- Row 10 — the facts table and step 6.2 (`shipping-steps.md`, `live-check.mjs`, `bre-pages-check.mjs`).
- Row 11 — step 4.4 (explicit names, about 50 a push) and the facts table; the `load-N` pushes of 4.3 named the same way.
- Row 12 — the facts table, step 1.6 choice (c), step 5.1.
- Row 13 — O6: the facts table, steps 3.5, 6.1, 7.2, 7.5, 7.7; O7: steps 7.1, 6.5, 8.3; O8: steps 6.1, 7.3, 7.4, 7.5; O10: steps 1.4, 4.3, 6.4, 6.5, 7.4, 7.7, 5.4; O12: step 6.2 (tier LOOK) and 8.4; O13: the runbook's head and §Not determined; O14: the facts table and V2; O15: steps 6.5, 6.6, 8.3; O16: step 2.1, step 4's way back, risk 2.
- Row 14 — rejected: steps 5.6 and 6.3's Pages set-up left as they were.
