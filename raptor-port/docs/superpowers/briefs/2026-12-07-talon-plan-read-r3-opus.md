# Fresh Opus — blind round-3 read of the talon plan's Revision 3, an exported copy

Read: `raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md`, Revision 3, whole, in the exported
reading copy `D:/raptor-work/303/copy3`. History and pictures from backup 1 (`main` at `115ff8108`), read-only. Every
script below and its output: `D:/raptor-work/303/talon-r3-opus/`. Appendices A–D were cut from the plan by
`extract.py` character for character (extra-keep: 9 lines, 9 tabs).

## Verdict

**Not ready for rehearsal 2. Five changes first** (findings 1–5); the rest can ride along. The keep-list script
reproduces the plan's figures exactly (8,194 kept on `main`, 886 MB, 92,992 dropped, every reason count the same), and
appendix B's rule drops exactly the pictures appendix A drops on `main` (92,992 = 92,992, none on one side only). The
scripts agree with each other and with the text. What is wrong is what the rules still let go — about 120 pictures that
were put to him as designs, options or questions, among them a ruling's approved mock-up — and three steps of the
runbook (7.5, step 6's way back, 3.5) that would not do what they say on his PC.

## Findings

| # | Sev. | Step | Finding (failure — cause — fix) |
|---|---|---|---|
| 1 | blocker | keep list, appendix D, 1.5, "For him" | Pictures put to him as designs, options or questions, named only by a folder in a story or by a page that is not in the project, are dropped: 120 pictures, 11 MB, content kept nowhere |
| 2 | blocker | appendix A (path forms) | An approved mock-up of record (D345, "History on a phone") is dropped because the ruling and the code name its folder as "`…/histphone/`" |
| 3 | blocker | appendix A (mock-up pages), 3.5 | A mock-up page in `docs/mock/` whose pictures were copied in for him and live in the same-dated walk folder loses them — the script and step 3.5 both miss it |
| 4 | blocker | 7.5, 7's way back, 0.2 | `git worktree repair` with no paths does not re-tie the old copies that live inside the main folder (`.claude/worktrees/…`) — and can hijack a new talon copy of the same name |
| 5 | should-fix | step 6's way back, 0.2 | The way back measures every talon branch from `F_old`/`F_new`; for a carried-over old branch with new talon work, the recovery branch would undo `main`'s later work |
| 6 | should-fix | 3.5 | Pages that load their pictures lazily (20 of them) report a dropped picture as "did not load" in both checkouts — the comparison cannot see it |
| 7 | note | rule (d) `look`, §The keep list | The `look` rule keeps a 705-picture walk (`2026-12-01-al-look/b/look`, 702 for that reason alone) while its phone twin `b/look-phone` goes — 1.6 MB, but the text says `look` is a look put to him |
| 8 | note | 0.2 | Rehearsal 2 never makes `K/r2/stale-heads.txt`, which step 2.2 reads |
| 9 | note | 1.5, 2.3, 3.4 | Appendix A writes its keep files before it fails on an unmatched extra-keep line; the folder is then refused on the re-run, and a piped run hides the exit code |
| 10 | note | runbook head | The shell is never named; `sort`, `comm`, `>` and `cmp` mean other things in PowerShell |
| 11 | note | 3.5 | The page list leaves out pages elsewhere (`docs/img/mock/`, `docs/superpowers/specs/`, `docs/handpass/…/img/`) — none shows a walk picture today |
| 12 | note | 1.2, 1.5 | The 30-day window's edge moves the list: one branch of 13 Nov alone keeps 995 pictures, which leave on a day after 13 Dec (see question 3) |

### 1 — blocker: pictures put to him, named only by folder or by a page not in the project, are dropped

**Failure.** Sampled against `dropped-main.txt` (every path below: checked dropped; "content kept nowhere" = its blob
is on no kept path and on no file outside the walk folders — `blobcheck.mjs`):

| Folder (under the walk folders) | Dropped | What it is (the project's own words) |
|---|---|---|
| `2026-11-03-input-ask-look/A/` | 8 | "Three designs were drawn on the real app … A the window's foot, B a line under the title, C a card from the ✕. He picked C." (sheet `2026-11-03-input-win-x-asks.md`) |
| `2026-10-17-medical-cards/button/` | 8 | the "+ Medical" button "in a few variations" A–D he asked for (D963, D964; `medical-button.mjs`) |
| `2026-10-17-medical-cards-r2/` | 9 | before / after-A / after-B, "Put to him with pictures … the page https://claude.ai/artifact/…; D967" |
| `2026-10-31-week-drag-edge-pan/` (the 5 directly in it) | 5 | "Put to him 31 Oct 26 … two marked pictures"; his answer D1529 |
| `2026-10-15-two-leftovers/` | 2 of 3 | "Pictured for him 15 Oct 26 (D921): picture 1 … pictures 2a and 2b" |
| `2026-11-03-talon/names/` | 6 | "put to him on https://claude.ai/artifact/… with ringed pictures" |
| `2026-11-03-talon/lockup/` | 6 | the claw-and-word gap "three ways, for him to pick" (`talon-lockup-options.mjs`) |
| `2026-10-27-trk-scrollbars/` | 6 | "Question page put to him (his recordings marked)"; D1405, D1406 |
| `2026-10-17-allavail-common/` (the 2 directly in it) | 2 | today / proposed, drawn for the questions answered as D955 |
| `2026-10-19-rally-changes/` (the 8 directly in it) | 8 | "pictures of the live rally box for the questions put to him … the two candidate marks" (D1035–D1037) |
| `2026-11-04-topbar-names/topbar/` | 33 | today / proposed at every size; the questions page `docs/mock/2026-11-04-topbar-names/` shows 8 of them (D1643) — see finding 3 |
| `2026-11-08-lw-pin-last-frame/pics/` | 24 | before / after; `docs/mock/2026-11-08-lw-pin-last-frame/index.html` shows 12 — see finding 3 |
| `2026-10-11-group-input-one-row/w2/s6-before.png` | 1 | shown by `docs/mock/leftovers-built-14oct.html` — see finding 3 |
| `2026-11-08-chat9-tracker/f8/` | 1 | F8's before/after with its recommendation |
| `2026-09-28-draft-pending/histphone/` | 4 | D345's approved mock-up — finding 2 |
| **Total** | **123 (121 content kept nowhere), 11.4 MB** | |

**Cause.** Three gaps the rules share: (i) a story naming a folder keeps nothing (by design, rule b), so a page put to
him on claude.ai whose source is not in the project leaves only "pictures `…/<folder>/`" in a sheet or the backlog;
(ii) the drawing-script rule reads only scripts with `draw`, `mock`, `question`, `propos` in the name and only the
folders they name — `medical-button.mjs`, `talon-lockup-options.mjs`, `talon-name-pics.mjs`,
`week-drag-edge-pan-pictures.mjs`, `pics-two-leftovers.mjs`, `look-rally-changes.mjs` have none of those words, and
`xask-mock.mjs` has the word but takes its folder from a setting (`ISR_OUT`), naming none; (iii) finding 3. A name rule
does not close it: widening the script words to `option|variant|pics|pictures` (`variant-keep-list.mjs`, measured)
adds 710 walk pictures of `2026-11-24-sans-words/w14*` and still misses `medical-button.mjs`; a "put to him" paragraph
rule over stories (`put-to-him.mjs`) would add 3,056 pictures, 205 MB, mostly whole walks. The rule the plan names as
"what the rule cannot see" (risk 1) is exactly where these sit — and the owner's standing aim says every picture put to
him stays.

**Fix — the hand-kept list, guided by a report, not a wider rule.**
1. Appendix D gains these lines (tab before the reason), each matching today:
   ```
   2026-11-03-input-ask-look/A/	the three close-question designs put to him; he picked C (sheet 2026-11-03-input-win-x-asks)
   2026-10-17-medical-cards/button/	the "+ Medical" button variations A-D he asked for (D963, D964)
   2026-10-17-medical-cards-r2/	before, A and B put to him on a page (D967)
   2026-10-31-week-drag-edge-pan/*.png	the two marked pictures put to him (D1529)
   2026-10-15-two-leftovers/	pictured for him (D921)
   2026-11-03-talon/names/	the ringed name search put to him
   2026-11-03-talon/lockup/	the three lockup gaps for him to pick
   2026-10-27-trk-scrollbars/*.png	the question page's pictures (D1405, D1406)
   2026-10-17-allavail-common/*.png	today and proposed for the questions of D955
   2026-10-19-rally-changes/*.png	the candidate marks put to him (D1035-D1037)
   2026-11-04-topbar-names/topbar/	shown by the questions page docs/mock/2026-11-04-topbar-names (D1643)
   2026-11-08-lw-pin-last-frame/pics/	shown by the page docs/mock/2026-11-08-lw-pin-last-frame
   2026-10-11-group-input-one-row/w2/s6-before.png	shown by docs/mock/leftovers-built-14oct.html
   2026-11-08-chat9-tracker/f8/	F8's before and after with its recommendation
   2026-09-28-draft-pending/histphone/	D345's approved mock-up "History on a phone"
   ```
   §The keep list's rule (e) then reads "the folders and patterns that open backlog items name … **and pictures put to
   him that no rule finds**", and the figures (348 → about 470) are re-measured.
2. Step 1.5 adds one read the host does by hand, from a new output of appendix A, `put-to-him-<branch>.tsv`: every
   story paragraph that names a walk folder **and** says `claude.ai/artifact`, "put to him", "pictured for him", "his
   pick", "picked", "question page", "designs were drawn" or "for him to pick", with the pictures directly in that
   folder that the list drops; and `named-like-a-proposal-<branch>.txt`: every dropped picture whose own name has
   `proposed`, `proposal`, `option`, `candidate` or `variant` as a word (41 on `main`). Each line is either added to
   `extra-keep.txt` with its reason or marked "a walk" — the same pass, again at 1.5 on the day. (The script for the
   first report is `put-to-him.mjs` here, 52 folders today; most are walks, which is why it is a read, not a rule.)
3. "For him" and §The keep list stop saying "every picture shown by a questions page or a mock-up page that was put to
   you, wherever that page is kept": a page kept only on claude.ai is not in the project; say instead that those found
   by the search of step 1.5 are kept by hand, and that a page whose source never reached the project can still lose
   a picture — the archive keeps it.

### 2 — blocker: "`…/histphone/`" — an approved mock-up of record dropped

**Failure.** D345 (`.claude/decisions-full/scheduler.md`) approves "the two mock-ups … (its pictures committed under
`raptor-port/docs/img/handpass/2026-09-28-draft-pending/byitem/` and `…/histphone/`)" as "the designs of record for
[CHG-BY-ITEM] (D340) and [HIST-PHONE-HIDE]"; `src/ui/ChangesWindow.tsx` line 19 says the same. `byitem/` is kept whole
(7 of 7); `histphone/` keeps only `histphone-mockup.png` (named elsewhere by full path) and drops `1-today.png`,
`2-proposed-panel.png`, `3-proposed-bar-dots.png`, `4-proposed-bubble.png` — content kept nowhere.
**Cause.** Path forms 1–4 never read `…/x` (or `.../x`) as "the folder named before, then x": form 1 needs
`img/handpass/`, form 2 a dated name, and form 4's picture-name pattern cannot start after a `/`. Measured
(`ellipsis.mjs`): the only records using this shorthand are D345's row, `ChangesWindow.tsx` and one spec
(`2026-11-15-warn-words-standalone.md`, `…/s12B-d9`, 5 pictures); the other 3,200 such mentions are in sheets, where a
folder keeps nothing anyway.
**Fix.** Path form 5 in §The keep list and appendix A: "after a full walk path on the same line, `…/<rest>` or
`.../<rest>` is that path's walk folder followed by `<rest>`" — in appendix A, inside the `if (c.tier !== 'PAGE')`
block, for each line holding a form-1 match, resolve each `(?:…|\.\.\.)\/([^\s"'`<>|\\]+)` as
`resolveTok(<that walk folder> + '/' + rest, c, f.path, false)`. Until then, finding 1's `histphone/` line covers this
one. Rehearsal 2's "named folders and examples" gains `2026-09-28-draft-pending/histphone` 5 of 5.

### 3 — blocker: a mock-up page in `docs/mock/` whose pictures were copied in for him

**Failure.** `docs/mock/2026-11-04-topbar-names/index.html` (the page of D1643) shows `topbar/…proposed.png` and
`owner/…png` beside itself; its folder holds only `index.html` — the pictures are in
`img/handpass/2026-11-04-topbar-names/topbar/` and `/owner/`. `owner/` is kept by rule (c); the 8 `topbar/` pictures it
shows are dropped. Likewise `docs/mock/2026-11-08-lw-pin-last-frame/index.html` (12 `img/before-…`/`after-…` pictures,
in `img/handpass/2026-11-08-lw-pin-last-frame/pics/`) and `docs/mock/leftovers-built-14oct.html` (1). Measured over all
220 pages outside the walk folders (`mock-broken.mjs`): 3 pages, 21 pictures, content kept nowhere.
**Cause.** Appendix A's "found elsewhere in its walk" search is for pages inside walk folders only; a `docs/mock/` page's
link that resolves to no file is dropped silently (not even "named but absent" — that report covers only the walk
folders). Step 3.5 cannot see it either: the picture fails to load in the old checkout too, so old and new agree.
**Fix.** In appendix A's `link()`, when the file is a `mock-page` and `abs` is not a file in the tree and ends in a
picture kind: look it up by its path's tail, as the PAGE branch does, in the walk folder whose name is the page's own
dated folder name (`2026-11-04-topbar-names`), else by a tail that matches one picture only; keep it as
`b:mock-page:file-elsewhere`, and write the unresolved ones to `named-but-absent`. §The keep list's kind "a page inside
a walk folder" becomes "a page — inside a walk folder or under `docs/mock/` — whose pictures are not beside it". Step
3.5's pass adds: "and every picture a page fails to load in the **old** checkout is listed; any that the keep-list
script found elsewhere is checked kept by id."

### 4 — blocker: `git worktree repair` and the copies inside the main folder

**Failure.** Many old copies live **inside** the main folder: `C:/Users/User/projects/Raptor/.claude/worktrees/<name>`
(`HANDOFF.md` names `…/Raptor/.claude/worktrees/agent-a73f6b230f3d4ed84`; the push guard's test and the handoff skill
use the same place); others beside it (`C:/Users/User/projects/Raptor-<short>`). At 7.4 his rename moves the inside
ones with the folder to `Raptor-archive-<date>/.claude/worktrees/<name>`, while the archive's own record of each
(`.git/worktrees/<name>/gitdir`) still says `C:/Users/User/projects/Raptor/.claude/worktrees/<name>/.git` — a path now
inside talon's main folder. Run with no paths (7.5), `git worktree repair` reads that record: where nothing is there, the
moved copy is left pointing at `Raptor/.git/worktrees/<name>` — talon's store, the very hazard of round 2's row 10;
where the new chat's app has made a talon copy of the same name, repair finds a `.git` file pointing elsewhere and
rewrites **it** to the archive (git's `repair_gitfile`: a backlink that differs is rewritten) — a talon copy silently
working on the old history. 7.5's read-back uses 1.3's old paths, so in that case it reads the hijacked talon copy and
passes. Git's own manual: when the main worktree and linked worktrees have both moved, run repair in the main worktree
"specifying the new `<path>` of each linked worktree".
**Fix.** 1.3's inventory records, for each copy, whether its path is inside the main folder. 7.5's first act becomes:
`git -C C:/Users/User/projects/Raptor-archive-<date> worktree repair <each old copy's path now>` — a copy inside the
main folder at its new place under `Raptor-archive-<date>/`, every other copy at its own path — run **before** the
new chat makes any copy (else from a chat started outside the new main folder); read back at the new paths
(`rev-parse --git-common-dir` names the archive) **and** for every talon copy that exists (`--git-common-dir` names the
new main folder). 7's way back: the same command with the paths under `Raptor` again. Rehearsal 2's line "the old
copies after the swap" uses a throwaway main folder with one linked copy **inside** it at `.claude/worktrees/<name>`
and one beside it, and a new copy of the same inside name in the second project before the repair; pass: both old
copies answer from the old store and the new copy still from the new.

### 5 — should-fix: the way back for a carried-over branch

**Failure.** Step 6's way back cuts `recover/<name>` from `F_old` for talon's `main` **and each talon branch not merged
into it**, copying in every path `diff F_new <tip>` lists. About 110 carried-over old branches are not merged into
`main`; for one of them with new work in talon (a pull request re-opened at 6.6 whose branch left `main` before the
switch), `F_new` is not its base: the difference also lists every file `main` changed since the branch left it, so the recovery branch
puts the branch's old copies of those files on top of `F_old` — merged "on his word", it undoes `main`'s work in
Raptor. Rehearsal 2's case (a branch `t2`, made from talon's `main`) cannot show it.
**Fix.** Step 6's way back: "for each talon branch whose tip is not in the commit map's new column (it holds work done
in talon): walk its first-parent line back to the first commit that **is** in the commit map, `N_b`, whose old twin is
`O_b` (for `main`, `F_new` and `F_old`); cut `recover/<name>` from `O_b`; copy every path
`diff --no-renames --name-status -z N_b <tip>` lists. A branch whose tip is in the commit map has nothing to recover."
Rehearsal 2 adds a third case: an old carried-over branch with one new commit in the scratch talon clone; pass: its
recovery branch differs from the old branch's tip by that commit's files only.

### 6 — should-fix: 3.5 and pictures that load lazily

**Failure.** 20 pages under `docs/mock/` load pictures with `loading="lazy"` (`2026-11-22-sched-right-edge/index.html`,
`2026-11-24-words-r4/index.html`…). A headless browser at the default 1280 × 720 does not fetch a lazy picture below
the fold; the old checkout lists it as not loaded, the new lists it the same, and a dropped one hides between them.
**Fix.** 3.5's script, before reading: sets every `img`'s `loading` to `eager` (or scrolls to the foot and back),
waits for the network to go quiet, and counts an `img` as loaded only if `complete && naturalWidth > 0`; the pass line
adds "the old checkout loads every picture of every page except the 11 + the ones already listed as missing today,
by name".

### 7 — note: the `look` rule keeps a 705-picture walk

`2026-12-01-al-look/b/look/` is the desktop half of a scripted walk (`b-al1-D-board-054-verchip.png`…, the sheet lists
it beside `b/look125` and `b/look-phone`); 702 of its 705 are kept by the `look` name alone, while its 705-picture twin
`b/look-phone/` goes. Cheap (1.6 MB), harmless, but §The keep list's "named exactly look (the pictures of a look put to
him)" is not what it does: say "about 700 of the 938 pictures `look` keeps are one walk's desktop half, kept because
the rule cannot tell" — or drop `look` and keep the others by the hand list (they total about 200). The rest of the
planner's additions sampled sound: `sbs`/`sbs-after` (lw-m4, 99 pictures) are the drawing-and-build pairs; `compare`
(12) and `his-` (24) are what they say; `q\d+` catches one walk folder (`rules-check-fixes/rewalk2/q4-desktop-a`, 6) —
note only. Everything kept by name alone: 1,335 pictures, 82 MB (`onlyname-size.txt`).

### 8 — note: rehearsal 2's stale-heads file

Step 2.2 deletes "every head of `R/stale-heads.txt`" and that file is made only at 1.4, which rehearsal 2 does not run.
Fix: 0.2 adds "`K/r2/stale-heads.txt` written empty (backup 1 stands in for `OLD`)".

### 9 — note: appendix A's failing run

On an extra-keep line that matches nothing, appendix A has already written every `keep-<ref>.tsv` before it exits 1;
a re-run into the same folder is refused, and `node … | tee` hides the exit code. Fix: 1.5, 2.3 and 3.4 say "its exit
code read; on a failure the folder is emptied before the re-run" — or the script checks the extra lines against the
first ref's pictures before it writes anything.

### 10 — note: the shell

The runbook mixes Git Bash (`sort`, `comm`, `cmp`, `grep -c`) with Windows (`certutil`). In PowerShell, `sort` is
Sort-Object and `>` writes a byte-order mark: a comparison would fail falsely (safe, but a stop). Fix: the runbook's head
says "every command in Git Bash, `certutil` included".

### 11 — note: 3.5's page list

`git ls-tree … | grep -iE "^raptor-port/docs/(mock|img/handpass)/.*\.html?$"` leaves out pages in `docs/img/mock/`
(`lw-pinch/questions-page.html`), `docs/superpowers/specs/`, `docs/handpass/…/img/`. Today none of them shows a walk
picture by a link that resolves (measured), so nothing is missed; widen the grep to every `.html` outside
`raptor-port/reference/` and `src/` for the day.

## The questions of the brief

**1. Round 2's rows.** Rows 3, 4, 5, 6, 7, 9 answered, in the steps named, correctly. Row 1 answered for pages inside
walk folders and for a story's relative names — **half** for pages: a `docs/mock/` page whose pictures sit in a walk
folder is not covered (finding 3). Row 2 **half**: the drawing scripts that name their folder are read, but scripts
that take it from a setting (`xask-mock.mjs`) or have another word (`medical-button`, `talon-lockup-options`,
`*-pictures`, `pics-*`) are not (finding 1). Row 8 **half**: right for `main` and for a branch made in talon, wrong for
a carried-over branch (finding 5). Row 10 **half**: right for copies beside the main folder, not for those inside it
(finding 4). Row 11: answered.

**2. The keep list, tested.** Appendix A with appendix D, read-only on backup 1's `main`: 8,194 / 886 MB / 92,992 —
the plan's figures exactly; appendix B's rule, loaded without running the filter, drops the same 92,992
(`filter-rule-check.py`). Kept that need not be: finding 7 (and the 1,791 plan-folder pictures the plan already
discloses). Dropped that must stay: findings 1–3, 123 pictures — named with paths and the rule that should catch each
above. Checked and **not** a loss: `2026-10-24-lw-round1`'s 14 top-level pictures (the same content is kept under its
`page/`); the 382 pictures the notes inside walk folders name (walkers' own reports and inspection notes — walks);
`2026-10-21-consistency-round3`'s 9 `q1-…-proposed` pictures its page no longer shows (the host's call of round 2 —
named again here only because their names say "proposed").

**3. New faults.** Findings 4, 5, 6 (a way back that does not get back; a check that cannot catch what it claims) and
notes 8–10. The 30-day window, tested: of backup 1's 75 unmerged branches older than 30 days, 8 hold any picture, and
their own notes keep nothing that `main`'s list and the name rules do not already keep (`oldbranches.mjs`: 0).
The other way round (`window.mjs`, on the run of `main` and the 35 live branches — 9,999 paths, as the plan says; 17
minutes): what each live branch keeps that no other reference keeps, i.e. what would go if it left the window.
`claude/rules-check-small-batch` (last commit 13 Nov) alone keeps 995 pictures (994 unique content, nearly all through a
plan naming its walk folders); four branches of 24 Nov–6 Dec keep 6–12 deciding pictures each, named one by one on
their sheets. So the window's edge moves the list: on a day after 13 Dec the first branch drops out and the list loses
about 1,000 pictures that step 1.5 will read as "a count far from the figures". **Note 12:** step 1.2 states its
cut-off date as a date written into `R/live-branches.txt`'s head, and step 1.5 expects the change; a branch with
pictures put to him (finding 1's report) is named into the live list by hand whatever its age.

**4. Ready?** Not yet. Fix 1–4 (5 and 6 alongside — both change rehearsal 2's own lines) and re-measure; the changed
appendix A and D get the one fresh, blind Opus read the plan already allows for a changed script — not a fourth round.

## A slip of mine to clean up

My first background command started its second half in the shell's own folder, not mine: it wrote
`out-old/` (602 files), `run-old.json` and `run-old.err` into `C:/Users/User/projects/Raptor` — untracked, nothing
tracked touched, the keep-list script only reading backup 1. My permission to look there was refused, so I could not
remove them. **The host should delete those three** (`out-old/`, `run-old.json`, `run-old.err` at the main folder's
top). Separately, one `grep -rl` of mine listed file names under the copy's `.astra-out/`; I opened nothing there and
used nothing from it.
