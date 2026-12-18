# [TEST-DIET] plan (D3901) — fresh Fable planner, 11 Dec 26

Nothing in the repo was edited, committed or pushed. Scratch scripts and outputs are in `C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\diet\`. I ran four single-file unit runs (no lock needed) and no full run.

## 0. What I found that changes the picture

1. **A real PC measurement already exists.** The lock's own full run of last night left its logs in `C:\Users\User\AppData\Local\Temp\raptor-gates\` (10 Dec 26, 22:14–22:57). It was a batch-sized set: 1,325 unit files, 21,888 unit tests, 1,804 browser tests listed. I could not tell which chat ran it or how busy the PC was.

   | Part | Time | Note |
   |---|---|---|
   | Unit tests | 20 min 17 s | 15 workers; 15,584 s of test time, plus about 2,500 s of set-up and import |
   | Build + reference suite | about 20 s | |
   | Browser tests | 12 min 52 s | 8 workers; includes its own rebuild |
   | Tracker smoke | 5 min 57 s | one process; rebuilds again |
   | Rule check | 1 s | |
   | Document check | 3 min 18 s | one process |
   | **Whole run** | **42 min 46 s** | |

   So "about 45 minutes" is true today for the batch's test set. For `main`'s set (1,116 files) my estimate is about 33 minutes, scaling the unit part by GitHub's file times.

2. **The `pc` job would time out.** Its `timeout-minutes` is 45, and it adds `npm ci`, a second and third build, and browser tests at 6 workers, not 8. On the day the project goes private with the batch in, a healthy run would be stopped and shown as failed.

3. **The PC is 8 cores / 16 threads, 48 GB (14 GB free when read), and the unit step already uses 15 workers.** Side by side can only fill the cores the other parts leave idle: the smoke, the document check, and perhaps the browser tests. The PC cannot reach GitHub's 7–8 minutes, since GitHub lends about 80 cores.

4. **Where unit time sits** (GitHub seconds from `unit-times.ts`, `main`'s 1,116 files, 7,999 s):
   - 424 screen tests (`.tsx`) take 92.7%; the 692 rule and data tests take 7.3%.
   - 135 files that mount the whole app take 49.5%; the Leave War's 129 screen files take 34.8%.
   - The top 20 files hold 34%, the top 50 hold 56%, the top 100 hold 73%.
   - The 141 files named like a reader's or fix round's proof take 8.7% in total. That is the ceiling on what cutting duplicates among them could save, even if every one went.

5. **Why the whole-app tests are slow — profiled, one file.** In `src/ui/traffic-marks.test.tsx` (60 s on this PC), 68% of the time is in the app's after-paint effects, not in drawing.
   - `refreshHighlights` (`src/ui/highlights.ts`) takes 27%: it walks every puck and calls `closest()` several times each.
   - `paintTimeGaps` (`src/ui/timegap-paint.ts`) takes 18.5%: one `querySelectorAll('#eWeek [data-txt], #schedBoard input[data-bfld]')` over the whole page.
   - Three smaller passes (`paintSelRings`, `paintArm`, `paintFreshAdds`) take another 7.5%.
   - jsdom's selector engine does these searches slowly; drawing itself is about 12%.
   - Both run after every repaint. The batch branch changes neither file.
   - This is one file's profile. Step 3a must confirm it on the top 12 before anything is built on it.

6. **Why the Leave War screen tests are slow — profiled, one file.** In `src/leavewar/ui/flyrows.test.tsx` (49 s), each test draws the year-wide grid afresh: 23 `render(<Matrix />)` calls, costing React element creation plus jsdom node creation. Another 12–21% is the test's own look-ups of a cell on that huge page. No single app function dominates.

7. **Real fixed waits are not the unit cost**: 44 s of written waits across all unit files. In the browser tests they are a small cost.
   - 541 written `waitForTimeout` calls total 205 s, and `leavewar.spec.ts` runs twice.
   - Sign-in (`e2e/app.ts` `login`) ends with a fixed 400 ms on nearly every test: about 650 s of test time across 1,621 tests.

8. **A busy PC is already close to a limit.** `histjump.test.tsx` run alone while another chat ran its unit suite took 328 s (GitHub: 351 s). Its slowest case took 14.3 s against the 20 s limit.

9. **A gap when private.** The check that every test the register names ran and passed (`held-by-runners`) is skipped on the PC path; `checks-passed.mjs` passes on `pc === success` alone. The `pc` job also does not take the checks lock, and the lock folder is in the user's home, which the runner's service account does not share.

## 1. The PC measurement and the side-by-side design

**Measure now (step 0, no code).** In a lean copy of `origin/main` under `D:\raptor-work\<chat>\`, run `node raptor-port/scripts/gatelock.mjs run --logs <dir>`. It takes the lock, picks free ports and prints seconds per gate.
- Three runs with no other chat working, and one on an ordinary busy day.
- Record per gate: wall time, vitest's own Duration line, Playwright's worker count and any retried test.
- Sample processor use and free memory every 5 s (`Get-Counter` from a scratch script).
- Record the slowest single unit case against the 20 s limit.
- Repeat once on the batch branch, with chat 344's agreement.
- Write it up as `docs/superpowers/briefs/<date>-pc-measure.md`.

**Design (to be confirmed by a measured ladder, not assumed).**
1. Install only when `package-lock.json` changed since the kept `node_modules`. Build once. Run the reference suite.
2. Lane U: one vitest process, both projects, 13–15 workers.
3. Beside U: one preview server on the built files, the Tracker smoke against it (`APP_URL`, which it already supports), then the rule check.
4. After U: Playwright against the same server with no rebuild, at the widest worker count that shows zero retried tests in three runs. Ladder: 6, 8, 10, 12.
5. Then the register's runner check on the two JSON reports.
6. The `pc` job becomes a one-line call to the same script chats use, so what was measured is what runs.

I do not recommend running unit and browser tests at once: total work is the same, and it invites starvation and memory pressure.

**Estimate (batch-sized set, labelled an estimate):**

| Change | Effect |
|---|---|
| Smoke and document check beside the unit tests | −6 to −8 min |
| Build once, skip reinstall | −1 to −2 min on the `pc` job |
| Wider browser run | 0 to −3 min |
| **Result** | **about 43 → 32–36 min; `main`'s set about 33 → 24–27** |

**What breaks when parts share the PC, and the guard for each:**
- **Rebuild under a live server** (the 7 Oct 26 trap). Nothing but step 1 may build. Playwright's `webServer` must not run `npm run build` when a served address is given; a test holds that.
- **Ports.** One server, a port checked free as the lock does today; a set port that already answers is refused.
- **Memory.** 15 jsdom workers plus Chromium; record the peak. The script reads free memory at the start and falls back to in-turn with a logged line under a floor.
- **The Leave War's hostile time zone.** Keep one vitest process with forked workers. Never move the Leave War project to threads (the time zone is per process) and never set `TZ` for a whole lane.
- **Starvation flakes.** Fix by waiting on what the test needs (D87). No raised limits, no added retries. The ladder picks a width with zero retried tests.
- **The 20 s unit limit.** Any case over 10 s on the PC is listed for lightening first.
- **The lock.** The `pc` job takes it through `gatelock.mjs exec`, with `RAPTOR_GATE_LOCK` at one path both accounts can write.
- **The 45-minute limit.** Set from the measure, with its reason.
- **Not testable for real while public.** The runner is stopped, so the proof is the same script run by hand under the lock. The first private run is watched.

## 2. Duplicates — method, and the pilot

**Nets (candidates only, never proof):**
- (a) The same title in two files: 27 found by `dups.mjs`.
- (b) A header that says it repeats another file.
- (c) Browser cases that use nothing only a browser has: 66 of 962 by a rough net with clear false hits. `step4-leavewar.spec.ts` has 12 of 17 and is the one worth reading.
- (d) Coverage overlap, as a ranking only.
- No two test bodies in the suite are identical copies (0 of 17,022 cases), so there is no mechanical shortcut.

**Proof needed for each removal, all three:**
1. **Assertion map.** Every `expect` of the removed test is matched to an equal or stronger one in the kept test, reached by an equal or more real route. One with no twin is first added to the kept test, in an earlier commit.
2. **Break check in a scratch copy.** Put back the original fault (the fix commit's change reversed) plus two more small breaks of the guarded code. Both tests must go red, and the kept test's failing assertion is named. A break that reds only the removed test means it is not a duplicate.
3. **Records.** Every ruling number the removed test names is named by the kept one (`rulecheck`, the document check). A register row moves to the kept test with its proof in the same change (D3306 point 9), or the test is untouchable.

**Never removed:** the only test naming a ruling, the failing-first test of a fault he found (order §7.11, D1410's set), the canaries, the 728, and anything on chat 344's branches.

**Ledger.** Each batch writes removed → kept → map → breaks → seconds saved.

**Pilot (three candidates read):**
- **`src/state/msq-undo-worlds.test.ts` and `src/state/midnight-swap-undo.test.ts`: real duplicates.** Four cases share a title. The older file's header era made the squadron swap by hand; the newer drives the app's own midnight.
  - Two older cases are fully contained in the newer: "his 142 war step after his move to 149…" and "his own leave filed at 23:50…".
  - Two each hold one assertion the newer lacks: `'the edit wrote 142's war too'` and `'the grant is the master admin's step, not his'`. Those move into the kept tests first.
  - Saving: about 1 s. Neither file is in the register. Both are multi-squadron files, so chat 344 is told first.
- **`doubletap-more.test.tsx` and `doubletap-windows.test.tsx`: not duplicates.** Three shared titles, different windows.
- **`sans-reread155-opus.test.ts` (F3w, F3r) and `sans-reread3-opus.test.ts` (G1…): not duplicates.** Both are about walking past 31 Dec 9999, but G1 was written failing on code that already passed F3.

Conclusion: duplicates exist, but proving one is slow and it saves seconds. I recommend removing only clear repeats met while lightening, plus the pilot's.

## 3. The heaviest, why, and the lighter way

**`main` top 20** (GitHub seconds, 2,716 s in all):

| File | Seconds |
|---|---|
| `ui/histjump` | 351 |
| `ui/availwin` | 266 |
| `ui/board` | 219 |
| `leavewar/ui/personwindow` | 190 |
| `ui/histbubble` | 179 |
| `ui/schedule-tab` | 140 |
| `ui/mission-role-offer` | 139 |
| `ui/oilplaceholderclaim` | 130 |
| `ui/oilmode` | 120 |
| `ui/histlist` | 108 |
| `leavewar/ui/settingssheet` | 102 |
| `ui/traffic-marks` | 98 |
| `leavewar/ui/round3` | 90 |
| `leavewar/ui/doubletap-windows` | 88 |
| `leavewar/ui/deciding` | 86 |
| `leavewar/ui/flytype` | 84 |
| `leavewar/ui/balances` | 83 |
| `leavewar/ui/wholeleave` | 83 |
| `ui/mission-role-interim-fixes` | 81 |
| `leavewar/ui/flyrows` | 81 |

- **The 11 `ui/` files** mount the whole app once and repaint it 5–8 times a case (`histjump`: 69 cases, median 5 s). The cost is the two after-paint passes of finding 5.
  - Lighter way: make those passes cheap in the app. Resolve the board and week containers once instead of `closest()` per puck; scope `paintTimeGaps` to its two containers.
  - Proof: a test that compares, over the demo weeks and every highlight state, each element's classes against a frozen copy of today's functions.
  - No test file changes, and the real app does less work after each repaint.
  - `mission-role-offer` and `mission-role-interim-fixes` are cited by the register (37 and 41 rows); they are untouched by this.
- **The 9 Leave War files** draw the year grid afresh per test (`personwindow`: 41 `render(<Matrix />)`).
  - Lighter way, per file after a profile: a shorter open period where the case only needs a window, and direct look-ups in place of whole-page test-id scans.
  - Titles and assertion counts must be identical before and after, with three break checks a file.

**Batch top 20** (not on `main`, chat 344's, 2,837 s in all):

| File | Seconds |
|---|---|
| `msq-guard-open` | 530 (670 in one run) |
| `msq-guard-doors` | 281 |
| `msq-guard-discard-warswitch` | 238 |
| `msq-guard-doors-switch` | 213 |
| `msq-guard-drops` | 202 |
| `msq-s2-u6-page` | 162 |
| `msq-guard-doors-bell` | 151 |
| `msq-guard-discard-lw` | 148 |
| `msq-guard-closeopen` | 141 |
| `msq-guard-input-sqn` | 111 |
| `msq-s2-rejudge4` | 101 |
| `msq-s2-u5-page` | 96 |
| `msq-guard-closers` | 79 |
| `msq-guard-discard-tracker` | 60 |
| `msq-s2-rejudge5` | 58 |
| `msq-guard-discard-bell` | 57 |
| `msq-guard-logout` | 55 |
| `msq-guard-drawn-landing` | 53 |
| `state/msq-s2-u2fix4-moveday` | 51 |
| `msq-guard-discard-popup` | 50 |

- I read only `msq-guard-open`, from its branch: it mounts a fresh whole app for every generated case (each window × each way out).
- These are permission tests, not to be touched without chat 344. The app-side fix above speeds them with no edit.
- Splitting `msq-guard-open` into parts (a pure move) lifts GitHub's one-file floor.

**Browser tests:**

| File | Seconds | Note |
|---|---|---|
| `geometry.spec` | 647 | 170 cases, 161 fresh loads and sign-ins |
| `save-note` | 364 | |
| `inputs-calendar` | 201 | |
| `board-undo-land` | 178 | |
| `schedule-tab` | 158 | |
| `amendbatch` | 157 | 46 fixed waits, 28 s |
| `insights` | 140 | 16 register rows |
| Leave War phone set | 1,192 | |

Lighter way: replace sign-in's fixed 400 ms and the larger fixed waits with waits on what the test needs (D87). Proof: `--repeat-each=5` on each touched file, and once under the existing slow-machine switch `E2E_CPU_THROTTLE=3`.

## 4. Savings (estimates unless marked measured)

| Step | GitHub (7–8 min today) | PC (42.8 min measured, batch set) |
|---|---|---|
| Side by side, build once | none | −8 to −11 min |
| App's two after-paint passes | unit legs about −1 min; end to end 0 to −0.5 | −2.5 to −4 min, if the one-file profile holds |
| Leave War top files halved | small | −1 to −2 min |
| Browser fixed waits | −0.3 to −0.5 min | −1.5 to −2 min |
| Duplicates | seconds | seconds |
| **All** | **about 6.5–7.5 min** | **about 24–28 min (`main`'s set about 18–22)** |

After lightening, the two timing lists are refreshed so GitHub's parts stay even.

## 5. Risks, guards, rulings

- **A removed test was the only guard of something.** Consequence: a fault returns unseen. Guard: the three proofs, the ledger put to him, Fable removes, two blind reads.
- **The side-by-side script silently skips a part.** Consequence: a broken change passes. Guard: a failing-first test that every gate of the in-turn list is in exactly one lane; any lane's failure fails the run and is named.
- **The app-side change alters a highlight.** Consequence: the wrong puck is lit or dimmed on the schedule. Guard: the frozen-copy comparison test, the whole suite, and a WALK-tier bug check.
- **Lightening weakens a test.** Guard: identical titles and executed-assertion counts, and break checks before and after.
- **Clash with the batch.** It changes `vite.config.ts`, `playwright.config.ts`, `e2e/geometry.spec.ts` and `src/ui/App.tsx`. Guard: message chat 344 before each step.
- **A quiet-PC measure misleads.** Guard: one busy-day run is recorded too.

**Rulings touched:**
- D89, D1530: the private path.
- D228, D976, D86: the lock, now taken by the `pc` job.
- D87: waits.
- D1086, D902, D1089: unchanged; areas are still all run.
- D3392, D3380, D3393, D3306: the register; the PC gains the runner check.
- D1410, D1297: §7.11 tests kept.
- D1091: the `pc` checkout could leave the pictures behind.
- D2232–D2238: multi-squadron files.
- D3373: copies on D.
- D3471, D3473: readers and rule lines.
- A `.github/` or guide change goes live only on his "merge live".

**Rule sentences proposed (for his go; Fable-written):**
- "A test is removed only as a repeat, never to save time alone: each thing it checks is shown checked by a test that stays, that test is seen to fail with the app broken the way the removed one guards against, it names the same rulings, and the list is put to him before it merges." (281 characters)
- "Once the project is private, his PC's full check runs its parts side by side, takes the checks lock like any chat's run, and also checks that every test the register names ran and passed." (187 characters)

## 6. Questions for him

**Q1 — How far to go.**
When: once the project is private, every change you want live waits for your PC to finish its check; last night that took 43 minutes.
- A: only run the parts side by side. About 43 → 32–36 minutes; no test or app code touched.
- B (recommended): also lighten the heaviest tests. About 24–28 minutes.

**Q2 — May this job change the app itself in one place?**
When: after every repaint of the schedule, the app searches the whole page twice to light pucks and mark empty time boxes. Half the time of the slow schedule tests goes there, and the real app does that work too.
- A (recommended): yes, as its own step with a full check and a walk of the schedule; nothing you see changes.
- B: tests only.

**Q3 — Tests that repeat another.**
When: a reader proves a fault in a file of its own, and later a second test checks the same thing through the app's real door. I found one such pair (four cases) in three looked at; removing it saves about one second.
- A (recommended): remove only clear repeats met along the way, each list shown to you before it goes.
- B: sweep all 1,100 files — days of work for under a minute.
- C: remove none.

**Q4 — When to measure.**
When: three clean timings need the PC to itself for about 45 minutes each.
- A (recommended): on the next overnight run.
- B: by day, the other chats paused about 2.5 hours.

**Q5 — The multi-squadron work's own heavy tests.**
When: its permission tests are the slowest of all, and its chat is still changing them.
- A (recommended): lighten them after that work is live.
- B: now, by its own chat, which slows it.

Not ready to ask: paying for GitHub's machines once private is the only way to keep 8 minutes. The price must be checked first.

## 7. Build outline — each step lands alone

| Step | What | Failing-first tests | Size | Risk; who |
|---|---|---|---|---|
| 0 | Measure with the existing lock run; write the brief | none (notes only) | half a day, mostly waiting | Low; Sonnet runs, the host checks |
| 1 | Side-by-side script (or `gatelock.mjs run --lanes`); a served-address switch in `playwright.config.ts`; the `pc` job calls it; shared lock path; time limit set from the measure | every gate in exactly one lane; a failing lane fails the run and frees the lock and ports; no build when served | about 1.5 days | Medium; Opus builds, Astra and a fresh Opus read; live on his "merge live" |
| 2 | The PC writes both JSON reports and runs `held-by-runners.mjs` in a one-machine mode | a missing report is red; the canary is found skipped | half a day | Medium; Opus builds, Astra and a fresh Opus read |
| 3a | Profile the top 12 whole-app and top 8 Leave War files with the scratch profiler | none (notes only) | — | Low |
| 3b | The two after-paint passes, if Q2 is A | frozen-copy comparison test | 1 day plus a WALK | Medium; Opus builds, two reads |
| 3c | Leave War files, six at a time | title and assertion-count ledger, break checks | 2–3 days | Medium; Opus builds — Fable for the OIL files (`oilplaceholderclaim`, `oilmode`, `balances`) |
| 4 | Browser fixed waits, sign-in first | repeat-each and slow-machine proof | 1 day | Medium; Opus builds |
| 5 | Repeats: the ledger put to him, then removal | the three proofs | half a day a batch | High; Fable builds, Astra and a fresh Opus read |
| 6 | Refresh `unit-times.ts` and `e2e-times.json`; re-measure GitHub and the PC; update `gates-and-deploy.md` and `shipping-steps.md`; report measured figures against these estimates | — | — | Low |

Any step under `raptor-port/src` runs the bug-check order.
