# Break log — group G3 (helper, chat A279)

Scratch copy: `D:/raptor-work/a279/s3/raptor-port` (commit 5a60c8f8c). Every break was applied, run, and undone by the
script `C:/Users/User/AppData/Local/Temp/claude/s/832813407146/scratchpad/g3/brk.mjs` (one spec a run, in
`…/scratchpad/g3/specs/*.json`; each run's full broken output in `…/scratchpad/g3/specs/*.out.txt`). The script writes
the change, runs `npx vitest run <file> -t "<title part>"`, writes the original bytes back, and runs the same command
again.

Baselines (untouched copy): `mission-role-interim-fixes.test.tsx` + `mission-role-offer.test.tsx` — 2 files, 37 tests
passed; `insights-mix`, `insights-mission-mix`, `mission-roles`, `insights-published`, `insights-leftovers`,
`rulesfirst-2-standby`, `daystart-default-rally`, `logic`, `standbyflies` (engine) — 9 files, 146 tests passed. Every
"restored" run below is that same command on the untouched copy again.

### 537.1 — Blue ends the open question
- Change (`src/ui/mission-role-offer.ts`, two places — one break, Blue only):
  `if(isOk(result)) {dropMine();` → `if(isOk(result)) {if(side!=='blue')dropMine();` and
  `if(!fresh||!field){dropAsking(open);continue}` → `if(!fresh&&readRole(open.target.id)?.side==='blue')continue;if(!fresh||!field){dropAsking(open);continue}`
  (the second keeps the answered question through the re-check that follows the answer; the first alone may be undone by it — not tried alone)
- Test: `mission-role-interim-fixes.test.tsx` · "D598 — a cue typed on a second formation opens its question BESIDE the first one’s; each is answered on its own" · line 172 `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)`
- Result 1: baseline passed (file 12 tests). Result 2: FAILED at :172:55 — expected length 0, received 1. Result 3: restored, passed (1 test, 11 skipped).

### 537.2 — Red ends the open question
- Change: as 537.1 with `'red'` in place of `'blue'` in both places.
- Test: "F2 (D535) — an open question stays through an unrelated edit on the same day, then answers the same formation" · line 80 `expect(document.querySelectorAll('[data-role-ui]')).toHaveLength(0)`
- Result 1: passed. Result 2: FAILED at :80:55 — expected length 0, received 1. Result 3: passed.
- (First run used a `-t` with brackets that matched no test: 0 run, both "passed" — discarded, rerun with a plain part of the title.)

### 537.3 — Later ends the open question
- Change: `if(side==='later') {dropMine();` → `if(side==='later') {`
- Test: "D598 — Later on one question, or its own wording changing, removes that one only" · line 184 `expect(labels(),'Later took its own question only').toHaveLength(2)`
- Result 1: passed. Result 2: FAILED at :184:55 — expected length 2, got 3. Result 3: passed.

### 537.5 — the formation's own cue wording changing ends it
- Change: `if(!fresh||!field){dropAsking(open);continue}` → keep the question (re-inserting its node) when the formation is in the same place, tracking is on and the formation no longer asks: `if(!fresh&&missionTracking()&&open.place===placeOf(open.target)&&roleTarget(open.target.di,open.target.formationRid)===null){const at=anchor(open.target);if(at&&!open.node.isConnected)at.after(open.node);continue}` + the original line. (Also falsifies "a Mission change to an exact DS / red / red air ends it" — 537.4 — which has no test; noted.)
- Test: "F2 (D535) — the question still goes when its own wording stops asking, or tracking is turned Off" · line 87 `expect(document.querySelector('.mission-role-question'),'no cue left, nothing to ask').toBeNull()`
- Result 1: passed. Result 2: FAILED at :87:90 — expected null, received the question section. Result 3: passed.

### 537.12 — an unrelated edit (another formation's take-off) never removes it
- First attempt: `const fresh=open.place===placeOf(open.target)?sameQuestion(open.target):null` → `const fresh=null as RoleTarget|null` (the re-check's "continue on a fresh target" path). NOT CAUGHT: the test passed broken (1 test). So that path is not what this test exercises — in this harness the other formation's take-off edit never makes the open question stale at all. Not a failure of the claim; a note that the D535 "continue on a fresh target" code is unexercised here.
- Second (the break counted): in the focus-leave handler, after `edit(e)`, drop every open question of formations OTHER than the one whose take-off / landing / B / R / callsign box was just left: `{const m=/^ff:(\d+)\.(\d+)\.(\d+)\.(to|ld|br|rl|cs)$/.exec(fieldKey(e.target as HTMLElement));if(m){const f=DAYS[+m[1]!]?.waves?.[+m[2]!]?.formations?.[+m[3]!];asking.filter(o=>o.target.formationRid!==f?.rid).forEach(o=>dropAsking(o))}}`
- Test: "F2 (D535) — an open question stays through an unrelated edit…" · line 74 `expect(document.querySelectorAll('.mission-role-question'),'the question is still on screen, once').toHaveLength(1)`
- Result 1: passed. Result 2: FAILED at :74:103 — expected length 1, got 0. Result 3: passed.

### 537.12b — a crew or timing edit on the SAME formation never removes it
- First attempt (in the re-check: drop a stale question whose formation's take-off differs from the one stored when it opened — `(made as any).to0`): NOT CAUGHT, passed broken — for the same reason as 537.12's first attempt (the edit never makes the open question stale here, so the re-check never runs for it). Not counted.
- Second (counted): the same insertion as 537.12 with `===f?.rid` (drop the question of the formation whose time box was left).
- Test: same test · line 77 `expect(document.querySelectorAll('.mission-role-question')).toHaveLength(1)`
- Result 1: passed. Result 2: FAILED at :77:63 — expected length 1, got 0. Result 3: passed.

### 537.13 — another formation's question never removes it (also D598.3)
- Change: `{const field=remarksFor(after);if(field)show(after,true,field)}` → `{const field=remarksFor(after);if(field){asking.filter(o=>!sameFormation(o.target,after)).forEach(o=>dropAsking(o));show(after,true,field)}}` (a newly asked question removes the others — the pre-D598 "one slot, newest wins")
- Test: "D598 — a cue typed on a second formation opens its question BESIDE the first one’s…" · line 160 `expect(labels(),'the second formation asks, and the first is still asking').toEqual([…a, …b].sort())`
- Result 1: passed. Result 2: FAILED at :160:79 — expected [RU, …1], received ['Mission role for RU']. Result 3: passed.

### 539.1 — Remarks are saved while the question is unanswered
- Change (`src/engine/slots.ts` txtSet): `const r=txtRef(path); if(!r||!r.o)return false;` → `… if(String(path).startsWith('fr:')&&/\bDS\b/.test(String(v)))return false;` (Remarks carrying a DS cue are not saved — the save held back)
- Test: `mission-role-offer.test.tsx` · "a real week Remarks commit saves first, asks once, and answers only the formation annotation" · line 40 `expect(txtGet('fr:0.0.0.0')).toBe('DS FOR EAGLE')`
- Result 1: passed (file 25 tests). Result 2: FAILED at :40:32 — expected 'DS FOR EAGLE', received ''. Result 3: passed.

### 539.2 — an unanswered role keeps the ordinary total bar
- Change (`src/ui/insights-html.ts`): `split=I.tracking && mix && !mix.unresolved` → `split=I.tracking && mix`
- Test: `insights-mix.test.tsx` · "MIX4 MIX14 MIX15 four seats split two/two, one unresolved makes ordinary four; …" · line 36 `expect(html().querySelector('.mix-segments')).toBeNull()`
- Result 1: passed (file 3). Result 2: FAILED at :36:49 — expected null, received the `mix-segments` span. Result 3: passed.

### 541.2 (also 542.6) — an answer counts in Insights at once on a published day
- Change (`src/engine/insights.ts`): added `import { dayCurVer } from './publish'`; `answer:readRole(CURWEEK,date,f.rid,context)}` → `answer:(dayCurVer(di)!=null?null:readRole(CURWEEK,date,f.rid,context))}` (answers ignored on a published day)
- Test: `src/state/mission-roles.test.ts` · "published A and pending B have independent immediate answers, preserved through AL and withdrawal" · line 95 `expect(crewMix().red).toBeGreaterThan(0)`
- Result 1: passed (file 20). Result 2: FAILED at :95:25 — expected 0 to be greater than 0. Result 3: passed.

### 541.3 — an answer on a published day makes no amendment
- First attempt (any successful answer adds a pending mark `SCHED.pending['fr:'+t.di+'.role']=1`, via a wrapper round `setMissionRole`): NOT CAUGHT — the test's earlier working-copy answer (line 88) already put the mark there before the snapshot `book` (line 92) was taken, so the published answer changed nothing further. Not counted.
- Two debug runs to find why (not breaks, not counted): one logging from the wrapper (the test run printed no console output), one throwing from it on the Red answer — it threw, showing the wrapper ran and the pending mark was already in the book.
- Second (counted): the same wrapper, only for an answer on the issued face (`t.origin!=='working'`).
- Test: same · line 94 `expect(JSON.stringify(SCHED)).toBe(book)`
- Result 1: passed. Result 2: FAILED at :94:33 — the stored schedule book differs (a pending entry added). Result 3: passed.

### 541.4 — an answer on a published day leaves the sign-offs
- First attempt (`delete SCHED.sign[t.di]` on any answer): NOT CAUGHT, for the same reason as 541.3. Not counted.
- Second (counted): `delete SCHED.sign[t.di]` only for an answer on the issued face.
- Test: same · line 94 `expect(JSON.stringify(SCHED)).toBe(book)`
- Result 1: passed. Result 2: FAILED at :94:33. Result 3: passed.
- Note: 541.3 and 541.4 are held by ONE assertion (the whole stored book equal) — it would fail for any change to the book.

### 541.5 — a Remarks wording change on a published day does not move Insights until it goes out
- Change (`src/engine/insights.ts`): added `import { DAYS as WDAYS } from './data'`; `const source=tracking?resolveMissionRole(f,` → `…resolveMissionRole(((WDAYS[di] as any)?.waves||[]).flatMap((x:any)=>x.formations||[]).find((x:any)=>x.rid===f.rid)||f,` (the role read from the WORKING copy's wording)
- Test: same · line 89 `expect(crewMix().unresolved).toBeGreaterThan(0)`
- Result 1: passed. Result 2: FAILED at :89:32 — expected 0 to be greater than 0. Result 3: passed.

### 541.6 — a Remarks wording change on a published day waits for its amendment (reads as waiting)
- First attempt (`src/engine/publish.ts` dayDeltaIn: remarks entries `addr` /^fr:/ filtered out of the canonical diff): FAILED, but at the test's SET-UP, line 65 ('nothing waiting to go out before the typing'), not at the named assertion — the set-up's own amendment then had nothing to publish. Not counted.
- (A probe run threw on the remarks entry to read its shape: `{"addr":"fr:0.0.0.0","kind":"change","from":"DS FOR ALPHA…","to":"DS FOR BRAVO…"}` — not a break, not counted.)
- Second (counted): `return dayApproved(di)?dayPendingItems(di).length:dayPendCount(di);` → `…dayPendingItems(di).filter((x:any)=>!JSON.stringify(x).includes('fr:')).length…` (remarks items left out of the day's shown count)
- Test: `src/ui/insights-leftovers.test.tsx` · "(a) control — the same typing left by an ordinary blur counts on the chip the same way" · line 88 `expect(chip(0)?.textContent).toMatch(/^1\s*pending/)`
- Result 1: passed (file 7). Result 2: FAILED at :88:32 — toMatch received undefined (no chip). Result 3: passed.

### 542.1 — a published day is counted as published: what waits on it moves nothing
- Change (`src/engine/insights.ts`): import working `DAYS as WDAYS`; `const {days:DAYS, …}=issuedWorld();` → `const {days:DAYS0, …}=issuedWorld();const DAYS=WDAYS;` (flying counted from the working copy)
- Test: `src/ui/insights-published.test.tsx` · "IN1 (D478) — … › a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment" · line 113 `expect(figures(), \`on ${page}: nothing in the window has moved\`).toEqual(before)`
- Result 1: passed (file 7). Result 2: FAILED at :113:72 on viewsched — sorties 30 / forms 15 against 32 / 16. Result 3: passed.

### 542.2 — once an amendment goes out, the latest amendment is counted
- Change: Insights reads each published day's ORIGINAL snapshot (`SCHED.orig[di]` via `daySnapOf`) in place of the latest published version.
- Test: same · line 125 `expect(after.dayStats[TUE].forms, 'the cancelled formation is gone from the count').toBe(before.dayStats[TUE].forms - 1)`
- Result 1: passed. Result 2: FAILED at :125:89 — expected 3, received 4. Result 3: passed.

### 542.3 — a day not yet published counts its working copy at once
- Change: days with no published version counted as empty (`dayCurVer(di)!=null?d:{...d,waves:[]}`).
- Test: "… › a day NOT yet published moves at once — beside a published one that does not" · line 157 `expect(now.dayStats[WED].forms, 'draft Wednesday: counted as it stands').toBe(before.dayStats[WED].forms - 1)`
- Result 1: passed. Result 2: FAILED at :157:78 — expected -1, received 0. Result 3: passed.

### 542.4a — the same on Edit Schedule as on View-only Sched
- Change: `const DAYS=HOOKS.editMode()?WDAYS:DAYS0;` (Edit Schedule counts the working copy).
- Test: the IN1 first test · line 113 (its loop's `editsched` pass)
- Result 1: passed. Result 2: FAILED at :113:72 with "on editsched: nothing in the window has moved". Result 3: passed.

### 543.1 — SC standing by is not flying load
- Change (`src/engine/insights.ts` standby rows): `filter((a:any)=>saFlies(w,f,a)&&saSeated(a))` → `filter((a:any)=>(saFlies(w,f,a)||(w.kind==='sc'&&!f.cx&&!a.cx))&&saSeated(a))`
- Test: `src/engine/rulesfirst-2-standby.test.ts` · "W20 — SC, AVALON and BB are not flying load unless the line flies; SC main counts towards work hours (D516, D1042) › SC AM standing by: …" · line 230 `expect([a.sorties, a.forms], 'not flying load').toEqual([0, 0])`
- Result 1: passed (file 19). Result 2: FAILED at :230:53 — [2, 1] against [0, 0]. Result 3: passed.

### 543.2 — AVALON standing by is not flying load
- Change: as 543.1 with `'avalon'`. Test: same, line 230. Result 2: FAILED at :230:53 — [1, 1]. Result 3: passed.

### 543.3 — BB standing by is not flying load — NOT CAUGHT
- Change: as 543.1 with `'bb'`. Run against six files whole: rulesfirst-2-standby, insights-mission-mix, insights (engine), standbyflies (engine), insights-published, insights-mix.
- Result 1: passed (65). Result 2: PASSED broken (65 passed) — no test seats a BB man and asks Insights. Result 3: passed. → NOT HELD.

### 543.4 — a standby line with R typed flies and counts
- Change: `saFlies(w,f,a)&&saSeated(a)` → `saFlies(w,f,a)&&!!(a&&a.fly)&&saSeated(a)` (typed times ignored; only a hand tick counts)
- Test: W20 · line 236 `expect([b.sorties, b.forms]).toEqual([2, 1])`
- Result 2: FAILED at :236:34 — [0, 0]. Result 3: passed.

### 543.4b — a standby line with B typed flies and counts — NOT CAUGHT
- Change: `saFlies(w,f,a)&&(!!(a&&a.fly)||String(f.rl||'').trim()!=='')&&saSeated(a)` (a typed B alone no longer counts). Six files whole.
- Result 2: PASSED broken (65). → NOT HELD.

### 543.4c — a row ticked Flies by hand counts — NOT CAUGHT
- Change: `saFlies(w,f,a)&&(String(f.rl||'').trim()!==''||String(f.br||'').trim()!=='')&&saSeated(a)` (a hand tick alone no longer counts). Six files whole.
- Result 2: PASSED broken (65). → NOT HELD.

### 543.4d — with B or R typed every row flies, SPARE rows included
- Change: `filter((a:any,ai:number)=>saFlies(w,f,a)&&saSeated(a)&&ai<2)` (only the two MAIN rows)
- Test: W20 · line 236. Result 2: FAILED at :236:34 — [1, 1] against [2, 1]. Result 3: passed.

### 543.5 — SC MAIN counts towards work hours
- Change: `const w=workSpan(ev[id]); if(!w)return;` → `const w=workSpan((ev[id]||[]).filter((e:any)=>e.kind!=='shift')); if(!w)return;`
- Test: W20 · line 231 `expect(hrs(a, 'bane'), 'SC main counts towards work hours').toBe(h(6))`
- Result 2: FAILED at :231:65 — expected 360, received 0. Result 3: passed.

### 598.1 — a cue typed on a second formation opens its question while the first's is open
- Change (`src/ui/mission-role-offer.ts`, the edit handler): `if(after&&after.id!==before.id&&!readRole(after.id)) {` → `… &&!asking.some(o=>!sameFormation(o.target,after))) {` (no new question while another formation's is open)
- Test: IF · "D598 — a cue typed on a second formation…" · line 160. Result 1: passed. Result 2: FAILED at :160:79 — received ['Mission role for VL'] only. Result 3: passed.

### 598.2 — each question sits under its own formation
- Change: `  at.after(node)` → `  ;(question&&asking.length?asking[0]!.node:at).after(node)` (a later question drawn after the first question, not under its own formation)
- Test: same · line 162 `…previousElementSibling?.getAttribute('data-role-formation')…toBe(String(f.rid))`. Result 2: FAILED at :162:154 — "RU's question is under RU": expected 'rs130720260xe', received null. Result 3: passed.

### 598.3 — a newer question never removes an older one: the break is 537.13 (same claim, same assertion).

### 598.4 — answering one question leaves the other open
- Change: `if(isOk(result)) {dropMine();` → `if(isOk(result)) {clearAsking();`
- Test: same · line 169 `expect(labels(),'the other question is untouched').toEqual([…a])`. Result 2: FAILED at :169:54 — received []. Result 3: passed.

### 598.5 — Later on one question removes that one only
- Change: `if(side==='later') {dropMine();` → `if(side==='later') {clearAsking();`
- Test: IF · "D598 — Later on one question…" · line 184. Result 2: FAILED at :184:55 — length 0 against 2. Result 3: passed.

### 598.6 — one formation's own wording change removes that one only
- Change: `if(!fresh||!field){dropAsking(open);continue}` → `if(!fresh||!field){clearAsking();continue}`
- Test: same · line 187. Result 2: FAILED at :187:98 — received [] against ['Mission role for VL']. Result 3: passed.

### 598.7 — one gesture that leaves several formations needing answers asks none — NOT CAUGHT
- Change: `if(changedIdentities===1&&changed.length===1){const t=changed[0]!,field=remarksFor(t);if(field)show(t,true,field)}` → `for(const t of changed){const field=remarksFor(t);if(field)show(t,true,field)}` (every changed formation asks)
- Test: IF and OF whole (37 tests). Result 1: passed. Result 2: PASSED broken (37). Result 3: passed. → NOT HELD.

### 598.8 — pressing another formation's Choose opens a second question beside the first (W9)
- Change: `if(b.hasAttribute('data-role-choose')) {show(fresh,true,field);` → `…{clearAsking();show(fresh,true,field);`
- Test: IF · "W9 — with one formation’s question open, …" · line 138. Result 2: FAILED at :138:65 — received ['Mission role for RU'] only. Result 3: passed.

### 1786.1 — the long-day note's day starts at take-off less the default rally
- Change (`src/engine/validate.ts`, the long-day loop): `const w=workSpan(byE[id]); if(!w)return;` → `const w=workSpan(byE[id].map((e:any)=>e.kind==='fly'&&e.report==null?{...e,report:e.s}:e)); if(!w)return;` (the note's span starts at the step)
- Test: `src/engine/daystart-default-rally.test.ts` · "D1786 on the week: … › a day that is long only from the default rally now gets its note, worded from that start" · line 173. Result 1: passed (file 17). Result 2: FAILED at :173:47 — 'Saint gets the long-day note': undefined. Result 3: passed.

### 1786.2 — Insights hours start there
- Change (`src/engine/insights.ts`): the same mapping on Insights' own `workSpan(ev[id])`.
- Test: "… › Insights counts Saint 18h30 and Echo 27h25 …" · line 161. Result 2: FAILED at :161:31 — expected 360, received 240. Result 3: passed.

### 1786.3 — the same start as OIL
- Change (`src/engine/oil.ts` fltOilWin): `const s=rep!=null?rep:st-lead;` → `const s=rep!=null?rep:st-60;` (OIL's window from the step)
- Test: "… › the work span starts and ends exactly where OIL's window does, in every case" · line 74. Result 2: FAILED at :74:60 — [540, 900] against [660, 900]. Result 3: passed.

### 1786.4 — one start, not the step (the shared work span)
- Change (`src/engine/validate.ts` workSpan): `o.report!=null?o.report:o.to-VCONF.reportLead` → `…:o.to-VCONF.step`
- Test: "… › nothing entered: the long day and hours start at T/O − reportLead (09:00), not the step (11:00)" · line 40. Result 2: FAILED at :40:17 — expected 540, received 660. Result 3: passed.

### 1786.5a — the Logic page says so: a wrong word
- Change (`src/ui/logic-html.ts`): `his long day, OIL and Insights hours count from it.` → `his long day, OIL and Insight hours count from it.`
- Test: `src/ui/logic.test.tsx` · "the thresholds are editable, and only by an admin (tfin B52) › the default rally row says, in the drawn words, that a day with nothing entered starts at it (D1786)" · line 351. Result 1: passed (file 48). Result 2: FAILED at :351:15 — the row's text does not contain the sentence. Result 3: passed.

### 1786.5b — the Logic page says so: the sentence gone
- Change (`src/ui/logic-html.ts`, two cuts of one sentence): `When no in-time or rally is entered, a flyer` → `` and `s day starts at that time: his long day, OIL and Insights hours count from it. ` → `` (the sentence removed; a stray apostrophe is left before the next sentence)
- Test: same · line 351. Result 2: FAILED at :351:15 — the received text has no such sentence. Result 3: passed.

## Restore check
`cd /d/raptor-work/a279/s3 && tar -df ../base.tar 2>&1 | grep -v node_modules` printed 21,815 lines, every one "Mode differs", "Uid differs", "Gid differs" (Windows file attributes, on every file) or "Mod time differs" (9 lines — the nine source files edited and written back). No "Contents differ", "Size differs" or missing file: every file's bytes match the export. Two files of mine outside `raptor-port` (`base2.txt`, `tardiff.txt`) were deleted; `run.txt` (the brief's own path) stays.
