**Verdict: all eight claims are fixed. The gate itself is sound, but two of the new tests will block other chats' ordinary edits (finding 1). Fix that before it goes live.**

HEAD read: c4bf84a54e. The scripts are unchanged since 30f2953f94. Nothing in the worktree was edited, and it is still clean.

Probes and outputs are in `D:/raptor-work/how-we-work-move/reader-fix/`:
- `unit.mjs`: the pure functions.
- `ord.mjs`: ordinary edits run against a trial copy.
- `e2e-make.mjs`, `mine.txt`, `e2e.mjs`: the self-test's own harness, with only chosen cases run plus 18 of mine.
- Rerun with `node unit.mjs`, `node ord.mjs`, `node e2e.mjs`. The last needs `TMP` set to an existing folder; I removed the one I used.

## Runs
| Run | Result |
|---|---|
| docsize-sections, docsize-stale, docsize-history, real check, side by side | all four exit 0 (sections 57 of 57; one other file showed 43 of 43) |
| Real check with `DOCSGUARD_STRICT=1 DOCSGUARD_BASE=origin/main` (as on GitHub) | exit 0, 32 s |
| 15 of the builder's limit, list and "left to guide" cases | all pass |
| My 18 end-to-end cases | all as expected |

## The claims
| # | Verdict | Case and output |
|---|---|---|
| 1 | Fixed | `- → §Alpha.` and `- Compacting → §Alpha.` both give "§Alpha … has no line". With only the part's bullet left: "§Alpha…, outside "Part one", has no line". Gap: finding 2. |
| 2 | Fixed | Page line removed, old guide line cites D1: "1 ruling left how-we-work.md … line 13: D1". Adding only the number to an old guide line is still noted. Limits: one extra word on that guide line, or the number still sitting on a list line of the page, silences the note. |
| 3 | Fixed | New D9001 on the real Compaction list line: FAIL, Compaction. The same with D9001 also in the guide: passes. A row narrowing D1033, D3191 or D2229: FAIL, Compaction. A row narrowing D2920: FAIL, Mock-ups. |
| 4 | Fixed | "How we work may grow to 39,000", "39000" and "39 000" are allowed, with the loud line. Refused: a wrong figure, a figure only in the home cell, an old ruling, D3601. "must never grow to 39,000" is also allowed. The loud line asks a reader to judge that, so I don't count it as a fault. |
| 5 | Fixed | No main, with a base of zeroes or one that is no commit, strict: fails, "size limit was not compared". Zeroes with main present, or a good base with no main: passes. |
| 6 | Fixed | Both sides hold one debt and there are now two: "line 15 D51>D52". One or none on a side, and now one: nothing. |
| 8 | Fixed | A rule under `# Retired`: D30 "unopened", and no section owns it. |
| 9 | Fixed | `38_500` reads as null, and the gate fails both "as it stands" and "at the base". CRLF line endings and a commented-out old row read correctly. |

## Findings

**1. Medium: two new tests fail on ordinary edits the check itself accepts.**
Place: `raptor-port/scripts/docsize-sections.test.mjs:460-470` and `:500-509`.

GitHub's Docs guard runs this file on every pull request, and it reads the live page and guide. Each edit below gave "check: no problem" and then test file exit 1:

| Edit | What failed |
|---|---|
| A second bullet for a section already on the list ("Typing `/reload-skills`… → §Compaction.") | line 466, "0 problems with this line gone" |
| One bullet naming two sections | line 466 |
| A list bullet wrapped onto a second line, no word changed | line 466, and a TypeError at line 504 |
| D1033 replaced by a new ruling in both files | line 507, which hard-codes "It narrows D1033" |
| A general line of the page also citing D1033 | line 507 |

- **Cost:** a chat recording a new ruling on his weekly allowance is stopped by a test about something else. The test file is also not on the notes-only list, so repairing it means that chat can no longer merge as notes.
- **Fix, first test:** read the list with `statementsOf`. For each section, remove all its bullets and expect a failure, instead of removing one bullet and expecting exactly one problem.
- **Fix, second test:** take the name from the joined statement. Pick the ruling at run time (any one cited only in one guide section), or use the made-up PAGE and GUIDE.

**2. Low: a part written slightly differently opens the whole section, silently.**
Place: `docsize-rulings.mjs:703`.
- `→ §Alpha, only the part "Part one"`, `→ §Alpha — only its part "Part one"` and the unquoted form all give no problem as the section's only bullet. The rest of the section then has no line, unseen.
- **Fix:** if the text after "→ §X" starts with "only" (after a comma or dash) and the pattern does not match, fail with the exact form to write.

**3. Low: the failure for a lost part does not say the other way out.**
Place: `docsize-rulings.mjs:745`.
- I folded the "Recording or changing a ruling" bullet into the other rules-diet bullet and kept every moment. It fails and says only "add a bullet".
- The code also accepts the surviving bullet naming the part.
- **Fix:** add that to the message.

**4. Low: a renamed section leaves a dead name on the page.**
- I renamed "Walks and his PC" in the guide and on the list. The page's own line "When-needed guide: §Walks and his PC." stayed, and the check passed.
- There are eight such lines, two sections named on one of them.
- **Fix:** have `pointerProblems` also check the names on lines opening "When-needed guide:".

**5. Low: a section name holding a comma can never be matched.**
- "§Power cuts, storms and heat" is read as "§Power cuts". The message then says to write the heading's name, which was already done. The older pointer pattern has the same limit.
- **Fix:** match the longest section name at that place, or say in the message that names hold no comma, full stop, colon or bracket.

**Not from this fix, but it can stop chats now**
- D4486's row says it "replaces D4368's reading", and D4368's row carries no mark for it.
- Measured from `ae5ca75081`, the check fails on exactly that. `origin/claude/intime-n1-n2` forks there.
- From the code (docsize.mjs:826 and 891), a branch forked before D4486 will meet this while bringing main in, until the merge is committed. I did not run a real merge to confirm it.
- **Fix:** write the mark in D4368's row.

## False failures looked for
These pass end to end:
- a new ruling on the page
- a new ruling in the guide, on an old branch bringing main in
- an old fork with a raised limit bringing main in, both mid-merge and committed under strict (it is refused only if it keeps its own higher limit)
- main after the merge, by push and by hand
- a section branch bringing in a batch that holds newer main

A reworded list line also passes both the check and the test file. The real check measured from `1dc82c176d` exits 0.

A new guide section with its list line passes the gate, but the older test "every section of the real guide has its words" fails until the section is added to `SECTION_WORDS`. That was already so and looks deliberate, but it also makes the job more than notes.

## Changed test expectations: none weakened
- **Raise under any new ruling:** was allowed, now refused unless its row names the page and the figure. This is a true reversal, stricter, under D4501. The old setup is kept as a case that must fail.
- **A raise citing a number that is no ruling:** now needs the specific message. Stricter.
- **"No line pointing to it":** the wording checked now includes the list's heading. Stricter.
- **Self-test case "limit unchanged since the base":** removed as a separate case. The first case has the same setup and still covers it.
- **Made-up pages in the sections, stale and self-test files:** moved to the new list shape, because the old "open … §X" lines now rightly fail (D4500). The old pointer form is still tested by the comma case.

## Not checked
- The whole docsize-selftest, as you asked, and the recorder's three cases (`backlog-archive.mjs --rulings`). I read only its one-line wording change.
- GitHub's Linux run itself, and the "download history" and "prove" steps on this branch. Only their tests ran.
- A base as old as 13 Dec. That run was very slow and I stopped it.
- Whether the 50 rulings named in the real run's note are truly carried whole in the guide. That is a reading of the rules, not of this code.
