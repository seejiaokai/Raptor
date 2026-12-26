# Brief — a fresh Fable design helper takes round 13 into the draft-count design (chat 459, 17 Dec 26)

Job: [DRAFT-COUNT-HANDOVER], the Owed list in `HANDOFF.md`'s CHAT 451 line, step (1). High risk (the published
record's pending count, sign-offs, new saved data): a fresh Fable helper designs and plans; Astra builds later; Opus
hosts and checks every claim. Thinking level: high (a hard design revision at high risk, D4227).

**FIRST check your own model. If it is not Fable, say so in one line and stop before reading anything.**

## What changed

His round-13 answers (16–17 Dec 26) are recorded as D4200–D4210. Read each full row with the shell:
`grep -h '^| D4200 |' .claude/decisions-full/*.md` (the Grep tool hides long rows). D4200 replaces D4196 and D4207
replaces D4189 (both now in `DECISIONS-ARCHIVE.md`). Round 13 narrows D4195, D4139, D4150, D4047, D170, D99, D100,
D4193, D4199, D4135, D4194, D4074, D4192, D4163 and D4198 (each a bold "— NARROWED … BY" mark in that row). In short:

- D4200 (S10 B, narrow) a withdrawal of the issue you last marked seen, left in place, counts "1 new"; one you never
  saw adds nothing; publishing, reissuing, undoing or redoing a publish still add nothing.
- D4201 (R1) one door: no read button; a day's count opens the changes window on "New to you", with "Mark N as seen"
  at the top of the list; R2 falls away.
- D4202 (R3) only a press on "Mark N as seen" marks changes seen — opening, reading, scrolling never do.
- D4203 (H1) the Inputs calendar notes keep a simpler history: no day titles, no reorders.
- D4204 (H2) "Affects schedule · Everything" in "All changes", switchable at any time; the Scheduler Board's changes
  clock opens on "Affects schedule" too.
- D4205 (P3) each printed change counts — per person, per kept warning; a brief setting counts 1 a day. Fable's table:
  `raptor-port/docs/superpowers/briefs/2026-12-17-draft-count-printed-day-counts-fable.md`.
- D4206–D4209 (S11–S14, all A as recommended); D4207 restates D4189: the new "pending" grouping switches on together
  with "new", even on the history fallback.
- D4210 P1, P2, P4–P8 as recommended.

The live rules, as one page: `.claude/rules/decisions/scheduler.md` §History and undo — it wins over any design text.
H3 (a Leave War History) was dropped on his word — noted on [HIST-PER-PAGE] in `OUTSTANDING.md`; do not design it.

## Read

1. The design of record: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v4/` — `design.md`,
   `build-plan.md`, `open.md`, `oil-line-mockup-spec.md`. v4 does not yet take D4200–D4210. `open.md` already carries
   Astra's corrected S13 example (qualification and currency warnings are live, never pending).
2. His answers word for word: `raptor-port/docs/superpowers/briefs/2026-12-16-draft-count-round13-answers.md`; Astra's
   rule drafts with worked examples: `…/2026-12-17-draft-count-round13-rules-draft.md`; the three Fable designs of the
   round: `…/2026-12-17-draft-count-r1-read-button-fable.md`, `…-history-sort-fable.md`, `…-printed-day-counts-fable.md`.
3. Today's code only to check a claim about what the app does now (`raptor-port/src/state/changes.ts`,
   `raptor-port/src/ui/pendlist.ts`, the pending count in `raptor-port/src/engine/`).

What is NOT a finding (D56): harm that lives only in data already stored, when the code is right going forward — the
whole store is demo data, cleared before the database step. A scheduler is always an admin (D785).

## Write

A new folder `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v5/`: `design.md` and
`build-plan.md` taking D4200–D4210 in (say at the top that v5 supersedes v4 for them; keep everything of v4 that round
13 leaves standing — move it, do not drop it; the old S10–S14 questions leave `open.md` as answered),
`open.md` (anything still undecided you find, each with a worked example — Saber taking over from Hex — and a
recommendation; if nothing, say so), and `oil-line-mockup-spec.md` updated where round 13 touches it. Also write
`drawings-list.md`: every new thing a person will see that needs a drawing before the build (D1625) — at least R1's
one door (the window opening on "New to you", "Mark N as seen" at the top), H2's "Affects schedule · Everything", the
"New to you" difference list, and the OIL line and its clearing notice — each with what it shows in which case, so
Astra can draw it. Cite the ruling number beside each rule you apply. Where a ruling seems to contradict another or
the code, say so in `open.md` — never pick silently. Write no other file and change nothing outside `design-v5/`.
If you cannot write files, put all five in your final message, each under a `=== <file> ===` line.

## Final message

Under 400 words: what changed from v4, by ruling; every contradiction or open point; the files written.
