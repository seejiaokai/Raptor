FRESH FABLE REVIEW — D4502, the page and guide that keep themselves short (`git diff 46a3eeed58 HEAD`, scripts left to the code reader)

VERDICT: close, but not ready for his go-live word. The lines are mostly clear and nothing he said is contradicted. Five things need a text fix or a sentence to him first (findings 1 to 5). The rest can be filed. I changed nothing.

Measured today: the page is 37,799 bytes against 38,000 it may fill (201 left). The four long sections have 187 to 278 bytes left. A normal rule line is 300 to 600 bytes. General rulings alone ran at 7 to 22 a day through December (counted from the full rows).

BEFORE GO-LIVE

1. The held room leaks, and a safeguard of D4501 was lost.
- Wrong: `raptor-port/docs/how-we-work-room.md` lowers the page's figure only "once no row is held". D4501's reading 5 lowered it "as the lines that other chats are editing leave the page, so their room is not filled again"; D4502 dropped that. [HOW-WE-WORK-MOVE-REST] still says to lower it then, citing D4501.
- Harm: when the multi-squadron work lands, its row (7,250) comes out, and about 16 waiting lines leave the page for the guide. The page stays near 38,000 but may fill to 45,250. Any chat can then add about 7,000 bytes with no tidy, for as long as the database limits test stays open, and the last step "comes down to the page's size" ratifies it.
- Fix, in the room file (no section bytes): "A job takes its own row out in the change that brings its lines in, and nobody else does; in that change it lowers the page's figure by what of its share its lines did not use. A change that moves waiting lines off the page lowers the figure by the bytes moved. Once no row is held, the figure is the page's size." Same words in the guide's third bullet; correct D4501 to D4502 in the backlog item.

2. D4502 sets aside D29's third rule without saying so, and a loaded file now contradicts itself.
- Wrong: D29 says never trim documents in the same change as a fix, because a gate "forced the trim to happen under pressure inside a money change", and warns against ceilings with no headroom. The room check fails inside a change that touches app code, with almost no headroom. Reading 6 cites D29 as if kept. `.claude/rules/doc-structure.md` now reads, in consecutive sentences, "make room first" and "A change that touches `raptor-port/src` never trims a document". `raptor-port/docs/doc-budget.md` still says over a ceiling inside a code change is "reported and deferred, never failed", which is untrue for these two files.
- Harm: a chat fixing an OIL fault brings `main` in, the page is 150 bytes over, and its fix cannot go live until it rewords rules mid-fix. Or it reads the D29 sentence, refuses to trim, and raises at once.
- Fix: doc-structure: "...unasked (D4502); there the tidy is made even in a change that touches `raptor-port/src`, in a commit of its own (the agent's reading). No other document is trimmed in such a change (D29, D137)." doc-budget, after "never failed": "(How we work and its guide aside: D4502)". Reading 6: add "this sets aside D29's third rule for these two files". Tell him in one sentence. Finding 6 reduces how often it bites.

3. Reading 4 (no Astra read on a tidy in the guide) is only in the full row.
- Wrong: page lines 65 and 77 say every working-guide change gets Astra and an Opus. On 22 Dec he answered "No, keep Astra there" for working guides (D4349). The guide's tidy bullets never say Astra is set aside. Nothing says who reads a new rule line written straight into the guide, which his "Q1 A" makes the usual home.
- Harm: chats call Astra for every small tidy and every new guide line, about seven a day. Astra is out of allowance until 27 Dec, so each becomes a stand-in plus a late read owed.
- Fix: in the guide's readings bullet: "The fresh Opus is the tidy's only reader, here too: no Astra read." In §Recording or changing a ruling: "A rule line new or changed in this guide is read as a rule: Opus writes, a fresh Opus checks, no Astra (the agent's reading)." Tell him: it reverses part of his 22 Dec answer for this one file.

4. He has not been told the two things the mechanism rests on.
- Reading 3 lets any chat move a rule off the every-chat page to the guide on its own judgment. He was told four ways to make room; moving a rule off the page was not one. It is the only way that can keep up: D3306 measured whole-page rewording at 0.8% on a page kept at its limit.
- "Back down once the three are live" means down to the page's size then, which may be near 50,000, not 38,000.
- Harm: rules stop loading in every chat without his knowing, the risk he was warned of under D4500. Or chats avoid moving and raise, and the page creeps as before.
- Fix: say both plainly in the go-live report. Add to the readings bullet: "The closing report names each rule moved off the page."

5. Small wording faults in the lines read as Astra would.
- `raptor-port/docs/how-we-work-when-needed.md`, twice: "a full page's tidy" reads as a whole-page tidy and leaves out sections. Write "the tidy of a page or section that is too full is not one".
- `raptor-port/docs/gates-and-deploy.md`: "make room first in that commit, no rule dropped" omits the fresh Opus. Add "as §The rules diet of the when-needed guide says, a fresh Opus comparing".
- `DECISIONS.md` step 2 and the guide's §Recording bullet still mark "most jobs need it, else the guide" as the agent's reading. It is his since Q1 A. Mark only "harm without it, or in doubt", cite D4502.
- `.claude/rules/shipping.md` says How we work's raise is among the raises "in `docsize.mjs`". It is in the room file.
- Otherwise the edits to `raptor-port/docs/shipping-steps.md`, doc-budget, `DECISIONS.md` and §The rules diet are true and lose no rule, beyond findings 1, 2 and 11.

Note for the host: §The rules diet has 230 bytes left, so these fixes take it over its own figure. Put the mechanics in the room file where possible.

CAN BE FILED, BUT EXPECT THE COST

6. A tidy with almost every general rule. "Make only the room needed" plus figures set at today's size keeps the page and four sections at the wall for good. Fix: reading 2 to "make room for the line and about 1,000 bytes more on the page, 500 in a section, never a whole-page rewording". Let one fresh Opus do the new line's check and the tidy's compare in one brief.

7. Small changes add up. The fresh Opus compares only before and after, so twenty tidies of one line are twenty "no change" verdicts. Fix: "it also reads each reworded line against its rulings' full rows".

8. Nobody judges "it still does not fit". The check asks only for a new "Last tidied" line. Fix: "before a raise the fresh Opus says whether it sees more room to make".

9. A move from the page into a full section sets off a second tidy there, and the guide part waits for his "merge live". The database limits test will meet this: up to 4,750 bytes of database rules against 272 bytes left in §The platform and the database. Fix: "a rule moved whole into a section raises that section's figure by its size; no tidy is owed there".

10. Two chats tidying one section. No rule says whose words win when both reworded the same line. The single "Last tidied" line clashes whenever two branches each raised anything. Fix, gates-and-deploy, "Before joining branches": "where both sides reworded a rule line, keep `main`'s words and make your own room again; a fresh Opus compares the lines changed after the join". A dated list in place of the single line needs the check's parser changed.

11. Reading 5 ("a guide section's raise does not count as notes") is in no guide. The room file is a reference document, so any change to it can merge as notes with no reader. Low harm, since he allowed unasked raises.

THE FIVE QUESTIONS, SHORT

1. Will it stay short by itself? The page stays inside its figure only if chats move rules to the guide; rewording alone will not do it. Nothing keeps it "in order" or "clear": the check counts bytes, which pushes towards terser lines. Unattended night: no jam; the turn-end hook stops a chat once, then lets go. Starting four sections full is right for three of them only because they hold finished job histories the first tidy could archive (one bullet in §Order of work is 5,437 bytes, one in §The platform and the database 5,195). But the chat that hits the wall will not do that archive work mid-job. Do it once, as the next job, under D4502. §Readers and checks holds live rules only; give it about 1,000 bytes or expect a raise at first touch.
2. More than he said, unmarked? Only finding 2. "By what it needs and no more" and section limits raised unasked are small, harmless extensions.
3. The page read whole: clear, every section it names exists, and I would know when to open the guide. Two stale clauses remain, both already filed: "the page's limit raised to 38,500 for it" (line 131) and "four one-offs" (line 73).
4. See finding 5.
5. A simpler way? No different mechanism is clearly better. Three changes of emphasis are: move and archive first, reword last; tidy with a margin (6); archive the finished job histories once, now. One option for the code reader to weigh: defer the room failure inside a change that touches app code, as every other ceiling is; it keeps D29 whole, but the tidy then falls to a later chat.

NOT CHECKED
- The scripts and their tests, beyond reading the diff to learn how the check behaves. I ran no check, test or build.
- Whether the held figures still match the three branches; I did not open them.
- The full rows of rulings beyond D29, D2143, D3306, D3441, D3448, D3601, D3603, D4072, D4349, D4500, D4501 and D4502.
- The guide's sections outside the head, §Recording or changing a ruling, §The rules diet and §Readers and checks, beyond their sizes and opening words.
- Whether my proposed wordings pass the document check.
- Of this job's reports I read only the earlier Fable review and the record table.
- One of my searches used a pattern starting `.{160}` on the guide, against the brief. It returned at once.
