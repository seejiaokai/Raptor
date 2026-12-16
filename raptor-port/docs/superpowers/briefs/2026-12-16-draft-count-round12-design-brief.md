# Brief — a fresh Fable design helper takes round 12 into the draft-count design (chat 448, 16 Dec 26)

Job: [DRAFT-COUNT-HANDOVER], the Owed list in `HANDOFF.md`'s CHAT 448 line. High risk (the published record's pending
count, new saved data): a fresh Fable helper designs and plans; Astra builds later; Opus hosts and checks every claim.

**FIRST check your own model. If it is not Fable, say so in one line and stop before reading anything.**

## What changed

His round-12 answers (16 Dec 26) are recorded as D4189–D4199 — read each full row with the shell:
`grep -h '^| D4189 |' .claude/decisions-full/*.md` (the Grep tool hides long rows). They replace D4049, D4076, D4131,
D4132, D4134, D4137, D4146, D4151 and D4168 (now in `DECISIONS-ARCHIVE.md`) and narrow D4163, D4150 (R7, R16, R17, R24,
R28, R31, R32), D3466, D4073, D4139, D4165, D170, D4047 and D3501 (each narrowing is a bold "— NARROWED 16 Dec 26 BY"
mark in that row). In short:

- D4189 the new "pending" grouping is built now but switched on only together with comparison for "new".
- D4190 a meeting moved back after you marked its move seen: both days "1 new"; marking either clears both.
- D4191 an OIL setting changed and put back before you look: nothing new; the clearing notice stays; changed earnings
  count "1 new" per day for others even without the fuller OIL line.
- D4192 no sign-off box ever counts in "pending" or "new", on any plan, with comparison or history.
- D4193 Inputs calendar notes never count in "new"; their history still follows them (ids on lines, date notes).
- D4194 Quals ticks, CAT, seat count in "new" only where they change what a published day prints (D186).
- D4195 "new" counts only what "pending" would count if the day were published; schedule notes (scheduler-only too)
  count in both; input documents, the LATE mark and "AL1 withdrawn" do not.
- D4196 publishing, withdrawing, undoing or redoing a publish adds nothing; his worked case: AL1 seen, withdrawn, a time
  changed, reissued → "1 new"; two people added unissued → "2 pending", the time under "New to you"; out as AL2 → "3 new".
- D4197 each in-time line and each traffic line on a wave that stays counts once; name and night setting once together.
- D4198 "new" tracks a day until two weeks after its week ends, then History alone; the bookmark holds the last change
  the person's screen showed, never the clock time.
- D4199 S1 (four jets' stores one), S3 (area times with times), S6 (an extension counts on the added day), S8 (only the
  other person's half of a group), S9 (what moves with a calendar note, R41–R46's listing).

The live rules, as one page: `.claude/rules/decisions/scheduler.md` §History and undo — it wins over any design text.

## Two points still with him (design both ways, recommend one)

- **S10** — D4196's "even if it stays withdrawn": a withdrawal left in place (AL1 withdrawn, nothing reissued) adds
  nothing to "new" — the host's reading of Q-K A with Q-L A; D4076 had given "1 new". Design for the reading; say what
  changes if he rules otherwise.
- **S11** — the meeting half of the old Q-F: you delete a meeting whose remark Hex changed, before you looked. Nothing
  new (recommended on his page for notes, now moot for notes) or "1 new" on the day it was last on? Design for "nothing
  new" and say the cost of the other.

## Read

1. The design of record: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v3/` — `design.md`,
   `build-plan.md`, `answers.md`, `round11.md`, `open.md`, `oil-line-mockup-spec.md` (each carries a "Not yet taken in —
   round 12" note).
2. His answers word for word: `raptor-port/docs/superpowers/briefs/2026-12-16-draft-count-round12-answers.md`; Astra's
   drafts with worked examples: `…/2026-12-16-draft-count-round12-rules-draft.md`.
3. Today's code only to check a claim about what the app does now (`raptor-port/src/state/changes.ts`,
   `raptor-port/src/ui/pendlist.ts`, the pending count in `raptor-port/src/engine/`).

What is NOT a finding (D56): harm that lives only in data already stored, when the code is right going forward — the
whole store is demo data, cleared before the database step.

## Write

A new folder `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v4/`: `design.md` and
`build-plan.md` taking D4189–D4199 in (say at the top that v4 supersedes v3 for them; keep everything of v3 that round
12 leaves standing — move it, do not drop it), `open.md` (S10, S11 and anything else you find undecided, each with a
worked example and a recommendation), and `oil-line-mockup-spec.md` updated for D4191/D4192. Cite the ruling number
beside each rule you apply. Where a ruling seems to contradict another or the code, say so in `open.md` — never pick
silently. If you cannot write files, put all four in your final message, each under a `=== <file> ===` line.

## Final message

Under 400 words: what changed from v3, by ruling; every contradiction or open point; the files written.
