# Show each finding with a test that fails today (chat 389, the Astra look-back)

You are working in `D:/raptor-work/389/repro`, a copy of commit d4cf3f72b with its packages installed. Below is a
report of findings about this code. **For each numbered finding not marked "already filed", "already recognised" or
"deferred":** write one Vitest test that sets up the case the finding describes and expects what the owner's rule
requires (the ruling the finding names). On this code the test must FAIL, for the reason the finding gives.

- Put each test in its own new file, `raptor-port/src/lookback/<READ>-<n>.test.ts` (`<READ>` is given below, `<n>` the
  finding's number). Use the project's existing test helpers and worlds (`raptor-port/src/test-support/`, the
  neighbouring tests of the same files) — read how the nearby tests set things up first.
- Run each with `npx vitest run src/lookback/<READ>-<n>.test.ts` from `raptor-port/`. Unit tests only: start no
  browser and no server.
- **Change no app file** — only create your own test files. Other readers write their own files in the same folder at
  the same time; touch only files named `<READ>-*`.
- If a finding cannot be shown without a real browser, or turns out wrong when you test it, say so plainly; a test that
  passes means the finding did not hold — keep the test and say so.

**Your final message:** for each finding — its number, the test file, FAILED or PASSED, the one line of the failure that
shows the wrong behaviour, and whether it failed for the reason the finding claims (yes / no, and why). Then the findings
you did not test, and why.
