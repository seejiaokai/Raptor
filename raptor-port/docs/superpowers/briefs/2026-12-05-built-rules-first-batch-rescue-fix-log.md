# Rescue fix log — chat A279, 5 Dec 26 (scratch copy D:/raptor-work/a279/s5)

Helper scripts: scratchpad `brk.mjs` (exact string replacement, once each), `run.sh` (break → run → restore from base2.tar → tar -d check → re-run).

## Job 1 — Astra 1 · msq-b5-role-undo.test.ts · "D530 — a blue/red answer is saved: its stored row holds the side chosen"
- Reproduced: YES. Break `src/storage/postman.ts` putMany filters out settings rows whose id holds `@missionrole:` (b1.json). Case PASSED under it (1 passed).
- Changed: added `expect(JSON.parse(be.peek('settings', 'u142@missionrole:' + t.id) ?? 'null')?.side, 'the backend stored the chosen Red answer').toBe('red')` after the existing whiteboard assertion (key shape as the whiteboard row; MemoryBackend.peek). Title unchanged.
- Proof: under the same break FAILED at 'the backend stored the chosen Red answer: expected undefined to be 'red''. Restored (tar -d clean), passes.

## Job 2 — Astra 2 + Opus 3 · mission-roles.test.ts · the two D535 cases (wording changed; someone else answered)
- Reproduced:
  - Break A (`sameQuestion`: `&& t.id===now.id` removed, b2a.json) on the wording case: NOT REPRODUCED as a surviving break — the case already FAILED, at 'not the same wording: the answer is refused: expected true to be false' (agrees with Opus M4). The added assertions were still put in, as the job list asks; they now catch it earlier and name the screen's renewal path.
  - Break B (`sameQuestion`: `&& t.roleRevision===now.roleRevision` removed, b2b.json) on the someone-else case: REPRODUCED — 1 passed under the break.
  - Opus 3 (the refusal's message not held): accepted as stated (reasoned; the message break below passed the old case's assertions).
- Changed: import `sameQuestion` (and, for later jobs, `authorize`, `deriveActor`, `setMe`, `DEFAULT_ME`). Wording case: `expect(sameQuestion(t),'set-up: the question is open before the wording changes').not.toBeNull()` before the edit; `expect(sameQuestion(t),'changed wording ends the original question').toBeNull()` after it. Someone-else case: `'set-up: the question is open before the other answer'` non-null before; `'another person’s answer ends the original question'` null after; the refusal kept in `r`, and `expect(JSON.stringify(r),'the refusal says the role was changed by someone').toMatch(/changed this mission role/)`. Existing refusal and unchanged-answer assertions kept. Titles unchanged.
- Proof:
  - Break A → FAILED at 'changed wording ends the original question'. Restored, passes.
  - Break B → FAILED at 'another person’s answer ends the original question'. Restored, passes.
  - Message break (b3msg.json: "changed this mission role." → "could not save.") → FAILED at 'the refusal says the role was changed by someone'. Restored, passes.

## Job 3 — Opus 1 · mission-roles.test.ts · "D530 — a blue/red answer shows in the change history with who made it"
- Reproduced: YES. Break H2 (bH2.json, `src/engine/editlog.ts` logAction: a line with fld 'mission-role' takes `who` from its formation's first pilot, found by `at.sub` = the formation row id). Note: a first attempt in `changelines.ts` that rewrote the last ELOG row did nothing (lines are kept deferred), so the break was put in logAction itself. The pre-edit case (run as a temporary copy with my edit reverted, oldH.json, then deleted) PASSED under H2: 1 passed.
- Changed: signs in as `{user:'stiff',role:'admin',pid:'stiff'}` with `setMe('stiff')` (restored to DEFAULT_ME in a finally); set-up guards 'set-up: the signed-in admin is the named person who answers' (= PEOPLE.stiff.cs) and 'set-up: the person answering is not on the line' (≠ PEOPLE.bane.cs, the line's only pilot); the old 'set-up: the signed-in admin has a name' (toBeTruthy) replaced by the stricter toBe(stiff's callsign); the named assertion unchanged. Title unchanged.
- Proof: H2 → FAILED at 'the history line names who made the answer: expected 'Ranger' to be 'Saber''. H1 (bH1.json, who: 'Unknown') → FAILED at the same assertion ('Unknown' vs 'Saber'). Restored each, passes.

## Job 4 — Opus 2 · mission-roles.test.ts · "D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already chosen"
- Reproduced: YES. M1 (bM1.json: `canEditSched() &&` removed from `sameQuestion`) and M2 (bM2.json: `authorize` returns true for 'insights.role.set') — the pre-edit case (temporary copy, oldM.json) PASSED under each (1 passed).
- Changed: while the member is signed in, before the end-to-end refusal: `expect(sameQuestion(roleTarget(0,'role-test')!),'the question’s own check gives a member no question').toBeNull()` and `expect(authorize('insights.role.set',deriveActor()),'the permission table refuses a member the mission-role write').toBe(false)` (the app's own actor from the member session — role 'member', personId bane — through the installed perms.ts resolver). Comment: three locks; the commit gate's ownership check is a third, not asserted alone. End-to-end refusals unchanged. Title unchanged.
- Proof: M1 → FAILED at 'the question’s own check gives a member no question'. M2 → FAILED at 'the permission table refuses a member the mission-role write'. Restored each (tar -d clean), passes.

## Job 5 — Astra 3 · insights-published.test.tsx · the four "D478 — … move only with the amendment" cases
- Reproduced: YES in substance — none of the four cases read `insightsHTML()` (every assertion is on `computeInsights()`), so a renderer break cannot reach them; the breaks below, run on the new cases, fail only at the new 'displayed' assertions, which shows nothing else in the case sees them. (The pre-edit cases were not run separately under each renderer break.)
- Changed: a `shown()` reader inside the describe block, reading the window as `insightsHTML()` draws it — the tiles (sorties, formations, issues), the flying-load row (`.mix-numbers .v`) and the work-hours row (`.v`) by callsign, the "By day" row by the day's name (sorties · formations · issues), the "Conflicts by type" row by its label (`wlbl(WCODE[code])`), the not-flying chips; a row not drawn reads 0 / ''. Each case adds baseline / waiting / amended display assertions beside the existing computed ones (computed first in each stage):
  - cancellation: Sorties and Formations tiles and Tuesday's row (ac, forms);
  - taken off a seat: his displayed sorties and work hours (`lgT(mins)`), with `setInsightsAll(true)` (reset in finally) since one sortie may sit below the first twelve;
  - hidden warning: the issues tile, Tuesday's issues in "By day", the Long day row in "Conflicts by type";
  - put on a seat: his callsign among the chips at baseline and waiting, absent after; plus 'amended: the displayed list still names the others not flying' (chip count = computed idle count).
  Imports added: `WCODE`, `wlbl`, `lgT`, `setInsightsAll`. Titles unchanged.
- Proof (each restored after, tar -d clean, passes; 12/12 whole file):
  - bR1 Sorties tile prints literal 0 → cancellation FAILED at 'baseline: the displayed sorties tile is the published figure' (0 vs 32).
  - bR2 work hours `lgT(0)` → taken-off FAILED at 'baseline: his displayed work hours are the published figure' ('0 min' vs '6h05').
  - bR3 issues tile literal 0 → hidden warning FAILED at 'baseline: the displayed issues tile is the published figure' (0 vs 38).
  - bR4 idle chips emptied → put-on FAILED at 'baseline: his name is displayed among those not flying'.
  - extra: bR5 day row "0 sorties · 0 formations" → cancellation FAILED at "baseline: Tuesday's displayed row is the published figure"; bR6 flyer `.v` literal 0 → taken-off FAILED at 'baseline: his displayed sorties are the published figure'; bR7 day issues literal "1 issue" → hidden warning FAILED at "baseline: Tuesday's displayed issues (by day) are the published figure"; bR8 by-type count literal 0 → FAILED at 'baseline: the displayed long work day row (by type) is the published figure'.
- Open: every renderer break here is a constant one, so it fails at baseline; no break was run that draws the right figure at baseline and the wrong one only while waiting or after the amendment (the waiting/amended display assertions are written, not proved alone by a break).

## Job 6 — Astra 4 · "D478 — a man taken off a seat on published Tuesday: …"
- Reproduced: YES. Astra's input (bA4.json: Tuesday ground item `{prog:'GROUND DUTY',str:'0500',end:'1800',who:'nact'}` in `src/engine/data.ts`) on the pre-edit case (temporary copy, oldA4.json): FAILED at 'amended: he works fewer hours: expected 1180 to be less than 1180' — a false failure on a correct app.
- Changed (the preferred fix): a controlled man — the first roster man not flying AND with no work hours this week (guard 'set-up: someone on the roster has no flying and no work this week') — is put on the first Tuesday seat BEFORE Tuesday is published; guards 'set-up: the one flight is his only sortie' (n = 1) and 'set-up: the sole flight gives him work hours' (> 0). The seat is then emptied. Amended assertions: 'amended: his sole sortie is gone' (0) and 'amended: his sole work activity is gone' (0) — these replace 'amended: he flies one fewer' / 'amended: he works fewer hours' with stricter equivalents (before = 1 → 0; hours to 0). Waiting assertions unchanged in wording.
- Proof: with Astra's ground duty applied (bA4.json), the new case PASSES (1 passed). Amended half: bA6.json (`src/engine/insights.ts`: a day's work spans kept from every earlier count — hours stay at the version before the amendment) → FAILED at 'amended: his sole work activity is gone: expected 365 to be +0'. Restored, passes.

## Job 7 — Opus 4 · mission-role-interim-fixes.test.tsx · "D535 — an open blue/red question stays on screen through a crew change on its own formation"
- Not a break-proof job: a three-line comment added at the head of the body saying the case holds that a crew drag neither ends nor re-asks the open question, and that it does NOT go through the re-resolve path (the target stays current after a crew drag). No other change. Title unchanged.

## Final
- Whole files: msq-b5-role-undo 3/3, mission-roles 34/34, insights-published 12/12, mission-role-interim-fixes 31/31 — all pass.
- tar -d against base2.tar (excluding node_modules, dist): only test files listed (the four above plus six test files changed in earlier rounds). No temporary oldrepro test file left.
- No test title changed. No skip, no if around a test.
