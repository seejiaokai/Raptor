# Read brief — [HOW-WE-WORK-SHORTEN], the fix round (chat 336, 10 Dec 26)

You are a fresh reader of one fix round, by his word D3482 ("u can ask fresh astra instead" — a fresh Astra run in place
of a fresh Opus reader, for this fix round only). You have not seen the first two readers' reports; do not look for
them, and read nothing under `D:/raptor-work`. Read only; change no file; do not commit or push.

## What you read

The checked-out branch `claude/how-we-work-shorten-336`. Its one commit moved five blocks whole from the general
rulings page, `.claude/rules/decisions/how-we-work.md` (loaded in every chat), to the when-needed guide,
`raptor-port/docs/how-we-work-when-needed.md` (opened by section, never loaded), leaving pointer lines on the page —
his D3475: `grep -h '^| D3475 |' .claude/decisions-full/how-we-work.md`. The first brief, for background only:
`raptor-port/docs/superpowers/briefs/2026-12-10-how-we-work-shorten-read-brief.md`.

**The fix round is the uncommitted change on top of that commit: `git diff HEAD`** (long lines: add `--word-diff`).
The page as it stood before the whole job: `git show origin/main:.claude/rules/decisions/how-we-work.md`.

## The findings the fixes answer

Two readers, each blind to the other, read the move. Neither found a moved line lost or changed. Their findings, and
the fix made for each:

1. The React Doctor pointer line dropped a standing exception of the moved lines (the tests' and other scripts' notes
   of copying data the old way are left as they are — D1716, D2752). **Fix:** the clause is back on that pointer line.
2. D499 was cited beside the outside-tools rule, which it does not set; its own sentence had left the page. **Fix:**
   "Codex alone uses the proportional framework [D499]" is back, on the third §Order of work pointer line.
3. The "merge as one pull request" pointer dropped "checked once, each keeping its own check and evidence". **Fix:**
   restored, on the fourth §Order of work pointer line.
4. The pointers kept "nothing is restructured outside an approved item" but dropped the Leave War hold stated with it
   (its saved-data reading waits for the database step; its link to the schedule stays whole unless a later feature
   must work heavily inside it, a new question for him then — D493, D486). **Fix:** stated on the fourth §Order of
   work pointer line; to make room under the page's 600-character limit for a line, the backlog-list sentence (D1024)
   moved from the fourth line to the second, unchanged.
5. Two rules the moved lines marked "(the agent's reading)" — the SWiFT kit's own files stay out of the public project;
   Vercel stays on the free plan — were stated on a pointer line with no mark. **Fix:** both marks are back.
6. `DECISIONS.md`'s steps for a converted area listed only the guide's four old sections as the place a new general
   ruling is stated in full. **Fix:** the four new sections are named there.
7. The guide's opening did not name "taking up or updating an outside skill, guide or tool" among its moments.
   **Fix:** added.
8. Full rows whose "where it lives" cell named the page for a line that has moved. **Fix:** 38 rows in
   `.claude/decisions-full/how-we-work.md` — those whose home cell names the page and whose ruling no line that stayed
   on the page cites — each got one sentence appended, naming the guide's section.
9. The page's size limit in `raptor-port/scripts/docsize.mjs` follows the page's new size (40,691 bytes; limit 40,700).

## What to answer

1. Is each fix right and complete — does each corrected pointer line now say what the lines it replaced said (compare
   with `origin/main`'s page), with every ruling cited beside a rule that ruling sets?
2. Did any fix break something beside it — a ruling number dropped or newly misplaced, a line over 600 characters, a
   clause that now reads differently because it moved between lines, the "Until that fix is live…" line still plainly
   referring to the line above it?
3. The 38 appended sentences: is each true (the ruling's line is in the section named), and was any row wrongly
   included or left out?
4. Anything in `DECISIONS.md`, the guide's opening or the `docsize.mjs` comment that is now untrue?

A finding counts only with a concrete failure (what would go wrong, for whom, when), its cause and its fix, with file
and line. Say plainly if you find nothing. Keep the report short: findings first, then one line per question above.
