# Write one rule and its place in the recording rule (chat 464, 17 Dec 26)

Read only; write nothing to disk. Give your answer in your final message. Thinking: high (rule lines are never written
on low).

## Background
The project records each of the owner's rulings, the moment he says it, as a numbered row (D-number) with a one-line
rule that later AI chats load. The recording rule is .claude/rules/record-decisions.md (read it whole; lines 23-26 say
what counts and what does not). Rule lines must be concise and clear, in ordinary letters, state the rule on its own
(scope and exception ahead of examples), and carry no "|".

What happened today: he was asked one question about one job's PC check ("A. shorter list or B. full list?") and
answered "A". Under the rule's "an answer to a question you put to him", the chat recorded it as ruling D4228 (a
one-off for that job: which steps of the job's own check run). He asked "How is A a ruling?". He was told: the rule
counts an answer to a question; the record shows the left-out steps were his choice, not a skipped check; and he was
offered: "If you'd rather answers like this - one-off scope choices for a single job - were noted only on that job's
evidence sheet and not given a ruling number, tell me." His words: "Yes we should change it with astra writing it"
(17 Dec 26).

The host's reading of the boundary, for you to make exact (the agent's reading - keep it marked as such where it goes
beyond his words): it covers an answer that only chooses how much of ONE job's own check or work is done, for that job
alone, ending when the job ends. It does not cover an answer that accepts a known fault, changes who may do what,
sets how anything behaves, changes how agents work, or lasts beyond the job - those stay rulings. It applies from now
on; rulings already recorded stay as they are. An evidence sheet is the job's bug-check record under
raptor-port/docs/handpass/; until the job's sheet exists, the choice is noted where the job's open state is kept (its
backlog item, or the chat's block in HANDOFF.md) and carried onto the sheet. The bug-check order treats a skipped check
as a fault unless he agreed to it, so the sheet line must keep his words, the date and what was left out.

## What I need
1. The rule sentence for ruling D4229 (at most 350 characters).
2. The new text for record-decisions.md's "What counts" and "What does not" bullets (lines 23-26), changed as little as
   possible, citing (D4229) where the change sits. Give the full replacement text of those bullets exactly.
Plain text, ASCII only (straight quotes, "-" not a long dash).
