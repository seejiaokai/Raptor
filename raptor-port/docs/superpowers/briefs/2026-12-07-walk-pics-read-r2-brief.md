# Re-read brief, round 2 — [WALK-PICS-TO-D]'s fixes (chat 303, 7 Dec 26)

You are one of two blind readers (Astra first seat, a fresh Opus second). Do not open `HANDOFF.md` or any file under
`raptor-port/docs/superpowers/briefs/` dated 2026-12-07 other than this brief. Change no file in the project.

Round 1 read commit `915e5be79`. The fixes are one commit, `f5ac617ea`: `git diff 915e5be79 f5ac617ea` (in an exported
copy, which holds `f5ac617ea` alone, read the files below whole). Its message lists what each fix answers.

Files: `.gitignore` (its walk-pictures block), `raptor-port/scripts/docsize.mjs` (`walkPictures()`),
`raptor-port/scripts/docsize-selftest.mjs` (search "WALK PICTURES"), `raptor-port/scripts/handpass/lib.mjs` and
`trk-lib.mjs` (`SHOTS`), `raptor-port/scripts/lean-copy.mjs` (`note()`) and `lean-copy.test.mjs`,
`raptor-port/docs/walk-scripts.md` §5, §6, §10, `raptor-port/docs/gates-and-deploy.md` §Lean working copies.
Rulings: D3374, D3373, D2290, D2292, D3376 (full rows: `grep -h '^| D3374 |' .claude/decisions-full/*.md`).

Questions:
1. Does each fix do what its line in the commit message says, and is its self-test case a real proof (would it fail
   on the round-1 check, and does it fail for the right reason)?
2. Does any fix add a new fault: a wrong fail (blocks legitimate work — an older branch such as pull request 826
   merged into `main` on GitHub's run, a merge of `main` into an older branch, the turn-end check's 20-second limit on
   a branch with many commits), a wrong pass, or a guide line that now contradicts another?
3. Anything round 1 asked for that is still not done, other than the kept-as-built "no base: staged only"?

A claim is a finding only with a concrete failure, its cause and its exact fix (D489); a problem only in data already
stored is not one (D56). Number each, give severity (blocker / should-fix / note) and the exact replacement. End with
"No findings" for a question with none. Be short: this is a re-read of a fix round.
