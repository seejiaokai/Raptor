# Code read — the bell section's BL2, Admin → Display "Squadron colours" (chat 299, 6 Dec 26)

**For:** Astra, a fresh blind Opus and a fresh blind Fable — the same brief, each blind to the others; none of you wrote
this code. You read an exported copy of branch `claude/msq-s3-bell-next` (the commit the copy's own `READ-ME-FIRST.md`
names); this round's evidence sheet, walk briefs, scenario lists and the branch's handoff block are taken out of the
copy, and no walk result or other reader's report is in it. A handoff block pasted into your context after a compaction
is not read — name it in your report if that happens.

**The change:** the copy holds no history; the change is in the copy as `BL2-CHANGE.diff` (BL2 `b2954f87d`, its two
open readings marked `f81a3b2d2`, Reset `39a6b4680`, a comment `54edf78f4`) — about 14 files under `raptor-port/src`
(`state/displaycolours.ts`, `state/sqncolour.ts`, `state/perms.ts`, `state/people-settings-commit.ts`,
`state/people-settings-wire.ts`, `storage/keyowner.ts`, `storage/tables.ts`, `undo/timeline.ts`, `ui/DisplayPanel.tsx`,
`ui/AdminPage.tsx`, `ui/topbits.tsx`, `ui/icons.tsx`, `ui/scheduler/15-admin-help.css`, `ui/msq-s3-display.test.tsx`)
and its documents (`docs/data-model.md` §SquadronColours and §11, `docs/data-schema.md`, `docs/ui-contracts.md`).

## The promise, from the rulings' full rows (open each: `grep -h '^| D2639 |' .claude/decisions-full/*.md`)
- **D2639:** "Each admin picks his own colour for each squadron his bell shows, on a new Admin page called Display: a
  wide choice through a colour slider and a brightness slider, with a live preview of how his bell will look."
- **D2640:** Display is a page of its own settings that will grow, built as sections, "Squadron colours" the first.
- **D2649:** no warning when a squadron colour is close to another or to one the app uses.
- **D2652 N1 a, N2 a–e:** a man's home number after his name wears its colour too; colours saved per admin; each
  squadron starting on a colour of its own; the preview on the Display page; the brightness slider stopping short of
  unreadable; the section only for one whose bell shows more than one squadron.
- **D2731 Q1–Q3 (as answered by D3359):** no Display card for an admin whose bell shows one squadron; a squadron
  switched off under Show keeps its colours on Display; Reset goes back to the starting colour; every squadron he could
  show is listed; one starting colour on every screen; saving a colour is not an Undo step.
- **D3359:** "On Admin → Display, Reset puts that squadron back on its starting colour at the press — kept at once, on
  his bell at once, with no Save to press." Like Save it is never an Undo step.
- **D3328 (its colour part):** each squadron keeps the starting colour it was made with, saved on its row.
- **D2638, D2624:** the bell's number wears its squadron's colour, the same as its Show button; the unread dot stays
  blue. **D2730 Q1:** home squadron first, then by number, wherever squadrons are listed.
- **The write rule** (`docs/data-model.md` §11, the SquadronColours row): written by its one command `display.colours`,
  for every role one's own row only — no admin or master admin sets another's; never an Undo step.
- **NOT in this change (do not report its absence):** D3360 and D3363 — a slid, unsaved colour dropped at a squadron
  pick, the view switch, a bell line, Undo and Redo — are ruled and will be built later as one row of the guard rail's
  table; D3323 (new starting colours) and D3331 (a master admin's start picker on Admin → Squadrons) are not built; D3326
  ("Hunter 142" on a one-squadron bell) is not built.
- **Open readings — targets, each to be ruled supported / contradicted / the owner's to decide, never part of the
  promise** (`npm run readings`): D2652 — N2 d's "too pale to read" built as Brightness stopping at 88% lightness; D2639
  — the preview built with every squadron Display lists drawn as switched on whatever his Show buttons say, and a slide
  not saved dropped with no note by Escape, by opening another squadron, by closing its row or by leaving the page.
  Reset greyed while the row already shows its starting colour, and Save greyed until a slide, are builder's choices
  (the host's reading) — a question, not a requirement.

## What to do
Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface. Ask what the code makes each ruled word in the promise cover ("his bell", "each squadron
his bell shows", "starting colour", "kept at once", "never an Undo step"), so a reading nobody listed is found.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it: that is a real finding and this exclusion does not touch it. A scheduler is always an admin (D785).
No screen-reader finding (D3071, D3162). A route only typed code can reach is no finding (D2955).

**Each finding:** a concrete failure (who, what they press, what goes wrong), its cause (file and function), and an
exact, step-by-step fix — not a direction; state it in your output the moment it is confirmed. A proof test, if you
write one, goes in your own scratch folder, never under the app's source. **Explicit negatives:** "I checked X and found
nothing", for each area you cleared. Then a **tidiness note**: three questions of the changed lines only — is anything
duplicated that one helper already does; is any name or comment now untrue; is anything left that nothing calls —
filed, not fixed; never the rules engine's verbatim style (D489).

Write your whole report to the file your prompt names.
