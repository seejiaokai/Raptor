# Code read, round 2 — his D3279: a removed traffic line is a dot in the gap it left (chat 281, 5 Dec 26)

The same brief for both readers, each blind to the other (Astra, GPT-6 Astra; a fresh Opus that did not write the code).
Read-only: change no file except your own report. Your copy is an export with this round's other work taken out (the
branch's handoff block, the walk's reports and pictures, the scenario lists, the evidence sheet) — each replaced by a
one-line note; do not look for them elsewhere. If a handoff block is pasted into you after a compaction, do not read it,
and say so in your report.

## What changed, and the promise
Round 1 (D3278, read on 4 Dec 26) built the marks on each changed line inside a wave's Traffic window; a removed line kept
a 34px row with the short deleted mark. At his look he changed one thing (D3279): a removed line takes no row; the list
closes up when ✕ is pressed; a dot in the removing amendment's colour sits in the gap the line left.

**The promise — copied from the full row of D3279 (`grep -h '^| D3279 |' .claude/decisions-full/*.md`):** "(2) a removed
line takes no row: the list closes up when ✕ is pressed, as any list does, and a small dot in the colour of the amendment
that removed it sits in the gap between the two lines it stood between (above the first line or below the last where it
was there) — a hollow ring while the removal waits, filled once that amendment is out, newest or older alike, its colour
saying which; several removed lines in one gap stand side by side, one dot each, in their order (his '2 dots'); nothing
fills a dot's place — Add row adds at the foot; (3) the same marks wherever the window opens — Edit Schedule (its typing
boxes), the working Scheduler Board, View-only Sched (the issued and working-draft faces), a look back on Edit Schedule
marking that version's own changes as the newest (D2970); a look back on the board shows the word, not a button (D3014);
(4) no marks on a draft day or a saved plan; (5) nothing new is saved."

**The host's reading, a question not a requirement:** "nothing fills a dot's place — Add row adds at the foot" is how the
builder wrote down his card G; whether a line typed or loaded back between the two lines a dot stands between should take
the dot's place is his to decide — report what the code does, mark it "his to decide", never a must-fix.

**Look only (D3279):** the dot 6px across, at the words' start (22px typing list, 15px read list), mid-gap; side by side
10px apart; the read list's thin 10px row shared by a run; no box, no ✕.

**Open, his to decide — do not report the convention itself as a fault, but DO report any case where the build does not
follow its own stated rule (the comments in `src/engine/trafficmarks.ts`), or where it contradicts a settled point (1, 3,
4, 5 of D3279; D3018; D2970; D2971; D3141; D3014):** READING D3279 — where one comparison of two kept lists cannot tell two
histories apart (a swap, equal lines, which line of a stretch was the edited one).

## What to read
- The change since round 1: `git log --oneline -15` in your copy, then the commits "Chat 277: his D3279 built" and "the
  walk's fault fixed red first" (`git show <id> -- raptor-port/src`); the files: `src/ui/Modals.tsx` (`trGoneHTML`,
  `trRuns`, `trGoneSig`, `trPaintInPlace`, AirPop's paint), `src/ui/scheduler/08-windows-tools.css` (the D3279 rules
  after `.airrow`), `src/engine/trafficmarks.ts` (comments only changed), the tests `src/ui/traffic-gone-row-css.test.ts`,
  `src/ui/traffic-marks.test.tsx` (M15), `src/engine/trafficmarks.test.ts`, `src/ui/frozen-traffic.test.tsx`.
- What else styles those spans: the amendment look's rules in `src/ui/scheduler/04-pucks-sections.css` (the colours
  `--alc` by `data-alc` / `data-aln`, the word rules, `:empty` and `::after`, hover shading, `alemp`).
- The rulings: the full rows of D3279, D3018, D2970, D2971, D3014, D3141, D3163, D3172, D1647, D1424, D3271
  (`grep -h '^| D3279 \|^| D3018 |' .claude/decisions-full/*.md` and so on); `.claude/rules/decisions/scheduler.md`
  (search "Traffic"); the screen-design rulings `.claude/rules/decisions/design.md`; the backlog item `[AL-MARK-GAPS]` in
  `OUTSTANDING.md`; the plan `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`; the drawing he
  chose, made by `raptor-port/scripts/handpass/traffic-marks/tm-dot.mjs` (its CSS holds the drawing's figures).
- The project's rules for code: `raptor-port/CLAUDE.md` (the innerHTML repaint that keeps the caret, `src/engine` style).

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

Hunt in particular: a rule that wins or loses in the cascade on a dot (a waiting dot filled, an issued dot hollow, a
mark's `::after` or underline still drawn, the bullet still drawn); `--trk` wrong after an in-place repaint (two dots on
one spot), runs not restarting at a gap; a dot at the top or foot cut off or in the wrong gap; the read list's 10px row
missing or doubled; a removed place inserted in the wrong spot or left behind by `trPaintInPlace` while a box holds the
keys; the caret lost; a stale `trrun` or `--trk` after Undo / Redo; anything that differs between the typing list and the
read list for the same rows.

## What to hand back
Write your report to the file your prompt names. For each finding: the concrete failure (setup through the app's controls
→ what the window shows → what it should show), its cause (file and function), and EXACT, step-by-step fix instructions —
plus the failing test you would write for it, written in your own scratch folder, never under the app's source. Mark each
must-fix / should-fix / his to decide. State each finding the moment you confirm it, so a stopped run keeps it. Give
explicit negatives ("I checked X and found nothing"). End with a tidiness note on the changed lines — three questions,
filed not fixed, no size numbers: is anything duplicated that one helper should hold; is any name or comment misleading;
is anything more complicated than its job needs.
