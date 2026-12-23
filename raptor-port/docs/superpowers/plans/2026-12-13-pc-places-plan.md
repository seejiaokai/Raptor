# [PC-PLACES] — where walks and checks run, and how chats share his PC (chat 376, 13 Dec 26)

His rulings: D3993 (finished desktop walk scripts go to GitHub's Windows machines by themselves when his PC is busy)
and D3994 (his PC moves from the one checks lock to booked places once a short trial passes). The evidence: the second
walk trial, `raptor-port/docs/handpass/2026-12-13-walk-trial-2.md`. Three blind reads shaped the plan below, each blind
to the others — Astra and a fresh Opus red-teamed chat 376's first proposal; a fresh Fable designed the wider question
(what needs a lock, how chats decide among themselves); their briefs and reports are kept whole at the end.

## The plan as approved ("All as recommended", 13 Dec 26)

**Three kinds of work on his PC.**
- **Needs nothing, never held or counted:** a model reading code (Astra, Fable, Opus), a send to GitHub and the wait
  for it, the document checks, git, an idle served build.
- **Light — counted, never queued behind a walk:** a build (4 s, all cores), one unit test file, an install, an Astra
  build's own builds and tests. At most 2 at once across all chats to start; the only thing they wait behind is an
  exclusive run; while a fixed-wait scripted walk takes pictures the lane may narrow (M2 decides).
- **Booked:** walk browsers (one place each — a live walker too, by a lease its driver keeps alive, lapsing after
  10–15 min without a press); a one-file browser test (places = its workers, which come from the places granted);
  multi-file browser tests, the full unit suite, the Tracker smoke and the speed check — exclusive, and GitHub first.

**Headroom on purpose.** 8 browsers were measured clean on his PC (`raptor-port/playwright.config.ts`: a Leave War grid
test failed 6/72 at 12 workers, 1/96 at 10, 0/48 at 8): 6 places bookable, 2 held back. A short processor read before
anything starts (a backstop, never the gate). A lateness timer in the walk driver marks a picture taken while the PC ran
late; its group is re-run — the walk scripts wait fixed times, so overload shows as early pictures, not slow ones.

**How chats stay in step, with no coordinator and no messages.** One shared record outside every checkout, written only
by one script: a ticket per request (who, kind, places, port given, process, last sign of life); a history of finished
holds; first come first served, builds passing anything but an exclusive run, a heavy request told to use GitHub rather
than block the queue; the expected finish the median of the same job's last real lengths, "overdue" past it; one
blocking command answering GRANTED / GO-GITHUB / WAIT; ports given with the place (the traffic walk's driver has 4196
fixed: two chats at once would drive each other's builds); the checks inside the build, test and walk commands
themselves, so Codex runs (no hooks) are counted; a note for a chat written in the record and printed at its next
command. A bridge for the changeover: while any place is held the script also holds the old lock folder, so chats on
branches with the old script wait as today; removed once every open branch has the new one.

**The GitHub route (D3993).** A finished desktop walk script goes to GitHub's Windows machines when the expected wait
on his PC passes about 2½ minutes (measured break-even: 1 min 43 s quiet, 2 min 38 s busy) or cannot be known. One
command: refuses unsaved work, pushes the current commit to a fresh spare branch of its own (no pull request — so no
checks restart, and two sends never queue on one branch, the job's queue being per branch), starts the walk-trial job
on Windows in his time zone, waits, downloads the pictures to the chat's D folder, deletes the branch, prints the times;
at most 2 sends at once; back to the PC if GitHub has not started it within about 2 minutes. Never: a walk being written
or fixed, a live walk, a phone walk, GitHub's Linux machines for words.

## Build order
1. **Now (chat 376, on `claude/walk-trial-2-376`, pull request 967):** the send command; the expected finish and the
   history added to today's lock. Changes nothing about who may run beside whom.
2. The lateness timer in the walk driver; ports from the ticket instead of 4196; light commands registering in the
   record (counting only). Additive.
3. The measurements, one sitting, about 35 minutes, his PC otherwise empty (pass = every log word for word the
   baseline's, pictures differing only in letter-edge fringes): M1 six groups twice at once (12 browsers); M2 six groups
   beside a build looping; M3 six groups beside the Leave War grid test at 2 workers; M4 one GitHub send while a full
   pull-request run is going; M5 the ceiling — six groups with light load added a step at a time, once on a normal
   working day — sets the processor ceiling (75% a placeholder), the lateness threshold, the lane and the reserve.
4. The booking system itself — record, queue, leases, light lane, reserve, the in-command checks, the bridge. It changes
   the guard every chat relies on: high risk — Fable builds, Astra and a fresh Opus read, his "merge live"; a fresh chat.
   **Changed 13 Dec 26 by his D4015 (a one-off for this step):** Astra builds; a fresh Fable and a fresh Astra session
   read blind; no fresh Opus read, none owed; the walk and his "merge live" as before. **Changed again 13 Dec 26 by his D4019:** only fresh Astra sessions read, never the one that built it; Fable only when he calls for it. **Changed again 14 Dec 26 by his D4030, after read 6 found the fix rounds looping.** For step 4 alone, the Opus host builds and fixes. A Fable helper plans and checks each piece. Astra's fix rounds end. Follow D4030 for the redesign, independent reviews, Fable's remaining duties and the checks before his "merge live". Its figures: step 3's sheet,
   `raptor-port/docs/handpass/2026-12-13-pc-places-measurements.md` (the working-day run dropped, D4014).
5. The bridge removed.

## What he decides, and what is ours
He approved both parts once. The figures (places, lane, cut-off, ceiling), the script's design, the measurements and
the build order are the agents' call, reported to him with the trial. Put to him again before the project goes private
(a six-group GitHub run then counts about 37 minutes of the plan's allowance; the full check returns to his PC).

## The briefs and the three reports, kept whole

### The brief to Astra and the fresh Opus

You are a blind red-team reader of a PLAN (a working rule about where and when walks run). Read only: change no file. Do not read HANDOFF.md, anything under D:/raptor-work/376/reads/ other than this brief, or any other reader's report. Work in the repo at C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b (branch claude/walk-trial-2-376).

## The setting
A non-technical owner runs several AI coding chats at once on ONE Windows PC (AMD Ryzen 7 5800X3D, 8 cores / 16 threads; RAM just upgraded to 48 GB; at the moment of measuring, with chats open, 53% processor load and 15.6 GB free). Each chat builds and checks a React app. A "walk" = driving the built app in a real browser (Playwright, Chromium) and taking pictures, to find faults. Two kinds:
- a SCRIPTED walk: a finished script that presses everything in one go (minutes);
- a LIVE walk: a Sonnet helper explores, one press at a time, deciding each next step from the last picture (often 50-100 steps, 30-120 min). Several helpers ("walkers") may run at once, each in its own browser.

The PC-wide "checks lock" (raptor-port/scripts/gatelock.mjs; rule .claude/rules/shipping.md §The checks; ruling rows: `grep -h '^| D228 |' .claude/decisions-full/*.md` and D86 in DECISIONS-ARCHIVE.md): one chat at a time may run the full unit suite, a browser-test run of more than one file, the Tracker smoke, or a fanned-out walk; others WAIT. Builds wait too. Origin (26 Sep 26): one full unit run held the processor at 86-97% and two at once caused false failures in a timing-sensitive test. Since then the full suite runs on GitHub per pull request (D1086), not on the PC. The lock records who, what and the start time, not an expected finish time.

## The trial measured tonight (evidence: raptor-port/docs/handpass/2026-12-13-walk-trial-2.md)
A scripted traffic walk, six groups, 167 pictures:
- PC, one after another: 8 min 48 s. Each group alone: g1 137 s, g2 161 s, g3 74 s, g4 32 s, g5 56 s, g6 44 s.
- PC, all six at once: about 3 min. Each group then: g1 146 s, g2 163 s, g3 75 s, g4 33 s, g5 56 s, g6 45 s (1-7% slower than alone).
- GitHub Windows machines, six at once: 4 min 43 s quiet, 5 min 38 s busy (about 1 min machine setup each, plus ~25-60 s to start and download pictures). Same pictures as the PC (same fonts); GitHub Linux draws different, wider letters - unusable for judging words on screen.
- Free while the repo is public; once private, about 37 plan-minutes a run.
- Pushing to a branch with an open pull request restarts its checks; a spare branch with no pull request starts none.
- Phone (WebKit) walks were not tested on GitHub.

## Opus's proposal (the thing to red-team)
1. A walk still being written or fixed stays on the PC.
2. A finished walk script runs on the PC, all groups at once, when the lock is free.
3. If the lock will not be free within 3 minutes, the agent runs the finished script on GitHub Windows at once, without asking the owner each time (free while public; revisit at going private).
4. Never GitHub Linux for a walk that judges words. Phone walks stay on the PC.
5. Add an expected finish time to the lock, written by whoever takes it, so the 3-minute call is the holder's figure, not a guess.
6. Walkers per walk: sized per change (existing rule), about six as the normal ceiling, more only with a stated reason.
7. A live walk still waits for the PC when the lock is held (only its build and fanned-out walkers wait; one walker on an already-built copy needs no lock).

## The owner's new questions (answer these directly)
A. With 48 GB of RAM, is a one-at-a-time lock too strict? Could the agent instead assess whether there is spare room on the PC and run alongside the other chat, going to GitHub only when there is not?
B. If the PC is genuinely full, isn't running on GitHub still faster than waiting for the PC?

## What you return, in your final message
1. Your answers to A and B, each with the evidence (the figures above, the lock script, the rulings) and what the figures do NOT show (e.g. CPU vs memory as the real limit; walks vs unit suites; how the six-at-once figure would change with another chat's heavy run beside it).
2. The best design you would recommend - concretely: what the lock becomes (e.g. one lock, a count of slots, a load check, separate classes for heavy suites vs walks), what is measured before starting, the cut-off, what goes to GitHub, and what the owner is asked (ideally nothing routine).
3. A red team of Opus's proposal: each weakness as a concrete failure (what happens, when, what it costs), its cause and its fix. Rank them. Say which points of the proposal you would keep unchanged.
4. Anything that would need a new measurement before it could be adopted, and the smallest test that would settle it.
Keep it to what a decision needs; no filler.

### Astra (GPT-6.3 Astra) — the red team

# Walk trial 2 — independent review

**Recommendation: keep exclusive access for heavy checks, allow walks to share the PC once tested, and use GitHub Windows automatically when it would finish sooner.**

## A. Is the one-at-a-time lock too strict with 48 GB?

**Probably for walks. Keep it for heavy checks.**

- The original restriction followed a full test run using 86–97% of the processor. Running two together caused false failures. Extra RAM does not increase processor capacity.
- Those full tests now normally run on GitHub (D1086). The original reason for restricting every kind of work has weakened.
- Tonight, six simultaneous walk groups finished in about three minutes. Individual groups slowed by only 1–7%. That is good evidence that this PC can handle this particular workload.
- The 15.6 GB free and 53% processor reading are a snapshot. We have no measurements of peak demand during those six walks, or of another chat running alongside them.

A live walker also spends time examining pictures and deciding what to press. Reserving the entire PC for up to two hours may waste considerable capacity.

**I would change the lock, subject to one further trial.** I would not let each chat independently decide that the PC looks quiet enough.

## B. When the PC is full, is GitHub faster?

**Yes, provided the remaining wait exceeds GitHub's extra running time.**

| Remaining PC wait | Finish on PC | GitHub quiet | GitHub busy |
|---|---:|---:|---:|
| None | 3m | 4m 43s | 5m 38s |
| 2m | 5m | 4m 43s | 5m 38s |
| 3m | 6m | 4m 43s | 5m 38s |
| 10m | 13m | 4m 43s | 5m 38s |

The measured break-even wait is **1m 43s to 2m 38s**. Three minutes is a reasonable conservative starting rule for this walk. At that point GitHub saves 22–77 seconds.

GitHub has yet to be timed alongside a full pull-request check using about 20 machines. Its busiest measured result is not an upper bound.

## My proposed rule

| Work | Where it runs |
|---|---|
| Full local tests, large browser checks, Tracker smoke | Exclusive PC access |
| Writing or fixing walks, phone walks, live exploration | PC |
| Finished, independent desktop scripts | PC when capacity permits, otherwise GitHub Windows when faster |
| Builds | Reserve capacity briefly, release immediately afterwards |

Replace the single lock with **one shared booking system across all chats**.

- Start with six browser places across the entire PC, subject to the trial below. Two chats could use three each. Heavy checks reserve the machine exclusively.
- Before starting, check existing bookings, processor use over 30 seconds, available RAM and whether Windows is struggling for memory. Reserve places in one operation so two chats cannot claim the same capacity.
- As provisional trial limits, stop admitting more work above 75% sustained processor use or below 8 GB available RAM. These are suggested starting values, not measured safe limits.
- Record expected finishes, refresh them as work progresses and include everyone already waiting. Preserve the existing protection against abandoned locks.
- Send eligible scripts to GitHub immediately when the predicted wait exceeds three minutes for comparable jobs. Refine that threshold using actual completion times by walk size.
- Keep live walkers local. Allow them to share available places once tested.

**Ask the owner once to approve the rule.** No routine questions afterwards. Reassess before going private, when this six-group run would consume approximately 37 plan-minutes and full local checks return.

## Ranked weaknesses in Opus's proposal

| Rank | Failure and consequence | Fix |
|---|---|---|
| **1 — High** | A two-hour live walk reserves the PC even while its helpers are thinking. Another live walk or build can wait unnecessarily. | Reserve browser places according to actual demand, after testing overlap. |
| **2 — High** | The holder predicts two minutes remaining. Three chats wait, but only one gets the lock. The others lose another entire run. The current lock checks every 30 seconds and has no waiting order. | Keep an ordered queue with updated finish estimates. Recalculate the GitHub choice while waiting. |
| **3 — High** | A finished script tests yesterday's pushed version, or pushing today's version restarts checks already underway. Pictures can be misleading or a full check wasted. | Verify the exact version being tested. Use a dedicated branch without a pull request when necessary. Respect D151. |
| **4 — High** | Running unrelated scripts together can test another chat's build or overwrite pictures. The trial scripts use a fixed local address. | Give each walk an isolated build, address, browser data and picture destination. Verify the served version. |
| **5 — Medium** | GitHub's machines are occupied by full checks. The agent sends work there on a three-minute estimate and finishes later than locally. | Measure this case, include GitHub's queue in the comparison and reconsider jobs still waiting to start. |
| **6 — Medium** | Six walkers per walk becomes twelve across two chats. Alternatively, six scripted groups are mistaken for proof that six live helpers have the same demands. | Apply capacity across the whole PC and measure live work separately. |
| **7 — Medium** | GitHub uses a different clock, changing displayed dates or times. Its current trial also defaults to Linux, accepts at most eight scripts and allows 15 minutes for the Windows serving and walking step. | Explicitly select Windows, match Singapore time where relevant, check eligibility and verify every expected picture returned. |

**Keep unchanged:** points 1 and 4. Keep the principle of sizing walks by the change, the automatic GitHub option and recording expected finishes. Revise how those three work.

## Smallest further measurements

| Trial | What it settles |
|---|---|
| Run the same six groups split between two independent chats, three each. Then try six alongside another three. | Whether shared capacity works and whether six can safely be exceeded. |
| Run the six alongside a representative live walk, then alongside a build. | Whether live walkers and builds genuinely need exclusive access. |
| Repeat the Windows run during a full GitHub pull-request check. Time one short Windows script separately. | Whether three minutes works under genuine contention and for small jobs. |

For each local trial, record processor demand, lowest available RAM, slowdown in **both** jobs, failures and picture agreement. Repeat the busiest successful combination three times. I would provisionally accept no new failures, complete matching evidence and no more than 15% slowdown per job.

**My decision today:** approve automatic Windows overflow for eligible finished scripts once the working rule is approved. Retain the existing local lock until the overlap trial establishes safe sharing. D228, D3970 and D3973 still govern until that approval.

Read-only review completed. No files changed or tests run.

Rulings: none this session.

### The fresh Opus — the red team

RED-TEAM REPORT: where and when walks run (a blind read; no file changed)

What I read: the brief; `raptor-port/scripts/gatelock.mjs`; `.claude/hooks/push-guard.mjs` (only its lock rules); `raptor-port/docs/shipping-steps.md` §The checks; the full rows D228, D86, D1797, D3970, D3973, D3500, D1086, D87, D3905, D3908 and D3903; the evidence sheet `raptor-port/docs/handpass/2026-12-13-walk-trial-2.md`; the trial's raw files in `D:/raptor-work/376/` (pc-run.mjs, pc-par.json, helper-times.txt), but nothing under reads/; `raptor-port/playwright.config.ts`; `raptor-port/vite.config.ts`; the six `tf-walk-c-g*.mjs` scripts (only their waits); the lock lines of `walk-ledger.md`.

Four facts from the repo that the brief does not mention, and that change the answers:
- F1. Too many browsers at once already causes false failures on this PC, and it has been measured (playwright.config.ts, [LW-GRID-WINDOW-UNSTEADY], 12 Dec 26). One Leave War grid test failed 6 of 72 times with 12 browser workers, 1 of 96 with 10, and 0 of 48 with 8. That run was one chat alone. A PC browser-test run uses 10 workers, and the unit suite up to 12 (vite.config.ts).
- F2. The walk scripts wait fixed times, not for what they need. The six traffic groups hold 57 fixed waits, mostly 300-600 ms, and only 5 waits on a condition. About 1,600 of the handpass scripts use fixed waits. On a loaded machine such a script does not slow down: it takes the picture too early. Its time therefore says nothing about whether its pictures are right. Only its findings do.
- F3. While another chat holds the lock, the guard refuses anything that builds, even a 4-second build. In the trial the lock was held for 12 minutes, and chat 379 queued behind it.
- F4. A fanned-out LIVE walk takes the same exclusive lock for its whole length (D228 / shipping-steps). Five live walkers for 30-120 minutes therefore stop every other chat's builds, browser tests and walks for that long. A lock taken by hand also goes stale after 2 hours without a heartbeat, after which another chat can break it mid-walk.

====================================================================
1. ANSWERS TO HIS QUESTIONS

A. With 48 GB, is one-at-a-time too strict? Could the agent judge the spare room and run alongside?

Yes, it is too strict for walks, but not because of the memory. And "the agent judges the spare room" is the wrong tool. Counted places are the right one.

- The memory was never the limit. D86, the reason the lock exists, was the processor (86-97% for one full run) and a timing-sensitive test failing when two ran at once. F1 says the same about browsers: the failures start at about 10-12 browsers at once whatever the memory. Each Chromium needs roughly 0.3-0.6 GB, so six walks fit easily even on 16 GB. 48 GB lifts a limit that was not the one that bit.
- What the figures show: six walk groups at once on the PC took about 3 minutes against 8 min 48 s one after another. Each group was only 1-7% slower, and every group's log was word for word the one-after-another log (bar a clock stamp). Six browsers of this walk, with nothing heavy beside them, are safe.
- What the figures do not show:
  - No processor or memory figure was taken during the six-at-once run. The 53% load and 15.6 GB free were a different moment.
  - The run was one walk, measured once, at 1 am.
  - Nothing was measured beside another chat's heavy run. Six walk browsers plus a 10-worker browser-test run makes 16 browsers, past the measured failure point in F1. Both chats would suffer: false failures in the other chat's tests, and early pictures, so wrong findings, in the walk (F2). The 1-7% figure would not warn of this (F2).
  - Walks and the unit suite behave differently. The suite keeps every processor busy for minutes. A walk is mostly waiting, and a live walker even more so (it waits on the model between presses). The unit suite does not run on the PC at all while the repo is public (D1086). The heavy runs left on the PC are multi-file browser-test runs and the Tracker smoke.
- Why "the agent judges the room" fails:
  - It is a snapshot and a race. Two chats look at the same moment, both see room, and both start.
  - A third chat starts a heavy run a minute later and spoils the first two.
  - It cannot see what is about to start.
  - On Windows, Node's built-in load average is always zero, so a check would have to sample the processor itself.
  - A load check is useful as a backstop, never as the gate.

B. If the PC really is full, is GitHub faster than waiting?

Only past a measurable wait, which is about 2 minutes for this walk.

- Once it has the room, the PC takes about 3:00. GitHub takes 4:43 when quiet and 5:38 when busy. GitHub wins once the expected wait is over about 1:45 (quiet) to 2:40 (busy).
- Behind a parallel scripted walk (about 3.5 minutes held), waiting is about as good, and it uses no push.
- Behind a full browser-test run (about 10 minutes, the config's 597 s) or a fanned-out live walk (30-120 minutes), GitHub wins clearly.
- For a longer walk, GitHub's fixed extra cost (about 1 minute of machine set-up, plus 25-60 s to start and download) matters less, so it wins sooner.
- What the figures do not show:
  - GitHub's own queue. "Busy" in the trial was only another branch's two small runs. A full pull-request check uses about 20 machines, and GitHub's published limit for a free account is about 20 jobs at once across the account; I cite that from memory, unchecked. Several chats' pull-request checks plus a six-machine walk could each queue for minutes, and that was not tested.
  - Phone (WebKit) walks on GitHub.
  - The cost of getting the code there. A GitHub walk needs every change committed and pushed. Pushing to the chat's own branch, which has an open pull request, restarts its checks, and D151 forbids that while they run. So it needs a spare branch for each walk, made and then deleted.

====================================================================
2. THE DESIGN I WOULD RECOMMEND

The single lock becomes two kinds of hold.

(a) HEAVY — exclusive, as today:
- Covers multi-file browser-test runs, the Tracker smoke and the full unit suite.
- Keeps the existing folder and `gatelock.mjs` (heartbeat, holder process, stale-breaking unchanged).
- New: a heavy run waits until no walk places are held.
- While a heavy run waits or runs, no new walk place is given out, so walks cannot starve it.

(b) WALK PLACES — counted:
- A small pool of numbered places beside the lock folder, each taken by making its own folder (atomic, as the lock is).
- Budget: 8 browsers on the PC across all chats. Six were measured safe together, and the grid test was clean at 8 but failing at 10-12. Raise it only after the test in section 4.
- A scripted walk takes one place per group it runs at once, at most 6 per walk.
- A live walker takes 1 place for as long as it lives.
- A single walk script by hand on a served build takes 1. Today it takes nothing; counting it costs nothing and closes the gap.
- A walk place cannot be taken while the heavy lock is held or waited on.

(c) LIGHT — counted by nothing:
- A build (seconds), one test file, a typecheck.
- Change the guard so a build waits only on the HEAVY lock, never on walk places. This frees today's 4-second build stuck behind a 12-minute walk.

What is measured before starting:
1. Take the places. This is the gate, and it needs no judgment.
2. Backstop: sample the processor for about 5 s through os.cpus() time differences (not load average, F above). If it is over about 85%, something uncounted is heavy (a Codex job, an install), so treat the PC as full.
3. Backstop: free memory under (4 GB + 1 GB per browser) means full. With 48 GB this almost never trips.

What the holder writes:
- Its kind, its places and its start time.
- An expected end taken from a small times file of measured durations: each walk script's last whole time, the browser run's, and the smoke's. That file is written automatically at every release.
- So the figure is a measurement, never the holder's guess.
- A missing figure (a hand-taken lock, or Codex, which has no hooks) counts as "unknown".

The cut-off. This applies only to a finished, committed, desktop-Chromium scripted walk:
- If its places are not free now, and the expected wait (holders' expected ends, plus anyone queued ahead, heavy first) is over 2 minutes or is unknown, send it to GitHub Windows at once.
- Also send it to GitHub if it has more groups than the PC cap of 6. GitHub runs up to 8 at once (the job's own limit).
- If GitHub has not started its machines within about 2 minutes, cancel and return to the PC queue.
- The figure matters less than where the estimate comes from: 2 versus 3 minutes changes at most about 1 minute a case.

Never to GitHub:
- a walk being written or fixed;
- phone or WebKit walks;
- live walks (each step would wait on a machine, D3500);
- GitHub's Linux machines, for anything that judges words.

How to send it: one script does the whole thing. It refuses a project with uncommitted changes, pushes the current commit to a spare branch named `walk/<chat>-<time>` (never the branch with the pull request), starts the hand-started walk job, waits, downloads the pictures to the chat's D folder, deletes the spare branch, and prints the pick-up and whole times. That makes 1 command instead of 3, and leaves no stray branches.

What he is asked:
- Once: to approve the rule. D3973 asked for exactly this, a split proposed with its cut-off in minutes, and D1797 / D3970 keep walks on his PC until he rules.
- It is a working-guide change, so Astra and a fresh, blind Opus read it before he sees it.
- Nothing routine after that. It is revisited when the repo goes private, where D3905 (4) already moves the lock folder.

====================================================================
3. RED TEAM OF OPUS'S PROPOSAL, worst first

R1. A fanned-out live walk keeps the exclusive lock (points 2 and 7 leave the D228 scope as it is).
- What happens: five live walkers hold the PC for 30-120 minutes. Every other chat's build, one-file browser test (the guard blocks those, F3) and walk stops.
- What it pushes: scripted walks go to GitHub, but the build every chat needs for its own walk cannot go there.
- A second risk: a hand-taken lock with no heartbeat goes stale at 2 hours, gets broken, and a heavy run starts beside the live walkers.
- Cost: hours of stalled chats every day. This is the queue D1797 was raised about.
- Cause: the lock treats a mostly idle live walker like a unit suite.
- Fix: walk places (section 2b), one per live walker; heavy runs exclusive of them.

R2. The 3-minute call rests on an expected finish the holder writes (point 5).
- The holder cannot know it. A live walk's length is unknown, a failed run ends early, an overrunning run makes waiters loop.
- A hand-taken lock, the guard's path and Codex will often not write it at all.
- The lock has no queue: "free within 3 minutes" is not "mine within 3 minutes" when two chats are waiting. Both wait, and one loses up to another full run.
- Fix: expected ends from measured durations recorded automatically at release; count the waiters; treat unknown as "go to GitHub".

R3. "All groups at once" (point 2) has no cap.
- It was measured only on this 6-group walk. A walk with 10 groups, heavier screens (the Leave War grid) or a second chat's 6 groups goes past the 10-12-browser failure point (F1).
- Because the scripts wait fixed times (F2), the result is wrong pictures and lost or false findings, not a slower walk. Nothing in the run time would flag it.
- Fix: 6 per walk, 8 on the PC in all, until the test in section 4 says otherwise. Groups beyond the cap go to GitHub.

R4. Builds stay locked out behind walks (not addressed).
- A 4-second build waits for a whole walk. The trial held the lock 12 minutes; a real parallel run holds about 3.5, and a live walk longer.
- Fix: builds wait only on heavy runs (section 2c).

R5. The GitHub route's mechanics are unstated (point 3).
- The agent pushes to its pull-request branch, restarting its checks and breaking D151.
- Or it forgets to commit, and GitHub walks an older build than the one being judged: a wrong all-clear.
- Or spare branches pile up.
- Fix: the one send script, refusing uncommitted changes (section 2).

R6. GitHub's own queue is assumed away.
- The trial's 2-23 s machine wait was with no full pull-request check running. With several chats' checks running (about 20 machines each) the walk may queue for minutes, and 4:43 becomes 8-10 minutes, worse than waiting.
- Fix: cancel and return to the PC if machines are not picked up within about 2 minutes. Measure it (section 4, M4).

R7. The rule cites his authority without its step.
- Point 3, "without asking the owner each time", is fine as a standing rule. But walks stay on his PC until he rules (D1797, D3970), and D3973 asked for the split as a rule for him to approve.
- Fix: put the rule to him once, after the two blind reads. That is procedure, not design.

R8. Point 6 mixes two limits. "About six walkers" is a token and sizing limit; the PC's browser count is a separate, stricter one. Fix: keep point 6 for sizing, and let the places pool carry the PC limit.

Keep unchanged:
- Point 1: a walk being written or fixed stays on the PC.
- Point 4: never GitHub Linux for words; phone walks on the PC.
- Point 6: walkers sized per change.
- The idea of point 3: a finished scripted walk goes to GitHub without asking when the PC is full, free while public, revisited at going private.

====================================================================
4. WHAT NEEDS MEASURING FIRST, and the smallest test for each

Each run samples processor and free memory every 5 s.

- M1 (decides the whole design): does a walk stay right beside a heavy run?
  - Under the lock, run the six traffic groups at once beside a 10-worker browser-test run, or the Leave War grid file repeated.
  - Compare the six logs word for word with the quiet run's, and the grid test's failure rate with its known 1 in 96.
  - About 15 minutes.
  - If anything differs, heavy stays exclusive of walks, as designed above. If nothing does, the 8 budget may be counted across heavy runs too.
- M2 (sets the budget): two walks side by side.
  - Six plus two groups (8 browsers), then six plus six (12), the logs compared the same way.
  - Settles 8 against a higher figure.
- M3 (confirms the 1-place weight): one live walker's processor use over about 30 minutes of a normal walk. Expected well under one core on average. If not, a live walker weighs 2 places.
- M4 (sets the fallback): GitHub's pick-up time while a full pull-request check runs. Start the six-group job just after a pull request's push and record each machine's wait.
- M5 (frees builds): one build while six walk groups run. The logs should be identical. Can run inside M1.
- One fact to note, not to test: the processor load of an ordinary working day with chats open and nothing running. It is the floor the backstop's 85% sits on.

### The brief to the fresh Fable

You are a fresh, blind designer. Read only: change no file. Do not read HANDOFF.md or anything under D:/raptor-work/376/reads/ except this brief and D:/raptor-work/376/reads/brief-redteam.txt (the earlier question and its facts - read it first). Do not read any reader's report. Repo: C:\Users\User\projects\Raptor\.claude\worktrees\chat-259-rules-homes-84e25b (branch claude/walk-trial-2-376).

## The owner's wider question (his words, 13 Dec 26)
"How we should approach this lock since we also do offload things to GitHub now? And what type of work needs a lock etc and how do chats automatically decide who should do what and update each other etc"

He is non-technical, runs several AI chats at once on one Windows PC, and wants them to share the PC and GitHub's machines without him refereeing.

## Facts to start from (check them yourself; the repo is the source)
- brief-redteam.txt above: the PC, the lock's origin, tonight's trial figures, Opus's first proposal.
- Found since, verified in the repo:
  - raptor-port/playwright.config.ts: a Leave War grid browser test failed 6/72 at 12 browser workers, 1/96 at 10, 0/48 at 8, on this PC, one chat alone. Local browser-test runs use 10 workers; the unit suite up to 12 (vite.config.ts).
  - The traffic walk scripts wait fixed times (57 fixed waits, 5 conditional across six groups): on an overloaded PC they take pictures too early rather than run slower, so timings cannot reveal overload; only the findings can.
  - .claude/hooks/push-guard.mjs: a full run needs the lock; anything that builds (even a 4 s build, a one-file browser test) is refused while ANOTHER chat holds it.
  - A fanned-out live walk takes the exclusive lock for its whole length (D228; raptor-port/docs/shipping-steps.md §The checks).
  - The lock (raptor-port/scripts/gatelock.mjs) polls every 30 s, has no queue, records who/what/start, goes stale after 2 h without a heartbeat.
- Where work runs today: read .claude/rules/shipping.md §The checks, raptor-port/docs/shipping-steps.md §The checks, raptor-port/docs/gates-and-deploy.md, and the [CHECKS-ON-GITHUB] line in raptor-port/docs/how-we-work-when-needed.md §Order of work; full rows: `grep -h '^| D3500 |\|^| D3901 |\|^| D3905 |\|^| D1086 |\|^| D3903 |\|^| D3908 |' .claude/decisions-full/*.md`. While the repo is public, GitHub's pull-request run is the full check; on the PC only the tests of what changed and the build the walk drives.
- How chats coordinate today: no coordinator (D3351 — `grep -h '^| D3351 |' .claude/decisions-full/*.md`): chats tell each other before touching shared files, merges one at a time under a merge lock, each its own HANDOFF.md block, branch, ports and rulings range. Chats can list each other and send messages (ListAgents / SendMessage) but a message only arrives when the receiving chat next takes a turn; an idle chat may not read it for hours. Chats cannot start other chats on their own (only the owner, at his PC). Codex (Astra) runs have no hooks.
- Two earlier blind reads (not shown to you) both concluded: keep heavy runs exclusive; walks should book counted browser places rather than "judge spare room"; GitHub Windows beats waiting once the expected wait passes about 2 min; a GitHub send must use a spare branch with no pull request. Test these, do not assume them.

## What you return, in your final message
1. A plain map: each kind of work a chat does (build, one test file, typecheck, multi-file browser tests, Tracker smoke, probes/perf, scripted walk, live walk with N walkers, Astra/Codex runs, installs, the GitHub send itself), where it should run (PC / GitHub / either), and what it must hold on the PC (nothing / a counted place / exclusive) — with the reason for each from the evidence.
2. How chats decide and stay in step automatically, with no coordinator and no messages that arrive late: what shared record (on disk) they read and write, how a queue and fair order work, how expected finish times are known, how a waiting chat re-decides PC vs GitHub, what happens when a holder dies or goes idle, and what (if anything) is worth sending as a message. Prefer mechanisms enforced by script or the guard over rules chats must remember.
3. Your verdict on the two-stage idea (GitHub overflow now; a ~45 min overlap trial on the PC; then heavy-exclusive + counted walk places, ~8 browsers, builds waiting only on heavy runs) — keep, change or replace, each with a concrete failure it prevents or causes.
4. The smallest set of measurements still needed, and the order of building (what can ship first, safely, on its own).
5. What the owner must decide (ideally one approval) and what stays the agents' call.
Be concrete and short; no filler.

### The fresh Fable — the design, then its addendum (the owner's two points, sent while it worked)

Blind design read — the PC lock, GitHub overflow, and how chats stay in step. Read only; no file changed. Checked in the repo: gatelock.mjs, push-guard.mjs (lockNeed / lockVerdict), playwright.config.ts, vite.config.ts, walk-trial.yml, tf-walk-c-lib.mjs, the trial's evidence sheet, the 12 Dec PC-measure brief, shipping-steps §The checks, rows D228, D1797, D3351, D3500, D3905, D3970, D3973.

## What the evidence does and does not say (drives everything below)
- The limit is processors, not memory. The unit step holds them at 97–98% and even at 12 workers free memory fell to about 3 GB of 48 (pc-measure brief). The browser tests have no headroom at 10 workers alone (1 failure in 96; 6 in 72 at 12; 0 in 48 at 8). So 48 GB does not relax anything, and "look for spare room" by a snapshot is unsafe: another chat's 10-worker run can start 30 s after the look.
- The "1–7% slower" figure for six walks at once proves little, because the scripts wait fixed times (I count 57 fixed waits against 5 conditional). The real proof is in the sheet: each group's log was word for word the same as the one-after-another run. That is the only valid test of overload for walks, and it has been run for 6 browsers on a quiet PC only.
- Not shown anywhere: 6 walk browsers beside another chat's walk, a build, or a browser test; a GitHub send while a pull-request run (about 20 machines) is going; phone walks on GitHub.
- Heavy runs barely belong on the PC any more (D1086: the pull-request run is the full check). In practice the lock is held longest by a fanned-out live walk (30–120 min), and the guard then refuses even a 4 s build to every other chat. That, not unit suites, is today's queue (the trial itself held it 12 min with chat 379 behind).

## 1. The map
| Work | Where | Holds on the PC | Why |
|---|---|---|---|
| One unit test file, docsize, rulecheck | PC | nothing | seconds, one process; as today |
| Build (also the only real typecheck) | PC | nothing, but waits while an exclusive run is on; see M2 for scripted walks | 4 s, all cores; a 2-hour wait behind a live walk is the main waste today |
| Install (npm ci) | PC | same as a build | short burst; disk more than processor |
| One-file browser test | PC | counted places = its workers | "one file" is not light: fullyParallel can open 10 workers. Run it with workers set to the places granted (2–4) |
| Multi-file browser tests, full unit suite, Tracker smoke | GitHub (the pull-request run already does them); PC only if the PC is empty | exclusive (all places) | 10 workers is already at the edge alone; unit step 97–98% |
| Probes / speed check | GitHub (already every pull request); PC only exclusive | exclusive AND must hold it | today the guard only makes them wait ('free'), so a heavy run can start beside a speed measurement 5 s later and give a false slow figure |
| Finished scripted walk, desktop | either: PC if places are free now, else GitHub Windows | one place a browser | same pictures as the PC; GitHub costs about 1 min 45 s to 2 min 40 s more than the PC's 3 min |
| Scripted walk still being written or fixed; phone (WebKit) walk; any walk judging words on Linux | PC only | one place a browser | must be committed to send; WebKit untested; Linux font wrong |
| Live walk, N walkers | PC only | N places, by a lease the walkers keep alive | each step is decided on this PC; a walker is idle most of the time while its helper thinks, so it is the lightest browser there is, yet it holds everything today |
| Astra / Codex read | PC | nothing | network-bound. An Astra BUILD (Model B) runs the same commands with no hooks, so the booking must sit inside the commands, not the guard |
| The GitHub send | GitHub | nothing on the PC; one of 2 "send" places in the shared record | the account's machines are shared with every chat's pull-request checks, which gate merges |

## 2. How chats stay in step with no coordinator and no messages
One shared record on disk, outside every checkout (as the lock folder is now), read and written only by one script. No chat judges anything; the script answers.
- Record: one ticket file per request (who, chat, branch, kind, places wanted, port given, expected length, process id, last sign of life), plus a history file of every finished hold (kind, script, real length). Changes are made under the existing make-a-folder trick, held for milliseconds only.
- Places: 8 to start (the only figure measured clean). Exclusive = all 8. So it is one mechanism, not two locks.
- Fair order: first come, first served by ticket time. Two exceptions, computed by the script: builds pass anything but an exclusive run; a heavy run that would wait is told to use GitHub instead of queueing (all heavy runs are GitHub-able), so a big request never sits at the head blocking small ones. This also ends today's unfairness: a chat polling by hand "every few minutes" always loses to one in the script's 30 s loop.
- Expected finish: never the holder's guess. The script uses the median of the last five real lengths of the same kind and script from the history file; a class default when there is none (live walk: walkers × step budget). A holder past its estimate is shown as "overdue" and counted as unknown.
- A waiter re-deciding: one blocking command returns one of three words: GRANTED (the command starts at once under the ticket), GO-GITHUB (expected wait over about 2.5 min or unknown, and the work is GitHub-able), or WAIT (PC-only work; it re-checks each time a ticket closes). The cut-off is one number in the script, corrected from the history of both routes.
- Dead or idle holder: a command run through the script is tied to its process (the existing holder-pid check: freed at once). A live walk has no single process, so its lease is kept alive by the walkers' driver on every press; 10–15 min with no press and the places return by themselves (today: 2 hours, and a chat stopped by its allowance or waiting on the owner blocks the PC that long). The driver refuses to press without a live ticket, so a chat that wakes late re-books rather than running unbooked.
- Ports come with the place. tf-walk-c-lib.mjs hard-codes port 4196: once two chats may walk at once, the second either fails to serve or, worse, drives the first chat's build and reports a clean walk of the wrong code (the known stale-port trap). A script with a fixed port is exclusive-only until it takes its port from the ticket.
- Enforcement in the tools, not memory: the browser-test and unit-test start-up files and the walk driver's launch check for a ticket and refuse without one. That covers Codex (no hooks) and replaces the guard's fragile reading of command words; the guard stays as a pointer.
- Overload made visible: the walk driver runs a 100 ms tick and logs the worst lateness beside each picture; a group over a threshold is marked suspect and re-run. Fixed waits make overload silent today; this is the only way a wrong-because-early picture is caught, and it measures every future walk for free.
- Messages: none for the PC. A note for a chat (e.g. "your lease lapsed, places returned") is written in the record and printed by that chat's next script or guard call, which arrives on its next tool call, sooner than a message. Messages stay for what they are for today: two branches changing the same file (D302).

## 3. Verdict on the two-stage idea
- GitHub overflow now: KEEP, with four changes. (a) Each send on its own throwaway branch (never a shared spare one): the job's concurrency group is per branch, so two chats on one branch queue and a third cancels the waiting one. (b) Refuse a send with uncommitted changes: GitHub would walk older code than the chat thinks. (c) Set the machine's clock zone to his: GitHub keeps UTC, and the trial ran when the two were on different dates (17:03 UTC against about 01:00 next day); the traffic walk did not care, a walk that reads "today" will. (d) The sending branch must carry the multi-script Windows job; a branch that has not brought main in sends the old one and gets Linux fonts. Also cap sends at 2 at once until M4.
- The 45-minute overlap trial: REPLACE. Timings cannot show overload (fixed waits) and overlapping live walks have no baseline to compare with, so 45 minutes of real overlapping work proves nothing either way. Three short comparisons against tonight's baseline logs do (section 4).
- Heavy-exclusive plus counted places, about 8, builds waiting only on heavy: KEEP, with the changes above: speed checks must hold exclusive; a one-file browser test counts its workers; ports come with places; the lease replaces the 2-hour rule for live walks; and a bridge for the changeover. The bridge matters: chats on branches with the old script see the old folder absent and start a heavy run beside new-style walks. While any place is held, the new script also holds the old folder, so old chats wait exactly as today; remove it when every open branch has the new script.
- The earlier readers' four conclusions: all hold, with two corrections. "About 2 minutes" is 1 min 45 s quiet to 2 min 40 s busy, and unknown should mean GitHub; "a spare branch with no pull request" must be one branch per send.

## 4. Measurements still needed, and the build order
Measurements (about 20 minutes, one sitting, PC otherwise empty; pass = logs word for word the baseline and pictures differing only in letter-edge fringes):
- M1: the six groups twice at once (12 browsers, one served build). Passes: walk places may rise to 12. Fails: stay at 8.
- M2: the six groups with a build looping beside them. Decides whether a build may run beside a scripted walk (beside a live walk I would allow it now: a false finding is caught by the host reproducing every finding).
- M3: the six groups beside the known-unsteady Leave War grid test repeated at 2 workers. Decides mixing tests and walks.
- M4: one GitHub send while a full pull-request run is going: the wait for machines. Settles the cut-off at busy times.
Not needed: any memory measurement; the 45-minute trial. Phone walks on GitHub: leave on the PC.

Order:
1. Ships first, safe alone (no change to who may run beside whom): this branch's job; a send script (throwaway branch, clean-tree check, Windows, clock zone, wait, download, delete the branch); the expected finish and the history file added to the present lock. Rule: a finished desktop walk goes to GitHub when the lock is held and the expected wait is over 2.5 min or unknown.
2. The lateness tick in the walk driver, and ports from the ticket instead of 4196. Additive.
3. M1–M4.
4. The places record, queue, leases, the in-tool checks and the bridge. A change to a hook and a working guide: two blind readers, and his "merge live".
5. Remove the bridge.

## 5. What the owner decides, and what stays the agents' call
One approval, two parts:
- Finished desktop walk scripts may go to GitHub's Windows machines by themselves when his PC is busy. This changes "walks stay on his PC" (D1797, D3970), so it is his. Free while the project is public; about 37 minutes of allowance a run once private, to be put to him again before then.
- The PC rule changes from one chat at a time to counted places (this overturns D228's "never start alongside"), taking effect only after the short measurements pass, with the results reported to him.
The agents' call: the number of places, the cut-off, what waits on what, the script's design, the measurements and the build order. Nothing routine is asked of him afterwards.

One fact I could not verify and flag as memory only: GitHub's limit on machines running at once per account (I recall 20 on the free plan); M4 answers it in practice.

---

ADDENDUM to my report already delivered (same blind read, no file changed). It answers the owner's two points — "some items don't need a lock" and "you can't max load it or it goes haywire" — and amends sections 1, 2 and 4. Where it differs from the first report, this wins.

## The correction to my first design
My first map let "nothing held" work run uncounted. That is the hole he names: the 8 clean browsers were measured with the PC otherwise alone, so 8 booked places plus three chats' builds, an install and an Astra build's tests is past the measured failure point, and a fixed-wait walk then takes early pictures without any sign. So there are three kinds, not two: needs nothing; counted but never queued behind long work (light); booked (places / exclusive).

## Section 1, amended — the explicit lists
**Needs nothing, never waits, never counted** (hardly any processor, or not on this PC):
- a model's code read (Astra, Fable, Opus — network-bound);
- the GitHub send, waiting on GitHub, downloads;
- docsize, rulecheck, git, reading files;
- a served build or preview sitting idle (it costs only while something drives it).

**Light: no lock, never waits behind a walk or a long run, but counted** (short, yet uses many processors while it lasts):
- a build (4 s, all cores) — also the only real typecheck;
- one unit test file;
- an install;
- an Astra/Codex BUILD's own builds and tests (the same commands).
These pass through a "light lane": at most 2 at once PC-wide to start. A third waits its turn — seconds, since each is short. The only thing they wait behind is an exclusive run.

**Booked** (as in my first map): one-file browser test = places equal to its workers; scripted walk and live walkers = one place a browser; multi-file browser tests, full unit suite, Tracker smoke, speed check = exclusive, and GitHub first.

## Section 2, amended — how total load stays under a safe ceiling
Three layers, each by script, none by a chat's judgement:
1. **Headroom reserved on purpose.** Booked places start at 6, not 8: the measured clean figure (8 browsers, PC alone) minus a reserve for light work and whatever cannot be counted. Exclusive still means everything.
2. **Light work counted, not locked.** The build, test and install commands register themselves in the shared record as they start and leave as they end (inside the commands, so Codex without hooks is counted too). The light lane's width is the cap. While a fixed-wait scripted walk is taking pictures the lane narrows to 1 (to 0 if measurement M2 says so); a live walk does not narrow it, because the host reproduces every finding and a 4-second stall cannot hide a fault.
3. **A measured backstop for what nobody can count** — his own use of the PC, a stray dev server being driven, a tool that bypasses the commands. Before admitting anything, light work included, the script reads the processors for about 3 seconds; above the ceiling nothing new starts. As a sole control a snapshot is unsafe (I said so); on top of bookings it is a sound last check. And the lateness tick in the walk driver catches whatever still gets through: a picture taken while the PC was late is marked suspect and that group is re-run, so "haywire" can no longer be silent.

**The ceiling.** A starting figure of 75% processor use over the 3-second read — between the clean trial (53% background plus six walks) and the known-bad figures (87% average with browser failures at 12 workers; 97–98% in the unit step). It is a placeholder: M5 below sets the real one, together with the lateness threshold.

**What a chat does near the ceiling** — the script answers, in one word:
- light work: WAIT, in turn, re-checked every few seconds; it is short, so the wait is short. It never "runs anyway" — that is exactly the pile-up he describes;
- finished desktop scripted walk, or any heavy run: GO-GITHUB at once;
- PC-only work (live walk, phone walk, a walk still being written): WAIT; a live walk may start with fewer walkers if only some places are free, and add the rest as they free up;
- a walk already running when the ceiling is crossed: carries on; its suspect pictures are re-run.
Two existing settings also assume the PC is alone and must follow the record: a one-file browser test's workers come from the places granted (not 10), and one unit file runs at a small fixed width (not 12).

## Section 4, amended — measurements and order
Add **M5, the ceiling test** (about 15 minutes, with M1–M3): run the six walk groups, then again with light load added a step at a time — one build loop, two, three, then one-file tests on top — until a log differs from the baseline or the lateness tick jumps. Record the processor figure and the worst lateness at the last clean step. The ceiling and the lateness threshold are set one step below that; the light lane's width and the reserve (6 of 8) are confirmed or changed from the same run. Run it once on a normal working day with his usual programs open, since that background is part of the load.

Order, changed in two places:
- Step 2 (was: the lateness tick and ports) now also includes the light commands registering themselves in the record — counting only, no waiting yet. It is additive and safe alone, and it starts collecting how much light work really overlaps.
- Step 4 (the places record) now ships with the light lane, the reserve and the 3-second read, their figures taken from M5 rather than my placeholders.

Section 5 is unchanged: his one approval; the figures (6 places, lane of 2, 75%) stay the agents' call and are reported to him with the measurement.
