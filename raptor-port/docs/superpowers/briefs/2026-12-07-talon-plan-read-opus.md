Blind Opus red-team of the talon plan (2026-12-06-github-shrink-talon-plan.md)

Everything below was checked against `origin/main` (f148f9c2e), backup 1 and the rehearsal copy on D. All reads were read-only.

## Findings

**1. Blocker. Steps 2.3, 3.3, 0.1 and "For him": the filter rule throws away approved drawings and most of the drawing check's pictures.**
- **Failure:** step 2.3 copies the lean-copy rule, which drops every picture under `raptor-port/docs/img/handpass/` unless it sits in a folder named exactly `drawcheck` or `drawcheck-records`. The lean copies could use that rule because a lean copy can fetch any picture back with `get`. A history rewrite cannot. Things on `main` that go:
  - **Drawings cited as the approved drawing:**
    - `2026-12-04-traffic-marks/drawing/*.webp`: the walk brief and the code-read brief call these "The approved drawing". The rehearsal kept them only because it left `.webp` out; step 2.3 adds `.webp`.
    - `2026-11-07-pictures-round/`: 180 files on main, 26 in the rehearsal.
    - The `DRAWCHECK_APPROVED` input folders of six drawing-check specs (`cr4`, `inp-add-right`, `oil-earn-board`, `sched-marks`, `chat9-tracker`, `lwsf`). `record.mjs` compares its replays against these.
    - The drawings of record cited in `ui-contracts.md` (for example `2026-10-17-till-switch/`), in source comments and tests (`lw-postin-balance/marked/`, `lw-drawings/multi-day/`, `trk-flex-legend/`, `standby-flies/mock/`, `2026-11-08-board-keys/walk/003-narrow-q1-proposed.png`), and in plans (`lw-whole-leave/v2-all.png`).
  - **Approved mock-up pages that will show broken images:** pages under `raptor-port/docs/mock/` embed pictures from handpass. `undo-topbar.html` has 34 such pictures; `changes-window.html`, `rally-box.html`, `2026-11-28-day-window-more/` and others have more. The check in 0.1 ("mock/ byte-identical") passes while these pages show broken images.
  - **717 drawing-check pictures:** they sit in folders named `<date>-drawcheck-<x>/`, `drawcheck-e/`, `drawcheck-fix2/`, `drawcheck-access-wait/` and similar (28 such folders). Evidence sheets cite their reports. The exact-name rule drops them all, which contradicts "For him" ("the drawing check's own pictures").
  - **His own pictures:** `…/owner/` and `…/his-recording/`, which record faults he found himself.
- **Rough size:** counted folder by folder, the folders that code, contracts, mock-ups, rulings and plans cite hold about 6,400 pictures and about 670 MB on main.
- **Cause:** D3374 and D3376 keep "every approved drawing" for good. The plan assumes all of them live in `mock/` or in the exact-name drawcheck folders.
- **Change:**
  - Step 2.3 becomes: "Drop the media files under handpass except a **keep list**:
    - (a) any path with a folder whose name contains `drawcheck`;
    - (b) every handpass file or folder named by a tracked non-picture file outside the walk folders — `docs/mock/`, `src/`, `e2e/`, `scripts/drawcheck/`, `ui-contracts.md`, `design-practices.md`, every rulings row (full and archive), and `superpowers/plans` and `specs` — on `main` and on each carried-over branch, found by script;
    - (c) `owner/` and `his-recording/` folders.
    The list and its size are saved to `D:/raptor-work/keep/talon-keep-list.txt` and put to him at 1.5."
  - Add to 3.3: "every keep-list path is present on the new `main` with the same blob id; each `docs/mock` page that embeds a handpass picture opens with no missing image."
  - Correct the "For him" sentence.

**2. Blocker. Steps 0.1, 2.3 and 3.1: the command to be run was never rehearsed, and most of 0.1's checks were never done.**
- **Failure:** the recorded rehearsal callback leaves out `.webp`, so it kept 32 `.webp` files. It also ran with default pruning: its commit map holds 11 commits mapped to nothing, all picture-only walk commits, and `main` went from 9,278 to 9,267 commits. Step 2.3 says "run the rehearsal's proven filter command", but adds `.webp` and `--prune-empty never --prune-degenerate never`. Step 3.1's "same count on main" would fail with the proven command and pass only with one never run.
- The rehearsal result also records no run of: `docsize`, the Docs guard's self-tests, the drawing-check tests, the blob-identity check, gitleaks with the re-keyed list, or the trial push (its time and the 2 GB limit).
- **Change:** in 0.1, "re-run the rehearsal with the exact final command (step 1's keep-list callback and both prune flags), its text pasted verbatim into this file, and every 0.1 result recorded". In 2.3, "run the command pasted in 0.1, unchanged". Add to 1.5: "not asked until every 0.1 line has a result."

**3. Should-fix. Steps 3.5 and 6.3: the document check will be red on talon.**
- **Failure:** D340's live full row (`.claude/decisions-full/scheduler.md`) names `raptor-port/docs/img/handpass/2026-09-28-draft-pending/byitem/byitem-mockup.png` as a home. The homes check in `docsize.mjs` fails every row whose home file is missing ("names … as a home, and no such file exists"). That makes the Docs guard red on every talon pull request and the end-of-turn check red in every chat.
- **Cause:** that picture is dropped by the filter.
- **Change:** finding 1's keep list (b) must include files named in rulings rows. Add to 3.5: "`npm run docsize` green on the new main — the rehearsal never ran it".

**4. Should-fix. Step 6.2's list of old-address notes is incomplete.**
- **Failure:** `raptor-port/docs/shipping-steps.md` lines 76 and 109 still name `/Raptor/`. That is the guide every merge opens: it says where the preview link is, and its "done means live" check fetches `https://seejiaokai.github.io/Raptor/`. After the switch, a chat checks the old site. If 8.3(b) is not done, the stale old app answers. `scripts/handpass/live-check.mjs` and `bre-pages-check.mjs` also default to `/Raptor/`.
- **Change:** add these three files to the table and to 6.2. `shipping-steps.md` is a working guide, which is already covered by 6.2's two reads.

**5. Should-fix. Step 7.1: the deletion breaks D3373 and can silently lose walk pictures.**
- **Failure:** 7.1 removes 19 other chats' working copies, Codex's included. D3373 says a chat never deletes another chat's copies, results are never deleted, and the sweep deletes only on his go. 7.1's check (`git status --porcelain`, as in 1.3) does not list ignored files. The [WALK-PICS-TO-D] change now ignores walk pictures inside handpass, so a copy holding a fresh walk's pictures loses them with `git worktree remove` without a word.
- **Change:**
  - Put the list of copies to remove into 1.5's go.
  - In each copy, run `git status --porcelain --ignored` (leaving out `node_modules` and `dist*`) and copy any pictures, logs and reports to `D:/raptor-work/keep/<copy>/` first.
  - Re-create Codex's copy from talon in 7.2.

**6. Should-fix. Steps 3.5, 6.1, 7.2 and 7.7: clones miss the line-ending setting, and 7.4 carries over only one setting.**
- **Failure:** the rehearsal proved a fresh clone fails the tests unless `core.autocrlf=false` is set, but none of these steps' clone commands sets it. The main folder's own settings also include `user.name` and `user.email` (Claude / noreply), `core.autocrlf=false` and `extensions.worktreeConfig=true`. Step 7.4 carries over only `push.default`.
- **Change:** every clone becomes `git clone -c core.autocrlf=false …`. Step 7.4 sets all five values and reads them back.

**7. Should-fix. Steps 4.5 to 7: the old project is checked for new pushes only once.**
- **Failure:** OLD's heads are compared only at 4.5. Hours follow (the up-to-45-minute scan, his look, the Vercel clicks) while OLD is still writable and still "the working project". A push made in that time is stranded.
- **Change:**
  - Repeat the `old-heads.txt` comparison right before 7.1 and again before 7.3; any difference goes the 7.6 route.
  - If he chooses 8.3(a), archive Raptor right after 6.5, not at the end.
  - On his go, close Raptor's carried-over pull requests with a pointer to talon.

**8. Should-fix. Steps 6.2 and 7.5: this chat writes outside its own checkout, and its git stops working at 7.3.**
- **Failure:** the app has a known guard that refuses Write and Edit into another worktree (memory note `one-checkout-per-session`). Step 6.2 edits in `D:/raptor-work/<chat>/talon-work`, and 7.5 works in the new main folder. After the swap in 7.3, this chat's copy points at `.git/worktrees/<name>` inside the NEW main folder, where no such entry exists, so git there stops working entirely.
- **Change:**
  - Prove in the rehearsal that writes into a separate clone are allowed, or have a fresh chat started in `talon-work` do 6.2.
  - Push this chat's handoff pull request from `talon-work` before 7.3, never after.
  - From 7.4 on, the work goes to the fresh chat in the new main folder.

**9. Should-fix. Step 4.4: the push guard refuses "by name families".**
- **Failure:** the push guard refuses any refspec containing `*` ("sends every matching branch, main among them").
- **Change:** "in batches of explicit branch names taken from `old-heads.txt` minus `main` and `gh-pages`, about 50 a push; never a wildcard." The guard looks up each name on GitHub, so small batches keep it inside its time limit.

**10. Should-fix. Steps 1.4, 4.3, 6.4, 7.3, 7.7 and 8.1: his steps are not spelled out enough (question 5).**
- **1.4:** a 10 GB file cannot go on a FAT32 drive; Windows says "file too large for the destination file system". Tell him to use an NTFS or exFAT drive, or OneDrive. To read the size to the byte: right-click the file → Properties → "Size: … (N bytes)".
- **4.3:**
  - Give him the literal line, with the chat number filled in, and say which terminal to use.
  - Warn him a GitHub sign-in window may appear.
  - Say what success looks like (`* [new branch] main -> main`) and how long it takes (the trial push's measured time, which is still unknown).
  - Say what a refusal looks like.
- **6.4:** add the Disconnect confirmation, and what he sees afterwards: Settings → Git shows `seejiaokai/talon`.
- **7.3, by-hand route:** closing the app ends this chat. Give him the fresh chat's opening line before he closes it.
- **7.7:** spell out who does the other devices, and the steps for the cloud environment's repository list (in his Settings).
- **8.1:** drop "a throwaway attempt by him" to push to main; read the ruleset back through the API instead.
- **iPhone:** if he has a Home Screen icon for `/Raptor/`, he replaces it.

**11. Should-fix. Step 5 and the table: a collaborator is missing.**
- **Failure:** Raptor has a collaborator, `OverFridge`, with write access. The table does not list it and step 5 does not add it to talon.
- **Change:** add it to the table. In 5.1, invite it to talon on his word, or record that it is not needed.

**12. Note. Step 6.2's bug-check tier.**
- **Failure:** `pages.yml`'s `--base` lines are not comments; they change how the GitHub link is built.
- **Change:** state tier LOOK. 6.3's opening of `/talon/pr/1/` (phone and desktop, with pictures) is the look, and it gives 8.4 its `Walk:` line.

**13. Note. The "Not determined" section.**
- **The 34 files ending `png"`:** this is only git's quoted display of names that contain ✕. They are ordinary `.png` files, and the rehearsal dropped them; none is left.
- **Upper-case endings and other kinds:** the rehearsal's whole history holds no other media under handpass outside drawcheck except the 32 `.webp`. The case question is settled.
- **Change:** the 3.2 and 3.3 scripts read names with `-c core.quotepath=false` or `-z`.

**14. Note. The table's "11,239 commits".**
- **Failure:** this figure matches nothing in backup 1, which has 11,588 commits on all refs, 11,202 on branches and 9,278 on `main`.
- **Change:** 3.1 counts `rev-list --count --branches`, without `gh-pages`, old against new.

**15. Note. Step 8.3(b) and saved data.**
- Unpublishing `/Raptor/` should follow right after `/talon/` serves (6.5), not at the end.
- Preview saved data is named by pull request number (`pr-N`) only. Once talon reaches about 910, its previews will share names with Raptor's old preview spaces. This is demo data and trivial, but worth a line.

**16. Note. Step 2.1 and Risk 1.**
- Cloning from backup 1 with `--no-local` (just refreshed and checked against OLD) avoids a 10 GB download; 4.5's comparison still catches any drift.
- Risk 1's "the only cure is a third project" is not right. Deleting talon and creating it again under the same name works, as long as no real work has started there.

## Question 3: steps that cannot be undone, and what is proven before each

- **7.1, removing the working copies:** only 1.3's porcelain check comes first, which does not see ignored files (finding 5).
- **Making talon the working project (6.5 onwards):** after real work starts there, a dropped drawing can only be added back as a new commit, never into history. Before it, the only proofs are `mock/` and exact-name drawcheck folders being identical. That cannot catch finding 1.
- **8.2 deletions:** these wait for his go two weeks later. That is adequate.
- Everything else can be undone: creating the repository, pushing to it, the GitHub settings, the Vercel switch, the folder swap, archiving and unpublishing.

## Top three risks, worst first

1. Approved drawings, mock-up pictures, ruling homes and about 700 drawing-check pictures leave talon's history for good. The rule is wrong (finding 1), and none of the checks can see it.
2. The filter command that will actually run has never been rehearsed (`.webp`, pruning), and most of 0.1's checks are missing (findings 2 and 3).
3. Work and pictures get lost around the switch: other chats' copies deleted, ignored walk pictures with them, and pushes to OLD after 4.5 stranded (findings 5 and 7).

## Questions with no findings

All five questions have findings.
