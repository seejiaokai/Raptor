# Read brief — [HOW-WE-WORK-SHORTEN], one removal round on the general rulings page (chat 336, 10 Dec 26)

You are one of two readers, each blind to the other. Do not look for or read any other reader's report, and do not
read `HANDOFF.md`'s chat 336 block if one exists. Read only; change no file; do not commit or push.

## What changed

Branch `claude/how-we-work-shorten-336`, against `main`: `git diff origin/main...claude/how-we-work-shorten-336`
(a long-line diff: add `--word-diff` or read the files). It changes:

- `.claude/rules/decisions/how-we-work.md` — the general rulings page, loaded in every chat. Five blocks left it, each
  replaced by one or more new pointer lines.
- `raptor-port/docs/how-we-work-when-needed.md` — the when-needed guide, opened by section, never loaded. The blocks
  arrived under four new sections at its end (§Order of work, §Secrets and the repo, §Multi-squadron reads and
  one-offs, §Design jobs) and at the end of its §The platform and the database (the two React Doctor lines); its
  opening sentence was rewritten to name the new moments it covers.
- `raptor-port/scripts/docsize.mjs` — the page's size limit lowered to the page's new size.
- The records: two spent one-off rulings (D3480, D3481) in `DECISIONS-ARCHIVE.md`, the map in `DECISIONS.md`, the
  backlog item, `HANDOFF.md`.

## The rulings it carries out

His D3475 (10 Dec 26): `grep -h '^| D3475 |' .claude/decisions-full/how-we-work.md`, and the guide's §The rules diet,
the D3475 bullet. In short: blocks most tasks do not need move WHOLE, NOT reworded, from the page to the guide, each
leaving a short line that states the rule, cites its rulings and names the section. His choice of blocks is D3481, and
D3480 had a fresh Fable helper check that choice: `grep -h '^| D348[01] |' DECISIONS-ARCHIVE.md`. The backlog item:
`grep -n -A2 '^### \[HOW-WE-WORK-SHORTEN\]' OUTSTANDING.md`.

The moves were made by `raptor-port/scripts/backlog-archive.mjs --move` (byte for byte). The pointer lines were written
or adjusted by a fresh Fable helper; do not judge their style, judge what they say. The check allows a page line at
most 600 characters, which is why some pointers are two to four lines.

## What to answer

1. **Was anything lost or changed in the move?** Every line that left the page must be in the guide exactly once, word
   for word (`node raptor-port/scripts/docsize.mjs --moves` lists what left and did not arrive). Name any line that
   differs, is missing, or is doubled.
2. **Does every ruling number cited on a moved line still stand cited on the page**, on a line that states its rule?
   (One number, D3391, appeared in a moved sentence only as "after D3391"; it is cited on a line that stayed.)
3. **Does each pointer line say what its moved lines said, no more and no less?** For each new line on the page, compare
   it with the lines it replaced: does it state anything they did not, drop a "never", an "until", an exception or a
   condition that binds work outside the section's moment, or cite a ruling for a rule that ruling does not set? The
   guide's opening says a pointer states the rule itself where the rule binds work done outside the section's moment.
4. **Would a chat that needs a moved rule still find it?** For each moved line, name any everyday work — not "picking
   a job", "changing the repo's settings", "a read or fix of the multi-squadron build", "one of the design jobs",
   "changing how React Doctor runs" — in which a chat would need that line and would not be sent to its section by the
   pointer. Name any line that stayed which refers back to a line that moved (the page's "Until that fix is live…"
   line is one: is what it refers to still plain from the line above it?).
5. **Does anything else now say something untrue?** Search for text naming a moved line's old place — another loaded
   rule file, a guide, a full row's "where it lives" cell (34 rows name a page section, which still holds their
   pointer line: is that still a true home?), a script comment. Name file and line.
6. **The guide's opening sentence** was rewritten: is it accurate, and does the rest of that paragraph still hold?
7. **The size limit in `docsize.mjs`:** are both entries for the page changed alike, and is the comment true?

A finding counts only with a concrete failure (what would go wrong, for whom, when), its cause and its fix. Say plainly
if you find nothing. Keep the report short: findings first, then one line per question above.
