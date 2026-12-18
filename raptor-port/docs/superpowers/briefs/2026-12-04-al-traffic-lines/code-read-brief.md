# Code read — [AL-MARK-GAPS], the traffic part (his D3278): each changed line inside the Traffic window marked

The same brief for both readers, each blind to the other (Astra, GPT-6 Astra; a fresh Opus that did not write the code).
Read-only: change no file. Do not open `HANDOFF.md`'s block for this branch, the walk's report or pictures, the plan red
team reports (`opus-redteam.md`, `astra-report.md`, `fable-scenarios.md`) or the evidence sheet — they are this round's
other readers' and walkers' work (where your copy has them, they are replaced by a one-line note).

## The promise (D3278, his "Go" of 4 Dec 26 on the drawing — built as drawn)
Inside a wave's Traffic window each line an amendment changed wears that amendment's colour and underline, as a changed
word does anywhere on the day (solid for the version on screen's own changes, colour only once older, dotted while
waiting to go out); a line an amendment removed keeps its place with the short deleted mark, then the small older dot —
in Edit Schedule's typing list that row has no box and no ✕ (look only; a test names D3278). On every page and look that
shows the window: Edit Schedule (typing boxes, admin, live working copy), the working Scheduler Board (the same window),
View-only Sched (the issued face; "Working draft — not issued"), a look back on Edit Schedule (that version's changes the
newest). None on a draft day, a saved plan or the Original. Nothing new is saved: each line's amendment is worked out from
the day's kept versions. The five readings named on the drawing page (settled by his go): (1) an edited line is CHANGED,
not removed + added; (2) a removed line keeps its place until a later amendment puts a line there; (3) the same marks
wherever the window opens; (4) none on a draft day or saved plan; (5) nothing new saved. One reading is OPEN (D3278's
full row): what the marks say where one comparison of two lists cannot tell two histories apart (a swap of two lines'
words, two equal lines) — built as stated in `src/engine/trafficmarks.ts`; do not report the convention itself as a
fault, but do report any case where the build does not follow its own stated rule.

## What to read
- The change: `git diff origin/main...HEAD -- raptor-port/src` in your copy (or the files: `src/engine/trafficmarks.ts`,
  `src/engine/trafficmarks.test.ts`, `src/ui/Modals.tsx` — AirPop, `trPaintInPlace`, `airEdit`, `airGo`, the repaint
  effect — `src/ui/traffic-marks.test.tsx`, `src/ui/frozen-traffic.test.tsx`, `src/ui/scheduler/08-windows-tools.css`).
- What the window reads: `src/ui/pops.ts` (AIRKEY, AIRRID, AIRVER, airWaves, setAirKey, reKeyAir), `src/ui/html.ts`
  (airFaceVer, issuedFaceVer, the Traffic button), `src/engine/publish.ts` (dayVersions, daySnapOf / daySnapIn,
  dayCurVer, nextSeq, dayApproved, alAttr, alcAttr, markEdit), `src/engine/drafts.ts` (isDraftVer, reconcileIssuedMarks,
  rebaseDayPending), `src/engine/restore.ts` (dayKeys `tr:`), `src/engine/verid.ts`, the amendment look's stylesheet
  rules in `src/ui/scheduler/04-pucks-sections.css` (the word rules, `:empty`, `alemp`).
- The rulings: `.claude/rules/decisions/scheduler.md` (search "Traffic" and the amendment-look lines) and the full rows
  `grep -h '^| D3278 \|^| D3014 \|^| D3018 \|^| D2970 \|^| D2971 \|^| D3141 \|^| D3163 \|^| D3172 \|^| D1647 |' .claude/decisions-full/*.md`;
  the screen's design rulings `.claude/rules/decisions/design.md`; the job item `[AL-MARK-GAPS]` in `OUTSTANDING.md`;
  the plan `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`; look-only rows:
  `grep -h 'Look only: \[AL-MARK-GAPS\]' .claude/decisions-full/*.md`; the drawing he approved:
  `raptor-port/docs/img/handpass/2026-12-04-traffic-marks/drawing/*.webp`.
- The project's rules for code: `raptor-port/CLAUDE.md` (the store, the mutation funnel, the innerHTML repaint that keeps
  the caret, `src/engine` style), `raptor-port/docs/ui-contracts.md` (search "Traffic"), `raptor-port/docs/feature-impact.md`
  (the drift-seam "A wave's Traffic: the button's mark and the lines' marks").

## How to hunt
Do not merely review the changed code. Starting from the promise and the rulings, enumerate every face the window opens
on, every writer that changes a wave's traffic or a day's versions (typing, ✕, Add row, Undo / Redo, publish, Undo of a
publish, Unpublish, a load of an older version, a saved plan switched in, a wave added / moved / removed, a week change),
every reader (the two window forms, the button, the pending and changes lists), and every order of those actions.
**Assume every existing line may be correct and the defect may be a MISSING case.** For each, say what the window must
show and whether the code gives it. Hunt in particular: the wrong version or wave read; a mark on the wrong line; marks
left behind or missing after a repaint that keeps the boxes; the caret or a half-typed line lost; a removed place drawn
twice, in the wrong place, or with a box; the button and the lines disagreeing; the rows silently falling back to no marks
where marks are due; anything that breaks the window for a day with no versions, a wave with no hidden id, an empty list,
or text with `<`, `&`, quotes or ` · `.

**Not a finding (D56):** a problem that lives only in data already stored, where the code is correct going forward (the
store is demo data, cleared before the database step). Pre-existing faults outside the change: report separately,
marked pre-existing.

## What to hand back
Write your report to the file the host names. For each finding: the concrete failure (setup through the app's controls →
what the window shows → what it should show), its cause (file and function), and EXACT, step-by-step fix instructions —
plus the failing test you would write for it. Mark each must-fix / should-fix / his to decide. Give explicit negatives
("I checked X and found nothing"). State each finding the moment you confirm it, so a stopped run keeps it. End with a
tidiness note on the changed lines — three questions, filed not fixed, no size numbers: is anything duplicated that one
helper should hold; is any name or comment misleading; is anything more complicated than its job needs.
