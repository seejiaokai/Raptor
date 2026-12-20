# Brief — two blind reads of the draft-count design v6 and its build plan (chat 495, 20 Dec 26)

Two readers, GPT-6.3 Astra and a fresh Opus, each blind to the other (D1761, D1770). One round. High risk: the published
record's pending count, sign-offs, new saved data. Thinking level: high. Read only: change no file, run no build.

**Start your report with your model, the folder you read and one line quoted from this brief's first and last paragraph.**
Do not look for, or open, any other reader's report, or `HANDOFF.md`'s account of this job.

## What you are judging
`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/` — `design.md`, `build-plan.md`, `open.md`,
`oil-line-mockup-spec.md`, `drawings-list.md`. Nothing is built. The rules it must meet: the scheduler page
`.claude/rules/decisions/scheduler.md` §History and undo (it wins over the design), and the full rows behind each number:
`grep -h '^| D4290 |' .claude/decisions-full/*.md` (the shell; a search tool hides long rows). His own words, round 14:
`raptor-port/docs/superpowers/briefs/2026-12-17-draft-count-round14-answers.md`. Today's code is under `raptor-port/src`.

## Your main job
Find where this design, built exactly as written, would do the wrong thing. Trace cases from the press to the saved record
and back to the screen. **Ask first what is missing**, then whether what is there is right.

## Then answer each of these, by number
1. **A person's printed change cleared across days (D4291).** Is the reach right on both ways of counting? Try: the same CAT
   on three published days; SXO changed too but shown only on Thursday; a SANS posting starting Thursday, so two days show
   different things with no edit between; CAT changed again, or changed back, after the press; one day reissued between two
   presses; a published day in a week that was not loaded; a save that had not reached the screen when she pressed.
2. **`open.md` row 4h.** When counting from history, can "the issue you last marked seen" be kept by adding that day's
   issue and withdrawal lines to the person's existing seen set (`raptor-port/src/state/changes.ts markSeen`, its `extra`
   ids), instead of a new saved field? Show it works, or the case where it fails.
3. **`open.md` row 5.** The stored pending entry stays one per day and is only opened when counted, so signatures keep
   binding as today. Is that safe, and can a day ever be pending with nothing to name?
4. **"Add the days" (D4293's T2) against D4149.** Printed changes add up over the week's days (Ranger's CAT on three days is
   3); one input across several days counts once for the week. Do the two rows really say both, or do they clash?
5. **The doors (D4290).** List every place that opens the changes window in today's code. Does the design give each one a
   first tab, with and without something new, and after two weeks?
6. **A withdrawal left standing (D4292)**, by Withdraw and by Undo: marked seen, never marked, issued by herself, two
   withdrawn, redone, reissued unchanged, reissued changed, seen by a second person.
7. **Lost work and safety.** Can any step make a signature bind to something else, a published day's record change, or one
   person write another person's row? Can a press mark anything the list did not show, beyond the two exceptions?
8. **The build order.** Which steps really stand whether the speed trial passes or fails? Does any step before the gate
   rest on one after it? Is each step's "review: yes / no" right for its risk?

## What is not a finding
- Harm that lives only in data already stored, when the code is right going forward: the whole store is demo data and is
  cleared before the database step (D56).
- A scheduler who is not an admin: there is none (D785).
- A choice he has ruled. If a ruling contradicts another, say which two and the case, and leave it.

## Report
Each finding: severity (would build the wrong thing / would confuse the builder / wording), the concrete case, where (file
and section, or file and function), the cause, the exact fix. Mark what you checked in the code and what you assumed. Then
the eight answers. Then what you did not read. Under 1,500 words. Put the whole report in your final message.
