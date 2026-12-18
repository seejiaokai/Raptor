## How to hunt (use this whichever part is yours)

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

Give **explicit negatives** ("I checked X and found nothing"). State each finding in your output the moment you confirm it,
so a stopped run keeps what it found. Your sandbox may not run the app: where you cannot run something, name the exact
input you would run and the host will run it.

## PART 1 — red team of the plan (the plan is not built yet)
Find what is wrong, missing or self-contradictory in the plan before code hardens around it: the way each line's
amendment is worked out across the versions (the in-order matching of lines, the pairing of edited lines, removed places
and their replacement, a wave matched by its hidden id across versions, waves added, removed or reordered), which
version counts as "newest" on each face (live working copy, the issued face, a look back, a saved plan, a draft day),
where the waiting marks may and may not appear, agreement with the already-built Traffic button mark, the typing boxes
keeping the caret while marks update, and anything the promise needs that the plan does not do. For each finding: the
concrete failure (setup → what goes wrong), its cause in the plan, and **exact, step-by-step fix instructions** for the
plan — not a direction. Mark each: must fix before building / should fix / the owner's to decide.

## PART 2 — the walk's test scenarios
Design the scenarios a walker will run in the real app (iPhone-size WebKit 402 and desktop 1536), hunting for what is
MISSING. Cover every page and look that shows the Traffic window and every order of actions that changes which line is
marked. Go through the one-line lessons in `raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11" and say for
each that applies which scenario covers it. For each scenario: an id; the surface and device; the setup, made through
the app's own controls (publishing, typing a line, the ✕, Add row, Undo/Redo, a look back, a saved plan, View-only
Sched); the action; an **EXPECTED** line with its source (a ruling number, or "as on main today", or two surfaces that
must agree) — where you cannot name a source write "RECORD exactly what it shows"; the observation that would disprove
correctness; and a rank (1 = most likely to find a fault). Aim for the 15–30 that matter most, ranked.
