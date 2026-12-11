BLIND RED-TEAM READ: the [TEST-DIET] plan (raptor-port/docs/superpowers/plans/2026-12-11-test-diet-fable-plan.md). Fresh Opus.

What I did: I read the plan whole and checked it against deploy.yml (the `pc`, `held-by-runners` and `checks-passed` jobs, and the concurrency setting), docs-guard.yml, gatelock.mjs, checks-passed.mjs, held-by-runners.mjs, playwright.config.ts, vite.config.ts, timed-sequencer.ts, highlights.ts, timegap-paint.ts, e2e/app.ts, held-by-tests.md, the seven logs in C:\Users\User\AppData\Local\Temp\raptor-gates\, and the full rows of D3901, D89, D1530, D228, D976, D87, D1086, D1089, D3392, D3380, D3306, D1410, D1297 and D2232. I read the PC's cores and memory.

I re-analysed the planner's own profile. I also profiled one more unit file, `src/ui/histlist.test.tsx`: a single file, no lock needed under D228. It passed in 63 s. I ran no full or multi-file run. Nothing in the repo was changed. My scratch files are in C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\opus-diet-read\ (incl.mjs, kids.mjs, histlist.cpuprofile, histlist.log).

## 1. Are the findings right?

**Confirmed:**
- **The PC run.** Unit tests started 22:14:10 and took 1,216.7 s (20m17s). Build plus the 728-check reference suite took about 20 s. Browser tests took 12m52s on 8 workers: 1,804 listed, 1,621 passed, 183 skipped, no retries. The Tracker smoke took 5m57s (472 passed). The rule check took 1 s and the document check 3m18s. The whole run was 42m46s.
- **The machine.** 8 cores, 16 threads, 47.9 GB.
- **15 unit workers.** Worker time is about 18,100 s (tests 15,584, environment 1,257, import 700, setup 312, transform 255) against 1,217 s of wall time. That is about 14.9 workers busy all the time, so the unit step already fills the machine.
- **The register gap.** `held-by-runners` is skipped on the PC path, and `checks-passed.mjs verdict` passes when `pc` is success.
- **The lock gap.** The `pc` job takes no lock. The lock folder defaults to the home folder, both in gatelock.mjs and in `.claude/hooks/push-guard.mjs` line 414.
- **The register counts.** mission-role-offer has 39 register rows (the plan says 37) and mission-role-interim-fixes has 41. Close enough; nothing turns on it.

**Wrong or overstated:**

**F1. The after-paint cost is pinned on the wrong code (this matters for step 3b).**
- I broke the planner's own `traffic.cpuprofile` down by call:
  - `refreshHighlights` costs 56.4% of the file, counting everything it calls.
  - Of that, 26.7% is its own `document.querySelectorAll` (the `.puck[data-person]` and `[data-warnkey]` scans).
  - 20.3% is `paintTimeGaps`, of which 18.4% is its `querySelectorAll`.
  - The per-puck loop body, where every `closest()` call lives, is only 1.7%. `closest()` in `paintTimeGaps` (`typeable`) is about 1.1%.
- My second file, histlist, shows the same pattern: 46.1% counting everything it calls, the selector scan 20.1%, `paintTimeGaps` 17.6%, the puck loop 1.8%.
- So the plan's "about half the time" holds on a second file, but its cause ("walks every puck and calls closest() several times each") is wrong. In the default state, with no warning focused and no new flag, the puck loop calls `closest()` not at all (highlights.ts, the `NEWFLAGS_LIVE()` and `wf&&` short-circuits).
- **Failure:** "resolve the containers once instead of closest() per puck" would save about 2%, not the projected −2.5 to −4 min.
- **Fix:** aim at the document-wide selector scans, which jsdom's selector engine walks node by node. Measure a scratch patch in step 3a before anything is built.

**F2. "The real app does that work too" is not supported.**
- highlights.ts carries a measured note from 6 Sep 26: a selector-based rewrite of this loop came out slower in Chrome (23 ms against 11 ms at 4× slowdown). These scans are cheap in a real browser; the cost is jsdom's.
- **Failure:** the change could make the real app slower while speeding up the tests.
- **Fix:** add `npm run perf`, before and after, to step 3b's proof (performance.md Part 1, which any rendering change requires). Reword Q2 so it does not promise him a faster app.

**F3. The `pc` job's figures are mixed up with the chats' run.**
- The `pc` job runs neither the document check nor the rule check; they run in docs-guard.yml on GitHub's machines. So 3m18s of the measured 42m46s is not in that job.
- The claim that the job "adds a second and third build" is wrong: the measured lock run also built three times (the build step, Playwright's own server start, and the smoke). The plan's own table says so.
- What really differs in the `pc` job: it adds `npm ci` and the Chromium install; it runs browser tests on 6 workers, not 8; and because GitHub sets CI=true there, Playwright gets 1 retry. It drops the document check.
- My estimate (not measured): about 43–46 minutes for the batch-sized set. That is at the limit, not certainly over. Raise the limit anyway: it costs nothing, since the job does not run while the project is public.

**F4. The saving estimate is optimistic.**
- "Smoke and document check beside the unit tests, −6 to −8 min" credits the document check, which the `pc` job does not run.
- It also treats the overlap as free, but the unit step already fills the machine. The smoke's own load slows the unit step, which is the same reason the plan gives for not running unit and browser tests together.
- My estimate (not measured):
  - Side by side plus building once: about −4 to −7 min on the `pc` job.
  - After all the lightening: about 31–36 min on the batch set, not 24–28.
- Fix: put the figures to him as "estimate; step 0 measures it".

**On the profile question:** one file was not enough to build on as written. Two files support "about half the time goes to the after-paint passes". Neither supports the proposed fix.

## 2. The side-by-side design: concrete holes

**F5. Waiting for the lock counts against the job's time limit.**
- A `pc` job that arrives during a chat's full run (about 40 min) or a lock taken by hand for a walk (up to 2 h; chat 344's walk held one while I worked) is cancelled and shows red.
- Fix: a job limit that covers the wait plus the run, with a step-level limit on the run itself.

**F6. The lock path is part of D228's ruling text** (`C:\Users\User\.raptor-gates-lock`).
- Setting `RAPTOR_GATE_LOCK` only in the job does not make the chats share the lock. Two ways out:
  - Change the default path in both gatelock.mjs and push-guard.mjs. That is a hook change, live only on his "merge live", and the push guard's tests must change too. The D228 change gets recorded, with the D201 sweep.
  - Or give the runner's NETWORK SERVICE account rights in his home folder. That is a security change on his PC and needs his explicit yes.
- Either way, each account must be able to delete the other's lock folder. Otherwise a stale lock left by the runner can never be broken by a chat.

**F7. A cancelled run can block the next one.**
- Each pull request's run is set to cancel the one in progress when a new one starts. A cancelled run can leave its preview server alive on the job's fixed ports 4273/4279. gatelock's busy-port check then refuses the next run.
- Fix: let the script pick free ports (stop fixing them in the job), and stop its own server by port at start and at exit.

**F8. What is measured is not what runs, because of CI=true.**
- Under GitHub's runner: Playwright retries 1, refuses `test.only` and defaults to 3 workers; vitest refuses `.only`.
- On a chat's run: no retries, and a committed `.only` silently runs one test (in both tools).
- Fix: the script pins `--forbid-only`, `--retries=0` and vitest's `--allowOnly=false` on both paths.
- The script should also set `PORT_URL` and `APP_URL` itself. Today `gatelock run` inherits a stray `APP_URL`/`PORT_URL` from the environment, which would point a gate at another checkout's preview.

**F9. "Skip reinstall" fights the checkout step.**
- `actions/checkout`'s default clean deletes `node_modules` every run, and `npm ci` also wipes it.
- Turning cleaning off keeps stale `dist/` and stale JSON reports. A stale report could show the register check a test as "ran and passed" from an earlier run, which is a silent pass.
- Fix: keep `node_modules` in a cache folder keyed on the lock-file and Node version, linked in. Or delete `results/` and `dist/` at start and check the reports belong to this run.

**F10. Starting the server.** With CI=true, Playwright will not reuse a server already on its port; it refuses to start. The served-address switch must drop Playwright's server-start setting entirely, not only skip its build.

**F11. The document check is in the estimate but in no lane.** The plan's "every gate in exactly one lane" test would catch this. Fix the design so the two agree.

**F12. The heaviest file can start last on the PC** (a cheap option the plan misses).
- Without `--shard`, `TimedSequencer.sort` keeps vitest's own order, which relies on vitest's results cache. A fresh `pc` checkout has none, so the heaviest files (msq-guard-open about 530 s, histjump about 330 s) can start late and set the finish time.
- Fix: sort longest-first from `UNIT_TIMES` on the PC too (`src/testing/timed-sequencer.ts`). Step 0 should record when the last file finished.

**Other points:**
- The Leave War time-zone guard (one process, forked workers, no lane-wide `TZ`) is right.
- The memory floor is right.
- Step 0 measures on D: as the user. The runner works on C: as NETWORK SERVICE, from a fresh checkout. Time the first private run gate by gate. Never `npm ci` inside a lean copy whose `node_modules` is linked to the main folder's.

## 3. Is the frozen-copy comparison enough proof?

No, not as written.

**(a) The passes keep state.**
- `paintTimeGaps` changes `TIME_RED` (it removes and adds names).
- `paintLand` lights each node only once.
- `paintFreshAdds` runs on timers.
- `PENDING_HOLD` runs once and clears.
- So running the old and new copies on the same world gives the second one different inputs. Fix: build a fresh identical world for each copy, or snapshot and restore `TIME_RED`, `NEWFLAGS`, `PENDING_HOLD` and the landing marks. Compare `TIME_RED` too, not only classes.

**(b) Reach.**
- Both scans today cover the whole page: every `.puck[data-person]` and `[data-warnkey]` anywhere, including palettes, the Availability window, previews, View-only Sched and the board.
- A rewrite scoped to known containers silently drops the rest. A comparison over the demo weeks cannot see a surface it did not render, or one added later (chat 344 changes `App.tsx`).
- Fix: keep the whole-page reach, or add a standing test that every puck on the page is visited.
- Drive the comparison over every surface that draws pucks:
  - the week, editing and View-only;
  - the board open;
  - the frozen look, with and without its own warnings;
  - palettes and the Availability window;
  - a section held around the caret.
- Cover every state: warning focus at each severity, the "echo" (dashed) case, a new flag, search, selection, armed.

**(c) Ordering and real-browser timing** are not covered; see F2.

## 4. Duplicates

**The pilot pair.** I read both files. Both are on `main`, not only on the batch branch.
- Four shared titles: correct.
- The two assertions missing from the newer file (`'the edit wrote 142's war too'`, `'the grant is the master admin's step, not his'`): correct.
- A nuance on "fully contained" for the first case. The older file forces 149's world with `enter()` (switchUnit, swapWarWorld, setRole) after the sign-in back-and-forth, and asserts on it. The newer file checks `lwUnitNow()` before that back-and-forth, and does not check it again before the 149 step. So the two pin different moments, and the break check (a sign-in that swaps the war back) must decide.
- Fix to the method: the assertion map compares where in the sequence an assertion sits and by which route, not only its text.

**The three-proof rule** is sound, with two gaps:
- Proof 2's "fix commit reversed" often does not exist (a test written from a spec) or no longer applies to today's code. State the fallback: a named, hand-made break of the behaviour the test guards.
- The "8.7% ceiling" bounds only the files named like a reader's proof, not duplicates in general. This does not change the recommendation.

**The browser sign-in wait.** The fixed 400 ms wait in `e2e/app.ts` `login` is shared by all 1,621 tests. Changing it means the whole browser suite five times over (about 65 min under the lock) plus a throttled run, for about 1.4 min saved.

## 5. Missed risks and options

- **Nothing runs on the PC path today.** The project is public and stays so until he says (D1408, D1530). The `pc` job cannot run or be tested, and chats do not run the full set on the PC routinely (D1086).
  - So steps 1–2 bring nothing until he sets a date to go private, and they carry an untestable `.github/` change.
  - Cheaper order: step 0 and the raised limit now; build the side-by-side script for the chats' own runs, which can be tested now; wire it into the `pc` job only once a private date exists. The test lightening (3b, 3c, 4) also helps GitHub's runs today.
- **Cost not stated to him.** About 35 minutes of PC lock per push to a pull request blocks every chat's full runs and walks. With several pull requests a day, that could be hours.
- **Paid GitHub machines.** The `CI_ON_GITHUB` switch already exists. On a private repo, GitHub's standard machines are 2-core (per deploy.yml's own comments) and every minute is billed. About 20 parts per run multiply the billed minutes. The price must be checked first; the plan says so.

## 6. His five questions

- **Q1:** add option C, "measure and raise the limit now; build the side-by-side when you set a date to go private". Correct the figures (F3, F4). Name the cost of the PC being locked.
- **Q2:** drop "the real app does that work too" (F2). Change "nothing you see changes" to "checked to be unchanged". Recommend A only with the real-browser timing check and F3's fixes.
- **Q3:** fair and plain.
- **Q4:** fair, but it is about 5 runs (3 quiet, 1 busy, 1 on the batch branch), about 3.5–4 hours.
- **Q5:** fair.

## Verdict: what I would put to him

The diagnosis is mostly right: the PC run takes 43 minutes, its time limit is too tight, and the gaps in the register check and the lock are real. The duplicate work is rightly kept small.

Four things need fixing before he sees it:
1. The app-side fix aims at the wrong code. The cost is whole-page searches, not the per-puck look-ups. It also needs a real-browser speed check, because an earlier rewrite made Chrome slower.
2. The minutes saved are optimistic. The PC job does not run the document check, and running parts side by side is not free on an already-full machine. Something like 31–36 minutes, not 24–28 (my estimate, unmeasured).
3. The lock plan needs his word on the lock folder's place (part of D228) and on account rights. The PC job's time limit must also cover waiting for the lock.
4. Several silent-pass traps must be closed in the script: CI=true settings, stale reports, fixed ports, Playwright's own server start.

Then offer him the cheaper order: measure now, raise the limit now, lighten tests now, and wire the PC job only when he sets a date to go private.

Rulings: none this session (a read-only review).
