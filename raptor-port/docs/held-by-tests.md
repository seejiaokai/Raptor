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
in a place or of a name no runner looks at, and a row it cannot read. Where it knows it cannot tell, it FAILS CLOSED: a
skip it cannot place (one inside a JSX or `${…}` expression, a helper it cannot follow) makes every test of that
file read conditional.

**What it does not see** — each of these reads as held today (the readers of 5 Dec 26 found them; the host reproduced
each): a skip inside a helper IMPORTED from another file; a test switched off through an options object held in a
variable (`it('T', options, …)`, `{ ...options }`) or through `skip` taken from the test's own arguments
(`({ skip }) => skip()`); a test that returns early before its assertions; a unit file the Vitest settings no
longer run (for a unit file it never opens those settings — it only checks the name ends `.test.ts` or `.test.tsx`
under `src/`, the pattern they held on 5 Dec 26, so a narrowed include or an exclusion is not seen); a browser file
the Playwright settings ignore (it matches the name against their `testMatch` patterns and reads no exclusion,
`grep` or project list); a `.only` elsewhere in the file (GitHub's run refuses one —
Playwright's and Vitest's own settings when CI is set); and a weakened assertion — a change that removes or loosens
an assertion named here either supplies proved cover in the same change or puts the line back on its page
(`bug-check-checklist.md`). It errs the other way, loud, never silent, on an ordinary object's own method called
`skip`, `fail`, `todo` or `fixme`, a skip in a function never called, and a helper whose name a local shadows:
rewrite it in a shape the check reads, or cite another test. The sound guard asks the test runners instead: since
8 Dec 26 (pull request 918) GitHub's run fails a row whose test did not run and pass there
(`scripts/held-by-runners.mjs`).

**A ruling held under D3380 (his D3380, D3393).** A new ruling that only settles how one built thing behaves leaves
its page once a test holds it whole: its line comes here, whole, as an entry whose section carries, on a line of its
own, the mark `Held under D3380: D<n>` (several rulings: `D<n>, D<m>`). The document check then takes that ruling as
stated with no page line — but only while every test the entry cites carries the ruling's number and the words "ask
him before changing", in its title or in a comment inside it or just above it; a test elsewhere naming the number does
not count, and a mark in any other shape, or with no test under it, fails loud. What the check cannot judge is the
readers': that the mark names a live ruling; that it is not one that always stays on the pages (his tastes and
standing preferences, how we work, who may do what, what is saved, OIL, the published record); that the tests cover
every claim; and that each was seen failing with the app broken on purpose. That each ran and passed in GitHub's run
is the runner guard's.

**The shape of an entry** — the check reads only the table rows: the second cell is the test file (from
`raptor-port/`), the third the test's title exactly as its source writes it, each in a code span; a row naming a
test file any other way fails. "As its source writes it" means escapes kept (`squadron\'s`, not the `squadron's` a
test report shows), and a title built in a loop cited by its template (`${page}`): one row per source title, holding
every test that line makes together, never one of them alone — a case dropped from the loop's list is not seen, so
a claim one case must hold by itself needs a test with a written-out title. A title held in a variable cannot be
cited.

**After his answers of 5 Dec 26 (D3308–D3311).** Four of the lines below marked STAYS ON THE PAGE were rewritten on the page for his answers — the split bar's (a grey third part for a standby line that flies, D3309, its key not built), the switch's (its name "Track Blue and Red sorties", D3308), the open question's (it follows a formation moved by Auto sort, D3310) and the remembered role's (a time typed inside the DS wording asks again, D3311). Each is quoted below as it stood on the night of 4–5 Dec 26; the page has it as it reads now. The question that kept each on the page is settled, so each may leave at the next blind read that finds its tests hold the line as now written — the split bar's only once the key is built ([INSIGHTS-STANDBY-KEY]).

## The scheduler's page — `.claude/rules/decisions/scheduler.md`

### Insights

Sorted, proved and moved by chat A279, 5 Dec 26 (the plan's first batch, his D3307). Every claim was proved on the
app as exported from commit 5a60c8f8c — `main` of 4 Dec 26 with pull request 898 — by changing the app in a scratch
copy so that the one claim was false and watching the named assertion fail; the claim lists, the breaks and the new
cases' proofs: `superpowers/briefs/2026-12-05-built-rules-first-batch-*.md`. The rescue round's 34 cases (5 Dec 26,
answering the two blind reads of the register) were proved the same way on the app of the tests branch at commit
58b3eddb6: its app files are those of `main` at 5a60c8f8c with pull requests 895 and 900 brought in, and between the
two commits nine app files differ (tests left out) — three by comments only (`engine/hooks.ts`, `main.tsx`,
`state/sched-commit.ts`) and six by 895's work on the look banner, the windows, the keys and the phone week
(`ui/DraftsModal.tsx`, `ui/Shell.tsx`, `ui/floatwin.ts`, `ui/interactions.ts`, two week style sheets); none is a file of
Insights or of the blue/red question. Where a row says an assertion was "not proved by a break of its own", the
assertion runs but no break made it alone fail. Claim ids are the page's line number
on that day and a count (`533.4`). A line marked STAYS ON THE PAGE is still stated on the page; its rows are kept
here so its tests are guarded all the same.
#### Line: When blue/red tracking is on (a Logic setting, per squadron)… [D512, D523, D521, D518, D520, D529, D530, D531, D598]

> - When blue/red tracking is on (a Logic setting, per squadron) and all of a person's sortie roles are answered, his weekly sortie bar splits blue and red, a mix showing both — DS, red and red air red, every other mission blue unless its blue/red question says red — and any unanswered role keeps his ordinary total bar [D512, D523, D521, D518, D520, D529, D530, D531, D598].

Status: STAYS ON THE PAGE — an open question for the owner: a standby line that actually flies is drawn as a third, grey part of a split bar, which D523's record says was never approved ("No third category is approved"); and the painted split is held on a desktop-sized screen only, the phone-sized screen not. Every other claim is held.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 528.1 Tracking on, every role answered or automatic: his bar is drawn split | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(r.querySelector('.mix-segments')).not.toBeNull()` |
| 528.2 His blue and red counts are counted per sortie seat | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` (describe "D512 D516 D517 D523 D531 — one same traversal…") |
| 528.3 A mixed bar draws both a blue part and a red part | `src/ui/insights-mix.test.tsx` | `D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown` | an unequal split, two ACM (blue) and one RED: set-up 'the bar is drawn in parts, blue first, then red'; 'the blue part is drawn, two thirds of his bar' and 'the red part is drawn, one third of his bar' (inline widths); 'his blue count is shown' (2), 'his red count is shown' (1); 'each count shown beside its own colour, then his total' |
| 528.3 …as painted in a browser: both parts shown, blue left of red, widths in proportion, each its own colour | `e2e/insights.spec.ts` | `D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red has his Insights bar painted as two parts: blue on the left, red on the right, widths 3 to 1, each its own colour against the track` | 'the blue part is painted…', 'the red part is painted: shown, a real size, the thing under its centre'; 'the blue part sits left of the red'; 'the painted widths are 3 to 1, as his sorties'; 'the blue and red parts are painted in different colours'; 'neither part is painted the colour of the track behind it'; 'the blue part is the colour of his blue count', 'the red part is the colour of his red count'; and, read from a screenshot's pixels, 'the pixel at the blue part's centre is blue to the eye', 'the pixel at the red part's centre is red to the eye', each part's pixel 'stands clear of the background beside it' — nine style-sheet breaks in all, each failed at its own assertion (`…-fix2-log-browser.md`, `…-fix3-log-browser.md`) |
| 528.4 Mission exactly DS counts red, no question | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly DS counts red with no question, even with a valid stored Blue answer` | 'DS: counts red, the stored Blue answer not taken'; 'DS: no question' |
| 528.5 Mission exactly RED counts red, no question | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED counts red with no question, even with a valid stored Blue answer` | 'RED: counts red, the stored Blue answer not taken'; 'RED: no question' |
| 528.6 Mission exactly RED AIR counts red, no question | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED AIR counts red with no question, even with a valid stored Blue answer` | 'RED AIR: counts red, the stored Blue answer not taken'; 'RED AIR: no question' |
| 528.7 Any other mission with no cue counts blue | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `roleMix: { blue: 2, … }` (the ACM) |
| 528.8 A conditional formation answered Red counts red in Insights | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().red).toBeGreaterThan(0)` |
| 528.9 A conditional formation answered Blue counts blue in Insights | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().blue).toBeGreaterThan(0)` (after the amendment goes out) |
| 528.10 Any unanswered role: no split for that person, though his other roles are answered blue and red | `src/ui/insights-mix.test.tsx` | `D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar` | 'one unanswered among answered blue and red: no split' (after the guard 'set-up: with all three answered (none unanswered) his bar splits') |
| 528.11 …and he keeps his ordinary total bar | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(row.querySelector('.fill')).not.toBeNull()` |
| 528.11 …the same, one unanswered among answered blue and red | `src/ui/insights-mix.test.tsx` | `D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar` | 'one unanswered among answered blue and red: his ordinary total bar' |
| 528.12 The setting is per squadron (= 529.5) | `src/state/msq-b5-role-undo.test.ts` | `D521 D522 — blue/red tracking is each squadron\'s own: On for 142 leaves 149 Off, switching back keeps each, and Insights follows the squadron in view` | as 529.5 |
| 528.13 Tracking Off: no split, bars stay plain (= 529.8) | `src/ui/insights-mix.test.tsx` | `D521 D524 — with tracking Off a flyer with answered blue and red sorties keeps a plain bar: no coloured parts, no blue/red counts` | as 529.8 (the bar) |

Not on the line, in its rulings' full rows: Held above as 528.4–528.6 and 528.10–528.11, and under other lines as 540.1, 540.7 (D523: valid answers and the automatic missions reused), 531.2 (D512, with D517: the formation's scope), 542.1–542.13 (D512: which version counts), 531.4 and 543.1–543.3 (D512: sortie eligibility), 529.6 (D512: work hours) and 538.5 (D523, as narrowed by D598: one gesture opens no question). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D512 approves no substring inference, new date range or airborne-hours chart, and its complete look and lifecycle were still to be agreed; D512 keeps earned leave and permissions as they were (the scope of that build); D523 approves no third category (the app's grey third part for a flying standby line is the open question above), and leaves the explanatory wording and the access to missing roles to the design. NOT HELD: D512's target is the weekly chart "as in his phone picture" — the split as painted on a phone-sized screen has no case; D523's "new off-mode data is legitimate, not D56's pre-field demo exception" has no row.
Noted: a standby line that actually flies is drawn as a third, grey part of a split bar, neither blue nor red — the engine counts that row's sortie in his total and in a separate standby count, the bar draws it after blue and red with the hover text "Standby rows that flew", and the numbers beside the bar show only blue, red and his total (the rescue round's report, not pinned by a case); the builder's own choice, never ruled by him — the open question in the status above.
Noted: D514 — a DS mention in remarks never settles the side — stays stated on the page, its own line; it is also held under line 533 as 533.10, 533.11.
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

Not on the line, in its rulings' full rows: Held above as 529.4 (D522: one visible default, Off), 529.6, 529.7 and 529.9 (D521, D522: ordinary Insights, its sorties and work hours never turned off or changed), 528.13 and 533.12 (D521: the split and the question only with tracking on). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D521 leaves the exact Off and incomplete look, what happens to answers kept and the access to missing roles to the design, and is not to be read as deleting data or as a per-person setting; D524 approves the switch's look and label, not the earlier chart or Board pictures, an implementation or the rest of the question's lifecycle. NOT HELD: D522's "existing explicit setting values survive loading" (a malformed value reads Off is held as 529.4; an explicit On kept through a reload has no row).
Noted: the switch can be pressed only while the Logic page is being edited — the app's own behaviour, not a claim of the rulings.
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

Not on the line, in its rulings' full rows: Held above as 530.6, 530.7 (the existing order kept). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D513 authorises no new date range, sort or work-hours collapse; the exact Show all / Show less look and behaviour belong to the design.
Noted: the list returns to twelve when the window is reopened and on a week change — the app's own behaviour, not a claim of the ruling.

#### Line: A blue/red answer is for the whole formation… [D517]

> - A blue/red answer is for the whole formation: it categorises every eligible aircraft and their cockpit crew, never one aircraft's side alone [D517].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 531.1 A cue in one aircraft's remarks puts every aircraft of the formation on the question | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` for bane |
| 531.2 An answer categorises every eligible aircraft of the formation | `src/ui/insights-mix.test.tsx` | `D517 — a Red answer counts every aircraft of the formation red, front and back seats, though the cue is in one aircraft only` | 'aircraft 1 (the cued one), front seat: red'; 'aircraft 1, back seat: red'; 'aircraft 2 (no cue), front seat: red'; 'aircraft 2 (no cue), back seat: red' |
| 531.3 Both cockpit seats take the formation's side | `src/ui/insights-mix.test.tsx` | `D517 — a Red answer counts every aircraft of the formation red, front and back seats, though the cue is in one aircraft only` | its back-seat assertions, 'aircraft 1, back seat: red' among them — a break that always counted the back seat blue failed there (the last read's run); the older case first cited here, a plain ACM that is blue anyway, passed that break and is no longer cited |
| 531.4 Only eligible aircraft are categorised: a cancelled aircraft's crew is not counted | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `expect(got.sorties).toBe(2)`; `expect(got.flyers.some(p => p.id === 'stiff')).toBe(false)` |

Not on the line, in its rulings' full rows: Held above as 531.4, and under line 543 as 543.1–543.3 (D517 changes neither sortie eligibility nor the SC/AVALON/BB exclusions). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D517 — no per-aircraft role choice is needed.
Noted: D519 — no mark on the schedule's lines — is not in D517's full row; it stays stated on the page, its own line.

#### Line: The Week Insights window's close cross stays at the top… [D562]

> - The Week Insights window's close cross stays at the top, in sight and reachable, while the window is scrolled [D562].

Status: STAYS ON THE PAGE — "in sight" is not held: its browser case holds the cross's box, the tap landing on it and the window closing, not that the cross is painted (a see-through cross keeps every one of those); a browser case that reads what is painted is owed. Every other claim is held.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 532.1 After the window is scrolled, the cross is still on screen, inside the window | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "the cross lies inside the title bar at the window's top"; the title bar's top at the window's inside top edge before and after the scroll ("before the scroll the title bar is at the window's inside top edge (…)", "after the scroll the title bar is at the window's inside top edge (…)") — short phone 390x560, short desktop 1440x620 |
| 532.2 …and reachable: a tap lands on it and pressing it closes the window | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "a tap at the cross's centre lands on it"; 'pressing the cross closes the window' — after the scroll, with the title bar at the window's inside top edge |
| 532.3 It keeps its place at the top of the window, not merely somewhere on screen | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | "the cross keeps its place from the window's top (${before.offset} before, ${after.offset} after)"; "before the scroll the title bar is at the window's inside top edge (…)" and "after the scroll the title bar is at the window's inside top edge (…)" |
| 532.4 The window really scrolled | `e2e/insights.spec.ts` | `D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it` | 'the window really scrolled' — the title bar's place then checked at the window's inside top edge before and after |

Not on the line, in its rulings' full rows: Held above as 532.2 (the cross still closes the window). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D562 concerns the existing cross only and changes no other pop-up, reopens neither the phone-height repair nor the drag-dismissal fix, keeps the window's phone height and thin top strip (D536, D537), its other ways of closing, permissions and Insights' figures as they were (the scope of that build), leaves the exact placement to numbered pictures, and keeps both photos private. NOT HELD: that the cross is painted in sight (the status above).
Noted: the older browser case "D562 Insights cross owns its hit target after modal scroll at" + the width (e2e/geometry.spec.ts) also holds 532.1 and 532.2, proved by breaks (its window does scroll, 500px at both sizes); its title joins a string and a number, which the document check cannot read, so it is not named in a row.

#### Line: With tracking on, a mission of exactly DS, red or red air counts red… [D518, D514, D520, D521, D529, D531]

> - With tracking on, a mission of exactly DS, red or red air counts red with no question; for any other mission DS or red in its remarks asks blue or red, and so does a mission that contains DS or red without being exactly one of the three (DS-2, red air 2, ACM/DS) — never counted blue or red by guessing; the remarks never decide the answer [D518, D514, D520, D521, D529, D531].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 533.1 Mission exactly DS: red | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly DS counts red with no question, even with a valid stored Blue answer` | 'DS: counts red, the stored Blue answer not taken' |
| 533.2 Mission exactly RED: red | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED counts red with no question, even with a valid stored Blue answer` | 'RED: counts red, the stored Blue answer not taken' |
| 533.3 Mission exactly RED AIR: red | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED AIR counts red with no question, even with a valid stored Blue answer` | 'RED AIR: counts red, the stored Blue answer not taken' |
| 533.3 …and Insights counts it red | `src/engine/insights-mission-mix.test.ts` | `a person in both seats counts twice; a crew-empty aircraft still counts as a sortie` | `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })` |
| 533.4 Mission exactly DS raises no question (the rules engine) | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly DS counts red with no question, even with a valid stored Blue answer` | 'DS: no question' |
| 533.4 …nor exactly RED | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED counts red with no question, even with a valid stored Blue answer` | 'RED: no question' |
| 533.4 …nor exactly RED AIR | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED AIR counts red with no question, even with a valid stored Blue answer` | 'RED AIR: no question' |
| 533.4 …and on the screen: typed into the week's Mission box, with a DS cue in Remarks, none of the three opens a question | `src/ui/mission-role-offer.test.tsx` | `D527 D533 D535 — a formation whose Mission is typed as exactly DS, RED or RED AIR gets no blue/red question and its Remarks offers no Choose or Change mission role button` | `` `Mission exactly ${msn}: no blue/red question opens` `` for DS, RED and RED AIR (after the guard 'set-up: Mission ACM with a DS cue offers Choose mission role'); proved for DS (every exact mission given a question) and for RED AIR (that one alone); RED is not proved by a break of its own |
| 533.5 Another mission with DS in its remarks asks | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` |
| 533.6 Another mission with RED in its remarks asks | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` after "RED FROM VIPER" |
| 533.7, 533.8 A mission of DS-2 asks, and is never counted blue or red by guessing | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of DS-2 asks blue or red and is not guessed` | 'DS-2: asks'; 'DS-2: not guessed' |
| 533.7, 533.8 …DS2 | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of DS2 asks blue or red and is not guessed` | 'DS2: asks'; 'DS2: not guessed' |
| 533.7, 533.8 …RED AIR 2 | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of RED AIR 2 asks blue or red and is not guessed` | 'RED AIR 2: asks'; 'RED AIR 2: not guessed' |
| 533.7, 533.8 …REDAIR2 | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of REDAIR2 asks blue or red and is not guessed` | 'REDAIR2: asks'; 'REDAIR2: not guessed' |
| 533.7, 533.8 …RED-AIR2 | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of RED-AIR2 asks blue or red and is not guessed` | 'RED-AIR2: asks'; 'RED-AIR2: not guessed' |
| 533.7, 533.8 …ACM/DS | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of ACM/DS asks blue or red and is not guessed` | 'ACM/DS: asks'; 'ACM/DS: not guessed' |
| 533.9 Insights counts an unanswered conditional formation neither blue nor red | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` |
| 533.10 The remarks never decide: "DS FOR …" is not taken as red | `src/engine/mission-role.test.ts` | `refuses malformed, unsupported, differently-bound and out-of-week records without mutating them` | `expect(resolveMissionRole(formation('ACM', ['DS FOR VL']), () => ({ id, answer: bad })).role).toBe(null)` |
| 533.11 …nor "DS FROM …" taken as blue | `src/engine/mission-role.test.ts` | `pins collision-free tuple identity and reads only its matching record` | `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), …).role).toBe(null)` |
| 533.12 With tracking Off, typing a cue asks nothing | `src/ui/mission-role-offer.test.tsx` | `D521 D518 — with tracking Off, typing a DS cue in Remarks asks nothing and offers no Choose button` | 'tracking Off: the cue raises no question'; 'tracking Off: no Choose mission role button' |

Not on the line, in its rulings' full rows: Held above as 533.10, 533.11 (D514: the direction of support is never inferred from wording), and under other lines as 531.2 (D518: the answer applies to the whole formation, D517), 528.7 (D518: other eligible sorties with no cue stay blue), 543.1–543.3 and 543.6–543.8 (D518, D516: SC, AVALON and BB stay out), 535.6 (D531: the three exact names get no override), 536.1–536.4 (D518, D520: where the question shows). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D531 leaves how RED AIR is spelled without its space or with a hyphen to the planner.
Noted: D514 stays stated on the page, its own line; D520's "the next tap or Tab keeps its place, typing never interrupted" is listed under line 536.
Noted: DS and RED count as cues only as whole words — CREDIBLE and REDS are no cue, DS2 and ACM/DS are; RED-AIR and REDAIR count as the exact red air; a cancelled aircraft's wording still counts as cue wording.
Noted: 533.4 is also held by the test "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer in" + the editor's name (mission-role-offer.test.tsx); its title is built by joining two strings, which the document check cannot read, so it is not named in a row — the written-out case above now holds the screen's side.
Noted: the loop-made cases `%s is exact automatic Red, even with a contrary stored answer` and `%s is unresolved without an explicit answer` were cited here until the rescue round: the first stores an answer the resolver throws away whatever it does with the exact missions, so it never held "no override" (a break letting exact DS take a valid stored answer left it passing); each claim now rests on a written-out case.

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
| 534.13 Removing an aircraft that leaves one formation needing an answer asks once (from D529's full row, the agent's reading told to him) | `src/ui/mission-role-offer.test.tsx` | `removing one aircraft through the real Board route asks for the remaining formation changed context` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (no message) |

Not on the line, in its rulings' full rows: Held above as 534.13 (D529's reading: removing an aircraft asks once; adding one has nothing to hold today, Noted below), 534.10 and 534.11 (the button worded for a role not yet chosen, temporary), and under other lines as 538.5 (one gesture leaving several formations needing answers asks none, each reached by its button), 536.1–536.4 (where the question sits, D520), 539.1 (save first, D526), 540.1–540.7 (remembering, D525) and 535.1–535.9 (Change mission role, D527).
Noted: D520's "the next tap or Tab keeps its place, typing never interrupted" is D520's, not D529's — it is listed under line 536.
Noted: the reading's "adding an aircraft" has nothing to hold today — a new aircraft comes with empty remarks (the Board's add line adds a blank aircraft), so the wording a role is keyed on cannot change by it.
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
| 535.6 Exact DS gets no override: a valid stored Blue answer is not taken | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly DS counts red with no question, even with a valid stored Blue answer` | 'DS: counts red, the stored Blue answer not taken' (after the guard 'set-up: the stored Blue answer is a valid one for this formation') |
| 535.6 …nor exact RED | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED counts red with no question, even with a valid stored Blue answer` | 'RED: counts red, the stored Blue answer not taken' |
| 535.6 …nor exact RED AIR | `src/engine/mission-role.test.ts` | `D518 D531 — a mission of exactly RED AIR counts red with no question, even with a valid stored Blue answer` | 'RED AIR: counts red, the stored Blue answer not taken' |
| 535.7 …and no button or question is offered for them, on the screen | `src/ui/mission-role-offer.test.tsx` | `D527 D533 D535 — a formation whose Mission is typed as exactly DS, RED or RED AIR gets no blue/red question and its Remarks offers no Choose or Change mission role button` | `` `Mission exactly ${msn}: its Remarks offers no Choose or Change mission role button` `` and `` `Mission exactly ${msn}: no blue/red question opens` `` for DS, RED and RED AIR; the button's assertion proved for DS (every exact mission given a question and a button); for RED and RED AIR not by a break of its own |
| 535.8 The Change button is temporary — gone once the Remarks box is left | `src/ui/mission-role-interim-fixes.test.tsx` | `D527 — the Change mission role button is temporary: with an answer chosen it goes once he leaves the Remarks box` | 'Remarks left: the Change button is gone' |
| 535.9 Only relevant remarks offer it — no DS or red wording, no button | `src/ui/mission-role-interim-fixes.test.tsx` | `D527 — a formation with no DS or red wording offers no mission role button in its Remarks box` | 'no relevant wording: no button and no question' |
| 535.10 The existing schedule-edit permission applies: a member can neither answer a blue/red role nor correct one already chosen (from D527's full row) | `src/state/mission-roles.test.ts` | `D527 — a member, who may not edit the schedule, can neither answer a blue/red role nor correct one already chosen` | 'a member’s answer is refused' (proved: the permission taken away in all three places that apply it); 'a member’s correction is refused' and 'a member’s correction leaves the admin’s Blue' — not proved by a break of their own; and each lock by itself — 'the question’s own check gives a member no question', 'the permission table refuses a member the mission-role write' — each proved by removing that lock alone (`…-rescue-fix-log.md`) |

Not on the line, in its rulings' full rows: Held above as 535.6, 535.7 (D527: the named DS, RED and RED AIR missions stay automatic red, no override), 535.9 (D527 applies to the conditional role only), 535.8 and, under line 534, 534.11 (no always-visible role control: the button is temporary), 535.10 (the existing schedule-edit permission), and under line 531 as 531.2 (the same formation-wide question).
Noted: D527's "no permanent line indicator (D519)" is D519's — it stays stated on the page, its own line.
Noted: a member is refused twice over — by the question's own check and by the permission table; 535.10's case fails only if both are removed (with the question's own check alone taken away it still passed).
Noted: the app keeps every answer by its wording — after a correction a retyped old wording gets its old answer back.
Noted: 535.7 is also held by the test "MIX6 R1 an open question saves dirty exact-DS Mission and retires the conditional offer in" + the editor's name (mission-role-offer.test.tsx), proved by a break; its title is built by joining two strings, which the document check cannot read, so it is not named in a row.
Noted: 535.6 and 535.7 cited the loop-made case `%s is exact automatic Red, even with a contrary stored answer` until the rescue round; its stored answer is not a valid one, so it never held "no override" (see line 533).

#### Line: The blue/red question sits below the formation's area strip… [D520, D529]

> - The blue/red question sits below the formation's area strip, its remarks still in sight, and either answer removes its space [D520, D529].

Status: STAYS ON THE PAGE — its browser cases are made by a loop the check cannot guard case by case (one title for Board and week, phone and desktop), and 536.2's holds the Remarks box's place, uncovered, not that its words are painted in sight; and D520's "the next tap or Tab keeps its place, typing never interrupted" has no case. Every other claim is held.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 536.1 The question sits below the formation's area strip (week and Board) | `e2e/insights.spec.ts` | `D520 D529 the blue/red question is drawn and sits below its formation's AREA strip, within the formation, above the next — ${where}` | first "the question is drawn: visible, opaque, a real height (…)"; then "the question's top (${m.q!.top}) is at or below the AREA strip's bottom (${m.strip!.bottom})" — Board and week, phone and desktop |
| 536.2 Its remarks stay in sight, not covered | `e2e/insights.spec.ts` | `D520 with the blue/red question drawn and open its formation's Remarks box is still in sight, uncovered — ${where}` | first "the question is drawn: visible, opaque, a real height (…)"; then "the question ${JSON.stringify(m.q)} does not overlap the Remarks box" — Board and week, phone and desktop |
| 536.3 Answering Blue removes the question's space | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 536.3 …in the browser: what sat below moves back up | `e2e/insights.spec.ts` | `D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space: what sat below it moves back up to where it was — ${where}` | "answering ${side} removes the question's space: once the page is at rest, what follows the formation is back where it sat before the question (gap ${g0} before, ${g2} now)", its Blue cases — Board and week, phone and desktop |
| 536.4 Answering Red removes the question's space | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)` |
| 536.4 …in the browser: what sat below moves back up | `e2e/insights.spec.ts` | `D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space: what sat below it moves back up to where it was — ${where}` | the same message, its Red cases — Board and week, phone and desktop |

Not on the line, in its rulings' full rows: Held above as 536.1–536.4 (D520: the question is temporary vertical space below the AREA strip, not an overlay over Remarks). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D520 does not settle saving or closing without an answer, asking again, correction, the complete chart or Board opener look, or an implementation in that chat. NOT HELD: D520 — "Preserve the next tap/Tab focus and wait for that transition to complete without interrupting typing"; and that the Remarks' words are painted in sight while the question is open (536.2 holds its box, uncovered).

#### Line: An open blue/red question stays until Blue, Red or Later is pressed… [D535, D598, D599]

> - An open blue/red question stays until Blue, Red or Later is pressed, the formation's own mission or cue wording changes, the formation goes, or he moves to another week, version or sign-in; on the Scheduler Board moving to another day ends it too, while on Edit Schedule's week it waits on its day; an unrelated edit, or another formation's question, never removes it [D535, D598, D599].

Status: STAYS ON THE PAGE — an open question for the owner: D535's record says a structural move ends the question; a formation only moved by the Board's Auto sort keeps it. Every other claim is held.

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
| 537.12b A crew edit on the same formation never removes it | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — an open blue/red question stays on screen through a crew change on its own formation` | 'a crew change on its own formation: the question is still on screen, once' (a roster puck dragged onto its first seat; after 'set-up: the crew of that formation really changed') |
| 537.12b …nor a timing edit on the same formation | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation` | `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)` (no message) — the assertion right after the same formation's take-off edit |
| 537.13 Another formation's question never removes it | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own` | 'the second formation asks, and the first is still asking' |
| 537.a Tracking turned Off ends every open question (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off` | `expect(document.querySelector('.mission-role-question')).toBeNull()` after `setMissionTracking(false)` |
| 537.a …the same, with several open | `src/ui/mission-role-interim-fixes.test.tsx` | `D598 — Later on one question, or its own wording changing, removes that one only` | 'tracking Off ends every open question' |
| 537.b An Undo ends an open question, and so does a Redo (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — an Undo ends an open question, and so does a Redo` | 'an Undo ends the open question'; 'a Redo ends the open question' |
| 537.c A structural replacement of the formation ends it (D535's row) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 — a structural replacement ends an open question: a day template applied over the day` | 'the day replaced: the question has ended' |
| 537.d An answer is checked afresh when pressed: refused for a formation that has since gone, nothing saved (from D535's full row) | `src/state/mission-roles.test.ts` | `D535 — an answer pressed for a formation that has since gone is refused, and nothing is saved` | 'not the same formation any more: the answer is refused' |
| 537.e …refused once the formation's wording has changed, neither wording getting it (from D535's full row) | `src/state/mission-roles.test.ts` | `D535 — an answer pressed after the formation’s wording changed is refused, and neither wording gets it` | 'not the same wording: the answer is refused'; and 'changed wording ends the original question' (the question itself no longer stands, before any press) |
| 537.f …refused after he moved to another page and back (from D535's full row) | `src/state/mission-roles.test.ts` | `D535 — an answer pressed after he moved to another page and back is refused` | 'not the same view: the answer is refused' |
| 537.g …refused after a new sign-in, even of the same admin (from D535's full row) | `src/state/mission-roles.test.ts` | `D535 — an answer pressed after a new sign-in, even of the same admin, is refused` | 'not the same sign-in: the answer is refused' |
| 537.h …refused when someone else answered the same formation in between, whose answer stands (from D535's full row) | `src/state/mission-roles.test.ts` | `D535 — an answer pressed after someone else answered the same formation is refused, and the other person’s answer stands` | 'someone else answered in between: the answer is refused'; and 'another person’s answer ends the original question'; 'the refusal says the role was changed by someone' |

Not on the line, in its rulings' full rows: Held above as 537.d–537.h (D535: the answer checked afresh when pressed — the same formation, wording, view and sign-in, nobody else's answer in between), 537.a (tracking turned Off), 537.b (an Undo or Redo), 537.c (a replacement) and 537.6 (a delete). NOT HELD: D535 — "a structural move … still remove[s] it": a formation only moved by the Board's Auto sort keeps its question (the status above).
Noted: the line's list of endings reads as closed, but D535's full row also ends the question on tracking turned Off, an Undo or Redo and a replacement of the formation (each held: 537.a, 537.b, 537.c); the app also ends it on any page change.
Noted: a formation only MOVED by the Board's Auto sort keeps its question, which still answers it — D535's row's unbolded sentence said a move removes it; the rule does not (the draft case for a move failed on the untouched app and was taken out).

#### Line: With tracking on, a person with any unanswered flight role keeps an ordinary total bar… [D523, D598, D530]

> - With tracking on, a person with any unanswered flight role keeps an ordinary total bar until it is chosen; no colour is guessed, and one gesture never opens several questions [D523, D598, D530].

Status: HELD WHOLE — every claim below is proved

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 538.1 Tracking on, any unanswered role: no split (two unanswered) | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 538.1 …exactly one unanswered among answered blue and red ones | `src/ui/insights-mix.test.tsx` | `D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar` | 'one unanswered among answered blue and red: no split' (after the guard 'set-up: with all three answered (none unanswered) his bar splits') |
| 538.2 …he keeps the ordinary total bar (= 528.11) | `src/ui/insights-mix.test.tsx` | `MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total` | `expect(row.querySelector('.fill')).not.toBeNull()` |
| 538.2 …the same, one unanswered among answered blue and red | `src/ui/insights-mix.test.tsx` | `D523 — one unanswered role among answered blue and red ones: no split for him, his ordinary total bar` | 'one unanswered among answered blue and red: his ordinary total bar' |
| 538.3 …until it is chosen: answered, his bar splits | `src/ui/insights-mix.test.tsx` | `D523 D526 D530 — once his only unanswered role is chosen, his bar splits at once: blue and red drawn and counted, nothing left unresolved` | 'answered: his bar splits'; 'answered: blue count 1 (the plain ACM)'; 'answered: red count 1 (the formation answered Red)'; 'the engine counts the answer at once, nothing unresolved' |
| 538.4 No colour is guessed: an unanswered sortie counts neither blue nor red | `src/engine/insights-mission-mix.test.ts` | `a conditional role affects the whole formation; cancelled aircraft cue context but never count` | `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })` |
| 538.5 One gesture that leaves several formations needing answers opens no question by itself — a wave template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — adding a wave from a wave template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'one gesture, several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a day template | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — applying a day template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a day template leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a switch to a saved plan | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — switching to a saved plan that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a plan switch leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …an Undo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — an Undo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'an Undo leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …a Redo | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — a Redo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'a Redo leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …another person's change | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — another person’s change that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'another person’s change leaving several formations needing answers: no question opens by itself'; each Remarks 'offers its button' |
| 538.5 …loading an issued version onto the working copy ("Load onto working copy", its confirming second tap included) | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — loading an issued version onto the working copy that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'loading an issued version leaving several formations needing answers: no question opens by itself' (after 'set-up: the one gesture left both needing an answer'); each Remarks offers its button |

Not on the line, in its rulings' full rows: Held under line 598 as 598.1, 598.8 (D598: a second formation's question, from his own later edit, stands beside the first), and as 540.1, 540.7 (line 540) and 528.4–528.6 (line 528) (D523: valid answers and the automatic missions reused). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D598 sets no cap on how many questions stand (the agent's reading; two standing are held, 598.1, 598.8); D523 leaves the explanatory wording to the design.
Noted: the guard in the offer code ("several changed: ask none") cannot be reached by any gesture today, so the rule is held route by route, for these seven routes.

#### Line: Remarks are saved even while the blue/red question is unanswered… [D526, D523, D530, D598]

> - Remarks are saved even while the blue/red question is unanswered, and the person keeps an ordinary total bar until the role is chosen [D526, D523, D530, D598].

Status: STAYS ON THE PAGE — D526's full row asks that an unanswered role be ordinary saved data for every route that writes a formation; only a Remarks save and the one creation route are proved, the other routes only seen in set-up steps of other cases (NOT HELD below). Every claim of the line itself is held.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 539.1 Remarks are saved while the question is unanswered | `src/ui/mission-role-offer.test.tsx` | `a real week Remarks commit saves first, asks once, and answers only the formation annotation` | `expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')` |
| 539.2 While a role is unanswered, he keeps an ordinary total bar | `src/ui/insights-mix.test.tsx` | `MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; a member\'s read matches admin, the retired guest role reads nothing` | `expect(html().querySelector('.mix-segments')).toBeNull()` |
| 539.3 …until the role is chosen (= 538.3) | `src/ui/insights-mix.test.tsx` | `D523 D526 D530 — once his only unanswered role is chosen, his bar splits at once: blue and red drawn and counted, nothing left unresolved` | as 538.3 |
| 539.4 A later answer is its own Undo step: one Undo takes the answer back (from D526's full row) | `src/state/mission-roles.test.ts` | `D526 D530 — a later blue/red answer is its own Undo step: one Undo takes the answer back and leaves the saved Remarks wording as it was` | 'the one Undo takes back the answer'; 'the earlier saved wording stays as it was' — not proved by a break of its own |
| 539.5 Creating needs no answer first: a day template that creates a line with DS wording and no answer is applied and saved (from D526's full row) | `src/state/mission-roles.test.ts` | `D526 — a day template that creates a line with DS wording and no blue/red answer is applied and saved: creating it needs no answer first` | 'the new line is created with no answer: the template applies' — the day template is the one creation route that runs through the fresh-row step; the Board's added line comes up blank, with nothing to answer |
| 539.6 Nothing blocks publishing a day while a role on it is unanswered (from D526's full row) | `src/state/mission-roles.test.ts` | `D526 — nothing blocks publishing a day while a blue/red role on it is unanswered` | 'the publish is not refused' |

Not on the line, in its rulings' full rows: Held above as 539.1 (D526: the wording saved normally on leaving its editor), 539.4 (a later answer its own Undo step; saved: 541.7), 539.5 (no role required before creation commits), 539.6 (no publication block), and under other lines as 540.3, 540.4 (D526: a stale role invalidated by the edit that changes its context — no guessed Blue, no stale colour kept) and 541.5a–541.6b (D526: wording edits on an issued day still wait for their amendment; for answers D530 replaced it, 541.1–541.4). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D526 does not backfill issued snapshots. NOT HELD: D526 — "Unresolved roles are legitimate saved data for all forward writers": held for a Remarks save (539.1) and the creation route (539.5); the other routes that write a formation (a wave template, a plan switch, loading an issued version, an Undo or Redo, another person's change) are seen leaving formations unanswered only in set-up assertions of 538.5's cases, never proved by a break.
Noted: the line's second half is line 538's claim.

#### Line: A chosen role is remembered until its mission or its relevant DS or red wording changes… [D525]

> - A chosen role is remembered until its mission or its relevant DS or red wording changes; crew and timing changes never ask again [D525].

Status: STAYS ON THE PAGE — an open question for the owner (the last read, both readers): a time typed inside the DS part of the remarks (`DS FOR VL REJOIN 1430` → `…1440`) ends the remembered answer and asks again; the line says "crew and timing changes never ask again", and D525's record reads either way. No test fixes what the app does there today (the probe that found it was temporary). It can leave once he answers and a test holds the answer.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 540.1 A crew change keeps the chosen role | `src/state/mission-roles.test.ts` | `MIX3 MIX4 MIX5 unrelated own text/crew/stores/reorder and cancellation keep the applicable answer with no answer-history write` | `expect(roleTarget(0,'role-test')!.id).toBe(t.id)` |
| 540.2 A timing change keeps the chosen role | `src/engine/mission-role.test.ts` | `sorts unique cue clauses deterministically; includes cancelled aircraft wording and ignores crew/times` | `expect(missionContext(f)).toBe('[1,"ACM",["DS FOR VL","RED FROM RU"]]')` after the take-off is changed |
| 540.3 A change of the mission ends the remembered answer (through the screen) | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — a chosen role ends when its mission changes: the formation is unanswered again` | 'a new mission: Insights counts his sortie unanswered again, no longer Red' (`{blue:0,red:0,unresolved:1}`, after set-up 'Insights counts his sortie Red'); 'a new mission: its Remarks offers Choose mission role again, not Change'; a break leaving the mission out of the wording an answer is kept by failed at the set-up guard 'nothing is stored under the new wording', which checks the same claim (the last read's run) |
| 540.3 …and in the rules engine | `src/engine/mission-role.test.ts` | `D525 — a stored answer stops applying once the formation’s mission changes (same remarks)` | 'a new mission: the old answer no longer applies' |
| 540.4 A change of the relevant DS or red wording ends it | `src/engine/mission-role.test.ts` | `pins collision-free tuple identity and reads only its matching record` | `expect(resolveMissionRole(formation('ACM', ['DS FROM RU']), () => ({ id, answer: record })).role).toBe(null)` |
| 540.5 A remarks change in another clause, after `//`, keeps the chosen answer and never asks again | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — with a blue/red role chosen, a remarks change in another clause after // keeps the answer and never asks again` | 'a change in another clause after // keeps the chosen answer'; 'a change in another clause after // never asks again' |
| 540.5 …and after `;` | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — with a blue/red role chosen, a remarks change in another clause after ; keeps the answer and never asks again` | 'a change in another clause after ; keeps the chosen answer'; 'a change in another clause after ; never asks again' |
| 540.5 …in the rules engine: a clause after `//` is not part of the relevant wording | `src/engine/mission-role.test.ts` | `pins house separators and preserves a slash, comma and undelimited number` | `expect(missionContext(formation(' acm ', ['DS FOR VL // BRIEF 30 PRIOR']))).toBe('[1,"ACM",["DS FOR VL"]]')` |
| 540.6 With a role chosen, a timing edit on the same formation keeps the answer and never asks again | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — with a blue/red role chosen, a take-off time edit on the same formation keeps the answer and never asks again` | 'a timing edit keeps the chosen answer'; 'a timing edit never asks again' (after 'set-up: Red chosen' and 'set-up: the take-off time really changed') |
| 540.6 …and with the role unanswered | `src/ui/mission-role-offer.test.tsx` | `changing an unanswered cue to another cue asks again, while a noncue/timing edit does not` | `toBeNull()` after the timing edit |
| 540.7 A crew change never asks again, and keeps the answer (through the screen) | `src/ui/mission-role-interim-fixes.test.tsx` | `D525 — a crew change never asks the mission role again and keeps the chosen answer` | 'a crew change never asks again'; 'and the chosen answer still applies' |

Not on the line, in its rulings' full rows: Held above as 540.3 (D525: a context change invalidates the answer without guessing a replacement — unanswered again, no longer Red), and under other lines as 539.1 (D526: the edited words saved while the new role is unanswered), 533.12 (D525: with tracking off no question appears) and 533.10, 533.11 (no permission to infer the role from the direction of support). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D525 — folding case and spacing and a stable identity are implementation details.
Noted: a time or word typed INSIDE the DS clause of the remarks (`DS FOR VL REJOIN 1430` → `…1440`) is a change of the relevant DS wording — the answer stops applying and the question is asked again (the rescue round's probe: the words saved, the Red answer no longer read, the question open once); D525's record reads either way on it (told to the owner, 5 Dec 26).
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
| 541.7 The answer is saved: its stored row holds the side chosen (from D530's full row) | `src/state/msq-b5-role-undo.test.ts` | `D530 — a blue/red answer is saved: its stored row holds the side chosen` | 'the answer is saved: its stored row holds Red' (after 'set-up: nothing stored before the answer'); and, read from storage after the save, 'the backend stored the chosen Red answer' (a save that never reaches storage fails it) |
| 541.8 The answer shows in the change history with who made it (from D530's full row) | `src/state/mission-roles.test.ts` | `D530 — a blue/red answer shows in the change history with who made it` | 'the history line names who made the answer'; 'the answer is in the change history'; the person answering is one who is not on the line ('set-up: the person answering is not on the line'), so a history line naming the line's pilot fails it |
| 541.9 The answer can be undone (from D530's full row) | `src/state/mission-roles.test.ts` | `D526 D530 — a later blue/red answer is its own Undo step: one Undo takes the answer back and leaves the saved Remarks wording as it was` | 'the one Undo takes back the answer' (= 539.4) |

Not on the line, in its rulings' full rows: Held above as 541.7–541.9 (D530: the answer is saved, shows in the change history with who made it, and can be undone), 541.2 and 541.5a (D530: a published and a working copy carrying different answers while changed wording waits — the test's "published A and pending B have independent immediate answers"), and 541.1–541.4 (D530 narrows D478, D523 and D526 for the answer only).
Noted: D530's "nothing of it shows on the schedule's lines (D519)" is part of the reason he was given; D519 stays stated on the page, its own line.

#### Line: Insights counts each day's latest published version… [D478, D530]

> - Insights counts each day's latest published version — the original or the latest amendment — and the working copy only for a day not yet published, the same on every page; changes waiting on a published day count only once they go out, except a blue/red answer, which counts at once [D478, D530].

Status: STAYS ON THE PAGE — one reader of the last read: "the same on every page" is held for changes waiting on a published day (542.4a, 542.4b) but, for a day not yet published, whose working copy counts at once, only on Edit Schedule (542.3) — D478's record says it holds on the Scheduler Board and on the pages with no schedule too. It can leave once a case like 542.4b is proved for a day not yet published.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 542.1 A published day is counted as published: changes waiting on it are not counted | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | "on ${page}: nothing in the window has moved" (describe "IN1 (D478) — a published day is counted as published…") |
| 542.2 …the latest amendment once it goes out | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | 'the cancelled formation is gone from the count' |
| 542.3 A day not yet published is counted as its working copy | `src/ui/insights-published.test.tsx` | `a day NOT yet published moves at once — beside a published one that does not` | 'draft Wednesday: counted as it stands' |
| 542.4a The same on Edit Schedule as on View-only Sched | `src/ui/insights-published.test.tsx` | `a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment` | "on ${page}: nothing in the window has moved", its editsched pass |
| 542.4b The same with the Scheduler Board open and on the pages with no schedule | `src/ui/insights-published.test.tsx` | `D478 — with changes waiting on published Tuesday, every figure is the published one with the Board open and on Inputs and Logic` | the drawn window compared: 'with the Scheduler Board open on the day: the drawn window has not moved' and "on ${page}: the drawn window has not moved" for inputs and logic; beside them the figures: 'with the Scheduler Board open on the day: nothing in the window has moved', "on ${page}: nothing in the window has moved" |
| 542.5 Except a blue/red answer, which counts at once (= 541.2) | `src/state/mission-roles.test.ts` | `published A and pending B have independent immediate answers, preserved through AL and withdrawal` | `expect(crewMix().red).toBeGreaterThan(0)` |
| 542.6 The week's sorties: a formation cancelled on a published day, waiting, does not move them (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "waiting: the week's sorties have not moved" (describe "IN1 (D478) — each figure on its own…") |
| 542.6 …amended, they move | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "amended: the week's sorties are fewer by the formation's aircraft" |
| 542.7 The week's formations: waiting, not moved (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "waiting: the week's formations have not moved" |
| 542.7 …amended, one fewer | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "amended: the week's formations are one fewer" |
| 542.8 A man's sorties in the flying list: taken off a seat, waiting, not moved (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment` | 'waiting: his sorties have not moved' |
| 542.8 …amended, one fewer | `src/ui/insights-published.test.tsx` | `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment` | 'amended: his sole sortie is gone' (a man with no other flying is put on the seat first, so the figure goes from one to none) |
| 542.9 Who is not flying: a man not flying put on a seat, waiting, still listed (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a man not flying put on a seat on published Tuesday: he leaves the list of who is not flying only with the amendment` | 'waiting: he is still listed as not flying' (after 'set-up: someone on the roster is not flying this week') |
| 542.9 …amended, no longer listed | `src/ui/insights-published.test.tsx` | `D478 — a man not flying put on a seat on published Tuesday: he leaves the list of who is not flying only with the amendment` | 'amended: he is no longer listed as not flying' |
| 542.10 Issues by type: a warning hidden, waiting, not moved — counted by the hides the published version went out with (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | 'waiting: the long work day count (by type) has not moved' |
| 542.10 …amended, one fewer | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | 'amended: the long work day count (by type) is one fewer' |
| 542.11 By day — the day's sorties and issues: waiting, not moved (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "waiting: Tuesday's sorties have not moved"; and, beside it, "waiting: Tuesday's formations have not moved" — not proved by a break of its own (the day's three figures are held in one object, which the break moved together) |
| 542.11 …the day's issues, waiting | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | "waiting: Tuesday's issues (by day) have not moved" |
| 542.11 …amended, the day's sorties move | `src/ui/insights-published.test.tsx` | `D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment` | "amended: Tuesday's sorties are fewer by the formation's aircraft"; and, beside it, "amended: Tuesday's formations are one fewer" — not proved by a break of its own |
| 542.11 …amended, the day's issues move | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | "amended: Tuesday's issues (by day) are one fewer" |
| 542.12 Work hours: a man taken off a seat, waiting, not moved (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment` | 'waiting: his work hours have not moved' |
| 542.12 …amended, fewer | `src/ui/insights-published.test.tsx` | `D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment` | 'amended: his sole work activity is gone' (his hours go to none; set-up guards that he had one sortie and hours above none) |
| 542.13 The week's issues: a warning hidden, waiting, not moved (from D478's full row) | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | "waiting: the week's issues have not moved" |
| 542.13 …amended, one fewer | `src/ui/insights-published.test.tsx` | `D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment` | "amended: the week's issues are one fewer" |

Not on the line, in its rulings' full rows: Held above as 542.6–542.13 (D478: every figure of the window follows the rule — sorties, formations, hours, issues by day and by type, who is not flying — and a hidden warning counts by the hides that version went out with, D472), 542.4a–542.4b (D478's reading told to him: the same on Edit Schedule, with the Scheduler Board open and on the pages with no schedule) and 542.5 (D478 as narrowed by D530).
Noted: each of the four `D478 — … move only with the amendment` cases also reads the figure as the window draws it, at baseline, while waiting and after the amendment ('… displayed …'); breaks of the drawing (a tile printing a fixed number, the hours, the not-flying names emptied) each failed at a baseline 'displayed' assertion — the waiting and amended 'displayed' assertions have no break of their own (the computed figures' do).
Noted: the older case cited in 542.1, 542.2 and 542.4a holds the waiting half for every figure but who is not flying, and the amended half for all but who is not flying and the week's issues total (the rescue round's breaks); 542.6–542.13 hold each figure on its own.
Noted: a Logic rule change moves Insights' hours at once on a published day too (D482) — a second exception the line does not name.

#### Line: SC, AVALON and BB standby duties are not flying load unless the line actually flies… [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066]

> - SC, AVALON and BB standby duties are not flying load unless the line actually flies, and SC main counts towards work hours [D516, D1042, D1043, D1044, D1060, D1061, D1064, D1066].

Status: STAYS ON THE PAGE — one reader of the last read: every case in which a standby line actually flies (543.4–543.4d) builds an SC line — an AVALON or a BB line that flies has no case, so counting only a flying SC line would pass. It can leave once a flying AVALON line and a flying BB line each have a proved case.

| Claim | Test file | Test title | Assertion that holds it |
|---|---|---|---|
| 543.1 SC standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'not flying load' (`toEqual([0, 0])`) |
| 543.2 AVALON standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'not flying load' (`toEqual([0, 0])`), the AVALON line beside it |
| 543.3 BB standing by is not flying load | `src/engine/rulesfirst-2-standby.test.ts` | `D516 — BB standing by is not flying load: a seated BB row with nothing typed counts no sortie and no formation` | 'BB standing by is not flying load' |
| 543.4 A standby line with R typed flies: its seated rows count | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | `expect([b.sorties, b.forms]).toEqual([2, 1])` |
| 543.4b …and so does one with B typed | `src/engine/rulesfirst-2-standby.test.ts` | `D1043 D1044 — an SC line with only its B typed flies: both seated rows count, the SPARE included, as one formation` | 'B typed: the line flies — two sorties, one formation' |
| 543.4c A standby row ticked "Flies" by hand counts, that row only | `src/engine/rulesfirst-2-standby.test.ts` | `D1043 — a standby row ticked "Flies" by hand counts, that row only: one sortie, one formation, the unticked MAIN beside it none` | who is counted: 'the ticked row counts, and only it: its man flies once, the unticked MAIN’s man not at all' (`toEqual([['stiff', 1]])`), after set-up 'one sortie, one formation'; a break making one tick fly the whole shift failed at this case's set-up guard 'one sortie, one formation', which checks the same claim (the last read's run) |
| 543.4d With B or R typed every row flies, SPARE rows included | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | `expect([b.sorties, b.forms]).toEqual([2, 1])` (stiff is on a SPARE row) |
| 543.5 SC MAIN counts towards work hours | `src/engine/rulesfirst-2-standby.test.ts` | `SC AM standing by: no sortie, the MAIN\'s hours count, the SPARE\'s none; R typed: both sorties and both on shift from the R` | 'SC main counts towards work hours' |
| 543.6 With tracking on, an SC standby duty that does not fly is not a blue sortie, nor a red one (from D516's full row) | `src/engine/insights-mission-mix.test.ts` | `D516 — with tracking on, an SC standby duty that does not fly adds nothing to his blue count, nor his red` | 'SC standing by: his blue count is his ACM alone'; 'SC standing by: his red count is none' (after 'set-up: his one sortie is the ACM; the standby line does not fly') |
| 543.7 …nor an AVALON one (from D516's full row) | `src/engine/insights-mission-mix.test.ts` | `D516 — with tracking on, an AVALON standby duty that does not fly adds nothing to his blue count, nor his red` | 'AVALON standing by: his blue count is his ACM alone'; 'AVALON standing by: his red count is none' |
| 543.8 …nor a BB one (from D516's full row) | `src/engine/insights-mission-mix.test.ts` | `D516 — with tracking on, a BB standby duty that does not fly adds nothing to his blue count, nor his red` | 'BB standing by: his blue count is his ACM alone'; 'BB standing by: his red count is none' |

Not on the line, in its rulings' full rows: Held above as 543.6–543.8 (D516: a duty is not a blue sortie merely because its wording lacks Red/DS), 543.1 with 543.5 (D516: sortie counts and report-to-debrief work hours kept apart — no sortie, yet the MAIN's hours count) and 543.4–543.4d (D516 as narrowed by D1042: a standby line that flies counts). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D516 does not decide other duties' hours, change earned leave or approve a Blue/Red control, and his concern about adding controls is a design constraint, not approval of an extra saved category.
Noted: a flying standby line also earns OIL by default and gets every ordinary warning (D1042), and the chip's look (D1060, D1064, D1066), are stated on other page lines, which stay.
Noted: what a standby line that actually flies adds to the split bar — a third, grey part — is line 528's open question.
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

Not on the line, in its rulings' full rows: Held above as 558.8, 558.9 (D558: at the existing 820px breakpoint), 558.3, 558.4 (after Highlight, before search), 558.5 (only Insights in these two menus), 558.10–558.12 (the drawer's Week block gone, dates through the schedules' calendar icons), 558.13 (desktop's direct Insights) and 558.14 (the Board's overflow). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D558 keeps schedule controls and data, permissions and Insights' figures as they were (the scope of that build); the picture only illustrates placement, its missing Edit-row Add excluded; it authorises the build and branch previews, not publishing the pictures, final code approval, a physical Safari proof or a merge.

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
| 598.7 …loading an issued version onto the working copy ("Load onto working copy") | `src/ui/mission-role-offer.test.tsx` | `D523 D529 D598 — loading an issued version onto the working copy that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` | 'loading an issued version leaving several formations needing answers: no question opens by itself' |
| 598.8 Pressing another formation's Choose opens a second question beside the first | `src/ui/mission-role-interim-fixes.test.tsx` | `W9 — with one formation’s question open, another formation’s Remarks still offers Choose / Change, and pressing it opens a SECOND question beside the first (D598)` | 'both questions, each for its own formation' |
| 598.9 (D599) On Edit Schedule's week, moving to another day does not end it (= 537.11) | `e2e/insights.spec.ts` | `D599 on Edit Schedule's week an open blue/red question waits on its day while the week moves to another day and back` | 'the question waited on its day' |
| 598.10 (D599) On the Board, moving to another day ends it (= 537.10) | `src/ui/mission-role-interim-fixes.test.tsx` | `D535 D599 — on the Scheduler Board, moving to another day ends an open question, and coming back does not bring it back` | 'back on its day, the question has not come back' |
| 598.10 …in the browser, phone and desktop (= 537.10) | `e2e/insights.spec.ts` | `D535 D599 on the Scheduler Board moving to another day and back ends an open blue/red question` | 'the question ended with the day move' |

Not on the line, in its rulings' full rows: Held above as 598.7, and under line 538 as 538.5 (D598, unchanged from D529: one gesture leaving several formations needing answers asks none by itself, each reached by its button — each Remarks 'offers its button'), 598.4–598.6 (the agent's reading: each question ends by its own rules) and, under line 537, 537.1–537.5, 537.7–537.9 and 537.c (D599: D535's other endings hold on Edit Schedule's week too — Blue, Red, Later, its own wording, another week, version or sign-in, and the formation gone by a day template replacing it; the delete of its last line, 537.6, is on the Scheduler Board, the one place a line is removed). Not something a test can hold — the limits of what he approved at the time, kept in the full row: D598 sets no cap on how many questions stand (the agent's reading; two standing are held, 598.1, 598.8).
Noted: the only gestures the app's one-gesture check watches each change one formation; the wave template is the real gesture that makes several at once, and it asks for none by design.
Noted: the guard in the offer code ("several changed: ask none") cannot be reached by any gesture today, so the rule is held route by route, for these seven routes.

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
