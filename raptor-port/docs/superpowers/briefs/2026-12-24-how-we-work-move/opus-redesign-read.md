**Verdict on ab24e74310: nothing must be fixed before the owner's go-live word.** I found five low-severity points, all of which can be filed. The section tests passed (60 of 60). The real check ended "docsize OK — every record accounted for". The worktree is clean; I edited, committed and pushed nothing there.

Your message about the slow `git grep` pattern: understood. I did not start it again, and finished the pointer check with plain-word searches on named files.

**1. The five moved rules: RIGHT**
- All five lines are identical before and after, and the rest of the guide is unchanged (`p1.mjs`).
- The page's list line (line 26), its "When-needed guide:" line (line 36), D4500's full row, the project guide map and the file map all name the new section correctly. No live pointer still uses the old "only its part" form.
- **Low, file (older than this commit):** D3448's full row (`.claude/decisions-full/how-we-work.md:131`) still gives its home as the page's §Records, "the line of D3244". That rule now stands only in the guide.
  - Fix: name §Recording or changing a ruling there.
  - D3244's and D4349's rows name only §The rules diet. That is incomplete, not wrong, because that section cites both too. Add the new section to them in the same edit.

**2. Dropping a section's last line, and rewording the list: RIGHT, with one small mismatch**
- I dropped the last line of each of the 12 sections in turn. Every time the check failed (1 problem) and the live-page tests failed (2).
- Both also fail when:
  - the arrow becomes "see";
  - the line is hidden in a comment;
  - the line is moved under another heading;
  - the list's heading is reworded;
  - the guide's section is renamed;
  - the words before the arrow are removed.
- 14 ordinary rewordings pass both. They include reordering, splitting a bullet, wrapping, star or numbered bullets, "only when he is away", "only its part …", two arrows, a sub-heading in the list, and a bullet that opens nothing.
- These four fail both, loudly and in agreement: the name in bold, the name in quotes, two names after one arrow, and a one-word moment. I would leave them.
- **Low, file:** one edit passes the check but fails a live-page test.
  - Case: add to the Compaction bullet "The night's part: `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs."
  - Result: the check reports 0 problems, but the test "a new ruling on any line of the real page's list…" fails.
  - Cause: `saidOn` (`docsize-rulings.mjs:700`) reads the file-name form before the arrow, so the line counts as Overnight runs. A new ruling on that bullet would also be sent to the wrong section.
  - Fix: put the ARROW names first in `saidOn`.

**3. "When-needed guide:" lines: RIGHT for every shape on the page today (8 lines)**
- Wrong names are caught after "and", "/", a bracket, a quote mark, the guide's own file name, and in a bullet. The commit's own tests cover "or", "&", a full stop and bold.
- Another file's § straight after its name in backticks is left alone.
- **Low, file: wrong names that slip through.** None is on the page now.
  - "When-needed guide: for `/overnight`, §Nope." is missed because any backtick before the § counts as another file (`docsize-rulings.mjs:706`). Fix: require `.md` before that backtick.
  - "When-needed guide (two sections): §Nope." and "When-needed guide — §Nope." are not read as guide lines (`:705`).
  - "→ §Compaction and §Nope." in the list: the second name is not checked. This was so before the commit.
- **Low, file: right lines wrongly failed.** These fail loudly, so the writer sees them.
  - "`bug-check-order.md` §5 and §6" fails on §6.
  - "`bug-check-order.md`'s §5", "`bug-check-order.md` (§5)" and a file name without backticks also fail.

**4. Code and tests taken out: RIGHT, no guard that still matters was lost**

| Removed | Judgement |
|---|---|
| Test: a line opening one part, and the part keeping its line | Right to go; the feature is gone. Its "section with no line" case is kept in the new "words after a section's name" test |
| Test: a part worded another way fails | Right to go; it was the source of the false failures. Its phrases are now tested as passing |
| Test: a part's line gone names both ways out | Right to go; that message no longer exists |
| The tests' own reader of the list (`realList`, `opensOf`) | Safe to go. The tests now use the check's own reader, so they could share its mistake, but the made-up-page tests cover that |
| The base-page argument to `pointerProblems` | Used only for parts |

- To test that shared-mistake risk, I broke the check in 14 separate places in a small copy (`p4.mjs`). The section tests caught all 14.
- What the design gives up: a list line saying "its first part" now counts as opening the whole section. A rule added elsewhere in §Order of work would therefore pass, although the page sends readers to its first part. The code comment says this on purpose.

**5. The new SECTION_WORDS entry: RIGHT, narrow enough**
- Across the page's last 400 first-parent changes, the only added lines opening with these words were the rules now in this section and the list's own line for it. There were no false hits.
- Not caught, correctly: "Before asking him anything, search the rulings", "When two chats' ruling numbers clash…" and "A ruling's full row carries…".
- It can over-reach on a made-up line such as "When a new ruling that changes the app arrives mid-build, stop and re-plan". That fails as "likely" this section, and the message gives the way to declare it as binding every chat. Acceptable.
- It misses "A ruling that clashes…", "Clashing rulings…" and "Recording a ruling comes before…". Optional widening, `docsize-rulings.mjs:652`.
- **Low, file: a side effect of the split.** Case: a general line on the page carrying a new ruling whose full row says it narrows D3244.
  - Before the commit it failed, naming §The rules diet. Now nothing is said.
  - Cause: D3244 is cited in both sections, so neither owns it (the `owner` map in `sortProblems`).
  - D90, D201, D970 and D3448 moved correctly to the new section. D3244 is the only ruling that lost its tie.
  - It is partly covered: a new line opening "A new ruling that changes…", or a full row naming the section, is still caught.
  - Fix: when two sections cite a ruling, name both ("§A or §B") instead of dropping the clue.

**Not checked**
- The self-test, unit suite, build and browser, as you asked.
- The Stop hook run for real. I only read that its patterns still match the two remaining messages.
- A real merge of `main`.
- Pointers in the archives and in older plans and briefs.
- Whether the rules themselves are right, and any earlier commit on the branch.

Probes are in `D:/raptor-work/how-we-work-move/reader-redesign/`: `p1.mjs` to `p4.mjs`, `p2.txt`, `real.txt`, `old-rulings.mjs`, and `mini/`, a five-file copy rather than a clone.
