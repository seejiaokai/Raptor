# Chat 464 - a fresh Fable (high) reviews when an answer gets a ruling number, on his word (17 Dec 26)

Review: when should one of his answers get a ruling number? (fresh Fable, blind, thinking: high; read only - nothing changed, no check run)

**Short answer.** Today's change points the right way but draws the line by the wrong feature. It asks "is this about how much of one job to do?". The safer question is "does anything stay different after the job closes, or does it bend a written rule?". Three gaps follow from that, and the fix is no longer than today's text.

**1. Today's D4229 text** (`.claude/rules/record-decisions.md` lines 23-33)

What it gets right: the carve-out is narrow, it lists what stays a ruling, and it gives the answer a home.

What could wrongly go unrecorded:
- **Permission to bend a rule for one job.** "Skip the read this time" or "merge without the walk" also "decides how much of that job's check to do and expires with the job" (line 28-29), so a chat could file it as a note. The phrase "changes how agents work" (line 30) can be read either way for a single job. This is the dangerous case: readers check a job against his rulings and search the rulings, not evidence sheets (the search list at lines 87-91 does not include them), and `bug-check.md` says "a skipped check he agreed to is a decision".
- **Cutting what is built.** "How much of that job's own work" (line 28) covers "build the simple version, not the full one". That outlasts the job: a later chat finds the missing part and calls it a fault.
- **The record is too thin.** Line 31 asks for his words, the date and what was left out. His "A" means nothing without the question and what he was told it risked.
- **The fallback home can vanish.** Line 32-33 allows the chat's block in `HANDOFF.md`, which is removed once the work merges (`doc-structure.md`, "When it leaves"). Some jobs never get an evidence sheet.

What is still recorded that need not be: every other answer still counts, including calls a standing rule already leaves to him each time (an Opus walker "on his word", a second read "on his call", which jobs run tonight). Those use a rule; they do not make one.

Three smaller points:
- "Leave existing rulings unchanged" (line 30) sits in a file every chat loads and, out of context, reads as a general order. It belongs only in D4229's own row, where it already is.
- The text hangs under a bullet that says such things "belong nowhere" (line 25-26), then gives them a home.
- The file is now 106 lines against a size limit of 100 (`raptor-port/scripts/docsize.mjs` line 135; it was 99 before). The every-chat page does not yet cite D4229. I did not run the document check, so both are from counting, not from a failed run.

**2. The test a chat can apply in the moment** - two questions, in order:
1. After this job closes, will anything stay different because of what he said - the app, a rule, who may do what, a record, a fault left in place, how agents work? If yes, it is a ruling.
2. Does it change or set aside, even for one job, something a ruling or loaded rule says? If yes, it is a ruling (a one-off, marked spent once used - `DECISIONS.md` lines 36-37).

If both are no, it is a choice inside the rules for this job and gets no number. In doubt, it is a ruling. This matches the test the file already opens with ("something that outlives the current task", line 15) and the reminder that fires on each message; the "an answer to a question" item was the one entry that ignored it.

| His answer | Number? | Where it goes |
|---|---|---|
| One-off choice of how much checking, inside the rules (today's "A") | No | The job's evidence sheet, under "what was not walked and why" (`raptor-port/docs/bug-check-order.md` line 1367-1369): the question, what he was told it risks, his words, the date. Named in the closing report. No sheet yet: the job's backlog item |
| One-off choice of how much to build | No | The part left out is filed as a backlog item. "Never build it" is an explicit no, so a ruling |
| One-off permission that sets a standing rule aside | Yes | A numbered one-off, marked spent and archived once used |
| A known fault he accepts | Yes | It outlasts the job; "leave it" is recorded so it is never re-fixed (bug-check order line 1479-1480) |
| Picking between options in a plan | Depends | Changes what is built, saved or allowed: ruling. One screen's look: the existing look-only row (`DECISIONS.md` line 66). Only the order or route to the same result: no number, his words and date in the plan |
| "Go" / "yes" / "ok" | Depends | It is whatever the proposal was. A task ("shall I run it?"): nowhere. A rule (today's "Yes we should change it"): ruling |
| A correction to how the agent works | Yes | Unless it only fixes this one piece of output |
| A wording or look preference | Yes | Standing taste on the page; one screen for one job as a look-only row |
| A question he asks | No | Answered in full. Never acted on as if it were a ruling; if it hints at a preference, that is put back to him |

**3. The cost either way**
- Too many: this area took 8, 18, 26, 11 and 4 new rulings on 13-17 Dec. Each costs a rule sentence by Astra, a full row, a line on the page every chat loads, and later the spent mark and archive move. That page is at 54,566 of 54,600 bytes and its limit was raised nine times in two days (`docsize.mjs` line 328). Real standing rules get harder to find, and a number on a trivial answer cheapens the word - hence his "How is A a ruling?".
- Too few: a later chat cannot tell his choice from a skipped step, he is asked the same thing twice, an accepted fault is "fixed" or reported again, and a rule-bending "ok" is filed where nobody searching the rulings finds it.
- An unneeded number costs minutes; a missing one costs a fault reaching him. So doubt should lean to a number.
- Honest note on size: under this test only D4228 of the recent [PC-PLACES] one-offs loses its number. The larger saving would be keeping one-job rulings off the every-chat page, the way look-only choices are. That needs a change to the checking script and is his call, not part of this fix.

**4. Smallest change** - replace lines 23-33 of `.claude/rules/record-decisions.md` with (11 lines, the same length as today's text):

```
- What counts: a ruling, a product decision, a correction to how you work, a preference, a "leave it", an explicit no,
  a supersession of an earlier ruling, an answer to a question you put to him that passes the test below (D4229).
- What does not: ordinary task instructions ("run the tests", "check that file", "push it") and his own questions —
  they die with the task and belong nowhere.
- **The test for an answer (D4229):** it is a ruling if, once the job closes, anything stays different because of it —
  the app, a rule, who may do what, a record, a fault left in place, how agents work — or if it sets aside, even for
  one job, what a ruling or loaded rule says (a one-off, marked spent once used). A "yes" is whatever it agreed to; in
  doubt, a ruling. Otherwise it is a choice inside the rules for one job and gets no number: at once, write the
  question, what he was told it risks, his exact words and the date on the job's evidence sheet, under what was not
  walked and why — until the sheet exists, in its backlog item, never only a `HANDOFF.md` block — and name it in the
  closing report.
```

Also: one pointer to this test in the "What counts" paragraph of `DECISIONS.md` (lines 114-117; that file is at 151 lines of 152), and the rule file's limit raised from 100 to 106 with its reason.

Three cautions for the host:
- This wording goes past his own words (one-off permissions stay numbered; calls a rule leaves to him do not count; "yes" takes the class of what it agreed to). Those are readings, so they go to him first, and Astra writes the final words (D4037).
- A change to a rule file every chat loads still needs its two blind reads and his "merge live" (`shipping.md`). This review is not one of those reads.
- D4229 is not yet committed, so its row can be reworded in place instead of stacking a new number on it.

**Already recorded - change nothing, with two cautions.**
- D4228 stays and is marked spent when the check ends. When the step 4 evidence sheet is written (none exists yet in `raptor-port/docs/handpass/`), its "not run and why" section should list the seven left-out steps and cite D4228.
- D4187 and D4223, the accepted rare faults, are labelled "for step 4 only" but the faults stay in the system after the job. They should not be marked spent at the job's close.
- D4081, D4184, D4224 and D4225 remain rulings under this test.
