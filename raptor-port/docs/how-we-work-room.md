# How full the general rulings page and its guide may get (his D4502, 24 Dec 26)

The page is `.claude/rules/decisions/how-we-work.md`, loaded in every chat. The guide is `how-we-work-when-needed.md`,
opened by section. The document check reads this table (`raptor-port/scripts/docsize-rulings.mjs`, `roomProblems`) and
says when the page or a section is too full. What to do then: the guide's §The rules diet, "A page or section too full".

Sizes are in bytes, a section's heading counted. "Held" is room kept for a job whose lines are already written on its
branch (his "q2 b"): the page may fill to its figure less what is held. A job takes its own row out in the change that
brings its lines in, and nobody else does. Once no row is held, the page's figure comes down to the page's size.

| What | Bytes |
|---|---|
| The page | 50,500 |
| Held: the multi-squadron work (`claude/msq-guard-496`) | 7,250 |
| Held: the database limits test (`claude/db-limits-test-398`) | 4,750 |
| Held: the "N new" count on a draft day's heading (`claude/draft-count-handover-360`) | 500 |
| Any other section | 6,000 |
| §The rules diet | 16,500 |
| §The platform and the database | 11,500 |
| §Readers and checks | 7,000 |
| §Order of work | 19,500 |

A figure goes up only after room was made first and was not enough, by what the line needs, with this line rewritten in
the same change: the date, what was tidied, and who compared before and after.

**Last tidied:** 24 Dec 26 — the page cut from 59,800 bytes by the move of D4500; the first figures, the four long sections at their size that day rounded up.
