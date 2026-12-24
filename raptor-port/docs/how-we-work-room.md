# How full the general rulings page and its guide may get, and how a tidy is done (his D4502, 24 Dec 26)

The page is `.claude/rules/decisions/how-we-work.md`, loaded in every chat. The guide is `how-we-work-when-needed.md`,
opened by section. The document check reads the table below on every run and at each turn's end
(`raptor-port/scripts/docsize-rulings.mjs`, `roomProblems`) and says when the page or a section is too full.

## How a tidy is done

His rule: the chat whose change takes the page or a section over its figure makes room first, no rule is dropped or
changed, a fresh Opus that did not do the tidying compares before and after, and only if it still does not fit does the
figure go up, without asking him (D4502). How it is done is the agent's reading of that:

1. **In a commit of its own that touches no app code,** before the change goes live, even where that change is an app
   change. For these two files this sets aside D29's rule that no document is trimmed in the same change as a fix.
2. **In this order:** archive a finished one-off, its job done and nothing more asked by it; move a rule only some jobs
   need from the page to its section, word for word (in doubt it stays); put related rules together and join repeats;
   shorten wording last. Never archive a rule still in force. Never reword the whole page.
   Leave the lines [HOW-WE-WORK-MOVE-REST] names to that job.
3. **Make room for the line and a little more,** about 1,000 bytes on the page or 500 in a section, so the next line does
   not start another tidy.
4. **A rule whose meaning is unclear is put to him,** on an unattended run in its list, and its words are left alone. Old
   chains of changed rulings wait for his go (D3448).
5. **The fresh Opus is the tidy's only reader, in the guide too: no Astra read.** It reads each reworded line against its
   rulings' full rows as well, and before a figure goes up it says whether it sees more room to make. It may check the new
   rule's own words in the same read.
6. **A rule moved whole into a section** raises that section's figure by its size. No tidy is owed there.
7. **The closing report names** what was tidied, each rule moved off the page and each figure raised.
8. **A tidy gives no new leave to merge.** It goes live as its change does. By itself, on the page it follows D3603; in the
   guide, or with a section's figure raised, it waits for his "merge live". The page's own figure raised counts as notes
   (D4072).
9. **Lines from `main` count too,** and an unattended run does the same. Where two branches reworded the same rule, keep
   `main`'s words, make your own room again, and have a fresh Opus compare the lines changed after the join.

## The figures

In bytes, a section's heading counted. "Held" is room kept for a job whose lines are already written on its branch (his
"q2 b"): the page may fill to its figure less what is held. A job takes its own row out in the change that brings its
lines in, and nobody else does; in that change it lowers the page's figure by what of its share its lines did not use. A
change that moves waiting lines off the page ([HOW-WE-WORK-MOVE-REST]) lowers the figure by the bytes moved, but
leaves about 1,000 bytes free (step 3). So the room they leave is not filled again. Once no row is held, the page's figure comes down to the page's size. Lowering a figure
never needs his yes.

| What | Bytes |
|---|---|
| The page | 45,868 |
| Held: the multi-squadron work (`claude/msq-guard-496`) | 7,250 |
| Held: the "N new" count on a draft day's heading (`claude/draft-count-handover-360`) | 500 |
| Any other section | 6,000 |
| §The rules diet | 16,500 |
| §The platform and the database | 33,400 |
| §Readers and checks | 7,800 |
| §Order of work | 16,700 |

A figure goes up, or held room is taken, only with this line rewritten in the same change: the date, what was tidied or
which job's lines came in, and who compared before and after.

**Last tidied:** 25 Dec 26 (chat 592) — `main` came in: three openings in §The platform and the database shortened to make room for clearer words on D4539 and D4541, a fresh Opus comparing; each figure is the one its own side had set (§Order of work's 16,700 is `main`'s; the page's and §The platform and the database's are this branch's). Before it: 24 Dec 26 (chat 580) — §The platform and the database tidied, a fresh Opus comparing, then its figure raised from 22,500 for D4529 to D4542; the page's by 33 bytes for the numbers of D4537 to D4542. Before it: 24 Dec 26 — the database limits test's lines came in with `main` (chat 572): all still in force stand in §The platform and the database, and only their numbers, 85 bytes, on the page's line for that section (now two lines) and in its list of moments, save D4124 and D4125, which `main` already states in §Readers and checks; so the page's figure came down by the rest of the 4,850 held; that section's figure rose from 11,500 to 22,500 for those lines alone, two finished one-offs (D4145, D4323) archived first; a fresh Opus compared before and after. Before it, the same day, on `main`: the page cut from 59,800 bytes by the move of D4500; the first figures, the four long sections at their size that day and a little over. The same day the page's line on §Order of work left it (552 bytes) and the finished jobs' stories left §Order of work for the archive: §Order of work's figure lowered, the page's kept at 50,600 then, so about 1,000 bytes stay free, none raised. A fresh Opus compared before and after.
