# Work order: D4303, the test guard kept for a trial on new terms (chat 494, 20 Dec 26). READ-ONLY: change no file; give the text in your last message.

You write every line stating one of the owner's rulings (D4037). Work in this folder. Read `.claude/rules/plain-language.md`, the head of `DECISIONS.md`, the full rows of D4302, D4301, D4235, D4128 (`grep -h '^| D4302 |' .claude/decisions-full/how-we-work.md`), `[TEST-WEAKEN-GUARD]` in `OUTSTANDING.md` whole (above all the
paragraph "His *"ok as recommended"*": the four points he agreed to), the general page's D4302 line, the guard passages in `AGENTS.md`, `raptor-port/docs/gates-and-deploy.md`, `raptor-port/docs/file-map.md`, the comment above the guard's steps in `.github/workflows/docs-guard.yml` and the header of `raptor-port/scripts/test-guard.mjs`.
Ordinary words, short sentences, no capitals for emphasis, facts only from those files. An earlier draft of D4303 that dropped the guard was never live and is withdrawn: forget it.

D4303 restates D4302 whole with the four points, so D4302 leaves for the archive. What changes: no fixing of the guard during the trial (D4302 had the host fix its mistakes); a fresh Fable and a fresh Astra judge the results, not the host; unless they show it caught something he needed to know, it is dropped, no new round; if they do show it, he decides what follows,
and blocking still needs his separate "merge live". New and lasting, whatever happens to the guard: when a test now expects the opposite of before, the closing report says so in plain words and names the decision of his that allowed it; if there is none, he is asked before it goes live. Reviewers compare the guard's list with the report.
What stays: everything else in D4302, the exception for pull request 826 and the trial's count in every closing report among it. Keep what he agreed to apart from the agents' readings; new tests pass freely was told to him.

Give me, each as one fenced `markdown` block under its own heading, ready to paste, nothing else fenced:
1. D4303's whole "What it means" cell (first bold sentence, the rule alone, at most 350 characters, no "|").
2. The general page's line on the guard, at most 600 characters, citing [D4303].
3. The general page's line on reversed tests, a bullet of its own that outlives the guard, at most 350 characters, citing [D4303].
4. `AGENTS.md`: the passage from "Never weaken a test to pass." up to and including "(D4302).", with the same two-space indents: it must keep that a reason never excuses weakening, name the guard and its line `Test-change: <file> — <reason>`, and state the reversed-test duty.
5. `raptor-port/docs/gates-and-deploy.md`: the whole bullet "**When the test guard flags a change**" as it should now read (its two-space wrapped form kept).
6. `OUTSTANDING.md`: the priority line of [TEST-WEAKEN-GUARD], with its date.
7. `OUTSTANDING.md`: the item's two closing paragraphs ("The agent's readings under D4302" and "When the trial is settled") as they should now read.
8. `raptor-port/scripts/test-guard.mjs`: two or three comment lines for its header, each starting with `// `, at most 80 characters a line, adding the gaps it does not name: swapping existing imports; with --worktree, a file Git is told to assume unchanged.
Then, outside the blocks: every other live place where D4302 becomes D4303 (place only); any condition of D4302 that D4303 does not carry, and why.
