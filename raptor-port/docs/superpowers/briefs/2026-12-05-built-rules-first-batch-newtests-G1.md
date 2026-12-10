# Proof log, group G1 (copy s1), chat A279, 5 Dec 26

Each entry: one break of an app file, the one case run alone (-t), before / broken / after; the file restored byte for byte after each (restored: true). Run by a script (driver.mjs) that applies exactly one replacement at a time.

(UPDATED by the follow-ups at the end: lines 77, 79 and 82 are now each proved by a break of their own; line 69 stays a precondition; 558.1's two pages share one line of the app.) Not separately broken at first: in the 529.5 case (msq-b5-role-undo.test.ts) the assertions at lines 69 (142 On splits — a precondition), 77 (149 turned On now counts), 79 (back on 142 still On) and 82 (142 Off leaves 149 On) — the two proving breaks (one shared switch; switch not re-read) both fail first at line 71; line 75 (149's Insights no split) has its own break. 558.1 "no glyph" was run on View-only Sched only; Edit Schedule draws the same button from the same source line, its wrong-glyph break run.

Whole files after the cases: insights-mix 11 passed (4.5 s); mission-role-offer 28 passed (53.7 s); insights-mission-mix 5 passed (1.3 s); msq-b5-role-undo 2 passed (7.4 s); schedule-insights-menu 17 passed (22.9 s). Before-times not measured.

### 528.3 blue part (share too small)
- break: src/ui/insights-html.ts:27  `<span class="mix-blue" style="width:${mix.blue/f.n*100}%">` → `<span class="mix-blue" style="width:${mix.blue/f.n*50}%">`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the blue part is drawn, half his bar: expected '25%' to be '50%' // Object.is equality; at src/ui/insights-mix.test.tsx:55:130; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 528.3 red part (not drawn)
- break: src/ui/insights-html.ts:27  `<span class="mix-red" style="width:${mix.red/f.n*100}%"></span>` → ``
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the red part is drawn, half his bar: expected undefined to be '50%' // Object.is equality; at src/ui/insights-mix.test.tsx:56:128; - Expected: | "50%" |  | + Received: | undefined |  |  ❯ src/ui/insights-mix.test.tsx:56:128 |      54|   /* one ACM (blue) and one RED: half and half */
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 528.3 blue count (too many)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-blue">${mix.blue}</span>` → `<span class="mix-count-blue">${mix.blue+1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: his blue count is shown: expected '2' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:57:87; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 528.3 blue count (too few)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-blue">${mix.blue}</span>` → `<span class="mix-count-blue">${mix.blue-1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: his blue count is shown: expected '0' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:57:87; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 528.3 red count (too many)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-red">${mix.red}</span>` → `<span class="mix-count-red">${mix.red+1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: his red count is shown: expected '2' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:58:85; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 528.3 red count (too few)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-red">${mix.red}</span>` → `<span class="mix-count-red">${mix.red-1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: his red count is shown: expected '0' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:58:85; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 529.8 bar (tracking read as On: the bar splits)
- break: src/engine/insights.ts:22  `const tracking=HOOKS.missionRoleEnabled(),` → `const tracking=true,`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: his bar is the plain fill: expected null not to be null; at src/ui/insights-mix.test.tsx:65:70; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 529.8 bar (a coloured part beside the plain fill)
- break: src/ui/insights-html.ts:27  `:`<span class="fill" style="width:${f.n/maxN*100}%"></span>`` → `:`<span class="fill" style="width:${f.n/maxN*100}%"></span><span class="mix-red"></span>``
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: no coloured part and no blue/red count with tracking Off: expected <span class="mix-red"></span> to have a length of +0 but got 1; at src/ui/insights-mix.test.tsx:66:171; - Expected | + Received |  | - 0 | + 1 |  |  ❯ src/ui/insights-mix.test.tsx:66:171 |      64|   const row=loadRows(html()).find(r=>r.querySelector('.nm')?.textConte…
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 538.3 split (an answered role still holds back the split)
- break: src/engine/insights.ts:54  `return {id,answer:readRole(CURWEEK,date,f.rid,context)};` → `return null;`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: answered: his bar splits: expected null not to be null; at src/ui/insights-mix.test.tsx:75:79; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 538.3 blue count (the answer counted blue)
- break: src/engine/insights.ts:58  `mix[role||'unresolved']++;` → `mix[(source?.conditional&&role?'blue':role)||'unresolved']++;`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: answered: blue count 1 (the plain ACM): expected '2' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:76:104; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 538.3 red count (too many)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-red">${mix.red}</span>` → `<span class="mix-count-red">${mix.red+1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: answered: red count 1 (the formation answered Red): expected '2' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:77:115; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 538.3 red count (too few)
- break: src/ui/insights-html.ts:28  `<span class="mix-count-red">${mix.red}</span>` → `<span class="mix-count-red">${mix.red-1}</span>`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: answered: red count 1 (the formation answered Red): expected '0' to be '1' // Object.is equality; at src/ui/insights-mix.test.tsx:77:115; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 538.3 engine figures (a stray part in the engine's split)
- break: src/engine/insights.ts:58  `if(tracking){const mix=mixes[id]||(mixes[id]={blue:0,red:0,unresolved:0,standby:0});mix[role||'unresolved']++;}` → `if(tracking){const mix=mixes[id]||(mixes[id]={blue:0,red:0,unresolved:0,standby:0,extra:1});mix[role||'unresolved']++;}`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the engine counts the answer at once, nothing unresolved: expected { blue: 1, red: 1, …(3) } to deeply equal { blue: 1, red: 1, …(2) }; at src/ui/insights-mix.test.tsx:80:129; - Expected | + Received |  |   { |     "blue": 1, | +   "extra": 1, |     "red": 1, |     "standby": 0,
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 530.5 word (wrong word)
- break: src/ui/insights-html.ts:30  ``Show all ${I.flyers.length} ↓`` → ``Show every ${I.flyers.length} ↓``
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the Show all word, with the number of flyers: expected 'Show every 13 ↓' to be 'Show all 13 ↓' // Object.is equality; at src/ui/insights-mix.test.tsx:84:115; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 530.5 word (no word)
- break: src/ui/insights-html.ts:30  ``Show all ${I.flyers.length} ↓`` → ``${I.flyers.length} ↓``
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the Show all word, with the number of flyers: expected '13 ↓' to be 'Show all 13 ↓' // Object.is equality; at src/ui/insights-mix.test.tsx:84:115; 
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 530.6 order (fewest first)
- break: src/engine/insights.ts:69  `.sort((a:any,b:any)=>b.n-a.n||flyerName(a.id)` → `.sort((a:any,b:any)=>a.n-b.n||flyerName(a.id)`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: most sorties first: expected [ '1', '2', '2', '3' ] to deeply equal [ '3', '2', '2', '1' ]; at src/ui/insights-mix.test.tsx:92:80; - Expected | + Received |  |   [ | -   "3", | +   "1", |     "2", |     "2",
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 530.7 ties (callsigns reversed)
- break: src/engine/insights.ts:69  `b.n-a.n||flyerName(a.id).localeCompare(flyerName(b.id))` → `b.n-a.n||flyerName(b.id).localeCompare(flyerName(a.id))`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the tie at 2 ordered by callsign, Ace before Drifter: expected [ 'Ranger', 'Drifter', 'Ace', 'Saber' ] to deeply equal [ 'Ranger', 'Ace', 'Drifter', 'Saber' ]; at src/ui/insights-mix.test.tsx:93:115; - Expected | + Received |  |   [ |     "Ranger", | -   "Ace", |     "Drifter", | +   "Ace",
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 530.8 (the roster joins the flying list)
- break: src/engine/insights.ts:69  `Object.keys(fc).map((id:any)=>({id,n:fc[id],` → `[...new Set([...Object.keys(fc),...ROSTER.filter((id:any)=>PEOPLE[id])])].map((id:any)=>({id,n:fc[id]||0,`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: only the three who fly are listed: expected [ 'Drifter', 'Ranger', 'Saber', …(9) ] to deeply equal [ 'Drifter', 'Ranger', 'Saber' ]; at src/ui/insights-mix.test.tsx:99:53; - Expected | + Received |  |   [ |     "Drifter", |     "Ranger", |     "Saber", | +   "Ace",
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### twelve, tracking Off (too many)
- break: src/ui/insights-html.ts:24  `I.flyers.slice(0, INSIGHTS_ALL ? I.flyers.length : 12)` → `I.flyers.slice(0, INSIGHTS_ALL ? I.flyers.length : (I.tracking ? 12 : 13))`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: twelve plain bars at first: expected [ <div class="ibar">…(3)</div>, …(12) ] to have a length of 12 but got 13; at src/ui/insights-mix.test.tsx:104:53; - Expected | + Received |  | - 12 | + 13 |  |  ❯ src/ui/insights-mix.test.tsx:104:53 |     102|   setMissionTracking(false);flyers(13);setInsightsAll(false)
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### twelve, tracking Off (too few)
- break: src/ui/insights-html.ts:24  `I.flyers.slice(0, INSIGHTS_ALL ? I.flyers.length : 12)` → `I.flyers.slice(0, INSIGHTS_ALL ? I.flyers.length : (I.tracking ? 12 : 11))`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: twelve plain bars at first: expected [ <div class="ibar">…(3)</div>, …(10) ] to have a length of 12 but got 11; at src/ui/insights-mix.test.tsx:104:53; - Expected | + Received |  | - 12 | + 11 |  |  ❯ src/ui/insights-mix.test.tsx:104:53 |     102|   setMissionTracking(false);flyers(13);setInsightsAll(false)
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### twelve, tracking Off (no Show all)
- break: src/ui/insights-html.ts:30  `if (I.flyers.length > 12) h +=` → `if (I.tracking && I.flyers.length > 12) h +=`
- result 1: exit 0, Tests  1 passed | 9 skipped (10)
- result 2: exit 1, Tests  1 failed | 9 skipped (10); AssertionError: the Show all control is there: expected  to have a length of 1 but got +0; at src/ui/insights-mix.test.tsx:105:86; - Expected | + Received |  | - 1 | + 0 |  |  ❯ src/ui/insights-mix.test.tsx:105:86 |     103|   const el=html()
- result 3: exit 0, Tests  1 passed | 9 skipped (10)
- restored: true

### 529.2 (the switch cannot turn Off)
- break: src/ui/LogicPage.tsx:362  `setMissionTracking(m.checked)` → `setMissionTracking(m.checked || missionTracking())`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: tracking reads Off: expected true to be false // Object.is equality; at src/ui/mission-role-offer.test.tsx:186:50; - Expected | + Received |  | - false | + true |  |  ❯ src/ui/mission-role-offer.test.tsx:186:50 |     184| it('D521 D524 — the Logic switch, pressed again while editing, turns b…
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.2 stored row (the stored row does not read Off)
- break: src/engine/insights-config.ts:14  `store.set('insights', { trackBlueRedSorties: !!on })` → `store.set('insights', on ? { trackBlueRedSorties: true } : { trackBlueRedSorties: 'off' })`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: the stored setting is Off: expected { trackBlueRedSorties: 'off' } to deeply equal { trackBlueRedSorties: false }; at src/ui/mission-role-offer.test.tsx:189:66; - Expected | + Received |  |   { | -   "trackBlueRedSorties": false, | +   "trackBlueRedSorties": "off", |   } | 
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.3 row name (wrong word)
- break: src/ui/logic-html.ts:77  `{ name: 'Track Blue and Red sorties',` → `{ name: 'Track blue/red sorties',`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: the name on its row: expected 'Track blue/red sorties' to be 'Track Blue and Red sorties' // Object.is equality; at src/ui/mission-role-offer.test.tsx:196:91; 
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.3 row name (no word)
- break: src/ui/logic-html.ts:77  `{ name: 'Track Blue and Red sorties',` → `{ name: '',`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: the name on its row: expected '' to be 'Track Blue and Red sorties' // Object.is equality; at src/ui/mission-role-offer.test.tsx:196:91; - Expected | + Received |  | - Track Blue and Red sorties |  |  ❯ src/ui/mission-role-offer.test.tsx:196:91 |     194|   await act(async()=>{setPage('logic');notify()});await settle() |     195|   const sw=q('#lgMissionMix')
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.3 spoken name (wrong word)
- break: src/ui/LogicPage.tsx:110  `aria-disabled="true" aria-label="${esc(s.name)}">` → `aria-disabled="true" aria-label="Track blue/red sorties">`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: the spoken name of the switch: expected 'Track blue/red sorties' to be 'Track Blue and Red sorties' // Object.is equality; at src/ui/mission-role-offer.test.tsx:197:73; 
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.3 spoken name (no word)
- break: src/ui/LogicPage.tsx:110  `aria-disabled="true" aria-label="${esc(s.name)}">` → `aria-disabled="true">`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: the spoken name of the switch: expected null to be 'Track Blue and Red sorties' // Object.is equality; at src/ui/mission-role-offer.test.tsx:197:73; - Expected: | "Track Blue and Red sorties" |  | + Received: | null |  |  ❯ src/ui/mission-role-offer.test.tsx:197:73 |     195|   const sw=q('#lgMissionMix')
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 531.2 (the answer reaches only the cued aircraft)
- break: src/engine/insights.ts:58  `mix[role||'unresolved']++;` → `mix[(f.aircraft.indexOf(a)>0&&role?'blue':role)||'unresolved']++;`
- result 1: exit 0, Tests  1 passed | 10 skipped (11)
- result 2: exit 1, Tests  1 failed | 10 skipped (11); AssertionError: aircraft 2 (no cue), front seat: red: expected { blue: 1, red: +0, …(2) } to deeply equal { blue: +0, red: 1, …(2) }; at src/ui/insights-mix.test.tsx:116:58; - Expected | + Received |  |   { | -   "blue": 0, | -   "red": 1, | +   "blue": 1, | +   "red": 0,
- result 3: exit 0, Tests  1 passed | 10 skipped (11)
- restored: true

### 531.2 (the answer reaches the front seats only)
- break: src/engine/insights.ts:58  `mix[role||'unresolved']++;` → `mix[(id===a.w&&role?'blue':role)||'unresolved']++;`
- result 1: exit 0, Tests  1 passed | 10 skipped (11)
- result 2: exit 1, Tests  1 failed | 10 skipped (11); AssertionError: aircraft 1, back seat: red: expected { blue: 1, red: +0, …(2) } to deeply equal { blue: +0, red: 1, …(2) }; at src/ui/insights-mix.test.tsx:115:48; - Expected | + Received |  |   { | -   "blue": 0, | -   "red": 1, | +   "blue": 1, | +   "red": 0,
- result 3: exit 0, Tests  1 passed | 10 skipped (11)
- restored: true

### 531.2 (the answer misses the back seat of the un-cued aircraft)
- break: src/engine/insights.ts:58  `mix[role||'unresolved']++;` → `mix[(id===a.w&&f.aircraft.indexOf(a)>0&&role?'blue':role)||'unresolved']++;`
- result 1: exit 0, Tests  1 passed | 10 skipped (11)
- result 2: exit 1, Tests  1 failed | 10 skipped (11); AssertionError: aircraft 2 (no cue), back seat: red: expected { blue: 1, red: +0, …(2) } to deeply equal { blue: +0, red: 1, …(2) }; at src/ui/insights-mix.test.tsx:117:57; - Expected | + Received |  |   { | -   "blue": 0, | -   "red": 1, | +   "blue": 1, | +   "red": 0,
- result 3: exit 0, Tests  1 passed | 10 skipped (11)
- restored: true

### 531.2 (the answer misses the front seat of the cued aircraft)
- break: src/engine/insights.ts:58  `mix[role||'unresolved']++;` → `mix[(id===a.p&&f.aircraft.indexOf(a)===0&&role?'blue':role)||'unresolved']++;`
- result 1: exit 0, Tests  1 passed | 10 skipped (11)
- result 2: exit 1, Tests  1 failed | 10 skipped (11); AssertionError: aircraft 1 (the cued one), front seat: red: expected { blue: 1, red: +0, …(2) } to deeply equal { blue: +0, red: 1, …(2) }; at src/ui/insights-mix.test.tsx:114:64; - Expected | + Received |  |   { | -   "blue": 0, | -   "red": 1, | +   "blue": 1, | +   "red": 0,
- result 3: exit 0, Tests  1 passed | 10 skipped (11)
- restored: true

### 529.5 Insights (149's Insights splits though 149 is Off)
- break: src/engine/insights.ts:22  `const tracking=HOOKS.missionRoleEnabled(),` → `const tracking=true,`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: 149 Off: its Insights draws no split for anyone: expected [ { id: 'fal9', n: 3, …(1) }, …(9) ] to have a length of +0 but got 10; at src/state/msq-b5-role-undo.test.ts:75:106; - Expected | + Received |  | - 0 | + 10 |  |  ❯ src/state/msq-b5-role-undo.test.ts:75:106 |      73|   const off149: any = computeInsights()
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 530.4 (the press does nothing)
- break: src/ui/Modals.tsx:237  `{setInsightsAll(!INSIGHTS_ALL);notify()}` → `{notify()}`
- result 1: exit 0, Tests  1 passed | 27 skipped (28)
- result 2: exit 1, Tests  1 failed | 27 skipped (28); AssertionError: all thirteen once Show all is pressed: expected …(12) to have a length of 13 but got 12; at src/ui/mission-role-offer.test.tsx:208:110; - Expected | + Received |  | - 13 | + 12 |  |  ❯ src/ui/mission-role-offer.test.tsx:208:110 |     206|   expect(document.querySelectorAll('#insightBody .mission-mix-row'),'t…
- result 3: exit 0, Tests  1 passed | 27 skipped (28)
- restored: true

### 529.9 (flyer order differs with tracking On)
- break: src/engine/insights.ts:69  `.sort((a:any,b:any)=>b.n-a.n||` → `.sort((a:any,b:any)=>(tracking?a.n-b.n:b.n-a.n)||`
- result 1: exit 0, Tests  1 passed | 4 skipped (5)
- result 2: exit 1, Tests  1 failed | 4 skipped (5); AssertionError: every figure but the split is the same with tracking On and Off (sorties, formations, not flying, conflicts, by day, hours, each flyer and their order): expected { sorties: 34, forms: 18, …(7) } to deeply equal { sorties: 34, forms: 18, …(7) }; at src/engine/insights-mission-mix.test.ts:77:176; - Expected | + Received |  | @@ -67,36 +67,76 @@ |         "warns": 0, |       }, |     ], |     "flyers": [
- result 3: exit 0, Tests  1 passed | 4 skipped (5)
- restored: true

### 529.9 (sortie count differs with tracking On)
- break: src/engine/insights.ts:57  `f.aircraft.forEach((a:any)=>{if(a.cx)return;sorties++;` → `f.aircraft.forEach((a:any)=>{if(a.cx)return;sorties+=tracking?2:1;`
- result 1: exit 0, Tests  1 passed | 4 skipped (5)
- result 2: exit 1, Tests  1 failed | 4 skipped (5); AssertionError: every figure but the split is the same with tracking On and Off (sorties, formations, not flying, conflicts, by day, hours, each flyer and their order): expected { sorties: 68, forms: 18, …(7) } to deeply equal { sorties: 34, forms: 18, …(7) }; at src/engine/insights-mission-mix.test.ts:77:176; - Expected | + Received |  | @@ -526,7 +526,7 @@ |       "haowen", |       "split", |       "bullet", |     ],
- result 3: exit 0, Tests  1 passed | 4 skipped (5)
- restored: true

### 529.5 (one shared switch for every squadron)
- break: src/storage/keyowner.ts:47  `  'insights',     //` → `  //`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: 149 reads its own setting: Off, though 142's is On: expected true to be false // Object.is equality; at src/state/msq-b5-role-undo.test.ts:71:83; - Expected | + Received |  | - false | + true |  |  ❯ src/state/msq-b5-role-undo.test.ts:71:83 |      69|   expect(bane()?.roleMix, "142 On: its Insights splits bane's bar").to…
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 529.5 (switch not re-read on a squadron change)
- break: src/state/people-settings-commit.ts:130  `MODULE_LOADERS.noticeSeen, insightsLoad, MODULE_LOADERS.flyplan,` → `MODULE_LOADERS.noticeSeen, MODULE_LOADERS.flyplan,`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: 149 reads its own setting: Off, though 142's is On: expected true to be false // Object.is equality; at src/state/msq-b5-role-undo.test.ts:71:83; - Expected | + Received |  | - false | + true |  |  ❯ src/state/msq-b5-role-undo.test.ts:71:83 |      69|   expect(bane()?.roleMix, "142 On: its Insights splits bane's bar").to…
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 558.1 glyph viewsched (wrong glyph)
- break: src/ui/ScheduleInsightsMenu.tsx:73  `show(true)}}}>⋯</button>` → `show(true)}}}>…</button>`
- result 1: exit 0, Tests  1 passed | 16 skipped (17)
- result 2: exit 1, Tests  1 failed | 16 skipped (17); AssertionError: the button shows the ellipsis: expected '…' to be '⋯' // Object.is equality; at src/ui/schedule-insights-menu.test.tsx:115:75; 
- result 3: exit 0, Tests  1 passed | 16 skipped (17)
- restored: true

### 558.1 glyph viewsched (no glyph)
- break: src/ui/ScheduleInsightsMenu.tsx:73  `show(true)}}}>⋯</button>` → `show(true)}}}></button>`
- result 1: exit 0, Tests  1 passed | 16 skipped (17)
- result 2: exit 1, Tests  1 failed | 16 skipped (17); AssertionError: the button shows the ellipsis: expected '' to be '⋯' // Object.is equality; at src/ui/schedule-insights-menu.test.tsx:115:75; - Expected | + Received |  | - ⋯ |  |  ❯ src/ui/schedule-insights-menu.test.tsx:115:75 |     113|   it(`D558 — ${page}: the phone's More button is the ellipsis "⋯"`, as… |     114|     await change(() => setPage(page))
- result 3: exit 0, Tests  1 passed | 16 skipped (17)
- restored: true

### 558.1 glyph editsched (wrong glyph)
- break: src/ui/ScheduleInsightsMenu.tsx:73  `show(true)}}}>⋯</button>` → `show(true)}}}>…</button>`
- result 1: exit 0, Tests  1 passed | 16 skipped (17)
- result 2: exit 1, Tests  1 failed | 16 skipped (17); AssertionError: the button shows the ellipsis: expected '…' to be '⋯' // Object.is equality; at src/ui/schedule-insights-menu.test.tsx:115:75; 
- result 3: exit 0, Tests  1 passed | 16 skipped (17)
- restored: true

### 558.12 Edit Schedule calendar (icon opens nothing)
- break: src/ui/Shell.tsx:591  `            <button className="wknav-mbtn filt-cal" aria-label="Jump to a date" title="Jump to a date"
              onClick={() => { setWeekCal('view'); notify() }}>` → `            <button className="wknav-mbtn filt-cal" aria-label="Jump to a date" title="Jump to a date"
              onClick={() => { notify() }}>`
- result 1: exit 0, Tests  1 passed | 16 skipped (17)
- result 2: exit 1, Tests  1 failed | 16 skipped (17); AssertionError: the calendar opens from Edit Schedule: expected true to be false // Object.is equality; at src/ui/schedule-insights-menu.test.tsx:120:90; - Expected | + Received |  | - false | + true |  |  ❯ src/ui/schedule-insights-menu.test.tsx:120:90 |     118| it('D558 — on a phone Edit Schedule still reaches dates through its ca…
- result 3: exit 0, Tests  1 passed | 16 skipped (17)
- restored: true

## Follow-ups (host's message): 529.5 lines 77, 79, 82, each broken on its own (multi-edit breaks are ONE behaviour each; run by driver2.mjs)

### 529.5 line 77 (Insights follows only the first squadron's setting)
- break: src/state/mission-roles.ts, lines 171: `HOOKS.missionRoleEnabled=missionTracking;` → `HOOKS.missionRoleEnabled=()=>missionTracking()&&UNIT==='u142';`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: 149 turned On: its Insights now counts blue/red: expected undefined to be defined; at src/state/msq-b5-role-undo.test.ts:77:99
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 529.5 line 79 (leaving a squadron clears its stored setting)
- break: src/state/store.ts, lines 15, 870: `import { HOOKS } from '../engine/hooks'` → `import { HOOKS, store as heldStore } from '../engine/hooks'` ; `if (unit === UNIT) return
  leaveWeek()` → `if (unit === UNIT) return
  heldStore.set('insights', null)
  leaveWeek()`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: back on 142: still On: expected false to be true // Object.is equality; at src/state/msq-b5-role-undo.test.ts:79:54
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 529.5 line 82 (an Off write reaches every squadron; On stays per squadron)
- break: src/engine/insights-config.ts, lines 2, 10, 15: `let tracking = false` → `let tracking = false
let offEverywhere = false` ; `const next = !!value && value.trackBlueRedSorties === true` → `const next = !offEverywhere && !!value && value.trackBlueRedSorties === true` ; `  store.set('insights', { trackBlueRedSorties: !!on })` → `  if (!on) offEverywhere = true
  store.set('insights', { trackBlueRedSorties: !!on })`
- result 1: exit 0, Tests  1 passed | 1 skipped (2)
- result 2: exit 1, Tests  1 failed | 1 skipped (2); AssertionError: 142 turned Off leaves 149's On as it was: expected false to be true // Object.is equality; at src/state/msq-b5-role-undo.test.ts:82:73
- result 3: exit 0, Tests  1 passed | 1 skipped (2)
- restored: true

### 558.1 no glyph, Edit Schedule: same line of the app, no further break
- Both pages draw the button from one component, src/ui/ScheduleInsightsMenu.tsx line 73 (the button's text), mounted at src/ui/Shell.tsx line 553 (View-only Sched, id viewSched) and line 632 (Edit Schedule, id editSched). The no-glyph break of line 73 is the one run for View-only Sched above.

### 529.3 comment: it cites D524 and D928 (mission-role-offer.test.tsx lines 191-193); the earlier report's D924 was a typo in the report only, the file was right.
