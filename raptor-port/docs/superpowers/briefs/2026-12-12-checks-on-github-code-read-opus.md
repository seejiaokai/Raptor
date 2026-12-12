# Fresh, blind Opus — code read of [CHECKS-ON-GITHUB], pull request 952 — chat 369, 12 Dec 26

A fresh Opus helper, blind to Astra's read; read the exported copy of commit c369246e6 (handoff block taken out), brief `2026-12-12-checks-on-github-code-read-brief.md`; 53 tool calls, about 292,000 tokens, 9 minutes. Saved word for word from its hand-back by script.

---

BLIND CODE READ — [CHECKS-ON-GITHUB], PR 952, copy of commit c369246e6 (fresh Opus reader)

No handoff block and no other reader's report was pasted into my context. I read only inside D:\raptor-work\369\rc. My only scratch files are in D:\raptor-work\369\opus-scratch\: order-proof.test.mjs, si.json, and tmp\ (the TMP folder I gave the self-check). I changed nothing in the copy. Afterwards `git status` there shows only the two brief files, READ-BRIEF.md and READ-GUIDE-BRIEF.md, which were already untracked.

================================================================
FINDINGS
================================================================

F1 (MEDIUM, proved). The break job goes red, with every break CAUGHT, on any list whose entries are not in number order. Two committed lists are like that: ivet.json (…6,35,36,37,7…) and trk-batch.json (…31,35,36,32…). Neither can ever end green on GitHub, even on one machine.
- Cause:
  - planMachines (breaks-plan.mjs line 115) sorts each machine's numbers in ascending order.
  - breaks.mjs line 62 rebuilds `numbers` with parseOnly, which returns them in the list's own order (`all.filter(...)`), and writes that order into its JSON (line 130).
  - checkReports (breaks-plan.mjs line 175) compares the two as strings that depend on order (`o.numbers.join(',') !== numbers.join(',')`).
- Proof: D:\raptor-work\369\opus-scratch\order-proof.test.mjs (`node --test` it). It plans each list on 4 machines exactly as the `plan` step does, feeds each machine's numbers back through parseOnly as breaks.mjs does, marks every result CAUGHT, and calls checkReports.
  - ivet.json gives 3 problems, e.g. "machine 2 ran 35,9,11,… where 9,11,…,35 was planned".
  - trk-batch.json gives 2.
  - Both tests fail. The committed test file never builds a list out of order, which is why it misses this.
- Fix:
  1. In checkReports, compare the two as sets: `const key = xs => [...xs].sort((a, b) => a - b).join(',')`, then `if (key(o.numbers) !== key(numbers)) problems.push(...)`.
  2. Add a test to breaks-plan.test.mjs, red first. Use a list `[entry(2), entry(1), entry(3)]`, plan it, feed each machine's numbers through `parseOnly(p.numbers.join(','), list)` as breaks.mjs does, mark all CAUGHT, and assert `problems` is empty.
  3. Optionally, also have breaks.mjs write `numbers` sorted, so its JSON matches the plan.

F2 (LOW, proved on the copy). A list entry whose `file` no longer exists crashes breaks.mjs before anything runs, on his PC and on GitHub. Every break on that machine is lost.
- Concrete case: 2026-10-08-shared-input.json break 21 names src/state/inputgroup.ts, which is gone.
- I ran `node scripts/handpass/breaks.mjs scripts/handpass/breaks/2026-10-08-shared-input.json 21 --json <scratch>`. It died with ENOENT inside the guard-file filter (breaks.mjs line 90), wrote no JSON, and still exited 0. Nothing in the source was touched.
- On GitHub, the summary would only say "machine k: no report came back". The reason is in that machine's log alone, and the rest of the machine's breaks never run.
- The header promises a stale list is reported as SKIPPED.
- Fix:
  1. Add `hitsOf(m) = existsSync(m.file) ? readFileSync(m.file,'utf8').split(m.find).length - 1 : -1` (ideally exported from breaks-plan.mjs, so a test can hold it).
  2. Use it at line 90 (the guard files) and at lines 102–103.
  3. When it gives −1, push SKIPPED with detail "the file to break is gone: <file>".
  4. Add a test that a missing file gives −1 and is never read.

F3 (LOW). A planted miss outside the numbers chosen makes the run green — the opposite of what the plant exists to prove.
- `-f only=1,2 -f plant=5`: the `plan` step checks only that 5 is in the list (`applyPlant(list, plant)`, line 227). `prepare` then swaps break 5's tests, but no machine runs break 5, so every planned break can be CAUGHT and the run goes green.
- Fix:
  1. In `plan`, after `parseOnly`: if `plant` is set and `!numbers.includes(Number(plant))`, refuse with "break N (the planted miss) is not among the numbers to run".
  2. Add a test case.

F4 (LOW, records). The records do not yet say what the code does.
- OUTSTANDING.md [CHECKS-ON-GITHUB], "Where it stands": its "Left:" still lists stage 1 (break tests on GitHub) and stage 3 (walk trial) as not built. Both workflows are in this commit.
- The plan's stage 2 said walk-scripts.md §9 and bug-check-order.md §8.4 would say how to start the break job and read its summary. Neither mentions breaks.yml. Nor does either say that breaks.mjs now runs the guard tests unbroken first and counts a catch only from vitest's own report (a file that did not load is now ERROR, not CAUGHT — this changes his PC's results too).
- shipping-steps.md §The checks says nothing about the probes and the speed check now running in GitHub's tracker job. The plan listed it.
- Fix: update those three places and the item's "Where it stands" before his look.

================================================================
EXPLICIT NEGATIVES (checked, nothing found)
================================================================
- Can a break read CAUGHT when nothing caught it? Not through the judge (verdictOf):
  - Each of these is ERROR, never CAUGHT: a timeout, a killed run, no or unreadable report, a named file that did not run, a file that did not load, and a non-zero exit with no failed assertion.
  - The guard tests run unbroken first, and a failure there turns every break on that machine to ERROR.
  - I checked every unit list: each `tests` entry is an exact, existing file path. No X.test.ts sits beside an X.test.tsx (which vitest's text filter would sweep in too).
  - One risk remains, which no code can close: a test that fails only now and then could fail during a break run and read CAUGHT. Its failing test names are printed, so a person can spot it.
- Can a run go green when a machine's results were lost? No.
  - A missing or malformed artifact gives "no report came back" or "malformed".
  - The break job's own result is passed into the report, so a failed, cancelled or timed-out machine is red even if an older attempt's artifact is still there.
  - The upload uses if-no-files-found: error. The download uses continue-on-error, after which "no report" is red.
  - The report runs `if: always()`, and only after the plan succeeded.
- Can a broken source line be left behind?
  - On GitHub: "Nothing left changed" runs `if: always()` over `git status --porcelain`. The tests only write to the system's temp folder (I checked the three test files that write files), so the check will not go red on its own. The job cannot push (contents: read, persist-credentials: false).
  - On his PC: the put-back is unchanged — try/finally with retries. Only Ctrl+C during a run can leave a line broken, as before.
- Hand-started inputs:
  - breaks.yml and walk-trial.yml pass every input through `env:` and refuse line breaks. No `${{ inputs.* }}` sits inside a `run:`.
  - walk-trial refuses absolute and `..` paths. `$W_ARGS` is left unquoted on purpose — split into words, never run as code.
  - No secrets are referenced in either workflow.
  - One gap: an empty `pictures` input is not refused. The upload path then becomes `raptor-port//`, which would upload the whole folder, node_modules included. It holds nothing secret; tidiness-level.
- D1091 (pictures never downloaded by a checkout): every new checkout leaves out docs/img, docs/handpass and docs/mock. scripts/handpass is kept, and holds no image files (49 MB, no png/jpg/webp/mp4/zip).
- His PC's use of breaks.mjs:
  - The header's usage still works. I ran it on the copy: number 3 of shared-input gave "SKIPPED (2 hits)" and a DONE line.
  - All 44 unit lists pass checkList. All 12 browser and walk lists are refused, with the reason named.
  - `--json` and `--machine` are parsed separately from the numbers.
- The probes gate:
  - The tallies it reads match what the scripts print: run-all prints "all 6 adapted probes passed", and perf prints "4 passed · 0 failed" with the same dot character, checked by code point.
  - perf-port.cjs now exits 1 when a check fails or fewer than four ran, and the catch also exits 1.
  - The ports do not clash: the smoke serves on 4179 (GitHub) or 4279 (PC); the gate uses 4173 (GitHub) or 4274 (PC). The gate refuses a port already answering and stops its own server.
  - PORT_URL is set for the probes, overriding the pc job's 4273. The probes need nothing from scripts/handpass or the picture folders.
  - probes-gate.test.mjs passes 9/9; checks-passed.test.mjs passes 12/12.
- The verdict (`checks passed`): the probes are steps of `tracker`, which is already in GATES and SPLIT. A red, skipped or cancelled tracker fails a code change, as before. Nothing in `changes`, the notes-only list, `pc`'s condition or `checks-passed`'s needs was loosened. The `build` job's planner tests need nothing from scripts/handpass.
- The secrets scan:
  - It still stops a pull request that holds a secret: any finding in the change exits 1, unchanged.
  - The self-check passes in full on his PC with git 2.55 (I pointed its temp folder at my scratch folder): stand-in scanners that are leaky, lax, blind or cut off part-way are all caught; the download cases 5a–5g pass.
  - The new "read only part" rule could only misfire if gitleaks counted fewer commits than git's own count. Per the OUTSTANDING record, PR 952's measured run read the whole history green (10,500 commits).
  - A small change (300 commits or fewer, no scan file touched) keeps lazy fetching. The download covers branches, tags and the test merge, with `--prune`. The missing count walks the same refs.
  - One trade-off (no fix needed): a change of more than 300 commits now depends on a 4 GB download that can fail. Two tries and the fetch by id cover that, then it is red.
- The rulings' targets:
  - R1 is supported: the probes run on every pull request; the break tests and the walk run only when started by hand.
  - R3 is supported: the walk trial is hand-started, and nothing about walkers changed.
  - R2 (machine-minutes told to him before the project goes private) is not something the code does. It rests on the records, and is his to act on.
- Stage 0: probe-bridge's inputsPageRows matches the Inputs page's own rule (inputsListed(pageUnit('own'), me())). The drop probe's B6 wording matches the app's toast (the code in state/view.ts and ui/drag.test.tsx).

================================================================
TIDINESS NOTE (filed, not fixed)
================================================================
1. Lines that need not be there:
   - breaks.yml's Inputs step still has an `else` branch reading `.github/breaks-trial.json`, and walk-trial.yml reads `.github/walk-trial.json`, for a push trigger that has been removed. That also explains plan's `/.github/` in the sparse checkout and the comments about "a trial push".
   - The tracker job's "Build (for the probes)" rebuilds the app the smoke already built. It costs about a minute, and no comment says why.
   - `report` accepts a `<list>` argument the workflow never passes, so a break that never reported shows no name in the table.
2. Said twice:
   - "6 probes" and "4 checks" are fixed in probes-gate.mjs and again in run-all.cjs (its PROBES list) and perf-port.cjs (CHECKS). Adding a probe needs three edits.
   - probe-bridge re-implements the Inputs page's inputsPageRows instead of importing it.
3. Would a fresh reader follow each comment?
   - walk-trial's `port` input ("the port the script drives") misleads: tf-walk-c-lib.mjs hard-codes 4196, so any other value breaks the walk. Likewise the Serve step's "refused if busy": --strictPort makes vite exit, but the wait loop would accept whatever answers.
   - SETUP_MINUTES's comment counts the unbroken run inside 12 minutes, though that run alone may take up to 10.
   - probes-gate's runNode joins output chunk by chunk (`out += d`), so a "·" split between two chunks would garble the tally line. `p.stdout.setEncoding('utf8')` costs nothing.

Files: D:\raptor-work\369\rc\raptor-port\scripts\ci\breaks-plan.mjs, D:\raptor-work\369\rc\raptor-port\scripts\handpass\breaks.mjs, D:\raptor-work\369\rc\.github\workflows\breaks.yml, D:\raptor-work\369\rc\OUTSTANDING.md, D:\raptor-work\369\rc\raptor-port\docs\walk-scripts.md, D:\raptor-work\369\rc\raptor-port\docs\bug-check-order.md, D:\raptor-work\369\rc\raptor-port\docs\shipping-steps.md. Proof: D:\raptor-work\369\opus-scratch\order-proof.test.mjs.
