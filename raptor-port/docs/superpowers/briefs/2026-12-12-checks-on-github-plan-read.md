# Brief — a blind read of the [CHECKS-ON-GITHUB] plan (chat 364, 12 Dec 26)

You are one of two readers, each blind to the other. Read-only: change no file. Do not read any other reader's report,
any `HANDOFF.md` block for this branch, or anything under `D:/raptor-work/364/`.

**Read whole:** `raptor-port/docs/superpowers/plans/2026-12-12-checks-on-github-plan.md` (the plan under review).
**Read the live files it changes or leans on:** `.github/workflows/deploy.yml`, `.github/workflows/secrets-scan.yml`,
`raptor-port/scripts/secrets-scan.mjs`, `raptor-port/scripts/secrets-scan-selftest.mjs`,
`raptor-port/scripts/handpass/breaks.mjs`, `raptor-port/scripts/ci/checks-passed.mjs` (and its test),
`raptor-port/probes/adapted/run-all.cjs`, `raptor-port/probes/perf-port.cjs` (its head and launch),
`raptor-port/scripts/ci/e2e-parts.mjs`, `raptor-port/package.json`, `raptor-port/playwright.config.ts`;
the backlog items `[CHECKS-ON-GITHUB]`, `[PROBES-ADAPTED-RED]`, `[MAIN-REPEAT-RUN]` in `OUTSTANDING.md`; the ruling
D3500 (`grep -h '^| D3500 |' .claude/decisions-full/*.md`) and D1797, D1408, D1086, D3904 the same way;
`raptor-port/docs/walk-scripts.md` §9; `raptor-port/docs/gates-and-deploy.md` (search "secrets", "probes:adapted",
"perf").

**The question:** what is wrong or missing in this plan — before anything is built? In particular:
1. Will each new GitHub job actually work as written (permissions, checkout contents, the Playwright container, ports,
   the browser path, `workflow_dispatch` on a branch, artifacts, matrix from a job's output)? What would make it fail
   or — worse — pass when it should fail?
2. Can a break job ever leave a broken file anywhere that matters, or push one? Can a break be lost or counted twice?
3. Does adding `probes` to the verdict (`checks-passed.mjs` GATES/SPLIT, the `pc` job) open a way for a red or skipped
   probe run to read as passed, or block notes-only changes wrongly?
4. The secrets scan fix: is the diagnosis (the one-go download did nothing; the scan then fetched file by file) supported
   by the run timings the plan quotes, and does the fix make a silent pass or a hang impossible? Does turning lazy
   fetching off break the change scan for a small change that never downloads? Is anything in the public run log
   exposed that was not before?
5. Does the plan stay inside D3500 (walks stay on his PC until he rules; nothing done beyond what was asked), and does it
   miss a document or test that must change in the same change?

**What a finding is:** a concrete failure — what is run, what happens, what should — its cause, and its exact fix
(D489). A problem living only in data already stored is not a finding (D56). Rank each: high / medium / low. Say plainly
where you found nothing wrong. Write your whole report in your final message.
