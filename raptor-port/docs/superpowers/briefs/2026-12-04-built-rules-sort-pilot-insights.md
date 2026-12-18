# Pilot: how far the tests are from holding scheduler.md "### Insights" (Built, stated here: their tests hold only part)

Source: C:/Users/User/projects/Raptor/.claude/worktrees/chat-259-rules-homes-84e25b/.claude/rules/decisions/scheduler.md lines 527-543 (16 bullets).
Read-only. Tests opened and assertions read (paths relative to raptor-port/).

Main test files used:
- E1 = src/engine/insights-mission-mix.test.ts
- E2 = src/engine/mission-role.test.ts
- U1 = src/ui/insights-mix.test.tsx
- S1 = src/state/mission-roles.test.ts
- S2 = src/state/mission-role-persist.test.ts
- U2 = src/ui/mission-role-offer.test.tsx
- U3 = src/ui/mission-role-interim-fixes.test.tsx
- U4 = src/ui/insights-published.test.tsx
- R2 = src/engine/rulesfirst-2-standby.test.ts
- SF = src/engine/standbyflies.test.ts
- P1 = e2e/insights.spec.ts
- G1 = e2e/geometry.spec.ts

No test names D514, D520, D521, D522 or D526. D520's and D526's claims had to be found by key words.

---

## 1. "When blue/red tracking is on (a Logic setting, per squadron)..." [D512, D523, D521, D518, D520, D529, D530, D531, D598]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1.1 | Tracking on and all roles answered: the bar splits | HELD | U1 "MIX4 MIX14 MIX15 four seats split..." `expect(r.querySelector('.mix-segments')).not.toBeNull()` |
| 1.2 | A mix shows BOTH colours | NOT HELD | U1 checks only that a segment group exists, plus a loose `toContain('2')`. Missing unit case: render a person with 2 blue and 1 red, assert a blue segment and a red segment, each with its count |
| 1.3 | DS, red and red air count red | HELD | E2 it.each "%s is exact automatic Red" `toMatchObject({ role: 'red', conditional: false })` |
| 1.4 | Every other mission counts blue | HELD | E1 "a person in both seats counts twice" `roleMix: { blue: 2, red: 1, unresolved: 0 }` (ACM is blue); E2 CREDIBLE/REDS... `role: 'blue'` |
| 1.5 | ...unless its blue/red question says red | HELD | E2 "pins collision-free tuple identity" `toMatchObject({ role: 'red', conditional: true })` |
| 1.6 | Any unanswered role keeps the ordinary total bar | HELD | U1 "MIX15 ... unresolved rows retain one ordinary total" `expect(row.querySelector('.mix-segments')).toBeNull()` and `.fill` not null; U1 MIX4 after the DS remark `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 1.7 | With tracking off there is no split | NOT HELD | U1 checks only that the legend is gone (`.insights-legend` null) after turning tracking off. Missing unit case: tracking off with an answered mixed person, assert no `.mix-segments` |
| 1.8 | The setting is per squadron | NOT HELD | Same missing case as 2.4 |

Verdict: NEEDS 2 TEST CASES (1.2, 1.7), plus the per-squadron case shared with bullet 2.

## 2. "Blue/red sortie tracking is a squadron's switch on the Logic page..." [D524, D521, D522]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 2.1 | It is a switch on the Logic page that an admin turns on | HELD | P1 "D512/D515/D524/D532 default Off, Logic control" `await toggle.check();await expect(toggle).toBeChecked()`; U2 "MIX1 the actual Logic edit switch" `expect(missionTracking()).toBe(true)` |
| 2.2 | Its name is "Track blue/red sorties" | NOT HELD (and contradicted) | No test asserts the label. The app's label is "Track Blue and Red sorties" (see contradictions). Missing unit case: render Logic, assert the switch's name |
| 2.3 | Off at a squadron's first setup | HELD | S1 "tracking defaults Off on absent/malformed records" `expect(missionTracking()).toBe(false)`; P1 `toHaveAttribute('aria-checked','false')` |
| 2.4 | On or off per squadron | NOT HELD | The setting is only listed among the squadron settings, and the guard test checks only who may read it by its plain name. Missing unit case: with two squadrons, turn it on in 142, switch to 149 and assert off; switch back and assert on |
| 2.5 | It governs only the split, never ordinary Insights | NOT HELD | E1 compares hours with tracking on and off, but only on a week of standby lines with nobody flying. Missing unit case: demo week, compute Insights with tracking on and off, assert every figure except the split is identical |

Verdict: NEEDS 3 TEST CASES.

## 3. "Insights first shows the first twelve flying people..." [D513]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 3.1 | The first twelve flying people are shown (tracking on) | HELD | U1 "MIX15 ... initial twelve/all/reset" `expect(el.querySelectorAll('.mission-mix-row')).toHaveLength(Math.min(12,n))` (n = 0, 12, 13, 20) |
| 3.2 | The same twelve-then-rest with tracking off (ordinary bars) | NOT HELD | Every count test runs with tracking on. Missing unit case: tracking off, 13 flyers, assert 12 bar rows |
| 3.3 | Order: total down, then callsign | NOT HELD | No assertion on flyer order anywhere; R-insights only sorts hours. Missing unit case: three flyers with totals 2, 2 and 3 and callsigns out of order, assert the order |
| 3.4 | A Show all control appears only when there are more than twelve | HELD | U1 MIX15 `expect(!!el.querySelector('[data-insights-all]')).toBe(n>12)` |
| 3.5 | Pressing it shows the rest | NOT HELD | U1 calls the setter directly, and P1 D536 clicks the button but asserts nothing about the rows. Missing unit case: open the Insights window in the App, click the button, assert n rows |
| 3.6 | Its word is "Show all" | NOT HELD | Missing: the same case as 3.5 asserts the text starts "Show all 13" |

Verdict: NEEDS 3 TEST CASES (3.2, 3.3, and one covering 3.5 and 3.6).

## 4. "A blue/red answer is for the whole formation..." [D517]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 4.1 | An unanswered cue on one aircraft holds back every aircraft's crew | HELD | E1 "a conditional role affects the whole formation" `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` for both ignite and bane |
| 4.2 | An ANSWER categorises every eligible aircraft, never one aircraft's side alone | NOT HELD | No test answers a formation of two or more crewed aircraft. Missing unit case: two aircraft with front and back seats, cue on aircraft 1 only, answer Red, assert all four people count red |
| 4.3 | Both cockpit seats count | HELD | E1 "a person in both seats counts twice" `toMatchObject({ n: 3, ... })` |
| 4.4 | Only eligible aircraft (a cancelled one never counts) | HELD | E1 `expect(got.flyers.some((p: any) => p.id === 'stiff')).toBe(false)` |

Verdict: NEEDS 1 TEST CASE.

## 5. "The Week Insights window's close cross stays at the top..." [D562]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 5.1 | In sight and tappable while the window is scrolled | NOT HELD | G1 "D562 Insights cross owns its hit target after modal scroll" sets `scrollTop=500` and asserts `expect(r.own).toBe(true)`, but never checks that the window actually scrolled. A short list passes without testing anything. It probably does scroll with the demo data, but nothing proves it |
| 5.2 | At the TOP | NOT HELD | G1 asserts only `r.y >= boxTop` and `bottom < 700`, so a cross moved to the bottom of the window would pass. Missing: one amended browser case that presses Show all, asserts `scrollTop > 0`, and asserts the cross sits within the header band of the box top, at 390 and 1440 |

Verdict: NEEDS 1 TEST CASE (amend the existing browser test).

## 6. "With tracking on, a mission of exactly DS, red or red air..." [D518, D514, D520, D521, D529, D531]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 6.1 | Exactly DS, red or red air counts red | HELD | E2 it.each `toMatchObject({ role: 'red', conditional: false })` |
| 6.2 | ...with no question | HELD | U2 "MIX6 R1 an open question saves dirty exact-DS Mission" `expect(roleTarget(0,...)).toBeNull()` and `expect(document.querySelector('[data-role-ui]')).toBeNull()` |
| 6.3 | Another mission with DS in its remarks asks | HELD | U2 "a real week Remarks commit saves first, asks once" `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` |
| 6.4 | ...with red in its remarks asks | HELD | U3 "F2 ... the question still goes" `type('fr:0.0.0.0','RED FROM VIPER')` then `toHaveLength(1)` |
| 6.5 | A mission containing DS or red without being exactly one of the three (DS-2, red air 2, ACM/DS) asks | HELD | E2 it.each `toMatchObject({ role: null, conditional: true })`; U3 ROLE-BLANK-CALLSIGN types a DS-2 mission, `expect(...textContent).toBe('Line: Blue or Red?')` |
| 6.6 | Never counted blue or red by guessing | HELD | E1 `roleMix: { blue: 0, red: 0, unresolved: 1 }` |
| 6.7 | The remarks never decide the answer | HELD | E1 (an ACM formation with "DS FOR VL" stays unresolved); E2 `resolveMissionRole(formation('ACM', ['DS FROM RU']), ...).role).toBe(null)` |
| 6.8 | Only with tracking on | HELD | U3 "F2 ... or tracking is turned Off" `expect(document.querySelector('.mission-role-question')).toBeNull()` |

Verdict: LEAVES NOW.

## 7. "Blue or red is asked by itself only straight after..." [D529]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 7.1 | Asked by itself straight after his own Remarks edit | HELD | U2 "a real week Remarks commit..." `toHaveLength(1)` |
| 7.2 | ...or his own Mission edit | HELD | U3 ROLE-BLANK-CALLSIGN `type('ff:0.0.0.msn','DS-2')`, then the question's strong text |
| 7.3 | Only when the edit leaves the formation needing an answer | HELD | U3 F2 `type(...,'ordinary briefing')` then `toBeNull()`; U2 "changing an unanswered cue..." the timing edit gives `toBeNull()` |
| 7.4 | Never by itself otherwise (template, switching tracking on, someone else's change) | NOT HELD | The template and switching-on routes are held (U2 MIX5 `toHaveLength(0)`; U2 "unchanged tabbing, enabling..." `toBeNull()`). Missing unit case: another admin's remote change writes a cue into the Remarks, assert no question opens |
| 7.5 | Otherwise a "Choose mission role" button shows while its Remarks box is edited | HELD | U3 W9 `expect(btn!.textContent).toBe('Choose mission role')` |
| 7.6 | The button is temporary: it goes when he leaves the box | NOT HELD | Missing unit case: focus the Remarks so the button shows, focus the take-off time box, assert no `.mission-role-action` |
| 7.7 | Passing through an unchanged box never asks | HELD | U2 "unchanged tabbing..." `expect(document.querySelector('.mission-role-question')).toBeNull()`; P1 MENU06 `toHaveCount(0)` |

Verdict: NEEDS 2 TEST CASES.

## 8. "While its relevant remarks are edited a temporary 'Change mission role'..." [D527, D529]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 8.1 | "Change mission role" shows for a chosen answer while its Remarks box is edited | HELD | U3 ROLE-BUTTON-AFTER-ANSWER `.toBe('Change mission role')`; P1 `toHaveText('Change mission role')` |
| 8.2 | It corrects the chosen answer | HELD | S1 "D525/D530 answer/correction history" `toEqual([['Unresolved','Blue'],['Blue','Red']])`; U2 R1 'Change' `expect(readRole(fresh.id)?.side).toBe('red')` |
| 8.3 | ...without rewriting the words | HELD | U3 RF3 `expect(f.msn).toBe('ACM /  DS')` and one command only; S1 `expect(JSON.stringify(DAYS)).toBe(day)` |
| 8.4 | Only on RELEVANT Remarks (no button on a formation without a cue) | NOT HELD | Missing unit case: focus the Remarks of an ACM formation with no cue, assert no `.mission-role-action` |
| 8.5 | The exact DS, red and red air missions get no override | HELD | E2 "exact automatic Red, even with a contrary stored answer"; U2 MIX6 exact-DS `[data-role-ui]` toBeNull |

Verdict: NEEDS 1 TEST CASE.

## 9. "The blue/red question sits below the formation's area strip..." [D520, D529]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 9.1 | Sits below the formation's area strip | NOT HELD | U3 checks only that the node before the question belongs to the formation (`data-role-formation`). Missing browser case: open a question and assert its top is at or below the area strip's bottom, desktop and phone |
| 9.2 | Its Remarks stay in sight | NOT HELD | Missing: the same browser case asserts the Remarks box is inside the viewport with the question open |
| 9.3 | Either answer removes its space | HELD | U2 / U3 after Red or Blue `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` (the node is gone) |

Verdict: NEEDS 1 TEST CASE (one browser case covering 9.1 and 9.2).

## 10. "An open blue/red question stays until Blue, Red or Later is pressed..." [D535, D598, D599]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 10.1 | Ends on Blue or Red | HELD | U3 D598 test `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 10.2 | Ends on Later | HELD | U3 "D598 — Later on one question" `toHaveLength(2)` 'Later took its own question only' |
| 10.3 | Ends when its own cue wording changes | HELD | U3 same test `type('fr:0.0.0.0','ordinary briefing')` then `toEqual([c])` |
| 10.4 | Ends when its own MISSION wording changes | NOT HELD | Missing unit case: open a question (cue in Remarks), change the mission ACM to BFM with no answer, assert the old question is gone (a fresh one may open) |
| 10.5 | Ends when the formation goes | NOT HELD | U2 MIX7 'target removed' deletes the formation in the same step as the edit, before the question is shown. Missing unit case: with a question on screen, delete the formation, assert no question |
| 10.6 | Ends on moving to another week | NOT HELD | U2 MIX7 tests leaving the page, not the week. Missing unit case: question open, load the next week, assert none |
| 10.7 | Ends on moving to another version | NOT HELD | Missing unit case: question open, look at a published version from the plans selector, assert none |
| 10.8 | Ends on another sign-in | NOT HELD | Missing unit case: question open, switch the signed-in person, assert none |
| 10.9 | On the Scheduler Board, moving to another day ends it | NOT HELD | Missing unit case: question open on the Board for Monday, step to Tuesday, assert none |
| 10.10 | On Edit Schedule's week it waits on its day | HELD | U3 "D598 — Later..." `question(String(c.cs),1)...toBe('1')` and Tuesday's question survives |
| 10.11 | An unrelated edit never removes it | HELD | U3 "F2 (D535) — an open question stays..." `toHaveLength(1)` |
| 10.12 | Another formation's question never removes it | HELD | U3 "D598 — a cue typed on a second formation" `toEqual([...a, ...b].sort())` |

Verdict: NEEDS 6 TEST CASES (unit; they could share one parameterised harness).

## 11. "With tracking on, a person with any unanswered flight role keeps..." [D523, D598, D530]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 11.1 | An unanswered role keeps the ordinary total bar | HELD | U1 MIX15 `.mix-segments` toBeNull |
| 11.2 | ...until it is chosen, and then the bar splits | NOT HELD | Only the figures are checked after an answer (S1 `crewMix().red>0`). The bar drawn after an answer is never checked, and P1's `toContainText('Blue')` would match the legend. Missing unit case: answer the cue, re-render, assert `.mix-segments` is present for that person |
| 11.3 | No colour is guessed | HELD | E1 `unresolved: 1`; U1 `.mix-segments` toBeNull |
| 11.4 | One gesture never opens several questions | NOT HELD | The code asks only when exactly one formation changed, but no test tries a gesture that changes two. Missing unit case: one Board action that changes the wording of two formations, assert zero questions |

Verdict: NEEDS 2 TEST CASES.

## 12. "Remarks are saved even while the blue/red question is unanswered..." [D526, D523, D530, D598]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 12.1 | Remarks are saved while the question is open | HELD | U2 "a real week Remarks commit saves first" `expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')` with the question open; P1 `rmks ... toBe('DS FOR EAGLE')` |
| 12.2 | ...and after Later | HELD | U2 R1 'Later' `expect(txtGet('fr:0.0.0.0')).toBe(value)` |
| 12.3 | The person keeps the ordinary bar while unanswered | HELD | U1 MIX15 `.mix-segments` toBeNull (the "after it is chosen" half is 11.2) |

Verdict: LEAVES NOW (the "until chosen" half depends on 11.2's case).

## 13. "A chosen role is remembered until its mission or its relevant..." [D525]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 13.1 | It is remembered, across a reload too | HELD | S2 "one accepted annotation ... reloads intact" `expect(readRole(t.id)?.side).toBe('red')` |
| 13.2 | It is forgotten when the mission changes | HELD | E2 `expect(missionContext(...)).toBe('[1,"ACM",["DS FOR VL"]]')` (the mission is part of the answer's key); S1 a changed mission refuses the stale answer `expect(isOk(setMissionRole(t,'red'))).toBe(false)` |
| 13.3 | ...or when the relevant DS or red wording changes | HELD | E2 `resolveMissionRole(formation('ACM', ['DS FROM RU']), ...).role).toBe(null)` |
| 13.4 | Wording that is not relevant does not forget it | HELD | E2 "pins house separators" `toBe('[1,"ACM",["DS FOR VL"]]')` for '... // BRIEF 30 PRIOR' |
| 13.5 | Crew and timing changes never ask again | HELD | U2 "changing an unanswered cue..." timing edit `toBeNull()`; U3 F2 crew-or-timing edit |
| 13.6 | Crew and timing changes keep the answer | HELD | S1 MIX3 `expect(roleTarget(0,'role-test')!.id).toBe(t.id)` and an unchanged signature |

Verdict: LEAVES NOW.

## 14. "A blue/red answer counts in Insights at once, on a published day..." [D530]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 14.1 | It counts at once | HELD | S1 "published A and pending B" `expect(crewMix().red).toBeGreaterThan(0)` |
| 14.2 | ...on a published day too | HELD | same (answered on the issued version) |
| 14.3 | No amendment | HELD | same `expect(JSON.stringify(SCHED)).toBe(book)` |
| 14.4 | The sign-offs are untouched | HELD | same (the saved schedule state, sign-offs included, is identical) |
| 14.5 | A mission or remarks wording change on a published day still waits for its amendment | HELD | same `expect(crewMix().unresolved).toBeGreaterThan(0)` after the working copy was re-worded and answered; it would be 0 if working-copy wording counted |

Verdict: LEAVES NOW.

## 15. "Insights counts each day's latest published version..." [D478, D530]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 15.1 | A published day counts as published (the original) | HELD | U4 "IN1 (D478) ... a hide, a seat..." `expect(figures(), ...).toEqual(before)` |
| 15.2 | Counts the amendment once it goes out | HELD | same, after `amend(TUE)`: `expect(after.dayStats[TUE].forms).toBe(before... - 1)` |
| 15.3 | Counts the LATEST amendment, not an earlier one | NOT HELD | Only AL1 is ever issued. Missing unit case: AL1 then AL2 differing, assert the figures follow AL2 |
| 15.4 | The working copy only for a day not yet published | HELD | U4 "a day NOT yet published moves at once" `expect(now.dayStats[WED].forms).toBe(before... - 1)` |
| 15.5 | The same on every page | HELD | U4 loop over viewsched/editsched `toEqual(before)`, and the working-draft switch |
| 15.6 | Changes waiting on a published day count only once out | HELD | U4 `toEqual(before)` while pending, then moved after the amendment |
| 15.7 | Except a blue/red answer, which counts at once | HELD | S1 (as 14.1) |

Verdict: NEEDS 1 TEST CASE.

## 16. "SC, AVALON and BB standby duties are not flying load..." [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 16.1 | SC standing by is not flying load | HELD | R2 W20 `expect([a.sorties, a.forms], 'not flying load').toEqual([0, 0])` |
| 16.2 | AVALON standing by is not flying load | HELD | R2 W20 (AVALON with split seated, still 0 sorties) |
| 16.3 | BB standing by is not flying load | HELD | E1 "SC/AVALON/BB remain outside flying load" `expect(on.sorties).toBe(0)` (an empty ordinary line would count 1, D1009) |
| 16.4 | An SC that actually flies counts | HELD | R2 W20 `expect([b.sorties, b.forms]).toEqual([2, 1])`; SF "SF5 — Insights counts a flying standby row" |
| 16.5 | An AVALON or BB that actually flies counts | NOT HELD | Insights is only ever tried with a flying SC. Missing unit case: AVALON and BB with an R typed (or a row ticked to fly) and a person seated, assert sorties +1 each |
| 16.6 | SC main counts towards work hours | HELD | R2 W20 `expect(hrs(a, 'bane'), 'SC main counts towards work hours').toBe(h(6))` |

Verdict: NEEDS 1 TEST CASE.

---

## Summary

| Measure | Count |
|---|---|
| Bullets that LEAVE NOW | 4 (bullets 6, 12, 13, 14) |
| Bullets that NEED CASES | 12 |
| Bullets that KEEP A REMAINDER | 0 |
| Claims in total | 91 |
| HELD | 63 |
| NOT HELD | 28 |
| CANNOT | 0 |
| Missing test cases (claims sharing a set-up merged) | 24: 22 unit, 2 browser |

The 24 cases: bullet 1: 2 + bullet 2: 3 (one also covers 1.8) + bullet 3: 3 + bullet 4: 1 + bullet 5: 1 browser (amends the existing one) + bullet 7: 2 + bullet 8: 1 + bullet 9: 1 browser + bullet 10: 6 + bullet 11: 2 + bullet 15: 1 + bullet 16: 1.

Work estimate: MEDIUM. Most unit cases reuse harnesses that already exist: the App mount in mission-role-interim-fixes, the Insights fixtures in insights-mission-mix and insights-mix, and the publish helpers in insights-published. Bullet 10's six endings fit one parameterised test. The two hardest:
1. Per squadron (2.4 / 1.8): needs the two-squadron boot harness (as in the units-switch / msq tests) and a switch between squadrons.
2. Where the question sits (9.1 / 9.2): a Playwright layout case at phone and desktop sizes, measuring the area strip, the question and the Remarks in view.
Runner-up: 7.4 (a remote change must not ask), which needs the remote-change route as in the "MIX14 same-key competing actor" test in mission-roles.

## Where the app or a test appears to contradict the bullet (listed, not investigated)
- Bullet 2 names the switch "Track blue/red sorties". The app's label (src/ui/logic-html.ts:77) is `name: 'Track Blue and Red sorties'`, and its line reads "Splits Insights' flying bars into Blue and Red, and asks Blue or Red under a formation." (A code comment in src/storage/keyowner.ts:47 still says "Track blue/red sorties".)
- Not a contradiction, but missing from the page: the split has a fourth, plain part for standby sorties that fly (E1: a standby row "counts as "standby", not "unresolved"", `expect(f.roleMix.standby).toBe(1)`). Bullet 1 speaks only of blue, red and the ordinary bar.
- Bullet 3 says "a Show all". The app's button reads `Show all ${n} ↓` and becomes "Show less ↑" once pressed (src/ui/insights-html.ts:30). That is consistent, but "Show less" is on no page.
