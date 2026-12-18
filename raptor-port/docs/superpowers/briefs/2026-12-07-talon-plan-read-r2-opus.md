Fresh Opus — blind round-2 read of the talon plan, an exported copy of ce0857da6

Read: `raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md` (Revision 2) whole, the round-2 brief,
the rulings D3376, D3374, D3373, D3241, D56, D489, D1408, D976, D340 (full rows), and the files the steps lean on
(`docsize.mjs` homes and walk-picture checks, `secrets-scan.mjs`, `.gitleaksignore`, `lean-copy.mjs`, the drawing
check's specs and the drawing scripts they run). Round 1's brief and reports are removed from this copy; I did not look
for them, nor at any other report in `D:/raptor-work/303/reports/`.

Run, read-only, from `D:/raptor-work/303/talon-r2-opus/` (scripts and outputs there):
- appendix A cut character for character from the plan by `extract.py` (no CR in it), run against backup 1 for `main`
  and the five open branches backup 1 holds (826 `claude/msq-b1-screens-135`, 840, 848, 880, 884; 917 is not in
  backup 1). 2 min 26 s. **It reproduces the plan's figures exactly:** `main` 101,186 pictures, 12,337.5 MB; kept
  5,027, 630.3 MB; dropped 96,159; 5,202 keep-list paths with the branches; 185 named-but-absent; 1,158 story-folder
  lines; every by-reason count as the plan states. The twelve named folders: all kept in full; D340's picture kept.
- `storydrop.py` — for each story-folder line, how many of its pictures are really dropped.
- `barenames.py` — pictures a story names file by file (a bare name, or a path relative to a walk folder the same file
  names), that the list drops. Output `barenames-main.tsv`.
- `group.py` — kept pictures grouped by folder for one reason only (`plans-only.txt`).
- `homes.py` — the document check's homes test (its suffix resolution) re-done over every picture token in the full
  rows' homes, before and after the drop: 1 token (D340's), resolves after. No red from homes.
- Folder-name and drawing-script sweeps (`dropped-main.txt`, `drawscript-folders.tsv`, `dsf.txt`).
The verifier (appendix C) and the filter (appendix B) were read, not run: there is no filtered history to run them on.

## Findings

### 1. Blocker — the keep list drops the deciding pictures an evidence sheet names one by one, when the sheet writes them relative to the walk folder (step 1.5, §The keep list rule (b), appendix A)

**Failure.** The plan states the rule as "a story keeps only a picture it names exactly, file name and all — D3374's
'the few pictures that decided something on its evidence sheet'", and tells him "each picture an evidence sheet names
one by one" stays. The script keeps a story's picture only when the full path from the walk folder appears in one
token (form 1, or form 2 with the path attached). Evidence sheets mostly name the folder once at the head and then each
deciding picture by its path inside it. Example, `raptor-port/docs/handpass/2026-11-08-oil-earn-board.md` line 4:
"Pictures: `docs/img/handpass/2026-11-08-oil-earn-board/`", then its roll-call rows: "W1.2–W1.8, A13 (phone) PASS —
`w1/W1.2-phone-words-on-now.png`" (lines 29–45). Every one of those is dropped. `OUTSTANDING.md` lines 3031, 3044 and
3054 name `…/2026-11-08-oil-earn-board/``w1/W1.3-pc-slider-off-now.png` (a Markdown break mid-path): form 1 stops at
the backtick, so the two open findings' pictures (`W1.3-pc-slider-off-now.png`, `A27-phone-desktop-layout.png`) go.
Measured on `main` (`barenames.py`): **1,161 dropped pictures, 125 MB, named file by file by top-level evidence sheets,
briefs, OUTSTANDING and the archives**; with the walkers' reports under `docs/handpass/parts/` too, 5,186 pictures,
644 MB. Against these, the plan's "the evidence sheets, exactly named, 186" is what the parser could see, not what the
sheets name. Which pictures stay then depends on how a sheet was typed, not on what decided something.

**Cause.** Appendix A resolves each token alone; a story's folder mention is discarded (`skipped`) before the file
names that follow it are read.

**Fix (exact change).** In appendix A, after a story file's three forms run: for every walk folder that file mentioned
(the `skipped` entries from that file, and folders of any form-1 token), match each token of the file ending in a
picture kind — a bare name or a relative path, after undoing a "``" break — against the pictures under that folder
(`r === folder + '/' + tok` or `r.startsWith(folder + '/') && r.endsWith('/' + tok)`), and keep a hit as
`b:<cls>:file-in-named-folder`. Decide and write down whether `docs/handpass/parts/` (walker reports, not the sheet)
counts: my recommendation is no — top-level sheets, briefs, `OUTSTANDING*.md`, `HANDOFF*.md` only — about +1,160
pictures, +125 MB. Correct "For him" ("each picture an evidence sheet names one by one"), the facts table and §The keep
list's figures to the new run. It is a blocker only because rehearsal 2 must run the final scripts (risk 4): fix
before rehearsal 2, not after.

### 2. Should-fix — approved drawings and question pictures that rules (a)–(d) miss (open point (b); step 1.5, rules (c) and (d), appendix A's `CLASSES`)

**Failure.** Two shapes of picture put to him are dropped because only a story names them by folder, or nothing read
names them at all:
- **Drawings made by the drawing and mock-up scripts under `raptor-port/scripts/handpass/`**, which the plan does not
  read ("they make pictures, they cite none") — but the `*-draw.mjs` / `*-mock.mjs` / `*-question*.mjs` scripts make
  the drawings, and write them into walk folders without "draw" or "mock" in the name. Example:
  `lw-postin-q23-6-draw.mjs` line 8 writes "its drawing of question 23" to `2026-11-27-lw-postin-q23` (28 pictures,
  all dropped, nothing else names the folder); `lw-postin-q28-draw.mjs` (14); `week-arrows-draw-d.mjs` →
  `2026-10-30-week-arrows` (50); `mock-input-defaults.mjs`, `mock-trk-reorder-drag.mjs`, `mock-rest-ring-copies.mjs`,
  `mock-win-middle.mjs`, `lw-approve-label-mock.mjs`, `lw-ring-colour-mock.mjs`, `mock-lw-top-700.mjs`;
  `lw-whole-leave-mock.mjs` writes the drawing options `title-cyan-one.png`, `title-bright-all.png`, `rec-one.png`… into
  `2026-10-28-lw-whole-leave/` — the plan calls "the folder's other 127" walk pictures; 10 of them are this mock's
  options. Measured: **291 dropped pictures, 37.6 MB, directly in the output folders of these scripts** (their walk
  subfolders aside). None of these folders shows in `story-folders-not-kept`, so the host's check at 1.5 cannot see
  them.
- **Question and proposal pictures named by a story by folder only:** `2026-10-05-save-note-controls/proposal` (90 — the
  before-and-after pictures behind D587, named in its sheet as "`…/proposal/`"), `2026-10-24-lw-r2/questions` (33 of
  37 dropped; D1355 "the rest of the questions as recommended" answered them), `2026-10-15-calendar-step-two/question`
  (13), `2026-10-23-lw-m2-looks/questions` (6), `2026-11-06-inputs-batch/question` (6), `2026-09-28-draft-pending/q10`
  and `q12` (8), the q23/q28 folders above. **208 pictures, 15 MB** by the folder-word rule below.
- **His own pictures outside `owner/` and `his-recording/`:** `2026-10-23-lw-m2-looks/his-look/` (7 — his iPhone's
  `d1278-tall-rows-iphone.png` and stills `fling-0-3s.png`… of his pinch report, OUTSTANDING-ARCHIVE line 6676).

**Cause.** Rule (d)'s word list and rule (c)'s two names; and `scripts/handpass/` read as "not a naming source".

**Fix (exact change).** (i) Rule (d)'s regex in appendix A becomes
`/(^|-)(draw|drawings?|mock(up)?s?|proposals?|questions?|q\d+)(-|$)/i`, its text in §The keep list saying so; (ii) rule
(c) also matches a segment `his-look` (or any segment beginning `his-` other than `his-screen`-style measuring names —
simplest: add `his-look` by name); (iii) a new class read as RECORD for folders only: files under
`raptor-port/scripts/handpass/` whose name matches `/(draw|mock|question|propos)/i` (not `drawer`), keeping the
pictures directly in each walk folder they name (not its subfolders). Cost about +500 pictures, about +55 MB. The
host lists each folder this adds in the 1.5 summary.

### 3. Should-fix — rehearsal 2 and the day share `K/day`, `K/final`, `K/after`; rehearsal 2 cannot run step 2.3 as written, and the day's verifier reads rehearsal 2's leftovers (steps 0.2, 1.5, 2.3, 3.1–3.4)

**Failure.** 0.2 runs "steps 2.2–2.5 and 3.1–3.8 exactly as written" — 2.3 compares `K/final/talon-keep-list.txt`
with `K/day/…`, which only step 1.5 makes, and 1.5 is not in rehearsal 2's list: the rehearsal either stops at 2.3 or
improvises. Then on the day the same folders are written again. Appendix A never empties its out-dir, and appendix C
V5 reads **every** `keep-*.tsv` in `K/final`: a rehearsal-only branch's file (826's, 917's — merged or gone by the
day) stays and is checked against that branch's new tip — a false FAIL if the branch moved after the rehearsal, or a
crash (`tree(NEW, undefined)`) if it is gone. Rehearsal 2's `commit-map` copy also sits in `K/final` until 2.5
overwrites it.

**Fix.** 0.2: rehearsal 2 also runs 1.5's command, and every K path in it is `K/r2/day`, `K/r2/final`, `K/r2/after`.
On the day: `K/<date>/day`, `K/<date>/final`, `K/<date>/after`. Appendix A's first lines refuse an out-dir that already
holds a `keep-*.tsv` (`if (existsSync(outDir) && readdirSync(outDir).some(f => /^keep-/.test(f))) throw …`); appendix
C prints the list of `keep-*.tsv` it read beside V5.

### 4. Should-fix — the first push lands on `load-1`, which becomes talon's default branch; its delete is refused and the ruleset would guard the wrong branch (steps 4.3, 5.4)

**Failure.** Talon is created empty (4.1). GitHub makes the first branch pushed into an empty project its default
branch. With the stretch route (expected now), that is `load-1`, pushed by the agent before his push of `main`. Then
`git push talon --delete load-1 …` is refused (a project's default branch cannot be deleted), and the check
`.default_branch reads main` fails with no step that sets it. Had the delete not been checked, 5.4's ruleset targets the
default branch (`~DEFAULT_BRANCH`) — `load-1`, not `main`.

**Fix.** In 4.3, after his push and before deleting the load branches: `gh api -X PATCH repos/seejiaokai/talon -f
default_branch=main`, read back with `-q .default_branch`; then delete the load branches. Add both to rehearsal 2's
trial-push line ("default branch set to `main`, load branches deleted, read back").

### 5. Should-fix — after the swap an old working copy can reattach to the new main folder by name (steps 7.1, 7.4, 7.5; risk 2)

**Failure.** 7.1 says every old copy is cut off because "its link points into the main folder's git store, where the
new project has no entry for it". A linked copy's `.git` file holds an absolute path,
`C:/Users/User/projects/Raptor/.git/worktrees/<name>`, `<name>` being the copy folder's last part (git adds a number
only when the name is taken in that store). After 7.4 that path is in talon's store; the first new copy made there
with the same last part — `copy`, `copy2`, `talon-work`, a chat folder's usual names — creates
`.git/worktrees/<name>`, and the old copy of that name runs git again, on the new copy's branch and index, with the
old copy's files on disk. A parked chat resuming in its old copy then sees its old files as changes; `git add -A` there
reads the old copy's own `.gitignore` (older than [WALK-PICS-TO-D] in most copies), so its walk pictures go in, and a
push sends them to talon — risk 2.

**Fix.** After 7.4 (the fresh chat's first job, 7.5): `git -C C:/Users/User/projects/Raptor-archive-<date> worktree
repair` — every old copy then points at the archive folder's store (old history, `origin` = Raptor, read-only after
(a)), and none can reach talon's. Read back: one old copy's `git -C <copy> rev-parse --git-common-dir` names the
archive folder. Reword 7.1's "cut off by itself" and risk 2 to this; the way back (renaming the folders back) adds the
same `repair` run from `Raptor`.

### 6. Note — "plans and specs" as a record keeps whole walks (rule (b); "For him")

Plans and specs keep every picture in any folder they name, and they name a walk's folder as "its pictures are in
`docs/img/handpass/<walk>/`". Kept by plans alone: 1,853 pictures, 233 MB, e.g. `2026-09-21-oil` (415, named by
`specs/2026-09-22-oil-fix-handoff.md`), `2026-09-28-change-recording/a1`, `a2`, `a1-rewalk`, `a2-rewalk`, `c` (771, by
`plans/2026-09-28-change-recording-plan.md` lines 44, 349, 370), `2026-09-27-one-door/walk3`…`walk7`. These are walk
pictures, not drawings, yet "For him" calls what stays "every approved drawing and mock-up picture that … a plan …
points to". Not a loss — the safe side — but against D3374 and about a tenth of talon's size, with `main` already near
GitHub's 2 GB a push. **Change:** either read plan and spec folder mentions as a story's (the exact files, patterns and
rules (a)/(d) still keep the drawings), or keep them and say in "For him" that about 1,850 old walk pictures stay
because plans point to their folders.

### 7. Note — the story-folders report is not what its name says (appendix A, step 1.5)

`story-folders-not-kept-main.tsv` has 1,158 lines, of which 130 name folders whose pictures are all kept by another
reason (`2026-11-07-pictures-round`, `2026-11-26-lw-postin-balance`, `2026-11-05-consistency-round4`…), and its count
is pictures matched, not pictures dropped. Read at 1.5, it points the host at kept folders and hides nothing of
finding 2's. **Change:** write it after all reasons are known, counting only pictures not on the list, and drop lines
that count 0.

### 8. Note — open point (a): the backlog's folder mentions

`OUTSTANDING.md`'s mentions drop 2,260 pictures, 235 MB. Most are not needed: 1,298 (154 MB) are
`2026-10-06-rest-blank-line`, named by `[EVIDENCE-RECORD-SIZE]` whose only question ("keep them whole?") D3374/D3376
answer; 369 are `2026-11-08-oil-earn-board` as a whole (its two named findings' pictures come back by finding 1's fix);
no item with look-only choices (D3241: `[BANNER-OLD-FINDS]`, `[AL-MARK-GAPS]`) names a walk folder. **Keep by hand**
(`extra-keep.txt`, each with its item) the narrow mentions of open, unfixed findings and of pictures still to be put
to him: `2026-11-08-board-layout/walk/c` (172, the keyboard pictures to be shown him, line 2950), `…/walk/b/
chromium-844x390` (19), `2026-11-24-words-r4-walk/d/d34-r3` (62), `2026-11-29-round3-words/C/run-5` (39),
`2026-11-20-multi-sqn-b1-fixread15/w4` (27), `2026-11-08-chat20-tracker/walk/s4-desktop-*-keyboard-crop.png` (33),
`2026-10-08-inputs-sans-calendar-check/H/x10-*.png` (18), `2026-12-03-sel-jump` (6),
`2026-11-17-lw-four-items/candidate-pair-days` (2): 378 pictures, about 24 MB; `2026-10-21-consistency-round3`
(215, 6.7 MB) is the host's call. And 6.2 closes `[EVIDENCE-RECORD-SIZE]` with a pointer to D3376 (D201).

### 9. Note — backup 1 is fetched without pruning, but steps 1.4 and 2.1 require its heads to equal GitHub's line for line

A branch deleted on GitHub after 6 Dec stays in backup 1, and both checks then stop the day with no instruction. Add
to 1.4: a head backup 1 has and `ls-remote` lacks is listed, and deleted from the talon mirror at 2.2 with
`refs/pull/*` (it stays in both backups); V1 then compares against `old-heads.txt`, not backup 1's heads.

### 10. Note — 7.6's file list follows renames

`git diff --name-status -z M <old tip>` reports a rename as one `R` entry with two paths, which "copy the old tip's
file in (or remove it)" does not cover. **Change:** `git diff --no-renames --name-status -z M <old tip>`.

### 11. Note — his steps (question 4)

- 6.5 (a), (b), (d) read as his clicks but say neither who does them nor what he sees. Make them the agent's, on his
  1.6 word: `gh pr close <n> -R seejiaokai/Raptor -c "…"` for each, `gh api -X DELETE repos/seejiaokai/Raptor/pages`,
  `gh repo archive seejiaokai/Raptor --yes`, each read back; he is told the old link now shows GitHub's "404".
- 7.4: "restart the PC and do 3–6" — if the Claude app opens at sign-in it holds the folder again: "after the restart,
  if the Claude app opened by itself, close it, then do 3–6".
- 6.4's Claude GitHub app path: github.com → your picture → Settings → Applications → Installed GitHub Apps → Claude →
  Configure → Repository access → add talon → Save.
- `talon-rehearsal`'s deletion (0.2, 8.2): say who deletes it and how (his clicks, as 4's way back, or `gh repo delete`
  if the agent's sign-in may).

### 12. Note — order and small text

- 0.4 says round 2 reads "this revision, with rehearsal 2's results in it"; round 2 is now, before rehearsal 2. If
  findings 1–3 change the scripts, the changed appendices get one fresh read before rehearsal 2 runs them, and 0.4
  says so.
- Risk 5 and 4.3 lean on "GitHub's push protection at 4.3"; the project's own push protection is switched on at 5.2,
  after the pushes — only the account-wide protection can act at 4.3. Say that, or move 5.2 to just after 4.1.

## The four questions

1. **Round-1 rows.** Rows 3, 5, 6, 8, 9, 10, 12 answered as stated (D340's picture kept; the homes check passes after
   the drop — measured). Row 1 half: the drawing and question folders of finding 2 and the deciding pictures of
   finding 1 are still dropped. Row 2 half: rehearsal 2 cannot run 2.3 as written (finding 3). Row 4: answered, but
   7.1's "cut off" claim does not hold (finding 5). Row 7: answered; finding 10. Row 11: answered; the load branches'
   delete fails (finding 4). Row 13: answered but for his steps' gaps (finding 11).
2. **The keep list.** Ran it; figures reproduce. Keeps what records name and what the drawing check holds; drops the
   deciding pictures sheets name by relative path (1), the script-made drawings, question pictures and one folder of
   his (2); keeps about 1,850 walk pictures because plans name their folders (6). (a) — finding 8. (b) — yes, finding 2.
3. **New faults:** findings 3, 4, 5, 9, 10, 12.
4. **His part:** finding 11; 1.4, 4.3 and 7.4 are otherwise spelled out with what he sees.

Not findings, checked: the filter driver's options and git-filter-repo's defaults (no replace refs; its removal of
`origin` touches only `refs/remotes/`); every one of the 12 allow-list commits is on a branch, so the re-key finds
each; the document check's homes and walk-picture checks hold on a filtered history; no drawing-check script reads a
walk-folder picture.

**Verdict: revise again** — fix 1–5 (1 before rehearsal 2), then rehearsal 2.
