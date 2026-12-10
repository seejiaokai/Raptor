# Fresh Opus — blind read of the talon plan's scripts, appendices A–D, Revision 4

Reader: a fresh Opus, blind (no other review opened; nothing under `briefs/` dated 2026-12-07 read). Read only:
nothing in the project or the backups was changed. Work folder: `D:/raptor-work/303/talon-r5-opus/`.

## Verdict

**Not yet fit for rehearsal 2 — four changes first** (findings 1–4), then rehearsal 2 as planned. Findings 5–10 are
notes. B and C do what the plan says and agree with A. Run end to end on this PC, on a small made-up project with
awkward names, they passed. Shown a history with nothing filtered out, C failed it as it should.
The one real hole is in A: it drops deciding pictures that evidence sheets name — 90 on `main`, 196 across `main`
and the 110 branches. Rehearsal 2 proves the exact commands, so A has to be final before it runs.

## What was checked, and how

- **The four files:** taken out of the plan's appendices by a script and compared byte for byte with
  `D:/raptor-work/303/talon-r4-fable/` — all four identical; `extra-keep.txt` holds 28 tabs.
- **A on backup 1's `main`** (read-only, with D): exit 0 in 5 s. 101,186 pictures, **8,358 kept / 900.4 MB**, 92,828
  dropped, 588 named but absent — the plan's figures exactly. Output: `talon-r5-opus/out-main/`.
- **A, B and C end to end on this PC** (Git Bash; Python 3.14.7 with filter-repo from the user's own packages; git
  2.55.0.windows.5), on a made-up project in `talon-r5-opus/syn/`. It had 1,011 kept pictures and names with a space,
  `✕`, `é`, `#` and a folder with commas. It also had a renamed picture, a commit with a signature header, a merge and
  two branches. A kept what it should. B ran with exit 0 and removed `origin`. C: **ALL PASS**. All the awkward names
  came through the filter. C run against the unfiltered copy fails V3 (7 dropped pictures found, the `✕` one among
  them) and V4.
- **The name rules (a), (c), (d):** read side by side in A, B and C. They are the same in all three (folder and name
  tests, letter case, the `owner` / `his-` / `look` tests, the "proposed" name test).
- **Probes against backup 1** (scripts `probe*.mjs` in the work folder):
  - every dropped picture's full path written anywhere in the project;
  - the pictures with unusual characters in their names;
  - each "named but absent" line checked against pictures of the same name;
  - step 3.4 simulated on `main` with the filter's rule applied;
  - page attributes, and notes inside the walk folders;
  - code that builds a walk path after a variable;
  - submodules, UTF-16 text files, and two branch names that would share one output file.

## Findings

### 1. BLOCKER — A drops deciding pictures that evidence sheets name: 90 on `main`, 196 with all branches

**The failure.** `raptor-port/docs/handpass/2026-10-31-week-drag-edge-pan.md` names its walk by one sub-folder:
`docs/img/handpass/2026-10-31-week-drag-edge-pan/walk/` (line 59). Its results table then gives each check's picture
by its path inside the walk: row W1 PASS → `rewalk/w1-one-day.png` (line 73). That picture and the other nine
`rewalk/…` and `scrollbar/…` pictures of that table are **dropped**.

`raptor-port/docs/handpass/2026-10-11-group-input-one-row.md` §14 says "Pictures opened by the host:
`Edit Schedule-phone-lit1.png` before and after … `Edit Schedule-phone-tapped-note.png`". All four of those
pictures, in `warnring-before/` and `warnring-after/`, are **dropped**. These are D3374's "the few pictures that
decided something on its evidence sheet" — the very case form 4 exists for.

**The cause, in two parts.**
- Form 4 matches a picture only under the exact folders the file named (`const roots = [...mentioned]`). A file that
  names `top/walk/` does not cover `top/rewalk/x.png`.
- `RELNAME` cannot take a space or `#`, so a back-ticked name like `` `Edit Schedule-phone-lit1.png` `` is read as
  `Schedule-phone-lit1.png`, which matches nothing. Of the 496 pictures on `main` with a space, `#`, `,`, `+` or `✕`
  in their names, the list keeps none.

**The fix — two lines in appendix A, inside form 4:**
```js
      const roots = [...new Set([...mentioned].flatMap(d => [d, d.split('/')[0]]))]
      for (const m of [...text.matchAll(RELNAME), ...text.matchAll(/[`"']([^`"'\n]{1,200}?\.(?:png|jpe?g|gif|webp|mp4|webm))[`"']/gi)]) {
```
These replace `const roots = [...mentioned]` and `for (const m of text.matchAll(RELNAME)) {`. The patched script is
`talon-r5-opus/fix4.mjs`; it was made by `make-fix4.mjs` and run read-only.

**What the fix did when run.**
- `main`: 8,358 → **8,448 kept (+90, +6.2 MB)**, none lost. The added pictures include the 10 week-drag-edge-pan
  table pictures and the 4 "Edit Schedule" pictures. By walk: traffic-dot 32, week-drag-edge-pan 10, approvals-scroll
  6, talon-pages 6, warn-hide 6, and others (`fix4-added.txt`).
- `main` and all 110 branches: 10,171 → **10,367 paths (+196, +18.1 MB)**, none lost (`fix4-all-added.txt`).
- Some of the added pictures are same-named copies in sister sub-folders (`walk-build/` and `walk-tap/` of talon-pages).
  That costs little and leans the safe way.

**After the fix:** update §The keep list's form 4 wording ("a walk folder that the same file names" → "the walk folder
of any folder it names") and its figures, and re-run A once before rehearsal 2. The same widened match was also run
over every branch, limited to quoted names with unusual characters: the same four pictures appear on 38 branches and
nothing else (`probe3-all.txt`).

### 2. SHOULD-FIX — step 3.4's "byte-identical `keep-main.tsv`" will fail on the true new history

**The failure.** A was run on `main` as the new history will hold it (the tree with the filter's own rule applied;
`sim-after.mjs`). Five lines of `keep-main.tsv` change: the `2026-11-03-talon/names/0{1,2,3,4,6}-…png` pictures gain
the reason `b:mock-page:file-elsewhere` beside `e:extra`. Five "named but absent" lines go. 3.4 therefore stops the day
on a false alarm, and rehearsal 2 will stop there too.

**The cause.** `docs/mock/talon-loading-claw.html` links bare names such as `01-signin-phone.png`. Today several walk
pictures share each name, so A's "one picture alone ends so" fallback finds none. Once the same-named walk pictures
are dropped, the one left is unique.

**The fix.** In 3.4, compare the id and path only, and allow reasons to grow:
`cut -f1,2 R/final/keep-main.tsv | cmp - <(cut -f1,2 R/after/keep-main.tsv)`, the same for each live branch. "No new
named-but-absent line" stays as written.

### 3. SHOULD-FIX — the live-branch list can hold a branch that step 2.2 deletes, which stops the day at 2.3

**The cause.** Step 1.2 lists the live branches from **backup 1**: `--no-merged main`, made after 1.4's fetch, which
does not prune. Backup 1 keeps branches deleted on GitHub. A deleted branch that was never merged is therefore on
`live-branches.txt`, and also on `R/stale-heads.txt`. Step 2.2 then deletes it from the mirror.

**The failure.**
- At 2.3, A runs `git ls-tree -r <that branch>` on the mirror, throws, and writes nothing — the day stops.
- Forced past that, C's V5 fails with "made from a branch that is not in both histories".
- Rehearsal 2 cannot show this, because its `stale-heads.txt` is written empty.

**The fix.**
- Make 1.2 run explicitly after 1.4.
- Take the stale heads out of the list:
  `git -C B1 for-each-ref --no-merged main --format="%(refname:short)" refs/heads | grep -vx gh-pages | grep -vxF -f <(cut -f2 R/stale-heads.txt | sed "s#^refs/heads/##") > R/live-branches.txt`.
  An empty stale file must give an empty pattern list; test this once.
- In rehearsal 2, add one made-up stale, unmerged head to a scratch copy, to prove the line.

### 4. SHOULD-FIX — B rewrites whatever repository it is started in, with `--force`

**The hazard.** `talon-filter.py` takes no repository argument and passes `--force`, which skips filter-repo's
fresh-clone safety check. Helper shells start back in `…/Raptor/raptor-port` on every call. So a `cd` typed as a
separate call, or a failed `cd` that is not chained, runs the filter on the **main folder**: every branch's history
rewritten, `origin` removed, and, because the main folder is not bare, its working files reset — uncommitted work lost.

**The fix.** Give B the mirror's path and refuse anything else:
```python
import os, subprocess
repo = sys.argv[2]
os.chdir(repo)
bare = subprocess.run(['git', 'rev-parse', '--is-bare-repository'], capture_output=True, text=True).stdout.strip()
if bare != 'true' or not os.path.abspath(repo).replace('\\', '/').lower().startswith('d:/raptor-work/'):
    sys.exit('not a bare mirror under D:/raptor-work - nothing was run')
```
Step 2.4 becomes `python K/talon-filter.py R/final/talon-keep-list.txt D:/raptor-work/<chat>/talon.git`.

### 5. NOTE — `python -I` cannot run B

filter-repo is installed in the user's own Python packages, and `-I` switches those off. `python -I -c "import
git_filter_repo"` fails with ModuleNotFoundError (checked). Plain `python`, as 2.4 writes it, is right. It puts K, which
holds only our files, first on the search path. Add one line at 2.4 — "no `-I` here" — so the house habit is not
applied. If it were, it would fail loudly, not silently.

### 6. NOTE — escaped names in links

Percent codes are decoded one at a time, so a multi-byte name stays encoded: `✕` as `%E2%9C%95` never matches. Form 3
also cuts a link at `#`. Nothing is lost on `main` today: the 34 `✕` and 10 `#` pictures are named only by bare name in
walkers' reports, which by design keep nothing that way.
Fix in A: `text.replace(/(?:%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m) } catch { return m } })`.

### 7. NOTE — 2.3 compares against `R/day`, but 1.5 can make `R/day2` "the day's list"

Reword 2.3: compare with "the day's list (`R/day2/…` if the hand read made one)".

### 8. NOTE — C does not check that it read exactly the right keep files

C does not check that the keep files it read are exactly `main` plus `live-branches.txt`. Today that is a check by eye
at 3.1. Optional fix: a fifth argument, the live-branch list. Then fail unless the names in the `ref-*.txt` files equal
{`main`} plus that list.

### 9. NOTE — filter-repo removes commit signatures without a word

This was seen on the test project with git 2.55. Its default also rewrites old commit ids quoted in commit messages.
GitHub's signed merge commits will show as unverified in talon. Nothing is lost, but it is worth one line in "For him".

### 10. NOTE — form 5 reads only the same line

`(…/warnring-after/` on the line after the `img/handpass/…/warnring-before/` line is not counted as a mention. Finding
1's fix covers this case, because the walk folder itself becomes a root.

## Checked and found sound

- **B and A agree.** B's rule (path under the walk folders, a picture kind, not on the list, not kept by name) matches
  A's dropped list on `main`.
- **Names come through exactly.** The keep list is UTF-8 bytes, and filter-repo hands B the raw path. Names with `é`
  and `✕` came through the test intact.
- **C passes nothing it should not.** It cannot pass a history that lost a picture A listed:
  - V4 compares every branch tip file for file;
  - V5 checks id and path on every listed branch;
  - V3 reads both reachable objects and every path in the log.

  It does take A's word for what should be kept. That is by design, and it is why finding 1 matters.
- **filter-repo's defaults are safe here.** It leaves no replacement refs, which could otherwise confuse V3 or a push
  (`update-no-add`), and it removes `origin`.
- **No clashes or odd files.**
  - Branch names do not collide after the output-file name mapping, letter case ignored too, on Windows.
  - No submodules on `main` or any live branch.
  - No UTF-16 text file among those A reads.
  - No code builds a walk path after a variable with a leading `/`.
- **"Named but absent" is genuinely dead.** Only 6 of the 588 lines have a picture of the same file name anywhere, and
  in each case at least one picture of that name is kept.
- **Notes inside walk folders keep nothing, and need not.** A does not read them, by design. The few that use
  put-to-him words are walk results ("the picked mark"), not questions pages.

## The sample (question 4)

**20 dropped pictures** (random, seed 7). Each one is a numbered walk step, a tap, a rerun or a probe. None of their
file names appears in any file A reads (`git grep` outside the walk folders, the walk scripts and the walkers'
reports: 0 for each). All are plain walk pictures:
`2026-10-06-oil-work-start/B/dk-51-pair_Tp_Lr_unpub-redo-day-day.png`, `2026-11-14-code-tidy/new/s4-71-board-1-focused.png`,
`2026-11-18-multi-sqn-b1/w2/c2-p/t5-07-leavewar.png`, `2026-11-19-multi-sqn-b1-job2/w3/ab2/a02-ad2-several-open.png`,
`2026-12-03-traffic-frozen/B/A24-P-3-after-undo-move.png`, `2026-11-22-allavail-sans-posted/w4/run2/taps/w1-32-done-now-phone.png`,
`2026-09-30-dbrA/W5/b3-reorder-offers-restore.png`, `2026-11-22-allavail-sans-posted/w2/taps/s23-arm-gr-now-phone.png`,
`2026-11-03-inputs-batch-check/rewalk/w1/B/S08-desktop-1-settings-in-front-of-question.png`, `2026-10-08-inputs-sans-calendar-check/C/probe-inputs-day.png`,
`2026-10-08-inputs-sans-calendar-check/F/004-ph-p612-inputs-day-15jul.png`, `2026-11-26-msq-s4-walk/wc/r15c/024-desk-chromium-r15-back-legend.png`,
`2026-10-06-blank-times-absence/A/dk-21-s13_ATT_B_AMT_block_control_row_4_-list.png`, `2026-10-25-lw-night/w1/b1-phone-after-tap.png`,
`2026-09-24-amendment/w4/bid-desktop-07-undo-publish-lw.png`, `2026-11-27-end-time-guard/C01-P-remade-fri.png`,
`2026-11-03-inputs-batch-check/w2/A/S06-desktop-5-view.png`, `2026-11-26-sans-warnlines/B/run1-d2/plain-pl-14-armed-clip-desktop.png`,
`2026-10-30-board-escape-traffic/PW/30-topbar-undo-settled.png`, `2026-10-19-standby-flies/walk/C/C-13-0-baseline.png`.

**20 kept pictures** (random, seed 11). Each is justified by its stated reason:
- 5 by a drawing, look or question folder — `lw-cell-combos/draw`, `inputs-vet-check/look`, `keyboard-scroll/look`,
  `rules-check-q9`, `lw-postin-balance/q12`;
- 2 by a name saying "proposed";
- 1 by the drawing check's folder;
- 2 shown by a page — consistency-round3, pictures-round;
- 1 by a sheet naming it inside its folder;
- 1 by code naming its folder;
- 1 by the rulings naming its folder;
- 7 by a plan naming the whole walk folder — `2026-09-21-oil` ×2, `one-door/walk5`, `change-recording/a1`,
  `change-recording/mock`, `words-pass/survey`, `board-side-width`.

  The last group is the plan's known and stated cost ("kept for no other reason", his to overrule at 1.6), not a
  fault. One more is the known `look` over-keep of `2026-12-01-al-look/b/look`.

## Files

Everything is in `D:/raptor-work/303/talon-r5-opus/`:
- the scripts taken from the plan: `fromplan/`;
- the run on `main`: `out-main/`;
- the probes: `probe.mjs` to `probe5.mjs`, with their results in `probe-main*.txt|tsv` and `probe3-all.txt`;
- the step 3.4 simulation: `sim-after.mjs`, output in `out-after/`;
- finding 1's fix and its measures: `fix4.mjs`, `out-fix4/`, `out-fix4-all/`, `fix4-added.txt`, `fix4-all-added.txt`;
- the made-up test project: `syn/`.
