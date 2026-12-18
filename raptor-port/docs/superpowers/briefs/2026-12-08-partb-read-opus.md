Read of an exported copy of commit cd834433a

I worked only in D:\raptor-work\318\read-opus and changed nothing. I ran `node --test raptor-port/scripts/held-by-tests.test.mjs` (70 of 70 pass) and short probes of `carries`/`explainTitle` from a script in my scratchpad. I did not run docsize-selftest.mjs, because it writes temp folders; I read it instead. One limit: the copy has a single commit and no `main`, so I could not diff against main. I read each named file whole where it touches Part B.

## The check

**C1 — A skipped copy of a title can carry the mark for the running copy (a ruling counts as held while the test that runs lacks the number and the words).**
- Input, file `src/x.test.ts`:
  `it.skip('counts', () => {\n  // D512 — ask him before changing\n})\nit('counts', () => {})`
  with the register entry `Held under D3380: D512` citing `counts`.
- What happens: `carries` returns `[]`, because it takes any declaration of the title (held-by-tests.mjs, `carries`: "of the title … [] when one test of the title carries all"). Meanwhile `checkRegister`/`explainTitle` call the title held, because the running copy is the one it reads. The runner guard also passes, since a `counts` test ran and passed. So D512 needs no page line, but the only test that runs has neither the number nor the words.
- Cause: `carries` loops over `scan(toks).decls` without each test's state. The test "carries: of two tests of one title, one that carries is enough" locks this in.
- Fix: in `carries`, keep only declarations whose `testsIn` state is `held` (both lists come from the same `decls` filter, in the same order, so they can be paired). Failing test:
  `assert.deepEqual(carries("it.skip('counts', () => {\n  // D512 — ask him before changing\n})\nit('counts', () => {})\n", 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])`

**C2 — A comment at the end of the previous test's closing line counts as "just above" the next test.**
- Input: `it('a', () => {\n}) // D512 — ask him before changing\nit('counts', () => {})`
- What happens: `carries(src,'counts',['D512'])` returns `[]`, so `counts` is credited. Test `a`, which the comment was written for, is refused.
- Cause: the backward walk in `carries` checks only the gap after the comment (only whitespace, at most one line break). It never checks that the comment starts its own line.
- Fix: also stop the walk unless the text from the start of the comment's line up to the comment is only whitespace, or the comment sits on the test's own line with no line break in between (this keeps `it('a'…); /* … */ it('counts'…)` working). Failing test: the input above should return `['D512','the words "ask him before changing"']`.

**Checked and sound:**
- Titles with `\'` escapes and with `${…}` match exactly as `checkRegister` matches them.
- CRLF line endings work, for line comments and for block comments with ` * ` lines.
- A comment between two tests on one line goes to the second test.
- A describe-level comment is refused, which is the rule as written.
- A missing test or file is a problem.
- The old finder cannot rescue a mark: the self-test scenario with `elsewhere: true` and the pageDebts case both fail for that reason.
- Malformed marks, two marks in one entry, and a mark with no test all fail loud.
- Unmarked rulings, look-only rulings and the "Built, held by tests" trial line follow the same paths as before.
- The gate and the recorder both call `heldUnder(...).marks` into `pageDebts`. One small difference: the recorder drops `heldUnder().fails`, so for a malformed mark it prints "state it on the page" instead of naming the bad mark. The gate does name it.
- Each new test fails for the reason it claims, except the one under C1, which asserts the hole.

## The words

**W1 — The steps file was not updated for D3430.** shipping.md orders every chat to "open the section a line names… never from memory". But raptor-port/docs/shipping-steps.md §"Push" and "merge live" (lines 16–19) and its exemption bullet (lines 189–191) still say a notes-only pull request "goes live by itself once its run is green", with no trial. A chat following the order reads the old rule. Fix: add the trial sentence to both places, citing D3430 (D201).

**W2 — The agent's reading is not marked.** D3430's row says "a chat whose whole work is notes merges them once, at its close" is "the agent's readings, not checked with him". shipping.md line 18 states it as plain rule. Fix: add "(the agent's reading)". Two smaller points:
- D3431's row is itself "the agent's reading of the four short messages", and its line (line 30) is unmarked too.
- Line 108's "only a change of notes merges by itself, on trial till 15 Dec with its job" can be read as "merges by itself, together with its job". Suggested wording: "…merges by itself — till 15 Dec only with its job's merge (D3430)".

**W3 — A safeguard was dropped from the How we work [RULES-PAGES-TIGHTEN] line (line 122).** The old line had "on his word after a report of hours, runs and allowance". The new "sorting paused" keeps neither that nor D3397's "restarts only on his word". D3397 narrows D3394, whose per-section word and report "otherwise stand". Fix: "sorting paused till his word, then a section at a time on his word after a report of hours, runs and allowance". The page is at 43,596 of its hard 43,600 bytes, so this needs tighter wording elsewhere or his word for a raise (D1932).

**W4 — Rule text left behind (D201).**
- how-we-work.md line 26 still says "The list is never shrunk by moving a live ruling out: each stays stated in a file that loads… only replaced… restated… spent permissions leave". D3380/D3393 (held rulings stay live off the pages) and D3399 (which sets aside D136 for the lines he ticks) contradict it, and it is not cited for either.
- raptor-port/docs/how-we-work-when-needed.md §The rules diet (line 25), which how-we-work line 13 says to open before changing how the rules are kept, still gives the unpaused order. It lacks D3397's pause, its scheduler-only move of unbuilt lines and D3399's ticked list.
- DECISIONS.md, step 3 for a converted area, says "a look-only choice aside", with no held ruling beside it.
- Fix: rewrite each to cite D3380, D3393, D3397 and D3399.

**Checked against the full rows and fine:**
- DECISIONS.md's paragraph "A ruling held by tests" matches D3380, D3393 and the plan §2, and its GitHub-run point is marked as the agent's reading.
- The pointer in record-decisions.md and the row in doc-structure.md say the same.
- D3398's wording in DECISIONS.md step 2 and record-decisions.md matches its row and keeps the fresh reader for rulings that still govern.
- The two raised ceilings (DECISIONS.md 152, actual 151; record-decisions.md 95, actual 94) carry their reasons.

Nothing else found.