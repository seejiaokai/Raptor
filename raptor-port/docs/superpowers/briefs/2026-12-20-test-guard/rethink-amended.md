# The test guard's design, amended by its author after two blind reads (20 Dec 26; his D4302) — whole; it wins over rethink-design.md where they differ

**Verdict: sound inside the limit. I agree with both removals; each needs one small thing beside it.** One exception is left (imports); the adding rule is unchanged. Tried on a patched copy, `D:\raptor-work\494\rethink\b2\test-guard.mjs` (lines marked AMENDED); the files named below sit beside it.

**1. Reasons: yes, plus the live side.** A `Test-change:` line on commit C covers all its file's flags only if the file is the same blob at the head as at C (absent at both counts; with `--worktree`, the working file) AND its live copy is the same blob at merge-base(base, C) as at merge-base(base, head). Otherwise print the old line and ask again. Delete flag identities, the replay and its caches. `<reason>` is no reason.
- Why: live adds a test to the file, the merge keeps the branch's copy, and head-only equality covers the dropped test (`b2\amend.test.mjs`). With both, flags depend on those two blobs alone.
- Repeats: msq (980 commits): 43 of 80 flagged files changed again after first being flagged, 89 times (34 at merges). draft-count (231): 5 of 18, 8 times. A reason written once the pull request is ready repeats only if the file or its live copy changes.

**2. Titles: yes for the decision; the report needs one step.** The title joins the shell; all four cases you named close. But a renamed test then prints one flag showing only the rename: 136 of msq's 339 flags (21 of draft-count's 61) would go unlisted. So, for the report only, where a list does not stand: after the three pairings, pair in order leftover statements of one node type holding equally many bodies; flag the old one's own line (bodies shown as `{…}`), then compare the bodies. Every leftover old statement is still flagged; drop the step and only the listing suffers.
- Remaining: two tests of one title in one list (none in 1,279 files); `it.each` is one statement, reported the same way; same-shaped untitled blocks (1,751): a flag may sit on the other copy, never vanish.
- Identical-first when everything stands: no. Old [A, B], new [B, A+, B+] stands, yet it would print A as lost.

**3. The rest, in the copy**
- A new test's own callback: only it/test/describe with the modifiers listed there. Closes `test.step` and titled hooks.
- Peel `!`, `as`, brackets, `?.` round a callee; read test[`skip`]; count a local function's default arguments.
- Imports: type-only (statement or name) is another name; every import not `import type` also stands on its source alone (the project keeps those running). No new asks measured.
- Report: squeeze spaces only outside quoted and template text.
- Trial: no `origin/main`, or a shallow copy: "Trial count unknown", never a number; the comparison still runs.
- Workflow: `b2\wf-step.sh` and `b2\wf-selftest.sh` warn when the guard prints no "Test guard" line or its tests fail; 7 cases pass under `bash -e`.

**Counts, built → amended**
- Softenings caught: 5. Files asked: last 15 merges 15 in 6, msq 80, draft-count 18, unchanged (flags 272 → 339 and 51 → 61).
- 98 ordinary commits: 199 files in 60 → 205 in 65; the six are title edits.
- 53 earlier cases as wanted: 45 → 45, the same 8 differ. Property probe: 2,801 of 2,817 → 2,888 of 2,890.
- The build's 125 tests: 119 pass; rewrite "title alone is free", "Trial: 0", three partial-cover reason tests ("reasons add up" now asks), one wording.

**Of the 17, 15 pass; two stay red as written.** "The workflow warns" needs the workflow step (its assertions pass in my copy). Reader one's "truncated trial history" wants a shallow copy refused; reader two's wants it compared, count unknown. They contradict; I followed your brief.

**Header:** drop "title edits" from the free list and "misleading titles" from the blind spots; add the reason rule in one line; add blind spots: names built at run time (`test['sk' + 'ip']`), same-titled tests or same-shaped blocks, a shallow copy.

**Not checked:** Astra's fix; any run on GitHub; reasons on a real branch (none carries one; 11 made-up histories); unusual merges; the 53 by exit status only; flags read closely on two merges and six commits; whether a shallow copy can mislead the comparison.
