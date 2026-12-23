# Blind read of a change to a rule that governs AI agents (chat 467, 18 Dec 26)

Read only; change nothing; answer in your final message. Thinking: high. You are a fresh reader: no other reader's
verdict on this change is in your copy, and you must not look for one outside it — read only inside your copy folder.

The file `.claude/rules/record-decisions.md` tells every AI chat in this project when to record the owner's words as a
numbered ruling, and the "What counts" paragraph in `DECISIONS.md` (the recording steps) says the same in short. Both
were changed. The whole change, against the live version, is `d4229-change.diff` at the top of your copy (also visible
in the two files themselves).

Why it was changed — the owner's words, verbatim, in order (17 Dec 26):
1. He asked "How is A a ruling?" about a one-off answer ("A" = run the shorter list of one job's PC check) that had been
   recorded as ruling D4228. He was told the rule counts "an answer to a question you put to him", and offered: "If
   you'd rather answers like this - one-off scope choices for a single job - were noted only on that job's evidence
   sheet and not given a ruling number, tell me." He answered: "Yes we should change it with astra writing it".
2. Then: "Ask fable to review when rulings should be written too". A fresh reviewer wrote
   `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/pc-check-464/fable-review-when-rulings.md`
   (its §2 two-question test and its §4 proposed text; its "Three cautions" name which parts go past his words).
3. Asked "shall the recording rule use the reviewer's two-question test? A yes, Astra writes the final words, then two
   fresh readers read them blind; B keep the narrower wording", he answered: "A".
4. Offered a separate audit of past rulings under the new test: "No need audit past rulings", then "Maybe file it next
   time I might do it to cut down on rulings" (filed in the backlog as [RULINGS-PAST-AUDIT]; not part of this change).
His words are also in `.../pc-check-464/his-words-d4229.txt`. The ruling's full record is the row `| D4229 |` in
`.claude/decisions-full/how-we-work.md` (search it with grep; do not read that file whole).

Answer only these four questions, each finding with its line and a one-line reason:
1. Does the change say what he agreed to - no more, no less? He agreed to the reviewer's test (answer 3), so the test
   itself is his; where the text goes past both his words and that test, is that part marked as the agent's reading?
2. Does it contradict another rule? Check the rest of `record-decisions.md`, `.claude/rules/bug-check.md` (a skipped
   check he never heard about), `.claude/rules/decisions/how-we-work.md` §Records, and `DECISIONS.md`'s head.
3. Does it drop a safeguard - could an agent now leave a lasting decision, an accepted fault, a permission or a
   behaviour unrecorded by calling it a choice within the rules for one job?
4. Does it add bulk that is not needed where it sits? (`record-decisions.md` is now 108 lines against a size tripwire
   of 100; the host will raise the tripwire with its reason or move a passage — say which you would do, and why.)

Out of scope: the wording of other rules; past rulings; the PC check itself.

End with one line: CLEAR, or CHANGE NEEDED with the smallest change. Quote the first and the last sentence of the
changed bullet block in `record-decisions.md` as you read them, so the host can see which text you read.
