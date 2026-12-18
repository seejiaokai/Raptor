# Break log — group G1 (copy s1: D:/raptor-work/a279/s1/raptor-port)

Method: each break applied by a small script that replaces ONE exact string (must occur once) and keeps a backup; then the
named test run with `npx vitest run <file> -t "<title part>"`; then the backup copied back and the test run again.
Paths below are under `raptor-port/`. "BASELINE" = the named test on the untouched copy (count shown).

### 528.1 — tracking on, all answered → bar drawn split
- First attempt (too wide): `src/ui/insights-html.ts:26` `split=I.tracking && mix && !mix.unresolved` → `split=false && I.tracking && mix && !mix.unresolved`. Failed at `insights-mix.test.tsx:34:132` — `expected 'Ranger4' to contain '2'` (the counts vanish with the split) — a different assertion on the same line, so re-broken narrower:
- Change: `src/ui/insights-html.ts:27` ``const bar=split?`<span class="mix-segments"`` → ``const bar=false?`<span class="mix-segments"`` (the counts still drawn, only the bar plain)
- Test: `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15 four seats split two/two…" · `expect(r.querySelector('.mix-segments')).not.toBeNull()` (34)
- Result 1: passed, 1 test (2 skipped)
- Result 2: FAILED at `insights-mix.test.tsx:34:192` — expected null not to be null (the `.mix-segments` assertion)
- Result 3: passed, 1 test

### 528.3 — a mixed bar draws both coloured parts (exploratory: confirms NOT HELD)
- Change: `src/ui/insights-html.ts:27` removed `<span class="mix-red" style="width:${mix.red/f.n*100}%"></span>`
- Test: the whole `src/ui/insights-mix.test.tsx` (`-t "MIX"`)
- Result 2: PASSED, 3 tests — no test notices the red part missing. Restored.

### 528.2 — the engine counts each person's blue / red split
- Change: `src/engine/insights.ts:69` `...(tracking?{roleMix:mixes[id]}:{})` → `...(tracking?{}:{})`
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a person in both seats counts twice; a crew-empty aircraft still counts as a sortie" · (30) `toMatchObject({ n: 3, roleMix: { blue: 2, red: 1, unresolved: 0 } })`
- Result 1: passed, 1 test (3 skipped)
- Result 2: FAILED at `insights-mission-mix.test.ts:30:60` — expected { id: 'ignite', n: 3 } to match { n: 3, roleMix: {…} }
- Result 3: passed, 1 test

### 528.4 — mission DS is automatic red
- Change: `src/engine/mission-role.ts:92` `if (['DS', 'RED', 'RED AIR'].includes(mission))` → `if (['RED', 'RED AIR'].includes(mission))`
- Test: `src/engine/mission-role.test.ts` · "D518 D525 D531 — pinned context v1, cue without guessing > DS is exact automatic Red, even with a contrary stored answer" · (8) `toMatchObject({ role: 'red', conditional: false })`
- Result 1: passed, 1 test (20 skipped)
- Result 2: FAILED at `mission-role.test.ts:8:100` — received context `[1,"DS",[]]`, not role red / conditional false
- Result 3: passed, 1 test

### 528.5 — mission RED is automatic red
- Change: same line → `if (['DS', 'RED AIR'].includes(mission))`
- Test: same it.each, case "RED is exact automatic Red…" (8)
- Result 1: passed, 1 test · Result 2: FAILED at `mission-role.test.ts:8:100` (context `[1,"RED",[]]`) · Result 3: passed, 1 test

### 528.6 — mission RED AIR is automatic red
- Change: same line → `if (['DS', 'RED'].includes(mission))`
- Test: same it.each, case "RED AIR is exact automatic Red…" (8)
- Result 1: passed, 1 test · Result 2: FAILED at `mission-role.test.ts:8:100` (context `[1,"RED AIR",[]]`) · Result 3: passed, 1 test

### 528.7 — any other mission with no cue counts blue
- Change: `src/engine/mission-role.ts:94` `if (!conditional) return { context, role: 'blue', conditional: false }` → `role: 'red'`
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a person in both seats counts twice…" · (30)
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mission-mix.test.ts:30:60` (roleMix not blue 2) · Result 3: passed, 1 test

### 528.8 — a conditional formation answered Red counts red in Insights
- Change: `src/engine/insights.ts:58` `mix[role||'unresolved']++;` → `mix[(role==='red'&&source?.conditional?'blue':role)||'unresolved']++;`
- Test: `src/state/mission-roles.test.ts` · "published A and pending B have independent immediate answers, preserved through AL and withdrawal" · `expect(crewMix().red).toBeGreaterThan(0)` (95)
- Result 1: passed, 1 test (19 skipped) · Result 2: FAILED at `mission-roles.test.ts:95:25` — expected 0 to be greater than 0 · Result 3: passed, 1 test

### 528.9 — a conditional formation answered Blue counts blue in Insights
- Change: same line → `mix[(role==='blue'&&source?.conditional?'red':role)||'unresolved']++;`
- Test: same test · `expect(crewMix().blue).toBeGreaterThan(0)` (98)
- Result 1: passed, 1 test · Result 2: FAILED at `mission-roles.test.ts:98:26` — expected 0 to be greater than 0 · Result 3: passed, 1 test

### 528.10 — any unanswered role → no split
- Change: `src/ui/insights-html.ts:26` `split=I.tracking && mix && !mix.unresolved` → `split=I.tracking && mix`
- Test: `src/ui/insights-mix.test.tsx` · "MIX4 MIX14 MIX15…" · `expect(html().querySelector('.mix-segments')).toBeNull()` (36)
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mix.test.tsx:36:49` — expected the `.mix-segments` span to be null · Result 3: passed, 1 test

### 528.11 — the unanswered person keeps the plain total bar
- Change: `src/ui/insights-html.ts:27` `<span class="fill" style="width:${f.n/maxN*100}%"></span>` → `<span class="plain" …>`
- Test: `src/ui/insights-mix.test.tsx` · "MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total" · `expect(row.querySelector('.fill')).not.toBeNull()` (44)
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mix.test.tsx:44:42` — expected null not to be null · Result 3: passed, 1 test

### 538.1 — ANY one unanswered role → no split (two breaks)
- Break A: `src/ui/insights-html.ts:26` `!mix.unresolved` → `mix.unresolved<3` (two unanswered still split). Test "MIX4 MIX14…" (36). Result 1 passed, 1 test · Result 2 FAILED at `insights-mix.test.tsx:36:49` · Result 3 passed.
- Break B: same → `mix.unresolved<2` (exactly one unanswered splits). "MIX4 MIX14…" PASSED with it (its man has two unanswered seats). "MIX15 D512/D523 unsupported…" FAILED at `insights-mix.test.tsx:44:42` — the `.fill` assertion (the one-unanswered man lost his plain bar), not the `.mix-segments` one on the same line. Result 3 passed. So the one-unanswered case is held by (44) `.fill`, and (36) holds only "two or more".

### 538.4 — no colour guessed for an unanswered sortie
- Change: `src/engine/insights.ts:58` `mix[role||'unresolved']++;` → `mix[role||'blue']++;`
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a conditional role affects the whole formation; cancelled aircraft cue context but never count" · (37) `toMatchObject({ n: 1, roleMix: { blue: 0, red: 0, unresolved: 1 } })`
- Result 1: passed, 1 test (3 skipped) · Result 2: FAILED at `insights-mission-mix.test.ts:37:91` · Result 3: passed, 1 test

### 538.3 — once chosen, the bar splits (exploratory: confirms NOT HELD)
- Change: `src/engine/insights.ts:58` `mix[role||'unresolved']++;` → `mix[role||'unresolved']++;if(role&&source?.conditional)mix.unresolved++;` (an answered role still holds the split back)
- Run: all of `src/engine/insights*`, `src/ui/insights*`, `src/state/mission-role*`, `src/ui/mission-role*`, `msq-b5-role-undo`, `msq-k4-mission-role` — PASSED, 12 files, 107 tests. Restored.

### 538.5 — one gesture never opens several questions (exploratory: confirms NOT HELD)
- Change: `src/ui/mission-role-offer.ts` (the structural-click handler) `if(changedIdentities===1&&changed.length===1){const t=changed[0]!,field=remarksFor(t);if(field)show(t,true,field)}` → `for(const t of changed){const field=remarksFor(t);if(field)show(t,true,field)}`
- Run: `src/ui/mission-role*`, `src/state/mission-role*`, `src/ui/insights*` (every test file that counts `.mission-role-question`) — PASSED, 8 files, 84 tests. Restored.

### 529.1 — the Logic switch, pressed while editing, turns tracking On
- Change: `src/ui/LogicPage.tsx:362` `setMissionTracking(m.checked)` → `setMissionTracking(false)`
- Test: `src/ui/mission-role-offer.test.tsx` · "MIX1 the actual Logic edit switch changes its durable setting" · `expect(missionTracking()).toBe(true)` (111)
- Result 1: passed, 1 test (24 skipped) · Result 2: FAILED at `mission-role-offer.test.tsx:111:206` — expected false to be true · Result 3: passed, 1 test

### 529.2 — the switch turns tracking Off (exploratory: confirms NOT HELD)
- Change: same line → `setMissionTracking(true)` (the switch can never turn it off)
- Run: `mission-role-offer.test.tsx`, `logic.test.tsx`, `logicdoors.test.tsx`, `mission-roles.test.ts` — PASSED, 100 tests. Restored.

### 529.4 — Off at first setup (no stored value)
- Change: `src/engine/insights-config.ts:9` `const next = !!value && value.trackBlueRedSorties === true` → `const next = value == null ? true : value.trackBlueRedSorties === true`
- Test: `src/state/mission-roles.test.ts` · "tracking defaults Off on absent/malformed records and toggles through real settings Undo" · `store.set('insights',null); insightsLoad(); expect(missionTracking()).toBe(false)` (65)
- Result 1: passed, 1 test (19 skipped) · Result 2: FAILED at `mission-roles.test.ts:65:73` — expected true to be false · Result 3: passed, 1 test

### 529.5 — on or off per squadron (two exploratory breaks: confirm NOT HELD by behaviour)
- Break A: `src/storage/keyowner.ts` — `'insights'` moved from the squadron settings list to the shared (community) list, so one switch serves every squadron. Run: `msq-b5-role-undo`, `msq-k4-mission-role`, `unit-setting-guard`, `keyowner.test`, `mission-roles.test`, `insights-mix.test` — 1 failed / 39 passed: only `unit-setting-guard.test.ts` "every file that reads or writes a unit setting by its plain name is allowed here, and every allowance is used" (its list of allowed files no longer matches — a bookkeeping scan of source text, not a two-squadron behaviour). Restored.
- Break B: `src/state/people-settings-commit.ts:130` — `insightsLoad` removed from the loaders re-run on a squadron switch (149 would show 142's switch). Run: `src/state/msq*`, `unit-setting-guard`, `keyowner.test`, `src/state/mission-role*`, `src/ui/insights*`, `src/ui/mission-role*` — 1 failed / 219 passed: only `mission-roles.test.ts:68:43` (Undo of the switch no longer re-reads it — the Undo path, not a squadron switch). No two-squadron test noticed. Restored.

### 529.6 — tracking never changes work hours
- Change: `src/engine/insights.ts:63` `wm[id]=(wm[id]||0)+w.span;` → `wm[id]=(wm[id]||0)+w.span+(tracking?1:0);`
- Test: `src/engine/insights-mission-mix.test.ts` · "… > SC/AVALON/BB remain outside flying load and tracking changes no work-hours total" · `expect(on.hours).toEqual(off.hours)` (47)
- Result 1: passed, 1 test (3 skipped) · Result 2: FAILED at `insights-mission-mix.test.ts:47:22` — the 43 hours rows differ · Result 3: passed, 1 test

### 529.7 — tracking never changes a person's total
- Change: `src/engine/insights.ts:57` `if(id){fc[id]=(fc[id]||0)+1;` → `if(id){fc[id]=(fc[id]||0)+(tracking?2:1);`
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a person in both seats counts twice…" · (30) `n: 3`
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mission-mix.test.ts:30:60` — received n: 6 · Result 3: passed, 1 test

### 529.8 (key part) — tracking Off → no Blue/Red key
- Change: `src/ui/insights-html.ts:23` ``if(I.tracking) h+=`<div class="insights-legend">`` → ``if(true) h+=`<div class="insights-legend">``
- Test: `src/ui/insights-mix.test.tsx` · "MIX15 D512/D523 unsupported labels…" · `expect(html().querySelector('.insights-legend')).toBeNull()` (45)
- Result 1: passed, 1 test (2 skipped) · Result 2: FAILED at `insights-mix.test.tsx:45:78` · Result 3: passed, 1 test

### 530.1 — twelve at first (two breaks)
- Break A: `src/ui/insights-html.ts:24` `I.flyers.slice(0, INSIGHTS_ALL ? I.flyers.length : 12)` → `… : 11)`. Test `src/ui/insights-mix.test.tsx` · "MIX15 D512/D513/D516/D523 initial twelve/all/reset and 0/12/13/many use the actual shared renderer" · (27) `toHaveLength(Math.min(12,n))`. Result 1 passed, 1 test (2 skipped) · Result 2 FAILED at `insights-mix.test.tsx:27:128` — expected length 12, got 11 · Result 3 passed.
- Break B: same → `… : 13)`. Result 2 FAILED at `insights-mix.test.tsx:27:128` — expected 12, got 13 · Result 3 passed.

### 530.2 — Show all only when more than twelve (two breaks)
- Break A: `src/ui/insights-html.ts:30` `if (I.flyers.length > 12) h +=` → `>= 12`. Same test · (27) `expect(!!el.querySelector('[data-insights-all]')).toBe(n>12)`. Result 2 FAILED at `insights-mix.test.tsx:27:207` — expected true to be false · Result 3 passed.
- Break B: same → `> 13`. Result 2 FAILED at `insights-mix.test.tsx:27:207` — expected false to be true · Result 3 passed.

### 530.3 — Show all lists everyone
- Change: `src/ui/insights-html.ts:24` `INSIGHTS_ALL ? I.flyers.length : 12` → `INSIGHTS_ALL ? Math.min(I.flyers.length, 12) : 12`
- Test: same · (27) `setInsightsAll(true);expect(html().querySelectorAll('.mission-mix-row')).toHaveLength(n)`
- Result 1: passed · Result 2: FAILED at `insights-mix.test.tsx:27:291` — expected 13, got 12 · Result 3: passed

### 530.6 / 530.7 — order (exploratory: confirms NOT HELD)
- Change: `src/engine/insights.ts:69` the flyers' sort `b.n-a.n||flyerName(a.id).localeCompare(flyerName(b.id))` → `a.n-b.n||flyerName(b.id).localeCompare(flyerName(a.id))` (fewest first, callsigns reversed)
- Run: `src/engine/insights*`, `src/ui/insights*`, `src/state/mission-role*`, `src/ui/mission-role*`, `src/ui/odds.test.tsx` — PASSED, 11 files, 116 tests. Restored.

### 531.1 — a cue puts every aircraft of the formation on the question
- Change: `src/engine/insights.ts:58` `mix[role||'unresolved']++;` → `mix[(f.aircraft.indexOf(a)>0?'blue':role)||'unresolved']++;` (aircraft after the first ignore the formation)
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a conditional role affects the whole formation; cancelled aircraft cue context but never count" · (37)
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mission-mix.test.ts:37:91` — for 'bane' · Result 3: passed, 1 test

### 531.2 — an ANSWER categorises every aircraft (exploratory: confirms NOT HELD)
- Change: same line → `mix[(f.aircraft.indexOf(a)>0&&role?'blue':role)||'unresolved']++;` (only an answered formation's later aircraft go astray)
- Run: `src/engine/insights*`, `src/ui/insights*`, `src/state/mission-role*`, `src/ui/mission-role*`, `msq-b5`, `msq-k4` — PASSED, 12 files, 107 tests. Restored.

### 531.3 — both cockpit seats take the formation's side
- First attempt: `if(tracking){…` → `if(tracking&&id===a.p){…` — the test PASSED, because its one aircraft has the SAME man in both seats (`a('ignite','ignite')`), so `id===a.p` is true for the back seat too. Not a valid break; re-broken by seat position:
- Change: `src/engine/insights.ts:57-58` `[a.p,a.w].forEach((id:any)=>{if(id){fc[id]=(fc[id]||0)+1;` + newline + `        if(tracking){` → `[a.p,a.w].forEach((id:any,si:number)=>{…` + `        if(tracking&&si===0){` (the back seat is left out of the split)
- Test: `src/engine/insights-mission-mix.test.ts` · "… > a person in both seats counts twice…" · (30) `roleMix: { blue: 2 … }`
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mission-mix.test.ts:30:60` · Result 3: passed, 1 test
- Note: the test's two seats hold the same man, so it proves "the back seat is counted", not "two different men in one aircraft both take the side".

### 531.4 — a cancelled aircraft is not categorised
- Change: `src/engine/insights.ts:57` `f.aircraft.forEach((a:any)=>{if(a.cx)return;sorties++` → `f.aircraft.forEach((a:any)=>{sorties++` (also puts the cancelled aircraft into the sortie count — the narrowest available, since the count and the split share one loop)
- Test: same file · "… a conditional role affects the whole formation; cancelled aircraft…" · `expect(got.sorties).toBe(2)` (36)
- Result 1: passed, 1 test · Result 2: FAILED at `insights-mission-mix.test.ts:36:25` — expected 3 to be 2 · Result 3: passed, 1 test

## Re-proved D558 (all in `src/ui/schedule-insights-menu.test.tsx` unless named; each run: Result 1 passed, 1 test, 13 skipped; Result 3 passed, 1 test, 13 skipped)

### 558.1 — View-only Sched has the phone ⋯ button
- Change: `src/ui/Shell.tsx:553` `<ScheduleInsightsMenu page="viewsched" id="viewSched" />` → `{null}`
- Test: "viewsched: More after Highlight, only Insights, toggle/Escape and modal focus return" · (45)
- Result 2: FAILED at `:45:98` — expected undefined to be true

### 558.2 — Edit Schedule has the ⋯ button
- Change: `src/ui/Shell.tsx:632` `<ScheduleInsightsMenu page="editsched" id="editSched" />` → `{null}`
- Test: "editsched: More after Highlight…" · (45)
- Result 2: FAILED at `:45:98` — expected undefined to be true

### 558.3 — the button sits right after Highlight
- Change: `src/ui/Shell.tsx:553` → `<span className="break-between" /><ScheduleInsightsMenu page="viewsched" id="viewSched" />`
- Test: "viewsched: More after Highlight…" · (45)
- Result 2: FAILED at `:45:98` — expected false to be true

### 558.5 — the menu holds only Insights
- Change: `src/ui/ScheduleInsightsMenu.tsx:76` after `>Insights</button>` added `<button type="button" className="schedule-moreitem" role="menuitem">Extra</button>`
- Test: "viewsched: More after Highlight…" · (48) `toHaveLength(1)`
- Result 2: FAILED at `:48:72` — expected length 1, got 2

### 558.6 — the item's word is "Insights" (two breaks)
- Break A: `src/ui/ScheduleInsightsMenu.tsx:76` `>Insights</button>` → `>Insight</button>`. Test (49). Result 2: FAILED at `:49:50` — expected 'Insight' to be 'Insights'.
- Break B: → `></button>` (no word). Result 2: FAILED at `:49:50` — expected '' to be 'Insights'.

### 558.7 — pressing Insights opens the window
- Change: `src/ui/ScheduleInsightsMenu.tsx:65` `setOpened(null); setInsights(true); notify()` → `setOpened(null); notify()`
- Test: "viewsched: More after Highlight…" · (56) `expect($('#insightModal')?.hasAttribute('hidden')).toBe(false)`
- Result 2: FAILED at `:56:96` — expected true to be false

### 558.8 — no ⋯ above 820
- Change: `src/ui/ScheduleInsightsMenu.tsx:60` `if(!phone)return null` → `if(false)return null`
- Test: "desktop crossing clears the menu; returning phone does not resurrect" · (89) `expect($('#viewSchedMore')).toBeNull()`
- Result 2: FAILED at `:89:31` — expected the button to be null

### 558.10 — no Week shortcuts in the drawer
- Change: `src/ui/Drawer.tsx:102` the D558 comment line → `<a id="drawerInsights" role="button">Insights</a>`
- Test: "drawer Week shortcuts disappear while account, role, logout and calendar remain" · (63)
- Result 2: FAILED at `:63:111` — expected `<a id="drawerInsights">` to be null

### 558.11 — no Week heading in the drawer
- Change: same line → `<h4>Week</h4>`
- Test: same · (64) `toEqual(['Menu','Account'])`
- Result 2: FAILED at `:64:74` — received ['Menu','Week','Account']

### 558.12 — dates still through the calendar icon
- First attempt refused by the script: the onClick string occurs 4 times in Shell.tsx; re-anchored with its button line.
- Change: `src/ui/Shell.tsx:529-530` (View-only Sched's phone calendar button) `onClick={() => { setWeekCal('view'); notify() }}` → `onClick={() => { notify() }}`
- Test: same drawer test · (67) `expect($('#weekCal')?.hasAttribute('hidden')).toBe(false)`
- Result 2: FAILED at `:67:49` — expected true to be false
- Note: only View-only Sched's calendar icon is held by a unit test; Edit Schedule's by the browser test MENU07 only.

### 558.14 — the Board's overflow still offers Insights
- Change: `src/ui/SchedBoard.tsx:672` `onClick={e=>{morePick(e);setInsights(true);notify()}}` → `onClick={e=>{morePick(e);notify()}}`
- Test: `src/ui/mission-role-offer.test.tsx` · "MIX16 both real Board entry callbacks open the shared modal and close preserves the Board" · (115)
- Result 1: passed, 1 test (24 skipped) · Result 2: FAILED at `:115:144` — expected null not to be null · Result 3: passed

## Final restore check
`cd /d/raptor-work/a279/s1 && tar -df ../base.tar 2>&1 | grep -v node_modules | head` prints only metadata lines ("raptor-port: Mode differs", "…/launch.json: Mode differs / Uid differs / Gid differs" …) — the same lines it printed BEFORE my first break (a property of how the copy was extracted on Windows). Counting content lines: `grep -c -E "Contents differ|Size differs|Warning|No such"` → 0. No `*.orig` left under src. My helper scripts outside `raptor-port/` were deleted; `run.txt` remains (named by the brief).
