# Astra, read of an exported copy of commit e8875adb6

Three findings, ranked worst first. All were reproduced with in-memory reports; no files were changed.

1. **P2 — A skipped case disappears when a template substitution is empty.**

   **Failure:** For the registered title `D123 preserves the record: ${value}`, supply two results in the same file: `D123 preserves the record: A` passed, and `D123 preserves the record: ` skipped. The guard returns **one row held, no failures**. The skipped case should make it red. If the empty case is the only case and passes, the guard incorrectly rejects it instead.

   **Cause:** [held-by-runners.mjs:70](/D:/raptor-work/304/read-astra/raptor-port/scripts/held-by-runners.mjs:70) substitutes `[\s\S]+?` for each expression, requiring at least one character. JavaScript substitutions can produce an empty string.

   **Exact fix:** Change the substitution to `[\s\S]*?`. Add tests for an empty substitution that passes alone, and for an empty skipped case beside a passing non-empty case.

2. **P2 — A valid matrix entry can be silently excluded from the guard.**

   **Failure:** Add an unsharded unit entry `- project: "alternate"`. Let its report contain a skipped copy of a registered test that passes in the original project. The guard ignores the alternate report, prints only a warning, and holds the row. Removing that report altogether also produces no missing-report failure.

   **Cause:** [held-by-runners.mjs:134](/D:/raptor-work/304/read-astra/raptor-port/scripts/held-by-runners.mjs:134) recognises only unquoted project names written as the first field. Unrecognised entries are silently omitted. [Line 171](/D:/raptor-work/304/read-astra/raptor-port/scripts/held-by-runners.mjs:171) then treats their reports as harmless extras. The existing tests counting ten unit legs still pass when this quoted entry is added.

   **Exact fix:** Read the matrix’s `include` entries structurally and validate every entry before deriving report names. If retaining a restricted parser, reject any entry it cannot fully interpret; never return a partial matrix. Add cases for quoted names, reordered fields, and an added leg with a skipped test or missing report.

3. **P2 — Unknown browser statuses can pass, including the canary intended to detect them.**

   **Failure:** Keep the browser canary’s `expectedStatus` as `skipped`, but change its outcome and last-result status to unfamiliar values. The whole verdict still passes. Separately, a cited browser test with an unknown outcome, `expectedStatus: passed`, and a last result of `passed` is classified as passed.

   **Cause:** [held-by-runners.mjs:111](/D:/raptor-work/304/read-astra/raptor-port/scripts/held-by-runners.mjs:111) does not validate the reported outcome. [Line 177](/D:/raptor-work/304/read-astra/raptor-port/scripts/held-by-runners.mjs:177) searches diagnostic prose for `skip`; the text **“expected skipped”** satisfies that check even when the actual result is unknown.

   **Exact fix:** Preserve and validate the separate status fields. Accept a held browser test only with outcome `expected` or `flaky`, expected status `passed`, and final status `passed`. Give the canary an explicit skipped classification based on recognised outcome/result fields, rather than searching its explanation. Add regressions for unfamiliar outcomes and unfamiliar canary results.

**Tidiness note:** The canary title is duplicated across the guard and both canary files; its runtime check makes drift visible. The test helper `canaryPw` is unused. The verdict comment documents a `textCount` argument that does not exist. These are noted only.

**Verification:** All 29 focused tests passed. I checked the report fields against the [Vitest 4.1.10 reporter](https://raw.githubusercontent.com/vitest-dev/vitest/v4.1.10/packages/vitest/src/node/reporters/json.ts) and [Playwright 1.62.1 reporter](https://raw.githubusercontent.com/microsoft/playwright/v1.62.1/packages/playwright/src/reporters/json.ts). I found no additional defect in the current gate conditions, final required-check wiring, push filters, canary placement, or the reviewed ruling records. No live GitHub run was performed.

Rulings: none this session.

