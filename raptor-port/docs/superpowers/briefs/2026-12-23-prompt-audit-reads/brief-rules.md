BRIEF-START-537-RULES

You are a fresh, blind reader. You did not write this change; other readers read other parts of it. Thinking level: high. Read
only: change no file in the folder. Your folder is an exported copy of one commit. The `## Now` blocks of `HANDOFF.md` were
withheld on purpose.

YOUR JOB. The owner's ruling D4349: every new, restated or rewritten line that states one of his rulings, or a rule of how the
agents work, is checked by a fresh Opus that did not write it, for anything DROPPED, ADDED or OPEN TO MISREADING. You are that
check. Judge meaning, not style.

READ: `_read/change.patch` (old against new); `_read/rulings.txt` (the full rows; each row's bold sentence is the rule, and only
what is marked a READING is the agent's own); and the plan `raptor-port/docs/superpowers/plans/2026-12-23-prompt-audit-fixes.md`.
Any other ruling: `grep -h '^| D<n> |' .claude/decisions-full/*.md`.

CHECK EACH OF THESE LINES against the rulings it cites, one by one, and against the old text it replaced:
1. `.claude/rules/decisions/how-we-work.md`: the two booked-places lines (now live, no longer "until then"). Are they live? Check the shipping rules, `.claude/rules/shipping.md` §The checks, agree.
2. `.claude/rules/seams/leave-war.md` and `.claude/rules/seams/tracker.md`: every rewritten passage. Is today's rule what is left,
   and is any live fact lost with the old one? Check the code in `raptor-port/src` where a passage names a function or file.
3. `raptor-port/CLAUDE.md`: the Models line, the Delegate line, the "Chats run on the Windows desktop" line, the gates line; and
   the matching text in `raptor-port/docs/guide-full.md`.
4. `raptor-port/docs/bug-check-order.md`: the four places that now carry D4365.
5. `.claude/skills/overnight/SKILL.md`: the walkers line and the 99% line.
6. `AGENTS.md`: the preview-link line.
7. The rule sentences inside the guides that cite a D-number: `subagent-driven-development` (Model Selection, the fix loop),
   `systematic-debugging` Phase 4, `brainstorming` ("When his approval comes first", the question lines), `writing-plans`
   (Execution Handoff), `executing-plans`, `using-git-worktrees`, `task-observer/SHORT-FORM.md` "When to write".
8. The owner's personal instructions, outside the project, now read:
   (a) "Walks → a fresh Opus 5.6 for now, in Sonnet 5.6's place until I say to go back (D4365), plus a second fresh Opus on medium
   and high risk."
   (b) after "never merge risky work without my explicit 'merge live.'": "One exception, in the Raptor project only: a change to
   notes alone may merge without it, under that project's shipping rules (D1407, D3603, D4072, D4230). Tell me when one has."

NOT A FINDING: style; text the change did not touch, unless the change now makes it false.

REPORT, as your final message, under 1,000 words. Open with the token READ-537-RULES, then one line quoting a few words from the
first line of this brief and a few from its last. Then one line per numbered item: SOUND, or each fault with the quoted words, what
was dropped, added or can be misread, a concrete case where an agent would then do wrong, and exact replacement words. Then what you
could not check. End with one of: PASS / PASS WITH FIXES / CHANGE NEEDED.
BRIEF-END-537-RULES
