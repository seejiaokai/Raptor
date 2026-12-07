# The GitHub shrink — the move to a new project, talon (his D3376, [GITHUB-SHRINK])

Written 6 Dec 26 by a fresh Fable, from the repo as it stood at `6195e0c38`. A plan only: nothing here has been run.
Not yet read by Astra or a fresh Opus (step 0.3) — it must not run before both reads and his go.

## For him — what will happen, in plain words

- **What:** a new GitHub project named **talon** is made. It holds everything the Raptor project holds — every
  version of the app, every note, every approved drawing, every evidence sheet, the drawing check's own pictures —
  except the old walk screenshots (about 102,000 pictures, 13.1 GB of 13.5 GB). It should come to about 1 GB.
- **The old Raptor project is not touched.** It stays on GitHub as the archive, pictures and all. An old pull
  request number (say "826") means the one in the archive; talon starts counting again from 1.
- **What changes for you:** the GitHub link becomes `https://seejiaokai.github.io/talon/` (make a new bookmark on
  your iPhone; your saved data comes along, the browser keeps it under the same site). The live app on Vercel keeps
  its address.
- **When:** after the multi-squadron batch is merged live, on your new account, with no other chat running. About
  half a day, most of it waiting; the rehearsal's measured times go in here before your go.
- **What you do yourself** (each spelled out below at its step): copy one backup file off the PC; paste one line
  into the Terminal (the first push of `main` — the project's guard rightly stops the agent doing that); about six
  clicks in Vercel; maybe two clicks to let Vercel and Claude see the new project; "merge live" once; a look on
  your phone. Everything else is the agent's.
- **If anything goes wrong:** until the last step the old project is still the working one, so the way back is
  "stop and carry on in Raptor". Nothing is deleted anywhere until two weeks after you have said it is good.

## What was found in the repo (the facts the steps rest on)

| Thing | Where | What the switch does |
|---|---|---|
| The app's build address | `raptor-port/vite.config.ts` — `base: './'` (relative) | nothing: the same build serves at any address |
| The GitHub link's address, written out | `.github/workflows/pages.yml` lines 4, 6, 125 (`--base /Raptor/`), 139, 193 (`--base "/Raptor/pr/$PR/"`), 215 | six lines to `/talon/` (step 6.2) |
| The project's name in workflows | every other use is `${{ github.repository }}` / `$REPO` (`pages.yml`, `deploy.yml`) | nothing |
| The publish script | `raptor-port/scripts/pages-publish.mjs` — takes `--remote`, names the address only in its comment (lines 3, 7); makes `gh-pages` itself if missing | comment only |
| Vercel | `vercel.json` (root; `main` only, D3355) and `raptor-port/scripts/vercel-ignore.mjs` — neither names the project; an earlier-build id it cannot find means "build" | nothing in the repo; his clicks (step 6.4) |
| Notes naming `seejiaokai/Raptor` or `/Raptor/` | `raptor-port/docs/gates-and-deploy.md` (249, 251, 257, 688), `data-schema.md` (33), `file-map.md` (888), `guide-full.md` (523–526), `raptor-port/CLAUDE.md` (109), `raptor-port/src/storage/dataspace.ts` (comment, 4–5), `HANDOFF.md` (39, 44), `OUTSTANDING.md` (354, 488); `deploy.yml` 173 is a dated story — left | step 6.2 |
| The secrets scan's allow-list | `.gitleaksignore` — 21 lines begin with a commit id; every id changes in talon | re-keyed from the commit map (step 6.2), or the next whole-history scan goes red |
| Lean copies | `raptor-port/scripts/lean-copy.mjs` (rule: media files under `raptor-port/docs/img/handpass/`, never a path with a `/drawcheck/` or `/drawcheck-records/` folder in it); its hooks in `.claude/settings.json`; git's own two hooks live in the main folder's `.git/hooks`, put there by `install` | `install` run again in the new main folder (step 7.4) |
| The push guard | `.claude/hooks/push-guard.mjs` — refuses any push landing on `main`, on any remote, and `--all` / `--mirror` / `--branches`; no override | he pastes the push of `main` (step 4.3); never edited |
| GitHub settings today (read 6 Dec 26, `gh api`) | public; Pages "from a branch", `gh-pages`, root, HTTPS on; **one ruleset "main: secrets scan"** on the default branch: no deletion, no force-push, required checks `secrets scan` and `checks passed` (GitHub Actions), not strict, no bypass; no classic branch protection; secret scanning on, push protection on, 0 alerts; Actions on, all actions allowed, workflow permission read-only, may not approve reviews; **no secrets, no variables** (`CI_ON_GITHUB` unset — while public the gates run on GitHub's machines); no webhooks, no deploy keys, no tags, no releases, no issues; wiki off; all three merge kinds allowed; delete-branch-on-merge off; auto-merge off; Dependabot off | recreated by the agent through `gh api` (step 5), read back |
| Size of the job | 11,239 commits; 702 branches + `gh-pages`; 918 `refs/pull/*`; 6 open pull requests today (826, 840, 848, 880, 884, 914); 20 working copies on the PC, one of them Codex's (locked) | — |

## The runbook

Scratch folder throughout: `D:/raptor-work/<chat>/` (D3373). `OLD` = `https://github.com/seejiaokai/Raptor.git`,
`NEW` = `https://github.com/seejiaokai/talon.git`. Stop at any failed check; do not improvise past it.
The model: Fable, high (his rule for a risky one-off). Record his go as a ruling before step 2.

### 0 — Before the day (may be done now)

- [ ] 0.1 **Rehearsal results written into this file**: the exact filter command used, its run time, the size of
  `D:/raptor-work/rehearsal-talon.git` (`git count-objects -vH`), and the result of every check of step 3 run on
  it, plus: a clone of it builds (`npm ci && npm run build`), the full unit suite passes (take the checks lock),
  `npm run docsize` and the Docs guard's self-tests pass, the drawing-check tests pass, every file under
  `raptor-port/docs/mock/`, `…/img/handpass/**/drawcheck/**` and `…/drawcheck-records/**` is byte-identical to
  `main`'s (compare `git ls-tree -r` blob ids), a local gitleaks whole-history run with the re-keyed
  `.gitleaksignore` finds nothing new, and a trial push to a throwaway **private** project
  (`talon-rehearsal`, deleted after, on his go) to learn the push time and whether GitHub's 2 GB-per-push limit bites.
- [ ] 0.2 `git filter-repo` is installed where the run will happen (it is not on Git Bash's path today; note how the
  rehearsal called it).
- [ ] 0.3 **The reads owed:** this plan, with 0.1's numbers in it, is red-teamed by **Astra first, then a fresh,
  blind Opus**, each blind to the other (D3376, how-we-work §Models and readers; about three rounds at most).
  Findings folded in; the file not edited mid-read.
- [ ] 0.4 [WALK-PICS-TO-D] is live (D3374, D3376) — otherwise the next walk puts pictures straight back. Check too
  that something refuses a new picture under `raptor-port/docs/img/handpass/` outside the drawing check's folders;
  if nothing does, add that check to step 6.2's change.

### 1 — The quiet moment (the day)

- [ ] 1.1 Pull request 826 is merged live and `main`'s run is green. No other chat is running (ask him; list the
  sessions). The checks lock and the merge lock are free.
- [ ] 1.2 Every open pull request is either merged, closed on his word, or listed here as "carried over" (its
  branch goes across by itself; its pull request is re-opened in talon at step 6.6).
- [ ] 1.3 Every working copy (`git worktree list` from the main folder) and the main folder: nothing uncommitted,
  nothing unpushed (`git status --porcelain`, `git log --branches --not --remotes`), no stash that matters
  (`git stash list`). Anything found is pushed to OLD on its own branch first. Other devices: he confirms nothing
  unpushed sits on another PC or a cloud chat.
- [ ] 1.4 **Backups refreshed and checked.** Backup 1: `git -C D:/raptor-work/github-backup-2026-12-06.git fetch
  origin '+refs/*:refs/*'` (no prune), then `git fsck --connectivity-only`, and its heads equal `git ls-remote
  --heads OLD` line for line. Backup 2: `git bundle create D:/raptor-work/raptor-backup-<date>.bundle --all` from
  backup 1, `git bundle verify`, SHA-256 written down. **His step:** copy that one file (about 10 GB) to an external
  drive or his cloud drive, and say where; the agent re-computes the SHA-256 at that place if the PC can see it,
  otherwise he confirms the copied file's size matches to the byte. No step 2 before both are checked.
- [ ] 1.5 Ask for his go, in one message: the rehearsal's numbers, both backups checked, what he will click, and the
  two choices of step 8.3. Wait.

### 2 — Make the slim history (nothing leaves the PC)

- [ ] 2.1 Fresh mirror: `git clone --mirror OLD D:/raptor-work/<chat>/talon.git` (not the rehearsal copy — it is
  older than the batch). Record `git ls-remote --heads OLD` to `old-heads.txt`.
- [ ] 2.2 In the mirror, delete `refs/pull/*` and `refs/heads/gh-pages` (GitHub refuses the first; the second is
  old builds made for `/Raptor/`, rebuilt by the workflow).
- [ ] 2.3 Run the rehearsal's proven filter command. Its rule, the lean copies' own: drop a path under
  `raptor-port/docs/img/handpass/` ending `.png .jpg .jpeg .webp .gif .mp4 .webm` unless the path has a
  `/drawcheck/` or `/drawcheck-records/` folder in it; everything else kept. With `--prune-empty never
  --prune-degenerate never`, so every old commit has exactly one new commit and the counts match.
- [ ] 2.4 Keep `filter-repo/commit-map` (old id → new id): copy to `D:/raptor-work/keep/` and into the tree at
  step 6.2.

### 3 — Check the slim history (still nothing has left the PC)

- [ ] 3.1 Same number of branches as `old-heads.txt` minus `gh-pages`; same number of commits on `main`
  (`git rev-list --count`) old and new.
- [ ] 3.2 No dropped kind of file left anywhere: `git rev-list --objects --all` lists no path matching the rule.
- [ ] 3.3 For `main` and every carried-over branch: the new tip's file list and blob ids equal the old tip's with the
  rule applied — nothing else missing, nothing changed. By script, for all branches.
- [ ] 3.4 Size as the rehearsal's (`git gc` then `count-objects -vH`); `git fsck` clean.
- [ ] 3.5 A clone of it at `main`: `npm ci`, `npm run build`, the unit tests of both projects (checks lock),
  `npm run docsize`. All as on OLD's `main`.
- **Way back from here:** delete the scratch folder. Nothing has changed anywhere.

### 4 — Create talon and fill it

- [ ] 4.1 `gh repo create seejiaokai/talon --public` (empty: no README, no licence), on his go of 1.5. Then at once
  switch Actions **off** (`PUT …/actions/permissions` `enabled=false`) so nothing runs half-set-up.
- [ ] 4.2 `git -C talon.git remote add talon NEW`.
- [ ] 4.3 **His step — one pasted line in the Terminal:** `git -C D:/raptor-work/<chat>/talon.git push talon main`
  (first, so `main` becomes the default branch). If GitHub refuses it for size, the agent first pushes older
  stretches of `main` to a branch named `load-1`, `load-2`… (each under 2 GB), he pastes again, the load branches
  are deleted. If push protection refuses it, stop: read what it names; nothing is bypassed without his word (D1408).
- [ ] 4.4 The agent pushes every other branch, by name families or batches of explicit names (never `--all`,
  `--mirror`; nothing aimed at `main`). No tags exist.
- [ ] 4.5 Check: `git ls-remote --heads NEW` equals the mirror's heads, id for id; default branch is `main`;
  `git ls-remote --heads OLD` still equals `old-heads.txt` (nobody pushed to the old project meanwhile — if they
  did, stop and redo from 2.1). `gh api repos/seejiaokai/talon -q .size` (it lags up to an hour) is about the
  rehearsal's figure.
- **Way back:** he deletes talon (Settings → the bottom of the page → Delete this repository). Raptor is unchanged.

### 5 — GitHub settings (the agent, through `gh api`, each read back and compared with the table above)

- [ ] 5.1 Wiki off, issues and projects on, the three merge kinds, delete-branch-on-merge off, auto-merge off.
- [ ] 5.2 Secret scanning and push protection on (`PATCH` `security_and_analysis`); Dependabot left off.
- [ ] 5.3 Actions: all actions allowed; workflow permission read-only; may not approve reviews. No secret or
  variable is needed — the workflows read only `github.token` and `vars.CI_ON_GITHUB` (unset on purpose).
- [ ] 5.4 The ruleset, copied from Raptor's (`gh api repos/seejiaokai/Raptor/rulesets/26267463`, posted to talon
  without its ids): default branch; no deletion; no force-push; required `secrets scan` and `checks passed` from
  GitHub Actions; not strict; no bypass. Made **after** 4.3, or it would refuse the first push.
- [ ] 5.5 His PC's runner is not registered to talon (not needed while public; if the project ever goes private he
  registers it himself, D89). *Seen 6 Dec 26: Raptor's runner "JK" shows online though D106 says it stays stopped
  while public — told to him, his call.*
- [ ] 5.6 Pages is set at step 6.3 (it needs the `gh-pages` branch to exist).

### 6 — The first change in talon proves the whole chain

- [ ] 6.1 Clone talon fresh to `D:/raptor-work/<chat>/talon-work` (never a working copy of the old project — see
  the top risk). Branch `claude/talon-switch`.
- [ ] 6.2 One change: `pages.yml`'s six lines to `/talon/`; the notes listed in the table; `.gitleaksignore`'s 21
  ids re-keyed through the commit map; the commit map added as `raptor-port/docs/archive/talon-commit-map.txt`
  (about 1 MB) with one line in `gates-and-deploy.md` saying ids and pull request numbers before the switch date
  are the archive's; `file-map.md`; the records ([GITHUB-SHRINK] closed with its homes, `HANDOFF.md`). It touches
  a workflow, a script's and a source file's comments (bug-check tier NONE — comments only, said out loud) and one
  line of the working guide `raptor-port/CLAUDE.md`: so **Astra and a fresh, blind Opus read it**, and it merges
  only on his "merge live".
- [ ] 6.3 Switch Actions on. Open pull request 1. Expect: all checks green (the secrets scan runs the whole history
  because its allow-list changed — up to 45 minutes; this is the proof the re-keying worked); the preview job makes
  `gh-pages`. Then set Pages: from a branch, `gh-pages`, root, HTTPS (`POST …/pages`; if the API refuses, his clicks:
  Settings → Pages → Branch: gh-pages, / (root) → Save). Check `https://seejiaokai.github.io/talon/pr/1/` opens the
  app and its entry file is the built one.
- [ ] 6.4 **His clicks — Vercel** (on his PC, before "merge live"): Vercel → the project **raptor** → Settings →
  Git → **Disconnect** → **Connect Git Repository** → GitHub → **seejiaokai/talon** (if it is not in the list:
  "Adjust GitHub App Permissions" → tick talon → Save, then pick it) → Production Branch stays `main`. The project
  is not renamed, so the live address stays. The live app keeps serving its last build meanwhile. If he uses the
  Claude GitHub app with chosen projects only, the same tick for talon at github.com → Settings → Applications.
- [ ] 6.5 His look at the preview link, then his **"merge live"**; the four merge steps of `shipping-steps.md`.
  Then, as "done means live": `main`'s run green → the "GitHub link and previews" run publishes → 
  `https://seejiaokai.github.io/talon/` serves the merge → a READY Production deployment on Vercel holding the
  merge (a daily-limit refusal is left, as D2906 says, and said plainly).
- [ ] 6.6 Each carried-over branch: `gh pr create` in talon, its text naming the archive's pull request it
  continues. Its checks and preview start by themselves.
- **Way back:** Vercel reconnected to Raptor by the same clicks; talon left or deleted; work carries on in Raptor.

### 7 — The PC: every copy onto the new history

**Never re-point an old copy** (`git remote set-url` on a copy holding the old history): its next push would upload
the pictures again. Old copies are removed; new ones are made from talon.

- [ ] 7.1 Each working copy but this chat's: checked again as in 1.3, its shared-tools links unlinked, then
  `git worktree remove` (Codex's: `unlock` first). The main folder's own untracked files worth keeping are listed
  (`git status --porcelain --ignored`): `.claude/settings.local.json` and anything else local, never `node_modules`.
- [ ] 7.2 Clone talon to `C:/Users/User/projects/talon-new`; copy 7.1's kept files in; `npm ci` in `raptor-port`.
- [ ] 7.3 Swap: rename `C:/Users/User/projects/Raptor` → `Raptor-archive-<date>`, then `talon-new` → `Raptor`.
  **The folder keeps the name Raptor** — the app's memory, the hooks' paths and his settings hang on that path.
  If Windows refuses the rename (something holds the folder): he closes the Claude app, does the two renames in
  File Explorer, opens it again.
- [ ] 7.4 In the new main folder: `node raptor-port/scripts/lean-copy.mjs install` (git's two hooks, per clone);
  `git remote -v` shows talon; `push.default` set as before (`upstream` — the trap of 17 Oct stays guarded);
  `node --test` of the hooks' tests; `npm run build`; `npm run docsize`.
- [ ] 7.5 This chat's own working copy is now cut off from its project (expected): it finishes with `git -C` on the
  new main folder only, writes the handoff into talon through pull request (notes only), and gives him the opening
  line for a fresh chat started in the new main folder. Its own old copy is deleted by the next chat.
- [ ] 7.6 A commit an old copy still held and nobody pushed (found late): never fetched across. In the archive
  folder, `git format-patch <its base>..<branch> -- . ':!raptor-port/docs/img/handpass'`; in a talon copy, a branch
  at the base's new id (looked up in the commit map), `git am`. The same for any branch that must move by hand.
- [ ] 7.7 Other devices and cloud chats: each old copy deleted and cloned again from talon; the cloud environment
  pointed at talon. His memory notes naming the old link (`pages-preview-is-shared`, `git-bash-mangles-vite-base`,
  `vercel-can-miss-a-merge`) corrected.
- **Way back:** rename the two folders back; the archive folder is the old main folder, whole.

### 8 — Success, and what stays for two weeks

- [ ] 8.1 The list, each seen, not assumed: talon's size about the rehearsal's (GitHub's figure, read the next
  day too); every branch present (4.5); the app builds and the unit tests pass from the new main folder; pull
  request 1's checks and `main`'s run green; the ruleset refuses a direct push to `main` (seen on a throwaway
  attempt by him, or read back from the API); `/talon/` and `/talon/pr/<n>/` serve; Vercel READY from talon;
  secret scanning and push protection read back as on; a fresh chat starts in the new main folder with its rules
  and hooks loaded and makes a lean working copy.
- [ ] 8.2 Kept two weeks, then put to him for deletion (D3373's sweep, only on his go): the archive main folder,
  the rehearsal copy, the scratch mirror. Kept for good: backup 2 off the PC, the commit map, the Raptor project.
- [ ] 8.3 Two choices put to him at step 1.5, both recommended, both his (they change the archive's settings, not
  its contents): **(a)** mark the Raptor project read-only on GitHub (Settings → Archive this repository; undone by
  one click) so no stray old copy can push to it; **(b)** switch its GitHub link off (Settings → Pages →
  Unpublish), because the old `/Raptor/` page would go on showing a stale app that reads and writes the same saved
  data on his phone as the new one.
- [ ] 8.4 The closing report: Status / Changes / Checks / Walk (none — no screen changed; said why) / Rulings /
  reads done and owed; `OUTSTANDING.md` item closed with its homes; the walk ledger untouched.

## Risks, worst first

1. **An old copy pushes into talon** and brings 10 GB back (GitHub never forgets a pushed pull request). Guarded by
   step 7's rule, the swap of the main folder, and 0.4's check. Nothing else is as costly: the only cure is a third
   project.
2. **Work stranded on the old history** — a branch, stash or other device nobody listed. Guarded by 1.3, 4.5's
   re-check of the old heads, 7.6's patch route, and the archive staying whole.
3. **Commit ids in the notes no longer resolve** (handoffs, evidence sheets, `.gitleaksignore`). The allow-list is
   re-keyed; the rest are history, answered by the commit map and the archive. `#123` in an old commit message will
   in time link to talon's own number 123 — cosmetic, left.
4. **Evidence sheets' picture links go dead** for old walks. Accepted by D3374; the pictures remain in the archive.
   The rehearsal's `docsize` run shows whether any gate minds.
5. **The first push** — size limit, push protection, or the guard. Each has its branch in step 4.

## The rehearsal's result (6 Dec 26, the disk-clean-up chat)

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

## Not determined when this was written

- ~~The rehearsal's command, time and resulting size~~ — answered above.
- Whether the lean rule's match on file endings is case-sensitive, and 34 oddly named files ending `png"` under
  the walk folders (kept by the rule as written; their size unmeasured).
- Vercel's side: whether its GitHub app, and Claude's, see all his projects or chosen ones; any setting kept only
  in Vercel's dashboard. GitHub's "approve workflow runs from forks" setting (not readable here; left at default).
- Whether the main folder can be renamed while the app is open (7.3 has the by-hand route).
- ~~Whether anything already refuses a new walk picture being committed (0.4).~~ — answered by [WALK-PICS-TO-D]
  (chat 303, branch `claude/walk-pics-to-d-303`, pull request 917, not yet live): `.gitignore` and the document check.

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
