# Build order: a published day's printed marks, brief setting and kept warnings, counted change by change (step 2b)

[DRAFT-COUNT-HANDOVER], chat 600, 26 Dec 26, for the chat that finishes the better "N pending" (his "B": it goes live in this release). Built by a fresh Opus on high thinking. High risk: a published day's count, beside what the four signatures bind to.

**The spec, already read blind three times:** `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/build-plan.md`, "Step 2b" (its tests, its safeguards, its change), and `design.md` §4.3 and §7 beside it. **His rulings, whole rows** (`grep -hE '^\| (D4205|D4208|D4194|D4291|D4293|D4295|D4207|D186|D185) \|' .claude/decisions-full/*.md`): D4205's nine cases and D4208 decide wherever the plan and a ruling differ.

**What has changed since the plan was written:**
- "New" leaves the app whole in the same release (his "We can take out new", 26 Dec 26; D4585 once recorded). Build nothing for "new": skip every line of the plan about "New to you", a dot, or marking seen.
- "Pending" is switched on alone, in this release, not at a joint switch. The switch (`engine/unitswitch.ts`) stays off while this is built; turning it on is a commit of its own, the host's, after the reads.
- Step 6a part 1 is built: the record of who last changed the brief setting, and when (commits 4e32b9a231 and ba91e26f6c).
- Step 2 stands as rebuilt by `2026-12-24-draft-count-step2-redesign.md` and `…-fix-2-report.md`.

**Must not move:** with the switch off, one byte (the golden and side-by-side tests); `warnDelta`'s one stored entry, its address and fingerprints, and `pd`, on or off; an issued amendment's number; `frozenInputMatch`, `CASES`, `randomDay`, `pendbefore.ts`.

**The words and the look:** the brief setting's line as drawn on DR5 of D4295 (`D:/raptor-work/493/page/index.html`, `#DR5`). Any words not in the drawing or a ruling are a draft: list them in the report for a different fresh Opus to review.

**Beside you:** another helper mends `engine/ownparts.ts` and its tests in its own copy; another chat takes "new" out of `ui/changesmodel.ts`, the headings and the changes window. Touch none of those. In `ui/pendlist.ts` and `engine/publish.ts` change only what this needs, and list the functions you changed.

**How:** failing tests first, seen failing for the reason given; one unit test file a command; `npx tsc -b`; `npm run lint:changed`; waits of 4 minutes at most; no browser, no push; files by the file tools. Then try to break it: two people and a kept warning at once, someone posted out whose CAT also changed, a day signed before the change, a crowd-only person, SANS on the day's own date, a deleted person, a reload and a second amendment.

**Report**, at most 700 words: what was built and where; each of the nine cases with its number and its lines; what failed before and passes now; the safeguards' results; draft words; functions changed in the two shared files; what you did not check; a `FIND <n> | TODAY | …` line for any fault met.
