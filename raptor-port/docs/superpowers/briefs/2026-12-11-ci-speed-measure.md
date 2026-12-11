# [CI-SPEED] — where GitHub's run on a pull request spends its time (chat 346, 11 Dec 26)

Measured from the GitHub Actions timings (`gh run view <id> --json jobs`) of ten recent pull-request runs of
"Deploy to GitHub Pages" (`.github/workflows/deploy.yml`). It covers seven runs on `claude/m365-hosting-trial-264`, whose
app code is close to `main`, two on the multi-squadron batch `claude/msq-b1-screens-135` (pull request 826) and one push
to `main`. Per-file unit times come from the unit legs' logs. Per-file browser times come from the geometry legs' JSON
results (run 48618863064). The scripts used are in the chat's scratchpad. The figures are reproducible with
`node raptor-port/scripts/unit-times.mjs --check <run ids>` and `gh run download <id> -p 'geometry-*'`.

## End to end

| Branch | Runs | End to end | The longest legs |
|---|---|---|---|
| near `main` (hosting trial, a `main` push, tracker-export) | 9 | 9.7–11.2 min, typically about 10 | geometry (lw-phone) 7.7–9.4 · geometry (raptor 4/4) 8.1–8.8 · unit (leavewar 4/4) 7.0–9.7 |
| the multi-squadron batch (826) | 2 | 12.8 and 18.2 min | unit (raptor 6/6) 12.0 · unit (raptor 5/6) 13.6, plus a 3-minute wait for a free machine |

The work that is not testing is already small. On each leg the checkout plus installing the packages takes about
20–30 s, and starting the browser image takes 0.3–0.5 min. The build takes under 1 min. The code check takes under 2 min.
The two jobs at the end ("held by the runners" and "checks passed") take about 0.5 min together. The usual savings —
keeping packages between runs, a light checkout without the pictures, skipping the tests on a notes-only change — are
all in place already (D822, D1089, D1091, [TESTS-REQUIRED-ON-MAIN]). The time is the tests themselves, and how unevenly
they are split across the machines.

## Why the parts are uneven

1. **The unit tests' timing list is seven weeks old.** The unit legs split their files by `src/testing/unit-times.ts`,
   which was written on 21 Oct 26 from 683 files. About 1,130 files run today, and 1,328 on the batch. A file the
   list does not know goes to a part chosen by its name, not by its time. On the near-`main` runs the parts finish
   anywhere from 3.5 to 9.7 min. A refreshed list (`unit-times.mjs --check`) predicts even parts: 948 s of file time
   each for the scheduler and 916 s for the Leave War.
2. **The browser tests are split by count, not time.** Playwright's `--shard` gives each part an equal number of tests
   (230 each), but their times differ widely. Run 48618863064 gave the scheduler's four parts 682 s, 704 s, 1079 s
   and 1401 s of test time: part 4 holds save-note (373 s) and schedule-tab (169 s). An even split is about 967 s
   each, or about 5.5 min of wall time against today's 8.
3. **The Leave War phone browser set is one machine.** It has 369 tests and 1,192 s of test time, about 7–9 min of
   wall time. The desktop set was split in two on 20 Oct 26 (D1089); the phone set never was.
4. **On the batch, one file is the floor.** The batch doubles the scheduler's unit test time (9,540 s against 4,767 s
   near `main`). One new file, `src/ui/msq-guard-open.test.tsx`, takes 670 s by itself. A file runs on one machine, so
   that part can never finish in under about 11 min, however the files are spread. The other large new files are
   msq-guard-doors (327 s), msq-guard-discard-warswitch (268 s), msq-guard-doors-switch (231 s), msq-s2-u6-page
   (211 s), msq-guard-drops (181 s) and msq-guard-discard-lw (171 s). Near `main` the largest are histjump (355 s),
   availwin (278 s) and board (277 s).
5. **Two pull requests at once queue for machines.** A run uses about 22 machines at once: 19 test legs, the build,
   the code check and the Docs guard. The free plan allows 20 across the whole account. When two chats push within
   minutes of each other, legs wait 1–4 min to start. Run 48609606340 lost 3 min this way.

## The options put to him (11 Dec 26)

- **A — even out the parts** (recommended): refresh the unit tests' timing list, from batch runs too; split the
  browser parts by measured time instead of by count; split the Leave War phone browser set in two. Near `main`, about
  10 → about 7 min. On the batch this alone saves little, because of point 4. Risk: low. No test is dropped, and a check
  already proves every unit file runs in exactly one part; the same check is added for the browser files. It is one
  more machine, so two runs at once queue a little more. Rulings: within D822 and D1089 ("every area still checked on
  every run"); a change under `.github/` merges only on his "merge live".
- **B — break up the batch's slowest test files**: split msq-guard-open and the other large guard test files into
  smaller files, and look at why they are slow. These are tests of who may open and change which squadron's data
  (permissions), so no test may change or be lost; the count is checked before and after. This must be done by
  chat 344 on the batch's branches, or after the batch merges. With A, the batch goes from about 12–13 to about
  10 min. Risk: medium (permission tests, another chat's files). Rulings: D1089 and the multi-squadron build's own
  rules for its tests (D2232–D2238).
- **C — only the touched tests on in-between pushes, the full set before the merge**: an in-between push becomes about
  3–4 min; the last run before "merge live" stays the full 10. Risk: higher. A change that breaks a test in another
  area is found only at the end. It goes against D1089 ("areas are not skipped") and D1086 (GitHub's run is a job's
  full check), and against the runner guard's register check (D3392), which reads every named test on every run.
  Not recommended.

**His answer (11 Dec 26, D3900): "A and Fable plan"** — A is built now; a fresh Fable writes a plan for when GitHub
runs every test and when only the tests of the areas a change touches (a smarter C, keeping a full run before his
"merge live"), read blind by Astra and a fresh Opus and put to him before any of it is built.

Not offered: bigger, paid GitHub machines (billed by the minute even on a public project — deploy.yml's header, D822);
more caching (setup is already under half a minute a leg).
