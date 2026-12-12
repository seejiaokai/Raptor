# [TEST-DIET] — his PC measured, night of 11–12 Dec 26 (D3902)

Chat 348. The night run of the corrected plan's §3 (`raptor-port/docs/superpowers/plans/2026-12-11-test-diet-plan-corrected.md`),
each figure beside the plan's estimate. **Measured** means read from that run's own logs; **estimate** means worked out
from them and not run as such.

- **When and on what:** started 12 Dec 26 01:16 (his PC's time), ended 05:05 — 3 h 49 min of runs, every run of §3.4
  done, none cut by the clock; no lock wait (every other chat paused, on his word). The copy: a detached copy of `main`
  at `cd1c3ed8e`, on drive D, its own packages (`npm ci` before the start). Nothing tracked changed in it overnight.
- **His PC:** 16 logical processors, 47.9 GB of memory. Node 24 (the `pc` job's is 22); drive D (the runner's is C);
  his account (the runner's is NETWORK SERVICE); free ports (the job's are 4273/4279) — the four differences §3.4 names.
- **Raw results** (not in the project): `D:/raptor-work/348-test-diet/measure/` — `summary.md`, `night.log`,
  `sample.csv`, one folder per run, `D/*.cpuprofile`.
- **Two failures the runs met, neither caused by the measurement:** the document check failed in every run that ran it,
  only on `main`'s own size tripwires (`main` stood over its backlog ceiling that night; chat 361 is raising it); and
  one browser test failed once in eight browser runs (R2) — the Leave War phone test "the grid shown again after
  Approvals draws the month in view by itself", already filed as [LW-APPROVALS-PHONE-FLAKE]. Every other part passed:
  17,705 unit cases, 1,485 browser cases, 472 smoke cases, each run.

## (a) Today's full check on `main`, part by part

| | Plan's estimate (main's set) | Measured |
|---|---|---|
| A chat's own full run, one part after another (R2, R3) | 33–35 min | **31.6 and 31.5 min** |
| The `pc` job's own sequence (R1) | 33–38 min | **34.8 min** |

R3's parts (R2's alike): unit tests 804 s · build 4.5 s · the 728-test reference check 17.6 s · browser tests 691 s
(8 workers) · Tracker smoke 357 s · rule check 0.9 s · document check 13.6 s.

R1's parts: package install 5.8 s (the copy already held its packages — a fresh runner's first install will be
longer, not measured) · build 4.7 s · reference check 22.7 s · unit tests 827 s · browser install 1.7 s · browser
tests **871 s at 6 workers** · smoke 357 s.

- **A cold results cache costs the unit step about 20 seconds** (R1's 827 s against R2's and R3's 809 s and 804 s) —
  not the minutes the plan allowed for (§3.4, "R1 comes first").
- **The `pc` job's 6 browser workers cost about 3 minutes** against a chat's 8 (871 s against 690 s).

## (b) Side by side — what it saves, what it costs

| Run | What runs beside what | Plan's estimate | Measured | Against R2/R3 (31.5) |
|---|---|---|---|---|
| S1 | smoke + document check + rule check beside the unit tests | 28 min | **25.5 min** | −6.0 min |
| S3 | the same three beside the browser tests | 28 min | **25.3 min** | −6.2 min |
| S2 | as S1, unit tests narrowed to 12 workers | 29 min | **26.1 min** | −5.4 min |

- **S3 is the better form.** Beside the browser tests the three parts cost them nothing (692 s, as alone); beside the
  unit tests (S1) they slow the unit step by about 15 s and stretch the smoke from 357 s to 409 s, and the PC's free
  memory fell to 123 MB.
- **The plan's step 3 asked for "a gain of about 5 minutes or more"** before building the side-by-side script: met
  (about 6 minutes).

## (c) The unit step: heaviest first, fewer workers

| Run | Plan's estimate | Measured | Against R2/R3's unit step (804–809 s) |
|---|---|---|---|
| C1 — heaviest files first (`--shard=1/1`) | 13 min | **812.7 s** | no gain |
| C2 — 12 workers instead of all | 14 min | **839.8 s** | about 30–35 s slower |

- **Heaviest-first does not help:** the processors are 97–98% busy for the whole unit step, so the step ends when the
  total work is done, whatever the order. The "heaviest first on a cold cache" line of §7 (0 to −2 min) is 0. Drop it.
- **Fewer workers cost half a minute but make the step safer.** At full width the PC's free memory fell as low as
  83 MB (S3), 107 MB (R2) and 346 MB (C1) of 47.9 GB; at 12 workers its lowest was 3,067 MB. Cases over 10 seconds
  fell from 32–39 to 14, and the slowest case — the traffic marks' M16 — from 17.1–17.5 s to 14.3 s, further from the
  20-second limit it crosses on GitHub's machine (chat 361, pull request 826's run, 11 Dec 26).
- `histjump.test.tsx` took 409–448 s inside every full unit step (the plan's first figure: about 5.5 min) and was the
  last file to finish in R1, R2, S1 and S3.

## (d) Where the time goes in the heaviest files (profiles, each file alone)

| File | Alone, profiled | The after-paint pass (`refreshHighlights`, with all it calls) | Of that, its page-wide searches | `paintTimeGaps` | `paintSelRings` |
|---|---|---|---|---|---|
| `src/ui/histjump.test.tsx` | 209 s | **53.2%** | 49.6% | 18.1% | 2.5% |
| `src/ui/availwin.test.tsx` | 138 s | **78.1%** | 73.4% | 21.9% | 11.8% |
| `src/leavewar/ui/personwindow.test.tsx` | 117 s | — | — | — | — |

- **The schedule files:** the after-paint pass is half (histjump) to three-quarters (availwin) of each file's time,
  nearly all of it the page-wide searches (`querySelectorAll`); `closest` is about 1% — as the Opus read found. Q2's
  "about half the time of the slowest schedule tests" is "half to three-quarters".
- **The Leave War file:** 33% is React's own drawing (`render`), 10% page-wide searches; no after-paint pass.
- Alone, histjump takes 209 s; inside a full unit step it takes 409–448 s — the rest is waiting for processors.

## (e) The browser tests' width

| Run | Workers | Measured |
|---|---|---|
| R1 | 6 | 871 s |
| R2, R3, S1–S3 | 8 | 684–692 s |
| E10 | 10 | **598 s** |
| E12 | 12 | **559 s** |

No failure and no retry at 10 or 12; the PC kept at least 14.9 GB free. **12 workers save about 2.2 minutes against
8** and about 5.2 against the `pc` job's 6.

## What it adds up to — estimates from the measured parts

| | Today (measured) | With the S3 side-by-side (measured) | Plus browser tests at 12 workers (estimate) |
|---|---|---|---|
| A chat's own full run | 31.5 min | 25.3 min | **about 23 min** |
| The `pc` job, once private | 34.8 min | about 29 min (estimate: R1 less its smoke, 6 min) | **about 24 min** |

The plan's §7 put both, after everything, at about 25–31 min for `main`'s set; the side-by-side and the browser width
alone reach about 23–24, before any test is lightened. Lightening (step 2) and the after-paint trial (Q2) come on top.
The two forms were measured apart, never together — the last column is a sum, not a run.

## What it changes in the plan

1. **Step 3 (side by side for a chat's own full run) passes its test** — about 6 minutes. Build it in the S3 form
   (beside the browser tests), not S1.
2. **New: raise the browser tests to 12 workers** — measured −2.2 min for a chat, −5.2 for the `pc` job; a one-line
   change each, nothing else needed.
3. **Drop "heaviest first"** (§7's 0 to −2 line): measured 0.
4. **Consider the unit step at 12 workers** — half a minute slower, but the PC no longer runs nearly out of memory
   and the slowest cases move away from the 20-second limit. For him to weigh; no figure says it must.
5. **Q2's wording:** the after-paint pass is half to three-quarters of the slowest schedule files, not "about half".
6. **The cold cache is not a cost** worth planning around (about 20 s).

## A fresh Fable's read (12 Dec 26, his "Fable what do u think"; checked by the host against `summary.md`)
- Agrees with every one of the six recommended letters; on Q2 the trial first tries a test-side-only fix; on Q5, price
  GitHub's paid machines (step 0b) before any date.
- **Correction to this chat's morning report:** the memory squeeze comes from the unit step at full width, in every
  form — S3's own unit step fell to 83 MB, R2's to 107 MB — not from running the small checks beside it. S3 beats S1
  because the Tracker smoke stretched from 357 s to 409 s beside the unit tests and cost nothing beside the browser
  tests; S3 vs S1 (12 s) is inside the run-to-run spread.
- **Not proved by one night:** 12 browser workers ran once, on a silent PC, alone; S3 with 12 browser workers never
  ran (at 12 the processors averaged 87%, so the spare room S3 used may be gone). Run the combined form two or three
  times, once on an ordinary working day, before adopting 12 or quoting 23 minutes; take 10 if anything wobbles. The
  `pc` job's width cannot be tried until private, and its one retry hides flakes.
- **Left out of the report:** a quiet PC flatters (10 Dec, an ordinary evening, the batch: 42 min 46 s); the
  multi-squadron batch has 1,325 unit files against `main`'s 1,137, so every figure rises by about a fifth once it
  merges and the `pc` job's 35 min nears its 45-min limit; "NOT COMPARABLE" on most runs only because R2, the
  baseline, met the Leave War flake; the package install was not really measured (already installed).
- **The side-by-side script:** 1.5–2 days of work and a guard change on his "merge live", to save 6 minutes on a run
  chats rarely make while public — hold it until a private date, or count how often chats run the full set first.
- **Worth measuring:** the after-paint pass's share of the whole unit step (three files profiled); if large, Q2 is
  worth more than "0 to −3 min". Slim `histjump` first — it sets the unit step's floor.

## Step 0b — GitHub's machines once private, priced (12 Dec 26, D3905)
GitHub's own pages, read 12 Dec 26 (docs.github.com, billing → GitHub Actions, and the runner pricing reference; no
"last updated" date shown):
- **Public, today:** the standard machines are free and unlimited; a public project's Linux machine has 4 processors
  and 16 GB, a private one's 2 processors and 8 GB.
- **Private:** a personal Pro account gets $18 of machine time a month (Free $12), counted in money, not minutes;
  the 2-processor Linux machine costs $0.006 a minute — about 3,000 minutes on Pro. Past it, use stops unless a card
  is on file.
- **Bigger machines** (4 processors $0.012, 8 processors $0.022 a minute) are for Team or Enterprise organisations
  only — not a personal account. A self-hosted machine (his PC) is free.
- **What a run costs, measured from GitHub's own records:** a check run today is 26 jobs and 106–154 machine-minutes
  on the public 4-processor machines (main's run of 11 Dec, two pull request runs). On private 2-processor machines the
  test work takes roughly twice as long — the agent's estimate: about 220–330 minutes, about $1.30–2.00 a run. This
  month saw at least 200 runs in 11 days; at that rate, about $700–1,100 a month. Pro's $18 covers about ten runs.
- **After the handover (D3904)** the work is mostly fixing faults he missed, so fewer runs: at five a day, about
  $200–300 a month (estimate). His PC's own check costs nothing but his PC's time.

## Step 2, measured before any change (12 Dec 26, D3905)
- **`histjump.test.tsx` has no heavy test to lighten:** 69 tests, 187 s alone on his PC, every test between 1 and 6 s
  (the slowest a placeholder put on and taken off, tapped on the board, 6.0 s). Its time is spread evenly over the
  repaints each test drives — the after-paint pass the profile found (53%) — not in a few cases a lighter fixture
  could cut.
- **GitHub's run is already level:** main's run of 11 Dec, its slowest jobs 6.9 min (a Leave War unit share and a
  browser share), then the Tracker smoke 6.5, raptor unit shares 6.4, 6.3, 6.0 — about a dozen jobs within a minute
  of the end. Lightening one file shortens no job that sets the run's end.
- **The after-paint pass is about half of the whole schedule-side unit step** (measured 12 Dec 26, his PC, `main` at
  cd1c3ed8e plus this branch's 12-worker setting; the pass timed by a scratch wrapper, reverted after): 2,219 s of the
  792 files' 4,223 s of test time — **52.5%** — in 9,475 passes, about 0.26 s each under jsdom; 127 files use it, and in
  the heaviest it is 62–86% of the file (histjump 62%, availwin 86%, board 80%, the OIL placeholder claim 83%, oilmode
  86%, traffic-marks 78%). The step's wall time was 471 s (the raptor project alone). Three Power Apps files could not
  load here (their package is missing from the shared install), not a test failure. So Q2 is worth far more than the
  plan's "0 to −3 minutes": a pass several times cheaper under jsdom would take roughly a third or more off the
  schedule-side unit step — the trial (§5 2a) decides whether that can be had with the app unchanged to a person.

## The combined form, run 1 of 2–3 (12 Dec 26, F1 — a quiet PC, other chats offline)
Unit at 12 workers, then the browser tests at 12 workers beside the small checks: **23.6 minutes end to end** (unit
830 s; browser 557 s, 1,485 passed, none failed, none passed only on a retry; the Tracker smoke beside them 385 s,
docsize and rulecheck beside them too). Lowest free memory 5.9 GB. The document check failed only on `main`'s known
size tripwires. Matches the estimate of about 23 minutes. Still owed: one or two more runs, one on an ordinary working
day with other chats busy (D3905).

## Trial 2a — where the after-paint pass spends its time under jsdom (12 Dec 26)
A scratch benchmark (never committed) on the real App's Edit Schedule, 10,678 elements (12,565 with the board open):
the whole pass 85–96 ms. Attribute-only whole-page searches are the cost — `[data-warnkey]` 29–37 ms, the time boxes'
`#eWeek [data-txt], #schedBoard input[data-bfld]` 29–45 ms, `[data-slot],[data-fill]` 58–67 ms (only while a puck is
armed or picked), `[data-inpseat]` 31–35 ms (only while armed) — while one walk of the page that tests each element
finds exactly the same elements, in the same order, in 4–8 ms (checked element for element). A class search
(`.puck[data-person]`) is already fast (1.6–2 ms).

## Trial 2a's result (12 Dec 26) — the app is left alone; the fix is inside the tests
Eight heavy files (histjump, availwin, board, histbubble, histlist, oilmode, the OIL placeholder claim,
traffic-marks — 441 tests), each scratch version timed against the same files unchanged (977 s):
- every attribute search walked instead, in the app's code: 544 s, **44% less**, every test passing;
- the time boxes' search alone walked: 790 s, 19% less;
- the time boxes walked plus the warning boxes cleared by their lit class: 580 s, 41% less.
**Chrome, the built app on his PC (Edit Schedule, 13,805 elements, a page change before each search):** the app's own
`[data-warnkey]` search takes 0.02 ms — faster than any walk (0.9–1.1 ms) or class-led search (0.2–0.6 ms); the time
boxes' search 0.62 ms against the walk's 0.57 ms. So every app-side version but the time boxes' alone makes the real
app slower, which question 2's answer forbids — **the app's code is left as it is** (D3905). Instead, as the answer
says to try first, the tests' stand-in browser alone is taught the walk (`src/testing/fast-attr-qsa.ts`): the app and
every real browser unchanged, each answer provable against jsdom's own (`FAST_QSA_VERIFY=1`), held by its own test
(Edit Schedule, the board, View-only Sched — a break of its id check caught at once).
- **Not done, and why:** lightening `histjump.test.tsx` and M16 by hand — every test pays the same repaint cost, so
  the stand-in browser's fix lightens them all at once (M16: 14.5–17.5 s before).

## The tests' faster search, measured (12 Dec 26)
The whole unit step at 12 workers, both suites, `main` plus this branch: **719 s** (840 s before at the same width,
C2; 830 s in F1), 17,710 tests passed, none failed; cases over 10 s 2 (14–15 before); M16 9.5 s (14.5 s); histjump
209 s inside the run. The two blind readers were running on the PC at the same time, so the figure may be a little
better on a quiet PC. Its self-check run (`FAST_QSA_VERIFY=1`, the whole suite): no difference from jsdom's own
answers in 1,138 files.
