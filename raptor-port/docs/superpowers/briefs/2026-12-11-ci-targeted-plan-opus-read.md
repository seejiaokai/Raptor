## Red-team read of the [CI-SPEED] targeted-runs plan (blind, read-only, no repo file changed)

**What I read:** the plan, the measurement brief, `deploy.yml`, `pages.yml` (which the plan does not mention), `checks-passed.mjs`, `held-by-runners.mjs`, `vite.config.ts`, `playwright.config.ts`, `pages-publish.mjs` (mainLinkGo), `unit-times.mjs`, and the full rows for D1086, D1089, D3392, D3380, D822, D902, D1742 and D3900.

**What I ran:** I checked the live ruleset with a read-only `gh api` call. I wrote my own regex import graph and my own merge classifier; both scripts are in `C:\Users\User\AppData\Local\Temp\claude\s\636336826683\scratchpad\rt\`. I did not open Fable's scripts. I did not run vitest, so no checks lock was needed.

---

### 1. Are the measurements right?

**One clump: confirmed. If anything it is less selective than the plan says.**
- `state/store.ts` imports the Leave War's store and the Tracker's store.
- `ui/Shell.tsx` lazy-loads `LeaveWarPage` and `TrackerPage`.
- My graph follows static imports, `import()` and `vi.mock`, weighted by the refreshed `unit-times.ts`. These are the share of test files and of unit time each change reaches:

| Changed file | Test files reached | Share of unit time | Scheduler test files reached | Share of scheduler unit time |
|---|---|---|---|---|
| `state/store.ts` | 774 / 1116 | 99% | — | — |
| `engine/validate.ts` | — | 100% | — | — |
| `leavewar/ui/Matrix.tsx` | — | 84% | 132 / 774 | 82% |
| `leavewar/ui/BalancesPage.tsx` | — | 84% | 132 / 774 | 82% |
| `leavewar/ui/Chrome.tsx` | — | 84% | 132 / 774 | 82% |
| `tracker/App.jsx` | 135 / 1116 | 50% | — | — |

- The plan says a Leave War screen file reaches 129 / 774 scheduler test files and 66% of the scheduler's unit time. My file count is close; my time share is higher (82%). The likeliest cause is different time weights.
- Either way the conclusion stands: the selection is weak. The Leave War savings in §4 ("about a third") are optimistic.

**The count of code merges: the plan's figures are wrong, and too generous to Part 1.**
- I took the last 200 merges into `main` (9 Nov – 11 Dec), compared each with its first parent, and classified it with the workflow's own `notesOnly` rule.
- **76 started a full run, not 57.** Pictures and walk scripts under `docs/` are not "notes" to the workflow.
- **13 of the 76 changed only notes plus the four folders GitHub's test machines never download** (`docs/img`, `docs/handpass`, `docs/mock`, `scripts/handpass`).
- **Under the plan's own area map, every remaining code merge but three forces a full run.** Only 2 were scheduler-screen-only and 1 Tracker-screen-only (a file-format fix). **None was Leave War-screen-only.**
  - Leave War jobs nearly always also touch its `.css`, its `sync.ts` or its store, or carry `scripts/` files (`tapjump/`, `lean-copy`). The map forces a full run for all of those.
  - The plan's "5 Leave War only" cannot be reproduced with the plan's own map.
- So Part 1 fits about 1 code merge in 50, not 1 in 6–10.

### 2. Part 1 — quick runs on drafts

**Safe against a broken test reaching `main`.**
- The ruleset "main: secrets scan" is `active`, has no bypass actors, and requires the contexts `secrets scan` and `checks passed` (GitHub Actions app). Strict up-to-date is off.
- A draft cannot merge. Both locks are real.
- Naming a job from `needs` outputs is real GitHub behaviour: `jobs.<id>.name` may read `github`, `needs`, `strategy`, `matrix`, `vars` and `inputs`.
- Each case the brief asked about:
  - **A chat forgets `--draft`:** every push gets a full run, as today.
  - **A chat forgets `gh pr ready`:** the merge is refused and costs one 7-minute run.
  - **Converted back to draft:** `converted_to_draft` does not start a run; the merge is blocked by the draft rule.
  - **Bringing `main` in:** it is a push, so the mode follows the draft state. The area is read from the whole pull request against `main` (the merge commit's `HEAD~1`), not from the last push. That is correct.
  - **Re-run by hand:** GitHub re-uses the original event, including its `draft: true`. Re-running an old quick run after the pull request is marked ready yields "quick check" again, so it is never read as the required check. But it joins concurrency group `pages-pr-N` and **cancels any full run then in progress.** That is safe (the required check ends red or missing) but costs a full rerun. The shipping steps should say: after ready, never re-run a pre-ready run; push or use "Re-run" on the ready run.

**Findings (each a concrete failure, its cause and its fix):**

1. **The trigger trap.** The plan says to "add `ready_for_review`".
   - Cause: `types:` replaces GitHub's defaults (opened, synchronize, reopened).
   - Failure: writing `types: [ready_for_review]` alone stops every push from starting a run. It fails safe (merge refused) but silently.
   - Fix: the plan must say `types: [opened, synchronize, reopened, ready_for_review]`, with a test that reads the trigger.

2. **"Only that area's tests" is untrue for browser tests.**
   - Cause: many specs in the scheduler's browser project open the other apps.
     - They open the Leave War: `geometry.spec` (lines 2684, 5679, 5961), `save-note`, `topbar-names`, `boardside`, `sans-unfiled-wrap`, `oilworkstart`.
     - They open the Tracker: `geometry.spec` (line 6012), `save-note`, `datecal`, `kbscroll`, `consistency-heights`, `boardside`.
   - Failure: a Leave War or Tracker quick run skips all of these, so a break there turns up only at the ready run. Any register rows citing them print "not checked".
   - Fix: add to the area's quick run every scheduler browser spec that calls `go(page,'leavewar'|'tracker')`, `openLeaveWar` or `openTracker` (found by a scan, with a test). Or state plainly that these are skipped.

3. **The seam list is incomplete.**
   - Cause: `src/ui/HolidaysPanel.tsx` (production code) imports `leavewar/ui/RangePicker`. Tests outside the area import `leavewar/ui/Matrix`, `ui/Sheet`, `ui/warask`, `testkit` and `tracker/app/core`. `Shell.tsx` imports both pages.
   - Failure: the plan's "9 and 5 files directly" undercounts. A RangePicker change is treated as Leave War-only but changes a scheduler screen whose browser tests are skipped.
   - Fix: the seam test the plan already promises must count production imports from `src/ui` / `state` / `engine` into any `leavewar/**` or `tracker/**` file, and every such file goes on the full-run list.

4. **Three more readers of deploy.yml's matrix text, which the plan does not name.**
   - Cause: `src/testing/shard-plan.test.ts`, `src/testing/timed-sequencer.ts` and `scripts/unit-times.mjs --check` all parse deploy.yml's matrices (and option A adds an e2e times script). The plan names only `held-by-runners`.
   - Failure: if the matrices come from the plan script, these break or misread.
   - A second failure: `unit-times.mjs` accepts any run whose unit legs passed. Fed a quick run, it silently writes a partial times list, and every file missing from it falls back to the hash share. That undoes option A.
   - Fix: list all of them in §8; `unit-times.mjs` and the e2e times script refuse a run whose verdict is not "checks passed".

5. **"Green" now has two meanings.**
   - Cause: a quick run's workflow conclusion is `success`.
   - Failure: shipping-steps step 3 ("its last run green") and D1742 ("the run on its last pushed commit is green") would read a quick run as green, and a chat may tell him "green". The merge is still refused, but he may be asked for his look before the full run has gone red.
   - Fix: every rule and step that says "green" must say "the `checks passed` check green".

- **Minor:** the verdict's name expression should fall back to "checks passed" when the plan output is missing, so a broken plan job shows red rather than an endless "waiting". The verdict "working the mode out again" from the same event field adds nothing against a stale re-run. Harmless.

### 3. Part 2 — skipping `main`'s repeat run

**Safe if identity is proven by trees, not by trusting the rules. The plan gives no mechanism.**
- A pull request's run tests GitHub's merge ref: the head merged with `main` as it stood at the push.
- The merge commit M equals what was tested only when `main` before the merge (M^1) is an ancestor of the head (M^2), i.e. the branch was level. The "level" step (`merge-base --is-ancestor`) gives that under the lock, but a button merge or a merge outside the lock does not. Strict mode is off, so GitHub does not enforce it.
- Workflow run records do not carry the merge-ref sha, so "the files the pull request's run checked" cannot be looked up later.

**The proof needed (all must hold, else run in full; fail closed on any API error):**
1. M^1 is an ancestor of M^2.
2. tree(M) equals tree(M^2).
3. The latest `checks passed` check run on M^2 is `success`. It must be that named check, not the workflow conclusion, which a quick run or a notes-only run also reports as success.
4. That run is recent (say within 24 hours).

**Findings:**

6. **Old runs miss date-dependent failures.**
   - Cause: a green pull request is meant to sit open until his "merge live" (shipping.md), and some tests read the real clock (`vite.config.ts` notes Raptor's Inputs date-window tests).
   - Failure: a run days old can be green on a tree that fails today. `main`'s repeat run catches that now; Part 2 would not.
   - Fix: the age limit above. Older than that, `main` runs in full.

7. **The nightly backstop has no owner.**
   - Cause: the plan never says who sees a red nightly run, and nobody watches runs.
   - Fix: a red nightly turns something every chat reads at its start red (a HANDOFF line or an issue) and sends him one notification.

8. **The GitHub link: no change needed, but say it.**
   - `pages.yml`'s main link fires when deploy.yml's push run on `main` concludes success. A run whose gates are skipped by the proof still concludes success, so the link publishes at once.
   - The plan should say so. It should also note that `pages-publish.mjs mainLinkGo` already compares trees for a similar purpose and can share code with the proof.

### 4. What the plan misses

- **A cheaper, safer win than Part 1.**
  - What: count the four folders the gates never download (`docs/img`, `docs/handpass`, `docs/mock`, `scripts/handpass`) as notes, in `NOTES_ONLY` and the push `paths:` list in the same change; a test already compares the two.
  - Why it is safe: D1091's sparse checkout already leaves them off every GitHub test leg, so no gate can read them. Vercel already treats `raptor-port/docs/**` as notes.
  - What it saves: in the last month, 13 of 76 merges (17%) started a full pull-request run and a full `main` run for nothing else.
  - What it changes: such pull requests would then go live by themselves under the notes-only rule. That is a change to D1407/D3430's list and needs his word.
- **A softer Part 2.**
  - What: publish the GitHub link as soon as the tree proof passes, and keep `main`'s full run going behind it as the backstop.
  - Gain: he gets the same 7 minutes back, and no check is removed. That needs only the "done" wording changed.
  - Cost: `main`'s run keeps occupying machines, so pull-request runs still queue sometimes (1–4 minutes measured).
- **His own words have no ruling behind them.** D3900 quotes him: "I just told u to skip the full checks for such a simple change". Neither the plan nor I found that ruling. I searched this checkout and the 60 most recently changed branches; D3357, on the multi-squadron branches, is about how often a run is looked at, not this. If it was never recorded, that is a recording lapse to put right.

### 5. The two questions to him

- **Q1:** fair and plain, and B is the right recommendation. But the reach is overstated: by the plan's own map it is about 1 code merge in 50 over the last month, not 1 in 6–10. Say so, and recommend dropping Part 1 rather than "look again later".
- **Q2:** "exactly the files it has just passed" holds only when the branch was level and the run is recent. Q2 should say what he gives up:
  - a check run on today's date, when the pull request sat open for days;
  - a red nightly would be found the next morning, not at the merge.
  - It should also offer the softer form (publish early, keep the repeat run).
- **Recommendation:** A, only with the tree proof, the age limit and the nightly's owner written in.

### Verdict — what I would put to him

1. **Q1:** don't build the targeted runs. The measured reach is about 1 job in 50, the saving about a minute, and the run gets more moving parts.
2. **New, cheap and safe:** stop pull requests that only add walk pictures or walk scripts from starting the full test runs. That is about 1 merge in 6 last month. It needs his word, because those pull requests would then go live by themselves.
3. **Q2:** yes to cutting the wait after "merge live", preferably by publishing the GitHub link once the merged files are proven identical (the tree proof above, under a day old), while the repeat run carries on behind it. If he wants the repeat run dropped instead, take the nightly full run, with a named place where a red one is reported.

No finding here rests on data already stored (D56).
Rulings: none this session. Reader only; no file in the repo changed.
