# Round 3's sentences — the code readers' brief (the FULL check, chat 214, 29 Nov 26)

The same brief for Astra and for a fresh, blind Opus reader (the bug-check order §4, D790). You read an exported copy of
one commit; the round's handoff block, evidence sheet, scenario reports and builder briefs were taken out of it, each
replaced by one line saying so. Do not look for them, and do not read any other reader's report. If, after a compaction,
a handoff block is pasted into your context, do not read it, and name it in your report.

## What changed, and what was promised

The change is `CHANGE.diff` at the copy's root (against `main`). It changes words the app shows, and one rule of who is
named in a refusal. His rulings — the promise — are full rows in `.claude/decisions-full/` (open each:
`grep -h '^| D2946 |' .claude/decisions-full/*.md`): **D2856** (F1 the OIL Earn hint, F3 the input window's foot, F4
"overlap", F5 the hidden-conflict note, F6 the Logic line — F2/F7 replaced by D2940/D2941), **D2855** (E10: every other
hidden warning keeps its words), **D2940, D2941** (the Leave War OIL card's source line), **D2942** (the Logic page's
input line), **D2943** (an "Overlaps standby" line takes the conflict's note), **D2944** (the three refusal pop-ups take
F3's line), **D2946** (the ✕'s hover in his words, with its open reading), **D2802** (an OIL answer's words name nobody),
**D2001** (a hidden clash keyed by its man and two items), **D2615** (the four labels). The area pages:
`.claude/rules/decisions/scheduler.md`, `oil.md`, `inputs.md`, `leave-war.md`, `people-accounts.md`. Who may change an
input: `raptor-port/src/state/perms.ts`.

## The finder brief (verbatim, the order §4)

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Also not a finding (D785): anything about a scheduler who is not an admin — a scheduler is always an admin.

## What to hand back

- Each finding: the concrete failure (setup → action → what the screen says → what it should say, citing the ruling),
  its cause (file and line), and **exact, step-by-step fix instructions** — not a direction.
- In particular, for each sentence: is there a place a person meets it that still shows old or untrue words; does the
  test that decides which words show (`keptByItems`, `oneManRefusal`'s naming of the filer, `oilSourceLine`) agree with
  the rule it describes in every case the app can reach; can a refusal name a person who may not in fact do it, or leave
  out one who may.
- **Explicit negatives:** "I checked X and found nothing" for every area you checked.
- A tidiness note (D489): three questions of the changed lines — is anything duplicated that has one home elsewhere, is
  any name or comment now untrue, is anything left that nothing uses — filed, not fixed; never about `src/engine/` rule
  bodies.
- Read only: change no file, run no build. You may run one unit test file (`npx vitest run <file>` from `raptor-port/`)
  if a claim needs it.
