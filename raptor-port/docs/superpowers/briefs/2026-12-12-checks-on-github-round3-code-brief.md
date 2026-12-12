# Brief — the narrow read of fix round 3 of [CHECKS-ON-GITHUB] (chat 375, 12 Dec 26)

For a fresh Opus reader that wrote none of round 3 and has seen no other reader's report of it (the bug-check order,
"A fix is new code": "is each fix right and complete, and what did it break beside it"). Read only; change nothing in
the checkout, push nothing. Put any file you make in `D:\raptor-work\375\round3-read\`. Answer in your final message —
the host saves it word for word as `2026-12-12-checks-on-github-round3-code-opus.md` beside this brief.

## What to read

The project: a fighter squadron's scheduling app; this pull request (952, branch `claude/checks-on-github-364`) moves
heavy checks onto GitHub's machines: a hand-started break-test job (`.github/workflows/breaks.yml`, the planner
`raptor-port/scripts/ci/breaks-plan.mjs`, the runner `raptor-port/scripts/handpass/breaks.mjs`), a hand-started walk
trial (`walk-trial.yml`, `scripts/ci/walk-trial.mjs`), and a secrets scan (`secrets-scan.yml`,
`raptor-port/scripts/secrets-scan.mjs`, its self-test `secrets-scan-selftest.mjs`).

The round's commits — read each diff (`git show <commit>`), then the code it touches, whole, with its callers:
- `4f335e492` — findings 1, 5, 8, 9 (below);
- `675917832` — findings 6 and 7;
- `e956c14e3` — findings 2 and 4;
- any later commit on the branch whose message starts "Chat 375: fix round 3" (finding 3, if built).

The findings they answer, from the narrow read of round 2 (`2026-12-12-checks-on-github-round2-code-opus.md`, beside
this brief — read its findings section; do not read any other report):
1. a planner test read `breaks.mjs`, which the build job's checkout leaves out — the build went red;
2. the secrets scan's merges pass (`--diff-merges=remerge`) flagged main's own old line when a hand resolution kept
   both sides with main's line first (git's text diff moves the parent's line);
3. the whole-history scan has no merges pass;
4. in the merges pass a conflicted file came back as "b/<path>", so path-only `.gitleaksignore` lines missed it;
5. a refused walk-trial form still uploaded the whole `raptor-port/` folder;
6. `--json` could overwrite a project file on Windows through another letter case, or any existing file;
7. "passed unbroken" was judged by test name alone, which never names the file;
8. the report called a plain miss "a crash";
9. a self-test assertion (5d's commits-pass check) could not fail.

## What to answer

For each finding: is the fix right and complete — would the failing case of the finding now pass, and is there a twin
path or a near case it misses? Then: what did each fix break beside it? Mind especially:
- `settleMerges` (secrets-scan.mjs): can it ever drop a line a resolution truly added — a key that no parent's file
  holds, or one a parent holds elsewhere in the file, a multi-line key, a file renamed in the merge, an octopus merge, a
  file with CRLF endings, a line repeated — and so turn a real find green? Is "unreadable keeps the finding" true on
  every path? Does stripping "b/" ever rename a real file named `b/…`? Can it print a value?
- `checkJsonOut` (breaks-plan.mjs): does the GitHub job's real `--json` target (`$RUNNER_TEMP/results/…`) still pass?
  Does the PC's ordinary use? Is the repository root right from every place it is imported?
- `passedNames` / `verdictOf`: do the unbroken run's and the break run's file names always match on the same machine
  (absolute paths, slashes, letter case on Windows)? Can a real catch now be lost?
- Can each new test or self-test check go red — would it fail if its fix were reverted?

Every claim comes with a concrete failing case, its cause (file and line) and a fix; prove it by a script where you can
(the real gitleaks 8.30.1 is at `D:/raptor-work/keep/talon/gitleaks/bin/gitleaks.exe`; `node --test` runs the planner
and walk-trial tests; `node raptor-port/scripts/secrets-scan-selftest.mjs <gitleaks>` and `--self-check` run the
self-test). A guess is not a finding. Never print a secret-shaped value: the fakes in the self-test are made from pieces
at run time; any you make, likewise.

**Not a finding:** a problem that lives only in data already stored with the code already correct going forward (the
project's demo data is cleared later); a style preference; anything outside these commits and what they touch.

End with the three-question tidiness note on the changed lines (anything unnecessary? anything said twice? would a fresh
reader follow every comment?) — filed, not fixed.
