# Brief — a fresh Fable design helper takes round 14 into the draft-count design (chat 495, 20 Dec 26)

Job: [DRAFT-COUNT-HANDOVER], the Owed list in `HANDOFF.md`'s CHAT 493 line, step (1). High risk (the published
record's pending count, sign-offs, new saved data): a fresh Fable helper designs and plans; Astra builds later; Opus
hosts and checks every claim. Thinking level: high (D4227).

**FIRST check your own model. If it is not Fable, say so in one line and stop before reading anything.**

## What changed

His round-14 answer (20 Dec 26, "all as recommended") is recorded as D4290–D4295. Read each full row with the shell:
`grep -h '^| D4290 |' .claude/decisions-full/*.md` (the Grep tool hides long rows). D4290 restates D4201 in full and
D4292 restates D4200 in full (both now in `DECISIONS-ARCHIVE.md`). In short, and where each lands:

| Ruling | What the design must now say | Where |
|---|---|---|
| D4290 (O1, O4) | One rule for every door. "N new", and "N pending" with a gold dot, open "New to you"; "N pending" without one opens "To go out". Edit Schedule's top clock (the week) and the Board's History (the day) open "New to you" if anything is new, else "All changes" on "Affects schedule"; the top clock has a number only for "New to you"; the Board's button looks the same either way. A day's own History clock always opens "All changes". Past two weeks: "All changes", no number. v5's "`out` is no longer any door's first stop" and "open as today" are wrong now | §8, §14, the round tables, build steps 5 and 5a |
| D4291 (O2) | Marking a person's printed change seen on one published day clears it on every day that prints it, on BOTH branches. Another day clears only where its line for that person shows nothing the marked line did not; otherwise the whole line keeps its dot. Never a save that did not reach the marker's screen. Branch C now needs a small thing saved for it: design it (what is stored, who writes it, how it ages out with the two weeks and the week's bookmark). Branch H no longer clears every day blindly: give it the same limit | §3.2, §3.4, §4.3, §5.1–§5.3, §9 items 10 and 12, build step 4b and branch H |
| D4292 (O3, T4–T6) | An Undo of a publish left standing counts as a withdrawal, as v5 already built; now his rule, not a reading. An issue the person put out counts as seen; only a press tells the app about someone else's; two withdrawals are one unit | §4.2, §3.3, §9 item 14 |
| D4293 (T1–T3, T7–T12, T14) | The readings v5 marked `open.md` smaller points are now rules. New to design: who last changed the brief setting and when is remembered, and shown on that line (blank where missing); a moved calendar note's dates read "Mon 13 Jul → Wed 15 Jul" | §2.2a, §4.3, §6 (the same small record), §8, §14, §15, §16 |
| D4294 (DR6) | The short OIL form leaves people out of the notice only ("New to you", "All changes"); "To go out" keeps each person's own row under the day's one change. If nobody signed, the earnings line shows without a clearing notice | §6, `oil-line-mockup-spec.md` |
| D4295 (DR1–DR7) | The drawings are approved as drawn on the corrected page; the build is checked against them | `drawings-list.md`, build plan |

The live rules, as one page: `.claude/rules/decisions/scheduler.md` §History and undo — it wins over any design text.

## Read

1. `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/` — **an exact copy of v5, made for you to
   edit in place.** All five files. v5 itself stays as it is.
2. `raptor-port/docs/superpowers/briefs/2026-12-17-draft-count-round14-answers.md` (his words, the page's text) and
   `…/2026-12-20-draft-count-round14-fable-review.md` (a fresh Fable's finds: O2's reach, the door rule, DR6).
3. The approved drawings, for names and cases only: `D:/raptor-work/493/page/`.
4. Today's code, to check a claim about what the app does now. Settle these, open since v5:
   - how SANS on a date is worked out (`raptor-port/src/engine/people.ts sansOnP`, about line 238, and `attrsOf` in
     `engine/publish.ts`, about 792). It decides what a person's printed-marks record must hold (dates of a posting or
     a SANS stretch, not a flag) and whether two days can show different things about one man with no edit between
     them — so whether "shows nothing the marked line did not" must compare the line's old → new per mark, per day;
   - which qualification columns the schedule's checks read (`engine/validate.ts`), for §15;
   - whether one save can reword and move a calendar note (§16);
   - who writes the brief setting on the Logic page, and the OIL values beside it (§4.3, §6).

What is NOT a finding (D56): harm that lives only in data already stored, when the code is right going forward — the
whole store is demo data, cleared before the database step. A scheduler is always an admin (D785).

## Write — only inside `design-v6/`

- `design.md`: the head says v6 supersedes v5 for round 14; a "Round 14 in one table" above round 13's; each passage
  changed is marked **[v6: D…]**. **Replace** a v5 passage round 14 overturned — never leave two live statements of one
  thing; say in the mark what it replaced. Everything else of v5 stays, word for word. Where v5 says "`open.md` smaller
  point n" or "`open.md` O1/O2", cite the ruling instead.
- `build-plan.md`: every step that changes, with the failing tests to write first for O2's reach (same line on three
  days; SXO on Thursday only; CAT plus a SANS posting; a save that had not reached the screen; both branches), for each
  door with and without something new, and for the Undo left standing / redone. Put first the steps that stand whether
  the database speed trial passes or fails: the trial ("N1") now runs first in the database test's round 1 and has no
  date; if it fails, step 3 (the comparison) is not built. Say plainly which steps wait for it and which do not.
- `open.md`: answered whole. Rewrite it as: anything still undecided that is HIS (each with a worked example — Saber
  taking over from Hex — and a recommendation; if nothing, say so in one line), then the host's table of contradictions
  and unchecked points still live. Keep rows 4, 4h and 5 for the blind readers. Add one row: T2 ("add the days") read
  against D4149 (one input across several days counts once for the week) — kept as the agent's reading, not asked.
- `oil-line-mockup-spec.md`, `drawings-list.md`: what was approved, where it is, and what still needs a drawing, if
  anything.
- Cite the ruling beside each rule. Where a ruling seems to contradict another or the code, say so in `open.md` — never
  pick silently. Mark each claim about the code (checked, v6) or (unchecked).

Change nothing outside `design-v6/`. Run no build, no tests and no git command that writes. Start no helpers.

## Final message

Under 400 words: what changed from v5, by ruling; what you found about `sansOnP` and the other three checks; what is
saved for O2 on each branch; every contradiction or open point; anything of his to decide.
