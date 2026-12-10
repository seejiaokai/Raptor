Blind Opus read of 915e5be79 — [WALK-PICS-TO-D]

How I checked: I read the diff whole, the full rows of D3374, D3373, D2290, D2292, D3375 and D3376, and the talon plan's steps 0.4 and 2.3 and its rehearsal result. For the document check I read walkPictures() line by line. I also built throwaway repos with the selftest's makeRepo recipe in my scratchpad, using the real gate and the commit's .gitignore block. Results marked "proven" come from those repos. I changed nothing in the repo.

1. **should-fix — `raptor-port/scripts/docsize.mjs` walkPictures(), lines 1369, 1370, 1375 (`--diff-filter=A`).**
   - Failure: a re-drawn old walk picture gets into the project and the check passes it. Proven: with the rule committed, I rewrote a tracked picture under `docs/img/handpass/2026-10-01-old/`, ran `git add -A`, committed, and the gate said OK.
   - Cause: .gitignore never hides a tracked file, and the check only looks at added files (A), not changed ones (M).
   - This is not a corner case. The shared drivers default into old tracked folders. `scripts/handpass/lib.mjs` lines 11–12 default to `C:/Users/User/projects/Raptor/raptor-port/docs/img/handpass/2026-09-21-oil`, which holds 415 tracked pictures. `trk-lib.mjs` line 26 defaults to `docs/img/handpass/2026-09-23-tracker`, which holds 409. `e2e/leavewar.spec.ts` lines 8381 and 8385 rewrite two tracked pictures in `2026-10-27-lw-m4/d1444/` on every run.
   - Fix: change `'--diff-filter=A'` to `'--diff-filter=AM'` on all three lines. Proven with that fix:
     - the re-drawn picture fails;
     - a change made on an old branch before the rule, merged the way CI merges, still passes;
     - the forced-new case still fails.
   - The message's cure must change too, because `git rm --cached` on a changed old picture deletes it from the project. Append: `A changed OLD picture is put back with git restore --source=origin/main --staged --worktree -- <the file>.`
   - Add a selftest case: "an old walk picture re-drawn after the change", expected FAIL.
   - The lean-copy note (`note()`, last line) also still tells a helper to fetch the folder so the re-drawn picture commits. Replace from "A picture re-drawn in an OLD walk's folder" with: `A picture re-drawn in an OLD walk's folder is not saved either: point the script at the walk's folder on D. If one was written there, the commit guard stops the commit: fetch that folder (node ${SCRIPT} get <folder>), put it back with git checkout HEAD -- <folder>, then commit.` I have not checked how `get` treats an already-overwritten file.

2. **should-fix (Q1, leaves out what he ruled) — the shared walk drivers were not changed.**
   - D3374 says the scripts that commit walk pictures today are changed by this job, and the backlog item's "What" names "the walk scripts".
   - Failure: any walk run without `HP_SHOTS` writes into the project's old folders on C (then finding 1 applies). Those pictures are never in `D:/raptor-work/<chat>/walks/`, so the two-week keep and the sweep never see them.
   - Fix, in `lib.mjs` lines 11–12 and the same in `trk-lib.mjs` line 26: `export const SHOTS = process.env.HP_SHOTS || (() => { throw new Error("HP_SHOTS is not set: a walk's pictures go to D:/raptor-work/<chat>/walks/<date>-<job>/ (his D3374, docs/walk-scripts.md §5)") })()`

3. **should-fix (Q2) — `raptor-port/docs/walk-scripts.md` §6, first bullet (not edited).**
   - It says: "The first walk's pictures are the defect's evidence: commit them before the re-walk". That contradicts D3374 and the new §5.
   - Fix, the bolded sentence becomes: **"The first walk's pictures are the defect's evidence: copy those that show the fault to `docs/handpass/kept/<date>-<job>/` (§5) before the re-walk, and give the re-walk its own folder on D."**

4. **should-fix (Q2, Q3: the drawing check's records) — `walk-scripts.md` §10, "Run it after every change" (lines ~467–468, not edited).**
   - The guide's command is `--out docs/img/handpass/<date>-drawcheck-<screen>`. That folder is not named `drawcheck`, so .gitignore hides its side-by-side difference pictures (the D1426 pictures that go to him). Only `report.md` commits, linking pictures the project does not hold. Proven: `git status --ignored` showed the report as added and the difference picture as ignored, and forcing it in fails the check.
   - This contradicts the .gitignore comment ("the drawing check's record folders are saved as before"). It also differs from check.mjs's own default, `docs/img/handpass/drawcheck/<slug>`, which the exception does keep. There are 18 such `<date>-drawcheck-*` folders today.
   - Fix: `--out docs/img/handpass/<date>-<screen>/drawcheck`. This matches the .gitignore exception, check.mjs's default shape and talon step 2.3's kept rule.

5. **should-fix (Q5) — approved drawings already stored under `docs/img/handpass/` outside any drawcheck folder.**
   - Source code cites them as the approved drawing, for example:
     - `src/leavewar/ui/BalancesPage.tsx` and `PersonWindow.tsx`: "Drawn: docs/img/handpass/2026-11-26-lw-postin-balance/marked/q16-final-*.png";
     - `Chrome.tsx`: `…/2026-11-06-lw-cell-combos/draw/`;
     - `SelectSheet.tsx`: `…/2026-10-25-lw-drawings/drag-remarks/`;
     - also `…/2026-10-19-standby-flies/mock`.
   - In all, 990 tracked files sit in folders named draw, drawings, marked, approved or mock there.
   - Talon step 2.3 drops every one of them, but D3374 keeps approved drawings for good. The rehearsal's "every approved drawing present" check looked only at `docs/mock/` and the drawcheck folders. This change creates `kept/` but routes none of them there.
   - Not excluded by D56: this is not the app's demo data, and the harm is a planned deletion.
   - Fix, add to talon plan step 0.4 and to [WALK-PICS-TO-D]'s backlog entry: "Before step 2.3, every picture under `raptor-port/docs/img/handpass/` that a source comment, a ruling's full row, a look-only row or an evidence sheet names as an approved drawing or a deciding picture is copied to `raptor-port/docs/handpass/kept/<its folder>/` on main, and each citing line is pointed at the copy. The rehearsal's drawing check includes `kept/`."
   - Going forward, drawing scripts still default into walk folders, for example `scripts/handpass/alw-draw.mjs` with `docs/img/handpass/2026-12-01-al-look/draw`. .gitignore now hides a drawing made there without a word. Fix the last sentence of §5's new first bullet to: "a mock-up or drawing for his look, and any picture of the built app put to him to approve, goes under `docs/mock/<date>-<name>/`, never a walk folder."

6. **note — rebase blocks old work (Q4).**
   - Proven: a branch whose walk-picture commits predate the rule, rebased onto main, fails, because every rewritten commit now carries the rule.
   - Merging main in (D78) passes. Proven both ways: the CI shape (the pull request's merge commit, base = main's tip) and a branch that merges main in and then forces a new picture (fails correctly).
   - Fix: add to the gates-and-deploy paragraph, after "so older branches' walks pass": "— as long as such a branch brings `main` in by merge, never by rebase or cherry-pick, which re-dates its walk commits."

7. **note — no base means only staged pictures are checked (Q4).**
   - Proven: with no `main` or `origin/main` and no `DOCSGUARD_BASE`, a committed forced picture passes, because findBase returns HEAD.
   - GitHub's run sets the base, so CI still catches it. No fix needed beyond knowing it.

8. **note (Q2) — `raptor-port/scripts/lean-copy.test.mjs`, header line 4 and the test title at line 102.**
   - Both still say "a new walk's pictures save and commit in a lean copy". They pass only because the throwaway repo has no rule.
   - Fix the title to: "a new walk folder is inside a lean copy (the sparse rule only — .gitignore leaves its pictures out since D3374)", and the header to match.

9. **note — .gitignore is case-sensitive where `core.ignorecase` is false (Linux, Codex).**
   - Proven: `S.PNG` is staged by a plain `git add -A`, then failed as "forced in". The block is right, but the message is misleading.
   - Fix: after the existing lines (the first line must stay as it is, because the check finds the change by it), add `raptor-port/docs/img/handpass/**/*.[pP][nN][gG]` and the same bracket form for jpg, jpeg, webp, gif, mp4 and webm.

Other things checked:
- A file name ending `png"` cannot be created on Windows, so it is not a finding. Only the 34 such names already in history remain.
- A rename of an old picture inside the walk folder fails, and the message's cure would then delete it. Covered by the cure text in finding 1.
- Unrelated to this change: my local selftest run was cut off by my own time limit before the seven new cases. It showed one MISS in an existing merge scenario ("MOVE ON THE PAGES names the line (F4)"). I have not checked it further.

Q1: findings 2, 5. Q2: findings 3, 4, 8. Q3: finding 4 (the drawing check's pictures); the phone-tap picture, proof of a walk and the lean-copy commit guard are all kept, and nothing adds bulk — no other findings. Q4: findings 1, 6, 7, 9. Q5: findings 4, 5.