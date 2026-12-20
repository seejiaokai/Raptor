# Work order: corrections to D4301 and D4302's wording (chat 494, 20 Dec 26). READ-ONLY: change no file; give the text in your last message.

You write every line stating one of the owner's rulings (D4037). Two blind readers read the recorded text. Both: the pairs hold (D4302 may replace D3090 and D4300), the wording is not ready.
Their reports: `D:/raptor-work/494/wording-astra.md`, `D:/raptor-work/494/wording-opus.md`. Read both, `.claude/rules/plain-language.md`, the full rows of D3090, D4235, D4300, D4301, D4302 and D906
(`grep -h '^| D4302 |' .claude/decisions-full/how-we-work.md`), and `[TEST-WEAKEN-GUARD]` in `OUTSTANDING.md`. Ordinary words, short sentences, no capitals for emphasis. What he agreed to does not change.

The host checked the findings against the files. Settled:
- He WAS told "New tests pass freely" before answering, in this chat; he was NOT told that GitHub's refusal of "run only this test" is not repeated. The second goes under the agent's readings.
- The trial's dates, the host's duties and the batch leave the loaded page line for the backlog item, which the line names. Keep in the line: never a block on editing tests as such; what is asked; additions free;
  readers judge; the trial's duties said as the trial's, so they end with it.
- Between 27 Dec and his decision the flags are still answered: until the guard blocks or he drops it (agent's reading). The guard says the trial is over only while his decision is outstanding (agent's reading).
- A reason satisfies the guard; the flag and its reason stay visible for the readers.
- D4235's row does say he was told the trial checks start report-only, "not part of the rule"; "not while 826 is open" was [CHECKS-NOT-RULES]'s timetable, not that row. Give a corrected sentence for D4300's background cell.
- The guard's design is still being rethought; keep every line true whichever is built. Code comments and the how-to in `gates-and-deploy.md` and `file-map.md` change with the build: skip them.

Give me, each as one fenced block under its own heading, ready to paste, in this order:
1. D4302's whole "What it means" cell (first bold sentence at most 350 characters, no "|").
2. The general page's D4302 line, at most 600 characters, citing [D4302].
3. The general page's D4301 line, its readings marked as such, citing [D4301].
4. `AGENTS.md`: the passage from "Never weaken a test to pass." up to and including "(D4302, D4300)." It must name GitHub's test guard, and never read as permission to weaken a test if a reason is given.
5. `AGENTS.md` line 33: the sentence "Every closing report carries a `Rulings:` line." with `Not checked:` added (D4301).
6. `raptor-port/docs/bug-check-order.md`: the line "**The closing report must carry both lines (D4301):**", D4301 credited with its own line only.
7. D906's mark, to stand at the start of its "What it means" cell: narrowed by D4301, why, in one sentence.
8. D4300's corrected background sentence, replacing "Not told then: that D4235's row says … put to him the same day".
9. `[TEST-WEAKEN-GUARD]`: a bold note to stand straight after the heading, before "What it is", that the "To do", "Cost" and "Where" below are superseded.
10. `[TEST-WEAKEN-GUARD]`: sentences to add at its end: the trial's details the page line no longer carries, if the paragraph lacks any; when the guard blocks or he drops it, rewrite the page line and `AGENTS.md` in the same change; if the small version ships, restate D4302.
11. The implementer's report line in `raptor-executor.md` (`git ls-files '*raptor-executor.md'`), if it needs a word that the host gives the full closing report; or "no change" with the reason.
Then, outside the blocks: any reader's point you did not take, and why.
