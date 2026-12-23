**Verdict:** no rule was lost outright, and all 18 non-verbatim lines are accounted for. The real failures are three rules whose trigger never fires. Fix finding 1 before merge. Findings 2 to 7 are should-fix and 8 to 12 are minor. I read files, ran the document check (OK) and ran one comparison script of my own. I changed nothing in the checkout.

"The page" is `.claude/rules/decisions/how-we-work.md`. "The guide" is `raptor-port/docs/how-we-work-when-needed.md`.

## Must fix

**1. The weekly-allowance rule and the account rota can no longer be reached by an ordinary day chat (D1033, D3451).**
- The old page told every chat "the agent still reads and reports the figure and saves the state before the limit can stop it". It also gave the 93% and 99% steps. All of that is now only in the guide, §Compaction.
- The new trigger is "his weekly allowance past about 90%; his two accounts changing over". Nothing loaded now tells a chat to read the figure, so it never learns it is past 90%. Nor does anything loaded say when the accounts change. Outside the page and the guide, only the overnight skill covers either.
- **What goes wrong:** a day chat at 97% starts a long step, or works through Thursday 19:00. It is cut off mid-step with work unpushed and no opening line for the other account.
- The bullet's own rule makes it worse. "Work is never held back to save his allowance", read alone, says carry on, while the full rule stops the chat at about 99%.
- **Words for the bullet:** "A compaction, or a change to its set-up; his weekly allowance past about 90% (read the figure and give it in each report); his two accounts changing over, Monday and Thursday at 19:00 his time; the guide check he runs → §Compaction. Work is never held back to save his allowance, but it stops, saved and pushed, at about 99% and at each change of account [D1033, D1415, D3191, D3451]." "In each report" is my wording for "reads and reports", so mark it as a reading or drop it.

## Should fix

**2. D4235 (a mistake in how agents work) is hidden.**
- The old page stated it for every chat and said "Before building such a check or replacing a step, open…". The bullet now names only "replacing a by-hand step with a check".
- **What goes wrong:** a chat that finds an agent mistake writes one more rule instead of first making the mistake impossible. Or it builds a new guard that replaces nothing, never opens the section, and automates a judgement step. No other loaded file states D4235.
- **Words, in the §The rules diet bullet:** "a mistake in how agents work; building a check or guard on it, or replacing a by-hand step with one". Match the guide's own list at its top.

**3. D23 is in the wrong section.**
- "A reviewer's open findings outrank the planned job list" binds when picking the next job. It sits in §Readers and checks, "Arranging a code read". A chat picking a job is sent to §Order of work, which does not mention it.
- **What goes wrong:** the chat takes the next queued job while a reviewer's findings are still open.
- **Fix:** move that clause to the top of the guide's §Order of work as its own line: "A reviewer's open findings outrank the planned job list [D23]." The D489 half stays where it is.

**4. The guide's §The rules diet now holds a short and a long version of the same rule, and they disagree.**
- The moved line "No whole-page rewording, nightly sorting or further ticked lists…" sits under "What stands on a page, and what may leave it". The two full bullets are higher in the same section.
- The short one lacks the conditions: every claim covered, "his ruling — ask him before changing", seen failing with the app broken, passed in GitHub's run.
- It also still says "how we work… stay" with no exception, while the long one was corrected to "(on the general page or in this guide, D4500)".
- **What goes wrong:** a chat reading only that sub-heading moves a line to the register without the conditions, or thinks the guide breaks the rule.
- **Fix:** delete the short line. I checked it clause by clause, and every clause is in the two long bullets. This is D4500's own reading (3).

**5. Three files give three different answers on where a new general rule goes.**
- **The page:** "goes in that section, not on this page", with no exception.
- **The guide and D4500 reading (6):** on the page if most jobs need it, or if a chat seeing only the page would do harm without it.
- **`DECISIONS.md` line 57:** the harm case goes "in the section's bullet of that list". The bullets are defined as carrying one rule each.
- "One in doubt goes on the page" is only in the full row.
- **Words for `DECISIONS.md`:** "…and nowhere on the page. It goes on the page instead if most jobs need it, or if a chat that sees only the page would do harm without it; one in doubt goes on the page (the agent's reading)…".
- **Words for the page:** "A new rule needed only at one of these moments goes in that section; one in doubt goes on this page (the agent's reading) [D4500]."

**6. An agent's reading stands inside his rule in D4501.**
- He was told only that "the page cannot grow past its new limit without his yes". The bold rule sentence adds "asked each time", while the same row lists that very point as reading (1), "not yet told to him". The page, the guide, `doc-structure.md`, `doc-budget.md`, `DECISIONS.md` and the marks on D3601 and D1932 all repeat it unmarked.
- **Words for the row:** "…is never raised without his yes. (Each raise needs its own yes: the agent's reading.)". On the page: "never raised without his yes, asked each time (the agent's reading) [D4501]". Or ask him to confirm it in the morning and mark it told.
- The same goes for the page's "The rule given beside a section is the one that does most harm if missed". The guide marks it as a reading and the page does not.

**7. D1735's full row has no D4500 mark.**
- Its bold rule still says "every live ruling cited on a line of a file that loads", which D4500 changes just as it changes D136. The guide's D1732/D1735 bullet was corrected, but the row was not. D3394 and D3397 likewise still say how we work stays "on the pages".
- **What goes wrong:** a chat that opens D1735's row, as the page tells it to, finds the guide in breach and moves rules back.
- **Words:** "**— NARROWED 23 Dec 26 BY D4500: a general ruling needed only at one moment may be stated in a section of the when-needed guide that the general page's list names, in place of a file that loads.**" Mark D3394 and D3397 the same way.

## Minor

**8. Pointers left behind.**
- `raptor-port/docs/design-practices.md` line 97 says the writing-guide step is "stated on the How we work page, §Design". It is not there now. Words: "stated in `how-we-work-when-needed.md` §Design jobs".
- Four places send a chat to "How we work §Models and readers" for things that moved:
  - `bug-check-order.md` line 209, "stops and owed reads"
  - `codex-guide.md` line 9, "exceptions and stand-ins"
  - the overnight skill, line 131, missed reads
  - `bug-check-checklist.md` step 17
- Add "and the when-needed guide's §Readers and checks" to each. The page's "Opened when needed" line catches them in one hop, so nothing breaks today. These are working guides, so they need their usual reads.
- `guide-full.md` line 516, "The rules in full", needs "and the guide's §Walks and his PC".

**9. "Below" now points too narrowly.** The guide's Astra line says call Astra without asking "wherever a read below names him". The walk scenarios (D4345) and the two plan readers stayed on the page, so they are no longer "below". Words: "wherever a read here or on the general page names him".

**10. The redraw bullet is stricter than its rule.** It says a redraw changes "only what he asked for and what must change because of it". D4374 also says "What a later ruling requires still goes in." Add: "and what a later ruling requires".

**11. Two rule lines lost words for no reason.** The Leave War and scheduler pages dropped "not its writer" from "a fresh Opus, not its writer". The meaning survives through the page's D4349 line. But Leave War had about 3,800 bytes to spare, and D3601 lets the scheduler's limit rise. Put the words back.

**12. Leftovers in the guide, and a count that is one out.**
- "The rules are kept short… open … §The rules diet" now sits inside that section and points to itself. Drop its last sentence.
- 81 lines left the page. Adding the 23 waiting, D54 and the two kept by D4500's reading (4) makes 107, not the 106 he was told. One line may have moved that he was told would stay. I could not identify it without the drafts folder.

## Checked and found right

**Word for word.** Of 167 old lines, 85 are unchanged on the page, 64 are word for word in the guide and 18 are not. The 18, clause by clause:
- **Changed on purpose by D4500 or D4501:** no size targets, read by relevance, the converted page's limit, and the D4072 line.
- **Every clause already in the guide:**
  - the 18 Dec removal round
  - the repo and secrets line
  - the wording pass
  - the queued jobs
  - "Also of it: finished jobs…"
  - both heavy-build lines
  - the limits test
  - the IT side's kit
  - "Also stated there…"
  - React Doctor (its "new code follows its rules" also loads from `raptor-port/CLAUDE.md`)
  - compaction at 600,000
- **D4235:** full in the guide, but its trigger is lost (finding 2).
- **The Fable helper line:** only "Fable read multi-squadron's core midway" went, and D2244 is spent.

**Moved rules that bind at more moments but are safely stated elsewhere:** D90, D1410, D1733, D1195, D4401, D4059, D1508, D846, D84, D87 and D1409.

**The list on top.** The other bullets are true to their rules, and each names a real section.

**D4500 otherwise.** It says what he was told, and its narrowing of D136 is right. The marks on D3601, D1932 and D136 lose nothing those rulings still require of other pages.

**The 16 archived rulings.** I read each whole row and no sentence still binds without a live home. D2023 rests on D867 and D869, D3422 on D3421, D3900 on D1089, and D4403 on D4340 and D4341. D3908's "never a shorter fixed wait" rests on D87. The merges the marks cite for pull requests 946, 951, 978 and 1031 are on `main`.

**The other changed notes.** `shipping.md`, `shipping-steps.md`, `gates-and-deploy.md`, `doc-structure.md`, `doc-budget.md`, `file-map.md` and the project guide agree with each other, apart from findings 5 and 6. The removed Model C handoff block's leftovers (twin build, the cost look after 4 Jan) are in the backlog.

## The design

Keep the shape. One bullet a section, with the most harmful rule beside it, works where the moment is something the chat does. It fails where the moment is something the chat must notice, such as a percentage, a clock time or a mistake. Findings 1 and 2 are both that kind, so give those bullets the fact needed to notice the moment.

The stronger step, as a later job, is to name the guide's section in the checklist or skill already open at that moment: the bug-check checklist for walks and reads, the brainstorming skill for mock-ups and questions, and the handoff skill for the allowance. No skill names the guide today.

The page is 37,951 of 38,500 bytes, so the page's own additions here should fit without a raise.

**Not checked:** the check scripts' code and their tests, and whether a chat really opens a section when its bullet applies.
