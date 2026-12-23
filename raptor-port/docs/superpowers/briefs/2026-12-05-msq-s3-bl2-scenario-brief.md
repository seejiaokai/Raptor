# Scenario design — the bell section's BL2, Admin → Display "Squadron colours" (chat A296, 5 Dec 26)

**For:** Astra and a fresh, blind Fable designer, each blind to the other (D2443). You design the walk's scenarios; you
do not read or review code for faults, and you do not build. Neither of you sees the other's list, and no other
reader's report exists yet. A handoff block pasted into your context after a compaction is not read; if that happens,
name it in your report.

## What is being checked (branch `claude/msq-s3-bell-next`, commit `df2b909a9`, on top of the multi-squadron batch)

The build: commit `b2954f87d` ("A295: BL2 - Admin -> Display"). The plan: `raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md`
§19.13 and §21.3 (BL2). The step-0 read `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md`
F2, F6–F8, F12 WINS where it differs from the plan, and his later rulings win over both. The job item: `OUTSTANDING.md`
[MSQ-S3-BELL] (search `### [MSQ-S3-BELL]`). The area rules: `.claude/rules/decisions/people-accounts.md` (a page — its
bell lines, search "Display") and the screen-design page `.claude/rules/decisions/design.md`; full rows in
`.claude/decisions-full/`, opened by `grep -h '^| D2652 |' .claude/decisions-full/*.md`. Look-only rows for this screen:
`grep -h 'Look only: \[MSQ-S3-BELL\]' .claude/decisions-full/*.md` (D3327, D3339) — a look-only choice is a scenario too.
The approved drawings: `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-d-display-crop.png` (desktop),
`e3g-p-display-crop.png` (phone), `e3g2-d-display-moved-crop.png` (a slide before Save).

**The promise (each line from its ruling's full row):**
1. A new entry "Display" ("Squadron colours" under it) at the foot of Admin's list, a page built as sections so later
   settings join without reshaping it; "Squadron colours" the first and only section (D2640).
2. Only one whose bell CAN show more than one squadron sees the section and the entry (D2652 N2 e; D2731 Q1 — "no
   Display card for an admin whose bell shows one squadron, until it has something for him"). The plan's reading:
   "can show", so one who switched his other squadrons off under Show still sees it.
3. Every squadron he could show under Show is listed, switched on or not, home first then by number (D2731 Q2, Q3b;
   D2730 Q1); a squadron switched off under Show keeps its colours here (Q2).
4. Each row: the squadron's number in its box and a round swatch, both in the colour it wears on his bell now. A press
   opens that squadron: Colour (hue) and Brightness sliders and Save; as he slides, the row, the swatch and the preview
   change at once, before Save (D2652 N2 c; D2639).
5. Save keeps the colour as HIS OWN — Hunter makes 149 green, Kestrel still sees 149 gold (D2652 N2 a); his bell's
   lines and Show buttons wear it. Saving is never an Undo step (D2731 Q3d). Only the signed-in person's own colours
   are ever written (the plan §19.13 "How it is kept"; `docs/data-model.md` §11 SquadronColours).
6. Until he picks, each squadron starts on a colour of its own, the one it was made with, the same on every screen and
   every device (D2652 N2 b; D3328; D2731 Q3c).
7. Brightness stops short of a colour too dark or too pale to read on the app's dark background; nothing is refused or
   warned after he chooses (D2652 N2 d); no warning when a colour is close to another (D2649).
8. A live preview of how his bell will look, beside the colours on a desktop, below on a phone (D2639; the drawings).
9. NOT BUILT, waiting for his answers (cards 123 and 124, put to him today): **Reset** (D2731 Q3a: "goes back to the
   starting colour" — at the press, or only on Save, is his question) and **what a slid, unsaved colour does at a
   squadron pick** (today the pick leaves the page as it is, the slide still open). Scenarios on these two: RECORD only.

**The builder's readings — targets, each to be ruled supported / contradicted / the owner's to decide (never part of
the promise):** (a) Brightness's pale end at 88% lightness — marked `READING, OPEN` on D2652; (b) the preview draws
every listed squadron as switched on, whatever his Show buttons say, and is inert — on D2639; (c) a slide not saved is
dropped, with no note, by Escape, by opening another squadron, by closing its row, or by leaving the page for another
Admin page — on D2639; (d) Save greyed until a slider has moved the colour, the row staying open after Save; (e) a
squadron whose colour sits below the dark end (the drawn blue) keeps its colour until he moves a slider; (f) two columns
from 1100 wide, one below. `npm run readings` lists every open reading. Ask also what the build makes each ruled word
cover — "shows", "his bell", "starting colour", "every squadron he could show".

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
Plan of 149), Kestrel (149's admin), Osprey (149's member), Ranger (142's member) — check the demo's people and sign-ins
in `raptor-port/src` seeds; the walk signs in as `ad`/`a` = Saber, `us`/`us` = Ranger), on a phone (402×874, WebKit) or a
desktop (1536×864), the steps by the app's own controls, the EXPECTED line with its source (a ruling number, a plan line,
or "RECORD exactly what it says" where no ruling settles it), and the observation that would disprove it. Rank them,
most likely to find a fault first. Cover: every place the colour must show after Save (the bell's lines, a man's home
number in a line, the Show buttons, the preview, the Display rows) and every place it must NOT (Help's reports, the
sign-off boxes, Admin → Users, another person's bell); Logout and sign-in as another admin; reload; Undo and Redo
straight after a Save; a squadron made with "+ New squadron" and one undone away; Plan given and taken away while
Display is open; Show switched off; the squadron pick at the top with a slide open; the phone; the keyboard (Tab,
arrows on a slider, Escape); a member and a one-squadron admin (no entry); the drawings. Give explicit negatives
("I considered X; nothing to walk because …").

Write your whole report to the file your prompt names. Keep it to the scenarios: about 25–40, ranked.
