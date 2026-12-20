# Work order: the last corrections to D4303's wording (chat 494). READ-ONLY: change no file; give the text in your last message.

You write every line stating one of the owner's rulings (D4037). Two readers read the recorded text. What he agreed to does not change. Read D4303's full row (`grep -h '^| D4303 |' .claude/decisions-full/how-we-work.md`), `[TEST-WEAKEN-GUARD]` in `OUTSTANDING.md`, the general page's guard line, the guard passages in `AGENTS.md` and `raptor-port/docs/gates-and-deploy.md`,
step 20 of `raptor-port/docs/bug-check-checklist.md`, and `.claude/rules/plain-language.md`.

Their points, all taken:
1. At the trial's end the fresh Fable and fresh Astra check every flag, not a sample, and judge the results.
2. Nobody is told to start that judgement. The first chat that finds the trial over, by date or count, starts both readers at once, without waiting for him, gives them every flag, reason and closing-report answer, and takes their result to him (the agent's reading).
3. The two reporting duties run until the guard blocks or is dropped, and do not extend the trial (the agent's reading).
4. "If they do, he decides what follows" was not among his four points: an agent's reading.
5. The general page's line lacks the trial's end and that a reason never excuses weakening a test; "No fixes" must mean the guard, not the tests.
6. The item's top note sends a reader to "Started 20 Dec 26", whose "D with both" still has the host fix the guard and ask to make it block.
7. The checklist's closing step never mentions reversed tests or the guard's flags.
8. The guard is frozen for the trial, but its header does not say so. Safety around it (the workflow's own time limits) is not the guard's matching and may be kept right.

Give me, each as one fenced `markdown` block under its own heading, ready to paste, nothing else fenced:
1. D4303's whole "What it means" cell, its first bold sentence unchanged, no "|".
2. The general page's guard line, at most 600 characters, citing [D4303].
3. `AGENTS.md`: the passage from "Never weaken a test to pass." to "(D4303).", same two-space indents.
4. `gates-and-deploy.md`: the bullet's lines from "  During the trial the guard only reports." up to and including "  message only while his decision is outstanding (the agent's reading)."
5. `OUTSTANDING.md`: the bold note that stands straight after the item's heading.
6. `OUTSTANDING.md`: the item's two closing paragraphs ("The agent's readings under D4303", "When the trial is settled").
7. The words to add to the checklist's step 20 after its `Not checked:` part, at most 160 characters.
8. One comment line for the top of `test-guard.mjs`, starting `// `, at most 80 characters.
