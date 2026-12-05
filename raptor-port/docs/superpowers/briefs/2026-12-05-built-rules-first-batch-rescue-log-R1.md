# Rescue log R1 (scratch copy D:/raptor-work/a279/s5/raptor-port), 5 Dec 26, 04:52 to about 05:25

Untouched app at the start: mission-roles.test.ts, mission-role-offer.test.tsx and mission-role-interim-fixes.test.tsx pass (89 tests).
Breaks applied by scratchpad/r1-break.mjs (exact anchors; each listed below), run by scratchpad/r1-run.sh, each app file
restored with `tar -xf ../base2.tar raptor-port/<path>` and the case run again (pass). Raw outputs: D:/raptor-work/a279/s5/out-<break>.txt
and out-<break>-r.txt.

## 7 — 533.4 / 535.7: exact DS, RED, RED AIR — no question and no button on the screen
- New case, src/ui/mission-role-offer.test.tsx:
  `D527 D533 D535 — a formation whose Mission is typed as exactly DS, RED or RED AIR gets no blue/red question and its Remarks offers no Choose or Change mission role button`
  (Remarks carry a DS cue; a set-up assertion shows Mission ACM offers Choose; each mission typed into the week's Mission box)
- Untouched: pass.
- Break a (Opus's): src/state/mission-roles.ts roleTarget `if (!result.conditional) return null` -> `if (!result.conditional && result.role!=='red') return null`.
  FAIL at 'Mission exactly DS: no blue/red question opens' (got 1).
- Break b (button alone): break a + src/ui/mission-role-offer.ts edit handler `if(after&&after.id!==before.id&&!readRole(after.id))` -> `if(false&&after&&after.id!==before.id&&!readRole(after.id))`.
  FAIL at 'Mission exactly DS: its Remarks offers no Choose or Change mission role button' (got 1).
- Break c (the third mission reached): roleTarget `if (!result.conditional && String(source.f.msn)!=='RED AIR') return null`.
  FAIL at 'Mission exactly RED AIR: no blue/red question opens'.
- Restored: pass.

## 1-6 — new cases at the end of src/state/mission-roles.test.ts
1. D526 later answer its own Undo step. `D526 D530 — a later blue/red answer is its own Undo step: one Undo takes the answer back and leaves the saved Remarks wording as it was`
   Break B1: src/undo/timeline.ts ingest `if (NOT_STEPS.has(env.type)) {` -> `if (NOT_STEPS.has(env.type) || env.type === 'insights.role.set') {` (an answer makes no Undo step).
   FAIL at 'the one Undo takes back the answer'. Restored: pass.
   Note: 'the earlier saved wording stays as it was' is not proved by a break of its own.
2. D526 creation needs no answer. `D526 — a day template that creates a line with DS wording and no blue/red answer is applied and saved: creating it needs no answer first`
   Break B2: src/state/mission-roles.ts withFreshMissionRoles: after create(), throw CmdRefused when any formation on the week is conditional and unanswered.
   FAIL at 'the new line is created with no answer: the template applies' ('noop'). Restored: pass.
   Scope: the day template is the one creation route that runs through the fresh-row adapter; + Line comes up blank (nothing to answer).
3. D526 no publication block. `D526 — nothing blocks publishing a day while a blue/red role on it is unanswered`
   Break B3: src/state/sched-commit.ts commitSetDayApproved, first line `if (on && /\bDS\b/i.test(JSON.stringify(DAYS[di]))) return TIME_REFUSED`.
   FAIL at 'the publish is not refused'. Restored: pass.
4. D527 schedule-edit permission. `D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already chosen`
   First try (sameQuestion's `canEditSched() && ` removed alone): the case PASSED — the commit gate (src/state/perms.ts) also refuses a member's write; it proves nothing.
   Break B4 (three changes, one claim: the permission not applied): sameQuestion's `canEditSched() && ` removed; perms.ts record guard line `      case 'insights.role':` removed;
   perms.ts table `[T.missionrole]: row(cell('C R U D'), cell('R'))` -> `cell('C R U D')` for the member.
   FAIL at 'a member’s answer is refused'. Restored: pass. 'a member’s correction is refused' is not proved by a break of its own.
5. D530 saved / in history with who / undoable.
   5a src/state/msq-b5-role-undo.test.ts `D530 — a blue/red answer is saved: its stored row holds the side chosen`.
      Break B5a: src/state/persist.ts `registerMapper('insights.role', c=>{` -> `registerMapper('insights.role', c=>{ if (c) return [];`.
      FAIL at 'the answer is saved: its stored row holds Red'. Restored: pass.
   5b `D530 — a blue/red answer shows in the change history with who made it`.
      Break B5b: src/engine/editlog.ts logAction `who: HOOKS.whoami()` -> `who: ''`.
      FAIL at 'the history line names who made the answer' (expected '' to be 'Ranger'). Restored: pass.
   5c can be undone: the case of claim 1 (its break B1).
6. D535 checked afresh when pressed — one case per condition:
   6a formation: `D535 — an answer pressed for a formation that has since gone is refused, and nothing is saved`.
      Break B6a: sameQuestion `const now=roleTarget(t.di,t.formationRid)` -> `...||t`. FAIL at 'not the same formation any more: the answer is refused'.
   6b wording: `D535 — an answer pressed after the formation’s wording changed is refused, and neither wording gets it`.
      Break B6b (two changes; a changed day revision ALSO refuses, so both go): sameQuestion `&& t.id===now.id && ` -> `&& `;
      targetIsCurrent `return !!now && t.dayRevision===now.dayRevision && t.formation===now.formation` -> `... || t.id!==now.id)` (a changed wording passes).
      FAIL at 'not the same wording: the answer is refused'.
   6c view: `D535 — an answer pressed after he moved to another page and back is refused`.
      Break B6c: sameQuestion ` && t.view===viewStamp()` removed. FAIL at 'not the same view: the answer is refused'.
   6d sign-in: `D535 — an answer pressed after a new sign-in, even of the same admin, is refused`.
      Break B6d: sameQuestion ` && t.session===SESSION` removed. FAIL at 'not the same sign-in: the answer is refused'.
   6e nobody else's answer between: `D535 — an answer pressed after someone else answered the same formation is refused, and the other person’s answer stands`.
      Break B6e: setMissionRole first line `t={...t,roleRevision:revisionOf('insights.role',roleRecordId(t.id,t.unit))}` (the stale token refreshed).
      FAIL at 'someone else answered in between: the answer is refused'.
   All restored: pass.

## 8 — 540.6: chosen role, timing edit — src/ui/mission-role-interim-fixes.test.tsx
`D525 — with a blue/red role chosen, a take-off time edit on the same formation keeps the answer and never asks again`
- Break B8a (edit handler asks on a '.to' edit) alone: PASSED — the edit handler's field pattern never matches a take-off box, so it was not reached.
- Break B8a2: mission-role-offer.ts editFacts pattern `(?:\.(\d+)|\.msn)$` -> `(?:\.(\d+)|\.msn|\.to)$` and the ask condition `... ||fieldKey(el).endsWith('.to')`.
  FAIL at 'a timing edit never asks again' (got 1). Restored: pass.
- Break B8b: src/engine/mission-role.ts contextParts mission `normalize(f?.msn)` -> `normalize(f?.msn) + ' ' + normalize(f.to)` (timing counts as wording).
  FAIL at 'a timing edit keeps the chosen answer'. Restored: pass.

## 9 — 537.12b: open question, crew edit on the same formation
`D535 — an open blue/red question stays on screen through a crew change on its own formation` (the Edit Schedule roster-puck drag)
- Break B9 (placeOf includes the crew) alone: PASSED — in this harness the edit never makes the question out of date, so the place check is not run.
- Break B9c: placeOf includes the crew AND reconcileAsking treats a changed place as out of date (`if(!targetIsCurrent(open.target) || open.place!==placeOf(open.target))`).
  FAIL at 'a crew change on its own formation: the question is still on screen, once' (got []). Restored: pass.
- The timing part, held by the cited test `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation`:
  Break B9tc: placeOf includes f.to AND the same reconcile change. FAIL at line 77, `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (no message) — the assertion right after the same formation's take-off edit. Restored: pass.
  (B9t, the place change alone, PASSED — not reached, as above.)

## 11 — D529 reading: removing or adding an aircraft that leaves one formation needing an answer asks once
- Removing: existing `removing one aircraft through the real Board route asks for the remaining formation changed context` (src/ui/mission-role-offer.test.tsx), assertion `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (no message).
  Break B11: mission-role-offer.ts structural `if(changedIdentities===1&&changed.length===1)` -> `if(false)`. FAIL at that assertion (expected length 1, got 0). Restored: pass.
- Adding: the Board's + aircraft (board.ts) adds a blank aircraft (no remarks); the wording a role is keyed on cannot change by it, so no adding gesture can leave a formation needing an answer. Not held; nothing to hold today.

## 10 — 540.5
- (a) `D525 — with a blue/red role chosen, a remarks change in another clause after // keeps the answer and never asks again`
  Break B10a: engine/mission-role.ts contextParts `split(/;|\/\//)` -> `split(/;/)`. FAIL at 'a change in another clause after // keeps the chosen answer'.
  `D525 — with a blue/red role chosen, a remarks change in another clause after ; keeps the answer and never asks again`
  Break B10b: -> `split(/\/\//)`. FAIL at 'a change in another clause after ; keeps the chosen answer'. Both restored: pass.
- (b) a temporary probe (appended, run, removed; file compared identical): Red chosen on `DS FOR VL REJOIN 1430`, then typed `DS FOR VL REJOIN 1440`:
  the words saved; the Red answer no longer applies (none read for the new wording); the blue/red question opened again (1).

## 12 — 538.5 / 598.7: "Load onto working copy"
`D523 D529 D598 — loading an issued version onto the working copy that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role`
(Monday published with ALPHA and BRAVO Mission DS2 unanswered; working copy changed to ACM on both; the issued version looked at; its own banner button pressed twice — the load and its confirm.)
- Untouched: pass, first try (about 8 minutes).
- Break B12: mission-role-offer.ts structural watcher also listens to `[data-restore]`, and asks for every changed formation (`for(const t of changed){...show(t,true,field)}`).
  FAIL at 'loading an issued version leaving several formations needing answers: no question opens by itself' (got questions). Restored: pass.

## End
- Four touched files run whole: 4 files, 108 tests, all pass.
- tar -df against base2.tar lists only test files (mine and others' already differing at the start: e2e/insights.spec.ts, insights-mission-mix.test.ts, rulesfirst-2-standby.test.ts, insights-mix.test.tsx, insights-published.test.tsx). No app file differs.
