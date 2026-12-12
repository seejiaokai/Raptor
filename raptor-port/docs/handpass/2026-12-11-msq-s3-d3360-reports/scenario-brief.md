# Scenario design — the bell section's D3360 and D3363: a colour slid on Admin → Display and not saved, at the doors (chat 344's night helper, 11 Dec 26)

**For:** Astra and a fresh, blind Fable designer, each blind to the other (D2443). You design the walk's scenarios; you
do not read or review code for faults, and you do not build. Neither of you sees the other's list, and no other
reader's report exists yet. Do not read `HANDOFF.md`'s block for `claude/msq-s3-bell-next` (it holds the builder's own
notes; in an exported copy it is replaced by one line). A handoff block pasted into your context after a compaction is
not read; if that happens, name it in your report.

## What is being checked (branch `claude/msq-s3-bell-next`, commit 11834c722)

The branch holds the multi-squadron batch (the guard rail, Admin → Users across squadrons, the bell section's earlier
steps) and, on top, this step: commit 11834c722 ("D3360 + D3363 built"). The job item: `OUTSTANDING.md`
[MSQ-S3-BELL] (search `### [MSQ-S3-BELL]`). The plan: `raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md`
§19.13 and §21.3 (Admin → Display), and the guard rail's no-blocks plan
`raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` (how a door closes what is open). The area
rules: `.claude/rules/decisions/people-accounts.md` (a page — search "Display" and "Nothing is refused for an open
window") and the screen-design page `.claude/rules/decisions/design.md`; full rows in `.claude/decisions-full/`, opened
by `grep -h '^| D3360 |' .claude/decisions-full/*.md` (also D3363, D3400, D3359, D2825, D3349, D3613, D3413, D2594).
Look-only rows for this screen: `grep -h 'Look only: \[MSQ-S3-BELL\]' .claude/decisions-full/*.md` — a look-only choice is
a scenario too. The approved drawings: `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-d-display-crop.png`
(desktop), `e3g-p-display-crop.png` (phone), `e3g2-d-display-moved-crop.png` (a slide before Save). His cards 124 and
125 with their pictures: `raptor-port/docs/mock/2026-12-05-s3-display-cards/`.

**The promise (each line from its ruling's full row):**
1. On Admin → Display a colour slid and not saved never stops a squadron pick: the pick goes through, the slide is
   dropped with no note and no question, and the squadron keeps the colour last saved (D3360, card 124 A — "Saber slides
   149 towards green, does not press Save, then picks 149 at the top … 149 stays gold").
2. The same for the switch to or from the member view, a bell line, an Undo and a Redo: each goes through, the slide
   dropped, no note, no question, the colour as last saved (D3363, card 125 A — "all four drop the slide as the pick
   does"; option B, which he did not choose, was "only the pick drops it, an Undo or Redo that stays on the page leaving
   the slide open").
3. Already built and not changed by this step (D3400): Escape, opening another squadron, closing the open one by its
   row, and leaving Display for another Admin page drop a slide too; Reset (D3359) puts the squadron back on its starting
   colour at the press; Save keeps his own colour, never an Undo step (D2731 Q3d).
4. The guard rail's standing rules (D2825, D2594): nothing is refused for an open window or work not saved — except a
   change "Not saved" (a save that failed), which alone still stops a pick, the view switch, a bell line or an Undo
   moving the squadron, with its Retry note; a refused press closes nothing. "Discard what you typed?" (D3349, D3613,
   D3413) is asked only for a form with two or more boxes changed — never for Display's slide (D3360).

**What the build does, in one line (so you can aim at its edges, not to judge its code):** the open squadron on Display
is a row of the guard rail's table, closed by every door's closing step; an Undo or Redo whose step was taken and a
bell line that went through also close it when they keep the squadron and the page as they are; nothing closes it
while "Not saved" stands.

## What to produce

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
least-shared or most specialised surface.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it. A scheduler is always an admin (D785): no scenario sets up a scheduler who is not one. No
screen-reader scenario (D3071, D3162).

Each scenario: an id (S1, S2 …), who (callsign and role in brackets: Saber (142's master admin), Hunter (142's admin,
Plan of 149), Kestrel (149's admin), Ranger (142's member); the walk signs in as `ad`/`a` = Saber), on a phone (402×874,
WebKit) or a desktop (1536×864), the steps by the app's own controls (every door pressed as a person presses it — the
top bar's squadron button and its list, the name badge or the ☰ menu's switch line, the bell and a line in it, the top
bar's Undo and Redo, the board's own Undo where it applies), the EXPECTED line with its source (a ruling number, or
"RECORD exactly what it says" where no ruling settles it), and the observation that would disprove it. Rank them, most
likely to find a fault first. Cover each of the five doors with the slide open — on Display itself and (where a door can
be pressed from there) from a window standing over Display; a door pressed with a squadron open but NOT slid; a door
refused under "Not saved"; a door that waits on "Discard what you typed?" or the Tracker's question and is then answered
Keep editing / Stay; a bell line of the squadron in view and one of another squadron; an Undo or Redo that stays on
Display and one that moves him away; Save and Reset straight after each door; the preview and the real bell's colours
after each; the plain-user round (open Display, slide, each way out, look at the bell). Give explicit negatives ("I
considered X; nothing to walk because …").

Write your whole report as your final message (or to the file your prompt names). Keep it to the scenarios: about
15–25, ranked.
