# [CI-SPEED] plan — when GitHub runs every test and when only a touched area (fresh Fable, 11 Dec 26, for D3900)

Read-only; nothing was edited. My measuring scripts are in `C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\` (`graph.mjs`, `seam.mjs`, `seamfiles.mjs`, `prs.mjs`), run from `raptor-port/`.

## 0. The finding that shapes the plan

**Targeted runs would help far less than the "3–6 minutes" he was told.** Three measurements:

1. **The three apps are one clump through imports.** The scheduler's store imports the Leave War's and the Tracker's stores, and the app shell loads both pages. So `vitest related` is trustworthy but hardly selective:

| A change to… | Share of all unit-test time it "relates" to |
|---|---|
| any engine, state, command or undo file | 93–97% |
| a storage file (median) | 93% |
| a Leave War file (median; 75th centile 88%) | 71% |
| a scheduler screen file (median; 75th centile 88%) | 48% |
| a Tracker file (median) | 48% |

   For example, a Leave War screen file relates to 129 of 774 scheduler test files, which are 66% of the scheduler's unit time.

2. **Most jobs touch shared code.** Of the last 200 merges into `main`, 57 carried code. 47 of those touched shared code (mostly `engine/` and `state/`), 5 were Leave War only, 4 scheduler screens only and 1 Tracker only. Per commit the picture is the same (99 of 120). So about 1 code pull request in 6 could run targeted at all.

3. **A run takes as long as its slowest machine.** After option A every machine takes about the same time, so skipping areas frees machines but shortens the run only if the freed machines are given to the touched area.

**My recommendation:** the plan below is buildable and safe, but it saves about 2 minutes per in-between push on roughly 1 pull request in 6–10. It also adds moving parts to the guard on `main`. A bigger saving is in Part 2: `main`'s run after every merge re-tests files identical to those the pull request just passed, about 7 minutes on every code merge. Part 2 goes against your brief ("every run on `main` after a merge" is full), so it is put to him as a question and is not assumed.

## 1. The areas (Part 1)

The mode is decided by the "what changed" job from the whole pull request's change against `main`, as today. Any path not listed below means a full run.

| Area | Paths that belong to it | What a quick run executes | What it skips |
|---|---|---|---|
| Notes | today's list | nothing (unchanged) | everything |
| Leave War screens | `src/leavewar/**` except `state/`, `engine/`, `sync*`, `absences*`, `testing/`, `test-setup.ts` and any `.css`; `e2e/*leavewar*.spec.ts` | build, the reference suite, code check; `vitest related <changed files>` in both unit projects; `lw-phone` and `lw-desktop` whole; every unit test that reads files off disk | scheduler browser set, Tracker smoke, unrelated unit tests (about a third) |
| Tracker screens | `src/tracker/**` except `storage.js`, `fold.ts`, `role.js`, `undo-bridge.js`, `peoplewire.ts` and any `.css`; `e2e/trk-*.spec.ts` | build, the reference suite, code check; `vitest related`; Tracker smoke, both parts; `e2e/trk-scrollbars.spec.ts`; the file-reading unit tests | Leave War browser sets, the rest of the scheduler browser set, nearly all Leave War unit tests |
| Scheduler screens (`src/ui`) | **left out of stage 1** | — | — |

- **Why the exceptions force a full run:** the Leave War's store, engine, sync and absences files, and the Tracker's five files, are imported by the scheduler's own code (9 and 5 files directly, more through index files).
- **Why scheduler screens are left out:** only 4 of 57 merges; half or more of the unit tests still run; the whole scheduler browser set still runs; 53 of 145 screen files are also used by the Leave War. The saving is about 1 minute.
- **Where vitest's graph is trusted:** `.ts`, `.tsx`, `.js` and `.jsx` imports, on-demand imports included.
- **Where it is not trusted:**
  - Browser specs have no import link to the source, so they run by area, whole project.
  - CSS, data files, `public/`, `index.html`, package and config files always mean a full run.
  - 63 unit test files read source text off disk. A scan finds them and they run on every quick run.
  - The reference suite runs on every run (it takes seconds).
  - `e2e/app.ts` imports `src/leavewar/testing/eleven`, so `testing/` forces a full run.

## 2. What forces the full set

- **By path:** `src/engine`, `state`, `storage`, `command`, `undo`, `ui`, `testing`, `test-support`, the files directly under `src/`, every `.css`, `e2e/app.ts`, `package*.json`, the config files, `index.html`, `public/`, `sample-data/`, `reference/`, `scripts/**`, `.github/**`, `docs/held-by-tests.md`, the seam files above, and any path the map does not know.
- **By event:** every push to `main`; a manual run; an unreadable or empty change list.
- **The last run before "merge live": draft against ready.**
  - A chat opens its pull request as a draft (`gh pr create --draft`). Drafts get quick runs where the area allows.
  - Before asking for his look the chat runs `gh pr ready`. That event starts a full run, and every later push to a ready pull request is full.
  - He does nothing new.
- **If someone forgets:**
  - Forgetting `--draft` gives a full run on every push, which is today's behaviour.
  - Forgetting to mark it ready means GitHub itself refuses to merge a draft, and the required check is absent (see §3). The cost is one 7-minute wait after his "merge live". Nothing unsafe reaches `main`.
- **Why not the alternatives:** a label or a manual trigger can be forgotten in the unsafe direction, because the pull request would look green.
- **Nightly full run:** not needed while `main` runs in full at every merge. It is needed only if Part 2 is taken.

## 3. The safety nets

1. **The required check is absent on a quick run.** A skipped job counts as a pass to GitHub, so the verdict job cannot simply be skipped. Instead its name comes from the mode: "checks passed" on a full or notes-only run, "quick check — not the full check" otherwise. On a quick run the required name never appears, GitHub shows it as waiting, and the merge is refused.
   - To prove on a trial pull request before relying on it: that a job's `name:` can read `needs` outputs. If it cannot, a one-entry matrix carries the name instead.
2. **A draft cannot be merged.** This is GitHub's own rule and is independent of net 1.
3. **`main`'s run stays full** in Part 1.
4. **The verdict becomes plan-aware and fails closed.** Every leg the plan expected must have passed. On a full run a skipped leg is red, as today. A missing or garbled plan is red. A quick plan on a ready pull request is red, because the verdict works the mode out again itself.
5. **The register guard (D3392).**
   - Full run: unchanged; every row must have run and passed.
   - Quick run: a row that ran must have passed; a row that did not run is printed as "not checked this run (N)" and is not red; a missing report from an expected leg is red.
   - The quick verdict never carries the required name, so an unchecked row cannot reach `main`.
6. **What is lost:** a break in a skipped area is found at the ready run instead of at the push, and costs one extra full run (about 7 minutes). Nothing reaches `main` unchecked.

## 4. Savings (estimates; a full run is about 7 minutes after A)

| Change | Quick run | Machine time saved | How often (last 57 code merges) |
|---|---|---|---|
| Leave War screens only | about 4.5–5 min, with the freed machines splitting the Leave War sets finer; about 6 without | about a third | at most 5 |
| Tracker screens only | about 4.5–5 min (Tracker smoke timings were not measured) | about half | 1 |
| One scheduler screen | full, 7 min | none | 4 |
| A shared file | full, 7 min | none | 47 |

Side benefit: fewer machines per run means less queueing when two chats push together (1–4 minutes were measured lost to this).

## 5. Risks

| Risk | Consequence | Guard |
|---|---|---|
| The map misses a dependency (a file-reading test, CSS, a seam file added later) | a late red at the ready run | unknown paths mean full; a scan for file-reading tests; a test compares the seam list with the real cross-app imports, so a new one turns the Docs guard red |
| The name switch does not behave as assumed | a quick run could pass as the required check | proven on a trial pull request; the draft block is the second lock |
| The verdict or guard is loosened by mistake in quick mode | a skipped leg is read as a pass | failing-first tests (§8); Astra and a fresh Opus read; the full path stays as it is today |
| A chat marks ready late | he waits 7 minutes after "merge live" | a step in the shipping steps; the `Checks:` line of the closing report says "full run green on the last commit" |
| A notes-only pull request opened as a draft | it cannot merge itself | notes-only pull requests are opened ready |
| Flaky behaviour of `vitest related` with the timed splitter and `--shard` | a leg red or empty | `--passWithNoTests`; an expected leg with no report is red |
| The legs are no longer read from deploy.yml's text (the guard's F-H6) | the guard and the workflow disagree | one plan script is the single source for both; a test pins the full-mode legs to A's list |

## 6. Rulings

**Changed or narrowed:**
- **D1089** ("every area still checked on every run… areas are not skipped") is narrowed to full runs. A quick run on a draft may skip areas.
- **D1086** ("GitHub's run of the pull request is a job's full check") becomes: the run on the ready pull request's last commit is the full check.
- **D3392 / D3380:** the register is checked whole on every full run, not on every run.
- **Shipping loop (D1086, D1742):** the pull request opens as a draft and is marked ready before his look.

**Untouched:** D822, D902, D1091, D151.

**Not found:** D3357 has no row in this checkout or on `main`. The host should check the open branches.

**Proposed rule sentences:**
- "GitHub runs every test on a pull request marked ready, on every push to `main`, and whenever a change touches shared code; on a draft whose whole change sits in the Leave War's or the Tracker's own screens it runs only that area's tests. Nothing merges without a green full run on the last pushed commit."
- "A chat opens its pull request as a draft and marks it ready before asking for his look; a draft cannot merge. The register of rules held by tests is checked whole on every full run; a quick run checks only the tests it ran."

## 7. Questions for him

**Q1. In-between pushes of a one-area job.**
- When it happens: a chat fixing, say, only a Leave War screen pushes two or three times before your look. Each push waits about 7 minutes for GitHub.
- The decision: may those in-between pushes run only that area's tests (about 5 minutes), with every test still run before your look and after the merge?
- What you should know: this fits about 1 job in 6–10, because most jobs touch the shared rules and saved data.
- **A:** build it. **B (recommended):** do not build it now; the saving is small for the added machinery. Look again once the code is less interwoven.

**Q2. The repeat check after "merge live".**
- When it happens: on every code merge. You say "merge live", the job merges, and then GitHub runs every test again on exactly the files it has just passed. That is about 7 minutes before the GitHub link updates.
- The decision: when the merged files are proven identical to the ones already checked, may that repeat run be skipped?
- **A (recommended):** yes, as its own small job with its own red team, with one full run every night as a backstop. **B:** keep the repeat run.

## 8. Build outline (Part 1, if Q1 is A)

**Files:**
- New `raptor-port/scripts/ci/run-plan.mjs` and its test: the area map, the mode and the legs.
- `raptor-port/scripts/ci/checks-passed.mjs` and its test: writes the plan; plan-aware verdict.
- `.github/workflows/deploy.yml`: add `ready_for_review` to the triggers; matrices from the plan; unit legs use `vitest related`; the verdict's name from the mode.
- `raptor-port/scripts/held-by-runners.mjs` and its test: quick mode; legs taken from the plan.
- Documents: `.claude/rules/shipping.md`, `raptor-port/docs/shipping-steps.md`, `gates-and-deploy.md`, the head of `held-by-tests.md`, `file-map.md`, the How we work page, the rulings rows.

**Tests that must fail first:**
- The plan gives quick for a draft with only Leave War screen files.
- The plan gives full for each of: the same files on a ready pull request; one `state/` file; a `.css` file; an unknown path; an empty change list; `held-by-tests.md`; a seam file; a push to `main`.
- The verdict is red for each of: an expected leg skipped; a garbled plan; a quick plan on a ready pull request.
- The guard is red for a row that ran and failed in quick mode, and not red for a row that did not run.
- The seam list equals the real cross-app imports.

**Live proofs on trial pull requests:**
- A draft shows "checks passed" as waiting and the merge is refused.
- Marking it ready starts a full run.
- A scheduler test broken on purpose on a Leave War-only draft: the quick run is green, the ready run is red.

**Size:** about 10–14 hours of agent work and 8–12 GitHub runs. It is high risk because it changes the guard on `main`: Fable builds, Astra and a fresh Opus read, and it goes live only on his "merge live". Part 2 would be about 4–6 hours, as a separate job.
