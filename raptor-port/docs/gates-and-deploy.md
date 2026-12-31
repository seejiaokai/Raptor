# The gates and the deploy — how they run, and how they mislead

**Tier 2: read it before trusting or re-running a red gate, and before touching the workflows or the runner.**
Moved WHOLE on 24 Sep 26 (D138, D140) from `HANDOFF.md` (§Gate status's per-gate table and its traps; §Deploy)
so the handoff every chat reads holds only the current baseline. The CURRENT counts stay in `HANDOFF.md`
§Gate baseline; how to run the gates is `raptor-port/CLAUDE.md` §Build & verify.

**THE CHECKS ON GITHUB, AS SPLIT ON 13 Oct 26 (owner D822 — "Yes speed up the checks").** Nine merges in one afternoon took about three hours: `unit (raptor)` ran on ONE machine for 17 to 19 minutes (473 files, 8,129 tests — it was 4m38s when the jobs were first split) and every pull request waited on it. Now: the raptor unit tests run as FOUR shards and the raptor browser tests as TWO, and the Leave War's unit tests as FOUR (`.github/workflows/deploy.yml` — on the first run with the split its heavier half took 15m28s and was the slowest leg), so a pull request shows SEVENTEEN passing checks, not eleven — count them (`gh pr checks <n>`); and `.impeccable/**` is skipped like the documents, so a change of documents and the design skill's settings runs the Docs guard alone. A pull request based on another branch still runs NO checks until it is pointed at `main` and pushed to. Still to do, filed: merging finished jobs as one pull request and making the record files merge without clashing — `OUTSTANDING.md` `[MERGE-ONCE-RECORDS]`.

**SPLIT AGAIN ON 20 Oct 26 (owner D1089, D1091 — "don't download the photos to save time").** Every GitHub leg spent 2 to 4 minutes only checking out the code: the repository is 4.7 GB at one commit, 4.4 GB of it the walks' pictures and saved looks. Each leg now checks out without `raptor-port/docs/img`, `docs/handpass`, `docs/mock` and `scripts/handpass` (a sparse checkout, 79 MB; no gate reads them — the unit tests read only written guides in `raptor-port/docs`, which stay), and the slow legs are split again: the raptor unit tests in SIX, the raptor browser tests in FOUR, the Leave War desktop browser tests in TWO — nineteen legs at once (the free plan allows twenty), so a pull request shows TWENTY-TWO passing checks with the Docs guard and Vercel's. **A test that starts reading a file in one of those four folders fails on GitHub only** — keep test inputs out of them. Measured on pull request 546's run: **5m53s** end to end (8m53s to 10m04s on the four runs of 19 Oct 26), running exactly what main’s last run did: 676 unit files and 12,004 unit tests, 893 browser tests (61 skipped, as before), the Tracker’s 453 checks; each leg's setup about 30 seconds. The slowest legs are now the Tracker smoke (one serial script, 5m50s) and the raptor unit share 2/6 (5m35s — the split is by a hash of each file's path, not by time); splitting either alone would save under a minute.

**THE TRACKER SMOKE IN TWO, the night of 20 Oct 26 (D1089, D1092).** `scripts/tracker/smoke.mjs` takes `SMOKE_PART`: 1 runs the checks up to the suite's own "Back to a clean slate", 2 the checks from it on (it opens the app itself first), unset the whole suite in order — `npm run smoke:tracker` and his PC's runner as before. The helpers both parts call sit above both parts. Proved on a served build: part 1 310 passed, part 2 143, the whole 453 — the same 453 check names. GitHub runs `tracker (smoke 1/2)` and `(2/2)`: twenty legs, and the Docs guard makes 21 against the free plan's 20 side by side — one leg waits a minute or two for a machine (the blind read, L1); a further split should merge two legs first. Run alone, part 1 makes the suite's two catch-all checks (page errors, failed requests) itself — 312 checks, part 2 143. **The lock picks the browser tests' port ([GATELOCK-STALE-PORT], the same night):** `gatelock.mjs run`, and `exec` of a command that serves the bundle (`playwright test`, `test:e2e`, `smoke:tracker`), use E2E_PORT and SMOKE_PORT if set and free, refuse a set one that is already answering (Playwright would reuse it — another chat's old build tested), and choose a free one (4300–4349, 4350–4399) when unset, printing them. Pinned by `src/testing/gatelock-port.test.ts`.

**THE UNIT LEGS SPLIT BY TIME, 21 Oct 26 ([CI-UNIT-SHARE-2-6], under D1089).** vitest's own `--shard` cuts the file list into equal counts by a hash of each path, so one share drew the heavy files — `unit (raptor 2/6)` ran 5m19s to 5m28s and set the whole run's time while `unit (raptor 1/6)` ran under 2 minutes. The same six raptor and four Leave War shares now split by each file's measured time on GitHub: `src/testing/shard-plan.ts` (the heaviest first, each to the lightest share; a file not in the times goes to the share its path's hash names), wired as vitest's sequencer in `vite.config.ts` (`src/testing/timed-sequencer.ts` — it acts only on a `--shard` run, where it also starts the longest files first; his PC's `npm test` runs every file in vitest's own order). The times are `src/testing/unit-times.ts`, written by `node scripts/unit-times.mjs <green run id>…` (`--check` prints the predicted share loads without writing). **The traps:** the times go stale as files grow — when the unit legs drift apart again (`gh run view <id> --json jobs`), rewrite them from a green run; a share added to or taken from the matrix must keep each project's list `1/n` to `n/n` — `src/testing/shard-plan.test.ts` reads the matrix from `deploy.yml` and fails otherwise, and proves every unit file lands in exactly one share; the real-run proof is the sum of each project's legs' "Test Files" counts against `npx vitest list --project <p> --filesOnly` (which itself does not shard). The measured result: `docs/handpass/2026-10-21-checks.md`. **The scheduler's (raptor) legs are EIGHT since 25 Dec 26:** with the multi-squadron guard's tests the six took 13 to 20 minutes, and three runs were cut at the 20-minute limit with every test passed. A leg cut so is run again (`gh run rerun <run> --failed`); its "held by the runners" and "checks passed" are red only because of it.

**THE SCHEDULER'S BROWSER LEGS SPLIT BY TIME, AND THE TIMES REFRESHED, 11 Dec 26 ([CI-SPEED], his D3900; the measure `docs/superpowers/briefs/2026-12-11-ci-speed-measure.md`).** Playwright's `--shard` gave the four `geometry (raptor k/4)` legs equal counts of tests but 682 to 1401 s of test time; they are now `part: k/4` legs, each a list of whole files of about equal measured time (`scripts/ci/e2e-parts.mjs`, times in `scripts/ci/e2e-times.json`, written by `node scripts/e2e-times.mjs <green run id>…`; `node scripts/ci/e2e-parts.mjs show raptor 4` prints the plan). The Leave War phone set is in two shards like the desktop set, and the Tracker smoke back on one machine (about 6 minutes), so the run asks for no more machines at once than before (the free plan runs 20; the first run with the extra leg waited 3.3 minutes for one — run 48670865890, about 7.6 minutes of work in 10.8). The Leave War unit set was tried in three to free a machine instead: a share took 11.1 minutes (run 48672806906) — its heavy files each want a whole core — so it stays four. The unit times were rewritten from five runs (1,342 files). **The traps:** the browser times go stale like the unit times — refresh both when the legs drift apart; a spec file in a subfolder or with a name of other characters than letters, digits, dots, dashes and underscores turns the part's leg red before any test runs ("is not a plain file name directly in the test folder") — fix the name, never the check; a leg red with "the report does not hold exactly its files" ran other files than its plan; a part left out of the matrix is red in the build job (`e2e-parts.test.mjs`, the parts 1 to n once each); the runner guard reads a part from its report's metadata (`playwright.config.ts`, `E2E_PART`), so a part run by hand without it is refused.

**THE TESTS' TOOLS MADE FASTER, FOURTEEN UNIT PARTS AND NINE BROWSER PARTS, 28 Dec 26 ([CHECKS-TIDY], his D4638; the plan `docs/superpowers/plans/2026-12-28-faster-checks-plan.md`, the figures `docs/handpass/2026-12-28-faster-checks.md`).** 60 to 78% of the slowest test files' time went inside the test tools. Two are changed, one line each in `src/testing/marks-guard.ts`: `fast-select.ts` answers a few plain page searches by its own walk and hands every other, and every doubtful one, to jsdom; `react-traces.ts` holds React's debug traces in the state React falls back to by itself. The scheduler's unit tests run in TEN parts, the Leave War's in four, the scheduler's browser tests in FIVE, the Leave War's in four. **The proof, and when it is owed again:** a whole run with `FAST_QSA_VERIFY=1` asks jsdom the same question each time and compares; 12,859,219 answers, none different (run 52196744500). Any change to `fast-select.ts`, `react-traces.ts`, `marks-guard.ts` or a test set-up file, or a new jsdom or selector version, needs that run again, on a spare branch started by hand with longer test limits (the sheet says how). A test that taps twice within half a second can go red there from slowness alone. Every ordinary run still compares some searches in each file, and a difference turns the file red whatever swallowed it. **The switches:** `FAST_SELECT=0` turns the first tool off, `FAST_SELECT_STATS=1` prints what it left to jsdom, `REACT_TRACES=1` gives React its traces back. **What the main link shows** is recorded beside the page, in `main-link.json` on the `gh-pages` branch: the commit, and by which right it was put there. `scripts/live-check.mjs` reads the commit at the public address, then `main`'s newest check of that very commit, never a log; its table of words is in its head (`docs/superpowers/plans/2026-12-28-live-check-redesign.md`). A merge too big for GitHub to list its files is never taken for notes alone ([LIVE-CHECK-EMPTY-LIST], built). **The link's early update (D4638, [MAIN-REPEAT-RUN]):** a push to `main` that changes the app starts `pages.yml` beside main's own checks; its link job publishes at once only when `scripts/ci/early-link.mjs` proves the merged files are exactly those the pull request's run passed less than a day ago, that `main`'s own run has not failed or been run again, and that `main` has not moved on. Any doubt: it writes nothing, and the ordinary job publishes once main's checks pass. The record then says `early`, later `checked`. "Within minutes" holds only while GitHub's machines are free: with several chats' runs going, the link job waits too. The path list of `pages.yml` must match `deploy.yml`'s; after any change to `pages.yml` run `node --test scripts/pages-publish.test.mjs` and `node --test scripts/ci/checks-passed.test.mjs`: only the Docs guard runs the first. A branch without this change runs the older live check until `main` is brought in. A run of the checks started by hand, or a run of `main`'s started again, has a group of its own and cancels no other; a run from before 28 Dec 26 keeps the old group.

## Now (24 Sep 26) — how the checks and the deploy run today

- **A full and a quick check, 28 Dec 26 ([CHECKS-EACH-MERGE] step 1, his D4701; the plan `docs/superpowers/plans/2026-12-28-checks-step1-plan.md`):**
  a ready pull request runs every part. A draft runs `what changed`, `build` (with the tests that only read files,
  `scripts/ci/reading-tests.mjs`) and `code check` alone, in about 5½ minutes, and its last part is named "quick check only". How a
  chat uses it: `shipping-steps.md` §"The loop, change by change". How each misleads:
  - **"All green" on a draft is not a pass.** The heavy parts show as skipped. Look for "checks passed" by name.
  - **Marked ready and nothing starts:** the event `ready_for_review` was lost, or the branch clashes with `main`. Draft and ready again; for a
    clash, bring `main` in.
  - **An earlier red quick run of the same commit** keeps the link from its early update (`early-link.mjs` refuses a commit with a red
    run): the merge then shows once `main`'s own run is green, as before D4638.
  - **"checks passed" alone does not end a run:** the part "failed then passed" may still be going. It judges nothing.
  - **To go back to a full check at every push:** in `deploy.yml` the output `quick` always `false`, `DRAFT` of the last job `false` too and its name
    plain, the held copy and the tests that name these lines with them. `quick` alone fails every draft: the verdict wants the two the same.
- **A test part fails on "no such file" for a `.md`, or says a document is not what it should be:** it reads a document the test machines do not download. Add the document to
  `EXCEPT` in `scripts/ci/checks-passed.mjs`, to the push lists of `deploy.yml` and `pages.yml` and to the three download lists: its tests name each place.
- Before a wide local run state why GitHub cannot cover it. Keep required affected-area runs (D1086, D4341).
  For notes-only classification inspect the complete diff from the merge base to the pushed tip, both paths of
  renames included. A capped file list cannot establish eligibility. Apply shipping-steps including D4623.
- Rehearse a guarded operation through the same approved entry point as real work. Prepare separately, invoke
  the guarded action on its own and verify the outcome. Record what actually passed through the guard.
- **The browser jobs run in Playwright's own image (12 Nov 26, [CI-BROWSER-DEPS-DOWNLOAD]):** the eight `geometry` (seven until 11 Dec 26, [CI-SPEED]) and two
  `tracker (smoke)` jobs on GitHub no longer run `npx playwright install --with-deps chromium`, which fetched the browser's
  system libraries and fonts from Ubuntu's package servers on every run — 8 to 16 minutes in 9 of the 20 runs before
  8 Nov 26, and on 11–12 Nov 26 `main`'s run after pull request 760 failed four times, all nine jobs stopped in that step
  ("Temporary failure resolving" Ubuntu's servers) before a test ran. Each now runs on `ubuntu-26.04` in the container
  `mcr.microsoft.com/playwright:v<version>-resolute` (the same Ubuntu release — pull request 760's last green run on the
  bare runner had every browser job on 26.04 — with the browser and every system package Playwright's `install-deps`
  names already in it, pulled from Microsoft's registry). The runner's own fonts are lent to it read-only: Chromium draws
  sans-serif in Liberation Sans (in the image itself) but system-ui and monospace in DejaVu Sans / DejaVu Sans Mono
  (the note under §How the gates lie), which came with GitHub's machine image, not with `--with-deps`. The container is
  told `TZ=UTC` (the bare runner's clock was UTC, TZ unset). A cache of the old step was weighed and set aside: it needs
  one good fetch first and misses whenever GitHub refreshes its machine image. Not covered: if Microsoft's registry
  cannot be reached, the nine jobs fail before checkout (three pull attempts in all).
  - **Trap — a Playwright bump needs the image tag bumped with it.** The tag must be the Playwright version in
    `package-lock.json` (both jobs' `container.image` in `deploy.yml`, with `runs-on` naming the image's Ubuntu release);
    their "Browser image" step (`scripts/ci/browser-image-check.cjs --check`, after `npm ci`) compares the image's own
    record of its version with the installed one and stops the job with the line to change. Never answer it with
    `npx playwright install` — that is the download this replaced. The same step fails the job if the browser the tests
    launch does not start, or if the runner's fonts did not arrive.
  - **Reading a red browser job:** the "Fonts drawn" step prints, for the log only, which font Chromium draws each family
    the app names in, the time zone and the language — compare them with the last green run first when a measuring test
    is red on GitHub only. The workflow's note above the `geometry` job has the rest (the user, `--ipc=host`, why the fonts
    are lent, the Tracker smoke's wait for its server on every loopback address).

- **The 31 errors left in old walk scripts were settled before the next full run (his D1572, 2 Nov 26 — spent, archived 10 Nov 26):** the app's own errors
  are 0 since the 31 Oct 26 clean-up; the 31 errors a full run still reported (2 Nov 26) were all one rule, `no-eval` —
  30 in the Leave War overhaul's mock-up scripts (`docs/mock/lw-overhaul/`, which load their approved drawing's own code,
  D1478), each now kept with its reason on the line above; 1 in `reference/probes/`, read-only, left as it is (the
  cleanup's sheet called them walk scripts). The app's remaining warnings keep riding with each area's next batch (D1534, D490).
- **The code check runs by itself (his D1539, 31 Oct 26 — D1536's answer to the M365 plan's point 4; [CODE-CHECK-CI]):**
  React Doctor 0.9.18's "no new finding" check, in three places that share ONE script, `raptor-port/scripts/code-check.mjs`:
  `npm run lint:changed` by hand; the **`code check`** job in `deploy.yml` on every pull request; and a Stop hook,
  `.claude/hooks/code-check-stop.mjs`, at the end of a turn. React Doctor reads each changed file as `main` has it and as
  the change leaves it, and only a finding the change ADDS counts — an old finding in a touched file does not (D1534).
  - **Trap — the silent pass:** when React Doctor 0.9.18 cannot read `main`'s side (a shallow copy with no shared starting
    point, a base it cannot find, main's side failing to read) it lists every finding in the changed files and switches its
    own pass/fail OFF — the run passes whatever it holds (read in its source, 31 Oct 26). So the script reads its JSON
    report and goes red ("could not compare", exit 2) unless the report says it compared — mode "baseline", not marked degraded, no check skipped, no file its linter dropped ("lint:partial"); never run the check by its bare
    command and believe its exit code.
  - **Trap — "could not read origin/main's side" that is not main's side (26 Nov 26, his D2752; the backlog item [CODE-CHECK-FILE-LIMIT], found 25 Nov on pull request 826, closed by it):** React Doctor 0.9.18
    skips its duplicate-markup check once the WHOLE tree holds more than 5,000 JS/TS files (a limit no setting raises),
    marks the branch's own scan incomplete and so never starts the comparison — only "degraded" shows. Pull request
    850 held 5,017, 4,763 of them walk scripts. Since D2752 the walk scripts are skipped (`doctor.config.json`'s
    `scripts/handpass/**`), and the script names every skipped-check reason in its message. If it comes back, count the
    tree's JS/TS files first (`git ls-files '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' | wc -l`, from `raptor-port/`,
    less the ignored folders). Another known cause: a raw NUL byte in a file changed on both sides.
  - **Trap — a new file not yet staged is not read:** by hand, run `npm run lint:changed -- --include-untracked` and
    check the intended new files were read — its "N changed files" counts against its base, normally `origin/main`,
    not the working folder `git status` shows (11 Nov 26: a new test file's finding was met only on GitHub).
  - **A change to what the week's builder draws** (`src/ui/html.ts`) also runs `src/ui/html.test.ts`, which compares
    the whole week word for word and holds none of the changed words; a deliberate difference is added to its list in
    the same change (11 Nov 26).
  - **The GitHub job** (pull requests only; on GitHub's machines whether the repo is public or private, like the Docs guard
    — a private repo bills about two minutes a pull request): the pull request's merge commit with its two parents, `main`
    taken as the first parent — exactly what the pull request lands on — the pictures, zips and pdfs under
    `raptor-port/docs` left behind. Walk scripts are excluded from React Doctor (D2752). `main`'s
    side of the changed files fetched in one go with the run's read-only token passed to those git commands alone. No
    `npm ci`: the whole check gave the same 952 findings, line for line, with and without the packages (31 Oct 26). A path
    filter skips it with the other `deploy.yml` legs on a notes-only pull request — so it must never be made a required
    check (the trap under the secrets scan below). **A red one:** each new finding is on the run's summary page and marked
    on the pull request's changed line; fix it, or keep it with its reason in a disable comment on the line above
    (`raptor-port/CLAUDE.md` §Coding conventions) — never by changing `doctor.config.json`.
  - **The end-of-turn run** (his D1539, reading 2 — it reports, blocks nothing): when the branch changes anything under
    `raptor-port/src` against this checkout's `origin/main` (as last fetched — no network), it runs the same script, cut
    off at 150 s, and shows the count in the chat in plain words, no file names (the app's line under the turn, his to read
    — the agent does not see it; the details are one `npm run lint:changed` away); a state of the code already checked —
    its code files, React Doctor's settings, `package.json`, the tsconfigs — is not checked again (a fingerprint in the
    checkout's git folder, `claude-code-check.json`). **Trap (the fresh read, 31 Oct 26):** on Windows the run goes through
    a shell, and a timer that stops only the shell leaves React Doctor running on underneath — so a run out of time is
    stopped as a whole tree (`taskkill /T`; a process group elsewhere), and React Doctor gets its own limit 15 s earlier.
    Measured 31 Oct 26: under half a second on a turn with nothing to check, 16 s for a one-file change. It ends 0 always,
    and runs on unattended nights too (bounded, it cannot stall one). Wired in `.claude/settings.json` with `"timeout": 200` — above its own worst case, so the app never kills it mid-run and leaves React Doctor behind. Its tests: `node --test
    .claude/hooks/code-check-stop.test.mjs`.
- **GitHub's own secret scanning (D1535, 31 Oct 26):** he approved switching it on, push protection with it (the agent's
  reading); he clicks it on himself (Settings → Advanced Security, or Code security → Secret Protection → Enable, and Push
  protection → Enable). Checked on 31 Oct 26: both on. **The project's own scan as a required check (D1540) — on, read back
  31 Oct 26:** the ruleset "main: secrets scan", enforcement active, on the default branch, no one allowed to bypass it,
  requiring the `secrets scan` check (from GitHub Actions), and blocking the branch's deletion and force-pushes. So a pull
  request into `main` cannot merge until that scan has passed — notes-only ones too (the scan has no path filter).
- **Switched off 12 Dec 26 (his D3988):** the workflow below is disabled on GitHub and is no longer a required check on
  `main`; everything under this heading describes it as it runs when switched back on — how: [SECRETS-SCAN-OFF].
- **A secrets scan joins the checks (his D1408, 27 Oct 26 — built 31 Oct 26 on `claude/secrets-scan-scorecard`, [REVIEW-LAYERS]
  step 4):** a pull request that adds a password, key or access code to any file does not merge; the whole history is
  scanned once, and a key found there is changed, not only deleted. The repo is public for now (D106).
  - **What it is:** `.github/workflows/secrets-scan.yml`, the check `secrets scan`. It runs gitleaks 8.30.1 (MIT
    licence; the program itself, pinned by version and checksum — not the gitleaks *action*, which wants a paid key for
    an organisation), on every pull request into `main` and every push to it, with **no path filter**, so a notes-only
    pull request — which skips `deploy.yml` — is scanned too. It asks only to read the code.
  - **What it scans:** a pull request's own commits (base..head), each commit's added lines; a push's commits; for both,
    what landed — each merge against its first parent, so a line only a conflict resolution adds is read too; every
    merge among the change's own commits, what its resolution added (a key a "bring main in" merge added and a later
    commit took out); and the **whole history**, every commit of every branch and every two-parent merge's resolution (a merge of three or more branches: [SECRETS-OCTOPUS-MERGE]), on a manual run (Actions → Secrets scan → Run workflow) and by itself
    whenever a change touches the scan's own files (the workflow, `.gitleaksignore`, `raptor-port/scripts/secrets-scan.mjs`,
    `raptor-port/scripts/secrets-scan-selftest.mjs`) — so the pull request that brings it ran the one full scan D1408 asks
    for, and the push that lands it runs it again. Pictures, video and other binary files are left out of the read.
  - **Red or not:** a finding in the change is red — the merge gate. A finding in the history is red on a manual run; on a
    pull request or a push it is a warning on the run with every fingerprint in its summary, and does not hold that pull
    request back (it did not add it). Expect some: the walk logs hold the app's own random record ids, which can read as
    keys (a forecast against the current files with gitleaks' rule found nine such, all ids or picture names).
  - **The logs are public**, so every gitleaks run passes `--redact` (the value reads `REDACTED`), none runs verbose or at
    debug level (that level logs the value itself), the report is never uploaded, and the summary prints only the rule,
    file, line, commit and fingerprint. **Every scan is one command, `raptor-port/scripts/secrets-scan.mjs`**, which runs
    gitleaks, prints the summary and decides red or green itself, and is red too if gitleaks could not run, wrote no
    report, read nothing (0 commits scanned where git shows added lines) or read only part (fewer — since 12 Dec 26). **Before every scan a self-test runs that same
    code** over throwaway repositories holding clearly fake secrets made from pieces at run time: red on the planted commit
    with both rules and no eight characters of either printed, green on a clean commit, a merge-only fake found by the
    landed pass, history a warning on a pull request and red on a manual run; `node raptor-port/scripts/secrets-scan-selftest.mjs
    --self-check` proves it on his PC with stand-in scanners (no gitleaks there) and checks the workflow keeps every promise
    above. **Trap (fix round 1, 31 Oct 26):** GitHub runs a `run:` step as `bash -e` — `set -uo pipefail` does not switch
    `-e` off — so a scan run in the shell ended the step at gitleaks' exit 1, before its summary; keep every scan inside the
    script.
  - **Trap — a whole-history scan that runs past its limit: read the download step's time first** ([SECRETS-HISTORY-DOWNLOAD],
    pull request 826, 11 Dec 26). The job's copy of the project holds no file until git needs one; twice the one-go
    download ended in under a second having fetched nothing, and the scan then fetched every old file one at a time, past
    45 minutes. Since 12 Dec 26 (chat 367) the download is `secrets-scan.mjs download`: it prints the files missing before
    and after and each step's time, fetches what is left by id, and is red with the count if any remain; the scans after it
    run with lazy fetching off, so a missed file is an instant, named error, never a crawl. A change of more than 300
    commits is downloaded first too (one download against 6 to 15 minutes file by file), and so is any change holding a
    merge: remaking a merge fetches files on demand, and GitHub can refuse one ("not our ref"), turning a clean change
    red (pull request 958, 12 Dec 26). A scan that reads fewer commits
    than git shows adding lines is red ("read only N of the M commits"). Git's own quirk, met building it: one download
    of the branches, the tags and the test merge together can leave a tag's file behind — the fetch by id is what
    makes it whole.
  - **How to read a red run:** open the run's summary — each finding is a rule, a file, a line, a commit and a
    fingerprint, never the value. Look at that line **on his PC** (`git show <commit>:<file>`), never in a log, a chat or a
    pull request. A real password, key or access code: it is **changed at its source first** (a new one issued, the old
    switched off) — deleting the line is not enough, because the history is public and keeps the old one (D1408) — his to
    do, put to him; only then does its fingerprint go in `.gitleaksignore`. Not a secret (an example, a test value, an id
    that looks like a key): its fingerprint goes in `.gitleaksignore` with a comment saying what it is, who judged it and
    when. (D1661, 5 Nov 26: his yes to the member / guest check's two walk-results lines — the app's own access-request record id — listed by file and line. D3965, 12 Dec 26: his yes to the draft-count drawing scripts' two style lines — the app's class name "alkey" — listed the same way.) Changing that file makes the next run scan the whole history again.
  - **GitHub's own scanning and the required check — both on since 31 Oct 26** (D1535, D1540; read back above). Until
    then GitHub's own scanning was off and `main` had no rulesets, so a red `secrets scan` stopped a merge only because
    nothing merges red. Both are repository settings — his to change, never the agent's.
  - **Traps:** the check's name appears in a ruleset's list only after it has run once; a required check must never be
    one that a path filter can skip (the `deploy.yml` legs), or a notes-only pull request could never merge. If the repo
    goes private again, this job runs on GitHub's machines and is billed by the minute (D89 moved only `deploy.yml` to his
    PC), and a whole-history read downloads about 4.3 GB each time.
- **The checks run on HIS PC** (D89, 23 Sep 26): ONE job, `pc` in `.github/workflows/deploy.yml`, a Windows service.
  The way back to GitHub's own parallel jobs: the repo variable `CI_ON_GITHUB=true`. Take the runner OFF this repo
  before any collaborator is added (Astra SEC-101, `[REPO-PRIVATE]`). Where it lives and how it was set up:
  §The checks run on HIS PC, at the end of this file.
- **While the repo is public (D106, 25 Sep 26) the checks run on GitHub's own parallel jobs** and his PC's runner is
  stopped. **How long a run takes, measured 25 Sep 26 (PR #434):** GitHub **10 min 49 s** against his PC's last three
  full runs, 15:19 · 14:50 · 14:25 (about 14 min 50 s) — a quarter quicker. On GitHub the checks are 9 jobs side by
  side; 8 finished within 6½ min and `unit (raptor)` alone took the whole 10¾ min, so everything waited on it.
  Splitting that one job in two, as the Leave War's unit tests already are, should bring a run to about 6–7 min —
  offered to him the same day, not asked for yet.
- **Never two full gate runs at once, and never a full local run while his PC's runner is mid-run** (D86) — look
  first: `gh run list`.
- **A browser-test run of even ONE file rebuilds the app's files** (7 Oct 26, the `[OIL-WORK-START]` chat). It
  once took the files from under the Tracker smoke's server. The smoke now holds an exclusive booking. Keep separate
  checkouts for concurrent builds. TypeScript writes each checkout's cache under `.local/` even with linked dependencies.
- GitHub's Pages checkout omits `scripts/handpass/`. The build restores `walk-late.mjs`, the unit job four drivers.
  Load those fixtures at test runtime. A fresh local cache still sees files absent on GitHub.
- **PC bookings and the old lock** (D228, D3994, D4000, D4020). Commands in `shipping-steps.md` §The checks.
  Only heavy runs take `~/.raptor-gates-lock`. A new heavy run waits in line, holding nothing, for the walks and browser
  tests in `~/.raptor-gates-lock.record`, then takes the lock and lets the light jobs finish. It gives up after 5 minutes
  in all and keeps its place in line for 15 (D4430). A build waits for a live holder with a fresh heartbeat for up to
  5 minutes, then stops without running. A fifth light job waits for a place. Older branches can miss jobs during the changeover.
  A command carrying the running holder's process number retries an unreadable owner, then warns and uses
  that number. A holder waiting for the PC to empty cannot admit members. Only a launcher's own process
  number admits a job: an old hand-typed key gives nothing, and the guard refuses a typed key (D4032, [PC-PLACES]
  step 4). If ownership stays unknown, a build warns and continues. Other jobs report the problem and stop.
  A delayed heartbeat checks the owner before refreshing. An expired hold cannot complete handover.
  When a writer's process number is still in use, compare its start time with the recorded start. A failed
  enquiry is reported. Never remove a writer just because it is old. A delayed grant keeps its identity
  through retries. An automatic port stays with that grant until its return is recorded or it expires.
  If a browser or light job reports it is running uncounted, check access to the record and tell the other chats
  before running a heavy check. An unreadable record stops a new heavy run. Leave it intact for diagnosis.
  A killed driver's places come back after a minute, a killed browser or unit test file's after two. A killed build's or
  install's, and those of a walk with helper programs, can still show for 15 (D4430). An idle preview's separately reserved port can last
  12 hours. An empty old lock can mean its owner paused before writing its name. Only after confirming that
  process ended, use `node scripts/gatelock.mjs release` here. Never force a release from an old copy.
- **Two GitHub sends** (D3993). The sender checks what GitHub already lists. Two simultaneous sends can miss
  each other and start a third. Check the running walks before retrying. Exit 5 holds no local places.
- **Installs and direct launches.** Use `npm run pc -- ci` or `npm run pc -- install …`. npm calls this project's
  preinstall too late. A bare install outside the guard goes uncounted. From `raptor-port` use
  `node --import ./scripts/pc-browser.mjs <script>` for every walk, drawing check and scratch script. This
  counts direct launches through this checkout's Playwright, including CommonJS. The guard cannot see every
  indirect launch. For a child process pass the same import in `NODE_OPTIONS` with an absolute file URL
  (`codex-guide.md`). A separate Playwright installation needs the preload from its own checkout.
  Set `WALK_BROWSERS` to the peak including children. Start children asynchronously with the inherited environment
  so the parent can answer them and serve the preview. The parent counts open browsers locally, including a
  child's through a private pipe. A shared starter that retains both engines declares its peak beside the
  launch. An explicit count overrides the default. A refused opening rules out a successful timing.
  Closing one browser frees room only within that group. Even with none open, the script keeps its reservation
  and automatic preview until exit. A child can request the preview from a parent that launched directly.
  If the parent uses a separately served port the child uses it too. The group leaves that server running.
  Shutdown waits up to three seconds for the browsers to confirm disconnection. An admitted child silent
  for two hours triggers shutdown. A broken connection or unconfirmed stop leaves the grant to expire.
  A browser test keeps its grant through interruption until worker teardown. A missed renewal never resets
  the 15-minute clock. The owner checks it before and after launches. Retry the whole group on expiry.
- **Use a literal browser filename.** A broad filter needs the heavy lock. Playwright starts its normal server
  before global setup, so local setup serves the build on a strict port and sets the workers from the grant.
  A file with its own launch can also keep the fixture browser alive. Allow two places per worker there.
  A literal path such as `e2e/leavewar.spec.ts` selects one file. A bare suffix can match several files.
  Until [LW-TESTS-SETTLE-SWEEP] this file and walks wait for each other even with places free.
- **The push-and-lock guard enforces both by itself** (his "As recommended for all", D976, 17 Oct 26 — `[PUSH-LOCK-GUARD]`):
  a hook on every Bash and PowerShell command (`.claude/hooks/push-guard.mjs`, tests `node --test
  .claude/hooks/push-guard.test.mjs`). It refuses a `git push` that would land on `main` — named, or a bare push that
  git's `upstream` push setting sends to a tracked `main` (the D974 slip) — and a push while a run of the branch's last
  pushed commit is queued or running (D151); when GitHub cannot be asked it lets the push through with a note. It refuses
  heavy checks without the lock, and light jobs and single browser test files in the foreground during another chat's heavy run: in the background, or
  with a limit of 6 minutes or more, they pass and wait their turn (D4430). A walk alone
  stops neither. Use GitHub first: the PC refuses what GitHub can run. For a check GitHub cannot run, or one that must run here all
  the same, use `gatelock.mjs exec "<branch> — <what>" -- <command>`, with `--why <reason>` before the `--` when GitHub could
  run it. It waits up to 5 minutes for the PC, then runs, releases the
  hold and passes the command's exit code on (one quoted string after `--` goes to Windows' own shell,
  not bash: `"cmd1 > f1; cmd2 > f2"` ran something else and reported a clean exit, 31 Oct 26. Since 24 Dec 26 the
  launcher takes such a string only where every shell reads it alike, plain words joined with `&&`, and refuses the rest
  before it runs (D4430): write those to a script and pass `-- bash <script>`). An interrupt starts no further check, records no pass
  and exits 130; it releases the hold only once the command is confirmed stopped — otherwise it keeps it (trap (2) of
  "Three holds that outlast their command", below) — and a release it cannot confirm is said so, never announced as
  done ([PC-PLACES] step 4, piece 1). A run killed outright (a tool timeout, a stop) leaves a `holder-pid:` line the
  next `take` sees is gone and breaks at once, not after two hours — except a launcher killed between its "starting"
  line and its command's number (trap (3) there). A full run outlasts the tool's 2-minute default — run it in the background or with a 10-minute timeout. The
  guard reads a command as a shell does (quotes, `$( … )`, heredoc bodies), so a commit message or a pull request's
  text that only NAMES a check or a push is not refused. Anything the guard cannot read is let through.
  **Since `[PUSH-GUARD-LEFTOVERS]` (17 Oct 26)** it also reads: a target held in a shell variable an earlier step set
  (`B=main; git push origin $B`; PowerShell's names in any case), a target piped into `xargs` (refused when its pipeline
  names main — a branch-cleanup pipe that only mentions main is refused too, which errs safe), bash's `$'…'` quote,
  PowerShell's doubled quotes, and a quoted word beginning with `>` as a word (a redirect whose file name alone is
  quoted stays a redirect). Its suggested command is written in single quotes, so a `$` in it never expands. A lock
  is broken only when its owner line still says what was judged — it is never set aside first and put back.
- **Four traps met running the checks by hand (30 Sep – 1 Oct 26, `[DB-READINESS]` phases 0–6; carried here from their
  handoff blocks when those were removed):** `gatelock.mjs run`'s gate list has NO perf — only when GitHub's
  own run of it will not do, run `PORT_URL=<the build's address> node scripts/gatelock.mjs exec "<branch> — speed check" --why
  timing -- npm run perf` (the setting in front of `node`: Windows' own shell, which gets the command, reads none) (D4032, D4430). `tsc -p tsconfig.json` checks nothing here (the root config lists no
  files) — the typecheck is `npx tsc --noEmit -p tsconfig.app.json` — in a checkout with no `node_modules` (a fresh worktree)
  `npx tsc` downloads an unrelated package named `tsc` and fails, so `npm run pc -- ci` first and read no `npx` failure as the
  project's until the tool is its own (8 Nov 26); `git worktree add` of an OLD commit fails on this repo
  (long picture names) — to serve the build before a change, `git archive <commit> raptor-port/src …` into
  `D:/raptor-work/<chat>/<short name>` (D3373; deleted once the job is live, `docs/codex-guide.md` step 6)
  and give it its own packages, never a link (his D4333, 22 Dec 26): copy the whole folder in, from one repository root to
  the other, `robocopy "<checkout>\raptor-port\node_modules" "<copy>\raptor-port\node_modules" /E /MT:16`
  (seconds; exit codes 0 to 7 are success); `codex exec` started in the background waits on its input for ever — end the command with
  `< /dev/null` (the reader's whole recipe: `docs/codex-guide.md`, "Reading a commit that is not the branch head").
- **Six more, from the skill notes of 26 Sep – 9 Oct 26:**
  **(1) Read only a results folder THIS run made.** A shared scratch folder still held another chat's summary from that
  morning, and its "failed" lines were told to him as this run's. Name the folder for the branch and the time, and quote
  the log's own start line.
  **(2) The gate set runs alone.** Code reads, an idle preview, sends to GitHub and document checks need
  no place and may continue (D3994). Keep builds in separate checkouts.
  **(3) Stopping the shell can leave its checks running.** Check `node scripts/gatelock.mjs status`. Once both
  the holder and its last child have stopped, the next lock taker clears the lock without recording a success.
  For an interrupted merge lock or an older branch's hand-held checks lock, use `release --failed` (D4032).
  **(4) The merge lock and an older branch's hand-held checks lock go stale after two hours without a beat**
  ([GATELOCK-STALE-LIVE], 2 Nov 26, D4032).
  Use `gatelock.mjs beat` only on your own merge lock or an older branch's checks lock you hold by hand
  (D4032). Ask the holder before breaking a stale lock. On 28 Sep 26
  a queued run came within three minutes of breaking a lock whose holder had just started its last suite.
  Prefer `exec`. It and `run` refresh the old lock every minute while the command runs. Investigate the warning
  after four hours. Automatic refresh stops then. Two more hours without a beat makes the lock stale.
  **(5) After resolving a merge conflict by hand, run each conflicted file's own check before the long run** — the test
  file itself for a test, the type check for source. The type check does not cover the browser-test folder, and two
  tests appended at the same place share their closing lines: read the join, not only the markers.
  **(6) On this shared PC, stop only what you started, by its own id** — the harness's task id, the process id noted at
  launch, the port. Never by a program's name: `taskkill /IM codex.exe` ends every chat's reviewer.
- **Three holds that outlast their command, from the booked places' ownership build (15 Dec 26, [PC-PLACES] step 4,
  his D4030):**
  **(1) A walk that exits with a browser still open keeps its places booked** for about a minute, or up to 15 if it
  started helper programs (D4430). `finishWalk(code)`
  closes the browsers and returns the places; a plain `process.exit` returns them only when every browser is already
  closed, and the script says so. Any uncaught error up to the exit fails the walk, including one from a step
  still waiting when the browsers close; nothing is excused — await or catch every step (or `await page.unrouteAll({ behavior: 'ignoreErrors' })`) before
  `finishWalk` (chat 454, the planner's judgement of the fix read round).
  **(2) An interrupted `exec` whose command did not stop keeps the lock.** It says "the command did not stop; keeping
  the lock" and exits 130; the lock protects the survivor until it ends.
  **(3) A launcher killed between its "starting" line and its command's number leaves the PC held for up to two
  hours.** Builds and other light jobs wait up to 5 minutes, then stop with `PC BUSY — NOT RUN` (D4430); `release --force` clears it once three beats are missed and its
  work has ended.
- **Bringing `main` into an OLD worktree after the working guides changed needs two things set on his PC — both were
  set on 13 Oct 26** (met after the skills review, pull request #494, changed files under `.claude/skills/`). The app's
  own update (`sync_with_base_branch`) is the only way to bring protected guide files into a worktree, and it refused
  twice: first until HE confirmed the repository's origin in the app (the three-lines menu at the window's top-left →
  Help → Troubleshooting → Review Pinned Git Origins → Confirm; the "Get help" in the account menu is the support
  page, not this); then with "Committer identity unknown", because the app's merge does not use the repository's own
  git name and e-mail and his PC had none set for git as a whole. On his word, the PC-wide pair was set to the one
  GitHub already records for his own merges (`git config --global user.name` / `user.email`). If either refusal is met
  again on another PC: the same two steps — or start the work in a NEW worktree cut from `main` and merge the old
  branch into it, which needs neither when the old branch changes no protected file.
- **`gatelock.mjs run --from <folder>` is read from the folder the command runs in** (met 7 Oct 26): started from inside
  `raptor-port/` with `--from raptor-port`, it looks for `raptor-port/raptor-port`, and all seven gates "FAIL" in 0 seconds
  with empty logs — a launch fault, not a result. From inside `raptor-port/` leave `--from` out (it defaults to that folder).
- **Never push while a PR's checks are running** (D151, measured 23 Sep 26): GitHub judges the WHOLE pull request,
  so once it carries code any push — even notes-only — restarts every gate (on a draft the quick check, D4701) and cancels the run in progress. The
  older note in the `unit (raptor)` row below ("a docs-only push … starts no new one") predates that measurement.
- **After a push, see that it landed and that its run started.** A run missing for the pushed commit: read
  `gh pr view <n> --json mergeable,mergeStateStatus` — a pull request that clashes with `main` (CONFLICTING) starts no
  run on any push until `main` is brought in (8 Nov 26, met three times in a day). A push that answers "Everything
  up-to-date" after new commits is a fault, not a success: the checkout was detached (`git branch --show-current` prints
  nothing) and the commits sit off the branch — fast-forward the branch to them, then push; pushing
  `HEAD:refs/heads/<branch>` avoids it (9 Nov 26).
- **An intermittent gate stop gets evidence and a filed item BEFORE its one re-run** (24 Sep 26, PR #431): check
  the failing step's code path against the diff; reproduce that step alone, repeatedly, on the change's build
  AND on the base's; file the residual as a backlog item with that evidence. The push that files it IS the one
  re-run — on a pull request that carries code and is ready, any push restarts every gate (D151); on a draft it runs the quick check
  alone, which says nothing of a browser test, so leave it ready for this one push (D4701); after his "merge live" nothing is pushed for it, and a
  `gh run rerun <run> --failed` stands in (`shipping-steps.md`, the loop's step 6) — so never add a
  `gh run rerun` on top of a push, and never push while a run is still going. Two or more stops on the change's
  build and none on the base's, in that isolated probe, is a regression: stop there. Re-running first is hoping;
  refusing to merge forever blocks on a race the change never touched. (A known family, already measured and
  filed, keeps its own rule — D84.) A check called hung or slow: read the step times of recent runs first
  (`gh run view <id> --json jobs`) and name the slow step before setting a limit or blaming a test (8 Nov 26: a smoke
  "hung 16 minutes" was 12 of them in the browser install's download, slow in 9 runs of 20).
- **The GitHub links (5 Dec 26 — his D3353, D3355, D3356, [PAGES-FOLLOWS-MAIN]):** GitHub Pages serves the `gh-pages`
  branch, written only by the "GitHub link and previews" workflow (`.github/workflows/pages.yml`, publishing through
  `raptor-port/scripts/pages-publish.mjs`, each run touching only its own place): the main link
  `https://seejiaokai.github.io/Raptor/` is rebuilt from `main` within minutes of a merge whose files are proven to be the ones its pull request's run passed less than a day ago (D4638), else after main's own checks pass — the very
  commit that passed, whatever came after it, and never over a later version; each open pull request that changes the app
  has `…/Raptor/pr/<number>/`, built from GitHub's trial merge into `main`, refused unless its page's entry file holds
  the separation code and its own space, taken down when it closes or its whole change becomes notes only. Each preview
  keeps its own saved data in the browser (`data-schema.md`, "A preview link keeps every key…"). Vercel builds `main`
  only (`vercel.json`'s `git.deploymentEnabled`, the ignore script its backstop). Traps: **GitHub Pages caches a page
  for about ten minutes** — check the served bundle file before sending a link (`shipping-steps.md`, "Where the link
  is"); **a pull request that clashes with `main` gets no new run, so no new preview** — its link keeps the last good
  push; **a local build for a sub-path needs `MSYS_NO_PATHCONV=1`** in Git Bash, or `--base /Raptor/` becomes a disk
  path (5 Dec 26); a chat never pushes `gh-pages` by hand. The bullet below is history from here (D3356 narrows D59 and D343).
- **SUPERSEDED 5 Dec 26 by the bullet above (D3356): There is no GitHub Pages site** (D59, 23 Sep 26; D343, 28 Sep 26 — D341 switched it back on for under an hour and was
  withdrawn before anything published): the publish job is off, and every Pages trap below is history. The app is seen on VERCEL: a preview per branch (his surface — the agent's is the local `vite preview`) and the
  live app from `main`. **(History: the shipping rule's "Done" now, D4638.) "Done" after "merge live" means live on Vercel** (D143): merge → `main`'s run green (on
  GitHub's machines while the repo is public, on his PC once it is private — D1086, D1530) → the Production deployment for that commit READY (`gh api repos/<owner>/<repo>/deployments?environment=Production`,
  then its statuses) → one notification with the link (a merge Vercel skips as all notes — "A notes-only push skips its
  build", below — shows as Canceled, keeps the live app serving, and needs no READY and no Promote: D2032). The whole
  loop: `.claude/rules/shipping.md`. **A wait waits for
  success, never for quiet:** "nothing queued or running" is true of a FAILED run too — wait until every run of the merge
  commit concluded `success` or `skipped`, and read a failure's step before calling it the code's (11 Nov 26: nine
  browser jobs failed downloading the test browser, and a wait script printed "ready"; the committed script:
  `[CHECK-TOOLS-HARDEN]` (y)).
- **VERCEL CAN MISS A MERGE — check that a Production deployment actually STARTED** (met 6 Oct 26, PR #482, the crew-rest
  fix). *Since D3355 (5 Dec 26) no branch has a Vercel build, so steps (1) and (2) below cannot be done; only (3) still
  can, and under D3356 that too waits for [VERCEL-CATCH-UP] — the merge is done once the GitHub link shows it.* The merge to `main` was green everywhere and Vercel started NO Production deployment for it, while every branch
  push that day had made its preview within a minute and the previous merge had gone live in about two.
  **How to tell, a few minutes after the merge:** the newest Production deployment is still the PREVIOUS merge's commit
  (`gh api repos/<owner>/<repo>/deployments?environment=Production`), and the merge commit carries no Vercel status at
  all (`gh api repos/<owner>/<repo>/commits/<sha>/statuses`). On that day waiting longer did not bring one.
  **What works — he does it, on his PC** (the phone layout hides the Deployments tab), and ONLY for the deployment that
  IS the approved change — chosen by its commit, never by its place in the list (another chat's branch may have pushed
  since and sit on top; promoting that would put unapproved work live — both code readers, 6 Oct 26):
  (1) the agent gives him the merged branch's name and the first seven characters of its head commit
  (`git rev-parse --short origin/<branch>`), after checking that this commit's content IS the merge's
  (`git diff <that commit> <merge commit>` prints nothing) and that `main` has not moved past that merge
  (`git rev-parse origin/main` is the merge commit);
  (2) Vercel → the project → Deployments (`https://vercel.com/kai-e2f5/raptor/deployments`) → he finds the row that
  shows THAT branch and THAT commit and reads **Ready** → its ⋯ menu → **Promote to Production**;
  (3) if no row shows that commit, or the check in (1) fails, he uses **Create Deployment** from `main` instead —
  never the nearest-looking preview.
  Vercel then shows the live version as coming from the branch; the next merge to `main` puts that right.
  **What does NOT work:** an empty commit pushed to `main` by the agent to nudge it — the app's safety check refuses a
  direct push to `main` even with his "nudge it" in the chat, and `main` is his word alone anyway (D60). Do not offer it.
  **Checking afterwards:** the agent cannot open the live app (it sits behind his Vercel sign-in), but the promotion
  DOES show in GitHub's record — a new `Production` deployment with a `success` status. Check that its commit is the
  one named in (1) — not merely that a deployment appeared — after he says it is done, then send the one "it is live"
  notification (D143). If it is some other commit, say so at once: the wrong thing is live.
- **Docs-only changes skip the gates** (the list: `**.md`, `.claude/**`, `.impeccable/**`,
  `raptor-port/scripts/docsize*.mjs`, `backlog-archive.mjs`, `records-merge*`, `docs-guard.yml`) — but never what a test
  reads (`EXCEPT` in `checks-passed.mjs`: the register of rules held by tests, `raptor-port/docs/held-by-tests.md`, the other documents `shipping-steps.md`
  §The checks names, the guards, `.claude/settings.json`, and all in `raptor-port/public/`, which goes out with the app), whose change alone runs every test and the runner guard
  ([HELD-BY-RUNNERS], his D3392, 7 Dec 26: the job "held by the runners" reads every test leg's report and fails unless
  each test the register names ran and passed; `checks-passed.mjs` counts it a gate). A push to `main` skips them by the
  trigger's `paths:` list (everything, `!` the notes, what `EXCEPT` names put back last — `paths-ignore` until 7 Dec 26); a pull request, since 8 Nov 26 ([TESTS-REQUIRED-ON-MAIN], chat 19), always starts the
  workflow, and its first job, "what changed" (`raptor-port/scripts/ci/checks-passed.mjs`, a test holding its list
  equal to the push list), skips every gate job when only notes changed — so the last job, **"checks passed"** (on a draft "quick check only", which GitHub does not take for it, D4701), always
  reports, so GitHub can require it. GitHub requires it and the document check ("docs-guard") before any merge into `main`: the document check since 20 Dec 26 (D4270), "checks passed" since 8 Nov 26, his click adding it to the ruleset "main: secrets scan" beside the secrets scan (a workflow `paths-ignore` skips reports nothing, and a required
  check that never reports leaves a pull request waiting for ever, so never rename the job "docs-guard" or give its workflow a `paths:` list;
  a job-level `if:` that skips it would count as passed). This setting stays in place until he says otherwise (D4270). To undo it, take the one entry out of
  that ruleset (`gh api`, ruleset 26267463); nobody can merge past it. A pull request runs its own copy of the check, so a broken check can pass its own fix. "checks passed" fails if any gate failed or was
  cancelled, or if code changed and no whole gate run passed (a skipped gate reports success, so it is never taken as
  a pass).
- **When a change alters an existing test** (D4503), read both sides and restore any accidental loss.
  Never weaken a test to pass. Giving a reason never excuses it.
  If a test now expects the opposite of before, say plainly in the closing report what it used to
  expect and what it expects now. Name his decision that allowed the change. If there is none, ask him
  before the change goes live. Readers compare a changed test with what the report says of it (the agent's reading).
  GitHub's test guard, which asked for a reason in a commit, was dropped on 24 Dec 26 after its trial. A run
  started before then may still show flags; they need no answer (the agent's reading).
  The trial and both verdicts: `raptor-port/docs/superpowers/briefs/2026-12-24-test-guard-verdict/`.
- **The Docs guard's time limit** is 15 minutes: 8 from 20 to 23 Dec 26 (D4259), then 15 again (D4519), since on a branch of
  2,400 commits the inventory step alone passed five minutes. The plan check's step counts in it too
  ([PLAN-GATE], D4643). A timeout fails the check.
  With the lighter download the whole job took 170 to 248 seconds on 19 Dec 26 in one process, and 105 to 143 in four
  parts. Keep the four parts under this limit: on a slow day (7 Dec 26) the self-test alone took 6 to 7 minutes in one process.
  The download took about 13 seconds. It keeps the history without old file contents. It leaves PNG, JPG and ZIP
  files under `raptor-port/docs/` off the disk. Just before the check, `docsize-history.mjs fetch` downloads old
  documents and the old versions of changed source files together.
  The gate runs in strict mode (`DOCSGUARD_STRICT=1`). A failed Git read stops it, even if Git never started.
  Git keeps its usual language. A translated “path missing” error also stops the gate if it cannot recognise it.
  "Check every history read" (`docsize-history.mjs prove`) checks Git's own record separately. If that fails, the
  gate's answer cannot be trusted. Re-run the job once (`gh run rerun <run> --failed`).
  "On-demand fetches" usually reads 0, even for a source edit. When a change both deletes and adds files, the
  overall comparison may download old files, pictures included, in one batch to look for renames. Looking up
  each commit's parents skips that search. Five drawing replacements needed one download in all, down from five.
  For other downloads, check whether `fetch` missed a file the gate now reads. Add it there.
  A new Git command listing old objects needs
  `--missing=print` or it may download every old picture one at a time.
  Adding or moving a walk picture used to cost up to 50 extra seconds. Git checked each old file's availability.
  The gate now lists the ids directly from the history, including pictures deleted since.
  GitHub runs the full self-test on every pull request and push to `main` with
  `node raptor-port/scripts/docsize-selftest.mjs --parts 4`. Each part takes every fourth case.
  Each part must run cases, exit cleanly and send one valid report. The totals must agree. Every case must run
  exactly once and pass. A skip fails the job. Without `--parts` the single process announces skips and continues.
  Give each new rule its own cases. GitHub's run proves changes to the check's own scripts.
  On the PC the whole self-test is a heavy check, refused there because GitHub runs it (D4430). With a true reason
  start it through `gatelock.mjs exec` with `--why` (see `shipping-steps.md`, “The checks”), in the background, without
  wrapping it in `timeout`. A limit that kills a program a case started
  makes the run look broken. Exit code 124 comes from the time limit.
  For when a notes-only pull request may merge by itself and when his "merge live" is needed, follow
  `.claude/rules/shipping.md` §"Push" and "merge live" (D4063, D4230).
- **Before joining branches**, check mergeability if runs are absent. Compare all new ruling numbers on
  both sides. Commit this branch's necessary renumbering before the records merge reads the tip.
  Check the combined size against each shared limit. Commit the merge with every limit as `main` had it.
  Rerun the document check after the merge commit. Then raise any size limit the joined lines need
  in a separate notes-only commit (D29, D4623). How we work or a guide section over: make room first, as
  `how-we-work-room.md` says, a fresh Opus comparing, and raise only if it still does not fit (D4502). Check again.
- For code clashes resolve the hunk, never `--ours` or `--theirs` on a whole file. Compare the result
  against both branches' intended changes.
  Test affected files before cutting reader copies. Restage later fixes and check the staged diff and status.
- **Bringing `main` in: the settle step for the record files** ([MERGE-ONCE-RECORDS], 8 Nov 26, his D1930). After
  `git merge --no-commit --no-ff origin/main`, clashed or not, `node raptor-port/scripts/records-merge.mjs` settles
  `HANDOFF.md` block by block, the skill log note by note (a number both sides used renumbered on this branch's side —
  its heading only, never a citation, each citing line listed by file and line; a note both sides added word for word —
  its trailing blank lines aside — kept once, under main's number, a line citing this branch's old number listed
  ([RECORDS-MERGE-SAME-ADD], 16 Dec 26); a day heading added, removed, reworded or moved on either side, a code block
  that never closes, such a shared note at a different place on each side or in a different order, or one note added
  twice on one side, leaves the whole log — a log git merged with no clash is not read, so a note both sides added
  there can still stand twice, [RECORDS-MERGE-READS-443]), and in the walk ledger, the file
  map, the backlog and the two archives the places where both sides only added text that cannot be confused — at an
  entry's boundary, no line the two share, no heading, no table head, no indented first line, whole rows, list items or
  paragraphs (rounds 3 and 4 of its reads: fewer settled, never silently wrong). It
  reads git's own three copies, never the files on disk; it refuses a file already edited by hand, stages nothing and
  never aborts the merge. It leaves for the chat, in git's marks, whatever both sides changed — the gate baseline always —
  and the rulings files, whose own merge (`backlog-archive.mjs --rulings --merge`) it names (the files still clashed:
  `git diff --name-only --diff-filter=U`, never a merge's printout cut short by `tail` — 6 Nov 26, a missed rulings file
  kept its clash marks through a passing document check, and only the commit refused; [CHECK-TOOLS-HARDEN] (m)); with nothing left it runs
  `npm run docsize` and `npm run rulecheck`, counting only a failure the merged-in commit does not have. **Trap — why
  there is no `merge=union` in `.gitattributes`:** "keep both sides" doubles a ledger row or a skill note edited in place,
  lets a clash in those files end as a clean merge that no step looks at, and GitHub's own merge ignores attributes
  anyway — a pull request still shows a clash, and runs no checks, until `main` is brought in on the PC.
  **Trap (seen 9 Nov 26, chat 33):** before the merge is committed, `backlog-archive.mjs --rulings --merge` and
  `docsize` measure against the branch's OLD fork point, so they list "hand work" that is only `main`'s own newer records
  (an item it archived, a ruling it filed). Check with `DOCSGUARD_BASE=$(git rev-parse origin/main) node scripts/docsize.mjs`
  (from `raptor-port/`); green there, commit the merge and run plain `docsize` again — it then measures from `main`.
  One such "did not arrive" can be real all the same (14 Nov 26): compare the branch's copy of each item `main` archived
  with `main`'s archived block — which wording is newer is read from the history and the rulings, never from its
  length — and a line only the branch has (his answers, added on the branch) is carried into the archived block, or it
  is dropped without a word.

## How the gates lie — moved whole from `HANDOFF.md` §Gate status (24 Sep 26)

- Prove a new environment through the actual creator and run matching checks inside it. Confirm workflow
  availability from the intended branch, permissions, container shell and failure exit before relying on it.
  On Windows pass test names as single arguments and verify selected cases.
- For timing failures inspect elapsed-time reads. Reproduce a threshold crossing with controlled time,
  then pin only the test gesture if appropriate. Keep the real threshold.
- For build variants compare normal output hashes to a clean baseline after each wiring change. Check
  imports for side effects. Prove inclusion by unique content in the loaded file and a build without it.
  Check all outputs for dummy private values. Never use real ones or expose private settings as public.
- Before an irreversible filter derive the keep list from references. Verify retained paths independently by
  content and inspect each intervening commit for bulk additions.
- For external output require exact known identities and agreement with documented output. Refuse unknown
  shapes. For a coverage list match the exact path within the entry meant to record it. Test overlapping
  names, identical names in different folders and names appearing only in historical notes. For heuristic
  checks replay history and current examples after every fix, recording misses and false alarms.

**A simulated finger can focus an empty box without its caret (20 Oct 26, [CI-E2E-FLAKES-1020]).** On some of GitHub's
Linux machines Playwright's `touchscreen.tap` on an EMPTY text box gave it the focus but left the typing caret in the box
the focus came from; the keys that followed reached no box at all (keydown and keypress, no input), so a test's "typed,
Enter" saved nothing. It followed the machine (a failing machine often failed both tries; 9 tries on 6 of 24 machines), never
on his PC, and the caret never came by waiting. Found with an event log of the page printed for the failing test (a debug
branch's workflow — not traces, which slowed a whole share enough to time out seven other tests). The R box tests' tap
(`e2e/rallybox.spec.ts caretFollows`) now puts the caret where the tap should have, only when it is missing. A browser
test that taps a box and then types elsewhere can meet the same: check the caret, not only the focus.

**A browser-test port someone else is already serving (27 Sep 26 — a whole e2e run lost).** Before passing `E2E_PORT` (or
a walk's `HP_URL`), check the port is free: `netstat -ano | grep ":<port> "`. On this PC the presentation deck's server
(`hyperframes present … --port 4186`, started 23 Sep 26) has kept 4186 — and a second one 4187 — listening for days; a run
pointed at 4186 passed its first hundred tests and then failed 192 in a row, every one "waiting for #luser", because the
page it loaded was the deck ("RAPTOR — Presenter"), not the app. Never stop a server that is not yours; pick another port.

**A geometry test red on GitHub's Linux machines only (23 Oct 26, the Leave War's M2).** The app loads no font, so each
machine draws its own: Linux's DejaVu Sans is much wider than this PC's Segoe UI (his iPhone sits between). Before reading
the logs, run the test here with wider letters forced from the first paint — the Leave War browser tests'
`LW_WIDE_LETTERS=1`, or the same init script (a style tag added after the page loads reproduced one failure of three: the
app measures some text as it loads) — and in the test's own order of resizes (loading at the target width missed one).
Prove each fix red-then-green both ways before pushing. Since 12 Nov 26 the browser jobs run in Playwright's image with the
runner's fonts lent to it, to keep these same letters (§Now, the browser jobs); their "Fonts drawn" step prints them.

**The tests that scan source text read comments too (21 Oct 26).** `src/engine/inputs-readers.test.ts` lists every file
whose text holds the store's name `INPUTS`, and `src/state/perms-scan.test.ts` scans for rules decided outside their one
place: a capitals heading in a comment ("… AS THE INPUTS / SANS / MEDICAL TABS ARE") turned GitHub's unit share red. Run
both with the touched tests whenever a change adds or edits a source file, and keep a store's name out of capitals in
prose.

Also run `src/engine/inputsfor-readers.test.ts`. Search for other source scans by file reads and the changed
subject. For changed browser tests check discovery by listing the file's tests, avoid `import.meta` there and
verify every dependency exists in that job's actual checkout. Listing proves loading only.

**The document check run in the middle of a merge reads the other side's changes as yours (13 Oct 26).** With a merge
resolved but not committed it reported "a size marker changed in a change that also touches the app's code" — the marker
had come in with `main`. Commit the merge, then run it.

**A NEW rulings area file is set up in four steps before the first row moves into it (13 Oct 26 — two set-up slips, each a
refused round of the mover).** (1) The file: its `paths:`, title, preamble and the short table's header. (2) Its row in
`DECISIONS.md`'s map with at least one D-number in the last cell — the script rewrites the cell, and an empty one hides the
row ("not in the map"). (3) Its byte tripwire in `RULING_BYTES` (`raptor-port/scripts/docsize.mjs`), added beside the
others, never a placeholder (a patch that missed its anchor wrote one and dropped the scheduler's own tripwire). (4)
`backlog-archive.mjs --rulings --move-rows --dry-run`, then the move, then a row-by-row compare against the base: the dry
run does not run the real run's last inventory, so its pass is not the move's.

**Loaded text is replaced by writing the new text first (8 Nov 26).** `backlog-archive.mjs --move` checks the whole record
after each move and puts both files back when a live ruling is no longer stated in a file that loads: write the
replacement above the old text, then move the old text whole. **And a change that switches on checks reaching other files**
(an area file marked a page, a new rule in the check) is tried first: flip the switch on the file, run the check once,
read only the other files' failures and each page's room under its limit, then put the file back (`git status` clean) —
the debts, and any question for him, come up before the work instead of at its end (9 Nov 26).

**Stopping a gate run's background task does not stop the run (15 Oct 26, twice).** Stopping the task that ran
`gatelock.mjs run` ended only its shell: the `gatelock` process, vitest and its fifteen workers ran on, and the lock stayed
held. Identify this checkout's processes by their command lines. Once they stop, check `gatelock.mjs status`
and confirm the exclusive has ended before building.

**The ask gate** ([ASK-GATE], D4568, D4573; `.claude/hooks/ask-gate.mjs`, design `docs/superpowers/plans/2026-12-25-ask-gate-design.md`)
stops the main chat's questions on a page, card or next-step box, its drawing orders and its orders on marked finds, and a
helper's report without its lines, once each (an order on a marked find, until it answers; a drawing's order and
a page, until its list holds every ruling shown, D4594: `ask-gate.mjs hold <each file to be sent>` says what it lacks; a page then
until a second helper has cleared that very version, D4599, design `docs/superpowers/plans/2026-12-27-ask-gate-clearance-design.md`). It lets a call through on any
error of its own; most are noted in its log, a missing file or a time-out nowhere: silence is no proof that it ran. The
proof is its own log in the store, once the main folder is level with `main`: a real question `refused`, then `looked`. Its store is
`~/.claude/ask-gate/` on his PC; `node raptor-port/scripts/ask-gate.mjs score` counts what it did, `check <file>` tries it on
a hook's JSON without writing. A worktree chat's own copy of the guard is never the one in force: the next paragraph.

**A worktree chat loads its settings, hooks and skills from the MAIN checkout (14 Oct 26).** In a worktree session the
desktop app starts, `.claude/settings*.json`, `.claude/hooks/`, `.claude/skills/`, agents, commands and `.mcp.json` come
from the main checkout's root (`C:\Users\User\projects\Raptor` — the process's `--project-config-root`); only `CLAUDE.md`
and `.claude/rules/` load from the worktree. With the main checkout on an old branch, a merged hook or skill is in force in
no chat (that day: the whole compaction set-up and `/overnight`, the main checkout 208 commits behind). After a merge that
changes these files, bring the main checkout level — on `main` and up to date ([MAIN-CHECKOUT-STALE]) — only when no
chat is using it, it has no tracked changes, and its current commit is safely held on a fetched remote branch. Use
`git -C C:/Users/User/projects/Raptor` on every command: fetch `origin`; confirm `status --short --untracked-files=no` prints nothing (the walks'
untracked pictures are not changes); confirm `log HEAD --not --remotes=origin --oneline` prints nothing (no commit there that is not on GitHub — a detached folder's included); confirm `merge-base --is-ancestor
refs/heads/main refs/remotes/origin/main` exits 0; then `switch main` if needed and `merge --ff-only origin/main`, and
confirm `rev-parse HEAD` equals `rev-parse refs/remotes/origin/main` before calling the update complete. An unpublished commit, a failed check or a refused command stops this update:
leave the folder as it is and say what holds it. Never reset, restore or clean the folder. Verify the loaded settings and
skills in a new chat, by what the app reports (`get_usage`, the skill list), never by running the script by hand.
A hook added or changed in a worktree is not in force in that worktree's chat: the main checkout's is. Once the main checkout
is level, chats already open meet it too, without a restart (26 Dec 26: the ask gate stopped a question in chats 592 and
598, both open before the main checkout was level). Before that, prove it by running the settings file's exact command on one input it must refuse and one it must let through
(the tool call's JSON on its input), leave the in-force proof to a chat's next real call once the main checkout is level, and say so in the handoff; and before
a refusal's message gives a remedy, measure the remedy for each tool it will reach — "add `< /dev/null`" is right for
`node` and wrong for Python, which takes it for a keyboard and waits (`.claude/hooks/script-guard.mjs` M3, 8 Nov 26).

*The baselines in the first paragraphs are history; the current one is `HANDOFF.md` §Gate baseline.*

**Current main baseline — PR #420 ([SYNC-INTEG] medical guardrail batch: medical
member-filed only, relaxed document prompt, clutter-only clear-old-data) MERGED
LIVE 21 Sep 26** — `[S4-BUGHUNT]` merged (PR #422), all nine deploy jobs green,
the live page loaded and checked (the one input window carries Ack / Approve /
Refuse / Move; under-manned reads 0 days). Counts watched on this tree:
`npm test` **5230 across 327 files** (2 vitest projects); `tfin.js` **728/0**;
build clean; `test:e2e` **447 passed / 0 failed** (45 skipped); `smoke:tracker`
**425/0**; `perf` **4/0**; `rulecheck` OK.
**Re-read 22 Sep 26 on `claude/oil-seats-can-earn` after the OIL-seats walk's
fixes, all six watched:** `npm test` **5629 across 352 files**; `tfin.js`
**728/0**; build clean; `test:e2e` **447 / 0** (45 skipped); `smoke:tracker`
**425 / 0**; `rulecheck` OK (53 rulings named by a test, 7 by nothing — the
recorded baseline). `perf` NOT re-run on that branch. Pre-existing note kept: the two
Windows-local geometry crew-rest flakes pass in isolation and on Linux CI.
Post-build bug-checked by BOTH providers (Fable + Astra) — ten findings, all
fixed and test-pinned before the merge.
Pre-build plan red-teamed by Codex (APPROVED after 1 revise round); post-build code
inspected by Codex + Fable (Fable: no permission/data-loss holes). **The per-gate
table and traps below predate this baseline — the trap descriptions still stand;
only their raw counts are older.**

**Earlier tree the table below was captured on — the 5–6 Sep 26 batch, PR #368
(CI head `8b269df` plus a docs-only handoff commit, squash-merged on the
owner's "merge") + PR #369 (one guard on the Shell's pre-warm poll, after
#368's own deploy run 903 went red on `unit (raptor)` with every test green —
the timer trap in the table below).** CI run 901 on `8b269df` and the re-run of
904 on #369: all seven gate jobs green (build + reference suite, unit raptor,
unit leavewar ×2, geometry ×3). Counts in the table are from runs watched here
on that tree (superseded by the #373 baseline above; the traps stand):

| gate | reading |
|---|---|
| `npm test` | **4670 across 275 files** (13 Sep 26, incl. the course-id 1B-i pins) — two vitest projects, raptor + leavewar. **The RAPTOR project is flaky under load on a busy container** (6 Sep 26): three consecutive runs of one unchanged tree gave a post-teardown unhandled error (React's scheduler finishing work after jsdom went away, reported against `src/ui/odds.test.tsx`), then one failed test, then a clean 2632/2632 — while the branch base ran clean too. Every test passes; it is the exit code that wanders. Re-run before treating it as a finding, and read the "Unhandled Errors" block (obs 85) — this is the same shape as the two already fixed. **It is a FAMILY, not one test, and it is LOAD, not the tree (22 Sep 26).** `src/ui/stsaved.test.tsx` joined `odds.test.tsx` in it: two of its cases failed on the two full runs taken while the tracker smoke and the browser gate were running alongside, and passed on the two runs taken alone — 6/6 in isolation, 16/16 run straight after the three new OIL files in one process, and 5449/5449 twice with nothing else going. That file is the expected shape: its subject is a SELF-EXPIRING 1.2s window, so a loaded machine expires it before the assertion. **Do not run the unit gate concurrently with the browser gates**, and do not read a failure from a concurrent run as a finding without re-running it alone. |
| `node reference/tfin.js` | **728/0** (the reference is read-only; the "Ground Programme" title trim rides the tolerant normaliser in `html.test.ts`) |
| `npm run build` | clean |
| `npm run test:e2e` | **lw-phone 128 + lw-desktop 133 passed / 0 failed (21 skipped by project gate); raptor geometry 134 / 0** — three playwright projects, 416 tests, ~12.5 min locally. Two traps from this batch: (a) a `npm run build` DURING a browser run swaps the files the test server serves and fails whatever page load is in flight (one login-timeout red, green on the clean re-run — never rebuild while `test:e2e` runs); (b) a background `npx playwright test` launched WITHOUT `cd raptor-port` runs from the repo root (the chat's STARTING folder — a background shell starts there, not where the foreground shell moved to; [BG-GUARD-FALSE], 26 Sep 26) and reports "No tests found" as exit 0. The older lead stands: the desktop carry-day test ("View-only opens on the day Edit was showing", `geometry.spec.ts`) went red once in the drag round and passed alone — for ~5 s after the edit page opens the store notifies ~10 times and each pass re-lands `eWeek.scrollLeft`, which can race `parkOn`'s scroll. |
| `probes:adapted` | **all 6 GREEN**. **Read the LAST line, not the last tally**: each probe prints its own count as it finishes, and the suite's verdict is the line after it, `all 6 adapted probes passed`. |
| `npm run smoke:tracker` | **the Tracker tab's vendored browser suite** (7 Sep 26) — 427 checks from the standalone repo (13 Sep 26, incl. course-id 1B-i) driven through Raptor's login and tab; builds + serves itself on 4179, or `APP_URL=http://localhost:4173/` against a running preview. ~8 min locally. **427/0 in CI 13 Sep 26** (the first run inside Raptor found six fails, all the host's — five bare Raptor class rules restyling the tab, since reset in `tracker.css`, and one selector the suite itself had to scope to the section). Its 4 tests near the end use a second browser page; a `localStorage.clear()` inside it also clears Raptor's `rules`/`stores` keys in that browser — harmless, but don't run it against a browser you care about. |
| `perf` | **4/0** — board DOM 1023 ≤ **1150** (the ceiling is a SETTLED owner decision since 28 Aug 26 — `CLAUDE.md` §Stable decisions). |
| CI `unit (raptor)` | can go red with EVERY test green: the summary's `Errors 1` line — an unhandled error after a file ended. Run 899 was the 6-second fresh-add timer (`view.ts flashAdded`) firing into a torn-down jsdom (`paintFreshAdds` now returns with no `document`); run 903 was the Shell's self-re-arming pre-warm poll (`Shell.tsx`) firing after a test that never unmounts the App (it now returns with no `window`, #369); a pop-up message's timer (`ui/toast.ts`) did the same on 23 and 27 Dec 26 and now ends quietly too, held by `ui/toastbatch.test.ts` ([TOAST-TIMER-AFTER-TEST]). Both shapes — a long one-shot timer and a re-arming poll in a production module — outlive a test file; read the "Unhandled Errors" block before calling a red run a flake (obs 85). ~~A docs-only push on a PR cancels its running gate job and starts no new one~~ — wrong: measured again 20 Oct 26 on pull request 546, a records-only push on a pull request carrying code started the whole run (GitHub judges the whole pull request, as the line above says). The third shape, 20 Oct 26 (pull request 546's records push, `unit (raptor 3/6)`, 1,444 of 1,444 green): `EnvironmentTeardownError: Closing rpc while "onUserConsoleLog" was pending`, from `src/ui/topbar-pair.test.tsx` — a console line written after the file's world was torn down; green on its one re-run, red again on the next run — the cause: a page the app loads on first visit (`Shell.tsx` `lazy`) finishing after the test, React warning into a closed console; that file now loads both such pages up front ([TOPBAR-PAIR-TEARDOWN-LOG]). A whole-app test file that opens the Leave War or the Tracker loads them in its `beforeAll`. |

**On a local WINDOWS dev box, two e2e specs fail deterministically yet are NOT
bugs** (12 Sep 26): `geometry.spec.ts` "the board flying line carries the brief
inline between MSN and TO at phone width" (raptor) and `leavewar.spec.ts` "a
finger behind an open sheet scrolls the grid itself…" (lw-phone). Both reproduce
on clean `main` and both pass in CI on Linux (a merged-green PR's own checks
confirm it), so they are a Windows browser/layout/touch-emulation quirk — trust
CI for them, don't chase them locally. (`smoke:tracker`'s `addStudent` timeout
that used to sit beside these was a REAL bug, not a Windows quirk — DIAGNOSED +
FIXED 17 Sep 26, see [TRK-SMOKE] in OUTSTANDING-ARCHIVE.md; no longer re-run-and-hope.)
None of these gate a tracker- or storage-only change.

**How the gates lie — the durable traps, worth more than any count:**

- **`npm run perf` asserts FOUR things, not seven, since 10 Aug 26** — two
  DOM ceilings and two behavioural checks. The three per-node TIMING budgets
  were removed as assertions on the owner's decision, after he asked what
  they had ever caught: nothing, in the life of this repo, while the ceilings
  were right all four times they fired. The timings are still measured and
  printed, so a real slowdown is still visible; a wandering number just isn't
  a failure any more. **Do not re-add them, and do not "fix" one by widening
  it** — a bar loose enough to cover a 3×-swinging estimator would pass a
  genuine doubling too. Reasoning and the counted record:
  `docs/probe-sweep.md` §The three timing budgets stopped being assertions.
  If a printed timing ever looks wrong, the PAIRED recipe in the same file is
  still how to settle it: one reading proves nothing on this container (nine
  readings of one unchanged commit spread 1.08×–1.23×).
- **`npm run perf` could never go red until 12 Dec 26** ([CHECKS-ON-GITHUB], found by the plan's two blind reads): the
  file ended without an exit code, so it exited 0 whatever its tally said — a red line showed only to someone reading
  it. Since then it exits 1 when a check fails or fewer than its four ran (proved by a planted ceiling breach and a
  planted behaviour break, each alone: the old file exited 0 on both, the fixed one 1). A tally read from before that
  date is the only record of how it went.
- **`probes:adapted` and `perf` do NOT serve themselves.** The PC refuses both, and `probes-gate.mjs`, because the pull
  request's run does them (D4430). With a true reason, through `gatelock.mjs exec` with `--why`: start
  `npx vite preview --port 4173` first or both fail with
  `ERR_CONNECTION_REFUSED`, which reads like a code fault and is not. **Or run both through the gate that serves the
  build itself** (12 Dec 26, [CHECKS-ON-GITHUB] stage 2): `npm run build`, then
  `node scripts/ci/probes-gate.mjs --port 4173` — it refuses a port already answering, reads both tallies, and stops its
  server whatever happens; GitHub runs the same command as a step of the `tracker (smoke)` job (by measurement: no machine of its own — the
  plan's Revision 1), so a red probe or speed check is a red `tracker`, which fails a code change's verdict.
- **And that cuts the other way: if a preview is ALREADY running on 4173,
  `npm run test:e2e` reuses it and never rebuilds** (`reuseExistingServer` in
  `playwright.config.ts`, off in CI only) — so e2e silently measures whatever
  was built last, not your working tree. A CSS change was proven "still
  passing" against a stale bundle that way, and a deliberately-broken control
  case passed too, which is how it was caught. **Kill the preview before
  trusting an e2e run after editing CSS or markup**, or run the two in the
  other order: e2e first, then start the preview for the probes.
- **The CI runner can run ~30% slower than this container, and vitest's
  default 5s per-test timeout was the margin that failed main's deploy on
  19 Aug 26** — a board.test.tsx test that runs ~1s locally timed out, its
  abandoned cleanup left TEST BLOCK duty rows installed, and the NEXT test
  failed on markup that had nothing to do with it (the misleading half:
  the second failure is the one a reader debugs first, and it is pure
  fallout). The identical commit had passed the identical PR gate minutes
  earlier. Both vitest projects run a 20s testTimeout now (vite.config.ts) —
  headroom, not a target; a test that genuinely needs seconds is still worth
  a look. If a main run ever fails on a test the PR run just passed, read
  for "Test timed out" FIRST, and check whether every later failure in the
  same file is downstream of an un-run `finally`. — every rect Vitest reports is 0×0, so it
  can prove which class was emitted and nothing about what was painted.
  Geometry contracts are gated by `e2e/geometry.spec.ts` (the fourth CI
  gate, 86 checks); wider visual work still wants the probe path
  (`npx vite preview --port 4173` + `probes/`).
- **A MONTH JUMP IS NOT OVER WHEN THE CLICK RETURNS, and a rect read too early
  is a hard failure, not a flake** (20 Aug 26). The Leave War roster's row
  window is deliberately DEBOUNCED to scroll REST (writing scrollLeft mid-fling
  kills a touch scroll's momentum), and the reflow it then runs re-narrows every
  column the hidden rows' chips had widened and puts the anchored column back.
  So a measurement taken straight after `month-MAR.click()` reads a layout
  nothing ever settled at — and taking two boxes in two `boundingBox()` calls
  lets the reflow fire BETWEEN them, comparing a rect from one layout against a
  rect from the next. The blocked-exercise-week e2e did both and failed by a
  byte-identical ~10.9px on BOTH projects, three runs running, which is exactly
  what made it read as a code fault. Repaired with `settleGrid` (poll until the
  scroll position AND a day column's own left edge both hold still — the reflow
  moves the columns without moving the scroller) plus one atomic `evaluate` for
  all three rects. **Any new Leave War geometry test that navigates first wants
  the same two habits.** TWO tests in that family were red on main by 20 Aug 26,
  not one: the blocked-exercise band above, and "every month in the strip can be
  reached and lights itself", whose `expect.poll` passes the instant the strip
  lights up — while the grid is still moving — so the next month was tapped into
  the previous jump's settle. It waits for the grid to be still between jumps
  now. A PRODUCT fix was tried first (dropping the pending anchor correction on
  an explicit jump) and reverted: with it disabled the same scenario still
  passed, so it was not what the failure was about. **Worth restating as a
  habit: prove a fix with the control case before keeping it** — the change
  looked plausible and did nothing.
- **jsdom cannot HIT-TEST either, and that is a separate trap** (12 Aug 26). A
  pointer bug on the board hid there for a day: dispatching a synthetic
  pointerdown straight at the element you mean is not what a finger does, and a
  gesture wired to the wrong element passes every such test. The board swipe's
  real fault was that mid-settle a finger landed on `.schedboard` (the live board
  was a screen away and the preview was `pointer-events:none`), so the press went
  to an element with no listener on it. **In a browser test, dispatch to
  `document.elementFromPoint(x, y)`, not to the element you have in hand.** The
  swipe itself was removed hours later, so the worked example is gone with it —
  the lesson is not, and it applies to the row-drag and puck-drag machines that
  are still there.

*The section below moved whole from `HANDOFF.md` §Deploy on 24 Sep 26. Its GitHub Pages parts are history since D59 —
the Now block at the top of this file is current.*

## Deploy — the traps, all still live

- **ON GITHUB'S WINDOWS MACHINE A STEP'S PROCESSES STOP WHEN THE STEP ENDS (met 13 Dec 26, [WALK-TRIAL-2]).** A server
  started in one step was served and checked, then gone 5 s later when the next step's walk opened its first page
  (connection refused, all six machines). Start a server and use it in the same step there (`walk-trial.yml`, "Serve and
  walk"); and start it from PowerShell, so its process number is a real Windows one — a Git Bash `$!` is not.

- **ANOTHER CHECKOUT'S PREVIEW CAN HOLD 4173, AND A BROWSER TEST THEN TESTS ITS BUILD (met 16 Oct 26, Quals' one row).**
  Locally the browser tests reuse a server already on their port, so with another worktree's `vite preview` left on
  4173 they ran against that checkout's OLD app and failed on what this change had removed. Before a browser run in a
  worktree, look at who holds the port (`Get-NetTCPConnection -LocalPort 4173` → its process's command line) or run with
  `E2E_PORT=<a free port>`.

- **A NEW BROWSER-TEST FILE MUST BE NAMED IN `playwright.config.ts` (met 10 Oct 26, `[SEEN-BATCH-2]`).** The `raptor`
  project lists its spec files by name (`testMatch: /(geometry|medical|…)\.spec\.ts/`); a new `e2e/<name>.spec.ts`
  that is not added to that list is "No tests found" when run alone and is silently NOT RUN by `npm run test:e2e` —
  a gate that passes without the new tests. Add the name in the same change, then run the file alone once and read
  its count.

**SUPERSEDED 23 Sep 26 (D59): the repo is PRIVATE, GitHub Pages is GONE and the publish job is OFF — Vercel is the only viewer (`raptor-kai-e2f5.vercel.app`); the Pages traps below are history until `[DEPLOY-DOCS]` rewrites them.** Was: **Two channels since 15 Aug 26 — Vercel for speed, Pages for the official
site.** The owner's dev loop felt like ~20 min per change; the fix was to stop
routing every look through the gated Pages deploy.
- **Vercel** builds `raptor-port` from the root `vercel.json` and gives every
  branch/PR its own live URL in ~1 min, ungated — the fast per-branch preview
  the owner taps himself and the one to drive while iterating. Not a gate: a
  red preview is still just a preview. The owner connects it once in the Vercel
  dashboard (Import the repo; `vercel.json` carries the build settings so no
  dashboard config is needed). Contract: `CLAUDE.md` §Build & verify.
- **GitHub Pages** stays the OFFICIAL, gated site, published on merge to main
  only — the "done means live" endpoint. Paid once per session, not per change.
- **CI was sped up the same day**: the Playwright browser download is cached
  (`actions/cache` keyed on the lockfile) and the geometry suite runs 3
  workers with one CI retry (`playwright.config.ts`). NOT all cores — the
  first `workers:'100%'` run on main starved the shared vite preview and
  flaked the desktop carry-day test, failing the publish; 3 keeps most of the
  ~30% win (~1.7min → ~1.2min at 4 cores) with headroom, and the retry
  absorbs a residual flake visibly (the reporter logs retried passes). That
  made the checking wait ~2–3 min in August; by 3 Sep 26 the suites had grown
  to 17 min serial, which is the next bullet.
- **SINCE 23 Sep 26 (D89) THE DEFAULT IS ONE JOB ON THE OWNER'S PC** — a self-hosted Windows runner,
  the `pc` job in `deploy.yml` (private repo = GitHub's 2-core machines, `[CI-TWO-CORES]`). The
  parallel jobs below are the way back: set the repo variable `CI_ON_GITHUB` to `true`. The runner is a
  Windows SERVICE under NETWORK SERVICE at `C:\actions-runner\actions-runner` (never delete
  `C:\actions-runner`); take it OFF the repo before any collaborator is added (`deploy.yml`, SEC-101).
- **Never push to a branch while its pull request's checks are running (owner, D151)** — the push restarts
  the whole run and cancels the one in progress, even a notes-only push. Batch notes; push when it is done.
- **The gates run as PARALLEL JOBS since 3 Sep 26 (owner ask: "shorten the
  time taken to merge live").** Measured on #354's publish, the last
  single-job run: 17m26s end to end = install+build 20s, vitest 9m41s
  (1563 s of test time over 4 workers), Playwright 6m29s (1071 s over 3
  workers), Pages publish 5 s. So the wait was the two suites queued on one
  runner, and Leave War was most of both: its ten heaviest jsdom files
  (`src/leavewar/ui/*.test.tsx`, each test renders a 365-column year) were
  two thirds of the unit time and its two browser projects three quarters of
  the geometry time. The workflow now runs `build` (tsc + bundle + parity +
  artifact), `unit (raptor|leavewar)` via `npx vitest run --project`, and
  `geometry (raptor|lw-phone|lw-desktop)` via `npx playwright test --project`
  as six parallel jobs; `deploy` needs all of them, so nothing publishes red
  and the gate set is unchanged. Public repo, so the extra runners are free.
  MEASURED on the first parallel PR run (#355's gate on the workflow commit,
  same tree as #354's 16m16s serial PR gate): **8m28s end to end** — build
  41 s (parity 27 s of it), unit raptor 4m38s, unit leavewar **8m24s** (the
  long pole, and slower than the ~5 min estimate: its ten heavy jsdom files
  each want a whole core, so four of them side by side on a 4-core runner do
  not scale the way the mixed serial run did), geometry raptor 2m29s /
  lw-phone 3m17s / lw-desktop 3m07s. Every leg spends ~10 s on runner
  setup and ~20 s on Chromium install even with the cache hit. On main add
  the publish (5 s on 3 Sep). So the Leave War unit leg is SHARDED in two in
  the same PR (`--shard=1/2`, `2/2`): vitest splits the file list by a sha1
  of each path — fixed, not duration-aware; replaying that hash over the
  serial run's per-file times gives ~595 s / ~433 s with the heavy files
  5/4, so expect the leg at ~5 min and the whole gate at ~5 min. Record the
  measured figure from the PR run that carries it. Making the Leave War
  jsdom tests render less than a full year would cut the LOCAL gate too and
  is the deeper fix. Rejected: publishing on main without re-running the
  gates (90 s, but the owner merges before the PR gate finishes, so the main
  run is the only CI that completes before publish) and paid larger runners.
- **Docs-only PRs and pushes skip the workflow entirely** (history: since 8 Nov 26 a pull request always starts it, and since 7 Dec 26 the push filter is a `paths:` list that puts the register of rules held by tests back — see "Docs-only changes skip the gates" above) (`paths-ignore`:
  `**.md` + `.claude/**`, added the same day — nothing under those patterns
  is imported into the bundle, verified by grep). A session-handoff commit
  therefore has NO checks to wait for — do not sit waiting for a "build" check
  that will never appear on such a PR. Skipping the gates gives no permission to merge (corrected 17 Sep 26; the old wording said "merges immediately", the same
  stale exemption that got a fix merged without him on 9 Sep). For when a notes-only pull request may merge by itself,
  follow `.claude/rules/shipping.md` §"Push" and "merge live" (D4063, D4230). A mixed
  code+docs PR still runs the full gates (a draft the quick check, D4701). **Changed 8 Nov 26 for pull requests ([TESTS-REQUIRED-ON-MAIN]):** a notes-only
  pull request now starts the workflow, which skips its gates from inside and reports "checks passed" — §Now above,
  the bullet "Docs-only changes skip the gates"; a push to `main` still skips the workflow entirely.
- **Known cosmetic warning, deliberately deferred (15 Aug 26):** the runner
  logs "actions/checkout@v4, setup-node@v4, cache@v4 target Node 20, forced
  onto Node 24". A warning, not a failure — every run passes with it. Bump
  the action majors on a quiet day, NOT bundled into another workflow change:
  the one workflow edit this repo shipped broke main's deploy on its first
  run (the workers flake), so workflow changes go one at a time.

GitHub Pages must stay enabled (Settings → Pages → Source: GitHub Actions).
The workflow refuses to publish on any red test. The four gates also run on
every **pull request** into main, so a red PR is caught before merge; a PR
run gates only — it uploads no artifact and never deploys. Publishing stays
push-to-main.

**Checking a shipped change against the deployed page is a standing
instruction** (owner opened the network policy, 7 Aug 26) — a green workflow
is not evidence the page serves. Recipe and the three Chromium launch
settings it needs (without them every host fails as `ERR_CONNECTION_RESET`,
which looks like an outage and is not): `CLAUDE.md` §Build & verify.

- **The publish step has a ten-minute ceiling you cannot raise.**
  `actions/deploy-pages` polls until Pages serves the artifact and aborts at
  600000 ms, CANCELLING a deployment that is still reporting progress — so a
  green build publishes nothing. Passing a bigger `timeout:` does not work;
  the action clamps it and says so in the log. Pages took about 8 minutes for
  this repo in early August (two minutes of margin against a queue nobody here
  controls) and 5 SECONDS on 3 Sep 26 — the ceiling is a trap for slow days,
  not the daily cost; the daily cost is the gates, above. Ruled out as causes
  before blaming the queue:
  the artifact is 0.15 MB over 5 files, the environment goes
  waiting→queued→in_progress in 1–3 s, and the repo sits at 2 deployments/hour
  against a soft limit of 10. If the wait becomes permanently over ten
  minutes the fix is a different publish path — a `gh-pages` branch, which
  never waits on the rollout, or another host — not a re-run and not another
  timeout value. Reasoning is in the deploy step's own comment in
  `.github/workflows/deploy.yml`.
- **Three GitHub-side faults, separate from that ceiling and from each
  other**, and one of them makes retrying pointless:
  - `Failed to resolve action download info` · `Service Unavailable` /
    `Bad Gateway` — the runner could not fetch the action definitions. It
    never reached the repo. Re-run.
  - **`Invalid actions OIDC token ... No keys from key endpoint match` — the
    trap.** It appears when you RE-RUN an old failed job: that run's identity
    token has since rotated, so re-running a stale run can NEVER succeed
    however many times it is tried. Trigger a FRESH run instead
    (`workflow_dispatch` on `deploy.yml`, ref `main`), which mints a new one.
  - **No runner assigned at all** — job cancelled after ~15 min with an empty
    `runner_name` and zero steps recorded. Pure capacity. Re-run later.
- **The Actions status API reads 10–20 minutes STALE, and that is the single
  biggest time-waster in this pipeline.** Repeatedly it reported a step "in
  progress" that had finished half an hour earlier — a gate that took 2m17s
  looked hung for 35 minutes, and the natural conclusion (something is wrong
  with my change) was wrong every time.
  **`list_workflow_jobs` is NOT a reliable way round it** — that was the
  advice here until 10 Aug 26, when a PR gate that finished at 10:36:13 was
  still being reported step-by-step as "Geometry in progress" by that very
  endpoint more than thirty minutes later. It is sometimes fresher; it is not
  dependably fresher, so do not plan around it. On that run the PR
  **check-runs** endpoint was the one that eventually told the truth.
  What DOES work, both measured: for a PUBLISH, the deployed page itself is
  the only trustworthy signal — poll `curl -sS https://seejiaokai.github.io/Raptor/`
  for the new bundle hash out of `dist/index.html` (Pages rolled over in
  90 s–3.5 min all day, nowhere near the ten-minute ceiling). For a PR GATE
  there is no page, so there is no fast signal at all: budget for the answer
  arriving up to half an hour after the job really finished, poll on a long
  interval rather than a short one, and spend the wait on something else.
  Never conclude a run is hung from that API alone, and never re-run or
  dispatch on it.
- **Two token traps.** A merge made with the **raw session token** (curl
  `PUT /pulls/{n}/merge`) produces NO push-deploy at all, while a merge
  through the **GitHub tooling** triggers one normally — so do not reflexively
  dispatch after merging; check for a push run first, or the dispatch
  supersedes a healthy run and cancels it (the concurrency group is
  `cancel-in-progress`). That mistake was made here twice, once in each
  direction. And the raw session token gets `403 Resource not accessible by
  integration` on `POST /actions/workflows/{id}/dispatches`, which returns an
  EMPTY body on success too — so a script cannot tell refusal from success and
  will cheerfully report runs it never started. Dispatch through the GitHub
  tooling, not curl.

## The checks run on HIS PC

A Windows service under NETWORK SERVICE at `C:\actions-runner\actions-runner` (never delete `C:\actions-runner`);
its folder permissions were tightened by him (Astra SEC-102, done). Why that mattered: the folder inherited
"Authenticated Users: Modify" from `C:\`, and this PC has more local accounts than its one user — the coding
tools create sandbox accounts of their own — so any of them could have replaced what the service runs on every
check. Any future local service: list the ENABLED local accounts and the folder's inherited permissions before
trusting the service account. PR #428's evidence (the Leave War fixes):
`raptor-port/docs/handpass/2026-09-23-lw-monthjump.md` PART TWO.

- **Once the repo is private: they run on HIS PC** (D89): one job, a Windows service, the `pc` job in `.github/workflows/deploy.yml`; the
  way back to GitHub's own machines is the repo variable `CI_ON_GITHUB=true`. Never two full gate runs at once,
  and never a full local run while his PC's runner is mid-run (D86).

## How pushes cost runs (his question, 23 Sep 26)

Any push to a branch with an open PR re-runs the whole check set, or on a draft the quick one (D4701), even notes-only (D151's reason). Notes wait
and ride along with the next real change or the merge; the merge itself earns one run on `main`.

## Vercel's daily build limit and build billing (8 Nov 26, D1794)

Check the provider's current counting rule before promising savings. Verify the actual usage event after
an authorised run. A successful skip command alone proves no saving.

- **The free plan allows 100 builds a day,** over a rolling 24 hours. Past it, a build fails with "Deployment rate limited
  — retry in 24 hours" and gets through only when an older one ages out. On the morning of 8 Nov 26 the repo had made 144
  in 24 hours, and the production build of a notes merge on `main` was refused, so the live app did not update. Check
  whether Vercel's Production deployment holds the merge; the shipping steps say when a merge is done, the daily-limit
  case included (D3356).
- **SUPERSEDED 5 Dec 26 (D3355, D3356) — history, do not follow:** Vercel builds `main` only, so a spare branch builds
  nothing, and no Promote is asked of him; a refused live build is done once the GitHub link shows the merge, and
  Vercel is brought up to date as [VERCEL-CATCH-UP] sets, nothing pushed to `main` for it. The old steps: **A merge the limit refused is not retried, and Vercel does not build a commit it has already tried** (26 Nov 26,
  chat 189 — pull requests 843 and 849): a branch pushed at `main`'s own commit got no build; an EMPTY commit on that
  branch built at once (Ready in about 3 minutes, between other chats' builds). Check its tree is `origin/main`'s, then
  he presses Promote to Production on that build's own page (the Vercel status link on the commit), on his PC; "Ready ·
  Production · Current" there, and a new Production deployment for that commit on GitHub, prove it.
- **A build the Ignored Build Step cancels still counts toward that limit,** so skipping notes-only pushes that way does
  not lower the count; a branch with automatic deployments turned off (`git.deploymentEnabled`) makes no build at all.
- **A notes-only push skips its build (13 Nov 26, D2032, [VERCEL-SKIP-NOTES]):** `vercel.json`'s `ignoreCommand` runs
  `raptor-port/scripts/vercel-ignore.mjs`, which compares the push with `VERCEL_GIT_PREVIOUS_SHA` — the branch's last
  SUCCESSFUL deployment, so a run of skipped pushes is still measured from the last real build — and skips only when
  every changed file is a note; anything else, a branch's first push, or a base outside Vercel's 10-commit clone that a
  deeper fetch cannot reach, builds. A skipped push shows as Canceled on Vercel; `main`'s live app keeps serving the
  last build, which holds the same app (since D3355 no other branch builds on Vercel at all). It saves build minutes (Pro bills those), not
  deployments (the count above is unchanged). To force a build of a notes-only commit: Redeploy on Vercel, unticking
  "Use project's Ignore Build Step".
- **His Vercel plan is the free one again (5 Dec 26, D3356 narrowing D1794),** so the 100-a-day limit above applies;
  Vercel builds `main` only (D3355), and a live build its limit refuses is brought up to date by the chat once the limit
  allows, by the way [VERCEL-CATCH-UP] sets — open until built, nothing pushed to `main` for it meanwhile. The Pro
  bullet below is history.
- **Pro (from 8 Nov 26) allows 6,000 a day but bills build minutes** past its US$20 monthly usage credit: US$0.0035 per
  CPU minute, the duration rounded up to whole minutes, 2 CPUs on the Basic machine and at least 4 on Elastic, the default
  after upgrading. He spends no more than US$20 a month on it (D1794), so builds are kept inside that credit: the Basic machine, a US$1
  budget that only warns, and back to the free plan if it warns; the budget's
  "Pause Production Deployments" stays off, since it takes the live app down.

## Lean working copies — helpers' copies leave out the walk pictures (his D2290, 22 Nov 26; chats' own copies too, D2292)

Derive paths from this checkout's verified root and confirm its branch before editing. Name the root in each
helper brief. Isolate writers from shared restores, then verify their reported changes survived. Open the
Start row of `.claude/skills/SUPERPOWERS-VENDORED.md` change 10 before preparing a copy's packages: its own,
never a link (D4333, D4121).

`scripts/lean-copy.mjs` ([HELPER-COPIES-NO-PICTURES]): a NEW copy of the project made for a helper, a reviewer or a
chat leaves out the picture files under `raptor-port/docs/img/handpass/` — 8.0 GB of the project's 8.6 GB on 22 Nov 26
— by a git sparse checkout; every other file there (results, notes, scripts, and the drawing check's record folders
whole) stays. A real copy measured 929 MB against 8.3 GB. The main folder is never touched. It leaves out the pictures
of each walk folder the copy's commit holds, by name, so a new folder there is inside the copy. **Since his D3374
(7 Dec 26) a new walk's pictures are not saved into the project at all:** they go to the chat's folder on D
(`docs/walk-scripts.md` §5); `.gitignore` leaves any new picture under the pictures folder out (the drawing check's
folders kept), and the document check fails one forced in with `git add -f`, or an old tracked one re-drawn, in any
commit since the base, even one taken out again — it counts only a commit whose own `.gitignore` carries the rule, and
a merge only what matches none of its parents, so older branches' walks pass when they bring `main` in by a merge
(never a rebase, which re-makes their commits under the rule). This section is about the OLD pictures, until the talon
switch takes them out of the history ([GITHUB-SHRINK]). **A picture written into an OLD walk's folder is the trap** (found by all three reads, 22 Nov 26): a new
one is refused by `git add` aloud, but one written over a picture the commit holds is skipped by `git add -A`, `add .`
and `commit -a` without a word — so git's `pre-commit` hook (put in place by `install`) stops such a commit and names
the command, `… lean-copy.mjs get <folder>` (seconds — the copy shares the main folder's store, and fetching keeps the
new pictures). **No copy is slimmed until that guard is in place on the PC** (the fix-round reads: before `install`,
helpers were told of a guard not there); a guard that cannot check stops the commit too, and `LEAN_COPY_GUARD=off`
lets one commit through. `install` keeps a copy of the script beside the hooks, for a copy switched to a branch cut
before the script existed, and a lean copy with no script or node at all is stopped, never waved on (the third read).
The commands run from the project's top folder. An exported read-copy (no `.png` under the pictures folder) says what
it is, never "the main folder". The Leave War's browser test re-draws two pictures in the old folder `2026-10-27-lw-m4/d1444/` on every
run, so in a lean copy it trips the guard: fetch the folder and `git restore` them. The hooks act only on a copy made
in the last 15 minutes (its `commondir` file's time) and never on one set whole (`… full`, or `RAPTOR_FULL_COPY=1` at
its making); a copy with picture changes of its own is left whole. `… slim` by hand slims an older copy (a long-lived
copy fills again as `main` brings new walks in). Tests: `node --test scripts/lean-copy.test.mjs` (the Docs guard runs
them). **Every way in writes the copy whole first and slims it after**, so making one still needs the full space for a
minute or two — three helpers at once, about 25 GB.
- **The app makes its copies without git's checkout hook** (tested 22 Nov 26 in a throwaway project): a helper's
  `isolation: "worktree"` copy never ran `post-checkout`. So the app's copies are slimmed by its own hooks in
  `.claude/settings.json` — SubagentStart, acting only on the copy named `agent-<the helper's id>` (never the copy of
  the chat that started it), and SessionStart on `startup` for a chat started in a copy of its own — each handing the
  helper or chat a note on how to reach the pictures. The app's own clean-up of an unchanged helper's copy still works
  (tested). The chat path was tested with `claude --worktree`; the desktop's own worktree sessions were not started
  for the test — the git hook below is their second net. A `WorktreeCreate` hook was set aside: it replaces the app's copy-making, and the app then never removes a
  helper's copy, so they would pile up again. A hook keeps one deadline, 230 s from its start (the hooks' limit is
  300), every git step inside it; the long step runs as a child the hook does not own: three slimmed at once took
  112 s each (the Opus read). Past the deadline it is left to finish and the note says "still being slimmed" — never
  "lean" or "whole"; a slim stopped part-way is said too, and `… status` names a git still busy. Commands typed by
  hand (`full`, `get`, `slim`) have no time limit: on a real copy they run past a minute.
- **Copies made by typing `git worktree add`, and Codex's,** are slimmed by git's `post-checkout` hook, which git runs
  only for a NEW copy with the null commit as the old one, and its note is shown on the screen of whoever made it. Git
  keeps hooks outside the project, so both hooks are put in place once per PC: `node raptor-port/scripts/lean-copy.mjs
  install` from the main folder (`uninstall` takes them out; it never replaces another hook; it also switches git's
  per-copy settings on once, since copies made together on a PC that never had one could trip over that one shared
  file — Fable, 6 of 40). Not covered: `git worktree add --no-checkout`, which runs no checkout hook (no recipe here
  uses it); that Codex makes its copies this way is not proven.
- **Reviewers' read-copies were already lean:** `docs/codex-guide.md` §Reading a commit that is not the branch head
  exports without the pictures (19 Nov 26); `get` there says the pictures were never in it and to open them in the
  main folder.
- **The document check counted a left-out file as missing:** two rulings (D340, D1575) name a home inside the pictures
  folder, so `npm run docsize` failed in every lean copy and passed in the main folder; it now counts a file git marks
  as left out (`ls-files -t`, "S") as present.
- **Git Bash rewrites a leading `/` in a sparse pattern into a Windows path** (`!/raptor-port/…` became
  `!C:/Program Files/Git/raptor-port/…`, and the copy kept every picture). Run git by hand with `MSYS_NO_PATHCONV=1`;
  the script calls git directly, so it is not exposed.
