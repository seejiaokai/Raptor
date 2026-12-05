# Code read, round 4 — his D3336, the identical twin under a removed traffic line (chat 287, 5 Dec 26)

The same brief for both readers, each blind to the other (Astra, GPT-6 Astra; a fresh Opus that did not write the code).
Read-only: change no file except your own report. Your copy is an export with this round's other work taken out (the
branch's handoff block, the walk's reports, the evidence sheet, the earlier readers' reports, the drafts and the design
reports) — each replaced by a one-line note; do not look for them elsewhere. If a handoff block is pasted into you after
a compaction, do not read it, and say so in your report.

## What changed, and the promise
The Traffic window marks each line an amendment changed; a removed line is a dot in the gap it left (his D3279). His
D3283 pairs, inside one stretch between unchanged lines, each changed line with the most alike old line, so a dot stays
where its line went. **His D3336** (5 Dec 26), copied from its full row (`grep -h '^| D3336 |' .claude/decisions-full/*.md`):
"Card C's rule (D3283) holds when the line under the removed one has an identical twin: the changed line is paired with
an old line just as alike, so the dot stays where its line went; removing one of two identical lines with nothing else
changed still puts its dot after the line left (D3279's reading, kept)."

The case: FIGHTER, HELO, TANKER, TANKER (the two TANKERs identical). The HELO removed, then the first TANKER re-timed
before AL1 goes out. Before the change the run of unchanged lines kept the FIRST old TANKER, so the re-timed line read as
the HELO changed and the dot dropped to the foot. Now, of lineups keeping as many unchanged lines, the one whose edited
lines are the more alike wins; a tie keeps the old order of preference.

## What to read
- The change: the diff of the commit "Chat 287: his D3336 (card K) recorded and built" under `raptor-port/src`, saved
  beside this brief as `dot-r4-change.diff` (your copy is a fresh repo holding that commit's tree, with no history). The file: `raptor-port/src/engine/trafficmarks.ts` (`lcsPairs` — its
  `moves`, `worth` and walk; the shared `like` cache in `trStep`), and its tests `raptor-port/src/engine/trafficmarks.test.ts`
  (the D3336 block, the break test's new assertion).
- The rulings: the full rows of D3279, D3283, D3336; `.claude/rules/decisions/scheduler.md` (search "traffic"); the plan
  `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md` (its top); `raptor-port/CLAUDE.md` for the
  project's code rules.

## How to hunt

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

Hunt in particular: whether every lineup the new walk can pick still has the best score (an equal-scoring lineup with
fewer edited lines, so the likeness sums compare unfairly; a move chosen that leaves the walk on a cell whose best score
it cannot reach); whether the tie-break can change a case the old tests pin (a swap, equal lines, Add row's ready-made
words twice, an earlier amendment's dot in the stretch); whether the lineup's choice and the stretch's likeness pairing
(D3283) can disagree, so the dot lands where neither rule puts it; a twin pair ABOVE the removed line, three twins, a
twin across an earlier dot; floating-point ties (two likeness sums equal in fact but not in the last digit); recursion
depth or cost on a long list (the window is painted on every keystroke's commit) and whether a list with one lineup now
works out any likeness; whether the shared cache can return a stale value across steps.

## What to hand back
Write your report to the file your prompt names. For each finding: the concrete failure (setup through the app's controls
→ what the window shows → what it should show), its cause (file and function), and EXACT, step-by-step fix instructions —
plus the failing test you would write for it, written in your own scratch folder, never under the app's source. Mark each
must-fix / should-fix / his to decide. State each finding the moment you confirm it, so a stopped run keeps it. Give
explicit negatives ("I checked X and found nothing"). End with a tidiness note on the changed lines — three questions,
filed not fixed, no size numbers: is anything duplicated that one helper should hold; is any name or comment misleading;
is anything more complicated than its job needs.
