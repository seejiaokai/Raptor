# Code read, round 3 — his answers to the traffic look page's last round (chat 287, 5 Dec 26)

The same brief for both readers, each blind to the other (Astra, GPT-6 Astra; a fresh Opus that did not write the code).
Read-only: change no file except your own report. Your copy is an export with this round's other work taken out (the
branch's handoff block, the walk's reports, the evidence sheet, the earlier readers' reports and the design reports) —
each replaced by a one-line note; do not look for them elsewhere. If a handoff block is pasted into you after a
compaction, do not read it, and say so in your report.

## What changed, and the promise
The Traffic window marks each line an amendment changed; a removed line is a dot in the gap it left (his D3279, built and
bug-checked). He has now answered the last open questions (5 Dec 26, "All as recommended"). Two change the app:

1. **D3283** — copied from its full row (`grep -h '^| D3283 |' .claude/decisions-full/*.md`): "Where lines were both
   removed and changed, or both added and changed, between the same two unchanged lines, each changed line is paired with
   the most alike old line, in order, so a dot stays where its line went; where two are equally alike, the earlier
   pairing in order wins; a swap of two lines' words and two equal lines read as built." The case that raised it: the
   HELO removed, then the TANKER under its dot re-timed (1100H → 1130H) before AL1 goes out — the dot used to jump one gap
   down (read as "HELO changed into the TANKER's new words, TANKER removed").
2. **D3335** (look only) — with every line of a wave removed, the dots start where the sentence under them starts, on the
   typing list and the read list, and the typing list reads "No traffic booked. Add a row." (was "No traffic booked yet —
   add a row."); **D3333** — the words saying nothing is booked still show under the dots.
3. **D3334** — the dot alone says a line went: no bubble, no hover words (the dot's title attribute, which could never
   show because the dot takes no pointer, is taken off).

Kept as built, each now named on its test: D3284 (removed and added in one amendment: one changed line), D3285 (a removed
line typed back between the same neighbours takes its dot's place), D3332 (a line typed back to its first words is still
changed).

## What to read
- The change: `git log --oneline -5` in your copy, then the commit starting "Chat 287: his round 3 answers recorded and
  built" — `git show <id> -- raptor-port/src`. The files: `raptor-port/src/engine/trafficmarks.ts` (`alike`,
  `pairsScore`, `likePairs`, `stretchFrom`, and the stretch loop in `trStep`), `src/ui/Modals.tsx` (`trGoneHTML`, the
  empty sentence in AirPop), `src/ui/scheduler/08-windows-tools.css` (the two D3335 rules after the D3279 rules), and the
  tests `src/engine/trafficmarks.test.ts`, `src/ui/traffic-marks.test.tsx` (M17), `src/ui/traffic-gone-row-css.test.ts`.
- The rulings: the full rows of D3279, D3283, D3284, D3285, D3332, D3333, D3334, D3335 (`grep -h '^| D3283 |'
  .claude/decisions-full/*.md` and so on); `.claude/rules/decisions/scheduler.md` (search "traffic"); the plan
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

Hunt in particular: a history where the likeness pairing puts lines out of the list's order, drops or duplicates a line,
leaves a dot that no removal made, or fills a dot's place where the built rule would not (`trafficRows` then draws no
marks at all — a silent loss); where the in-order pairing and the likeness pairing disagree on a case the old tests pin
(a swap, equal lines, Add row's ready-made words twice, a kept place and an old line given two new lines); a stretch
holding an earlier amendment's dot; the cost on a long list (the window is painted on every keystroke's commit); the
D3335 rules matching when a line is still there (a line whose words are empty, a half-typed new line, the board's
window, a look back); the sentence on a wave that never had traffic; anything the dot's title held that something else
read.

## What to hand back
Write your report to the file your prompt names. For each finding: the concrete failure (setup through the app's controls
→ what the window shows → what it should show), its cause (file and function), and EXACT, step-by-step fix instructions —
plus the failing test you would write for it, written in your own scratch folder, never under the app's source. Mark each
must-fix / should-fix / his to decide. State each finding the moment you confirm it, so a stopped run keeps it. Give
explicit negatives ("I checked X and found nothing"). End with a tidiness note on the changed lines — three questions,
filed not fixed, no size numbers: is anything duplicated that one helper should hold; is any name or comment misleading;
is anything more complicated than its job needs.
