# [CHECKS-ON-GITHUB] stages 1 and 3 — the break tests and the walk trial on GitHub (his D3500) — evidence

Chat 369, 12 Dec 26, branch `claude/checks-on-github-364`, pull request 952. Plan:
`docs/superpowers/plans/2026-12-12-checks-on-github-plan.md`, its Revision 1 winning. Stages S and 2 were built by chat
367 (their evidence: the [CHECKS-ON-GITHUB] and [SECRETS-HISTORY-DOWNLOAD] items in `OUTSTANDING.md`).

## Tier — LOOK, with no screen to picture

The eight questions (`bug-check-order.md` §5), answered from the change — two new hand-started workflows
(`breaks.yml`, `walk-trial.yml`), a new planner (`scripts/ci/breaks-plan.mjs`), the break runner's verdict made strict
(`scripts/handpass/breaks.mjs`), a step in `deploy.yml`'s build job, three rule and guide lines; the only file under
`src/` the branch changes is the test bridge `src/probe-bridge.ts` (stage 0: one read-only call for the probes,
installed on a local build only):
1. Money / OIL — NO: no app code reads or writes OIL. 2. The published record — NO: publishing untouched.
3. Saved data — NO: no storage code. 4. A shared drawer — NO: nothing drawn. 5. A new gesture or mode — NO: no control
in the app; the new things are GitHub jobs started by hand. 6. A new surface — NO: no screen. 7. Roles — NO: no sign-in
or permission code. 8. The warning list — NO: the rules engine untouched.
Not words only, nothing on screen changed → LOOK. Its before-and-after pictures have no screen to show: the proof is the
runs below. The code read by Astra and a fresh, blind Opus on his word (his opening line), and the gates.

## Stage 1 — the break tests on GitHub's machines

| Run | Where | What | Result | Time |
|---|---|---|---|---|
| the whole list, `draft-count-doc-words.json` (25 breaks), on commit d959bd94b's code | his PC, under the checks lock | `breaks.mjs … 1,…,25 --json` | **25 of 25 CAUGHT**; the guard tests (29 files) pass unbroken first (77.7 s) | 489 s run (8 min 9 s with the lock) |
| the same list, same code | GitHub, 4 machines (run 48959045671, throwaway branch `claude/breaks-trial-364`) | `breaks.yml` | **25 of 25 CAUGHT**, the same verdict AND the same counts of failed and passed tests as the PC on every break; every machine's guard tests green unbroken; the report job green | 4 min 46 s start to end; the machines 2.0–4.1 min each |
| the planted miss: breaks 10–12, 2 machines, `plant=11` | GitHub (run 48959994378) | break 11's tests swapped inside the run for a file that cannot see it | **red, as designed**: 11 NOT CAUGHT ("8 passed"), 10 and 12 CAUGHT; the report's "What is wrong" names break 11 alone | 8 min 36 s, of which 3 min 14 s waiting for a free machine |
| breaks 11 and 12 | his PC | the new runner's first use | CAUGHT both | 29 s |
| the planted miss on 11 | his PC | the same plant, from `breaks-plan.mjs prepare` | NOT CAUGHT | 4 s |
| a break whose guard file cannot run | his PC | `tests` naming a file that does not exist | the guard tests fail unbroken → the break ERROR, not run; DONE says so | 1 s |
| refusals | his PC | `--json` with no numbers; a number the list lacks | each refused, exit 2 | — |

How GitHub dealt it: machine 1 carried break 6 alone (its tests about 1.9 min — the heaviest), the other three 7–9
breaks each. The heaviest machine (225 s) is within one break of the ideal share, as the planner's test requires; a
list with one heavy break is bounded by that break.

The planner's own tests: `node --test raptor-port/scripts/ci/breaks-plan.test.mjs` — 30 passed (red first: the module
did not exist). They run in `deploy.yml`'s build job on every code change.

## Stage 3 — the walk trial

The walk: the traffic walk's group 4 (`scripts/handpass/tf-walk-c-g4.mjs D`, 3 Dec 26) — its own fixture through the
app's controls (two flights' traffic, ALL AVAIL onto a duty, a publish), then the print document and the next-week peek;
two pictures and a log. Pictures in `D:/raptor-work/369/walks/2026-12-12-walk-trial/` (`pc/`, `gh/`), not saved in the
project (D3374).

| | His PC (under the lock) | GitHub (run 48960908578, `walk-trial.yml`) |
|---|---|---|
| build | 6 s | 9 s (plus 4 s install, 11 s download of the project, 20 s starting Playwright's image) |
| serve | 2 s | 1 s |
| the walk | 32 s | 34 s |
| pictures in hand | at once | 3 s download after the run ends |
| start to pictures | **40 s** | **1 min 53 s** (21 s of it waiting for a machine) |
| what it found | the log's lines | **the same lines**, word for word (after its time stamp), no errors on either |
| what the chat does | one command, then opens the pictures | push a trial branch (once the workflow is on `main`: one `gh workflow run`), wait, download, open the pictures |

**What only the PC shows:** GitHub's machine draws the letters in a Linux font, not his PC's or his iPhone's — the
pictures differ in letter shapes and widths. A walk that judges how words fit, wrap or line up would see a different
page there; such a walk still needs his PC (and his iPhone for the phone).

**The first walk trial failed** (run 48959994385): its wait for the server tried `localhost` alone, and in Playwright's
image `localhost` names two addresses — the probes gate's own lesson; fixed by waiting on every loopback address, and
re-run green. Not a fault of the app.

## Machine-minutes (for [REPO-PRIVATE] — measured, to tell him before the project goes private, D3500)

GitHub bills each job's minutes rounded up to a whole minute, Linux at 1×, only while the project is private.
- The break tests, this 25-break list on 4 machines: about 11.4 machine-minutes of running, **15 billed** (6 jobs). Run
  only by hand, when a bug check's break test is run — not on every pull request.
- The walk trial: 1.5 machine-minutes, **2 billed**. Run only by hand.
- Stage 2 (chat 367): the probes and the speed check add about 1.6 minutes to the `tracker (smoke)` job on every pull
  request that changes code — inside that job, no new machine.
- Tokens: none for the checks themselves. For the walk, about the same on both routes by the calls made (the pictures
  opened are the main cost either way); GitHub's route adds a push and a wait. Not measured more finely.

## Reads

The code read, on the whole branch (stages S, 0, 2, 1, 3), of the exported commit c369246e6 with this branch's handoff
block taken out: Astra (GPT-6.3 Astra, high) and a fresh Opus, each blind to the other, the same brief
(`docs/superpowers/briefs/2026-12-12-checks-on-github-code-read-brief.md`); their reports word for word beside it
(`…-code-read-astra.md`: 20 findings, 7 high; `…-code-read-opus.md`: 4). The rule lines: a fresh Fable read and
adjusted both (in the commit). The working-guide line (`session-handoff/SKILL.md`): Astra and a fresh Opus, blind, found
the same two faults; the Opus wording taken (`…-guide-read-astra.md`, `…-guide-read-opus.md`) — waits for his approval.

**Fix round 1 (commit bfb1e79f2), the break runner and its judge — fixed red first, proved on his PC:** Astra 1 (a
machine's results held against its own numbers), 2 (a timeout alone no catch), 3 = Opus F1 (a list not in number
order a false red — `ivet.json`, `trk-batch.json`), 4 = Opus F3 (a plant outside the chosen numbers refused), 11 (the
broken line written inside the put-back's protection), 12 (`--json` refused onto the list, a broken or tested file, or
`src/`), 13 (only a test that passed unbroken earns a catch; a file that ran no test is ERROR), 14 (exit 1 when a
break is not caught), 18 (a fresh report file per run; a report contradicting its exit is ERROR), 19 (vitest started
without a shell); Opus F2 (a break whose file is gone is SKIPPED, not a crash). Planner tests 30 → 39.

**Left for fix round 2 — each reproduced before it is believed, a failing test first** (the next chat):
| Finding | Part | What to do |
|---|---|---|
| Astra 5, 20; Opus's tidiness (empty `pictures`, the `port` input) | walk trial | restrict `script` to `scripts/handpass/*.mjs`, the pictures folder under `docs/img/handpass/` (fresh, as the checkout leaves it out), refuse an empty one; refuse a port already answering on any loopback address before serving (copy `probes-gate.mjs`'s `portAnswers`) |
| Astra 8 | the trial's walk script | the old script does not assert its publish worked; the trial measured the route and both sides logged the same lines. **Ruled 12 Dec 26 (D3972): the old walk stays as it is** — nothing to do |
| Astra 6, 15, 16, 17 | secrets scan (stage S) | 16 (a secret added by an intermediate merge and removed later), 17 (a failed change scan stops a requested history scan), 6 (over 300 commits fetches the whole history, pictures included), 15 (the self-test's merged-file fake already on the side branch): reproduce each; compare with `main` before calling it new (bug-check order §4, "what to do with what they hand back", point 3) |
| Astra 7 | speed check (stage 2) | `perf-port.cjs` takes a missing board as −1 elements, and its scroll check passes when the week never moves |
| Astra 9; Opus's tidiness (`setEncoding`) | probes gate (stage 2) | read the LAST verdict line of each output; reject contradictory tallies; `p.stdout.setEncoding('utf8')` |
| Astra 10 = Opus F4 | records | the [CHECKS-ON-GITHUB] item; how to start `breaks.yml` and read it in `walk-scripts.md` §9 and `bug-check-order.md` §8.4 (working guides: their change read blind by Astra and a fresh Opus, then put to him); `shipping-steps.md` §The checks |
| tidiness, filed | both workflows | the dead trial-file branches (`breaks-trial.json`, `walk-trial.json`) and the plan job's `/.github/` checkout go; `report` given the list for names; `SETUP_MINUTES`' comment; the tracker job's second build (filed, not this job's) |

Then a narrow read of both fix rounds by a fresh Opus that wrote neither (a fix is new code, §5), GitHub's run green on
the last pushed commit, and his look.

## Fix round 2 (chat 370, 12 Dec 26)

`main` brought in first (commit 776ecde63: record files only; the general page's limit 44200 → 44250 under D3601).
GitHub's full run on that merge (c60c50561) green — the Leave War phone test that failed on c369246e6 passed: a one-off.
Each finding reproduced first, then a failing test, then the fix; every part its own commit.

| Finding | Disposition (§4 point 5) | Reproduced | Test red first → fix |
|---|---|---|---|
| Astra 5, Opus tidiness (walk trial's form) | confirmed-new | the old check ACCEPTED `--eval=process.exit(0)` as the script, an empty pictures folder, `src`, port 80 | `scripts/ci/walk-trial.test.mjs` (module absent) → `walk-trial.mjs inputs`: a walk script under `scripts/handpass/`, a fresh folder under `docs/img/handpass/`, a port 1024–65535, plain-word arguments |
| Astra 20 (walk trial's server) | confirmed-new | the old wait ACCEPTED an older server answering on 4196 | 3 tests → `port-free`, then `served`: this build's `dist/index.html`, served while the step's own vite process lives — proved against a real vite preview on his PC |
| Opus tidiness (break job) | confirmed-new | set-up room 12 min held the unbroken run's own 10 plus about 3 of set-up | planner test (name not exported) → `UNBROKEN_MINUTES` 10, used by `breaks.mjs`; `SETUP_MINUTES` 14; the report given the list (proved on his PC); the dead trial-file branches and `/.github/` checkout gone |
| Astra 9, Opus tidiness (probes gate) | confirmed-new | a pass then a fail, exit 0, read as passed | 2 tests → exactly one verdict line, and it the pass; output read as text |
| Astra 7 (speed check) | confirmed-pre-existing (on `main`; reachable as a gate since this job) | a missing board read −1 nodes; an unmoved week read "held" | 3 tests → `probes/perf-verdicts.cjs`; GitHub's last log: board 1082 nodes, week 400 → 400, so the app passes |
| Astra 16 (secrets: a key only a mid-branch merge adds, removed later) | confirmed-pre-existing (31 Oct design) | real gitleaks 8.30.1 on his PC: GREEN, missed | self-test check 6 → a third pass, every merge of the range as git's remerge diff: found in that merge, main's old line not re-read (a first-parent diff would) |
| Astra 17 (secrets: history skipped after a red change scan) | confirmed-pre-existing | GitHub's rule: an `if:` with no status check needs every step before it green | self-check's workflow read → `!cancelled()` and the download's own success |
| Astra 15 (secrets self-test 5d) | confirmed-new (a test that could not fail) | 5d's fake was side's own, found by the commits pass | 5d rebuilt as a pull request runs (range base..head), a fake only the test merge holds; with the landed pass switched off in a scratch run, 5d and 3 go red (file restored byte for byte) |
| Astra 6 (secrets: a change over 300 commits downloads the pictures) | confirmed-new, kept by design | read from the workflow | none — the measured trade-off (2 min against 6–15 fetching file by file), in line with D1091's aim of saving time; a by-id download of a range's text files is a later improvement (it must survive git's rename detection with lazy fetching off) |
| Astra 10 = Opus F4 (records) | confirmed-new | the item, the two guides and the shipping steps said nothing of the new jobs | the item's chat 370 paragraph; `walk-scripts.md` §9, `bug-check-order.md` §8 item 4, `shipping-steps.md` §The checks |

Checks on his PC: `node --test` — walk trial 11/11, break planner 40/40, probes gate 14/14; the secrets self-test with
the real gitleaks PASS, its scanner-free self-check 8/8.

The guide lines: a fresh Fable adjusted them (D3473), then Astra and a fresh Opus read them blind, one round, every
point taken (`docs/superpowers/briefs/2026-12-12-checks-on-github-round2-guide-*.md`). Wait for his approval.

## The narrow read of both fix rounds, and fix round 3

A fresh Opus that wrote neither round, blind (`docs/superpowers/briefs/2026-12-12-checks-on-github-round2-code-opus.md`,
proofs in `D:\raptor-work\370\opus-read\`): 9 findings. GitHub's run on a752f913c confirmed finding 1 (its build job
red at "Break tests planner"); the same push's secrets scan was green — the new merges pass read this whole pull
request's merges without a false finding.

| Finding | Disposition | Done |
|---|---|---|
| 1 HIGH — the new time test read `breaks.mjs`, which the build job leaves out | confirmed-new (GitHub run 48971431336) | fixed: the source read dropped (`breaks.mjs` imports the limit by name, so a rename stops it at load); 40/40 in a copy laid out like the build job |
| 5 LOW — a refused walk-trial form still uploaded `raptor-port//` | confirmed-new (reader's proof) | fixed: the upload only once `W_PICTURES` is set |
| 8 LOW — the report's line called a plain miss "a crash" | confirmed-new | fixed: "a break not caught" named first |
| 9 LOW — 5d's commits-pass check could not fail | confirmed-new | fixed: dropped; 5d now requires the merge's own password line (10) under the merge |
| 2 MEDIUM — the merges pass can flag main's old line when a resolution reorders a conflict | confirmed-new (chat 375: E1 reproduced with gitleaks 8.30.1, exit 1, "b/list.md line 2") | fixed (e956c14e3): `settleMerges` drops a merges-pass finding whose lines stand exactly, together, in either parent's file, printing nothing; unreadable keeps it. Self-test check 7 red first (real scanner and stand-in), then green; E1 green |
| 4 LOW — a conflicted file comes back "b/<path>", so path-only `.gitleaksignore` lines miss it | confirmed-new (F2 reproduced: exit 1 with the ignore line) | fixed (e956c14e3): named by its own path when the merge holds it and no "b/" file, fingerprint rebuilt, the ignore file applied. Check 8 red first, then green; F2 cleared; E2 (blobless, lazy fetching on) still finds its fake as "c.txt" |
| 3 MEDIUM — the whole-history scan has no merges pass | confirmed-pre-existing (Astra 16's neighbour; `history-miss.mjs` reproduced: a manual history scan green, "MISSED") | measured first on his PC's whole history (12,080 commits, 1,421 merges): the merges pass read 414 merges in 34 s against the first pass's 48 s, and found nothing — so a small cost and no new red: a technical call, built, not put to him. Fixed: the history scan runs the merges pass over `--all`, settled as in finding 2. Self-test check 9 red first (real scanner and stand-in), then green; the proof now finds the fake "in the intermediate merge". The workflow's comment and step name, `gates-and-deploy.md` and `file-map.md` say so |
| 6 LOW — `--json` onto an existing file by another letter case on Windows | confirmed-new (the reader's proof: SRC/…, Src/…, package.json, breaks.mjs accepted) | fixed (675917832): one case on Windows, and an existing file inside the project refused; planner test red first; 42/42, and 42/42 in a copy laid out like the build job |
| 7 LOW — "passed unbroken" judged by test name, not file and name | confirmed-new (the reader's proof: CAUGHT) | fixed (675917832): tests keyed by file and name; red first; breaks 11 and 12 of the doc-words list run for real on his PC, both CAUGHT as before |

The reader's tidiness note: the self-test's header list brought up to date (checks 6–8, in e956c14e3); the rest filed
with this item, not fixed.

### The narrow read of round 3 (chat 375) — the last read round

A fresh Opus that wrote none of round 3, blind (brief `docs/superpowers/briefs/2026-12-12-checks-on-github-round3-code-brief.md`,
report `…-round3-code-opus.md`, proofs `D:\raptor-work\375\round3-read\`), read 4f335e492, 675917832, e956c14e3 and
5be3ed9e6: 5 findings, all LOW; every fix of round 2's findings judged right, with the negatives listed in its report.
Each reproduced from its proof first, then red first:

| Finding | Disposition | Done |
|---|---|---|
| R3-1 — a merge holding both "b/x.txt" and a conflicted "x.txt": the finding judged by the wrong file's line, dropped — a real key green | confirmed-new (round 3 made it; red before e956c14e3); not reachable today (no file under `b/`) | fixed: an ambiguous name keeps its finding as gitleaks gave it. Self-test check 10 red first with the real gitleaks, then green; the proof's A1 red again in both scans |
| R3-2 — a three-or-more-branch merge's hand edit read by no pass; the wording said "every merge" | confirmed-pre-existing in the change scan; the project holds none | the wording made true ("every two-parent merge") in the workflow, the runner, `gates-and-deploy.md`, `file-map.md`; the gap filed — [SECRETS-OCTOPUS-MERGE] |
| R3-3 — `--json` over a project file by its 8.3 short name or `\\localhost\D$` | confirmed-new (round 3's guard incomplete) | fixed: any existing target refused, wherever it is; planner test red first; every spelling in the proof now refused, GitHub's fresh target still accepted |
| R3-4 — two tests of one name in one file: the skipped one credited by its passing twin | confirmed-new (finding 7's twin) | fixed: such a name counts only if every test of it in the file passed unbroken; red first |
| R3-5 — the test "held by its file as well as its name" could not fail | confirmed-new | rewritten with vitest's real name shape; with the file dropped from the key (in a copy) it and read 7 fail |

Checks on his PC after: planner 43/43 (and in the build job's layout), the secrets self-test with the real gitleaks
PASS, its self-check 8/8. No fourth read round — the order's cap of about three (§5, "A fix is new code"): the round-3
read's fixes rest on their red-first tests and GitHub's run.

His approval of the four guide lines and his "merge live", 12 Dec 26 (D3989): pull request 952 merged live.

## Walk

Walk: NONE needed for the app — no screen changed (LOOK, no screen); the stage-3 trial walk was run on both routes as
the trial itself, not as a check of this change.
