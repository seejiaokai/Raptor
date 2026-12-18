# Fresh Opus blind read of the [CHECKS-ON-GITHUB] plan (chat 364, 12 Dec 26) — its report, saved word for word

Blind read (fresh Opus) of `raptor-port/docs/superpowers/plans/2026-12-12-checks-on-github-plan.md`, on the copy at D:/raptor-work/364/copy-plan. Read-only: I changed no file. I read the brief, the plan, every live file the brief names, the three backlog items, D3500, D1797, D1408, D1086 and D3904 (full rows), walk-scripts §9 and gates-and-deploy. I checked the four secrets-scan runs with `gh` read-only: step timings, both timed-out runs' logs and one passing run's log. I triggered nothing.

**Verdict:** the plan is sound in shape, but it is not ready to build as written. Two findings would let a check give the wrong answer, and one blocks the plan's own proofs.

## High

**H1. A failed speed check would read as passed.**
- **What runs:** `probes-gate.mjs` runs `npm run perf` and "exits red if either was red".
- **What happens:** `probes/perf-port.cjs` never exits non-zero when its four assertions fail. It prints `${pass} passed · ${fail} failed` and then `perf-port done`, and exits 0. Its only `process.exit(1)` is in the `.catch` for a crash (line 402). The six adapted probes and `run-all.cjs` do exit 1 on a failure; perf alone does not. The gate table's "perf 4/0" has always been read from the printed tally, never from the exit code.
- **Result:** a board DOM over the 1150 ceiling, or a broken behaviour check B or D, passes the new `probes` job on GitHub and the new step in the `pc` job.
- **Fix:**
  - Add `process.exit(fail ? 1 : 0)` after `b.close()` in `perf-port.cjs`. Red first: plant a ceiling breach and show exit 1.
  - Or, as well, have `probes-gate.mjs` read the tally and require exactly "4 passed · 0 failed".
  - Add "perf 4/0" to stage 0's done line. Today it only requires the probes twice, so stage 2 could start red on perf.

**H2. The secrets-scan fix would go red, permanently, on ordinary pull requests.**
- **The cause:** the download fetches only `+refs/heads/*`. On a pull request, the checkout also fetches GitHub's test merge commit, blobless (`+<sha>:refs/remotes/pull/826/merge`, seen in run 48825280912's log). That ref is in `--all`, and the change scan's "landed" pass diffs that same merge commit against the base.
- **When it bites:** whenever the pull request is behind `main` and a file was changed on both sides and merged cleanly. OUTSTANDING.md, HANDOFF.md, file-map.md and the rulings files do this almost every time. The merge commit then holds file versions that exist on no branch, so the bulk download never fetches them.
- **What happens then:**
  1. The new `missing` count over `--all` stays above 0 after the second fetch, so the step is red with "re-run the job" — and a re-run can never pass.
  2. With lazy fetching off, the landed pass of the change scan fails on a missing file. That is the merge gate: every pull request over 300 commits, or touching the scan's own files, would be blocked.
- **The plan's proofs would not show it:** the planned proof is a hand-started run, which has no merge ref. The pull request's own run happens to be safe whenever the branch is level with `main`. Run 826's merge tree equalled its head (the compare API shows no difference), which is why the passing runs never met this.
- **Fix:**
  - Add the merge commit to the download on `pull_request` (`+refs/pull/<n>/merge:refs/remotes/pull/<n>/merge`, or `+$GITHUB_SHA:…`).
  - Add `--prune`, so a branch deleted or force-pushed between checkout and download does not leave unfetchable commits in `--all` (low on its own).
  - Add a self-test case: a test merge that auto-merges a file changed on both sides must give `missing` 0 after the download, and the landed pass must find a planted fake there.

## Medium

**M1. The new hand-started workflows cannot be started from the branch before they reach `main`.**
- GitHub only accepts a manual run (`workflow_dispatch`) for a workflow file that exists on the default branch. `breaks.yml` and `walk-trial.yml` are new, so `gh workflow run breaks.yml --ref claude/checks-on-github-364` will be refused.
- That blocks stage 1's two proof runs (and stage 3) before "merge live", so the plan's own checks cannot be done in the order written.
- The secrets-scan proof is unaffected, because that file is already on `main`.
- **Fix:** either land `breaks.yml` first as its own small step on his word, or add a temporary `pull_request` trigger whose jobs do nothing (a run usually registers the workflow so a manual run then works — verify), taken out before merge. Say which in the plan.

**M2. The break job never runs its tests unbroken first, so an unrelated failure counts as a catch.**
- `breaks.mjs` scores CAUGHT whenever the run exits non-zero with any failed test. Walk-scripts §9 requires "Prove the list runs before trusting its reds" — run the guard suite once unbroken.
- On GitHub a test can fail regardless of the break: a test reading a file in a left-out picture folder (gates-and-deploy warns this "fails on GitHub only"), a timing-sensitive file under load, or a branch dispatched before its own checks are green. Every break naming that file would then read CAUGHT.
- **Fix:** each machine first runs the union of its breaks' test files unbroken. It goes red ("the guard suite fails unbroken: <files>") if any fail, and the report shows it.

**M3. A new `probes` job goes past the 20 machines GitHub allows at once.**
- Pull request run 48947824367 already asked for 21 jobs at once: "code check" queued 4m07s and "unit (raptor 3/6)" 54s. Tracker is the long pole at about 6.7 minutes.
- A 22nd job would queue until a unit leg frees (about 4 minutes in). Then it runs install, build, six probes and perf, and could become the new long pole. [CI-SPEED] (D3900) just merged the Tracker halves precisely to stay within 20. The plan gives no expected run time (only "20 minutes, to be cut").
- **Fix:** count the machines in the plan and measure the job alone first. Consider running the probes inside an existing container job, or say plainly what one more queued leg costs.

**M4. A scan that stops part-way is only stopped by an accident, with no summary.**
- `pass()` rejects only `scanned === 0`. With lazy fetching off, `git log -p` can stop mid-history on a missing file. Gitleaks may then report a partial scan with a non-zero commit count rather than fail (it logs git's errors as `[git] …`).
- What turns it red today is `commitsWithAdditions()` throwing uncaught from `execFileSync`. That gives a stack trace with no summary and no named message — not the "message naming the download" the plan promises.
- **Fix:**
  - In `pass()`, treat `g.scanned < expected` as an error. The two match today: "1583 commits scanned (1583 add lines)".
  - Wrap `commitsWithAdditions` so its failure becomes a named error ("files missing — the download did not finish").
  - The new self-test case should assert the summary line, not just a non-zero exit.

**M5. Missed documents.**
- The root `README.md` says the probes and perf "are too slow for CI".
- `raptor-port/README.md` says the browser path "is **not** in CI".
- `.claude/skills/session-handoff/SKILL.md` says probes and perf are "not in CI, so a UI or validation change shipped without them is Unfinished".
- The skill line would keep sending every handoff back to his PC, against D3500. Because it is a skill (a working guide), it needs its own reads and his approval, so the plan should name it.

## Low

- **L1. A machine with no breaks runs the whole list.** With `only=1` and `machines=4`, the planner could emit machines with no numbers. `breaks.mjs <list> "" --json f` then makes `only` null and runs every break, so breaks are counted twice. The report catches it, but the run goes red for the wrong reason. **Fix:** cap machines at the number of breaks, and have `breaks.mjs` refuse an empty number list when `--json` is given. Also refuse a list with a repeated `n` — none of the 52 unit lists today has one; I checked.
- **L2. The planted-miss proof has no way in.** "A throwaway list file in the run's input, never committed" — but the only input is `list=<path>`. Add an input that carries the list's JSON, or commit it on a throwaway branch.
- **L3. The planted failure for stage 2 starts nothing on a throwaway branch.** A branch without a pull request runs no checks. Say how it will run: start `deploy.yml` by hand on that branch (it is on `main`, so that works) or open a draft pull request.
- **L4. The break job's settings.**
  - Add a `timeout-minutes` (every test job carries one, [CI-SMOKE-TIMEOUT]; a list of 20 breaks at 240 s each could run 80 minutes).
  - Set `overwrite: true` on its upload, so "re-run failed jobs" does not clash on the file name.
  - Pass `list`, `only` and `machines` through `env:`, not `${{ inputs.* }}` inside `run:`.
  - Starting it while a pull request's checks run makes both queue on the same 20 machines.
- **L5. The planner's test must carry its own fixtures.** It runs in the `build` job, whose checkout leaves out `scripts/handpass/`, so it must not read the real break lists.
- **L6. A truer cost than the file count.** Measured unit-file times already exist in `src/testing/unit-times.ts`; the Leave War's heavy files dominate the true cost.
- **L7. Measure how often the probes flake before they join the verdict.** They also gate `main`, and `pages.yml` publishes the GitHub link only after `main`'s run passes. A flake would block the link and "done".
- **L8. On his PC the speed check could test another server's build.** `probes-gate` "waits on every loopback address": if 4274 is already answering, the wait succeeds and it tests that server. Check the port is free first and that the `vite preview` process is still alive.
- **L9. Stage S is outside D3500.** It is a fault fix to a merge gate, carried on this branch. That is allowed as a same-area find riding with the batch (D490), but tell him so plainly and keep its evidence separate.
- **L10. A second identical fetch may fail the same way.** Both bad runs were consecutive that afternoon, so the cause may persist. Consider a fallback that fetches the still-missing files by their ids in batches (`git backfill`, on the runner's git 2.56, or a fetch of the missing ids), not only a second `--refetch`.

## Checked and found sound

- **Notes-only and the verdict (Q3):**
  - A notes-only change returns passed before any gate is read, so a skipped `probes` cannot block it.
  - A skipped, missing, red or cancelled `probes` on a code change fails.
  - Forgetting to add it to `needs` fails safe (counted as "missing").
  - On a private repo, `pc` passing still passes.
  - Neither the runner guard's nor the shard test's reading of `deploy.yml` is disturbed by a new job without a matrix.
- **Nothing broken can leave a break machine (Q2):**
  - read-only token, `persist-credentials: false`, results only in a JSON artifact;
  - `results/` is git-ignored, so the `git status --porcelain` check is meaningful;
  - stored line endings come out the same on Linux (no global autocrlf; the CRLF `find` strings match a file stored CRLF);
  - a crash or timeout loses no number silently — the report's planned-against-reported check catches it.
- **The secrets diagnosis (Q4) is supported:**
  - passing runs 48751129067 and 48746633427: download 2m10s and 2m15s, history scan 4m16s and 6m03s, change scan 6.7 and 14.4 minutes;
  - timed-out runs 48825280912 and 48833907609: download 0.6s and about 1s, then about 45 minutes in the history scan until cut off;
  - the second's orphan list includes `git-remote-https`, i.e. lazy fetching was going on;
  - same runner image (20261129.29.1) and git 2.56.1 in every run, so nothing on the runner changed between the good and bad runs.
- **Lazy fetching off does not break a small change** that never downloads, as the plan words it (off only after a download). The problem case is H2.
- **Public log:** nothing new is exposed. Fetch progress, counts, object ids and branch names are public already, and no file contents are printed.
- **The Playwright container, port and browser path for `probes`:** sound.
  - The probes fall back to Playwright's own browser in the image when `/opt/pw-browsers` is absent.
  - `require('playwright')` resolves through `@playwright/test` 1.62.1, matching the image.
  - Vite's `base: './'` serves at root.
  - `reference/` is checked out (it is not one of the four left-out folders).
- **Scope (Q5):** stages 1–3 stay inside D3500. The walk trial runs one walk and leaves D1797 unchanged, and machine-minutes are reported before the project goes private.
