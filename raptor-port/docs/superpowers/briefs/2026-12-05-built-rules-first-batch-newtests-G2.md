# Proof log — group G2, copy s2 (chat A279, 5 Dec 26)

Baseline whole-file runs before any case (Duration): OFF 52.25s (25 tests) · INT 27.60s (12) · ROLES 7.32s (20) · MR 0.44s (21).
OFF = src/ui/mission-role-offer.test.tsx · INT = src/ui/mission-role-interim-fixes.test.tsx · ROLES = src/state/mission-roles.test.ts · MR = src/engine/mission-role.test.ts

### 533.12 — with tracking Off, typing a cue asks nothing (and offers no button)
- OFF · `D521 D518 — with tracking Off, typing a DS cue in Remarks asks nothing and offers no Choose button`
- Assertion A (the question): line 190 `expect(document.querySelectorAll('.mission-role-question'),'tracking Off: the cue raises no question').toHaveLength(0)`
- Assertion B (the button): line 194 `expect(document.querySelectorAll('[data-role-choose]'),'tracking Off: no Choose mission role button').toHaveLength(0)`
- Result 1: passed, 1 test.
- Break A (one logical change, "the question path ignores tracking" — the app has three independent tracking gates on it, and the claim only goes false with all three off; with one or two off the test still passed, which was tried first):
  src/ui/mission-role-offer.ts `edit`: `if(!el||!missionTracking()||!canEditSched()||CURPAGE!=='editsched')return` → `if(!el||!canEditSched()||CURPAGE!=='editsched')return`;
  src/state/mission-roles.ts `sameQuestion`: `return now && missionTracking() && canEditSched()` → `return now && canEditSched()`;
  src/ui/html.ts line 2273: `${HOOKS.missionRoleEnabled()?` data-role-formation…` → `${true?` data-role-formation…`.
  Result 2: failed at mission-role-offer.test.tsx:190 — expected length 0, received 1 (a question section).
- Break B (the button path ignores tracking): the edit gate restored; the other two kept; plus `focus` handler `const t=el && missionTracking()&&canEditSched() ? …` → `const t=el && canEditSched() ? …`.
  Result 2: failed at mission-role-offer.test.tsx:194 — expected length 0, received 1 (the Choose button).
- Result 3: all restored, passed (1 test); restore check showed only the test file differing.

### 534.2 — his own Mission edit that leaves the formation needing an answer opens the question by itself
- OFF · `D529 — his own Mission edit that leaves the formation needing an answer asks Blue or Red by itself` (a case of its own; the ROLE-BLANK-CALLSIGN test left untouched)
- Assertion: line 200 `expect(document.querySelectorAll('.mission-role-question'),'a Mission edit that needs an answer opens the question').toHaveLength(1)` (line 199 first checks the Mission really saved "DS-2")
- Result 1: passed, 1 test.
- Break: src/ui/mission-role-offer.ts `edit`: `gen=roleTargetGeneration();if(!before)return` → `…;if(!before||fieldKey(el).startsWith('ff:'))return` (a Mission edit no longer asks; Remarks edits unchanged).
- Result 2: failed at mission-role-offer.test.tsx:200 — expected length 1, received 0 (the save assertion at 199 still passed).
- Result 3: restored, passed (1 test).

### 534.8a — an Undo / Redo that brings a cue back never asks
- OFF · `D529 — an Undo or a Redo that brings an unanswered cue back never asks by itself` (presses the top bar's real Undo / Redo buttons, #undoBtn / #redoBtn, after installing the app's global Undo by dynamic import, as boot does; the timeline is reset in a finally)
- Assertion U (Undo): line 212 `expect(document.querySelector('.mission-role-question'),'an Undo that brings a cue back never asks').toBeNull()`
- Assertion R (Redo): line 216 `expect(document.querySelector('.mission-role-question'),'a Redo that brings a cue back never asks').toBeNull()`
- Result 1: passed, 1 test.
- Break U (an ADDED asking branch — no existing line to switch off): src/ui/mission-role-offer.ts `installMissionRoleOffers`, the store-change `schedule` timer also asks for every formation whose wording context changed since the last store change and now needs an answer (a context snapshot map kept beside it).
  Result 2: failed at mission-role-offer.test.tsx:212 — expected null, received the question section.
- Break R: the same added branch, run only after a Redo press (src/ui/topstate.ts redo: `(globalThis as any).__redoBreak = true` before `globalRedo()`; the branch gated on that flag).
  Result 2: failed at mission-role-offer.test.tsx:216 — expected null, received the question section (the Undo assertion at 212 passed).
- Result 3: both files restored, passed (1 test).

### 534.8b — another person's change never asks by itself
- OFF · `D529 — another person’s change that leaves the formation needing an answer never asks by itself` (a remote `commitAs` by another admin writes the Remarks, as state/sched-dayrecords.test.ts does; dynamic imports, no new import line)
- Assertion: line 226 `expect(document.querySelector('.mission-role-question'),'another person’s change never asks').toBeNull()` (223–225 check the change landed and the formation now needs an answer)
- Result 1: passed, 1 test.
- Break: Break U above (the store-change timer asks for any changed formation needing an answer).
- Result 2: failed at mission-role-offer.test.tsx:226 — expected null, received the question section.
- Result 3: restored, passed (1 test). Restore check: only the test file differs.

INT cases share one small helper added under the marker, `selectBox(from,to)` (focusout on the box left with relatedTarget, focus, focusin on the box picked).

### 534.11 — the Choose button is temporary: gone once the Remarks box is left
- INT · `D529 — the Choose mission role button is temporary: it goes once he leaves the Remarks box`
- Assertion: line 303 `expect(document.querySelectorAll('.mission-role-action'),'Remarks left: the button is gone').toHaveLength(0)` (line 301 first checks the button shows with "Choose mission role")
- Result 1: passed, 1 test.
- Break (one logical change, "leaving the box never takes the button away" — three removal paths; with only the first, or the first two, off the test still passed): src/ui/mission-role-offer.ts focus handler `if(t&&el)show(t,false,el);else clearOffered()` → `if(t&&el)show(t,false,el)`; blur timer `if(alive&&epoch===offerEpoch&&offered…` → `if(false&&alive&&…`; edit timer `else if(offered && document.activeElement!==offered.field…` → `else if(false&&offered && …`.
- Result 2: failed at mission-role-interim-fixes.test.tsx:303 — expected length 0, got 1.
- Result 3: restored, passed.

### 535.8 — the Change button is temporary: with an answer chosen, gone once the Remarks box is left
- INT · `D527 — the Change mission role button is temporary: with an answer chosen it goes once he leaves the Remarks box` (Red chosen through the real answer command first; line 311 checks the button reads "Change mission role")
- Assertion: line 313 `expect(document.querySelectorAll('.mission-role-action'),'Remarks left: the Change button is gone').toHaveLength(0)`
- Result 1: passed (run together with 534.11: 2 tests matched "button is temporary", both titles named).
- Break: the same three-path break as 534.11, the same run.
- Result 2: failed at mission-role-interim-fixes.test.tsx:313 — expected length 0, got 1.
- Result 3: restored, passed.

### 534.12 — the button shows for the Remarks box only (not the Mission box)
- INT · `D529 — the mission role button shows for the Remarks box only, never for the Mission box of the same formation`
- Assertion: line 319 `expect(document.querySelectorAll('.mission-role-action'),'the Mission box offers no mission role button').toHaveLength(0)` (line 318 checks the caret really is in the Mission box)
- Result 1: passed, 1 test.
- Break: src/ui/mission-role-offer.ts `focusedTarget`: `if(!fieldKey(el).startsWith('fr:')) return null` → `if(!/^f[rf]:/.test(fieldKey(el))) return null`.
- Result 2: failed at mission-role-interim-fixes.test.tsx:319 — expected length 0, got 1.
- Result 3: restored, passed.

### 535.3 — pressing "Change mission role" (answer chosen, wording unchanged) reopens the question; the new answer replaces the old
- INT · `D527 — pressing Change mission role with the wording unchanged reopens the question, and a new answer replaces the old`
- Assertion Q: line 332 `expect(document.querySelectorAll('.mission-role-question'),'Change mission role reopens the Blue / Red question').toHaveLength(1)`
- Assertion A: line 334 `expect(readRole(id)?.side,'the correction lands: Blue replaces Red').toBe('blue')` (also held at command level by ROLES line 163, 535.4)
- Result 1: passed, 1 test.
- Break Q: src/ui/mission-role-offer.ts click handler `if(b.hasAttribute('data-role-choose')) {show(fresh,true,field);` → `{if(!readRole(fresh.id))show(fresh,true,field);` (an answered formation's button does nothing).
  Result 2: failed at :332 — expected length 1, got 0.
- Break A: src/state/mission-roles.ts `setMissionRole`: `if (readRole(t.id)?.side===side) return` → `if (readRole(t.id)) return` (an answer is never replaced).
  Result 2: failed at :334 — expected 'blue', received 'red'.
- Result 3: restored, passed.

### 535.9 — only relevant remarks offer it: a formation with no DS/red wording gets no button
- INT · `D527 — a formation with no DS or red wording offers no mission role button in its Remarks box`
- Assertion: line 340 `expect(document.querySelectorAll('[data-role-ui]'),'no relevant wording: no button and no question').toHaveLength(0)` (line 338 checks the formation is ACM with empty remarks)
- Result 1: passed, 1 test.
- Break: src/state/mission-roles.ts `roleTarget`: `if (!result.conditional) return null` → commented out.
- Result 2: failed at :340 — expected length 0, got 1 (the button).
- Result 3: restored, passed.

### 540.3 — a change of the mission ends the remembered answer (person level, and engine level)
- INT · `D525 — a chosen role ends when its mission changes: the formation is unanswered again` — types the cue, presses Red on the question, types "BFM" in the Mission box (the real Mission edit), then reads the formation's current answer.
- Assertion: line 351 `expect(readRole(now.id),'a new mission: the old answer no longer applies').toBeUndefined()` (347 Red chosen; 349 the Mission really is BFM)
- Result 1: passed, 1 test.
- Break: src/engine/mission-role.ts — the context leaves the mission out: `missionContext` `return JSON.stringify([1, mission, clauses])` → `[1, mission && '', clauses]`, and `resolveMissionRole` `context = JSON.stringify([1, mission, clauses])` → `[1, mission && '', clauses]` (both lines build the same saved context; one logical change).
- Result 2: failed at mission-role-interim-fixes.test.tsx:351 — expected undefined, received the stored Red answer record.
- Result 3: restored, passed.
- MR (engine) · `D525 — a stored answer stops applying once the formation’s mission changes (same remarks)`
- Assertion: line 73 `expect(resolveMissionRole(f, () => ({ id, answer: record })).role, 'a new mission: the old answer no longer applies').toBe(null)` (line 71 checks it applied before)
- Result 1: passed, 1 test.
- Break: the same two-line break. (First tried on `resolveMissionRole` alone: then line 71 failed — the record's context came from the unbroken `missionContext` — so the break must move both lines together, as in the app.)
- Result 2: failed at mission-role.test.ts:73 — expected null, received 'red'.
- Result 3: restored, passed.

### 540.7 — a crew change never asks again (through the screen), and the chosen answer still applies
- INT · `D525 — a crew change never asks the mission role again and keeps the chosen answer` — Red answered on the question; a roster puck (a real person, not a placeholder) dragged onto the formation's first seat through Edit Schedule's drag-and-drop (dragstart / dragover / drop / dragend, as src/ui/drag.test.tsx does).
- Assertion N (never asks): line 367 `expect(document.querySelector('.mission-role-question'),'a crew change never asks again').toBeNull()` (366 checks the seat really changed)
- Assertion K (answer kept): line 368 `expect(readRole(roleTarget(0,f.rid!)!.id)?.side,'and the chosen answer still applies').toBe('red')`
- Result 1: passed, 1 test (first attempt picked the "ALL AVAIL" placeholder puck, which a flying seat refuses; the test now picks a real person — a test fix, before any break).
- Break N (an ADDED asking branch): src/ui/mission-role-offer.ts `installMissionRoleOffers` — a `drop` listener that, after the drop, asks for every formation needing an answer that has no open question.
  Result 2: failed at :367 — expected null, received the question section.
- Break K: src/engine/mission-role.ts — the context takes in the crew: both context lines `[1, mission, clauses]` → `[1, mission + aircraft.map(a => '|' + p).join(''), clauses]`.
  Result 2: failed at :368 — expected 'red', received undefined. (A first attempt that added crew to the cue clauses made every formation ask and crashed earlier at a click — discarded, not counted.)
- Result 3: restored, passed.

### 535.5 — a correction never rewrites the remarks or mission words
- ROLES · `D527 — correcting a chosen answer never rewrites the remarks or mission words` (Blue chosen, the day snapshotted, corrected to Red through the real answer command)
- Assertion: line 220 `expect(JSON.stringify(DAYS),'the correction leaves the remarks and mission words byte-for-byte').toBe(day)` (219 checks the correction landed)
- Result 1: passed, 1 test.
- Break: src/state/mission-roles.ts `setMissionRole` apply — on a correction, also enlist the schedule store and append " // CORRECTED" to the first aircraft's remarks (plus `import { schedStore } from './sched-commit'`). (A first try without enlisting the schedule store was refused by the command layer — the commit failed at line 218 — so the break had to go through the store, as a real rewrite would.)
- Result 2: failed at mission-roles.test.ts:220 — expected the day unchanged, received the remarks "DS for EAGLE // CORRECTED".
- Result 3: restored (both the line and the import), passed. Restore check: only the four test files differ.

## Whole files, after (all pass)
OFF 29/29, 52.04s (was 25, 52.25s) · INT 19/19, 33.53s (was 12, 27.60s) · ROLES 21/21, 6.08s (was 20, 7.32s) · MR 22/22, 0.41s (was 21, 0.44s).
Final restore check (`tar -df ../base.tar | grep -v -E 'Mode|Uid|Gid|Mod time' | grep -v node_modules`):
raptor-port/src/engine/mission-role.test.ts: Size differs
raptor-port/src/state/mission-roles.test.ts: Size differs
raptor-port/src/ui/mission-role-interim-fixes.test.tsx: Size differs
raptor-port/src/ui/mission-role-offer.test.tsx: Size differs
