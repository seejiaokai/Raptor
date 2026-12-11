# Brief — fix Astra's four findings on T2 (the hosting trial's sign-in), red first

You are a fresh Fable builder (high risk: sign-in). Check your model first; if you are not Fable, say so at the top of your report and carry on.

**Checkout:** `D:\raptor-work\chats\Raptor\elegant-robinson-774e36` (work only here; run from `raptor-port/`), branch `claude/m365-hosting-trial-264`. Do NOT switch branch. Do NOT push. Do NOT edit `HANDOFF.md`, `OUTSTANDING.md`, hooks, settings or skills. Never `--no-verify`. Commit with the message ending in `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

**Read first:** `raptor-port/CLAUDE.md`, `.claude/rules/raptor-executor.md`, the T2 design `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`, the rulings D3383 and D3386 (`grep -h -E '^\| D(3383|3386) \|' .claude/decisions-full/*.md`), then the findings: `D:\raptor-work\329\reads\astra-t2-read.md`. Its paths under `D:/raptor-work/329/copy-t2/` are this checkout's same paths. Its line numbers were taken from commit 3e7857abd. The code has moved since, so find each place by reading it.

**The four findings:**
1. MEDIUM: `scripts/powerapps-build-check.mjs` claims the empty-configuration Power Apps build admits nobody. In fact it checks only that the two planted digests are absent.
2. LOW: `startPaSignIn()` resolves a second caller early while the sign-in is still waiting.
3. LOW: the fallback Retry page does nothing from `idle`, or from `in` with no session.
4. LOW: `main.tsx` still calls `void loadPowerAppsApp()` before priming, which leaves a rejected promise unhandled.

**For each finding, in order:**
- (a) Write a test that reproduces it against the CURRENT code. Use the existing framework: vitest for `src/`, `node --test` for scripts, as `scripts/pa-publish.test.mjs` does. Run it and keep the failing output.
- (b) If it does not fail, do not fix it. Report "not reproduced", with the test and why.
- (c) If it fails, fix it by Astra's "Exact fix", then watch the test pass.
- Finding 3: an active session, `refused`, and an attempt already `waiting` must never be replaced. Test each. Also align the design document's "only from noanswer" sentence with the new behaviour. That is a design document, not one of his rulings: no ruling says Retry only from noanswer (checked: D3383, D3386). If you find a ruling of his that does say so, STOP that finding and report it BLOCKED.
- Finding 4: the normal build must stay byte-identical. BEFORE you change anything, make a baseline:
  - Check `node scripts/gatelock.mjs status` is "free". If it is held, wait for it, and never build alongside it.
  - `npm run build`.
  - Write a `{path: sha256}` JSON of `dist/` to `D:\raptor-work\329\t2fix\baseline.json`. Read the checker's `--baseline` comment for the exact shape.
  - After all the fixes, run `npm run check:powerapps-build -- --baseline D:/raptor-work/329/t2fix/baseline.json`. It must say the normal build is identical.

**Checks to run, and to report with PASS / FAIL / NOT RUN:**
- `npx vitest run src/powerapps`
- `npx vitest run src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts`. These two scan source text. Keep any store name out of capitals in comments.
- any other test file you touched
- the new `node --test` file, if any
- `npm run build`
- `npm run check:powerapps-build` (with the baseline)
- `npm run lint:changed`
- `npm run docsize`. If you add or rename a file, add its line to `raptor-port/docs/file-map.md`.

Do not run the full unit suite, `test:e2e` or the Tracker smoke.

**Not a finding (D56):** a harm that exists only in data already stored is not one, when the code is right going forward.

**Privacy:** never write a tenant id, object id, account name, email or environment id into a file, test or commit. Use made-up values only. `raptor-port/.env.powerapps.local` and `power.config.json` are git-ignored private files: never print their contents, never stage them. Check `git status` before each commit.

**Keep outside the checkout:** raw outputs and scratch go in `D:\raptor-work\329\t2fix\`.

**Stop when built, and committed.** Your final reply is your report, plain. It covers:
- each finding: reproduced or not, the failing output (short), the fix, and the test name
- the commits (short ids)
- every check with its result
- anything left open or BLOCKED
- the tidiness note: three questions of the changed lines — is anything duplicated, is anything named or placed oddly, does any comment say more than the code does; filed, not fixed.
