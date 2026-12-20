## Must fix

1. **The trial could become a permanent reporting duty.** The general page says “Each closing report answers all flags and gives the trial count before asking ‘merge live’.” D4302 expressly limits this to the trial. Replace with “During the trial, every closing report answers every flag and gives the trial count. Never ask for ‘merge live’ before both.” The Codex instructions already get this right.

2. **The date could keep prompting him after he has decided.** “From 27 Dec it reports trial end for his decision” has no stopping condition and omits the year. Replace with “From 27 Dec 26, while his decision is outstanding, the guard reports that the trial has ended.” Make the same clarification in D4302, marking the stopping condition as the agent’s reading. Retire the temporary instructions when spent.

3. **A reason could hide a flag from reviewers.** D4302 says “A stated reason clears the flag.” Yet every trial flag must be answered, and the batch’s final readers need the full list. Replace with “A stated reason satisfies the guard. Keep the flag and reason visible for review.” D4300’s “lets the change through” avoided this ambiguity.

4. **D4300 misattributes the old timing.** “D4235’s row says such a check starts report-only, and not while pull request 826 is open” is inaccurate. D4235 calls the trials “not part of the rule”. Replace with “D4235 records the proposed report-only start. The agents’ original timetable in [CHECKS-NOT-RULES] also waited for 826.” Preserve that correction when archiving.

## Better

- “PR 826 reports only until merge. Give final readers its flags and end the exception” should say “Pull request 826 stays report-only until its own merge. Give its final readers every flag and remove the exception in that same merge.” This matters because D3003 brings live changes into the batch regularly.
- The implementation report adds “Not checked: what went unchecked and why” but still omits `Walk:` and `Rulings:`. Add both if this is the closing report, or label it “Implementation report only. The host gives the full closing report.”
- In the backlog, mark the old “To do”, “Cost” and “Where” **superseded before those paragraphs**. A reader stopping there could build the abandoned edit-time guard. Keep the historical wording.

## Leave

- Both pairs preserve the operative safeguards. The low priority, Claude-only check, reason inside the edit and immediate blocking were rightly overtaken. The failing test first, free additions, independent judgement, existing single-test restriction, fresh read and his approval survive.
- “As Recommended for all” supports both additions and the batch exception. The one-build, one-fix-round limit belongs with this job. The broader detection, longer time limits and reason format are correctly marked as agents’ readings.
- D4301, the recording reminder, §9, checklist and both skills agree. “No separate Link or Pictures lines” correctly captures D905/D906. No existing walk, ruling, evidence or independent-review safeguard is displaced. D4235’s proof requirement remains in force.

**Rulings:** none this session. **Walk:** none — wording only. No files changed.

**Pairs hold: yes. Wording ready: no. Not checked:** the guard’s implementation, actual GitHub behaviour, trial results or excluded material.