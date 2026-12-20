# Brief — a fresh Fable mends design v6 after its two blind reads (chat 495, 20 Dec 26)

High risk. Thinking level: high. **First check your own model. If it is not Fable, say so in one line and stop.**

## Read
1. `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/` — all five files. You edit them in place.
2. The two reads, whole: `raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-design-v6-read-opus.md` (findings O1–O12
   below) and `…-read-astra.md` (A1–A10).
3. The live rules: `.claude/rules/decisions/scheduler.md` §History and undo (it wins); full rows by the shell,
   `grep -h '^| D4298 |' .claude/decisions-full/*.md`. D4139 and D4130 now stand as D4296, D3466 and D4074 as D4297, D4150 as
   D4298.
4. The code, wherever a fix rests on it. The host has confirmed in the code: O1, O5, O6, O8, O9, O11 and A6, A7 (today's
   pending keeps changed worked times, `engine/oilev.ts oilRuleShift`, D2044, D2054), A9; the rest follow from the text.

## What the host has decided
- **Branch H is mended only if the speed trial fails.** Fix nothing that is H's alone. Give H one short section in
  `design.md` §9, "Known faults — mend before building H", listing each with its source: A1, the H halves of A3, A4, A8, O1,
  O2, O9, all of O6, and row 4h's answer (both readers: it fails; keep a per-day record of the press with the version that was
  out). Say there that H as it stands reads more than D4073's "history alone", so his yes is needed before H is built.
- **Row 15 goes to him as Q2** (the readers disagree). A day that had never gone out with that person: nothing new, as designed.
  A day that HAD gone out with him, which she marked, then taken back, his CAT changed, and put out again: build as "1 new"
  (O2's fix), the same as a changed start under D4292, with one test named so it can be flipped. Write Q2 under "Yours to
  decide", beside Q1, with the example. A3's case (an unrelated press while the day is a draft) must come out the same way as
  his answer to Q2: say how.
- **Row 14 stands** (both readers support it). Move it out of the open table.
- Q1 stays open; keep the design at A.

## Fix, each in the design, the build plan and its tests-first list
- **Who changed it:** O1 and A4 (a posting that takes effect on its date counts as the change of the person who set it; SANS by
  date unchanged), O3 and A9 (the gate refuses a version or a seen row written for someone else, before any admin exemption),
  O8 (the cut-off save and the reset keep "who last changed").
- **The store:** A2 (a press covers a whole, consistently ordered saved state, never a time alone; a save that arrives late
  stays new; merge presses on the owner's latest row), O9's comparison half (a person's versions are readable wherever an issue
  lists them, and cleared only when no squadron's tracked day needs them).
- **OIL:** O4, O5, A7 together: each change of an OIL setting is kept until every affected day's entry is written, with who
  and when; the late notice is written once, by the app, into the right squadron's history, naming who made the change; step 6b
  keeps today's pending for changed worked times.
- **The printed day:** O11 and A6 (warnings matched one for one, duplicates kept), A5 (an issued amendment keeps its counted
  breakdown beside its total, outside what is signed, if a screen needs the lines later; if none does, say so and drop it).
- **Moves:** A8. D4298 R34 and R17 are his: Hex moves Tuesday's meeting to Thursday with a remark, Saber moves it to Friday, and
  Tuesday and Friday each read "1 new". If that cannot stand beside D4163's "your own edit settles the box", say so in
  `open.md` with the example; do not choose silently.
- **The build order:** O7 (no number moves before the gate: the clearing notice, the calendar move's second day, the
  two-week limit), O10 and A8's review marks, A's answer 8 (step 7's door test; 6a before 2b).
- **Wording:** O12, A10.

A finding you judge wrong: say why in `open.md`, with the code or ruling, and leave the text. Replace what you overturn; never
leave two live statements of one thing. Mark each change **[v6 fix: O2]** or the like. Where the plan grows, ask of each addition
whether a simpler shape does the same: he wants the app fast and the design simple. If the fixes show the comparison's
shape itself is wrong, stop patching and say so first in your final message.

Write only inside `design-v6/`. No build, no tests, no git command that writes, no helpers.

## Final message
Under 450 words: each finding by its number, fixed / judged wrong / left to H; anything that now needs his answer, with its
example; any place the design got more complicated and what it buys; what you did not check.
