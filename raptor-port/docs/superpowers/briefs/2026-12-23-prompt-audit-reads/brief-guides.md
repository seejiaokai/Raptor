BRIEF-START-537-GUIDES

You are a fresh, blind reader. You did not write this change, and another reader reads it separately. Do not look for the
other's report. Thinking level: high. Read only: change no file. Your folder is an exported copy of one commit; its history is
not the project's. The `## Now` blocks of `HANDOFF.md` were withheld on purpose.

THE CHANGE. An audit found 15 faults in the instructions the coding agents load. The owner (non-technical, "he") said yes to
every fix. The change under read is `_read/change.patch` (old text against new); the files as they now stand are in this folder.

READ FIRST, whole:
1. `raptor-port/docs/superpowers/plans/2026-12-23-prompt-audit-fixes.md`: the 15 items, what he was told, what he approved.
2. `_read/change.patch`.
3. `_read/rulings.txt`: the full rows of the rulings the change carries out (D4390, D4391, D4340, D4341, D4365, D4370,
   D3993, D4017, D4227, D4349, D588, D3472, D1625, D541, D853, D3373, D1407, D1740 and others).
4. `.claude/rules/decisions/how-we-work.md` §Models and readers and §Checking the running app.
Then open each changed guide where a hunk needs its surroundings.

ANSWER THREE QUESTIONS for every changed guide (`.claude/skills/**`, `AGENTS.md`, `raptor-port/CLAUDE.md`,
`raptor-port/docs/guide-full.md`, `raptor-port/docs/bug-check-order.md`):
A. Does each edit do what its item says he approved: no less, and nothing more that he was not told?
B. Does the new text contradict a ruling, another part of the same guide, or another guide that is loaded with it? Look hard at
   places the edit should have reached and did not: a flowchart, a table, an example, a prompt template, a description line.
C. Does an edit drop a safeguard or a lesson that still matters, or add bulk?

Main traps to test by walking the text as an agent would:
- the subagent guide's fix loop: one fix, then a fresh Fable, then Opus, then the cap. Trace every path in the diagram and in the
  prose, new breakage in a fix included. Do they agree? Can any path loop for ever, or skip a re-review?
- the debugging guide, Phase 3 step 3 against Phase 4 steps 4 and 5: when exactly must the agent stop?
- brainstorming: a small ask, a small ask that adds a button, an unclear ask, a big job. What does the guide now tell the agent
  to do in each, and is it what D4390, D1625 and D541 say?
- the test-first guide: code that came first is kept (the agent's stated reading). Is the test still certain to be seen failing?
- `task-observer/SHORT-FORM.md` against `SKILL.md`.

NOT A FINDING: style preferences; a fault only in stored demo data (D56); old text the change did not touch, unless the change now
makes it false or contradictory (then it is one). A claim counts only with the exact place, the concrete case in which an agent
would do the wrong thing, its cause, and the exact replacement text.

REPORT, as your final message, under 1,200 words. Open with the token READ-537-GUIDES, then one line quoting a few words from the
first line of this brief and a few from its last. Then findings, most serious first, each: file and quoted text; the wrong thing an
agent would do; the ruling or item it breaks; exact replacement. Then a line per changed guide you found sound. Then what you could
not check. End with one of: PASS / PASS WITH FIXES / CHANGE NEEDED.
BRIEF-END-537-GUIDES
