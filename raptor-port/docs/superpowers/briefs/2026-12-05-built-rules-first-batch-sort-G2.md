# Sort — group G2, lines 533, 534, 535, 536, 540 (helper report, chat A279)

Status: complete — Part A for all five lines, Part B run (36 breaks), the scratch copy restored and checked
(break log: `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/breaks-G2.md`).

Test files cited (all under `raptor-port/src/`):
- MR = `engine/mission-role.test.ts`
- MIX = `engine/insights-mission-mix.test.ts`
- OFF = `ui/mission-role-offer.test.tsx`
- INT = `ui/mission-role-interim-fixes.test.tsx`
- ROLES = `state/mission-roles.test.ts`
- E2E = `e2e/insights.spec.ts` (browser)

## Line 533: "With tracking on, a mission of exactly DS, red or red air counts red with no question …" [D518, D514, D520, D521, D529, D531]
Rulings opened: D518 (the base rule: DS/RED/RED AIR missions red, no question; DS or RED in remarks of another mission
asks; remarks never decide; answer applies to the whole formation, D517); D514 (DS wording can name support either
way, so a DS mention never settles the side); D520 (placement of the after-edit question — line 536's); D521 (only
with squadron tracking on); D529 (asked by itself only after his own edit — line 534's); D531 (a mission that contains
DS or red but is not exactly one of the three asks; never counted by guessing; spellings of RED AIR without the space
or with a hyphen are the planner's call). Later: D527, D519 cite D518 (no line marker; D519 no red mark on lines).

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 533.1 | Tracking on, mission exactly DS → resolved red | HELD | MR · "D518 D525 D531 — pinned context v1, cue without guessing" › "%s is exact automatic Red, even with a contrary stored answer" [DS] · `expect(resolveMissionRole(formation(msn), …)).toMatchObject({ role: 'red', conditional: false })` (8) | YES (533.1) |
| 533.2 | … exactly RED → red | HELD | same, [RED] (8) | YES (533.2) |
| 533.3 | … exactly RED AIR → red | HELD | same, [RED AIR] (8); also MIX · "D512 D516 D517 D523 D531 — one same traversal…" › "a person in both seats counts twice; a crew-empty aircraft still counts as a sortie" · `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` (30) — the Insights count | YES (533.3, 533.3b) |
| 533.4 | The three exact missions raise no question (not conditional) | HELD | MR same it.each (8) — `conditional: false`; the screen's gate is `roleTarget` returning null for non-conditional (also OFF "MIX6 R1 an open question saves dirty exact-DS Mission…" `expect(roleTarget(…)).toBeNull()` (178)) | YES (533.4) |
| 533.5 | Another mission (ACM) with DS in remarks asks | HELD | OFF · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (41) | YES (533.5) |
| 533.6 | Another mission with RED in remarks asks | HELD | INT · "F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off" · `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (89) after "RED FROM VIPER" | YES (533.6) |
| 533.7 | A mission containing DS or red but not exactly one of the three (DS-2, RED AIR 2, ACM/DS) is conditional — asks | HELD | MR › "%s is unresolved without an explicit answer" · `toMatchObject({ role: null, conditional: true })` (11) | YES (533.7) |
| 533.8 | Such a formation is never resolved blue or red by guessing (role stays empty until answered) | HELD | MR › "%s is unresolved without an explicit answer" (11) — `role: null` | YES (533.8) |
| 533.9 | Insights counts an unanswered conditional formation as neither blue nor red (unresolved) | HELD | MIX › "a conditional role affects the whole formation; cancelled aircraft cue context but never count" · `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` (37) | YES (533.9) |
| 533.10 | The remarks never decide the answer — "DS FOR …" (supporting another formation) is not taken as red | HELD | MR · "D530 — strict separate answer identity and supported format" › "refuses malformed, unsupported, differently-bound and out-of-week records without mutating them" · `expect(resolveMissionRole(formation('ACM', ['DS FOR VL']), () => ({ id, answer: bad })).role).toBe(null)` (51) | YES (533.10) |
| 533.11 | … nor "DS FROM …" (support for us) taken as blue | HELD | MR › "pins collision-free tuple identity and reads only its matching record" · `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), …).role).toBe(null)` (44) | YES (533.11) |
| 533.12 | With tracking OFF, typing a cue asks nothing | NOT HELD | Missing (unit, reuse OFF's harness): `setMissionTracking(false)`; type "DS FOR EAGLE" in `#eWeek [data-txt="fr:0.0.0.0"]` and focusout; settle; `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)`; also focus the Remarks → no `[data-role-choose]`. (MIX7 "Off then On" turns it back on in the same tick, so the epoch check alone fails it; INT F2 only shows an OPEN question going when Off.) | — |

In the rows, not on the line: the answer applies to the whole formation (D517 — line 531's); SC/AVALON/BB stay out
(D516); D514 — direction of support is not inferred, no remarks parser; D531 — how RED AIR is spelled without the space
or with a hyphen is the planner's technical call (built: REDAIR and RED-AIR are exact red air; REDAIR2 / RED-AIR2 are
conditional); D518 — other eligible sorties without a cue stay blue (line 528's).
Disagreements (page / rows / app / tests):
- The line says a mission "that contains DS or red" asks; the app matches DS / RED / REDAIR only as whole words
  (letters inside another word — CREDIBLE, REDS, REDSHIFT, DSFOR — are no cue; MR line 13–14 pins that), while a
  digit or slash next to it still counts (DS2, ACM/DS). A builder's reading of "contains"; not on the line.
- The app takes cue wording from cancelled aircraft's remarks too (MR line 23–28), though cancelled aircraft never
  count (MIX line 32–38). Not stated on the line or the rows.
- "RED-AIR" and "REDAIR" count as the exact red air (no question) — D531 leaves that to the planner; the line names
  only "red air".
Line verdict: NEEDS 1 CASE (533.12, unit). Every other claim proved.

## Line 534: "Blue or red is asked by itself only straight after his own edit …" [D529]
Rulings opened: D529 (ask by itself only straight after his own edit to remarks or mission leaves a formation needing
an answer; otherwise a temporary "Choose mission role" button while the remarks box is being edited; passing through
an unchanged remarks box never asks. THE AGENT'S READING, told to him: an edit that removes or adds an aircraft and so
leaves ONE formation needing an answer asks once too; one gesture leaving several asks none (D523) — each reached by
its button. The button is the same temporary control as D527's, worded for a role not yet chosen.) Later: D546
(archived, spent) records D529 still stands.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 534.1 | His own Remarks edit that leaves the formation needing an answer opens the question by itself | HELD | OFF · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · `…('.mission-role-question')).toHaveLength(1)` (41) | YES (534.1) |
| 534.2 | His own Mission edit that leaves the formation needing an answer opens the question by itself | NOT HELD (confirmed by a break: only a crash) | INT "ROLE-BLANK-CALLSIGN …" types `ff:0.0.0.msn` = DS-2, but has no assertion that the question exists — `q('.mission-role-question')` is used straight away (200–201), so a missing question is a TypeError, not an assertion. Missing (unit, OFF harness): type "DS-2" in `#eWeek [data-txt="ff:0.0.0.msn"]` + focusout; settle; `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)`. | NO — the break failed only by a crash at line 201 (534.2) |
| 534.3 | An edit that changes an unanswered cue to another cue asks again | HELD | OFF · "changing an unanswered cue to another cue asks again, while a noncue/timing edit does not" · `toHaveLength(1)` (65) | YES (534.3) |
| 534.4 | A timing edit (not remarks or mission) never asks | HELD | OFF · same title · `expect(document.querySelector('.mission-role-question')).toBeNull()` (69) | YES (534.4; the break had to add an asking branch) |
| 534.5 | Passing through an unchanged Remarks box never asks | HELD | OFF · "unchanged tabbing, enabling and Later never save an answer or reopen the automatic question" · `expect(document.querySelector('.mission-role-question')).toBeNull()` (55) | YES (534.5) |
| 534.6 | Switching tracking Off then On never asks by itself | HELD | OFF · same title · `toBeNull()` (57) | YES (534.6; the break had to add code) |
| 534.7 | Something that is not his own edit to remarks/mission never asks by itself — applying a wave template that makes a conditional formation | HELD | OFF · "MIX5 applying a wave template never asks, including one unresolved resulting formation" · `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(0)` (108) | YES (534.7) |
| 534.8 | … nor an Undo / Redo that brings a cue back, nor another person's change | NOT HELD | Missing (unit, OFF harness + `installGlobalUndo`): type "DS FOR EAGLE", press Later, type "ordinary", then global Undo; settle; `expect(…'.mission-role-question')).toBeNull()`. Another person's change: a `commitAs` by another actor writing the remarks → no question. | — |
| 534.9 | Otherwise (no automatic question) a button shows while the formation's Remarks box is being edited | HELD | OFF · "MIX6 unchanged blur then immediate Remarks refocus retains its manual Choose after queued work" · `expect(document.querySelectorAll('[data-role-choose]')).toHaveLength(1)` (95) | YES (534.9) |
| 534.10 | Its words are exactly "Choose mission role" | HELD (word) | INT · "W9 — with one formation's question open, another formation's Remarks still offers Choose / Change…" · `expect(btn!.textContent).toBe('Choose mission role')` (129) | YES, two breaks (534.10 a, b) |
| 534.11 | The button is temporary — gone once the Remarks box is left | NOT HELD | No unit test leaves the box and asserts the button gone (E2E line 120 checks only the QUESTION after Tab). Missing (unit, INT harness): focus `fr:0.0.0.0` with a cue → one `.mission-role-action`; focus `ff:0.0.0.to` (focusout + focusin); settle; `expect(document.querySelectorAll('.mission-role-action')).toHaveLength(0)`. | — |
| 534.12 | The button shows for the Remarks box only (not the Mission or another box of the formation) | NOT HELD | Missing (unit, INT harness): with a cue on `fr:0.0.0.0`, focus `ff:0.0.0.msn` (focusin); settle; `expect(…'.mission-role-action')).toHaveLength(0)`. | — |

In the rows, not on the line: THE AGENT'S READING (D529): removing or adding an aircraft that leaves one formation
needing an answer asks once (held by OFF "removing one aircraft through the real Board route asks…" line 81); one
gesture leaving several asks none (line 538's "one gesture never opens several questions"). D520: preserve the next
tap / Tab focus and do not interrupt typing.
Disagreements (page / rows / app / tests):
- The app asks by itself only on Edit Schedule (`CURPAGE==='editsched'`), and the structural (aircraft) route only
  from the Board's delete / add-line / wave-menu buttons; neither is on the line (the second is the agent's reading).
- The button also shows on the read-only Remarks "door" of a published day's Board (INT F1) — there is no editing
  there; the line says "while its remarks box is edited".
Line verdict: NEEDS 4 CASES (534.2, 534.8, 534.11, 534.12 — all unit). Eight claims proved; 534.4 and 534.6 were proved by breaks that had to ADD asking code (no existing line to switch off), which shows the assertion catches that behaviour.

## Line 535: "While its relevant remarks are edited a temporary "Change mission role" corrects a chosen answer …" [D527, D529]
Rulings opened: D527 (offer "change mission role" temporarily while editing relevant remarks so a chosen answer can be
corrected without rewriting the wording; DS/RED/RED AIR missions stay automatic red, no override; no permanent line
mark or role field, D519; existing schedule-edit permission); D529 (the same temporary control, worded "Choose" for a
role not yet chosen). No later ruling changes D527.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 535.1 | With an answer chosen, the button shows while that formation's relevant Remarks is edited | HELD (assertion re-named) | INT · "ROLE-BUTTON-AFTER-ANSWER — after Later or an answer, with the caret still in that Remarks, the Choose / Change button is back" · `expect(document.querySelector('.mission-role-action [data-role-choose]')?.textContent,'an answer given: the button now corrects it').toBe('Change mission role')` (231) — first named as line 232; the break failed at 231 first (received undefined) | YES — at line 231, not 232 (535.1) |
| 535.2 | Its words are exactly "Change mission role" | HELD (word) | INT · same title · `expect(…'.mission-role-action [data-role-choose]')?.textContent, …).toBe('Change mission role')` (231) | YES, two breaks (535.2 a, b) |
| 535.3 | Pressing "Change mission role" (answer already chosen, wording unchanged) reopens the Blue / Red question | NOT HELD | No test presses the button while the formation is answered with the same wording (OFF "MIX6 R1 Change" retypes the wording first; INT W9 / ROLE-BUTTON press only "Choose"). Missing (unit, INT harness): answer Red; with the caret in the Remarks press `[data-role-choose]` (reads "Change…"); `expect(…'.mission-role-question')).toHaveLength(1)`; press Blue; `expect(readRole(id)?.side).toBe('blue')`. | — |
| 535.4 | A new answer replaces the chosen one (the correction lands) | HELD (command level) | ROLES · "D525/D530 answer/correction history names actor, date and sides, while no-op/refusal creates no role line" · `expect(lines.map((r:any)=>[r.from,r.to])).toEqual([['Unresolved','Blue'],['Blue','Red']])` (163) | YES (535.4) |
| 535.5 | A correction never rewrites the remarks or mission words | NOT HELD | ROLES "real answer intent writes one annotation, keeps the programme byte-for-byte…" holds it for a FIRST answer only (`expect(JSON.stringify(DAYS)).toBe(day)`, 49); no test checks the words after a correction. Missing (unit, ROLES harness): answer Blue, snapshot `JSON.stringify(DAYS)` and `SCHED`, answer Red through `setMissionRole(roleTarget(…),'red')`; both unchanged. | — |
| 535.6 | The exact DS / red / red air missions get no override — a stored answer never changes their red | HELD | MR › "%s is exact automatic Red, even with a contrary stored answer" (8) — `role: 'red'` | YES (535.6) |
| 535.7 | … and no Choose / Change button or question is offered for them | HELD | MR same (8) — `conditional: false` (the button needs `roleTarget`, null when not conditional); OFF "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer" (178–179) | YES (535.7 a, b) |
| 535.8 | The button is temporary — gone once the Remarks box is left | NOT HELD | = 534.11's missing case, with an answer chosen. | — |
| 535.9 | Only RELEVANT remarks offer it — a formation with no DS/red wording gets no button | NOT HELD | Missing (unit, INT harness): ACM, no cue anywhere; focus `fr:0.0.0.0`; settle; `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)`. | — |

In the rows, not on the line: D527 — no permanent line indicator or always-visible role field (D519); the same
formation-wide question and the existing schedule-edit permission apply.
Disagreements (page / rows / app / tests):
- The app keeps every answer by its wording: after a correction the old wording's answer is gone only for that wording;
  a retyped old wording gets its old answer back (ROLES line 105). Not a contradiction of the line; noted.
Line verdict: NEEDS 4 CASES (535.3, 535.5, 535.8 = 534.11's case, 535.9 — all unit). Five claims proved; 535.1's assertion re-named to line 231.

## Line 536: "The blue/red question sits below the formation's area strip …" [D520, D529]
Rulings opened: D520 (the temporary question below the formation after leaving completed remarks — approves the
placement after the formation's AREA strip and its temporary vertical space, not the earlier overlay covering Remarks;
remarks stay visible; either answer removes the temporary space; preserve the next tap / Tab focus); D529 (narrows
when it shows; "The placement stands").

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 536.1 | The question sits below the formation's area strip (week and Board) | NOT HELD (browser) | Only DOM order is checked (INT "D598 — a cue typed on a second formation…" `question(...).previousElementSibling?.getAttribute('data-role-formation')` (162)) — that is not what the browser draws. Missing (browser, E2E harness): Board and week, desktop and phone; type "DS FOR EAGLE" + Tab; measure `.mission-role-question` box top ≥ the formation's `.sb-area[data-role-formation]` / `.form` bottom (within 1px) and its left within the formation's width. | — |
| 536.2 | Its remarks stay in sight (not covered) | NOT HELD (browser) | Missing (browser): after the question opens, the Remarks box's rectangle does not overlap the question's, and `elementFromPoint` at the Remarks' centre is the Remarks box; it lies within the viewport. | — |
| 536.3 | Answering Blue removes the question's space | HELD | INT · "D598 — a cue typed on a second formation opens its question BESIDE the first one's; each is answered on its own" · `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` (172) | YES (536.3) |
| 536.4 | Answering Red removes the question's space | HELD | OFF · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` (46) | YES (536.4) |

In the rows, not on the line: D520 — keep the next tap / Tab focus and wait for the transition without interrupting
typing; the question is temporary vertical space, not an overlay.
Disagreements: none found. (Unit tests can only see the node removed; whether the browser closes the gap is a
look — but removal of the node is what removes the space.)
Line verdict: NEEDS 2 CASES (536.1, 536.2 — browser, measuring the drawn page). 536.3 and 536.4 proved. If the cases are not written, the remainder that stays: "The blue/red question sits below the formation's area strip, its remarks still in sight".

## Line 540: "A chosen role is remembered until its mission or its relevant DS or red wording changes …" [D525]
Rulings opened: D525 (remember the chosen role until its mission or relevant DS/red support wording changes; crew and
timing changes do not ask again; context changes invalidate the answer without guessing the replacement; D526 saves
the edited wording while unresolved; case/space normalisation is an implementation detail; when tracking is off no
question appears). D520 is cited by D525 only as background.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 540.1 | A crew change keeps the chosen role (same answer still applies) | HELD | ROLES · "MIX3 MIX4 MIX5 unrelated own text/crew/stores/reorder and cancellation keep the applicable answer with no answer-history write" · `expect(roleTarget(0,'role-test')!.id).toBe(t.id)` (209) | YES (540.1) |
| 540.2 | A timing change keeps the chosen role | HELD | MR · "sorts unique cue clauses deterministically; includes cancelled aircraft wording and ignores crew/times" · `expect(missionContext(f)).toBe('[1,"ACM",["DS FOR VL","RED FROM RU"]]')` (28) (f.to set to 15:00) | YES (540.2) |
| 540.3 | A change of the mission ends the remembered answer | NOT HELD (re-sorted after the break) | First named: ROLES "same side makes no envelope…" line 59 — the break (the answer made independent of the mission) left it passing: its refusal comes from the question being out of date, not from the mission change. Missing (unit, MR harness): `const f=formation('ACM',['DS FOR VL'])`, build `record` for `missionContext(f)` (side 'red'), then `f.msn='BFM'`; `expect(resolveMissionRole(f,()=>({id,answer:record})).role).toBe(null)` — or, ROLES harness, answer Red, set the mission to "BFM" through `writeText('ff:0.0.0.msn','BFM')`, `expect(readRole(roleTarget(0,'role-test')!.id)).toBeUndefined()`. | NO — the named test still passed (540.3) |
| 540.4 | A change of the relevant DS / red wording ends the remembered answer | HELD | MR › "pins collision-free tuple identity and reads only its matching record" · `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), () => ({ id, answer: record })).role).toBe(null)` (44) | YES (540.4) |
| 540.5 | A change of remarks wording that is NOT DS / red (e.g. "BRIEF 30 PRIOR") keeps it | HELD | MR › "pins house separators and preserves a slash, comma and undelimited number" · `expect(missionContext(formation(' acm ', ['DS FOR VL // BRIEF 30 PRIOR']))).toBe('[1,"ACM",["DS FOR VL"]]')` (17) | YES (540.5; collateral noted) |
| 540.6 | A timing edit never asks again | HELD | OFF · "changing an unanswered cue to another cue asks again, while a noncue/timing edit does not" · `toBeNull()` (69) (after Later, not after an answer) | YES (540.6) |
| 540.7 | A crew change never asks again (through the screen) | NOT HELD | Only the identity is held (540.1); no test changes crew through the screen and checks no question. Missing (unit, INT harness): answer Red; move a person into seat `0.0.0.0` through the real route (board drop or crew panel); settle; `expect(…'.mission-role-question')).toBeNull()` and `readRole(id)?.side` still 'red'. | — |

In the rows, not on the line: D525 — context changes invalidate without guessing the replacement; D526 — edited words
are saved while the new role is unresolved; normalisation of case and spaces is an implementation detail (built: case
and runs of spaces are folded, so "ds for vl" = "DS FOR VL"); when tracking is off no question appears.
Disagreements (page / rows / app / tests):
- "Remembered until … changes": the app never forgets an answer — it is kept for that exact wording and comes back if
  the wording returns (ROLES line 105, Undo; also retyping it). The line could be read as the answer being dropped.
- A cancelled aircraft's DS/red wording is part of the "relevant wording" (MR line 23–28), so cancelling or reinstating
  does not change it, but editing a cancelled aircraft's remarks does.
Line verdict: NEEDS 2 CASES (540.3, 540.7 — unit). Five claims proved; 540.3 re-sorted NOT HELD after its break left the named test passing.

## Re-proved numbers
None given to this group.

## Summary
| | count |
|---|---|
| Lines | 5 (533, 534, 535, 536, 540) |
| Claims | 44 (533: 12 · 534: 12 · 535: 9 · 536: 4 · 540: 7) |
| HELD and proved (named assertion failed on the break) | 31 |
| HELD but the break did not fail the named assertion — re-sorted NOT HELD | 1 (540.3); plus 534.2, sorted NOT HELD in Part A, confirmed by a break that only crashed |
| HELD with assertion re-named after the break | 1 (535.1: line 232 → 231), counted in the 31 |
| HELD (browser — not proved here) | 0 |
| NOT HELD | 13 (533.12, 534.2, 534.8, 534.11, 534.12, 535.3, 535.5, 535.8, 535.9, 536.1, 536.2, 540.3, 540.7) |
| CANNOT | 0 |
| NOT BUILT | 0 |
| Missing cases | 12 distinct: 10 unit (535.8 shares 534.11's case), 2 browser (536.1, 536.2) |
| Breaks run | 36 (each: baseline, broken, restored; every baseline and every restore passed) |
| Minutes | about 35 on Part A, about 45 on Part B |

No line is HELD WHOLE. Restore check run: `tar -df ../base.tar | grep -v node_modules | head` printed only file permission / owner lines (every file of the export — extraction metadata) and "Mod time differs" for the four broken source files; no content, size or missing-file difference.
