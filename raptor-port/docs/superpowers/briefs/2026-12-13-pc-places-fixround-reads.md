# [PC-PLACES] step 1, fix round 1 — the blind reads (chat 381, 13 Dec 26)

Astra (GPT-6.3 Astra) built the round (the Model B trial); a fresh Opus read its code, blind. The guide change (written by Opus, adjusted once by a fresh Fable, D3473) was read by Astra and a fresh Opus, each blind to the other. The briefs and every report, kept whole. The fix list built from them is in `HANDOFF.md` (chat 381's block) and the [PC-PLACES] backlog item.

## The code read

### Its brief

You are a fresh, blind reader of a fix round another model wrote. Read only: change no file, run no command that
changes anything, take no lock, push nothing, start no GitHub run. Tests you may run, from `raptor-port/`:
`node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs` and
`npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`.
Do not read `HANDOFF.md`, anything under `D:/raptor-work/381/` other than this brief, or any other reader's or the
builder's report.

Repo: C:\Users\User\projects\Raptor\.claude\worktrees\al-traffic-lines-bug-check-ec060e, branch
`claude/walk-trial-2-376`. The fix round: `git diff 0bf9ebcd2 HEAD -- raptor-port/scripts .github raptor-port/src`
(the same diff's document changes are read by others — leave them).

## What it answers
Step 1 of [PC-PLACES] built a send command (`raptor-port/scripts/ci/walk-send.mjs`) that takes a finished desktop
walk script to GitHub's Windows machines when his PC is busy (his D3993: when the PC will not be free within about
2½ minutes, or the wait cannot be known), and gave the PC's checks lock (`raptor-port/scripts/gatelock.mjs`) an
expected finish: each hold may name a kind, a release records how long that kind took, the expected end is the
median of that kind's last five. Two earlier blind reads found faults; their reports are kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-step1-reads.md`. The fix list answers 14 of them:
(1) refuse a listed script not in the commit sent, and untracked files under `raptor-port/scripts/` and
`raptor-port/src/`; (2) record a hold's length only when its run ended well (exec exit 0, the gate set all green,
never the signal path or a port refusal; a hand `release` records unless `--failed`), the whole command line as the
kind, no 120-character cut; (3) strip U+2028, U+2029, U+0085 as well as line breaks from the kind and the who;
(4) release: owner read and checked, folder removed, THEN the history appended — never widening the race;
(5) only a started, not-skipped Windows walk job counts as picked up; (6) the cancel's result checked, the run
cancelled in `finally` if the wait broke, poll reads retried 3 times, one deadline for the run appearing and a walk
machine starting; (7) a green run whose download failed exits 1; (8) a random suffix on the spare branch, created
only if absent, the run matched by its commit, the branch deleted only while it points at that commit; (9) "PC soon
free" waits and looks again: free → walk on the PC; holder changed, overdue or past the cut-off → send;
(10) refuse phone sizes (an args word P, phone, webkit); (11) refuse an `--out` folder that exists and is not empty;
(12) HP_SHOTS and HP_URL passed to the walk in both workflow jobs; (13) exec/take: the who is the first word that is
not an option; (14) a stale D3970 comment, and the sends counted from 100 runs.

## What matters most
The lock is used by every chat on his PC and by the push guard (`.claude/hooks/push-guard.mjs` reads the owner file).
Anything that could break an existing lock holder, the guard, a waiting chat, or an older copy of `gatelock.mjs` on
another branch sharing the same lock and history file matters most. Then: a send that leaves a run going on GitHub
while telling the chat to walk on the PC (a walk run twice), a send that returns another send's pictures, or a
success claimed without the pictures.

## Asked of you
1. Is each of the 14 fixes right and complete? For each: the fix answers its finding fully, or what is left.
2. What did the fixes break beside them? A fix is new code: look at the paths around each change (the twin path — take
   and exec, run and exec, the signal path and the normal one, a hand release and a run's release).
3. Is a test there for each fix that would have failed before it? Name any fix with no such test.
4. What is MISSING — a case none of the tests covers that a real chat would hit.
For each finding: a concrete failure (inputs/state → what goes wrong), its cause, its fix, and the failing test you
would add. Rank them. Then a short tidiness note — three questions of the changed lines (anything repeated, unclear,
or bigger than it needs to be) — filed, not fixed.

Not a finding: a problem that lives only in data already stored while the code is correct going forward (the
project's D56) — an old history file's lines need no rewriting.

Return everything in your final message.
</content>
</invoke>

### The fresh Opus

BLIND READ: [PC-PLACES] step 1's fix round (commit 26674c7ee on claude/walk-trial-2-376; files read as they now stand)

I changed no file, took no lock and pushed nothing. As the brief allows, I also read the two earlier reads' reports in `raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-step1-reads.md`.

**Tests, from raptor-port/:**
- `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs`: 48 of 48 passed.
- `npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`: 32 of 32 passed.

**Did the new tests fail before the fixes?**
- **walk-send:** I tried running the new test file against the old code in a scratch copy. It could not load at all: `nextRoute` and `probes-gate.mjs` are missing there. So I could not check each test on its own.
- **gatelock:** I checked by reading the old code. Every new gatelock-expect test would have failed against it. For the separator test that holds for U+2028, U+2029 and U+0085; `\r` and `\n` were already stripped.

**Compatibility, which matters most.** The owner file keeps exactly the same lines. The push guard reads only the first line plus anchored `^holder-pid:` and `^child-pid:` lines, so nothing there breaks. On every remote branch, including `main`, the only copy of gatelock that writes a history is this branch's own fixed one. Older copies write no kind and record nothing, so they cannot pollute the "successful holds only" history. Nothing outside gatelock imports `release` or `releaseIfMine` (I grepped), so the changed signatures break no caller.

## 1. The 14 fixes, one by one

1. **Uncommitted or untracked files: right.**
   - Each listed script is checked in the exact commit sent (`git cat-file -e <commit>:raptor-port/<script>`).
   - Untracked files under scripts/ and src/ are refused (`ls-files --others --exclude-standard`, run from raptor-port).
   - Residue: anything the walk needs outside the commit or outside GitHub's sparse checkout is not seen (see M4).
2. **Recording only good holds: right for exec, run, the signal path and a port refusal; one gap.**
   - exec records only on exit 0. `runAll` records only when every gate passed. The signal path passes `false`. A port refusal leaves `code = 1`. The whole command is kept as the kind.
   - Gap (F3): a hand `release` of a lock that `run` or `exec` took still records. The only time a chat does that is after the run was stopped.
3. **Line separators: right.** U+2028, U+2029, U+0085, `\r` and `\n` are stripped from both the who and the kind.
4. **Release order: right as the fix list words it.** The owner is read and checked, the folder removed, then the history appended from the owner text captured earlier. A history write that fails no longer blocks the release.
   - The read-then-remove race that was there before is narrowed but not closed. Astra's rename-aside-and-verify was not done. That is low and pre-existing.
   - This fix also adds a session check on the hand release (see F5).
5. **Picked up: right.** Only a job named `walk (windows) …` counts, with a start time, in progress or completed, not skipped, and started by the deadline. The job name matches walk-trial.yml.
6. **Cancel and retries: right for every path after the run is identified.**
   - Poll reads are retried 3 times. The cancel is confirmed by reading the run back. `finally` cancels when the wait broke. One deadline covers both the run appearing and a machine starting.
   - Gap (F2): failures before the run is identified (dispatch, or discovery after 3 failed reads).
   - Gap (F4): the confirmation window is about 10 s.
7. **Green run, failed download: right.** It exits 1. jobs.json and the times are written first. "pictures in" is not printed.
8. **Spare branch: right.**
   - 12 random hex characters on the name.
   - It is created only if absent: `--force-with-lease=<ref>:` with an empty expected value, plus a check that the push output says a new ref (`*`).
   - The run is matched by branch and commit.
   - The branch is deleted under `--force-with-lease=<ref>:<commit>`.
9. **"PC soon free": right.** It looks again every 10 s, never past 150 s from its own start. Free or breakable means walk on the PC (exit 5). A different first line, a different `started`, overdue, or past the cut-off means send. `status --json` now gives `started`.
10. **Phone sizes: incomplete (F1).** It refuses only the exact words P, phone and webkit. Common phone and both-size words get through.
11. **Non-empty `--out`: right**, for one send at a time (M3).
12. **HP_SHOTS and HP_URL: right in both jobs.** Linux sets `$PWD/$W_PICTURES` (working folder raptor-port); Windows uses `Join-Path`. lib.mjs reads both, and the host check accepts `localhost`. **No test** (section 3).
13. **The who: right.** It is the first word in front of `--` that does not start with `--` and is not `--kind`'s value. `exec --kind k -- cmd` with no who now gets the usage message (exit 2) instead of taking "--kind" as the who.
14. **Stale comment and 100 runs: right.** The walk-trial.mjs header no longer cites D3970. The run list uses `--limit 100`, with a test.

## 2. Findings, ranked (failure → cause → fix → the failing test I would add)

**F1 (medium-low): a phone or both-size walk can still be sent.**
- **Failure:** `--args both` on a script whose "both" walks desk then phone (for example `which === 'both' ? ['desk','phone']`). Or `--args d` / `--args ""` on a traffic script: tf-walk-c-lib opens WebKit for anything but exactly `'D'`. Or `iphone` / `M` (26 scripts use `'M'`). Each passes `sendForm`.
- **What goes wrong:** the Windows job installs only Chromium, so the phone part fails. It runs red for minutes on a Windows machine and takes one of the two send places. It ends exit 1 with only the desk pictures. No false success is claimed, but D3993's "phone walks stay on the PC" is broken in fact.
- **Cause:** a deny-list of three words at walk-send.mjs line 92. The test even asserts that `''` passes.
- **Fix:** widen the refusal to `both|iphone|ios|mobile|m|tablet`, and refuse empty args for scripts whose size defaults to a phone. Better: an allow-list — require an explicit desktop word (`D|desk|desktop|pc|chromium`) unless `--anyway`.
- **Test:** `sendForm({scripts, args}, disk).why` is non-empty for each of `both`, `iphone`, `M`, `d` and `''` on a tf-walk-c script.

**F2 (medium-low): a failure before the run is identified gives no "may still be going" warning and cancels nothing — the walk can run twice.**
- **Failure:** `gh workflow run` is accepted, then all three discovery reads fail (a network blip or rate limit). Or the dispatch command returns non-zero after GitHub accepted the request.
- **What goes wrong:** `remote` is still unset, so `finally` cancels nothing. The spare branch is deleted. The error goes up as "walk-send: finding the run failed: …", exit 1. The doc's "read the run's page" has no page or branch to read. The chat may walk on the PC while GitHub walks too, holding a Windows machine and one of the two send places.
- **Cause:** the cancel and warning code only covers the time after `remote` is set.
- **Fix:** once the dispatch has been attempted, catch any error, try one more discovery, cancel a run if one is found, and otherwise log "The remote run may still be going. Check GitHub for <branch>" before rethrowing.
- **Test:** `fixture(t, { fault: 'list', failures: Infinity })`, then assert the lines match `/may still be going/` and contain the branch. Today it rejects with only "read failed".

**F3 (low): a hand release of a stopped run or exec records it as a successful hold.**
- **Failure:** `gatelock.mjs run` is killed with a hard kill (a tool timeout on Windows), so no signal handler runs. The chat follows gates-and-deploy.md item (3), "release it yourself at once (`gatelock.mjs release`)", which has no `--failed`. The history gets `{kind:'the full gate set', ms:<minutes of a cut-short run>}`.
- **What goes wrong:** the median shrinks, and walk-send may wait up to 2½ minutes for a long run instead of sending at once. The harm stops at the cut-off.
- **Cause:** `release()` with no pid records whenever `record` is true, whoever took the lock.
- **Fix:** when `pid == null` and the owner has a `holder-pid:` line, never record. A run's own process records; a hand release of it means the run was stopped. The doc line should also say `--failed`.
- **Test:** `tryTake('a — x', lock, 999999999, 'k')`, then CLI `release`. Expect the lock gone and the history empty.

**F4 (low): the cancel is given only about 10 s to confirm.**
- **Failure:** a Windows job starts just after the deadline, so walk-send cancels it. Cancelling an in-progress job often takes 10–30 s. `cancel()` reads 6 times about 2 s apart, prints "Could not confirm the stop" and exits 1 where 4 (walk on the PC) was right. The chat is left checking GitHub by hand.
- **Fix:** confirm for about 60–90 s.
- **Test:** a fixture whose `view` returns `in_progress` 10 times after the cancel, then `completed/cancelled`. Expect 4; today it is 1.

**F5 (low): the hand `release` now behaves differently in three ways.**
- **(a) No lock at all:** it now prints "no matching owner — not released" with exit 1. Before, it printed "released" with exit 0. A `release && …` chain stops, and the message is misleading.
- **(b) A lock folder with no owner.txt** (a crash between `mkdir` and the write) can no longer be cleared by `release`. It waits 2 h, or someone deletes it by hand.
- **(c) A successor chat** (a handoff or the account rota) cannot release its predecessor's hand-taken lock. That is arguably the intended safety, but shipping-steps merge step 4 still says "release deletes the folder whoever holds it", and gates-and-deploy (3) still says a plain `release`. Those documents are others' to read.
- **Fix:** an absent folder prints "no lock to release" with exit 0. A refusal names the holder's first line and how to clear the lock when its run is surely over.
- **Test:** CLI `release` on a fresh path gives status 0 and the message /no lock/.

**F6 (low, pre-existing, narrowed):** the race between reading the owner and removing the folder remains. A stale-lock waiter could break and retake in that instant. The fix list's wording ("never widening") is met. Astra's rename-aside-and-verify would close it.

## 3. Fixes with no test that would have failed before them

- **Fix 12 (HP_SHOTS / HP_URL):** no test. Add a walk-trial.test.mjs check that both the Linux "Walk" step and the Windows "Serve and walk" step set both values from W_PICTURES and W_PORT. Or a fixture walk using lib.mjs on a non-default port and pictures folder.
- **Fix 2:**
  - the signal path's "never record" is untested (e.g. spawn `exec … -- node -e "setTimeout(()=>{},1e5)"`, send SIGINT where the platform allows, expect an empty history);
  - `runAll`'s all-green versus failing-gate rule is untested;
  - the hand release recording by default is only covered by the older in-process test.
- **Fix 8:** "deleted only while it points at that commit" is checked only as the shape of the arguments, not as behaviour. That is acceptable.
- **Fix 10:** tested only against the three refused words. The cases in F1 are untested.
- **Fix 14's comment** needs no test.

## 4. Missing cases a real chat would hit

- **M1 = F2:** a failure before the run is identified.
- **M2 = F1:** phone and both-size words.
- **M3 — two sends with the same `--out`:** two sends started together with the same `--out` both pass the emptiness check. It runs minutes before the download, and the folder is not created until then. Their pictures mix.
  - Fix: claim the folder at check time (a `mkdirSync` without recursive that fails if it exists, or a marker file).
  - Test: two `main()` calls with one `out`, interleaved; expect the second to be refused.
- **M4 — files the walk needs that GitHub's copy does not have:** a walk script that needs files outside the commit or outside GitHub's checkout passes every check on the PC and fails on GitHub. Examples: lib.mjs's `HP_STATE` saved world, whose default path is in the PC's scratchpad; anything under `docs/handpass/` or `docs/img/`, which the sparse checkout leaves out.
  - Fix: refuse when HP_STATE is set, or when a listed script or a helper it imports uses `state:` or those folders.
  - This belongs to step 1's design rather than this round.
- **M5:** the route is decided (up to 2½ minutes of waiting) before the cheap refusals (untracked files, a used `--out`, phone words). A chat can wait, then be refused. Minor — reorder.

## Tidiness note (filed, not fixed)

- **Repeated:**
  - `activeSends(runs)` is still worked out twice (walk-send lines 163–164).
  - `releaseIfMine` is now only `release` with its arguments reordered.
  - `oneLine` is rebuilt on every `tryTake`.
  - `s.owner.split('\n')[0]` still appears many times.
- **Unclear:**
  - positional booleans (`release(LOCK, !failed)`, `releaseIfMine(LOCK, pid, code === 0)`);
  - "when both copies know it" in the release comment means the owner's session and the caller's;
  - the phone regex sits inside `sendForm`, with no note of which scripts' words it covers;
  - the test fixture works out each fake command's action as `args[0]==='api' ? 'jobs' : args[1]`, which is fragile.
- **Bigger than needed:**
  - walk-send `main` is still one function of about 165 lines (route, checks, push, dispatch, wait, cancel, collect, clean-up), with a 60-line fake of git and gh in the test;
  - the whole command line is now the kind, so the history file grows without limit (long playwright file lists, env-prefixed commands that never match each other) and is read whole on every `status`.

Not a finding (D56): none — every point above concerns new data or behaviour going forward.

## The guide read

### Its brief

You are a blind reader of a working-guide change. Read only: change no file, run no command that changes anything.
Do not read `HANDOFF.md`, anything under `D:/raptor-work/381/` other than this brief, or any other reader's report.

Repo: C:\Users\User\projects\Raptor\.claude\worktrees\al-traffic-lines-bug-check-ec060e, branch
`claude/walk-trial-2-376`. The change: two commits, read together —
`git show 537168125 b92a54268 -- .claude raptor-port/docs` (the second carries a fresh Fable's adjustments of the
first's lines). Files: `.claude/rules/shipping.md` (the checks-lock bullet),
`.claude/rules/decisions/how-we-work.md` (the D3994 line), `raptor-port/docs/how-we-work-when-needed.md` (the
[CHECKS-ON-GITHUB] and [PC-PLACES] lines), `raptor-port/docs/shipping-steps.md` §The checks (the lock bullet and the
new send-command bullet), `.claude/decisions-full/how-we-work.md` (D228's NARROWED mark).

Why: two earlier blind reads of step 1 found these guide faults, kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-step1-reads.md` (the B and C parts of each report): no
guide said how to send a walk (its command, exits, running it in the background, naming the kind when taking the lock
by hand); "if the wait passes" read as waiting 2½ minutes first; D3500's machine-minutes clause dropped from the page;
"never held" missing "or counted"; "one test file" too broad; D228's mark not naming D3993. One proposed fix was NOT
made: dropping D3994 from shipping.md's parallel-chats citation (the project's document check requires a line stating
D228 to cite D3994, which narrows it).

The rulings, in full: `grep -h '^| D3993 |\|^| D3994 |\|^| D228 |\|^| D3500 |' .claude/decisions-full/how-we-work.md`
(the shell's grep — the Grep tool hides a long row). What the send command and the lock really do: the head comment of
`raptor-port/scripts/ci/walk-send.mjs` and the usage line of `raptor-port/scripts/gatelock.mjs`.

## The narrow brief
For each change: does it say what its ruling (or the finding it answers) meant — no more, no less; does it contradict
another guide or a ruling; does it drop a safeguard; does it add bulk. Is every fact in the steps true of the command?
Rank each finding, with its place and the wording you would use. This is a read of documents only.

Return everything in your final message.
</content>
</invoke>

### Astra

## Blind guide review — chat 381

**Verdict — revise before approval.** I found two medium and three low issues across the two changes. The earlier wording corrections otherwise hold.

### Medium

**1. The checks — returning a walk to the PC**

The instructions for outcomes 3, 4 and 5 can send a walk back to the PC without first securing the lock. The command never takes that lock. Another chat could still be running a check, or could have taken the lock since it was checked.

**Suggested wording**

> Before starting any walk on the PC, follow the lock rules above. A send never reserves the PC. For a walk split across several groups, take the lock first, even when the command reported the PC free.

**2. The checks — starting the send in the background**

The example relies on already being in the correct folder. A background command starts in the chat’s original folder. Following the example literally can therefore fail before the send starts.

**Suggested wording**

> Run in the background. Inside that command, first move to this working copy’s app folder using its full path. Commit every change first and choose a new or empty destination for the pictures.

Prefix the existing command with the full-path folder change. The empty-folder requirement also prevents a refusal when repeating a walk.

### Low

**3. The checks — deciding when to send**

The command also sends when the lock changes hands during a short wait, even if the new holder expects to finish soon. It stops waiting after 2½ minutes in total. Neither condition appears in the new instructions.

**Suggested wording**

> If the expected wait is within 2½ minutes, check again every 10 seconds. Send if the wait is longer, unknown or overdue, if the lock changes hands, or if 2½ minutes have passed and the PC is still busy.

**4. Booked places — one browser-test file**

The new wording says that one browser-test file books one place. The approved plan assigns a place for each browser running that file. A file using several browsers could therefore be counted too lightly.

**Suggested wording**

> One unit test file is a light job. A single browser-test file books one place for each browser it runs, as set out in the approved plan.

**5. The checks — failed and interrupted runs**

The new instructions correctly distinguish a successful release from a failed one. The following existing bullet still says that stopping a full run leaves its lock behind and requires immediate manual release. The command handles an ordinary interruption itself. A forced stop can leave the checks running.

**Suggested wording**

> After stopping a run, check whether its work has ended and whether you still hold the lock. If both are true, release it as failed. Never release another chat’s lock.

### Changes that pass

| Change | Assessment |
|---|---|
| Expected wait exceeding about 2½ minutes, or unknown | Correct. It removes the suggestion that every walk must wait first. |
| Work needing nothing is never held or counted | Correctly restores D3994. |
| Measuring and reporting private-project machine minutes | Correctly restores D3500. |
| Naming the kind of run and excluding failed runs from its timing history | Correct. |
| D228’s description of the current GitHub exception | Correctly names D3993 and preserves the later change to booked places. |
| Retaining D3994 beside the parallel-chat rule | Correct. The document check requires the narrowing ruling there. |
| Send outcomes 0–5 | Their meanings match the ordinary send command. The local lock safeguard in finding 1 still needs stating. |

**Bulk:** The additional instructions earn their place. I would keep the operational detail in the shipping steps and leave the short guides short.

**Scope:** Read-only document review. I checked the rulings, approved plan, both changes and the command behaviour. I ran no tests or walks, changed no files and read no other reviewer’s report.

**Rulings:** none this session.

### The fresh Opus

Blind read of the [PC-PLACES] step 1 fix round (commits 537168125 and b92a54268, read together). This was a read of documents only. I changed no file. I did not open HANDOFF.md or any other reader's report.

**Overall:** the round fixes all six faults it set out to fix:
- the steps now give the send command, its exits, running it in the background, and `--kind` on `take`;
- "if the wait passes" is now "the expected wait is over";
- D3500's machine-minutes clause is back;
- the D3994 line now says "never held or counted";
- "one test file" is narrowed to "one unit test file";
- D228's mark now names D3993.

I checked every fact in the steps against the code of `walk-send.mjs` and `gatelock.mjs`, and each one is true:
- 10-second rechecks, a 2½-minute cut-off, a 2-minute pickup, at most 2 sends, a 40-minute limit;
- exits 5, 4, 3, 0, 1 and 2;
- `--failed` skips the measurement, and deleting the folder by hand records nothing;
- a kind with no history gives an unknown end, and an unknown end goes to GitHub;
- a command killed in the foreground leaves its run and spare branch behind, because the clean-up step never runs.

No safeguard is dropped and nothing contradicts a ruling outright. Two medium findings are about how the steps join up, not about whether any fact is true.

## MEDIUM

**M1. Following the steps in order traps the chat inside `take`, and two exits say "walk on the PC" without saying to take the lock first.**
- Place: `raptor-port/docs/shipping-steps.md` §The checks, the lock bullet and the new send bullet.
- The problem: the lock bullet says to take the lock before a fanned-out walk with `gatelock.mjs take …`. But `take` waits for as long as the lock is held (it checks every 30 s and never gives up). A chat with a finished desktop walk that follows the order literally sits inside `take` and never reaches the send command. Also, exit 5 ("the PC is free — walk it there now") and exit 4 ("walk it on the PC") say nothing about the lock. A fanned-out walk still needs it, and with exit 4 the lock may still be held.
- Wording I would use, added to the send bullet: "Run it before `take` — `take` waits for as long as the lock is held. … Its exit: 5 the PC is free — take the lock (a fanned-out walk) and walk it there now; 4 … — walk it on the PC, taking the lock as above (wait if it is still held); …"

**M2. A single finished walk script with the lock held: run it on the PC beside the lock, or send it?**
- Place: `.claude/rules/shipping.md`, the checks-lock bullet, and the steps' no-lock bullet.
- The problem: both say "one walk script on a build already served needs none". So the "Held: wait … a finished desktop walk script goes by itself to GitHub" clause seems to cover only walks that need the lock, i.e. fanned-out ones. A strict reader would run a single finished script on the PC beside a held lock.
- On the other side:
  - D3993 says send "when his PC will not be free".
  - The send command sends whenever the lock is held, however many scripts.
  - D3994's trial exists because walk pictures under load are not yet trusted.
- This gap was there before this round; the round reworded the clause without closing it.
- Wording I would use (if the host reads D3993 as covering single scripts) in shipping.md: "…one unit test file, a typecheck or one walk script on a build already served needs none — but a finished desktop walk script, one or several, finding the lock held goes by the steps' send command (D3993)." The same at the steps' no-lock bullet. If the host reads it the other way, the send bullet's heading should say "a fanned-out finished desktop walk".

## LOW

**L1. "it" now points at the wrong thing.**
- Place: shipping.md, end of the lock bullet: "a stale lock: the steps (D228); booked places replace it once [PC-PLACES] is live (D3994)."
- The fresh Fable's change from "this lock" to "it" makes "it" read as "a stale lock".
- Wording: "booked places replace the checks lock once [PC-PLACES] is live (D3994)."

**L2. "Finished" and "failed" overlap, and the code means "passed".**
- Place: steps, the lock bullet: "`release` after a run that finished, `release --failed` after one that failed or stopped early", and "a kind not yet run to its end".
- A run with failing tests both finished and failed. The code records only successful holds (`run` records when it passed, `exec` when its exit code is 0, and the expected end is the median of the last five successful holds).
- Wording: "`release` after a run that passed, `release --failed` after one that failed or stopped early …"; "with no kind, or a kind with no passed run yet, it is unknown".

**L3. `exec` also takes `--kind`, and the steps do not say so.**
- Place: steps, the `exec` bullet.
- Its usage line has `--kind <k>`; without it the command itself becomes its kind. A chat that uses `exec` for a walk may give each run a slightly different command, so the end stays unknown and every walk is sent.
- Wording to add: "`exec` takes `--kind` too; without it the command itself is its kind."

**L4. D3993's effect on D228 is in the mark's words only.**
- Place: `.claude/decisions-full/how-we-work.md`, D228's mark, and D3993's row.
- D228's mark now names D3993, but only in prose. The document check's pattern registers only "NARROWED … BY D3994". D3993's own row never says it narrows D228. Its "where it lives" cell does not list `.claude/rules/shipping.md` §The checks or `shipping-steps.md` §The checks, although both now state it.
- Suggestion: add to D3993's row "narrows D228: a finished desktop walk script does not wait for the lock past about 2½ minutes", and add those two homes to its list. Whether D228 also needs its own "NARROWED 13 Dec 26 BY D3993" mark is the host's call, against how the check pairs marks.

**L5. The restored [CHECKS-ON-GITHUB] clause is the agent's reading but is not marked as one.**
- Place: `raptor-port/docs/how-we-work-when-needed.md`.
- In D3500's row this clause sits under "Readings, the agent's". The same line marks D3993's readings as "told to him", but states this one as a plain rule. "For every check moved to GitHub" is also a small sharpening of D3500's general wording. It is faithful in effect, though.
- Wording: "…; the agent's reading, told to him: the machine-minutes a private project would count, for every check moved to GitHub, are measured and told him before it goes private [D3500]."

**L6. The new reading in the [PC-PLACES] line is not in D3994's row.**
- Place: how-we-work-when-needed.md: "(a browser-test file books a place, the agent's reading)".
- D3994's full row still lists the light jobs as "one test file", so the page and the row now disagree. The reading itself is sound and fits today's lock rule, under which a browser-test file builds and waits.
- Suggestion: add the same reading to D3994's row, or list it to be told to him with the trial's figures.

**L7. Small gaps in the send bullet (true, but incomplete).**
- The command also sends if the lock's holder changes, or if the PC is still not free 2½ minutes after its first look.
- Exit 0 is also a successful `--dry-run`.
- Exit 2 also covers a refused form (a phone walk, a bad script or pictures folder).
- Optional words: "…it sends — and also if the holder changes or the PC is still busy 2½ minutes after its first look."

**L8. Bulk and layout.**
- The steps' lock bullet and the new send bullet add about 15 lines; each line is needed, because these are the facts the earlier reads found missing.
- The send bullet's last line ("…2 a wrong command. Not for a walk still being written…") and shipping.md's reflowed line run past the files' usual wrap width. Re-wrapping them would make the next diff easier to read.

## Not findings (checked)
- shipping.md's "if the expected wait is over about 2½ minutes or unknown" says what D3993 means ("will not be free within about 2½ minutes or the wait cannot be known"). An overdue holder counts as unknown in the code and in the status text.
- The D3994 line ("never held or counted") and the [PC-PLACES] line's "one unit test file" match D3994 and its readings. The figures are the agents' call.
- D228's mark now states correctly that, until booked places go live, the lock stands except that a finished desktop walk goes to GitHub rather than waiting.
- Not dropping D3994 from shipping.md's parallel-chats citation is fine: D3994 does narrow D228.
- The send bullet's limits match D3993 and its readings: not for a walk being written or fixed, a live walk or a phone walk; Windows only, which the command forces.

## The narrow read of fix rounds 2 and 3 (commit 887d50b1f)

### Its brief

You are a fresh, blind reader of a fix another model wrote ("a fix is new code": is each fix right and complete, and
what did it break beside it). Read only: change no file, take no lock, push nothing, start no GitHub run. Do not read
`HANDOFF.md`, anything under `D:/raptor-work/381/` other than this brief, or any builder's report. Tests you may run,
from `raptor-port/`: `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs` and
`npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`.

Repo: C:\Users\User\projects\Raptor\.claude\worktrees\al-traffic-lines-bug-check-ec060e, branch
`claude/walk-trial-2-376`. The fix: the commit whose title starts "Chat 381: [PC-PLACES] fix rounds 2 and 3"
(`git log --oneline -3`, then `git show <id>`); the files as they now stand.

The findings it answers are the code read's, in `raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`,
section "The code read" → "The fresh Opus": F1 (phone and both-size words — now the args must hold a desktop word, `D`
exactly or `desk`/`desktop` in any case, and no phone or both-size word; an explicitly empty args refused), F2 (a
failure before the run is identified — one more look, a cancel if found, else a "may still be going" line), F3 (a hand
release of a run's or exec's lock records nothing), F4 (the stop confirmed for about 90 s), F5 (the hand release:
the session check taken out; no lock → exit 0; a folder with no owner file removed), M3 (the `--out` folder claimed by
an exclusive marker before the wait, and given back on every exit where nothing was dispatched), M5 (the local
refusals before the route's wait), the cheap part of M4 (`HP_STATE` set → refused), and the missing test of fix 12
(both walk jobs pass `HP_SHOTS` and `HP_URL`). Also: no project address typed into the code.

The lock (`raptor-port/scripts/gatelock.mjs`) is used by every chat on his PC and by the push guard
(`.claude/hooks/push-guard.mjs` reads its owner file): anything that could break a lock holder, the guard, a waiting
chat or the merge lock (the same script with `RAPTOR_GATE_LOCK` set) matters most. Then a send that leaves a run going
while telling the chat to walk on the PC, or that refuses a walk it should send.

Asked of you: is each fix right and complete; what did it break beside it (the twin paths — run and exec, the signal
path, a hand release and a run's release, each exit of the send command); a test that would have failed before each
fix. For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding:
a problem living only in data already stored while the code is correct going forward (D56).

Return everything in your final message.
</content>
</invoke>

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix rounds 2 and 3 (commit 887d50b1f on claude/walk-trial-2-376; files read as they now stand)

I changed no file, took no real lock and pushed nothing. For one probe I used a throwaway lock folder in my scratchpad, with RAPTOR_GATE_LOCK pointed at it the way the tests do; I deleted it afterwards.

**Tests, from raptor-port/:**
- `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs`: 62 of 62 passed.
- `npx vitest run` on gatelock-expect, gatelock-beat and gatelock-port: 35 of 35 passed.

**Would the new tests have failed before the fixes?** I judged this by reading the old code; I did not run it.
- These would have failed: F1's word list, F3 (the dead holder-pid), F5's three tests, F4 (ten pending reads), M3 (a second send on the same folder), M5 (unsaved work refused before the lock is read), HP_STATE, and F2's "gh run list … --branch" warning.
- The fix-12 test (HP_SHOTS and HP_URL) checks a fix made in the earlier round, so it would pass on the old code too. That is fine: it was asked for as a missing test.

## 1. Each fix

| Fix | Verdict |
|---|---|
| F1 | Partly fixed. The allow-list still lets through words that particular scripts read as a phone (finding 2). |
| F2 | Done, with a caveat. The "one more look" happens at once, with no wait (finding 4). After a "no matching run" it still exits 1, even when that late look confirms the stop (finding 5). |
| F3 | Done. A release with no pid of a lock that has a holder-pid line never records. Test present. |
| F4 | Done. 30 reads about 3 s apart, about 87 s. Tests at 10 pending reads and at the full window. |
| F5 | (a) and (b) done. But the session check was removed with nothing in its place (finding 1, the top one). F5 itself had asked for a refusal that names the holder, not for the check's removal. |
| M3 | Done. The marker is created with `wx`, the claim is given back on every exit before dispatch and kept from the dispatch on. Tests cover the PC-free route, the dry run, GitHub's refusals and an error before dispatch. |
| M5 | Done, but it changed what a free PC returns (finding 3). |
| M4, the cheap part | Done (HP_STATE set → refused). Other saved-world variables such as ALW_STATE pass. Note that local environment values never reach GitHub at all. |
| Fix 12 test | Done. It checks the text in front of the walk command in both workflow steps. |
| No project address | Done. There is a test that the source holds no "github.com/". The warning prints the `gh run list` command instead. |

## 2. Findings, ranked

**1. (Medium, the lock) A hand `release` now deletes any chat's live lock, including a `run` or `exec` still running.**
- **Failure, case one:**
  - Chat A's `gatelock exec` holder is hard-killed (a tool timeout).
  - Chat B, waiting in `take`, breaks the lock as "gone" within about 30 s and takes it for its own `exec`.
  - Chat A follows gates-and-deploy (3), "release it yourself at once", and runs `gatelock.mjs release --failed`.
  - That deletes B's live lock. Chat C's waiting `take` then starts beside B: two heavy runs at once, which is D86's false failures.
- **Failure, case two:** merge step 4 run without the `RAPTOR_GATE_LOCK=` prefix. The step's own text warns that "a bare `release` deletes the checks lock". It now deletes another chat's running checks lock and prints "released", exit 0. Round 1's session check refused both cases; my probe confirms a release from a different session now clears a lock with a holder-pid.
- **Cause:** `release()` with no pid removes whatever lock is there. The session check was taken out and nothing replaced it.
- **Fix:**
  - A hand release refuses while the owner's holder-pid or child-pid is alive (the same test `holderGone` makes). It prints the holder's first line, exit 1. Nothing else may release a running run.
  - It also refuses a hand-taken lock of a different known session unless `--force`, and the refusal names `--force`. That keeps F5(c), a successor clearing its predecessor, as a deliberate step. F5(a) and (b) are unchanged.
- **Failing test:** `tryTake('b — x', lock, process.pid, 'k')` (a live holder), then the CLI `release` with `CLAUDE_CODE_HOST_SESSION_ID: 'two'`. Expect the lock still there and a non-zero exit. Today it is deleted with exit 0.

**2. (Medium-low) F1 is still open: the word list cannot know each script's own size words.**
- **Failure, the traffic walk:** `--args desk` on a tf-walk-c script passes; I checked with `sendForm`. tf-walk-c-lib launches WebKit for anything but exactly `'D'`, so `desk` means a phone. The fix's own comment names this script, yet it accepts `desk`.
- **Failure, ask-at-inputs-b:** `--args D` passes. The script ignores it and keeps its default `sizes=desktop,phone`. It walks the phone size in Chromium's phone emulation and can come back green with phone pictures not drawn as on his iPhone. That silently breaks D3993's "phone walks stay on the PC".
- **Failure, sizes from the environment:** scripts such as alw-c-plain take their size from `ALW_SIZE`, and alw-c-plain defaults to `'P'`. Any `--args` passes, and GitHub, which never gets the PC's environment values, walks the phone.
- **Not a phone walk, but wasted:** `--args D` to a cal-B script (`SIZES['D']` is undefined) crashes on GitHub.
- **Cause:** one word list for every script, while the scripts use different words: `D` (traffic, alw), `desk` (cal-B, cal-C), `desktop` (isr-A), sizes from the environment (alw-c), and both-size defaults.
- **Fix:** check against the script's text (the listed script plus its local `./*-lib.mjs` imports, read from disk):
  - the desktop word sent must appear in it as a quoted word (`'D'`, `'desk'`, `'desktop'`);
  - refuse a script that reads its size from the environment (`process.env.\w*SIZE`) or has a both-size default (`desktop,phone`, `|| 'both'`, `|| 'phone'`, `|| 'P'`).
  - Better still: allow only scripts built on the shared walk driver that reads HP_SHOTS.
- **Failing tests:**
  - `sendForm` on `scripts/handpass/tf-walk-c-g4.mjs` with `'desk'`: expect a refusal (the disk object needs a way to read the file).
  - `scripts/handpass/alw-c-plain.mjs` with `'D'`: expect a refusal.
  - `scripts/handpass/ask-at-inputs-b.mjs` with `'D'`: expect a refusal.

**3. (Low-medium) M5's reorder makes a free PC refuse unsaved work, where it used to say "walk on the PC".**
- **Failure:** a chat mid-fix with edits not yet committed runs the send, and the PC is free. It now gets "REFUSED: unsaved changes… commit them first", exit 1, instead of exit 5. Untracked files and HP_STATE (exit 1, while its message says "walk it on the PC") do the same. The chat must commit only to learn the PC was free.
- **Cause:** every local refusal now comes before the lock is read at all.
- **Fix:** read the lock once first, which costs no wait. Free or breakable → exit 5. Otherwise run the local refusals, then the wait. That still meets M5: nothing waits before a refusal.
- **Failing test:** `fixture(t, { dirty: ' M src/a.ts', locks: [{ held: false }] })`: expect 5. Today it is 1.

**4. (Low) F2's one more look is taken at once, with no wait.**
- **Failure:** the reply to `gh workflow run` is lost, though GitHub accepted it. A new run usually takes a few seconds to appear in `run list`, so the immediate look misses it. The send warns "may still be going", deletes the spare branch, and the run can still walk on GitHub.
- **Cause:** `findRun(1)` is called in `finally` with no pause.
- **Fix:** look up to 3 times over about 15 s, using the sleep the send already has, before warning.
- **Failing test:** a fixture with `dispatchError` whose branch list stays empty until 10 s of the fake clock after the dispatch. Expect `cancels()` to equal `['42']`. Today it is `[]`.

**5. (Low) After "No matching run appeared within 2 minutes", a stop confirmed by the late look still exits 1.**
- **Cause:** `return 1` inside the `try` wins over `stopped`, which is set later in `finally`.
- **Harm:** the chat is told the step failed when it may walk on the PC. No walk runs twice: this errs on the safe side.
- **Fix:** don't return inside the `try` there, so the function ends on the `stopped` check (exit 4).
- **Failing test:** a fixture whose list returns nothing until the deadline, then finds run 42 on the last look. Expect 4.

**6. (Low) A lock folder with no owner file is removed at once, and that races with a `take`.**
- **Failure:** `tryTake` makes the folder, then writes owner.txt. A hand release in between removes the folder:
  - the taker's write then fails with ENOENT. `exec` crashes with a raw error and no command run; `run` exits 1;
  - or, rarer, the release removes the folder just after owner.txt is written, and the taker runs with no lock.
- **Fix:** remove a folder with no owner only if its time stamp is a few seconds old. `breakLock` already guards a folder that a chat has only just made.
- **Failing test:** `mkdirSync(lock)` then release at once: expect it left in place. Set its time stamp an hour back: expect it removed.

**7. (Low, a note) A successor's plain `release` of a predecessor's hand-taken lock records the whole hold as good.**
- The new test asserts this. If the predecessor crashed, the cut-short length enters the history and lowers the median. The harm stops at the 2½-minute cut-off.
- **Fix:** where the owner's session differs from the releaser's, record only with an explicit `--ok`, or never.

**8. (Low) Gaps in the M3 tests and edges in its code.**
- The "second send" test never reaches the `wx`/EEXIST refusal. The first send claims the folder before its first pause, so the second sees "not empty". Add a test that writes the marker between the emptiness check and the claim.
- If another sender's `rmdirSync` removes the folder between this send's emptiness check and its claim, the `wx` fails with ENOENT. That path rethrows as a raw error; it should be a plain refusal.
- In `finally`, `unlinkSync(marker)` throws if the marker is already gone, and that error hides the real exit code. Wrap it to ignore ENOENT.

Not a finding (D56): none. Every point above is about behaviour going forward.

## 3. Tidiness note (filed, not fixed)
- **Repeated:** `checkSend` still takes `dirty` and `untracked`, but `main` no longer passes them: dead inputs. `releaseIfMine` is still `release` with its arguments reordered. `activeSends(runs)` is still worked out twice.
- **Unclear:** the usage line "clear any lock" now says what finding 1 warns about. The comment above `sendForm` speaks of a lower-case `d` but not of `desk`. In `release` the meaning sits in the expression `pid != null || !/^holder-pid:/m.test(owner)`; a name such as `handTaken` would say it.
- **Bigger than needed:** `main` plus `sendClaimed` is about 200 lines. The test's fake of git and gh now carries about 12 options.

## The narrow read of fix round 4 (commit 6ac811cbb) — the third read round

### Its brief

You are a fresh, blind reader of a fix another model wrote: is each fix right and complete, and what did it break
beside it. Read only: change no file, take no lock (never the real one, `C:\Users\User\.raptor-gates-lock`; a test
lock in your own scratch folder with `RAPTOR_GATE_LOCK` set is fine), push nothing, start no GitHub run. Do not read
`HANDOFF.md`, anything under `D:/raptor-work/381/` other than this brief, or any builder's report. Tests you may run,
from `raptor-port/`: `node --test scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs` and
`npx vitest run src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`.

Repo: C:\Users\User\projects\Raptor\.claude\worktrees\al-traffic-lines-bug-check-ec060e, branch
`claude/walk-trial-2-376`. The fix: commit 6ac811cbb (`git show 6ac811cbb`); the files as they now stand.

It answers the narrow read of the round before, kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`, its last section ("The narrow read of fix
rounds 2 and 3" → "The fresh Opus"), findings 1–6 and 8: (1) a hand `release` now refuses while the holder's run or its
checks are alive, and refuses another session's hand-taken lock unless `--force` (which then records nothing);
(2) each walk script's own size words are read from its text and its local imports — the desktop word sent must
appear in it quoted, and a script reading its size from the environment or holding a two-size default is refused;
(3) the lock read once first: a free PC says "walk it on the PC" before the local refusals; (4) the late look over about
15 s; (5) a late confirmed stop exits 4; (6) a folder with no owner file removed only when over 10 s old; (8) the
`--out` claim's edges.

What matters most: the lock is used by every chat on his PC, by the push guard (`.claude/hooks/push-guard.mjs` reads
its owner file) and, with `RAPTOR_GATE_LOCK` set, as the merge lock (`raptor-port/docs/shipping-steps.md` §"Push" and
"merge live", the four merge steps — a chat takes it with `take` and releases it with `release` in the same chat). Can
any chat now be unable to release a lock it should release (the merge lock included), or able to release one it
should not? Then: can the size check refuse a desktop walk it should send, or pass one that walks a phone?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message.

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 4 (commit 6ac811cbb on claude/walk-trial-2-376; the files as they now stand)

I changed no project file, pushed nothing and started no GitHub run. I did not touch the real checks lock (it exists, held by someone; I left it alone). My probes ran only against a scratch lock in my scratchpad, with RAPTOR_GATE_LOCK pointed at it, and I removed that lock afterwards. The probe scripts are in C:\Users\User\AppData\Local\Temp\claude\s\269579058562\scratchpad\r4\.

**Tests:**
- walk-send and walk-trial: 73 of 73 passed.
- gatelock-expect, gatelock-beat and gatelock-port: 41 of 41 passed.

## Each fix

| Fix | Verdict |
|---|---|
| (1) The hand release | Partly fixed. It refuses another session's hand-taken lock unless `--force`, and a live run's lock even with `--force`. Both are confirmed by probe. It misses a `run` stopped during its second gate or later (finding A). A lock written with no session is not covered (finding C). |
| (2) The size words | Partly fixed. It refuses the reader's three examples. It still passes several scripts that walk a phone (finding B), and refuses some desktop walks it should send (finding F). |
| (3) A free PC first | Done. The lock is read once before the form and before the local checks. A free PC gets exit 5 even with unsaved work. |
| (4) The late look | Done. It looks 3 times, 5 s apart. It also runs after a lost dispatch reply. |
| (5) A late confirmed stop | Done. It now gives exit 4. If an exception is already on its way out (a lost dispatch reply), it still exits 1, which is the safe side. |
| (6) A folder with no owner file | Done. It is left alone if 10 s old or less. If older and empty, it is removed. If it is not empty, the release refuses. |
| (8) The `--out` claim | Done. A missing folder gets a plain refusal, and the marker's unlink ignores a file already gone. |

## Findings, ranked

**A. (Medium, the lock) A hand release deletes the lock of a `run` whose holder was killed while a later gate's checks are still running.**
- **Failure** (probe 1, confirmed):
  - The owner file reads: holder-pid dead, `child-pid: <dead>` (the unit gate's), then `child-pid: <live>` (the e2e gate's).
  - `release --failed` prints "gatelock: released" with exit 0, and the folder is gone.
  - This is the documented recovery: "killed outright … release it yourself". A chat that releases before the checks have stopped lets the next waiting `take` start alongside the e2e run (D86).
- **Cause:** `run` appends one `child-pid:` line per gate (7 in all). `childAlive` and `holderGone` read only the first line with `exec`, and that line is the unit gate's long-dead child.
  - The same flaw sits in `take`'s "gone" break and in the push guard's own lock reader (`.claude/hooks/push-guard.mjs`, its `lock()`: `/^child-pid: (\d+)$/m.exec`).
  - Fix (1)'s promise, "refuses while … its checks are alive", therefore holds only for `exec` and for `run`'s first gate.
- **Fix:**
  - Read the last `child-pid:` line, the gate now running (or all of them), in `childAlive`. Make the same change in push-guard.mjs.
  - Also: `noteChild` should append only while the owner file still names its own holder-pid. Otherwise a broken-and-retaken lock gets a stranger's child-pid line, and its rightful hand-taker's release then refuses "still running" (probe 7, confirmed).
- **Failing test:**
  - `tryTake('b — x', lock, 999999999, 'k')`, then append `child-pid: 999999998` and then `child-pid: <process.pid>`.
  - CLI `release --failed` should give exit 1 and keep the lock; `holderGone` should be false. Today it gives exit 0 and the lock is deleted.
  - The same case belongs in the push-guard test.

**B. (Medium, the size check) It passes scripts that walk a phone whatever `--args` says.**
- **Probe results** (sendForm run over all 4,254 handpass scripts, cases confirmed one by one):
  - `icard-C-s59.mjs`, `--args desk`: PASSES. The script hard-codes `L.world('phone', 'us')`; its lib contains `'desk'`.
  - `lw-m2-walk-4.mjs`, `desk`: PASSES. It has `newWorld('phone')` sections beside `newWorld('desk')`, and argv only picks sections.
  - `alw-a-phone.mjs`, the default `D`: PASSES. It hard-codes `L.world('P', STATE)`.
  - `year-walk.mjs`, `desktop`: PASSES. It calls `open('phone', …)`.
  - `cal-D-p406.mjs`, `desk short`: PASSES. It walks every argv word as a size, and its lib's `short` (390×568, touch) is a phone. `short` is not in the refused-word list. Neither are the libs' other phone keys: `side`, `small`, `p844`, `p320`, `p568`, `m431`.
  - About 47 passing scripts across the three words call a size helper with a quoted phone size.
- **Failure:** a chat sends a finished mixed walk (desktop and phone sections — the plain-user round makes these common) with `D` or `desk`. GitHub walks the phone part in Chromium's phone imitation on Windows and can come back green. That breaks D3993's "phone walks stay on the PC" without anyone noticing.
- **Cause:** the check proves only that the desktop word appears quoted somewhere in the script or its imports. It never proves the script's size follows that word, and the refused words don't cover each lib's own phone keys.
- **Fix:**
  - The real one is to enforce it where the walk runs. The Windows job loads a small preload (`NODE_OPTIONS=--import ./scripts/ci/desktop-only.mjs`) that patches Playwright's `webkit.launch` to throw. It also wraps `chromium.launch` so that `newContext`/`newPage` refuse `isMobile`, `hasTouch` or a viewport under about 1000 px wide.
  - A cheap backstop in walk-send: after the download, read each PNG's width from its header. If any is under about 1000 px (phone pictures are 780–1206 px at 2–3× scale; hmm — refine the cut-off by checking the scale too, or flag isMobile in the walk log), print "phone-size pictures came back — walk it on the PC" and exit 1.
  - Cheaply, add `short|side|small|p\d+|m\d+` to the refused words.
- **Failing tests:**
  - `sizes('scripts/handpass/cal-D-p406.mjs', 'desk short')` → refused.
  - `sizes('scripts/handpass/icard-C-s59.mjs', 'desk')` → refused. Static fixes struggle with this one; the runtime guard's own test is better: a tiny script that opens an `isMobile` context exits non-zero under the preload.

**C. (Low-medium, the lock) A hand-taken lock written with no session can be released by any chat's bare `release`, and a chat with no session can release anyone's.**
- **Failure** (probe 3, confirmed): owner `claude/other-branch — traffic walk` / `session: unknown`. A chat with host id `s2`, on another branch, runs `release` and gets exit 0; the lock is deleted.
  - A session reads `unknown` for Codex (Astra builds during the Model B trial) and for his own terminal.
  - The same happens in reverse: a release run where neither session variable is set skips the check for everyone.
- **Cause:** the session comparison is skipped whenever either side is `unknown`. `mayBeat` falls back to the branch in that case; `release` does not.
- **Fix:** do what `mayBeat` does. When either session is unknown, compare the owner's first-line branch with `branchName(process.cwd())`, and refuse a mismatch without `--force`. The merge-lock release in step 4 runs from the chat's own checkout, whose branch matches its own `take "<branch> — merge <PR>"`, so the merge lock is unaffected.
- **Failing test:** owner `claude/other — x\nsession: unknown\ntaken by hand\n`, CLI `release` from a checkout on another branch, host id `s2` → exit 1, lock kept. Today it gives exit 0.

**D. (Low, the lock) A dead holder or child whose process number Windows has reused makes a hand release refuse, with no way out, for up to 2 h.**
- **Failure:** the holder was killed and its number now belongs to another process. `release`, even with `--force`, prints "still running".
  - `take` won't break it either until the lock goes stale (2 h with no beat).
  - Windows reuses process numbers quickly under vitest and Playwright churn.
  - Before this round a hand release always worked. The only way out now is deleting the folder by hand, which the docs do mention.
- **Cause:** whether the run is alive is judged by process number alone, though a live run also refreshes the folder's time stamp every minute.
- **Fix:** if holder-pid reads alive but the folder has had no beat for over about 3 × BEAT_MS, let `--force` release it.
  - A hung run past its 4 h beat ceiling is the same case, and releasing it is fine.
  - Keep refusing when the holder is dead and only a child lives: finding A's protected case, which has no beats either.
- **Failing test:** `tryTake` with holder-pid = a live unrelated process, folder time stamp 10 min back, CLI `release --force` → exit 0. Today it gives exit 1.

**E. (Low, note) A chat with only CLAUDE_CODE_SESSION_ID and no host id cannot release its own merge lock without `--force` if that id changed mid-chat** (probe 6, confirmed: "held by … in another session").
- The desktop app sets the host id, so this hits only command-line chats (an id change after `/clear`).
- Finding C's branch fallback covers it if the branch is also compared when the sessions differ. Otherwise the step-4 text could name `--force` for "a lock this chat took itself".

**F. (Low, the size check) It refuses desktop walks it should send.** These are conservative: the walk waits for the PC.
- Prose or labels match the both-size pattern: `bsw-walk`'s check label "phone, desktop layout"; `cr2-walk`, `cr4-look`, `kw-walk` and `stk2-P-e` in comments.
- An unrelated `|| 'P'` / `'phone'` / `'both'` matches:
  - `ows-B-sP`: `process.env.TAGN || 'P'`
  - `pfm-walk5`: a picture name
  - `frf-w2`: a folder name
  - `oeb-w1-*`: file names
- `process.argv[2] || 'phone'` matches although the sent word overrides it: `dl-band`, `dl-clash`, `dl-notes`, `lw-m3-rewalk-r5/r6/r7`, `trk-datebox-look`, `odc-look`, `lws-repro6`. For example, `dl-band.mjs` with `desk` is refused yet would walk the desktop.
- **Fix:** strip comments and string-only labels before matching, and treat `argv[n] || '<phone>'` as overridden when `--args` has a word at that place. With B's runtime guard in place, the static check can relax.
- **Test:** `sizes('scripts/handpass/dl-band.mjs', 'desk')` → `[]`.

**G. (Low, tidy) A `--dry-run` with a free PC returns 5 before the form is checked,** so a chat dry-running to test its command learns nothing about the form. Either check the form first when `--dry-run` is given, or say so in the header.

**Merge lock, checked directly:**
- A same-session take and release works (probe 4).
- Another session's release is refused, with `--force` named (probe 5).
- `--force` then releases and records nothing (probe 5b).
- The merge `take` has no `--kind`, so nothing is ever recorded for it.
- I found no way for the chat that took the merge lock to be refused, apart from E (command-line chats only) and D (process-number reuse, which needs a holder-pid that hand `take` never writes, so it does not apply to the merge lock).

**Not a finding (D56):** none. Every point above is about behaviour going forward.

## Tidiness note (filed, not fixed)
- `walkText` reads one level of imports with a regex that also matches `import` inside strings and templates. `css-split-preservation` is refused as "cannot check" for that reason.
- `release` now carries three meanings in one `else if` chain: hand-taken, a live run, another session. Named small helpers would read more plainly.
- `childAlive` and the push guard's reader repeat the same regex; one shared reader would have kept finding A to a single place.

## The narrow read of fix round 5 (commit 2e5d666ed) — the fourth read round, past the usual cap of about three (chat 383)

### Its brief

You are a fresh, blind reader of a fix another model wrote: is each fix right and complete, and what did it break
beside it. Read only: change no file, take no lock (never the real one, `C:\Users\User\.raptor-gates-lock`; a test
lock in your own scratch folder with `RAPTOR_GATE_LOCK` and `RAPTOR_GATE_HISTORY` set is fine), push nothing, start
no GitHub run, start no browser. Do not read `HANDOFF.md`, anything under `D:/raptor-work/` other than this brief, or
any builder's report. Tests you may run, from `raptor-port/`: `node --test scripts/ci/walk-send.test.mjs
scripts/ci/walk-trial.test.mjs scripts/ci/desktop-only.test.mjs` and `npx.cmd vitest run
src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`; from the
repo root: `node --test .claude/hooks/push-guard.test.mjs`.

Repo: D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6, branch `claude/walk-trial-2-376`. The fix: commit
2e5d666ed (`git show 2e5d666ed`); the files as they now stand.

It answers the narrow read of the round before, kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`, its last section ("The narrow read of fix
round 4" → "The fresh Opus"), findings A, B, C, D, F and G (E was left on purpose: the refusal names `--force`):
(A) the LAST `child-pid:` line judged, in `gatelock.mjs` and in the push guard's lock reader, and `noteChild` writing
only while the owner file names its own holder; (B) a preload loaded for the walk command only in both walk jobs of
`.github/workflows/walk-trial.yml`, making WebKit refuse to launch and refusing a phone-like context or a viewport
under 1000 px, plus the libs' phone keys as refused words; (F) the static size check's false refusals relaxed;
(C) a hand release where either session is `unknown` compares the owner's branch, refusing a mismatch without
`--force`; (D) `--force` may release a lock whose holder reads alive but has had no beat for over 3 × the beat;
(G) `--dry-run` checks the form before the route.

What matters most: the lock is used by every chat on his PC, by the push guard (`.claude/hooks/push-guard.mjs` reads
its owner file) and, with `RAPTOR_GATE_LOCK` set, as the merge lock (`raptor-port/docs/shipping-steps.md` §"Push" and
"merge live", the four merge steps — a chat takes it with `take` and releases it with `release` in the same chat). Can
any chat now be unable to release a lock it should release (the merge lock included), or able to release one it
should not? Can the push guard now let a push through while checks run, or block one wrongly? Then: can a walk that
opens a phone size now still run to the end on GitHub (the preload missed: another import path, `devices[...]`
options, a context made another way, the preload not loaded, or loaded where it breaks the server or the build)? And
can the size check refuse a desktop walk it should send?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message.

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 5 (commit 2e5d666ed)

I changed no project file and committed or pushed nothing. I did not touch the real lock, started no browser and started no GitHub run. The repo's working tree is still clean.

My probes ran only against a scratch lock, using `RAPTOR_GATE_LOCK` and `RAPTOR_GATE_HISTORY` pointed into my scratchpad. The probes are kept in `C:\Users\User\AppData\Local\Temp\claude\s\107402034264\scratchpad\` (`lockprobe.mjs`, `sweep.mjs`, `one.mjs`, `probe-paths.cjs`).

**Tests: all pass.**
- `walk-send`, `walk-trial` and `desktop-only` (node): 92 of 92.
- `gatelock-expect`, `gatelock-beat` and `gatelock-port` (vitest): 49 of 49.
- The push guard: 41 of 41.

## Each fix

**A. The last child's process number is judged — done.**
- Probes:
  - Holder dead, an earlier child dead, the last child alive → `release --failed` gives exit 1 and the lock is kept.
  - Holder dead, an earlier child alive, the last child dead → released.
- The push guard's reader now matches gatelock.
- `noteChild` writes only while the owner file names its own holder. It opens the file without creating it. The positive case is tested on Windows.

**B. The preload — it works where it is aimed; gaps are in findings 1–3.**
- With the preload loaded, `chromium`, `firefox` and `webkit` were patched and identical across `playwright`, `@playwright/test`, `playwright/test` and `playwright-core` (CJS probe). The ESM imports are covered by the test.
- In Playwright 1.62.1, `Browser.newPage` goes through `this.newContext`, so it is guarded too.
- NODE_OPTIONS is scoped to the walk command alone, never to the server or the build. In the Windows job the server is started before NODE_OPTIONS is set, and no node command follows it in that step.
- The trial's default walk (`tf-walk-c-g4`, D) uses a 1536-wide context, so it is unaffected.

**F. The static size check's false refusals — done.**
- I ran a sweep of all 4,358 handpass scripts × D, desk and desktop, old check against new.
- 32 scripts that were refused are now sent, among them `dl-band`, `dl-clash`, `cal-B-*`, `rdc-*`, `frf-w2` and `trk-datebox-look`.
- 3 scripts are newly refused with `desktop`: `mgb-walk-b-lib`, `mgb-walk-b2` and `mgb-walk-b2v2`. This is correct: the word sat only in a comment, and those scripts never read their arguments.

**C. A hand release compares the branch when a session is unknown — done.**
- Probes:
  - Owner session unknown, caller on another branch → exit 1, lock kept.
  - Same branch → released.
  - Caller with no session, same branch → released; other branch → refused.
  - A hand-written owner file with no session line, from the same chat → released.

**D. `--force` after three missed beats — done.**
- Probes:
  - Live holder, 10 minutes without a beat: without `--force`, refused; with `--force`, released.
  - Live holder, 1 minute: refused even with `--force`.
  - Dead holder with a live last child: refused even with `--force`, as asked.

**G. `--dry-run` checks the form first — done, but see finding 6.**

**The merge lock:**
- A same-session take and release works.
- Another session's release is refused, with `--force` named, and `--force` then releases it.
- I found no new way for the chat that took it to be refused, apart from finding 5 (session-less chats only) and E (left on purpose).

**The push guard:** the push rules were not touched; only the lock reader changed, and it now agrees with gatelock. It does not wrongly block or pass a push.

## Findings, ranked

**1. Medium (B): a walk that opens a phone still runs to the end on GitHub and comes back green, with the phone part walked nowhere.**
- **Failure** (form and code paths confirmed by probe; not run on GitHub):
  - `sendForm` passes `scripts/handpass/lw-m2-walk-4.mjs` with `--args "desk 1 3"`.
  - Section 1 calls `L.newWorld('phone')`, which is 390 px with `isMobile` and `hasTouch` (`lw-m2-walk-3-lib.mjs`), so the preload throws.
  - The script's `run()` catches the error and records "NOT RUN", section 3 walks, and the script exits 0. Its pictures exist, so the upload passes.
  - walk-send then exits 0, "walked green".
  - The same happens with `lw-m5b-walk-w1.mjs` and `--args "D W1-11 W1-11P"` (passes the form; W1-11P is a Chromium `isMobile` context; its `run()` catches it as SCRIPT-ERROR), and with `lw-m2-walk-3-d.mjs` and `--args "desk 33 34"`.
  - D3993 itself holds: no phone page is walked on GitHub. But the phone part is silently dropped, and nothing sends the chat back to the PC for it.
- **Cause:** the refusal is an ordinary thrown error, and the walks' own per-section catch swallows it. Nothing records that a refusal happened.
- **Fix:**
  - The preload sets a flag on any refusal and prints one fixed line to stderr. It writes a marker file into `HP_SHOTS`, and in `process.on('exit')` forces a dedicated non-zero exit code if the flag is set.
  - walk-send maps that code (or the marker in the downloaded pictures) to "a phone part was refused — walk it on the PC", never exit 0.
- **Failing test, needs no browser:** `node --import ./scripts/ci/desktop-only.mjs --input-type=module -e "import {webkit} from 'playwright'; try { await webkit.launch() } catch {}"` → expect a non-zero status. Today it is 0.

**2. Low (B): the 1000 px cut-off does not match the app's phone break, in either direction.**
- **Too strict:** the app switches to its phone layout at `max-width:820px` (62 uses in `src`). Desktop-layout widths from 821 to 999 are refused at runtime, so these desktop walks would fail on GitHub — a wasted run, then back to the PC:
  - `icard-host-walk.mjs` (`setViewportSize` 900)
  - `night1018-job3-walk.mjs` (900)
  - `night1018-job4-walk.mjs` (`newContext` 900)
- **Too loose:** the repo's own way of drawing at his 1.25 screen is `--window-size` plus `--force-device-scale-factor` with `viewport: null`. That route is never checked.
  - `sre-a-look4.mjs` (822 window at 1.25, which is about 657 CSS px) gets the phone layout unrefused.
  - So does `bl-walk-a.mjs`'s "1000 @125%" (800 CSS px).
  - Whether a phone layout without touch counts as a "phone walk" is a reading; I flag it, not decide it.
- **Fix:** judge the CSS width the app sees. Refuse a viewport of 820 or less. For `viewport: null`, read the launch arguments and refuse when window width ÷ scale is 820 or less.
- **Tests:**
  - `newContext({ viewport: { width: 900 } })` → resolves (fake engine).
  - `launch({ args: ['--window-size=822,864', '--force-device-scale-factor=1.25'] })` then `newContext({ viewport: null })` → rejects.

**3. Low (B): NODE_OPTIONS names the preload by a relative path and is inherited by child processes.**
- **Failure:**
  - A walk that spawns `node` with another working folder (some scripts use `cwd: ROOT`) gets a child that dies at once with "Cannot find module …/scripts/ci/desktop-only.mjs".
  - A walk that spawns `npx playwright test` would load the guard inside the test runner, which refuses its phone projects.
  - I found only "breaks" scripts doing this, none of the sendable desktop walks, so the risk is latent.
- **Fix:** use an absolute file URL, for example `--import file:///…/scripts/ci/desktop-only.mjs`. A bare `D:\…` path is read as a URL scheme by `--import` on Windows, so it must be a `file://` URL. Or remove NODE_OPTIONS from the environment inside the preload once it is loaded.
- **Test:** under the preload, `spawnSync(process.execPath, ['-e', '1'], { cwd: os.tmpdir() })` → status 0. Today it fails on the relative path.

**4. Low (lock, C): a chat with no session is refused its own hand-taken lock when the owner line does not begin with its branch.**
- **Probe, confirmed:** owner `chat 383 — traffic walk`, `session: unknown`, released by a chat with no session on the same checkout → exit 1, "held by chat 383 — traffic walk on another branch". Before this round it released.
- An `owner.txt` written by hand with PowerShell 5.1's default encoding would never match either (I did not probe that).
- This hits only Codex/Astra or his own terminal. Desktop chats compare by session.
- **Fix:** when the owner's first segment is not a branch, say so plainly ("its owner line does not start with a branch — use --force if this lock is yours"). Or name the branch-first form in the `take` usage line.
- **Test:** the probe above, expecting the new message.

**5. Low (walk-send, G): a dry run that finds the PC busy but due soon returns 0 before the GitHub-side checks.**
- **Failure:** the at-most-2-sends check, the walk job's text check and the time-zone check are skipped. The dry run says "passed" (exit 0) while the real send could exit 3 (two sends already out).
- **Fix:** in a dry run, log the wait and go on to step 3's checks, then return 0.
- **Test:** dry run with lock `leftMs` 60 000 and a runs list showing 2 active sends → exit 3. Today it is 0.

**6. Low (lock, D, tidy): `release` can crash with a stack trace instead of saying "no lock to release".**
- **Failure:** if the holder releases between the owner-file read and `statSync(lock)` in the new three-missed-beats test, the CLI crashes with an uncaught ENOENT.
- **Fix:** `statSync(lock, { throwIfNoEntry: false })`, and return false when the folder is gone.

**Note, not a finding (F): the relaxed check now sends scripts that only the runtime guard stops.**
- The size-key rule passes any `dl-lib` script with `desk`, even one that never reads its arguments. `trk-phone-handles-probe.mjs` hard-codes `L.world('phone')` and is now sent with `desk`.
- The preload refuses it, the script exits 1, and walk-send reports a failed walk: safe, but a wasted run.
- This is the accepted trade-off of relaxing the static check behind the runtime guard.

**Not a finding (D56):** none. Every point above is about behaviour going forward.

## Answers to the brief's questions
- **Unable to release a lock it should:** only finding 4 (session-less chats whose owner line is not branch-first) and E. The merge lock taken by a desktop chat releases normally.
- **Able to release one it should not:** every cross-chat case needs `--force`. D's `--force` can clear a live holder only after 3 minutes with no beat. That can happen to a genuinely live run only if the PC slept during it, and it needs `--force` explicitly.
- **The push guard:** pushes are unchanged, and the lock reading is consistent with gatelock. No wrong pass or block found.
- **A walk that opens a phone size:**
  - Every import path is caught.
  - Phone-sized pages are still opened unrefused by a narrow launch window with `viewport: null` (finding 2).
  - A refusal the walk catches itself ends green (finding 1).
- **The size check refusing a desktop walk it should send:** statically, no new false refusals (the 3 new ones are correct). At runtime, desktop widths from 821 to 999 are refused (finding 2).

## The narrow read of fix round 6 (commit 3799212ba) — the fifth read round, past the usual cap (chat 383)

### Its brief

You are a fresh, blind reader of a fix another model wrote: is each fix right and complete, and what did it break
beside it. Keep it NARROW: the six fixes below and what each could break beside it — not a fresh review of the whole
job. Read only: change no file, take no lock (never the real one, `C:\Users\User\.raptor-gates-lock`; a test lock in
your own scratch folder with `RAPTOR_GATE_LOCK` and `RAPTOR_GATE_HISTORY` set is fine), push nothing, start no GitHub
run, start no browser. Do not read `HANDOFF.md`, anything under `D:/raptor-work/` other than this brief, or any
builder's report. Tests you may run, from `raptor-port/`: `node --test scripts/ci/walk-send.test.mjs
scripts/ci/walk-trial.test.mjs scripts/ci/desktop-only.test.mjs` and `npx.cmd vitest run
src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`; from the
repo root: `node --test .claude/hooks/push-guard.test.mjs`.

Repo: D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6, branch `claude/walk-trial-2-376`. The fix: commit
3799212ba (`git show 3799212ba`); the files as they now stand.

It answers the narrow read of the round before, kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`, its last section ("The narrow read of fix
round 5" → "The fresh Opus"), findings 1–6: (1) a phone refusal that the walk script catches itself still fails the
walk — the preload `raptor-port/scripts/ci/desktop-only.mjs` writes `PHONE-REFUSED.txt` beside the pictures and forces
exit 4 — and `walk-send.mjs` sends that part back to the PC (exit 4) when a downloaded folder holds the marker;
(2) the guard judges the CSS width the app sees: 820 px or less (the app's phone layout, `max-width: 820px`) is
refused, and with `viewport: null` the width comes from `--window-size` ÷ `--force-device-scale-factor`; (3) both walk
jobs of `.github/workflows/walk-trial.yml` name the preload by an absolute `file://` URL; (4) a session-less release
whose owner line does not start with a branch gets a plain refusal; (5) a dry run with the PC due soon still runs the
GitHub-side checks; (6) a lock gone between the read and the beat check is "no lock to release", not a crash.

What matters most: can a walk that opens the phone layout on GitHub still come back as a green, finished send — or
can a desktop walk now be refused or turned red wrongly (the marker written when nothing was refused, a refusal
counted from an earlier send's folder, the forced exit code hiding a real failure, the Windows file URL or the Linux
`file://$PWD` path wrong on GitHub's machines)? Then: can any chat now be unable to release a lock it should release
(the merge lock included — a chat takes it with `take` and releases it with `release` in the same chat), or able to
release one it should not?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message — begin it with "BLIND READ: [PC-PLACES] step 1, fix round 6 (commit 3799212ba)".

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 6 (commit 3799212ba)

I changed no project file and committed or pushed nothing. I took no lock (my probes used a scratch lock via RAPTOR_GATE_LOCK and RAPTOR_GATE_HISTORY under my scratchpad), started no browser and started no GitHub run. I read only the brief, the commit, the files as they stand and the round-5 section of the reads file.

**Tests: all pass.**
- `walk-send`, `walk-trial` and `desktop-only` (node): 103 of 103.
- `gatelock-expect`, `gatelock-beat` and `gatelock-port` (vitest): 51 of 51.
- The push guard: 41 of 41.

## Each fix

**1. A refusal the walk catches itself still fails the walk — done.**
- I ran the preload with no browsers present. A caught `webkit.launch()` followed by `process.exit(0)` ends with exit 4. So do the same followed by `process.exit(1)` and by `process.exitCode = 1`. In each case `PHONE-REFUSED.txt` holds "webkit.launch".
- A walk that refuses nothing ends with exit 0 and writes no marker.
- walk-send only looks at a freshly claimed, empty `--out` folder, and GitHub's pictures folder is always new. So a marker left by an earlier send cannot be counted.
- A walk that writes only the marker still uploads, and the send comes back as exit 4.
- It finds the marker in each machine's own download folder.
- Remaining gap: see finding 2.

**2. The guard judges the CSS width — wrong for `--window-size`.** See finding 1.

**3. The preload named by an absolute file URL — done.**
- Windows: I computed the line locally in PowerShell 5.1. It gives `file:///D:/raptor-work/.../raptor-port/scripts/ci/desktop-only.mjs`. With that NODE_OPTIONS, a `node` child started in %TEMP% runs (exit 0).
- Linux: `file://$PWD/...` becomes `file:///__w/<repo>/<repo>/raptor-port/...`. That is valid, because GitHub's workspace paths have no spaces, `#` or `%`.
- The preload resolves `playwright` from its own folder, so a child started in another folder still finds it.

**4. A plain refusal for a session-less release — done, but its wording has a problem** (finding 3). It never makes a chat unable to release a lock it could release before: the only change is a new message on a path that was already refused.

**5. A dry run with the PC due soon still runs the GitHub-side checks — done.**
- A dry run logs "would wait", then runs the send-limit, walk-job text and time-zone checks, and returns 0, or 3 when two sends are already out.
- A real send is unchanged: after the wait loop the route is either `pc-free` or `github`.

**6. A lock gone during the check — done.**
- `statSync(..., { throwIfNoEntry: false })` returns false, so the command line says "no lock to release" with exit 0.
- If a new holder took the lock in between, its fresh time stamp makes the release refuse. It never deletes the new holder's lock.

**The merge lock:** a desktop chat's `take` then `release` in the same chat still works (probed with a scratch lock: released, exit 0). Cross-chat release still needs `--force`. The push guard was not touched by this round.

## Findings, ranked

**1. Medium (fix 2): desktop walks at his 125% screen with a narrow desktop window are now refused, and the send comes back as "a phone part was refused, walk it on the PC".**
- **Failure** (probed through the guard with a stand-in browser):
  - A browser launched with `--force-device-scale-factor=1.25` and a window of 822, 1000 or 1025 wide, then opened with `viewport: null`, is refused as 657.6, 800 or 820 CSS px.
  - A window of 1140 or 1536 is accepted, but its width is miscounted as 912 or 1228.8.
- **Cause:** Chromium's `--window-size` is already in CSS pixels, so dividing it by the scale factor is wrong. The repo's own records show this:
  - `docs/img/handpass/2026-11-08-board-layout/walk/a/_log.txt`: `bl-walk-a`'s "1000 @125%" headless run reports "innerWidth 1000, devicePixelRatio 1.25" and walks the desktop board.
  - The headed approvals walk (`appr-a-explore-log.txt`): a window of 1550 at 1.25 gives innerW 1536 (the window frame takes about 14 px).
  - The repo's standard "PC" world is "a 1536x864 window" at 1.25, which is his 1920x1080 screen at 125% (`bof271-lib.mjs`).
  - `sre-a-walk.mjs` deliberately walks "a narrow desktop width (822)": 820 + 2, just above the phone break.
  - So round 5's "too loose" half of its finding 2 was a misreading. `sre-a-look4`'s 822 at 1.25 is the desktop layout at 822 CSS px.
- **What it hits:**
  - `sre-a-walk`'s s8 at 822 and `bl-walk-a`'s 1000 @125%, and through them any narrow-desktop walk (D1781's 821–1099 range) launched this way. Each is turned into exit 4, a wasted run, and mislabelled as a phone part.
  - The commit's own tests lock in the wrong behaviour: "checks scaled windows only with a null viewport" expects 822 at 1.25 refused as 657.6, and "checks scaled persistent windows" expects 1025 at 1.25 refused.
- **Side gap, same cause:** in a headed window the page is about 14 px narrower than `--window-size`. A headed window of 821–834 with `viewport: null` gets the phone layout and is not refused (Low).
- **Fix:**
  - Use the `--window-size` width as the CSS width; ignore the scale.
  - For a headed launch (`headless: false`), allow for the frame, for example refuse when width − 16 ≤ 820.
  - More robust alternative, independent of argument parsing, scale, window frames and CDP emulation: in `guardContext`, have each page report through `ctx.exposeBinding` when `matchMedia('(max-width: 820px)').matches`, and refuse then.
- **Failing tests to add:**
  - Launch with `['--force-device-scale-factor=1.25', '--window-size=1000,800']`, then `newContext({ viewport: null })`: expect it to resolve. Today it rejects with "800".
  - The same with 822: expect it to resolve. Today it rejects with "657.6".
  - `--window-size=820,864` at 1.25: expect a rejection with "820".
  - Correct the two existing tests named above.

**2. Low (fix 1): the forced exit 4 hides a real desktop failure in the same walk.**
- **Failure** (probed): a walk catches a refusal, then its desktop part fails and it exits 1. The process exits 4.
  - On GitHub both cases show as a failed job, so walk-send cannot tell them apart.
  - It finds the marker and returns 4, with only "a phone part was refused — walk it on the PC". It skips "the walk ran and ended failure: read its logs".
  - A chat that re-walks only the phone part on the PC can take the desktop pictures as passed. The existing test "a downloaded phone refusal overrides failure" holds exactly this.
- **Cause:** the exit handler overwrites any exit code with 4, and walk-send returns 4 before it looks at whether the walk itself failed.
- **Fix:**
  - In the exit handler, append the walk's own exit code to the marker (for example "walk's own exit: 1") before forcing 4.
  - In walk-send, when a marker shows a non-zero own exit, add "the desktop part failed too — read its log in <out>". Still return 4.
- **Failing test:**
  - The preload with "catch a WebKit refusal; process.exit(1)": the marker should hold the own exit 1.
  - The walk-send fixture with `phone: true` and a marker that has own exit 1: a line should name the failure.

**3. Low (fix 4): the new message drops whose lock it is, and can invite `--force` on another chat's lock.**
- **Failure:**
  - A desktop chat (session X) takes the lock as "chat 383 — walk". A session-less caller (Codex/Astra, or his own terminal) on another branch tries `release`.
  - It now gets "its owner line does not start with a branch — use --force if this lock is yours". It is not told who holds the lock or that it has a session.
  - Before, it got "held by chat 383 — walk on another branch. Use --force only if its work has ended."
- **Second case** (probed): an owner line written with a plain hyphen, "claude/walk-trial-2-376 - hyphen walk", gets "does not start with a branch", which is untrue: it starts with the branch but lacks the " — " separator.
- **Fix:**
  - Keep the owner line in the message: "held by <owner line>; its owner line does not start with '<branch> — ', so this checkout cannot tell it is yours — use --force only if it is".
  - Say "does not start with a branch" only when the owner has a session or there is no branch-shaped first word.
- **Failing test:** an owner with a session and a non-branch first line, released by a session-less caller. Expect the message to contain the owner line, and the lock kept.

## Notes, not findings of this round
- In `release`, the path where the holder process has gone deletes the lock with no re-check after reading the owner file. A new holder could take the lock in the moment between and have it deleted. The window is microseconds, and this round did not introduce it.
- CDP device emulation (`newCDPSession` / `setDeviceMetricsOverride`, used by some `ab/` and `aa-B` scripts) is not guarded. That is outside this round. The page-side check suggested in finding 1 would also catch it.
- Nothing here is D56: every point is about how the code behaves from now on.

## Answers to the brief's questions
- **Can a phone-layout walk still come back green?**
  - Not through a caught refusal: exit 4 plus the marker, and both channels must miss for a green send.
  - The one remaining route is a headed window of 821–834 with `viewport: null` (finding 1's side gap).
  - Nothing was found that writes the marker when nothing was refused. No earlier send's folder can be counted.
  - The Windows and Linux file URLs are right for GitHub's machines.
- **Can a desktop walk now be refused or turned red wrongly?** Yes:
  - finding 1, narrow-desktop windows at 125%;
  - finding 2, a real failure reported only as a phone refusal.
- **Locks:**
  - No chat is newly unable to release a lock it should release, the merge lock included.
  - No chat can release a lock it should not without `--force`. Finding 3 is only the wording that guides the use of `--force`.

## The narrow read of fix round 7 (commit a92fde9da) — the sixth read round, past the usual cap (chat 383)

### Its brief

You are a fresh, blind reader of a fix another model wrote: is each fix right and complete, and what did it break
beside it. Keep it NARROW: the three fixes below and what each could break beside it — not a fresh review of the
whole job. Read only: change no file, take no lock (never the real one, `C:\Users\User\.raptor-gates-lock`; a test
lock in your own scratch folder with `RAPTOR_GATE_LOCK` and `RAPTOR_GATE_HISTORY` set is fine), push nothing, start
no GitHub run, start no browser. Do not read `HANDOFF.md`, anything under `D:/raptor-work/` other than this brief, or
any builder's report. Tests you may run, from `raptor-port/`: `node --test scripts/ci/walk-send.test.mjs
scripts/ci/walk-trial.test.mjs scripts/ci/desktop-only.test.mjs` and `npx.cmd vitest run
src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`; from the
repo root: `node --test .claude/hooks/push-guard.test.mjs`.

Repo: D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6, branch `claude/walk-trial-2-376`. The fix: commit
a92fde9da (`git show a92fde9da`); the files as they now stand.

It answers the narrow read of the round before, kept whole in
`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`, its last section ("The narrow read of fix
round 6" → "The fresh Opus"), findings 1–3: (1) in the preload `raptor-port/scripts/ci/desktop-only.mjs`, with
`viewport: null` the CSS width is the `--window-size` width itself (the scale factor no longer divides it), less 16 px
for a headed window, and 820 or less is refused as the app's phone layout; (2) the preload's marker
`PHONE-REFUSED.txt` records the walk's own exit code, and `walk-send.mjs` adds "the desktop part failed too" when it
was non-zero, still returning 4; (3) in `raptor-port/scripts/gatelock.mjs`, every hand-release refusal keeps the owner
line, and the "does not start with a branch" wording is used only for an owner with no session.

What matters most: can a desktop walk now be refused, or a phone-layout walk let through, by the width rule — check it
against how the repo's own walk scripts launch (`raptor-port/scripts/handpass/`: `--window-size`, `viewport`,
`headless`)? Can the marker's exit line be wrong or missing (an exit by signal, an uncaught error, `process.exit`
inside a handler)? Can any chat now be unable to release a lock it should release (the merge lock included — a chat
takes it with `take` and releases it with `release` in the same chat), or able to release one it should not?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message — begin it with "BLIND READ: [PC-PLACES] step 1, fix round 7 (commit a92fde9da)".

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 7 (commit a92fde9da)

I changed no project file and committed or pushed nothing. I never touched the real lock: my probes used a scratch lock in my scratchpad, with RAPTOR_GATE_LOCK and RAPTOR_GATE_HISTORY set. I started no GitHub run. I read the brief, the commit, the files as they stand, and the round-6 section of the reads file.

**One breach of the brief.** One of my probes launched a real headless Chromium by mistake. I wanted the guard to refuse it, but its 400-px window size only refuses when a page opens with no fixed screen size, so the launch went ahead. I stopped that task at once. Afterwards no browser started with that window size was left running. The other headless browsers running on the PC belong to other work and I left them alone.

**Tests: all pass.** walk-send, walk-trial and desktop-only (node): 107 of 107. gatelock-expect, gatelock-beat and gatelock-port (vitest): 53 of 53. The push guard: 41 of 41.

## Answers to the brief's three questions

**1. The width rule against the repo's own walk scripts.** I checked all 20 scripts under `scripts/handpass/` that open with `viewport: null`, and every `--window-size` there.
- Every repo launch is now judged correctly:
  - the headless windows at 1.25 of 1536, 1440, 1920 and 1800 wide;
  - `bl-walk-a`'s 1000;
  - `sre-a-walk`'s and `sre-a-look4`'s variable widths, which are headless (822 now passes);
  - `appr-pc-lib`'s headed window of 1550 or 1920, counted as 1534 and 1904.
- No repo script launches a narrow headed window.
- A phone-sized window with `viewport: null` (820 or less, or 836 or less when headed) is refused.
- One gap, a note only: the 16-px allowance for a headed window's frame is an upper bound. His PC measured 14 (1550 gave 1536). On a 100% machine with the scale forced to 1.25, the frame is about 13. So headed windows of about 834–836 are refused although the app would show its desktop layout. No script is in that range.

**2. Is the marker's exit line right?** I probed it with the preload:
- uncaught throw: "own exit: 1", process exit 4;
- unhandled rejection: 1, exit 4;
- `process.exit(3)` in a timer: 3;
- `process.exitCode = 2`: 2;
- killed outright: no exit line at all;
- a later exit listener in the walk that sets `exitCode = 0`: the line says 0 and the process exits 0. That last case was already so before this round; the marker still makes walk-send return 4.

The numbers are faithful, but what walk-send reads into them is wrong in the most common case: findings 1 and 2.

**3. Locks.** I probed 9 release cases. Who can release is unchanged: the code's decision was not touched, only its wording.
- The merge lock: the same session's `take` then `release` → released.
- The same branch with no session on either side → released.
- Another session, another branch, or an owner line with no branch → refused without `--force`.
- `--force` → released.

No chat lost a release it should have, and none gained one. Finding 3 is wording only.

## Findings, ranked

**1. Medium (fix 2): a walk that does not catch the refusal is reported as "the desktop part failed too", which is false.**
- **Failure** (probed): a walk script opens the phone part with no try/catch around it, for example `await webkit.launch()` or `appr-pc-lib`'s `launchPhone()`. The marker reads "webkit.launch / walk's own exit: 1".
  - walk-send then logs "the desktop part failed too — read its log".
  - In truth no desktop part failed. The walk stopped at the refusal, so every scenario after it never ran.
  - A chat would hunt for a desktop failure that does not exist. It would also not be told that the rest of the walk needs walking on the PC.
  - This is the normal case: most walk scripts let the error stop them. The new walk-send test (`ownExit: 1` read as a desktop failure) locks in this reading.
- **Cause:** the refusal's own uncaught error gives exit 1. That is the same number as a real desktop failure, and walk-send treats any non-zero own exit as a desktop failure.
- **Fix:**
  - In `desktop-only.mjs`, keep each refusal error it throws (a WeakSet) and listen on `process.on('uncaughtExceptionMonitor', err => …)`, which also sees unhandled rejections.
  - When the fatal error is a refusal, write "walk's own exit: 1 (stopped by the refusal — the parts after it did not run)".
  - In walk-send, do not count that line as a desktop failure. Log "the walk stopped at the refusal; the parts after it did not run — walk them on the PC too".
  - For any other non-zero exit, word it as "the walk itself also ended <n> — read its log", not as a certain desktop failure: a script may count the refused scenario itself as a failure.
- **Failing tests:**
  - The preload with `import { webkit } from 'playwright'; await webkit.launch()`: the marker carries the "stopped by the refusal" line.
  - The walk-send fixture with that marker: no "the desktop part failed too" line, and a "did not run" line.

**2. Low–Medium (fix 2): a desktop failure is still hidden in two cases.**
- **(a) A walk killed from outside** (the step's 15-minute limit, a cancel, the Windows tree kill):
  - Node runs no exit handler, so the marker has the refusal reason and no exit line (probed: killed → no line).
  - walk-send returns 4 with only the phone line. A hung or timed-out desktop part shows only in the general "FAILED: … the step 'Serve and walk'" line.
- **(b) A send of several scripts:**
  - Machine 1's walk is refused, with own exit 0. Machine 2 fails a desktop walk and writes no marker.
  - `desktopFailed` is false, so the run returns 4 with no "desktop part failed" line. Machine 2's failure looks the same as machine 1's in the per-job rows.
- **Fix:**
  - A marker with no exit line → log "the walk did not end on its own (stopped or timed out) — its desktop part is unknown".
  - Count the failed walk jobs in the job record. If there are more of them than markers whose own exit is 0 (and is not a refusal stop, as in finding 1), log the desktop-failure line.
- **Failing tests:**
  - walk-send fixture with `phone: true`, a marker with no exit line, and `conclusion: 'failure'`: expect a "did not end on its own" line.
  - A two-script fixture: one folder's marker has own exit 0, the other job failed with no marker. Expect the desktop-failure line.

**3. Low (fix 3): the refusal wording is chosen by the owner's session, not by what was actually compared.**
- **Case 1** (probed): the owner has a session, its line has no branch ("chat 383 — walk"), and the caller has none (Codex, or his own terminal).
  - It now gets "held by chat 383 — walk in another session".
  - The caller's own session is unknown, so that cannot be known. The comparison really failed because the line has no branch, which the "cannot tell it is yours" wording says correctly.
- **Case 8** (probed): the owner has a session, its line is "claude/other — x", and the caller has no session.
  - It now says "in another session". Before this round it said "on another branch", which is right, because the comparison was by branch.
  - This is a small step back in wording.
- Neither case changes who can release.
- **Cause:** the wording keys on `theirs === 'unknown'`, where the comparison itself keys on `byBranch`.
- **Fix:**
  - When the comparison is by branch and the owner's branch is not branch-shaped → the "cannot tell it is yours" message.
  - Otherwise → `held + (byBranch ? ' on another branch' : ' in another session')`.
  - The owner line stays in both.
- **Failing tests** (gatelock-expect):
  - Owner session A, line "chat 383 — walk", caller with no session settings → the message contains "cannot tell" and the lock is kept.
  - Owner session A, line "claude/other — x", caller with no session → the message contains "on another branch".

## Notes, not findings
- None of the above is D56: each is about how the code behaves from now on.
- Already so before this round:
  - an exit listener in the walk that runs after the preload's can override the forced 4 (the marker still makes walk-send return 4);
  - a headed launch with no `--window-size`, and `PWDEBUG`'s headed default, are not judged.

### The host's decision on it (chat 383)

Findings 1 and 2 are answered by a simpler design, not the reader's proposed fixes: any phone refusal sends the whole
script back to the PC (exit 4), walk-send prints each marker's text as it stands and no longer guesses whether a
desktop part failed (D754, fewer places for a bug). Finding 3 is fixed as proposed (the wording follows what was
compared). The reader started one real headless browser by mistake against its brief and stopped it at once; round 8's
order forbids any real browser.

## The narrow read of fix round 8 (commit 51f3c8e78; the brief named d4d123f4e by mistake) — the seventh read round, past the usual cap (chat 383)

### Its brief

You are a fresh, blind reader of a small fix another model wrote: is it right and complete, and what did it break
beside it. Keep it VERY NARROW: the two changes below and what each could break beside it — not a review of the whole
job. Read only: change no file, take no lock (never the real one, `C:\Users\User\.raptor-gates-lock`; a test lock in
your own scratch folder with `RAPTOR_GATE_LOCK` and `RAPTOR_GATE_HISTORY` set is fine), push nothing, start no GitHub
run, and start NO browser of any kind, headless included. Do not read `HANDOFF.md`, anything under `D:/raptor-work/`
other than this brief, or any builder's report. Tests you may run, from `raptor-port/`: `node --test
scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs scripts/ci/desktop-only.test.mjs` and `npx.cmd vitest run
src/testing/gatelock-expect.test.ts src/testing/gatelock-beat.test.ts src/testing/gatelock-port.test.ts`; from the
repo root: `node --test .claude/hooks/push-guard.test.mjs`.

Repo: D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6, branch `claude/walk-trial-2-376`. The fix: commit
d4d123f4e (`git show d4d123f4e`); the files as they now stand.

The two changes: (1) in `raptor-port/scripts/ci/walk-send.mjs`, after a send's download, any `PHONE-REFUSED.txt` (the
marker the walk job's preload `raptor-port/scripts/ci/desktop-only.mjs` writes when it refuses a phone size) is printed
as it stands, then "walk this whole script on the PC (D3993)", and the send returns 4 (back to the PC) — it no longer
tries to say whether a desktop part failed; (2) in `raptor-port/scripts/gatelock.mjs`'s hand `release`, the refusal
wording follows what was compared — by branch when either session is unknown, otherwise by session — and who may
release is unchanged.

Questions: can a send that had a phone refusal still return 0 or 1, or one with no refusal return 4? Is anything a chat
needs to act on now missing from what is printed? Can the wording change alter who may release a lock (the merge lock
included — a chat takes it with `take` and releases it with `release` in the same chat)?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message — begin it with "BLIND READ: [PC-PLACES] step 1, fix round 8 (commit d4d123f4e)".

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 8 (commit d4d123f4e)

**The brief names the wrong commit.** d4d123f4e only adds 139 lines to the reads file (`raptor-port/docs/superpowers/briefs/2026-12-13-pc-places-fixround-reads.md`). I did not read that file, because it is a reader's report. The two changes the brief describes are in the next commit, **51f3c8e78** ("fix round 8"). It touches `raptor-port/scripts/ci/walk-send.mjs`, `walk-send.test.mjs`, `raptor-port/scripts/gatelock.mjs` and `src/testing/gatelock-expect.test.ts`. I read 51f3c8e78 and the files as they now stand.

**Tests.** I ran the ones the brief allows: node 109/109 (walk-send, walk-trial, desktop-only), vitest 54/54 (gatelock-expect, -beat, -port), push-guard 41/41. All pass.

## Answers to the three questions

**Q1. Can a send with a phone refusal return 0 or 1? Can one without a refusal return 4?**
- **With a refusal:** no. Once the run has finished and the download has been tried, `refused` is checked before every return.
  - Download failed, marker present: 4.
  - Download fine, marker present: 4, before the success and failure returns.
  - The only way out with 1 is `readFileSync` of a just-listed marker throwing (for example a Windows sharing lock). That exception reaches `main`'s catch and gives 1. It is unlikely enough that I do not rank it.
  - A refusal whose marker never arrives (the whole download failed, or the run never finished) gives 1. That cannot be helped and is not new.
- **Without a refusal:** no. In the finished path, 4 needs `refused.length`. The other 4 is the existing "confirmed stopped, no machine" path.
- **Leftover markers:** cannot leak in from an earlier send. `--out` must be new or empty and is claimed with a marker of its own.
- **The folder scan:** `readdirSync({recursive, withFileTypes})` with `parentPath` is fine on the PC's Node 24.21. It finds the marker whether `gh run download` puts each artifact in its own folder or not.

**Q2. Is anything a chat must act on now missing from what is printed?**
Mostly no. The printed text now holds each marker's path, its full contents (the reason, and the walk's own exit line when there is one), the single "walk this whole script on the PC (D3993); its GitHub pictures may be partial" line, any `FAILED: <job> — <step>` lines and the folder the pictures went to. The one gap is Finding 1.

**Q3. Can the wording change alter who may release a lock, the merge lock included?**
No.
- The change is inside `if (!force) { … }`. Every path there ends in `return refuse(...)`, so it only picks which refusal text is shown.
- Whether the release goes ahead is still decided by `mayBeat(...)`, which did not change.
- `byBranch` (`theirs === 'unknown' || ours === 'unknown'`) is exactly the condition under which `mayBeat` compares by branch, so the wording now matches what was compared.
- A chat that takes the merge lock with `take` and releases it with `release` in the same session has the same session id, so `mayBeat` is true and this code is never reached. Its behaviour is unchanged.
- With `--force`, the path still skips history only (`record = false`) and keeps the "lock changed" re-check.

## Findings, ranked

**1. (Low to medium) With several scripts in one send, the print does not say which script was refused.**
- **Failure:** a fanned-out send is the documented use. Say it carries `a.mjs b.mjs c.mjs` and only `b.mjs` sets a phone size. The send prints `<out>/walk-trial-windows-1/PHONE-REFUSED.txt`, then "viewport width 390 CSS px" and "walk's own exit: …", then "walk this whole script on the PC". The marker holds the reason but not the script. The folder number is GitHub's 0-based job index. Nothing printed links index 1 to `b.mjs`, and the `FAILED:` lines cannot separate the refused script from one that failed for another reason. So the chat has to guess "this whole script", or walk all three on the PC, or work out the matrix order (it does follow `--scripts` order, per `checkScripts`, but nothing says so).
- **Cause:** `walk-send.mjs` prints only the marker's path and contents. `desktop-only.mjs` does not write the script's name into the marker.
- **Fix, either:**
  - in walk-send, map `walk-trial-windows-<i>` to `list.scripts[i]` and name it in the per-marker line and the closing line ("walk scripts/handpass/b.mjs whole on the PC"); or
  - in desktop-only's `recordRefusal`, append `script: <process.argv[1]>` to the marker (a child walk would name itself, which is also useful).
- **Failing test to add:** a fixture with `--scripts "a.mjs b.mjs"` and a marker only under `walk-trial-windows-1`. It expects exit 4 and a printed line naming `scripts/handpass/b.mjs` and not `a.mjs`.

**2. (Low) The chat's guide still describes exit 4 as "no walk machine started".**
- **Failure:** `raptor-port/docs/shipping-steps.md`, the walk-send paragraph, says exit 4 means "GitHub started no walk machine within 2 minutes and the run was stopped — walk it on the PC". It does not mention the phone-refusal case. A chat acting on the exit code from the guide gets the wrong reason. The action, walking it on the PC, is still right.
- **Cause:** fix rounds 7 and 8 changed what 4 means in the code's header comment, but not in the guide.
- **Fix:** add "or a phone part was refused on GitHub (D3993): walk the whole script on the PC". It is a working-guide line, so it needs its own read and his merge-live.
- **Test:** none. It is a document line.

**3. (Very low, wording only, not new) "on another branch" can be wrong when the checkout has no branch.**
- **Failure:** in a session-less release from a detached-HEAD checkout, `branchName` returns 'a chat'. The refusal then says "held by claude/x — … on another branch" even though the checkout may be on `claude/x`'s commit. Who may release is not affected, and `--force` advice stays correct.
- **Fix, optional:** when `branchName` gives 'a chat', say "this checkout has no branch, so it cannot tell it is yours".
- **Test:** a session-less release in a detached checkout expects that text.

Not findings: printing each marker followed by a blank line (the marker ends in a newline) is cosmetic. Showing "walk's own exit: 1" without comment is harmless, because the whole script goes back to the PC anyway and it no longer drives any wording.

### The host's decision on it (chat 383)

The brief named the notes commit (d4d123f4e) instead of the fix (51f3c8e78) — the host read `git log -2` newest first
the wrong way round; the reader found the right commit itself and read it. Finding 1 (which script was refused, in a
send of several) is fixed in round 9. Finding 2 (the guide `raptor-port/docs/shipping-steps.md` still gives exit 4 only
as "no walk machine started") and finding 3 (a detached checkout's "on another branch") are filed under [PC-PLACES]'s
leftovers: a guide line needs its own blind reads, so it rides with the next change to that guide (step 2).

## The narrow read of fix round 9 (commit 07887d66e) — the eighth read round, past the usual cap (chat 383)

### Its brief

You are a fresh, blind reader of a small fix another model wrote: is it right and complete, and what did it break
beside it. Keep it VERY NARROW: this one change and what it could break beside it. Read only: change no file, take no
lock, push nothing, start no GitHub run, and start NO browser of any kind, headless included. Do not read `HANDOFF.md`,
anything under `D:/raptor-work/` other than this brief, any builder's report, or the reads file under
`raptor-port/docs/superpowers/briefs/`. Tests you may run, from `raptor-port/`: `node --test
scripts/ci/walk-send.test.mjs scripts/ci/walk-trial.test.mjs scripts/ci/desktop-only.test.mjs`.

Repo: D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6, branch `claude/walk-trial-2-376`. The fix: commit
07887d66e — the newest commit on the branch (`git show 07887d66e`; check that it is the one touching
`desktop-only.mjs` and `walk-send.mjs`); the files as they now stand.

The change: when the walk job's preload `raptor-port/scripts/ci/desktop-only.mjs` refuses a phone size on GitHub, the
marker `PHONE-REFUSED.txt` it writes beside the pictures now opens with `script: <the walk>`; and
`raptor-port/scripts/ci/walk-send.mjs`, after downloading a send of one or several scripts, names which script(s) to
walk whole on the PC — mapping each marker's job folder (`walk-trial-windows-<i>`) to the `--scripts` entry at that
place, falling back to the marker's own `script:` line — and still returns 4 (back to the PC).

Questions: can it name the wrong script, or none when one was refused? Can a send with a refusal now return anything
but 4, or one without a refusal return 4? Does the folder-to-script mapping hold for how `gh run download` lays out
one artifact and several (check the workflow's artifact names in `.github/workflows/walk-trial.yml` and the matrix
order in `raptor-port/scripts/ci/walk-trial.mjs`)?

For each finding: a concrete failure, its cause, its fix, the failing test you would add; ranked. Not a finding: a
problem living only in data already stored while the code is correct going forward (D56). Return everything in your
final message — begin it with "BLIND READ: [PC-PLACES] step 1, fix round 9 (commit 07887d66e)".

### The fresh Opus

BLIND READ: [PC-PLACES] step 1, fix round 9 (commit 07887d66e)

I confirmed that 07887d66e is HEAD of `claude/walk-trial-2-376`. It touches `raptor-port/scripts/ci/desktop-only.mjs`, `raptor-port/scripts/ci/walk-send.mjs` and their two test files. The three test files the brief allows: 113 pass, 0 fail.

**Verdict: the fix is right for the real download layout. Nothing above low.** Every question is answered from evidence. I checked GitHub's real downloads (read-only, into my scratch folder, deleted afterwards). No run was started, no browser was opened and no project file was changed. The four modified files in the working tree were already there and are not mine.

**Answers to the brief's questions**

- **Download layout, one artifact and several.** `gh` 2.97 without `-n` always puts each artifact in its own folder, a single artifact included.
  - Run 49053129902 (one script, one artifact) downloaded as `<out>/walk-trial-windows-0/g4-D/...`, not flat.
  - So the folder-to-script mapping applies on every real send. The fallback to the marker's `script:` line is only a backstop.
- **Matrix order.** `strategy.job-index` follows the `--scripts` order.
  - The list-order chain holds: walk-send passes `scripts=${list.scripts.join(' ')}`, and the plan job splits it with the same `checkScripts`.
  - Evidence from run 49005482113: its plan job logged the list as g1 g2 g3 g4 g5 g6. Artifact `walk-trial-windows-3`, downloaded alone, contains `g4-D`, which is index 3 = g4.
  - The Windows and Linux artifact names (`walk-trial-{windows,linux}-${{ strategy.job-index }}`) match the regex.
  - The marker is written at the root of `HP_SHOTS`, which is the root of the uploaded artifact. A marker in a subfolder still maps, because only the first path part is read.
- **Can it name the wrong script?** Not on the real layout: the job folder decides, and a child's own `script:` line is ignored there, as the comment intends.
  - The fallback can name a child script (low, L1 below). It is only reached when the folder is not `walk-trial-*-<n>` or the index is out of range, which today's `gh` does not produce.
- **Can it name none when one was refused?** Not when a marker comes back: every marker maps or falls back to its header. The header is written on each process's first refusal whenever `argv[1]` exists, which is always true for `node $W_SCRIPT`.
- **Return codes.**
  - Any marker found makes `reportRefusals` return true, so the send returns 4 on both paths, download OK or failed.
  - With no marker it returns false, so the old 0 or 1 logic is unchanged.
  - A marker cannot exist without a refusal: only `recordRefusal` writes it, `--out` must be empty and claimed, and GitHub's checkout leaves out `docs/img/`. So a send with no refusal cannot return 4.

**Findings, ranked (all low)**

**L1 (low). The fallback can name a child script, not the submitted walk.**
- Failure: if a marker ever sits outside a `walk-trial-*-<n>` folder, or at an index past the list, and its first `script:` line is a child's (for example `walks/child.mjs`), the report says to walk the child whole. The commit's own comment says the whole submitted walk should be retried.
- Today this is unreachable (layout verified above). It would bite only if `gh` changed its layout or someone added `-n`.
- Cause: the fallback takes the first `/^script: (.+)$/m` match, whatever process wrote it.
- Fix: when `scripts.length === 1`, use `scripts[0]`. Otherwise prefer a `script:` line that is in `scripts`, and only then any line.
- Test: a one-script send, marker at the root of `--out` (folder `''`) holding `script: walks/child.mjs` → expect `<that script> whole` and exit 4. The existing test "an unreadable job index uses the marker script" expects the child name, and would change to expect the submitted script when there is one.

**L2 (low, tests only). The default fixture models an impossible layout, so the real single-script message is untested.**
- Failure: the fixture's default folders are `walk-trial-windows-` + (i + 1). A one-script send therefore puts its marker in `walk-trial-windows-1`, which `scripts[1]` cannot map.
- The four older "sends the whole script back once" tests (two markers for a single script) end up testing the "this whole script" path. A real one-script send goes through `walk-trial-windows-0` and prints `scripts/handpass/<x>.mjs whole` instead. No test pins that real line.
- Cause: the fixture predates the mapping.
- Fix: make the default folder `walk-trial-windows-<i>` (0-based), update `retryOnPC` in those tests to the named form, and keep one deliberate unnamed case.
- Test: a one-script send with one marker in `walk-trial-windows-0` → exactly one line, `walk scripts/handpass/x.mjs whole on the PC`, and exit 4.

**L3 (low, wording). The mixed message is unclear with several scripts.**
- When one marker maps and another has no header and no folder match, the line reads "walk a.mjs whole and this whole script". With several scripts, "this whole script" does not say which one.
- Theoretical only: a header is always written when `argv[1]` exists.
- Fix: say "every sent script whole" when `scripts.length > 1`.
- Test: a two-script send, one mapped marker and one headerless marker at the root of `--out` → expect the explicit wording.

**Note, not from this commit and not a finding against it.**
- The preload reads `process.env.HP_SHOTS` at the moment of refusal. A walk that changes it to a path outside the pictures folder would write the marker where it is never uploaded. Then the send returns 1 ("ended failure"), not 4, and names nothing.
  - Example: `scripts/handpass/aa-C-lib.mjs` sets a fixed `C:/Users/...` path.
- Such a walk's pictures would not upload either, so the send is already broken for it.
- Possible later hardening: capture `HP_SHOTS` once, when the preload loads.
- Changing it to a subfolder (for example `am-10-rollcall`'s per-world folder) is fine: the marker stays inside the artifact and still maps.

**Checked, fine**
- Header and reason go in one `appendFileSync`, so a parent's and a child's lines cannot split.
- The header path is relative to the folder the walk runs from, with `\` turned into `/`, so it matches the `--scripts` format.
- `parentPath` with recursive `readdirSync` is correct on the PC's Node 24.21.
- No other code or guide parses the old "walk this whole script" line.
- The order of names follows the send order.

**Files**
- D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6\raptor-port\scripts\ci\walk-send.mjs (`reportRefusals`)
- D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6\raptor-port\scripts\ci\desktop-only.mjs (`recordRefusal`)
- D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6\raptor-port\scripts\ci\walk-send.test.mjs (fixture download, around lines 283–289; new tests around lines 645–659)
- D:\raptor-work\chats\Raptor\unruffled-cannon-75c0f6\.github\workflows\walk-trial.yml (artifact names, lines 176 and 285)

### The host's decision on it (chat 383)

Nothing above low, and the rounds stop here. L1 and L3 cannot happen with GitHub's download layout today (checked
against real runs); L2 is a test fixture modelling an impossible layout; the note (a walk that moves `HP_SHOTS` outside
its pictures folder) is already broken for that walk's pictures. All four are filed under [PC-PLACES]'s leftovers.
