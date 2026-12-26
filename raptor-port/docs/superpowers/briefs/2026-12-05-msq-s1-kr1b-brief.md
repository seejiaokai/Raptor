# Section 1 (the guard rail), step KR-1b — the builder's brief, refreshed for chat A285 (5 Dec 26)

**You are a fresh Opus builder** (his D3350: Opus builds from the plans written). Working copy
`C:/Users/User/projects/Raptor/.claude/worktrees/a285-guard`, local branch `claude/msq-s1-guard-6ae5e1` (no upstream),
the batch brought in at its tip 46c9a1d85 (5 Dec 26 — every Admin → Users step U2…U6 and D2826 are in it). Build
**KR-1b**, red first. **Commit nothing, push nothing** — the orchestrator (A285) does. Save your report to
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s1-kr1b-report.md` and give it as your final reply.

**The brief itself is `2026-11-29-msq-s1-kr1b-brief.md` beside this file — read it whole; every rule there stands,**
with these changes:
1. **The folder, the branch and the batch** are as above (its first paragraph's folder, branch and "D2826 MERGE" line are
   replaced by this file's).
2. **A217 no longer holds the Admin → Users files** (section 2 is finished; its branches are in the batch). The off-limits
   list stands all the same: only the guard lines of `ui/UsersPanel.tsx` change. If a file on that list seems to need a
   change, STOP and report. A284 (another chat, `claude/squadron-switch-filter-clear-ac3ae1`) is changing
   `ui/InputsPage.tsx`, `ui/QualsPage.tsx`, `ui/LogicPage.tsx`, `leavewar/ui/BalancesPage.tsx`, `ui/Shell.tsx` and a new
   `ui/squadronchange.ts` — touch none of them.
3. **UsersPanel.tsx has changed a great deal since 29 Nov** (U3–U6). Read the file as it is now; the names the old brief
   gives (`useRowReports`, `pressPaths`, `closeRow`, `closeGive`, `shutAdd`, `useGuardWork`, `giveDiffers`,
   `addFormDiffers`) are to be found again — if one is gone or renamed, say so in the report and use what now does that
   job; if the silent no-argument close no longer exists for one of the four, STOP and report.
4. **The 58 failing-first door tests** (`src/ui/msq-guard-drops.test.tsx`) are marked expected-to-fail (`it.fails`)
   until KR-3/KR-4 turn them back (A285, 5 Dec 26, so the batch's run stays green): they must still all fail. Report
   their count of expected failures before and after — it must not change.
5. **His D3349 (5 Dec 26)** adds a question ("Discard what you typed?") in front of the closing for a form with two or
   more boxes filled — **not this step's**: build nothing of it (the KR plan §16, G1-1 … G1-5, after KR-4). KR-1b's
   closers stay silent and write nothing, as the old brief says.
6. **The checks lock:** `node scripts/gatelock.mjs status`; if free, `node scripts/gatelock.mjs exec
   "claude/msq-s1-guard-6ae5e1 — KR-1b build" -- npm run build`. Held: NOT RUN, never a wait in a loop. The test runs
   the old brief names need no lock. A background command must `cd` into this working copy's `raptor-port` by its full
   path first.
7. **Seen failing:** the patch method (`git diff > file`, `git checkout --` the sources, run, `git apply`) — never
   `git stash` (shared with every other chat's folder).

Finish with the executor footer (Status / Changes / Checks / Open items / Readings) and, for the walk's scenario
designers, what only a browser can show.
