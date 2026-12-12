# Plan — [CHECKS-ON-GITHUB] (his D3500), [PROBES-ADAPTED-RED] first, and the secrets scan's whole-history timeout

Chat 364, 12 Dec 26. Opus 5.5 plans and builds; read blind by Astra (GPT-6.3 Astra) and a fresh Opus before any
build (`.github/` changes the checks workflow — `how-we-work.md` §Models and readers). Branch
`claude/checks-on-github-364`, level with `main` b062753a2. Live only on his "merge live" (`.github/` is never notes).
Coordination: [TEST-DIET]'s chat (350) confirmed no clash with `deploy.yml` / `secrets-scan.yml` (its only future
`deploy.yml` change, the `pc` job's side-by-side, waits for the private date, D3904); [MAIN-REPEAT-RUN] is held by no
chat; no open branch changes `.github/`, `breaks.mjs`, the probes or the secrets-scan scripts (checked 12 Dec 26).

**REVISION 1 (12 Dec 26, after the two blind reads) — read it first: where it differs from the stages below, it wins.**
The reads, word for word: `../briefs/2026-12-12-checks-on-github-plan-read-astra.md` (A) and
`../briefs/2026-12-12-checks-on-github-plan-read-opus.md` (O). Every finding is taken; how, finding by finding, in
§Revision 1 at the end. Stage 0 is done (commit a7a11b11c: both probes re-pointed to D2132/D2197 and D2521 — probe-side,
no app fault; all 6 green twice; perf 4/0 on `main`).

## What his ruling asks (D3500, full row read)

Tests and checks move from his PC to GitHub's machines as far as possible: one job, first the break tests split across
machines, and the two PC-only checks (the adapted browser probes, the speed check); then one small walk is tried on
GitHub. Walks stay on his PC (D1797) until he rules on that trial. Machine-minutes measured and told to him before the
project goes private.

## Order of work — four stages, each red-first, each its own commit

### Stage 0 — [PROBES-ADAPTED-RED]: all six adapted probes green on the newest `main`

Without this, stage 2's job starts red. Running now on a build of `main` b062753a2 (port 4364, under the checks lock):
the probes twice, the speed check once (logs `D:/raptor-work/364/`).
- For each failure (`audit-async` check 12, the Inputs list 46 rows where its model holds 48; `drop-async` B6, a drop
  back on one's own seat says nothing): find whether the app or the probe is out of date. Search the rulings and the
  backlog for the behaviour first (a list that now draws two entries as one row, a ruling that silenced the note); if a
  ruling explains it, the probe changes — its contract re-read against the ruling, never just loosened, the ruling
  named in the probe's comment. Otherwise the app is wrong: a failing test first, then the fix, and that is an app
  change, sized by the bug-check order on its own.
- Done when `npm run probes:adapted` ends `all 6 adapted probes passed` twice running on this branch's build.

### Stage 1 — the break tests as a hand-started GitHub job (`.github/workflows/breaks.yml`, new)

- **Started by hand only** (`workflow_dispatch`), on the branch under test: `gh workflow run breaks.yml --ref <branch>
  -f list=scripts/handpass/breaks/<list>.json [-f only=1,4,7] [-f machines=4]`. The branch must be pushed (the list and
  the code it breaks); a branch made before this lands needs `main` brought in first (the workflow file must be on it).
  A dispatch run does not cancel or restart the pull request's own checks (another event, its own concurrency group).
- **Jobs:** `plan` → `break` (a matrix, one per machine) → `report`.
  - `plan` (ubuntu-latest, sparse checkout of `raptor-port/scripts/`): `node scripts/ci/breaks-plan.mjs <list> <only>
    <machines>` reads the list, refuses (red, with the reason) a file that is not a unit-break list (a browser or walk
    list — an object with `spec` / `walk` — is out of scope for now, see "Not in this plan"), a list missing or empty,
    `only` naming a number the list lacks, machines outside 1–8. It deals the breaks to machines by their cost (the
    count of test files each names — a break's run time is roughly its files'), largest first to the least-loaded
    machine, and writes the matrix: each machine its numbers. Every chosen number lands on exactly one machine.
  - `break` (ubuntu-latest, `fail-fast: false`, contents read-only, `persist-credentials: false` — the job cannot push;
    nothing broken leaves the machine): checkout without the pictures (`docs/img`, `docs/handpass`, `docs/mock` left
    out; `scripts/handpass/` kept — the lists live there), Node 22 with the npm cache, `npm ci`, then
    `node scripts/handpass/breaks.mjs <list> <its numbers> --json results/breaks-<k>.json`. Then a step that is red if
    `git status --porcelain` shows any file changed — the restore proven on the machine itself. Uploads its JSON.
  - `report` (`if: always()`): downloads every machine's JSON and prints one table to the run's summary — each break's
    number, name, result (CAUGHT / NOT CAUGHT / SKIPPED / ERROR) and the first failing test names; red if any break is
    not CAUGHT, if any machine failed, or if the numbers reported differ from the numbers planned (none lost, none
    doubled). The chat reads the summary (`gh run view <id>`) and the JSON (`gh run download`) — the same facts the PC
    run prints.
- **`breaks.mjs`** gains `--json <file>` (writes its `out` list, plus `{ machine, seconds }` per break) — nothing else
  changes; run without it, it prints as today. Its per-break `timeout: 240000` stays.
- **Tests, red first:** `scripts/ci/breaks-plan.test.mjs` (`node --test`): every number on exactly one machine; the
  cost balance (the heaviest machine within one break of the ideal); each refusal above; `only` honoured. The report's
  check of planned-against-reported numbers is a function in the same file, tested the same way. Run in the `build`
  job's planner step beside `e2e-parts.test.mjs` (seconds).
- **Proof on GitHub:** a run of a real list already run on his PC — `draft-count-doc-words.json` (its PC run's time in
  the sheet `docs/handpass/2026-12-11-draft-count-and-doc-words.md`) — on 4 machines: same verdicts as on the PC,
  wall time and machine-minutes recorded. And one planted miss: the same list with one break whose `tests` name a file
  that cannot see it, so the run must end red with that number NOT CAUGHT (done on a throwaway list file in the run's
  input, never committed).

### Stage 2 — the adapted probes and the speed check on every pull request (`deploy.yml`, job `probes`)

- **One script for both machines:** `scripts/ci/probes-gate.mjs` — serves `dist` with `vite preview` on a given port
  (`--strictPort`), waits for it on every loopback address (the Tracker smoke's lesson, 12 Nov 26), runs
  `npm run probes:adapted` then `npm run perf` with `PORT_URL` set, stops the server whatever happens, and exits red if
  either was red. Prints both outputs whole. Cross-platform (the `pc` job's shell is `cmd`).
- **GitHub job `probes`:** the same container, `runs-on`, fonts, TZ and condition as `tracker` (Playwright's image —
  the probes and the speed check launch Chromium; their `/opt/pw-browsers` path does not exist there, so Playwright's
  own browser in the image is used, as in the smoke); checkout without the pictures and `scripts/handpass/`; `npm ci`;
  "Browser image" check; `npm run build`; `node scripts/ci/probes-gate.mjs --port 4173` with `PERF_TRIALS=1` (the
  speed check's timings are printed, never asserted, since 10 Aug 26; its four assertions — two node ceilings, two
  behaviour checks — are counts, the same on any machine). Time limit 20 minutes, to be cut once measured.
- **The verdict:** `probes` joins `GATES` and `SPLIT` in `scripts/ci/checks-passed.mjs` and the `needs` of
  `checks-passed` — a skipped or red `probes` fails a code change exactly as a skipped `tracker` does. Its test
  (`checks-passed.test.mjs`) gains the cases first: red when `probes` failed, red when skipped on a split run, green
  when the `pc` job passed (once private).
- **The `pc` job too:** a step "Adapted probes and speed check" after "Browser tests", `node scripts/ci/probes-gate.mjs
  --port 4274`, so going private (D3904) does not silently drop the two checks. That job does not run today (the
  project is public); chat 350 ([TEST-DIET]) is told, as its only future change is to that job.
- **Docs that say these are PC-only, corrected in the same change:** `docs/gates-and-deploy.md` (the gate table's
  `probes:adapted` row and "do NOT serve themselves"), `raptor-port/CLAUDE.md` (the gates line), `docs/probe-sweep.md`
  §how to run, `docs/shipping-steps.md` §The checks (what GitHub's run covers), `.claude/rules/shipping.md` only if a
  line there names them (it does not today — checked by grep before writing), `docs/file-map.md` (two new scripts, one
  workflow), `docs/walk-scripts.md` §9 and the bug-check order §8.4 (how to start the break job, read its summary).

### Stage 3 — the walk trial (one small walk on GitHub, measured against the same walk on his PC)

- After stages 0–2 are built and green. A hand-started workflow `walk-trial.yml`: Playwright's container, build, serve,
  run ONE existing self-contained walk script (chosen then: short, no fixtures beyond its own, pictures to a folder), its
  pictures and its JSON uploaded as the run's download. The same script then run on his PC under the lock.
- Measured: wall time (start to pictures in hand), the chat's tokens for each (the start, the wait, the download, the
  host opening the pictures), what each found, machine-minutes. Reported to him side by side; walks stay on his PC
  (D1797) until he rules. Nothing about walkers changes in this branch.

### Stage S — the secrets scan's whole-history step (from chat 361, pull request 826)

**What happened (read from the runs, 11 Dec 26):** on pull request 826 every push re-scans the whole history (the batch
changes `.gitleaksignore`, one of the scan's own files). The two runs that passed took 14 and 23 minutes: "Download the
whole history" about 2 minutes, the history scan 4 to 6. The two that ran out of the 45 minutes: the download step
finished in **under a second** — it downloaded nothing — and the history scan then fetched every old file one at a
time (the log's killed `git-remote-https`), never finishing. Why the one-go download did nothing twice that afternoon
is not known; the fix does not depend on knowing it. The change scan itself took 6 to 15 minutes on 826 (1,585 commits'
files fetched one at a time); a secret was never found.

**The fix:**
1. **Never crawl:** both scans run git with `GIT_NO_LAZY_FETCH=1` once the bulk download has run, so a file the
   download missed is an immediate, named error, never a 40-minute crawl (git 2.45 and later; the runner has 2.56).
2. **Prove the download:** `secrets-scan.mjs` gains `missing` — counts the objects still missing
   (`git rev-list --objects --all --missing=print`, lines starting `?`). The download step runs the fetch, then the
   count; if any are missing it fetches once more (not quiet, so the log shows what came), counts again, and is red
   with the count if still short: "the download left N files missing — re-run the job".
3. **Download first when the change is big:** "Decide what to scan" also counts the change's commits; the bulk
   download runs before the change scan when the whole history is to be read OR the change has more than 300 commits
   (2 minutes in one go against 6 to 15 one by one). A small change keeps today's path (a minute, nothing downloaded).
4. **The time limit:** 45 → 30 minutes, its note rewritten with the measured times (download 2, history scan 4–6,
   change scan under 2 once downloaded). Room for twice the worst measured run.
5. **Unchanged:** what turns the check red, what is scanned, the triggers (a change to `.gitleaksignore` still reads
   the whole history on each push of that pull request — about 10 minutes now, beside the 6-minute checks; a reader
   may argue for narrowing it, which I have not done because it is a design D1408's reviewers approved and a history
   finding on a pull request only warns).
6. **Tests, red first:** the self-test gains a case built from a partial clone over `file://` with
   `uploadpack.allowFilter`: `missing` counts the absent files; a history scan with lazy fetching off and files missing
   ends red at once with a message naming the download, never green and never waiting (the test's own time limit 60 s).
7. Filed as `[SECRETS-HISTORY-DOWNLOAD]` in `OUTSTANDING.md`; `docs/gates-and-deploy.md` §the secrets scan gains the
   trap ("a whole-history scan that runs past its limit: read the download step's time first").

## Checks of this plan's own work

- Each stage: its tests red first, then green; `npm run build`; for `.github/` changes, the workflow proven by a real
  run on the pull request (stage 2's job must go green on it, and red on a planted failure pushed and reverted on a
  throwaway branch — never on this one while its checks run); stage 1 by the two dispatch runs above; stage S by a
  hand-started whole-history run on this branch (it changes the scan's files, so the pull request's own run reads the
  whole history too) — time recorded.
- The bug-check order's checklist decides the tier when the build is done (expected LOOK — no screen changes, unless
  stage 0 turns out to be an app fault, which is then WALK-sized on its own).
- Machine-minutes per pull request before and after, read from GitHub's run timings, told to him for [REPO-PRIVATE].

## Not in this plan (filed, not built)

- Browser and walk break lists (`breaks-browser.mjs`, `breaks-walk.mjs`) on GitHub: each break rebuilds the app, so
  they split well across machines too — a follow-up once stage 1 has run real lists (filed: `[BREAKS-BROWSER-ON-GITHUB]`).
- Moving walks themselves: stage 3's trial only; his ruling after.

## Revision 1 — the two blind reads, finding by finding (12 Dec 26)

Every finding was checked against the code before it was taken; none is set aside. A = Astra, O = the fresh Opus.

**Order of the build (changed):** stage S first (a fault fix to a merge gate, under D1408, riding with this batch by
D490 — its own commits and its own evidence, told to him as outside D3500: A-L3, O-L9), then stage 2, then stage 1, then
stage 3. Stage 0 is done.

### Stage S, the secrets scan
- **The download covers what the check counts (A-H4, O-H2 — high).** The bulk download fetches every ref the clone
  holds: `+refs/heads/*`, `+refs/tags/*` and, when `GITHUB_REF` is not a branch, `+$GITHUB_REF:refs/remotes/tested`
  (the pull request's test merge — its auto-merged files exist on no branch), with `--prune`; the missing count walks
  the same refs. A self-test case plants a fake only in an auto-merged file of a test merge: after the download
  `missing` is 0 and the landed pass finds the fake; a tag-only file likewise.
- **The missing count is streamed (A-M4):** `git rev-list --objects --all --missing=print` read line by line by a spawned
  process, counting lines that start `?`, git's own exit required 0 — a failed or cut-off count is an error, never 0;
  no object id is printed.
- **A scan that stops part-way is red with a named reason (A-H5, O-M4 — high):** `pass()` rejects `scanned < expected`
  (today they match: 1583/1583; history 10423 against 10419, so only a shortfall counts); `commitsWithAdditions` is
  wrapped so a git failure becomes "files missing — the download did not finish", in the summary. A stand-in scanner
  `partial` (reads half the range, otherwise a clean report) must turn both the change and the history scan red; the
  self-test asserts the summary line, not only the exit.
- **The retry (O-L10, and chat 361's ask):** after the bulk fetch, if anything is missing: fetch the missing ids
  themselves in batches (`git fetch origin <ids…>`, the filter off), count again; red with the count only if still
  short. Each network command bounded by `timeout`.
- **The time limit stays 45 (A-M5)** until two pull-request runs that read the whole history have been measured with
  the fix; each step's time and the missing counts before and after are printed, so the diagnosis is proved or
  disproved by the next run, not assumed. Then cut, with the figures.
- **The small change** (under 300 commits, no scan file touched) keeps today's path, lazy fetching on, tested
  separately.

### Stage 2, the probes and the speed check
- **The speed check fails when a check fails (A-H1, O-H1 — high; confirmed: `perf-port.cjs` ends without an exit
  code).** `process.exit(fail ? 1 : 0)`, and it also fails unless exactly four checks ran; red first by a planted
  board-ceiling breach and a planted behaviour break, each alone. This also fixes his PC's `npm run perf`, which has
  never been able to go red — told to him; `docs/gates-and-deploy.md` says so.
- **`probes-gate.mjs` reads the tallies too**, requiring "all 6 adapted probes passed" and "4 passed · 0 failed"; it
  refuses a port already answering and checks its own server is still alive (O-L8).
- **GitHub's 20 machines (O-M3):** a pull request's run already asks for 21 at once. Measured first: the job alone
  (install, build, probes, perf); if tracker + probes in one container stays within the run's longest leg plus two
  minutes, the probes run as steps of the `tracker` job (no new machine, no change to the verdict lists); otherwise a
  job of its own, added to `GATES`/`SPLIT` and `needs` as planned, its queue cost told to him.
- **Flakiness first (O-L7):** the job runs the probes three times on its first measuring run; it joins the verdict only
  if all three pass (the probes gate `main`, and `pages.yml` publishes the link only after `main`'s run passes).
- **The verdict tests (A):** cancelled and missing `probes` cases added; the `pc` job's step is required.
- **Documents also changed (A-L2, O-M5):** the root `README.md` ("too slow for CI"), `raptor-port/README.md` ("not in
  CI"), `docs/guide-full.md` §Future development and DevOps, the browser-image notes in `deploy.yml` and
  `docs/gates-and-deploy.md`. `.claude/skills/session-handoff/SKILL.md` line 264 ("not in CI … Unfinished") is a working
  guide: its change is drafted, read blind by Astra and a fresh Opus, and goes to him for approval — not merged with
  this job unless he approves it.

### Stage 1, the break tests
- **Proving a new hand-started workflow (A-H2, O-M1):** GitHub starts a manual workflow only once its file is on
  `main`. So the trial runs on a throwaway branch `claude/breaks-trial-364` through a temporary `push` trigger limited
  to that branch, its inputs read from a committed trial file there; the trigger is taken out before the final read,
  and the first manual start is verified after his "merge live". Same for stage 3's walk trial.
- **A catch is a real catch (A-H3, O-M2 — high):** each machine first runs the union of its breaks' test files
  unbroken; any failure there makes its breaks ERROR ("the guard suite fails unbroken: <files>"). Each break runs vitest
  with its JSON reporter to a file: CAUGHT only when the run finished, every file loaded and at least one assertion
  failed (its names reported); a timeout, a file that did not load or a missing report is ERROR whatever the printed
  tally. `breaks.mjs` gains this behind `--json` (the PC run without it prints as today, plus the same unbroken run).
- **The planner (A-M1, O-L1, O-L5, O-L6):** machines capped at the number of breaks, no empty assignment; a repeated
  `n`, a break with no tests, an `only` naming a number twice or one the list lacks — each refused; `breaks.mjs`
  refuses an empty number list under `--json`; `--json <file>` parsed apart from the numbers; cost from
  `src/testing/unit-times.ts` (a file not listed costs the median); its tests carry their own fixtures (the `build`
  job's checkout leaves `scripts/handpass/` out).
- **The jobs (A-M3, O-L4):** the planner's matrix and expected numbers are job outputs; `report` needs both `plan`
  and `break`; each machine's artifact a unique name with `overwrite: true`, required to exist; a machine checked against
  its own numbers, missing / cancelled / malformed / unexpected results each red; `timeout-minutes` on every job (break:
  per-break 4 minutes × its count, capped at 120); inputs passed through `env:`, never `${{ inputs.* }}` inside `run:`;
  the clean-tree check runs `if: always()`.
- **The planted miss (A-M2, O-L2):** generated inside the trial job from the committed list — an input `plant=<n>`
  swaps that break's `tests` for a file that cannot see it (`src/testing/shard-plan.test.ts`); that number must come
  back NOT CAUGHT and the run red.
- **The comparison (A-L1):** the same whole list on the same commit, on his PC (under the lock, set-up included) and on
  GitHub — elapsed time and machine-minutes apart.

### Stage 2's and stage 3's planted failures (O-L3)
A throwaway branch starts no checks: its planted red is run by starting `deploy.yml` by hand on that branch (it is on
`main`, so that works), the plant reverted after.

### The check tier (A-L3)
Decided by the bug-check checklist when the build is done, from the actual change — not assumed LOOK; no screen
changes, the browser-facing part being the probes themselves.
