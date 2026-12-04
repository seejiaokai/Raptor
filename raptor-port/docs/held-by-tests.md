# Built rules held by tests — the register (searched, never loaded)

A built rule that left a rulings page because tests hold every claim it makes (his D3306, D3307; the plan,
`superpowers/plans/2026-12-04-built-rules-sort-plan.md`). Each entry is the page line as it stood, moved whole,
and under it every claim with the test that holds it — proved by breaking the app in a scratch copy and watching
that assertion fail. Nothing here is loaded into a chat: **search it for the screen or the rule before changing
or checking that screen**, as the look-only rows are searched
(`grep -n -i 'insights' raptor-port/docs/held-by-tests.md`).

**Keeping a rule held.** The document check (`npm run docsize`) is a tripwire, not a proof. It fails when a
test title named here is gone, skipped (`.skip`, `.todo`, `.fixme`, `xit`, no body, `{ skip: true }` written in
the call, a skip in its body, describe, hook, file or a helper of the same file it calls), inverted (`.fails`,
Playwright's `test.fail`: it passes only when its assertions fail) or conditional (`skipIf(…)`, `runIf(…)`,
`test.skip(<a condition>, …)`, or declared after an `if`, `&&`, `||`, `?` or inside a function) — a test named
here must run unconditionally, so a phone-only or desktop-only browser case cannot be cited. It fails a cited file
whose name no runner's settings match, and a row it cannot read. Where it knows it cannot tell, it FAILS CLOSED: a
skip it cannot place (one inside a JSX or `${…}` expression, a helper it cannot follow) makes every test of that
file read conditional.

**What it does not see** — each of these reads as held today (the readers of 5 Dec 26 found them; the host reproduced
each): a skip inside a helper IMPORTED from another file; a test switched off through an options object held in a
variable (`it('T', options, …)`, `{ ...options }`) or through `skip` taken from the test's own arguments
(`({ skip }) => skip()`); a test that returns early before its assertions; a unit file the Vitest settings exclude
or a browser file the Playwright settings ignore (it matches the file's name against the settings' include patterns
and reads no exclusion, `grep` or project list); a `.only` elsewhere in the file (GitHub's run refuses one —
Playwright's and Vitest's own settings when CI is set); and a weakened assertion — a change that removes or loosens
an assertion named here either supplies proved cover in the same change or puts the line back on its page
(`bug-check-checklist.md`). It errs the other way, loud, never silent, on an ordinary object's own method called
`skip`, `fail`, `todo` or `fixme`, a skip in a function never called, and a helper whose name a local shadows:
rewrite it in a shape the check reads, or cite another test. The sound guard, filed as a follow-up in the backlog
item [RULES-PAGES-TIGHTEN], is to ask the test runners which named titles actually ran and passed in GitHub's run,
never the source text.

**The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
`raptor-port/`), the third the test's title exactly as its source writes it, each in a code span; a row naming a
test file any other way fails. "As its source writes it" means escapes kept (`squadron\'s`, not the `squadron's` a
test report shows), and a title built in a loop cited by its template (`${page}`): one row per source title, holding
every test that line makes together, never one of them alone — a case dropped from the loop's list is not seen, so
a claim one case must hold by itself needs a test with a written-out title. A title held in a variable cannot be
cited.

## The scheduler's page — `.claude/rules/decisions/scheduler.md`

### Insights

Sorted, proved and moved by chat A279, 5 Dec 26 (the plan's first batch, his D3307). Every claim was proved on the
app as exported from commit 5a60c8f8c — `main` of 4 Dec 26 with pull request 898 — by changing the app in a scratch
copy so that the one claim was false and watching the named assertion fail; the claim lists, the breaks and the new
cases' proofs: `superpowers/briefs/2026-12-05-built-rules-first-batch-*.md`. Claim ids are the page's line number
on that day and a count (`533.4`). A line marked STAYS ON THE PAGE is still stated on the page; its rows are kept
here so its tests are guarded all the same.
#### Line: When blue/red tracking is on (a Logic setting, per squadron)… [D512, D523, D521, D518, D520, D529, D530, D531, D598]

> - When blue/red tracking is on (a Logic setting, per squadron) and all of a person's sortie roles are answered, his weekly sortie bar splits blue and red, a mix showing both — DS, red and red air red, every other mission blue unless its blue/red question says red — and any unanswered role keeps his ordinary total bar [D512, D523, D521, D518, D520, D529, D530, D531, D598].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 528.1 Tracking on, every role answered or automatic: his bar is drawn split | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(r.querySelector('.mix-segments')).not.toBeNull()` |
| 528.2 His blue and red counts are counted per sortie seat | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` (describe "D512 D516 D517 D523 D531 — one same traversal…") |
| 528.3 A mixed bar draws both a blue part and a red part | `src/ui/insights-mix.test.tsx` | `D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown` | an unequal split, two ACM (blue) and one RED: set-up 'the bar is drawn in parts, blue first, then red'; 'the blue part is drawn, two thirds of his bar' and 'the red part is drawn, one third of his bar' (inline widths); 'his blue count is shown' (2), 'his red count is shown' (1); 'each count shown beside its own colour, then his total' |
| 528.3 …as painted in a browser: both parts shown, blue left of red, widths in proportion, each its own colour | `e2e/insights.spec.ts` | `D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red has his Insights bar painted as two parts: blue on the left, red on the right, widths 3 to 1, each its own colour against the track` | 'the blue part is painted…', 'the red part is painted: shown, a real size, the thing under its centre'; 'the blue part sits left of the red'; 'the painted widths are 3 to 1, as his sorties'; 'the blue and red parts are painted in different colours'; 'neither part is painted the colour of the track behind it'; 'the blue part is the colour of his blue count', 'the red part is the colour of his red count'; and, read from a screenshot's pixels, 'the pixel at the blue part's centre is blue to the eye', 'the pixel at the red part's centre is red to the eye', each part's pixel 'stands clear of the background beside it' — nine style-sheet breaks in all, each failed at its own assertion (`…-fix2-log-browser.md`, `…-fix3-log-browser.md`) |
| 528.4 Mission exactly DS counts red, no question | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case DS |
| 528.5 Mission exactly RED counts red, no question | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case RED |
| 528.6 Mission exactly RED AIR counts red, no question | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case RED AIR |
| 528.7 Any other mission with no cue counts blue | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `roleMix: { blue: 2, … }` (the ACM) |
| 528.8 A conditional formation answered Red counts red in Insights | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().red).toBeGreaterThan(0)` |
| 528.9 A conditional formation answered Blue counts blue in Insights | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().blue).toBeGreaterThan(0)` (after the amendment goes out) |
| 528.10 Any unanswered role: no split for that person | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 528.11 …and he keeps his ordinary total bar | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(row.querySelector('.fill')).not.toBeNull()` |
| 528.12 The setting is per squadron (= 529.5) | `src/state/msq-b5-role-undo.test.ts` | `D521 D522 — blue/red tracking is each squadron\'s own: On for 142 leaves 149 Off, switching back keeps each, and Insights follows the squadron in view` | as 529.5 |
| 528.13 Tracking Off: no split, bars stay plain (= 529.8) | `src/ui/insights-mix.test.tsx` | `D521 D524 — with tracking Off a flyer with answered blue and red sorties keeps a plain bar: no coloured parts, no blue/red counts` | as 529.8 (the bar) |

Not on the line, in its rulings' full rows: D512 approves no substring inference, new date range or airborne-hours chart; D523 says no third category is approved and valid answers are reused; D514 still holds — support direction is never inferred from wording.
Noted: a standby line that actually flies is drawn as a plain third part of a split bar, neither blue nor red — the builder's own choice, never ruled by him (D516: a duty is not a blue sortie merely for lacking Red/DS).
Noted: 528.1's first, wider break failed at a different assertion of the same test; a narrower break failed at the one named here.
Noted: 528.3 is held twice — the unit case holds the parts' markup, their order, their width shares and which count sits beside which colour; the browser case holds what is painted for one man with 3 blue sorties and 1 red on a desktop-sized screen (a style sheet hiding the red part, giving both parts one colour or equal widths, swapping the colours, painting red the colour of the track, making the bar's parent see-through, covering the bar, or turning a part and its count grey together each fails it). Not held: the same on a phone-sized screen, and any proportion other than 3 to 1 as painted.

#### Line: Blue/red sortie tracking is a squadron's switch on the Logic page… [D524, D521, D522]

> - Blue/red sortie tracking is a squadron's switch on the Logic page, "Track blue/red sorties", off at a squadron's first setup and turned on when wanted, on or off per squadron; it governs only the split, never ordinary Insights [D524, D521, D522].

Status: STAYS ON THE PAGE — an open question for the owner: the line names the switch "Track blue/red sorties" (D524, 3 Oct 26); the app, and the Logic page drawing he approved as drawn (D928, 15 Oct 26), say "Track Blue and Red sorties"; which stands. Every other claim is held.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 529.1 The switch is on the Logic page and, pressed while editing, turns tracking On | `src/ui/mission-role-offer.test.tsx` | `MIX1 the actual Logic edit switch changes its durable setting` | `expect(missionTracking()).toBe(true)` |
| 529.2 Pressed again while editing, it turns tracking Off | `src/ui/mission-role-offer.test.tsx` | `D521 D524 — the Logic switch, pressed again while editing, turns blue/red tracking Off and the stored setting follows` | pressed twice, Off → On → Off: set-up 'the first press turns tracking On', 'the stored setting is On'; then 'tracking reads Off'; 'the stored setting is Off' (`toEqual({trackBlueRedSorties:false})`) |
| 529.3 Its label reads exactly "Track blue/red sorties" | `src/ui/mission-role-offer.test.tsx` | `D524 D928 — the Logic switch is named exactly "Track Blue and Red sorties", on its row and in its spoken name` | 'the name on its row'; 'the spoken name of the switch' — pins the app's name as it is today; the page line's name differs, the owner is asked which stands |
| 529.4 Off at a squadron's first setup | `src/state/mission-roles.test.ts` | `tracking defaults Off on absent/malformed records and toggles through real settings Undo` | `store.set('insights',null); insightsLoad(); expect(missionTracking()).toBe(false)` |
| 529.5 On or off per squadron, each squadron reading its own | `src/state/msq-b5-role-undo.test.ts` | `D521 D522 — blue/red tracking is each squadron\'s own: On for 142 leaves 149 Off, switching back keeps each, and Insights follows the squadron in view` | "149 reads its own setting: Off, though 142's is On"; the squadron in view checked by its id ("guard: 149 is the squadron in view", `toBe('u149')`); "149 Off: its Insights draws no split for anyone"; "149 turned On: its Insights now counts blue/red" and "149 turned On: every one of its flyers is counted blue/red"; "back on 142: still On"; "142 turned Off leaves 149's On as it was" |
| 529.6 Tracking never changes work hours | `src/engine/insights-mission-mix.test.ts` | `SC/AVALON/BB remain outside flying load and tracking changes no work-hours total` | `expect(on.hours).toEqual(off.hours)` |
| 529.7 Tracking never changes a person's total sortie count | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `n: 3` with tracking on |
| 529.8 Tracking Off: no Blue/Red key | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(html().querySelector('.insights-legend')).toBeNull()` |
| 529.8 Tracking Off: no split bar, a plain fill | `src/ui/insights-mix.test.tsx` | `D521 D524 — with tracking Off a flyer with answered blue and red sorties keeps a plain bar: no coloured parts, no blue/red counts` | 'his bar is the plain fill'; 'no coloured part and no blue/red count with tracking Off' |
| 529.9 Tracking never changes the rest of ordinary Insights | `src/engine/insights-mission-mix.test.ts` | `D521 — tracking On against Off changes nothing in the figures Insights computes but the split: the same figures, the same flyers in the same order` | 'every figure but the split is the same with tracking On and Off (sorties, formations, not flying, conflicts, by day, hours, each flyer and their order)' |

Not on the line, in its rulings' full rows: D522 — existing explicit setting values survive loading (a malformed value reads Off). The switch can be pressed only while the Logic page is being edited (the app).
Noted: the line's name "Track blue/red sorties" (D524) differs from the app's "Track Blue and Red sorties" (the Logic page layout, D928); a store-key comment and the setting guard test still say the old wording.

#### Line: Insights first shows the first twelve flying people… [D513]

> - Insights first shows the first twelve flying people, in the existing order (total down, then callsign), with a Show all for the rest [D513].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 530.1 At first exactly twelve flying people are listed | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer` | `expect(el.querySelectorAll('.mission-mix-row')).toHaveLength(Math.min(12,n))` (tracking On) |
| 530.1 …and with tracking Off too | `src/ui/insights-mix.test.tsx` | `D513 — with tracking Off the flying list still shows the first twelve and the Show all control` | 'twelve plain bars at first' |
| 530.2 A Show all control only when more than twelve fly | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer` | `expect(!!el.querySelector('[data-insights-all]')).toBe(n>12)` |
| 530.2 …and with tracking Off too | `src/ui/insights-mix.test.tsx` | `D513 — with tracking Off the flying list still shows the first twelve and the Show all control` | 'the Show all control is there' |
| 530.3 Show all lists the rest | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer` | `setInsightsAll(true);expect(html().querySelectorAll('.mission-mix-row')).toHaveLength(n)` |
| 530.4 Pressing the Show all button shows the rest | `src/ui/mission-role-offer.test.tsx` | `D513 — pressing the real Show all button under the Insights flying list lists all thirteen flyers` | 'all thirteen once Show all is pressed' |
| 530.5 The control's word is "Show all" | `src/ui/insights-mix.test.tsx` | `D513 — with 13 flying the control under the list reads exactly "Show all 13 ↓"` | 'the Show all word, with the number of flyers' (`toBe('Show all 13 ↓')`) |
| 530.6 Ordered by total sorties, most first | `src/ui/insights-mix.test.tsx` | `D513 — the flying list is ordered most sorties first, a tie by callsign` | 'most sorties first' |
| 530.7 Ties ordered by callsign | `src/ui/insights-mix.test.tsx` | `D513 — the flying list is ordered most sorties first, a tie by callsign` | 'the tie at 2 ordered by callsign, Bravo, Charlie, Echo' (the case's own callsigns; three tied, named Echo, Bravo, Charlie in the order of their hidden ids and written in that order, so id order up or down and written order forward or back each fail it) |
| 530.8 Only flying people are listed | `src/ui/insights-mix.test.tsx` | `D513 — a rostered man with no sortie is not in the flying list` | 'only the three who fly are listed; Delta, rostered with no sortie, is not' |

Not on the line, in its rulings' full rows: D513 authorises no new date range, sort or work-hours collapse; the Show all / Show less look is the design's. The list returns to twelve when the window is reopened and on a week change (the app).

#### Line: A blue/red answer is for the whole formation… [D517]

> - A blue/red answer is for the whole formation: it categorises every eligible aircraft and their cockpit crew, never one aircraft's side alone [D517].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 531.1 A cue in one aircraft's remarks puts every aircraft of the formation on the question | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` for bane |
| 531.2 An answer categorises every eligible aircraft of the formation | `src/ui/insights-mix.test.tsx` | `D517 — a Red answer counts every aircraft of the formation red, front and back seats, though the cue is in one aircraft only` | 'aircraft 1 (the cued one), front seat: red'; 'aircraft 1, back seat: red'; 'aircraft 2 (no cue), front seat: red'; 'aircraft 2 (no cue), back seat: red' |
| 531.3 Both cockpit seats take the formation's side | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `roleMix: { blue: 2, … }` (one man in both seats of one ACM aircraft) |
| 531.4 Only eligible aircraft are categorised: a cancelled aircraft's crew is not counted | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `expect(got.sorties).toBe(2)`; `expect(got.flyers.some(p => p.id === 'stiff')).toBe(false)` |

Not on the line, in its rulings' full rows: D517 — no per-aircraft role choice; sortie eligibility and the SC/AVALON/BB exclusions are unchanged. D519 — no mark on the schedule lines.

#### Line: The Week Insights window's close cross stays at the top… [D562]

> - The Week Insights window's close cross stays at the top, in sight and reachable, while the window is scrolled [D562].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 532.1 After the window is scrolled, the cross is still on screen, inside the window | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "the cross lies inside the title bar at the window's top"; the title bar's top at the window's inside top edge before and after the scroll ("before the scroll the title bar is at the window's inside top edge (…)", "after the scroll the title bar is at the window's inside top edge (…)") — short phone 390x560, short desktop 1440x620 |
| 532.2 …and reachable: a tap lands on it and pressing it closes the window | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "a tap at the cross's centre lands on it"; 'pressing the cross closes the window' — after the scroll, with the title bar at the window's inside top edge |
| 532.3 It keeps its place at the top of the window, not merely somewhere on screen | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "the cross keeps its place from the window's top (${before.offset} before, ${after.offset} after)"; "before the scroll the title bar is at the window's inside top edge (…)" and "after the scroll the title bar is at the window's inside top edge (…)" |
| 532.4 The window really scrolled | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | 'the window really scrolled' — the title bar's place then checked at the window's inside top edge before and after |

Not on the line, in its rulings' full rows: D562 concerns the existing cross only and changes no other pop-up; the window's phone height and thin top strip (D536, D537) are kept.
Noted: the older browser case "D562 Insights cross owns its hit target after modal scroll at" + the width (e2e/geometry.spec.ts) also holds 532.1 and 532.2, proved by breaks (its window does scroll, 500px at both sizes); its title joins a string and a number, which the document check cannot read, so it is not named in a row.

#### Line: With tracking on, a mission of exactly DS, red or red air counts red… [D518, D514, D520, D521, D529, D531]

> - With tracking on, a mission of exactly DS, red or red air counts red with no question; for any other mission DS or red in its remarks asks blue or red, and so does a mission that contains DS or red without being exactly one of the three (DS-2, red air 2, ACM/DS) — never counted blue or red by guessing; the remarks never decide the answer [D518, D514, D520, D521, D529, D531].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 533.1 Mission exactly DS: red | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case DS |
| 533.2 Mission exactly RED: red | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case RED |
| 533.3 Mission exactly RED AIR: red | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `toMatchObject({ role: 'red', conditional: false })`, case RED AIR |
| 533.3 …and Insights counts it red | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` |
| 533.4 The three exact missions raise no question | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `conditional: false`, every case |
| 533.5 Another mission with DS in its remarks asks | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` |
| 533.6 Another mission with RED in its remarks asks | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` after "RED FROM VIPER" |
| 533.7 A mission containing DS or red but not exactly one of the three asks | `src/engine/mission-role.test.ts` | `%s is unresolved without an explicit answer` | `toMatchObject({ role: null, conditional: true })`, cases DS-2, DS2, RED AIR 2, REDAIR2, RED-AIR2, ACM/DS |
| 533.8 Such a formation is never resolved by guessing | `src/engine/mission-role.test.ts` | `%s is unresolved without an explicit answer` | `role: null` |
| 533.9 Insights counts an unanswered conditional formation neither blue nor red | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` |
| 533.10 The remarks never decide: "DS FOR …" is not taken as red | `src/engine/mission-role.test.ts` | `refuses malformed, unsupported, differently-bound and out-of-week records without mutating them` | `expect(resolveMissionRole(formation('ACM', ['DS FOR VL']), () => ({ id, answer: bad })).role).toBe(null)` |
| 533.11 …nor "DS FROM …" taken as blue | `src/engine/mission-role.test.ts` | `pins collision-free tuple identity and reads only its matching record` | `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), …).role).toBe(null)` |
| 533.12 With tracking Off, typing a cue asks nothing | `src/ui/mission-role-offer.test.tsx` | `D521 D518 — with tracking Off, typing a DS cue in Remarks asks nothing and offers no Choose button` | 'tracking Off: the cue raises no question'; 'tracking Off: no Choose mission role button' |

Not on the line, in its rulings' full rows: the answer applies to the whole formation (D517); SC, AVALON and BB stay out (D516); D514 — the direction of support is never inferred; D531 leaves how RED AIR is spelled without its space or with a hyphen to the planner.
Noted: DS and RED count as cues only as whole words — CREDIBLE and REDS are no cue, DS2 and ACM/DS are; RED-AIR and REDAIR count as the exact red air; a cancelled aircraft's wording still counts as cue wording.
Noted: 533.4 is also held by the test "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer in" + the editor's name (mission-role-offer.test.tsx); its title is built by joining two strings, which the document check cannot read, so it is not named in a row.

#### Line: Blue or red is asked by itself only straight after his own edit… [D529]

> - Blue or red is asked by itself only straight after his own edit — to remarks or to the mission — leaves a formation needing an answer; otherwise a temporary "Choose mission role" button shows while its remarks box is edited, and passing through an unchanged box never asks [D529].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 534.1 His own Remarks edit that leaves the formation needing an answer asks by itself | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `…('.mission-role-question')).toHaveLength(1)` |
| 534.2 His own Mission edit that leaves the formation needing an answer asks by itself | `src/ui/mission-role-offer.test.tsx` | `D529 — his own Mission edit that leaves the formation needing an answer asks Blue or Red by itself` | 'a Mission edit that needs an answer opens the question' |
| 534.3 Changing an unanswered cue to another cue asks again | `src/ui/mission-role-offer.test.tsx` | `changing an unanswered cue to another cue asks again, while a noncue/timing edit does not` | `toHaveLength(1)` |
| 534.4 A timing edit never asks | `src/ui/mission-role-offer.test.tsx` | `changing an unanswered cue to another cue asks again, while a noncue/timing edit does not` | `expect(document.querySelector('.mission-role-question')).toBeNull()` |
| 534.5 Passing through an unchanged Remarks box never asks | `src/ui/mission-role-offer.test.tsx` | `unchanged tabbing, enabling and Later never save an answer or reopen the automatic question` | `expect(document.querySelector('.mission-role-question')).toBeNull()` (the unchanged tab) |
| 534.6 Switching tracking Off then On never asks by itself | `src/ui/mission-role-offer.test.tsx` | `unchanged tabbing, enabling and Later never save an answer or reopen the automatic question` | `toBeNull()` (after enabling) |
| 534.7 Applying a wave template never asks by itself | `src/ui/mission-role-offer.test.tsx` | `MIX5 applying a wave template never asks, including one unresolved resulting formation` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(0)` |
| 534.8 An Undo or Redo that brings a cue back never asks | `src/ui/mission-role-offer.test.tsx` | `D529 — an Undo or a Redo that brings an unanswered cue back never asks by itself` | 'an Undo that brings a cue back never asks'; 'a Redo that brings a cue back never asks' |
| 534.8 …nor another person's change | `src/ui/mission-role-offer.test.tsx` | `D529 — another person’s change that leaves the formation needing an answer never asks by itself` | 'another person’s change never asks' |
| 534.9 Otherwise a button shows while the formation's Remarks box is edited | `src/ui/mission-role-offer.test.tsx` | `MIX6 unchanged blur then immediate Remarks refocus retains its manual Choose after queued work` | `expect(document.querySelectorAll('[data-role-choose]')).toHaveLength(1)` |
| 534.10 Its words are exactly "Choose mission role" | `src/ui/mission-role-interim-fixes.test.tsx` | `W9 — with one formation’s question open, another formation’s Remarks still offers Choose / Change, and pressing it opens a SECOND question beside the first (D598)` | `expect(btn!.textContent).toBe('Choose mission role')` |
| 534.11 The button is temporary — gone once the Remarks box is left | `src/ui/mission-role-interim-fixes.test.tsx` | `D529 — the Choose mission role button is temporary: it goes once he leaves the Remarks box` | 'Remarks left: the button is gone' |
| 534.12 The button shows for the Remarks box only, not the Mission box | `src/ui/mission-role-interim-fixes.test.tsx` | `D529 — the mission role button shows for the Remarks box only, never for the Mission box of the same formation` | 'the Mission box offers no mission role button' |

Not on the line, in its rulings' full rows: the agent's reading (D529), told to him — removing or adding an aircraft that leaves one formation needing an answer asks once; one gesture leaving several asks none (line 538). D520 — the next tap or Tab keeps its place and typing is never interrupted.
Noted: the app asks by itself only on Edit Schedule, and the aircraft route only from the Board's delete, add-line and wave-menu buttons; neither is on the line.
Noted: the button also shows on the read-only Remarks of a published day's Board, where nothing is edited; the line says "while its remarks box is edited".

#### Line: While its relevant remarks are edited a temporary "Change mission role"… [D527, D529]

> - While its relevant remarks are edited a temporary "Change mission role" corrects a chosen answer without rewriting the words; the exact DS, red and red air missions get no override [D527, D529].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 535.1 With an answer chosen, the button shows while that Remarks is edited | `src/ui/mission-role-interim-fixes.test.tsx` | `ROLE-BUTTON-AFTER-ANSWER — after Later or an answer, with the caret still in that Remarks, the Choose / Change button is back` | 'an answer given: the button now corrects it' |
| 535.2 Its words are exactly "Change mission role" | `src/ui/mission-role-interim-fixes.test.tsx` | `ROLE-BUTTON-AFTER-ANSWER — after Later or an answer, with the caret still in that Remarks, the Choose / Change button is back` | 'an answer given: the button now corrects it' (`toBe('Change mission role')`) |
| 535.3 Pressing it, wording unchanged, reopens the question | `src/ui/mission-role-interim-fixes.test.tsx` | `D527 — pressing Change mission role with the wording unchanged reopens the question, and a new answer replaces the old` | 'Change mission role reopens the Blue / Red question'; 'the correction lands: Blue replaces Red' |
| 535.4 A new answer replaces the chosen one | `src/state/mission-roles.test.ts` | `D525/D530 answer/correction history names actor, date and sides, while no-op/refusal creates no role line` | `expect(lines.map((r:any)=>[r.from,r.to])).toEqual([['Unresolved','Blue'],['Blue','Red']])` |
| 535.5 A correction never rewrites the remarks or mission words | `src/state/mission-roles.test.ts` | `D527 — correcting a chosen answer never rewrites the remarks or mission words` | 'the correction leaves the remarks and mission words byte-for-byte' |
| 535.6 The exact DS, red and red air missions get no override | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `role: 'red'` though a Blue answer is stored |
| 535.7 …and no button or question is offered for them | `src/engine/mission-role.test.ts` | `%s is exact automatic Red, even with a contrary stored answer` | `conditional: false` (the button needs a conditional formation) |
| 535.8 The Change button is temporary — gone once the Remarks box is left | `src/ui/mission-role-interim-fixes.test.tsx` | `D527 — the Change mission role button is temporary: with an answer chosen it goes once he leaves the Remarks box` | 'Remarks left: the Change button is gone' |
| 535.9 Only relevant remarks offer it — no DS or red wording, no button | `src/ui/mission-role-interim-fixes.test.tsx` | `D527 — a formation with no DS or red wording offers no mission role button in its Remarks box` | 'no relevant wording: no button and no question' |

Not on the line, in its rulings' full rows: D527 — no permanent line mark or always-visible role field (D519); the formation-wide question and the existing schedule-edit permission apply.
Noted: the app keeps every answer by its wording — after a correction a retyped old wording gets its old answer back.
Noted: 535.7 is also held by the test "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer in" + the editor's name (mission-role-offer.test.tsx), proved by a break; its title is built by joining two strings, which the document check cannot read, so it is not named in a row.

#### Line: The blue/red question sits below the formation's area strip… [D520, D529]

> - The blue/red question sits below the formation's area strip, its remarks still in sight, and either answer removes its space [D520, D529].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 536.1 The question sits below the formation's area strip (week and Board) | `e2e/insights.spec.ts` | `D520 D529 the blue/red question is drawn and sits below its formation's AREA strip, within the formation, above the next — ${where}` | first "the question is drawn: visible, opaque, a real height (…)"; then "the question's top (${m.q!.top}) is at or below the AREA strip's bottom (${m.strip!.bottom})" — Board and week, phone and desktop |
| 536.2 Its remarks stay in sight, not covered | `e2e/insights.spec.ts` | `D520 with the blue/red question drawn and open its formation's Remarks box is still in sight, uncovered — ${where}` | first "the question is drawn: visible, opaque, a real height (…)"; then "the question ${JSON.stringify(m.q)} does not overlap the Remarks box" — Board and week, phone and desktop |
| 536.3 Answering Blue removes the question's space | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 536.3 …in the browser: what sat below moves back up | `e2e/insights.spec.ts` | `D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space: what sat below it moves back up to where it was — ${where}` | "answering ${side} removes the question's space: once the page is at rest, what follows the formation is back where it sat before the question (gap ${g0} before, ${g2} now)", its Blue cases — Board and week, phone and desktop |
| 536.4 Answering Red removes the question's space | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 536.4 …in the browser: what sat below moves back up | `e2e/insights.spec.ts` | `D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space: what sat below it moves back up to where it was — ${where}` | the same message, its Red cases — Board and week, phone and desktop |

Not on the line, in its rulings' full rows: D520 — the question is temporary vertical space, not an overlay; the next tap or Tab keeps its place and typing is never interrupted.

#### Line: An open blue/red question stays until Blue, Red or Later is pressed… [D535, D598, D599]

> - An open blue/red question stays until Blue, Red or Later is pressed, the formation's own mission or cue wording changes, the formation goes, or he moves to another week, version or sign-in; on the Scheduler Board moving to another day ends it too, while on Edit Schedule's week it waits on its day; an unrelated edit, or another formation's question, never removes it [D535, D598, D599].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 537.1 Pressing Blue ends the question | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 537.2 Pressing Red ends the question | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 537.3 Pressing Later ends the question | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — Later on one question, or its own wording changing, removes that one only` | 'Later took its own question only' |
| 537.4 The formation's own Mission wording changing ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — the formation’s own Mission wording changing ends its open question` | 'the Mission wording changed: the open question has ended' |
| 537.5 The formation's own cue wording changing ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off` | 'no cue left, nothing to ask' |
| 537.6 The formation going ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — the formation going ends its open question: its last line removed on the Scheduler Board` | 'the formation gone, its question went with it' |
| 537.7 Moving to another week ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — moving to another week ends an open question, and coming back does not bring it back` | 'back on its week, the question has not come back' (and 'another week: the question has ended') |
| 537.8 Moving to another version ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — moving to another version ends an open question: the working copy’s question goes when a published version is looked at, and the published version’s goes on the way back` | 'another version: the working copy’s question has ended'; 'back on the working copy: the published version’s question has ended' |
| 537.9 A change of sign-in ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — a change of sign-in ends an open question: signed out and in again, Edit Schedule shows none` | 'a new sign-in: the question has ended' |
| 537.10 On the Scheduler Board, moving to another day ends it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 D599 — on the Scheduler Board, moving to another day ends an open question, and coming back does not bring it back` | 'back on its day, the question has not come back' (and 'another day on the Board: the question has ended') |
| 537.10 …in the browser, phone and desktop | `e2e/insights.spec.ts` | `D535 D599 on the Scheduler Board moving to another day and back ends an open blue/red question` | 'the question ended with the day move' |
| 537.11 On Edit Schedule's week, moving to another day does not end it | `e2e/insights.spec.ts` | `D599 on Edit Schedule's week an open blue/red question waits on its day while the week moves to another day and back` | 'the question waited on its day' (desktop day arrows, phone a real swipe) |
| 537.12 An unrelated edit (another formation's time) never removes it | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation` | 'the question is still on screen, once' |
| 537.12b A crew or timing edit on the same formation never removes it | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` after the same formation's take-off |
| 537.13 Another formation's question never removes it | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | 'the second formation asks, and the first is still asking' |
| 537.a Tracking turned Off ends every open question (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off` | `expect(document.querySelector('.mission-role-question')).toBeNull()` after `setMissionTracking(false)` |
| 537.a …the same, with several open | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — Later on one question, or its own wording changing, removes that one only` | 'tracking Off ends every open question' |
| 537.b An Undo ends an open question, and so does a Redo (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — an Undo ends an open question, and so does a Redo` | 'an Undo ends the open question'; 'a Redo ends the open question' |
| 537.c A structural replacement of the formation ends it (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — a structural replacement ends an open question: a day template applied over the day` | 'the day replaced: the question has ended' |

Not on the line, in its rulings' full rows: D535 — the answer is checked afresh when pressed (same formation, wording, view, sign-in); tracking turned Off, an Undo or Redo and a structural move, delete or replacement also end the question (held above as 537.a, 537.b, 537.c). D598 — no cap on how many stand; each ends by its own rules.
Noted: the line's list of endings reads as closed, but D535's full row also ends the question on tracking turned Off, an Undo or Redo and a replacement of the formation (each held: 537.a, 537.b, 537.c); the app also ends it on any page change.
Noted: a formation only MOVED by the Board's Auto sort keeps its question, which still answers it — D535's row's unbolded sentence said a move removes it; the rule does not (the draft case for a move failed on the untouched app and was taken out).

#### Line: With tracking on, a person with any unanswered flight role keeps an ordinary total bar… [D523, D598, D530]

> - With tracking on, a person with any unanswered flight role keeps an ordinary total bar until it is chosen; no colour is guessed, and one gesture never opens several questions [D523, D598, D530].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 538.1 Tracking on, any unanswered role: no split (two unanswered) | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 538.1 …exactly one unanswered among answered ones | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(row.querySelector('.fill')).not.toBeNull()` (re-named after the break) |
| 538.2 …he keeps the ordinary total bar (= 528.11) | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(row.querySelector('.fill')).not.toBeNull()` |
| 538.3 …until it is chosen: answered, his bar splits | `src/ui/insights-mix.test.tsx` | `D523 D526 D530 — once his only unanswered role is chosen, his bar splits at once: blue and red drawn and counted, nothing left unresolved` | 'answered: his bar splits'; 'answered: blue count 1 (the plain ACM)'; 'answered: red count 1 (the formation answered Red)'; 'the engine counts the answer at once, nothing unresolved' |
| 538.4 No colour is guessed: an unanswered sortie counts neither blue nor red | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` |
| 538.5 One gesture that leaves several formations needing answers opens no question by itself — a wave template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — adding a wave from a wave template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'one gesture, several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a day template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — applying a day template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a day template leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a switch to a saved plan | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — switching to a saved plan that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a plan switch leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …an Undo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — an Undo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'an Undo leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a Redo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — a Redo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a Redo leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …another person's change | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — another person’s change that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'another person’s change leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |

Not on the line, in its rulings' full rows: D598 — a second formation's question, from his own later edit, stands beside the first; no cap (the agent's reading). D523 — valid answers and automatic classifications are reused; the explanatory wording belongs to the design.
Noted: the guard in the offer code ("several changed: ask none") cannot be reached by any gesture today, so the rule is held route by route, for these six routes; "Load onto working copy" of an issued version can also leave several formations needing answers and has no case.

#### Line: Remarks are saved even while the blue/red question is unanswered… [D526, D523, D530, D598]

> - Remarks are saved even while the blue/red question is unanswered, and the person keeps an ordinary total bar until the role is chosen [D526, D523, D530, D598].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 539.1 Remarks are saved while the question is unanswered | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')` |
| 539.2 While a role is unanswered, he keeps an ordinary total bar | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 539.3 …until the role is chosen (= 538.3) | `src/ui/insights-mix.test.tsx` | `D523 D526 D530 — once his only unanswered role is chosen, his bar splits at once: blue and red drawn and counted, nothing left unresolved` | as 538.3 |

Not on the line, in its rulings' full rows: D526 — a stale role is invalidated by the edit that changes its context, never kept; a later answer is its own saved, undoable step; no role is needed before a creation commits and nothing blocks publishing.
Noted: the line's second half is line 538's claim.

#### Line: A chosen role is remembered until its mission or its relevant DS or red wording changes… [D525]

> - A chosen role is remembered until its mission or its relevant DS or red wording changes; crew and timing changes never ask again [D525].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 540.1 A crew change keeps the chosen role | `src/state/mission-roles.test.ts` | `MIX3 MIX4 MIX5 unrelated own text/crew/stores/reorder and cancellation keep the applicable answer with no answer-history write` | `expect(roleTarget(0,'role-test')!.id).toBe(t.id)` |
| 540.2 A timing change keeps the chosen role | `src/engine/mission-role.test.ts` | `sorts unique cue clauses deterministically; includes cancelled aircraft wording and ignores crew/times` | `expect(missionContext(f)).toBe('[1,"ACM",["DS FOR VL","RED FROM RU"]]')` after the take-off is changed |
| 540.3 A change of the mission ends the remembered answer (through the screen) | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — a chosen role ends when its mission changes: the formation is unanswered again` | 'a new mission: Insights counts his sortie unanswered again, no longer Red' (`{blue:0,red:0,unresolved:1}`, after set-up 'Insights counts his sortie Red'); 'a new mission: its Remarks offers Choose mission role again, not Change' |
| 540.3 …and in the rules engine | `src/engine/mission-role.test.ts` | `D525 — a stored answer stops applying once the formation’s mission changes (same remarks)` | 'a new mission: the old answer no longer applies' |
| 540.4 A change of the relevant DS or red wording ends it | `src/engine/mission-role.test.ts` | `pins collision-free tuple identity and reads only its matching record` | `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), () => ({ id, answer: record })).role).toBe(null)` |
| 540.5 A remarks change that is not DS or red wording keeps it | `src/engine/mission-role.test.ts` | `pins house separators and preserves a slash, comma and undelimited number` | `expect(missionContext(formation(' acm ', ['DS FOR VL // BRIEF 30 PRIOR']))).toBe('[1,"ACM",["DS FOR VL"]]')` |
| 540.6 A timing edit never asks again | `src/ui/mission-role-offer.test.tsx` | `changing an unanswered cue to another cue asks again, while a noncue/timing edit does not` | `toBeNull()` after the timing edit |
| 540.7 A crew change never asks again, and keeps the answer (through the screen) | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — a crew change never asks the mission role again and keeps the chosen answer` | 'a crew change never asks again'; 'and the chosen answer still applies' |

Not on the line, in its rulings' full rows: D525 — a context change invalidates the answer without guessing a replacement; D526 — the edited words are saved while the new role is unanswered; case and spacing are folded (an implementation detail); with tracking off no question appears.
Noted: the app never forgets an answer — it is kept for that exact wording and comes back if the wording returns (by Undo or retyping); "remembered until … changes" could be read as the answer being dropped.
Noted: a cancelled aircraft's DS or red wording is part of the relevant wording, so editing a cancelled aircraft's remarks ends the answer.
Noted: 540.3 was first named against "same side makes no envelope…" (mission-roles.test.ts); its break left that test passing, so it was re-sorted and the two new cases hold it.

#### Line: A blue/red answer counts in Insights at once, on a published day too… [D530]

> - A blue/red answer counts in Insights at once, on a published day too — no amendment, the sign-offs untouched — while a change to the mission or remarks wording on a published day still waits for its amendment [D530].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 541.1 An answer counts in Insights at once on a day not yet published | `src/state/mission-roles.test.ts` | `D530 — an answer counts in Insights at once on a day not yet published: his one sortie moves from waiting to red, nothing else done` | 'the answer counts at once: exactly one red sortie, none waiting' |
| 541.2 …on a published day too, at once | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().red).toBeGreaterThan(0)` |
| 541.3 It needs no amendment | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(JSON.stringify(SCHED)).toBe(book)` |
| 541.3 …nothing waits to go out on the day | `src/state/mission-roles.test.ts` | `D530 — an answer on a published day leaves nothing waiting to go out on the day, and its four sign-offs exactly as they were` | 'the answer needs no amendment: nothing is waiting to go out on the day' |
| 541.4 The day's sign-offs are untouched | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(JSON.stringify(SCHED)).toBe(book)` |
| 541.4 …all four, exactly as they were | `src/state/mission-roles.test.ts` | `D530 — an answer on a published day leaves nothing waiting to go out on the day, and its four sign-offs exactly as they were` | 'the day’s four sign-offs are exactly as they were' |
| 541.5a A Remarks wording change on a published day does not move Insights until it goes out | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().unresolved).toBeGreaterThan(0)` |
| 541.5b …nor a Mission wording change | `src/state/mission-roles.test.ts` | `D530 — a Mission wording change on a published day does not move Insights until its amendment goes out, even once the new wording is answered` | 'the Mission change waits for its amendment: Insights still counts the published day' |
| 541.6a A Remarks wording change on a published day still waits for its amendment | `src/ui/insights-leftovers.test.tsx` | `(a) control — the same typing left by an ordinary blur counts on the chip the same way` | `expect(chip(0)?.textContent).toMatch(/^1\s*pending/)` |
| 541.6b …and so does a Mission wording change | `src/ui/insights-leftovers.test.tsx` | `D530 — a Mission wording change on a published day waits for its amendment: the day’s chip reads 1 pending` | 'the Mission change waits to go out: the day reads 1 pending' |

Not on the line, in its rulings' full rows: D530 — the answer is saved, shows in the change history with who made it, and can be undone; nothing of it shows on the schedule's lines (D519).

#### Line: Insights counts each day's latest published version… [D478, D530]

> - Insights counts each day's latest published version — the original or the latest amendment — and the working copy only for a day not yet published, the same on every page; changes waiting on a published day count only once they go out, except a blue/red answer, which counts at once [D478, D530].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 542.1 A published day is counted as published: changes waiting on it are not counted | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | "on ${page}: nothing in the window has moved" (describe "IN1 (D478) — a published day is counted as published…") |
| 542.2 …the latest amendment once it goes out | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | 'the cancelled formation is gone from the count' |
| 542.3 A day not yet published is counted as its working copy | `src/ui/insights-published.test.tsx` | `a day NOT yet published moves at once — beside a published one that does not` | 'draft Wednesday: counted as it stands' |
| 542.4a The same on Edit Schedule as on View-only Sched | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | "on ${page}: nothing in the window has moved", its editsched pass |
| 542.4b The same with the Scheduler Board open and on the pages with no schedule | `src/ui/insights-published.test.tsx` | `D478 — with changes waiting on published Tuesday, every figure is the published one with the Board open and on Inputs and Logic` | the drawn window compared: 'with the Scheduler Board open on the day: the drawn window has not moved' and "on ${page}: the drawn window has not moved" for inputs and logic; beside them the figures: 'with the Scheduler Board open on the day: nothing in the window has moved', "on ${page}: nothing in the window has moved" |
| 542.5 Except a blue/red answer, which counts at once (= 541.2) | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().red).toBeGreaterThan(0)` |

Not on the line, in its rulings' full rows: D478 — every figure follows the rule: sorties, formations, hours, issues by day and by type, who is not flying; a hidden warning counts by the hides that version went out with (D472, D477).
Noted: a Logic rule change moves Insights' hours at once on a published day too (D482) — a second exception the line does not name.

#### Line: SC, AVALON and BB standby duties are not flying load unless the line actually flies… [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066]

> - SC, AVALON and BB standby duties are not flying load unless the line actually flies, and SC main counts towards work hours [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 543.1 SC standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'not flying load' (`toEqual([0, 0])`) |
| 543.2 AVALON standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'not flying load' (`toEqual([0, 0])`), the AVALON line beside it |
| 543.3 BB standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `D516 — BB standing by is not flying load: a seated BB row with nothing typed counts no sortie and no formation` | 'BB standing by is not flying load' |
| 543.4 A standby line with R typed flies: its seated rows count | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | `expect([b.sorties, b.forms]).toEqual([2, 1])` |
| 543.4b …and so does one with B typed | `src/engine/rulesfirst-2-standby.test.ts` | `D1043 D1044 — an SC line with only its B typed flies: both seated rows count, the SPARE included, as one formation` | 'B typed: the line flies — two sorties, one formation' |
| 543.4c A standby row ticked "Flies" by hand counts, that row only | `src/engine/rulesfirst-2-standby.test.ts` | `D1043 — a standby row ticked "Flies" by hand counts, that row only: one sortie, one formation, the unticked MAIN beside it none` | who is counted: 'the ticked row counts, and only it: its man flies once, the unticked MAIN’s man not at all' (`toEqual([['stiff', 1]])`), after set-up 'one sortie, one formation' |
| 543.4d With B or R typed every row flies, SPARE rows included | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | `expect([b.sorties, b.forms]).toEqual([2, 1])` (stiff is on a SPARE row) |
| 543.5 SC MAIN counts towards work hours | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'SC main counts towards work hours' |

Not on the line, in its rulings' full rows: a flying standby line also earns OIL by default and gets every ordinary warning (D1042 — another page line); the chip's look (D1060, D1064, D1066 — another page line); a duty is never a blue sortie for lacking Red/DS (D516).
Noted: the W20 test also pins that an SC SPARE and an AVALON MAIN standing by have no hours, which D516's row leaves undecided ("does not decide other duties' hours"); not a conflict with the line.

### Insights — rulings already on the page's "Built, held by tests" line, re-proved

#### Ruling: D558 — the phone Insights menu

> **The owner accepts the phone Insights menu picture and authorizes its build: ellipsis then Insights on Edit Schedule and View-only Sched, with the drawer's week section removed.**

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 558.1 On a phone View-only Sched has the More button | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | `expect($(…More)?.parentElement?.previousElementSibling?.classList.contains('hl-tog')).toBe(true)`, page viewsched |
| 558.1 …and it shows the ellipsis "⋯" | `src/ui/schedule-insights-menu.test.tsx` | `D558 — ${page}: the phone's More button is the ellipsis "⋯"` | 'the button shows the ellipsis' |
| 558.2 Same on Edit Schedule | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | the same assertion, page editsched |
| 558.3 The button sits right after Highlight | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | `…previousElementSibling?.classList.contains('hl-tog')).toBe(true)` |
| 558.4 …and before search, on the same row | `e2e/insights.spec.ts` | `D558 MENU01 geometry and actual menu hits at ${width}` | `expect(measure.search.x).toBeGreaterThanOrEqual(measure.m.right)` (phone widths) |
| 558.5 Its menu holds only Insights | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | `querySelectorAll('[role="menuitem"]')).toHaveLength(1)` |
| 558.6 The item's word is "Insights" | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | `…MoreInsights)?.textContent).toBe('Insights')` |
| 558.7 Pressing Insights opens the Week Insights window | `src/ui/schedule-insights-menu.test.tsx` | `${page}: More after Highlight, only Insights, toggle/Escape and modal focus return` | `expect($('#insightModal')?.hasAttribute('hidden')).toBe(false)` |
| 558.8 Above 820 there is no ellipsis button | `src/ui/schedule-insights-menu.test.tsx` | `desktop crossing clears the menu; returning phone does not resurrect` | `expect($('#viewSchedMore')).toBeNull()` |
| 558.9 At exactly 820 the ellipsis is there | `e2e/insights.spec.ts` | `D558 MENU01 geometry and actual menu hits at ${width}` | `await expect(more).toBeVisible()` at 820, and `await expect(more).toHaveCount(0)` at 821 |
| 558.10 The drawer has no Week shortcuts | `src/ui/schedule-insights-menu.test.tsx` | `drawer Week shortcuts disappear while account, role, logout and calendar remain` | `expect($('#drawerInsights')).toBeNull()` and the others |
| 558.11 The drawer has no Week section heading | `src/ui/schedule-insights-menu.test.tsx` | `drawer Week shortcuts disappear while account, role, logout and calendar remain` | `toEqual(['Menu','Account'])` of the drawer's headings |
| 558.12 Dates still reached through the schedule's calendar icon (View-only Sched) | `src/ui/schedule-insights-menu.test.tsx` | `drawer Week shortcuts disappear while account, role, logout and calendar remain` | `expect($('#weekCal')?.hasAttribute('hidden')).toBe(false)` |
| 558.12 …and on Edit Schedule | `src/ui/schedule-insights-menu.test.tsx` | `D558 — on a phone Edit Schedule still reaches dates through its calendar icon` | 'the calendar opens from Edit Schedule' |
| 558.13 Desktop keeps its direct Insights button | `e2e/insights.spec.ts` | `D558 MENU01 geometry and actual menu hits at ${width}` | `await expect(page.locator('#insightBtn')).toBeVisible()` (widths 821 and 1440) |
| 558.14 The Board's overflow still offers Insights | `src/ui/mission-role-offer.test.tsx` | `MIX16 both real Board entry callbacks open the shared modal and close preserves the Board` | `expect(document.querySelector('#insightBody')).not.toBeNull()` after the Board's Insights |

Not on the line, in its rulings' full rows: D558 — at the existing 820px breakpoint; the new button after Highlight, before search; only Insights in these two menus; desktop direct Insights, the Board's overflow, permissions and Insights' figures unchanged.

#### Ruling: D598, with D599 — a second formation's question

> **When a second formation needs a blue/red answer while another formation's question is still open, both questions show, each under its own formation; a newer question never removes an older one.**

> **On Edit Schedule's week an open blue/red question waits on its day until it is answered or later is pressed — swiping or stepping to another day does not end it; on the Scheduler Board moving to another day still ends it (D535).**

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 598.1 A cue on a second formation opens its question while the first's is open | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | 'the second formation asks, and the first is still asking' |
| 598.2 Each question sits under its own formation | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | `question(…).previousElementSibling?.getAttribute('data-role-formation')` is the formation's own |
| 598.3 A newer question never removes an older one (= 537.13) | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | 'the second formation asks, and the first is still asking' |
| 598.4 Answering one leaves the other open | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | 'the other question is untouched' |
| 598.5 Later on one removes that one only | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — Later on one question, or its own wording changing, removes that one only` | 'Later took its own question only' |
| 598.6 One formation's own wording change removes that one only | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — Later on one question, or its own wording changing, removes that one only` | 'the first formation’s wording no longer asks; Tuesday’s question still does' |
| 598.7 One gesture leaving several formations needing answers asks none by itself — a wave template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — adding a wave from a wave template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'one gesture, several formations needing answers: no question opens by itself' |
| 598.7 …a day template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — applying a day template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a day template leaving several formations needing answers: no question opens by itself' |
| 598.7 …a switch to a saved plan | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — switching to a saved plan that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a plan switch leaving several formations needing answers: no question opens by itself' |
| 598.7 …an Undo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — an Undo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'an Undo leaving several formations needing answers: no question opens by itself' |
| 598.7 …a Redo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — a Redo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a Redo leaving several formations needing answers: no question opens by itself' |
| 598.7 …another person's change | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — another person’s change that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'another person’s change leaving several formations needing answers: no question opens by itself' |
| 598.8 Pressing another formation's Choose opens a second question beside the first | `src/ui/mission-role-interim-fixes.test.tsx` | `W9 — with one formation’s question open, another formation’s Remarks still offers Choose / Change, and pressing it opens a SECOND question beside the first (D598)` | 'both questions, each for its own formation' |
| 598.9 (D599) On Edit Schedule's week, moving to another day does not end it (= 537.11) | `e2e/insights.spec.ts` | `D599 on Edit Schedule's week an open blue/red question waits on its day while the week moves to another day and back` | 'the question waited on its day' |
| 598.10 (D599) On the Board, moving to another day ends it (= 537.10) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 D599 — on the Scheduler Board, moving to another day ends an open question, and coming back does not bring it back` | 'back on its day, the question has not come back' |
| 598.10 …in the browser, phone and desktop (= 537.10) | `e2e/insights.spec.ts` | `D535 D599 on the Scheduler Board moving to another day and back ends an open blue/red question` | 'the question ended with the day move' |

Not on the line, in its rulings' full rows: D598 — unchanged from D529, one gesture leaving several formations needing answers asks none by itself, each reached by its button; the agent's readings: no cap, each question ends by its own rules. D599 — D535's other endings hold on the week too.
Noted: the only gestures the app's one-gesture check watches each change one formation; the wave template is the real gesture that makes several at once, and it asks for none by design.
Noted: the guard in the offer code ("several changed: ask none") cannot be reached by any gesture today, so the rule is held route by route, for these six routes; "Load onto working copy" of an issued version can also leave several formations needing answers and has no case.

#### Ruling: D1786 — where a day with nothing entered starts

> **A flyer's line with no in-time or rally entered starts his day at take-off less the default rally for his long day and his Insights hours, as it already does for his OIL — one start, not the step — and the Logic page says so.**

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 1786.1 The long-day note's day starts at take-off less the default rally | `src/engine/daystart-default-rally.test.ts` | `a day that is long only from the default rally now gets its note, worded from that start` | 'Saint gets the long-day note' (describe "D1786 on the week: the long-day note and Insights move together") |
| 1786.2 Insights hours start there | `src/engine/daystart-default-rally.test.ts` | `Insights counts Saint 18h30 and Echo 27h25 — the drawn A — and typing the suggested 09:00 changes nothing` | `expect(hrs('salsa') - s0).toBe(13 * 60 + VCONF.debrief - (12 * 60 - VCONF.reportLead))` |
| 1786.3 The same start as OIL's | `src/engine/daystart-default-rally.test.ts` | `the work span starts and ends exactly where OIL\'s window does, in every case` | `expect([w.s, w.e], …).toEqual(oil)` |
| 1786.4 One start, not the step | `src/engine/daystart-default-rally.test.ts` | `nothing entered: the long day and hours start at T/O − reportLead (09:00), not the step (11:00)` | `expect(w.s).toBe(720 - VCONF.reportLead)` |
| 1786.5 The Logic page says so | `src/ui/logic.test.tsx` | `the default rally row says, in the drawn words, that a day with nothing entered starts at it (D1786)` | `expect(t).toContain('When no in-time or rally is entered, a flyer\'s day starts at that time: his long day, OIL and Insights hours count from it.')` (describe "the thresholds are editable, and only by an admin (tfin B52)") |

Noted: 1786.1 and 1786.2 each needed its own break — the long-day note and Insights each read the shared start separately — and each was caught by its own assertion.
