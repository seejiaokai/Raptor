# Chat 467 - D4229's blind read, round 2: a fresh Opus (high), on an exported copy with earlier verdicts withheld (18 Dec 26)

Blind read of the D4229 change (fresh Opus, thinking: high). I read only inside D:/raptor-work/467/read-opus and the brief, and changed nothing. I read: d4229-change.diff, the whole of .claude/rules/record-decisions.md (108 lines), the head of DECISIONS.md up to the end of "What counts", the D4229 full row, his-words-d4229.txt, fable-review-when-rulings.md, bug-check.md, how-we-work.md §Records and the evidence-sheet section of bug-check-order.md.

The text I read, record-decisions.md lines 23–35:
- First sentence: "What counts - a ruling, a product decision, a correction to how you work, a preference, a "leave it", an explicit no, a change to an earlier ruling or an answer that passes the test below."
- Last sentence: "Name the choice in the closing report."

**1. Does it say what he agreed to, no more and no less?** Yes, in substance.
- Line 27: both of the reviewer's questions are there ("stays different after the job closes" and "change or set aside a ruling or loaded rule, even once"). So are "in doubt, a ruling" and "judge a yes by what he agreed to".
- Line 23: "an answer that passes the test below" narrows the old unconditional "an answer to a question you put to him", which is exactly his "A".
- Lines 25, 31 and 33: "his own questions… answer in full… ask before treating a hint", "file work deferred in the backlog", "order or route… in the plan" and "evidence sheet… backlog item… closing report" all come from the reviewer's §2 table, which is part of the test he adopted.
- Line 29: "Mark a one-off permission spent and archive it once used" goes slightly past the test's "marked spent". It only repeats DECISIONS.md step 2, where a spent row goes to the archive, so it is not new.
- Line 33: "quoting him where the exact words matter" is softer than the reviewer's "his exact words". It matches how-we-work §Records (D14: "his words only where the exact words matter"), and the question and the risk he was told about are still recorded, so his "A" stays readable. Not a finding.
- Nothing goes past both his words and the test without being marked.
- Small note, line 27: "a record" in the first question could be read as the evidence-sheet note itself. That would make every answer a ruling. The error falls on the safe side, and line 33's specific case settles it, so it is acceptable. "A saved or published record" would be clearer, but that would be a reading to put to him, not a change the host can make alone.

**2. Does it contradict another rule?** No.
- record-decisions.md line 15 ("something that outlives the current task") and the first question agree.
- The checkpoint sweep and the one-off spent steps are unchanged.
- bug-check.md line 74 ("a skipped check he agreed to is a decision") is kept, and made stronger: the choice is written at once on the sheet and named in the closing report.
- Line 42 ("Never `OUTSTANDING.md` alone") covers rulings only. The backlog-item note is not a ruling, so there is no clash.
- DECISIONS.md lines 114–117 point to the test, and "a supersession" against "a change to an earlier ruling" is the same meaning.
- The evidence-sheet section the text names exists: bug-check-order.md lists "what was NOT walked and why".
- Outside the four questions, two things for the host to confirm:
  - The How we work page (a converted page) states no line for D4229, although the map files it there. The page does say the recording rules live in record-decisions.md, and D13 is not on the page either. I did not run the check, so I cannot say whether the document check accepts this.
  - The DECISIONS.md map rows in the diff carry changes that are not D4229's: D4015 moves from How we work to the Archive row, and D4019, D4023 and others are added. These should come from the rulings script or a bring-in of other branches, not from hand edits.

**3. Does it drop a safeguard?**
- An accepted fault, a lasting change, who may do what, and a rule set aside even once are each named in the test as rulings (line 27). "Never build it" is still an explicit no (line 23).
- Line 33 (the one gap): its "For a choice of how much to check" bullet stands on its own. It is not tied to "Two noes" on line 31. An agent could read "skip Astra's read this time" or "merge without the walk" as "a choice of how much to check" and record it only on the evidence sheet, with no number. Under the second question that is a rule set aside, so a ruling. This is the dangerous case the reviewer named. In the reviewer's own §4 wording the sheet instruction sat inside the "Otherwise…" clause, so the link was not lost there.
- Minor, line 35: "Until the sheet exists, keep the note in the job's backlog item" does not say to move it onto the sheet once the sheet exists. That is implied, and the note survives in the backlog archive anyway, so it is optional.

**4. Bulk.** The block is 13 lines against the reviewer's 11. Only "Answer his questions in full." (line 25) repeats a rule loaded elsewhere (D3484, how-we-work line 125), and cutting it would not save a line. I would raise the size tripwire from 100 to 108 with its reason, the same way the 95→100 raise was made for D4172: D4229 states its test inside the rule it narrows, which is where a chat applies the test the moment he answers. Moving the test out to a searched file would defeat it. The only passage that could move, the look-only bullet (lines 44–50, which DECISIONS.md already states in full), would be a rewording of another rule with its own blind reads. That is out of scope and a bigger change than the raise.

CHANGE NEEDED: on record-decisions.md line 33, tie the bullet to the two noes, for example by starting it "Where two noes leave a choice of how much to check, record at once…". Without this, a check skipped against a rule could be filed only on the evidence sheet instead of as a ruling.
