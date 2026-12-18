# Blind read of the 34 new held-by-tests cases (chat A279)

**Who read it:** Opus 5.5, a fresh reader.
**What I read:** the exported copy `D:/raptor-work/a279/read10`, commit 5a8988edb3bae9eec31862340fee8a92cd95024a.
**What I could not see, on purpose:** the other reader, earlier readers' reports and the builders' logs. I did not open HANDOFF.md, and no handoff block reached my context.

**How I checked:** 30 mutation runs. Each one broke one app file in the copy, ran a single test file filtered to the case, then put the file back with `git checkout`. The script and its inputs are in `D:/raptor-work/a279/read10-scratch` (`mut.mjs`, `m1.json`–`m7.json`, `out-*.txt`). `git status --short` is empty at the end.

One side effect: `git checkout` put some restored files back with Windows line endings (autocrlf). Git reports no change.

## Findings, most serious first

### Finding 1 — `D530 — a blue/red answer shows in the change history with who made it` (src/state/mission-roles.test.ts). It passes when the history names the wrong person. RAN.
- **Set-up:** the test signs in as `{user:'ad',role:'admin'}` with no person id. The person who signs history lines therefore falls back to the default `bane` (callsign "Ranger"). The file's `beforeEach` also puts `bane` in the formation's only seat (`aircraft:[{p:'bane',…}]`). So "the person who answered" and "the pilot of the formation" are the same person.
- **The break (run H2):** in `src/engine/editlog.ts`, `logAction` was changed so that a `fld:'mission-role'` line takes its `who` from the formation's first pilot (a helper set up in `src/state/changelines.ts` just before the mission-role `logAction`). Every other line still used `HOOKS.whoami()`.
- **Expected:** the case fails, because the line names the crew member, not the person who answered.
- **What happened:** it passed (`1 passed`).
- **Also:** a cruder break that writes `'Unknown'` (run H1) is caught, so the assertion does something. But it cannot tell the person who answered from a person who flies on the line. It also depends on the demo data's default person.
- **Fix:**
  - Sign in as a named person who is not on the formation, for example `setSession({user:'stiff',role:'admin',pid:'stiff'})` with `setMe('stiff')`, or set the seat to someone else.
  - Assert `expect(who,'set-up: the person answering is not on the line').not.toBe(PEOPLE.bane.cs)`.
  - Assert `expect(lines[0]?.who).toBe(PEOPLE.stiff.cs)`, or assert `pid` against the signed-in person's id, which the row also carries.

### Finding 2 — `D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already chosen` (src/state/mission-roles.test.ts). It notices neither named lock being removed, and not both together. RAN.
- **Runs:**
  - M1: removed `canEditSched()` from the question's own check, `sameQuestion` in `src/state/mission-roles.ts`.
  - M2: made the permission table pass `insights.role.set` for anyone, in `authorize`, `src/command/permissions.ts`.
  - M3: both at once.
- **Result:** all three PASSED.
- **The reason:** a third lock refuses the member. The commit gate's ownership check, `perms.ts ownershipViolation → … case 'insights.role': return "an admin's record"`, gives `invalid` with the message "member-writes-own: an admin's record…" (run M3-probe2).
- **What the owner's rule needs:** D527 says only that "the existing schedule-edit permission apply". The rule is about outcome: a member cannot answer or correct. Any one lock gives that, and the case does fail if every lock is gone. So the title holds.
- **The weakness:** the brief asks whether the case notices EITHER lock going. It notices neither, and not both together. The question's own check is also the one the screen relies on: `offerForFocus` and the focus/edit handlers test `canEditSched()` before offering the button. Losing it would show a member a button whose press is then refused, and nothing here would see that.
- **Fix, if each lock is meant to be held:**
  - Add a case that removes the two other locks' effect by reading their own outcome:
    - `expect(sameQuestion(roleTarget(0,'role-test')!),'the question’s own check refuses a member').toBeNull()`;
    - `expect(authorize('insights.role.set',{role:'main',personId:'bane'} as any),'the permission table refuses a member').toBe(false)`;
    - keep the end-to-end refusal as it is.
  - Assert the reason too: `expect((r as any).reason).toBe('invalid')`, or check the message.
  - Otherwise, say in the case's comment that it holds the outcome only.

### Finding 3 (minor) — `D535 — an answer pressed after someone else answered the same formation is refused…`. Its own check is one of three that overlap. RAN.
- **M7:** removed the in-command revision check, the one that names who changed it. Still refused (passed).
- **M8:** removed all three revision checks: that one, `sameQuestion`'s `roleRevision` comparison, and `expectedRevs`. Now caught.
- All three are the same reason (an answer in between), so the case refuses for the reason its title names. None of the four other D535 checks masks it.
- The message "<name> changed this mission role…", the one a scheduler reads, is not held. Removing the in-command check silently changes the refusal text.
- **Fix, optional:** `expect((r as any).message).toMatch(/changed this mission role/)`.

### Finding 4 (minor, observation) — `D535 — an open blue/red question stays on screen through a crew change on its own formation` (src/ui/mission-role-interim-fixes.test.tsx). It does not go through the re-resolve path. RAN.
- **U4:** I replaced the re-resolve in `reconcileAsking` with `fresh=null`, which drops any question that is no longer current. The case still PASSED. After the crew drag the question's target is still current (same formation object, same day revision), so the path D535's "re-resolved after an unrelated edit" names is never reached.
- The title only claims the question stays on screen, and that holds. A context that took in crew (U4b) is caught.
- If the intent was to prove the question survives a change that moves the day's revision, this case does not.
- **Fix, if wanted:** assert, after the drag, that the formation's day revision moved, or add a second unrelated edit (a time) on the same formation.

No other case failed its promise in my runs.

## One line per case

src/engine/insights-mission-mix.test.ts
- `D516 — … an SC standby duty …` — holds (S1 RAN: a standby that counts blue makes it fail)
- `D516 — … an AVALON standby duty …` — holds (S1 RAN)
- `D516 — … a BB standby duty …` — holds (S1 RAN)

src/engine/mission-role.test.ts
- `D518 D531 — a mission of exactly DS counts red …` — holds. The stored Blue is valid and the set-up asserts it. E1 RAN: obeying the answer fails all three.
- `… exactly RED …` — holds (E1 RAN)
- `… exactly RED AIR …` — holds (E1 RAN)
- `… DS-2 asks …` — holds (reasoned: guessing red or blue fails `role` null or `conditional`)
- `… DS2 asks …` — holds (reasoned)
- `… RED AIR 2 asks …` — holds (reasoned)
- `… REDAIR2 asks …` — holds (reasoned)
- `… RED-AIR2 asks …` — holds (reasoned)
- `… ACM/DS asks …` — holds (reasoned)

src/state/mission-roles.test.ts
- `D526 D530 — a later blue/red answer is its own Undo step …` — holds (reasoned: an answer that joined the wording's step would undo the Remarks and fail the last assertion)
- `D526 — a day template that creates a line with DS wording …` — holds (reasoned)
- `D526 — nothing blocks publishing a day …` — holds (reasoned)
- `D527 — a member … can neither answer … nor correct …` — see finding 2
- `D530 — a blue/red answer shows in the change history with who made it` — see finding 1
- `D535 — … a formation that has since gone …` — holds. M9 RAN: with the day-revision and object checks removed it is still refused, by the missing formation alone.
- `D535 — … after the formation’s wording changed …` — holds. M4 RAN: removing the wording (id) check alone is caught; the day revision does not mask it.
- `D535 — … after he moved to another page and back …` — holds (M5 RAN: the view check alone)
- `D535 — … after a new sign-in, even of the same admin …` — holds (M6 RAN: the sign-in check alone; a sign-in does not bump the question's generation)
- `D535 — … after someone else answered …` — holds, see finding 3 (M7, M8 RAN)

src/state/msq-b5-role-undo.test.ts
- `D530 — a blue/red answer is saved: its stored row holds the side chosen` — holds (reasoned; reads the stored row after a flush)

src/ui/insights-mix.test.tsx
- `D523 — one unanswered role among answered blue and red ones …` — holds (X1 RAN). Small wording point: the "answered" blue and red are automatic classifications (plain ACM, exact RED), not stored answers. The comment says so; the title does not.

src/ui/insights-published.test.tsx — each figure named in a title has both halves asserted (waiting: not moved; amended: moved).
- `D478 — a formation cancelled …: the sorties and formations, for the week and for the day …` — holds (reasoned; all four figures asserted in both halves)
- `D478 — a man taken off a seat …: his sorties and his work hours …` — holds (P4 RAN: hours read from the working copy fail at "waiting")
- `D478 — a warning hidden …: the issues, by day and by type …` — holds (P1 by day, P2 by type, P3 week total: all RAN and caught)
- `D478 — a man not flying put on a seat …` — holds (reasoned; leans on the demo week having someone not flying, guarded by `toBeTruthy`)

src/ui/mission-role-interim-fixes.test.tsx
- `D525 — … a take-off time edit … keeps the answer and never asks again` — holds. U1c RAN: a context that took in the time loses the answer. U1b RAN: a timing edit that asked would fail. U1 (asking on any Remarks or Mission edit) did not reach a time field at all, which is why it passed.
- `D535 — an open blue/red question stays on screen through a crew change …` — holds, see finding 4 (U4, U4b, U4c RAN)
- `D525 — … a remarks change in another clause after // …` — holds (U2 RAN)
- `D525 — … a remarks change in another clause after ; …` — holds (U3 RAN)

src/ui/mission-role-offer.test.tsx
- `D527 D533 D535 — a formation whose Mission is typed as exactly DS, RED or RED AIR …` — holds. E2 RAN: RED AIR no longer exact opens a question and fails. DS and RED reasoned the same way.
- `D523 D529 D598 — loading an issued version onto the working copy …` — holds. It presses the real banner button `#eWeek button[data-restore="0"]` twice, the confirming second tap included, and asserts both formations need an answer right before the "no question" assertion. U5 RAN: a load that opened every changed formation's question fails.

## Other points of the scope
- **Leaning on demo data:** finding 1 is the one that matters: the default person `bane` is both the signer and the pilot. The other cases that pick people (`ignite`, `before.idle` …, `firstFlown`, the roster puck) are guarded by set-up assertions that fail loudly.
- **Loosened or removed anything?** No. The patch has no `-` lines; all eight hunks only append at the end of their files.
- **Seen in the app, not part of this change:** nothing against a ruling. A member's refusal comes from three independent locks, which is design, not a fault. A crew drag on Edit Schedule does not move the question's day revision; I note that only as context for finding 4.

## What I did not check
- I made no browser runs and no build. I made no runs of the D526 undo, template and publish cases, the D530 saved-row case, the D478 "formation cancelled" and "man not flying" cases, or the six "asks" engine cases. Those are reasoned only.
- I did not try a mutation where the DS and RED exact names fail separately in the offer case (only RED AIR).
- I did not check that the D516 cases still hold once [STANDBY-FLIES] behaviour changes. They assert only the non-flying standby.
- I did not read the register document or the check script (out of scope).

## Tidiness note (filed, not fixed)
1. **Duplicated:** the nine engine cases repeat the existing `it.each` lists one by one, on purpose. The three remarks-clause and timing cases in interim-fixes repeat the same four set-up lines (type the cue, press Red, assert Red); a small local helper would do.
2. **Longer than its claim:** the offer case's loop over three missions with a Later step between them is long but needed. The D527 case re-fetches `roleTarget` five times.
3. **Clear to a reader six months on:** mostly yes. "answered blue and red ones" in the D523 title would be clearer as "automatic blue and red ones". The D530 history title should say the line names the signed-in person who answered, once finding 1 is fixed.
