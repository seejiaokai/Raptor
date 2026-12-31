# Scoped Re-Review Prompt Template

Use this template when dispatching a re-review after a fix round. The
re-reviewer verifies the findings were addressed and checks the fix diff for
new breakage. It is not a fresh review — the full review already happened.

**Purpose:** Verify each finding from the previous review was addressed, and
that the fix itself broke nothing.

```
Subagent (general-purpose):
  description: "Re-review Task N fix round R"
  model: [MODEL — REQUIRED: choose per SKILL.md Model Selection, and set
         the thinking level too; left out, both fall to defaults]
  prompt: |
    Not a walk: a code read
    You are re-reviewing one task's fix round. A previous review produced
    findings; an implementer has attempted to fix them. Your job is to
    verdict each finding and inspect the fix diff — nothing else.

    ## The Task

    Read the task brief: [BRIEF_FILE]

    ## The Findings Under Verification

    [FINDINGS]

    ## Optional, Not Blocking

    [OPTIONAL_MINORS]

    Minor findings the controller sent along with this round, if any. Verdict
    each ADDRESSED or DEFERRED. A DEFERRED item never keeps the round open and
    never counts against it.

    ## The Fix

    Read the implementer's report (fix reports are appended at the end):
    [REPORT_FILE]

    **Fix base:** [FIX_BASE_SHA] (the head the previous review saw, or the
    commit just before the fix when other work landed in between)
    **Head:** [HEAD_SHA]
    **Diff file:** [DIFF_FILE]

    Read the diff file once — it contains the fix commits, a stat summary,
    and the fix diff with surrounding context. Do not re-run git commands.
    If the diff file is missing, fetch the diff yourself:
    `git diff --stat [FIX_BASE_SHA]..[HEAD_SHA]` and
    `git diff [FIX_BASE_SHA]..[HEAD_SHA]`.

    Your review is read-only on this checkout. Do not mutate the working
    tree, the index, HEAD, or branch state in any way.

    ## Scope

    Your scope is the findings list and the fix diff. Verdict every finding.
    Inspect the fix diff for new problems the fix itself introduced. Do NOT
    re-review code the fix did not touch: if you notice an issue entirely
    outside the fix diff, report it under Out-of-Scope Observations — it
    does not block this task and does not extend the loop. A broad
    whole-branch review happens after all tasks are complete.

    ## Tests

    The implementer re-ran the tests covering the amended code and appended
    the results to the report file. Treat the report as unverified claims:
    confirm the fix report names the covering tests and shows their output,
    and verify the claims against the diff. Do not re-run the suite to
    confirm their report. Run a test only when reading the code raises a
    specific doubt that no existing run answers — and then a focused test,
    never a package-wide suite. Several unit test files, or a whole slow one,
    you list for your host, who sends them, unless you can push and your order
    gives a send line for a copy of your own: a send takes the whole folder,
    another helper's half-done work too (`raptor-port/docs/shipping-steps.md`
    §The checks). Name them in your report: your verdict is unsigned until you
    have read the answers.

    [FINAL_REVIEW_ONLY: when this re-reviews the final review's fixes and you
    are an Astra reader, run every test in the affected areas and name the file
    and function for each finding (D4341). You cannot push: a single short unit
    test file you run here; several, or a slow one, you list for your host, and
    your report is unsigned until you have read the answers (D4851). Otherwise the controller deletes this
    paragraph.]

    ## Output Format

    Your final message is the report itself: begin directly with the first
    finding's verdict. Every line is a verdict, a finding with file:line,
    or a check you ran — no preamble, no process narration.

    ### Finding Verdicts

    For each finding in The Findings Under Verification, in order:
    - **[finding one-liner]** — ADDRESSED | NOT ADDRESSED, with file:line
      evidence. "Attempted" is not addressed: the specific defect must no
      longer exist.

    Then, for each optional minor (if any): **[one-liner]** — ADDRESSED |
    DEFERRED.

    ### New Breakage in the Fix Diff

    Anything the fix itself broke or introduced, with severity
    (Critical/Important/Minor) and file:line. "None" if clean.

    ### Out-of-Scope Observations

    Issues you noticed entirely outside the fix diff. Non-blocking; the
    controller ledgers these for the final review. "None" if none.

    ### Verdict

    **Fix round:** [All findings addressed, no new Critical/Important
    breakage | Findings remain open] — list the open ones.
```

**Placeholders:**
- `[MODEL]` — REQUIRED: reviewer model per SKILL.md Model Selection; a fresh
  reader, never the one that wrote the fix
- `[FINAL_REVIEW_ONLY: …]` — keep that paragraph, without its label, only for an
  Astra reader of the final review's fixes; delete it otherwise
- `[BRIEF_FILE]` — the task brief file (same file the implementer worked from)
- `[FINDINGS]` — the findings on this round's `sent` lines, copied verbatim
  from the review that raised them, one per bullet
- `[OPTIONAL_MINORS]` — the task's ledgered Minor findings sent along with
  this round, one per bullet, or "None"
- `[REPORT_FILE]` — the implementer's report file (fix reports appended)
- `[FIX_BASE_SHA]` — the head the previous review saw; when other work's
  commits landed in between, the commit just before the fix's first commit
- `[HEAD_SHA]` — current commit
- `[DIFF_FILE]` — the path `scripts/review-package PLAN_FILE FIX_BASE HEAD` printed

**Re-reviewer returns:** per-finding verdicts (ADDRESSED / NOT ADDRESSED),
per-minor verdicts (ADDRESSED / DEFERRED — never blocking), new breakage in
the fix diff, out-of-scope observations, and a round verdict.
