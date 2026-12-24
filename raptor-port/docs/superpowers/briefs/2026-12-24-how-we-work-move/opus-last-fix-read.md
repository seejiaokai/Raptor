**Read of `102f0c54c5` (scripts only): no high or medium finding, four low ones.** Claims 3 and 5 are fixed. Claims 1 and 4 are fixed for the cases named, with gaps. Claim 2 is only partly fixed, and it broke an ordinary sentence.

`docsize-sections.test.mjs` passes 61 of 61. `docsize.mjs` says OK. I ran both in the worktree, which is still clean at `102f0c54c5`. The probes ran on a copy of the scripts and the two documents in `D:/raptor-work/how-we-work-move/reader-last/` (`p.mjs`, `q.mjs`, `m.mjs`, `r.mjs`, copy in `w/`).

## Findings

**1. LOW-MEDIUM, claim 2, new false failure: any "only" straight after a section's name fails.** `raptor-port/scripts/docsize-rulings.mjs:726`
- **Case:** on the real page I changed `→ §Overnight runs.` to `→ §Overnight runs, only when he is away.` The old check passes it. The new one fails with "opens only a part of §Overnight runs, in words the check cannot read… write it exactly so: → §Overnight runs, only its part…". That advice is wrong here, because no part was meant.
- **Also fail on the made-up page:** `, only if the guard refuses`, ` (only once a chat)`, ` only after his word`, `; only he may switch it off`, ` — only-once jobs aside`.
- **Knock-on:** live-page tests 14 and 50 fail too.
- **Cause:** the pattern `/^[\s,;:(—–-]*only\b/i` never looks for a part.
- **Fix:** see finding 2; one change covers both.

**2. LOW, claim 2 still broken for several "only" forms: the whole section is opened silently.** Same line, 726.
- **Case:** on the real page I loosened the one part line to `→ §The rules diet. Only its part "Recording or changing a ruling".`, then to `→ §The rules diet, its part "Recording or changing a ruling" only.` Both pass with no message.
- **Also pass on the made-up page:** `, the part "Y" only`, `, "Y" only`, `, under "Y" only`, `, and only its part "Y"`, `, but only its part "Y"`, `, **only** its part "Y"`.
- **Effect:** `part` is null, so the line counts as opening the whole section. If it were that section's only line, rules outside the part would count as opened. Today the diet has a second line that opens it whole, so nothing is hidden now.
- **Fix (I did not run it):** set `unread` when there is no exact form and the words after the name, up to the next `→`, hold "only" together with either "part" or "parts", or one of that section's own `### ` names. That should catch these forms and let finding 1's sentences through. Add both groups to test 58.

**3. LOW, claim 1 still broken for some edits the check accepts: the live-page tests fail.** `raptor-port/scripts/docsize-sections.test.mjs:461-475` and `:514`

In each case below `pointerProblems` returns nothing, yet a test fails:

| Edit to the real list | Test that fails |
|---|---|
| A follow-on bullet, `- Of that section: …` (the shape the made-up page itself has) | 53 |
| A bullet with no arrow, `- No moment here fits: search the guide by its words.` | 53 |
| `→§Compaction` (no space) or `→ §design jobs` (small letters) | 50 and 53 |
| A `### ` subheading inside the list | 50 |

- **Cause:** at line 514, `opensOf(...)[0]` is undefined for a bullet that opens nothing. `opensOf` (467) wants the exact text `→ §Name`. `realList` (463) ends the list at any heading, while the check ends it only at `#` or `##`.
- **Fix:** in test 53 skip bullets whose `opensOf` is empty. Match with `→\s*§\s*`, ignoring case. End the list only at `#` or `##`.

**4. LOW, claim 4 incomplete: a wrong name goes unchecked after any joiner but a comma, a semicolon or "and".** `docsize-rulings.mjs:705`
- **Case:** on the real page, `When-needed guide: §Compaction or §Nightly runs.` passes.
- **Also pass on the made-up page:** `§Compaction. §Night runs.`, `§Compaction (its set-up) and §Night runs.`, `§Compaction & §Night runs.`, `§Compaction, also §Night runs.`, and a bold `**When-needed guide:** §Night runs.`
- **All eight such lines on today's page are read correctly.** The gap matters only if someone words one differently.
- **Fix:** also accept `or`, `&`, `also`, a full stop and a bracketed aside between names. Or fail a guide line with anything left after its last name except a full stop, unless another file is named.
- **"Nothing else is caught" holds** for another file's § after `and` plus that file's name. It does not hold for `When-needed guide: §Compaction, and §2a of the order.`, which fails as "§2a of the order". That wording is unlikely, so I would leave it.

## Claim by claim
1. **Fixed for the five edits named.** Each passes both the check and all 61 tests: a second bullet, one bullet with two arrows, a wrapped bullet (also wrapped inside the name), D1033 and D3191 replaced throughout, and a general line citing D1033. Finding 3 is what remains.
2. **Partly fixed, and it broke something:** findings 1 and 2.
3. **Fixed.** Both ways out are named, and the second one works when a line still opens the whole section. If every line left opens only another part, writing the name in still fails on the separate "outside "Part one"" message. That failure is right and shows from the start.
4. **Fixed for commas, semicolons and "and":** finding 4.
5. **Fixed.** A name with a comma, a full stop, a colon and brackets is read in the list, on guide lines and on "Of §X:" lines. The longer name's line does not open the shorter section, nor the reverse.

## What you asked me to look for
- **Does the live-page test still fail when a section loses its line?** Yes. With the §Secrets and the repo bullet removed, tests 14 and 50 fail. With the missing-section report cut out of the check, tests 14, 50, 51, 52 and 61 fail.
- **A loop that never ends:** none. Each pass uses up at least one §. Lines of 20,000 § signs or joiners, or 5,000 names, finished in under 0.4 seconds.
- **A test that passes when it should not:** two small cases, neither a fault in the check.
  - Dropping only the real page's part line no longer fails the live-page test, as the old line-by-line version would have. The real check, compared with the base, still fails it, and tests 52 and 59 cover it on the made-up page.
  - No test covers a bullet with two arrows. A check changed to read only the first arrow still passes all 61. One extra assertion would close that.

## Not checked
- The self-test, the unit suite, a build and a browser, as you asked.
- `OUTSTANDING.md` in the same commit, and whether the page's and guide's rules are right.
- The full `docsize.mjs` run against each changed page. My edits went through the pointer check and the sections tests only.
- The suggested fixes: none has been run.
