# Sort — group G1, lines 528, 529, 530, 531, 532, 538 + re-proved D558 (helper report, chat A279)

Copy: `D:/raptor-work/a279/s1/raptor-port`. Part A first; the "Proved?" column names the break-log entry (`breaks-G1.md`, headed by the claim id).

## Line 528: "When blue/red tracking is on (a Logic setting, per squadron) and all of a person's sortie roles are answered, his weekly sortie bar splits…" [D512, D523, D521, D518, D520, D529, D530, D531, D598]
Rulings opened: D512 (the split; DS/red/red air red, others blue; narrowed by D523, D521, D518); D523 (unanswered → ordinary total bar, no guessing, no burst; narrowed by D598, D530); D521 (optional per squadron, on Logic); D518 (DS/RED/RED AIR red without question; other missions with a DS/RED remarks cue ask; remarks never decide; narrowed by D529, D531, D520, D521); D520 (question placement — not a claim of this line); D529 (when the question asks — not a claim of this line); D530 (answer counts at once — not a claim of this line); D531 (mission containing DS/red but not exact asks — the "unless its blue/red question says red" part); D598 (several questions stand together — not a claim of this line). Also read D514, D517, D519, D532 (referenced).

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 528.1 | Tracking on, every role answered/automatic → the person's bar is drawn split (segments, not the plain fill) | HELD | `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15 four seats split two/two…" · `expect(r.querySelector('.mix-segments')).not.toBeNull()` (34) | PROVED (528.1 — a first, wider break failed at (34) `toContain('2')` instead; the narrower break, bar only, failed at the named assertion) |
| 528.2 | The person's blue and red counts are counted per sortie seat (the engine's split) | HELD | `src/engine/insights-mission-mix.test.ts` · "D512 D516 D517 D523 D531 — one same traversal… > a person in both seats counts twice…" · `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` (30) | PROVED (528.2) |
| 528.3 | A mixed bar draws BOTH a blue part and a red part | NOT HELD | (34) only asserts `.mix-segments` exists and `textContent` contains '2' — the count numbers satisfy that with either coloured part missing. Missing (unit, reuse insights-mix.test.tsx harness): one flyer in an ACM (blue) and a RED formation; assert the row has `.mix-blue` with width 50% and `.mix-red` with width 50% inside `.mix-segments`. | confirmed: red part removed, all 3 tests of the file passed |
| 528.4 | Mission exactly DS counts red, no question | HELD | `src/engine/mission-role.test.ts` · "D518 D525 D531 — pinned context v1… > DS is exact automatic Red, even with a contrary stored answer" · `toMatchObject({ role: 'red', conditional: false })` (8) | PROVED (528.4) — resolver level; Insights counts it red via 528.6/(30) |
| 528.5 | Mission exactly RED counts red, no question | HELD | same it.each, case "RED" (8) | PROVED (528.5) — resolver level |
| 528.6 | Mission exactly RED AIR counts red, no question | HELD | same it.each, case "RED AIR" (8); also insights-mission-mix (30) red: 1 | PROVED (528.6) |
| 528.7 | Any other mission with no cue counts blue | HELD | `src/engine/insights-mission-mix.test.ts` · "…a person in both seats counts twice…" · (30) blue: 2 (ACM) | PROVED (528.7) |
| 528.8 | A conditional formation answered Red counts red in Insights | HELD | `src/state/mission-roles.test.ts` · "published A and pending B have independent immediate answers…" · `expect(crewMix().red).toBeGreaterThan(0)` (95) | PROVED (528.8) |
| 528.9 | A conditional formation answered Blue counts blue in Insights | HELD | same test · `expect(crewMix().blue).toBeGreaterThan(0)` (98) | PROVED (528.9) |
| 528.10 | Any unanswered role → no split for that person | HELD | `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15…" · `expect(html().querySelector('.mix-segments')).toBeNull()` (36) | PROVED (528.10) |
| 528.11 | …and he keeps his ordinary total bar (plain fill + his total) | HELD | `src/ui/insights-mix.test.tsx` · "MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total" · `expect(row.querySelector('.fill')).not.toBeNull()` (44) | PROVED (528.11) |
| 528.12 | The setting is per squadron | → see 529.5 | | |
| 528.13 | Tracking OFF → no split (bars stay plain) | → see 529.8 | | |

In the rows, not on the line: D512 — "no substring inference, new date range or airborne-hours chart is approved"; keep which version counts, eligibility, work hours, OIL, permissions. D523 — "No third category is approved" (the app has a fourth plain part, `standby`, for standby rows that flew — the agent's call, [STANDBY-FLIES]); "reuse valid applicable answers". D518 — D514 still holds: support direction is not inferred from wording. A standby row's sortie (no mission) joins neither colour (the app's comment calls this "the agent's call").

Disagreements: (a) page/D512 say the bar splits "blue and red"; the app draws a third plain segment for standby rows that flew (`mix-standby`, the agent's call, not a ruling of his) — the line does not allow for it; D523's row says "No third category is approved". (b) none other found.

Line verdict: NEEDS 1 CASE (528.3). Every HELD claim proved by a break.

## Line 529: "Blue/red sortie tracking is a squadron's switch on the Logic page, "Track blue/red sorties"…" [D524, D521, D522]
Rulings opened: D524 (approves the shown Logic switch, label "Track blue/red sorties", starting Off); D521 (on/off per squadron on Logic; applies to the role split only, not to the whole Insights window or ordinary sortie/work-hours totals); D522 (Off at a squadron's first setup; existing explicit values survive loading). No later ruling changes them.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 529.1 | The switch is on the Logic page and, pressed while editing, turns tracking On | HELD | `src/ui/mission-role-offer.test.tsx` · "MIX1 the actual Logic edit switch changes its durable setting" · `expect(missionTracking()).toBe(true)` (111) | PROVED (529.1) |
| 529.2 | Pressed again while editing, it turns tracking Off | NOT HELD | No unit test presses the switch to Off (mission-roles.test turns it off only through Undo). Missing (unit, reuse mission-role-offer.test.tsx harness): `setMissionTracking(true)`, Logic page, `#lgEdit`, click `#lgMissionMix`, assert `missionTracking()===false` and the stored `insights` row is `{trackBlueRedSorties:false}`. | confirmed: switch made unable to turn Off, 100 tests passed |
| 529.3 | Its label reads exactly "Track blue/red sorties" | NOT HELD (and the app differs) | No test reads the label. The app's label (`logic-html.ts` setting name, also the switch's aria-label) is "Track Blue and Red sorties". Missing (unit, logic.test.tsx harness): render the Logic page, assert the Insights row's name / `#lgMissionMix` aria-label equals the ruled wording. | — |
| 529.4 | Off at a squadron's first setup (no stored value → Off) | HELD | `src/state/mission-roles.test.ts` · "tracking defaults Off on absent/malformed records and toggles through real settings Undo" · `store.set('insights',null); insightsLoad(); expect(missionTracking()).toBe(false)` (65). Also browser: insights.spec "D512/D515/D524/D532 default Off…" aria-checked false (102). | PROVED (529.4) |
| 529.5 | On or off per squadron: turning it on for 142 leaves 149's as it was, and each squadron reads its own | NOT HELD | No two-squadron test touches the switch (msq-b5 / msq-k4 only set it On for the boot squadron). The only thing tying it to a squadron is the static scan `unit-setting-guard.test.ts` + the `UNIT_SETTINGS` list, which checks how the file names its store key, not behaviour. Missing (unit, reuse the `switchUnit` harness of `src/state/msq-b5-role-undo.test.ts`): with 142 in view `setMissionTracking(true)`; `switchUnit('u149')` → `missionTracking()===false`, and Insights for 149 has no `roleMix`/legend; set 149 Off/On independently and switch back → 142 still On. | confirmed: two breaks (one shared switch; switch not re-read on a squadron change) — no two-squadron test failed; only a static name scan and an Undo test |
| 529.6 | Tracking never changes work hours | HELD | `src/engine/insights-mission-mix.test.ts` · "…SC/AVALON/BB remain outside flying load and tracking changes no work-hours total" · `expect(on.hours).toEqual(off.hours)` (47) | PROVED (529.6) |
| 529.7 | Tracking never changes a person's total sortie count | HELD | `src/engine/insights-mission-mix.test.ts` · "…a person in both seats counts twice…" · (30) `n: 3` (with tracking on; the count must match the plain count) | PROVED (529.7) |
| 529.8 | Tracking Off → no split bar and no Blue/Red key (ordinary Insights only) | PART HELD: the key HELD, the bar NOT HELD | Key: `src/ui/insights-mix.test.tsx` · "MIX15 D512/D523 unsupported labels…" · `expect(html().querySelector('.insights-legend')).toBeNull()` (45). Bar: nothing asserts a row is plain with tracking Off — (45)'s `.ibar` not-empty is satisfied by the work-hours rows. Missing (unit, insights-mix harness): a flyer in ACM + RED, tracking Off → his row has `.fill`, no `.mix-segments`, no `.mix-count-*`. | key PROVED (529.8); bar not held |
| 529.9 | Tracking never changes the rest of ordinary Insights (tiles, "Not on the flying programme", conflicts, by day) | NOT HELD | Nothing compares these on vs off. Missing (unit, insights-mission-mix harness): one mixed week; `computeInsights()` with tracking On and Off; assert `sorties, forms, idle, byType, dayStats, hours, flyers[].n` and the flyer order are equal. | — |

In the rows, not on the line: D522 — existing explicit setting values survive loading (the app: a malformed value reads Off — mission-roles.test (66) holds "malformed → Off"). D524 — approved the look shown (a switch reading Off); later Logic layout work (LOGIC-PAGE-LAYOUT, D928–D933) redrew it as a row "Track Blue and Red sorties · On/Off" with the line "Splits Insights' flying bars into Blue and Red, and asks Blue or Red under a formation." D521 — exact off/incomplete presentation was design work; no per-user setting, no data deletion. The switch is live only while editing the Logic page (the app; not on the line).

Disagreements: (a) LABEL — page line and D524: "Track blue/red sorties"; the app's Logic row and the switch's spoken name: "Track Blue and Red sorties" (changed in the Logic page layout build of 15 Oct 26); the store-key comment and `unit-setting-guard.test.ts` still say "Track blue/red sorties"; `docs/word-list.md` has the app's wording. (b) The page says "on or off per squadron"; nothing but a static name scan holds it.

Line verdict: NEEDS 5 CASES (529.2, 529.3, 529.5, 529.8 bar part, 529.9), every HELD claim proved by a break; the label needs his word on which wording stands.

## Line 530: "Insights first shows the first twelve flying people…" [D513]
Rulings opened: D513 (first twelve, Show all for the rest; keep total-descending/callsign order; exact Show all/Show less look and behaviour is the design's). No later ruling changes it (D532 approved the final look incl. "twelve plus Show all").

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 530.1 | At first exactly twelve flying people are listed (fewer if fewer fly) | HELD | `src/ui/insights-mix.test.tsx` · "MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer" · `expect(el.querySelectorAll('.mission-mix-row')).toHaveLength(Math.min(12,n))` (27) — with tracking On only (the rows are counted by the tracking-only class) | PROVED, two breaks (530.1) |
| 530.2 | A Show all control is there only when more than twelve fly | HELD | same test · `expect(!!el.querySelector('[data-insights-all]')).toBe(n>12)` (27) | PROVED, two breaks (530.2) |
| 530.3 | Show all lists the rest (everyone) | HELD (by state) | same test · `setInsightsAll(true);expect(html().querySelectorAll('.mission-mix-row')).toHaveLength(n)` (27) — sets the state directly | PROVED (530.3) |
| 530.4 | Pressing the Show all button is what shows the rest (the click is wired) | NOT HELD | No unit test clicks `[data-insights-all]` (Modals.tsx's onClick). Browser D536 clicks it but checks only the title bar. Missing (unit, mounted App as in schedule-insights-menu.test.tsx): 13 flyers, open Insights, click `[data-insights-all]`, assert 13 rows. | — |
| 530.5 | The control's word is "Show all" | NOT HELD | Nothing reads its text (the app: "Show all 13 ↓" / "Show less ↑"). Missing (unit, insights-mix harness): 13 flyers → `[data-insights-all]` text starts "Show all". | — |
| 530.6 | Order: total sorties, most first | NOT HELD | No test checks flyer order. Missing (unit, insights-mission-mix harness): three flyers with 3, 1, 2 sorties → `flyers.map(f=>f.id)` in 3,2,1 order; and the rendered `.nm` order matches. | confirmed: order reversed (fewest first, callsigns reversed), 116 tests passed |
| 530.7 | Ties ordered by callsign | NOT HELD | Missing (unit, same): two flyers with equal totals, callsigns B and A → A first. | confirmed with 530.6 |
| 530.8 | Only flying people are listed (a person with no sortie is not in the list) | NOT HELD as a line claim of the list (the engine's `idle` tests in insights.test.ts hold the "Not on the flying programme" list, not this one) | Missing (unit): a rostered man with no sortie is not among `.mission-mix-row`/flying-load rows. Low value; listed for completeness. | — |

In the rows, not on the line: D513 — no new date range, sort or work-hours collapse authorised; the Show all / Show less look is the design's. The app returns to twelve when the window is reopened (insights-mix (28) holds it) and on a week change (`VIEW_RESET`) — app detail, not on the line.

Disagreements: none between page and app. (Test note: (27) counts `.mission-mix-row`, a class drawn only with tracking On — the twelve with tracking Off is held only because the same slice draws both.)

Line verdict: NEEDS 5 CASES (530.4–530.8; 530.8 optional). Every HELD claim proved by a break.

## Line 531: "A blue/red answer is for the whole formation…" [D517]
Rulings opened: D517 (one side for the whole formation; a cue in any aircraft's remarks may trigger it; the answer categorises the formation's eligible aircraft and their cockpit crew; no per-aircraft choice; eligibility and SC/AVALON/BB unchanged). No later ruling changes it.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 531.1 | A cue in one aircraft's remarks puts EVERY aircraft of the formation on the question (unanswered → all unresolved, not only that aircraft) | HELD | `src/engine/insights-mission-mix.test.ts` · "…a conditional role affects the whole formation; cancelled aircraft cue context but never count" · `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` for 'bane' (37) | PROVED (531.1) |
| 531.2 | An ANSWER categorises every eligible aircraft of the formation, not one aircraft alone | NOT HELD | Every Insights-level test with an answer uses a one-aircraft formation (mission-roles.test, insights-mix MIX4). Missing (unit, insights-mission-mix harness with a reader): ACM formation of two aircraft, cue on aircraft 1 only, reader returns Red → both crews' `roleMix.red===1`. | confirmed: answered formation's later aircraft sent to blue, 107 tests passed |
| 531.3 | Both cockpit seats of an aircraft (front and back) take the formation's side | HELD | `src/engine/insights-mission-mix.test.ts` · "…a person in both seats counts twice…" · (30) blue: 2 (ignite in both seats of one ACM aircraft) | PROVED (531.3 — first break invalid: the test's two seats hold the same man; re-broken by seat position) |
| 531.4 | Only eligible aircraft are categorised: a cancelled aircraft's crew is not counted (its remarks still cue the question) | HELD | same file · "…a conditional role affects the whole formation; cancelled aircraft…" · `expect(got.sorties).toBe(2)` (36) / `expect(got.flyers.some(p => p.id === 'stiff')).toBe(false)` (38) | PROVED (531.4 — the break also moved the sortie count, the narrowest available) |

In the rows, not on the line: D517 — no per-aircraft role choice is needed; it does not change sortie eligibility or SC/AVALON/BB exclusions. D519 — no mark on the schedule lines.

Disagreements: none found.

Line verdict: NEEDS 1 CASE (531.2). Every HELD claim proved by a break.

## Line 532: "The Week Insights window's close cross stays at the top…" [D562] — Part A only (a look)
Rulings opened: D562 (keep the existing close cross visible and reachable at the top while the Week Insights window scrolls; exact placement awaited numbered pictures; keep existing dismissal, the D536/D537 phone height/thin strip). D563 (spent build permission; archived). No later change.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 532.1 | After the window is scrolled, the cross is still on screen (inside the window, above the screen's bottom) | HELD (browser — not proved here) | `e2e/geometry.spec.ts` · "D562 Insights cross owns its hit target after modal scroll at 390 / 1440" · `expect(r.y).toBeGreaterThanOrEqual(r.boxTop);expect(r.bottom).toBeLessThan(700)` (6008) | browser |
| 532.2 | …and reachable: a tap on it lands on it, and it closes the window | HELD (browser — not proved here) | same · `expect(r.own).toBe(true)` (6008); `await expect(page.locator('#insightModal')).toBeHidden()` (6009) | browser |
| 532.3 | It stays AT THE TOP of the window (not merely somewhere on screen) | NOT HELD | (6008) accepts the cross anywhere between the window's top and the screen's bottom. Missing (browser): after scrollTop=500, assert `r.y - boxTop` ≤ the header's height (or equals its unscrolled value) at 390 and 1440. | — |
| 532.4 | The test actually scrolls the window | NOT HELD (test hollowness risk) | It sets `scrollTop=500` on the demo week without tracking or Show all; if the window is not taller than 700px the scroll does nothing and the test passes trivially. Missing (browser): assert `scrollTop>0` after setting it (press Show all first). | — |

In the rows, not on the line: D562 — this concerns the existing cross only; does not change every pop-up; keep D536/D537 (window height and thin top strip — held by the D536 browser test in insights.spec).

Disagreements: none.

Line verdict: KEEPS A REMAINDER unless the two browser cases are added ("at the top" and a real scroll).

## Line 538: "With tracking on, a person with any unanswered flight role keeps an ordinary total bar until it is chosen…" [D523, D598, D530]
Rulings opened: D523 (unanswered → ordinary total until chosen; no guessed colour; no burst of questions; narrowed by D598 and D530); D598 (questions arising one at a time, each after his own edit, stand together; ONE gesture leaving several formations needing answers still asks none by itself — each reached by its button); D530 (an answer counts at once, on a published day too — only its "narrowing" of D523 matters here). Also D529 (the agent's reading: an edit adding/removing an aircraft that leaves ONE formation needing an answer asks once; several → none asks).

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 538.1 | Tracking on, ANY one unanswered role → no split (even if his other sorties are answered) | HELD | `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15…" · `expect(html().querySelector('.mix-segments')).toBeNull()` (36) — his four sorties: two RED (automatic), two cue-unanswered | PROVED, two breaks (538.1): two unanswered → fails at (36); exactly ONE unanswered → (36)'s test PASSES and the failure is at (44) `.fill` — so the one-unanswered case is held by (44), re-named |
| 538.2 | …he keeps the ordinary total bar (plain fill, his total) | = 528.11 (same claim) | `src/ui/insights-mix.test.tsx` (44) | see 528.11 |
| 538.3 | …until it is chosen: once the role is answered, his bar splits | NOT HELD | No test asserts a split after an answer (MIX4 answers Blue at (36) and asserts nothing about the bar; mission-roles.test (95)/(98) assert red>0/blue>0 but not `unresolved===0`). Missing (unit, insights-mix harness): cue on his only conditional formation → no `.mix-segments`; `setMissionRole(…,'red')` → `.mix-segments` present, `.mix-count-red` = his red count; engine: `roleMix.unresolved===0`. | confirmed: answered role still holding back the split, 107 tests passed |
| 538.4 | No colour is guessed: an unanswered sortie counts neither blue nor red | HELD | `src/engine/insights-mission-mix.test.ts` · "…a conditional role affects the whole formation…" · `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` (37) | PROVED (538.4) |
| 538.5 | One gesture that leaves several formations needing answers opens no question by itself | NOT HELD | Tests only show one gesture → one question (MIX5 template: one formation → none). Missing (unit, mission-role-offer.test.tsx harness): two ACM formations; one structural click (e.g. a line delete / wave-template that changes both formations' cue context) → `.mission-role-question` count 0, and each formation's Remarks offers "Choose mission role". | NOT HELD — confirmed: break "one click opens a question for every changed formation" passed all 84 tests that count questions |

In the rows, not on the line: D598 — a second formation's question (from his own later edit) stands beside the first; no cap (agent's reading); each ends by its own rules. D523 — reuse valid answers and automatic classifications; "exact explanatory wording … belong[s] to the remaining design" (the app's note: "Total-only rows include unanswered mission roles."). D530 — the answer counts at once on a published day (line 541's claim, not this line's).

Disagreements: none found between the line and the app.

Line verdict: NEEDS 2 CASES (538.3, 538.5). Every HELD claim proved by a break.

## Re-proved numbers — D558 (on the "Built, held by tests" line 563)
Rulings opened: D558 (accepts the phone Insights menu: an ellipsis then Insights on Edit Schedule and View-only Sched, the drawer's Week section removed; at the existing 820px breakpoint; the new button after Highlight, before search; only Insights in these two menus; dates still through the schedule calendar icons; desktop direct Insights and the Board's overflow unchanged). D557 — replaced by D558, restated in full. D559 — spent (his look). No later change.

| id | Claim | Sort | Test file · title · assertion (line) — or the missing case | Proved? |
|---|---|---|---|---|
| 558.1 | On a phone (≤820) View-only Sched has the ellipsis ("⋯") button | HELD for the button; the glyph NOT HELD | `src/ui/schedule-insights-menu.test.tsx` · "viewsched: More after Highlight, only Insights, toggle/Escape and modal focus return" · `expect($(\`#${id}More\`)?.parentElement?.previousElementSibling?.classList.contains('hl-tog')).toBe(true)` (45) (fails if the button is absent). Glyph: nothing reads "⋯" — missing (unit): `#viewSchedMore` text is "⋯". | button PROVED (558.1); glyph not held |
| 558.2 | Same on Edit Schedule | HELD | same, "editsched: More after Highlight…" (45) | PROVED (558.2) |
| 558.3 | The button sits right after Highlight | HELD | same (45) | PROVED (558.3) |
| 558.4 | …and before search, on the same row | HELD (browser — not proved here) | `e2e/insights.spec.ts` · "D558 MENU01 geometry and actual menu hits at <width>" · `expect(measure.search.x).toBeGreaterThanOrEqual(measure.m.right)` (18) | browser |
| 558.5 | Its menu holds only Insights | HELD | schedule-insights-menu.test · (both pages) · `expect($(\`#${id}MoreMenu\`)?.querySelectorAll('[role="menuitem"]')).toHaveLength(1)` (48) | PROVED (558.5) |
| 558.6 | The item's word is "Insights" | HELD | same · `expect($(\`#${id}MoreInsights\`)?.textContent).toBe('Insights')` (49) | PROVED, two breaks (558.6) |
| 558.7 | Pressing Insights opens the Week Insights window | HELD | same · `expect($('#insightModal')?.hasAttribute('hidden')).toBe(false)` (56) | PROVED (558.7) |
| 558.8 | Above 820 (desktop) there is no ellipsis button | HELD | schedule-insights-menu.test · "desktop crossing clears the menu; returning phone does not resurrect" · `expect($('#viewSchedMore')).toBeNull()` (89) | PROVED (558.8) |
| 558.9 | At exactly 820 the ellipsis is there (the existing breakpoint) | HELD (browser — not proved here) | insights.spec MENU01 at width 820 · `await expect(more).toBeVisible()` (11). Unit (89) goes back to 820 but asserts only that the menu is closed. | browser |
| 558.10 | The drawer has no Week shortcuts (week list, pick week, Insights) | HELD | schedule-insights-menu.test · "drawer Week shortcuts disappear while account, role, logout and calendar remain" · `expect($('#drawerInsights')).toBeNull()` etc. (63) | PROVED (558.10) |
| 558.11 | The drawer has no Week section heading (only Menu, Account) | HELD | same · `expect([...host.querySelectorAll('#drawer h4')].map(e=>e.textContent)).toEqual(['Menu','Account'])` (64) | PROVED (558.11) |
| 558.12 | Dates still reached through the schedule's calendar icon | HELD | same · `expect($('#weekCal')?.hasAttribute('hidden')).toBe(false)` (67) | PROVED (558.12) — View-only Sched's icon only; Edit Schedule's by browser MENU07 |
| 558.13 | Desktop keeps its direct Insights button | HELD (browser — not proved here) | insights.spec MENU01 width>820 · `await expect(page.locator('#insightBtn')).toBeVisible()` (9) | browser |
| 558.14 | The Board's overflow still offers Insights | HELD | `src/ui/mission-role-offer.test.tsx` · "MIX16 both real Board entry callbacks open the shared modal and close preserves the Board" · `expect(document.querySelector('#insightBody')).not.toBeNull()` after `#sbMoreInsights` (115) | PROVED (558.14) |

Disagreements: none between D558 and the app.

D558 verdict: NOT held whole by its unit tests alone — 11 claims proved, 3 held only by browser tests (before search; ⋯ at exactly 820; desktop's direct Insights button), 1 not held (the "⋯" glyph). It stays on the "Built, held by tests" line if the host proves the three browser claims and accepts the glyph as part of the look (or adds the one-line glyph case).

## Summary

| | count |
|---|---|
| Lines | 6 (528, 529, 530, 531, 532, 538) + 1 re-proved number (D558) |
| Claims | 56 (528: 11 · 529: 10, counting 529.8 as key + bar · 530: 8 · 531: 4 · 532: 4 · 538: 4, not counting 538.2, which is 528.11 · D558: 15, counting 558.1 as button + glyph) |
| HELD and proved by a break | 34 (528: 10 · 529: 5 · 530: 3 · 531: 3 · 538: 2 · D558: 11) |
| HELD but the named assertion did not fail at first (re-named or re-broken, none re-sorted to NOT HELD) | 3: 528.1 (a wide break failed at a different assertion on the same line; a narrower break failed at the named one) · 538.1 (exactly one unanswered role is held by (44) `.fill`, not by (36)) · 531.3 (first break invalid because the test's two seats hold the same man; re-broken by seat position) |
| HELD (browser — not proved here) | 5 (532.1, 532.2, 558.4, 558.9, 558.13) |
| NOT HELD | 17 (528.3 · 529.2, 529.3, 529.5, 529.8 bar part, 529.9 · 530.4–530.8 · 531.2 · 532.3, 532.4 · 538.3, 538.5 · the 558.1 glyph) |
| CANNOT · NOT BUILT | 0 · 0 |
| Missing cases | 17: 15 unit (528.3, 529.2, 529.3, 529.5, 529.8 bar, 529.9, 530.4, 530.5, 530.6, 530.7, 530.8, 531.2, 538.3, 538.5, 558.1 glyph) · 2 browser (532.3, 532.4) |
| Breaks run | 40 proving breaks (including the second break for each number or word, and 2 first attempts that were re-done) + 8 exploratory breaks that confirmed a NOT HELD sort |
| Minutes (approx.) | Part A about 35 · Part B about 65 |

Restore: `tar -df ../base.tar | grep -v node_modules | head` prints only metadata lines (Mode / Uid / Gid differs), which it also printed before the first break; 0 content or size differences; no backup files left.
