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
   guide it waits for his "merge live". A figure raised, the page's or a section's, counts as notes (D4623).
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
| The page | 50,233 |
| Held: the multi-squadron work (`claude/msq-guard-496`) | 7,250 |
| Held: the database limits test (`claude/db-limits-test-398`) | 4,850 |
| Any other section | 6,000 |
| §The rules diet | 16,500 |
| §The platform and the database | 11,500 |
| §Readers and checks | 8,250 |
| §Order of work | 16,700 |

A figure goes up, or held room is taken, only with this line rewritten in the same change: the date, what was tidied or
which job's lines came in, and who compared before and after.

**Last tidied:** 27 Dec 26 (chat 616): §Readers and checks, for the line of D4642 (D4641 until that night): what the How we work page says already left out (the list of what is high risk, who reads a plan first and second, who reads a low-risk change), a fresh Opus comparing before and after; then the section's figure raised, 7,800 to 8,250, for what the reader of D4642 found missing in its line, after the last room that reader saw was made (the two counts' closing words joined, two repeats out). The same day, for the line of D4640: the lines on the reads-owed list joined into one, the finished change to Model C to the archive, "stay as before" left out as the lines below state those reads; no figure raised, a fresh Opus comparing before and after. Before that, 27 Dec 26 (chat 601): `main` came in with D4597 and D4598 and the page stood 49 bytes over; the multi-squadron line's "open the section first", which the page's top list says, taken out as `main` had done; no figure raised, a fresh Opus comparing before and after. Before that, 26 Dec 26 (chat 598): `main` came in and the page stood 11 bytes over; the line naming the multi-squadron section's one-offs shortened, no figure raised, 67 bytes left free, a fresh Opus comparing before and after. Before that, 24 Dec 26 — nothing tidied: the "N new" count's lines came in when its branch took `main` (chat 573), 133 bytes on the page of the 500 held, the rest in §Multi-squadron reads and one-offs, so its row is out and the page's figure down by the 367 not used; the look-back's line moved there whole; a fresh Opus that wrote none of it compared before and after (chat 573): no rule dropped. Before that, the same day: the page cut from 59,800 bytes by the move of D4500; the first figures, the four long sections at their size that day and a little over; then the page's line on §Order of work left it (552 bytes) and the finished jobs' stories left §Order of work for the archive: §Order of work's figure lowered, the page's kept at 50,600 so about 1,000 bytes stay free, none raised. A fresh Opus compared before and after. 26 Dec 26 (chat 602) — §Mock-ups and question pages' lines on the checker shortened for D4596's sentence, nothing raised; a fresh Opus compared.
