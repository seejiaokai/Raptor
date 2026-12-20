# Work order: D4303, the test guard dropped (chat 494, 20 Dec 26). READ-ONLY: change no file; give the text in your last message.

You write every line stating one of the owner's rulings (D4037). Work in this folder. Read `.claude/rules/plain-language.md`, the head of `DECISIONS.md`, the full rows of D4302, D4235, D4301, D4128 (`grep -h '^| D4302 |' .claude/decisions-full/how-we-work.md`), `[TEST-WEAKEN-GUARD]` and `[CHECKS-NOT-RULES]` in `OUTSTANDING.md`.
Ordinary words, short sentences, no capitals for emphasis, facts only from here and those files.

**What happened.** On 20 Dec 26 he was offered A (one more small fix round past his limit), B (a small version) or C (drop it), and told of A: "if that check finds another way to change an existing test unseen, however rare, I drop the guard and keep only the 'Not checked:' line. I won't ask for another round." He answered *"A"*.
The check found one: two existing imports swapped, so that a test's answer changes and the guard says nothing. The host reproduced it. So the guard is dropped on the terms he accepted. It never went live. Its last build is commit `b9c352e2f9` in this branch's history; every design, order and read is in
`raptor-port/docs/superpowers/briefs/2026-12-20-test-guard/`. The scripts, the workflow steps and the guides' passages are already taken out.

**What stands.** D4301's "Not checked:" line. "Never weaken a test to pass" (`AGENTS.md`). D4128: at high risk the fresh Opus checks whether any test was weakened. Every fix still writes a failing test first. Never block edits to tests as such. GitHub still refuses "run only this test".
D4303 replaces D4302 whole: the trial, the 10 changes, 27 Dec, the answers to every flag, the exception for pull request 826 and the `Test-change:` lines all end.

Give me, each as one fenced `markdown` block under its own heading, ready to paste, nothing else fenced:
1. D4303's "What it means" cell: first bold sentence, the rule alone, at most 350 characters, no "|". Keep what he accepted apart from the agent's readings (a new guard is built only if he asks: a reading).
2. The general page's one line in place of D4302's line, at most 300 characters, citing [D4303].
3. `AGENTS.md`: the passage from "Never weaken a test to pass." up to and including "(D4302)." rewritten: keep that a reason never excuses it and that an accidental loss is restored; nothing about a guard, a trial or `Test-change:`. Same two-space indents. Say if the main branch's plain "Never weaken a test to pass." is enough by itself.
4. `[TEST-WEAKEN-GUARD]`: a closing paragraph, to stand last in the item before it is archived: what was built, why it was dropped, where the last build is, what was learned in three sentences at most (two designs; each fix round closed what was known; reading found what tests did not; a guard that must miss nothing cannot also allow exceptions).
5. `[CHECKS-NOT-RULES]`: its trial (2) passage, its "Place" passage and its priority line, each whole as they should now read, as three separate blocks (5a, 5b, 5c).
Then, outside the blocks: every other live line that still speaks of the guard (search `D4302`, `test guard`, `Test-change`, leaving out `HANDOFF.md`, archives, briefs and D4235's own row), and any condition of D4302 that D4303 does not carry, and why.
