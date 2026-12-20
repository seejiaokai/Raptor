# Work order: the test guard on GitHub ([TEST-WEAKEN-GUARD], his D4300, 20 Dec 26, replacing D3090)

Medium risk: a check every merge depends on; no app change. You build in this working folder, on its branch. Commit nothing.

## What it is for
Any model may make a change pass by softening a test. GitHub must say so, whoever wrote the change, and fail until a
reason is written. It flags; it does not judge the reason (the readers do). It must never get in the way of adding tests.

## Files you may change (stop and report before touching any other)
- new `raptor-port/scripts/test-guard.mjs`, new `raptor-port/scripts/test-guard.test.mjs`
- `.github/workflows/docs-guard.yml` (steps added at its end, after Node 22 is set)
- `raptor-port/docs/file-map.md` (the two new files), `raptor-port/docs/gates-and-deploy.md` (a short passage: what a red
  test guard means and the line that clears it)
Not yours: rulings, `HANDOFF.md`, `OUTSTANDING.md`, anything under `raptor-port/src`, package files.

## Behaviour
**Compared:** the branch as it stands against its base, net, not commit by commit: merge-base of the base and HEAD, to HEAD.
Base from `TESTGUARD_BASE` (the workflow gives the pull request's base sha, or `github.event.before` on a push to main);
by hand, default `origin/main`. `--worktree` also includes uncommitted work. No usable base (a new branch's zeros, an
unreadable commit) is a failure with a plain message, never a pass; a manual run (`workflow_dispatch`) uses `origin/main`.
**Test files:** `*.test.*` and `*.spec.*` with ts, tsx, mts, cts, js, jsx, mjs, cjs, anywhere tracked, except under
`raptor-port/docs/` (kept evidence). Also the named runners that hold checks without that name: find them
(`docsize-selftest.mjs`, the Tracker smoke, `reference/tfin.js` are candidates) and either cover them or report why not.
**Parse, never regex:** `parseSync` from `rolldown/experimental` (already in the lockfile through Vite; it read 700 of the
project's test files in 0.6 s with no error). A test file that does not parse at either side fails, named.
**A check** is an `expect(...)…` chain (soft, poll, resolves, rejects, not, custom matchers), an `assert…(...)` call, or a
call to a helper defined in a test or test-support file whose name starts with expect or assert. Compare them as code with
comments, spacing and quote style ignored; the message argument of an expect or assert is not part of the check.
**Flagged, each with the file, the test's title and the old and new code:**
1. a check that stood at the base and is gone (count copies: two identical ones becoming one is a loss);
2. a changed check: the same subject, another matcher or expected answer (say "changed", old → new). A change of the
   subject alone is a removed check plus an added one: flag it;
3. a test switched off: skip, todo, fixme, fails, skipIf / runIf, a `test.skip(condition)` inside, on it or any describe round it;
4. a check that now runs only sometimes and did not before: newly inside an if, a ternary, `&&` `||` `??`, a switch, a
   catch, a callback that may never run, a loop over a list that may be empty, or newly after an early return;
5. a whole test removed, or a test file deleted;
6. a longer time limit or a looser tolerance: a `timeout` option or a test's own limit raised, `retry` / `retries` added or raised.
**Not flagged:** new files; added tests and checks; a check, test or file moved or renamed unchanged (across files in the same
change too, if it runs under no new condition); comments, formatting, reordered tests; a title change alone.
**Cleared by** a git trailer on any commit since the base: `Test-change: <path from the repo root> — <reason>` (also accept
`-` or `:` as the separator; the path exactly as printed). One trailer clears that file's flags. Read trailers with git's own
parser, as `Docs-guard-allow` is. A reason needs at least four words. A trailer whose path has no flag is only a note.
For a moved or deleted file the old path is named. The trailers brought in by a merge of `main` must not clear this
branch's own flags: take trailers only from commits not reachable from the base.
**Output:** plain words first: what was found per file, then the exact line to add and how (a new commit is enough, the
trailer in the message's last paragraph). Passing with reasons prints every reason beside its flags, so a reader can judge
them; also write that to `$GITHUB_STEP_SUMMARY` when set. Escape anything that could act as a workflow command. Exit 0 pass, 1 flagged, 2 could not check.
**Honest limits** go in the script's header: what it cannot see (a mocked-out subject, weaker test data, a helper's inside
softened: decide whether a changed expect/assert helper body is flagged, and prefer flagging it).

## The workflow
Last steps of the docs-guard job: install what the parser needs, exactly as locked and with its integrity checked, with
no install scripts; then the guard's own tests; then the guard. Keep the job inside its 8 minutes: measure and say how long
the install takes; `npm ci --ignore-scripts` in `raptor-port` is fine if it is under about 40 seconds. The guard must
still run and report when an earlier step failed, and a failed install must fail the job. No new permission; no text from the pull
request put into a shell line. The checkout is blobless with a sparse list: reading base versions must work there.

## Tests, red first
One test per rule above and per "not flagged" line, each in a throwaway repo, through the real command. Include: a merge of
main bringing another branch's softened test (not flagged here, its trailer not counted); rename plus a softened check; a
check moved into a helper; nested describe.skip; `it.each`; a CRLF file; a title with quotes and `::`; a file with a
syntax error; a missing base; a shallow or blobless clone; an empty reason; a trailer in the body, not the last paragraph.
Then prove the guard can fail: break each of the six detections on purpose, show a test go red, put it back byte for byte.

## Then run it on the project's own history and report a table
Range → flags expected: `7943466894^..7943466894` (exact place → under 0.5), `2eb9eb49e7^..2eb9eb49e7` (a check behind
"if started"), `4934adaa4b^..4934adaa4b` ("posts" → "post(s|ed)"), `5b4dd9fa22^..5b4dd9fa22` (refuses → allows),
`e20a85b387^..e20a85b387`. And the net change of the last 15 merges on `main` that touch a test file: how many would need a reason, and how many flags each.
Give `--base` and `--head` options for this. Keep every run to about a minute; run independent ones side by side, at most four at once.

## Report
What you changed, the design choices you made and why, the red and green results, the history table, timings, what you did
not check, any read still owed.
