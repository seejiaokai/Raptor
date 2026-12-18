I read an exported copy (`D:/rr/rh259`) of commit 7c354034b of `claude/rules-homes-255`: the one changed line of the general rulings page, §Records, checked against the full rows of D3241, D3243, D1941 and D3244 and against the files as they stand.

## Findings

**1. (Moderate) The new ending is wider than the rule, and "stay" can be read as "stay untouched".**
Words: *"the lines already on the pages stay until [RULES-PAGES-TIGHTEN] moves them"*.
- **What is wrong.** Every other statement of this point limits it. The head of `DECISIONS.md` says "The lines already on the pages **for work not yet built** stay as they are until [RULES-PAGES-TIGHTEN]'s second part moves them". The backlog item and D3241's row both name the work as moving the lines "for unbuilt work". The new line drops that limit, so it reads as "every line already on a page".
- **Clash with another line.** "Stay" sits badly beside line 31 of the same page ("a new ruling rewrites the old line", D1941). It also sits badly beside the `DECISIONS.md` sentence "A choice that changes a rule a page states is still cited on that page's line".
- **What a chat would do wrong.** Say a new look-only ruling changes "its arrows 44 wide" on Leave War line 43. A fresh chat reading "the lines already on the pages stay" could record the new ruling off the page and leave line 43 saying 44, which is now stale. It could also take the sentence as forbidding the D1941 trial's move of built detail off a page. The document check catches part of this: the citation marks, or a stale citation if the old ruling is archived under D3244. It does not catch a line left saying the wrong thing while it cites correctly.
- **The old ending.** "until then each ruling keeps its page line" also protected rulings that are not look-only. That protection survives elsewhere. This line's own "who may do what, what is saved and how every screen behaves stay on the pages", line 26 (D136), step 2 of `DECISIONS.md`, `record-decisions.md` and `doc-structure.md` all still tell a chat that such a ruling gets its page line. Nothing is lost on that front.
- **Fix.** Replace the ending with: *"the lines already on the pages for work not yet built stay, each rewritten as any line is, until [RULES-PAGES-TIGHTEN] moves them"*. The line is 529 characters now, measured with `wc -m`. This ending adds about 45, so the line stays under 600.

**2. (Minor) "its row marked `Look only`" is looser than what the check accepts.**
- **What the check needs.** It matches only a last cell that opens `Look only: [ITEM-ID]` (the `LOOK_ONLY` pattern in `docsize-rulings.mjs`; the head of `DECISIONS.md`; `record-decisions.md`).
- **What could go wrong.** A chat working from this line alone might write "Look only" somewhere in the row without the item. The check would then demand a page line, so nothing is silently lost; the cost is a wasted round.
- **Possible misreading.** "its" follows "searched rows", but it plainly means the choice's own row, not the backlog item or the plan. I found no real risk there.
- **Optional fix, if it fits with finding 1.** *"its row's last cell opening `Look only: [ITEM-ID]`"* instead of *"its row marked `Look only`"*. That adds about 25 characters, so the line would be about 600 with finding 1's fix. Measure before taking both. If only one fits, finding 1 matters more.

## Checked and sound
- **Dropping the "To change, filed with…" notice is justified.** The rule is in force on this commit: the check reads the look-only mark, owes the item while it is in the backlog and a test naming the ruling once it has left. The steps in `DECISIONS.md` ("A look-only design choice"), `record-decisions.md`, `doc-structure.md` (the table and the archive line) and the rules-diet section of `how-we-work-when-needed.md` all state it as standing.
- **No other meaning moved.** Word for word, everything between the notice and the ending is unchanged.
- **The surviving "still"** ("the check still fails a ruling no builder would read") now means "goes on failing". That matches D3243 ("the document check moves, it does not go").
- **"read by any chat changing or checking that screen"** matches D3243's replacement for D3241's "using it". Unchanged.
- **"a build ends only with each choice held by a test naming its ruling"** agrees with D3243 and with the check: the item is needed while it is in the backlog, then a test, and the item cannot be archived before.
- **No contradiction with line 26** (D136 narrowed by D3241 and D3243; both cited there) or with line 28 (D3244).
- **The citations [D3241, D3243, D1941] are right.** D3243 narrows D3241, and both are cited, which the check's citation-mark rule needs. D1941 is earned by the built-detail and test clause. D136 belongs on line 26. D3244 is not needed here.
- **Not part of this change, noted only.** "what is saved" (D3243 says "saved or recorded") and D3241's "anything a fresh model would get wrong untold, and one in doubt, stays on the page" appear on this line neither before nor after. Both are stated in `DECISIONS.md`, `record-decisions.md` and line 31, so no chat loses them.

No other fault found.
