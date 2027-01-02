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
| The page | 41,754 |
| Any other section | 6,000 |
| §The rules diet | 16,500 |
| §The platform and the database | 15,315 |
| §Readers and checks | 10,133 |
| §Order of work | 17,440 |
| §Multi-squadron reads and one-offs | 10,654 |
| §Mock-ups and question pages | 7,200 |
| §Walks and his PC | 7,100 |

A figure goes up, or held room is taken, only with this line rewritten in the same change: the date, what was tidied or
which job's lines came in, and who compared before and after.

**Last tidied:** 2 Jan 27 (chat 735), for the lines of D5010 and D5011: two lines of the page's "App-wide product rules", both of the database step (D1752 on "Clear edit history…", D54 on a placeholder's "1 pending"), moved word for word to §The platform and the database, its figure raised by their size, from 14,650 to 15,315. A fresh Opus compared before and after.

**Before that:** 1 Jan 27 (chat 680), as `main` came into `claude/lookback-published`: that branch's two one-off lines for pull request 1088 (D4690 in §Walks and his PC, D4782 in §Order of work) shortened, both still in force; the sections still 373 and 165 bytes over with `main`'s new lines, so their figures go from 6,700 to 7,100 and from 17,200 to 17,400. A fresh Opus compared before and after the same day: the words it asked for are put back in both, the line of D4782 shortened again round them; still 33 bytes over, so §Order of work goes from 17,400 to 17,440. Both lines leave when pull request 1088 is live.

**Before that, on `main`:** 31 Dec 26 (chat 683, again), as D4870's lines came in from `main` beside D4861's, the page 306 bytes over: D4861's line on what the shorter print shows, needed only by the job that builds it, moved word for word to §Readers and checks, marked there as not built, that figure raised by its size; three phrases there shortened. On the page a pointer and half a line on the full rows, each said at the top of the page or in `doc-structure.md`, taken out. Compared before and after by a fresh Opus, which worded the mark and saw the two cuts.

**Before that:** 31 Dec 26 (chats 679 and 683), for D4861's line: seven "When-needed guide" pointers and one sentence on walks, each said elsewhere on the page, taken out, and two lines that leaned on a pointer now name their section; no figure raised. Compared before and after by a fresh Opus.

**Beside it, on `main`:** 31 Dec 26, for the lines of D4910 and D4911 in §Order of work: D23's line there joined into it and the new line cut to what a chat choosing its next job needs, its other readings left in the full row; still 421 bytes over, so its figure goes from 16,700 to 17,150. A fresh Opus compared before and after, its three changes made; in §Readers and checks two small words cut from D23's line for D4911's number. The same day (the chat on his PC's load, with [SMALL-TESTS-TO-GITHUB]), for the lines of D4851 and D4852 in §Walks and his PC: the three lines on the PC's one door joined into one, the line on a waiting heavy check joined to the one on booked places, the Bitdefender line shortened, 246 bytes; then its figure raised from 6,000 to 6,300; the same day, for D4854, its rule joined to D4851's line, the line on the checks lock pointed to `.claude/rules/shipping.md`, which says it whole in every chat, and the figure raised to 6,700; in §Order of work D4851's two notes on a slow file shortened at the join with `main`, and its figure raised from 17,150 to 17,200 for what is left. A fresh Opus compares before and after with that job's guide read, before it goes live.

**Before that:** 29 Dec 26 (chat 657), as the database limits test's rulings came in from its branch: its own rules (eighteen lines, two halves of another and the line on how the IT side's kit is run once) moved whole to `raptor-port/docs/superpowers/specs/2026-12-29-db-limits-test-rules.md`, one pointer line left in §The platform and the database; that section's figure not raised, with room made for what every chat on the database needs (Teams messages, old data, the full test before the hand-over, the IT side's kit, the hidden bar). On the page the held room is used and its row out: 151 bytes of the 4,850 taken, the figure down to 41,754. A fresh Opus compared before and after.

**Before that:** 28 Dec 26 (chat 634), for D4770's eight lines in §The platform and the database: three lines there shortened (looking at his work environment, React Doctor, February 2027), 297 bytes, then its figure raised from 12,000 to 14,650, no more room seen that drops no rule. One fresh Opus worded the shorter lines; another compared them before and after.

**Before that:** 28 Dec 26 (chat 641), as `main` came in with D4701's words, §Walks and his PC standing 66 bytes over: the line of the one-off D4690 and the line on where a refusal points chats shortened; no figure raised. Compared before and after by a fresh Opus, 28 Dec 26.

**Before that:** 28 Dec 26 (chat 628), for D4692's line, the page standing full: the line on where a live walk runs moved word for word to §Walks and his PC, which the page's top list opens before a walk; the two lines on a fault he finds joined into one, shorter, its first half pointing to `.claude/rules/bug-check.md`, which every chat loads too; no figure raised. Compared before and after by a fresh Opus, 28 Dec 26, whose words the joined line now has.

**Before that:** 28 Dec 26 (chat 616), a third time, for D4647, §Readers and checks standing 230 bytes over: the change-over to Model C, finished, left for the archive (`archive/how-we-work-guide-lines-2026-12-24.md`), and two lines on the counts were shortened; no figure raised. One fresh Opus read the new line and worded the two shorter ones; another compared those before and after.

**Before that:** 28 Dec 26 (chat 616), a second time, for D4644: the two lines on a stopped or spent Astra joined, two more shortened, the page's line on it cut to its own two rulings; §Readers and checks still 200 bytes short, so 9,500 to 9,700; read by one fresh Opus. Earlier that night, as the multi-squadron build came in from `main`: §Readers and checks taken as chat 605 had tidied it the day before, whole, and the line of D4643 added (D4642 until that night); its figure raised, 7,817 to 9,500, for that line alone. That one compared before and after by two fresh Opuses, 28 Dec 26.

**Before that:** 28 Dec 26 (chat 622), for D4638’s line, §Order of work standing 239 bytes over: the two lines of the multi-squadron build’s finish line and stop rules, spent once that build was live, joined into one that keeps what still binds; no figure raised. Compared before and after by a fresh Opus, 28 Dec 26.

**Before that:** 27 Dec 26 (chat 605), as the day count's release came in from `main`: §Readers and checks stood 288 bytes over with D4618's line, and was made room for, its figure kept at 7,817: the high-risk list now points to the page's top, a sentence on plan and guide reads that the page already states left, six lines were shortened. The day count's four finished one-offs left §Multi-squadron reads and one-offs for the archive, its figure down from 12,568 to 10,654, and their names the page. No figure raised. Compared before and after by a fresh Opus, 27 Dec 26. Of the figures chat 603 raised for the practice join, §Readers and checks' (7,800 to 7,817) stands.

**Before that:** 24 Dec 26 — the page cut from 59,800 bytes by the move of D4500; the first figures, the four long sections at their size that day and a little over. The same day the page's line on §Order of work left it (552 bytes) and the finished jobs' stories left §Order of work for the archive: §Order of work's figure lowered, the page's kept at 50,600 so about 1,000 bytes stay free, none raised. A fresh Opus compared before and after. Then the multi-squadron work's lines came in: about 3,470 of its 7,250 bytes used on the page, the rest of its lines in the guide, §The platform and the database and §Multi-squadron reads and one-offs raised by no more than what came into them; no tidy made. Compared before and after by a fresh Opus, 24 Dec 26. Then, for the line of D4515 (chat 570, the same day), four finished one-offs left §Multi-squadron reads and one-offs, and their names the page, for the archive; no figure raised. Compared before and after by a fresh Opus, 24 Dec 26. Then `main` was joined into the multi-squadron branch (chat 593, 25 Dec 26): §Multi-squadron reads and one-offs raised from 9,500 to 9,678, by the words and citations of `main`'s D4551 and no more; no tidy made, and a fresh Opus's compare is owed before this goes live. 26 Dec 26 (chat 602) — §Mock-ups and question pages' lines on the checker shortened for D4596's sentence, nothing raised; a fresh Opus compared. 27 Dec 26 (chat 603), `main` with pull request 1073 joined into the multi-squadron branch: §Mock-ups and question pages given a figure of its own, 7,200 in place of 6,000, as both sides' rules now stand in it and none could go; one phrase each shortened in §Readers and checks and §Order of work, nothing else raised. Compared before and after by a fresh Opus, 27 Dec 26.

27 Dec 26 (chat 605), for D4632's line — §Order of work: the built part of the finished job [CHECKS-ON-GITHUB] left for the archive, D3972 with it; no figure raised. Compared before and after by a fresh Opus, 27 Dec 26.

**On the day count's branch:** 27 Dec 26 (chat 601): `main` came in with D4597 and D4598 and the page stood 49 bytes over; the multi-squadron line's "open the section first", which the page's top list says, taken out as `main` had done; no figure raised, a fresh Opus comparing before and after. Before that, 26 Dec 26 (chat 598): `main` came in and the page stood 11 bytes over; the line naming the multi-squadron section's one-offs shortened, no figure raised, 67 bytes left free, a fresh Opus comparing before and after. Before that, 24 Dec 26 — nothing tidied: the "N new" count's lines came in when its branch took `main` (chat 573), 133 bytes on the page of the 500 held, the rest in §Multi-squadron reads and one-offs, so its row is out and the page's figure down by the 367 not used; the look-back's line moved there whole; a fresh Opus that wrote none of it compared before and after (chat 573): no rule dropped. Before that, the same day: the page cut from 59,800 bytes by the move of D4500; the first figures, the four long sections at their size that day and a little over; then the page's line on §Order of work left it (552 bytes) and the finished jobs' stories left §Order of work for the archive: §Order of work's figure lowered, the page's kept at 50,600 so about 1,000 bytes stay free, none raised. A fresh Opus compared before and after. 26 Dec 26 (chat 602) — §Mock-ups and question pages' lines on the checker shortened for D4596's sentence, nothing raised; a fresh Opus compared.
